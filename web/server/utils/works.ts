import { getWorksSource } from './works-source'

/** 列表：读 works/index.json */
export function listWorks() {
  return getWorksSource().list()
}

/** 详情：读 works/items/<id>.md 并渲染 */
export function findWorkDetail(id: string) {
  return getWorksSource().detail(id)
}

/** 编辑用原文：GET /api/works/:id/source */
export function findWorkSource(id: string) {
  return getWorksSource().source(id)
}
