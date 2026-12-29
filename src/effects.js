export class ParticleSystem {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.particles = [];
    this.motes = [];

    // Ambient floating attic dust motes
    for (let i = 0; i < 24; i++) {
      this.motes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 1.8,
        vx: -8 + Math.random() * 16,
        vy: -10 - Math.random() * 12,
        alpha: 0.15 + Math.random() * 0.25,
      });
    }
  }

  emit(x, y, { count = 8, color = '#f0c97d', speed = 90, life = 0.45, radius = 3 } = {}) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 20,
        life,
        maxLife: life,
        radius: radius * (0.6 + Math.random() * 0.6),
        color,
      });
    }
  }

  update(dt) {
    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -6) {
        m.y = this.height + 6;
        m.x = Math.random() * this.width;
      }
      if (m.x < -6) m.x = this.width + 6;
      if (m.x > this.width + 6) m.x = -6;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 180 * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    // Ambient dust motes
    for (const m of this.motes) {
      ctx.fillStyle = `rgba(244, 232, 193, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Active burst particles
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
