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

/** 未配置 S3 时返回 null，调用方据此回退到本地文件 */
export function readS3Config(): S3Config | null {
  const config = useRuntimeConfig()
  const endpoint = String(config.s3Endpoint ?? '').trim()
  const bucket = String(config.s3Bucket ?? '').trim()
  const accessKeyId = String(config.s3AccessKeyId ?? '').trim()
  const secretAccessKey = String(config.s3SecretAccessKey ?? '').trim()

  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) return null

  return {
    endpoint,
    region: String(config.s3Region ?? 'auto').trim() || 'auto',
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
