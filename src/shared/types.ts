import type { Protocol } from './protocols'

export interface FileAccess {
  protocol: 'sftp' | 'scp'
  /** Local configuration only: prefix that launches sh -c on the remote host. */
  shell?: string
}

export type AuthMethod = 'password' | 'privateKey' | 'agent'

/**
 * Connection settings that a session can leave unset and inherit from the group
 * it lives in, and that a group can in turn inherit from its own parent. An
 * absent field means "inherit"; a present one overrides everything above it.
 */
export interface AuthDefaults {
  /** File panel identity, independent of commands typed into the terminal. */
  fileAccess?: FileAccess
  /**
   * Whether to fall back to the parent group for anything left unset. Defaults
   * to true; set false to stand alone inside a group that defines credentials.
   */
  inheritAuth?: boolean
  port?: number
  username?: string
  authMethod?: AuthMethod
  /** Path to private key file, used when the effective authMethod is 'privateKey' */
  privateKeyPath?: string
  /** Reference id into the vault for password / key passphrase. */
  secretRef?: string
  agentForward?: boolean
  /** id of a SessionProfile to use as a jump host (ProxyJump) */
  jumpHostId?: string | null
  /**
   * Typed into the shell once it is ready, as if the user had. Several lines run
   * in order. Blank inherits, so "everything here starts with sudo -i" is stated
   * once on the group.
   *
   * Read from local configuration only. An inventory repository must never be
   * able to set this: it is arbitrary code on every connection, and honouring it
   * from a repo would hand command execution to anyone who can commit there.
   */
  onConnectCommand?: string
  /**
   * Keep the SFTP panel on the directory the shell is in, by watching for the
   * OSC 7 sequence the shell prints on each prompt. Off unless asked for: it
   * sends a setup line to the shell on connect, and lets the remote host move
   * the file browser.
   */
  followTerminalCwd?: boolean
  /**
   * A saved account (see `Credential`) to sign in with by default, in place of
   * a login typed here. Inherited like the login it stands for: set on a
   * folder, it is who every host inside signs in as, unless a host names an
   * account or a login of its own. The nearest level that states either wins,
   * and the account's name, method, key and password arrive together.
   */
  credentialId?: string
  /**
   * Set by an inventory on the level whose login it states, and by nothing
   * else: a password for that login may then come from the account a sync
   * keeps for it — see `inventoryAccount`. A login typed on a saved host has
   * none, so a password kept for one team's machines is never tried on every
   * other host that happens to share the login.
   */
  inventoryLogin?: boolean
}

/**
 * How a group reaches the Windows machines inside it, kept apart from how it
 * reaches the Linux ones.
 *
 * A folder holds both kinds, and the two rarely share a port or an account: SSH
 * is port 22 and `root`, RDP is 3389 and `DOMAIN\admin`. A host takes the
 * half that matches its own protocol, so an SSH host never sees these and an
 * RDP host never sees the group's SSH port.
 *
 * When none of the three login fields is set, an RDP host falls back to the
 * group's ordinary login, which is what every desktop did before these existed.
 */
export interface RdpLoginDefaults {
  rdpPort?: number
  rdpUsername?: string
  /** Reference id into the vault for the RDP password. */
  rdpSecretRef?: string
  /** A saved account for RDP hosts in this group; see `AuthDefaults.credentialId`. */
  rdpCredentialId?: string
}

/**
 * A login kept on its own, so it can be offered to any host on the day it is
 * needed rather than written into one.
 *
 * The point is the connection nobody planned for: a host is saved as the
 * account it is normally reached with, and once in a while it has to be reached
 * as somebody else — a domain administrator, a service account, root. Editing
 * the host to do that changes what every later connection uses and has to be
 * undone afterwards, which is how a saved host quietly ends up holding the
 * wrong login.
 *
 * So this is not part of the inheritance chain and never resolves into one. It
 * is picked at the moment of connecting and applies to that session alone: the
 * four fields below replace what the chain worked out for the host, and
 * everything else — port, jump host, on-connect commands, the gateway — is
 * still the host's own.
 *
 * The secret lives in the vault under `secretRef`, exactly as a host's does;
 * this record holds a reference and no password.
 */
