// Soul Road report (roadmap stage 50, release 4): `npm run soulroad` writes docs/SOUL_ROAD_REPORT.md.
// It measures; it changes nothing in the game. Skipped during the normal test run.
//
// For each soul realm: the hours its four stages take at an ordinary pace (a Stable soul, no manual,
// Deep Contemplation), checked by sitting in the real engine, against the hours a Human Root spends in
// the qi realm it asks for; then Still Contemplation's hours and the best (a Divine soul, the best manual).
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PACE_REF_ROOT, PACE_STAGE_DAYS, REALMS, realmTitle } from '../src/data/realms';
import { essenceGrade, essencePerStage, SOUL_RANKS, SOUL_STAGES, SOUL_TALENT, stageForce, STILL_PACE } from '../src/data/soul';
import { DAY_REAL_SEC } from '../src/data/time';
import { ITEMS } from '../src/data/items';
import { newSimGame } from '../src/engine/balance/sim';
import type { SpiritRoot } from '../src/engine/state';
import { rootMultiplier } from '../src/engine/systems/character';
import { soulRate } from '../src/engine/systems/soul';

const RUN = import.meta.env.MODE === 'soulroad';
const HUMAN: SpiritRoot = { grade: 'human', elements: ['wood', 'fire', 'earth'].map((e) => ({ element: e as 'wood', purity: 65 })) };
const fmtH = (h: number | null) => (h == null ? '—' : h < 1 ? `${Math.round(h * 60)} min` : `${h.toFixed(1)} h`);
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

function qiHours(realm: number): number | null {
  const days = PACE_STAGE_DAYS[realm];
  if (days == null) return null;
  return ((days * REALMS[realm].stageNames.length * DAY_REAL_SEC) / 3600) * (PACE_REF_ROOT / rootMultiplier(HUMAN));
}

/** Hours of Deep sitting for a realm's four stages, measured in the engine (a Stable soul, no manual). */
function measuredHours(rank: number): number {
  const g = newSimGame(3, HUMAN);
  g.state.player.realm = SOUL_RANKS[rank - 1].realmReq;
  g.state.player.soulStrength = 'stable';
  g.state.soul.rank = rank;
  g.state.soul.method = null;
  return (stageForce(rank) * SOUL_STAGES.length) / soulRate(g.state) / 3600;
}

describe.skipIf(!RUN)('Soul Road report', () => {
  it('measures every soul realm against its qi realm', () => {
    const best = SOUL_TALENT.divine.pace * 1.5;
    const md = [
      '# Soul Road Report',
      '',
      '> **Generated file.** Produced by `npm run soulroad`. Do not edit by hand.',
      '',
      `Generated ${new Date().toISOString().slice(0, 10)}. Measures only; changes nothing in the game.`,
      '',
      `Hours to sit a realm's four stages: Deep at an ordinary pace (a Stable soul, no manual), Still (free, ${Math.round(STILL_PACE * 100)}% of the pace), and the best (a Divine soul and a manual of pace ×1.5, ×${best.toFixed(2)}). The qi realm's hours are the design pace for a Human Root (data/realms.ts). The target is 6 to 8% for every realm from Awakened Soul, and about 9% of Core Formation for the first three together.`,
      '',
      '| Soul realm | Asks | Deep | Still | Best | Qi realm | Share (Deep) | Essence a stage |',
      '|---|---|---|---|---|---|---|---|',
    ];
    const shares: { name: string; share: number }[] = [];
    let front = 0;
    for (const r of SOUL_RANKS) {
      const deep = measuredHours(r.rank);
      const qi = qiHours(r.realmReq);
      if (r.rank < 4) front += deep;
      if (qi && r.rank >= 4) shares.push({ name: r.name, share: deep / qi });
      md.push(
        `| ${r.name} | ${realmTitle(r.realmReq)} | ${fmtH(deep)} | ${fmtH(deep / STILL_PACE)} | ${fmtH(deep / best)} | ${fmtH(qi)} | ${qi ? pct(deep / qi) : '—'} | ${essencePerStage(r.rank)} ${ITEMS[essenceGrade(r.rank).id]?.name ?? ''} |`,
      );
    }
    const core = qiHours(3)!;
    md.push('', `The first three realms together: ${fmtH(front)}, ${pct(front / core)} of Core Formation.`, '');
    writeFileSync('docs/SOUL_ROAD_REPORT.md', md.join('\n') + '\n');
    const outside = shares.filter((x) => x.share < 0.06 || x.share > 0.08).map((x) => `${x.name} ${pct(x.share)}`);
    expect(outside, 'soul realms outside 6-8% of their qi realm').toEqual([]);
    expect(front / core).toBeGreaterThan(0.07);
    expect(front / core).toBeLessThan(0.11);
  });
});
