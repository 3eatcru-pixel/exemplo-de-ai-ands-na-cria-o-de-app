import { Component } from '../ecs/Component';

export interface AnimationClip {
  name: string;
  frames: number[];
  fps: number;
  loop: boolean;
}

export class Animator extends Component {
  clips: Map<string, AnimationClip> = new Map();
  currentClip: string | null = null;
  currentFrameIndex: number = 0;
  timer: number = 0;
  isPlaying: boolean = false;

  constructor() {
    super();
  }

  addClip(name: string, frames: number[], fps: number, loop: boolean = true) {
    this.clips.set(name, { name, frames, fps, loop });
  }

  play(clipName: string) {
    if (this.clips.has(clipName)) {
      this.currentClip = clipName;
      this.currentFrameIndex = 0;
      this.timer = 0;
      this.isPlaying = true;
    }
  }

  stop() {
    this.isPlaying = false;
    this.currentFrameIndex = 0;
    this.timer = 0;
  }
}
