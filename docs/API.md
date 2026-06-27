# DOCUMENTAÇÃO DA API (API Reference)

Esta documentação serve como referência rápida para desenvolvedores interagirem com as classes fundamentais do ecossistema da **BeatCru Engine** e controlarem o fluxo de simulação através de eventos.

## 1. Classe Central: `BeatCruEngine`
Localizada em `/engine/BeatCruEngine.ts`, é o ponto de entrada principal que engloba o ciclo de vida do jogo:

- **`new BeatCruEngine(canvas: HTMLCanvasElement)`**: Instancia e inicializa o mundo, renderizador WebGL2, barramento de eventos e loop de simulação.
- **`start(): void`**: Inicia a simulação física e lógica.
- **`pause(): void`**: Pausa temporariamente as atualizações do loop de quadros.
- **`stop(): void`**: Interrompe e reseta o ciclo de jogo voltando ao estado inicial.

---

## 2. API do Barramento de Eventos (`EventBus`)
O `EventBus` realiza a ponte de dados entre o Angular e o TypeScript puro.

### Métodos:
- **`EventBus.getInstance().emit(type: string, payload?: any): void`**: Dispara um evento ou comando pelo barramento.
- **`EventBus.getInstance().on(type: string, callback: (data?: any) => void): Subscription`**: Inscreve-se para escutar um evento específico.

### Comandos de Controle (Editor → Engine):
- **`START_ENGINE`**: Solicita a inicialização e execução física do loop principal.
- **`PAUSE_ENGINE`**: Solicita a pausa temporária do loop.
- **`RESET_ENGINE`**: Reseta o estado físico das entidades da cena.
- **`SPAWN_ENTITY`**: Solicita a criação de uma nova entidade na cena. payload: `{ name: string, x: number, y: number }`.
- **`DELETE_ENTITY`**: Solicita a exclusão física de uma entidade ativa. payload: `id: number`.

### Eventos de Estado (Engine → Editor):
- **`FPS_UPDATED`**: Informa a taxa atual de quadros renderizados por segundo na GPU. payload: `fps: number`.
- **`ENTITY_COUNT_UPDATED`**: Informa o número de entidades físicas registradas no World. payload: `count: number`.
- **`ENTITY_SELECTED`**: Notifica a seleção de uma entidade pelo clique no Viewport. payload: `id: number`.

---

## 3. Gerenciamento de Áudio (`AudioEngine`)
A classe de som gerencia a Web Audio API de forma isolada:

- **`AudioEngine.getInstance().playMusic(buffer: AudioBuffer, loop?: boolean): void`**: Toca uma música de fundo no canal de música com controle de ganho.
- **`AudioEngine.getInstance().playSfx(buffer: AudioBuffer, volume?: number, pitch?: number): void`**: Reproduz um efeito de som curto de forma sobreposta.
- **`AudioEngine.getInstance().setMasterVolume(volume: number): void`**: Modifica o volume global da engine ($0.0 \le \text{volume} \le 1.0$).

---

## 4. Gerenciamento de Ativos (`AssetManager`)
O gerenciador unificado de carregamento e armazenamento de recursos em cache:

- **`AssetManager.getInstance().addTexture(key: string, image: HTMLImageElement): void`**: Adiciona uma nova imagem/textura decodificada ao cache central da engine.
- **`AssetManager.getInstance().getTexture(key: string): HTMLImageElement | undefined`**: Recupera uma textura do cache através de sua chave identificadora.
- **`AssetManager.getInstance().addAudio(key: string, buffer: AudioBuffer): void`**: Registra um áudio decodificado no cache.
- **`AssetManager.getInstance().getAudio(key: string): AudioBuffer | undefined`**: Recupera um buffer de áudio do cache.
