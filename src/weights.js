export class CuckooWeight {
  constructor({ x, anchorY = 22, minY, maxY, speed = 1.6, phase = 0 }) {
    this.x = x;
    this.anchorY = anchorY;
    this.minY = minY;
    this.maxY = maxY;
    this.speed = speed;
    this.time = phase;

    this.width = 22;
    this.height = 42;
    this.y = minY;
    this._updatePosition();
  }

  _updatePosition() {
    const mid = (this.minY + this.maxY) / 2;
    const amp = (this.maxY - this.minY) / 2;
    // Smooth harmonic counterweight motion (decelerates at top & bottom)
    this.y = mid + amp * Math.sin(this.time);
  }

  update(dt) {
    this.time += this.speed * dt;
    this._updatePosition();
  }

  checkCollision(rect) {
    const left = this.x - this.width / 2;
    return (
      rect.x < left + this.width &&
      rect.x + rect.width > left &&
      rect.y < this.y + this.height &&
      rect.y + rect.height > this.y
    );
  }

  draw(ctx) {
    const { x, y, width, height, anchorY } = this;

    // Suspension chain
    ctx.strokeStyle = '#a67c37';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(x, anchorY);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Top ring
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.stroke();

    // Pinecone-shaped brass/iron weight body
    ctx.fillStyle = '#4a3425';
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - width / 2, y + 6);
    ctx.lineTo(x + width / 2, y + 6);
    ctx.lineTo(x + width * 0.35, y + height - 6);
    ctx.lineTo(x, y + height);
    ctx.lineTo(x - width * 0.35, y + height - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
