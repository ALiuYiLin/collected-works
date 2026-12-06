import type { Work, WorkDetail, WorkSaveInput, WorkTabInput } from '#shared/types/work'
import { deleteObject, getText, putText, readS3Config } from './s3'

const ID_RE = /^[a-z0-9][a-z0-9-]*$/
const FILE_RE = /^[a-z0-9][a-z0-9._-]*\.md$/
const ACCENTS = ['mint', 'amber', 'sea', 'lilac', 'clay', 'ink'] as const

interface WorksIndexFile {
  schema?: number
  updatedAt?: string
  items: Work[]
}

function ensureS3() {
  if (!readS3Config()) {
    throw createError({
      statusCode: 501,
      statusMessage: '写操作需要配置 S3（NUXT_S3_*），本地文件模式只读',
    })
  }
}

function badRequest(message: string): never {
  throw createError({ statusCode: 400, statusMessage: message })
}

function asString(value: unknown, field: string, max: number): string {
  if (typeof value !== 'string' || !value.trim()) badRequest(`缺少字段：${field}`)
  if (value.length > max) badRequest(`${field} 超过 ${max} 字符`)
  return value.trim()
}

function optionalString(value: unknown, max: number): string | undefined {
  if (value === undefined || value === null || value === '') return undefined
  if (typeof value !== 'string') badRequest('字段类型错误')
  if (value.length > max) badRequest(`字段超过 ${max} 字符`)
  return value.trim()
}

/** 多行 markdown 单独校验长度，避免整份请求过大 */
function normalizeTabs(input: unknown): WorkTabInput[] {
  if (input === undefined || input === null) return []
  if (!Array.isArray(input)) badRequest('tabs 必须是数组')
  if (input.length > 20) badRequest('tabs 最多 20 个')

  let total = 0

  return input.map((raw, index) => {
    if (!raw || typeof raw !== 'object') badRequest(`tabs[${index}] 格式错误`)
    const tab = raw as Partial<WorkTabInput>
    const title = asString(tab.title, `tabs[${index}].title`, 100)
    const content = typeof tab.content === 'string' ? tab.content : ''
    total += content.length
    if (total > 400_000) badRequest('tabs 内容超过 400KB')

    const file = optionalString(tab.file, 120)
    if (file && !FILE_RE.test(file)) badRequest(`非法文件名：${file}`)

    return { title, file, content }
  })
}

function slugFile(title: string, index: number): string {
  const ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return `${String(index + 1).padStart(2, '0')}-${ascii || `tab-${index + 1}`}.md`
}

interface BuiltWork {
  detail: WorkDetail
  /** file → markdown */
  contents: Map<string, string>
}

function buildDetail(input: WorkSaveInput, id: string, previous?: WorkDetail): BuiltWork {
  const title = asString(input.title, 'title', 200)
  const summary = asString(input.summary, 'summary', 2000)
  const category = asString(input.category, 'category', 60)
  const accent = input.accent ?? 'mint'

  if (!ACCENTS.includes(accent)) badRequest(`accent 非法：${accent}`)

  const tabs = normalizeTabs(input.tabs)
  const files = new Set<string>()

  const tabSources = tabs.map((tab, index) => {
    const file = tab.file || slugFile(tab.title, index)
    if (files.has(file)) badRequest(`tabs 文件名重复：${file}`)
    files.add(file)
    return { tab, file }
  })

  const catalog = input.catalog ?? 'work'
  if (catalog !== 'work' && catalog !== 'service') badRequest(`catalog 非法：${catalog}`)

  const detail: WorkDetail = {
    id,
    url: input.url || `/works/${id}`,
    title,
    summary,
    catalog,
    category,
    recommend: input.recommend ?? false,
    platforms: Array.isArray(input.platforms) ? input.platforms : [],
    accent,
    icon: optionalString(input.icon, 200),
    cover: optionalString(input.cover, 500),
    tags: Array.isArray(input.tags) ? input.tags.filter((tag) => typeof tag === 'string').slice(0, 30) : [],
    featured: typeof input.featured === 'number' && Number.isFinite(input.featured) ? input.featured : undefined,
    date: optionalString(input.date, 20),
    order: typeof input.order === 'number' && Number.isFinite(input.order) ? input.order : (previous?.order ?? 999),
    version: optionalString(input.version, 40),
    updated: optionalString(input.updated, 40),
    size: optionalString(input.size, 40),
    lang: optionalString(input.lang, 60),
    actions: Array.isArray(input.actions) ? input.actions : [],
    tabs: tabSources.map(({ tab, file }) => ({ title: tab.title, file })),
  }

  const contents = new Map<string, string>()
  for (const { tab, file } of tabSources) contents.set(file, tab.content)

  return { detail, contents }
}

