import { Component } from '../ecs/Component';

export class AudioSource extends Component {
  public clip: string = '';
  public playOnAwake: boolean = false;
  public loop: boolean = false;
  public volume: number = 1.0;
  public pitch: number = 1.0;
  public isPlaying: boolean = false;

  constructor(clip: string = '', playOnAwake: boolean = false, loop: boolean = false, volume: number = 1.0, pitch: number = 1.0) {
    super();
    this.clip = clip;
    this.playOnAwake = playOnAwake;
    this.loop = loop;
    this.volume = volume;
    this.pitch = pitch;
  }
}
