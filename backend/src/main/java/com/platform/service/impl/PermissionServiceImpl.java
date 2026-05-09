package com.platform.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.platform.entity.Permission;
import com.platform.mapper.PermissionMapper;
import com.platform.service.PermissionService;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class PermissionServiceImpl extends ServiceImpl<PermissionMapper, Permission> implements PermissionService {

    @Override
    public List<Permission> getTree() {
        List<Permission> all = this.list(new LambdaQueryWrapper<Permission>()
                .orderByAsc(Permission::getSortOrder));
        Map<Long, List<Permission>> childrenMap = all.stream()
                .filter(p -> p.getParentId() != null && p.getParentId() > 0)
                .collect(Collectors.groupingBy(Permission::getParentId));

        List<Permission> roots = new ArrayList<>();
        for (Permission p : all) {
            if (p.getParentId() == null || p.getParentId() == 0) {
                p.setChildren(buildChildren(p.getId(), childrenMap));
                roots.add(p);
            }
        }
        return roots;
    }

    private List<Permission> buildChildren(Long parentId, Map<Long, List<Permission>> childrenMap) {
        List<Permission> children = childrenMap.get(parentId);
        if (children == null) return null;
        for (Permission child : children) {
            child.setChildren(buildChildren(child.getId(), childrenMap));
        }
        return children;
    }
}
