import type { WorkDetail } from '#shared/types/work'

export const work: WorkDetail = {
  title: 'Tide Clock',
  summary: '按当地潮汐表驱动的桌面时钟，用画面代替数字。',
  catalog: 'work',
  category: '产品',
  platforms: ['Web', '桌面端'],
  accent: 'sea',
  icon: '潮',
  tags: ['TypeScript', 'Canvas', '数据可视化'],
  featured: 2,
  date: '2025-11-02',
  order: 2,
  version: '0.9.3',
  updated: '2026-01-20',
  size: '38 MB',
  lang: '中文 / English',
  actions: [
    {
      label: '在线体验',
      icon: 'link',
      href: 'https://example.com/tide-clock',
    },
  ],
  id: 'tide-clock',
  url: '/works/tide-clock',
  tabs: [
    { title: '概览', file: '01-overview.md' },
    { title: '使用', file: '02-usage.md' },
    { title: '场景', file: '03-scenes.md' },
  ],
}
