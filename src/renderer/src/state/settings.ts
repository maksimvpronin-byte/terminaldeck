import type { ITheme } from '@xterm/xterm'
import type { CursorStyle, ResolvedAppearance } from '../../../shared/types'
import { preferredLanguage, type Language } from '../i18n/language'
import { PUTTY_SCHEMES, type PuttyScheme } from './puttySchemes'

/**
 * The application-wide defaults. The appearance half doubles as the bottom of
 * the per-group / per-host inheritance chain, so it satisfies ResolvedAppearance.
 */
export interface TerminalSettings extends ResolvedAppearance {
  /** What the interface is written in. See renderer/src/i18n. */
  language: Language
  fontFamily: string
  fontSize: number
  scrollback: number
  cursorBlink: boolean
  cursorStyle: CursorStyle
  adaptiveCursor: boolean
  themeName: string
  /** Selecting text in a terminal puts it on the clipboard right away. */
  copyOnSelect: boolean
  /**
   * With `copyOnSelect`, a selection lasts only as long as the clipboard holds
   * it, as in MobaXterm: something else copied, here or in another program,
   * takes the selection away. Off by default — it is not how this app behaved.
   */
  clearSelectionOnClipboardChange: boolean
  /** Right-click either pastes immediately or opens the terminal menu. */
  rightClick: 'paste' | 'menu'
  /**
   * Command used to open a remote file for editing. Empty hands the file to the
   * OS default. `{file}` is replaced by the path, or it is appended if absent.
   */
  externalEditor: string
  /**
   * How long the application may sit untouched before the vault locks, in
   * minutes. Zero never locks it.
   *
   * Untouched means no key, no pointer movement, no click and no scroll —
   * anywhere in the window, including inside a terminal. It was fifteen minutes
   * and not adjustable, which is too eager for someone reading a long build log
   * on a machine nobody else can reach, and far too patient for a laptop in an
   * open office.
   */
  lockAfterMinutes: number
  /**
   * A folder in the host tree opens and closes only from the arrow beside its
   * name. Off, the whole row does it — which is quicker, and which is also how
   * a folder gets opened by a click that was meant to select or drag it.
   */
  expandOnArrowOnly: boolean
  /**
   * Bringing a tab forward selects its host in the tree, opening the folders
   * above it and scrolling it into view, so the tree always says what you are
   * looking at.
   */
  revealActiveHost: boolean
  /**
   * A double-click on a host that is already open brings its tab forward
   * instead of opening another; "Open another tab" in its menu still does.
   * A desktop is never opened twice either way — see `openHost`.
   */
  reuseOpenHost: boolean
  /**
   * A double-click on a host whose pane is connected reconnects it — a
   * terminal and a desktop alike. One that dropped is reconnected by the
   * double-click anyway; one still connecting is left to finish. A terminal is
   * only reached this way while `reuseOpenHost` is on: off, it gets a new tab.
   */
  reconnectOnDoubleClick: boolean
  /**
   * A double-click on a tab reconnects the pane in front in it, connected or
   * dropped, terminal or desktop. Off, a double-click on a tab does nothing
   * more than its click.
   */
  reconnectOnTabDoubleClick: boolean
  /**
   * A host opened from the tree goes into a workspace of its group's own,
   * named after the group, rather than the ordinary one — see `openHost`. A
   * host from a collection still goes to the collection's.
   */
  workspacePerGroup: boolean
  /**
   * The monitor strip — load, memory, disks — under every SSH pane, without
   * pressing Monitor in each. Its button then closes it for one pane alone.
   */
  monitorForAll: boolean
  /**
   * How tall a row of the host tree is, in pixels — hosts, folders and
   * collections alike. 32 is what it always was; a long inventory reads better
   * packed closer, a touchpad better further apart.
   */
  treeRowHeight: number
  /**
   * How a coloured row of the host tree carries its colour. `fade` is strong
   * at the left edge and fades out before the name; `flat` is the faint even
   * wash the tree had before, across the whole row.
   */
  treeTint: TreeTint
  /**
   * The 3px stripe of the host's colour down the left edge of a coloured row.
   * Off, the fill alone carries the colour — solid or gradient alike.
   */
  treeEdge: boolean
  /** An open host's name in bold and brighter than the rest of the tree. */
  treeBoldOpen: boolean
  /**
   * The font of a host's name in the tree — one of `TREE_FONT_CHOICES`. Empty
   * is the interface's own, which is what the tree always had.
   */
  treeHostFont: string
  /** The size of a host's name in the tree, in pixels. */
  treeHostFontSize: number
  /**
   * The font of a group's name in the tree, and of a collection's — the rows
   * with a folder in front. Empty is the interface's own.
   */
  treeFolderFont: string
  /** The size of a group's name in the tree, in pixels. */
  treeFolderFontSize: number
}

