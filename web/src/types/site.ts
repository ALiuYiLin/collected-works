import type { FooterChannel } from '@/utils/channels'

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
  checks?: string[]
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
