import { Piece as IPiece, StandardPieces } from './types';

export class Piece implements IPiece {
  type: string;
  shape: number[][];
  color: number;
  x: number;
  y: number;

  constructor(type: string, shape: number[][], color: number, x: number, y: number) {
    this.type = type;
    this.shape = shape;
    this.color = color;
    this.x = x;
    this.y = y;
  }

  static createRandomPiece(standardPieces: StandardPieces, boardWidth: number): Piece {
    const pieces = Object.keys(standardPieces);
    const randomPiece = pieces[Math.floor(Math.random() * pieces.length)];

    return new Piece(
      randomPiece,
      standardPieces[randomPiece].shape,
      standardPieces[randomPiece].color,
      Math.floor(boardWidth / 2) - 1,
      0
    );
  }

  rotate(): number[][] {
    const rows = this.shape.length;
    const cols = this.shape[0].length;
    const rotated = Array(cols)
      .fill(null)
      .map(() => Array(rows).fill(0));

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        rotated[j][rows - 1 - i] = this.shape[i][j];
      }
    }

    return rotated;
  }

  clone(): Piece {
    return new Piece(
      this.type,
      this.shape.map(row => [...row]),
      this.color,
      this.x,
      this.y
    );
  }
}
