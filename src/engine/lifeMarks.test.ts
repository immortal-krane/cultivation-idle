import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { ITEMS } from '../data/items';
import { NAME_RANKS } from '../data/lifeMarks';
import { MASTERS } from '../data/lineage';
import { Game } from './game';
import { createInitialState } from './state';
import { killExperience } from './systems/combat';
import { addItem } from './systems/inventory';
import { endLife, rebirthState } from './systems/legacy';
import { deedScore, lifeRecord, markFightWon, markMaster, markStormStood, markTalismanEscape, nameBonusPct, nameRank, renameBlocker } from './systems/lifeMarks';

// A life worth remembering (roadmap stage 46, release 1): a record of each life, and a weapon that earns a name.

const weapon = Object.values(ITEMS).find((i) => i.equip?.slot === 'weapon' && i.equip.realmReq === 1 && i.equip.modifiers.some((m) => m.key === 'attackFlat'))!;
const monsters = Object.values(MONSTERS);
const common = monsters.find((m) => !m.boss && m.realm === 0)!;
const boss = monsters.find((m) => m.boss && m.realm === 1)!;
const bigBoss = monsters.find((m) => m.boss && m.realm === 3)!;

function armed(seed = 88): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({
    name: 'Bearer',
    root: { grade: 'human', elements: [{ element: 'metal', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = 2;
  addItem(g.state, weapon.id, 1);
  g.state.equipment.weapon = weapon.id;
  g.invalidate();
  return g;
}

function kills(g: Game, n: number, m = common) {
  for (let i = 0; i < n; i++) killExperience(g, m);
}

describe('a weapon that earns a name', () => {
  it('counts the deeds of the weapon in hand, and names it at the first rank', () => {
    const g = armed();
    kills(g, NAME_RANKS[0].deeds - 1);
    const d = g.state.weaponDeeds[weapon.id];
    expect(d.kills).toBe(NAME_RANKS[0].deeds - 1);
    expect(d.name).toBeNull();
    const atk = g.mods().attackFlat;
    kills(g, 1);
    expect(d.name).toBeTruthy();
    expect(nameBonusPct(g.state, weapon.id)).toBe(NAME_RANKS[0].pct);
    expect(g.mods().attackFlat).toBeGreaterThan(atk);
    expect(g.state.log.some((l) => l.text.includes('has earned a name'))).toBe(true);
  });

  it('counts a boss for more, and remembers the strongest it ended', () => {
    const g = armed();
    killExperience(g, boss);
    killExperience(g, bigBoss);
    killExperience(g, boss);
    const d = g.state.weaponDeeds[weapon.id];
    expect(d.bosses).toBe(3);
    expect(deedScore(d)).toBe(3 + 3 * 25);
    expect(d.felled).toBe(bigBoss.id);
  });

  it('a tribulation stood counts for the weapon in hand', () => {
    const g = armed();
    markStormStood(g, 'Core Formation', 0.9);
    expect(g.state.weaponDeeds[weapon.id].storms).toBe(1);
    expect(deedScore(g.state.weaponDeeds[weapon.id])).toBe(100);
  });

  it('nothing counts with no weapon in hand', () => {
    const g = armed();
    g.state.equipment.weapon = null;
    kills(g, 5);
    expect(g.state.weaponDeeds).toEqual({});
  });

  it('chooses the same name for the same weapon in the same life, never by the dice', () => {
    const a = armed(1);
    const b = armed(2);
    kills(a, NAME_RANKS[0].deeds);
    kills(b, NAME_RANKS[0].deeds);
    expect(a.state.weaponDeeds[weapon.id].name).toBe(b.state.weaponDeeds[weapon.id].name);
  });

  it('a name only grows as far as the last rank, and its bonus stays small', () => {
    const g = armed();
    const d = (g.state.weaponDeeds[weapon.id] = { kills: 10_000_000, bosses: 0, storms: 0, felled: null, name: 'Old Bane', namedAge: 20 });
    expect(nameRank(d)).toBe(NAME_RANKS.length - 1);
    expect(nameBonusPct(g.state, weapon.id)).toBeLessThanOrEqual(6);
  });

  it('can be renamed once it has a name, within the limit', () => {
    const g = armed();
    expect(renameBlocker(g.state, weapon.id, 'Mine')).toMatch(/earned a name/);
    kills(g, NAME_RANKS[0].deeds);
    expect(renameBlocker(g.state, weapon.id, '   ')).toMatch(/one letter/);
    expect(renameBlocker(g.state, weapon.id, 'x'.repeat(31))).toMatch(/at most/);
    expect(g.renameWeapon(weapon.id, '  Little   Sister ')).toBe(true);
    expect(g.state.weaponDeeds[weapon.id].name).toBe('Little Sister');
  });
});

describe('a record of each life', () => {
  it('keeps the strongest foe brought down', () => {
    const g = armed();
    killExperience(g, bigBoss);
    killExperience(g, common);
    expect(g.state.lifeMarks.greatestFoe).toBe(bigBoss.id);
  });

  it('keeps the narrowest escape, and only a narrow one', () => {
    const g = armed();
    markFightWon(g.state, common, 0.6);
    expect(g.state.lifeMarks.narrowest).toBeNull();
    markFightWon(g.state, common, 0.2);
    markFightWon(g.state, boss, 0.05);
    markFightWon(g.state, common, 0.1);
    expect(g.state.lifeMarks.narrowest).toMatchObject({ kind: 'fight', what: boss.id, hpPct: 0.05 });
    markTalismanEscape(g.state, bigBoss);
    expect(g.state.lifeMarks.narrowest).toMatchObject({ kind: 'talisman', what: bigBoss.id, hpPct: 0 });
  });

  it('keeps the first master, not the last', () => {
    const g = armed();
    markMaster(g.state, MASTERS[0].id);
    markMaster(g.state, MASTERS[1].id);
    expect(g.state.lifeMarks.firstMaster).toBe(MASTERS[0].id);
  });

  it('goes with the life when it ends, and the next life starts its own', () => {
    const g = armed();
    markMaster(g.state, MASTERS[0].id);
    killExperience(g, bigBoss);
    kills(g, NAME_RANKS[0].deeds);
    const rival = Object.keys(g.state.rivals)[0];
    g.state.rivals[rival].wins = 3;
    g.state.rivals[rival].losses = 2;
    const life = endLife(g, 'oldAge');
    expect(life.marks).toMatchObject({
      firstMaster: MASTERS[0].id,
      greatestFoe: bigBoss.id,
      rival: { id: rival, wins: 3, losses: 2 },
      weapon: { itemId: weapon.id, felled: bigBoss.id },
    });
    expect(life.marks!.weapon!.name).toBeTruthy();
    const next = rebirthState(g.state)!;
    expect(next.legacy.pastLives.at(-1)!.marks).toEqual(life.marks);
    expect(next.lifeMarks).toEqual({ firstMaster: null, greatestFoe: null, narrowest: null });
    expect(next.weaponDeeds).toEqual({});
  });

  it('a life with nothing to remember keeps empty lines, not made-up ones', () => {
    const g = armed();
    expect(lifeRecord(g.state)).toEqual({ firstMaster: null, greatestFoe: null, narrowest: null, rival: null, weapon: null });
  });
});
