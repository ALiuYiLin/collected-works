import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-05',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint'],
  hooks: {
    // 页面文件用具体名字（Home/Works/WorkDetail/MdDemo），URL 在这里显式映射
    'pages:extend'(pages) {
      const named = new Set(['Home.vue', 'Works.vue', 'WorkDetail.vue', 'MdDemo.vue'])
      const isNamed = (page: { file?: string }) => {
        const file = String(page.file ?? '').replace(/\\/g, '/')
        return [...named].some((name) => file.endsWith('/' + name))
      }

      for (let i = pages.length - 1; i >= 0; i -= 1) {
        const current = pages[i]
        if (current && isNamed(current)) pages.splice(i, 1)
      }

      const page = (name: string, path: string, file: string) => ({
        name,
        path,
        file: fileURLToPath(new URL('./app/pages/' + file, import.meta.url)),
      })

      pages.push(
        page('home', '/', 'Home.vue'),
        page('works', '/works', 'Works.vue'),
        page('work-detail', '/works/:id', 'WorkDetail.vue'),
        page('md-demo', '/md-demo', 'MdDemo.vue'),
      )
    },
  },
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
