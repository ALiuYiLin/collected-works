import {
  BrandMark,
  CoverArt,
  PlatformBadges,
  ProductCard,
  VWTabs,
} from '@collected-works/mdit-remote'
import { NuxtLink } from '#components'

/**
 * 把远程包里的站点组件注册为全局组件，替代原来的本地副本
 * （`web/app/components/{CoverArt,BrandMark,PlatformBadges,ProductCard,VWTabs}.vue` 已删除）。
 *
 * 同时显式注册 NuxtLink：`ProductCard` 用 `<component :is="'NuxtLink'">` 动态解析，
 * 未注册时会退化成 `<nuxtlink>` 原生标签（点击不跳转）。
 *
 * md 岛屿里的用法不受影响：那边是显式 import，走 import map。
 */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.component('NuxtLink', NuxtLink)
  nuxtApp.vueApp.component('BrandMark', BrandMark)
  nuxtApp.vueApp.component('CoverArt', CoverArt)
  nuxtApp.vueApp.component('PlatformBadges', PlatformBadges)
  nuxtApp.vueApp.component('ProductCard', ProductCard)
  nuxtApp.vueApp.component('VWTabs', VWTabs)
})
