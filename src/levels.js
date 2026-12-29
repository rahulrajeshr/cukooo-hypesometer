export const LEVEL_1 = {
  id: 1,
  name: "Level 1: Apprentice's First Winding",
  syncTarget: 2,
  syncWindow: 0.28,
  pressure: { safeLimit: 75, targetMin: 45, targetMax: 70, riseRate: 0.45, surgeAmount: 0 },
  pendulums: [
    { pivotX: 400, pivotY: 22, length: 190, bobRadius: 16, maxAngle: 0.45, phase: 0, gravity: 650 },
  ],
  weights: [
    { x: 690, minY: 180, maxY: 460, speed: 1.0, phase: 0 },
  ],
  movingPlatforms: [
    { startX: 230, startY: 536 - 140, endX: 310, endY: 536 - 140, width: 95, height: 16, speed: 1.0 },
  ],
  movingGears: [],
  checkpoints: [
    { x: 180, y: 536 - 215, reached: false },
    { x: 395, y: 536 - 290, reached: false },
  ],
  exit: { x: 85, y: 536 - 340 - 48, width: 34, height: 48 },
  hint: 'Calibrate Nodes A & B [E] and Sync 2 Chimes [C]',
};

export const LEVEL_2 = {
  id: 2,
  name: "Level 2: Grandmaster's Pendulum",
  syncTarget: 4,
  syncWindow: 0.18,
  pressure: { safeLimit: 68, targetMin: 48, targetMax: 62, riseRate: 0.85, surgeAmount: 14 },
  pendulums: [
    { pivotX: 240, pivotY: 22, length: 210, bobRadius: 18, maxAngle: 0.72, phase: 0, gravity: 950 },
    { pivotX: 560, pivotY: 22, length: 235, bobRadius: 20, maxAngle: 0.68, phase: Math.PI / 2, gravity: 950 },
  ],
  weights: [
    { x: 110, minY: 150, maxY: 470, speed: 1.75, phase: 0 },
    { x: 690, minY: 150, maxY: 470, speed: 1.75, phase: Math.PI },
  ],
  movingPlatforms: [
    { startX: 220, startY: 536 - 150, endX: 330, endY: 536 - 150, width: 95, height: 16, speed: 1.4 },
  ],
  movingGears: [
    { startX: 220, startY: 536 - 255, endX: 560, endY: 536 - 255, radius: 20, teeth: 10, speed: 1.3, spinSpeed: 3.5 },
  ],
  puzzle: {
    sequence: ['1', '2'],
    switches: [
      { id: '1', x: 630, y: 536 - 85 - 16 },
      { id: '2', x: 600, y: 536 - 215 - 16 },
    ],
    lockedDoor: { x: 132, y: 536 - 340 - 52, width: 16, height: 52 },
  },
  checkpoints: [
    { x: 180, y: 536 - 215, reached: false },
    { x: 395, y: 536 - 290, reached: false },
  ],
  exit: { x: 85, y: 536 - 340 - 48, width: 34, height: 48 },
  hint: 'Calibrate Nodes A & B [E] and Sync 4 Tight Chimes [C]',
};

export const LEVELS = [LEVEL_1, LEVEL_2];
