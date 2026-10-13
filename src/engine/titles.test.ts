import { describe, expect, it } from 'vitest';
import { ACHIEVEMENT_BY_ID, ACHIEVEMENTS } from '../data/achievements';
import { earnedTitles, titleName, TITLE_BY_ID, TITLES, wornTitle } from '../data/titles';
import { TITLE_LINES, titleLineFor } from '../world3d/talk';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { checkAchievements } from './systems/achievements';
import { rebirthState } from './systems/legacy';

// Titles (data/titles.ts) and the achievements that earn them, from a player's suggestion.

function game(): Game {
  const g = new Game(createInitialState(9, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return g;
}

describe('titles', () => {
  it('each is earned by a real achievement, and no two share a name', () => {
    expect(TITLES.length).toBeGreaterThanOrEqual(40);
    for (const t of TITLES) expect(ACHIEVEMENT_BY_ID[t.id], t.id).toBeDefined();
    const names = TITLES.map((t) => t.names[0]);
    expect(new Set(names).size).toBe(names.length);
  });

  it('reads after "the", and has a woman’s name where it needs one', () => {
    for (const t of TITLES) for (const n of t.names) expect(n, t.id).not.toMatch(/^the /i);
    expect(titleName('fullHall', 'male')).toBe('Patriarch');
    expect(titleName('fullHall', 'female')).toBe('Matriarch');
    expect(titleName('regicide', 'female')).toBe('Kingslayer');
  });

  it('can be worn only once earned, and is worn by name', () => {
    const g = game();
    g.setTitle('regicide');
    expect(g.state.player.title).toBeNull();
    g.state.stats.hunted_moonshadowWolfKing = 1;
    checkAchievements(g);
    expect(earnedTitles(g.state).map((t) => t.id)).toContain('regicide');
    g.setTitle('regicide');
    expect(wornTitle(g.state)).toBe('Kingslayer');
    g.setTitle(null);
    expect(wornTitle(g.state)).toBeNull();
  });

  it('says so in the chronicle when an achievement earns one', () => {
    const g = game();
    g.state.stats.hunted_moonshadowWolfKing = 1;
    checkAchievements(g);
    expect(g.state.log.some((e) => e.text.includes('the title Kingslayer'))).toBe(true);
  });

  it('is kept through rebirth, as the achievement is', () => {
    const g = game();
    g.state.legacy.achievements.regicide = 1;
    g.state.player.title = 'regicide';
    g.state.legacy.ending = { realm: 3, stage: 0, cause: 'voluntary', imprints: 1, endedAt: 1 } as never;
    const next = rebirthState(g.state)!;
    expect(next.player.title).toBe('regicide');
  });

  it('a save from before titles loads wearing none', () => {
    const raw = JSON.parse(serialize(createInitialState(3, 0)));
    raw.version = 35;
    delete raw.player.title;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.player.title).toBeNull();
  });

  it('some days, someone in town knows you by it; never with no title', () => {
    expect(titleLineFor(null, 3, 0)).toBeNull();
    const days = Array.from({ length: 30 }, (_, d) => titleLineFor('Kingslayer', d, 5));
    expect(days.filter(Boolean).length).toBe(10);
    for (const line of days.filter(Boolean)) expect(line).toMatch(/[Tt]he Kingslayer/);
    expect(TITLE_LINES.length).toBeGreaterThanOrEqual(5);
  });
});

describe('the new achievements', () => {
  it('every one reads a fresh cultivator without throwing, and none is earned at the start', () => {
    const g = game();
    for (const a of ACHIEVEMENTS) {
      const [value, target] = a.progress(g.state);
      expect(Number.isFinite(value), a.id).toBe(true);
      expect(target, a.id).toBeGreaterThan(0);
    }
    expect(checkAchievements(g)).toEqual([]);
  });

  it('the realms run all the way to Dao Ancestor', () => {
    expect(ACHIEVEMENT_BY_ID.realmDaoAncestor).toBeDefined();
    expect(TITLE_BY_ID.realmDaoAncestor.names[0]).toBe('Ascendant');
    const g = game();
    g.state.legacy.highestRealm = 17;
    const got = checkAchievements(g);
    expect(got).toContain('realmSevering');
    expect(got).toContain('realmDaoAncestor');
  });

  it('your sect: founding it, filling its hall, and holding its gate', () => {
    const g = game();
    const s = g.state;
    s.ownSect.founded = true;
    s.ownSect.raidsWon = 10;
    s.ownSect.disciples = Array.from({ length: 20 }, (_, i) => ({ uid: i, realm: i === 0 ? 5 : 1 }) as never);
    const got = checkAchievements(g);
    for (const id of ['sectFounded', 'fullHall', 'raids10', 'discipleSevering']) expect(got, id).toContain(id);
  });

  it('credits what an old save has already done, where the save keeps it', () => {
    const g = game();
    g.state.ownSect.founded = true;
    g.state.ownSect.relations = { azureCloud: { regard: 70, pact: 'ally', giftDay: -1, strikeDay: -1, wins: 0 }, nineStar: { regard: 70, pact: 'ally', giftDay: -1, strikeDay: -1, wins: 0 } };
    expect(checkAchievements(g)).toContain('alliances');
  });
});
