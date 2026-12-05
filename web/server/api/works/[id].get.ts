import { renderMarkdown } from '@collected-works/mdit-render/node'
import type { WorkDetailPayload } from '#shared/types/work'

/**
 * GET /api/works/:id
 * 单项作品详情：每个 tab 的 markdown 在这里逐段渲染成 html。
 */
export default defineEventHandler((event): WorkDetailPayload => {
  const id = getRouterParam(event, 'id')
  const item = works.find((work) => work.id === id)

  if (!item) {
    throw createError({
      statusCode: 404,
      statusMessage: `Works not found: ${id ?? ''}`,
    })
  }

  const { intro, tabs, ...rest } = item

  return {
    ...rest,
    ...(intro?.trim() ? { introHtml: renderMarkdown(intro) } : {}),
    ...(tabs?.length
      ? { tabs: tabs.map((tab) => ({ title: tab.title, html: renderMarkdown(tab.body) })) }
      : {}),
  }
})
