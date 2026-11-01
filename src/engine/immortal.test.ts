import { describe, expect, it } from 'vitest';
import { REGION_MAP } from '../data/map';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { Game } from './game';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import {
  AVATAR_REALM,
  avatarBlocker,
  enterRift,
  giveLecture,
  LECTURE_INSIGHT,
  LECTURE_MIN_LEVEL,
  LECTURE_REALM,
  lectureBlocker,
  RIFT_BEASTS,
  RIFT_REALM,
  riftBlocker,
  riftRegions,
  setAvatar,
  tickAvatar,
} from './systems/immortal';
import { itemCount } from './systems/inventory';
import { computeReputation } from './systems/ownSect';
import { skillLevel } from './systems/skills';

// What the immortal realms have of their own (systems/immortal.ts): Void Rifts, an avatar, lectures.

const NOW = new Date(2026, 10, 5, 12).getTime();
const DAY = 86_400_000;

function immortal(realm: number): Game {
  const g = new Game(createInitialState(11, 0), 'test');
  g.createCharacter({ name: 'Immortal', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = realm;
  g.state.action = null;
  g.invalidate();
  return g;
}

/** A body nothing in a rift can break, and a blade nothing in it can stand. */
function mighty(g: Game): void {
  g.state.buffs.push({ id: 'mighty', name: 'Mighty', kind: 'technique', modifiers: [{ key: 'maxHpFlat', value: 1e15 }, { key: 'attackFlat', value: 1e13 }], remainingSec: 1e9 });
  g.invalidate();
  g.state.player.hp = 1e15;
}

describe('Void Rifts', () => {
  it('open in two regions a day you could reach, the same all day and moving from day to day', () => {
    const g = immortal(RIFT_REALM);
    const today = riftRegions(g.state, NOW);
    expect(today).toHaveLength(2);
    expect(new Set(today).size).toBe(2);
    expect(riftRegions(g.state, NOW + 3_600_000)).toEqual(today);
    for (const id of today) expect(REGION_MAP.find((r) => r.id === id)!.realmReq).toBeLessThanOrEqual(RIFT_REALM);
    const week = Array.from({ length: 7 }, (_, d) => riftRegions(g.state, NOW + d * DAY).join());
    expect(new Set(week).size).toBeGreaterThan(1);
  });

  it('are stepped into where one is open, once a day each, from Void Refinement', () => {
    expect(riftBlocker(immortal(RIFT_REALM - 1).state, NOW)).toMatch(/Void Refinement/);
    const g = immortal(RIFT_REALM);
    mighty(g);
    const [rift] = riftRegions(g.state, NOW);
    g.state.map.regionId = REGION_MAP.find((r) => !riftRegions(g.state, NOW).includes(r.id))!.id;
    expect(riftBlocker(g.state, NOW)).toMatch(/No rift/);
    g.state.map.regionId = rift;
    expect(riftBlocker(g.state, NOW)).toBeNull();
    const out = enterRift(g, NOW)!;
    expect(out.beaten).toBe(RIFT_BEASTS);
    expect(itemCount(g.state, 'void_iron')).toBeGreaterThan(0);
    expect(g.state.stats.riftsCleared).toBe(1);
    expect(riftBlocker(g.state, NOW)).toMatch(/today/);
  });

  it('throw a cultivator who cannot fight them back out with what they had won', () => {
    const g = immortal(RIFT_REALM);
    g.state.map.regionId = riftRegions(g.state, NOW)[0];
    g.state.player.hp = 1e9;
    const out = enterRift(g, NOW)!;
    expect(out.beaten).toBeLessThan(RIFT_BEASTS);
    expect(g.state.player.hp).toBeGreaterThanOrEqual(1);
  });
});

describe('an avatar', () => {
  const gather = Object.values(SKILL_ACTIONS).find((a) => SKILLS[a.skill].kind === 'gathering' && a.level === 1 && !a.inputs.length)!;
  const craft = Object.values(SKILL_ACTIONS).find((a) => a.inputs.length > 0)!;

  it('gathers at half your pace while you do something else, and what it learns is yours', () => {
    expect(avatarBlocker(immortal(AVATAR_REALM - 1).state, gather.id)).toMatch(/Body Integration/);
    const g = immortal(AVATAR_REALM);
    expect(avatarBlocker(g.state, craft.id)).toMatch(/only gathers/);
    expect(setAvatar(g, gather.id)).toBe(true);
    g.state.action = { type: 'meditate' };
    const out = gather.outputs.find((o) => o.chance === undefined)!;
    const xp = g.state.skills[gather.skill].xp;
    tickAvatar(g, gather.intervalSec * 20);
    expect(itemCount(g.state, out.itemId)).toBeGreaterThan(0);
    expect(g.state.skills[gather.skill].xp).toBeGreaterThan(xp);
    expect(g.state.stats.avatarActions).toBeLessThanOrEqual(10);
    expect(skillLevel(g.state, gather.skill)).toBeGreaterThanOrEqual(1);
    expect(setAvatar(g, null)).toBe(true);
    const held = itemCount(g.state, out.itemId);
    tickAvatar(g, gather.intervalSec * 20);
    expect(itemCount(g.state, out.itemId)).toBe(held);
  });
});

describe('Dao lectures', () => {
  it('teach a Dao known well, once a day, for insight, donations and the sect’s renown', () => {
    const g = immortal(LECTURE_REALM);
    g.state.daos.fire = { ...g.state.daos.fire, level: LECTURE_MIN_LEVEL - 1, percent: 0 };
    expect(lectureBlocker(g.state, 'fire', NOW)).toMatch(`level ${LECTURE_MIN_LEVEL}`);
    g.state.daos.fire = { ...g.state.daos.fire, level: LECTURE_MIN_LEVEL, percent: 0 };
    g.state.ownSect.founded = true;
    const renown = computeReputation(g.state);
    const stones = g.state.spiritStones;
    expect(giveLecture(g, 'fire', NOW)).toBe(true);
    expect(g.state.daos.fire.percent).toBeGreaterThan(0);
    expect(g.state.daos.fire.percent).toBeLessThanOrEqual(LECTURE_INSIGHT * 100 * 2);
    expect(g.state.spiritStones).toBeGreaterThan(stones);
    expect(computeReputation(g.state)).toBeGreaterThan(renown);
    expect(lectureBlocker(g.state, 'fire', NOW)).toMatch(/today/);
    expect(lectureBlocker(immortal(LECTURE_REALM - 1).state, 'fire', NOW)).toMatch(/Great Ascension/);
  });
});

describe('the save', () => {
  it('fills in the immortal realms’ things for an old save', () => {
    const g = immortal(0);
    const old = JSON.parse(serialize(g.state));
    delete old.immortal;
    delete old.ownSect.lectures;
    old.version = 82;
    const back = deserialize(JSON.stringify(old));
    expect(back.immortal).toEqual({ riftDay: '', riftsDone: [], avatar: { actionId: null, progressSec: 0 }, lectureDay: '' });
    expect(back.ownSect.lectures).toBe(0);
  });
});
