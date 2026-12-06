import { isRemoteSpecifier } from '#shared/remote-manifest'

export interface TransformResult {
  code: string
  /** 产物里保留下来的裸 import（由 import map 解析） */
  specs: string[]
}

const IMPORT_RE = /^\s*import\s+.+?\s+from\s+['"]([^'"]+)['"]\s*;?\s*$/

/**
 * import map 模式下不改写 import：只校验 specifier，产物保持 ESM 交给浏览器解析。
 *
 * 额外做一件事：把组件用到的 vue 命名空间再导出为 `__cwVue`，
 * 这样宿主创建岛屿时用的是同一个 Vue 实例（避免 dev 下被 Vite 换成 `?import` 变体）。
 */
export function transformCompiled(code: string): TransformResult {
  const specs = new Set<string>()

  for (const line of code.split('\n')) {
    const match = line.match(IMPORT_RE)
    if (!match) continue

    const specifier = match[1]!
    if (specifier !== 'vue' && !isRemoteSpecifier(specifier)) {
      throw new Error(
        `不允许的 import：${specifier}（只允许 vue 与 remote.config.json 里的远程模块）`,
      )
    }
    specs.add(specifier)
  }

  const output = [
    "import * as __cw_vue__ from 'vue'",
    code,
    'export { __cw_vue__ as __cwVue }',
  ].join('\n')

  return { code: output, specs: [...specs] }
}
