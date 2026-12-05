# @collected-works/web

`collected-works` 的 **Nuxt 4** 子包（Vue 3 + TypeScript，Nitro 输出 SSR）。

视觉、主题与布局复刻自 [`@sugarat/vitepress-theme-vibework`](https://github.com/ATQQ/vibe-works/tree/main/packages/theme)：
`app/assets/css/vibework.css` 直接沿用其 `styles/index.css`（含配色 token、深浅色、排版、卡片与详情布局），
组件按 Vue 3 写法移植到 Nuxt；原组件依赖的 **Naive UI**（Button / Tag / Input / Empty）没有引入，
改为 `vibework.css` 末尾的等价纯 CSS 控件（`.vw-btn` / `.vw-tag` / `.vw-input` / `.vw-empty`），保持 SSR 无客户端样式闪入。

## 目录

- `app/layouts/default.vue` — `.vw-app` 外壳：跳转链接 + `SiteHeader` + `<main id="main">` + `SiteFooter`
- `app/components/` — `SiteHeader`、`SiteFooter`、`FooterChannels`、`BrandMark`、`HeroMarquee`、
  `ProductCard`、`CoverArt`、`PlatformBadges`
- `app/utils/` — `theme-mode`（深浅色切换 + 首屏恢复脚本）、`platforms` / `channels`（图标解析）、
  `site`（站点文案与导航/页脚配置）、`marquee-order`（滚动墙随机排序 + 启动脚本）
- `app/assets/css/vibework.css` — 主题样式（唯一全局样式表）
- `server/api/works.get.ts`、`server/api/works/[id].get.ts` — 接口
- `server/utils/works-data.ts` — 作品数据源（示例数据，接库时替换）
- `shared/types/work.ts` — `Work` / `WorkDetail` / `WorksResponse`
- `public/platforms/*.svg`、`public/channels/*.svg` — 平台与渠道图标（来自主题包 assets）

## 数据流

```
server/utils/works-data.ts
        │
        ├─ GET /api/works        → { total, items }（按 order 升序，无正文）
        └─ GET /api/works/:id    → WorkDetail（含 sections / actions），404 时抛错
                │
app/pages/*  ── useFetch() ──► SSR 首屏直接带数据（HTML 里就有卡片内容）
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

在列表字段基础上追加 `version` / `updated` / `size` / `lang` / `actions` / `sections`；未知 id 返回 404。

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
