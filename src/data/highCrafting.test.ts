import { describe, expect, it } from 'vitest';
import { MONSTERS, REGIONS } from './combat';
import { HIGH_TIERS, highRecipes } from './highCrafting';
import { ITEMS, ITEM_LIST } from './items';
import { LAST_OPEN_REALM, REALMS } from './realms';
import { SKILL_ACTIONS } from './skills';
// A land's terror drops its lord's own parts (data/terrors.ts): it is that creature, older.
import { isTerror } from './terrors';
import { REGION_POS } from './worldMap';
import type { WeaponType } from './types';

// Equipment and recipes for every rank above Core Formation.
//
// The rule underneath all of this is that a flat modifier cannot follow an exponential curve. The
// best weapon in the game was worth +152% to the cultivator it was made for and +0.0000075% to a
// Dao Ancestor. These tests hold the RATIO rather than the number, so the gear stays worth what it
// is supposed to be worth however far the ladder is extended later.
//
// The other rule is continuity: realms 4 to 8 spent five ranks in a realm-3 sword because the old
// top tier stopped there and the immortal tiers started at 9. A gap is as much a bug as a number.

const immortal = highRecipes();
const WEAPON_TYPES: WeaponType[] = ['jian', 'dao', 'qiang', 'gun', 'bian', 'shan', 'fist'];

describe('what the immortal materials are for', () => {
  it('gives every orphaned drop something to become', () => {
    // This is the whole reason the file exists. A drop nothing consumes tells the player their
    // kill did not matter.
    const consumed = new Set(immortal.flatMap((a) => a.inputs.map((i) => i.itemId)));
    for (const id of ['void_iron', 'dao_fragment', 'immortal_jade', 'beast_core_5', 'beast_core_6', 'beast_core_7', 'beast_core_8']) {
      expect(consumed.has(id), `${ITEMS[id].name} is still consumed by nothing`).toBe(true);
    }
  });

  it('and every one of those drops is something a monster actually drops', () => {
    const dropped = new Set(Object.values(MONSTERS).flatMap((m) => m.loot.map((l) => l.itemId)));
    for (const tier of HIGH_TIERS) {
      expect(dropped.has(tier.rare), `${tier.epithet} is built from ${tier.rare}, which nothing drops`).toBe(true);
      expect(dropped.has(tier.core), `${tier.epithet} is built from ${tier.core}, which nothing drops`).toBe(true);
    }
  });

  it('asks only for materials that exist, and makes only items that exist', () => {
    for (const a of immortal) {
      for (const i of a.inputs) expect(ITEMS[i.itemId], `${a.name} needs "${i.itemId}"`).toBeTruthy();
      for (const o of a.outputs) expect(ITEMS[o.itemId], `${a.name} makes "${o.itemId}"`).toBeTruthy();
    }
  });

  it('collides with nothing already in the game', () => {
    const ids = ITEM_LIST.map((i) => i.id);
    expect(new Set(ids).size, 'duplicate item ids').toBe(ids.length);
    const names = ITEM_LIST.filter((i) => !i.baseId).map((i) => i.name);
    const dupes = [...new Set(names.filter((n, i) => names.indexOf(n) !== i))];
    expect(dupes, 'duplicate item names').toEqual([]);
    const actionIds = Object.keys(SKILL_ACTIONS);
    expect(actionIds.length, 'a recipe id was overwritten').toBe(new Set(actionIds).size);
  });
});

