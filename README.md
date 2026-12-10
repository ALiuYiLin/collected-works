# 10coding works

作品目录站点：**Vue 3 + TypeScript + Vite 的纯前端 SPA**，数据直接从对象存储（经 ESA/CDN）读取；内容用 **CLI + markdown** 维护，没有管理后台、没有后端接口。

## 结构

```
collected-works/
├─ site.json                 # 站点配置（品牌/nav/首页文案/页脚），CLI 上传
├─ works/                    # 内容（md 的本地副本，git 管理）
│  ├─ works.json             # 索引（列表字段 + 每个 md 的 hash 路径）
│  ├─ site.json              # 站点配置
│  ├─ md/<hash>.md           # 作品 md（上传时按内容 hash 命名）
│  └─ assets/                # 图片等资源
├─ web/                      # Vue 3 + Vite SPA
│  ├─ index.html
│  ├─ vite.config.ts
│  └─ src/                   # main.ts / router.ts / views / components / utils
├─ packages/cli/             # 作品 CLI（TS + Rollup，发布名/bin：10coding-works）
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
- `works/works.json` 由 md 汇总生成，列表页只读它

## 命令

```bash
pnpm install

pnpm dev            # Vite 开发服务器（按 .env 的 VITE_WORKS_BASE_URL 决定本地/远程）
pnpm dev:local      # 只用本地 works/（不请求 OSS）
pnpm dev:local --worksDir ../works  # 指定本地数据目录
pnpm dev:remote     # 强制走 .env 里的远程数据
pnpm build          # 构建静态站点 → web/dist
pnpm preview        # 预览构建产物

pnpm works list                 # 列作品（等价于 10coding-works list）
pnpm works get <id>             # 打印 md
pnpm works work init my-work    # 生成 my-work.md 模板
pnpm works add my-work.md       # 新增
pnpm works set <id> --file draft.md
pnpm works rm <文件名> --force
pnpm works index                # 扫描远端 md 重建 works.json
pnpm works pull                 # 把远端数据拉到 works/
pnpm works publish              # 把 md + site.json 全量传回 OSS
pnpm works check                # 比较本地 works/ 与远程是否一致
pnpm works site upload site.json # 上传站点配置到 <prefix>/site.json
pnpm works asset upload logo.png # 上传图片/二维码到 <prefix>/assets/
pnpm works image upload works/x.md # md 本地图片转存到 assets/<hash>
```

站点配置 `site.json` 由前端启动时从数据源 `${base}/site.json` 读取（失败回退到构建时内联的本地副本），改完执行 `works site upload` 即可生效。

CLI 在 `packages/cli`（TypeScript + Rollup，发布名 `10coding-works`，bin 同名；本地可用 `pnpm works` 快捷别名）。先 `10coding-works config init` 生成 `config.env`，再 `10coding-works config set` 填 endpoint/bucket/keys/prefix，之后 `10coding-works add xxx.md` 上传到 `<prefix>/xxx.md` 并更新 `<prefix>/works.json`。要单独构建：`pnpm works:build`。

## 部署

1. `pnpm build` → 把 `web/dist` 部署到 ESA/静态托管。
2. OSS 私有 bucket 通过 ESA 回源，浏览器侧相当于公开读。
3. 前端用 `VITE_WORKS_BASE_URL` 指向数据根（如 `https://pro.10coding.com/collected-works`，下面放 `site.json` 与 `works/`），构建时写入。

静态托管的 SPA 需要把未知路径回退到 `index.html`，否则刷新 `/works/<id>` 会 404。

`git push` 前会自动检查 `works/` 与 OSS 是否一致（`.githooks/pre-push`）。首次 clone 后执行：

```bash
pnpm hooks:install
```

不一致会阻止推送；临时跳过：`WORKS_SKIP_HOOK=1 git push`。

## 提示

- 浏览器端没有代码高亮（`mdit-render/browser` 不引 shiki），需要时再接 `shiki/bundle/web`。
- `md-demo` 页面用浏览器端编译（Worker + compiler-sfc + import map），与内容渲染是两条独立链路。
