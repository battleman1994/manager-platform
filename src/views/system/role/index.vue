<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePermission } from '@/composables/usePermission'
import { getPermissions, permissionModules, type Permission } from '@/api/modules/permission'
import { Search, Plus } from '@element-plus/icons-vue'
import type { FormInstance } from 'element-plus'

const { hasPermission } = usePermission()

interface Role {
  id: number
  name: string
  code: string
  description: string
  permissions: string[]
  createdAt: string
}

// 动态加载的权限定义列表
const allPermissions = ref<Permission[]>([])

// 按模块分组的权限（用于 checkbox 展示）
const permissionGroups = computed(() => {
  const groups: { module: string; label: string; items: Permission[] }[] = []
  for (const mod of permissionModules) {
    const items = allPermissions.value
      .filter((p) => p.module === mod.value)
      .sort((a, b) => a.sort - b.sort)
    if (items.length > 0) {
      groups.push({ module: mod.value, label: mod.label, items })
    }
  }
  return groups
})

// 根据权限码查找权限名称
function getPermissionLabel(code: string) {
  return allPermissions.value.find((p) => p.code === code)?.label ?? code
}

const roles = ref<Role[]>([
  {
    id: 1,
    name: '管理员',
    code: 'admin',
    description: '拥有所有权限',
    permissions: [],
    createdAt: '2026-01-15',
  },
  {
    id: 2,
    name: '编辑者',
    code: 'editor',
    description: '可查看和编辑数据，不可删除',
    permissions: ['dashboard:view', 'system:user:view', 'system:user:edit', 'system:role:view'],
    createdAt: '2026-01-15',
  },
  {
    id: 3,
    name: '观察者',
    code: 'viewer',
    description: '只读权限',
    permissions: ['dashboard:view'],
    createdAt: '2026-01-15',
  },
])

// 搜索
const searchKeyword = ref('')
const filteredRoles = ref<Role[]>([...roles.value])

function handleSearch() {
  filteredRoles.value = roles.value.filter(
    (r) => r.name.includes(searchKeyword.value) || r.code.includes(searchKeyword.value),
  )
}

// 新增/编辑弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('新增角色')
const isEditing = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  id: 0,
  name: '',
  code: '',
  description: '',
  permissions: [] as string[],
})

const rules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入角色编码', trigger: 'blur' }],
}

function handleCreate() {
  dialogTitle.value = '新增角色'
  isEditing.value = false
  Object.assign(form, { id: 0, name: '', code: '', description: '', permissions: [] })
  dialogVisible.value = true
}

function handleEdit(role: Role) {
  dialogTitle.value = '编辑角色'
  isEditing.value = true
  Object.assign(form, { ...role })
  dialogVisible.value = true
}

function handleDelete(role: Role) {
  ElMessageBox.confirm(`确定删除角色「${role.name}」吗？`, '提示', { type: 'warning' })
    .then(() => {
      roles.value = roles.value.filter((r) => r.id !== role.id)
      filteredRoles.value = filteredRoles.value.filter((r) => r.id !== role.id)
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

function handleSubmit() {
  formRef.value?.validate((valid) => {
    if (!valid) return
    if (isEditing.value) {
      const idx = roles.value.findIndex((r) => r.id === form.id)
      if (idx !== -1) Object.assign(roles.value[idx], { ...form })
      ElMessage.success('修改成功')
    } else {
      roles.value.unshift({
        ...form,
        id: Date.now(),
        createdAt: new Date().toISOString().slice(0, 10),
      })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    handleSearch()
  })
}

onMounted(async () => {
  allPermissions.value = await getPermissions()
})
</script>

<template>
  <div>
    <!-- 搜索栏 -->
    <el-card class="mb-4">
      <div class="flex-between">
        <div class="flex items-center gap-3">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索角色名称 / 编码"
            clearable
            class="w-240px"
            @input="handleSearch"
          />
          <el-button type="primary" @click="handleSearch">
            <el-icon class="mr-1"><Search /></el-icon> 搜索
          </el-button>
        </div>
        <!-- 新增按钮 → 仅 system:role:create 权限可见 -->
        <el-button
          v-if="hasPermission('system:role:create')"
          type="primary"
          @click="handleCreate"
        >
          <el-icon class="mr-1"><Plus /></el-icon> 新增角色
        </el-button>
      </div>
    </el-card>

    <!-- 表格 -->
    <el-card>
      <el-table :data="filteredRoles" stripe border>
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="name" label="角色名称" width="140" />
        <el-table-column prop="code" label="角色编码" width="120" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column prop="permissions" label="权限" min-width="300">
          <template #default="{ row }">
            <el-tag v-if="row.code === 'admin'" type="danger" size="small">全部权限</el-tag>
            <el-tag
              v-for="perm in row.permissions"
              v-else
              :key="perm"
              size="small"
              class="mr-1 mb-1"
            >
              {{ getPermissionLabel(perm) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="120" align="center" />
        <el-table-column label="操作" width="160" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="hasPermission('system:role:edit')"
              text
              type="primary"
              size="small"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="hasPermission('system:role:delete')"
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
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="560px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色编码" prop="code">
          <el-input v-model="form.code" placeholder="请输入角色编码" :disabled="isEditing" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" placeholder="请输入角色描述" />
        </el-form-item>
        <el-form-item label="权限">
          <div v-for="group in permissionGroups" :key="group.module" class="mb-3">
            <div class="text-sm font-medium text-gray-500 mb-2 border-b pb-1">
              {{ group.label }}
            </div>
            <el-checkbox-group v-model="form.permissions">
              <div v-for="perm in group.items" :key="perm.code" class="inline-block w-1/2 mb-2">
                <el-checkbox :value="perm.code" :label="perm.code">
                  {{ perm.label }}
                </el-checkbox>
              </div>
            </el-checkbox-group>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
