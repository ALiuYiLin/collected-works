import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { themeBoot } from './utils/theme-mode'
import '@/assets/css/vibework.css'

themeBoot()

createApp(App).use(router).mount('#app')
