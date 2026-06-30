import { request } from '@/api/request'

export interface LoginParams {
  username: string
  password: string
}

export interface UserInfo {
  id: number
  username: string
  nickname: string
  avatar: string
  roles: string[]
}

export function login(params: LoginParams) {
  return request.post<{ token: string }>('/auth/login', params)
}

export function getUserInfo() {
  return request.get<UserInfo>('/user/info')
}
