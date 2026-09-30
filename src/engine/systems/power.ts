import { REALMS } from '../../data/realms';
import type { MonsterDef } from '../../data/types';
import { CRIT_MULT } from '../stats';
import { damageReduction } from './combat';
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
// Doubling attack or doubling vitality each raise it by about 41%; both together double it. It does
// not know elements or who strikes first, so two fighters of equal power are roughly an even fight,
// and a fighter with half the power loses nearly always. The page shows the stats behind it too.

export interface PowerParts {
  power: number;
  offence: number;
  toughness: number;
  agility: number;
}

function realmAt(realm: number) {
  return REALMS[Math.max(0, Math.min(REALMS.length - 1, realm))];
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
}): PowerParts {
  const base = realmAt(s.realm).stats;
  const offence = (s.attack * (1 + (Math.min(100, s.critChance) / 100) * (CRIT_MULT - 1))) / Math.max(0.2, s.attackIntervalSec);
  const toughness = s.maxHp / (1 - damageReduction(s.defense, s.realm));
  const agility = Math.max(0.25, (s.accuracy / Math.max(1, base.accuracy) + s.evasion / Math.max(1, base.evasion)) / 2);
  return { power: Math.round(Math.sqrt(offence * toughness) * Math.sqrt(agility)), offence, toughness, agility };
}

/** The power of a fighter in a duel: you or a rival (rivals.ts). Defence is their guard against blows of the body. */
export function duelPower(d: DuelStats): PowerParts {
  return powerOf({ ...d, defense: d.defense.physical });
}

/** The power of a beast or a boss. */
export function monsterPower(m: MonsterDef): PowerParts {
  return powerOf({ realm: m.realm, maxHp: m.hp, attack: m.attack, accuracy: m.accuracy, evasion: m.evasion, defense: m.defense, attackIntervalSec: m.attackIntervalSec, critChance: 5 });
}
