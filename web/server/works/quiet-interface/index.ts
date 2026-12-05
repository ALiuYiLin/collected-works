import type { WorkDetail } from '#shared/types/work'

export const work: WorkDetail = {
  title: 'Quiet Interface',
  summary: '一篇关于「减少提示、保留反馈」的界面设计笔记。',
  catalog: 'work',
  category: '写作',
  platforms: ['Web'],
  accent: 'ink',
  icon: '静',
  tags: ['交互设计', '长文'],
  featured: 3,
  date: '2025-08-12',
  order: 3,
  lang: '中文',
  actions: [
    {
      label: '阅读全文',
      icon: 'doc',
      href: 'https://example.com/quiet-interface',
    },
  ],
  id: 'quiet-interface',
  url: '/works/quiet-interface',
  tabs: [
    { title: '概览', file: '01-overview.md' },
    { title: '使用', file: '02-usage.md' },
    { title: '场景', file: '03-scenes.md' },
  ],
}
