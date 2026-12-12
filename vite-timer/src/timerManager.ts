//タイマーの状態管理・残り時間計算・10ms更新（DOM非依存）

import type { TimerState } from "./types";

export type TimerCallbacks = {
  onTick?: (remainingMs: number) => void;
  onStateChange?: (state: TimerState) => void;
  onExpire?: () => void;
};

export class TimerManager {
  private totalTime: number = 0;
  private remainingTime: number = 0;
  private startTime: number = 0;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private state: TimerState = "idle";
  private callbacks: TimerCallbacks = {};

  setCallbacks(callbacks: TimerCallbacks): void {
    this.callbacks = callbacks;
  }

  getState(): TimerState {
    return this.state;
  }

  getRemainingTime(): number {
    return this.remainingTime;
  }

  setTime(hours: number, minutes: number, seconds: number): void {
    const safeHours = this.clampInt(hours, 0, 99);
    const safeMinutes = this.clampInt(minutes, 0, 59);
    const safeSeconds = this.clampInt(seconds, 0, 59);

    this.totalTime =
      safeHours * 3600000 + safeMinutes * 60000 + safeSeconds * 1000;
    this.remainingTime = this.totalTime;
    this.callbacks.onTick?.(this.remainingTime);
  }

  start(): void {
    if (this.remainingTime <= 0) return;

    this.clearTimer();
    this.setState("running");
    this.startTime = Date.now();
    this.timerId = setInterval(() => this.update(), 10);
  }

  pause(): void {
    if (this.state !== "running") return;

    const now = Date.now();
    this.remainingTime = Math.max(0, this.remainingTime - (now - this.startTime));
    this.clearTimer();
    this.setState("paused");
    this.callbacks.onTick?.(this.remainingTime);
  }

  reset(): void {
    if (this.state === "idle") return;

    this.clearTimer();
    this.remainingTime = 0;
    this.setState("idle");
    this.callbacks.onTick?.(0);
  }

  private update(): void {
    const now = Date.now();
    const elapsed = now - this.startTime;
    this.remainingTime -= elapsed;
    this.startTime = now;

    if (this.remainingTime <= 0) {
      this.remainingTime = 0;
      this.clearTimer();
      this.callbacks.onTick?.(0);
      this.setState("expired");
      this.callbacks.onExpire?.();
      return;
    }

    this.callbacks.onTick?.(this.remainingTime);
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private setState(newState: TimerState): void {
    this.state = newState;
    this.callbacks.onStateChange?.(newState);
  }

  private clampInt(value: number, min: number, max: number): number {
    if (!Number.isFinite(value)) return min;
    return Math.min(max, Math.max(min, Math.floor(value)));
  }
}
