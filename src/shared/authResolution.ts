import { applyCredential } from './credentials'
import { inheritanceChain } from './inheritance'
import { isSet } from './overrides'
import type { Protocol } from './protocols'
import type {
  AuthDefaults,
  Credential,
  RdpLoginDefaults,
  ResolvedAuth,
  SessionGroup
} from './types'

export const AUTH_FALLBACK: ResolvedAuth = {
  port: 22,
  username: '',
  authMethod: 'password',
  agentForward: false,
  jumpHostId: null,
  followTerminalCwd: false
}

const optedOut = (level: AuthDefaults): boolean => level.inheritAuth === false

/** Port a protocol listens on when nothing along the chain names one. */
const DEFAULT_PORT: Record<Protocol, number> = { ssh: 22, rdp: 3389 }

/**
 * What resolution needs to know beyond the chain itself.
 *
 * Both are optional so that a caller asking only for, say, the jump host need
 * not gather them — but a caller that shows or uses a login must pass the
 * accounts, or a folder's default account is invisible to it.
 */
export interface AuthContext {
  /** The protocol of the host being resolved; SSH when absent. */
  protocol?: Protocol
  /** Saved accounts, so a `credentialId` along the chain can be read. */
  credentials?: Credential[]
}

/**
 * A group as an RDP host sees it: the RDP half of the group's settings in
 * place of the SSH half. See `RdpLoginDefaults`.
 */
function asRdpLevel(group: AuthDefaults & RdpLoginDefaults): AuthDefaults {
  const ownLogin =
    isSet(group.rdpUsername) || isSet(group.rdpSecretRef) || isSet(group.rdpCredentialId)
  return {
    ...group,
    port: group.rdpPort,
    ...(ownLogin
      ? {
          username: group.rdpUsername,
          inventoryLogin: undefined,
          secretRef: group.rdpSecretRef,
          credentialId: group.rdpCredentialId,
          authMethod: 'password' as const,
          privateKeyPath: undefined
        }
      : {})
  }
}

/**
 * The chain a value is looked up along: the item itself, then its group, then
 * that group's parent, and so on. Nearest definition wins.
 *
 * A host an inventory puts in groups beyond that one chain reads them all,
 * latest in Ansible's order first; see `inheritanceChain`. And a top group that no
 * `all` holds has all's word just beneath it; see `withAll`.
 *
 * For an RDP host every group is seen through `asRdpLevel`; the host itself is
 * not, since a host has one protocol and its own fields already mean it.
 */
export function authChain(
  own: AuthDefaults,
  groupId: string | null,
  groups: SessionGroup[],
  context: AuthContext = {}
): AuthDefaults[] {
  const chain = withAll(inheritanceChain(own, groupId, groups, optedOut))
  if (context.protocol !== 'rdp') return chain
  // Passphrases out first, by the methods the levels sign in with: seen as a
  // desktop sees it, a key group with an RDP login says "password", and the
  // child's passphrase for that group's key looked like a password beneath it.
  return withoutPassphrases(chain).map((level, i) =>
    i === 0 ? level : groupLevelFor(level, 'rdp')
  )
}

/**
 * A desktop's chain with the secrets kept for keys taken out.
 *
 * With no RDP login of its own, a group gives a desktop its SSH one, and a
 * group that signs in with a key or the agent keeps the key's passphrase
 * where a password would be: it went to the far end as the Windows password.
 * The way in can be a parent's and the secret a child's, so each group is
 * weighed by the method it signs in with, its own or the one it inherits
 * from further along. The desktop's own secret is its own password.
 */
