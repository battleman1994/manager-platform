# 定时任务模块设计

## 概述

新增「定时任务」管理模块，支持任务的 CRUD 管理和执行记录查询。

## 数据模型

### Task（定时任务）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 主键 |
| name | string | 任务名称 |
| group | string | 所属组别 |
| cron | string | cron 表达式 |
| description | string | 任务描述 |
| enabled | boolean | 启用/禁用 |
| runStatus | `idle` \| `running` | 运行状态 |
| createdAt | string | 创建时间 |
| updatedAt | string | 更新时间 |

### ExecutionRecord（执行记录）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 主键 |
| taskId | number | 关联任务 ID |
| taskName | string | 任务名称（冗余） |
| startTime | string | 开始时间 |
| endTime | string | 结束时间 |
| duration | number | 耗时（ms） |
| status | `success` \| `failed` \| `running` | 执行结果 |
| message | string | 结果/错误信息 |

## 页面结构

- **定时任务管理** `/system/task` — 表格 + 搜索 + CRUD 弹窗
- 每行「记录」按钮 → 弹窗展示该任务执行历史（时间倒序）

## 权限码

`system:task:view` / `system:task:create` / `system:task:edit` / `system:task:delete`

## 菜单

侧边栏「系统管理」子菜单新增「定时任务」（`i-ep-clock`）

## 文件变更

| 操作 | 文件 |
|------|------|
| 修改 | `src/types/permission.ts` |
| **新建** | `src/api/modules/task.ts` |
| **新建** | `src/views/system/task/index.vue` |
| 修改 | `src/router/index.ts` |
| 修改 | `src/layouts/default.vue` |
| 修改 | `src/stores/user.ts` |
| 修改 | `src/views/system/role/index.vue` |
