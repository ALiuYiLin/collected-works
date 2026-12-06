import container from 'markdown-it-container'
import type MarkdownIt from 'markdown-it'
import { usePlugin } from './use'

const TYPES = ['tip', 'info', 'warning', 'danger', 'details', 'md'] as const

type ContainerType = (typeof TYPES)[number]

interface ContainerToken {
  nesting: number
  info: string
}

/**
 * `::: tip` / `::: info` / `::: warning` / `::: danger` / `::: details` 容器（`:::md` 为透明容器），
 * 标题写在类型后面：`::: tip 自定义标题`。
 */
export function containersPlugin(md: MarkdownIt) {
  for (const type of TYPES) {
    usePlugin(md, container, type, {
      validate: (params: string) => params.trim().startsWith(type),
      render: (tokens: ContainerToken[], idx: number) => {
        const token = tokens[idx]!
        const opened = token.nesting === 1

        // 透明容器：`:::md ... :::` 只把内容当 markdown 渲染，不产生额外节点
        if (type === 'md') return ''

        if (type === 'details') {
          if (!opened) return '</details>\n'
          const summary = token.info.trim().slice(type.length).trim() || '详情'
          return `<details class="custom-block details"><summary>${md.utils.escapeHtml(summary)}</summary>\n`
        }

        if (!opened) return '</div>\n'
        const title = token.info.trim().slice(type.length).trim()
        const heading = title
          ? `<p class="custom-block-title">${md.utils.escapeHtml(title)}</p>`
          : ''
        return `<div class="custom-block ${type satisfies ContainerType}">${heading}\n`
      },
    })
  }
}