export interface Credential {
  id: string
  /** What it is called in the menus: "domain admin", "root", "svc-backup". */
  name: string
  /** `user`, `DOMAIN\\user` or `user@domain` — whatever the far end takes. */
  username: string
  authMethod: AuthMethod
  /** Used when authMethod is 'privateKey'. */
  privateKeyPath?: string
  /**
   * Reference id into the vault for the password or the key passphrase.
   *
   * Absent means nothing is saved, and the connection asks — which is a
   * deliberate way to keep an account: the name and the login are remembered,
   * the password is typed each time.
   */
  secretRef?: string
  /**
   * Made by a sync for a login an inventory states, one per login. Such an
   * account carries the password for every inventory host that signs in as
   * that login with nothing nearer to give one, so it is typed once rather
   * than on every host; see `inventoryAccount`.
   */
  fromInventory?: boolean
  createdAt: number
  updatedAt: number
}

/** How a desktop's resolution is decided. */
export type RdpResolution = 'fit' | 'fixed'

/**
 * Settings that only mean anything for a desktop, inherited along the same walk
 * as AuthDefaults — the host, then its group, then that group's parent. An
 * absent field means "inherit".
 *
 * Separate from AuthDefaults and opted out of separately, for the same reason
 * appearance is: a gateway describes *where a machine lives*, which a whole
 * group shares, while a login describes who you are on it, which a host may
 * well hold alone.
 */
