package com.platform.scheduler.disruptor;

import com.platform.scheduler.core.TimerTask;

public class TaskEvent {

    public static final int SUBMIT = 1;
    public static final int EXECUTE = 2;
    public static final int CANCEL = 3;

    private int type;
    private TimerTask task;
    private Long taskId;

    public int getType() { return type; }
    public void setType(int type) { this.type = type; }
    public TimerTask getTask() { return task; }
    public void setTask(TimerTask task) { this.task = task; }
    public Long getTaskId() { return taskId; }
    public void setTaskId(Long taskId) { this.taskId = taskId; }

    public static TaskEvent submit(TimerTask task) {
        TaskEvent e = new TaskEvent();
        e.type = SUBMIT;
        e.task = task;
        return e;
    }

    public static TaskEvent execute(TimerTask task) {
        TaskEvent e = new TaskEvent();
        e.type = EXECUTE;
        e.task = task;
        return e;
    }

    public static TaskEvent cancel(Long taskId) {
        TaskEvent e = new TaskEvent();
        e.type = CANCEL;
        e.taskId = taskId;
        return e;
    }

    public void clear() {
        this.task = null;
        this.taskId = null;
    }
}
