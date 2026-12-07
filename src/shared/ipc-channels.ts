export const IPC = {
  // Vault
  vaultStatus: 'vault:status',
  vaultCreate: 'vault:create',
  vaultUnlock: 'vault:unlock',
  vaultLock: 'vault:lock',
  /** The idle-lock minutes, for the main process to keep while no window is open. */
  vaultLockAfter: 'vault:lockAfter',
  vaultChangePassword: 'vault:changePassword',
  /** One saved field requested from its edit form. */
  vaultRevealSavedSecret: 'vault:revealSavedSecret',

  // Trusted host keys
  knownHostsList: 'knownHosts:list',
  knownHostsRemove: 'knownHosts:remove',
  /** TLS certificates trusted for a desktop session, and dropping one. */
  knownCertificatesList: 'knownCertificates:list',
  knownCertificatesRemove: 'knownCertificates:remove',

  // Session store (groups + saved connections, metadata only)
  storeLoad: 'store:load',
  storeSaveSession: 'store:saveSession',
  storeSaveSessions: 'store:saveSessions',
  storeDeleteSession: 'store:deleteSession',
  storeDeleteSessions: 'store:deleteSessions',
  storeReorderSessions: 'store:reorderSessions',
  storeSaveGroup: 'store:saveGroup',
  storeReorderGroups: 'store:reorderGroups',
  storeDeleteGroup: 'store:deleteGroup',

  // Inventory sources backed by git
  inventoryList: 'inventory:list',
  inventorySaveSource: 'inventory:saveSource',
  inventoryRemoveSource: 'inventory:removeSource',
  inventorySync: 'inventory:sync',
  inventorySyncAll: 'inventory:syncAll',
  inventorySaveOverride: 'inventory:saveOverride',
  inventoryClearOverride: 'inventory:clearOverride',
  inventoryGitAvailable: 'inventory:gitAvailable',

  /**
   * A Sessions folder mirroring an inventory out of git: reading the repository,
   * then taking what was agreed to in the dialog that read produced.
   */
  gitFolderList: 'gitFolder:list',
  gitFolderPreview: 'gitFolder:preview',
  gitFolderApply: 'gitFolder:apply',
  /** What applying a choice of groups would take away, for the dialog to say. */
  gitFolderConsequences: 'gitFolder:consequences',
  gitFolderForgetRepo: 'gitFolder:forgetRepo',
  gitFolderSaveOverride: 'gitFolder:saveOverride',
  gitFolderClearOverride: 'gitFolder:clearOverride',

  // Backup
  backupExport: 'backup:export',
  backupImport: 'backup:import',

  // Snippets
  snippetsList: 'snippets:list',
  snippetsSave: 'snippets:save',
  snippetsDelete: 'snippets:delete',

  /**
   * Logins saved on their own, offered to any host at the moment of connecting.
   * Listing accounts returns metadata only.
   */
  credentialsList: 'credentials:list',
  credentialsSave: 'credentials:save',
  credentialsDelete: 'credentials:delete',

  // Collections
  collectionsList: 'collections:list',
  collectionsSave: 'collections:save',
  collectionsDelete: 'collections:delete',
  collectionsReorder: 'collections:reorder',

  // Multi-windows: tabs kept by name, panes and all
  multiWindowsList: 'multiWindows:list',
  multiWindowsSave: 'multiWindows:save',
  multiWindowsDelete: 'multiWindows:delete',
  multiWindowsReorder: 'multiWindows:reorder',

  // SSH connection lifecycle
  sshConnect: 'ssh:connect',
  sshQuickConnect: 'ssh:quickConnect',
  sshDisconnect: 'ssh:disconnect',
  /** Gives up on a connect still in progress, named by the attempt id it was started with. */
  sshCancelConnect: 'ssh:cancelConnect',
  /** The window has subscribed; anything held back for it may go now. */
  sshReady: 'ssh:ready',
  sshWrite: 'ssh:write',
  /** The renderer reporting output written to the terminal, so reading can resume. */
  sshAck: 'ssh:ack',
  sshResize: 'ssh:resize',
  // events pushed from main -> renderer, suffixed with connectionId at runtime
  sshData: 'ssh:data',
  sshStatus: 'ssh:status',
  sshError: 'ssh:error',
  sshCwd: 'ssh:cwd',
  sshSetFollowCwd: 'ssh:setFollowCwd',
  sshGetFileAccess: 'ssh:getFileAccess',
  sshGetFollowCwd: 'ssh:getFollowCwd',

  // SFTP
  sftpList: 'sftp:list',
  sftpRealpath: 'sftp:realpath',
  sftpStat: 'sftp:stat',
  /** A folder and everything under it, searched by name. */
  sftpFind: 'sftp:find',
  sftpDownload: 'sftp:download',
  sftpUpload: 'sftp:upload',
  sftpMkdir: 'sftp:mkdir',
  sftpDelete: 'sftp:delete',
  sftpRename: 'sftp:rename',
  sftpPlanUpload: 'sftp:planUpload',
  sftpPlanDownload: 'sftp:planDownload',
  /** Host to host, through us: neither server can reach the other directly. */
  sftpPlanRelay: 'sftp:planRelay',
  sftpRunPlan: 'sftp:runPlan',
  sftpCompare: 'sftp:compare',
  sftpEdit: 'sftp:edit',
  /** main -> renderer, suffixed with connectionId */
  sftpEdited: 'sftp:edited',
  /** main -> renderer, suffixed with connectionId */
  sftpProgress: 'sftp:progress',

  /**
   * Who one host signs in as, and whether a password is saved for it — the
   * answer being a boolean, not the password.
   *
   * It used to return the password itself, from the days when the client
   * authenticated in the window. The client moved into the main process and
   * authenticates there; the window kept calling this and kept using one bit of
   * the answer, so the secret crossed the boundary for nobody. What is left is
   * what the pane actually asks: whose name to show, and whether to ask for a
   * password before starting.
   */
  rdpLogin: 'rdp:login',
  /**
   * The desktop settings for one host — size, keyboard — resolved through the
   * inheritance chain. The gateway is deliberately not among them: the window
   * never learns where a session is routed, let alone the password it takes.
   */
  rdpSettings: 'rdp:settings',
  /**
   * A desktop session, drawn by td-rdp in a process of its own.
   *
   * The window asks for one by naming a saved host, and gets back an id. It is
   * never told where that host is reached or who it is reached as — with the
   * client out of the renderer, authentication happens in the main process and
   * starting a desktop sends no saved password to the window.
   */
  desktopStart: 'desktop:start',
  /**
   * Everything the window has to say to a running session: keys, the mouse, a
   * new size, and the acknowledgement of a frame.
   *
   * One channel rather than one per kind, and `send` rather than `invoke`: a
   * mouse moving is sixty messages a second and none of them has an answer
   * worth waiting for.
   */
  desktopSend: 'desktop:send',
  desktopStop: 'desktop:stop',
  /** main -> renderer, each suffixed with the desktop session id */
  desktopEvent: 'desktop:event',
  desktopFrame: 'desktop:frame',
  desktopCursor: 'desktop:cursor',

  // Remote monitoring
  monitorStart: 'monitor:start',
  monitorStop: 'monitor:stop',
  /** main -> renderer, suffixed with connectionId; null means it gave up */
  monitorStats: 'monitor:stats',

  // Port forwarding
  pfStart: 'pf:start',
  pfStop: 'pf:stop',
  pfStatus: 'pf:status',

  // Import
  sshConfigRead: 'import:sshConfig',
  mRemoteNgPreview: 'import:mRemoteNgPreview',
  mRemoteNgSave: 'import:mRemoteNgSave',

  // Auto-update
  updateGetState: 'update:getState',
  updateDownload: 'update:download',
  /** Sends a build that cannot install an update to the downloads in a browser. */
  updateOpenPage: 'update:openPage',
  /** Asks now rather than waiting for the hour; answers with the version seen. */
  updateCheck: 'update:check',
  updateInstall: 'update:install',
  /** main -> renderer */
  updateState: 'update:state',

  // Interactive auth (password prompt, keyboard-interactive / 2FA)
  /** main -> renderer */
  authPrompt: 'auth:prompt',
  /** renderer -> main, suffixed with the request id */
  authPromptReply: 'auth:promptReply',
  /** main -> renderer: a question withdrawn — its connection went, or it waited too long */
  authPromptCancel: 'auth:promptCancel',

  /** main -> renderer: terminal font zoom, intercepted before Chromium's page zoom */
  uiZoom: 'ui:zoom',
  /**
   * renderer -> main: whether a focused desktop owns the keyboard.
   *
   * The main process has to claim the zoom keys before Chromium can act on
   * them, which puts it in front of a session that should be receiving every
   * key. This is how it learns to hand them over instead.
   */
  uiKeyboardCapture: 'ui:keyboardCapture',
  /** main -> renderer: a key main had to claim, for the session to send on. */
  uiForwardKey: 'ui:forwardKey',
  /** renderer -> main: the Mac's input language now, "en" or "ru", or null. */
  uiInputLanguage: 'ui:inputLanguage',
  /** main -> renderer: the Mac's input language has just changed to this. */
  uiInputLanguageChanged: 'ui:inputLanguageChanged',
  /** renderer -> main: give the window its keyboard back after `confirm()`. See renderer confirm.ts. */
  uiRefocus: 'ui:refocus',
  /**
   * renderer -> main: the bar over a full-screen desktop, asking for what only
   * the window can do — minimise, or move to the display under the pointer.
   * See main/fullscreenWindow.ts.
   */
  uiMinimizeFullscreen: 'ui:minimizeFullscreen',
  uiMoveFullscreen: 'ui:moveFullscreen',

  /**
   * The two things a sandboxed preload cannot do for itself.
   *
   * Both are answered synchronously — `sendSync` — because both are read where
   * an answer is needed at once: the account name as the bridge is built, and
   * the clipboard in the middle of a paste. One blocking round trip on a
   * keystroke is cheaper than reshaping every caller around a promise.
   */
  appLocalUsername: 'app:localUsername',
  /** What this build calls itself, for the help to say out loud. */
  appVersion: 'app:version',
  clipboardRead: 'clipboard:read',
  clipboardWrite: 'clipboard:write',

  // Hosts asked for on the command line: `TerminalDeck.exe -s web-01`
  /** Hands over, and forgets, the hosts asked for so far. */
  launchTake: 'launch:take',
  /** More have been asked for, by a second launch. */
  launchRequested: 'launch:requested',
  /** What DNS says a name or an address is, for a host not found by either. */
  launchResolve: 'launch:resolve',

  // Session logs
  logsReveal: 'logs:reveal',
  /** A line for the diagnostics journal, from the window; see main/diagnostics.ts. */
  diagLog: 'diag:log',

  // Dialogs
  dialogPickPrivateKey: 'dialog:pickPrivateKey',
  dialogPickSavePath: 'dialog:pickSavePath',
  dialogPickOpenPath: 'dialog:pickOpenPath',
  dialogPickDirectory: 'dialog:pickDirectory',
  dialogPickUploadPaths: 'dialog:pickUploadPaths'
} as const
