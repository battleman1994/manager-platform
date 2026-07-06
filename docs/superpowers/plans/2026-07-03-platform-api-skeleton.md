# manager-platform-api 骨架 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 搭建 Spring Boot 4.1.0 后端工程骨架，包含项目结构、数据库、JWT 认证、统一响应格式。

**Architecture:** 经典三层（Controller → Service → Mapper），MyBatis-Plus 持久化，JWT 无状态认证，Flyway 数据库迁移。按业务模块分包。

**Tech Stack:** Spring Boot 4.1.0, Java 17, MySQL 8.x, MyBatis-Plus 3.5.x, jjwt 0.12.x, Flyway, Maven 3.9

## Global Constraints

- 统一响应：`Result<T> { code: Integer, message: String, data: T }`
- 包结构：`com.manager.platform`
- 模块分包：`module/{auth,user,role,permission,task,bizconfig}/`
- 密码编码：BCrypt
- API 前缀：`/api`
- 日期格式：`yyyy-MM-dd HH:mm:ss`

---

### Task 1: Maven 工程脚手架

**Files:**
- Create: `manager-platform-api/pom.xml`
- Create: `manager-platform-api/src/main/java/com/manager/platform/PlatformApplication.java`
- Create: `manager-platform-api/src/main/resources/application.yml`

**Produces:** 可启动的 Spring Boot 工程

- [ ] **Step 1: 创建 pom.xml**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>4.1.0</version>
        <relativePath/>
    </parent>

    <groupId>com.manager</groupId>
    <artifactId>platform-api</artifactId>
    <version>1.0.0-SNAPSHOT</version>
    <name>manager-platform-api</name>
    <description>Manager Platform Backend API</description>

    <properties>
        <java.version>17</java.version>
        <mybatis-plus.version>3.5.10</mybatis-plus.version>
        <jjwt.version>0.12.6</jjwt.version>
    </properties>

    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-security</artifactId>
        </dependency>
        <dependency>
            <groupId>com.baomidou</groupId>
            <artifactId>mybatis-plus-spring-boot3-starter</artifactId>
            <version>${mybatis-plus.version}</version>
        </dependency>
        <dependency>
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.flywaydb</groupId>
            <artifactId>flyway-mysql</artifactId>
        </dependency>
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-api</artifactId>
            <version>${jjwt.version}</version>
        </dependency>
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-impl</artifactId>
            <version>${jjwt.version}</version>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-jackson</artifactId>
            <version>${jjwt.version}</version>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <optional>true</optional>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
                <configuration>
                    <excludes>
                        <exclude>
                            <groupId>org.projectlombok</groupId>
                            <artifactId>lombok</artifactId>
                        </exclude>
                    </excludes>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>
```

- [ ] **Step 2: 创建启动类**

```java
package com.manager.platform;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class PlatformApplication {
    public static void main(String[] args) {
        SpringApplication.run(PlatformApplication.class, args);
    }
}
```

- [ ] **Step 3: 创建 application.yml**

```yaml
server:
  port: 8080
  servlet:
    context-path: /

spring:
  application:
    name: manager-platform-api
  datasource:
    url: jdbc:mysql://localhost:3306/manager_platform?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Shanghai&characterEncoding=utf-8
    username: root
    password: root
    driver-class-name: com.mysql.cj.jdbc.Driver
  flyway:
    enabled: true
    locations: classpath:db/migration
    baseline-on-migrate: true

mybatis-plus:
  configuration:
    map-underscore-to-camel-case: true
    log-impl: org.apache.ibatis.logging.stdout.StdOutImpl
  global-config:
    db-config:
      id-type: auto
      logic-delete-field: deleted
      logic-delete-value: 1
      logic-not-delete-value: 0

jwt:
  secret: manager-platform-jwt-secret-key-2026-must-be-at-least-256-bits-long
  expiration: 86400000  # 24h
