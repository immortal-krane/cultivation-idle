// The common beasts of the last two lands against the lands before them (the owner's card c71, ledger row L3907).
// `npx vitest run scripts/last-lands-report.test.ts --mode lastlands` writes docs/world-plan/finish/LAST-LANDS.md. Skipped in the
// normal run. It changes no figure of the game: the vitality tried is put on the beasts in memory only, and taken off again.
import { writeFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { MONSTERS, REGIONS } from '../src/data/combat';
import { ITEMS } from '../src/data/items';
import type { PathId } from '../src/data/types';
import { gearUp, newSimGame } from '../src/engine/balance/sim';
import { strike } from '../src/engine/systems/hunt';
import { STRIKE_SEC } from '../src/data/hunt';
import { playerStats } from '../src/engine/stats';

const RUN = import.meta.env.MODE === 'lastlands';
/** The two last lands, then every land of the step before them; the first two of those are the ones just before in the order of the lands. */
const LAST = ['cloudpiercer', 'southernWilds'];
const BEFORE = ['thousandIsles', 'ghostlightFens', 'leviathanCoast', 'fallenBattlefield'];
/** The same builds in every land: the sword the reports use, and one each of another kind of fighter. */
const BUILDS: PathId[] = ['jian', 'quan', 'spell'];
/** Step by step, and never three times at once. */
const STEPS = [1, 1.25, 1.5, 1.75, 2, 2.25];
const SEC = 900, SEEDS = [7, 11, 23];

const commons = (land: string): string[] => REGIONS.find((r) => r.id === land)!.monsters.filter((id) => !MONSTERS[id].boss);
const median = (xs: number[]): number => { const s = [...xs].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN; };

interface Fought { kill: number; hand: number; stones: number; goods: number; hurt: number; heals: number; died: boolean }
/** One build against one beast for a quarter of an hour, at the beast's own realm and stage or at the one given. */
function fight(land: string, id: string, path: PathId, seed: number, at?: { realm: number; stage: number }): Fought {
  const g = newSimGame(seed), s = g.state, m = MONSTERS[id];
  s.player.realm = at?.realm ?? m.realm;
  s.player.stage = at?.stage ?? m.stage;
  gearUp(g, s.player.realm, path);
  const heal = s.autoHeal.itemId!, bank0 = { ...s.bank }, stones0 = s.spiritStones, full = playerStats(s, g.mods()).maxHp;
  g.startCombat(land, id);
  const kills: number[] = [];
  let t = 0, last = 0, had = 0;
  while (t < SEC && s.action?.type === 'combat') {
    g.simulate(0.5, 0.1);
    t += 0.5;
    const n = s.stats.kills ?? 0;
    if (n > had) { for (let i = had; i < n; i++) kills.push((t - last) / (n - had)); last = t; had = n; }
  }
  const died = (s.stats.defeats ?? 0) > 0, hours = Math.max(t, 1) / 3600;
  let goods = 0;
  for (const [item, n] of Object.entries(s.bank)) if (item !== heal) goods += Math.max(0, (n ?? 0) - (bank0[item] ?? 0)) * (ITEMS[item]?.sellPrice ?? 0);
  // By hand: plain strikes only, without arts, bursts or a miss of the player's own.
  s.map.regionId = land;
  let dealt = 0, blows = 0;
  for (let i = 0; i < 200; i++) { const b = strike(g, id); if (b) { blows++; dealt += b.hit ? b.amount : 0; } }
  const every = Math.max(STRIKE_SEC, playerStats(s, g.mods()).attackIntervalSec);
  return {
    kill: kills.length ? median(kills) : Infinity, hand: dealt ? (m.hp / (dealt / blows)) * every : NaN,
    stones: (s.spiritStones - stones0) / hours, goods: goods / hours,
    hurt: ((s.stats.damageTaken ?? 0) / full / (t / 60)) * 100, heals: ((bank0[heal] ?? 0) - (s.bank[heal] ?? 0)) / hours, died,
  };
}
interface Row { land: string; beast: string; kill: number; hand: number; stones: number; goods: number; hurt: number; heals: number; died: number; of: number }
function row(land: string, id: string, at?: { realm: number; stage: number }): Row {
  const all = BUILDS.flatMap((p) => SEEDS.map((seed) => fight(land, id, p, seed, at)));
  const mid = (k: 'kill' | 'hand' | 'stones' | 'goods' | 'hurt' | 'heals') => median(all.map((x) => x[k]));
  return { land, beast: MONSTERS[id].name, kill: mid('kill'), hand: mid('hand'), stones: mid('stones'), goods: mid('goods'), hurt: mid('hurt'), heals: mid('heals'), died: all.filter((x) => x.died).length, of: all.length };
}
const n0 = (x: number) => (Number.isFinite(x) ? Math.round(x).toLocaleString('en-GB') : 'none fell');
const line = (r: Row) => `| ${r.land} | ${r.beast} | ${n0(r.kill)} | ${n0(r.hand)} | ${n0(r.hurt)}% | ${n0(r.heals)} | ${n0(r.stones)} | ${n0(r.goods)} | ${r.died} of ${r.of} |`;
const HEAD = ['| Land | Beast | Falls in, s | By hand, s | Health lost a minute | Heals an hour | Stones an hour | Goods an hour | Beaten |', '|---|---|---|---|---|---|---|---|---|'];
const over = (rows: Row[], k: 'kill' | 'stones' | 'goods' | 'hurt') => median(rows.map((r) => r[k]));

const kept = new Map<string, number>();
/** The vitality of the eight tried, in memory. What they pay stays as it is: a request, a find and an order are paid by it too (landKillWorth). */
function tougher(by: number): void {
  for (const id of LAST.flatMap(commons)) { if (!kept.has(id)) kept.set(id, MONSTERS[id].hp); MONSTERS[id].hp = Math.round(kept.get(id)! * by); }
}
afterEach(() => { for (const [id, hp] of kept) MONSTERS[id].hp = hp; });

describe.skipIf(!RUN)('the common beasts of the last two lands', () => {
  it('writes docs/world-plan/finish/LAST-LANDS.md', () => {
    const md = ['# The common beasts of the last two lands, measured', '', `Written by \`scripts/last-lands-report.test.ts\` on ${new Date().toISOString().slice(0, 10)}. Builds: ${BUILDS.join(', ')}, each in the gear of the realm, three seeds, a quarter of an hour a fight. Every figure is the median of the nine. No figure of the game is changed.`];
    const before = BEFORE.flatMap((l) => commons(l).map((id) => row(l, id)));
    md.push('', '## The lands before, each beast at its own rank', '', ...HEAD, ...before.map(line));
    const near = before.filter((r) => r.land === BEFORE[0] || r.land === BEFORE[1]);
    const sum: string[] = [`| Isles and Fens, the two just before | ${n0(over(near, 'kill'))} | ${n0(over(near, 'hurt'))}% | ${n0(over(near, 'stones'))} | ${n0(over(near, 'goods'))} |`, `| All four of the step before | ${n0(over(before, 'kill'))} | ${n0(over(before, 'hurt'))}% | ${n0(over(before, 'stones'))} | ${n0(over(before, 'goods'))} |`];
    for (const by of STEPS) {
      tougher(by);
      const rows = LAST.flatMap((l) => commons(l).map((id) => row(l, id)));
      md.push('', `## The last two lands, vitality x ${by}`, '', ...HEAD, ...rows.map(line));
      sum.push(`| Last two, x ${by} | ${n0(over(rows, 'kill'))} | ${n0(over(rows, 'hurt'))}% | ${n0(over(rows, 'stones'))} | ${n0(over(rows, 'goods'))} |`);
      // Whoever has only just come: the first stage of Nascent Soul against every one of the eight.
      const fresh = LAST.flatMap((l) => commons(l).map((id) => row(l, id, { realm: 4, stage: 0 })));
      sum.push(`| the same, for one new to Nascent Soul | ${n0(over(fresh, 'kill'))} | ${n0(over(fresh, 'hurt'))}% | ${n0(over(fresh, 'stones'))} | ${n0(over(fresh, 'goods'))} |`);
    }
    tougher(1);
    md.splice(3, 0, '', '## In short', '', '| | Falls in, s | Health lost a minute | Stones an hour | Goods an hour |', '|---|---|---|---|---|', ...sum);
    writeFileSync(new URL('../docs/world-plan/finish/LAST-LANDS.md', import.meta.url), md.join('\n') + '\n');
    expect(before.length).toBeGreaterThan(8);
    expect(before.every((r) => r.stones > 0)).toBe(true);
  }, 3_600_000);
});
