import { Component } from '../ecs/Component';

export class Sprite extends Component {
  textureId: string;
  frameWidth: number;
  frameHeight: number;
  frameIndex: number;
  pivotX: number;
  pivotY: number;
  tint: string;

  constructor(textureId: string, frameWidth = 16, frameHeight = 16, frameIndex = 0, pivotX = 0.5, pivotY = 0.5, tint = '#ffffff') {
    super();
    this.textureId = textureId;
    this.frameWidth = frameWidth;
    this.frameHeight = frameHeight;
    this.frameIndex = frameIndex;
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.tint = tint;
  }
}
