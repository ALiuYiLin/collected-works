/**
 * @collected-works/mdit-remote
 *
 * 可远程载入的模块：组件 + 工具函数。构建成单文件 ESM（`dist/index.js`），
 * `vue` 作为 external 由宿主的 import map 提供，方便放到 CDN 上用：
 *
 * ```html
 * <script type="importmap">
 * { "imports": {
 *     "vue": "https://cdn/vue.esm-browser.prod.js",
 *     "@collected-works/mdit-remote": "https://cdn/mdit-remote@0.1.0/index.js"
 * } }
 * </script>
 * ```
 *
 * ```js
 * import { RemoteBadge, RemoteCounter, formatDate } from '@collected-works/mdit-remote'
 * ```
 */
export { default as RemoteBadge } from './components/RemoteBadge.vue'
export { default as RemoteCounter } from './components/RemoteCounter.vue'
export { formatDate } from './utils/format-date'
export { slugify } from './utils/slugify'
export { remoteInfo } from './remote-info'

export type { RemoteInfo } from './remote-info'
export type { RemoteBadgeTone } from './types'
