import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { AlarmManager } from "../src/alarmManager";
import { AlarmStorage } from "../src/alarmStorage";
import type { AlarmItem } from "../src/types";

const createMemoryStorage = () => {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
};

describe("AlarmManager", () => {
  let memoryStorage: ReturnType<typeof createMemoryStorage>;

  beforeEach(() => {
    vi.useFakeTimers();
    memoryStorage = createMemoryStorage();
    vi.stubGlobal("localStorage", memoryStorage);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("ストレージに6件以上保存されていても最大5件までしか読み込まないこと", () => {
    const sixAlarms: AlarmItem[] = [
      { id: 1, hour: 1, minute: 0, enabled: true },
      { id: 2, hour: 2, minute: 0, enabled: true },
      { id: 3, hour: 3, minute: 0, enabled: true },
      { id: 4, hour: 4, minute: 0, enabled: true },
      { id: 5, hour: 5, minute: 0, enabled: true },
      { id: 6, hour: 6, minute: 0, enabled: true },
    ];
    memoryStorage.setItem("alarms", JSON.stringify(sixAlarms));

    const manager = new AlarmManager(new AlarmStorage());
    expect(manager.getAlarms()).toHaveLength(5);
    expect(manager.isFull()).toBe(true);
  });

  it("add で正常に登録・保存・通知されること", () => {
    const storage = new AlarmStorage();
    const saveSpy = vi.spyOn(storage, "save");
    const manager = new AlarmManager(storage);
    const onChange = vi.fn();
    manager.setCallbacks({ onChange });

    const result = manager.add(8, 30);
    expect(result).toBe(true);
    expect(manager.getAlarms()).toHaveLength(1);
    expect(manager.getAlarms()[0]).toMatchObject({
      hour: 8,
      minute: 30,
      enabled: true,
    });
    expect(saveSpy).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("範囲外や小数の時刻を指定した add は false となり登録されないこと", () => {
    const manager = new AlarmManager(new AlarmStorage());

    expect(manager.add(-1, 0)).toBe(false);
    expect(manager.add(24, 0)).toBe(false);
    expect(manager.add(0, -1)).toBe(false);
    expect(manager.add(0, 60)).toBe(false);
    expect(manager.add(10.5, 0)).toBe(false);
    expect(manager.add(Number.NaN, 0)).toBe(false);
    expect(manager.getAlarms()).toHaveLength(0);
  });

  it("5件到達時は isFull が true になり、6件目の add は false を返すこと", () => {
    const manager = new AlarmManager(new AlarmStorage());

    for (let i = 0; i < 5; i++) {
      expect(manager.add(i, 0)).toBe(true);
    }

    expect(manager.isFull()).toBe(true);
    expect(manager.add(10, 0)).toBe(false);
    expect(manager.getAlarms()).toHaveLength(5);
  });

  it("ON/OFF にかかわらず登録済みと同一時刻は重複と判定され登録できないこと", () => {
    const manager = new AlarmManager(new AlarmStorage());

    manager.add(10, 30);
    expect(manager.isDuplicate(10, 30)).toBe(true);
    expect(manager.add(10, 30)).toBe(false);

    // OFF に切り替えても重複扱い
    const id = manager.getAlarms()[0].id;
    manager.toggle(id);
    expect(manager.getAlarms()[0].enabled).toBe(false);
    expect(manager.isDuplicate(10, 30)).toBe(true);
    expect(manager.add(10, 30)).toBe(false);

    // 時刻が異なれば登録可能
    expect(manager.isDuplicate(10, 31)).toBe(false);
    expect(manager.add(10, 31)).toBe(true);
  });

  it("toggle で ON/OFF が切り替わり保存・通知されること", () => {
    const manager = new AlarmManager(new AlarmStorage());
    const onChange = vi.fn();
    manager.setCallbacks({ onChange });

    manager.add(7, 0);
    const id = manager.getAlarms()[0].id;

    manager.toggle(id);
    expect(manager.getAlarms()[0].enabled).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(2);

    manager.toggle(id);
    expect(manager.getAlarms()[0].enabled).toBe(true);
  });

  it("remove で対象のアラームのみが削除されること", () => {
    const manager = new AlarmManager(new AlarmStorage());
    manager.add(7, 0);
    manager.add(8, 0);

    const firstId = manager.getAlarms()[0].id;
    manager.remove(firstId);

    const remaining = manager.getAlarms();
    expect(remaining).toHaveLength(1);
    expect(remaining[0].hour).toBe(8);
  });

  it("startChecking 中に設定時刻と一致した ON のアラームが自動 OFF になり onRing が呼ばれること", () => {
    vi.setSystemTime(new Date(2026, 0, 1, 7, 29, 59));
    const manager = new AlarmManager(new AlarmStorage());
    const onRing = vi.fn();
    manager.setCallbacks({ onRing });

    manager.add(7, 30);
    manager.startChecking();

    // 1秒後（07:30:00）
    vi.advanceTimersByTime(1000);
    expect(onRing).toHaveBeenCalledTimes(1);
    expect(manager.getAlarms()[0].enabled).toBe(false);
  });

  it("OFF のアラームは設定時刻になっても onRing が呼ばれないこと", () => {
    vi.setSystemTime(new Date(2026, 0, 1, 7, 29, 59));
    const manager = new AlarmManager(new AlarmStorage());
    const onRing = vi.fn();
    manager.setCallbacks({ onRing });

    manager.add(7, 30);
    manager.toggle(manager.getAlarms()[0].id); // OFF にする
    manager.startChecking();

    vi.advanceTimersByTime(2000);
    expect(onRing).not.toHaveBeenCalled();
  });

  it("stopChecking 後は設定時刻になっても onRing が呼ばれないこと", () => {
    vi.setSystemTime(new Date(2026, 0, 1, 7, 29, 59));
    const manager = new AlarmManager(new AlarmStorage());
    const onRing = vi.fn();
    manager.setCallbacks({ onRing });

    manager.add(7, 30);
    manager.startChecking();
    manager.stopChecking();

    vi.advanceTimersByTime(2000);
    expect(onRing).not.toHaveBeenCalled();
  });

  it("toggle 後に変更結果がストレージへ保存されること", () => {
    const storage = new AlarmStorage();
    const saveSpy = vi.spyOn(storage, "save");
    const manager = new AlarmManager(storage);

    manager.add(7, 0);
    const id = manager.getAlarms()[0].id;
    manager.toggle(id);

    expect(saveSpy).toHaveBeenCalledTimes(2);
    expect(new AlarmStorage().load()[0].enabled).toBe(false);
  });

  it("remove 後に削除結果がストレージへ保存されること", () => {
    const storage = new AlarmStorage();
    const saveSpy = vi.spyOn(storage, "save");
    const manager = new AlarmManager(storage);

    manager.add(7, 0);
    manager.add(8, 0);
    const firstId = manager.getAlarms()[0].id;
    manager.remove(firstId);

    expect(saveSpy).toHaveBeenCalledTimes(3);
    const loaded = new AlarmStorage().load();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].hour).toBe(8);
  });

  it("時刻の境界値（00:00 と 23:59）を登録できること", () => {
    const manager = new AlarmManager(new AlarmStorage());

    expect(manager.add(0, 0)).toBe(true);
    expect(manager.add(23, 59)).toBe(true);
    expect(manager.getAlarms()).toHaveLength(2);
  });

  it("存在しない ID で toggle や remove を行っても既存データに影響しないこと", () => {
    const manager = new AlarmManager(new AlarmStorage());
    manager.add(7, 0);

    manager.toggle(999999);
    manager.remove(999999);

    const alarms = manager.getAlarms();
    expect(alarms).toHaveLength(1);
    expect(alarms[0].hour).toBe(7);
    expect(alarms[0].enabled).toBe(true);
  });
});