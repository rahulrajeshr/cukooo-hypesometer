import { Game } from './game.js';
import { MenuManager } from './menu.js';

const canvas = document.getElementById('game-canvas');

let menu;
const game = new Game(canvas, {
  onEscape: () => menu.showMainMenu(),
  onVictory: (stats) => menu.showVictory(stats),
});

menu = new MenuManager({
  onPlay: () => game.start(),
  onPause: () => game.pause(),
  onSettingsChange: (settings) => game.applySettings(settings),
});