describe('gear that keeps up with the curve', () => {
  it('is worth the same to its own rank as the old best gear was to its own', () => {
    // Sky-Severing Saber was 1.52x a Core Formation cultivator's attack. Anything far off that is
    // either a toy or a trivialisation.
    for (const tier of HIGH_TIERS) {
      const p = REALMS[tier.realm].stats;
      const atk = ITEMS[`hg_${tier.realm}_jian`].equip!.modifiers.find((m) => m.key === 'attackFlat')!.value;
      const ratio = atk / p.attack;
      expect(ratio, `${tier.epithet} weapon is ${ratio.toFixed(2)}x its rank's attack`).toBeGreaterThan(1.2);
      expect(ratio, `${tier.epithet} weapon is ${ratio.toFixed(2)}x its rank's attack`).toBeLessThan(2);

      const robe = ITEMS[`hg_${tier.realm}_robe`].equip!.modifiers;
      const hp = robe.find((m) => m.key === 'maxHpFlat')!.value / p.hp;
      expect(hp, `${tier.epithet} robe is ${hp.toFixed(2)}x its rank's vitality`).toBeGreaterThan(0.4);
      expect(hp, `${tier.epithet} robe is ${hp.toFixed(2)}x its rank's vitality`).toBeLessThan(1);
    }
  });

  it('leaves no weapon path holding a mortal blade', () => {
    // Innate techniques need the matching weapon type in hand. A path with no immortal weapon is a
    // path that fights the last nine ranks with a realm-3 sword.
    for (const tier of HIGH_TIERS) {
      for (const type of WEAPON_TYPES) {
        const item = ITEMS[`hg_${tier.realm}_${type}`];
        expect(item, `${tier.epithet} has no ${type} weapon`).toBeTruthy();
        expect(item.equip!.weaponType).toBe(type);
        expect(item.equip!.realmReq).toBe(tier.realm);
      }
    }
  });

  it('leaves no long stretch of the ladder wearing the same thing', () => {
    // Realms 4 to 8 used to equip a realm-3 sword: five ranks of cultivation during which nothing
    // in your hands changed. A rank should never wait more than two ranks for its next tier.
    const tiers = [...new Set(ITEM_LIST.filter((i) => i.equip && !i.baseId).map((i) => i.equip!.realmReq))].sort((a, b) => a - b);
    expect(tiers[0], 'nothing to wear at the very bottom').toBe(0);
    for (let i = 1; i < tiers.length; i++) {
      const gap = tiers[i] - tiers[i - 1];
      expect(gap, `${REALMS[tiers[i - 1]].name} waits ${gap} ranks for the next gear tier`).toBeLessThanOrEqual(2);
    }
    // And the line reaches the top of the ladder rather than stopping partway.
    expect(tiers[tiers.length - 1]).toBeGreaterThanOrEqual(LAST_OPEN_REALM - 1);
  });

  it('gives the mortal ranks above Core Formation their own materials to be made of', () => {
    // Four ranks all dropping the same Fourth-Tier Beast Core is a loot curve that stopped
    // climbing while everything else kept going.
    for (let realm = 5; realm <= 8; realm++) {
      const drops = new Set(
        Object.values(MONSTERS).filter((m) => m.realm === realm).flatMap((m) => m.loot.map((l) => l.itemId)),
      );
      expect(drops.size, `${REALMS[realm].name} drops only ${[...drops].join(', ')}`).toBeGreaterThan(1);
    }
  });

  it('climbs: every tier beats the one below it in the thing it is for', () => {
    for (let i = 1; i < HIGH_TIERS.length; i++) {
      const atk = (t: (typeof HIGH_TIERS)[number]) =>
        ITEMS[`hg_${t.realm}_jian`].equip!.modifiers.find((m) => m.key === 'attackFlat')!.value;
      expect(atk(HIGH_TIERS[i])).toBeGreaterThan(atk(HIGH_TIERS[i - 1]));
    }
  });

  it('charms scale by percentage, because a flat number there would rot the same way', () => {
    for (const tier of HIGH_TIERS) {
      for (const m of ITEMS[`hg_${tier.realm}_charm`].equip!.modifiers) {
        expect(/Flat$/.test(m.key) && m.key !== 'luckFlat', `${tier.epithet} charm grants ${m.key}, which cannot keep up`).toBe(false);
      }
    }
  });
});

describe('the pills', () => {
  it('add a fraction to the roll, not a percentage', () => {
    // breakthroughBonus is a fraction added to a probability. The existing pills sit between 0.08
    // and 0.3; a value of 12 would make every remaining breakthrough a formality for ever.
    for (const tier of HIGH_TIERS) {
      const pill = ITEMS[`hg_${tier.realm}_pill`].pill!;
      expect(pill.breakthroughBonus, `${tier.epithet} pill grants ${pill.breakthroughBonus}`).toBeGreaterThan(0);
      // The best pill already in the game grants 0.3. Anything meaningfully past that is not a
      // help with a breakthrough, it is a replacement for one.
      expect(pill.breakthroughBonus, `${tier.epithet} pill grants ${pill.breakthroughBonus}`).toBeLessThanOrEqual(0.32);
      expect(pill.toxicity, 'a free breakthrough with no cost').toBeGreaterThan(0);
    }
  });

  it('are taken at the attempt rather than swallowed whenever', () => {
    for (const tier of HIGH_TIERS) {
      const pill = ITEMS[`hg_${tier.realm}_pill`].pill!;
      expect(pill.heal ?? 0, 'a breakthrough pill that is also a health potion').toBe(0);
      expect(pill.buff, 'a breakthrough pill that is also a buff').toBeUndefined();
    }
  });
});

