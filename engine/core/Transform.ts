import { Component } from '../ecs/Component';
import { vec2 } from 'gl-matrix';

export class Transform extends Component {
  position: vec2;
  scale: vec2;
  rotation: number; // Em radianos

  constructor(x = 0, y = 0, scaleX = 1, scaleY = 1, rotation = 0) {
    super();
    this.position = vec2.fromValues(x, y);
    this.scale = vec2.fromValues(scaleX, scaleY);
    this.rotation = rotation;
  }

  get x(): number { return this.position[0]; }
  set x(value: number) { this.position[0] = value; }

  get y(): number { return this.position[1]; }
  set y(value: number) { this.position[1] = value; }
}
