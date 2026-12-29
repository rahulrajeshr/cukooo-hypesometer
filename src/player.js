import { CONFIG } from './config.js';

export class Player {
  constructor(x, groundY) {
    this.width = CONFIG.PLAYER.WIDTH;
    this.height = CONFIG.PLAYER.HEIGHT;
    this.x = x - this.width / 2;
    this.y = groundY - this.height;

    this.vx = 0;
    this.vy = 0;
    this.speed = CONFIG.PLAYER.SPEED;
    this.jumpForce = CONFIG.PLAYER.JUMP_FORCE;
    this.onGround = true;
    this.facing = 1; // 1 = right, -1 = left
  }

  update(dt, input, bounds) {
    const moveX = input.getHorizontalAxis();
    this.vx = moveX * this.speed;

    if (moveX !== 0) {
      this.facing = moveX;
    }

    // Jump when grounded
    if (input.isJumpPressed() && this.onGround) {
      this.vy = -this.jumpForce;
      this.onGround = false;
    }

    // Apply gravity
    this.vy += CONFIG.GRAVITY * dt;

    // Integrate position
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Clamp horizontally within canvas
    this.x = Math.max(0, Math.min(bounds.width - this.width, this.x));

    // Floor collision
    if (this.y + this.height >= bounds.groundY) {
      this.y = bounds.groundY - this.height;
      this.vy = 0;
      this.onGround = true;
    }
  }

  draw(ctx) {
    const { x, y, width, height, facing } = this;

    // Body (clockmaker coat)
    ctx.fillStyle = CONFIG.PLAYER.COLOR;
    ctx.fillRect(x, y + 12, width, height - 12);

    // Head
    ctx.fillStyle = CONFIG.PLAYER.ACCENT_COLOR;
    ctx.fillRect(x + 4, y, width - 8, 16);

    // Brass goggles / eye indicator showing facing direction
    ctx.fillStyle = '#16100c';
    const eyeX = facing === 1 ? x + width - 12 : x + 6;
    ctx.fillRect(eyeX, y + 5, 6, 5);
  }
}
