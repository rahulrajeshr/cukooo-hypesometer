import { CONFIG } from './config.js';

export class MenuManager {
  constructor({ onPlay, onPause, onSettingsChange }) {
    this.onPlay = onPlay;
    this.onPause = onPause;
    this.onSettingsChange = onSettingsChange;

    this.settings = { ...CONFIG.DEFAULT_SETTINGS };

    this.overlay = document.getElementById('ui-overlay');
    this.hud = document.getElementById('hud');
    this.mainMenu = document.getElementById('main-menu');
    this.settingsPanel = document.getElementById('settings-panel');
    this.instructionsPanel = document.getElementById('instructions-panel');

    this.soundInput = document.getElementById('setting-sound');
    this.volumeInput = document.getElementById('setting-volume');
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

    document.getElementById('btn-pause').addEventListener('click', () => {
      this.showMainMenu();
      this.onPause?.();
    });

    const emitSettings = () => {
      this.settings = {
        soundEnabled: this.soundInput.checked,
        volume: Number(this.volumeInput.value),
        difficulty: this.difficultyInput.value,
      };
      this.onSettingsChange?.(this.settings);
    };

    this.soundInput.addEventListener('change', emitSettings);
    this.volumeInput.addEventListener('input', emitSettings);
    this.difficultyInput.addEventListener('change', emitSettings);
  }

  showPanel(targetPanel) {
    this.overlay.classList.remove('hidden');
    this.hud.classList.add('hidden');
    this.mainMenu.classList.add('hidden');
    this.settingsPanel.classList.add('hidden');
    this.instructionsPanel.classList.add('hidden');
    targetPanel.classList.remove('hidden');
  }

  showMainMenu() {
    this.showPanel(this.mainMenu);
  }

  hideOverlay() {
    this.overlay.classList.add('hidden');
    this.hud.classList.remove('hidden');
  }
}
