# @collected-works/mdit-render

把 markdown 字符串渲染成 HTML。就这一件事：**string → html**，不认识任何自定义容器或页面结构。

`./node` 入口内置 shiki 代码高亮（双主题，纯 CSS 切换）；`./browser` 与 `./` 是无高亮的同构版本。

## 入口

| 入口 | 内容 | 用途 |
| --- | --- | --- |
| `@collected-works/mdit-render` | core：markdown-it，无高亮 | 同构、可跑在 node / 浏览器 |
| `@collected-works/mdit-render/node` | core + shiki 高亮 | 服务端（SSR / 接口），`renderMarkdown` 默认带高亮 |
| `@collected-works/mdit-render/browser` | core（同一份实现） | 客户端预览 / 本地渲染，不引 shiki |

## 用法

```ts
import { renderMarkdown } from '@collected-works/mdit-render/node'

const html = renderMarkdown('## 标题\n\n支持 **粗体** 与表格、代码块。')
// => '<h2>标题</h2>\n<p>支持 <strong>粗体</strong> 与表格、代码块。</p>'
```

需要自定义时：

```ts
import { createServerRenderer, createMarkdownRenderer } from '@collected-works/mdit-render/node'

createServerRenderer({ linkify: false })          // 带高亮，覆盖选项
createMarkdownRenderer({ highlight: undefined })  // 纯 markdown，无高亮（core API）
```

## 多 tab 这类结构怎么办

包只渲染单段 markdown。**要几个 tab，就准备几段 markdown，分别渲染**，结构由调用方组织：

```ts
// 数据层
const tabs = [
  { title: '概览', body: '…markdown…' },
  { title: '使用', body: '…markdown…' },
]

// 渲染
const payload = tabs.map((tab) => ({ title: tab.title, html: renderMarkdown(tab.body) }))
```

页面拿到 `[{ title, html }]` 后用自己的 tab 组件（web 里是 `VWTabs`）渲染即可。
包里既没有 `:::: tabs` 容器，也没有 blocks 概念——这样包可以独立复用，页面结构的变化不会传导进来。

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
- **回退**：没有语言标注、语言未加载或高亮抛错时返回空字符串，markdown-it 退回默认转义。

### 冷启动与开销

首次渲染要初始化 highlighter（同步，约 200–250ms，含各语言语法首次编译）；之后稳态约 1–3ms（本机实测）。
生产环境可以在启动时预热一次（渲染一段带代码的 markdown），或接受第一个请求的延迟。

## 选项

| 选项 | 默认 | 说明 |
| --- | --- | --- |
| `html` | `true` | 允许源码内联 HTML（透传 markdown-it） |
| `linkify` | `true` | 自动识别裸链接 |
| `highlight` | 无（core）/ shiki（node） | `(code, lang) => string \| null`，返回 html 直接使用，返回空则回退转义 |

## 开发

```bash
pnpm -C packages/mdit-render typecheck
```

包以 **TS 源码直出**（`exports` 指向 `src/*.ts`），由消费方（Nuxt/Nitro）编译。
web 侧的 `nuxt.config.ts` 已配置 `nitro.externals.inline`，避免生产构建把它当成外部依赖。

TODO：包内加 vitest（标题/表格/代码块/未知语言回退/空输入，以及带高亮的快照）。
