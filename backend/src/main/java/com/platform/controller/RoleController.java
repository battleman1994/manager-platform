package com.platform.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.platform.dto.ApiResponse;
import com.platform.entity.Role;
import com.platform.entity.RolePermission;
import com.platform.mapper.RolePermissionMapper;
import com.platform.service.RoleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/roles")
public class RoleController {

    @Autowired
    private RoleService roleService;

    @Autowired
    private RolePermissionMapper rolePermissionMapper;

    @GetMapping
    public ApiResponse<?> list(@RequestParam(defaultValue = "1") int page,
                                @RequestParam(defaultValue = "10") int size,
                                @RequestParam(required = false) String keyword) {
        return ApiResponse.success(roleService.getPage(page, size, keyword));
    }

    @GetMapping("/all")
    public ApiResponse<?> all() {
        return ApiResponse.success(roleService.list());
    }

    @GetMapping("/{id}")
    public ApiResponse<?> getById(@PathVariable Long id) {
        Role role = roleService.getById(id);
        if (role != null) {
            List<RolePermission> rps = rolePermissionMapper.selectList(
                    new LambdaQueryWrapper<RolePermission>().eq(RolePermission::getRoleId, id));
            role.setPermissionIds(rps.stream().map(RolePermission::getPermissionId).collect(Collectors.toList()));
        }
        return ApiResponse.success(role);
    }

    @PostMapping
    public ApiResponse<?> create(@RequestBody Role role) {
        roleService.saveWithPermissions(role);
        return ApiResponse.success(role);
    }

    @PutMapping("/{id}")
    public ApiResponse<?> update(@PathVariable Long id, @RequestBody Role role) {
        role.setId(id);
        roleService.updateWithPermissions(role);
        return ApiResponse.success(null);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<?> delete(@PathVariable Long id) {
        roleService.removeById(id);
        return ApiResponse.success(null);
    }
}
