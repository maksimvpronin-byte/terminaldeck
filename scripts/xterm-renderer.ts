import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { normalizePath, transformWithEsbuild, type Plugin } from 'vite'
import {
  patchDomRenderer,
  patchDomRows,
  patchWebglRectangles,
  patchWebglRenderer
} from './xterm-cursor-patches'

const require = createRequire(import.meta.url)
const xterm = normalizePath(resolve(require.resolve('@xterm/xterm'), '../../src'))
const webgl = normalizePath(resolve(require.resolve('@xterm/addon-webgl'), '../../src'))
const enums = '\0terminaldeck-xterm-enums:'
const rendererPatches = new Map([
  [xterm + '/browser/renderer/dom/DomRenderer.ts', patchDomRenderer],
  [xterm + '/browser/renderer/dom/DomRendererRowFactory.ts', patchDomRows],
  [webgl + '/RectangleRenderer.ts', patchWebglRectangles],
  [webgl + '/WebglRenderer.ts', patchWebglRenderer]
])

/** Bundle the TypeScript sources shipped with xterm for the cursor rendering changes. */
export function xtermRenderer(): Plugin {
  return {
    name: 'terminaldeck-xterm-renderer',
    enforce: 'pre',
    config: () => ({
      resolve: {
        alias: [
          { find: /^@xterm\/xterm$/, replacement: xterm + '/browser/public/Terminal.ts' },
          { find: /^@xterm\/addon-webgl$/, replacement: webgl + '/WebglAddon.ts' },
          { find: /^common\/(Types|parser\/Types)$/, replacement: enums + '$1' },
          { find: /^(browser|common)\//, replacement: xterm + '/$1/' }
        ]
      },
      // The dependency optimizer runs before Vite's TS transforms, including
      // on xterm's internal bare imports.
      optimizeDeps: { exclude: ['@xterm/xterm', '@xterm/addon-webgl', 'browser', 'common'] }
    }),
    resolveId(id) {
      return id.startsWith(enums) ? id : null
    },
    async load(id) {
      if (!id.startsWith(enums)) return null
      // These ambient const enums are inlined by xterm's tsc build. Vite compiles
      // files independently, so it needs the declarations as runtime exports.
      const path = xterm + '/common/' + id.slice(enums.length) + '.d.ts'
      const source = readFileSync(path, 'utf8')
      const declarations = source.match(/^export const enum \w+ \{[\s\S]+?^\}/gm)
      if (!declarations) this.error(`No xterm enum declarations in ${path}`)
      const { code } = await transformWithEsbuild(declarations.join('\n'), path + '.ts')
      return code
    },
    async transform(code, id) {
      const path = id.split('?')[0]
      if (!path.startsWith(xterm + '/') && !path.startsWith(webgl + '/')) return null
      const patch = rendererPatches.get(path)
      const output = await transformWithEsbuild(patch ? patch(code) : code, path, {
        tsconfigRaw: {
          compilerOptions: {
            experimentalDecorators: true,
            useDefineForClassFields: false,
            verbatimModuleSyntax: false
          }
        }
      })
      return { code: output.code, map: JSON.stringify(output.map) }
    }
  }
}
