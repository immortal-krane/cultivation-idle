// Season rebirth report: would turning the wheel pay in a Ranked Ascent season? Players asked for
// "limited reincarnation" in the season with the fate unchanged (2026-12-05), and whether ending a life
// at Core Formation again and again beats pushing one life. This plays both under the season's start
// (data/rankedStart.ts): one life pushed, and lives ended at a realm a few times before the last life
// is pushed. Every life is born with the same fate; the imprints go to perks that do not touch it.
// It measures; nothing in the game changes. Writes docs/SEASON_REBIRTH_REPORT.md.
//
//   npx vitest run scripts/season-rebirth-report.test.ts --mode seasonrebirth
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STARTER_MANUALS } from '../src/data/manuals';
import { REALMS, realmTitle } from '../src/data/realms';
import { seasonStart } from '../src/data/rankedStart';
import { simulateProgression } from '../src/engine/balance/sim';
import { Game } from '../src/engine/game';
import { createInitialState } from '../src/engine/state';
import { manualCompatibility } from '../src/engine/systems/cultivation';
import { endLife, perkBuyCheck } from '../src/engine/systems/legacy';

const RUN = import.meta.env.MODE === 'seasonrebirth';
const env = (k: string, d: number) => Number(process.env[k] ?? d);
const SEEDS = env('SR_SEEDS', 6);
const HOURS = env('SR_HOURS', 200);
/** The realms to report. */
const WATCH = (process.env.SR_WATCH ?? '3,4,5,6').split(',').map(Number);

/** Perks that leave the fate alone, the ones that speed a climb first. Birth perks that change the root, luck or physique are left out. */
const PRIORITY = [
  'cultivationMemory', 'steadyBase', 'deepDantian', 'daoMemory', 'calmQi', 'purityRemembered', 'unshakenBase', 'heartOfDao',
  'tribulationMemory', 'acupointEcho', 'longLife', 'inheritedWealth', 'bodyMemory', 'warriorMemory',
];

function birth(g: Game): void {
  const { root, physique, luck } = seasonStart();
  const manual = [...STARTER_MANUALS].sort((a, b) => manualCompatibility(root, b).mult - manualCompatibility(root, a).mult)[0];
  g.createCharacter({ name: 'Season Bot', gender: 'female', root, physique, luck, manual, path: 'jian', race: 'human' });
  g.save = () => {};
}

function spend(g: Game): string[] {
  const bought: string[] = [];
  for (let changed = true; changed; ) {
    changed = false;
    for (const id of PRIORITY) {
      if (perkBuyCheck(g.state, id).ok) {
        g.buyPerk(id);
        bought.push(id);
        changed = true;
        break;
      }
    }
  }
  return bought;
}

interface Plan {
  label: string;
  /** The realm each life is ended at, in order; the life after the last is pushed. */
  ends: number[];
}

interface Result {
  /** Season hours at which each watched realm was first reached by any life. */
  at: Record<number, number | null>;
  imprints: number;
  bought: number;
  finalRealm: number;
}

function runPlan(seed: number, plan: Plan): Result {
  const g = new Game(createInitialState(seed, 0), 'balance-sim');
  g.save = () => {};
  birth(g);
  const at: Record<number, number | null> = Object.fromEntries(WATCH.map((r) => [r, null]));
  let spent = 0;
  let imprints = 0;
  let bought = 0;
  const note = (hours: (number | null)[], offset: number) => {
    for (const r of WATCH) if (at[r] === null && hours[r] != null) at[r] = offset + hours[r]!;
  };
  for (const endAt of plan.ends) {
    const r = simulateProgression({ seed, hours: HOURS - spent, stepSec: 2, decideEverySec: 20, untilRealm: endAt, policy: 'prepared', game: g });
    note(r.realmHours, spent);
    spent += r.hoursSimulated;
    if (g.state.player.realm < endAt || spent >= HOURS) break;
    imprints += endLife(g, 'voluntary').imprints;
    bought += spend(g).length;
    g.reincarnate();
    birth(g);
  }
  if (spent < HOURS) {
    const r = simulateProgression({ seed, hours: HOURS - spent, stepSec: 2, decideEverySec: 20, untilRealm: WATCH[WATCH.length - 1], policy: 'prepared', game: g });
    note(r.realmHours, spent);
  }
  return { at, imprints, bought, finalRealm: g.state.player.realm };
}

