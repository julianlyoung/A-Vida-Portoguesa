// ============================================================
// A Vida Portuguesa — StreakTracker
// Tracks consecutive correct answers and multipliers per player
// ============================================================

export class StreakTracker {
  private streaks: number[];

  constructor(playerCount: number) {
    this.streaks = new Array(playerCount).fill(0);
  }

  recordCorrect(playerId: number): void {
    this.ensurePlayer(playerId);
    this.streaks[playerId] += 1;
  }

  recordWrong(playerId: number): void {
    this.ensurePlayer(playerId);
    this.streaks[playerId] = 0;
  }

  getStreak(playerId: number): number {
    this.ensurePlayer(playerId);
    return this.streaks[playerId];
  }

  /**
   * Returns the streak multiplier:
   *   0-2 correct in a row: 1.0x
   *   3-4 correct in a row: 1.5x
   *   5-7 correct in a row: 2.0x
   *   8+  correct in a row: 3.0x
   */
  getMultiplier(playerId: number): number {
    const streak = this.getStreak(playerId);

    if (streak >= 8) return 3.0;
    if (streak >= 5) return 2.0;
    if (streak >= 3) return 1.5;
    return 1.0;
  }

  /**
   * True if the player has a streak of 8 or more (fluent badge).
   */
  hasFluentBadge(playerId: number): boolean {
    return this.getStreak(playerId) >= 8;
  }

  private ensurePlayer(playerId: number): void {
    while (this.streaks.length <= playerId) {
      this.streaks.push(0);
    }
  }
}
