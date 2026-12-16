/**
 * ============================================================================
 * SERVANTS.JS - Character Implementations (Saber, Archer, Caster, Assassin)
 * ============================================================================
 */

import { Player } from './player.js';
import { Rect } from '../physics.js';
import { assets } from '../assets.js';

function buildFrames(imgName, count, width, height, isHorizontal = true) {
  const img = assets.images[imgName];
  const right = [];
  const left = [];
  for (let i = 0; i < count; i++) {
    const sx = isHorizontal ? i * width : 0;
    const sy = isHorizontal ? 0 : i * height;
    right.push({ img, sx, sy, sw: width, sh: height, flip: true });
    left.push({ img, sx, sy, sw: width, sh: height, flip: false });
  }
  return { left, right };
}

export class Saber extends Player {
  constructor(keys, startLocation, direction = 'right') {
    super(keys, startLocation, direction);
    this.name = 'Saber';
    this.health = 4;
    this.maxHealth = 4;
    this.maxSpeed = 5;
    this.agility = 1;
    this.jumpPower = 12.0;

    this.rect = new Rect(startLocation[0], startLocation[1], 38, 54);
    this.attackLeftRect = new Rect(startLocation[0] - 36, startLocation[1], 74, 54);
    this.attackRightRect = new Rect(startLocation[0], startLocation[1], 74, 54);
    this.jumpUpRects = { left: new Rect(startLocation[0], startLocation[1], 38, 58), right: new Rect(startLocation[0], startLocation[1], 38, 58) };
    this.jumpDownRects = { left: new Rect(startLocation[0], startLocation[1], 41, 63), right: new Rect(startLocation[0], startLocation[1], 41, 63) };
    this.hurtRect = new Rect(startLocation[0], startLocation[1], 36, 51);

    this.walkFrames = buildFrames('saber_walk', 6, 38, 54);
    this.attackFrames = buildFrames('saber_slash', 4, 74, 54, false);
    this.jumpUpFrames = buildFrames('saber_jump1', 1, 38, 58);
    this.jumpDownFrames = buildFrames('saber_jump2', 1, 41, 63);
    this.hurtFrames = buildFrames('saber_hurt', 1, 36, 51);
    this.faceImage = assets.images['saber_face'];
    this.attackSound = 'woosh';
    this.adjustImages();
  }
}

export class Archer extends Player {
  constructor(keys, startLocation, direction = 'right') {
    super(keys, startLocation, direction);
    this.name = 'Archer';
    this.health = 3;
    this.maxHealth = 3;
    this.maxSpeed = 6;
    this.agility = 1;
    this.jumpPower = 12.0;

    this.rect = new Rect(startLocation[0], startLocation[1], 33, 60);
    this.attackLeftRect = new Rect(startLocation[0] - 28, startLocation[1] - 10, 90, 70);
    this.attackRightRect = new Rect(startLocation[0] - 30, startLocation[1] - 10, 90, 70);
    this.jumpUpRects = { left: new Rect(startLocation[0], startLocation[1], 52, 59), right: new Rect(startLocation[0], startLocation[1], 52, 59) };
    this.jumpDownRects = { left: new Rect(startLocation[0], startLocation[1], 52, 59), right: new Rect(startLocation[0], startLocation[1], 52, 59) };
    this.hurtRect = new Rect(startLocation[0], startLocation[1], 45, 60);

    this.walkFrames = buildFrames('archer_walk', 6, 33, 60);
    this.attackFrames = buildFrames('archer_slash', 4, 90, 70, false);
    this.jumpUpFrames = buildFrames('archer_jump1', 1, 52, 59);
    this.jumpDownFrames = buildFrames('archer_jump2', 1, 52, 59);
    this.hurtFrames = buildFrames('archer_hurt', 1, 45, 60);
    this.faceImage = assets.images['archer_face'];
    this.attackSound = 'woosh';
    this.adjustImages();
  }
}

export class Caster extends Player {
  constructor(keys, startLocation, direction = 'right') {
    super(keys, startLocation, direction);
    this.name = 'Caster';
    this.health = 10;
    this.maxHealth = 10;
    this.maxSpeed = 5;
    this.agility = 1;
    this.jumpPower = 13.0;

    this.rect = new Rect(startLocation[0], startLocation[1], 32, 62);
    this.attackLeftRect = new Rect(startLocation[0] - 30, startLocation[1], 95, 61);
    this.attackRightRect = new Rect(startLocation[0] - 30, startLocation[1], 95, 61);
    this.jumpUpRects = { left: new Rect(startLocation[0], startLocation[1], 62, 65), right: new Rect(startLocation[0], startLocation[1], 62, 65) };
    this.jumpDownRects = { left: new Rect(startLocation[0], startLocation[1], 62, 65), right: new Rect(startLocation[0], startLocation[1], 62, 65) };
    this.hurtRect = new Rect(startLocation[0], startLocation[1], 40, 59);

    this.walkFrames = buildFrames('caster_walk', 6, 32, 62);
    this.attackFrames = buildFrames('caster_attack', 4, 95, 61, false);
    this.jumpUpFrames = buildFrames('caster_jump1', 1, 62, 65);
    this.jumpDownFrames = buildFrames('caster_jump2', 1, 62, 65);
    this.hurtFrames = buildFrames('caster_hurt', 1, 40, 59);
    this.faceImage = assets.images['caster_face'];
    this.attackSound = 'beam';
    this.adjustImages();
  }
}

export class Assassin extends Player {
  constructor(keys, startLocation, direction = 'right') {
    super(keys, startLocation, direction);
    this.name = 'Assassin';
    this.health = 2;
    this.maxHealth = 2;
    this.maxSpeed = 7;
    this.agility = 2;
    this.jumpPower = 14.0;

    this.rect = new Rect(startLocation[0], startLocation[1], 45, 64);
    this.attackLeftRect = new Rect(startLocation[0] - 30, startLocation[1], 66, 62);
    this.attackRightRect = new Rect(startLocation[0] - 30, startLocation[1], 66, 62);
    this.jumpUpRects = { left: new Rect(startLocation[0], startLocation[1], 45, 63), right: new Rect(startLocation[0], startLocation[1], 45, 63) };
    this.jumpDownRects = { left: new Rect(startLocation[0], startLocation[1], 45, 63), right: new Rect(startLocation[0], startLocation[1], 45, 63) };
    this.hurtRect = new Rect(startLocation[0], startLocation[1], 46, 60);

    this.walkFrames = buildFrames('assassin_walk', 3, 45, 64);
    this.attackFrames = buildFrames('assassin_attack', 4, 66, 62, false);
    this.jumpUpFrames = buildFrames('assassin_jump1', 1, 45, 63);
    this.jumpDownFrames = buildFrames('assassin_jump2', 1, 45, 63);
    this.hurtFrames = buildFrames('assassin_hurt', 1, 46, 60);
    this.faceImage = assets.images['assassin_face'];
    this.attackSound = 'woosh';
    this.adjustImages();
  }
}
