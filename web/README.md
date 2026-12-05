# @collected-works/web

`collected-works` 的 Next.js 子包（App Router + TypeScript + Tailwind CSS v4）。

- 路由代码在 [`app/`](app)：`app` / `pages` 是 Next.js 固定的目录约定（或 `src/app`），不可改名，所以这里保留 `app/`。
- 静态资源在 [`public/`](public)，Next.js 要求它位于子包根目录。
- 依赖与统一脚本在仓库根：见 [根 README](../README.md)。

## 在仓库根执行

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build
pnpm start
pnpm lint
pnpm typecheck
```

## 只在本子包执行

```bash
pnpm -C web dev
pnpm --filter @collected-works/web dev
```
