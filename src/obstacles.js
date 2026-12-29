export class MovingGear {
  constructor({ startX, startY, endX, endY, radius = 22, teeth = 10, speed = 1.4, spinSpeed = 3.2 }) {
    this.startX = startX;
    this.startY = startY;
    this.endX = endX;
    this.endY = endY;
    this.radius = radius;
    this.teeth = teeth;
    this.speed = speed;
    this.spinSpeed = spinSpeed;

    this.time = 0;
    this.angle = 0;
    this.x = startX;
    this.y = startY;
  }

  update(dt) {
    this.time += this.speed * dt;
    this.angle += this.spinSpeed * dt;
    const t = (Math.sin(this.time) + 1) / 2;
    this.x = this.startX + (this.endX - this.startX) * t;
    this.y = this.startY + (this.endY - this.startY) * t;
  }

  checkCollision(rect) {
    const closestX = Math.max(rect.x, Math.min(this.x, rect.x + rect.width));
    const closestY = Math.max(rect.y, Math.min(this.y, rect.y + rect.height));
    const dx = this.x - closestX;
    const dy = this.y - closestY;
    return dx * dx + dy * dy < this.radius * this.radius;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    ctx.fillStyle = '#7a2e2e';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;

    const step = (Math.PI * 2) / this.teeth;
    for (let i = 0; i < this.teeth; i++) {
      ctx.save();
      ctx.rotate(i * step);
      ctx.fillRect(-3, -this.radius - 6, 6, 8);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#16100c';
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export class MovingPlatform {
  constructor({ startX, startY, endX, endY, width = 110, height = 16, speed = 1.2 }) {
    this.startX = startX;
    this.startY = startY;
    this.endX = endX;
    this.endY = endY;
    this.width = width;
    this.height = height;
    this.speed = speed;

    this.time = 0;
    this.x = startX;
    this.y = startY;
    this.dx = 0;
    this.dy = 0;
  }

  update(dt) {
    const prevX = this.x;
    const prevY = this.y;
    this.time += this.speed * dt;
    const t = (Math.sin(this.time) + 1) / 2;
    this.x = this.startX + (this.endX - this.startX) * t;
    this.y = this.startY + (this.endY - this.startY) * t;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  isPlayerStanding(player) {
    const onTop = Math.abs(player.y + player.height - this.y) <= 2;
    const overlapsX = player.x + player.width > this.x + 2 && player.x < this.x + this.width - 2;
    return player.onGround && onTop && overlapsX;
  }

  draw(ctx) {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(this.x, this.y, this.width, this.height);

    ctx.fillStyle = '#f0c97d';
    ctx.fillRect(this.x, this.y, this.width, 3);

    ctx.fillStyle = '#8c6239';
    ctx.fillRect(this.x + 4, this.y + 3, 6, this.height - 3);
    ctx.fillRect(this.x + this.width - 10, this.y + 3, 6, this.height - 3);
  }
}
