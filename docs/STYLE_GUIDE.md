# GUIA DE ESTILO E BOAS PRÁTICAS (Style Guide)

Este documento dita as normas e convenções de estilo de código adotadas no desenvolvimento do ecossistema da **BeatCru Engine**, assegurando consistência técnica e legibilidade entre o núcleo do motor de jogo e a interface do editor.

## 1. Padrões de TypeScript

- **Strict Type-Checking:** Assumimos verificação estrita completa (`strict: true` e `noImplicitAny: true`). Não use `any` a menos que seja estritamente inevitável para fins de serialização dinâmica.
- **Top-Level Imports:** Todos os statements de `import` devem ser mantidos no cabeçalho do arquivo. Utilize caminhos mapeados por apelidos (ex: `@engine/...`) configurados no `tsconfig.json`.
- **Named Imports:** Sempre utilize named imports explícitas. Evite importações coringas ou desestruturação genérica em imports de módulos críticos:
  ```typescript
  // CORRETO
  import { Transform } from '@engine/core/Transform';

  // EVITAR
  import * as Core from '@engine/core';
  ```
- **Enums Convencionais:** Sempre declare enumerações usando a sintaxe padrão do TypeScript. Não utilize `const enum`.

---

## 2. Padrões do Angular 21 (Editor)

- **Zoneless por Padrão:** Não utilize `zone.js` ou `provideZoneChangeDetection()`. Toda a reatividade da interface visual deve ser baseada em **Signals** (`signal()`, `computed()`, `input()`, `output()`, `model()`).
- **Componentes Standalone:** Todos os componentes do editor são standalone. Não utilize NgModules.
- **Formulários Reativos:** É estritamente proibido o uso de `ngModel` ou `FormsModule`. Todas as interações de captura de dados e configurações no Inspector devem utilizar formulários reativos (`FormGroup`, `FormControl`).
- **Sem Animações no TypeScript:** Não importe nem use `@angular/animations`. Use utilitários nativos do **Tailwind CSS v4** para gerenciar transições suaves e estados ativos.
- **Bindings Próprios de Elemento:** Não utilize `@HostBinding` ou `@HostListener`. Mantenha bindings de elemento mapeados no objeto `host` do decorador `@Component`.

---

## 3. Estilização e Design System (Tailwind CSS v4)

- **Importação Unificada:** Tailwind v4 é integrado de forma nativa através da importação `@import "tailwindcss";` no arquivo central de estilos global `styles.css`.
- **Paleta de Cores Profissional:** Preferimos tons neutros e sofisticados como `zinc`, `stone` e `slate`. Destaques de ação devem ser baseados em `indigo`, `emerald` ou `violet`.
- **Cantos e Sombras:** Utilizar `rounded-xl` ou `rounded-2xl` para cards e caixas de ferramentas, e sombras sutis (`shadow-sm` ou `shadow-md`) para demarcar níveis de elevação espacial de maneira polida.

---

## 4. Renderização de Imagens e Acessibilidade

- **Tags de Imagem Padronizadas:** Utilize tags `<img>` convencionais para imagens e configure a propriedade de referência de política de navegação em caixa baixa (`referrerpolicy="no-referrer"`), evitando grafias alternativas:
  ```html
  <img src="https://picsum.photos/seed/bg/300/200" referrerpolicy="no-referrer" alt="Cenário de Teste" />
  ```
- **Ícones do Sistema:** Prefira utilizar o pacote `@angular/material/icon` mapeando os ícones desejados dentro de tags `<mat-icon>nome_do_icone</mat-icon>`.
