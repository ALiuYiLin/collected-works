import type { Work } from '#shared/types/work'

/**
 * 作品数据源。目前是内存里的示例数据，接数据库时把这个文件替换成真实查询即可。
 */
export const works: Work[] = [
  {
    id: 'lantern-type',
    title: 'Lantern Type',
    summary: '一套为夜间阅读设计的可变字体，字重与光学尺寸联动。',
    year: 2026,
    category: 'design',
    tags: ['字体', '可变字体', '排版'],
    url: 'https://example.com/lantern-type',
  },
  {
    id: 'tide-clock',
    title: 'Tide Clock',
    summary: '按当地潮汐表驱动的桌面时钟，用画面代替数字。',
    year: 2025,
    category: 'code',
    tags: ['TypeScript', 'Canvas', '数据可视化'],
  },
  {
    id: 'quiet-interface',
    title: 'Quiet Interface',
    summary: '一篇关于「减少提示、保留反馈」的界面设计笔记。',
    year: 2025,
    category: 'writing',
    tags: ['交互设计', '长文'],
    url: 'https://example.com/quiet-interface',
  },
  {
    id: 'paper-atlas',
    title: 'Paper Atlas',
    summary: '把公开地理数据折叠成可打印的折纸地图。',
    year: 2024,
    category: 'design',
    tags: ['信息设计', '印刷'],
  },
  {
    id: 'signal-garden',
    title: 'Signal Garden',
    summary: '用环境声音喂养的生成式花园，长期运行的装置作品。',
    year: 2024,
    category: 'code',
    tags: ['Web Audio', '生成艺术', '装置'],
    url: 'https://example.com/signal-garden',
  },
  {
    id: 'slow-tools',
    title: 'Slow Tools',
    summary: '一组故意变慢的效率工具，讨论等待是否也是功能。',
    year: 2023,
    category: 'writing',
    tags: ['工具设计', '随笔'],
  },
]
