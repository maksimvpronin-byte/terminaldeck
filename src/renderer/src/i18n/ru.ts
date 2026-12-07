/**
 * The Russian interface.
 *
 * Keyed by the English text, which is what the components pass. A key with no
 * entry here falls through to the English, so this file can be filled in a
 * screen at a time without leaving machine names on any of them.
 */
export const ru: Record<string, string> = {
  'File copy cancelled': 'Копирование файлов отменено',
  'Files ready to paste': 'Файлы готовы к вставке',
  'File copy failed': 'Не удалось скопировать файлы',
  'Receiving clipboard files': 'Получение файлов из буфера',
  // Why a copy failed. The text arrives from the RDP client and the transfer
  // itself, so these are keyed by the English the one and the other produce.
  'Nothing is copied on this computer': 'На этом компьютере ничего не скопировано',
  'This build cannot read local files into the clipboard':
    'Эта сборка не умеет забирать локальные файлы в буфер обмена',
  'Windows would not accept the copied paths': 'Windows не принял пути скопированных файлов',
  'Cannot open the copied files on this computer':
    'Не удалось открыть скопированные файлы на этом компьютере',
  'This session cannot carry a file of 2 GB or more':
    'Эта сессия не перенесёт файл размером 2 ГБ и больше',
  'The server did not supply a file list': 'Сервер не прислал список файлов',
  'Invalid RDP file list': 'Список файлов от сервера испорчен',
  'Unterminated RDP file name': 'Имя файла от сервера не завершено',
  'Unsafe RDP file name': 'Небезопасное имя файла от сервера',
  'RDP links are not supported': 'Ссылки через буфер обмена не поддерживаются',
  'The server did not supply the file size': 'Сервер не сообщил размер файла',
  'Clipboard transfer exceeds 20 GB': 'Передача больше 20 ГБ',
  'Duplicate RDP file name': 'Сервер прислал два файла с одним именем',
  'A file is used as a directory': 'Сервер выдал файл за папку',
  'RDP file transfer timed out': 'Сервер перестал отвечать',
  'The RDP server refused or truncated the file transfer':
    'Сервер отказал в передаче файла или оборвал её',
  'The remote desktop refused to hand over the file; its policy may forbid copying files out':
    'Удалённый рабочий стол отказался отдать файл: возможно, его политика запрещает копировать файлы наружу',
  'Could not write the received file': 'Не удалось записать полученный файл',

  Collections: 'Наборы',
  Workspaces: 'Рабочие области',
  'Tabs and panes': 'Вкладки и панели',
  Terminal: 'Терминал',
  'Remote desktops': 'Удалённые рабочие столы',
  Appearance: 'Оформление',
  Sessions: 'Сессии',
  'Running commands everywhere': 'Команды сразу везде',
  'Files (SFTP)': 'Файлы (SFTP)',
  'Inventory from git': 'Инвентарь из git',
  'Your own sets of hosts, in the tree under the groups and the inventory':
    'Ваши собственные наборы хостов — в дереве под группами и инвентарём',
  'A named set that outlives the workspace you opened them in':
    'Именованный набор, который переживает рабочую область, где вы их открыли',
  'Tick hosts anywhere in the tree, then press Collect to save them as a set':
    'Отметьте хосты в любом месте дерева и нажмите «Собрать», чтобы сохранить набор',
  'Or right-click a workspace above and choose “Save as collection…”':
    'Или правый клик по рабочей области сверху и «Сохранить как набор…»',
  'Close the workspace freely — Open brings the whole set back':
    'Рабочую область можно спокойно закрывать — «Открыть» вернёт весь набор',
  'A host double-clicked under a set opens in that set’s workspace, or a new one':
    'Двойной клик по хосту в наборе открывает его в области этого набора или в новой',
  'Any other host stays out of a set’s workspace, in an ordinary one':
    'Любой другой хост в область набора не попадает — он открывается в обычной',
  'Saving under a name that already exists offers to add to it or replace it':
    'Сохранение под существующим именем предложит дополнить набор или заменить его',
  'Independent of groups: one host can sit in as many collections as you like':
    'Не связано с группами: хост может входить в сколько угодно наборов',
  'A collection carries a colour and a terminal theme for the hosts in it':
    'Набор несёт цвет и тему терминала для входящих в него хостов',
  'A host with settings of its own keeps them; otherwise the set overrules its group':
    'Хост со своими настройками сохраняет их; иначе набор перебивает группу',
  'Its look applies where you see it: under the set, or opened from it':
    'Оформление действует там, где вы его видите: под набором или открытым из него',
  'So one host in two sets looks different depending on which you came through':
    'Поэтому один хост в двух наборах выглядит по-разному — смотря откуда вы пришли',
  'Opened from the ordinary tree, no set applies and its groups decide':
    'Открытый из обычного дерева, он не относится ни к какому набору — решают группы',
  'Being in a collection changes no credentials; those still come from the group':
    'Членство в наборе не меняет учётных данных — они по-прежнему от группы',
  'A host deleted or gone from an inventory is listed as missing, not dropped':
    'Удалённый или исчезнувший из инвентаря хост помечается как отсутствующий, а не выбрасывается',
  'The top strip holds workspaces; each has its own row of tabs beneath it':
    'Верхняя полоса — рабочие области; у каждой свой ряд вкладок под ней',
  '“+” makes an empty one — double-click a workspace to rename it':
    '«+» создаёт пустую; двойной клик по области переименовывает её',
  'Right-click a group or a repository to open everything in a new workspace':
    'Правый клик по группе или репозиторию открывает всё в новой рабочей области',
  'Settings can give each group a workspace of its own, named after it':
    'В настройках можно дать каждой группе свою рабочую область с её именем',
  'Drag a tab onto a workspace to move it there; its terminal stays connected':
    'Перетащите вкладку на другую область — терминал не разорвёт соединение',
  'Drag a tab beside another to change their order':
    'Перетащите вкладку к соседней, чтобы поменять их местами',
  'Jump to that workspace': 'Перейти к этой рабочей области',
  'Closing a workspace closes every terminal in it':
    'Закрытие области закрывает все терминалы в ней',
  'A dot on a workspace means new output arrived in one of its tabs':
    'Точка на области означает новый вывод в одной из её вкладок',
  'Go to a host by name, across saved sessions and inventories':
    'Переход к хосту по имени — по сохранённым сессиям и инвентарям сразу',
  'In that list, mark several hosts to open at once':
    'В этом списке можно отметить несколько хостов и открыть разом',
  'Opens the marked hosts tiled in one tab instead of separate tabs':
    'Открывает отмеченные хосты плиткой в одной вкладке, а не по отдельности',
  'Opens the marked hosts in a workspace of their own':
    'Открывает отмеченные хосты в отдельной рабочей области',
  'New tab with the same host as the focused pane — a terminal, not a desktop':
    'Новая вкладка с тем же хостом, что в активной панели, — для терминала, не для рабочего стола',
  'Right-click a tab for its host’s menu, as in the tree':
    'Правый клик по вкладке — меню её хоста, как в дереве',
  'Two tabs of one host in a row are numbered #1, #2 to tell them apart':
    'Две вкладки одного хоста в строке нумеруются — #1, #2, — чтобы их различать',
  'The window opens where it was left, at the size it was, maximised if it was':
    'Окно открывается там, где его оставили, того же размера и развёрнутым, если было развёрнуто',
  'Close the focused pane, or the tab when it is the last one':
    'Закрыть активную панель, а если она последняя — вкладку',
  'Jump to that tab within the current workspace':
    'Перейти к этой вкладке в текущей рабочей области',
  'A click on a tab gives its pane the keyboard, a desktop too; a jump by number does not':
    'Клик по вкладке отдаёт клавиатуру её панели, и рабочему столу тоже; переход по номеру — нет',
  'Split the pane to the right': 'Разделить панель вправо',
  'Drag a host or a whole tab onto a pane to place them side by side':
    'Перетащите хост или целую вкладку на панель, чтобы поставить их рядом',
  'The edge you drop nearest decides which half the new pane takes':
    'Ближайший край при отпускании решает, какую половину займёт новая панель',
  'Use ⇱ in a pane toolbar to move it back out into its own tab':
    'Кнопка ⇱ на панели возвращает её в отдельную вкладку',
  'Drag the divider between panes to resize them':
    'Тяните разделитель между панелями, чтобы менять их размер',
  'A dot on a background tab means new output arrived there':
    'Точка на фоновой вкладке означает, что там появился новый вывод',
  'Search the scrollback; ⏎ and ⇧⏎ step through matches':
    'Поиск по истории; ⏎ и ⇧⏎ переходят по совпадениям',
  'History before this program. Scroll down past the end, or press any key, to go back':
    'История до этой программы. Чтобы вернуться, прокрутите вниз до конца или нажмите любую клавишу',
  'Font size up, down, and back to default': 'Размер шрифта больше, меньше и обратно к исходному',
  'Zoom moves the global size, or the host’s own if it has one set':
    'Масштаб меняет общий размер — или размер хоста, если у него задан свой',
  'Copy the selection, and paste': 'Копировать выделенное и вставить',
  'Selecting text copies it straight away; right-click pastes':
    'Выделение сразу копирует текст, правый клик вставляет',
  'Both of those are switchable in Settings if you prefer a menu':
    'Оба поведения переключаются в настройках, если вам привычнее меню',
  'A setting there takes the selection away once something else is copied, as MobaXterm does':
    'Там же можно включить, чтобы выделение снималось, как только скопировано что-то другое, — как в MobaXterm',
  'Ctrl+Alt+Del on the far side; this machine keeps the real one':
    'Ctrl+Alt+Del на той стороне; настоящее сочетание остаётся этой машине',
  'Full screen, which is the only way Alt+Tab reaches the far side':
    'Полный экран — единственный способ передать Alt+Tab на ту сторону',
  'Hold Escape to leave full screen: while there, it belongs to the session':
    'Удерживайте Escape для выхода из полного экрана: там он принадлежит сессии',
  'The desktop takes the size of the pane, so dragging a split resizes it':
    'Рабочий стол принимает размер панели, поэтому перетаскивание разделителя меняет его',
  'A host’s dialog has a Desktop page: gateway, screen, keyboard, clipboard and disks':
    'Диалог хоста держит страницу «Рабочий стол»: шлюз, экран, клавиатура, буфер обмена и диски',
  'Set the gateway on the group and every RDP host in it goes through it':
    'Задайте шлюз на группе — и все RDP-хосты внутри пойдут через него',
  'Fixed resolution pins the far end and scales it into the pane instead':
    'Фиксированное разрешение закрепляет размер на той стороне и вписывает его в панель',
  'The size is counted in the screen’s pixels, so a desktop can be sharper than the pane':
    'Размер считается в пикселях экрана, поэтому стол может быть чётче самой панели',
  'Past the pixel budget it asks for less than that rather than what was wanted':
    'За пределом бюджета пикселей запрашивается меньше, чем хотелось',
  'Optional, per host: ⌘C and ⌘V then work as they do on Windows':
    'По желанию и для каждого хоста: ⌘C и ⌘V начинают работать как в Windows',
  'A certificate the machine cannot verify is asked about once, then remembered':
    'О непроверяемом сертификате спрашивают один раз, дальше он запоминается',
  'Settings → Security lists what was trusted by hand, and forgets it on request':
    'Настройки → «Безопасность» показывают доверенное вручную и позволяют забыть',
  'Settings → Terminal holds the defaults every terminal starts from':
    'Настройки → «Терминал» задают значения, с которых стартует каждый терминал',
  'A group, a repository or one host can override them under Appearance':
    'Группа, репозиторий или отдельный хост переопределяют их в разделе «Оформление»',
  'Font, size, theme, cursor and scrollback each inherit or stand on their own':
    'Шрифт, размер, тема, курсор и история — каждое либо наследуется, либо своё',
  'Each control names what it would inherit, and from which group':
    'Каждое поле сообщает, что унаследует и от какой группы',
  'Untick "Inherit appearance" to ignore the groups and follow Settings instead':
    'Снимите «Наследовать оформление», чтобы игнорировать группы и следовать настройкам',
  'Appearance and credentials are opted out of separately':
    'Оформление и учётные данные отключаются от наследования независимо',
  'A host theme recolours its terminal only — the app keeps the Settings theme':
    'Тема хоста перекрашивает только его терминал — приложение сохраняет свою',
  'The mark in front of a name says what it opens: a terminal or a desktop':
    'Значок перед именем говорит, что откроется: терминал или рабочий стол',
  'It turns green while that machine is open, desktops and terminals alike':
    'Пока машина открыта, он горит зелёным — и для терминалов, и для рабочих столов',
  'A host given a colour wears it as its own background and a coloured edge':
    'Хост, которому задан цвет, носит его как собственный фон и цветную полосу слева',
  'The edge stays while the row is selected, so the colour survives the click':
    'Полоса остаётся и на выделенной строке, поэтому цвет не пропадает при клике',
  'Double-click a host to connect; a single click only selects it':
    'Двойной клик по хосту подключается; одиночный только выделяет',
  'Right-click for connect, split, duplicate, edit and delete':
    'Правый клик — подключить, разделить, дублировать, изменить и удалить',
  'Deleting lives in that menu alone, behind a prompt — no button to misclick':
    'Удаление живёт только в этом меню и с подтверждением — по кнопке не промахнуться',
  'Tick a host as well, to open several at once':
    'Отметьте ещё хост, чтобы открыть несколько сразу',
  'Tick everything between the last click and this one': 'Отметить всё между прошлым кликом и этим',
  'A bar appears with Open, for separate tabs, and Tile, for one tab':
    'Появляется полоса с «Открыть» — по вкладкам, и «Плиткой» — в одной вкладке',
  'Saved hosts and inventory hosts can be ticked together, in one selection':
    'Сохранённые и инвентарные хосты отмечаются вместе, в одно выделение',
  'Drag hosts and groups between groups, or onto empty space for the top level':
    'Перетаскивайте хосты и группы между группами или на пустое место — в верхний уровень',
  'Drop a host onto the top or bottom edge of another to sort the list by hand':
    'Бросьте хост на верхний или нижний край другого, чтобы упорядочить список вручную',
  'A line shows the gap it will land in; the order is kept between launches':
    'Линия показывает промежуток, куда он попадёт; порядок сохраняется между запусками',
  'Inventory, Collections and Multi-windows fold away whole from their heading':
    'Инвентарь, Наборы и Мульти-окна сворачиваются целиком щелчком по заголовку',
  'Drag a section’s heading over another to change their places':
    'Перетащите заголовок раздела на другой, чтобы поменять их местами',
  'A group holds a shared login, key and port — hosts inside inherit them':
    'Группа хранит общий логин, ключ и порт — хосты внутри их наследуют',
  'A blank field means inherit; untick "Inherit" on a host to stand alone':
    'Пустое поле означает наследование; снимите «Наследовать» на хосте, чтобы он стоял сам',
  '“On connect” types commands into the shell as soon as it opens':
    '«При подключении» вводит команды в оболочку сразу после её открытия',
  'It inherits too, so a whole group can start with sudo -i':
    'Это тоже наследуется, поэтому вся группа может начинать с sudo -i',
  'Colour a host or group to tell production apart at a glance':
    'Пометьте хост или группу цветом, чтобы отличать продакшн с одного взгляда',
  'Settings → Backup moves everything to another machine, credentials optional':
    'Настройки → «Резервная копия» переносят всё на другую машину, пароли по желанию',
  'Snippet palette: ⏎ runs, ⇧⏎ drops it on the prompt unrun':
    'Палитра сниппетов: ⏎ выполняет, ⇧⏎ кладёт в строку не запуская',
  'Broadcast mirrors your typing into every terminal you tick':
    'Трансляция повторяет ваш ввод во всех отмеченных терминалах',
  'The palette states where a command will land before you send it':
    'Палитра сообщает, куда попадёт команда, ещё до отправки',
  'Open the SFTP panel from a pane toolbar': 'Откройте панель SFTP с панели инструментов',
  'The path box takes a typed path; ⏎ goes there, esc puts it back':
    'В строку пути можно вписать путь; ⏎ переходит, esc возвращает как было',
  '~ and .. are resolved by the server, so they behave as in the shell':
    '~ и .. разрешает сервер, поэтому они ведут себя как в оболочке',
  'Typing the path of a file opens its folder and selects it':
    'Путь к файлу открывает его папку и выделяет сам файл',
  'Click a breadcrumb to jump, or ↑ to go up a level':
    'Клик по элементу пути переходит туда, ↑ поднимает на уровень выше',
  'The ⇉ button in the path bar makes the panel follow the terminal’s cd':
    'Кнопка ⇉ в строке пути заставляет панель следовать за cd в терминале',
  'It works on the live connection, so it takes effect at once, either way':
    'Работает на живом соединении, поэтому включается и выключается сразу',
  'Turning it on types one setup line into the shell, hidden from the screen':
    'При включении в оболочку вводится одна настроечная строка, скрытая от экрана',
  'On-connect commands wait for that line; a shell sudo -i starts gets it too':
    'Команды при подключении ждут эту строку; оболочка, которую открыл sudo -i, тоже её получает',
  'The host or group setting only decides how a new connection starts':
    'Настройка хоста или группы решает только то, как начнётся новое соединение',
  'Toggle one file, or extend the selection to a range':
    'Переключить один файл или растянуть выделение до диапазона',
  'Double-click opens a folder, or a file in your editor':
    'Двойной клик открывает папку, а файл — в вашем редакторе',
  'Click a column heading to sort by it, and again to reverse the order':
    'Щелчок по заголовку столбца сортирует по нему, повторный — в обратном порядке',
  'The box under the path narrows the folder as you type; * and ? work':
    'Поле под путём сужает список папки по мере ввода; * и ? работают',
  '⏎ in it searches every folder below as well, and shows where each result is':
    '⏎ в нём ищет и во всех вложенных папках и показывает, где лежит каждый результат',
  'SCP / Shell can be set on a group, for every SSH host inside it':
    'SCP / Shell можно задать на группе — для всех SSH-хостов в ней',
  'The filter matches group names too, and shows a matching group whole':
    'Фильтр ищет и по именам групп, а подходящую группу показывает целиком',
  'The arrows beside Quick connect open or close every folder at once':
    'Стрелки рядом с «Быстрым подключением» разом разворачивают или сворачивают все папки',
  'Or tick them under Collections in a host’s settings, or a whole group’s':
    'Или отметьте наборы в настройках хоста — или сразу всей группы',
  'Hosts and groups from git or an inventory tick them in their Local settings':
    'Хостам и группам из git или инвентаря наборы отмечают в их локальных настройках',
  'A click on a host already open brings its pane forward, keyboard and all':
    'Клик по уже открытому хосту выводит вперёд его панель и отдаёт ей клавиатуру',
  'A double-click on a host already open goes to its tab and reconnects it if dropped':
    'Двойной клик по уже открытому хосту переходит на его вкладку и переподключает её, если связь оборвалась',
  'Settings → Tree and tabs can make it reconnect a connected one too, terminal or desktop':
    'В «Настройки → Дерево и вкладки» можно сделать, чтобы он переподключал и подключённый — терминал или рабочий стол',
  'And make a double-click on a tab reconnect the pane in front in it':
    'А также сделать, чтобы двойной клик по вкладке переподключал её активную панель',
  '“Open another tab” in its menu makes a second; Settings → Tree and tabs turns this off':
    '«Открыть ещё одну вкладку» в его меню открывает вторую; выключается в Настройки → Дерево и вкладки',
  'A desktop is never opened twice for one account: Windows keeps one session per user':
    'Рабочий стол под одной учётной записью дважды не открывается: в Windows у пользователя один сеанс',
  'A desktop just opened takes the keyboard, as a new terminal does':
    'Только что открытый рабочий стол сразу получает клавиатуру, как новый терминал',
  'Or drag a host, the ticked hosts, or a whole folder onto a set — one from git too':
    'Или перетащите на набор хост, отмеченные хосты или целую папку — в том числе из git',
  'Right-click to download, rename, delete, or make a folder':
    'Правый клик — скачать, переименовать, удалить или создать папку',
  '"Edit locally" opens a file in your editor and uploads it on every save':
    '«Править локально» открывает файл в вашем редакторе и загружает при каждом сохранении',
  'Pick that editor in Settings → Files; required on Linux, optional on Windows and macOS':
    'Редактор выбирается в «Настройки → Файлы»: обязательно в Linux, по желанию в Windows и macOS',
  'On Linux, specify a text editor command.': 'В Linux укажите команду текстового редактора.',
  'Drag files or folders in from Finder to upload them':
    'Перетащите файлы или папки из Finder, чтобы загрузить их',
  'Anything that would overwrite is listed first, both ways, and asked about':
    'Всё, что будет перезаписано, сначала показывают — в обе стороны — и спрашивают',
  'Every clash starts on Skip; nothing is remembered between transfers':
    'Каждое совпадение начинается с «Пропустить»; между передачами ничего не запоминается',
  'A folder where a file must go is refused rather than replaced':
    'Папка на месте файла вызывает отказ, а не замену',
  'Compare in a clash shows the diff before you decide to replace it':
    '«Сравнить» в конфликте показывает различия до решения о замене',
  'Right-click a remote file to compare it against any local one':
    'Правый клик по удалённому файлу сравнивает его с любым локальным',
  'Binary files and anything past 2 MB are not diffed, and say so':
    'Двоичные файлы и всё больше 2 МБ не сравниваются и сообщают об этом',
  'The listing re-reads itself every few seconds, so changes made in the shell show up':
    'Список перечитывается каждые несколько секунд, поэтому изменения из оболочки видны',
  'In a tab you are not looking at, and in a hidden window, it stops re-reading':
    'Во вкладке, на которую вы не смотрите, и в скрытом окне он перестаёт перечитывать',
  'Coming back re-reads at once; the connection and any transfer carry on regardless':
    'При возврате список перечитывается сразу; соединение и передача файлов идут в любом случае',
  'Add a repository holding an Ansible inventory to get its hosts here':
    'Добавьте репозиторий с инвентарём Ansible, чтобы его хосты появились здесь',
  'Cloned read-only through your own git, so your keys and helpers are used':
    'Клонируется только на чтение вашим же git, поэтому работают ваши ключи и помощники',
  'Ansible groups, group_vars and host_vars become groups and connection settings':
    'Группы Ansible, group_vars и host_vars становятся группами и настройками подключения',
  'A host in several groups is shown under each, marked ×2 — it is one host':
    'Хост в нескольких группах показан под каждой с пометкой ×2 — это один хост',
  'Its settings come from all of them as Ansible reads them: the deepest wins':
    'Настройки берутся из всех, как их читает Ansible: побеждает самая глубокая',
  'Credentials set on the repository are inherited by every host in it':
    'Учётные данные репозитория наследует каждый его хост',
  'Every host is an SSH host unless the inventory says otherwise':
    'Каждый хост считается SSH-хостом, пока инвентарь не скажет иначе',
  'terminaldeck_protocol: rdp on a host or a group makes those hosts desktops':
    'terminaldeck_protocol: rdp на хосте или группе делает эти хосты рабочими столами',
  'On a group it covers every host in it, and a host may disagree with its group':
    'На группе он накрывает все хосты в ней, а хост вправе не согласиться со своей группой',
  'A group_vars file beside the inventory says the same thing':
    'Файл group_vars рядом с инвентарём говорит то же самое',
  'Ansible has no word for this, and its connection plugin is not one':
    'У Ansible для этого нет своего слова, а плагин подключения им не является',
  'A desktop ignores ansible_port — that is WinRM’s — and takes terminaldeck_port':
    'Рабочий стол игнорирует ansible_port — это порт WinRM — и берёт terminaldeck_port',
  'An inventory that says nothing is corrected in the host’s local settings':
    'Молчащий инвентарь поправляется в локальных настройках хоста',
  'Right-click the host → Local settings…, and set Protocol there':
    'Правый клик по хосту → «Локальные настройки…», поле «Протокол»',
  'A source follows one branch — empty means the default, usually main':
    'Источник следует одной ветке — пусто означает ветку по умолчанию, обычно main',
  'The line under a repository states the branch, revision and what was read':
    'Строка под репозиторием сообщает ветку, ревизию и что именно было прочитано',
  'Work on another branch will not appear until you name it or merge it':
    'Работа в другой ветке не появится, пока вы её не укажете или не вольёте',
  'Local tweaks to a host survive the next sync':
    'Локальные правки хоста переживают следующую синхронизацию',
  Settings: 'Настройки',
  Language: 'Язык',
  'Applies at once, and to this window only — nothing is sent anywhere.':
    'Применяется сразу и только к этому окну — никуда ничего не отправляется.',
  Files: 'Файлы',
  Security: 'Безопасность',
  Backup: 'Резервная копия',
  'External editor': 'Внешний редактор',
  'Used by “Edit locally” in the SFTP panel. Left empty, the file opens in Notepad on Windows and in your default text editor on macOS — never in whatever program would run it.':
    'Используется пунктом «Править локально» в панели SFTP. Если пусто, файл откроется в «Блокноте» в Windows и в текстовом редакторе по умолчанию в macOS — и никогда в программе, которая бы его запустила.',
  Command: 'Команда',
  'Browse…': 'Обзор…',
  'is replaced by the path; without it the path is appended. Give the full path to the program — a windowed app does not inherit the PATH from your shell, so a bare code or subl may not be found.':
    'заменяется на путь; без него путь дописывается в конец. Указывайте полный путь к программе — оконное приложение не наследует PATH из вашей оболочки, поэтому просто code или subl может не найтись.',
  'The defaults every terminal starts from. A group or a single host can override any of this in its own dialog, under Appearance.':
    'Значения, с которых стартует каждый терминал. Группа или отдельный хост может переопределить любое из них в своём диалоге, в разделе «Оформление».',
  Font: 'Шрифт',
  'Font size': 'Размер шрифта',
  'Smaller (⌘−)': 'Меньше (⌘−)',
  'Larger (⌘+)': 'Больше (⌘+)',
  'Scrollback (lines)': 'История (строк)',
  'Colour theme': 'Цветовая тема',
  'Cursor style': 'Вид курсора',
  Block: 'Прямоугольник',
  Underline: 'Подчёркивание',
  Bar: 'Полоса',
  'Blinking cursor': 'Мигающий курсор',
  'Invert the cell background for the cursor': 'Цвет курсора в негативе фона',
  'Copy to clipboard as soon as text is selected': 'Копировать в буфер сразу при выделении текста',
  'Take the selection away when something else is copied':
    'Снимать выделение, когда скопировано что-то другое',
  'As in MobaXterm. Works with copying on selection.':
    'Как в MobaXterm. Работает вместе с копированием при выделении.',
  'A selection is then only ever what the clipboard holds. Copying in another tab, another program or a remote desktop clears it; copying the same text again leaves it.':
    'Тогда выделено всегда ровно то, что лежит в буфере. Копирование в другой вкладке, другой программе или на удалённом рабочем столе снимает выделение; если скопировать тот же самый текст, оно остаётся.',
  'Right-click in a terminal': 'Правый клик в терминале',
  'Paste clipboard': 'Вставить из буфера',
  'Open context menu': 'Открыть контекстное меню',
  'Reset section': 'Сбросить раздел',
  Done: 'Готово',
  Application: 'Приложение',
  'Access and data': 'Доступ и данные',
  'Tree and tabs': 'Дерево и вкладки',
  About: 'О программе',
  Interface: 'Интерфейс',
  'Logs folder': 'Папка журналов',
  Behaviour: 'Поведение',
  'Font and colours': 'Шрифт и цвета',
  Cursor: 'Курсор',
  'Scrollback and clipboard': 'История и буфер обмена',
  'SSH sessions': 'SSH-сессии',
  Version: 'Версия',
  'Trusted on this machine': 'Доверенное на этом компьютере',
  'SSH host keys': 'Ключи SSH-хостов',
  'Desktop certificates': 'Сертификаты рабочих столов',
  'Shortcuts and features': 'Сочетания клавиш и возможности',
  Connect: 'Подключиться',
  Reconnect: 'Переподключиться',
  'Connect in split': 'Подключиться в разделении',
  Duplicate: 'Дублировать',
  'Delete…': 'Удалить…',
  'Delete group…': 'Удалить группу…',
  'Edit group…': 'Изменить группу…',
  'New subgroup…': 'Новая подгруппа…',
  'New session here': 'Новая сессия здесь',
  'New collection…': 'Новый набор…',
  'Filter hosts and groups…': 'Фильтр хостов и групп…',
  'Add a repository': 'Добавить репозиторий',
  'The Inventory section sits in the tree under your hosts: + adds a repository, ⟳ syncs them all':
    'Раздел «Инвентарь» стоит в дереве под вашими хостами: «+» добавляет репозиторий, ⟳ синхронизирует все',
  'Each repository has its own ⟳ to sync it, and its menu removes it after asking':
    'У каждого репозитория свой ⟳ для синхронизации, а из его меню он удаляется после вопроса',
  'Open in browser in a repository’s menu shows the inventory on its web page':
    '«Открыть в браузере» в меню репозитория показывает инвентарь на его веб-странице',
  'Remove the repository “{name}”? Its hosts leave the tree, with their local settings; the repository itself is not touched.':
    'Удалить репозиторий «{name}»? Его хосты уйдут из дерева вместе с локальными настройками; сам репозиторий не изменится.',
  'Lock vault (⌘L)': 'Заблокировать хранилище (⌘L)',
  'Shortcuts and features (⌘/)': 'Сочетания клавиш и возможности (⌘/)',
  'Snippets (⌘K)': 'Сниппеты (⌘K)',
  'A new workspace with a tab per host': 'Новая рабочая область, по вкладке на хост',
  'All tiled in one tab': 'Всё плиткой в одной вкладке',
  Clear: 'Очистить',
  'Clear filter': 'Очистить фильтр',
  'Leave empty to type it when the desktop opens':
    'Можно оставить пустым и ввести при открытии рабочего стола',
  'Does not inherit settings from its group': 'Не наследует настройки группы',
  'Double-click to connect · drag to sort, to move between groups or into a collection':
    'Двойной клик — подключиться · перетаскивание — порядок, перенос между группами или в набор',
  '{name} and {count} more': '{name} и ещё {count}',
  'Each in its own tab, in the current workspace':
    'Каждый в своей вкладке, в текущей рабочей области',
  'Import from ~/.ssh/config': 'Импорт из ~/.ssh/config',
  'Import hosts': 'Импорт хостов',
  'Import from mRemoteNG XML': 'Импорт из mRemoteNG XML',
  'Import SSH and RDP hosts with their folders.': 'Импортируйте SSH- и RDP-хосты вместе с папками.',
  'Import passwords into the TerminalDeck vault': 'Импортировать пароли в хранилище TerminalDeck',
  'mRemoteNG export password': 'Пароль экспорта mRemoteNG',
  'Leave blank if you used the default mRemoteNG password.':
    'Оставьте поле пустым, если использовали пароль mRemoteNG по умолчанию.',
  'Add missing passwords': 'Добавить отсутствующие пароли',
  'Passwords saved in the vault: {count}': 'Сохранено паролей в хранилище: {count}',
  'Unlock the TerminalDeck vault to import passwords.':
    'Разблокируйте хранилище TerminalDeck, чтобы импортировать пароли.',
  'This mRemoteNG password encryption format is not supported.':
    'Этот формат шифрования паролей mRemoteNG не поддерживается.',
  'Could not open the mRemoteNG passwords. Check the export password and file.':
    'Не удалось прочитать пароли mRemoteNG. Проверьте пароль и файл экспорта.',
  'Choose XML…': 'Выбрать XML…',
  'Clear selection': 'Снять выделение',
  'No hosts match the filter.': 'Нет хостов, подходящих под фильтр.',
  'No new SSH or RDP hosts to import.': 'Нет новых SSH- или RDP-хостов для импорта.',
  'Already imported: {count}': 'Уже импортировано: {count}',
  'Skipped unsupported protocols or connection settings: {count}':
    'Пропущено из-за неподдерживаемых протоколов или настроек: {count}',
  'Skipped invalid hosts or ports: {count}': 'Пропущено из-за неверных адресов или портов: {count}',
  'Imported hosts: {count}': 'Импортировано хостов: {count}',
  'Could not read the mRemoteNG XML file.': 'Не удалось прочитать XML-файл mRemoteNG.',
  'Could not save the imported hosts.': 'Не удалось сохранить импортированные хосты.',
  'This file is not a valid mRemoteNG XML export.':
    'Файл не является корректным XML-экспортом mRemoteNG.',
  'The mRemoteNG XML file is larger than 32 MB.': 'XML-файл mRemoteNG больше 32 МБ.',
  'mRemoteNG XML exports with a document type cannot be imported.':
    'Импорт XML-экспорта mRemoteNG с объявлением типа документа недоступен.',
  'Export the connections from mRemoteNG without full-file encryption.':
    'Экспортируйте подключения из mRemoteNG без шифрования всего файла.',
  'The XML folder hierarchy is too deep.': 'В XML слишком много уровней вложенности папок.',
  'Choose the XML file again to import it.': 'Выберите XML-файл заново, чтобы импортировать его.',
  'Invalid connection selection.': 'Некорректный выбор подключений.',
  'Save these hosts as a collection you can reopen later':
    'Сохранить эти хосты набором, чтобы открыть их позже',
  'Close pane (⌘W)': 'Закрыть панель (⌘W)',
  'Split down (⌘⇧D)': 'Разделить вниз (⌘⇧D)',
  'Split right (⌘D)': 'Разделить вправо (⌘D)',
  'A Retina desktop is drawn the usual size by asking for fewer, larger pixels':
    'На Retina стол обычного размера получается из меньшего числа крупных пикселей',
  'How much larger is per host; nothing about the far machine is changed':
    'Насколько крупнее — задаётся на хосте; на дальней машине ничего не меняется',
  'Or tell the session the density and it draws itself larger, sharply':
    'Или сообщите сессии плотность — она нарисует себя крупнее и резко',
  'Full screen (F11) — hold Escape to leave': 'Полный экран (F11) — удерживайте Escape для выхода',
  'Unpin: hide until the pointer reaches the top edge':
    'Открепить: прятать, пока указатель не дойдёт до верхнего края',
  'Pin: keep the bar on screen': 'Закрепить: панель всегда на экране',
  ', {windows} multi-windows': ', мульти-окон: {windows}',
  'This tab has no saved host to keep — Quick connect panes are not kept.':
    'В этой вкладке нет сохранённого хоста — панели быстрого подключения не сохраняются.',
  'Rename multi-window': 'Переименовать мульти-окно',
  'Save as multi-window': 'Сохранить как мульти-окно',
  'The tab’s panes are kept as they stand — which hosts, split which way, how large — and open again in one go, as a new tab. Only references are kept: no passwords, and nothing that is connected now.':
    'Панели вкладки сохраняются как есть — какие хосты, как разделены, какого размера — и открываются заново разом, новой вкладкой. Хранятся только ссылки: никаких паролей и ничего из того, что подключено сейчас.',
  '“{name}” already exists; saving puts this tab in its place.':
    '«{name}» уже есть; сохранение заменит его этой вкладкой.',
  'Another multi-window has this name.': 'Мульти-окно с таким именем уже есть.',
  Replace: 'Заменить',
  'Replace with the tab in front': 'Заменить текущей вкладкой',
  'Delete multi-window': 'Удалить мульти-окно',
  'Delete the multi-window “{name}”? Its hosts stay.':
    'Удалить мульти-окно «{name}»? Хосты останутся.',
  'Multi-windows': 'Мульти-окна',
  'Save the tab in front as a multi-window': 'Сохранить текущую вкладку как мульти-окно',
  'A tab kept by name, panes and all. Split a tab into the hosts you want, then press + here or right-click its tab.':
    'Вкладка, сохранённая под именем вместе со всеми панелями. Разделите вкладку на нужные хосты, затем нажмите + здесь или правый клик по вкладке.',
  'Double-click to open it as a new tab, laid out as it was kept':
    'Двойной клик открывает его новой вкладкой, в той же раскладке',
  'Open it as a new tab': 'Открыть новой вкладкой',
  'Panes: {count}': 'Панелей: {count}',
  'Save tab as multi-window…': 'Сохранить вкладку как мульти-окно…',
  'A tab kept by name with its panes: which hosts, split which way, how large':
    'Вкладка, сохранённая под именем вместе с панелями: какие хосты, как разделены, какого размера',
  'Save one with + under Multi-windows, or right-click its tab':
    'Сохраняется кнопкой + в разделе «Мульти-окна» или правым кликом по вкладке',
  'Double-click it to open it again as a new tab, every pane connecting':
    'Двойной клик открывает его снова новой вкладкой, и все панели подключаются',
  'Only references are kept: no passwords, and Quick connect panes are left out':
    'Хранятся только ссылки: никаких паролей, панели быстрого подключения не сохраняются',
  'Right-click to replace it with the tab in front, rename, reorder or delete':
    'Правый клик — заменить текущей вкладкой, переименовать, переставить или удалить',
  'Settings → Terminal can show it under every SSH session; its button closes one':
    'В Настройки → Терминал его можно показывать во всех SSH-сессиях; кнопка закрывает его в одной',
  'Show the monitor under every SSH session': 'Показывать монитор во всех SSH-сессиях',
  'The strip the Monitor button opens — load, memory, disks — under every terminal, without pressing it in each. The button then closes it for that pane alone.':
    'Полоса, которую открывает кнопка «Монитор», — нагрузка, память, диски — под каждым терминалом, без нажатия в каждом. Кнопка тогда закрывает её только в своей панели.',
  'Let go to move to that display': 'Отпустите — окно переедет на этот экран',
  'Letters go to this desktop in {language}, this computer’s layout. If Windows over there shows the other language, click to put it right.':
    'Буквы уходят на этот стол в раскладке {language} — раскладке этого компьютера. Если Windows на той стороне показывает другой язык, нажмите, чтобы выровнять.',
  'Letters go to this desktop in {language}, this Mac’s layout — fn switches it. If Windows shows the other language, click to put it right.':
    'Буквы уходят на этот стол в раскладке {language} — раскладке мака, её переключает fn. Если Windows показывает другой язык, нажмите, чтобы выровнять.',
  Minimize: 'Свернуть',
  'Leave full screen (F11)': 'Выйти из полноэкранного режима (F11)',
  'Close this session': 'Закрыть сессию',
  'In full screen, a bar at the top: minimise, leave full screen, close the session':
    'В полном экране сверху челка: свернуть, выйти из полного экрана, закрыть сессию',
  'Drag it along the edge, or onto another display to move the window there':
    'Её можно тянуть вдоль края, а на другой монитор — окно переедет туда',
  'Unpinned, it hides until the pointer reaches the top edge above it':
    'Откреплённая, она прячется, пока указатель не упрётся в верхний край над ней',
  'Include this terminal in broadcast': 'Включить этот терминал в трансляцию',
  'Move this pane to its own tab': 'Вынести панель в отдельную вкладку',
  'Toggle SFTP browser': 'Показать или скрыть файловый браузер',
  'Toggle port forwarding': 'Показать или скрыть проброс портов',
  'Toggle remote monitoring': 'Показать или скрыть мониторинг',
  'Close workspace': 'Закрыть рабочую область',
  'Sign out of Windows sessions': 'Выйти из сессий Windows',
  'Sign out of every Windows session in this workspace and close its desktops?':
    'Выйти из всех сессий Windows в этой рабочей области и закрыть их окна?',
  'Desktops that did not confirm signing out: {count}. They may still be signed in on their hosts. Close them anyway?':
    'Рабочих столов без подтверждения выхода: {count}. Возможно, на своих хостах они всё ещё в системе. Всё равно закрыть их?',
  'Rename…': 'Переименовать…',
  'Save as collection…': 'Сохранить как набор…',
  'Select a session on the left, or quick-connect above.':
    'Выберите сессию слева или подключитесь быстро сверху.',
  All: 'Все',
  None: 'Нет',
  'Close this workspace and everything in it': 'Закрыть эту рабочую область и всё в ней',
  'Double-click to rename; right-click to save it; drop a tab here to move it':
    'Двойной клик — переименовать, правый — сохранить, бросьте вкладку сюда, чтобы перенести',
  'Drag beside another tab to reorder, onto a pane to view side by side, or onto a workspace to move it':
    'Перетащите к другой вкладке, чтобы поменять порядок, на панель — чтобы поставить рядом, на область — чтобы перенести',
  'Mirror typing to every open pane, in every workspace':
    'Повторять ввод во всех открытых панелях, во всех рабочих областях',
  'New output in this workspace': 'Новый вывод в этой рабочей области',
  'New output since you last looked': 'Новый вывод с момента, когда вы смотрели',
  'New workspace': 'Новая рабочая область',
  Inventory: 'Инвентарь',
  'Quick connect…': 'Быстрое подключение…',
  'Expand all': 'Развернуть все',
  'Collapse all': 'Свернуть все',
  Snippets: 'Сниппеты',
  Broadcast: 'Трансляция',
  'A gateway says where a machine lives rather than who you are on it, so it is usually stated once on a group and left blank below. Blank reaches the host directly.':
    'Шлюз говорит, где машина живёт, а не кто вы на ней, поэтому его обычно задают один раз на группе, а ниже оставляют пустым. Пусто — подключение к хосту напрямую.',
  'RD Gateway': 'Шлюз RD',
  'none — connect directly': 'нет — подключаться напрямую',
  Port: 'Порт',
  'Gateway username': 'Логин для шлюза',
  'Gateway password': 'Пароль для шлюза',
  "the host's own login": 'собственный логин хоста',
  '(saved here)': '(сохранён здесь)',
  "(blank uses the host's own)": '(пусто — берётся логин хоста)',
  'On save the gateway password stored here is forgotten.':
    'При сохранении хранящийся здесь пароль шлюза будет забыт.',
  'A gateway password is stored here, and the nearest value wins.':
    'Здесь хранится пароль шлюза, а побеждает ближайшее значение.',
  'Keep it': 'Оставить',
  'Forget it': 'Забыть',
  'Reach private addresses directly, without the gateway':
    'К приватным адресам обращаться напрямую, минуя шлюз',
  Resolution: 'Разрешение',
  '{value} from {source}': '{value} — из {source}',
  blinking: 'мигающий',
  steady: 'ровный',
  'This host has a passphrase of its own, and the nearest value wins: moving it into a group leaves the group’s unused.':
    'У этого хоста своя парольная фраза, и побеждает ближайшее значение: перенос её в группу оставит групповую невостребованной.',
  'This host has a password of its own, and the nearest value wins: moving it into a group leaves the group’s unused.':
    'У этого хоста свой пароль, и побеждает ближайшее значение: перенос его в группу оставит групповой невостребованным.',
  'On save this host forgets its own passphrase and uses the one {source}.':
    'При сохранении хост забудет свою парольную фразу и возьмёт ту, что {source}.',
  'On save this host forgets its own passphrase and uses whatever it is asked for on connect.':
    'При сохранении хост забудет свою парольную фразу и будет спрашивать её при подключении.',
  'On save this host forgets its own password and uses the one {source}.':
    'При сохранении хост забудет свой пароль и возьмёт тот, что {source}.',
  'On save this host forgets its own password and uses whatever it is asked for on connect.':
    'При сохранении хост забудет свой пароль и будет спрашивать его при подключении.',
  // Genitive: it sits inside "the key file comes from …" and nowhere else.
  'this host': 'этого хоста',
  'No file selected': 'Файл не выбран',
  'Saved on this host': 'Сохранён на этом хосте',
  'Will be forgotten on save': 'Будет забыт при сохранении',
  '{protocol} sessions open a desktop rather than a shell, so the file browser, port forwarding, monitoring and broadcast do not apply to them. How the desktop is reached and drawn is under Desktop below.':
    'Сессии {protocol} открывают рабочий стол, а не оболочку, поэтому файловый браузер, проброс портов, мониторинг и трансляция к ним не относятся. Как рабочий стол достигается и рисуется — ниже, в разделе «Рабочий стол».',
  'this group': 'этой группы',
  'Hosts inside use this unless they hold one of their own — a host that does keeps using it.':
    'Хосты внутри используют его, если у них нет своего; хост со своим продолжает пользоваться своим.',
  'On save this group forgets its own, and uses the one {source}.':
    'При сохранении группа забудет свой и возьмёт тот, что {source}.',
  'On save this group forgets its own, and uses whatever each host is asked for.':
    'При сохранении группа забудет свой, и каждый хост будет спрашивать его сам.',
  'not set': 'не задано',
  'Edit group': 'Изменить группу',
  'New group': 'Новая группа',
  'Anything left blank is inherited from the parent group. Sessions inside inherit whatever this group ends up with, so a shared login can be set once here.':
    'Всё оставленное пустым наследуется от родительской группы. Сессии внутри наследуют то, что получилось у этой группы, — поэтому общий логин достаточно задать здесь один раз.',
  'Parent group': 'Родительская группа',
  '(top level)': '(верхний уровень)',
  'Inherit connection settings from the parent group':
    'Наследовать настройки подключения от родительской группы',
  'Run in the shell of every host in this group, one command per line.':
    'Выполняется в оболочке каждого хоста этой группы, по одной команде в строке.',
  'Everything in this group inherits what you set here, so a whole environment can be given its own colours in one place.':
    'Всё в этой группе наследует заданное здесь — так целой среде можно задать свои цвета в одном месте.',
  'Inherit appearance from the parent group': 'Наследовать оформление от родительской группы',
  'Inherit desktop settings from the parent group':
    'Наследовать настройки рабочего стола от родительской группы',
  'Drag the inner edge of the host list or the file panel to widen it':
    'Потяните за внутренний край списка хостов или файловой панели, чтобы расширить',
  'Both remember their width in the window they were set in':
    'Обе запоминают ширину в том окне, где её задали',
  '"Jump host" reaches a machine through another one, as ProxyJump does':
    '«Промежуточный хост» достаёт до машины через другую — как ProxyJump',
  'The hop is made by this app, so nothing runs on the machine in between':
    'Переход делает само приложение, поэтому на промежуточной машине ничего не выполняется',
  '"Forward SSH agent" lets the far host ask this one to sign, whatever you logged in with':
    '«Пробрасывать агент SSH» позволяет далёкому хосту просить подпись у этой машины — независимо от того, чем вы вошли',
  'The key never travels; root on that host can use it while you are there, so pick hosts you trust':
    'Ключ никуда не уезжает; но root на том хосте может им воспользоваться, пока вы там, — поэтому включайте для машин, которым доверяете',
  '"Log session output to file" keeps a transcript per connection under the logs folder':
    '«Записывать вывод сессии в файл» держит расшифровку каждого подключения в папке журналов',
  'Tunnels and monitoring': 'Туннели и мониторинг',
  'Tunnels in a pane toolbar forwards ports over that connection':
    '«Туннели» в панели вкладки пробрасывают порты через это подключение',
  'Local sends a port here to somewhere the host can reach':
    'Локальный отправляет порт отсюда туда, куда достаёт хост',
  'Remote does the opposite: a port on the host arrives here':
    'Обратный делает наоборот: порт на хосте появляется здесь',
  'Dynamic is a SOCKS proxy, for a browser to reach a whole network':
    'Динамический — это прокси SOCKS, чтобы браузер достал до целой сети',
  'A rule saved on a session starts by itself whenever that session connects':
    'Правило, сохранённое на сессии, запускается само при каждом её подключении',
  '"Ad-hoc tunnel" runs one for this connection only and is not saved':
    '«Разовый туннель» работает только для этого подключения и не сохраняется',
  'Monitor in the same toolbar shows load, memory, network, uptime and disks':
    '«Монитор» в той же панели показывает загрузку, память, сеть, время работы и диски',
  'It asks the host every three seconds and stops after three failures in a row':
    'Он опрашивает хост каждые три секунды и останавливается после трёх неудач подряд',
  'It stops asking while its tab is in the background, and picks up on return':
    'Пока его вкладка в фоне, он не опрашивает и продолжает при возврате',
  'Nothing is installed there: it is one command on a channel of its own':
    'Ничего туда не ставится: это одна команда на отдельном канале',
  'Filter by host or fingerprint…': 'Фильтр по хосту или отпечатку…',
  '{found} of {total} match': 'подходит {found} из {total}',
  '{total} trusted': 'доверено: {total}',
  '{rest} more — narrow the filter to reach them':
    'ещё {rest} — уточните фильтр, чтобы до них добраться',
  'Review…': 'Просмотреть…',
  General: 'Общие',
  Inherit: 'Наследовать',
  'Fit the pane': 'По размеру панели',
  'Fixed size': 'Фиксированный размер',
  Width: 'Ширина',
  Height: 'Высота',
  'The desktop keeps this size and is scaled into the pane.':
    'Рабочий стол сохраняет этот размер и вписывается в панель масштабированием.',
  'The far end is asked to match the pane whenever it is resized, so every pixel stays its own.':
    'При каждом изменении размера панели той стороне сообщают новый размер, поэтому каждый пиксель остаётся своим.',
  'Most pixels to ask for': 'Сколько пикселей запрашивать',
  'Fewest — a slow link': 'Меньше всего — медленный канал',
  Balanced: 'Сбалансированно',
  'As many as the screen has': 'Столько, сколько у экрана',
  "Counted in the screen's own pixels, so a Retina pane can ask for up to four times the data. On an ordinary monitor nothing here changes anything.":
    'Считается в собственных пикселях экрана, поэтому панель Retina может запросить вчетверо больше данных. На обычном мониторе тут ничего ни на что не влияет.',
  'How the desktop is made the right size': 'Как рабочий стол приводится к нужному размеру',
  'The far end lays itself out larger': 'Та сторона сама рисует себя крупнее',
  'Stretch the picture on this side': 'Растягивать картинку здесь',
  'As much as this display needs': 'Насколько нужно этому экрану',
  'Do not adjust — every pixel its own': 'Не подгонять — каждый пиксель свой',
  'Asking the far end is the only way to get the right size at full sharpness, and Windows 8.1 and later act on it; older versions ignore it and the desktop stays as it was. Stretching here always works and costs sharpness.':
    'Попросить ту сторону — единственный способ получить нужный размер при полной резкости; Windows 8.1 и новее это учитывают, старее игнорируют, и рабочий стол остаётся как был. Растягивание здесь работает всегда и стоит резкости.',
  'Played by the desktop client itself, so it costs this side nothing and the link something.':
    'Проигрывает сам клиент рабочего стола: этой стороне бесплатно, каналу — нет.',
  'Connect in console mode (/admin)': 'Подключаться в режиме консоли (/admin)',
  'The administrative session. On a Session Host it takes no client access licence, so it still lets you in once licensing has run out, and a Connection Broker does not send it to another server. To use it once without saving it, right-click the host.':
    'Административная сессия. На сервере узла сеансов она не занимает клиентскую лицензию — пустит, даже когда лицензии закончились, — и посредник подключений не перенаправит её на другой сервер. Чтобы подключиться так один раз, не меняя хост, нажмите на него правой кнопкой.',
  'Share this computer’s disks with this host': 'Пробрасывать диски этого компьютера',
  'This computer’s disks can be shared with a desktop, per host or group — off by default':
    'Диски этого компьютера можно пробросить на рабочий стол — для хоста или группы, по умолчанию выключено',
  'Every disk here appears under This PC over there, as “name on this computer” — on a Mac the system disk and whatever is plugged in, coming and going as it is. Off unless turned on: anything running over there can read and change every file you can. Takes effect on the next connection.':
    'Все диски этого компьютера появятся там в «Этот компьютер» как «имя on имя-компьютера» — на маке системный диск и всё подключённое, по мере подключения и отключения. По умолчанию выключено: всё, что запущено на той стороне, сможет читать и менять любые ваши файлы. Действует со следующего подключения.',
  'Share the clipboard with this host': 'Делить буфер обмена с этим хостом',
  'What you copy here can be pasted there and back again, as every Windows client does it. Turn it off for a host you would rather not hand what you copied: anything running over there can read the clipboard, not only what you paste into.':
    'Скопированное здесь можно вставить там и наоборот — так же, как в любом клиенте Windows. Выключите для хоста, которому не хотите отдавать скопированное: прочитать буфер может всё, что на той машине работает, а не только то, куда вы вставляете.',
  'Play the remote sound here': 'Проигрывать звук удалённой машины здесь',
  'The clipboard is shared with a desktop — text both ways, as Windows clients do':
    'Буфер обмена делится с рабочим столом — текст в обе стороны, как в клиентах Windows',
  'Turn it off per host or group for a machine you would rather not hand it to':
    'Выключается для хоста или группы, если машине не стоит его отдавать',
  'Files go the same way: copy in Finder, paste in the session, directories and all':
    'Файлы едут так же: скопировали в Finder, вставили в сессии, вместе с каталогами',
  'Nothing is copied first — the far end reads them off this disk as it pastes':
    'Ничего заранее не копируется — та сторона читает файлы с этого диска в момент вставки',
  'The far end’s sound plays here, and can be turned off per host or group':
    'Звук той стороны слышен здесь; выключается для хоста или для всей группы',
  'The picture is decoded by a client of its own, so H.264 hosts are drawn as such':
    'Картинку разбирает отдельный клиент, поэтому хосты с H.264 так и рисуются',
  'A desktop in a tab you are not looking at stops being sent its picture':
    'Рабочий стол во вкладке, на которую вы не смотрите, перестаёт получать картинку',
  'Returning draws the whole screen again, without reconnecting':
    'При возврате экран отрисовывается целиком, без переподключения',
  'Nothing types the password into the window: the client signs in outside it':
    'Пароль не попадает в окно: клиент входит в систему за его пределами',
  'Send ⌘ as Ctrl': 'Отправлять ⌘ как Ctrl',
  'Keyboard for the remote desktop': 'Клавиатура удалённого рабочего стола',
  "Copy and paste then land where they do on Windows. While the desktop has the keyboard this app's own ⌘ shortcuts do not fire. ⌘Tab stays with macOS in a window; in full screen it is the far side's Alt+Tab either way.":
    'Тогда копирование и вставка окажутся там же, где в Windows. Пока клавиатура у рабочего стола, собственные сочетания приложения с ⌘ не срабатывают. ⌘Tab в окне остаётся за macOS, а в полном экране в любом случае становится Alt+Tab той стороны.',
  'Type in this machine’s layout': 'Печатать в раскладке этого компьютера',
  'On a Mac letters go over as the characters typed here, so fn is all it takes and the far side’s own layout does not matter. Shortcuts, arrows, Space and the keypad still go as keys. Turn it off for a program that listens for keys rather than text, a game or a console inside the session. Elsewhere keys always go as keys, as in mstsc: Alt+Shift or Ctrl+Shift switches the language over there.':
    'На маке буквы уходят готовыми символами, набранными здесь: достаточно нажать fn, а раскладка той стороны не важна. Сочетания, стрелки, пробел и цифровой блок по-прежнему идут клавишами. Выключите для программы, которая слушает клавиши, а не текст, — игры или консоли внутри сеанса. На других системах клавиши всегда идут клавишами, как в mstsc: язык на той стороне переключает Alt+Shift или Ctrl+Shift.',
  'Could not connect': 'Не удалось подключиться',
  'The host says': 'Хост сообщает',
  'Session ended': 'Сессия завершена',
  'Try again': 'Повторить',
  'Another password…': 'Другой пароль…',
  'Not a desktop': 'Это не рабочий стол',
  'Negotiating with the server.': 'Согласование с сервером.',
  'Reading the login for this host.': 'Читаю логин для этого хоста.',
  Password: 'Пароль',
  Cancel: 'Отмена',
  Save: 'Сохранить',
  'no host': 'нет хоста',
  'New session': 'Новая сессия',
  'Password for': 'Пароль для',
  'No password is saved for this host. Save one in its dialog to stop being asked.':
    'Для этого хоста пароль не сохранён. Сохраните его в диалоге хоста, чтобы больше не спрашивали.',
  'No password is saved in the account {name}. Save it under Settings → Accounts to stop being asked.':
    'В учётной записи {name} пароль не сохранён. Сохраните его в «Настройки → Учётные записи», чтобы больше не спрашивали.',
  'Save it in the account {name} under Settings → Accounts to stop being asked.':
    'Сохраните его в учётной записи {name} в «Настройки → Учётные записи», чтобы больше не спрашивали.',
  'Connecting to': 'Подключение к',
  'Connecting…': 'Подключение…',
  'Workspace {n}': 'Рабочая область {n}',
  'Name and host are required': 'Нужно указать имя и хост',
  '(saved on this host — it overrides the group)': '(сохранён на этом хосте — перебивает группу)',
  '(leave blank to keep existing)': '(оставьте пустым, чтобы сохранить прежний)',
  'Edit session': 'Изменить сессию',
  Name: 'Имя',
  Protocol: 'Протокол',
  Host: 'Хост',
  'Inherit connection settings from the group': 'Наследовать настройки подключения от группы',
  Username: 'Логин',
  'Auth method': 'Способ входа',
  'Private key': 'Закрытый ключ',
  'Private key file': 'Файл закрытого ключа',
  Passphrase: 'Парольная фраза',
  'SSH agent': 'Агент SSH',
  'From the inventory': 'Из инвентаря',
  'From the inventory ({protocol})': 'Из инвентаря ({protocol})',
  'SFTP panel follows the terminal’s directory': 'Панель SFTP следует за каталогом терминала',
  'Keeps the SFTP panel on the directory the shell is in. Types one setup line into the shell on connect so it reports where it is; its echo is hidden. Off by default: it lets the host move the file browser. The ⇉ button in the panel switches it at any time.':
    'Держит панель SFTP в том каталоге, где находится оболочка. При подключении вводит в неё одну настроечную строку, чтобы она сообщала своё положение; её эхо скрыто. По умолчанию выключено: это позволяет хосту двигать файловый браузер. Кнопка ⇉ в панели переключает это в любой момент.',
  'Log session output to file': 'Записывать вывод сессии в файл',
  'Jump host (ProxyJump)': 'Промежуточный хост (ProxyJump)',
  'On connect': 'При подключении',
  'e.g. sudo -i': 'например, sudo -i',
  'Typed into the shell as soon as it is ready, so you see it run and':
    'Вводится в оболочку сразу, как она готова, поэтому вы видите выполнение, и',
  'sticks. One command per line, run in order. It repeats on every reconnect.':
    'сохраняет действие. По одной команде в строке, выполняются по порядку. Повторяется при каждом переподключении.',
  Group: 'Группа',
  '(no group)': '(без группы)',
  Colour: 'Цвет',
  'No colour': 'Без цвета',
  'Tags (comma separated)': 'Метки (через запятую)',
  Desktop: 'Рабочий стол',
  'Inherit appearance from the group': 'Наследовать оформление от группы',
  'Inherit desktop settings from the group': 'Наследовать настройки рабочего стола от группы',
  'Port forwards': 'Проброс портов',
  '+ Add': '+ Добавить',
  Local: 'Локальный',
  Remote: 'Удалённый',
  'Dynamic (SOCKS)': 'Динамический (SOCKS)',
  'src host': 'адрес источника',
  'src port': 'порт источника',
  'dst host': 'адрес назначения',
  'dst port': 'порт назначения',

  // Update banner
  'Version {version} is available.': 'Доступна версия {version}.',
  Updates: 'Обновления',
  'Asked for on the hour while the application runs, and at every start. This is the same question asked now, for when a release has just gone out.':
    'Спрашивается раз в час, пока приложение работает, и при каждом запуске. Эта кнопка задаёт тот же вопрос сейчас — на случай, когда релиз только что вышел.',
  'Check for updates': 'Проверить обновления',
  'Checking…': 'Проверяю…',
  'This is the newest version.': 'Установлена новейшая версия.',
  'Version {version} is out. This build cannot install it over itself.':
    'Вышла версия {version}. Эта сборка не может установить её поверх себя.',
  'Open the downloads': 'Открыть загрузки',
  Download: 'Скачать',
  Later: 'Позже',
  'Downloading update… {percent}%': 'Загрузка обновления… {percent}%',
  'Version {version} is ready to install.': 'Версия {version} готова к установке.',
  'Restart now': 'Перезапустить сейчас',
  'Update and restart': 'Обновить и перезапустить',
  'Open connections will close: {count}. Update and restart?':
    'Открытые подключения закроются: {count}. Обновить и перезапустить?',
  'On next quit': 'При следующем выходе',

  // Credential prompts and quick connect
  Continue: 'Продолжить',
  'a file is already there — a folder cannot be made in its place':
    'там уже есть файл — папку на его месте создать нельзя',
  '{count} more waiting': 'Ещё в очереди: {count}',
  'Quick connect': 'Быстрое подключение',
  'Host and username are required': 'Нужно указать адрес и логин',

  // Security settings
  'Goes to the shell, never to this app: Ctrl+C interrupts, Ctrl+D ends the session, Ctrl+R, Ctrl+K, Ctrl+W and Ctrl+L do what readline says':
    'Уходит в оболочку, а не в приложение: Ctrl+C прерывает, Ctrl+D завершает сессию, Ctrl+R, Ctrl+K, Ctrl+W и Ctrl+L делают то, что положено readline',
  'Lock the vault; it also locks itself after the delay set in Settings → Security':
    'Заблокировать хранилище; оно и само блокируется через срок, заданный в Настройки → Безопасность',
  SFTP: 'SFTP',
  Monitor: 'Монитор',
  'No saved sessions yet. Click "+ Session" to add one.':
    'Сохранённых сессий пока нет. Нажмите «+ Session», чтобы добавить.',
  'Move to top level': 'Вынести на верхний уровень',
  Locking: 'Блокировка',
  'Lock after this long untouched': 'Блокировать после бездействия',
  'Never — stay unlocked': 'Никогда — оставаться разблокированным',
  minutes: 'мин',
  hours: 'ч',
  'Untouched means no typing, no pointer and no scrolling anywhere in the window, a terminal included. Locking closes nothing: sessions stay open and keep running, and the vault stops answering for stored passwords until the master password is given again.':
    'Бездействие — это отсутствие набора, движения мыши и прокрутки во всём окне, включая терминал. Блокировка ничего не закрывает: сессии остаются открытыми и продолжают работать, а хранилище перестаёт выдавать сохранённые пароли, пока не введён мастер-пароль.',
  'Show password': 'Показать пароль',
  'Could not show the saved password.': 'Не удалось показать сохранённый пароль.',
  'The eye in a password field shows the typed or saved value until pressed again':
    'Значок глаза показывает введённый или сохранённый пароль. Повторное нажатие скрывает текст.',
  'Hide password': 'Скрыть пароль',
  'Master password': 'Мастер-пароль',
  'Every stored secret is re-encrypted under the new password. Nothing is lost, and the password itself is never written to disk.':
    'Все хранимые секреты перешифровываются под новый пароль. Ничего не теряется, а сам пароль никогда не пишется на диск.',
  'Current password': 'Текущий пароль',
  'New password': 'Новый пароль',
  Confirm: 'Подтверждение',
  'New password must be at least 8 characters': 'Новый пароль должен быть не короче 8 символов',
  'New passwords do not match': 'Новые пароли не совпадают',
  'Could not change the password': 'Не удалось сменить пароль',
  'Master password changed.': 'Мастер-пароль изменён.',
  'Change password': 'Сменить пароль',
  'Session logs': 'Журналы сессий',
  'Sessions with “Log session output to file” enabled write here. The transcript contains everything the terminal showed, so treat it as sensitive.':
    'Сюда пишут сессии, у которых включено «Записывать вывод сессии в файл». В записи есть всё, что показывал терминал, — обращайтесь с ней как с секретом.',
  'Open logs folder': 'Открыть папку журналов',
  'Trusted host keys': 'Доверенные ключи хостов',
  'Removing an entry makes TerminalDeck ask again on the next connection. Do that when a server was legitimately rebuilt and its key changed.':
    'После удаления записи TerminalDeck спросит заново при следующем подключении. Делайте это, когда сервер законно пересобрали и его ключ сменился.',
  'No hosts trusted yet.': 'Доверенных хостов пока нет.',
  Forget: 'Забыть',
  'Trusted certificates': 'Доверенные сертификаты',
  'Desktop sessions only, and only certificates this machine could not verify on its own — a gateway or a host that issues its own. One signed by a public authority is checked against the system and never listed here, so a routine reissue changes nothing.':
    'Только для сессий рабочего стола и только для сертификатов, которые эта машина не смогла проверить сама, — шлюз или хост, выпускающий их себе сам. Сертификат от публичного центра проверяется системой и сюда не попадает, поэтому его плановый перевыпуск ничего не меняет.',
  'No certificates trusted by hand.': 'Сертификатов, доверенных вручную, нет.',

  // Export and import
  Export: 'Экспорт',
  'Export…': 'Экспортировать…',
  Import: 'Импорт',
  'Import…': 'Импортировать…',
  'Writes sessions, groups, snippets and inventory sources to one file. Terminal appearance and trusted host keys stay on this machine.':
    'Записывает сессии, группы, сниппеты и источники инвентаря в один файл. Оформление терминала и доверенные ключи хостов остаются на этой машине.',
  'Include saved credentials': 'Включить сохранённые учётные данные',
  'Password for the exported credentials': 'Пароль для экспортируемых учётных данных',
  'Use at least 12 characters — this file can be attacked offline':
    'Не меньше 12 символов — этот файл можно подбирать офлайн',
  'Credentials are re-encrypted with AES-256-GCM under this password — the same scheme the vault uses — and never written in the clear. A separate password is used so the file can travel without handing over your master password.':
    'Учётные данные перешифровываются под этот пароль по AES-256-GCM — той же схемой, что и волт, — и никогда не пишутся в открытом виде. Пароль отдельный, чтобы файл можно было передать, не отдавая мастер-пароль.',
  'Treat the file as a secret all the same. Unlike the vault it leaves this machine and the account protecting it, and can be attacked offline for as long as someone likes, so use a long password and delete the file once the move is done. Lose the password and those credentials are unrecoverable.':
    'И всё же обращайтесь с файлом как с секретом. В отличие от волта он покидает эту машину и защищающую её учётную запись, и подбирать его можно офлайн сколько угодно долго: возьмите длинный пароль и удалите файл, когда переезд закончен. Потеряете пароль — эти учётные данные не восстановить.',
  'Entries are matched by id: an existing one is replaced, a new one is added, and nothing already here is deleted.':
    'Записи сопоставляются по идентификатору: существующая заменяется, новая добавляется, и ничего из уже имеющегося не удаляется.',
  'Password, if the file contains credentials': 'Пароль, если в файле есть учётные данные',
  'Exported to {path}': 'Экспортировано в {path}',
  'Imported {sessions} sessions, {groups} groups, {snippets} snippets, {collections} collections, {repositories} repositories':
    'Импортировано: сессий — {sessions}, групп — {groups}, сниппетов — {snippets}, наборов — {collections}, репозиториев — {repositories}',
  ', and {secrets} credentials': ', учётных данных — {secrets}',

  // The file browser
  Size: 'Размер',
  Changed: 'Изменён',
  Rights: 'Права',
  Owner: 'Владелец',
  Open: 'Открыть',
  'Download folder…': 'Скачать папку…',
  'Edit locally': 'Редактировать локально',
  'Compare with a local file…': 'Сравнить с локальным файлом…',
  Delete: 'Удалить',
  'Delete {count} items': 'Удалить объектов: {count}',
  'Delete item?': 'Удалить объект?',
  'Delete {count} items?': 'Удалить объектов: {count}?',
  'This permanently removes the following from the remote host — it cannot be undone:':
    'Следующее будет безвозвратно удалено с удалённого хоста — отменить это нельзя:',
  'New folder…': 'Новая папка…',
  'New folder name': 'Имя новой папки',
  'Upload files…': 'Загрузить файлы…',
  'Upload folders…': 'Загрузить папки…',
  'Uploaded {name}': 'Отправлено: {name}',
  'Left alone, because something appeared there after the check: {paths}':
    'Не тронуто — после проверки там что-то появилось: {paths}',
  Refresh: 'Обновить',
  'Up one level': 'На уровень выше',
  'Hide the folder tree': 'Скрыть дерево папок',
  'Show the folder tree': 'Показать дерево папок',
  'Following the terminal’s directory — click to stop':
    'Следует за каталогом терминала — нажмите, чтобы прекратить',
  'Follow the terminal’s directory (sends a setup line to the shell)':
    'Следовать за каталогом терминала (отправляет настроечную строку в оболочку)',
  'Drag to resize the panel': 'Потяните, чтобы изменить ширину панели',
  'Drag to resize the tree': 'Потяните, чтобы изменить ширину дерева',
  'Drag to resize {column}': 'Потяните, чтобы изменить ширину столбца «{column}»',
  'Double-click to open, or drag onto another host’s panel to copy':
    'Двойной щелчок — открыть; перетащите на панель другого хоста, чтобы скопировать',
  'Double-click to open in the editor, or drag onto another host’s panel to copy':
    'Двойной щелчок — открыть в редакторе; перетащите на панель другого хоста, чтобы скопировать',
  '“{name}” is {size}. Download all of it to open in the editor?':
    '«{name}» занимает {size}. Скачать его целиком, чтобы открыть в редакторе?',
  'Show in its folder': 'Показать в папке',
  'Filter by name · ⏎ searches subfolders too': 'Фильтр по имени · ⏎ — искать и в подпапках',
  'Typing narrows this folder. Enter looks through every folder under it as well. * and ? match any characters.':
    'Ввод сужает список этой папки. Enter ищет и во всех вложенных папках. * и ? заменяют любые символы.',
  'Search this folder and every folder under it': 'Искать в этой папке и во всех вложенных',
  'Searching…': 'Поиск…',
  Subfolders: 'В подпапках',
  'Showing the first {count} found under {path}': 'Показаны первые {count} найденных в {path}',
  'Found {count} under {path}': 'Найдено в {path}: {count}',
  'Sort by {column}': 'Сортировать по столбцу «{column}»',
  'Open in a local editor; saves upload':
    'Открыт в локальном редакторе; сохранение отправит файл на хост',
  'Mode {mode}': 'Права {mode}',

  // Inventory repositories
  'Edit inventory source': 'Изменить источник инвентаря',
  'Add inventory source': 'Добавить источник инвентаря',
  'The repository is cloned read-only through your system git, so your existing SSH keys or credential helper are used and nothing is ever pushed back.':
    'Репозиторий клонируется только на чтение системным git, поэтому используются ваши ключи SSH и помощник для учётных данных, и обратно ничего никогда не отправляется.',
  Repository: 'Репозиторий',
  'Repository URL': 'Адрес репозитория',
  Branch: 'Ветка',
  'default branch': 'ветка по умолчанию',
  'Inventory paths (comma separated)': 'Пути к инвентарю (через запятую)',
  'A path may be a file or a directory of *.yml files — a directory is read one level deep, and an inventory in INI format is not read at all. Leave empty to scan the repository root. Neighbouring group_vars/ and host_vars/ are read automatically.':
    'Путь может быть файлом или каталогом с *.yml — каталог читается на один уровень вглубь, а инвентарь в формате INI не читается вовсе. Оставьте пустым, чтобы просмотреть корень репозитория. Соседние group_vars/ и host_vars/ читаются автоматически.',
  'Leaving Branch empty follows the repository’s default branch, usually main. Work committed to another branch will not appear here until you name that branch or merge it — the sync succeeds either way, so it looks like nothing changed.':
    'Пустое поле «Ветка» означает ветку репозитория по умолчанию, обычно main. Работа, закоммиченная в другую ветку, здесь не появится, пока вы не назовёте эту ветку или не вольёте её, — синхронизация в обоих случаях проходит успешно, поэтому выглядит так, будто ничего не изменилось.',
  'Default connection settings': 'Настройки подключения по умолчанию',
  'Inherited by every host from this repository unless the inventory or the host itself says otherwise.':
    'Наследуются каждым хостом из этого репозитория, если инвентарь или сам хост не говорят иного.',
  'Not set (password)': 'Не задан (пароль)',
  'Set this when the repository describes machines behind a bastion — every host from it will be reached through that session.':
    'Укажите, если репозиторий описывает машины за бастионом, — каждый хост из него будет достигаться через эту сессию.',
  'Forward SSH agent to remote hosts': 'Пробрасывать агент SSH на удалённые хосты',
  'Run on every host from this repository, one command per line. Set here and nowhere else — it is never read from the inventory itself, because that would let anyone who can commit to the repository run commands on your machines.':
    'Выполняется на каждом хосте из этого репозитория, по одной команде в строке. Задаётся здесь и больше нигде — из самого инвентаря это никогда не читается, потому что иначе любой, кто может коммитить в репозиторий, запускал бы команды на ваших машинах.',
  'Every host from this repository inherits it, so a whole environment can be told apart at a glance without touching a single host.':
    'Наследуется каждым хостом из этого репозитория, так что целое окружение отличается на глаз, а трогать отдельные хосты не нужно.',
  'Syncing…': 'Синхронизация…',
  'Save and sync': 'Сохранить и синхронизировать',
  'Sync now': 'Синхронизировать',
  'Sync all sources': 'Синхронизировать все источники',
  'Remove source': 'Удалить источник',
  'Edit…': 'Изменить…',
  'Local settings…': 'Локальные настройки…',
  'Override locally…': 'Переопределить локально…',
  'Clear local override': 'Сбросить локальное переопределение',
  'Clear local settings': 'Сбросить локальные настройки',
  'Has local settings': 'Есть локальные настройки',
  'Has a local override': 'Есть локальное переопределение',
  'Copy {address}': 'Скопировать {address}',
  'Open now': 'Открыт сейчас',
  'Opens a terminal': 'Открывает терминал',
  'Opens a desktop': 'Открывает рабочий стол',
  'Double-click to connect': 'Двойной щелчок — подключиться',
  'In {count} groups — the same host, shown under each. Its connection settings come from {group}.':
    'В {count} группах — это один и тот же хост, показанный под каждой. Настройки подключения берутся из {group}.',
  'its group': 'его группы',
  'git was not found on this machine. Install it (or add it to PATH) to sync inventories.':
    'git на этой машине не найден. Установите его (или добавьте в PATH), чтобы синхронизировать инвентари.',
  'No repositories yet. Add one to pull an Ansible inventory and get its hosts here.':
    'Репозиториев пока нет. Добавьте один, чтобы забрать инвентарь Ansible и получить его хосты здесь.',
  'never synced': 'не синхронизировался',
  'synced just now': 'синхронизирован только что',
  'synced {count}m ago': 'синхронизирован {count} мин назад',
  'synced {count}h ago': 'синхронизирован {count} ч назад',
  'synced {count}d ago': 'синхронизирован {count} дн назад',
  'syncing…': 'синхронизация…',
  'not synced yet': 'ещё не синхронизирован',
  'no hosts found': 'хостов не найдено',
  'hosts: {hosts}, groups: {groups}': 'хостов: {hosts}, групп: {groups}',
  'read {count} files': 'прочитано файлов: {count}',

  // Collections
  'New collection': 'Новый набор',
  'Puts every host now in this group, subgroups included, into the ticked collections — or takes them out. A host added to the group later is not added on its own.':
    'Добавляет все хосты, которые сейчас есть в группе и её подгруппах, в отмеченные наборы — или убирает их оттуда. Хост, добавленный в группу позже, сам в набор не попадёт.',
  'The collections this host is in. A host lives in one group but can be in any number of collections; being in one changes nothing about how it connects.':
    'Наборы, в которые входит этот хост. Хост лежит в одной группе, но может входить в сколько угодно наборов; на подключение это не влияет.',
  'No collections yet. Make one with “+” beside Collections in the host tree.':
    'Наборов пока нет. Создайте набор кнопкой «+» рядом с «Наборами» в дереве хостов.',
  'Only some of the hosts are in it': 'В набор входит только часть хостов',
  'Edit collection': 'Изменить набор',
  'Delete collection': 'Удалить набор',
  'Remove from collection': 'Убрать из набора',
  'A saved set of hosts, kept apart from the groups they live in — the same host can be in several. It survives closing the workspace, so you can reopen the whole set later.':
    'Сохранённый набор хостов, отдельный от групп, в которых они лежат, — один и тот же хост может быть в нескольких. Он переживает закрытие рабочей области, так что весь набор можно открыть заново.',
  'e.g. Friday release': 'например, пятничный релиз',
  "Worn by every host in this set. A host that has settings of its own keeps them; a host that does not takes these instead of its group's.":
    'Носит каждый хост в этом наборе. Хост со своими настройками сохраняет их; хост без них берёт эти вместо групповых.',
  'Empty for now — add hosts by ticking them in the tree and pressing Collect.':
    'Пока пусто — отметьте хосты в дереве и нажмите «Собрать».',
  'Hosts: {count}': 'Хостов: {count}',
  ' · {count} missing': ' · отсутствует: {count}',
  '{name} — no longer exists': '{name} — больше не существует',
  '“{name}” already exists': '«{name}» уже существует',
  'It holds {count} hosts. Saving again would otherwise leave you with two of them, so pick what to do — or change the name above to keep both.':
    'В нём хостов: {count}. Иначе после сохранения у вас окажется два таких набора, поэтому выберите, что делать, — или измените имя выше, чтобы оставить оба.',
  'Another collection is already called “{name}”. Two with the same name are allowed, but hard to tell apart.':
    'Набор с именем «{name}» уже есть. Два одноимённых допустимы, но их трудно различать.',
  'Replace its hosts': 'Заменить его хосты',
  'Add to it': 'Добавить в него',
  'Open in a new workspace ({count})': 'Открыть в новой рабочей области ({count})',
  'Open all in a new workspace ({count})': 'Открыть все в новой рабочей области ({count})',
  '{count} selected': 'Выбрано: {count}',
  'Broadcast on — typing goes to': 'Трансляция включена — ввод уходит в',
  '{included} of {total}': '{included} из {total}',
  'Password required': 'Нужен пароль',
  'Passphrase required': 'Нужна парольная фраза ключа',
  'A key locked with a passphrase that is not saved asks for it on connecting':
    'Для зашифрованного ключа без сохранённой фразы фразу спросят при подключении',
  'What this does': 'Что это',
  'Additional authentication': 'Дополнительная проверка',
  '⏎ open · ⇧⏎ tile · ⌥⏎ new workspace · Tab mark · ↑↓ move · esc close':
    '⏎ открыть · ⇧⏎ плиткой · ⌥⏎ в новой рабочей области · Tab отметить · ↑↓ выбор · esc закрыть',
  '{size} at {scale}%': '{size} при {scale}%',
  'budget {mpx} Mpx': 'бюджет {mpx} Мпикс',
  'terminals. Use the ⇉ checkbox in a pane to include or exclude it.':
    'терминалов. Флажок ⇉ на панели включает её в трансляцию или исключает.',
  '“{title}” is empty — open a host on the left to fill it.':
    '«{title}» пуста — откройте хост слева, чтобы её заполнить.',
  'Open tiled in one tab': 'Открыть плиткой в одной вкладке',
  'Open every host in a new workspace': 'Открыть все хосты в новой рабочей области',
  'Double-click to open the whole set in a new workspace':
    'Двойной щелчок — открыть весь набор в новой рабочей области',
  'Move up': 'Выше',
  'Move down': 'Ниже',
  'Your own sets of hosts, across any groups. Tick hosts above and press':
    'Ваши собственные наборы хостов, из любых групп. Отметьте хосты выше и нажмите',
  Collect: 'Собрать',
  ', or right-click a workspace and save it here.':
    ', либо щёлкните правой кнопкой по рабочей области и сохраните её сюда.',

  // Tunnels and monitoring
  Tunnels: 'Туннели',
  'No forwarding rules. Rules saved on a session start automatically when it connects.':
    'Правил проброса нет. Правила, сохранённые в сессии, запускаются автоматически при подключении.',
  Stop: 'Стоп',
  Start: 'Старт',
  'bind host': 'адрес привязки',
  port: 'порт',
  'target host': 'целевой адрес',
  Add: 'Добавить',
  'Ad-hoc tunnel': 'Разовый туннель',
  'Monitoring stopped — the host stopped answering':
    'Мониторинг остановлен — хост перестал отвечать',
  'Reading…': 'Чтение…',
  'Logged in as': 'Вошёл как',
  'Processor load': 'Загрузка процессора',
  'Processor load over the last readings': 'Загрузка процессора за последние замеры',
  'Memory in use': 'Занятая память',
  'Sent by the host': 'Отправлено хостом',
  'Received by the host': 'Получено хостом',
  Uptime: 'Время работы',
  '{mount} is {percent}% full': '{mount} заполнен на {percent}%',

  // Palettes
  'Go to host…': 'Перейти к хосту…',
  'Selected: {count} — ⏎ tabs, ⇧⏎ tiled in one, ⌥⏎ a new workspace':
    'Выбрано: {count} — ⏎ вкладками, ⇧⏎ плиткой в одной, ⌥⏎ в новой рабочей области',
  'Tab marks a host for opening several at once':
    'Tab отмечает хост, чтобы открыть несколько сразу',
  'No hosts yet.': 'Хостов пока нет.',
  'Nothing matches “{query}”.': 'Ничего не найдено по «{query}».',
  'Edit snippet': 'Изменить сниппет',
  'New snippet': 'Новый сниппет',
  'Search snippets…': 'Поиск сниппетов…',
  'Broadcast is on — terminals it runs in: {count}':
    'Трансляция включена — терминалов, где выполнится: {count}',
  'Runs in the focused terminal': 'Выполнится в активном терминале',
  'No snippets yet.': 'Сниппетов пока нет.',
  Edit: 'Изменить',
  '⏎ run · ⇧⏎ paste without running · ↑↓ move · esc close':
    '⏎ выполнить · ⇧⏎ вставить без выполнения · ↑↓ перемещение · esc закрыть',

  // Importing from ~/.ssh/config
  'Reading ~/.ssh/config…': 'Чтение ~/.ssh/config…',
  'No usable Host entries found in ~/.ssh/config.':
    'В ~/.ssh/config не найдено пригодных записей Host.',
  'Selected hosts become TerminalDeck sessions. Passwords aren’t stored in ssh config, so key-based entries use their IdentityFile and the rest fall back to the SSH agent.':
    'Выбранные хосты станут сессиями TerminalDeck. Пароли в ssh config не хранятся, поэтому записи с ключом используют свой IdentityFile, а остальные откатываются на агент SSH.',

  // Comparing two files
  Compare: 'Сравнить',
  Close: 'Закрыть',
  'what is on the host now': 'что на хосте сейчас',
  'what would replace it': 'что это заменит',
  'Reading both sides…': 'Чтение обеих сторон…',
  'This is not a text file, so there is nothing to compare line by line.':
    'Это не текстовый файл, поэтому сравнивать построчно нечего.',
  'One of the two is past the 2 MB comparison limit.':
    'Один из двух превышает предел сравнения в 2 МБ.',
  'One of the two is no longer there.': 'Одного из двух больше нет.',
  'Cannot be compared.': 'Сравнить не удаётся.',
  'The text is identical — only the line endings differ (CRLF against LF). Nothing else has changed.':
    'Текст совпадает — различаются только концы строк (CRLF против LF). Больше ничего не изменилось.',
  'added: {added}, removed: {removed}': 'добавлено: {added}, удалено: {removed}',
  ' — too large to align precisely, so it is shown as replaced':
    ' — слишком велико для точного сопоставления, поэтому показано как замена',
  'unchanged lines: {count}': 'неизменённых строк: {count}',
  '{count} more rows not drawn': 'ещё строк не отрисовано: {count}',
  'The two files are identical.': 'Файлы одинаковы.',
  'Nothing was imported. These hosts cannot go through their jump hosts as ~/.ssh/config says — put that right, or untick them:':
    'Ничего не импортировано. Эти хосты не могут подключиться через свои jump-хосты так, как сказано в ~/.ssh/config, — исправьте это или снимите с них отметку:',
  '{alias}: goes through {wanted}, but the jump host {hop} is {found}':
    '{alias}: подключается через {wanted}, а jump-хост {hop} — это {found}',
  '{alias}: its jump host {hop} is neither selected nor saved':
    '{alias}: jump-хост {hop} не выбран и не сохранён',
  '{alias}: {hop} is not reached through the jump host before it':
    '{alias}: к {hop} нет пути через предыдущий jump-хост в цепочке',
  'The replacement ends with a line break; the file on the host does not.':
    'Новая версия заканчивается переводом строки, а файл на хосте — нет.',
  'The file on the host ends with a line break; the replacement does not.':
    'Файл на хосте заканчивается переводом строки, а новая версия — нет.',

  // Transfers that would overwrite something
  'This transfer would overwrite itself': 'Эта передача перезаписала бы саму себя',
  'Two files in the batch land on the same destination. That normally means the local filesystem treats names as case-insensitive while the remote one does not. Whichever copied last would win and the other would be gone, so nothing is transferred.':
    'Два файла из пачки попадают в одно и то же место назначения. Обычно это значит, что локальная файловая система не различает регистр имён, а удалённая различает. Победил бы тот, что скопировался последним, а другой пропал бы, — поэтому не передаётся ничего.',
  'Uploading over {count} existing files': 'Отправка поверх существующих файлов: {count}',
  'Downloading over {count} existing files': 'Скачивание поверх существующих файлов: {count}',
  'Copying over {count} existing files': 'Копирование поверх существующих файлов: {count}',
  'Other files written as normal: {count}. ': 'Прочих файлов запишется как обычно: {count}. ',
  'Nothing is overwritten unless you say so here, and nothing is remembered for next time.':
    'Ничего не перезаписывается, пока вы не скажете об этом здесь, и на следующий раз ничего не запоминается.',
  'Skip all': 'Пропустить все',
  'Overwrite all': 'Перезаписать все',
  Skip: 'Пропустить',
  Overwrite: 'Перезаписать',
  new: 'новый',
  'there now': 'сейчас там',
  unknown: 'неизвестно',
  'See what is different before deciding': 'Посмотреть, чем отличаются, прежде чем решать',
  'Skipped either way': 'Пропускаются в любом случае',
  'a folder is already there — cannot be replaced by a file':
    'там уже папка — файлом её не заменить',
  'a symlink is already there — not written through':
    'там уже символическая ссылка — сквозь неё не пишем',
  'could not be read, so it is left alone': 'не удалось прочитать, поэтому оставлено как есть',
  'Transfer, replacing {count}': 'Передать, заменив: {count}',
  'Transfer, skipping all {count}': 'Передать, пропустив все: {count}',

  // Appearance and the terminal's own chrome
  'Cursor blink': 'Мигание курсора',
  Blinking: 'Мигает',
  Steady: 'Не мигает',
  Copy: 'Копировать',
  Paste: 'Вставить',
  'Select all': 'Выделить всё',
  'Find…': 'Найти…',
  'Previous (⇧⏎)': 'Предыдущее (⇧⏎)',
  'Next (⏎)': 'Следующее (⏎)',
  'Close (Esc)': 'Закрыть (Esc)',
  'Forward SSH agent to remote host': 'Пробрасывать агент SSH на удалённый хост',
  'Applies to this host’s terminals only. Anything left on “inherit” follows the group, and then Settings — so marking one production box red changes nothing else.':
    'Относится только к терминалам этого хоста. Всё, оставленное на «наследовать», следует за группой, а затем за настройками, — так что покрасив один боевой сервер в красный, вы не измените ничего больше.',

  // Local settings on an inventory node
  'Kept outside the repository and re-applied after every sync, so pulling never discards them. Leave a field blank to keep what the inventory says.':
    'Хранятся вне репозитория и применяются заново после каждой синхронизации, так что обновление их не теряет. Оставьте поле пустым, чтобы сохранить то, что говорит инвентарь.',
  'Everything in this group inherits what you set here.':
    'Всё в этой группе наследует то, что вы здесь зададите.',
  'not set in the inventory': 'в инвентаре не задано',
  'From above ({name})': 'Сверху ({name})',
  'Set here and nowhere else: this is never read from the repository. It is arbitrary code run on every connection, and honouring it from a repo would hand command execution to anyone able to commit there.':
    'Задаётся здесь и больше нигде: из репозитория это никогда не читается. Это произвольный код, выполняемый при каждом подключении, и, беря его из репозитория, вы отдали бы запуск команд любому, кто может туда коммитить.',
  'Use the repository’s colour': 'Использовать цвет репозитория',
  'Kept locally like everything else here, so a sync never takes it away.':
    'Хранится локально, как и всё здесь, поэтому синхронизация это не забирает.',
  'Hosts in this group inherit it.': 'Хосты в этой группе это наследуют.',
  'Inherit appearance from the inventory groups': 'Наследовать оформление от групп инвентаря',
  'Kept locally, so a sync never takes it away — including a gateway the repository does not know about.':
    'Хранится локально, поэтому синхронизация это не забирает, — включая шлюз, о котором репозиторий не знает.',
  'Inherit desktop settings from the inventory groups':
    'Наследовать настройки рабочего стола от групп инвентаря',
  'Connects as': 'Подключается как',
  '(no user)': '(без пользователя)',
  using: 'через',
  'via {name}': 'через {name}',
  'a jump host': 'промежуточный хост',
  'Remove override': 'Удалить переопределение',

  // Saved accounts, and opening one host several times over.
  'Its own saved login': 'Его собственная сохранённая учётная запись',
  'No accounts saved yet': 'Учётных записей пока нет',
  'Manage accounts…': 'Управление учётными записями…',
  'Connect as…': 'Подключиться с помощью другой учётной записи…',
  'Connect several times…': 'Подключиться несколько раз…',
  'Connect in console mode': 'Подключиться в режиме консоли',
  console: 'консоль',
  'Right-click a Windows host and choose “Connect in console mode” for the /admin session':
    'Правый клик по Windows-хосту → «Подключиться в режиме консоли» открывает сессию /admin',
  Accounts: 'Учётные записи',
  'Saved accounts': 'Сохранённые учётные записи',
  'Logins kept on their own, so a host can be reached as somebody else without being edited: right-click a host and choose “Connect as…”. A host signs in with one by default only when its dialog or a group above it picks one.':
    'Логины сами по себе: к хосту можно подключиться под другим пользователем, не изменяя сам хост, — нажмите на хост правой кнопкой и выберите «Подключиться с помощью другой учётной записи…». По умолчанию хост входит под учётной записью, только если её выбрали в его диалоге или в группе над ним.',
  'A sync adds one for each login an inventory states, marked as from the inventory: type its password once, and every inventory host that signs in as that login with no password of its own uses it.':
    'Синхронизация добавляет по записи на каждый логин из инвентаря, с пометкой «из инвентаря»: введите пароль один раз, и его возьмёт каждый хост инвентаря, который входит под этим логином и не хранит своего пароля.',
  'Made by a sync for a login an inventory states. Its hosts take only the password from here, so the username and the method stay as they are.':
    'Создана синхронизацией для логина из инвентаря. Хосты берут отсюда только пароль, поэтому имя пользователя и способ входа не меняются.',
  'No accounts saved yet.': 'Учётных записей пока нет.',
  'asks for the password': 'пароль спрашивается при подключении',
  'Add an account': 'Добавить учётную запись',
  'New account': 'Новая учётная запись',
  'Edit account': 'Изменить учётную запись',
  'What it is called in the menus — “domain admin”, “root”, “svc-backup”.':
    'Как она называется в меню — «доменный админ», «root», «svc-backup».',
  'Sent as typed. Either Windows spelling works — a NetBIOS domain and account, or a user principal name — and each is carried across the way the far end expects.':
    'Передаётся как введено. Подходит любая из двух записей Windows — домен NetBIOS с учётной записью или имя участника-пользователя (UPN); каждая передаётся так, как её ждёт та сторона.',
  'A password is saved for this account': 'Для этой учётной записи сохранён пароль',
  'Nothing is saved — you will be asked when you connect':
    'Ничего не сохранено — пароль спросят при подключении',
  'An account needs a name and a username': 'Учётной записи нужны название и имя пользователя',
  'Delete the account “{name}”?': 'Удалить учётную запись «{name}»?',
  'Its password is deleted with it. Sessions already open are not affected.':
    'Её пароль удаляется вместе с ней. На уже открытые сессии это не влияет.',
  'Accounts are stored the way hosts are: the file holds a name and a reference, and the password itself lives in the vault. They travel with a backup export, and their passwords only when credentials are included in it.':
    'Учётные записи хранятся так же, как хосты: в файле лежат название и ссылка, а сам пароль — в хранилище. Они переносятся вместе с резервной копией, а их пароли — только если в неё включены учётные данные.',
  'Connect several times': 'Подключиться несколько раз',
  'How many': 'Сколько окон',
  Account: 'Учётная запись',
  'Applies to these windows only. The host keeps the login it is saved with, and every other connection to it is unaffected.':
    'Действует только для этих окон. Хост сохраняет свою учётную запись, остальные подключения к нему не меняются.',
  'Open them': 'Открыть',
  'As separate tabs here': 'Отдельными вкладками здесь',
  'Tiled into one tab': 'Плиткой в одной вкладке',
  'In a workspace of their own': 'В отдельной рабочей области',
  'Each window is a connection of its own, so the host sees as many sessions as you ask for.':
    'Каждое окно — отдельное подключение, поэтому хост увидит столько сессий, сколько вы запросили.',
  'Settings → Accounts keeps logins that belong to no host in particular':
    '«Настройки → Учётные записи» хранят логины, не привязанные ни к одному хосту',
  'Give each one a name, a username, and a password, a key or the agent':
    'У каждой есть название, имя пользователя и пароль, ключ или агент',
  'Leave the password empty to be asked for it every time it is used':
    'Оставьте пароль пустым — его будут спрашивать при каждом подключении',
  'Right-click a host and choose “Connect as…” to reach it as one of them':
    'Правый клик по хосту и «Подключиться с помощью другой учётной записи…» — и вы под ней',
  'That applies to the new tab alone; the host keeps the login it is saved with':
    'Это касается только новой вкладки; хост сохраняет свою учётную запись',
  'The pane is named after the account, so a window signed in as somebody else says so':
    'Панель называется по учётной записи, поэтому видно, под кем открыто окно',
  'Reconnecting a pane signs in as the same account again':
    'Переподключение панели снова входит под той же учётной записью',
  'Only who you are is replaced: the port, jump host and gateway stay the host’s own':
    'Заменяется только то, кем вы входите: порт, промежуточный хост и шлюз остаются хостовыми',
  'A gateway set to use the host’s credentials is offered the chosen account too':
    'Шлюзу, настроенному на учётные данные хоста, предлагается и выбранная запись',
  'The jump hosts on the way are still reached as they are configured to be':
    'Промежуточные хосты по пути по-прежнему открываются так, как настроены',
  'Works the same for a desktop and for an inventory host':
    'Работает одинаково для рабочего стола и для хоста из инвентаря',
  'Passwords live in the vault, exactly as a host’s does':
    'Пароли лежат в хранилище — ровно так же, как пароль хоста',
  'Accounts travel with a backup; their passwords only if credentials are included':
    'Учётные записи переносятся резервной копией, а их пароли — только если включены учётные данные',
  'Opening a host several times': 'Открыть хост несколько раз',
  'Right-click a host and choose “Connect several times…”':
    'Правый клик по хосту и «Подключиться несколько раз…»',
  'Say how many windows, as which account, and where they should land':
    'Укажите число окон, учётную запись и куда их открыть',
  'Separate tabs, tiled into one tab, or a workspace of their own':
    'Отдельными вкладками, плиткой в одной вкладке или в своей рабочей области',
  'Each window is a connection of its own, numbered so they can be told apart':
    'Каждое окно — отдельное подключение, пронумерованное, чтобы их различать',
  'Twenty at once is the limit — every one of them is a real login on the far end':
    'Больше двадцати за раз нельзя — каждое это настоящий вход на той стороне',
  ', {accounts} saved accounts': ', учётных записей: {accounts}',
  'A desktop with the focus takes every shortcut this app owns, ⌘W and Ctrl+W included':
    'Рабочий стол в фокусе забирает все собственные сочетания приложения, включая ⌘W и Ctrl+W',
  'So a key aimed at the far machine cannot close a tab on this one instead':
    'Чтобы клавиша, адресованная удалённой машине, не закрывала вкладку на этой',
  'Nothing is held back: F11 and holding Escape are the way out, and neither is a shortcut':
    'Ничего не удерживается: выход — F11 или удержание Escape, ни то ни другое не является сочетанием',
  'Click outside the desktop and this app has its shortcuts back':
    'Щёлкните вне рабочего стола, и сочетания приложения снова работают',
  '⌘Q and ⌘Tab stay with macOS in a window, and go to the session in full screen':
    '⌘Q и ⌘Tab остаются за macOS в окне и уходят в сеанс в полном экране',
  'Letters are typed in this machine’s layout: switch it here, with fn on a Mac':
    'Буквы печатаются в раскладке этого компьютера: переключайте её здесь, на маке — fn',
  'The far side’s language follows: it starts in this one and Alt+Shift keeps it level':
    'Язык той стороны следует за этим: сеанс начинается с него, а Alt+Shift держит их вровень',
  'The mark on a desktop’s bar is the language letters go in; click it if Windows disagrees':
    'Метка на панели стола — язык, на котором уходят буквы; нажмите её, если Windows показывает другой',
  'On Windows keys go as keys, as in mstsc: Alt+Shift or Ctrl+Shift switches the desktop itself':
    'На Windows клавиши идут клавишами, как в mstsc: Alt+Shift или Ctrl+Shift переключает язык на самом столе',
  'The same language shows large over the desktop on fn and on coming back to it':
    'Тот же язык крупно появляется поверх стола при нажатии fn и при возвращении в стол',
  'Changed over there by hand, the two can swap round; ⌥⇧ there puts them back':
    'Если сменить язык там вручную, они могут поменяться местами; ⌥⇧ там всё вернёт',
  'Shortcuts, arrows and the keypad still go as keys; turn it off per host for games':
    'Сочетания, стрелки и цифровой блок по-прежнему идут клавишами; для игр выключается на хосте',
  'The size this desktop asked for, and what the server gave back.':
    'Размер, который запросил этот рабочий стол, и то, что вернул сервер.',
  'The pane toolbar goes entirely, so the desktop is the size of the display':
    'Панель инструментов убирается совсем, и стол становится размером с экран',
  'There is nothing of this app over the picture — the top edge belongs to the far side':
    'Ничего от этого приложения поверх картинки нет — верхний край принадлежит той стороне',
  'On a Mac ⌘Tab is the Alt+Tab over there in full screen, and ⌥Tab is too':
    'На маке в полном экране Alt+Tab той стороны — это ⌘Tab, а также ⌥Tab',
  'macOS gets its shortcuts back on leaving; a three-finger swipe still works':
    'При выходе сочетания возвращаются к macOS; свайп тремя пальцами работает всегда',
  'Only ⌘Tab is taken: screenshots, fn and Spotlight stay with macOS':
    'Забирается только ⌘Tab: скриншоты, fn и Spotlight остаются за macOS',
  'Groups to take from the repository': 'Какие группы взять из репозитория',
  'Ticking a group takes its subgroups too. Only what is ticked appears in “{folder}” — anything untied here is left in the repository, not deleted from it.':
    'Отметка на группе берёт и её подгруппы. В «{folder}» попадает только отмеченное — снятое здесь остаётся в репозитории, а не удаляется из него.',
  'This repository holds no groups.': 'В этом репозитории нет групп.',
  'Include hosts of child groups': 'Учитывать хосты дочерних групп',
  'A group also brings the hosts of every group beneath it, the way Ansible counts them — including a child whose hosts are listed elsewhere in the inventory.':
    'Группа берёт и хосты всех вложенных в неё групп, как их считает Ansible, — даже если хосты дочерней группы перечислены в другом месте инвентаря.',
  'Arrange hosts in group folders': 'Разложить хосты по папкам групп',
  'Keep the selected group hierarchy inside this folder. Hosts belonging to several groups appear in each of them.':
    'Сохранить вложенность выбранных групп внутри этой папки. Хосты из нескольких групп будут видны в каждой из них.',
  'File access': 'Доступ к файлам',
  'File transfer method': 'Способ передачи файлов',
  'Shell launch command': 'Команда запуска оболочки',
  'Enter a single-line shell launch command.': 'Введите команду запуска оболочки в одну строку.',
  'Linux server with scp and GNU coreutils/find required. The command must allow non-interactive execution; sudo password prompts are not supported. Applies to files after reconnecting, independently of the terminal login.':
    'Нужен Linux-сервер с scp и GNU coreutils/find. Команда должна выполняться без диалога: запрос пароля sudo не поддерживается. Применяется к файлам после переподключения, независимо от входа в терминал.',
  'Could not work out what Apply would remove, so it waits: {error}':
    'Не удалось выяснить, что удалит «Применить», поэтому оно недоступно: {error}',
  'Local settings of groups left out go as well, with any password saved on them: {groups}':
    'Вместе с ними удаляются и локальные настройки исключённых групп, включая сохранённые на них пароли: {groups}',
  'Check again': 'Проверить снова',
  'Select none': 'Снять всё',
  '{count} new since the last sync': 'Новых с прошлой синхронизации: {count}',
  'Gone from the repository, and about to go from this folder: {groups}':
    'Исчезли из репозитория и будут убраны из папки: {groups}',
  '{count} hosts will disappear from this folder: {hosts}':
    'Из папки исчезнут хосты ({count}): {hosts}',
  '{count} of them have local settings, which go with them — including any password saved for them here.':
    'У {count} из них есть локальные настройки — они удалятся вместе с ними, включая сохранённые здесь пароли.',
  'Revision {revision}, {count} inventory files read':
    'Ревизия {revision}, прочитано файлов инвентаря: {count}',
  '{count} inventory files read': 'Прочитано файлов инвентаря: {count}',
  'Applying…': 'Применяем…',
  Apply: 'Применить',
  'This folder can mirror an Ansible inventory out of a repository. The hosts it brings in are shown alongside anything you put in the folder yourself, and are refreshed only when you ask for it.':
    'Эта папка может отражать инвентарь Ansible из репозитория. Приехавшие хосты показываются рядом с тем, что вы положили в папку сами, и обновляются только по вашей команде.',
  'Mirror an inventory from a git repository': 'Отражать инвентарь из git-репозитория',
  'Cloned read-only through your system git, so your existing SSH keys or credential helper are used and nothing is ever pushed back. A path may be a file or a directory of *.yml files, read one level deep; leave it empty to scan the repository root.':
    'Клонируется только на чтение через системный git, поэтому используются ваши SSH-ключи и помощник учётных данных, и ничего никогда не отправляется обратно. Путь может быть файлом или каталогом с *.yml, который читается на один уровень вглубь; оставьте пустым, чтобы просмотреть корень репозитория.',
  'Nothing is fetched on its own: use “Sync with git…” on the folder, and choose there which groups to take. What was taken last time is kept on this machine and shown as soon as the window opens.':
    'Само ничего не скачивается: вызовите «Синхронизировать с git…» на папке и выберите там, какие группы взять. Взятое в прошлый раз хранится на этой машине и показывается сразу при открытии окна.',
  'Saving now unties this folder: the hosts it mirrored disappear, along with the local settings and passwords kept for them. The repository itself is untouched.':
    'Сохранение отвяжет эту папку: отражённые хосты исчезнут вместе с локальными настройками и сохранёнными для них паролями. Сам репозиторий не трогается.',
  'Reset local settings': 'Сбросить локальные настройки',
  'Sync with git…': 'Синхронизировать с git…',
  'Open in browser': 'Открыть в браузере',
  'From the repository this folder mirrors · double-click to connect · drag into a collection':
    'Из репозитория, который отражает эта папка · двойной клик — подключиться · перетащите в набор, чтобы добавить',
  'Settings kept here, over what the repository says':
    'Настройки, которые хранятся здесь поверх того, что говорит репозиторий',
  'Reading the repository…': 'Читаем репозиторий…',
  'A Sessions folder tied to git': 'Папка на вкладке «Сессии», привязанная к git',
  'Edit any folder of your own in the tree and point it at a repository':
    'Откройте любую свою папку в дереве и укажите ей репозиторий',
  'Its hosts land in the folder as one list by default, however deeply the inventory nests them':
    'По умолчанию его хосты ложатся в папку одним списком, как бы глубоко их ни вложил инвентарь',
  'They sit beside your own sessions, which can stay in the same folder':
    'Они стоят рядом с вашими сессиями, которые могут лежать в той же папке',
  'A host named by several Ansible groups appears once — it is one host':
    'Хост, названный в нескольких группах Ansible, показывается один раз — это один хост',
  'The groups are still read: they are where a host\u2019s settings and group_vars come from':
    'Группы всё равно читаются: из них берутся настройки хоста и group_vars',
  'Nothing is fetched on its own — the folder is read from disk when the window opens':
    'Само ничего не скачивается — при открытии окна папка читается с диска',
  'Sync with git… in the folder’s menu goes to the repository':
    '«Синхронизировать с git…» в меню папки идёт в репозиторий',
  'Open in browser in the folder’s menu shows the inventory on the repository’s web page':
    '«Открыть в браузере» в меню папки показывает инвентарь на веб-странице репозитория',
  'Every sync asks which groups to take; ticking a group takes its subgroups':
    'Каждая синхронизация спрашивает, какие группы взять; отметка на группе берёт и подгруппы',
  'Groups that appeared since last time arrive ticked and marked new':
    'Появившиеся с прошлого раза группы приходят отмеченными и с пометкой «новая»',
  'A subgroup you untick stays unticked — it is not offered again as new':
    'Снятая вами подгруппа остаётся снятой — как новую её больше не предлагают',
  'Include hosts of child groups: a group brings every host beneath it, children found by name as Ansible does':
    '«Учитывать хосты дочерних групп»: группа берёт все хосты под собой, дочерние группы ищутся по имени, как у Ansible',
  'An unticked group still gives its hosts its settings, each read in its own place':
    'Неотмеченная группа всё равно отдаёт хостам свои настройки, каждая на своём месте',
  'A link inside the folder you chose is never written through, even told to overwrite':
    'Через ссылку внутри выбранной папки ничего не пишется, даже при «Заменить»',
  'A file changed while the transfer ran is kept as it is and reported, not replaced':
    'Файл, изменившийся во время передачи, остаётся как есть, и об этом сообщается',
  'The portable Windows build points to the download page instead: an installer would not replace it':
    'Переносная сборка для Windows вместо этого ведёт на страницу загрузки: установщик её не заменил бы',
  'A vars file may have no extension, or be .yml, .yaml or .json, as Ansible takes it':
    'Файл переменных может быть без расширения, .yml, .yaml или .json — как у Ansible',
  'A host range such as web[01:03].example.com becomes the hosts it names':
    'Диапазон вроде web[01:03].example.com превращается в хосты, которые он называет',
  'A gateway’s use policy is shown, and connecting goes on once you accept it':
    'Политика использования шлюза показывается, и подключение продолжается, когда вы её примете',
  'A new file takes its source’s permissions, as scp does: a 0600 key stays private':
    'Новый файл получает права исходного, как у scp: ключ с правами 0600 остаётся закрытым',
  'Downloading a link to a folder downloads the folder':
    'Скачивание ссылки на папку скачивает саму папку',
  'A path typed there may start with ~, or ~user where the server allows it':
    'Набранный там путь может начинаться с ~, а где сервер позволяет — и с ~user',
  'Inside a folder, a link to a file goes as the file, both ways; a link to a folder is left out':
    'Внутри папки ссылка на файл передаётся как сам файл, в обе стороны; ссылка на папку пропускается',
  'A save made just before its tab or connection closes is still sent':
    'Сохранение, сделанное перед самым закрытием вкладки или соединения, всё равно отправляется',
  'A copy that could not be sent is kept and listed when you quit, not deleted':
    'Копия, которую не удалось отправить, сохраняется и показывается при выходе, а не удаляется',
  'Switched to another protocol there, a host drops the inventory’s port for the new default':
    'Переключённый там на другой протокол хост забывает порт из инвентаря и берёт порт по умолчанию',
  'A group written in several places or files is one group, as Ansible reads it':
    'Группа, описанная в нескольких местах или файлах, — одна группа, как у Ansible',
  'group_vars and host_vars win over the vars written in the inventory itself':
    'group_vars и host_vars побеждают переменные, записанные в самом инвентаре',
  'ansible_ssh_user and the other ansible_ssh_* spellings win over the plain ones':
    'ansible_ssh_user и другие написания ansible_ssh_* побеждают обычные',
  '{{ whoami }} in a login or key path is your account on this machine':
    '{{ whoami }} в логине или пути к ключу — ваша учётная запись на этой машине',
  "lookup('env', 'USER') or 'USERNAME' means the same, and | lower lowers it":
    "lookup('env', 'USER') или 'USERNAME' значат то же, а | lower переводит в нижний регистр",
  'Quote a value that starts with {{, or the file is not read at all':
    'Значение, начинающееся с {{, берите в кавычки, иначе файл не прочитается вовсе',
  'Any other Jinja template or a vault value is skipped, and the setting is inherited instead':
    'Другие шаблоны Jinja и значения vault пропускаются, и настройка наследуется',
  'A host’s own vars written in several files come from the one read last':
    'Собственные переменные хоста, записанные в нескольких файлах, берутся из прочитанного последним',
  'So are those of a group left out, and the dialog names those groups too':
    'Как и у неотмеченной группы — диалог называет и такие группы',
  'Host * and other pattern blocks give the hosts they match their login, port and jump host':
    'Блоки-шаблоны вроде Host * отдают подходящим хостам логин, порт и бастион',
  'A login or port in ProxyJump must be the jump host’s own, or nothing is imported':
    'Логин или порт в ProxyJump должны совпадать с теми, что у самого бастиона, иначе ничего не импортируется',
  'A collection, a saved layout or a split brings such a desktop forward instead':
    'Коллекция, сохранённая раскладка или разделение панели выводят такой рабочий стол вперёд',
  'What has left the repository leaves the folder, and the dialog says what goes':
    'Ушедшее из репозитория уходит из папки, и диалог говорит, что именно',
  'Local settings and passwords kept for a host that goes are deleted with it':
    'Локальные настройки и пароли уходящего хоста удаляются вместе с ним',
  'Nothing on disk changes until you press Apply; Cancel leaves the folder as it was':
    'До нажатия «Применить» на диске ничего не меняется; «Отмена» оставляет папку как была',
  'Read-only, like the Inventory section: nothing is ever pushed back':
    'Только чтение, как и раздел «Инвентарь»: обратно никогда ничего не отправляется',
  'A backup carries the repository and the chosen groups, not the mirrored hosts':
    'Резервная копия несёт репозиторий и выбранные группы, но не сами отражённые хосты',
  'Several folders can read one repository: it is cloned once, and each folder takes its own paths out of it — production from one inventory file, staging from another. A repository is offered in the list here after its first successful sync.':
    'Один репозиторий могут читать несколько папок: он клонируется один раз, и каждая папка берёт из него свои пути — продакшн из одного файла инвентаря, стенд из другого. Репозиторий появляется в списке здесь после первой удачной синхронизации.',
  'Another repository…': 'Другой репозиторий…',
  'A repository used once is offered to every folder made afterwards':
    'Однажды использованный репозиторий предлагается всем папкам, созданным потом',
  'Two folders on one repository share a clone and read their own paths from it':
    'Две папки на одном репозитории делят клон и читают из него свои пути',
  'Drag by the edge of a row to sort · drop onto a folder to put it inside · onto a collection to add its hosts':
    'Тяните за край строки, чтобы отсортировать · бросьте на папку, чтобы вложить внутрь · на набор — добавить в него её хосты',
  'A group sorts the same way: its edges are the gaps, its middle means inside':
    'Группа сортируется так же: края строки — это промежутки, середина означает «внутрь»',
  '{user}, the account on this machine': '{user} — учётная запись на этой машине',
  'That includes the login: blank takes the group\u2019s, or your account on this machine':
    'Это касается и логина: пустое поле берёт логин группы или вашу учётную запись на этой машине',
  'On Windows and Linux read ⌘ as Ctrl+Shift — plain Ctrl belongs to the shell.':
    'На Windows и Linux читайте ⌘ как Ctrl+Shift — голый Ctrl принадлежит шеллу.',
  'Split the pane downwards; Ctrl+Shift+E off a Mac':
    'Разделить панель по горизонтали; вне мака — Ctrl+Shift+E',
  'Master password must be at least 8 characters': 'Мастер-пароль должен быть не короче 8 символов',
  'Passwords do not match': 'Пароли не совпадают',
  'Welcome to TerminalDeck': 'Добро пожаловать в TerminalDeck',
  'Create a master password to protect your saved SSH credentials. This password never leaves your machine.':
    'Придумайте мастер-пароль, который защитит сохранённые учётные данные SSH. Этот пароль никогда не покидает вашу машину.',
  'Confirm password': 'Повторите пароль',
  'Create vault': 'Создать хранилище',
  'Failed to unlock': 'Не удалось разблокировать',
  'Enter your master password to unlock saved sessions.':
    'Введите мастер-пароль, чтобы разблокировать сохранённые сессии.',
  Unlock: 'Разблокировать',
  '+ Session': '+ Сессия',
  '+ Group': '+ Группа',
  'A locked app opens nothing new: no session, no desktop, no remote file listing':
    'Заблокированное приложение ничего не открывает: ни сессию, ни рабочий стол, ни список удалённых файлов',
  'Open sessions stay connected behind the lock, and the keyboard cannot reach them':
    'Открытые сессии остаются подключёнными за блокировкой, и клавиатура до них не достаёт',
  // Confirmations for deleting hosts and groups, and closing a workspace.
  'Delete “{name}”?': 'Удалить «{name}»?',
  'Delete these hosts: {count}?': 'Удалить эти хосты: {count}?',
  'This cannot be undone.': 'Это действие нельзя отменить.',
  'Delete the group “{name}”?': 'Удалить группу «{name}»?',
  'Its hosts move up a level and are kept: {count}.':
    'Её хосты переместятся на уровень выше и сохранятся: {count}.',
  'Hosts mirrored from git go with it, along with the local settings and passwords kept for them: {count}.':
    'Хосты из git удаляются вместе с ней, как и сохранённые для них локальные настройки и пароли: {count}.',
  'Close “{title}”? Its terminals will disconnect: {count}.':
    'Закрыть «{title}»? Терминалы будут отключены: {count}.',
  // Where an inherited value comes from. It is put into other sentences as
  // {source}, so it was English in the middle of a Russian one.
  'inherited from {name}': 'унаследованный от «{name}»',
  '(blank keeps the one {source})': '(если оставить пустым, останется {source})',
  'Name is required': 'Нужно указать имя',
  'Take the password or token out of the repository address: git gets it from its credential helper':
    'Уберите пароль или токен из адреса репозитория: git берёт их из своего хранилища учётных данных',
  'A repository address is required': 'Нужно указать адрес репозитория',
  'Name and repository URL are required': 'Нужно указать имя и адрес репозитория',
  '(saved on this group)': '(сохранён на этой группе)',
  '(leave blank to keep or inherit)': '(оставьте пустым, чтобы сохранить или унаследовать)',
  '(saved here, and it overrides the inventory)': '(сохранён здесь и перебивает inventory)',
  '(leave blank to keep the current one)': '(оставьте пустым, чтобы сохранить текущий)',
  'A sync adds one for each login an inventory signs in with by password, marked “from the inventory”':
    'Синхронизация добавляет запись на каждый логин, под которым инвентарь входит по паролю, с пометкой «из инвентаря»',
  'Type its password once, and every inventory host signing in as that login uses it':
    'Введите её пароль один раз — его возьмёт каждый хост инвентаря, входящий под этим логином',
  'Only the password is taken: who signs in and how stay as the inventory says':
    'Берётся только пароль: под кем и как входить, по-прежнему решает инвентарь',
  'A password saved on the host or on a group above it still wins':
    'Пароль, сохранённый на хосте или на группе над ним, по-прежнему важнее',
  'Deleted, it comes back empty on the next sync while the inventory names its login':
    'Удалённая запись вернётся пустой при следующей синхронизации, пока инвентарь называет её логин',
  'Each login it states for a password gets a saved account to keep that password in':
    'Для каждого логина, под которым он входит по паролю, заводится учётная запись, где этот пароль хранится',
  '(blank takes the password from the account {name})':
    '(пустое поле — пароль из учётной записи {name})',
  // Where an inherited look comes from, and the verbs for a selection of hosts.
  'the group {name}': 'группы «{name}»',
  Tile: 'Плиткой',
  Workspace: 'Рабочая область',
  'the settings': 'настроек',
  'Add to “{name}”': 'Добавить в «{name}»',
  // The settings kept locally for a host from a repository.
  'from the inventory': 'из инвентаря',
  'the inventory': 'инвентаря',
  'This password is kept locally for this host alone, so nothing set on a group above it is used.':
    'Этот пароль хранится локально только для этого хоста, поэтому заданное на группах выше не используется.',
  'On save this password is forgotten, and the host is asked for one on connect.':
    'При сохранении пароль будет забыт, и хост запросит его при подключении.',
  'Default account': 'Учётная запись по умолчанию',
  'A saved account from Settings → Accounts. Its login and password are used instead of the fields below, and hosts inside a folder inherit it unless they name a login or an account of their own.':
    'Сохранённая учётная запись из «Настройки → Учётные записи». Её логин и пароль используются вместо полей ниже, а хосты внутри папки наследуют её, если у них нет своего логина или своей учётной записи.',
  'Inherit ({account}, from {group})': 'Наследовать ({account}, из «{group}»)',
  'None — the login below': 'Не задана — логин ниже',
  '(deleted account)': '(учётная запись удалена)',
  'Used by the SSH hosts in this group. Anything left blank is inherited from the parent group.':
    'Для SSH-хостов этой группы. Всё, что оставлено пустым, наследуется от родительской группы.',
  'from the account {name}': 'из учётной записи «{name}»',
  'Used by the RDP hosts in this group. With no login of its own here, an RDP host signs in with the SSH login above, as it always has.':
    'Для RDP-хостов этой группы. Если свой логин здесь не задан, RDP-хост входит с логином из блока SSH, как и раньше. Шлюз, указанный здесь, достаёт до каждого RDP-хоста группы.',
  'as for SSH: {user}': 'как в SSH: {user}',
  'Saved on this group': 'Сохранён на этой группе',
  'Add {count} hosts to a collection…': 'Добавить хосты в набор ({count})…',
  'Add to collection…': 'Добавить в набор…',
  'Open groups only by their arrow': 'Раскрывать группы только по стрелке',
  'Off, a click anywhere on the row opens and closes a group.':
    'Иначе группа раскрывается щелчком в любом месте строки.',
  'Double-click on an open host goes to its tab':
    'Двойной клик по открытому хосту — переход на его вкладку',
  'Double-click on a connected host reconnects it':
    'Двойной клик по подключённому хосту — переподключение',
  'For terminals and desktops alike.': 'И для терминалов, и для рабочих столов.',
  'Double-click on a tab reconnects it': 'Двойной клик по вкладке — переподключение',
  'The pane in front in the tab, connected or dropped.':
    'Активная панель вкладки — подключённая или отвалившаяся.',
  'A host that has dropped is reconnected by a double-click either way. A terminal reaches its open tab only while the setting above is on; off, a double-click opens another tab and nothing is reconnected. A terminal starts a new shell, and whatever ran in the old one ends with it. A desktop signs in again to the same Windows session, so what was open on it stays open.':
    'Отвалившийся хост двойной клик переподключает в любом случае. Терминал попадает в свою открытую вкладку, только пока включена настройка выше; без неё двойной клик открывает ещё одну вкладку и ничего не переподключает. Терминал запускает новую оболочку, и всё, что работало в старой, завершается вместе с ней. Рабочий стол заново входит в тот же сеанс Windows, так что открытое в нём остаётся открытым.',
  'A workspace for each group': 'Отдельная рабочая область для каждой группы',
  'A host opens in a workspace named after its group.':
    'Хост открывается в рабочей области с именем своей группы.',
  'Off, a host opened from the tree goes to an ordinary workspace — the one in front, unless that one is a set’s. A host opened from a set goes to the set’s workspace either way.':
    'Когда выключено, хост из дерева открывается в обычной рабочей области — в той, что впереди, если она не принадлежит набору. Хост, открытый из набора, в любом случае уходит в область набора.',
  '“Open another tab” in the host’s menu still opens a second one. A desktop is never opened twice for one account, whatever this says: Windows keeps one session per user, and a second tab would take it from the first.':
    '«Открыть ещё одну вкладку» в меню хоста по-прежнему открывает вторую. Рабочий стол под одной учётной записью дважды не открывается в любом случае: в Windows у пользователя один сеанс, и вторая вкладка отобрала бы его у первой.',
  'Open another tab': 'Открыть ещё одну вкладку',
  'Show the host of the tab in front': 'Показывать в дереве хост активной вкладки',
  'Selects it in the tree and scrolls to it.': 'Выделяет его и прокручивает дерево к нему.',
  'Row height': 'Высота строки',
  'How close together hosts and groups sit in the left panel. {px} px is the usual height; lower packs a long list onto one screen.':
    'Насколько плотно стоят хосты и группы в левой панели. {px} px — обычная высота; меньше — длинный список помещается на один экран.',
  'No lower than {px} px with names this large.': 'С такими крупными именами — не ниже {px} px.',
  'Host names': 'Имена хостов',
  'Group names': 'Имена групп',
  'The font and its size. {px} is the usual size.': 'Шрифт и его размер. Обычный размер — {px}.',
  'The font and its size, for groups and collections alike. {px} is the usual size.':
    'Шрифт и его размер — для групп и наборов. Обычный размер — {px}.',
  'Interface font': 'Шрифт интерфейса',
  Proportional: 'Пропорциональные',
  Monospaced: 'Моноширинные',
  Smaller: 'Меньше',
  Larger: 'Больше',
  'Colour of coloured rows': 'Заливка цветных строк',
  'Fading from the edge': 'Градиент от левого края',
  'Even and faint, across the row': 'Ровная и лёгкая, на всю строку',
  'A stripe of the colour down the left edge': 'Цветная полоса у левого края',
  'Name open hosts in bold': 'Открытые хосты жирным шрифтом',
  'An open host’s name is in bold as well, so it stands out on a coloured row':
    'Имя открытого хоста к тому же набрано жирным — его видно и на цветной строке',
  'Settings → Tree and tabs takes away the edge, or the bold':
    'В Настройках → Дерево и вкладки можно убрать полосу или жирный шрифт',
  'Settings → About shows the version and asks for an update on the spot':
    'Настройки → О программе показывают версию и сразу проверяют обновления',
  'What’s new': 'Что нового',
  'No release notes.': 'Заметок к выпуску нет.',
  'Updated to {version}.': 'Приложение обновлено до {version}.',
  'After an update a plate above the window says what came with it':
    'После обновления плашка над окном рассказывает, что в нём нового',
  // Help: its pages and the parts they are cut into
  'Search results': 'Результаты поиска',
  'Keyboard shortcuts': 'Сочетания клавиш',
  'Search the help': 'Поиск по справке',
  'Nothing found.': 'Ничего не найдено.',
  Basics: 'Основы',
  'Hosts and groups': 'Хосты и группы',
  'The tree': 'Дерево',
  'Opening a host': 'Открытие хоста',
  'From the command line': 'Из командной строки',
  'Opens a saved or inventory host from a console, by name, FQDN or IP':
    'Открывает сохранённый или инвентарный хост из консоли — по имени, FQDN или IP',
  'A running copy opens it; a closed one starts, asks for the master password, then opens it':
    'Запущенная копия открывает его сразу; закрытая запускается, спрашивает мастер-пароль и потом открывает',
  'A short name finds its FQDN and the other way round; DNS is asked when neither fits':
    'Короткое имя находит FQDN и наоборот; если не подходит ни то ни другое, спрашивается DNS',
  'Several that fit are offered to choose from; one it does not know is said to be unknown':
    'Если подходит несколько — предлагается выбор; незнакомый хост — так и сказано, что не найден',
  '-s more than once opens each of them': 'Несколько -s открывают каждый из хостов',
  'The Windows installer puts the program on your PATH; a console opened before it does not see it':
    'Установщик для Windows добавляет программу в PATH; консоль, открытая раньше, её не видит',
  'Several hosts fit “{query}” — choose the one to open':
    'Под «{query}» подходит несколько хостов — выберите, какой открыть',
  '“{query}” is not among the saved hosts or the inventories, by name, address or what DNS says it is.':
    '«{query}» нет среди сохранённых хостов и в инвентарях — ни по имени, ни по адресу, ни по тому, что говорит о нём DNS.',
  'Several at once': 'Несколько сразу',
  'Sorting by dragging': 'Порядок перетаскиванием',
  'What a group passes on': 'Что даёт группа',
  'Finding a host': 'Поиск хоста',
  Tabs: 'Вкладки',
  Panes: 'Панели',
  'Making one': 'Как собрать',
  'Opening one': 'Как открыть',
  'Look and credentials': 'Оформление и учётные данные',
  Connections: 'Подключения',
  'Moving around': 'Навигация',
  'Following the terminal': 'Следом за терминалом',
  Transfers: 'Передача файлов',
  'Editing and comparing': 'Правка и сравнение',
  'Staying current': 'Обновление списка',
  Connection: 'Подключение',
  'Size and picture': 'Размер и изображение',
  Keyboard: 'Клавиатура',
  'Full screen': 'Полный экран',
  'Clipboard, sound and disks': 'Буфер обмена, звук и диски',
  'Files copied over there come here first; paste once “Files ready to paste” shows':
    'Файлы, скопированные там, сначала скачиваются сюда; вставляйте, когда появится «Файлы готовы к вставке»',
  'Vault and lock': 'Хранилище и блокировка',
  'Backup and updates': 'Резервная копия и обновления',
  'What’s new, beside the version, reads the last few releases again':
    '«Что нового» рядом с версией — последние выпуски ещё раз',
  Inventories: 'Инвентари',
  'The repository': 'Репозиторий',
  'Desktops from an inventory': 'Рабочие столы из инвентаря',
  'Linking a folder': 'Привязка папки',
  Syncing: 'Синхронизация',
  // Paged host, group and repository dialogs
  'A host’s dialog is in pages: General holds all a new host needs, Sign-in the login':
    'Диалог хоста разложен по страницам: в «Основном» всё, что нужно новому хосту, во «Входе» — логин',
  'Terminal, Files and Tunnels for a shell, Desktop for a desktop — never both':
    '«Терминал», «Файлы» и «Туннели» — у оболочки, «Рабочий стол» — у рабочего стола, но не всё сразу',
  'The list marks a page that inherits from the group, and counts the tunnels':
    'Список страниц отмечает ту, что наследуется от группы, и считает туннели',
  on: 'вкл',
  'in {name}': 'в «{name}»',
  'In the tree': 'В дереве',
  'Who signs in': 'Кто входит',
  Commands: 'Команды',
  Terminals: 'Терминалы',
  'Sign-in': 'Вход',
  'Local settings': 'Локальные настройки',
  'Local settings for the group': 'Локальные настройки группы',
  'Reach it through': 'Подключаться через',
  'Reach them through': 'Подключаться через',
  Gateway: 'Шлюз',
  Screen: 'Экран',
  Session: 'Сеанс',
  group: 'группа',
  'The filter above the tree finds a host by its tags too.':
    'Фильтр над деревом находит хост и по меткам.',
  'Anything left blank on this page comes from “{name}”.':
    'Всё, что на этой странице оставлено пустым, берётся из «{name}».',
  'Another saved host, as ssh -J does; nothing runs on it.':
    'Другой сохранённый хост, как в ssh -J; на нём ничего не запускается.',
  'Inherit ({name})': 'Наследовать ({name})',
  'Started by themselves every time this host connects. Tunnels in the pane toolbar starts and stops them, and adds one for that connection alone.':
    'Запускаются сами при каждом подключении к хосту. Кнопка «Туннели» на панели запускает и останавливает их и добавляет разовые — только для этого подключения.',
  'No port forwards yet.': 'Пробросов портов пока нет.',
  Type: 'Тип',
  From: 'Откуда',
  To: 'Куда',
  'wherever the client asks': 'куда попросит клиент',
  Remove: 'Удалить',
  // Help: the features it had not described
  'Quick connect… opens a host once, SSH or RDP, saving neither it nor its password':
    '«Быстрое подключение…» открывает хост разово, по SSH или RDP, не сохраняя ни его, ни пароль',
  '⇩ beside + Group imports hosts from ~/.ssh/config, ProxyJump links included':
    '⇩ рядом с «+ Группа» импортирует хосты из ~/.ssh/config, вместе со связями ProxyJump',
  'Copy user@host in the same menu puts the address on the clipboard':
    '«Скопировать user@host» в том же меню кладёт адрес в буфер обмена',
  'Right-click a group for New session here, New subgroup… and Delete group…':
    'Правый клик по группе — «Новая сессия здесь», «Новая подгруппа…» и «Удалить группу…»',
  'Deleting a group keeps its hosts: they move up a level':
    'Удаление группы сохраняет её хосты: они поднимаются на уровень выше',
  'Workspace opens them in a new workspace; Collect puts them into a collection':
    '«Рабочая область» открывает их в новой рабочей области, «Собрать» кладёт в набор',
  'With no password saved, the connection asks for it when it needs it':
    'Если пароль не сохранён, подключение спросит его, когда он понадобится',
  'Two-factor codes are asked for the same way, one prompt after another':
    'Коды двухфакторного входа спрашиваются так же, по одному запросу за раз',
  'A host key is asked about the first time, then checked; a changed one is warned about':
    'Ключ хоста спрашивают при первой встрече, потом сверяют; о сменившемся предупреждают',
  'Settings → Security lists the trusted keys, and forgets one when a server is rebuilt':
    'Настройки → Безопасность показывают доверенные ключи и забывают ключ пересобранного сервера',
  'Keys can be OpenSSH files or PuTTY .ppk of any version, with no converting':
    'Ключи — файлы OpenSSH или PuTTY .ppk любой версии, без конвертации',
  'On Windows the SSH agent is Pageant or the OpenSSH Authentication Agent service':
    'На Windows агент SSH — это Pageant или служба OpenSSH Authentication Agent',
  'Workspaces, tabs and splits come back at launch, each pane waiting for Connect':
    'Рабочие области, вкладки и разбиения возвращаются при запуске, каждая панель ждёт «Подключиться»',
  'A pane whose connection dropped offers Reconnect':
    'Панель с оборвавшимся соединением предлагает «Переподключиться»',
  'Its menu can sign out of every Windows session in it before closing the desktops':
    '«Выйти из сессий Windows» в её меню выходит из Windows во всех её рабочих столах и закрывает их',
  'Its menu opens it tiled in one tab instead':
    'Из его меню набор открывается и плиткой в одной вкладке',
  'That menu copies, pastes, selects all, finds and clears the screen':
    'В этом меню — копирование, вставка, выделение всего, поиск и очистка экрана',
  '⇉ above the tabs turns it on, and every pane gets a tick of its own':
    '⇉ над вкладками включает её, и у каждой панели появляется своя галочка',
  'A banner says how many terminals hear you, with All and None':
    'Плашка говорит, сколько терминалов вас слышат, — с кнопками «Все» и «Ни одного»',
  'Tabs that take part are marked ⇉': 'Участвующие вкладки помечены ⇉',
  '+ New snippet saves a command with a name and tags; each row edits or deletes it':
    '«+ Новый сниппет» сохраняет команду с именем и метками; в строке её можно править или удалить',
  'Right-click a result for Show in its folder': 'Правый клик по результату — «Показать в папке»',
  '⊞ in the path bar shows a folder tree beside the listing':
    '⊞ в строке пути показывает дерево папок рядом со списком',
  'Columns give size, date, permissions, owner and group, coloured by kind':
    'Колонки — размер, дата, права, владелец и группа, с цветом по типу файла',
  'Drag a column’s edge to widen it; widths and the sort order are remembered':
    'Тяните край колонки, чтобы расширить её; ширина и сортировка запоминаются',
  'The menu uploads a file or a whole folder too, and downloads a folder':
    'Меню тоже загружает файл или целую папку и скачивает папку',
  'Drag files onto another host’s SFTP panel to copy them straight across':
    'Перетащите файлы на панель SFTP другого хоста — они скопируются прямо туда',
  'Nothing lands on this machine on the way, and the hosts need no route to each other':
    'По пути ничего не ложится на этот компьютер, и хостам не нужен маршрут друг к другу',
  'With it, files are reached as another user, through a command such as sudo -n -i -u postgres':
    'С ним файлы доступны от имени другого пользователя — через команду вроде sudo -n -i -u postgres',
  'The terminal keeps its own login, and the command must not ask for a password':
    'Терминал остаётся со своим логином, а команда не должна спрашивать пароль',
  'The Windows key on the far side': 'Клавиша Windows на той стороне',
  'A gateway can leave private addresses alone and reach them directly':
    'Шлюз может не трогать частные адреса и ходить к ним напрямую',
  'With no password saved the pane asks for one; Try again repeats the last attempt':
    'Без сохранённого пароля панель спрашивает его; «Повторить» повторяет прошлую попытку',
  'Another password… signs in with a different one': '«Другой пароль…» входит с другим паролем',
  'Only YAML is read: .yml and .yaml files, a folder one level deep; INI is not':
    'Читается только YAML: файлы .yml и .yaml, папка — на один уровень; INI не читается',
  'Arrange hosts in group folders, in the same dialog, nests them by group instead of one list':
    '«Разложить хосты по папкам групп» там же раскладывает их по группам вместо одного списка',
  'An update installs now, at the next quit, or later — open connections are named first':
    'Обновление ставится сразу, при следующем выходе или позже — открытые подключения называются заранее'
}