function withoutPassphrases(chain: AuthDefaults[]): AuthDefaults[] {
  let method: AuthDefaults['authMethod']
  const out = [...chain]
  for (let i = out.length - 1; i > 0; i--) {
    method = out[i].authMethod ?? method
    if ((method === 'privateKey' || method === 'agent') && isSet(out[i].secretRef)) {
      out[i] = { ...out[i], secretRef: undefined }
    }
  }
  /*
   * The host itself, by the method it states and not one it inherits: its
   * own password stays under a group that signs in with a key. An SSH host
   * switched to RDP keeps saying "private key", though, and its dialog goes on
   * showing that method's box — a passphrase, which went to the desktop as
   * the password.
   */
  const own = out[0]
  if (
    own &&
    (own.authMethod === 'privateKey' || own.authMethod === 'agent') &&
    isSet(own.secretRef)
  ) {
    out[0] = { ...own, secretRef: undefined }
  }
  return out
}

/**
 * The levels with all's word put in, as the shallowest of an inventory's.
 *
 * A top group of an inventory with no `all` holds what all says beneath its
 * own; merged into the group, all's root counted as z's and beat a's deploy
 * for a host in both. It goes once, after the last group that holds it — the
 * shallowest of the inventory's — unless every group holding it opts out.
 */
function withAll(levels: AuthDefaults[]): AuthDefaults[] {
  const holds = (level: AuthDefaults): boolean => (level as SessionGroup).fromAll !== undefined
  const last = levels.findLastIndex(holds)
  if (last < 0) return levels
  // Read while any group holding it still inherits, not only the last one.
  if (levels.every((level) => !holds(level) || optedOut(level))) return levels
  const top = levels[last] as SessionGroup
  const all = { ...top.fromAll, id: `${top.id}#all`, name: 'all', parentId: null }
  return [...levels.slice(0, last + 1), all, ...levels.slice(last + 1)]
}

/**
 * What a group gives a host of this protocol: its RDP side to a desktop, so a
 * group's `ansible_port` — WinRM's 5985 as often as not — never becomes the
 * port a desktop is dialled on. Anything that carries a group's settings onto
 * a host goes through here, so it hands over what resolution would.
 */
export function groupLevelFor(
  group: AuthDefaults & RdpLoginDefaults,
  protocol: Protocol | undefined
): AuthDefaults {
  return protocol === 'rdp' ? asRdpLevel(group) : group
}

/**
 * The account a chain signs in with by default, if it does.
 *
 * Identity is decided by the nearest level that states one, as a login or as
 * an account: a host with a login of its own is not overridden by its
 * folder's account, and a host inside a folder with a login is by its own
 * account. An account that has since been deleted names nothing, and the walk
 * goes on past it.
 */
export function defaultCredential(
  chain: AuthDefaults[],
  credentials: Credential[] | undefined
): Credential | undefined {
  for (const level of chain) {
    if (isSet(level.credentialId)) {
      const found = credentials?.find((c) => c.id === level.credentialId)
      if (found) return found
    }
    if (isSet(level.username)) return undefined
  }
  return undefined
}

/**
 * The login an inventory states for a chain to sign in with by password, if
 * it does: no account of the chain's own, password the method, and the level
 * that decides the login one an inventory wrote (`inventoryLogin`).
 */
export function inventoryLoginOf(
  chain: AuthDefaults[],
  credentials: Credential[] | undefined
): string | undefined {
  if (defaultCredential(chain, credentials)) return undefined
  if ((pick(chain, 'authMethod') ?? AUTH_FALLBACK.authMethod) !== 'password') return undefined
  const decides = chain.find((level) => isSet(level.username))
  return decides?.inventoryLogin ? decides.username : undefined
}

/**
 * The account whose password a chain signs in with because an inventory names
 * its login.
 *
 * A team's inventory says who signs in — `ansible_user: devops` — and never
 * the password, which was typed into each host's local settings or at every
 * connect. A sync keeps one account per such login instead (see
 * `Credential.fromInventory`), so the password is typed once.
 *
 * Only the password, and only where nothing else gives one: who signs in and
 * how stay the chain's, and a host with a key, an account of its own, or a
 * password saved anywhere along its chain is left as it was.
 */