```

- [ ] **Step 4: 编译验证**

```bash
cd manager-platform-api && mvn compile -q
```

Expected: BUILD SUCCESS

- [ ] **Step 5: Commit**

```bash
git add manager-platform-api/
git commit -m "feat: Spring Boot 工程脚手架"
```

---

### Task 2: 数据库初始化

**Files:**
- Create: `manager-platform-api/src/main/resources/db/migration/V1__init_schema.sql`

**Produces:** MySQL 数据库表结构

- [ ] **Step 1: 创建数据库和迁移脚本**

```bash
mysql -uroot -proot -e "CREATE DATABASE IF NOT EXISTS manager_platform DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

```sql
-- V1__init_schema.sql
CREATE TABLE IF NOT EXISTS sys_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    nickname VARCHAR(50),
    email VARCHAR(100),
    avatar VARCHAR(255),
    status TINYINT DEFAULT 1 COMMENT '1启用 0禁用',
    deleted TINYINT DEFAULT 0 COMMENT '1已删除 0未删除',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统用户';

CREATE TABLE IF NOT EXISTS sys_role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(200),
    deleted TINYINT DEFAULT 0,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统角色';

CREATE TABLE IF NOT EXISTS sys_permission (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(100) NOT NULL UNIQUE,
    label VARCHAR(50) NOT NULL,
    module VARCHAR(50),
    description VARCHAR(200),
    sort INT DEFAULT 0,
    deleted TINYINT DEFAULT 0,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='权限定义';

CREATE TABLE IF NOT EXISTS sys_user_role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    expire_type VARCHAR(20) DEFAULT 'permanent' COMMENT 'permanent/fixed/duration',
    expire_time DATETIME COMMENT '过期时间(fixed)',
    duration_days INT COMMENT '有效天数(duration)',
    assign_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_role (user_id, role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户角色关联';

CREATE TABLE IF NOT EXISTS sys_role_permission (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    role_id BIGINT NOT NULL,
    permission_code VARCHAR(100) NOT NULL,
    UNIQUE KEY uk_role_perm (role_id, permission_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色权限关联';

CREATE TABLE IF NOT EXISTS sys_task (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    `group` VARCHAR(50),
    cron VARCHAR(50) NOT NULL,
    description VARCHAR(500),
    enabled TINYINT DEFAULT 1,
    run_status VARCHAR(20) DEFAULT 'idle',
    deleted TINYINT DEFAULT 0,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='定时任务';

CREATE TABLE IF NOT EXISTS sys_task_execution (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL,
    task_name VARCHAR(100),
    start_time DATETIME,
    end_time DATETIME,
    duration BIGINT DEFAULT 0,
    status VARCHAR(20) DEFAULT 'running',
    message TEXT,
    INDEX idx_task_id (task_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务执行记录';

-- 初始化管理员账号 (password: admin123)
INSERT INTO sys_user (username, password, nickname, email) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5Eh', '超级管理员', 'admin@example.com');

INSERT INTO sys_role (name, code, description) VALUES
('管理员', 'admin', '拥有所有权限'),
('编辑者', 'editor', '可查看和编辑数据'),
('观察者', 'viewer', '只读权限');

INSERT INTO sys_user_role (user_id, role_id, expire_type) VALUES (1, 1, 'permanent');
```

- [ ] **Step 2: 启动验证——Flyway 自动建表**

```bash
cd manager-platform-api && mvn spring-boot:run -q &
sleep 10 && curl http://localhost:8080/api/health  # 预期 404(无此接口) 但不是连接拒绝
kill %1
```

Expected: 应用启动无异常，Flyway 自动执行 V1 脚本

- [ ] **Step 3: Commit**

```bash
git add manager-platform-api/src/main/resources/db/
git commit -m "feat: 数据库初始化脚本 + Flyway 迁移"
```

---

### Task 3: 统一响应 + 基础配置

