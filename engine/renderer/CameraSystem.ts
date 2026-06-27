import { System, World } from '../ecs';
import { Transform } from '../core';
import { Camera } from './Camera';
import { vec2 } from 'gl-matrix';

export class CameraSystem extends System {
  update(world: World, dt: number): void {
    const camEntities = world.query(Camera, Transform);

    // Assumir que só tem uma câmera ativa por enquanto
    for (const camEntity of camEntities) {
      const camera = world.getComponent(camEntity, Camera)!;
      const camTransform = world.getComponent(camEntity, Transform)!;

      if (camera.targetId !== null) {
        const targetTransform = world.getComponent(camera.targetId, Transform);
        if (targetTransform) {
          const tx = targetTransform.x;
          const ty = targetTransform.y;
          
          let targetX = camTransform.x;
          let targetY = camTransform.y;
          
          const halfDW = camera.deadZoneWidth / 2;
          const halfDH = camera.deadZoneHeight / 2;
          
          // Target boundary check on X
          if (tx < camTransform.x - halfDW) {
            targetX = tx + halfDW;
          } else if (tx > camTransform.x + halfDW) {
            targetX = tx - halfDW;
          }
          
          // Target boundary check on Y
          if (ty < camTransform.y - halfDH) {
            targetY = ty + halfDH;
          } else if (ty > camTransform.y + halfDH) {
            targetY = ty - halfDH;
          }
          
          // Smooth Lerp tracking
          const lerpFactor = camera.smoothing * (dt / 1000);
          camTransform.x = camTransform.x + (targetX - camTransform.x) * Math.min(lerpFactor, 1);
          camTransform.y = camTransform.y + (targetY - camTransform.y) * Math.min(lerpFactor, 1);
        }
      }
      
      // Clamp within min/max bounds
      camTransform.x = Math.max(camera.minX, Math.min(camera.maxX, camTransform.x));
      camTransform.y = Math.max(camera.minY, Math.min(camera.maxY, camTransform.y));
      
      camTransform.position[0] = camTransform.x;
      camTransform.position[1] = camTransform.y;
    }
  }
}
