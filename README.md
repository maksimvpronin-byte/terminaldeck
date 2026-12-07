# TerminalDeck

Cross-platform SSH/SFTP terminal manager — an in-progress alternative to MobaXterm / Royal TSX.
Built with Electron + React + TypeScript + [xterm.js](https://xtermjs.org/) + [ssh2](https://github.com/mscdex/ssh2).

The user manual, in Russian, is [docs/terminaldeck-manual.html](docs/terminaldeck-manual.html) —
a single self-contained page that opens in a browser and prints. What follows here is the feature
list and the developer's side of the project.

## Performance (0.13.2)

Large file directories render visible rows only, and transfer progress is capped at ten
updates per second with an immediate final update. Hidden tabs pause file polling,
monitoring and RDP pixel transport; returning refreshes their contents without reconnecting.
SSH output and file transfers continue in the background. Inventory parsing runs in a
worker thread. Transfer planning checks up to eight destinations at once; writes stay
sequential and retain the conflict dialog.

## Features

### Machine inventories from git

- Point the app at a git repository holding an **Ansible inventory** and its hosts appear under
  an **Inventory** section of the session tree, below the hand-made sessions and beside the
  collections and multi-windows. It was a tab of its own until 0.27; the hosts, their local
  settings and passwords were never part of the tab and stayed where they were. **+** in its
  heading adds a repository and ⟳ syncs them all; removing one asks first. **Open in browser**
  in a repository's menu shows it on its web page, the same way as for a git folder below
- Cloned read-only through the **system git**, so existing SSH keys, agents, credential helpers
  and proxies apply as they do in a terminal; nothing is ever pushed. A password or token written
  into the address itself is refused, left out of exports and imports, and taken out of addresses
  saved before 0.28.5 when the app starts: it belongs in the helper
- Ansible groups, `children`, inline `vars`, `group_vars/` and `host_vars/` become groups and
  connection settings. A host whose own vars are written in more than one place takes them from
  the one read last, files in the order given, as Ansible loads them
- **Every host arrives as an SSH host unless the inventory says otherwise**, and Ansible has no
  word for what a machine is — `ansible_connection` says how *Ansible* manages one, which for a
  Windows box is WinRM while a person sits down in front of it over RDP. So the reader takes
  `terminaldeck_protocol: rdp` on a host or a group, and nothing else: a protocol guessed from a
  management transport would be right often enough to be trusted and wrong often enough to strand
  somebody. Such a host also ignores `ansible_port`, which is the management port and not the
  desktop's, and takes `terminaldeck_port` if the desktop is not on 3389. An inventory you cannot
  edit is corrected in the host's **local settings**, which state a protocol like anything else
  there and survive every sync
- A host named by **several groups appears under each of them**, marked with the count, and stays
  a single host throughout — one set of local overrides, one entry in a collection, one terminal.
  Its connection settings — and its desktop settings and look — come from **every group that
  names it and all their parents**, in
  Ansible's order: deeper groups after shallower ones, alphabetically within a level, the last to
  state a setting winning. Each group is read as it stands, local settings included, so a local
  login on any of them takes its place in that order — and `all`, stated or not, is the
  shallowest of them. The host sits in the tree under the group Ansible would let win. Within a
  group or a host, `ansible_ssh_user`, `ansible_ssh_port` and the other `ansible_ssh_*` spellings
  beat the plain ones, as they do in Ansible. One step of Ansible's precedence is still not taken — any group's `group_vars` beating
  any other group's inline vars — and where that matters, set the host's own local override
- **A login can name whoever is connecting**: `ansible_user: "{{ whoami }}_adm"` signs each person
  in as their own account on this machine, without the domain, with `_adm` after it, so one
  inventory serves a whole team of admins. `{{ lookup('env', 'USER') }}` and `'USERNAME'` mean the
  same, `| lower` lowers the name, and a key path may ask for it too. Nothing is run —
  `lookup('pipe', …)` is not — and any other Jinja template or vault value is skipped, the setting
  inherited instead. A value that starts with `{{` must be quoted, as Ansible requires, or the
  file is not read at all
- A source follows **one branch** — the default one unless you name another — and the line under
  it states that branch, the revision, the host and group counts, and the files it read, so a
  sync that quietly followed the wrong branch or missed a file is visible rather than puzzling
- YAML inventories only: `.yml` and `.yaml`, with a directory read one level deep
- Local per-host and per-group tweaks are stored separately and re-applied after every sync

### A Sessions folder tied to git

The Inventory section keeps each repository's own tree of groups. This is the same idea inside
your own folders: any folder you make in the tree can mirror an Ansible inventory out of a repository, and
the hosts it brings in stand in the tree beside the ones you saved by hand.

- Edit a folder, tick **Mirror an inventory from a git repository**, and give it a URL, a branch
  and the paths to read — the same reader the Inventory section uses, so `children`, inline `vars`,
  `group_vars/` and `host_vars/` mean the same things. Read-only through the system git;
  nothing is ever pushed
- **One repository per folder**, and the folder can hold your own sessions and subfolders as
  well — a sync never touches those
- A repository is **remembered once it has synced**, and offered in a list to every folder made
  afterwards. One inventory usually describes several environments in several files, so the second
  folder on it is a choice from that list plus its own paths — production out of one file, staging
  out of another. Folders that agree on the address and the branch **share one clone**: it is
  fetched once, and the working copy goes when the last folder reading it does
- **Nothing happens on its own.** What the last sync took is written to disk, so the folder shows
  its hosts on the first frame after the window opens, without going near the network. Going to
  git is **Sync with git…** on the folder, or the ⟳ button on its row
- **Open in browser** on the folder shows its inventory on the repository's web page: the file or
  directory it reads, on its branch, or the repository itself when it reads several paths. The
  page is worked out from the clone address — GitHub and Bitbucket by name, any other server as
  GitLab — and a login or token written into the address is left out of it
- Every sync **asks which groups to take**, before anything on disk changes: the previous choice
  is ticked, groups that appeared since last time are ticked and marked *new*, and a subgroup you
  untick stays unticked rather than being offered again as a discovery. Ticking a group takes its
  subgroups
- **Include hosts of child groups** makes a group hold what Ansible says it holds: its own hosts
  and every host of every group beneath it. Children are found by name, so a kubespray-style
  `k8s_cluster: children: kube_node:` — a reference to a group whose hosts are listed elsewhere —
  brings those hosts in rather than nothing. The counts in the dialog follow the checkbox, and the
  choice is remembered
- A group you leave **unticked leaves the tree, not the inheritance**: `group_vars/all.yml` is
  where an inventory usually says who logs in, and `all` is rarely ticked. What an unticked group
  says still reaches the hosts below it, read in its own place in Ansible's order, so a group
  Ansible reads after it still wins
- A sync brings the folder to what the repository says now, so **a group or host that has left it
  leaves the folder** — the dialog lists what is about to go, and how many of those hosts hold
  local settings, because those and any password saved for them go with them
- Hosts land in the folder as **one flat list** by default. Enable **Arrange hosts in group
  folders** in the sync dialog to show selected groups as nested folders. A host belonging to
  several selected groups appears in each; opening the entire folder opens each host once.
  The layout choice is remembered for future syncs. Connection settings still inherit through
  the repository groups in either layout
- Hosts arrive as **derived nodes with local settings layered on top**, exactly as on the
  Inventory section: right-click one for *Local settings…*, and what you set there survives every
  later sync. Their connection settings inherit through the repository's groups and on up into
  the folder you made, so a login set on the folder covers everything under it
- A backup carries the repository, the branch, the chosen groups and your local settings — not
  the mirrored tree, which one sync on the new machine rebuilds
- Untying the folder, or deleting it, removes the mirrored hosts along with the local settings and
  passwords kept for them; the repository itself is untouched

### The tree

- Hosts **and folders** are sorted by hand: drag either one onto the top or bottom edge of a row
  and it lands in that gap, with a line showing where. A folder dropped onto the *middle* of
  another goes inside it, which is what dragging a folder has always done — the edges are the new
  part, and half the row still means "inside"
- The order is the one the store keeps, so it survives a restart, a rename and a move
- The filter matches **folder names** as well as hosts: a folder whose name matches is shown whole,
  with everything inside it, so typing the name of an environment brings the environment up
- **Expand all / Collapse all** beside Quick connect opens or closes every folder at once, the
  collections below them included
- The **Inventory, Collections and Multi-windows sections fold away whole** from their heading,
  and **change places by dragging a heading** over another section — a line shows whether it
  lands above or below. The order and the folded sections are kept on this machine. A filter
  unfolds them while it is typed; Expand all opens them as well, Collapse all only the folders

### Credentials

- The **eye inside every password and passphrase field** shows what you typed or the value
  saved for that field. Press it again to hide the text. You can also reach the eye with Tab
  and activate it with Space
- Encrypted local vault (AES-256-GCM, master password via scrypt), with a lock button, `⌘L`,
  and an idle auto-lock whose delay is set in Settings → Security — fifteen minutes by default,
  anything from a minute to eight hours, and able to be turned off entirely, since the right
  answer depends on the room rather than on the application, and eight hours is there because a
  working day is the span people actually asked not to be interrupted across. On a Mac a closed
  window counts as idle, so the vault locks on time with the app still running; the master
  password can be rotated without losing secrets.
  Deleting a host, a group, a repository or a local override takes its stored credential with it,
  rather than leaving it in the vault
- **A lock stops the application, not only the picture.** The workspace is covered rather than
  torn down, so live sessions survive being locked — but it is put beyond reach of the keyboard as
  well as the mouse, and the main process refuses to start anything while the vault is shut: no
  new SSH session, no desktop, no file listing over SFTP. That last part matters because a host
  that signs in by key or through the agent never asks the vault for anything, so nothing else
  would have stood in the way. What is already running keeps running: locking is not
  disconnecting, and an editor saving a file it opened before the lock still uploads it
- **Inheritance**: a session leaves fields unset to take them from its group, a group from its
  parent, and an inventory host from its repository — so a shared login is set once. Inheritance
  can be switched off per host or group. The nearest value wins, so a host that has a password of
  its own keeps using it after being moved into a group; its dialog says so, and setting the auth
  method back to **Inherit** drops that password in the same move, so the group's is used — one
  click, and reversible before saving
- Host key verification against a local `known_hosts`, prompting on first contact and warning
  loudly when a stored key changes; stored keys can be reviewed and revoked
- **On-connect commands**: lines typed into the shell as soon as it opens — `sudo -i`,
  `cd /var/log`, `tmux attach` — inherited down the same chain, so a whole group can share an
  opening move. Read from local configuration only and **never from an inventory repository**,
  since that would hand command execution to anyone able to commit there
- Password prompt when nothing is stored, and **keyboard-interactive** support for 2FA
- **Saved accounts** (Settings → Accounts): logins kept on their own, belonging to no host and to
  no group. Right-click any host — saved or from an inventory — and **Connect as…** reaches it as
  one of them. That applies to the new tab alone: nothing is written back, so the host keeps the
  login it is saved with and every other connection to it is unaffected. The choice travels on the
  pane, so reconnecting signs in as the same account again, and the pane is named after it so a
  window signed in as somebody else says so.
  Only *who you are* is replaced — the port, the jump host, the on-connect commands and the
  gateway all stay the host's own. A gateway set to use the host's credentials is offered the
  chosen account too; the jump hosts on the way are still reached as they are configured to be.
  An account with no password saved is a deliberate arrangement rather than an incomplete one: the
  name and the login are remembered and the password is asked for each time. Works for desktops as
  well as shells, and passwords live in the vault exactly as a host's do
- **An account for each inventory login**: a sync adds one, marked *from the inventory*, for every
  login an inventory signs in with by password — `ansible_user: devops` is an account `devops`.
  Type its password there once, and every inventory host that signs in as that login with no
  password of its own uses it; the password prompt and the host's local settings name the account
  so it can be found. Only the password is taken: who signs in and how stay as the inventory says,
  so a host with a key, an account of its own, or a password saved on it or a group above it is
  left as it was, and a saved host that happens to share the login is never offered it. Such an
  account's username and method are fixed; one deleted comes back, empty, on the next sync while an
  inventory still names its login
- Import hosts from `~/.ssh/config`, including `ProxyJump` links, with what `Host *` and other
  pattern blocks give them, as `ssh -G` reads it. A login or port a `ProxyJump` entry names has to
  be the jump host's own; a saved one that logs in otherwise is reported, and nothing imported
- The sidebar’s **Import hosts** menu also opens mRemoteNG XML exports. Preview and select SSH
  and RDP hosts, then import their folder hierarchy, addresses, ports and logins. For AES-GCM
  exports, select password import to save host and RD Gateway passwords in the unlocked
  TerminalDeck vault. Supply the mRemoteNG export password if you set one. Reimporting can fill
  missing passwords on matching hosts and keeps their saved credentials.

### Terminals

- SSH via xterm.js with password / private-key / SSH-agent auth, and keepalive so idle
  sessions don't die silently behind NAT
- **Workspaces**: a top strip of named containers, each with its own row of tabs — open a whole
  host group or a whole inventory repository into one, with a tab per host. Tabs drag between
  workspaces without dropping their connection. A host opened from the tree rather than from a
  set never lands in a set's workspace: it goes to the ordinary one in front, else the last
  ordinary one on the strip, else a new one. Settings → Tree and tabs can instead give
  each group a workspace of its own, named and coloured after it (off by default): a host goes to
  its nearest group's, hosts tiled together only when they all share that group, and a host
  outside any group to an ordinary workspace
- **Collections**: hand-picked sets of hosts, listed under the groups in the session tree and
  reopened as a workspace whenever you want them back. Unlike a group, a host can be in any
  number of them, membership has no effect on credentials, and a workspace can be saved as one
  before you close it. Hosts that later vanish are flagged rather than quietly dropped.
  A host double-clicked under a set opens in that set's workspace — the one it was opened as or
  saved from — rather than the one in front, and in a new workspace for the set if none is open.
  Membership is also ticked in a host's own settings, under **Collections** — or in a group's,
  which puts every host it holds (subgroups included) into a set, or takes them out. Hosts and
  groups from git or an inventory have the same ticks in their **Local settings**
- **Multi-windows**: a tab kept by name with its panes — which hosts, split which way, how
  large — listed under the collections and opened again in one go as a new tab, every pane
  connecting. Save the tab in front with **+** under Multi-windows, or **Save tab as
  multi-window…** in its right-click menu; replace, rename, reorder or delete from the entry's
  own menu. A collection says which hosts; this says how they stood. Only references are kept,
  as in a collection: the account and console mode a pane was opened with, and whether its SFTP,
  tunnels or monitor panel was open — no password, and no Quick connect pane, which can carry one.
  Multi-windows travel in a backup
- **Drag onto a collection** to fill it: a host, the ticked hosts it is one of, or a whole folder
  with everything inside. Hosts and folders a repository mirrors drag too — into a collection or a
  pane, though never to another folder, since where they sit is the repository's decision
- A collection also carries an **appearance profile** — colour and terminal theme — so a whole
  environment reads as one thing at a glance. It applies **by context**: a host wears the set's
  look where you see it under that set, and where you opened it from that set. The same machine
  in both *Prod* and *Databases* therefore looks like whichever one you came in through, and
  opening it from the ordinary tree involves no set at all. A host with settings of its own keeps
  them either way
- Tabs and split panes; drag a host or a whole tab onto a pane to place them side by side, and
  move a pane back out into its own tab
- **Broadcast** input to the terminals you tick, across every tab
- **Snippet library** (`⌘K`): saved commands, run or merely pasted, stating where they will land
- The session tree connects on **double-click** — a single click only selects, so a stray one
  cannot open a terminal. A single click on a host that is already open brings its pane forward
  and hands it the keyboard, a remote desktop included — as does a click on a tab (`⌘1`…`⌘9` do
  not, since a focused desktop would take the next one too);
  a double-click on a host that is **already open** goes to its tab — the one in front, else the
  first in this workspace, else the first anywhere — and reconnects it if it has dropped, instead
  of opening another. **Open another tab** in the host's menu makes a second one, and Settings →
  Tree and tabs turns the whole of this off. **Double-click on a connected host reconnects it**,
  on the same page and off by default, starts a live pane over from a double-click in the tree,
  the inventory or a collection — a terminal with a new shell, a desktop signed in again to the
  same Windows session; the menu's Connect and the palette still only go to the tab. Beside it,
  **Double-click on a tab reconnects it** does the same for the pane in front in a tab, whether
  it is connected or has dropped. A **desktop** is never opened twice for one account, whatever
  that setting says: Windows keeps one session per user, and a second tab took
  the session from the first and left it showing an error. Another account (Connect as…) is
  another session and opens beside it. A desktop opened by double-click takes the keyboard as a
  new terminal does — and deleting a host or a group lives in the right-click menu behind a
  prompt, never as a button on the row
- **Right-click a tab** for its host's menu, the same one its row in the tree has
- **Two tabs of one host are numbered** in the tab row — `web #1`, `web #2` — in the order they
  stand; closing one renumbers the rest, and a lone tab carries no number
- **The window opens where it was left**, at the size it was and maximised if it was; one left on
  a display that is no longer attached opens in the middle of the main one
- Hosts are **sorted by hand**: drag one onto the upper or lower edge of another to drop it into
  that gap, in its group or into a different one, and the order is kept between launches
- **Connect several times…** in the same right-click menu opens one host in as many windows as
  you ask for, under whichever saved account you pick, as separate tabs, tiled into one tab, or
  in a workspace of their own. Each is a connection of its own and is numbered so they can be
  told apart; twenty at once is the limit, since every one of them is a real login on the far end
- **Host palette** (`⌘P`) searching saved sessions and inventories together; tick several hosts
  in the tree with `⌘`/`⇧` click and open them as tabs or tiled in one
- **Appearance profiles**: font, size, colour theme, cursor and scrollback are set globally in
  Settings, and a group, an inventory repository or a single host can override them — each
  control says what it would inherit and from where, and inheritance can be switched off per
  host or group, independently of the credential inheritance. A host's theme recolours its own
  terminal, not the app
- **The PuTTY colour schemes** — the 51 of putty.org.ru/themes, from the iTerm2-Color-Schemes
  collection (MIT) — in a group of their own in the theme picker. Unlike ours, which keep the
  sixteen ANSI colours fixed so full-screen programs stay legible, these bring their own palettes
  as PuTTY does; text they would make too faint is still lifted to a readable contrast. A scheme
  that shares a name with one of ours is listed as "(PuTTY)". **Consolas** and **Lucida Console**
  are among the fonts, falling back to Menlo and Monaco where they are not installed
- Search (`⌘F`), zoom (`⌘+` / `⌘−` / `⌘0`, moving the host's own size when it has one),
  copy-on-select, right-click paste
- **`Ctrl` belongs to the shell, on every platform.** Every shortcut here is on `⌘` on a Mac and
  on `Ctrl+Shift` elsewhere — the convention Windows Terminal and MobaXterm follow — so `Ctrl+C`,
  `Ctrl+D`, `Ctrl+R`, `Ctrl+K`, `Ctrl+W`, `Ctrl+L` and `Ctrl+F` reach the far end and mean what readline
  says they mean. Until 0.10.2 that held on a Mac alone: elsewhere the shortcuts sat on plain
  `Ctrl` and took exactly those keys, so `Ctrl+D` split the pane instead of ending the session.
  Two exceptions, both deliberate: `Ctrl+1 … Ctrl+9` still jump between tabs, since no shell has
  ever wanted them, and splitting downwards is `Ctrl+Shift+E` rather than a shifted `D`, because
  `Shift` is part of the modifier there and cannot also choose the direction
- Colour-coded sessions, restored workspace and tab layout on launch, activity marks on
  background tabs and workspaces, and a green mark and a bold name on hosts that are open.
  Settings → Tree and tabs chooses how a coloured row is filled (fading from the edge, or
  even across it), whether it keeps the coloured stripe down its left edge, whether open hosts
  are named in bold, and the height of a row
- **The dialogs of a host, a group, a repository and a host's local settings** are laid out
  the same way: what is being edited named at the top of a list of pages, and the page beside
  it in titled cards. A host has General — everything a new host needs: name, group, protocol,
  address, port, collections, colour and tags — then Sign-in, and Terminal, Files and Tunnels for
  a shell or Desktop for a desktop; a page the protocol cannot honour is not offered. A group has
  General, SSH, Desktop, Appearance and Git. The list says which pages inherit from the group and
  how many tunnels there are, and a refused save turns to the page it is about
- **Settings** in one window with its pages listed down the side — General, Tree and tabs,
  Terminal, Files, then Accounts, Security and Backup, and About at the foot with the version and
  the update check. Each page is laid out in titled cards, yes-or-no settings are switches, and
  the host tree page shows three sample rows that take every change as it is made. **Reset
  section** on the Terminal and the Tree and tabs pages puts back that page's defaults and no
  other's
- **What's new** after an update: a plate above the window, once, opening the release notes of
  every version since the one last run (the latest five at most), in Russian when the interface
  is. Help reads the latest few again
- **Export and import** everything to one file to move machines or keep a backup; credentials
  are optional and re-encrypted under a password of their own
- Optional per-session logging to a local file

### Desktops

- **RDP sessions in a pane**, beside the terminals rather than in a separate window. A host is
  marked RDP in its own dialog and opens as a desktop; the login comes from the host or the
  group above it, like every other credential here, and a domain travels in the username as
  `DOMAIN\user`
- **A Desktop page on the host, the group and an inventory override**: the RD Gateway to
  reach the machine through, the resolution, whether the far end's sound plays here, and
  whether ⌘ is sent as Ctrl. It inherits along
  the same chain the login does, so a gateway shared by a floor of machines is stated once on
  the group and left blank on each host. Each field says what it would inherit and from where
- **The gateway is spoken to directly** — [MS-TSGU], implemented here: an HTTPS request to
  `/remoteDesktopGateway/`, an NTLMv2 sign-in carried in its headers, then a tunnel and a
  channel to the one machine being reached. Nothing native and no external client; the RDP
  exchange above it is unchanged and does not know it is in a tunnel
- **Both transports**, tried in that order. A current gateway upgrades the connection to a
  WebSocket and carries everything over it. An older one cannot, and gives no warning — the
  sign-in succeeds and the connection is then dropped with nothing said — so a failure there is
  not treated as final: the older transport follows, with a second connection, `RDG_OUT_DATA`
  carrying what the gateway says and `RDG_IN_DATA` carrying what the client says, one HTTP
  chunk per packet
- The sign-in binds to the connection it arrives over — `tls-server-end-point`, computed from
  the gateway's own certificate — because a gateway with Extended Protection turned on refuses
  an unbound sign-in with the same "access denied" it gives a wrong password
- Only **NTLM** is implemented. A gateway offering only Kerberos through SPNEGO says so plainly
  rather than failing as a refused password
- **Certificates are checked**, for the gateway and for the desktop host alike. One signed by an
  authority the machine already trusts is accepted silently and nothing is remembered about it,
  so a routine reissue changes nothing. Anything else asks once, with the fingerprint, and is
  remembered under Settings → Security → Desktop certificates; a certificate that later changes
  warns loudly rather than reconnecting. Refusing stops the session — it never falls back to
  connecting anyway
- The gateway takes the host's own login unless given one of its own, which is what
  "use my connection credentials" means in every other client. Its password is resolved in the
  main process and **never reaches the window** — unlike the host's own, which CredSSP forces
  into the renderer
- Resolution is either **fit**, where the desktop starts at the pane's size and the far end is
  asked to follow it on every resize, so every pixel stays its own, or **fixed**, where the desktop keeps a stated size and
  is scaled into the pane
- **The size is counted in the screen's pixels, not the pane's points.** A pane 1400 points
  wide is 2800 pixels on a Retina display, and which of the two the far end is asked for
  decides whether the picture is drawn pixel for pixel or magnified into place. The request is
  the screen's pixels divided by the magnification below, and capped by a **pixel budget** the
  host can set: past it the desktop is asked for a smaller size still rather than the one that
  was wanted. On a screen with one pixel per point — every ordinary monitor — the pane is the
  request whatever either is set to. Moving the window to a screen of another density
  re-negotiates the size, which a change of pane size alone would not
- **A desktop is drawn the size an ordinary monitor would give it.** Pixels and size are
  different questions: Windows lays out a 20-pixel menu the same way whether a pixel is a
  millimetre across or half of one, so a desktop asked for a Retina display's own pixels comes
  out sharp *and* half the size it should be. The far end could be told the density instead,
  and is not — its DPI is a setting of that machine, and a session someone else is logged on to
  would be resized under them. So the picture is **magnified here**: by default by the
  display's own density, which asks a Retina pane for exactly its points and draws every pixel
  as four. On an ordinary monitor that is a factor of 1 and nothing changes. A host, a group or
  an inventory override can pin the percentage instead — 100% asks for every pixel the screen
  has and is as sharp as the display gets, at the size that made this setting necessary
- **Both of those are one control**, because they are one decision. Stretching the picture here
  and asking the far end to lay itself out larger are two answers to the same question, and
  they were a checkbox that greyed out a percentage — a shape that invites setting the
  percentage, ticking the box, and wondering why nothing happened. The list offers asking the
  far end, stretching here by this display's density or by a stated percentage, and not
  adjusting at all. Underneath they remain two settings: they inherit separately, and only one
  of them is anything the far end is ever told
- **Or the session can be told the density**, per host and off by default. Then the far end
  lays its own interface out larger and the picture is not stretched at all — the same size at
  full sharpness, which is what a native client does and the only way to get it. What is sent
  is the factor actually asked for rather than the display's, so the pixel budget decides
  sharpness and never size. Off by default because it is still the far end being asked to lay
  itself out differently: DPI is agreed per connection rather than written into the machine,
  and only a session of this app's own is ever told — a joined session belongs to whoever is
  logged on to it and is never resized at all. Windows 8.1 and Server 2012 R2 and later act on
  it ([MS-RDPEDISP]); anything older ignores it and the magnification above is what is left
- **Full screen gives the whole display to the desktop.** The pane toolbar leaves entirely
  there — not a strip of it stays, and while it is away it cannot take a click either. The far
  side keeps its own tab strip, menu bar and window buttons along that same top edge, and a
  toolbar over the picture is a toolbar over the very thing being reached for. It does not come
  back on a gesture either: every button on it carries a tooltip, a tooltip is a window of the
  operating system drawn above everything on the screen, and one shown as the strip slid away
  under a pointer that had not moved did not reliably come down with it — it stayed at the top
  of the display, over whatever was switched to next, taking every click inside it. So the size
  asked for is the display's own rather than the display less a toolbar — which matters beyond
  the room it frees, since a size no monitor has is the one that cannot land pixel for pixel.
  F11 enters and leaves, and holding Escape leaves; while there, Alt+Tab reaches the far side.
  In its place is a **small bar in the middle of the top edge**, after the one a Remote Desktop
  client keeps there: the session's name, **minimise**, **leave full screen** and **close**. It
  drags along the edge out of the way of whatever is under it, and dropped on **another
  display** the window moves there and goes full screen again; a window minimised from it comes
  back full screen too. Its **pin** keeps it on screen, or lets it slide away until the pointer
  is pushed against the top edge above it. It lies over the picture rather than taking a strip
  of it, and its labels are drawn by the page — none of them is a system tooltip that could be
  left behind.
  On a Mac that is **⌘Tab**, as well as `⌥Tab`: macOS answers `⌘Tab` below the level any
  application can reach, so for a full-screen desktop in front the app asks the window server to
  let `⌘Tab` and `⌘⇧Tab` through — those two and nothing else, so the screenshot keys, fn and
  Spotlight stay with macOS, and no Accessibility permission is needed. Held `⌘` is then Alt
  held over there, Shift walks back, and letting go picks the window. Leaving full screen,
  clicking outside the desktop or swiping to another space with three fingers gives `⌘Tab` back;
  and should the app ever end without doing so, its next start does
- **Full screen hands the whole keyboard to the session.** Every shortcut this application owns
  stands down while a desktop is full screen — `⌘W`/`Ctrl+W`, the tab and workspace numbers, the
  snippet and host palettes, the vault lock, the zoom keys, and on a Mac the menu accelerators
  that never reached the window at all, `⌘W` for Close Window among them. A key aimed at the far
  machine landing on this one is the whole failure being avoided, and an exception list is how
  that comes back, so there is none: the two ways out are F11 and holding Escape, neither of
  which passes through the shortcut handling. In a window rather than full screen nothing
  changes — the app's shortcuts still fire, so the tabs stay reachable from the keyboard
- **Send ⌘ as Ctrl**, per host and off by default. Copy and paste then land where they do on
  Windows. ⌘Q and ⌘Tab still belong to macOS unless the session is full screen, where ⌘Q is
  forwarded like anything else and ⌘Tab is the far side's Alt+Tab whichever way this is set
- **Typed in the Mac's layout**, per host and on by default on a Mac: letters go over as the
  characters typed here, so switching the layout on the Mac — fn, Ctrl+Space — is all it takes,
  and the far side's own layout does not matter. Shortcuts, arrows, Space and the keypad still go
  as keys, so Ctrl+C is Ctrl+C in any layout; turn it off for a game or a console that listens
  for keys
- **The far side's layout follows the Mac's.** A session starts in the layout the Mac has
  selected, and each change of language under a focused desktop — or one found on coming back to
  it — presses Alt+Shift over there, so the taskbar says the same language as the menu bar. It
  waits for a pause in the typing to do it: Windows loses letters that arrive while it is
  changing language under a program, and the letters never needed its layout anyway. RDP
  has no message for a changed layout, so this is a remembered toggle rather than a known state:
  exact with two languages each side, and put right with ⌥⇧ over there if the language is changed
  there by hand
- **The language letters go in is on screen.** The desktop's toolbar, and the bar over a
  full-screen desktop, carry a mark — `RU`, `EN` — for the language typed letters go in, which is
  the Mac's; the same shows large over the desktop for a moment on fn and on coming back to it.
  In full screen the menu bar is hidden and the far taskbar, the one indicator left, is a guess:
  this one is not. If the taskbar shows the other language, a click on the mark presses Alt+Shift
  over there and the two agree again. Hidden when keys go as keys, where Windows' layout decides
- **On a Windows or Linux client, keys go as keys, as mstsc sends them.** The keyboard there is
  a Windows one already, so the far layout decides the letters and its taskbar says what is
  typed. Alt+Shift, Ctrl+Shift or whatever the far side uses to change language reaches it as
  pressed — in full screen too, where this machine never sees Alt — and the far side switches
  itself. A session starts in the layout this machine has at connect. No language mark there,
  and the "Typed in the Mac's layout" setting does not apply
- **The picture comes from a real RDP client, in a process of its own.** It is
  [FreeRDP](https://github.com/FreeRDP/FreeRDP) 3.31, built from source and shipped inside the
  application as a small program called `td-rdp`: it connects, decodes, and writes the
  rectangles that changed down a pipe as plain RGBA, which the pane puts straight onto a canvas.
  Nothing is re-encoded on the way, and there is no colour conversion anywhere — the bytes the
  decoder produced are the bytes `ImageData` takes
- **Which is what makes a desktop sharp and quick.** The whole graphics pipeline is negotiated:
  H.264 in both AVC420 and AVC444, progressive RemoteFX under that, and RemoteFX below it. The
  WebAssembly client this replaced had none of it — not disabled, absent — so a host that could
  have sent video sent run-length-encoded bitmaps instead, which on a 27" screen is what
  "blurry and slow" meant. See `docs/history/PLAN-freerdp.md` for the evidence and the decision
- **A separate process, deliberately.** A fault in a decoder ends one pane rather than the
  window, nothing is tied to Electron's ABI, and the client signs in where it runs — so a
  stored password now goes from the vault straight down a pipe and never enters the renderer at
  all. The client before it authenticated inside the window, which forced the one exception
  this app made to that rule. That exception is gone
- **Sound**, played by the client itself through the platform's own audio, and switchable per
  host or group. It travels on its own channel, so it costs this side nothing and the link
  something — worth turning off where the line should be spent on the picture
- **This computer's disks**, offered to the far end as mRemoteNG's "Disks" and mstsc's "Local
  resources → Drives" do, per host or group and off by default. Every volume shows under This PC
  over there as "*name* on *this computer*" — on a Mac the system disk and whatever is plugged in,
  appearing and going while the session runs. It hands over every file you can read to anything
  running there, which is why it is never on unless asked for. macOS may ask once whether
  TerminalDeck may reach Documents, Desktop or a removable disk when the far side first opens them
- **Console mode** — the administrative session, `mstsc /admin` (`/console` before Windows
  Server 2008). On a Session Host it takes no client access licence, so it still lets somebody
  in once licensing has run out, and no Connection Broker redirects it to another server.
  Right-click a Windows host and choose **Connect in console mode** to open it once, the way
  mRemoteNG's *Connect to console session* does — the pane keeps it across reconnects and the
  host is not changed. To make it the default, tick it under Desktop for a host or a group
- **`Alt+Home` sends the Windows key**, which this machine would otherwise keep for itself, and
  **Sign out of Windows sessions** in a workspace's menu signs every desktop in it out of Windows
  before closing them — asking first, and again for any that did not confirm
- Panels that ride on an SSH connection — the file browser, port forwarding, monitoring,
  broadcast — are hidden for a desktop rather than greyed out, since none of them is coming
- **A connection that fails says why.** FreeRDP's own summary names the step and only the step
  — "the connection failed at negotiating security settings" covers a host that refused every
  security level offered and a connection that broke before the answer came back — so the pane
  also shows whatever the client last complained about and the numeric error code. That makes a
  screenshot of a failed pane worth as much as the log would have been
- When more is needed, set `TERMINALDECK_RDP_TRACE=1`. The desktop client then runs at FreeRDP's
  `DEBUG`, which is what names the codecs and channels it agreed on with the host, and every line
  it writes is printed to the terminal running the app. Nothing is held in memory: the last
  client taught that lesson expensively — several lines per frame into a console that kept every
  one of them, four gigabytes and an out-of-memory crash inside forty seconds — and keeping
  nothing is what makes the level safe to raise. The client's own output cannot reach the pipe
  that carries the picture even in principle: it takes the real standard output for itself at
  startup and points descriptor 1 at the log, so a stray `printf` anywhere in FreeRDP or the
  libraries under it lands where it belongs rather than desynchronising a frame

### Files and networking

- **SCP/Shell as another user (Linux servers):** in the host's dialog, on its **Files** page under
  **File access**, select **SCP / Shell** and set **Shell launch command** to
  `sudo -n -i -u postgres` (replace `postgres` with the intended account).
  Reconnect for the change to apply. A **group** carries the same setting on its SSH
  page, inherited by every host inside, which can in turn choose **Inherit** or a method
  of its own. Git inventory hosts support the same setting
  in their local overrides; repositories cannot supply this command. The file
  panel displays the configured command, while the terminal keeps its own login.
  Directory operations and SCP transfers run through that command on separate SSH
  channels, including uploads from the external editor and host-to-host copies.
  The server needs `scp`, GNU coreutils (including `stat`, `realpath`, `base64`),
  GNU `find`, and permission to run the command without an interactive password or
  a TTY. An authorization failure is reported; it never falls back to the SSH user.
  Commands are launched afresh for each operation, so shell state is not shared
  with the terminal. Owner and group are shown by name, as over SFTP, and by number
  only where the server has no name for them. Select **SFTP** to return to the default
  file access mode.

- SFTP browser: multi-select, context menu, rename, delete, mkdir, whole-directory transfers,
  Finder drag-and-drop upload, transfer progress, and auto-refresh
- **Sorting** by any column — click a heading, click again to reverse. Size and date start at the
  largest and newest; folders stay on top. The order is remembered
- **Finding files**: the box under the path narrows the folder as you type (`*` and `?` work as
  in a shell). `⏎` searches every folder below it as well — one `find` on the server over
  SCP/Shell, a walk through the folders over SFTP — and lists what it found with the path it was
  found at, up to 500 results. Right-click a result for **Show in its folder**
- **Double-click a file to open it in your editor**; saves go back to the server. A file over
  50 MB asks first. Downloading stays in the context menu
- **Host-to-host copying**: drag files or folders from one open SFTP panel onto another and they
  are streamed across, source socket to destination socket. The two servers need no route to
  each other, and nothing is staged on your disk on the way. Drop onto a folder row to land
  inside it rather than in the directory being listed
- Columns for size, modification time, **permissions** — `rwxr-xr-x`, setuid, setgid and the
  sticky bit included — owner and group. Name, mode and owner share one colour per kind: blue
  directories, cyan symlinks, red executables, so what a file is and what made it so sit side
  by side
- **Everything is draggable**: the panel by its left edge, the tree by its divider, and each
  column by its header. Widths are remembered. Ask for more width than there is and the
  listing scrolls sideways rather than dropping a column on you
- A **folder tree** beside the listing, filled in a level at a time as folders are opened. It
  reveals wherever the listing went, whether you clicked, typed a path, or the terminal `cd`-ed
- An **editable path box** with breadcrumbs: type or paste a path and press `⏎`. `~` and `..`
  are resolved by the server rather than guessed at, so they land where the shell would, and a
  path pointing at a file opens its folder with the file selected
- **Remote monitoring**: a strip under the pane with processor load and a short history of it,
  memory in use, network throughput, uptime, the logged-in user, and how full each mounted disk
  is, with a warning colour past 75% and an alarm past 90%. It polls on its own channel, so
  nothing is typed into your shell, and only while the strip is open. **Settings → Terminal →
  Show the monitor under every SSH session** opens it in every terminal at once; its button then
  closes it for that pane alone
- **Follow the terminal**, optionally: the `⇉` button in the path bar makes the panel track the
  shell's `cd`, and switches it back off, on the live connection — no dialog, no reconnect. It
  watches for the `OSC 7` sequence a shell prints on each prompt and types a one-line setup into
  the shell so hosts that aren't configured for it report it too — the echo of that line is taken
  back out of the stream, so it never reaches the screen, and in bash the line deletes itself from
  the shell's history, and looks again at the first prompt for a host that files commands only
  after they have run, so it never turns up in `history` either. Zsh skips it only with
  `HIST_IGNORE_SPACE` set, as oh-my-zsh does. On-connect commands wait for the line, so it
  reaches the shell you logged in to rather than `mc` or whatever the commands start; one that
  hands over to another shell, as `sudo -i` does, gets the line again at that shell's first
  prompt, and a program that holds the terminal gets nothing. Off by default, since it lets the
  remote host move the file browser. The host or group setting decides only how a new connection
  starts
- **Overwrite confirmation, in both directions.** A transfer is planned before a byte moves, and
  anything it would replace is listed with the size and date on each side. Every clash starts on
  *Skip*, a folder standing where a file must go is refused rather than replaced, and no answer
  is remembered — each transfer asks afresh
- **Diff before you replace**: any clashing text file can be compared line by line without
  leaving the dialog, and any remote file can be compared against a local one from its context
  menu. Binary files and anything past 2 MB say so instead of being read across the wire, and a
  CRLF-only difference is reported as such rather than as a rewritten file
- **Edit remote files locally** — “Edit locally” in the file context menu opens it in the editor
  of your choice (Settings → Files) and uploads on every save
- Jump host / ProxyJump chaining, for saved sessions and inventory hosts alike
- Port forwarding — local, remote, and dynamic (SOCKS5) — auto-started per session with a
  runtime control panel

### Language

- **English or Russian**, switched in Settings and applied without a restart. The English text
  is what the translation is keyed by, so anything not yet translated appears in English rather
  than as a placeholder — and a test fails if a phrase is asked for that the book does not have,
  so the gap is always the screens nobody has been through yet rather than a line someone missed.
  **990 phrases** so far: Settings including its security and backup pages, the shortcut list, the
  session tree, the tab strip, the pane toolbar, the first-run and unlock screens, and the host,
  group and inventory-override dialogs. What that test checks is that every phrase *asked for* has
  an entry, not that every line of text asks — a paragraph written straight into the markup is
  invisible to it. One string is knowingly outside the book: the `View` menu, built in the main
  process where the renderer's phrase book does not reach; every other entry in that menu is an
  Electron role, which the operating system translates itself. What is deliberately left in
  English is the crash screen, which must not depend on the store it is reporting the failure of,
  and the status lines the app writes into the terminal

Press `⌘/` in the app for the full list of shortcuts and gestures. Help is laid out as Settings
is: subjects down the side in four groups, the long ones cut into headed parts, a first page that
gathers every shortcut from all of them, and a search box that looks through every page in the
language the interface is in.

## Status

Feature work is ahead of testing: the app is used daily against a couple of hosts, but several
paths have only ever been exercised by unit tests or by hand on a local stand-in.

**Written but not yet proven in real use**

- **The FreeRDP client itself.** It replaced the WebAssembly one on the strength of a
  side-by-side comparison against one host over one link, which is what the picture is for —
  and everything below the picture is new: input, the resize channel, the certificate question,
  the gateway. Built and proven on macOS. Windows builds in CI and ships complete — client,
  FreeRDP, OpenSSL, the codecs and the Visual C++ runtime — but no desktop pane has been opened
  on it yet: the build is proven, the session is not. Linux has no client build, so a desktop
  pane there says the client is missing rather than opening
- **The RD Gateway.** One real gateway, one account, one machine behind it: a desktop opens and
  works. That is one deployment and not a claim about gateways in general — the settings that
  decide whether a sign-in is accepted live on the server, and this one's are not every one's.
  When a session will not start, `TERMINALDECK_RDP_TRACE=1` reports each step it took
- **Host-to-host copying.** The planner is unit-tested, but the transfer itself — two SFTP
  channels piped together — has never run against two real servers, only been reasoned about
- Jump host / ProxyJump **for an inventory host**. A saved host through a saved bastion has now
  been run against a real pair — a Windows workstation with no route to the far machine at all,
  reaching it through a Linux jump host and signing in there with a key. What that run also
  showed is worth writing down: the two machines authenticate separately, and the far one is
  offered whatever this application holds for *it* — passing through a bastion is a tunnel, not
  a session, exactly as `ssh -J` behaves
- Inventory sync from a *remote* repository — only a local `file://` clone has been run, so
  authentication through SSH keys and credential helpers is untested
- keyboard-interactive (2FA) authentication
- Port forwarding of every kind
- Per-session logging to file
- The Windows and Linux packages. CI produces all three on every tag; nobody has installed
  either of those two

**Deliberately not doing**

- Telnet and serial. Telnet is plaintext and only useful for legacy network gear; serial would
  pull in a native module and complicate every build. RDP *was* on this list — "a graphical
  client, not a terminal, and not doable well as a side feature" — and came off it on the
  strength of a WebAssembly client that needed nothing native. That turned out to be the wrong
  trade: the client that asked nothing of the build also had no graphics pipeline, and the
  picture was the thing being paid for. There is now a compiled client, built per platform and
  shipped in the application. See **Desktops** above.
- **Clipboard formats other than text and files.** Text and files (including folders) cross
  both ways when **Share the clipboard** is enabled. Files copied out of RDP are downloaded
  to a private temporary directory first; wait for **Files ready to paste** before pasting in
  Finder or Explorer. A newer copy cancels an unfinished download. Each incoming batch is
  limited to 10,000 entries and 20 GB; links and unsafe names are refused. Temporary copies
  are removed when TerminalDeck quits, so paste files you need before closing the app.
  Images, HTML formatting and RTF are not transferred; HTML pages can still supply plain text.
- **Joining a session somebody else is already working in.** It was offered until 0.13.2 and has
  been removed. The mechanism goes over RPC and SMB rather than RDP, so no client this app can
  embed speaks it: the picture came from `mstsc` in a window of its own, which this app could
  position but never draw. It kept its own size rather than the pane's, could not be reached by
  Alt+Tab even full screen, and needed the session list read over RPC as whoever started the
  application — so nearly every feature of a desktop pane had an exception written for it. Doing
  it properly means implementing Remote Desktop Services shadowing from scratch, which is not
  planned. See [the channel notes](docs/ironrdp-channel-gap.md) for what that would take.
- PuTTY session import — Windows-only value, deferred since the MVP.
- Code signing and notarization. Configured and documented below, but no certificate is in use.
  On macOS that also rules out updating in place, so the application now says as much instead of
  offering one: an ad-hoc signed build shows the new version and a button to the downloads page.

## Development

Node 22.12 or newer — Electron 43, Vite 7 and electron-vite 5 all refuse to run on less.

```bash
npm install
npm run dev
```

Keep the project's `.npmrc` when installing: it disables automatic peer resolution
so the unused Squirrel.Windows packager and its obsolete 7-Zip binaries stay out
of the lock file. Required peers are declared explicitly in `package.json`; npm
does not validate peer compatibility in this mode. `npm run verify:security`
checks the lock file and installed packages for the components from the security
report. Release checks also inspect application resources and ASAR archives.

This opens the app with hot reload. The first `npm run dev` also downloads the Electron binary —
`npm install` no longer does, since Electron 42 dropped its `postinstall` script — so expect that
one to take a couple of minutes. On first launch you'll be asked to create a master password for
the local credential vault (stored in the OS user-data directory, never sent anywhere).

Syncing an inventory needs `git` on `PATH`; the Inventory section says so, once it holds a repository, if it is missing.

Both side panels are dragged by their inner edge and remember their width in the window
they were set in.

### Building the desktop client

Desktop panes need `td-rdp`, which is compiled rather than downloaded. It is not built by
`npm install` and not needed for anything else, so a checkout used only for SSH can skip this
entirely — a desktop pane will simply say the client is missing.

On macOS:

```bash
brew install cmake ninja pkg-config openssl@3 openh264 opus sdl2 sdl2_ttf sdl2_image
npm run build:freerdp:mac
```

That fetches FreeRDP 3.33.1, builds it and the shim into
`resources/freerdp/build/macos-<arch>/`, and keeps the whole log beside it. It takes a few
minutes and prints the failing lines itself if it does not finish. Changing a line of the shim
afterwards does not need any of that again:

```bash
npm run build:freerdp:shim
```

`npm run build:mac` runs `build:freerdp:bundle` first, which copies every library the build
actually uses in beside it, rewrites the absolute Homebrew paths to `@rpath`, and re-signs what
it touched — an unsigned Mach-O with a stale signature is refused outright on Apple Silicon, and
the symptom is a build that works only on the machine that made it.

On Windows, with Visual Studio and its C++ workload — 2017 or newer, whichever is installed —
plus Git on the path. CMake on the path is used if there is one; otherwise the copy the C++
workload installs is found by itself, so Build Tools alone is enough:

```
npm run build:freerdp:win
```

The libraries come from vcpkg rather than Homebrew — OpenSSL, openh264, opus and zlib. Point
`VCPKG_ROOT` at an existing one, or the script fetches its own into `resources/freerdp/vcpkg/`,
which costs a long first run and nothing afterwards. `-ShimOnly`, exposed as
`npm run build:freerdp:win:shim`, rebuilds only `td-rdp.exe`. The SDL client is deliberately not
built there: on macOS it is what proves the build by hand, and on Windows it would drag SDL2 and
two more packages through vcpkg for a program that is never shipped.

`npm run build:win` runs `build:freerdp:win:bundle` first, which copies the DLLs in beside
`td-rdp.exe` — Windows looks for them there, so there is no rpath to rewrite and no signature to
repair. It refuses to continue if the client has not been built, because a release without it
has a desktop pane that cannot open and the failure would reach whoever installed it rather than
whoever built it.

**The Windows script runs in CI on every tag**, and reaching that took its own five failures,
much like the five the macOS one took: em-dashes that PowerShell 5.1 reads as Windows-1252
until the file carries a UTF-8 BOM; CMake defaulting to the MinGW gcc that happens to sit on a
runner's `PATH`; a generator written down as `Visual Studio 17 2022` on an image that had moved
to Visual Studio 18, where CMake answers that it can find no Visual Studio at all; and a Visual
C++ runtime taken from the redistributable of a toolset older than the compiler doing the work.

The last two share a lesson, and it is written into the script: **it names no version.** vswhere
says which Visual Studio is installed, CMake's own list of generators supplies the matching
name, and the runtime comes from the newest redistributable rather than a folder named after a
year. A Visual Studio newer than the CMake beside it now says exactly that, instead of claiming
no Visual Studio exists.

Linux is not written yet.

## Type-checking and tests

```bash
npm run typecheck
npm test
```

Tests cover the parts where a silent failure costs most: vault crypto, the `~/.ssh/config` and
Ansible inventory parsers, the credential and appearance inheritance chains, the pane tree, the
workspace selectors with the migration of layouts saved before workspaces existed, remote path
handling, the transfer conflict planner, and the diff engine. Also the readers that parse what a
host sends back — the `/proc` monitoring probe, `OSC 7` directory reports and the suppression of
their echo, permission bits — and the hand-sorting order, since all of these fail by quietly
producing a plausible wrong answer rather than by throwing.

Three of them cover what would lose data rather than merely misbehave, against a temporary
directory with no Electron and no host involved: rotating the master password carries every secret
across and a wrong one changes nothing; an export survives being imported on a machine whose vault
has a different master password, and each way of refusing a bad import leaves the existing stores
untouched; and a transfer writes what the conflict dialog allowed, skips what it did not, and — on
a host-to-host copy the source refuses to open — never creates the file on the far end.

Both commands also run on GitHub for every push and pull request
(`.github/workflows/ci.yml`), and again before a release is built, so a failure shows up next to
the commit that caused it rather than at tagging time. Much of what the tests cover — the Windows
session, gateway and NTLM code in particular — never executes on a Mac, which is where the app is
usually developed, so running them by hand is easy to skip and expensive to have skipped.

## Linting and formatting

```bash
npm run lint            # eslint, flat config in eslint.config.mjs
npm run format          # prettier --write
npm run format:check    # what it would change, without changing it
```

The rule set is small and was chosen from what the source already assumed: the fourteen
`eslint-disable` comments written here before any linter existed name `react-hooks/exhaustive-deps`
and `no-console`, so those are the rules that run, plus unused variables and the hook-order check.
The first run found three errors and one real stale-closure bug, and reported three of the eleven
`exhaustive-deps` suppressions as suppressing nothing at all. The eight that survived were then
read one by one and each given a sentence saying why it is there, so `exhaustive-deps` is now an
error — as is a suppression that has stopped suppressing anything, which is how those three came to
sit unnoticed.

Prettier is configured to the style the code was already written in — single quotes, no semicolons,
100 columns, no trailing commas — so a format pass should be close to a no-op. Markdown is left
alone deliberately; the prose here is wrapped by hand.

`npm run lint` and `format:check` both run in CI, along with the type-check, the tests and the
release contract. `format:check` was held back at first — the tree had not been through Prettier
once, and a check that starts out red teaches everyone to ignore it — so the pass was made in a
commit of its own, and the check went in behind it.

## Building installers

### From a clone to an installer

Two commands per platform. The desktop client is compiled rather than downloaded, and packaging
builds it when it is not there — once, saying first that it is about to take half an hour.

**macOS** — produces a `.dmg` and a `.zip` for Apple Silicon:

```bash
brew install cmake ninja pkg-config openssl@3 openh264 opus
npm install
npm run build:mac
```

The first run builds FreeRDP, which takes about half an hour and says so before it starts. It
happens once: what it produces stays in `resources/freerdp/build/` and every later packaging run
reuses it.

Two extra packages — `sdl2 sdl2_ttf sdl2_image` — build the SDL client alongside it, which is
worth having when something is wrong and it is not clear which side is at fault: it reaches a
real host with the same code and no application around it. Packaging never includes it, so it is
`npm run build:freerdp:mac` on its own that wants them.

**Windows** — produces an NSIS installer, a portable `.exe` and a per-machine MSI installer for
x64. Needs Visual Studio with the C++ workload — 2017 or newer, whichever is installed — plus Git
on `PATH`. CMake on `PATH` is used if there is one, otherwise the copy the C++ workload installs:

```
npm install
npm run build:win
```

For unattended deployment, run `msiexec /i TerminalDeck-Setup-<version>-x64.msi /qn` with
administrator privileges. Deploy a newer MSI to update those installations. The app can still
check for releases and open the downloads page.

The libraries come from vcpkg rather than Homebrew. Set `VCPKG_ROOT` to an existing one, or the
script fetches its own into `resources/freerdp/vcpkg/`.

The Visual C++ runtime is copied in beside the desktop client, from the redistributable that
ships with Visual Studio. Without it the portable build starts on a machine that has never had
Visual Studio and cannot open a desktop pane — which is the machine a portable build exists for.

The one taken is the newest installed, which is the one matching the compiler that did the work.
A runtime older than its own toolset is the single direction that is not allowed to work, and it
fails on a machine with no Visual Studio — again, the only machine this exists for.

**Linux** — produces an AppImage and a `.deb`:

```bash
npm install
npm run build:linux
```

No desktop client is built there yet, so a desktop pane on Linux says the client is missing
rather than opening. Everything else works.

### Afterwards

```bash
npm run build:mac:dir   # unpacked .app only — quicker, for checking a change
npm run build:freerdp:shim        # rebuild only the client's own C, in seconds
npm run build:freerdp:win:shim    # the same on Windows
```

Add `-- --publish always` to any of the packaging commands to upload the artifacts to a GitHub
release.

macOS packages Apple Silicon only and Windows x64 only, because the desktop client is built by
the machine that packages it. Building for the other architecture means running the whole
sequence on a machine of that architecture.

**Each platform builds on itself**, and now each architecture too. electron-builder can only
produce a package for the platform it runs on here, because native dependencies (`cpu-features`,
pulled in by ssh2) are rebuilt against the target — running `build:win` on a Mac fails on that
step. The desktop client adds the second half of that rule: it is compiled by the machine doing
the packaging, so the package carries that machine's architecture. Cross-building is possible
with Docker or wine, but the supported route in this repository is CI: pushing a `v*` tag builds
all three on their own runners (see Releasing below), which is also how the published releases
are made.

To try a local macOS build before it is signed, macOS will refuse to launch it until it carries
at least an ad-hoc signature:

```bash
npm run build:mac:dir
xattr -cr dist/mac-arm64/TerminalDeck.app
codesign --force --deep --sign - dist/mac-arm64/TerminalDeck.app
open dist/mac-arm64/TerminalDeck.app
```

## Releasing

Pushing a `v*` tag runs `.github/workflows/release.yml`, which builds macOS, Windows and Linux
artifacts and drafts a GitHub release from them. It is a **draft**: electron-builder leaves it
unpublished, and the in-app updater ignores drafts, so nothing is offered to anybody until
somebody looks at what was built and presses Publish.

Each runner compiles the desktop client for itself before packaging — that is the slow part,
half an hour the first time. It is cached on the FreeRDP version and on that platform's own
build recipe, so editing the Windows script no longer throws away the macOS cache. vcpkg's
packages are cached separately and more loosely: what they hold does not depend on how FreeRDP
is built afterwards, so they survive a change of recipe that the build itself must not. The shim
is rebuilt every time regardless, because it is seconds and it is ours.

macOS ships Apple Silicon only and Windows x64 only, because the client is built by the runner
that packages it and those are the architectures the runners are. Adding the other two means a
second job apiece, each building its own client.

**The tag is what ships, not the version in `package.json`.** Editing the version by hand
changes what the app reports about itself and nothing else: no build runs, no release appears,
and nobody is offered the update. Versions 0.1.10 through 0.3.2 were bumped this way and never
published, which is why the newest release on GitHub is far behind the source.

**Write the release notes twice before tagging.** The app shows its own changelog after an
update — `CHANGELOG.md`, and `CHANGELOG.ru.md` when the interface is in Russian — built into it at
build time. A version missing from the Russian file is shown in English; one missing from both
is not shown at all.

`npm version` does both halves at once and is the only route that cannot drift:

```bash
npm version minor    # or patch / major — bumps package.json, commits, and tags
git push --follow-tags
```

It refuses to run on a dirty working tree, so commit first. If a version has already been set
by hand, tag that same version rather than bumping past it:

```bash
git tag "v$(node -p "require('./package.json').version")"
git push --follow-tags
```

The workflow checks the tag against `package.json` before building and fails on a mismatch, then
type-checks and runs the tests before anything is packaged.

### The release contract

`npm run verify:release` states what has to be true of a release and checks it, because none of it
is something a compiler or a test can see — it is a set of agreements between files. Every rule was
written after the release it would have caught:

- the version agrees across `package.json` and both places `package-lock.json` states it, and with
  the tag when one is given;
- `CHANGELOG.md` has a section for that version, since the release notes are cut from it;
- `electron-builder.yml` keeps the ad-hoc signing hook and artifact names that carry the version and
  contain no spaces — a space becomes a dot when GitHub stores the file, and the update metadata
  goes on asking for the hyphenated name, which is a silent 404 for every Windows update;
- the release workflow still packages with `--publish never` and creates the release in exactly one
  job — publishing from each build job drafted one release per publisher, with the artifacts split
  between them.

Two more modes run where the answer only exists during a release, and both are wired into
[release.yml](.github/workflows/release.yml):

```bash
node scripts/verify-release.cjs --app dist/mac-arm64/TerminalDeck.app   # on the macOS runner
node scripts/verify-release.cjs --version 1.2.3 --release-dir packages  # before the draft is made
```

The first refuses a bundle with no signature at all — macOS calls that a damaged download — and
demands a Developer ID rather than an ad-hoc signature once `CSC_LINK` is configured. The second
refuses to publish unless every kind of artifact is present exactly once and every file the update
metadata names is actually in the release under that name.

The first release this contract guarded is also the one it broke, and the lesson is written into
the verifier. Every rule above is a regular expression, several of them anchored on `\n`, and a
Windows checkout of a repository with no `.gitattributes` has `\r\n` — so the Windows build job
failed at `electron-builder.yml has no nsis section` against a file whose `nsis` section is plainly
there, twenty minutes in, with the other two platforms already green and the release job skipped.
Line endings are now normalised in the one function that reads a file, rather than in each rule,
so no rule added later can acquire the same fault.

The idea, and the shape of the verifier, are borrowed from KubeDeck's `release-contract.json`.
Record what changed in [CHANGELOG.md](CHANGELOG.md) as part of the release commit.

## Installing a release on macOS

The macOS build is signed **ad-hoc**, which is what a build with no certificate can do for itself:
it makes the application runnable, and nothing more. On the first launch macOS says the developer
cannot be verified — open **System Settings → Privacy & Security**, where the blocked application
is named, and press **Open Anyway**. From then on it opens normally.

Without even that ad-hoc signature — which is how every build before 0.9.0 shipped — macOS reports
the download as *"TerminalDeck is damaged and can't be opened"* and offers to move it to the Trash.
Nothing is damaged: on Apple Silicon the kernel refuses to run an executable that carries no
signature at all, and that is the message it produces. An older DMG can be opened after:

```bash
xattr -dr com.apple.quarantine /Applications/TerminalDeck.app && codesign --force --deep --sign - /Applications/TerminalDeck.app
```

The real answer to both is a Developer ID certificate and notarization, below — which is also what
macOS auto-update needs.

**Updating an ad-hoc build is a download, not a button.** Squirrel.Mac replaces the running
application only when the new bundle's signature satisfies the old one's designated requirement,
and an ad-hoc signature is its own hash and nothing else, so no later build can ever satisfy it —
whatever the two versions are. The application knows: the signing hook leaves an `adhoc-signed`
marker inside the bundle, and a build carrying it reports the new version with a link to the
downloads instead of offering an install that would fetch the whole package and fail on the step
after. `npm run verify:release -- --app <bundle>` checks the marker against the signature both
ways, so a properly signed build cannot inherit the restriction either.

## Code signing and notarization

Unsigned builds run locally but are unpleasant to distribute: macOS Gatekeeper blocks them and
Windows SmartScreen warns about them. **Auto-update on macOS only works on a signed app** —
`electron-updater` verifies the signature before swapping the bundle, so an unsigned macOS build
will download an update and then refuse to apply it.

To sign, add these repository secrets (they are read by the release workflow; absent secrets simply
produce an unsigned build):

| Secret | Purpose |
| --- | --- |
| `CSC_LINK` | Base64 of the `.p12` certificate (Developer ID Application on macOS, code-signing cert on Windows) |
| `CSC_KEY_PASSWORD` | Password for that `.p12` |
| `APPLE_ID` | Apple ID used for notarization |
| `APPLE_APP_SPECIFIC_PASSWORD` | App-specific password for that Apple ID |
| `APPLE_TEAM_ID` | Apple Developer team ID |

A Developer ID certificate requires a paid Apple Developer account. Once the Apple secrets exist,
delete the `mac.notarize: false` line in [electron-builder.yml](electron-builder.yml). From
electron-builder 26 the Apple environment variables are what turn notarization on, and that line is
the one thing that overrides them — it is there so that a build with no secrets doesn't fail at the
notarization step.

Until those secrets exist, [resources/adhoc-sign.js](resources/adhoc-sign.js) signs the bundle
ad-hoc after packing — it does nothing at all once `CSC_LINK` is set, so a real signature is never
overwritten by a worthless one.

Entitlements live in [resources/entitlements.mac.plist](resources/entitlements.mac.plist) and are
required under the hardened runtime: Electron needs the JIT entitlements, and the app needs
network client/server access for SSH and for local port-forward listeners.

## Project layout

```
src/
  main/
    ssh/        Connection engine, SFTP, port forwarding, host keys, remote editing
    inventory/  git mirroring and the Ansible inventory parser
    vault/      Encrypted credential store
    store/      Saved sessions and snippets
    ipc/        Handlers exposed to the renderer
  preload/      contextBridge API exposed to the renderer as window.td
  renderer/     React UI (sidebar, tabs, split panes, terminal, SFTP browser, dialogs)
  shared/       Types, IPC channel names, and the credential and appearance inheritance rules
```

Where things are kept, all under the OS user-data directory:

| File | Holds |
| --- | --- |
| `vault.json` | Encrypted passwords and passphrases |
| `sessions.json` | Saved hosts and groups (no secrets) |
| `snippets.json` | Command library |
| `collections.json` | Saved sets of hosts (references only, no secrets) |
| `credentials.json` | Saved accounts — names and vault references, no secrets |
| `inventories.json` | Inventory sources and local overrides |
| `known_hosts.json` | Trusted host fingerprints |
| `inventory-repos/` | Read-only git mirrors |
| `logs/` | Session transcripts, when enabled |