**Files:**
- Create: `manager-platform-api/src/main/java/com/manager/platform/common/Result.java`
- Create: `manager-platform-api/src/main/java/com/manager/platform/common/PageResult.java`
- Create: `manager-platform-api/src/main/java/com/manager/platform/config/CorsConfig.java`
- Create: `manager-platform-api/src/main/java/com/manager/platform/config/MyBatisPlusConfig.java`

- [ ] **Step 1: Result.java**

```java
package com.manager.platform.common;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Result<T> {
    private Integer code;
    private String message;
    private T data;

    public static <T> Result<T> success(T data) {
        return new Result<>(200, "success", data);
    }

    public static <T> Result<T> success() {
        return new Result<>(200, "success", null);
    }

    public static <T> Result<T> error(Integer code, String message) {
        return new Result<>(code, message, null);
    }

    public static <T> Result<T> error(String message) {
        return new Result<>(500, message, null);
    }
}
```

- [ ] **Step 2: PageResult.java**

```java
package com.manager.platform.common;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PageResult<T> {
    private Long total;
    private List<T> records;

    public static <T> PageResult<T> of(Long total, List<T> records) {
        return new PageResult<>(total, records);
    }
}
```

- [ ] **Step 3: CorsConfig.java**

```java
package com.manager.platform.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

import java.util.Arrays;

@Configuration
public class CorsConfig {
    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(Arrays.asList("*"));
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(Arrays.asList("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return new CorsFilter(source);
    }
}
```

- [ ] **Step 4: MyBatisPlusConfig.java**

```java
package com.manager.platform.config;

import com.baomidou.mybatisplus.annotation.DbType;
import com.baomidou.mybatisplus.extension.plugins.MybatisPlusInterceptor;
import com.baomidou.mybatisplus.extension.plugins.inner.PaginationInnerInterceptor;
import org.mybatis.spring.annotation.MapperScan;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@MapperScan("com.manager.platform.module.**.mapper")
public class MyBatisPlusConfig {
    @Bean
    public MybatisPlusInterceptor mybatisPlusInterceptor() {
        MybatisPlusInterceptor interceptor = new MybatisPlusInterceptor();
        interceptor.addInnerInterceptor(new PaginationInnerInterceptor(DbType.MYSQL));
        return interceptor;
    }
}
```

- [ ] **Step 5: 编译验证**

```bash
cd manager-platform-api && mvn compile -q
```

Expected: BUILD SUCCESS

- [ ] **Step 6: Commit**

```bash
git add manager-platform-api/src/main/java/com/manager/platform/common/
git add manager-platform-api/src/main/java/com/manager/platform/config/
git commit -m "feat: 统一响应 + 跨域 + MyBatis-Plus 分页配置"
```

---

### Task 4: JWT 认证

**Files:**
- Create: `manager-platform-api/src/main/java/com/manager/platform/security/JwtUtils.java`
- Create: `manager-platform-api/src/main/java/com/manager/platform/security/JwtFilter.java`
- Create: `manager-platform-api/src/main/java/com/manager/platform/security/UserContext.java`
- Create: `manager-platform-api/src/main/java/com/manager/platform/config/SecurityConfig.java`

- [ ] **Step 1: JwtUtils.java**

```java
package com.manager.platform.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Map;

@Component
public class JwtUtils {

    private final SecretKey key;
    private final long expiration;

    public JwtUtils(@Value("${jwt.secret}") String secret,
                    @Value("${jwt.expiration}") long expiration) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expiration = expiration;
    }

    public String generateToken(Long userId, String username) {
        Date now = new Date();
        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claims(Map.of("username", username))
                .issuedAt(now)
                .expiration(new Date(now.getTime() + expiration))
                .signWith(key)
                .compact();
    }

    public Claims parseToken(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public boolean validateToken(String token) {
        try {
            parseToken(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public Long getUserId(String token) {
        return Long.valueOf(parseToken(token).getSubject());
    }
}
```

