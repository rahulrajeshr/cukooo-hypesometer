import { CONFIG } from './config.js';
import { InputHandler } from './input.js';
import { Player } from './player.js';
import { AtticEnvironment } from './attic.js';
import { Pendulum } from './pendulum.js';
import { Hypsometer } from './hypsometer.js';
import { BarometerSystem } from './barometer.js';
import { SoundEngine } from './audio.js';
import { CuckooWeight } from './weights.js';
import { MovingGear, MovingPlatform } from './obstacles.js';
import { PuzzleSystem } from './puzzles.js';
import { MasterClockGuardian } from './boss.js';
import { ParticleSystem } from './effects.js';
import { ProgressStorage } from './storage.js';
import { LEVELS } from './levels.js';

export class Game {
  constructor(canvas, { onEscape, onVictory, onGameOver } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onEscape = onEscape;
    this.onVictory = onVictory;
    this.onGameOver = onGameOver;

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
    this.particles = new ParticleSystem(this.bounds.width, this.bounds.height);
    this.progress = ProgressStorage.load();
    this.shakeTimer = 0;
    this.fadeAlpha = 0;
    this.levelIndex = 0;
    this.loadLevel(0);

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

  loadLevel(index) {
    this.levelIndex = index % LEVELS.length;
    this.level = LEVELS[this.levelIndex];
    this.player = new Player(this.bounds.width / 2, this.bounds.groundY);
    this.hypsometer = new Hypsometer(this.bounds.groundY);
    this.barometer = new BarometerSystem(this.bounds.groundY);

    this.syncScore = 0;
    this.chimeCooldown = 0;
    this.feedback = { text: this.level.name, color: '#f0c97d', timer: 2.0 };
    this.objectivesDone = false;
    this.levelComplete = false;
    this.checkpoints = this.level.checkpoints.map((cp) => ({ ...cp }));
    this.spawnPoint = {
      x: this.bounds.width / 2 - this.player.width / 2,
      y: this.bounds.groundY - this.player.height,
    };
    this.exit = { ...this.level.exit };
    this.pendulums = this.level.pendulums.map((cfg) => new Pendulum(cfg));
    this.weights = this.level.weights.map((cfg) => new CuckooWeight(cfg));
    this.movingPlatforms = (this.level.movingPlatforms ?? []).map((cfg) => new MovingPlatform(cfg));
    this.movingGears = (this.level.movingGears ?? []).map((cfg) => new MovingGear(cfg));
    this.puzzle = new PuzzleSystem(this.level.puzzle);
    this.boss = new MasterClockGuardian(this.level.boss);
    this.fadeAlpha = 0.85;
  }

  applySettings(settings) {
    this.settings = { ...settings };
    this.sound.applySettings(this.settings);
  }

  _onPlayerDamaged() {
    this.sound.playSyncFail();
    this.shakeTimer = 0.25;
    this.particles.emit(this.player.x + this.player.width / 2, this.player.y + this.player.height / 2, {
      count: 14,
      color: '#ef4444',
      speed: 140,
    });
    this.feedback = { text: 'OUCH! -1 HEALTH', color: '#ef4444', timer: 1.0 };
    if (this.player.health <= 0) {
      this.pause();
      this.onGameOver?.({
        levelName: this.level.name,
        syncScore: this.syncScore,
      });
    }
  }

  recoverAtCheckpoint(restoreHealth = false) {
    this.player.x = this.spawnPoint.x;
    this.player.y = this.spawnPoint.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.onGround = true;
    this.player.invulnTimer = 0.8;
    if (restoreHealth) {
      this.player.health = this.player.maxHealth;
    }
    this.feedback = { text: 'RECOVERED AT CHECKPOINT', color: '#38bdf8', timer: 1.1 };
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.sound.startMusic();
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this._loop);
  }

