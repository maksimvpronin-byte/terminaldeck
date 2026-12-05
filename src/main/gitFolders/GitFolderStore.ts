import { app } from 'electron'
import { createHash } from 'crypto'
import { existsSync, renameSync } from 'fs'
import { basename, join, relative } from 'path'
import type {
  GitFolderApplyOptions,
  GitFolderData,
  GitFolderLink,
  GitFolderConsequences,
  GitFolderPreview,
  GitFolderPreviewGroup,
  GitFolderTree,
  GitRepo,
  InventoryOverride,
  SessionGroup,
  SessionProfile
} from '../../shared/types'
import {
  gitNodePrefix,
  groupPathOf,
  hostsWithChildren,
  pruneTree,
  reconcileSelection
} from '../../shared/gitFolders'
import { applyOverride } from '../../shared/overrides'
import { parseInWorker } from '../inventory/parseInWorker'
import { noInventoryFound } from '../inventory/files'
import { headRevision, setOrigin, syncRepo } from '../inventory/GitRepo'
import {
  groupWithoutRepoSecret,
  repoUrlHasSecret,
  withoutRepoSecret
} from '../../shared/repoSecret'
import { removeTree } from './removeTree'
import { JsonDocument, hasLists, readJson } from '../store/jsonFile'
import { sessionStore } from '../store/SessionStore'

/**
 * Sessions folders that mirror an Ansible inventory out of git.
 *
 * The difference from an Inventory source is not the parsing — that is the same
 * code — but when the network is touched and where the result lives. A folder's
 * hosts are written to disk and shown the moment the window opens; going to git
 * happens when it is asked for, and what it brings back is agreed to in a dialog
 * before anything on disk changes.
 */

function dataPath(): string {
  return join(app.getPath('userData'), 'git-folders.json')
}

function reposRoot(): string {
  return join(app.getPath('userData'), 'git-folder-repos')
}

/**
 * Where a repository is checked out, which is decided by the repository and not
 * by the folder reading it.
 *
 * Two folders on the same inventory — production out of one file, staging out
 * of another — are the ordinary case, and keying the checkout by folder cloned
 * the same repository once per folder: the disk twice over, the fetch twice
 * over, and two working copies to disagree with each other. Keyed by what
 * actually decides the contents, they share one.
 *
 * Hashed rather than made readable: an address is not a filename, and the
 * characters in one that are meaningful to a path are exactly the interesting
 * ones.
 */
function checkoutFor(url: string, branch?: string): string {
  const key = createHash('sha1')
    .update(`${url}\n${branch ?? ''}`)
    .digest('hex')
    .slice(0, 16)
  return join(reposRoot(), key)
}

/**
 * Legacy checkouts were keyed directly by a folder id. Imported data can supply
 * that id, so only a single filesystem-safe component is eligible for cleanup.
 */
function legacyCheckoutFor(folderId: string): string | undefined {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(folderId)) return undefined
  return join(reposRoot(), folderId)
}

/** The whole repository as parsed, before the chosen groups are cut out of it. */
interface ParsedRepo {
  /** The link as it was when this was read; see `readsTheSame`. */
  link: GitFolderLink
  tree: GitFolderTree
  paths: string[]
  revision?: string
  files: string[]
  warning?: string
}

/** What decides the contents a read produces. */
function readsTheSame(a: GitFolderLink, b: GitFolderLink): boolean {
  return (
    a.repoUrl === b.repoUrl &&
    (a.branch ?? '') === (b.branch ?? '') &&
    JSON.stringify(a.paths) === JSON.stringify(b.paths)
  )
}

class GitFolderStore {
  private doc = new JsonDocument<GitFolderData>(dataPath, (path) => {
    const parsed = readJson<Partial<GitFolderData>>(
      path,
      () => ({}),
      (v) => hasLists(v, { trees: 'groupId', overrides: 'nodeId', repos: 'url' })
    )
    return {
      version: 1,
      trees: parsed.trees ?? [],
      overrides: parsed.overrides ?? [],
      repos: parsed.repos ?? []
    }
  })

  /** Read-only: every change goes through `doc.change`. */
  private get data(): GitFolderData {
    return this.doc.data
  }
  /**
   * What the last preview read, kept until it is applied.
   *
   * A sync is two steps with a person in the middle, and re-reading the working
   * copy after they have answered would parse a tree that nobody was shown.
   */
  private pending = new Map<string, ParsedRepo>()
  /**
   * One git command at a time per working copy.
   *
   * A sync fetches, resets and cleans; two folders sharing a repository can ask
   * for that at the same moment, and the second would be reading files the
   * first is in the middle of replacing.
   */
  private busy = new Map<string, Promise<unknown>>()

