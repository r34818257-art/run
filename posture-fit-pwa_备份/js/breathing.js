// Fullscreen Breathing Guide Modal (CSS expanding/contracting ring + gentle chime/haptic)

import { audio } from './speech-audio.js';

export class BreathingGuide {
  constructor() {
    this.modal = document.getElementById('breathModal');
    this.titleEl = document.getElementById('breathTitle');
    this.circleEl = document.getElementById('breathCircle');
    this.haloEl = document.getElementById('breathHalo');
    this.phaseEl = document.getElementById('breathPhaseText');
    this.secEl = document.getElementById('breathSec');
    this.noteEl = document.getElementById('breathNote');
    this.timer = null;
    this.running = false;
    this.config = { title: '90/90 助眠长呼气', inhaleSec: 4, holdSec: 2, exhaleSec: 8, note: '' };
    this.stepIdx = 0;
    this.remaining = 0;

    document.getElementById('breathCloseBtn').addEventListener('click', () => this.close());
    document.querySelectorAll('.breath-pattern-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.breath-pattern-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const [i, h, e] = btn.dataset.pattern.split('-').map(Number);
        this.setPattern(i, h, e);
      });
    });
  }

  open(config = {}) {
    this.config = {
      title: config.title || '呼吸引导',
      inhaleSec: config.inhaleSec ?? 4,
      holdSec: config.holdSec ?? 2,
      exhaleSec: config.exhaleSec ?? 8,
      note: config.note || '吸气撑开下肋两侧与后背，呼气沉肋骨、完全放松肩颈。'
    };
    this.titleEl.textContent = this.config.title;
    this.noteEl.textContent = this.config.note;
    this.modal.classList.add('open');

    const key = `${this.config.inhaleSec}-${this.config.holdSec}-${this.config.exhaleSec}`;
    document.querySelectorAll('.breath-pattern-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.pattern === key);
    });

    this.running = true;
    this._startPhase(0);
  }

  close() {
    this.running = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.modal.classList.remove('open');
  }

  setPattern(inhaleSec, holdSec, exhaleSec) {
    this.config.inhaleSec = inhaleSec;
    this.config.holdSec = holdSec;
    this.config.exhaleSec = exhaleSec;
    if (this.running) this._startPhase(0);
  }

  _getSteps() {
    const steps = [{ label: '吸气', sec: this.config.inhaleSec, scale: 1.08, halo: 1.08 }];
    if (this.config.holdSec > 0) {
      steps.push({ label: '屏息', sec: this.config.holdSec, scale: 1.08, halo: 1.12 });
    }
    steps.push({ label: '慢呼气', sec: this.config.exhaleSec, scale: 0.66, halo: 0.56 });
    return steps;
  }

  _startPhase(idx) {
    if (this.timer) clearInterval(this.timer);
    const steps = this._getSteps();
    this.stepIdx = idx % steps.length;
    const step = steps[this.stepIdx];
    this.remaining = step.sec;

    this.phaseEl.textContent = step.label;
    this.secEl.textContent = `${this.remaining}s`;

    const dur = `${step.sec}s`;
    this.circleEl.style.transitionDuration = dur;
    this.haloEl.style.transitionDuration = dur;
    this.circleEl.style.transform = `scale(${step.scale})`;
    this.haloEl.style.transform = `scale(${step.halo})`;

    audio.softChime();
    audio.vibrate(step.label === '吸气' ? 35 : 20);

    this.timer = setInterval(() => {
      if (!this.running) return;
      this.remaining -= 1;
      if (this.remaining <= 0) {
        this._startPhase(this.stepIdx + 1);
      } else {
        this.secEl.textContent = `${this.remaining}s`;
      }
    }, 1000);
  }
}
