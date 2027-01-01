import { describe, expect, it } from 'vitest';
import { REGION_MAP } from '../data/map';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { withClock } from './clock';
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
import {
  CAVE_HEAVEN_REALM,
  caveHeavenBlocker,
  cutThread,
  fuseLaw,
  GOLDEN_HEAL,
  GOLDEN_REALM,
  goldenBodyHolds,
  goldenBodyReady,
  growCaveHeaven,
  karmicThreads,
  LAW_COST,
  LAW_LEVELS,
  LAW_REALM,
  lawBlocker,
  lawSlots,
  strengthenThread,
  THREAD_REALM,
  threadBlocker,
} from './systems/immortal';
import { qiDensity } from './systems/abode';
import { addItem } from './systems/inventory';
import { CAVE_HEAVEN_DENSITY, CAVE_HEAVEN_LEVELS } from '../data/abode';
import { DAOS, MAX_DAO_LEVEL } from '../data/daos';
import { RIVALS } from '../data/rivals';
import { collectSources } from './modifiers';
import {
  ART_COST,
  ART_LEVELS,
  ART_REALM,
  artBlocker,
  CAMPAIGN_SEC,
  campaignLeft,
  claimTerritory,
  collectLandTribute,
  defendTerritory,
  EDICT_REALM,
  edictBlocker,
  guardCost,
  issueEdict,
  landTributeBlocker,
  recruitBlocker,
  recruitGuard,
  RETINUE_MAX,
  RETINUE_REALM,
  retinueAllies,
  sendOnCampaign,
  TERRITORY_REALM,
  territoryBlocker,
  territoryChallenged,
  welcomeBack,
  writeArt,
} from './systems/immortal';
import { UPPER_MAP } from '../data/upperMap';
import { combatAllies } from './systems/allies';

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
    // The work's own comprehension grows with it, one action's worth for each it finished.
    expect(g.state.skills[gather.skill].comprehension[gather.id]).toBe(g.state.stats.avatarActions * gather.intervalSec);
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
    expect(back.immortal).toEqual({ riftDay: '', riftsDone: [], avatar: { actionId: null, progressSec: 0 }, lectureDay: '', caveHeaven: 0, caveDay: '', threadDay: '', laws: [], goldenDay: '', territory: { regionId: null, tributeDay: '', answeredDay: '', plunderedUntil: '' }, retinue: [], edictDay: '', art: null, artAt: -1 });
    expect(back.ownSect.lectures).toBe(0);
  });
});

describe('a cave heaven', () => {
  it('grows a level a day for Immortal Jade and stones, and thickens the abode’s qi each time', () => {
    expect(caveHeavenBlocker(immortal(CAVE_HEAVEN_REALM - 1).state, NOW)).toMatch(/Earth Immortal/);
    const g = immortal(CAVE_HEAVEN_REALM);
    const thin = qiDensity(g.state);
    expect(caveHeavenBlocker(g.state, NOW)).toMatch(/Immortal Jade/);
    addItem(g.state, 'immortal_jade', 1000);
    g.state.spiritStones = 1e12;
    expect(growCaveHeaven(g, NOW)).toBe(true);
    expect(qiDensity(g.state)).toBeCloseTo(thin * (1 + CAVE_HEAVEN_DENSITY));
    expect(caveHeavenBlocker(g.state, NOW)).toMatch(/Tomorrow/);
    for (let d = 1; d < CAVE_HEAVEN_LEVELS + 2; d++) growCaveHeaven(g, NOW + d * DAY);
    expect(g.state.immortal.caveHeaven).toBe(CAVE_HEAVEN_LEVELS);
    expect(caveHeavenBlocker(g.state, NOW + 30 * DAY)).toMatch(/as large/);
  });
});

describe('karmic threads', () => {
  it('show only for rivals felt strongly, and one is pulled a day', () => {
    expect(threadBlocker(immortal(THREAD_REALM - 1).state, RIVALS[0].id, NOW)).toMatch(/Heaven Immortal/);
    const g = immortal(THREAD_REALM);
    const [friend, foe, cool] = RIVALS;
    g.state.rivals[friend.id].relation = 40;
    g.state.rivals[foe.id].relation = -60;
    g.state.rivals[cool.id].relation = 5;
    expect(karmicThreads(g.state).map((t) => [t.id, t.kind])).toEqual([
      [foe.id, 'red'],
      [friend.id, 'gold'],
    ]);
    const luck = g.mods().luckFlat;
    expect(strengthenThread(g, friend.id, NOW)).toBe(true);
    expect(g.state.rivals[friend.id].relation).toBe(55);
    expect(g.mods().luckFlat).toBeGreaterThan(luck);
    expect(threadBlocker(g.state, foe.id, NOW)).toMatch(/today/);
    const heart = g.state.player.daoHeart;
    expect(cutThread(g, foe.id, NOW + DAY)).toBe(true);
    expect(g.state.rivals[foe.id].relation).toBe(0);
    expect(g.state.player.daoHeart).toBeGreaterThan(heart);
    expect(threadBlocker(g.state, cool.id, NOW + 2 * DAY)).toMatch(/No thread/);
  });
});