  private queue<T>(dir: string, work: () => Promise<T>): Promise<T> {
    const next = (this.busy.get(dir) ?? Promise.resolve()).then(work, work)
    // Kept whether it succeeded or not, so a failure does not wedge the queue.
    this.busy.set(
      dir,
      next.catch(() => undefined)
    )
    return next
  }

  trees(): GitFolderTree[] {
    return this.data.trees
  }

  overrides(): InventoryOverride[] {
    return this.data.overrides
  }

  /** Repositories that have been used, most recently used first. */
  repos(): GitRepo[] {
    return [...(this.data.repos ?? [])].sort((a, b) => b.usedAt - a.usedAt)
  }

  /**
   * Notes a repository as one to offer next time. Called on a successful sync
   * rather than on save, so what is offered is what has actually been read.
   */
  private rememberRepo(draft: GitFolderData, url: string, branch?: string): void {
    const repos = draft.repos ?? []
    const found = repos.find((r) => r.url === url && (r.branch ?? '') === (branch ?? ''))
    if (found) found.usedAt = Date.now()
    else repos.push({ url, branch, usedAt: Date.now() })
    draft.repos = repos
  }

  /**
   * Takes a password or token out of every folder's repository address, out of
   * the repositories offered for reuse, and out of the working copies — what
   * was saved before the dialogs refused one. See repoSecret.
   *
   * A working copy is kept under a hash of its address, so it is moved to the
   * clean address's place and its origin re-pointed; where that place is
   * already taken, the old copy, token and all, goes.
   */
  scrubRepoSecrets(): void {
    const folders = sessionStore
      .getAll()
      .groups.filter((g) => g.git && repoUrlHasSecret(g.git.repoUrl))
    for (const folder of folders) {
      const link = folder.git!
      const clean = withoutRepoSecret(link.repoUrl)
      sessionStore.saveGroup(groupWithoutRepoSecret(folder))
      const from = checkoutFor(link.repoUrl, link.branch)
      const to = checkoutFor(clean, link.branch)
      if (!existsSync(from)) continue
      if (existsSync(to)) {
        removeTree(from)
        continue
      }
      try {
        renameSync(from, to)
      } catch (err) {
        console.error('[git folders] could not move a working copy; it will be cloned again', err)
        removeTree(from)
        continue
      }
      setOrigin(to, clean).catch((err) => {
        console.error('[git folders] could not re-point a working copy', err)
      })
    }

    if ((this.data.repos ?? []).some((r) => repoUrlHasSecret(r.url))) {
      this.doc.change((d) => {
        const kept = new Map<string, GitRepo>()
        for (const repo of d.repos ?? []) {
          const url = withoutRepoSecret(repo.url)
          const key = `${url}\n${repo.branch ?? ''}`
          const seen = kept.get(key)
          if (!seen || seen.usedAt < repo.usedAt) kept.set(key, { ...repo, url })
        }
        d.repos = [...kept.values()]
      })
    }
  }

  /** Drops a saved repository. Any folder still reading it is left alone. */
  forgetRepo(url: string, branch?: string): void {
    this.doc.change((d) => {
      d.repos = (d.repos ?? []).filter(
        (r) => !(r.url === url && (r.branch ?? '') === (branch ?? ''))
      )
    })
  }

  /** The folder as it is saved, and its link, or nothing if it has none. */
  private linkOf(groupId: string): { folder: SessionGroup; link: GitFolderLink } | undefined {
    const folder = sessionStore.getAll().groups.find((g) => g.id === groupId)
    return folder?.git ? { folder, link: folder.git } : undefined
  }

  /**
   * Records what a read found on the folder as it is now — and only if it is
   * still the folder, reading what it read.
   *
   * This wrote back the folder object taken before the read began. `saveGroup`
   * adds what it does not find, so a folder deleted while its repository was
   * being fetched came back the moment the fetch failed; one edited in the
   * meantime had its new settings replaced with the old.
   */
  private saveLink(folderId: string, read: GitFolderLink, patch: Partial<GitFolderLink>): void {
    const now = this.linkOf(folderId)
    if (!now || !readsTheSame(now.link, read)) return
    sessionStore.saveGroup({ ...now.folder, git: { ...now.link, ...patch } })
  }

