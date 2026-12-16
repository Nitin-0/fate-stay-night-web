/**
 * ============================================================================
 * TWO_PLAYER.JS - Local 1v1 Arena Combat Scene
 * ============================================================================
 */

import { SCREEN_WIDTH, SCREEN_HEIGHT, State } from '../config.js';
import { assets } from '../assets.js';
import { getSimpleMap } from '../world/maps.js';
import { Saber, Archer, Caster, Assassin } from '../entities/servants.js';
import { drawPlayerHUD } from '../ui/hud.js';
import { HitEffectManager } from '../ui/effects.js';

export class TwoPlayerGameScene {
  constructor(game, p1Index, p2Index) {
    this.game = game;
    const mapData = getSimpleMap();
    this.obstacles = mapData.obstacles;
    this.fakeObstacles = mapData.fakeObstacles;

    const classes = [Saber, Archer, Caster, Assassin];
    const p1Keys = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
    const p2Keys = { up: 'w', down: 's', left: 'a', right: 'd' };

    this.p1 = new classes[p1Index](p1Keys, [800, 200], 'left');
    this.p2 = new classes[p2Index](p2Keys, [200, 200], 'right');
    this.effects = new HitEffectManager();
  }

  onEnter() {
    assets.playMusic('bgm_battle');
  }

  handleKeyDown(key) {
    if (key === 'Escape') {
      this.game.switchScene(State.MAIN_MENU);
      return;
    }

    // Attacks
    if (key === this.p1.DOWN_KEY && !this.p1.attacking && !this.p1.hurt) {
      const p1Box = this.p1.direction === 'left' ? this.p1.attackLeftRect : this.p1.attackRightRect;
      if (this.p2.receiveAttack(this.p1.direction, p1Box)) {
        this.effects.spawnHit(this.p2.rect, this.p1.direction, this.p1.name);
      }
    }
    if (key === this.p2.DOWN_KEY && !this.p2.attacking && !this.p2.hurt) {
      const p2Box = this.p2.direction === 'left' ? this.p2.attackLeftRect : this.p2.attackRightRect;
      if (this.p1.receiveAttack(this.p2.direction, p2Box)) {
        this.effects.spawnHit(this.p1.rect, this.p2.direction, this.p2.name);
      }
    }

    this.p1.handleKeyDown(key, this.obstacles);
    this.p2.handleKeyDown(key, this.obstacles);
  }

  handleKeyUp(key) {
    this.p1.handleKeyUp(key);
    this.p2.handleKeyUp(key);
  }

  update() {
    if (this.p1.health <= 0) {
      this.game.gameOver(true, this.p2);
      return;
    }
    if (this.p2.health <= 0) {
      this.game.gameOver(true, this.p1);
      return;
    }

    this.p1.update(this.obstacles);
    this.p2.update(this.obstacles);
    this.effects.update();
  }

  draw(ctx) {
    ctx.fillStyle = '#646464';
    ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

    this.obstacles.forEach(ob => ob.draw(ctx, null));
    this.p1.draw(ctx, null);
    this.p2.draw(ctx, null);
    this.effects.draw(ctx, null);

    // Ornate Player HUDs
    drawPlayerHUD(ctx, this.p1, { align: 'right', barColor: '#3d79f2' });
    drawPlayerHUD(ctx, this.p2, { align: 'left', barColor: '#e63946' });

    /*
    // HUD P1 (Right)
    if (this.p1.faceImage) {
      ctx.drawImage(this.p1.faceImage, SCREEN_WIDTH - 180, 0, 180, 200);
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = '#c8c8c8';
    ctx.font = '24px OutlinePixelSolid, monospace, sans-serif';
    ctx.fillText(this.p1.name, SCREEN_WIDTH - 10, 30);
    ctx.fillStyle = '#222';
    ctx.fillRect(SCREEN_WIDTH - 130, 42, 120, 14);
    ctx.fillStyle = '#3d79f2';
    ctx.fillRect(SCREEN_WIDTH - 128, 44, 116 * Math.max(0, this.p1.health / this.p1.maxHealth), 10);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(SCREEN_WIDTH - 130, 42, 120, 14);

    // HUD P2 (Left)
    if (this.p2.faceImage) {
      ctx.save();
      ctx.translate(180, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(this.p2.faceImage, 0, 0, 180, 200);
      ctx.restore();
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#c8c8c8';
    ctx.fillText(this.p2.name, 10, 30);
    ctx.fillStyle = '#222';
    ctx.fillRect(10, 42, 120, 14);
    ctx.fillStyle = '#ff3c3c';
    ctx.fillRect(12, 44, 116 * Math.max(0, this.p2.health / this.p2.maxHealth), 10);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(10, 42, 120, 14);
    */
  }
}
