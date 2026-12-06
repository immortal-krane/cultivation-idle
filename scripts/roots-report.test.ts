// Named roots report (the Spirit Roots plan): `npm run roots` writes docs/ROOTS_REPORT.md.
// Each named root awake against the same cultivator with it asleep: the climb, and real fights.
// It measures; it changes nothing in the game. Skipped during the normal test run.
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MONSTERS, REGIONS, TECHNIQUE_LIST, TECHNIQUE_SLOTS } from '../src/data/combat';
import type { NamedRootId } from '../src/data/namedRoots';
import { NAMED_ROOT_BY_ID } from '../src/data/namedRoots';
import { REALMS } from '../src/data/realms';
import type { PathId } from '../src/data/types';
import { gearUp, newSimGame, simulateProgression } from '../src/engine/balance/sim';
import type { Game } from '../src/engine/game';
import type { SpiritRoot } from '../src/engine/state';
import { playerStats } from '../src/engine/stats';

const RUN = import.meta.env.MODE === 'roots';
const env = (k: string, d: number) => Number(process.env[k] ?? d);
const median = (xs: number[]) => {
  if (!xs.length) return null;
  const a = [...xs].sort((x, y) => x - y);
  return a[Math.floor((a.length - 1) / 2)];
};
const fmtH = (h: number | null) => (h == null ? '—' : `${h.toFixed(1)} h`);
const signed = (x: number) => `${x >= 0 ? '+' : ''}${Math.round(x * 100)}%`;

type El = 'wood' | 'fire' | 'earth' | 'metal' | 'water';
const rootOf = (grade: SpiritRoot['grade'], els: El[], purity: number): SpiritRoot => ({ grade, elements: els.map((element) => ({ element, purity })) });

// ── 1. The climb ─────────────────────────────────────────────────────────────────────────────────

interface Climb {
  id: NamedRootId;
  root: SpiritRoot;
  manual: string;
  /** Set up the root's best kept-up state once it wakes. */
  keep?: (g: Game) => void;
  note: string;
}

const CLIMBS: Climb[] = [
  { id: 'chaos', root: rootOf('pseudo', ['wood', 'fire', 'earth', 'metal', 'water'], 70), manual: 'azureWoodScripture', note: 'Five elements at purity 70, the bot’s own manual.' },
  { id: 'twin', root: rootOf('earth', ['fire', 'water'], 68), manual: 'blazingSunArt', note: 'Fire and water, a fire manual all the way: it leans after six hours.' },
  { id: 'emberheart', root: rootOf('heavenly', ['fire'], 78), manual: 'blazingSunArt', note: 'A fire manual meditated without a break: the bot never lets the heat cool.' },
  { id: 'tidal', root: rootOf('heavenly', ['water'], 78), manual: 'flowingRiverSutra', note: 'Passive: the tide turns by the clock.' },
  {
    id: 'karmicThread',
    root: rootOf('human', ['wood', 'fire', 'earth'], 65),
    manual: 'azureWoodScripture',
    keep: (g) => {
      g.state.rootLife.threadUntil = 1e15;
      g.invalidate();
    },
    note: 'Best case: a companion’s ask answered every day, so a thread is always kept.',
  },
];

function climb(seed: number, c: Climb, awake: boolean, wake: number, until: number, hours: number): number | null {
  const g = newSimGame(seed, c.root, c.manual);
  simulateProgression({ game: g, seed, hours, untilRealm: wake, policy: 'prepared' });
  if (g.state.player.realm < wake) return null;
  if (awake) {
    g.state.legacy.rootsFound = [...new Set([...(g.state.legacy.rootsFound ?? []), c.id])];
    g.state.rootLife.named = c.id;
    c.keep?.(g);
    g.invalidate();
  }
  const r = simulateProgression({ game: g, seed, hours, untilRealm: until, policy: 'prepared' });
  return r.realmHours[until];
}

// ── 2. Fights ────────────────────────────────────────────────────────────────────────────────────

interface FightCase {
  id: NamedRootId;
  root: SpiritRoot;
  path: PathId;
  /** Elements for the belt, in order (the spell path's element arts). */
  belt?: El[];
  setup?: (g: Game, boss: string) => void;
  note: string;
}

