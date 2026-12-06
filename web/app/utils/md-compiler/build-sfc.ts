import { renderMarkdown } from '@collected-works/mdit-render/browser'

/** 给代码块加 v-pre，避免 {{ }} 被当插值执行。 */
function protectCodeBlocks(template: string): string {
  return template
    .replace(/<pre(\s|>)/g, '<pre v-pre$1')
    .replace(/<code(\s|>)/g, '<code v-pre$1')
}

export interface BuiltSfc {
  sfc: string
  /** 原始 <style> 块数量，便于排查 */
  styleCount: number
}

/**
 * markdown → 单文件组件（SFC 文本）。
 *
 * 用 mdit-render 的浏览器入口（无 shiki）拿到 html + sfcBlocks，
 * 再拼成 `template + script(s) + style(s)` 交给 compiler-sfc。
 */
export function buildSfc(markdown: string): BuiltSfc {
  const { html, sfcBlocks } = renderMarkdown(markdown)

  const template = sfcBlocks?.template?.content ?? `<template>\n${html}\n</template>`
  const scripts = sfcBlocks?.scripts.map((block) => block.content) ?? []
  const styles = sfcBlocks?.styles.map((block) => block.content) ?? []

  const parts = [protectCodeBlocks(template), ...scripts, ...styles]

  return { sfc: parts.join('\n'), styleCount: styles.length }
}
