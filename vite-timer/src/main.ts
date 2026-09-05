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
        showSystemMessage("tm-error", "TIME SETUP REQUIRED");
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
      // 1. まず、3桁以上の入力を防ぐ（末尾の2桁を強制的に取得）
      // これにより、111 と打っても 11 になり、011 と打っても 11 になります
      if (el.value.length > 2) {
        el.value = el.value.slice(-2);
      }

      // 2. 数値として解釈（これで 000 や 011 などの余分な0が消える）
      let val = parseInt(el.value, 10);

      // 3. 空（消された時）や、0が連続した場合は 0 に固定
      if (isNaN(val)) {
        el.value = "0";
        return;
      }

      // 4. ループ処理
      if (val >= maxLimit) val = 0;
      if (val <= minLimit) val = maxLimit - 1;

      // 5. 最終的な値を文字列としてセット（0000 -> "0", 011 -> "11"）
      el.value = val.toString();
    });

    // フォーカスが外れた時、万が一空だったら0を入れる（念押し）
    el.addEventListener("blur", () => {
      if (el.value === "") el.value = "0";
    });
  };

  // すべての項目を2桁制限（maxLimit 24 or 60 or 100）でループさせる
  loopInput("alarm-hour", -1, 24);
  loopInput("alarm-minute", -1, 60);
  loopInput("hours", -1, 100); // 99の次が0
  loopInput("minutes", -1, 60);
  loopInput("seconds", -1, 60);
};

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