export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.volume = 0.8;
  }

  _ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  applySettings(settings) {
    this.enabled = settings.soundEnabled;
    this.volume = (settings.volume ?? 80) / 100;
  }

  playTone(freq, duration = 0.25, type = 'sine', gainScale = 0.25) {
    if (!this.enabled || this.volume <= 0) return;
    this._ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const peak = Math.max(0.001, this.volume * gainScale);
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  playPendulumTick() {
    this.playTone(523.25, 0.12, 'triangle', 0.12); // C5 soft chime
  }

  playSyncSuccess() {
    this.playTone(523.25, 0.45, 'sine', 0.28); // C5
    setTimeout(() => this.playTone(659.25, 0.5, 'sine', 0.25), 70); // E5
    setTimeout(() => this.playTone(783.99, 0.6, 'sine', 0.25), 140); // G5
  }

  playSyncFail() {
    this.playTone(146.83, 0.3, 'sawtooth', 0.2); // D3 dissonant thud
  }
}
