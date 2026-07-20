export class Timer {
  private totalTime: number = 0;
  private remainingTime: number = 0;
  private startTime: number = 0;
  private timerId: number | null = null;
  private isRunning: boolean = false;

  private display: HTMLElement;

  constructor(displayId: string) {
    this.display = document.getElementById(displayId)!;
  }

  setTime(hours: number, minutes: number, seconds: number) {
    this.totalTime =
      hours * 3600000 +
      minutes * 60000 +
      seconds * 1000;

    this.remainingTime = this.totalTime;
    this.updateDisplay();
  }

  start() {
    if (this.isRunning || this.remainingTime <= 0) return;

    this.isRunning = true;
    this.startTime = Date.now();

    this.timerId = setInterval(() => this.update(), 10);
  }

  pause() {
    if (!this.isRunning) return;

    this.isRunning = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
    }
  }

  reset() {
    this.pause();
    this.remainingTime = this.totalTime;
    this.updateDisplay();
  }

  private update() {
    const elapsed = Date.now() - this.startTime;
    this.remainingTime -= elapsed;
    this.startTime = Date.now();

    if (this.remainingTime <= 0) {
      this.remainingTime = 0;
      this.finish();
    }

    this.updateDisplay();
  }

  private finish() {
    this.pause();
    alert("時間になりました！");
  }

  private updateDisplay() {
    const totalSeconds = Math.floor(this.remainingTime / 1000);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds / 60) % 60;
    const seconds = totalSeconds % 60;

    this.display.textContent =
      `${String(hours).padStart(2, "0")}:` +
      `${String(minutes).padStart(2, "0")}:` +
      `${String(seconds).padStart(2, "0")}`;
  }
}