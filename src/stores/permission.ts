import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { PermissionCode } from '@/types/permission'

export const usePermissionStore = defineStore('permission', () => {
  const role = ref<string>('')
  const permissions = ref<PermissionCode[]>([])

  const isAdmin = computed(() => role.value === 'admin')

  function hasPermission(code: PermissionCode): boolean {
    if (isAdmin.value) return true
    return permissions.value.includes(code)
  }

  // 是否拥有列表中任一权限
  function hasAnyPermission(codes: PermissionCode[]): boolean {
    if (isAdmin.value) return true
    return codes.some((c) => permissions.value.includes(c))
  }

  // 是否拥有列表中全部权限
  function hasAllPermissions(codes: PermissionCode[]): boolean {
    if (isAdmin.value) return true
    return codes.every((c) => permissions.value.includes(c))
  }

  function setPermissions(perms: PermissionCode[], roleName: string) {
    permissions.value = perms
    role.value = roleName
  }

  function clearPermissions() {
    permissions.value = []
    role.value = ''
  }

  return {
    role,
    permissions,
    isAdmin,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    setPermissions,
    clearPermissions,
  }
})
