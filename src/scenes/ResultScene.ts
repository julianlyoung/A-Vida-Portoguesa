import Phaser from 'phaser';
import { COLORS, HOUSING_DATA, PlayerState } from '@/types';
import { FONTS, FONT_TITLE, FONT_BODY, UI_COLORS } from '@/ui/theme';
import { drawAzulejoBorder } from '@/ui/azulejo';
import { createButton } from '@/ui/button';
import { SoundManager } from '@/systems/SoundManager';

interface ResultData {
  winner: PlayerState;
  allPlayers: PlayerState[];
  round: number;
}

export class ResultScene extends Phaser.Scene {
  private resultData!: ResultData;

  constructor() {
    super({ key: 'ResultScene' });
  }

  init(data: ResultData): void {
    this.resultData = data;
  }

  create(): void {
    const { width, height } = this.cameras.main;
    this.cameras.main.setBackgroundColor(COLORS.warmBg);

    // Azulejo border
    drawAzulejoBorder(this, width, height);

    // Victory sound
    const soundManager = new SoundManager(this);
    soundManager.play('victory-fanfare', { volume: 0.8 });

    // Confetti
    this.spawnConfetti(width, height);

    // Victory title — scale bounce in
    const victoryTitle = this.add.text(width / 2, 100, 'PARAB\u00C9NS!', {
      fontSize: FONTS.heroTitle,
      color: '#c4a35a',
      fontFamily: FONT_TITLE,
      fontStyle: 'bold',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5).setScale(0.1);

    this.tweens.add({
      targets: victoryTitle,
      scaleX: 1, scaleY: 1,
      duration: 600,
      ease: 'Back.easeOut',
    });

    const colorHex = '#' + this.resultData.winner.color.toString(16).padStart(6, '0');
    this.add.text(width / 2, 185, `${this.resultData.winner.name} is now a Portuguese Citizen!`, {
      fontSize: FONTS.cardTitle,
      color: colorHex,
      fontFamily: FONT_TITLE,
    }).setOrigin(0.5);

    this.add.text(width / 2, 230, `Completed in ${this.resultData.round} rounds`, {
      fontSize: FONTS.bodySmall,
      color: '#999',
      fontFamily: FONT_BODY,
    }).setOrigin(0.5);

    // Decorative line
    const line = this.add.graphics();
    line.lineStyle(2, COLORS.gold, 0.5);
    line.lineBetween(width / 2 - 350, 270, width / 2 + 350, 270);

    // Player rankings
    const sorted = [...this.resultData.allPlayers].sort((a, b) => {
      const totalSP = (p: PlayerState) => p.skills.vocabulario + p.skills.gramatica + p.skills.leitura + p.skills.cultura;
      if (a.id === this.resultData.winner.id) return -1;
      if (b.id === this.resultData.winner.id) return 1;
      return totalSP(b) - totalSP(a);
    });

    this.add.text(width / 2, 310, 'Final Standings', {
      fontSize: FONTS.cardTitle,
      color: '#c4a35a',
      fontFamily: FONT_TITLE,
    }).setOrigin(0.5);

    sorted.forEach((player, idx) => {
      const pColor = '#' + player.color.toString(16).padStart(6, '0');
      const totalSP = player.skills.vocabulario + player.skills.gramatica + player.skills.leitura + player.skills.cultura;
      const isWinner = player.id === this.resultData.winner.id;
      const prefix = isWinner ? '\u2B50 ' : `${idx + 1}. `;
      const housing = HOUSING_DATA[player.housing];

      const cardY = 370 + idx * 100;
      const cardW = 700;
      const cardH = 80;
      const cardLeft = width / 2 - cardW / 2;

      // Ranking card (rounded rect with colored left stripe)
      const gfx = this.add.graphics();
      // Shadow
      gfx.fillStyle(0x000000, 0.3);
      gfx.fillRoundedRect(cardLeft + 3, cardY + 3, cardW, cardH, 10);
      // Card bg
      gfx.fillStyle(0x2A1A00, 0.9);
      gfx.fillRoundedRect(cardLeft, cardY, cardW, cardH, 10);
      // Left color stripe
      gfx.fillStyle(player.color, 1);
      gfx.fillRoundedRect(cardLeft, cardY, 8, cardH, { tl: 10, bl: 10, tr: 0, br: 0 });
      // Gold border
      if (isWinner) {
        gfx.lineStyle(2, COLORS.gold, 0.8);
        gfx.strokeRoundedRect(cardLeft, cardY, cardW, cardH, 10);
      }

      // Name line
      this.add.text(cardLeft + 25, cardY + 15, `${prefix}${player.name}`, {
        fontSize: FONTS.dashboardName,
        color: pColor,
        fontFamily: FONT_TITLE,
        fontStyle: 'bold',
      });

      // Stats line
      const statsStr = `SP: ${totalSP} (V:${player.skills.vocabulario} G:${player.skills.gramatica} L:${player.skills.leitura} C:${player.skills.cultura})  |  \u20AC${player.euros}  |  ${housing.name}  |  Milestones: ${player.milestones.length}`;
      this.add.text(cardLeft + 25, cardY + 48, statsStr, {
        fontSize: FONTS.bodySmall,
        color: '#ccc',
        fontFamily: FONT_BODY,
      });
    });

    // Play again button
    createButton({
      scene: this,
      x: width / 2,
      y: height - 130,
      width: 240,
      height: 56,
      label: 'Play Again',
      fontSize: '24px',
      fontFamily: FONT_TITLE,
      color: UI_COLORS.terracotta,
      hoverColor: UI_COLORS.terracottaHover,
      radius: 14,
      onClick: () => this.scene.start('MenuScene'),
    });

    // Obrigado message
    this.add.text(width / 2, height - 55, 'Obrigado por jogar! / Thank you for playing!', {
      fontSize: FONTS.bodySmall,
      color: '#888',
      fontFamily: FONT_BODY,
      fontStyle: 'italic',
    }).setOrigin(0.5);
  }

  private spawnConfetti(width: number, height: number): void {
    const colors = UI_COLORS.confettiColors;

    // Initial burst — 60 pieces
    for (let i = 0; i < 60; i++) {
      const x = Phaser.Math.Between(60, width - 60);
      const size = Phaser.Math.Between(4, 12);
      const color = colors[i % colors.length];
      const isCircle = Math.random() > 0.5;

      const confetti = isCircle
        ? this.add.circle(x, -20, size / 2, color, 0.9)
        : this.add.rectangle(x, -20, size, size * 2.5, color, 0.9);
      confetti.setAngle(Phaser.Math.Between(0, 360));

      this.tweens.add({
        targets: confetti,
        y: Phaser.Math.Between(100, height - 50),
        x: x + Phaser.Math.Between(-120, 120),
        angle: confetti.angle + Phaser.Math.Between(-360, 360),
        alpha: { from: 0.95, to: 0.15 },
        duration: Phaser.Math.Between(2000, 5000),
        delay: Phaser.Math.Between(0, 800),
        ease: 'Quad.easeOut',
      });
    }

    // Second wave — 40 more pieces with longer delay
    for (let i = 0; i < 40; i++) {
      const x = Phaser.Math.Between(100, width - 100);
      const size = Phaser.Math.Between(3, 8);
      const color = colors[i % colors.length];
      const confetti = this.add.rectangle(x, -30, size, size * 2, color, 0.8);
      confetti.setAngle(Phaser.Math.Between(0, 360));

      this.tweens.add({
        targets: confetti,
        y: Phaser.Math.Between(200, height),
        x: x + Phaser.Math.Between(-60, 60),
        angle: confetti.angle + Phaser.Math.Between(-180, 180),
        alpha: { from: 0.8, to: 0 },
        duration: Phaser.Math.Between(3000, 6000),
        delay: Phaser.Math.Between(1000, 2500),
        ease: 'Sine.easeOut',
      });
    }
  }
}