export type TreeTint = 'fade' | 'flat'

/** A stored tint style, or the default when it is not one this build knows. */
export function treeTintOf(settings: Pick<TerminalSettings, 'treeTint'>): TreeTint {
  return settings.treeTint === 'flat' ? 'flat' : 'fade'
}

/** The range the row height may be set within; outside it rows clip or sprawl. */
export const TREE_ROW_MIN = 20
export const TREE_ROW_MAX = 40
export const TREE_ROW_DEFAULT = 32

/** A stored height brought back inside the range, whatever wrote it. */
export function treeRowHeightOf(settings: Pick<TerminalSettings, 'treeRowHeight'>): number {
  const value = Math.round(Number(settings.treeRowHeight))
  if (!Number.isFinite(value)) return TREE_ROW_DEFAULT
  return Math.min(TREE_ROW_MAX, Math.max(TREE_ROW_MIN, value))
}

/** The range a name in the tree may be set within, in pixels. */
export const TREE_TEXT_MIN = 10
export const TREE_TEXT_MAX = 20
/** What a host's and a group's name always were: the interface's 13px, and 12px. */
export const TREE_HOST_TEXT_DEFAULT = 13
export const TREE_FOLDER_TEXT_DEFAULT = 12

/** A stored text size brought back inside the range, or `fallback` when it is no number. */
export function treeTextSizeOf(size: unknown, fallback: number): number {
  const value = Math.round(Number(size))
  if (!Number.isFinite(value)) return fallback
  return Math.min(TREE_TEXT_MAX, Math.max(TREE_TEXT_MIN, value))
}

/**
 * The least a row can be for the text in it. A row lower than its name is
 * stretched by it anyway, and the branch lines, which are drawn from the row
 * height, then miss the rows they lead to. At the usual 13px this is the
 * lowest row there is, so it binds only once the text is made larger.
 */
export function treeRowFloorOf(
  settings: Pick<TerminalSettings, 'treeHostFontSize' | 'treeFolderFontSize'>
): number {
  const text = Math.max(
    treeTextSizeOf(settings.treeHostFontSize, TREE_HOST_TEXT_DEFAULT),
    treeTextSizeOf(settings.treeFolderFontSize, TREE_FOLDER_TEXT_DEFAULT)
  )
  return Math.max(TREE_ROW_MIN, Math.ceil(text * 1.5))
}

/** The height the tree's rows are drawn at: the one chosen, or more if the text needs it. */
export function treeRowOf(
  settings: Pick<TerminalSettings, 'treeRowHeight' | 'treeHostFontSize' | 'treeFolderFontSize'>
): number {
  return Math.max(treeRowHeightOf(settings), treeRowFloorOf(settings))
}

/** Chrome colours, mapped onto the CSS custom properties in styles.css. */
export interface UiPalette {
  bg0: string
  bg1: string
  bg2: string
  bg3: string
  border: string
  text: string
  textDim: string
  accent: string
  accentDim: string
  danger: string
  success: string
}