export interface RdpDefaults {
  /** Whether to fall back to the group for anything left unset. Defaults true. */
  inheritRdp?: boolean
  /**
   * A Remote Desktop Gateway to reach the host through. Blank connects to the
   * host directly, which is what every session did before this field existed.
   */
  gatewayHost?: string
  gatewayPort?: number
  /**
   * The login presented to the gateway, which is regularly not the one used on
   * the host itself. Blank means the host's own credentials are offered.
   */
  gatewayUsername?: string
  /** Reference id into the vault for the gateway password. */
  gatewaySecretRef?: string
  /**
   * Skip the gateway for a host that resolves to a private address, the way
   * `gatewayusagemethod:4` does in an .rdp file. Off by default: silently not
   * using a gateway that was configured is worse than failing to reach a host.
   */
  gatewayBypassLocal?: boolean
  /**
   * Whether the far end's sound is played here.
   *
   * On by default, as it is in every Windows client. It costs bandwidth on a
   * link that has none to spare, which is why a host or a whole group can turn
   * it off — but a desktop that is silent when nobody asked for silence is a
   * fault people spend a while looking for in the wrong place.
   */
  sound?: boolean
  /**
   * Whether the clipboard is shared with the far end.
   *
   * On unless refused, which is how every Windows client behaves. Everything
   * else under Desktop changes how a picture is drawn; this one moves what you
   * copied onto somebody else's machine, which is why it is stated separately
   * and can be turned off for a host or a whole group.
   */
  clipboard?: boolean
  /**
   * Whether this machine's disks are offered to the far end, as mRemoteNG's
   * "Disks" and mstsc's "Local resources → Drives" do: every volume — on a Mac
   * the system disk and whatever is plugged in, appearing and going as it is
   * — shows under This PC there, as "<name> on <this machine>".
   *
   * Off unless asked for. Unlike the clipboard, which carries what you chose
   * to copy, this hands over every file you can read, to anything running
   * over there; it is for a host or a group you trust with that.
   */
  drives?: boolean
  /**
   * Whether to sign in to the administrative session — `mstsc /admin`, which
   * was `/console` before Windows Server 2008.
   *
   * On a Session Host that session takes no client access licence, so it still
   * lets somebody in once licensing has run out, and it is not redirected by a
   * Connection Broker, so it lands on the server that was named. Off by
   * default, as in every Windows client; the host menu offers it for one
   * connection without saving it here.
   */
  consoleSession?: boolean
  /**
   * `fit` follows the pane and resizes the far end with it, which is what the
   * app has always done. `fixed` pins the desktop to a stated size and scales
   * the picture into the pane, for a host that resizes badly or a session that
   * has to keep one geometry.
   */
  resolution?: RdpResolution
  desktopWidth?: number
  desktopHeight?: number
  /**
   * The most pixels to ask a desktop for, in megapixels.
   *
   * A pane is measured in CSS points, and a screen may have more pixels than
   * that: two per point in each direction on a Retina display. Asking for the
   * points gets a desktop the screen then magnifies — soft, and everything in
   * it oversized. Asking for the pixels is sharp, and four times the data.
   *
   * So the size follows the display up to this budget and no further, and never
   * below the pane's own points — which is what a screen with one pixel per
   * point has, and why nothing changes there whatever this is set to.
   */
  pixelBudget?: number
  /**
   * How much larger than its own pixels a desktop is drawn here, as a
   * percentage. Zero follows this display, which is what an unset value
   * resolves to.
   *
   * Pixels and size are different questions, and the budget above only answers
   * the first. A desktop asked for a Retina display's own pixels is sharp and
   * half the size it should be: Windows lays out a 20-pixel menu bar the same
   * way whether those pixels are a millimetre across or half of one. Asking for
   * fewer pixels and drawing each one larger is the answer this end can give on
   * its own — the far end's own DPI belongs to whoever is logged on to it, and
   * a session joined by someone else would be resized under them.
   *
   * So this divides the request rather than travelling anywhere: at 200% on a
   * Retina display the desktop is the pane's own points and every pixel of it
   * is drawn as four, which is the size an ordinary monitor gives and a softer
   * picture than the pixels underneath could hold.
   */
  magnification?: number
  /**
   * Tell the session how dense this display is, so the far end draws its own
   * interface larger instead of the picture being magnified here.
   *
   * Off by default, and deliberately: DPI is negotiated per connection rather
   * than written into the machine, but it is still the far end being asked to
   * lay itself out differently, and that is a decision to take per host rather
   * than one to inherit by accident. Only a session of this app's own is ever
   * told — a joined session belongs to whoever is logged on to it and is never
   * resized at all.
   *
   * What is sent is the factor actually asked for, not the display's density:
   * where the pixel budget cuts the request, the density is cut with it, so the
   * desktop is the size of the pane either way and the budget decides sharpness
   * alone. Travels as the DesktopScaleFactor of [MS-RDPEDISP]; a server older
   * than Windows 8.1, or a session that cannot change DPI, ignores it and the
   * desktop stays as it was. Applies in `fit` only — a pinned size is left
   * exactly as it is asked for.
   */
  sendDensity?: boolean
  /**
   * Send ⌘ as Ctrl, so the copy and paste muscle memory of the Mac lands as the
   * Windows one. Off by default: while it is on, ⌘ combinations belong to the
   * desktop and this app's own shortcuts do not fire over a focused session.
   */
  commandAsControl?: boolean
  /**
   * Type letters as the characters this keyboard makes, not as the keys it
   * has, so the far end prints whatever layout is chosen here and its own is
   * never consulted. On by default — see `textKey`.
   */
  typeAsText?: boolean
}

/**
 * The part of a resolved desktop the window is told about: how to draw it, and
 * nothing about how it is routed. See the `rdp:settings` handler.
 */
export type RdpView = Pick<
  ResolvedRdp,
  | 'resolution'
  | 'desktopWidth'
  | 'desktopHeight'
  | 'pixelBudget'
  | 'magnification'
  | 'sendDensity'
  | 'commandAsControl'
  | 'typeAsText'
>

