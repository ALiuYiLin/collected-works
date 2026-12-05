# @collected-works/web

`collected-works` 的 **Nuxt 4** 子包（Vue 3 + TypeScript，Nitro 输出 SSR）。

视觉、主题与布局复刻自 [`@sugarat/vitepress-theme-vibework`](https://github.com/ATQQ/vibe-works/tree/main/packages/theme)：
`app/assets/css/vibework.css` 直接沿用其 `styles/index.css`（含配色 token、深浅色、排版、卡片与详情布局），
组件按 Vue 3 写法移植到 Nuxt；原组件依赖的 **Naive UI**（Button / Tag / Input / Tabs / Empty）没有引入，
改为 `vibework.css` 末尾的等价纯 CSS 控件（`.vw-btn` / `.vw-tag` / `.vw-input` / `.vw-tabs-bar` / `.vw-empty`），保持 SSR 无客户端样式闪入。

## 目录

- `app/layouts/default.vue` — `.vw-app` 外壳：跳转链接 + `SiteHeader` + `<main id="main">` + `SiteFooter`
- `app/components/` — `SiteHeader`、`SiteFooter`、`FooterChannels`、`BrandMark`、`HeroMarquee`、
  `ProductCard`、`CoverArt`、`PlatformBadges`、`VWTabs`
- `app/utils/` — `theme-mode`（深浅色切换 + 首屏恢复脚本）、`platforms` / `channels`（图标解析）、
  `site`（站点文案与导航/页脚配置）、`marquee-order`（滚动墙随机排序 + 启动脚本）
- `app/assets/css/vibework.css` — 主题样式（唯一全局样式表）
- `server/api/works.get.ts`、`server/api/works/[id].get.ts` — 接口
- `server/utils/works-data.ts` — 作品数据源（markdown 正文写在这里）
- `shared/types/work.ts` — `Work` / `WorkDetail` / `WorkBlock` / `WorksResponse`（`WorkBlock` 来自渲染包）
- 渲染逻辑在同仓库的 [`packages/mdit-render`](../packages/mdit-render) 子包，web 里只 import `renderMarkdown`（`./node` 入口，自带 shiki 高亮）
- `public/platforms/*.svg`、`public/channels/*.svg` — 平台与渠道图标（来自主题包 assets）

## 详情正文：markdown + tabs 怎么接的

上游主题的做法是：markdown-it 的 container 直接吐出 `<VWTabs>` / `<VWTab>` 标签，**由 VitePress 的 Vue 编译器**
把它们变成组件（这就是为什么 `tabs.ts` 只负责写标签）。Nuxt 运行时没有这层对「字符串 HTML」的模板编译，
所以不能照搬。这里的做法是**在 token 级拆开容器**，让 markdown 决定内容、Vue 决定交互：

渲染逻辑在独立包 [`@collected-works/mdit-render`](../packages/mdit-render) 里：

```
works-data.ts 里的 body（markdown 源，带 :::: tabs 容器）
        │  renderMarkdown()  ← @collected-works/mdit-render/node
        ├─ markdown-it 解析 → token 流
        ├─ 遇到 container_tabs_open：把嵌套的 container_tab 逐个取标题、取子 token
        │     └─ 每个 tab 的子 token 单独 renderer.render() → html
        └─ 其余 token → 一段普通 markdown html
        ▼
  blocks: [
    { type: 'markdown', html: '<p>…</p>' },
    { type: 'tabs', items: [{ title: '概览', html: '<p>…</p><ul>…</ul>' }, …] }
  ]
        ▼
app/pages/works/[id].vue
  markdown 块 → <div class="vw-prose" v-html="html">
  tabs 块     → <VWTabs :tabs="items">（按钮 + 面板，键盘左右切，ARIA tablist）
```

为什么这样分层：

- **渲染只在服务端发生**：markdown-it 只被 Nitro 打包，客户端不会多出 ~100 KB 的解析器；首屏 HTML 里就是渲染好的内容。
- **不引入运行时模板编译**：不需要 `@vue/compiler-dom` + `new Function`，也就没有 CSP 风险。
- **tabs 仍是真 Vue 组件**：`VWTabs` 用 `role="tablist"` / `role="tab"` / `aria-selected` / `hidden` 管理面板，
  非激活面板保留在 DOM 里（等同主题的 `display-directive="show"`），所以全文对 SEO 可见。
- **语法与主题一致**：内容作者仍然只写 markdown，不碰组件。

支持的写法（外层冒号比内层多一级，避免闭合冲突）：

```md
:::: tabs
::: tab 概览
**支持** 粗体、*斜体*、`行内代码`、[链接](https://example.com)

- 列表项
- 列表项
:::
::: tab 使用
| 场景 | 字号 |
| --- | --- |
| 正文 | 14 |

    @font-face { ... }   ← 四空格缩进即代码块
:::
::::
```

markdown-it 默认提供表格、围栏/缩进代码块、引用、列表、自动链接（`linkify: true`，`html: true` 允许内联 HTML）。

## 数据流

```
server/utils/works-data.ts
        │
        ├─ GET /api/works        → { total, items }（按 order 升序，去掉 body/blocks）
        └─ GET /api/works/:id    → WorkDetail = 列表字段 + body（md 源）+ blocks（渲染结果）
                │
app/pages/*  ── useFetch() ──► SSR 首屏直接带数据（HTML 里就有卡片与正文）
```

- 首页只挑 `featured != null` 的作品进「精选」，按 `featured` 升序；滚动墙用全部 `catalog === 'work'`。
- 目录页的三重过滤（关键词 / 分类 / 标签）在客户端对已取到的列表计算，不额外请求。
- 详情页 `useFetch('/api/works/:id')`，取不到时 `createError(404)`。

## 接口

### `GET /api/works`

```json
{
  "total": 7,
  "items": [
    {
      "id": "lantern-type",
      "url": "/works/lantern-type",
      "title": "Lantern Type",
      "summary": "一套为夜间阅读设计的可变字体，字重与光学尺寸联动。",
      "catalog": "work",
      "category": "设计",
      "recommend": true,
      "platforms": ["Web", "macOS"],
      "accent": "mint",
      "icon": "字",
      "tags": ["字体", "可变字体", "排版"],
      "featured": 1,
      "date": "2026-03-18",
      "order": 1
    }
  ]
}
```

### `GET /api/works/:id`

在列表字段上追加：

```json
{
  "version": "1.4.0",
  "updated": "2026-02-11",
  "lang": "中文 / Latin",
  "actions": [{ "label": "访问站点", "icon": "link", "href": "https://example.com" }],
  "body": ":::: tabs\n::: tab 概览\n…",
  "blocks": [
    { "type": "tabs", "items": [{ "title": "概览", "html": "<p>…</p>" }] }
  ]
}
```

未知 id 返回 404。`body` 是原始 markdown，`blocks` 是服务端渲染结果——客户端只需渲染后者。

## 命令

在仓库根：

```bash
pnpm dev        # http://localhost:3000
pnpm build      # → web/.output
pnpm start      # node .output/server/index.mjs
pnpm preview
pnpm generate
pnpm lint
pnpm typecheck
```

只在本子包：`pnpm -C web dev` / `pnpm --filter @collected-works/web dev`。
