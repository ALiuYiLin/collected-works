// 把远程模块的构建产物放到 public/remote/，并以 import map 的 URL 命名。
// 生产环境可以把这些文件上传到 CDN，然后只改 remote.config.json 里的 url。
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const webRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const repoRoot = dirname(webRoot)
const publicRoot = join(webRoot, 'public')

const config = JSON.parse(readFileSync(join(webRoot, 'remote.config.json'), 'utf8'))

/** specifier → 本地源文件 */
const sources = {
  vue: join(webRoot, 'node_modules', 'vue', 'dist', 'vue.runtime.esm-browser.prod.js'),
  '@collected-works/mdit-remote': join(repoRoot, 'packages', 'mdit-remote', 'dist', 'index.js'),
}

for (const [spec, entry] of Object.entries(config)) {
  const source = sources[spec]
  const target = join(publicRoot, entry.url.replace(/^\//, ''))

  if (!source || !existsSync(source)) {
    console.warn(`[remote] 跳过 ${spec}：找不到 ${source ?? '(未配置）'}`)
    continue
  }

  mkdirSync(dirname(target), { recursive: true })
  copyFileSync(source, target)
  console.log(`[remote] ${spec}@${entry.version} -> ${entry.url}`)
}
