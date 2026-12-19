import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { SoundPlayer } from "../src/soundPlayer";

describe("SoundPlayer", () => {
  let latestAudioInstance: {
    currentTime: number;
    loop: boolean;
    play: ReturnType<typeof vi.fn>;
    pause: ReturnType<typeof vi.fn>;
    triggerEnded: () => void;
  };

  beforeEach(() => {
    class MockAudio {
      currentTime = 0;
      loop = false;
      play = vi.fn().mockResolvedValue(undefined);
      pause = vi.fn();
      private listeners = new Map<string, () => void>();

      constructor(_path?: string) {
        latestAudioInstance = {
          get currentTime() {
            return audioSelf.currentTime;
          },
          set currentTime(v: number) {
            audioSelf.currentTime = v;
          },
          get loop() {
            return audioSelf.loop;
          },
          set loop(v: boolean) {
            audioSelf.loop = v;
          },
          play: this.play,
          pause: this.pause,
          triggerEnded: () => {
            this.listeners.get("ended")?.();
          },
        };
        const audioSelf = this;
      }

      addEventListener(event: string, cb: () => void) {
        this.listeners.set(event, cb);
      }
    }

    vi.stubGlobal("Audio", MockAudio);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("play でループ再生が開始されること", () => {
    const player = new SoundPlayer("/alarm.mp3");
    player.play("timer");

    expect(latestAudioInstance.loop).toBe(true);
    expect(latestAudioInstance.play).toHaveBeenCalledTimes(1);
  });

  it("複数ソースが同時再生されたとき、2つ目では再生がやり直されないこと", () => {
    const player = new SoundPlayer("/alarm.mp3");
    player.play("timer");
    player.play("alarm");

    expect(latestAudioInstance.play).toHaveBeenCalledTimes(1);
  });

  it("同時再生中に片方だけ stop しても音声は止まらず、両方 stop した時に停止すること", () => {
    const player = new SoundPlayer("/alarm.mp3");
    player.play("timer");
    player.play("alarm");

    player.stop("alarm");
    expect(latestAudioInstance.pause).not.toHaveBeenCalled();
    expect(latestAudioInstance.loop).toBe(true);

    player.stop("timer");
    expect(latestAudioInstance.pause).toHaveBeenCalledTimes(1);
    expect(latestAudioInstance.loop).toBe(false);
    expect(latestAudioInstance.currentTime).toBe(0);
  });

  it("ループ有効時に ended イベントが発火すると最初から再生されること", () => {
    const player = new SoundPlayer("/alarm.mp3");
    player.play("alarm");
    latestAudioInstance.currentTime = 10;

    latestAudioInstance.triggerEnded();
    expect(latestAudioInstance.currentTime).toBe(0);
    expect(latestAudioInstance.play).toHaveBeenCalledTimes(2);
  });

  it("すべて stop したあとに再度 play すると再び再生が開始されること", () => {
    const player = new SoundPlayer("/alarm.mp3");
    player.play("timer");
    player.stop("timer");

    player.play("alarm");
    expect(latestAudioInstance.play).toHaveBeenCalledTimes(2);
    expect(latestAudioInstance.loop).toBe(true);
  });

  it("未登録の識別子を stop に渡しても再生中の音声に影響しないこと", () => {
    const player = new SoundPlayer("/alarm.mp3");
    player.play("timer");

    player.stop("unknown");
    expect(latestAudioInstance.pause).not.toHaveBeenCalled();
    expect(latestAudioInstance.loop).toBe(true);
  });
});