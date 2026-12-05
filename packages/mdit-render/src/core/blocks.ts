import type MarkdownIt from 'markdown-it'
import type { MdBlock, MdTab } from './types'

export type MdToken = ReturnType<MarkdownIt['parse']>[number]

type RenderTokens = (tokens: MdToken[]) => string

interface CollectedTabs {
  items: MdTab[]
  /** 指向 `container_tabs_close` 的下标 */
  endIndex: number
}

function collectTabs(tokens: MdToken[], start: number, render: RenderTokens): CollectedTabs {
  const items: MdTab[] = []
  let index = start + 1

  while (index < tokens.length && tokens[index]!.type !== 'container_tabs_close') {
    const current = tokens[index]!
    if (current.type !== 'container_tab_open') {
      index += 1
      continue
    }

    const title = String(current.info ?? '')
      .trim()
      .replace(/^tab\s+/, '')
      .trim()

    const inner: MdToken[] = []
    let depth = 1
    index += 1

    while (index < tokens.length) {
      const token = tokens[index]!
      if (token.type === 'container_tab_open') depth += 1
      if (token.type === 'container_tab_close') {
        depth -= 1
        if (depth === 0) break
      }
      inner.push(token)
      index += 1
    }

    items.push({ title, html: render(inner) })
    index += 1
  }

  return { items, endIndex: index }
}

/**
 * 把 token 流切成 blocks：
 * - 连续的普通 token 合成一段 `markdown`
 * - 遇到 tabs 容器时，按 tab 拆出 `{ title, html }`，整体作为一段 `tabs`
 *
 * 每个 tab 内部支持完整 markdown（表格、代码块、列表、引用…），
 * 因为子 token 仍然走同一个 renderer。
 */
export function tokensToBlocks(tokens: MdToken[], md: MarkdownIt, options: { tabs: boolean }): MdBlock[] {
  const blocks: MdBlock[] = []
  let buffer: MdToken[] = []

  const render: RenderTokens = (group) =>
    group.length ? md.renderer.render(group as never, md.options, {}).trim() : ''

  function flush() {
    if (!buffer.length) return
    const html = render(buffer)
    if (html) blocks.push({ type: 'markdown', html })
    buffer = []
  }

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i]!
    if (!options.tabs || token.type !== 'container_tabs_open') {
      buffer.push(token)
      continue
    }

    flush()

    const { items, endIndex } = collectTabs(tokens, i, render)
    if (items.length) blocks.push({ type: 'tabs', items })
    i = endIndex
  }

  flush()
  return blocks
}
