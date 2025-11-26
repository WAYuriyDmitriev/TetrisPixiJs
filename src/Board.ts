import { GameConfig } from './types';
import { Piece } from './Piece';

export class Board {
  private config: GameConfig;
  private grid: number[][] = [];

  constructor(config: GameConfig) {
    this.config = config;
    this.initializeBoard();
  }

  private initializeBoard(): void {
    this.grid = Array(this.config.BOARD_HEIGHT)
      .fill(null)
      .map(() => Array(this.config.BOARD_WIDTH).fill(0));
  }

  public reset(): void {
    this.initializeBoard();
  }

  public getGrid(): number[][] {
    return this.grid.map(row => [...row]);
  }

  public checkCollision(piece: Piece, dx: number = 0, dy: number = 0): boolean {
    const newX = piece.x + dx;
    const newY = piece.y + dy;

    for (let row = 0; row < piece.shape.length; row++) {
      for (let col = 0; col < piece.shape[row].length; col++) {
        if (piece.shape[row][col]) {
          const boardX = newX + col;
          const boardY = newY + row;

          if (
            boardX < 0 ||
            boardX >= this.config.BOARD_WIDTH ||
            boardY >= this.config.BOARD_HEIGHT ||
            (boardY >= 0 && this.grid[boardY][boardX])
          ) {
            return true;
          }
        }
      }
    }
    return false;
  }

  public lockPiece(piece: Piece): void {
    for (let row = 0; row < piece.shape.length; row++) {
      for (let col = 0; col < piece.shape[row].length; col++) {
        if (piece.shape[row][col]) {
          const y = piece.y + row;
          const x = piece.x + col;

          if (y >= 0) {
            this.grid[y][x] = piece.color;
          }
        }
      }
    }
  }

  public clearLines(): number {
    let linesCleared = 0;

    for (let row = this.config.BOARD_HEIGHT - 1; row >= 0; row--) {
      if (this.grid[row].every(cell => cell !== 0)) {
        this.grid.splice(row, 1);
        this.grid.unshift(Array(this.config.BOARD_WIDTH).fill(0));
        linesCleared++;
        row++;
      }
    }

    return linesCleared;
  }

  public getFullLines(): number[] {
    const fullLines: number[] = [];

    for (let row = this.config.BOARD_HEIGHT - 1; row >= 0; row--) {
      if (this.grid[row].every(cell => cell !== 0)) {
        fullLines.push(row);
      }
    }

    return fullLines;
  }

  public isValidPosition(piece: Piece): boolean {
    return !this.checkCollision(piece);
  }

  public getGhostPiecePosition(piece: Piece): number {
    let ghostY = piece.y;
    while (!this.checkCollision(piece, 0, ghostY - piece.y + 1)) {
      ghostY++;
    }
    return ghostY;
  }
}