const median = (xs: number[]) => {
  const a = [...xs].sort((x, y) => x - y);
  return a.length ? a[Math.floor((a.length - 1) / 2)] : null;
};
const fmtH = (h: number | null) => (h == null ? '—' : h < 1 ? `${Math.round(h * 60)} min` : `${h.toFixed(1)} h`);

describe.skipIf(!RUN)('season rebirth report', () => {
  it('writes docs/SEASON_REBIRTH_REPORT.md', () => {
    const started = Date.now();
    const SHORT: Plan[] = [
      { label: 'One life, pushed', ends: [] },
      { label: 'End at Foundation once', ends: [2] },
      { label: 'End at Core Formation once', ends: [3] },
      { label: 'End at Core Formation twice', ends: [3, 3] },
      { label: 'End at Core Formation four times', ends: [3, 3, 3, 3] },
      { label: 'End at Nascent Soul once', ends: [4] },
      { label: 'End at Nascent Soul twice', ends: [4, 4] },
    ];
    // The safe version's rules: a rebirth from Nascent Soul on, each deeper than the last.
    const LONG: Plan[] = [
      { label: 'One life, pushed', ends: [] },
      { label: 'End at Nascent Soul', ends: [4] },
      { label: 'End at Spirit Severing', ends: [5] },
      { label: 'End at Nascent Soul, then Spirit Severing', ends: [4, 5] },
      { label: 'End at Spirit Severing, then Void Refinement', ends: [5, 6] },
    ];
    const plans = process.env.SR_PLANS === 'long' ? LONG : SHORT;
    const seeds = Array.from({ length: SEEDS }, (_, i) => 101 + i);
    const rows = plans.map((p) => ({ plan: p, runs: seeds.map((s) => runPlan(s, p)) }));

    const md = [
      '# Season Rebirth Report',
      '',
      '> **Generated file.** `npx vitest run scripts/season-rebirth-report.test.ts --mode seasonrebirth`. Do not edit by hand.',
      '',
      `Generated ${new Date().toISOString()} (${Math.round((Date.now() - started) / 1000)} s). ${SEEDS} seeds, ${HOURS} season hours each, the prepared balance bot.`,
      '',
      "Every life is born with the season's fate (Pseudo Root of five at purity 30, fortune 1, ordinary body). A life is ended by choice at the",
      'realm named, its imprints go to perks that leave the fate alone (cultivation, breakthrough odds, qi, Dao insight first), and the next',
      'life is born at once. Hours are season hours from the first birth: the median of the seeds, the first time any life reached the realm.',
      '',
      `| Plan | ${WATCH.map((r) => realmTitle(r)).join(' | ')} | Imprints | Perk ranks | Missed ${realmTitle(WATCH[WATCH.length - 1])} |`,
      `|---|${WATCH.map(() => '---').join('|')}|---|---|---|`,
    ];
    for (const { plan, runs } of rows) {
      const cells = WATCH.map((r) => fmtH(median(runs.map((x) => x.at[r]).filter((h): h is number => h !== null))));
      const missed = runs.filter((x) => x.at[WATCH[WATCH.length - 1]] === null).length;
      md.push(`| ${plan.label} | ${cells.join(' | ')} | ${median(runs.map((x) => x.imprints))} | ${median(runs.map((x) => x.bought))} | ${missed} of ${SEEDS} |`);
    }
    md.push('', `Realms: ${WATCH.map((r) => `${r} ${REALMS[r].name}`).join(', ')}.`);
    writeFileSync(process.env.SR_PLANS === 'long' ? 'docs/SEASON_REBIRTH_LONG_REPORT.md' : 'docs/SEASON_REBIRTH_REPORT.md', md.join('\n') + '\n');
    expect(rows[0].runs.length).toBe(SEEDS);
  }, 7_200_000);
});
