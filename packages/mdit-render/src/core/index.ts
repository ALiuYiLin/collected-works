import MarkdownIt from 'markdown-it'
import type { MarkdownRenderer, RenderOptions } from './types'

export type { HighlightCode, MarkdownRenderer, RenderOptions } from './types'

const DEFAULTS = {
  html: true,
  linkify: true,
} as const

/**
 * 创建一个 markdown 渲染器：`render(markdown) → html`。
 *
 * 只做「字符串进、字符串出」，不认识任何自定义容器（tabs 之类的结构由调用方组织，
 * 需要多个 tab 就分别渲染多段 markdown）。
 *
 * - `html` / `linkify`：透传给 markdown-it
 * - `highlight`：代码高亮钩子，返回 html 则直接用，返回空则回退到默认转义
 */
export function createMarkdownRenderer(options: RenderOptions = {}): MarkdownRenderer {
  const md = new MarkdownIt({
    html: options.html ?? DEFAULTS.html,
    linkify: options.linkify ?? DEFAULTS.linkify,
    highlight: (code, lang) => {
      const output = options.highlight?.(code, lang)
      return typeof output === 'string' ? output : ''
    },
  })

  return {
    render(source) {
      if (!source?.trim()) return ''
      return md.render(source).trim()
    },
  }
}

const sharedRenderer = createMarkdownRenderer()

/** 便捷函数：用默认配置渲染（内部复用同一个实例）。 */
export function renderMarkdown(source: string | undefined | null): string {
  return sharedRenderer.render(source)
}
