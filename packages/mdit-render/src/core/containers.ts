import container from 'markdown-it-container'
import type MarkdownIt from 'markdown-it'

/**
 * 注册与上游主题一致的 tabs 容器语法：
 *
 * :::: tabs
 * ::: tab 概览
 * …
 * :::
 * ::::
 *
 * 外层冒号比内层多一级，避免闭合冲突。
 * 这里只做「识别」，实际拆解在 blocks.ts 里按 token 处理。
 */
export function registerTabsContainers(md: MarkdownIt) {
  // markdown-it-container 的类型与 markdown-it 的 use 签名有出入，这里收敛一次。
  const use = md.use.bind(md) as (plugin: unknown, ...params: unknown[]) => MarkdownIt

  use(container, 'tabs', {
    validate: (params: string) => /^tabs\s*$/.test(params.trim()),
  })

  use(container, 'tab', {
    validate: (params: string) => /^tab\s+.+$/.test(params.trim()),
  })
}
