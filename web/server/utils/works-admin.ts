import type { Work, WorkSaveInput } from '#shared/types/work'
import { deleteObject, getText, putText, readS3Config } from './s3'
import { buildWorkMarkdown, parseWorkMarkdown } from './work-md'

const ID_RE = /^[a-z0-9][a-z0-9-]*$/i

function ensureS3() {
  if (!readS3Config()) {
    throw createError({
      statusCode: 501,
      statusMessage: '写操作需要配置 S3（NUXT_S3_*），本地文件模式只读',
    })
  }
}

async function readIndex(): Promise<Work[]> {
  const raw = await getText('works/index.json')
  if (raw === null) return []

  try {
    const parsed = JSON.parse(raw) as { items?: Work[] }
    return Array.isArray(parsed.items) ? parsed.items : []
  } catch (error) {
    throw createError({
      statusCode: 502,
      statusMessage: `works/index.json 不是合法 JSON：${error instanceof Error ? error.message : String(error)}`,
    })
  }
}

async function writeIndex(items: Work[]): Promise<void> {
  const sorted = [...items].sort((a, b) => a.order - b.order)
  await putText(
    'works/index.json',
    JSON.stringify({ schema: 1, updatedAt: new Date().toISOString(), items: sorted }, null, 2),
  )
}

async function writeMarkdown(id: string, markdown: string): Promise<void> {
  await putText(`works/items/${id}.md`, markdown, 'text/markdown; charset=utf-8')
}

/** 新增作品：写 md → 更新总表 */
export async function createWork(input: WorkSaveInput) {
  ensureS3()

  const built = buildWorkMarkdown(input)
  const index = await readIndex()

  if (index.some((item) => item.id === built.id)) {
    throw createError({ statusCode: 409, statusMessage: `作品已存在：${built.id}` })
  }

  await writeMarkdown(built.id, built.markdown)
  await writeIndex([...index, built.item])

  return parseWorkMarkdown(built.id, built.markdown).detail
}

/** 修改作品：写 md → upsert 总表（id 不允许改） */
export async function updateWork(id: string, input: WorkSaveInput) {
  ensureS3()

  if (!ID_RE.test(id)) {
    throw createError({ statusCode: 400, statusMessage: '非法 id' })
  }
  if (input.id && input.id !== id) {
    throw createError({ statusCode: 400, statusMessage: 'id 不允许修改，请新建后再删除旧作品' })
  }

  const index = await readIndex()
  if (!index.some((item) => item.id === id)) {
    throw createError({ statusCode: 404, statusMessage: `作品不存在：${id}` })
  }

  const built = buildWorkMarkdown({ ...input, id })
  await writeMarkdown(id, built.markdown)
  await writeIndex(index.map((item) => (item.id === id ? built.item : item)))

  return parseWorkMarkdown(id, built.markdown).detail
}

/** 删除作品：先从总表移除，再删 md */
export async function deleteWork(id: string) {
  ensureS3()

  if (!ID_RE.test(id)) {
    throw createError({ statusCode: 400, statusMessage: '非法 id' })
  }

  const index = await readIndex()
  if (!index.some((item) => item.id === id)) {
    throw createError({ statusCode: 404, statusMessage: `作品不存在：${id}` })
  }

  await writeIndex(index.filter((item) => item.id !== id))
  await deleteObject(`works/items/${id}.md`)
}
