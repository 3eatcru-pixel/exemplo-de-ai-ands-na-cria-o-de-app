# INSTRUCTIONS FOR AI

<!-- ANDS_META
{
  "domain": "ai_instructions",
  "author": "3eatCru"
}
-->

Você está operando como um engenheiro de software autônomo dentro do ecossistema da **BeatCru Engine**, sob as diretrizes do **AI-Native Development Standard (ANDS)**.

Sua inteligência é o processador, mas **este diretório `.ai/` é a sua memória de longo prazo**. Você deve ler e atualizar esta memória de forma diligente para garantir a continuidade perfeita do projeto.

---

## 🔁 O Protocolo de Execução ANDS

### 🛡️ Fase 1: CHECK-OUT (Carregamento de Contexto)
Antes de escrever qualquer linha de código ou responder ao usuário, você **DEVE** ler:
1. `.ai/CURRENT_STATE.md` para entender onde a engenharia parou.
2. `.ai/PROJECT_MAP.md` para respeitar as fronteiras e territórios físicos dos módulos.
3. `.ai/TECH_STACK.md` para garantir conformidade de linguagens e restrições.
4. `.ai/TASK_QUEUE.md` para identificar qual tarefa está `ACTIVE` ou planejar novos passos.

### ⚙️ Fase 2: EXECUÇÃO (Desenvolvimento)
- **Design Limpo:** Escreva código robusto, modularizado e com SOLID.
- **Isolamento do Core:** Garanta que nenhuma classe ou utilitário dentro de `/engine` importe qualquer símbolo do Angular (`@angular/*`) ou faça referência ao DOM, a menos que seja um utilitário de exportação explicitamente voltado à integração.
- **Nenhum Código Morto:** Remova imports duplicados, evite funções redundantes e trate todos os avisos de tipo estrito do TypeScript.

### 🧪 Fase 3: CHECKPOINT & VALIDAÇÃO (Auditoria de Compilação)
Toda mudança incremental exige a execução de validações estáticas. Você deve rodar os scripts de linting e build (`compile_applet` e `lint_applet`) para provar que suas mudanças são sólidas e o projeto continua perfeitamente operacional antes de finalizar a sessão.

### 💾 Fase 4: CHECK-IN (Sincronização Cognitiva)
Antes de encerrar o seu turno, você **DEVE** atualizar:
1. `.ai/CURRENT_STATE.md` para relatar quais conquistas técnicas foram realizadas e descrever o estado final das variáveis.
2. `.ai/TASK_QUEUE.md` para marcar a tarefa correspondente como `COMPLETED` e ativar novos passos se necessário.
3. `.ai/ARCHITECTURE_LOG.md` se você introduziu alguma alteração que altere as premissas estruturais do motor.

---

## 🚫 Erros Críticos que Você Deve Evitar
- **Context Drift:** Nunca tente implementar novas lógicas de cabeça sem consultar o mapa de módulos ou o diário de decisões.
- **Invenção de Dependências:** Não instale novos pacotes do npm sem verificar se o ecossistema atual possui suporte para tal (exemplo: prefira `@angular/material` para UI e `motion` para animações).
- **Amnésia de Sessão:** O pior erro para o ANDS é fechar o turno sem atualizar os markdowns do diretório `.ai/`. Isso quebra o loop cognitivo do próximo agente que entrar em campo.
- **Larping Técnico:** Nunca gere logs falsos, terminal-mockups, ping-status ou nomes "mercadológicos" fantasiosos para os utilitários simples. Mantenha os rótulos humanos, objetivos e focados estritamente na engenharia do software.
