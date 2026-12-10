const IMAGE_EXT = /\.(png|jpe?g|svg|webp|gif|avif|ico)(\?|$)/i

function dataBase(): { origin: string; path: string } | null {
  const raw = (import.meta.env.VITE_WORKS_BASE_URL ?? '').trim()
  if (!raw) return null

  try {
    const url = new URL(raw, location.origin)
    return { origin: url.origin, path: url.pathname.replace(/\/+$/, '') }
  } catch {
    return null
  }
}

/** dev：把数据源上的图片地址改写成同源代理路径，避免防盗链 */
export function devAssetProxy<T>(value: T): T {
  if (!import.meta.env.DEV) return value

  if (typeof value === 'string') {
    const base = dataBase()
    if (!base || !/^https?:\/\//i.test(value)) return value
    if (!IMAGE_EXT.test(value)) return value

    try {
      const url = new URL(value)
      if (url.origin !== base.origin) return value
      if (!url.pathname.startsWith(`${base.path}/`)) return value
      return `/__works_proxy${url.pathname.slice(base.path.length)}${url.search}` as T
    } catch {
      return value
    }
  }

  if (Array.isArray(value)) return value.map((item) => devAssetProxy(item)) as T

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, devAssetProxy(item)]),
    ) as T
  }

  return value
}

/** dev：替换 html 里的绝对图片地址 */
export function devAssetProxyHtml(html: string): string {
  if (!import.meta.env.DEV) return html

  return html.replace(/(src=["'])(https?:\/\/[^"']+)(["'])/g, (whole, head: string, url: string, tail: string) => {
    const proxied = devAssetProxy(url)
    return proxied === url ? whole : `${head}${proxied}${tail}`
  })
}
