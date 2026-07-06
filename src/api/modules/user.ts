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
  permissions?: string[]
}

export interface LoginResult {
  token: string
  userInfo: UserInfo
}

export function login(params: LoginParams) {
  return request.post<LoginResult>('/auth/login', params)
}

export function getUserInfo() {
  return request.get<UserInfo>('/auth/info')
}
