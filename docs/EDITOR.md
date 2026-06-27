# EDITOR (UI Frontend)

O Editor da **BeatCru Engine** é uma Interface de Usuário moderna e robusta desenvolvida em **Angular 21+** com estilização utilitária e estética polida fornecida por **Tailwind CSS v4**. Ele atua como um ambiente integrado de desenvolvimento (IDE) visual para os desenvolvedores construírem e testarem jogos criados na engine de forma fluida.

## Pilares Arquiteturais do Editor

1. **Contexto Angular Isolado:** O editor gerencia toda a casca do workspace, incluindo barras de ferramentas, painéis laterais de ferramentas e o painel de propriedades do Inspector. 
2. **Reatividade com Angular Signals:** O estado do workspace (módulo atual selecionado, entidade ativa no inspector, ferramenta de pintura, etc.) é gerenciado de forma reativa através de Signals. Isso assegura atualizações de UI granulares e extremamente performáticas sem acionar verificações de ciclo pesado em toda a aplicação.
3. **Ponte de Isolamento Completo (Bridge):** O editor instancia o núcleo da engine (`BeatCruEngine.ts`), mas não interfere no loop de quadros nativo desta. Toda a comunicação ocorre de maneira estritamente dissociada por meio de um barramento de mensageria assíncrono (`EventBus.ts`).
4. **Interface Baseada em Painéis Especializados:**
   - **`ToolbarComponent` (`/src/app/panels/toolbar.component.ts`):** Controla o ciclo de simulação global (Play, Pause, Stop), exibe o nome do projeto e os atalhos rápidos.
   - **`ModuleSidebarComponent` (`/src/app/panels/module-sidebar.component.ts`):** Painel esquerdo que reúne os diferentes módulos de trabalho (Tilemap, Scene, Physics, Assets, Export, etc.) e permite gerenciar as ferramentas de pintura ou upload direto de arquivos de som e imagem locais via FileReader.
   - **`InspectorPanelComponent` (`/src/app/panels/inspector-panel.component.ts`):** Painel direito reativo que lista as propriedades de componentes do ECS (como `Transform`, `Sprite`, `Animator` ou `AudioSource`) da entidade selecionada e permite modificá-las ao vivo.
   - **`BottomPanelComponent` (`/src/app/panels/bottom-panel.component.ts`):** Console de depuração inferior e timeline/histórico de comandos para desfazer ou refazer edições.

## Viewport Canvas e Renderização

O centro da área de trabalho do Editor abriga um elemento `<canvas>` que é fornecido diretamente para o `Renderer` do núcleo da engine durante a fase de inicialização no gancho de ciclo de vida `AfterViewInit`. 

Uma vez passada a referência do Canvas, o Angular se retira do caminho crítico de desenho gráfico, permitindo que a engine use **WebGL2** diretamente no contexto do hardware da GPU para desenhar sprites em lote constante, sem nenhuma sobrecarga ou interferência do framework de interface.
