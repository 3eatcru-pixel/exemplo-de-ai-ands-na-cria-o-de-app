import { Component } from '../ecs/Component';

export class Name extends Component {
  value: string;

  constructor(value: string = 'Entity') {
    super();
    this.value = value;
  }
}
