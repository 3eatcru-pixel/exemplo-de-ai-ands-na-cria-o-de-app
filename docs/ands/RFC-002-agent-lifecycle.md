# RFC-002: O Protocolo de Ciclo de Vida do Agente (Agent Lifecycle Protocol)

**Status:** RASCUNHO / PROPOSTA  
**Autor:** 3eatCru & Assistente AI  
**Data:** 2026-06-27  
**Categoria:** Core / Protocolo  
**Dependências:** RFC-001  

---

## 1. Introdução

Esta RFC descreve em detalhes o fluxo comportamental da Máquina de Estados de ciclo de vida de um Agente em conformidade com o **ANDS**. Ela estabelece regras de transição estritas, as restrições operacionais aplicáveis a cada fase e descreve os ganchos universais que guiam a reatividade semântica.

---

## 2. Máquina de Estados do Agente (State Machine)

O ciclo de vida é governado por uma máquina de estados finitos bem-definida. O agente não pode pular fases nem alterar a ordem de execução sob risco de quebrar o contrato semântico do repositório:

```
                  ┌──────────────┐
                  │     BOOT     │
                  └──────┬───────┘
                         │
                         ▼
                  ┌──────────────┐
                  │     LOAD     │
                  └──────┬───────┘
                         │
                         ▼
                  ┌──────────────┐
                  │   ANALYZE    │
                  └──────┬───────┘
                         │
                         ▼
                  ┌──────────────┐◄───────┐ (Falha de Validação)
                  │   EXECUTE    │        │
                  └──────┬───────┘        │
                         │                │
                         ▼                │
                  ┌──────────────┐        │
                  │  CHECKPOINT  │────────┘
                  └──────┬───────┘
                         │
                         ▼
                  ┌──────────────┐
                  │   HANDOFF    │
                  └──────────────┘
```

---

## 3. Descrição Detalhada das Fases

### 3.1. Fase 1: BOOT
- **Objetivo:** Estabelecer a identidade e os limites operacionais básicos.
- **Entrada:** Variáveis de ambiente, ponteiro da sandbox e instruções de sistema (System Instructions).
- **Ações:** O agente verifica a integridade de seu ambiente virtual e confirma a presença de um repositório compatível com ANDS.
- **Transição:** Transiciona automaticamente para a fase **LOAD** assim que o ambiente é confirmado.

### 3.2. Fase 2: LOAD
- **Objetivo:** Injetar o contexto histórico e a meta atual.
- **Ações:** O agente executa a interface abstrata `LoadProjectState` para carregar:
  1. A árvore de módulos e o mapa de território físico.
  2. A lista de decisões de arquitetura anteriores (`Decision Log`).
  3. A fila de tarefas ativas e o escopo da tarefa corrente.
- **Transição:** Transiciona para **ANALYZE** após a completa absorção do estado semântico.

### 3.3. Fase 3: ANALYZE
- **Objetivo:** Mapeamento de dependências, impacto técnico e planejamento da execução.
- **Ações:** 
  1. Compara a árvore de arquivos físicos contra o mapa de módulos do ANDS.
  2. Avalia o impacto da mudança em múltiplos arquivos.
  3. Verifica os riscos associados com base no histórico de decisões arquiteturais.
- **Transição:** Transiciona para **EXECUTE** após formular uma estratégia de modificação precisa e de escopo restrito.

### 3.4. Fase 4: EXECUTE
- **Objetivo:** Alteração física de arquivos, refatoração de funções e criação de código.
- **Ações:** O agente utiliza ferramentas de manipulação física de arquivos (`create_file`, `edit_file`, etc.) para implementar o escopo planejado.
- **Transição:** Transiciona para **CHECKPOINT** após concluir todas as edições necessárias de código para resolver a tarefa.

### 3.5. Fase 5: CHECKPOINT
- **Objetivo:** Garantia de integridade técnica e ausência de regressões.
- **Ações:** O agente dispara as ferramentas de compilação, validação de tipos e testes unitários do repositório (`compile_applet`, `lint_applet` ou similares).
- **Tratamento de Erros:**
  - **Sucesso:** Se todas as validações retornarem status verde, o agente avança para a fase **HANDOFF**.
  - **Falha:** Se houver erros de linter ou build, o agente **DEVE** retornar à fase **EXECUTE** para aplicar as correções (limite recomendado de 3 tentativas consecutivas de reparo incremental).

### 3.6. Fase 6: HANDOFF
- **Objetivo:** Sincronização do estado cognitivo e encerramento limpo da sessão de desenvolvimento.
- **Ações:**
  1. Registra quaisquer novas decisões importantes tomadas no período via `RecordDecision`.
  2. Atualiza o status da tarefa concluída na fila do ANDS.
  3. Gera um resumo conciso com foco em resultados funcionais e semânticos (o checkpoint cognitivo).
  4. Finaliza a execução suspendendo o ciclo de chamadas de ferramentas e entregando o feedback ao usuário ou ao próximo agente.
