import { World } from '../ecs/World';
import { Transform } from '../core/Transform';
import { Sprite } from '../core/Sprite';
import { Name } from '../core/Name';
import { Animator } from '../core/Animator';
import { ChunkedTilemap } from '../tilemap/ChunkedTilemap';

export class ProjectExporter {
  static exportWorld(world: World, tilemap: ChunkedTilemap): string {
    const data: any = {
      version: '1.0.0',
      entities: [],
      tilemap: null
    };

    // Very naive serialization
    const entities = world.query();
    for (const entity of entities) {
      const eData: any = { id: entity, components: {} };

      const name = world.getComponent(entity, Name);
      if (name) eData.components.Name = { value: name.value };

      const transform = world.getComponent(entity, Transform);
      if (transform) eData.components.Transform = { x: transform.x, y: transform.y };

      const sprite = world.getComponent(entity, Sprite);
      if (sprite) eData.components.Sprite = { 
        textureId: sprite.textureId, 
        frameWidth: sprite.frameWidth, 
        frameHeight: sprite.frameHeight,
        tint: sprite.tint
      };

      const animator = world.getComponent(entity, Animator);
      if (animator) {
        eData.components.Animator = {
          clips: Array.from(animator.clips.entries()),
          currentClip: animator.currentClip
        };
      }

      data.entities.push(eData);
    }

    // Export tilemap chunks
    const tmData: any = { tileSize: tilemap.tileSize, chunks: [] };
    for (const [key, array] of tilemap.chunks.entries()) {
      tmData.chunks.push({ key, data: Array.from(array) });
    }
    
    data.tilemap = tmData;

    return JSON.stringify(data, null, 2);
  }
}
