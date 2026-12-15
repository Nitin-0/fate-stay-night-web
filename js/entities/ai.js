/**
 * ============================================================================
 * AI.JS - Enemy Patrol Heuristic & Automatic Engagement Controller
 * ============================================================================
 */

import { assets } from '../assets.js';

export class AIController {
  constructor(servant, obstacles, player) {
    this.servant = servant;
    this.obstacles = obstacles;
    this.player = player;
    this.lastAttackTime = 0;
    this.patrolSpeed = 2.5; // Smooth, balanced patrol speed
  }

  canMove(dir) {
    const offset = dir === 'left' ? -5 : 5;
    const testRect = this.servant.rect.clone();
    testRect.x += offset;

    // Wall collision probe
    for (const ob of this.obstacles) {
      if (testRect.colliderect(ob.rect)) {
        return false;
      }
    }

    // Ground edge probe
    const groundProbe = this.servant.rect.clone();
    groundProbe.x += dir === 'left' ? -15 : 15;
    groundProbe.y += 1;
    let groundFound = false;
    for (const ob of this.obstacles) {
      if (groundProbe.colliderect(ob.rect)) {
        groundFound = true;
        break;
      }
    }
    return groundFound;
  }

  update() {
    // Attack if touching player with a reasonable cooldown
    if (this.servant.rect.colliderect(this.player.rect)) {
      const now = performance.now();
      if (now - this.lastAttackTime > 900) {
        if (!this.servant.attacking && !this.servant.hurt) {
          this.servant.attacking = true;
          this.lastAttackTime = now;
          assets.playSound(this.servant.attackSound);
          const attackBox = this.servant.direction === 'left' ? this.servant.attackLeftRect : this.servant.attackRightRect;
          this.player.receiveAttack(this.servant.direction, attackBox);
        }
      }
    }

    // Patrol logic
    if (this.canMove(this.servant.direction)) {
      if (this.servant.direction === 'left') {
        this.servant.x_vel = -this.patrolSpeed;
      } else {
        this.servant.x_vel = this.patrolSpeed;
      }
    } else {
      // Invert patrol direction
      this.servant.direction = this.servant.direction === 'left' ? 'right' : 'left';
      this.servant.x_vel = 0;
    }
    this.servant.update(this.obstacles);
  }
}
