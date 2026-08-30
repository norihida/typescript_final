import { Timer } from "./timer";
import { Alarm } from "./alarm";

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
        showSystemMessage("tm-error", "TIME NOT SET");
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

const setupLoopingInputs = () => {
  const loopInput = (id: string, minLimit: number, maxLimit: number) => {
    const el = document.getElementById(id) as HTMLInputElement;
    if (!el) return;

    el.addEventListener("input", () => {
      let val = parseInt(el.value);

      // ループ処理
      if (val >= maxLimit) el.value = "0";
      if (val <= minLimit) el.value = String(maxLimit - 1);
      
      // 空欄になった場合の処理（バックスペースで消した時など）
      if (isNaN(val)) el.value = "0";

      // 2桁表示を維持するための整形（1桁の時に0を付ける）
      // タイマーの3桁問題を解決するために、入力された値を常にチェックします
      if (el.value.length > 2 && id !== "hours") {
          el.value = el.value.slice(-2);
      }
    });
  };

  // アラーム用（0-23, 0-59）
  loopInput("alarm-hour", -1, 24);
  loopInput("alarm-minute", -1, 60);

  // タイマー用（時だけは99までOKにする例）
  loopInput("hours", -1, 100);
  loopInput("minutes", -1, 60);
  loopInput("seconds", -1, 60);
};

// 実行
setupLoopingInputs();

const showSystemMessage = (elementId: string, message: string) => {
  const el = document.getElementById(elementId)!;
  el.textContent = `> ERROR: ${message}`;
  el.classList.add("visible");

  // 3秒後に自動で消す
  setTimeout(() => {
    el.classList.remove("visible");
  }, 3000);
};