/** An RdpDefaults chain collapsed into concrete values ready to connect with. */
export interface ResolvedRdp {
  gatewayHost?: string
  gatewayPort: number
  gatewayUsername?: string
  gatewaySecretRef?: string
  gatewayBypassLocal: boolean
  /** Whether the far end's sound is played on this machine. */
  sound: boolean
  /** Whether what is copied on either side reaches the other. */
  clipboard: boolean
  /** Whether this machine's disks are offered to the far end. */
  drives: boolean
  /** Whether the administrative session is asked for (`/admin`). */
  consoleSession: boolean
  resolution: RdpResolution
  desktopWidth: number
  desktopHeight: number
  pixelBudget: number
  /** How much larger the picture is drawn here; 0 follows the display it is on. */
  magnification: number
  /** Whether the far end is told this display's density instead. */
  sendDensity: boolean
  commandAsControl: boolean
  typeAsText: boolean
}

export type CursorStyle = 'block' | 'underline' | 'bar'

/**
 * Terminal look-and-feel that a session can leave unset and inherit from its
 * group, a group from its parent, and anything that reaches the top from the
 * application-wide settings. An absent field means "inherit".
 *
 * Deliberately separate from AuthDefaults: the two are opted out of
 * independently, so a host can keep the group's login while wearing its own
 * colours — which is the point of marking production red.
 */
export interface AppearanceDefaults {
  /**
   * Whether to fall back to the parent group for anything left unset. Defaults
   * to true; set false to stand alone inside a group that defines appearance.
   */
  inheritAppearance?: boolean
  fontFamily?: string
  fontSize?: number
  /** Key into THEMES; affects this terminal only, never the app's own chrome. */
  themeName?: string
  cursorStyle?: CursorStyle
  cursorBlink?: boolean
  scrollback?: number
}

/** An AppearanceDefaults chain collapsed into concrete values for xterm. */
export interface ResolvedAppearance {
  fontFamily: string
  fontSize: number
  themeName: string
  cursorStyle: CursorStyle
  cursorBlink: boolean
  scrollback: number
}

export interface SessionGroup
  extends AuthDefaults, AppearanceDefaults, RdpDefaults, RdpLoginDefaults {
  id: string
  name: string
  parentId: string | null
  /**
   * What `all` says, beneath a top group of an inventory that has no `all` to
   * hold it. A level of its own just under the group, so that a host in two
   * groups weighs all as Ansible does — the shallowest of them — rather than
   * as part of whichever top group was read last.
   */
  fromAll?: AuthDefaults
  /**
   * The `all` node another file states, for a top group of a file that does
   * not: every group is below all, and the walk up from this one goes there
   * before its parent — so a group that opts out of inheriting stops short of
   * it, and another that does not still leads to it.
   */
  allId?: string
  /**
   * The group's parent in the repository, when a git folder left that parent
   * out and hangs the group from a group further up: the walk up goes there,
   * through `frozen`, before it goes on to the parent shown.
   */
  repoParentId?: string
  /**
   * Groups a git folder left out, as the repository read them, keyed by id:
   * the ones this group sits below. Left out of the tree, not out of the
   * inheritance — `all` is rarely ticked, and is where an inventory usually
   * says who logs in — so resolution reads each in its own place, in
   * Ansible's order, rather than folded into the group that takes its place.
   */
  frozen?: Record<string, SessionGroup>
  /**
   * Worn by the folder in the tree, and by every host inside it that has no
   * colour of its own — in the tree and on the tabs they open. The nearest
   * colour wins: a host's own, then its folder's, then that folder's parent's.
   */
  color?: string
  /**
   * Set when this folder mirrors an Ansible inventory out of a git repository.
   * The hosts it shows are rebuilt from the repository; the folder itself, and
   * anything else put inside it by hand, stay ordinary saved entries.
   */
  git?: GitFolderLink
}

/**
 * A Sessions folder tied to a git repository.
 *
 * The link lives on the folder rather than in a store of its own, so it travels
 * with the group through a backup, a rename or a move — and so a folder that has
 * one is told apart from a folder that has not by looking at the folder.
 */
