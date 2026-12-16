/**
 * ============================================================================
 * PLAYER.JS - Core Character Entity (Movement, Jumping, Attacking, Animation)
 * ============================================================================
 */

import { Rect, Physics } from '../physics.js';
import { assets } from '../assets.js';

let hitFlashCanvas = null;
function getHitFlashCanvas(width, height) {
  if (!hitFlashCanvas) {
    hitFlashCanvas = document.createElement('canvas');
  }
  if (hitFlashCanvas.width !== width) hitFlashCanvas.width = width;
  if (hitFlashCanvas.height !== height) hitFlashCanvas.height = height;
  return hitFlashCanvas;
}

export class Player extends Physics {
  constructor(keys, startLocation, direction = 'right') {
    super();
    this.name = 'Servant';
    this.level = 1;
    this.health = 5;
    this.maxHealth = 5;
    this.jumpPower = 12.0;
    this.maxSpeed = 3;
    this.agility = 1;

    // Key mapping
    this.UP_KEY = keys.up;
    this.DOWN_KEY = keys.down;
    this.LEFT_KEY = keys.left;
    this.RIGHT_KEY = keys.right;

    this.direction = direction; // 'left' or 'right'
    this.old_direction = null;
    this.directionStack = [];

    // Bounding Boxes
    this.rect = new Rect(startLocation[0], startLocation[1], 38, 54);
    this.attackLeftRect = new Rect(startLocation[0], startLocation[1], 74, 54);
    this.attackRightRect = new Rect(startLocation[0], startLocation[1], 74, 54);
    this.jumpUpRects = { left: this.rect.clone(), right: this.rect.clone() };
    this.jumpDownRects = { left: this.rect.clone(), right: this.rect.clone() };
    this.hurtRect = this.rect.clone();

    // Combat State
    this.attacking = false;
    this.old_attacking = false;
    this.attackCounter = 0;
    this.hurt = false;
    this.hurtCounter = 0;
    this.hitFlashTimer = 0;

    // Animation Timing
    this.frameId = 0;
    this.animateTimer = 0;
    this.animateFps = 10.0;
    this.currentFrames = [];
    this.redraw = true;

    // Frame Buffers
    this.walkFrames = { left: [], right: [] };
    this.attackFrames = { left: [], right: [] };
    this.jumpUpFrames = { left: [], right: [] };
    this.jumpDownFrames = { left: [], right: [] };
    this.hurtFrames = { left: [], right: [] };
    this.faceImage = null;
    this.attackSound = 'woosh';
  }

  receiveAttack(attackerDir, attackRect) {
    if (this.rect.colliderect(attackRect)) {
      this.health -= 1;
      this.hurt = true;
      this.hurtCounter = 20;
      this.hitFlashTimer = 10;
      this.x_vel = attackerDir === 'right' ? 10 : -10;
      assets.playSound('hit');
      return true;
    }
    return false;
  }

  checkFalling(obstacles) {
    this.rect.y += 1;
    let collideBelow = false;
    for (const ob of obstacles) {
      if (this.rect.colliderect(ob.rect)) {
        collideBelow = true;
        break;
      }
    }
    this.rect.y -= 1;

    if (collideBelow) {
      this.y_vel = Math.min(this.y_vel, 0);
      if (this.y_vel === 0) {
        if (this.fall) assets.playSound('thud');
        this.fall = false;
      }
    } else {
      this.fall = true;
    }
  }

  checkCollisions(velocity, dirId, obstacles) {
    this.moveRects(dirId, velocity);
    let collided = true;
    while (collided) {
      collided = false;
      for (const ob of obstacles) {
        if (this.rect.colliderect(ob.rect)) {
          collided = true;
          if (velocity < 0) {
            this.moveRects(dirId, 1);
            if (dirId === 1) this.y_vel = 0;
          } else {
            this.moveRects(dirId, -1);
          }
          break;
        }
      }
    }
  }

  moveRects(dirId, displacement) {
    const axis = dirId === 0 ? 'x' : 'y';
    this.rect[axis] += displacement;
    this.attackLeftRect[axis] += displacement;
    this.attackRightRect[axis] += displacement;
    this.jumpUpRects.left[axis] += displacement;
    this.jumpUpRects.right[axis] += displacement;
    this.jumpDownRects.left[axis] += displacement;
    this.jumpDownRects.right[axis] += displacement;
    this.hurtRect[axis] += displacement;
  }

  getPosition(obstacles) {
    this.checkFalling(obstacles);
    this.physicsUpdate();
    if (this.y_vel !== 0) this.checkCollisions(this.y_vel, 1, obstacles);
    if (this.x_vel !== 0) this.checkCollisions(this.x_vel, 0, obstacles);
  }

  handleKeyDown(key, obstacles) {
    if (key === this.LEFT_KEY || key === this.RIGHT_KEY) {
      const dir = key === this.LEFT_KEY ? 'left' : 'right';
      const idx = this.directionStack.indexOf(dir);
      if (idx !== -1) this.directionStack.splice(idx, 1);
      this.directionStack.push(dir);
      this.direction = dir;
    } else if (key === this.DOWN_KEY) {
      if (!this.attacking) {
        this.attacking = true;
        assets.playSound(this.attackSound);
      }
    } else if (key === this.UP_KEY) {
      if (!this.fall && !this.attacking) {
        this.y_vel = -this.jumpPower;
        this.fall = true;
      }
    }
  }

