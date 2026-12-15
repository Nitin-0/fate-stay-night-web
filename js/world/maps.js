/**
 * ============================================================================
 * MAPS.JS - Environmental Tiles & Level Layout Generators
 * ============================================================================
 */

import { Rect } from '../physics.js';
import { assets } from '../assets.js';
import { TILE_SIZE } from '../config.js';

export class Obstacle {
  constructor(x, y, width, height, type = 'brick') {
    this.rect = new Rect(x, y, width, height);
    this.type = type;
  }

  draw(ctx, camera) {
    const rx = this.rect.x - (camera ? camera.x : 0);
    const ry = this.rect.y - (camera ? camera.y : 0);
    const img = assets.images[this.type === 'pillar' ? 'pillar' : 'brick'];
    if (!img) return;

    const tileSize = this.type === 'pillar' ? 20 : 10;
    const cols = Math.ceil(this.rect.width / tileSize);
    const rows = Math.ceil(this.rect.height / tileSize);

    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        ctx.drawImage(img, rx + c * tileSize, ry + r * tileSize, tileSize, tileSize);
      }
    }
  }
}

export class HolyGrail {
  constructor(x, y, width, height) {
    this.rect = new Rect(x, y, width, height);
  }

  draw(ctx, camera) {
    const rx = this.rect.x - (camera ? camera.x : 0);
    const ry = this.rect.y - (camera ? camera.y : 0);
    const img = assets.images['holy_grail'];
    if (img) ctx.drawImage(img, rx, ry, this.rect.width, this.rect.height);
  }
}

export function getSimpleMap() {
  const S = TILE_SIZE;
  const walls = [
    new Obstacle(0 * S, 33 * S, 80 * S, 2 * S, 'brick'),
    new Obstacle(0 * S, 0 * S, 80 * S, 2 * S, 'brick'),
    new Obstacle(0 * S, 0 * S, 3 * S, 35 * S, 'brick'),
    new Obstacle(78 * S, 0 * S, 3 * S, 35 * S, 'brick'),
    new Obstacle(20 * S, 28 * S, 10 * S, 1 * S, 'brick')
  ];
  return { obstacles: walls, fakeObstacles: [] };
}

export function getComplexMap() {
  const S = TILE_SIZE;
  const obstacles = [
    // Boundaries
    new Obstacle(0 * S, 32 * S, 80 * S, 3 * S, 'brick'),
    new Obstacle(0 * S, 0 * S, 80 * S, 3 * S, 'brick'),
    new Obstacle(0 * S, 0 * S, 3 * S, 35 * S, 'brick'),
    new Obstacle(77 * S, 0 * S, 3 * S, 35 * S, 'brick'),

    // Part 1
    new Obstacle(3 * S, 27 * S, 2 * S, 1 * S, 'brick'),
    new Obstacle(19 * S, 27 * S, 9 * S, 1 * S, 'brick'),
    new Obstacle(14 * S, 23 * S, 4 * S, 1 * S, 'brick'),
    new Obstacle(3 * S, 19 * S, 10 * S, 1 * S, 'brick'),
    new Obstacle(3 * S, 14 * S, 1 * S, 1 * S, 'brick'),
    new Obstacle(9 * S, 10 * S, 22 * S, 1 * S, 'brick'),

    // Part 2
    new Obstacle(36 * S, 14 * S, 5 * S, 18 * S, 'brick'),
    new Obstacle(41 * S, 14 * S, 5 * S, 1 * S, 'brick'),
    new Obstacle(53 * S, 3 * S, 4 * S, 22 * S, 'brick'),
    new Obstacle(45 * S, 24 * S, 8 * S, 1 * S, 'brick'),

    // Part 3
    new Obstacle(62 * S, 26 * S, 4 * S, 1 * S, 'brick'),
    new Obstacle(71 * S, 21 * S, 6 * S, 1 * S, 'brick'),
    new Obstacle(60 * S, 18 * S, 6 * S, 1 * S, 'brick'),
    new Obstacle(71 * S, 13 * S, 6 * S, 1 * S, 'brick'),
    new Obstacle(57 * S, 10 * S, 9 * S, 1 * S, 'brick')
  ];

  const fakeObstacles = [
    new Obstacle(9 * S, 9 * S, 22 * S, 1 * S, 'pillar'),
    new Obstacle(36 * S, 13 * S, 10 * S, 1 * S, 'pillar')
  ];

  return { obstacles, fakeObstacles };
}
