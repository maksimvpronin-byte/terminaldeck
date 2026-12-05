/**
 * Draw the adaptive cursor inside xterm so its focus, blink, scrollback and
 * application-controlled cursor state still use the renderer's native path.
 */
function replace(source: string, before: string, after: string): string {
  const index = source.indexOf(before)
  if (index < 0 || source.indexOf(before, index + before.length) !== -1)
    throw new Error(`The xterm cursor patch no longer matches: ${before}`)
  return source.slice(0, index) + after + source.slice(index + before.length)
}

const colorsImport =
  "import { cursorColorFor, usesAdaptiveCursor } from '@renderer/terminalCursor';\n"
const thicknessImport = "import { CURSOR_UNDERLINE_HEIGHT } from '@renderer/terminalCursor';\n"

export function patchDomRenderer(source: string): string {
  source = source
    .replaceAll('${colors.cursor.css}', 'var(--td-cursor, ${colors.cursor.css})')
    .replaceAll('${colors.cursorAccent.css}', 'var(--td-cursor-ink, ${colors.cursorAccent.css})')
  source = replace(
    source,
    '`  background-color: inherit;` +\n      `  color: var(--td-cursor, ${colors.cursor.css});`',
    '`  background-color: var(--td-cursor-cell-bg, inherit);` +\n' +
      '      `  color: var(--td-cursor-cell-fg, ${colors.cursor.css});`'
  )
  source = replace(
    source,
    'border-bottom: 1px var(--td-cursor, ${colors.cursor.css})',
    'border-bottom: ${CURSOR_UNDERLINE_HEIGHT}px var(--td-cursor, ${colors.cursor.css})'
  )
  return (
    thicknessImport +
    replace(source, 'calc(100% - 1px)', 'calc(100% - ${CURSOR_UNDERLINE_HEIGHT}px)')
  )
}

export function patchDomRows(source: string): string {
  return (
    colorsImport +
    replace(
      source,
      '      // apply CSS classes',
      `      if (isCursorCell && classes.includes(RowCss.CURSOR_CLASS) && usesAdaptiveCursor(this._optionsService.rawOptions.theme)) {
        const cursorBackground = resolvedBg.rgba >>> 8;
        const cursor = cursorColorFor(cursorBackground);
        const foreground = charElement.style.color ||
          (fgColorMode === Attributes.CM_P16 || fgColorMode === Attributes.CM_P256
            ? colors.ansi[fg].css
            : isInverse ? colors.background.css : colors.foreground.css);
        charElement.style.setProperty('--td-cursor', '#' + cursor.toString(16).padStart(6, '0'));
        const backgroundCss = '#' + cursorBackground.toString(16).padStart(6, '0');
        charElement.style.setProperty('--td-cursor-ink', backgroundCss);
        charElement.style.setProperty('--td-cursor-cell-bg', backgroundCss);
        charElement.style.setProperty('--td-cursor-cell-fg', foreground);
      }

      // apply CSS classes`
    )
  )
}

