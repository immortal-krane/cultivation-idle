// The copyist of the Lamp Names walks before the hall and not through its front stair. A walker is kept on the ground (School.cs, Along), so a
// stair that lies on their way swallows them. The stair is 6 m wide and stands out 3.7 m beyond the base the plan knows.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

interface Plan { places: Record<string, { run: { people: { id: string; day: { walk?: [number, number][] }[] }[] }; entries: { places: { model: string; near: [number, number]; facing: number }[] } }> }

it('the copyist keeps 1.5 m from the hall of names and from its stair', () => {
  const place = (JSON.parse(readFileSync('shared/world/spots/soulValley.json', 'utf8')) as Plan).places.lampNames;
  const hall = place?.entries.places.find((h) => h.model === 'lampNameHall'), way = place?.run.people.find((p) => p.id === 'miao')?.day[0]?.walk ?? [];
  if (!hall) throw new Error('no hall of names');
  expect(way.length).toBeGreaterThan(1);
  const turn = (hall.facing * Math.PI) / 180, near: string[] = [];
  way.slice(1).forEach(([e, n], i) => {
    const [e0, n0] = way[i] ?? [e, n];
    for (let k = 0; k <= 40; k++) {
      const x = e0 + ((e - e0) * k) / 40 - hall.near[0], y = n0 + ((n - n0) * k) / 40 - hall.near[1];
      const right = -Math.cos(turn) * x + Math.sin(turn) * y, front = Math.sin(turn) * x + Math.cos(turn) * y;
      if (Math.abs(right) < 15.1 + 1.5 && Math.abs(front) < 13.1 + 1.5 || Math.abs(right) < 3 + 1.5 && front > 0 && front < 16.8 + 1.5) near.push(`${e},${n}`);
    }
  });
  expect(near).toEqual([]);
});
