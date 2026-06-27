import { GameLoop, Transform, Sprite, Name, EventBus, Animator, ParticleEmitterSystem, ParticleEmitter } from "@engine/core";
import { WebGLRenderer, Renderer, Camera, CameraSystem } from "@engine/renderer";
import { ChunkedTilemap } from "@engine/tilemap";
import { InputState, PlayerInput, PlayerControllerSystem } from "@engine/input";
import { World } from "@engine/ecs";
import { RigidBody, Collider, PhysicsSystem } from "@engine/physics";
import { AnimationSystem } from "./animation/AnimationSystem";
import { AudioEngine, AudioSystem } from "@engine/audio";
import { UISystem, UIElement, UIButton, UIText, UICheckbox, UISlider, UIProgressBar, UITextInput } from "@engine/ui";

import { AssetManager } from "@engine/assets";

export class BeatCruEngine {
  private loop: GameLoop;
  private renderer: Renderer;
  public tilemap: ChunkedTilemap;
  public input: InputState;
  public world: World;

  private frames = 0;
  private lastFpsTime = 0;
  private currentFps = 0;
  private isPlaying = false;
  
  private camX = 0;
  private camY = 0;
  
  private physicsSystem: PhysicsSystem;
  private animationSystem: AnimationSystem;
  private audioSystem: AudioSystem;
  private uiSystem: UISystem;
  private audioEngine: AudioEngine;
  
  // For Editor Tool rendering
  private editorState = {
    currentModule: "Scene",
    selectedTile: 1,
    tool: "draw",
    mouseGridX: -1,
    mouseGridY: -1,
    activeLayer: "main"
  };

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer(canvas);
    this.renderer.init();
    
    this.tilemap = new ChunkedTilemap(32, 32);
    this.input = new InputState(canvas);
    this.world = new World();
    
    this.audioEngine = AudioEngine.getInstance();
    this.audioSystem = new AudioSystem();
    this.uiSystem = new UISystem(this.renderer, this.input);

    // Setup ECS Systems
    this.world.addSystem(new PlayerControllerSystem(this.input));
    this.physicsSystem = new PhysicsSystem(this.tilemap);
    this.world.addSystem(this.physicsSystem);
    this.animationSystem = new AnimationSystem();
    this.world.addSystem(this.animationSystem);
    this.world.addSystem(this.audioSystem);
    this.world.addSystem(this.uiSystem);
    this.world.addSystem(new ParticleEmitterSystem(this.renderer));
    this.world.addSystem(new CameraSystem());

    this.setupDemoScene();

    this.loop = new GameLoop(
      (dt) => this.update(dt),
      () => this.render(),
    );