describe('Laws', () => {
  it('fuse two mastered Daos into one that gives both again, a slot more at later realms', () => {
    expect(lawSlots(immortal(LAW_REALM - 1).state)).toBe(0);
    expect(lawSlots(immortal(LAW_REALM).state)).toBe(1);
    expect(lawSlots(immortal(13).state)).toBe(2);
    expect(lawSlots(immortal(15).state)).toBe(3);
    const g = immortal(LAW_REALM);
    for (const id of ['fire', 'water', 'earth'] as const) g.state.daos[id] = { ...g.state.daos[id], level: MAX_DAO_LEVEL };
    expect(lawBlocker(g.state, 'fire', 'fire')).toMatch(/two different/);
    expect(lawBlocker(g.state, 'fire', 'wood')).toMatch(/mastered/);
    expect(lawBlocker(g.state, 'fire', 'water')).toMatch(/Void Iron/);
    addItem(g.state, 'void_iron', LAW_COST * 3);
    expect(fuseLaw(g, 'fire', 'water')).toBe(true);
    expect(lawBlocker(g.state, 'earth', 'fire')).toMatch(/as many Laws/);
    const law = collectSources(g.state).find((x) => x.source.startsWith('Law of'))!;
    expect(law.modifiers).toEqual(
      (['fire', 'water'] as const).flatMap((id) => DAOS[id].perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * LAW_LEVELS * 100) / 100 }))),
    );
    g.state.player.realm = 13;
    expect(lawBlocker(g.state, 'earth', 'fire')).toMatch(/one Law/);
  });
});

describe('the golden body', () => {
  it('turns one killing blow a day, from Golden Immortal', () => {
    const low = immortal(GOLDEN_REALM - 1);
    expect(goldenBodyHolds(low, 1000, NOW)).toBe(false);
    const g = immortal(GOLDEN_REALM);
    g.state.player.hp = -5;
    expect(goldenBodyHolds(g, 1000, NOW)).toBe(true);
    expect(g.state.player.hp).toBe(1000 * GOLDEN_HEAL);
    expect(goldenBodyHolds(g, 1000, NOW + 60_000)).toBe(false);
    expect(goldenBodyHolds(g, 1000, NOW + DAY)).toBe(true);
  });

  it('dates a save made while away to the day of the blow, not the day of the return', () => {
    const g = immortal(GOLDEN_REALM);
    g.state.player.hp = 1e12; // unhurt, or the fight is refused
    g.startCombat('azureFoothills', 'spiritRabbit');
    // No strength to end the fight first, and already struck down: the first blow kills.
    g.state.buffs.push({ id: 'feeble', name: 'Feeble', kind: 'technique', modifiers: [{ key: 'attackFlat', value: -1e15 }], remainingSec: 1e9 });
    g.invalidate();
    g.state.player.hp = -1e12;
    // Away from ten minutes before midnight to ten after, so the blow falls on the day before.
    const back = new Date(2026, 10, 6, 0, 10).getTime();
    g.state.lastUpdate = back - 20 * 60_000;
    // On a player's device the clock reads the moment of the return.
    withClock(() => back, () => g.catchUp(back));
    expect(g.state.stats.goldenBodySaves).toBe(1);
    expect(goldenBodyReady(g.state, back)).toBe(true);
  });
});

describe('a territory', () => {
  /** The first day from NOW on which immortals come for this land, and one on which they do not. */
  function days(g: Game) {
    const all = Array.from({ length: 30 }, (_, d) => NOW + d * DAY);
    return { come: all.find((t) => territoryChallenged(g.state, t))!, quiet: all.filter((t) => !territoryChallenged(g.state, t)) };
  }

  it('is claimed standing in the Upper Lands, and sends tribute once a day from the day after', () => {
    const low = immortal(TERRITORY_REALM - 1);
    expect(territoryBlocker(low.state)).toMatch(/Immortal Lord/);
    const g = immortal(TERRITORY_REALM);
    expect(territoryBlocker(g.state)).toMatch(/Upper Lands/);
    const land = UPPER_MAP[0];
    g.state.map.regionId = land.id;
    expect(claimTerritory(g, NOW)).toBe(true);
    expect(territoryBlocker(g.state)).toMatch(/yours already/);
    const { quiet } = days(g);
    const day = quiet.find((t) => t > NOW)!;
    const stones = g.state.spiritStones;
    expect(collectLandTribute(g, day)).toBe(true);
    expect(g.state.spiritStones).toBeGreaterThan(stones);
    for (const n of land.natives) expect(itemCount(g.state, n.itemId)).toBeGreaterThanOrEqual(n.qty * 10);
    expect(landTributeBlocker(g.state, day)).toMatch(/today/);
  });

  it('holds its tribute while immortals wait at the border, and is plundered if they win', () => {
    const g = immortal(TERRITORY_REALM);
    g.state.map.regionId = UPPER_MAP[0].id;
    claimTerritory(g, NOW - 40 * DAY);
    const { come } = days(g);
    expect(landTributeBlocker(g.state, come)).toMatch(/Meet them/);
    g.state.player.hp = 1;
    expect(defendTerritory(g, come)).toEqual({ won: false });
    expect(territoryChallenged(g.state, come)).toBe(false);
    expect(landTributeBlocker(g.state, come + DAY)).toMatch(/plundered/);
    const strong = immortal(TERRITORY_REALM);
    strong.state.map.regionId = UPPER_MAP[0].id;
    claimTerritory(strong, NOW - 40 * DAY);
    mighty(strong);
    expect(defendTerritory(strong, come)).toEqual({ won: true });
    expect(strong.state.stats.territoryDefended).toBe(1);
  });
});

