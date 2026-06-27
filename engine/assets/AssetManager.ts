export class AssetManager {
  private static instance: AssetManager;
  private images: Map<string, HTMLImageElement> = new Map();
  private audio: Map<string, AudioBuffer> = new Map();
  private json: Map<string, any> = new Map();

  private constructor() {}

  static getInstance(): AssetManager {
    if (!AssetManager.instance) {
      AssetManager.instance = new AssetManager();
    }
    return AssetManager.instance;
  }

  async loadImage(key: string, url: string): Promise<HTMLImageElement> {
    if (this.images.has(key)) return this.images.get(key)!;

    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.images.set(key, img);
        resolve(img);
      };
      img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
      img.src = url;
    });
  }

  getImage(key: string): HTMLImageElement | undefined {
    return this.images.get(key);
  }

  getLoadedTextures(): { key: string, width: number, height: number }[] {
    const list: { key: string, width: number, height: number }[] = [];
    this.images.forEach((val, key) => {
      list.push({ key, width: val.width, height: val.height });
    });
    return list;
  }

  async loadAudio(key: string, url: string, audioContext: AudioContext): Promise<AudioBuffer> {
    if (this.audio.has(key)) return this.audio.get(key)!;

    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      this.audio.set(key, audioBuffer);
      return audioBuffer;
    } catch (error) {
      throw new Error(`Failed to load audio from ${url}: ${error}`);
    }
  }

  getAudio(key: string): AudioBuffer | undefined {
    return this.audio.get(key);
  }

  getLoadedAudio(): { key: string, duration: number }[] {
    const list: { key: string, duration: number }[] = [];
    this.audio.forEach((val, key) => {
      list.push({ key, duration: val.duration });
    });
    return list;
  }

  // Allow manual direct storage of pre-decoded assets or runtime textures
  addTexture(key: string, img: HTMLImageElement) {
    this.images.set(key, img);
  }

  addAudio(key: string, buffer: AudioBuffer) {
    this.audio.set(key, buffer);
  }

  async loadJSON(key: string, url: string): Promise<any> {
    if (this.json.has(key)) return this.json.get(key);

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      this.json.set(key, data);
      return data;
    } catch (error) {
      throw new Error(`Failed to load JSON from ${url}: ${error}`);
    }
  }

  getJSON(key: string): any {
    return this.json.get(key);
  }

  clear() {
    this.images.clear();
    this.audio.clear();
    this.json.clear();
  }
}