  /** Reads the repository into our shapes, without deciding anything about it. */
  private async read(folderId: string, link: GitFolderLink): Promise<ParsedRepo> {
    const checkout = checkoutFor(link.repoUrl, link.branch)
    // One at a time per working copy: a sync resets and cleans it, and two
    // folders sharing a repository can ask at the same moment.
    return this.queue(checkout, async () => {
      const dir = await syncRepo(reposRoot(), basename(checkout), link.repoUrl, link.branch)
      /*
       * The clone this folder had to itself, before checkouts were shared. Left
       * behind it is a whole repository per folder that nothing will ever read
       * again — and on an inventory of any size that is the largest thing this
       * application keeps.
       */
      const legacyCheckout = legacyCheckoutFor(folderId)
      if (legacyCheckout && legacyCheckout !== checkout) removeTree(legacyCheckout)

      const parsed = await parseInWorker({
        dir,
        paths: link.paths,
        sourceId: folderId,
        prefix: 'git',
        rootId: folderId
      })
      const { files } = parsed
      const tree: GitFolderTree = {
        groupId: folderId,
        groups: parsed.groups,
        sessions: parsed.hosts,
        memberships: parsed.memberships
      }

      const paths = tree.groups
        .map((g) => groupPathOf(folderId, g.id))
        .filter((p): p is string => p !== undefined)

      return {
        link,
        tree,
        paths,
        revision: await headRevision(dir).catch(() => undefined),
        files: files.map((f) => relative(dir, f)),
        warning: files.length === 0 ? noInventoryFound(link.paths) : undefined
      }
    })
  }

  /**
   * Pulls the repository and works out what taking it would mean. Nothing the
   * folder shows changes until `apply` is called with an answer.
   */
  async preview(folderId: string): Promise<GitFolderPreview> {
    const found = this.linkOf(folderId)
    if (!found) throw new Error('This folder is not linked to a repository')
    const { link } = found

    let repo: ParsedRepo
    try {
      repo = await this.read(folderId, link)
    } catch (err) {
      // Recorded on the folder as well as thrown: the tree keeps showing what it
      // has, and says underneath why it is not newer.
      this.saveLink(folderId, link, { lastError: (err as Error).message })
      throw err
    }
    // Deleted, untied or re-pointed during the read: what was read is nobody's.
    const now = this.linkOf(folderId)
    if (!now || !readsTheSame(now.link, link)) {
      throw new Error('This folder was changed or removed while it was being read.')
    }
    this.pending.set(folderId, repo)

    const { included, newPaths, removedGroups } = reconcileSelection(repo.paths, {
      included: link.includedGroups,
      known: link.knownGroups
    })

    const withChildren = hostsWithChildren(repo.tree)
    const byPath = new Map(
      repo.tree.groups.map((g) => [groupPathOf(folderId, g.id) ?? g.id, g] as const)
    )
    const groups: GitFolderPreviewGroup[] = repo.paths.map((path) => {
      const group = byPath.get(path)!
      const parentPath = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : null
      return {
        path,
        name: group.name,
        parentPath: parentPath && repo.paths.includes(parentPath) ? parentPath : null,
        hostCount: Object.values(repo.tree.memberships).filter((ids) => ids.includes(group.id))
          .length,
        hostCountWithChildren: withChildren.get(group.id)?.size ?? 0,
        isNew: newPaths.includes(path)
      }
    })

    const { removedHosts, removedGroupSettings } = this.consequencesFor(
      folderId,
      repo,
      included,
      link.includeChildHosts ?? false
    )

    return {
      groupId: folderId,
      groups,
      showGroupFolders: link.showGroupFolders ?? false,
      includeChildHosts: link.includeChildHosts ?? false,
      included,
      removedGroups,
      removedHosts,
      removedGroupSettings,
      revision: repo.revision,
      files: repo.files,
      warning: repo.warning
    }
  }

