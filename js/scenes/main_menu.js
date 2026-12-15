/**
 * ============================================================================
 * MAIN_MENU.JS - Title Screen & Navigation
 * ============================================================================
 */

import { SCREEN_WIDTH, SCREEN_HEIGHT, State } from '../config.js';
import { assets } from '../assets.js';

export class MainMenuScene {
  constructor(game) {
    this.game = game;
    this.options = ['Single Player', 'Two Player', 'Sound: On', 'Exit'];
    this.selected = 0;
  }

  onEnter() {
    assets.playMusic('bgm_menu');
    this.options[2] = `Sound FX: ${assets.sfxEnabled ? 'On' : 'Off'}`;
  }

  handleInput(key) {
    if (key === 'ArrowUp') {
      if (this.selected > 0) {
        this.selected--;
        assets.playSound('menu_switch');
      }
    } else if (key === 'ArrowDown') {
      if (this.selected < this.options.length - 1) {
        this.selected++;
        assets.playSound('menu_switch');
      }
    } else if (key === 'Enter') {
      assets.playSound('menu_select');
      if (this.selected === 0) {
        this.game.switchScene(State.SINGLE_PLAYER_MENU);
      } else if (this.selected === 1) {
        this.game.switchScene(State.TWO_PLAYER_MENU);
      } else if (this.selected === 2) {
        assets.toggleMute();
        this.options[2] = `Sound FX: ${assets.sfxEnabled ? 'On' : 'Off'}`;
      }
    }
  }

  draw(ctx) {
    ctx.drawImage(assets.images['night'], 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    ctx.drawImage(assets.images['excalibur'], 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9696fa';
    ctx.font = '48px OutlinePixel, monospace, sans-serif';
    ctx.fillText('Fate/Stay Night Game', SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2 - 30);

    ctx.font = '24px OutlinePixelSolid, monospace, sans-serif';
    this.options.forEach((opt, idx) => {
      ctx.fillStyle = this.selected === idx ? '#c800c8' : '#c8c8c8';
      ctx.fillText(opt, SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2 + 30 + idx * 35);
    });
  }
}
