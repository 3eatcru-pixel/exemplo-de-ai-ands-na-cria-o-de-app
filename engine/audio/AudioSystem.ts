import { System } from '../ecs/System';
import { World } from '../ecs/World';
import { AudioSource } from '../core/AudioSource';
import { Transform } from '../core/Transform';
import { AudioEngine } from './AudioEngine';
import { AssetManager } from '../assets/AssetManager';

export class AudioSystem extends System {
  private audioEngine: AudioEngine;
  private assetManager: AssetManager;

  constructor() {
    super();
    this.audioEngine = AudioEngine.getInstance();
    this.assetManager = AssetManager.getInstance();
  }

  update(world: World, dt: number): void {
    const entities = world.query(AudioSource);
    
    for (const entity of entities) {
      const audioSource = world.getComponent(entity, AudioSource) as AudioSource;
      
      if (audioSource && audioSource.playOnAwake && !audioSource.isPlaying) {
        this.playAudio(audioSource);
      }
    }
  }

  public playAudio(audioSource: AudioSource) {
    if (!audioSource.clip) return;
    
    const buffer = this.assetManager.getAudio(audioSource.clip);
    if (buffer) {
      if (audioSource.loop) {
        this.audioEngine.playMusic(buffer, true);
      } else {
        this.audioEngine.playSfx(buffer, audioSource.volume, audioSource.pitch);
      }
      audioSource.isPlaying = true;
    }
  }
}
