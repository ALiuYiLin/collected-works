export interface WorkItem {
  /** OSS 上的 md key（如 collected-works/works/xxx.md） */
  md: string
  id: string
  url: string
  title: string
  summary: string
  catalog: string
  category: string
  recommend: boolean
  platforms: unknown[]
  accent: string
  icon?: string
  cover?: string
  tags: string[]
  featured?: number
  date?: string
  order: number
}

export interface CliConfig {
  endpoint: string
  region: string
  bucket: string
  accessKeyId: string
  secretAccessKey: string
  prefix: string
  /** 数据根的公开地址（图片等资源的 URL 前缀），如 https://static.10coding.com/works */
  publicBase: string
  forcePathStyle: boolean
}

export type CliFlags = Record<string, string | true>
