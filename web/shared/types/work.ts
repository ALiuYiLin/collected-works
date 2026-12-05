export type WorkCategory = 'design' | 'code' | 'writing'

export interface Work {
  id: string
  title: string
  summary: string
  year: number
  category: WorkCategory
  tags: string[]
  url?: string
}

export interface WorksResponse {
  total: number
  items: Work[]
}
