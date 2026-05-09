package com.platform.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.platform.entity.ScheduleTask;
import com.platform.mapper.ScheduleTaskMapper;
import com.platform.scheduler.TaskScheduler;
import com.platform.scheduler.core.TimerTask;
import com.platform.service.ScheduleTaskService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class ScheduleTaskServiceImpl extends ServiceImpl<ScheduleTaskMapper, ScheduleTask> implements ScheduleTaskService {

    private static final Logger log = LoggerFactory.getLogger(ScheduleTaskServiceImpl.class);

    @Autowired
    private TaskScheduler taskScheduler;

    @Override
    public Page<ScheduleTask> getPage(int page, int size, String keyword) {
        LambdaQueryWrapper<ScheduleTask> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(keyword)) {
            wrapper.like(ScheduleTask::getTaskName, keyword)
                    .or()
                    .like(ScheduleTask::getTaskClass, keyword);
        }
        wrapper.orderByDesc(ScheduleTask::getCreateTime);
        return this.page(new Page<>(page, size), wrapper);
    }

    @Override
    public boolean executeTask(Long id) {
        ScheduleTask task = this.getById(id);
        if (task == null) return false;
        try {
            TimerTask timerTask = new TimerTask(
                    task.getId(),
                    task.getTaskName(),
                    () -> log.info("Executing scheduled task: {}", task.getTaskName()),
                    0, 0
            );
            return taskScheduler.submit(timerTask);
        } catch (Exception e) {
            log.error("Failed to execute task {}: {}", id, e.getMessage());
            return false;
        }
    }
}
