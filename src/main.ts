import Phaser from 'phaser';
import { BootScene } from '@/scenes/BootScene';
import { MenuScene } from '@/scenes/MenuScene';
import { BoardScene } from '@/scenes/BoardScene';
import { ResultScene } from '@/scenes/ResultScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 1920,
  height: 1080,
  parent: 'game-container',
  backgroundColor: '#1a0a00',
  scene: [BootScene, MenuScene, BoardScene, ResultScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  dom: {
    createContainer: true,
  },
  autoFocus: true,
  fps: {
    forceSetTimeOut: true,
    target: 60,
  },
} as Phaser.Types.Core.GameConfig & { pauseOnBlur?: boolean };

// Prevent throttling in background tabs
(config as Record<string, unknown>).pauseOnBlur = false;

(window as unknown as Record<string, unknown>).game = new Phaser.Game(config);
