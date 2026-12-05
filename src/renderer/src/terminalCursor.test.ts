import { describe, expect, it } from 'vitest'
import { cursorColorFor, usesAdaptiveCursor, withCursorMode } from './terminalCursor'

describe('the adaptive terminal cursor', () => {
  it('inverts the blue cell in Midnight Commander to yellow', () => {
    expect(cursorColorFor(0x0000aa)).toBe(0xffff55)
  })

  it('picks a contrasting color when the complement would disappear on gray', () => {
    expect(cursorColorFor(0x777777)).toBe(0x000000)
  })

  it('preserves the theme colors when the adaptive mode is switched off', () => {
    const theme = { background: '#0000aa', cursor: '#ffffff' }
    expect(usesAdaptiveCursor(withCursorMode(theme, true))).toBe(true)
    const traditional = withCursorMode(theme, false)
    expect(usesAdaptiveCursor(traditional)).toBe(false)
    expect(traditional).toMatchObject(theme)
  })
})
