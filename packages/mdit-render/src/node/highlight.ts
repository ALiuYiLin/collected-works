import bash from '@shikijs/langs/bash'
import css from '@shikijs/langs/css'
import diff from '@shikijs/langs/diff'
import html from '@shikijs/langs/html'
import js from '@shikijs/langs/javascript'
import json from '@shikijs/langs/json'
import jsx from '@shikijs/langs/jsx'
import md from '@shikijs/langs/markdown'
import ts from '@shikijs/langs/typescript'
import tsx from '@shikijs/langs/tsx'
import vue from '@shikijs/langs/vue'
import yaml from '@shikijs/langs/yaml'
import githubDark from '@shikijs/themes/github-dark'
import githubLight from '@shikijs/themes/github-light'
import {
  transformerMetaHighlight,
  transformerNotationDiff,
  transformerNotationErrorLevel,
  transformerNotationFocus,
  transformerNotationHighlight,
  transformerRenderLineNumber,
} from '@shikijs/transformers'
import { createHighlighterCoreSync, type HighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import type { HighlightCode } from '../core'

const LIGHT_THEME = 'github-light'
const DARK_THEME = 'github-dark'

/** 常见写法 → shiki 语言 id（未加载的语言回退为纯文本转义）。 */
const ALIASES: Record<string, string> = {
  ts: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  shellscript: 'bash',
  console: 'bash',
  md: 'markdown',
  yml: 'yaml',
  htm: 'html',
  jsonc: 'json',
  json5: 'json',
  patch: 'diff',
}

export interface ShikiHighlighterOptions {
  /** 浅色主题名，默认 github-light */
  light?: string
  /** 深色主题名，默认 github-dark */
  dark?: string
}

let highlighter: HighlighterCore | undefined

function getHighlighter(): HighlighterCore {
  highlighter ??= createHighlighterCoreSync({
    themes: [githubLight, githubDark],
    langs: [ts, tsx, jsx, js, json, css, html, vue, bash, md, diff, yaml],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  })
  return highlighter
}

function normalizeLang(raw: string | undefined): string {
  const lang = String(raw ?? '').trim().toLowerCase()
  if (!lang) return ''
  return ALIASES[lang] ?? lang
}

/** `:line-numbers` / `:line-numbers=3` */
function parseLineNumbers(meta: string): { enabled: boolean; start: number } {
  const match = /:line-numbers(?:=(\d+))?/.exec(meta)
  if (!match) return { enabled: false, start: 1 }
  return { enabled: true, start: match[1] ? Number(match[1]) : 1 }
}

/**
 * 创建注入给 markdown-it 的高亮函数。
 *
 * - 双主题 CSS 变量（`--shiki-light` / `--shiki-dark`，`defaultColor: false`），切换主题零重渲染
 * - `{1,3-5}` 行高亮、`// [!code focus|++|--|error|warning]` 记号、`:line-numbers` 行号
 */
export function createShikiHighlighter(options: ShikiHighlighterOptions = {}): HighlightCode {
  const light = options.light ?? LIGHT_THEME
  const dark = options.dark ?? DARK_THEME

  return (code, lang, meta = '') => {
    const id = normalizeLang(lang)
    if (!id) return ''

    const hl = getHighlighter()
    if (!hl.getLoadedLanguages().includes(id)) return ''

    const lineNumbers = parseLineNumbers(meta)
    const rawMeta = meta.replace(/:line-numbers(?:=\d+)?/g, '').trim()

    const transformers = [
      transformerMetaHighlight(),
      transformerNotationHighlight(),
      transformerNotationFocus(),
      transformerNotationDiff(),
      transformerNotationErrorLevel(),
    ]

    if (lineNumbers.enabled) {
      transformers.push(transformerRenderLineNumber({ start: lineNumbers.start }))
      transformers.push({
        name: 'vw-line-numbers',
        pre(node) {
          const current = Array.isArray(node.properties.class)
            ? node.properties.class.join(' ')
            : String(node.properties.class ?? '')
          node.properties.class = `${current} vw-line-numbers`.trim()
        },
      })
    }

    try {
      return hl.codeToHtml(code, {
        lang: id,
        themes: { light, dark },
        defaultColor: false,
        meta: { __raw: rawMeta },
        transformers,
      })
    } catch {
      return ''
    }
  }
}
