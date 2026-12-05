import type { Work, WorksResponse } from '#shared/types/work'

/**
 * GET /api/works
 * 返回全部作品（列表用，不含详情正文），按 order 升序。
 */
export default defineEventHandler((): WorksResponse => {
  const items: Work[] = [...works]
    .sort((a, b) => a.order - b.order)
    .map(({ intro: _intro, tabs: _tabs, ...rest }) => rest)

  return {
    total: items.length,
    items,
  }
})
