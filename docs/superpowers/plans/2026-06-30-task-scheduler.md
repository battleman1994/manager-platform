# 定时任务模块实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在现有 RBAC 管理平台中新增「定时任务」管理模块，支持任务 CRUD 和执行记录查询。

**Architecture:** 遵循现有的 Vue 3 + Element Plus + Pinia + mock API 模式。新建 API 模块、视图页面，扩展现有类型/路由/菜单。执行记录作为任务行的弹窗入口，不独立路由。

**Tech Stack:** Vue 3 (Composition API `<script setup>`), TypeScript, Element Plus 2.x, UnoCSS, Pinia 3.x, Vue Router 4.x

## Global Constraints

- 所有数据为前端 mock，不依赖后端 API
- 图标使用 `@element-plus/icons-vue` SVG 组件
- 中文 UI，遵循现有页面的 Element Plus 组件模式
- 权限码为动态 string，不使用硬编码 union type

---

## 文件结构

| 操作 | 文件 | 职责 |
|------|------|------|
| 修改 | `src/types/permission.ts` | 追加 4 个定时任务权限码 |
| **新建** | `src/api/modules/task.ts` | Task + ExecutionRecord 接口定义、mock CRUD |
| **新建** | `src/views/system/task/index.vue` | 任务管理页 + 执行记录弹窗 |
| 修改 | `src/router/index.ts` | `/system/task` 路由 |
| 修改 | `src/layouts/default.vue` | 菜单项 + iconMap 注册 Clock |
| 修改 | `src/stores/user.ts` | editor 角色追加 `system:task:view` |
| 修改 | `src/views/system/role/index.vue` | 权限列表追加 4 个新权限码 |

---

### Task 1: 扩展权限码类型

**Files:**
- Modify: `src/types/permission.ts`

**Produces:** 新增 4 个权限码字符串常量

- [ ] **Step 1: 追加权限码**

在 `PermissionCode` 类型（当前为 `type PermissionCode = string`）所在文件中追加注释说明新增的权限码。由于 `PermissionCode = string` 已是动态类型，只需确保新页面引用权限码字符串即可，无需修改类型文件本身。

```typescript
// src/types/permission.ts — 无需修改，PermissionCode = string 已支持动态权限
// 新增权限码（用于路由 meta 和权限校验）：
//   system:task:view
//   system:task:create
//   system:task:edit
//   system:task:delete
```

**验证:** `npx vue-tsc -b` 无错误

- [ ] **Step 2: Commit**

```bash
git add src/types/permission.ts
git commit -m "feat: 追加定时任务权限码注释"
```

---

### Task 2: 新建定时任务 API 模块

**Files:**
- Create: `src/api/modules/task.ts`

**Produces:**
```typescript
export interface Task { id, name, group, cron, description, enabled, runStatus, createdAt, updatedAt }
export interface ExecutionRecord { id, taskId, taskName, startTime, endTime, duration, status, message }
export const taskGroups: { value: string; label: string }[]
export function getTasks(): Promise<Task[]>
export function createTask(data): Promise<Task>
export function updateTask(id, data): Promise<Task | null>
export function deleteTask(id): Promise<boolean>
export function getExecutionRecords(taskId): Promise<ExecutionRecord[]>
```

- [ ] **Step 1: 创建 `src/api/modules/task.ts`**

