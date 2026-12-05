import type MarkdownIt from 'markdown-it'
import type { MarkdownEnv, MarkdownHeading } from '../types'

interface HeadingNode extends MarkdownHeading {
  children: HeadingNode[]
}

interface CoreStateLike {
  tokens: Array<{
    type: string
    tag: string
    content: string
    attrGet(name: string): string | null
    children?: Array<{ type: string; content: string }> | null
  }>
  Token: new (type: string, tag: string, nesting: number) => { content: string }
  env: MarkdownEnv
}

function buildTree(headings: MarkdownHeading[]): HeadingNode[] {
  const root: HeadingNode[] = []
  const stack: HeadingNode[] = []

  for (const heading of headings) {
    const node: HeadingNode = { ...heading, children: [] }
    while (stack.length && stack[stack.length - 1]!.level >= heading.level) stack.pop()
    if (!stack.length) root.push(node)
    else stack[stack.length - 1]!.children.push(node)
    stack.push(node)
  }

  return root
}

function renderNodes(nodes: HeadingNode[], escape: (value: string) => string): string {
  const items = nodes
    .map((node) => {
      const inner = node.children.length ? renderNodes(node.children, escape) : ''
      return `<li><a href="#${node.id}">${escape(node.text)}</a>${inner}</li>`
    })
    .join('')
  return `<ul>${items}</ul>`
}

/**
 * 收集标题（写入 `env.headings`，由 `render()` 返回），并把 `[[TOC]]` 替换成目录。
 * 必须在 anchors 之后执行，否则标题还没有 id。
 */
export function tocPlugin(md: MarkdownIt) {
  md.core.ruler.push('vw_toc', ((state: CoreStateLike) => {
    const headings: MarkdownHeading[] = []

    for (let i = 0; i < state.tokens.length; i += 1) {
      const token = state.tokens[i]!
      if (token.type !== 'heading_open') continue
      const id = token.attrGet('id')
      if (!id) continue
      const inline = state.tokens[i + 1]
      const text = (inline?.children ?? [])
        .filter((child) => child.type === 'text' || child.type === 'code_inline')
        .map((child) => child.content)
        .join('')
        .trim()
      headings.push({ level: Number(token.tag.slice(1)), id, text })
    }

    state.env.headings = headings
    if (!headings.length) return

    const html = `<nav class="vw-toc">${renderNodes(buildTree(headings), md.utils.escapeHtml)}</nav>`

    for (let i = 0; i < state.tokens.length; i += 1) {
      const open = state.tokens[i]!
      const inline = state.tokens[i + 1]
      const close = state.tokens[i + 2]
      if (open.type !== 'paragraph_open') continue
      if (inline?.type !== 'inline' || close?.type !== 'paragraph_close') continue
      if (!/^\[\[toc\]\]$/i.test(inline.content.trim())) continue

      const token = new state.Token('html_block', '', 0)
      token.content = html
      state.tokens.splice(i, 3, token as unknown as CoreStateLike['tokens'][number])
    }
  }) as never)
}
