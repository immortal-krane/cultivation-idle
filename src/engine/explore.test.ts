import { describe, expect, it } from 'vitest';
import { DAOS } from '../data/daos';
import { GATHER_BY_REGION, LANDMARK_BY_ID, LANDMARKS, SECRETS, SPOT_REGROW_DAYS, SPOTS_PER_REGION, spotAction } from '../data/explore';
import { ITEMS } from '../data/items';
import { REGION_MAP } from '../data/map';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { spotBlocker, spotRegrowsIn, spotYield } from './systems/explore';

// M19.5: what you find by walking a region. See docs/SPEC.md (M19) and data/explore.ts.

function newGame(seed = 19): Game {
  const game = new Game(createInitialState(seed, 0), 'test');
  game.createCharacter({
    name: 'Walker',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }, { element: 'earth', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return game;
}

const REGIONS = REGION_MAP.map((r) => r.id);
const HOME = 'azureFoothills';

describe('what grows where', () => {
  it('grows each region’s natives there, and only real gathering', () => {
    for (const r of REGION_MAP) {
      const list = GATHER_BY_REGION[r.id];
      expect(list, `${r.id} has nothing growing`).toBeDefined();
      for (const id of list) {
        expect(SKILL_ACTIONS[id], `${id} is not an action`).toBeDefined();
        expect(SKILLS[SKILL_ACTIONS[id].skill].kind, `${id} is not gathering`).toBe('gathering');
        expect(SKILL_ACTIONS[id].inputs, `${id} costs something to gather`).toEqual([]);
      }
      // A native is only worth the journey if you find it growing when you get there.
      const grown = new Set(list.flatMap((id) => SKILL_ACTIONS[id].outputs.map((o) => o.itemId)));
      const missing = r.natives.map((n) => n.itemId).filter((id) => !grown.has(id) && Object.values(SKILL_ACTIONS).some((a) => a.outputs.some((o) => o.itemId === id) && !a.inputs.length));
      expect(missing, `${r.id}'s natives that grow nowhere in it`).toEqual([]);
    }
  });

  it('gives every spot something, and uses every entry', () => {
    for (const id of REGIONS) {
      const used = new Set<string>();
      for (let i = 0; i < SPOTS_PER_REGION; i++) {
        const a = spotAction(id, i);
        expect(a, `${id} spot ${i}`).toBeDefined();
        used.add(a!);
      }
      expect([...used].sort()).toEqual([...GATHER_BY_REGION[id]].sort());
      expect(spotAction(id, SPOTS_PER_REGION)).toBeUndefined();
      expect(spotAction(id, -1)).toBeUndefined();
    }
  });
});

describe('landmarks and secrets', () => {
  it('gives every region three of each, with ids that are unique', () => {
    for (const id of REGIONS) {
      expect(LANDMARKS.filter((l) => l.regionId === id), id).toHaveLength(3);
      expect(SECRETS.filter((s) => s.regionId === id), id).toHaveLength(3);
    }
    const ids = [...LANDMARKS.map((l) => l.id), ...SECRETS.map((s) => s.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has a story and a Dao for every landmark', () => {
    for (const l of LANDMARKS) {
      expect(l.lore.length, l.id).toBeGreaterThan(60);
      expect(DAOS[l.dao], `${l.id}'s Dao`).toBeDefined();
    }
  });

  it('pays out things that exist, and hides each secret behind a landmark of its own region', () => {
    for (const s of SECRETS) {
      for (const it of s.items) expect(ITEMS[it.itemId], `${s.id} gives ${it.itemId}`).toBeDefined();
      expect(s.spiritStones).toBeGreaterThan(0);
      expect(s.hint.length).toBeGreaterThan(30);
      if (typeof s.where === 'object') expect(LANDMARK_BY_ID[s.where.near]?.regionId, `${s.id} is near a landmark elsewhere`).toBe(s.regionId);
    }
  });

  it('pays more the more dangerous the region', () => {
    const worth = (id: string) => SECRETS.filter((s) => s.regionId === id).reduce((a, s) => a + s.spiritStones, 0);
    expect(worth('fallenBattlefield')).toBeGreaterThan(worth('leviathanCoast'));
    expect(worth('leviathanCoast')).toBeGreaterThan(worth('emberWastes'));
    expect(worth('emberWastes')).toBeGreaterThan(worth('azureFoothills'));
  });
});

describe('gathering by hand', () => {
  const firstSpot = (want: string) => [...Array(SPOTS_PER_REGION).keys()].find((i) => spotAction(HOME, i) === want)!;

  it('pays the idle action’s own outputs and experience, several times over', () => {
    const game = newGame();
    const s = game.state;
    const i = firstSpot('gather_spirit_grass');
    const xp = s.skills.herbGathering.xp;
    const got = game.gatherSpot(HOME, i);
    expect(got).not.toBeNull();
    expect(s.bank.spirit_grass ?? 0).toBeGreaterThanOrEqual(spotYield('gather_spirit_grass'));
    expect(s.skills.herbGathering.xp).toBeCloseTo(xp + SKILL_ACTIONS.gather_spirit_grass.xp * spotYield('gather_spirit_grass'), 5);
    expect(got!.find((g) => g.itemId === 'spirit_grass')!.qty).toBe(s.bank.spirit_grass);
    expect(s.stats.spotsGathered).toBe(1);
  });

  it('is worth a short spell of the same thing idle, never a lot', () => {
    for (const id of REGIONS) {
      for (const a of GATHER_BY_REGION[id]) {
        const secs = spotYield(a) * SKILL_ACTIONS[a].intervalSec;
        expect(secs, a).toBeGreaterThanOrEqual(15);
        expect(secs, a).toBeLessThanOrEqual(30);
      }
    }
  });

  it('grows back after a few days, and not before', () => {
    const game = newGame();
    const s = game.state;
    const i = firstSpot('gather_spirit_grass');
    game.gatherSpot(HOME, i);
    expect(spotRegrowsIn(s, HOME, i)).toBe(SPOT_REGROW_DAYS);
    expect(game.gatherSpot(HOME, i)).toBeNull();
    expect(spotBlocker(s, HOME, i)).toMatch(/grows back in 3 days/);
    s.time.worldSec += DAY_REAL_SEC * (SPOT_REGROW_DAYS - 1);
    expect(spotBlocker(s, HOME, i)).toMatch(/tomorrow/);
    s.time.worldSec += DAY_REAL_SEC;
    expect(spotBlocker(s, HOME, i)).toBeNull();
    expect(game.gatherSpot(HOME, i)).not.toBeNull();
  });

  it('forgets spots long grown back, so the save does not grow for ever', () => {
    const game = newGame();
    const s = game.state;
    game.gatherSpot(HOME, firstSpot('gather_spirit_grass'));
    s.time.worldSec += DAY_REAL_SEC * (SPOT_REGROW_DAYS + 1);
    game.gatherSpot(HOME, firstSpot('cut_spirit_wood'));
    expect(Object.keys(s.walk.picked)).toEqual([`${HOME}:${firstSpot('cut_spirit_wood')}`]);
  });

  it('asks for the skill level the plant asks for', () => {
    const game = newGame();
    const i = firstSpot('gather_jade_ginseng');
    expect(spotBlocker(game.state, HOME, i)).toMatch(/level 18/);
    expect(game.gatherSpot(HOME, i)).toBeNull();
    expect(game.state.bank.jade_ginseng ?? 0).toBe(0);
  });

  it('only where you are standing, and not on the road', () => {
    const game = newGame();
    expect(game.gatherSpot('blackwindMarsh', 0)).toBeNull();
    expect(spotBlocker(game.state, 'blackwindMarsh', 0)).toBe('You are not there.');
    game.state.map.travellingTo = 'blackwindMarsh';
    expect(game.gatherSpot(HOME, 0)).toBeNull();
    // And a spot that does not exist is nothing at all.
    game.state.map.travellingTo = null;
    expect(game.gatherSpot(HOME, SPOTS_PER_REGION)).toBeNull();
  });
});

describe('finding things', () => {
  it('teaches a tenth of a Dao level at a landmark, the first time only', () => {
    const game = newGame();
    const s = game.state;
    const l = LANDMARK_BY_ID.patriarchPine;
    const before = s.daos[l.dao].percent;
    expect(game.reachLandmark(l.id)).toBe(true);
    expect(s.daos[l.dao].percent).toBeGreaterThan(before);
    // "A tenth": the modifiers can only make it more.
    expect(s.daos[l.dao].percent - before).toBeGreaterThanOrEqual(10 - 1e-9);
    expect(s.walk.landmarks).toEqual([l.id]);
    const after = s.daos[l.dao].percent;
    expect(game.reachLandmark(l.id)).toBe(false);
    expect(s.daos[l.dao].percent).toBe(after);
  });

  it('pays out a secret once, and only in its own region', () => {
    const game = newGame();
    const s = game.state;
    const secret = SECRETS.find((x) => x.regionId === HOME)!;
    const stones = s.spiritStones;
    const had = Object.fromEntries(secret.items.map((it) => [it.itemId, s.bank[it.itemId] ?? 0]));
    expect(game.claimSecret(SECRETS.find((x) => x.regionId !== HOME)!.id)).toBe(false);
    expect(game.claimSecret(secret.id)).toBe(true);
    expect(s.spiritStones).toBe(stones + secret.spiritStones);
    for (const it of secret.items) expect(s.bank[it.itemId]).toBe(had[it.itemId] + it.qty);
    expect(game.claimSecret(secret.id)).toBe(false);
    expect(s.spiritStones).toBe(stones + secret.spiritStones);
    expect(s.stats.secretsFound).toBe(1);
  });

  it('keeps what you found through a save written before walking existed', () => {
    const game = newGame();
    game.reachLandmark('patriarchPine');
    const raw = JSON.parse(JSON.stringify(game.state));
    // An older save: no record of walking at all.
    delete raw.walk;
    const old = upgradeRaw(raw);
    expect(old.walk).toEqual({ picked: {}, landmarks: [], secrets: [] });
    const kept = upgradeRaw(JSON.parse(JSON.stringify(game.state)));
    expect(kept.walk.landmarks).toEqual(['patriarchPine']);
  });
});
