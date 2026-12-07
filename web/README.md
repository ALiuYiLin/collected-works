# @collected-works/web

`collected-works` 的 **Nuxt 4** 子包（Vue 3 + TypeScript，Nitro 输出 SSR）。

视觉、主题与布局复刻自 [`@sugarat/vitepress-theme-vibework`](https://github.com/ATQQ/vibe-works/tree/main/packages/theme)：
`app/assets/css/vibework.css` 直接沿用其 `styles/index.css`（含配色 token、深浅色、排版、卡片与详情布局），
组件按 Vue 3 写法移植到 Nuxt；原组件依赖的 **Naive UI**（Button / Tag / Input / Tabs / Empty）没有引入，
改为 `vibework.css` 末尾的等价纯 CSS 控件（`.vw-btn` / `.vw-tag` / `.vw-input` / `.vw-tabs-bar` / `.vw-empty`），保持 SSR 无客户端样式闪入。

## 目录

- `app/layouts/default.vue` — `.vw-app` 外壳：跳转链接 + `SiteHeader` + `<main id="main">` + `SiteFooter`
- `app/components/` — 站点外壳：`SiteHeader`、`SiteFooter`、`FooterChannels`、`HeroMarquee`；页面级：`HomePage`、`CatalogPage`、`DetailChrome`、`NotFound`；内容组件：`CoverArt`、`ProductCard`、`BrandMark`、`PlatformBadges`、`VWTabs`；
  `BrandMark`、`CoverArt`、`ProductCard`、`PlatformBadges`、`VWTabs` 为本地组件，
  各自把组件级样式放在同文件的 `<style>` 里；通用主题样式仍在 `vibework.css`
- `app/utils/` — `theme-mode`（深浅色切换 + 首屏恢复脚本）、`channels`（渠道图标解析）、
  `site`（站点文案与导航/页脚配置）、`marquee-order`（滚动墙随机排序 + 启动脚本）
- `app/assets/css/vibework.css` — 主题样式（唯一全局样式表）
- `server/api/works.get.ts`、`server/api/works/[id].get.ts` — 接口
- `server/works/items/<id>.md` — 一个作品一个 md：frontmatter 存作品信息，正文存概览 + `::::tabs`
- `server/works/index.json` — 总表（由 `pnpm works:index` 从 frontmatter 汇总，列表页用）
- `server/works/index.ts` — 汇总全部作品
- `scripts/build-works-index.mjs` — 扫描 `items/*.md` 的 frontmatter，生成 `server/works/index.json`
- `server/utils/works.ts` — 读取 + 渲染 + 组装接口返回
- `shared/types/work.ts` — `Work` / `WorkDetail`（`tabs` 是 markdown 源）/ `WorkDetailPayload`（tab 渲染成 html 后）/ `WorksResponse`
- 渲染逻辑在同仓库的 [`packages/mdit-render`](../packages/mdit-render) 子包，web 里只 import `renderMarkdown`（`./node` 入口，自带 shiki 高亮）
- `public/platforms/*.svg`、`public/channels/*.svg` — 平台与渠道图标（来自主题包 assets）

## 详情正文：多个 tab，多段 markdown

渲染包 [`@collected-works/mdit-render`](../packages/mdit-render) 只做一件事：**一段 markdown → 一段 html**。
它不认识 tabs，也不产出 blocks。结构由调用方组织：

```
server/works/
├─ index.json                    # 总表（由 items/*.md 的 frontmatter 汇总）
└─ items/
   ├─ lantern-type.md            # frontmatter + 概览 + ::::tabs
   ├─ quiet-interface.md
   └─ markdown-playground.md     # 覆盖全部扩展语法

lantern-type.md 的形状：
  ---
  title: Lantern Type
  …
  tabs: [概览, 使用, 场景]        # 标题按下标与正文里的 :::tab 对齐
  ---
  概览正文
  ::::tabs
  :::tab
  ## 使用
  :::
  :::tab
  ## 场景
  :::
  ::::
        │  pnpm works:index（dev/build/typecheck 前自动跑）
        │  → server/works/index.json
        │  GET /api/works/:id
        │  renderMarkdown(md) → env.frontmatter（作品字段）+ env.tabs（各 tab 原文）+ html（概览）
        │  每个 tab 原文再 renderMarkdown() 成 html（shiki 高亮在内）
        ▼
  { tabs: [{ title: '概览', html: '<p>…</p>' }, …] }
        ▼
app/pages/WorkDetail.vue
  <VWTabs :tabs="tabs" />   ← 按钮 + 面板，键盘左右切，ARIA tablist
  面板内容 = v-html="tab.html"，非激活面板带 hidden 属性（内容仍在 DOM 里）
```

要点：

- 要几个 tab，就在数据里写几段 markdown；包的 API 是 `renderMarkdown(md) → { html, frontmatter, headings, links, images }`，接口层只取 `.html`，其余信息留给以后用。
- 渲染只在服务端发生（API 里），客户端不会带上 markdown-it 与 shiki，首屏 HTML 就是渲染好的。
- `VWTabs` 只负责交互（`role="tablist"` / `aria-selected` / `hidden`），与 markdown 无关，换内容不用改组件。
- tab 的标题写在 md 的 `frontmatter.tabs` 里，正文写在 `::::tabs / :::tab` 中，一个作品只有一个 md。

markdown 能力（渲染包默认开启的 VitePress 对齐扩展）：

- 标题自动 `id` + `#` 锚点、`## 标题 {#custom}` 自定义锚点、`[[TOC]]` 目录
- `::: tip / info / warning / danger / details` 容器，`> [!NOTE]` 等 GitHub 警报
- emoji 短码、外链自动 `target="_blank"`、图片 `loading="lazy"`
- 代码块：shiki 高亮、`ts{2,4-6}` 行高亮、`:line-numbers` 行号、`// [!code focus|++|--|error|warning]` 记号
- 表格、删除线、引用、内联 HTML（`html: true`，`linkify: true`）

样式在 `app/assets/css/vibework.css` 末尾的「Markdown 扩展」段落（容器 / 警报 / TOC / 锚点 / 代码记号）。

## 浏览器端编译 + import map

`/md-demo`（页面文件 `MdDemo.vue`）验证了「浏览器把 md 编译成 Vue 组件」：

```
md → build-sfc（mdit-render/browser 拿 sfcBlocks）
   → Worker：@vue/compiler-sfc（compileScript / compileTemplate / compileStyle）
   → bundle：@rollup/browser，虚拟入口 + external（vue / 远程模块），产物仍为 ESM
   → blob ESM import（import map 解析 vue / 远程模块）
   → 独立岛屿：用组件同一 Vue 实例 createApp
```

- **import map**：`web/remote.config.json` 是唯一配置源，`shared/remote-manifest.ts` 生成 import map，`server/plugins/importmap.ts` 在 `<head>` 最前面注入。
- **Rollup**：在 Worker 里跑，输入 `virtual:md-component`，`external` 取 `vue` + 远程模块清单；未知 import 直接构建失败（跨行 import 也能拦住），并额外导出 `__cwVue`。`@rollup/browser` 产物约 449 KB JS + 600 KB wasm，单次编译约 50 ms。
- **远程模块**：`web/scripts/prepare-remote-assets.mjs` 把 `packages/mdit-remote/dist/index.js` 和 `vue.runtime.esm-browser.prod.js` 复制到 `public/remote/<name>@<version>.js`（已 gitignore）；换成 CDN 只需改 `remote.config.json` 的 `url`。
- **岛屿**：`MdContent.client.vue` 用编译产物自带的 `__cwVue` 命名空间 `createApp`，保证 ref/render 与组件同一 Vue 实例；与页面 app 的实例互不影响。
- **组件与样式**：5 个内容组件在 `app/components`，组件级样式随 `.vue` 走；`vibework.css` 只保留全局主题与共用样式。md 岛屿用 `@collected-works/mdit-remote` 里的同名组件，远程包在 import 时注入一份自包含样式。
- **允许的 import**：`vue` + `remote.config.json` 里列出的 specifier；其它一律编译失败（Rollup 报「不允许的 import：xxx」）。项目内组件（`CoverArt` / `ProductCard` / `BrandMark` / `PlatformBadges` / `VWTabs`）已经迁进 `@collected-works/mdit-remote`，md 里直接 `import` 即可。
- `:::md … :::` 是透明容器，便于把一段内容整体当 markdown 处理。

## 数据流

```
数据源（md 为唯一事实源）
├─ 本地：server/works/items/<id>.md + server/works/index.json
└─ S3（私有 bucket）：works/items/<id>.md + works/index.json
        │  每个作品一个 md：frontmatter = 作品信息，正文 = 概览 + ::::tabs
        │  （配齐 NUXT_S3_* 就走 S3，否则回退本地）
        ├─ GET /api/works             → { total, items }（读 index.json）
        ├─ GET /api/works/:id         → 列表字段 + tabs: [{ title, html }]
        └─ GET /api/works/:id/source  → { overview, tabs: [{ title, content }] }（编辑用）
                │
app/pages/*  ── useFetch() ──► SSR 首屏直接带数据（HTML 里就有卡片与正文）
```

- 首页只挑 `featured != null` 的作品进「精选」，按 `featured` 升序；滚动墙用全部 `catalog === 'work'`。
- 目录页的三重过滤（关键词 / 分类 / 标签）在客户端对已取到的列表计算，不额外请求。
- 详情页 `useFetch('/api/works/:id')`，取不到时 `createError(404)`。
- 当前**不做缓存**：每次请求直读数据源；后续要加缓存只动 `server/utils/works-source.ts`。

## 作品数据源（本地 / S3）

**md 是唯一数据源**：每个作品一个文件，frontmatter 存作品信息，正文存概览与 tabs。

```
works/index.json          # 总表：列表页字段（由 md 的 frontmatter 汇总）
works/items/<id>.md       # 单作品：frontmatter + 概览 + ::::tabs
```

```md
---
id: lantern-type
title: Lantern Type
summary: 一套为夜间阅读设计的可变字体……
category: 设计
order: 1
featured: 1
tabs: [概览, 使用, 场景]
---

概览正文（可选，单独成段）

::::tabs
:::tab
## 使用
……
:::
:::tab
## 场景
……
:::
::::
```

- 渲染时：`env.frontmatter` → 作品字段；`env.tabs` → 各 tab 的 **markdown 原文**；`html` → 概览。
- tab 标题取 `frontmatter.tabs`，与 `env.tabs` 按下标对齐（缺失用 `Tab n` 兜底）。
- 总表由脚本生成：`pnpm works:index`（扫描 `items/*.md` 的 frontmatter → `index.json`）。
- 保存作品时只读「被改的那个 md + index.json」做增量 upsert，不扫全量；全量重建用 `pnpm works:index`。
- 上传：`pnpm upload:works --apply`（先传 md，最后传 index.json）。
- 环境变量见 `.env.example`；S3 四项缺任意一项就回退本地文件。

## 接口

### `GET /api/works`

```json
{
  "total": 8,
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
  "tabs": [
    { "title": "概览", "html": "<p>…</p>" },
    { "title": "使用", "html": "<pre class=\"shiki …\">…</pre>" }
  ]
}
```

未知 id 返回 404。`tabs[].html` 已由服务端渲染完成（含 shiki 高亮），客户端直接插入即可。

### `GET /api/works/:id/source`

编辑页用：返回 `{ overview, tabs: [{ title, content }] }`，`content` 是每个 tab 的 markdown 原文。

### `POST /api/works`（管理员）

新增作品。请求体 `WorkSaveInput`：`overview` 是 tabs 之外的正文，`tabs[].content` 是每个 tab 的 markdown 原文，标题会写进 frontmatter 的 `tabs` 列表：

```json
{
  "id": "my-work",
  "title": "我的作品",
  "summary": "一句话简介",
  "category": "设计",
  "accent": "mint",
  "order": 10,
  "overview": "tabs 之外的正文",
  "tabs": [{ "title": "概览", "content": "# 标题\n\n正文" }]
}
```

成功返回 `{ work }`。`id` 已存在 → 409；缺字段 → 400。

### `PUT /api/works/:id`（管理员）

全量覆盖 frontmatter 与正文（id 不允许改）。body 同 `POST`（不需要 `id`）。

### `DELETE /api/works/:id`（管理员）

先从总表移除，再删除 `works/items/<id>.md`。

三个写接口：

- 未登录 → 401（`requireAdmin`）；
- 未配置 `NUXT_S3_*`（本地文件模式）→ 501；
- 只操作 OSS，不修改本地 `server/works/**`（本地编辑后仍需 `pnpm upload:works --apply` 同步）。

## 作品管理页

`/admin/works`（`routeRules` 里设为 `ssr: false`，纯客户端）：

- 左侧作品列表 + 新建；右侧表单编辑基础字段（id/标题/简介/分类/强调色/排序/精选/标签/平台/图标/封面/URL/日期/版本/语言/体积）。
- **概览 + Tab 编辑**：概览与每个 tab 各有 markdown 输入框，点「编译预览」用浏览器端编译（与 `/md-demo` 同一套 Worker + import map）在下方渲染；tab 只填标题与正文，标题写进 frontmatter。
- 保存 → `POST /api/works` 或 `PUT /api/works/:id`（写 `works/items/<id>.md` 并增量 upsert `index.json`）；删除 → `DELETE /api/works/:id`，都要求管理员登录。
- 首页「添加作品」按钮在登录后可点，直接进入该页。
- 注意：这里直接写 OSS；本地 `server/works/**` 不会变。若之后再跑 `pnpm works:index && pnpm upload:works --apply`，会以本地 md 为准覆盖 OSS。

## 管理端登录（GitHub OAuth）

- **入口**：连点头部 logo（`BrandMark`）7 次，出现「管理端登录」；点击跳 `/api/auth/github`。
- **只放行配置里的账号**：`NUXT_ADMIN_GITHUB_IDS`（逗号分隔的 GitHub 数字 ID），代码里不写死账号；未配置时登录接口返回 503，非白名单账号返回 403（错误信息里会带 login 与 ID）。
- **会话**：h3 `useSession` 签名 cookie（`cw_admin_session`，httpOnly / SameSite=Lax / 8 小时），`/api/auth/session` 给前端读登录态，`POST /api/auth/logout` 退出。
- **回调**：`GET /api/auth/github/callback`（state 校验 → code 换 token → `/user` 校验 id → 302 回首页）。
- **首页按钮**：「添加作品」，未登录时 `disabled`，登录后进入 `/admin/works`。

需要的环境变量（生产必须配置，否则登录接口返回 503）：

```bash
cp web/.env.example web/.env   # 先复制模板，再填值
```

```bash
NUXT_GITHUB_CLIENT_ID=xxx
NUXT_GITHUB_CLIENT_SECRET=xxx
NUXT_SESSION_PASSWORD=<32 位以上随机串>
```

GitHub OAuth App 的 Authorization callback URL 填 `<站点 origin>/api/auth/github/callback`，scope 用 `read:user`。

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
