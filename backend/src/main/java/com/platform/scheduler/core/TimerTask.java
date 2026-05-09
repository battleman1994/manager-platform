package com.platform.scheduler.core;

import java.util.concurrent.Delayed;
import java.util.concurrent.TimeUnit;

public class TimerTask implements Delayed {

    private final Long taskId;
    private final String taskName;
    private final Runnable task;
    private final long delayMs;
    private final long periodMs;
    private final long createTime;
    private long executeTime;

    public TimerTask(Long taskId, String taskName, Runnable task, long delayMs, long periodMs) {
        this.taskId = taskId;
        this.taskName = taskName;
        this.task = task;
        this.delayMs = delayMs;
        this.periodMs = periodMs;
        this.createTime = System.currentTimeMillis();
        this.executeTime = this.createTime + delayMs;
    }

    public Long getTaskId() { return taskId; }
    public String getTaskName() { return taskName; }
    public Runnable getTask() { return task; }
    public long getDelayMs() { return delayMs; }
    public long getPeriodMs() { return periodMs; }
    public long getCreateTime() { return createTime; }

    public boolean isPeriodic() { return periodMs > 0; }

    public void reschedule() {
        if (isPeriodic()) {
            this.executeTime = System.currentTimeMillis() + periodMs;
        }
    }

    @Override
    public long getDelay(TimeUnit unit) {
        return unit.convert(executeTime - System.currentTimeMillis(), TimeUnit.MILLISECONDS);
    }

    @Override
    public int compareTo(Delayed o) {
        return Long.compare(this.executeTime, ((TimerTask) o).executeTime);
    }
}
