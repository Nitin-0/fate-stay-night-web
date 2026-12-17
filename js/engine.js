/**
 * ============================================================================
 * ENGINE.JS - Game Loop Orchestrator & Event Dispatcher
 * ============================================================================
 */

import { SCREEN_WIDTH, SCREEN_HEIGHT, State } from './config.js';
import { assets } from './assets.js';
import { MainMenuScene } from './scenes/main_menu.js?v=2';
import { SinglePlayerMenuScene, TwoPlayerMenuScene } from './scenes/character_select.js?v=2';
import { SinglePlayerGameScene } from './scenes/single_player.js';
import { TwoPlayerGameScene } from './scenes/two_player.js';
import { GameOverScene } from './scenes/game_over.js';

export class FateGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.appShell = document.getElementById('appShell');
    this.ctx.imageSmoothingEnabled = false;

    this.scenes = {
      [State.MAIN_MENU]: new MainMenuScene(this),
      [State.SINGLE_PLAYER_MENU]: new SinglePlayerMenuScene(this),
      [State.TWO_PLAYER_MENU]: new TwoPlayerMenuScene(this)
    };

    this.fps = 60;
    this.step = 1000 / this.fps; // 16.666 ms per fixed update
    this.lastTime = 0;
    this.accumulator = 0;

    this.currentScene = this.scenes[State.MAIN_MENU];
    this.bindEvents();
  }

  async init() {
    await assets.loadAll();
    this.currentScene.onEnter();
    this.syncMenuUI();
    requestAnimationFrame(this.loop.bind(this));
  }

  switchScene(stateId) {
    this.currentScene = this.scenes[stateId];
    if (this.currentScene && this.currentScene.onEnter) {
      this.currentScene.onEnter();
    }
    this.syncMenuUI();
  }

  syncMenuUI() {
    const visible = this.currentScene === this.scenes[State.MAIN_MENU];
    this.appShell?.classList.toggle('game-active', !visible);
    window.dispatchEvent(new CustomEvent('fate:menustate', {
      detail: { visible }
    }));
    window.dispatchEvent(new CustomEvent('fate:audiostate', {
      detail: { music: assets.musicEnabled, sfx: assets.sfxEnabled }
    }));
  }

  startSinglePlayer(charIndex) {
    this.currentScene = new SinglePlayerGameScene(this, charIndex);
    this.currentScene.onEnter();
    this.syncMenuUI();
  }

  startTwoPlayer(p1Index, p2Index) {
    this.currentScene = new TwoPlayerGameScene(this, p1Index, p2Index);
    this.currentScene.onEnter();
    this.syncMenuUI();
  }

  gameOver(win, character) {
    this.currentScene = new GameOverScene(this, win, character);
    this.currentScene.onEnter();
    this.syncMenuUI();
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      // The HTML menu owns keyboard navigation while it is visible.
      if (this.currentScene === this.scenes[State.MAIN_MENU]) return;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (this.currentScene?.handleKeyDown) {
        this.currentScene.handleKeyDown(e.key);
      } else if (this.currentScene?.handleInput) {
        this.currentScene.handleInput(e.key);
      }
    });

    window.addEventListener('keyup', (e) => {
      if (this.currentScene === this.scenes[State.MAIN_MENU]) return;
      if (this.currentScene?.handleKeyUp) {
        this.currentScene.handleKeyUp(e.key);
      }
    });

    // Bridge the new HTML menu to the existing scene manager.
    window.addEventListener('fate:mode', (event) => {
      const mode = event.detail?.mode;
      if (mode === 'story') {
        assets.unlockAudio();
        this.switchScene(State.SINGLE_PLAYER_MENU);
      } else if (mode === 'versus') {
        assets.unlockAudio();
        this.switchScene(State.TWO_PLAYER_MENU);
      }
    });

    // Backward-compatible event for any future menu control using fate:start.
    window.addEventListener('fate:start', () => {
      assets.unlockAudio();
      this.switchScene(State.SINGLE_PLAYER_MENU);
    });

    window.addEventListener('fate:audiochange', (event) => {
      const { type, enabled } = event.detail || {};

      if (type === 'music' && Boolean(enabled) !== assets.musicEnabled) {
        assets.toggleMusic();
      } else if (type === 'sfx' && Boolean(enabled) !== assets.sfxEnabled) {
        assets.toggleMute();
      }

      window.dispatchEvent(new CustomEvent('fate:audiostate', {
        detail: { music: assets.musicEnabled, sfx: assets.sfxEnabled }
      }));
    });

    assets.onAudioStateChange = () => {
      window.dispatchEvent(new CustomEvent('fate:audiostate', {
        detail: { music: assets.musicEnabled, sfx: assets.sfxEnabled }
      }));
    };
  }

  loop(currentTime) {
    if (!this.lastTime) {
      this.lastTime = currentTime;
    }
    let delta = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // Prevent spiral of death if browser tab was suspended or blurred
    if (delta > 200) delta = 200;
    this.accumulator += delta;

    // Fixed 60 FPS physics & game updates
    while (this.accumulator >= this.step) {
      if (this.currentScene.update) {
        this.currentScene.update();
      }
      this.accumulator -= this.step;
    }

    this.ctx.clearRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    if (this.currentScene.draw) {
      this.currentScene.draw(this.ctx);
    }
    requestAnimationFrame(this.loop.bind(this));
  }
}
