# ANIMATION SYSTEM

A engine agora conta com um sistema de animação baseado em spritesheets (quadros). Ele é processado e consumido através do padrão do ECS.

## Componentes Envolvidos:
- **`Animator`**: Guarda os dados puros. Tem um `Map` de clips (nome da animação para um conjunto de frames), uma propriedade `currentClip` que indica o clipe rodando, a `currentFrameIndex` que indica onde a animação está, e o `timer` em milisegundos do último tick de render.
- **`AnimationSystem`**: Roda no GameLoop. Ele busca na Bitmask do ECS todas as entidades com os componentes `[Animator, Sprite]`. Caso a entidade esteja tocando algo (`isPlaying`), ele avalia o `dt` (Delta Time). Quando atinge a fração por frame baseada no FPS do clipe, avança um index, ajusta o loop ou para a animação. Finalmente, empurra esse index para o `sprite.frameIndex` que o renderizador usa no Batch Render.
