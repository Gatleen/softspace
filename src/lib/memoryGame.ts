/**
 * Pure, framework-free logic for Sticker Match.
 * Kept separate from the UI so it is easy to reason about (and to test).
 */
import type { PixelIconName } from "./pixelIcons.generated";
import { DIFFICULTIES, type DeckId, type Difficulty, deckById } from "./memoryDecks";

export interface MemCard { uid: number; icon: PixelIconName }

/** Fisher–Yates shuffle (unbiased, unlike sort(() => Math.random() - .5)). */
export const shuffle = <T,>(arr: T[], rand: () => number = Math.random): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const buildBoard = (deck: DeckId, difficulty: Difficulty, rand: () => number = Math.random): MemCard[] => {
  const { pairs } = DIFFICULTIES[difficulty];
  const chosen = shuffle(deckById(deck).icons, rand).slice(0, pairs);
  return shuffle([...chosen, ...chosen], rand).map((icon, uid) => ({ uid, icon }));
};

export interface ScoreInput { pairs: number; moves: number; seconds: number; bestStreak: number; difficulty: Difficulty }
export interface ScoreBreakdown { base: number; streakBonus: number; movePenalty: number; timePenalty: number; multiplier: number; total: number; stars: 1 | 2 | 3 }

/**
 * Score = (100/pair + 25 per extra match in your best streak − 15 per wasted move − 1 per 2s) × difficulty.
 * Never below 10 per pair, so finishing always feels rewarding.
 */
export const scoreGame = ({ pairs, moves, seconds, bestStreak, difficulty }: ScoreInput): ScoreBreakdown => {
  const base = pairs * 100;
  const streakBonus = Math.max(0, bestStreak - 1) * 25;
  const movePenalty = Math.max(0, moves - pairs) * 15;
  const timePenalty = Math.floor(seconds / 2);
  const multiplier = DIFFICULTIES[difficulty].multiplier;
  const raw = (base + streakBonus - movePenalty - timePenalty) * multiplier;
  const total = Math.max(Math.round(pairs * 10 * multiplier), Math.round(raw));
  const ratio = moves / pairs;
  const stars: 1 | 2 | 3 = ratio <= 1.5 ? 3 : ratio <= 2.2 ? 2 : 1;
  return { base, streakBonus, movePenalty, timePenalty, multiplier, total, stars };
};

export const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// ─── persistence ─────────────────────────────────────────────────────────────
export interface BestRecord { score: number; moves: number; seconds: number; stars: number; date: string }
export interface SavedGame {
  deck: DeckId; difficulty: Difficulty; cards: MemCard[]; matched: number[];
  moves: number; seconds: number; streak: number; bestStreak: number;
}
export interface MemoryStore {
  version: 2;
  best: Record<string, BestRecord>;
  stats: { played: number; won: number };
  last: { deck: DeckId; difficulty: Difficulty };
  inProgress: SavedGame | null;
}

const KEY = "softspace_memory_v2";
const fresh = (): MemoryStore => ({ version: 2, best: {}, stats: { played: 0, won: 0 }, last: { deck: "cute_animals", difficulty: "easy" }, inProgress: null });

export const loadStore = (): MemoryStore => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const s = JSON.parse(raw);
    if (s?.version !== 2) return fresh();
    return { ...fresh(), ...s };
  } catch {
    return fresh();
  }
};
export const saveStore = (s: MemoryStore) => {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable — game still works */ }
};
export const bestKey = (deck: DeckId, difficulty: Difficulty) => `${deck}:${difficulty}`;
