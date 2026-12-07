import remoteConfig from '../../remote.config.json'

export interface RemoteModuleEntry {
  version: string
  /** 可以是同源路径（/remote/...）或完整 CDN 地址 */
  url: string
}

/** 允许 md 里 import 的模块（同时用于生成 import map 与校验） */
export const remoteManifest: Record<string, RemoteModuleEntry> = remoteConfig

export const importMap = {
  imports: Object.fromEntries(Object.entries(remoteManifest).map(([spec, entry]) => [spec, entry.url])),
}

export const importMapJson = JSON.stringify(importMap)

export function getRemoteEntry(spec: string): RemoteModuleEntry {
  const entry = remoteManifest[spec]
  if (!entry) throw new Error(`未配置的远程模块：${spec}`)
  return entry
}

export function isRemoteSpecifier(spec: string): boolean {
  return Object.prototype.hasOwnProperty.call(remoteManifest, spec)
}
