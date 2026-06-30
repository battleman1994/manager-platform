<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePermission } from '@/composables/usePermission'
import {
  getPermissions,
  createPermission as createPermissionApi,
  updatePermission as updatePermissionApi,
  deletePermission as deletePermissionApi,
  permissionModules,
  type Permission,
} from '@/api/modules/permission'
import { Search, Plus } from '@element-plus/icons-vue'
import type { FormInstance } from 'element-plus'
import type { PermissionCode } from '@/types/permission'

const { hasPermission } = usePermission()

// 权限列表
const permissions = ref<Permission[]>([])

// 搜索
const searchKeyword = ref('')
const filterModule = ref('')
const filteredPermissions = ref<Permission[]>([])

function handleSearch() {
  filteredPermissions.value = permissions.value.filter((p) => {
    const matchKeyword =
      !searchKeyword.value ||
      p.code.includes(searchKeyword.value) ||
      p.label.includes(searchKeyword.value)
    const matchModule = !filterModule.value || p.module === filterModule.value
    return matchKeyword && matchModule
  })
}

// 新增/编辑弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('新增权限')
const isEditing = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  code: '' as string,
  label: '',
  module: '',
  description: '',
  sort: 0,
})

const rules = {
  code: [{ required: true, message: '请输入权限编码', trigger: 'blur' }],
  label: [{ required: true, message: '请输入权限名称', trigger: 'blur' }],
  module: [{ required: true, message: '请选择所属模块', trigger: 'change' }],
}

function handleCreate() {
  dialogTitle.value = '新增权限'
  isEditing.value = false
  Object.assign(form, { code: '', label: '', module: '', description: '', sort: 0 })
  dialogVisible.value = true
}

function handleEdit(perm: Permission) {
  dialogTitle.value = '编辑权限'
  isEditing.value = true
  Object.assign(form, { ...perm })
  dialogVisible.value = true
}

function handleDelete(perm: Permission) {
  ElMessageBox.confirm(`确定删除权限「${perm.label}(${perm.code})」吗？`, '提示', { type: 'warning' })
    .then(async () => {
      await deletePermissionApi(perm.code)
      await fetchPermissions()
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

async function handleSubmit() {
  formRef.value?.validate(async (valid) => {
    if (!valid) return
    if (isEditing.value) {
      const { code, ...data } = form
      await updatePermissionApi(code, data)
      ElMessage.success('修改成功')
    } else {
      await createPermissionApi({
        code: form.code as PermissionCode,
        label: form.label,
        module: form.module,
        description: form.description,
        sort: form.sort,
      })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    await fetchPermissions()
  })
}

// 获取模块名称
function getModuleLabel(moduleValue: string) {
  return permissionModules.find((m) => m.value === moduleValue)?.label ?? moduleValue
}

// 初始化
async function fetchPermissions() {
  permissions.value = await getPermissions()
  handleSearch()
}

onMounted(() => {
  fetchPermissions()
})
</script>

<template>
  <div>
    <!-- 搜索 & 操作栏 -->
    <el-card class="mb-4">
      <div class="flex-between">
        <div class="flex items-center gap-3 flex-wrap">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索权限编码 / 名称"
            clearable
            class="w-240px"
            @input="handleSearch"
          />
          <el-select
            v-model="filterModule"
            placeholder="所属模块"
            clearable
            class="w-180px"
            @change="handleSearch"
          >
            <el-option
              v-for="mod in permissionModules"
              :key="mod.value"
              :label="mod.label"
              :value="mod.value"
            />
          </el-select>
          <el-button type="primary" @click="handleSearch">
            <el-icon class="mr-1"><Search /></el-icon> 搜索
          </el-button>
        </div>
        <el-button
          v-if="hasPermission('system:permission:create')"
          type="primary"
          @click="handleCreate"
        >
          <el-icon class="mr-1"><Plus /></el-icon> 新增权限
        </el-button>
      </div>
    </el-card>

    <!-- 表格 -->
    <el-card>
      <el-table :data="filteredPermissions" stripe border>
        <el-table-column type="index" label="#" width="60" align="center" />
        <el-table-column prop="code" label="权限编码" min-width="200" />
        <el-table-column prop="label" label="权限名称" width="140" />
        <el-table-column prop="module" label="所属模块" width="140" align="center">
          <template #default="{ row }">
            <el-tag size="small">{{ getModuleLabel(row.module) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="200">
          <template #default="{ row }">
            <span class="text-gray-500">{{ row.description || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="80" align="center" />
        <el-table-column label="操作" width="160" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="hasPermission('system:permission:edit')"
              text
              type="primary"
              size="small"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="hasPermission('system:permission:delete')"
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
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="540px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="所属模块" prop="module">
          <el-select v-model="form.module" placeholder="请选择所属模块" class="w-full">
            <el-option
              v-for="mod in permissionModules"
              :key="mod.value"
              :label="mod.label"
              :value="mod.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="权限编码" prop="code">
          <el-input
            v-model="form.code"
            placeholder="如 system:user:view"
            :disabled="isEditing"
          />
          <div class="text-xs text-gray-400 mt-1">格式：模块:子模块:操作，编辑后不可修改</div>
        </el-form-item>
        <el-form-item label="权限名称" prop="label">
          <el-input v-model="form.label" placeholder="如 用户查看" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            placeholder="请输入权限描述"
            :rows="2"
          />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" :max="999" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
