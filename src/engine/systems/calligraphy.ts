import type { TechniqueDef } from '../../data/types';
import type { EnemyEffects, WrittenWord } from '../state';

/**
 * The calligrapher's words (roadmap stage 41, the owner's choice of 2026-11-15): each of the path's
 * arts writes a character on the foe that stays a while, three at most, each weakening it a little.
 * The arts that spend all their Intent read every word out at once for more damage, and clear the page.
 */

/** Seconds a word stays on the foe. */
export const WORD_SEC = 15;
/** How many can be written at once; a fourth overwrites the oldest. */
export const WORD_MAX = 3;
/** What each word takes off the foe's guard, and off its blows. */
export const WORD_GUARD = 0.05;
export const WORD_BLUNT = 0.02;
/** What each word read out adds to the art that reads it. */
export const WORD_READ = 0.25;

/** The characters an art writes: each art its own, always the same one. */
const CHARACTERS: [string, string][] = [
  ['破', 'Break'],
  ['缚', 'Bind'],
  ['镇', 'Still'],
  ['焚', 'Burn'],
  ['斩', 'Cut'],
  ['封', 'Seal'],
  ['雷', 'Thunder'],
  ['止', 'Halt'],
  ['杀', 'Slay'],
];

export function writtenCharacter(techniqueId: string): { char: string; meaning: string } {
  let h = 0;
  for (const ch of techniqueId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const [char, meaning] = CHARACTERS[h % CHARACTERS.length];
  return { char, meaning };
}

/** How many words are on the foe now. */
export function wordsOn(effects: EnemyEffects | undefined): number {
  return effects?.words?.length ?? 0;
}

/** True for an art of the path that reads the page rather than writing on it. */
export function readsWords(t: TechniqueDef): boolean {
  return t.path === 'shu' && t.resourceCost === 'all';
}

/** A reading art: what the words add to it, and the page cleared. 1 for anything else. */
export function readWords(effects: EnemyEffects, t: TechniqueDef): number {
  if (!readsWords(t)) return 1;
  const n = wordsOn(effects);
  effects.words = [];
  return 1 + WORD_READ * n;
}

/** A writing art: its character goes on the foe. */
export function writeWord(effects: EnemyEffects, t: TechniqueDef): void {
  if (t.path !== 'shu' || readsWords(t)) return;
  const { char, meaning } = writtenCharacter(t.id);
  const words: WrittenWord[] = (effects.words ?? []).filter((w) => w.sec > 0);
  while (words.length >= WORD_MAX) words.shift();
  words.push({ char, meaning, sec: WORD_SEC });
  effects.words = words;
}

/** The words fade. */
export function tickWords(effects: EnemyEffects, dt: number): void {
  if (!effects.words?.length) return;
  for (const w of effects.words) w.sec -= dt;
  effects.words = effects.words.filter((w) => w.sec > 0);
}
