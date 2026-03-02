// ============================================================
// A Vida Portuguesa — BoardManager
// Manages the board: tile lookup, movement, path logic
// ============================================================

import type { Tile, ActNumber, BoardData } from '@/types';

// Board data will be created later; imported at runtime
// For now, the constructor accepts board data as a parameter or imports it
let boardDataModule: BoardData | null = null;

export class BoardManager {
  private tiles: Map<number, Tile> = new Map();
  private tileList: Tile[] = [];

  constructor(boardData?: BoardData) {
    if (boardData) {
      this.loadBoardData(boardData);
    } else {
      // Attempt dynamic import fallback — caller should provide data
      // until the board data module exists
    }
  }

  loadBoardData(boardData: BoardData): void {
    this.tileList = boardData.tiles;
    this.tiles.clear();
    for (const tile of boardData.tiles) {
      this.tiles.set(tile.id, tile);
    }
  }

  getTile(id: number): Tile {
    const tile = this.tiles.get(id);
    if (!tile) {
      throw new Error(`Tile ${id} not found`);
    }
    return tile;
  }

  getNextTiles(tileId: number): number[] {
    const tile = this.getTile(tileId);
    return tile.nextTiles;
  }

  /**
   * Move forward along the linear path by `steps` tiles.
   * For linear paths, follows nextTiles[0].
   * If a branch tile is encountered, returns that branch tile
   * so the player can choose a direction.
   */
  calculateDestination(currentTileId: number, steps: number): number {
    let currentId = currentTileId;

    for (let i = 0; i < steps; i++) {
      const tile = this.getTile(currentId);
      const nextTiles = tile.nextTiles;

      if (nextTiles.length === 0) {
        // End of board — stay at current tile
        return currentId;
      }

      if (nextTiles.length > 1) {
        // Branch point — return this tile so the player chooses
        return currentId;
      }

      // Linear path — follow the single next tile
      currentId = nextTiles[0];
    }

    return currentId;
  }

  getTilesByAct(act: ActNumber): Tile[] {
    return this.tileList.filter((tile) => tile.act === act);
  }

  getActForTile(tileId: number): ActNumber {
    const tile = this.getTile(tileId);
    return tile.act;
  }

  /**
   * Find the nearest checkpoint tile before the given tile.
   * Walks backward through the tile list (by ID order) to find
   * the closest checkpoint for citizenship fail fallback.
   */
  getCheckpointBefore(tileId: number): number {
    let checkpointId = 0; // fallback to start

    for (const tile of this.tileList) {
      if (tile.id >= tileId) {
        break;
      }
      if (tile.type === 'checkpoint') {
        checkpointId = tile.id;
      }
    }

    return checkpointId;
  }
}
