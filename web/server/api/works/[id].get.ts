import { renderMarkdown } from '@collected-works/mdit-render/node'
import type { WorkDetail } from '#shared/types/work'

/**
 * GET /api/works/:id
 * 单项作品详情：原始 markdown（body）+ 服务端渲染结果（blocks）。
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

  return {
    ...item,
    blocks: renderMarkdown(item.body),
  }
})