/**
 * The sixteen ANSI colours, the same under every theme. Based on xterm's
 * defaults, with classic dark blue for full-screen application panels.
 *
 * Themes used to bring palettes of their own, and full-screen programs paid for
 * it. Midnight Commander paints its panels in ANSI blue and its menu in cyan,
 * trusting both to be dark enough for white text — under Nord they came out
 * pastel, with the file names all but gone. A theme now decides the background,
 * the text, the cursor and the selection; what a program asked to be blue stays
 * blue.
 *
 * Except under the PuTTY schemes, which are chosen for their palettes and would
 * be little more than a background colour without them. They bring their own
 * sixteen, as PuTTY gives them, and sit in a group of their own in the picker,
 * so nobody arrives at one by accident. `MIN_CONTRAST_RATIO` still lifts any
 * text they make too faint to read.
 */
export const ANSI_PALETTE = {
  black: '#2e3436',
  red: '#cc0000',
  green: '#4e9a06',
  yellow: '#c4a000',
  blue: '#000080',
  magenta: '#75507b',
  cyan: '#06989a',
  white: '#d3d7cf',
  brightBlack: '#555753',
  brightRed: '#ef2929',
  brightGreen: '#8ae234',
  brightYellow: '#fce94f',
  brightBlue: '#729fcf',
  brightMagenta: '#ad7fa8',
  brightCyan: '#34e2e2',
  brightWhite: '#eeeeec'
} as const satisfies ITheme

/**
 * How far text must stand out from what is behind it, as a WCAG contrast ratio.
 *
 * The navy blue above is right for the ground of a panel and wrong for a line
 * of text: blue on the dark terminal background came out at 1.1 to 1 — a
 * prompt, a git branch or a vim keyword all but gone. xterm lightens text that
 * falls short of this ratio and leaves backgrounds alone, so mc keeps its dark
 * blue panels and blue writing stays readable. 4.5 is WCAG's AA threshold.
 */
export const MIN_CONTRAST_RATIO = 4.5

export interface ThemeDef {
  /** No ANSI colours here, deliberately — see ANSI_PALETTE. */
  terminal: Pick<ITheme, 'background' | 'foreground' | 'cursor' | 'selectionBackground'>
  /** The sixteen, for a PuTTY scheme alone; see ANSI_PALETTE for why only there. */
  ansi?: Partial<ITheme>
  ui: UiPalette
  /**
   * Light themes have to say so rather than be guessed at from their name:
   * native scrollbars and form controls follow `color-scheme`, and getting it
   * wrong leaves dark widgets sitting on a white page.
   */
  light?: boolean
}

