# ADR-004: Sistema ECS (Entity Component System)

## Problema
Precisamos de um sistema para gerenciar as entidades e a lógica do jogo (física, renderização, inteligência artificial) de forma escalável, isolada e com alta performance, típica de engines retrô.

## Opções
1. Usar uma biblioteca ECS pronta (como `bitecs`).
2. Criar uma engine ECS própria em TypeScript.

## Decisão
Criar uma **Engine ECS própria**.

## Motivo
Manter controle absoluto sobre o código, gerenciamento de memória, e facilitar a integração e serialização/deserialização para o sistema de saves e o editor (Angular). Bibliotecas de terceiros trazem dependências desnecessárias e dificultam adaptações específicas para a arquitetura WebGL2 da BeatCru Engine.

## Consequências
- Maior tempo de desenvolvimento inicial para afinar a performance.
- Necessidade de implementar estruturas de dados otimizadas (como arrays contínuos ou TypedArrays no futuro) caso haja gargalos.
- A governança técnica é preservada, garantindo longevidade sem risco de abandono de bibliotecas externas.

