<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePermission } from '@/composables/usePermission'
import {
  getRoles, createRole as createRoleApi, updateRole as updateRoleApi,
  deleteRole as deleteRoleApi, getRolePermissions, assignRolePermissions,
  type Role,
} from '@/api/modules/role'
import { getPermissions, permissionModules, type Permission } from '@/api/modules/permission'
import { Plus } from '@element-plus/icons-vue'
import type { FormInstance } from 'element-plus'

const { hasPermission } = usePermission()

const roles = ref<Role[]>([])
const allPermissions = ref<Permission[]>([])

const permissionGroups = computed(() => {
  const groups: { module: string; label: string; items: Permission[] }[] = []
  for (const mod of permissionModules) {
    const items = allPermissions.value.filter((p) => p.module === mod.value).sort((a, b) => a.sort - b.sort)
    if (items.length > 0) groups.push({ module: mod.value, label: mod.label, items })
  }
  return groups
})

const searchKeyword = ref('')
const filteredRoles = computed(() =>
  roles.value.filter((r) => r.name.includes(searchKeyword.value) || r.code.includes(searchKeyword.value)),
)

const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEditing = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({ id: 0, name: '', code: '', description: '', permissions: [] as string[] })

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

async function handleEdit(role: Role) {
  dialogTitle.value = '编辑角色'
  isEditing.value = true
  const perms = await getRolePermissions(role.id)
  Object.assign(form, { ...role, permissions: perms })
  dialogVisible.value = true
}

function handleDelete(role: Role) {
  ElMessageBox.confirm(`确定删除角色「${role.name}」吗？`, '提示', { type: 'warning' })
    .then(async () => {
      await deleteRoleApi(role.id)
      await fetchRoles()
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

async function handleSubmit() {
  formRef.value?.validate(async (valid) => {
    if (!valid) return
    if (isEditing.value) {
      await updateRoleApi(form.id, { name: form.name, description: form.description })
      await assignRolePermissions(form.id, form.permissions)
      ElMessage.success('修改成功')
    } else {
      await createRoleApi({ name: form.name, code: form.code, description: form.description })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    await fetchRoles()
  })
}

async function fetchRoles() {
  const [r, p] = await Promise.all([getRoles(), getPermissions()])
  roles.value = r
  allPermissions.value = p
}

onMounted(() => fetchRoles())
</script>

<template>
  <div>
    <el-card class="mb-4">
      <div class="flex-between">
        <el-input v-model="searchKeyword" placeholder="搜索角色名称 / 编码" clearable class="w-240px" @input="" />
        <el-button v-if="hasPermission('system:role:create')" type="primary" @click="handleCreate">
          <el-icon class="mr-1"><Plus /></el-icon>新增角色
        </el-button>
      </div>
    </el-card>
    <el-card>
      <el-table :data="filteredRoles" stripe border>
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="name" label="角色名称" width="140" />
        <el-table-column prop="code" label="角色编码" width="120" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column label="操作" width="160" align="center" fixed="right">
          <template #default="{ row }">
            <el-button v-if="hasPermission('system:role:edit')" text type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button v-if="hasPermission('system:role:delete')" text type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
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
        <el-form-item v-if="isEditing" label="权限">
          <div v-for="group in permissionGroups" :key="group.module" class="mb-3">
            <div class="text-sm font-medium text-gray-500 mb-2 border-b pb-1">{{ group.label }}</div>
            <el-checkbox-group v-model="form.permissions">
              <div v-for="perm in group.items" :key="perm.code" class="inline-block w-1/2 mb-2">
                <el-checkbox :value="perm.code" :label="perm.code">{{ perm.label }}</el-checkbox>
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
