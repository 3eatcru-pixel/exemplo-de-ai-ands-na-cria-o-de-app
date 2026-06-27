# RFC-003: Níveis de Conformidade e Maturidade (Compliance Levels)

**Status:** RASCUNHO / PROPOSTA  
**Autor:** 3eatCru & Assistente AI  
**Data:** 2026-06-27  
**Categoria:** Core / Compliance  
**Dependências:** RFC-001  

---

## 1. Introdução

Para permitir uma adoção gradual e flexível do padrão em bases de código de diferentes complexidades, esta RFC estabelece o modelo de **Níveis de Conformidade (Compliance Levels)** do ANDS. Ela dita os requisitos obrigatórios, opcionais e as regras de avaliação de maturidade que definem como um repositório interage com agentes de Inteligência Artificial de forma formal.

---

## 2. Níveis de Maturidade (Maturity Levels)

Definimos quatro níveis incrementais de conformidade que determinam a robustez semântica de um projeto de software assistido por IA:

| Nível | Nome | Foco Principal | Requisitos Obrigatórios |
| :---: | :--- | :--- | :--- |
| **0** | *Ad-hoc* | Ausência de Padronização | Nenhum. O repositório depende de prompts manuais e reanálise contínua do código. |
| **1** | *Stateful* | Persistência Cognitiva | Presença da fila de tarefas (`Task Queue`) e do estado corrente do projeto salvos em arquivos legíveis. |
| **2** | *Guided* | Governança Arquitetural | Registro de Decisões de Arquitetura (`Decision Logs`) e definição territorial de módulos (`Module Map`). |
| **3** | *Automated* | Verificação de Ciclo | Integração de ferramentas automáticas de validação e compilação integradas ao loop de decisão do agente. |
| **4** | *Federated* | Multi-Agent Handoff | Geração e leitura automatizada de checkpoints de sessão de desenvolvimento de forma assíncrona. |

---

## 3. Especificação dos Requisitos por Nível

### 3.1. Nível 1: Stateful (Persistência Cognitiva)
O repositório é capaz de evitar a "amnésia" entre turnos de IA, garantindo que o progresso técnico das tarefas seja documentado e lido de forma incremental.
* **Critérios de Validação:**
  * Deve existir uma fila de tarefas (`Task Queue`) atualizável e persistente na raiz ou no repositório.
  * O estado de conclusão de cada tarefa deve ser expressamente modificado pelo agente a cada entrega.

### 3.2. Nível 2: Guided (Governança Arquitetural)
O agente passa a respeitar as escolhas técnicas passadas e as restrições conceituais estabelecidas por engenheiros seniores ou outros agentes anteriores.
* **Critérios de Validação:**
  * Deve existir um arquivo ou banco de registro de decisões arquiteturais (`Decision Log` ou `ADRs`).
  * Cada nova funcionalidade introduzida que represente uma alteração estrutural deve gerar um novo nó de decisão no histórico.
  * Mapeamento explícito de módulos do sistema associado aos arquivos físicos do disco.

### 3.3. Nível 3: Automated (Verificação de Ciclo)
O ecossistema garante que o agente nunca entregue código quebrado, forçando a execução de validações estáticas antes da finalização de sua sessão.
* **Critérios de Validação:**
  * Presença de scripts ou utilitários para análise de types (`tsc`), linter e testes unitários.
  * O agente é proibido de transicionar para a fase `HANDOFF` se houver regressões técnicas ativas detectadas na fase `CHECKPOINT`.

### 3.4. Nível 4: Federated (Multi-Agent Handoff)
O repositório está pronto para o desenvolvimento distribuído e assíncrono entre múltiplos agentes ou inteligências artificiais com diferentes especialidades.
* **Critérios de Validação:**
  * Suporte a múltiplos arquivos ou registros de checkpoint com histórico semântico completo e linear de entregas.
  * Geração do manifesto de entrega (handoff metadata) que resume as alterações estruturais de forma nativa e agnóstica de ferramenta.
