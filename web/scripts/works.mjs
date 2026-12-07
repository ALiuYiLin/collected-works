// 作品 CLI：直接读写 OSS 上的 works/index.json 与 works/items/*.md
//
//   pnpm works list [--json]
//   pnpm works get <id>
//   pnpm works add --file draft.md        # 或 --stdin
//   pnpm works set <id> --file draft.md   # 或 --stdin
//   pnpm works rm <id> [--force]
//   pnpm works index                      # 扫描远端 items/*.md 重建 index.json
//   pnpm works pull [--out ../../works]   # 把远端数据拉到本地（默认仓库根 works/）
//   pnpm works publish [--from ../../works] # 把本地 md 全量上传并重建 index
//
// 通用参数：--dry-run 只打印不写入；--json 输出机器可读结果。
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { parse as parseYaml } from 'yaml'

const webRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const repoRoot = dirname(webRoot)
const defaultLocalDir = join(repoRoot, 'works')

const args = process.argv.slice(2)
const command = args[0]
const flags = new Set(args.filter((arg) => arg.startsWith('--')))
const positional = args.slice(1).filter((arg) => !arg.startsWith('--'))

const env = (key, fallback = '') => (process.env[key] ?? fallback).trim()
const dryRun = flags.has('--dry-run')
const json = flags.has('--json')

function flagValue(name) {
  const index = args.indexOf(name)
  return index >= 0 ? args[index + 1] : undefined
}

function normalizeEndpoint(raw) {
  const trimmed = raw.trim()
  if (!trimmed) return { endpoint: '', region: '' }
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  const url = new URL(withProtocol)
  const ossMatch = url.hostname.match(/^oss-([a-z0-9-]+)\.aliyuncs\.com$/i)
  if (ossMatch) url.hostname = `s3.oss-${ossMatch[1]}.aliyuncs.com`
  const regionMatch = url.hostname.match(/oss-([a-z0-9-]+?)\.aliyuncs\.com$/i)
  return { endpoint: url.origin, region: regionMatch?.[1] ?? '' }
}

const normalized = normalizeEndpoint(env('NUXT_S3_ENDPOINT'))
const config = {
  endpoint: normalized.endpoint,
  region: env('NUXT_S3_REGION') || normalized.region || 'auto',
  bucket: env('NUXT_S3_BUCKET'),
  accessKeyId: env('NUXT_S3_ACCESS_KEY_ID'),
  secretAccessKey: env('NUXT_S3_SECRET_ACCESS_KEY'),
  prefix: (env('NUXT_S3_PREFIX') || 'collected-works').replace(/^\/+|\/+$/g, ''),
  forcePathStyle: env('NUXT_S3_FORCE_PATH_STYLE') === 'true',
}

const prefixBase = config.prefix ? `${config.prefix}/works` : 'works'

function client() {
  const missing = Object.entries({
    endpoint: config.endpoint,
    bucket: config.bucket,
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
  })
    .filter(([, value]) => !value)
    .map(([key]) => key)

  if (missing.length) {
    throw new Error(`缺少 S3 配置：${missing.join(', ')}（在 web/.env 里配置 NUXT_S3_*）`)
  }

  return new S3Client({
    endpoint: config.endpoint,
    region: config.region,
    forcePathStyle: config.forcePathStyle,
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
  })
}

async function getText(key) {
  try {
    const result = await client().send(new GetObjectCommand({ Bucket: config.bucket, Key: key }))
    return (await result.Body?.transformToString('utf-8')) ?? ''
  } catch (error) {
    if (error?.name === 'NoSuchKey' || error?.name === 'NotFound') return null
    throw error
  }
}

async function putText(key, body, contentType = 'text/markdown; charset=utf-8') {
  if (dryRun) {
    console.log(`[dry-run] PUT ${key} (${Buffer.byteLength(body)} bytes)`)
    return
  }
  await client().send(
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: 'no-cache',
    }),
  )
  console.log(`PUT ${key}`)
}

