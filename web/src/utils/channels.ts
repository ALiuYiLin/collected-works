/**
 * 渠道图标解析：与主题 `channels.ts` 相同，图标来自 `public/channels/*.svg`。
 */
const icon = (name: string) => `/channels/${name}.svg`

const builtIn: Record<string, string> = {
  bilibili: icon('bilibili'),
  b站: icon('bilibili'),
  哔哩哔哩: icon('bilibili'),
  douyin: icon('douyin'),
  抖音: icon('douyin'),
  tiktok: icon('douyin'),
  xiaohongshu: icon('xiaohongshu'),
  小红书: icon('xiaohongshu'),
  red: icon('xiaohongshu'),
  zhihu: icon('zhihu'),
  知乎: icon('zhihu'),
  juejin: icon('juejin'),
  掘金: icon('juejin'),
  wechat: icon('wechat'),
  weixin: icon('wechat'),
  微信: icon('wechat'),
  公众号: icon('wechat'),
  gongzhonghao: icon('wechat'),
  official: icon('wechat'),
}

const labels: Record<string, string> = {
  bilibili: 'Bilibili',
  douyin: '抖音',
  xiaohongshu: '小红书',
  zhihu: '知乎',
  juejin: '掘金',
  wechat: '公众号',
  weixin: '公众号',
  公众号: '公众号',
  gongzhonghao: '公众号',
}

export interface FooterChannel {
  /** 内置渠道 key，或 `{ src }` / `{ svg }` 自定义图标 */
  icon?: string | { src?: string; svg?: string }
  /** 无障碍名称；自定义图标时也用它作展示名 */
  label?: string
  /** 可选跳转链接，与二维码悬停共存 */
  link?: string
  /** 用文本/URL 生成二维码 */
  qrContent?: string
  /** 直接指定二维码图片，优先于 qrContent */
  qrImage?: string
  /** 悬停卡片里的说明 */
  qrTitle?: string
}

export interface ResolvedChannel {
  key: string
  label: string
  iconSrc?: string
  iconSvg?: string
  link?: string
  qrSrc?: string
  qrTitle?: string
  tone: string
}

function toneFor(key: string): string {
  if (key.includes('bili') || key === 'b站' || key === '哔哩哔哩') return 'bilibili'
  if (key.includes('douyin') || key.includes('抖音') || key.includes('tiktok')) return 'douyin'
  if (key.includes('xiao') || key.includes('小红') || key === 'red') return 'xiaohongshu'
  if (key.includes('zhihu') || key.includes('知乎')) return 'zhihu'
  if (key.includes('wechat') || key.includes('wei') || key.includes('公众') || key.includes('gong'))
    return 'wechat'
  return 'neutral'
}

function qrImageFromContent(content: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=10&data=${encodeURIComponent(content)}`
}

export function resolveChannel(input: FooterChannel, index: number): ResolvedChannel {
  const iconKey = typeof input.icon === 'string' ? input.icon.trim() : ''
  const key = (iconKey || input.label || `channel-${index}`).toLowerCase()
  const label =
    input.label?.trim() || labels[iconKey] || labels[key] || iconKey || `渠道 ${index + 1}`

  let iconSrc: string | undefined
  let iconSvg: string | undefined
  if (input.icon && typeof input.icon === 'object') {
    if (input.icon.src) iconSrc = input.icon.src
    else if (input.icon.svg) iconSvg = input.icon.svg
  } else if (iconKey) {
    iconSrc = builtIn[iconKey] || builtIn[key] || builtIn[iconKey.toLowerCase()]
  }

  const qrSrc = input.qrImage?.trim()
    ? input.qrImage.trim()
    : input.qrContent?.trim()
      ? qrImageFromContent(input.qrContent.trim())
      : undefined

  return {
    key,
    label,
    iconSrc,
    iconSvg,
    link: input.link,
    qrSrc,
    qrTitle: input.qrTitle?.trim() || undefined,
    tone: toneFor(key),
  }
}

export function resolveChannels(list: FooterChannel[] | undefined | null): ResolvedChannel[] {
  if (!Array.isArray(list)) return []
  return list.map(resolveChannel)
}
