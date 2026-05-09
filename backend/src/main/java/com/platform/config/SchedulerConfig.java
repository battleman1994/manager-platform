package com.platform.config;

import com.platform.scheduler.TaskScheduler;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.annotation.PreDestroy;

@Configuration
public class SchedulerConfig {

    private static final Logger log = LoggerFactory.getLogger(SchedulerConfig.class);

    @Bean
    public TaskScheduler taskScheduler() {
        TaskScheduler scheduler = new TaskScheduler(20, 60, 20, 1024);
        scheduler.start();
        log.info("TaskScheduler bean created and started");
        return scheduler;
    }

    @PreDestroy
    public void destroy() {
        taskScheduler().shutdown();
    }
}
