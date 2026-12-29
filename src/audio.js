export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.volume = 0.8;
    this.musicVolume = 0.5;
    this.sfxVolume = 0.85;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicPlaying = false;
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
    this.enabled = settings.soundEnabled ?? true;
    this.volume = (settings.volume ?? 80) / 100;
    this.musicVolume = (settings.musicVolume ?? 50) / 100;
    this.sfxVolume = (settings.sfxVolume ?? 85) / 100;

    if (!this.enabled) {
      this.stopMusic();
    } else if (this.musicPlaying && !this.musicTimer) {
      this.startMusic();
    }
  }

  playTone(freq, duration = 0.25, type = 'sine', gainScale = 0.25, channel = 'sfx') {
    const channelVol = channel === 'music' ? this.musicVolume : this.sfxVolume;
    const effectiveVol = this.volume * channelVol;
    if (!this.enabled || effectiveVol <= 0) return;

    this._ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const peak = Math.max(0.001, effectiveVol * gainScale);
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  startMusic() {
    this.musicPlaying = true;
    if (!this.enabled || this.musicTimer) return;

    // Gentle clockmaker's music-box waltz pattern
    const melody = [
      392.0, 493.88, 587.33, 493.88,
      329.63, 392.0, 493.88, 392.0,
      349.23, 440.0, 523.25, 440.0,
      293.66, 392.0, 493.88, 392.0,
    ];
    const bass = [196.0, 164.81, 174.61, 146.83];

    this.musicTimer = setInterval(() => {
      if (!this.enabled) return;
      const note = melody[this.musicStep % melody.length];
      this.playTone(note, 0.36, 'triangle', 0.08, 'music');

      // Subtle clockwork tick every beat
      if (this.musicStep % 2 === 0) {
        const b = bass[Math.floor(this.musicStep / 4) % bass.length];
        this.playTone(b, 0.42, 'sine', 0.06, 'music');
      }
      this.musicStep += 1;
    }, 340);
  }

  stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  // Mechanical Sound Effects
  playPendulumTick() {
    this.playTone(523.25, 0.1, 'triangle', 0.14, 'sfx');
  }

  playGearClank() {
    this.playTone(185, 0.12, 'square', 0.14, 'sfx');
    setTimeout(() => this.playTone(120, 0.14, 'sawtooth', 0.1, 'sfx'), 40);
  }

  playSwitchClick() {
    this.playTone(740, 0.06, 'square', 0.14, 'sfx');
  }

  playSteamVent() {
    if (!this.enabled || this.volume * this.sfxVolume <= 0) return;
    this._ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.25;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.001, this.volume * this.sfxVolume * 0.18), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  playSyncSuccess() {
    this.playTone(523.25, 0.45, 'sine', 0.28, 'sfx');
    setTimeout(() => this.playTone(659.25, 0.5, 'sine', 0.25, 'sfx'), 70);
    setTimeout(() => this.playTone(783.99, 0.6, 'sine', 0.25, 'sfx'), 140);
  }

  playSyncFail() {
    this.playTone(146.83, 0.3, 'sawtooth', 0.2, 'sfx');
  }
}
