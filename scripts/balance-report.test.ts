// Balance report: `npm run balance` writes docs/BALANCE_REPORT.md. Skipped during the normal test run.
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REALMS, realmStageName } from '../src/data/realms';
import { BEAST_SPECIES } from '../src/data/beasts';
import { beastWorth, beastWorthTarget } from '../src/data/beastWorth';
import { COMBAT_TEST_SEC, combatTable, simulateProgression, TARGET_HOURS, tribulationTable, type SimPolicy } from '../src/engine/balance/sim';

const RUN = import.meta.env.MODE === 'balance';
const fmtH = (h: number | null) => (h === null ? '—' : h < 1 ? `${Math.round(h * 60)} min` : `${h.toFixed(1)} h`);

describe.skipIf(!RUN)('balance report', () => {
  it('writes docs/BALANCE_REPORT.md', () => {
    const hours = Number(process.env.SIM_HOURS ?? 40);
    const seeds = [1, 2, 3];
    const started = Date.now();
    const policies: SimPolicy[] = ['meditation', 'prepared'];
    const byPolicy = Object.fromEntries(
      policies.map((policy) => [policy, seeds.map((seed) => simulateProgression({ seed, hours, stepSec: 2, decideEverySec: 20, untilRealm: 4, policy }))]),
    ) as Record<SimPolicy, ReturnType<typeof simulateProgression>[]>;

    const md: string[] = [
      '# Balance Report',
      '',
      `Generated ${new Date().toISOString()} by \`npm run balance\` (${((Date.now() - started) / 1000).toFixed(0)} s simulating).`,
      '',
      'Bot: human-grade root (3 roots at purity 60), Azure Wood Scripture, no formations or abode. It meditates on the best route,',
      'pushes Dao bottlenecks when a realm requires insight, waits out injuries, and attempts each breakthrough once stabilized at the peak.',
      '',
      '- **meditation** — starter gear, no pills: the slowest reasonable path.',
      '- **prepared** — realm gear; every attempt brings the realm’s breakthrough pills, and tribulations get a warding talisman for every bolt, a Thunder-Warding Pill, healing and the tribulation-resistance supplies the realm can make.',
      '',
      `Design targets are cumulative hours from GAME_DESIGN §4.1. Up to ${hours} simulated hours per run.`,
    ];

    for (const policy of policies) {
      const runs = byPolicy[policy];
      md.push('', `## Time to reach each realm — ${policy}`, '', '| Realm | Target | ' + seeds.map((s) => `Seed ${s}`).join(' | ') + ' | Median ÷ target |', '|---|---|' + seeds.map(() => '---').join('|') + '|---|');
      for (let r = 1; r <= 4; r++) {
        const times = runs.map((x) => x.realmHours[r]);
        const done = times.filter((t): t is number => t !== null).sort((a, b) => a - b);
        const median = done.length === seeds.length ? done[Math.floor(done.length / 2)] : null;
        const ratio = median !== null && TARGET_HOURS[r] ? `×${(median / TARGET_HOURS[r]).toFixed(2)}` : '—';
        md.push(`| ${REALMS[r].name} | ${fmtH(TARGET_HOURS[r] ?? null)} | ${times.map(fmtH).join(' | ')} | ${ratio} |`);
      }
      md.push('', '| Seed | Reached | Breakthroughs tried | Failed | Tribulations survived / failed | Items used | Dao attempts | Final state |', '|---|---|---|---|---|---|---|---|');
      for (const r of runs) {
        md.push(`| ${r.seed} | ${r.finalLabel} (${fmtH(r.hoursSimulated)}) | ${r.breakthroughAttempts} | ${r.breakthroughFailures} | ${r.tribulationsSurvived} / ${r.tribulationsFailed} | ${r.pillsUsed} | ${r.daoAttempts} | ${r.finalDetail} |`);
      }
    }

    const timeline = byPolicy.prepared[0];
    md.push('', '## Stage timeline (prepared, seed 1)', '', '| Stage | Reached at | Took |', '|---|---|---|');
    timeline.stages.forEach((st, i) => {
      const prev = i > 0 ? timeline.stages[i - 1].hours : 0;
      md.push(`| ${realmStageName(st.realm, st.stage)} | ${fmtH(st.hours)} | ${i > 0 ? fmtH(st.hours - prev) : '—'} |`);
    });

    md.push(
      '',
      '## Tribulations: survival odds at the previous realm’s peak',
      '',
      'Overall success (lightning and, where present, the heart demon). **Bare** = starter gear. **Geared** = realm gear only. **Supplied** = realm gear, a Thunder-Warding Pill and a Lightning Warding Talisman for every bolt, no healing. **Full** = supplied plus the realm’s healing (at most 3 per tribulation) and the supplies it can make: for the lightning the Heaven-Sheltering Talisman (from Nascent Soul) and Tribulation Lotus Pill (from Void Refinement), for the heart demon the Heart-Calming Pill (from Core Formation) and Heart-Mirror Talisman (from Nascent Soul). Every storm also rolls heaven’s wrath, tilted by luck, so these are odds rather than certainties.',
      '',
      '| Tribulation | Bare | Geared | Supplied | Full |',
      '|---|---|---|---|---|',
    );
    const pctCell = (v: number) => `${Math.round(v * 100)}%`;
    for (const row of tribulationTable()) md.push(`| ${row.realm} | ${pctCell(row.bare)} | ${pctCell(row.geared)} | ${pctCell(row.supplied)} | ${pctCell(row.full)} |`);

    md.push(
      '',
      `## Combat: ${COMBAT_TEST_SEC / 60} minutes against each monster at its own realm & stage`,
      '',
      'Real combat engine. The cultivator is geared for the realm (best common-grade sword, robe and combat treasure it allows), sword path at ~60% of the realm’s skill cap with its techniques, and healing pills on auto-consume.',
      '',
      '| Region | Monster | Player at | Kills / min | Outcome |',
      '|---|---|---|---|---|',
    );
    for (const row of combatTable()) {
      md.push(`| ${row.region} | ${row.monster} | ${row.realmLabel} | ${row.killsPerMin.toFixed(1)} | ${row.died ? `⚠️ defeated after ${Math.round(row.survivedSec / 60)} min` : 'held out'} |`);
    }

    md.push(
      '',
      '## Beasts: what each gives per level against its taming level (roadmap stage 56)',
      '',
      'Every beast grows to the same cap, so a later one must give more per level. Points are one per cent of a main stat (weights in `src/data/beastWorth.ts`); the target rises from 0.6 at taming 1 to 1.0 at 99, and no beast may fall under 85% of it.',
      '',
      '| Beast | Taming | Hatch | Points per level | Target | Share |',
      '|---|---|---|---|---|---|',
    );
    for (const b of [...BEAST_SPECIES].sort((x, y) => x.tamingLevel - y.tamingLevel)) {
      const worth = beastWorth(b.perLevel);
      const target = beastWorthTarget(b.tamingLevel);
      md.push(`| ${b.name} | ${b.tamingLevel} | ${(b.hatchSec / 3600).toFixed(1)} h | ${worth.toFixed(2)} | ${target.toFixed(2)} | ${Math.round((worth / target) * 100)}% |`);
    }

    writeFileSync(new URL('../docs/BALANCE_REPORT.md', import.meta.url), md.join('\n') + '\n');
    expect(byPolicy.prepared).toHaveLength(seeds.length);
  }, 3_600_000);
});
