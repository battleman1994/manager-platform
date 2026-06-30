<script setup lang="ts">
import { Document } from '@element-plus/icons-vue'
</script>

<template>
  <div class="min-h-full flex-center flex-col bg-gray-100">
    <el-icon size="60" class="text-gray-400 mb-4"><Document /></el-icon>
    <h1 class="text-2xl font-bold mb-2">404</h1>
    <p class="text-gray-500 mb-4">页面不存在</p>
    <el-button type="primary" @click="$router.push('/dashboard')">返回首页</el-button>
  </div>
</template>
