import type { WorkDetail } from '#shared/types/work'

/**
 * GET /api/works/:id
 * 单项作品详情，含正文段落与操作按钮。
 */
export default defineEventHandler((event): WorkDetail => {
  const id = getRouterParam(event, 'id')
  const item = works.find((work) => work.id === id)

  if (!item) {
    throw createError({
      statusCode: 404,
      statusMessage: `Works not found: ${id ?? ''}`,
    })
  }

  return item
})
