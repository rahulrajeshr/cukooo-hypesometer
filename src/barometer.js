export class BarometerSystem {
  constructor(groundY) {
    this.groundY = groundY;
    this.pressure = 15; // 0 to 100
    this.targetPressure = 15;

    this.tubes = [
      { x: 325, y: groundY - 120, width: 22, height: 120, label: 'BARO-I' },
      { x: 453, y: groundY - 120, width: 22, height: 120, label: 'BARO-II' },
    ];

    this.bubbles = [];
    for (let i = 0; i < 18; i++) {
      this.bubbles.push(this._spawnBubble(i % 2));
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

  update(dt, calibratedCount, player) {
    // Pressure rises with calibrated hypsometer nodes: 15% -> 55% -> 95%
    this.targetPressure = 15 + calibratedCount * 40;
    this.pressure += (this.targetPressure - this.pressure) * Math.min(1, dt * 2.5);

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

      // Glass tube background
      ctx.fillStyle = 'rgba(20, 30, 42, 0.75)';
      ctx.fillRect(tube.x, tube.y, tube.width, tube.height);

      // Boiling mercury/steam liquid
      const fillH = Math.max(8, liquidRatio * (tube.height - 8));
      const fillY = this.groundY - fillH;
      ctx.fillStyle = this.pressure >= 80 ? '#ef4444' : this.pressure >= 50 ? '#f59e0b' : '#38bdf8';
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
    const x = 16;
    const y = 16;
    const w = 180;
    const h = 42;

    ctx.fillStyle = 'rgba(22, 16, 12, 0.85)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    const status = this.pressure >= 80 ? 'PEAK BOIL' : this.pressure >= 50 ? 'BOILING' : 'CALM';
    ctx.fillStyle = '#f4e8c1';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`PRESSURE: ${Math.round(this.pressure)}% (${status})`, x + 10, y + 16);

    // Pressure bar
    ctx.fillStyle = '#16100c';
    ctx.fillRect(x + 10, y + 24, w - 20, 10);
    ctx.fillStyle = this.pressure >= 80 ? '#ef4444' : this.pressure >= 50 ? '#f59e0b' : '#38bdf8';
    ctx.fillRect(x + 10, y + 24, ((w - 20) * this.pressure) / 100, 10);
  }
}
