// ============================================================
// A Vida Portuguesa — MilestoneTracker
// Checks and awards milestones based on player state
// ============================================================

import type { PlayerState, MilestoneId, MilestoneData } from '@/types';

const MILESTONE_DEFINITIONS: MilestoneData[] = [
  {
    id: 'primeiro_emprego',
    name: 'Primeiro Emprego',
    description: 'Get your first job in Portugal',
    checkCondition: (player: PlayerState) => player.job !== null,
  },
  {
    id: 'casa_propria',
    name: 'Casa Própria',
    description: 'Own a moradia (house)',
    checkCondition: (player: PlayerState) => player.housing === 'moradia',
  },
  {
    id: 'circulo_amigos',
    name: 'Círculo de Amigos',
    description: 'Collect 3 or more friend cards',
    checkCondition: (player: PlayerState) => player.friendCards >= 3,
  },
  {
    id: 'viajante',
    name: 'Viajante',
    description: 'Answer more than 30 challenges',
    checkCondition: (player: PlayerState) => player.challengeHistory.length > 30,
  },
  {
    id: 'leitor_avido',
    name: 'Leitor Ávido',
    description: 'Get 5 or more reading passages correct',
    checkCondition: (player: PlayerState) => player.readingPassagesCorrect >= 5,
  },
  {
    id: 'mestre_gramatica',
    name: 'Mestre da Gramática',
    description: 'Reach 30+ gramática skill points',
    checkCondition: (player: PlayerState) => player.skills.gramatica >= 30,
  },
  {
    id: 'alma_portuguesa',
    name: 'Alma Portuguesa',
    description: 'Reach 30+ cultura skill points',
    checkCondition: (player: PlayerState) => player.skills.cultura >= 30,
  },
];

export class MilestoneTracker {
  /**
   * Checks all milestone conditions against the player's current state.
   * Awards any milestones that are newly earned (not already in player.milestones).
   * Returns an array of newly awarded milestone IDs.
   */
  checkAndAwardMilestones(player: PlayerState): MilestoneId[] {
    const newlyAwarded: MilestoneId[] = [];

    for (const milestone of MILESTONE_DEFINITIONS) {
      // Skip if already earned
      if (player.milestones.includes(milestone.id)) {
        continue;
      }

      // Check condition
      if (milestone.checkCondition(player)) {
        player.milestones.push(milestone.id);
        newlyAwarded.push(milestone.id);
      }
    }

    return newlyAwarded;
  }

  /**
   * Returns all milestone definitions for display purposes.
   */
  getMilestoneDefinitions(): MilestoneData[] {
    return MILESTONE_DEFINITIONS;
  }

  /**
   * Returns a specific milestone definition by ID.
   */
  getMilestone(id: MilestoneId): MilestoneData | undefined {
    return MILESTONE_DEFINITIONS.find((m) => m.id === id);
  }
}
