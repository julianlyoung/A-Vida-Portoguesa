import Phaser from 'phaser';
import {
  COLORS, TILE_COLORS, PLAYER_COLORS, ACT_NAMES, HOUSING_DATA, ITEMS,
  GameConfig, PlayerState, Tile, TileType, ActNumber, SkillCategory,
  ItemType, ItemData, SabotageCardType, Region, HousingLevel, LanguageLevel,
} from '@/types';
import { boardData } from '@/data/board';
import { challenges } from '@/data/challenges';
import { PlayerManager } from '@/systems/PlayerManager';
import { TurnManager } from '@/systems/TurnManager';
import { BoardManager } from '@/systems/BoardManager';
import { ChallengeEngine } from '@/systems/ChallengeEngine';
import { EconomyManager } from '@/systems/EconomyManager';
import { StreakTracker } from '@/systems/StreakTracker';
import { MilestoneTracker } from '@/systems/MilestoneTracker';
import { InventoryManager } from '@/systems/InventoryManager';
import { SABOTAGE_CARDS } from '@/types';
import {
  GAME_WIDTH, GAME_HEIGHT,
  TILE_SIZE, TILE_GAP, BOARD_OFFSET_X, BOARD_OFFSET_Y, HUD_HEIGHT,
  FONTS, FONT_TITLE, FONT_BODY, MINIMAP, TOKEN, UI_COLORS,
  REGION_EMOJIS, CARD,
} from '@/ui/theme';
import { createButton } from '@/ui/button';
import { drawCard } from '@/ui/card';
import { drawTileIcon } from '@/ui/tileIcons';
import { SoundManager } from '@/systems/SoundManager';

export class BoardScene extends Phaser.Scene {
  // Managers
  private playerManager!: PlayerManager;
  private turnManager!: TurnManager;
  private boardManager!: BoardManager;
  private challengeEngine!: ChallengeEngine;
  private economyManager!: EconomyManager;
  private streakTracker!: StreakTracker;
  private milestoneTracker!: MilestoneTracker;
  private inventoryManager!: InventoryManager;
  private soundManager!: SoundManager;

  // UI
  private tileGraphics: Map<number, Phaser.GameObjects.Container> = new Map();
  private playerTokens: Map<number, Phaser.GameObjects.Container> = new Map();
  private currentPulseTween: Phaser.Tweens.Tween | null = null;
  private hudContainer!: Phaser.GameObjects.Container;
  private messageText!: Phaser.GameObjects.Text;
  private rollButtonContainer!: Phaser.GameObjects.Container;
  private diceSprite!: Phaser.GameObjects.Image;
  private controlsPanel!: Phaser.GameObjects.Container;
  private currentPlayerText!: Phaser.GameObjects.Text;
  private boardContainer!: Phaser.GameObjects.Container;
  private overlayContainer!: Phaser.GameObjects.Container;

  // State
  private gameConfig!: GameConfig;
  private isProcessingTurn = false;
  private isOverlayOpen = false;
  private minimapContainer!: Phaser.GameObjects.Container;
  private minimapDots: Map<number, Phaser.GameObjects.Arc> = new Map();
  private tileTooltip: Phaser.GameObjects.Text | null = null;
  private uiCamera!: Phaser.Cameras.Scene2D.Camera;

  constructor() {
    super({ key: 'BoardScene' });
  }

  init(data: { gameConfig: GameConfig }): void {
    this.gameConfig = data.gameConfig;
  }

