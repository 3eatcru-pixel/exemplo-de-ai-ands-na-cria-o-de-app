import { System } from '../ecs/System';
import { World } from '../ecs/World';
import { Transform } from '../core/Transform';
import { RigidBody } from './RigidBody';
import { Collider } from './Collider';
import { ChunkedTilemap } from '../tilemap/ChunkedTilemap';
import { vec2 } from 'gl-matrix';
import { SpatialHashGrid } from './SpatialHashGrid';
import { SAT, Polygon } from './SAT';

export class PhysicsSystem extends System {
  private gravity = vec2.fromValues(0, 9.81 * 10); // Gravidade global escalada
  private tilemap?: ChunkedTilemap;
  private spatialGrid: SpatialHashGrid;

  constructor(tilemap?: ChunkedTilemap) {
    super();
    this.tilemap = tilemap;
    this.spatialGrid = new SpatialHashGrid(64); // 64x64 pixel cells
  }

  private getPolygonWorldSpace(transform: Transform, collider: Collider): Polygon {
    if (collider.points) {
      return {
        points: collider.points.map(p => ({
          x: transform.position[0] + collider.offsetX + p.x,
          y: transform.position[1] + collider.offsetY + p.y
        }))
      };
    } else {
      // Create AABB polygon
      const px = transform.position[0] + collider.offsetX;
      const py = transform.position[1] + collider.offsetY;
      return {
        points: [
          {x: px, y: py},
          {x: px + collider.width, y: py},
          {x: px + collider.width, y: py + collider.height},
          {x: px, y: py + collider.height}
        ]
      };
    }
  }

