import { Component } from '../ecs/Component';
import { Entity } from '../ecs/Entity';

export class Camera extends Component {
  zoom: number;
  targetId: Entity | null;
  
  // Camera limits
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  
  // Camera dead zone dimensions (centered around camera target position)
  deadZoneWidth: number;
  deadZoneHeight: number;
  
  // Smoothing factor for translation (interpolation)
  smoothing: number;

  constructor(
    zoom: number = 1,
    targetId: Entity | null = null,
    minX: number = -10000,
    maxX: number = 10000,
    minY: number = -10000,
    maxY: number = 10000,
    deadZoneWidth: number = 64,
    deadZoneHeight: number = 64,
    smoothing: number = 5
  ) {
    super();
    this.zoom = zoom;
    this.targetId = targetId;
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
    this.deadZoneWidth = deadZoneWidth;
    this.deadZoneHeight = deadZoneHeight;
    this.smoothing = smoothing;
  }
}
