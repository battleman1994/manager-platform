<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { usePermission } from '@/composables/usePermission'
import type { MenuItem } from '@/types/permission'
import {
  Monitor,
  DataAnalysis,
  Setting,
  User,
  UserFilled,
  Lock,
  ArrowDown,
  Edit,
  SwitchButton,
  Clock,
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const { hasPermission } = usePermission()

// 图标名称 → 组件映射
const iconMap: Record<string, unknown> = {
  'i-ep-monitor': Monitor,
  'i-ep-data-analysis': DataAnalysis,
  'i-ep-setting': Setting,
  'i-ep-user': User,
  'i-ep-user-filled': UserFilled,
  'i-ep-lock': Lock,
  'i-ep-arrow-down': ArrowDown,
  'i-ep-edit': Edit,
  'i-ep-switch-button': SwitchButton,
  'i-ep-clock': Clock,
}

// 完整菜单结构（含权限码）
const allMenus: MenuItem[] = [
  {
    path: '/dashboard',
    title: '仪表盘',
    icon: 'i-ep-data-analysis',
    permission: 'dashboard:view',
  },
  {
    path: '/system',
    title: '系统管理',
    icon: 'i-ep-setting',
    permission: undefined,
    children: [
      {
        path: '/system/user',
        title: '用户管理',
        icon: 'i-ep-user',
        permission: 'system:user:view',
      },
      {
        path: '/system/role',
        title: '角色管理',
        icon: 'i-ep-user-filled',
        permission: 'system:role:view',
      },
      {
        path: '/system/permission',
        title: '权限管理',
        icon: 'i-ep-lock',
        permission: 'system:permission:view',
      },
      {
        path: '/system/task',
        title: '定时任务',
        icon: 'i-ep-clock',
        permission: 'system:task:view',
      },
    ],
  },
]

// 根据权限过滤菜单
function filterMenus(menus: MenuItem[]): MenuItem[] {
  return menus
    .filter((m) => {
      if (m.children) {
        m.children = filterMenus(m.children)
        return m.children.length > 0
      }
      return m.permission ? hasPermission(m.permission) : true
    })
}

const visibleMenus = computed(() => filterMenus(JSON.parse(JSON.stringify(allMenus))))

const activeMenu = computed(() => {
  const { path } = route
  for (const m of allMenus) {
    if (m.children) {
      if (m.children.some((c) => path.startsWith(c.path))) return m.path
    }
  }
  return path
})

function handleLogout() {
  userStore.logout()
  router.push('/login')
}
</script>

<template>
  <el-container class="h-full">
    <!-- 左侧菜单 -->
    <el-aside width="220px" class="flex flex-col bg-gray-900 text-white">
      <!-- Logo 区域 -->
      <div class="h-16 flex-center gap-2 text-lg font-bold select-none flex-shrink-0 border-b border-gray-700">
        <el-icon size="24"><Monitor /></el-icon>
        <span>Manager</span>
      </div>

      <!-- 菜单 -->
      <el-scrollbar class="flex-1">
        <el-menu
          :default-active="activeMenu"
          :default-openeds="['/system']"
          background-color="#111827"
          text-color="#9ca3af"
          active-text-color="#fff"
          router
        >
          <template v-for="menu in visibleMenus" :key="menu.path">
            <!-- 有子菜单 -->
            <el-sub-menu v-if="menu.children" :index="menu.path">
              <template #title>
                <el-icon v-if="menu.icon" class="mr-2">
                  <component :is="iconMap[menu.icon]" />
                </el-icon>
                <span>{{ menu.title }}</span>
              </template>
              <el-menu-item
                v-for="child in menu.children"
                :key="child.path"
                :index="child.path"
              >
                <el-icon v-if="child.icon" class="mr-2">
                  <component :is="iconMap[child.icon]" />
                </el-icon>
                <span>{{ child.title }}</span>
              </el-menu-item>
            </el-sub-menu>

            <!-- 无子菜单 -->
            <el-menu-item v-else :index="menu.path">
              <el-icon v-if="menu.icon" class="mr-2">
                <component :is="iconMap[menu.icon]" />
              </el-icon>
              <span>{{ menu.title }}</span>
            </el-menu-item>
          </template>
        </el-menu>
      </el-scrollbar>
    </el-aside>

    <!-- 右侧区域 -->
    <el-container>
      <!-- 头部 -->
      <el-header class="bg-white shadow-sm flex-between px-6 border-b border-gray-200">
        <div class="flex items-center gap-3">
          <span class="text-base font-medium text-gray-800">
            {{ route.meta.title ?? 'Manager Platform' }}
          </span>
        </div>

        <!-- 右上角账号信息 -->
        <div class="flex items-center gap-4">
          <el-dropdown trigger="click">
            <span class="cursor-pointer flex items-center gap-2 select-none">
              <el-avatar :size="32">
                <el-icon><UserFilled /></el-icon>
              </el-avatar>
              <span class="text-sm text-gray-700">{{ userStore.userInfo?.nickname ?? 'Admin' }}</span>
              <el-icon class="text-xs text-gray-400"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>
                  <el-icon class="mr-1"><User /></el-icon> 个人中心
                </el-dropdown-item>
                <el-dropdown-item>
                  <el-icon class="mr-1"><Edit /></el-icon> 修改密码
                </el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">
                  <el-icon class="mr-1"><SwitchButton /></el-icon> 退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 主区域 -->
      <el-main class="bg-gray-50">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>
