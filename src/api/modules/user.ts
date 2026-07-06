import { request } from '@/api/request'

export interface UserInfo {
  id: number
  username: string
  nickname: string
  email: string
  avatar: string
  status: number
  roles?: string[]
  permissions?: string[]
}

export interface LoginParams {
  username: string
  password: string
}

export interface LoginResult {
  token: string
  userInfo: UserInfo
}

export function login(params: LoginParams): Promise<LoginResult> {
  return request.post<LoginResult>('/auth/login', params)
}

export function getUserInfo(): Promise<UserInfo> {
  return request.get<UserInfo>('/auth/info')
}

export function getUsers(params?: { keyword?: string; page?: number; size?: number }) {
  return request.get<{ total: number; records: UserInfo[] }>('/users', params as Record<string, unknown>)
}

export function createUser(data: Partial<UserInfo> & { password: string }) {
  return request.post('/users', data)
}

export function updateUser(id: number, data: Partial<UserInfo>) {
  return request.put(`/users/${id}`, data)
}

export function deleteUser(id: number) {
  return request.delete(`/users/${id}`)
}

export function assignUserRoles(userId: number, roleIds: number[]) {
  return request.put(`/users/${userId}/roles`, { roleIds })
}
