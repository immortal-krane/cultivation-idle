import { DAOS, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import type { Modifier } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { daoPower } from './dao';
import { itemCount, removeItem } from './inventory';
import { localDateKey } from './time';

// What only the realms past Dao Ancestor have (the owner's plan, 2026-10-30): something of its own
// for each. The first three are about the Daos themselves, as their names are.
//
//   Dao Sovereign: the Dao Throne. Up to three mastered Daos sit on it and give what they give twice.
//   Dao Emperor: suppression. Every mastered Dao presses on every enemy, and their blows land softer.
//   Dao Supreme: the Supreme Dao. One mastered Dao goes on past the last level, a Dao Seal at a time.

export const THRONE_REALM = 18;
export const THRONE_SEATS = 3;
export const PRESS_REALM = 19;
/** Each mastered Dao presses this share off every enemy's blows, to the most. */
export const PRESS_PER_DAO = 0.01;
export const PRESS_MAX = 0.25;
export const SUPREME_REALM = 20;
/** Levels a Supreme Dao can climb past the last, and the Dao Seals each one asks. */
export const SUPREME_LEVELS = 9;
export const supremeCost = (level: number) => 2 + 2 * level;
const SEAL = 'dao_seal';

/** The Daos you have mastered: at the last level there is. */
export function masteredDaos(state: GameState): DaoId[] {
  return (Object.keys(state.daos) as DaoId[]).filter((id) => (state.daos[id]?.level ?? 0) >= MAX_DAO_LEVEL);
}

// ── The Dao Throne ───────────────────────────────────────

/** Why the throne cannot be seated with these Daos now, or null. */
export function throneBlocker(state: GameState, ids: DaoId[], now: number): string | null {
  if (state.player.realm < THRONE_REALM) return `The Dao Throne is a ${realmTitle(THRONE_REALM)}’s.`;
  if (ids.length > THRONE_SEATS) return `It has ${THRONE_SEATS} seats.`;
  if (new Set(ids).size !== ids.length) return 'A Dao can sit in one seat.';
  const mastered = new Set(masteredDaos(state));
  if (ids.some((id) => !mastered.has(id))) return 'Only a Dao you have mastered can sit on the throne.';
  if (state.beyond.throneDay === localDateKey(now)) return 'The throne was seated today. Tomorrow.';
  return null;
}

/** Seat the throne. Once a day, and the Daos must be mastered. */
export function seatThrone(ctx: GameContext, ids: DaoId[], now: number): boolean {
  const s = ctx.state;
  if (throneBlocker(s, ids, now)) return false;
  s.beyond.throne = [...ids];
  s.beyond.throneDay = localDateKey(now);
  ctx.log(ids.length ? `🀄 You seat ${ids.map((id) => DAOS[id].name).join(', ')} on the Dao Throne.` : '🀄 You leave the Dao Throne empty.', 'realm');
  ctx.invalidate();
  return true;
}

// ── Suppression ──────────────────────────────────────────

/** How much softer every enemy's blows land: a share for each mastered Dao, from Dao Emperor. */
export function daoPress(state: GameState): number {
  if (state.player.realm < PRESS_REALM) return 0;
  return Math.min(PRESS_MAX, PRESS_PER_DAO * masteredDaos(state).length);
}

// ── The Supreme Dao ──────────────────────────────────────

/** Why this Dao cannot be made your Supreme Dao now, or null. */
export function supremeChoiceBlocker(state: GameState, id: DaoId): string | null {
  if (state.player.realm < SUPREME_REALM) return `The Supreme Dao is a ${realmTitle(SUPREME_REALM)}’s.`;
  if (!masteredDaos(state).includes(id)) return 'Only a Dao you have mastered.';
  if (state.beyond.supreme === id) return 'It is already your Supreme Dao.';
  return null;
}

/** Choose your Supreme Dao. Choosing another starts the new one from the last level again. */
export function chooseSupreme(ctx: GameContext, id: DaoId): boolean {
  const s = ctx.state;
  if (supremeChoiceBlocker(s, id)) return false;
  s.beyond.supreme = id;
  s.beyond.supremeLevel = 0;
  ctx.log(`⛰️ ${DAOS[id].name} becomes your Supreme Dao. It can go on past where every other Dao stops.`, 'realm');
  ctx.invalidate();
  return true;
}

export function raiseBlocker(state: GameState): string | null {
  const b = state.beyond;
  if (!b.supreme) return 'Choose a Supreme Dao first.';
  if (b.supremeLevel >= SUPREME_LEVELS) return 'It has gone as far as any Dao can.';
  const cost = supremeCost(b.supremeLevel);
  if (itemCount(state, SEAL) < cost) return `Needs ${cost} ${ITEMS[SEAL].name}s; you have ${itemCount(state, SEAL)}.`;
  return null;
}

/** Take your Supreme Dao a level further past the last, for Dao Seals. */
export function raiseSupreme(ctx: GameContext): boolean {
  const s = ctx.state;
  if (raiseBlocker(s)) return false;
  removeItem(s, SEAL, supremeCost(s.beyond.supremeLevel));
  s.beyond.supremeLevel++;
  ctx.log(`⛰️ Your ${DAOS[s.beyond.supreme!].name} goes a level further: ${MAX_DAO_LEVEL} and ${s.beyond.supremeLevel} past it.`, 'success');
  ctx.invalidate();
  return true;
}

// ── What they give ───────────────────────────────────────

/** The throne's Daos given again, and the Supreme Dao's levels past the last, as bonus sources. */
export function beyondSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  const mastered = new Set(masteredDaos(state));
  if (state.player.realm >= THRONE_REALM) {
    const seated = state.beyond.throne.filter((id) => mastered.has(id));
    if (seated.length) {
      out.push({
        source: 'The Dao Throne',
        modifiers: seated.flatMap((id) => DAOS[id].perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * daoPower(state, id) * 100) / 100 }))),
      });
    }
  }
  const b = state.beyond;
  if (state.player.realm >= SUPREME_REALM && b.supreme && b.supremeLevel > 0 && mastered.has(b.supreme)) {
    out.push({
      source: `Supreme ${DAOS[b.supreme].name}, ${b.supremeLevel} past the last`,
      modifiers: DAOS[b.supreme].perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * b.supremeLevel * 100) / 100 })),
    });
  }
  return out;
}
