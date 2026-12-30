// The common beasts of the last two lands against the lands before them (the owner's card c71, ledger row L3907).
// Run in short parts, each kept in the temp folder, then put together:
//   npx vitest run scripts/last-lands-report.test.ts --mode lastlands --maxWorkers=1 -t "part before"
//   ... -t "part x1.00" (x1.25 to x2.50), -t "part monastery", -t "part proposed", and at last -t "the tables"
// Skipped in the normal run. It changes no figure of the game: the vitality tried is put on the beasts in memory only, and taken off again.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { MONSTERS, REGIONS } from '../src/data/combat';
import { STRIKE_SEC } from '../src/data/hunt';
import { ITEMS } from '../src/data/items';
import { REALMS } from '../src/data/realms';
import { HERO_QTY, HERO_STONES_PER_KILL } from '../src/data/renown';
import { ORDER_KILLS } from '../src/data/steamCrafts';
import type { PathId } from '../src/data/types';
import { CACHE_KILLS, GRUDGE_PAY_KILLS } from '../src/data/wilds';
import { gearUp, newSimGame } from '../src/engine/balance/sim';
import { type Game, OFFLINE_STEP_SEC } from '../src/engine/game';
import { playerStats } from '../src/engine/stats';
import { strike } from '../src/engine/systems/hunt';
import { addItem } from '../src/engine/systems/inventory';
import { landKillWorth } from '../src/engine/systems/wilds';

const RUN = import.meta.env.MODE === 'lastlands';
const KEPT = join(tmpdir(), 'last-lands');
const LAST = ['cloudpiercer', 'southernWilds'];
/** The two lands just before in the order of the lands, then the other land of their realm. Core Formation goes there. */
const NEAR = ['thousandIsles', 'ghostlightFens'], CORE = [...NEAR, 'leviathanCoast'];
/** The same builds in every land: the sword the reports use, and one each of another kind of fighter. */
const BUILDS: PathId[] = ['jian', 'quan', 'spell'];
const SEEDS = [7, 11], SEC = 900;
/** Step by step, and never three times. */
const STEPS = [1, 1.25, 1.5, 1.75, 2, 2.25, 2.5];
/**
 * What each beast would be given, chosen after the steps were read. The first four already beat every newcomer (they bite hard), so
 * they get the smallest step; the other four hurt no more than the Monastery's and take the longer fight.
 */
const PROPOSED: Record<string, number> = {
  cloudCrane: 1.25, snowLeopard: 1.25, failedAscendant: 1.25, shadowTiger: 1.25,
  canopyWeaver: 1.75, walkingElder: 1.75, cliffApe: 2, ancientTusker: 2,
};

type When = 'arriving' | 'leaving';
const commons = (land: string): string[] => REGIONS.find((r) => r.id === land)!.monsters.filter((id) => !MONSTERS[id].boss);
const EIGHT = LAST.flatMap(commons);
const median = (xs: number[]): number => { const s = [...xs].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN; };
const KEYS = ['kill', 'hand', 'stones', 'xp', 'goods', 'hurt', 'heals'] as const;
type Key = (typeof KEYS)[number];
type Fought = Record<Key, number> & { died: boolean };
type Row = Record<Key, number> & { land: string; id: string; when: When; died: number; of: number };

/**
 * One build against one beast for a quarter of an hour. Arriving: the first stage of the land's realm, still in the gear and
 * with the arts of the realm before. Leaving: its last stage, in that realm's own gear.
 */
function cultivator(realm: number, when: When, path: PathId, seed: number): Game {
  const g = newSimGame(seed), s = g.state;
  s.player.realm = realm;
  s.player.stage = when === 'arriving' ? 0 : REALMS[realm].stageNames.length - 1;
  gearUp(g, when === 'arriving' ? realm - 1 : realm, path);
  s.player.hp = playerStats(s, g.mods()).maxHp;
  return g;
}
function fight(land: string, id: string, realm: number, when: When, path: PathId, seed: number): Fought {
  const g = cultivator(realm, when, path, seed), s = g.state, m = MONSTERS[id];
  const heal = s.autoHeal.itemId!, bank0 = { ...s.bank }, stones0 = s.spiritStones, xp0 = s.paths[path].xp, full = s.player.hp;
  g.startCombat(land, id);
  if (s.action?.type !== 'combat') throw new Error(`no fight with ${id} in ${land}`);
  const kills: number[] = [];
  let t = 0, last = 0, had = 0;
  while (t < SEC && s.action?.type === 'combat') {
    g.simulate(0.5, 0.1);
    t += 0.5;
    const n = s.stats.kills ?? 0;
    if (n > had) { for (let i = had; i < n; i++) kills.push((t - last) / (n - had)); last = t; had = n; }
  }
  const hour = SEC / 3600; // one who falls earns no more in that quarter of an hour
  let goods = 0;
  for (const [item, n] of Object.entries(s.bank)) if (item !== heal) goods += Math.max(0, (n ?? 0) - (bank0[item] ?? 0)) * (ITEMS[item]?.sellPrice ?? 0);
  const out = {
    kill: kills.length ? median(kills) : Infinity, hand: NaN, stones: (s.spiritStones - stones0) / hour, xp: (s.paths[path].xp - xp0) / hour, goods: goods / hour,
    hurt: ((s.stats.damageTaken ?? 0) / full / (t / 60)) * 100, heals: ((bank0[heal] ?? 0) - (s.bank[heal] ?? 0)) / hour, died: (s.stats.defeats ?? 0) > 0,
  };
  // By hand: plain strikes only, without arts or bursts, and never a miss of the player's own.
  s.map.regionId = land;
  let dealt = 0, blows = 0;
  for (let i = 0; i < 200; i++) { const b = strike(g, id); if (b) { blows++; dealt += b.hit ? b.amount : 0; } }
  if (dealt) out.hand = (m.hp / (dealt / blows)) * Math.max(STRIKE_SEC, playerStats(s, g.mods()).attackIntervalSec);
  return out;
}
function rows(land: string, ids: string[], realm: number): Row[] {
  return ids.flatMap((id) => (['arriving', 'leaving'] as const).map((when) => {
    const all = BUILDS.flatMap((p) => SEEDS.map((seed) => fight(land, id, realm, when, p, seed)));
    return { land, id, when, ...(Object.fromEntries(KEYS.map((k) => [k, median(all.map((x) => x[k]))])) as Record<Key, number>), died: all.filter((x) => x.died).length, of: all.length };
  }));
}

