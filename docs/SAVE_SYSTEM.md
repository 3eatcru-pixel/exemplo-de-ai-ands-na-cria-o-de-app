# SISTEMA DE SALVAMENTO E SERIALIZAÇÃO

O salvamento e exportação de projetos na **BeatCru Engine** são suportados por um sistema determinístico de serialização em formato de dados **JSON**, permitindo carregar, salvar e transferir o estado completo do workspace (entidades e tilemap) de forma confiável através das classes `ProjectExporter.ts` e `ProjectImporter.ts`.

## Estrutura do Esquema do Arquivo (JSON Schema)

O arquivo de salvamento exportado utiliza uma estrutura limpa e versionada:

```json
{
  "version": "1.0.0",
  "entities": [
    {
      "id": 1,
      "components": {
        "Name": { "value": "demo_player" },
        "Transform": { "x": 128, "y": 64 },
        "Sprite": {
          "textureId": "player_sheet",
          "frameWidth": 16,
          "frameHeight": 16,
          "tint": "#ffffff"
        },
        "Animator": {
          "clips": [
            ["idle", { "frames": [0, 1], "speed": 8, "loop": true }]
          ],
          "currentClip": "idle"
        }
      }
    }
  ],
  "tilemap": {
    "tileSize": 16,
    "chunks": [
      {
        "key": "0,0",
        "data": [0, 1, 1, 0, 0, 2, 2, 0, ...]
      }
    ]
  }
}
```

---

## Mecânicas de Serialização (Exportação)

A classe `ProjectExporter` executa uma varredura sobre todos os componentes ativos no `World` ECS de forma não invasiva:

1. **Varredura de Entidades:** Realiza uma query ampla `world.query()` para obter todas as chaves de entidade válidas.
2. **Inspeção de Componentes:** Verifica individualmente se a entidade possui componentes de interesse (`Name`, `Transform`, `Sprite`, `Animator`) e extrai suas propriedades primitivas chave, encapsulando-as em objetos simples.
3. **Serialização dos Chunks de Tilemap:** Itera sobre as chaves do `ChunkedTilemap` (`tilemap.chunks.entries()`), convertendo cada array tipado binário `Int32Array` em um array padrão do JavaScript através de `Array.from()` antes de codificar em string via `JSON.stringify()`.

---

## Mecânicas de Reconstrução (Importação)

Para reconstruir a cena do zero, a classe `ProjectImporter` segue uma rotina defensiva e segura:

1. **Limpeza da Memória:** Limpa totalmente o estado do `World` (`world.clear()`) e esvazia todos os chunks de tilemap ativos.
2. **Descompactação do JSON:** Executa a leitura sob um bloco `try-catch` protegendo o editor contra arquivos corrompidos ou mal formatados.
3. **Instanciação Progressiva de ECS:** Cria novas entidades e injeta sequencialmente os componentes correspondentes mapeando as propriedades deserializadas de volta aos construtores específicos.
4. **Alocação de TypedArrays:** Reconstrói cada chunk individual de tilemap criando instâncias limpas de `Int32Array` preenchidas diretamente com os blocos numéricos originais.
