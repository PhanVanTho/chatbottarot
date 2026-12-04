// Cosmic Sound Engine for Tarot Talk
// Replaces harsh continuous sine oscillators with genuine ambient meditation music
// and soothing celestial wind chime / singing bowl sound effects.

import { API_ROOT } from '../api';

class CosmicSoundEngine {
  private isMuted: boolean = false;
  private isAmbientPlaying: boolean = false;
  private ambientAudio: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private fadeInterval: any = null;

  constructor() {
    const saved = localStorage.getItem('tarot_sound_enabled');
    // Default to enabled (true) or user's preference
    this.isMuted = saved === 'false';
    this.initAudioPlayer();
  }

  private initAudioPlayer() {
    if (typeof window === 'undefined') return;

    try {
      this.ambientAudio = new Audio();
      this.ambientAudio.loop = true;
      this.ambientAudio.volume = 0.0;
      this.ambientAudio.preload = 'auto';

      // Primary source from frontend public folder, with backend fallback
      const primaryUrl = '/audio/meditation_ambient.wav';
      const fallbackUrl = `${API_ROOT}/tarot/meditation_ambient.wav`;

      this.ambientAudio.src = primaryUrl;
      this.ambientAudio.onerror = () => {
        if (this.ambientAudio && this.ambientAudio.src !== fallbackUrl) {
          this.ambientAudio.src = fallbackUrl;
          if (this.isAmbientPlaying && !this.isMuted) {
            this.ambientAudio.play().catch(() => {});
          }
        }
      };
    } catch (e) {
      console.warn('Unable to initialize ambient audio element:', e);
    }
  }

  private initWebAudio() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    localStorage.setItem('tarot_sound_enabled', (!this.isMuted).toString());
    if (this.isMuted) {
      this.stopAmbient();
    } else {
      this.startAmbient();
    }
    return !this.isMuted;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    localStorage.setItem('tarot_sound_enabled', (!this.isMuted).toString());
    if (this.isMuted) {
      this.stopAmbient();
    }
  }

  /**
   * Phát nhạc nền thiền định êm dịu thực thụ (Ambient Meditation Music)
   * Fade-in mượt mà, không giật, không dùng sóng âm hú liên tục.
   */
  public startAmbient() {
    if (this.isMuted) return;
    this.initWebAudio();

    if (!this.ambientAudio) {
      this.initAudioPlayer();
    }

    if (this.ambientAudio) {
      try {
        if (this.fadeInterval) clearInterval(this.fadeInterval);
        this.ambientAudio.volume = 0.0;
        const playPromise = this.ambientAudio.play();

        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              this.isAmbientPlaying = true;
              // Smooth fade-in to ultra-gentle Zen ambient volume (12% = 0.12)
              const targetVol = 0.12;
              const step = 0.01;
              this.fadeInterval = setInterval(() => {
                if (!this.ambientAudio) return;
                if (this.ambientAudio.volume < targetVol) {
                  this.ambientAudio.volume = Math.min(targetVol, this.ambientAudio.volume + step);
                } else {
                  clearInterval(this.fadeInterval);
                }
              }, 70);
            })
            .catch((err) => {
              // Browser autoplay policy might require user click first
              console.warn('Ambient audio awaiting user gesture:', err?.message);
            });
        }
      } catch (err) {
        console.warn('Ambient music play error:', err);
      }
    }
  }

  /**
   * Dừng nhạc nền với hiệu ứng fade-out êm ái
   */
  public stopAmbient() {
    if (!this.ambientAudio || !this.isAmbientPlaying) return;
    try {
      if (this.fadeInterval) clearInterval(this.fadeInterval);
      const step = 0.02;
      this.fadeInterval = setInterval(() => {
        if (!this.ambientAudio) return;
        if (this.ambientAudio.volume > 0.01) {
          this.ambientAudio.volume = Math.max(0, this.ambientAudio.volume - step);
        } else {
          this.ambientAudio.pause();
          this.ambientAudio.volume = 0.0;
          this.isAmbientPlaying = false;
          clearInterval(this.fadeInterval);
        }
      }, 50);
    } catch (e) {
      this.isAmbientPlaying = false;
    }
  }

  /**
   * Hiệu ứng âm thanh: Tiếng xáo bài êm dịu (Soft Paper Slide Texture)
   * Sử dụng bộ lọc lowpass 500Hz cắt sạch mọi tiếng rít tần số cao.
   */
  public playShuffle() {
    if (this.isMuted) return;
    this.initWebAudio();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const duration = 0.55;
      const bufferSize = Math.floor(this.audioCtx.sampleRate * duration);
      const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        const t = i / bufferSize;
        // Soft envelope simulating card sheets gliding
        const env = Math.sin(t * Math.PI) * (0.4 + 0.6 * Math.sin(t * 18));
        data[i] = (Math.random() * 2 - 1) * env * 0.14;
      }

      const noiseSource = this.audioCtx.createBufferSource();
      noiseSource.buffer = buffer;

      // Lowpass filter at 500Hz: removes any high-frequency screeching
      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(500, now);
      filter.Q.setValueAtTime(0.7, now);

      const gain = this.audioCtx.createGain();
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noiseSource.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioCtx.destination);

      noiseSource.start(now);
    } catch (e) {
      console.warn('Shuffle sound error:', e);
    }
  }

  /**
   * Hiệu ứng âm thanh: Chuông xoay Tây Tạng trầm ấm 216Hz (Tibetan Singing Bowl Chime)
   * Thay thế hoàn toàn cụm tần số cao nhọn bằng tiếng chuông đồng ngân vang trầm ấm, thư giãn sâu.
   */
  public playCardFlip() {
    if (this.isMuted) return;
    this.initWebAudio();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;

      // Chuông trầm 216Hz cùng bồi âm ấm áp 432Hz
      const bowlHarmonics = [
        { freq: 216.0, gainVal: 0.07, decay: 2.2 },
        { freq: 432.0, gainVal: 0.025, decay: 1.6 }
      ];

      bowlHarmonics.forEach(({ freq, gainVal, decay }) => {
        const osc = this.audioCtx!.createOscillator();
        const gain = this.audioCtx!.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        // Gentle strike attack and long warm resonance
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(gainVal, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

        osc.connect(gain);
        gain.connect(this.audioCtx!.destination);

        osc.start(now);
        osc.stop(now + decay + 0.1);
      });
    } catch (e) {
      console.warn('Card flip sound error:', e);
    }
  }

  /**
   * Hiệu ứng âm thanh: Hợp âm thiền định hoàn tất (Zen Meditation Chime)
   * Sử dụng hòa âm êm dịu 216Hz, 324Hz, 432Hz
   */
  public playMysticSuccess() {
    if (this.isMuted) return;
    this.initWebAudio();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      // Hợp âm ngũ cung trầm ấm, an tĩnh
      const zenNotes = [
        { freq: 216.0, delay: 0.0, gain: 0.06 },
        { freq: 324.0, delay: 0.08, gain: 0.04 },
        { freq: 432.0, delay: 0.16, gain: 0.03 }
      ];

      zenNotes.forEach(({ freq, delay, gain: maxGain }) => {
        const osc = this.audioCtx!.createOscillator();
        const gain = this.audioCtx!.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);

        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.linearRampToValueAtTime(maxGain, now + delay + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 2.8);

        osc.connect(gain);
        gain.connect(this.audioCtx!.destination);

        osc.start(now + delay);
        osc.stop(now + delay + 3.0);
      });
    } catch (e) {
      console.warn('Mystic success sound error:', e);
    }
  }
}

export const soundManager = new CosmicSoundEngine();
