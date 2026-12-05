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
  checks?: string[]
  perks?: HomePerk[]
  featuredTitle?: string
  featuredLede?: string
  closingTitle?: string
  closingLede?: string
  closingLink?: LinkItem
}

export interface FooterTextLink {
  text: string
  link?: string
}

export interface FooterBar {
  copyright?: string | FooterTextLink
  beian?: string | FooterTextLink
  links?: LinkItem[]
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

export const siteConfig: SiteConfig = {
  brand: 'Collected Works',
  logoLink: '/',
  nav: [
    { text: '首页', link: '/' },
    { text: '全部作品', link: '/works' },
  ],
  socialLinks: [
    { icon: 'github', link: 'https://github.com/ATQQ/vibe-works', ariaLabel: 'GitHub' },
    { icon: 'x', link: 'https://x.com', ariaLabel: 'X' },
  ],
  footerNote: '作品展示与介绍。数据来自 /api/works。',
  footerColumns: [
    {
      title: '目录',
      links: [
        { text: '首页', link: '/' },
        { text: '全部作品', link: '/works' },
      ],
    },
    {
      title: '接口',
      links: [
        { text: '作品列表', link: '/api/works' },
        { text: '作品详情', link: '/api/works/lantern-type' },
      ],
    },
  ],
  footerChannelsLabel: '关注我',
  footerChannels: [
    { icon: 'wechat', label: '公众号', qrContent: 'https://example.com/wechat', qrTitle: '扫码关注' },
    { icon: 'bilibili', label: 'Bilibili', link: 'https://space.bilibili.com' },
    { icon: 'zhihu', label: '知乎', link: 'https://www.zhihu.com' },
  ],
  footerBar: {
    copyright: { text: '© 2026 Collected Works' },
  },
  home: {
    eyebrow: 'Collected Works · 作品目录',
    title: '把做过的事，收进一个能慢慢翻的目录',
    lede: '产品、设计、写作与实验都在这里。列表由 /api/works 提供，首屏在服务端渲染。',
    primary: { text: '全部作品', link: '/works' },
    secondary: { text: '看看接口', link: '/api/works' },
    checks: ['服务端渲染', 'API 驱动', '深浅色主题'],
    perks: [
      { title: '按分类与标签找', text: '目录页支持关键词搜索、分类与标签三重过滤。', icon: 'filter' },
      { title: '每件作品都有详情', text: '详情页从 /api/works/:id 取数，包含平台、标签与正文。', icon: 'doc' },
      { title: '首屏直出', text: '数据在服务端取好再渲染，首屏 HTML 里就有内容。', icon: 'play' },
      { title: '一个数据源', text: '换数据库时只改 server/utils，页面与接口都不用动。', icon: 'shield' },
    ],
    featuredTitle: '精选作品',
    featuredLede: '按 featured 权重排序，数字越小越靠前。',
    closingTitle: '想一起做点什么？',
    closingLede: '把想法写成一句话，剩下的交给时间。',
    closingLink: { text: '浏览全部作品', link: '/works' },
  },
}
