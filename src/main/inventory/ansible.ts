import { asProtocol, type Protocol } from '../../shared/protocols'
import type { AuthDefaults, SessionGroup, SessionProfile } from '../../shared/types'

export interface ParsedInventory {
  groups: SessionGroup[]
  hosts: SessionProfile[]
  /**
   * Host id to every group id that names it, in Ansible's own merge order:
   * parents before children, and alphabetically within a level.
   *
   * Ansible lets a host belong to any number of groups, so the tree has to be
   * able to show it under each of them. The host itself stays a single entity —
   * one id, one set of local overrides, one entry in a collection — and only
   * its placement is plural.
   */
  memberships: Record<string, string[]>
}

/** Vars as they appear in an inventory, group_vars or host_vars file. */
export type AnsibleVars = Record<string, unknown>

/**
 * Ids carry where a node came from, so a local override still addresses the same
 * host after the next sync. `prefix` says which kind of source that is: an
 * Inventory repository, or a Sessions folder tied to git.
 */
export function groupId(sourceId: string, path: string, prefix = 'inv'): string {
  return `${prefix}:${sourceId}:g:${path}`
}

export function hostId(sourceId: string, name: string, prefix = 'inv'): string {
  return `${prefix}:${sourceId}:h:${name}`
}

function str(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim() !== '') return value
  if (typeof value === 'number') return String(value)
  return undefined
}

function num(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) {
    return Number(value)
  }
  return undefined
}

/**
 * A Jinja template or an inline `!vault` value: Ansible resolves those at run
 * time and we cannot, so they say nothing here rather than something wrong.
 * Jinja opens with `{%` and `{#` as well as `{{`; only the last was looked for,
 * and `{% if prod %}root{% endif %}` became a login, and as a port stopped the
 * whole inventory from being read.
 */
