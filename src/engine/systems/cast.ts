import { BEAST_KEEPERS } from '../../data/cast';
import { BEAST_SPECIES, type BeastSpeciesDef } from '../../data/beasts';
import { PATHS } from '../../data/combat';
import { COMPANION_BY_ID, COMPANIONS } from '../../data/companions';
import { ITEMS } from '../../data/items';
import type { ItemDef } from '../../data/types';
import { realmTitle } from '../../data/realms';
import { DAY_REAL_SEC } from '../../data/time';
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
}
