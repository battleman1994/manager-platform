package com.platform.scheduler.core;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.DelayQueue;
import java.util.concurrent.Delayed;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;
import java.util.function.Consumer;

public class TimingWheel {

    private final long tickDuration;
    private final int ticksPerWheel;
    private final AtomicLong currentTick;
    private final List<TaskSlot> wheel;
    private final DelayQueue<TaskSlot> delayQueue;
    private final TimingWheel overflowWheel;
    private volatile boolean running = true;

    public TimingWheel(long tickDuration, int ticksPerWheel, long startTick) {
        this(tickDuration, ticksPerWheel, startTick, null);
    }

    private TimingWheel(long tickDuration, int ticksPerWheel, long startTick, TimingWheel overflowWheel) {
        this.tickDuration = tickDuration;
        this.ticksPerWheel = ticksPerWheel;
        this.currentTick = new AtomicLong(startTick);
        this.delayQueue = new DelayQueue<>();
        this.wheel = new ArrayList<>(ticksPerWheel);
        for (int i = 0; i < ticksPerWheel; i++) {
            wheel.add(new TaskSlot());
        }
        this.overflowWheel = overflowWheel;
    }

    public TimingWheel createOverflowWheel() {
        return new TimingWheel(tickDuration * ticksPerWheel, ticksPerWheel, currentTick.get(), null);
    }

    public boolean addTask(TimerTask task) {
        if (!running) return false;
        long deadline = task.getDelay(TimeUnit.MILLISECONDS) + System.currentTimeMillis();
        long roundedDeadline = (deadline / tickDuration) * tickDuration;
        long targetTick = roundedDeadline / tickDuration;
        long current = currentTick.get();
        long diff = targetTick - current;

        if (diff < ticksPerWheel) {
            int idx = (int) (targetTick % ticksPerWheel);
            TaskSlot slot = wheel.get(idx);
            slot.addTask(task);
            slot.setDeadline(roundedDeadline);
            delayQueue.remove(slot);
            delayQueue.offer(slot);
            return true;
        } else {
            TimingWheel overflow = this.overflowWheel;
            if (overflow == null) {
                return false;
            }
            return overflow.addTask(task);
        }
    }

    public void advanceClock(long tick) {
        currentTick.set(tick);
    }

    public TimingWheel getOverflowWheel() {
        return overflowWheel;
    }

    public DelayQueue<TaskSlot> getDelayQueue() {
        return delayQueue;
    }

    public List<TaskSlot> getWheel() {
        return wheel;
    }

    public long getTickDuration() {
        return tickDuration;
    }

    public int getTicksPerWheel() {
        return ticksPerWheel;
    }

    public void shutdown() {
        running = false;
        if (overflowWheel != null) {
            overflowWheel.shutdown();
        }
    }
}
