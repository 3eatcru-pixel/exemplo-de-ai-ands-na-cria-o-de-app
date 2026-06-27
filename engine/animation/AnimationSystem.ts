import { System } from '../ecs/System';
import { World } from '../ecs/World';
import { Animator } from '../core/Animator';
import { Sprite } from '../core/Sprite';

export class AnimationSystem extends System {
  update(world: World, dt: number): void {
    const entities = world.query(Animator, Sprite);

    for (const entity of entities) {
      const animator = world.getComponent(entity, Animator)!;
      const sprite = world.getComponent(entity, Sprite)!;

      if (!animator.isPlaying || !animator.currentClip) continue;

      const clip = animator.clips.get(animator.currentClip);
      if (!clip || clip.frames.length === 0) continue;

      const frameDuration = 1 / clip.fps;
      animator.timer += dt;

      if (animator.timer >= frameDuration) {
        animator.timer -= frameDuration;
        animator.currentFrameIndex++;

        if (animator.currentFrameIndex >= clip.frames.length) {
          if (clip.loop) {
            animator.currentFrameIndex = 0;
          } else {
            animator.currentFrameIndex = clip.frames.length - 1;
            animator.isPlaying = false;
          }
        }

        sprite.frameIndex = clip.frames[animator.currentFrameIndex];
      }
    }
  }
}
