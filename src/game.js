import { CONFIG } from './config.js';
import { InputHandler } from './input.js';
import { Player } from './player.js';
import { AtticEnvironment } from './attic.js';
import { Pendulum } from './pendulum.js';
import { Hypsometer } from './hypsometer.js';
import { BarometerSystem } from './barometer.js';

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
    this.player = new Player(this.bounds.width / 2, this.bounds.groundY);
    this.pendulums = [
      new Pendulum({ pivotX: 240, pivotY: 22, length: 210, bobRadius: 18, maxAngle: 0.72, phase: 0 }),
      new Pendulum({ pivotX: 560, pivotY: 22, length: 240, bobRadius: 20, maxAngle: 0.65, phase: Math.PI / 2 }),
    ];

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
      pendulum.update(dt);
      if (pendulum.checkCollision(this.player)) {
        const bob = pendulum.getBobPosition();
        const playerCenterX = this.player.x + this.player.width / 2;
        const knockback = playerCenterX >= bob.x ? 220 : -220;
        this.player.hit(knockback);
      }
    }
  }

  render() {
    this.attic.draw(this.ctx);
    this.barometer.draw(this.ctx);
    this.hypsometer.draw(this.ctx);
    for (const pendulum of this.pendulums) {
      pendulum.draw(this.ctx);
    }
    this.player.draw(this.ctx);
  }
}
