import { REALMS } from '../../data/realms';
import type { MonsterDef } from '../../data/types';
import { critMultOf } from '../stats';
import { damageReduction, elementMultiplier, hitChance, instantThrough, masteryMultiplier, realmSuppression } from './combat';
import type { DuelStats } from './rivals';

// Combat Power: one number for how strong a fighter is, the same for you, a rival and a monster,
// so a glance says whether a fight is sensible. It is the geometric mean of what a fighter deals and
// what it takes to put them down:
//
//   offence  = attack per second, with critical hits counted in
//   toughness = vitality, stretched by the share of each blow their defence turns aside
//   agility  = accuracy and evasion against what is usual for their realm (1 = usual)
//
//   power = sqrt(offence x toughness) x sqrt(agility)
//
// A cultivator's own armour (`ward`) is weighed as an instant fight weighs it (combat.ts,
// instantThrough): in their realm's usual armour the number is the one it always was, and more armour
// than that raises it. On the old yardstick armour stopped counting at Void Refinement: the same
// cultivator read 303,530 in their own armour, in half of it and in ten times it.
//
// Doubling attack or doubling vitality each raise it by about 41%; both together double it. It does
// not know elements, root mastery or which guard a blow meets, so between two people a duel is shown
// with `matchupPower` instead, which does. The page shows the stats behind it too.

export interface PowerParts {
  power: number;
  offence: number;
  toughness: number;
  agility: number;
}

function realmAt(realm: number) {
  return REALMS[Math.max(0, Math.min(REALMS.length - 1, realm))];
}

// Deep Body Might can put both factors above 1e154. Their mean still fits even
// when the product does not. Keep ordinary rounding identical for close fights.
function geometricMean(a: number, b: number): number {
  const product = a * b;
  if (product !== Infinity) return Math.sqrt(product);
  return Math.sqrt(Math.min(a, Number.MAX_VALUE)) * Math.sqrt(Math.min(b, Number.MAX_VALUE));
}

export function powerOf(s: {
  realm: number;
  maxHp: number;
  attack: number;
  accuracy: number;
  evasion: number;
  defense: number;
  attackIntervalSec: number;
  critChance: number;
  critMult?: number;
  /** What slotted arts add to blows in a quick fight (rivals.ts, duelArts). */
  arts?: number;
  /** A cultivator's own armour, weighed as their own (rivals.ts, DuelStats). */
  ward?: boolean;
}): PowerParts {
  const base = realmAt(s.realm).stats;
  const offence = ((s.attack * (1 + (Math.min(100, s.critChance) / 100) * (critMultOf(s) - 1))) / Math.max(0.2, s.attackIntervalSec)) * (s.arts ?? 1);
  const toughness = s.maxHp / instantThrough(s.defense, s.realm, s.ward);
  const agility = Math.max(0.25, (s.accuracy / Math.max(1, base.accuracy) + s.evasion / Math.max(1, base.evasion)) / 2);
  const power = Math.round(geometricMean(offence, toughness) * Math.sqrt(agility));
  return { power: Math.min(Number.MAX_VALUE, power), offence, toughness, agility };
}

/** The power of a fighter in a duel: you or a rival (rivals.ts). Defence is their guard against blows of the body. */
export function duelPower(d: DuelStats): PowerParts {
  return powerOf({ ...d, defense: d.defense.physical });
}

/**
 * Two fighters' power against each other, in a duel (rivals.ts, simulateDuel). The general number
 * above does not know elements, root mastery, which guard a blow meets or the realm between them,
 * and a duel counts all four: a spear at 772 had one chance in seven against a heavenly root at 771.
 * Here each side's offence is what it lands on this opponent, and its toughness is its guard against
 * this opponent's kind of blow, so the ratio of the two squared is exactly the ratio of the time
 * each takes to break the other: the higher number is the one the fight favours. `hunt`: the two
 * meet in a hunt and not an instant fight, where a cultivator's armour is weighed with nothing set
 * against it (combat.ts, roll).
 */
