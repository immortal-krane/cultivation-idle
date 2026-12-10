import { describe, expect, it } from 'vitest';
import { REALMS, realmTitle } from './realms';
import { actionsForSkill } from './skills';
import { UNLOCKS, UNLOCK_BY_KEY } from './unlocks';
import { MASTERS, TAKE_DISCIPLE_REALM } from './lineage';
import { canTakeDisciples, masterBlocker } from '../engine/systems/lineage';
import type { SkillId } from './types';
import { createInitialState, type GameState } from '../engine/state';
import { skillLevel } from '../engine/systems/skills';
import { beginTutorial, isUnlocked, pendingReveals, seedTutorial, unlockedKeys } from '../engine/systems/tutorial';

/**
 * The reveal table, checked against the game rather than against itself.
 *
 * Hiding pages is the single riskiest change this UI has taken: get a condition wrong and a
 * player is locked out of part of the game they paid attention for, with nothing on screen to
 * tell them why. So every claim the table makes is measured here:
 *
 * - nothing in the router is missing a rule, and nothing is permanently hidden;
 * - no profession arrives before it has a recipe you can actually perform, read off the recipe
 *   data rather than off the realm numbers written in the table;
 * - a reveal never un-reveals, including through rebirth;
 * - an existing save is not greeted with a wall of announcements.
 */

