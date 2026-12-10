import type { SiteConfig } from '@/types/site'
import { useSiteStore } from '@/stores/site'

/** 站点配置（启动时已由 main.ts 加载） */
export function useSiteConfig(): SiteConfig {
  return useSiteStore().config
}
