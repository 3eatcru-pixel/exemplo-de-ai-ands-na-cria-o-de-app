import { System, World } from '../ecs';
import { Transform } from '../core';
import { RigidBody } from '../physics';
import { PlayerInput, InputState } from './';
import { vec2 } from 'gl-matrix';

export class PlayerControllerSystem extends System {
  constructor(private input: InputState) {
    super();
  }

  update(world: World, dt: number): void {
    const entities = world.query(Transform, RigidBody, PlayerInput);
    
    for (const entity of entities) {
      const rigidBody = world.getComponent(entity, RigidBody)!;
      const playerInput = world.getComponent(entity, PlayerInput)!;

      const speed = playerInput.speed;
      let dx = 0;
      let dy = 0;

      // Keyboard
      if (this.input.isDown('ArrowLeft') || this.input.isDown('KeyA')) dx -= speed;
      if (this.input.isDown('ArrowRight') || this.input.isDown('KeyD')) dx += speed;
      if (this.input.isDown('ArrowUp') || this.input.isDown('KeyW')) dy -= speed;
      if (this.input.isDown('ArrowDown') || this.input.isDown('KeyS')) dy += speed;

      // Gamepad D-pad (Buttons 12-15)
      if (this.input.isGamepadButtonDown(14)) dx -= speed; // Left
      if (this.input.isGamepadButtonDown(15)) dx += speed; // Right
      if (this.input.isGamepadButtonDown(12)) dy -= speed; // Up
      if (this.input.isGamepadButtonDown(13)) dy += speed; // Down

      // Gamepad Left Stick (Axes 0 and 1)
      const axisX = this.input.getGamepadAxis(0);
      const axisY = this.input.getGamepadAxis(1);
      
      const DEADZONE = 0.2;
      if (Math.abs(axisX) > DEADZONE) dx += axisX * speed;
      if (Math.abs(axisY) > DEADZONE) dy += axisY * speed;
      
      // Clamp speed if combined
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len > speed) {
        dx = (dx / len) * speed;
        dy = (dy / len) * speed;
      }

      vec2.set(rigidBody.velocity, dx, dy);
    }
  }
}
