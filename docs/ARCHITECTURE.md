# ARCHITECTURE - Visão Geral

A arquitetura da BeatCru é baseada na separação estrita e inegociável entre:

1. **A Ferramenta (Editor):** Escrita em Angular 21, baseada em TypeScript e CSS (Tailwind). Roda as barras laterais, o inspetor de propriedades, a UI.
2. **O Coração (Engine):** Agnostica de framework, escrita em puro TypeScript e WebGL2. Executa a lógica do jogo (Game Loop), o render, e gerencia o Entity Component System.

## O Padrão Bridge (A Ponte)

O Editor **nunca** modifica o estado interno da engine diretamente (ex: `engine.world.entities.push()`). Ele apenas:
- Observa via polling (no método `refreshUI()` do Angular que roda periodicamente).
- Executa ações via Invocação de Métodos isolados (`engine.getFps()`, `ProjectImporter.importWorld()`) ou via `EventBus` global.

O arquivo principal que representa a Engine para o Angular é o `BeatCruEngine.ts`.
O Angular é representado pelo `app.ts` (e seus componentes granulares, como `InspectorPanelComponent`).
The BeatCru Engine uses a strictly decoupled architecture, separating the tooling (Editor) from the runtime (Engine).

## High-Level Diagram

```text
┌──────────────────────────────────────────────┐
│                                              │
│               ANGULAR EDITOR                 │
│         (UI, Panels, State, Assets)          │
│                                              │
└──────────────────────┬───────────────────────┘
                       │
             [ EVENT / COMMAND BUS ]
                       │
┌──────────────────────┴───────────────────────┐
│                                              │
│                 CORE ENGINE                  │
│               (Pure TypeScript)              │
│                                              │
│   ┌──────────────┐       ┌───────────────┐   │
│   │   GameLoop   │◄─────►│      ECS      │   │
│   └──────┬───────┘       └───────┬───────┘   │
│          │                       │           │
│   ┌──────▼───────┐       ┌───────▼───────┐   │
│   │   Systems    │       │   Renderer    │   │
│   │ (Physics,    │       │ (WebGL/Canvas)│   │
│   │  Input, AI)  │       └───────┬───────┘   │
│   └──────────────┘               │           │
└──────────────────────────────────┼───────────┘
                                   │
                           [ HTML CANVAS ]
```

## 1. The Editor Layer
- **Tech Stack:** Angular 21, Tailwind CSS.
- **Responsibility:** Provides the visual interface for developers to build games. Manages workspace state, file system interactions, tool selection, and property inspectors.
- **Rules:** The Editor must never directly invoke Engine frame loops. It communicates via the Event Bus or by requesting structural changes (like spawning an entity).

## 2. The Engine Layer
- **Tech Stack:** TypeScript (Framework Agnostic), WebGL/Canvas APIs.
- **Responsibility:** Handles all runtime logic. Runs the 60 FPS `GameLoop`, processes physics via the `PhysicsSystem`, updates entities via ECS, and pushes pixels via the `Renderer`.
- **Rules:** The Engine must never know about Angular. It cannot import `@angular/core` or any UI dependencies. It must be able to run independently when bundled for a final game export.

## 3. The Bridge
- Described in `ENGINE_EDITOR_COMMUNICATION.md`.
- Relies on an `EventBus` (`engine/core/EventBus.ts`) to dispatch commands downwards and bubble events upwards.