export function matchupPower(a: DuelStats, b: DuelStats, hunt = false): { mine: number; theirs: number } {
  const side = (x: DuelStats, y: DuelStats) => {
    const offence =
      ((x.attack * (1 + (Math.min(100, x.critChance) / 100) * (critMultOf(x) - 1))) / Math.max(0.2, x.attackIntervalSec)) *
      elementMultiplier(x.element, y.element) *
      masteryMultiplier(x, y, x.element) *
      realmSuppression(x.realm, y.realm) *
      2 * hitChance(x.accuracy, y.evasion) *
      (x.arts ?? 1) *
      // A Dao Emperor's suppression takes its share off whatever strikes them (systems/beyond.ts).
      (1 - (y.presses ?? 0));
    const guard = x.defense[y.damageType];
    const toughness = x.maxHp / (hunt ? 1 - damageReduction(guard, x.realm, x.ward) : instantThrough(guard, x.realm, x.ward, y.damageType));
    return Math.round(geometricMean(offence, toughness));
  };
  return { mine: side(a, b), theirs: side(b, a) };
}

/**
 * What tilts a duel away from the general numbers, in a few words each, largest first: the reasons a
 * fighter with less combat power can still be the favourite.
 */
export function matchupNotes(me: DuelStats, them: DuelStats): string[] {
  const notes: [number, string][] = [];
  const name = (e: string) => e[0].toUpperCase() + e.slice(1);
  const mine = elementMultiplier(me.element, them.element);
  const theirs = elementMultiplier(them.element, me.element);
  if (mine > 1) notes.push([mine, `your ${name(me.element!)} overcomes their ${name(them.element!)}`]);
  if (theirs > 1) notes.push([theirs, `their ${name(them.element!)} overcomes your ${name(me.element!)}`]);
  if (mine < 1) notes.push([1 / mine, `your ${name(me.element!)} feeds their ${name(them.element!)}, and your blows land softer`]);
  if (theirs < 1) notes.push([1 / theirs, `their ${name(them.element!)} feeds your ${name(me.element!)}, and their blows land softer`]);
  const theirMastery = masteryMultiplier(them, me, them.element);
  const myMastery = masteryMultiplier(me, them, me.element);
  if (theirMastery > 1.05) notes.push([theirMastery, `their root has mastered ${name(them.element!)}, and their blows land harder`]);
  if (myMastery > 1.05) notes.push([myMastery, `your root has mastered ${name(me.element!)}, and your blows land harder`]);
  if (them.damageType !== 'physical' && me.defense[them.damageType] < me.defense.physical * 0.9) {
    const gap = instantThrough(me.defense[them.damageType], me.realm, me.ward, them.damageType) / instantThrough(me.defense.physical, me.realm, me.ward);
    notes.push([gap, `their ${them.damageType} strikes go round your guard`]);
  }
  if (me.damageType !== 'physical' && them.defense[me.damageType] < them.defense.physical * 0.9) {
    const gap = instantThrough(them.defense[me.damageType], them.realm, them.ward, me.damageType) / instantThrough(them.defense.physical, them.realm, them.ward);
    notes.push([gap, `your ${me.damageType} strikes go round their guard`]);
  }
  if (me.realm !== them.realm) notes.push([realmSuppression(Math.max(me.realm, them.realm), Math.min(me.realm, them.realm)), me.realm > them.realm ? 'your realm presses down on theirs' : 'their realm presses down on yours']);
  return notes
    .filter(([weight]) => weight >= 1.05)
    .sort((x, y) => y[0] - x[0])
    .map(([, text]) => text);
}

/** The power of a beast or a boss. */
export function monsterPower(m: MonsterDef): PowerParts {
  return powerOf({ realm: m.realm, maxHp: m.hp, attack: m.attack, accuracy: m.accuracy, evasion: m.evasion, defense: m.defense, attackIntervalSec: m.attackIntervalSec, critChance: 5 });
}

/**
 * Their power against you, on your own scale: your combat power, and theirs as it stands in this
 * fight (matchupPower), so the two can be read side by side and beside the top bar. A rival whose
 * general number is below yours can still be the stronger in a duel (an element that overcomes yours,
 * a blow that goes round your guard), and showing them both in the same units is what lets a
 * player see it. A player said: "I have 2.3M against a 1.8M and I still lose."
 */
export function powerAgainst(me: DuelStats, them: DuelStats, beast = false): { mine: number; theirs: number } {
  const mine = duelPower(me).power;
  // Against a beast your armour is weighed as a hunt weighs it (damageReduction, `ward`).
  const m = matchupPower(me, them, beast);
  if (m.mine <= 0) return { mine, theirs: m.theirs };
  const product = mine * m.theirs;
  const scaled = product === Infinity ? (mine / m.mine) * m.theirs : product / m.mine;
  return { mine, theirs: Math.min(Number.MAX_VALUE, Math.round(scaled)) };
}
