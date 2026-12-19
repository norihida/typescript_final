//アラーム一覧の管理（追加/削除/ON・OFF/上限）・1秒ごとの時刻照合（DOM非依存）

import { AlarmStorage } from "./alarmStorage";
import type { AlarmItem } from "./types";

export type AlarmCallbacks = {
  onChange?: (alarms: AlarmItem[]) => void;
  onRing?: (triggeredAlarms: AlarmItem[]) => void;
};

export class AlarmManager {
  private alarms: AlarmItem[] = [];
  private readonly maxAlarms = 5;
  private checkIntervalId: ReturnType<typeof setInterval> | null = null;
  private callbacks: AlarmCallbacks = {};
  private storage: AlarmStorage;

  constructor(storage: AlarmStorage) {
    this.storage = storage;
    this.alarms = this.storage.load().slice(0, this.maxAlarms);
  }

  setCallbacks(callbacks: AlarmCallbacks): void {
    this.callbacks = callbacks;
  }

  getAlarms(): AlarmItem[] {
    return [...this.alarms];
  }

  getMaxAlarms(): number {
    return this.maxAlarms;
  }

  isFull(): boolean {
    return this.alarms.length >= this.maxAlarms;
  }

  isDuplicate(hour: number, minute: number): boolean {
    return this.alarms.some((a) => a.hour === hour && a.minute === minute);
  }

  startChecking(): void {
    if (this.checkIntervalId !== null) return;
    this.checkIntervalId = setInterval(() => this.checkAlarms(), 1000);
  }

  stopChecking(): void {
    if (this.checkIntervalId !== null) {
      clearInterval(this.checkIntervalId);
      this.checkIntervalId = null;
    }
  }

  add(hour: number, minute: number): boolean {
    if (
      !Number.isInteger(hour) ||
      !Number.isInteger(minute) ||
      hour < 0 ||
      hour > 23 ||
      minute < 0 ||
      minute > 59 ||
      this.isFull() ||
      this.isDuplicate(hour, minute)
    ) {
      return false;
    }

    const maxId = this.alarms.reduce((max, item) => Math.max(max, item.id), 0);
    const newAlarm: AlarmItem = {
      id: Math.max(Date.now(), maxId + 1),
      hour,
      minute,
      enabled: true,
    };

    this.alarms.push(newAlarm);
    this.saveAndNotify();
    return true;
  }

  toggle(id: number): void {
    this.alarms = this.alarms.map((a) =>
      a.id === id ? { ...a, enabled: !a.enabled } : a
    );
    this.saveAndNotify();
  }

  remove(id: number): void {
    this.alarms = this.alarms.filter((a) => a.id !== id);
    this.saveAndNotify();
  }

  private checkAlarms(): void {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    const triggered = this.alarms.filter(
      (alarm) =>
        alarm.enabled &&
        alarm.hour === currentHour &&
        alarm.minute === currentMinute
    );

    if (triggered.length > 0) {
      const triggeredIds = new Set(triggered.map((a) => a.id));
      this.alarms = this.alarms.map((a) =>
        triggeredIds.has(a.id) ? { ...a, enabled: false } : a
      );
      this.saveAndNotify();
      this.callbacks.onRing?.(triggered);
    }
  }

  private saveAndNotify(): void {
    this.storage.save(this.alarms);
    this.callbacks.onChange?.(this.getAlarms());
  }
}