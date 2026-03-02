// ============================================================
// A Vida Portuguesa — Overlay Card Drawer
// ============================================================

import Phaser from 'phaser';
import { CARD, UI_COLORS } from './theme';

export interface CardOptions {
  scene: Phaser.Scene;
  x: number;
  y: number;
  width?: number;
  height?: number;
  cornerRadius?: number;
  showAzulejoStrip?: boolean;
  depth?: number;
}

/**
 * Draw a card with shadow, filled rounded rect, gold stroke, and optional azulejo strip.
 * Returns the graphics object (add to overlay container manually if needed).
 */
export function drawCard(opts: CardOptions): Phaser.GameObjects.Graphics {
  const {
    scene, x, y,
    width = CARD.width,
    height = CARD.height,
    cornerRadius = CARD.cornerRadius,
    showAzulejoStrip = true,
    depth = 151,
  } = opts;

  const gfx = scene.add.graphics().setDepth(depth).setScrollFactor(0);

  const left = x - width / 2;
  const top = y - height / 2;

  // Drop shadow
  gfx.fillStyle(UI_COLORS.cardShadow, CARD.shadowAlpha);
  gfx.fillRoundedRect(
    left + CARD.shadowOffset,
    top + CARD.shadowOffset,
    width,
    height,
    cornerRadius,
  );

  // Card background
  gfx.fillStyle(UI_COLORS.cardBg, 0.97);
  gfx.fillRoundedRect(left, top, width, height, cornerRadius);

  // Gold stroke
  gfx.lineStyle(2, UI_COLORS.cardStroke, 1);
  gfx.strokeRoundedRect(left, top, width, height, cornerRadius);

  // Azulejo strip at top
  if (showAzulejoStrip) {
    const stripY = top + 1;
    const stripH = CARD.azulejoStripHeight;
    const tileW = 16;
    const startX = left + cornerRadius;
    const endX = left + width - cornerRadius;

    for (let sx = startX; sx < endX; sx += tileW) {
      const idx = Math.floor((sx - startX) / tileW);
      const isBlue = idx % 2 === 0;
      gfx.fillStyle(isBlue ? UI_COLORS.azulejoBlue : UI_COLORS.azulejoWhite, 0.6);
      const w = Math.min(tileW, endX - sx);
      gfx.fillRect(sx, stripY, w, stripH);
    }
  }

  return gfx;
}
