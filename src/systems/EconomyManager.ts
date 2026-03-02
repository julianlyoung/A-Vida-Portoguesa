// ============================================================
// A Vida Portuguesa — EconomyManager
// Handles financial transactions: rent, income, rewards
// ============================================================

import { HOUSING_DATA } from '@/types';
import type { HousingLevel } from '@/types';
import type { PlayerManager } from './PlayerManager';

// Housing downgrade order (when player can't pay rent)
const HOUSING_DOWNGRADE: Record<HousingLevel, HousingLevel | null> = {
  moradia: 't1',
  t1: 'quarto',
  quarto: 'hostel',
  hostel: null, // can't downgrade further
};

export class EconomyManager {
  /**
   * Deduct rent from all players based on their housing level.
   * If a player cannot afford rent, downgrade their housing
   * until they can pay or they are at hostel level.
   */
  processRentPayments(players: PlayerManager): void {
    for (const player of players.getAllPlayers()) {
      let housing = player.housing;
      let rent = HOUSING_DATA[housing].cost;

      // Downgrade housing if player can't afford rent
      while (!players.canAfford(player.id, rent) && HOUSING_DOWNGRADE[housing] !== null) {
        housing = HOUSING_DOWNGRADE[housing]!;
        rent = HOUSING_DATA[housing].cost;
        players.setHousing(player.id, housing);
      }

      // Deduct rent (if they still can't afford hostel rent, clamps to 0)
      players.updateEuros(player.id, -rent);
    }
  }

  /**
   * Add job income to all employed players.
   */
  processJobIncome(players: PlayerManager): void {
    for (const player of players.getAllPlayers()) {
      if (player.job) {
        players.updateEuros(player.id, player.job.income);
      }
    }
  }

  /**
   * Process end-of-round finances: income first, then rent.
   */
  processEndOfRound(players: PlayerManager): void {
    this.processJobIncome(players);
    this.processRentPayments(players);
  }

  /**
   * Compute the final euro reward with streak and housing bonuses.
   */
  calculateReward(
    baseEuros: number,
    streakMultiplier: number,
    housingBonus: number
  ): number {
    return Math.round(baseEuros * streakMultiplier + housingBonus);
  }

  /**
   * Apply the Fiscal sabotage card: deduct 20% of target's savings.
   */
  processFiscalCard(players: PlayerManager, targetId: number): number {
    const target = players.getPlayer(targetId);
    const penalty = Math.floor(target.euros * 0.2);
    players.updateEuros(targetId, -penalty);
    return penalty;
  }
}
