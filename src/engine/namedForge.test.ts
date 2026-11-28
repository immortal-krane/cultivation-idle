import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { GEAR_TRAITS, TRAIT_MATERIAL_QTY } from '../data/gearAffixes';
import { ITEMS } from '../data/items';
import { NAME_RANKS } from '../data/lifeMarks';
import { OPPORTUNITY_BY_ID } from '../data/opportunities';
import { newSimGame } from './balance/sim';
import { Game } from './game';
import type { WeaponDeeds } from './state';
import { killExperience } from './systems/combat';
import { mergePreview } from './systems/gearForge';
import { endLife, rebirthState } from './systems/legacy';
import { echoesOfLife, echoWaiting, heirloomItem } from './systems/lifeEchoes';
import { deedsGoWith, lifeRecord, nameBonusPct, weaponLabel } from './systems/lifeMarks';
import { gearModifiers } from './systems/natal';
import { resolveOpportunity } from './systems/opportunities';

// A weapon that has earned a name is still that weapon after the forge (audit AD-0079, 2026-11-26).
// Its deeds were kept under the piece's exact id, and forging or merging gives the piece a new one,
// so "Winter Oath" came off the anvil a nameless Keen III Cold Iron Sword with nothing to its name.

const SWORD = 'wooden_sword';
const STORM = GEAR_TRAITS.find((t) => t.id === 'storm')!;
/** A trait always lands the same piece, so the forged id is known before the hammer falls. */
const STORMED = `${SWORD}@t-storm`;
const common = Object.values(MONSTERS).find((m) => !m.boss && m.realm === 0)!;

/** 6,000 kills, 4 bosses and a tribulation: 6,200 deeds, the second rank of a name. */
const oath = (): WeaponDeeds => ({ kills: 6000, bosses: 4, storms: 1, felled: null, name: 'Winter Oath', namedAge: 30 });

function game(seed = 7) {
  const g = newSimGame(seed);
  const s = g.state;
  s.spiritStones = 1e12;
  // Nothing worn, so the ring holds every copy a test counts.
  for (const slot of Object.keys(s.equipment) as (keyof typeof s.equipment)[]) s.equipment[slot] = null;
  s.bank[STORM.itemId] = TRAIT_MATERIAL_QTY * 4;
  s.bank.iron_ore = 40;
  return g;
}

/** The named sword, alone in the ring. */
function named(seed = 7) {
  const g = game(seed);
  g.state.bank[SWORD] = 1;
  g.state.weaponDeeds[SWORD] = oath();
  return g;
}

const storm = (g: ReturnType<typeof game>, itemId = SWORD) => g.forgeAffix(itemId, 'trait', 'storm', STORM.itemId);

/** Take a piece from the ring into the hand, as the game does. */
function wield(g: ReturnType<typeof game>, itemId: string) {
  g.equip(itemId);
  expect(g.state.equipment.weapon).toBe(itemId);
}

describe('a named weapon at the forge', () => {
  it('forged, it keeps its deeds, its name and its bonus', () => {
    const g = named();
    const s = g.state;
    const bonus = nameBonusPct(s, SWORD);
    expect(bonus).toBe(NAME_RANKS[1].pct);
    const out = storm(g)!;
    expect(out).toBe(STORMED);
    expect(s.weaponDeeds[out]).toEqual(oath());
    expect(nameBonusPct(s, out)).toBe(bonus);
    expect(weaponLabel(s, out)).toBe(`Winter Oath (${ITEMS[out].name})`);
    // The bonus reaches the piece's own numbers, as it did before.
    const own = ITEMS[out].equip!.modifiers[0];
    const plain = gearModifiers({ ...s, weaponDeeds: {} }, 'weapon', out)[0].value;
    expect(gearModifiers(s, 'weapon', out)[0].value).toBeCloseTo(plain * (1 + bonus / 100), 6);
    expect(plain).toBeCloseTo(own.value, 6);
    // And the plain sword, of which you now hold none, keeps nothing.
    expect(s.weaponDeeds[SWORD]).toBeUndefined();
  });

  it('a stat forged from a material carries them too, whatever band it lands', () => {
    const g = named();
    const out = g.forgeAffix(SWORD, 'family', 'edge', 'iron_ore')!;
    expect(out).not.toBe(SWORD);
    expect(g.state.weaponDeeds[out]).toEqual(oath());
    expect(g.state.weaponDeeds[SWORD]).toBeUndefined();
  });

  it('goes on counting from where it was', () => {
    const g = named();
    const out = storm(g)!;
    wield(g, out);
    killExperience(g, common);
    expect(g.state.weaponDeeds[out]).toMatchObject({ kills: 6001, bosses: 4, storms: 1, name: 'Winter Oath' });
    expect(Object.keys(g.state.weaponDeeds)).toEqual([out]);
  });

  it('deeds short of a name are carried too, and the forged piece earns the name', () => {
    const g = game();
    const s = g.state;
    s.bank[SWORD] = 1;
    s.weaponDeeds[SWORD] = { kills: NAME_RANKS[0].deeds - 1, bosses: 0, storms: 0, felled: null, name: null, namedAge: -1 };
    const out = storm(g)!;
    expect(s.weaponDeeds[out].kills).toBe(NAME_RANKS[0].deeds - 1);
    wield(g, out);
    killExperience(g, common);
    expect(s.weaponDeeds[out].name).toBeTruthy();
    expect(nameBonusPct(s, out)).toBe(NAME_RANKS[0].pct);
  });

  it('forged again, it carries them again', () => {
    const g = named();
    const first = g.forgeAffix(SWORD, 'family', 'edge', 'iron_ore')!;
    const second = storm(g, first)!;
    expect(second).toBe(STORMED);
    expect(g.state.weaponDeeds[second]).toEqual(oath());
    expect(Object.keys(g.state.weaponDeeds)).toEqual([second]);
  });

  it('forged into the piece it already is, it loses nothing', () => {
    const g = game();
    const s = g.state;
    s.bank[STORMED] = 1;
    s.weaponDeeds[STORMED] = oath();
    expect(storm(g, STORMED)).toBe(STORMED);
    expect(s.weaponDeeds[STORMED]).toEqual(oath());
  });
});

