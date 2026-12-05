import type { WorkDetail } from '#shared/types/work'

/**
 * 作品数据源。目前写在内存里，接数据库时替换这个文件即可。
 *
 * 每个 tab 是一整段 markdown，由 server/api/works/[id].get.ts 逐段渲染成 html。
 * 这里的示例作品「Markdown Playground」的第二个 tab 覆盖了渲染器支持的全部扩展语法。
 */
export const works: WorkDetail[] = [
  {
    id: 'markdown-playground',
    url: '/works/markdown-playground',
    title: 'Markdown Playground',
    summary: '一份用来验证 markdown 渲染链路的示例作品。',
    catalog: 'work',
    category: '实验',
    recommend: true,
    platforms: ['Web'],
    accent: 'lilac',
    icon: '文',
    tags: ['markdown', 'shiki', '渲染'],
    featured: 1,
    date: '2026-12-05',
    order: 1,
    version: '1.0.0',
    updated: '2026-12-05',
    lang: '中文 / English',
    actions: [
      { label: '查看接口', icon: 'link', href: '/api/works/markdown-playground' },
      { label: 'GitHub', icon: 'github', href: 'https://github.com/ATQQ/vibe-works' },
    ],
    tabs: [
      {
        title: '概览',
        body: `这个作品没有真实的内容，它的作用是把 \`@collected-works/mdit-render\` 的能力跑一遍。

- **概览**：说明与目录
- **全部扩展**：一个 tab 覆盖所有 markdown 扩展语法

数据来自 \`GET /api/works/markdown-playground\`，每个 tab 是一段独立 markdown，服务端渲染完成后交给 \`VWTabs\`。`,
      },
      {
        title: '全部扩展',
        body: `[[TOC]]

## 标题与锚点

正文里的内部链接：[跳到自定义锚点](#custom-anchor)。

### 自定义锚点 {#custom-anchor}

这一节的 id 是 \`custom-anchor\`，由 \`{#custom-anchor}\` 指定；拖动悬停标题可以看到 \`#\` 锚点。

## 文本

普通文本、**加粗**、*斜体*、~~删除线~~、\`行内代码\`。

[外部链接](https://example.com)（新窗口打开）与 [站内链接](/works)。

Emoji 短码：:tada: :rocket: :sparkles:

## 表格

| 能力 | 写法 | 输出 |
| --- | --- | --- |
| 行高亮 | \`ts{2}\` | \`.line.highlighted\` |
| 行号 | \`ts :line-numbers\` | \`.line-number\` |

## 容器

::: tip 提示
这是 \`tip\` 容器，标题可以自定义。
:::

::: info 说明
这是 \`info\` 容器。
:::

::: warning 注意
这是 \`warning\` 容器。
:::

::: danger 危险
这是 \`danger\` 容器。
:::

::: details 展开看细节
\`details\` 容器默认折叠。
:::

## 警报

> [!NOTE]
> GitHub 警报：NOTE。

> [!TIP]
> GitHub 警报：TIP。

> [!IMPORTANT]
> GitHub 警报：IMPORTANT。

> [!WARNING]
> GitHub 警报：WARNING。

> [!CAUTION]
> GitHub 警报：CAUTION。

## 代码

第 2 行高亮：

\`\`\`ts{2}
const first = 'not highlighted'
const second = 'highlighted line'
\`\`\`

带行号：

\`\`\`ts :line-numbers
export function sum(a: number, b: number) {
  return a + b
}
\`\`\`

记号（focus / diff / error / warning）：

\`\`\`ts
const keep = 1 // [!code focus]
const added = 2 // [!code ++]
const removed = 3 // [!code --]
const bad = 4 // [!code error]
const warn = 5 // [!code warning]
\`\`\`

无语言代码块（回退为纯文本）：

\`\`\`
plain text, no language
\`\`\`

## 图片与属性

图片带 \`{.vw-demo-img}\`，由 \`markdown-it-attrs\` 解析并生成 class：

![站点图标](/favicon.svg){.vw-demo-img}`,
      },
    ],
  },
]
