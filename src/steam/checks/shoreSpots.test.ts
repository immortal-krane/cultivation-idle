// What the game calls a pier, a jetty or a pond stands at the water. The boards were measured in the built land, 1 January.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHIPPED_FACTS } from '../mapShipped';

type At = [number, number];
interface Turn { at?: At; up?: number }
interface Place { at: At; reach: number; entries: { places?: { model: string; near: At }[] }; run: { things: Record<string, { at: At; up?: number }>; people: { id: string; day: Turn[] }[]; changed?: { id: string; at: At; up?: number }[] } }
const place = (land: string, id: string) => (JSON.parse(readFileSync(`shared/world/spots/${land}.json`, 'utf8')) as { places: Record<string, Place> }).places[id];
const far = (a: At, b: At) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Along and across a pier that faces so, from its middle. */
const on = (at: At, mid: At, facing: number): At => { const a = (facing * Math.PI) / 180, e = at[0] - mid[0], n = at[1] - mid[1]; return [e * Math.sin(a) + n * Math.cos(a), Math.abs(e * Math.cos(a) - n * Math.sin(a))]; };
const PIERS = [
  ['venomJungle', 'townFernwater', ['jetty'], [], [5036.8, -4993.9], 90, 5.5, 1.4],
  ['leviathanCoast', 'townTidewatch', ['pier', 'nightCatch'], ['pilot', 'waiting', 'elephant'], [9958.6, 249.7], 128, 21, 3.2],
  ['thousandIsles', 'townGoldsteps', ['pier', 'tally'], ['step'], [9750, -2094], 90, 9, 1.6],
] as const;

describe('piers and ponds of three lands', () => {
  it.each(PIERS)('%s: %s', (land, id, things, people, mid, facing, long, wide) => {
    const p = place(land, id), who = (SHIPPED_FACTS as unknown as Record<string, { reach: number; who: Record<string, At> }>)[`${land}:${id}`];
    const spots = [...things.map((t) => [t, p.run.things[t]] as const), ...people.map((w) => [w, p.run.people.find((q) => q.id === w)!.day[0]] as const), ...(p.run.changed ?? []).filter((c) => c.id === 'usualSacks').map((c) => [c.id, c] as const)];
    for (const [name, s] of spots) {
      const [x, y] = on(s.at!, mid as unknown as At, facing);
      expect(Math.abs(x), name).toBeLessThan(long); expect(y, name).toBeLessThan(wide);
      expect(s.up ?? 0, name).toBeGreaterThan(1); expect(far(s.at!, p.at), name).toBeLessThan(p.reach);
      if (who.who[name]) expect(far(who.who[name], s.at!), name).toBeLessThan(1);
    }
    expect(who.reach).toBe(p.reach);
    for (const [i, a] of spots.entries()) for (const b of spots.slice(i + 1)) expect(far(a[1].at!, b[1].at!), `${a[0]} and ${b[0]}`).toBeGreaterThan(1.2);
  });
  it('Dewfield has a pond with lotus, and a small one beside it, each at its own spot', () => {
    const p = place('leviathanCoast', 'townDewfield'), pond = (m: string) => p.entries.places!.find((x) => x.model === m)!.near;
    for (const [t, m] of [['pond', 'pondLarge'], ['ducks', 'pondLarge'], ['sidePond', 'pondSmall']]) expect(far(p.run.things[t].at, pond(m)), t).toBeLessThan(4.6);
    expect(far(pond('pondLarge'), pond('pondSmall'))).toBeGreaterThan(5.4);
  });
});
