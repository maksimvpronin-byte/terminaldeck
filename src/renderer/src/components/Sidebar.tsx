import { useEffect, useMemo, useRef, useState } from 'react'
import { nanoid } from 'nanoid'
import type {
  CSSProperties,
  DragEvent as ReactDragEvent,
  MouseEvent as ReactMouseEvent
} from 'react'
import type { GitFolderPreview, SessionGroup, SessionProfile } from '../../../shared/types'
import { resolveAuth } from '../../../shared/authResolution'
import { applyOverride } from '../../../shared/overrides'
import { isGitNode, gitFolderLayout } from '../../../shared/gitFolders'
import { protocolOf } from '../../../shared/protocols'
import { duplicateProfile } from '../../../shared/duplicate'
import { colourOf } from '../../../shared/hostColour'
import { CloseIcon, CollapseAllIcon, DesktopIcon, ExpandAllIcon, TerminalIcon } from './icons'
import { groupIndent, hostIndent } from './treeIndent'
import { Chevron, FolderIcon, TreeChildren, togglesFolder } from './TreeToggle'
import {
  useStore,
  collectConnectedSessionIds,
  activeTab as currentTab,
  allRoots
} from '../state/store'
import { DRAG_MIME, HOSTS_MIME, type DragItem } from '../state/dnd'
import { currentPlace, returnTo, type Place } from '../state/clickPlace'
import { findPane } from '../state/paneTree'
import { dropSide, dropZone } from '../state/dropZone'
import SessionDialog from './SessionDialog'
import QuickConnectDialog from './QuickConnectDialog'
import ImportMRemoteNgDialog from './ImportMRemoteNgDialog'
import ImportSshConfigDialog from './ImportSshConfigDialog'
import GroupDialog from './GroupDialog'
import GitFolderSyncDialog from './GitFolderSyncDialog'
import InventoryOverrideDialog from './InventoryOverrideDialog'
import InventoryTree from './InventoryTree'
import CollectionsPanel from './CollectionsPanel'
import MultiWindowsPanel from './MultiWindowsPanel'
import { tabMenuItems } from './tabMenu'
import CollectionDialog from './CollectionDialog'
import SettingsDialog, { type SettingsTab } from './SettingsDialog'
import MultiConnectDialog from './MultiConnectDialog'
import ContextMenu, { type MenuItem } from './ContextMenu'
import { collectionItems, connectMenuItems } from './connectMenu'
import { morphOpen } from './hostMorph'
import { useTreeSections, type SectionId } from './TreeSection'
import { repoWebUrl } from './repoWebUrl'
import { paneTitle } from '../state/connect'
import { findHost, overridesByNode } from '../state/hosts'
import { keyHint } from '../state/keys'
import { ago } from '../state/syncStatus'
import { useT } from '../i18n'
import { confirmAction } from '../confirm'
import {
  SIDEBAR_MAX,
  SIDEBAR_MIN,
  loadSidebarWidth,
  saveSidebarWidth,
  startWidthDrag
} from '../state/dragWidth'

/**
 * Whether anything on the page is currently full screen.
 *
 * Watched here for one reason, and it is not a visual one — see the strip this
 * governs below.
 */
function useAnythingFullscreen(): boolean {
  const [full, setFull] = useState(() => document.fullscreenElement !== null)
  useEffect(() => {
    const onChange = (): void => setFull(document.fullscreenElement !== null)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])
  return full
}

const ROOT_TARGET = '__root__'
const COLLAPSED_KEY = 'terminaldeck.collapsedGroups'

function loadCollapsed(): Set<string> {
  try {
    const raw = localStorage.getItem(COLLAPSED_KEY)
    return new Set(raw ? (JSON.parse(raw) as string[]) : [])
  } catch {
    return new Set()
  }
}

