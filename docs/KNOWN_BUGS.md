# PROBLEMAS CONHECIDOS (Known Bugs & Workarounds)

Esta documentação lista os comportamentos atípicos e limitações conhecidas no ambiente de execução web do ecossistema da **BeatCru Engine**, fornecendo soluções técnicas de contorno.

## 1. Bloqueio de Áudio (Autoplay Policy)
Os navegadores modernos impedem a reprodução automática de som sem que o usuário tenha interagido previamente com o DOM (clicado ou tocado na página).
- **Sintoma:** Chamadas de som não são executadas ou lançam avisos de `AudioContext in suspended state`.
- **Solução de Contorno:** O `AudioEngine.ts` inicia o contexto de áudio em estado suspenso e executa a função de ativação de escuta `.resume()` acoplada ao primeiro clique de interação na interface do Editor (ex: clicando em "Play" na barra de ferramentas).

---

## 2. Perda de Contexto WebGL (WebGL Context Loss)
O sistema operacional ou o navegador podem decidir liberar recursos de memória de GPU de abas em segundo plano, destruindo o contexto gráfico ativo.
- **Sintoma:** O canvas do jogo fica congelado em branco/preto e o console exibe o erro `WebGL context lost`.
- **Solução de Contorno:** Registramos escutas para os eventos de elemento `webglcontextlost` e `webglcontextrestored`. Ao recuperar o contexto, a engine reconstrói automaticamente os shaders e recria os Vertex Array Objects (VAOs) de suporte em segundo plano.

---

## 3. Foco de Teclado em IFrames
Por padrão, em ferramentas de visualização em lote, o Editor é carregado dentro de um iFrame do navegador.
- **Sintoma:** Teclas pressionadas no teclado não movem o jogador ou não pintam blocos até que o usuário clique primeiro diretamente no elemento Canvas do jogo.
- **Solução de Contorno:** Adicionamos ouvintes de focagem automática no editor que chamam `canvas.focus()` sempre que o mouse entra na área limite do Viewport do jogo, garantindo captura imediata de teclas.
