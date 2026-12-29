import { CONFIG } from './config.js';
import { InputHandler } from './input.js';
import { Player } from './player.js';
import { AtticEnvironment } from './attic.js';
import { Pendulum } from './pendulum.js';
import { Hypsometer } from './hypsometer.js';
import { BarometerSystem } from './barometer.js';
import { SoundEngine } from './audio.js';
import { CuckooWeight } from './weights.js';
import { LEVEL_1 } from './levels.js';

export class Game {
  constructor(canvas, { onEscape } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onEscape = onEscape;

    this.canvas.width = CONFIG.CANVAS_WIDTH;
    this.canvas.height = CONFIG.CANVAS_HEIGHT;

    this.bounds = {
      width: this.canvas.width,
      height: this.canvas.height,
      groundY: this.canvas.height - CONFIG.GROUND_HEIGHT,
    };

    this.settings = { ...CONFIG.DEFAULT_SETTINGS };
    this.input = new InputHandler();
    this.attic = new AtticEnvironment(this.bounds.width, this.bounds.height, this.bounds.groundY);
    this.hypsometer = new Hypsometer(this.bounds.groundY);
    this.barometer = new BarometerSystem(this.bounds.groundY);
    this.sound = new SoundEngine();
    this.player = new Player(this.bounds.width / 2, this.bounds.groundY);

    this.syncScore = 0;
    this.chimeCooldown = 0;
    this.feedback = { text: '', color: '#f4e8c1', timer: 0 };
    this.level = LEVEL_1;
    this.levelComplete = false;
    this.pendulums = this.level.pendulums.map((cfg) => new Pendulum(cfg));
    this.weights = this.level.weights.map((cfg) => new CuckooWeight(cfg));

    this.lastTime = 0;
    this.rafId = null;
    this.running = false;

    this._loop = this._loop.bind(this);
    this._onKeyDown = (e) => {
      if (e.code === 'Escape' && this.running) {
        this.pause();
        this.onEscape?.();
      }
    };
    window.addEventListener('keydown', this._onKeyDown);

    // Draw initial backdrop
    this.render();
  }

