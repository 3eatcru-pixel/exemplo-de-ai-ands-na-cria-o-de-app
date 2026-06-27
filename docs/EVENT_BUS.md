# EVENT BUS & COMUNICAÇÃO (A Ponte)

O `EventBus` é o sistema nervoso central do ecossistema **BeatCru**, responsável por fazer a ponte de comunicação de maneira totalmente desacoplada entre a interface de usuário (o Editor desenvolvido em **Angular**) e o núcleo de simulação do jogo (desenvolvido em **TypeScript** puro).

## Por que um Barramento de Eventos (Event Bus)?

Para que uma engine com editor visual seja escalável e estável, o núcleo do jogo e o framework da UI não devem interferir diretamente no espaço de memória de execução do outro de forma síncrona ou desordenada:
- Se a engine tentasse modificar as propriedades de componentes do Angular diretamente durante o loop principal de simulação de jogo a 60 FPS, isso resultaria em milhares de ciclos de detecção de alterações (Change Detection) síncronos, derrubando drasticamente o desempenho do navegador.
- Se o Angular realizasse mutações arbitrárias no estado do ECS fora da sincronia do Game Loop, poderia causar condições de corrida (race conditions) ou corromper buffers do WebGL2.

## Arquitetura Pub/Sub (Publicador/Assinante)

O `EventBus.ts` (localizado em `/engine/core/EventBus.ts`) implementa um padrão Publisher/Subscriber robusto usando fluxos reativos suportados sob o capô por `rxjs` `Subjects`. Ele define tipos de strings estritamente validados para comandos emitidos pela UI e eventos gerados pela simulação do jogo.

```
       [ Angular UI (Editor) ]
          │              ▲
  START_ENGINE     ENTITY_MOVED
  SPAWN_ENTITY     FPS_UPDATED
          ▼              │
    ┌──────────────────────────┐
    │       EventBus.ts        │
    └──────────────────────────┘
          │              ▲
          ▼              │
       [ Core Engine Runtime ]
```

### 1. Editor para Engine: Comandos (Commands)
Quando o usuário interage com ferramentas na UI do Editor (e.g., clicando em "Play", selecionando um tile, apagando blocos ou inserindo uma nova Entidade), o editor despacha um **Comando** através do barramento. A engine ouve e processa com segurança:

```typescript
import { EventBus } from '@engine/core';

// Na ação da UI do Angular:
EventBus.getInstance().emit('START_ENGINE');
EventBus.getInstance().emit('SPAWN_ENTITY', { name: 'Inimigo_Slime', x: 100, y: 150 });
```

### 2. Engine para Editor: Eventos (Events)
Quando ocorrem alterações dinâmicas internas na simulação (como uma atualização no contador de FPS, detecção de colisões ou movimentação de entidades durante o modo Play), o núcleo despacha um **Evento** assíncrono. O Editor Angular escuta estes eventos e altera os Signals correspondentes para refletir os valores na UI visual:

```typescript
import { EventBus } from '@engine/core';

// No ciclo interno de um System da Engine:
EventBus.getInstance().emit('ENTITY_UPDATED', { id: currentEntityId, state: 'walking' });
```

## Diretrizes Práticas de Comunicação

1. **Desacoplamento de Elementos do DOM:** Nunca transmita referências de elementos da árvore HTML (como o elemento Canvas ou divs secundárias) pelo EventBus. Mantenha os payloads compostos exclusivamente por dados puros (POJOs), IDs e vetores simples.
2. **Transferência de IDs sobre Instâncias:** Prefira sempre trafegar apenas o ID da entidade (e.g., `{ id: 12 }`) em vez de enviar a instância completa da classe `Entity` ou seus componentes. Isso garante a herança limpa do padrão de persistência de dados.
3. **Throttling e Limitação de Frequência:** Eventos de alteração de posição física contínuos no modo de execução em tempo real (`ENTITY_MOVED`) não devem disparar atualizações de UI no Angular a cada frame para evitar gargalos. Em vez disso, limite (debounce) a notificação de posicionamento a eventos de fim de movimentação, ou faça com que o editor realize leituras pontuais apenas para a entidade focada no Inspector.