async function deleteKey(key) {
  if (dryRun) {
    console.log(`[dry-run] DELETE ${key}`)
    return
  }
  await client().send(new DeleteObjectCommand({ Bucket: config.bucket, Key: key }))
  console.log(`DELETE ${key}`)
}

async function listRemoteKeys(prefix) {
  const keys = []
  let token
  do {
    const result = await client().send(
      new ListObjectsV2Command({ Bucket: config.bucket, Prefix: prefix, ContinuationToken: token }),
    )
    for (const item of result.Contents ?? []) {
      if (item.Key) keys.push(item.Key)
    }
    token = result.IsTruncated ? result.NextContinuationToken : undefined
  } while (token)
  return keys
}

function splitFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!match) throw new Error('md 缺少 frontmatter（--- ... ---）')
  return { frontmatter: parseYaml(match[1]) ?? {}, body: markdown.slice(match[0].length) }
}

function toItem(frontmatter, id) {
  const required = ['title', 'summary', 'category']
  for (const field of required) {
    if (typeof frontmatter[field] !== 'string' || !frontmatter[field].trim()) {
      throw new Error(`frontmatter 缺少 ${field}`)
    }
  }


  return {
    id: String(frontmatter.id ?? id),
    url: String(frontmatter.url ?? `/works/${frontmatter.id ?? id}`),
    title: String(frontmatter.title),
    summary: String(frontmatter.summary),
    catalog: frontmatter.catalog ?? 'work',
    category: String(frontmatter.category),
    recommend: frontmatter.recommend === true,
    platforms: Array.isArray(frontmatter.platforms) ? frontmatter.platforms : [],
    accent: frontmatter.accent ?? 'mint',
    icon: frontmatter.icon,
    cover: frontmatter.cover,
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : [],
    featured: typeof frontmatter.featured === 'number' ? frontmatter.featured : undefined,
    date: frontmatter.date,
    order: typeof frontmatter.order === 'number' ? frontmatter.order : 999,
  }
}

function assertTabs(frontmatter, body) {
  const titles = Array.isArray(frontmatter.tabs) ? frontmatter.tabs : []
  const blocks = (body.match(/^:::tab\s*$/gm) ?? []).length
  if (titles.length !== blocks) {
    throw new Error(`tabs 数量不一致：frontmatter.tabs=${titles.length}，正文 :::tab=${blocks}`)
  }
}

async function readIndex() {
  const raw = await getText(`${prefixBase}/index.json`)
  if (raw === null) return []
  return JSON.parse(raw).items ?? []
}

async function writeIndex(items) {
  const sorted = [...items].sort((a, b) => a.order - b.order)
  await putText(
    `${prefixBase}/index.json`,
    JSON.stringify({ schema: 1, updatedAt: new Date().toISOString(), items: sorted }, null, 2),
    'application/json; charset=utf-8',
  )
}

function readInput() {
  const file = flagValue('--file')
  if (file && file !== '-') return readFileSync(file, 'utf8')
  if (file === '-' || flags.has('--stdin')) return readFileSync(0, 'utf8')
  throw new Error('需要 --file <path> 或 --stdin')
}

function output(value) {
  if (json) {
    console.log(JSON.stringify(value, null, 2))
    return
  }
  console.log(value)
}

