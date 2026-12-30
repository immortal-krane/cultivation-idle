// What a cave gives. A room behind a fall or under a mill is read as any cave is, so a land with more of them must not give more: what is understood in one, and
// what an eye earns in one, is had once by a cultivator, wherever the next cave is and however often the game is saved and opened again.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STARTER_MANUALS } from '../../data/manuals';
import { setClock } from '../../engine/clock';
import { Game } from '../../engine/game';
import { deserialize, serialize } from '../../engine/save';
import { createInitialState } from '../../engine/state';
import { eyeRank, lotNow, tellLot } from '../../engine/systems/world/eye';
import { sitDown, understand } from '../../engine/systems/world/ground';
import { roomPress } from '../doorRoom';
import { DEFS } from './drafts/learning';
import { ROOM_BY_ID } from './run';

const cavern = ROOM_BY_ID.get('cavern')!;
const acts = cavern.things.flatMap((t) => t.does ?? []);
const works = acts.flatMap((a) => (a.is === 'use' ? [a.work] : []));
const grounds = (DEFS.grounds ?? []).filter((d) => works.some((w) => w.is === 'dwell' && w.ground === d.id));
const eyes = (DEFS.eyes ?? []).filter((d) => works.some((w) => w.is === 'judge' && w.eye === d.id));

const DAY = 86_400_000;
let now = 0, g: Game;
beforeEach(() => {
  now = Date.UTC(2026, 9, 6, 12); setClock(() => now);
  g = new Game(createInitialState(7, now), 'caves-test');
  g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
  g.state.player.realm = 18;
});
afterEach(() => { g.dispose(); setClock(null); });
/** Another real day, and the game put away and taken out again. */
const reopened = (): void => { now += DAY; g.state.time.worldSec += 1440 * 60; const kept = deserialize(serialize(g.state)); g.dispose(); g = new Game(kept, 'caves-test'); };
const daos = (): string => JSON.stringify(Object.values(g.state.daos).map((d) => [d.level, d.percent, d.banked]));
const goods = (): string => JSON.stringify([g.state.spiritStones, g.state.bank]);

/** What only tells them something. */
const TOLD = ['look', 'dug', 'roams'];

describe('a cave', () => {
  it('gives nothing for what is only told there', () => {
    let told = 0;
    for (const t of cavern.things) (t.does ?? []).forEach((a, i) => {
      if (!TOLD.includes(a.is)) return;
      const id = `azureFoothills/town/${a.uses?.[0] ?? 'cavern'}/${t.id}@12#3`, had = [daos(), goods(), JSON.stringify([g.state.known, g.state.kept, g.state.player])];
      expect(roomPress(g, id, `do:${i}`).page?.title, `${t.id}: ${a.is}`).toBe(a.label);
      expect([daos(), goods(), JSON.stringify([g.state.known, g.state.kept, g.state.player])], `${t.id}: ${a.is}`).toEqual(had);
      told++;
    });
    expect(told).toBeGreaterThanOrEqual(5);
  });

  it('pays no stones and holds nothing to carry off', () => {
    for (const a of acts) expect(['sit', 'wall', 'water', 'books', 'use', ...TOLD], a.is).toContain(a.is);
    for (const w of works) expect(['dwell', 'judge']).toContain(w.is);
    expect(JSON.stringify([grounds.map((d) => d.depths), eyes.map((d) => d.gives)])).not.toMatch(/"(stones|item|items|bank)":/);
    expect([grounds.length, eyes.length]).toEqual([4, 2]);
  });

  it('gives what is understood there once: not in another cave, and not after saving and opening again', () => {
    for (const def of grounds) {
      const before = daos(), bag = goods();
      const through = (cave: string): void => { for (let i = 0; i < def.depths.length; i++) { expect(sitDown(g, `${cave}.${def.id}`, def, true)).toBe(true); g.state.time.worldSec += 3600; expect(understand(g, `${cave}.${def.id}`, def, true)).not.toBeNull(); reopened(); } };
      through('azureFoothills:room.town.cavern');
      const first = daos(), topics = [...g.state.kept.world.topics]; expect(first, def.id).not.toBe(before);
      expect(sitDown(g, `azureFoothills:room.town.cavern.${def.id}`, def, true), def.id).toBe(false);
      through('azureFoothills:room.fall.cavern');
      expect([daos(), g.state.kept.world.topics, goods()], def.id).toEqual([first, topics, bag]);
    }
  });

  it('gives what an eye earns there once', () => {
    for (const def of eyes) {
      const steps = (): string => JSON.stringify([g.state.kept.world.topics, Object.entries(g.state.known.steps).filter(([k]) => k.startsWith(def.id))]);
      const through = (cave: string): string[] => {
        const key = `${cave}.${def.id}`, said: string[] = [];
        for (let d = 0; d < 60 && eyeRank(g.state.kept.world.eyes[key]?.right ?? 0) < def.ranks.length; d++) { for (let lot = lotNow(g.state, key, def); lot; lot = lotNow(g.state, key, def)) { const told = tellLot(g, key, def, lot.id, lot.right)!; if (told.rank) said.push(...told.said); } reopened(); }
        expect(eyeRank(g.state.kept.world.eyes[key].right)).toBe(def.ranks.length); return said;
      };
      const bag = goods(), none = steps(); through('willowmere:room.town.cavern'); const first = steps(); expect(first, def.id).not.toBe(none); through('willowmere:room.cellar.cavern');
      expect([steps(), goods()], def.id).toEqual([first, bag]);
    }
  });
});
