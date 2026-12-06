import { isComponentSpecifier } from './components'
import { isRemoteModule } from './remote-modules'

/**
 * 把 compiler-sfc 产出的 ESM 改写成「可在 blob 里直接跑」的模块：
 *
 * - `import … from 'vue'`              → 从 `globalThis.__CW_VUE__` 解构（页面同一个 Vue 实例）
 * - `import … from '@components/x'`     → 从 `globalThis.__CW_MODULES__[hash]['@components/x']` 取组件
 * - `import … from '@collected-works/*'` → 同上，走远程模块白名单
 * - 其它 import 一律拒绝
 *
 * `export default` 原样保留，blob 模块 import 后取 `mod.default`。
 */
export interface TransformResult {
  code: string
  /** 用到的外部模块 specifier，主线程据此预加载 */
  specs: string[]
}

const IMPORT_RE = /^\s*import\s+(.+?)\s+from\s+['"]([^'"]+)['"]\s*;?\s*$/

function bindingFrom(clause: string, source: string): string {
  const trimmed = clause.trim()

  if (trimmed.startsWith('{')) {
    const inner = trimmed.slice(1, trimmed.lastIndexOf('}'))
    const parts = inner
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [original, alias] = part.split(/\s+as\s+/).map((item) => item.trim())
        return alias ? `${original}: ${alias}` : original
      })
    return `const { ${parts.join(', ')} } = ${source};`
  }

  if (trimmed.startsWith('*')) {
    const alias = trimmed.replace(/^\*\s+as\s+/, '').trim()
    return `const ${alias} = ${source};`
  }

  const [defaultPart, rest] = trimmed.split(',')
  const name = defaultPart?.trim() ?? ''
  const lines = [`const ${name} = ${source}.default ?? ${source};`]
  if (rest?.trim()) lines.push(bindingFrom(rest.trim(), source))
  return lines.join('\n')
}

export function transformCompiled(code: string, hash: string): TransformResult {
  const specs = new Set<string>()
  const output: string[] = []

  for (const line of code.split('\n')) {
    const match = line.match(IMPORT_RE)
    if (!match) {
      output.push(line)
      continue
    }

    const clause = match[1]!
    const specifier = match[2]!

    if (specifier === 'vue') {
      output.push(bindingFrom(clause, '__vue'))
      continue
    }

    if (isComponentSpecifier(specifier) || isRemoteModule(specifier)) {
      specs.add(specifier)
      output.push(bindingFrom(clause, `__modules[${JSON.stringify(specifier)}]`))
      continue
    }

    throw new Error(
      `不允许的 import：${specifier}（只允许 vue、@components/* 与已注册的远程模块）`,
    )
  }

  const prelude = [
    'const __vue = globalThis.__CW_VUE__;',
    `const __modules = (globalThis.__CW_MODULES__ && globalThis.__CW_MODULES__[${JSON.stringify(hash)}]) || {};`,
  ].join('\n')

  return { code: `${prelude}\n${output.join('\n')}`, specs: [...specs] }
}
