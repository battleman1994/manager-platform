package com.platform.scheduler.disruptor;

import com.lmax.disruptor.EventHandler;

public class TaskEventHandler implements EventHandler<TaskEvent> {

    @Override
    public void onEvent(TaskEvent event, long sequence, boolean endOfBatch) {
        if (event.getType() == TaskEvent.EXECUTE && event.getTask() != null) {
            try {
                event.getTask().getTask().run();
            } catch (Exception e) {
                System.err.println("Task execution failed: " + event.getTask().getTaskName() + " - " + e.getMessage());
            }
        }
    }
}
