// The planned new places (shared/world/places.json) are data the Unity builder will trust, so a wrong id has to be caught
// here and not in the editor. Each case breaks one good place in one way and asks whether the check says so.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain script, run by hand as `node scripts/check-world.mjs`
import { faults, leaks, list, loadKnown, morePlaces, readWorld, shipped, stateOf } from './check-world.mjs';
// @ts-expect-error a plain script, which writes shared/world/land-tiles.json
import { landAt } from './world-tiles.mjs';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const known: Any = loadKnown(), world: Any = readWorld();
const copy = (): Any => structuredClone(world);
const WICK = 'soulValley:wickhouse';
/** The faults after one place was changed. */
const after = (change: (p: Any, w: Any) => void, id = WICK): string[] => {
  const w = copy();
  change(w.places.find((p: Any) => p.id === id), w);
  return faults(w, known);
};

describe('the planned places', () => {
  it('have no fault as they are, and the list for the builders is theirs', () => {
    expect(faults(world, known)).toEqual([]);
    expect(readFileSync('docs/world-plan/places-to-build.md', 'utf8').replaceAll('\r\n', '\n')).toBe(list(world.places, world.words, known));
  });

  it.each<[string, (p: Any, w: Any) => void, string]>([
    ['an unknown land', (p) => { p.land = 'nowhere'; }, 'no land "nowhere"'],
    ['an unknown item', (p) => { p.resources.push('no_such_thing'); }, 'no item "no_such_thing"'],
    ['an unknown look', (p) => { p.people.lampwright = 1; }, 'nobody looks like "lampwright"'],
    ['an unknown building', (p) => { p.buildings.lampHouse = 1; }, 'the kit has no "lampHouse"'],
    ['an unknown service', (p) => { p.do.push({ service: 'candleMaking' }); }, 'no service "candleMaking"'],
    ['a town door where no town is', (p) => { p.do.push({ service: 'market' }); }, 'has no market to open'],
    ['a link that leads nowhere', (p) => { p.links.push('soulValley:nowhere'); }, 'leads nowhere'],
    ['the same id twice', (_, w) => { w.places.push({ ...w.places.find((p: Any) => p.id === WICK), at: [-2230, 1700] }); }, 'used twice'],
    ['the same position twice', (p, w) => { p.at = [...w.places.find((q: Any) => q.id === 'soulValley:mothfall').at]; }, 'within 60 m of'],
    ['the ground of another land', (p) => { p.at = [2320, -1700]; }, 'ground of redDust'],
    ['the open sea, unsaid', (p) => { p.at = [-20000, -20000]; }, 'no ground is built'],
    ['an id a save may hold already', (p, w) => { w.words['soulValley:weepingStele'] = w.words[p.id]; delete w.words[p.id]; p.id = 'soulValley:weepingStele'; }, 'used in the world today'],
    ['a place laid by hand that the plan has elsewhere', (_, w) => { const h = w.places.find((q: Any) => q.id === 'willowmere:willowStaffHall'); h.at = [h.at[0] + 80, h.at[1]]; }, 'the plan of its land lays it 80 m from its spot'],
    ['a lore entry nobody approved', (p) => { p.lore = 'lamp.traitor'; }, 'no entry "lamp.traitor"'],
    ['a built place with unread words', (p) => { p.built = true; }, 'its words are not read'],
  ])('refuses %s', (_, change, says) => {
    expect(after(change).join('\n')).toContain(says);
  });

  it('refuse words or links that point at anybody for the night the old sect died', () => {
    const kilns = 'soulValley:soulKilns', field = 'soulValley:fieldOfStoppedArrows';
    expect(after((p) => { p.links.push('sect:bloodMoon'); }, kilns).join()).toContain('nothing in the valley may lead to the Blood Moon Palace');
    expect(after((_, w) => { w.words[field].links += '; Empty Armour’s soldiers'; }, field).join()).toContain('point at somebody');
  });
});

