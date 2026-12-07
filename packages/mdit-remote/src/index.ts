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
 * import { CoverArt, RemoteCounter, formatDate } from '@collected-works/mdit-remote'
 * ```
 *
 * 注意：`CoverArt` / `ProductCard` / `VWTabs` 沿用站点的 `.vw-*` 主题类，
 * 宿主需要提供对应主题 CSS（本仓库的 `web/app/assets/css/vibework.css`）。
 */
import './styles'

export { default as CoverArt } from './components/CoverArt.vue'
export { default as BrandMark } from './components/BrandMark.vue'
export { default as PlatformBadges } from './components/PlatformBadges.vue'
export { default as ProductCard } from './components/ProductCard.vue'
export { default as VWTabs } from './components/VWTabs.vue'
export { default as RemoteBadge } from './components/RemoteBadge.vue'
export { default as RemoteCounter } from './components/RemoteCounter.vue'

export { formatDate } from './utils/format-date'
export { slugify } from './utils/slugify'
export { resolvePlatform, resolvePlatforms, platformIcons } from './utils/platforms'
export { remoteInfo } from './remote-info'

export type { RemoteInfo } from './remote-info'
export type { RemoteBadgeTone } from './types'
export type { RemoteTab, RemoteWork, PlatformInput } from './remote-types'
export type { PlatformBadge } from './utils/platforms'
