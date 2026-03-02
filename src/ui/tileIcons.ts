// ============================================================
// A Vida Portuguesa — Procedural Tile Icons
// Draws crisp vector icons for each tile type using Phaser Graphics
// ============================================================

import Phaser from 'phaser';
import type { TileType } from '@/types';

/**
 * Draw a tile-type icon at (0,0) centered. Returns the graphics object.
 * All icons are drawn in white at the given size so they work on any tile color.
 */
export function drawTileIcon(
  scene: Phaser.Scene,
  type: TileType,
  size = 22,
): Phaser.GameObjects.Graphics {
  const gfx = scene.add.graphics();
  const s = size;
  const h = s / 2;

  gfx.lineStyle(2, 0xffffff, 0.9);
  gfx.fillStyle(0xffffff, 0.85);

  switch (type) {
    case 'desafio':
      // Open book: two angled rectangles meeting at center
      gfx.fillStyle(0xffffff, 0.8);
      gfx.fillRect(-h, -h * 0.6, h - 1, s * 0.7);
      gfx.fillRect(1, -h * 0.6, h - 1, s * 0.7);
      gfx.lineStyle(2, 0xffffff, 0.9);
      gfx.lineBetween(0, -h * 0.6, 0, h * 0.5);
      // Page lines
      gfx.lineStyle(1, 0x000000, 0.3);
      for (let i = 0; i < 3; i++) {
        const ly = -h * 0.3 + i * s * 0.18;
        gfx.lineBetween(-h + 3, ly, -2, ly);
        gfx.lineBetween(3, ly, h - 3, ly);
      }
      break;

    case 'vida':
      // Star (5-pointed)
      drawStar(gfx, 0, 0, 5, h, h * 0.45, 0xFFD700);
      break;

    case 'mercado':
      // Shopping bag
      gfx.fillStyle(0xffffff, 0.8);
      gfx.fillRoundedRect(-h * 0.7, -h * 0.2, s * 0.7, s * 0.65, 3);
      gfx.lineStyle(2, 0xffffff, 0.9);
      gfx.strokeRoundedRect(-h * 0.7, -h * 0.2, s * 0.7, s * 0.65, 3);
      // Handle
      gfx.lineStyle(2.5, 0xffffff, 0.9);
      gfx.beginPath();
      gfx.arc(-h * 0.15, -h * 0.2, h * 0.35, Math.PI, 0, false);
      gfx.strokePath();
      break;

    case 'armadilha':
      // Warning triangle with exclamation
      gfx.lineStyle(2.5, 0xffffff, 0.9);
      gfx.beginPath();
      gfx.moveTo(0, -h * 0.8);
      gfx.lineTo(h * 0.85, h * 0.6);
      gfx.lineTo(-h * 0.85, h * 0.6);
      gfx.closePath();
      gfx.strokePath();
      // Exclamation mark
      gfx.fillStyle(0xffffff, 0.9);
      gfx.fillRect(-1.5, -h * 0.3, 3, s * 0.3);
      gfx.fillCircle(0, h * 0.35, 2.5);
      break;

    case 'encontro':
      // Crossed swords
      gfx.lineStyle(2.5, 0xffffff, 0.9);
      gfx.lineBetween(-h * 0.7, -h * 0.7, h * 0.7, h * 0.7);
      gfx.lineBetween(h * 0.7, -h * 0.7, -h * 0.7, h * 0.7);
      // Handles (small perpendicular lines)
      gfx.lineStyle(3, 0xffffff, 0.7);
      gfx.lineBetween(-h * 0.5, h * 0.7, -h * 0.9, h * 0.3);
      gfx.lineBetween(h * 0.5, h * 0.7, h * 0.9, h * 0.3);
      break;

    case 'descanso':
      // Coffee cup
      gfx.fillStyle(0xffffff, 0.8);
      gfx.fillRoundedRect(-h * 0.6, -h * 0.15, s * 0.55, s * 0.5, 3);
      // Handle
      gfx.lineStyle(2.5, 0xffffff, 0.9);
      gfx.beginPath();
      gfx.arc(h * 0.15, h * 0.1, h * 0.25, -Math.PI * 0.4, Math.PI * 0.4, false);
      gfx.strokePath();
      // Steam wisps
      gfx.lineStyle(1.5, 0xffffff, 0.5);
      for (let i = -1; i <= 1; i++) {
        const sx = i * h * 0.3;
        gfx.beginPath();
        gfx.moveTo(sx, -h * 0.2);
        gfx.lineTo(sx - 2, -h * 0.5);
        gfx.moveTo(sx - 2, -h * 0.5);
        gfx.lineTo(sx + 2, -h * 0.7);
        gfx.strokePath();
      }
      break;

    case 'atalho':
      // Lightning bolt
      gfx.fillStyle(0xffffff, 0.9);
      gfx.beginPath();
      gfx.moveTo(h * 0.2, -h * 0.9);
      gfx.lineTo(-h * 0.3, h * 0.05);
      gfx.lineTo(h * 0.1, h * 0.05);
      gfx.lineTo(-h * 0.2, h * 0.9);
      gfx.lineTo(h * 0.5, -h * 0.1);
      gfx.lineTo(h * 0.05, -h * 0.1);
      gfx.closePath();
      gfx.fillPath();
      break;

    case 'branch':
      // Fork / signpost
      gfx.lineStyle(3, 0xffffff, 0.9);
      gfx.lineBetween(0, -h * 0.3, 0, h * 0.8);
      // Two arrows pointing in different directions
      gfx.lineBetween(0, -h * 0.3, -h * 0.6, -h * 0.7);
      gfx.lineBetween(0, -h * 0.3, h * 0.6, -h * 0.7);
      // Arrowheads
      gfx.fillStyle(0xffffff, 0.9);
      gfx.fillTriangle(
        -h * 0.6, -h * 0.7,
        -h * 0.35, -h * 0.85,
        -h * 0.3, -h * 0.55,
      );
      gfx.fillTriangle(
        h * 0.6, -h * 0.7,
        h * 0.35, -h * 0.85,
        h * 0.3, -h * 0.55,
      );
      break;

    case 'start':
      // Airplane
      gfx.fillStyle(0xffffff, 0.9);
      gfx.beginPath();
      gfx.moveTo(0, -h * 0.8);
      gfx.lineTo(h * 0.2, -h * 0.2);
      gfx.lineTo(h * 0.8, h * 0.1);
      gfx.lineTo(h * 0.2, h * 0.05);
      gfx.lineTo(h * 0.3, h * 0.6);
      gfx.lineTo(0, h * 0.4);
      gfx.lineTo(-h * 0.3, h * 0.6);
      gfx.lineTo(-h * 0.2, h * 0.05);
      gfx.lineTo(-h * 0.8, h * 0.1);
      gfx.lineTo(-h * 0.2, -h * 0.2);
      gfx.closePath();
      gfx.fillPath();
      break;

    case 'checkpoint':
      // Flag
      gfx.lineStyle(2.5, 0xffffff, 0.9);
      gfx.lineBetween(-h * 0.3, -h * 0.8, -h * 0.3, h * 0.8);
      gfx.fillStyle(0xffffff, 0.8);
      gfx.beginPath();
      gfx.moveTo(-h * 0.3, -h * 0.8);
      gfx.lineTo(h * 0.6, -h * 0.5);
      gfx.lineTo(-h * 0.3, -h * 0.15);
      gfx.closePath();
      gfx.fillPath();
      break;

    case 'cidadania':
      // Shield with checkmark
      gfx.fillStyle(0xffffff, 0.8);
      gfx.beginPath();
      gfx.moveTo(0, -h * 0.85);
      gfx.lineTo(h * 0.7, -h * 0.45);
      gfx.lineTo(h * 0.7, h * 0.1);
      gfx.lineTo(0, h * 0.85);
      gfx.lineTo(-h * 0.7, h * 0.1);
      gfx.lineTo(-h * 0.7, -h * 0.45);
      gfx.closePath();
      gfx.fillPath();
      // Checkmark
      gfx.lineStyle(3, 0x2D8659, 1);
      gfx.beginPath();
      gfx.moveTo(-h * 0.3, h * 0.0);
      gfx.lineTo(-h * 0.05, h * 0.3);
      gfx.lineTo(h * 0.35, -h * 0.25);
      gfx.strokePath();
      break;
  }

  return gfx;
}

function drawStar(
  gfx: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  points: number,
  outerR: number,
  innerR: number,
  color: number,
): void {
  gfx.fillStyle(color, 0.9);
  gfx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) gfx.moveTo(x, y);
    else gfx.lineTo(x, y);
  }
  gfx.closePath();
  gfx.fillPath();
}
