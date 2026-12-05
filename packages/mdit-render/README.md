# @collected-works/mdit-render

markdown-it 渲染器：把 markdown 渲染成结构化 blocks，支持 `:::: tabs` / `::: tab 标题` 容器。

## 为什么不是「渲染成一段 HTML」

上游主题靠 VitePress 的 Vue 编译器把 markdown 里的 `<VWTabs>` 标签变成组件；Nuxt 运行时没有这层编译。
这里在 **token 级**把 tabs 容器拆成结构化数据，由调用方的 Vue 组件决定交互，渲染结果里同时保留：

- 普通段落 → `{ type: 'markdown', html }`
- tabs 容器 → `{ type: 'tabs', items: [{ title, html }] }`

## 入口

| 入口 | 用途 | 约束 |
| --- | --- | --- |
| `@collected-works/mdit-render` | 同构核心（默认入口） | 只依赖 markdown-it，可跑在 node / 浏览器 |
| `@collected-works/mdit-render/node` | 服务端（SSR / 接口） | 后续在此注入 shiki 高亮 |
| `@collected-works/mdit-render/browser` | 客户端（预览 / 本地渲染） | 与 core 同一份实现，保证 SSR/CSR 输出一致 |

## 用法

```ts
import { renderMarkdown, createMarkdownRenderer } from '@collected-works/mdit-render/node'

// 默认实例
const blocks = renderMarkdown(`
:::: tabs
::: tab 概览
支持 **粗体**、表格与代码块。
:::
::: tab 使用
| a | b |
| - | - |
| 1 | 2 |
:::
::::
`)

// 自定义（关掉 tabs / 注入高亮）
const renderer = createMarkdownRenderer({
  tabs: true,
  highlight: (code, lang) => `<pre class="shiki">…</pre>`,
})
```

```ts
blocks
// [
//   { type: 'tabs', items: [
//     { title: '概览', html: '<p>支持 <strong>粗体</strong>…</p>' },
//     { title: '使用', html: '<table>…</table>' },
//   ]},
// ]
```

## 选项

| 选项 | 默认 | 说明 |
| --- | --- | --- |
| `tabs` | `true` | 是否识别 `:::: tabs` 容器 |
| `html` | `true` | 允许源码内联 HTML（透传 markdown-it） |
| `linkify` | `true` | 自动识别裸链接 |
| `highlight` | 无 | `(code, lang) => string \| null`，返回 html 直接使用，返回空则回退转义 |

## 开发

```bash
pnpm -C packages/mdit-render typecheck
```

包以 **TS 源码直出**（`exports` 指向 `src/*.ts`），由消费方（Nuxt/Nitro）编译。
web 侧的 `nuxt.config.ts` 已配置 `nitro.externals.inline`，避免生产构建把它当成外部依赖。

TODO：包内加 vitest（tabs / 表格 / 代码块 / 空输入 / 嵌套容器快照）。
