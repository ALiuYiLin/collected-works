# @collected-works/mdit-remote

可**远程载入**的模块：一组自包含的 Vue 组件 + 工具函数。
构建产物是单个 ESM 文件（`dist/index.js` + `dist/index.d.ts`），`vue` 作为 external，由宿主用 import map 提供。

## 里面有什么

| 导出 | 类型 | 说明 |
| --- | --- | --- |
| `CoverArt` | 组件 | 作品封面（wireframe / 图片 / 图标），props：`title` / `caption` / `accent` / `cover` / `icon` |
| `BrandMark` | 组件 | 站点标记，props：`src` / `alt`（无 `src` 时用内置 SVG） |
| `PlatformBadges` | 组件 | 平台徽章，props：`platforms`（字符串或 `{ label, icon, src, svg }`），内置别名表 |
| `ProductCard` | 组件 | 作品卡片，props：`item`（`RemoteWork`）/ `variant`（`full` \| `mini`）/ `linkComponent`（默认 `a`，Nuxt 传 `NuxtLink`） |
| `VWTabs` | 组件 | 内容 Tab，props：`tabs`（`RemoteTab[]`，`{ title, html }`） |
| `RemoteBadge` | 组件 | 胶囊徽章，props：`text` / `tone`（`primary` \| `info` \| `warn`） |
| `RemoteCounter` | 组件 | 加减计数器，props：`start` / `step` / `label` |
| `formatDate` | 函数 | `formatDate(input, locale?)` → `YYYY-MM-DD` |
| `slugify` | 函数 | 标题 slug（与 mdit-render 的 anchor 规则一致） |
| `resolvePlatforms` | 函数 | 平台别名 → 图标徽章（`/platforms/*.svg`） |
| `remoteInfo` | 常量 | `{ name, version, exports }`，宿主可自检 |

产物只有 JS，没有独立 `style.css`：`RemoteBadge` / `RemoteCounter` 用内联样式；其余组件依赖 `.vw-*` 主题类，远程包会把这套样式作为字符串内联进 bundle，并在首次 import 时注入 `<style data-mdit-remote-styles>`，因此 md 岛屿不需要宿主额外加载 CSS。

> `CoverArt` / `ProductCard` / `VWTabs` / `PlatformBadges` 依赖宿主提供主题 CSS 与 `/platforms/*.svg`（本仓库的 `web/app/assets/css/vibework.css` 与 `web/public/platforms/`）。

## 构建

```bash
pnpm -C packages/mdit-remote build     # 或根目录 pnpm build:remote
```

产物：

```
dist/index.js       # ESM，vue external
dist/index.d.ts     # 类型（含 .vue 的声明）
dist/index.js.map
```

## 在浏览器里用（CDN + import map）

```html
<script type="importmap">
{
  "imports": {
    "vue": "https://cdn.jsdelivr.net/npm/vue@3.5.47/dist/vue.esm-browser.prod.js",
    "@collected-works/mdit-remote": "https://cdn.example.com/mdit-remote/0.1.0/index.js"
  }
}
</script>

<script type="module">
  import { createApp, h } from 'vue'
  import { RemoteBadge, RemoteCounter, formatDate } from '@collected-works/mdit-remote'

  createApp({
    render: () => h('div', null, [
      h(RemoteCounter, { start: 3 }),
      h(RemoteBadge, { text: formatDate(new Date()) }),
    ]),
  }).mount('#app')
</script>
```

要点：

- `vue` **必须**映射到与 `index.js` 期望一致的版本（当前 3.5.47），否则运行时 helper 不匹配。
- 同一页面只用一份 `vue` import map 条目；多个远程模块共用它。
- 远程模块更新要换 URL（带版本号或内容 hash），旧 URL 保持 `immutable` 缓存。
- 与宿主共用 same Vue 实例时，`vue` 映射到宿主的运行时 URL 即可（而不是 CDN 上的另一份）。

## 后续

- 发布：把 `private` 去掉、补 `publishConfig`，或直接把 `dist/` 上传到对象存储 + CDN。
- 浏览器端 markdown 编译链路接入：`/md-demo` 里的组件白名单可以逐步换成从本模块 import。