export default function Sidebar({
  onOpenSnippets,
  onOpenHelp
}: {
  onOpenSnippets: () => void
  onOpenHelp: () => void
}): JSX.Element {
  const t = useT()
  /* Held here rather than in the store: nothing else in the application asks
     how wide this is, and it is written on every frame of a drag. */
  const [width, setWidth] = useState(loadSidebarWidth)
  const fullscreen = useAnythingFullscreen()
  const savedGroups = useStore((s) => s.groups)
  const savedSessions = useStore((s) => s.sessions)
  const gitTrees = useStore((s) => s.gitFolderTrees)
  const gitOverrides = useStore((s) => s.gitFolderOverrides)
  const gitSyncing = useStore((s) => s.gitFolderSyncing)
  const gitErrors = useStore((s) => s.gitFolderErrors)
  const previewGitFolder = useStore((s) => s.previewGitFolder)
  const clearGitFolderOverride = useStore((s) => s.clearGitFolderOverride)
  const removeGroup = useStore((s) => s.removeGroup)
  const removeSessions = useStore((s) => s.removeSessions)
  const upsertSession = useStore((s) => s.upsertSession)
  const openHost = useStore((s) => s.openHost)
  const lockVault = useStore((s) => s.lockVault)
  const moveSession = useStore((s) => s.moveSession)
  const reorderSession = useStore((s) => s.reorderSession)
  const moveGroup = useStore((s) => s.moveGroup)
  const reorderGroup = useStore((s) => s.reorderGroup)
  const selectedHostIds = useStore((s) => s.selectedHostIds)
  const toggleHostSelection = useStore((s) => s.toggleHostSelection)
  const selectOnlyHost = useStore((s) => s.selectOnlyHost)
  const revealSession = useStore((s) => s.revealSession)
  const selectHostRange = useStore((s) => s.selectHostRange)
  const clearHostSelection = useStore((s) => s.clearHostSelection)
  const openSelectedHosts = useStore((s) => s.openSelectedHosts)
  const openMany = useStore((s) => s.openMany)
  const collections = useStore((s) => s.collections)
  const credentials = useStore((s) => s.credentials)
  const addToCollection = useStore((s) => s.addToCollection)
  const workspaces = useStore((s) => s.workspaces)
  const settings = useStore((s) => s.settings)
  /** The host of the pane in front, for keeping the tree on it. */
  const frontHostId = useStore((s) => {
    const tab = currentTab(s)
    const pane = tab ? findPane(tab.root, tab.activePaneId) : undefined
    return pane?.type === 'leaf' && pane.target.kind === 'session' ? pane.target.sessionId : null
  })

  // Which hosts already have a terminal open anywhere, so the tree says so.
  const connected = new Set(allRoots({ workspaces }).flatMap(collectConnectedSessionIds))

  /**
   * The tree as it is shown: what is saved here, plus what the folders tied to
   * git are mirroring, with each node's local settings laid over it.
   *
   * They are merged rather than drawn separately because they are one tree —
   * a mirrored host sits in a folder somebody made, inherits from it, and is
   * selected, coloured and opened by exactly the same code. What separates them
   * is what may be *done* to them, and that is asked node by node below.
   *
   * Merged, sorted and indexed once per change rather than on every redraw: a
   * drag, a resize or a hover redraws the whole tree.
   */
  const gitOverrideOf = useMemo(() => overridesByNode(gitOverrides), [gitOverrides])
  const groups = useMemo<SessionGroup[]>(
    () => [
      ...savedGroups,
      ...gitTrees
        .flatMap((tree) => tree.groups)
        .map((g) => applyOverride(g, gitOverrideOf.get(g.id)))
    ],
    [savedGroups, gitTrees, gitOverrideOf]
  )
  const sessions = useMemo<SessionProfile[]>(
    () => [
      ...savedSessions,
      ...gitTrees.flatMap((tree) =>
        tree.sessions
          .map((s) => applyOverride(s, gitOverrideOf.get(s.id)))
          .sort((a, b) => a.name.localeCompare(b.name))
      )
    ],
    [savedSessions, gitTrees, gitOverrideOf]
  )

  const { visibleGroupIds, hostsByGroup } = useMemo(
    () => gitFolderLayout(gitTrees, savedGroups),
    [gitTrees, savedGroups]
  )
  /**
   * The groups shown under each parent, in the order they are kept. Git groups
   * appear only when their folder opts into the hierarchy.
   */
  const childrenOf = useMemo(() => {
    const byParent = new Map<string | null, SessionGroup[]>()
    for (const g of groups) {
      if (isGitNode(g.id) && !visibleGroupIds.has(g.id)) continue
      const siblings = byParent.get(g.parentId)
      if (siblings) siblings.push(g)
      else byParent.set(g.parentId, [g])
    }
    return byParent
  }, [groups, visibleGroupIds])

  const [editingSession, setEditingSession] = useState<SessionProfile | undefined | 'new'>(
    undefined
  )
  /**
   * The folder a new host is being created in.
   *
   * "New session here" meant here in the menu and nowhere in the dialog: the
   * host opened with no group, so there was nothing above it to inherit a login
   * or a password from, and the dialog then refused to save until one was typed
   * by hand — for a host that was supposed to take the folder's.
   */
  const [newSessionIn, setNewSessionIn] = useState<string | null>(null)

  function newSession(groupId: string | null): void {
    setNewSessionIn(groupId)
    setEditingSession('new')
  }
  const [showQuickConnect, setShowQuickConnect] = useState(false)
  const [importSource, setImportSource] = useState<'ssh' | 'mremoteng' | null>(null)
  /** Which page Settings should open on, or null while it is closed. */
  const [settingsTab, setSettingsTab] = useState<SettingsTab | null>(null)
  /** The host being opened several times over, once that has been asked for. */
  const [multiConnecting, setMultiConnecting] = useState<SessionProfile | null>(null)
  const [query, setQuery] = useState('')
  const queryRef = useRef<HTMLInputElement | null>(null)
  /** Where a host's first click found the window — see `state/clickPlace`. */
  const clickedFrom = useRef<Place | null>(null)
  const [groupDialog, setGroupDialog] = useState<{
    group?: SessionGroup
    parentId: string | null
  } | null>(null)
  const [dropTarget, setDropTarget] = useState<string | null>(null)
  /** The gap a host is about to land in: which row, and which side of it. */
  const [dropEdge, setDropEdge] = useState<{ id: string; place: 'before' | 'after' } | null>(null)
  /**
   * What is being dragged right now. dragover only exposes the MIME type, not
   * the payload, so telling a host drag from a group drag needs this.
   */
  const [dragItem, setDragItem] = useState<DragItem | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  /**
   * The open context menu, and the row it was opened on. That row is marked
   * while the menu stands, so it is plain which host the menu will act on —
   * without selecting it, which would throw away a selection being built.
   */
  const [menu, setMenu] = useState<{
    x: number
    y: number
    items: MenuItem[]
    forId?: string
  } | null>(null)
  const [collapsed, setCollapsed] = useState<Set<string>>(loadCollapsed)
  /** Hosts waiting to be put into a brand new collection. */
  const [collecting, setCollecting] = useState<string[] | null>(null)
  /** A folder's sync, once its repository has been read and before it is taken. */
  const [syncing, setSyncing] = useState<{
    folder: SessionGroup
    preview: GitFolderPreview
  } | null>(null)
  /** The mirrored host whose local settings are being edited. */
  const [overriding, setOverriding] = useState<SessionProfile | SessionGroup | null>(null)

  /**
   * Every folder opened or closed at once — the collections below the groups
   * too, which the panel that draws them is told through `fold`.
   */
  const [fold, setFold] = useState<{ open: boolean; at: number } | null>(null)
  /** The inventory, collections and multi-windows: their order, and which are folded. */
  const sections = useTreeSections(query.trim() !== '', settings.expandOnArrowOnly)
  function foldAll(open: boolean): void {
    // Expand all leaves nothing hidden, a folded section included. Collapse all
    // stops at the folders: it is there to tidy them, not to hide the sections.
    if (open) sections.unfoldAll()
    const next = new Set(open ? [] : groups.map((g) => g.id))
    localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...next]))
    setCollapsed(next)
    setFold({ open, at: Date.now() })
  }

  function toggleCollapsed(groupId: string): void {
    setCollapsed((prev) => {
      const next = new Set(prev)
      if (next.has(groupId)) next.delete(groupId)
      else next.add(groupId)
      localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...next]))
      return next
    })
  }

  /**
   * Keeps the tree on the host of the tab in front: selects it, opens the
   * folders above it and scrolls it into view. Only when the tab changes — a
   * selection built by hand is left alone until you move to another tab.
   *
   * Read through a ref rather than listed as dependencies: the hosts and their
   * placements change on every save and sync, and each change would otherwise
   * snap the selection back to the tab's host.
   */
  const revealState = useRef({ sessions, groups, hostsByGroup })
  revealState.current = { sessions, groups, hostsByGroup }
  useEffect(() => {
    if (!settings.revealActiveHost || !frontHostId) return
    const state = useStore.getState()
    if (state.selectedHostIds.length !== 1 || state.selectedHostIds[0] !== frontHostId) {
      state.selectOnlyHost(frontHostId)
    }
    const { sessions: hosts, groups: folders, hostsByGroup: placed } = revealState.current
    const host = hosts.find((h) => h.id === frontHostId)
    if (host) {
      const parents = isGitNode(host.id)
        ? [...placed].filter(([, ids]) => ids.has(host.id)).map(([groupId]) => groupId)
        : host.groupId
          ? [host.groupId]
          : []
      const above = new Set<string>()
      for (const start of parents) {
        let cursor: string | null = start
        while (cursor && !above.has(cursor)) {
          above.add(cursor)
          cursor = folders.find((g) => g.id === cursor)?.parentId ?? null
        }
      }
      setCollapsed((prev) => {
        if (![...above].some((id) => prev.has(id))) return prev
        const next = new Set([...prev].filter((id) => !above.has(id)))
        localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...next]))
        return next
      })
    }
    requestAnimationFrame(() =>
      document
        .querySelector(`.sidebar [data-host-id="${CSS.escape(frontHostId)}"]`)
        ?.scrollIntoView({ block: 'nearest' })
    )
  }, [frontHostId, settings.revealActiveHost])

  /**
   * Opens the host in a tab. An account named here is used for that tab alone —
   * it travels on the pane, so a reconnect keeps it, and the saved host is not
   * touched by any of it.
   */
  function connect(
    session: SessionProfile,
    credentialId?: string,
    admin?: boolean,
    again = false,
    doubleClick = false
  ): void {
    const credential = credentials.find((c) => c.id === credentialId)
    const title = paneTitle(session.name, credential)
    // Not always a new tab: see `openHost`.
    openHost(
      admin ? `${title} · ${t('console')}` : title,
      { kind: 'session', sessionId: session.id, credentialId, admin },
      colourFor(session),
      undefined,
      again,
      doubleClick
    )
  }

  /** The colour a host wears here: its own, else its folder's. */
  function colourFor(s: SessionProfile): string | undefined {
    return colourOf(s, s.groupId, groups)
  }

  /** user@host as it will actually be used, inheritance included. */
  function addressOf(s: SessionProfile): string {
    const { username } = resolveAuth(s, s.groupId, groups, {
      protocol: protocolOf(s),
      credentials
    })
    return username ? `${username}@${s.host}` : s.host
  }

  const needle = query.trim().toLowerCase()
  /** Whether the inventory section below has something to show for the filter. */
  const inventoryMatches = useStore((s) =>
    needle === ''
      ? false
      : s.inventoryTrees.some((tree) =>
          tree.sessions.some((h) => `${h.name} ${h.host}`.toLowerCase().includes(needle))
        )
  )
  const visible = useMemo(
    () =>
      needle
        ? sessions.filter((s) => {
            const { username } = resolveAuth(s, s.groupId, groups, {
              protocol: protocolOf(s),
              credentials
            })
            const address = username ? `${username}@${s.host}` : s.host
            return [s.name, s.host, address, ...s.tags].some((f) =>
              f.toLowerCase().includes(needle)
            )
          })
        : sessions,
    [sessions, groups, needle, credentials]
  )

  /**
   * Hosts under each group, for the whole tree and for what the search left.
   * A mirrored host sits wherever its folder's layout puts it — possibly under
   * several groups; a saved one sits in its own group.
   */
  const byGroupOf = useMemo(() => {
    const mirroredIn = new Map<string, string[]>()
    for (const [groupId, hostIds] of hostsByGroup) {
      for (const id of hostIds) {
        const placed = mirroredIn.get(id)
        if (placed) placed.push(groupId)
        else mirroredIn.set(id, [groupId])
      }
    }
    const index = (list: SessionProfile[]): Map<string, SessionProfile[]> => {
      const byGroup = new Map<string, SessionProfile[]>()
      for (const s of list) {
        const placed = isGitNode(s.id) ? (mirroredIn.get(s.id) ?? []) : s.groupId ? [s.groupId] : []
        for (const groupId of placed) {
          const hosts = byGroup.get(groupId)
          if (hosts) hosts.push(s)
          else byGroup.set(groupId, [s])
        }
      }
      return byGroup
    }
    return index
  }, [hostsByGroup])
  const allByGroup = useMemo(() => byGroupOf(sessions), [byGroupOf, sessions])
  const visibleByGroup = useMemo(
    () => (visible === sessions ? allByGroup : byGroupOf(visible)),
    [byGroupOf, visible, sessions, allByGroup]
  )

  function hostsIn(groupId: string, list: SessionProfile[]): SessionProfile[] {
    const index =
      list === visible ? visibleByGroup : list === sessions ? allByGroup : byGroupOf(list)
    return index.get(groupId) ?? []
  }

  /**
   * Folders shown whole while searching: those whose own name matches, and
   * everything inside them. Looking for "prod" should bring up the Prod
   * folder with what is in it, not only the hosts that happen to say prod.
   */
  const wholeGroups = useMemo(() => {
    const whole = new Set<string>()
    if (!needle) return whole
    const byId = new Map(groups.map((g) => [g.id, g]))
    for (const g of groups) {
      const seen = new Set<string>()
      let cursor: SessionGroup | undefined = g
      while (cursor && !seen.has(cursor.id)) {
        if (cursor.name.toLowerCase().includes(needle)) {
          whole.add(g.id)
          break
        }
        seen.add(cursor.id)
        cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined
      }
    }
    return whole
  }, [needle, groups])

  /** The hosts drawn under a folder: all of them in a folder shown whole. */
  function shownIn(groupId: string): SessionProfile[] {
    return hostsIn(groupId, wholeGroups.has(groupId) ? sessions : visible)
  }

  /** Groups holding a match somewhere below them, once per search. */
  const matchingGroups = useMemo(() => {
    const found = new Map<string, boolean>()
    if (!needle) return found
    const visit = (groupId: string): boolean => {
      const known = found.get(groupId)
      if (known !== undefined) return known
      // Settled as "no" before looking down, so a loop in a broken tree ends.
      found.set(groupId, false)
      let match = wholeGroups.has(groupId) || (visibleByGroup.get(groupId)?.length ?? 0) > 0
      for (const child of childrenOf.get(groupId) ?? []) {
        if (visit(child.id)) match = true
      }
      found.set(groupId, match)
      return match
    }
    for (const g of groups) visit(g.id)
    return found
  }, [needle, visibleByGroup, childrenOf, groups, wholeGroups])

  const rootSessions = visible.filter((s) => s.groupId === null)

  /** Ids in the order they appear on screen, so Shift-click can take a range. */
  function flattenOrder(parentId: string | null): string[] {
    const out: string[] = []
    for (const g of (childrenOf.get(parentId) ?? []).filter(
      (g) => !needle || groupHasMatch(g.id)
    )) {
      if (needle === '' && collapsed.has(g.id)) continue
      out.push(...shownIn(g.id).map((s) => s.id))
      out.push(...flattenOrder(g.id))
    }
    return [...new Set(out)]
  }

  function onSessionClick(e: ReactMouseEvent, s: SessionProfile): void {
    if (e.metaKey || e.ctrlKey) {
      toggleHostSelection(s.id)
      return
    }
    if (e.shiftKey) {
      selectHostRange([...flattenOrder(null), ...rootSessions.map((x) => x.id)], s.id)
      return
    }
    // Selects, never connects: opening a host is a double-click, so that a
    // stray click on the tree cannot start a session by itself. A host that is
    // already open is shown, though — that starts nothing.
    selectOnlyHost(s.id)
    // The second click of a double-click opens; it does not move on to the
    // next place the host is open in.
    if (e.detail > 1) return
    clickedFrom.current = currentPlace()
    revealSession(s.id)
  }

  /**
   * Deleting is permanent and the secret goes with it, so it always asks first
   * — and it lives in the context menu only, never as a button on the row.
   */
  async function deleteSessions(ids: string[]): Promise<void> {
    // A mirrored host is not ours to delete: it exists because the repository
    // names it, and the way to be rid of it is to untick its group on a sync.
    const doomed = ids.filter((id) => !isGitNode(id))
    const names = doomed
      .map((id) => sessions.find((s) => s.id === id)?.name)
      .filter((n): n is string => Boolean(n))
    if (names.length === 0) return
    const question =
      names.length === 1
        ? t('Delete “{name}”?', { name: names[0] })
        : `${t('Delete these hosts: {count}?', { count: names.length })}\n\n${names.join('\n')}`
    if (!confirmAction(`${question}\n\n${t('This cannot be undone.')}`)) return
    await removeSessions(doomed)
    clearHostSelection()
  }

  /** A group survives filtering if it, or any descendant, still holds a match. */
  function groupHasMatch(groupId: string): boolean {
    return matchingGroups.get(groupId) === true
  }

  function startDrag(e: ReactDragEvent, item: DragItem, label: string, hostIds: string[]): void {
    e.stopPropagation()
    e.dataTransfer.setData(DRAG_MIME, JSON.stringify(item))
    // What a collection takes if this lands on one — see HOSTS_MIME.
    if (hostIds.length > 0) e.dataTransfer.setData(HOSTS_MIME, JSON.stringify(hostIds))
    // Panes accept the same payload as a 'copy' (open here), the tree as a 'move'.
    e.dataTransfer.effectAllowed = 'copyMove'
    setIsDragging(true)
    setDragItem(item)

    // The default drag image is the row plus whatever it contains, which reads
    // as though the branch is moving. A plain chip says exactly what is moving.
    const ghost = document.createElement('div')
    ghost.className = 'drag-ghost'
    ghost.textContent = label
    document.body.appendChild(ghost)
    e.dataTransfer.setDragImage(ghost, 12, 14)
    // Removed once the browser has taken its snapshot.
    setTimeout(() => ghost.remove(), 0)
  }

  function endDrag(): void {
    setIsDragging(false)
    setDragItem(null)
    setDropTarget(null)
    setDropEdge(null)
  }

  function allowDrop(e: ReactDragEvent, targetId: string | null): void {
    if (!e.dataTransfer.types.includes(DRAG_MIME)) return
    // What a repository placed stays where it placed it; such a node is dragged
    // only to be put into a collection or opened in a pane.
    if (dragItem && isGitNode(dragItem.id)) return
    // The contents of a mirrored group are the repository's; a host dropped in
    // would vanish at the next sync without ever having been moved.
    if (targetId && isGitNode(targetId)) return
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect = 'move'
    setDropTarget(targetId ?? ROOT_TARGET)
    setDropEdge(null)
  }

  /**
   * The two questions a row is asked while something is dragged over it, both
   * answered by where in the row the pointer is — see `state/dropZone`, which
   * is where the arithmetic and its tests live.
   */
  function placeFor(e: ReactDragEvent): 'before' | 'after' {
    return dropSide(e.currentTarget.getBoundingClientRect(), e.clientY)
  }

  function folderDropAt(e: ReactDragEvent): 'before' | 'after' | 'inside' {
    return dropZone(e.currentTarget.getBoundingClientRect(), e.clientY)
  }

  /**
   * Hosts are sorted by dropping them into the gap between two rows. Only a host
   * drag does this — a group dragged over a host row still means nothing, so it
   * falls through to the group it is over.
   */
  function allowReorder(e: ReactDragEvent, target: SessionProfile): void {
    if (!dragItem || dragItem.kind !== 'session' || dragItem.id === target.id) return
    // Mirrored hosts sit in the order the inventory gives them.
    if (isGitNode(target.id) || isGitNode(dragItem.id)) return
    if (!e.dataTransfer.types.includes(DRAG_MIME)) return
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect = 'move'
    setDropTarget(null)
    // dragover fires continuously; keeping the same object while the gap has not
    // changed spares the whole tree a redraw on every mouse move.
    const place = placeFor(e)
    setDropEdge((cur) =>
      cur?.id === target.id && cur.place === place ? cur : { id: target.id, place }
    )
  }

  async function handleReorderDrop(e: ReactDragEvent, target: SessionProfile): Promise<void> {
    e.preventDefault()
    e.stopPropagation()
    const place = placeFor(e)
    setDropEdge(null)
    const raw = e.dataTransfer.getData(DRAG_MIME)
    if (!raw) return
    const item = JSON.parse(raw) as DragItem
    if (item.kind !== 'session' || item.id === target.id) return
    await reorderSession(item.id, target.id, place)
  }

  /**
   * A folder dragged over another folder: sorted into the gap at either edge,
   * or dropped inside it from the middle. Anything else — a host — keeps
   * meaning "inside", which is what it has always meant.
   */
  function allowGroupDrop(e: ReactDragEvent, target: SessionGroup): void {
    if (dragItem?.kind !== 'group' || dragItem.id === target.id || isGitNode(dragItem.id)) {
      allowDrop(e, target.id)
      return
    }
    if (!e.dataTransfer.types.includes(DRAG_MIME)) return
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect = 'move'

    const at = folderDropAt(e)
    if (at === 'inside') {
      setDropEdge(null)
      setDropTarget(target.id)
      return
    }
    setDropTarget(null)
    // dragover fires continuously; keeping the same object while the gap has
    // not changed spares the whole tree a redraw on every mouse move.
    setDropEdge((cur) =>
      cur?.id === target.id && cur.place === at ? cur : { id: target.id, place: at }
    )
  }

  async function handleGroupDrop(e: ReactDragEvent, target: SessionGroup): Promise<void> {
    const raw = e.dataTransfer.getData(DRAG_MIME)
    if (!raw) return
    const item = JSON.parse(raw) as DragItem
    if (item.kind !== 'group' || item.id === target.id || isGitNode(item.id)) {
      await handleDrop(e, target.id)
      return
    }
    e.preventDefault()
    e.stopPropagation()
    const at = folderDropAt(e)
    setDropTarget(null)
    setDropEdge(null)
    if (at === 'inside') await moveGroup(item.id, target.id)
    else await reorderGroup(item.id, target.id, at)
  }

  async function handleDrop(e: ReactDragEvent, targetGroupId: string | null): Promise<void> {
    e.preventDefault()
    e.stopPropagation()
    setDropTarget(null)
    setDropEdge(null)
    const raw = e.dataTransfer.getData(DRAG_MIME)
    if (!raw) return
    const item = JSON.parse(raw) as DragItem
    if (isGitNode(item.id) || (targetGroupId && isGitNode(targetGroupId))) return
    if (item.kind === 'session') await moveSession(item.id, targetGroupId)
    else if (item.kind === 'group') await moveGroup(item.id, targetGroupId)
  }

  /*
   * A tab's right-click, which asks for its host's menu. This tree holds the
   * saved hosts and those mirrored from git; an inventory host's menu belongs
   * to the Inventory tree, which is mounted only while its tab is shown — so
   * that tab is brought forward, and the tree takes the request from there.
   */
  const hostMenuRequest = useStore((st) => st.hostMenuRequest)
  useEffect(() => {
    if (!hostMenuRequest) return
    const { hostId, x, y, tabId } = hostMenuRequest
    const state = useStore.getState()
    const host = sessions.find((h) => h.id === hostId)
    if (host) {
      state.requestHostMenu(null)
      setMenu({
        x,
        y,
        items: [...sessionMenu(host, x, y, true), ...tabMenuItems(t, tabId)],
        forId: host.id
      })
    } else if (findHost(state, hostId)?.fromInventory) {
      // The inventory section of this tree answers it, with its own menu.
    } else {
      state.requestHostMenu(null)
    }
    // The request is what this answers; the rest is read as it stands then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hostMenuRequest])

  function sessionMenu(
    s: SessionProfile,
    atX: number,
    atY: number,
    /** Asked for from a tab, which is about this host and no selection. */
    alone = false
  ): MenuItem[] {
    const state = useStore.getState()
    const activeTab = currentTab(state)
    // Right-clicking inside a selection acts on the whole of it; right-clicking
    // outside one acts on that row alone, whatever else happens to be ticked.
    const targets =
      !alone && selectedHostIds.includes(s.id)
        ? selectedHostIds.filter((id) => sessions.some((x) => x.id === id))
        : [s.id]
    // A host the repository describes is not edited in place: what is set on it
    // is kept here, outside the repository, and re-applied after every sync.
    const mirrored = isGitNode(s.id)
    const deletable = targets.filter((id) => !isGitNode(id))
    return [
      { label: t('Connect'), onSelect: () => connect(s) },
      // While a click brings an open host forward, this is how to get a second
      // one. Never for a desktop: a second tab would end the first's session.
      ...(settings.reuseOpenHost && protocolOf(s) !== 'rdp'
        ? [{ label: t('Open another tab'), onSelect: () => connect(s, undefined, false, true) }]
        : []),
      {
        label: t('Connect in split'),
        disabled: !activeTab,
        onSelect: () => {
          if (!activeTab) return
          state.splitPaneWith(
            activeTab.id,
            activeTab.activePaneId,
            'row',
            'after',
            s.name,
            { kind: 'session', sessionId: s.id },
            colourFor(s)
          )
        }
      },
      // The account list opens as a second menu where the first one stood, so
      // the choice is made in the place the eye is already looking.
      ...connectMenuItems({
        t,
        credentials,
        connectAs: (credentialId) => connect(s, credentialId),
        showMenu: (items) => setMenu({ x: atX, y: atY, items, forId: s.id }),
        manageAccounts: () => setSettingsTab('accounts'),
        openMultiConnect: () => setMultiConnecting(s),
        connectConsole: protocolOf(s) === 'rdp' ? () => connect(s, undefined, true) : undefined
      }),
      {
        label:
          targets.length > 1
            ? t('Add {count} hosts to a collection…', { count: targets.length })
            : t('Add to collection…'),
        onSelect: () =>
          setMenu({
            x: atX,
            y: atY,
            forId: s.id,
            items: collectionItems({
              t,
              collections,
              add: (id) => void addToCollection(id, targets),
              create: () => setCollecting(targets)
            })
          })
      },
      ...(mirrored
        ? [
            {
              label: t('Local settings…'),
              separated: true,
              onSelect: () => setOverriding(s)
            },
            {
              label: t('Reset local settings'),
              disabled: !gitOverrides.some((o) => o.nodeId === s.id),
              onSelect: () => clearGitFolderOverride(s.id)
            },
            {
              label: t('Copy {address}', { address: addressOf(s) }),
              onSelect: () => window.td.clipboard.write(addressOf(s))
            }
          ]
        : []),
      ...(mirrored
        ? []
        : [
            {
              label: t('Duplicate'),
              separated: true,
              onSelect: () => {
                upsertSession(duplicateProfile(s, nanoid(), `${s.name} copy`, Date.now()))
              }
            },
            { label: t('Edit…'), onSelect: () => setEditingSession(s) },
            {
              label: t('Copy {address}', { address: addressOf(s) }),
              onSelect: () => window.td.clipboard.write(addressOf(s))
            },
            {
              label: deletable.length > 1 ? `Delete ${deletable.length} hosts…` : t('Delete…'),
              danger: true,
              separated: true,
              disabled: deletable.length === 0,
              onSelect: () => deleteSessions(deletable)
            }
          ])
    ]
  }

  /** The group and everything nested under it. A fixpoint, so a cycle cannot hang it. */
  function groupSubtree(groupId: string): Set<string> {
    const ids = new Set([groupId])
    let grew = true
    while (grew) {
      grew = false
      for (const g of groups) {
        if (g.parentId && ids.has(g.parentId) && !ids.has(g.id)) {
          ids.add(g.id)
          grew = true
        }
      }
    }
    return ids
  }

  /** Every host in a folder and the folders inside it, each once, in tree order. */
  function hostsUnder(groupId: string): SessionProfile[] {
    // Include hosts from every visible placement, deduplicated by session id.
    const inGroup = groupSubtree(groupId)
    const hostIds = new Set([...inGroup].flatMap((id) => hostsIn(id, sessions).map((s) => s.id)))
    return sessions.filter((s) => hostIds.has(s.id))
  }

  /** What a host dragged from the tree carries: the whole selection it is part of. */
  function draggedHosts(s: SessionProfile): string[] {
    return selectedHostIds.includes(s.id)
      ? selectedHostIds.filter((id) => sessions.some((x) => x.id === id))
      : [s.id]
  }

  function groupMenu(groupId: string): MenuItem[] {
    const group = groups.find((g) => g.id === groupId)
    const hosts = hostsUnder(groupId)
    const webUrl = group?.git ? repoWebUrl(group.git) : undefined
    return [
      {
        label: t('Open all in a new workspace ({count})', { count: hosts.length }),
        disabled: hosts.length === 0,
        onSelect: () =>
          openMany(
            hosts.map((s) => ({
              title: s.name,
              target: { kind: 'session' as const, sessionId: s.id },
              color: colourFor(s)
            })),
            'workspace',
            group?.name,
            { groupId }
          )
      },
      ...(group?.git
        ? [
            {
              label: t('Sync with git…'),
              separated: true,
              disabled: gitSyncing.includes(groupId),
              onSelect: () => startSync(group)
            },
            {
              label: t('Open in browser'),
              disabled: !webUrl,
              // The main process hands an http(s) link to the system browser.
              onSelect: () => {
                if (webUrl) window.open(webUrl, '_blank')
              }
            }
          ]
        : []),
      {
        label: t('Edit group…'),
        separated: !group?.git,
        disabled: !group,
        onSelect: () => {
          if (!group) return
          if (isGitNode(groupId)) setOverriding(group)
          else setGroupDialog({ group, parentId: group.parentId })
        }
      },
      {
        label: t('New session here'),
        disabled: isGitNode(groupId),
        onSelect: () => newSession(groupId)
      },
      {
        label: t('New subgroup…'),
        disabled: isGitNode(groupId),
        onSelect: () => setGroupDialog({ parentId: groupId })
      },
      {
        label: t('Delete group…'),
        disabled: isGitNode(groupId),
        danger: true,
        separated: true,
        onSelect: () => {
          // Saved hosts survive — they move up to the parent — so the prompt
          // says so. Mirrored ones do not: they exist because this folder
          // mirrors a repository, and go with it.
          const moved = savedSessions.filter((s) => s.groupId === groupId).length
          const note =
            moved > 0
              ? `\n\n${t('Its hosts move up a level and are kept: {count}.', { count: moved })}`
              : ''
          const mirroredCount = group?.git
            ? (gitTrees.find((tree) => tree.groupId === groupId)?.sessions.length ?? 0)
            : 0
          const gitNote =
            mirroredCount > 0
              ? `\n\n${t('Hosts mirrored from git go with it, along with the local settings and passwords kept for them: {count}.', { count: mirroredCount })}`
              : ''
          const question = t('Delete the group “{name}”?', { name: group?.name ?? '' })
          if (confirmAction(`${question}${note}${gitNote}`)) {
            removeGroup(groupId)
          }
        }
      }
    ]
  }

  /**
   * Reads a folder's repository, then asks what to take from it.
   *
   * Two steps with the dialog between them: until it is answered nothing on disk
   * has changed, so cancelling leaves the folder showing exactly what it showed.
   */
  async function startSync(folder: SessionGroup): Promise<void> {
    const preview = await previewGitFolder(folder.id)
    if (preview) setSyncing({ folder, preview })
  }

  function renderSession(s: SessionProfile, paddingLeft: number): JSX.Element {
    const edge = dropEdge?.id === s.id ? ` drop-${dropEdge.place}` : ''
    const mirrored = isGitNode(s.id)
    const Kind = protocolOf(s) === 'rdp' ? DesktopIcon : TerminalIcon
    const colour = colourFor(s)
    return (
      <div
        className={`tree-item ${colour ? 'tinted' : ''} ${
          selectedHostIds.includes(s.id) ? 'selected' : ''
        }${menu?.forId === s.id ? ' menu-open' : ''}${edge}`}
        onContextMenu={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setMenu({
            x: e.clientX,
            y: e.clientY,
            items: sessionMenu(s, e.clientX, e.clientY),
            forId: s.id
          })
        }}
        key={s.id}
        data-host-id={s.id}
        style={{ paddingLeft, ...(colour ? { '--host-colour': colour } : {}) } as CSSProperties}
        // A host from a repository is dragged too, though only a collection or
        // a pane will take it: its place in the tree is the repository's.
        draggable
        onDragStart={(e) => {
          const hostIds = draggedHosts(s)
          const label =
            hostIds.length > 1
              ? t('{name} and {count} more', { name: s.name, count: hostIds.length - 1 })
              : s.name
          startDrag(e, { kind: 'session', id: s.id }, label, hostIds)
        }}
        onDragEnd={endDrag}
        onDragOver={(e) => allowReorder(e, s)}
        onDragLeave={() => setDropEdge((cur) => (cur?.id === s.id ? null : cur))}
        onDrop={(e) => handleReorderDrop(e, s)}
        onClick={(e) => onSessionClick(e, s)}
        onDoubleClick={(e) => {
          const row = e.currentTarget
          returnTo(clickedFrom.current)
          connect(s, undefined, false, false, true)
          morphOpen(row, currentTab(useStore.getState())?.id, { title: s.name, colour })
        }}
        title={
          mirrored
            ? t(
                'From the repository this folder mirrors · double-click to connect · drag into a collection'
              )
            : t(
                'Double-click to connect · drag to sort, to move between groups or into a collection'
              )
        }
      >
        <span className="name">
          <span
            className={`session-kind ${connected.has(s.id) ? 'live' : ''}`}
            title={
              connected.has(s.id)
                ? t('Open now')
                : protocolOf(s) === 'rdp'
                  ? t('Opens a desktop')
                  : t('Opens a terminal')
            }
          >
            <Kind />
          </span>
          {s.name}
          {s.groupId && s.inheritAuth === false && (
            <span className="no-inherit" title={t('Does not inherit settings from its group')}>
              ⊘
            </span>
          )}
        </span>
        {/* Nothing on the right, and that is the point.
         *
         * An Edit button stood here, hidden until the row was hovered and laid
         * out regardless — which is how `visibility: hidden` works, and which
         * cost every row some forty pixels of width for a control shown one
         * second in a thousand. Names ended in an ellipsis with visible empty
         * space after it, and in a folder three levels deep that was most of
         * the name. The context menu already had Edit, and Local settings for a
         * host from a repository; deleting was only ever there. */}
      </div>
    )
  }

  function renderSection(id: SectionId): JSX.Element {
    const section = sections.controls(id)
    if (id === 'inventory') return <InventoryTree query={query} fold={fold} section={section} />
    if (id === 'collections')
      return <CollectionsPanel query={query} fold={fold} section={section} />
    return <MultiWindowsPanel query={query} section={section} />
  }

  function renderGroups(parentId: string | null, depth: number): JSX.Element[] {
    return (childrenOf.get(parentId) ?? [])
      .filter((g) => !needle || groupHasMatch(g.id))
      .map((g) => {
        // While filtering, stay expanded — matches must not hide inside a closed group.
        const isCollapsed = needle === '' && collapsed.has(g.id)
        const childCount = shownIn(g.id).length + (childrenOf.get(g.id)?.length ?? 0)
        const isSyncing = gitSyncing.includes(g.id)
        const colour = colourOf(g, g.parentId, groups)

        return (
          <div className="tree-group" key={g.id}>
            <div
              className={`tree-item${colour ? ' tinted' : ''}${
                dropTarget === g.id ? ' drop-target' : ''
              }${dropEdge?.id === g.id ? ` drop-${dropEdge.place}` : ''}${
                menu?.forId === g.id ? ' menu-open' : ''
              }`}
              style={
                {
                  paddingLeft: groupIndent(depth),
                  ...(colour ? { '--host-colour': colour } : {})
                } as CSSProperties
              }
              draggable
              onDragStart={(e) =>
                startDrag(
                  e,
                  { kind: 'group', id: g.id },
                  g.name,
                  hostsUnder(g.id).map((h) => h.id)
                )
              }
              onDragEnd={endDrag}
              onDragOver={(e) => allowGroupDrop(e, g)}
              onDragLeave={() => {
                setDropTarget(null)
                setDropEdge((cur) => (cur?.id === g.id ? null : cur))
              }}
              onDrop={(e) => handleGroupDrop(e, g)}
              onClick={(e) => {
                if (togglesFolder(e, settings.expandOnArrowOnly)) toggleCollapsed(g.id)
              }}
              onContextMenu={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setMenu({ x: e.clientX, y: e.clientY, items: groupMenu(g.id), forId: g.id })
              }}
              /* A folder tied to a repository is still a folder, and keeps the
                 folder's own icon; the link beside it is the difference. What a
                 sync last did is here rather than on a line of its own under
                 every such folder — three lines of grey text per folder is what
                 the tree looked like, and it is a thing you go and look at, not
                 a thing you read past. */
              title={
                g.git
                  ? `${isSyncing ? t('Reading the repository…') : ago(t, g.git.lastSyncedAt)}` +
                    (g.git.lastRevision ? ` · ${g.git.lastRevision}` : '') +
                    ` · ${g.git.branch || t('default branch')}` +
                    ` · ${g.git.repoUrl}`
                  : isGitNode(g.id)
                    ? t('Settings kept here, over what the repository says')
                    : t(
                        'Drag by the edge of a row to sort · drop onto a folder to put it inside · onto a collection to add its hosts'
                      )
              }
            >
              <span className={`tree-group-title name ${isCollapsed ? '' : 'open'}`}>
                <Chevron open={!isCollapsed} /> <FolderIcon open={!isCollapsed} />
                {g.git && <span className="git-mark">🔗</span>} {g.name}
                {/* The one thing the button that stood here carried by
                      itself: it turned into an ellipsis while a sync ran, and
                      nothing else on screen said a folder was busy. */}
                {isSyncing && <span className="settings-note"> …</span>}
              </span>
              {childCount > 0 && <span className="child-count">{childCount}</span>}
              {/* The same two buttons went for the same reason: reserved
                    width on every folder row, sixty pixels of it, for Sync with
                    git and New subgroup — both of which the context menu has
                    had all along. A sync in progress says so in the line under
                    the folder, which is where the branch and revision are. */}
            </div>
            {/* Only when a sync went wrong. That is not a caption to read past:
                the folder goes on showing what it already had, and without this
                a failed sync looks exactly like one that changed nothing. */}
            {g.git && !isSyncing && (gitErrors[g.id] ?? g.git.lastError) && (
              <div className="inventory-error" style={{ paddingLeft: hostIndent(depth) }}>
                {gitErrors[g.id] ?? g.git.lastError}
              </div>
            )}
            {!isCollapsed && (
              <TreeChildren indent={groupIndent(depth)}>
                {shownIn(g.id).map((s) => renderSession(s, hostIndent(depth)))}
                {renderGroups(g.id, depth + 1)}
              </TreeChildren>
            )}
          </div>
        )
      })
  }

  return (
    <div className="sidebar" style={{ width, flex: `0 0 ${width}px` }}>
      {/* The grip sits on the panel's own right edge, over the border, so there
          is something to take hold of without a strip of its own taking room
          from the list. */}
      <div
        className="sidebar-resize"
        title={t('Drag to resize the panel')}
        onMouseDown={(e) =>
          startWidthDrag(e, {
            from: width,
            sign: 1,
            min: SIDEBAR_MIN,
            max: SIDEBAR_MAX,
            apply: setWidth,
            persist: saveSidebarWidth
          })
        }
      />
      {/* Not while a session is full screen.
       *
       * This strip is a window-drag region, which is not a paint effect: it is
       * handed to the operating system, and the operating system takes the
       * mouse over it before the page is told anything at all. Full screen is
       * asked for on a *pane*, so this sidebar stops being drawn but does not
       * stop being laid out — and the region went on sitting at the top-left of
       * the display, roughly this panel wide and twenty-eight points tall,
       * swallowing every click meant for the desktop underneath. Invisible,
       * because there was nothing left to see; and reported, twice, as a corner
       * of the far machine that had stopped responding.
       *
       * Removed rather than marked `no-drag`, so there is no region to get the
       * arithmetic of wrong. */}
      {!fullscreen && <div className="titlebar-spacer" />}

      <div className="sidebar-header" style={{ borderTop: 'none' }}>
        <div className="filter-field">
          <input
            ref={queryRef}
            placeholder={t('Filter hosts and groups…')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              // Escape empties a filter that has something in it, as the cross
              // does; an empty one lets the key go on to whatever wants it.
              if (e.key === 'Escape' && query) {
                e.stopPropagation()
                setQuery('')
              }
            }}
          />
          {query && (
            <button
              type="button"
              className="filter-clear"
              title={t('Clear filter')}
              aria-label={t('Clear filter')}
              onClick={() => {
                setQuery('')
                // Back into the field, ready for the next thing to look for.
                queryRef.current?.focus()
              }}
            >
              <CloseIcon />
            </button>
          )}
        </div>
      </div>

      {/* One tree: saved hosts, the inventories, collections and multi-windows.
          The inventory had a tab of its own until 0.27 — see InventoryTree. */}
      <>
        <div className="sidebar-header">
          <button className="primary" style={{ flex: 1 }} onClick={() => newSession(null)}>
            {t('+ Session')}
          </button>
          <button onClick={() => setGroupDialog({ parentId: null })}>{t('+ Group')}</button>
          <button
            title={t('Import hosts')}
            aria-label={t('Import hosts')}
            onClick={(event) => {
              event.stopPropagation()
              const { left, bottom } = event.currentTarget.getBoundingClientRect()
              setMenu({
                x: left,
                y: bottom,
                items: [
                  { label: t('Import from ~/.ssh/config'), onSelect: () => setImportSource('ssh') },
                  {
                    label: t('Import from mRemoteNG XML'),
                    onSelect: () => setImportSource('mremoteng')
                  }
                ]
              })
            }}
          >
            ⇩
          </button>
        </div>
        <div className="sidebar-header" style={{ borderTop: 'none' }}>
          <button style={{ flex: 1 }} onClick={() => setShowQuickConnect(true)}>
            {t('Quick connect…')}
          </button>
          <button
            className="icon-button"
            title={t('Expand all')}
            aria-label={t('Expand all')}
            onClick={() => foldAll(true)}
          >
            <ExpandAllIcon />
          </button>
          <button
            className="icon-button"
            title={t('Collapse all')}
            aria-label={t('Collapse all')}
            onClick={() => foldAll(false)}
          >
            <CollapseAllIcon />
          </button>
        </div>
        <div className="sidebar-tree">
          {renderGroups(null, 0)}

          {rootSessions.length > 0 && (
            <div className="tree-group">
              <div className="tree-group-title">{t('Sessions')}</div>
              {rootSessions.map((s) => renderSession(s, groupIndent(0)))}
            </div>
          )}

          {groups.length === 0 && sessions.length === 0 && (
            <div style={{ padding: 12, color: 'var(--text-dim)', fontSize: 12 }}>
              {t('No saved sessions yet. Click "+ Session" to add one.')}
            </div>
          )}
          {needle !== '' && visible.length === 0 && wholeGroups.size === 0 && !inventoryMatches && (
            <div style={{ padding: 12, color: 'var(--text-dim)', fontSize: 12 }}>
              Nothing matches “{query}”.
            </div>
          )}

          {/* An explicit strip, rather than outlining the whole tree, which made
            it look as though the entire structure were being moved. */}
          {isDragging && !(dragItem && isGitNode(dragItem.id)) && (
            <div
              className={`root-drop-zone ${dropTarget === ROOT_TARGET ? 'over' : ''}`}
              onDragOver={(e) => allowDrop(e, null)}
              onDragLeave={() => setDropTarget(null)}
              onDrop={(e) => handleDrop(e, null)}
            >
              {t('Move to top level')}
            </div>
          )}

          {/* Custom sets live in the same tree as the groups, below them: they are
            another way of grouping the very same hosts, not a separate place. */}
          {sections.order.map((id) => (
            <div key={id} {...sections.frame(id)}>
              {renderSection(id)}
            </div>
          ))}
        </div>
      </>

      {/* Only once there is a batch to act on. Every verb here is about several
          hosts at once, and one host is opened by clicking it — so for a single
          selection the bar offered nothing and took a row of the sidebar. */}
      {selectedHostIds.length > 1 && (
        <div className="selection-bar">
          <span className="count">{t('{count} selected', { count: selectedHostIds.length })}</span>
          <span style={{ flex: 1 }} />
          <button className="icon-button" title={t('Clear')} onClick={clearHostSelection}>
            ✕
          </button>
          {/* The four verbs cannot fit beside the count in a sidebar this narrow,
              so they take a row of their own and wrap within it. */}
          <div className="selection-actions">
            <button
              title={t('Each in its own tab, in the current workspace')}
              onClick={() => openSelectedHosts('tabs')}
            >
              {t('Open')}
            </button>
            <button title={t('All tiled in one tab')} onClick={() => openSelectedHosts('grid')}>
              {t('Tile')}
            </button>
            <button
              title={t('A new workspace with a tab per host')}
              onClick={() => openSelectedHosts('workspace')}
            >
              {t('Workspace')}
            </button>
            <button
              title={t('Save these hosts as a collection you can reopen later')}
              onClick={(e) => {
                e.stopPropagation()
                const picked = [...selectedHostIds]
                setMenu({
                  x: e.clientX,
                  y: e.clientY,
                  items: [
                    ...collections.map((c) => ({
                      label: t('Add to “{name}”', { name: c.name }),
                      onSelect: async () => {
                        await addToCollection(c.id, picked)
                        clearHostSelection()
                      }
                    })),
                    {
                      label: t('New collection…'),
                      separated: collections.length > 0,
                      onSelect: () => setCollecting(picked)
                    }
                  ]
                })
              }}
            >
              {t('Collect')}
            </button>
          </div>
        </div>
      )}

      <div className="sidebar-footer">
        <button title={keyHint(t('Snippets (⌘K)'))} onClick={onOpenSnippets}>
          {t('Snippets')}
        </button>
        <span style={{ flex: 1 }} />
        <button
          className="icon-button"
          title={keyHint(t('Shortcuts and features (⌘/)'))}
          onClick={onOpenHelp}
        >
          ?
        </button>
        <button
          className="icon-button"
          title={t('Settings')}
          onClick={() => setSettingsTab('general')}
        >
          ⚙
        </button>
        <button
          className="icon-button"
          title={keyHint(t('Lock vault (⌘L)'))}
          onClick={() => lockVault()}
        >
          🔒
        </button>
      </div>

      {editingSession !== undefined && (
        <SessionDialog
          initial={editingSession === 'new' ? undefined : editingSession}
          defaultGroupId={newSessionIn}
          onClose={() => setEditingSession(undefined)}
        />
      )}
      {showQuickConnect && <QuickConnectDialog onClose={() => setShowQuickConnect(false)} />}
      {importSource === 'ssh' && <ImportSshConfigDialog onClose={() => setImportSource(null)} />}
      {importSource === 'mremoteng' && (
        <ImportMRemoteNgDialog onClose={() => setImportSource(null)} />
      )}
      {settingsTab && (
        <SettingsDialog initialTab={settingsTab} onClose={() => setSettingsTab(null)} />
      )}

      {multiConnecting && (
        <MultiConnectDialog host={multiConnecting} onClose={() => setMultiConnecting(null)} />
      )}

      {collecting && (
        <CollectionDialog
          hostIds={collecting}
          onClose={() => {
            setCollecting(null)
            clearHostSelection()
          }}
        />
      )}

      {menu && (
        <ContextMenu x={menu.x} y={menu.y} items={menu.items} onClose={() => setMenu(null)} />
      )}

      {groupDialog && (
        <GroupDialog
          initial={groupDialog.group}
          parentId={groupDialog.parentId}
          onClose={() => setGroupDialog(null)}
          // A folder that has just been tied to a repository is empty; the sync
          // that fills it is offered rather than left to be found.
          onLinked={(id) => {
            const folder = useStore.getState().groups.find((g) => g.id === id)
            if (folder) startSync(folder)
          }}
        />
      )}

      {syncing && (
        <GitFolderSyncDialog
          folderName={syncing.folder.name}
          preview={syncing.preview}
          onClose={() => setSyncing(null)}
        />
      )}

      {/* The same dialog the Inventory section uses, pointed at this folder's own
          store of local settings — the question it answers is identical. */}
      {overriding && (
        <InventoryOverrideDialog
          node={overriding}
          groups={groups}
          scope="gitFolder"
          onClose={() => setOverriding(null)}
        />
      )}
    </div>
  )
}
