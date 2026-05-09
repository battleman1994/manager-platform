package com.platform.scheduler;

import com.lmax.disruptor.RingBuffer;
import com.lmax.disruptor.dsl.Disruptor;
import com.lmax.disruptor.util.DaemonThreadFactory;
import com.platform.scheduler.core.TaskSlot;
import com.platform.scheduler.core.TimerTask;
import com.platform.scheduler.core.TimingWheel;
import com.platform.scheduler.disruptor.TaskEvent;
import com.platform.scheduler.disruptor.TaskEventHandler;
import com.platform.scheduler.disruptor.TaskEventProducer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

public class TaskScheduler {

    private static final Logger log = LoggerFactory.getLogger(TaskScheduler.class);

    private final TimingWheel rootWheel;
    private final Disruptor<TaskEvent> disruptor;
    private final TaskEventProducer producer;
    private final ScheduledExecutorService tickExecutor;
    private volatile boolean started = false;

    public TaskScheduler() {
        this(20, 60, 20, 1024);
    }

    public TaskScheduler(long tickMs, int ticksPerWheel, int wheelCount, int ringBufferSize) {
        TimingWheel wheel = new TimingWheel(tickMs, ticksPerWheel, 0);
        for (int i = 1; i < wheelCount; i++) {
            TimingWheel overflow = wheel.createOverflowWheel();
            wheel = overflow;
        }
        this.rootWheel = wheel;

        this.disruptor = new Disruptor<>(
                TaskEvent::new,
                ringBufferSize,
                DaemonThreadFactory.INSTANCE
        );
        this.disruptor.handleEventsWith(new TaskEventHandler());
        this.disruptor.start();

        RingBuffer<TaskEvent> ringBuffer = this.disruptor.getRingBuffer();
        this.producer = new TaskEventProducer(ringBuffer);

        this.tickExecutor = Executors.newSingleThreadScheduledExecutor(r -> {
            Thread t = new Thread(r, "timing-wheel-tick");
            t.setDaemon(true);
            return t;
        });
    }

    public void start() {
        if (started) return;
        started = true;

        TimingWheel current = rootWheel;
        while (current.getOverflowWheel() != null) {
            current = current.getOverflowWheel();
        }

        TimingWheel deepest = current;
        tickExecutor.scheduleAtFixedRate(() -> {
            long tick = System.currentTimeMillis() / deepest.getTickDuration();
            advanceClock(deepest, tick);
        }, 0, deepest.getTickDuration(), TimeUnit.MILLISECONDS);

        log.info("TaskScheduler started with {} wheels, tick {}ms", 20, deepest.getTickDuration());
    }

    private void advanceClock(TimingWheel wheel, long tick) {
        wheel.getDelayQueue().drainTo(null);
        wheel.advanceClock(tick);
    }

    public void shutdown() {
        started = false;
        rootWheel.shutdown();
        tickExecutor.shutdown();
        disruptor.shutdown();
        log.info("TaskScheduler stopped");
    }

    public boolean submit(TimerTask task) {
        if (!started) return false;
        TimingWheel deepest = rootWheel;
        while (deepest.getOverflowWheel() != null) {
            deepest = deepest.getOverflowWheel();
        }
        return deepest.addTask(task);
    }

    public TaskEventProducer getProducer() {
        return producer;
    }

    public boolean isRunning() {
        return started;
    }
}
