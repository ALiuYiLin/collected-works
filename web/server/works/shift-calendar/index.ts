import type { WorkDetail } from '#shared/types/work'

export const work: WorkDetail = {
  title: 'Shift Calendar',
  summary: '给轮班团队用的排班日历，支持多人协商与导出。',
  catalog: 'work',
  category: '产品',
  platforms: ['Web', '小程序'],
  accent: 'mint',
  icon: '班',
  tags: ['工具', '协作', '小程序'],
  date: '2023-04-16',
  order: 7,
  id: 'shift-calendar',
  url: '/works/shift-calendar',
  tabs: [
    { title: '概览', file: '01-overview.md' },
    { title: '使用', file: '02-usage.md' },
  ],
}
