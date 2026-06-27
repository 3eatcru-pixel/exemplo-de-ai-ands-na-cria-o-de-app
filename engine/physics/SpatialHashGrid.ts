import { Entity } from '../ecs/Entity';
import { Transform } from '../core/Transform';
import { Collider } from './Collider';

export class SpatialHashGrid {
  private cellSize: number;
  private cells: Map<string, Entity[]> = new Map();

  constructor(cellSize: number) {
    this.cellSize = cellSize;
  }

  public clear(): void {
    this.cells.clear();
  }

  private getCellKey(x: number, y: number): string {
    return `${x},${y}`;
  }

  public insert(entity: Entity, transform: Transform, collider: Collider): void {
    const minX = Math.floor(transform.position[0] / this.cellSize);
    const minY = Math.floor(transform.position[1] / this.cellSize);
    const maxX = Math.floor((transform.position[0] + collider.width) / this.cellSize);
    const maxY = Math.floor((transform.position[1] + collider.height) / this.cellSize);

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const key = this.getCellKey(x, y);
        let cell = this.cells.get(key);
        if (!cell) {
          cell = [];
          this.cells.set(key, cell);
        }
        cell.push(entity);
      }
    }
  }

  public query(transform: Transform, collider: Collider): Entity[] {
    const minX = Math.floor(transform.position[0] / this.cellSize);
    const minY = Math.floor(transform.position[1] / this.cellSize);
    const maxX = Math.floor((transform.position[0] + collider.width) / this.cellSize);
    const maxY = Math.floor((transform.position[1] + collider.height) / this.cellSize);

    const found = new Set<Entity>();
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const key = this.getCellKey(x, y);
        const cell = this.cells.get(key);
        if (cell) {
          for (const entity of cell) {
            found.add(entity);
          }
        }
      }
    }
    return Array.from(found);
  }
}
