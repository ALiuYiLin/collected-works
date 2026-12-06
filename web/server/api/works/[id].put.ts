import type { WorkSaveInput } from '#shared/types/work'

/**
 * PUT /api/works/:id
 * 修改作品（管理员）：全量覆盖基础字段与 tabs，正文即 markdown。
 */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const id = getRouterParam(event, 'id') ?? ''
  const body = await readBody<WorkSaveInput>(event)
  if (!body || typeof body !== 'object') {
    throw createError({ statusCode: 400, statusMessage: '请求体必须是 JSON 对象' })
  }

  const work = await updateWork(id, body)
  return { work }
})
