//AlarmItem、TimerState の型定義

export type AlarmItem = {
  id: number;
  hour: number;
  minute: number;
  enabled: boolean;
};

export type TimerState = "idle" | "running" | "paused" | "expired";