/** Their vitality before any change, written down: the report says the same once the change is in the game. */
const real = new Map(Object.entries({ cloudCrane: 45_900, snowLeopard: 51_300, cliffApe: 70_200, failedAscendant: 64_260, ancientTusker: 68_040, canopyWeaver: 54_000, shadowTiger: 48_600, walkingElder: 77_220 }));
const inGame = new Map(EIGHT.map((id) => [id, MONSTERS[id]?.hp]));
/** The vitality tried, in memory. What a kill pays stays: a request, a find and an order are paid by it too (landKillWorth). */
const tougher = (by: (id: string) => number) => { for (const id of EIGHT) MONSTERS[id].hp = Math.round(real.get(id)! * by(id)); };
afterEach(() => { for (const [id, hp] of inGame) MONSTERS[id].hp = hp; });
const label = (by: number) => `x${by.toFixed(2)}`;
const file = (part: string) => join(KEPT, `${part}.json`);
// "None fell" is no number in JSON: it is kept as null and read back.
const keep = (part: string, r: Row[]) => { mkdirSync(KEPT, { recursive: true }); writeFileSync(file(part), JSON.stringify(r)); expect(r.length).toBeGreaterThan(0); };
const read = (part: string): Row[] => (existsSync(file(part)) ? (JSON.parse(readFileSync(file(part), 'utf8')) as Row[]).map((r) => ({ ...r, kill: r.kill ?? Infinity })) : []);

const n0 = (x: number | null) => (x === null || Number.isNaN(x) ? '-' : Number.isFinite(x) ? Math.round(x).toLocaleString('en-GB') : 'none fell');
const mid = (r: Row[], k: Key, when?: When) => median(r.filter((x) => !when || x.when === when).map((x) => x[k]));
const HEAD = ['| Land | Beast | Who | Falls in, s | By hand, s | Health lost a minute | Heals an hour | Stones an hour | Path experience an hour | Goods an hour | Beaten |', '|---|---|---|---|---|---|---|---|---|---|---|'];
const line = (r: Row) => `| ${r.land} | ${MONSTERS[r.id].name} | ${r.when} | ${n0(r.kill)} | ${n0(r.hand)} | ${n0(r.hurt)}% | ${n0(r.heals)} | ${n0(r.stones)} | ${n0(r.xp)} | ${n0(r.goods)} | ${r.died} of ${r.of} |`;
const short = (name: string, r: Row[]) => `| ${name} | ${(['arriving', 'leaving'] as const).map((w) => `${n0(mid(r, 'kill', w))} | ${n0(mid(r, 'hurt', w))}% | ${n0(mid(r, 'stones', w))} | ${n0(mid(r, 'goods', w))}`).join(' | ')} | ${r.reduce((n, x) => n + x.died, 0)} of ${r.reduce((n, x) => n + x.of, 0)} |`;

