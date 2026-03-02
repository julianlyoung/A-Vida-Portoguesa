// ============================================================
// A Vida Portuguesa — Rounded Button Factory
// ============================================================

import Phaser from 'phaser';
import { FONT_BODY, UI_COLORS } from './theme';

export interface ButtonConfig {
  scene: Phaser.Scene;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  fontSize?: string;
  fontFamily?: string;
  color?: number;
  hoverColor?: number;
  textColor?: string;
  radius?: number;
  strokeColor?: number;
  strokeWidth?: number;
  onClick?: () => void;
}

export function createButton(cfg: ButtonConfig): Phaser.GameObjects.Container {
  const {
    scene, x, y, width, height, label,
    fontSize = '18px',
    fontFamily = FONT_BODY,
    color = UI_COLORS.buttonPrimary,
    hoverColor = UI_COLORS.buttonPrimaryHover,
    textColor = '#fff8ee',
    radius = 10,
    strokeColor = UI_COLORS.goldAccent,
    strokeWidth = 2,
    onClick,
  } = cfg;

  const container = scene.add.container(x, y);

  const gfx = scene.add.graphics();
  const drawBg = (fillColor: number) => {
    gfx.clear();
    gfx.fillStyle(fillColor, 1);
    gfx.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
    if (strokeWidth > 0) {
      gfx.lineStyle(strokeWidth, strokeColor, 1);
      gfx.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);
    }
  };
  drawBg(color);
  container.add(gfx);

  const text = scene.add.text(0, 0, label, {
    fontSize,
    fontFamily,
    color: textColor,
    fontStyle: 'bold',
  }).setOrigin(0.5);
  container.add(text);

  const zone = scene.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true });
  container.add(zone);

  zone.on('pointerover', () => drawBg(hoverColor));
  zone.on('pointerout', () => drawBg(color));
  if (onClick) {
    zone.on('pointerdown', onClick);
  }

  return container;
}
