import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path'
import { configPath, initConfig, maskedConfig, resetConfig, saveConfig, setConfigPath } from './config'
import {
  assertId,
  assertTabs,
  ensureTrailingNewline,
  idFromKey,
  splitFrontmatter,
  toItem,
} from './markdown'
import { WorksStorage, md5 } from './storage'
import type { WorkItem } from './types'

interface ParsedArgs {
  command?: string
  positional: string[]
  flags: Record<string, string | true>
}

function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = { positional: [], flags: {} }

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index] ?? ''

    if (arg.startsWith('--')) {
      const [rawKey, rawValue] = arg.slice(2).split('=')
      const key = rawKey ?? ''

      if (rawValue !== undefined) {
        parsed.flags[key] = rawValue
      } else if (argv[index + 1] && !argv[index + 1]!.startsWith('--')) {
        parsed.flags[key] = argv[index + 1]!
        index += 1
      } else {
        parsed.flags[key] = true
      }
      continue
    }

    if (!parsed.command) parsed.command = arg
    else parsed.positional.push(arg)
  }

  return parsed
}

function readInput(path: string): string {
  if (path === '-') return readFileSync(0, 'utf8')
  return readFileSync(path, 'utf8')
}

const ASSET_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
}

function walkFiles(dir: string): string[] {
  const out: string[] = []

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkFiles(full))
    else out.push(full)
  }

  return out
}

function assetContentType(file: string): string {
  return ASSET_MIME[extname(file).toLowerCase()] ?? 'application/octet-stream'
}

