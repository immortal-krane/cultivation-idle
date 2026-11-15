import type { TechniqueDef } from '../../data/types';
import { pathLevel } from '../modifiers';
import type { GameState, Painting } from '../state';
import type { Ally } from './allies';

/**
 * The painter's creatures (roadmap stage 41, the owner's choice of 2026-11-15): every art of the path
 * paints something that steps off the paper and fights beside you, as a companion beast does, until
 * the ink runs. Unlike the puppeteer's puppets they do not stay: a few seconds each, three at most on
 * the field, the oldest fading first.
 */

/** Seconds a painting fights before the ink runs: four of an ally's strikes. */
export const PAINT_SEC = 10;
/** How many can be off the page at once. */
export const PAINT_MAX = 3;
/** A painting's strike, as a fraction of your attack, at path level 0; and what each level adds. */
export const PAINT_BASE = 0.06;
export const PAINT_PER_LEVEL = 0.0008;

/** What an art paints: each art its own, always the same one. */
const SUBJECTS: [string, string][] = [
  ['Ink Sparrows', '🐦'],
  ['Ink Tiger', '🐅'],
  ['Ink Crane', '🦢'],
  ['Ink Serpent', '🐍'],
  ['Ink Warrior', '🥷'],
  ['Ink Carp', '🐟'],
  ['Ink Wolf', '🐺'],
  ['Ink Dragon', '🐉'],
  ['Ink Storm', '🌧️'],
];

export function paintedSubject(techniqueId: string): { name: string; icon: string } {
  let h = 0;
  for (const ch of techniqueId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const [name, icon] = SUBJECTS[h % SUBJECTS.length];
  return { name, icon };
}

/** How hard a painting strikes for this painter, as a fraction of attack. */
export function paintedPower(state: GameState): number {
  return PAINT_BASE + PAINT_PER_LEVEL * pathLevel(state, 'hua');
}

/**
 * An art of the path has been cast: what it paints joins the fight. Fresher sheets (`might`, from the
 * ammunition) and an art that spends all its Wash paint a stronger one.
 */
export function paintCreature(state: GameState, t: TechniqueDef, might: number): void {
  const c = state.combat;
  if (!c || t.path !== 'hua') return;
  const { name, icon } = paintedSubject(t.id);
  const big = t.resourceCost === 'all' ? 1.5 : 1;
  const painted = (c.painted ?? []).filter((p) => p.sec > 0);
  while (painted.length >= PAINT_MAX) painted.shift();
  painted.push({ name, icon, power: paintedPower(state) * might * big, sec: PAINT_SEC });
  c.painted = painted;
}

/** The ink runs: each painting has `dt` seconds less; the run ones go. */
export function tickPaintings(state: GameState, dt: number): void {
  const c = state.combat;
  if (!c?.painted?.length) return;
  for (const p of c.painted) p.sec -= dt;
  c.painted = c.painted.filter((p) => p.sec > 0);
}

/** The paintings fighting now, as allies. */
export function paintedAllies(state: GameState): Ally[] {
  return (state.combat?.painted ?? []).map((p: Painting) => ({ name: `Painted ${p.name}`, icon: p.icon, power: p.power }));
}
