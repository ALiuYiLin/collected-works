/** 一个 tab：标题 + 已渲染的 html。 */
export interface MdTab {
  title: string
  html: string
}

/**
 * 渲染结果块：
 * - `markdown`：普通段落 / 列表 / 表格等，html 直接可插；
 * - `tabs`：由 `:::: tabs` 容器产生的一组面板。
 */
export type MdBlock =
  | { type: 'markdown'; html: string }
  | { type: 'tabs'; items: MdTab[] }

/**
 * 代码高亮钩子。返回 html 字符串则直接使用；返回空/未定义则回退到默认转义。
 * 包本身不内置高亮实现，由调用方注入（node 端可接 shiki）。
 */
export type HighlightCode = (code: string, lang: string) => string | null | undefined

export interface RenderOptions {
  /** 是否启用 `:::: tabs` / `::: tab 标题` 容器，默认 true */
  tabs?: boolean
  /** 是否允许源码里的内联 HTML，默认 true */
  html?: boolean
  /** 是否自动识别裸链接，默认 true */
  linkify?: boolean
  /** 代码高亮钩子，默认无（直接转义） */
  highlight?: HighlightCode
}

export interface MarkdownRenderer {
  /** 把 markdown 源渲染成块序列 */
  render(source: string | undefined | null): MdBlock[]
}
