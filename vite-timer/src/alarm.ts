type AlarmItem = {
  id: number;
  hour: number;
  minute: number;
  enabled: boolean;
};

export class Alarm {
  private alarms: AlarmItem[] = [];
  private maxAlarms = 5;

  private listEl: HTMLElement;

constructor(listId: string) {
  this.listEl = document.getElementById(listId)!;
  
  // 音が終わったら強制的に最初から再生させるイベントを追加
  this.audio.addEventListener('ended', () => {
    if (this.audio.loop) {
      this.audio.currentTime = 0;
      this.audio.play();
    }
  });

  this.load();
  this.startChecking();
  this.render();
}

  // 追加
  add(hour: number, minute: number) {
    if (this.alarms.length >= this.maxAlarms) {
      // alertの代わりに自作メソッドを呼び出す
      this.showSystemMessage("alarm-error", "ERROR: MEMORY FULL (MAX 5)");
      return;
    }

    const newAlarm: AlarmItem = {
      id: Date.now(),
      hour,
      minute,
      enabled: true,
    };

    this.alarms.push(newAlarm);
    this.save();
    this.render();
  }

    private showSystemMessage(elementId: string, message: string) {
    const el = document.getElementById(elementId);
    if (!el) return;

    el.textContent = `> ${message}`;
    el.classList.add("visible");

    // 3秒後に自動で消す
    setTimeout(() => {
      el.classList.remove("visible");
    }, 3000);
  }

  // ON/OFF
  toggle(id: number) {
    this.alarms = this.alarms.map(a =>
      a.id === id ? { ...a, enabled: !a.enabled } : a
    );
    this.save();
    this.render();
  }

  // 削除
  remove(id: number) {
    this.alarms = this.alarms.filter(a => a.id !== id);
    this.save();
    this.render();
  }

  // チェック処理
private startChecking() {
  setInterval(() => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    this.alarms.forEach(alarm => {
      // 秒数 (currentSecond === 0) のチェックを外す
      if (
        alarm.enabled &&
        alarm.hour === currentHour &&
        alarm.minute === currentMinute
      ) {
        // 条件に合致したらすぐに鳴らす
        console.log("アラーム条件一致！実行します。");
        this.ring(alarm.id);
      }
    });
  }, 1000);
}

  // 鳴る処理
private audio = new Audio("alarm.mp3");

private ring(id: number) {
  this.toggle(id); 

  // 音声の設定
  this.audio.currentTime = 0;
  this.audio.loop = true;
  this.audio.play().catch(e => console.error("Play failed", e));

  // --- 自作ダイアログを表示 ---
  const modal = document.getElementById("alarm-modal")!;
  const stopBtn = document.getElementById("modal-stop-btn")!;
  const timeDisplay = document.getElementById("modal-time")!;

  timeDisplay.textContent = new Date().toLocaleTimeString();
  modal.style.display = "flex"; // 画面を表示

  // ストップボタンを押した時の処理
  stopBtn.onclick = () => {
    this.audio.pause();
    this.audio.loop = false;
    modal.style.display = "none"; // 画面を隠す
  };
}

  // 表示
  private render() {
    this.listEl.innerHTML = "";

    if (this.alarms.length === 0) {
      const emptyMsg = document.createElement("p");
      emptyMsg.textContent = "アラームが登録されていません";
      emptyMsg.style.textAlign = "center";
      emptyMsg.style.padding = "20px";
      emptyMsg.style.color = "var(--text-dim)"; // CSS変数を使っている場合
      emptyMsg.style.gridColumn = "1 / -1";   // レイアウト崩れ防止（必要に応じて）
      this.listEl.appendChild(emptyMsg);
      return; // 登録がないのでここで処理を終了する
    }

    this.alarms.forEach(alarm => {
      const li = document.createElement("li");

      const timeSpan = document.createElement("span");
      timeSpan.className = "alarm-time";
      timeSpan.textContent =
        `${String(alarm.hour).padStart(2, "0")}:` +
        `${String(alarm.minute).padStart(2, "0")}`;

      // ボタンをまとめるコンテナ
      const btnGroup = document.createElement("div");
      btnGroup.className = "alarm-btn-group";

      // ONボタン
      const onBtn = document.createElement("button");
      onBtn.textContent = "ON";
      onBtn.className = alarm.enabled ? "status-btn on active-on" : "status-btn on";
      onBtn.onclick = () => { if (!alarm.enabled) this.toggle(alarm.id); };

      // OFFボタン
      const offBtn = document.createElement("button");
      offBtn.textContent = "OFF";
      offBtn.className = !alarm.enabled ? "status-btn off active-off" : "status-btn off";
      offBtn.onclick = () => { if (alarm.enabled) this.toggle(alarm.id); };

      // 削除ボタン
      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "×";
      deleteBtn.className = "delete-btn";
      deleteBtn.onclick = () => this.remove(alarm.id);

      btnGroup.appendChild(onBtn);
      btnGroup.appendChild(offBtn);
      
      li.appendChild(timeSpan);
      li.appendChild(btnGroup);
      li.appendChild(deleteBtn);

      this.listEl.appendChild(li);
    });
  }

  // 保存
  private save() {
    localStorage.setItem("alarms", JSON.stringify(this.alarms));
  }

  // 読み込み
  private load() {
    const data = localStorage.getItem("alarms");
    if (data) {
      this.alarms = JSON.parse(data);
    }
  }
}

