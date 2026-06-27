# ADR-002: Renderer 2D (WebGL2)

## Problema
O editor Angular atual renderiza o Tilemap através de uma API simples do Canvas2D. Para a Runtime da Engine alcançar performance retro em 60fps constantes para milhares de tiles e sprites, e suportar partículas e shaders, precisamos de uma arquitetura de renderização otimizada.

## Opções
1. Canvas2D API.
2. PixiJS (Renderer externo).
3. WebGL2 customizado focado em pixel art.
4. WebGPU.

## Decisão
Criar um Renderizador Customizado usando **WebGL2** primariamente, com arquitetura em batching, deixando portas abertas para **WebGPU**.

## Motivo
O Canvas2D não aguenta milhares de sprites com pós-processamento, e usar frameworks externos como PixiJS foge do escopo de criar a nossa engine governável (e adiciona dezenas de bibliotecas desnecessárias). WebGL2 atende bem 99% dos dispositivos atuais, sendo ideal para desenhar quads em batch (Tilemaps e Sprites).

## Consequências
- A criação de Shaders (vertex e fragment) e gerenciamento de buffers será manual.
- Precisamos implementar um `SpriteBatcher` eficiente para reduzir draw calls.

