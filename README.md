# Manager Platform

前后端分离的管理系统基础框架，基于 Next.js + Spring Boot + Ant Design + MySQL。

## Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Frontend | Next.js (Pages Router) + TypeScript | 14.2 |
| UI | Ant Design | 5.x |
| Backend | Spring Boot | 2.7.18 |
| ORM | MyBatis-Plus | 3.5.5 |
| Auth | Spring Security + JWT (jjwt) | 0.11.5 |
| Database | MySQL | 8.0 |
| Build | Maven Wrapper, npm | — |
| Runtime | JDK 17 (sdkman), Node 20 (nvm) | — |

## Project Structure

```
manager-platform/
├── CLAUDE.md              # AI agent workflow instructions
├── frontend/               # Next.js 14 (Pages Router)
│   ├── pages/
│   │   ├── login.tsx       # Login page
│   │   ├── dashboard.tsx   # Dashboard with stats
│   │   ├── index.tsx       # Root redirect
│   │   └── user/list.tsx   # User CRUD management
│   ├── components/
│   │   └── Layout.tsx      # Admin shell (Sider + Header + Content)
│   └── lib/api.ts          # HTTP client with JWT auto-attach
├── backend/                # Spring Boot 2.7.18
│   └── src/main/java/com/platform/
│       ├── config/         # SecurityConfig, CorsConfig
│       ├── controller/     # AuthController, UserController
│       ├── entity/         # User entity
│       ├── mapper/         # MyBatis-Plus BaseMapper
│       ├── service/        # Business logic
│       ├── dto/            # ApiResponse, LoginRequest
│       └── util/           # JwtUtil
└── backend/src/main/resources/
    ├── application.yml     # DB, JWT, MyBatis-Plus config
    └── db/schema.sql       # Database init script
```

## Quick Start

### Prerequisites

- **JDK 17** (via [sdkman](https://sdkman.io/)): `sdk install java 17.0.14-tem`
- **Node.js 20** (via [nvm](https://github.com/nvm-sh/nvm)): `nvm install 20 && nvm use 20`
- **MySQL 8.0**: `brew install mysql@8.0 && brew services start mysql@8.0`
- MySQL root password is empty by default (just press Enter)

### 1. Start Backend

```bash
cd backend
source "$HOME/.sdkman/bin/sdkman-init.sh"
./mvnw spring-boot:run
```

Backend starts on **http://localhost:8080**. The database `manager_platform` and `sys_user` table are auto-created on first run.

### 2. Start Frontend

```bash
cd frontend
source ~/.nvm/nvm.sh && nvm use 20
npm run dev
```

Frontend starts on **http://localhost:3000**.

### 3. Login

Open http://localhost:3000 and log in with:

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `admin123` |

## API Endpoints

All responses use the format `{ code: number, message: string, data: T }`.

### Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/login` | No | Login, returns `{ token }` |
| GET | `/api/auth/me` | No | Get current user info from JWT |

### Users (requires `Authorization: Bearer <token>` header)

| Method | Path | Params/Body | Description |
|--------|------|------------|-------------|
| GET | `/api/users` | `?page=1&size=10&keyword=` | Paginated user list |
| POST | `/api/users` | JSON body | Create user |
| PUT | `/api/users/{id}` | JSON body | Update user |
| DELETE | `/api/users/{id}` | — | Delete user |

## Database

- **Database**: `manager_platform`
- **Primary table**: `sys_user` (InnoDB, utf8mb4)

| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT | PK, auto-increment |
| username | VARCHAR(50) | Unique |
| password | VARCHAR(255) | BCrypt hashed |
| nickname | VARCHAR(100) | Display name |
| email | VARCHAR(100) | — |
| phone | VARCHAR(20) | — |
| status | TINYINT | 1=active, 0=disabled |
| create_time | DATETIME | Auto-set |
| update_time | DATETIME | Auto-updated |
