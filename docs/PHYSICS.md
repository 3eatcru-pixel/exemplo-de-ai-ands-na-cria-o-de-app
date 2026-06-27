# SISTEMA DE FÍSICA E COLISÃO

O núcleo de física da **BeatCru Engine** é construído do zero em TypeScript puro, dispensando bibliotecas externas pesadas e garantindo foco absoluto em precisão retro e escalabilidade estruturada. Ele opera integrado ao pipeline do ECS através do `PhysicsSystem.ts`.

## Abordagem de Detecção de Colisão

O motor emprega uma técnica híbrida baseada em duas fases principais de detecção para gerenciar colisões de forma eficiente:

### 1. Broadphase: Spatial Hash Grid (Grade de Hash Espacial)
Para evitar o terrível gargalo de checagem quadrática $O(N^2)$ (onde cada entidade é comparada contra todas as outras na cena), o `PhysicsSystem` utiliza um **Spatial Hash Grid** (`SpatialHashGrid.ts`) com células de tamanho configurável (padrão: $64 \times 64$ pixels):
- Cada entidade possuindo componentes `Collider` e `Transform` é registrada dinamicamente nas células da grade que ela intercepta.
- Na fase de checagem, o sistema faz consultas rápidas $O(1)$ de proximidade para obter apenas as entidades vizinhas que ocupam o mesmo bloco de espaço espacial, diminuindo a complexidade de processamento para $O(N)$ em condições normais de jogo.

### 2. Narrowphase: Teorema dos Eixos Separadores (SAT)
Uma vez que dois vizinhos potenciais são identificados, o sistema executa o algoritmo **SAT (Separating Axis Theorem)** (`SAT.ts`) para realizar testes precisos de sobreposição geométrica:
- Suporta colisões precisas de caixas alinhadas por eixos (AABB) e polígonos convexos genéricos arbitrários (através de listas de vértices/pontos definidos no `Collider`).
- Retorna o vetor de penetração mínima (**MTV - Minimum Translation Vector**), composto pela normal da colisão e a magnitude da sobreposição (`overlap`).

---

## Resolução Física

Quando uma colisão é confirmada na Narrowphase, o sistema inicia a resolução física dividida em duas correções fundamentais:

### 1. Correção Posicional (Penetração)
Para evitar o efeito indesejado de "sinking" (entidades afundando ou tremendo umas dentro das outras), as posições no componente `Transform` de ambas as entidades são corrigidas proporcionalmente às suas massas inversas:

$$\text{Correção} = \text{Normal} \times \text{Overlap} \times \frac{\text{Massa Inversa da Entidade}}{\text{Soma das Massas Inversas}}$$

- Entidades estáticas ou cinemáticas possuem massa infinita (massa inversa = 0) e não sofrem deslocamento corretivo.

### 2. Resolução por Impulso (Velocidades)
Calcula e aplica impulsos instantâneos nos corpos com base nos fatores de restituição (coeficiente de elasticidade/ricochete):

- Determina a velocidade relativa ao longo da normal de colisão.
- Se as entidades estiverem se distanciando, a resolução é abortada.
- Computa o escalar do impulso $J$ aplicando a conservação de momentum linear e ajusta os vetores de velocidade física do `RigidBody` correspondentemente.

---

## Integração com Tilemaps

O sistema realiza testes diretos de antecipação contra as coordenadas do `ChunkedTilemap` para colisões sólidas com o cenário:
- **Separação por Eixos:** Verifica colisões antecipadamente testando o eixo X e, em seguida, o eixo Y de forma isolada.
- Se o movimento em um eixo resultar em sobreposição com um bloco sólido mapeado no tilemap, a velocidade do `RigidBody` naquele eixo correspondente é zerada imediatamente, enquanto o outro eixo continua livre (permitindo deslizar suavemente por paredes verticais ou horizontais).