export const THEMES: Record<string, ThemeDef> = {
  'TerminalDeck Dark': {
    terminal: {
      background: '#17181c',
      foreground: '#e4e6eb',
      cursor: '#5b9dff',
      selectionBackground: '#2e4a75'
    },
    ui: {
      bg0: '#17181c',
      bg1: '#1e2025',
      bg2: '#26282e',
      bg3: '#303339',
      border: '#383b42',
      text: '#e4e6eb',
      textDim: '#9aa0ab',
      accent: '#5b9dff',
      accentDim: '#2e4a75',
      danger: '#e5534b',
      success: '#3fb950'
    }
  },
  'Solarized Dark': {
    terminal: {
      background: '#002b36',
      foreground: '#93a1a1',
      cursor: '#93a1a1',
      selectionBackground: '#073642'
    },
    ui: {
      bg0: '#002b36',
      bg1: '#01313d',
      bg2: '#073642',
      bg3: '#0d4553',
      border: '#12586b',
      text: '#93a1a1',
      textDim: '#6c8080',
      accent: '#268bd2',
      accentDim: '#1a4a6e',
      danger: '#dc322f',
      success: '#859900'
    }
  },
  Dracula: {
    terminal: {
      background: '#282a36',
      foreground: '#f8f8f2',
      cursor: '#f8f8f0',
      selectionBackground: '#44475a'
    },
    ui: {
      bg0: '#282a36',
      bg1: '#2f313f',
      bg2: '#383a4a',
      bg3: '#44475a',
      border: '#4d5066',
      text: '#f8f8f2',
      textDim: '#a2a5b8',
      accent: '#bd93f9',
      accentDim: '#54446f',
      danger: '#ff5555',
      success: '#50fa7b'
    }
  },
  Light: {
    terminal: {
      background: '#fafafa',
      foreground: '#2e3138',
      cursor: '#2e3138',
      selectionBackground: '#c8d8f0'
    },
    ui: {
      bg0: '#ffffff',
      bg1: '#f4f5f7',
      bg2: '#e8eaed',
      bg3: '#dcdfe4',
      border: '#c8ccd2',
      text: '#22252b',
      textDim: '#6a707b',
      accent: '#1f5fbf',
      accentDim: '#bcd2f2',
      danger: '#c7254e',
      success: '#2f7d32'
    },
    light: true
  },
  Nord: {
    terminal: {
      background: '#2e3440',
      foreground: '#d8dee9',
      cursor: '#88c0d0',
      selectionBackground: '#434c5e'
    },
    ui: {
      bg0: '#2e3440',
      bg1: '#343b4a',
      bg2: '#3b4252',
      bg3: '#434c5e',
      border: '#4c566a',
      text: '#d8dee9',
      textDim: '#8f9aad',
      accent: '#88c0d0',
      accentDim: '#3b5561',
      danger: '#bf616a',
      success: '#a3be8c'
    }
  },
  'Gruvbox Dark': {
    terminal: {
      background: '#282828',
      foreground: '#ebdbb2',
      cursor: '#fabd2f',
      selectionBackground: '#504945'
    },
    ui: {
      bg0: '#282828',
      bg1: '#32302f',
      bg2: '#3c3836',
      bg3: '#504945',
      border: '#665c54',
      text: '#ebdbb2',
      textDim: '#a89984',
      accent: '#83a598',
      accentDim: '#3d4f4c',
      danger: '#fb4934',
      success: '#b8bb26'
    }
  },
  'One Dark': {
    terminal: {
      background: '#282c34',
      foreground: '#abb2bf',
      cursor: '#61afef',
      selectionBackground: '#3e4451'
    },
    ui: {
      bg0: '#282c34',
      bg1: '#2f343d',
      bg2: '#363c46',
      bg3: '#3e4451',
      border: '#4b5263',
      text: '#abb2bf',
      textDim: '#7f8899',
      accent: '#61afef',
      accentDim: '#2c4f70',
      danger: '#e06c75',
      success: '#98c379'
    }
  },
  'Tokyo Night': {
    terminal: {
      background: '#1a1b26',
      foreground: '#c0caf5',
      cursor: '#7aa2f7',
      selectionBackground: '#2f334d'
    },
    ui: {
      bg0: '#1a1b26',
      bg1: '#1f2130',
      bg2: '#24283b',
      bg3: '#2f334d',
      border: '#3b4261',
      text: '#c0caf5',
      textDim: '#7f88b3',
      accent: '#7aa2f7',
      accentDim: '#2e3c66',
      danger: '#f7768e',
      success: '#9ece6a'
    }
  },
  'Catppuccin Mocha': {
    terminal: {
      background: '#1e1e2e',
      foreground: '#cdd6f4',
      cursor: '#89b4fa',
      selectionBackground: '#45475a'
    },
    ui: {
      bg0: '#1e1e2e',
      bg1: '#232338',
      bg2: '#313244',
      bg3: '#45475a',
      border: '#585b70',
      text: '#cdd6f4',
      textDim: '#a6adc8',
      accent: '#89b4fa',
      accentDim: '#35446b',
      danger: '#f38ba8',
      success: '#a6e3a1'
    }
  },
  Monokai: {
    terminal: {
      background: '#272822',
      foreground: '#f8f8f2',
      cursor: '#f8f8f0',
      selectionBackground: '#49483e'
    },
    ui: {
      bg0: '#272822',
      bg1: '#2f302a',
      bg2: '#3a3b33',
      bg3: '#49483e',
      border: '#5a594d',
      text: '#f8f8f2',
      textDim: '#a8a89e',
      accent: '#66d9ef',
      accentDim: '#2c5d68',
      danger: '#f92672',
      success: '#a6e22e'
    }
  },
  'Night Owl': {
    terminal: {
      background: '#011627',
      foreground: '#d6deeb',
      cursor: '#82aaff',
      selectionBackground: '#1d3b53'
    },
    ui: {
      bg0: '#011627',
      bg1: '#06202f',
      bg2: '#0b2942',
      bg3: '#123356',
      border: '#1d3b53',
      text: '#d6deeb',
      textDim: '#7c98ab',
      accent: '#82aaff',
      accentDim: '#23407a',
      danger: '#ef5350',
      success: '#22da6e'
    }
  },
  'Solarized Light': {
    terminal: {
      background: '#fdf6e3',
      foreground: '#657b83',
      cursor: '#586e75',
      selectionBackground: '#eee8d5'
    },
    ui: {
      bg0: '#fdf6e3',
      bg1: '#f5eeda',
      bg2: '#eee8d5',
      bg3: '#e4ddc8',
      border: '#d6cfb8',
      text: '#586e75',
      textDim: '#93a1a1',
      accent: '#268bd2',
      accentDim: '#b6d5ee',
      danger: '#dc322f',
      success: '#859900'
    },
    light: true
  },
  'GitHub Light': {
    terminal: {
      background: '#ffffff',
      foreground: '#1f2328',
      cursor: '#0969da',
      selectionBackground: '#b6d8ff'
    },
    ui: {
      bg0: '#ffffff',
      bg1: '#f6f8fa',
      bg2: '#eaeef2',
      bg3: '#dde3ea',
      border: '#d0d7de',
      text: '#1f2328',
      textDim: '#656d76',
      accent: '#0969da',
      accentDim: '#b6d8ff',
      danger: '#cf222e',
      success: '#1a7f37'
    },
    light: true
  }
}

