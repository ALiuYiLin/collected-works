import { createMarkdownRenderer, registerTabsContainers } from '../core'
import type { MarkdownRenderer, MdBlock, RenderOptions } from '../core'
import { createShikiHighlighter } from './highlight'

export type {
  HighlightCode,
  MarkdownRenderer,
  MdBlock,
  MdTab,
  RenderOptions,
} from '../core'
export type { ShikiHighlighterOptions } from './highlight'

export { createMarkdownRenderer, registerTabsContainers, createShikiHighlighter }

/**
 * 带 shiki 高亮的渲染器（高亮实例是模块级单例，按需初始化）。
 * 传 `highlight` 可以覆盖默认高亮；传 `highlight: false`? 不支持，用 core 的
 * `createMarkdownRenderer` 即可关闭高亮。
 */
export function createServerRenderer(options: RenderOptions = {}): MarkdownRenderer {
  return createMarkdownRenderer({
    ...options,
    highlight: options.highlight ?? createShikiHighlighter(),
  })
}

let defaultRenderer: MarkdownRenderer | undefined

/**
 * 服务端默认渲染入口：`:::: tabs` 容器 + shiki 双主题高亮。
 * 与 core 的 `renderMarkdown` 同名但行为不同（这里带高亮）。
 */
export function renderMarkdown(source: string | undefined | null): MdBlock[] {
  defaultRenderer ??= createServerRenderer()
  return defaultRenderer.render(source)
}