const FIGHTS: FightCase[] = [
  {
    id: 'magma',
    root: rootOf('earth', ['fire', 'earth'], 68),
    path: 'jian',
    setup: (g) => {
      g.state.rootLife.heat = 5;
      g.state.rootLife.heatAt = g.state.time.worldSec;
    },
    note: 'Full heat (5 steps) at the start, then a release every 20 seconds.',
  },
  {
    id: 'blackIron',
    root: rootOf('heavenly', ['metal'], 78),
    path: 'jian',
    setup: (g) => {
      g.state.bodyRoad.realm = Math.max(g.state.bodyRoad.realm, 3);
      g.state.bodyRoad.stance = 'mountain';
    },
    note: 'Mountain stance in both runs, so only the root differs.',
  },
  { id: 'deepfrost', root: rootOf('earth', ['water', 'earth'], 68), path: 'jian', note: '' },
  {
    id: 'mirrorLake',
    root: rootOf('earth', ['water', 'metal'], 68),
    path: 'jian',
    setup: (g, boss) => {
      (g.state.stats as Record<string, number>)[`kill_${boss}`] = 1;
    },
    note: 'The boss beaten once before, in both runs.',
  },
  {
    id: 'yellowSprings',
    root: rootOf('human', ['wood', 'fire', 'earth'], 65),
    path: 'jian',
    setup: (g) => {
      g.state.rootLife.yellowStacks = 10;
    },
    note: 'Best case: all 10 stacks.',
  },
  { id: 'void', root: rootOf('human', ['wood', 'fire', 'earth'], 65), path: 'jian', note: 'The void bank starts empty and fills from wins.' },
  { id: 'void', root: rootOf('human', ['wood', 'fire', 'earth'], 65), path: 'spell', belt: ['fire', 'earth', 'wood', 'metal'], note: 'The same on the spell path, where arts carry the fight.' },
  { id: 'steamVeil', root: rootOf('earth', ['fire', 'water'], 68), path: 'spell', belt: ['fire', 'water', 'fire', 'water'], note: 'Spell path: the only path with fire and water arts.' },
  { id: 'thunderline', root: rootOf('earth', ['metal', 'wood'], 68), path: 'spell', belt: ['metal', 'wood', 'metal', 'wood'], note: 'Spell path: the only path with metal and wood arts.' },
  {
    id: 'primordial',
    root: rootOf('pseudo', ['wood', 'fire', 'earth', 'metal', 'water'], 70),
    path: 'spell',
    belt: ['wood', 'fire', 'earth', 'metal'],
    note: `Spell path. The belt holds ${TECHNIQUE_SLOTS} arts, so the fifth step of the cycle can never be cast.`,
  },
];

const regionOf = (monsterId: string) => REGIONS.find((r) => r.monsters.includes(monsterId))?.id ?? null;

function bossOf(realm: number) {
  return Object.values(MONSTERS)
    .filter((m) => m.realm === realm && m.boss && regionOf(m.id))
    .sort((a, b) => a.hp - b.hp)[0];
}

interface Hunt {
  dealtPerMin: number;
  takenPerMin: number;
  died: boolean;
}

function hunt(seed: number, f: FightCase, awake: boolean, realm: number, minutes: number, up = 0): Hunt {
  const boss = bossOf(realm + up);
  const g = newSimGame(seed, f.root, 'azureWoodScripture', f.path === 'spell' ? 'spell' : 'jian');
  const s = g.state;
  s.player.realm = realm;
  s.player.stage = REALMS[realm].stageNames.length - 1;
  gearUp(g, realm, f.path);
  if (f.belt) {
    // An art the realm's qi can pay for: the spell path learns some far above its realm.
    const maxQi = playerStats(s, g.mods()).maxQi;
    const learned = new Set(s.player.learnedTechniques);
    const used = new Set<string>();
    s.player.loadout = f.belt.map((el) => {
      const t = TECHNIQUE_LIST.filter((x) => x.path === f.path && x.element === el && x.damageMult && learned.has(x.id) && !used.has(x.id) && (x.qiCost ?? 0) <= maxQi / 3).sort((a, b) => b.pathLevel - a.pathLevel)[0];
      if (t) used.add(t.id);
      return t?.id ?? null;
    });
  }
  f.setup?.(g, boss.id);
  if (awake) {
    s.legacy.rootsFound = [f.id];
    s.rootLife.named = f.id;
  }
  g.invalidate();
  s.player.hp = playerStats(s, g.mods()).maxHp;
  const region = regionOf(boss.id)!;
  let t = 0;
  const limit = minutes * 60;
  while (t < limit) {
    if (s.action?.type !== 'combat') {
      s.player.hp = playerStats(s, g.mods()).maxHp;
      g.startCombat(region, boss.id);
      if (s.action?.type !== 'combat') break;
    }
    g.simulate(10, 0.1);
    t += 10;
  }
  const min = Math.max(10, t) / 60;
  return { dealtPerMin: (s.stats.damageDealt ?? 0) / boss.hp / min, takenPerMin: (s.stats.damageTaken ?? 0) / playerStats(s, g.mods()).maxHp / min, died: (s.stats.defeats ?? 0) > 0 };
}

