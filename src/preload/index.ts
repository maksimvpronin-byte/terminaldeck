import { contextBridge, ipcRenderer, webUtils } from 'electron'
import { IPC } from '../shared/ipc-channels'
import type { Resolved } from '../shared/hostMatch'
import type {
  SessionProfile,
  SessionGroup,
  QuickConnectParams,
  PortForwardRule,
  VaultStatus,
  SessionStoreData,
  SftpEntry,
  SftpSearchResult,
  SshConfigHost,
  UpdateState,
  Snippet,
  HostCollection,
  MultiWindow,
  Credential,
  AuthPromptRequest,
  InventorySource,
  InventoryOverride,
  InventoryTree,
  ForwardedKey,
  GitFolderApplyOptions,
  GitFolderConsequences,
  GitFolderPreview,
  GitFolderTree,
  GitRepo,
  ImportSummary,
  TransferPlan,
  TransferDecisions,
  TransferResult,
  FileComparison,
  RdpView
} from '../shared/types'
import type { RemoteStats } from '../shared/remoteStats'
import type { SavedSecretTarget } from '../shared/savedSecret'
import type { MRemoteNgImportResult, MRemoteNgPreviewResult } from '../shared/mRemoteNgImport'

/**
 * The far end's pointer: the image it wants shown, or that it wants none.
 *
 * Two shapes rather than one with optional fields, because "hidden" and "a
 * 32×32 image" have nothing in common and a reader should not have to check a
 * width to find out which arrived.
 */
export type DesktopCursor =
  | { width: number; height: number; hotX: number; hotY: number; pixels: Uint8Array }
  | { kind: 'hidden' | 'default' }

