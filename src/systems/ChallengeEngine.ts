// ============================================================
// A Vida Portuguesa — ChallengeEngine
// Handles challenge selection, answer validation, timers
// ============================================================

import type {
  Challenge,
  LanguageLevel,
  SkillCategory,
  ChallengeType,
  Region,
} from '@/types';
import { DIFFICULTY_SETTINGS } from '@/types';

export interface ValidationResult {
  correct: boolean;
  partialCredit: boolean;
  explanation: string;
}

export class ChallengeEngine {
  private challenges: Challenge[] = [];
  private recentlyUsed: Set<string> = new Set();
  private readonly recentLimit = 20;

  constructor(challenges?: Challenge[]) {
    if (challenges) {
      this.challenges = challenges;
    }
  }

  loadChallenges(challenges: Challenge[]): void {
    this.challenges = challenges;
  }

  /**
   * Returns a random challenge matching the given filters,
   * avoiding recently used ones when possible.
   */
  getChallenge(
    level: LanguageLevel,
    category?: SkillCategory,
    type?: ChallengeType,
    region?: Region
  ): Challenge | null {
    let pool = this.challenges.filter((c) => c.level === level);

    if (category) {
      pool = pool.filter((c) => c.category === category);
    }
    if (type) {
      pool = pool.filter((c) => c.type === type);
    }
    if (region && region !== 'all') {
      pool = pool.filter((c) => c.region === region || c.region === 'all');
    }

    // Prefer challenges not recently used
    const fresh = pool.filter((c) => !this.recentlyUsed.has(c.id));
    const candidates = fresh.length > 0 ? fresh : pool;

    if (candidates.length === 0) {
      return null;
    }

    const selected = candidates[Math.floor(Math.random() * candidates.length)];
    this.markUsed(selected.id);
    return selected;
  }

  getChallengeById(id: string): Challenge | null {
    return this.challenges.find((c) => c.id === id) ?? null;
  }

  /**
   * Validate a player's answer against the challenge's correct answer(s).
   * - Exact match = correct
   * - Case-insensitive match = correct
   * - Missing/wrong accents on otherwise correct answer = partial credit (50% rewards)
   * - For array correct_answer, any match counts
   */
  validateAnswer(challengeId: string, answer: string): ValidationResult {
    const challenge = this.getChallengeById(challengeId);
    if (!challenge) {
      return { correct: false, partialCredit: false, explanation: 'Challenge not found.' };
    }

    const playerAnswer = answer.trim();
    const correctAnswers = Array.isArray(challenge.correct_answer)
      ? challenge.correct_answer
      : [challenge.correct_answer];

    // Check exact match
    for (const correct of correctAnswers) {
      if (playerAnswer === correct) {
        return { correct: true, partialCredit: false, explanation: challenge.explanation };
      }
    }

    // Check case-insensitive match
    for (const correct of correctAnswers) {
      if (playerAnswer.toLowerCase() === correct.toLowerCase()) {
        return { correct: true, partialCredit: false, explanation: challenge.explanation };
      }
    }

    // Check accent-stripped match (partial credit)
    const stripped = stripAccents(playerAnswer.toLowerCase());
    for (const correct of correctAnswers) {
      const strippedCorrect = stripAccents(correct.toLowerCase());
      if (stripped === strippedCorrect) {
        return {
          correct: false,
          partialCredit: true,
          explanation: `Quase! The correct accent/spelling is: "${correct}". ${challenge.explanation}`,
        };
      }
    }

    // Wrong answer
    const displayCorrect = correctAnswers[0];
    return {
      correct: false,
      partialCredit: false,
      explanation: `The correct answer is: "${displayCorrect}". ${challenge.explanation}`,
    };
  }

  /**
   * Returns the timer seconds for a given language level.
   * Uses the midpoint of the timerRange from DIFFICULTY_SETTINGS.
   */
  getTimerForLevel(level: LanguageLevel): number {
    const settings = DIFFICULTY_SETTINGS[level];
    const [min, max] = settings.timerRange;
    return Math.round((min + max) / 2);
  }

  /**
   * Returns 10 B2 questions for the citizenship test:
   * 3 vocabulario, 3 gramatica, 2 leitura, 2 cultura
   */
  getCitizenshipTestQuestions(): Challenge[] {
    const questions: Challenge[] = [];

    const pick = (category: SkillCategory, count: number): void => {
      const pool = this.challenges.filter(
        (c) => c.level === 'B2' && c.category === category
      );
      const shuffled = [...pool].sort(() => Math.random() - 0.5);
      questions.push(...shuffled.slice(0, count));
    };

    pick('vocabulario', 3);
    pick('gramatica', 3);
    pick('leitura', 2);
    pick('cultura', 2);

    return questions;
  }

  private markUsed(id: string): void {
    this.recentlyUsed.add(id);
    // Evict oldest entries if over limit
    if (this.recentlyUsed.size > this.recentLimit) {
      const first = this.recentlyUsed.values().next().value;
      if (first !== undefined) {
        this.recentlyUsed.delete(first);
      }
    }
  }
}

/**
 * Strip diacritical marks (accents) from a string.
 * "ação" -> "acao", "à" -> "a", "ç" -> "c", etc.
 */
function stripAccents(str: string): string {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
