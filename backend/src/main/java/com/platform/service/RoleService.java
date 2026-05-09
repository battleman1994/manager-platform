package com.platform.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.platform.entity.Role;

public interface RoleService extends IService<Role> {
    Page<Role> getPage(int page, int size, String keyword);
    boolean saveWithPermissions(Role role);
    boolean updateWithPermissions(Role role);
}
