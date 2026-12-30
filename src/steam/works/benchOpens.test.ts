// Every bench of every place opens something. In World-e5 seventeen did nothing when pressed: they were for fishing, mining, woodcutting
// and farming, which have no page of recipes of their own, and the client dropped them without a word. Such a bench now goes by one of the
// land's own veins or trees, by its water, or by the player's own field (LentWork.cs, Acts.cs), and so by the rules of that.
import { existsSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import { CROP_BY_ID } from '../../data/farming';
import { xpForLevel } from '../../engine/xp';
import * as steam from '../engine';
import { landOf, SPOT_BY_ID } from '../spots/run';
import { open, setClock, state } from '../tasks/playing';

const GAME = 'unity/AscendantDaoSteam/Assets/Scripts/Game/';
const code = (file: string) => (existsSync(GAME + file) ? readFileSync(GAME + file, 'utf8') : '');
/** The crafts the client opens a page for, and those it lends the land's own work to, as it has them written down. */
const PAGES = [...(/string\[\] Crafts = \{([^}]*)\}/.exec(code('Acts.cs'))?.[1] ?? '').matchAll(/"(\w+)"/g)].map((m) => m[1]);
const LENT = new Map([...(/string\[,\] Gathers = \{(.*?)\};/s.exec(code('LentWork.cs'))?.[1] ?? '').matchAll(/\{ "(\w+)", "(\w+)" \}/g)].map((m) => [m[1], m[2]]));

const BENCHES = [...SPOT_BY_ID.values()].flatMap((s) => [...s.people, ...s.things].flatMap((w) => (w.works ?? []).flatMap((x) => (x.is === 'bench' ? [{ id: `${s.id}.${w.id}`, land: landOf(s), craft: x.craft }] : []))));
const GATHERED = BENCHES.filter((b) => ['fishing', 'mining', 'woodcutting', 'farming', 'herbGathering'].includes(b.craft));

interface World { regions: { id: string; spots: { i: number; action: string }[] }[] }
const world = JSON.parse(readFileSync('shared/world/world-sites.json', 'utf8')) as World;
/** The veins or the trees that the land has, as the world is built with them. */
const own = (land: string, skill: string) => world.regions.find((r) => r.id === land)!.spots.filter((x) => SKILL_ACTIONS[x.action].skill === skill);
const told = (id: string, kind: string, look: string) => JSON.parse(steam.place(id, kind, look)) as { open: boolean; busy: boolean; page: string; bare: boolean };
const recipes = (which: string) => (JSON.parse(steam.panel(which) || 'null') as { recipes: { id: string; open: boolean }[] }).recipes;

/** Somebody who may do all of it, in this land, with bait and seed. */
const able = (land: string) => open(land, [], 20, (s) => {
  for (const k of Object.keys(s.skills) as (keyof typeof s.skills)[]) s.skills[k].xp = xpForLevel(120);
  s.tutorial.announced = [...new Set([...s.tutorial.announced, ...Object.keys(SKILLS).map((k) => `skill:${k}`)])];
  for (const id of ['bait_worms', 'spirit_grass']) s.bank[id] = 50;
});
const total = () => Object.values(state().bank).reduce((n, x) => n + x, 0);

beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); });
afterEach(() => { vi.useRealTimers(); });

describe('a bench of a place', () => {
  it('is for a craft that the client opens something for, each of them', () => {
    expect(GATHERED.length).toBeGreaterThanOrEqual(17);
    expect(PAGES.length).toBeGreaterThanOrEqual(9);
    expect(BENCHES.filter((b) => !PAGES.includes(b.craft) && !LENT.has(b.craft)).map((b) => `${b.id}: ${b.craft}`)).toEqual([]);
  });
  it.each(GATHERED.map((b) => [b.id, b] as const))('%s begins work that its land has', (_, b) => {
    able(b.land);
    const kind = LENT.get(b.craft);
    if (b.craft === 'mining' || b.craft === 'woodcutting') {
      const all = own(b.land, b.craft);
      expect(kind).toBe(b.craft === 'mining' ? 'ore' : 'wood');
      expect(all.length).toBeGreaterThan(0);
      for (const x of all) {
        const at = [`spot_${b.land}_${x.i}`, kind!, x.action] as const;
        expect(told(...at)).toMatchObject({ open: true, page: '' });
        expect(steam.work(...at, '')).toBe('');
        expect(told(...at).busy).toBe(true);
        steam.leave();
      }
      return;
    }
    const at: readonly [string, string, string] = b.craft === 'fishing' ? [`fish_${b.land}_0`, 'fish', 'stream'] : ['field_azureFoothills_0', 'bench', 'farming'];
    expect(kind).toBe(b.craft === 'fishing' ? 'fish' : 'field');
    const can = recipes(told(...at).page).filter((r) => r.open).map((r) => r.id);
    expect(can.some((id) => steam.work(...at, id) === '')).toBe(true);
    expect(told(...at).busy).toBe(true);
    steam.leave();
  });
});

describe('work that is lent', () => {
  it('leads to a bank of the land where no water lies near, and where the land has none the button waits for water', () => {
    const banks = (land: string) => (JSON.parse(readFileSync(`unity/AscendantDaoSteam/Assets/World/Regions/${land}.json`, 'utf8')) as { banks?: unknown[] }).banks ?? [];
    const waits = [...(/OnlyByWater = \{([^}]*)\}/.exec(code('LentWork.cs'))?.[1] ?? '').matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    expect(waits).toEqual(GATHERED.filter((b) => b.craft === 'fishing' && banks(b.land).length === 0).map((b) => b.id));
    for (const id of waits) {
      const spot = SPOT_BY_ID.get(id.split('.')[0])!, thing = spot.things.find((x) => x.id === id.split('.')[1])!;
      expect((thing.offers ?? []).length + (thing.works ?? []).length).toBeGreaterThan(1); // the page keeps another row
    }
  });
  it('goes by the id of the land’s own vein or tree, never by one of its own', () => {
    expect(code('LentWork.cs')).toMatch(/new Sites\.Site \{ id = q\.id, kind = q\.kind, look = q\.look/);
  });
  it('gives the first of it into the hand once in three days, at the bench and at the vein together', () => {
    able('venomJungle');
    const at = ['spot_venomJungle_7', 'ore', 'mine_spirit_jade'] as const, had = total();
    steam.work(...at, '');
    const first = total() - had;
    expect(first).toBeGreaterThan(0);
    for (let i = 0; i < 5; i++) { steam.leave(); steam.work(...at, ''); }
    expect(total() - had).toBe(first);
    expect(told(...at).bare).toBe(true);
  });
  it('sows a field of their own once, and not again while something grows there', () => {
    able('fallenBattlefield');
    const at = ['field_azureFoothills_0', 'bench', 'farming'] as const, crop = Object.values(CROP_BY_ID).find((c) => c.seed === 'spirit_grass')!;
    expect(steam.work(...at, crop.id)).toBe('');
    steam.leave();
    expect(steam.work(...at, crop.id)).toBe('Something grows in this bed already.');
    expect(steam.work(...at, '')).toBe('There is nothing to bring in here yet.');
  });
});
