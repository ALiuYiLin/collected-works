import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { loadSiteConfig, siteConfigKey } from './utils/site'
import { themeBoot } from './utils/theme-mode'
import '@/assets/css/vibework.css'

themeBoot()

loadSiteConfig().then((site) => {
  const app = createApp(App)
  app.provide(siteConfigKey, site)
  app.use(createPinia())
  app.use(router)
  app.mount('#app')
})
