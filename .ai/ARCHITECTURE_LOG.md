# ARCHITECTURE LOG

<!-- ANDS_META
{
  "domain": "decisions_log",
  "author": "3eatCru"
}
-->

Este é o registro linear e imutável de decisões arquiteturais (**ADRs**) que guiam a evolução física e lógica da **BeatCru Engine**.

---

## 🏛️ ADR-001: Arquitetura ECS (Entity Component System)
- **Status:** APROVADO  
- **Data:** 2026-06-25  
- **Contexto:** Engines de jogos tradicionais baseadas em árvores OOP herdam problemas graves de acoplamento rígido (Deep Inheritance Chains) e baixo localismo de dados (L1/L2 Cache Misses).
- **Decisão:** Separar estritamente Dados de Comportamento.
  - **Entidades:** Apenas chaves numéricas únicas (`number`).
  - **Componentes:** Estruturas de dados planas sem lógica (`Transform`, `Sprite`, `RigidBody`).
  - **Sistemas:** Classes de lógica pura executadas linearmente sobre consultas (`Queries`) filtradas por componentes do mundo.
- **Impacto:** Alta performance, localismo de dados aprimorado na memória e flexibilidade total para compor comportamentos em tempo de execução.

---

## 🏛️ ADR-002: Desacoplamento via EventBus (Editor vs. Engine)
- **Status:** APROVADO  
- **Data:** 2026-06-26  
- **Contexto:** Se a Engine estivesse diretamente acoplada ao ciclo de mudança e renderização do Angular (ou React), a performance cairia drasticamente (zonas de detecção de mudanças disparando excessivamente) e a engine não poderia rodar em ambientes puros (mobile/desktop nativo).
- **Decisão:** Criar um `EventBus` de baixo acoplamento. Toda interação do Editor (clicar para editar tile, mudar propriedades no inspetor, disparar play) emite eventos agnósticos que a engine consome de forma síncrona/assíncrona.
- **Impacto:** O ciclo de renderização do jogo roda a 60 FPS fixos na GPU de forma zoneless, sem que o Angular faça verificações de estado desnecessárias.

---

## 🏛️ ADR-003: Renderização Gráfica Baseada em WebGL2 Batching
- **Status:** APROVADO  
- **Data:** 2026-06-26  
- **Contexto:** O Canvas 2D clássico é limitado pelo pipeline de renderização da CPU do navegador. Para jogos retrô ricos com iluminação e dezenas de milhares de partículas, o Canvas 2D causa gargalos severos de renderização.
- **Decisão:** Utilizar **WebGL2** direto na GPU como renderizador principal. Sprites são empacotados em um único buffer dinâmico de vértices (`Vertex Buffer Object`) e desenhados em chamadas de lote (batch draws).
- **Impacto:** Renderização fluida a 60 FPS de mais de 10.000 sprites ou partículas simultâneas, com abertura para efeitos de shader avançados (como bloom, luz dinâmica e água animada).

---

## 🏛️ ADR-004: Colisões e Física com SAT (Separating Axis Theorem)
- **Status:** APROVADO  
- **Data:** 2026-06-27  
- **Contexto:** Caixas delimitadoras alinhadas aos eixos (AABB) são limitadas e não suportam rampas (slopes) e rotações de corpos rígidos de forma realista para jogos retrô avançados.
- **Decisão:** Implementar o algoritmo **SAT (Separating Axis Theorem)** para narrowphase de colisões poligonais generalizadas. O resolvedor calcula o vetor de translação mínimo (MTV) para separar os corpos e aplica vetores de impulso físico instantâneos.
- **Impacto:** Colisões milimetricamente estáveis em rampas, blocos dinâmicos e corpos rotacionados com amortecimento elástico e fricção ajustável.
