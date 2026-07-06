import { request } from '@/api/request'
import type { PermissionCode } from '@/types/permission'

export interface Permission {
  id: number
  code: PermissionCode
  label: string
  module: string
  description: string
  sort: number
}

export const permissionModules = [
  { value: 'dashboard', label: '仪表盘' },
  { value: 'system:user', label: '用户管理' },
  { value: 'system:role', label: '角色管理' },
  { value: 'system:permission', label: '权限管理' },
  { value: 'system:task', label: '定时任务' },
]

export function getPermissions(): Promise<Permission[]> {
  return request.get<Permission[]>('/permissions')
}

export function createPermission(data: Omit<Permission, 'id'>): Promise<unknown> {
  return request.post('/permissions', data)
}

export function updatePermission(id: number, data: Partial<Permission>): Promise<unknown> {
  return request.put(`/permissions/${id}`, data)
}

export function deletePermission(id: number): Promise<unknown> {
  return request.delete(`/permissions/${id}`)
}
