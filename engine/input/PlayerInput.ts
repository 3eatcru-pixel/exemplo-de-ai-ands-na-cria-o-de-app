import { Component } from '../ecs/Component';

export class PlayerInput extends Component {
  speed: number;

  constructor(speed: number = 100) {
    super();
    this.speed = speed;
  }
}
