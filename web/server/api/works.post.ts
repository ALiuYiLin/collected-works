import type { WorkSaveInput } from '#shared/types/work'

/**
 * POST /api/works
 * 新增作品（管理员）。body 见 `WorkSaveInput`，tabs 里的 content 是 markdown 原文。
 */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const body = await readBody<WorkSaveInput>(event)
  if (!body || typeof body !== 'object') {
    throw createError({ statusCode: 400, statusMessage: '请求体必须是 JSON 对象' })
  }

  const work = await createWork(body)
  return { work }
})
