export class PuzzleSystem {
  constructor(config = null) {
    this.active = Boolean(config);
    this.sequence = config?.sequence ?? [];
    this.progress = 0;
    this.solved = !this.active;

    this.switches = (config?.switches ?? []).map((s) => ({
      ...s,
      activated: false,
    }));

    this.door = config?.lockedDoor ? { ...config.lockedDoor, open: false } : null;
    this.nearbySwitch = null;
    this.cooldown = 0;
    this.message = '';
    this.messageTimer = 0;
  }

  update(dt, player, input, sound) {
    if (!this.active) return;

    if (this.cooldown > 0) this.cooldown = Math.max(0, this.cooldown - dt);
    if (this.messageTimer > 0) this.messageTimer = Math.max(0, this.messageTimer - dt);

    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    this.nearbySwitch = null;
    for (const sw of this.switches) {
      if (Math.hypot(px - sw.x, py - sw.y) <= 38) {
        this.nearbySwitch = sw;
        break;
      }
    }

    if (this.nearbySwitch && input.isInteractPressed() && this.cooldown === 0 && !this.solved) {
      this.cooldown = 0.3;
      const expected = this.sequence[this.progress];
      if (this.nearbySwitch.id === expected) {
        this.nearbySwitch.activated = true;
        this.progress += 1;
        sound?.playPendulumTick();
        if (this.progress >= this.sequence.length) {
          this.solved = true;
          if (this.door) this.door.open = true;
          sound?.playSyncSuccess();
          this.message = 'DOOR UNLOCKED!';
        } else {
          this.message = `SWITCH ${this.nearbySwitch.id} OK!`;
        }
        this.messageTimer = 1.4;
      } else {
        // Wrong order resets all switches
        for (const s of this.switches) s.activated = false;
        this.progress = 0;
        sound?.playSyncFail();
        this.message = 'WRONG ORDER — RESET!';
        this.messageTimer = 1.4;
      }
    }

    // Block player horizontally against locked door
    if (this.door && !this.door.open) {
      const d = this.door;
      const overlapY = player.y + player.height > d.y && player.y < d.y + d.height;
      const overlapX = player.x + player.width > d.x && player.x < d.x + d.width;
      if (overlapX && overlapY) {
        const playerCenter = player.x + player.width / 2;
        const doorCenter = d.x + d.width / 2;
        if (playerCenter < doorCenter) {
          player.x = d.x - player.width;
        } else {
          player.x = d.x + d.width;
        }
        player.vx = 0;
      }
    }
  }

  draw(ctx) {
    if (!this.active) return;

    // Switches
    for (const sw of this.switches) {
      ctx.fillStyle = '#3b2a1e';
      ctx.fillRect(sw.x - 10, sw.y + 8, 20, 8);

      ctx.strokeStyle = sw.activated ? '#22c55e' : '#d4a359';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sw.x, sw.y + 8);
      ctx.lineTo(sw.x + (sw.activated ? 8 : -8), sw.y - 10);
      ctx.stroke();

      ctx.fillStyle = sw.activated ? '#22c55e' : '#ef4444';
      ctx.beginPath();
      ctx.arc(sw.x + (sw.activated ? 8 : -8), sw.y - 10, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f4e8c1';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(sw.id, sw.x, sw.y + 22);

      if (this.nearbySwitch === sw && !this.solved) {
        ctx.fillStyle = '#f0c97d';
        ctx.fillText(`[E] Pull ${sw.id}`, sw.x, sw.y - 22);
      }
    }

    // Locked door
    if (this.door && !this.door.open) {
      const d = this.door;
      ctx.fillStyle = '#4a2511';
      ctx.fillRect(d.x, d.y, d.width, d.height);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(d.x, d.y, d.width, d.height);

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOCKED', d.x + d.width / 2, d.y - 6);
    }

    if (this.messageTimer > 0) {
      ctx.fillStyle = this.solved ? '#22c55e' : '#f0c97d';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.message, 400, 122);
    }
  }
}
