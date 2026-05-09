package com.platform.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.platform.entity.Permission;

import java.util.List;

public interface PermissionService extends IService<Permission> {
    List<Permission> getTree();
}
