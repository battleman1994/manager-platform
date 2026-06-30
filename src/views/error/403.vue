<script setup lang="ts">
import { WarningFilled } from '@element-plus/icons-vue'
</script>

<template>
  <div class="min-h-full flex-center flex-col bg-gray-100">
    <el-icon size="60" color="#e6a23c" class="mb-4"><WarningFilled /></el-icon>
    <h1 class="text-2xl font-bold mb-2">403</h1>
    <p class="text-gray-500 mb-4">抱歉，您没有权限访问此页面</p>
    <el-button type="primary" @click="$router.push('/dashboard')">返回首页</el-button>
  </div>
</template>
