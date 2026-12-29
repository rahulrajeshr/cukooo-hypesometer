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

export const LEVEL_3 = {
  id: 3,
  name: 'Level 3: Grand Clocktower',
  syncTarget: 6,
  syncWindow: 0.15,
  pressure: { safeLimit: 62, targetMin: 46, targetMax: 56, riseRate: 1.1, surgeAmount: 22 },
  pendulums: [
    { pivotX: 210, pivotY: 22, length: 205, bobRadius: 19, maxAngle: 0.78, phase: 0, gravity: 1050 },
    { pivotX: 400, pivotY: 22, length: 165, bobRadius: 16, maxAngle: 0.65, phase: Math.PI / 2, gravity: 1150 },
    { pivotX: 590, pivotY: 22, length: 225, bobRadius: 19, maxAngle: 0.74, phase: Math.PI / 3, gravity: 1050 },
  ],
  weights: [
    { x: 95, minY: 120, maxY: 470, speed: 2.1, phase: 0 },
    { x: 270, minY: 180, maxY: 470, speed: 1.9, phase: Math.PI / 2 },
    { x: 705, minY: 120, maxY: 470, speed: 2.1, phase: Math.PI },
  ],
  movingPlatforms: [
    { startX: 220, startY: 536 - 130, endX: 330, endY: 536 - 130, width: 90, height: 16, speed: 1.5 },
    { startX: 430, startY: 536 - 180, endX: 430, endY: 536 - 300, width: 90, height: 16, speed: 1.3 },
  ],
  movingGears: [
    { startX: 200, startY: 536 - 255, endX: 580, endY: 536 - 255, radius: 21, teeth: 12, speed: 1.5, spinSpeed: 4.0 },
    { startX: 560, startY: 536 - 125, endX: 260, endY: 536 - 125, radius: 18, teeth: 10, speed: 1.4, spinSpeed: -3.8 },
  ],
  puzzle: {
    sequence: ['3', '1', '2', '4'],
    switches: [
      { id: '1', x: 630, y: 536 - 85 - 16 },
      { id: '2', x: 600, y: 536 - 215 - 16 },
      { id: '3', x: 395, y: 536 - 290 - 16 },
      { id: '4', x: 110, y: 536 - 80 - 16 },
    ],
    lockedDoor: { x: 132, y: 536 - 340 - 52, width: 16, height: 52 },
  },
  checkpoints: [
    { x: 180, y: 536 - 215, reached: false },
    { x: 395, y: 536 - 290, reached: false },
  ],
  exit: { x: 85, y: 536 - 340 - 48, width: 34, height: 48 },
  hint: 'Pull Switches 3→1→2→4 [E], Calibrate Nodes A & B, Sync 6 Chimes [C]',
};

export const LEVEL_4 = {
  id: 4,
  name: 'Final Boss: Master Clock Guardian',
  syncTarget: 4,
  syncWindow: 0.16,
  pressure: { safeLimit: 62, targetMin: 46, targetMax: 58, riseRate: 1.0, surgeAmount: 20 },
  pendulums: [
    { pivotX: 210, pivotY: 22, length: 195, bobRadius: 18, maxAngle: 0.72, phase: 0, gravity: 1000 },
    { pivotX: 590, pivotY: 22, length: 210, bobRadius: 18, maxAngle: 0.72, phase: Math.PI / 2, gravity: 1000 },
  ],
  weights: [
    { x: 95, minY: 120, maxY: 470, speed: 2.0, phase: 0 },
    { x: 705, minY: 120, maxY: 470, speed: 2.0, phase: Math.PI },
  ],
  movingPlatforms: [
    { startX: 220, startY: 536 - 140, endX: 330, endY: 536 - 140, width: 90, height: 16, speed: 1.5 },
    { startX: 430, startY: 536 - 180, endX: 430, endY: 536 - 300, width: 90, height: 16, speed: 1.3 },
  ],
  movingGears: [
    { startX: 220, startY: 536 - 255, endX: 560, endY: 536 - 255, radius: 19, teeth: 10, speed: 1.4, spinSpeed: 3.8 },
  ],
  boss: {
    x: 400,
    y: 135,
    seals: [
      { id: 'I', x: 635, y: 536 - 85 - 24 },
      { id: 'II', x: 195, y: 536 - 215 - 24 },
      { id: 'III', x: 400, y: 536 - 290 - 24 },
    ],
  },
  checkpoints: [
    { x: 180, y: 536 - 215, reached: false },
    { x: 395, y: 536 - 290, reached: false },
  ],
  exit: { x: 85, y: 536 - 340 - 48, width: 34, height: 48 },
  hint: 'Disengage Seals I→II→III [E], Calibrate Nodes A & B, Sync 4 Chimes [C]',
};

export const LEVELS = [LEVEL_1, LEVEL_2, LEVEL_3, LEVEL_4];
