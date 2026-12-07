import { describe, expect, it } from 'vitest';
import { STORM_BARK } from './namedRoots';
import { BEAST_SPECIES } from './beasts';
import { MONSTERS, PATHS, REGIONS, STARTER_TECHNIQUES, TECHNIQUES, TECHNIQUE_LIST } from './combat';
import { DUNGEONS } from './dungeons';
import { ITEMS } from './items';
import { ESSENCE_ITEM } from './lifespan';
import { MANUAL_LIST } from './manuals';
import { LAST_OPEN_REALM, REALMS } from './realms';
import { OPPORTUNITIES } from './opportunities';
import { HALLS } from './ownSect';
import { SECRET_REALMS } from './secretRealms';
import { SECTS } from './sects';
import { SKILL_ACTIONS } from './skills';
import { FINDABLE_TREASURES, NASCENT_RECIPES, RANKED_TREASURES, TREASURES, IMMORTAL_RANKED } from './treasures';
import { WORLD_BOSSES } from './worldBosses';

// Content reachability. These guard against the quiet kind of bug where a thing exists in the data
// but no path in the game can ever reach it, which is invisible until a player goes looking.

const actions = Object.values(SKILL_ACTIONS);
const monsters = Object.values(MONSTERS);

/** Everywhere an item id can appear, with a label so a failure says where to look. */
function everyItemReference(): { id: string; where: string }[] {
  const out: { id: string; where: string }[] = [];
  const note = (id: string | undefined, where: string) => {
    if (id) out.push({ id, where });
  };

  for (const a of actions) {
    for (const i of a.inputs) note(i.itemId, `input of recipe ${a.id}`);
    for (const o of a.outputs) note(o.itemId, `output of recipe ${a.id}`);
  }
  for (const s of SECTS) for (const e of [...s.treasury, ...s.library]) note(e.itemId, `${s.id} shop`);
  for (const o of OPPORTUNITIES) {
    for (const c of o.choices) {
      for (const cost of c.cost?.items ?? []) note(cost.itemId, `cost of opportunity ${o.id}`);
      for (const out2 of [c.success, c.failure]) {
        if (!out2) continue;
        for (const i of out2.items ?? []) note(i.itemId, `opportunity ${o.id}`);
        for (const l of out2.lootTable ?? []) note(l.itemId, `opportunity ${o.id}`);
      }
    }
  }
  for (const m of monsters) for (const l of m.loot ?? []) note(l.itemId, `monster ${m.id}`);
  for (const r of SECRET_REALMS) {
    for (const l of r.guardianLoot) note(l.itemId, `${r.id} guardian`);
    for (const l of r.inheritance) note(l.itemId, `${r.id} inheritance`);
  }
  for (const b of WORLD_BOSSES) {
    for (const l of [...b.silver, ...b.gold]) note(l.itemId, `world boss ${b.id}`);
  }
  for (const d of DUNGEONS) {
    for (const l of d.chest.loot) note(l.itemId, `dungeon chest ${d.id}`);
    for (const i of d.firstClear) note(i.itemId, `dungeon first clear ${d.id}`);
  }
  for (const h of HALLS) for (const i of h.baseInputs) note(i.itemId, `hall ${h.id}`);
  for (const r of NASCENT_RECIPES) for (const i of r.inputs) note(i.itemId, `nascent ${r.element}`);
  for (const sp of BEAST_SPECIES) note(sp.eggItem, `egg of ${sp.id}`);
  return out;
}

/** Every item the game can actually put in your hands. */
function obtainableItems(): Set<string> {
  const out = new Set<string>();
  for (const a of actions) for (const o of a.outputs) out.add(o.itemId);
  for (const s of SECTS) for (const e of [...s.treasury, ...s.library]) out.add(e.itemId);
  for (const o of OPPORTUNITIES) {
    for (const c of o.choices) {
      for (const out2 of [c.success, c.failure]) {
        if (!out2) continue;
        for (const i of out2.items ?? []) out.add(i.itemId);
        for (const l of out2.lootTable ?? []) out.add(l.itemId);
      }
    }
  }
  for (const m of monsters) for (const l of m.loot ?? []) out.add(l.itemId);
  for (const r of SECRET_REALMS) {
    for (const l of [...r.guardianLoot, ...r.inheritance, ...r.treasures, ...r.herbs]) out.add(l.itemId);
  }
  for (const b of WORLD_BOSSES) for (const l of [...b.silver, ...b.gold]) out.add(l.itemId);
  for (const d of DUNGEONS) {
    for (const l of d.chest.loot) out.add(l.itemId);
    for (const i of d.firstClear) out.add(i.itemId);
  }
  // Life Essence is drawn from your own years (Character page, systems/legacy.ts drawEssence).
  out.add(ESSENCE_ITEM);
  // Storm-Touched Bark grows in a field a Thunderwood Root charged (systems/namedRoots.ts).
  out.add(STORM_BARK);
  return out;
}

