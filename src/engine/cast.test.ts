import { describe, expect, it } from 'vitest';
import { COMPANIONS, COMPANION_BY_ID } from '../data/companions';
import { ITEMS } from '../data/items';
import { MASTERS } from '../data/lineage';
import { REALMS } from '../data/realms';
import { RIVALS } from '../data/rivals';
import { SECT_BY_ID } from '../data/sects';
import { PATHS } from '../data/combat';
import { SECT_CHAMPIONS } from '../data/sectWar';
import { masterBlocker } from './systems/lineage';
import { Game } from './game';
import { createInitialState } from './state';
import { upgradeRaw } from './save';

// The cast: rivals, wanderers and masters. The game ran eighteen realms and fifteen regions with
// fifteen named people in it, and a third of them stopped being reachable after Core Formation.
//
// These rules are the ones that break silently when the cast grows: a rival with no tastes crashes
// the companions page, a master band with a hole in it leaves a realm with nobody to learn from,
// and a new rival added to an old save is a record that does not exist until somebody reads it.

function novice(): Game {
  const g = new Game(createInitialState(11, 0), 'test');
  g.createCharacter({
    name: 'T', gender: 'male',
    root: { grade: 'human', elements: [{ element: 'metal', purity: 60 }] },
    physique: null, luck: 50, manual: 'basicBreathing', path: 'jian',
  });
  return g;
}

describe('the rivals', () => {
  it('are all distinct, and all belong to sects that exist', () => {
    expect(new Set(RIVALS.map((r) => r.id)).size).toBe(RIVALS.length);
    expect(new Set(RIVALS.map((r) => r.name)).size).toBe(RIVALS.length);
    for (const r of RIVALS) expect(SECT_BY_ID[r.sect], `${r.name} belongs to "${r.sect}"`).toBeTruthy();
  });

  it('walk every path in the game, so whatever you chose somebody is better at it', () => {
    const walked = new Set(RIVALS.map((r) => r.path));
    for (const id of Object.keys(PATHS)) {
      expect(walked.has(id as (typeof RIVALS)[number]['path']), `nobody in the world walks ${PATHS[id as keyof typeof PATHS].name}`).toBe(true);
    }
  });

  it('each carry the tastes the companions page reads', () => {
    // A rival without a taste entry is a rival whose `loves` is undefined, and the gift list walks
    // it the moment you open the page. This crashed once.
    for (const r of RIVALS) {
      const c = COMPANION_BY_ID[r.id];
      expect(c, `${r.name} is not in the companion cast`).toBeTruthy();
      expect(Array.isArray(c.loves), `${r.name} has no treasured gifts`).toBe(true);
      expect(c.loves.length).toBeGreaterThan(0);
      for (const id of c.loves) expect(ITEMS[id], `${r.name} loves "${id}", which is not an item`).toBeTruthy();
    }
  });

  it('still field a champion for every sect that goes to war', () => {
    for (const [sectId, rivalId] of Object.entries(SECT_CHAMPIONS)) {
      expect(SECT_BY_ID[sectId], `no sect "${sectId}"`).toBeTruthy();
      expect(RIVALS.some((r) => r.id === rivalId), `${sectId}'s champion "${rivalId}" is nobody`).toBe(true);
    }
  });

  it('reach an old save without a migration, because the record is built from the list', () => {
    // Adding a rival adds a key to state.rivals. An old save has the old keys only, and every page
    // that reads `s.rivals[r.id].wins` would throw. mergeDefaults fills it; this proves it does.
    const raw = JSON.parse(JSON.stringify(novice().state));
    raw.rivals = { linTian: { relation: 5, wins: 1, losses: 0, setback: 0 } };
    const s = upgradeRaw(raw);
    for (const r of RIVALS) {
      expect(s.rivals[r.id], `${r.name} has no record after loading an old save`).toBeTruthy();
      expect(typeof s.rivals[r.id].wins).toBe('number');
    }
    // And what the save already knew is untouched.
    expect(s.rivals.linTian.relation).toBe(5);
    expect(s.rivals.linTian.wins).toBe(1);
  });
});