  handleKeyUp(key) {
    if (key === this.LEFT_KEY || key === this.RIGHT_KEY) {
      const dir = key === this.LEFT_KEY ? 'left' : 'right';
      const idx = this.directionStack.indexOf(dir);
      if (idx !== -1) this.directionStack.splice(idx, 1);
      if (this.directionStack.length > 0) {
        this.direction = this.directionStack[this.directionStack.length - 1];
      }
    } else if (key === this.UP_KEY) {
      if (this.fall && this.y_vel < -3.0) {
        this.y_vel = -3.0; // Variable jump damping
      }
    }
  }

  update(obstacles) {
    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer--;
    }
    this.adjustImages();
    if (!this.hurt && this.directionStack.length > 0) {
      if (this.direction === 'left') {
        this.x_vel -= this.agility;
      } else if (this.direction === 'right') {
        this.x_vel += this.agility;
      }
      if (Math.abs(this.x_vel) > this.maxSpeed) {
        this.x_vel -= Math.sign(this.x_vel) * this.agility;
      }
    }
    this.getPosition(obstacles);
  }

  adjustImages() {
    if (!this.old_direction) {
      this.currentFrames = this.walkFrames[this.direction];
      this.old_direction = this.direction;
      this.redraw = true;
    }

    if (this.hurt) {
      this.hurtCounter--;
      if (this.hurtCounter < 1) {
        this.hurt = false;
        this.currentFrames = this.walkFrames[this.direction];
      } else {
        this.currentFrames = this.hurtFrames[this.direction];
      }
      this.redraw = true;
    } else if (this.attacking !== this.old_attacking) {
      this.old_attacking = this.attacking;
      this.redraw = true;
      this.frameId = -1;
      if (this.attacking) {
        this.currentFrames = this.attackFrames[this.direction];
      } else if (this.fall) {
        this.currentFrames = this.y_vel > 0 ? this.jumpDownFrames[this.direction] : this.jumpUpFrames[this.direction];
      } else {
        this.currentFrames = this.walkFrames[this.direction];
      }
    } else if (this.fall !== this.old_fall) {
      if (!this.attacking) {
        this.old_fall = this.fall;
        this.redraw = true;
        this.frameId = -1;
        if (this.fall) {
          this.currentFrames = this.y_vel > 0 ? this.jumpDownFrames[this.direction] : this.jumpUpFrames[this.direction];
        } else {
          this.currentFrames = this.walkFrames[this.direction];
        }
        this.attacking = false;
        this.old_attacking = false;
        this.attackCounter = 0;
      }
    } else if (this.direction !== this.old_direction) {
      this.old_direction = this.direction;
      this.redraw = true;
      this.frameId = -1;
      if (this.attacking) {
        this.currentFrames = this.attackFrames[this.direction];
      } else if (this.fall) {
        this.currentFrames = this.y_vel > 0 ? this.jumpDownFrames[this.direction] : this.jumpUpFrames[this.direction];
      } else {
        this.currentFrames = this.walkFrames[this.direction];
      }
    } else if (this.fall && !this.attacking && this.old_y_vel <= 0 && this.y_vel > 0) {
      this.redraw = true;
      this.frameId = -1;
      this.currentFrames = this.jumpDownFrames[this.direction];
    }

    const now = performance.now();
    if (this.redraw || now - this.animateTimer > 1000 / this.animateFps) {
      if (this.directionStack.length > 0 || this.attacking || this.fall || this.hurt) {
        this.frameId = (this.frameId + 1) % (this.currentFrames.length || 1);
      }
      if (this.attacking) {
        this.attackCounter++;
        if (this.attackCounter >= this.attackFrames[this.direction].length) {
          this.attacking = false;
          this.attackCounter = 0;
        }
      }
      this.animateTimer = now;
      this.redraw = false;
    }
  }

  draw(ctx, camera) {
    if (!this.currentFrames || this.currentFrames.length === 0) return;
    const safeIndex = Math.max(0, Math.min(this.frameId, this.currentFrames.length - 1));
    const frame = this.currentFrames[safeIndex];
    if (!frame) return;

    let targetRect = this.rect;
    if (this.hurt) {
      targetRect = this.hurtRect;
    } else if (this.old_attacking) {
      targetRect = this.direction === 'left' ? this.attackLeftRect : this.attackRightRect;
    } else if (this.old_fall) {
      targetRect = this.y_vel > 0 ? this.jumpDownRects[this.direction] : this.jumpUpRects[this.direction];
    }

    const rx = targetRect.x - (camera ? camera.x : 0);
    const ry = targetRect.y - (camera ? camera.y : 0);
    const isFlashingWhite = this.hitFlashTimer > 0 && Math.floor(this.hitFlashTimer / 2) % 2 === 1;

    ctx.save();
    if (isFlashingWhite) {
      const scratch = getHitFlashCanvas(targetRect.width, targetRect.height);
      const sctx = scratch.getContext('2d');
      sctx.clearRect(0, 0, targetRect.width, targetRect.height);
      sctx.save();
      sctx.globalCompositeOperation = 'source-over';
      if (frame.flip) {
        sctx.translate(targetRect.width, 0);
        sctx.scale(-1, 1);
      }
      sctx.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, 0, 0, targetRect.width, targetRect.height);
      sctx.restore();

      sctx.globalCompositeOperation = 'source-atop';
      sctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      sctx.fillRect(0, 0, targetRect.width, targetRect.height);
      sctx.globalCompositeOperation = 'source-over';

      ctx.drawImage(scratch, rx, ry);
    } else if (frame.flip) {
      ctx.translate(rx + targetRect.width, ry);
      ctx.scale(-1, 1);
      ctx.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, 0, 0, targetRect.width, targetRect.height);
    } else {
      ctx.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, rx, ry, targetRect.width, targetRect.height);
    }
    ctx.restore();
  }
}
