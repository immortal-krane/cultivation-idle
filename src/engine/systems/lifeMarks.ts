/**
 * A life worth remembering (roadmap stage 46, release 1).
 *
 * Each life keeps a few marks as it is lived: the first master you bowed to, the strongest foe you
 * brought down, and the closest you came to the end and walked away from. When it ends they go into
 * the record of past lives with the rival you crossed most and the weapon it is remembered with.
 *
 * A weapon counts its deeds while it is in your hand, and enough of them earn it a name (data/lifeMarks.ts).
 */
import { MONSTERS } from '../../data/combat';
import { ARTIFACT_NAMED_REALM } from './races';
import { ITEMS } from '../../data/items';
import { DEED_WORTH, NAME_RANKS, NARROW_BELOW, WEAPON_NAME_MAX, WEAPON_NAMES } from '../../data/lifeMarks';
import type { MonsterDef } from '../../data/types';
import { addStat, type GameContext, type GameState, type LifeRecord, type WeaponDeeds } from '../state';

const newDeeds = (): WeaponDeeds => ({ kills: 0, bosses: 0, storms: 0, felled: null, name: null, namedAge: -1 });

/** What a weapon's deeds come to, toward its name. */
export function deedScore(d: WeaponDeeds): number {
  return d.kills * DEED_WORTH.kill + d.bosses * DEED_WORTH.boss + d.storms * DEED_WORTH.storm;
}

/** The rank its deeds have reached: -1 for none yet, else an index into NAME_RANKS. */
export function nameRank(d: WeaponDeeds): number {
  const score = deedScore(d);
  let rank = -1;
  NAME_RANKS.forEach((r, i) => {
    if (score >= r.deeds) rank = i;
  });
  return rank;
}

/** The share of its own stats a named weapon adds, in percent: 0 until it has a name. */
export function nameBonusPct(state: GameState, itemId: string): number {
  const d = state.weaponDeeds[itemId];
  if (!d?.name) return 0;
  const rank = nameRank(d);
  return rank < 0 ? 0 : NAME_RANKS[rank].pct;
}

/** How far a weapon is toward its next rank: what it has, and what the next asks (null at the top). */
export function nextRank(d: WeaponDeeds): { have: number; need: number; word: string } | null {
  const next = NAME_RANKS[nameRank(d) + 1];
  return next ? { have: deedScore(d), need: next.deeds, word: next.word } : null;
}

/** The weapon as it is called: its name with what it is, or only what it is. */
export function weaponLabel(state: GameState, itemId: string): string {
  const base = ITEMS[itemId]?.name ?? itemId;
  const name = state.weaponDeeds[itemId]?.name;
  return name ? `${name} (${base})` : base;
}

/** The stronger of two foes: realm first, then stage, then how much of a fight they are. */
function stronger(a: MonsterDef, b: MonsterDef | undefined): boolean {
  if (!b) return true;
  if (a.realm !== b.realm) return a.realm > b.realm;
  if (a.stage !== b.stage) return a.stage > b.stage;
  return a.hp * a.attack > b.hp * b.attack;
}

/** A small, steady hash: a weapon's name is chosen by the weapon and the life, never by the dice. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** The name a weapon's deeds earn it, by what it has done most. */
export function earnedName(state: GameState, itemId: string, d: WeaponDeeds): string {
  const parts = { kill: d.kills * DEED_WORTH.kill, boss: d.bosses * DEED_WORTH.boss, storm: d.storms * DEED_WORTH.storm };
  const most = (Object.keys(parts) as (keyof typeof parts)[]).reduce((a, b) => (parts[b] > parts[a] ? b : a), 'kill');
  const names = WEAPON_NAMES[most];
  return names[hash(`${itemId}:${state.legacy.lives}`) % names.length];
}

/** What a weapon's name says it did, for the log and its card. */
export function nameDeed(d: WeaponDeeds): string {
  if (d.felled && MONSTERS[d.felled]) return `which ended ${MONSTERS[d.felled].name}`;
  if (d.storms > 0) return `which stood under heaven’s lightning`;
  return `of ${d.kills.toLocaleString('en-US')} battles`;
}

/** Count a deed for the weapon in hand, and give it a name, or a greater one, when it has earned it. */
function weaponDeed(g: GameContext, add: (d: WeaponDeeds) => void): void {
  const s = g.state;
  const itemId = s.equipment.weapon;
  if (!itemId || !ITEMS[itemId]?.equip) return;
  const d = (s.weaponDeeds[itemId] ??= newDeeds());
  const before = nameRank(d);
  add(d);
  const after = nameRank(d);
  if (after <= before) return;
  const item = ITEMS[itemId].name;
  if (!d.name) {
    d.name = earnedName(s, itemId, d);
    d.namedAge = Math.floor(s.player.ageYears);
    // Named past Nascent Soul: the Awakened Artifact is found, for every life after (roadmap stage 63).
    if (s.player.realm >= ARTIFACT_NAMED_REALM) addStat(s, 'namedPastNascent');
    g.log(`⚔️ Your ${item} has earned a name: ${d.name}, ${nameDeed(d)}.`, 'realm');
  } else {
    g.log(`⚔️ ${d.name} is ${NAME_RANKS[after].word.toLowerCase()} now.`, 'success');
  }
  g.invalidate();
}

/** A foe brought down, by any means: the strongest is remembered, and the weapon in hand counts it. */
export function markKill(g: GameContext, m: MonsterDef): void {
  const s = g.state;
  const marks = s.lifeMarks;
  if (stronger(m, marks.greatestFoe ? MONSTERS[marks.greatestFoe] : undefined)) marks.greatestFoe = m.id;
  weaponDeed(g, (d) => {
    d.kills++;
    if (m.boss) {
      d.bosses++;
      if (stronger(m, d.felled ? MONSTERS[d.felled] : undefined)) d.felled = m.id;
    }
  });
}

