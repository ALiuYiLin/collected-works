# collected-works

仓库根只作为容器，Next.js 应用整体放在 [`app/`](app) 目录里（不使用 `src/`）。

```
collected-works/
├─ app/                  # Next.js 工程根目录
│  ├─ app/               # App Router 路由：layout.tsx / page.tsx / globals.css / favicon.ico
│  ├─ public/            # 静态资源（Next 要求它位于工程根）
│  ├─ package.json       # 依赖与脚本
│  ├─ next.config.ts     # Next 配置
│  ├─ tsconfig.json      # TypeScript 配置（路径别名 @/* → ./*）
│  ├─ eslint.config.mjs  # ESLint 配置
│  └─ AGENTS.md          # Next.js 生成的编码约定
└─ README.md
```

## 常用命令

所有命令都在 `app/` 目录下执行：

```bash
cd app
pnpm install      # 安装依赖
pnpm dev          # 开发服务器 http://localhost:3000
pnpm build        # 生产构建
pnpm start        # 运行生产构建
pnpm lint         # ESLint
pnpm typecheck    # tsc --noEmit
```
