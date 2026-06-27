# DIRETRIZES DE PERFORMANCE E OTIMIZAÇÃO

A **BeatCru Engine** foi estruturada desde o primeiro dia sob premissas severas de desempenho para garantir taxas constantes de **60 FPS** em qualquer navegador moderno. Esta documentação compila as principais estratégias de otimização implementadas no núcleo.

## 1. WebGL2 Batch Rendering (Renderização em Lote)
No contexto WebGL, chamadas individuais de desenho (`drawCalls`) criam gargalos severos de comunicação entre o processador (CPU) e a placa gráfica (GPU):
- **Otimização:** A engine agrupa geometrias de até 2.000 sprites em um único buffer contínuo de vértices (`Float32Array`).
- **Buffer Dinâmico:** Atualizações de transformações de posição e coordenadas UV são injetadas de uma única vez via `gl.bufferSubData()`, reduzindo o número total de chamadas de desenho por frame para menos de 5 em condições ideais.

## 2. Redução de Sobrecarga do Coletor de Lixo (Garbage Collector)
A alocação dinâmica de memória no JavaScript (uso de `new`, criação de objetos literais `{}` ou arrays `[]`) dentro de rotinas que executam a 60 vezes por segundo força o navegador a acionar o Garbage Collector periodicamente, gerando engasgos abruptos ("stutters"):
- **Otimização:** Vetores e matrizes matemáticas (usando `gl-matrix`) são instanciados uma única vez na inicialização de propriedades e reutilizados por referência nos loops usando modificações *in-place* (ex: `vec2.add(out, a, b)`).
- **Sem Closures quentes:** Evitamos o escopo de closures e funções anônimas em funções chamadas repetidamente dentro de `update()` ou `render()`.

## 3. View Frustum Culling (Descarte fora da Câmera)
Processar entidades gráficas ou chunks de terreno invisíveis consome ciclos valiosos de processamento:
- **Otimização:** O renderizador calcula as coordenadas de fronteira visíveis da câmera (View Frustum). Antes de enviar dados para o batch do WebGL, uma checagem rápida de intersecção de AABB é efetuada. Sprites ou blocos fora do limite da tela são totalmente descartados de forma instantânea.

## 4. Spatial Hash Grid (Grade Espacial O(1))
A detecção de colisão tradicional baseia-se em comparações completas $O(N^2)$, inviável para jogos com centenas de elementos dinâmicos:
- **Otimização:** Substituímos por um **Spatial Hash Grid** que organiza entidades em células indexadas $64 \times 64$ pixels. O sistema executa testes precisos apenas entre entidades que dividem a mesma célula no frame atual, mantendo as checagens com complexidade média $O(1)$.

## 5. Angular Zoneless Reactivity
O framework Angular tradicionalmente monitora o estado do navegador através do `zone.js`, interceptando todos os eventos assíncronos e redesenhando a tela inteira a cada frame:
- **Otimização:** O Editor BeatCru foi configurado de forma **Zoneless** (sem zone.js). A reatividade e as atualizações de interface são baseadas estritamente em **Angular Signals** e atualizações granulares de template. O ciclo de execução do jogo roda de forma isolada do loop de detecção do Angular, garantindo estabilidade absoluta.
