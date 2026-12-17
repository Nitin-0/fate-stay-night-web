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
    requestAnimationFrame(this.loop.bind(this));
  }

  switchScene(stateId) {
    this.currentScene = this.scenes[stateId];
    if (this.currentScene && this.currentScene.onEnter) {
      this.currentScene.onEnter();
    }
  }

  startSinglePlayer(charIndex) {
    this.currentScene = new SinglePlayerGameScene(this, charIndex);
    this.currentScene.onEnter();
  }

  startTwoPlayer(p1Index, p2Index) {
    this.currentScene = new TwoPlayerGameScene(this, p1Index, p2Index);
    this.currentScene.onEnter();
  }

  gameOver(win, character) {
    this.currentScene = new GameOverScene(this, win, character);
    this.currentScene.onEnter();
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      // Prevent browser scroll on arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (this.currentScene.handleKeyDown) {
        this.currentScene.handleKeyDown(e.key);
      } else if (this.currentScene.handleInput) {
        this.currentScene.handleInput(e.key);
      }
    });

    window.addEventListener('keyup', (e) => {
      if (this.currentScene.handleKeyUp) {
        this.currentScene.handleKeyUp(e.key);
      }
    });

    // Start overlay / Audio Unlock (music stays off by default)
    const startBtn = document.getElementById('startBtn');
    const overlay = document.getElementById('startOverlay');
    if (startBtn && overlay) {
      startBtn.addEventListener('click', () => {
        assets.unlockAudio();
        overlay.classList.add('hidden');
        startBtn.blur();
      });
    }

    // Persistent Music & SFX toggle buttons
    const musicBtn = document.getElementById('musicToggleBtn');
    const sfxBtn = document.getElementById('sfxToggleBtn');

    const syncAudioButtons = () => {
      if (musicBtn) {
        musicBtn.textContent = `Music: ${assets.musicEnabled ? 'ON' : 'OFF'}`;
        musicBtn.setAttribute('aria-pressed', String(assets.musicEnabled));
        musicBtn.classList.toggle('active', assets.musicEnabled);
      }
      if (sfxBtn) {
        sfxBtn.textContent = `Sound FX: ${assets.sfxEnabled ? 'ON' : 'OFF'}`;
        sfxBtn.setAttribute('aria-pressed', String(assets.sfxEnabled));
        sfxBtn.classList.toggle('active', assets.sfxEnabled);
      }
      if (this.scenes[State.MAIN_MENU]) {
        this.scenes[State.MAIN_MENU].options[2] = `Sound FX: ${assets.sfxEnabled ? 'On' : 'Off'}`;
      }
    };

    assets.onAudioStateChange = syncAudioButtons;
    syncAudioButtons();

    if (musicBtn) {
      musicBtn.addEventListener('click', () => {
        assets.toggleMusic();
        musicBtn.blur();
      });
    }

    if (sfxBtn) {
      sfxBtn.addEventListener('click', () => {
        assets.toggleMute();
        sfxBtn.blur();
      });
    }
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
