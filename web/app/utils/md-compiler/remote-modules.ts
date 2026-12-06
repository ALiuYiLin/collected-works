import type { Component } from 'vue'

/**
 * 允许在 md 里 import 的远程模块（后续可换成 import map + CDN）。
 *
 * 这些模块由动态 import 加载，值会注入到编译产物的 `__modules[spec]`，
 * 所以产物里不会出现裸 import。
 */
export const remoteModules: Record<string, () => Promise<Record<string, unknown>>> = {
  '@collected-works/mdit-remote': () =>
    import('@collected-works/mdit-remote') as Promise<Record<string, unknown>>,
}

export type ComponentLoader = () => Promise<{ default: Component }>

export function isRemoteModule(spec: string): boolean {
  return spec in remoteModules
}
