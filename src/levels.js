export const LEVEL_1 = {
  id: 1,
  name: "Level 1: Apprentice's First Winding",
  syncTarget: 2,
  pendulums: [
    { pivotX: 400, pivotY: 22, length: 190, bobRadius: 16, maxAngle: 0.45, phase: 0, gravity: 650 },
  ],
  weights: [
    { x: 690, minY: 180, maxY: 460, speed: 1.0, phase: 0 },
  ],
  checkpoints: [
    { x: 180, y: 536 - 215, reached: false },
    { x: 395, y: 536 - 290, reached: false },
  ],
  exit: { x: 85, y: 536 - 340 - 48, width: 34, height: 48 },
  hint: 'Calibrate Nodes A & B [E] and Sync 2 Chimes [C]',
};
