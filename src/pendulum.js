export class Pendulum {
  constructor({ pivotX, pivotY, length, bobRadius = 18, maxAngle = 0.75, phase = 0, gravity = 900 }) {
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.length = length;
    this.bobRadius = bobRadius;
    this.gravity = gravity;

    // Start at maxAngle * cos(phase) with realistic angular velocity
    this.angle = maxAngle * Math.cos(phase);
    this.angularVelocity = -maxAngle * Math.sqrt(gravity / length) * Math.sin(phase);
  }

  update(dt) {
    // Realistic pendulum equation: alpha = -(g / L) * sin(theta)
    const angularAccel = -(this.gravity / this.length) * Math.sin(this.angle);
    this.angularVelocity += angularAccel * dt;
    this.angle += this.angularVelocity * dt;
  }

  getBobPosition() {
    return {
      x: this.pivotX + Math.sin(this.angle) * this.length,
      y: this.pivotY + Math.cos(this.angle) * this.length,
    };
  }

  checkCollision(rect) {
    const bob = this.getBobPosition();
    const closestX = Math.max(rect.x, Math.min(bob.x, rect.x + rect.width));
    const closestY = Math.max(rect.y, Math.min(bob.y, rect.y + rect.height));
    const dx = bob.x - closestX;
    const dy = bob.y - closestY;
    return dx * dx + dy * dy < this.bobRadius * this.bobRadius;
  }

  draw(ctx) {
    const bob = this.getBobPosition();

    // Pivot mount
    ctx.fillStyle = '#8c6239';
    ctx.beginPath();
    ctx.arc(this.pivotX, this.pivotY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Brass rod
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(this.pivotX, this.pivotY);
    ctx.lineTo(bob.x, bob.y);
    ctx.stroke();

    // Heavy brass bob (hazard)
    const grad = ctx.createRadialGradient(
      bob.x - 4,
      bob.y - 4,
      2,
      bob.x,
      bob.y,
      this.bobRadius
    );
    grad.addColorStop(0, '#f0c97d');
    grad.addColorStop(0.7, '#d4a359');
    grad.addColorStop(1, '#7a4b1e');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(bob.x, bob.y, this.bobRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