/** Every `{ id: '…' }` in App's Page union, read from the source so it cannot drift. */
const APP = import.meta.glob('../App.tsx', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
const SKILL_PAGE = import.meta.glob('../ui/pages/SkillPage.tsx', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

/**
 * Professions whose page is a panel rather than a list of recipes.
 *
 * Farming has no recipes at all — its content is the plot grid — so "it has a recipe you can
 * perform" is the wrong question to ask of it. Read from SkillPage rather than listed here, so
 * that a panel added or removed moves this set with it.
 */
function skillsWithPanels(): Set<string> {
  const source = Object.values(SKILL_PAGE)[0];
  return new Set([...source.matchAll(/skill === '(\w+)'/g)].map((m) => m[1]));
}

function routerPageIds(): string[] {
  const source = Object.values(APP)[0];
  const union = source.slice(source.indexOf('export type Page ='), source.indexOf('function pageKey'));
  return [...new Set([...union.matchAll(/\{ id: '(\w+)'/g)].map((m) => m[1]))];
}

/** The table's conditions as written, so a test that swaps one out can put it back. */
const ORIGINAL: Record<string, ((s: GameState) => boolean) | null> = Object.fromEntries(
  UNLOCKS.map((u) => [u.key, u.when]),
);

function fresh(): GameState {
  const s = createInitialState(1, 0);
  s.created = true;
  return s;
}

/** A cultivator who has done everything: the end state every rule must eventually admit. */
function ascended(): GameState {
  const s = fresh();
  s.player.realm = REALMS.length - 1;
  s.player.stage = REALMS[s.player.realm].stageNames.length - 1;
  s.sect.id = 'azureCloud';
  s.ownSect.founded = true;
  s.legacy.lives = 3;
  s.bank = { spirit_grass: 1 };
  for (const key of ['cycles', 'opportunitiesFound', 'kills']) s.stats[key] = 10_000;
  for (const id of Object.keys(s.skills) as SkillId[]) s.skills[id].xp = 1e9;
  return s;
}

/**
 * The lowest realm at which a rule first admits the player, measured by probing rather than by
 * reading the number out of the table. A rule that never admits anybody returns null.
 */
function unlockRealm(key: string): number | null {
  const u = UNLOCK_BY_KEY[key];
  if (!u || u.when === null) return 0;
  for (let r = 0; r < REALMS.length; r++) {
    const s = ascended();
    s.player.realm = r;
    s.player.stage = REALMS[r].stageNames.length - 1;
    if (u.when(s)) return r;
  }
  return null;
}

describe('the reveal table', () => {
  it('reads App.tsx at all, so nothing below passes by looking at nothing', () => {
    const ids = routerPageIds();
    expect(ids.length).toBeGreaterThan(20);
    expect(ids).toContain('cultivation');
    expect(ids).toContain('skill');
  });

  it('has a rule for every page the router can show', () => {
    const missing = routerPageIds()
      .filter((id) => id !== 'skill') // skill pages are keyed per profession, checked below
      .filter((id) => !UNLOCK_BY_KEY[id]);
    expect(missing, 'pages the router can reach that nothing ever reveals').toEqual([]);
  });

  it('has a rule for every profession', () => {
    const s = fresh();
    const missing = (Object.keys(s.skills) as SkillId[]).filter((id) => !UNLOCK_BY_KEY[`skill:${id}`]);
    expect(missing).toEqual([]);
  });

  it('opens everything to a cultivator who has done everything', () => {
    const s = ascended();
    const shut = UNLOCKS.filter((u) => !(u.when === null || u.when(s))).map((u) => u.key);
    expect(shut, 'pages nobody can ever reach').toEqual([]);
  });

  it('opens five things, and only five, to somebody who has just started', () => {
    const s = fresh();
    // The opening sequence is written for these. If the count changes, its copy is wrong.
    expect(unlockedKeys(s)).toEqual(['cultivation', 'character', 'settings', 'guide', 'legal']);
  });

  it('reads SkillPage at all, so the panel exemption below is not a blanket one', () => {
    const panels = skillsWithPanels();
    expect(panels.size).toBeGreaterThan(2);
    expect(panels.has('farming'), 'the farm plot panel was not found').toBe(true);
    expect(panels.has('herbGathering'), 'herb gathering has no panel and must not be exempt').toBe(false);
  });

  it('never reveals a profession you cannot yet do anything in', () => {
    const s = fresh();
    const panels = skillsWithPanels();
    const empty: string[] = [];
    for (const id of Object.keys(s.skills) as SkillId[]) {
      const realm = unlockRealm(`skill:${id}`);
      expect(realm, `${id} is revealed by a rule nobody can satisfy`).not.toBeNull();
      // A page whose content is a panel is never empty, whatever its recipe list says.
      if (panels.has(id)) continue;
      // What the player can actually start with, the moment the page appears: a fresh skill, and
      // whatever realm the rule admitted them at.
      const level = skillLevel(fresh(), id);
      const doable = actionsForSkill(id).filter((a) => a.level <= level && (a.realmReq ?? 0) <= realm!);
      if (doable.length === 0) empty.push(`${id} opens at realm ${realm} with nothing to do (skill level ${level})`);
    }
    expect(empty, 'professions revealed as empty pages').toEqual([]);
  });

  it('cannot reveal a page before the one it depends on', () => {
    // `needs` is enforced by isUnlocked, so the interesting failure is a broken graph: a name
    // that does not exist, or a cycle, either of which would silently hide a page for good.
    const cycles: string[] = [];
    const unknown: string[] = [];
    for (const u of UNLOCKS) {
      for (const need of u.needs ?? []) {
        if (!UNLOCK_BY_KEY[need]) unknown.push(`${u.key} needs ${need}, which nothing defines`);
      }
      // Walk upwards from each page; a cycle is a key seen twice on one path.
      const seen = new Set<string>();
      const walk = (key: string, path: string[]): void => {
        if (seen.has(key)) return;
        seen.add(key);
        for (const need of UNLOCK_BY_KEY[key]?.needs ?? []) {
          if (path.includes(need)) cycles.push([...path, need].join(' -> '));
          else walk(need, [...path, need]);
        }
      };
      walk(u.key, [u.key]);
    }
    expect(unknown, 'dependencies naming a page that does not exist').toEqual([]);
    expect(cycles, 'pages that depend on each other and so can never open').toEqual([]);

    // And the ones that matter, asserted by behaviour rather than by reading the table: a state
    // that satisfies the later page's own condition but not the earlier page's keeps it shut.
    const pairs: [string, string][] = [
      ['martial', 'sect'],
      ['ownSect', 'sect'],
      ['techniques', 'combat'],
      ['skill:alchemy', 'skill:herbGathering'],
      ['skill:forging', 'skill:mining'],
      ['skill:talismans', 'skill:woodcutting'],
      ['skill:puppetry', 'skill:woodcutting'],
      ['gu', 'skill:beastTaming'],
    ];
    for (const [later, earlier] of pairs) {
      const s = ascended();
      s.tutorial.announced = [];
      // Shut the earlier page by hand and confirm the later one closes with it.
      const before = isUnlocked(s, later);
      expect(before, `${later} does not open even to a cultivator who has done everything`).toBe(true);
      UNLOCK_BY_KEY[earlier].when = () => false;
      try {
        expect(isUnlocked(s, later), `${later} opens while ${earlier} is still shut`).toBe(false);
      } finally {
        UNLOCK_BY_KEY[earlier].when = ORIGINAL[earlier];
      }
    }
  });

});

describe('a reveal is permanent', () => {
  it('survives losing the realm that earned it', () => {
    const s = ascended();
    s.tutorial.announced = unlockedKeys(s);
    // Rebirth: realm back to zero, tutorial state carried across. See rebirthState.
    s.player.realm = 0;
    s.player.stage = 0;
    s.sect.id = null;
    for (const key of Object.keys(UNLOCK_BY_KEY)) {
      expect(isUnlocked(s, key), `${key} closed again after rebirth`).toBe(true);
    }
  });

  it('greets an existing save with nothing at all', () => {
    const s = ascended();
    seedTutorial(s);
    expect(pendingReveals(s), 'an existing save is handed a wall of announcements').toEqual([]);
    expect(s.tutorial.opened, 'an existing save is made to sit through the opening').toBe(true);
  });

  it('greets a new character with the opening and nothing else', () => {
    const s = fresh();
    s.created = false; // not yet through character creation
    seedTutorial(s);
    expect(s.tutorial.opened).toBe(false);
    expect(s.tutorial.announced).toEqual([]);
  });

  it('announces each page once and then stops', () => {
    const s = fresh();
    beginTutorial(s);
    s.tutorial.opened = true;
    // A new cultivator who has been playing a little: the first batch beyond the opening four.
    s.stats.cycles = 5;
    s.bank = { spirit_grass: 1 };
    const first = pendingReveals(s).map((u) => u.key);
    expect(first.length).toBeGreaterThan(0);
    s.tutorial.announced = [...s.tutorial.announced, ...first];
    expect(pendingReveals(s)).toEqual([]);

    // Then a breakthrough, which should bring a second batch and no repeats of the first.
    s.player.realm = 1;
    const second = pendingReveals(s).map((u) => u.key);
    expect(second.length).toBeGreaterThan(0);
    expect(second.filter((k) => first.includes(k)), 'a page announced twice').toEqual([]);
  });
});

describe('what a page says opens it', () => {
  // The requirement is shown to the player (the reveal cards, and the next-goal line's "then").
  // It was once written by hand, a stage behind the rule on every stage-based page. So for every
  // page whose requirement names a realm and level, a cultivator at exactly that level must meet
  // the rule, and one stage before it must not.
  const at = (realm: number, stage: number): GameState => {
    const s = createInitialState(1, 0);
    s.player.realm = realm;
    s.player.stage = stage;
    return s;
  };
  const cases = UNLOCKS.flatMap((u) => {
    // "Reach Grade 2 · Qi Refining, Level 3": the realm's title, then its stage by the name the
    // realm gives it ("Level 3" early on, "Middle Stage" from Core Formation).
    const m = /^Reach (.+?)(?:, (.+))?$/.exec(u.requirement);
    const realm = m ? REALMS.findIndex((r) => realmTitle(r.index) === m[1]) : -1;
    const stage = realm >= 0 && m![2] ? REALMS[realm].stageNames.indexOf(m![2]) : 0;
    return u.when && realm >= 0 && stage >= 0 ? [{ u, realm, stage }] : [];
  });

  it('covers the pages whose requirement is a realm and level', () => {
    expect(cases.length).toBeGreaterThan(10);
    // Every requirement that names a realm is in that list: one worded some other way ("Qi
    // Refining, third stage") would otherwise slip past this test unchecked.
    const named = UNLOCKS.filter((u) => /^Reach [A-Z]/.test(u.requirement)).map((u) => u.name);
    expect(named.filter((n) => !cases.some((c) => c.u.name === n)), 'requirements naming a realm in a form this test cannot read').toEqual([]);
  });

  it.each(cases.map((c) => [c.u.name, c] as const))('%s opens at exactly the level it names', (_, { u, realm, stage }) => {
    expect(u.when!(at(realm, stage)), `${u.name}: not open at the level it names`).toBe(true);
    const before = stage > 0 ? at(realm, stage - 1) : at(realm - 1, REALMS[realm - 1].stageNames.length - 1);
    expect(u.when!(before), `${u.name}: already open a stage before the level it names`).toBe(false);
  });
});

describe('a page\'s first step is one the player can take', () => {
  // Foundations audit, 8 Dec 2026: Master & Disciples opened at Foundation saying "Take a
  // disciple", which waits for Nascent Soul; and Universe called Dao Ancestor "past the last realm".
  it('Master & Disciples asks for a master first, and names when disciples come', () => {
    const s = createInitialState(1, 0);
    s.player.realm = 2;
    s.player.stage = 4;
    expect(UNLOCK_BY_KEY.lineage.when?.(s)).toBe(true);
    expect(canTakeDisciples(s)).toBe(false);
    expect(MASTERS.some((m) => masterBlocker(s, m.id) === null)).toBe(true);
    expect(UNLOCK_BY_KEY.lineage.first).toMatch(/^Find a master/);
    expect(UNLOCK_BY_KEY.lineage.first).toContain(realmTitle(TAKE_DISCIPLE_REALM));
  });

  it('Universe names Dao Ancestor, not the last realm', () => {
    expect(UNLOCK_BY_KEY.universe.blurb).not.toMatch(/last realm/i);
    expect(UNLOCK_BY_KEY.universe.blurb).toContain(REALMS[17].name);
  });
});

describe('pages that open together', () => {
  // Foundations audit, 8 Dec 2026: Dao, the galaxy and Alchemy arrived as one card at Qi Refining
  // Level 4. The galaxy is open with Dao, and its card waits for a Dao you have begun.
  it('the Three Thousand is open with Dao, and announced once a Dao is under way', () => {
    const s = createInitialState(1, 0);
    s.created = true;
    s.player.realm = 1;
    s.player.stage = 3;
    seedTutorial(s);
    s.tutorial.announced = [];
    expect(isUnlocked(s, 'galaxy')).toBe(true);
    expect(pendingReveals(s).map((u) => u.key)).toContain('dao');
    expect(pendingReveals(s).map((u) => u.key)).not.toContain('galaxy');
    const first = Object.keys(s.daos)[0] as keyof typeof s.daos;
    s.daos[first] = { ...s.daos[first]!, percent: 1 };
    expect(pendingReveals(s).map((u) => u.key)).toContain('galaxy');
  });

  it('the Martial Stage and Fellow Daoists say which is the world and which is other players', () => {
    expect(UNLOCK_BY_KEY.martial.blurb).toContain('not other players');
    expect(UNLOCK_BY_KEY.daoists.blurb).toMatch(/^Other players/);
  });
});
