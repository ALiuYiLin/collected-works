import type { WorksResponse } from '#shared/types/work'

/**
 * GET /api/works
 * 返回全部作品，按年份倒序。
 */
export default defineEventHandler((): WorksResponse => {
  const items = [...works].sort((a, b) => b.year - a.year)

  return {
    total: items.length,
    items,
  }
})
