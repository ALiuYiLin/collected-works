import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-05',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint'],
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      // nitropack 依赖 unctx@2、@nuxt/kit 依赖 unctx@3，两份副本会让 Vite 在
      // 同一模块上出现「先 external 后 bundle」的冲突，这里强制用同一份。
      dedupe: ['unctx'],
    },
  },
})