export interface GitFolderLink {
  repoUrl: string
  branch?: string
  /** Paths inside the repo to read; a directory pulls in its *.yml files. */
  paths: string[]
  /**
   * Every group path taken from the repository, e.g. `all/prod`. Ticking a
   * group ticks its descendants, so this is the flat list of what was agreed
   * to, not the clicks that produced it.
   */
  includedGroups: string[]
  /** Display selected inventory groups as folders instead of a flat host list. */
  showGroupFolders?: boolean
  /**
   * A chosen group also holds the hosts of the groups beneath it, the way
   * Ansible counts a group — children followed by name, wherever they are
   * defined. Off, a group holds only the hosts it names itself.
   */
  includeChildHosts?: boolean
  /**
   * Every group path the repository held at the last sync, chosen or not. It is
   * what makes "new" mean new: a subgroup left unticked on purpose is not
   * offered again as a discovery on the next sync.
   */
  knownGroups?: string[]
  lastSyncedAt?: number
  lastRevision?: string
  lastError?: string
  /** Repo-relative paths the last sync actually parsed. */
  lastFiles?: string[]
}

export interface PortForwardRule {
  id: string
  type: 'local' | 'remote' | 'dynamic'
  /** Local bind address/port (source for local/dynamic, listener for remote-side is implicit) */
  srcHost: string
  srcPort: number
  /** Target address/port on the far side. Unused for 'dynamic' (SOCKS). */
  dstHost?: string
  dstPort?: number
}

export interface SessionProfile extends AuthDefaults, AppearanceDefaults, RdpDefaults {
  /** Groups a git folder left out that this host is in or below; see SessionGroup.frozen. */
  frozen?: Record<string, SessionGroup>
  /**
   * Every group an inventory puts this host in, and all their parents, in the
   * order Ansible reads them: shallower first, by name within a level. Set
   * when they are more than the one chain above `groupId`. Resolution reads
   * each of them as it stands, local settings and all, and the last to state
   * a setting wins — as Ansible merges a host's group vars.
   */
  groupOrder?: string[]
  /** The groups that name the host, which the walk up to `groupOrder` starts from. */
  memberOf?: string[]
  id: string
  name: string
  /**
   * What this machine speaks. Absent means SSH — every host saved before the
   * field existed is one, and unlike the AuthDefaults fields this one does not
   * inherit: it says what a machine is, and a group holds Linux and Windows
   * boxes alike. See shared/protocols.ts.
   */
  protocol?: Protocol
  host: string
  groupId: string | null
  tags: string[]
  logToFile: boolean
  portForwards: PortForwardRule[]
  color?: string
  createdAt: number
  updatedAt: number
}

/** An AuthDefaults chain collapsed into concrete values ready to connect with. */
export interface ResolvedAuth {
  fileAccess?: FileAccess
  port: number
  username: string
  authMethod: AuthMethod
  privateKeyPath?: string
  secretRef?: string
  agentForward: boolean
  jumpHostId: string | null
  onConnectCommand?: string
  followTerminalCwd: boolean
}

/** A git repository that machine inventories are read out of. */
export interface InventorySource extends AuthDefaults, AppearanceDefaults, RdpDefaults {
  id: string
  name: string
  repoUrl: string
  branch?: string
  /** Paths inside the repo to read; a directory pulls in its *.yml files. */
  paths: string[]
  color?: string
  lastSyncedAt?: number
  lastRevision?: string
  lastError?: string
  /**
   * Repo-relative paths the last sync actually parsed. Without this a sync that
   * quietly read the wrong files — or none — looks exactly like one that worked.
   */
  lastFiles?: string[]
}

/** Local changes layered over a host that came from a repository. */
export interface InventoryOverride
  extends AuthDefaults, AppearanceDefaults, RdpDefaults, RdpLoginDefaults {
  /** Derived id of the host or group it applies to, stable across syncs. */
  nodeId: string
  color?: string
  /**
   * What the machine actually is, when the repository does not say.
   *
   * Not part of `AuthDefaults` and not inherited, for the reason
   * `shared/protocols.ts` gives: only a host knows. An inventory can state it
   * with `terminaldeck_protocol`, but plenty are written by people who never
   * heard of this application, and then this is the only place to say so.
   */
  protocol?: Protocol
}

