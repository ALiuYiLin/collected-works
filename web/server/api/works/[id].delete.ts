/**
 * DELETE /api/works/:id
 * 删除作品（管理员）：删除 work.json 与全部 tabs 正文，并从总表移除。
 */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const id = getRouterParam(event, 'id') ?? ''
  await deleteWork(id)

  return { ok: true }
})
