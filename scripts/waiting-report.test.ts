// Waiting report: `npm run waiting` writes docs/WAITING-2026-11.md (roadmap stage 52, release 4).
// Skipped in the normal test run. It only measures and proposes: nothing in the game changes from it
// until the owner chooses (docs/STAGE-52-SAVE-TIME-R4-PLAN.md).
//
// Two questions. Where does a new player wait with nothing new arriving, over many seeds rather than
// one (one seed flips on luck)? And how much of a queue left running away is real work, the default
// activity filling in, or time lost waiting for supplies, with and without the batch planning that
// works the supplies out first?
import { writeFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { realmStageName } from '../src/data/realms';
import { SKILL_ACTIONS } from '../src/data/skills';
import { UNLOCKS } from '../src/data/unlocks';
import { newSimGame } from '../src/engine/balance/sim';
import { Game } from '../src/engine/game';
import { createInitialState } from '../src/engine/state';
import { isAtBottleneck, nextRealmAvailable } from '../src/engine/systems/cultivation';
import { isUnlocked } from '../src/engine/systems/tutorial';

const RUN = import.meta.env.MODE === 'waiting';
const SEEDS = Number(process.env.WAITING_SEEDS ?? 30);
const HOURS = Number(process.env.WAITING_HOURS ?? 2);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 0, 15, 8, 0, 0));
});
afterEach(() => {
  vi.useRealTimers();
});

/** A newcomer: meditates, breaks through when ready, and pokes at what opens, as the pacing bot does. */
function newcomer(seed: number): { gaps: { from: number; to: number; then: string }[] } {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({
    name: 'Bot', gender: 'female',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }, { element: 'water', purity: 60 }, { element: 'fire', purity: 60 }] },
    physique: null, luck: 50, manual: 'basicBreathing', path: 'jian',
  });
  g.finishOpening();
  g.meditate();
  const s = g.state;
  const herb = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering');
  const events: { minute: number; what: string }[] = [{ minute: 0, what: 'the start' }];
  const opened = new Set<string>();
  let lastStage = '';
  let now = s.lastUpdate;
  for (let sec = 0; sec <= HOURS * 3600; sec++) {
    now += 1000;
    g.update(now);
    const minute = sec / 60;
    if (g.tribulationReport) g.dismissTribulation();
    if (s.heartDemon.lastReport && !s.heartDemon.seen) g.dismissHeartDemon();
    if (isAtBottleneck(s) && nextRealmAvailable(s)) {
      g.attemptBreakthrough([]);
      if (g.tribulationReport) g.dismissTribulation();
      if (s.action === null) g.meditate();
    }
    const inDetour = minute % 10 >= 8;
    const phase = Math.floor(minute / 10) % 2;
    if (inDetour && s.action?.type === 'meditate') {
      if (phase === 0 && isUnlocked(s, 'combat')) g.startCombat('azureFoothills', 'spiritRabbit');
      else if (phase === 1 && herb && isUnlocked(s, 'skill:herbGathering')) g.startSkill(herb.id);
    } else if (!inDetour && s.action?.type !== 'meditate') g.meditate();
    if (sec % 10 === 0) {
      for (const u of UNLOCKS) {
        if (!opened.has(u.key) && isUnlocked(s, u.key)) {
          opened.add(u.key);
          events.push({ minute, what: `${u.name} opens` });
        }
      }
      const label = realmStageName(s.player.realm, s.player.stage);
      if (label !== lastStage) {
        if (lastStage) events.push({ minute, what: label });
        lastStage = label;
      }
    }
  }
  events.push({ minute: HOURS * 60, what: '(still waiting when the run ended)' });
  const gaps = [];
  for (let i = 1; i < events.length; i++) gaps.push({ from: events[i - 1].minute, to: events[i].minute, then: events[i].what });
  return { gaps };
}

/** A queue of 50 crafts left running away for two hours, from no ore, planned or not. */
function awayQueue(seed: number, planned: boolean): { work: number; fillin: number; waiting: number; stopped: number; made: number } {
  const game = newSimGame(seed);
  const s = game.state;
  s.activityQueue = [];
  s.bank.copper_ore = 0;
  const craft = Object.values(SKILL_ACTIONS).find((a) => a.inputs.length === 1 && a.inputs[0].itemId === 'copper_ore' && a.level <= 1)!;
  if (planned) game.queueBatchPlan(craft.id, 50);
  else game.queueCraft(craft.id, 50);
  game.runQueue();
  const before = s.bank[craft.outputs[0].itemId] ?? 0;
  game.catchUp(s.lastUpdate + 2 * 3600_000);
  const totals = game.offlineSummary?.workTotals ?? { work: 0, fillin: 0, waiting: 0, stopped: 0 };
  return { ...totals, made: (s.bank[craft.outputs[0].itemId] ?? 0) - before };
}

