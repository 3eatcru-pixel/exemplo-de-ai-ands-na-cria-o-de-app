# PROJECT MAP

<!-- ANDS_META
{
  "domain": "architecture_map",
  "author": "3eatCru"
}
-->

## 🗺️ Mapa de Territórios do Repositório

O ecossistema da **BeatCru Engine** está estruturado de forma a separar o motor de simulação de alta fidelidade (runtime) da interface do editor de desenvolvimento (Angular frontend).

---

## 📂 Diretórios Físicos Principais

```text
/
├── .ai/                       # Cérebro cognitivo persistente (ANDS Protocol)
├── cli/                       # Comandos e ferramentas do desenvolvedor (ANDS CLI)
├── docs/                      # Documentação de governança, arquitetura e RFCs
├── engine/                    # O Núcleo do Jogo (TypeScript Puro, sem Framework)
│   ├── animation/             # Sistema de animação por quadros
│   ├── audio/                 # Web Audio API de baixo nível
│   ├── core/                  # ECS Core (World, Entity, System, Query, Components)
│   ├── input/                 # Controle de Keyboard, Mouse, Touch e Gamepad
│   ├── physics/               # Spatial Grid, SAT Collision, Impulse Solver
│   ├── renderer/              # WebGL2 Batching Renderer, Shaders GLSL ES 3.00
│   ├── tilemap/               # Chunked Tilemap Engine (lazy allocated Int32Arrays)
│   └── utils/                 # Exporters, Importers, ZIP packaging, JSON Serialization
├── public/                    # Assets estáticos para o compilador
└── src/                       # Workspace UI Frontend (Angular 21 Standalone)
    ├── app/
    │   ├── app.ts             # Shell do Editor
    │   ├── panels/            # Painéis Visuais (Inspector, Palette, Assets, Hierarchy)
    │   └── services/          # Serviços do Editor e EventBus
    └── main.ts                # Bootstrap do Editor Angular (Zoneless)
```

---

## 🧬 Mapeamento Lógico de Módulos (ANDS Modules)

### 1. `CoreECS`
- **Território:** `/engine/core/*`
- **Dependências:** Nenhuma.
- **Função:** Gerenciar a criação de entidades, registro de componentes dinâmicos e ciclos de atualização dos sistemas lógicos.

### 2. `WebGLRenderer`
- **Território:** `/engine/renderer/*`
- **Dependências:** `CoreECS` (para leitura de Transform e Sprites)
- **Função:** Compilação de shaders, buffers de vértices intercalados, agrupamento (batching) e Y-sorting de sprites na GPU.

### 3. `PhysicsEngine`
- **Território:** `/engine/physics/*`
- **Dependências:** `CoreECS`
- **Função:** Broadphase (Spatial Hash Grid), Narrowphase (SAT), Resolução de impulso físico, correção posicional e colisões com blocos do cenário.

### 4. `ChunkedTilemap`
- **Território:** `/engine/tilemap/*`
- **Dependências:** Nenhuma.
- **Função:** Gerenciamento esparso de memória de terreno por chunks de 32x32 representados em buffers binários de `Int32Array`.

### 5. `InputState`
- **Território:** `/engine/input/*`
- **Dependências:** Nenhuma.
- **Função:** Polling de dispositivos de entrada física, mapeamento de flancos (keydown/up) e conversão de coordenadas para a resolução virtual de pixel art.

### 6. `AudioEngine`
- **Território:** `/engine/audio/*`
- **Dependências:** Nenhuma.
- **Função:** Sistema Web Audio API isolado para controle dinâmico de efeitos e som ambiente.

### 7. `EditorBridge`
- **Território:** `/src/app/services/EventBus.ts`
- **Dependências:** `CoreECS`, `WebGLRenderer`
- **Função:** Barramento de comunicação assíncrono acoplado fracamente que transporta eventos bidirecionais entre a UI Angular e a Engine física em tempo real.