function unresolved(value: unknown): boolean {
  return typeof value === 'string' && (/\{[{%#]/.test(value) || value.startsWith('$ANSIBLE_VAULT'))
}

/**
 * A string var as it can be used, or nothing. A template used to be taken as
 * written: `ansible_user: "{{ deploy_user }}"` became the login, and a key file
 * of `"{{ ssh_key }}"` both a path and key authentication, so the host failed
 * to connect instead of inheriting what its groups or the source say.
 */
function stated(value: unknown): string | undefined {
  return unresolved(value) ? undefined : str(value)
}

/**
 * The one thing a template may ask that we can answer: who is connecting.
 * `{{ whoami }}`, or Ansible's own `{{ lookup('env', 'USER') }}` and its
 * Windows spelling `USERNAME`, each optionally `| lower` — so a team's
 * inventory says `"{{ whoami }}_adm"` once and everyone signs in to their own
 * admin account.
 *
 * All of them are this machine's account name, the one a host with no login is
 * reached as, rather than the variable itself: USER is not set on Windows nor
 * USERNAME on a Mac, and the inventory means the person either way. Nothing is
 * run, so `lookup('pipe', 'whoami')` stays a template: a repository the whole
 * team commits to must not run commands on everyone's machine.
 */
const WHOAMI =
  /^\s*(?:whoami|lookup\(\s*(['"])env\1\s*,\s*(['"])(?:USER|USERNAME)\2\s*\))\s*(\|\s*lower\s*)?$/
const EXPRESSION = /\{\{([\s\S]*?)\}\}/g

/**
 * A login or key path as it can be used: `stated`, with the templates above
 * filled in. One with any other template in it still says nothing, and so
 * does every one when the account name is not known.
 */
function statedFor(value: unknown, localUser: string): string | undefined {
  if (typeof value !== 'string' || !localUser) return stated(value)
  const others = value.replace(EXPRESSION, (whole, inner: string) =>
    WHOAMI.test(inner) ? '' : whole
  )
  if (others === value || unresolved(others)) return stated(value)
  // Not `stated` on the result: an account name may itself hold a `{`.
  return str(
    value.replace(EXPRESSION, (_whole, inner: string) =>
      WHOAMI.exec(inner)![3] ? localUser.toLowerCase() : localUser
    )
  )
}

function inventoryPort(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '' || unresolved(value)) return undefined
  const port = num(value)
  if (port === undefined || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Inventory port must be a whole number from 1 to 65535')
  }
  return port
}

/**
 * The value Ansible takes when a setting has two spellings: the later one in
 * the plugin's list that is stated at all, which is always the `ansible_ssh_*`
 * one. `ansible_user` used to win, so `ansible_user: root` inline and
 * `ansible_ssh_user: deploy` in group_vars connected as root where Ansible
 * logs in as deploy. A winner that is a template we cannot fill says nothing:
 * Ansible would fill it in, and the other spelling is not what it would use.
 */
function spelled(vars: AnsibleVars, plain: string, ssh: string): unknown {
  return vars[ssh] !== undefined && vars[ssh] !== null ? vars[ssh] : vars[plain]
}

/**
 * Names compared as Ansible compares them — as Python compares strings, code
 * point by code point, so Z comes before a. localeCompare put a first, and in
 * a tie of depth the wrong group's settings won.
 */
function byCodePoint(a: string, b: string): number {
  // Not `<`: that compares UTF-16 units, and U+10400, a surrogate pair
  // starting D801, came before U+FF21 where Python puts it after.
  const x = [...a]
  const y = [...b]
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    const d = x[i].codePointAt(0)! - y[i].codePointAt(0)!
    if (d !== 0) return d
  }
  return x.length - y.length
}

/**
 * Maps the Ansible connection vars we understand onto our own auth fields.
 * `localUser` is this machine's account name, which a login or key path may
 * ask for; see `WHOAMI`.
 */
export function varsToAuth(vars: AnsibleVars, localUser = ''): AuthDefaults {
  const username = statedFor(spelled(vars, 'ansible_user', 'ansible_ssh_user'), localUser)
  const port = inventoryPort(spelled(vars, 'ansible_port', 'ansible_ssh_port'))
  const key = statedFor(
    spelled(vars, 'ansible_private_key_file', 'ansible_ssh_private_key_file'),
    localUser
  )
  return {
    ...(username ? { username } : {}),
    ...(port ? { port } : {}),
    // A stated key file implies key authentication; anything else is left to
    // the source's own settings rather than guessed at.
    ...(key ? { privateKeyPath: key, authMethod: 'privateKey' as const } : {})
  }
}

/**
 * A level's auth as the tree carries it: `varsToAuth`, with a login the
 * inventory states marked as one, so its password may come from the account
 * kept for it. See `AuthDefaults.inventoryLogin`.
 */
function levelAuth(vars: AnsibleVars, localUser: string): AuthDefaults {
  const auth = varsToAuth(vars, localUser)
  return auth.username ? { ...auth, inventoryLogin: true } : auth
}

/**
 * What a host in this repository speaks, when the repository says so.
 *
 * Ansible has no word for this. Its own `ansible_connection` describes how
 * *Ansible* reaches a machine to run tasks on it, which is a different question
 * from how a person sits down in front of one — a Windows box is managed over
 * WinRM and used over RDP, and plenty of inventories say neither. So this reads
 * a variable of our own, `terminaldeck_protocol`, and reads nothing else:
 * guessing a protocol from a management transport would be right often enough
 * to be trusted and wrong often enough to strand somebody.
 *
 * Unset means the host is left alone, and `protocolOf` then calls it SSH — the
 * same answer every inventory host got before this existed.
 */
export function protocolFromVars(vars: AnsibleVars): Protocol | undefined {
  return asProtocol(vars.terminaldeck_protocol)
}

/**
 * The port such a host is reached on, which for a desktop is not the one
 * Ansible states.
 *
 * `ansible_port` is where *Ansible* connects: WinRM's 5985, or SSH's. Carrying
 * it into a desktop session dials the management port for a screen and fails in
 * a way that reads as a broken host rather than a mislabelled port. So an RDP
 * host takes `terminaldeck_port` when the inventory names one and otherwise
 * nothing at all, which leaves the client on 3389.
 */
function portForProtocol(
  auth: AuthDefaults,
  protocol: Protocol | undefined,
  vars: AnsibleVars
): AuthDefaults {
  if (protocol !== 'rdp') return auth
  const withoutAnsiblePort: AuthDefaults = { ...auth }
  delete withoutAnsiblePort.port
  const stated = inventoryPort(vars.terminaldeck_port)
  return stated ? { ...withoutAnsiblePort, port: stated } : withoutAnsiblePort
}

interface RawGroup {
  hosts?: Record<string, AnsibleVars | null> | null
  children?: Record<string, RawGroup | null> | null
  vars?: AnsibleVars | null
}

/**
 * Turns a parsed Ansible YAML inventory into our groups and sessions.
 *
 * `lookupVars` supplies group_vars/host_vars content, which is where connection
 * details usually live. It wins over vars written in the inventory itself, as in Ansible;
 * see `parseAnsibleInventories`. `localUser` is this machine's account name,
 * for a login that asks for it; see `varsToAuth`.
 */
export function parseAnsibleInventory(
  doc: unknown,
  sourceId: string,
  lookupVars: (kind: 'group' | 'host', name: string) => AnsibleVars = () => ({}),
  prefix = 'inv',
  localUser = ''
): ParsedInventory {
  return parseAnsibleInventories([{ doc, lookupVars }], sourceId, prefix, localUser)
}

/** One inventory file, and where its group_vars and host_vars are looked up. */
export interface InventoryDocument {
  doc: unknown
  lookupVars: (kind: 'group' | 'host', name: string) => AnsibleVars
  /**
   * Where `lookupVars` reads from — the file's directory. Files beside one
   * another share their group_vars and host_vars, which are then read once;
   * a file elsewhere has its own, and they count for every group and host in
   * the inventory, as Ansible reads them, not only for the ones it names.
   */
  varsFrom?: string
}

/** Past this many nodes an inventory is refused rather than drawn. */
const MAX_NODES = 100_000

/**
 * Several inventory files read as the one inventory Ansible makes of them.
 *
 * To Ansible a group is its name. It is written down wherever it is convenient
 * — its hosts in one place, its vars in another, its children in a third, named
 * again as a child of some other group, again in the next file — and all of
 * that is one group. Here a group is a node in a tree, placed by its path, and
 * a group with two parents appears under both. So the files are first read for
 * what each group says, by name, and the tree is drawn from that afterwards:
 *
 * - a group's vars are gathered from every definition, in every file, over
 *   the group_vars beside every file, and every node of that name carries the
 *   result. Only the first definition, and the first file's group_vars, used
 *   to count;
 * - a group's children are its children at every node of that name: `prod`
 *   naming `web`, and `web` given `leaf` elsewhere, puts `leaf` under prod's
 *   web as well, and a host in `leaf` sees prod's login. The tree used to
 *   follow each definition as written, and prod never reached it;
 * - a group's hosts are its hosts at every node of that name, and a host's
 *   host_vars are read beside every file;
 * - `all` is there whether or not a file says so. Ansible makes every group a
 *   child of it, so its vars — from any file, or group_vars/all — reach every
 *   host. A file with no `all` key keeps its top groups at the top (their ids
 *   are what local settings are kept under), and they take all's vars
 *   underneath their own.
 */
export function parseAnsibleInventories(
  docs: InventoryDocument[],
  sourceId: string,
  prefix = 'inv',
  localUser = ''
): ParsedInventory {
  const now = Date.now()

  /** A group naming a host, carrying the vars stated at that mention. */
  interface Claim {
    group: string
    vars: AnsibleVars
  }
  interface Seen {
    name: string
    claims: Claim[]
  }
  const seen = new Map<string, Seen>()
  /** The vars each group states itself, by name, from every definition of it. */
  const statedOf = new Map<string, AnsibleVars>()
  /** Every place group_vars and host_vars are read from, once each, in file order. */
  const places = new Map<string, InventoryDocument['lookupVars']>()
  /** Each group's children by name, from every definition, in the order met. */
  const childrenOf = new Map<string, string[]>()
  /** The groups at the top of the tree: `all`, and the top groups of a file without it. */
  const roots: string[] = []

  const addOnce = (list: string[], name: string): void => {
    if (!list.includes(name)) list.push(name)
  }
  const isGroup = (value: unknown): value is RawGroup | null =>
    value === null || (typeof value === 'object' && !Array.isArray(value))

  docs.forEach(({ doc, lookupVars, varsFrom }, index) => {
    if (!doc || typeof doc !== 'object') return
    const place = varsFrom ?? `#${index}`
    if (!places.has(place)) places.set(place, lookupVars)

    const walk = (name: string, raw: RawGroup | null): void => {
      statedOf.set(name, { ...statedOf.get(name), ...(raw?.vars ?? {}) })

      for (const [pattern, inlineVars] of Object.entries(raw?.hosts ?? {})) {
        for (const hostName of expandHostRange(pattern)) {
          const key = hostId(sourceId, hostName, prefix)
          const entry: Seen = seen.get(key) ?? { name: hostName, claims: [] }
          entry.claims.push({ group: name, vars: inlineVars ?? {} })
          seen.set(key, entry)
        }
      }

      for (const [childName, child] of Object.entries(raw?.children ?? {})) {
        const children = childrenOf.get(name) ?? []
        addOnce(children, childName)
        childrenOf.set(name, children)
        walk(childName, child)
      }
    }

    /*
     * Every key at the top level is a group, and `all` is only the one Ansible
     * gives a meaning to.
     *
     * This used to read `all` and stop, which quietly threw away every other
     * group in the file. That is not an exotic layout: writing the groups as
     * siblings of `all` rather than nesting them under `all.children` is the
     * ordinary way a Kubernetes inventory is laid out, and the hosts still
     * appeared — they are listed under `all.hosts` as well — so the tree looked
     * like it had worked and had simply lost every group in the repository.
     *
     * Ansible makes every group a child of `all`, so that is where they are put.
     * A file with no `all` at all keeps them at the top, as before.
     */
    const root = doc as Record<string, RawGroup | null>
    if ('all' in root) {
      addOnce(roots, 'all')
      walk('all', root.all)
      for (const [name, raw] of Object.entries(root)) {
        if (name === 'all' || !isGroup(raw)) continue
        const children = childrenOf.get('all') ?? []
        addOnce(children, name)
        childrenOf.set('all', children)
        walk(name, raw)
      }
    } else {
      for (const [name, raw] of Object.entries(root)) {
        if (!isGroup(raw)) continue
        addOnce(roots, name)
        walk(name, raw)
      }
    }
  })

  /*
   * The tree, drawn from what the groups said. A group under two parents is
   * placed under each, and its children with it; a group that is its own
   * ancestor, which Ansible refuses, stops where it would repeat.
   */
  const nodes = new Map<string, { id: string; name: string; parentId: string | null }>()
  const nodesOf = new Map<string, string[]>()
  const placeNode = (name: string, parentPath: string | null, above: Set<string>): void => {
    if (above.has(name)) return
    const path = parentPath ? `${parentPath}/${name}` : name
    const id = groupId(sourceId, path, prefix)
    if (nodes.has(id)) return
    if (nodes.size >= MAX_NODES) {
      throw new Error('This inventory places its groups in too many places to show')
    }
    nodes.set(id, {
      id,
      name,
      parentId: parentPath ? groupId(sourceId, parentPath, prefix) : null
    })
    nodesOf.set(name, [...(nodesOf.get(name) ?? []), id])
    const below = new Set(above).add(name)
    for (const child of childrenOf.get(name) ?? []) placeNode(child, path, below)
  }
  for (const name of roots) placeNode(name, null, new Set())

  /** group_vars or host_vars from every place, in file order. */
  const fromPlaces = (kind: 'group' | 'host', name: string): AnsibleVars =>
    [...places.values()].reduce<AnsibleVars>(
      (acc, lookup) => ({ ...acc, ...lookup(kind, name) }),
      {}
    )
  const gathered = new Map<string, AnsibleVars>()
  /**
   * A group's vars, by name: what the inventory states for it, under its
   * group_vars. Ansible reads the group_vars files after the inventory's own
   * vars — `group_vars/web.yml` saying `ansible_user: deploy` beats `vars:`
   * under `web` — and this had it the other way round. (Ansible goes one step
   * further, which a tree read by nearest group cannot: any group's
   * group_vars beat any other group's inline vars, `all` aside.)
   */
  const varsOf = (name: string): AnsibleVars => {
    let vars = gathered.get(name)
    if (!vars) {
      vars = { ...statedOf.get(name), ...fromPlaces('group', name) }
      gathered.set(name, vars)
    }
    return vars
  }

  /** A top group with no all node above it, which takes all's vars beneath its own. */
  const underAll = (node: { name: string; parentId: string | null }): boolean =>
    node.parentId === null && node.name !== 'all'

  /*
   * Each group by what it says itself, and all's word beneath a top group
   * that no all node holds, as a level of its own: merged as raw vars, all's
   * `ansible_user` beat the group's own `ansible_ssh_user`, and merged into
   * the group, all's root counted as z's and beat a's deploy for a host in
   * both. See SessionGroup.fromAll.
   */
  const allAuth = levelAuth(varsOf('all'), localUser)
  // A file that states all gives it a node, and a top group of another file
  // reads that node itself — local settings and all — rather than a copy.
  const allNode = nodes.get(groupId(sourceId, 'all', prefix))
  const groups: SessionGroup[] = [...nodes.values()].map((node) => ({
    ...node,
    ...levelAuth(varsOf(node.name), localUser),
    ...(!allNode && underAll(node) && Object.keys(allAuth).length > 0 ? { fromAll: allAuth } : {}),
    ...(allNode && underAll(node) ? { allId: allNode.id } : {})
  }))
  const groupById = new Map(groups.map((g) => [g.id, g]))
  /**
   * A group's depth as Ansible counts it, from all down. Every group is
   * below all whether a file says so or not, and a top group of a file
   * without all was counted level with another file's all — and lost to it
   * by name, a before all.
   */
  const depths = new Map<string, number>()
  const depthOf = (id: string): number => {
    let depth = depths.get(id)
    if (depth === undefined) {
      const group = groupById.get(id)!
      depth = group.parentId ? depthOf(group.parentId) + 1 : group.name === 'all' ? 0 : 1
      depths.set(id, depth)
    }
    return depth
  }

  const hosts: SessionProfile[] = []
  const memberships: Record<string, string[]> = {}
  for (const [key, entry] of seen) {
    /*
     * Every node of every group that names the host. Ansible merges group vars
     * parents-first and alphabetically within a level, with the last one read
     * winning; the same order picks the node whose connection settings this
     * host inherits — and between two nodes of one group, the later path.
     */
    const claimed = new Set<string>()
    for (const claim of entry.claims) {
      for (const id of nodesOf.get(claim.group) ?? []) claimed.add(id)
    }
    const ordered = [...claimed].sort(
      (a, b) =>
        depthOf(a) - depthOf(b) ||
        byCodePoint(groupById.get(a)!.name, groupById.get(b)!.name) ||
        byCodePoint(a, b)
    )
    if (ordered.length === 0) continue
    const primary = ordered[ordered.length - 1]
    // Vars stated at each mention are the host's own, not its groups', and
    // the last read wins, as Ansible loads them. Sorted by the groups they were
    // written under, a's two mentions in the first and third files went before
    // z's in the second, and z's address won.
    const inline = entry.claims.reduce<AnsibleVars>((acc, claim) => ({ ...acc, ...claim.vars }), {})
    // host_vars over the inventory's own host vars, as Ansible reads them.
    const hostVars = { ...inline, ...fromPlaces('host', entry.name) }

    /*
     * Protocol is resolved here rather than inherited, and the difference
     * matters. Our own groups do not carry one — a group holds a Linux box and
     * a Windows one alike, which is why `protocolOf` asks only the host — but an
     * inventory states it once for a group and plainly means every host in it.
     * So the group chain is read at parse time and the answer written onto the
     * host, along the same order that decides which group's settings it takes.
     */
    const ancestors = new Map<string, SessionGroup>()
    for (const id of ordered) {
      let group = groupById.get(id)
      while (group && !ancestors.has(group.id)) {
        ancestors.set(group.id, group)
        group = group.parentId ? groupById.get(group.parentId) : undefined
      }
    }
    // Every group is below all: with all a node of its own, a host reached
    // through another file's top group is below it too, and reads it in its
    // place; the walk up gets there through the group's allId.
    if (allNode && [...ancestors.values()].some(underAll)) {
      ancestors.set(allNode.id, groupById.get(allNode.id)!)
    }
    const inAnsibleOrder = [...ancestors.values()].sort(
      (a, b) =>
        depthOf(a.id) - depthOf(b.id) || byCodePoint(a.name, b.name) || byCodePoint(a.id, b.id)
    )
    // Each group by what it says itself, all first: laid under every top group,
    // all's vars came back with an empty z, read after a, and beat a's own.
    const fromGroups = inAnsibleOrder.reduce<AnsibleVars>(
      (acc, group) => ({ ...acc, ...varsOf(group.name) }),
      inAnsibleOrder.some(underAll) ? { ...varsOf('all') } : {}
    )
    const protocol = protocolFromVars(hostVars) ?? protocolFromVars(fromGroups)

    /*
     * The host hangs off one group, and Ansible reads every group the host is
     * in and all of their parents. With web under both prod and stage, the
     * chain through stage never saw prod's deploy:2222, and the host connected
     * as nobody on 22. So a host whose groups are more than that one chain
     * keeps them all, in Ansible's order, and resolution reads them in it.
     */
    const onChain = new Set<string>()
    for (let g = groupById.get(primary); g && !onChain.has(g.id);) {
      onChain.add(g.id)
      g = g.parentId ? groupById.get(g.parentId) : undefined
    }
    // Also when several groups of one chain name it: a child opting out of
    // inheriting must not hide a parent that names the host itself.
    const spread = ordered.length > 1 || inAnsibleOrder.some((g) => !onChain.has(g.id))

    hosts.push({
      id: key,
      name: entry.name,
      ...(protocol ? { protocol } : {}),
      host: stated(spelled(hostVars, 'ansible_host', 'ansible_ssh_host')) ?? entry.name,
      groupId: primary,
      tags: [],
      logToFile: false,
      portForwards: [],
      createdAt: now,
      updatedAt: now,
      ...portForProtocol(levelAuth(hostVars, localUser), protocol, { ...fromGroups, ...hostVars }),
      ...(spread
        ? {
            groupOrder: inAnsibleOrder.map((g) => g.id),
            memberOf: ordered
          }
        : {})
    })
    memberships[key] = ordered
  }

  return { groups, hosts, memberships }
}

const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** The most hosts one name may stand for; a typo in a range is not a fleet. */
const MAX_RANGE = 10_000

/**
 * The hosts a name stands for: `web[01:03]` is web01, web02 and web03 to
 * Ansible, `db-[a:c]` three more, and `[1:9:2]` steps by two. One range at a
 * time, the rest of the name expanded after it, as Ansible's
 * expand_hostname_range does; zero-padded bounds keep their width.
 *
 * Every name used to be taken as written, and a range became one host called
 * `web[01:03].example.com` that nothing could reach. A name whose brackets
 * are not a range Ansible would accept is left as it is.
 */
export function expandHostRange(name: string): string[] {
  const open = name.indexOf('[')
  const close = name.indexOf(']', open + 1)
  if (open < 0 || close < 0) return [name]
  const bounds = name.slice(open + 1, close).split(':')
  if (bounds.length !== 2 && bounds.length !== 3) return [name]
  const [first, end, by] = bounds
  const begin = first || '0'
  const step = by === undefined ? 1 : Number(by)
  if (!end || !Number.isInteger(step) || step < 1) return [name]
  const head = name.slice(0, open)
  const tail = name.slice(close + 1)

  let values: string[]
  const a = LETTERS.indexOf(begin)
  const b = LETTERS.indexOf(end)
  if (begin.length === 1 && end.length === 1 && a >= 0 && b >= 0) {
    if (a > b) return [name]
    values = []
    for (let i = a; i <= b; i += step) values.push(LETTERS[i])
  } else {
    if (!/^\d+$/.test(begin) || !/^\d+$/.test(end)) return [name]
    const padded = begin.length > 1 && begin.startsWith('0')
    if (padded && begin.length !== end.length) return [name]
    const from = Number(begin)
    const to = Number(end)
    if (from > to || (to - from) / step >= MAX_RANGE) return [name]
    values = []
    for (let i = from; i <= to; i += step) {
      values.push(padded ? String(i).padStart(begin.length, '0') : String(i))
    }
  }
  const out: string[] = []
  for (const value of values) {
    out.push(...expandHostRange(`${head}${value}${tail}`))
    if (out.length > MAX_RANGE) return [name]
  }
  return out
}
