import { World } from '../ecs/World';
import { Transform } from '../core/Transform';
import { Sprite } from '../core/Sprite';
import { Name } from '../core/Name';
import { Animator } from '../core/Animator';
import { ChunkedTilemap } from '../tilemap/ChunkedTilemap';

export class ProjectImporter {
  static importWorld(jsonString: string, world: World, tilemap: ChunkedTilemap): void {
    try {
      const data = JSON.parse(jsonString);

      world.clear();

      if (data.entities && Array.isArray(data.entities)) {
        for (const eData of data.entities) {
          const entity = world.createEntity();
          const comps = eData.components || {};

          if (comps.Name) {
            world.addComponent(entity, new Name(comps.Name.value));
          }

          if (comps.Transform) {
            world.addComponent(entity, new Transform(comps.Transform.x, comps.Transform.y));
          }

          if (comps.Sprite) {
            world.addComponent(entity, new Sprite(
              comps.Sprite.textureId || '',
              comps.Sprite.frameWidth || 16,
              comps.Sprite.frameHeight || 16,
              0, 0, 0,
              comps.Sprite.tint || '#ffffff'
            ));
          }

          if (comps.Animator) {
            const animator = new Animator();
            animator.currentClip = comps.Animator.currentClip;
            if (comps.Animator.clips) {
              for (const [name, clip] of comps.Animator.clips) {
                animator.clips.set(name, clip);
              }
            }
            world.addComponent(entity, animator);
          }
        }
      }

      if (data.tilemap && Array.isArray(data.tilemap.chunks)) {
        tilemap.chunks.clear();
        for (const chunkData of data.tilemap.chunks) {
          tilemap.chunks.set(chunkData.key, new Int32Array(chunkData.data));
        }
      }

    } catch (e) {
      console.error("Failed to import project", e);
    }
  }
}
