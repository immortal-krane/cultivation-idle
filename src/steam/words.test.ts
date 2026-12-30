import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SECRETS } from '../data/explore';
import { HIDDEN_PLACE_BY_ID, HIDDEN_PLACES } from '../data/hiddenPlaces';
import { TOWN_LINES } from '../world3d/talk';
import * as steam from './engine';
import { STEAM_HINTS, STEAM_LINES, steamWords } from './words';

// Every direction the Steam game gives, held against where the land really has the place; and the website's words, which the
// owner wants left as they are (2026-12-23).

type Spot = [east: number, north: number];

/** From the middle of a land's town to its hidden place, in metres, read from the land reports of 22 December 2026. */
const PLACED: Record<string, { town: Spot; at: Spot }> = {
  hpHermitsCave: { town: [0, 0], at: [253, 684] },
  hpReedShrine: { town: [-1436, -3392], at: [-1562, -3786] },
  hpGlassField: { town: [6075, -505], at: [5443, -1897] },
  hpFrozenBell: { town: [4070, 2825], at: [4215, 2640] },
  hpDrownedGate: { town: [9868, 320], at: [10838, 700] },
  hpLastWord: { town: [-2608, 1960], at: [-1107, 1962] },
  hpHangedGarden: { town: [4800, -5392], at: [6792, -5652] },
  hpBrokenBanner: { town: [2490, -3850], at: [3916, -3770] },
  hpMillersWheel: { town: [-1840, -1232], at: [-1611, -996] },
  hpDebtorsWell: { town: [2320, -1152], at: [1986, -1400] },
  hpFirstStep: { town: [7110, 890], at: [8261, 1031] },
  hpBuriedCaravan: { town: [6518, -3836], at: [5060, -2660] },
  hpTurtleIsle: { town: [9202, -2003], at: [9774, -3294] },
  hpLanternBridge: { town: [-2124, -5120], at: [-3560, -5360] },
  hpSkyWell: { town: [8480, 2915], at: [8942, 3181] },
  hpWatchersPlatform: { town: [9030, -4912], at: [8230, -4650] },
};

/** The website's hints as they were when the owner said "Steam only". */
const WEBSITE: Record<string, string> = {
  hpHermitsCave: 'Behind the sect, west of the plateau, where the cloud sits lowest.',
  hpReedShrine: 'Far into the reeds, west, where the frogs go quiet.',
  hpGlassField: 'East and far, where the sand was melted into a mirror.',
  hpFrozenBell: 'Up on the western shoulder, where the wind rings.',
  hpDrownedGate: 'Along the shore, east, at the lowest tide.',
  hpLastWord: 'North-east, on the slope the mourners do not climb.',
  hpHangedGarden: 'West, under the tallest canopy, look up.',
  hpBrokenBanner: 'East, past the last of the swords, one banner standing.',
  hpMillersWheel: 'Up the western brook, past where the willows end.',
  hpDebtorsWell: 'East of the walls, where the city throws what it does not want.',
  hpFirstStep: 'North, the highest ledge of the ruins, toward the sky.',
  hpBuriedCaravan: 'West, under the dune that never moves.',
  hpTurtleIsle: 'East, the smallest island, which is not always there.',
  hpLanternBridge: 'West, across the black water, following the lights.',
  hpSkyWell: 'North, on the saddle, where the clouds are below you.',
  hpWatchersPlatform: 'East, the oldest tree the hunters will not cut.',
};

const WINDS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
/** How many degrees a place lies from the wind that is named for it. */
function off(from: Spot, to: Spot, wind: string | undefined): number {
  const i = WINDS.indexOf(wind ?? '');
  if (i < 0) return Infinity;
  const turn = (Math.atan2(to[0] - from[0], to[1] - from[1]) * 180) / Math.PI - i * 45;
  return Math.abs(((((turn + 180) % 360) + 360) % 360) - 180);
}
/** Every hint names the nearest of the eight winds today (22.5 at most). A place near the line between two may be moved some metres and the hint still be true. */
const TRUE_WITHIN = 30;
/** The first wind a line names. */
const named = (line: string): string | undefined => /\b(?:north|south)(?:-(?:east|west))?\b|\b(?:east|west)\b/i.exec(line)?.[0].toLowerCase();

/** Where the newest report on this PC puts it (unity/out is not in git), or null. */
function reported(id: string): Spot | null {
  const file = `unity/out/${HIDDEN_PLACE_BY_ID[id].regionId}-report.txt`;
  if (!existsSync(file)) return null;
  const m = new RegExp(`\\(${id}\\) at (-?\\d+) E, (-?\\d+) N`).exec(readFileSync(file, 'utf8'));
  if (!m) throw new Error(`${file} does not say where ${id} is`);
  return [Number(m[1]), Number(m[2])];
}

describe('the words of the Steam world', () => {
  it('every direction of a hidden place agrees with the land, and the website’s text is unchanged', () => {
    expect(Object.fromEntries(HIDDEN_PLACES.map((p) => [p.id, p.hint]))).toEqual(WEBSITE);
    const shared = [...Object.values(TOWN_LINES).flat(), ...SECRETS.flatMap((x) => [x.hint, x.found])];
    for (const { was } of STEAM_LINES) expect(shared.filter((l) => l.includes(was)), was).toHaveLength(1);

    for (const p of HIDDEN_PLACES) {
      const told = steamWords(`The map marks ${p.name}: ${p.hint}`);
      expect(told).toBe(`The map marks ${p.name}: ${STEAM_HINTS[p.id] ?? p.hint}`);
      const { town, at } = PLACED[p.id];
      // The cave is told from the sect's entrance, not from the town (Regions/foothills.json).
      const from: Spot = p.id === 'hpHermitsCave' ? [624, 640] : town;
      for (const spot of [at, reported(p.id)]) if (spot) expect(off(from, spot, named(STEAM_HINTS[p.id] ?? p.hint)), p.id).toBeLessThanOrEqual(TRUE_WITHIN);
    }
  });

  it('a map read on the website is told in Steam’s words, and the save keeps the website’s', () => {
    steam.beginBirth('');
    const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
    steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
    const s = JSON.parse(steam.stateJson());
    const line = `The map marks the garden: ${WEBSITE.hpHangedGarden}`;
    s.log.push({ ...s.log.at(-1), id: 9_000_000, text: line });
    steam.open(JSON.stringify(s));
    while (steam.catchUp(1000) < 1);
    const texts = (v: string) => (JSON.parse(v) as { log: { text: string }[] }).log.map((e) => e.text);
    expect(texts(steam.view())).toContain(`The map marks the garden: ${STEAM_HINTS.hpHangedGarden}`);
    expect(texts(steam.stateJson())).toContain(line);
  });
});
