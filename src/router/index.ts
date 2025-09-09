import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/upload' },
    { path: '/upload', component: () => import('@/pages/upload/Upload.vue') },
    { path: '/list', component: () => import('@/pages/list/List.vue') },
  ],
})

export default router
