---
id: jsx-scoped
title: jsx-scoped
summary: 让 JSX/TSX 也有 Vue scoped 的样式隔离：类名照旧写，各组件互不干扰。
category: 工具
catalog: work
order: 2
featured: 2
recommend: true
accent: lilac
cover: https://static.10coding.com/works/assets/cover-jsx-scoped-v2.png
platforms:
  - Web
tags:
  - Vite
  - React
  - Solid
  - Vue
  - 样式隔离
date: 2026-12-11
lang: 中文
version: 0.6.0
tabs:
  - 概览
  - 用法
  - 源码
actions:
  - label: 打开文档
    icon: link
    href: https://aliuyilin.github.io/jsx-scoped/
  - label: GitHub
    icon: github
    href: https://github.com/ALiuYiLin/jsx-scoped
---

在 JSX 里，`.card` 是全局的——两个组件都写同名类，样式就会互相覆盖。jsx-scoped 把 Vue 的 `scoped` 搬到 JSX：写法不变，同名类名各管各的。

::::tabs
:::tab
## 解决的问题

![四张同名 .card 的隔离效果](https://static.10coding.com/works/assets/cover-jsx-scoped-v2.png)

- **类名是全局的**：两个组件都写 `.card`，谁后加载谁生效，一个组件的样式会漏到另一个；为了不撞名，只能靠 BEM 长命名，或者新增类名前先全项目查一遍。
- **CSS Modules 要改写法**：`className={styles.card}`，类名变成哈希，DevTools 里看不出这行对应哪个文件。
- **CSS-in-JS 有运行时成本**：样式写在 TS 里，多一层 JS 执行，样式也不再是独立的 `.css` 文件。
- **删组件容易留残留**：全局样式只增不减，半年后没人敢动。

jsx-scoped 的做法很直接：类名照旧写 `class="card"`，把 `*.scoped.scss`（或内联 `<style scoped>`）里的选择器编译成 `.card[data-v-xxxxxxxx]`，DOM 上也只带自己文件的 `data-v-xxxxxxxx`。同名类天然隔离，**写法一行都不用改**。

上面这张图就是隔离生效的样子：四张卡片类名完全相同、都是 `.card`，但分别来自父组件的 scoped 样式、子组件自己的 scoped 样式、手动继承父级的样式、以及一份全局 `global.css`——谁命中谁不命中，一眼就能看出来。

## 它能做什么

- **外部 scoped 样式**：`xxx.scoped.css / .scss / .sass / .less` 按命名约定生效，不用把类名改成 `styles.xxx`
- **内联 scoped 样式**：组件里直接写 `<style scoped lang="scss">`，编译期提取并移除，不会留下真实 `<style>` 节点
- **scss / sass / less 都支持**：先按预处理器编译成普通 CSS，再统一追加作用域属性；嵌套、变量、`@media` 照常写
- **父样式可以下传**：子组件接一下 `scopedId` 就能吃到父组件的样式；Vue JSX 下靠 attrs 透传可以零改造
- **开发与生产一致**：dev 注入 + HMR，build 抽取进 css 产物，两边行为一样
- **会提前报警**：一个组件挂了多份 scoped 样式时给构建警告，提示书写顺序可能互相覆盖

## 支持哪些框架

- **React** —— 用 `@vitejs/plugin-react` 的项目直接加一行插件就能用（`playground/react` 示例）
- **Solid** —— 同样生效（`playground/solid` 示例，验证非 React 的 JSX 也能跑）
- **Vue 3 + JSX** —— 配 `@vitejs/plugin-vue-jsx` 可用，还能借 Vue 的 attrs 透传做到「零改造」的父样式继承（`playground/vue` 示例，带 `pnpm verify:demo:vue` 校验）
- **Vite 5 / 6 / 7 / 8** 均兼容（Vue 示例在 6.4 与 8.2 上逐项验证过）

为什么能跨框架：插件只处理 JSX 语法树（读组件路径、注入属性、改写选择器），不碰运行时。只要你的框架最终把 JSX 编译成 JS，就能接进来。

## 用起来是什么样

```tsx
// demo.tsx —— 导入即触发 scoped，类名照旧
import './demo.scoped.scss'

export default function Demo() {
  return (
    <div className="card">
      <p className="card__name">1. 父组件内直写 card</p>
    </div>
  )
}
```

```scss
/* demo.scoped.scss —— 写的时候是普通嵌套，编译后自动加 [data-v-xxxxxxxx] */
.card {
  border: 2px solid #4f46e5;
  &__name { font-weight: 700; }
}
```

写 `class` 的方式、文件组织方式、scss 嵌套和变量，全都不变。内联 `<style scoped>` 也一样能写：

```tsx
<style scoped lang="scss">{`
  .panel { padding: 8px; &:hover { border-color: #4f46e5; } }
`}</style>
```

## 和别的方案比

- **vs BEM**：BEM 靠人守命名约定，这里由编译期保证，新增类名不用查重
- **vs CSS Modules**：不用改 `import` 和 `className` 写法，源码里看到的还是 `card`
- **vs CSS-in-JS**：零运行时，样式仍然是 `.css / .scss` 文件，走 Vite 原生样式管线（HMR、抽取、压缩都照旧）
- **vs Vue SFC 的 `scoped`**：语义是同一个，只是搬到了 JSX / TSX
:::
:::tab
## 装

```bash
pnpm add -D @10coding/vite-plugin-jsx-scoped
```

## 配

```ts
// vite.config.ts —— jsxScoped() 要放在 react() / vueJsx() 之前
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import jsxScoped from '@10coding/vite-plugin-jsx-scoped'

export default defineConfig({
  plugins: [jsxScoped(), react()],
})
```

Vue JSX 项目换成 `plugins: [jsxScoped(), vueJsx()]` 即可，另外 tsconfig 里需要 `"jsx": "preserve"` 和 `"jsxImportSource": "vue"`。

## 消除 `*.scoped.*` 的 TS 报错

`*.scoped.scss` 是约定后缀，TS 不认识会报 TS2307，把插件自带的类型声明加进 `types`：

```jsonc
{
  "compilerOptions": {
    "types": ["vite/client", "@10coding/vite-plugin-jsx-scoped/client"],
    "noUncheckedSideEffectImports": true
  }
}
```

## 写样式

- **外部文件**：`demo.scoped.css / .scss / .sass / .less`，组件里 `import './demo.scoped.scss'` 就生效
- **内联**：`<style scoped>`（纯 css）或 `<style scoped lang="scss">`、`lang="less"`；内容必须是静态文本，`lang` 要写字面量
- **同一个组件可以混用**多份 scoped 样式，共享同一个 hash

```tsx
import './demo.scoped.scss'

export default function Demo() {
  return (
    <section className="demo">
      <h2 className="demo__title">标题</h2>

      {/* 内联 scss：嵌套先由 sass 展开，再追加属性 */}
      <style scoped lang="scss">{`
        .panel { padding: 8px; .panel__title { font-weight: 700; } }
      `}</style>
    </section>
  )
}
```

## 让子组件吃到父组件的样式

父组件的样式默认只作用于自己写的 DOM，进不了子组件。需要继承时，子组件把父级注入的 `scopedId` 绑到自己的元素上：

```tsx
// Child.tsx —— 根元素想被父样式命中就绑 scopedId
export default function Child({ scopedId }: { scopedId?: string }) {
  return <div className="child-root" {...(scopedId ? { [scopedId]: '' } : {})}>…</div>
}
```

父组件里 `<Child />` 会自动带上 `scopedId="data-v-父hash"`。注意要**逐层绑**：只绑根元素时，父样式里 `.card__name` 这种内层选择器还是命中不了。Vue JSX 可以省掉这一步，加 `direct-scoped` marker，靠 attrs 透传自动落到子组件根元素。

## 其它两个小开关

- **变量当标签**：`<Comp direct-scoped />`，用于运行时实际渲染成 `a` / `button` 等原生标签的组件，会按普通 DOM 处理
- **内联样式里**不要写 JS 表达式插值，`lang` 不要写成 `{'scss'}`

## 规则与限制

- **触发条件**：`*.scoped.*` 文件名 / 属性名 `scoped` 存在即可（写 `scoped`，别写 `scoped={false}`）
- **共享样式会报错**：一份 `*.scoped.*` 被多个组件 import 会直接构建失败（scoped 样式属于组件私有资源）
- **`@import` 不追加属性**：与 Vue scoped 行为一致，scss/less 编译内联时也不追加
- **多份 scoped 资源**会给出构建 warning，提示书写顺序 / 优先级可能互相覆盖（可关）

## 配置项

```ts
jsxScoped({
  warnMultiScopedImport: true,      // 多份 scoped 样式的覆盖提醒
  scopeHashLength: 8,               // hash 位数
  componentScoped: true,            // 给自定义组件注入 scopedId
  scopedIdAttributeName: 'scopedId',
  directScopedAttributeName: 'direct-scoped',
})
```
:::
:::tab
## 文档与示例

![文档站「完整源码（docs/demo）」一节](https://static.10coding.com/works/assets/cover-jsx-scoped.png)

文档站上有真实渲染的示例页，四张同名卡片就在页面里跑，下面直接贴了 `docs/demo` 的完整源码。

- 文档：<https://aliuyilin.github.io/jsx-scoped/>
- 示例页：<https://aliuyilin.github.io/jsx-scoped/examples.html>
- 源码：<https://github.com/ALiuYiLin/jsx-scoped>

## 仓库结构

- `packages/babel` → `@10coding/plugin-jsx-scoped`：给 JSX 元素注入 `data-v-{hash}`
- `packages/postcss` → `@10coding/postcss-jsx-scoped`：给选择器追加 `[data-v-{hash}]`
- `packages/vite` → `@10coding/vite-plugin-jsx-scoped`：主入口，串起上面两者 + scss/less 预处理
- `playground/react`、`playground/solid`、`playground/vue`：三套可直接跑的例子
- `docs/`：文档站（VitePress React）

## 本地跑一遍

```bash
pnpm install
pnpm build            # 构建三个包
pnpm demo             # React 示例
pnpm demo:solid       # Solid 示例
pnpm demo:vue         # Vue JSX 示例
pnpm test             # babel / postcss 单测
```

## 发布

三个包用 changesets 管理版本，示例应用不参与发布：

```bash
pnpm changeset   # 写变更集
pnpm release     # 预构建 → 升版本 → 发 npm + 打 tag
```
:::
::::
