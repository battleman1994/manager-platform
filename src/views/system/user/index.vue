<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePermission } from '@/composables/usePermission'
import { Search, Plus } from '@element-plus/icons-vue'
import type { FormInstance } from 'element-plus'

const { hasPermission } = usePermission()

interface User {
  id: number
  username: string
  nickname: string
  email: string
  role: string
  status: number
  createdAt: string
}

const users = ref<User[]>([
  { id: 1, username: 'admin', nickname: '超级管理员', email: 'admin@example.com', role: 'admin', status: 1, createdAt: '2026-01-15' },
  { id: 2, username: 'zhangsan', nickname: '张三', email: 'zhangsan@example.com', role: 'editor', status: 1, createdAt: '2026-03-20' },
  { id: 3, username: 'lisi', nickname: '李四', email: 'lisi@example.com', role: 'viewer', status: 0, createdAt: '2026-05-10' },
])

// 搜索
const searchKeyword = ref('')
const filteredUsers = ref<User[]>([...users.value])

function handleSearch() {
  filteredUsers.value = users.value.filter(
    (u) => u.username.includes(searchKeyword.value) || u.nickname.includes(searchKeyword.value),
  )
}

// 新增/编辑弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('新增用户')
const isEditing = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  id: 0,
  username: '',
  nickname: '',
  email: '',
  role: 'viewer',
  status: 1,
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  email: [{ required: true, type: 'email' as const, message: '请输入有效邮箱', trigger: 'blur' }],
}

function handleCreate() {
  dialogTitle.value = '新增用户'
  isEditing.value = false
  Object.assign(form, { id: 0, username: '', nickname: '', email: '', role: 'viewer', status: 1 })
  dialogVisible.value = true
}

function handleEdit(user: User) {
  dialogTitle.value = '编辑用户'
  isEditing.value = true
  Object.assign(form, { ...user })
  dialogVisible.value = true
}

function handleDelete(user: User) {
  ElMessageBox.confirm(`确定删除用户「${user.nickname}」吗？`, '提示', { type: 'warning' })
    .then(() => {
      users.value = users.value.filter((u) => u.id !== user.id)
      filteredUsers.value = filteredUsers.value.filter((u) => u.id !== user.id)
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

function handleSubmit() {
  formRef.value?.validate((valid) => {
    if (!valid) return
    if (isEditing.value) {
      const idx = users.value.findIndex((u) => u.id === form.id)
      if (idx !== -1) Object.assign(users.value[idx], { ...form })
      ElMessage.success('修改成功')
    } else {
      const newUser: User = {
        ...form,
        id: Date.now(),
        createdAt: new Date().toISOString().slice(0, 10),
      }
      users.value.unshift(newUser)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    handleSearch()
  })
}
</script>

<template>
  <div>
    <!-- 搜索 & 操作栏 -->
    <el-card class="mb-4">
      <div class="flex-between">
        <div class="flex items-center gap-3">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索用户名 / 昵称"
            clearable
            class="w-240px"
            @input="handleSearch"
          />
          <el-button type="primary" @click="handleSearch">
            <el-icon class="mr-1"><Search /></el-icon> 搜索
          </el-button>
        </div>
        <!-- 新增按钮 → 仅 system:user:create 权限可见 -->
        <el-button
          v-if="hasPermission('system:user:create')"
          type="primary"
          @click="handleCreate"
        >
          <el-icon class="mr-1"><Plus /></el-icon> 新增用户
        </el-button>
      </div>
    </el-card>

    <!-- 表格 -->
    <el-card>
      <el-table :data="filteredUsers" stripe border>
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="nickname" label="昵称" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="role" label="角色" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.role === 'admin' ? 'danger' : row.role === 'editor' ? 'warning' : 'info'" size="small">
              {{ row.role === 'admin' ? '管理员' : row.role === 'editor' ? '编辑者' : '观察者' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="120" align="center" />
        <!-- 操作列 → 每个按钮独立权限控制 -->
        <el-table-column label="操作" width="160" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="hasPermission('system:user:edit')"
              text
              type="primary"
              size="small"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="hasPermission('system:user:delete')"
              text
              type="danger"
              size="small"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="form.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" class="w-full">
            <el-option label="观察者" value="viewer" />
            <el-option label="编辑者" value="editor" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
