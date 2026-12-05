/** 平台标识：字符串（自动匹配图标）或对象（自定义图标/文案）。 */
export type PlatformInput =
  | string
  | {
      /** 展示文案 */
      label?: string
      text?: string
      /** 内置图标 key 或别名 */
      icon?: string
      /** 内联 SVG 标记，优先于 icon */
      svg?: string
      /** 图片地址，优先于 svg / icon */
      src?: string
    }

export type WorkCatalog = 'work' | 'service'

export type WorkAccent = 'mint' | 'amber' | 'sea' | 'lilac' | 'clay' | 'ink'

export interface WorkStats {
  downloads: string
  views: string
  rating: string
  users: string
}

export interface Work {
  /** URL 片段，同时用于 /api/works/:id */
  id: string
  /** 卡片跳转目标：站内 /works/<id> 或外链 */
  url: string
  title: string
  summary: string
  catalog: WorkCatalog
  category: string
  recommend?: boolean
  platforms: PlatformInput[]
  accent: WorkAccent
  icon?: string
  cover?: string
  tags: string[]
  /** 精选权重，数字越小越靠前；不配则不进首页精选 */
  featured?: number
  /** 上线日期 YYYY-MM-DD */
  date?: string
  order: number
  stats?: WorkStats
}

export interface WorkAction {
  label: string
  icon?: string
  href?: string
}

/** 数据层：一个 tab 的一整段 markdown —— 要几个 tab 就写几段 */
export interface WorkTabSource {
  title: string
  /** markdown 源 */
  body: string
}

/** 渲染后：tab 标题 + html（接口返回、页面消费） */
export interface WorkTab {
  title: string
  html: string
}

export interface WorkDetail extends Work {
  version?: string
  updated?: string
  size?: string
  lang?: string
  actions?: WorkAction[]
  /** 详情页顶部正文（markdown 源，可选） */
  intro?: string
  /** 每个 tab 一段 markdown，由 API 逐段渲染 */
  tabs?: WorkTabSource[]
}

/** GET /api/works/:id 的响应：markdown 已在服务端渲染成 html */
export interface WorkDetailPayload extends Omit<WorkDetail, 'intro' | 'tabs'> {
  introHtml?: string
  tabs?: WorkTab[]
}

export interface WorksResponse {
  total: number
  items: Work[]
}
