# collected-works

pnpm workspace 单仓库：根目录管依赖与脚本，[`web/`](web) 是 Nuxt 4 子包。

```
collected-works/
├─ package.json          # 根：workspace 脚本（转发给 web）
├─ pnpm-workspace.yaml   # workspace 定义 + vite 版本 overrides + allowBuilds
├─ pnpm-lock.yaml        # 统一依赖锁文件
├─ node_modules/         # 提升到根的依赖
└─ web/                  # 子包 @collected-works/web
   ├─ app/               # Nuxt 应用源码：app.vue / pages/ / assets/
   ├─ server/            # Nitro 接口与工具：server/api/works.get.ts → GET /api/works
   ├─ shared/            # 前后端共用类型：shared/types/work.ts
   ├─ nuxt.config.ts     # Nuxt 配置（Tailwind via @tailwindcss/vite）
   ├─ tsconfig.json      # 继承 .nuxt/tsconfig.json
   ├─ eslint.config.mjs  # @nuxt/eslint 生成
   └─ .output/           # 构建产物（SSR server + client，git 忽略）
```

## 技术栈

| | 版本 |
|---|---|
| Nuxt | 4.5.2（Nitro 2.14 + Vite 8.1.4 + Vue 3.5） |
| TypeScript | 5.9 |
| Tailwind CSS | 4.3（`@tailwindcss/vite`） |
| ESLint | 10（`@nuxt/eslint`） |
| Node | 24.14.1 |

## 接口

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/works` | 返回全部作品（`{ total, items }`，按年份倒序） |

首页用 `useFetch('/api/works')` 取数，SSR 首屏 HTML 直接带作品列表。详见 [web/README.md](web/README.md)。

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

也可以直接进子包执行：`pnpm -C web dev` / `pnpm --filter @collected-works/web dev`。

## 已知约束

- `nuxt` 固定在 `~4.5.2`：Nuxt ≥ 4.6 要求 Node `^24.15.0`，当前是 24.14.1；升级 Node 后可放开到 `^4.7`。
- `vite` 通过 `overrides` 固定在 8.1.4：Vite 8.4 的 rolldown 会把「模块既 external 又被 bundle」升级为硬错误，Nuxt 4.5.2 构建会失败。

新增子包（如 `docs/`、`studio/`）时，在 `pnpm-workspace.yaml` 的 `packages` 里加一行目录即可。
