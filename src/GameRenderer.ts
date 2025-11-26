import * as PIXI from 'pixi.js';
import { GameConfig, Piece, LineClearAnimation } from './types';
import { ParticleSystem } from './ParticleSystem';

export class GameRenderer {
  private app: PIXI.Application;
  private gameBoard: PIXI.Container;
  private nextPieceBoard: PIXI.Container;
  private config: GameConfig;
  private particleSystem: ParticleSystem;
  private lineClearAnimations: LineClearAnimation[] = [];

  constructor(
    app: PIXI.Application,
    _nextPieceApp: PIXI.Application,
    gameBoard: PIXI.Container,
    nextPieceBoard: PIXI.Container,
    config: GameConfig
  ) {
    this.app = app;
    this.gameBoard = gameBoard;
    this.nextPieceBoard = nextPieceBoard;
    this.config = config;
    this.particleSystem = new ParticleSystem();
    this.drawGrid();
  }

  private drawGrid(): void {
    const graphics = new PIXI.Graphics();
    graphics.lineStyle(1, 0x333333, 0.3);

    for (let x = 0; x <= this.config.BOARD_WIDTH; x++) {
      graphics.moveTo(x * this.config.CELL_SIZE, 0);
      graphics.lineTo(x * this.config.CELL_SIZE, this.config.BOARD_HEIGHT * this.config.CELL_SIZE);
    }

    for (let y = 0; y <= this.config.BOARD_HEIGHT; y++) {
      graphics.moveTo(0, y * this.config.CELL_SIZE);
      graphics.lineTo(this.config.BOARD_WIDTH * this.config.CELL_SIZE, y * this.config.CELL_SIZE);
    }

    this.app.stage.addChild(graphics);
  }

  public drawBoard(
    board: number[][],
    currentPiece: Piece | null,
    ghostPieceEnabled: boolean
  ): void {
    this.gameBoard.removeChildren();

    if (ghostPieceEnabled && currentPiece) {
      this.drawGhostPiece(currentPiece, board);
    }

    for (let row = 0; row < this.config.BOARD_HEIGHT; row++) {
      for (let col = 0; col < this.config.BOARD_WIDTH; col++) {
        if (board[row][col]) {
          this.drawCell(col, row, board[row][col], this.gameBoard);
        }
      }
    }

    if (currentPiece) {
      for (let row = 0; row < currentPiece.shape.length; row++) {
        for (let col = 0; col < currentPiece.shape[row].length; col++) {
          if (currentPiece.shape[row][col]) {
            const x = currentPiece.x + col;
            const y = currentPiece.y + row;
            if (y >= 0) {
              this.drawCell(x, y, currentPiece.color, this.gameBoard);
            }
          }
        }
      }
    }

    this.particleSystem.updateAndDraw(this.gameBoard);

    this.updateLineClearAnimations();
  }

  private drawGhostPiece(piece: Piece, board: number[][]): void {
    let ghostY = piece.y;
    while (!this.checkCollision(piece, piece.x, ghostY + 1, board)) {
      ghostY++;
    }

    for (let row = 0; row < piece.shape.length; row++) {
      for (let col = 0; col < piece.shape[row].length; col++) {
        if (piece.shape[row][col]) {
          const x = piece.x + col;
          const y = ghostY + row;
          if (y >= 0 && y < this.config.BOARD_HEIGHT) {
            this.drawGhostCell(x, y, piece.color);
          }
        }
      }
    }
  }

  private checkCollision(piece: Piece, x: number, y: number, board: number[][]): boolean {
    for (let row = 0; row < piece.shape.length; row++) {
      for (let col = 0; col < piece.shape[row].length; col++) {
        if (piece.shape[row][col]) {
          const newX = x + col;
          const newY = y + row;

          if (
            newX < 0 ||
            newX >= this.config.BOARD_WIDTH ||
            newY >= this.config.BOARD_HEIGHT ||
            (newY >= 0 && board[newY][newX])
          ) {
            return true;
          }
        }
      }
    }
    return false;
  }

