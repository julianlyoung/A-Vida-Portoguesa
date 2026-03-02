# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**A Vida Portuguesa** — a competitive Portuguese language learning board game built with Phaser 3 and TypeScript. 2-6 players move along an 80-tile board across 5 acts (A1→B2 CEFR levels), answering language challenges, managing finances, and racing to earn citizenship.

## Commands

- `npm run dev` — Start Vite dev server on port 3000 (auto-opens browser)
- `npm run build` — Type-check with `tsc --noEmit` then Vite production build to `dist/`
- `npm run preview` — Preview production build locally

No test framework is configured.

## Architecture

### Scene Flow (Phaser 3)

`BootScene` → `MenuScene` → `BoardScene` → `ResultScene`

- **BootScene**: Splash screen, transitions after 500ms
- **MenuScene**: Player count (2-6), name input, color assignment → passes `GameConfig` via `this.scene.start('BoardScene', { gameConfig })`
- **BoardScene**: Main game loop (~2000 lines) — renders board, manages turns, handles all tile interactions. Initializes all 8 system managers in `create()` and orchestrates their interactions
- **ResultScene**: Winner display and final standings

### System Managers (`src/systems/`)

BoardScene initializes 8 independent manager classes that encapsulate game logic:

| Manager | Responsibility |
|---------|---------------|
| `PlayerManager` | Player state (euros, skills, housing, jobs, items) |
| `TurnManager` | Turn order, round tracking, dice rolls |
| `BoardManager` | Tile lookup, pathfinding, branching at tile 14 (Lisboa/Porto) |
| `ChallengeEngine` | Challenge selection by level/category/type, answer validation (accent-insensitive) |
| `EconomyManager` | Rent, income, housing upgrades/downgrades, reward calculations |
| `StreakTracker` | Consecutive correct answers → multipliers (1.5x at 3, 2.0x at 5, 3.0x at 8) |
| `MilestoneTracker` | 7 achievement conditions checked after each challenge |
| `InventoryManager` | Item purchase/use, sabotage card effects |

Managers are pure logic — they don't reference Phaser. All rendering is handled by BoardScene.

### UI Layer (`src/ui/`)

- `theme.ts` — All layout constants (tile size, fonts, card dimensions, colors). Central source of truth for `GAME_WIDTH`/`GAME_HEIGHT`, `UI_COLORS`, `TILE_EMOJIS`, `FONTS`
- `button.ts` — `createButton()` factory for interactive rounded-rect buttons with hover states
- `card.ts` — `drawCard()` for overlay cards (challenge prompts, market, etc.) with shadow, gold stroke, azulejo strip
- `azulejo.ts` — Decorative checkerboard border drawn on scene edges

### Data Layer (`src/data/`)

- `board.ts` — 80-tile board layout with positions, types, acts, branching paths
- `challenges.ts` — Large challenge dataset (10 types: translation, conjugation, fill_gap, sentence_builder, false_friend, reading, situation, idiom_match, spot_error, word_association)
- `lifeEvents.ts` — Special scenario challenges with multi-part interactions

### Type System (`src/types/index.ts`)

Central type definitions including tile types (10), challenge types (10), CEFR levels (4), skill categories (4), housing levels (4), item types (8), sabotage cards (7), milestones (7), and the color palette. Also exports game constants (`HOUSING_DATA`, `ITEMS`, `SABOTAGE_CARDS`, `DIFFICULTY_SETTINGS`, `STREAK_MULTIPLIERS`, `COLORS`, `TILE_COLORS`, `PLAYER_COLORS`, `ACT_NAMES`).

## Key Conventions

- Path alias: `@/` maps to `src/` (configured in both `tsconfig.json` and `vite.config.ts`)
- All rendering is procedural (Phaser graphics) — no external image assets
- Game resolution: 1920×1080 with `Phaser.Scale.FIT` and `CENTER_BOTH`
- DOM container enabled — `index.html` has a `#challenge-input` text field positioned absolutely over the canvas for text-entry challenges
- TypeScript strict mode enabled
- Fonts: Playfair Display (titles, loaded via Google Fonts in `index.html`) and Segoe UI (body)
- `pauseOnBlur` disabled to prevent throttling in background tabs
