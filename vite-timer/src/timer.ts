export class Timer {
  private totalTime: number = 0;
  private remainingTime: number = 0;
  private startTime: number = 0;
  private timerId: number | null = null;
  private isRunning: boolean = false;
  private isPaused: boolean = false;

  private display: HTMLElement;
  private audio = new Audio("/alarm.mp3");

  // --- 追加：入力要素を保持するプロパティ ---
  private hourInput: HTMLInputElement;
  private minInput: HTMLInputElement;
  private secInput: HTMLInputElement;

  constructor(displayId: string) {
    this.display = document.getElementById(displayId)!;
    
    // --- 追加：HTMLから入力欄を取得 ---
    this.hourInput = document.getElementById("hours") as HTMLInputElement;
    this.minInput = document.getElementById("minutes") as HTMLInputElement;
    this.secInput = document.getElementById("seconds") as HTMLInputElement;
  }

  // --- 追加：入力欄の有効/無効を切り替えるメソッド ---
  private toggleInputs(disabled: boolean) {
    this.hourInput.disabled = disabled;
    this.minInput.disabled = disabled;
    this.secInput.disabled = disabled;
  }

  get canResume(): boolean {
    return this.isPaused && this.remainingTime > 0;
  }

  setTime(hours: number, minutes: number, seconds: number) {
    this.totalTime =
      hours * 3600000 +
      minutes * 60000 +
      seconds * 1000;

    this.remainingTime = this.totalTime;
    this.isPaused = false;
    this.updateDisplay();
  }

  start() {
    if (this.isRunning || this.remainingTime <= 0) return;

    // --- 追加：開始時に入力欄を編集不可にする ---
    this.toggleInputs(true);

    this.display.classList.remove("paused");
    this.isRunning = true;
    this.isPaused = false;
    this.startTime = Date.now();
    this.timerId = setInterval(() => this.update(), 10);
  }

  pause() {
    if (!this.isRunning) return;

    this.display.classList.add("paused");
    this.isRunning = false;
    this.isPaused = true;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
    }
    // 注意：一時停止中も入力は不可のままにするため、ここではtoggleInputsは呼びません
  }

  reset() {
    this.pause();
    this.isPaused = false;
    this.remainingTime = 0;
    
    // --- 追加：リセット時に入力欄を編集可能に戻す ---
    this.toggleInputs(false);

    this.display.classList.remove("paused");
    this.updateDisplay();
  }

  private update() {
    const now = Date.now();
    const elapsed = now - this.startTime;
    this.remainingTime -= elapsed;
    this.startTime = now;

    if (this.remainingTime <= 0) {
      this.remainingTime = 0;
      this.finish();
    }

    this.updateDisplay();
  }

  private finish() {
    this.pause();
    this.isPaused = false;

    this.audio.currentTime = 0;
    this.audio.loop = true;
    this.audio.play().catch(e => console.error("Play failed", e));

    const modal = document.getElementById("tm-modal")!;
    const stopBtn = document.getElementById("tm-modal-stop-btn")!;

    modal.style.display = "flex";

    stopBtn.onclick = () => {
      this.audio.pause();
      this.audio.loop = false;
      this.audio.currentTime = 0;
      modal.style.display = "none";
      
      this.reset(); // ここでresetを呼ぶので、入力欄も自動的に有効に戻ります
    };
  }

  private updateDisplay() {
    const totalSeconds = Math.max(0, Math.floor(this.remainingTime / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds / 60) % 60;
    const seconds = totalSeconds % 60;

    this.display.textContent =
      `${String(hours).padStart(2, "0")}:` +
      `${String(minutes).padStart(2, "0")}:` +
      `${String(seconds).padStart(2, "0")}`;
  }
}

