import type MarkdownIt from 'markdown-it'
import { anchorsPlugin } from './anchors'
import { containersPlugin } from './containers'
import { fenceInfoPlugin } from './fence-info'
import { frontmatterPlugin } from './frontmatter'
import { metadataPlugin } from './metadata'
import { alertsPlugin, attrsPlugin, emojiPlugin, imagesPlugin, linksPlugin } from './misc'
import { tocPlugin } from './toc'

export type MarkdownItPlugin = (md: MarkdownIt) => void

/**
 * 与 VitePress 对齐的一组 markdown 扩展。
 *
 * 顺序有依赖：
 * - `attrs` 要在 `anchors` 前（`{#custom}` 先落到 heading 上，anchor 会沿用）
 * - `toc` / `metadata` 要在 `anchors` 后（需要标题 id）
 */
export function vitepressPlugins(): MarkdownItPlugin[] {
  return [
    frontmatterPlugin,
    fenceInfoPlugin,
    attrsPlugin,
    anchorsPlugin,
    tocPlugin,
    metadataPlugin,
    containersPlugin,
    alertsPlugin,
    emojiPlugin,
    linksPlugin,
    imagesPlugin,
  ]
}