```typescript
export interface Task {
  id: number
  name: string
  group: string
  cron: string
  description: string
  enabled: boolean
  runStatus: 'idle' | 'running'
  createdAt: string
  updatedAt: string
}

export interface ExecutionRecord {
  id: number
  taskId: number
  taskName: string
  startTime: string
  endTime: string
  duration: number
  status: 'success' | 'failed' | 'running'
  message: string
}

// 预定义任务组别
export const taskGroups = [
  { value: 'report', label: '报表导出' },
  { value: 'cleanup', label: '数据清理' },
  { value: 'sync', label: '数据同步' },
  { value: 'notice', label: '消息通知' },
  { value: 'other', label: '其他' },
]

// Mock 任务数据
let tasks: Task[] = [
  {
    id: 1, name: '每日销售报表', group: 'report',
    cron: '0 0 8 * * ?', description: '每天早上 8 点生成前一日销售报表',
    enabled: true, runStatus: 'idle',
    createdAt: '2026-01-15', updatedAt: '2026-06-20',
  },
  {
    id: 2, name: '临时文件清理', group: 'cleanup',
    cron: '0 30 2 * * ?', description: '每天凌晨 2:30 清理超过 7 天的临时文件',
    enabled: true, runStatus: 'idle',
    createdAt: '2026-02-10', updatedAt: '2026-06-18',
  },
  {
    id: 3, name: '用户数据同步', group: 'sync',
    cron: '0 */30 * * * ?', description: '每 30 分钟同步一次用户数据',
    enabled: false, runStatus: 'idle',
    createdAt: '2026-03-05', updatedAt: '2026-06-15',
  },
  {
    id: 4, name: '系统告警通知', group: 'notice',
    cron: '0 */5 * * * ?', description: '每 5 分钟检查系统指标并发送告警',
    enabled: true, runStatus: 'running',
    createdAt: '2026-04-20', updatedAt: '2026-06-28',
  },
]

// Mock 执行记录
const executionRecords: ExecutionRecord[] = [
  { id: 1, taskId: 1, taskName: '每日销售报表', startTime: '2026-06-30 08:00:01', endTime: '2026-06-30 08:02:15', duration: 134000, status: 'success', message: '报表生成成功，共 1,250 条记录' },
  { id: 2, taskId: 1, taskName: '每日销售报表', startTime: '2026-06-29 08:00:00', endTime: '2026-06-29 08:01:48', duration: 108000, status: 'success', message: '报表生成成功，共 1,180 条记录' },
  { id: 3, taskId: 2, taskName: '临时文件清理', startTime: '2026-06-30 02:30:00', endTime: '2026-06-30 02:30:45', duration: 45000, status: 'success', message: '清理完成，释放 256MB 空间' },
  { id: 4, taskId: 3, taskName: '用户数据同步', startTime: '2026-06-28 14:30:00', endTime: '2026-06-28 14:32:20', duration: 140000, status: 'failed', message: '连接超时：无法连接到数据源' },
  { id: 5, taskId: 4, taskName: '系统告警通知', startTime: '2026-06-30 10:05:00', endTime: '', duration: 0, status: 'running', message: '正在执行中...' },
]

export function getTasks(): Promise<Task[]> {
  return Promise.resolve([...tasks])
}

export function createTask(data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
  const task: Task = {
    ...data,
    id: Date.now(),
    createdAt: new Date().toISOString().slice(0, 10),
    updatedAt: new Date().toISOString().slice(0, 10),
  }
  tasks.unshift(task)
  return Promise.resolve(task)
}

export function updateTask(id: number, data: Partial<Omit<Task, 'id'>>): Promise<Task | null> {
  const idx = tasks.findIndex((t) => t.id === id)
  if (idx === -1) return Promise.resolve(null)
  tasks[idx] = { ...tasks[idx], ...data, updatedAt: new Date().toISOString().slice(0, 10) }
  return Promise.resolve(tasks[idx])
}

export function deleteTask(id: number): Promise<boolean> {
  const idx = tasks.findIndex((t) => t.id === id)
  if (idx === -1) return Promise.resolve(false)
  tasks.splice(idx, 1)
  // 同时删除关联执行记录
  for (let i = executionRecords.length - 1; i >= 0; i--) {
    if (executionRecords[i].taskId === id) executionRecords.splice(i, 1)
  }
  return Promise.resolve(true)
}

export function getExecutionRecords(taskId: number): Promise<ExecutionRecord[]> {
  return Promise.resolve(
    executionRecords
      .filter((r) => r.taskId === taskId)
      .sort((a, b) => b.startTime.localeCompare(a.startTime)),
  )
}
```

- [ ] **Step 2: 验证编译**

```bash
npx vue-tsc -b
```

Expected: 无错误

- [ ] **Step 3: Commit**

```bash
git add src/api/modules/task.ts
git commit -m "feat: 新增定时任务 API 模块（mock 数据）"
```

---

### Task 3: 新建定时任务管理页面

**Files:**
- Create: `src/views/system/task/index.vue`

**Interfaces:**
- Consumes: `Task`, `ExecutionRecord`, `taskGroups` from `src/api/modules/task.ts`
- Consumes: `usePermission()` from `@/composables/usePermission`
- Consumes: `Search`, `Plus`, `Clock`, `VideoPlay`, `VideoPause`, `Delete`, `Refresh` from `@element-plus/icons-vue`
- Produces: 完整的定时任务管理页面，含表格、搜索、CRUD 弹窗、执行记录弹窗

- [ ] **Step 1: 创建页面文件**

```vue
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
```

- [ ] **Step 2: 验证编译**

```bash
npx vue-tsc -b
```

Expected: 无错误

- [ ] **Step 3: Commit**

```bash
git add src/views/system/task/index.vue
git commit -m "feat: 新增定时任务管理页面（含执行记录弹窗）"
```

---

### Task 4: 注册路由

**Files:**
- Modify: `src/router/index.ts`

- [ ] **Step 1: 在 children 数组中追加路由**

在 `/system/permission` 路由条目之后追加：

```typescript
{
  path: 'system/task',
  name: 'SystemTask',
  component: () => import('@/views/system/task/index.vue'),
  meta: { title: '定时任务', permission: 'system:task:view' },
},
```

- [ ] **Step 2: 验证编译**

```bash
npx vue-tsc -b
```

Expected: 无错误

- [ ] **Step 3: Commit**

