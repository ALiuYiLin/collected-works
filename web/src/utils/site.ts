import type { InjectionKey } from 'vue'
import { inject } from 'vue'
import { devAssetProxy } from '@/utils/dev-assets'
import fallback from '../../../works/site.json'
import type { FooterChannel } from './channels'

export interface LinkItem {
  text: string
  link: string
}

export interface SocialLink {
  icon: string | { svg?: string; src?: string }
  link: string
  ariaLabel?: string
}

export interface HomePerk {
  title: string
  text: string
  /** filter | doc | play | shield | link | chat */
  icon?: string
}

export interface HomeCopy {
  eyebrow?: string
  title?: string
  lede?: string
  primary?: LinkItem
  secondary?: LinkItem
  perks?: HomePerk[]
  featuredTitle?: string
  featuredLede?: string
  closingTitle?: string
  closingLede?: string
  closingLink?: LinkItem
}

export type FooterBarLink = LinkItem

export interface FooterTextLink {
  text: string
  link?: string
}

export interface FooterBar {
  copyright?: string | FooterTextLink
  beian?: string | FooterTextLink
  links?: FooterBarLink[]
}

export interface FooterContact {
  title?: string
  qrImage?: string
  qrContent?: string
  note?: string
}

export interface SiteConfig {
  brand: string
  logo?: string
  logoLink: string
  nav: LinkItem[]
  socialLinks: SocialLink[]
  footerNote: string
  footerColumns: { title: string; links: LinkItem[] }[]
  footerChannelsLabel: string
  footerChannels: FooterChannel[]
  footerBar: FooterBar
  footerContact?: FooterContact
  home: HomeCopy
}

/** 本地兜底配置（构建时内联站点根 site.json）；运行时会被 OSS 上的 site.json 覆盖 */
export const defaultSiteConfig = fallback as unknown as SiteConfig

export const siteConfigKey: InjectionKey<SiteConfig> = Symbol('site-config')

export function mergeSiteConfig(raw: Partial<SiteConfig>): SiteConfig {
  return {
    ...defaultSiteConfig,
    ...raw,
    home: { ...defaultSiteConfig.home, ...(raw.home ?? {}) },
  }
}

/** 从数据源根读取 site.json（失败时回退到内联配置） */
export async function loadSiteConfig(): Promise<SiteConfig> {
  const base = import.meta.env.DEV
    ? ''
    : (import.meta.env.VITE_WORKS_BASE_URL ?? '').replace(/\/+$/, '')

  try {
    const response = await fetch(`${base}/site.json`, { cache: 'no-store' })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return devAssetProxy(mergeSiteConfig((await response.json()) as Partial<SiteConfig>))
  } catch {
    return devAssetProxy(defaultSiteConfig)
  }
}

export function useSiteConfig(): SiteConfig {
  return inject(siteConfigKey, defaultSiteConfig)
}
