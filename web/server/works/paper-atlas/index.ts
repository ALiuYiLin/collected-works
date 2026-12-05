import type { WorkDetail } from '#shared/types/work'

export const work: WorkDetail = {
  title: 'Paper Atlas',
  summary: '把公开地理数据折叠成可打印的折纸地图。',
  catalog: 'work',
  category: '设计',
  recommend: true,
  platforms: ['Web', '桌面'],
  accent: 'amber',
  icon: '图',
  tags: ['信息设计', '印刷'],
  date: '2024-06-01',
  order: 4,
  id: 'paper-atlas',
  url: '/works/paper-atlas',
  tabs: [
    { title: '概览', file: '01-overview.md' },
    { title: '使用', file: '02-usage.md' },
  ],
}