export function patchWebglRenderer(source: string): string {
  // The caret must not paint over the letter at its leading edge.
  source = replace(
    source,
    `    this._glyphRenderer.value.render(this._model);
    if (!this._cursorBlinkStateManager.value || this._cursorBlinkStateManager.value.isCursorVisible) {
      this._rectangleRenderer.value.renderCursor();
    }`,
    `    const cursor = this._model.cursor;
    const strokeUnderText = cursor?.color !== undefined &&
      (cursor.style === 'bar' || cursor.style === 'underline');
    const cursorVisible = !this._cursorBlinkStateManager.value || this._cursorBlinkStateManager.value.isCursorVisible;
    if (cursorVisible && strokeUnderText) this._rectangleRenderer.value.renderCursor();
    this._glyphRenderer.value.render(this._model);
    if (cursorVisible && !strokeUnderText) this._rectangleRenderer.value.renderCursor();`
  )
  source = replace(
    source,
    '    let lastCursorX = -1;',
    `    let lastCursorX = -1;
    const adaptiveCursor = usesAdaptiveCursor(this._optionsService.rawOptions.theme);
    let cursor = this._themeService.colors.cursor.rgba;
    let cursorInk = this._themeService.colors.cursorAccent.rgba >>> 8;`
  )
  source = replace(
    source,
    '          if (x === cursorX) {\n            this._model.cursor = {',
    `          if (x === cursorX) {
            if (adaptiveCursor) {
              const { fg, bg } = this._cellColorResolver.result;
              cursorInk = this._rectangleRenderer.value!.backgroundColor(fg, bg) >>> 8;
              cursor = (cursorColorFor(cursorInk) << 8) | 0xff;
            }
            this._model.cursor = {
              color: adaptiveCursor ? cursor : undefined,`
  )
  source = replace(
    source,
    '(this._themeService.colors.cursorAccent.rgba >> 8 & Attributes.RGB_MASK)',
    'cursorInk'
  )
  return (
    colorsImport +
    replace(
      source,
      '(this._themeService.colors.cursor.rgba >> 8 & Attributes.RGB_MASK)',
      '(cursor >>> 8)'
    )
  )
}

export function patchWebglRectangles(source: string): string {
  // Use the same palette and inverse-video resolution for cell fills and the cursor.
  const method =
    '  private _updateRectangle(vertices: Vertices, offset: number, fg: number, bg: number, startX: number, endX: number, y: number): void {'
  const first = source.indexOf(method)
  const last = source.indexOf('\n\n    if (vertices.attributes.length', first)
  if (first < 0 || last < 0) throw new Error('The xterm WebGL background calculation changed')
  const resolution = source.slice(first + method.length, last).replaceAll('$rgba', 'rgba')
  source = replace(
    source,
    source.slice(first, last),
    `  public backgroundColor(fg: number, bg: number): number {
    let rgba: number;${resolution}
    return rgba;
  }

${method}
    $rgba = this.backgroundColor(fg, bg);`
  )

  const start = source.indexOf('  public updateCursor(')
  const end = source.indexOf('  public backgroundColor(', start)
  if (start < 0 || end < 0) throw new Error('The xterm WebGL cursor rectangles changed')
  const existing = source.slice(start, end)
  const rectangles = replace(
    existing.replaceAll('this._cursorFloat', 'cursorColor'),
    '    let offset: number;',
    `    const cursorColor = cursor.color === undefined
      ? this._cursorFloat
      : this._colorToFloat32Array(cursor.color);
    let offset: number;`
  )
  const underline = replace(
    rectangles,
    `    if (cursor.style === 'underline' || cursor.style === 'outline') {
      // Bottom edge`,
    `    if (cursor.style === 'underline' || cursor.style === 'outline') {
      const height = cursor.dpr * (cursor.style === 'underline' ? CURSOR_UNDERLINE_HEIGHT : 1);
      // Bottom edge`
  )
  source = replace(
    source,
    existing,
    replace(
      underline,
      `(cursor.y + 1) * this._dimensions.device.cell.height - cursor.dpr,
        cursor.width * this._dimensions.device.cell.width,
        cursor.dpr,`,
      `(cursor.y + 1) * this._dimensions.device.cell.height - height,
        cursor.width * this._dimensions.device.cell.width,
        height,`
    )
  )
  return (
    thicknessImport +
    source
      .replaceAll(
        'this._colorToFloat32Array(colors.background)',
        'this._colorToFloat32Array(colors.background.rgba)'
      )
      .replaceAll(
        'this._colorToFloat32Array(colors.cursor)',
        'this._colorToFloat32Array(colors.cursor.rgba)'
      )
      .replaceAll('_colorToFloat32Array(color: IColor)', '_colorToFloat32Array(rgba: number)')
      .replace(/\(\(color\.rgba/g, '((rgba')
  )
}
