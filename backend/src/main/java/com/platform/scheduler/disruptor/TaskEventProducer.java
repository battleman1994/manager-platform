package com.platform.scheduler.disruptor;

import com.lmax.disruptor.RingBuffer;

public class TaskEventProducer {

    private final RingBuffer<TaskEvent> ringBuffer;

    public TaskEventProducer(RingBuffer<TaskEvent> ringBuffer) {
        this.ringBuffer = ringBuffer;
    }

    public void publish(TaskEvent event) {
        long sequence = ringBuffer.next();
        try {
            TaskEvent target = ringBuffer.get(sequence);
            target.setType(event.getType());
            target.setTask(event.getTask());
            target.setTaskId(event.getTaskId());
        } finally {
            ringBuffer.publish(sequence);
        }
    }
}
