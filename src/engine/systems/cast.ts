import { an } from '../numText';
import { BEAST_KEEPERS } from '../../data/cast';
import { BEAST_SPECIES, type BeastSpeciesDef } from '../../data/beasts';
import { MONSTERS, PATHS, REGIONS } from '../../data/combat';
import { AFFINITY_STAGES, COMPANION_BY_ID, COMPANIONS } from '../../data/companions';
import { DEED_EVERY_DAYS, DEEDS, DEEDS_KEPT } from '../../data/deeds';
import { MORTAL_SECTS } from '../../data/sects';
import { ITEMS } from '../../data/items';
import type { ItemDef } from '../../data/types';
import { realmTitle } from '../../data/realms';
import { DAY_REAL_SEC } from '../../data/time';
import { randInt, weightedPick } from '../rng';
import type { GameContext, GameState } from '../state';
import { companionCultivation, isKnown } from './companions';

// The people you meet, as people (data/cast.ts): what they carry, the beast at their heel, and their
// breakthroughs, told when they happen.

/** A steady number from a name, so what someone carries does not change on a reload. */
function hash(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** The best of a kind of gear at or below a realm, chosen by name so two people do not all carry the same. */
function bestAt(items: ItemDef[], realm: number, id: string): ItemDef | null {
  const fit = items.filter((i) => (i.equip?.realmReq ?? 99) <= realm);
  if (!fit.length) return null;
  const top = Math.max(...fit.map((i) => i.equip!.realmReq));
  const pool = fit.filter((i) => i.equip!.realmReq === top);
  return pool[hash(id) % pool.length];
}

const ALL_ITEMS = Object.values(ITEMS);

/** What this person carries now: a weapon of their path and a robe, at their realm. */
export function personGear(state: GameState, id: string): { weapon: ItemDef | null; robe: ItemDef | null } {
  const def = COMPANION_BY_ID[id];
  if (!def) return { weapon: null, robe: null };
  const realm = companionCultivation(state, id).realm;
  const starter = ITEMS[PATHS[def.path]?.starterWeapon ?? '']?.equip?.weaponType;
  // Shop and forge gear only: a sect's own set or a founder's treasure is not theirs to carry.
  const plain = ALL_ITEMS.filter((i) => i.equip && !i.id.startsWith('sg_') && !i.baseId);
  const weapons = plain.filter((i) => i.equip!.slot === 'weapon' && (!starter || i.equip!.weaponType === starter));
  const robes = plain.filter((i) => i.equip!.slot === 'robe');
  return { weapon: bestAt(weapons, realm, id), robe: bestAt(robes, realm, `${id}:robe`) };
}

/** The beast at their heel, if they keep one: the tamers always, two in five of the rest. */
export function personBeast(state: GameState, id: string): BeastSpeciesDef | null {
  const keeps = BEAST_KEEPERS.includes(id) || hash(`${id}:beast`) % 5 < 2;
  if (!keeps) return null;
  const realm = companionCultivation(state, id).realm;
  // Their beast grows with them: anything tamed at a level their realm would reach.
  const fit = BEAST_SPECIES.filter((b) => b.tamingLevel <= 10 + realm * 8);
  return fit.length ? fit[hash(`${id}:species`) % fit.length] : null;
}

/**
 * Once a day: anyone you know who has broken into a new realm since yesterday is told in the
 * chronicle. The first look is quiet, so an old save does not announce everyone at once.
 */
export function tickCast(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.created) return;
  const today = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  if (s.cast.day === today) return;
  s.cast.day = today;
  const seen = s.cast.realms;
  const first = Object.keys(seen).length === 0;
  for (const def of COMPANIONS) {
    if (!isKnown(s, def.id)) continue;
    const realm = companionCultivation(s, def.id).realm;
    const before = seen[def.id];
    seen[def.id] = realm;
    if (first || before === undefined || realm <= before) continue;
    ctx.log(`📣 ${def.name}, ${def.title}, has broken through to ${realmTitle(realm)}.`, 'info');
  }
  // And their lives go on: whatever each has come round to doing.
  let told = 0;
  for (const def of COMPANIONS) {
    if (!isKnown(s, def.id)) continue;
    const next = s.cast.nextDeed[def.id];
    if (next === undefined) {
      // Spread out, so the people you meet do not all act on the same day.
      s.cast.nextDeed[def.id] = today + 1 + (hash(def.id) % DEED_EVERY_DAYS);
      continue;
    }
    if (today < next) continue;
    const deed = liveADeed(ctx, def.id, today);
    s.cast.nextDeed[def.id] = today + DEED_EVERY_DAYS - 5 + randInt(s.rng, 0, 10);
    // Told of only those close to you, a few a day: the rest is on their pages.
    const close = s.companions.partner === def.id || (s.companions.affinity[def.id] ?? 0) >= AFFINITY_STAGES[1].min;
    if (deed && close && told < 3) {
      told++;
      ctx.log(`📣 ${def.name}: ${deed.text}`, 'info');
    }
  }
}

/** The place, beast and find a deed names, from the world as it is at their realm. */
function deedWords(state: GameState, realm: number): Record<string, string> {
  const rng = state.rng;
  const lands = REGIONS.filter((r) => r.monsters.length && r.monsters.every((m) => (MONSTERS[m]?.realm ?? 99) <= realm));
  const land = lands.length ? lands[Math.max(0, lands.length - 1 - randInt(rng, 0, Math.min(2, lands.length - 1)))] : REGIONS[0];
  const beasts = land.monsters.map((m) => MONSTERS[m]).filter((m) => m && !m.boss);
  const beast = beasts.length ? beasts[randInt(rng, 0, beasts.length - 1)] : null;
  // A find worth their realm: one of the dearer things a cultivator of it could come by.
  const ceiling = 60 * Math.pow(3, realm);
  const finds = FINDS.filter((i) => i.sellPrice <= ceiling).slice(-12);
  const find = finds.length ? finds[randInt(rng, 0, finds.length - 1)] : null;
  const sect = MORTAL_SECTS[randInt(rng, 0, MORTAL_SECTS.length - 1)];
  return {
    region: land.name,
    monster: beast ? an(beast.name) : 'a beast nobody had a name for',
    item: find ? an(find.name) : 'something wrapped in oilcloth',
    sect: sect.name,
  };
}

/** One thing a person does with their own life: kept on their page; a feat makes them stronger. */
export function liveADeed(ctx: GameContext, id: string, day: number): { text: string; feat: boolean } | null {
  const s = ctx.state;
  if (!COMPANION_BY_ID[id]) return null;
  const realm = companionCultivation(s, id).realm;
  const def = weightedPick(s.rng, DEEDS, (d) => d.weight);
  const words = deedWords(s, realm);
  const text = def.text.replace(/\{(\w+)\}/g, (_, k: string) => words[k] ?? k);
  const list = (s.cast.deeds[id] ??= []);
  list.push({ day, text, feat: def.feat });
  if (list.length > DEEDS_KEPT) list.splice(0, list.length - DEEDS_KEPT);
  if (def.feat) s.cast.feats[id] = (s.cast.feats[id] ?? 0) + 1;
  return { text, feat: def.feat };
}

/** Everything one could find, cheapest first, for a deed to name. */
const FINDS = Object.values(ITEMS)
  .filter((i) => (i.category === 'material' || i.category === 'herb' || i.category === 'ore') && !i.steam && !i.id.startsWith('part_'))
  .sort((a, b) => a.sellPrice - b.sellPrice);
