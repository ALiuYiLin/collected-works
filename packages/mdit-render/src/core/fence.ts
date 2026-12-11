import type MarkdownIt from 'markdown-it'

interface FenceToken {
  info: string
  content: string
  meta?: { vwInfo?: string }
}

export interface FenceInfo {
  lang: string
  /** `{1,3-5}`、`:line-numbers` 等，原样交给高亮实现 */
  meta: string
}

/**
 * 解析 fence 的 info 串：`lang` + 其余元信息。
 * 同时支持 `ts{1,3-5}`、`ts {1,3-5}`、`ts [title]`、`ts :line-numbers` 这些写法。
 */
export function parseFenceInfo(info: string): FenceInfo {
  const trimmed = info.trim()
  if (!trimmed) return { lang: '', meta: '' }

  const match = /^([^\s{[]+)\s*(.*)$/.exec(trimmed)
  if (!match) return { lang: '', meta: '' }

  return {
    lang: match[1] ?? '',
    meta: (match[2] ?? '').trim(),
  }
}

/** markdown-it 的 fence content 末尾带一个换行，去掉后 shiki 不会多渲染一行空行。 */
function trimTrailingNewline(content: string): string {
  return content.replace(/\n$/, '')
}

/**
 * 接管代码块渲染：
 * 1. 把 lang 与 meta 拆开交给 `highlight(code, lang, meta)`；
 * 2. 高亮失败/无语言时，产出 `<pre><code class="language-xx">`（不会把 `{1}` 带进 class）。
 */
function wrapFence(html: string, lang: string, escape: (value: string) => string): string {
  const label = lang || 'text'
  const safeLang = lang.replace(/[^a-z0-9_-]/gi, '') || 'text'

  return (
    `<div class="language-${safeLang}">` +
    '<button type="button" class="copy" title="复制代码" aria-label="复制代码"></button>' +
    `<span class="lang">${escape(label)}</span>` +
    html +
    '</div>\n'
  )
}

export function installFenceRenderer(md: MarkdownIt) {
  md.renderer.rules.fence = (tokens, idx, options) => {
    const token = tokens[idx] as unknown as FenceToken
    const { lang, meta } = parseFenceInfo(token.meta?.vwInfo ?? token.info)
    const code = trimTrailingNewline(token.content)
    const escape = md.utils.escapeHtml

    if (options.highlight) {
      const highlighted = options.highlight(code, lang, meta)
      if (typeof highlighted === 'string' && highlighted.trim()) {
        return wrapFence(`${highlighted}\n`, lang, escape)
      }
    }

    const className = lang ? ` class="language-${escape(lang)}"` : ''
    return wrapFence(`<pre><code${className}>${escape(code)}</code></pre>\n`, lang, escape)
  }
}
