import type MarkdownIt from 'markdown-it'

interface BlockStateLike {
  src: string
  bMarks: number[]
  eMarks: number[]
  tShift: number[]
  line: number
  env: Record<string, unknown>
  push(type: string, tag: string, nesting: number): { content: string; hidden: boolean }
}

/**
 * 剥离文档开头的 YAML frontmatter，不进入正文输出。
 * 原始文本挂在 `env.frontmatter` 上，调用方需要时可以自取（当前渲染只返回 html）。
 */
export function frontmatterPlugin(md: MarkdownIt) {
  md.block.ruler.before(
    'table',
    'vw_frontmatter',
    ((state: BlockStateLike, startLine: number, endLine: number, silent: boolean) => {
      if (startLine !== 0) return false

      const start = state.bMarks[startLine]! + state.tShift[startLine]!
      const max = state.eMarks[startLine]!
      if (state.src.slice(start, max).trim() !== '---') return false
      if (silent) return true

      let close = -1
      for (let line = startLine + 1; line < endLine; line += 1) {
        const lineStart = state.bMarks[line]! + state.tShift[line]!
        const lineEnd = state.eMarks[line]!
        if (state.src.slice(lineStart, lineEnd).trim() === '---') {
          close = line
          break
        }
      }
      if (close === -1) return false

      const body = state.src.slice(state.eMarks[startLine]! + 1, state.bMarks[close]!)
      state.env.frontmatter = body
      state.line = close + 1

      const token = state.push('vw_frontmatter', '', 0)
      token.content = body
      token.hidden = true
      return true
    }) as never,
    { alt: ['paragraph', 'reference', 'blockquote', 'list'] },
  )
}
