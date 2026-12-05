import type { ITheme } from '@xterm/xterm'

export const CURSOR_BAR_WIDTH = 2
export const CURSOR_UNDERLINE_HEIGHT = 4

interface CursorTheme extends ITheme {
  adaptiveCursor: boolean
}

export function withCursorMode(theme: ITheme, adaptiveCursor: boolean): CursorTheme {
  return { ...theme, adaptiveCursor }
}

export function usesAdaptiveCursor(theme: ITheme | undefined): boolean {
  return (theme as CursorTheme | undefined)?.adaptiveCursor === true
}

const MIN_CURSOR_CONTRAST = 4.5
const linear = Array.from({ length: 256 }, (_, channel) => {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
})

function luminance(rgb: number): number {
  return (
    0.2126 * linear[rgb >>> 16] + 0.7152 * linear[(rgb >>> 8) & 255] + 0.0722 * linear[rgb & 255]
  )
}

function contrast(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

/** Invert the cell's RGB and keep as much of its hue as contrast allows. */
export function cursorColorFor(background: number): number {
  const surface = luminance(background)
  const inverse = 0xffffff ^ background
  if (contrast(luminance(inverse), surface) >= MIN_CURSOR_CONTRAST) return inverse

  const neutral = contrast(1, surface) >= contrast(0, surface) ? 255 : 0
  const r = inverse >>> 16
  const g = (inverse >>> 8) & 255
  const b = inverse & 255
  for (let step = 1; step < 20; step++) {
    const mixed =
      (Math.round(r + ((neutral - r) * step) / 20) << 16) |
      (Math.round(g + ((neutral - g) * step) / 20) << 8) |
      Math.round(b + ((neutral - b) * step) / 20)
    if (contrast(luminance(mixed), surface) >= MIN_CURSOR_CONTRAST) return mixed
  }
  return neutral === 255 ? 0xffffff : 0
}