    this.lastFpsTime = performance.now();
    this.bindEvents();
  }

  private setupDemoScene() {
    // Generate a simple 64x16 checkerboard/colored texture for testing
    const demoTextureUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAQCAYAAACm53kpAAAAAXNSR0IArs4c6QAAAGBJREFUWEft0kERACAQwLCX/h2rgiA8L2H4U0Eyt/P2/c/IzwkQoNCAAAECFBoQIECBQgMCBCg0IECAQgMCBCg0IECAQgMCBCg0IECAQgMCBCg0IECAQgMCBCg0IECAwoEHBtwD62xKqjQAAAAASUVORK5CYII=';
    AssetManager.getInstance().loadImage('demo_player', demoTextureUrl).then(() => {
      console.log('Demo texture loaded');
    });

    // Create Player Entity
    const playerEntity = this.world.createEntity();
    this.world.addComponent(playerEntity, new Name('Player_Sprite'));
    this.world.addComponent(playerEntity, new Transform(100, 100));
    this.world.addComponent(playerEntity, new Sprite('demo_player', 16, 16, 0, 0, 0, '#ffffff'));
    const animator = new Animator();
    animator.addClip('walk', [0, 1, 2, 3], 10, true);
    animator.play('walk');
    this.world.addComponent(playerEntity, animator);
    this.world.addComponent(playerEntity, new RigidBody());
    this.world.addComponent(playerEntity, new PlayerInput(120)); // speed 120
    this.world.addComponent(playerEntity, new Collider(16, 16));
    
    // Add particle trail to player
    this.world.addComponent(playerEntity, new ParticleEmitter(60, 1.0, 30, 4.0, [1.0, 0.8, 0.2, 1.0]));

    const camEntity = this.world.createEntity();
    this.world.addComponent(camEntity, new Name('MainCamera'));
    this.world.addComponent(camEntity, new Transform(0, 0));
    this.world.addComponent(camEntity, new Camera(1, playerEntity));

    // Create a demo UI button
    const btnEntity = this.world.createEntity();
    this.world.addComponent(btnEntity, new Name('DemoButton'));
    this.world.addComponent(btnEntity, new UIElement(10, 10, 120, 32));
    this.world.addComponent(btnEntity, new UIButton('Click Me', '#27272A', '#3F3F46', '#18181B', '#ffffff', () => {
      console.log('UI Button Clicked natively inside engine!');
      EventBus.getInstance().emit('LOG', { message: 'NATIVE CANVAS: Click Me button clicked!', type: 'success' });
    }));

    // Create a demo UI checkbox
    const chkEntity = this.world.createEntity();
    this.world.addComponent(chkEntity, new Name('DemoCheckbox'));
    this.world.addComponent(chkEntity, new UIElement(10, 50, 120, 24));
    this.world.addComponent(chkEntity, new UICheckbox(true, 'Particles', '#1E1E24', '#6366F1', '#ffffff', (checked) => {
      console.log('Checkbox state:', checked);
      EventBus.getInstance().emit('LOG', { message: `NATIVE CANVAS: Particle checkbox set to: ${checked}`, type: 'info' });
      // Toggle particle emitter on player if checkbox changes
      const playerQuery = this.world.query(ParticleEmitter);
      if (playerQuery.length > 0) {
        const emitter = this.world.getComponent(playerQuery[0], ParticleEmitter)!;
        emitter.rate = checked ? 60 : 0;
      }
    }));

    // Create a demo UI slider (e.g. Player Speed multiplier)
    const sldEntity = this.world.createEntity();
    this.world.addComponent(sldEntity, new Name('DemoSlider'));
    this.world.addComponent(sldEntity, new UIElement(10, 95, 120, 12));
    this.world.addComponent(sldEntity, new UISlider(0.6, 'Speed', '#27272A', '#6366F1', '#ffffff', (value) => {
      console.log('Slider value:', value);
      const calculatedSpeed = Math.round(40 + value * 160);
      EventBus.getInstance().emit('LOG', { message: `NATIVE CANVAS: Player target speed set to: ${calculatedSpeed}px/s`, type: 'info' });
      const playerQuery = this.world.query(PlayerInput);
      if (playerQuery.length > 0) {
        const inputComp = this.world.getComponent(playerQuery[0], PlayerInput)!;
        inputComp.speed = calculatedSpeed;
      }
    }));

    // Create a demo UI progress bar (updated dynamically in loop)
    const prgEntity = this.world.createEntity();
    this.world.addComponent(prgEntity, new Name('DemoProgressBar'));
    this.world.addComponent(prgEntity, new UIElement(10, 125, 120, 16));
    this.world.addComponent(prgEntity, new UIProgressBar(0.0, 'Engine Active', '#18181B', '#10B981', '#ffffff'));

    // Create a demo UI text input
    const txtEntity = this.world.createEntity();
    this.world.addComponent(txtEntity, new Name('DemoTextInput'));
    this.world.addComponent(txtEntity, new UIElement(10, 155, 120, 24));
    this.world.addComponent(txtEntity, new UITextInput('', 'Type on canvas...', '#18181B', '#27272A', '#ffffff', '#71717A', (text) => {
      console.log('User typed:', text);
      EventBus.getInstance().emit('LOG', { message: `NATIVE CANVAS: User input typed: "${text}"`, type: 'info' });
      // Change player entity's name based on typing
      const playerQuery = this.world.query(PlayerInput, Name);
      if (playerQuery.length > 0) {
        const nameComp = this.world.getComponent(playerQuery[0], Name)!;
        nameComp.value = text ? text : 'Player_Sprite';
      }
    }));

    // Fill some demo tiles
    for (let x = 0; x < 20; x++) {
      this.tilemap.setTile(x, 10, 1);
    }
    this.tilemap.setTile(5, 9, 2);
    this.tilemap.setTile(6, 9, 2);
  }

  private bindEvents() {
    const bus = EventBus.getInstance();
    
    bus.on('START_ENGINE', () => {
      this.isPlaying = true;
      this.audioEngine.resume();
      bus.emit('ENGINE_STARTED');
      bus.emit('LOG', { message: 'Engine simulation started playing.', type: 'success' });
    });

    bus.on('STOP_ENGINE', () => {
      this.isPlaying = false;
      bus.emit('ENGINE_STOPPED');
      bus.emit('LOG', { message: 'Engine simulation paused and state locked.', type: 'warn' });
    });

    bus.on('TOGGLE_CRT', () => {
      if (this.renderer instanceof WebGLRenderer) {
        this.renderer.isCrtEnabled = !this.renderer.isCrtEnabled;
        bus.emit('CRT_STATUS_CHANGED', this.renderer.isCrtEnabled);
        bus.emit('LOG', { message: `CRT monitor filter toggled: ${this.renderer.isCrtEnabled ? 'ENABLED' : 'DISABLED'}`, type: 'info' });
      }
    });

    // Editor syncing events (just for rendering editor overlay)
    // Note: ideally the editor renders its own overlay, but for now we piggyback on engine loop for editor mode drawing.
    bus.on('UPDATE_EDITOR_STATE', (state) => {
      this.editorState = { ...this.editorState, ...state };
    });
    
    bus.on('SET_TILE', (data: { x: number, y: number, id: number, layer?: string }) => {
      this.tilemap.setTile(data.x, data.y, data.id, data.layer);
    });
  }

  public start() {
    this.loop.start();
  }

  public getEntities() {
    const list: {id: number, name: string}[] = [];
    const entities = this.world.query();
    for (const e of entities) {
      const nameComp = this.world.getComponent(e, Name);
      list.push({ id: e, name: nameComp ? nameComp.value : `Entity ${e}` });
    }
    return list;
  }
  
  public getEntityCount() {
    return this.world.query().length;
  }

  public getFps() {
    return this.currentFps;
  }
  
  public getCameraPos() {
    return { x: this.camX, y: this.camY };
  }

  private update(dt: number) {
    this.input.update();

    // Update demo progress bar dynamically
    const progressEntities = this.world.query(UIElement, UIProgressBar);
    if (progressEntities.length > 0) {
      const bar = this.world.getComponent(progressEntities[0], UIProgressBar)!;
      if (this.isPlaying) {
        bar.progress = (bar.progress + dt * 0.1) % 1.0;
        bar.text = `Loop: ${Math.round(bar.progress * 100)}%`;
      } else {
        bar.progress = 0.5;
        bar.text = `Editor Mode`;
      }
    }

    if (this.isPlaying) {
      this.world.update(dt);
    }
    
    // Accumulate time for GPU particles
    this.renderer.updateTime(performance.now() / 1000.0);

    let zoom = 1;
    const camEntities = this.world.query(Camera, Transform);
    if (camEntities.length > 0) {
      const camera = this.world.getComponent(camEntities[0], Camera)!;
      const transform = this.world.getComponent(camEntities[0], Transform)!;
      this.camX = transform.x - this.canvas.width / 2;
      this.camY = transform.y - this.canvas.height / 2;
      zoom = camera.zoom;
    }
    
    this.renderer.setCamera(this.camX, this.camY, zoom);
  }

  private render() {
    const bgColor = this.isPlaying ? [17/255, 24/255, 39/255, 1] : [10/255, 10/255, 12/255, 1];
    this.renderer.clear({ clearColor: bgColor as [number, number, number, number] });

    this.frames++;
    const now = performance.now();
    if (now - this.lastFpsTime >= 1000) {
      this.currentFps = this.frames;
      this.frames = 0;
      this.lastFpsTime = now;
    }

    const ts = this.tilemap.tileSize;

    const startCol = Math.floor(this.camX / ts);
    const endCol = startCol + Math.ceil(this.canvas.width / ts) + 1;
    const startRow = Math.floor(this.camY / ts);
    const endRow = startRow + Math.ceil(this.canvas.height / ts) + 1;

    // Helper to draw a single tilemap layer
    const drawTilemapLayer = (layer: 'background' | 'main' | 'foreground') => {
      const isTilemapMode = !this.isPlaying && this.editorState.currentModule === "Tilemap";
      const isActive = !isTilemapMode || this.editorState.activeLayer === layer;

      for (let y = startRow; y < endRow; y++) {
        for (let x = startCol; x < endCol; x++) {
          const tId = this.tilemap.getTile(x, y, layer);
          if (tId > 0) {
            let color = this.getTileColor(tId);
            if (!isActive) {
              // Dim the tile color with 25% opacity for inactive layers in editor mode
              color = color + '40';
            }
            this.renderer.drawRect(x * ts - this.camX, y * ts - this.camY, ts, ts, color);
            
            // Draw grid outline over active layer tiles only
            if (isTilemapMode && this.editorState.activeLayer === layer) {
              this.renderer.drawRect(x * ts - this.camX, y * ts - this.camY, ts, 1, "rgba(255, 255, 255, 0.12)");
              this.renderer.drawRect(x * ts - this.camX, y * ts - this.camY, 1, ts, "rgba(255, 255, 255, 0.12)");
            } else if (layer === 'main') {
              this.renderer.drawRect(x * ts - this.camX, y * ts - this.camY, ts, 1, "rgba(0, 0, 0, 0.15)");
              this.renderer.drawRect(x * ts - this.camX, y * ts - this.camY, 1, ts, "rgba(0, 0, 0, 0.15)");
            }
          } else if (isTilemapMode && this.editorState.activeLayer === layer) {
            // Draw subtle dotted empty cell helper grid for active layer
            this.renderer.drawRect(x * ts - this.camX, y * ts - this.camY, 1, ts, "rgba(161, 161, 170, 0.04)");
            this.renderer.drawRect(x * ts - this.camX, y * ts - this.camY, ts, 1, "rgba(161, 161, 170, 0.04)");
          }
        }
      }
    };

    // 1. Draw Background Layer
    drawTilemapLayer('background');

    // 2. Draw Main Layer (Obstacles/Ground)
    drawTilemapLayer('main');

    const renderables = this.world.query(Transform, Sprite);
    const viewL = this.camX;
    const viewR = this.camX + this.canvas.width;
    const viewT = this.camY;
    const viewB = this.camY + this.canvas.height;

    for (const entity of renderables) {
      const transform = this.world.getComponent(entity, Transform)!;
      const sprite = this.world.getComponent(entity, Sprite)!;

      // Basic Camera Frustum Culling (AABB intersection)
      if (
        transform.x + sprite.frameWidth >= viewL &&
        transform.x <= viewR &&
        transform.y + sprite.frameHeight >= viewT &&
        transform.y <= viewB
      ) {
        if (sprite.textureId) {
          const img = AssetManager.getInstance().getImage(sprite.textureId);
          if (img) {
            // Calculate UVs based on frameIndex, frameWidth, frameHeight
            const cols = Math.floor(img.width / sprite.frameWidth);
            const r = Math.floor(sprite.frameIndex / cols);
            const c = sprite.frameIndex % cols;
            
            const u0 = (c * sprite.frameWidth) / img.width;
            const v0 = (r * sprite.frameHeight) / img.height;
            const u1 = ((c + 1) * sprite.frameWidth) / img.width;
            const v1 = ((r + 1) * sprite.frameHeight) / img.height;
            
            this.renderer.drawSprite(
              img,
              transform.x - this.camX,
              transform.y - this.camY,
              sprite.frameWidth,
              sprite.frameHeight,
              u0, v0, u1, v1,
              sprite.tint
            );
            continue;
          }
        }
        
        this.renderer.drawRect(
          transform.x - this.camX,
          transform.y - this.camY,
          sprite.frameWidth,
          sprite.frameHeight,
          sprite.tint
        );
      }
    }

    // 3. Draw Foreground Layer (on top of characters/entities!)
    drawTilemapLayer('foreground');

    // Debug Colliders
    if (!this.isPlaying) {
      const colliders = this.world.query(Transform, Collider);
      for (const entity of colliders) {
        const transform = this.world.getComponent(entity, Transform)!;
        const collider = this.world.getComponent(entity, Collider)!;
        
        const px = transform.x - this.camX + collider.offsetX;
        const py = transform.y - this.camY + collider.offsetY;
        
        if (collider.points) {
          // Polygon
          for (let i = 0; i < collider.points.length; i++) {
            const p1 = collider.points[i];
            const p2 = collider.points[(i + 1) % collider.points.length];
            this.renderer.drawLine(px + p1.x, py + p1.y, px + p2.x, py + p2.y, [1, 1, 0, 1], 2);
          }
        } else {
          // AABB
          this.renderer.drawLine(px, py, px + collider.width, py, [1, 0, 0, 1], 1);
          this.renderer.drawLine(px + collider.width, py, px + collider.width, py + collider.height, [1, 0, 0, 1], 1);
          this.renderer.drawLine(px + collider.width, py + collider.height, px, py + collider.height, [1, 0, 0, 1], 1);
          this.renderer.drawLine(px, py + collider.height, px, py, [1, 0, 0, 1], 1);
        }
      }
    }

    if (
      !this.isPlaying &&
      this.editorState.currentModule === "Tilemap" &&
      this.editorState.mouseGridX >= 0
    ) {
      this.renderer.drawRect(
        this.editorState.mouseGridX * ts - this.camX,
        this.editorState.mouseGridY * ts - this.camY,
        ts,
        ts,
        this.editorState.tool === "erase"
          ? "rgba(239, 68, 68, 0.4)"
          : "rgba(99, 102, 241, 0.4)",
      );
    }
    
    // UI Overlay (Draws on top of everything, independent of camera)
    this.uiSystem.renderUI(this.world);

    this.renderer.render();
  }

  private getTileColor(id: number): string {
    const colors = [
      "transparent",
      "#4ade80",
      "#94a3b8",
      "#60a5fa",
      "#fcd34d",
      "#a16207",
      "#fb923c",
      "#f87171",
    ];
    return colors[id] || "#ffffff";
  }
}