describe('the companion cast', () => {
  it('is large enough that a realm does not exhaust it', () => {
    expect(COMPANIONS.length).toBeGreaterThanOrEqual(24);
  });

  it('gives every wanderer a scene to be met in and a hint where', () => {
    for (const c of COMPANIONS.filter((x) => x.kind === 'wanderer')) {
      expect(c.meetText, `${c.name} has no meeting`).toBeTruthy();
      expect(c.meetHint, `${c.name} has no hint where to find them`).toBeTruthy();
      // The scene should actually name them, or the player has met a stranger.
      expect(c.meetText).toContain(c.name);
    }
  });

  it('holds no duplicate people', () => {
    expect(new Set(COMPANIONS.map((c) => c.id)).size).toBe(COMPANIONS.length);
    expect(new Set(COMPANIONS.map((c) => c.name)).size).toBe(COMPANIONS.length);
  });

  it('offers both genders someone on every path they might want to share', () => {
    // Not a hard requirement of the engine, but a lopsided spread means one kind of player is
    // choosing between three people who all fight the same way.
    for (const gender of ['male', 'female'] as const) {
      const paths = new Set(COMPANIONS.filter((c) => c.gender === gender).map((c) => c.path));
      expect(paths.size, `${gender} companions only walk ${paths.size} paths`).toBeGreaterThanOrEqual(6);
    }
  });
});

describe('the masters', () => {
  it('are all distinct, and every gift they press on you is a real thing', () => {
    expect(new Set(MASTERS.map((m) => m.id)).size).toBe(MASTERS.length);
    expect(new Set(MASTERS.map((m) => m.name)).size).toBe(MASTERS.length);
    for (const m of MASTERS) {
      if (m.gift) expect(ITEMS[m.gift], `${m.name} gives "${m.gift}", which is not an item`).toBeTruthy();
      expect(m.modifiers.length, `${m.name} teaches nothing`).toBeGreaterThan(0);
    }
  });

  it('each hold a band that makes sense', () => {
    for (const m of MASTERS) {
      expect(m.minRealm, `${m.name} has an inverted band`).toBeLessThanOrEqual(m.maxRealm);
      expect(m.maxRealm).toBeLessThan(REALMS.length);
    }
  });

  it('leave no realm of the mortal road and the first immortal ranks without a teacher', () => {
    // The whole point of adding bands: outgrowing a master should hand you to the next one, not
    // end the system. A gap here is a stretch of the game where the genre's central relationship
    // silently stops existing.
    for (let realm = 0; realm <= 12; realm++) {
      const willing = MASTERS.filter((m) => realm >= m.minRealm && realm <= m.maxRealm);
      expect(willing.length, `nobody will teach a cultivator at ${REALMS[realm].name}`).toBeGreaterThan(0);
    }
  });

  it('refuse a novice who reaches too high, and say what to come back at', () => {
    const g = novice();
    const high = MASTERS.find((m) => m.minRealm > 0)!;
    const blocked = masterBlocker(g.state, high.id);
    expect(blocked, `${high.name} took a Body Tempering student`).toBeTruthy();
    expect(blocked).toContain(REALMS[high.minRealm].name);
    expect(g.takeMaster(high.id)).toBe(false);
    expect(g.state.lineage.masterId).toBeNull();
  });

  it('take a student who is standing in their band', () => {
    const g = novice();
    const high = MASTERS.find((m) => m.minRealm > 0)!;
    g.state.player.realm = high.minRealm;
    expect(masterBlocker(g.state, high.id)).toBeNull();
    expect(g.takeMaster(high.id)).toBe(true);
    expect(g.state.lineage.masterId).toBe(high.id);
  });

  it('still refuse a student who has come further than they can teach', () => {
    const g = novice();
    const early = MASTERS.find((m) => m.maxRealm < REALMS.length - 1)!;
    g.state.player.realm = early.maxRealm + 1;
    expect(masterBlocker(g.state, early.id)).toBeTruthy();
  });
});
