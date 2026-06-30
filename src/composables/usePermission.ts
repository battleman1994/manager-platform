import { usePermissionStore } from '@/stores/permission'
import type { PermissionCode } from '@/types/permission'

export function usePermission() {
  const store = usePermissionStore()

  return {
    role: store.role,
    permissions: store.permissions,
    isAdmin: store.isAdmin,
    hasPermission: (code: PermissionCode) => store.hasPermission(code),
    hasAnyPermission: (codes: PermissionCode[]) => store.hasAnyPermission(codes),
    hasAllPermissions: (codes: PermissionCode[]) => store.hasAllPermissions(codes),
  }
}
