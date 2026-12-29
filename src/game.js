import { CONFIG } from './config.js';
import { InputHandler } from './input.js';
import { Player } from './player.js';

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
    this.player = new Player(this.bounds.width / 2, this.bounds.groundY);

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
    this.player.update(dt, this.input, this.bounds);
  }

  render() {
    // Attic background
    this.ctx.fillStyle = CONFIG.BACKGROUND_COLOR;
    this.ctx.fillRect(0, 0, this.bounds.width, this.bounds.height);

    // Attic wooden floor
    this.ctx.fillStyle = CONFIG.GROUND_COLOR;
    this.ctx.fillRect(0, this.bounds.groundY, this.bounds.width, CONFIG.GROUND_HEIGHT);

    // Brass floor trim
    this.ctx.fillStyle = CONFIG.GROUND_TRIM_COLOR;
    this.ctx.fillRect(0, this.bounds.groundY, this.bounds.width, 3);

    this.player.draw(this.ctx);
  }
}
