# ENGINE (O Núcleo)

A pasta `/engine` contém todo o runtime da **BeatCru Engine**. Nela não existe nenhum acoplamento com o framework Angular ou com o DOM do navegador. Todo o processamento gráfico, físico, sonoro e lógico roda puro através de APIs nativas do HTML5 (Canvas, WebGL2, Web Audio API) sob um Game Loop determinístico.

## Pilares de Arquitetura

1. **ECS (Entity-Component-System) de Alta Performance:**
   - **Entidades:** IDs numéricos simples gerenciados em um `Set` de forma leve.
   - **Componentes:** Sacos puros de dados sem lógica associada (e.g., `Transform`, `Sprite`, `RigidBody`).
   - **Sistemas:** Onde reside toda a lógica funcional. Operam sobre as entidades que atendem a uma assinatura específica (e.g., `PhysicsSystem`, `CameraSystem`, `AnimationSystem`).
   - **Bitmasks:** O `World.ts` realiza consultas (queries) extremamente rápidas traduzindo tipos de componentes em inteiros mapeados por bits, evitando varreduras lentas por strings ou mapeamentos aninhados complexos.

2. **Game Loop Determinístico:**
   - O `GameLoop.ts` mantém uma taxa constante e previsível de atualização física e de lógica (`update()` com delta fixed-step) separada do ritmo de desenho da tela (`render()`), garantindo que o jogo se comporte de forma idêntica em telas de 60Hz, 120Hz ou 144Hz.

3. **Abstração do Renderizador (Renderer Bridge):**
   - A engine interage com o desenho de tela através da classe abstrata `Renderer`. Isso permite alternar entre `WebGLRenderer`, `CanvasRenderer` ou futuros renderizadores (como `WebGPURenderer`) de forma transparente para a lógica do jogo.

4. **Abordagem Orientada a Dados (Data-Oriented Design):**
   - Evita cadeias profundas de herança orientada a objetos (OOP) em favor de vetores estruturados e arrays contíguos (`TypedArrays` no renderizador) para otimização de localidade de cache e redução de sobrecarga de memória.

## Estrutura de Diretórios e Módulos Principais

- **`engine/core/`**: Elementos fundamentais do ciclo de vida, como o `GameLoop.ts` e componentes básicos (`Transform`, `Name`, `Animator`).
- **`engine/ecs/`**: O motor ECS, incluindo gerenciamento de entidades (`Entity`), classes base (`Component`, `System`) e o gerenciador central de estado (`World`).
- **`engine/physics/`**: O sistema de simulação de movimento, colisões AABB (Axis-Aligned Bounding Box), integração Euler e otimização de proximidade espacial baseada em **Spatial Hash Grid** (`SpatialHashGrid.ts`).
- **`engine/renderer/`**: A abstração e implementação do renderizador em lotes (**WebGL2 Batch Renderer**). Inclui o controle de câmeras com suavização, limites de tela e zonas mortas (`Camera`, `CameraSystem`), renderização eficiente de partículas e frustum culling.
- **`engine/input/`**: Polling de teclado, mouse e suporte a controles de forma amigável ao jogo.
- **`engine/tilemap/`**: Manipulação e desenho de mapas gigantes usando um sistema baseado em chunks para carregar e renderizar apenas o que está próximo da visão do jogador.
- **`engine/assets/`**: O gerenciador de recursos e cache (`AssetManager.ts`). Carrega, decodifica e armazena texturas, clipes de som e arquivos de configuração JSON.
- **`engine/audio/`**: Motor de som nativo construído sobre a `Web Audio API` para reproduzir SFX e música com canais de ganho independentes.
- **`engine/utils/`**: Exportadores de projeto para Web e Android.

## Restrições e Boas Práticas de Performance

- **Evitar Alocação Dinâmica no Loop:** Minimizar a criação de objetos (`{}`, `[]`, novos vetores `vec2.create()`) dentro do loop de `update()` ou `render()` para evitar picos de Garbage Collector do JavaScript, mantendo a taxa de quadros a 60 FPS constantes.
- **View Frustum Culling:** Sempre filtrar entidades e tiles fora da tela antes de enviá-los ao pipeline de WebGL2.
- **Baking de Elementos Estáticos:** Chunks do tilemap estáticos devem ser consolidados ou renderizados em lote único sempre que possível.