const MD_IMAGE = /!\[([^\]]*)\]\((\S+?)(\s+"[^"]*")?\)/g
const HTML_IMAGE = /(<img\b[^>]*?\bsrc=)(["'])(.*?)\2/gi

function isRemoteImage(src: string): boolean {
  return /^(?:https?:)?\/\//i.test(src) || /^data:/i.test(src) || /^#/i.test(src) || /^mailto:/i.test(src)
}

function imageExt(file: string): string {
  const ext = extname(file).toLowerCase()
  return ext || '.img'
}

async function imageCommand(storage: WorksStorage, positional: string[], flags: ParsedArgs['flags'], json: boolean, dryRun: boolean): Promise<void> {
  const action = positional[0]

  if (action !== 'upload') {
    throw new Error('用法：10coding-works image upload <file.md...> [--base <url>] [--dry-run] [--json]')
  }

  const files = positional.slice(1)
  if (!files.length) throw new Error('用法：10coding-works image upload <file.md...>')

  const publicBase = (typeof flags.base === 'string' ? flags.base : storage.config.publicBase).replace(/\/+$/, '')
  if (!publicBase) {
    throw new Error('缺少公开地址：works config set --public-base https://static.10coding.com/works')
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
      const hash = createHash('sha256').update(buffer).digest('hex').slice(0, 16)
      const name = `${hash}${imageExt(rawPath)}`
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

async function assetCommand(storage: WorksStorage, positional: string[], flags: ParsedArgs['flags'], json: boolean): Promise<void> {
  const action = positional[0]

  if (action === 'list') {
    const assets = await storage.listAssets()
    if (json) {
      console.log(JSON.stringify({ prefix: storage.assetPrefix, assets }, null, 2))
      return
    }

    for (const item of assets) console.log(item.key)
    console.log(`\n共 ${assets.length} 个资源（${storage.assetPrefix}）`)
    return
  }

  if (action === 'upload') {
    const inputs = positional.slice(1)
    if (!inputs.length) throw new Error('用法：10coding-works asset upload <file|dir> [--as name] [--recursive]')

    const entries: { file: string; name: string }[] = []

    for (const input of inputs) {
      const stat = statSync(input)

      if (stat.isDirectory()) {
        if (flags.recursive !== true) throw new Error(`目录需要加 --recursive：${input}`)
        for (const file of walkFiles(input)) {
          entries.push({ file, name: relative(input, file).split(sep).join('/') })
        }
      } else {
        entries.push({ file: input, name: basename(input) })
      }
    }

    if (entries.length === 1 && typeof flags.as === 'string') entries[0]!.name = flags.as
    if (entries.length > 1 && typeof flags.as === 'string') throw new Error('--as 只能用于单个文件')

    const uploaded: string[] = []
    for (const entry of entries) {
      const key = storage.assetKey(entry.name)
      await storage.putObject(key, readFileSync(entry.file), assetContentType(entry.file))
      uploaded.push(storage.publicKey(key))
    }

    emit({ ok: true, uploaded, prefix: storage.assetPrefix }, json)
    return
  }

  if (action === 'rm') {
    const name = positional[1]
    if (!name) throw new Error('用法：10coding-works asset rm <name> --force')
    if (flags.force !== true) {
      console.log(`将删除 ${name}。确认请加 --force`)
      return
    }

    const key = name.startsWith(storage.assetPrefix) ? name : storage.assetKey(name)
    await storage.deleteKey(key)
    emit({ ok: true, key }, json)
    return
  }

  throw new Error('用法：10coding-works asset upload|list|rm')
}

function walkMarkdown(dir: string): string[] {
  const out: string[] = []

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkMarkdown(full))
    else if (entry.name.endsWith('.md')) out.push(full)
  }

  return out
}

function resolveKey(storage: WorksStorage, arg: string): string {
  const normalized = arg.replace(/^\/+/, '')

  // 已经是带 prefix 的完整 key，或已经相对 works/ 根
  if (normalized.startsWith(`${storage.base}/`)) return normalized
  if (storage.config.prefix && normalized.startsWith(`${storage.config.prefix}/`)) return normalized
  if (normalized.startsWith('works/')) return storage.keyFor(normalized)

  return storage.keyFor(normalized)
}

async function rebuildIndex(storage: WorksStorage): Promise<WorkItem[]> {
  const items: WorkItem[] = []

  for (const entry of await storage.listMarkdown(storage.prefixPath ? `${storage.prefixPath}/` : '')) {
    const markdown = await storage.getText(entry.key)
    if (markdown === null) continue

    try {
      const { frontmatter } = splitFrontmatter(markdown)
      items.push(toItem(frontmatter, storage.publicKey(entry.key)))
    } catch (error) {
      console.warn(`[skip] ${entry.key}: ${(error as Error).message}`)
    }
  }

  await storage.writeIndex(items)
  return items
}

async function upsertIndex(storage: WorksStorage, item: WorkItem): Promise<void> {
  const index = await storage.readIndex()
  await storage.writeIndex([...index.filter((entry) => entry.md !== item.md), item])
}

function workTemplate(id: string): string {
  return `---
id: ${id}
title: 新作品
summary: 一句话介绍这个作品。
category: 设计
catalog: work
order: 100
accent: mint
platforms:
  - Web
tags:
  - 标签
featured: 1
tabs:
  - 概览
  - 使用
---

概览正文（tabs 之外的内容，可留空）

::::tabs
:::tab
## 概览

这里写作品的整体介绍。
:::
:::tab
## 使用

这里写使用方式、细节或截图说明。
:::
::::
`
}

function workCommand(storage: WorksStorage, positional: string[], flags: ParsedArgs['flags'], json: boolean): void {
  const action = positional[0]

  if (action !== 'init') {
    throw new Error('用法：10coding-works work init [name] [--out file] [--stdout] [--force]')
  }

  const fallbackId = 'new-work'
  const raw = positional[1] ?? fallbackId
  const id = assertId(raw.replace(/\.md$/i, ''))
  const markdown = workTemplate(id)

  if (flags.stdout === true) {
    process.stdout.write(markdown)
    return
  }

  const target = typeof flags.out === 'string'
    ? resolve(flags.out)
    : join(process.cwd(), `${id}.md`)

  if (existsSync(target) && flags.force !== true) {
    throw new Error(`文件已存在：${target}（覆盖请加 --force）`)
  }

  mkdirSync(join(target, '..'), { recursive: true })
  writeFileSync(target, markdown, 'utf8')
  emit({ ok: true, id, file: target, next: `编辑后执行 works add ${target}` }, json)
}

interface WorksDiff {
  kind: 'local-only' | 'remote-only' | 'changed' | 'works.json' | 'site.json'
  path: string
}

async function checkCommand(storage: WorksStorage, flags: ParsedArgs['flags'], json: boolean): Promise<void> {
  const fromDir = typeof flags.from === 'string' ? flags.from : join(process.cwd(), 'works')
  if (!existsSync(fromDir)) throw new Error(`目录不存在：${fromDir}`)

  const localFiles = walkMarkdown(fromDir)
  const remote = new Map(
    (await storage.listMarkdown(storage.prefixPath ? `${storage.prefixPath}/` : '')).map((item) => [
      item.key,
      item.etag,
    ]),
  )

  const differences: WorksDiff[] = []
  const localKeys = new Set<string>()

  for (const file of localFiles) {
    const rel = relative(fromDir, file).split(sep).join('/')
    if (rel.startsWith('assets/')) continue

    const key = storage.keyFor(rel)
    localKeys.add(key)

    const etag = remote.get(key)
    if (!etag) {
      differences.push({ kind: 'local-only', path: `works/${rel}` })
      continue
    }

    const content = readFileSync(file, 'utf8')

    if (etag !== md5(content)) {
      // ETag 可能是 multipart/被改写，回源内容再确认一次
      const remoteText = await storage.getText(key)
      if (remoteText === null || md5(remoteText) !== md5(content)) {
        differences.push({ kind: 'changed', path: `works/${rel}` })
      }
    }
  }

  for (const key of remote.keys()) {
    if (!localKeys.has(key)) differences.push({ kind: 'remote-only', path: storage.publicKey(key) })
  }

  // works.json（忽略 updatedAt，按 items 比较）
  const localIndexPath = join(fromDir, 'works.json')
  const localIndex = existsSync(localIndexPath) ? JSON.parse(readFileSync(localIndexPath, 'utf8')) : null
  const remoteIndexRaw = await storage.getText(storage.indexKey)
  const remoteIndex = remoteIndexRaw ? JSON.parse(remoteIndexRaw) : null

  const indexItems = (value: { items?: unknown[] } | null) =>
    JSON.stringify(
      [...(value?.items ?? [])].sort((a, b) =>
        String((a as { id?: string }).id).localeCompare(String((b as { id?: string }).id)),
      ),
    )

  if (indexItems(localIndex) !== indexItems(remoteIndex)) {
    differences.push({ kind: 'works.json', path: 'works/works.json' })
  }

  // site.json
  const localSitePath = join(fromDir, 'site.json')
  const localSite = existsSync(localSitePath) ? readFileSync(localSitePath, 'utf8') : null
  const remoteSite = await storage.getText(storage.siteKey)
  if (localSite !== remoteSite) {
    differences.push({ kind: 'site.json', path: 'works/site.json' })
  }

  const consistent = differences.length === 0

  if (json) {
    console.log(JSON.stringify({ ok: consistent, consistent, differences }, null, 2))
  } else if (consistent) {
    console.log('works/ 与远程一致')
  } else {
    console.log('本地 works/ 与远程不一致：')
    for (const item of differences) {
      const mark =
        item.kind === 'local-only' ? '+' : item.kind === 'remote-only' ? '-' : '~'
      console.log(`  ${mark} ${item.kind.padEnd(11)} ${item.path}`)
    }
    console.log('\n本地有改动 → pnpm works publish；远程有新内容 → pnpm works pull')
  }

  if (!consistent) process.exitCode = 1
}

function emit(value: unknown, json: boolean): void {
  console.log(json ? JSON.stringify(value, null, 2) : value)
}

function configCommand(storage: WorksStorage, positional: string[], flags: ParsedArgs['flags'], json: boolean): void {
  const action = positional[0]
  const fileArg = positional[1]

  // works config set config.env —— 允许显式指定配置文件
  if (fileArg && (fileArg.endsWith('.env') || fileArg.includes('/') || fileArg.includes('\\'))) {
    process.env.WORKS_CONFIG = setConfigPath(fileArg)
  }

  if (!action || action === 'get') {
    emit({ path: configPath(), config: maskedConfig(storage.config) }, json)
    return
  }

  if (action === 'path') {
    emit(configPath(), json)
    return
  }

  if (action === 'init') {
    const file = initConfig(flags.force === true)
    emit({ ok: true, path: file }, json)
    return
  }

  if (action === 'set') {
    const patch: Partial<Record<string, string | boolean>> = {}
    const map: Record<string, string> = {
      endpoint: 'endpoint',
      region: 'region',
      bucket: 'bucket',
      'access-key-id': 'accessKeyId',
      'secret-access-key': 'secretAccessKey',
      prefix: 'prefix',
      'force-path-style': 'forcePathStyle',
      'public-base': 'publicBase',
    }

    for (const [flag, key] of Object.entries(map)) {
      const value = flags[flag]
      if (value === undefined) continue
      patch[key] = flag === 'force-path-style' ? value === true || value === 'true' : String(value)
    }

    if (!Object.keys(patch).length) {
      if (!fileArg) throw new Error('works config set 需要至少一个参数，如 --endpoint，或指定配置文件：works config set config.env')

      const existed = existsSync(configPath())
      if (!existed) initConfig()
      emit({ ok: true, path: configPath(), created: !existed }, json)
      return
    }
    const file = saveConfig(patch as never)
    emit({ ok: true, path: file }, json)
    return
  }

  if (action === 'unset') {
    const file = resetConfig(positional.slice(1).filter((item) => !item.endsWith('.env')))
    emit({ ok: true, path: file }, json)
    return
  }

  throw new Error(`未知的 config 子命令：${action}`)
}

export async function run(argv: string[]): Promise<void> {
  const { command, positional, flags } = parseArgs(argv)
  const json = flags.json === true
  const dryRun = flags['dry-run'] === true

  if (command === 'config') {
    configCommand(new WorksStorage(dryRun), positional, flags, json)
    return
  }

  const storage = new WorksStorage(dryRun)

  if (command === 'image') {
    await imageCommand(storage, positional, flags, json, dryRun)
    return
  }

  if (command === 'asset') {
    await assetCommand(storage, positional, flags, json)
    return
  }

  if (command === 'check') {
    await checkCommand(storage, flags, json)
    return
  }

  if (command === 'work') {
    workCommand(storage, positional, flags, json)
    return
  }

  switch (command) {
    case 'list': {
      const objects = await storage.listMarkdown(storage.prefixPath ? `${storage.prefixPath}/` : '')

      if (json) {
        console.log(JSON.stringify({ base: storage.base, objects }, null, 2))
        return
      }

      for (const item of objects) console.log(item.key)
      console.log(`\n共 ${objects.length} 个 md（${storage.base}/）`)
      return
    }

    case 'get': {
      const arg = positional[0]
      if (!arg) throw new Error('用法：10coding-works get <key|文件名>')

      const markdown = await storage.getText(resolveKey(storage, arg))
      if (markdown === null) throw new Error(`不存在：${arg}`)
      process.stdout.write(markdown)
      return
    }

    case 'add':
    case 'set': {
      const file = positional[0] ?? (typeof flags.file === 'string' ? flags.file : undefined)
      if (!file) throw new Error('用法：10coding-works add <file.md>')

      const markdown = readInput(file)
      const { frontmatter, body } = splitFrontmatter(markdown)
      const id = assertId(String(frontmatter.id ?? idFromKey(file)))
      const key = storage.keyFor(basename(file))
      const exists = (await storage.getText(key)) !== null

      if (command === 'add' && exists) throw new Error(`已存在：${key}（用 works set）`)
      if (command === 'set' && !exists) throw new Error(`不存在：${key}（用 works add）`)

      assertTabs(frontmatter, body)
      await storage.putText(key, ensureTrailingNewline(markdown))
      await upsertIndex(storage, toItem({ ...frontmatter, id }, storage.publicKey(key)))
      emit({ ok: true, id, md: key, action: command }, json)
      return
    }

    case 'rm': {
      const arg = positional[0]
      if (!arg) throw new Error('用法：10coding-works rm <key|文件名> --force')

      const key = resolveKey(storage, arg)
      if (flags.force !== true) {
        console.log(`将删除 ${key}。确认请加 --force`)
        return
      }

      const index = await storage.readIndex()
      await storage.writeIndex(index.filter((item) => item.md !== storage.publicKey(key)))
      await storage.deleteKey(key)
      emit({ ok: true, md: key, action: 'rm' }, json)
      return
    }

    case 'index': {
      const items = await rebuildIndex(storage)
      emit({ ok: true, total: items.length }, json)
      return
    }

    case 'pull': {
      const outDir = typeof flags.out === 'string' ? flags.out : join(process.cwd(), 'works')
      const objects = await storage.listMarkdown()

      mkdirSync(outDir, { recursive: true })
      let files = 0

      for (const entry of objects) {
        const markdown = await storage.getText(entry.key)
        if (markdown === null) continue
        const rel = entry.key.slice(storage.base.length + 1)
        const target = join(outDir, rel)
        mkdirSync(join(target, '..'), { recursive: true })
        writeFileSync(target, markdown)
        files += 1
      }

      const rawIndex = await storage.getText(storage.indexKey)
      if (rawIndex !== null) writeFileSync(join(outDir, 'works.json'), rawIndex)

      const siteKey = storage.siteKey
      const rawSite = await storage.getText(siteKey)
      if (rawSite !== null) writeFileSync(join(outDir, 'site.json'), rawSite)

      emit({ ok: true, dir: outDir, files }, json)
      return
    }

    case 'sync':
    case 'publish': {
      const fromDir = typeof flags.from === 'string' ? flags.from : join(process.cwd(), 'works')
      const localFiles = walkMarkdown(fromDir)
      const remote = new Map((await storage.listMarkdown(storage.prefixPath ? `${storage.prefixPath}/` : '')).map((item) => [item.key, item.etag]))
      let uploaded = 0
      let skipped = 0
      let removed = 0

      for (const file of localFiles) {
        const rel = relative(fromDir, file).split(sep).join('/')
        const key = storage.base ? `${storage.base}/${rel}` : rel
        const markdown = readFileSync(file, 'utf8')
        const etag = remote.get(key)

        if (command === 'sync' && etag && etag === md5(markdown)) {
          skipped += 1
          continue
        }

        await storage.putText(key, markdown)
        remote.delete(key)
        uploaded += 1
      }

      if (command === 'sync' && flags.prune === true) {
        for (const key of remote.keys()) {
          await storage.deleteKey(key)
          removed += 1
        }
      }

      // publish 同时同步站点配置；assets 仍由 asset/image 命令单独处理
      if (command === 'publish') {
        const sitePath = join(fromDir, 'site.json')
        if (existsSync(sitePath)) {
          await storage.putText(storage.siteKey, readFileSync(sitePath, 'utf8'), 'application/json; charset=utf-8')
        }
      }

      const items = await rebuildIndex(storage)
      emit({ ok: true, uploaded, skipped, removed, total: items.length }, json)
      return
    }

    case 'site': {
      const action = positional[0] ?? 'upload'
      const siteKey = storage.config.prefix ? `${storage.config.prefix}/site.json` : 'site.json'

      if (action === 'get' || action === 'download') {
        const text = await storage.getText(siteKey)
        if (text === null) throw new Error(`不存在：${siteKey}`)

        const out = typeof flags.out === 'string' ? flags.out : undefined
        if (out) {
          writeFileSync(out, text)
          emit({ ok: true, file: out }, json)
        } else {
          process.stdout.write(text)
        }
        return
      }

      if (action === 'upload' || action === 'set') {
        const defaultSite = join(process.cwd(), 'works', 'site.json')
        const file = positional[1] ?? (typeof flags.file === 'string' ? flags.file : defaultSite)
        const content = readInput(file)

        try {
          JSON.parse(content)
        } catch {
          throw new Error(`不是合法 JSON：${file}`)
        }

        await storage.putText(siteKey, content, 'application/json; charset=utf-8')
        emit({ ok: true, site: siteKey }, json)
        return
      }

      throw new Error('用法：10coding-works site upload [file.json] | works site get [--out file]')
    }

    default:
      console.log(`作品 CLI（10coding-works）

  10coding-works config [init|set|get|unset|path]
  10coding-works list [--json]                     # 原样列出 OSS 上的 md key
  10coding-works get <key|文件名>
  10coding-works work init [name]                  # 在当前目录 <name>.md 生成模板
  10coding-works add <file.md>                     # 上传到 <prefix>/<文件名>
  10coding-works set <file.md>
  10coding-works rm <key|文件名> --force
  10coding-works index                             # 扫描远端 md，重建 works.json
  10coding-works pull [--out <dir>]                # 下载 md + index.json（默认 ./works）
  10coding-works sync [--from <dir>] [--prune]     # 只传改动；--prune 删除远端多余 md
  10coding-works publish [--from <dir>]            # 全量上传 + 重建 works.json
  10coding-works check [--from <dir>] [--json]     # 比较本地 works/ 与远程是否一致
  10coding-works image upload <file.md...>         # 把 md 里的本地图片转存到 <prefix>/assets/<hash>
  10coding-works asset upload <file|dir>            # 上传资源到 <prefix>/assets/
  10coding-works asset list                        # 列出 assets/
  10coding-works asset rm <name> --force           # 删除资源
  10coding-works site upload [file.json]           # 上传站点配置到 <prefix>/site.json
  10coding-works site get [--out file]             # 下载站点配置

通用：--dry-run  --json
`)
  }
}
