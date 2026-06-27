# SISTEMA DE TILEMAP (Chunks)

O sistema de Tilemap da **BeatCru Engine** (`ChunkedTilemap.ts`) foi arquitetado de forma semelhante a grandes jogos de exploração retrô de mundo aberto (como Terraria e Minecraft), permitindo mapas conceitualmente infinitos sem sobrecarregar a memória do navegador.

## O Que é um Chunk?

Em uma abordagem tradicional ingênua, um mapa é armazenado como uma única matriz bidimensional gigante (ex: $10000 \times 10000$ tiles). Isso causa problemas críticos:
- Consumo massivo e contínuo de RAM, mesmo que a maior parte do mundo esteja vazia ou inexplorada.
- Lentidão em rotinas de serialização e carregamento de arquivos.

A BeatCru resolve isso dividindo o mundo em **Chunks** (Pedaços menores contíguos):
- O tamanho padrão de cada Bloco (Tile) é $16 \times 16$ pixels (tileSize).
- O tamanho de cada Chunk padrão é de $32 \times 32$ tiles (chunkSize), cobrindo uma área de $512 \times 512$ pixels.

## Alocação Sob Demanda (Lazy Allocation)

Os chunks são armazenados de forma esparsa dentro de um mapa chave-valor `Map<string, Int32Array>()`, onde a chave identifica as coordenadas globais de chunk (e.g., `"0,0"`, `"-1,2"`):
- **Otimização de Memória:** Se um bloco for pintado em uma coordenada distante do vazio, apenas o chunk que abriga aquela posição será alocado fisicamente em memória.
- **Typed Arrays Rápidas:** Cada chunk ativo é representado internamente por uma única array binária tipada `Int32Array(32 * 32 = 1024 itens)`. Isso garante acesso direto a nível de ponteiro e máxima economia de consumo de RAM.

## Mapeamento de Coordenadas

O cálculo matemático para mapear uma coordenada lógica global $(X, Y)$ de bloco para um chunk e sua respectiva posição local interna dentro do array do chunk segue a seguinte lógica:

### 1. Determinar o ID do Chunk Global:
$$cx = \lfloor x / \text{chunkSize} \rfloor$$
$$cy = \lfloor y / \text{chunkSize} \rfloor$$

### 2. Determinar o Índice Local Interno do Chunk:
$$lx = ((x \pmod{\text{chunkSize}}) + \text{chunkSize}) \pmod{\text{chunkSize}}$$
$$ly = ((y \pmod{\text{chunkSize}}) + \text{chunkSize}) \pmod{\text{chunkSize}}$$

### 3. Índice Unidimensional do Buffer Linearizado:
$$\text{Index} = lx + ly \times \text{chunkSize}$$

Este mapeamento robusto lida de forma transparente com coordenadas negativas do mapa (tiles localizados à esquerda ou acima do ponto inicial do mundo $(0,0)$).

---

## Culling e Otimização de Desenho

Durante a renderização do Tilemap:
- O loop de renderização do `WebGLRenderer` faz interseções matemáticas rápidas e descarta chunks inteiros que estão fora da visão do visor da câmera (View Frustum Culling).
- Apenas os chunks e blocos visíveis dentro da área limite da tela são desenhados de forma agrupada por quadro, resultando em desempenho ultrarrápido mesmo em mundos imensos.
