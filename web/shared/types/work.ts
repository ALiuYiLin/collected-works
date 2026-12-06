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

/** 数据层：一个 tab 的标题 + 正文文件名（相对 `<work>/tabs/`） */
export interface WorkTabSource {
  title: string
  file: string
}

/** 渲染后：tab 标题 + html（接口返回、页面消费） */
export interface WorkTab {
  title: string
  /** 正文文件名（编辑页据此取 markdown 原文） */
  file?: string
  html: string
}

export interface WorkDetail extends Work {
  version?: string
  updated?: string
  size?: string
  lang?: string
  actions?: WorkAction[]
  /** 每个 tab 对应一个 markdown 文件，由 API 读取并逐段渲染 */
  tabs?: WorkTabSource[]
}

/** GET /api/works/:id 的响应：markdown 已在服务端渲染成 html */
export interface WorkDetailPayload extends Omit<WorkDetail, 'tabs'> {
  tabs?: WorkTab[]
}

/** 管理端新增/修改作品时的 tab 输入（正文即 markdown） */
export interface WorkTabInput {
  title: string
  /** 不传则按序号 + 标题自动生成 */
  file?: string
  content: string
}

/** POST /api/works、PUT /api/works/:id 的请求体 */
export interface WorkSaveInput {
  id?: string
  title: string
  summary: string
  catalog?: WorkCatalog
  category: string
  recommend?: boolean
  platforms?: PlatformInput[]
  accent?: WorkAccent
  icon?: string
  cover?: string
  tags?: string[]
  featured?: number
  date?: string
  order?: number
  url?: string
  version?: string
  updated?: string
  size?: string
  lang?: string
  actions?: WorkAction[]
  tabs?: WorkTabInput[]
}

export interface WorksResponse {
  total: number
  items: Work[]
}
