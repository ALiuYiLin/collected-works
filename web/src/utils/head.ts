import { watchEffect } from 'vue'

type HeadValue = string | (() => string) | undefined

function resolve(value: HeadValue): string | undefined {
  return typeof value === 'function' ? value() : value
}

/** 简化版 useHead：设置 title 与 meta description（SPA，纯客户端） */
export function useHead(input: { title?: HeadValue; description?: HeadValue }): void {
  watchEffect(() => {
    const title = resolve(input.title)
    if (title) document.title = title

    const description = resolve(input.description)
    if (description === undefined) return

    let meta = document.querySelector('meta[name="description"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.setAttribute('name', 'description')
      document.head.appendChild(meta)
    }
    meta.setAttribute('content', description)
  })
}
