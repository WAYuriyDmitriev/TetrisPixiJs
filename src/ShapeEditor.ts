import * as PIXI from 'pixi.js';
import { CustomShape, GameConfig } from './types';

export class ShapeEditor {
  private editorApp: PIXI.Application;
  private editorBoard: PIXI.Container;
  private config: GameConfig;
  private currentEditingShape: number[][] = [];
  private customShapes: CustomShape[] = [];
  private activeShapes: Set<string> = new Set();
  private onShapeSaved?: (shape: CustomShape) => void;
  private onShapesUpdated?: () => void;

  constructor(editorApp: PIXI.Application, editorBoard: PIXI.Container, config: GameConfig) {
    this.editorApp = editorApp;
    this.editorBoard = editorBoard;
    this.config = config;
    this.drawEditorGrid();
    this.setupEventListeners();
    this.loadCustomShapes();
    this.updateShapesList();
  }

  private drawEditorGrid(): void {
    const graphics = new PIXI.Graphics();
    graphics.lineStyle(1, 0x333333, 0.3);

    for (let x = 0; x <= 4; x++) {
      graphics.moveTo(x * this.config.EDITOR_CELL_SIZE, 0);
      graphics.lineTo(x * this.config.EDITOR_CELL_SIZE, 4 * this.config.EDITOR_CELL_SIZE);
    }

    for (let y = 0; y <= 4; y++) {
      graphics.moveTo(0, y * this.config.EDITOR_CELL_SIZE);
      graphics.lineTo(4 * this.config.EDITOR_CELL_SIZE, y * this.config.EDITOR_CELL_SIZE);
    }

    this.editorApp.stage.addChild(graphics);
  }

  private setupEventListeners(): void {
    if (this.editorApp && this.editorApp.view) {
      (this.editorApp.view as HTMLCanvasElement).addEventListener('click', e =>
        this.handleEditorClick(e as MouseEvent)
      );
    }
  }

  private handleEditorClick(e: MouseEvent): void {
    if (!this.editorApp?.view) return;
    const rect = (this.editorApp.view as HTMLCanvasElement).getBoundingClientRect();
    if (!rect) return;

    const x = Math.floor((e.clientX - rect.left) / this.config.EDITOR_CELL_SIZE);
    const y = Math.floor((e.clientY - rect.top) / this.config.EDITOR_CELL_SIZE);

    if (x >= 0 && x < 4 && y >= 0 && y < 4) {
      if (this.currentEditingShape.length === 0) {
        this.currentEditingShape = Array(4)
          .fill(null)
          .map(() => Array(4).fill(0));
      }

      this.currentEditingShape[y][x] = this.currentEditingShape[y][x] ? 0 : 1;
      this.drawEditorShape();
    }
  }