  pause() {
    this.running = false;
    this.sound.stopMusic();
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
    this.particles.update(dt);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.fadeAlpha > 0) this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 1.4);

    for (const mp of this.movingPlatforms) {
      mp.update(dt);
      if (mp.isPlayerStanding(this.player)) {
        this.player.x += mp.dx;
        this.player.y += mp.dy;
      }
    }

    const allPlatforms = [...this.attic.platforms, ...this.movingPlatforms];
    this.player.update(dt, this.input, this.bounds, allPlatforms);
    this.puzzle.update(dt, this.player, this.input, this.sound);
    this.hypsometer.update(dt, this.player, this.input);
    const calibratedCount = this.hypsometer.nodes.filter((n) => n.calibrated).length;
    this.barometer.update(dt, calibratedCount, this.player, this.input, this.level.pressure);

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
        if (this.player.hit(knockback)) {
      this.sound.playGearClank();
      this._onPlayerDamaged();
    }
      }
    }

    for (const weight of this.weights) {
      weight.update(dt);
      if (weight.checkCollision(this.player)) {
        const playerCenterX = this.player.x + this.player.width / 2;
        const knockback = playerCenterX >= weight.x ? 200 : -200;
        if (this.player.hit(knockback)) {
      this.sound.playGearClank();
      this._onPlayerDamaged();
    }
      }
    }

    for (const gear of this.movingGears) {
      gear.update(dt);
      if (gear.checkCollision(this.player)) {
        const playerCenterX = this.player.x + this.player.width / 2;
        const knockback = playerCenterX >= gear.x ? 220 : -220;
        if (this.player.hit(knockback)) {
      this.sound.playGearClank();
      this._onPlayerDamaged();
    }
      }
    }

    this.boss.update(dt, this.player, this.input, this.sound);
    const bossHitX = this.boss.checkCollision(this.player);
    if (bossHitX !== null) {
      const playerCenterX = this.player.x + this.player.width / 2;
      const knockback = playerCenterX >= bossHitX ? 240 : -240;
      if (this.player.hit(knockback)) {
      this.sound.playGearClank();
      this._onPlayerDamaged();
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
      const syncWindow = this.level.syncWindow ?? 0.28;
      const inSync = this.pendulums.some((p) => Math.abs(p.angle) < syncWindow);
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

    if (!this.objectivesDone && this.hypsometer.isFullyCalibrated() && this.syncScore >= this.level.syncTarget && this.boss.defeated) {
      this.objectivesDone = true;
      this.sound.playSyncSuccess();
      this.feedback = { text: 'EXIT UNLOCKED! REACH THE TOP-LEFT DOOR', color: '#f0c97d', timer: 3.0 };
    }

    // Checkpoints activation (save player position)
    const px = this.player.x + this.player.width / 2;
    const py = this.player.y + this.player.height;
    for (const cp of this.checkpoints) {
      if (!cp.reached && Math.abs(px - cp.x) < 26 && Math.abs(py - cp.y) < 30) {
        cp.reached = true;
        this.spawnPoint = {
          x: cp.x - this.player.width / 2,
          y: cp.y - this.player.height,
        };
        this.sound.playPendulumTick();
        this.feedback = { text: 'CHECKPOINT SAVED! ([R] Recover)', color: '#38bdf8', timer: 1.6 };
      }
    }

    // Manual checkpoint recovery ([R] key)
    if (this.input.isRespawnPressed()) {
      this.recoverAtCheckpoint();
    }

    // Exit door collision when objectives are complete
    if (this.objectivesDone && !this.levelComplete) {
      const ex = this.exit;
      const hitExit =
        this.player.x < ex.x + ex.width &&
        this.player.x + this.player.width > ex.x &&
        this.player.y < ex.y + ex.height &&
        this.player.y + this.player.height > ex.y;
      if (hitExit) {
        this.levelComplete = true;
        this.pause();
        const nodesDone = this.hypsometer.nodes.filter((n) => n.calibrated).length;
        const score = this.syncScore * 100 + nodesDone * 250 + (this.boss.defeated && this.boss.active ? 500 : 0);
        this.progress = ProgressStorage.recordLevelComplete(this.level.id, score, LEVELS.length);
        this.onVictory?.({
          syncScore: this.syncScore,
          deltaH: this.hypsometer.getElevationDifference(20),
          score,
          bestScore: this.progress.highScores[this.level.id] ?? score,
          hasNextLevel: this.levelIndex + 1 < LEVELS.length,
        });
      }
    }
  }

  render() {
    this.ctx.save();
    if (this.shakeTimer > 0) {
      const mag = this.shakeTimer * 18;
      this.ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    this.attic.draw(this.ctx);
    for (const mp of this.movingPlatforms) {
      mp.draw(this.ctx);
    }
    this._drawCheckpointsAndExit(this.ctx);
    this.puzzle.draw(this.ctx);
    this.barometer.draw(this.ctx);
    this.hypsometer.draw(this.ctx);
    for (const pendulum of this.pendulums) {
      pendulum.draw(this.ctx);
    }
    for (const weight of this.weights) {
      weight.draw(this.ctx);
    }
    for (const gear of this.movingGears) {
      gear.draw(this.ctx);
    }
    this.boss.draw(this.ctx);
    this.player.draw(this.ctx);
    this.particles.draw(this.ctx);
    this.ctx.restore();

    if (this.fadeAlpha > 0) {
      this.ctx.fillStyle = `rgba(22, 16, 12, ${this.fadeAlpha})`;
      this.ctx.fillRect(0, 0, this.bounds.width, this.bounds.height);
    }

    this._drawHealthHUD(this.ctx);
    this._drawChimeHUD(this.ctx);
    this._drawElevationHUD(this.ctx);
    this._drawLevelHUD(this.ctx);
  }

  _drawHealthHUD(ctx) {
    const x = 16;
    const y = 108;
    ctx.fillStyle = 'rgba(22, 16, 12, 0.85)';
    ctx.fillRect(x, y, 120, 28);
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, 120, 28);

    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    let hearts = '';
    for (let i = 0; i < this.player.maxHealth; i++) {
      hearts += i < this.player.health ? '♥ ' : '♡ ';
    }
    ctx.fillStyle = '#ef4444';
    ctx.fillText(`HP: ${hearts.trim()}`, x + 10, y + 19);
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

  _drawCheckpointsAndExit(ctx) {
    // Checkpoints
    for (const cp of this.checkpoints) {
      ctx.fillStyle = cp.reached ? '#22c55e' : '#8c6239';
      ctx.fillRect(cp.x - 3, cp.y - 24, 6, 24);
      ctx.beginPath();
      ctx.arc(cp.x, cp.y - 28, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f0c97d';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Attic Exit Door
    const ex = this.exit;
    ctx.fillStyle = this.objectivesDone ? '#14532d' : '#2a1e17';
    ctx.fillRect(ex.x, ex.y, ex.width, ex.height);
    ctx.strokeStyle = this.objectivesDone ? '#22c55e' : '#8c6239';
    ctx.lineWidth = 3;
    ctx.strokeRect(ex.x, ex.y, ex.width, ex.height);

    ctx.fillStyle = this.objectivesDone ? '#22c55e' : '#d4a359';
    ctx.beginPath();
    ctx.arc(ex.x + ex.width - 7, ex.y + ex.height / 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawLevelHUD(ctx) {
    const nodesDone = this.hypsometer.nodes.filter((n) => n.calibrated).length;
    const score = this.syncScore * 100 + nodesDone * 250 + (this.boss.defeated && this.boss.active ? 500 : 0);
    const pressure = Math.round(this.barometer.pressure);
    const parts = [
      `Score: ${score}`,
      `Pressure: ${pressure}%`,
      `Nodes: ${nodesDone}/2`,
      `Syncs: ${this.syncScore}/${this.level.syncTarget}`,
    ];
    if (this.puzzle.active) {
      parts.push(`Puzzle: ${this.puzzle.solved ? 'OK' : `${this.puzzle.progress}/${this.puzzle.sequence.length}`}`);
    }
    if (this.boss.active) {
      parts.push(`Boss: ${this.boss.defeated ? 'DOWN' : `${this.boss.seals.length - this.boss.nextSealIndex} seals`}`);
    }

    const text = this.objectivesDone
      ? `${this.level.name}  |  Score: ${score}  •  Reach the Exit Door!`
      : `${this.level.name}  |  ${parts.join('  •  ')}`;

    ctx.fillStyle = 'rgba(22, 16, 12, 0.88)';
    ctx.fillRect(16, this.bounds.height - 42, this.bounds.width - 32, 28);
    ctx.strokeStyle = this.objectivesDone ? '#22c55e' : '#d4a359';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(16, this.bounds.height - 42, this.bounds.width - 32, 28);

    ctx.fillStyle = this.objectivesDone ? '#22c55e' : '#f4e8c1';
    ctx.font = 'bold 11.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, this.bounds.width / 2, this.bounds.height - 24);
  }
}
