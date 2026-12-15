/**
 * ============================================================================
 * PHYSICS.JS - 2D Rectangles & Kinematic Euler Physics Model
 * ============================================================================
 */

export class Rect {
  constructor(x = 0, y = 0, width = 0, height = 0) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  get right() { return this.x + this.width; }
  set right(val) { this.x = val - this.width; }

  get bottom() { return this.y + this.height; }
  set bottom(val) { this.y = val - this.height; }

  get centerx() { return this.x + this.width / 2; }
  set centerx(val) { this.x = val - this.width / 2; }

  get centery() { return this.y + this.height / 2; }
  set centery(val) { this.y = val - this.height / 2; }

  clone() {
    return new Rect(this.x, this.y, this.width, this.height);
  }

  colliderect(other) {
    return (
      this.x < other.x + other.width &&
      this.x + this.width > other.x &&
      this.y < other.y + other.height &&
      this.y + this.height > other.y
    );
  }

  clamp(bound) {
    if (this.x < bound.x) this.x = bound.x;
    if (this.right > bound.right) this.x = bound.right - this.width;
    if (this.y < bound.y) this.y = bound.y;
    if (this.bottom > bound.bottom) this.y = bound.bottom - this.height;
  }
}

export class Physics {
  constructor() {
    this.x_vel = 0;
    this.y_vel = 0;
    this.old_y_vel = 0;
    this.grav = 0.5;
    this.airResistance = 0.5;
    this.fall = true;
    this.old_fall = true;
  }

  physicsUpdate() {
    if (this.fall) {
      this.old_y_vel = this.y_vel;
      this.y_vel += this.grav;
    } else {
      this.old_y_vel = this.y_vel;
      this.y_vel = 0;
    }

    if (Math.abs(this.x_vel) < this.airResistance) {
      this.x_vel = 0;
    } else {
      this.x_vel -= Math.sign(this.x_vel) * this.airResistance;
    }
  }
}
