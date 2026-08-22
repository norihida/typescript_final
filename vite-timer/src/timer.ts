export class Timer {
  private totalTime: number = 0;
  private remainingTime: number = 0;
  private startTime: number = 0;
  private timerId: number | null = null;
  private isRunning: boolean = false;
  private isPaused: boolean = false; // 再開判定用のフラグ

  private display: HTMLElement;
  private audio = new Audio("/alarm.mp3"); // 音声の追加

  constructor(displayId: string) {
    this.display = document.getElementById(displayId)!;
  }

  // 外部から現在の状態を確認するためのゲッター
  get canResume(): boolean {
    return this.isPaused && this.remainingTime > 0;
  }

  setTime(hours: number, minutes: number, seconds: number) {
    this.totalTime =
      hours * 3600000 +
      minutes * 60000 +
      seconds * 1000;

    this.remainingTime = this.totalTime;
    this.isPaused = false; // 新しくセットしたら一時停止状態を解除
    this.updateDisplay();
  }

  start() {
    if (this.isRunning || this.remainingTime <= 0) return;

    // 再開するので赤色クラスを消す
    this.display.classList.remove("paused");

    this.isRunning = true;
    this.isPaused = false;
    this.startTime = Date.now();
    this.timerId = setInterval(() => this.update(), 10);
  }

  pause() {
    if (!this.isRunning) return;

    // クラスを追加（これで赤くなるはず）
    this.display.classList.add("paused");
    console.log("Paused class added:", this.display.classList.contains("paused")); // デバッグ用

    this.isRunning = false;
    this.isPaused = true;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
    }
  }

  reset() {
    this.pause();
    this.isPaused = false;
    this.remainingTime = 0;
    
    // リセット時も赤色を消す（初期状態の青に戻す）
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

    // 1. 音声をループ再生
    this.audio.currentTime = 0;
    this.audio.loop = true;
    this.audio.play().catch(e => console.error("Play failed", e));

    // 2. タイマー用モーダルの要素を取得
    const modal = document.getElementById("tm-modal")!;
    const stopBtn = document.getElementById("tm-modal-stop-btn")!;

    // 3. モーダルを表示
    modal.style.display = "flex";

    // 4. ストップボタンが押された時の処理
    stopBtn.onclick = () => {
      this.audio.pause();
      this.audio.loop = false;
      this.audio.currentTime = 0;
      modal.style.display = "none";
      
      this.reset(); // タイマーを初期状態に戻す（必要に応じて）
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