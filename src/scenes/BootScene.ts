import Phaser from 'phaser';
import { COLORS } from '@/types';
import { FONTS, FONT_TITLE, FONT_BODY, UI_COLORS } from '@/ui/theme';
import { drawAzulejoBorder } from '@/ui/azulejo';
import { SoundManager } from '@/systems/SoundManager';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    SoundManager.preload(this);
    this.load.image('vs', 'sprites/vs_transparent.png');

    // Kenney dice (white, 64x64 each)
    for (let i = 1; i <= 6; i++) {
      this.load.image(`die${i}`, `sprites/dice/die${i}.png`);
    }

    // Kenney meeple tokens per player color
    const pieceColors = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];
    for (const color of pieceColors) {
      this.load.image(`piece-${color}`, `sprites/pieces/${color}.png`);
    }
  }

  create(): void {
    const { width, height } = this.cameras.main;
    this.cameras.main.setBackgroundColor(COLORS.warmBg);

    // Azulejo border
    drawAzulejoBorder(this, width, height);

    // Title — fade in from above
    const title = this.add.text(width / 2, height / 2 - 80, 'A Vida Portuguesa', {
      fontSize: FONTS.heroTitle,
      color: '#c4a35a',
      fontFamily: FONT_TITLE,
      fontStyle: 'bold',
      stroke: '#1a0a00',
      strokeThickness: 2,
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: title,
      alpha: 1, y: height / 2 - 60,
      duration: 600,
      ease: 'Back.easeOut',
    });

    // Subtitle — fade in slightly after
    const subtitle = this.add.text(width / 2, height / 2 + 30, 'A Portuguese Language Learning Board Game', {
      fontSize: FONTS.subtitle,
      color: '#fff8ee',
      fontFamily: FONT_BODY,
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: subtitle,
      alpha: 1, y: height / 2 + 10,
      duration: 500,
      delay: 200,
      ease: 'Quad.easeOut',
    });

    // Loading bar background
    const barWidth = 400;
    const barHeight = 12;
    const barX = width / 2 - barWidth / 2;
    const barY = height / 2 + 70;

    const barBg = this.add.graphics();
    barBg.fillStyle(UI_COLORS.loadingBarBg, 1);
    barBg.fillRoundedRect(barX, barY, barWidth, barHeight, 6);
    barBg.lineStyle(1, COLORS.gold, 0.5);
    barBg.strokeRoundedRect(barX, barY, barWidth, barHeight, 6);

    // Loading bar fill — use a container with a graphics mask approach
    // Animate via a proxy object whose property we tween
    const barFill = this.add.graphics();
    const proxy = { progress: 0 };

    this.tweens.add({
      targets: proxy,
      progress: 1,
      duration: 800,
      ease: 'Power2',
      onUpdate: () => {
        barFill.clear();
        barFill.fillStyle(UI_COLORS.loadingBarFill, 1);
        barFill.fillRoundedRect(barX, barY, barWidth * proxy.progress, barHeight, 6);
      },
      onComplete: () => {
        this.scene.start('MenuScene');
      },
    });
  }
}
