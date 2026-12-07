import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { CliConfig } from './types'

const ENV_KEYS = [
  'NUXT_S3_ENDPOINT',
  'NUXT_S3_REGION',
  'NUXT_S3_BUCKET',
  'NUXT_S3_ACCESS_KEY_ID',
  'NUXT_S3_SECRET_ACCESS_KEY',
  'NUXT_S3_PREFIX',
  'NUXT_S3_FORCE_PATH_STYLE',
] as const

/** 向上找 pnpm-workspace.yaml，定位仓库根目录 */
export function findRepoRoot(start = process.cwd()): string {
  let current = start

  while (true) {
    if (existsSync(join(current, 'pnpm-workspace.yaml'))) return current
    const parent = dirname(current)
    if (parent === current) return start
    current = parent
  }
}

/** 读 web/.env（存在才读，不覆盖已有环境变量） */
export function loadEnvFile(repoRoot = findRepoRoot()): void {
  const file = join(repoRoot, 'web', '.env')
  if (!existsSync(file)) return

  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!match) continue
    const [, key, raw] = match
    if (!key || process.env[key] !== undefined) continue
    process.env[key] = (raw ?? '').replace(/^["']|["']$/g, '')
  }
}

function normalizeEndpoint(raw: string): { endpoint: string; region: string } {
  const trimmed = raw.trim()
  if (!trimmed) return { endpoint: '', region: '' }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  const url = new URL(withProtocol)

  const ossMatch = url.hostname.match(/^oss-([a-z0-9-]+)\.aliyuncs\.com$/i)
  if (ossMatch?.[1]) url.hostname = `s3.oss-${ossMatch[1]}.aliyuncs.com`

  const regionMatch = url.hostname.match(/oss-([a-z0-9-]+?)\.aliyuncs\.com$/i)
  return { endpoint: url.origin, region: regionMatch?.[1] ?? '' }
}

export function readConfig(): CliConfig {
  loadEnvFile()

  const env = (key: (typeof ENV_KEYS)[number], fallback = ''): string =>
    (process.env[key] ?? fallback).trim()

  const normalized = normalizeEndpoint(env('NUXT_S3_ENDPOINT'))

  return {
    endpoint: normalized.endpoint,
    region: env('NUXT_S3_REGION') || normalized.region || 'auto',
    bucket: env('NUXT_S3_BUCKET'),
    accessKeyId: env('NUXT_S3_ACCESS_KEY_ID'),
    secretAccessKey: env('NUXT_S3_SECRET_ACCESS_KEY'),
    prefix: (env('NUXT_S3_PREFIX') || 'collected-works').replace(/^\/+|\/+$/g, ''),
    forcePathStyle: env('NUXT_S3_FORCE_PATH_STYLE') === 'true',
  }
}

export function assertConfig(config: CliConfig): void {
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

export function worksPrefix(config: CliConfig): string {
  return config.prefix ? `${config.prefix}/works` : 'works'
}
