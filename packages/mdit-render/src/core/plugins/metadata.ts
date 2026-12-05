import type MarkdownIt from 'markdown-it'
import type { MarkdownEnv, MarkdownImage, MarkdownLink } from '../types'

interface TokenLike {
  type: string
  content: string
  attrGet(name: string): string | null
  children?: TokenLike[] | null
}

interface CoreStateLike {
  tokens: TokenLike[]
  env: MarkdownEnv
}

/**
 * 收集正文里的链接与图片，写入 `env.links` / `env.images`，由 `render()` 返回。
 * 标题锚点自动生成的 `#hash` 链接会跳过（它们不是内容里的链接）。
 */
export function metadataPlugin(md: MarkdownIt) {
  md.core.ruler.push('vw_metadata', ((state: CoreStateLike) => {
    const links: MarkdownLink[] = []
    const images: MarkdownImage[] = []

    for (const token of state.tokens) {
      if (token.type !== 'inline' || !token.children) continue
      const children = token.children

      for (let i = 0; i < children.length; i += 1) {
        const child = children[i]!
        if (child.type === 'link_open') {
          const href = child.attrGet('href') ?? ''
          if (!href || href.startsWith('#')) continue
          const textToken = children[i + 1]
          const text = textToken ? String(textToken.content ?? '').trim() : ''
          links.push({ href, text, external: /^https?:\/\//i.test(href) })
          continue
        }

        if (child.type === 'image') {
          const title = child.attrGet('title')
          images.push({
            src: child.attrGet('src') ?? '',
            alt: child.content ?? '',
            ...(title ? { title } : {}),
          })
        }
      }
    }

    state.env.links = links
    state.env.images = images
  }) as never)
}
