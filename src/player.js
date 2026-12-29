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
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.invulnTimer = 0;
    this.animTime = 0;
    this.maxHealth = 3;
    this.health = this.maxHealth;
  }

  hit(knockbackX = 0) {
    if (this.invulnTimer > 0) return false;
    this.invulnTimer = 1.0;
    this.health = Math.max(0, this.health - 1);
    this.vy = -260;
    this.vx = knockbackX;
    this.onGround = false;
    return true;
  }

  update(dt, input, bounds, platforms = []) {
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }

    const prevBottom = this.y + this.height;
    const moveX = input.getHorizontalAxis();
    this.vx = moveX * this.speed;

    if (moveX !== 0) {
      this.facing = moveX;
    }

    // Coyote time & jump buffering for responsive platforming
    if (this.onGround) {
      this.coyoteTimer = 0.08;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (input.isJumpPressed()) {
      this.jumpBufferTimer = 0.08;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = -this.jumpForce;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
    }

    // Apply gravity
    this.vy += CONFIG.GRAVITY * dt;

    // Integrate position
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Clamp horizontally within canvas
    this.x = Math.max(0, Math.min(bounds.width - this.width, this.x));

    if (Math.abs(this.vx) > 10 && this.onGround) {
      this.animTime += dt * 12;
    } else {
      this.animTime = 0;
    }

    this.onGround = false;

    // One-way wooden platform collision (only when falling)
    if (this.vy >= 0) {
      const newBottom = this.y + this.height;
      for (const plat of platforms) {
        const overlapsX = this.x + this.width > plat.x + 2 && this.x < plat.x + plat.width - 2;
        if (overlapsX && prevBottom <= plat.y + 4 && newBottom >= plat.y) {
          this.y = plat.y - this.height;
          this.vy = 0;
          this.onGround = true;
          break;
        }
      }
    }

    // Floor collision
    if (this.y + this.height >= bounds.groundY) {
      this.y = bounds.groundY - this.height;
      this.vy = 0;
      this.onGround = true;
    }
  }

  draw(ctx) {
    // Blink while invulnerable after a hazard hit
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 12) % 2 === 0) {
      return;
    }

    const { x, y, width, height, facing } = this;
    const bob = this.onGround && Math.abs(this.vx) > 10 ? Math.abs(Math.sin(this.animTime)) * -3 : 0;

    ctx.save();
    ctx.translate(x, y + bob);

    // Subtle ground contact shadow
    if (this.onGround) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath();
      ctx.ellipse(width / 2, height - bob, width * 0.45, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Body (clockmaker coat)
    ctx.fillStyle = CONFIG.PLAYER.COLOR;
    ctx.fillRect(0, 12, width, height - 12);

    // Head
    ctx.fillStyle = CONFIG.PLAYER.ACCENT_COLOR;
    ctx.fillRect(4, 0, width - 8, 16);

    // Brass goggles / eye indicator showing facing direction
    ctx.fillStyle = '#16100c';
    const eyeX = facing === 1 ? width - 12 : 6;
    ctx.fillRect(eyeX, 5, 6, 5);

    ctx.restore();
  }
}
