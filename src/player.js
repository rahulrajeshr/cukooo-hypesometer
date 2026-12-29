import { CONFIG } from './config.js';

export class Player {
  constructor(x, y) {
    this.width = CONFIG.PLAYER.WIDTH;
    this.height = CONFIG.PLAYER.HEIGHT;
    this.x = x - this.width / 2;
    this.y = y - this.height / 2;
    this.speed = CONFIG.PLAYER.SPEED;
    this.color = CONFIG.PLAYER.COLOR;
  }

  update(dt, input, bounds) {
    const { x: dx, y: dy } = input.getAxis();

    this.x += dx * this.speed * dt;
    this.y += dy * this.speed * dt;

    // Clamp within canvas bounds
    this.x = Math.max(0, Math.min(bounds.width - this.width, this.x));
    this.y = Math.max(0, Math.min(bounds.height - this.height, this.y));
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
}