async function readIndex(): Promise<Work[] | null> {
  const raw = await getText('works/index.json')
  if (raw === null) return null

  try {
    const parsed = JSON.parse(raw) as WorksIndexFile
    return Array.isArray(parsed.items) ? parsed.items : []
  } catch {
    badRequest('works/index.json 不是合法 JSON')
  }
}

async function writeIndex(items: Work[]): Promise<void> {
  const sorted = [...items].sort((a, b) => a.order - b.order)
  await putText(
    'works/index.json',
    JSON.stringify({ schema: 1, updatedAt: new Date().toISOString(), items: sorted }, null, 2),
  )
}

function toListItem(detail: WorkDetail): Work {
  const { tabs, ...item } = detail
  void tabs
  return item
}

async function readStoredWork(id: string): Promise<WorkDetail | null> {
  const raw = await getText(`works/${id}/work.json`)
  if (raw === null) return null
  try {
    return JSON.parse(raw) as WorkDetail
  } catch {
    throw createError({ statusCode: 502, statusMessage: `works/${id}/work.json 不是合法 JSON` })
  }
}

async function writeWorkObjects(detail: WorkDetail, contents: Map<string, string>): Promise<void> {
  const base = `works/${detail.id}`

  await Promise.all(
    [...contents.entries()].map(([file, content]) =>
      putText(`${base}/tabs/${file}`, content, 'text/markdown; charset=utf-8'),
    ),
  )

  await putText(`${base}/work.json`, JSON.stringify(detail, null, 2))
}

/** 新增作品：id 必须不存在 */
export async function createWork(input: WorkSaveInput): Promise<WorkDetail> {
  ensureS3()

  const id = optionalString(input.id, 120)
  if (!id || !ID_RE.test(id)) badRequest('缺少合法 id（小写字母、数字、连字符）')

  const index = await readIndex()
  if (index?.some((item) => item.id === id)) {
    throw createError({ statusCode: 409, statusMessage: `作品已存在：${id}` })
  }

  const { detail, contents } = buildDetail(input, id)

  await writeWorkObjects(detail, contents)
  await writeIndex([...(index ?? []), toListItem(detail)])

  return detail
}

/** 修改作品：全量覆盖基础字段与 tabs */
export async function updateWork(id: string, input: WorkSaveInput): Promise<WorkDetail> {
  ensureS3()

  if (!ID_RE.test(id)) badRequest('非法 id')

  const index = await readIndex()
  if (!index?.some((item) => item.id === id)) {
    throw createError({ statusCode: 404, statusMessage: `作品不存在：${id}` })
  }

  const previous = await readStoredWork(id)
  const { detail, contents } = buildDetail(input, id, previous ?? undefined)

  await writeWorkObjects(detail, contents)

  // 清掉本次被移除的旧 tab 文件
  const keep = new Set((detail.tabs ?? []).map((tab) => tab.file))
  await Promise.all(
    (previous?.tabs ?? [])
      .filter((tab) => !keep.has(tab.file))
      .map((tab) => deleteObject(`works/${id}/tabs/${tab.file}`)),
  )

  await writeIndex(index.map((item) => (item.id === id ? toListItem(detail) : item)))

  return detail
}

/** 删除作品：删 work.json 与正文，再从总表移除（先删详情，最后改总表） */
export async function deleteWork(id: string): Promise<void> {
  ensureS3()

  if (!ID_RE.test(id)) badRequest('非法 id')

  const index = await readIndex()
  if (!index?.some((item) => item.id === id)) {
    throw createError({ statusCode: 404, statusMessage: `作品不存在：${id}` })
  }

  const detail = await readStoredWork(id)
  await Promise.all((detail?.tabs ?? []).map((tab) => deleteObject(`works/${id}/tabs/${tab.file}`)))
  await deleteObject(`works/${id}/work.json`)

  await writeIndex(index.filter((item) => item.id !== id))
}
