export interface Piece {
  type: string;
  shape: number[][];
  color: number;
  x: number;
  y: number;
}

export interface CustomShape {
  name: string;
  shape: number[][];
  color: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number;
  life: number;
  size: number;
}

export interface LineClearAnimation {
  row: number;
  alpha: number;
  scale: number;
  duration: number;
  startTime: number;
}

export interface SoundEffects {
  move: () => void;
  rotate: () => void;
  drop: () => void;
  lineClear: () => void;
  gameOver: () => void;
  levelUp: () => void;
}

export type GameState = 'menu' | 'playing' | 'paused' | 'gameover';

export interface StandardPieces {
  [key: string]: {
    shape: number[][];
    color: number;
  };
}

export interface GameConfig {
  BOARD_WIDTH: number;
  BOARD_HEIGHT: number;
  CELL_SIZE: number;
  EDITOR_CELL_SIZE: number;
}

export interface GameStats {
  score: number;
  level: number;
  lines: number;
  dropTime: number;
}
