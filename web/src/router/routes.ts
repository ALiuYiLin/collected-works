import type { RouteRecordRaw } from 'vue-router'
import NotFound from '@/components/NotFound.vue'
import HomeView from '@/views/HomeView.vue'
import MdDemoView from '@/views/MdDemoView.vue'
import WorkDetailView from '@/views/WorkDetailView.vue'
import WorksView from '@/views/WorksView.vue'

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/works', name: 'works', component: WorksView },
  { path: '/works/:id', name: 'work-detail', component: WorkDetailView },
  { path: '/md-demo', name: 'md-demo', component: MdDemoView },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFound },
]
