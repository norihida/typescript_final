//タイマー画面の表示更新・入力制御・完了モーダル制御

import { SoundPlayer } from "./soundPlayer";
import { TimerManager } from "./timerManager";
import type { TimerState } from "./types";
import { setupLoopingInput } from "./uiHelper";

export class TimerView {
  private timerManager: TimerManager;
  private soundPlayer: SoundPlayer;
  private displayEl: HTMLElement;
  private hourInput: HTMLInputElement;
  private minInput: HTMLInputElement;
  private secInput: HTMLInputElement;
  private startBtn: HTMLButtonElement;
  private pauseBtn: HTMLElement;
  private resetBtn: HTMLElement;
  private modalEl: HTMLElement;
  private modalStopBtn: HTMLElement;

  constructor(timerManager: TimerManager, soundPlayer: SoundPlayer) {
    this.timerManager = timerManager;
    this.soundPlayer = soundPlayer;
    this.displayEl = document.getElementById("tm-display")!;
    this.hourInput = document.getElementById("hours") as HTMLInputElement;
    this.minInput = document.getElementById("minutes") as HTMLInputElement;
    this.secInput = document.getElementById("seconds") as HTMLInputElement;
    this.startBtn = document.getElementById("tm-start") as HTMLButtonElement;
    this.pauseBtn = document.getElementById("tm-pause")!;
    this.resetBtn = document.getElementById("tm-reset")!;
    this.modalEl = document.getElementById("tm-modal")!;
    this.modalStopBtn = document.getElementById("tm-modal-stop-btn")!;

    this.init();
  }

  private init(): void {
    setupLoopingInput("hours", -1, 100);
    setupLoopingInput("minutes", -1, 60);
    setupLoopingInput("seconds", -1, 60);

    const onInputChanged = () => this.updateStartButtonState();
    this.hourInput.addEventListener("input", onInputChanged);
    this.minInput.addEventListener("input", onInputChanged);
    this.secInput.addEventListener("input", onInputChanged);
    this.hourInput.addEventListener("blur", onInputChanged);
    this.minInput.addEventListener("blur", onInputChanged);
    this.secInput.addEventListener("blur", onInputChanged);

    this.timerManager.setCallbacks({
      onTick: (remainingMs) => this.renderTime(remainingMs),
      onStateChange: (state) => this.handleStateChange(state),
      onExpire: () => this.handleExpire(),
    });

    this.startBtn.addEventListener("click", () => this.handleStartClick());
    this.pauseBtn.addEventListener("click", () => this.timerManager.pause());
    this.resetBtn.addEventListener("click", () => this.timerManager.reset());
    this.modalStopBtn.addEventListener("click", () => this.handleModalClose());

    this.updateStartButtonState();
  }

  private updateStartButtonState(): void {
    const state = this.timerManager.getState();
    if (state === "running" || state === "paused") {
      this.startBtn.disabled = false;
      return;
    }

    const h = Number(this.hourInput.value) || 0;
    const m = Number(this.minInput.value) || 0;
    const s = Number(this.secInput.value) || 0;
    this.startBtn.disabled = h === 0 && m === 0 && s === 0;
  }

  private handleStartClick(): void {
    const state = this.timerManager.getState();

    // 一時停止中からの再開時は入力値を再セットせずそのまま開始
    if (state === "paused") {
      this.timerManager.start();
      return;
    }

    // 待機中（新規開始）または動作中（再カウントダウン）の場合は入力値をセット
    const h = Number(this.hourInput.value) || 0;
    const m = Number(this.minInput.value) || 0;
    const s = Number(this.secInput.value) || 0;

    if (h === 0 && m === 0 && s === 0) return;

    this.timerManager.setTime(h, m, s);
    this.timerManager.start();
  }

  private handleStateChange(state: TimerState): void {
    const shouldDisableInputs = state !== "idle";
    this.hourInput.disabled = shouldDisableInputs;
    this.minInput.disabled = shouldDisableInputs;
    this.secInput.disabled = shouldDisableInputs;

    if (state === "paused") {
      this.displayEl.classList.add("paused");
    } else {
      this.displayEl.classList.remove("paused");
    }

    this.updateStartButtonState();
  }

  private handleExpire(): void {
    this.soundPlayer.play("timer");
    this.modalEl.style.display = "flex";
  }

  private handleModalClose(): void {
    this.soundPlayer.stop("timer");
    this.modalEl.style.display = "none";
    this.timerManager.reset();
  }

  private renderTime(remainingMs: number): void {
    const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds / 60) % 60;
    const seconds = totalSeconds % 60;

    this.displayEl.textContent =
      `${String(hours).padStart(2, "0")}:` +
      `${String(minutes).padStart(2, "0")}:` +
      `${String(seconds).padStart(2, "0")}`;
  }
}