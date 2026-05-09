package com.platform.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.platform.entity.Role;
import com.platform.entity.RolePermission;
import com.platform.mapper.RoleMapper;
import com.platform.mapper.RolePermissionMapper;
import com.platform.service.RoleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class RoleServiceImpl extends ServiceImpl<RoleMapper, Role> implements RoleService {

    @Autowired
    private RolePermissionMapper rolePermissionMapper;

    @Override
    public Page<Role> getPage(int page, int size, String keyword) {
        LambdaQueryWrapper<Role> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(keyword)) {
            wrapper.like(Role::getRoleName, keyword)
                    .or()
                    .like(Role::getRoleCode, keyword);
        }
        wrapper.orderByDesc(Role::getCreateTime);
        return this.page(new Page<>(page, size), wrapper);
    }

    @Override
    @Transactional
    public boolean saveWithPermissions(Role role) {
        this.save(role);
        if (role.getPermissionIds() != null) {
            for (Long permId : role.getPermissionIds()) {
                RolePermission rp = new RolePermission();
                rp.setRoleId(role.getId());
                rp.setPermissionId(permId);
                rolePermissionMapper.insert(rp);
            }
        }
        return true;
    }

    @Override
    @Transactional
    public boolean updateWithPermissions(Role role) {
        this.updateById(role);
        LambdaQueryWrapper<RolePermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RolePermission::getRoleId, role.getId());
        rolePermissionMapper.delete(wrapper);
        if (role.getPermissionIds() != null) {
            for (Long permId : role.getPermissionIds()) {
                RolePermission rp = new RolePermission();
                rp.setRoleId(role.getId());
                rp.setPermissionId(permId);
                rolePermissionMapper.insert(rp);
            }
        }
        return true;
    }
}
