export interface RenderOptions {
  clearColor?: [number, number, number, number];
}

export abstract class Renderer {
  protected canvas: HTMLCanvasElement;
  
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
  }
  
  abstract init(): void;
  abstract resize(width: number, height: number): void;
  abstract clear(options?: RenderOptions): void;
  abstract render(): void;

  // Basic draw commands
  abstract drawRect(x: number, y: number, width: number, height: number, color: string | [number, number, number, number]): void;
  abstract drawImage(image: any, x: number, y: number, width?: number, height?: number): void;
  abstract drawSprite(image: any, x: number, y: number, width: number, height: number, u0: number, v0: number, u1: number, v1: number, tint?: string | [number, number, number, number]): void;
  abstract drawText(text: string, x: number, y: number, font?: string, color?: string | [number, number, number, number]): void;
  abstract drawLine(x1: number, y1: number, x2: number, y2: number, color?: string | [number, number, number, number], thickness?: number): void;
  
  // Particles
  abstract emitParticle(x: number, y: number, vx: number, vy: number, life: number, color: [number, number, number, number], size: number): void;
  abstract updateTime(time: number): void;
  abstract setCamera(x: number, y: number, zoom?: number): void;
}
