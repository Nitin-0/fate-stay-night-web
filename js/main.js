/**
 * ============================================================================
 * MAIN.JS - Web Application Entry Point
 * ============================================================================
 */

import { FateGame } from './engine.js';

window.addEventListener('DOMContentLoaded', () => {
  const game = new FateGame();
  game.init();
});
