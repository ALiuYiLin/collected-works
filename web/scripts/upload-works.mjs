// 把本地作品数据上传到 S3（私有 bucket）：
//   works/index.json        ← 总表（由 build-works-index.mjs 生成）
//   works/items/<id>.md     ← 每个作品一个 md（frontmatter + 正文 + ::::tabs）
//
// 用法：
//   pnpm upload:works            # 预演：只打印将要写入的 key
//   pnpm upload:works --apply    # 真正上传
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'

const webRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const worksRoot = join(webRoot, 'server', 'works')
const itemsRoot = join(worksRoot, 'items')
const indexFile = join(worksRoot, 'index.json')
const apply = process.argv.includes('--apply')

const env = (key, fallback = '') => (process.env[key] ?? fallback).trim()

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
const configuredRegion = env('NUXT_S3_REGION')

const config = {
  endpoint: normalized.endpoint,
  region: configuredRegion && configuredRegion !== 'auto' ? configuredRegion : normalized.region || 'auto',
  bucket: env('NUXT_S3_BUCKET'),
  accessKeyId: env('NUXT_S3_ACCESS_KEY_ID'),
  secretAccessKey: env('NUXT_S3_SECRET_ACCESS_KEY'),
  prefix: (env('NUXT_S3_PREFIX') || 'collected-works').replace(/^\/+|\/+$/g, ''),
  forcePathStyle: env('NUXT_S3_FORCE_PATH_STYLE') === 'true',
}

function requireConfig() {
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
}

function buildPayloads() {
  if (!existsSync(indexFile)) {
    throw new Error('缺少 server/works/index.json，请先执行 pnpm works:index')
  }

  const files = readdirSync(itemsRoot).filter((file) => file.endsWith('.md'))
  const payloads = files.map((file) => ({
    key: `works/items/${file}`,
    body: readFileSync(join(itemsRoot, file), 'utf8'),
    contentType: 'text/markdown; charset=utf-8',
  }))

  payloads.push({
    key: 'works/index.json',
    body: readFileSync(indexFile, 'utf8'),
    contentType: 'application/json; charset=utf-8',
  })

  return payloads
}

async function main() {
  const payloads = buildPayloads()

  console.log(`[upload] md=${payloads.length - 1} prefix=${config.prefix}`)
  for (const payload of payloads) {
    console.log(`  ${payload.key}  (${Buffer.byteLength(payload.body)} bytes)`)
  }

  if (!apply) {
    console.log('\n预演完成。加 --apply 才会真正写入。')
    return
  }

  requireConfig()

  const client = new S3Client({
    endpoint: config.endpoint,
    region: config.region,
    forcePathStyle: config.forcePathStyle,
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
  })

  // 先写 md，最后写 index.json：中途失败不会让总表指向缺失的 md
  const ordered = [...payloads.filter((item) => !item.key.endsWith('works/index.json')), ...payloads.filter((item) => item.key.endsWith('works/index.json'))]

  for (const payload of ordered) {
    const key = config.prefix ? `${config.prefix}/${payload.key}` : payload.key
    await client.send(
      new PutObjectCommand({
        Bucket: config.bucket,
        Key: key,
        Body: payload.body,
        ContentType: payload.contentType,
        CacheControl: 'no-cache',
      }),
    )
    console.log(`  uploaded ${key}`)
  }

  console.log(`\n完成：${ordered.length} 个对象。`)
}

main().catch((error) => {
  console.error('[upload] 失败：', error instanceof Error ? error.message : error)
  process.exitCode = 1
})
