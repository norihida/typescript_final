//通知音（/alarm.mp3）のループ再生・停止管理（同時鳴動の競合防止付き）

export class SoundPlayer {
  private audio: HTMLAudioElement;
  private activeSources = new Set<string>();

  constructor(audioPath: string = "/alarm.mp3") {
    this.audio = new Audio(audioPath);

    // 音が終わったら強制的に最初から再生させるフォールバック
    this.audio.addEventListener("ended", () => {
      if (this.audio.loop) {
        this.audio.currentTime = 0;
        this.audio.play().catch((e) => console.error("Audio replay failed:", e));
      }
    });
  }

  play(sourceId: string): void {
    const wasEmpty = this.activeSources.size === 0;
    this.activeSources.add(sourceId);

    if (wasEmpty) {
      this.audio.currentTime = 0;
      this.audio.loop = true;
      this.audio.play().catch((e) => console.error("Audio play failed:", e));
    }
  }

  stop(sourceId: string): void {
    this.activeSources.delete(sourceId);

    if (this.activeSources.size === 0) {
      this.audio.pause();
      this.audio.loop = false;
      this.audio.currentTime = 0;
    }
  }
}