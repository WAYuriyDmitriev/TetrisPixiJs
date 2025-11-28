import * as PIXI from 'pixi.js';
import { CustomShape, GameState, StandardPieces, GameConfig, GameStats } from './types';
import { Piece } from './Piece';
import { Board } from './Board';
import { GameRenderer } from './GameRenderer';
import { SoundManager } from './SoundManager';
import { ShapeEditor } from './ShapeEditor';

class TetrisGame {
  private app: PIXI.Application | null = null;
  private nextPieceApp: PIXI.Application | null = null;
  private editorApp: PIXI.Application | null = null;
  private gameBoard: PIXI.Container | null = null;
  private nextPieceBoard: PIXI.Container | null = null;
  private editorBoard: PIXI.Container | null = null;

  private board: Board | null = null;
  private renderer: GameRenderer | null = null;
  private soundManager: SoundManager | null = null;
  private shapeEditor: ShapeEditor | null = null;

  private readonly config: GameConfig = {
    BOARD_WIDTH: 10,
    BOARD_HEIGHT: 20,
    CELL_SIZE: 30,
    EDITOR_CELL_SIZE: 20,
  };

  private gameState: GameState = 'menu';
  private stats: GameStats = {
    score: 0,
    level: 1,
    lines: 0,
    dropTime: 1000,
  };
  private lastDropTime = 0;

  private currentPiece: Piece | null = null;
  private nextPiece: Piece | null = null;
  private customShapes: CustomShape[] = [];

  private readonly standardPieces: StandardPieces = {
    Line: {
      shape: [[1, 1, 1, 1]],
      color: 0x00ffff,
    },
    Square: {
      shape: [
        [1, 1],
        [1, 1],
      ],
      color: 0xffff00,
    },
    TShape: {
      shape: [
        [0, 1, 0],
        [1, 1, 1],
      ],
      color: 0xff00ff,
    },
    Skew: {
      shape: [
        [0, 1, 1],
        [1, 1, 0],
      ],
      color: 0x00ff00,
    },
    ZShape: {
      shape: [
        [1, 1, 0],
        [0, 1, 1],
      ],
      color: 0xff0000,
    },
    JShape: {
      shape: [
        [1, 0, 0],
        [1, 1, 1],
      ],
      color: 0x0000ff,
    },
    LShape: {
      shape: [
        [0, 0, 1],
        [1, 1, 1],
      ],
      color: 0xffa500,
    },
  };

  private ghostPieceEnabled = true;

  constructor() {
    this.init();
  }

  private init(): void {
    this.setupPixiJS();
    this.setupEventListeners();
    this.loadCustomShapes();
    this.initializeGameEntities();
    this.createMenu();
  }

  private setupPixiJS(): void {
    this.app = new PIXI.Application({
      width: this.config.BOARD_WIDTH * this.config.CELL_SIZE,
      height: this.config.BOARD_HEIGHT * this.config.CELL_SIZE,
      backgroundColor: 0x1a1a2e,
      antialias: true,
    });

    const gameCanvas = document.getElementById('gameCanvas') as HTMLDivElement;
    if (gameCanvas) {
      gameCanvas.appendChild(this.app.view as HTMLCanvasElement);
    }

    this.nextPieceApp = new PIXI.Application({
      width: 4 * this.config.CELL_SIZE,
      height: 4 * this.config.CELL_SIZE,
      backgroundColor: 0x1a1a2e,
      antialias: true,
    });

    const nextPieceCanvas = document.getElementById('nextPieceCanvas') as HTMLDivElement;
    if (nextPieceCanvas) {
      nextPieceCanvas.appendChild(this.nextPieceApp.view as HTMLCanvasElement);
    }

    this.editorApp = new PIXI.Application({
      width: 4 * this.config.EDITOR_CELL_SIZE,
      height: 4 * this.config.EDITOR_CELL_SIZE,
      backgroundColor: 0x1a1a2e,
      antialias: true,
    });

    const editorCanvas = document.getElementById('editorCanvas') as HTMLDivElement;
    if (editorCanvas) {
      editorCanvas.appendChild(this.editorApp.view as HTMLCanvasElement);
    }

    this.gameBoard = new PIXI.Container();
    this.nextPieceBoard = new PIXI.Container();
    this.editorBoard = new PIXI.Container();

    if (this.app) this.app.stage.addChild(this.gameBoard);
    if (this.nextPieceApp) this.nextPieceApp.stage.addChild(this.nextPieceBoard);
    if (this.editorApp) this.editorApp.stage.addChild(this.editorBoard);
  }

