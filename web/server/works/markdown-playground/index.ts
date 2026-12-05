import type { WorkDetail } from '#shared/types/work'

export const work: WorkDetail = {
  title: 'Markdown Playground',
  summary: '一份用来验证 markdown 渲染链路的示例作品。',
  catalog: 'work',
  category: '实验',
  recommend: true,
  platforms: ['Web'],
  accent: 'lilac',
  icon: '文',
  tags: ['markdown', 'shiki', '渲染'],
  featured: 4,
  date: '2026-12-05',
  order: 8,
  version: '1.0.0',
  updated: '2026-12-05',
  lang: '中文 / English',
  actions: [
    {
      label: '查看接口',
      icon: 'link',
      href: '/api/works/markdown-playground',
    },
  ],
  id: 'markdown-playground',
  url: '/works/markdown-playground',
  tabs: [
    { title: '概览', file: '01-overview.md' },
    { title: '全部扩展', file: '02-all-extensions.md' },
  ],
}
