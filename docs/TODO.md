# FILA DE TAREFAS (TODO List)

Este documento compila as tarefas de evolução e os aprimoramentos planejados para o ecossistema da **BeatCru Engine** e seu **Editor**.

## Núcleo de Simulação (Engine Core)

- [ ] **Múltiplas Camadas de Renderização (Z-Layers):** Suportar desenho de camadas de fundo, blocos médios e primeiro plano de forma nativa e editável no tilemap.
- [x] **Shader de Pós-Processamento (Shaders Pass):** Adicionar passes extras de shaders CRT, scanlines retrô e efeito de bloom simulado para enriquecer o visual de pixel art de 16-bits.
- [x] **Autotiling Inteligente:** Implementar regras de encaixe automático de bordas de blocos adjacentes (regras de vizinhos de Wang ou blob-tiling) para acelerar a pintura de cenários.
- [ ] **Substituição de Formato (WebP):** Priorizar e incentivar o uso do formato de compressão sem perda de qualidade WebP para texturas do jogo.

---

## Workspace do Desenvolvedor (Editor Angular)

- [ ] **Edição de Colisores Poligonais Gráficos:** Permitir que o desenvolvedor crie e arraste vértices de colisão diretamente no visor da cena para moldar polígonos irregulares sobre as entidades.
- [ ] **Painel de Timeline de Animações:** Exibir uma barra de quadros temporal no rodapé do editor para controlar visualmente as velocidades e loopings de clipes de animação ativos.
- [ ] **Editor de Comportamentos Visuais (Scripting):** Integrar um pequeno motor de programação por blocos visuais ou pequenos gatilhos lógicos de script acopláveis por entidade.
- [ ] **Empacotamento Web Nativo:** Gerar um zip de distribuição autônomo limpo contendo apenas a engine leve e a cena exportada em formato compilado, dispensando dependências extras do Angular.
