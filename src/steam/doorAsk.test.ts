import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { BANKS } from './doorAsk';
import type { Came, Page } from './page';
import { MONSTERS, REGIONS } from '../data/combat';
import { GATHER_BY_REGION, LANDMARKS, SECRETS, SPOTS_PER_REGION, spotAction } from '../data/explore';
import { CROPS } from '../data/farming';
import { FISH_BY_ID, WATER_BY_ID } from '../data/fishing';
import { HUNTING_GROUNDS } from '../data/hunt';
import { itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { REGION_MAP_BY_ID } from '../data/map';
import { HIDDEN_PLACES } from '../data/hiddenPlaces';
import { SETTLEMENT_BY_REGION } from '../data/settlements';
import { SKILL_ACTIONS, SKILL_ORDER, SKILLS } from '../data/skills';
import { TERROR_BY_REGION } from '../data/terrors';
import { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { regionGatherBonus } from '../engine/systems/map';
import { stallsHere } from '../engine/systems/settlement';
import { boardFor } from '../engine/systems/wilds';
import { xpForLevel } from '../engine/xp';

// "Ask where something is found", asked at a counter as the client asks it. What matters is that the keeper is never wrong and
// never tells what the website keeps to itself, so every answer is read back out of its words and held against the engine.

const LANDS = Object.keys(GATHER_BY_REGION);
const MARKETS = LANDS.filter((l) => SETTLEMENT_BY_REGION[l]?.venues.includes('market'));
const name = (land: string) => REGIONS.find((r) => r.id === land)!.name;
const NEVER = Date.parse('2099-01-01T00:00:00Z');
/** Something being made whose first need nobody here asks for. */
const MAKING = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'forging' && a.inputs[0]?.itemId === 'copper_ore')!;
const keeper = (land: string) => `${land}|stallholder|5`;
const speak = (land: string) => (JSON.parse(steam.speak('towns', keeper(land))) as Came).page!;
const answer = (land: string, button: string) => (JSON.parse(steam.answer('towns', keeper(land), button)) as Came).page!;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');

function open(land: string, change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 1;
  s.player.stage = 7;
  s.stats.cycles = 3;
  s.map.regionId = land;
  change(s);
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
/** Far on: every mortal land open and every craft known well. */
const far = (s: GameState) => {
  s.player.realm = 8;
  for (const k of SKILL_ORDER) s.skills[k].xp = xpForLevel(80);
};

/** Every page of the asking, walked to the end, by the button that led to it. */
function walk(land: string): Map<string, Page> {
  const pages = new Map<string, Page>();
  const queue = ['ask'];
  while (queue.length) {
    const id = queue.shift()!;
    if (pages.has(id)) continue;
    const page = answer(land, id);
    pages.set(id, page);
    queue.push(...page.buttons.map((b) => b.id).filter((b) => /^ask\b/.test(b)));
  }
  return pages;
}
const fits = (pages: Iterable<Page>) => {
  for (const p of pages) {
    expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
    expect(p.text.length + p.notes.length, p.title).toBeLessThanOrEqual(11);
    expect(new Set(p.buttons.map((b) => b.id)).size, p.title).toBe(p.buttons.length);
    expect(p.title).not.toBe('');
    expect(words(p)).not.toMatch(/undefined|NaN|Infinity|\[object|null|\p{Extended_Pictographic}/u);
  }
};

// ---- What the engine's own data says, asked without the page's help

const spots = (land: string) => Array.from({ length: SPOTS_PER_REGION }, (_, i) => SKILL_ACTIONS[spotAction(land, i)!]);
const byName = new Map(REGIONS.map((r) => [r.name.replace(/^The /, 'the '), r.id]));
/** The lands named in a list: every one must be a real land. */
function read(list: string): string[] {
  const all = list.replace(/ and \d+ more lands?$/, '').split(/, | and /);
  return all.map((n) => byName.get(n) ?? expect.fail(`no land is called ${n}`));
}

/** One line of an answer about an item, held against the data. Gives the lands it named. */
function prove(item: string, line: string, s: GameState): string[] {
  const why = `${itemName(item)}: ${line}`;
  let m = /^It (?:grows|lies) in the wilds of (.+)\.$/.exec(line);
  if (m) {
    const lands = read(m[1]);
    for (const l of lands) expect(spots(l).some((a) => a.outputs.some((o) => o.itemId === item && o.chance === undefined)), why).toBe(true);
    return lands;
  }
  m = /^Now and then one turns up while you gather in (.+)\.$/.exec(line);
  if (m) {
    const lands = read(m[1]);
    for (const l of lands) expect(REGION_MAP_BY_ID[l].natives.some((n) => n.itemId === item), why).toBe(true);
    return lands;
  }
  m = /^Now and then one is found beside the (.+) of (.+)\.$/.exec(line);
  if (m) {
    const lands = read(m[2]);
    for (const l of lands) expect(spots(l).some((a) => a.name === m![1] && a.outputs.some((o) => o.itemId === item && o.chance! > 0)), why).toBe(true);
    return lands;
  }
  m = /^It bites at the banks of (.+?)\.(?: It has taken your .+\.)?$/.exec(line);
  if (m) {
    const lands = read(m[1]);
    for (const l of lands) expect(WATER_BY_ID[BANKS[l]].fish.some((f) => f.id === item), why).toBe(true);
    return lands;
  }
  m = /^(.+) may leave it, at (.+?) in (.+?)\.(?: It is stronger than your realm\.)?$/.exec(line);
  if (m) {
    const [l] = read(m[3]);
    const beast = REGIONS.find((r) => r.id === l)!.monsters.map((x) => MONSTERS[x]).find((x) => x.name.replace(/^the /i, '').toLowerCase() === m![1].replace(/^the /i, '').toLowerCase());
    expect(beast, why).toBeDefined();
    const drop = beast!.loot.filter((x) => x.itemId === item || ITEMS[x.itemId]?.baseId === item);
    expect(drop.some((x) => x.chance > 0.1 || (x.chance > 0 && (s.stats[`kill_${beast!.id}`] ?? 0) > 0)), why).toBe(true);
    const ground = HUNTING_GROUNDS.find((h) => h.name.replace(/^The /, 'the ') === m![2])!;
    expect(ground.regionId, why).toBe(l);
    expect([...ground.monsters, ground.king], why).toContain(beast!.id);
    return [l];
  }
  m = /^It is sold at this counter, for .+? spirit stones?(?:, and at the market in (.+))?\.$/.exec(line) ?? /^It is sold at the market in (.+)\.$/.exec(line);
  if (m) {
    const lands = [...(line.includes('this counter') ? [s.map.regionId] : []), ...(m[1] ? read(m[1]) : [])];
    for (const l of lands) expect(stallsHere({ ...s, map: { ...s.map, regionId: l } }).some((e) => e.itemId === item), `${l} ${why}`).toBe(true);
    return lands;
  }
  if (line.startsWith('It can be sown in a field of your own')) {
    expect(CROPS.some((c) => c.harvest === item), why).toBe(true);
    return [];
  }
  m = /^(?:It|Now and then it) comes of (.+?): (.+?)(?:, from (.+?))?\.(?: Needs .+\.)?$/i.exec(line);
  if (m) {
    const def = Object.values(SKILL_ACTIONS).find((a) => SKILLS[a.skill].name === m![1] && a.name === m![2] && a.outputs.some((o) => (ITEMS[o.itemId]?.baseId ?? o.itemId) === item));
    expect(def, why).toBeDefined();
    for (const i of def!.inputs) expect(m[3], why).toContain(`${i.qty} ${itemName(i.itemId)}`);
    return [];
  }
  // The website's own words on a cast: they say nothing of where.
  if (line === 'What bites, and on which bait, is learned by fishing.' && FISH_BY_ID[item]) return [];
  return expect.fail(`nothing proves this: ${why}`);
}

describe('asking a keeper where something is found', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('is one more button at the counter, and what they were asked for comes before what they are making', () => {
    open('azureFoothills', (s) => {
      s.skills.alchemy.xp = xpForLevel(5);
      s.player.karma = 0;
    });
    expect(speak('azureFoothills').buttons.at(-1)).toMatchObject({ id: 'ask', label: 'Ask where something is found', can: true });
    const wants = boardFor(state(), 'cloudrest').find((r) => r.kind === 'deliver')!;
    steam.answer('towns', 'azureFoothills|guard|1', `accept:${wants.id}`);
    steam.answer('elder', 'luChangfeng', 'join');
    const s = state();
    // The one mission, and no other rolled beside it: what a recipe wants would be told as the mission's.
    s.sect.missions = [{ uid: 900, type: 'hunt', target: 'greyWolf', qty: 5, stat: 'kill_greyWolf', base: s.stats.kill_greyWolf ?? 0, contribution: 60, stones: 40 }];
    s.sect.nextPostAt = NEVER;
    s.activityQueue = [{ kind: 'craft', actionId: MAKING.id, qty: 1, made: 0 }];
    s.bank = { [wants.target]: 2 };
    steam.open(JSON.stringify(s));
    while (steam.catchUp(1000) < 1);
    const home = answer('azureFoothills', 'ask');
    expect(home.buttons[0].id).toBe('ask:lack:0');
    const need = answer('azureFoothills', 'ask:lack:0').buttons;
    expect(need[0]).toMatchObject({ id: `ask:it:-:lack:0:${wants.target}`, under: `For a request: 2 of ${wants.qty}` });
    expect(need[1]).toMatchObject({ id: 'ask:it:-:lack:0:greyWolf', label: MONSTERS.greyWolf.name, under: 'For your sect: 0 of 5' });
    expect(need[2].under).toBe(`For ${MAKING.name}: 0 of ${MAKING.inputs[0].qty}`);
    expect(answer('azureFoothills', need[1].id).text).toEqual(['It roams the Lower Terraces, in Azure Cloud Foothills.']);
    // Found since: it is gone from the list, and its old button leads back to it.
    const done = state();
    done.bank[wants.target] = wants.qty;
    done.sect.missions[0].base = -5;
    steam.open(JSON.stringify(done));
    while (steam.catchUp(1000) < 1);
    expect(answer('azureFoothills', need[1].id).title).toBe('What you still need');
  });

  it('is right about every thing it can name, in every land, wherever it is asked', () => {
    let proved = 0;
    const told = new Map<string, Set<string>>();
    for (const land of MARKETS) {
      open(land, far);
      const s = state();
      const pages = walk(land);
      fits(pages.values());
      for (const [id, page] of pages) {
        const [, verb, where, kind, , ...tail] = id.split(':');
        if (verb !== 'it') continue;
        const thing = tail.join(':');
        const at = new Set<string>();
        if (kind === 'beast' || MONSTERS[thing]) {
          for (const line of page.text) {
            const m = /^It (roams|keeps its lair at) (.+?), in (.+)\.$/.exec(line)!;
            const [l] = read(m[3]);
            const ground = HUNTING_GROUNDS.find((h) => h.regionId === l && h.name.replace(/^The /, 'the ') === m[2])!;
            expect(m[1] === 'roams' ? ground.monsters : [ground.king], line).toContain(thing);
            at.add(l);
          }
        } else if (kind === 'place') {
          expect(page.text[0]).toBe(`It stands in ${name(LANDMARKS.find((l) => l.id === thing)!.regionId).replace(/^The /, 'the ')}.`);
          at.add(where);
        } else {
          for (const line of page.text.slice(1)) for (const l of prove(thing, line, s)) at.add(l);
          // The keeper's first words say whether it is in this land: they must fit what follows them.
          if (at.has(land)) expect(page.text[0], id).toContain('You need not go far');
          else expect(page.text[0], id).not.toContain('You need not go far');
        }
        // Asked about a thing of a land, that land is among the places, unless four nearer ones are named before it.
        if (where !== '-' && !at.has(where)) expect(page.text.join(' '), `${land}: ${id}`).toMatch(/ and \d+ more lands?/);
        if (where !== '-') (told.get(where) ?? told.set(where, new Set()).get(where)!).add(thing);
        proved++;
      }
    }
    expect(proved).toBeGreaterThan(3000);
    // And nothing the spots of a land give goes unasked about.
    for (const land of LANDS) for (const a of spots(land)) expect(told.get(land), `${land} ${a.id}`).toContain(a.outputs[0].itemId);
  }, 240_000);

  it('names only lands whose spots, wilds and shelves pay out when the engine is worked there', () => {
    open('azureFoothills', far);
    const g = new Game(state(), 'ask');
    const s = g.state;
    for (const k of SKILL_ORDER) s.skills[k].xp = xpForLevel(120);
    s.player.realm = 30;
    for (const land of LANDS) {
      s.map.regionId = land;
      const got = new Set<string>();
      for (let i = 0; i < SPOTS_PER_REGION; i++) for (const x of g.gatherSpot(land, i) ?? []) got.add(x.itemId);
      for (const a of spots(land)) expect(got, `${land} ${a.id}`).toContain(a.outputs[0].itemId);
      const natives = REGION_MAP_BY_ID[land].natives.map((n) => n.itemId);
      const had = Object.fromEntries(natives.map((n) => [n, s.bank[n] ?? 0]));
      for (let i = 0; i < 400; i++) regionGatherBonus(g);
      for (const n of natives) expect(s.bank[n] ?? 0, `${land} ${n}`).toBeGreaterThan(had[n]);
    }
  });

  it('knows the banks as the Steam world has them', () => {
    open('azureFoothills', far);
    for (const land of LANDS) {
      const plan = JSON.parse(readFileSync(join('unity/AscendantDaoSteam/Assets/World/Regions', `${land === 'azureFoothills' ? 'foothills' : land}.json`), 'utf8')) as { banks?: unknown[] };
      expect(!!BANKS[land], land).toBe((plan.banks ?? []).length > 0);
      if (BANKS[land]) expect((JSON.parse(steam.place(`fish_${land}_0`, 'fish', 'stream')) as { title: string }).title, land).toBe(WATER_BY_ID[BANKS[land]].name);
    }
  });

  it('speaks of no land their realm does not open, and says so when a thing is only there', () => {
    open('azureFoothills', (s) => {
      s.player.realm = 1;
      s.sect.id = 'azureCloud';
      s.sect.nextPostAt = NEVER;
      s.sect.missions = [{ uid: 900, type: 'deliver', target: 'snow_lotus', qty: 5, stat: null, base: 0, contribution: 60, stones: 40 }];
    });
    const pages = [...walk('azureFoothills').values()];
    expect(pages.length).toBeGreaterThan(40);
    fits(pages);
    const shut = LANDS.filter((l) => REGION_MAP_BY_ID[l].realmReq > 1);
    expect(shut.length).toBeGreaterThan(8);
    const said = pages.map(words).join('\n');
    for (const l of shut) expect(said).not.toContain(name(l).replace(/^The /, ''));
    expect(said).toContain('Willowmere Plains');
    expect(answer('azureFoothills', 'ask:it:-:lack:0:snow_lotus').text).toEqual(['“I know of some, but in lands still closed to you.”']);
    // Asked for by its id, a shut land is not opened.
    expect(answer('azureFoothills', 'ask:land:frostpeak').title).toBe('Ask where something is found');
    expect(answer('azureFoothills', 'ask:it:frostpeak:herb:0:snow_lotus').title).toBe('Ask where something is found');
  });

  it('does not know what the website keeps to itself: a rare drop, what has not bitten, secrets, far landmarks', () => {
    // A thing that no beast often leaves, and that is neither gathered, sold, sown nor made: only a slain one tells of it.
    const rare = LANDS.filter((l) => REGION_MAP_BY_ID[l].realmReq <= 8).flatMap((l) => REGIONS.find((r) => r.id === l)!.monsters).flatMap((m) => MONSTERS[m].loot.filter((x) => x.chance > 0 && x.chance <= 0.1).map((x) => ({ m, item: ITEMS[x.itemId]?.baseId ?? x.itemId })))
      .find(({ item }) => !Object.values(MONSTERS).some((x) => x.loot.some((y) => (ITEMS[y.itemId]?.baseId ?? y.itemId) === item && y.chance > 0.1)) && !Object.values(SKILL_ACTIONS).some((a) => a.outputs.some((o) => o.itemId === item)) && !MARKETS.some((l) => stallsHere({ ...state(), map: { ...state().map, regionId: l } }).some((e) => e.itemId === item)))!;
    expect(rare).toBeDefined();
    const lacking = (slain: boolean) => open('willowmere', (s) => {
      far(s);
      s.codex.items = {};
      s.sect.id = 'azureCloud';
      s.sect.nextPostAt = NEVER;
      s.sect.missions = [rare.item, 'moon_koi', 'willow_perch'].map((target, i) => ({ uid: 900 + i, type: 'deliver' as const, target, qty: 5, stat: null, base: 0, contribution: 60, stones: 40 }));
      if (slain) {
        s.stats[`kill_${rare.m}`] = 1;
        s.fishing = { book: { fish_lake_bait_worms: ['willow_perch', 'moon_koi'] }, pond: null };
      }
    });
    lacking(false);
    expect(answer('willowmere', `ask:it:-:lack:0:${rare.item}`).text).toEqual(['“I do not know where that is found.”']);
    expect(answer('willowmere', 'ask:it:-:lack:0:moon_koi').text.join(' ')).not.toMatch(/bites at/);
    expect(answer('willowmere', 'ask').buttons.some((b) => b.id.includes(':fish:'))).toBe(false);
    const said = [...walk('willowmere').values()].map(words).join('\n');
    for (const x of SECRETS) {
      expect(said).not.toContain(x.name);
      expect(said).not.toContain(x.hint);
    }
    for (const p of HIDDEN_PLACES) expect(said).not.toContain(p.name);
    for (const t of Object.values(TERROR_BY_REGION)) expect(said).not.toContain(t.name);
    for (const l of LANDMARKS) expect(said.includes(l.name), l.name).toBe(l.regionId === 'willowmere');
    for (const a of Object.values(SKILL_ACTIONS).filter((x) => x.lost || x.hidden)) expect(said).not.toContain(`: ${a.name}`);

    lacking(true);
    const beast = answer('willowmere', `ask:it:-:lack:0:${rare.item}`).text.join(' ');
    expect(beast).toContain(`${MONSTERS[rare.m].name.replace(/^The /, '')} may leave it`);
    expect(answer('willowmere', 'ask:it:-:lack:0:moon_koi').text[1]).toMatch(/^It bites at the banks of Willowmere Plains\. It has taken your .+\.$/);
    expect(answer('willowmere', 'ask:of:willowmere:fish:0').buttons.map((b) => b.label)).toEqual(expect.arrayContaining([itemName('willow_perch'), itemName('moon_koi')]));
  });

  it('changes nothing, whatever is asked, and is lost by no made-up question', () => {
    open('azureFoothills', far);
    const before = state();
    walk('azureFoothills');
    for (const id of ['ask:', 'ask:it', 'ask:it:-:lack:0:no_such_thing', 'ask:it:azureFoothills:herb:NaN:copper_ore', 'ask:it:azureFoothills:constructor:0:toString', 'ask:of:__proto__:herb:0', 'ask:of:azureFoothills:herb:-7', 'ask:of:azureFoothills:herb:1e99', 'ask:of:azureFoothills:herb:0.5', 'ask:lack:NaN', 'ask:lands:Infinity', 'ask:land:jadeCourt', 'ask:it:azureFoothills:place:0:frozenSage', 'ask:it:azureFoothills:beast:0:terror_azureFoothills']) {
      const page = answer('azureFoothills', id);
      fits([page]);
      expect(page.text.join(' '), id).not.toMatch(/It (stands|roams|grows|lies)/);
    }
    const after = state();
    expect(after.bank).toEqual(before.bank);
    expect(after.spiritStones).toBe(before.spiritStones);
    expect(after.walk).toEqual(before.walk);
    expect(after.wilds).toEqual(before.wilds);
    expect(after.action).toEqual(before.action);
    // What is on this shelf can be gone to from the answer, and only looked at.
    const grass = answer('azureFoothills', 'ask:it:azureFoothills:herb:0:spirit_grass');
    expect(grass.text[0]).toContain('You need not go far');
    expect(answer('azureFoothills', grass.buttons[0].id).title).toBe(itemName('spirit_grass'));
    expect(state().spiritStones).toBe(before.spiritStones);
  });
});
