// Pacing report: `npm run pacing` writes docs/PACING_REPORT.md. Skipped during the normal test run,
// except for the guard at the bottom, which plays one seed and holds the rebalance in place.
//
// When does each part of the game open for somebody new? The unlock table (src/data/unlocks.ts)
// says what opens each page; this says WHEN, by playing: a bot makes a character, meditates, breaks
// through when its base is ready, and does the obvious things a newcomer does once they appear -
// a few minutes of fighting the weakest beast and of gathering herbs, every so often - and notes the
// minute each page opens. Then it looks for the quiet stretches: long spans where nothing new
// arrives, which is where a new player decides whether to keep going.
import { writeFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { realmStageName } from '../src/data/realms';
import { SKILL_ACTIONS } from '../src/data/skills';
import { UNLOCKS } from '../src/data/unlocks';
import { Game } from '../src/engine/game';
import { createInitialState } from '../src/engine/state';
import { isAtBottleneck, nextRealmAvailable } from '../src/engine/systems/cultivation';
import { isUnlocked } from '../src/engine/systems/tutorial';

const RUN = import.meta.env.MODE === 'pacing';
const HOURS = Number(process.env.PACING_HOURS ?? 6);
/** A span this long with nothing new opening is reported as a quiet stretch. */
const QUIET_MIN = 20;
/** Every so often, the bot tries what has opened: this often, for this long. */
const DETOUR_EVERY_MIN = 10;
const DETOUR_MIN = 2;

interface Run {
  seed: number;
  opened: Record<string, number>;
  stages: { label: string; minute: number }[];
}

// Every run starts at the same morning. A character is stamped with the real clock, and six hours
// of play begun late in the evening crossed midnight: the daily reset drew a new fortune, the luck
// changed, and the same seed paced differently at night than by day (the guard below failed only
// after about 6 pm).
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 0, 15, 8, 0, 0));
});
afterEach(() => {
  vi.useRealTimers();
});

function play(seed: number, hours = HOURS): Run {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({
    name: 'Bot', gender: 'female',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }, { element: 'water', purity: 60 }, { element: 'fire', purity: 60 }] },
    physique: null, luck: 50, manual: 'basicBreathing', path: 'jian',
  });
  g.finishOpening();
  g.meditate();
  const s = g.state;
  const opened: Record<string, number> = {};
  const stages: Run['stages'] = [];
  let lastStage = '';
  const herb = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering');
  let now = s.lastUpdate;

  for (let sec = 0; sec <= hours * 3600; sec++) {
    now += 1000;
    g.update(now);
    const minute = sec / 60;

    // Anything that would sit waiting for a click, the bot clicks.
    if (g.tribulationReport) g.dismissTribulation();
    if (s.heartDemon.lastReport && !s.heartDemon.seen) g.dismissHeartDemon();
    if (isAtBottleneck(s) && nextRealmAvailable(s)) {
      g.attemptBreakthrough([]);
      if (g.tribulationReport) g.dismissTribulation();
      if (s.action === null) g.meditate();
    }

    // The detours: a couple of minutes of whatever has opened, then back to meditation.
    const inDetour = minute % DETOUR_EVERY_MIN >= DETOUR_EVERY_MIN - DETOUR_MIN;
    const phase = Math.floor(minute / DETOUR_EVERY_MIN) % 2;
    if (inDetour && s.action?.type === 'meditate') {
      if (phase === 0 && isUnlocked(s, 'combat')) g.startCombat('azureFoothills', 'spiritRabbit');
      else if (phase === 1 && herb && isUnlocked(s, 'skill:herbGathering')) g.startSkill(herb.id);
    } else if (!inDetour && s.action?.type !== 'meditate') {
      g.meditate();
    }

    if (sec % 10 === 0) {
      for (const u of UNLOCKS) if (opened[u.key] === undefined && isUnlocked(s, u.key)) opened[u.key] = minute;
      const label = realmStageName(s.player.realm, s.player.stage);
      if (label !== lastStage) {
        stages.push({ label, minute });
        lastStage = label;
      }
    }
  }
  return { seed, opened, stages };
}

const fmtMin = (m: number | undefined) => (m === undefined ? '—' : m < 60 ? `${Math.round(m)} min` : `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`);

