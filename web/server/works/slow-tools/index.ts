import type { WorkDetail } from '#shared/types/work'

export const work: WorkDetail = {
  title: 'Slow Tools',
  summary: '一组故意变慢的效率工具，讨论等待是否也是功能。',
  catalog: 'work',
  category: '写作',
  platforms: ['CLI'],
  accent: 'clay',
  icon: '慢',
  tags: ['工具设计', '随笔'],
  date: '2023-09-05',
  order: 6,
  id: 'slow-tools',
  url: '/works/slow-tools',
  tabs: [
    { title: '概览', file: '01-overview.md' },
    { title: '场景', file: '02-scenes.md' },
  ],
}
