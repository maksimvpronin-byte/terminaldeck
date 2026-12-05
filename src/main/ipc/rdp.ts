import { ipcMain } from 'electron'
import { IPC } from '../../shared/ipc-channels'
import {
  authChain,
  defaultCredential,
  inventoryAccount,
  resolveAuth
} from '../../shared/authResolution'
import { applyCredential } from '../../shared/credentials'
import { protocolOf } from '../../shared/protocols'
import { RDP_FALLBACK, resolveRdp } from '../../shared/rdpResolution'
import type { ResolvedAuth, RdpView, SessionGroup, SessionProfile } from '../../shared/types'
import { splitLogin } from '../../shared/rdpLogin'
import { type DesktopGateway, type DesktopRequest, freeRdpBridge } from '../rdp/FreeRdpBridge'
import { credentialStore } from '../store/CredentialStore'
import { everyGroup, findProfile } from '../store/hosts'
import { vault } from '../vault/Vault'
import { checkQuickDesktop } from './guard'
import { focusedWin } from './win'

/** Desktop sessions: the gateway and the credentials they resolve. */

/**
 * A host, wherever it is saved, and the groups its settings inherit along.
 *
 * Hand-made sessions and hosts from a repository resolve identically, and every
 * RDP handler needs both halves, so the lookup lives in one place.
 */
function findHost(
  sessionId: string
): { profile: SessionProfile; groups: SessionGroup[] } | undefined {
  const profile = findProfile(sessionId)
  if (!profile) return undefined
  return { profile, groups: everyGroup() }
}

/**
 * Who a desktop signs in as: the host's resolved login, or a stored account
 * chosen in its place for this session alone.
 *
 * Every desktop handler asks the same question and three of them asked it in
 * their own words, which is how the account would have reached the session and
 * not the gateway, or the session and not the listing of who is logged on.
 *
 * An id that names nothing is refused rather than falling back to the host's
 * own login: signing in as somebody else because the account was deleted is a
 * connection nobody asked for.
 */
function authFor(
  profile: SessionProfile,
  groups: SessionGroup[],
  credentialId?: string
): ResolvedAuth {
  const credentials = credentialStore.list()
  const resolved = resolveAuth(profile, profile.groupId, groups, { protocol: 'rdp', credentials })
  let auth = resolved
  let credential = credentialId ? credentialStore.find(credentialId) : undefined
  if (credentialId) {
    if (!credential) throw new Error('That saved account no longer exists')
    auth = applyCredential(resolved, credential)
  } else {
    credential = defaultCredential(
      authChain(profile, profile.groupId, groups, { protocol: 'rdp' }),
      credentials
    )
  }
  /*
   * An account that signs in with a key or the agent keeps the key's
   * passphrase, if anything: sent as the Windows password, it went to the far
   * end, and the prompt for a password was skipped. Such an account gives a
   * desktop its login and nothing else.
   */
  return credential && credential.authMethod !== 'password'
    ? { ...auth, secretRef: undefined }
    : auth
}

/**
 * The gateway for one host, in the form the desktop client takes it.
 *
 * Resolved in the main process and passed directly to FreeRDP.
 */
export function desktopGateway(
  profile: SessionProfile,
  groups: SessionGroup[],
  /** What the session itself signs in with, account and all. */
  auth: ResolvedAuth
): DesktopGateway | undefined {
  const rdp = resolveRdp(profile, profile.groupId, groups)
  if (!rdp.gatewayHost) return undefined

  // A gateway with no login of its own is given the host's, which is what
  // "use my connection credentials" means in every other client — and when an
  // account was chosen for this session, that account is what the host's login
  // now is, so the gateway is offered it too rather than a login the session
  // itself is not using.
  /*
   * A login or a password of its own makes it the gateway's own sign-in. A
   * password alone — the dialog offers that, the login box saying "the host's
   * own login" — goes with the host's login: it used to be dropped, and the
   * gateway was offered the desktop's password instead.
   */
  const own = Boolean(rdp.gatewayUsername || rdp.gatewaySecretRef)
  const login = splitLogin(rdp.gatewayUsername || auth.username || '')
  if (own && !login.username) {
    throw new Error('The RD Gateway username must contain an account name')
  }

  return {
    host: rdp.gatewayHost,
    port: rdp.gatewayPort,
    // Left unstated when it is the host's own login, so the client sets the
    // "same credentials" flag rather than sending the pair twice.
    username: own ? login.username : undefined,
    domain: own ? login.domain : undefined,
    password:
      own && rdp.gatewaySecretRef ? (vault.getSecret(rdp.gatewaySecretRef) ?? '') : undefined,
    bypassLocal: rdp.gatewayBypassLocal
  }
}

