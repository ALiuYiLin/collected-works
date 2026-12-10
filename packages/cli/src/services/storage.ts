import { createHash } from 'node:crypto'
import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { assertConfig, resolveConfig, worksPrefix } from './config'
import type { CliConfig, WorkItem } from '../types'

export function md5(body: string | Buffer): string {
  return createHash('md5').update(body).digest('hex')
}

export class WorksStorage {
  readonly config: CliConfig
  readonly base: string
  private readonly dryRun: boolean
  private client?: S3Client

  constructor(dryRun = false) {
    this.config = resolveConfig()
    this.base = worksPrefix(this.config)
    this.dryRun = dryRun
  }

  private s3(): S3Client {
    assertConfig(this.config)
    this.client ??= new S3Client({
      endpoint: this.config.endpoint,
      region: this.config.region,
      forcePathStyle: this.config.forcePathStyle,
      credentials: {
        accessKeyId: this.config.accessKeyId,
        secretAccessKey: this.config.secretAccessKey,
      },
    })
    return this.client
  }

  get prefixPath(): string {
    return this.base
  }

  get indexKey(): string {
    return this.base ? `${this.base}/works.json` : 'works.json'
  }

  get siteKey(): string {
    return this.base ? `${this.base}/site.json` : 'site.json'
  }

  get assetPrefix(): string {
    return this.base ? `${this.base}/assets/` : 'assets/'
  }

  get mdPrefix(): string {
    return this.base ? `${this.base}/md/` : 'md/'
  }

  mdKey(hash: string): string {
    return `${this.mdPrefix}${hash}.md`
  }

  assetKey(name: string): string {
    return `${this.assetPrefix}${name.replace(/^\/+/, '')}`
  }

  async putObject(key: string, body: Buffer | string, contentType: string): Promise<void> {
    if (this.dryRun) {
      console.log(`[dry-run] PUT ${key} (${typeof body === 'string' ? Buffer.byteLength(body) : body.length} bytes)`)
      return
    }

    await this.s3().send(
      new PutObjectCommand({
        Bucket: this.config.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: 'public, max-age=31536000, immutable',
      }),
    )
    console.log(`PUT ${key}`)
  }

  async listAssets(): Promise<{ key: string; etag: string }[]> {
    return this.listObjects(this.assetPrefix)
  }

  keyFor(name: string): string {
    const clean = name.replace(/^\/+/, '')
    return this.base ? `${this.base}/${clean}` : clean
  }

  /** OSS key → works.json / 前端使用的相对路径（相对数据根） */
  publicKey(key: string): string {
    return this.base && key.startsWith(`${this.base}/`) ? key.slice(this.base.length + 1) : key
  }

  async getText(key: string): Promise<string | null> {
    try {
      const result = await this.s3().send(
        new GetObjectCommand({ Bucket: this.config.bucket, Key: key }),
      )
      return (await result.Body?.transformToString('utf-8')) ?? ''
    } catch (error) {
      const name = (error as { name?: string }).name
      if (name === 'NoSuchKey' || name === 'NotFound') return null
      throw error
    }
  }

  async putText(
    key: string,
    body: string,
    contentType = 'text/markdown; charset=utf-8',
  ): Promise<void> {
    if (this.dryRun) {
      console.log(`[dry-run] PUT ${key} (${Buffer.byteLength(body)} bytes)`)
      return
    }

    await this.s3().send(
      new PutObjectCommand({
        Bucket: this.config.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: 'no-cache',
      }),
    )
    console.log(`PUT ${key}`)
  }

  async deleteKey(key: string): Promise<void> {
    if (this.dryRun) {
      console.log(`[dry-run] DELETE ${key}`)
      return
    }

    await this.s3().send(new DeleteObjectCommand({ Bucket: this.config.bucket, Key: key }))
    console.log(`DELETE ${key}`)
  }

  /** ListObjects：返回 key + ETag，原样反映 OSS 上的内容 */
  async listObjects(prefix = `${this.base}/`): Promise<{ key: string; etag: string }[]> {
    const items: { key: string; etag: string }[] = []
    let token: string | undefined

    do {
      const result = await this.s3().send(
        new ListObjectsV2Command({
          Bucket: this.config.bucket,
          Prefix: prefix,
          ContinuationToken: token,
        }),
      )

      for (const item of result.Contents ?? []) {
        if (!item.Key) continue
        items.push({ key: item.Key, etag: (item.ETag ?? '').replace(/"/g, '') })
      }

      token = result.IsTruncated ? result.NextContinuationToken : undefined
    } while (token)

    return items
  }

  async listMarkdown(prefix = this.mdPrefix): Promise<{ key: string; etag: string }[]> {
    return (await this.listObjects(prefix)).filter((item) => item.key.endsWith('.md'))
  }

  /** 数据根下所有 md（排除 assets），用于 prune/迁移 */
  async listAllMarkdown(): Promise<{ key: string; etag: string }[]> {
    const assetPrefix = this.assetPrefix
    return (await this.listObjects(this.base ? `${this.base}/` : '')).filter(
      (item) => item.key.endsWith('.md') && !item.key.startsWith(assetPrefix),
    )
  }

  async readIndex(): Promise<WorkItem[]> {
    const raw = await this.getText(this.indexKey)
    if (raw === null) return []
    const parsed = JSON.parse(raw) as { items?: WorkItem[] }
    return Array.isArray(parsed.items) ? parsed.items : []
  }

  async writeIndex(items: WorkItem[]): Promise<void> {
    const sorted = [...items].sort((a, b) => a.order - b.order)
    await this.putText(
      this.indexKey,
      JSON.stringify({ schema: 1, updatedAt: new Date().toISOString(), items: sorted }, null, 2),
      'application/json; charset=utf-8',
    )
  }
}
