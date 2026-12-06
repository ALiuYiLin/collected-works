export default defineNuxtConfig({
  compatibilityDate: '2026-12-05',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint'],
  routeRules: {
    // 管理页只在浏览器渲染：避免表单/会话在 SSR 与 hydration 间不一致
    '/admin/**': { ssr: false },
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
  runtimeConfig: {
    // 由环境变量覆盖：NUXT_GITHUB_CLIENT_ID / NUXT_GITHUB_CLIENT_SECRET / NUXT_SESSION_PASSWORD
    githubClientId: '',
    githubClientSecret: '',
    // 管理员 GitHub 数字 ID（逗号分隔）；代码里不写死账号
    adminGithubIds: '',
    // S3 私有 bucket：配置齐了就从对象存储读作品数据，否则回退本地文件
    s3Endpoint: '',
    s3Region: 'auto',
    s3Bucket: '',
    s3AccessKeyId: '',
    s3SecretAccessKey: '',
    s3Prefix: 'collected-works',
    s3ForcePathStyle: 'false',
    sessionPassword:
      process.env.NUXT_SESSION_PASSWORD
      || (process.env.NODE_ENV === 'production' ? '' : 'dev-insecure-session-password-please-change-32'),
  },
})
