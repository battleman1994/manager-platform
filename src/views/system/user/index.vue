<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePermission } from '@/composables/usePermission'
import {
  getUsers, createUser, updateUser, deleteUser,
} from '@/api/modules/user'
import { Search, Plus } from '@element-plus/icons-vue'
import type { FormInstance } from 'element-plus'

const { hasPermission } = usePermission()

interface UserRecord {
  id: number
  username: string
  nickname: string
  email: string
  status: number
  createTime?: string
}

const users = ref<UserRecord[]>([])
const total = ref(0)
const keyword = ref('')
const page = ref(1)
const size = ref(10)

const filteredUsers = computed(() => users.value)

function handleSearch() {
  page.value = 1
  fetchUsers()
}

// CRUD 弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEditing = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  id: 0,
  username: '',
  password: '',
  nickname: '',
  email: '',
  status: 1,
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

function handleCreate() {
  dialogTitle.value = '新增用户'
  isEditing.value = false
  Object.assign(form, { id: 0, username: '', password: '', nickname: '', email: '', status: 1 })
  dialogVisible.value = true
}

function handleEdit(user: UserRecord) {
  dialogTitle.value = '编辑用户'
  isEditing.value = true
  Object.assign(form, { ...user, password: '' })
  // 编辑时密码非必填
  rules.password[0].required = false
  dialogVisible.value = true
}

function handleDelete(user: UserRecord) {
  ElMessageBox.confirm(`确定删除用户「${user.nickname}」吗？`, '提示', { type: 'warning' })
    .then(async () => {
      await deleteUser(user.id)
      await fetchUsers()
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

async function handleSubmit() {
  formRef.value?.validate(async (valid) => {
    if (!valid) return
    const payload: Record<string, unknown> = {
      username: form.username,
      nickname: form.nickname,
      email: form.email,
      status: form.status,
    }
    if (form.password) payload.password = form.password

    if (isEditing.value) {
      await updateUser(form.id, payload as Record<string, unknown>)
      ElMessage.success('修改成功')
    } else {
      await createUser({ ...payload, password: form.password } as Record<string, unknown> & { password: string })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    await fetchUsers()
  })
}

async function fetchUsers() {
  const res = await getUsers({ keyword: keyword.value, page: page.value, size: size.value })
  users.value = res.records as UserRecord[]
  total.value = res.total
}

onMounted(() => fetchUsers())
</script>

<template>
  <div>
    <el-card class="mb-4">
      <div class="flex-between">
        <div class="flex items-center gap-3">
          <el-input v-model="keyword" placeholder="搜索用户名 / 昵称" clearable class="w-240px" @input="handleSearch" />
          <el-button type="primary" @click="handleSearch">
            <el-icon class="mr-1"><Search /></el-icon>搜索
          </el-button>
        </div>
        <el-button v-if="hasPermission('system:user:create')" type="primary" @click="handleCreate">
          <el-icon class="mr-1"><Plus /></el-icon>新增用户
        </el-button>
      </div>
    </el-card>

    <el-card>
      <el-table :data="filteredUsers" stripe border>
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="nickname" label="昵称" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170" align="center" />
        <el-table-column label="操作" width="160" align="center" fixed="right">
          <template #default="{ row }">
            <el-button v-if="hasPermission('system:user:edit')" text type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button v-if="hasPermission('system:user:delete')" text type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="form.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" :placeholder="isEditing ? '留空不修改' : '请输入密码'" show-password />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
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
