# @collected-works/mdit-remote

可**远程载入**的模块：一组自包含的 Vue 组件 + 工具函数。
构建产物是单个 ESM 文件（`dist/index.js` + `dist/index.d.ts`），`vue` 作为 external，由宿主用 import map 提供。

## 里面有什么

| 导出 | 类型 | 说明 |
| --- | --- | --- |
| `RemoteBadge` | 组件 | 胶囊徽章，props：`text` / `tone`（`primary` \| `info` \| `warn`） |
| `RemoteCounter` | 组件 | 加减计数器，props：`start` / `step` / `label` |
| `formatDate` | 函数 | `formatDate(input, locale?)` → `YYYY-MM-DD` |
| `slugify` | 函数 | 标题 slug（与 mdit-render 的 anchor 规则一致） |
| `remoteInfo` | 常量 | `{ name, version, exports }`，宿主可自检 |

组件不依赖任何主题 CSS（样式内联），所以产物只有 JS，没有 `style.css` 需要额外加载。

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