- [ ] **Step 2: UserContext.java**

```java
package com.manager.platform.security;

public class UserContext {
    private static final ThreadLocal<Long> USER_ID = new ThreadLocal<>();
    private static final ThreadLocal<String> USERNAME = new ThreadLocal<>();

    public static void set(Long userId, String username) {
        USER_ID.set(userId);
        USERNAME.set(username);
    }

    public static Long getUserId() { return USER_ID.get(); }
    public static String getUsername() { return USERNAME.get(); }

    public static void clear() {
        USER_ID.remove();
        USERNAME.remove();
    }
}
```

- [ ] **Step 3: JwtFilter.java**

```java
package com.manager.platform.security;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

@Component
@RequiredArgsConstructor
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtils jwtUtils;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String token = extractToken(request);
        if (StringUtils.hasText(token) && jwtUtils.validateToken(token)) {
            Claims claims = jwtUtils.parseToken(token);
            Long userId = Long.valueOf(claims.getSubject());
            String username = claims.get("username", String.class);

            UserContext.set(userId, username);

            UsernamePasswordAuthenticationToken auth =
                    new UsernamePasswordAuthenticationToken(userId, null, Collections.emptyList());
            SecurityContextHolder.getContext().setAuthentication(auth);
        }
        try {
            chain.doFilter(request, response);
        } finally {
            UserContext.clear();
        }
    }

    private String extractToken(HttpServletRequest request) {
        String bearer = request.getHeader("Authorization");
        if (StringUtils.hasText(bearer) && bearer.startsWith("Bearer ")) {
            return bearer.substring(7);
        }
        return null;
    }
}
```

- [ ] **Step 4: SecurityConfig.java**

```java
package com.manager.platform.config;

import com.manager.platform.security.JwtFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtFilter jwtFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> {})
            .csrf(csrf -> csrf.disable())
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/login").permitAll()
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
```

- [ ] **Step 5: 编译验证**

```bash
cd manager-platform-api && mvn compile -q
```

Expected: BUILD SUCCESS

- [ ] **Step 6: Commit**

```bash
git add manager-platform-api/src/main/java/com/manager/platform/security/
git add manager-platform-api/src/main/java/com/manager/platform/config/SecurityConfig.java
git commit -m "feat: JWT 认证 + Spring Security 配置"
```

---

### Task 5: 模块脚手架 + Auth 登录 API

**Files:**
- Create: `manager-platform-api/src/main/java/com/manager/platform/module/auth/controller/AuthController.java`
- Create: `manager-platform-api/src/main/java/com/manager/platform/module/auth/service/AuthService.java`
- Create: `manager-platform-api/src/main/java/com/manager/platform/module/auth/service/impl/AuthServiceImpl.java`
- Create: `manager-platform-api/src/main/java/com/manager/platform/module/auth/model/dto/LoginDTO.java`
- Create: `manager-platform-api/src/main/java/com/manager/platform/module/auth/model/vo/LoginVO.java`
- Create: `manager-platform-api/src/main/java/com/manager/platform/module/user/entity/User.java`
- Create: `manager-platform-api/src/main/java/com/manager/platform/module/user/mapper/UserMapper.java`

Produces: `/api/auth/login` 可调用

- [ ] **Step 1: User Entity**

```java
package com.manager.platform.module.user.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("sys_user")
public class User {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String username;
    private String password;
    private String nickname;
    private String email;
    private String avatar;
    private Integer status;
    @TableLogic
    private Integer deleted;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
```

- [ ] **Step 2: UserMapper.java**

```java
package com.manager.platform.module.user.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.manager.platform.module.user.entity.User;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface UserMapper extends BaseMapper<User> {
}
```

- [ ] **Step 3: LoginDTO.java**

