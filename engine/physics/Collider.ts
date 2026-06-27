import { Component } from '../ecs/Component';

export class Collider extends Component {
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
  
  // Local space points relative to Transform
  points: {x: number, y: number}[] | null = null;

  constructor(width: number, height: number, offsetX = 0, offsetY = 0, points: {x: number, y: number}[] | null = null) {
    super();
    this.width = width;
    this.height = height;
    this.offsetX = offsetX;
    this.offsetY = offsetY;
    this.points = points;
  }
}
