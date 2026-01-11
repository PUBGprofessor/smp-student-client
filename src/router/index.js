import { createRouter, createWebHistory } from 'vue-router'

// 布局
import WebLayout from '../layouts/WebLayout.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // =========== 前台路由 (游客可见) ===========
    {
      path: '/',
      component: WebLayout,
      children: [
        // 班级与寝室页面
        { path: 'class', name: 'Class', component: () => import('../views/web/class.vue') },
        { path: 'room', name: 'Room', component: () => import('../views/web/room.vue') },
        { path: 'leave', name: 'Leave', component: () => import('../views/web/leave.vue') },
      ]
    },
    // 管理后台 登录页
    {
      path: '/login',
      component: () => import('../views/web/login.vue')
    },
  ]
})

export default router