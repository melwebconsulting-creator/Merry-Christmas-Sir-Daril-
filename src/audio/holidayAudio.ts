/**
 * Star Ng Pasko Background Music & Subtle Chime SFX Engine
 * Uses the embedded Star Ng Pasko audio file (extracted cleanly to fast-start .m4a
 * with the original .mp4 fallback) using relative paths so it works on GitHub Pages.
 */

import { MUSIC_CONFIG } from '../content/storyContent';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class HolidayAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private fadeTimer: number | null = null;
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private isPlaying = false;
  private listeners = new Set<(playing: boolean) => void>();

  private ensureAudioEl(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioEl) {
      const audio = document.createElement('audio');
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      audio.setAttribute('playsinline', 'true');
      audio.setAttribute('webkit-playsinline', 'true');

      // Track paths are configurable in content.js (relative paths for GitHub Pages)
      const m4aSource = document.createElement('source');
      m4aSource.src = MUSIC_CONFIG.primaryTrack;
      m4aSource.type = 'audio/mp4';
      audio.appendChild(m4aSource);

      const mp4Source = document.createElement('source');
      mp4Source.src = MUSIC_CONFIG.fallbackTrack;
      mp4Source.type = 'video/mp4';
      audio.appendChild(mp4Source);

      audio.addEventListener('play', () => {
        this.isPlaying = true;
        this.notify();
      });
      audio.addEventListener('pause', () => {
        this.isPlaying = false;
        this.notify();
      });

      this.audioEl = audio;
    }
    return this.audioEl;
  }

  private ensureSfxCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.2;
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private notify() {
    this.listeners.forEach((cb) => cb(this.isPlaying));
  }

  public subscribe(cb: (playing: boolean) => void): () => void {
    this.listeners.add(cb);
    cb(this.isPlaying);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private fadeVolumeTo(target: number, durationMs: number) {
    const audio = this.audioEl;
    if (!audio) return;
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    const start = audio.volume;
    const steps = Math.max(1, Math.floor(durationMs / 40));
    let current = 0;
    this.fadeTimer = window.setInterval(() => {
      current += 1;
      const t = Math.min(1, current / steps);
      audio.volume = Math.max(0, Math.min(1, start + (target - start) * t));
      if (t >= 1 && this.fadeTimer !== null) {
        window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }, 40);
  }

  public startMusic(): void {
    const audio = this.ensureAudioEl();
    if (!audio) return;
    if (!audio.paused) return;

    audio.volume = 0.05;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          this.isPlaying = true;
          this.fadeVolumeTo(0.85, 1600);
          this.notify();
        })
        .catch(() => {
          this.isPlaying = false;
          this.notify();
        });
    } else {
      this.fadeVolumeTo(0.85, 1600);
    }
  }

  public stopMusic(): void {
    const audio = this.audioEl;
    if (!audio) return;
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    audio.pause();
    this.isPlaying = false;
    this.notify();
  }

  public toggleMusic(): boolean {
    if (this.isPlaying) {
      this.stopMusic();
      return false;
    }
    this.startMusic();
    return true;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  private playBellTone(freq: number, startOffset: number, duration: number, volume: number) {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.08);
  }

  public playChime(pitch: number = 84): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureSfxCtx();
    if (!ctx) return;
    this.playBellTone(midiToFreq(pitch), 0, 1.2, 0.14);
    this.playBellTone(midiToFreq(pitch + 4), 0.07, 1.3, 0.1);
  }

  public playSparkleBurst(): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureSfxCtx();
    if (!ctx) return;
    [79, 84, 88, 91].forEach((note, idx) => {
      this.playBellTone(midiToFreq(note), idx * 0.06, 0.9, 0.09);
    });
  }

  public playClockStrike(): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureSfxCtx();
    if (!ctx) return;
    this.playBellTone(midiToFreq(55), 0, 2.8, 0.2);
    this.playBellTone(midiToFreq(67), 0.03, 2.4, 0.12);
    this.playBellTone(midiToFreq(79), 0.08, 2.0, 0.09);
  }
}

export const holidayAudio = new HolidayAudioEngine();
