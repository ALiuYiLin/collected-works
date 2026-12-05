import { componentPlugin } from '@mdit-vue/plugin-component'
import type MarkdownIt from 'markdown-it'
import { usePlugin } from './use'

/**
 * 让 Markdown 里能写 Vue 组件标签（`<Counter :count="2" />`）。
 *
 * markdown-it 默认把「未知标签」当行内 HTML 塞进 `<p>`；这个插件把未知标签
 * 当块级 HTML 处理，从而保留组件标签本身（这里只负责产出 HTML，
 * 不做 Vue 编译，交给上层决定怎么渲染）。需要 `html: true`。
 */
export function componentsPlugin(md: MarkdownIt) {
  usePlugin(md, componentPlugin)
}
