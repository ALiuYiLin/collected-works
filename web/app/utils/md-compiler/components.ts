import type { Component } from 'vue'

/**
 * md 里允许 import 的项目组件白名单。
 *
 * 形状与 `@components/<kebab-name>` 对应；值为动态 import，保证组件来自应用自己的模块图
 * （与页面共用同一个 Vue 实例）。
 */
export const componentModules: Record<string, () => Promise<{ default: Component }>> = {
  '@components/cover-art': () => import('~/components/CoverArt.vue'),
  '@components/product-card': () => import('~/components/ProductCard.vue'),
  '@components/brand-mark': () => import('~/components/BrandMark.vue'),
  '@components/platform-badges': () => import('~/components/PlatformBadges.vue'),
  '@components/vw-tabs': () => import('~/components/VWTabs.vue'),
}

export function isComponentSpecifier(spec: string): boolean {
  return spec.startsWith('@components/')
}