  update(world: World, dt: number): void {
    const dtSeconds = dt / 1000;
    const entities = world.query(Transform, RigidBody);
    
    // Build spatial hash
    this.spatialGrid.clear();
    const collidables = world.query(Transform, Collider);
    for (const c of collidables) {
      const transform = world.getComponent(c, Transform)!;
      const collider = world.getComponent(c, Collider)!;
      this.spatialGrid.insert(c, transform, collider);
    }

    for (const entity of entities) {
      const transform = world.getComponent(entity, Transform)!;
      const rigidBody = world.getComponent(entity, RigidBody)!;
      const collider = world.getComponent(entity, Collider);

      if (rigidBody.isKinematic) {
        continue;
      }

      // Aplica gravidade
      if (rigidBody.gravityScale > 0) {
        vec2.scaleAndAdd(rigidBody.velocity, rigidBody.velocity, this.gravity, rigidBody.gravityScale * dtSeconds);
      }

      // Aplica aceleração extra se houver
      vec2.scaleAndAdd(rigidBody.velocity, rigidBody.velocity, rigidBody.acceleration, dtSeconds);

      const dx = rigidBody.velocity[0] * dtSeconds;
      const dy = rigidBody.velocity[1] * dtSeconds;
      
      const nextX = transform.position[0] + dx;
      const nextY = transform.position[1] + dy;

      if (collider) {
        let colX = false;
        let colY = false;

        // Tilemap collision
        if (this.tilemap) {
          const ts = this.tilemap.tileSize;
          
          if (dx !== 0) {
            const checkX = dx > 0 ? nextX + collider.width : nextX;
            const gridX = Math.floor(checkX / ts);
            const gridYTop = Math.floor(transform.position[1] / ts);
            const gridYBot = Math.floor((transform.position[1] + collider.height - 0.1) / ts);
            
            if (this.tilemap.getTile(gridX, gridYTop) > 0 || this.tilemap.getTile(gridX, gridYBot) > 0) {
              colX = true;
            }
          }

          if (dy !== 0) {
            const checkY = dy > 0 ? nextY + collider.height : nextY;
            const gridY = Math.floor(checkY / ts);
            const gridXLeft = Math.floor(transform.position[0] / ts);
            const gridXRight = Math.floor((transform.position[0] + collider.width - 0.1) / ts);
            
            if (this.tilemap.getTile(gridXLeft, gridY) > 0 || this.tilemap.getTile(gridXRight, gridY) > 0) {
              colY = true;
            }
          }
        }

        if (colX) {
          rigidBody.velocity[0] = 0;
        } else {
          transform.position[0] = nextX;
        }

        if (colY) {
          rigidBody.velocity[1] = 0;
        } else {
          transform.position[1] = nextY;
        }

        // Entity to Entity Collision via Spatial Grid
        // Move tentatively for entities that didn't hit tilemap
        // Actually, we already updated transform.position above.
        
        const neighbors = this.spatialGrid.query(transform, collider);
        for (const other of neighbors) {
          if (other === entity) continue;
          
          const otherTransform = world.getComponent(other, Transform)!;
          const otherCollider = world.getComponent(other, Collider)!;
          const otherRigidBody = world.getComponent(other, RigidBody);
          
          const polyA = this.getPolygonWorldSpace(transform, collider);
          const polyB = this.getPolygonWorldSpace(otherTransform, otherCollider);
          
          const result = SAT.checkCollision(polyA, polyB);
          if (result.collide) {
            // Penetration resolution (Position correction)
            const massA = rigidBody.mass;
            const massB = otherRigidBody ? otherRigidBody.mass : 0;
            const invMassA = rigidBody.isKinematic ? 0 : (massA === 0 ? 0 : 1 / massA);
            const invMassB = (!otherRigidBody || otherRigidBody.isKinematic) ? 0 : (massB === 0 ? 0 : 1 / massB);
            
            const totalInvMass = invMassA + invMassB;
            if (totalInvMass > 0) {
              const correctionRatioA = invMassA / totalInvMass;
              const correctionRatioB = invMassB / totalInvMass;
              
              transform.position[0] -= result.normal[0] * result.overlap * correctionRatioA;
              transform.position[1] -= result.normal[1] * result.overlap * correctionRatioA;
              
              if (otherRigidBody && !otherRigidBody.isKinematic) {
                otherTransform.position[0] += result.normal[0] * result.overlap * correctionRatioB;
                otherTransform.position[1] += result.normal[1] * result.overlap * correctionRatioB;
              }
            }

            // Impulse resolution (Velocity)
            if (otherRigidBody) {
              const relVelX = rigidBody.velocity[0] - otherRigidBody.velocity[0];
              const relVelY = rigidBody.velocity[1] - otherRigidBody.velocity[1];
              
              const velAlongNormal = relVelX * result.normal[0] + relVelY * result.normal[1];
              
              // Do not resolve if velocities are separating
              if (velAlongNormal > 0) continue;
              
              const e = Math.min(rigidBody.restitution, otherRigidBody.restitution);
              let j = -(1 + e) * velAlongNormal;
              j /= totalInvMass;
              
              const impulseX = result.normal[0] * j;
              const impulseY = result.normal[1] * j;
              
              rigidBody.velocity[0] += impulseX * invMassA;
              rigidBody.velocity[1] += impulseY * invMassA;
              otherRigidBody.velocity[0] -= impulseX * invMassB;
              otherRigidBody.velocity[1] -= impulseY * invMassB;
            } else {
              // Static body collision
              const relVelX = rigidBody.velocity[0];
              const relVelY = rigidBody.velocity[1];
              const velAlongNormal = relVelX * result.normal[0] + relVelY * result.normal[1];
              
              if (velAlongNormal < 0) {
                const e = rigidBody.restitution;
                let j = -(1 + e) * velAlongNormal;
                j /= invMassA;
                
                rigidBody.velocity[0] += result.normal[0] * j * invMassA;
                rigidBody.velocity[1] += result.normal[1] * j * invMassA;
              }
            }
          }
        }
      } else {
        // Atualiza posição sem colisão
        transform.position[0] = nextX;
        transform.position[1] = nextY;
      }

      // Zerar aceleração frame a frame
      vec2.set(rigidBody.acceleration, 0, 0);
    }
  }
}

