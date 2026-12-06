import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'

export interface S3Config {
  endpoint: string
  region: string
  bucket: string
  accessKeyId: string
  secretAccessKey: string
  /** 对象 key 前缀，便于一个 bucket 放多套环境；默认 collected-works */
  prefix: string
  forcePathStyle: boolean
}

/**
 * 归一化 endpoint：
 * - 补协议
 * - 阿里云 OSS 的默认域名（oss-<region>.aliyuncs.com）转成 S3 兼容域名（s3.oss-<region>.aliyuncs.com）
 */
function normalizeEndpoint(raw: string): { endpoint: string; region: string } {
  const trimmed = raw.trim()
  if (!trimmed) return { endpoint: '', region: '' }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  const url = new URL(withProtocol)

  const ossMatch = url.hostname.match(/^oss-([a-z0-9-]+)\.aliyuncs\.com$/i)
  if (ossMatch) {
    url.hostname = `s3.oss-${ossMatch[1]}.aliyuncs.com`
  }

  const regionMatch = url.hostname.match(/oss-([a-z0-9-]+?)\.aliyuncs\.com$/i)
  return { endpoint: url.origin, region: regionMatch?.[1] ?? '' }
}

/** 未配置 S3 时返回 null，调用方据此回退到本地文件 */
export function readS3Config(): S3Config | null {
  const config = useRuntimeConfig()

  // 优先 NUXT_S3_*，其次兼容阿里云函数计算里常用的 OSS_*
  const endpointRaw =
    String(config.s3Endpoint ?? '').trim()
    || String(process.env.NUXT_S3_ENDPOINT ?? '').trim()
    || String(process.env.OSS_ENDPOINT ?? '').trim()
  const bucket =
    String(config.s3Bucket ?? '').trim()
    || String(process.env.NUXT_S3_BUCKET ?? '').trim()
    || String(process.env.OSS_BUCKET ?? '').trim()
  const accessKeyId =
    String(config.s3AccessKeyId ?? '').trim()
    || String(process.env.NUXT_S3_ACCESS_KEY_ID ?? '').trim()
    || String(process.env.OSS_ACCESS_KEY_ID ?? '').trim()
  const secretAccessKey =
    String(config.s3SecretAccessKey ?? '').trim()
    || String(process.env.NUXT_S3_SECRET_ACCESS_KEY ?? '').trim()
    || String(process.env.OSS_ACCESS_KEY_SECRET ?? '').trim()

  if (!endpointRaw || !bucket || !accessKeyId || !secretAccessKey) return null

  const { endpoint, region: inferredRegion } = normalizeEndpoint(endpointRaw)
  const configuredRegion =
    String(config.s3Region ?? '').trim()
    || String(process.env.NUXT_S3_REGION ?? '').trim()
    || String(process.env.OSS_REGION ?? '').trim()

  return {
    endpoint,
    region: configuredRegion && configuredRegion !== 'auto' ? configuredRegion : inferredRegion || 'auto',
    bucket,
    accessKeyId,
    secretAccessKey,
    prefix: String(config.s3Prefix ?? 'collected-works').replace(/^\/+|\/+$/g, ''),
    forcePathStyle: String(config.s3ForcePathStyle ?? '') === 'true',
  }
}

let client: S3Client | null = null
let clientSignature = ''

function getClient(config: S3Config): S3Client {
  const signature = `${config.endpoint}|${config.region}|${config.accessKeyId}|${config.forcePathStyle}`

  if (!client || clientSignature !== signature) {
    client = new S3Client({
      endpoint: config.endpoint,
      region: config.region,
      forcePathStyle: config.forcePathStyle,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    })
    clientSignature = signature
  }

  return client
}

export function objectKey(config: S3Config, key: string): string {
  const clean = key.replace(/^\/+/, '')
  return config.prefix ? `${config.prefix}/${clean}` : clean
}

/** 读取文本对象；不存在返回 null */
export async function getText(key: string): Promise<string | null> {
  const config = readS3Config()
  if (!config) return null

  try {
    const result = await getClient(config).send(
      new GetObjectCommand({ Bucket: config.bucket, Key: objectKey(config, key) }),
    )
    return (await result.Body?.transformToString('utf-8')) ?? ''
  } catch (error) {
    const name = (error as { name?: string }).name
    if (name === 'NoSuchKey' || name === 'NotFound') return null
    throw error
  }
}

export async function putText(
  key: string,
  body: string,
  contentType = 'application/json; charset=utf-8',
): Promise<void> {
  const config = readS3Config()
  if (!config) throw new Error('S3 未配置')

  await getClient(config).send(
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: objectKey(config, key),
      Body: body,
      ContentType: contentType,
    }),
  )
}
