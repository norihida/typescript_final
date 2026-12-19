//アラーム画面のリスト描画・操作イベント・通知モーダル制御

import { AlarmManager } from "./alarmManager";
import { SoundPlayer } from "./soundPlayer";
import type { AlarmItem } from "./types";
import { setupLoopingInput } from "./uiHelper";

export class AlarmView {
  private alarmManager: AlarmManager;
  private soundPlayer: SoundPlayer;
  private listEl: HTMLElement;
  private countEl: HTMLElement;
  private noticeEl: HTMLElement;
  private hourInput: HTMLInputElement;
  private minuteInput: HTMLInputElement;
  private addBtn: HTMLButtonElement;
  private modalEl: HTMLElement;
  private modalTimeEl: HTMLElement;
  private modalStopBtn: HTMLElement;

  constructor(alarmManager: AlarmManager, soundPlayer: SoundPlayer) {
    this.alarmManager = alarmManager;
    this.soundPlayer = soundPlayer;
    this.listEl = document.getElementById("alarm-list")!;
    this.countEl = document.getElementById("alarm-count")!;
    this.noticeEl = document.getElementById("alarm-error")!;
    this.hourInput = document.getElementById("alarm-hour") as HTMLInputElement;
    this.minuteInput = document.getElementById("alarm-minute") as HTMLInputElement;
    this.addBtn = document.getElementById("alarm-add") as HTMLButtonElement;
    this.modalEl = document.getElementById("alarm-modal")!;
    this.modalTimeEl = document.getElementById("modal-time")!;
    this.modalStopBtn = document.getElementById("modal-stop-btn")!;

    this.init();
  }

  private init(): void {
    setupLoopingInput("alarm-hour", -1, 24);
    setupLoopingInput("alarm-minute", -1, 60);

    const onInputChanged = () => this.updateAddButtonState();
    this.hourInput.addEventListener("input", onInputChanged);
    this.minuteInput.addEventListener("input", onInputChanged);
    this.hourInput.addEventListener("blur", onInputChanged);
    this.minuteInput.addEventListener("blur", onInputChanged);

    this.setDefaultAlarmTime();

    this.alarmManager.setCallbacks({
      onChange: (alarms) => this.render(alarms),
      onRing: () => this.handleRing(),
    });

    this.addBtn.addEventListener("click", () => this.handleAddClick());
    this.modalStopBtn.addEventListener("click", () => this.handleModalClose());

    this.render(this.alarmManager.getAlarms());
    this.alarmManager.startChecking();
  }

  private setDefaultAlarmTime(): void {
    const now = new Date();
    this.hourInput.value = String(now.getHours()).padStart(2, "0");
    this.minuteInput.value = String(now.getMinutes()).padStart(2, "0");
  }

  private updateAddButtonState(): void {
    const alarms = this.alarmManager.getAlarms();
    const max = this.alarmManager.getMaxAlarms();
    const isFull = this.alarmManager.isFull();

    this.countEl.textContent = isFull
      ? `MEMORY: ${alarms.length} / ${max} (MAX)`
      : `MEMORY: ${alarms.length} / ${max}`;
    this.countEl.classList.toggle("full", isFull);

    if (isFull) {
      this.addBtn.disabled = true;
      this.noticeEl.textContent = "";
      this.noticeEl.classList.remove("visible");
      return;
    }

    const hour = Number(this.hourInput.value);
    const minute = Number(this.minuteInput.value);
    const isInvalid =
      this.hourInput.value === "" ||
      this.minuteInput.value === "" ||
      isNaN(hour) ||
      isNaN(minute) ||
      hour < 0 ||
      hour > 23 ||
      minute < 0 ||
      minute > 59;

    if (isInvalid) {
      this.addBtn.disabled = true;
      this.noticeEl.textContent = "> INVALID TIME (00:00-23:59)";
      this.noticeEl.classList.add("visible");
      return;
    }

    if (this.alarmManager.isDuplicate(hour, minute)) {
      this.addBtn.disabled = true;
      this.noticeEl.textContent = "> ALREADY REGISTERED";
      this.noticeEl.classList.add("visible");
      return;
    }

    this.addBtn.disabled = false;
    this.noticeEl.textContent = "";
    this.noticeEl.classList.remove("visible");
  }

  private handleAddClick(): void {
    const hour = Number(this.hourInput.value);
    const minute = Number(this.minuteInput.value);

    if (
      this.hourInput.value === "" ||
      this.minuteInput.value === "" ||
      isNaN(hour) ||
      isNaN(minute) ||
      hour < 0 ||
      hour > 23 ||
      minute < 0 ||
      minute > 59
    ) {
      this.updateAddButtonState();
      return;
    }

    const added = this.alarmManager.add(hour, minute);
    if (added) {
      this.setDefaultAlarmTime();
      this.updateAddButtonState();
    }
  }

  private handleRing(): void {
    this.soundPlayer.play("alarm");
    this.modalTimeEl.textContent = new Date().toLocaleTimeString();
    this.modalEl.style.display = "flex";
  }

  private handleModalClose(): void {
    this.soundPlayer.stop("alarm");
    this.modalEl.style.display = "none";
  }

  private render(alarms: AlarmItem[]): void {
    this.listEl.innerHTML = "";
    this.updateAddButtonState();

    if (alarms.length === 0) {
      const emptyMsg = document.createElement("p");
      emptyMsg.textContent = "アラームが登録されていません";
      emptyMsg.style.textAlign = "center";
      emptyMsg.style.padding = "20px";
      emptyMsg.style.color = "var(--text-dim)";
      emptyMsg.style.gridColumn = "1 / -1";
      this.listEl.appendChild(emptyMsg);
      return;
    }

    alarms.forEach((alarm) => {
      const li = document.createElement("li");

      const timeSpan = document.createElement("span");
      timeSpan.className = "alarm-time";
      timeSpan.textContent =
        `${String(alarm.hour).padStart(2, "0")}:` +
        `${String(alarm.minute).padStart(2, "0")}`;

      const btnGroup = document.createElement("div");
      btnGroup.className = "alarm-btn-group";

      const onBtn = document.createElement("button");
      onBtn.textContent = "ON";
      onBtn.className = alarm.enabled ? "status-btn on active-on" : "status-btn on";
      onBtn.onclick = () => {
        if (!alarm.enabled) this.alarmManager.toggle(alarm.id);
      };

      const offBtn = document.createElement("button");
      offBtn.textContent = "OFF";
      offBtn.className = !alarm.enabled ? "status-btn off active-off" : "status-btn off";
      offBtn.onclick = () => {
        if (alarm.enabled) this.alarmManager.toggle(alarm.id);
      };

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "×";
      deleteBtn.className = "delete-btn";
      deleteBtn.onclick = () => this.alarmManager.remove(alarm.id);

      btnGroup.appendChild(onBtn);
      btnGroup.appendChild(offBtn);

      li.appendChild(timeSpan);
      li.appendChild(btnGroup);
      li.appendChild(deleteBtn);

      this.listEl.appendChild(li);
    });
  }
}