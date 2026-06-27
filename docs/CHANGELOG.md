# CHANGELOG

## [0.0.1] - 2026-06-26
### Adicionado
- Sistema de Governança e Diretrizes de Inteligência Artificial (`.ai/`).
- Documentação inicial, incluindo ADRs e Roadmaps.
- Implementação do Core ECS (Entity Component System) nativo com Bitmasks para query hiper-rápida.
- Renderização via WebGL2 isolada e robusta com Batch Rendering.
- Sistema de Física (`RigidBody`, `Collider`, `PhysicsSystem`) e colisão otimizada com Spatial Hash Grid.
- Substituído `CanvasRenderer` por `WebGLRenderer` no Editor (Angular).
- Desacoplamento da Engine do framework UI usando a classe `BeatCruEngine` e o `EventBus`.
- Culling de Câmera (View Frustum) para o Tilemap e Entidades, garantindo que o WebGL só processe o que for visível.
- Interface do Editor refatorada com componentes granulares do Angular 21: `ModuleSidebarComponent`, `InspectorPanelComponent`, `ToolbarComponent`, `BottomPanelComponent`.
- Sistema de **Animação** com `Animator` e `AnimationSystem`.
- **ProjectExporter** e **ProjectImporter** permitindo serializar e desserializar todo o ECS e Tilemaps para o disco via arquivos `.json`.
- **AudioEngine** nativa construída usando a `Web Audio API` e suportando o componente **AudioSource** com carregamento otimizado de buffers via `AssetManager`.
- **Command Pattern (Undo/Redo)** no Editor: Integrado `CommandHistory` para gerenciar estado, suportando `TileBatchCommand` para refazer edições contíguas no Tilemap.
- **Exportação Web (HTML5)**: Adicionada função que gera um index.html embutido (ainda sem o core JS, mas injetando o JSON serializado) permitindo standalone player.
- **Partículas em GPU**: Criado `ParticleRenderer` para processar e atualizar fisicamente milhares de partículas diretamente no Shader de Vértice em WebGL (sem custo no CPU loop) com o componente `ParticleEmitter`.
- **UI In-Engine**: Criado `UISystem`, `UIButton`, e `UIElement` permitindo desenhar botões e texto inteiramente em WebGL sem depender de HTML DOM, com suporte completo a leitura do mouse (Hover/Click) pelo input.
- **Colisões Poligonais**: Adicionado suporte ao algoritmo SAT (Separating Axis Theorem) no `PhysicsSystem` e visualizador de AABB/Polígonos no loop de debug via `WebGLRenderer.drawLine`.
- **Gamepad e D-Pad**: Atualizado o `InputState` e `PlayerControllerSystem` para ler mapeamentos de Joystick (analógico duplo e botões) através da API Gamepad nativa.
- **Multi-touch**: Adicionado suporte para TouchEvents no `InputState`, permitindo rastreamento de toques simultâneos via ID do touch (essencial para botões virtuais mobile).
- **Exportação Android Nativa**: Implementado `AndroidExporter` que gera um pacote ZIP pronto para Capacitor (Cordova) com estrutura completa de deploy mobile, integrado a um novo botão na `Toolbar`.
- **Física de Corpo Rígido Avançada**: O `PhysicsSystem` agora implementa resolução completa de colisão entre entidades usando MTV (Minimum Translation Vector) do SAT, aplicando Impulsos de momento, fricção e restituição de energia em corpos dinâmicos.

