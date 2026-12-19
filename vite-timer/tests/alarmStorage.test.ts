import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { AlarmStorage } from "../src/alarmStorage";
import type { AlarmItem } from "../src/types";

const createMemoryStorage = () => {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
};

describe("AlarmStorage", () => {
  let memoryStorage: ReturnType<typeof createMemoryStorage>;

  beforeEach(() => {
    memoryStorage = createMemoryStorage();
    vi.stubGlobal("localStorage", memoryStorage);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("未保存のときは空配列を返すこと", () => {
    const storage = new AlarmStorage();
    expect(storage.load()).toEqual([]);
  });

  it("保存した正しい形式のアラーム一覧をそのまま復元できること", () => {
    const storage = new AlarmStorage();
    const items: AlarmItem[] = [
      { id: 1, hour: 7, minute: 30, enabled: true },
      { id: 2, hour: 23, minute: 59, enabled: false },
    ];

    storage.save(items);
    expect(storage.load()).toEqual(items);
  });

  it("不正な JSON 文字列が保存されていた場合は空配列を返すこと", () => {
    const storage = new AlarmStorage();
    memoryStorage.setItem("alarms", "[{invalid json}]");

    expect(storage.load()).toEqual([]);
  });

  it("配列以外の JSON が保存されていた場合は空配列を返すこと", () => {
    const storage = new AlarmStorage();
    memoryStorage.setItem("alarms", '{"hour": 12, "minute": 0}');

    expect(storage.load()).toEqual([]);
  });

  it("配列内に不正な形式のデータが混在していても除外し、正常なデータのみ返すこと", () => {
    const storage = new AlarmStorage();
    const raw = [
      { id: "abc", hour: 12, minute: 0, enabled: true }, // id が文字列
      { id: 1, hour: 24, minute: 0, enabled: true }, // hour 範囲外
      { id: 2, hour: 10, minute: -1, enabled: true }, // minute 範囲外
      { id: 3, hour: 10, minute: 30, enabled: "yes" }, // enabled が boolean でない
      { id: 4, hour: 8.5, minute: 0, enabled: true }, // hour が小数
      null,
      { id: 5, hour: 12, minute: 0, enabled: true }, // 正常データ
    ];
    memoryStorage.setItem("alarms", JSON.stringify(raw));

    expect(storage.load()).toEqual([
      { id: 5, hour: 12, minute: 0, enabled: true },
    ]);
  });

  it("空配列 [] が保存されている場合は空配列を返すこと", () => {
    const storage = new AlarmStorage();
    storage.save([]);
    expect(storage.load()).toEqual([]);
  });
});