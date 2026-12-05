import type { Work, WorksResponse } from '#shared/types/work'

/**
 * GET /api/works
 * 返回全部作品（列表用，不含详情正文），按 order 升序。
 */
export default defineEventHandler((): WorksResponse => {
  const items: Work[] = [...works]
    .sort((a, b) => a.order - b.order)
    .map(({ body: _body, blocks: _blocks, ...rest }) => rest)

  return {
    total: items.length,
    items,
  }
})
