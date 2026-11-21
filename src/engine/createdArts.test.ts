import { describe, expect, it } from 'vitest';
import { MONSTERS, REGIONS, TECHNIQUES } from '../data/combat';
import { CREATED_ART_REALM, createdArtId } from '../data/createdArts';
import { MAX_DAO_LEVEL, UNIQUE_DAOS } from '../data/daos';
import { ITEMS } from '../data/items';
import { newSimGame } from './balance/sim';
import { playerStats } from './stats';
import { deserialize, serialize } from './save';
import { createArtBlocker, previewArt } from './systems/createdArts';

// Daos made into arts of your own, and Lightning with the Spear (players, 2026-11-21).

function ancestor() {
  const g = newSimGame(5, undefined, undefined, 'qiang');
  const s = g.state;
  s.player.realm = CREATED_ART_REALM;
  s.player.activePath = 'qiang';
  for (const d of ['lightning', 'spear', 'fire', 'wind'] as const) s.daos[d].level = MAX_DAO_LEVEL;
  s.bank.dao_fragment = 50;
  return g;
}

describe('Lightning and the Spear', () => {
  it('fuse into a Dao of their own through the unique-Dao road', () => {
    const d = UNIQUE_DAOS.find((x) => x.parents.includes('lightning') && x.parents.includes('spear'));
    expect(d?.name).toMatch(/Thunder-Piercing Spear/);
  });

  it('make an art where each Dao shows, and the pair works on itself', () => {
    const g = ancestor();
    const both = TECHNIQUES[createdArtId('qiang', 'lightning', 'spear')]!;
    const spearOnly = TECHNIQUES[createdArtId('qiang', 'fire', 'spear')]!;
    const lightningOnly = TECHNIQUES[createdArtId('qiang', 'lightning', 'wind')]!;
    expect(both.damageType).toBe('qi'); // lightning lands it
    expect(both.shred?.pct).toBe(40); // the spear's shred, doubled by the pair
    expect(spearOnly.shred?.pct).toBe(20);
    expect(both).toBeTruthy();
    // Spear-first carries the spear's delivery; lightning-first the bolt's; and the synergy doubles the shred.
    const spearFirst = TECHNIQUES[createdArtId('qiang', 'spear', 'lightning')]!;
    expect(spearFirst.cannotMiss).toBe(true);
    expect(spearFirst.stunSec).toBeCloseTo(1.7);
    const p = previewArt(g.state, 'lightning', 'spear');
    expect(p.says.join(' ')).toMatch(/Thunder-Piercing/);
    expect(lightningOnly.stunSec).toBeUndefined();
  });

  it('is learned, slotted and used in a real fight', () => {
    const g = ancestor();
    const s = g.state;
    expect(createArtBlocker(s, 'spear', 'lightning')).toBeNull();
    const id = g.createArt('spear', 'lightning')!;
    expect(s.player.learnedTechniques).toContain(id);
    expect(s.bank.dao_fragment).toBe(45);
    const spear = Object.values(ITEMS).find((i) => i.equip?.weaponType === 'qiang' && i.equip.realmReq <= 2)!;
    s.equipment.weapon = spear.id;
    s.player.loadout = [id, null, null, null];
    g.invalidate();
    s.player.hp = playerStats(s, g.mods()).maxHp;
    // A foe that lives long enough for an art: the toughest beast of the land.
    const pairs = REGIONS.flatMap((r) => r.monsters.map((m) => ({ r: r.id, m })));
    const tough = pairs.sort((x, y) => MONSTERS[y.m].hp - MONSTERS[x.m].hp)[0];
    s.player.realm = Math.max(s.player.realm, MONSTERS[tough.m].realm);
    g.invalidate();
    s.player.hp = playerStats(s, g.mods()).maxHp;
    s.player.qi = playerStats(s, g.mods()).maxQi;
    g.startCombat(tough.r, tough.m);
    g.simulate(120, 0.5);
    expect(s.techniqueMastery[id] ?? 0).toBeGreaterThan(0);
  });

  it('survives a save, and is bounded: three a life, two mastered Daos, Dao Ancestor', () => {
    const g = ancestor();
    const id = g.createArt('lightning', 'spear')!;
    expect(deserialize(serialize(g.state)).player.learnedTechniques).toContain(id);
    g.createArt('fire', 'wind');
    g.createArt('wind', 'fire');
    expect(createArtBlocker(g.state, 'spear', 'fire')).toMatch(/3 arts/);
    const low = ancestor();
    low.state.player.realm = CREATED_ART_REALM - 1;
    expect(createArtBlocker(low.state, 'lightning', 'spear')).toMatch(/Opens/);
    low.state.player.realm = CREATED_ART_REALM;
    low.state.daos.spear.level = MAX_DAO_LEVEL - 1;
    expect(createArtBlocker(low.state, 'lightning', 'spear')).toMatch(/Needs/);
  });

  it('a name of your own for your Dao', () => {
    const g = ancestor();
    g.state.uniqueDao.id = 'thunderSpear';
    expect(g.nameOwnDao('Dao of the Rolling Thunder')).toBe(true);
    expect(g.state.uniqueDao.name).toBe('Dao of the Rolling Thunder');
  });
});
