---
id: vitepress-react
title: VitePress React
summary: 把 VitePress 的文档工作流搬到 React：用 Markdown 写内容，用 React 写交互与主题，产物是纯静态站点。
category: 框架
catalog: work
order: 2
featured: 1
recommend: true
accent: sea
icon: https://static.10coding.com/works/assets/icon-vitepress-react.svg
cover: https://static.10coding.com/works/assets/cover-vitepress-react.jpg
platforms:
  - Web
  - CLI
tags:
  - 静态站点生成器
  - React
  - Vite
  - Markdown
  - 开源
date: 2026-12-11
lang: 中文
version: 2.1.0
tabs:
  - 概览
  - 功能
  - 快速开始
  - 技术栈
actions:
  - label: 访问文档站
    icon: link
    href: https://vitepress-react.10coding.com/
  - label: GitHub
    icon: github
    href: https://github.com/ALiuYiLin/vitepress-react
---

一个独立的、用 React 驱动的静态站点生成器。

配置结构、默认主题和 Markdown 行为对齐 [VitePress](https://vitepress.dev/)，但运行时、主题和「Markdown → 页面」整条管线是基于 [Vite](https://vite.dev/) 与 React 19 的重新实现，不是上游分支。你现在看到的这份文档站，就是用它自己构建的。

::::tabs
:::tab
## 概览

![VitePress React 首页](https://static.10coding.com/works/assets/cover-vitepress-react.jpg)

用来写文档、博客、作品集和营销页：内容还是 Markdown，组件和主题换成 React。

**为什么做这个：**

- **内容工作流不变**：`:::` 容器、代码组、Shiki 高亮、行高亮、attrs、emoji、脚注、frontmatter 都能直接用，纯 Markdown 内容几乎零改动迁移
- **组件层换成 React**：正文里可以直接写 JSX 标签和 `<>{表达式}</>`，`<script>` 里用 hooks 管理页面状态，主题本身就是普通 React 组件
- **页面级样式隔离**：`<style scoped>` 与 `*.scoped.css` 只作用于当前页面，构建期给元素加 scope 属性并展开 `:global()` / `:deep()`
- **产物是静态 HTML**：每页构建时预渲染，首屏不依赖 JS，站内跳转走客户端路由，只给真正需要交互的部分付水合成本
- **默认主题开箱可用**：导航、侧边栏、大纲、本地搜索、上下页、暗色模式、i18n 都在，空间不够时顶栏按优先级折叠进「⋯」

**和 VitePress 的关系：** 独立重写，尽量保持 Markdown 语法、配置项、路由和默认主题语义一致，方便沿用已有站点配置；区别在组件层——不接受 Vue 语法（`.vue`、`{{ }}`、指令），依赖 Vue 运行时的主题和插件需要移植。
:::
:::tab
## 功能

**写作与渲染**

- Markdown 扩展：容器提示块、代码组、Shiki 语法高亮、行高亮、属性语法、emoji、脚注、目录锚点
- 正文里写 React：组件标签、`<>{表达式}</>`、`<script>` 块里定义组件与状态、`useData()` 读取页面数据
- 页面级 scoped 样式：`<style scoped>` 和 `*.scoped.css`，不污染其它页面
- 构建时数据加载：本地文件或远程接口都能生成页面；也提供 CMS 接入方式
- i18n、动态路由、sitemap 生成

**主题与站点**

- 默认主题：导航、侧边栏、大纲、上一页/下一页、编辑链接、本地搜索（minisearch）、暗色模式、404
- 两档扩展：按组件覆盖默认主题，或从零写一个 React 主题
- 首屏静态 HTML + 客户端路由 + 部分水合，兼顾 SEO 与站内切换速度

![深色模式下的首页](https://static.10coding.com/works/assets/vitepress-react-dark.jpg)

**已知限制**

- 不吃 Vue 语法：`.vue` 单文件组件、`{{ }}` 插值、Vue 指令都要按 React 重写
- 依赖 Vue 运行时的上游主题、插件不能直接使用，需要移植
:::
:::tab
## 快速开始

**环境**：Node.js 22+，纯 ESM 包。

**安装**（`react` / `react-dom` 19 是必需 peerDependencies，pnpm / yarn 需要显式安装）：

```bash
pnpm add -D vitepress-react react react-dom
```

**初始化站点**：

```bash
pnpm vitepress-react init
```

向导会生成 `.vitepress-react/config.js`、`docs/` 目录结构和几个示例页。

**开发与构建**：

```bash
pnpm vitepress-react dev      # 本地开发，热更新
pnpm vitepress-react build    # 预渲染成静态 HTML
pnpm vitepress-react preview  # 本地预览构建产物
```

**产物**默认输出到 `.vitepress-react/dist`，扔到任何静态托管即可；设置 `base` 后可以部署到子路径（GitHub Pages、OSS、Netlify、Vercel 都行）。

**包内入口**：

```ts
import { defineConfig } from 'vitepress-react'
import DefaultTheme from 'vitepress-react/theme'
```

文档站：<https://vitepress-react.10coding.com/>
:::
:::tab
## 技术栈

- **构建**：Vite 8，开发期即时启动与热更新，站点插件沿用 Vite 生态
- **运行时**：React 19，SSR 预渲染 + 客户端水合，组件与主题都是 React
- **Markdown**：markdown-it 管线 + Shiki 高亮，扩展以插件形式接入
- **样式**：页面级 scoped CSS 由 `@10coding` 的 JSX scoped 工具链在构建期处理
- **搜索**：内置本地搜索（minisearch），可选 DocSearch
- **语言**：TypeScript，纯 ESM，Node.js 22+
- **发布**：npm 包 `vitepress-react`，MIT 协议

源码：<https://github.com/ALiuYiLin/vitepress-react>
:::
::::
