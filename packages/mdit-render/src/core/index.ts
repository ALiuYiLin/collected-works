import MarkdownIt from 'markdown-it'
import { tokensToBlocks } from './blocks'
import { registerTabsContainers } from './containers'
import type { MarkdownRenderer, RenderOptions } from './types'

export type {
  HighlightCode,
  MarkdownRenderer,
  MdBlock,
  MdTab,
  RenderOptions,
} from './types'

export { registerTabsContainers } from './containers'

const DEFAULTS = {
  tabs: true,
  html: true,
  linkify: true,
} as const

/**
 * 创建一个 markdown 渲染器。
 *
 * - `tabs`：是否识别 `:::: tabs` / `::: tab 标题` 容器
 * - `html` / `linkify`：透传给 markdown-it
 * - `highlight`：代码高亮钩子，返回 html 则直接用，返回空则回退到默认转义
 *
 * 同一份渲染器在 node 与 browser 环境下输出完全一致（只依赖 markdown-it）。
 */
export function createMarkdownRenderer(options: RenderOptions = {}): MarkdownRenderer {
  const tabs = options.tabs ?? DEFAULTS.tabs
  const md = new MarkdownIt({
    html: options.html ?? DEFAULTS.html,
    linkify: options.linkify ?? DEFAULTS.linkify,
    highlight: (code, lang) => {
      const output = options.highlight?.(code, lang)
      return typeof output === 'string' ? output : ''
    },
  })

  if (tabs) registerTabsContainers(md)

  return {
    render(source) {
      if (!source?.trim()) return []
      return tokensToBlocks(md.parse(source, {}), md, { tabs })
    },
  }
}

const sharedRenderer = createMarkdownRenderer()

/** 便捷函数：用默认配置渲染（内部复用同一个实例）。 */
export function renderMarkdown(source: string | undefined | null): ReturnType<MarkdownRenderer['render']> {
  return sharedRenderer.render(source)
}
