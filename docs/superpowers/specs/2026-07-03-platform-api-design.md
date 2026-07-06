# Manager Platform 后端 + 新功能 设计文档

## 概述

新建 `manager-platform-api` 后端工程，将现有前端 RBAC、定时任务模块对接真实后台，并新增业务配置管理模块和角色时效性功能。

## 子项目分解

按依赖关系分 4 轮实施：

| 顺序 | 子项目 | 内容 | 依赖 |
|------|--------|------|------|
| 1 | API 骨架 | Spring Boot 工程 + DB 设计 + 基础框架 | 无 |
| 2 | RBAC 对接 + 角色时效性 | 登录/用户/角色/权限 API + 实时过期判定 | 1 |
| 3 | 定时任务对接 | 任务 CRUD + 执行记录 API | 1 |
| 4 | 业务配置管理 | 服务单元配置 CRUD（前后端） | 1 |

---

## 子项目 1：manager-platform-api 骨架

### 技术栈

- Spring Boot 3.4.x
- MySQL 8.x + MyBatis-Plus 3.5.x
- JWT (jjwt) 认证
- Flyway 数据库迁移
- Maven 构建

### 工程结构

```
manager-platform-api/
├── src/main/java/com/manager/platform/
│   ├── config/              # SecurityConfig, CorsConfig, MyBatisPlusConfig
│   ├── common/
│   │   ├── Result.java      # 统一响应 {code, message, data}
│   │   ├── PageResult.java  # 分页响应
│   │   └── BaseEntity.java  # 公共字段 (createTime, updateTime)
│   ├── security/
│   │   ├── JwtUtils.java    # Token 生成/解析
│   │   ├── JwtFilter.java   # 请求拦截校验
│   │   └── UserContext.java # ThreadLocal 当前用户
│   ├── module/
│   │   ├── auth/            # 登录/获取用户信息
│   │   ├── user/            # 用户 CRUD
│   │   ├── role/            # 角色 CRUD + 权限分配
│   │   ├── permission/      # 权限 CRUD
│   │   ├── task/            # 定时任务 + 执行记录
│   │   └── bizconfig/       # 业务配置管理
│   └── PlatformApplication.java
├── src/main/resources/
│   ├── application.yml
│   └── db/migration/        # Flyway SQL
└── pom.xml
```

### 数据库表

| 表 | 说明 |
|----|------|
| `sys_user` | id, username, password, nickname, email, status |
| `sys_role` | id, name, code, description |
| `sys_permission` | id, code, label, module, description, sort |
| `sys_user_role` | id, user_id, role_id, expire_type, expire_time, duration_days, assign_time |
| `sys_role_permission` | id, role_id, permission_code |
| `sys_task` | id, name, group, cron, description, enabled, run_status, create_time, update_time |
| `sys_task_execution` | id, task_id, task_name, start_time, end_time, duration, status, message |
| `biz_service_unit` | id, name, env, description |
| `biz_config` | id, unit_id, config_key, config_value, value_type, description |

### 统一响应格式

```json
{ "code": 200, "message": "success", "data": {...} }
```

---

## 子项目 2：RBAC 对接 + 角色时效性

### API

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/auth/login` | POST | {username, password} → {token, userInfo} |
| `/api/auth/info` | GET | 当前用户信息 + 有效权限列表 |
| `/api/users` | GET | 用户列表（分页+搜索） |
| `/api/users` | POST | 新增用户 |
| `/api/users/:id` | PUT | 编辑用户 |
| `/api/users/:id` | DELETE | 删除用户 |
| `/api/users/:id/roles` | PUT | 分配角色（含过期配置） |
| `/api/roles` | GET/POST/PUT/DELETE | 角色 CRUD |
| `/api/roles/:id/permissions` | PUT | 角色分配权限 |
| `/api/permissions` | GET/POST/PUT/DELETE | 权限 CRUD |

### 角色时效性

`sys_user_role` 过期字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| expire_type | VARCHAR(20) | `permanent` 永久 / `fixed` 固定日期 / `duration` 时长 |
| expire_time | DATETIME | expire_type=fixed 时的过期时间 |
| duration_days | INT | expire_type=duration 时的有效天数 |
| assign_time | DATETIME | 分配时间 |

**过期判定（实时，每次查询计算）：**
```
有效 = expire_type = 'permanent'
    OR (expire_type = 'fixed' AND expire_time > NOW())
    OR (expire_type = 'duration' AND DATE_ADD(assign_time, INTERVAL duration_days DAY) > NOW())
