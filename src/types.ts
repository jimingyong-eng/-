export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  ROUND_END = 'ROUND_END',
  GAME_OVER = 'GAME_OVER',
  VICTORY = 'VICTORY'
}

export interface Point {
  x: number;
  y: number;
}

export interface Entity {
  id: string;
  pos: Point;
}

export interface Rocket extends Entity {
  start: Point;
  target: Point;
  speed: number;
  progress: number; // 0 to 1
}

export interface Interceptor extends Entity {
  start: Point;
  target: Point;
  speed: number;
  progress: number;
  turretIndex: number;
}

export interface Explosion extends Entity {
  radius: number;
  maxRadius: number;
  growing: boolean;
  alpha: number;
}

export interface City extends Entity {
  active: boolean;
}

export interface Turret extends Entity {
  active: boolean;
  missiles: number;
  maxMissiles: number;
}

export interface Language {
  title: string;
  score: string;
  missiles: string;
  start: string;
  gameOver: string;
  victory: string;
  playAgain: string;
  round: string;
  totalScore: string;
  objective: string;
}
