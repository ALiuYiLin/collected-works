import type MarkdownIt from 'markdown-it'
import { anchorsPlugin } from './anchors'
import { componentsPlugin } from './components'
import { containersPlugin } from './containers'
import { fenceInfoPlugin } from './fence-info'
import { frontmatterPlugin } from './frontmatter'
import { metadataPlugin } from './metadata'
import { alertsPlugin, attrsPlugin, emojiPlugin, imagesPlugin, linksPlugin } from './misc'
import { sfcBlocksPlugin, type SfcPluginOptions } from './sfc'
import { tabsPlugin } from './tabs'
import { tocPlugin } from './toc'

export type MarkdownItPlugin = (md: MarkdownIt) => void

export interface PresetOptions {
  /** Vue 组件标签支持，默认开启 */
  components?: boolean
  /** SFC 块提取配置 */
  sfc?: SfcPluginOptions
}

/**
 * 与 VitePress 对齐的一组 markdown 扩展。
 *
 * 顺序有依赖：
 * - `sfc` 先装：它要包住 `md.render` 与 `html_block` renderer，把 script/style 收进 env
 * - `attrs` 要在 `anchors` 前（`{#custom}` 先落到 heading 上，anchor 会沿用）
 * - `toc` / `metadata` 要在 `anchors` 后（需要标题 id）
 * - `components` 替换 `html_block` / `html_inline` 解析规则，放在最后避免被其它规则覆盖
 */
export function vitepressPlugins(options: PresetOptions = {}): MarkdownItPlugin[] {
  const plugins: MarkdownItPlugin[] = [
    frontmatterPlugin,
    fenceInfoPlugin,
    (md) => sfcBlocksPlugin(md, options.sfc ?? {}),
    attrsPlugin,
    anchorsPlugin,
    tocPlugin,
    metadataPlugin,
    containersPlugin,
    tabsPlugin,
    alertsPlugin,
    emojiPlugin,
    linksPlugin,
    imagesPlugin,
  ]

  if (options.components !== false) plugins.push(componentsPlugin)

  return plugins
}
