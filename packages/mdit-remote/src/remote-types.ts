export interface RemoteWork {
  id?: string
  title: string
  summary: string
  category: string
  url: string
  accent?: string
  cover?: string
  icon?: string
  platforms?: PlatformInput[]
  tags?: string[]
  recommend?: boolean
}

export interface RemoteTab {
  title: string
  html: string
}

export type PlatformInput =
  | string
  | {
      label?: string
      text?: string
      icon?: string
      src?: string
      svg?: string
    }
