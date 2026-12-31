// Ways that were led round what they went through (docs/world-plan/finish/ways-mend.mjs). The plans have them for the lands' next build, and the
// game has them in a list of its own until then (Scripts/Game/School.Ways.cs). The two must say the same. That the ways are clear is measured
// against the built lands, which only the building PC has: node docs/world-plan/finish/ways-clear.mjs
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

interface Turn { walk?: number[][]; at?: number[]; facing?: number; up?: number; does?: string }
interface Plan { places: Record<string, { run: { people?: ({ id: string; day?: Turn[] } & Turn)[]; crowd?: Turn[] } }> }
const plans = new Map<string, Plan>();
const planOf = (land: string): Plan => { let p = plans.get(land); if (!p) plans.set(land, p = JSON.parse(readFileSync(`shared/world/spots/${land}.json`, 'utf8')) as Plan); return p; };
const rows = readFileSync('unity/AscendantDaoSteam/Assets/Resources/WaysMended.txt', 'utf8').trim().split(/\r?\n/).map((l) => l.split('|'));
const long = (w: number[][]): number => w.slice(1).reduce((s, q, i) => s + Math.hypot((q[0] ?? 0) - (w[i]?.[0] ?? 0), (q[1] ?? 0) - (w[i]?.[1] ?? 0)), 0);

describe('ways that were led round what they went through', () => {
  it('says the same to the game as the plans say to the build', () => {
    expect(rows.length).toBeGreaterThan(50);
    for (const [where = '', who = '', nth = '', , , way = ''] of rows) {
      const [land = '', place = ''] = where.split(':'), run = planOf(land).places[place]?.run, one = run?.people?.find((q) => q.id === who), turn = who ? (one?.day ?? (one ? [one] : []))[Number(nth)] : run?.crowd?.find((t) => t.walk?.map((q) => q.join(',')).join(' ') === way), name = `${where} ${who} ${nth}`;
      expect(turn, name).toBeDefined();
      if (way.startsWith('at ')) {
        const [, at = '', facing, up] = way.split(' ');
        expect([turn?.walk, turn?.at?.join(','), turn?.facing, turn?.up ?? 0, turn?.does], name).toEqual([undefined, at, Number(facing), Number(up), 'stands']);
      } else expect(turn?.walk?.map((q) => q.join(',')).join(' '), name).toBe(way);
    }
  });
  it('never takes a mended way for the old one', () => {
    // Nor for another's: the nameless of one place are told apart by their old ways only.
    for (const [where, who, nth, , , way = ''] of rows) if (!way.startsWith('at ')) {
      const w = way.split(' ').map((q) => q.split(',').map(Number));
      for (const o of rows) if (o[0] === where && o[1] === who && o[2] === nth) expect(w.length === Number(o[3]) && Math.abs(long(w) - Number(o[4])) <= 0.15, `${where} ${who}`).toBe(false);
    }
  });
  it('gives two of the nameless one new way only if they had one old way', () => {
    const nameless = rows.filter((r) => !r[1]); expect(nameless.length).toBeGreaterThan(0);
    for (const a of nameless) for (const b of nameless) if (a[0] === b[0] && a[3] === b[3] && Math.abs(Number(a[4]) - Number(b[4])) <= 0.3) expect(a[5], a[0]).toBe(b[5]);
  });
});
