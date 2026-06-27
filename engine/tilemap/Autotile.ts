import { ChunkedTilemap } from './ChunkedTilemap';

export interface AutotileConfig {
  baseId: number;   // ID inicial do bloco base no atlas/paleta para este conjunto de autotile
  groupId: number;  // ID de grupo de autotile (blocos do mesmo grupo se conectam)
}

export class AutotileSystem {
  // Mapeamento clássico de bitmask de direções cardinais de 4-vias:
  // Norte (1), Leste (2), Sul (4), Oeste (8)
  // Mapeia o valor binário calculado (0 a 15) para o offset relativo do tile (0 a 15)
  private static readonly BITMASK_TO_OFFSET: Record<number, number> = {
    0:  0,  // Isolado (sem vizinhos)
    1:  1,  // N
    2:  2,  // E
    4:  3,  // S
    8:  4,  // W
    3:  5,  // N + E (Canto inferior esquerdo)
    6:  6,  // E + S (Canto superior esquerdo)
    12: 7,  // S + W (Canto superior direito)
    9:  8,  // W + N (Canto inferior direito)
    5:  9,  // N + S (Tubo vertical)
    10: 10, // E + W (Tubo horizontal)
    7:  11, // N + E + S (Junção em T apontando para Oeste)
    14: 12, // E + S + W (Junção em T apontando para Norte)
    13: 13, // S + W + N (Junção em T apontando para Leste)
    11: 14, // W + N + E (Junção em T apontando para Sul)
    15: 15  // N + E + S + W (Centro cheio)
  };

  /**
   * Verifica se dois IDs de bloco pertencem ao mesmo grupo de autotile.
   */
  public static isMatch(tileId: number, groupId: number): boolean {
    if (tileId === 0) return false;
    // Por padrão, consideramos que tiles pertencentes à mesma faixa de IDs (ex: 100 a 115) combinam.
    // O groupId pode ser a base do conjunto de autotile (ex: 100).
    return tileId >= groupId && tileId < groupId + 16;
  }

  /**
   * Calcula a máscara de bits (cardinal) para uma coordenada específica.
   */
  public static calculateBitmask(tilemap: ChunkedTilemap, x: number, y: number, groupId: number, layer: string = 'main'): number {
    let bitmask = 0;

    // Norte (bit 0 = 1)
    if (this.isMatch(tilemap.getTile(x, y - 1, layer), groupId)) bitmask |= 1;
    // Leste (bit 1 = 2)
    if (this.isMatch(tilemap.getTile(x + 1, y, layer), groupId)) bitmask |= 2;
    // Sul (bit 2 = 4)
    if (this.isMatch(tilemap.getTile(x, y + 1, layer), groupId)) bitmask |= 4;
    // Oeste (bit 3 = 8)
    if (this.isMatch(tilemap.getTile(x - 1, y, layer), groupId)) bitmask |= 8;

    return bitmask;
  }

  /**
   * Pinta um bloco de autotile e atualiza dinamicamente as bordas de seus vizinhos imediatos.
   */
  public static paint(
    tilemap: ChunkedTilemap,
    x: number,
    y: number,
    config: AutotileConfig,
    onSetTile?: (tx: number, ty: number, prevId: number, newId: number) => void,
    layer: string = 'main'
  ): void {
    const setTileWithRecord = (tx: number, ty: number, newId: number) => {
      const prevId = tilemap.getTile(tx, ty, layer);
      if (onSetTile) {
        onSetTile(tx, ty, prevId, newId);
      }
      tilemap.setTile(tx, ty, newId, layer);
    };

    // Força o tile central a fazer parte do grupo temporariamente para os vizinhos calcularem
    setTileWithRecord(x, y, config.baseId);

    const coordsToUpdate = [
      { x, y },         // Centro
      { x, y: y - 1 },  // Norte
      { x: x + 1, y },  // Leste
      { x, y: y + 1 },  // Sul
      { x: x - 1, y }   // Oeste
    ];

    for (const coord of coordsToUpdate) {
      const currentTile = tilemap.getTile(coord.x, coord.y, layer);
      if (this.isMatch(currentTile, config.groupId)) {
        const mask = this.calculateBitmask(tilemap, coord.x, coord.y, config.groupId, layer);
        const offset = this.BITMASK_TO_OFFSET[mask] ?? 0;
        setTileWithRecord(coord.x, coord.y, config.baseId + offset);
      }
    }
  }

  /**
   * Apaga um bloco de autotile e recalcula as bordas de todos os vizinhos afetados.
   */
  public static erase(
    tilemap: ChunkedTilemap,
    x: number,
    y: number,
    config: AutotileConfig,
    onSetTile?: (tx: number, ty: number, prevId: number, newId: number) => void,
    layer: string = 'main'
  ): void {
    const setTileWithRecord = (tx: number, ty: number, newId: number) => {
      const prevId = tilemap.getTile(tx, ty, layer);
      if (onSetTile) {
        onSetTile(tx, ty, prevId, newId);
      }
      tilemap.setTile(tx, ty, newId, layer);
    };

    // Limpa o tile central
    setTileWithRecord(x, y, 0);

    const neighbors = [
      { x, y: y - 1 },  // Norte
      { x: x + 1, y },  // Leste
      { x, y: y + 1 },  // Sul
      { x: x - 1, y }   // Oeste
    ];

    for (const coord of neighbors) {
      const currentTile = tilemap.getTile(coord.x, coord.y, layer);
      if (this.isMatch(currentTile, config.groupId)) {
        const mask = this.calculateBitmask(tilemap, coord.x, coord.y, config.groupId, layer);
        const offset = this.BITMASK_TO_OFFSET[mask] ?? 0;
        setTileWithRecord(coord.x, coord.y, config.baseId + offset);
      }
    }
  }
}
