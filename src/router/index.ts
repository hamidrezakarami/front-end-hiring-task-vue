import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/upload' },
    { path: '/upload', name: 'Upload', component: () => import('@/pages/upload/Upload.vue') },
    { path: '/list', name: 'List', component: () => import('@/pages/list/List.vue') },
    {
      path: '/mask-item',
      name: 'MaskItem',
      component: () => import('@/pages/maskItem/MaskItem.vue'),
    },
  ],
})

export default router
