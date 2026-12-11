import { createMarkdownRenderer } from '../core'
import type { MarkdownRenderer, RenderOptions, RenderResult } from '../core'
import { createShikiHighlighter } from '../core/highlight'

export type {
  HighlightCode,
  MarkdownEnv,
  MarkdownHeading,
  MarkdownImage,
  MarkdownRenderer,
  MarkdownLink,
  RenderOptions,
  RenderResult,
} from '../core'
export type { ShikiHighlighterOptions } from '../core/highlight'

export { createMarkdownRenderer, createShikiHighlighter }

/** 带 shiki 高亮的渲染器（高亮实例是模块级单例，按需初始化）。 */
export function createServerRenderer(options: RenderOptions = {}): MarkdownRenderer {
  return createMarkdownRenderer({
    ...options,
    highlight: options.highlight ?? createShikiHighlighter(),
  })
}

let defaultRenderer: MarkdownRenderer | undefined

/** 服务端默认入口：markdown → html + 元信息，带 shiki 双主题高亮。 */
export function renderMarkdown(source: string | undefined | null): RenderResult {
  defaultRenderer ??= createServerRenderer()
  return defaultRenderer.render(source)
}
