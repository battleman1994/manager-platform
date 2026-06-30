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

export const taskGroups = [
  { value: 'report', label: '报表导出' },
  { value: 'cleanup', label: '数据清理' },
  { value: 'sync', label: '数据同步' },
  { value: 'notice', label: '消息通知' },
  { value: 'other', label: '其他' },
]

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