export function inventoryAccount(
  chain: AuthDefaults[],
  credentials: Credential[] | undefined
): Credential | undefined {
  const login = inventoryLoginOf(chain, credentials)
  if (!login || isSet(pick(chain, 'secretRef'))) return undefined
  return credentials?.find(
    (c) => c.fromInventory && c.authMethod === 'password' && c.username === login
  )
}

function pick<K extends keyof AuthDefaults>(
  chain: AuthDefaults[],
  key: K
): AuthDefaults[K] | undefined {
  // Empty strings count as "not set", so a blank field in the UI inherits.
  for (const level of chain) {
    if (isSet(level[key])) return level[key]
  }
  return undefined
}

export function resolveAuth(
  own: AuthDefaults,
  groupId: string | null,
  groups: SessionGroup[],
  context: AuthContext = {}
): ResolvedAuth {
  const chain = authChain(own, groupId, groups, context)
  const resolved: ResolvedAuth = {
    ...(pick(chain, 'fileAccess') ? { fileAccess: pick(chain, 'fileAccess') } : {}),
    port: pick(chain, 'port') ?? DEFAULT_PORT[context.protocol ?? 'ssh'],
    username: pick(chain, 'username') ?? AUTH_FALLBACK.username,
    authMethod: pick(chain, 'authMethod') ?? AUTH_FALLBACK.authMethod,
    privateKeyPath: pick(chain, 'privateKeyPath'),
    secretRef: pick(chain, 'secretRef'),
    // Booleans can be legitimately false, so they take the first explicit value.
    agentForward: firstDefined(chain, 'agentForward') ?? AUTH_FALLBACK.agentForward,
    jumpHostId: pick(chain, 'jumpHostId') ?? AUTH_FALLBACK.jumpHostId,
    onConnectCommand: pick(chain, 'onConnectCommand'),
    followTerminalCwd: firstDefined(chain, 'followTerminalCwd') ?? AUTH_FALLBACK.followTerminalCwd
  }
  // An account stands for the login, method, key and password together, so it
  // is laid over the finished result rather than walked field by field — see
  // `applyCredential` for what walking them separately got wrong.
  const account = defaultCredential(chain, context.credentials)
  if (account) return applyCredential(resolved, account)
  const kept = inventoryAccount(chain, context.credentials)
  return kept?.secretRef ? { ...resolved, secretRef: kept.secretRef } : resolved
}

function firstDefined<K extends keyof AuthDefaults>(
  chain: AuthDefaults[],
  key: K
): AuthDefaults[K] | undefined {
  for (const level of chain) {
    if (level[key] !== undefined) return level[key]
  }
  return undefined
}

/**
 * Which level a value actually comes from: the item itself, a group, or nowhere.
 * `inheritedFrom` cannot tell "the item's own" from "nobody states it", which is
 * exactly the difference when two values are compared to see whether they were
 * set together — a key file and its passphrase, say.
 */
export function sourceOf(
  own: AuthDefaults,
  groupId: string | null,
  groups: SessionGroup[],
  key: keyof AuthDefaults,
  context: AuthContext = {}
): 'self' | SessionGroup | undefined {
  if (isSet(own[key])) return 'self'
  return inheritedFrom(own, groupId, groups, key, context)
}

/**
 * Where each effective value came from, so the UI can show what a blank field
 * will actually use. Returns undefined when the value is the item's own.
 */
export function inheritedFrom(
  own: AuthDefaults,
  groupId: string | null,
  groups: SessionGroup[],
  key: keyof AuthDefaults,
  context: AuthContext = {}
): SessionGroup | undefined {
  if (isSet(own[key])) return undefined
  // Skip the item itself; everything after it in the chain is an ancestor group.
  for (const level of authChain(own, groupId, groups, context).slice(1)) {
    if (isSet(level[key])) return level as SessionGroup
  }
  return undefined
}