  private initializeGameEntities(): void {
    if (
      !this.app ||
      !this.nextPieceApp ||
      !this.editorApp ||
      !this.gameBoard ||
      !this.nextPieceBoard ||
      !this.editorBoard
    ) {
      return;
    }

    this.board = new Board(this.config);
    this.renderer = new GameRenderer(
      this.app,
      this.nextPieceApp,
      this.gameBoard,
      this.nextPieceBoard,
      this.config
    );
    this.soundManager = new SoundManager();
    this.shapeEditor = new ShapeEditor(this.editorApp, this.editorBoard, this.config);

    this.shapeEditor.setShapeSavedCallback((shape: CustomShape) => {
      this.standardPieces[shape.name] = {
        shape: shape.shape,
        color: shape.color,
      };
    });

    this.shapeEditor.setShapesUpdatedCallback(() => {
      this.updateShapesList();
    });
  }

  private setupEventListeners(): void {
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');
    const customShapesBtn = document.getElementById('customShapesBtn');
    const soundBtn = document.getElementById('soundBtn');

    if (startBtn) {
      startBtn.addEventListener('click', () => {
        this.startGame();
      });
    }
    if (pauseBtn) pauseBtn.addEventListener('click', () => this.togglePause());
    if (resetBtn) resetBtn.addEventListener('click', () => this.resetGame());
    if (customShapesBtn) customShapesBtn.addEventListener('click', () => this.toggleShapeEditor());
    if (soundBtn) soundBtn.addEventListener('click', () => this.toggleSoundButton());

    const newShapeBtn = document.getElementById('newShapeBtn');
    const saveShapeBtn = document.getElementById('saveShapeBtn');
    const clearEditorBtn = document.getElementById('clearEditorBtn');

    if (newShapeBtn) newShapeBtn.addEventListener('click', () => this.newShape());
    if (saveShapeBtn) saveShapeBtn.addEventListener('click', () => this.saveShape());
    if (clearEditorBtn) clearEditorBtn.addEventListener('click', () => this.clearEditor());

    document.addEventListener('keydown', e => this.handleKeyPress(e));
    this.setupTouchControls();

    if (this.app) {
      this.app.ticker.add(() => this.gameLoop());
    }
  }

  private handleKeyPress(e: KeyboardEvent): void {
    if (this.gameState !== 'playing' || !this.board || !this.currentPiece) return;

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        this.movePiece(-1, 0);
        break;
      case 'ArrowRight':
        e.preventDefault();
        this.movePiece(1, 0);
        break;
      case 'ArrowDown':
        e.preventDefault();
        this.movePiece(0, 1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        this.rotatePiece();
        break;
      case ' ':
        e.preventDefault();
        this.hardDrop();
        break;
      case 'p':
      case 'P':
        e.preventDefault();
        this.togglePause();
        break;
    }
  }

  private touchStartX = 0;
  private touchStartY = 0;
  private touchEndX = 0;
  private touchEndY = 0;
  private readonly minSwipeDistance = 30;

  private setupTouchControls(): void {
    const gameCanvas = document.getElementById('gameCanvas');
    if (!gameCanvas) return;

    gameCanvas.addEventListener('touchstart', (e: TouchEvent) => {
      e.preventDefault();
      this.touchStartX = e.touches[0].clientX;
      this.touchStartY = e.touches[0].clientY;
    }, { passive: false });

    gameCanvas.addEventListener('touchmove', (e: TouchEvent) => {
      e.preventDefault();
    }, { passive: false });

    gameCanvas.addEventListener('touchend', (e: TouchEvent) => {
      e.preventDefault();
      this.touchEndX = e.changedTouches[0].clientX;
      this.touchEndY = e.changedTouches[0].clientY;
      this.handleSwipe();
    }, { passive: false });
  }

  private handleSwipe(): void {
    if (this.gameState !== 'playing' || !this.board || !this.currentPiece) return;

    const deltaX = this.touchEndX - this.touchStartX;
    const deltaY = this.touchEndY - this.touchStartY;
    const absDeltaX = Math.abs(deltaX);
    const absDeltaY = Math.abs(deltaY);

    // Check if swipe is long enough
    if (absDeltaX < this.minSwipeDistance && absDeltaY < this.minSwipeDistance) {
      // Tap detected - rotate piece
      this.rotatePiece();
      return;
    }

    // Determine swipe direction
    if (absDeltaX > absDeltaY) {
      // Horizontal swipe
      if (deltaX > 0) {
        // Swipe right
        this.movePiece(1, 0);
      } else {
        // Swipe left
        this.movePiece(-1, 0);
      }
    } else {
      // Vertical swipe
      if (deltaY > 0) {
        // Swipe down
        if (absDeltaY > this.minSwipeDistance * 3) {
          // Long swipe down - hard drop
          this.hardDrop();
        } else {
          // Short swipe down - soft drop
          this.movePiece(0, 1);
        }
      }
      // Swipe up is ignored (or could be used for hold/swap feature)
    }
  }

