import { CONFIG } from './config.js';
import { InputHandler } from './input.js';
import { Player } from './player.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    this.canvas.width = CONFIG.CANVAS_WIDTH;
    this.canvas.height = CONFIG.CANVAS_HEIGHT;

    this.bounds = {
      width: this.canvas.width,
      height: this.canvas.height,
    };

    this.input = new InputHandler();
    this.player = new Player(this.bounds.width / 2, this.bounds.height / 2);

    this.lastTime = 0;
    this.rafId = null;
    this.running = false;

    this._loop = this._loop.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.input.destroy();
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
    this.ctx.fillStyle = CONFIG.BACKGROUND_COLOR;
    this.ctx.fillRect(0, 0, this.bounds.width, this.bounds.height);

    this.player.draw(this.ctx);
  }
}
