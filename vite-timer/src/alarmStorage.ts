//localStorage へのアラームデータ保存・読み込み

import type { AlarmItem } from "./types";

export class AlarmStorage {
  private readonly storageKey = "alarms";

  load(): AlarmItem[] {
    const data = localStorage.getItem(this.storageKey);
    if (!data) return [];

    try {
      const parsed: unknown = JSON.parse(data);
      if (!Array.isArray(parsed)) return [];

      // 不正な形式のデータが混入していた場合は除外する
      return parsed.filter((item): item is AlarmItem =>
        this.isValidAlarmItem(item)
      );
    } catch (e) {
      console.error("Failed to parse alarms from localStorage:", e);
      return [];
    }
  }

  save(alarms: AlarmItem[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(alarms));
  }

  private isValidAlarmItem(item: unknown): item is AlarmItem {
    if (typeof item !== "object" || item === null) return false;

    const candidate = item as Record<string, unknown>;
    return (
      typeof candidate.id === "number" &&
      Number.isFinite(candidate.id) &&
      typeof candidate.hour === "number" &&
      Number.isInteger(candidate.hour) &&
      candidate.hour >= 0 &&
      candidate.hour <= 23 &&
      typeof candidate.minute === "number" &&
      Number.isInteger(candidate.minute) &&
      candidate.minute >= 0 &&
      candidate.minute <= 59 &&
      typeof candidate.enabled === "boolean"
    );
  }
}
