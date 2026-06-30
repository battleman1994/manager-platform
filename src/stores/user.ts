import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginApi, getUserInfo, type UserInfo } from '@/api/modules/user'
import { usePermissionStore } from '@/stores/permission'
import type { PermissionCode } from '@/types/permission'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') ?? '')
  const userInfo = ref<UserInfo | null>(null)

  async function login(username: string, password: string) {
    const res = await loginApi({ username, password })
    token.value = res.token
    localStorage.setItem('token', res.token)
  }

  async function fetchUserInfo() {
    userInfo.value = await getUserInfo()
  }

  // 退出登录后提前加载权限（开发阶段用 Mock 数据）
  async function initPermissions() {
    const permStore = usePermissionStore()
    // TODO: 替换为后端 API：GET /user/permissions
    // 当前 Mock 数据便于测试
    if (userInfo.value) {
      const { roles } = userInfo.value
      if (roles.includes('admin')) {
        permStore.setPermissions([], 'admin')
      } else if (roles.includes('editor')) {
        permStore.setPermissions([
          'dashboard:view',
          'system:user:view',
          'system:user:edit',
          'system:role:view',
          'system:permission:view',
          'system:task:view',
        ] as PermissionCode[], 'editor')
      } else {
        permStore.setPermissions(['dashboard:view'] as PermissionCode[], 'viewer')
      }
    }
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    usePermissionStore().clearPermissions()
  }

  return { token, userInfo, login, fetchUserInfo, initPermissions, logout }
})