/**
 * What the window may tell a desktop client: input, a size, an
 * acknowledgement, whether it is on screen.
 *
 * The client takes other instructions on the same pipe — trust this
 * certificate, offer these local files to the far end, start, stop — and those
 * are this process's to give, after its own checks: the certificate dialog,
 * the vault lock, the focus rules for the clipboard. Everything the window sent
 * used to go down the pipe as it was, so any of them could be sent from there
 * past every one of those checks.
 */
const WINDOW_COMMANDS: Record<string, readonly string[]> = {
  ack: [],
  focus: ['flags'],
  key: ['code', 'down', 'ext'],
  mouse: ['flags', 'x', 'y'],
  xmouse: ['flags', 'x', 'y'],
  resize: ['width', 'height', 'scale'],
  sync: ['flags'],
  unicode: ['code', 'down'],
  visible: ['value']
}

/**
 * One of those, with the fields that command reads and nothing else.
 *
 * Only the values were checked, and the names went down the pipe as they
 * were: a name holding a line break ended the `ack` it belonged to and began
 * a command of its own — `cert trust=1` among them, which is how a window
 * could have accepted a certificate past the dialog. Each command now has the
 * fields the client reads for it, all of them numbers or flags.
 */
export function isWindowCommand(
  fields: unknown
): fields is Record<string, string | number | boolean | undefined> {
  if (typeof fields !== 'object' || fields === null || Array.isArray(fields)) return false
  const record = fields as Record<string, unknown>
  const action = record.a
  if (typeof action !== 'string' || !Object.hasOwn(WINDOW_COMMANDS, action)) return false
  const allowed = WINDOW_COMMANDS[action]
  return Object.entries(record).every(
    ([key, value]) =>
      key === 'a' ||
      (allowed.includes(key) &&
        (value === undefined || typeof value === 'number' || typeof value === 'boolean'))
  )
}

