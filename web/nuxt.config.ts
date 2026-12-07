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
  css: ['~/assets/css/vibework.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      meta: [{ name: 'theme-color', content: '#1da350' }],
      link: [{ rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
    },
  },
  // 纯前端：数据直接从 OSS（经 ESA/CDN）读取，没有后端接口
  ssr: false,
  runtimeConfig: {
    public: {
      // OSS 经 ESA/CDN 暴露后的站点根地址；留空表示同源
      worksBaseUrl: process.env.NUXT_PUBLIC_WORKS_BASE_URL || '',
    },
  },
})
