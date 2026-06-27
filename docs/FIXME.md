# CORREÇÕES DE CÓDIGO (FIXME List)

Este arquivo de controle lista pontos de débito técnico, refatorações necessárias e pequenos ajustes recomendados no código-fonte da engine e do editor.

## Refatorações Recomendadas (Núcleo)

- [ ] **Pool de Vetores de Álgebra Linear:** Algumas operações no `PhysicsSystem.ts` realizam alocações temporárias locais de matrizes de transformação. Recomenda-se implementar uma classe de pool estática reutilizável de objetos `vec2` para evitar instanciações no loop crítico.
- [ ] **Segurança de Deserialização de Animadores:** No `ProjectImporter.ts`, certifique-se de validar se o formato de chaves de mapas de animação importados corresponde exatamente às interfaces exigidas pelo `Animator` antes de carregá-los em execução.
- [ ] **Limitação de Frequência de Sincronização do Inspector:** Fazer com que o painel de propriedades (`InspectorPanelComponent`) leia dados de posição de entidades dinâmicas em taxas reduzidas de amostragem (através de um throttler de 15hz) em vez de assinar eventos contínuos a 60 FPS durante o Playmode, eliminando stutters residuais.

## Ajustes de UI (Editor Angular)

- [ ] **Gerenciamento de Foco Automático no Clique:** Fazer com que qualquer clique sobre as abas do painel lateral ou inferior tire o foco das teclas ativas do teclado para evitar movimentos indesejados de entidades no viewport do editor.
