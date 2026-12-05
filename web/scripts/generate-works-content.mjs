// 把 server/works/<id>/tabs/*.md 汇总成 TS 模块，供服务端同步读取。
// 由 package.json 的 predev / prebuild / pretypecheck / postinstall 钩子触发。
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, posix } from 'node:path'
import { fileURLToPath } from 'node:url'

// 以脚本自身位置定位，避免 cwd 不同导致找不到目录
const webRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const worksRoot = join(webRoot, 'server', 'works')
const outFile = join(worksRoot, '_tabs.generated.ts')

/** @type {Record<string,string>} */
const contents = {}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) {
      walk(full)
      continue
    }
    if (!name.endsWith('.md')) continue
    const key = posix.join(relative(worksRoot, dir).split('\\').join('/'), name)
    contents[key] = readFileSync(full, 'utf8')
  }
}

walk(worksRoot)

const keys = Object.keys(contents).sort()
const lines = keys.map((key) => `  ${JSON.stringify(key)}: ${JSON.stringify(contents[key])},`)

const source = [
  '// 由 scripts/generate-works-content.mjs 生成，请勿手动编辑。',
  'export const tabContents: Record<string, string> = {',
  ...lines,
  '}',
  '',
].join('\n')

writeFileSync(outFile, source)
console.log(`[works] wrote ${keys.length} tabs -> ${relative(process.cwd(), outFile)}`)