describe('a spare of a named weapon', () => {
  it('forged while the named one is worn, leaves the name with the one in your hand', () => {
    const g = named();
    const s = g.state;
    wield(g, SWORD);
    s.bank[SWORD] = 1;
    const out = storm(g)!;
    expect(s.equipment.weapon).toBe(SWORD);
    expect(s.weaponDeeds[SWORD]).toEqual(oath());
    expect(s.weaponDeeds[out]).toBeUndefined();
    expect(nameBonusPct(s, SWORD)).toBe(NAME_RANKS[1].pct);
    expect(nameBonusPct(s, out)).toBe(0);
  });

  it('with two in the ring, the name stays with the one you keep, and goes with the last', () => {
    const g = named();
    const s = g.state;
    s.bank[SWORD] = 2;
    const out = storm(g)!;
    expect(s.bank[SWORD]).toBe(1);
    expect(s.weaponDeeds[SWORD]).toEqual(oath());
    expect(s.weaponDeeds[out]).toBeUndefined();
    storm(g);
    expect(s.bank[SWORD]).toBeUndefined();
    expect(s.weaponDeeds[out]).toEqual(oath());
    expect(s.weaponDeeds[SWORD]).toBeUndefined();
  });

  it('of a named natal weapon: the bond and the name both stay with the one kept', () => {
    const g = named();
    const s = g.state;
    s.bank[SWORD] = 2;
    s.natal = { itemId: SWORD, realm: 0 };
    const out = storm(g)!;
    expect(s.natal.itemId).toBe(SWORD);
    expect(s.bank[SWORD]).toBe(1);
    expect(s.weaponDeeds[SWORD]).toEqual(oath());
    expect(s.weaponDeeds[out]).toBeUndefined();
    // The last copy is the bond's, and the forge still refuses it.
    expect(storm(g)).toBeNull();
  });
});

describe('when what it becomes has deeds of its own', () => {
  it('greater ones are kept, and the lesser name does not linger on a piece you no longer hold', () => {
    const g = named();
    const s = g.state;
    const bane: WeaponDeeds = { kills: 50_000, bosses: 0, storms: 0, felled: null, name: 'Old Bane', namedAge: 12 };
    s.weaponDeeds[STORMED] = { ...bane };
    const out = storm(g)!;
    expect(s.weaponDeeds[out]).toEqual(bane);
    expect(s.weaponDeeds[SWORD]).toBeUndefined();
  });

  it('lesser ones give way to the deeds that came with it', () => {
    const g = named();
    const s = g.state;
    s.weaponDeeds[STORMED] = { kills: 10, bosses: 0, storms: 0, felled: null, name: null, namedAge: -1 };
    const out = storm(g)!;
    expect(s.weaponDeeds[out]).toEqual(oath());
    expect(s.weaponDeeds[SWORD]).toBeUndefined();
  });
});

