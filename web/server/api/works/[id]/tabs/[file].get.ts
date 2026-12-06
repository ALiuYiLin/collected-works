/**
 * GET /api/works/:id/tabs/:file
 * 返回单个 tab 的 markdown 原文（给浏览器端编译用）。
 */
export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  const id = getRouterParam(event, 'id')
  const file = getRouterParam(event, 'file')
  const tab = await findTabMarkdown(id ?? '', file ?? '')

  if (!tab) {
    throw createError({
      statusCode: 404,
      statusMessage: `Tab not found: ${id ?? ''}/${file ?? ''}`,
    })
  }

  return tab
})