describe('a retinue', () => {
  it('is raised a guard at a time, three at most, each beside you or out on campaign', () => {
    expect(recruitBlocker(immortal(RETINUE_REALM - 1).state)).toMatch(/Immortal King/);
    const g = immortal(RETINUE_REALM);
    expect(recruitBlocker(g.state)).toMatch(/Dao Fragment/);
    addItem(g.state, 'dao_fragment', 1000);
    g.state.spiritStones = 1e15;
    for (let i = 0; i < RETINUE_MAX; i++) expect(recruitGuard(g)).toBe(true);
    expect(recruitBlocker(g.state)).toMatch(/3 strong/);
    expect(g.state.spiritStones).toBe(1e15 - [0, 1, 2].reduce((sum, n) => sum + guardCost(n).stones, 0));
    expect(retinueAllies(g.state)).toHaveLength(3);
    expect(combatAllies(g.state, 100).filter((a) => a.icon === '🛡️')).toHaveLength(3);
    expect(sendOnCampaign(g, 0)).toBe(true);
    expect(retinueAllies(g.state)).toHaveLength(2);
    expect(welcomeBack(g, 0)).toBe(false);
    g.state.time.worldSec += CAMPAIGN_SEC;
    expect(campaignLeft(g.state, 0)).toBe(0);
    const fragments = itemCount(g.state, 'dao_fragment');
    expect(welcomeBack(g, 0)).toBe(true);
    expect(itemCount(g.state, 'dao_fragment')).toBeGreaterThan(fragments);
    expect(retinueAllies(g.state)).toHaveLength(3);
  });
});

describe('edicts', () => {
  it('change one rule for a day, once a day, from Immortal Emperor', () => {
    expect(edictBlocker(immortal(EDICT_REALM - 1).state, NOW)).toMatch(/Immortal Emperor/);
    const g = immortal(EDICT_REALM);
    const before = g.mods().cultivationPct;
    expect(issueEdict(g, 'qi', NOW)).toBe(true);
    expect(g.mods().cultivationPct - before).toBeCloseTo(25);
    expect(edictBlocker(g.state, NOW)).toMatch(/today/);
    expect(issueEdict(g, 'war', NOW + DAY)).toBe(true);
    expect(g.state.buffs.filter((b) => b.id === 'edict')).toHaveLength(1);
  });
});

describe('an art of your own', () => {
  it('is written from three mastered Daos, gives each again, and settles a week', () => {
    expect(artBlocker(immortal(ART_REALM - 1).state, 'Art', ['fire', 'water', 'earth'], NOW)).toMatch(/Immortal Venerate/);
    const g = immortal(ART_REALM);
    for (const id of ['fire', 'water', 'earth', 'wood'] as const) g.state.daos[id] = { ...g.state.daos[id], level: MAX_DAO_LEVEL };
    expect(artBlocker(g.state, ' ', ['fire', 'water', 'earth'], NOW)).toMatch(/Name/);
    expect(artBlocker(g.state, 'Art', ['fire', 'water'], NOW)).toMatch(/3 different/);
    expect(artBlocker(g.state, 'Art', ['fire', 'water', 'metal'], NOW)).toMatch(/mastered/);
    expect(artBlocker(g.state, 'Art', ['fire', 'water', 'earth'], NOW)).toMatch(/Dao Fragment/);
    addItem(g.state, 'dao_fragment', ART_COST * 2);
    expect(writeArt(g, 'Nine Rivers Canon', ['fire', 'water', 'earth'], NOW)).toBe(true);
    const art = collectSources(g.state).find((x) => x.source === 'Your art, the Nine Rivers Canon')!;
    expect(art.modifiers).toEqual(
      (['fire', 'water', 'earth'] as const).flatMap((id) => DAOS[id].perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * ART_LEVELS * 100) / 100 }))),
    );
    expect(artBlocker(g.state, 'Again', ['fire', 'water', 'wood'], NOW + DAY)).toMatch(/week/);
    expect(writeArt(g, 'Again', ['fire', 'water', 'wood'], NOW + 7 * DAY)).toBe(true);
  });
});
