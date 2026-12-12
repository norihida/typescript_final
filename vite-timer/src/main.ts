//各クラスの生成と初期化

import { AlarmManager } from "./alarmManager";
import { AlarmStorage } from "./alarmStorage";
import { AlarmView } from "./alarmView";
import { SoundPlayer } from "./soundPlayer";
import { TimerManager } from "./timerManager";
import { TimerView } from "./timerView";
import { setupTabs } from "./uiHelper";

const soundPlayer = new SoundPlayer("/alarm.mp3");

// タイマー初期化
const timerManager = new TimerManager();
new TimerView(timerManager, soundPlayer);

// アラーム初期化
const alarmStorage = new AlarmStorage();
const alarmManager = new AlarmManager(alarmStorage);
new AlarmView(alarmManager, soundPlayer);

// タブ切り替え初期化
setupTabs();