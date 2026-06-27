export class GameLoop {
  private lastTime = 0;
  private accumulator = 0;
  private readonly fixedTimeStep = 1000 / 60;
  private isRunning = false;
  private animationFrameId = 0;

  constructor(
    private updateFn: (dt: number) => void,
    private renderFn: (interpolation: number) => void,
  ) {}

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    if (typeof performance !== "undefined") {
      this.lastTime = performance.now();
    }
    if (typeof requestAnimationFrame !== "undefined") {
      this.animationFrameId = requestAnimationFrame(this.loop.bind(this));
    }
  }

  stop() {
    this.isRunning = false;
    if (typeof cancelAnimationFrame !== "undefined") {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  private loop(time: number = 0) {
    if (!this.isRunning) return;

    const frameTime = time - this.lastTime;
    this.lastTime = time;

    this.accumulator += frameTime;

    // Prevent spiral of death
    if (this.accumulator > 200) {
      this.accumulator = 200;
    }

    while (this.accumulator >= this.fixedTimeStep) {
      this.updateFn(this.fixedTimeStep / 1000); // Pass dt in seconds
      this.accumulator -= this.fixedTimeStep;
    }

    const interpolation = this.accumulator / this.fixedTimeStep;
    this.renderFn(interpolation);

    if (typeof requestAnimationFrame !== "undefined") {
      this.animationFrameId = requestAnimationFrame(this.loop.bind(this));
    }
  }
}