  private drawEditorShape(): void {
    if (!this.editorBoard || this.currentEditingShape.length === 0) return;

    this.editorBoard.removeChildren();

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (this.currentEditingShape[row] && this.currentEditingShape[row][col]) {
          const graphics = new PIXI.Graphics();
          graphics.beginFill(0xff6b6b);
          graphics.drawRect(
            col * this.config.EDITOR_CELL_SIZE + 1,
            row * this.config.EDITOR_CELL_SIZE + 1,
            this.config.EDITOR_CELL_SIZE - 2,
            this.config.EDITOR_CELL_SIZE - 2
          );
          graphics.endFill();

          graphics.lineStyle(1, 0x000000, 0.5);
          graphics.drawRect(
            col * this.config.EDITOR_CELL_SIZE + 1,
            row * this.config.EDITOR_CELL_SIZE + 1,
            this.config.EDITOR_CELL_SIZE - 2,
            this.config.EDITOR_CELL_SIZE - 2
          );

          this.editorBoard.addChild(graphics);
        }
      }
    }
  }

  public newShape(): void {
    this.clearEditor();
    this.currentEditingShape = Array(4)
      .fill(null)
      .map(() => Array(4).fill(0));
  }

  public clearEditor(): void {
    if (this.editorBoard) this.editorBoard.removeChildren();
    this.currentEditingShape = [];
  }

  public saveShape(): void {
    if (this.currentEditingShape.length === 0) {
      alert('Пожалуйста, создайте фигуру сначала!');
      return;
    }

    const trimmedShape = this.trimShape(this.currentEditingShape);

    if (trimmedShape.length === 0 || trimmedShape[0].length === 0) {
      alert('Фигура пуста!');
      return;
    }

    if (trimmedShape.length > 4 || trimmedShape[0].length > 4) {
      alert('Фигура превышает максимальный размер 4x4!');
      return;
    }

    if (!this.validateShapeConnectivity(trimmedShape)) {
      alert('Все блоки фигуры должны быть соединены горизонтально и/или вертикально!');
      return;
    }

    const shapeName = prompt('Введите название для вашей фигуры:');
    if (shapeName) {
      const customShape: CustomShape = {
        name: shapeName,
        shape: trimmedShape,
        color: Math.random() * 0xffffff,
      };

      this.customShapes.push(customShape);
      this.saveCustomShapes();
      this.updateShapesList();
      if (this.onShapeSaved) {
        this.onShapeSaved(customShape);
      }
      alert(`Фигура "${shapeName}" успешно сохранена!`);
    }
  }

  private trimShape(shape: number[][]): number[][] {
    let minRow = shape.length,
      maxRow = -1;
    let minCol = shape[0].length,
      maxCol = -1;

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          minRow = Math.min(minRow, row);
          maxRow = Math.max(maxRow, row);
          minCol = Math.min(minCol, col);
          maxCol = Math.max(maxCol, col);
        }
      }
    }

    if (maxRow === -1) return [];
    const trimmed: number[][] = [];
    for (let row = minRow; row <= maxRow; row++) {
      const trimmedRow: number[] = [];
      for (let col = minCol; col <= maxCol; col++) {
        trimmedRow.push(shape[row][col]);
      }
      trimmed.push(trimmedRow);
    }

    return trimmed;
  }

  private validateShapeConnectivity(shape: number[][]): boolean {
    if (shape.length === 0 || shape[0].length === 0) return false;

    let startRow = -1,
      startCol = -1;
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          startRow = row;
          startCol = col;
          break;
        }
      }
      if (startRow !== -1) break;
    }

    if (startRow === -1) return false;

    let totalFilled = 0;
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) totalFilled++;
      }
    }

    const visited = Array(shape.length)
      .fill(null)
      .map(() => Array(shape[0].length).fill(false));

    const stack: [number, number][] = [[startRow, startCol]];
    let connectedCount = 0;

    const directions = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];

    while (stack.length > 0) {
      const [row, col] = stack.pop() || [0, 0];

      if (row < 0 || row >= shape.length || col < 0 || col >= shape[0].length) continue;
      if (visited[row][col] || !shape[row][col]) continue;

      visited[row][col] = true;
      connectedCount++;

      for (const [dr, dc] of directions) {
        const newRow = row + dr;
        const newCol = col + dc;
        if (
          newRow >= 0 &&
          newRow < shape.length &&
          newCol >= 0 &&
          newCol < shape[0].length &&
          !visited[newRow][newCol] &&
          shape[newRow][newCol]
        ) {
          stack.push([newRow, newCol]);
        }
      }
    }

    return connectedCount === totalFilled;
  }

  private updateShapesList(): void {
    const shapesList = document.getElementById('savedShapesList');
    if (!shapesList) return;

    shapesList.innerHTML = '';

    this.customShapes.forEach((shape, index) => {
      const shapeItem = document.createElement('div');
      shapeItem.className = 'shape-item';

      const isActive = this.activeShapes.has(shape.name);
      const actionButton = isActive
        ? `<button onclick="tetrisGame.removeShapeFromGame(${index})">Удалить из игры</button>`
        : `<button onclick="tetrisGame.useCustomShape(${index})">Использовать</button>`;

      this.createShapePreview();

      shapeItem.innerHTML = `
        <div class="shape-preview-container">
          <canvas class="shape-preview" id="preview-${index}"></canvas>
          <span class="shape-name">${shape.name}</span>
        </div>
        <div class="shape-actions">
          ${actionButton}
          <button onclick="tetrisGame.deleteCustomShape(${index})">Удалить</button>
        </div>
      `;
      shapesList.appendChild(shapeItem);

      setTimeout(() => {
        const canvas = document.getElementById(`preview-${index}`) as HTMLCanvasElement;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            this.drawShapeOnCanvas(ctx, shape, canvas.width, canvas.height);
          }
        }
      }, 0);
    });

    if (this.onShapesUpdated) {
      this.onShapesUpdated();
    }
  }

  private createShapePreview(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = 60;
    canvas.height = 60;
    canvas.className = 'shape-preview';
    return canvas;
  }

  private drawShapeOnCanvas(
    ctx: CanvasRenderingContext2D,
    shape: CustomShape,
    width: number,
    height: number
  ): void {
    ctx.clearRect(0, 0, width, height);

    const maxDim = Math.max(shape.shape.length, shape.shape[0]?.length || 0);
    const cellSize = Math.min(width, height) / (maxDim + 1);
    const offsetX = (width - shape.shape[0].length * cellSize) / 2;
    const offsetY = (height - shape.shape.length * cellSize) / 2;

    for (let row = 0; row < shape.shape.length; row++) {
      for (let col = 0; col < shape.shape[row].length; col++) {
        if (shape.shape[row][col]) {
          const x = offsetX + col * cellSize;
          const y = offsetY + row * cellSize;

          ctx.fillStyle = '#FFA500';
          ctx.fillRect(x, y, cellSize - 1, cellSize - 1);

          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, cellSize - 1, cellSize - 1);
        }
      }
    }
  }

  public useCustomShape(index: number): CustomShape {
    const shape = this.customShapes[index];
    this.activeShapes.add(shape.name);
    alert(`Фигура "${shape.name}" теперь доступна в игре!`);
    this.updateShapesList();
    return shape;
  }

  public deleteCustomShape(index: number): void {
    const shape = this.customShapes[index];
    if (confirm(`Удалить фигуру "${shape.name}"?`)) {
      this.customShapes.splice(index, 1);
      this.activeShapes.delete(shape.name);
      this.saveCustomShapes();
      this.updateShapesList();
    }
  }

  public removeShapeFromGame(index: number): void {
    const shape = this.customShapes[index];
    this.activeShapes.delete(shape.name);
    alert(`Фигура "${shape.name}" удалена из игры!`);
    this.updateShapesList();
  }

  public getCustomShapes(): CustomShape[] {
    return [...this.customShapes];
  }

  private saveCustomShapes(): void {
    localStorage.setItem('tetrisCustomShapes', JSON.stringify(this.customShapes));
  }

  private loadCustomShapes(): void {
    const saved = localStorage.getItem('tetrisCustomShapes');
    if (saved) {
      this.customShapes = JSON.parse(saved);
    }
  }

  public setShapeSavedCallback(callback: (shape: CustomShape) => void): void {
    this.onShapeSaved = callback;
  }

  public setShapesUpdatedCallback(callback: () => void): void {
    this.onShapesUpdated = callback;
  }
}
