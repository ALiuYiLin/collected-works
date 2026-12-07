# @collected-works/mdit-render

把 markdown 字符串渲染成 HTML。**只做 string → html**，不认识任何页面结构（要多个 tab 就传多段 markdown）。

默认带一组与 VitePress 对齐的扩展；`./node` 入口再叠加 shiki 代码高亮与代码记号。

## 入口

| 入口 | 内容 | 用途 |
| --- | --- | --- |
| `@collected-works/mdit-render` | core + 扩展预设，无高亮 | 同构、可跑在 node / 浏览器 |
| `@collected-works/mdit-render/node` | core + 扩展预设 + shiki | 服务端（SSR / 接口），`renderMarkdown` 默认带高亮 |
| `@collected-works/mdit-render/browser` | 与 core 同一份实现 | 客户端预览 / 本地渲染，不引 shiki |

## 用法

```ts
import { renderMarkdown } from '@collected-works/mdit-render/node'

const { html, frontmatter, headings, links, images } = renderMarkdown(`---
title: 示例
tags: [a, b]
---

## 标题 {#custom}

正文里的 [外链](https://example.com)。

![封面](/cover.png)
`)

// html: '<h2 id="custom" …>…</h2>…'
// frontmatter: { title: '示例', tags: ['a', 'b'] }
// headings: [{ level: 2, id: 'custom', text: '标题' }]
// links: [{ href: 'https://example.com', text: '外链', external: true }]
// images: [{ src: '/cover.png', alt: '封面' }]
```

需要自定义：

```ts
import { createServerRenderer, createMarkdownRenderer } from '@collected-works/mdit-render/node'

createServerRenderer({ preset: 'basic' })          // 关掉扩展，只要基础 markdown + 高亮
createMarkdownRenderer({ plugins: [myPlugin] })    // 追加自己的 markdown-it 插件
```

## 扩展预设（默认开启）

| 能力 | 写法 | 说明 |
| --- | --- | --- |
| frontmatter | `---\ntitle: x\n---` | 从正文剥离，原文存 `env.frontmatter` |
| 标题锚点 | `# 标题` / `## 标题 {#custom}` | 自动 `id` + `#` 链接；中文标题保留原字符 |
| 目录 | `[[TOC]]` | 按标题层级生成 `<nav class="vw-toc">` |
| 自定义容器 | `::: tip 标题` / `::: info` / `::: warning` / `::: danger` / `::: details` | 输出 `.custom-block.<type>`；`:::md … :::` 是透明容器，只把内容当 markdown 渲染 |
| Tabs 数据块 | `::::tabs` 内放多个 `:::tab … :::` | 不输出 html；原文进 `env.tabs`，渲染后的 html 进 `env.tabsHtml` |
| GitHub 警报 | `> [!NOTE]` / `[!TIP]` / `[!IMPORTANT]` / `[!WARNING]` / `[!CAUTION]` | 输出 `.markdown-alert-*` |
| Emoji | `:tada:` | markdown-it-emoji 全量短码 |
| 外部链接 | `[x](https://…)` | 自动 `target="_blank"` + `rel="noopener noreferrer"` |
| 图片懒加载 | `![alt](./a.png)` | 自动 `loading="lazy" decoding="async"` |
| 代码块语言 | ```` ```ts ```` | 交给 `highlight(code, lang, meta)` |
| Vue 组件标签 | `<Counter :count="2" />`、`<Callout>`…`</Callout>` | 由 `@mdit-vue/plugin-component` 保留为 HTML（组件内空行分隔的内容会按 markdown 渲染）；不做 Vue 编译 |
| SFC 块 | `<script setup>` / `<style scoped>` / 自定义块 | 由 `@mdit-vue/plugin-sfc` 提取进 `env.sfcBlocks` 并从 HTML 移除 |
| 行高亮 | ```` ```ts{2,4-6} ```` | shiki `transformerMetaHighlight` |
| 行号 | ```` ```ts :line-numbers ``  / `:line-numbers=3` | shiki `transformerRenderLineNumber` |
| 记号 | `// [!code focus]` / `++` / `--` / `error` / `warning` | 焦点、diff、错误/警告级别 |

`preset: 'basic'` 可只保留 markdown-it 默认能力（表格、删除线等），扩展全部关闭。

## 代码高亮（`./node`）

- **实现**：`shiki@4` 的 `createHighlighterCoreSync` + JavaScript 正则引擎（不走 WASM，无需 async 初始化），模块级单例。
- **双主题**：`themes: { light: 'github-light', dark: 'github-dark' }`、`defaultColor: false`，
  输出只带 `--shiki-light` / `--shiki-dark` CSS 变量，深浅色切换**不需要重新渲染**：
  ```css
  .vw-prose .shiki span { color: var(--shiki-light); }
  html.dark .vw-prose .shiki span { color: var(--shiki-dark); }
  ```
- **内置语言**：`typescript` `tsx` `jsx` `javascript` `json` `css` `html` `vue` `bash` `markdown` `diff` `yaml`。
- **别名**：`ts/mts/cts → typescript`、`js/mjs/cjs → javascript`、`sh/shell/zsh/console → bash`、
  `md → markdown`、`yml → yaml`、`htm → html`、`jsonc/json5 → json`、`patch → diff`。
- **回退**：没有语言标注、语言未加载或高亮抛错时，输出 `<pre><code class="language-xx">`，
  语言带 meta（`ts{1}`）也不会把 `{1}` 写进 class。

### 冷启动与开销

首次渲染要初始化 highlighter（同步，约 200–250ms，含各语言语法首次编译）；之后稳态约 1–3ms（本机实测）。

## 返回结构

`render()` 返回 `RenderResult`：html 加上从 markdown 里提取到的信息（只取 html 会丢东西，所以一并返回）：

```ts
export interface RenderResult {
  html: string
  frontmatter?: Record<string, unknown>   // YAML 解析后的对象
  frontmatterRaw?: string                 // 原文
  headings: MarkdownHeading[]             // { level, id, text }
  links: MarkdownLink[]                   // { href, text, external }
  images: MarkdownImage[]                 // { src, alt, title? }
  env: MarkdownEnv                        // 原始 env，自定义插件可以往里写
}

export interface RenderOptions {
  html?: boolean          // 默认 true
  linkify?: boolean       // 默认 true
  highlight?: HighlightCode
  preset?: 'basic' | 'vitepress'  // 默认 vitepress
  plugins?: Array<(md: MarkdownIt) => void>
}

export type HighlightCode = (code: string, lang: string, meta?: string) => string | null | undefined

export interface MarkdownRenderer {
  render(source: string | undefined | null): RenderResult
}
```

### 哪些信息会被收集

| 插件 | 收集内容 | 返回字段 |
| --- | --- | --- |
| `frontmatterPlugin` | `---` 之间的 YAML，解析成对象（解析失败只保留原文） | `frontmatter` / `frontmatterRaw` |
| `anchorsPlugin` + `tocPlugin` | 所有带 id 的标题（含 `{#custom}` 指定的 id），按文档顺序 | `headings` |
| `metadataPlugin` | 正文里的链接（跳过自动锚点 `#…`）与图片 | `links` / `images` |
| `containersPlugin` / `alertsPlugin` / `emojiPlugin` / `linksPlugin` / `imagesPlugin` | 只影响 html 输出，无额外元信息 | — |
| `highlight`（`./node`） | 只影响 html 输出（行高亮/行号等），无额外元信息 | — |

需要更多信息时，用 `plugins` 注册自己的 core rule 往 `env` 里写，返回值里的 `env` 就是同一个对象。

### 为「在 markdown 里写 Vue」做的准备

目前只是把原料准备好，**没有**接 Vue 编译：

```ts
const { html, sfcBlocks } = renderMarkdown(`---
title: 组件示例
---

<Counter :count="2" />

<script setup>
const count = 2
</script>
`)

// html 里是 <Counter :count="2" />（script 已被移除）
// sfcBlocks = {
//   template: { content: '<template>…</template>', contentStripped: '<Counter … />' },
//   scriptSetup: { content: '<script setup>…</script>', contentStripped: '…' },
//   scripts: […], styles: [], customBlocks: [],
// }
```

后续要编译时，把 `sfcBlocks.template.contentStripped` + scripts + styles 拼成 `.vue` 交给 Vite 的 Vue 插件即可。
自定义块（如 `<i18n>`）通过 `createServerRenderer({ sfc: { customBlocks: ['i18n'] } })` 开启提取。

## 已知差异（对比 VitePress）

- 未实现：`<<<` 代码片段导入、`<!--@include: -->`、`::: code-group`、数学公式、Vue 组件/插值/`<script setup>`（后者需要构建期编译）。
- 行号用 shiki 的独立 token 实现（复制时会带上行号），VitePress 用 CSS counter。
- 锚点符号固定为 `#`，VitePress 可按 `markdown.anchor` 配置。

## 开发

```bash
pnpm -C packages/mdit-render typecheck
```

包以 **TS 源码直出**（`exports` 指向 `src/*.ts`），由消费方（Nuxt/Nitro）编译。
web 侧的 `nuxt.config.ts` 已配置 `nitro.externals.inline`，避免生产构建把它当成外部依赖。

TODO：包内加 vitest（上表每行一个用例 + 未知语言回退 + 空输入）。