describe('the places named beside the plan', () => {
  it('are read out of the sects’ districts and the towns, whatever shape the file has, once one is there', () => {
    const root = mkdtempSync(join(tmpdir(), 'more-places-'));
    try {
      mkdirSync(join(root, 'shared/world'), { recursive: true });
      expect(morePlaces(root)).toEqual([]);
      writeFileSync(join(root, 'shared/world/sect-districts.json'), JSON.stringify({ sects: { hundredPills: { places: [{ id: 'venomJungle:pillCourt', name: 'The Pill Court', realm: 2, at: [1, 2] }, { id: 'gate' }] } } }));
      writeFileSync(join(root, 'shared/world/town-spots.json'), JSON.stringify([{ id: 'willowmere:townOven', do: [{ service: 'restaurant' }] }]));
      expect(morePlaces(root)).toEqual([
        { id: 'venomJungle:pillCourt', land: 'venomJungle', realm: 2, do: [], name: 'The Pill Court', from: 'sect-districts.json' },
        { id: 'willowmere:townOven', land: 'willowmere', realm: 0, do: [{ service: 'restaurant' }], from: 'town-spots.json' },
      ]);
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
});

describe('unread words', () => {
  const file = (text: string) => leaks(world.places, world.words, [{ path: 'src/x.ts', text }], []); // as if nothing had its yes
  it('are found in what ships, by the words, the id or the file they are in', () => {
    expect(file(`const a = 1; // ${world.words[WICK].do}`).join()).toContain(`unread words of ${WICK}`);
    expect(file(`near('${WICK}')`).join()).toContain(`uses ${WICK}`);
    expect(file("import words from '../shared/world/places-words.json'").join()).toContain('reads places-words.json');
    expect(file('const a = 1;')).toEqual([]);
  });
  it('are looked for in every page and list of the game, and not in its tests, which no build holds', () => {
    const paths = shipped().map((x: { path: string }) => x.path);
    for (const x of ['src/steam/schools/willowStaffHall.ts', 'src/steam/doorSchool.ts', 'src/steam/tasks/list.ts', 'src/steam/tasks/drafts.ts']) expect(paths).toContain(x);
    expect(paths.filter((x: string) => x.includes('.test.'))).toEqual([]);
    // Nor in the drafts the owner is still to read, which the engine cannot reach (src/steam/spots/gate.test.ts).
    expect(paths.filter((x: string) => x.includes('/lands/'))).toEqual([]);
    expect(paths).toContain('src/steam/spots/shipped.ts');
  });
  it('may ship from the place whose id stands among the approved', () => {
    const ship = [{ path: 'src/x.ts', text: `${WICK} ${world.words[WICK].do}` }];
    expect(leaks(world.places, world.words, ship, [WICK])).toEqual([]);
    expect(leaks(world.places, world.words, ship, ['soulValley:another']).length).toBeGreaterThan(0);
  });
  it('may ship once the owner has read them', () => {
    const words = { ...world.words, [WICK]: { ...world.words[WICK], read: true } };
    expect(leaks(world.places, words, [{ path: 'src/x.ts', text: `${WICK} ${world.words[WICK].do}` }])).toEqual([]);
  });
});

it('a place says honestly what it waits for', () => {
  const p = (more: Any) => stateOf({ needs: [], do: [{ service: 'talk' }], access: { is: 'open' }, ...more });
  expect(p({})).toBe('service');
  expect(p({ do: [{ service: 'seat' }] })).toBe('now');
  expect(p({ do: [{ service: 'seat' }, { service: 'new', kind: 'chore', what: 'x' }] })).toBe('part');
  expect(p({ do: [{ service: 'dungeon', of: 'x' }] })).toBe('service');
  expect(p({ do: [{ service: 'seat' }], access: { is: 'hidden', by: ['tide'] } })).toBe('part');
  expect(p({ needs: [{ kind: 'model', what: 'x' }] })).toBe('model');
});

it('the ground’s squares put today’s towns in their own lands', () => {
  expect(landAt(known.tiles, 0, 0)).toBe('azureFoothills');
  expect(landAt(known.tiles, 2320, -1152)).toBe('redDust');
  expect(landAt(known.tiles, 9202, -2003)).toBe('thousandIsles');
});