describe.skipIf(!RUN)('named roots report', () => {
  it('writes docs/ROOTS_REPORT.md', () => {
    const started = Date.now();
    const SEEDS = env('ROOTS_SEEDS', 12);
    const UNTIL = env('ROOTS_UNTIL', 6);
    const HOURS = env('ROOTS_HOURS', 400);
    const FIGHT_SEEDS = env('ROOTS_FIGHT_SEEDS', 12);
    const FIGHT_REALM = env('ROOTS_FIGHT_REALM', 4);
    const FIGHT_MIN = env('ROOTS_FIGHT_MIN', 10);
    // ROOTS_FOE_UP=1 sets a boss one realm above you: where heavy blows (a quarter of your vitality) come.
    const FOE_UP = env('ROOTS_FOE_UP', 0);
    const only = process.env.ROOTS_ONLY?.split(',');
    const want = (part: string) => !only || only.includes(part);
    const md: string[] = ['# Named roots report', '', `Written by \`npm run roots\` (scripts/roots-report.test.ts). Each named root awake against the same cultivator with it asleep, the same seeds for both.`, ''];

    if (want('climb')) {
      md.push(
        '## 1. The climb',
        '',
        `${SEEDS} seeds, the prepared bot. The root wakes at its own realm and the clock runs from there to ${REALMS[UNTIL].name}. Median hours; a seed that misses the realm within ${HOURS} h is left out. Much of a climb is spent at breakthrough walls, which cultivation speed does not shorten, so a root that only adds speed shows less here than its rate.`,
        '',
        `| Root | Wakes at | Asleep | Awake | Change | Setup |`,
        '|---|---|---|---|---|---|',
      );
      // ROOTS_CLIMB=emberheart,twin climbs only those roots.
      const pick = process.env.ROOTS_CLIMB?.split(',');
      for (const c of CLIMBS.filter((x) => !pick || pick.includes(x.id))) {
        const wake = NAMED_ROOT_BY_ID[c.id].realm;
        const off: number[] = [];
        const on: number[] = [];
        for (let i = 1; i <= SEEDS; i++) {
          const a = climb(i, c, false, wake, UNTIL, HOURS);
          const b = climb(i, c, true, wake, UNTIL, HOURS);
          if (a != null) off.push(a);
          if (b != null) on.push(b);
        }
        const mo = median(off);
        const mn = median(on);
        md.push(`| ${NAMED_ROOT_BY_ID[c.id].name} | ${REALMS[wake].name} | ${fmtH(mo)} | ${fmtH(mn)} | ${mo && mn ? signed(mo / mn - 1) + ' speed' : '—'} | ${c.note} |`);
      }
      md.push('');
    }

    if (want('fights')) {
      const boss = bossOf(FIGHT_REALM + FOE_UP);
      md.push(
        '## 2. Fights',
        '',
        `${FIGHT_SEEDS} seeds, ${FIGHT_MIN} minutes against ${boss.name} (${REALMS[FIGHT_REALM + FOE_UP].name} boss) in the real combat engine, geared for ${REALMS[FIGHT_REALM].name}. Damage dealt and taken a minute, in the boss's and your own vitality.`,
        '',
        '| Root | Path | Dealt asleep | Dealt awake | Change | Taken asleep | Taken awake | Change | Deaths asleep / awake | Setup |',
        '|---|---|---|---|---|---|---|---|---|---|',
      );
      for (const f of FIGHTS) {
        const off: Hunt[] = [];
        const on: Hunt[] = [];
        for (let i = 1; i <= FIGHT_SEEDS; i++) {
          off.push(hunt(i, f, false, FIGHT_REALM, FIGHT_MIN, FOE_UP));
          on.push(hunt(i, f, true, FIGHT_REALM, FIGHT_MIN, FOE_UP));
        }
        const avg = (xs: Hunt[], k: 'dealtPerMin' | 'takenPerMin') => xs.reduce((n, x) => n + x[k], 0) / xs.length;
        const d0 = avg(off, 'dealtPerMin');
        const d1 = avg(on, 'dealtPerMin');
        const t0 = avg(off, 'takenPerMin');
        const t1 = avg(on, 'takenPerMin');
        md.push(
          `| ${NAMED_ROOT_BY_ID[f.id].name} | ${f.path} | ${d0.toFixed(3)} | ${d1.toFixed(3)} | ${d0 ? signed(d1 / d0 - 1) : '—'} | ${t0.toFixed(3)} | ${t1.toFixed(3)} | ${t0 ? signed(t1 / t0 - 1) : '—'} | ${off.filter((x) => x.died).length} / ${on.filter((x) => x.died).length} | ${f.note} |`,
        );
      }
      md.push('');
    }

    md.push(`Ran in ${Math.round((Date.now() - started) / 1000)} s.`, '');
    writeFileSync(process.env.ROOTS_OUT ?? 'docs/ROOTS_REPORT.md', md.join('\n'));
    expect(md.length).toBeGreaterThan(5);
  }, 24 * 3600 * 1000);
});
