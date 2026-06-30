<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref()

const form = reactive({
  username: '',
  password: '',
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

async function handleLogin() {
  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      // Mock 登录：存储 token 并构造用户信息
      localStorage.setItem('token', 'mock-token')
      userStore.token = 'mock-token'

      // Mock 用户信息（根据输入的用户名决定角色）
      const mockUserInfo = {
        id: 1,
        username: form.username,
        nickname: form.username === 'admin' ? '超级管理员' : form.username === 'editor' ? '编辑者' : '观察者',
        avatar: '',
        roles: form.username === 'admin' ? ['admin'] : form.username === 'editor' ? ['editor'] : ['viewer'],
      }
      userStore.userInfo = mockUserInfo

      // 根据角色初始化权限
      await userStore.initPermissions()

      router.push('/dashboard')
    }
  })
}
</script>

<template>
  <div class="min-h-full flex-center bg-gray-100">
    <el-card class="w-400px">
      <h2 class="text-center text-2xl mb-6">Manager Platform</h2>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent="handleLogin">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="w-full" @click="handleLogin">登 录</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>
