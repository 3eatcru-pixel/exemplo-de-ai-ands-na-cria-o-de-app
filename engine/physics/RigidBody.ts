import { Component } from '../ecs/Component';
import { vec2 } from 'gl-matrix';

export class RigidBody extends Component {
  velocity: vec2;
  acceleration: vec2;
  mass: number;
  gravityScale: number;
  isKinematic: boolean;
  restitution: number;
  friction: number;

  constructor(mass = 1, gravityScale = 1, isKinematic = false) {
    super();
    this.velocity = vec2.fromValues(0, 0);
    this.acceleration = vec2.fromValues(0, 0);
    this.mass = mass;
    this.gravityScale = gravityScale;
    this.isKinematic = isKinematic;
    this.restitution = 0; // 0 = no bounce, 1 = perfect bounce
    this.friction = 0; // simple friction parameter
  }
}
