# RENDERER & PIPELINE GRÁFICO

O pipeline de renderização da **BeatCru Engine** foi projetado para imitar com fidelidade os recursos e restrições visuais de consoles clássicos de 16-bits (SNES, Mega Drive, Game Boy Advance) e fliperamas dos anos 90, enquanto tira proveito do hardware gráfico moderno através de WebGL2.

## Abstração do Renderizador

A engine implementa uma camada abstrata de renderização através do contrato `Renderer.ts` (localizado em `/engine/renderer/Renderer.ts`). Isso permite que a tecnologia de desenho subjacente seja substituída sem a necessidade de reescrever qualquer lógica do ECS, física ou controle de estados:
- **`WebGLRenderer`:** O renderizador principal, construído em WebGL2 para alto desempenho por aceleração de hardware via GPU.
- **`CanvasRenderer`:** Um renderizador de suporte leve projetado como fallback em ambientes que não possuem acesso conveniente a WebGL.
- **`WebGPURenderer` (Planejado):** Estrutura de suporte futura para a nova API de GPU de baixíssima sobrecarga.

## Batch Rendering (Renderização em Lote)

No WebGL2, alternar o estado do pipeline ou desenhar pequenos objetos um a um (`drawCalls` individuais) causa um estrangulamento severo entre a CPU e a GPU. 

Para resolver isso, a BeatCru utiliza **Batch Rendering**:
1. Agrupa os vértices de dezenas ou centenas de sprites em um único buffer compartilhado contíguo em memória.
2. Atualiza este buffer periodicamente por meio de chamadas eficientes de `gl.bufferSubData()`.
3. Desenha múltiplos elementos em lote de uma única vez através de um único comando de renderização unificado, o que permite manter taxas estáveis de 60 FPS com milhares de sprites na tela.

## Passos do Pipeline Gráfico

A cada ciclo de desenho do loop principal do jogo, o renderizador executa os seguintes passos sequenciais:

1. **Limpeza do Buffer (Clear Buffer):** Limpa os buffers de cores e profundidade da tela com a cor de fundo padrão definida.
2. **Transformação da Câmera:** Aplica as coordenadas de deslocamento da Câmera principal (posicionamento de scroll da tela) e matrizes de projeção ortográfica incorporando fatores de zoom dinâmico.
3. **Parallax Backgrounds (Camadas de Fundo):** Renderiza planos de fundo estáticos ou camadas distantes aplicando fatores multiplicativos de paralaxe (velocidades de rolagem diferenciadas) para criar ilusões de profundidade 2.5D tridimensionais.
4. **Tilemap (Camadas Estáticas):** Renderiza os blocos do mapa divididos em chunks visíveis na tela. Aplica culling de visualização de câmera (View Frustum Culling) para ignorar completamente blocos localizados fora dos limites visíveis.
5. **Entidades Dinâmicas (Sprites):** Desenha os sprites dinâmicos das entidades que possuem os componentes `Sprite` e `Transform`.
6. **Efeitos de Partículas:** Renderiza sistemas de partículas curtos (poeira de pulo, fumaça, faíscas ou explosões) calculados e acumulados na GPU.
7. **Desenho de Interface (HUD / UI):** Renderiza elementos estáticos absolutos em pixels por cima de toda a cena do jogo (como texto de pontuação, vidas, energia) que não sofrem influência de rolagem da câmera do jogo.

## Classificação por Eixo-Y (Y-Sorting)

Para simular profundidade em jogos com visualização isométrica ou top-down, a engine classifica e ordena a renderização das entidades de mesmo nível de profundidade (`z-index`) de acordo com a sua posição no eixo vertical `Y`. 

Entidades localizadas em coordenadas mais baixas na tela são desenhadas por último, fazendo com que apareçam sobrepostas (na frente de) entidades localizadas mais ao topo da cena, simulando com precisão a perspectiva do cenário.
