/**
 * ============================================================================
 * CONFIG.JS - Global Constants, Dimensions & Enums
 * ============================================================================
 */

export const SCREEN_WIDTH = 900;
export const SCREEN_HEIGHT = 700;
export const LEVEL_WIDTH = 1600;
export const LEVEL_HEIGHT = 700;
export const TILE_SIZE = 20;

export const State = {
  MAIN_MENU: 0,
  SINGLE_PLAYER_MENU: 1,
  SINGLE_PLAYER_GAME: 2,
  SINGLE_PLAYER_GAME_OVER: 3,
  TWO_PLAYER_MENU: 4,
  TWO_PLAYER_GAME: 5,
  TWO_PLAYER_GAME_OVER: 6
};

export const Selection = {
  SABER: 0,
  ARCHER: 1,
  CASTER: 2,
  ASSASSIN: 3,
  NAME: {
    0: 'Saber',
    1: 'Archer',
    2: 'Caster',
    3: 'Assassin'
  }
};