/** `a` moved towards `b` by `share` (0–1), as hex. */
function mix(a: string, b: string, share: number): string {
  const channels = (hex: string): number[] =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const from = channels(a)
  const to = channels(b)
  return (
    '#' +
    from
      .map((c, i) => Math.round(c + (to[i] - c) * share))
      .map((c) => c.toString(16).padStart(2, '0'))
      .join('')
  )
}

/** Relative luminance, 0 (black) to 1 (white), as WCAG reckons it. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** The eight ANSI names, in the order PuTTY and every other terminal list them. */
const ANSI_NAMES = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'] as const

/**
 * A whole theme out of a PuTTY scheme, which states the terminal and nothing
 * else: the interface around it is mixed from its own background and text,
 * so the window wears the scheme rather than sitting beside it, and its accent
 * is the scheme's bright blue — the colour PuTTY users know it by.
 */
export function puttyThemeDef(scheme: PuttyScheme): ThemeDef {
  const { background: bg, foreground: fg, cursor, ansi: c } = scheme
  const light = luminance(bg) > 0.5
  const ansi: Partial<ITheme> = {}
  ANSI_NAMES.forEach((name, i) => {
    Object.assign(ansi, {
      [name]: c[i],
      [`bright${name[0].toUpperCase()}${name.slice(1)}`]: c[i + 8]
    })
  })
  const accent = c[12]
  return {
    terminal: {
      background: bg,
      foreground: fg,
      cursor,
      selectionBackground: mix(bg, accent, 0.35)
    },
    ansi,
    ui: {
      bg0: bg,
      bg1: mix(bg, fg, 0.04),
      bg2: mix(bg, fg, 0.08),
      bg3: mix(bg, fg, 0.13),
      border: mix(bg, fg, 0.18),
      text: fg,
      textDim: mix(fg, bg, 0.4),
      accent,
      accentDim: mix(bg, accent, 0.35),
      danger: c[9],
      success: c[10]
    },
    ...(light ? { light: true } : {})
  }
}

