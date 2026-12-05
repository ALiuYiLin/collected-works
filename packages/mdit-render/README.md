# @collected-works/mdit-render

markdown-it 渲染器：把 markdown 渲染成结构化 blocks，支持 `:::: tabs` / `::: tab 标题` 容器；
`./node` 入口内置 shiki 代码高亮（双主题，纯 CSS 切换）。

## 为什么不是「渲染成一段 HTML」

上游主题靠 VitePress 的 Vue 编译器把 markdown 里的 `<VWTabs>` 标签变成组件；Nuxt 运行时没有这层编译。
这里在 **token 级**把 tabs 容器拆成结构化数据，由调用方的 Vue 组件决定交互，渲染结果里同时保留：

- 普通段落 → `{ type: 'markdown', html }`
- tabs 容器 → `{ type: 'tabs', items: [{ title, html }] }`

## 入口

| 入口 | 内容 | 用途 |
| --- | --- | --- |
| `@collected-works/mdit-render` | core：markdown-it + tabs 容器，**无高亮** | 同构、可跑在 node / 浏览器 |
| `@collected-works/mdit-render/node` | core + shiki 高亮 | 服务端（SSR / 接口），`renderMarkdown` 默认带高亮 |
| `@collected-works/mdit-render/browser` | core（与浏览器同一份实现） | 客户端预览 / 本地渲染，不引 shiki |

## 用法

```ts
// 服务端：带高亮的默认入口
import { renderMarkdown } from '@collected-works/mdit-render/node'

const blocks = renderMarkdown(`
:::: tabs
::: tab 概览
支持 **粗体**、表格与代码块：

\`\`\`ts
const answer: number = 42
\`\`\`
:::
::::
`)

// 需要自定义时
import { createServerRenderer, createMarkdownRenderer } from '@collected-works/mdit-render/node'

createServerRenderer({ tabs: true })                       // 带高亮，可覆盖选项
createMarkdownRenderer({ highlight: undefined })           // 纯 markdown，无高亮（core API）
```

```ts
blocks
// [{ type: 'tabs', items: [
//   { title: '概览', html: '<p>支持 <strong>粗体</strong>…</p><pre class="shiki …">…</pre>' },
// ]}]
```

## 代码高亮（`./node`）

- **实现**：`shiki@4` 的 `createHighlighterCoreSync` + JavaScript 正则引擎（不走 WASM，无需 async 初始化）。
- **双主题**：`themes: { light: 'github-light', dark: 'github-dark' }`、`defaultColor: false`，
  输出只带 `--shiki-light` / `--shiki-dark` CSS 变量，深浅色切换**不需要重新渲染**：
  ```css
  .vw-prose .shiki span { color: var(--shiki-light); }
  html.dark .vw-prose .shiki span { color: var(--shiki-dark); }
  ```
- **内置语言**：`typescript` `tsx` `jsx` `javascript` `json` `css` `html` `vue` `bash` `markdown` `diff` `yaml`。
- **别名**：`ts/mts/cts → typescript`、`js/mjs/cjs → javascript`、`sh/shell/zsh/console → bash`、
  `md → markdown`、`yml → yaml`、`htm → html`、`jsonc/json5 → json`、`patch → diff`。
- **回退**：没有语言标注、语言未加载、或高亮抛错时返回空字符串，markdown-it 会退回默认转义
  —— 代码块一定渲染得出来，只是没颜色。

替换主题：`createServerRenderer({ highlight: createShikiHighlighter({ light: 'vitesse-light', dark: 'vitesse-dark' }) })`
（需要把对应主题模块加进 highlighter 的 `themes` 列表）。

### 冷启动与开销

首次渲染要初始化 highlighter（同步，约 200–250ms，含各语言语法的首次编译）；之后稳态约 1–3ms（本机实测）。
生产环境建议在启动后预热一次（随便渲染一段带代码的 markdown），或接受第一个请求的延迟。

## 选项

| 选项 | 默认 | 说明 |
| --- | --- | --- |
| `tabs` | `true` | 是否识别 `:::: tabs` 容器 |
| `html` | `true` | 允许源码内联 HTML（透传 markdown-it） |
| `linkify` | `true` | 自动识别裸链接 |
| `highlight` | 无（core）/ shiki（node） | `(code, lang) => string \| null`，返回 html 直接使用，返回空则回退转义 |

## 开发

```bash
pnpm -C packages/mdit-render typecheck
```

包以 **TS 源码直出**（`exports` 指向 `src/*.ts`），由消费方（Nuxt/Nitro）编译。
web 侧的 `nuxt.config.ts` 已配置 `nitro.externals.inline`，避免生产构建把它当成外部依赖。

TODO：包内加 vitest（tabs 嵌套、tab 内表格/代码、高亮语言与别名、未知语言回退、空输入）。
