import { Component } from './Component';
import { Entity } from './Entity';
import { System } from './System';

export class World {
  private nextEntityId: Entity = 1;
  private activeEntities: Entity[] = [];
  
  private componentRegistry = new Map<string, number>();
  private nextComponentBit = 0;

  private entityMasks = new Map<Entity, number>();
  private components = new Map<Entity, Map<string, Component>>();
  
  private systems: System[] = [];

  private getComponentBit(componentName: string): number {
    let bit = this.componentRegistry.get(componentName);
    if (bit === undefined) {
      if (this.nextComponentBit >= 32) {
         throw new Error("Max 32 component types supported with current bitmask implementation.");
      }
      bit = 1 << this.nextComponentBit++;
      this.componentRegistry.set(componentName, bit);
    }
    return bit;
  }

  clear(): void {
    this.activeEntities = [];
    this.components.clear();
    this.entityMasks.clear();
    this.nextEntityId = 1;
  }

  createEntity(): Entity {
    const entity = this.nextEntityId++;
    this.activeEntities.push(entity);
    this.components.set(entity, new Map());
    this.entityMasks.set(entity, 0);
    return entity;
  }

  destroyEntity(entity: Entity): void {
    const index = this.activeEntities.indexOf(entity);
    if (index !== -1) {
      this.activeEntities.splice(index, 1);
    }
    this.components.delete(entity);
    this.entityMasks.delete(entity);
  }

  addComponent<T extends Component>(entity: Entity, component: T): void {
    const entityComponents = this.components.get(entity);
    if (entityComponents) {
      const name = component.constructor.name;
      entityComponents.set(name, component);
      
      const bit = this.getComponentBit(name);
      const mask = this.entityMasks.get(entity) || 0;
      this.entityMasks.set(entity, mask | bit);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getComponent<T extends Component>(entity: Entity, componentClass: new (...args: any[]) => T): T | undefined {
    const entityComponents = this.components.get(entity);
    if (entityComponents) {
      return entityComponents.get(componentClass.name) as T | undefined;
    }
    return undefined;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  removeComponent<T extends Component>(entity: Entity, componentClass: new (...args: any[]) => T): void {
    const entityComponents = this.components.get(entity);
    if (entityComponents) {
      const name = componentClass.name;
      if (entityComponents.has(name)) {
        entityComponents.delete(name);
        
        const bit = this.getComponentBit(name);
        const mask = this.entityMasks.get(entity) || 0;
        this.entityMasks.set(entity, mask & ~bit);
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  hasComponent<T extends Component>(entity: Entity, componentClass: new (...args: any[]) => T): boolean {
    const name = componentClass.name;
    const bit = this.componentRegistry.get(name);
    if (bit === undefined) return false;
    
    const mask = this.entityMasks.get(entity) || 0;
    return (mask & bit) === bit;
  }

  /**
   * Retorna todas as entidades que possuem a lista de componentes informada.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  query(...componentClasses: (new (...args: any[]) => Component)[]): Entity[] {
    let queryMask = 0;
    for (const cls of componentClasses) {
      queryMask |= this.getComponentBit(cls.name);
    }

    if (queryMask === 0) {
      return [...this.activeEntities];
    }

    const result: Entity[] = [];
    const len = this.activeEntities.length;
    for (let i = 0; i < len; i++) {
      const entity = this.activeEntities[i];
      const mask = this.entityMasks.get(entity) || 0;
      if ((mask & queryMask) === queryMask) {
        result.push(entity);
      }
    }
    return result;
  }

  addSystem(system: System): void {
    this.systems.push(system);
  }

  update(dt: number): void {
    for (const system of this.systems) {
      system.update(this, dt);
    }
  }
}
