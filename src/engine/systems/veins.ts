import { earnStones } from '../state';
import { discipleOutput } from '../../data/ownSect';
import { SECT_BY_ID } from '../../data/sects';
import { DAY_REAL_SEC } from '../../data/time';
import type { Modifier } from '../../data/types';
import {
  LOSS_DISCIPLE_CHANCE,
  RECLAIM_INTERVAL_DAYS,
  SEIZE_KARMA,
  veinAssaultRequired,
  veinDefenceRequired,
  VEIN_BY_ID,
  VEINS,
  type VeinDef,
} from '../../data/veins';
import { chance, nextFloat, randInt } from '../rng';
import type { GameContext, GameState } from '../state';
import { addItem } from './inventory';
import { addKarma } from './karma';
import { hallLevel } from './ownSect';
import { playerStats } from './../stats';
import { witness } from './natures';

// Spirit Vein Territory. See docs/SPEC.md (M13) §5.

function dayIndex(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

export function holderOf(state: GameState, veinId: string): string {
  return state.veins.held[veinId] ?? VEIN_BY_ID[veinId]?.heldBy ?? '';
}

export function isYours(state: GameState, veinId: string): boolean {
  return holderOf(state, veinId) === 'you';
}

export function yourVeins(state: GameState): VeinDef[] {
  return VEINS.filter((v) => isYours(state, v.id));
}

export function holderName(state: GameState, veinId: string): string {
  const id = holderOf(state, veinId);
  if (id === 'you') return state.ownSect.name || 'Your sect';
  return SECT_BY_ID[id]?.name ?? 'Nobody';
}

/**
 * What your sect can put in the field: the guardian formation, everyone on guarding duty, and you.
 * A vein is held by the sect, not by the cultivator who happens to lead it.
 */
export function sectMight(state: GameState, ctx: GameContext): number {
  if (!state.ownSect.founded) return 0;
  const formation = hallLevel(state, 'guardianFormation') * 120;
  const guards = state.ownSect.disciples
    .filter((d) => d.duty === 'guarding' && !d.away)
    .reduce((sum, d) => sum + discipleOutput(d.realm, d.grade) * 18, 0);
  const you = playerStats(state, ctx.mods()).attack * 0.8 + state.player.realm * 90;
  // Every vein you already hold is a garrison you cannot move.
  const committed = yourVeins(state).reduce((sum, v) => sum + veinDefenceRequired(v.grade) * 0.55, 0);
  return Math.max(0, formation + guards + you - committed);
}

export function assaultBlocker(state: GameState, ctx: GameContext, veinId: string): string | null {
  const vein = VEIN_BY_ID[veinId];
  if (!vein) return 'No such vein.';
  if (!state.ownSect.founded) return 'You need a sect of your own before you can hold ground.';
  if (isYours(state, veinId)) return 'Already yours.';
  const might = sectMight(state, ctx);
  const need = veinAssaultRequired(vein.grade);
  if (might < need * 0.4) return `Your sect cannot field enough to try. ${Math.round(might)} against ${need}.`;
  return null;
}

export interface AssaultResult {
  won: boolean;
  text: string;
}

/** Take a vein by force. The odds are visible; the outcome is not. */
export function assaultVein(ctx: GameContext, veinId: string): AssaultResult | null {
  const s = ctx.state;
  if (assaultBlocker(s, ctx, veinId)) return null;
  const vein = VEIN_BY_ID[veinId];
  const might = sectMight(s, ctx);
  const need = veinAssaultRequired(vein.grade);
  const held = holderName(s, veinId);

  const odds = Math.min(0.92, Math.max(0.05, might / (might + need)));
  addKarma(ctx, SEIZE_KARMA, `Seized a spirit vein${held ? ` from ${held}` : ''}`);
  witness(ctx, 'cruel', `Seized a spirit vein${held ? ` from ${held}` : ''}`);

  if (!chance(s.rng, odds)) {
    // A failed assault costs you the people you sent.
    const guards = s.ownSect.disciples.filter((d) => d.duty === 'guarding');
    let lost = '';
    if (guards.length && chance(s.rng, 0.5)) {
      const victim = guards[randInt(s.rng, 0, guards.length - 1)];
      s.ownSect.disciples = s.ownSect.disciples.filter((d) => d.uid !== victim.uid);
      lost = ` ${victim.name} does not come back.`;
    }
    for (const d of s.ownSect.disciples) d.loyalty = Math.max(0, d.loyalty - 6);
    ctx.log(`⚔️ Your assault on ${vein.name} is thrown back.`, 'danger');
    ctx.invalidate();
    return { won: false, text: `${held} holds the line.${lost}` };
  }

  s.veins.held[veinId] = 'you';
  s.veins.seized++;
  ctx.log(`🏔️ ${vein.name} is yours.`, 'realm');
  ctx.invalidate();
  return { won: true, text: `You take ${vein.name} from ${held}. It pays from tomorrow, and they will want it back.` };
}

/** What the ground you hold is worth to your own cultivation. */
export function veinModifiers(state: GameState): Modifier[] {
  const pct = yourVeins(state).reduce((sum, v) => sum + v.cultivationPct, 0);
  return pct > 0 ? [{ key: 'cultivationPct', value: pct }] : [];
}

/**
 * Daily yield, and the old sects trying to take their ground back. Runs on the calendar so holding
 * territory works while you are away, and so does losing it.
 */
export function tickVeins(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.ownSect.founded) return;
  const today = dayIndex(s);

  if (s.veins.lastDay < 0) {
    s.veins.lastDay = today;
    s.veins.lastReclaimDay = today;
    return;
  }
  const days = Math.min(120, today - s.veins.lastDay);
  if (days <= 0) return;
  s.veins.lastDay = today;

  // Income.
  const mine = yourVeins(s);
  if (mine.length) {
    let stones = 0;
    for (const v of mine) {
      stones += v.stonesPerDay * days;
      for (const m of v.materialsPerDay) addItem(s, m.itemId, m.qty * days);
    }
    earnStones(s, stones, 'Spirit veins');
    s.veins.totalStones += stones;
  }

  // Someone comes to take it back.
  if (mine.length && today - s.veins.lastReclaimDay >= RECLAIM_INTERVAL_DAYS) {
    s.veins.lastReclaimDay = today;
    const target = mine[randInt(s.rng, 0, mine.length - 1)];
    const might = sectMight(s, ctx);
    const need = veinDefenceRequired(target.grade) * (0.8 + nextFloat(s.rng) * 0.5);

    if (might >= need) {
      s.veins.defended++;
      ctx.log(`🛡️ ${target.name} holds against a reclamation.`, 'success');
    } else {
      s.veins.held[target.id] = VEIN_BY_ID[target.id].heldBy;
      s.veins.lost++;
      if (s.ownSect.disciples.length && chance(s.rng, LOSS_DISCIPLE_CHANCE)) {
        const i = randInt(s.rng, 0, s.ownSect.disciples.length - 1);
        s.ownSect.disciples.splice(i, 1);
      }
      ctx.log(`⚔️ ${target.name} is taken back. You are off that ground.`, 'danger');
    }
    ctx.invalidate();
  }
}
