import { PHYSIQUES, TYRANTS_FRAME_ID } from '../data/roots';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { BOOK_BY_ID, BOOKS, SHELVES, type Source } from './books';
import type { Came, Page } from './page';
import { STEAM_HINTS } from './words';
import { BEAST_SPECIES, LIKED_DISH } from '../data/beasts';
import { MONSTERS, REGIONS } from '../data/combat';
import { FIRE_MODES, PACE_NAMES, PILL_GRADES, QUALITY_SKILLS, type FireMode } from '../data/crafting';
import { PACES, type PaceId } from '../data/cycles';
import { ALL_DAO_ORDER, daoOpen, DAOS, type DaoId } from '../data/daos';
import { CONSTELLATIONS, READING_BY_ID } from '../data/divination';
import { LANDMARKS } from '../data/explore';
import { CROP_BY_ID } from '../data/farming';
import { FISH, FISH_BY_ID, WATER_BY_ID } from '../data/fishing';
import { FESTIVALS, RIDDLES } from '../data/festivals';
import { GLOSSARY } from '../data/glossary';
import { HIDDEN_PLACE_BY_ID, HIDDEN_PLACES } from '../data/hiddenPlaces';
import { ITEMS } from '../data/items';
import { REGION_MAP } from '../data/map';
import { SECLUSION_TERMS, WALL_TERM, type SeclusionFocus } from '../data/seclusion';
import { ELDER_BY_ID, ELDERS } from '../data/sectElders';
import { SECT_BY_ID } from '../data/sects';
import { SETTLEMENT_BY_ID, SETTLEMENTS } from '../data/settlements';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { TERROR_BY_REGION, TERRORS } from '../data/terrors';
import { SEASONS } from '../data/time';
import type { SeasonId, SkillId } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { newSimGame } from '../engine/balance/sim';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { FOCUS } from '../ui/seclusionWords';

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
/** Been everywhere, found everything, held one of each. */
const travelled = (s: GameState) => {
  s.map.visited = REGION_MAP.map((r) => r.id);
  s.walk.landmarks = LANDMARKS.map((l) => l.id);
  s.roads.revealed = HIDDEN_PLACES.map((p) => p.id);
  s.roads.found = HIDDEN_PLACES.slice(0, 8).map((p) => p.id);
  for (const b of BEAST_SPECIES) s.codex.beasts[b.id] = 1;
  for (const id of Object.keys(ITEMS)) s.codex.items[id] = 1;
  s.wilds = { ...s.wilds!, terrors: Object.fromEntries(TERRORS.map((t, i) => [t.regionId, i % 2 ? { tracks: 1e6 } : { tracks: 0, slain: true }])) };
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
  fire: (id) => (id in FIRE_MODES && id in PACE_NAMES ? { names: ['The heat of the fire', 'The pace of the work', FIRE_MODES[id as FireMode].name], words: [FIRE_MODES[id as FireMode].description] } : null),
  grade: (id) => (PILL_GRADES.some((x) => x.id === id) ? { names: ['The grades of a pill'], words: [] } : null),
  pace: (id) => PACES[id as PaceId] && { names: [PACES[id as PaceId].name], words: [PACES[id as PaceId].description] },
  constellation: (id) => one(CONSTELLATIONS.find((x) => x.id === id), (x) => [x.name, x.description]),
  reading: (id) => one(READING_BY_ID[id], (x) => [x.name, x.text]),
  species: (id) => one(BEAST_SPECIES.find((x) => x.id === id), (x) => [x.name, x.description]),
  term: (id) => one([...SECLUSION_TERMS, WALL_TERM].find((x) => x.id === id), (x) => [x.name, x.description]),
  focus: (id) => one(FOCUS[id as SeclusionFocus], () => ['What a term is for']),
  dao: (id) => one(DAOS[id as DaoId], (x) => [x.name, x.description]),
  landmark: (id) => one(LANDMARKS.find((x) => x.id === id), (x) => [x.name, x.lore]),
  hidden: (id) => one(HIDDEN_PLACE_BY_ID[id], (x) => [x.name, x.hint, x.lore]),
  terror: (id) => one(TERROR_BY_REGION[id], (x) => [x.name, x.tale]),
  town: (id) => one(SETTLEMENT_BY_ID[id], (x) => [x.name, x.description]),
  sect: (id) => one(SECT_BY_ID[id], (x) => [x.name, x.motto]),
  elder: (id) => one(ELDER_BY_ID[id], (x) => [x.name, x.lines.map((l) => `“${l}”`).join(' ')]),
  feast: (id) => one(FESTIVALS.find((x) => x.id === id), (x) => [x.name, x.description]),
  riddle: (id) => one(RIDDLES[Number(id)], () => [`Riddles ${Math.floor(Number(id) / 5) * 5 + 1} to ${Math.floor(Number(id) / 5) * 5 + 5}`]),
};
/** A record that is there, by its name and then its words. */
function one<T>(x: T | undefined, read: (x: T) => string[]) {
  if (!x) return null;
  const [name, ...words] = read(x);
  return { names: [name], words };
}

