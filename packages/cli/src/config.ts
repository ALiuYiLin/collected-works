import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import type { CliConfig } from './types'

const DEFAULTS: CliConfig = {
  endpoint: 'https://s3.oss-cn-beijing.aliyuncs.com',
  region: 'cn-beijing',
  bucket: '',
  accessKeyId: '',
  secretAccessKey: '',
  prefix: 'collected-works',
  forcePathStyle: false,
}

export function configPath(): string {
  if (process.env.WORKS_CONFIG) return process.env.WORKS_CONFIG
  const base = process.env.XDG_CONFIG_HOME || process.env.APPDATA || join(homedir(), '.config')
  return join(base, 'works', 'config.json')
}

export function readConfigFile(): Partial<CliConfig> {
  const file = configPath()
  if (!existsSync(file)) return {}

  try {
    return JSON.parse(readFileSync(file, 'utf8')) as Partial<CliConfig>
  } catch (error) {
    throw new Error(`配置文件不是合法 JSON：${file}（${(error as Error).message}）`)
  }
}

export function saveConfig(patch: Partial<CliConfig>): string {
  const file = configPath()
  const next = { ...readConfigFile(), ...patch }
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`, 'utf8')

  try {
    chmodSync(file, 0o600)
  } catch {
    // Windows 上忽略
  }

  return file
}

export function resetConfig(keys: string[]): string {
  const file = configPath()
  const current = readConfigFile() as Record<string, unknown>

  if (!keys.length) {
    writeFileSync(file, '{}\n', 'utf8')
    return file
  }

  for (const key of keys) delete current[key]
  writeFileSync(file, `${JSON.stringify(current, null, 2)}\n`, 'utf8')
  return file
}

function envValue(...names: string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name]
    if (value !== undefined && value.trim()) return value.trim()
  }
  return undefined
}

/** 环境变量 > 配置文件 > 默认值 */
export function resolveConfig(): CliConfig {
  const file = readConfigFile()

  return {
    endpoint:
      envValue('WORKS_ENDPOINT', 'NUXT_S3_ENDPOINT') ?? file.endpoint ?? DEFAULTS.endpoint,
    region: envValue('WORKS_REGION', 'NUXT_S3_REGION') ?? file.region ?? DEFAULTS.region,
    bucket: envValue('WORKS_BUCKET', 'NUXT_S3_BUCKET') ?? file.bucket ?? DEFAULTS.bucket,
    accessKeyId:
      envValue('WORKS_ACCESS_KEY_ID', 'NUXT_S3_ACCESS_KEY_ID') ??
      file.accessKeyId ??
      DEFAULTS.accessKeyId,
    secretAccessKey:
      envValue('WORKS_SECRET_ACCESS_KEY', 'NUXT_S3_SECRET_ACCESS_KEY') ??
      file.secretAccessKey ??
      DEFAULTS.secretAccessKey,
    prefix: (envValue('WORKS_PREFIX', 'NUXT_S3_PREFIX') ?? file.prefix ?? DEFAULTS.prefix).replace(
      /^\/+|\/+$/g,
      '',
    ),
    forcePathStyle:
      (envValue('WORKS_FORCE_PATH_STYLE', 'NUXT_S3_FORCE_PATH_STYLE') ??
        String(file.forcePathStyle ?? DEFAULTS.forcePathStyle)) === 'true',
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
    throw new Error(
      `缺少 S3 配置：${missing.join(', ')}（先运行 works config set --endpoint ... --bucket ... --access-key-id ... --secret-access-key ...）`,
    )
  }
}

export function worksPrefix(config: CliConfig): string {
  return config.prefix ? `${config.prefix}/works` : 'works'
}

export function maskedConfig(config: CliConfig): Record<string, string> {
  return {
    endpoint: config.endpoint,
    region: config.region,
    bucket: config.bucket,
    accessKeyId: config.accessKeyId ? `${config.accessKeyId.slice(0, 4)}***` : '',
    secretAccessKey: config.secretAccessKey ? '***' : '',
    prefix: config.prefix,
    forcePathStyle: String(config.forcePathStyle),
  }
}
