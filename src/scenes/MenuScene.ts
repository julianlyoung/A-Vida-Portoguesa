import Phaser from 'phaser';
import { COLORS, PLAYER_COLORS, GameConfig } from '@/types';
import { FONTS, FONT_TITLE, FONT_BODY, UI_COLORS } from '@/ui/theme';
import { drawAzulejoBorder } from '@/ui/azulejo';
import { createButton } from '@/ui/button';
import { SoundManager } from '@/systems/SoundManager';

export class MenuScene extends Phaser.Scene {
  private playerCount = 2;
  private playerNames: string[] = ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6'];
  private nameTexts: Phaser.GameObjects.Text[] = [];
  private countText!: Phaser.GameObjects.Text;
  private dotGraphics: Phaser.GameObjects.Arc[] = [];
  private soundManager!: SoundManager;

  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    const { width, height } = this.cameras.main;
    this.cameras.main.setBackgroundColor(COLORS.warmBg);

    // Sound
    this.soundManager = new SoundManager(this);
    this.soundManager.playLoop('bg-music-menu', { volume: 0.4 });

    // Azulejo border
    drawAzulejoBorder(this, width, height);

    // Title — scale bounce in
    const title = this.add.text(width / 2, 100, 'A Vida Portuguesa', {
      fontSize: FONTS.heroTitle,
      color: '#c4a35a',
      fontFamily: FONT_TITLE,
      fontStyle: 'bold',
      stroke: '#1a0a00',
      strokeThickness: 2,
    }).setOrigin(0.5).setScale(0.8).setAlpha(0);

    this.tweens.add({
      targets: title,
      scaleX: 1, scaleY: 1, alpha: 1,
      duration: 500,
      ease: 'Back.easeOut',
    });

    const subtitleMenu = this.add.text(width / 2, 170, 'A Portuguese Language Learning Board Game', {
      fontSize: FONTS.subtitle,
      color: '#fff8ee',
      fontFamily: FONT_BODY,
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: subtitleMenu,
      alpha: 1,
      duration: 400,
      delay: 200,
      ease: 'Quad.easeOut',
    });

    // Decorative line
    const line = this.add.graphics();
    line.lineStyle(2, COLORS.gold, 0.5);
    line.lineBetween(width / 2 - 300, 210, width / 2 + 300, 210);

    // Player count selector
    this.add.text(width / 2, 270, 'Number of Players', {
      fontSize: FONTS.cardTitle,
      color: '#fff8ee',
      fontFamily: FONT_BODY,
    }).setOrigin(0.5);

    // Minus button (rounded)
    const minusBtn = createButton({
      scene: this, x: width / 2 - 120, y: 330, width: 60, height: 50,
      label: '-', fontSize: '28px', radius: 12,
      onClick: () => {
        if (this.playerCount > 2) {
          this.playerCount--;
          this.countText.setText(String(this.playerCount));
          this.updatePlayerList();
        }
      },
    });

    this.countText = this.add.text(width / 2, 330, String(this.playerCount), {
      fontSize: '36px',
      color: '#c4a35a',
      fontFamily: FONT_TITLE,
      fontStyle: 'bold',
    }).setOrigin(0.5);

    // Plus button (rounded)
    const plusBtn = createButton({
      scene: this, x: width / 2 + 120, y: 330, width: 60, height: 50,
      label: '+', fontSize: '28px', radius: 12,
      onClick: () => {
        if (this.playerCount < 6) {
          this.playerCount++;
          this.countText.setText(String(this.playerCount));
          this.updatePlayerList();
        }
      },
    });

    // Player name list
    this.add.text(width / 2, 400, 'Player Names (click to edit)', {
      fontSize: FONTS.bodySmall,
      color: '#999',
      fontFamily: FONT_BODY,
    }).setOrigin(0.5);

    const listStartY = 455;
    const rowSpacing = 55;

    for (let i = 0; i < 6; i++) {
      const colorHex = '#' + PLAYER_COLORS[i].toString(16).padStart(6, '0');
      const y = listStartY + i * rowSpacing;

      const dot = this.add.circle(width / 2 - 180, y, 10, PLAYER_COLORS[i]);
      this.dotGraphics.push(dot);

      const nameText = this.add.text(width / 2 - 155, y, this.playerNames[i], {
        fontSize: FONTS.hudPlayerName,
        color: colorHex,
        fontFamily: FONT_BODY,
        backgroundColor: '#2a1a00',
        padding: { x: 10, y: 6 },
        fixedWidth: 320,
      }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true });

      nameText.on('pointerdown', () => this.editPlayerName(i));
      this.nameTexts.push(nameText);

      if (i >= this.playerCount) {
        nameText.setVisible(false);
        dot.setVisible(false);
      }
    }

    // Start button (terracotta, rounded, gold stroke)
    createButton({
      scene: this,
      x: width / 2,
      y: height - 160,
      width: 280,
      height: 60,
      label: 'Start Game',
      fontSize: '28px',
      fontFamily: FONT_TITLE,
      color: UI_COLORS.terracotta,
      hoverColor: UI_COLORS.terracottaHover,
      radius: 14,
      onClick: () => this.startGame(),
    });

    // Rules hint
    this.add.text(width / 2, height - 80, 'Navigate life in Portugal. Learn Portuguese. Race to citizenship!', {
      fontSize: FONTS.bodySmall,
      color: '#888',
      fontFamily: FONT_BODY,
    }).setOrigin(0.5);
  }

  private updatePlayerList(): void {
    for (let i = 0; i < 6; i++) {
      const visible = i < this.playerCount;
      this.nameTexts[i].setVisible(visible);
      this.dotGraphics[i].setVisible(visible);
    }
  }

  private editPlayerName(index: number): void {
    if (index >= this.playerCount) return;

    const input = document.getElementById('challenge-input') as HTMLInputElement;
    if (!input) return;

    const canvas = this.game.canvas;
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width / canvas.width;
    const scaleY = rect.height / canvas.height;
    const { width } = this.cameras.main;

    const listStartY = 455;
    const rowSpacing = 55;

    input.style.display = 'block';
    input.style.left = `${(width / 2 - 155) * scaleX}px`;
    input.style.top = `${(listStartY + index * rowSpacing - 15) * scaleY}px`;
    input.style.width = `${320 * scaleX}px`;
    input.value = this.playerNames[index];
    input.focus();
    input.select();

    const handleDone = () => {
      const newName = input.value.trim() || `Player ${index + 1}`;
      this.playerNames[index] = newName;
      this.nameTexts[index].setText(newName);
      input.style.display = 'none';
      input.removeEventListener('keydown', handleKeyDown);
      input.removeEventListener('blur', handleDone);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') handleDone();
      if (e.key === 'Escape') {
        input.style.display = 'none';
        input.removeEventListener('keydown', handleKeyDown);
        input.removeEventListener('blur', handleDone);
      }
    };

    input.addEventListener('keydown', handleKeyDown);
    input.addEventListener('blur', handleDone);
  }

  private startGame(): void {
    const input = document.getElementById('challenge-input') as HTMLInputElement;
    if (input) input.style.display = 'none';

    // Fade out menu music before transitioning
    this.soundManager.fadeOut('bg-music-menu', 1200);

    const config: GameConfig = {
      playerCount: this.playerCount,
      playerNames: this.playerNames.slice(0, this.playerCount),
      playerColors: PLAYER_COLORS.slice(0, this.playerCount),
    };

    this.time.delayedCall(1200, () => {
      this.scene.start('BoardScene', { gameConfig: config });
    });
  }
}