describe('content reachability', () => {
  it('every rank has a secret realm it can enter', () => {
    // The realms stopped at Nascent Soul and their seals turn the stronger away, so a player who
    // missed them could never enter one again.
    const missing = REALMS.filter((r) => !r.locked).map((r) => r.index).filter((rank) => !SECRET_REALMS.some((x) => x.minRealm <= rank && rank <= x.maxRealm));
    expect(missing, 'ranks with no secret realm').toEqual([]);
  });

  it('every secret realm is filled from monsters and items that exist', () => {
    for (const r of SECRET_REALMS) {
      for (const id of [...r.monsters, r.guardian]) expect(MONSTERS[id], `${r.name}: ${id}`).toBeTruthy();
      for (const t of [...r.herbs, ...r.treasures, ...r.guardianLoot, ...r.inheritance]) expect(ITEMS[t.itemId], `${r.name}: ${t.itemId}`).toBeTruthy();
    }
  });

  it('every cultivation manual is taught by a scroll something gives you', () => {
    const obtainable = obtainableItems();
    const taught = new Set(Object.values(ITEMS).filter((i) => i.teaches?.kind === 'manual' && obtainable.has(i.id)).map((i) => i.teaches!.id));
    const orphans = MANUAL_LIST.filter((m) => m.id !== 'basicBreathing' && !taught.has(m.id)).map((m) => m.id);
    expect(orphans, 'manuals with no obtainable scroll').toEqual([]);
  });

  it('earth grade is no longer a gap between profound and heaven', () => {
    expect(MANUAL_LIST.filter((m) => m.grade === 'earth').length).toBeGreaterThanOrEqual(5);
  });

  it('every item id referenced anywhere actually exists', () => {
    const missing = everyItemReference()
      .filter((r) => !ITEMS[r.id])
      .map((r) => `${r.id} (${r.where})`);
    expect(missing, 'referenced but undefined').toEqual([]);
  });

  it('no loot list names the same item twice (the drop table shows each once, by id)', () => {
    const lists: [string, { itemId: string }[]][] = [
      ...monsters.map((m) => [`monster ${m.id}`, m.loot ?? []] as [string, { itemId: string }[]]),
      ...Object.values(DUNGEONS).map((d) => [`dungeon chest ${d.id}`, d.chest.loot] as [string, { itemId: string }[]]),
    ];
    const doubled = lists.filter(([, loot]) => new Set(loot.map((l) => l.itemId)).size !== loot.length).map(([where]) => where);
    expect(doubled).toEqual([]);
  });

  it('every beast egg has a source, so Beast Taming is reachable', () => {
    const obtainable = obtainableItems();
    const unreachable = BEAST_SPECIES.map((s) => s.eggItem).filter((egg) => !obtainable.has(egg));
    expect(unreachable, 'eggs no drop table can give you').toEqual([]);
  });

  it('every technique a player can learn is taught by an obtainable item', () => {
    const obtainable = obtainableItems();
    const taught = new Set(
      Object.values(ITEMS)
        .filter((i) => i.teaches?.kind === 'technique' && obtainable.has(i.id))
        .map((i) => i.teaches!.id),
    );
    // An innate art is worked out by walking its path, so no scroll should teach it.
    const orphans = TECHNIQUE_LIST.filter(
      // A Six Paths art is worked out through the Dao of Samsara or a temple's sutra (data/sixPaths.ts).
      (t) => !taught.has(t.id) && !STARTER_TECHNIQUES.includes(t.id) && !t.innate && !t.sixPath,
    ).map((t) => t.id);
    expect(orphans, 'techniques no obtainable manual teaches').toEqual([]);
  });

  it('the Heavenly Ranking is a complete run of ranks with no gaps or ties', () => {
    const ranks = RANKED_TREASURES.map((t) => t.rank);
    expect(ranks).toEqual([...Array(ranks.length)].map((_, i) => i + 1));
  });

  it('every findable treasure is reachable at a realm the player can reach', () => {
    const tooHigh = FINDABLE_TREASURES.filter((t) => t.realmReq > REALMS.length - 1).map((t) => t.id);
    expect(tooHigh, 'treasures gated above the highest realm').toEqual([]);
    // And the climb has somewhere to go: on both Rankings the top ranks exist but are never dropped.
    expect(RANKED_TREASURES.filter((t) => !FINDABLE_TREASURES.includes(t)).length).toBeGreaterThan(0);
    expect(IMMORTAL_RANKED.filter((t) => !FINDABLE_TREASURES.includes(t)).length).toBeGreaterThan(0);
  });

  it('every treasure grants at least one modifier, so none is a trophy with no effect', () => {
    const inert = TREASURES.filter((t) => !t.modifiers.length).map((t) => t.id);
    expect(inert).toEqual([]);
  });

  it('every craftable recipe has inputs a player can obtain', () => {
    const obtainable = obtainableItems();
    const broken: string[] = [];
    for (const a of actions) {
      for (const i of a.inputs) {
        if (!obtainable.has(i.itemId)) broken.push(`${a.id} needs ${i.itemId}, which nothing produces`);
      }
    }
    expect(broken).toEqual([]);
  });
});

