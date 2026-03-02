// ============================================================
// A Vida Portuguesa — TurnManager
// Manages turn order, round tracking, dice rolling
// ============================================================

export class TurnManager {
  private currentPlayerIndex: number = 0;
  private round: number = 1;
  private playerCount: number;
  private skippedPlayers: Set<number> = new Set();
  private playersGoneThisRound: Set<number> = new Set();

  constructor(playerCount: number) {
    this.playerCount = playerCount;
  }

  getCurrentPlayerId(): number {
    return this.currentPlayerIndex;
  }

  nextTurn(): number {
    this.playersGoneThisRound.add(this.currentPlayerIndex);
    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.playerCount;

    // If we wrapped around, new round
    if (this.currentPlayerIndex === 0) {
      this.round += 1;
      this.playersGoneThisRound.clear();
    }

    // Check if the next player should be skipped
    if (this.skippedPlayers.has(this.currentPlayerIndex)) {
      this.skippedPlayers.delete(this.currentPlayerIndex);
      // Still counts as having gone this round
      return this.nextTurn();
    }

    return this.currentPlayerIndex;
  }

  getRound(): number {
    return this.round;
  }

  isRoundEnd(): boolean {
    return this.playersGoneThisRound.size === this.playerCount;
  }

  skipPlayer(playerId: number): void {
    this.skippedPlayers.add(playerId);
  }

  rollDice(): number {
    return Math.floor(Math.random() * 6) + 1;
  }

  rollDoubleDice(): number {
    const die1 = this.rollDice();
    const die2 = this.rollDice();
    return Math.max(die1, die2);
  }
}
