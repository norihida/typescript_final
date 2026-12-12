//localStorage へのアラームデータ保存・読み込み

import type { AlarmItem } from "./types";

export class AlarmStorage {
  private readonly storageKey = "alarms";

  load(): AlarmItem[] {
    const data = localStorage.getItem(this.storageKey);
    if (!data) return [];

    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error("Failed to parse alarms from localStorage:", e);
      return [];
    }
  }

  save(alarms: AlarmItem[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(alarms));
  }
}