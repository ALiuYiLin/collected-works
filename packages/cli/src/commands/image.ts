import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import type { ParsedArgs } from '../lib/args'
import { sha16 } from '../lib/hash'
import { assetContentType, imageExt, isRemoteImage } from '../lib/mime'
import type { WorksStorage } from '../services/storage'

const MD_IMAGE = /!\[([^\]]*)\]\((\S+?)(\s+"[^"]*")?\)/g
const HTML_IMAGE = /(<img\b[^>]*?\bsrc=)(["'])(.*?)\2/gi

export async function imageCommand(
  storage: WorksStorage,
  positional: string[],
  flags: ParsedArgs['flags'],
  json: boolean,
  dryRun: boolean,
): Promise<void> {
  const action = positional[0]

  if (action !== 'upload') {
    throw new Error('用法：10coding-works image upload <file.md...> [--base <url>] [--dry-run] [--json]')
  }

  const files = positional.slice(1)
  if (!files.length) throw new Error('用法：10coding-works image upload <file.md...>')

  const publicBase = (typeof flags.base === 'string' ? flags.base : storage.config.publicBase).replace(/\/+$/, '')
  if (!publicBase) {
    throw new Error('缺少公开地址：10coding-works config set --public-base https://static.example.com/works')
  }

  const existing = new Set((await storage.listAssets()).map((item) => item.key))
  const results: { file: string; images: { from: string; to: string; uploaded: boolean }[] }[] = []

  for (const file of files) {
    const source = readFileSync(file, 'utf8')
    const references = new Set<string>()

    for (const match of source.matchAll(MD_IMAGE)) {
      const src = (match[2] ?? '').replace(/^<|>$/g, '')
      if (!isRemoteImage(src) && !src.startsWith('/')) references.add(src)
    }

    for (const match of source.matchAll(HTML_IMAGE)) {
      const src = match[3] ?? ''
      if (!isRemoteImage(src) && !src.startsWith('/')) references.add(src)
    }

    if (!references.size) {
      results.push({ file, images: [] })
      continue
    }

    const mapping = new Map<string, { url: string; uploaded: boolean }>()

    for (const src of references) {
      const rawPath = src.split('?')[0] ?? src
      const absolute = resolve(dirname(file), decodeURIComponent(rawPath))

      if (!existsSync(absolute)) {
        console.warn(`[skip] 图片不存在：${src}（${file}）`)
        continue
      }

      const buffer = readFileSync(absolute)
      const name = `${sha16(buffer)}${imageExt(rawPath)}`
      const key = storage.assetKey(name)
      const uploaded = !existing.has(key)

      if (uploaded) {
        await storage.putObject(key, buffer, assetContentType(rawPath))
        existing.add(key)
      }

      mapping.set(src, { url: `${publicBase}/assets/${name}`, uploaded })
    }

    const next = source
      .replace(MD_IMAGE, (whole, alt: string, src: string, title: string | undefined) => {
        const hit = mapping.get((src ?? '').replace(/^<|>$/g, ''))
        return hit ? `![${alt}](${hit.url}${title ?? ''})` : whole
      })
      .replace(HTML_IMAGE, (whole, head: string, quote: string, src: string) => {
        const hit = mapping.get(src)
        return hit ? `${head}${quote}${hit.url}${quote}` : whole
      })

    if (!dryRun && next !== source) writeFileSync(file, next, 'utf8')

    results.push({
      file,
      images: [...mapping.entries()].map(([from, hit]) => ({ from, to: hit.url, uploaded: hit.uploaded })),
    })
  }

  if (json) {
    console.log(JSON.stringify({ ok: true, dryRun, results }, null, 2))
    return
  }

  for (const result of results) {
    console.log(`\n${result.file}`)
    if (!result.images.length) console.log('  没有需要转存的本地图片')
    for (const image of result.images) {
      console.log(`  ${image.uploaded ? '↑' : '='} ${image.from} → ${image.to}`)
    }
  }

  if (dryRun) console.log('\n(dry-run：未写入 md)')
}

