---
id: actview
title: ActView
summary: 一个轻量级、响应式驱动的 JSX 前端框架：JSX 负责表达界面，Vue 式响应式负责管理状态，自带路由、SSR、内置组件与文档站。
category: 框架
catalog: work
order: 3
featured: 1
recommend: true
accent: mint
icon: https://static.10coding.com/works/assets/icon-actview-v2.svg
cover: https://static.10coding.com/works/assets/cover-actview.jpg
platforms:
  - Web
  - CLI
tags:
  - 前端框架
  - JSX
  - 响应式
  - TypeScript
  - SSR
  - 开源
date: 2026-12-11
lang: 中文
version: 4.0.3
tabs:
  - 概览
  - 特性
  - 快速开始
  - 技术栈
actions:
  - label: 访问文档站
    icon: link
    href: https://actview.github.io/docs/
  - label: GitHub
    icon: github
    href: https://github.com/actview/actview
---

一个用 JSX 写界面、用 Vue 式响应式管理状态的轻量前端框架。

::::tabs
:::tab
## 概览

![ActView 文档 · 什么是 ActView](https://static.10coding.com/works/assets/cover-actview.jpg)

ActView 是一个**轻量级、响应式驱动的 JSX 前端框架**。名字来自两个生态：**Act** 取自 React，沿用 JSX 写法；**View** 与 Vue 的读音相近，沿用那套响应式系统。

写起来是这样：

```tsx
import { ref, createApp } from 'actview'

function App() {
  const count = ref(0)
  return (
    <button onclick={() => count.value++}>
      {count.value}
    </button>
  )
}

createApp(App).mount('#app')
```

`count.value++` → 响应式触发 → 当前组件的 render 重跑 → VNode diff 更新 DOM。没有手动订阅，也没有 `v-if` / `v-for` / `v-model` 这类模板指令，条件、循环、事件绑定都是原生 JavaScript 表达式。

**为什么做这个：**

- **一种写法，两种熟悉感**：JSX 表达 UI，`ref` / `reactive` / `computed` / `watch` 管理状态，两边的好处都留下，模板编译那一层砍掉
- **组件级更新**：构建期把函数组件编译成 `defineComponent` 产物，setup 只执行一次，渲染只在依赖变化时重跑，更新粒度落在组件上
- **分层清楚的包**：`actview` 只做用户 API 入口，`@actview/core`、`@actview/router`、`@actview/jsx` 各管一摊，用到再装
- **一条命令起项目**：`npm create @actview/cli@latest` 生成 TypeScript + Vite 的最小项目，Vite 插件负责编译，不用手写构建配置
- **文档也是作品的一部分**：指南、示例、API 参考、迁移指南都用自家的 ActPress 构建，文档和框架一起迭代

**适合谁：** 喜欢 JSX 的自由、又习惯 Vue 式响应式的开发者；想读一个规模可控的前端框架源码的人；从 React 或 Vue 过来、想比较取舍的人。
:::
:::tab
## 特性

**响应式系统**

- 基于 Proxy 的依赖收集与触发（`track` / `trigger`）
- `ref` / `reactive` / `shallowReactive` / `readonly` / `markRaw`
- `computed`：惰性求值 + 脏标记缓存
- `watch` / `watchEffect`：微任务批量触发，返回停止函数
- `EffectScope` 作用域管理，组件卸载时自动清理 effect
- JSX 里读 ref 要显式写 `.value`，不做模板式自动解包

**组件模型**

- 组件就是返回 JSX 的函数，需要 props 时用 `defineComponent` 显式声明
- 构建期由 Vite 插件 `@actview/plugin-vite`（Babel 转换）把函数组件改写成 `defineComponent` 产物
- Props、组件事件、内容与插槽、异步组件都有对应指南
- 类与样式绑定就是普通的 `class` / `style` 属性，没有指令语法

**内置组件**

- `Teleport`：把内容渲染到指定 DOM 节点
- `Transition`：单个节点的进入 / 离开过渡
- `KeepAlive`：缓存组件实例与 DOM
- `ErrorBoundary`：捕获子树渲染错误并展示 fallback
- `Suspense` + `lazy`：等待异步组件

**路由与 SSR**

- `@actview/router`：`createRouter` / `createWebHistory` / `createMemoryHistory` / `RouterLink` / `RouterView`，支持嵌套路由、params / query、guards、lazy，`currentRoute` 本身就是响应式的
- `renderToString(vnode)` 是纯函数序列化，不依赖 DOM，可在 Node 端直接产出静态 HTML，适合 SSG 与预渲染
- 客户端由 `createApp(...).mount(...)` 接管，目前没有内置 `hydrate`——这个取舍在文档里写得很明白

![ActView 文档站首页](https://static.10coding.com/works/assets/actview-home.jpg)

**文档与工具链**

- 官方文档站：指南、可运行示例、API 参考、从 React / Vue 迁移、DevTools
- 脚手架：`@actview/create-cli`
- 测试：`@actview/testing`
- 站点生成器：ActPress（`@actview/press`），这套文档站就是它构建的
:::
:::tab
## 快速开始

**创建项目**（Node.js 20+，推荐 pnpm）：

```bash
# 交互式创建；也可以 npm create @actview/cli@latest my-app 直接指定名字
npm create @actview/cli@latest my-app
cd my-app
pnpm install
pnpm dev
```

**手动接入**（已有 Vite 项目）：

```bash
pnpm add actview @actview/plugin-vite @actview/jsx
```

`vite.config.ts` 加上编译插件：

```ts
import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/plugin-vite'

export default defineConfig({
  plugins: [actviewPlugin()],
})
```

`tsconfig.json` 指向 ActView 的 JSX 运行时：

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@actview/jsx"
  }
}
```

**第一个组件**：

```tsx
import { ref, createApp } from 'actview'

function Counter() {
  const count = ref(0)

  return (
    <div>
      <p>计数：{count.value}</p>
      <button onclick={() => count.value++}>+1</button>
    </div>
  )
}

createApp(Counter).mount('#app')
```

**需要路由时**：

```ts
import { createRouter, createWebHistory } from '@actview/router'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomePage },
    { path: '/about', component: AboutPage },
  ],
})
```

注意 `router.ts` 要在入口文件里被副作用导入，`RouterView` 才能读到单例。

文档站：<https://actview.github.io/docs/>
:::
:::tab
## 技术栈

- **运行时**：TypeScript，自研 Proxy 响应式 + VNode 渲染器，没有模板编译器
- **JSX**：`@actview/jsx` 提供 automatic runtime 与全局 JSX 类型（`jsx: react-jsx` + `jsxImportSource`）
- **编译**：Vite 插件 `@actview/plugin-vite`，内部用 Babel 把函数组件转成 `defineComponent`
- **路由**：`@actview/router`，history / 嵌套路由 / guards / lazy
- **SSR**：`renderToString` 纯函数序列化，配合 `createMemoryHistory` 可以做路由级预渲染
- **文档站**：ActPress（`@actview/press`），Vite + ActView 驱动的静态站点生成器
- **脚手架与测试**：`@actview/create-cli`、`@actview/testing`
- **发布形态**：npm 上以 `actview`（当前 4.0.3）为聚合入口，`@actview/*` 分包维护，源码在 GitHub 开源

源码：<https://github.com/actview/actview>
:::
::::
