export class Hypsometer {
  constructor(groundY) {
    // Main brass hypsometer machine on the attic floor
    this.machine = {
      x: 370,
      y: groundY - 76,
      width: 60,
      height: 76,
    };

    // Two interactive measurement nodes on platforms
    this.nodes = [
      {
        id: 'A',
        label: 'Node A (Base)',
        x: 145,
        y: groundY - 80 - 28,
        radius: 14,
        calibrated: false,
      },
      {
        id: 'B',
        label: 'Node B (Peak)',
        x: 400,
        y: groundY - 290 - 28,
        radius: 14,
        calibrated: false,
      },
    ];

    this.needleAngle = -Math.PI * 0.75;
    this.targetNeedleAngle = -Math.PI * 0.75;
    this.nearbyNode = null;
    this.interactCooldown = 0;
  }

  update(dt, player, input) {
    if (this.interactCooldown > 0) {
      this.interactCooldown = Math.max(0, this.interactCooldown - dt);
    }

    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    this.nearbyNode = null;
    for (const node of this.nodes) {
      const dx = px - node.x;
      const dy = py - node.y;
      if (dx * dx + dy * dy <= 44 * 44) {
        this.nearbyNode = node;
        break;
      }
    }

    if (this.nearbyNode && input.isInteractPressed() && this.interactCooldown === 0) {
      this.nearbyNode.calibrated = !this.nearbyNode.calibrated;
      this.interactCooldown = 0.25;
    }

    const activeCount = this.nodes.filter((n) => n.calibrated).length;
    // Sweep needle from -135 deg (0 nodes) to 0 deg (1 node) to +135 deg (2 nodes)
    this.targetNeedleAngle = -Math.PI * 0.75 + activeCount * (Math.PI * 0.75);
    this.needleAngle += (this.targetNeedleAngle - this.needleAngle) * Math.min(1, dt * 6);
  }

  isFullyCalibrated() {
    return this.nodes.every((n) => n.calibrated);
  }

  getElevationDifference(pixelsPerMeter = 20) {
    const [nodeA, nodeB] = this.nodes;
    const diffPx = Math.abs(nodeA.y - nodeB.y);
    return diffPx / pixelsPerMeter;
  }

  draw(ctx) {
    this._drawPipes(ctx);
    this._drawMachine(ctx);
    this._drawNodes(ctx);
  }

  _drawPipes(ctx) {
    const mx = this.machine.x + this.machine.width / 2;
    const my = this.machine.y + this.machine.height / 2;

    ctx.strokeStyle = '#7a542e';
    ctx.lineWidth = 4;
    for (const node of this.nodes) {
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(node.x, my);
      ctx.lineTo(node.x, node.y);
      ctx.stroke();
    }
  }

  _drawMachine(ctx) {
    const { x, y, width, height } = this.machine;
    const activeCount = this.nodes.filter((n) => n.calibrated).length;

    // Brass housing
    ctx.fillStyle = '#5c3d28';
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 3;
    ctx.fillRect(x, y, width, height);
    ctx.strokeRect(x, y, width, height);

    // Pressure/Hypsometer dial
    const dialX = x + width / 2;
    const dialY = y + 26;
    const dialR = 18;

    ctx.fillStyle = '#f4e8c1';
    ctx.beginPath();
    ctx.arc(dialX, dialY, dialR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Dial needle
    ctx.strokeStyle = activeCount === 2 ? '#16a34a' : '#b91c1c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(dialX, dialY);
    ctx.lineTo(
      dialX + Math.sin(this.needleAngle) * (dialR - 4),
      dialY - Math.cos(this.needleAngle) * (dialR - 4)
    );
    ctx.stroke();

    // Steam/mercury column indicator
    ctx.fillStyle = '#16100c';
    ctx.fillRect(x + 12, y + 52, width - 24, 14);
    const fillRatio = activeCount / this.nodes.length;
    ctx.fillStyle = activeCount === 2 ? '#22c55e' : '#f0c97d';
    ctx.fillRect(x + 14, y + 54, (width - 28) * fillRatio, 10);
  }

  _drawNodes(ctx) {
    for (const node of this.nodes) {
      // Brass stand
      ctx.fillStyle = '#8c6239';
      ctx.fillRect(node.x - 4, node.y, 8, 28);

      // Node orb
      ctx.fillStyle = node.calibrated ? '#22c55e' : '#b91c1c';
      ctx.strokeStyle = '#f0c97d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Node label
      ctx.fillStyle = '#f4e8c1';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(node.id, node.x, node.y + 4);

      // Interaction prompt when player is nearby
      if (this.nearbyNode === node) {
        ctx.fillStyle = 'rgba(22, 16, 12, 0.85)';
        ctx.fillRect(node.x - 44, node.y - 38, 88, 20);
        ctx.strokeStyle = '#d4a359';
        ctx.lineWidth = 1;
        ctx.strokeRect(node.x - 44, node.y - 38, 88, 20);

        ctx.fillStyle = '#f0c97d';
        ctx.font = '11px Georgia, serif';
        ctx.fillText(node.calibrated ? '[E] Reset' : '[E] Measure', node.x, node.y - 24);
      }
    }
  }
}
