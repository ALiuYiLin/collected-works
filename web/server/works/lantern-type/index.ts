import type { WorkDetail } from '#shared/types/work'

export const work: WorkDetail = {
  title: 'Lantern Type',
  summary: '一套为夜间阅读设计的可变字体，字重与光学尺寸联动。',
  catalog: 'work',
  category: '设计',
  recommend: true,
  platforms: ['Web', 'macOS'],
  accent: 'mint',
  icon: '字',
  tags: ['字体', '可变字体', '排版'],
  featured: 1,
  date: '2026-03-18',
  order: 1,
  version: '1.4.0',
  updated: '2026-02-11',
  lang: '中文 / Latin',
  actions: [
    {
      label: '访问站点',
      icon: 'link',
      href: 'https://example.com/lantern-type',
    },
    {
      label: 'GitHub',
      icon: 'github',
      href: 'https://github.com/ATQQ/vibe-works',
    },
  ],
  id: 'lantern-type',
  url: '/works/lantern-type',
  tabs: [
    { title: '概览', file: '01-overview.md' },
    { title: '使用', file: '02-usage.md' },
    { title: '场景', file: '03-scenes.md' },
  ],
}