const api = {
  vault: {
    status: (): Promise<VaultStatus> => ipcRenderer.invoke(IPC.vaultStatus),
    create: (password: string): Promise<VaultStatus> =>
      ipcRenderer.invoke(IPC.vaultCreate, password),
    unlock: (password: string): Promise<{ ok: boolean; error?: string; status?: VaultStatus }> =>
      ipcRenderer.invoke(IPC.vaultUnlock, password),
    lock: (): Promise<VaultStatus> => ipcRenderer.invoke(IPC.vaultLock),
    lockAfter: (minutes: number): Promise<void> => ipcRenderer.invoke(IPC.vaultLockAfter, minutes),
    changePassword: (current: string, next: string): Promise<{ ok: boolean; error?: string }> =>
      ipcRenderer.invoke(IPC.vaultChangePassword, current, next),
    revealSavedSecret: (target: SavedSecretTarget): Promise<string | undefined> =>
      ipcRenderer.invoke(IPC.vaultRevealSavedSecret, target)
  },
  knownHosts: {
    list: (): Promise<Array<{ host: string; fingerprint: string }>> =>
      ipcRenderer.invoke(IPC.knownHostsList),
    remove: (host: string): Promise<void> => ipcRenderer.invoke(IPC.knownHostsRemove, host)
  },

  /** Certificates trusted by hand, for a gateway or a host that issues its own. */
  knownCertificates: {
    list: (): Promise<Array<{ host: string; fingerprint: string }>> =>
      ipcRenderer.invoke(IPC.knownCertificatesList),
    remove: (host: string): Promise<void> => ipcRenderer.invoke(IPC.knownCertificatesRemove, host)
  },
  store: {
    load: (): Promise<SessionStoreData> => ipcRenderer.invoke(IPC.storeLoad),
    /** `secret`: a string stores it, undefined keeps what is there, null forgets it. */
    saveSession: (
      session: SessionProfile,
      secret?: string | null,
      /** The gateway's own password, when it does not share the host's login. */
      gatewaySecret?: string | null
    ): Promise<SessionProfile> =>
      ipcRenderer.invoke(IPC.storeSaveSession, session, secret, gatewaySecret),
    /** Several new hosts in one write, without passwords: all are kept, or none. */
    saveSessions: (sessions: SessionProfile[]): Promise<SessionProfile[]> =>
      ipcRenderer.invoke(IPC.storeSaveSessions, sessions),
    deleteSession: (id: string): Promise<void> => ipcRenderer.invoke(IPC.storeDeleteSession, id),
    /** Several hosts in one write, for a selection. */
    deleteSessions: (ids: string[]): Promise<void> =>
      ipcRenderer.invoke(IPC.storeDeleteSessions, ids),
    /** The full list of session ids, in the order the tree should show them. */
    reorderSessions: (orderedIds: string[]): Promise<void> =>
      ipcRenderer.invoke(IPC.storeReorderSessions, orderedIds),
    saveGroup: (
      group: SessionGroup,
      secret?: string | null,
      gatewaySecret?: string | null,
      rdpSecret?: string | null
    ): Promise<SessionGroup> =>
      ipcRenderer.invoke(IPC.storeSaveGroup, group, secret, gatewaySecret, rdpSecret),
    reorderGroups: (orderedIds: string[]): Promise<void> =>
      ipcRenderer.invoke(IPC.storeReorderGroups, orderedIds),
    deleteGroup: (id: string): Promise<void> => ipcRenderer.invoke(IPC.storeDeleteGroup, id)
  },
  inventory: {
    gitAvailable: (): Promise<boolean> => ipcRenderer.invoke(IPC.inventoryGitAvailable),
    list: (): Promise<{
      sources: InventorySource[]
      overrides: InventoryOverride[]
      trees: InventoryTree[]
    }> => ipcRenderer.invoke(IPC.inventoryList),
    saveSource: (source: InventorySource): Promise<InventorySource> =>
      ipcRenderer.invoke(IPC.inventorySaveSource, source),
    removeSource: (id: string): Promise<void> => ipcRenderer.invoke(IPC.inventoryRemoveSource, id),
    sync: (id: string): Promise<InventoryTree> => ipcRenderer.invoke(IPC.inventorySync, id),
    syncAll: (): Promise<void> => ipcRenderer.invoke(IPC.inventorySyncAll),
    saveOverride: (
      override: InventoryOverride,
      secret?: string | null,
      gatewaySecret?: string | null
    ): Promise<void> =>
      ipcRenderer.invoke(IPC.inventorySaveOverride, override, secret, gatewaySecret),
    clearOverride: (nodeId: string): Promise<void> =>
      ipcRenderer.invoke(IPC.inventoryClearOverride, nodeId)
  },
  /**
   * A Sessions folder that mirrors an inventory out of git.
   *
   * Reading the repository and taking what it found are two calls on purpose:
   * everything between them is the choice made in the dialog, and nothing the
   * folder shows changes until `apply` is called.
   */
  gitFolder: {
    list: (): Promise<{
      trees: GitFolderTree[]
      overrides: InventoryOverride[]
      repos: GitRepo[]
    }> => ipcRenderer.invoke(IPC.gitFolderList),
    /** Drops a repository from the list offered to the next folder. */
    forgetRepo: (url: string, branch?: string): Promise<void> =>
      ipcRenderer.invoke(IPC.gitFolderForgetRepo, url, branch),
    preview: (groupId: string): Promise<GitFolderPreview> =>
      ipcRenderer.invoke(IPC.gitFolderPreview, groupId),
    apply: (
      groupId: string,
      includedGroups: string[],
      options?: GitFolderApplyOptions
    ): Promise<GitFolderTree> =>
      ipcRenderer.invoke(IPC.gitFolderApply, groupId, includedGroups, options),
    consequences: (
      groupId: string,
      includedGroups: string[],
      options?: GitFolderApplyOptions
    ): Promise<GitFolderConsequences> =>
      ipcRenderer.invoke(IPC.gitFolderConsequences, groupId, includedGroups, options),
    saveOverride: (
      override: InventoryOverride,
      secret?: string | null,
      gatewaySecret?: string | null
    ): Promise<void> =>
      ipcRenderer.invoke(IPC.gitFolderSaveOverride, override, secret, gatewaySecret),
    clearOverride: (nodeId: string): Promise<void> =>
      ipcRenderer.invoke(IPC.gitFolderClearOverride, nodeId)
  },
  backup: {
    exportToFile: (includeSecrets: boolean, password?: string): Promise<string | undefined> =>
      ipcRenderer.invoke(IPC.backupExport, includeSecrets, password),
    importFromFile: (password?: string): Promise<ImportSummary | undefined> =>
      ipcRenderer.invoke(IPC.backupImport, password)
  },
  snippets: {
    list: (): Promise<Snippet[]> => ipcRenderer.invoke(IPC.snippetsList),
    save: (snippet: Snippet): Promise<Snippet> => ipcRenderer.invoke(IPC.snippetsSave, snippet),
    remove: (id: string): Promise<void> => ipcRenderer.invoke(IPC.snippetsDelete, id)
  },
  /**
   * Logins saved on their own, offered to any host at the moment of connecting.
   * Listing accounts returns metadata only.
   */
  credentials: {
    list: (): Promise<Credential[]> => ipcRenderer.invoke(IPC.credentialsList),
    /** `secret`: a string stores it, undefined keeps what is there, null forgets it. */
    save: (credential: Credential, secret?: string | null): Promise<Credential> =>
      ipcRenderer.invoke(IPC.credentialsSave, credential, secret),
    remove: (id: string): Promise<void> => ipcRenderer.invoke(IPC.credentialsDelete, id)
  },
  collections: {
    list: (): Promise<HostCollection[]> => ipcRenderer.invoke(IPC.collectionsList),
    save: (collection: HostCollection): Promise<HostCollection> =>
      ipcRenderer.invoke(IPC.collectionsSave, collection),
    remove: (id: string): Promise<void> => ipcRenderer.invoke(IPC.collectionsDelete, id),
    reorder: (ids: string[]): Promise<void> => ipcRenderer.invoke(IPC.collectionsReorder, ids)
  },
  multiWindows: {
    list: (): Promise<MultiWindow[]> => ipcRenderer.invoke(IPC.multiWindowsList),
    save: (window: MultiWindow): Promise<MultiWindow> =>
      ipcRenderer.invoke(IPC.multiWindowsSave, window),
    remove: (id: string): Promise<void> => ipcRenderer.invoke(IPC.multiWindowsDelete, id),
    reorder: (ids: string[]): Promise<void> => ipcRenderer.invoke(IPC.multiWindowsReorder, ids)
  },
  ssh: {
    /**
     * Opens a shell on a saved host. `credentialId` names a stored login to use
     * in place of the host's own, for this session and no other — nothing is
     * written back to the host.
     */
    connect: (
      sessionId: string,
      cols: number,
      rows: number,
      credentialId?: string,
      attemptId?: string
    ): Promise<{ connectionId: string }> =>
      ipcRenderer.invoke(IPC.sshConnect, sessionId, cols, rows, credentialId, attemptId),
    quickConnect: (
      params: QuickConnectParams,
      cols: number,
      rows: number,
      attemptId?: string
    ): Promise<{ connectionId: string }> =>
      ipcRenderer.invoke(IPC.sshQuickConnect, params, cols, rows, attemptId),
    /**
     * Gives up on a connect still in progress: its prompts come down and every
     * client it opened is closed. The connect then rejects.
     */
    cancelConnect: (attemptId: string): void => ipcRenderer.send(IPC.sshCancelConnect, attemptId),
    disconnect: (connectionId: string): Promise<void> =>
      ipcRenderer.invoke(IPC.sshDisconnect, connectionId),
    /** Said once the listeners are on; until then the session holds its tongue. */
    ready: (connectionId: string): void => ipcRenderer.send(IPC.sshReady, connectionId),
    write: (connectionId: string, data: string): void =>
      ipcRenderer.send(IPC.sshWrite, connectionId, data),
    /**
     * Says that `bytes` of output have reached the terminal. Sent for every
     * chunk: it is what releases a connection the main process paused because
     * the renderer had fallen behind.
     */
    ack: (connectionId: string, bytes: number): void =>
      ipcRenderer.send(IPC.sshAck, connectionId, bytes),
    resize: (connectionId: string, cols: number, rows: number): void =>
      ipcRenderer.send(IPC.sshResize, connectionId, cols, rows),
    /** Raw bytes, exactly as the host sent them. */
    onData: (connectionId: string, cb: (data: Uint8Array) => void): (() => void) => {
      const channel = `${IPC.sshData}:${connectionId}`
      const listener = (_e: unknown, data: Uint8Array): void => cb(data)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    },
    onStatus: (connectionId: string, cb: (status: string) => void): (() => void) => {
      const channel = `${IPC.sshStatus}:${connectionId}`
      const listener = (_e: unknown, status: string): void => cb(status)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    },
    onError: (connectionId: string, cb: (message: string) => void): (() => void) => {
      const channel = `${IPC.sshError}:${connectionId}`
      const listener = (_e: unknown, message: string): void => cb(message)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    },
    setFollowCwd: (connectionId: string, enabled: boolean): Promise<boolean> =>
      ipcRenderer.invoke(IPC.sshSetFollowCwd, connectionId, enabled),
    getFileAccess: (
      connectionId: string
    ): Promise<import('../shared/types').FileAccess | undefined> =>
      ipcRenderer.invoke(IPC.sshGetFileAccess, connectionId),
    getFollowCwd: (connectionId: string): Promise<boolean> =>
      ipcRenderer.invoke(IPC.sshGetFollowCwd, connectionId),
    /** Fires only while this connection is tracking the shell's directory. */
    onCwd: (connectionId: string, cb: (path: string) => void): (() => void) => {
      const channel = `${IPC.sshCwd}:${connectionId}`
      const listener = (_e: unknown, path: string): void => cb(path)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    }
  },
  rdp: {
    /** How this host's desktop should be drawn: size, and keyboard behaviour. */
    settings: (sessionId: string): Promise<RdpView> =>
      ipcRenderer.invoke(IPC.rdpSettings, sessionId),
    /**
     * Whose name this host signs in as, and whether a password is saved for it.
     * A boolean, never the password: the client authenticates in the main
     * process, so nothing here needs the secret and nothing here is given it.
     */
    login: (
      sessionId: string,
      credentialId?: string
    ): Promise<{ username: string; hasPassword: boolean; account?: string }> =>
      ipcRenderer.invoke(IPC.rdpLogin, sessionId, credentialId),
    /**
     * Opens a desktop, drawn by a client in a process of its own.
     *
     * A host is named and an id comes back. Where that host is reached and as
     * whom is settled in the main process and never told to the window — the
     * client that used to sign in here is gone, and with it the one reason a
     * stored password ever crossed into the renderer.
     */
    desktopStart: (request: {
      /** A saved host — or, for a desktop typed into Quick connect, `quick`. */
      sessionId?: string
      quick?: { host: string; port: number; username: string }
      width: number
      height: number
      /** 100–500, when the host asked for its density to be sent. */
      scale?: number
      /** Typed here, for a host that has nothing saved. */
      password?: string
      /** A stored account to sign in as instead of the host's own. */
      credentialId?: string
      /** The administrative session (`/admin`) for this connection. */
      admin?: boolean
      /** This machine's input language, where only the window can tell it. */
      language?: string
    }): Promise<string> => ipcRenderer.invoke(IPC.desktopStart, request),
    /**
     * Anything the pane has to say to a running desktop: a key, the mouse, a
     * new size, or that a frame has been drawn.
     *
     * Fire and forget on purpose. A mouse moving is sixty of these a second and
     * a promise for each would cost more than the message.
     */
    desktopSend: (
      id: string,
      fields: Record<string, string | number | boolean | undefined>
    ): void => ipcRenderer.send(IPC.desktopSend, id, fields),
    desktopStop: (id: string): Promise<void> => ipcRenderer.invoke(IPC.desktopStop, id),
    onDesktopEvent: (id: string, cb: (p: Record<string, unknown>) => void): (() => void) => {
      const channel = `${IPC.desktopEvent}:${id}`
      const listener = (_e: unknown, p: Record<string, unknown>): void => cb(p)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    },
    /**
     * The pixels that changed, as they left the decoder.
     *
     * `pixels` is RGBA with the rows in reading order, which is exactly what
     * `ImageData` takes — so between the far end's screen and this one there is
     * no colour conversion anywhere, only the copies that move the rectangle
     * along.
     */
    onDesktopFrame: (
      id: string,
      cb: (frame: {
        x: number
        y: number
        width: number
        height: number
        pixels: Uint8Array
      }) => void
    ): (() => void) => {
      const channel = `${IPC.desktopFrame}:${id}`
      const listener = (
        _e: unknown,
        frame: { x: number; y: number; width: number; height: number; pixels: Uint8Array }
      ): void => cb(frame)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    },
    /** The far end's mouse pointer: an image with its hotspot, or a state. */
    onDesktopCursor: (id: string, cb: (cursor: DesktopCursor) => void): (() => void) => {
      const channel = `${IPC.desktopCursor}:${id}`
      const listener = (_e: unknown, cursor: DesktopCursor): void => cb(cursor)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    }
  },
  sftp: {
    list: (connectionId: string, path: string): Promise<SftpEntry[]> =>
      ipcRenderer.invoke(IPC.sftpList, connectionId, path),
    realpath: (connectionId: string, path: string): Promise<string> =>
      ipcRenderer.invoke(IPC.sftpRealpath, connectionId, path),
    stat: (connectionId: string, path: string): Promise<SftpEntry | null> =>
      ipcRenderer.invoke(IPC.sftpStat, connectionId, path),
    find: (connectionId: string, path: string, query: string): Promise<SftpSearchResult> =>
      ipcRenderer.invoke(IPC.sftpFind, connectionId, path, query),
    mkdir: (connectionId: string, path: string): Promise<void> =>
      ipcRenderer.invoke(IPC.sftpMkdir, connectionId, path),
    delete: (connectionId: string, path: string, isDirectory: boolean): Promise<void> =>
      ipcRenderer.invoke(IPC.sftpDelete, connectionId, path, isDirectory),
    rename: (connectionId: string, oldPath: string, newPath: string): Promise<void> =>
      ipcRenderer.invoke(IPC.sftpRename, connectionId, oldPath, newPath),
    download: (connectionId: string, remotePath: string, localPath: string): Promise<void> =>
      ipcRenderer.invoke(IPC.sftpDownload, connectionId, remotePath, localPath),
    upload: (connectionId: string, localPath: string, remotePath: string): Promise<void> =>
      ipcRenderer.invoke(IPC.sftpUpload, connectionId, localPath, remotePath),
    planUpload: (
      connectionId: string,
      localPath: string,
      remoteParent: string
    ): Promise<TransferPlan> =>
      ipcRenderer.invoke(IPC.sftpPlanUpload, connectionId, localPath, remoteParent),
    planDownload: (
      connectionId: string,
      remotePath: string,
      localTarget: string,
      exactFile?: boolean
    ): Promise<TransferPlan> =>
      ipcRenderer.invoke(IPC.sftpPlanDownload, connectionId, remotePath, localTarget, exactFile),
    planRelay: (
      srcConnectionId: string,
      srcPath: string,
      dstConnectionId: string,
      destParent: string
    ): Promise<TransferPlan> =>
      ipcRenderer.invoke(IPC.sftpPlanRelay, srcConnectionId, srcPath, dstConnectionId, destParent),
    runPlan: (
      connectionId: string,
      plan: TransferPlan,
      decisions: TransferDecisions,
      /** The far end of a relay; unused by uploads and downloads. */
      destConnectionId?: string
    ): Promise<TransferResult> =>
      ipcRenderer.invoke(IPC.sftpRunPlan, connectionId, plan, decisions, destConnectionId),
    compare: (
      connectionId: string,
      remotePath: string,
      localPath: string
    ): Promise<FileComparison> =>
      ipcRenderer.invoke(IPC.sftpCompare, connectionId, remotePath, localPath),
    edit: (connectionId: string, remotePath: string, editorCommand?: string): Promise<string> =>
      ipcRenderer.invoke(IPC.sftpEdit, connectionId, remotePath, editorCommand),
    onEdited: (
      connectionId: string,
      cb: (p: { remotePath: string; savedAt?: number; error?: string }) => void
    ): (() => void) => {
      const channel = `${IPC.sftpEdited}:${connectionId}`
      const listener = (
        _e: unknown,
        payload: { remotePath: string; savedAt?: number; error?: string }
      ): void => cb(payload)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    },
    onProgress: (
      connectionId: string,
      cb: (p: { path: string; transferred: number; total: number }) => void
    ): (() => void) => {
      const channel = `${IPC.sftpProgress}:${connectionId}`
      const listener = (
        _e: unknown,
        payload: { path: string; transferred: number; total: number }
      ): void => cb(payload)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    }
  },
  monitor: {
    start: (connectionId: string): Promise<void> =>
      ipcRenderer.invoke(IPC.monitorStart, connectionId),
    stop: (connectionId: string): Promise<void> =>
      ipcRenderer.invoke(IPC.monitorStop, connectionId),
    /** `null` arrives when the poll gave up, so the strip can say so. */
    onStats: (connectionId: string, cb: (stats: RemoteStats | null) => void): (() => void) => {
      const channel = `${IPC.monitorStats}:${connectionId}`
      const listener = (_e: unknown, stats: RemoteStats | null): void => cb(stats)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    }
  },
  portForward: {
    start: (connectionId: string, rule: PortForwardRule): Promise<void> =>
      ipcRenderer.invoke(IPC.pfStart, connectionId, rule),
    stop: (connectionId: string, ruleId: string): Promise<void> =>
      ipcRenderer.invoke(IPC.pfStop, connectionId, ruleId),
    status: (connectionId: string): Promise<string[]> =>
      ipcRenderer.invoke(IPC.pfStatus, connectionId)
  },
  updates: {
    getState: (): Promise<UpdateState> => ipcRenderer.invoke(IPC.updateGetState),
    download: (): Promise<void> => ipcRenderer.invoke(IPC.updateDownload),
    // Takes no address: which page opens is decided in main, not here.
    openPage: (): Promise<void> => ipcRenderer.invoke(IPC.updateOpenPage),
    /** The newest version the update feed names, or null if it could not say. */
    check: (): Promise<string | null> => ipcRenderer.invoke(IPC.updateCheck),
    install: (): Promise<void> => ipcRenderer.invoke(IPC.updateInstall),
    onState: (cb: (state: UpdateState) => void): (() => void) => {
      const listener = (_e: unknown, state: UpdateState): void => cb(state)
      ipcRenderer.on(IPC.updateState, listener)
      return () => ipcRenderer.removeListener(IPC.updateState, listener)
    }
  },
  auth: {
    onPrompt: (cb: (req: AuthPromptRequest) => void): (() => void) => {
      const listener = (_e: unknown, req: AuthPromptRequest): void => cb(req)
      ipcRenderer.on(IPC.authPrompt, listener)
      return () => ipcRenderer.removeListener(IPC.authPrompt, listener)
    },
    reply: (requestId: string, answers: string[] | null): void => {
      ipcRenderer.send(`${IPC.authPromptReply}:${requestId}`, answers)
    },
    /** A question withdrawn by the main process: its connection went, or it waited too long. */
    onCancel: (cb: (requestId: string) => void): (() => void) => {
      const listener = (_e: unknown, requestId: string): void => cb(requestId)
      ipcRenderer.on(IPC.authPromptCancel, listener)
      return () => ipcRenderer.removeListener(IPC.authPromptCancel, listener)
    }
  },
  ui: {
    onZoom: (cb: (direction: 'in' | 'out' | 'reset') => void): (() => void) => {
      const listener = (_e: unknown, direction: 'in' | 'out' | 'reset'): void => cb(direction)
      ipcRenderer.on(IPC.uiZoom, listener)
      return () => ipcRenderer.removeListener(IPC.uiZoom, listener)
    },
    /**
     * Says whether a full-screen desktop owns the keyboard.
     *
     * The main process claims a few keys before this window sees them, so it
     * has to be told; it then hands them over rather than acting on them.
     */
    setKeyboardCapture: (held: boolean): void => ipcRenderer.send(IPC.uiKeyboardCapture, held),
    /** Hands the keyboard back to the page after a `confirm()`; see renderer `confirm.ts`. */
    refocus: (): void => ipcRenderer.send(IPC.uiRefocus),
    /** Minimises a window a pane holds full screen; the pane takes it back on restore. */
    minimizeFullscreen: (paneId: string): Promise<void> =>
      ipcRenderer.invoke(IPC.uiMinimizeFullscreen, paneId),
    /** Moves a full-screen pane to the display under the pointer; false if it is already there. */
    moveFullscreen: (paneId: string): Promise<boolean> =>
      ipcRenderer.invoke(IPC.uiMoveFullscreen, paneId),
    /** A key main had to claim, arriving as its `code`, for the session to send. */
    onForwardKey: (cb: (key: ForwardedKey) => void): (() => void) => {
      const listener = (_e: unknown, key: ForwardedKey): void => cb(key)
      ipcRenderer.on(IPC.uiForwardKey, listener)
      return () => ipcRenderer.removeListener(IPC.uiForwardKey, listener)
    },
    /** The Mac's input language, "en" or "ru"; null off a Mac. */
    inputLanguage: (): Promise<string | null> => ipcRenderer.invoke(IPC.uiInputLanguage),
    /** Every change of the Mac's input language, as it happens. */
    onInputLanguage: (cb: (language: string) => void): (() => void) => {
      const listener = (_e: unknown, language: string): void => cb(language)
      ipcRenderer.on(IPC.uiInputLanguageChanged, listener)
      return () => ipcRenderer.removeListener(IPC.uiInputLanguageChanged, listener)
    }
  },
  /**
   * The account this machine is logged in as, which is what a connection uses
   * when no login is set on the host or on any group above it — the same rule
   * `ssh somehost` follows. Read here so a dialog can show what will be used
   * instead of demanding that it be typed.
   */
  localUsername: ipcRenderer.sendSync(IPC.appLocalUsername) as string,
  appVersion: ipcRenderer.sendSync(IPC.appVersion) as string,
  clipboard: {
    // Electron's own clipboard rather than navigator.clipboard: the packaged app
    // is served from file://, which is not a secure context, so the web API fails.
    read: (): string => ipcRenderer.sendSync(IPC.clipboardRead) as string,
    write: (text: string): void => ipcRenderer.send(IPC.clipboardWrite, text)
  },
  logs: {
    reveal: (): Promise<string> => ipcRenderer.invoke(IPC.logsReveal)
  },
  /** Hosts named on the command line, `-s web-01`: see main/launchRequests.ts. */
  launch: {
    /** The names asked for so far, which main then forgets. */
    take: (): Promise<string[]> => ipcRenderer.invoke(IPC.launchTake),
    /** A second launch asked for more. */
    onRequested: (cb: () => void): (() => void) => {
      const listener = (): void => cb()
      ipcRenderer.on(IPC.launchRequested, listener)
      return () => ipcRenderer.removeListener(IPC.launchRequested, listener)
    },
    resolve: (name: string): Promise<Resolved> => ipcRenderer.invoke(IPC.launchResolve, name)
  },
  /**
   * One line for the diagnostics journal. Say what happened, never what was
   * typed — `shared/diagnostics.ts` has the helpers that keep it that way.
   */
  diag: (source: string, message: string): void => ipcRenderer.send(IPC.diagLog, source, message),
  files: {
    /** Electron 32+ dropped File.path; this is the supported replacement. */
    pathFor: (file: File): string => webUtils.getPathForFile(file)
  },
  importer: {
    sshConfigHosts: (): Promise<SshConfigHost[]> => ipcRenderer.invoke(IPC.sshConfigRead),
    previewMRemoteNg: (): Promise<MRemoteNgPreviewResult> =>
      ipcRenderer.invoke(IPC.mRemoteNgPreview),
    saveMRemoteNg: (
      token: string,
      ids: string[],
      sourcePassword?: string
    ): Promise<MRemoteNgImportResult> =>
      ipcRenderer.invoke(IPC.mRemoteNgSave, token, ids, sourcePassword)
  },
  dialogs: {
    pickPrivateKey: (): Promise<string | undefined> => ipcRenderer.invoke(IPC.dialogPickPrivateKey),
    pickSavePath: (defaultName: string): Promise<string | undefined> =>
      ipcRenderer.invoke(IPC.dialogPickSavePath, defaultName),
    pickOpenPath: (): Promise<string | undefined> => ipcRenderer.invoke(IPC.dialogPickOpenPath),
    pickDirectory: (): Promise<string | undefined> => ipcRenderer.invoke(IPC.dialogPickDirectory),
    /** Opens in the folder the last upload came from, and remembers this one's. */
    pickUploadPaths: (kind: 'files' | 'folders'): Promise<string[] | undefined> =>
      ipcRenderer.invoke(IPC.dialogPickUploadPaths, kind)
  }
}

contextBridge.exposeInMainWorld('td', api)

export type TerminalDeckApi = typeof api