export function registerRdpHandlers(): void {
  /**
   * Opens a desktop, drawn by td-rdp in a process of its own.
   *
   * Everything about *where* and *as whom* is resolved here and goes straight
   * down a pipe. That is the difference the new client makes and it is worth
   * stating plainly: the one it replaced signed in inside the window, so this
   * app had to hand a stored password to the renderer to use RDP at all. It no
   * longer does. The window names a host and is given an id.
   *
   * A password typed into the pane is still accepted, for the hosts that have
   * none saved — it came from a person at the keyboard rather than the vault,
   * and refusing it would only mean refusing to connect.
   */
  ipcMain.handle(
    IPC.desktopStart,
    (
      _e,
      request: {
        /** A saved host; or, instead, `quick`. */
        sessionId?: string
        /** A desktop typed into Quick connect, which no saved host stands behind. */
        quick?: unknown
        width: number
        height: number
        scale?: number
        password?: string
        /** A stored account to sign in as instead, for this session alone. */
        credentialId?: string
        /** The administrative session for this one connection, whatever the host says. */
        admin?: boolean
        /**
         * The input language, as the window worked it out where this process
         * cannot — off a Mac. Two lowercase letters, or ignored.
         */
        language?: unknown
      }
    ) => {
      const language =
        typeof request.language === 'string' && /^[a-z]{2}$/.test(request.language)
          ? request.language
          : undefined
      const win = focusedWin()
      if (!win) throw new Error('No window to draw into')

      /*
       * Quick connect: where and as whom are what was typed, and everything
       * else is what a new host would start with — no gateway, the ordinary
       * session, sound and clipboard on. Nothing is looked up in the vault:
       * there is no saved host for a password to belong to, so the only one is
       * the one typed, the same as for a quick SSH connection.
       */
      if (request.quick !== undefined) {
        checkQuickDesktop(request.quick)
        const quick = request.quick
        const login = splitLogin(quick.username)
        return freeRdpBridge.start(
          win,
          {
            host: quick.host.trim(),
            port: quick.port,
            width: request.width,
            height: request.height,
            scale: RDP_FALLBACK.sendDensity ? request.scale : undefined,
            sound: RDP_FALLBACK.sound,
            clipboard: RDP_FALLBACK.clipboard,
            drives: RDP_FALLBACK.drives,
            admin: request.admin || RDP_FALLBACK.consoleSession,
            language
          },
          {
            username: login.username,
            domain: login.domain,
            password: typeof request.password === 'string' ? request.password : ''
          }
        )
      }

      if (typeof request.sessionId !== 'string') throw new Error('Unknown session')
      const found = findHost(request.sessionId)
      if (!found) throw new Error('Unknown session')
      if (protocolOf(found.profile) !== 'rdp') throw new Error('That host is not an RDP host')

      const rdp = resolveRdp(found.profile, found.profile.groupId, found.groups)
      const auth = authFor(found.profile, found.groups, request.credentialId)
      const login = splitLogin(auth.username ?? '')
      const stored = auth.secretRef ? vault.getSecret(auth.secretRef) : undefined

      const desktop: DesktopRequest = {
        host: found.profile.host,
        // The host's own port, else its group's RDP port, else 3389 — never
        // the group's SSH port, which is what a shared `port` would have meant.
        port: auth.port,
        width: request.width,
        height: request.height,
        scale: rdp.sendDensity ? request.scale : undefined,
        sound: rdp.sound,
        clipboard: rdp.clipboard,
        drives: rdp.drives,
        // Asked for from the host menu it holds for that pane alone; otherwise
        // the host's own setting decides.
        admin: request.admin || rdp.consoleSession,
        language
      }

      return freeRdpBridge.start(
        win,
        desktop,
        {
          username: login.username,
          domain: login.domain,
          // What the vault holds, or what was typed when it holds nothing.
          password: stored ?? request.password ?? ''
        },
        desktopGateway(found.profile, found.groups, auth)
      )
    }
  )

  // Input, a new size, and the acknowledgement of a frame. `on` rather than
  // `handle`: a mouse moving is sixty of these a second, and none of them has
  // an answer worth waiting for.
  ipcMain.on(IPC.desktopSend, (_e, id: unknown, fields: unknown) => {
    if (typeof id !== 'string' || !isWindowCommand(fields)) return
    freeRdpBridge.send(id, fields)
  })
  ipcMain.handle(IPC.desktopStop, (_e, id: string) => freeRdpBridge.stop(id))

  /**
   * The desktop settings for one host: how big it should be, and how the
   * keyboard behaves. Everything the window legitimately needs to draw a
   * session, and deliberately nothing about where that session is routed.
   */
  ipcMain.handle(IPC.rdpSettings, (_e, sessionId: string) => {
    const found = findHost(sessionId)
    if (!found) throw new Error('Unknown session')
    const rdp = resolveRdp(found.profile, found.profile.groupId, found.groups)
    const view: RdpView = {
      resolution: rdp.resolution,
      desktopWidth: rdp.desktopWidth,
      desktopHeight: rdp.desktopHeight,
      pixelBudget: rdp.pixelBudget,
      magnification: rdp.magnification,
      sendDensity: rdp.sendDensity,
      commandAsControl: rdp.commandAsControl,
      typeAsText: rdp.typeAsText
    }
    return view
  })

  /**
   * Who a host signs in as, and whether it has a password saved — whether, and
   * not what.
   *
   * The pane shows the name and needs to know if it must ask for a password
   * before it can start; those are the only two things the window ever did with
   * the answer. The password itself has no business here: the client
   * authenticates in this process, and a secret that crosses to the window is a
   * secret in a place that cannot keep it.
   */
  ipcMain.handle(IPC.rdpLogin, (_e, sessionId: string, credentialId?: string) => {
    const found = findHost(sessionId)
    if (!found) throw new Error('Unknown session')
    if (protocolOf(found.profile) !== 'rdp') throw new Error('That host is not an RDP host')

    const auth = authFor(found.profile, found.groups, credentialId)
    // The account a password for an inventory's login is kept in, for saying
    // where saving one stops the asking.
    const kept = credentialId
      ? undefined
      : inventoryAccount(
          authChain(found.profile, found.profile.groupId, found.groups, { protocol: 'rdp' }),
          credentialStore.list()
        )
    return {
      username: auth.username,
      hasPassword: Boolean(auth.secretRef && vault.getSecret(auth.secretRef)),
      ...(kept ? { account: kept.name } : {})
    }
  })
}