describe('the generated art lines up with the data', () => {
  it('every path, element, region and Gu resolves to a real file', async () => {
    // Renaming a path once broke every path icon and nothing failed, because a missing icon falls
    // back to its emoji: the game looked plain rather than broken. This is that test.
    const { artCoverage } = await import('../ui/art/gameArt');
    const { daosAwaitingArt: _awaiting, guAwaitingArt: _guAwaiting, regionsAwaitingArt: _regionsAwaiting, pathsAwaitingArt: _pathsAwaiting, ...held } = artCoverage();
    expect(held).toEqual({ paths: [], daos: [], elements: [], regions: [], gu: [] });
  // Reads every art file: about 1.5 s alone, and several times that when the whole suite runs at once.
  }, 20_000);

  it('every monster portrait is named for a monster that exists', async () => {
    // Portraits arrive a few at a time and are named by hand, so the likely failure is a file
    // called "moonshadowwolfking.png" that the game quietly never shows: a missing portrait falls
    // back to the emoji and looks merely unfinished rather than broken.
    const { monsterArtIds, MONSTER_ART_ALIASES } = await import('../ui/art/gameArt');
    const { MONSTERS } = await import('./combat');
    const aliasFiles = new Set(Object.values(MONSTER_ART_ALIASES));
    const orphans = monsterArtIds().filter((id) => !MONSTERS[id] && !aliasFiles.has(id));
    // And an alias must point from a real monster to a file that exists.
    for (const [id, file] of Object.entries(MONSTER_ART_ALIASES)) {
      expect(MONSTERS[id], `alias for ${id}, which is not a monster`).toBeDefined();
      expect(monsterArtIds(), `alias for ${id} names ${file}, which is not in art/monsters/`).toContain(file);
    }
    expect(orphans, 'portraits in art/monsters/ whose name matches no monster id').toEqual([]);
  });
});

describe('character portraits', () => {
  it('every portrait is named for someone in the game: a companion, or the player', async () => {
    // The same failure as the monsters: a misnamed file is a portrait nobody ever sees.
    const { portraitArtIds, playerPortraitId } = await import('../ui/art/gameArt');
    const { COMPANION_BY_ID } = await import('./companions');
    const players = new Set([playerPortraitId('male'), playerPortraitId('female')]);
    const orphans = portraitArtIds().filter((id) => !COMPANION_BY_ID[id] && !players.has(id));
    expect(orphans, 'portraits in art/portraits/ whose name matches nobody').toEqual([]);
  });
});

describe('sect emblems', () => {
  it('every emblem is named for a sect that exists', async () => {
    const { sectArtIds } = await import('../ui/art/gameArt');
    const { SECT_BY_ID } = await import('./sects');
    expect(sectArtIds().filter((id) => !SECT_BY_ID[id]), 'emblems in art/sects/ whose name matches no sect').toEqual([]);
  });
});

