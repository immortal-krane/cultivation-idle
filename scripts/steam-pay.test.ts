// What a day's jobs in the Steam world pay, by land, beside hunting there. Written by hand when asked for, and skipped otherwise:
//   npx vitest run scripts/steam-pay.test.ts --mode pay
// It writes the numbers to unity/out/pay.json; docs/world-plan/improve/PAY.md says what they mean. Limits are in src/steam/checks/economy.test.ts.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { ITEMS } from '../src/data/items';
import { MONSTERS } from '../src/data/combat';
import { REGIONS } from '../src/data/combat';
import { landKillWorth } from '../src/engine/systems/wilds';
import type { Task } from '../src/steam/tasks/types';
import { defs, files, landIn, LANDS, tasks } from '../src/steam/checks/world';
import { LIVING } from '../src/steam/living/list';

/** Metres a second at a run (Walker.cs), and the seconds a mark takes to be done and answered. Reading is not counted: somebody in a hurry. */
const RUN = 6.2, MARK = 4;
interface Laid { places: Record<string, { at?: number[]; run?: { marks?: Record<string, { at?: number[] }> } }> }
const second = new Set([...files.flatMap((f) => f.more.flatMap((m) => m.tasks ?? [])), ...LIVING.events.flatMap((e) => e.tasks ?? [])].map((t) => t.id));
const onDays = new Set(LIVING.events.flatMap((e) => e.tasks ?? []).map((t) => t.id));
const worth = (t: Task): number => (t.pay ? ('stones' in t.pay ? t.pay.stones : ITEMS[t.pay.itemId].sellPrice) : 0);
const far = (a: number[], b: number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
const kills = new Map<string, number[]>();
for (const m of readFileSync('docs/BALANCE_REPORT.md', 'utf8').matchAll(/^\| ([^|]+) \| ([^|]+) \| [^|]+ \| ([\d.]+) \|/gm)) {
  const r = REGIONS.find((x) => x.name === m[1]), who = Object.values(MONSTERS).find((x) => x.name === m[2]);
  if (r && who && !who.boss) kills.set(r.id, [...(kills.get(r.id) ?? []), +m[3]]);
}

it.skipIf(import.meta.env.MODE !== 'pay')('writes what a day pays', () => {
  const rows = LANDS.map((land) => {
    const laid = (JSON.parse(readFileSync(`shared/world/spots/${land}.json`, 'utf8')) as Laid).places;
    const jobs = tasks.filter((t) => t.land === land && t.again && t.pay), kill = landKillWorth(land);
    const sum = (l: Task[]): number => l.reduce((n, t) => n + worth(t), 0) / kill;
    let sec = 0, unlaid = 0; const at: number[][] = [];
    for (const t of jobs) {
      const p = laid[t.id.slice(t.id.indexOf(':') + 1, t.id.lastIndexOf('.'))]; if (p?.at) at.push(p.at); let was: number[] | undefined;
      for (const part of t.parts) if (part.is === 'marks') for (const m of part.marks.slice(0, part.need ?? part.marks.length)) {
        const here = p?.run?.marks?.[m.id]?.at; if (!here) unlaid++; else { if (was) sec += far(was, here) / RUN; was = here; } sec += MARK + (m.after ?? 0);
      } else sec += MARK * 2;
    }
    const left = [...at]; let here = left.shift(), road = 0;
    while (here && left.length) { left.sort((a, b) => far(a, here!) - far(b, here!)); road += far(here, left[0]) / RUN; here = left.shift(); }
    const rate = kills.get(land) ?? [], perMin = rate.length ? rate.reduce((a, b) => a + b, 0) / rate.length : NaN;
    const dearest = jobs.reduce((a, t) => (worth(t) > worth(a) ? t : a), jobs[0]);
    return { land, kill, jobs: jobs.length, first: sum(jobs.filter((t) => !second.has(t.id))), all: sum(jobs), special: sum(jobs.filter((t) => onDays.has(t.id))), stones: sum(jobs) * kill, dearest: dearest?.id, dearestKills: dearest ? worth(dearest) / kill : 0, workMin: sec / 60, roadMin: road / 60, perMin, unlaid,
      supplies: defs.supplies.filter((d) => d.place && landIn(d.place) === land).length, courses: tasks.filter((t) => t.land === land && t.course).length };
  });
  // Given each once ever, or by a day's one lesson.
  const gains = tasks.flatMap((t) => [t.gives, ...Object.values(t.givesBy ?? {})].filter((x) => !!x).map((x) => ({ t, x: x! })));
  const once = { insight: gains.filter((g) => g.x.insight).length, karma: gains.filter((g) => g.x.karma).length, karmaSum: gains.reduce((n, g) => n + Math.abs(g.x.karma ?? 0), 0), body: gains.filter((g) => g.x.body).length, skill: gains.filter((g) => g.x.skill).length };
  mkdirSync('unity/out', { recursive: true });
  writeFileSync('unity/out/pay.json', JSON.stringify({ rows, once }, null, 1));
  expect(rows).toHaveLength(16);
});
