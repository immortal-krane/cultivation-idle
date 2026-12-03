import { TECHNIQUES } from '../../data/combat';
import { LEARN_AT, LEARN_WATCH, LEARNED_SHARE } from '../../data/deeperFights';
import { isTerror } from '../../data/terrors';
import type { MonsterDef, TechniqueDef } from '../../data/types';
import { freshFights, type GameContext, type GameState } from '../state';
import { fightRead, show } from './moments';

// Foes that learn (roadmap stage 61, Release 3; data/deeperFights.ts). The owner's answer: only
// bosses and named foes learn. One that takes the same art again and again in a fight watches it, a
// tell, and then guards against it: that art lands for less, and holds it for less. A named boss
// remembers the art you cast most at bosses in your last life and opens with its guard already up.
// Nothing here draws from the game's random stream.

/** A foe that can learn: a boss, or a land's named terror. */
export function learns(m: Pick<MonsterDef, 'id' | 'boss'>): boolean {
  return !!m.boss || isTerror(m.id);
}

/** A named boss opens ready for the art you cast most at bosses last life, if it is on your belt. */
export function remembered(s: GameState, m: Pick<MonsterDef, 'boss'>): string | null {
  const fav = s.fights?.favourite;
  return m.boss && fav && s.player.loadout.includes(fav) && TECHNIQUES[fav] ? fav : null;
}

/** As a learning foe stands before you: its memory of your last life, if any. */
export function openLearning(g: GameContext, m: MonsterDef): void {
  const c = g.state.combat;
  if (!c || !learns(m)) return;
  const r = fightRead(c);
  r.taken = {};
  r.learned = remembered(g.state, m);
  if (r.learned) show(c, `🧠 It remembers your ${TECHNIQUES[r.learned].name}`);
}

/**
 * An art cast at this foe: counted, toward a tell and then a guard; and, at a boss, toward the art
 * remembered next life. Returns the share the art lands and holds for (1, or less once learned).
 */
export function learnFrom(g: GameContext, t: TechniqueDef, m: MonsterDef): number {
  const s = g.state;
  const c = s.combat;
  if (!c || !learns(m) || !t.damageMult) return 1;
  if (m.boss) {
    const f = (s.fights ??= freshFights());
    f.bossCasts ??= {};
    f.bossCasts[t.id] = (f.bossCasts[t.id] ?? 0) + 1;
  }
  const r = fightRead(c);
  if (r.learned === t.id) return LEARNED_SHARE;
  const taken = (r.taken ??= {});
  const n = (taken[t.id] = (taken[t.id] ?? 0) + 1);
  if (n === LEARN_WATCH) show(c, `🧠 It watches your ${t.name}`);
  if (n >= LEARN_AT && !r.learned) {
    r.learned = t.id;
    show(c, `🧠 It has learned your ${t.name}`);
    return LEARNED_SHARE;
  }
  return 1;
}

/** The art this foe guards against now, if any. */
export function learnedArt(s: GameState): TechniqueDef | null {
  const id = s.combat?.read?.learned;
  return id ? (TECHNIQUES[id] ?? null) : null;
}
