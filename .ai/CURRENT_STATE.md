# CURRENT STATE

<!-- ANDS_META
{
  "version": "1.0.0",
  "status": "development",
  "phase": "alpha-features"
}
-->

## 🎯 Visão Geral
A **BeatCru Engine** encontra-se em estágio avançado de desenvolvimento de sua versão Alpha de engenharia de jogos retrô híbridos de 16-bits. O motor de jogo está totalmente desacoplado do framework de UI e opera de forma reativa e zoneless com o Editor Angular por meio de um barramento unificado de comunicação (`EventBus`).

---

## 🏆 Marcos Concluídos

### 🛡️ Core & ECS (Entity Component System)
- **ECS Puro:** Implementação de entidade, componente, sistemas e sistema de consultas dinâmicas (`World`, `System`, `Query`) no núcleo puro do TypeScript.
- **Componentização:** Definição física de componentes essenciais (`Name`, `Transform`, `Sprite`, `RigidBody`, `Collider`, `Animator`).

### 🎨 Motor Gráfico (WebGL2 Batch Renderer)
- **Batching de Vértices:** Agrupamento e processamento de até 2.000 sprites por lote sob um array tipado contínuo intercalado (`Float32Array`).
- **Shaders Customizados:** Pipelines integrados em GLSL ES 3.00 para interpolação de vértices, mapeamento de coordenadas UV, cor de vértices (Modulate) e transparência por blending de alfa.
- **Câmera Dinâmica:** Suporte a zoom físico, limites de cena geométricos e rastreamento amortecido com área de amortecimento (Dead Zone) no `CameraSystem`.

### ⚡ Física e Colisões (SAT & Grid)
- **Broadphase Spatial Hash Grid:** Otimização espacial com complexidade $O(1)$ de buscas de vizinhança sobre células de 64x64 pixels.
- **Narrowphase via SAT (Separating Axis Theorem):** Checagens exatas de sobreposição convexa de polígonos e caixas AABB com vetor de translação mínimo (MTV).
- **Resolução Física por Impulso:** Cálculo de conservação de momentum, restituição elástica (elasticidade/ricochete), fricção e correção posicional anti-afundamento (sinking) com base na massa dos corpos rígidos.

### 🗺️ Sistema de Cenário (Chunked Tilemap)
- **Pedaços (Chunks):** Divisão lógica do mundo em chunks de 32x32 blocos de 16x16 pixels em buffers tipados de alto desempenho (`Int32Array`).
- **Lazy Allocation:** Alocação esparsa de memória sob demanda por coordenadas globais de chunk, suportando mundos conceitualmente infinitos.

### 🕹️ Sistema de Entrada (InputState)
- **Teclado & Mouse:** Eventos de flanco (justPressed, justReleased, isDown) e projeção exata de coordenadas do cursor para pixel art.
- **Gamepad & Touch:** Suporte nativo à API de Gamepad do navegador para eixos/botões e suporte multi-toque nativo com simulação inteligente de toque único.

### 🎼 Motor de Áudio
- **Web Audio API:** canais isolados para música e efeitos sonoros com controle de ganho master reativo.

### 🖥️ Motor de Interfaces (Canvas-based GUI)
- **Componentização Avançada:** Criação e renderização acelerada de botões (`UIButton`), campos de entrada (`UITextInput`), barras de progresso (`UIProgressBar`), controles deslizantes (`UISlider`) e caixas de seleção (`UICheckbox`) diretamente sobre WebGL.
- **Buffer de Digitação Dinâmico:** Captura nativa de flancos de teclado e inserção de texto por buffers assíncronos integrados ao ciclo do motor de jogo.

### 📦 Exportação & Utilidades
- **Undo/Redo:** Histórico de comandos com suporte de lotes de blocos (`CommandHistory`, `TileBatchCommand`).
- **Exportadores:** `WebExporter` (HTML5 autônomo), `AndroidExporter` (ZIP via Capacitor) e serialização total de workspace via esquema JSON estruturado.

---

## 🚀 Próximos Passos (Fila de Trabalho)
1. **Mapeamento de Autotile Inteligente:** Implementar algoritmos de vizinhança de Wang para pintura rápida de cenários no Tile Palette.
2. **Editor de Animação e Timeline Visual:** Adicionar controle avançado de quadros-chave (keyframe timelines) no painel inferior do editor.