/**
 * The PuTTY schemes under their own names — or, where one of ours already has
 * that name, under theirs with "(PuTTY)" after it, so a saved choice of either
 * still means the one it meant.
 */
const PUTTY_NAMES: string[] = []
for (const scheme of PUTTY_SCHEMES) {
  const name = Object.hasOwn(THEMES, scheme.name) ? `${scheme.name} (PuTTY)` : scheme.name
  THEMES[name] = puttyThemeDef(scheme)
  PUTTY_NAMES.push(name)
}

/**
 * The theme list split for the pickers, so the entries stay browsable and a
 * light theme is not stumbled into by accident — and the PuTTY schemes, which
 * bring palettes of their own, are kept apart from ours.
 */
const OURS = Object.keys(THEMES).filter((n) => !PUTTY_NAMES.includes(n))
export const THEME_GROUPS: Array<{ label: string; names: string[] }> = [
  { label: 'Dark', names: OURS.filter((n) => !THEMES[n].light) },
  { label: 'Light', names: OURS.filter((n) => THEMES[n].light) },
  { label: 'PuTTY', names: PUTTY_NAMES }
]

export const DEFAULT_THEME = 'TerminalDeck Dark'

export const DEFAULT_SETTINGS: TerminalSettings = {
  // What the operating system asks for, until someone says otherwise.
  language: preferredLanguage(),
  fontFamily: 'Menlo, Consolas, monospace',
  fontSize: 13,
  scrollback: 10000,
  cursorBlink: true,
  cursorStyle: 'block',
  adaptiveCursor: true,
  themeName: DEFAULT_THEME,
  copyOnSelect: true,
  clearSelectionOnClipboardChange: false,
  rightClick: 'paste',
  externalEditor: '',
  // What it always was, now that it can be something else.
  lockAfterMinutes: 15,
  expandOnArrowOnly: false,
  revealActiveHost: true,
  reuseOpenHost: true,
  reconnectOnDoubleClick: false,
  reconnectOnTabDoubleClick: false,
  workspacePerGroup: false,
  monitorForAll: false,
  treeRowHeight: 32,
  treeTint: 'fade',
  treeEdge: true,
  treeBoldOpen: true,
  treeHostFont: '',
  treeHostFontSize: TREE_HOST_TEXT_DEFAULT,
  treeFolderFont: '',
  treeFolderFontSize: TREE_FOLDER_TEXT_DEFAULT
}

/**
 * Which settings the Terminal page owns — and, therefore, the only ones its
 * "Reset section" is entitled to touch.
 *
 * The button handed over the whole of `DEFAULT_SETTINGS`, so resetting the font
 * size also put the interface back into another language, forgot the external
 * editor and moved the idle lock back to fifteen minutes. Three settings on
 * other pages, changed by a button that names none of them.
 */
export const TERMINAL_KEYS = [
  'fontFamily',
  'fontSize',
  'scrollback',
  'themeName',
  'cursorStyle',
  'cursorBlink',
  'adaptiveCursor',
  'copyOnSelect',
  'clearSelectionOnClipboardChange',
  'rightClick',
  'monitorForAll'
] as const satisfies ReadonlyArray<keyof TerminalSettings>

/** The page for the host tree and the tabs it opens — how it behaves and how it looks. */
export const TREE_KEYS = [
  'expandOnArrowOnly',
  'revealActiveHost',
  'reuseOpenHost',
  'reconnectOnDoubleClick',
  'reconnectOnTabDoubleClick',
  'workspacePerGroup',
  'treeRowHeight',
  'treeTint',
  'treeEdge',
  'treeBoldOpen',
  'treeHostFont',
  'treeHostFontSize',
  'treeFolderFont',
  'treeFolderFontSize'
] as const satisfies ReadonlyArray<keyof TerminalSettings>

