import MarkdownIt from 'markdown-it'
import container from 'markdown-it-container'
import type { WorkBlock, WorkTab } from '#shared/types/work'

type MdToken = ReturnType<MarkdownIt['parse']>[number]

/**
 * 详情正文渲染：与上游主题一致的 `:::: tabs` / `::: tab 标题` 语法。
 *
 * 主题里 markdown-it 直接吐 `<VWTabs>` / `<VWTab>` 标签，交给 VitePress 的
 * Vue 编译器处理；Nuxt 运行时没有这层编译，所以这里在 token 级把 tabs 容器
 * 拆成结构化数据（普通段落 → html，tabs → [{ title, html }]），
 * 再交给 Vue 组件渲染成可交互的 tab 面板。
 */
const md = new MarkdownIt({
  html: true,
  linkify: true,
})

const use = md.use.bind(md) as (plugin: unknown, ...params: unknown[]) => MarkdownIt

use(container, 'tabs', {
  validate: (params: string) => /^tabs\s*$/.test(params.trim()),
})

use(container, 'tab', {
  validate: (params: string) => /^tab\s+.+$/.test(params.trim()),
})

function renderTokens(tokens: MdToken[]): string {
  return md.renderer.render(tokens as never, md.options, {}).trim()
}

export function renderWorkBody(source: string | undefined): WorkBlock[] {
  if (!source?.trim()) return []

  const tokens = md.parse(source, {})
  const blocks: WorkBlock[] = []
  let buffer: MdToken[] = []

  function flush() {
    if (!buffer.length) return
    const html = renderTokens(buffer)
    if (html) blocks.push({ type: 'markdown', html })
    buffer = []
  }

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i]!
    if (token.type !== 'container_tabs_open') {
      buffer.push(token)
      continue
    }

    flush()

    const items: WorkTab[] = []
    let j = i + 1

    while (j < tokens.length && tokens[j]!.type !== 'container_tabs_close') {
      const current = tokens[j]!
      if (current.type !== 'container_tab_open') {
        j += 1
        continue
      }

      const title = String(current.info ?? '')
        .trim()
        .replace(/^tab\s+/, '')
        .trim()
      const inner: MdToken[] = []
      let depth = 1
      j += 1

      while (j < tokens.length) {
        const innerToken = tokens[j]!
        if (innerToken.type === 'container_tab_open') depth += 1
        if (innerToken.type === 'container_tab_close') {
          depth -= 1
          if (depth === 0) break
        }
        inner.push(innerToken)
        j += 1
      }

      items.push({ title, html: renderTokens(inner) })
      j += 1
    }

    if (items.length) blocks.push({ type: 'tabs', items })
    i = j
  }

  flush()
  return blocks
}