  create(): void {
    const width = 1920;
    const height = 1080;
    this.cameras.main.setBackgroundColor(COLORS.warmBg);

    // Initialize systems
    this.playerManager = new PlayerManager();
    this.turnManager = new TurnManager(this.gameConfig.playerCount);
    this.boardManager = new BoardManager(boardData);
    this.challengeEngine = new ChallengeEngine(challenges);
    this.economyManager = new EconomyManager();
    this.streakTracker = new StreakTracker(this.gameConfig.playerCount);
    this.milestoneTracker = new MilestoneTracker();
    this.inventoryManager = new InventoryManager();
    this.soundManager = new SoundManager(this);

    // Create players
    for (let i = 0; i < this.gameConfig.playerCount; i++) {
      this.playerManager.createPlayer(i, this.gameConfig.playerNames[i], this.gameConfig.playerColors[i]);
    }

    // Board container (scrollable)
    this.boardContainer = this.add.container(0, 0);

    // Draw board
    this.drawBoard();

    // Place player tokens
    this.createPlayerTokens();

    // Create HUD (fixed, on top)
    this.createHUD();

    // Setup camera for scrolling
    const boardBounds = this.getBoardBounds();
    this.cameras.main.setBounds(0, 0, boardBounds.width + 200, boardBounds.height + HUD_HEIGHT + 300);

    // Enable drag to scroll
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown && !this.isOverlayOpen && pointer.y > HUD_HEIGHT) {
        this.cameras.main.scrollX -= (pointer.x - pointer.prevPosition.x);
        this.cameras.main.scrollY -= (pointer.y - pointer.prevPosition.y);
      }
    });

    // Draw act labels
    this.drawActLabels();

    // Create minimap
    this.createMinimap();

    // Overlay container — rendered only by the UI camera
    this.overlayContainer = this.add.container(0, 0).setScrollFactor(0).setDepth(150);

    // Set up dual cameras
    this.cameras.main.setViewport(0, HUD_HEIGHT, width, height - HUD_HEIGHT);
    this.uiCamera = this.cameras.add(0, 0, width, height);
    this.uiCamera.setBackgroundColor('rgba(0,0,0,0)');
    this.uiCamera.ignore(this.boardContainer);
    this.cameras.main.ignore(this.hudContainer);
    this.cameras.main.ignore(this.controlsPanel);
    this.cameras.main.ignore(this.minimapContainer);
    this.cameras.main.ignore(this.overlayContainer);

    // Start first turn
    this.updateHUD();
    this.showMessage(`${this.getCurrentPlayerName()}'s turn! Click "Roll Dice" to begin.`);
    this.pulseRollButton();

    const startTile = this.boardManager.getTile(0);
    this.cameras.main.setZoom(2.0);
    this.cameras.main.centerOn(
      BOARD_OFFSET_X + startTile.x * (TILE_SIZE + TILE_GAP),
      BOARD_OFFSET_Y + startTile.y * (TILE_SIZE + TILE_GAP)
    );
  }

  private drawBoard(): void {
    const tiles = boardData.tiles;

    for (const tile of tiles) {
      const x = BOARD_OFFSET_X + tile.x * (TILE_SIZE + TILE_GAP);
      const y = BOARD_OFFSET_Y + tile.y * (TILE_SIZE + TILE_GAP);

      const container = this.add.container(x, y);
      this.boardContainer.add(container);

      // Drop shadow
      const shadow = this.add.graphics();
      shadow.fillStyle(0x000000, 0.35);
      shadow.fillRoundedRect(-TILE_SIZE / 2 + 4, -TILE_SIZE / 2 + 4, TILE_SIZE, TILE_SIZE, 10);
      container.add(shadow);

      // Tile background (rounded rect)
      const bg = this.add.graphics();
      bg.fillStyle(TILE_COLORS[tile.type], 0.85);
      bg.fillRoundedRect(-TILE_SIZE / 2, -TILE_SIZE / 2, TILE_SIZE, TILE_SIZE, 10);
      bg.lineStyle(2, COLORS.gold, 0.5);
      bg.strokeRoundedRect(-TILE_SIZE / 2, -TILE_SIZE / 2, TILE_SIZE, TILE_SIZE, 10);
      container.add(bg);

      // Tile number
      const numText = this.add.text(0, -30, String(tile.id), {
        fontSize: FONTS.tileNumber,
        color: '#fff',
        fontFamily: FONT_BODY,
      }).setOrigin(0.5);
      container.add(numText);

      // Procedural vector icon
      const icon = drawTileIcon(this, tile.type, 22);
      icon.setPosition(0, 2);
      container.add(icon);

      // Tile name (truncated at 14 chars)
      const displayName = tile.name.length > 14 ? tile.name.substring(0, 13) + '\u2026' : tile.name;
      const nameText = this.add.text(0, 34, displayName, {
        fontSize: FONTS.tileName,
        color: '#ddd',
        fontFamily: FONT_BODY,
      }).setOrigin(0.5);
      container.add(nameText);

      // Interactive hit area (invisible rect over tile)
      const hitArea = this.add.rectangle(0, 0, TILE_SIZE, TILE_SIZE).setAlpha(0.001);
      hitArea.setInteractive({ useHandCursor: true });
      container.add(hitArea);

      hitArea.on('pointerover', () => {
        bg.clear();
        bg.fillStyle(TILE_COLORS[tile.type], 0.85);
        bg.fillRoundedRect(-TILE_SIZE / 2, -TILE_SIZE / 2, TILE_SIZE, TILE_SIZE, 10);
        bg.lineStyle(3, 0xFFFFFF, 1);
        bg.strokeRoundedRect(-TILE_SIZE / 2, -TILE_SIZE / 2, TILE_SIZE, TILE_SIZE, 10);
        this.showTileInfo(tile);
      });
      hitArea.on('pointerout', () => {
        bg.clear();
        bg.fillStyle(TILE_COLORS[tile.type], 0.85);
        bg.fillRoundedRect(-TILE_SIZE / 2, -TILE_SIZE / 2, TILE_SIZE, TILE_SIZE, 10);
        bg.lineStyle(2, COLORS.gold, 0.5);
        bg.strokeRoundedRect(-TILE_SIZE / 2, -TILE_SIZE / 2, TILE_SIZE, TILE_SIZE, 10);
        this.hideTileTooltip();
      });

      // Draw connections to next tiles
      for (const nextId of tile.nextTiles) {
        const nextTile = tiles.find(t => t.id === nextId);
        if (nextTile) {
          const nx = BOARD_OFFSET_X + nextTile.x * (TILE_SIZE + TILE_GAP);
          const ny = BOARD_OFFSET_Y + nextTile.y * (TILE_SIZE + TILE_GAP);
          const line = this.add.graphics();
          const isBranch = tile.type === 'branch';
          line.lineStyle(isBranch ? 3.5 : 3, COLORS.gold, isBranch ? 0.6 : 0.45);
          line.lineBetween(x, y, nx, ny);
          // Directional dot at 70% along the line
          const dotX = x + (nx - x) * 0.7;
          const dotY = y + (ny - y) * 0.7;
          line.fillStyle(COLORS.gold, isBranch ? 0.7 : 0.5);
          line.fillCircle(dotX, dotY, isBranch ? 4 : 3);
          this.boardContainer.add(line);
          this.boardContainer.sendToBack(line);
        }
      }

      // Make branch tiles visually distinct
      if (tile.type === 'branch') {
        const branchGlow = this.add.graphics();
        branchGlow.lineStyle(3, 0xFFD700, 0.6);
        branchGlow.strokeRoundedRect(-TILE_SIZE / 2 - 4, -TILE_SIZE / 2 - 4, TILE_SIZE + 8, TILE_SIZE + 8, 12);
        container.add(branchGlow);
        container.sendToBack(branchGlow);
        container.sendToBack(shadow);
      }

      this.tileGraphics.set(tile.id, container);
    }
  }

  private static readonly PIECE_KEYS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];

  private createPlayerTokens(): void {
    const players = this.playerManager.getAllPlayers();
    for (const player of players) {
      const tile = this.boardManager.getTile(player.position);
      const x = BOARD_OFFSET_X + tile.x * (TILE_SIZE + TILE_GAP);
      const y = BOARD_OFFSET_Y + tile.y * (TILE_SIZE + TILE_GAP);

      const offsetX = (player.id % 3 - 1) * TOKEN.offset;
      const offsetY = (Math.floor(player.id / 3) - 0.5) * TOKEN.offset;

      const tokenContainer = this.add.container(x + offsetX, y + offsetY);
      tokenContainer.setDepth(10);

      // Kenney meeple sprite
      const pieceKey = `piece-${BoardScene.PIECE_KEYS[player.id] || 'red'}`;
      const meeple = this.add.image(0, -4, pieceKey).setScale(0.6);
      tokenContainer.add(meeple);

      // Player number below meeple
      const numLabel = this.add.text(0, 18, String(player.id + 1), {
        fontSize: FONTS.tokenNumber,
        color: '#fff',
        fontFamily: FONT_BODY,
        fontStyle: 'bold',
        stroke: '#000',
        strokeThickness: 2,
      }).setOrigin(0.5);
      tokenContainer.add(numLabel);

      this.boardContainer.add(tokenContainer);
      this.playerTokens.set(player.id, tokenContainer);
    }

    this.pulseCurrentPlayerToken();
  }

  private pulseCurrentPlayerToken(): void {
    if (this.currentPulseTween) {
      this.currentPulseTween.stop();
      for (const [, token] of this.playerTokens) {
        token.setScale(1);
      }
    }

    const currentId = this.turnManager.getCurrentPlayerId();
    const token = this.playerTokens.get(currentId);
    if (!token) return;

    this.currentPulseTween = this.tweens.add({
      targets: token,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createHUD(): void {
    const width = 1920;

    this.hudContainer = this.add.container(0, 0).setScrollFactor(0).setDepth(100);

    // HUD background
    const hudBg = this.add.graphics();
    hudBg.fillStyle(0x1a0a00, 0.95);
    hudBg.fillRect(0, 0, width, HUD_HEIGHT);
    // Azulejo strip at top
    for (let x = 0; x < width; x += 14) {
      const isBlue = Math.floor(x / 14) % 2 === 0;
      hudBg.fillStyle(isBlue ? UI_COLORS.azulejoBlue : UI_COLORS.azulejoWhite, 0.5);
      hudBg.fillRect(x, 0, 14, 5);
    }
    hudBg.lineStyle(2, COLORS.gold, 0.7);
    hudBg.lineBetween(0, HUD_HEIGHT, width, HUD_HEIGHT);
    this.hudContainer.add(hudBg);

    // === LEFT ZONE: Player color badge + name ===
    const playerBadge = this.add.circle(30, 35, 12, 0xffffff);
    playerBadge.setName('playerBadge');
    this.hudContainer.add(playerBadge);

    this.currentPlayerText = this.add.text(52, 18, '', {
      fontSize: '32px',
      color: '#c4a35a',
      fontFamily: FONT_TITLE,
      fontStyle: 'bold',
    }).setOrigin(0, 0);
    this.hudContainer.add(this.currentPlayerText);

    // === CENTER ZONE: Message ===
    this.messageText = this.add.text(width / 2, 70, '', {
      fontSize: '22px',
      color: '#fff8ee',
      fontFamily: FONT_BODY,
      wordWrap: { width: 800 },
      align: 'center',
    }).setOrigin(0.5, 0);
    this.hudContainer.add(this.messageText);

    // === RIGHT ZONE: Stats grid ===
    const statsText = this.add.text(width - 30, 15, '', {
      fontSize: '18px',
      color: '#ccc',
      fontFamily: FONT_BODY,
      align: 'right',
    }).setOrigin(1, 0);
    statsText.setName('statsText');
    this.hudContainer.add(statsText);

    const skillsText = this.add.text(width - 30, 42, '', {
      fontSize: '16px',
      color: '#ccc',
      fontFamily: FONT_BODY,
      align: 'right',
    }).setOrigin(1, 0);
    skillsText.setName('skillsText');
    this.hudContainer.add(skillsText);

    // === BOTTOM: Player progress bar ===
    const progressGfx = this.add.graphics();
    progressGfx.setName('progressBar');
    this.hudContainer.add(progressGfx);

    // ---- Controls panel (bottom-center floating overlay) ----
    this.createControlsPanel();
  }

  private createControlsPanel(): void {
    const width = 1920;
    const height = 1080;
    const panelW = 600;
    const panelH = 80;
    const panelX = width / 2;
    const panelY = height - panelH / 2 - 20;

    this.controlsPanel = this.add.container(panelX, panelY).setScrollFactor(0).setDepth(110);

    // Rounded background with higher opacity
    const panelBg = this.add.graphics();
    panelBg.fillStyle(0x1a0a00, 0.85);
    panelBg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
    panelBg.lineStyle(1.5, COLORS.gold, 0.4);
    panelBg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
    this.controlsPanel.add(panelBg);

    // LEFT: Dice image (shows static face when idle, animates on roll)
    this.diceSprite = this.add.image(-220, 0, 'die1')
      .setScale(0.7)
      .setOrigin(0.5);
    this.controlsPanel.add(this.diceSprite);

    // CENTER: Roll Dice button — large and prominent
    this.rollButtonContainer = createButton({
      scene: this, x: 0, y: 0, width: 200, height: 54,
      label: 'Roll Dice', fontSize: '22px', fontFamily: FONT_BODY,
      color: UI_COLORS.terracotta, hoverColor: UI_COLORS.terracottaHover,
      onClick: () => this.onRollDice(),
    });
    this.controlsPanel.add(this.rollButtonContainer);

    // RIGHT: Items + Stats buttons
    const itemsBtn = createButton({
      scene: this, x: 170, y: -14, width: 100, height: 36,
      label: 'Items', fontSize: '15px', fontFamily: FONT_BODY,
      color: UI_COLORS.buttonSuccess, hoverColor: UI_COLORS.buttonSuccessHover,
      onClick: () => this.showInventory(),
    });
    this.controlsPanel.add(itemsBtn);

    const dashBtn = createButton({
      scene: this, x: 170, y: 22, width: 100, height: 36,
      label: 'Stats', fontSize: '15px', fontFamily: FONT_BODY,
      color: 0x6B46C1, hoverColor: 0x7C5CD1,
      onClick: () => this.showDashboard(),
    });
    this.controlsPanel.add(dashBtn);
  }

  private pulseRollButton(): void {
    if (this.rollButtonContainer.visible) {
      this.tweens.add({
        targets: this.rollButtonContainer,
        scaleX: 1.05, scaleY: 1.05,
        duration: 600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private stopRollButtonPulse(): void {
    this.tweens.killTweensOf(this.rollButtonContainer);
    this.rollButtonContainer.setScale(1);
  }

  private updateHUD(): void {
    const currentId = this.turnManager.getCurrentPlayerId();
    const player = this.playerManager.getPlayer(currentId);
    const act = ACT_NAMES[player.currentAct];

    // Left zone: badge + name
    const badge = this.hudContainer.getByName('playerBadge') as Phaser.GameObjects.Arc;
    if (badge) badge.setFillStyle(player.color);
    this.currentPlayerText.setText(`${player.name}  \u2014  Act ${player.currentAct}: ${act.pt}`);
    this.currentPlayerText.setColor('#c4a35a');

    // Right zone: stats
    const statsObj = this.hudContainer.getByName('statsText') as Phaser.GameObjects.Text;
    if (statsObj) {
      const h = HOUSING_DATA[player.housing];
      const jobStr = player.job ? `${player.job.name} (+\u20AC${player.job.income}/rd)` : 'Unemployed';
      const streak = this.streakTracker.getStreak(currentId);
      const streakStr = streak >= 3 ? `  Streak: ${streak}x` : '';
      statsObj.setText(`\u20AC${player.euros}  |  ${h.name}  |  ${jobStr}${streakStr}`);
    }

    const skillsObj = this.hudContainer.getByName('skillsText') as Phaser.GameObjects.Text;
    if (skillsObj) {
      skillsObj.setText(
        `V:${player.skills.vocabulario}  G:${player.skills.gramatica}  L:${player.skills.leitura}  C:${player.skills.cultura}  |  Milestones: ${player.milestones.length}/3`
      );
    }

    // Bottom: progress bar
    this.updateProgressBar();
  }

  private updateProgressBar(): void {
    const gfx = this.hudContainer.getByName('progressBar') as Phaser.GameObjects.Graphics;
    if (!gfx) return;
    gfx.clear();

    const barX = 40;
    const barY = HUD_HEIGHT - 18;
    const barW = 1840;
    const barH = 8;
    const totalTiles = 80;

    // Track background
    gfx.fillStyle(0x333333, 0.5);
    gfx.fillRoundedRect(barX, barY, barW, barH, 4);

    // Player markers
    const players = this.playerManager.getAllPlayers();
    for (const p of players) {
      const progress = Math.min(p.position / totalTiles, 1);
      const markerX = barX + progress * barW;
      gfx.fillStyle(p.color, 1);
      gfx.fillCircle(markerX, barY + barH / 2, 6);
      gfx.lineStyle(1.5, 0xffffff, 0.8);
      gfx.strokeCircle(markerX, barY + barH / 2, 6);
    }
  }

  private showMessage(msg: string): void {
    this.messageText.setText(msg);
  }

  private showTileInfo(tile: Tile): void {
    this.hideTileTooltip();
    const pointer = this.input.activePointer;
    const tooltipText = `${tile.name}\n${tile.type.toUpperCase()} \u2014 ${tile.level}\n${tile.description}`;
    this.tileTooltip = this.add.text(pointer.worldX + 15, pointer.worldY - 10, tooltipText, {
      fontSize: FONTS.tooltip,
      color: '#fff8ee',
      backgroundColor: '#2a1a00',
      padding: { x: 10, y: 8 },
      fontFamily: FONT_BODY,
      wordWrap: { width: 300 },
      lineSpacing: 3,
    }).setDepth(200);
    this.boardContainer.add(this.tileTooltip);
  }

  private hideTileTooltip(): void {
    if (this.tileTooltip) {
      this.tileTooltip.destroy();
      this.tileTooltip = null;
    }
  }

  private getCurrentPlayerName(): string {
    const id = this.turnManager.getCurrentPlayerId();
    return this.playerManager.getPlayer(id).name;
  }

  // ============================================================
  // TURN FLOW
  // ============================================================

  private async onRollDice(): Promise<void> {
    if (this.isProcessingTurn) return;
    this.isProcessingTurn = true;
    this.stopRollButtonPulse();
    this.rollButtonContainer.setVisible(false);

    const currentId = this.turnManager.getCurrentPlayerId();
    const player = this.playerManager.getPlayer(currentId);

    if (player.turnsToSkip > 0) {
      player.turnsToSkip--;
      this.showMessage(`${player.name} must skip this turn! (${player.turnsToSkip} more skips remaining)`);
      await this.delay(2000);
      await this.endTurn();
      return;
    }

    const hasPasse = player.items.includes('passe');
    const roll = hasPasse ? this.turnManager.rollDoubleDice() : this.turnManager.rollDice();

    // Animated dice roll — cycle through random numbers
    this.soundManager.play('dice-roll', { volume: 0.6 });
    await this.animateDiceRoll(roll);
    this.showMessage(`${player.name} rolled a ${roll}!${hasPasse ? ' (Passe: best of 2)' : ''}`);

    if (hasPasse) {
      if (player.passeUsesRemaining <= 0) player.passeUsesRemaining = 3;
      player.passeUsesRemaining--;
      if (player.passeUsesRemaining <= 0) {
        this.playerManager.removeItem(currentId, 'passe');
      }
    }

    await this.delay(1000);

    const destination = this.boardManager.calculateDestination(player.position, roll);
    const destTile = this.boardManager.getTile(destination);

    if (destTile.type === 'branch') {
      await this.movePlayerToken(currentId, destination);
      await this.handleBranch(currentId, destTile);
      return;
    }

    await this.movePlayerToken(currentId, destination);
    await this.resolveTile(currentId, destination);
  }

  private async movePlayerToken(playerId: number, tileId: number): Promise<void> {
    this.playerManager.movePlayer(playerId, tileId);
    const tile = this.boardManager.getTile(tileId);
    const token = this.playerTokens.get(playerId)!;

    const x = BOARD_OFFSET_X + tile.x * (TILE_SIZE + TILE_GAP) + (playerId % 3 - 1) * TOKEN.offset;
    const y = BOARD_OFFSET_Y + tile.y * (TILE_SIZE + TILE_GAP) + (Math.floor(playerId / 3) - 0.5) * TOKEN.offset;

    const player = this.playerManager.getPlayer(playerId);
    player.currentAct = tile.act;

    // Zoom in close during movement
    this.cameras.main.zoomTo(2.2, 400, 'Sine.easeInOut');
    this.soundManager.play('token-move', { volume: 0.5 });

    this.tweens.add({
      targets: token,
      x, y,
      duration: 500,
      ease: 'Back.easeOut',
    });

    this.cameras.main.pan(
      BOARD_OFFSET_X + tile.x * (TILE_SIZE + TILE_GAP),
      BOARD_OFFSET_Y + tile.y * (TILE_SIZE + TILE_GAP),
      500
    );

    await this.delay(600);

    // Token landing bounce
    this.tweens.add({
      targets: token,
      scaleX: 1.4, scaleY: 0.7,
      duration: 100,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: token,
          scaleX: 0.9, scaleY: 1.15,
          duration: 80,
          yoyo: true,
          ease: 'Quad.easeOut',
        });
      },
    });

    this.updateHUD();
    this.updateMinimap();
  }

  private async resolveTile(playerId: number, tileId: number): Promise<void> {
    const tile = this.boardManager.getTile(tileId);
    const player = this.playerManager.getPlayer(playerId);

    this.glowTile(tileId);
    this.showMessage(`${player.name} landed on: ${tile.name} (${tile.type})`);
    await this.delay(1200);

    this.cameras.main.zoomTo(1.2, 500, 'Sine.easeInOut');
    await this.delay(500);

    switch (tile.type) {
      case 'desafio':
        await this.handleChallenge(playerId, tile.level);
        break;
      case 'vida':
        this.soundManager.play('life-event', { volume: 0.6 });
        await this.handleLifeEvent(playerId);
        break;
      case 'mercado':
        this.soundManager.play('shop-open', { volume: 0.5 });
        await this.handleMarket(playerId);
        break;
      case 'armadilha':
        this.soundManager.play('trap-warning', { volume: 0.7 });
        await this.handleTrap(playerId, tile.level);
        break;
      case 'encontro':
        this.soundManager.play('duel-start', { volume: 0.6 });
        await this.handleEncounter(playerId, tile.level);
        break;
      case 'descanso': {
        // Cozy rest — warm flash
        this.flashOverlay(0xD69E2E, 0.1, 600);
        this.soundManager.play('rest-cafe', { volume: 0.3 });
        const token = this.playerTokens.get(playerId);
        if (token) {
          // Gentle float animation
          this.tweens.add({
            targets: token,
            y: token.y - 8,
            duration: 800,
            yoyo: true,
            ease: 'Sine.easeInOut',
          });
        }
        this.showMessage(`${player.name} rests. Review your stats and prepare for the next challenge.`);
        await this.delay(2000);
        this.sound.stopByKey('rest-cafe');
        break;
      }
      case 'atalho':
        await this.handleShortcut(playerId, tile.level);
        break;
      case 'start':
      case 'checkpoint':
        this.soundManager.play('checkpoint-fanfare', { volume: 0.5 });
        this.showMessage(`${player.name} is at a checkpoint. Safe!`);
        await this.delay(1500);
        break;
      case 'cidadania':
        await this.handleCitizenship(playerId);
        break;
      default:
        break;
    }

    const newMilestones = this.milestoneTracker.checkAndAwardMilestones(player);
    if (newMilestones.length > 0) {
      for (const m of newMilestones) {
        // Milestone celebration!
        this.soundManager.play('milestone-unlock', { volume: 0.7 });
        this.flashOverlay(0xC4A35A, 0.3, 500);
        this.spawnParticles(960, 400, 0xC4A35A, 20);
        this.spawnParticles(760, 300, 0xE53E3E, 10);
        this.spawnParticles(1160, 300, 0x3182CE, 10);

        // Big milestone text that scales in
        const milestoneText = this.add.text(960, 540, `\u2B50 ${m} \u2B50`, {
          fontSize: '36px',
          color: '#c4a35a',
          fontFamily: FONT_TITLE,
          fontStyle: 'bold',
          stroke: '#000',
          strokeThickness: 4,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(260).setScale(0.1);

        this.tweens.add({
          targets: milestoneText,
          scaleX: 1, scaleY: 1,
          duration: 400,
          ease: 'Back.easeOut',
          onComplete: () => {
            this.tweens.add({
              targets: milestoneText,
              alpha: 0, y: milestoneText.y - 50,
              duration: 800,
              delay: 1200,
              ease: 'Quad.easeIn',
              onComplete: () => milestoneText.destroy(),
            });
          },
        });

        this.showMessage(`Milestone earned: ${m}!`);
        await this.delay(2500);
      }
    }

    await this.endTurn();
  }

  // ============================================================
  // TILE HANDLERS
  // ============================================================

  private async handleChallenge(playerId: number, level: LanguageLevel): Promise<void> {
    const player = this.playerManager.getPlayer(playerId);
    const challenge = this.challengeEngine.getChallenge(level);

    if (!challenge) {
      this.showMessage('No challenges available. Moving on...');
      await this.delay(1500);
      return;
    }

    const result = await this.showChallengeUI(player, challenge);

    if (result.correct) {
      const multiplier = this.streakTracker.getMultiplier(playerId);
      const housingBonus = HOUSING_DATA[player.housing].bonusSP;
      const cursoActive = player.cursoRemaining > 0;
      const spMultiplier = cursoActive ? 2 : 1;

      const earnedSP = Math.floor(challenge.points_value * spMultiplier + housingBonus);
      const earnedEuros = Math.floor(challenge.euros_value * multiplier);

      this.playerManager.updateSkill(playerId, challenge.category, earnedSP);
      this.playerManager.updateEuros(playerId, earnedEuros);
      this.streakTracker.recordCorrect(playerId);

      if (cursoActive) {
        player.cursoRemaining--;
      }

      this.soundManager.play('coin-collect', { volume: 0.5 });
      const streakMsg = multiplier > 1 ? ` (${multiplier}x streak!)` : '';
      if (multiplier > 1) {
        this.soundManager.play('streak-bonus', { volume: 0.6 });
      }
      this.flashOverlay(0x38A169, 0.15, 300);
      this.showMessage(`Correct! +${earnedSP} ${challenge.category} SP, +\u20AC${earnedEuros}${streakMsg}`);
    } else {
      this.streakTracker.recordWrong(playerId);
      if (result.partialCredit) {
        const halfSP = Math.floor(challenge.points_value / 2);
        const halfEuros = Math.floor(challenge.euros_value / 2);
        this.playerManager.updateSkill(playerId, challenge.category, halfSP);
        this.playerManager.updateEuros(playerId, halfEuros);
        this.showMessage(`Close! Partial credit: +${halfSP} SP, +\u20AC${halfEuros}`);
      } else {
        this.showMessage(`Wrong! No points earned.`);
      }
    }

    player.challengeHistory.push(challenge.id);
    this.updateHUD();
  }

  private async handleLifeEvent(playerId: number): Promise<void> {
    const player = this.playerManager.getPlayer(playerId);
    const { lifeEvents } = await import('@/data/lifeEvents');

    if (!lifeEvents || lifeEvents.length === 0) {
      this.showMessage('No life events available.');
      await this.delay(1500);
      return;
    }

    const event = lifeEvents[Math.floor(Math.random() * lifeEvents.length)];
    this.showMessage(`Life Event: ${event.name}\n${event.description}`);
    await this.delay(2500);

    let successes = 0;
    for (const challenge of event.challenges) {
      const result = await this.showChallengeUI(player, challenge);
      if (result.correct || result.partialCredit) successes++;
      player.challengeHistory.push(challenge.id);
    }

    const passed = successes >= Math.ceil(event.challenges.length / 2);

    if (passed) {
      const r = event.reward;
      this.showMessage(`Success! ${r.description}`);
      if (r.euros) this.playerManager.updateEuros(playerId, r.euros);
      if (r.skillPoints) {
        for (const [cat, pts] of Object.entries(r.skillPoints)) {
          this.playerManager.updateSkill(playerId, cat as SkillCategory, pts!);
        }
      }
      if (r.housingUpgrade) {
        const levels: HousingLevel[] = ['hostel', 'quarto', 't1', 'moradia'];
        const idx = levels.indexOf(player.housing);
        if (idx < levels.length - 1) this.playerManager.setHousing(playerId, levels[idx + 1]);
      }
      if (r.jobGain) this.playerManager.setJob(playerId, r.jobGain);
      if (r.friendCard) this.playerManager.addFriendCard(playerId);
      if (r.partnerCard) player.hasPartner = true;
      if (r.advanceTiles) {
        const dest = this.boardManager.calculateDestination(player.position, r.advanceTiles);
        await this.movePlayerToken(playerId, dest);
      }
      if (r.milestoneProgress) this.playerManager.addMilestone(playerId, r.milestoneProgress);
    } else {
      const p = event.penalty;
      this.showMessage(`Failed! ${p.description}`);
      if (p.euros) this.playerManager.updateEuros(playerId, p.euros);
      if (p.skipTurns) player.turnsToSkip += p.skipTurns;
    }

    this.updateHUD();
    await this.delay(1500);
  }

  private async handleMarket(playerId: number): Promise<void> {
    const player = this.playerManager.getPlayer(playerId);
    await this.showMarketUI(player);
  }

  private async handleTrap(playerId: number, level: LanguageLevel): Promise<void> {
    const player = this.playerManager.getPlayer(playerId);

    if (player.items.includes('seguro')) {
      this.playerManager.removeItem(playerId, 'seguro');
      this.showMessage(`${player.name}'s Insurance blocked the trap!`);
      await this.delay(2000);
      return;
    }

    this.cameraShake(0.012, 300);
    this.flashOverlay(0xFF0000, 0.2, 400);
    this.showMessage(`Trap! ${player.name} faces a penalty challenge. Get it right to avoid the penalty!`);
    await this.delay(2000);

    const challenge = this.challengeEngine.getChallenge(level);
    if (!challenge) {
      this.playerManager.updateEuros(playerId, -300);
      this.showMessage(`No challenge available. Lost \u20AC300!`);
      await this.delay(2000);
      return;
    }

    const result = await this.showChallengeUI(player, challenge);
    player.challengeHistory.push(challenge.id);

    if (result.correct) {
      this.showMessage(`Escaped the trap!`);
      this.streakTracker.recordCorrect(playerId);
    } else {
      this.streakTracker.recordWrong(playerId);
      const penalty = Math.floor(challenge.euros_value * 2);
      this.playerManager.updateEuros(playerId, -penalty);
      this.cameraShake(0.015, 400);
      this.flashOverlay(0xFF0000, 0.25, 500);
      this.showMessage(`Trapped! Lost \u20AC${penalty}.`);
    }

    this.updateHUD();
    await this.delay(1500);
  }

  private async handleEncounter(playerId: number, level: LanguageLevel): Promise<void> {
    const player = this.playerManager.getPlayer(playerId);
    const otherPlayers = this.playerManager.getAllPlayers().filter(p => p.id !== playerId);

    if (otherPlayers.length === 0) {
      this.showMessage('No opponents to duel!');
      await this.delay(1500);
      return;
    }

    const opponent = otherPlayers.reduce((closest, p) =>
      Math.abs(p.position - player.position) < Math.abs(closest.position - player.position) ? p : closest
    );

    await this.showVsPopup(player, opponent);

    // Each player gets a different question (hotseat — same question would be unfair)
    const challenge1 = this.challengeEngine.getChallenge(level);
    if (!challenge1) {
      this.showMessage('No challenge available for duel.');
      await this.delay(1500);
      return;
    }

    this.showMessage(`${player.name}'s turn to answer...`);
    await this.delay(1000);
    const result1 = await this.showChallengeUI(player, challenge1);

    const challenge2 = this.challengeEngine.getChallenge(level);
    if (!challenge2) {
      this.showMessage('No second challenge available for duel.');
      await this.delay(1500);
      return;
    }

    this.showMessage(`${opponent.name}'s turn to answer...`);
    await this.delay(1000);
    const result2 = await this.showChallengeUI(opponent, challenge2);

    if (result1.correct && result2.correct) {
      const drawBonus = 100;
      this.playerManager.updateEuros(playerId, drawBonus);
      this.playerManager.updateEuros(opponent.id, drawBonus);
      this.showMessage(`Draw! Both answered correctly. ${player.name} and ${opponent.name} each receive +\u20AC${drawBonus}.`);
      this.updateHUD();
      await this.delay(1500);
      return;
    } else if (!result1.correct && !result2.correct) {
      this.showMessage('Both players got it wrong! No winner.');
      await this.delay(1500);
      return;
    }

    let winnerId: number;
    let loserId: number;

    if (result1.correct) {
      winnerId = playerId;
      loserId = opponent.id;
    } else {
      winnerId = opponent.id;
      loserId = playerId;
    }

    const winner = this.playerManager.getPlayer(winnerId);
    const loser = this.playerManager.getPlayer(loserId);

    const betAmount = 300;
    this.playerManager.updateEuros(winnerId, betAmount);
    this.playerManager.updateEuros(loserId, -betAmount);

    this.flashOverlay(winner.color, 0.2, 400);
    this.showMessage(`${winner.name} wins the duel! +\u20AC${betAmount} from ${loser.name}.`);
    this.updateHUD();
    await this.delay(1500);
  }

  private async showVsPopup(player: PlayerState, opponent: PlayerState): Promise<void> {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const elements: Phaser.GameObjects.GameObject[] = [];

    // Dim overlay
    const dimBg = this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.8);
    this.overlayContainer.add(dimBg);
    elements.push(dimBg);

    // VS sprite in the center — starts at scale 0
    const vsSprite = this.add.image(cx, cy, 'vs').setOrigin(0.5).setScale(0);
    this.overlayContainer.add(vsSprite);
    elements.push(vsSprite);

    // Player name (left of VS) — starts slightly further out, drifts inward
    const playerColor = '#' + player.color.toString(16).padStart(6, '0');
    const playerName = this.add.text(cx - 380, cy, player.name, {
      fontSize: '52px',
      color: playerColor,
      fontFamily: FONT_TITLE,
      fontStyle: 'bold',
      stroke: '#000',
      strokeThickness: 4,
    }).setOrigin(1, 0.5).setAlpha(0);
    this.overlayContainer.add(playerName);
    elements.push(playerName);

    // Opponent name (right of VS) — starts slightly further out, drifts inward
    const opponentColor = '#' + opponent.color.toString(16).padStart(6, '0');
    const opponentName = this.add.text(cx + 380, cy, opponent.name, {
      fontSize: '52px',
      color: opponentColor,
      fontFamily: FONT_TITLE,
      fontStyle: 'bold',
      stroke: '#000',
      strokeThickness: 4,
    }).setOrigin(0, 0.5).setAlpha(0);
    this.overlayContainer.add(opponentName);
    elements.push(opponentName);

    // "DUEL!" subtitle below VS sprite
    const duelText = this.add.text(cx, cy + 200, 'DUEL!', {
      fontSize: '32px',
      color: '#c4a35a',
      fontFamily: FONT_TITLE,
      fontStyle: 'bold',
      stroke: '#000',
      strokeThickness: 2,
    }).setOrigin(0.5).setAlpha(0);
    this.overlayContainer.add(duelText);
    elements.push(duelText);

    // All animations start simultaneously
    // Names fade in and slowly drift inward
    this.tweens.add({
      targets: playerName,
      alpha: 1,
      duration: 600,
      ease: 'Quad.easeOut',
    });
    this.tweens.add({
      targets: playerName,
      x: cx - 310,
      duration: 2800,
      ease: 'Sine.easeInOut',
    });

    this.tweens.add({
      targets: opponentName,
      alpha: 1,
      duration: 600,
      ease: 'Quad.easeOut',
    });
    this.tweens.add({
      targets: opponentName,
      x: cx + 310,
      duration: 2800,
      ease: 'Sine.easeInOut',
    });

    // VS sprite scales up with bounce
    this.tweens.add({
      targets: vsSprite,
      scaleX: 0.8, scaleY: 0.8,
      duration: 500,
      ease: 'Back.easeOut',
    });

    // DUEL! text fades in
    this.tweens.add({
      targets: duelText,
      alpha: 1,
      duration: 600,
      ease: 'Quad.easeOut',
    });

    // Hold until drift completes then fade out
    await this.delay(2800);

    this.tweens.add({
      targets: elements,
      alpha: 0,
      duration: 400,
      ease: 'Quad.easeIn',
      onComplete: () => {
        elements.forEach(el => el.destroy());
      },
    });

    await this.delay(400);
  }

  private async handleShortcut(playerId: number, level: LanguageLevel): Promise<void> {
    const player = this.playerManager.getPlayer(playerId);

    this.showMessage(`Shortcut opportunity! Answer a hard question to skip ahead 4 tiles.`);
    await this.delay(2000);

    const challenge = this.challengeEngine.getChallenge(level);
    if (!challenge) {
      this.showMessage('No challenge available.');
      await this.delay(1500);
      return;
    }

    const result = await this.showChallengeUI(player, challenge);
    player.challengeHistory.push(challenge.id);

    if (result.correct) {
      this.streakTracker.recordCorrect(playerId);
      const dest = this.boardManager.calculateDestination(player.position, 4);
      this.soundManager.play('shortcut-whoosh', { volume: 0.6 });
      this.flashOverlay(0x26A1E0, 0.2, 400);
      this.showMessage(`Correct! Skipping ahead 4 tiles!`);
      await this.delay(800);
      await this.movePlayerToken(playerId, dest);
    } else {
      this.streakTracker.recordWrong(playerId);
      this.showMessage(`Wrong! No shortcut for you.`);
      await this.delay(1500);
    }
  }

  private async handleBranch(playerId: number, tile: Tile): Promise<void> {
    const player = this.playerManager.getPlayer(playerId);

    if (!tile.branchOptions || tile.branchOptions.length < 2) {
      const next = tile.nextTiles[0];
      await this.movePlayerToken(playerId, next);
      await this.resolveTile(playerId, next);
      return;
    }

    this.showMessage(`${player.name}: Choose your path! Click a region.`);

    this.cameras.main.zoomTo(1.2, 400, 'Sine.easeInOut');
    await this.delay(500);

    const width = this.scale.width;
    const height = this.scale.height;
    const overlay: Phaser.GameObjects.GameObject[] = [];
    this.isOverlayOpen = true;

    return new Promise<void>((resolve) => {
      const regionLabels: Record<string, string> = {
        lisboa: 'Lisboa \u2014 Urban, fast-paced',
        porto: 'Porto \u2014 Traditional, food bonus',
        algarve: 'Algarve \u2014 Tourist, easier',
        alentejo: 'Alentejo \u2014 Rural, high value',
      };

      // Backdrop
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, UI_COLORS.overlayAlpha)
        .setScrollFactor(0).setDepth(199);
      this.overlayContainer.add(bg);
      overlay.push(bg);

      // Card
      const cardGfx = drawCard({
        scene: this,
        x: width / 2,
        y: height / 2,
        width: 500,
        height: tile.branchOptions!.length * 80 + 120,
        depth: 200,
      });
      this.overlayContainer.add(cardGfx);
      overlay.push(cardGfx);

      // Title
      const titleText = this.add.text(width / 2, height / 2 - (tile.branchOptions!.length * 40 + 20), 'Choose Your Path', {
        fontSize: FONTS.cardTitle,
        color: '#c4a35a',
        fontFamily: FONT_TITLE,
        fontStyle: 'bold',
      }).setOrigin(0.5).setScrollFactor(0).setDepth(201);
      this.overlayContainer.add(titleText);
      overlay.push(titleText);

      tile.branchOptions!.forEach((region, idx) => {
        const emoji = REGION_EMOJIS[region] || '';
        const label = `${emoji} ${regionLabels[region] || region}`;
        const btnY = height / 2 - (tile.branchOptions!.length - 1) * 40 + idx * 80 + 20;

        const btn = createButton({
          scene: this,
          x: width / 2,
          y: btnY,
          width: 400,
          height: 60,
          label,
          fontSize: FONTS.body,
          radius: 12,
          onClick: async () => {
            this.soundManager.play('branch-choice', { volume: 0.5 });
            player.chosenRegion = region;
            this.isOverlayOpen = false;
            overlay.forEach(c => c.destroy());
            const nextTileId = tile.nextTiles[idx];
            await this.movePlayerToken(playerId, nextTileId);
            await this.resolveTile(playerId, nextTileId);
            resolve();
          },
        }).setScrollFactor(0).setDepth(201);
        this.overlayContainer.add(btn);
        overlay.push(btn);
      });
    });
  }

  private async handleCitizenship(playerId: number): Promise<void> {
    const player = this.playerManager.getPlayer(playerId);

    if (!this.playerManager.meetsWinConditions(playerId)) {
      const level = this.playerManager.getLanguageLevel(playerId);
      this.showMessage(
        `${player.name} reached the Citizenship tile but doesn't meet all requirements!\n` +
        `Need: B1+ level (current: ${level}), \u20AC5000+ (current: \u20AC${player.euros}), 3+ milestones (current: ${player.milestones.length})\n` +
        `Returning to checkpoint...`
      );
      await this.delay(4000);

      const checkpoint = this.boardManager.getCheckpointBefore(player.position);
      await this.movePlayerToken(playerId, checkpoint);
      return;
    }

    this.showMessage(`${player.name} qualifies for the Citizenship Test! 10 questions, need 7/10 to pass. No hints, no items!`);
    await this.delay(3000);

    const questions = this.challengeEngine.getCitizenshipTestQuestions();
    let score = 0;

    for (let i = 0; i < questions.length; i++) {
      this.showMessage(`Citizenship Test: Question ${i + 1}/10`);
      await this.delay(1000);
      const result = await this.showChallengeUI(player, questions[i], true);
      if (result.correct) score++;
      this.showMessage(`${result.correct ? 'Correct!' : 'Wrong.'} Score: ${score}/${i + 1}. ${questions[i].explanation}`);
      await this.delay(2000);
    }

    if (score >= 7) {
      this.soundManager.play('victory-fanfare', { volume: 0.8 });
      this.flashOverlay(0xC4A35A, 0.4, 800);
      this.cameraShake(0.005, 500);
      this.spawnParticles(960, 400, 0xC4A35A, 24);
      this.spawnParticles(760, 500, 0xE53E3E, 12);
      this.spawnParticles(1160, 500, 0x3182CE, 12);
      this.spawnParticles(960, 600, 0x38A169, 12);
      this.showMessage(`${player.name} PASSED the Citizenship Test with ${score}/10! PARAB\u00C9NS!`);
      await this.delay(3000);
      this.scene.start('ResultScene', {
        winner: player,
        allPlayers: this.playerManager.getAllPlayers(),
        round: this.turnManager.getRound(),
      });
      return;
    } else {
      this.showMessage(`${player.name} scored ${score}/10. Need 7 to pass. Returning to checkpoint...`);
      await this.delay(3000);
      const checkpoint = this.boardManager.getCheckpointBefore(player.position);
      await this.movePlayerToken(playerId, checkpoint);
    }
  }

  // ============================================================
  // CHALLENGE UI
  // ============================================================

  private showChallengeUI(
    player: PlayerState,
    challenge: import('@/types').Challenge,
    noHints = false
  ): Promise<{ correct: boolean; partialCredit: boolean }> {
    return new Promise((resolve) => {
      const width = this.scale.width;
      const height = this.scale.height;
      const overlay: Phaser.GameObjects.GameObject[] = [];
      const addOvl = (obj: Phaser.GameObjects.GameObject) => { overlay.push(obj); this.overlayContainer.add(obj); };
      let resolved = false;
      let timeoutCall: Phaser.Time.TimerEvent | null = null;
      this.isOverlayOpen = true;

      this.soundManager.play('challenge-appear', { volume: 0.5 });

      // Backdrop
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, UI_COLORS.overlayAlpha)
        .setScrollFactor(0).setDepth(150);
      addOvl(bg);

      // Card with shadow and azulejo strip
      const cardGfx = drawCard({
        scene: this,
        x: width / 2,
        y: height / 2,
        width: CARD.width,
        height: CARD.height,
      });
      addOvl(cardGfx);

      // Category & level
      const catText = this.add.text(width / 2, height / 2 - 280, `${challenge.category.toUpperCase()} \u2014 ${challenge.level}`, {
        fontSize: FONTS.hudStats,
        color: '#c4a35a',
        fontFamily: FONT_BODY,
      }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
      addOvl(catText);

      // Prompt
      const prompt = this.add.text(width / 2, height / 2 - 220, challenge.prompt_text, {
        fontSize: FONTS.challengePrompt,
        color: '#fff8ee',
        fontFamily: FONT_BODY,
        wordWrap: { width: CARD.width - 80 },
        align: 'center',
      }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
      addOvl(prompt);

      // Timer
      let timeLeft = challenge.timer_seconds;
      const timerText = this.add.text(width / 2 + 400, height / 2 - 280, `${timeLeft}s`, {
        fontSize: FONTS.body,
        color: '#e53e3e',
        fontFamily: FONT_BODY,
        fontStyle: 'bold',
      }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
      addOvl(timerText);

      let tickPlayed = false;
      const timerEvent = this.time.addEvent({
        delay: 1000,
        repeat: timeLeft - 1,
        callback: () => {
          timeLeft--;
          timerText.setText(`${timeLeft}s`);
          if (timeLeft <= 5) timerText.setColor('#ff0000');
          if (timeLeft === 3 && !tickPlayed) {
            tickPlayed = true;
            this.soundManager.play('timer-tick', { volume: 0.4 });
          }
        },
      });

      // Hint
      if (challenge.hint && !noHints) {
        const hintText = this.add.text(width / 2, height / 2 - 160, `Hint: ${challenge.hint}`, {
          fontSize: FONTS.bodySmall,
          color: '#999',
          fontFamily: FONT_BODY,
          fontStyle: 'italic',
        }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
        addOvl(hintText);
      }

      const correctAnswer = Array.isArray(challenge.correct_answer) ? challenge.correct_answer[0] : challenge.correct_answer;

      const cleanup = () => {
        timerEvent.remove();
        if (timeoutCall) timeoutCall.remove();
        overlay.forEach(o => o.destroy());
        const input = document.getElementById('challenge-input') as HTMLInputElement;
        if (input) input.style.display = 'none';
        this.isOverlayOpen = false;
      };

      const showFeedback = (isCorrect: boolean, partialCredit: boolean, selectedBtn?: Phaser.GameObjects.Container) => {
        timerEvent.remove();
        if (timeoutCall) timeoutCall.remove();
        timerText.setText(isCorrect ? 'Correct!' : 'Wrong');
        timerText.setColor(isCorrect ? '#38a169' : '#e53e3e');

        // Audio feedback
        this.soundManager.play(isCorrect ? 'correct' : 'incorrect', { volume: 0.6 });

        // Visual feedback effects
        if (isCorrect) {
          this.spawnParticles(width / 2, height / 2, 0x38A169, 16);
          this.spawnParticles(width / 2 - 100, height / 2 - 50, 0xC4A35A, 8);
          this.spawnParticles(width / 2 + 100, height / 2 - 50, 0x3182CE, 8);
        } else if (!partialCredit) {
          this.cameraShake(0.008, 200);
        }

        if (optionContainers.length > 0) {
          for (const { container: c, option, gfx } of optionContainers) {
            const zone = c.list.find(child => child instanceof Phaser.GameObjects.Zone) as Phaser.GameObjects.Zone | undefined;
            if (zone) zone.disableInteractive();
            gfx.clear();
            if (option === correctAnswer) {
              gfx.fillStyle(0x38a169, 1);
              gfx.fillRoundedRect(-300, -25, 600, 50, 10);
            } else if (c === selectedBtn && !isCorrect) {
              gfx.fillStyle(0xe53e3e, 1);
              gfx.fillRoundedRect(-300, -25, 600, 50, 10);
            } else {
              gfx.fillStyle(0x333333, 1);
              gfx.fillRoundedRect(-300, -25, 600, 50, 10);
            }
          }
        }

        const feedbackColor = isCorrect ? '#38a169' : (partialCredit ? '#d69e2e' : '#e53e3e');
        const feedbackLabel = isCorrect ? 'Correct!' : (partialCredit ? 'Close! Partial credit.' : `Wrong! Answer: ${correctAnswer}`);
        const feedbackText = this.add.text(width / 2, height / 2 + 220, feedbackLabel, {
          fontSize: FONTS.challengeFeedback,
          color: feedbackColor,
          fontFamily: FONT_BODY,
          fontStyle: 'bold',
          wordWrap: { width: CARD.width - 80 },
          align: 'center',
        }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
        addOvl(feedbackText);

        const explanationText = this.add.text(width / 2, height / 2 + 260, challenge.explanation, {
          fontSize: FONTS.bodySmall,
          color: '#ccc',
          fontFamily: FONT_BODY,
          fontStyle: 'italic',
          wordWrap: { width: CARD.width - 80 },
          align: 'center',
        }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
        addOvl(explanationText);

        this.time.delayedCall(2000, () => {
          cleanup();
          resolve({ correct: isCorrect, partialCredit });
        });
      };

      timeoutCall = this.time.delayedCall(challenge.timer_seconds * 1000, () => {
        if (resolved) return;
        resolved = true;
        const input = document.getElementById('challenge-input') as HTMLInputElement;
        if (input) {
          if (activeKeyHandler) {
            input.removeEventListener('keydown', activeKeyHandler);
            activeKeyHandler = null;
          }
          input.style.display = 'none';
        }
        showFeedback(false, false);
      });

      let activeKeyHandler: ((e: KeyboardEvent) => void) | null = null;

      const submitAnswer = (answer: string, selectedBtn?: Phaser.GameObjects.Container) => {
        if (resolved) return;
        resolved = true;
        if (activeKeyHandler) {
          const input = document.getElementById('challenge-input') as HTMLInputElement;
          if (input) input.removeEventListener('keydown', activeKeyHandler);
          activeKeyHandler = null;
        }
        const validation = this.challengeEngine.validateAnswer(challenge.id, answer);
        showFeedback(validation.correct, validation.partialCredit, selectedBtn);
      };

      const optionContainers: Array<{ container: Phaser.GameObjects.Container; option: string; gfx: Phaser.GameObjects.Graphics }> = [];

      if (challenge.wrong_options && challenge.wrong_options.length > 0) {
        const allOptions = [...challenge.wrong_options, correctAnswer]
          .sort(() => Math.random() - 0.5);

        allOptions.forEach((option, idx) => {
          const btnY = height / 2 - 80 + idx * 60;
          const btnContainer = this.add.container(width / 2, btnY).setScrollFactor(0).setDepth(152);

          const btnGfx = this.add.graphics();
          const drawOptionBg = (fillColor: number) => {
            btnGfx.clear();
            btnGfx.fillStyle(fillColor, 1);
            btnGfx.fillRoundedRect(-300, -25, 600, 50, 10);
            btnGfx.lineStyle(1, UI_COLORS.goldAccent, 0.3);
            btnGfx.strokeRoundedRect(-300, -25, 600, 50, 10);
          };
          drawOptionBg(UI_COLORS.buttonPrimary);
          btnContainer.add(btnGfx);

          const btnText = this.add.text(0, 0, option, {
            fontSize: FONTS.challengeOption,
            color: '#fff8ee',
            fontFamily: FONT_BODY,
          }).setOrigin(0.5);
          btnContainer.add(btnText);

          const zone = this.add.zone(0, 0, 600, 50).setInteractive({ useHandCursor: true });
          btnContainer.add(zone);

          zone.on('pointerover', () => { if (!resolved) drawOptionBg(UI_COLORS.buttonPrimaryHover); });
          zone.on('pointerout', () => { if (!resolved) drawOptionBg(UI_COLORS.buttonPrimary); });
          zone.on('pointerdown', () => submitAnswer(option, btnContainer));

          optionContainers.push({ container: btnContainer, option, gfx: btnGfx });
          addOvl(btnContainer);
        });
      } else {
        // Free text input
        const input = document.getElementById('challenge-input') as HTMLInputElement;
        if (input) {
          const canvas = this.game.canvas;
          const rect = canvas.getBoundingClientRect();
          const scaleX = rect.width / canvas.width;
          const scaleY = rect.height / canvas.height;

          input.style.display = 'block';
          input.style.left = `${(width / 2 - 200) * scaleX}px`;
          input.style.top = `${(height / 2 - 20) * scaleY}px`;
          input.style.width = `${400 * scaleX}px`;
          input.value = '';
          input.focus();

          activeKeyHandler = (e: KeyboardEvent) => {
            if (e.key === 'Enter') {
              submitAnswer(input.value.trim());
            }
          };
          input.addEventListener('keydown', activeKeyHandler);

          // Submit button
          const submitBtn = createButton({
            scene: this,
            x: width / 2,
            y: height / 2 + 60,
            width: 160,
            height: 46,
            label: 'Submit',
            color: UI_COLORS.buttonSuccess,
            hoverColor: UI_COLORS.buttonSuccessHover,
            onClick: () => submitAnswer(input.value.trim()),
          }).setScrollFactor(0).setDepth(152);
          addOvl(submitBtn);
        }
      }
    });
  }

  // ============================================================
  // MARKET UI
  // ============================================================

  private async showMarketUI(player: PlayerState): Promise<void> {
    return new Promise((resolve) => {
      const width = this.scale.width;
      const height = this.scale.height;
      const overlay: Phaser.GameObjects.GameObject[] = [];
      const addOvl = (obj: Phaser.GameObjects.GameObject) => { overlay.push(obj); this.overlayContainer.add(obj); };
      this.isOverlayOpen = true;

      // Backdrop
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, UI_COLORS.overlayAlpha)
        .setScrollFactor(0).setDepth(150);
      addOvl(bg);

      // Card
      const cardGfx = drawCard({
        scene: this,
        x: width / 2,
        y: height / 2,
        width: CARD.marketWidth,
        height: CARD.marketHeight,
      });
      addOvl(cardGfx);

      // Title
      const title = this.add.text(width / 2, height / 2 - CARD.marketHeight / 2 + 50, `Mercado \u2014 \u20AC${player.euros} available`, {
        fontSize: FONTS.cardTitle,
        color: '#c4a35a',
        fontFamily: FONT_TITLE,
      }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
      addOvl(title);

      const items = Object.values(ITEMS);
      const startY = height / 2 - CARD.marketHeight / 2 + 100;
      const rowLeft = width / 2 - 420;

      const itemRows: Array<{
        item: ItemData;
        y: number;
        rowGfx: Phaser.GameObjects.Graphics;
        nameStr: Phaser.GameObjects.Text;
        descStr: Phaser.GameObjects.Text;
        hitZone: Phaser.GameObjects.Rectangle | null;
      }> = [];

      items.forEach((item, idx) => {
        const y = startY + idx * 55;
        const canBuy = player.euros >= item.cost;

        // Item row as mini-card
        const rowGfx = this.add.graphics().setScrollFactor(0).setDepth(152);
        rowGfx.fillStyle(canBuy ? 0x2D4A2D : 0x333333, 0.8);
        rowGfx.fillRoundedRect(rowLeft, y - 18, 840, 44, 8);
        if (canBuy) {
          rowGfx.lineStyle(1, UI_COLORS.goldAccent, 0.3);
          rowGfx.strokeRoundedRect(rowLeft, y - 18, 840, 44, 8);
        }
        addOvl(rowGfx);

        const nameStr = this.add.text(rowLeft + 15, y, `${item.name} \u2014 \u20AC${item.cost}`, {
          fontSize: FONTS.marketItemName,
          color: canBuy ? '#fff8ee' : '#666',
          fontFamily: FONT_BODY,
          fontStyle: 'bold',
        }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(153);
        addOvl(nameStr);

        const descStr = this.add.text(rowLeft + 350, y, item.description, {
          fontSize: FONTS.marketItemDesc,
          color: canBuy ? '#ccc' : '#555',
          fontFamily: FONT_BODY,
        }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(153);
        addOvl(descStr);

        let hitZone: Phaser.GameObjects.Rectangle | null = null;

        if (canBuy) {
          hitZone = this.add.rectangle(width / 2, y, 840, 44).setAlpha(0.001)
            .setScrollFactor(0).setDepth(154).setInteractive({ useHandCursor: true });
          addOvl(hitZone);

          hitZone.on('pointerover', () => {
            rowGfx.clear();
            rowGfx.fillStyle(0x3D6A3D, 0.9);
            rowGfx.fillRoundedRect(rowLeft, y - 18, 840, 44, 8);
            rowGfx.lineStyle(1, UI_COLORS.goldAccent, 0.5);
            rowGfx.strokeRoundedRect(rowLeft, y - 18, 840, 44, 8);
          });
          hitZone.on('pointerout', () => {
            rowGfx.clear();
            rowGfx.fillStyle(0x2D4A2D, 0.8);
            rowGfx.fillRoundedRect(rowLeft, y - 18, 840, 44, 8);
            rowGfx.lineStyle(1, UI_COLORS.goldAccent, 0.3);
            rowGfx.strokeRoundedRect(rowLeft, y - 18, 840, 44, 8);
          });
          hitZone.on('pointerdown', () => {
            if (!this.playerManager.canAfford(player.id, item.cost)) return;
            this.soundManager.play('purchase', { volume: 0.5 });
            this.inventoryManager.buyItem(player, item.type, this.playerManager);
            title.setText(`Mercado \u2014 \u20AC${player.euros} available`);

            if (item.type === 'guitarra') {
              this.playerManager.updateSkill(player.id, 'cultura', 5);
            } else if (item.type === 'livro_gramatica') {
              this.playerManager.updateSkill(player.id, 'gramatica', 5);
            } else if (item.type === 'curso_intensivo') {
              player.cursoRemaining = 5;
            }

            // Re-check affordability for all items (including the one just bought)
            itemRows.forEach(row => {
              if (!this.playerManager.canAfford(player.id, row.item.cost)) {
                row.hitZone?.disableInteractive();
                row.rowGfx.clear();
                row.rowGfx.fillStyle(0x333333, 0.8);
                row.rowGfx.fillRoundedRect(rowLeft, row.y - 18, 840, 44, 8);
                row.nameStr.setColor('#666');
                row.descStr.setColor('#555');
              }
            });
          });
        }

        itemRows.push({ item, y, rowGfx, nameStr, descStr, hitZone });
      });

      // Housing upgrade section
      const housingY = startY + items.length * 55 + 30;
      const housingTitle = this.add.text(width / 2, housingY, 'Housing Upgrades', {
        fontSize: FONTS.body,
        color: '#c4a35a',
        fontFamily: FONT_BODY,
      }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
      addOvl(housingTitle);

      const housingLevels: Array<{ key: import('@/types').HousingLevel; name: string; cost: number }> = [
        { key: 'quarto', name: 'Quarto (Shared Room)', cost: 500 },
        { key: 't1', name: 'T1 Apartamento', cost: 1500 },
        { key: 'moradia', name: 'Moradia (House)', cost: 3000 },
      ];

      housingLevels.forEach((h, idx) => {
        const y = housingY + 40 + idx * 50;
        const canUpgrade = player.euros >= h.cost && this.isHousingUpgrade(player.housing, h.key);

        const hBtn = createButton({
          scene: this,
          x: width / 2,
          y,
          width: 440,
          height: 40,
          label: `Upgrade to ${h.name} \u2014 \u20AC${h.cost}`,
          fontSize: FONTS.bodySmall,
          color: canUpgrade ? UI_COLORS.buttonPrimary : 0x333333,
          hoverColor: canUpgrade ? UI_COLORS.buttonPrimaryHover : 0x333333,
          onClick: canUpgrade ? () => {
            this.soundManager.play('purchase', { volume: 0.5 });
            this.playerManager.updateEuros(player.id, -h.cost);
            this.playerManager.setHousing(player.id, h.key);
            title.setText(`Mercado \u2014 \u20AC${player.euros} available`);
          } : undefined,
        }).setScrollFactor(0).setDepth(152);

        if (!canUpgrade) {
          const zone = hBtn.list.find(child => child instanceof Phaser.GameObjects.Zone) as Phaser.GameObjects.Zone | undefined;
          if (zone) zone.disableInteractive();
        }

        addOvl(hBtn);
      });

      // Close button
      const closeBtn = createButton({
        scene: this,
        x: width / 2,
        y: height / 2 + CARD.marketHeight / 2 - 50,
        width: 200,
        height: 46,
        label: 'Done Shopping',
        color: UI_COLORS.terracotta,
        hoverColor: UI_COLORS.terracottaHover,
        onClick: () => {
          overlay.forEach(o => o.destroy());
          this.isOverlayOpen = false;
          this.updateHUD();
          resolve();
        },
      }).setScrollFactor(0).setDepth(152);
      addOvl(closeBtn);
    });
  }

  private isHousingUpgrade(current: HousingLevel, target: HousingLevel): boolean {
    const order: HousingLevel[] = ['hostel', 'quarto', 't1', 'moradia'];
    return order.indexOf(target) > order.indexOf(current);
  }

  // ============================================================
  // INVENTORY / DASHBOARD
  // ============================================================

  private showInventory(): void {
    const currentId = this.turnManager.getCurrentPlayerId();
    const player = this.playerManager.getPlayer(currentId);
    const width = this.scale.width;
    const height = this.scale.height;
    const overlay: Phaser.GameObjects.GameObject[] = [];
    const addOvl = (obj: Phaser.GameObjects.GameObject) => { overlay.push(obj); this.overlayContainer.add(obj); };
    this.isOverlayOpen = true;

    // Backdrop
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, UI_COLORS.overlayAlpha)
      .setScrollFactor(0).setDepth(150).setInteractive();
    addOvl(bg);

    // Card
    const cardGfx = drawCard({ scene: this, x: width / 2, y: height / 2 });
    addOvl(cardGfx);

    const title = this.add.text(width / 2, height / 2 - 280, `${player.name}'s Inventory`, {
      fontSize: FONTS.cardTitle,
      color: '#c4a35a',
      fontFamily: FONT_TITLE,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
    addOvl(title);

    // Items
    if (player.items.length === 0) {
      const noItems = this.add.text(width / 2, height / 2 - 210, 'No items', {
        fontSize: FONTS.bodySmall, color: '#999', fontFamily: FONT_BODY,
      }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
      addOvl(noItems);
    } else {
      player.items.forEach((itemType, idx) => {
        const item = ITEMS[itemType];
        const txt = this.add.text(width / 2, height / 2 - 210 + idx * 35, `${item.name}: ${item.description}`, {
          fontSize: FONTS.bodySmall, color: '#fff8ee', fontFamily: FONT_BODY,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
        addOvl(txt);
      });
    }

    // Sabotage cards
    const cardsY = height / 2 - 210 + Math.max(player.items.length, 1) * 35 + 30;
    const cardsTitle = this.add.text(width / 2, cardsY, 'Sabotage Cards', {
      fontSize: FONTS.body, color: '#c4a35a', fontFamily: FONT_BODY,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
    addOvl(cardsTitle);

    if (player.sabotageCards.length === 0) {
      const noCards = this.add.text(width / 2, cardsY + 35, 'No cards', {
        fontSize: FONTS.bodySmall, color: '#999', fontFamily: FONT_BODY,
      }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
      addOvl(noCards);
    } else {
      const otherPlayers = this.playerManager.getAllPlayers().filter(p => p.id !== currentId);
      player.sabotageCards.forEach((cardType, idx) => {
        const cardData = SABOTAGE_CARDS[cardType];

        const cardBtn = createButton({
          scene: this,
          x: width / 2,
          y: cardsY + 40 + idx * 50,
          width: 500,
          height: 40,
          label: `Use: ${cardData.name} \u2014 ${cardData.description}`,
          fontSize: FONTS.bodySmall,
          color: UI_COLORS.buttonDanger,
          hoverColor: 0xD94444,
          onClick: () => {
            if (otherPlayers.length > 0) {
              const targetId = otherPlayers[0].id;
              this.soundManager.play('sabotage', { volume: 0.6 });
              this.inventoryManager.useSabotageCard(player, cardType, this.playerManager, targetId);
              overlay.forEach(o => o.destroy());
              this.isOverlayOpen = false;
              this.showMessage(`Used ${cardType} on ${otherPlayers[0].name}!`);
              this.updateHUD();
            }
          },
        }).setScrollFactor(0).setDepth(152);
        addOvl(cardBtn);
      });
    }

    // Close
    const closeBtn = createButton({
      scene: this,
      x: width / 2,
      y: height / 2 + 280,
      width: 160,
      height: 46,
      label: 'Close',
      onClick: () => {
        overlay.forEach(o => o.destroy());
        this.isOverlayOpen = false;
      },
    }).setScrollFactor(0).setDepth(152);
    addOvl(closeBtn);
  }

  private showDashboard(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    const overlay: Phaser.GameObjects.GameObject[] = [];
    const addOvl = (obj: Phaser.GameObjects.GameObject) => { overlay.push(obj); this.overlayContainer.add(obj); };
    this.isOverlayOpen = true;

    // Backdrop
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.85)
      .setScrollFactor(0).setDepth(150).setInteractive();
    addOvl(bg);

    // Card
    const cardGfx = drawCard({
      scene: this, x: width / 2, y: height / 2,
      width: 1200, height: 800,
    });
    addOvl(cardGfx);

    const title = this.add.text(width / 2, height / 2 - 360, 'Player Dashboard', {
      fontSize: FONTS.cardTitle, color: '#c4a35a', fontFamily: FONT_TITLE,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
    addOvl(title);

    const roundText = this.add.text(width / 2, height / 2 - 325, `Round ${this.turnManager.getRound()}`, {
      fontSize: FONTS.bodySmall, color: '#999', fontFamily: FONT_BODY,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(152);
    addOvl(roundText);

    const players = this.playerManager.getAllPlayers();
    const colWidth = Math.min(350, 1100 / Math.min(players.length, 3));

    players.forEach((p, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = width / 2 - 500 + col * colWidth + colWidth / 2;
      const y = height / 2 - 270 + row * 320;

      const colorHex = '#' + p.color.toString(16).padStart(6, '0');
      const housing = HOUSING_DATA[p.housing];
      const jobStr = p.job ? `${p.job.name} (+\u20AC${p.job.income}/rd)` : 'Unemployed';
      const streak = this.streakTracker.getStreak(p.id);
      const level = this.playerManager.getLanguageLevel(p.id);

      // Player card background (gold-bordered rounded rect)
      const pCardGfx = this.add.graphics().setScrollFactor(0).setDepth(152);
      pCardGfx.fillStyle(0x1A0A00, 0.6);
      pCardGfx.fillRoundedRect(x - colWidth / 2 + 10, y - 10, colWidth - 20, 280, 10);
      pCardGfx.lineStyle(2, p.color, 0.7);
      pCardGfx.strokeRoundedRect(x - colWidth / 2 + 10, y - 10, colWidth - 20, 280, 10);
      addOvl(pCardGfx);

      // Player name
      const nameText = this.add.text(x, y + 10, p.name, {
        fontSize: FONTS.dashboardName,
        color: colorHex,
        fontFamily: FONT_TITLE,
        fontStyle: 'bold',
        align: 'center',
      }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(153);
      addOvl(nameText);

      const lines = [
        `Act ${p.currentAct} | Level: ${level} | Tile: ${p.position}`,
        `\u20AC${p.euros} | ${housing.name}`,
        jobStr,
        '',
        `Vocabul\u00E1rio:  ${p.skills.vocabulario} SP`,
        `Gram\u00E1tica:    ${p.skills.gramatica} SP`,
        `Leitura:      ${p.skills.leitura} SP`,
        `Cultura:      ${p.skills.cultura} SP`,
        '',
        `Milestones: ${p.milestones.length}/3`,
        `Items: ${p.items.length} | Cards: ${p.sabotageCards.length}`,
        `Streak: ${streak} | Friends: ${p.friendCards}`,
      ];

      const statsTextObj = this.add.text(x, y + 40, lines.join('\n'), {
        fontSize: FONTS.dashboardStats,
        color: '#ccc',
        fontFamily: FONT_BODY,
        lineSpacing: 3,
        align: 'center',
      }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(153);
      addOvl(statsTextObj);
    });

    const closeBtn = createButton({
      scene: this,
      x: width / 2,
      y: height / 2 + 360,
      width: 220,
      height: 46,
      label: 'Close Dashboard',
      onClick: () => {
        overlay.forEach(o => o.destroy());
        this.isOverlayOpen = false;
      },
    }).setScrollFactor(0).setDepth(152);
    addOvl(closeBtn);
  }

  // ============================================================
  // TURN MANAGEMENT
  // ============================================================

  private async endTurn(): Promise<void> {
    const wasRoundEnd = this.turnManager.isRoundEnd();
    this.turnManager.nextTurn();

    if (wasRoundEnd) {
      this.economyManager.processEndOfRound(this.playerManager);
      this.showMessage(`End of Round ${this.turnManager.getRound() - 1}. Rent paid, income collected.`);
      await this.delay(2500);

      const players = this.playerManager.getAllPlayers();
      for (const p of players) {
        if (Math.random() < 0.15 && p.sabotageCards.length < 3) {
          const cardTypes: SabotageCardType[] = ['falso_amigo', 'greve', 'turista'];
          const card = cardTypes[Math.floor(Math.random() * cardTypes.length)];
          this.playerManager.addSabotageCard(p.id, card);
        }
      }
    }

    this.isProcessingTurn = false;
    this.rollButtonContainer.setVisible(true);
    this.diceSprite.setTexture('die1');
    this.diceSprite.setScale(0.7);
    this.updateHUD();
    this.pulseRollButton();
    this.soundManager.play('turn-start', { volume: 0.4 });

    // HUD flash on turn change
    const currentPlayer = this.playerManager.getPlayer(this.turnManager.getCurrentPlayerId());
    const hudFlash = this.add.rectangle(960, HUD_HEIGHT / 2, 1920, HUD_HEIGHT, currentPlayer.color, 0.15)
      .setScrollFactor(0).setDepth(101);
    this.tweens.add({
      targets: hudFlash,
      alpha: 0,
      duration: 600,
      ease: 'Quad.easeOut',
      onComplete: () => hudFlash.destroy(),
    });

    // Player name fade-in
    this.currentPlayerText.setAlpha(0);
    this.tweens.add({
      targets: this.currentPlayerText,
      alpha: 1,
      duration: 400,
      ease: 'Quad.easeOut',
    });

    this.showMessage(`${this.getCurrentPlayerName()}'s turn! Click "Roll Dice" to begin.`);

    const tile = this.boardManager.getTile(currentPlayer.position);
    const tileWorldX = BOARD_OFFSET_X + tile.x * (TILE_SIZE + TILE_GAP);
    const tileWorldY = BOARD_OFFSET_Y + tile.y * (TILE_SIZE + TILE_GAP);
    this.cameras.main.zoomTo(2.0, 800, 'Sine.easeInOut');
    this.cameras.main.pan(tileWorldX, tileWorldY, 800);
    this.pulseCurrentPlayerToken();
  }

  // ============================================================
  // TILE GLOW / MINIMAP / ACT LABELS
  // ============================================================

  private glowTile(tileId: number): void {
    const container = this.tileGraphics.get(tileId);
    if (!container) return;

    const tileColor = TILE_COLORS[this.boardManager.getTile(tileId).type] || 0xFFFFFF;
    const cx = container.x;
    const cy = container.y;

    // Inner bright flash
    const flash = this.add.graphics();
    flash.fillStyle(0xFFFFFF, 0.4);
    flash.fillRoundedRect(cx - TILE_SIZE / 2, cy - TILE_SIZE / 2, TILE_SIZE, TILE_SIZE, 10);
    flash.setDepth(9);
    this.boardContainer.add(flash);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 600,
      ease: 'Quad.easeOut',
      onComplete: () => flash.destroy(),
    });

    // Expanding rings (3 rings staggered)
    for (let ring = 0; ring < 3; ring++) {
      const ringGfx = this.add.graphics();
      ringGfx.lineStyle(3 - ring, tileColor, 0.8);
      ringGfx.strokeRoundedRect(
        cx - TILE_SIZE / 2 - 4,
        cy - TILE_SIZE / 2 - 4,
        TILE_SIZE + 8,
        TILE_SIZE + 8,
        12
      );
      ringGfx.setDepth(9);
      ringGfx.setScale(1);
      this.boardContainer.add(ringGfx);

      this.tweens.add({
        targets: ringGfx,
        scaleX: 1.3 + ring * 0.15,
        scaleY: 1.3 + ring * 0.15,
        alpha: 0,
        duration: 600,
        delay: ring * 150,
        ease: 'Quad.easeOut',
        onComplete: () => ringGfx.destroy(),
      });
    }

    // Particles burst from tile
    this.spawnParticles(cx, cy, tileColor, 8, true);
  }

  private drawActLabels(): void {
    const actRows: Record<number, number> = { 1: 0, 2: 2, 3: 5, 4: 8, 5: 11 };
    for (let act = 1; act <= 5; act++) {
      const actInfo = ACT_NAMES[act as ActNumber];
      const row = actRows[act];
      // Position above the top edge of the tile row (tile center - half tile - gap for label)
      const y = BOARD_OFFSET_Y + row * (TILE_SIZE + TILE_GAP) - TILE_SIZE / 2 - 22;
      const label = this.add.text(BOARD_OFFSET_X - 5, y, `Act ${act}: ${actInfo.pt} (${actInfo.level})`, {
        fontSize: FONTS.actLabel,
        color: '#c4a35a',
        fontFamily: FONT_TITLE,
        fontStyle: 'italic',
      });
      label.setAlpha(0.7);
      this.boardContainer.add(label);
    }
  }

  private createMinimap(): void {
    const width = 1920;
    const mx = width - MINIMAP.width - 15;
    const my = HUD_HEIGHT + 15;

    this.minimapContainer = this.add.container(mx, my).setScrollFactor(0).setDepth(90);

    // Background (rounded)
    const mmBg = this.add.graphics();
    mmBg.fillStyle(0x1a0a00, 0.85);
    mmBg.fillRoundedRect(0, 0, MINIMAP.width, MINIMAP.height, 8);
    mmBg.lineStyle(1, COLORS.gold, 0.5);
    mmBg.strokeRoundedRect(0, 0, MINIMAP.width, MINIMAP.height, 8);
    this.minimapContainer.add(mmBg);

    // Label
    const mmLabel = this.add.text(MINIMAP.width / 2, 12, 'Map', {
      fontSize: FONTS.miniLabel, color: '#c4a35a', fontFamily: FONT_BODY,
    }).setOrigin(0.5);
    this.minimapContainer.add(mmLabel);

    const scaleX = (MINIMAP.width - 20) / 12;
    const scaleY = (MINIMAP.height - 30) / 12;

    // Draw tile dots
    for (const tile of boardData.tiles) {
      const dotX = 10 + tile.x * scaleX;
      const dotY = 22 + tile.y * scaleY;
      const dot = this.add.circle(dotX, dotY, MINIMAP.dotRadius, TILE_COLORS[tile.type], 0.6);
      this.minimapContainer.add(dot);
    }

    // Draw player dots (larger)
    const players = this.playerManager.getAllPlayers();
    for (const player of players) {
      const tile = boardData.tiles.find(t => t.id === player.position);
      if (!tile) continue;
      const dotX = 10 + tile.x * scaleX;
      const dotY = 22 + tile.y * scaleY;
      const playerDot = this.add.circle(dotX, dotY, MINIMAP.playerDotRadius, player.color, 1);
      playerDot.setStrokeStyle(1, 0xffffff, 0.8);
      this.minimapContainer.add(playerDot);
      this.minimapDots.set(player.id, playerDot);
    }
  }

  private updateMinimap(): void {
    const scaleX = (MINIMAP.width - 20) / 12;
    const scaleY = (MINIMAP.height - 30) / 12;

    const players = this.playerManager.getAllPlayers();
    for (const player of players) {
      const dot = this.minimapDots.get(player.id);
      if (!dot) continue;
      const tile = boardData.tiles.find(t => t.id === player.position);
      if (!tile) continue;
      dot.setPosition(10 + tile.x * scaleX, 22 + tile.y * scaleY);
    }
  }

  // ============================================================
  // HELPERS
  // ============================================================

  private getBoardBounds(): { width: number; height: number } {
    let maxX = 0, maxY = 0;
    for (const tile of boardData.tiles) {
      const x = BOARD_OFFSET_X + tile.x * (TILE_SIZE + TILE_GAP) + TILE_SIZE;
      const y = BOARD_OFFSET_Y + tile.y * (TILE_SIZE + TILE_GAP) + TILE_SIZE;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
    return { width: maxX + 60, height: maxY + 60 };
  }

  private async animateDiceRoll(finalValue: number): Promise<void> {
    const frames = 10;
    const baseDelay = 50;
    this.diceSprite.setVisible(true);
    this.diceSprite.setScale(1.0);

    for (let i = 0; i < frames; i++) {
      const fakeValue = Phaser.Math.Between(1, 6);
      this.diceSprite.setTexture(`die${fakeValue}`);
      this.diceSprite.setAngle(Phaser.Math.Between(-8, 8));
      await this.delay(baseDelay + i * 12);
    }

    // Final value with bounce
    this.diceSprite.setTexture(`die${finalValue}`);
    this.diceSprite.setAngle(0);
    this.tweens.add({
      targets: this.diceSprite,
      scaleX: 1.3, scaleY: 1.3,
      duration: 120,
      yoyo: true,
      ease: 'Back.easeOut',
      onComplete: () => this.diceSprite.setScale(1.0),
    });
  }

  private spawnParticles(worldX: number, worldY: number, color: number, count = 12, useBoard = false): void {
    for (let i = 0; i < count; i++) {
      const size = Phaser.Math.Between(3, 7);
      const particle = this.add.rectangle(worldX, worldY, size, size, color, 0.9);
      particle.setAngle(Phaser.Math.Between(0, 360));

      if (useBoard) {
        particle.setDepth(15);
        this.boardContainer.add(particle);
      } else {
        particle.setScrollFactor(0).setDepth(200);
        this.overlayContainer.add(particle);
      }

      const angle = (i / count) * Math.PI * 2;
      const dist = Phaser.Math.Between(40, 120);
      this.tweens.add({
        targets: particle,
        x: worldX + Math.cos(angle) * dist,
        y: worldY + Math.sin(angle) * dist,
        alpha: 0,
        angle: particle.angle + Phaser.Math.Between(-180, 180),
        scaleX: 0.2, scaleY: 0.2,
        duration: Phaser.Math.Between(400, 800),
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy(),
      });
    }
  }

  private cameraShake(intensity = 0.01, duration = 200): void {
    this.cameras.main.shake(duration, intensity);
  }

  private flashOverlay(color: number, alpha = 0.3, duration = 300): void {
    const flash = this.add.rectangle(960, 540, 1920, 1080, color, alpha)
      .setScrollFactor(0).setDepth(250);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration,
      ease: 'Quad.easeOut',
      onComplete: () => flash.destroy(),
    });
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => this.time.delayedCall(ms, resolve));
  }
}
