declare module 'pixi.js' {
  namespace PIXI {
    export class Application {
      view: HTMLCanvasElement;
      stage: Container;
      ticker: Ticker;
      constructor(options: Record<string, unknown>);
    }

    export class Container {
      addChild(child: unknown): void;
      removeChildren(): void;
    }

    export class Graphics {
      beginFill(color: number, alpha?: number): void;
      drawRect(x: number, y: number, width: number, height: number): void;
      drawCircle(x: number, y: number, radius: number): void;
      endFill(): void;
      lineStyle(width: number, color: number, alpha?: number): void;
    }

    export class Ticker {
      add(callback: () => void): void;
    }
  }
}

declare global {
  interface Window {
    tetrisGame: unknown;
  }
}

export {};
