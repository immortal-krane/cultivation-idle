import { scarKnown, scarSec } from './imprintBody';
import { favourTurnsWound } from './imprintFortune';
import {
  ADVICE_UNTIL_REALM,
  CRACKED_COST_PCT,
  doctorFee,
  HOLD_EDGE,
  POISON_HEAL_SHARE,
  PRESSURE_HEART_FLOOR,
  PRESSURE_HEART_SHRUG,
  PRESSURE_MAX_REALMS,
  PRESSURE_SEC_PER_REALM,
  SENSE_DANGER_MARGIN,
  WOUND_IDS,
  WOUND_REST_MULT,
  WOUNDS,
  type WoundId,
} from '../../data/aroundFights';
import { isTerror } from '../../data/terrors';
import { roleOf } from '../../data/techniqueRole';
import type { MonsterDef, TechniqueDef } from '../../data/types';
import { amount } from '../numText';
import { spendStones, type Buff, type GameContext, type GameState } from '../state';
import { powerAgainst } from './power';
import { monsterDuelStats } from './quickFight';
import { playerDuelStats } from './rivals';
import { senseMargin } from './sense';
import { inSeclusion } from './seclusion';
import { carryOf } from './carryRecords';

// Before and after the fight (roadmap stage 61, Release 2; data/aroundFights.ts). combat.ts calls
// these as a foe stands before you, as blows land, and as a fight ends.

// ── The pressure of a greater realm ───────────────────────────────

/** How much a steady Dao Heart leaves of the pressure: all of it at the floor, none at the shrug. */
export function heartShare(daoHeart: number): number {
  return Math.max(0, Math.min(1, (PRESSURE_HEART_SHRUG - daoHeart) / (PRESSURE_HEART_SHRUG - PRESSURE_HEART_FLOOR)));
}

/** Seconds a foe's realm presses on you as the fight begins: none for a foe at or below your realm. */
export function pressureSec(s: GameState, m: Pick<MonsterDef, 'realm'>): number {
  const gap = Math.min(PRESSURE_MAX_REALMS, m.realm - s.player.realm);
  if (gap <= 0) return 0;
  return Math.round(PRESSURE_SEC_PER_REALM * gap * heartShare(s.player.daoHeart) * 10) / 10;
}

// ── Holding back ──────────────────────────────────────────────────

/** Whether holding back would apply to this foe: switched on, a hunt, and the foe below your realm. */
export function holdsBack(s: GameState, m: Pick<MonsterDef, 'realm'>): boolean {
  return !!s.holdBack && s.action?.type === 'combat' && m.realm < s.player.realm;
}

/**
 * The share your blows land for, held back against this foe (and the share its blows on you are
 * divided by): its power over yours, with an edge, never more than 1. 1 is not holding back at all.
 */
export function holdShare(g: GameContext, m: MonsterDef): number {
  const p = powerAgainst(playerDuelStats(g), monsterDuelStats(m), true);
  if (p.mine <= 0) return 1;
  return Math.max(0.0001, Math.min(1, (HOLD_EDGE * p.theirs) / p.mine));
}

/** The share held back in the fight now, or 1. */
export function heldShare(s: GameState): number {
  return s.combat?.read?.heldBack ?? 1;
}

// ── Sensing danger ────────────────────────────────────────────────

/** A foe worth sensing coming: a boss, or a land's named terror. */
export function dangerous(m: Pick<MonsterDef, 'id' | 'boss'>): boolean {
  return !!m.boss || isTerror(m.id);
}

/** Whether your Sense feels this foe before it comes. */
export function sensesDanger(s: GameState, m: Pick<MonsterDef, 'id' | 'boss' | 'realm'>): boolean {
  return dangerous(m) && senseMargin(s, m.realm) >= SENSE_DANGER_MARGIN;
}

// ── Wounds ────────────────────────────────────────────────────────

const isWound = (b: Buff) => (WOUND_IDS as string[]).includes(b.id);

