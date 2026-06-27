export class ChunkedTilemap {
  public chunks = new Map<string, Int32Array>();

  constructor(
    public readonly tileSize = 16,
    public readonly chunkSize = 32,
  ) {}

  private getChunkKey(cx: number, cy: number, layer: string = 'main'): string {
    return `${layer}:${cx},${cy}`;
  }

  setTile(x: number, y: number, tileId: number, layer: string = 'main') {
    const cx = Math.floor(x / this.chunkSize);
    const cy = Math.floor(y / this.chunkSize);
    const lx = ((x % this.chunkSize) + this.chunkSize) % this.chunkSize;
    const ly = ((y % this.chunkSize) + this.chunkSize) % this.chunkSize;

    const key = this.getChunkKey(cx, cy, layer);
    let chunk = this.chunks.get(key);

    if (!chunk) {
      if (tileId === 0) return; // don't allocate empty chunks
      chunk = new Int32Array(this.chunkSize * this.chunkSize);
      this.chunks.set(key, chunk);
    }

    chunk[lx + ly * this.chunkSize] = tileId;
  }

  getTile(x: number, y: number, layer: string = 'main'): number {
    const cx = Math.floor(x / this.chunkSize);
    const cy = Math.floor(y / this.chunkSize);
    const lx = ((x % this.chunkSize) + this.chunkSize) % this.chunkSize;
    const ly = ((y % this.chunkSize) + this.chunkSize) % this.chunkSize;

    // Check layer-specific key, fallback to legacy key if 'main'
    const key = this.getChunkKey(cx, cy, layer);
    let chunk = this.chunks.get(key);

    if (!chunk && layer === 'main') {
      const legacyKey = `${cx},${cy}`;
      chunk = this.chunks.get(legacyKey);
    }

    if (!chunk) return 0;
    return chunk[lx + ly * this.chunkSize];
  }
}
