// ============================================================
// A Vida Portuguesa — InventoryManager
// Manages items and sabotage cards: use, buy, effects
// ============================================================

import type {
  PlayerState,
  ItemType,
  SabotageCardType,
  ItemData,
} from '@/types';
import { ITEMS } from '@/types';
import type { PlayerManager } from './PlayerManager';

export class InventoryManager {
  /**
   * Use an item from the player's inventory.
   * Applies the effect, removes the item, returns a description.
   */
  useItem(
    player: PlayerState,
    item: ItemType,
    players: PlayerManager,
    targetId?: number
  ): string {
    // Check player has the item
    if (!player.items.includes(item)) {
      return `${player.name} does not have ${ITEMS[item].name}.`;
    }

    let description = '';

    switch (item) {
      case 'dicionario':
        // Hint effect — the scene will reveal first 2 letters
        description = `${player.name} uses Dicionário! A hint will be revealed.`;
        break;

      case 'passe':
        // Double dice — the scene should call rollDoubleDice for next 3 turns
        description = `${player.name} uses Passe de Transporte! Roll the best of 2 dice for 3 turns.`;
        break;

      case 'curso_intensivo':
        // Double SP for next 5 challenges — scene tracks remaining count
        description = `${player.name} uses Curso Intensivo! Double SP for the next 5 challenges.`;
        break;

      case 'seguro':
        // Block one trap or sabotage — scene checks on next negative event
        description = `${player.name} activates Seguro! The next trap or sabotage will be blocked.`;
        break;

      case 'vinho': {
        // Target skips next turn
        if (targetId === undefined) {
          return 'Must select a target player for Vinho do Porto.';
        }
        const target = players.getPlayer(targetId);
        target.turnsToSkip += 1;
        description = `${player.name} gives Vinho do Porto to ${target.name}! They skip their next turn.`;
        break;
      }

      case 'pastel_de_nata':
        // Take a Market action on any tile — scene handles this
        description = `${player.name} uses Pastel de Nata Box! Market action available on this tile.`;
        break;

      case 'guitarra':
        // +5 Cultura SP immediately
        players.updateSkill(player.id, 'cultura', 5);
        description = `${player.name} plays Guitarra Portuguesa! +5 Cultura SP.`;
        break;

      case 'livro_gramatica':
        // +5 Gramática SP immediately
        players.updateSkill(player.id, 'gramatica', 5);
        description = `${player.name} studies Livro de Gramática! +5 Gramática SP.`;
        break;
    }

    // Remove the item from inventory
    players.removeItem(player.id, item);

    return description;
  }

  /**
   * Use a sabotage card against a target.
   * Applies the effect, removes the card, returns a description.
   */
  useSabotageCard(
    player: PlayerState,
    card: SabotageCardType,
    players: PlayerManager,
    targetId?: number
  ): string {
    // Check player has the card
    if (!player.sabotageCards.includes(card)) {
      return `${player.name} does not have this sabotage card.`;
    }

    let description = '';

    switch (card) {
      case 'falso_amigo':
        // Target's next challenge uses false friends — scene handles
        if (targetId === undefined) return 'Must select a target player.';
        description = `Falso Amigo! ${players.getPlayer(targetId).name}'s next challenge will use false friends.`;
        break;

      case 'greve': {
        // Target skips next turn
        if (targetId === undefined) return 'Must select a target player.';
        const target = players.getPlayer(targetId);
        target.turnsToSkip += 1;
        description = `Greve! ${target.name} is stuck in a strike and skips their next turn.`;
        break;
      }

      case 'turista':
        // Target's next challenge is downgraded to A1 — scene handles
        if (targetId === undefined) return 'Must select a target player.';
        description = `Turista! ${players.getPlayer(targetId).name}'s next challenge is downgraded to A1.`;
        break;

      case 'saudade':
        // Target must answer cultura challenge or lose turn — scene handles
        if (targetId === undefined) return 'Must select a target player.';
        description = `Saudade! ${players.getPlayer(targetId).name} must answer a cultura challenge or lose their turn.`;
        break;

      case 'fiscal': {
        // Target pays 20% of savings
        if (targetId === undefined) return 'Must select a target player.';
        const target = players.getPlayer(targetId);
        const penalty = Math.floor(target.euros * 0.2);
        players.updateEuros(targetId, -penalty);
        description = `Fiscal! ${target.name} pays €${penalty} in taxes (20% of savings).`;
        break;
      }

      case 'chuva_lisboa':
        // All players on Lisboa path lose 1 turn
        for (const p of players.getAllPlayers()) {
          if (p.chosenRegion === 'lisboa' && p.id !== player.id) {
            p.turnsToSkip += 1;
          }
        }
        description = `Chuva em Lisboa! All players on the Lisboa path lose a turn.`;
        break;

      case 'obras':
        // Place on tile — scene handles tracking which tile has obras
        description = `Obras! Roadworks placed. The next player to land here loses a turn.`;
        break;
    }

    // Remove the card from inventory
    players.removeSabotageCard(player.id, card);

    return description;
  }

  /**
   * Buy an item from the market.
   * Checks affordability, deducts cost, adds to inventory.
   */
  buyItem(
    player: PlayerState,
    item: ItemType,
    players: PlayerManager
  ): string {
    const itemData = ITEMS[item];

    if (!players.canAfford(player.id, itemData.cost)) {
      return `${player.name} cannot afford ${itemData.name} (€${itemData.cost}).`;
    }

    players.updateEuros(player.id, -itemData.cost);
    players.addItem(player.id, item);

    return `${player.name} bought ${itemData.name} for €${itemData.cost}.`;
  }

  /**
   * Returns all available items data for market display.
   */
  getAvailableItems(): Record<ItemType, ItemData> {
    return ITEMS;
  }
}
