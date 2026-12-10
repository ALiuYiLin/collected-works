import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import type { CliConfig } from '../types'

type ConfigKey = keyof CliConfig

const DEFAULTS: CliConfig = {
  endpoint: 'https://s3.oss-cn-beijing.aliyuncs.com',
  region: 'cn-beijing',
  bucket: '',
  accessKeyId: '',
  secretAccessKey: '',
  prefix: 'collected-works',
  publicBase: '',
  forcePathStyle: false,
}

const FILE_KEYS: Record<string, ConfigKey> = {
  WORKS_ENDPOINT: 'endpoint',
  WORKS_REGION: 'region',
  WORKS_BUCKET: 'bucket',
  WORKS_ACCESS_KEY_ID: 'accessKeyId',
  WORKS_SECRET_ACCESS_KEY: 'secretAccessKey',
  WORKS_PREFIX: 'prefix',
  WORKS_PUBLIC_BASE: 'publicBase',
  WORKS_FORCE_PATH_STYLE: 'forcePathStyle',
  // 兼容直接复用 .env
  NUXT_S3_ENDPOINT: 'endpoint',
  NUXT_S3_REGION: 'region',
  NUXT_S3_BUCKET: 'bucket',
  NUXT_S3_ACCESS_KEY_ID: 'accessKeyId',
  NUXT_S3_SECRET_ACCESS_KEY: 'secretAccessKey',
  NUXT_S3_PREFIX: 'prefix',
  NUXT_PUBLIC_WORKS_BASE_URL: 'publicBase',
  NUXT_S3_FORCE_PATH_STYLE: 'forcePathStyle',
}

const KEY_LABELS: Record<ConfigKey, string> = {
  endpoint: 'S3 兼容 Endpoint（阿里云 OSS 用 https://s3.oss-<region>.aliyuncs.com）',
  region: '区域，例如 cn-beijing',
  bucket: 'Bucket 名称',
  accessKeyId: 'AccessKey ID',
  secretAccessKey: 'AccessKey Secret',
  prefix: '对象前缀，默认 collected-works',
  publicBase: '数据根的公开地址，例如 https://static.10coding.com/works（md 图片转存用）',
  forcePathStyle: '是否 path-style（true/false）',
}

function pointerFile(): string {
  const base = process.env.XDG_CONFIG_HOME || process.env.APPDATA || join(homedir(), '.config')
  return join(base, 'works', 'config-path')
}

function readPointer(): string | undefined {
  try {
    const file = pointerFile()
    if (!existsSync(file)) return undefined
    const value = readFileSync(file, 'utf8').trim()
    return value ? resolve(value) : undefined
  } catch {
    return undefined
  }
}

/** 记住配置文件位置（10coding-works config set <file> 用） */
export function setConfigPath(file: string): string {
  const absolute = resolve(file)
  mkdirSync(dirname(pointerFile()), { recursive: true })
  writeFileSync(pointerFile(), absolute + '\n', 'utf8')
  return absolute
}

export function configPath(): string {
  if (process.env.WORKS_CONFIG) {
    const raw = process.env.WORKS_CONFIG
    return isAbsolute(raw) ? raw : resolve(raw)
  }
  const pointer = readPointer()
  if (pointer) return pointer

  // 默认放在当前工作目录，和项目一起管理
  return resolve('config.env')
}

function parseConfigFile(content: string): Partial<CliConfig> {
  // 兼容旧的 JSON 配置
  if (content.trimStart().startsWith('{')) {
    try {
      return JSON.parse(content) as Partial<CliConfig>
    } catch {
      return {}
    }
  }

  const config: Record<string, unknown> = {}

  for (const line of content.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!match) continue
    const [, rawKey, rawValue] = match
    const key = FILE_KEYS[rawKey ?? '']
    if (!key) continue

    const value = (rawValue ?? '').replace(/^["']|["']$/g, '')
    config[key] = key === 'forcePathStyle' ? value === 'true' : value
  }

  return config as Partial<CliConfig>
}

export function readConfigFile(): Partial<CliConfig> {
  const file = configPath()
  if (!existsSync(file)) return {}

  try {
    return parseConfigFile(readFileSync(file, 'utf8'))
  } catch (error) {
    throw new Error(`读取配置文件失败：${file}（${(error as Error).message}）`)
  }
}

function renderConfigFile(values: Partial<CliConfig>): string {
  const lines = [
    '# works CLI 配置（dotenv 格式）',
    '# 生成：10coding-works config init',
    '# 修改：10coding-works config set --bucket xxx，或直接编辑本文件',
    '',
  ]

  for (const [key, label] of Object.entries(KEY_LABELS)) {
    const typed = key as ConfigKey
    const value = values[typed]
    lines.push(`# ${label}`)
    lines.push(`${Object.keys(FILE_KEYS).find((fileKey) => FILE_KEYS[fileKey] === typed)}=${value ?? ''}`)
    lines.push('')
  }

  return `${lines.join('\n').trimEnd()}\n`
}

function backup(file: string): void {
  if (!existsSync(file)) return
  try {
    copyFileSync(file, `${file}.bak`)
  } catch {
    // 备份失败不阻断写入
  }
}

export function initConfig(overwrite = false): string {
  const file = configPath()

  if (existsSync(file) && !overwrite) {
    throw new Error(`配置已存在：${file}（要覆盖请加 --force）`)
  }

  if (overwrite) backup(file)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, renderConfigFile({}), 'utf8')
  try {
    chmodSync(file, 0o600)
  } catch {
    // Windows 忽略
  }

  return file
}

export function saveConfig(patch: Partial<CliConfig>): string {
  const file = configPath()
  const next = { ...readConfigFile(), ...patch }

  backup(file)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, renderConfigFile(next), 'utf8')
  try {
    chmodSync(file, 0o600)
  } catch {
    // Windows 忽略
  }

  return file
}

export function resetConfig(keys: string[]): string {
  const file = configPath()
  const current = { ...readConfigFile() } as Record<string, unknown>

  for (const key of keys) delete current[key]
  backup(file)
  writeFileSync(file, renderConfigFile(current as Partial<CliConfig>), 'utf8')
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
    publicBase: (envValue('WORKS_PUBLIC_BASE', 'NUXT_PUBLIC_WORKS_BASE_URL') ?? file.publicBase ?? DEFAULTS.publicBase).replace(/\/+$/, ''),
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
      `缺少 S3 配置：${missing.join(', ')}（先运行 10coding-works config init，再 10coding-works config set --endpoint ... --bucket ... --access-key-id ... --secret-access-key ...）`,
    )
  }
}

/** 数据根：prefix 本身（md、works.json、site.json 都在它下面） */
export function worksPrefix(config: CliConfig): string {
  return config.prefix.replace(/^\/+|\/+$/g, '')
}

export function maskedConfig(config: CliConfig): Record<string, string> {
  return {
    endpoint: config.endpoint,
    region: config.region,
    bucket: config.bucket,
    accessKeyId: config.accessKeyId ? `${config.accessKeyId.slice(0, 4)}***` : '',
    secretAccessKey: config.secretAccessKey ? '***' : '',
    prefix: config.prefix,
    publicBase: config.publicBase,
    forcePathStyle: String(config.forcePathStyle),
  }
}