export interface InventoryData {
  version: 1
  sources: InventorySource[]
  overrides: InventoryOverride[]
}

/** What a sync produced: the same shapes the manual tree uses. */
export interface InventoryTree {
  sourceId: string
  groups: SessionGroup[]
  sessions: SessionProfile[]
  /**
   * Host id to every group that names it. A host stays one entity with one
   * `groupId` — the group its connection settings come from — but Ansible lets
   * it belong to several, and the tree shows it under each.
   */
  memberships: Record<string, string[]>
}

/**
 * What a folder's last sync kept: the same shapes the manual tree uses, so the
 * sidebar draws a repository host and a saved host with the same code.
 *
 * Unlike an inventory tree this is written to disk. A folder shows its hosts the
 * moment the window opens, and going to git is something you ask for.
 */
export interface GitFolderTree {
  /** The local folder these nodes hang under. */
  groupId: string
  groups: SessionGroup[]
  sessions: SessionProfile[]
  /** Host id to every group of this tree that names it, in Ansible's order. */
  memberships: Record<string, string[]>
}

export interface GitFolderData {
  version: 1
  trees: GitFolderTree[]
  /** Local changes layered over repository nodes, addressed by node id. */
  overrides: InventoryOverride[]
  /** Repositories that have been used, so the next folder can pick one. */
  repos?: GitRepo[]
}

/**
 * A repository the application knows about, apart from any folder using it.
 *
 * A repository is not a property of one folder. The same inventory holds the
 * production hosts and the staging ones in two files, and wanting each in a
 * folder of its own is the ordinary case — so it is kept where a second folder
 * can be pointed at it without the address being typed again, and where it goes
 * on being offered after the folder that introduced it is deleted.
 *
 * The address and the branch identify it: they are what decides which working
 * copy on disk it is, and folders that agree on both share one clone.
 */
export interface GitRepo {
  url: string
  branch?: string
  /** Last time a folder synced from it, for ordering the list by usefulness. */
  usedAt: number
}

/** One repository group as the sync dialog lists it. */
export interface GitFolderPreviewGroup {
  /** Path within the inventory, e.g. `all/prod`. Its identity across syncs. */
  path: string
  name: string
  parentPath: string | null
  /** Hosts this group names itself, before any parent's are counted. */
  hostCount: number
  /** Its own hosts and every child group's, as `hostsWithChildren` counts them. */
  hostCountWithChildren: number
  /** Not in the repository the last time this folder was synced. */
  isNew: boolean
}

/** How the chosen groups are laid out in the folder, answered alongside the choice. */
export interface GitFolderApplyOptions {
  showGroupFolders?: boolean
  includeChildHosts?: boolean
}

/**
 * What a sync found, before anything is written. Nothing on disk changes until
 * the choice made in front of this is applied.
 */
/** What applying a choice of groups would take away; see `GitFolderStore.consequences`. */
export type GitFolderConsequences = Pick<GitFolderPreview, 'removedHosts' | 'removedGroupSettings'>

export interface GitFolderPreview {
  showGroupFolders?: boolean
  includeChildHosts?: boolean
  groupId: string
  groups: GitFolderPreviewGroup[]
  /** Previously chosen paths that the repository still has. */
  included: string[]
  /** Chosen before, gone from the repository now — these are about to go. */
  removedGroups: string[]
  /** Hosts that will disappear with them, and whether they hold local settings. */
  removedHosts: { id: string; name: string; hasLocalSettings: boolean }[]
  /** Groups left out whose local settings, and any password saved on them, will go. */
  removedGroupSettings: { id: string; name: string }[]
  revision?: string
  files: string[]
  /** Set when the repository was read but held no inventory file at all. */
  warning?: string
}

export interface SessionStoreData {
  version: 1
  groups: SessionGroup[]
  sessions: SessionProfile[]
}

export interface VaultStatus {
  exists: boolean
  unlocked: boolean
}

/** Shortest master password the vault accepts, on either side of IPC. */
export const MIN_MASTER_PASSWORD_LENGTH = 8

