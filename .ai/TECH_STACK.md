# TECH STACK

<!-- ANDS_META
{
  "domain": "tech_stack",
  "author": "3eatCru"
}
-->

Este documento define de forma estrita as tecnologias, padrões e limites técnicos adotados no desenvolvimento da **BeatCru Engine** e de seu **Editor**.

---

## 🛠️ Tecnologias e Versões de Referência

| Componente | Tecnologia | Versão | Objetivo / Restrição |
| :--- | :--- | :--- | :--- |
| **Workspace Frontend** | Angular | `21.0.0+` | Editor de desenvolvimento visual, robusto e fortemente tipado. |
| **Modo de Ciclo** | Zoneless | N/A | Totalmente livre de `zone.js`. Sem detecção de mudanças automática do zoneamento. |
| **Linguagem Principal** | TypeScript | `5.0+` | Uso estrito de tipagem em todo o código (Strict Mode ativo). |
| **Estilização** | Tailwind CSS | `4.0+` | Estilização limpa e utilitária baseada em temas personalizados. |
| **Biblioteca de Ícones** | Angular Material Icons | N/A | Elementos gráficos funcionais para botões e menus do editor. |
| **Motor de Renderização** | WebGL2 (GPU) | N/A | Renderização física baseada em lote (Batch Rendering) e shaders GLSL ES 3.00. |
| **Áudio** | Web Audio API | N/A | Mecanismo de áudio polifônico de baixo nível para efeitos e trilha sonora. |
| **Exportação** | JSZip & Capacitor | N/A | Empacotador de código para entrega web autônoma e Android. |

---

## 🚫 Restrições de Desenvolvimento (STRICT PROHIBITIONS)

- **Sem ngModel / FormsModule:** Toda manipulação de formulários ou inputs no Editor Angular deve usar **Reactive Forms** (`FormGroup`, `FormControl`).
- **Sem Módulos de Animação Legados:** Proibido o uso de `@angular/animations`. Toda e qualquer transição visual no editor deve ser realizada por meio de classes de utilidade do **Tailwind CSS** ou vanilla JS via biblioteca `motion`.
- **Sem Dependência de Framework no Core:** O código sob o diretório `engine/` deve ser **TypeScript puro**, totalmente agnóstico de frameworks de UI (como Angular ou React). Ele deve ser portável para rodar em consoles, servidores de jogo (Node.js) ou aplicações desktop nativas.
- **Detecção de Mudanças Zoneless:** Em componentes Angular do editor, prefira o uso nativo de **Signals** (`signal()`, `computed()`) com a estratégia `ChangeDetectionStrategy.OnPush` para garantir atualizações reativas extremamente leves.
