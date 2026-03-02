// ============================================================
// A Vida Portuguesa — Azulejo Decorative Border
// ============================================================

import Phaser from 'phaser';
import { UI_COLORS } from './theme';

/**
 * Draw an azulejo-style checkerboard border along all four edges of the screen.
 */
export function drawAzulejoBorder(
  scene: Phaser.Scene,
  width: number,
  height: number,
  tileSize = 20,
  depth = 0,
): Phaser.GameObjects.Graphics {
  const gfx = scene.add.graphics().setDepth(depth);
  const blue = UI_COLORS.azulejoBlue;
  const white = UI_COLORS.azulejoWhite;

  // Top edge
  for (let x = 0; x < width; x += tileSize) {
    const isBlue = (Math.floor(x / tileSize)) % 2 === 0;
    gfx.fillStyle(isBlue ? blue : white, 0.7);
    gfx.fillRect(x, 0, tileSize, tileSize);
  }

  // Bottom edge
  for (let x = 0; x < width; x += tileSize) {
    const isBlue = (Math.floor(x / tileSize)) % 2 === 1;
    gfx.fillStyle(isBlue ? blue : white, 0.7);
    gfx.fillRect(x, height - tileSize, tileSize, tileSize);
  }

  // Left edge (between top and bottom rows)
  for (let y = tileSize; y < height - tileSize; y += tileSize) {
    const isBlue = (Math.floor(y / tileSize)) % 2 === 0;
    gfx.fillStyle(isBlue ? blue : white, 0.7);
    gfx.fillRect(0, y, tileSize, tileSize);
  }

  // Right edge
  for (let y = tileSize; y < height - tileSize; y += tileSize) {
    const isBlue = (Math.floor(y / tileSize)) % 2 === 1;
    gfx.fillStyle(isBlue ? blue : white, 0.7);
    gfx.fillRect(width - tileSize, y, tileSize, tileSize);
  }

  return gfx;
}
