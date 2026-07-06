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
    userInfo.value = res.userInfo
    initPermissions()
  }

  async function fetchUserInfo() {
    userInfo.value = await getUserInfo()
    initPermissions()
  }

  function initPermissions() {
    const permStore = usePermissionStore()
    if (!userInfo.value) return
    const { roles, permissions } = userInfo.value
    const roleList = roles || []
    const roleName = roleList.length > 0 ? roleList[0] : ''
    if (roleList.includes('admin')) {
      permStore.setPermissions([], 'admin')
    } else {
      permStore.setPermissions((permissions || []) as PermissionCode[], roleName)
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
