import type { WorkDetail } from '#shared/types/work'

export const work: WorkDetail = {
  title: 'Signal Garden',
  summary: '用环境声音喂养的生成式花园，长期运行的装置作品。',
  catalog: 'work',
  category: '实验',
  platforms: ['Web'],
  accent: 'lilac',
  icon: '声',
  tags: ['Web Audio', '生成艺术', '装置'],
  date: '2024-03-20',
  order: 5,
  id: 'signal-garden',
  url: '/works/signal-garden',
  tabs: [
    { title: '概览', file: '01-overview.md' },
    { title: '场景', file: '02-scenes.md' },
  ],
}