```

JWT 校验流程：解析 token → 查用户 → 查用户角色（实时过滤过期）→ 查角色权限 → 返回有效权限集合。

### 前端改动

- `src/api/modules/user.ts`：baseURL 指向后端，去掉 mock 逻辑
- `src/stores/user.ts`：`login()` 调真实 API，`initPermissions()` 从 JWT 解析
- `src/views/system/user/index.vue`：角色分配弹窗增加过期配置（有效期类型 + 固定日期/天数）
- `src/router/index.ts`：路由守卫从后端拿权限

---

## 子项目 3：定时任务对接

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/tasks` | GET | 任务列表（分页+搜索） |
| `/api/tasks` | POST | 新增任务 |
| `/api/tasks/:id` | PUT | 编辑任务 |
| `/api/tasks/:id` | DELETE | 删除任务 |
| `/api/tasks/:id/records` | GET | 执行记录列表 |

代码模板改为调用后端，删除 mock 函数。

---

## 子项目 4：业务配置管理

### 前端页面

路径 `/system/config`，布局：左侧服务单元列表 + 右侧配置项表格。

### 数据模型

**biz_service_unit**
| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT | 主键 |
| name | VARCHAR(50) | 服务名称 |
| env | VARCHAR(20) | 环境：prod/test/dev |
| description | VARCHAR(200) | 描述 |

**biz_config**
| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT | 主键 |
| unit_id | BIGINT | 关联服务单元 |
| config_key | VARCHAR(100) | 配置键 |
| config_value | TEXT | 配置值 |
| value_type | VARCHAR(20) | string/number/boolean/json |
| description | VARCHAR(200) | 描述 |

### API

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/service-units` | GET/POST/PUT/DELETE | 服务单元 CRUD |
| `/api/service-units/:id/configs` | GET | 某单元的配置列表 |
| `/api/service-units/:id/configs` | POST | 新增配置 |
| `/api/service-units/:id/configs/:cid` | PUT | 编辑配置 |
| `/api/service-units/:id/configs/:cid` | DELETE | 删除配置 |

### 权限码

`system:config:view/create/edit/delete`

### 菜单

侧边栏一级菜单「业务配置」（`i-ep-setting`）

---

## 前端改动汇总

| 文件 | 改动 |
|------|------|
| `.env` | `VITE_API_BASE_URL` 指向后端 |
| `src/api/request.ts` | 适配后端 Token 格式 |
| `src/api/modules/user.ts` | 移除 mock，调后端 |
| `src/api/modules/permission.ts` | 移除 mock |
| `src/api/modules/task.ts` | 移除 mock |
| `src/stores/user.ts` | JWT 解析 + 后端权限列表 |
| `src/views/system/user/index.vue` | 角色分配加过期配置 |
| `src/views/system/role/index.vue` | API 替换 |
| `src/views/system/permission/index.vue` | API 替换 |
| `src/views/system/task/index.vue` | API 替换 |
| `src/views/system/config/index.vue` | **新建** |
| `src/router/index.ts` | 新路由 + 守卫简化 |
| `src/layouts/default.vue` | 新菜单项 |

## 不涉及的改动

- `src/composables/usePermission.ts` — 接口不变
- `src/directives/permission.ts` — 接口不变
- `src/types/permission.ts` — PermissionCode 已是 string
