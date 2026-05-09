package com.platform.controller;

import com.platform.dto.ApiResponse;
import com.platform.entity.Permission;
import com.platform.service.PermissionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/permissions")
public class PermissionController {

    @Autowired
    private PermissionService permissionService;

    @GetMapping("/tree")
    public ApiResponse<?> tree() {
        return ApiResponse.success(permissionService.getTree());
    }

    @GetMapping
    public ApiResponse<?> list() {
        return ApiResponse.success(permissionService.list());
    }

    @PostMapping
    public ApiResponse<?> create(@RequestBody Permission permission) {
        permissionService.save(permission);
        return ApiResponse.success(permission);
    }

    @PutMapping("/{id}")
    public ApiResponse<?> update(@PathVariable Long id, @RequestBody Permission permission) {
        permission.setId(id);
        permissionService.updateById(permission);
        return ApiResponse.success(null);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<?> delete(@PathVariable Long id) {
        permissionService.removeById(id);
        return ApiResponse.success(null);
    }
}
