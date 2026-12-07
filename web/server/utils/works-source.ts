import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { WorkDetailPayload, WorkSourcePayload, WorksResponse } from '#shared/types/work'
import { getText, readS3Config } from './s3'
import { parseWorkMarkdown } from './work-md'

const ID_RE = /^[a-z0-9][a-z0-9-]*$/i

export interface WorksSource {
  list(): Promise<WorksResponse>
  detail(id: string): Promise<WorkDetailPayload | undefined>
  source(id: string): Promise<WorkSourcePayload | undefined>
}

function parseIndex(raw: string): WorksResponse {
  let parsed: { items?: unknown }
  try {
    parsed = JSON.parse(raw) as { items?: unknown }
  } catch (error) {
    throw createError({
      statusCode: 502,
      statusMessage: `works/index.json 不是合法 JSON：${error instanceof Error ? error.message : String(error)}`,
    })
  }

  const items = Array.isArray(parsed.items) ? parsed.items : []
  return { total: items.length, items: items as WorksResponse['items'] }
}

/** 本地模式：直接读 server/works/index.json 与 items/<id>.md（开发用） */
function localPaths() {
  const root = join(process.cwd(), 'server', 'works')
  return {
    root,
    index: join(root, 'index.json'),
    item: (id: string) => join(root, 'items', `${id}.md`),
  }
}

const localSource: WorksSource = {
  async list() {
    const { index } = localPaths()
    if (!existsSync(index)) return { total: 0, items: [] }
    return parseIndex(readFileSync(index, 'utf8'))
  },

  async detail(id) {
    const { item } = localPaths()
    if (!ID_RE.test(id) || !existsSync(item(id))) return undefined
    return parseWorkMarkdown(id, readFileSync(item(id), 'utf8')).detail
  },

  async source(id) {
    const { item } = localPaths()
    if (!ID_RE.test(id) || !existsSync(item(id))) return undefined
    return parseWorkMarkdown(id, readFileSync(item(id), 'utf8')).source
  },
}

/** OSS 模式：works/index.json + works/items/<id>.md */
const ossSource: WorksSource = {
  async list() {
    const raw = await getText('works/index.json')
    if (raw === null) {
      throw createError({
        statusCode: 503,
        statusMessage: '对象存储中没有 works/index.json，请先执行 pnpm works:index && pnpm upload:works --apply',
      })
    }
    return parseIndex(raw)
  },

  async detail(id) {
    if (!ID_RE.test(id)) return undefined
    const markdown = await getText(`works/items/${id}.md`)
    if (markdown === null) return undefined
    return parseWorkMarkdown(id, markdown).detail
  },

  async source(id) {
    if (!ID_RE.test(id)) return undefined
    const markdown = await getText(`works/items/${id}.md`)
    if (markdown === null) return undefined
    return parseWorkMarkdown(id, markdown).source
  },
}

/** 配置了 S3 就读对象存储，否则回退本地文件（开发用） */
export function getWorksSource(): WorksSource {
  return readS3Config() ? ossSource : localSource
}
