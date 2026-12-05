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

export interface WorkTab {
  title: string
  /** 该 tab 的 markdown 渲染结果 */
  html: string
}

/** 详情正文渲染后的块：普通 markdown 段落，或一组 tabs */
export type WorkBlock =
  | { type: 'markdown'; html: string }
  | { type: 'tabs'; items: WorkTab[] }

export interface WorkDetail extends Work {
  version?: string
  updated?: string
  size?: string
  lang?: string
  actions?: WorkAction[]
  /** 详情正文的 markdown 源（支持 :::: tabs / ::: tab 标题） */
  body?: string
  /** markdown-it 渲染结果，由 API 在服务端生成 */
  blocks?: WorkBlock[]
}

export interface WorksResponse {
  total: number
  items: Work[]
}
