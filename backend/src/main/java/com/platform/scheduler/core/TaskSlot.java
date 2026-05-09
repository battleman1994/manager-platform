package com.platform.scheduler.core;

import java.util.LinkedList;
import java.util.List;
import java.util.concurrent.Delayed;
import java.util.concurrent.TimeUnit;

public class TaskSlot implements Delayed {

    private long deadline = 0;
    private final List<TimerTask> tasks = new LinkedList<>();

    public void addTask(TimerTask task) {
        tasks.add(task);
    }

    public List<TimerTask> getTasks() {
        return new LinkedList<>(tasks);
    }

    public void clear() {
        tasks.clear();
    }

    public void setDeadline(long deadline) {
        this.deadline = deadline;
    }

    @Override
    public long getDelay(TimeUnit unit) {
        return unit.convert(deadline - System.currentTimeMillis(), TimeUnit.MILLISECONDS);
    }

    @Override
    public int compareTo(Delayed o) {
        return Long.compare(this.deadline, ((TaskSlot) o).deadline);
    }
}