describe('a named weapon merged', () => {
  it('a merge that holds carries its deeds and name; one that fails leaves them as they were', () => {
    let held = 0;
    let lost = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const g = named(seed);
      const s = g.state;
      s.bank[SWORD] = 2;
      const p = mergePreview(s, SWORD)!;
      s.bank[p.catalyst] = p.catalystQty;
      expect(mergePreview(s, SWORD)!.blocked).toBeNull();
      const r = g.mergeWeapons(SWORD);
      expect(r).not.toBeNull();
      if (r) {
        held++;
        expect(s.weaponDeeds[p.output]).toEqual(oath());
        expect(s.weaponDeeds[SWORD]).toBeUndefined();
        expect(nameBonusPct(s, p.output)).toBe(NAME_RANKS[1].pct);
        expect(weaponLabel(s, p.output)).toBe(`Winter Oath (${ITEMS[p.output].name})`);
      } else {
        lost++;
        // Nothing was made, so nothing is moved: the record of the lost sword is not thrown away.
        expect(s.weaponDeeds[SWORD]).toEqual(oath());
        expect(s.weaponDeeds[p.output]).toBeUndefined();
      }
    }
    expect(held).toBeGreaterThan(0);
    expect(lost).toBeGreaterThan(0);
  });

  it('two spares merged while the named one is worn leave the name in your hand', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const g = named(seed);
      const s = g.state;
      wield(g, SWORD);
      s.bank[SWORD] = 2;
      const p = mergePreview(s, SWORD)!;
      s.bank[p.catalyst] = p.catalystQty;
      expect(g.mergeWeapons(SWORD)).not.toBeNull();
      expect(s.weaponDeeds[SWORD]).toEqual(oath());
      expect(s.weaponDeeds[p.output]).toBeUndefined();
    }
  });
});

describe('what the life leaves behind', () => {
  it('one heirloom, for the piece that carries the name now', () => {
    const g = named();
    const out = storm(g)!;
    const heirlooms = echoesOfLife(g.state, { life: 1, name: 'x' }).filter((e) => e.kind === 'heirloom');
    expect(heirlooms.map((e) => [e.weapon!.itemId, e.weapon!.deeds.name])).toEqual([[out, 'Winter Oath']]);
  });

  it('the life is remembered by the forged piece, under its name', () => {
    const g = named();
    const out = storm(g)!;
    expect(lifeRecord(g.state).weapon).toMatchObject({ itemId: out, name: 'Winter Oath', deeds: 6200 });
  });

  /** End the life that forged the named sword, and stand in the next one at this realm. */
  function nextLife(realm: number) {
    const g = named();
    const out = storm(g)!;
    endLife(g, 'oldAge');
    const next = new Game(rebirthState(g.state)!, 'test');
    next.state.player.realm = realm;
    const echo = echoWaiting(next.state, 'heirloom')!;
    expect(echo.weapon).toMatchObject({ itemId: out, deeds: { name: 'Winter Oath', kills: 6000 } });
    expect(next.state.legacy.echoes.filter((e) => e.kind === 'heirloom')).toHaveLength(1);
    const def = Object.values(OPPORTUNITY_BY_ID).find((o) => o.echo === 'heirloom')!;
    next.state.opportunities.inbox = [{ uid: 999, id: def.id, foundAt: 0, realm, echo: echo.uid, fill: {} }];
    return { next, out, take: () => resolveOpportunity(next, 999, 'take')! };
  }

  it('a later life finds it forged as it was, when nothing better of its kind fits that life', () => {
    const { next, out, take } = nextLife(0);
    expect(heirloomItem(next.state, out)).toBe(out);
    take();
    expect(next.state.bank[out]).toBe(1);
    expect(next.state.weaponDeeds[out]).toMatchObject({ name: 'Winter Oath', kills: 6000, bosses: 4, storms: 1 });
    expect(nameBonusPct(next.state, out)).toBe(NAME_RANKS[1].pct);
  });

  it('and made over for a higher realm, it is a real weapon of its kind with the name', () => {
    const { next, out, take } = nextLife(5);
    const itemId = heirloomItem(next.state, out);
    expect(ITEMS[itemId].equip!.weaponType).toBe(ITEMS[SWORD].equip!.weaponType);
    expect(ITEMS[itemId].equip!.realmReq).toBeGreaterThan(ITEMS[SWORD].equip!.realmReq);
    take();
    expect(next.state.bank[itemId]).toBe(1);
    expect(next.state.weaponDeeds[itemId]).toMatchObject({ name: 'Winter Oath', kills: 6000 });
    expect(Object.keys(next.state.weaponDeeds)).toEqual([itemId]);
  });
});

describe('what the forge page is told before the hammer falls', () => {
  it('the name goes with the last of a piece, and stays with one you keep', () => {
    const g = named();
    const s = g.state;
    // One in the ring: a forging takes it, and the name with it. A merge needs two.
    expect(deedsGoWith(s, SWORD, 1)).toBe(true);
    // Two in the ring: a forging leaves one, so the name stays; a merge takes both.
    s.bank[SWORD] = 2;
    expect(deedsGoWith(s, SWORD, 1)).toBe(false);
    expect(deedsGoWith(s, SWORD, 2)).toBe(true);
    // The named one in your hand: nothing taken from the ring moves it.
    wield(g, SWORD);
    s.bank[SWORD] = 2;
    expect(deedsGoWith(s, SWORD, 1)).toBe(false);
    expect(deedsGoWith(s, SWORD, 2)).toBe(false);
    // A piece with no deeds has none to go.
    expect(deedsGoWith(s, STORMED, 1)).toBe(false);
  });
});
