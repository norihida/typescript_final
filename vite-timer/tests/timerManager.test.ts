import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { TimerManager } from "../src/timerManager";
import type { TimerState } from "../src/types";

describe("TimerManager", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("初期状態は idle であり、残り時間は 0 であること", () => {
    const timer = new TimerManager();
    expect(timer.getState()).toBe("idle");
    expect(timer.getRemainingTime()).toBe(0);
  });

  it("setTime で正しいミリ秒が設定され、onTick が呼ばれること", () => {
    const timer = new TimerManager();
    const onTick = vi.fn();
    timer.setCallbacks({ onTick });

    timer.setTime(1, 2, 3); // 3600 + 120 + 3 = 3723秒
    expect(timer.getRemainingTime()).toBe(3723000);
    expect(onTick).toHaveBeenCalledWith(3723000);
  });

  it("setTime に不正値・範囲外の値が渡された場合、0〜99:59:59 の整数に丸められること", () => {
    const timer = new TimerManager();

    timer.setTime(-1, -10, Number.NaN);
    expect(timer.getRemainingTime()).toBe(0);

    timer.setTime(150, 70, 80); // 99時間59分59秒に丸められる
    expect(timer.getRemainingTime()).toBe((99 * 3600 + 59 * 60 + 59) * 1000);

    timer.setTime(1.9, 2.8, 3.7); // 小数は切り捨て
    expect(timer.getRemainingTime()).toBe((1 * 3600 + 2 * 60 + 3) * 1000);
  });

  it("残り時間が 0 の状態で start しても開始されないこと", () => {
    const timer = new TimerManager();
    const onStateChange = vi.fn();
    timer.setCallbacks({ onStateChange });

    timer.start();
    expect(timer.getState()).toBe("idle");
    expect(onStateChange).not.toHaveBeenCalled();
  });

  it("start で計測が開始され、時間経過で expired になり onExpire が呼ばれること", () => {
    const timer = new TimerManager();
    const states: TimerState[] = [];
    const onExpire = vi.fn();

    timer.setCallbacks({
      onStateChange: (s) => states.push(s),
      onExpire,
    });

    timer.setTime(0, 0, 3);
    timer.start();
    expect(timer.getState()).toBe("running");

    vi.advanceTimersByTime(1500);
    expect(timer.getRemainingTime()).toBe(1500);
    expect(onExpire).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1500);
    expect(timer.getRemainingTime()).toBe(0);
    expect(timer.getState()).toBe("expired");
    expect(states).toEqual(["running", "expired"]);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("pause で一時停止し時間が進まなくなること（idle 中は無視されること）", () => {
    const timer = new TimerManager();
    timer.pause();
    expect(timer.getState()).toBe("idle");

    timer.setTime(0, 0, 10);
    timer.start();
    vi.advanceTimersByTime(2000);

    timer.pause();
    expect(timer.getState()).toBe("paused");
    const pausedRemaining = timer.getRemainingTime();

    vi.advanceTimersByTime(5000);
    expect(timer.getRemainingTime()).toBe(pausedRemaining);
  });

  it("paused 状態から start すると残り時間から再開して完了すること", () => {
    const timer = new TimerManager();
    const onExpire = vi.fn();
    timer.setCallbacks({ onExpire });

    timer.setTime(0, 0, 5);
    timer.start();
    vi.advanceTimersByTime(2000);
    timer.pause();

    timer.start(); // 再開
    expect(timer.getState()).toBe("running");

    vi.advanceTimersByTime(2990);
    expect(onExpire).not.toHaveBeenCalled();

    vi.advanceTimersByTime(10);
    expect(timer.getState()).toBe("expired");
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("running 中に setTime と start を行うと最初から再カウントダウンされること", () => {
    const timer = new TimerManager();
    const onExpire = vi.fn();
    timer.setCallbacks({ onExpire });

    timer.setTime(0, 0, 5);
    timer.start();
    vi.advanceTimersByTime(4000); // 残り1秒

    // 再カウントダウン
    timer.setTime(0, 0, 5);
    timer.start();
    expect(timer.getRemainingTime()).toBe(5000);

    vi.advanceTimersByTime(3000);
    expect(timer.getState()).toBe("running");
    expect(onExpire).not.toHaveBeenCalled();

    vi.advanceTimersByTime(2000);
    expect(timer.getState()).toBe("expired");
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("reset で idle かつ残り時間 0 に戻ること（idle 中は無視されること）", () => {
    const timer = new TimerManager();
    const onTick = vi.fn();
    const onStateChange = vi.fn();
    timer.setCallbacks({ onTick, onStateChange });

    timer.reset();
    expect(onStateChange).not.toHaveBeenCalled();

    timer.setTime(0, 0, 10);
    timer.start();
    vi.advanceTimersByTime(2000);

    timer.reset();
    expect(timer.getState()).toBe("idle");
    expect(timer.getRemainingTime()).toBe(0);
    expect(onTick).toHaveBeenLastCalledWith(0);
    expect(onStateChange).toHaveBeenLastCalledWith("idle");
  });

  it("expired 中に pause しても状態が維持されること", () => {
    const timer = new TimerManager();
    timer.setTime(0, 0, 1);
    timer.start();
    vi.advanceTimersByTime(1000);
    expect(timer.getState()).toBe("expired");

    timer.pause();
    expect(timer.getState()).toBe("expired");
  });

  it("expired 中に reset すると idle かつ残り時間 0 に戻ること", () => {
    const timer = new TimerManager();
    timer.setTime(0, 0, 1);
    timer.start();
    vi.advanceTimersByTime(1000);
    expect(timer.getState()).toBe("expired");

    timer.reset();
    expect(timer.getState()).toBe("idle");
    expect(timer.getRemainingTime()).toBe(0);
  });
});