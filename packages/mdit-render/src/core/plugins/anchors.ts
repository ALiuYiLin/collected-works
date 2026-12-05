import anchor from 'markdown-it-anchor'
import type MarkdownIt from 'markdown-it'
import { usePlugin } from './use'

/** 与 VitePress 接近的 slug：小写、去标点、空格转 `-`，保留中文。 */
export function slugify(text: string): string {
  return String(text)
    .trim()
    .toLowerCase()
    .replace(/[\u2000-\u206F\u2E00-\u2E7F\\'!"#$%&()*+,./:;<=>?@[\]^`{|}~]/g, '')
    .replace(/\s+/g, '-')
}

/**
 * 标题锚点：h1–h6 自动加 `id`，并在标题内插入 `#` 链接。
 * 若标题已带 `{#custom}`（由 markdown-it-attrs 解析），anchor 会沿用该 id。
 */
export function anchorsPlugin(md: MarkdownIt) {
  usePlugin(md, anchor, {
    slugify,
    permalink: anchor.permalink.ariaHidden({ symbol: '#' }),
  })
}
