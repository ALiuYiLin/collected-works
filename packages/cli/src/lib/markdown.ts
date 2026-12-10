import { parse as parseYaml } from 'yaml'
import type { WorkItem } from '../types'

const ID_RE = /^[a-z0-9][a-z0-9-]*$/i

export function assertId(id: string): string {
  if (!ID_RE.test(id)) throw new Error(`非法作品 id：${id}`)
  return id
}

/** 从 OSS key 取文件名（不含 .md） */
export function idFromKey(key: string): string {
  const name = key.slice(key.lastIndexOf('/') + 1)
  return name.replace(/\.md$/i, '')
}

export function splitFrontmatter(markdown: string): {
  frontmatter: Record<string, unknown>
  body: string
} {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!match) throw new Error('md 缺少 frontmatter（--- ... ---）')

  const frontmatter = (parseYaml(match[1] ?? '') ?? {}) as Record<string, unknown>
  return { frontmatter, body: markdown.slice(match[0].length) }
}

function requiredString(frontmatter: Record<string, unknown>, field: string): string {
  const value = frontmatter[field]
  if (typeof value !== 'string' || !value.trim()) throw new Error(`frontmatter 缺少 ${field}`)
  return value.trim()
}

export function toItem(frontmatter: Record<string, unknown>, mdKey: string): WorkItem {
  const id = String(frontmatter.id ?? idFromKey(mdKey))
  const order = typeof frontmatter.order === 'number' ? frontmatter.order : 999

  return {
    md: mdKey,
    id,
    url: String(frontmatter.url ?? `/works/${id}`),
    title: requiredString(frontmatter, 'title'),
    summary: requiredString(frontmatter, 'summary'),
    catalog: String(frontmatter.catalog ?? 'work'),
    category: requiredString(frontmatter, 'category'),
    recommend: frontmatter.recommend === true,
    platforms: Array.isArray(frontmatter.platforms) ? frontmatter.platforms : [],
    accent: String(frontmatter.accent ?? 'mint'),
    icon: typeof frontmatter.icon === 'string' ? frontmatter.icon : undefined,
    cover: typeof frontmatter.cover === 'string' ? frontmatter.cover : undefined,
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags.map(String) : [],
    featured: typeof frontmatter.featured === 'number' ? frontmatter.featured : undefined,
    date: typeof frontmatter.date === 'string' ? frontmatter.date : undefined,
    order,
  }
}

/** frontmatter.tabs 的标题数必须与正文 :::tab 数量一致 */
export function assertTabs(frontmatter: Record<string, unknown>, body: string): void {
  const titles = Array.isArray(frontmatter.tabs) ? frontmatter.tabs : []
  const blocks = (body.match(/^:::tab\s*$/gm) ?? []).length

  if (titles.length !== blocks) {
    throw new Error(`tabs 数量不一致：frontmatter.tabs=${titles.length}，正文 :::tab=${blocks}`)
  }
}

export function ensureTrailingNewline(markdown: string): string {
  return markdown.endsWith('\n') ? markdown : `${markdown}\n`
}
