// 把本地 server/works/** 的数据上传到 S3（私有 bucket）：
//   works/index.json          ← 总表（列表用）
//   works/<id>/work.json      ← 单作品详情（含 tabs 标题与文件名）
//   works/<id>/tabs/<file>.md ← 正文
//
// 用法：
//   pnpm upload:works            # 预演：只打印将要写入的 key
//   pnpm upload:works --apply    # 真正上传
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { build } from 'esbuild'

const webRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const worksRoot = join(webRoot, 'server', 'works')
const apply = process.argv.includes('--apply')

const env = (key, fallback = '') => (process.env[key] ?? fallback).trim()

/** 与 server/utils/s3.ts 保持一致：补协议 + 阿里云默认域名转 S3 兼容域名 */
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

const endpointRaw =
  env('NUXT_S3_ENDPOINT') || env('OSS_ENDPOINT') || env('S3_ENDPOINT')
const normalized = normalizeEndpoint(endpointRaw)
const configuredRegion =
  env('NUXT_S3_REGION') || env('OSS_REGION') || env('S3_REGION')

const config = {
  endpoint: normalized.endpoint,
  region: configuredRegion && configuredRegion !== 'auto' ? configuredRegion : normalized.region || 'auto',
  bucket: env('NUXT_S3_BUCKET') || env('OSS_BUCKET') || env('S3_BUCKET'),
  accessKeyId: env('NUXT_S3_ACCESS_KEY_ID') || env('OSS_ACCESS_KEY_ID') || env('S3_ACCESS_KEY_ID'),
  secretAccessKey: env('NUXT_S3_SECRET_ACCESS_KEY') || env('OSS_ACCESS_KEY_SECRET') || env('S3_SECRET_ACCESS_KEY'),
  prefix: (env('NUXT_S3_PREFIX') || env('OSS_PREFIX') || env('S3_PREFIX') || 'collected-works').replace(/^\/+|\/+$/g, ''),
  forcePathStyle: (env('NUXT_S3_FORCE_PATH_STYLE') || env('OSS_FORCE_PATH_STYLE') || env('S3_FORCE_PATH_STYLE') || 'false') === 'true',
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

/** 用 esbuild 把 TS 数据打成一个临时 ESM，再动态 import 出 works 数组 */
async function loadWorks() {
  const outfile = join(webRoot, 'node_modules', '.cache', `works-data-${Date.now()}.mjs`)
  mkdirSync(dirname(outfile), { recursive: true })

  await build({
    entryPoints: [join(worksRoot, 'index.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile,
  })

  const module = await import(pathToFileURL(outfile).href)
  return module.works
}

function buildPayloads(works) {
  const items = works
    .map((work) => {
      const { tabs, ...rest } = work
      void tabs // 总表不带正文
      return rest
    })
    .sort((a, b) => a.order - b.order)

  const payloads = [
    {
      key: 'works/index.json',
      body: JSON.stringify({ schema: 1, updatedAt: new Date().toISOString(), items }, null, 2),
      contentType: 'application/json; charset=utf-8',
    },
  ]

  for (const work of works) {
    const { tabs, ...rest } = work
    payloads.push({
      key: `works/${work.id}/work.json`,
      body: JSON.stringify({ schema: 1, ...rest, tabs }, null, 2),
      contentType: 'application/json; charset=utf-8',
    })

    for (const tab of tabs ?? []) {
      const file = join(worksRoot, work.id, 'tabs', tab.file)
      if (!existsSync(file)) throw new Error(`缺少 tab 文件：${file}`)
      payloads.push({
        key: `works/${work.id}/tabs/${tab.file}`,
        body: readFileSync(file, 'utf8'),
        contentType: 'text/markdown; charset=utf-8',
      })
    }
  }

  return payloads
}

async function main() {
  const works = await loadWorks()
  const payloads = buildPayloads(works)

  console.log(`[upload] works=${works.length} objects=${payloads.length} prefix=${config.prefix}`)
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

  // 先写详情与正文，最后写 index.json：中途失败不会让列表指向半成品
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
