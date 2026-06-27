import { System, World } from '../ecs';
import { Transform } from '../core/Transform';
import { Renderer } from '../renderer/Renderer';

export class ParticleEmitter {
  constructor(
    public rate: number = 10, // particles per second
    public life: number = 2.0,
    public speed: number = 50,
    public size: number = 4.0,
    public color: [number, number, number, number] = [1, 1, 1, 1],
    public _timer: number = 0
  ) {}
}

export class ParticleEmitterSystem extends System {
  constructor(private renderer: Renderer) {
    super();
  }

  update(world: World, dt: number): void {
    const entities = world.query(ParticleEmitter, Transform);
    
    for (const entity of entities) {
      const emitter = world.getComponent(entity, ParticleEmitter)!;
      const transform = world.getComponent(entity, Transform)!;
      
      emitter._timer += dt;
      
      const emitInterval = 1.0 / emitter.rate;
      
      while (emitter._timer >= emitInterval) {
        emitter._timer -= emitInterval;
        
        // Emit a particle
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * emitter.speed;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        
        // We emit in world space, but particles will be drawn in screen space?
        // Wait, ParticleRenderer doesn't know about Camera!
        // We need to apply Camera offset in ParticleRenderer or pass camX/camY.
        
        this.renderer.emitParticle(
          transform.x, transform.y, 
          vx, vy, 
          emitter.life * (0.8 + Math.random() * 0.4), 
          emitter.color, 
          emitter.size
        );
      }
    }
  }
}
