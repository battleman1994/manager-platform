# Management Platform — CLAUDE.md

## Workflow

1. 用户在 GitHub (battleman1994/manager-platform) 提交 issue
2. 用户告知 issue 编号或链接
3. 拉取 issue 内容：`gh issue view {ISSUE_NUMBER} --json title,body`
4. 根据 issue 描述创建 feature/fix 分支：`git checkout -b feature/issue-{N}-描述`
5. 完成开发后提交到该分支
6. 推送到 GitHub 并创建 PR，使用 `gh` CLI 或 API 进行合并

## Tech Stack

- **Frontend**: Next.js 14 (Pages Router) + Ant Design 5 + TypeScript (port 3000)
- **Backend**: Spring Boot 2.7.18 + MyBatis-Plus + JWT + MySQL 8.0 (port 8080)
- **Database**: MySQL 8.0, database `manager_platform`
- **Build**: Maven Wrapper (`./mvnw`), npm

## Project Structure

```
manager-platform/
├── frontend/          # Next.js 14 (Pages Router) + Ant Design 5
│   ├── pages/         # Page components
│   ├── components/    # Shared components (Layout, etc.)
│   └── lib/           # Utilities (api.ts)
├── backend/           # Spring Boot 2.7.18
│   ├── src/main/java/com/platform/
│   │   ├── config/    # SecurityConfig, CorsConfig
│   │   ├── controller/# REST controllers
│   │   ├── entity/    # JPA/MyBatis-Plus entities
│   │   ├── mapper/    # MyBatis-Plus mappers
│   │   ├── service/   # Business logic
│   │   ├── dto/       # Request/Response DTOs
│   │   └── util/      # JWT utils, etc.
│   └── src/main/resources/
│       ├── application.yml
│       └── db/schema.sql
└── CLAUDE.md
```

## Environment

- Java: JDK 17 (sdkman), source `$HOME/.sdkman/bin/sdkman-init.sh` before mvn/java commands
- Node: v20 (nvm), source `~/.nvm/nvm.sh && nvm use 20` before npm/node commands
- MySQL: started via `brew services start mysql@8.0`

## Start Commands

```bash
# Backend
cd backend && source "$HOME/.sdkman/bin/sdkman-init.sh" && ./mvnw spring-boot:run

# Frontend
cd frontend && source ~/.nvm/nvm.sh && nvm use 20 && npm run dev
```

## API Endpoints

| Method | Path | Auth |
|--------|------|------|
| POST | `/api/auth/login` | No |
| GET | `/api/auth/me` | No |
| GET | `/api/users` | Yes |
| POST | `/api/users` | Yes |
| PUT | `/api/users/{id}` | Yes |
| DELETE | `/api/users/{id}` | Yes |

## Default Account

- Username: `admin`
- Password: `admin123`
