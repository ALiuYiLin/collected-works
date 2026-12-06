import { getWorksSource, type TabMarkdown } from './works-source'

/** 列表：按 order 升序，去掉 tabs（正文不参与列表） */
export function listWorks() {
  return getWorksSource().list()
}

/** 详情：逐个 tab 渲染 markdown */
export function findWorkDetail(id: string) {
  return getWorksSource().detail(id)
}

/** 取某个 tab 的 markdown 原文：GET /api/works/:id/tabs/:file */
export function findTabMarkdown(id: string, file: string): Promise<TabMarkdown | undefined> {
  return getWorksSource().tabMarkdown(id, file)
}


