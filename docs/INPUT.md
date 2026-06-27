# SISTEMA DE ENTRADA (Input System)

O gerenciamento de comandos do jogador da **BeatCru Engine** é unificado sob a classe de controle de estados `InputState.ts` (localizada em `/engine/input/InputState.ts`). Esta classe realiza polling reativo e captura de baixo nível de eventos nativos do navegador para garantir latência ultrabaixa.

## Dispositivos de Entrada Suportados

O `InputState` oferece suporte robusto integrado e transparente para quatro categorias de dispositivos principais:

1. **Teclado:** Escuta eventos globais do sistema (`keydown`, `keyup`) e filtra as teclas utilizando os códigos físicos padronizados da W3C (`e.code`), como `"KeyW"`, `"ArrowRight"`, ou `"Space"`.
2. **Mouse:** Monitora cliques de botões (`mousedown`, `mouseup`), movimento e coordenadas posicionais relativas à tela. Trata cliques do botão direito prevenindo menus de contexto indesejados (`contextmenu.preventDefault()`).
3. **Controles de Jogo (Gamepad API):** Integração automática com controles USB ou Bluetooth por meio dos eventos nativos `gamepadconnected` e `gamepaddisconnected`. Realiza polling e mapeia eixos analógicos e botões físicos em cada frame.
4. **Toques na Tela (Multi-Touch Events):** Suporta toques simultâneos múltiplos (`touchstart`, `touchmove`, `touchend`) traduzindo identificadores de toques de forma precisa e simulando cliques de mouse no primeiro ponto de toque para máxima compatibilidade retro.

---

## Rastreamento de Mudança de Estado (Flancos)

A engine armazena buffers de estados atuais e estados anteriores (`keys` vs `previousKeys`, `mouseButtons` vs `previousMouseButtons`). Isto permite detectar flancos lógicos instantâneos com métodos fáceis de usar no código do jogo:

| Método | Tipo | Descrição |
|---|---|---|
| `isDown(code)` | Contínuo | Retorna verdadeiro se a tecla estiver sendo mantida pressionada neste exato frame. |
| `isJustPressed(code)` | Gatilho | Retorna verdadeiro apenas no primeiro quadro em que a tecla foi pressionada. |
| `isJustReleased(code)` | Gatilho | Retorna verdadeiro no quadro exato onde o usuário soltou o botão correspondente. |

---

## Mapeamento de Coordenadas de Pixel Art

Para que o mouse ou toque se comportem de forma consistente, as coordenadas de pixel brutas do navegador não são usadas diretamente. 

O `InputState` calcula as dimensões limites do elemento `<canvas>` chamando `getBoundingClientRect()` e projeta as coordenadas do cursor de volta para a resolução lógica nativa da tela de Pixel Art configurada de forma matemática:

$$\text{mouseX} = \lfloor (\text{e.clientX} - \text{rect.left}) / (\text{rect.width} / \text{canvas.width}) \rfloor$$
$$\text{mouseY} = \lfloor (\text{e.clientY} - \text{rect.top}) / (\text{rect.height} / \text{canvas.height}) \rfloor$$

Isso assegura que, independentemente do zoom da tela do navegador ou do tamanho real ocupado pelo canvas no monitor, as coordenadas do mouse correspondam perfeitamente à grade interna e à física do jogo.
