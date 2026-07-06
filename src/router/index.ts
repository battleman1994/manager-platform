import { createRouter, createWebHistory } from 'vue-router'
import { usePermissionStore } from '@/stores/permission'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/login/index.vue'),
      meta: { title: '登录', hidden: true },
    },
    {
      path: '/',
      component: () => import('@/layouts/default.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('@/views/dashboard/index.vue'),
          meta: { title: '仪表盘', permission: 'dashboard:view' },
        },
        {
          path: 'system/user',
          name: 'SystemUser',
          component: () => import('@/views/system/user/index.vue'),
          meta: { title: '用户管理', permission: 'system:user:view' },
        },
        {
          path: 'system/role',
          name: 'SystemRole',
          component: () => import('@/views/system/role/index.vue'),
          meta: { title: '角色管理', permission: 'system:role:view' },
        },
        {
          path: 'system/permission',
          name: 'SystemPermission',
          component: () => import('@/views/system/permission/index.vue'),
          meta: { title: '权限管理', permission: 'system:permission:view' },
        },
        {
          path: 'system/task',
          name: 'SystemTask',
          component: () => import('@/views/system/task/index.vue'),
          meta: { title: '定时任务', permission: 'system:task:view' },
        },
      ],
    },
    {
      path: '/403',
      name: 'Forbidden',
      component: () => import('@/views/error/403.vue'),
      meta: { title: '无权限', hidden: true },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/views/error/404.vue'),
      meta: { title: '页面不存在', hidden: true },
    },
  ],
})

// 白名单路由（无需登录）
const whiteList = ['/login', '/403', '/404']

router.beforeEach(async (to, _from, next) => {
  // 设置标题
  document.title = `Manager Platform - ${to.meta.title ?? ''}`

  const token = localStorage.getItem('token')
  const permStore = usePermissionStore()
  const userStore = useUserStore()

  if (whiteList.includes(to.path)) {
    return next()
  }

  if (!token) {
    // 未登录，跳登录页
    return next(`/login?redirect=${to.path}`)
  }

  // 已登录但权限未初始化 → 根据用户角色初始化权限
  if (!permStore.role) {
    // 如果用户信息未加载，先构造 mock 数据
    if (!userStore.userInfo) {
      userStore.userInfo = {
        id: 1,
        username: 'admin',
        nickname: '超级管理员',
        avatar: '',
        email: '',
        status: 1,
        roles: ['admin'],
      }
    }
    await userStore.initPermissions()
  }

  // 路由权限校验
  const requiredPerm = to.meta.permission
  if (requiredPerm && !permStore.hasPermission(requiredPerm)) {
    return next('/403')
  }

  next()
})

export default router
