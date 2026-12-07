# Collected Works

作品目录站点：**纯前端 SPA**，数据直接从对象存储（经 ESA/CDN）读取；内容用 **CLI + markdown** 维护，没有管理后台、没有后端接口。

## 结构

```
collected-works/
├─ works/                    # 内容（md 的本地副本，git 管理）
│  ├─ index.json             # 总表（列表页字段）
│  └─ items/<id>.md          # 每个作品一个 md：frontmatter + 概览 + ::::tabs
├─ web/                      # Nuxt 4 SPA（ssr: false）
│  ├─ app/pages/             # Home / Works / WorkDetail / MdDemo
│  ├─ app/components/        # 站点组件（样式随 .vue）
├─ packages/cli/             # 作品 CLI（TS + Rollup，bin: works）
├─ packages/mdit-render/     # markdown 渲染（node / browser）
└─ packages/mdit-remote/     # 可远程载入的组件包（md 岛屿用）
```

## 内容模型

每个作品一个 markdown：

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

概览正文（tabs 之外的内容）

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

- frontmatter → 作品信息（列表/详情字段）
- `::::tabs` 内的每个 `:::tab` → 一个 tab 的 markdown 原文
- `works/index.json` 由 md 汇总生成，列表页只读它

## 命令

```bash
pnpm install

pnpm dev            # 本地开发（SPA）
pnpm build          # Nitro 构建（node server，可选）
pnpm generate       # 静态站点 → web/.output/public（部署用）

pnpm works list                 # 列作品
pnpm works get <id>             # 打印 md
pnpm works add --file draft.md  # 新增
pnpm works set <id> --file draft.md
pnpm works rm <id> --force
pnpm works index                # 扫描远端 md 重建 index.json
pnpm works pull                 # 把远端数据拉到 works/
pnpm works publish              # 把 works/ 全量传回 OSS
```

CLI 在 `packages/cli`（TypeScript，Rollup 打包成 `dist/index.js`，bin 名为 `works`）；读写的是 OSS 上的 `works/index.json` 与 `works/items/*.md`，凭证在本机 `web/.env` 的 `NUXT_S3_*` 里，不进浏览器。要单独构建：`pnpm works:build`。

## 部署

1. `pnpm generate` → 把 `web/.output/public` 部署到 ESA/静态托管。
2. OSS 私有 bucket 通过 ESA 回源，浏览器侧相当于公开读。
3. 前端用 `NUXT_PUBLIC_WORKS_BASE_URL` 指向 ESA 域名（留空则同源）。

静态托管的 SPA 需要把未知路径回退到 `index.html`（或 `200.html`），否则刷新 `/works/<id>` 会 404。

## 提示

- 浏览器端没有代码高亮（mdit-render 的 browser 入口不引 shiki），需要时再接 `shiki/bundle/web`。
- `md-demo` 页面用浏览器端编译（Worker + compiler-sfc + import map），与内容渲染是两条独立链路。