  /**
   * What applying a choice would take away: the hosts this folder shows now
   * that the chosen groups would no longer hold, and every local setting that
   * would be left addressing nothing — on a host, and on a group left out,
   * along with the password saved on it. Local settings are called out because
   * `apply` deletes them, by the same test, `orphanedOverrides`.
   */
  private consequencesFor(
    folderId: string,
    repo: ParsedRepo,
    included: string[],
    includeChildHosts: boolean
  ): GitFolderConsequences {
    const pruned = pruneTree(folderId, repo.tree, included, includeChildHosts)
    const wouldKeep = new Set(pruned.sessions.map((s) => s.id))
    const removedHosts = (this.treeOf(folderId)?.sessions ?? [])
      .filter((h) => !wouldKeep.has(h.id))
      .map((h) => ({
        id: h.id,
        name: h.name,
        hasLocalSettings: this.data.overrides.some((o) => o.nodeId === h.id)
      }))
    const live = new Set([...pruned.groups.map((g) => g.id), ...wouldKeep])
    const counted = new Set(removedHosts.map((h) => h.id))
    const current = this.treeOf(folderId)
    const named = new Map(
      [
        ...repo.tree.groups,
        ...repo.tree.sessions,
        ...(current?.groups ?? []),
        ...(current?.sessions ?? [])
      ].map((n) => [n.id, n.name] as const)
    )
    const prefix = gitNodePrefix(folderId)
    const removedGroupSettings = this.data.overrides
      .filter((o) => o.nodeId.startsWith(prefix) && !live.has(o.nodeId) && !counted.has(o.nodeId))
      .map((o) => ({ id: o.nodeId, name: named.get(o.nodeId) ?? o.nodeId.slice(prefix.length) }))
    return { removedHosts, removedGroupSettings }
  }

  /**
   * What applying this choice would take away — the choice as it stands in the
   * dialog, not as it stood when the preview was made.
   *
   * The preview worked it out once, for the groups chosen last time; ticking
   * "Select none" afterwards left it saying nothing would go, and Apply then
   * took every host, its local settings and its saved passwords. Worked out by
   * the same pruning that `apply` does, over the same read.
   */
  consequences(
    folderId: string,
    includedGroups: string[],
    options: GitFolderApplyOptions = {}
  ): GitFolderConsequences {
    const found = this.linkOf(folderId)
    const repo = this.pending.get(folderId)
    if (!found || !repo) throw new Error('Sync this folder again: what it read has been forgotten')
    const included = includedGroups.filter((p) => repo.paths.includes(p))
    const includeChildHosts = options.includeChildHosts ?? found.link.includeChildHosts ?? false
    return this.consequencesFor(folderId, repo, included, includeChildHosts)
  }

  /**
   * Takes the answer: the chosen groups become what the folder shows, and
   * everything the repository no longer has goes, along with the local settings
   * that addressed it.
   *
   * `forgetSecret` is handed in rather than imported so this file stays clear of
   * the vault; the caller pairs the two, as it does for a host or a group.
   */
  apply(
    folderId: string,
    includedGroups: string[],
    forgetSecret: (override: InventoryOverride) => void,
    options: GitFolderApplyOptions = {}
  ): GitFolderTree {
    const found = this.linkOf(folderId)
    if (!found) throw new Error('This folder is not linked to a repository')
    const repo = this.pending.get(folderId)
    if (!repo) throw new Error('Sync this folder again: what it read has been forgotten')
    /*
     * What was read belongs to the settings it was read with. The folder can be
     * edited between the preview and the answer — another repository, another
     * branch, other paths — and applying the old read then filled the folder
     * with hosts from a repository it no longer names, stamped as synced from
     * the one it does.
     */
    if (!readsTheSame(repo.link, found.link)) {
      this.pending.delete(folderId)
      throw new Error('This folder was changed after it was read. Sync it again.')
    }

    const included = includedGroups.filter((p) => repo.paths.includes(p))
    const includeChildHosts = options.includeChildHosts ?? found.link.includeChildHosts ?? false
    const tree = pruneTree(folderId, repo.tree, included, includeChildHosts)

    let orphaned: InventoryOverride[] = []
    const before = this.doc.snapshot()
    this.doc.change((d) => {
      d.trees = [...d.trees.filter((t) => t.groupId !== folderId), tree]
      orphaned = this.orphanedOverrides(d, folderId)
      d.overrides = d.overrides.filter((o) => !orphaned.includes(o))
      // Noted on a successful sync rather than on save, so what is offered to the
      // next folder is a repository that has actually been read.
      this.rememberRepo(d, found.link.repoUrl, found.link.branch)
    })
    try {
      this.saveLink(folderId, found.link, {
        includedGroups: included,
        showGroupFolders: options.showGroupFolders ?? found.link.showGroupFolders ?? false,
        includeChildHosts,
        knownGroups: repo.paths,
        lastSyncedAt: Date.now(),
        lastRevision: repo.revision,
        lastFiles: repo.files,
        lastError: repo.warning
      })
    } catch (err) {
      // The tree and the folder's link describe one sync; one saved without the
      // other is a folder showing groups its link does not say were chosen.
      this.doc.restore(before)
      throw err
    }
    // Forgotten only once nothing saved points at them any more.
    for (const override of orphaned) forgetSecret(override)
    this.pending.delete(folderId)
    return tree
  }

