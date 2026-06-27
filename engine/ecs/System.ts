import { World } from './World';

export abstract class System {
  /**
   * Chamado a cada frame.
   * @param world O mundo ECS atual
   * @param dt Delta time em milissegundos
   */
  abstract update(world: World, dt: number): void;
}
