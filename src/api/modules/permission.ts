import type { PermissionCode } from '@/types/permission'

export interface Permission {
  code: PermissionCode
  label: string
  module: string
  description: string
  sort: number
}

// Mock 数据：所有权限定义
let permissions: Permission[] = [
  { code: 'dashboard:view', label: '仪表盘查看', module: 'dashboard', description: '查看仪表盘页面', sort: 1 },

  { code: 'system:user:view', label: '用户查看', module: 'system:user', description: '查看用户列表', sort: 20 },
  { code: 'system:user:create', label: '用户新增', module: 'system:user', description: '创建新用户', sort: 21 },
  { code: 'system:user:edit', label: '用户编辑', module: 'system:user', description: '修改用户信息', sort: 22 },
  { code: 'system:user:delete', label: '用户删除', module: 'system:user', description: '删除用户', sort: 23 },

  { code: 'system:role:view', label: '角色查看', module: 'system:role', description: '查看角色列表', sort: 30 },
  { code: 'system:role:create', label: '角色新增', module: 'system:role', description: '创建新角色', sort: 31 },
  { code: 'system:role:edit', label: '角色编辑', module: 'system:role', description: '修改角色信息', sort: 32 },
  { code: 'system:role:delete', label: '角色删除', module: 'system:role', description: '删除角色', sort: 33 },

  { code: 'system:permission:view', label: '权限查看', module: 'system:permission', description: '查看权限列表', sort: 40 },
  { code: 'system:permission:create', label: '权限新增', module: 'system:permission', description: '创建新权限', sort: 41 },
  { code: 'system:permission:edit', label: '权限编辑', module: 'system:permission', description: '修改权限定义', sort: 42 },
  { code: 'system:permission:delete', label: '权限删除', module: 'system:permission', description: '删除权限定义', sort: 43 },
  { code: 'system:task:view', label: '任务查看', module: 'system:task', description: '查看定时任务列表', sort: 50 },
  { code: 'system:task:create', label: '任务新增', module: 'system:task', description: '创建新定时任务', sort: 51 },
  { code: 'system:task:edit', label: '任务编辑', module: 'system:task', description: '修改定时任务', sort: 52 },
  { code: 'system:task:delete', label: '任务删除', module: 'system:task', description: '删除定时任务', sort: 53 },
]

// 所有可用模块
export const permissionModules = [
  { value: 'dashboard', label: '仪表盘' },
  { value: 'system:user', label: '用户管理' },
  { value: 'system:role', label: '角色管理' },
  { value: 'system:permission', label: '权限管理' },
  { value: 'system:task', label: '定时任务' },
]

export function getPermissions(): Promise<Permission[]> {
  return Promise.resolve([...permissions])
}

export function createPermission(data: Omit<Permission, 'sort'> & { sort?: number }): Promise<Permission> {
  const perm: Permission = {
    ...data,
    sort: data.sort ?? permissions.length + 1,
  }
  permissions.push(perm)
  return Promise.resolve(perm)
}

export function updatePermission(code: string, data: Partial<Omit<Permission, 'code'>>): Promise<Permission | null> {
  const idx = permissions.findIndex((p) => p.code === code)
  if (idx === -1) return Promise.resolve(null)
  permissions[idx] = { ...permissions[idx], ...data }
  return Promise.resolve(permissions[idx])
}

export function deletePermission(code: string): Promise<boolean> {
  const idx = permissions.findIndex((p) => p.code === code)
  if (idx === -1) return Promise.resolve(false)
  permissions.splice(idx, 1)
  return Promise.resolve(true)
}
