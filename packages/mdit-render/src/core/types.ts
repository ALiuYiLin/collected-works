/**
 * 代码高亮钩子。返回 html 字符串则直接使用；返回空/未定义则回退到默认转义。
 * 包本身不内置高亮实现，由调用方注入（node 端默认接 shiki）。
 */
export type HighlightCode = (code: string, lang: string) => string | null | undefined

export interface RenderOptions {
  /** 是否允许源码里的内联 HTML，默认 true */
  html?: boolean
  /** 是否自动识别裸链接，默认 true */
  linkify?: boolean
  /** 代码高亮钩子，默认无（直接转义） */
  highlight?: HighlightCode
}

export interface MarkdownRenderer {
  /** markdown 源 → html 字符串 */
  render(source: string | undefined | null): string
}
