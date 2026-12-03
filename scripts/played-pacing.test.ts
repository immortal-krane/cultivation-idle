// Played pacing past Nascent Soul (audit, 2026-12-03). docs/REALM_PACING.md works each realm's length
// out from the engine's rates; the balance and pacing reports play only the first 40 hours. This one
// plays on: the balance bot ("prepared": realm gear, pills, wards, breakthroughs as it can) for
// PLAYED_HOURS, on a few seeds, and writes when each realm was reached beside the worked-out time.
// Run with `npm run playedpacing`; writes docs/PLAYED_PACING.md.
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REALMS, realmStageName } from '../src/data/realms';
import { simulateProgression } from '../src/engine/balance/sim';

const RUN = import.meta.env.MODE === 'playedpacing';
const HOURS = Number(process.env.PLAYED_HOURS ?? 2400);
const SEEDS = (process.env.PLAYED_SEEDS ?? '1,2,3').split(',').map(Number);
const STEP = Number(process.env.PLAYED_STEP ?? 5);

const span = (h: number) => (h < 48 ? `${h.toFixed(1)} h` : `${(h / 24).toFixed(1)} days`);

describe.skipIf(!RUN)('played pacing', () => {
  it('plays past Nascent Soul', { timeout: 3_000_000 }, () => {
    const started = Date.now();
    const runs = SEEDS.map((seed) => ({ seed, r: simulateProgression({ seed, hours: HOURS, policy: 'prepared', stepSec: STEP }) }));
    const md = [
      '# Played Pacing',
      '',
      '> **Generated file.** Produced by `npm run playedpacing`. Do not edit by hand.',
      '',
      `The balance bot plays a first life for ${HOURS} hours of game time on seeds ${SEEDS.join(', ')}, in ${STEP}-second steps: realm gear at each realm, pills and wards as it can make them, a breakthrough as soon as one can be tried. It is a bot, not a person: it never leaves the cushion to fight for fun, and it never gives up on a wall. Simulated in ${Math.round((Date.now() - started) / 1000)} s.`,
      '',
      '| Realm | ' + SEEDS.map((s) => `Seed ${s}`).join(' | ') + ' | In that realm (median) |',
      '|---|' + SEEDS.map(() => '---|').join('') + '---|',
    ];
    const reached = (seed: number, realm: number) => runs.find((x) => x.seed === seed)!.r.realmHours[realm];
    const median = (xs: number[]) => xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)];
    for (let realm = 1; realm < REALMS.length; realm++) {
      const at = SEEDS.map((s) => reached(s, realm));
      if (at.every((x) => x == null)) break;
      const spent = SEEDS.map((s) => {
        const a = reached(s, realm);
        const b = reached(s, realm + 1);
        return a != null && b != null ? b - a : null;
      }).filter((x): x is number => x != null);
      md.push(`| ${REALMS[realm].name} | ${at.map((x) => (x == null ? 'not reached' : span(x))).join(' | ')} | ${spent.length ? span(median(spent)) : 'still there'} |`);
    }
    md.push('', 'A run that ends at the peak of Great Ascension has not hit a wall: ascending to the immortal realms is a choice the player makes, and the bot does not know how. Past it, see REALM_PACING.md, which is worked out and not played.');
    md.push('', 'Where each run stood at the end:', '');
    for (const { seed, r } of runs) {
      const last = r.stages[r.stages.length - 1];
      md.push(`- Seed ${seed}: ${realmStageName(last.realm, last.stage)}, reached at ${span(last.hours)}.`);
    }
    md.push('');
    writeFileSync('docs/PLAYED_PACING.md', md.join('\n'));
    expect(runs.length).toBe(SEEDS.length);
  });
});
