package com.platform.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.platform.entity.ScheduleTask;

public interface ScheduleTaskService extends IService<ScheduleTask> {
    Page<ScheduleTask> getPage(int page, int size, String keyword);
    boolean executeTask(Long id);
}
