# AUDIO ENGINE

A BeatCru possui um motor de áudio nativo construído sobre a `Web Audio API` (`AudioContext`). Ele suporta manipulação de nodes avançados de maneira transparente para o usuário.

## Componentes Chave

- **`AudioEngine`**: Módulo Singleton que inicia e persiste o `AudioContext` do navegador (para contornar os bloqueios de reprodução automática, ele chama `.resume()` quando o Editor clica no botão Play).
- **Canais**: O áudio é dividido em 3 canais principais (via `GainNode`):
  - `masterGain`: O volume geral da engine.
  - `musicGain`: O volume para músicas de fundo (`playMusic`).
  - `sfxGain`: O volume para efeitos sonoros curtos (`playSfx`), permitindo alteração de velocidade (`playbackRate`) ou `pitch`.
- **`AudioSource` Component**: Entidades ganham a capacidade de tocar áudios ao receberem este componente (possuindo `clip`, `volume`, `loop` e `playOnAwake`).
- **`AudioSystem`**: Processado pela engine. Entidades que possuem o componente `AudioSource` e cujas configurações exigem reprodução (ex: `playOnAwake`) ativam o carregamento (através do `AssetManager` que decodifica o buffer de áudio do arquivo) e acionam o nó.