# DIRETRIZES DE TESTES (Testing Guide)

O ecossistema da **BeatCru Engine** preza pela estabilidade matemática de seus módulos críticos. Como uma ferramenta voltada a jogos e desenvolvimento interativo, o plano de testes é segmentado para isolar as contas do núcleo físico e gráfico das interações visuais da casca do Editor Angular.

## Estratégia Geral de Qualidade

1. **Testes Unitários (Core):** Foco em cálculos isolados de física, ordenação de entidades e serialização de dados de projeto.
2. **Testes de Integração (Bridge):** Verificação do fluxo de comandos bidirecionais transmitidos pelo `EventBus` e carregamento assíncrono de mídia.
3. **Testes de UI e E2E (Editor):** Validação de drag-and-drop de arquivos, pintura de blocos no viewport e painel de propriedades dinâmicas do Inspector.

---

## 1. Testes Unitários de Sistemas ECS e Física

Testes de núcleo são executados em ambiente Node.js puro sem dependência gráfica do WebGL.

### Stubbing do Contexto WebGL:
Ao testar sistemas que invocam métodos de desenho, criamos instâncias de Mock do `Renderer` para isolar chamadas do barramento de GPU:

```typescript
import { Renderer } from '@engine/renderer';

export class MockRenderer extends Renderer {
  emitParticle(): void {}
  updateTime(): void {}
  setCamera(): void {}
  render(): void {}
}
```

### Caso de Teste Exemplo (Colisões AABB via SAT):
```typescript
describe('Collision SAT System', () => {
  it('deve resolver interseções e empurrar corpos de acordo com a massa', () => {
    const world = new World();
    const system = new PhysicsSystem();
    
    // Configura dois corpos se sobrepondo no eixo-X
    const bodyA = world.createEntity();
    world.addComponent(bodyA, new Transform(0, 0));
    world.addComponent(bodyA, new RigidBody(10)); // Massa = 10
    world.addComponent(bodyA, new Collider(0, 0, 32, 32));
    
    const bodyB = world.createEntity();
    world.addComponent(bodyB, new Transform(20, 0)); // Sobreposição de 12px
    world.addComponent(bodyB, new RigidBody(0));  // Massa Infinita (Estático)
    world.addComponent(bodyB, new Collider(0, 0, 32, 32));
    
    system.update(world, 16.67); // Executa um frame a 60 FPS
    
    const transA = world.getComponent(bodyA, Transform)!;
    expect(transA.x).toBeLessThan(0); // Corpo A deve ter sido empurrado para a esquerda
  });
});
```

---

## 2. Testes de Regressão de Componentes do Editor (Angular)

Componentes de UI Standalone do Angular são validados utilizando as utilidades nativas do `@angular/core/testing`:

```typescript
import { TestBed } from '@angular/core/testing';
import { InspectorPanelComponent } from './inspector-panel.component';

describe('InspectorPanelComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InspectorPanelComponent]
    }).compileComponents();
  });

  it('deve exibir apenas as propriedades correspondentes aos componentes ativos da entidade', () => {
    const fixture = TestBed.createComponent(InspectorPanelComponent);
    const component = fixture.componentInstance;
    
    // Simula a seleção de uma entidade com apenas o componente Name ativo
    fixture.componentRef.setInput('selectedEntityId', 42);
    // ... validação de amostragem na árvore do DOM
  });
});
```

## 3. Testes de Performance (Benchmarks de Loop)

Para validar restrições de overhead de memória e CPU:
- Monitoramento regular de alocações aninhadas no loop crítico usando a API do Chrome DevTools (`Performance.measure()`).
- Coleta de taxas estáveis de quadros (FPS) em cenas de teste sintéticas populadas com mais de 10.000 entidades simultâneas para certificar o funcionamento correto do agrupamento de buffers (Batching) no WebGL2.
