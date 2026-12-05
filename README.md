# collected-works

pnpm workspace 单仓库：根目录管依赖与脚本，[`web/`](web) 是 Next.js 子包（不使用 `src/`）。

```
collected-works/
├─ package.json          # 根：workspace 脚本（dev/build/lint/typecheck 转发给 web）
├─ pnpm-workspace.yaml   # workspace 定义：packages: [web]
├─ pnpm-lock.yaml        # 统一依赖锁文件
├─ node_modules/         # 提升到根的依赖
└─ web/                  # 子包 @collected-works/web
   ├─ app/               # App Router 路由：layout.tsx / page.tsx / globals.css / favicon.ico
   ├─ public/            # 静态资源（Next 要求它位于子包根）
   ├─ package.json       # 子包依赖与脚本
   ├─ next.config.ts     # Next 配置
   ├─ tsconfig.json      # TypeScript 配置（路径别名 @/* → ./*）
   ├─ eslint.config.mjs  # ESLint 配置
   └─ AGENTS.md          # Next.js 生成的编码约定
```

> `web/app/` 里的 `app` 是 Next.js 的固定约定目录（与 `next.config` 无关，另一个合法选择是 `web/src/app`），不能改成别的名字；外层再用 `app/` 命名就会变成 `app/app`，所以子包目录取名 `web`。

## 常用命令

在仓库根执行，脚本会转发到 `web/`：

```bash
pnpm install      # 安装全部 workspace 依赖
pnpm dev          # 开发服务器 http://localhost:3000
pnpm build        # 生产构建
pnpm start        # 运行生产构建
pnpm lint         # ESLint
pnpm typecheck    # next typegen + tsc --noEmit
```

也可以直接进子包执行：

```bash
pnpm -C web dev
pnpm --filter @collected-works/web dev
```

新增子包（如 `studio/`、`docs/`）时，在 `pnpm-workspace.yaml` 的 `packages` 里加一行目录即可，根脚本可按需再加一条转发。
