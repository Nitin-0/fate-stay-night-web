/**
 * ============================================================================
 * MAIN_MENU.JS - Title Screen & Navigation
 * ============================================================================
 */

import { State } from '../config.js';
import { assets } from '../assets.js';
import { drawMenuScreen } from '../ui/hud.js';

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
    drawMenuScreen(ctx, assets, this.options, this.selected);
  }
}
