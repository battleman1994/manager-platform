CREATE TABLE IF NOT EXISTS sys_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    nickname VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(20),
    status TINYINT DEFAULT 1 COMMENT '1=active, 0=disabled',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS schedule_task (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_name VARCHAR(100) NOT NULL,
    task_class VARCHAR(255),
    cron_expression VARCHAR(50),
    params VARCHAR(500),
    description VARCHAR(255),
    status TINYINT DEFAULT 1 COMMENT '1=running, 0=paused',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert default admin user (password: admin123)
INSERT IGNORE INTO sys_user (username, password, nickname, email, status) VALUES
('admin', '$2a$10$NVul9Pj5HYRgcBA5fa41Kuq53mT0K6Ci5EmGU7ag6Fr5hozp/iZa2', 'Administrator', 'admin@platform.com', 1);

-- RBAC Tables
CREATE TABLE IF NOT EXISTS sys_role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL,
    role_code VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    status TINYINT DEFAULT 1 COMMENT '1=active, 0=disabled',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_permission (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    permission_name VARCHAR(50) NOT NULL,
    permission_code VARCHAR(100) NOT NULL UNIQUE,
    parent_id BIGINT DEFAULT 0,
    type VARCHAR(20) NOT NULL COMMENT 'menu, button, api',
    path VARCHAR(255),
    icon VARCHAR(100),
    sort_order INT DEFAULT 0,
    status TINYINT DEFAULT 1,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_user_role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    UNIQUE KEY uk_user_role (user_id, role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_role_permission (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    role_id BIGINT NOT NULL,
    permission_id BIGINT NOT NULL,
    UNIQUE KEY uk_role_perm (role_id, permission_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed data: default admin role with all permissions
INSERT IGNORE INTO sys_role (role_name, role_code, description, status) VALUES
('超级管理员', 'super_admin', '拥有全部权限', 1),
('普通用户', 'normal_user', '基本访问权限', 1);

INSERT IGNORE INTO sys_permission (id, permission_name, permission_code, parent_id, type, path, icon, sort_order) VALUES
(1, '系统管理', 'system', 0, 'menu', '/system', 'SettingOutlined', 1),
(2, '用户管理', 'user:list', 1, 'menu', '/user/list', 'TeamOutlined', 1),
(3, '角色管理', 'role:list', 1, 'menu', '/role/list', 'SafetyOutlined', 2),
(4, '权限管理', 'perm:list', 1, 'menu', '/permission/list', 'KeyOutlined', 3),
(5, '定时任务', 'schedule:list', 0, 'menu', '/schedule/list', 'ClockCircleOutlined', 2),
(6, 'Dashboard', 'dashboard', 0, 'menu', '/dashboard', 'DashboardOutlined', 0);

INSERT IGNORE INTO sys_user_role (user_id, role_id) VALUES (1, 1);

INSERT IGNORE INTO sys_role_permission (role_id, permission_id)
SELECT 1, id FROM sys_permission;