describe.skipIf(!RUN)('the common beasts of the last two lands', () => {
  for (const [name, by] of [['now', () => 1], ['proposed', (id: string) => PROPOSED[id]]] as const) it(`vault and away ${name}`, () => {
    tougher(by);
    const said: string[] = [];
    // One run of the Sealed Reliquary, the only vault with one of the eight in it.
    for (const when of ['arriving', 'leaving'] as const) for (const path of BUILDS) for (const seed of SEEDS) {
      const g = cultivator(4, when, path, seed), s = g.state;
      addItem(s, 'sealed_key', 1);
      g.startDungeon('vaultReliquary', 1);
      if (s.action?.type !== 'dungeon') throw new Error('the vault did not open');
      let t = 0, floor = 0;
      while (t < 3600 && s.action?.type === 'dungeon') { floor = s.action.index; g.simulate(0.5, 0.1); t += 0.5; }
      said.push(`${when} ${path} ${seed}: ${(s.stats.dungeonClears ?? 0) > 0 ? 'cleared' : `ended at foe ${floor + 1}`} after ${Math.round(t)} s`);
    }
    // An hour's hunt with the page open and an hour away, for one who is leaving.
    for (const [land, id] of [['southernWilds', 'ancientTusker'], ['cloudpiercer', 'cloudCrane']]) for (const away of [false, true]) {
      const g = cultivator(4, 'leaving', 'jian', 7);
      g.startCombat(land, id);
      g.simulate(3600, away ? OFFLINE_STEP_SEC : 0.1, away);
      said.push(`${id}, an hour ${away ? 'away' : 'there'}: ${g.state.stats.kills ?? 0} kills`);
    }
    console.log(`${name}\n${said.join('\n')}`);
    expect(said).toHaveLength(16);
  }, 600_000);
  it('part before', () => keep('before', CORE.flatMap((l) => rows(l, commons(l), 3))), 600_000);
  // The other grounds of Nascent Soul on the website: whoever hunts there chooses between all of these.
  it('part monastery', () => keep('monastery', ['sunderedMonastery', 'fallenBattlefield'].flatMap((l) => rows(l, commons(l).filter((id) => MONSTERS[id].realm <= 4), 4))), 600_000);
  for (const by of STEPS) it(`part ${label(by)}`, () => { tougher(() => by); keep(label(by), LAST.flatMap((l) => rows(l, commons(l), 4))); }, 600_000);
  it('part proposed', () => { expect(Object.keys(PROPOSED).sort()).toEqual([...EIGHT].sort()); tougher((id) => PROPOSED[id]); keep('proposed', LAST.flatMap((l) => rows(l, commons(l), 4))); }, 600_000);

  it('the tables', () => {
    const before = read('before'), near = before.filter((r) => NEAR.includes(r.land)), other = read('monastery'), now = read(label(1));
    expect(near.length && other.length && now.length).toBeTruthy();
    const steps = [...STEPS.map((by) => [`vitality ${label(by)}`, read(label(by))] as const), ['as proposed', read('proposed')] as const].filter(([, r]) => r.length);
    const md = ['# The common beasts of the last two lands, measured', '',
      `Written by \`scripts/last-lands-report.test.ts\` on ${new Date().toISOString().slice(0, 10)}. Builds: ${BUILDS.join(', ')}, seeds ${SEEDS.join(' and ')}, a quarter of an hour a fight; every figure is the median of the six. Arriving: first stage of the land's realm, in the gear and arts of the realm before. Leaving: its last stage, in its own gear. Nothing in the game is changed.`,
      '', '## In short', '', '| | Arriving: falls in, s | health lost a minute | stones an hour | goods an hour | Leaving: falls in, s | health lost a minute | stones an hour | goods an hour | Beaten |', '|---|---|---|---|---|---|---|---|---|---|',
      short('Isles and Fens, the two just before', near), short('with the Coast', before), ...steps.map(([name, r]) => short(`Last two, ${name}`, r)),
      ...['sunderedMonastery', 'fallenBattlefield'].map((l) => short(REGIONS.find((r) => r.id === l)!.name, other.filter((r) => r.land === l)))];
    // If the stones of a kill rose just so far that an hour brings what it does today. A kill's stones and the hour's go up in step,
    // so this is reckoned from the fights above and not fought again.
    md.push('', '## If the pay is raised with it, so that an hour brings what it does today', '', '| Land | Vitality | Stones an hour, vitality alone | Pay needed | Stones a kill | Grudge | Hero’s request | Order, before its goods | Cache |', '|---|---|---|---|---|---|---|---|---|');
    for (const [name, r] of steps) for (const land of LAST) {
      const of = (all: Row[]) => mid(all.filter((x) => x.land === land), 'stones');
      const up = of(now) / of(r), kill = landKillWorth(land) * up;
      md.push(`| ${land} | ${name} | ${n0(of(r))} | x ${up.toFixed(2)} | ${n0(kill)} | ${n0(kill * GRUDGE_PAY_KILLS)} | ${n0(kill * HERO_QTY * HERO_STONES_PER_KILL)} | ${n0(kill * ORDER_KILLS)} | ${n0(kill * CACHE_KILLS)} |`);
    }
    md.push('', '## The lands of Core Formation', '', ...HEAD, ...before.map(line), '', '## The other grounds of Nascent Soul', '', ...HEAD, ...other.map(line));
    for (const [name, r] of steps) md.push('', `## The last two lands, ${name}`, '', ...HEAD, ...r.map(line));
    writeFileSync(new URL('../docs/world-plan/finish/LAST-LANDS.md', import.meta.url), md.join('\n') + '\n');
  });
});