/** Keep the narrowest escape if this one was narrower. */
function narrowest(s: GameState, kind: 'fight' | 'storm' | 'talisman', what: string, hpPct: number): void {
  const n = s.lifeMarks.narrowest;
  if (n && n.hpPct <= hpPct) return;
  s.lifeMarks.narrowest = { kind, what, hpPct, age: Math.floor(s.player.ageYears) };
}

/** A fight won with this share of vitality left. */
export function markFightWon(s: GameState, m: MonsterDef, hpPct: number): void {
  if (hpPct < NARROW_BELOW) narrowest(s, 'fight', m.id, Math.max(0, hpPct));
}

/** An Escape Talisman tore you out from under a killing blow. */
export function markTalismanEscape(s: GameState, m: MonsterDef): void {
  narrowest(s, 'talisman', m.id, 0);
}

/** A tribulation stood through, with this share of vitality left after the last bolt. */
export function markStormStood(g: GameContext, realmName: string, hpPct: number): void {
  if (hpPct < NARROW_BELOW) narrowest(g.state, 'storm', realmName, Math.max(0, hpPct));
  weaponDeed(g, (d) => {
    d.storms++;
  });
}

/** The first master of this life. */
export function markMaster(s: GameState, masterId: string): void {
  s.lifeMarks.firstMaster ??= masterId;
}

// ── A weapon remade at the forge ──
//
// Deeds are kept under a piece's exact id, and forging or merging a piece gives it a new one
// (`iron_sword` becomes `iron_sword@edge3r0`). Nothing carried them across, so a sword named over
// 6,000 kills came off the anvil with no name, no deeds and no bonus (audit AD-0079, 2026-11-26).

/**
 * Whether a weapon's deeds, and so its name, would go with it if this many of it left your ring to
 * be remade: one for a forging, two for a merge. They go when it is the last you hold. While you
 * keep another of the same piece, in your hand or your ring, the name stays with that one: the one
 * you wear is the one that earned it, and the forge only ever takes a piece from the ring.
 */
export function deedsGoWith(state: GameState, itemId: string, taken: number): boolean {
  if (!state.weaponDeeds[itemId]) return false;
  return !Object.values(state.equipment).includes(itemId) && (state.bank[itemId] ?? 0) <= taken;
}

/**
 * A weapon remade at the forge is still that weapon: once the old piece is gone from your ring and
 * the new one is in it, its deeds pass to what it became, and it goes on counting from there. If
 * what it became has deeds of its own, the greater are kept, as with an heirloom (lifeEchoes.ts);
 * either way none are left on a piece you no longer hold, so a life leaves one heirloom, not two.
 * Returns the name it carries there, or null when it has none or nothing was moved.
 */
export function carryDeeds(state: GameState, from: string, to: string): string | null {
  const old = state.weaponDeeds[from];
  if (!old || from === to || !deedsGoWith(state, from, 0)) return null;
  const mine = state.weaponDeeds[to];
  const kept = mine && deedScore(mine) > deedScore(old) ? mine : old;
  state.weaponDeeds[to] = kept;
  delete state.weaponDeeds[from];
  return kept.name;
}

/** Why this name cannot be given, or null. */
export function renameBlocker(state: GameState, itemId: string, name: string): string | null {
  if (!state.weaponDeeds[itemId]?.name) return 'Only a weapon that has earned a name can be renamed.';
  const clean = name.trim();
  if (!clean) return 'A name needs at least one letter.';
  if (clean.length > WEAPON_NAME_MAX) return `A name is at most ${WEAPON_NAME_MAX} letters.`;
  return null;
}

/** Give a named weapon a name of your own choosing. */
export function renameWeapon(g: GameContext, itemId: string, name: string): boolean {
  if (renameBlocker(g.state, itemId, name)) return false;
  const d = g.state.weaponDeeds[itemId];
  const old = d.name;
  d.name = name.trim().replace(/\s+/g, ' ');
  g.log(`⚔️ ${old} is called ${d.name} now.`, 'info');
  g.invalidate();
  return true;
}

/** This life's record, as it is kept when the life ends. */
export function lifeRecord(state: GameState): LifeRecord {
  const marks = state.lifeMarks;
  const crossed = Object.entries(state.rivals)
    .map(([id, r]) => ({ id, wins: r.wins, losses: r.losses }))
    .filter((r) => r.wins + r.losses > 0)
    .sort((a, b) => b.wins + b.losses - (a.wins + a.losses));
  const kept = Object.entries(state.weaponDeeds)
    .map(([itemId, d]) => ({ itemId, d, score: deedScore(d) }))
    .filter((w) => w.score > 0)
    .sort((a, b) => Number(!!b.d.name) - Number(!!a.d.name) || b.score - a.score)[0];
  return {
    firstMaster: marks.firstMaster ?? state.lineage.formerMasters[0] ?? state.lineage.masterId,
    greatestFoe: marks.greatestFoe,
    narrowest: marks.narrowest,
    rival: crossed[0] ?? null,
    weapon: kept ? { itemId: kept.itemId, name: kept.d.name, deeds: kept.score, felled: kept.d.felled } : null,
    // Only a life with masterpieces carries the line, as a life without a rival carries none.
    ...(state.crafting.masterpieces?.length ? { masterpieces: state.crafting.masterpieces.map((m) => m.itemId) } : {}),
  };
}
