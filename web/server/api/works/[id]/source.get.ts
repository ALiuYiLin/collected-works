/** GET /api/works/:id/source：编辑页用的 markdown 原文（overview + tabs） */
export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')

  const id = getRouterParam(event, 'id') ?? ''
  const source = await findWorkSource(id)

  if (!source) {
    throw createError({ statusCode: 404, statusMessage: `作品不存在：${id}` })
  }

  return source
})
