export default defineNuxtConfig({
  compatibilityDate: '2026-12-05',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint'],
  routeRules: {
    // 验证页只在浏览器跑（Worker 编译）
    '/md-demo': { ssr: false },
  },
  css: ['~/assets/css/vibework.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      meta: [{ name: 'theme-color', content: '#1da350' }],
      link: [{ rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
    },
  },
  nitro: {
    // @collected-works/mdit-render 以 TS 源码直出：不能被 Nitro 当成外部依赖，
    // 否则生产环境会由 Node 直接 import .ts 而报错。
    externals: {
      inline: ['@collected-works/mdit-render'],
    },
  },
})