/**
 * Everything else, listed so that a new setting has to be placed deliberately.
 * None of these has a reset: a language, an editor's path and a lock delay are
 * each one choice, made on purpose and put back the same way.
 */
export const OTHER_KEYS = [
  'language',
  'externalEditor',
  'lockAfterMinutes'
] as const satisfies ReadonlyArray<keyof TerminalSettings>

function defaultsFor(keys: ReadonlyArray<keyof TerminalSettings>): Partial<TerminalSettings> {
  return Object.fromEntries(keys.map((key) => [key, DEFAULT_SETTINGS[key]]))
}

/** The defaults for the Terminal page alone. */
export function terminalDefaults(): Partial<TerminalSettings> {
  return defaultsFor(TERMINAL_KEYS)
}

/** The defaults for the host tree page alone. */
export function treeDefaults(): Partial<TerminalSettings> {
  return defaultsFor(TREE_KEYS)
}

export const FONT_CHOICES = [
  'Menlo, Consolas, monospace',
  'SF Mono, Menlo, monospace',
  'JetBrains Mono, Menlo, monospace',
  'Fira Code, Menlo, monospace',
  // Windows' own two, as PuTTY and mRemoteNG users have them. Neither ships
  // with macOS: there they fall back to the next name rather than to nothing.
  'Consolas, Menlo, monospace',
  'Lucida Console, Monaco, monospace',
  'Courier New, monospace'
]

/**
 * The fonts a name in the tree can be set in, after the interface's own: a few
 * plain ones every system has, then the terminal's monospaced ones, for whoever
 * wants a host name to look the way they type it.
 */
export const TREE_UI_FONTS = [
  'Arial, Helvetica, sans-serif',
  'Verdana, Geneva, sans-serif',
  'Tahoma, Verdana, sans-serif',
  'Trebuchet MS, Helvetica, sans-serif',
  'Georgia, Times New Roman, serif'
]
export const TREE_FONT_CHOICES = ['', ...TREE_UI_FONTS, ...FONT_CHOICES]

/** A stored font, or the interface's own when it is not one offered. */
export function treeFontOf(font: unknown): string {
  return typeof font === 'string' && TREE_FONT_CHOICES.includes(font) ? font : ''
}

const KEY = 'terminaldeck.terminalSettings'

/** Validate both persisted values and updates made during a running session. */
export function normaliseSettings(parsed: unknown): TerminalSettings {
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed))
    return DEFAULT_SETTINGS
  const values = parsed as Record<string, unknown>
  const result = { ...DEFAULT_SETTINGS }
  for (const key of Object.keys(DEFAULT_SETTINGS) as Array<keyof TerminalSettings>) {
    const value = values[key]
    if (typeof value !== typeof DEFAULT_SETTINGS[key]) continue
    if (typeof value === 'number' && !Number.isFinite(value)) continue
    Object.assign(result, { [key]: value })
  }
  if (!['ru', 'en'].includes(result.language)) result.language = DEFAULT_SETTINGS.language
  if (!['block', 'underline', 'bar'].includes(result.cursorStyle))
    result.cursorStyle = DEFAULT_SETTINGS.cursorStyle
  if (!['paste', 'menu'].includes(result.rightClick))
    result.rightClick = DEFAULT_SETTINGS.rightClick
  if (!['flat', 'fade'].includes(result.treeTint)) result.treeTint = DEFAULT_SETTINGS.treeTint
  if (!Object.hasOwn(THEMES, result.themeName)) result.themeName = DEFAULT_SETTINGS.themeName
  if (!Number.isInteger(result.fontSize) || result.fontSize < 8 || result.fontSize > 32)
    result.fontSize = DEFAULT_SETTINGS.fontSize
  if (!Number.isInteger(result.scrollback) || result.scrollback < 100 || result.scrollback > 200000)
    result.scrollback = DEFAULT_SETTINGS.scrollback
  if (
    !Number.isInteger(result.lockAfterMinutes) ||
    result.lockAfterMinutes < 0 ||
    result.lockAfterMinutes > 480
  )
    result.lockAfterMinutes = DEFAULT_SETTINGS.lockAfterMinutes
  result.treeRowHeight = treeRowHeightOf(result)
  result.treeHostFont = treeFontOf(result.treeHostFont)
  result.treeFolderFont = treeFontOf(result.treeFolderFont)
  result.treeHostFontSize = treeTextSizeOf(result.treeHostFontSize, TREE_HOST_TEXT_DEFAULT)
  result.treeFolderFontSize = treeTextSizeOf(result.treeFolderFontSize, TREE_FOLDER_TEXT_DEFAULT)
  return result
}

