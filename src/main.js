import { Game } from './game.js';
import { MenuManager } from './menu.js';

const canvas = document.getElementById('game-canvas');

let menu;
const game = new Game(canvas, {
  onEscape: () => menu.showMainMenu(),
  onVictory: (stats) => menu.showVictory(stats),
  onGameOver: (stats) => menu.showGameOver(stats),
});

menu = new MenuManager({
  onPlay: (restart = false) => {
    if (restart) game.loadLevel(game.levelIndex);
    game.start();
  },
  onNextLevel: () => {
    game.loadLevel(game.levelIndex + 1);
    game.start();
  },
  onRestart: () => {
    game.loadLevel(game.levelIndex);
    game.start();
  },
  onRecoverCheckpoint: () => {
    game.recoverAtCheckpoint(true);
    game.start();
  },
  onPause: () => game.pause(),
  onSettingsChange: (settings) => game.applySettings(settings),
});
