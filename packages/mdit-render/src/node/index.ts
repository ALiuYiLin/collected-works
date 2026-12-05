/**
 * 服务端入口。
 *
 * 目前与 `core` 完全一致（不内置高亮）。后续要接 shiki 时，
 * 在这里提供 `createShikiHighlighter()`，把结果通过
 * `createMarkdownRenderer({ highlight })` 注入，core 保持不变。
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
