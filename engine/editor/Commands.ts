import { Command } from './CommandHistory';
import { ChunkedTilemap } from '../tilemap/ChunkedTilemap';

export class TileBatchCommand implements Command {
  private changes: { x: number, y: number, prevId: number, newId: number, layer: string }[] = [];

  constructor(
    private tilemap: ChunkedTilemap,
    public readonly layer: string = 'main'
  ) {}

  addChange(x: number, y: number, newId: number) {
    const prevId = this.tilemap.getTile(x, y, this.layer);
    if (prevId !== newId) {
      this.changes.push({ x, y, prevId, newId, layer: this.layer });
    }
  }

  addExplicitChange(x: number, y: number, prevId: number, newId: number) {
    if (prevId !== newId) {
      // Avoid duplicate recordings for the same tile in the same batch
      const existing = this.changes.find(c => c.x === x && c.y === y && c.layer === this.layer);
      if (existing) {
        existing.newId = newId;
      } else {
        this.changes.push({ x, y, prevId, newId, layer: this.layer });
      }
    }
  }

  execute(): void {
    for (const change of this.changes) {
      this.tilemap.setTile(change.x, change.y, change.newId, change.layer);
    }
  }

  undo(): void {
    for (const change of this.changes) {
      this.tilemap.setTile(change.x, change.y, change.prevId, change.layer);
    }
  }

  hasChanges(): boolean {
    return this.changes.length > 0;
  }
}