  public startGame(): void {
    this.gameState = 'playing';
    this.stats = {
      score: 0,
      level: 1,
      lines: 0,
      dropTime: 1000,
    };

    if (this.board) {
      this.board.reset();
    }

    if (this.renderer) {
      this.renderer.clear();
    }

    const pauseBtn = document.getElementById('pauseBtn');
    if (pauseBtn) pauseBtn.textContent = 'Pause';

    this.spawnPiece();
    this.updateUI();

    if (this.soundManager) {
      this.soundManager.resumeAudioContext();
    }

    if (this.renderer && this.board && this.currentPiece) {
      this.renderer.drawBoard(this.board.getGrid(), this.currentPiece, this.ghostPieceEnabled);
    }
  }

  public togglePause(): void {
    const pauseBtn = document.getElementById('pauseBtn');
    if (this.gameState === 'playing') {
      this.gameState = 'paused';
      if (pauseBtn) pauseBtn.textContent = 'Resume';
    } else if (this.gameState === 'paused') {
      this.gameState = 'playing';
      if (pauseBtn) pauseBtn.textContent = 'Pause';
    }
  }

  public resetGame(): void {
    this.gameState = 'menu';
    this.stats = {
      score: 0,
      level: 1,
      lines: 0,
      dropTime: 1000,
    };

    if (this.board) {
      this.board.reset();
    }

    if (this.renderer) {
      this.renderer.clear();
    }

    const pauseBtn = document.getElementById('pauseBtn');
    if (pauseBtn) pauseBtn.textContent = 'Pause';

    this.updateUI();
  }

  private spawnPiece(): void {
    if (!this.board) {
      return;
    }

    if (this.nextPiece) {
      this.currentPiece = this.nextPiece;
    } else {
      this.currentPiece = Piece.createRandomPiece(this.standardPieces, this.config.BOARD_WIDTH);
    }

    this.nextPiece = Piece.createRandomPiece(this.standardPieces, this.config.BOARD_WIDTH);

    if (this.renderer) {
      this.renderer.drawNextPiece(this.nextPiece);
    }

    if (this.currentPiece && this.board.checkCollision(this.currentPiece)) {
      this.gameOver();
    }
  }

  private movePiece(dx: number, dy: number): boolean {
    if (!this.currentPiece || !this.board) return false;

    if (!this.board.checkCollision(this.currentPiece, dx, dy)) {
      this.currentPiece.x += dx;
      this.currentPiece.y += dy;
      if (dx !== 0 && this.soundManager) {
        this.soundManager.playSound('move');
      }
      return true;
    }

    return false;
  }

  private rotatePiece(): void {
    if (!this.currentPiece || !this.board) return;

    const rotated = this.currentPiece.rotate();

    const tempPiece = this.currentPiece.clone();
    tempPiece.shape = rotated;

    if (!this.board.checkCollision(tempPiece)) {
      this.currentPiece.shape = rotated;
      if (this.soundManager) {
        this.soundManager.playSound('rotate');
      }
    }
  }

  private hardDrop(): void {
    while (this.movePiece(0, 1)) {
      this.stats.score += 2;
    }

    if (this.soundManager) {
      this.soundManager.playSound('drop');
    }

    this.lockPiece();
  }

  private lockPiece(): void {
    if (!this.currentPiece || !this.board) return;

    this.board.lockPiece(this.currentPiece);
    this.clearLines();
    this.spawnPiece();
  }

  private clearLines(): void {
    if (!this.board || !this.renderer) return;

    const fullLines = this.board.getFullLines();

    if (fullLines.length > 0) {
      fullLines.forEach(row => {
        if (this.renderer) {
          this.renderer.createLineClearAnimation(row);
          this.renderer.createLineParticles(row, this.board!.getGrid());
        }
      });

      const linesCleared = this.board.clearLines();

      if (linesCleared > 0) {
        this.stats.lines += linesCleared;
        this.stats.score += this.calculateScore(linesCleared);
        this.stats.level = Math.floor(this.stats.lines / 10) + 1;
        this.stats.dropTime = Math.max(100, 1000 - (this.stats.level - 1) * 100);
        this.updateUI();

        if (this.soundManager) {
          this.soundManager.playSound('lineClear');
        }
      }
    }
  }

