import { renderMarkdown } from '@collected-works/mdit-render/node'
import { stringify } from 'yaml'
import type { Work, WorkDetailPayload, WorkSaveInput, WorkSourcePayload, WorkTab, WorkTabInput } from '#shared/types/work'

const ID_RE = /^[a-z0-9][a-z0-9-]*$/
const ACCENTS = ['mint', 'amber', 'sea', 'lilac', 'clay', 'ink'] as const
const CATALOGS = ['work', 'service'] as const

export interface ParsedWork {
  detail: WorkDetailPayload
  source: WorkSourcePayload
}

function badRequest(message: string): never {
  throw createError({ statusCode: 400, statusMessage: message })
}

function str(value: unknown, field: string, max: number, required = false): string | undefined {
  if (value === undefined || value === null || value === '') {
    if (required) badRequest(`缺少字段：${field}`)
    return undefined
  }
  if (typeof value !== 'string') badRequest(`${field} 必须是字符串`)
  const trimmed = value.trim()
  if (required && !trimmed) badRequest(`缺少字段：${field}`)
  if (trimmed.length > max) badRequest(`${field} 超过 ${max} 字符`)
  return trimmed
}

function splitBody(source: string): { frontmatterRaw: string; body: string } {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!match) return { frontmatterRaw: '', body: source }
  return { frontmatterRaw: match[1] ?? '', body: source.slice(match[0].length) }
}

/** tabs 块之前的正文就是 overview */
function pickOverview(body: string): string {
  const match = body.match(/^:{4,}\s*tabs\s*$/m)
  return (match ? body.slice(0, match.index) : body).trim()
}

/** frontmatter → 列表项（只保留列表页需要的字段） */
export function toWorkItem(frontmatter: Record<string, unknown>, id: string): Work {
  const title = str(frontmatter.title, 'title', 200, true)!
  const summary = str(frontmatter.summary, 'summary', 2000, true)!
  const category = str(frontmatter.category, 'category', 60, true)!
  const accent = str(frontmatter.accent, 'accent', 20) ?? 'mint'
  const catalog = str(frontmatter.catalog, 'catalog', 20) ?? 'work'

  if (!ACCENTS.includes(accent as (typeof ACCENTS)[number])) badRequest(`accent 非法：${accent}`)
  if (!CATALOGS.includes(catalog as (typeof CATALOGS)[number])) badRequest(`catalog 非法：${catalog}`)

  return {
    id,
    url: str(frontmatter.url, 'url', 300) ?? `/works/${id}`,
    title,
    summary,
    catalog: catalog as Work['catalog'],
    category,
    recommend: frontmatter.recommend === true,
    platforms: Array.isArray(frontmatter.platforms) ? (frontmatter.platforms as Work['platforms']) : [],
    accent: accent as Work['accent'],
    icon: str(frontmatter.icon, 'icon', 300),
    cover: str(frontmatter.cover, 'cover', 500),
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags.map(String).slice(0, 30) : [],
    featured: typeof frontmatter.featured === 'number' ? frontmatter.featured : undefined,
    date: str(frontmatter.date, 'date', 20),
    order: typeof frontmatter.order === 'number' ? frontmatter.order : 999,
  }
}

export function buildWorkMarkdown(input: WorkSaveInput): { id: string; markdown: string; item: Work } {
  const id = String(input.id ?? '').trim()
  if (!ID_RE.test(id)) badRequest('缺少合法 id（小写字母、数字、连字符）')

  const tabs = normalizeTabs(input.tabs)
  const overview = typeof input.overview === 'string' ? input.overview.trim() : ''

  const frontmatter: Record<string, unknown> = {
    id,
    url: input.url?.trim() || `/works/${id}`,
    title: str(input.title, 'title', 200, true),
    summary: str(input.summary, 'summary', 2000, true),
    catalog: input.catalog ?? 'work',
    category: str(input.category, 'category', 60, true),
    recommend: input.recommend === true,
    platforms: input.platforms ?? [],
    accent: input.accent ?? 'mint',
    icon: input.icon?.trim() || undefined,
    cover: input.cover?.trim() || undefined,
    tags: input.tags ?? [],
    featured: typeof input.featured === 'number' ? input.featured : undefined,
    date: input.date?.trim() || undefined,
    order: typeof input.order === 'number' ? input.order : 999,
    version: input.version?.trim() || undefined,
    updated: input.updated?.trim() || undefined,
    size: input.size?.trim() || undefined,
    lang: input.lang?.trim() || undefined,
    actions: input.actions ?? [],
    tabs: tabs.map((tab) => tab.title),
  }

  // 去掉 undefined，避免 frontmatter 里出现空键
  const cleanFrontmatter = Object.fromEntries(
    Object.entries(frontmatter).filter(([, value]) => value !== undefined),
  )

  const item = toWorkItem(cleanFrontmatter, id)
  const yaml = stringify(cleanFrontmatter).trimEnd()
  const bodyParts = [overview]

  if (tabs.length) {
    bodyParts.push(['::::tabs', ...tabs.flatMap((tab) => [':::tab', tab.content.trim(), ':::']), '::::'].join('\n'))
  }

  return { id, item, markdown: `---\n${yaml}\n---\n\n${bodyParts.filter(Boolean).join('\n\n')}\n` }
}

export function normalizeTabs(input: unknown): WorkTabInput[] {
  if (input === undefined || input === null) return []
  if (!Array.isArray(input)) badRequest('tabs 必须是数组')
  if (input.length > 20) badRequest('tabs 最多 20 个')

  let total = 0
  return input.map((raw, index) => {
    if (!raw || typeof raw !== 'object') badRequest(`tabs[${index}] 格式错误`)
    const tab = raw as Partial<WorkTabInput>
    const title = str(tab.title, `tabs[${index}].title`, 100, true)!
    const content = typeof tab.content === 'string' ? tab.content : ''
    total += content.length
    if (total > 400_000) badRequest('tabs 内容超过 400KB')
    return { title, content }
  })
}

/** 解析作品 md：返回渲染后的详情 + 编辑用的原文 */
export function parseWorkMarkdown(id: string, markdown: string): ParsedWork {
  const result = renderMarkdown(markdown)
  const frontmatter = (result.env.frontmatter ?? {}) as Record<string, unknown>
  const resolvedId = String(frontmatter.id ?? id).trim()

  if (!ID_RE.test(resolvedId)) badRequest(`作品 id 非法：${resolvedId}`)

  const item = toWorkItem(frontmatter, resolvedId)
  const tabTitles = Array.isArray(frontmatter.tabs) ? frontmatter.tabs.map(String) : []
  const tabContents = result.env.tabs ?? []
  const { body } = splitBody(markdown)
  const overview = pickOverview(body)

  const source: WorkSourcePayload = {
    overview,
    tabs: tabContents.map((content, index) => ({
      title: tabTitles[index] ?? `Tab ${index + 1}`,
      content,
    })),
  }

  const renderedTabs: WorkTab[] = source.tabs.map((tab) => ({
    title: tab.title,
    html: renderMarkdown(tab.content).html,
  }))

  return {
    detail: {
      ...item,
      version: str(frontmatter.version, 'version', 40),
      updated: str(frontmatter.updated, 'updated', 40),
      size: str(frontmatter.size, 'size', 40),
      lang: str(frontmatter.lang, 'lang', 60),
      actions: Array.isArray(frontmatter.actions) ? (frontmatter.actions as WorkDetailPayload['actions']) : [],
      tabs: renderedTabs,
    },
    source,
  }
}
