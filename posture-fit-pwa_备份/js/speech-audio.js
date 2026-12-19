// Web Speech API (zh-CN) + Web Audio API beep cues + Screen Wake Lock + Haptics

class SpeechAudioManager {
  constructor() {
    this.voiceEnabled = true;
    this.audioCtx = null;
    this.wakeLock = null;
    this.wakeWanted = true;
    this._zhVoice = null;
    this._initVoices();

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.wakeWanted) {
        this.requestWakeLock();
      }
    });
  }

  _initVoices() {
    if (!('speechSynthesis' in window)) return;
    const pick = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      this._zhVoice =
        voices.find((v) => v.lang === 'zh-CN') ||
        voices.find((v) => v.lang && v.lang.startsWith('zh')) ||
        null;
    };
    pick();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = pick;
    }
  }

  unlockAudio() {
    try {
      if (!this.audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.audioCtx = new AC();
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
    } catch (_) {}
  }

  speak(text, { priority = false } = {}) {
    if (!this.voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      if (priority) {
        window.speechSynthesis.cancel();
      }
      const utter = new SpeechSynthesisUtterance(String(text));
      utter.lang = 'zh-CN';
      if (this._zhVoice) utter.voice = this._zhVoice;
      utter.rate = 1.06;
      utter.pitch = 1.0;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  cancelSpeech() {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
  }

  beep(freq = 880, duration = 0.09, volume = 0.14, type = 'sine') {
    this.unlockAudio();
    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch (_) {}
  }

  countdownBeep(secLeft) {
    if (secLeft === 1) {
      this.beep(1046, 0.18, 0.18, 'triangle');
    } else {
      this.beep(760, 0.09, 0.12, 'sine');
    }
    this.vibrate(25);
  }

  softChime() {
    this.beep(523.25, 0.18, 0.09, 'sine');
    setTimeout(() => this.beep(659.25, 0.24, 0.08, 'sine'), 120);
  }

  completeFanfare() {
    this.beep(523.25, 0.16, 0.14, 'triangle');
    setTimeout(() => this.beep(659.25, 0.16, 0.14, 'triangle'), 140);
    setTimeout(() => this.beep(783.99, 0.28, 0.16, 'triangle'), 280);
    this.vibrate([60, 40, 80]);
  }

  vibrate(pattern = 20) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) {}
  }

  async requestWakeLock() {
    if (!('wakeLock' in navigator)) return false;
    try {
      if (this.wakeLock && !this.wakeLock.released) return true;
      this.wakeLock = await navigator.wakeLock.request('screen');
      this.wakeLock.addEventListener('release', () => {
        this.wakeLock = null;
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  async releaseWakeLock() {
    try {
      if (this.wakeLock) {
        await this.wakeLock.release();
        this.wakeLock = null;
      }
    } catch (_) {}
  }
}

export const audio = new SpeechAudioManager();
