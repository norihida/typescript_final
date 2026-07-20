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
    this.load();
    this.startChecking();
    this.render();
  }

  // 追加
  add(hour: number, minute: number) {
    if (this.alarms.length >= this.maxAlarms) {
      alert("アラームは最大5件までです");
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
  // 1. 重要：アラートを出す前に enabled を false にして、次の秒でまた鳴るのを防ぐ
  this.toggle(id); 

  // 2. 音声再生の試行
  this.audio.currentTime = 0;
  const playPromise = this.audio.play();

  if (playPromise !== undefined) {
    playPromise.catch(error => {
      console.error("音声再生がブロックされました。画面を一度クリックしてください。", error);
    });
  }

  // 3. 通知（alertは処理を止めるので最後が良い）
  // setTimeoutでわずかに遅らせることで、ブラウザが音声を再生する時間を確保しやすくなります
  setTimeout(() => {
    alert(`アラームの時間です！ (${new Date().toLocaleTimeString()})`);
  }, 100);
}

  // 表示
  private render() {
    this.listEl.innerHTML = "";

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