  private calculateScore(lines: number): number {
    const baseScores = [0, 100, 300, 500, 800];
    return baseScores[lines] * this.stats.level;
  }

  private gameLoop(): void {
    if (this.gameState !== 'playing' || !this.board || !this.renderer) {
      return;
    }

    const currentTime = Date.now();

    if (currentTime - this.lastDropTime > this.stats.dropTime) {
      if (!this.movePiece(0, 1)) {
        this.lockPiece();
      }
      this.lastDropTime = currentTime;
    }

    this.renderer.drawBoard(this.board.getGrid(), this.currentPiece, this.ghostPieceEnabled);
  }

  private updateUI(): void {
    const scoreElement = document.getElementById('score');
    const levelElement = document.getElementById('level');
    const linesElement = document.getElementById('lines');

    if (scoreElement) scoreElement.textContent = this.stats.score.toString();
    if (levelElement) levelElement.textContent = this.stats.level.toString();
    if (linesElement) linesElement.textContent = this.stats.lines.toString();
  }

  private gameOver(): void {
    this.gameState = 'gameover';
    if (this.soundManager) {
      this.soundManager.playSound('gameOver');
    }
    this.showGameOverScreen();
  }

  private showGameOverScreen(): void {
    const overlay = document.createElement('div');
    overlay.className = 'game-over-overlay';
    overlay.innerHTML = `
      <div class="game-over-content">
        <h2>Игра окончена!</h2>
        <p>Финальный счет: ${this.stats.score}</p>
        <p>Уровень: ${this.stats.level}</p>
        <p>Линии: ${this.stats.lines}</p>
        <button onclick="tetrisGame.resetGame(); this.parentElement.parentElement.remove();">Играть снова</button>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  private createMenu(): void {}

  public toggleShapeEditor(): void {
    const editor = document.getElementById('shapeEditor') as HTMLElement;
    if (editor) {
      if (editor.style.display === 'none') {
        editor.style.display = 'block';
        this.clearEditor();
      } else {
        editor.style.display = 'none';
      }
    }
  }

  public newShape(): void {
    if (this.shapeEditor) {
      this.shapeEditor.newShape();
    }
  }

  public clearEditor(): void {
    if (this.shapeEditor) {
      this.shapeEditor.clearEditor();
    }
  }

  public saveShape(): void {
    if (this.shapeEditor) {
      this.shapeEditor.saveShape();
    }
  }

  public useCustomShape(index: number): void {
    if (this.shapeEditor) {
      const shape = this.shapeEditor.useCustomShape(index);
      this.standardPieces[shape.name] = {
        shape: shape.shape,
        color: shape.color,
      };
    }
  }

  public deleteCustomShape(index: number): void {
    if (this.shapeEditor) {
      const shape = this.shapeEditor.getCustomShapes()[index];
      this.shapeEditor.deleteCustomShape(index);
      delete this.standardPieces[shape.name];
    }
  }

  public removeShapeFromGame(index: number): void {
    if (this.shapeEditor) {
      const shape = this.shapeEditor.getCustomShapes()[index];
      this.shapeEditor.removeShapeFromGame(index);
      delete this.standardPieces[shape.name];
    }
  }

  private updateShapesList(): void {
    if (this.shapeEditor) {
      this.customShapes = this.shapeEditor.getCustomShapes();
    }
  }

  private loadCustomShapes(): void {
    const saved = localStorage.getItem('tetrisCustomShapes');
    if (saved) {
      this.customShapes = JSON.parse(saved);
      this.customShapes.forEach(shape => {
        this.standardPieces[shape.name] = {
          shape: shape.shape,
          color: shape.color,
        };
      });
    }
  }

  public toggleSound(): boolean {
    if (this.soundManager) {
      return this.soundManager.toggleSound();
    }
    return false;
  }

  public toggleSoundButton(): void {
    const isEnabled = this.toggleSound();
    const soundBtn = document.getElementById('soundBtn');
    if (soundBtn) {
      soundBtn.textContent = isEnabled ? '🔊 Sound On' : '🔇 Sound Off';
    }
    if (isEnabled && this.soundManager) {
      this.soundManager.playSound('move');
    }
  }
}

let tetrisGame: TetrisGame | null = null;

const initializeGame = () => {
  if (tetrisGame) return;

  tetrisGame = new TetrisGame();
  (window as unknown as { tetrisGame: TetrisGame }).tetrisGame = tetrisGame;
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeGame);
} else {
  initializeGame();
}

window.addEventListener('load', initializeGame);

declare global {
  interface Window {
    tetrisGame: TetrisGame;
  }
}

export { TetrisGame };
