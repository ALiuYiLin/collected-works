import fallback from '../../../works/site.json'
import type { SiteConfig } from '@/types/site'
import { devAssetProxy } from '@/utils/dev-assets'
import { fetchJson } from './http'

/** 构建时内联的兜底配置，运行时会被数据源上的 site.json 覆盖 */
export const defaultSiteConfig = fallback as unknown as SiteConfig

export function mergeSiteConfig(raw: Partial<SiteConfig>): SiteConfig {
  return {
    ...defaultSiteConfig,
    ...raw,
    home: { ...defaultSiteConfig.home, ...(raw.home ?? {}) },
  }
}

/** 读取数据源根目录的 site.json；失败时回退到构建时配置 */
export async function fetchSiteConfig(): Promise<SiteConfig> {
  try {
    return devAssetProxy(mergeSiteConfig(await fetchJson<Partial<SiteConfig>>('/site.json')))
  } catch {
    return devAssetProxy(defaultSiteConfig)
  }
}
