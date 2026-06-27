# EXPORT & IMPORT (Serialização de Projeto)

O BeatCru é capaz de serializar todo o mundo atual (ECS) e o Tilemap para o disco de maneira simples, em arquivos JSON. Isso ocorre através das classes utilitárias em `/engine/utils/`.

## Arquivos Chave:
- `ProjectExporter.ts`: Lê o `World` do ECS. Itera sobre todas as entidades ativas e as propriedades dos seus Componentes (como `Transform.x`, `Sprite.textureId`, `Animator.clips`). Além disso, converte os chunks do `ChunkedTilemap` em arrays convencionais do JS. Tudo vira um string JSON massivo. O Angular pega este JSON, converte em um Blob com `URL.createObjectURL()` e invoca um download simulado no browser.
- `ProjectImporter.ts`: Faz o oposto. Recebe um raw string JSON. Limpa o `World` via `world.clear()`. Limpa o tilemap. Em seguida, processa os objetos do JSON reconstruindo a hierarquia recriando `world.createEntity()` e adicionando os componentes lidos de volta.

Isto comprova a tese central da arquitetura orientada a dados (ECS): sendo os dados separados da lógica, salvar e carregar o estado da engine é trivial.
