export class MasterClockGuardian {
  constructor(config = null) {
    this.active = Boolean(config);
    this.x = config?.x ?? 400;
    this.y = config?.y ?? 140;
    this.baseY = this.y;
    this.radius = 34;
    this.time = 0;

    this.seals = (config?.seals ?? []).map((s, idx) => ({
      id: s.id,
      order: idx,
      x: s.x,
      y: s.y,
      disengaged: false,
    }));
    this.nextSealIndex = 0;
    this.defeated = !this.active;

    this.cogs = [];
    this.fireTimer = 2.2;
    this.interactCooldown = 0;
    this.nearbySeal = null;
    this.message = '';
    this.messageTimer = 0;
  }

  update(dt, player, input, sound) {
    if (!this.active || this.defeated) return;

    this.time += dt;
    if (this.interactCooldown > 0) this.interactCooldown = Math.max(0, this.interactCooldown - dt);
    if (this.messageTimer > 0) this.messageTimer = Math.max(0, this.messageTimer - dt);

    // Patrol speed increases as seals are disengaged
    const speedMult = 1 + this.nextSealIndex * 0.35;
    this.x = 400 + Math.sin(this.time * 1.1 * speedMult) * 230;
    this.y = this.baseY + Math.cos(this.time * 2.2 * speedMult) * 28;

    // Fire ticking cog projectiles toward player
    this.fireTimer -= dt;
    if (this.fireTimer <= 0) {
      this.fireTimer = Math.max(1.1, 2.4 - this.nextSealIndex * 0.35);
      const px = player.x + player.width / 2;
      const py = player.y + player.height / 2;
      const angle = Math.atan2(py - this.y, px - this.x);
      const speed = 190 + this.nextSealIndex * 25;
      this.cogs.push({
        x: this.x,
        y: this.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 10,
        angle: 0,
      });
      sound?.playPendulumTick();
    }

    for (let i = this.cogs.length - 1; i >= 0; i--) {
      const c = this.cogs[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.angle += 6 * dt;
      if (c.x < -30 || c.x > 830 || c.y < -30 || c.y > 630) {
        this.cogs.splice(i, 1);
      }
    }

    // Final mechanical puzzle: disengage seals in exact order
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    this.nearbySeal = null;
    for (const seal of this.seals) {
      if (!seal.disengaged && Math.hypot(px - seal.x, py - seal.y) <= 42) {
        this.nearbySeal = seal;
        break;
      }
    }

    if (this.nearbySeal && input.isInteractPressed() && this.interactCooldown === 0) {
      this.interactCooldown = 0.3;
      if (this.nearbySeal.order === this.nextSealIndex) {
        this.nearbySeal.disengaged = true;
        this.nextSealIndex += 1;
        sound?.playSyncSuccess();
        if (this.nextSealIndex >= this.seals.length) {
          this.defeated = true;
          this.cogs = [];
          this.message = 'GUARDIAN DEACTIVATED!';
        } else {
          this.message = `SEAL ${this.nearbySeal.id} DISENGAGED!`;
        }
        this.messageTimer = 1.6;
      } else {
        // Mistimed/wrong seal resets progress
        for (const s of this.seals) s.disengaged = false;
        this.nextSealIndex = 0;
        sound?.playSyncFail();
        this.message = 'WRONG SEAL ORDER — RESET!';
        this.messageTimer = 1.5;
      }
    }
  }

  checkCollision(rect) {
    if (!this.active || this.defeated) return null;

    // Body collision
    const cx = Math.max(rect.x, Math.min(this.x, rect.x + rect.width));
    const cy = Math.max(rect.y, Math.min(this.y, rect.y + rect.height));
    if ((this.x - cx) ** 2 + (this.y - cy) ** 2 < this.radius ** 2) {
      return this.x;
    }

    // Cog projectile collision
    for (let i = this.cogs.length - 1; i >= 0; i--) {
      const c = this.cogs[i];
      const gx = Math.max(rect.x, Math.min(c.x, rect.x + rect.width));
      const gy = Math.max(rect.y, Math.min(c.y, rect.y + rect.height));
      if ((c.x - gx) ** 2 + (c.y - gy) ** 2 < c.radius ** 2) {
        this.cogs.splice(i, 1);
        return c.x;
      }
    }

    return null;
  }

  draw(ctx) {
    if (!this.active) return;

    // Draw mechanical gear seals
    for (const seal of this.seals) {
      ctx.save();
      ctx.translate(seal.x, seal.y);
      ctx.fillStyle = seal.disengaged ? '#14532d' : '#4a2511';
      ctx.strokeStyle = seal.disengaged ? '#22c55e' : '#f0c97d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f4e8c1';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(seal.id, 0, 4);

      if (this.nearbySeal === seal && !this.defeated) {
        ctx.fillStyle = '#f0c97d';
        ctx.fillText(`[E] Seal ${seal.id}`, 0, -22);
      }
      ctx.restore();
    }

    if (this.defeated) return;

    // Draw cog projectiles
    for (const c of this.cogs) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angle);
      ctx.fillStyle = '#b91c1c';
      ctx.strokeStyle = '#f0c97d';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Draw Master Clock Guardian body
    ctx.save();
    ctx.translate(this.x, this.y);

    // Outer rotating crown gear
    ctx.save();
    ctx.rotate(this.time * 1.8);
    ctx.fillStyle = '#7a542e';
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      ctx.rotate((Math.PI * 2) / 12);
      ctx.fillRect(-4, -this.radius - 8, 8, 10);
    }
    ctx.restore();

    // Clock face body
    ctx.fillStyle = '#2a1e17';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing red clockwork eyes
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-11, -6, 4.5, 0, Math.PI * 2);
    ctx.arc(11, -6, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Sweeping minute-hand mustache/blade
    ctx.strokeStyle = '#f0c97d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(Math.sin(this.time * 4) * 20, 4 + Math.cos(this.time * 4) * 14);
    ctx.stroke();

    // Remaining seals bar above boss
    const total = this.seals.length;
    const remaining = total - this.nextSealIndex;
    ctx.fillStyle = '#16100c';
    ctx.fillRect(-28, -this.radius - 20, 56, 7);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-28, -this.radius - 20, (56 * remaining) / total, 7);

    ctx.restore();

    if (this.messageTimer > 0) {
      ctx.fillStyle = this.defeated ? '#22c55e' : '#f0c97d';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.message, 400, 146);
    }
  }
}
