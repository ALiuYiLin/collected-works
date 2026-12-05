import markdownItAttrs from 'markdown-it-attrs'
import githubAlerts from 'markdown-it-github-alerts'
// markdown-it-emoji 不自带类型声明，这里显式忽略 TS7016（运行时是标准的 markdown-it 插件）
// @ts-expect-error -- markdown-it-emoji ships no type declarations
import { full as emoji } from 'markdown-it-emoji'
import type MarkdownIt from 'markdown-it'
import { usePlugin } from './use'

/** `{#custom-id}` / `{.class}` 属性语法，标题自定义锚点靠它。 */
export function attrsPlugin(md: MarkdownIt) {
  usePlugin(md, markdownItAttrs)
}

/** GitHub 风格警报：`> [!NOTE]` / `[!TIP]` / `[!IMPORTANT]` / `[!WARNING]` / `[!CAUTION]`。 */
export function alertsPlugin(md: MarkdownIt) {
  usePlugin(md, githubAlerts)
}

/** Emoji 短码：`:tada:` → 🎉。 */
export function emojiPlugin(md: MarkdownIt) {
  usePlugin(md, emoji)
}

/** 外部链接自动加 `target="_blank"` 与 `rel="noopener noreferrer"`。 */
export function linksPlugin(md: MarkdownIt) {
  const defaultRender = md.renderer.rules.link_open
    ?? ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))

  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const href = tokens[idx]!.attrGet('href') ?? ''
    if (/^https?:\/\//i.test(href)) {
      tokens[idx]!.attrSet('target', '_blank')
      tokens[idx]!.attrSet('rel', 'noopener noreferrer')
    }
    return defaultRender(tokens, idx, options, env, self)
  }
}

/** 图片懒加载。 */
export function imagesPlugin(md: MarkdownIt) {
  const defaultRender = md.renderer.rules.image
    ?? ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))

  md.renderer.rules.image = (tokens, idx, options, env, self) => {
    tokens[idx]!.attrSet('loading', 'lazy')
    tokens[idx]!.attrSet('decoding', 'async')
    return defaultRender(tokens, idx, options, env, self)
  }
}
