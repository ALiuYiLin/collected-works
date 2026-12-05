import type MarkdownIt from 'markdown-it'

interface FenceTokenLike {
  type: string
  info: string
  meta?: Record<string, unknown>
}

/**
 * 在 markdown-it-attrs 之前把 fence 的原始 info 存进 `token.meta.vwInfo`。
 *
 * attrs 会解析代码块后面的 `{...}`（它当成属性），把 `ts{1,3-5}` 里的 `{1,3-5}` 吃掉；
 * 我们的高亮需要这段 meta，所以先备份一份。
 */
export function fenceInfoPlugin(md: MarkdownIt) {
  // 必须排在 attrs 的 curly_attributes（before linkify）之前，否则 info 已被剥掉
  md.core.ruler.before('linkify', 'vw_fence_info', ((state: { tokens: FenceTokenLike[] }) => {
    for (const token of state.tokens) {
      if (token.type !== 'fence') continue
      token.meta = { ...token.meta, vwInfo: token.info }
    }
  }) as never)
}
