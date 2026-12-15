/**
 * ============================================================================
 * CHARACTER_SELECT.JS - Menus for 1P and 2P Character Selection
 * ============================================================================
 */

import { SCREEN_WIDTH, SCREEN_HEIGHT, State } from '../config.js';
import { assets } from '../assets.js';

export class SinglePlayerMenuScene {
  constructor(game) {
    this.game = game;
    this.characters = ['Saber', 'Archer', 'Caster'];
    this.selectedChar = 0;
    this.menuIndex = 0; // 0: Play, 1: Character, 2: Back
  }

  onEnter() {
    this.menuIndex = 0;
  }

  handleInput(key) {
    if (key === 'ArrowUp') {
      if (this.menuIndex > 0) {
        this.menuIndex--;
        assets.playSound('menu_switch');
      }
    } else if (key === 'ArrowDown') {
      if (this.menuIndex < 2) {
        this.menuIndex++;
        assets.playSound('menu_switch');
      }
    } else if (key === 'ArrowRight' && this.menuIndex === 1) {
      if (this.selectedChar < 2) {
        this.selectedChar++;
        assets.playSound('menu_switch');
      }
    } else if (key === 'ArrowLeft' && this.menuIndex === 1) {
      if (this.selectedChar > 0) {
        this.selectedChar--;
        assets.playSound('menu_switch');
      }
    } else if (key === 'Enter') {
      if (this.menuIndex === 0) {
        assets.playSound('menu_select');
        this.game.startSinglePlayer(this.selectedChar);
      } else if (this.menuIndex === 2) {
        assets.playSound('menu_switch');
        this.game.switchScene(State.MAIN_MENU);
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

    const items = [
      'Play',
      `Character: ${this.characters[this.selectedChar]}`,
      'Back'
    ];
    ctx.font = '24px OutlinePixelSolid, monospace, sans-serif';
    items.forEach((item, idx) => {
      ctx.fillStyle = this.menuIndex === idx ? '#c800c8' : '#c8c8c8';
      ctx.fillText(item, SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2 + 30 + idx * 35);
    });
  }
}

export class TwoPlayerMenuScene {
  constructor(game) {
    this.game = game;
    this.characters = ['Saber', 'Archer', 'Caster', 'Assassin'];
    this.p1Char = 0;
    this.p2Char = 1;
    this.menuIndex = 0; // 0: Play, 1: P1, 2: P2, 3: Back
  }

  onEnter() {
    this.menuIndex = 0;
  }

  handleInput(key) {
    if (key === 'ArrowUp') {
      if (this.menuIndex > 0) {
        this.menuIndex--;
        assets.playSound('menu_switch');
      }
    } else if (key === 'ArrowDown') {
      if (this.menuIndex < 3) {
        this.menuIndex++;
        assets.playSound('menu_switch');
      }
    } else if (key === 'ArrowRight') {
      if (this.menuIndex === 1 && this.p1Char < 3) {
        this.p1Char++;
        assets.playSound('menu_switch');
      } else if (this.menuIndex === 2 && this.p2Char < 3) {
        this.p2Char++;
        assets.playSound('menu_switch');
      }
    } else if (key === 'ArrowLeft') {
      if (this.menuIndex === 1 && this.p1Char > 0) {
        this.p1Char--;
        assets.playSound('menu_switch');
      } else if (this.menuIndex === 2 && this.p2Char > 0) {
        this.p2Char--;
        assets.playSound('menu_switch');
      }
    } else if (key === 'Enter') {
      if (this.menuIndex === 0) {
        assets.playSound('menu_select');
        this.game.startTwoPlayer(this.p1Char, this.p2Char);
      } else if (this.menuIndex === 3) {
        assets.playSound('menu_switch');
        this.game.switchScene(State.MAIN_MENU);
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

    const items = [
      'Play',
      `Player 1: ${this.characters[this.p1Char]}`,
      `Player 2: ${this.characters[this.p2Char]}`,
      'Back'
    ];
    ctx.font = '24px OutlinePixelSolid, monospace, sans-serif';
    items.forEach((item, idx) => {
      ctx.fillStyle = this.menuIndex === idx ? '#c800c8' : '#c8c8c8';
      ctx.fillText(item, SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2 + 30 + idx * 35);
    });
  }
}
