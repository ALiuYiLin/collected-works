# @collected-works/web

Nuxt 4 **纯前端 SPA**（`ssr: false`）：页面在浏览器里从 OSS（经 ESA/CDN）拉取 `works/index.json` 与 `works/items/*.md`，用 `@collected-works/mdit-render/browser` 渲染。没有 API、没有登录、没有管理后台。

## 目录

- `app/pages/` — `Home.vue`、`Works.vue`、`WorkDetail.vue`、`MdDemo.vue`；URL 由 `nuxt.config.ts` 的 `pages:extend` 显式映射（`/`、`/works`、`/works/:id`、`/md-demo`）。
- `app/components/` — `HomePage`、`CatalogPage`、`DetailChrome`、`NotFound`、`SiteHeader`、`SiteFooter`、`FooterChannels`、`HeroMarquee`、`CoverArt`、`ProductCard`、`BrandMark`、`PlatformBadges`、`VWTabs`、`QuotePanel`、`VWTab`；组件级样式写在各 `.vue` 的 `<style>` 里，通用主题在 `assets/css/vibework.css`。
- `app/utils/works-client.ts` — 拉取与解析：`fetchWorksIndex`、`fetchWorkDetail`、`fetchWorkMarkdown`、`fetchWorkSource`。
- `app/composables/useWorks.ts` — `useWorksList()` / `useWorkDetail(id)`。
- `server/plugins/importmap.ts` — 生成页面时注入 import map（`vue`、`@collected-works/mdit-remote`）。

## 数据

```
works/index.json          # 总表：列表页字段
works/items/<id>.md       # 一个作品一个 md
```

md 的 `frontmatter` 存作品信息；正文里 `::::tabs` 包多个 `:::tab`，每个 tab 的原文会被 tabs 插件放进 `env.tabs`，标题取 `frontmatter.tabs` 对应下标。

读取流程：

```
GET <NUXT_PUBLIC_WORKS_BASE_URL>/works/index.json      → 列表
GET <NUXT_PUBLIC_WORKS_BASE_URL>/works/items/<id>.md   → 详情
  renderMarkdown(md) → env.frontmatter + env.tabs + html（概览）
  每个 tab 原文再 renderMarkdown() → tab html
```

浏览器端不引 shiki，代码块是纯文本。

## CLI

CLI 在 [`packages/cli`](../packages/cli)，本包不包含；在仓库根运行 `pnpm works ...`。

```bash
pnpm works list [--json]
pnpm works get <id>
pnpm works add --file draft.md [--id <id>]    # 或 --stdin
pnpm works set <id> --file draft.md
pnpm works rm <id> --force
pnpm works index                              # 扫描远端 items 重建 index.json
pnpm works pull [--out <dir>]                 # 下载到本地 works/
pnpm works publish [--from <dir>]             # 本地 works/ 全量上传
```

- 通用参数：`--dry-run`、`--json`。
- `add/set` 会校验：frontmatter 必填字段、`frontmatter.tabs` 数量与正文 `:::tab` 数量一致。
- 凭证：`web/.env` 的 `NUXT_S3_*`（私有 bucket），不要提交。

## 命令

```bash
pnpm dev        # 开发（SPA）
pnpm build      # Nitro 构建
pnpm generate   # 静态站点 → .output/public
pnpm lint
pnpm typecheck
```

## 环境变量

见 `.env.example`：

```bash
NUXT_PUBLIC_WORKS_BASE_URL=https://works.example.com   # OSS 经 ESA/CDN 的域名；留空=同源
NUXT_S3_ENDPOINT=https://s3.oss-cn-beijing.aliyuncs.com
NUXT_S3_REGION=cn-beijing
NUXT_S3_BUCKET=...
NUXT_S3_ACCESS_KEY_ID=...
NUXT_S3_SECRET_ACCESS_KEY=...
NUXT_S3_PREFIX=collected-works
```

## 备注

- SPA 部署到静态托管时，需要把未匹配路径回退到 `index.html`，否则刷新 `/works/<id>` 会 404。
- `/md-demo` 是浏览器端 markdown → Vue 组件的验证页，依赖 import map 与 `web/public/remote/` 下的远程模块产物（`predev`/`prebuild` 自动生成）。
- 旧的 SSR / API / GitHub OAuth / 管理页已移除，历史在 git 记录里。
