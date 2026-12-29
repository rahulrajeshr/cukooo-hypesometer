export class BarometerSystem {
  constructor(groundY) {
    this.groundY = groundY;
    this.pressure = 15; // 0 to 100
    this.targetPressure = 15;
    this.safeLimit = 75;
    this.targetMin = 45;
    this.targetMax = 70;
    this.time = 0;
    this.overloadTimer = 0;
    this.ventCooldown = 0;
    this.ventMessage = '';
    this.ventMessageTimer = 0;

    this.tubes = [
      { x: 318, y: groundY - 120, width: 20, height: 120, label: 'I', pressure: 15, phase: 0 },
      { x: 390, y: groundY - 132, width: 20, height: 132, label: 'II', pressure: 15, phase: 1.4 },
      { x: 462, y: groundY - 120, width: 20, height: 120, label: 'III', pressure: 15, phase: 2.8 },
    ];

    this.tubesSynced = true;
    this.bubbles = [];
    for (let i = 0; i < 24; i++) {
      this.bubbles.push(this._spawnBubble(i % this.tubes.length));
    }
  }

  _spawnBubble(tubeIndex) {
    const tube = this.tubes[tubeIndex];
    return {
      tubeIndex,
      x: tube.x + 5 + Math.random() * (tube.width - 10),
      y: this.groundY - 6 - Math.random() * 40,
      radius: 2 + Math.random() * 2.5,
      speed: 35 + Math.random() * 45,
    };
  }

  update(dt, calibratedCount, player, input, challenge = {}) {
    this.time += dt;
    this.safeLimit = challenge.safeLimit ?? 75;
    this.targetMin = challenge.targetMin ?? 45;
    this.targetMax = challenge.targetMax ?? 70;
    const baseRiseRate = challenge.riseRate ?? 0.45;
    const surgeAmount = challenge.surgeAmount ?? 0;

    if (this.overloadTimer > 0) {
      this.overloadTimer = Math.max(0, this.overloadTimer - dt);
    }
    if (this.ventCooldown > 0) {
      this.ventCooldown = Math.max(0, this.ventCooldown - dt);
    }
    if (this.ventMessageTimer > 0) {
      this.ventMessageTimer = Math.max(0, this.ventMessageTimer - dt);
    }

    // Pressure rises with calibrated hypsometer nodes: 15% -> 57.5% -> 100% (critical!)
    this.targetPressure = 15 + calibratedCount * 42.5;
    const riseRate = calibratedCount === 2 ? baseRiseRate : 2.5;
    this.pressure += (this.targetPressure - this.pressure) * Math.min(1, dt * riseRate);

    // Periodic pressure surge on harder levels to demand accurate timing
    if (calibratedCount === 2 && surgeAmount > 0) {
      this.pressure += Math.sin(this.time * 3.2) * surgeAmount * dt;
      this.pressure = Math.max(15, this.pressure);
    }

    // Update individual coupled barometric tubes with slight phase drift
    for (const tube of this.tubes) {
      const drift = calibratedCount === 2 ? Math.sin(this.time * 2.1 + tube.phase) * (surgeAmount > 0 ? 14 : 6) : 0;
      const target = Math.max(10, Math.min(100, this.pressure + drift));
      tube.pressure += (target - tube.pressure) * Math.min(1, dt * 4);
    }

    const pressures = this.tubes.map((t) => t.pressure);
    const spread = Math.max(...pressures) - Math.min(...pressures);
    this.tubesSynced = spread <= 12;

    // Manual relief / equalizer valve near the center machine (x: 340..460)
    if (player && input && this.ventCooldown === 0 && this.pressure > 35) {
      const px = player.x + player.width / 2;
      const nearMachine = px >= 340 && px <= 460 && player.y + player.height >= this.groundY - 90;
      if (nearMachine && input.isInteractPressed()) {
        const inSweetSpot = this.pressure >= this.targetMin && this.pressure <= this.targetMax;
        if (inSweetSpot && this.tubesSynced) {
          this.pressure = Math.max(20, this.pressure - 32);
          for (const tube of this.tubes) tube.pressure = this.pressure;
          this.ventMessage = 'PERFECT TUBE SYNC!';
        } else if (inSweetSpot) {
          this.pressure = Math.max(20, this.pressure - 22);
          for (const tube of this.tubes) tube.pressure = this.pressure;
          this.ventMessage = 'TUBES EQUALIZED';
        } else {
          this.pressure = Math.max(20, this.pressure - 12);
          this.ventMessage = 'MISTIMED VENT';
        }
        this.ventMessageTimer = 1.2;
        this.ventCooldown = 0.5;
      }
    }

    // Prevent pressure overload at 100% with emergency safety blow-off
    if (this.pressure >= 99.5) {
      this.pressure = 40;
      this.overloadTimer = 1.2;
    }

    const boilRate = 0.5 + (this.pressure / 100) * 2.2;
    const liquidHeight = (this.pressure / 100) * (this.tubes[0].height - 12);
    const liquidTop = this.groundY - liquidHeight;

    for (const b of this.bubbles) {
      b.y -= b.speed * boilRate * dt;
      if (b.y < liquidTop + 4) {
        const fresh = this._spawnBubble(b.tubeIndex);
        b.x = fresh.x;
        b.y = this.groundY - 6;
        b.radius = fresh.radius;
        b.speed = fresh.speed;
      }
    }

    // Gameplay connection: when boiling (pressure >= 50%), steam updraft above tubes boosts player upward
    if (this.pressure >= 50 && player) {
      for (const tube of this.tubes) {
        const inSteamX = player.x + player.width > tube.x - 8 && player.x < tube.x + tube.width + 8;
        const inSteamY = player.y + player.height > tube.y - 70 && player.y < tube.y;
        if (inSteamX && inSteamY) {
          player.vy -= 900 * dt;
          player.vy = Math.max(player.vy, -420);
        }
      }
    }
  }

  draw(ctx) {
    const liquidRatio = this.pressure / 100;

    for (let i = 0; i < this.tubes.length; i++) {
      const tube = this.tubes[i];
      const tubeRatio = tube.pressure / 100;

      // Glass tube background
      ctx.fillStyle = 'rgba(20, 30, 42, 0.75)';
      ctx.fillRect(tube.x, tube.y, tube.width, tube.height);

      // Boiling mercury/steam liquid
      const fillH = Math.max(8, tubeRatio * (tube.height - 8));
      const fillY = this.groundY - fillH;
      ctx.fillStyle = tube.pressure >= 80 ? '#ef4444' : tube.pressure >= 50 ? '#f59e0b' : '#38bdf8';
      ctx.fillRect(tube.x + 3, fillY, tube.width - 6, fillH - 2);

      // Bubbles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      for (const b of this.bubbles) {
        if (b.tubeIndex === i && b.y >= fillY) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Brass caps & glass border
      ctx.strokeStyle = '#d4a359';
      ctx.lineWidth = 2;
      ctx.strokeRect(tube.x, tube.y, tube.width, tube.height);

      ctx.fillStyle = '#8c6239';
      ctx.fillRect(tube.x - 3, tube.y - 6, tube.width + 6, 8);
      ctx.fillRect(tube.x - 3, this.groundY - 6, tube.width + 6, 6);

      // Steam updraft visual when boiling
      if (this.pressure >= 50) {
        ctx.fillStyle = 'rgba(244, 232, 193, 0.16)';
        ctx.fillRect(tube.x - 4, tube.y - 65, tube.width + 8, 58);
      }
    }

    this._drawPressureIndicator(ctx);
  }

  _drawPressureIndicator(ctx) {
    // Analog Circular Pressure Gauge (top-left)
    const cx = 56;
    const cy = 56;
    const r = 38;
    const startAngle = Math.PI * 0.75; // 135 deg
    const totalSweep = Math.PI * 1.5; // 270 deg
    const safeEndAngle = startAngle + totalSweep * (this.safeLimit / 100);
    const endAngle = startAngle + totalSweep;

    // Gauge housing
    ctx.fillStyle = 'rgba(22, 16, 12, 0.9)';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Safe Zone arc (0% - 75%)
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 6, startAngle, safeEndAngle);
    ctx.stroke();

    // Critical Zone arc (safeLimit - 100%)
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 6, safeEndAngle, endAngle);
    ctx.stroke();

    // Sweet-Spot timing band (gold)
    const sweetStart = startAngle + totalSweep * (this.targetMin / 100);
    const sweetEnd = startAngle + totalSweep * (this.targetMax / 100);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 6, sweetStart, sweetEnd);
    ctx.stroke();

    // Gauge needle
    const needleAngle = startAngle + totalSweep * (this.pressure / 100);
    ctx.strokeStyle = '#f4e8c1';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(needleAngle) * (r - 10), cy + Math.sin(needleAngle) * (r - 10));
    ctx.stroke();

    ctx.fillStyle = '#d4a359';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();

    // Zone status label
    const inCritical = this.pressure >= this.safeLimit;
    ctx.fillStyle = this.overloadTimer > 0 ? '#38bdf8' : inCritical ? '#ef4444' : '#22c55e';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'left';
    const label =
      this.overloadTimer > 0
        ? 'SAFETY VENTED!'
        : this.ventMessageTimer > 0
          ? this.ventMessage
          : inCritical
            ? `CRITICAL: ${Math.round(this.pressure)}% [E] Vent`
            : `SAFE: ${Math.round(this.pressure)}%`;
    ctx.fillText(label, cx + r + 14, cy + 4);
  }
}
