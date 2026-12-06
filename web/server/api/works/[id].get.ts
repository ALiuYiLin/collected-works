/**
 * GET /api/works/:id
 * 单项作品详情：每个 tab 的 markdown 从 `<work>/tabs/*.md` 读取并在服务端渲染。
 */
export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  const id = getRouterParam(event, 'id')
  const detail = await findWorkDetail(id ?? '')

  if (!detail) {
    throw createError({
      statusCode: 404,
      statusMessage: `Works not found: ${id ?? ''}`,
    })
  }

  return detail
})