  applySettings(settings) {
    this.settings = { ...settings };
    this.sound.applySettings(this.settings);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this._loop);
  }

  pause() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  stop() {
    this.pause();
    this.input.destroy();
    window.removeEventListener('keydown', this._onKeyDown);
  }

  _loop(timestamp) {
    if (!this.running) return;

    // Cap delta time to avoid huge jumps after tab switches
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
    this.lastTime = timestamp;

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame(this._loop);
  }

  update(dt) {
    this.attic.update(dt);
    this.player.update(dt, this.input, this.bounds, this.attic.platforms);
    this.hypsometer.update(dt, this.player, this.input);
    const calibratedCount = this.hypsometer.nodes.filter((n) => n.calibrated).length;
    this.barometer.update(dt, calibratedCount, this.player, this.input);

    for (const pendulum of this.pendulums) {
      const prevAngle = pendulum.angle;
      pendulum.update(dt);

      // Play pendulum chime when crossing center
      if ((prevAngle < 0 && pendulum.angle >= 0) || (prevAngle > 0 && pendulum.angle <= 0)) {
        this.sound.playPendulumTick();
      }

      if (pendulum.checkCollision(this.player)) {
        const bob = pendulum.getBobPosition();
        const playerCenterX = this.player.x + this.player.width / 2;
        const knockback = playerCenterX >= bob.x ? 220 : -220;
        this.player.hit(knockback);
      }
    }

    for (const weight of this.weights) {
      weight.update(dt);
      if (weight.checkCollision(this.player)) {
        const playerCenterX = this.player.x + this.player.width / 2;
        const knockback = playerCenterX >= weight.x ? 200 : -200;
        this.player.hit(knockback);
      }
    }

    // Chime synchronization check ([C] key)
    if (this.chimeCooldown > 0) {
      this.chimeCooldown = Math.max(0, this.chimeCooldown - dt);
    }
    if (this.feedback.timer > 0) {
      this.feedback.timer = Math.max(0, this.feedback.timer - dt);
    }

    if (this.input.isChimePressed() && this.chimeCooldown === 0) {
      this.chimeCooldown = 0.4;
      const inSync = this.pendulums.some((p) => Math.abs(p.angle) < 0.28);
      if (inSync) {
        this.syncScore += 1;
        this.sound.playSyncSuccess();
        this.feedback = { text: 'CHIME SYNCHRONIZED! +1', color: '#22c55e', timer: 1.4 };
      } else {
        this.syncScore = Math.max(0, this.syncScore - 1);
        this.sound.playSyncFail();
        this.feedback = { text: 'OUT OF SYNC!', color: '#ef4444', timer: 1.2 };
      }
    }

    if (!this.levelComplete && this.hypsometer.isFullyCalibrated() && this.syncScore >= this.level.syncTarget) {
      this.levelComplete = true;
      this.sound.playSyncSuccess();
      this.feedback = { text: 'LEVEL 1 COMPLETE!', color: '#f0c97d', timer: 4.0 };
    }
  }

  render() {
    this.attic.draw(this.ctx);
    this.barometer.draw(this.ctx);
    this.hypsometer.draw(this.ctx);
    for (const pendulum of this.pendulums) {
      pendulum.draw(this.ctx);
    }
    for (const weight of this.weights) {
      weight.draw(this.ctx);
    }
    this.player.draw(this.ctx);
    this._drawChimeHUD(this.ctx);
    this._drawElevationHUD(this.ctx);
    this._drawLevelHUD(this.ctx);
  }

  _drawChimeHUD(ctx) {
    ctx.fillStyle = 'rgba(22, 16, 12, 0.85)';
    ctx.fillRect(this.bounds.width - 205, 48, 190, 34);
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(this.bounds.width - 205, 48, 190, 34);

    ctx.fillStyle = '#f4e8c1';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Syncs: ${this.syncScore}  |  [C] Chime`, this.bounds.width - 24, 70);

    if (this.feedback.timer > 0) {
      ctx.fillStyle = this.feedback.color;
      ctx.font = 'bold 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.feedback.text, this.bounds.width / 2, 96);
    }
  }

  _drawElevationHUD(ctx) {
    const pxPerMeter = 20;
    const playerElev = Math.max(0, (this.bounds.groundY - (this.player.y + this.player.height)) / pxPerMeter);
    const deltaH = this.hypsometer.getElevationDifference(pxPerMeter);
    const calibrated = this.hypsometer.isFullyCalibrated();

    const x = this.bounds.width - 205;
    const y = 88;
    const w = 190;
    const h = 46;

    ctx.fillStyle = 'rgba(22, 16, 12, 0.85)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = '#f4e8c1';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Elevation: ${playerElev.toFixed(1)} m`, this.bounds.width - 24, y + 18);

    ctx.fillStyle = calibrated ? '#22c55e' : '#c9b991';
    ctx.fillText(
      calibrated ? `Δh (A↔B): ${deltaH.toFixed(1)} m` : 'Δh (A↔B): Pending...',
      this.bounds.width - 24,
      y + 36
    );
  }

  _drawLevelHUD(ctx) {
    const nodesDone = this.hypsometer.nodes.filter((n) => n.calibrated).length;
    const text = this.levelComplete
      ? `${this.level.name} — COMPLETE!`
      : `${this.level.name}  |  Nodes: ${nodesDone}/2  •  Syncs: ${this.syncScore}/${this.level.syncTarget}`;

    ctx.fillStyle = 'rgba(22, 16, 12, 0.85)';
    ctx.fillRect(16, this.bounds.height - 42, this.bounds.width - 32, 28);
    ctx.strokeStyle = this.levelComplete ? '#22c55e' : '#d4a359';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(16, this.bounds.height - 42, this.bounds.width - 32, 28);

    ctx.fillStyle = this.levelComplete ? '#22c55e' : '#f4e8c1';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, this.bounds.width / 2, this.bounds.height - 24);
  }
}
