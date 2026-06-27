export class AudioEngine {
  private static instance: AudioEngine;
  private context: AudioContext;
  private masterGain: GainNode;
  
  // Channels
  private musicGain: GainNode;
  private sfxGain: GainNode;
  
  private constructor() {
    this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Master Volume
    this.masterGain = this.context.createGain();
    this.masterGain.connect(this.context.destination);
    
    // Music Channel
    this.musicGain = this.context.createGain();
    this.musicGain.connect(this.masterGain);
    
    // SFX Channel
    this.sfxGain = this.context.createGain();
    this.sfxGain.connect(this.masterGain);
    
    // Initialize volumes
    this.masterGain.gain.value = 1.0;
    this.musicGain.gain.value = 1.0;
    this.sfxGain.gain.value = 1.0;
  }
  
  static getInstance(): AudioEngine {
    if (!AudioEngine.instance) {
      AudioEngine.instance = new AudioEngine();
    }
    return AudioEngine.instance;
  }
  
  getContext(): AudioContext {
    return this.context;
  }
  
  resume() {
    if (this.context.state === 'suspended') {
      this.context.resume();
    }
  }
  
  setMasterVolume(volume: number) {
    this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
  }
  
  setMusicVolume(volume: number) {
    this.musicGain.gain.value = Math.max(0, Math.min(1, volume));
  }
  
  setSfxVolume(volume: number) {
    this.sfxGain.gain.value = Math.max(0, Math.min(1, volume));
  }
  
  playSfx(buffer: AudioBuffer, volume: number = 1.0, pitch: number = 1.0) {
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = pitch;
    
    const gainNode = this.context.createGain();
    gainNode.gain.value = volume;
    gainNode.connect(this.sfxGain);
    
    source.connect(gainNode);
    source.start(0);
  }
  
  playMusic(buffer: AudioBuffer, loop: boolean = true) {
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    source.connect(this.musicGain);
    source.start(0);
    return source; // return so it can be stopped
  }
}
