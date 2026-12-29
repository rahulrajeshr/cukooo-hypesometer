import { CONFIG } from './config.js';

export class MenuManager {
  constructor({ onPlay, onNextLevel, onRestart, onRecoverCheckpoint, onPause, onSettingsChange }) {
    this.onPlay = onPlay;
    this.onNextLevel = onNextLevel;
    this.onRestart = onRestart;
    this.onRecoverCheckpoint = onRecoverCheckpoint;
    this.onPause = onPause;
    this.onSettingsChange = onSettingsChange;

    this.settings = { ...CONFIG.DEFAULT_SETTINGS };

    this.overlay = document.getElementById('ui-overlay');
    this.hud = document.getElementById('hud');
    this.mainMenu = document.getElementById('main-menu');
    this.settingsPanel = document.getElementById('settings-panel');
    this.instructionsPanel = document.getElementById('instructions-panel');
    this.victoryPanel = document.getElementById('victory-panel');
    this.victoryStats = document.getElementById('victory-stats');
    this.nextLevelBtn = document.getElementById('btn-next-level');
    this.gameOverPanel = document.getElementById('gameover-panel');
    this.gameOverStats = document.getElementById('gameover-stats');

    this.soundInput = document.getElementById('setting-sound');
    this.volumeInput = document.getElementById('setting-volume');
    this.musicVolumeInput = document.getElementById('setting-music-volume');
    this.sfxVolumeInput = document.getElementById('setting-sfx-volume');
    this.difficultyInput = document.getElementById('setting-difficulty');

    this._bindEvents();
    this.showMainMenu();
  }

  _bindEvents() {
    document.getElementById('btn-play').addEventListener('click', () => {
      this.hideOverlay();
      this.onPlay?.();
    });

    document.getElementById('btn-settings').addEventListener('click', () => {
      this.showPanel(this.settingsPanel);
    });

    document.getElementById('btn-instructions').addEventListener('click', () => {
      this.showPanel(this.instructionsPanel);
    });

    document.getElementById('btn-settings-back').addEventListener('click', () => {
      this.showMainMenu();
    });

    document.getElementById('btn-instructions-back').addEventListener('click', () => {
      this.showMainMenu();
    });

    document.getElementById('btn-hud-restart').addEventListener('click', () => {
      this.onRestart?.();
    });

    document.getElementById('btn-pause').addEventListener('click', () => {
      this.showMainMenu();
      this.onPause?.();
    });

    this.nextLevelBtn.addEventListener('click', () => {
      this.hideOverlay();
      this.onNextLevel?.();
    });

    document.getElementById('btn-play-again').addEventListener('click', () => {
      this.hideOverlay();
      this.onPlay?.(true);
    });

    document.getElementById('btn-victory-menu').addEventListener('click', () => {
      this.showMainMenu();
    });

    document.getElementById('btn-retry-level').addEventListener('click', () => {
      this.hideOverlay();
      this.onRestart?.();
    });

    document.getElementById('btn-retry-checkpoint').addEventListener('click', () => {
      this.hideOverlay();
      this.onRecoverCheckpoint?.();
    });

    document.getElementById('btn-gameover-menu').addEventListener('click', () => {
      this.showMainMenu();
    });

    const emitSettings = () => {
      this.settings = {
        soundEnabled: this.soundInput.checked,
        volume: Number(this.volumeInput.value),
        musicVolume: Number(this.musicVolumeInput.value),
        sfxVolume: Number(this.sfxVolumeInput.value),
        difficulty: this.difficultyInput.value,
      };
      this.onSettingsChange?.(this.settings);
    };

    this.soundInput.addEventListener('change', emitSettings);
    this.volumeInput.addEventListener('input', emitSettings);
    this.musicVolumeInput.addEventListener('input', emitSettings);
    this.sfxVolumeInput.addEventListener('input', emitSettings);
    this.difficultyInput.addEventListener('change', emitSettings);
  }

  showPanel(targetPanel) {
    this.overlay.classList.remove('hidden');
    this.hud.classList.add('hidden');
    this.mainMenu.classList.add('hidden');
    this.settingsPanel.classList.add('hidden');
    this.instructionsPanel.classList.add('hidden');
    this.victoryPanel.classList.add('hidden');
    this.gameOverPanel.classList.add('hidden');
    targetPanel.classList.remove('hidden');
  }

  showVictory(stats) {
    const scorePart = stats.score !== undefined ? `  •  Score: ${stats.score} (Best: ${stats.bestScore ?? stats.score})` : '';
    this.victoryStats.textContent = `Chime Syncs: ${stats.syncScore}  •  Elevation Δh: ${stats.deltaH.toFixed(1)} m${scorePart}`;
    this.nextLevelBtn.classList.toggle('hidden', !stats.hasNextLevel);
    this.showPanel(this.victoryPanel);
  }

  showGameOver(stats) {
    this.gameOverStats.textContent = `Stopped on ${stats.levelName}  •  Syncs: ${stats.syncScore}`;
    this.showPanel(this.gameOverPanel);
  }

  showMainMenu() {
    this.showPanel(this.mainMenu);
  }

  hideOverlay() {
    this.overlay.classList.add('hidden');
    this.hud.classList.remove('hidden');
  }
}
