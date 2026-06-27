import { Renderer, RenderOptions } from './Renderer';

export class CanvasRenderer extends Renderer {
  private ctx: CanvasRenderingContext2D | null = null;

  constructor(canvas: HTMLCanvasElement) {
    super(canvas);
    if (typeof window === "undefined") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not get 2D context");
    this.ctx = ctx;
  }

  init(): void {
    if (this.ctx) {
      this.ctx.imageSmoothingEnabled = false;
    }
  }

  resize(width: number, height: number): void {
    this.canvas.width = width;
    this.canvas.height = height;
    if (this.ctx) {
      this.ctx.imageSmoothingEnabled = false; // Reset on resize
    }
  }

  clear(options?: RenderOptions): void {
    if (!this.ctx) return;
    
    // Parse the clearColor back to a hex/rgb string if possible, or fallback to clearRect
    // For now, simple fallback
    if (options && options.clearColor) {
        const [r, g, b, a] = options.clearColor;
        this.ctx.fillStyle = `rgba(${r*255},${g*255},${b*255},${a})`;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    } else {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  render(): void {
    // Basic canvas render stub
  }

  // Legacy helper methods
  drawRect(x: number, y: number, width: number, height: number, color: string | [number, number, number, number]) {
    if (!this.ctx) return;
    if (typeof color === 'string') {
      this.ctx.fillStyle = color;
    } else {
      this.ctx.fillStyle = `rgba(${color[0]*255},${color[1]*255},${color[2]*255},${color[3]})`;
    }
    this.ctx.fillRect(x, y, width, height);
  }

  drawImage(img: CanvasImageSource, x: number, y: number, width?: number, height?: number) {
    if (!this.ctx) return;
    if (width !== undefined && height !== undefined) {
      this.ctx.drawImage(img, x, y, width, height);
    } else {
      this.ctx.drawImage(img, x, y);
    }
  }

  drawSprite(image: any, x: number, y: number, width: number, height: number, u0: number, v0: number, u1: number, v1: number, tint?: string | [number, number, number, number]): void {
    if (!this.ctx) return;
    // Extract actual pixel values from UVs
    const imgWidth = image.width || image.videoWidth || 0;
    const imgHeight = image.height || image.videoHeight || 0;
    
    const sx = u0 * imgWidth;
    const sy = v0 * imgHeight;
    const sw = (u1 - u0) * imgWidth;
    const sh = (v1 - v0) * imgHeight;
    
    this.ctx.drawImage(image, sx, sy, sw, sh, x, y, width, height);
  }

  drawText(text: string, x: number, y: number, font: string = '16px monospace', color: string | [number, number, number, number] = '#ffffff'): void {
    if (!this.ctx) return;
    this.ctx.font = font;
    if (typeof color === 'string') {
      this.ctx.fillStyle = color;
    } else {
      this.ctx.fillStyle = `rgba(${color[0]*255},${color[1]*255},${color[2]*255},${color[3]})`;
    }
    this.ctx.fillText(text, x, y);
  }

  drawLine(x1: number, y1: number, x2: number, y2: number, color: string | [number, number, number, number] = '#ffffff', thickness: number = 1): void {
    if (!this.ctx) return;
    this.ctx.beginPath();
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x2, y2);
    this.ctx.lineWidth = thickness;
    if (typeof color === 'string') {
      this.ctx.strokeStyle = color;
    } else {
      this.ctx.strokeStyle = `rgba(${color[0]*255},${color[1]*255},${color[2]*255},${color[3]})`;
    }
    this.ctx.stroke();
  }

  emitParticle(x: number, y: number, vx: number, vy: number, life: number, color: [number, number, number, number], size: number): void {
      // Stub
  }

  updateTime(time: number): void {
      // Stub
  }

  setCamera(x: number, y: number): void {
      // Stub for canvas renderer particles
  }
}
