import type { WorkDetail } from '#shared/types/work'

/**
 * 作品数据源。目前写在内存里，接数据库时替换这个文件即可。
 *
 * `tabs` 里每个 tab 是一整段 markdown —— 要几个 tab 就写几段，
 * 由 server/api/works/[id].get.ts 逐段渲染成 html。
 */
export const works: WorkDetail[] = [
  {
    id: 'lantern-type',
    url: '/works/lantern-type',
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
      { label: '访问站点', icon: 'link', href: 'https://example.com/lantern-type' },
      { label: 'GitHub', icon: 'github', href: 'https://github.com/ATQQ/vibe-works' },
    ],
    tabs: [
      {
        title: '概览',
        body: `**Lantern Type** 把字重与光学尺寸做成两个联动轴：字号越大，笔画越细，暗底下的光晕越均匀。

- 正文档位对齐中文字体的 12 / 14 / 16 三档
- 光学尺寸轴负责小字加粗、大字减细
- 同时提供等宽数字，便于表格与代码`,
      },
      {
        title: '使用',
        body: `在 CSS 里直接按可变字体调用：

\`\`\`css{2-4}
@font-face {
  font-family: 'Lantern Type';
  src: url('/fonts/lantern.woff2') format('woff2-variations');
  font-weight: 200 800;
}
\`\`\`

正文默认用 14 档，标题自动切到 20 以上：

| 场景 | 字号 | 字重 |
| --- | --- | --- |
| 正文 | 14 | 420 |
| 小标题 | 18 | 560 |
| 大标题 | 32 | 680 |`,
      },
      {
        title: '场景',
        body: `夜间阅读、深色编辑器、投影演示。所有字形都做了 *hinting* 与 hint 关闭两组测试，小字号下优先保证字腔清晰。`,
      },
    ],
  },
  {
    id: 'tide-clock',
    url: '/works/tide-clock',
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
    actions: [{ label: '在线体验', icon: 'link', href: 'https://example.com/tide-clock' }],
    tabs: [
      {
        title: '概览',
        body: `潮位高度直接映射成画面里水面的起伏，涨落节奏跟着真实潮汐表走，没有表盘也没有数字。

> 目标：让人一眼看出「现在是在涨还是在退」。`,
      },
      {
        title: '使用',
        body: `打开即用，不需要任何配置；右上角可以切换城市，潮汐数据按小时缓存。

\`\`\`ts
import { fetchTides } from './tides'

const tides = await fetchTides(city, { hours: 24 })
renderWaterline(tides)
\`\`\`

- 离线时回退到最近一次缓存的曲线
- 支持把窗口缩到 240px 常驻桌面角落
- 深浅色跟随系统`,
      },
      {
        title: '场景',
        body: `写在桌面角落的「天气级」信息件：不需要盯着看，抬眼就能知道潮水的方向。`,
      },
    ],
  },
  {
    id: 'quiet-interface',
    url: '/works/quiet-interface',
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
    actions: [{ label: '阅读全文', icon: 'doc', href: 'https://example.com/quiet-interface' }],
    tabs: [
      {
        title: '概览',
        body: `把「提示」和「反馈」分开：提示可以省，反馈不能少。文中给了三个改版前后的对照：

1. 表单校验：错误提示从顶部横幅改成字段内联
2. 批量操作：去掉二次确认，改为可撤销
3. 加载状态：用骨架屏代替转圈

::: tip 判断标准
用户视线是否已经停在反馈出现的位置——停了就是反馈，没停就只是提示。
:::

> [!NOTE]
> 这三个例子都可以直接套到现有产品上，不需要改交互框架。`,
      },
      {
        title: '使用',
        body: `文中所有例子都可以直接套到现有产品上，判断标准只有一条：**用户视线是否已经停在反馈出现的位置**。`,
      },
      {
        title: '场景',
        body: `适合表单密集、操作可逆的后台产品；不适合不可逆的破坏性操作。`,
      },
    ],
  },
  {
    id: 'paper-atlas',
    url: '/works/paper-atlas',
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
    tabs: [
      {
        title: '概览',
        body: `输入一座城市，导出一张 A4 折纸地图：折痕即兴趣点连线，摊开是一张海报，折起来是一册小书。`,
      },
      {
        title: '使用',
        body: `选择城市 → 勾选图层 → 导出 PDF，按折痕线打印即可，建议 120g 以上纸张。`,
      },
    ],
  },
  {
    id: 'signal-garden',
    url: '/works/signal-garden',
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
    tabs: [
      {
        title: '概览',
        body: `麦克风采集的环境声被转成养分，声音越丰富，画面里的植物长得越快；安静时植物进入休眠。`,
      },
      {
        title: '场景',
        body: `美术馆的角落、书店的收银台旁——任何本来就有环境声、又不希望再增加声音的地方。`,
      },
    ],
  },
  {
    id: 'slow-tools',
    url: '/works/slow-tools',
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
    tabs: [
      {
        title: '概览',
        body: `六个命令行小工具：慢速重命名、延时提醒、强制思考十秒再确认的删除。

- \`slow-rm\`：删除前强制等待 10 秒并显示影响范围
- \`slow-mv\`：批量移动时逐条确认
- \`slow-send\`：邮件延迟 60 秒进入发件箱`,
      },
      {
        title: '场景',
        body: `适合那些「快」并不带来收益、只带来悔意的操作。`,
      },
    ],
  },
  {
    id: 'shift-calendar',
    url: '/works/shift-calendar',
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
    tabs: [
      {
        title: '概览',
        body: `把「谁上什么班」变成一张可以拖拽的日历，冲突会被直接标出来，导出为图片发到群里。`,
      },
      {
        title: '使用',
        body: `管理员建班次 → 成员认领 → 冲突项标红 → 一键导出本周排班图。`,
      },
    ],
  },
]
