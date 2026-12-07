export interface WorkItem {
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
  forcePathStyle: boolean
}

export interface Flags {
  [key: string]: string | boolean | undefined
}