export function loadSettings(): TerminalSettings {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? normaliseSettings(JSON.parse(raw)) : DEFAULT_SETTINGS
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(settings: TerminalSettings): void {
  localStorage.setItem(KEY, JSON.stringify(settings))
}

/** Looks a theme up by name, falling back when a saved name no longer exists. */
export function themeByName(name: string): ThemeDef {
  return Object.hasOwn(THEMES, name) ? THEMES[name] : THEMES[DEFAULT_THEME]
}

export function themeDefOf(settings: { themeName: string }): ThemeDef {
  return themeByName(settings.themeName)
}

export function themeOf(settings: { themeName: string }): ITheme {
  const def = themeDefOf(settings)
  return { ...ANSI_PALETTE, ...def.ansi, ...def.terminal }
}

/**
 * Pushes the palette onto :root so the whole app follows the terminal theme.
 *
 * Driven by the global setting alone. A group or host with a theme of its own
 * recolours its terminal only — repainting the sidebar and tab bar every time
 * the focus moved between panes would be unusable.
 */
export function applyUiPalette(settings: TerminalSettings): void {
  const def = themeDefOf(settings)
  const { ui } = def
  const root = document.documentElement.style
  root.setProperty('--bg-0', ui.bg0)
  root.setProperty('--bg-1', ui.bg1)
  root.setProperty('--bg-2', ui.bg2)
  root.setProperty('--bg-3', ui.bg3)
  root.setProperty('--border', ui.border)
  root.setProperty('--text', ui.text)
  root.setProperty('--text-dim', ui.textDim)
  root.setProperty('--accent', ui.accent)
  root.setProperty('--accent-dim', ui.accentDim)
  root.setProperty('--danger', ui.danger)
  root.setProperty('--success', ui.success)
  // The host tree's row height, which the rows and the branch lines both read.
  root.setProperty('--tree-row', `${treeRowOf(settings)}px`)
  // The fonts of its names. Left at the interface's own, the variable is not
  // set at all, so styles.css falls through to the inherited font.
  const font = (name: string, value: string): void => {
    if (value) root.setProperty(name, value)
    else root.removeProperty(name)
  }
  font('--tree-host-font', treeFontOf(settings.treeHostFont))
  font('--tree-folder-font', treeFontOf(settings.treeFolderFont))
  root.setProperty(
    '--tree-host-size',
    `${treeTextSizeOf(settings.treeHostFontSize, TREE_HOST_TEXT_DEFAULT)}px`
  )
  root.setProperty(
    '--tree-folder-size',
    `${treeTextSizeOf(settings.treeFolderFontSize, TREE_FOLDER_TEXT_DEFAULT)}px`
  )
  // Read by styles.css to pick how a coloured row is painted.
  document.documentElement.dataset.treeTint = treeTintOf(settings)
  document.documentElement.dataset.treeEdge = settings.treeEdge ? 'on' : 'off'
  document.documentElement.dataset.treeBoldOpen = settings.treeBoldOpen ? 'on' : 'off'
  // Native form controls and scrollbars follow this.
  root.setProperty('color-scheme', def.light ? 'light' : 'dark')
}