```bash
git add src/router/index.ts
git commit -m "feat: 注册定时任务路由"
```

---

### Task 5: 注册菜单

**Files:**
- Modify: `src/layouts/default.vue`

- [ ] **Step 1: 导入 Clock 图标组件**

在 `<script setup>` 的 import 段追加：

```typescript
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
```

- [ ] **Step 2: 在 iconMap 中注册**

```typescript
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
```

- [ ] **Step 3: 在 allMenus 的 system children 中追加菜单项**

在「权限管理」条目之后：

```typescript
{
  path: '/system/task',
  title: '定时任务',
  icon: 'i-ep-clock',
  permission: 'system:task:view',
},
```

- [ ] **Step 4: 验证编译**

```bash
npx vue-tsc -b
```

Expected: 无错误

- [ ] **Step 5: Commit**

```bash
git add src/layouts/default.vue
git commit -m "feat: 侧边栏注册定时任务菜单"
```

---

### Task 6: 更新 role/user store mock 数据

**Files:**
- Modify: `src/stores/user.ts`
- Modify: `src/views/system/role/index.vue`

- [ ] **Step 1: user store — editor 角色追加 system:task:view**

在 `initPermissions()` 的 editor 分支中追加：

```typescript
// 修改前：
permStore.setPermissions([
  'dashboard:view',
  'system:user:view',
  'system:user:edit',
  'system:role:view',
  'system:permission:view',
] as PermissionCode[], 'editor')

// 修改后：
permStore.setPermissions([
  'dashboard:view',
  'system:user:view',
  'system:user:edit',
  'system:role:view',
  'system:permission:view',
  'system:task:view',
] as PermissionCode[], 'editor')
```

- [ ] **Step 2: router guard — 同步更新**

在 `src/router/index.ts` 的 `beforeEach` guard 中（兜底 mock 处）：

```typescript
// 修改前：
permStore.setPermissions(['dashboard:view', 'system:user:view', 'system:user:create', 'system:role:view', 'system:permission:view'], 'editor')

// 修改后：
permStore.setPermissions(['dashboard:view', 'system:user:view', 'system:user:create', 'system:role:view', 'system:permission:view', 'system:task:view'], 'editor')
```

Wait — 这个 guard 是兜底逻辑，正常流程通过 `userStore.initPermissions()` 走。实际上在 Task 6 的 Step 1 中更新 `userStore.initPermissions()` 就够了。但 `initPermissions` 里也可以通过 `getPermissions()` API 动态获取来替代硬编码。保持最小改动原则，只追加 task:view。

- [ ] **Step 3: role 页面 — 权限 checkbox 列表追加**

`allPermissions` 是从 `getPermissions()` API 动态加载的（已在之前重构中改为动态），但该 API 返回的数据是硬编码在 `src/api/modules/permission.ts` 中的。需要在 `permission.ts` 的 mock 数据中追加 4 条新权限：

在 `src/api/modules/permission.ts` 的 `permissions` 数组中追加：

```typescript
{ code: 'system:task:view', label: '任务查看', module: 'system:task', description: '查看定时任务列表', sort: 50 },
{ code: 'system:task:create', label: '任务新增', module: 'system:task', description: '创建新定时任务', sort: 51 },
{ code: 'system:task:edit', label: '任务编辑', module: 'system:task', description: '修改定时任务', sort: 52 },
{ code: 'system:task:delete', label: '任务删除', module: 'system:task', description: '删除定时任务', sort: 53 },
```

同时在 `permissionModules` 数组中追加：

```typescript
{ value: 'system:task', label: '定时任务' },
```

- [ ] **Step 4: 验证编译**

```bash
npx vue-tsc -b
```

Expected: 无错误

- [ ] **Step 5: Commit**

```bash
git add src/stores/user.ts src/api/modules/permission.ts src/router/index.ts
git commit -m "feat: 更新权限数据，追加定时任务权限码"
```

---

### Task 7: 端到端验证

- [ ] **Step 1: 启动 dev server**

```bash
npm run dev
```

- [ ] **Step 2: 验证菜单**

打开 `http://localhost:3000/`，登录后侧边栏「系统管理」下出现「定时任务」菜单（Clock 图标）。

- [ ] **Step 3: 验证列表**

点击「定时任务」，显示 4 条 mock 任务数据。搜索功能正常。

- [ ] **Step 4: 验证 CRUD**

新增/编辑/删除任务功能正常。

- [ ] **Step 5: 验证执行记录**

点击某行的「记录」按钮，弹窗展示该任务的历史执行记录。

- [ ] **Step 6: 验证权限**

以 `editor` 身份登录，定时任务页面可查看但不能新增/编辑/删除（按钮不可见）。

以 `admin` 身份登录，所有操作可用。

- [ ] **Step 7: Commit（如有修复）**

```bash
git add -A && git commit -m "fix: 验证后的微调"
```
