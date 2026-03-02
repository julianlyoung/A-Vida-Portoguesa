// ============================================================
// A Vida Portuguesa — SoundManager
// Centralized audio playback for all game sounds
// ============================================================

import Phaser from 'phaser';

export type SoundKey =
  | 'dice-roll'
  | 'dice-roll-alt'
  | 'token-move'
  | 'ui-click'
  | 'ui-click-alt'
  | 'turn-start'
  | 'challenge-appear'
  | 'timer-tick'
  | 'correct'
  | 'incorrect'
  | 'streak-bonus'
  | 'coin-collect'
  | 'purchase'
  | 'shop-open'
  | 'trap-warning'
  | 'life-event'
  | 'duel-start'
  | 'shortcut-whoosh'
  | 'rest-cafe'
  | 'branch-choice'
  | 'item-use'
  | 'sabotage'
  | 'milestone-unlock'
  | 'checkpoint-fanfare'
  | 'victory-fanfare'
  | 'bg-music-menu';

interface SoundAsset {
  key: SoundKey;
  path: string;
}

const SOUND_ASSETS: SoundAsset[] = [
  { key: 'dice-roll',          path: 'audio/dice-rolling.mp3' },
  { key: 'dice-roll-alt',      path: 'audio/dice-rolling-2.mp3' },
  { key: 'token-move',         path: 'audio/board-game-piece-move.mp3' },
  { key: 'ui-click',           path: 'audio/ui-click.mp3' },
  { key: 'ui-click-alt',       path: 'audio/ui-click-alternative].mp3' },
  { key: 'turn-start',         path: 'audio/notification.mp3' },
  { key: 'challenge-appear',   path: 'audio/card-flip.mp3' },
  { key: 'timer-tick',         path: 'audio/clock-tick.mp3' },
  { key: 'correct',            path: 'audio/correct.mp3' },
  { key: 'incorrect',          path: 'audio/incorrect.mp3' },
  { key: 'streak-bonus',       path: 'audio/level-up.mp3' },
  { key: 'coin-collect',       path: 'audio/coin-collect.mp3' },
  { key: 'purchase',           path: 'audio/purchase.mp3' },
  { key: 'shop-open',          path: 'audio/shop-open-bell.mp3' },
  { key: 'trap-warning',       path: 'audio/warning.mp3' },
  { key: 'life-event',         path: 'audio/dramatic-reveal.mp3' },
  { key: 'duel-start',         path: 'audio/confrontation.mp3' },
  { key: 'shortcut-whoosh',    path: 'audio/woosh.mp3' },
  { key: 'rest-cafe',          path: 'audio/cafe-ambiance.mp3' },
  { key: 'branch-choice',      path: 'audio/menu_select.mp3' },
  { key: 'item-use',           path: 'audio/power-up.mp3' },
  { key: 'sabotage',           path: 'audio/sabotage.mp3' },
  { key: 'milestone-unlock',   path: 'audio/unlock.mp3' },
  { key: 'checkpoint-fanfare', path: 'audio/fanfare-short.mp3' },
  { key: 'victory-fanfare',    path: 'audio/fanfare.mp3' },
  { key: 'bg-music-menu',      path: 'audio/upbeat_fado.mp3' },
];

export class SoundManager {
  private scene: Phaser.Scene;
  private activeSounds: Map<SoundKey, Phaser.Sound.BaseSound> = new Map();

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /** Call in BootScene.preload() to load all audio assets */
  static preload(scene: Phaser.Scene): void {
    for (const asset of SOUND_ASSETS) {
      scene.load.audio(asset.key, asset.path);
    }
  }

  /** Play a sound effect once */
  play(key: SoundKey, config?: Phaser.Types.Sound.SoundConfig): void {
    this.scene.sound.play(key, config);
  }

  /** Play a looping sound (e.g. background music, cafe ambiance) */
  playLoop(key: SoundKey, config?: Phaser.Types.Sound.SoundConfig): Phaser.Sound.BaseSound {
    const sound = this.scene.sound.add(key, { loop: true, ...config });
    sound.play();
    this.activeSounds.set(key, sound);
    return sound;
  }

  /** Stop a specific looping sound */
  stop(key: SoundKey): void {
    const sound = this.activeSounds.get(key);
    if (sound) {
      sound.stop();
      sound.destroy();
      this.activeSounds.delete(key);
    }
  }

  /** Fade out a looping sound over the given duration (ms), then destroy it */
  fadeOut(key: SoundKey, duration = 1000): void {
    const sound = this.activeSounds.get(key);
    if (sound && sound instanceof Phaser.Sound.WebAudioSound) {
      this.scene.tweens.add({
        targets: sound,
        volume: 0,
        duration,
        onComplete: () => {
          sound.stop();
          sound.destroy();
          this.activeSounds.delete(key);
        },
      });
    } else if (sound) {
      // Fallback for HTML5 audio — just stop immediately
      sound.stop();
      sound.destroy();
      this.activeSounds.delete(key);
    }
  }

  /** Stop all active looping sounds */
  stopAll(): void {
    for (const [key, sound] of this.activeSounds) {
      sound.stop();
      sound.destroy();
    }
    this.activeSounds.clear();
  }
}
