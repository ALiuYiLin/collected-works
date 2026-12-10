import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { themeBoot } from '@/composables/useThemeMode'
import { useSiteStore } from '@/stores/site'
import '@/assets/css/vibework.css'

themeBoot()

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

useSiteStore(pinia)
  .load()
  .finally(() => app.mount('#app'))
