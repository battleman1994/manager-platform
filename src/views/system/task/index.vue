<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePermission } from '@/composables/usePermission'
import {
  getTasks,
  createTask as createTaskApi,
  updateTask as updateTaskApi,
  deleteTask as deleteTaskApi,
  getExecutionRecords,
  taskGroups,
  type Task,
  type ExecutionRecord,
} from '@/api/modules/task'
import { Search, Plus } from '@element-plus/icons-vue'
import type { FormInstance } from 'element-plus'

const { hasPermission } = usePermission()

// ───── 任务列表 ─────
const tasks = ref<Task[]>([])
const searchKeyword = ref('')
const filteredTasks = ref<Task[]>([])

function handleSearch() {
  filteredTasks.value = tasks.value.filter((t) =>
    t.name.includes(searchKeyword.value) ||
    t.group.includes(searchKeyword.value) ||
    t.description.includes(searchKeyword.value),
  )
}

function getGroupLabel(val: string) {
  return taskGroups.find((g) => g.value === val)?.label ?? val
}

// ───── 新增/编辑 ─────
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEditing = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  id: 0,
  name: '',
  group: '',
  cron: '',
  description: '',
  enabled: true,
  runStatus: 'idle' as 'idle' | 'running',
})

const rules = {
  name: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
  group: [{ required: true, message: '请选择任务组别', trigger: 'change' }],
  cron: [{ required: true, message: '请输入 cron 表达式', trigger: 'blur' }],
}

function handleCreate() {
  dialogTitle.value = '新增任务'
  isEditing.value = false
  Object.assign(form, { id: 0, name: '', group: '', cron: '', description: '', enabled: true, runStatus: 'idle' })
  dialogVisible.value = true
}

function handleEdit(task: Task) {
  dialogTitle.value = '编辑任务'
  isEditing.value = true
  Object.assign(form, { ...task })
  dialogVisible.value = true
}

function handleDelete(task: Task) {
  ElMessageBox.confirm(`确定删除任务「${task.name}」吗？关联的执行记录也将被删除。`, '提示', { type: 'warning' })
    .then(async () => {
      await deleteTaskApi(task.id)
      await fetchTasks()
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

async function handleSubmit() {
  formRef.value?.validate(async (valid) => {
    if (!valid) return
    if (isEditing.value) {
      const { id, ...data } = form
      await updateTaskApi(id, data)
      ElMessage.success('修改成功')
    } else {
      await createTaskApi({
        name: form.name,
        group: form.group,
        cron: form.cron,
        description: form.description,
        enabled: form.enabled,
        runStatus: 'idle',
      })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    await fetchTasks()
  })
}

// ───── 执行记录弹窗 ─────
const recordDialogVisible = ref(false)
const currentTaskName = ref('')
const records = ref<ExecutionRecord[]>([])

async function handleShowRecords(task: Task) {
  currentTaskName.value = task.name
  records.value = await getExecutionRecords(task.id)
  recordDialogVisible.value = true
}

function getExecStatusType(status: string) {
  return status === 'success' ? 'success' : status === 'failed' ? 'danger' : 'warning'
}

function getExecStatusText(status: string) {
  return status === 'success' ? '成功' : status === 'failed' ? '失败' : '执行中'
}

// ───── 初始化 ─────
async function fetchTasks() {
  tasks.value = await getTasks()
  handleSearch()
}

onMounted(() => fetchTasks())
</script>

<template>
  <div>
    <!-- 搜索 & 操作栏 -->
    <el-card class="mb-4">
      <div class="flex-between">
        <div class="flex items-center gap-3">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索任务名称 / 组别 / 描述"
            clearable
            class="w-280px"
            @input="handleSearch"
          />
          <el-button type="primary" @click="handleSearch">
            <el-icon class="mr-1"><Search /></el-icon>搜索
          </el-button>
        </div>
        <el-button
          v-if="hasPermission('system:task:create')"
          type="primary"
          @click="handleCreate"
        >
          <el-icon class="mr-1"><Plus /></el-icon>新增任务
        </el-button>
      </div>
    </el-card>

    <!-- 表格 -->
    <el-card>
      <el-table :data="filteredTasks" stripe border>
        <el-table-column type="index" label="#" width="60" align="center" />
        <el-table-column prop="name" label="任务名称" min-width="160" />
        <el-table-column prop="group" label="组别" width="110" align="center">
          <template #default="{ row }">
            <el-tag size="small">{{ getGroupLabel(row.group) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="cron" label="Cron 表达式" width="170">
          <template #default="{ row }">
            <code class="text-xs bg-gray-100 px-1 py-0.5 rounded">{{ row.cron }}</code>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="180">
          <template #default="{ row }">
            <span class="text-gray-500">{{ row.description || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="启用" width="70" align="center">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'info'" size="small">
              {{ row.enabled ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="runStatus" label="运行状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag
              :type="row.runStatus === 'running' ? 'warning' : 'info'"
              size="small"
            >
              {{ row.runStatus === 'running' ? '运行中' : '空闲' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="updatedAt" label="更新时间" width="110" align="center" />
        <el-table-column label="操作" width="240" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              text type="info" size="small"
              @click="handleShowRecords(row)"
            >
              记录
            </el-button>
            <el-button
              v-if="hasPermission('system:task:edit')"
              text type="primary" size="small"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="hasPermission('system:task:delete')"
              text type="danger" size="small"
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
        <el-form-item label="任务名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item label="任务组别" prop="group">
          <el-select v-model="form.group" placeholder="请选择组别" class="w-full">
            <el-option v-for="g in taskGroups" :key="g.value" :label="g.label" :value="g.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="Cron 表达式" prop="cron">
          <el-input v-model="form.cron" placeholder="如 0 0 8 * * ?" />
          <div class="text-xs text-gray-400 mt-1">格式：秒 分 时 日 月 周（支持 ? * / - ,）</div>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="2" placeholder="请输入任务描述" />
        </el-form-item>
        <el-form-item label="是否启用" prop="enabled">
          <el-switch v-model="form.enabled" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 执行记录弹窗 -->
    <el-dialog v-model="recordDialogVisible" :title="`执行记录 - ${currentTaskName}`" width="800px" destroy-on-close>
      <el-table :data="records" stripe border max-height="400">
        <el-table-column type="index" label="#" width="50" align="center" />
        <el-table-column prop="startTime" label="开始时间" width="170" />
        <el-table-column prop="endTime" label="结束时间" width="170">
          <template #default="{ row }">
            {{ row.endTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="duration" label="耗时" width="100" align="center">
          <template #default="{ row }">
            <span v-if="row.duration > 0">{{ (row.duration / 1000).toFixed(1) }}s</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="getExecStatusType(row.status)" size="small">
              {{ getExecStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="message" label="结果信息" min-width="200">
          <template #default="{ row }">
            <span :class="row.status === 'failed' ? 'text-red-500' : 'text-gray-600'">
              {{ row.message }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>
