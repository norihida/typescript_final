export class Stopwatch {
  private startTime: number = 0;
  private elapsedTime: number = 0;
  private timerId: number | null = null;
  private isRunning: boolean = false;

  private display: HTMLElement;
  private lapsContainer: HTMLElement;

  constructor(displayId: string, lapsId: string) {
    this.display = document.getElementById(displayId)!;
    this.lapsContainer = document.getElementById(lapsId)!;
  }

  start() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.startTime = Date.now() - this.elapsedTime;

    this.timerId = setInterval(() => this.update(), 10);
  }

  stop() {
    if (!this.isRunning) return;

    this.isRunning = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
    }
  }

  reset() {
    this.stop();
    this.elapsedTime = 0;
    this.display.textContent = "00:00:00.000";
    this.lapsContainer.innerHTML = "";
  }

  lap() {
    if (!this.isRunning) return;

    const li = document.createElement("li");
    li.textContent = `Lap ${this.lapsContainer.children.length + 1}: ${this.formatTime(this.elapsedTime)}`;
    this.lapsContainer.appendChild(li);
  }

  private update() {
    this.elapsedTime = Date.now() - this.startTime;
    this.display.textContent = this.formatTime(this.elapsedTime);
  }

  private formatTime(ms: number): string {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor(ms / 60000) % 60;
    const seconds = Math.floor(ms / 1000) % 60;
    const milliseconds = ms % 1000;

    return (
      `${String(hours).padStart(2, "0")}:` +
      `${String(minutes).padStart(2, "0")}:` +
      `${String(seconds).padStart(2, "0")}.` +
      `${String(milliseconds).padStart(3, "0")}`
    );
  }
}