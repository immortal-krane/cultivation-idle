import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { BOOKS, type Source } from './books';
import type { Came, Page } from './page';
import { MONSTERS } from '../data/combat';
import { FIRE_MODES, PACE_NAMES, QUALITY_SKILLS } from '../data/crafting';
import { CROP_BY_ID } from '../data/farming';
import { FISH, FISH_BY_ID, WATER_BY_ID } from '../data/fishing';
import { GLOSSARY } from '../data/glossary';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { SEASONS } from '../data/time';
import type { SeasonId, SkillId } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { newSimGame } from '../engine/balance/sim';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';

// The books of the Steam world, read as the client reads them. Text in, text out; the state is read only to see that nothing
// came of it.

const speak = () => (JSON.parse(steam.speak('self', 'read')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'read', button)) as Came;
const read = (button: string) => answer(button).page!;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const all = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  change(s);
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
/** Far enough on that every book opens. */
const grown = (realm: number, level = 1) => (s: GameState) => {
  s.player.realm = realm;
  s.player.stage = 3;
  s.stats.cycles = 10;
  for (const k of Object.keys(s.skills) as SkillId[]) s.skills[k].xp = level > 1 ? 1e12 : 0;
};
/** Every page there is, from the shelf on. */
function walk(): Map<string, Page> {
  const pages = new Map<string, Page>([['home', speak()]]);
  const queue = [...pages.get('home')!.buttons];
  while (queue.length) {
    const b = queue.shift()!;
    if (pages.has(b.id)) continue;
    const page = read(b.id);
    pages.set(b.id, page);
    queue.push(...page.buttons);
  }
  return pages;
}

/** Each table of the game's a page may be drawn from: the name a record goes by, and its own words. */
const RECORDS: Record<Source, (id: string) => { names: string[]; words: string[] } | null> = {
  skill: (id) => SKILLS[id as SkillId] && { names: [SKILLS[id as SkillId].name], words: [SKILLS[id as SkillId].description] },
  action: (id) => SKILL_ACTIONS[id] && { names: [SKILL_ACTIONS[id].name], words: [] },
  item: (id) => ITEMS[id] && { names: [ITEMS[id].name], words: [ITEMS[id].description] },
  crop: (id) => CROP_BY_ID[id] && { names: [CROP_BY_ID[id].name], words: [] },
  season: (id) => SEASONS[id as SeasonId] && { names: [SEASONS[id as SeasonId].name], words: [SEASONS[id as SeasonId].description] },
  water: (id) => WATER_BY_ID[id] && { names: [WATER_BY_ID[id].name], words: [] },
  fish: (id) => FISH_BY_ID[id] && { names: [FISH_BY_ID[id].name], words: [] },
  monster: (id) => MONSTERS[id] && { names: [MONSTERS[id].name], words: [MONSTERS[id].description] },
  glossary: (id) => (id in GLOSSARY ? { names: [GLOSSARY[id as keyof typeof GLOSSARY].term], words: [GLOSSARY[id as keyof typeof GLOSSARY].text] } : null),
  fire: (id) => (id in FIRE_MODES && id in PACE_NAMES ? { names: ['The heat of the fire', 'The pace of the work'], words: [] } : null),
};

