import { Stopwatch } from "./stopwatch";
import { Timer } from "./timer";
import { Alarm } from "./alarm";

// ストップウォッチ
const stopwatch = new Stopwatch("sw-display", "laps");

document.getElementById("sw-start")!
  .addEventListener("click", () => stopwatch.start());

document.getElementById("sw-stop")!
  .addEventListener("click", () => stopwatch.stop());

document.getElementById("sw-reset")!
  .addEventListener("click", () => stopwatch.reset());

document.getElementById("sw-lap")!
  .addEventListener("click", () => stopwatch.lap());


// タイマー
const timer = new Timer("tm-display");

const getInputValues = () => {
  const h = Number((document.getElementById("hours") as HTMLInputElement).value) || 0;
  const m = Number((document.getElementById("minutes") as HTMLInputElement).value) || 0;
  const s = Number((document.getElementById("seconds") as HTMLInputElement).value) || 0;
  return { h, m, s };
};

// タイマー部分のイベントリスナーを修正
document.getElementById("tm-start")!
  .addEventListener("click", () => {
    // 一時停止中でない（新規開始またはリセット後）場合のみ、入力値をセットする
    if (!timer.canResume) {
      const { h, m, s } = getInputValues();
      if (h === 0 && m === 0 && s === 0) {
        alert("時間を設定してください");
        return;
      }
      timer.setTime(h, m, s);
    }
    
    // タイマーを開始（一時停止中ならそのまま続きから動く）
    timer.start();
  });

document.getElementById("tm-pause")!
  .addEventListener("click", () => timer.pause());

document.getElementById("tm-reset")!
  .addEventListener("click", () => timer.reset());

const alarm = new Alarm("alarm-list");

document.getElementById("alarm-add")!
  .addEventListener("click", () => {
    const hourEl = document.getElementById("alarm-hour") as HTMLInputElement;
    const minuteEl = document.getElementById("alarm-minute") as HTMLInputElement;

    // 入力が空でないかチェック
    if (hourEl.value === "" || minuteEl.value === "") {
      alert("時間を入力してください");
      return;
    }

    const hour = Number(hourEl.value);
    const minute = Number(minuteEl.value);

    // 範囲チェック
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
      alert("正しい時間を入力してください（時: 0-23, 分: 0-59）");
      return;
    }
  });

  const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");

tabButtons.forEach(button => {
  button.addEventListener("click", () => {
    const target = button.getAttribute("data-tab");

    // ボタンのactive切り替え
    tabButtons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");

    // コンテンツの切り替え
    tabContents.forEach(content => {
      content.classList.remove("active");

      if (content.id === target) {
        content.classList.add("active");
      }
    });
  });
});

// まず、現在の時間にリセットする関数を、イベント外（または上の方）で定義しておきます
const setDefaultAlarmTime = () => {
  const now = new Date();
  const hourEl = document.getElementById("alarm-hour") as HTMLInputElement;
  const minuteEl = document.getElementById("alarm-minute") as HTMLInputElement;
  
  if (hourEl && minuteEl) {
    hourEl.value = String(now.getHours()).padStart(2, "0");
    minuteEl.value = String(now.getMinutes()).padStart(2, "0");
  }
};

// 追加ボタンのイベントリスナー内
document.getElementById("alarm-add")!.addEventListener("click", () => {
  const hourEl = document.getElementById("alarm-hour") as HTMLInputElement;
  const minuteEl = document.getElementById("alarm-minute") as HTMLInputElement;

  if (hourEl.value === "" || minuteEl.value === "") {
    alert("時間を入力してください");
    return;
  }

  const hour = Number(hourEl.value);
  const minute = Number(minuteEl.value);

  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    alert("正しい時間を入力してください");
    return;
  }

  alarm.add(hour, minute);
  
  // 【ここを修正！】空にするのではなく、最新の現在時刻にリセットする
  setDefaultAlarmTime();
});

// 初回起動時も実行
setDefaultAlarmTime();