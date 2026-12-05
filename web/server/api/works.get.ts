/**
 * GET /api/works
 * 返回全部作品（列表用，不含详情正文），按 order 升序。
 */
export default defineEventHandler(() => listWorks())