describe('the books of the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('lists ten titles with what each holds and the kind of place that will keep it', () => {
    open();
    const home = speak();
    expect(home.buttons.map((b) => b.label)).toEqual(BOOKS.map((b) => b.title));
    expect(home.buttons).toHaveLength(10);
    expect(home.buttons.every((b) => b.under && b.can)).toBe(true);
    expect(BOOKS.every((b) => b.kept)).toBe(true);
  });

  it('draws every page of every book from records that exist, in their own words', () => {
    // From the first realm that opens them all to the end of the road, as a beginner and as a master.
    for (const [realm, xp] of [[4, 0], [4, 1e12], [20, 1e12], [41, 1e12]]) {
      const g = newSimGame(1);
      grown(realm, xp ? 99 : 1)(g.state);
      g.state.legacy.hiddenFound = Object.values(SKILL_ACTIONS).filter((a) => a.hidden).map((a) => a.id);
      g.state.roads.recipes = Object.values(SKILL_ACTIONS).filter((a) => a.lost).map((a) => a.id);
      for (const id of Object.keys(ITEMS)) if (xp) g.state.codex.items[id] = 1;
      for (const book of BOOKS) {
        const entries = book.entries(g);
        expect(entries.length, book.title).toBeGreaterThan(0);
        expect(new Set(entries.map((e) => e.id)).size, book.title).toBe(entries.length);
        for (const e of entries) {
          const records = e.of.map((o) => RECORDS[o.from](o.id));
          expect(records.length, e.id).toBeGreaterThan(0);
          expect(records.every(Boolean), `${book.title}: ${e.id}`).toBe(true);
          expect(records.flatMap((r) => r!.names), e.id).toContain(e.name);
          if (e.quote) expect(records.flatMap((r) => r!.words), e.id).toContain(e.quote);
          expect(e.quote || e.facts.length, e.id).toBeTruthy();
        }
      }
    }
  });

  it('gives each craft primer a tool and the first recipes only', () => {
    const g = newSimGame(1);
    grown(4)(g.state);
    for (const id of ['pills', 'forge', 'talismans', 'arrays']) {
      const book = BOOKS.find((b) => b.id === id)!;
      const skill = book.page.slice(6) as SkillId;
      expect(book.entries(g)[0].facts[0]).toContain(QUALITY_SKILLS[skill]);
      for (const e of book.entries(g).slice(3)) expect([SKILL_ACTIONS[e.id].skill, SKILL_ACTIONS[e.id].realmReq], e.id).toEqual([skill, undefined]);
    }
  });

  it('is shut with the website’s own page, and says when that opens', () => {
    open((s) => (s.stats.cycles = 10));
    expect(read('book:herbs:0').buttons[0].id).toBe('page:herbs:gather_spirit_grass');
    for (const [book, entry] of [['pills', 'brew_qi_gathering'], ['crops', 'spiritRice']]) {
      const page = read(`book:${book}:0`);
      expect(page.notes.join()).toContain(UNLOCK_BY_KEY[BOOKS.find((b) => b.id === book)!.page].requirement);
      expect(page.buttons.map((b) => b.id)).toEqual(['home']);
      expect(read(`page:${book}:${entry}`)).toEqual(page);
    }
  });

  it('turns to the next entry, back, and to the page of the contents it stands on', () => {
    open(grown(4));
    const contents = read('book:ores:1');
    const first = read(contents.buttons[0].id);
    const next = first.buttons.find((b) => b.label.startsWith('Next'))!;
    expect(next.id).toBe(contents.buttons[1].id);
    expect(read(next.id).buttons.find((b) => b.label.startsWith('Before it'))!.id).toBe(contents.buttons[0].id);
    expect(read(first.buttons.find((b) => b.label === 'Contents')!.id)).toEqual(contents);
  });

  it('tells nothing the website keeps back: a recipe’s makings, a lost or hidden recipe, a land, a fish, a rare drop', () => {
    open(grown(4));
    const fresh = [...walk().values()].map(all).join('\n');
    // Above their level: its name and what it asks, not what goes into it.
    const roast = all(read('page:dishes:cook_roast_meat'));
    expect(roast).toContain('Asks for Spirit Cuisine level 5');
    expect(roast).not.toMatch(/Takes|Heals/);
    expect(roast).not.toContain(ITEMS.roast_beast_meat.description);
    for (const a of Object.values(SKILL_ACTIONS)) if (a.lost || a.hidden) expect(fresh, a.id).not.toContain(a.name);
    for (const f of FISH) expect(all(read('book:fish:0')) + all(read(`page:fish:${f.id}`)), f.id).not.toContain(f.name);
    expect(all(read('page:ores:mine_iron'))).toContain('Found in the Azure Cloud Foothills. There is more in lands you have not been to.');
    expect(all(read('page:ores:mine_iron'))).not.toMatch(/Marsh|Red Dust/);
    expect(all(read('page:beasts:spiritRabbit'))).not.toContain(ITEMS.egg_jadeRabbit.name);

    // And writes it in once the website would.
    open((s) => {
      grown(4, 99)(s);
      s.map.visited.push('blackwindMarsh');
      s.stats.kill_spiritRabbit = 60;
      s.fishing = { book: { fish_stream_bait_worms: ['stream_minnow'] }, pond: null };
      s.legacy.hiddenFound = ['hidden_bone_broth'];
    });
    expect(all(read('page:dishes:cook_roast_meat'))).toContain(`Takes 1 ${ITEMS.beast_meat.name}.`);
    expect(all(read('page:ores:mine_iron'))).toContain('the Azure Cloud Foothills and the Blackwind Marsh');
    expect(all(read('page:beasts:spiritRabbit'))).toMatch(/You have brought down 60\. Your lore of it is “Studied”/);
    expect(all(read('page:fish:stream_minnow'))).toContain('It has taken your Spirit Worms.');
    expect(all(read('book:fish:0'))).toContain('1 of its 10 fish is written up');
    expect(all(read('page:dishes:hidden_bone_broth'))).toContain(ITEMS.bone_broth.name);
  });

  it('gives nothing, takes nothing and writes nothing, however much is read', () => {
    open(grown(4));
    const before = steam.stateJson();
    walk();
    for (const bad of ['', 'book', 'book:', 'book:no:0', 'book:constructor:0', 'book:ores:-3', 'book:ores:NaN', 'book:ores:1e9', 'book:ores:0.5', 'page:ores', 'page:ores:no', 'page:no:mine_iron', 'take:1:herbs']) {
      expect(answer(bad)).toMatchObject({ toast: '', says: '' });
      expect(read(bad).buttons.length).toBeGreaterThan(0);
    }
    expect(steam.stateJson()).toBe(before);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud')!.bank).toEqual(state().bank);
  });

  it('has only pages that fit the screen and say everything in letters', () => {
    for (const change of [() => {}, grown(4), grown(4, 99), grown(20, 99)]) {
      open(change);
      for (const [id, p] of walk()) {
        expect(p.buttons.length, id).toBeLessThanOrEqual(12);
        expect(new Set(p.buttons.map((b) => b.id)).size, id).toBe(p.buttons.length);
        expect(p.notes.length, id).toBeLessThanOrEqual(8);
        expect([...p.text, ...p.notes].join(' ').length, id).toBeLessThan(900);
        expect(all(p), id).not.toMatch(/undefined|NaN|\[object|\.\.|\p{Extended_Pictographic}/u);
      }
    }
  }, 60_000);
});
