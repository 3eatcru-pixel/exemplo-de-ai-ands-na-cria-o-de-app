import { vec2 } from 'gl-matrix';

export interface Polygon {
  points: {x: number, y: number}[];
}

export interface CollisionResult {
  collide: boolean;
  overlap: number;
  normal: vec2;
}

export class SAT {
  static checkCollision(polyA: Polygon, polyB: Polygon): CollisionResult {
    const axesA = this.getAxes(polyA);
    const axesB = this.getAxes(polyB);
    const axes = axesA.concat(axesB);
    
    let minOverlap = Infinity;
    let smallestAxis = vec2.create();

    for (const axis of axes) {
      const projA = this.project(polyA, axis);
      const projB = this.project(polyB, axis);

      if (!this.overlap(projA, projB)) {
        return { collide: false, overlap: 0, normal: vec2.create() };
      } else {
        const o = this.getOverlap(projA, projB);
        if (o < minOverlap) {
          minOverlap = o;
          vec2.copy(smallestAxis, axis);
        }
      }
    }
    
    // Ensure the normal points from A to B
    const centerA = this.getCenter(polyA);
    const centerB = this.getCenter(polyB);
    const dir = vec2.fromValues(centerB.x - centerA.x, centerB.y - centerA.y);
    if (vec2.dot(dir, smallestAxis) < 0) {
      vec2.negate(smallestAxis, smallestAxis);
    }
    
    return { collide: true, overlap: minOverlap, normal: smallestAxis };
  }

  private static getAxes(poly: Polygon): vec2[] {
    const axes: vec2[] = [];
    for (let i = 0; i < poly.points.length; i++) {
      const p1 = poly.points[i];
      const p2 = poly.points[(i + 1) % poly.points.length];
      
      const edge = vec2.fromValues(p2.x - p1.x, p2.y - p1.y);
      const normal = vec2.fromValues(-edge[1], edge[0]);
      vec2.normalize(normal, normal);
      axes.push(normal);
    }
    return axes;
  }

  private static project(poly: Polygon, axis: vec2): {min: number, max: number} {
    let min = vec2.dot(axis, vec2.fromValues(poly.points[0].x, poly.points[0].y));
    let max = min;

    for (let i = 1; i < poly.points.length; i++) {
      const p = vec2.dot(axis, vec2.fromValues(poly.points[i].x, poly.points[i].y));
      if (p < min) {
        min = p;
      } else if (p > max) {
        max = p;
      }
    }
    return {min, max};
  }

  private static overlap(projA: {min: number, max: number}, projB: {min: number, max: number}): boolean {
    return projA.min <= projB.max && projA.max >= projB.min;
  }
  
  private static getOverlap(projA: {min: number, max: number}, projB: {min: number, max: number}): number {
    return Math.min(projA.max, projB.max) - Math.max(projA.min, projB.min);
  }
  
  private static getCenter(poly: Polygon): {x: number, y: number} {
    let sumX = 0;
    let sumY = 0;
    for (const p of poly.points) {
      sumX += p.x;
      sumY += p.y;
    }
    return {
      x: sumX / poly.points.length,
      y: sumY / poly.points.length
    };
  }
}
