import { sfcPlugin } from '@mdit-vue/plugin-sfc'
import type MarkdownIt from 'markdown-it'
import { usePlugin } from './use'

export interface SfcPluginOptions {
  /** 除 script / style 之外，额外按 SFC 块提取的自定义块标签，如 `['i18n']` */
  customBlocks?: string[]
}

/**
 * 把 Markdown 里的 `<script>` / `<style>` / 自定义块提取到 `env.sfcBlocks`，
 * 并从正文 HTML 中移除（`<template>` 部分就是渲染后的正文）。
 *
 * 这是「在 markdown 里写 Vue」的前置：拿到 sfcBlocks 后可以拼成 `.vue` 文件，
 * 交给 Vite 的 Vue 插件编译。这里不做编译。
 */
export function sfcBlocksPlugin(md: MarkdownIt, options: SfcPluginOptions = {}) {
  usePlugin(md, sfcPlugin, { customBlocks: options.customBlocks ?? [] })
}