describe('the recipes are reachable', () => {
  it('ask for more skill as the realm rises, so a higher level is always the better weapon', () => {
    const blades = Object.values(SKILL_ACTIONS)
      .filter((r) => r.skill === 'forging' && /Sword$/.test(r.name) && r.realmReq !== undefined)
      .sort((a, b) => a.realmReq! - b.realmReq!);
    expect(blades.length).toBeGreaterThan(10);
    for (let i = 1; i < blades.length; i++) expect(blades[i].level, blades[i].name).toBeGreaterThanOrEqual(blades[i - 1].level);
  });

  it('never ask for a skill level the realm cannot hold', () => {
    // skillCap is set per realm. A recipe above the cap of its own realm requirement is a recipe
    // nobody can ever run.
    for (const a of immortal) {
      const cap = REALMS[a.realmReq ?? 0].skillCap;
      expect(a.level, `${a.name} needs level ${a.level} but ${REALMS[a.realmReq ?? 0].name} caps at ${cap}`).toBeLessThanOrEqual(cap);
    }
  });

  it('gate on the rank the gear is for, so nobody forges what they cannot lift', () => {
    for (const a of immortal) {
      for (const o of a.outputs) {
        const equip = ITEMS[o.itemId].equip;
        if (equip) expect(a.realmReq, `${a.name} can be forged before it can be worn`).toBe(equip.realmReq);
      }
    }
  });

  it('are registered where the skill pages will find them', () => {
    for (const a of immortal) expect(SKILL_ACTIONS[a.id], `${a.name} is not in SKILL_ACTIONS`).toBeTruthy();
    expect(immortal.filter((a) => a.skill === 'forging').length).toBeGreaterThan(0);
    expect(immortal.filter((a) => a.skill === 'alchemy').length).toBeGreaterThan(0);
  });
});

describe('what each high monster leaves behind', () => {
  // Every monster above Core Formation used to drop the same few things, so which one you hunted
  // made no difference. Each now leaves a piece of itself, and its band's forging asks for it.
  const high = Object.values(MONSTERS).filter((m) => m.realm >= 4 && m.loot.some((l) => l.itemId.startsWith('part_')));
  // The painted mortal lands' own creatures drop the mortal world's goods instead, the Fallen
  // Battlefield's general as much as the Cloudpiercer stair's keeper: parts are the high chain's.
  const mortal = new Set(REGIONS.filter((r) => REGION_POS[r.id]).flatMap((r) => r.monsters));
  // And the world below's creatures leave Nether Essence instead (data/worldBelow.ts).
  const belowIds = new Set(REGIONS.filter((r) => r.below).flatMap((r) => r.monsters));
  const highIds = Object.values(MONSTERS).filter((m) => m.loot.some((l) => ['beast_core_4', 'beast_core_5', 'beast_core_6', 'beast_core_7', 'beast_core_8'].includes(l.itemId)) && !mortal.has(m.id) && !belowIds.has(m.id) && !isTerror(m.id));

  it('every one of them drops a part of its own, and no two share one', () => {
    for (const m of highIds) expect(m.loot.some((l) => l.itemId === `part_${m.id}`), `${m.name} drops nothing of its own`).toBe(true);
    const parts = high.map((m) => `part_${m.id}`);
    expect(new Set(parts).size).toBe(parts.length);
    expect(parts.length).toBeGreaterThanOrEqual(112);
  });

  it('every part is a real item, and some forging or alchemy wants it', () => {
    const consumed = new Set(immortal.flatMap((a) => a.inputs.map((i) => i.itemId)));
    for (const m of high) {
      const id = `part_${m.id}`;
      expect(ITEMS[id], `${id} is not an item`).toBeTruthy();
      expect(consumed.has(id), `${ITEMS[id].name} is wanted by nothing`).toBe(true);
    }
  });

  it('a recipe asks only for parts of monsters at or below the rank it is for', () => {
    const rankOf = Object.fromEntries(high.map((m) => [`part_${m.id}`, m.realm]));
    for (const a of immortal) {
      for (const i of a.inputs) {
        if (rankOf[i.itemId] === undefined) continue;
        // A region spans two ranks and its boss stands at the top, so a part can come from one
        // rank above the tier's first. Never more, or the gear would wait on a place you cannot reach.
        expect(rankOf[i.itemId], `${a.name} wants ${ITEMS[i.itemId].name}`).toBeLessThanOrEqual((a.realmReq ?? 0) + 1);
      }
    }
  });
});