  private drawGhostCell(x: number, y: number, color: number): void {
    const graphics = new PIXI.Graphics();
    graphics.beginFill(color, 0.3);
    graphics.drawRect(
      x * this.config.CELL_SIZE + 1,
      y * this.config.CELL_SIZE + 1,
      this.config.CELL_SIZE - 2,
      this.config.CELL_SIZE - 2
    );
    graphics.endFill();

    graphics.lineStyle(1, color, 0.5);
    graphics.drawRect(
      x * this.config.CELL_SIZE + 1,
      y * this.config.CELL_SIZE + 1,
      this.config.CELL_SIZE - 2,
      this.config.CELL_SIZE - 2
    );

    this.gameBoard.addChild(graphics);
  }

  private drawCell(x: number, y: number, color: number, container: PIXI.Container): void {
    const graphics = new PIXI.Graphics();
    graphics.beginFill(color);
    graphics.drawRect(
      x * this.config.CELL_SIZE + 1,
      y * this.config.CELL_SIZE + 1,
      this.config.CELL_SIZE - 2,
      this.config.CELL_SIZE - 2
    );
    graphics.endFill();

    graphics.lineStyle(1, 0x000000, 0.5);
    graphics.drawRect(
      x * this.config.CELL_SIZE + 1,
      y * this.config.CELL_SIZE + 1,
      this.config.CELL_SIZE - 2,
      this.config.CELL_SIZE - 2
    );

    container.addChild(graphics);
  }

  public drawNextPiece(nextPiece: Piece | null): void {
    if (!this.nextPieceBoard || !nextPiece) return;

    this.nextPieceBoard.removeChildren();

    const offsetX = (4 - nextPiece.shape[0].length) / 2;
    const offsetY = (4 - nextPiece.shape.length) / 2;

    for (let row = 0; row < nextPiece.shape.length; row++) {
      for (let col = 0; col < nextPiece.shape[row].length; col++) {
        if (nextPiece.shape[row][col]) {
          const graphics = new PIXI.Graphics();
          graphics.beginFill(nextPiece.color);
          graphics.drawRect(
            (offsetX + col) * this.config.CELL_SIZE + 1,
            (offsetY + row) * this.config.CELL_SIZE + 1,
            this.config.CELL_SIZE - 2,
            this.config.CELL_SIZE - 2
          );
          graphics.endFill();

          graphics.lineStyle(1, 0x000000, 0.5);
          graphics.drawRect(
            (offsetX + col) * this.config.CELL_SIZE + 1,
            (offsetY + row) * this.config.CELL_SIZE + 1,
            this.config.CELL_SIZE - 2,
            this.config.CELL_SIZE - 2
          );

          this.nextPieceBoard.addChild(graphics);
        }
      }
    }
  }

  public createLineParticles(row: number, board: number[][]): void {
    for (let col = 0; col < this.config.BOARD_WIDTH; col++) {
      if (board[row] && board[row][col]) {
        for (let i = 0; i < 3; i++) {
          this.particleSystem.createParticle(
            col * this.config.CELL_SIZE + this.config.CELL_SIZE / 2,
            row * this.config.CELL_SIZE + this.config.CELL_SIZE / 2,
            board[row][col]
          );
        }
      }
    }
  }

  public createLineClearAnimation(row: number): void {
    const animation: LineClearAnimation = {
      row: row,
      alpha: 1,
      scale: 1,
      duration: 500,
      startTime: Date.now(),
    };
    this.lineClearAnimations.push(animation);
  }

  private updateLineClearAnimations(): void {
    for (let i = this.lineClearAnimations.length - 1; i >= 0; i--) {
      const animation = this.lineClearAnimations[i];
      const elapsed = Date.now() - animation.startTime;
      const progress = elapsed / animation.duration;

      if (progress >= 1) {
        this.lineClearAnimations.splice(i, 1);
        continue;
      }

      const graphics = new PIXI.Graphics();
      graphics.beginFill(0xffffff, 1 - progress);
      graphics.drawRect(
        0,
        animation.row * this.config.CELL_SIZE,
        this.config.BOARD_WIDTH * this.config.CELL_SIZE,
        this.config.CELL_SIZE
      );
      graphics.endFill();

      this.gameBoard.addChild(graphics);
    }
  }

  public clear(): void {
    this.gameBoard.removeChildren();
    this.nextPieceBoard.removeChildren();
    this.lineClearAnimations = [];
    this.particleSystem.clear();
  }
}
