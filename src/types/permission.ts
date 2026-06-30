// 权限码（动态字符串，由权限管理页面统一维护）
export type PermissionCode = string

// 路由元信息扩展
declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    icon?: string
    permission?: PermissionCode
    hidden?: boolean
  }
}

export interface MenuItem {
  path: string
  title: string
  icon?: string
  permission?: PermissionCode
  children?: MenuItem[]
}
