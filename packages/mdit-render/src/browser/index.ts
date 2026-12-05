/**
 * 浏览器入口。
 *
 * 与 `core` 同一份实现，保证 SSR / CSR 输出一致；
 * 不引入任何 node-only 依赖。后续若要做「录入页实时预览」，
 * 直接从这里 import，不要引 `./node`（避免把 shiki 之类打进客户端）。
 */
export {
  createMarkdownRenderer,
  registerTabsContainers,
  renderMarkdown,
} from '../core'

export type {
  HighlightCode,
  MarkdownRenderer,
  MdBlock,
  MdTab,
  RenderOptions,
} from '../core'
