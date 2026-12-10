import { renderMarkdown } from '@collected-works/mdit-render/browser'
import { devAssetProxy, devAssetProxyHtml } from '@/utils/dev-assets'
import type { Work, WorkDetailPayload, WorksResponse, WorkTab } from '@/types/work'

const ID_RE = /^[a-z0-9][a-z0-9-]*$/i
const ACCENTS = ['mint', 'amber', 'sea', 'lilac', 'clay', 'ink'] as const

const baseUrl = import.meta.env.DEV
  ? ''
  : (import.meta.env.VITE_WORKS_BASE_URL ?? '').replace(/\/+$/, '')

function ensureId(id: string): string {
  if (!ID_RE.test(id)) throw new Error(`非法作品 id：${id}`)
  return id
}

async function getText(path: string): Promise<string> {
  const response = await fetch(`${baseUrl}${path}`, { cache: 'no-store' })
  if (!response.ok) throw new Error(`HTTP ${response.status}：${path}`)
  return response.text()
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, { cache: 'no-store' })
  if (!response.ok) throw new Error(`HTTP ${response.status}：${path}`)
  return (await response.json()) as T
}

let indexPromise: Promise<WorksResponse> | null = null

/** 读总表：<base>/works.json（进程内缓存一次） */
export function fetchWorksIndex(): Promise<WorksResponse> {
  indexPromise ??= loadIndex()
  return indexPromise
}

async function loadIndex(): Promise<WorksResponse> {
  const data = await getJson<WorksResponse>('/works.json')
  const items = Array.isArray(data?.items) ? data.items : []
  const mapped = items.map((item) => ({
    ...item,
    cover: devAssetProxy(item.cover),
    icon: devAssetProxy(item.icon),
  }))
  return { total: mapped.length, items: mapped }
}

/** 按 id 在总表里找条目（md 路径来自 works.json） */
export async function findWorkItem(id: string): Promise<Work | undefined> {
  const index = await fetchWorksIndex()
  return index.items.find((item) => item.id === id) ?? index.items.find((item) => item.md?.endsWith(`/${id}.md`))
}

/** 读单个作品 md 原文：按 works.json 里的 md 路径取 */
export async function fetchWorkMarkdown(id: string): Promise<string> {
  ensureId(id)
  const item = await findWorkItem(id)
  if (!item?.md) throw new Error(`作品不存在：${id}`)
  return getText(`/${item.md}`)
}

function asString(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`frontmatter 缺少 ${field}`)
  return value.trim()
}

function toWorkItem(frontmatter: Record<string, unknown>, id: string): Work {
  const accent = String(frontmatter.accent ?? 'mint')
  const catalog = String(frontmatter.catalog ?? 'work')

  return {
    id: String(frontmatter.id ?? id),
    url: String(frontmatter.url ?? `/works/${id}`),
    title: asString(frontmatter.title, 'title'),
    summary: asString(frontmatter.summary, 'summary'),
    catalog: catalog === 'service' ? 'service' : 'work',
    category: asString(frontmatter.category, 'category'),
    recommend: frontmatter.recommend === true,
    platforms: Array.isArray(frontmatter.platforms) ? (frontmatter.platforms as Work['platforms']) : [],
    accent: (ACCENTS as readonly string[]).includes(accent) ? (accent as Work['accent']) : 'mint',
    icon: typeof frontmatter.icon === 'string' ? frontmatter.icon : undefined,
    cover: typeof frontmatter.cover === 'string' ? frontmatter.cover : undefined,
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags.map(String) : [],
    featured: typeof frontmatter.featured === 'number' ? frontmatter.featured : undefined,
    date: typeof frontmatter.date === 'string' ? frontmatter.date : undefined,
    order: typeof frontmatter.order === 'number' ? frontmatter.order : 999,
  }
}

/** md 原文 → 详情（浏览器端渲染：无 shiki，tabs 走 env.tabs） */
export function parseWorkMarkdown(id: string, markdown: string): WorkDetailPayload {
  const result = renderMarkdown(markdown)
  const frontmatter = (result.env.frontmatter ?? {}) as Record<string, unknown>
  const item = toWorkItem(frontmatter, id)
  const cover = devAssetProxy(item.cover)
  const icon = devAssetProxy(item.icon)
  const titles = Array.isArray(frontmatter.tabs) ? frontmatter.tabs.map(String) : []

  const tabs: WorkTab[] = (result.env.tabs ?? []).map((content, index) => ({
    title: titles[index] ?? `Tab ${index + 1}`,
    html: devAssetProxyHtml(renderMarkdown(content).html),
  }))

  return {
    ...item,
    cover,
    icon,
    version: typeof frontmatter.version === 'string' ? frontmatter.version : undefined,
    updated: typeof frontmatter.updated === 'string' ? frontmatter.updated : undefined,
    size: typeof frontmatter.size === 'string' ? frontmatter.size : undefined,
    lang: typeof frontmatter.lang === 'string' ? frontmatter.lang : undefined,
    actions: Array.isArray(frontmatter.actions) ? (frontmatter.actions as WorkDetailPayload['actions']) : [],
    tabs,
  }
}

export async function fetchWorkDetail(id: string): Promise<WorkDetailPayload> {
  return parseWorkMarkdown(id, await fetchWorkMarkdown(id))
}

/** 演示/编辑用：概览 + 各 tab 原文 */
export async function fetchWorkSource(
  id: string,
): Promise<{ overview: string; tabs: { title: string; content: string }[] }> {
  const markdown = await fetchWorkMarkdown(id)
  const result = renderMarkdown(markdown)
  const frontmatter = (result.env.frontmatter ?? {}) as Record<string, unknown>
  const titles = Array.isArray(frontmatter.tabs) ? frontmatter.tabs.map(String) : []
  const body = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '')
  const match = body.match(/^:{4,}\s*tabs\s*$/m)
  const overview = (match ? body.slice(0, match.index) : body).trim()

  return {
    overview,
    tabs: (result.env.tabs ?? []).map((content, index) => ({
      title: titles[index] ?? `Tab ${index + 1}`,
      content,
    })),
  }
}
