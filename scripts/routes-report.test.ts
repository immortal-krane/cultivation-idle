// Routes report: `npm run routes` writes docs/ROUTES-REPORT.md. Skipped during the normal test run.
//
// Does a fresh character have to cross into another way of playing to climb? Two parts.
//
// 1. Time. The progression bot (engine/balance/sim.ts) climbs to Void Refinement two ways over many
//    seeds: meditating only (no crafting, no fighting, no sect), and prepared (the realm's breakthrough
//    pill, tribulation talismans and gear at every attempt: what crafting or buying for a breakthrough
//    is worth). The gap is what the side activities buy you, in hours.
// 2. Reach. What each breakthrough asks for, item by item, and whether a crafter (recipes, with their
//    level and realm gates, and markets), a fighter (beasts at or below your realm, dungeons, markets)
//    or a sectless player (everything but the sects' shelves) can get it before the realm it is for.
//    An item whose every source sits behind the very gate it is needed for is a circular prerequisite.
import { writeFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MONSTERS, REGIONS } from '../src/data/combat';
import { DUNGEONS } from '../src/data/dungeons';
import { ITEMS } from '../src/data/items';
import { REGION_MAP } from '../src/data/map';
import { REALMS, realmTitle } from '../src/data/realms';
import { COMMON_TREASURY, SECTS } from '../src/data/sects';
import { marketStock, SETTLEMENTS } from '../src/data/settlements';
import { SKILL_ACTIONS, SKILLS } from '../src/data/skills';
import { breakthroughPillsFor, simulateProgression } from '../src/engine/balance/sim';
import { TALISMAN_ID } from '../src/engine/systems/tribulation';

const RUN = import.meta.env.MODE === 'routes';
const SEEDS = Number(process.env.ROUTES_SEEDS ?? 30);
const UNTIL = Number(process.env.ROUTES_UNTIL ?? 6);
const HOURS = Number(process.env.ROUTES_HOURS ?? 400);
const OUT = process.env.ROUTES_OUT ?? 'docs/ROUTES-REPORT.md';
const WARDING_PILL = 'thunder_warding_pill';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 0, 15, 8, 0, 0));
});
afterEach(() => vi.useRealTimers());

type Route = 'crafter' | 'fighter' | 'sectless';

/** What each route counts. A sect's shelf is open to the crafter and the fighter: they can join one. */
const ROUTE_HAS: Record<Route, { craft: boolean; fight: boolean; shelf: boolean }> = {
  crafter: { craft: true, fight: false, shelf: true },
  fighter: { craft: false, fight: true, shelf: true },
  sectless: { craft: true, fight: true, shelf: false },
};

/** The first way this route gets the item while standing at `realm`, or null. Ingredients by the same route. */
function way(itemId: string, realm: number, route: Route, depth = 0): string | null {
  const has = ROUTE_HAS[route];
  // Markets in lands whose roads your realm survives: every route.
  for (const t of SETTLEMENTS) {
    const land = REGION_MAP.find((r) => r.id === t.regionId);
    if ((land?.realmReq ?? 0) > realm) continue;
    if (marketStock(t).some((e) => e.itemId === itemId)) return `market in ${t.name}`;
  }
  if (has.craft) {
    // What the ground gives up while gathering in a land you can reach.
    for (const land of REGION_MAP) if (land.realmReq <= realm && land.natives.some((n) => n.itemId === itemId)) return `gathered in ${land.id}`;
    for (const a of Object.values(SKILL_ACTIONS)) {
      if (a.lost || !a.outputs.some((o) => o.itemId === itemId && o.chance === undefined)) continue;
      if ((a.realmReq ?? 0) > realm || a.level > REALMS[realm].skillCap) continue;
      if (depth > 2 || a.inputs.every((i) => way(i.itemId, realm, route, depth + 1) !== null)) return `${SKILLS[a.skill].name}: ${a.name}, level ${a.level}`;
    }
  }
  if (has.fight) {
    for (const region of REGIONS) {
      for (const id of region.monsters) {
        const m = MONSTERS[id];
        if (m && m.realm <= realm && m.loot.some((l) => l.itemId === itemId)) return `dropped by ${m.name} (${realmTitle(m.realm)})`;
      }
    }
    for (const d of DUNGEONS) if ([...d.chest.loot, ...d.firstClear].some((l) => l.itemId === itemId)) return `the ${d.name}`;
  }
  if (has.shelf) {
    if (COMMON_TREASURY.some((e) => e.itemId === itemId)) return 'every sect’s shelf';
    const sect = SECTS.find((x) => [...x.treasury, ...x.library].some((e) => e.itemId === itemId));
    if (sect) return `${sect.name}’s shelf`;
  }
  return null;
}

function reach(itemId: string, realm: number): Record<Route, string | null> {
  return { crafter: way(itemId, realm, 'crafter'), fighter: way(itemId, realm, 'fighter'), sectless: way(itemId, realm, 'sectless') };
}

