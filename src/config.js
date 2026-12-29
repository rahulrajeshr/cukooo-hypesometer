export const CONFIG = {
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,
  BACKGROUND_COLOR: '#261b14',
  GROUND_HEIGHT: 64,
  GROUND_COLOR: '#3b2a1e',
  GROUND_TRIM_COLOR: '#d4a359',
  GRAVITY: 1500, // pixels per second^2
  PLAYER: {
    WIDTH: 36,
    HEIGHT: 48,
    SPEED: 280, // pixels per second
    JUMP_FORCE: 560, // pixels per second
    COLOR: '#d4a359',
    ACCENT_COLOR: '#f4e8c1',
  },
  DEFAULT_SETTINGS: {
    soundEnabled: true,
    volume: 80,
    musicVolume: 50,
    sfxVolume: 85,
    difficulty: 'normal',
  },
};
