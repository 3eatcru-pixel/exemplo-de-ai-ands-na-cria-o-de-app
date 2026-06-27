# ANDS_BOOK.md — O Livro Oficial do AI-Native Development Standard

**Versão:** 1.0.0-draft  
**Autor:** Comunidade Aberta ANDS & 3eatCru  
**Licença:** Creative Commons Attribution 4.0 International (CC-BY-4.0)  

---

## Prefácio: O Novo Paradigma da Engenharia de Software

O advento das Grandes Redes de Linguagem (LLMs) e dos Agentes Cognitivos Autônomos redefiniu a interface entre o pensamento humano e a construção de sistemas lógicos. Historicamente, ferramentas de engenharia de software foram desenhadas para simplificar o trabalho humano: compiladores traduziam texto legível para instruções de máquina; IDEs organizavam arquivos para facilitar a visualização espacial de um cérebro biológico.

Hoje, no entanto, a maior parte do código-fonte escrito na internet passa por um intermediário de inteligência artificial. No entanto, os repositórios de software e os protocolos de versionamento de projetos permanecem focados exclusivamente na convenção antropocêntrica de arquivos, commits lineares e documentações dispersas.

O **ANDS (AI-Native Development Standard)** surge não como uma nova ferramenta, mas como a especificação de uma linguagem comum de interoperabilidade. Ele formaliza um acordo semântico que permite que agentes e humanos compartilhem a inteligência, o estado corrente e o propósito de um sistema de software em tempo real, sem atrito ou perda de alinhamento contextual.

---

## Capítulo 1: O Abismo Cognitivo e a Amnésia do Agente

Quando um agente de IA inicia seu ciclo de trabalho sobre um projeto tradicional, ele depara-se com duas principais restrições incapacitantes:

1. **A Janela de Contexto Volátil:** Embora os modelos modernos possuam janelas de contexto cada vez maiores, a capacidade de atenção efetiva e o custo computacional decaem de forma exponencial com o tamanho da base de código enviada. Forçar um agente a ler toda a árvore do projeto a cada simples correção de bug é ineficiente e propenso a erros.
2. **A Amnésia do Turno (Session Loss):** O Git registra *o que* mudou (uma lista de linhas adicionadas e deletadas), mas raramente registra *o porquê* (a intenção arquitetural de alto nível, os trade-offs avaliados e as decisões estruturais que justificam aquele código). Quando uma sessão de desenvolvimento de IA termina, a próxima instância do agente inicia com amnésia completa do histórico subjetivo do projeto.

O ANDS resolve este abismo fornecendo uma **Camada Semântica Persistente** integrada ao repositório, permitindo que a IA salve seu estado cognitivo e o recupere na próxima sessão.

---

## Capítulo 2: A Arquitetura em Quatro Camadas do ANDS

O padrão é estruturado em camadas lógicas desacopladas, permitindo implementações parciais ou incrementais baseadas em diferentes mídias de armazenamento:

```
┌─────────────────────────────────────────────────────────┐
│                    ANDS SPECIFICATION                   │
│ (Definição abstrata de conceitos e tipos de dados)      │
└────────────────────────────┬────────────────────────────┘
                             ▼
┌─────────────────────────────────────────────────────────┐
│                    ANDS PROTOCOL                        │
│ (Ciclo de vida do Agente e Interfaces Semânticas)       │
└────────────────────────────┬────────────────────────────┘
                             ▼
┌─────────────────────────────────────────────────────────┐
│                    ANDS COMPLIANCE                      │
│ (Regras de validação de compatibilidade e maturidade)   │
└────────────────────────────┬────────────────────────────┘
                             ▼
┌─────────────────────────────────────────────────────────┐
│             REFERENCE IMPLEMENTATION (v1)               │
│ (A pasta física .ai/, esquemas JSON e ferramentas CLI)  │
└─────────────────────────────────────────────────────────┘
```

1. **Camada de Especificação (Specification):** Define os tipos primitivos abstratos do ANDS que representam um projeto (Module, Decision, Task, Knowledge, Checkpoint).
2. **Camada de Protocolo (Protocol):** Dita o comportamento cíclico do agente ao interagir com a base de código e as assinaturas de seus ganchos de execução.
3. **Camada de Conformidade (Compliance):** Regras que determinam o quão compatível e maduro é um repositório frente às especificações do ANDS.
4. **Camada de Implementação de Referência (Reference Implementation):** Um exemplo concreto de como estruturar esses dados de forma física (por exemplo, na pasta raiz `.ai/` do projeto usando arquivos Markdown estruturados).

---

## Capítulo 3: Os Primitivos do Padrão (Specification)

Os elementos primitivos do ANDS representam as entidades essenciais de qualquer base de código:

### 1. `Project` (O Escopo Central)
A representação de alto nível do sistema sob desenvolvimento, definindo seu nome, descrição operacional, dependências principais e limites estritos de segurança e escopo.

### 2. `Module` (O Mapa de Domínio)
Divisão estrutural ou lógica da aplicação (ex: núcleo da engine, componentes de frontend, banco de dados, API de pagamentos). Cada módulo registra seu papel, fronteiras físicas de arquivos e relacionamentos de dependência mútua.

### 3. `Task` (A Fila Operacional)
A representação semântica de uma necessidade de alteração ou evolução do projeto, classificada por tipo (Feature, Bugfix, Refactoring, Documentation) e estado de ciclo de vida (Pending, Active, Testing, Done).

### 4. `Decision` (O Registro de Arquitetura)
Decisões críticas de design estrutural tomadas ao longo do tempo. Substitui a necessidade de "adivinhar" por que determinada escolha de design ou biblioteca foi adotada.

### 5. `Checkpoint` (A Fotografia Cognitiva)
A captura instantânea e imutável do estado do projeto ao final de uma sessão ativa, contendo um resumo de alto nível das conquistas e o estado corrente das tarefas do repositório.

---

## Capítulo 4: Interfaces Semânticas Universais (Protocol)

Em vez de focar em prompts literais, o ANDS define **Interfaces de Protocolo Abstratas** que podem ser implementadas por extensões de IDE, comandos de console (CLI) ou bibliotecas de código:

### `LoadProjectState`
- **Objetivo:** Inicializa a sessão do agente fornecendo a representação compactada do estado atual do repositório, o mapa de dependências dos módulos e a lista de tarefas prioritárias.
- **Entrada:** Caminho raiz ou ponteiro do repositório.
- **Saída:** Grafo semântico de estado contendo tarefas ativas, decisões relevantes de arquitetura e pendências conhecidas.

### `RecordDecision`
- **Objetivo:** Registra de forma indelével um desvio de padrão ou uma decisão de arquitetura importante adotada durante o ciclo de desenvolvimento atual.
- **Entrada:** Contexto do problema, alternativas avaliadas, decisão adotada e impacto sistêmico.
- **Saída:** Nova entidade de decisão persistida com ID sequencial e referenciada no grafo.

### `CreateHandoff`
- **Objetivo:** Resume de forma lógica as conquistas obtidas, lista as alterações efetuadas em arquivos físicos, aponta o estado das validações de compilação e prepara a tarefa e o contexto do projeto para o próximo agente ou humano que assumir a sequência de desenvolvimento.
- **Entrada:** Lista de tarefas finalizadas e alterações locais.
- **Saída:** Um artefato de checkpoint cognitivo que atua como ponto de entrada para o próximo ciclo do protocolo `BOOT`.
