import type MarkdownIt from 'markdown-it'
import type { MarkdownEnv } from '../types'

interface TabsEnv extends MarkdownEnv {
  tabs?: string[]
  tabsHtml?: string[]
}

const TABS_OPEN = /^(:{4,})\s*tabs\s*$/
const TAB_OPEN = /^(:{3,})\s*tab\s*$/
const CLOSE_LINE = (min: number) => new RegExp(`^:{${min},}\\s*$`)

/** 取 [start, end) 行的原始文本（保留缩进，去掉首尾空行） */
function sliceLines(state: { src: string; bMarks: number[]; eMarks: number[] }, start: number, end: number): string {
  const lines: string[] = []
  for (let line = start; line < end; line += 1) {
    lines.push(state.src.slice(state.bMarks[line], state.eMarks[line]))
  }
  return lines.join('\n').replace(/^\n+|\n+$/g, '')
}

export function tabsPlugin(md: MarkdownIt) {
  function rule(
    state: any,
    startLine: number,
    endLine: number,
    silent: boolean,
  ): boolean {
    const first = state.src.slice(state.bMarks[startLine], state.eMarks[startLine]).trim()
    const open = first.match(TABS_OPEN)
    if (!open) return false

    const fenceLength = open[1]!.length
    const closeRe = CLOSE_LINE(fenceLength)

    // 找到外层的 `::::` 结束行
    let closeLine = -1
    for (let line = startLine + 1; line < endLine; line += 1) {
      const text = state.src.slice(state.bMarks[line], state.eMarks[line]).trim()
      if (closeRe.test(text)) {
        closeLine = line
        break
      }
    }

    if (closeLine < 0) return false
    if (silent) return true

    // 收集内部 `:::tab ... :::` 的原文；没有 tab 时把整段当单个 tab
    const rawTabs: string[] = []
    let line = startLine + 1

    while (line < closeLine) {
      const text = state.src.slice(state.bMarks[line], state.eMarks[line]).trim()
      const tabOpen = text.match(TAB_OPEN)

      if (!tabOpen) {
        line += 1
        continue
      }

      const tabColons = tabOpen[1]!.length
      const tabCloseRe = CLOSE_LINE(tabColons)
      let tabClose = -1

      for (let inner = line + 1; inner < closeLine; inner += 1) {
        const innerText = state.src.slice(state.bMarks[inner], state.eMarks[inner]).trim()
        if (tabCloseRe.test(innerText)) {
          tabClose = inner
          break
        }
      }

      if (tabClose < 0) break

      rawTabs.push(sliceLines(state, line + 1, tabClose))
      line = tabClose + 1
    }

    if (!rawTabs.length) {
      rawTabs.push(sliceLines(state, startLine + 1, closeLine))
    }

    const env = state.env as TabsEnv
    env.tabs = [...(env.tabs ?? []), ...rawTabs]

    // 用同一套 markdown 配置把每个 tab 渲染成 html（去掉 tabs 字段避免嵌套污染）
    const childEnv: TabsEnv = { ...env, tabs: undefined, tabsHtml: undefined }
    env.tabsHtml = [...(env.tabsHtml ?? []), ...rawTabs.map((raw) => md.render(raw, childEnv))]

    const token = state.push('html_block', '', 0)
    token.content = ''
    token.map = [startLine, closeLine + 1]

    state.line = closeLine + 1
    return true
  }

  md.block.ruler.before('fence', 'vw_tabs', rule, {
    alt: ['paragraph', 'reference', 'blockquote', 'list'],
  })
}
