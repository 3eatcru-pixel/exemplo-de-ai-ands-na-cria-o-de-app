# RFC-001: Conceitos Principais e Modelo de Estado Semântico

**Status:** RASCUNHO / PROPOSTA  
**Autor:** 3eatCru & Assistente AI  
**Data:** 2026-06-27  
**Categoria:** Core / Especificação  
**Dependências:** RFC-000  

---

## 1. Introdução

Esta RFC estabelece a modelagem conceitual abstrata de dados e os estados fundamentais que compõem o **AI-Native Development Standard (ANDS)**. Ela define formalmente as entidades fundamentais do padrão, seus ciclos de vida e os fluxos de sincronização lógica sem depender de nenhum mecanismo de serialização física de baixo nível (como JSON ou Markdown).

---

## 2. Grafo de Estado Semântico (Semantic State Graph)

O estado de um projeto em conformidade com o ANDS é representado como um **Grafo Direcionado Acíclico (DAG)**, onde os nós são os elementos de especificação e as arestas representam as dependências, heranças e fluxos de causa-consequência:

```
    [Project]
       │
       ├───────► [Module A] ◄──────┐ (depende)
       │            │              │
       │            ▼              │
       │         [Task 01] ◄───► [Decision 04] (justifica)
       │
       └───────► [Module B]
```

---

## 3. Entidades Fundamentais (Os Tipos ANDS)

### 3.1. `Project` (Projeto)
O nó raiz do grafo semântico. Define o propósito sistêmico e as fronteiras do repositório.
* **Atributos:**
  * `ID`: Identificador universal único do projeto.
  * `Name`: Nome literal e descritivo (não mercadológico).
  * `Description`: Descrição do objetivo operacional do projeto.
  * `SecurityLevel`: Nível de proteção de segredos e sandbox requerido para execução de agentes.

### 3.2. `Module` (Módulo)
Subdivisão lógica do projeto que agrupa arquivos, responsabilidades funcionais e regras de design.
* **Atributos:**
  * `Name`: Nome lógico do módulo.
  * `Paths`: Vetor de caminhos lógicos ou padrões globbing (ex: `src/core/*`) que definem o território físico deste módulo no disco.
  * `Dependencies`: Lista de IDs de outros módulos dos quais ele depende.
  * `DesignPrinciples`: Conjunto de premissas técnicas adotadas dentro deste escopo.

### 3.3. `Task` (Tarefa)
Uma unidade indivisível de trabalho técnico. Descreve uma alteração necessária ou realizada no repositório.
* **Atributos:**
  * `ID`: Sequencial incremental unívoco.
  * `Type`: Enum `{ FEATURE, BUGFIX, REFACTOR, DOCUMENTATION }`.
  * `Status`: Enum `{ PENDING, ACTIVE, TESTING, COMPLETED, BLOCKED }`.
  * `Description`: Detalhamento funcional do que deve ser alcançado.
  * `AffectedModules`: Lista de IDs de módulos que sofrerão alteração direta.

### 3.4. `Decision` (Registro de Decisão Arquitetural)
O log imutável de decisões de engenharia que moldaram o estado atual do repositório.
* **Atributos:**
  * `ID`: Identificador sequencial.
  * `Title`: Título descritivo da decisão.
  * `Context`: Descrição detalhada do cenário que motivou a decisão.
  * `Alternatives`: Outras opções consideradas e razões para sua rejeição.
  * `Outcome`: A alternativa adotada e seu impacto sistêmico.
  * `Timestamp`: Data e hora em formato ISO 8601 UTC.

### 3.5. `Checkpoint` (Ponto de Sincronização Cognitiva)
O ponto de ancoragem que unifica a história de desenvolvimento, emitido no término de uma sessão.
* **Atributos:**
  * `SequenceID`: Número da revisão semântica.
  * `SessionSummary`: Resumo conciso dos avanços obtidos no turno.
  * `ModifiedFiles`: Lista de caminhos de arquivos alterados.
  * `ValidationStatus`: Resultado da verificação de compilação ou testes do projeto.

---

## 4. O Ciclo de Diálogo de Protocolo (Agent Lifecycle Loop)

O fluxo de trabalho de qualquer agente de IA operando sob as diretrizes do ANDS segue de forma rigorosa as seguintes etapas sequenciais:

```
┌───────┐     ┌──────┐     ┌─────────┐     ┌─────────┐     ┌────────────┐     ┌────────┐
│ BOOT  │ ──► │ LOAD │ ──► │ ANALYZE │ ──► │ EXECUTE │ ──► │ CHECKPOINT │ ──► │ HANDOFF│
└───────┘     └──────┘     └─────────┘     └─────────┘     └────────────┘     └────────┘
```

1. **BOOT (Inicialização):** O agente entra na sandbox de execução, lê as regras e premissas de sua instrução de sistema e localiza a pasta raiz do projeto.
2. **LOAD (Carga de Contexto):** O agente invoca a interface `LoadProjectState` para ler o Grafo Semântico de Estado persistido e entender quais tarefas estão pendentes.
3. **ANALYZE (Análise Técnica):** O agente faz a checagem diferencial sobre os arquivos físicos, mapeia os impactos potenciais de suas alterações contra o histórico de decisões e decide a estratégia de implementação.
4. **EXECUTE (Implementação):** O agente faz as modificações no código-fonte, cria arquivos ou conserta funções usando ferramentas dedicadas.
5. **CHECKPOINT (Validação):** O agente roda ferramentas de validação rápida (como linting e compilação do projeto) para verificar a estabilidade do software. Se as validações falharem, ele retorna de forma incremental para a fase de execução (`EXECUTE`).
6. **HANDOFF (Sincronização):** Com as validações aprovadas, o agente gera o novo checkpoint cognitivo contendo o resumo semântico, sincroniza o estado e encerra sua sessão de forma limpa.