const fmtMin = (m: number) => (m < 60 ? `${Math.round(m)} min` : `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`);
const pctile = (xs: number[], p: number) => {
  const a = [...xs].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.floor(p * a.length))];
};

describe.skipIf(!RUN)('waiting report', () => {
  it('writes docs/WAITING-2026-11.md', () => {
    const runs = Array.from({ length: SEEDS }, (_, i) => newcomer(i + 1));
    const longest = runs.map((r) => r.gaps.reduce((a, b) => (b.to - b.from > a.to - a.from ? b : a)));
    const longMins = longest.map((g) => g.to - g.from);
    // Where the longest wait of each run ends: what the player was waiting for.
    const endsAt: Record<string, number> = {};
    for (const g of longest) endsAt[g.then] = (endsAt[g.then] ?? 0) + 1;
    const over20 = runs.map((r) => r.gaps.filter((g) => g.to - g.from >= 20).length);

    const queues = [1, 2, 3, 4, 5].map((seed) => ({ plain: awayQueue(seed, false), planned: awayQueue(seed, true) }));
    const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const share = (q: { work: number; fillin: number; waiting: number; stopped: number }, k: 'work' | 'fillin' | 'waiting' | 'stopped') => {
      const total = q.work + q.fillin + q.waiting + q.stopped;
      return total ? q[k] / total : 0;
    };

    const md = [
      '# Where waiting is wasted (November 2026)',
      '',
      '> **Generated file.** Produced by `npm run waiting` (scripts/waiting-report.test.ts). Do not edit by hand.',
      '',
      // The clock is held still for the simulation (beforeEach), so the run is not dated here.
      `${SEEDS} seeds of ${HOURS} hours for a newcomer, and five seeds of a queue left running away for two hours.`,
      '',
      'Roadmap stage 52, release 4. This report only measures. Nothing in the game changes from it until the owner chooses.',
      '',
      '## A newcomer: the longest wait with nothing new',
      '',
      'The pacing bot (meditate, break through when ready, a few minutes of fighting or herb gathering every ten minutes) over many seeds.',
      'A "wait" is the time between one new thing (a page opening, a new stage) and the next.',
      '',
      `- Longest wait in a run: median **${fmtMin(pctile(longMins, 0.5))}**, worst tenth **${fmtMin(pctile(longMins, 0.9))}**, worst **${fmtMin(Math.max(...longMins))}**.`,
      `- Waits of 20 minutes or more in a run: median ${pctile(over20, 0.5)}, worst ${Math.max(...over20)}.`,
      '',
      '| The longest wait ended with | Runs |',
      '|---|---|',
      ...Object.entries(endsAt)
        .sort((a, b) => b[1] - a[1])
        .map(([what, n]) => `| ${what} | ${n} |`),
      '',
      '## A queue left running away',
      '',
      'Fifty crafts that need ore, started with no ore held, and two hours away. "Plain": the craft queued alone. "Planned": queued with **Plan this batch**, which queues the gathering first.',
      '',
      '| | Work | Filling in | Waiting | Crafts made |',
      '|---|---|---|---|---|',
      `| Plain | ${Math.round(avg(queues.map((q) => share(q.plain, 'work'))) * 100)}% | ${Math.round(avg(queues.map((q) => share(q.plain, 'fillin'))) * 100)}% | ${Math.round(avg(queues.map((q) => share(q.plain, 'waiting'))) * 100)}% | ${avg(queues.map((q) => q.plain.made)).toFixed(0)} |`,
      `| Planned | ${Math.round(avg(queues.map((q) => share(q.planned, 'work'))) * 100)}% | ${Math.round(avg(queues.map((q) => share(q.planned, 'fillin'))) * 100)}% | ${Math.round(avg(queues.map((q) => share(q.planned, 'waiting'))) * 100)}% | ${avg(queues.map((q) => q.planned.made)).toFixed(0)} |`,
      '',
      '## What this suggests (for the owner to choose)',
      '',
      '- **The queue**: time lost waiting is a planning problem, not a pace problem. The planned queue above shows how much the batch plan already saves; the away report now says when a queue waited and offers the fix. No change of pace is proposed here.',
      '- **The newcomer**: the longest waits end at the step named most often in the table above. If the owner wants them shorter, the targeted change is a small one at that step (a stage that fills faster, or a page that opens a little earlier), measured again with this report before and after. Nothing is changed yet.',
      '- **Not measured here yet**: the Body and Soul roads and the late realms. `npm run bodyroad` covers the Body Road against the qi realms; the same over many seeds is the next step if the owner wants it.',
      '',
    ];
    writeFileSync('docs/WAITING-2026-11.md', md.join('\n'));
    expect(runs.length).toBe(SEEDS);
  }, 3_600_000);
});