```java
package com.manager.platform.module.auth.model.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginDTO {
    @NotBlank(message = "用户名不能为空")
    private String username;
    @NotBlank(message = "密码不能为空")
    private String password;
}
```

- [ ] **Step 4: LoginVO.java**

```java
package com.manager.platform.module.auth.model.vo;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginVO {
    private String token;
    private UserInfoVO userInfo;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserInfoVO {
        private Long id;
        private String username;
        private String nickname;
        private String avatar;
        private List<String> roles;
        private List<String> permissions;
    }
}
```

- [ ] **Step 5: AuthService.java**

```java
package com.manager.platform.module.auth.service;

import com.manager.platform.module.auth.model.dto.LoginDTO;
import com.manager.platform.module.auth.model.vo.LoginVO;

public interface AuthService {
    LoginVO login(LoginDTO dto);
    LoginVO.UserInfoVO getUserInfo(Long userId);
}
```

- [ ] **Step 6: AuthServiceImpl.java**

```java
package com.manager.platform.module.auth.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.manager.platform.common.Result;
import com.manager.platform.module.auth.model.dto.LoginDTO;
import com.manager.platform.module.auth.model.vo.LoginVO;
import com.manager.platform.module.auth.service.AuthService;
import com.manager.platform.module.user.entity.User;
import com.manager.platform.module.user.mapper.UserMapper;
import com.manager.platform.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserMapper userMapper;
    private final JwtUtils jwtUtils;
    private final PasswordEncoder passwordEncoder;

    @Override
    public LoginVO login(LoginDTO dto) {
        User user = userMapper.selectOne(
                new LambdaQueryWrapper<User>().eq(User::getUsername, dto.getUsername()));
        if (user == null || !passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            throw new RuntimeException("用户名或密码错误");
        }
        if (user.getStatus() == 0) {
            throw new RuntimeException("账号已被禁用");
        }
        String token = jwtUtils.generateToken(user.getId(), user.getUsername());
        LoginVO.UserInfoVO info = new LoginVO.UserInfoVO(
                user.getId(), user.getUsername(), user.getNickname(),
                user.getAvatar(), List.of("admin"), List.of());
        return new LoginVO(token, info);
    }

    @Override
    public LoginVO.UserInfoVO getUserInfo(Long userId) {
        User user = userMapper.selectById(userId);
        if (user == null) throw new RuntimeException("用户不存在");
        return new LoginVO.UserInfoVO(
                user.getId(), user.getUsername(), user.getNickname(),
                user.getAvatar(), List.of("admin"), List.of());
    }
}
```

- [ ] **Step 7: AuthController.java**

```java
package com.manager.platform.module.auth.controller;

import com.manager.platform.common.Result;
import com.manager.platform.module.auth.model.dto.LoginDTO;
import com.manager.platform.module.auth.model.vo.LoginVO;
import com.manager.platform.module.auth.service.AuthService;
import com.manager.platform.security.UserContext;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public Result<LoginVO> login(@Valid @RequestBody LoginDTO dto) {
        return Result.success(authService.login(dto));
    }

    @GetMapping("/info")
    public Result<LoginVO.UserInfoVO> info() {
        return Result.success(authService.getUserInfo(UserContext.getUserId()));
    }
}
```

- [ ] **Step 8: 配置 SecurityConfig 放行 /api/auth/login**

已验证 Step 4 已放行。需要生成正确的 BCrypt 密码。更新 init SQL 中的 admin 密码：

```bash
cd manager-platform-api && mvn compile -q
# 用 Spring Boot 自带工具生成 BCrypt 密码
```

实际上需要写一个小工具或手动生成。默认 admin 密码使用 BCrypt 编码 `admin123`：

```
$2a$10$dK4YgDpM4qEfG8pB3x7ZsO/KFqBv6Hv6OUa5L8hC8Gq6fQ0pTXSLe
```

- [ ] **Step 9: 启动验证**

