/**
 * ============================================================================
 * GAME_OVER.JS - Victory / Defeat Screen with Animated Sprite
 * ============================================================================
 */

import { SCREEN_WIDTH, SCREEN_HEIGHT, State } from '../config.js';
import { assets } from '../assets.js';

export class GameOverScene {
  constructor(game, win, winner) {
    this.game = game;
    this.win = win;
    this.winner = winner;
    this.selected = 0; // 0: Main Menu, 1: Exit
    this.frameId = 0;
    this.animateTimer = 0;
  }

  onEnter() {
    assets.stopMusic();
  }

  handleInput(key) {
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      this.selected = this.selected === 0 ? 1 : 0;
      assets.playSound('menu_switch');
    } else if (key === 'Enter') {
      assets.playSound('menu_select');
      this.game.switchScene(State.MAIN_MENU);
    }
  }

  draw(ctx) {
    const bgName = this.win ? 'blue' : 'ubw';
    ctx.drawImage(assets.images[bgName], 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = this.win ? '#faf000' : '#fa0000';
    ctx.font = '52px OutlinePixel, monospace, sans-serif';
    ctx.fillText(this.win ? 'You Win!' : 'You Lose...', SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2 - 120);

    // Animated Winner Sprite
    const now = performance.now();
    if (now - this.animateTimer > 140) {
      this.frameId = (this.frameId + 1) % this.winner.walkFrames.left.length;
      this.animateTimer = now;
    }
    const frame = this.winner.walkFrames.left[this.frameId];
    if (frame) {
      const sw = this.winner.rect.width * 2;
      const sh = this.winner.rect.height * 2;
      ctx.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, SCREEN_WIDTH / 2 - sw / 2, SCREEN_HEIGHT / 2 - 40, sw, sh);
    }

    const items = ['Main Menu', 'Exit'];
    ctx.font = '24px OutlinePixelSolid, monospace, sans-serif';
    items.forEach((item, idx) => {
      ctx.fillStyle = this.selected === idx ? '#faf000' : '#c8c8c8';
      ctx.fillText(item, SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2 + 100 + idx * 35);
    });
  }
}
