import { renderMarkdown } from '@collected-works/mdit-render/node'
import type { Work, WorkDetailPayload, WorkTab, WorksResponse } from '#shared/types/work'
import { works } from '../works'
import { tabContents } from '../works/_tabs.generated'

/**
 * 每个 tab 的 markdown 来自 `<work>/tabs/*.md`，由 scripts/generate-works-content.mjs
 * 在 dev/build 前汇总成 `_tabs.generated.ts`（同步读取，避免运行时 fs/store 依赖）。
 */
function readTab(workId: string, file: string): string {
  return tabContents[`${workId}/tabs/${file}`] ?? ''
}

/** 列表：按 order 升序，去掉 tabs（正文不参与列表） */
export function listWorks(): WorksResponse {
  const items: Work[] = [...works]
    .sort((a, b) => a.order - b.order)
    .map(({ tabs: _tabs, ...rest }) => rest)

  return { total: items.length, items }
}

/** 详情：逐个 tab 读 markdown 并渲染成 html */
export function findWorkDetail(id: string): WorkDetailPayload | undefined {
  const work = works.find((item) => item.id === id)
  if (!work) return undefined

  const { tabs, ...rest } = work
  const rendered: WorkTab[] = (tabs ?? []).map((tab) => ({
    title: tab.title,
    html: renderMarkdown(readTab(work.id, tab.file)).html,
  }))

  return { ...rest, tabs: rendered }
}

export interface TabMarkdown {
  title: string
  file: string
  /** markdown 原文（给浏览器端编译用） */
  markdown: string
}

/** 取某个 tab 的 markdown 原文：GET /api/works/:id/tabs/:file */
export function findTabMarkdown(workId: string, file: string): TabMarkdown | undefined {
  const work = works.find((item) => item.id === workId)
  const tab = work?.tabs?.find((item) => item.file === file)
  if (!work || !tab) return undefined

  return { title: tab.title, file: tab.file, markdown: readTab(work.id, tab.file) }
}
