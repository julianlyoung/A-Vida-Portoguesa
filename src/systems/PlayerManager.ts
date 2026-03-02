// ============================================================
// A Vida Portuguesa — PlayerManager
// Manages all player state: creation, updates, queries
// ============================================================

import type {
  PlayerState,
  HousingLevel,
  Job,
  ItemType,
  SabotageCardType,
  MilestoneId,
  SkillCategory,
  LanguageLevel,
  ActNumber,
} from '@/types';

export class PlayerManager {
  private players: Map<number, PlayerState> = new Map();

  createPlayer(id: number, name: string, color: number): PlayerState {
    const player: PlayerState = {
      id,
      name,
      color,
      position: 0,
      euros: 1000,
      housing: 'hostel',
      job: null,
      skills: {
        vocabulario: 0,
        gramatica: 0,
        leitura: 0,
        cultura: 0,
      },
      items: [],
      sabotageCards: [],
      milestones: [],
      streak: 0,
      friendCards: 0,
      readingPassagesCorrect: 0,
      hasPartner: false,
      turnsToSkip: 0,
      currentAct: 1,
      chosenRegion: 'all',
      challengeHistory: [],
      passeUsesRemaining: 0,
      cursoRemaining: 0,
    };

    this.players.set(id, player);
    return player;
  }

  getPlayer(id: number): PlayerState {
    const player = this.players.get(id);
    if (!player) {
      throw new Error(`Player ${id} not found`);
    }
    return player;
  }

  getAllPlayers(): PlayerState[] {
    return Array.from(this.players.values());
  }

  updateEuros(playerId: number, amount: number): number {
    const player = this.getPlayer(playerId);
    player.euros = Math.max(0, player.euros + amount);
    return player.euros;
  }

  updateSkill(playerId: number, category: SkillCategory, points: number): number {
    const player = this.getPlayer(playerId);
    player.skills[category] += points;
    return player.skills[category];
  }

  setHousing(playerId: number, level: HousingLevel): void {
    const player = this.getPlayer(playerId);
    player.housing = level;
  }

  addItem(playerId: number, item: ItemType): void {
    const player = this.getPlayer(playerId);
    player.items.push(item);
  }

  removeItem(playerId: number, item: ItemType): void {
    const player = this.getPlayer(playerId);
    const index = player.items.indexOf(item);
    if (index !== -1) {
      player.items.splice(index, 1);
    }
  }

  addSabotageCard(playerId: number, card: SabotageCardType): void {
    const player = this.getPlayer(playerId);
    player.sabotageCards.push(card);
  }

  removeSabotageCard(playerId: number, card: SabotageCardType): void {
    const player = this.getPlayer(playerId);
    const index = player.sabotageCards.indexOf(card);
    if (index !== -1) {
      player.sabotageCards.splice(index, 1);
    }
  }

  addMilestone(playerId: number, milestone: MilestoneId): void {
    const player = this.getPlayer(playerId);
    if (!player.milestones.includes(milestone)) {
      player.milestones.push(milestone);
    }
  }

  addFriendCard(playerId: number): void {
    const player = this.getPlayer(playerId);
    player.friendCards += 1;
  }

  setJob(playerId: number, job: Job | null): void {
    const player = this.getPlayer(playerId);
    player.job = job;
  }

  movePlayer(playerId: number, tileId: number): void {
    const player = this.getPlayer(playerId);
    player.position = tileId;
  }

  canAfford(playerId: number, amount: number): boolean {
    const player = this.getPlayer(playerId);
    return player.euros >= amount;
  }

  getLanguageLevel(playerId: number): LanguageLevel {
    const player = this.getPlayer(playerId);
    const totalSP =
      player.skills.vocabulario +
      player.skills.gramatica +
      player.skills.leitura +
      player.skills.cultura;

    if (totalSP >= 70) return 'B2';
    if (totalSP >= 40) return 'B1';
    if (totalSP >= 20) return 'A2';
    return 'A1';
  }

  meetsWinConditions(playerId: number): boolean {
    const player = this.getPlayer(playerId);
    const level = this.getLanguageLevel(playerId);
    const levelMet = level === 'B1' || level === 'B2';
    const eurosMet = player.euros >= 5000;
    const milestonesMet = player.milestones.length >= 3;

    return levelMet && eurosMet && milestonesMet;
  }
}
