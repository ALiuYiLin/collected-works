# @collected-works/web

`collected-works` 的 **Nuxt 4** 子包（Vue 3 + TypeScript + Tailwind CSS v4，Vite 构建、Nitro 输出 SSR）。

## 目录

- `app/` — Nuxt 4 的应用源码目录：`app.vue`、`pages/`、`assets/`
- `server/api/` — Nitro 接口，文件路径即 URL（`works.get.ts` → `GET /api/works`）
- `server/utils/` — 只在服务端使用、自动导入的工具与数据
- `shared/types/` — 前后端共用的类型（`#shared/types/*`）
- `public/` — 直接映射到站点根路径的静态资源（需要时再建）
- `nuxt.config.ts` — Tailwind 通过 `@tailwindcss/vite` 接入，ESLint 通过 `@nuxt/eslint` 模块

## 接口

### `GET /api/works`

返回全部作品，按年份倒序。

```json
{
  "total": 2,
  "items": [
    {
      "id": "lantern-type",
      "title": "Lantern Type",
      "summary": "一套为夜间阅读设计的可变字体……",
      "year": 2026,
      "category": "design",
      "tags": ["字体", "可变字体", "排版"],
      "url": "https://example.com/lantern-type"
    }
  ]
}
```

- 数据当前写在 `server/utils/works-data.ts`，接数据库时替换这个文件即可。
- 类型定义在 `shared/types/work.ts`（`Work` / `WorksResponse`），前后端共用。
- 首页 `app/pages/index.vue` 用 `useFetch('/api/works')` 取数，SSR 首屏 HTML 里就带作品列表。

## 在仓库根执行

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # 产物：web/.output（SSR server + client）
pnpm start      # node .output/server/index.mjs
pnpm preview    # 构建后本地预览
pnpm generate   # 纯静态预渲染（不需要 SSR 时）
pnpm lint
pnpm typecheck  # nuxt typecheck（vue-tsc）
```

## 只在本子包执行

```bash
pnpm -C web dev
pnpm --filter @collected-works/web dev
```

## 版本约束说明

- **Nuxt 固定在 4.5.x**：Nuxt ≥ 4.6 要求 Node `^24.15.0`，当前环境是 Node 24.14.1。升级 Node 后可以把 `nuxt` 升到 `^4.7`。
- **Vite 用 overrides 固定在 8.1.4**（见根 `pnpm-workspace.yaml`）：Vite 8.4 自带的 rolldown 会把「同一模块既被 external 又被打包」从静默取其一改成硬报错，Nuxt 4.5.2 会因此构建失败；8.1.4 是 Nuxt 4.5.2 自身的测试版本。
