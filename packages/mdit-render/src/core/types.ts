import type MarkdownIt from 'markdown-it'

export type { MarkdownItPlugin } from './plugins'
export { vitepressPlugins } from './plugins'
export { parseFenceInfo } from './fence'

/**
 * 代码高亮钩子。返回 html 字符串则直接使用；返回空/未定义则回退到默认转义。
 * `meta` 是 fence 里语言之后的元信息（如 `{1,3-5}`、`:line-numbers`）。
 */
export type HighlightCode = (code: string, lang: string, meta?: string) => string | null | undefined

/** 一个标题：层级、生成的 id、纯文本。 */
export interface MarkdownHeading {
  level: number
  id: string
  text: string
}

export interface MarkdownLink {
  href: string
  text: string
  /** 是否 http(s) 外链 */
  external: boolean
}

export interface MarkdownImage {
  src: string
  alt: string
  title?: string
}

/** 渲染过程中从 markdown 里提取到的结构化信息，也是 markdown-it 的 env。 */
export interface MarkdownEnv {
  /** frontmatter 解析后的对象（YAML） */
  frontmatter?: Record<string, unknown>
  /** frontmatter 原文（两个 `---` 之间的内容） */
  frontmatterRaw?: string
  headings?: MarkdownHeading[]
  links?: MarkdownLink[]
  images?: MarkdownImage[]
}

/** 渲染结果：html + 从 markdown 中提取到的元信息。 */
export interface RenderResult {
  html: string
  frontmatter?: Record<string, unknown>
  frontmatterRaw?: string
  headings: MarkdownHeading[]
  links: MarkdownLink[]
  images: MarkdownImage[]
  /** 渲染器实际使用的 env，自定义插件可以往里写东西 */
  env: MarkdownEnv
}

export interface RenderOptions {
  /** 是否允许源码里的内联 HTML，默认 true */
  html?: boolean
  /** 是否自动识别裸链接，默认 true */
  linkify?: boolean
  /** 代码高亮钩子，默认无（直接转义） */
  highlight?: HighlightCode
  /**
   * 扩展预设：
   * - `vitepress`（默认）：frontmatter / 锚点 / TOC / 容器 / 警报 / emoji / 外链 / 图片懒加载
   * - `basic`：只用 markdown-it 默认能力
   */
  preset?: 'basic' | 'vitepress'
  /** 在预设之后追加的插件 */
  plugins?: Array<(md: MarkdownIt) => void>
}

export interface MarkdownRenderer {
  /** markdown 源 → html + 元信息 */
  render(source: string | undefined | null): RenderResult
}
