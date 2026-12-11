/**
 * 浏览器入口。
 *
 * 与 `core` 同一份实现，浏览器端默认注入 shiki 高亮，
 * 保证与 node 输出一致；不引入任何 node-only 依赖。
 */
import { createMarkdownRenderer as createCoreRenderer } from '../core'
import type { MarkdownRenderer, RenderOptions, RenderResult } from '../core'
import { createShikiHighlighter } from '../core/highlight'

export type {
  HighlightCode,
  MarkdownEnv,
  MarkdownHeading,
  MarkdownImage,
  MarkdownLink,
  MarkdownRenderer,
  RenderOptions,
  RenderResult,
} from '../core'
export type { ShikiHighlighterOptions } from '../core/highlight'
export { createShikiHighlighter }

/** 浏览器端渲染器：默认带 shiki 双主题高亮，可通过 options.highlight 覆盖。 */
export function createMarkdownRenderer(options: RenderOptions = {}): MarkdownRenderer {
  return createCoreRenderer({
    ...options,
    highlight: options.highlight ?? createShikiHighlighter(),
  })
}

let defaultRenderer: MarkdownRenderer | undefined

/** 便捷函数：浏览器端默认渲染器（复用同一个 shiki 实例）。 */
export function renderMarkdown(source: string | undefined | null): RenderResult {
  defaultRenderer ??= createMarkdownRenderer()
  return defaultRenderer.render(source)
}
