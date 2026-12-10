# @collected-works/web

Vue 3 + TypeScript + Vite 的**纯前端 SPA**：浏览器直接拉取 OSS（经 ESA/CDN）上的 `works/works.json` 与 `works/*.md`，用 `@collected-works/mdit-render/browser` 渲染。没有 API、没有登录、没有管理后台。

## 目录

- `index.html` — 入口，import map 由 `vite.config.ts` 注入到 `<!--works-importmap-->`。
- `src/main.ts` — 创建应用、主题恢复、挂载路由。
- `src/router.ts` — 路由：`/`、`/works`、`/works/:id`、`/md-demo`、404。
- `src/views/` — `HomeView`、`WorksView`、`WorkDetailView`、`MdDemoView`。
- `src/components/` — `HomePage`、`CatalogPage`、`DetailChrome`、`NotFound`、`SiteHeader`、`SiteFooter`、`FooterChannels`、`HeroMarquee`、`CoverArt`、`ProductCard`、`BrandMark`、`PlatformBadges`、`VWTabs`、`QuotePanel`、`VWTab`、`md/*`；组件级样式写在各 `.vue` 的 `<style>` 里，通用主题在 `src/assets/css/vibework.css`。
- `src/utils/works-client.ts` — 拉取与解析：`fetchWorksIndex`、`fetchWorkDetail`、`fetchWorkMarkdown`、`fetchWorkSource`。
- `src/stores/works.ts` — Pinia store：列表、当前作品、加载/错误状态（视图与组件直接取，不再层层传 props）。
- `src/utils/head.ts` — 轻量 `useHead`（title + description）。
- `src/utils/site.ts` — 站点配置：启动时 fetch `${base}/site.json`，注入 `useSiteConfig()`；失败回退到构建时内联的 `../site.json`。
- `src/utils/md-compiler/` — 浏览器端 md → Vue 组件编译（Worker + compiler-sfc + Rollup）。

## 数据

```
works/works.json       # 索引：items[].md 指向 md/<hash>.md
works/site.json        # 站点配置
works/md/<hash>.md     # 作品 md（内容寻址）
works/assets/*         # 图片等资源
```

md 的 `frontmatter` 存作品信息；正文里 `::::tabs` 包多个 `:::tab`，每个 tab 的原文会被 tabs 插件放进 `env.tabs`，标题取 `frontmatter.tabs` 对应下标。

读取流程：

```
GET <VITE_WORKS_BASE_URL>/works.json            → 列表
GET <VITE_WORKS_BASE_URL>/<items[].md>          → 详情（按 works.json 里的 md 路径）
  renderMarkdown(md) → env.frontmatter + env.tabs + html（概览）
  每个 tab 原文再 renderMarkdown() → tab html
```

浏览器端不引 shiki，代码块是纯文本。

## 开发

```bash
pnpm dev        # http://localhost:3100（按 .env 的 VITE_WORKS_BASE_URL）
pnpm dev:local  # 强制本地 works/
pnpm dev:local --worksDir ../works  # 指定本地数据目录
pnpm dev:remote # 强制远程数据
pnpm build      # → dist/
pnpm preview
pnpm lint
pnpm typecheck
```

开发服务器内置数据中间件：配了绝对 `VITE_WORKS_BASE_URL` 时会把 `/site.json`、`/works.json`、`/*.md` 转发到远端（避免本地跨域）；不配则直接读仓库根的 `works/`。前端路由（如 `/works/:id`）不会被拦截。

## 环境变量

见 `.env.example`：

```bash
VITE_WORKS_BASE_URL=https://works.example.com   # OSS 经 ESA/CDN 的域名；留空=同源
```

CLI 用的 `NUXT_S3_*` 也可以放在仓库根 `.env`（只有本地/CI 需要，不会进浏览器）；更推荐 `works config set`。

## 备注

- SPA 部署到静态托管时，需要把未匹配路径回退到 `index.html`，否则刷新 `/works/<id>` 会 404。
- `/md-demo` 是浏览器端 markdown → Vue 组件的验证页，依赖 import map 与 `public/remote/` 下的远程模块产物（`predev`/`prebuild` 自动生成）。
- 旧的 Nuxt / SSR / API / GitHub OAuth / 管理页已移除，历史在 git 记录里。
