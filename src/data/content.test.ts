import { describe, expect, it } from 'vitest';
import { BEAST_SPECIES } from './beasts';
import { MONSTERS, PATHS, STARTER_TECHNIQUES, TECHNIQUES, TECHNIQUE_LIST } from './combat';
import { DUNGEONS } from './dungeons';
import { ITEMS } from './items';
import { OPPORTUNITIES } from './opportunities';
import { HALLS } from './ownSect';
import { SECRET_REALMS } from './secretRealms';
import { SECTS } from './sects';
import { SKILL_ACTIONS } from './skills';
import { FINDABLE_TREASURES, NASCENT_RECIPES, RANKED_TREASURES, TREASURES } from './treasures';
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
    for (const l of r.guardianLoot) out.add(l.itemId);
    for (const l of r.inheritance) out.add(l.itemId);
  }
  for (const b of WORLD_BOSSES) for (const l of [...b.silver, ...b.gold]) out.add(l.itemId);
  for (const d of DUNGEONS) {
    for (const l of d.chest.loot) out.add(l.itemId);
    for (const i of d.firstClear) out.add(i.itemId);
  }
  return out;
}

describe('content reachability', () => {
  it('every item id referenced anywhere actually exists', () => {
    const missing = everyItemReference()
      .filter((r) => !ITEMS[r.id])
      .map((r) => `${r.id} (${r.where})`);
    expect(missing, 'referenced but undefined').toEqual([]);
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
      (t) => !taught.has(t.id) && !STARTER_TECHNIQUES.includes(t.id) && !t.innate,
    ).map((t) => t.id);
    expect(orphans, 'techniques no obtainable manual teaches').toEqual([]);
  });

  it('the Heavenly Ranking is a complete run of ranks with no gaps or ties', () => {
    const ranks = RANKED_TREASURES.map((t) => t.rank);
    expect(ranks).toEqual([...Array(ranks.length)].map((_, i) => i + 1));
  });

  it('every findable treasure is reachable at a realm the player can reach', () => {
    const tooHigh = FINDABLE_TREASURES.filter((t) => t.realmReq > 5).map((t) => t.id);
    expect(tooHigh, 'treasures gated above the highest realm').toEqual([]);
    // And the climb has somewhere to go: the top ranks exist but are never dropped.
    expect(RANKED_TREASURES.length - FINDABLE_TREASURES.length).toBeGreaterThan(0);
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
    expect(artCoverage()).toEqual({ paths: [], daos: [], elements: [], regions: [], gu: [] });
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
