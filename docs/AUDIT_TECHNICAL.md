# Auditoria Técnica Completa — BeatCru Engine

Esta auditoria detalha o estado técnico atual do código da engine, focando na arquitetura interna de cada módulo, gargalos de performance, acoplamento com o Angular (Editor) e os próximos passos para escalabilidade.

## 1. Módulo: ECS (Entity Component System)

**Arquivo:** `engine/ecs/World.ts`

**Estado Atual:**
- Implementação ingênua (Naive ECS). Entidades são representadas como números (`Set<Entity>`) e os componentes são armazenados em mapas aninhados (`Map<Entity, Map<string, Component>>`).

**Riscos e Gargalos de Performance:**
- **Pesquisa Lenta (O(N)):** O método `getEntitiesWith(components: string[])` itera sobre **todas** as entidades do mundo e verifica a existência de cada componente usando mapas. Em um jogo com 10.000 entidades, chamar isso em todo frame dentro dos `Systems` vai derrubar o framerate.
- **Falta de Cache Locality:** Os componentes estão dispersos em mapas (objetos no heap), o que destrói a otimização de cache L1/L2 do processador.

**Solução Recomendada:**
1. **Bitmasks (Fase 1):** Associar um ID numérico a cada tipo de componente e usar uma máscara de bits (Bitmask) para cada Entidade. Assim, a verificação `getEntitiesWith` vira uma operação bitwise ultra-rápida (`entityMask & systemMask === systemMask`).
2. **Archetypes / SoA (Structure of Arrays) (Fase 2):** Agrupar entidades com a mesma assinatura de componentes em arrays contíguos de memória (`Float32Array`).

---

## 2. Módulo: Física e Colisão

**Arquivo:** `engine/physics/PhysicsSystem.ts`

**Estado Atual:**
- Integração Euler básica para velocidade e gravidade.
- Colisão AABB (Axis-Aligned Bounding Box) simples e funcional.

**Riscos e Gargalos de Performance:**
- **Complexidade O(N²):** O sistema itera sobre todas as entidades e, para cada uma, itera sobre *todas as outras entidades* para checar colisões. Se houver 1.000 balas na tela, são 1.000.000 de checagens por frame.
- **Resolução Estática Falha:** A resolução de colisão apenas "empurra" a entidade para trás. Em altas velocidades, objetos podem atravessar paredes (Tunneling).

**Solução Recomendada:**
1. **Broadphase Spatial Partitioning:** Implementar um **Spatial Hash Grid** ou um **QuadTree**. O sistema primeiro descobre quais entidades estão na mesma "célula" do mapa, e só checa AABB entre elas.
2. **Sweep AABB (Continuous Collision Detection):** Para evitar que entidades atravessem blocos em altas velocidades (balas, por exemplo), calcular a colisão baseada na linha de trajetória (Sweep) em vez da posição estática final.

---

## 3. Módulo: Renderização

**Arquivo:** `engine/renderer/WebGLRenderer.ts`

**Estado Atual:**
- WebGL2 puro.
- Uso de **Batch Rendering**: muito eficiente, enviando instâncias massivas em um único `gl.drawElements`. Usa `bufferSubData`, que é a maneira correta de atualizar dados sem recriar buffers.

**Pontos Fortes:**
- Excelente base. O shader e a estrutura de interleaved data (x, y, u, v, color) já estão perfeitos para jogos 2D 16-bits.

**Melhorias e Riscos:**
- **Recriação do Batch:** A matriz de transformação (`glMatrix.mat4`) está sendo calculada individualmente para cada sprite usando `translate/rotate/scale` na CPU a cada frame, o que aloca objetos e consome muito processamento.
- **Culling Inexistente:** Todos os sprites da cena entram no batch, mesmo aqueles que estão completamente fora da visão da câmera.
- **Solução:** Checar a interseção do AABB do sprite com o AABB da câmera (View Frustum Culling) antes de enviá-lo para a array do WebGL.

---

## 4. Módulo: Tilemap

**Arquivo:** `engine/tilemap/ChunkedTilemap.ts`

**Estado Atual:**
- Sistema de Chunks estruturado. A memória é dividida em matrizes menores de tiles, como no Minecraft ou Terraria.

**Gargalos de Performance:**
- **Renderização Lenta:** O `render()` atual está iterando sobre todos os chunks da memória e desenhando "tile por tile" através de primitivas abstratas do Renderer.
- **Overdraw:** A engine está desenhando até os blocos vazios e os que estão fora da tela.

**Solução Recomendada:**
1. **Camera Culling:** Só invocar o `render()` nos chunks que cruzam com as coordenadas atuais da câmera.
2. **Chunk Baking (FBO / Cache):** Os tiles estáticos não se movem. Em vez de desenhar 1.024 tiles toda vez, desenhe-os **uma única vez** em um canvas ou textura em cache (Framebuffer / OffscreenCanvas) e renderize a textura final do chunk inteiro como se fosse apenas 1 grande imagem.

