import type MarkdownIt from 'markdown-it'
import { parse as parseYaml } from 'yaml'
import type { MarkdownEnv } from '../types'

interface BlockStateLike {
  src: string
  bMarks: number[]
  eMarks: number[]
  tShift: number[]
  line: number
  env: MarkdownEnv
  push(type: string, tag: string, nesting: number): { content: string; hidden: boolean }
}

/**
 * 剥离文档开头的 YAML frontmatter，不进入正文输出。
 *
 * 解析结果写进 env：`frontmatter` 是对象，`frontmatterRaw` 是原文，
 * 渲染结束后由 `render()` 一并返回。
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
      state.env.frontmatterRaw = body

      try {
        const parsed: unknown = parseYaml(body)
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          state.env.frontmatter = parsed as Record<string, unknown>
        }
      } catch {
        // YAML 不合法时保留原文，不阻断渲染
      }

      state.line = close + 1

      const token = state.push('vw_frontmatter', '', 0)
      token.content = body
      token.hidden = true
      return true
    }) as never,
    { alt: ['paragraph', 'reference', 'blockquote', 'list'] },
  )
}
