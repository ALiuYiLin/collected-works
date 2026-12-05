# collected-works

pnpm workspace 单仓库：根目录管依赖与脚本，[`web/`](web) 是 Nuxt 4 子包。

```
collected-works/
├─ package.json          # 根：workspace 脚本（转发给 web）
├─ pnpm-workspace.yaml   # workspace 定义 + vite 版本 overrides + allowBuilds
├─ pnpm-lock.yaml
├─ node_modules/
├─ packages/mdit-render/  # workspace 子包：markdown → html（node 入口带 shiki 高亮）
└─ web/                  # 子包 @collected-works/web
   ├─ app/
   │  ├─ app.vue         # NuxtLayout + NuxtPage
   │  ├─ layouts/        # default.vue：.vw-app + 站点页眉/页脚
   │  ├─ pages/          # index.vue（首页）、works/index.vue（目录）、works/[id].vue（详情）
   │  ├─ components/     # 复刻主题的站点组件（SiteHeader/SiteFooter/HeroMarquee/ProductCard/VWTabs…）
   │  ├─ utils/          # 主题模式、平台/渠道图标解析、站点配置、marquee 排序
   │  └─ assets/css/     # vibework.css：主题样式（来自上游包）
   ├─ server/
   │  ├─ api/works.get.ts        # GET /api/works
   │  ├─ api/works/[id].get.ts   # GET /api/works/:id
   │  └─ utils/works-data.ts     # 作品数据源（每个 tab 一段 markdown）
   ├─ shared/types/work.ts       # 前后端共用类型
   └─ public/                    # favicon、platforms/*.svg、channels/*.svg
```

## 技术栈

| | 版本 |
|---|---|
| Nuxt | 4.5.2（Nitro 2.14 + Vite 8.1.4 + Vue 3.5） |
| TypeScript | 5.9 |
| markdown 渲染 | `@collected-works/mdit-render`（workspace 包：markdown-it + shiki + VitePress 对齐扩展） |
| 样式 | 复刻 `@sugarat/vitepress-theme-vibework` 的 CSS 与布局（原 Naive UI 控件改为等价纯 CSS） |
| ESLint | 10（`@nuxt/eslint`） |
| Node | 24.14.1 |

## 页面

| 路径 | 说明 | 数据 |
|---|---|---|
| `/` | 首页：hero + 两行滚动作品墙 + 特性条 + 精选 + 收尾 | `GET /api/works` |
| `/works` | 作品目录：关键词搜索 + 分类 + 标签三重过滤 | `GET /api/works` |
| `/works/:id` | 详情：图标、平台、版本/上线/语言、标签、右侧操作、正文（每个 tab 一段 markdown） | `GET /api/works/:id` |

演示数据只有 1 个作品（`markdown-playground`），它的第 2 个 tab「全部扩展」覆盖了渲染器支持的所有 markdown 语法（锚点、TOC、容器、警报、emoji、行高亮、行号、记号、图片属性…）。

## 接口

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/works` | 作品列表 `{ total, items }`，按 `order` 升序，不含详情正文 |
| GET | `/api/works/:id` | 单个作品详情：`tabs: [{ title, html }]`（每段 markdown 已渲染）+ 可选 `introHtml` + `actions`；不存在返回 404 |

详情字段：`id` `url` `title` `summary` `catalog` `category` `platforms` `accent` `icon` `cover` `tags` `recommend` `featured` `date` `order` `version` `updated` `size` `lang` `actions` `introHtml` `tabs`。

正文按 tab 拆成多段 markdown，由 `@collected-works/mdit-render` 在服务端逐段渲染成 HTML（带 shiki 高亮），页面用 `VWTabs` 渲染成可切换面板（实现细节见 [web/README](web/README.md)）。

## 常用命令

在仓库根执行，脚本会转发到 `web/`：

```bash
pnpm install      # 安装全部 workspace 依赖
pnpm dev          # 开发服务器 http://localhost:3000
pnpm build        # 生产构建 → web/.output
pnpm start        # node .output/server/index.mjs
pnpm preview      # 构建后本地预览
pnpm generate     # 纯静态预渲染
pnpm lint         # ESLint
pnpm typecheck    # nuxt typecheck
```

## 已知约束

- `nuxt` 固定在 `~4.5.2`：Nuxt ≥ 4.6 要求 Node `^24.15.0`，当前是 24.14.1；升级 Node 后可放开到 `^4.7`。
- `vite` 通过 `overrides` 固定在 8.1.4：Vite 8.4 的 rolldown 会把「模块既 external 又被 bundle」升级为硬错误，Nuxt 4.5.2 构建会失败。

新增子包（如 `docs/`、`studio/`）时，在 `pnpm-workspace.yaml` 的 `packages` 里加一行目录即可。
