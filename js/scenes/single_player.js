/**
 * ============================================================================
 * SINGLE_PLAYER.JS - Single Player Scrolling Platformer Scene
 * ============================================================================
 */

import { SCREEN_WIDTH, SCREEN_HEIGHT, LEVEL_WIDTH, LEVEL_HEIGHT, State } from '../config.js';
import { Rect } from '../physics.js';
import { assets } from '../assets.js';
import { getComplexMap, HolyGrail } from '../world/maps.js';
import { Saber, Archer, Caster, Assassin } from '../entities/servants.js';
import { AIController } from '../entities/ai.js';
import { drawPlayerHUD } from '../ui/hud.js';
import { HitEffectManager } from '../ui/effects.js';
import { drawCastleParallax } from '../world/background.js';

export class SinglePlayerGameScene {
  constructor(game, charIndex) {
    this.game = game;
    this.camera = new Rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    const mapData = getComplexMap();
    this.obstacles = mapData.obstacles;
    this.fakeObstacles = mapData.fakeObstacles;
    this.holyGrail = new HolyGrail(1160, 166, 30, 32);

    const pKeys = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
    const classes = [Saber, Archer, Caster];
    this.player = new classes[charIndex](pKeys, [120, 570], 'right');
    this.effects = new HitEffectManager();

    const npcCoords = [
      [520, 575], [170, 315], [800, 200], [395, 135],
      [255, 135], [1255, 455], [1238, 295], [1458, 195]
    ];
    this.npcs = npcCoords.map(pos => {
      const servant = new Assassin({ up: 'w', down: 's', left: 'a', right: 'd' }, pos, 'left');
      return new AIController(servant, this.obstacles, this.player, this.effects);
    });
  }

  onEnter() {
    assets.playMusic('bgm_battle');
  }

  handleKeyDown(key) {
    if (key === 'Escape') {
      this.game.switchScene(State.MAIN_MENU);
      return;
    }
    if (key === this.player.DOWN_KEY && !this.player.attacking && !this.player.hurt) {
      const attackBox = this.player.direction === 'left' ? this.player.attackLeftRect : this.player.attackRightRect;
      this.npcs.forEach(npc => {
        if (npc.servant.receiveAttack(this.player.direction, attackBox)) {
          this.effects.spawnHit(npc.servant.rect, this.player.direction, this.player.name);
        }
      });
    }
    this.player.handleKeyDown(key, this.obstacles);
  }

  handleKeyUp(key) {
    this.player.handleKeyUp(key);
  }

  update() {
    // Holy Grail victory condition
    if (this.player.rect.colliderect(this.holyGrail.rect)) {
      this.game.gameOver(true, this.player);
      return;
    }

    // Player defeat
    if (this.player.health <= 0) {
      this.game.gameOver(false, this.player);
      return;
    }

    // Filter dead enemies
    this.npcs = this.npcs.filter(npc => npc.servant.health > 0);

    // Updates
    this.player.update(this.obstacles);
    this.npcs.forEach(npc => npc.update());
    this.effects.update();

    // Center camera on player & clamp to level boundaries
    this.camera.centerx = this.player.rect.centerx;
    this.camera.centery = this.player.rect.centery;
    this.camera.clamp(new Rect(0, 0, LEVEL_WIDTH, LEVEL_HEIGHT));
  }

  draw(ctx) {
    // ctx.fillStyle = '#646464';
    // ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    drawCastleParallax(ctx, this.camera);

    // Draw game world
    this.obstacles.forEach(ob => ob.draw(ctx, this.camera));
    this.npcs.forEach(npc => npc.draw(ctx, this.camera));
    this.player.draw(ctx, this.camera);
    this.fakeObstacles.forEach(ob => ob.draw(ctx, this.camera));
    this.holyGrail.draw(ctx, this.camera);
    this.effects.draw(ctx, this.camera);

    // Ornate Player HUD (Fixed on screen)
    drawPlayerHUD(ctx, this.player, { align: 'left', barColor: '#e63946' });
  }
}