describe.skipIf(!RUN)('pacing report', () => {
  it('writes docs/PACING_REPORT.md', () => {
    const started = Date.now();
    const runs = [1, 2, 3].map((seed) => play(seed));
    const median = (xs: (number | undefined)[]) => {
      const done = xs.filter((x): x is number => x !== undefined).sort((a, b) => a - b);
      return done.length === xs.length ? done[Math.floor(done.length / 2)] : undefined;
    };

    const md: string[] = [
      '# Pacing Report',
      '',
      '> **Generated file.** Produced by `npm run pacing`. Do not edit by hand.',
      '',
      `Generated ${new Date().toISOString()} (${Math.round((Date.now() - started) / 1000)} s simulating ${HOURS} hours, three seeds).`,
      '',
      'A bot plays a new character: it meditates, breaks through as soon as its base is ready (no pills),',
      `and every ${DETOUR_EVERY_MIN} minutes spends ${DETOUR_MIN} minutes on whatever has opened - fighting the weakest beast in the`,
      'foothills, or gathering herbs - the way a newcomer pokes at new things. It never opens a menu it has not been shown.',
      '',
      '## When each part of the game opens',
      '',
      '| Page | What opens it | Seed 1 | Seed 2 | Seed 3 | Median |',
      '|---|---|---|---|---|---|',
    ];
    const order = UNLOCKS.filter((u) => u.when).map((u) => ({ u, m: median(runs.map((r) => r.opened[u.key])) }));
    order.sort((a, b) => (a.m ?? Infinity) - (b.m ?? Infinity));
    for (const { u, m } of order) {
      md.push(`| ${u.name} | ${u.requirement} | ${runs.map((r) => fmtMin(r.opened[u.key])).join(' | ')} | ${fmtMin(m)} |`);
    }

    // Quiet stretches, on the median timeline.
    const times = [0, ...order.map((o) => o.m).filter((m): m is number => m !== undefined)].sort((a, b) => a - b);
    const quiet: string[] = [];
    for (let i = 1; i < times.length; i++) {
      if (times[i] - times[i - 1] >= QUIET_MIN) {
        const next = order.filter((o) => o.m === times[i]).map((o) => o.u.name).join(', ');
        quiet.push(`- **${fmtMin(times[i - 1])} to ${fmtMin(times[i])}** (${fmtMin(times[i] - times[i - 1])}): nothing new opens, then ${next}.`);
      }
    }
    const never = order.filter((o) => o.m === undefined).map((o) => o.u.name);
    md.push('', `## Quiet stretches (${QUIET_MIN} minutes or more with nothing new)`, '', ...(quiet.length ? quiet : ['None.']));
    if (never.length) md.push('', `Not reached in ${HOURS} hours by this bot: ${never.join(', ')}.`);

    md.push('', '## Realm and stage, seed 1', '', '| Reached | At |', '|---|---|');
    for (const st of runs[0].stages) md.push(`| ${st.label} | ${fmtMin(st.minute)} |`);

    writeFileSync('docs/PACING_REPORT.md', md.join('\n') + '\n');
    expect(Object.keys(runs[0].opened).length).toBeGreaterThan(3);
  }, 900_000);
});

/**
 * The rebalance, held. The report once showed an hour of nothing from Qi Refining Level 6 to
 * Foundation, then ten pages at once, then another eighty-four minutes of nothing. Pages now arrive
 * a level at a time through late Qi Refining and early Foundation. This plays the first five hours
 * and fails if either shape comes back: a long silence, or a pile of pages dumped in one moment.
 */
describe('pacing, the first five hours', () => {
  it('never goes 45 minutes without something new, and never opens more than four pages at once', () => {
    const run = play(1, 5);
    const times = Object.values(run.opened).sort((a, b) => a - b);
    let longest = 0;
    for (let i = 1; i < times.length; i++) longest = Math.max(longest, times[i] - times[i - 1]);
    expect(times.length, 'the bot opened almost nothing, so the check below proves nothing').toBeGreaterThan(20);
    expect(longest, `${Math.round(longest)} minutes with nothing new`).toBeLessThanOrEqual(45);
    const perMoment = new Map<number, number>();
    for (const t of times) if (t > 0) perMoment.set(t, (perMoment.get(t) ?? 0) + 1);
    expect(Math.max(...perMoment.values()), 'too many pages opened in the same moment').toBeLessThanOrEqual(4);
  }, 180_000);
});