  /**
   * Local settings for nodes this folder no longer shows, and the passwords they
   * hold. A host that has gone from the inventory has gone: leaving its override
   * behind would keep a credential in the vault that nothing points at.
   */
  private orphanedOverrides(draft: GitFolderData, folderId: string): InventoryOverride[] {
    const tree = draft.trees.find((t) => t.groupId === folderId)
    const live = new Set([
      ...(tree?.groups ?? []).map((g) => g.id),
      ...(tree?.sessions ?? []).map((s) => s.id)
    ])
    const prefix = gitNodePrefix(folderId)
    return draft.overrides.filter((o) => o.nodeId.startsWith(prefix) && !live.has(o.nodeId))
  }

  treeOf(folderId: string): GitFolderTree | undefined {
    return this.data.trees.find((t) => t.groupId === folderId)
  }

  /**
   * Everything a folder holds, so deleting it can take the lot: its cached tree
   * and every local setting addressed to a node of it.
   */
  forget(
    folderId: string,
    forgetSecret: (override: InventoryOverride) => void,
    /** The link the folder had, for when the folder is already gone or untied. */
    link: GitFolderLink | undefined = this.linkOf(folderId)?.link
  ): void {
    const prefix = gitNodePrefix(folderId)
    const forgotten = this.data.overrides.filter((o) => o.nodeId.startsWith(prefix))
    this.doc.change((d) => {
      d.overrides = d.overrides.filter((o) => !o.nodeId.startsWith(prefix))
      d.trees = d.trees.filter((t) => t.groupId !== folderId)
    })
    this.pending.delete(folderId)
    // The checkout and the passwords only once nothing saved points at them:
    // neither can be brought back if the change above had failed.
    this.dropCheckout(folderId, link)
    for (const override of forgotten) forgetSecret(override)
  }

  /**
   * The working copy, once nothing is reading it any more.
   *
   * Shared, so it goes only when the last folder pointing at that repository
   * does — otherwise untying one folder would take the checkout out from under
   * its neighbour. The saved repository itself stays in the list: it is there
   * to be picked again, and re-cloning is what picking it means.
   */
  private dropCheckout(folderId: string, link: GitFolderLink | undefined): void {
    if (!link) return
    const shared = sessionStore
      .getAll()
      .groups.some(
        (g) =>
          g.id !== folderId &&
          g.git?.repoUrl === link.repoUrl &&
          (g.git.branch ?? '') === (link.branch ?? '')
      )
    if (shared) return
    removeTree(checkoutFor(link.repoUrl, link.branch))
  }

  saveOverride(override: InventoryOverride): void {
    this.saveOverrides([override])
  }

  /** Several at once, in one write. */
  saveOverrides(overrides: InventoryOverride[]): void {
    this.doc.change((d) => {
      for (const override of overrides) {
        const idx = d.overrides.findIndex((o) => o.nodeId === override.nodeId)
        if (idx >= 0) d.overrides[idx] = override
        else d.overrides.push(override)
      }
    })
  }

  clearOverride(nodeId: string): void {
    this.doc.change((d) => {
      d.overrides = d.overrides.filter((o) => o.nodeId !== nodeId)
    })
  }

  snapshot(): GitFolderData {
    return this.doc.snapshot()
  }

  restore(previous: GitFolderData): void {
    this.doc.restore(previous)
  }

  /** The host as it will be used: what the repository said, then the local override. */
  findSession(sessionId: string): SessionProfile | undefined {
    for (const tree of this.data.trees) {
      const found = tree.sessions.find((s) => s.id === sessionId)
      if (!found) continue
      return applyOverride(
        found,
        this.data.overrides.find((o) => o.nodeId === sessionId)
      )
    }
    return undefined
  }

  /** Every host of every folder, each as `findSession` gives it. */
  allSessions(): SessionProfile[] {
    return this.data.trees
      .flatMap((t) => t.sessions)
      .map((s) =>
        applyOverride(
          s,
          this.data.overrides.find((o) => o.nodeId === s.id)
        )
      )
  }

  /**
   * Every group of every folder, with local overrides applied — auth resolution
   * walks up through these into the folder the user made, and on up from there.
   */
  allGroups(): SessionGroup[] {
    return this.data.trees
      .flatMap((t) => t.groups)
      .map((g) =>
        applyOverride(
          g,
          this.data.overrides.find((o) => o.nodeId === g.id)
        )
      )
  }
}

export const gitFolderStore = new GitFolderStore()
