---
id: 10coding-works
title: 10coding works
summary: 一个用 Markdown 维护、纯前端直读对象存储的个人作品集。
category: 网站
catalog: work
order: 1
featured: 1
recommend: true
accent: mint
icon: https://static.10coding.com/works/assets/10coding-logo.svg
cover: https://static.10coding.com/works/assets/cover-10coding-works.jpg
platforms:
  - Web
tags:
  - 作品集
  - Markdown
  - Vue
  - OSS
date: 2026-12-10
lang: 中文
version: 0.1.0
tabs:
  - 概览
  - 技术栈
  - 源码与使用
actions:
  - label: 访问站点
    icon: link
    href: https://works.10coding.com
  - label: GitHub
    icon: github
    href: https://github.com/ALiuYiLin/collected-works
---

一个把作品写成 Markdown、把列表交给一份 JSON 的个人作品集。

页面本身是纯静态的：浏览器直接读取对象存储里的索引与 Markdown，再在本地渲染。没有账号、没有数据库，也没有需要常驻的服务端。

::::tabs
:::tab
## 概览

![10coding works 首页](https://static.10coding.com/works/assets/cover-10coding-works.jpg)

用来收集平时做过的产品、设计、写作和实验，按「目录 + 卡片 + 详情」组织。

**为什么用这种方式做作品集：**

- **内容即数据**：一件作品就是一个 Markdown 文件，改文案、换图、加作品都不用重新构建前端
- **纯静态**：没有数据库和后端服务，构建产物直接扔到对象存储或静态托管
- **加载快**：列表和配置走短缓存（60s），Markdown 与图片按内容 hash 长缓存，更新后 URL 自动变化
- **维护简单**：一个 CLI 负责上传、生成索引、转存图片；内容与代码分开管理
- **AI 可以快速添加作品**：一件作品就是 md + 一条命令，AI 能直接写 frontmatter 与正文、转存图片，再执行 `10coding-works add` / `publish`，几分钟就能上线新作品
- **浏览体验**：目录支持搜索 / 分类 / 标签筛选，详情支持多 tab，深浅色主题可切换

页面结构：

- **首页**：站点介绍、精选作品卡片、滚动展示
- **全部作品**：按分类、标签、关键词筛选
- **作品详情**：简介、平台、标签、多个内容 tab
:::
:::tab
## 技术栈

- **前端**：Vue 3 + TypeScript + Vite + Pinia + vue-router
- **Markdown**：`@collected-works/mdit-render`，浏览器端渲染，支持 tabs、提示块、属性、emoji、代码块
- **内容**：Markdown + frontmatter；作品文件按内容 hash 存储在 `md/<hash>.md`
- **索引**：`works.json` 保存列表字段与 md 路径；`site.json` 保存站点配置
- **存储**：S3 兼容对象存储（阿里云 OSS）， ESA/CDN 加速
- **CLI**：`10coding-works`，负责上传、索引、站点配置、图片转存与资源管理
- **部署**：纯静态，`pnpm build` 后把 `dist` 部署到静态托管即可

内容与代码分离：换文案、换 logo、加作品都只改数据，不用发版。
:::
:::tab
## 源码与使用

**拉取源码：**

```bash
git clone https://github.com/ALiuYiLin/collected-works.git
cd collected-works
pnpm install
```

**安装并配置 CLI：**

```bash
npm i -g 10coding-works
10coding-works config init
10coding-works config set \
  --endpoint https://s3.oss-cn-beijing.aliyuncs.com \
  --bucket your-bucket \
  --access-key-id xxx \
  --secret-access-key xxx \
  --prefix collected-works \
  --public-base https://static.example.com/collected-works
```

**新增一个作品：**

```bash
10coding-works work init my-work   # 生成 my-work.md
# 编辑 my-work.md
10coding-works add my-work.md      # 上传并写入 works.json
10coding-works publish --prune     # 全量同步并清理旧 md
```

**本地开发：**

```bash
pnpm dev:local    # 使用本地 works/ 数据
pnpm dev:remote   # 使用远端对象存储数据
```

**处理图片：**

```bash
10coding-works image upload my-work.md        # md 内图片转存到 assets/
10coding-works asset upload ./logo.png        # 单独上传资源
```

**部署：**

```bash
pnpm build
# 把 web/dist 部署到静态托管
# 构建时设置 VITE_WORKS_BASE_URL 指向数据根
```

仓库：<https://github.com/ALiuYiLin/collected-works>
:::
::::