describe('the world map painting', () => {
  // The same guard as the meridian body: the map's dots are measured onto one painting. A new one
  // is not shipped until they are re-measured (scripts/build-art.mjs), and this says so.
  it('is the one its places were measured on, or the new one still needs measuring', async () => {
    const { existsSync, readFileSync } = await import('node:fs');
    const { createHash } = await import('node:crypto');
    const path = 'art/world/world-map.png';
    if (!existsSync(path)) return;
    const sha = createHash('sha256').update(readFileSync(path)).digest('hex');
    const measured = JSON.parse(readFileSync('src/data/worldMapChart.json', 'utf8')).sha256;
    expect(sha, 'art/world/world-map.png is a new map: re-measure src/data/worldMap.ts on it, then update src/data/worldMapChart.json').toBe(measured);
  });
});

describe('art held back for being wrong', () => {
  // scripts/held-art.json: a woman's portrait drawn as a man is kept but not shipped. Checked against
  // what `npm run art` actually wrote, so a hold that stops working fails here.
  it('never reaches the game while the held file is still the one there', async () => {
    const { existsSync, readFileSync } = await import('node:fs');
    const { createHash } = await import('node:crypto');
    const held = JSON.parse(readFileSync('scripts/held-art.json', 'utf8')).held as Record<string, { why: string; sha256: string }>;
    expect(Object.keys(held).length).toBeGreaterThan(0);
    for (const [path, { why, sha256 }] of Object.entries(held)) {
      expect(why, `${path} is held with no reason given`).toBeTruthy();
      const master = `art/${path}`;
      if (!existsSync(master) || createHash('sha256').update(readFileSync(master)).digest('hex') !== sha256) continue;
      const shipped = `src/assets/art/${path.replace(/\.png$/, '.webp')}`;
      expect(existsSync(shipped), `${master} is held (${why}) but was shipped as ${shipped}`).toBe(false);
    }
  });
});

describe('the technique lookup is complete', () => {
  it('every technique in the list is also in the lookup', () => {
    // The arts are pushed after the array is declared, so a lookup built too early silently omits
    // them and anything holding one crashes the moment it renders.
    const missing = TECHNIQUE_LIST.filter((t) => !TECHNIQUES[t.id]).map((t) => t.id);
    expect(missing, 'techniques the TECHNIQUES record does not contain').toEqual([]);
  });

  it('every technique belongs to a path that exists', () => {
    const orphan = TECHNIQUE_LIST.filter((t) => !PATHS[t.path]).map((t) => t.id);
    expect(orphan, 'techniques on a path that is not defined').toEqual([]);
  });
});

describe('dungeons', () => {
  const bossRealm = (d: (typeof DUNGEONS)[number]) => MONSTERS[d.monsters[d.monsters.length - 1]].realm;

  it('reach the end of the game, with no more than two realms between one and the next', () => {
    const realms = [...new Set(DUNGEONS.map(bossRealm))].sort((a, b) => a - b);
    expect(realms[realms.length - 1]).toBe(LAST_OPEN_REALM);
    for (let i = 1; i < realms.length; i++) expect(realms[i] - realms[i - 1], `gap after ${realms[i - 1]}`).toBeLessThanOrEqual(2);
  });

  it('each deeper dungeon costs more and pays more, and a full chest is worth more than the entry', () => {
    const sorted = [...DUNGEONS].sort((a, b) => bossRealm(a) - bossRealm(b) || a.entryStones - b.entryStones);
    for (let i = 1; i < sorted.length; i++) expect(sorted[i].entryStones, sorted[i].id).toBeGreaterThanOrEqual(sorted[i - 1].entryStones);
    for (const d of DUNGEONS) {
      expect(d.chest.stones[0], d.id).toBeGreaterThan(d.entryStones);
      expect(d.chest.stones[1], d.id).toBeGreaterThan(d.chest.stones[0]);
    }
  });

  it('a deep dungeon is fought in the land its monsters walk, and none is beneath its boss', () => {
    for (const d of DUNGEONS.filter((x) => bossRealm(x) > 4)) {
      const region = REGIONS.find((r) => d.monsters.every((id) => r.monsters.includes(id)));
      expect(region, `${d.id} mixes regions`).toBeDefined();
      for (const id of d.monsters.slice(0, -1)) expect(MONSTERS[id].realm, `${d.id}: ${id}`).toBeLessThanOrEqual(bossRealm(d));
    }
  });
});
