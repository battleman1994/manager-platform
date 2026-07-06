import { request } from '@/api/request'

export interface Role {
  id: number
  name: string
  code: string
  description: string
}

export function getRoles(): Promise<Role[]> {
  return request.get<Role[]>('/roles')
}

export function createRole(data: Omit<Role, 'id'>): Promise<unknown> {
  return request.post('/roles', data)
}

export function updateRole(id: number, data: Partial<Role>): Promise<unknown> {
  return request.put(`/roles/${id}`, data)
}

export function deleteRole(id: number): Promise<unknown> {
  return request.delete(`/roles/${id}`)
}

export function getRolePermissions(roleId: number): Promise<string[]> {
  return request.get<string[]>(`/roles/${roleId}/permissions`)
}

export function assignRolePermissions(roleId: number, permissionCodes: string[]): Promise<unknown> {
  return request.put(`/roles/${roleId}/permissions`, { permissionCodes })
}
