import { CONFIG } from './config.js';

export class AtticEnvironment {
  constructor(width, height, groundY) {
    this.width = width;
    this.height = height;
    this.groundY = groundY;
    this.time = 0;

    // Reachable wooden platforms (max jump height ~104px)
    this.platforms = [
      { x: 70, y: groundY - 80, width: 150, height: 16 },
      { x: 310, y: groundY - 140, width: 170, height: 16 },
      { x: 560, y: groundY - 85, width: 160, height: 16 },
      { x: 120, y: groundY - 215, width: 150, height: 16 },
      { x: 520, y: groundY - 215, width: 150, height: 16 },
      { x: 325, y: groundY - 290, width: 150, height: 16 },
      { x: 50, y: groundY - 340, width: 120, height: 16 },
    ];

    // Animated brass gears on the attic wall
    this.gears = [
      { x: 140, y: 150, radius: 48, teeth: 12, speed: 0.45, angle: 0, color: '#8c6239' },
      { x: 215, y: 195, radius: 32, teeth: 8, speed: -0.68, angle: 0.3, color: '#a67c37' },
      { x: 660, y: 140, radius: 56, teeth: 14, speed: -0.35, angle: 0, color: '#7a542e' },
      { x: 585, y: 205, radius: 28, teeth: 8, speed: 0.7, angle: 0.2, color: '#b8863b' },
      { x: 400, y: 110, radius: 36, teeth: 10, speed: 0.5, angle: 0, color: '#8c6239' },
    ];

    // Wall clocks
    this.clocks = [
      { x: 280, y: 130, radius: 30, hasPendulum: true },
      { x: 510, y: 125, radius: 24, hasPendulum: false },
    ];
  }

  update(dt) {
    this.time += dt;
    for (const gear of this.gears) {
      gear.angle += gear.speed * dt;
    }
  }

  draw(ctx) {
    this._drawBackdrop(ctx);
    this._drawWindow(ctx);
    this._drawRafters(ctx);

    for (const gear of this.gears) {
      this._drawGear(ctx, gear);
    }

    for (const clock of this.clocks) {
      this._drawClock(ctx, clock);
    }

    this._drawFloor(ctx);
    this._drawPlatforms(ctx);
  }

  _drawBackdrop(ctx) {
    ctx.fillStyle = CONFIG.BACKGROUND_COLOR;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle vertical wood paneling
    ctx.strokeStyle = 'rgba(18, 12, 8, 0.45)';
    ctx.lineWidth = 2;
    for (let x = 40; x < this.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.groundY);
      ctx.stroke();
    }
  }

  _drawWindow(ctx) {
    const cx = this.width / 2;
    const cy = 220;
    const r = 54;

    // Soft moonlight glow
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 170);
    glow.addColorStop(0, 'rgba(186, 210, 245, 0.16)');
    glow.addColorStop(1, 'rgba(186, 210, 245, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 170, 0, Math.PI * 2);
    ctx.fill();

    // Night sky inside round attic window
    ctx.fillStyle = '#182436';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Crescent moon
    ctx.fillStyle = '#f4e8c1';
    ctx.beginPath();
    ctx.arc(cx - 14, cy - 14, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#182436';
    ctx.beginPath();
    ctx.arc(cx - 9, cy - 17, 10, 0, Math.PI * 2);
    ctx.fill();

    // Window frame & mullions
    ctx.strokeStyle = '#4a3425';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();
  }

  _drawRafters(ctx) {
    ctx.fillStyle = '#1a120d';
    // Top beam
    ctx.fillRect(0, 0, this.width, 22);

    // Angled attic roof beams
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.lineTo(140, 22);
    ctx.lineTo(0, 140);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(this.width, 22);
    ctx.lineTo(this.width - 140, 22);
    ctx.lineTo(this.width, 140);
    ctx.closePath();
    ctx.fill();
  }

  _drawGear(ctx, gear) {
    const { x, y, radius, teeth, angle, color } = gear;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = color;
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 2;

    // Gear teeth
    const toothDepth = 7;
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a = i * step;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(-4, -radius - toothDepth, 8, toothDepth + 4);
      ctx.restore();
    }

    // Gear body
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner hub
    ctx.fillStyle = CONFIG.BACKGROUND_COLOR;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  _drawClock(ctx, clock) {
    const { x, y, radius, hasPendulum } = clock;

    // Swinging pendulum
    if (hasPendulum) {
      const swing = Math.sin(this.time * 3) * 0.28;
      ctx.save();
      ctx.translate(x, y + radius);
      ctx.rotate(swing);
      ctx.strokeStyle = '#d4a359';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 44);
      ctx.stroke();
      ctx.fillStyle = '#f0c97d';
      ctx.beginPath();
      ctx.arc(0, 48, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Clock face
    ctx.fillStyle = '#f4e8c1';
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Clock hands
    const minuteAngle = this.time * 0.8;
    const hourAngle = this.time * 0.12;

    ctx.strokeStyle = '#1c1612';
    ctx.lineCap = 'round';

    // Hour hand
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.sin(hourAngle) * (radius * 0.45), y - Math.cos(hourAngle) * (radius * 0.45));
    ctx.stroke();

    // Minute hand
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.sin(minuteAngle) * (radius * 0.7), y - Math.cos(minuteAngle) * (radius * 0.7));
    ctx.stroke();
  }

  _drawFloor(ctx) {
    ctx.fillStyle = CONFIG.GROUND_COLOR;
    ctx.fillRect(0, this.groundY, this.width, CONFIG.GROUND_HEIGHT);

    ctx.fillStyle = CONFIG.GROUND_TRIM_COLOR;
    ctx.fillRect(0, this.groundY, this.width, 3);
  }

  _drawPlatforms(ctx) {
    for (const plat of this.platforms) {
      // Wooden plank
      ctx.fillStyle = '#5c3d28';
      ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

      // Brass top trim
      ctx.fillStyle = '#d4a359';
      ctx.fillRect(plat.x, plat.y, plat.width, 3);

      // Brass corner brackets
      ctx.fillStyle = '#8c6239';
      ctx.fillRect(plat.x + 4, plat.y + 3, 6, plat.height - 3);
      ctx.fillRect(plat.x + plat.width - 10, plat.y + 3, 6, plat.height - 3);
    }
  }
}
