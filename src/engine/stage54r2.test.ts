import { describe, expect, it } from 'vitest';
import { AWAKEN_COST, BLEND_MAX, BLEND_SHARE, BLOODLINE_BY_ID, FOUND_COST, FOUND_PURITY, FOUND_REALM, FOUNDED_ID, PURITY_GAIN, PURITY_STEP_NAMES } from '../data/bodyRoad';
import { HEAVEN_RANK, RANKED_BY_ID } from '../data/physiqueRanks';
import { SECRET_BODIES } from '../data/secretBodies';
import { newSimGame } from './balance/sim';
import { deserialize } from './save';
import { SAVE_VERSION } from './state';
import { bodyModifierSource, rollBirthBody } from './systems/ascent';
import {
  addGifts,
  blendBlocker,
  blendBloodline,
  blendChoices,
  bloodlineChoices,
  bloodlineDef,
  bloodPurity,
  bodyRoadModifierSources,
  childPurity,
  foundBlocker,
  raisePurity,
  scaleGifts,
  startPurity,
  traitBloodline,
} from './systems/bodyRoad';
import { addItem } from './systems/inventory';
import { endLife, rebirthState } from './systems/legacy';
import { deedProgress, earnedSecretBodies, isFallen, noteSecretBodies, UPRIGHT_KARMA } from './systems/secretBodies';

// Stage 54, Release 2 (docs/STAGE-54-BODIES-DAOS-PLAN.md): secret bodies, and bloodlines that deepen.

describe('secret bodies', () => {
  it('are eight bodies at the Heaven rank that nobody is born with by chance', () => {
    expect(SECRET_BODIES).toHaveLength(8);
    for (const b of SECRET_BODIES) {
      const def = RANKED_BY_ID[b.id];
      expect(def.rank).toBe(HEAVEN_RANK);
      expect(def.innateOnly).toBe(true);
      expect(def.secret).toBe(true);
    }
    const rng = { seed: 11 };
    const secret = new Set(SECRET_BODIES.map((b) => b.id));
    for (let i = 0; i < 5000; i++) expect(secret.has(rollBirthBody(rng, 1))).toBe(false);
  });

  it('are earned once their deed is done, across lives, and said when they are', () => {
    const g = newSimGame(1);
    const s = g.state;
    expect(noteSecretBodies(g)).toEqual([]);
    s.stats.kills = 19_999;
    expect(deedProgress(s, 'hundredBattleBody')).toMatchObject({ have: 19_999, need: 20_000 });
    expect(noteSecretBodies(g)).toEqual([]);
    s.stats.kills = 20_000;
    expect(noteSecretBodies(g).map((b) => b.id)).toEqual(['hundredBattleBody']);
    expect(earnedSecretBodies(s)).toEqual(['hundredBattleBody']);
    // Earned once: not said again.
    expect(noteSecretBodies(g)).toEqual([]);
    // The count outlives the life, and so does what it earned.
    endLife(g, 'voluntary');
    const next = rebirthState(s)!;
    expect(next.legacy.secretBodies).toEqual(['hundredBattleBody']);
  });

  it('the Upright Jade Body asks for clean karma, and falls while it is dark', () => {
    const g = newSimGame(1);
    const s = g.state;
    s.stats.invasionsRepelled = 20;
    s.player.karma = 10;
    expect(deedProgress(s, 'uprightJadeBody').also).toContain(String(UPRIGHT_KARMA));
    expect(noteSecretBodies(g)).toEqual([]);
    s.player.karma = UPRIGHT_KARMA;
    expect(noteSecretBodies(g).map((b) => b.id)).toEqual(['uprightJadeBody']);

    s.player.physique = 'uprightJadeBody';
    expect(isFallen(s)).toBe(false);
    expect(bodyModifierSource(s)!.source).toContain('Upright Jade Body');
    s.player.karma = -5;
    expect(isFallen(s)).toBe(true);
    const fallen = bodyModifierSource(s)!;
    expect(fallen.source).toContain('Fallen Jade Body');
    expect(fallen.modifiers.find((m) => m.key === 'cultivationPct')!.value).toBeLessThan(0);
  });
});

describe('Wheel-Worn Soul', () => {
  it('counts the lives you have been reborn from, and asks a life that reached Nascent Soul', () => {
    const s = newSimGame(1).state;
    s.legacy.lives = 2;
    s.legacy.highestRealm = 0;
    expect(deedProgress(s, 'wheelWornSoul')).toMatchObject({ have: 2, need: 3, also: 'a life that reaches Nascent Soul' });
    s.legacy.lives = 3;
    s.legacy.highestRealm = 99;
    expect(deedProgress(s, 'wheelWornSoul')).toMatchObject({ have: 3, need: 3, also: null });
  });
});

describe('bloodline purity', () => {
  it('rises when awakened, with each bathed stage and each trial, and wakes a gift at 30', () => {
    const g = newSimGame(3);
    const s = g.state;
    s.bodyRoad.realm = 5;
    g.chooseBloodline('ironShellTortoise');
    expect(bloodPurity(s)).toBe(0);
    for (const c of AWAKEN_COST) addItem(s, c.itemId, c.qty);
    g.awakenBloodline();
    expect(bloodPurity(s)).toBe(PURITY_GAIN.awaken);
    const sources = () => bodyRoadModifierSources(s).map((x) => x.source);
    expect(sources().some((x) => x.startsWith(PURITY_STEP_NAMES[0]))).toBe(false);
    raisePurity(g, 10, 'a test');
    expect(bloodPurity(s)).toBe(30);
    expect(sources().some((x) => x.startsWith(PURITY_STEP_NAMES[0]))).toBe(true);
    expect(s.log.some((l) => l.text.includes(PURITY_STEP_NAMES[0]))).toBe(true);
  });

  it('a later life starts at half the purest an earlier one reached, and a child carries half', () => {
    const g = newSimGame(4);
    const s = g.state;
    s.bodyRoad.realm = 5;
    g.chooseBloodline('thunderRoc');
    s.bodyRoad.purity = 70;
    expect(childPurity(s)).toBe(35);
    endLife(g, 'voluntary');
    const next = rebirthState(s)!;
    expect(next.legacy.bodyRoad.purity.thunderRoc).toBe(70);
    expect(startPurity(next, 'thunderRoc')).toBe(35);
  });
});