/**
 * A key the main process had to take before the window could see it, and the
 * modifiers that were down as it did.
 *
 * The modifiers travel with it because the window never saw this keystroke at
 * all: in a full-screen session every combination is taken here, so the only
 * key events that reach the session are the modifiers themselves. Without this,
 * the one thing that keeps the far end's modifiers honest — every event
 * carrying the truth about all of them — was blind for exactly the keystrokes a
 * full-screen desktop is made of.
 */
export interface ForwardedKey {
  code: string
  control: boolean
  shift: boolean
  alt: boolean
  meta: boolean
}

export interface QuickConnectParams {
  /**
   * A shell or a desktop; SSH when unstated, which is every quick connection
   * made before a desktop could be one. A desktop takes a login and, if it was
   * typed, a password — the key and agent fields are SSH's alone.
   */
  protocol?: Protocol
  host: string
  port: number
  username: string
  authMethod: AuthMethod
  password?: string
  privateKeyPath?: string
  passphrase?: string
}

export interface AuthPromptField {
  prompt: string
  /** false for secrets, so the field masks input */
  echo: boolean
}

export interface AuthPromptRequest {
  requestId: string
  /** Which host is asking, so the user knows what they are authenticating to. */
  host: string
  title: string
  instructions?: string
  /**
   * The saved account a password typed here belongs in, when a sync made one
   * for this login: saved there, it stops being asked for. See
   * `inventoryAccount`.
   */
  account?: string
  fields: AuthPromptField[]
}

/** What an import actually brought in, reported back to the user. */
export interface ImportSummary {
  groups: number
  sessions: number
  snippets: number
  collections: number
  /** Tabs kept by name; see MultiWindow. */
  multiWindows: number
  inventorySources: number
  inventoryOverrides: number
  /** Local settings for hosts mirrored into a Sessions folder from git. */
  gitFolderOverrides: number
  credentials: number
  secrets: number
}

/**
 * A saved, hand-picked set of hosts. Independent of the session tree: a host
 * lives in exactly one group but in any number of collections, and being in one
 * has no effect on credentials — those still come from the host's own group.
 *
 * Members are referenced by id, so a collection can mix saved sessions with
 * hosts that came from an inventory repository.
 */
export interface HostCollection extends AppearanceDefaults {
  id: string
  name: string
  /**
   * Worn by every host seen through this set, or opened from it. A host's own
   * colour still wins. A host in several sets is not forced to pick one: it
   * simply looks like whichever set you are looking at it through.
   */
  color?: string
  /** Session or inventory host ids, in the order the user arranged them. */
  hostIds: string[]
  createdAt: number
  updatedAt: number
}

/**
 * One pane of a saved multi-window: a host, or two halves side by side.
 *
 * What a pane of a tab is, less everything that belongs to a live session —
 * no connection, no desktop, and never a Quick connect target, which can carry
 * a typed password and names no saved host to come back to.
 */
export type SavedPane =
  | {
      type: 'leaf'
      /** A saved, inventory or mirrored host. */
      sessionId: string
      title: string
      color?: string
      /** A stored account this pane signs in as, instead of the host's own. */
      credentialId?: string
      /** Console mode (`/admin`) for a desktop. */
      admin?: boolean
      sftpOpen?: boolean
      tunnelsOpen?: boolean
      monitorOpen?: boolean
    }
  | {
      type: 'split'
      dir: 'row' | 'col'
      /** The two halves' shares, as the split had them. */
      sizes: [number, number]
      children: [SavedPane, SavedPane]
    }

/**
 * A tab's panes kept by name, to be opened again as they stood: which hosts,
 * split which way, how large each part. Like a collection it holds references
 * and no credentials, and unlike one it remembers the arrangement.
 */
export interface MultiWindow {
  id: string
  name: string
  root: SavedPane
  createdAt: number
  updatedAt: number
}

export interface Snippet {
  id: string
  name: string
  command: string
  tags: string[]
  createdAt: number
  updatedAt: number
}