---

## 5. Acoplamento: Angular (Editor) ↔ TypeScript (Engine)

**Arquivo:** `src/app/app.ts`

**Estado Atual:**
- Altamente acoplado. O arquivo `app.ts` tem mais de 700 linhas. Ele possui toda a UI do editor e, simultaneamente, instancia diretamente os objetos do núcleo: `new World()`, `new GameLoop()`, `new WebGLRenderer()`.
- Variáveis locais da classe do Angular são as que detêm o estado primário da scene (como `entitiesList()`).

**Riscos Críticos:**
- Impossível exportar o jogo. Se o Angular é o "dono" do `GameLoop`, o jogo gerado pesará megabytes extras de dependências web (Angular Compiler/Core) e não rodará puro.
- Ciclos do Angular (`ChangeDetection`) podem acidentalmente esbarrar nos 60 FPS da engine, causando "Stutters" violentos.

**Solução Recomendada (O Padrão Bridge):**
A arquitetura precisa urgentemente ser "virada do avesso".
1. A pasta `engine/` precisa de um arquivo de entrada (ex: `BeatCru.ts`) que tenha uma classe que "engolfa" toda a engine (`initialize()`, `start()`, `pause()`, `loadScene()`).
2. O Editor Angular não cria o World ou o GameLoop manualmente. Ele apenas chama `const engine = new BeatCruEngine(canvasElement)`.
3. Tudo deve transitar através de uma mensageria estrita. Implementar o `EventBus` que criei em `EventBus.ts`. Se o Editor quer criar um inimigo, envia: `EventBus.emit('SPAWN', { ... })`.

---

## 6. Qualidade do Código TypeScript

**Estado Atual:**
- O projeto usa Type Checking estrito (`strict: true`), o que é excelente.
- As abstrações `InputState`, `Transform`, `PlayerInput` são bastante idiomáticas e semânticas.

**Pontos de Atenção:**
- Múltiplas alocações aninhadas. (ex: criar objetos literais dentro de loops `for` do GameLoop) vai gerar picos do *Garbage Collector*, o que engasga frames em engines HTML5.

---

## Resumo das Prioridades de Evolução

**Fase 1: Desacoplamento Imediato (Concluído)**
- ✔️ Extraída a instância do `World`, `GameLoop` e `Renderer` de dentro do `app.ts` para a classe `BeatCruEngine.ts`.
- ✔️ Implementado e integrado o `EventBus.ts` para comunicação Engine <-> Angular Editor sem quebras de escopo.

**Fase 2: Otimização Core (Concluído)**
- ✔️ Implementado **Camera Frustum Culling** no renderizador de Entidades em `BeatCruEngine.ts` para descartar sprites fora da tela.
- ✔️ Implementado **Grid Espacial (Spatial Hash)** (`SpatialHashGrid.ts`) na Física e incluída detecção rápida O(1) de vizinhos para evitar o loop O(N²).

**Fase 3: Refatoração do ECS (Concluído)**
- ✔️ Trocado os Mapas aninhados do `World.ts` por **Bitmasks** ultra-rápidas, acelerando as queries (buscas de ECS) de O(N) de iteração de strings para checagens de bits em Arrays diretos.

## Conclusão da Auditoria e Próximos Passos
O BeatCru tem uma fundação formidável. A arquitetura foi refatorada e agora suporta as premissas prometidas: o Renderer está isolado, o ECS usa Bitmasks garantindo velocidade massiva, o Editor (Angular) comunica-se via EventBus e as colisões/rendering são culling-based.

**Próxima Etapa Recomendada (Concluída):**
- ✔️ O gigantesco `app.ts` foi completamente desmembrado em componentes menores (`ModuleSidebarComponent`, `InspectorPanelComponent`, `ToolbarComponent`, e `BottomPanelComponent`), garantindo que a casca (UI) seja escalável, enquanto o coração (BeatCruEngine) roda isolado.
- ✔️ Implementado sistema de **Animação**: Adicionado `Animator.ts` e `AnimationSystem.ts` para permitir reprodução de spritesheets/quadros no GameLoop.
- ✔️ Implementado **Exportador e Importador de Projeto**: Adicionada ferramenta que gera, exporta e carrega (via JSON) toda a hierarquia de entidades e os chunks do Tilemap do mundo, provando que o ECS é serializável.
- ✔️ Implementada a **AudioEngine**: Usa `Web Audio API` para reproduzir sons e músicas através de componentes `AudioSource` de forma não bloqueante usando `AssetManager`.

A Engine agora possui todos os pilares estruturais concluídos com sucesso (Editor Desacoplado, Render Batching, Culling, Física O(1), Serialização, Animação e Áudio).