describe('a bloodline of your own', () => {
  it('asks for Golden Body, an awakened line at Ancestral purity and its materials, then is carried on', () => {
    const g = newSimGame(5);
    const s = g.state;
    s.player.name = 'Mei Lan';
    s.bodyRoad.realm = 5;
    g.chooseBloodline('willowmereReed');
    for (const c of AWAKEN_COST) addItem(s, c.itemId, c.qty);
    g.awakenBloodline();
    expect(foundBlocker(s)).toMatch(/Needs/);
    s.bodyRoad.realm = FOUND_REALM;
    s.bodyRoad.purity = FOUND_PURITY;
    expect(foundBlocker(s)).toMatch(/Needs \d+/);
    for (const c of FOUND_COST) addItem(s, c.itemId, c.qty);
    expect(foundBlocker(s)).toBeNull();
    expect(g.foundBloodline()).toBe(true);
    expect(traitBloodline(s)).toBe(FOUNDED_ID);
    expect(bloodlineDef(s, FOUNDED_ID)!.name).toBe('Mei bloodline');
    expect(bloodPurity(s)).toBe(FOUND_PURITY);
    expect(foundBlocker(s)).toMatch(/already/);

    endLife(g, 'voluntary');
    const next = rebirthState(s)!;
    expect(next.legacy.bodyRoad.founded!.name).toBe('Mei bloodline');
    expect(bloodlineChoices(next).some((b) => b.id === FOUNDED_ID)).toBe(true);
  });

  it('blends in up to two other bloodlines carried pure enough, each a half share of its trait (Zacksterkills)', () => {
    const g = newSimGame(5);
    const s = g.state;
    s.player.name = 'Mei Lan';
    s.bodyRoad.realm = 5;
    g.chooseBloodline('willowmereReed');
    for (const c of AWAKEN_COST) addItem(s, c.itemId, c.qty);
    g.awakenBloodline();
    s.bodyRoad.realm = FOUND_REALM;
    s.bodyRoad.purity = FOUND_PURITY;
    for (const c of FOUND_COST) addItem(s, c.itemId, c.qty);
    g.foundBloodline();
    const before = bloodlineDef(s, FOUNDED_ID)!.traitGifts;
    // Carried pure in past lives: the reed this life was founded on and another.
    s.legacy.bodyRoad.purity = { willowmereReed: FOUND_PURITY, thunderRoc: FOUND_PURITY, ironShellTortoise: 40 };
    expect(blendChoices(s).map((b) => b.id).sort()).toEqual(['thunderRoc', 'willowmereReed']);
    expect(blendBlocker(s, 'ironShellTortoise')).toMatch(/purity/);
    expect(blendBlocker(s, 'thunderRoc')).toMatch(/Needs/);
    for (const c of FOUND_COST) addItem(s, c.itemId, c.qty);
    expect(blendBloodline(g, 'thunderRoc')).toBe(true);
    const roc = BLOODLINE_BY_ID.thunderRoc.traitGifts;
    expect(bloodlineDef(s, FOUNDED_ID)!.traitGifts).toEqual(addGifts(before, scaleGifts(roc, BLEND_SHARE)));
    expect(blendChoices(s).some((b) => b.id === 'thunderRoc')).toBe(false);
    for (const c of FOUND_COST) addItem(s, c.itemId, c.qty);
    expect(blendBloodline(g, 'willowmereReed')).toBe(true);
    expect(blendBlocker(s, 'ironShellTortoise')).toMatch(new RegExp(`${BLEND_MAX} others`));
  });

  it('an older founded line has blended nothing', () => {
    const g = newSimGame(5);
    const raw = JSON.parse(JSON.stringify(g.state));
    raw.version = 157;
    raw.legacy.bodyRoad.founded = { name: 'Old bloodline', stance: 'mountain', modifiers: [], body: 'ordinary' };
    const back = deserialize(JSON.stringify(raw));
    expect(back.legacy.bodyRoad.founded!.blended).toEqual([]);
  });
});

describe('save 134', () => {
  it('a 133 save loads with no secret bodies, and a bloodline at the purity it already earned', () => {
    const g = newSimGame(1);
    const raw = g.state as unknown as { version: number; legacy: Record<string, unknown> & { bodyRoad: Record<string, unknown> }; bodyRoad: Record<string, unknown> };
    delete raw.legacy.secretBodies;
    delete raw.legacy.bodyRoad.purity;
    delete raw.legacy.bodyRoad.founded;
    delete raw.bodyRoad.purity;
    raw.bodyRoad.bloodline = 'thunderRoc';
    raw.bodyRoad.awakened = true;
    raw.version = 133;
    const back = deserialize(JSON.stringify(raw));
    expect(back.version).toBe(SAVE_VERSION);
    expect(back.legacy.secretBodies).toEqual([]);
    expect(back.legacy.bodyRoad.purity).toEqual({});
    expect(back.legacy.bodyRoad.founded).toBeNull();
    expect(back.bodyRoad.purity).toBe(30);
  });
});