/** For a recipe the crafter cannot finish alone: the ingredients only another route reaches. */
function crossings(itemId: string, realm: number): string[] {
  const out: string[] = [];
  for (const a of Object.values(SKILL_ACTIONS)) {
    if (a.lost || !a.outputs.some((o) => o.itemId === itemId && o.chance === undefined)) continue;
    for (const i of a.inputs) if (!way(i.itemId, realm, 'crafter')) out.push(`${ITEMS[i.itemId]?.name ?? i.itemId} (${way(i.itemId, realm, 'fighter') ?? 'no route'})`);
  }
  return [...new Set(out)];
}

interface Row {
  target: number;
  item: string;
  routes: Record<Route, string | null>;
}

function trace(): Row[] {
  const rows: Row[] = [];
  for (let target = 1; target <= Math.min(UNTIL + 3, REALMS.length - 1); target++) {
    const at = target - 1;
    const asks = [...breakthroughPillsFor(target)];
    if (REALMS[target].tribulation) asks.push(TALISMAN_ID, WARDING_PILL);
    for (const item of asks) if (ITEMS[item]) rows.push({ target, item, routes: reach(item, at) });
  }
  return rows;
}

const median = (xs: number[]) => {
  const v = [...xs].sort((a, b) => a - b);
  return v.length ? v[Math.floor(v.length / 2)] : NaN;
};
const h = (x: number | null | undefined) => (x === null || x === undefined || Number.isNaN(x) ? '—' : `${x.toFixed(1)} h`);

describe.skipIf(!RUN)('routes report', () => {
  it('writes the report', () => {
    const runs = (policy: 'meditation' | 'prepared') =>
      Array.from({ length: SEEDS }, (_, i) => simulateProgression({ seed: i + 1, hours: HOURS, stepSec: 2, decideEverySec: 20, untilRealm: UNTIL, policy }));
    const med = runs('meditation');
    const prep = runs('prepared');
    const timeRows: string[] = [];
    for (let r = 1; r <= UNTIL; r++) {
      const a = med.map((x) => x.realmHours[r]).filter((x): x is number => x !== null);
      const b = prep.map((x) => x.realmHours[r]).filter((x): x is number => x !== null);
      const ma = median(a);
      const mb = median(b);
      timeRows.push(`| ${realmTitle(r)} | ${h(ma)} (${a.length}/${SEEDS}) | ${h(mb)} (${b.length}/${SEEDS}) | ${Number.isFinite(ma) && Number.isFinite(mb) ? `${(ma / mb).toFixed(2)}×` : '—'} |`);
    }
    const rows = trace();
    const gaps = rows.filter((r) => !r.routes.crafter || !r.routes.fighter || !r.routes.sectless);
    const circular = rows.filter((r) => !r.routes.crafter && !r.routes.fighter && !r.routes.sectless);
    const md = [
      '# Routes report',
      '',
      `Written by \`npm run routes\` (${SEEDS} seeds, to ${realmTitle(UNTIL)}, at most ${HOURS} hours each). Medians; the count is how many seeds got there.`,
      '',
      '## Time to each realm',
      '',
      'Meditation only is the independent route: no crafting, no fighting, no sect. Prepared brings the realm’s breakthrough pill, tribulation talismans and gear to every attempt, which is what crafting or buying for a breakthrough is worth.',
      '',
      '| Realm | Meditation only | Prepared | Meditation ÷ prepared |',
      '| --- | ---: | ---: | ---: |',
      ...timeRows,
      '',
      '## What each breakthrough asks for, by route',
      '',
      'Standing at the realm before. Crafter: recipes your realm and its level cap allow (inputs traced one step), and markets in lands your realm can travel to. Fighter: beasts at or below your realm, dungeons, markets. Sectless: everything but a sect’s shelf. A sect’s shelf counts for the crafter and the fighter (they can join).',
      '',
      '| Into | Item | Crafter | Fighter | Sectless |',
      '| --- | --- | --- | --- | --- |',
      ...rows.map((r) => `| ${realmTitle(r.target)} | ${ITEMS[r.item].name} | ${r.routes.crafter ?? '**none**'} | ${r.routes.fighter ?? '**none**'} | ${r.routes.sectless ?? '**none**'} |`),
      '',
      `Items some route cannot reach before its realm: ${gaps.length}. Reachable by no route (circular): ${circular.length}.`,
      '',
      ...gaps
        .filter((r) => !r.routes.crafter)
        .map((r) => `- Crafting ${ITEMS[r.item].name} for ${realmTitle(r.target)} needs, from outside crafting: ${crossings(r.item, r.target - 1).join(', ') || 'a recipe above the level cap'}.`),
      '',
    ].join('\n');
    writeFileSync(OUT, md);
    expect(rows.length).toBeGreaterThan(0);
  }, 6 * 3600_000);
});