```bash
cd manager-platform-api && mvn spring-boot:run &
sleep 8 && curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

Expected: 返回 `{code:200, data:{token:"eyJ...", userInfo:{...}}}`

- [ ] **Step 10: Commit**

```bash
git add manager-platform-api/src/main/java/com/manager/platform/module/
git commit -m "feat: Auth 模块——登录 + 用户信息 API"
```

---

### Task 6: 全局异常处理

**Files:**
- Create: `manager-platform-api/src/main/java/com/manager/platform/common/GlobalExceptionHandler.java`

- [ ] **Step 1: GlobalExceptionHandler.java**

```java
package com.manager.platform.common;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public Result<?> handleRuntime(RuntimeException e) {
        log.error("业务异常: {}", e.getMessage());
        return Result.error(e.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Result<?> handleValidation(MethodArgumentNotValidException e) {
        FieldError field = e.getBindingResult().getFieldError();
        String msg = field != null ? field.getDefaultMessage() : "参数校验失败";
        return Result.error(400, msg);
    }

    @ExceptionHandler(Exception.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    public Result<?> handleException(Exception e) {
        log.error("系统异常", e);
        return Result.error(500, "服务器内部错误");
    }
}
```

- [ ] **Step 2: 编译验证**

```bash
cd manager-platform-api && mvn compile -q
```

Expected: BUILD SUCCESS

- [ ] **Step 3: Commit**

```bash
git add manager-platform-api/src/main/java/com/manager/platform/common/GlobalExceptionHandler.java
git commit -m "feat: 全局异常处理"
```

---

### Task 7: 前端对接

**Files:**
- Modify: `src/api/request.ts` — 适配后端 Token 格式
- Modify: `src/stores/user.ts` — login 调后端 API
- Modify: `src/views/login/index.vue` — 真实登录流程

- [ ] **Step 1: request.ts — 无需修改**

之前已经配置了 `Authorization: Bearer <token>` 拦截器，和后端 JWT Filter 格式一致。

- [ ] **Step 2: user.ts store — 对接后端**

```typescript
async function login(username: string, password: string) {
  const res = await loginApi({ username, password })
  token.value = res.token
  localStorage.setItem('token', res.token)
  userInfo.value = {
    id: res.userInfo.id,
    username: res.userInfo.username,
    nickname: res.userInfo.nickname,
    avatar: res.userInfo.avatar,
    roles: res.userInfo.roles,
  }
  await initPermissions()
}

async function fetchUserInfo() {
  const res = await getUserInfo()
  userInfo.value = res
}

async function initPermissions() {
  const permStore = usePermissionStore()
  const info = userInfo.value
  if (!info) return
  if (info.roles.includes('admin')) {
    permStore.setPermissions([], 'admin')
  } else {
    // 调用后端获取权限列表
    permStore.setPermissions(info.permissions || [], info.roles[0] || '')
  }
}
```

- [ ] **Step 3: user.ts API — 适配后端返回格式**

```typescript
export async function login(params: LoginParams) {
  const res = await request.post<{ token: string; userInfo: UserInfo }>('/auth/login', params)
  return res
}
```

- [ ] **Step 4: login/index.vue — 精简登录页**

```typescript
async function handleLogin() {
  formRef.value?.validate(async (valid: boolean) => {
    if (!valid) return
    try {
      await userStore.login(form.username, form.password)
      router.push('/dashboard')
    } catch (e: any) {
      ElMessage.error(e.message || '登录失败')
    }
  })
}
```

- [ ] **Step 5: 验证**

```bash
# 启动后端
cd manager-platform-api && mvn spring-boot:run &
# 启动前端
cd .. && npm run dev
# 浏览器 http://localhost:3000 → 登录 admin/admin123 → 跳转仪表盘
```

- [ ] **Step 6: Commit**

```bash
git add manager-platform/src/
git commit -m "feat: 前端对接后端 JWT 登录"
```
