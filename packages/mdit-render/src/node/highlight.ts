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
  jsx: 'jsx',
  tsx: 'tsx',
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
  vue: 'vue',
}

export interface ShikiHighlighterOptions {
  /** 浅色主题名或主题对象，默认 github-light */
  light?: string
  /** 深色主题名或主题对象，默认 github-dark */
  dark?: string
}

/**
 * 同步初始化的 shiki 实例（JavaScript 正则引擎，不依赖 WASM）。
 * 首次调用时创建，之后复用；语言集固定，够作品正文用。
 */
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

/**
 * 创建注入给 markdown-it 的高亮函数。
 *
 * 输出使用 shiki 的**双主题 CSS 变量**（`--shiki-light` / `--shiki-dark`），
 * 配合 `defaultColor: false`，主题切换完全由 CSS 决定，不需要重新渲染。
 * 返回空字符串时，markdown-it 会回退到默认的 HTML 转义。
 */
export function createShikiHighlighter(options: ShikiHighlighterOptions = {}): HighlightCode {
  const light = options.light ?? LIGHT_THEME
  const dark = options.dark ?? DARK_THEME

  return (code, lang) => {
    const id = normalizeLang(lang)
    if (!id) return ''

    const hl = getHighlighter()
    if (!hl.getLoadedLanguages().includes(id)) return ''

    try {
      return hl.codeToHtml(code, {
        lang: id,
        themes: { light, dark },
        defaultColor: false,
      })
    } catch {
      return ''
    }
  }
}