/** The owner's approved words for a book, out of the document they read: its paragraphs, without the marks. */
const LORE = readFileSync('docs/world-plan/LORE-TO-READ.md', 'utf8').replace(/\r/g, '');
function approved(id: string): { title: string; words: string[] } {
  const part = LORE.slice(LORE.indexOf(`## book.${id}\n`)).split('Owner:')[0];
  return { title: /\*\*(.+?)\.?\*\*/.exec(part)![1], words: part.split('\n').filter((l) => /^> \S/.test(l)).map((l) => l.slice(2).replaceAll('*', '')) };
}

describe('the books of the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('asks for a kind of book first, then shows a shelf of eight titles at most', () => {
    // On the first day: only what is open, and what opens next.
    open();
    expect(speak().buttons.map((b) => b.id)).toEqual(expect.arrayContaining(['kind:teaching', 'kind:travel', 'kind:customs']));
    expect(read('kind:teaching').buttons.map((b) => b.label)).toEqual(['The First Hundred Breaths', 'The Apprentice’s Broom', 'A Word for Every Term', 'Of Qi and Turbulence', 'Back to your books']);
    expect(read('kind:customs').notes).toHaveLength(1);

    open((s) => { grown(4)(s); travelled(s); });
    const home = speak();
    expect(home.buttons.map((b) => b.label)).toEqual(SHELVES.map((k) => k.name));
    const titles: string[] = [];
    for (const b of home.buttons) {
      const shelf = read(b.id);
      const books = shelf.buttons.filter((x) => x.id !== 'home');
      expect(books.length, b.label).toBeLessThanOrEqual(8);
      expect(b.under).toBe(`${books.length} titles`);
      expect(shelf.notes, b.label).toEqual([]);
      expect(books.every((x) => x.under && x.can)).toBe(true);
      titles.push(...books.map((x) => x.label));
    }
    expect(titles).toHaveLength(35);
    expect(titles).toEqual(BOOKS.map((b) => b.title));
    expect(BOOKS.every((b) => b.kept)).toBe(true);
  });

  it('holds the six new books and the seven openings word for word as the owner approved them', () => {
    open((s) => { grown(4)(s); travelled(s); });
    for (const id of ['breaths', 'names', 'gate', 'shrine', 'broom', 'road']) {
      const { title, words } = approved(id);
      expect(words, id).toHaveLength(6);
      expect(read(`book:${id}:0`)).toMatchObject({ title, text: words, notes: [] });
    }
    expect(BOOKS.filter((b) => b.words)).toHaveLength(6);
    for (const id of ['marshfen', 'snow', 'stars', 'feeding', 'sealed', 'cauldron', 'turbulence']) {
      const { title, words } = approved(`intro.${id}`);
      expect(words, id).toHaveLength(1);
      expect(read(`book:${id}:0`), id).toMatchObject({ title, text: words });
      expect(read(`book:${id}:0`).buttons.length, id).toBeGreaterThan(1);
    }
    expect(BOOKS.filter((b) => b.opening)).toHaveLength(7);
  });

  it('draws every page of every book from records that exist, in their own words', () => {
    // From the first realm that opens them all to the end of the road, as a beginner and as a master.
    for (const [realm, xp] of [[4, 0], [4, 1e12], [20, 1e12], [41, 1e12]]) {
      const g = newSimGame(1);
      grown(realm, xp ? 99 : 1)(g.state);
      g.state.legacy.hiddenFound = Object.values(SKILL_ACTIONS).filter((a) => a.hidden).map((a) => a.id);
      g.state.roads.recipes = Object.values(SKILL_ACTIONS).filter((a) => a.lost).map((a) => a.id);
      travelled(g.state);
      if (!xp) g.state.codex.items = {};
      for (const book of BOOKS.filter((b) => !b.words)) {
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
      expect(page.buttons.map((b) => b.id)).toEqual([`kind:${BOOK_BY_ID[book].shelf}`]);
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

  it('tells nothing of the lands, beasts, Daos and terrors they have still to meet', () => {
    open(grown(4));
    const fresh = [...walk().values()].map(all).join('\n');
    const there = 'azureFoothills';
    for (const l of LANDMARKS) expect(fresh, l.id).not.toContain(l.lore);
    for (const p of HIDDEN_PLACES) for (const w of [p.name, p.hint, p.lore]) expect(fresh, p.id).not.toContain(w);
    for (const t of TERRORS) {
      expect(fresh, t.regionId).not.toContain(t.lair);
      if (t.regionId !== there) expect(fresh, t.regionId).not.toContain(t.tale);
    }
    for (const m of REGIONS.find((r) => r.id === 'venomJungle')!.monsters) expect(fresh, m).not.toContain(MONSTERS[m].description);
    for (const b of BEAST_SPECIES) if (LIKED_DISH[b.id]) expect(fresh, b.id).not.toContain(b.description);
    for (const id of ALL_DAO_ORDER) if (!daoOpen(4, id)) expect(fresh, id).not.toContain(DAOS[id].name);
    for (const f of FESTIVALS) for (const w of [f.food.description, f.realm.description, f.realm.guardian.name, f.keepsake.description]) expect(fresh, f.id).not.toContain(w);
    for (const e of ELDERS) if (e.sect !== 'azureCloud') expect(fresh, e.id).not.toContain(e.lines[0]);
    expect(read('book:marshfen:0').notes.join()).toContain('What grows in the Blackwind Marsh and the Ghostlight Fens is written here once you have been there.');

    // One step at a time: a map that marks a place gives its hint, as Steam has it, and being there its story.
    const [p] = HIDDEN_PLACES.filter((x) => STEAM_HINTS[x.id]);
    open((s) => { grown(4)(s); s.roads.revealed = [p.id]; s.map.visited.push('blackwindMarsh'); s.walk.landmarks = [LANDMARKS[0].id]; s.codex.beasts.jadeRabbit = 1; });
    expect(read(`page:rumours:${p.id}`).text).toEqual([STEAM_HINTS[p.id]]);
    expect(read(`page:stones:${LANDMARKS[0].id}`).text).toEqual([LANDMARKS[0].lore]);
    expect(all(read('page:marshbeasts:marshToad'))).toContain('Roams the Toad Shallows.');
    expect(read('book:marshbeasts:0').notes.join()).toContain('What roams in the Myriad Venom Jungle');
    expect(all(read('page:feeding:jadeRabbit'))).toContain(ITEMS[LIKED_DISH.jadeRabbit].name);
    expect(all(read('page:marshfen:gather_bloodvine'))).toContain('Grows in the Blackwind Marsh');
  });

  it('asks thirty riddles and answers none', () => {
    open((s) => { grown(4)(s); travelled(s); });
    const leaves = read('book:riddles:0').buttons.filter((b) => b.id.startsWith('page:')).map((b) => read(b.id));
    const told = JSON.stringify(leaves);
    for (const r of RIDDLES) {
      expect(told).toContain(r.text);
      for (const a of r.answers) expect(told, r.id).not.toContain(a);
    }
    expect(leaves.flatMap((l) => l.notes)).toHaveLength(30);
    // A riddle's id is its answer too, so no button carries one.
    const ids = leaves.flatMap((l) => l.buttons.flatMap((b) => b.id.split(':')));
    for (const r of RIDDLES) expect(ids).not.toContain(r.id);
  });

  it('says the rules as they stand for the reader: a heat’s ruin, a door broken early, turbulence now', () => {
    open((s) => { grown(2)(s); s.circulation.turbulence = 37; });
    expect(all(read('page:turbulence:turbulence'))).toContain('Yours stands at 37.');
    expect(all(read('page:cauldron:fierce'))).toContain('15% of batches are ruined by it.');
    expect(all(read('page:cauldron:gentle'))).toContain('It ruins nothing.');
    expect(all(read('page:sealed:aims'))).not.toContain(FOCUS.soul.name);
    // Salvage the Prototype: a Fierce fire ruins less, whatever heat the furnace is set to now.
    // The body is given: one is born with it by chance, and a Tyrant’s Frame keeps the Soul Road shut.
    const later = (body: string) => open((s) => { grown(8)(s); s.player.physique = body; s.legacy.perks.salvagePrototype = 1; s.crafting.fireMode = 'steady'; });
    later(TYRANTS_FRAME_ID);
    expect(all(read('page:sealed:aims'))).not.toContain(FOCUS.soul.name);
    later(PHYSIQUES.find((p) => p.id !== TYRANTS_FRAME_ID)!.id);
    expect(all(read('page:cauldron:fierce'))).toMatch(/[1-9]\d*% of batches are ruined/);
    expect(all(read('page:cauldron:fierce'))).not.toContain('15%');
    expect(all(read('page:sealed:aims'))).toContain(FOCUS.soul.name);
    expect(read('book:towns:0').buttons.length + read('book:towns:1').buttons.length - 4).toBe(SETTLEMENTS.filter((t) => !['ascensionGate', 'jadeCourt', 'kingsHunt'].includes(t.regionId)).length);
  });

  it('gives nothing, takes nothing and writes nothing, however much is read', () => {
    open(grown(4));
    const before = steam.stateJson();
    walk();
    for (const bad of ['', 'kind', 'kind:', 'kind:no', 'kind:constructor', 'kind:NaN', 'book:names:7', 'book:names:NaN', 'page:names:0', 'page:riddles:shadow', 'book', 'book:', 'book:no:0', 'book:constructor:0', 'book:ores:-3', 'book:ores:NaN', 'book:ores:1e9', 'book:ores:0.5', 'page:ores', 'page:ores:no', 'page:no:mine_iron', 'take:1:herbs']) {
      expect(answer(bad)).toMatchObject({ toast: '', says: '' });
      expect(read(bad).buttons.length).toBeGreaterThan(0);
    }
    expect(steam.stateJson()).toBe(before);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud')!.bank).toEqual(state().bank);
  });

  it('has only pages that fit the screen and say everything in letters', () => {
    const far = (realm: number) => (s: GameState) => { grown(realm, 99)(s); travelled(s); };
    for (const [change, least] of [[() => {}, 15], [grown(4), 150], [far(4), 350], [far(20), 400]] as const) {
      open(change);
      const pages = walk();
      expect(pages.size).toBeGreaterThan(least);
      for (const [id, p] of pages) {
        expect(p.buttons.length, id).toBeLessThanOrEqual(12);
        expect(new Set(p.buttons.map((b) => b.id)).size, id).toBe(p.buttons.length);
        expect(p.notes.length, id).toBeLessThanOrEqual(8);
        expect([...p.text, ...p.notes].join(' ').length, id).toBeLessThan(900);
        expect(all(p), id).not.toMatch(/undefined|NaN|\[object|\.\.|\p{Extended_Pictographic}/u);
      }
    }
  }, 240_000);
});