export type UpdateState =
  | { status: 'idle' }
  | { status: 'available'; version: string }
  /** A version is out, and this build cannot install it over itself — see
   *  `src/shared/adhocSigned.ts`. The download page is offered instead. */
  | { status: 'manual'; version: string }
  | { status: 'downloading'; percent: number }
  | { status: 'ready'; version: string }
  | { status: 'error'; message: string }

export interface SshConfigHost {
  alias: string
  /**
   * The other plain names its Host line gives it. ssh takes every one of
   * them for this host, and a ProxyJump naming the second went unfound.
   */
  otherAliases?: string[]
  hostname: string
  user?: string
  port: number
  identityFile?: string
  proxyJump?: string
}

/** One file a transfer intends to write, in either direction. */
export interface TransferItem {
  sourcePath: string
  destPath: string
  sourceSize: number
  sourceMtime: number
  /**
   * A folder with nothing in it, to be made rather than written.
   *
   * A plan used to hold files alone, and a folder was made only on the way to
   * a file inside it — so an empty one, anywhere in the tree, never arrived.
   * Copying a project skeleton, or a `logs/` a service expects to find, lost
   * exactly the part that had no content to carry it.
   */
  isDirectory?: boolean
}

/**
 * Why a destination is occupied. Only `file` can be overwritten — the rest are
 * refused outright, because replacing a directory with a file, or writing
 * through a symlink, is never what someone dragging a folder meant to do.
 */
export type ConflictReason = 'file' | 'directory' | 'symlink' | 'unreadable' | 'not-a-folder'

export interface TransferConflict extends TransferItem {
  destSize: number
  destMtime: number
  reason: ConflictReason
}

/**
 * `relay` is host to host: both ends are remote, and the bytes pass through this
 * process because the two servers have no route to each other. Everything else
 * about it — planning, conflicts, decisions — is the same as the other two.
 */
export type TransferDirection = 'upload' | 'download' | 'relay'

export interface TransferPlan {
  direction: TransferDirection
  items: TransferItem[]
  conflicts: TransferConflict[]
  /** Two sources landing on one destination; the batch is refused, not merged. */
  collisions: Array<{ destPath: string; sourcePaths: string[] }>
  totalBytes: number
  /**
   * For a download, the folder that was chosen. Nothing below it is written
   * through a link; see SFTPManager.linkBelow.
   */
  localRoot?: string
  /**
   * The remote folder an upload or a host-to-host copy was chosen into. It is
   * followed, being the person's choice; a link below it is not, as with
   * `localRoot` on this side.
   */
  remoteRoot?: string
}

/** Destination path to what to do with it. Anything absent is written. */
export type TransferDecisions = Record<string, 'overwrite' | 'skip'>

/** What a transfer did. */
export interface TransferResult {
  written: number
  /** Everything not written, including what is listed in `changed`. */
  skipped: number
  /** Destinations left alone because they were no longer as the plan found them. */
  changed: string[]
}

/** Both sides of a file comparison, or the reason there is nothing to show. */
export interface FileComparison {
  remotePath: string
  localPath: string
  remote: string | null
  local: string | null
  remoteSize: number
  localSize: number
  /**
   * `binary` — a NUL byte was found, so this is not text.
   * `too-large` — beyond the diff cap; reading it in would hang the window.
   * `missing` — one side is not there any more.
   */
  blocked?: 'binary' | 'too-large' | 'missing'
}

export interface SftpEntry {
  name: string
  path: string
  isDirectory: boolean
  isSymlink: boolean
  size: number
  mtime: number
  permissions: string
  /**
   * Names when the server's listing carried them, otherwise the numeric ids
   * SFTP itself reports. Empty only for entries reached by a bare stat, which
   * has no listing line to read them from.
   */
  owner: string
  group: string
}

/** What a search through a folder and everything under it brought back. */
export interface SftpSearchResult {
  /** The folder searched, as the server resolved it. */
  root: string
  entries: SftpEntry[]
  /** Stopped early — at the result limit, or the walk took too long. */
  truncated: boolean
}
