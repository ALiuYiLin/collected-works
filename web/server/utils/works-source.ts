import { renderMarkdown } from '@collected-works/mdit-render/node'
import type { Work, WorkDetail, WorkDetailPayload, WorksResponse } from '#shared/types/work'
import { works } from '../works'
import { tabContents } from '../works/_tabs.generated'
import { getText, readS3Config } from './s3'

export interface TabMarkdown {
  title: string
  file: string
  /** markdown 原文（给浏览器端编译用） */
  markdown: string
}

export interface WorksSource {
  list(): Promise<WorksResponse>
  detail(id: string): Promise<WorkDetailPayload | undefined>
  tabMarkdown(id: string, file: string): Promise<TabMarkdown | undefined>
}

const ID_RE = /^[a-z0-9][a-z0-9-]*$/i
const FILE_RE = /^[a-z0-9][a-z0-9._-]*\.md$/i

function normalizeList(list: Work[]): WorksResponse {
  const items = [...list].sort((a, b) => a.order - b.order)
  return { total: items.length, items }
}

function renderTabs(work: WorkDetail, read: (file: string) => string): WorkDetailPayload {
  const { tabs, ...rest } = work
  return {
    ...rest,
    tabs: (tabs ?? []).map((tab) => ({
      title: tab.title,
      file: tab.file,
      html: renderMarkdown(read(tab.file)).html,
    })),
  }
}

/** 本地模式：数据来自 `server/works/**`（开发/未配置 S3 时使用） */
const localSource: WorksSource = {
  async list() {
    return normalizeList(
      works.map((work) => {
        const { tabs, ...rest } = work
        void tabs // 列表不带正文
        return rest
      }),
    )
  },

  async detail(id) {
    const work = works.find((item) => item.id === id)
    if (!work) return undefined
    return renderTabs(work, (file) => tabContents[`${work.id}/tabs/${file}`] ?? '')
  },

  async tabMarkdown(id, file) {
    const work = works.find((item) => item.id === id)
    const tab = work?.tabs?.find((item) => item.file === file)
    if (!work || !tab) return undefined
    return { title: tab.title, file, markdown: tabContents[`${work.id}/tabs/${file}`] ?? '' }
  },
}

function parseJson<T>(key: string, raw: string): T {
  try {
    return JSON.parse(raw) as T
  } catch (error) {
    throw createError({
      statusCode: 502,
      statusMessage: `对象存储中的 ${key} 不是合法 JSON：${error instanceof Error ? error.message : String(error)}`,
    })
  }
}

/** OSS 模式：私有 bucket，服务端用 S3 协议读取 */
const ossSource: WorksSource = {
  async list() {
    const raw = await getText('works/index.json')
    if (raw === null) {
      throw createError({
        statusCode: 503,
        statusMessage: '对象存储中没有 works/index.json，请先执行 pnpm upload:works',
      })
    }

    const index = parseJson<{ items?: Work[] }>('works/index.json', raw)
    return normalizeList(Array.isArray(index.items) ? index.items : [])
  },

  async detail(id) {
    if (!ID_RE.test(id)) return undefined

    const raw = await getText(`works/${id}/work.json`)
    if (raw === null) return undefined

    const work = parseJson<WorkDetail>(`works/${id}/work.json`, raw)
    if (!ID_RE.test(work.id ?? '')) return undefined

    const markdown = new Map<string, string>()
    await Promise.all(
      (work.tabs ?? []).map(async (tab) => {
        if (!FILE_RE.test(tab.file)) return
        const md = await getText(`works/${id}/tabs/${tab.file}`)
        if (md !== null) markdown.set(tab.file, md)
      }),
    )

    const { tabs, ...rest } = work
    return {
      ...rest,
      tabs: (tabs ?? []).map((tab) => ({
        title: tab.title,
        file: tab.file,
        html: renderMarkdown(markdown.get(tab.file) ?? '').html,
      })),
    }
  },

  async tabMarkdown(id, file) {
    if (!ID_RE.test(id) || !FILE_RE.test(file)) return undefined

    const raw = await getText(`works/${id}/work.json`)
    if (raw === null) return undefined

    const work = parseJson<WorkDetail>(`works/${id}/work.json`, raw)
    const tab = work.tabs?.find((item) => item.file === file)
    if (!tab) return undefined

    const markdown = await getText(`works/${id}/tabs/${file}`)
    if (markdown === null) return undefined

    return { title: tab.title, file, markdown }
  },
}

/** 配置了 S3 就读取对象存储，否则回退到本地文件（开发用） */
export function getWorksSource(): WorksSource {
  return readS3Config() ? ossSource : localSource
}
