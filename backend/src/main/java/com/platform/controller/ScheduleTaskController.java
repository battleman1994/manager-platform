package com.platform.controller;

import com.platform.dto.ApiResponse;
import com.platform.entity.ScheduleTask;
import com.platform.service.ScheduleTaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/schedule-tasks")
public class ScheduleTaskController {

    @Autowired
    private ScheduleTaskService scheduleTaskService;

    @GetMapping
    public ApiResponse<?> list(@RequestParam(defaultValue = "1") int page,
                                @RequestParam(defaultValue = "10") int size,
                                @RequestParam(required = false) String keyword) {
        return ApiResponse.success(scheduleTaskService.getPage(page, size, keyword));
    }

    @PostMapping
    public ApiResponse<?> create(@RequestBody ScheduleTask task) {
        scheduleTaskService.save(task);
        return ApiResponse.success(task);
    }

    @PutMapping("/{id}")
    public ApiResponse<?> update(@PathVariable Long id, @RequestBody ScheduleTask task) {
        task.setId(id);
        scheduleTaskService.updateById(task);
        return ApiResponse.success(null);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<?> delete(@PathVariable Long id) {
        scheduleTaskService.removeById(id);
        return ApiResponse.success(null);
    }

    @PostMapping("/{id}/execute")
    public ApiResponse<?> execute(@PathVariable Long id) {
        boolean result = scheduleTaskService.executeTask(id);
        return result ? ApiResponse.success(null) : ApiResponse.error(500, "Failed to execute task");
    }
}