async function main() {
  switch (command) {
    case 'list': {
      const items = await readIndex()
      if (json) {
        console.log(JSON.stringify({ total: items.length, items }, null, 2))
        return
      }
      for (const item of items) {
        console.log(`${item.id}\t${item.order}\t${item.title}`)
      }
      console.log(`\n共 ${items.length} 件`)
      return
    }

    case 'get': {
      const id = positional[0]
      if (!id) throw new Error('用法：works get <id>')
      const markdown = await getText(`${prefixBase}/items/${id}.md`)
      if (markdown === null) throw new Error(`作品不存在：${id}`)
      process.stdout.write(markdown)
      return
    }

    case 'add':
    case 'set': {
      const isAdd = command === 'add'
      const idArg = isAdd ? flagValue('--id') : positional[0]
      const markdown = readInput()
      const { frontmatter, body } = splitFrontmatter(markdown)
      const id = String(frontmatter.id ?? idArg ?? '').trim()

      if (!/^[a-z0-9][a-z0-9-]*$/i.test(id)) throw new Error(`非法作品 id：${id}`)
      assertTabs(frontmatter, body)

      const index = await readIndex()
      const exists = index.some((item) => item.id === id)
      if (isAdd && exists) throw new Error(`作品已存在：${id}（要用 works set）`)
      if (!isAdd && !exists) throw new Error(`作品不存在：${id}（要用 works add）`)

      const item = toItem({ ...frontmatter, id }, id)
      const target = `${prefixBase}/items/${id}.md`
      await putText(target, markdown.endsWith('\n') ? markdown : `${markdown}\n`)
      await writeIndex(isAdd ? [...index, item] : index.map((entry) => (entry.id === id ? item : entry)))
      output({ ok: true, id, action: isAdd ? 'add' : 'set' })
      return
    }

    case 'rm': {
      const id = positional[0]
      if (!id) throw new Error('用法：works rm <id>')
      const index = await readIndex()
      if (!index.some((item) => item.id === id)) throw new Error(`作品不存在：${id}`)
      if (!flags.has('--force')) {
        console.log(`将删除 ${id}（md + 总表条目）。确认请加 --force`)
        return
      }
      await writeIndex(index.filter((item) => item.id !== id))
      await deleteKey(`${prefixBase}/items/${id}.md`)
      output({ ok: true, id, action: 'rm' })
      return
    }

    case 'index': {
      const keys = await listRemoteKeys(`${prefixBase}/items/`)
      const items = []
      for (const key of keys.filter((key) => key.endsWith('.md'))) {
        const id = key.slice(key.lastIndexOf('/') + 1, -3)
        const markdown = await getText(key)
        if (markdown === null) continue
        const { frontmatter } = splitFrontmatter(markdown)
        items.push(toItem(frontmatter, id))
      }
      await writeIndex(items)
      output({ ok: true, total: items.length })
      return
    }

    case 'pull': {
      const outDir = flagValue('--out') ?? defaultLocalDir
      mkdirSync(join(outDir, 'items'), { recursive: true })
      const indexRaw = await getText(`${prefixBase}/index.json`)
      if (indexRaw !== null) writeFileSync(join(outDir, 'index.json'), indexRaw)
      const keys = await listRemoteKeys(`${prefixBase}/items/`)
      let count = 0
      for (const key of keys.filter((key) => key.endsWith('.md'))) {
        const markdown = await getText(key)
        if (markdown === null) continue
        writeFileSync(join(outDir, 'items', key.slice(key.lastIndexOf('/') + 1)), markdown)
        count += 1
      }
      output({ ok: true, dir: outDir, files: count })
      return
    }

    case 'publish': {
      const fromDir = flagValue('--from') ?? defaultLocalDir
      const itemsDir = join(fromDir, 'items')
      if (!existsSync(itemsDir)) throw new Error(`目录不存在：${itemsDir}`)

      const items = []
      const markdowns = []
      for (const file of readdirSync(itemsDir).filter((name) => name.endsWith('.md'))) {
        const id = file.slice(0, -3)
        const markdown = readFileSync(join(itemsDir, file), 'utf8')
        const { frontmatter, body } = splitFrontmatter(markdown)
        assertTabs(frontmatter, body)
        items.push(toItem({ ...frontmatter, id }, id))
        markdowns.push({ id, markdown })
      }

      for (const { id, markdown } of markdowns) {
        await putText(`${prefixBase}/items/${id}.md`, markdown)
      }
      await writeIndex(items)
      output({ ok: true, total: items.length })
      return
    }

    default:
      console.log(`作品 CLI

  works list [--json]
  works get <id>
  works add --file <md> [--id <id>]     # 或 --stdin
  works set <id> --file <md>            # 或 --stdin
  works rm <id> --force
  works index
  works pull [--out <dir>]
  works publish [--from <dir>]

通用：--dry-run  --json
`)
  }
}

main().catch((error) => {
  console.error(`[works] ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
})
