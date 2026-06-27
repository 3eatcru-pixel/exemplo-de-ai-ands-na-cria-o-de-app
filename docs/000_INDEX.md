# DOCUMENTAÇÃO — BEATCRU ENGINE

Bem-vindo ao índice central da documentação técnica da **BeatCru Engine**. Esta engine de jogos retrô de 16-bits foi desenvolvida do zero focando em alto desempenho, arquitetura orientada a dados (ECS) e renderização em lote no WebGL2.

---

## AI-Native Development Standard (ANDS)

- [ANDS Book: O Livro Oficial](./ands/ANDS_BOOK.md) — Filosofia, arquitetura de camadas e os conceitos semânticos fundamentais do ANDS.
- [RFC-000: Vision and Principles](./ands/RFC-000.md) — O problema resolvido, o que é e o que não é o protocolo aberto ANDS.
- [RFC-001: Core Concepts](./ands/RFC-001-core-concepts.md) — Grafo de estado semântico e as entidades primitivas de dados do padrão.
- [RFC-002: Agent Lifecycle](./ands/RFC-002-agent-lifecycle.md) — A máquina de estados finitos que dita as transições de fase e ganchos operacionais do agente.
- [RFC-003: Compliance Levels](./ands/RFC-003-compliance-levels.md) — Os quatro níveis progressivos de maturidade para compatibilidade técnica com o ANDS.
- [AI.md](./AI.md) — Visão original de governança e implementação de referência para inteligência artificial no repositório.

---

## Módulos e Componentes do Motor (Core Engine)

- [ENGINE.md](./ENGINE.md) — Visão geral da arquitetura do núcleo do jogo, restrições e padrões ECS de alta performance.
- [RENDERER.md](./RENDERER.md) — O pipeline gráfico em WebGL2, batch rendering de sprites e Y-sorting.
- [PHYSICS.md](./PHYSICS.md) — O resolvedor de física de impulsos e colisões usando SAT (Separating Axis Theorem) e Spatial Hash Grid.
- [TILEMAP.md](./TILEMAP.md) — O sistema de cenário baseado em Chunks sob arrays tipados binários.
- [INPUT.md](./INPUT.md) — Monitoramento unificado de teclado, mouse, multi-toques e controles.
- [AUDIO.md](./AUDIO.md) — O motor de áudio baseado na Web Audio API com canais de ganho independentes.
- [ANIMATION.md](./ANIMATION.md) — O funcionamento de sequências de sprites e animação por quadros-chave.

---

## Editor Workspace (UI Frontend)

- [EDITOR.md](./EDITOR.md) — Estrutura de painéis reativos construídos em Angular 21 Standalone e Signals.
- [EVENT_BUS.md](./EVENT_BUS.md) — O barramento de comunicação assíncrona que une o editor à engine sem acoplamento.
- [SAVE_SYSTEM.md](./SAVE_SYSTEM.md) — O formato JSON de salvamento e reconstrução segura de projetos.
- [EXPORT.md](./EXPORT.md) — O empacotador de importações e exportações de mídias e projetos.

---

## Governança e Melhores Práticas de Engenharia

- [AUDIT_TECHNICAL.md](./AUDIT_TECHNICAL.md) — Auditoria arquitetural contínua, histórico de marcos concluídos e rotas de otimização.
- [STYLE_GUIDE.md](./STYLE_GUIDE.md) — Padrões de código TypeScript estrito, estilo visual e formatação recomendada.
- [SECURITY.md](./SECURITY.md) — Separação estrita de segredos no servidor, validação defensiva de uploads e segurança de rede.
- [PERFORMANCE.md](./PERFORMANCE.md) — Estratégias severas de otimização de CPU/GPU, prevenção de Garbage Collection e culling.
- [TESTING.md](./TESTING.md) — Estratégia de testes automatizados, mock de renderizadores e asserções físicas.
- [KNOWN_BUGS.md](./KNOWN_BUGS.md) — Diagnóstico de restrições de navegadores (Autoplay, WebGL context loss) e soluções de contorno.
- [PROJECT_LIFECYCLE.md](./PROJECT_LIFECYCLE.md) — Ciclo de desenvolvimento local, builds de produção e regras de container.

---

## Histórico e Evolução

- [ROADMAP.md](./ROADMAP.md) — Visão futura de autotiling, pós-processamento, scripting visual e compiladores físicos.
- [CHANGELOG.md](./CHANGELOG.md) — Registros e histórico detalhado das versões de desenvolvimento.
- [TODO.md](./TODO.md) — Fila de tarefas ativas para evolução funcional do workspace.
- [FIXME.md](./FIXME.md) — Pontos de débito técnico ativos e otimizações pontuais mapeadas.
- [LICENSE.md](./LICENSE.md) — Licenciamento MIT do código-fonte.