/** A wound taken, or the one you have of that kind lasting longer. */
export function takeWound(g: GameContext, id: WoundId, sec: number, why: string): void {
  const s = g.state;
  const w = WOUNDS[id];
  const had = s.buffs.find((b) => b.id === id);
  if (had) {
    // A refresh is halved too, once, as it lands.
    had.remainingSec = Math.max(had.remainingSec, scarSec(s, id, sec));
    return;
  }
  // An Unpaid Kindness (Imprint Tree): a favour held turns the wound away.
  if (favourTurnsWound(g, w.name)) return;
  // Scars into Scripture (Imprint Tree): a wound you once healed from by time comes back for half as long.
  const life = carryOf(s).life;
  if (!(life.wounds ??= []).includes(id)) life.wounds.push(id);
  if (scarKnown(s, id)) {
    sec = scarSec(s, id, sec);
    g.log(`📜 You have healed from ${w.name.toLowerCase()} before, and your body remembers how: it will pass in half the time.`, 'success');
  }
  s.buffs.push({ id, name: w.name, kind: 'injury', modifiers: w.modifiers.map((x) => ({ ...x })), remainingSec: sec });
  g.log(`${w.icon} ${why}: ${w.name}, ${w.slows}. It heals with time, faster at rest; a pill or a town doctor ends it now.`, 'warning');
  g.invalidate();
}

/** The fight wounds you now. */
export function wounds(s: GameState): Buff[] {
  return s.buffs.filter(isWound);
}

/** How fast a wound heals now: faster at rest. */
export function woundHealRate(s: GameState): number {
  const a = s.action?.type;
  return !a || a === 'meditate' || inSeclusion(s) ? WOUND_REST_MULT : 1;
}

/** Poisoned, vitality returns by itself at half the pace. */
export function healShare(s: GameState): number {
  return s.buffs.some((b) => b.id === 'poisoned') ? POISON_HEAL_SHARE : 1;
}

/** Arts cost more with cracked meridians. */
export function crackedCostMult(s: GameState): number {
  return s.buffs.some((b) => b.id === 'crackedMeridians') ? 1 + CRACKED_COST_PCT / 100 : 1;
}

/** A town doctor ends every fight wound, for a fee. False if there is none, or you cannot pay. */
export function seeDoctor(g: GameContext): boolean {
  const s = g.state;
  const ws = wounds(s);
  const fee = doctorFee(s.player.realm);
  if (!ws.length || s.spiritStones < fee) return false;
  spendStones(s, fee, 'Doctor');
  s.buffs = s.buffs.filter((b) => !isWound(b));
  g.log(`🩺 A town doctor sees to you for ${amount(fee)} spirit stones: ${ws.map((b) => b.name).join(', ')} ${ws.length > 1 ? 'are' : 'is'} healed.`, 'success');
  g.invalidate();
  return true;
}

// ── Battle advice ─────────────────────────────────────────────────

export type AdviceSetting = 'auto' | 'on' | 'off';

/** Whether advice shows: on for new cultivators until Foundation, unless set either way. */
export function adviceOn(setting: AdviceSetting, realm: number): boolean {
  return setting === 'on' || (setting === 'auto' && realm < ADVICE_UNTIL_REALM);
}

export interface AdviceArt {
  slot: number;
  t: TechniqueDef;
  /** Seconds until it can be cast; 0 is ready. */
  wait: number;
  /** Whether you can pay for it now. */
  affordable: boolean;
}

/**
 * The best art to press now in a fight by hand, with one line of why, or null when nothing stands
 * out. Read in order: a low life wants mending, a foe gathering for a blow wants breaking, a foe
 * nearly down wants finishing, and an element its own overcomes wants using.
 */
export function huntAdvice(arts: AdviceArt[], o: { myHpShare: number; foeHpShare: number | null; foeWindup: boolean; foeElement: string | null; overcomes: (el: string) => boolean }): { slot: number; why: string } | null {
  const ready = arts.filter((a) => a.wait <= 0 && a.affordable);
  const by = (role: string) => ready.find((a) => roleOf(a.t) === role);
  const mend = by('mend');
  if (mend && o.myHpShare < 0.35) return { slot: mend.slot, why: `Low on vitality: ${mend.t.name} mends you.` };
  if (o.foeHpShare === null) return null;
  const breaker = by('control');
  if (breaker && o.foeWindup) return { slot: breaker.slot, why: `It is gathering for a blow: ${breaker.t.name} breaks it.` };
  const finisher = by('finisher');
  if (finisher && o.foeHpShare < 0.3) return { slot: finisher.slot, why: `It is nearly down: ${finisher.t.name} finishes it.` };
  const el = o.foeElement;
  const edge = el ? ready.find((a) => !!a.t.damageMult && !!a.t.element && o.overcomes(a.t.element)) : undefined;
  if (edge && el) return { slot: edge.slot, why: `${cap(edge.t.element!)} overcomes its ${cap(el)}: ${edge.t.name} strikes harder.` };
  return null;
}

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
