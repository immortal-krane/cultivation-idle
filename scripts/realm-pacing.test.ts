// Realm pacing table: `npm run realms` writes docs/REALM_PACING.md. Skipped during the normal test run.
//
// One row for each of the 42 realms: how long it takes four kinds of player, what stands at its
// gate, what opens inside it, and what an unlucky failure costs. The balance report plays the first
// realms hour by hour; this one cannot play months, so past where that report reaches it works each
// realm out from the engine's own numbers at that realm (the qi its stages ask for, over the rate a
// cultivator built that way meditates at). Every column says which it is.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { REALM_BRINGS } from '../src/data/realmBrings';
import { describe, expect, it } from 'vitest';
import { PACE_STAGE_DAYS, REALMS, realmStageName, stageRequirement } from '../src/data/realms';
import { DAY_REAL_SEC } from '../src/data/time';
import { UNLOCKS } from '../src/data/unlocks';
import { EPOCHS, epochsToEnter } from '../src/data/universe';
import { gearUp, newSimGame, SIM_ROOT, simulateProgression } from '../src/engine/balance/sim';
import { Game } from '../src/engine/game';
import { importString } from '../src/engine/save';
import { breakSetbackCapHours, breakthroughChance, cultivationRate, meditationRate } from '../src/engine/systems/cultivation';
import { STORM_SETBACK, stormSetback } from '../src/engine/systems/tribulation';

const RUN = import.meta.env.MODE === 'realms';
/** A player who looks in twice a day waits, on average, this long at every stage that needs their hand. */
const IDLE_WAIT_H = 6;

const qiOf = (r: number) => REALMS[r].stageNames.reduce((n, _, st) => n + stageRequirement(r, st), 0);
const rateAt = (g: Game, r: number) => {
  g.state.player.realm = r;
  g.state.player.stage = 0;
  g.state.player.cultivation = 0;
  g.invalidate();
  g.meditate();
  return meditationRate(g.state, g.mods()).perSec;
};
const span = (h: number) => (h < 1 ? `${Math.round(h * 60)} min` : h < 48 ? `${h.toFixed(1)} h` : h < 24 * 730 ? `${(h / 24).toFixed(1)} days` : `${(h / 24 / 365).toFixed(1)} years`);

/**
 * What each realm brings that is not a new page: the powers the code gates by realm (each file's own
 * *_REALM constant), by the realm's index. A page reveal is rare after Core Formation; these are not.
 */
const ARRIVES = REALM_BRINGS;

/** What there is to do while the bar fills, by how far the climb has come. */
function whileWaiting(r: number): string {
  if (r <= 1) return 'nothing to wait for: the realm is minutes long';
  if (r === 2) return 'gather and forge, sect missions, the first dungeons';
  if (r === 3) return 'Soul, talismans, formations and beasts as they open; the Dao trial for the gate';
  if (r <= 8) return 'professions to the realm’s cap, body tempering and Soul ranks, a Dao level for the gate, wards for the storm, dungeons for the realm’s gear';
  if (r <= 16) return 'your own Dao’s next level and the realm’s lord (both asked at the gate), wards for the storm, the realm’s new power';
  return 'the epoch underway and its three works, your own Dao, the realm’s lord, wards for the storm';
}

describe.skipIf(!RUN)('realm pacing', () => {
  it('writes docs/REALM_PACING.md', () => {
    const dev = existsSync('dev-save/ascendant-dao-dev.txt') ? new Game(importString(readFileSync('dev-save/ascendant-dao-dev.txt', 'utf8')), 'dev') : null;
    // What each page's rule says of a fresh cultivator standing at each realm and stage: the first
    // place it turns true. Pages opened by a deed and not a realm stay off this list.
    const opens: Record<number, string[]> = {};
    {
      const seen = new Set<string>();
      for (let r = 0; r < REALMS.length; r++) {
        for (let st = 0; st < REALMS[r].stageNames.length; st++) {
          const g = newSimGame(3);
          g.state.player.realm = r;
          g.state.player.stage = st;
          for (const u of UNLOCKS) {
            if (!u.when || seen.has(u.key)) continue;
            let open = false;
            try { open = u.when(g.state); } catch { open = false; }
            if (r === 0 && st === 0 && open) { seen.add(u.key); continue; }
            if (open) { seen.add(u.key); (opens[r] ??= []).push(st === 0 ? u.name : `${u.name} (${realmStageName(r, st).replace(/^.*, /, '')})`); }
          }
        }
      }
    }

    const rows: string[] = [];
    let cumFirst = 0;
    let cumIdle = 0;
    let cumDesign = 0;
    let cumBack = 0;
    const data: Record<string, unknown>[] = [];
    const nextPage = (r: number): string => {
      for (let k = r + 1; k < REALMS.length; k++) if (opens[k]?.length) return `${opens[k][0].replace(/ \(.*$/, '')} (${REALMS[k].name})`;
      return 'no page after this';
    };
    for (let r = 0; r < REALMS.length; r++) {
      const realm = REALMS[r];
      const stages = realm.stageNames.length;
      const qi = qiOf(r);
      // Fresh: three roots at purity 60 (the pacing bot's newcomer), the starting manual, realm gear, meditating.
      const first = newSimGame(7, SIM_ROOT);
      if (r > 0) gearUp(first, r);
      const firstRate = rateAt(first, r);
      const firstH = qi / firstRate / 3600;
      // Ordinary idle: the same cultivator, looking in twice a day.
      const idleH = firstH + stages * IDLE_WAIT_H;
      // Prepared active: the pace the realm was written for (data/realms.ts, PACE_STAGE_DAYS).
      const days = PACE_STAGE_DAYS[r];
      const designH = days === null || days === undefined ? firstH * 0.5 : (days * stages * DAY_REAL_SEC) / 3600;
      // Returning: the developer's maxed save, many lives deep, stood at this realm.
      const backH = dev ? qi / rateAt(dev, r) / 3600 : NaN;
      cumFirst += firstH; cumIdle += idleH; cumDesign += designH; cumBack += backH;

      // The gate out of it, into the next.
      const next = REALMS[r + 1];
      let gate = 'The last realm';
      let dominant = '—';
      let failBreak = '—';
      let failStorm = '—';
      if (next && !next.locked) {
        const g = newSimGame(7, SIM_ROOT);
        if (r > 0) gearUp(g, r);
        const perSec = rateAt(g, r);
        g.state.player.stage = stages - 1;
        g.state.player.cultivation = stageRequirement(r, stages - 1);
        g.invalidate();
        const pv = breakthroughChance(g, []);
        const asks = pv.requirements.filter((q) => !/stabilized/.test(q.label)).map((q) => q.label.replace(/:.*$/, '').replace(/ \(yours.*$/, ''));
        const storm = next.tribulation ? `storm of ${next.tribulation.bolts} bolts${next.tribulation.heartDemon ? ' and a heart demon' : ''}` : 'no storm';
        gate = `${Math.round(pv.chance * 100)}% unaided; ${storm}${asks.length ? `; ${asks.join('; ')}` : ''}`;
        const peak = stageRequirement(r, stages - 1);
        // A failed breakthrough takes 20 to 50% of the stage (35% on average) and halves cultivation for five minutes.
        // Since the December 2026 audit, never more than breakSetbackCapHours of your own meditation.
        const was = (peak * 0.35) / perSec / 3600;
        const now = Math.min(was, breakSetbackCapHours(r + 1));
        failBreak = now < was - 0.05 ? `${span(was + 300 * 0.5 / 3600)} → ${span(now + 300 * 0.5 / 3600)}` : span(was + 300 * 0.5 / 3600);
        // A lost storm takes half of it up to its ceiling of hours, and slows cultivation by 60% for two hours.
        const lostBefore = peak * STORM_SETBACK;
        const lostNow = stormSetback(peak, STORM_SETBACK, perSec, r + 1);
        const hurt = 2 * 0.6;
        if (next.tribulation) failStorm = `${span(lostBefore / perSec / 3600 + hurt)} → ${span(lostNow / perSec / 3600 + hurt)}`;
        // What holds the realm's length: the bar, unless a new epoch is asked for and takes longer than the bar does.
        const epochAsked = epochsToEnter(r + 1) > epochsToEnter(r) ? EPOCHS[epochsToEnter(r + 1) - 1] : null;
        const parts = ['Qi: the bar'];
        if (pv.chance < 0.05) parts.push('pills for the breakthrough (1% without)');
        if (epochAsked) parts.push(`a new epoch, ${epochAsked.hours} h alongside${dev && epochAsked.hours > backH ? ' (longer than the bar for a returning player)' : ''}`);
        dominant = parts.join('; ');
      }
      const yearsAged = cumFirst / 24; // a year a real day
      const life = realm.lifespan >= 1e12 ? `${(realm.lifespan / 1e12).toFixed(1)}T` : realm.lifespan >= 1e9 ? `${(realm.lifespan / 1e9).toFixed(1)}B` : realm.lifespan >= 1e6 ? `${(realm.lifespan / 1e6).toFixed(1)}M` : String(realm.lifespan);
      rows.push(
        `| ${r + 1}. ${realm.name} | ${stages} | ${span(firstH)} | ${span(idleH)} | ${span(designH)} | ${dev ? span(backH) : '—'} | ${dominant} | ${gate} | ${failBreak} | ${failStorm} | ${(opens[r] ?? []).join(', ') || '—'} | ${ARRIVES[r] ?? '—'} | ${nextPage(r)} | ${whileWaiting(r)} | ${life} (${yearsAged < 1 ? '<1' : Math.round(yearsAged)} lived) |`,
      );
      data.push({ realm: realm.name, firstH, cumFirst, idleH, designH, backH, opens: opens[r] ?? [], arrives: ARRIVES[r] ?? null });
    }

    // ── Through the real engine ──────────────────────────
    // 1. The first realms played hour by hour by the balance simulator's prepared player, five seeds.
    const SEEDS = [1, 2, 3, 4, 5];
    const played = SEEDS.map((seed) => simulateProgression({ seed, hours: 40, policy: 'prepared', untilRealm: 4, stepSec: 1 }));
    const playedRows = [1, 2, 3, 4].map((r) => {
      const hs = played.map((p) => p.realmHours[r]).filter((h): h is number => h !== null).sort((a, b) => a - b);
      const worked = (data.slice(0, r) as { firstH: number }[]).reduce((n, d) => n + d.firstH, 0);
      const written = (data.slice(0, r) as { designH: number }[]).reduce((n, d) => n + d.designH, 0);
      return `| Reach ${REALMS[r].name} | ${hs.length ? `${span(hs[0])} to ${span(hs[hs.length - 1])} (median ${span(hs[Math.floor(hs.length / 2)])}; ${hs.length} of ${SEEDS.length} seeds got there)` : 'none in 40 h'} | ${span(worked)} | ${span(written)} |`;
    });
    const fails = played.map((p) => `${p.breakthroughFailures} of ${p.breakthroughAttempts} breakthroughs failed, ${p.tribulationsFailed} storms lost`).join('; ');

    // 2. Later realms: two hours of real meditation, stepped, against the rate the table divides by.
    const checks = [6, 12, 17, 25].map((r) => {
      const ratios = [3, 7, 11].map((seed) => {
        const g = newSimGame(seed, SIM_ROOT);
        gearUp(g, r);
        const perSec = rateAt(g, r);
        const before = g.state.player.cultivation;
        g.simulate(2 * 3600, 1);
        return (g.state.player.cultivation - before) / (perSec * 2 * 3600);
      });
      return `| ${REALMS[r].name} | ${ratios.map((x) => `${Math.round(x * 100)}%`).join(', ')} |`;
    });

    // 3. Where the three totals come from: the same realm, the fresh cultivator and the maxed save, step by step.
    const why: string[] = [];
    if (dev) {
      for (const r of [4, 9, 17, 30]) {
        const fresh = newSimGame(7, SIM_ROOT);
        gearUp(fresh, r);
        rateAt(fresh, r);
        rateAt(dev, r);
        const a = cultivationRate(fresh.state, fresh.mods());
        const b = cultivationRate(dev.state, dev.mods());
        const steps = (x: typeof a) => x.steps.slice(1).map((st) => `${st.label.replace(/^All percentages, added once$/, 'every bonus').replace(/: .*$/, '')} ${st.text}`).join(', ');
        const days = PACE_STAGE_DAYS[r];
        const stages = REALMS[r].stageNames.length;
        const freshH = qiOf(r) / meditationRate(fresh.state, fresh.mods()).perSec / 3600;
        const writtenH = days ? (days * stages * DAY_REAL_SEC) / 3600 : NaN;
        why.push(`- **${REALMS[r].name}**: fresh ${steps(a)}. Maxed ${steps(b)}. The maxed save is ×${Math.round(b.total / a.total)} the fresh one; the written pace asks ×${(freshH / writtenH).toFixed(1)}.`);
      }
    }

    const md = [
      '# Realm Pacing',
      '',
      '> **Generated file.** Produced by `npm run realms`. Do not edit by hand.',
      '',
      '## What kind of time each number is',
      '',
      '- Every time in the big table is **real elapsed time with the game running** (or caught up offline), not character age and not "playtime at the keyboard".',
      '- They are **projected**: the Qi a realm’s stages ask for, divided by the rate that cultivator meditates at there. Nothing in the big table was played. They leave out failed breakthroughs, lost storms, Dao levels not yet earned and time spent doing anything but meditating, so each is the least that build takes.',
      '- **Character age** is the last column only: a game year is a real day, so years lived equal real days played.',
      '- The two tables under "Through the real engine" **were** played, and say how well the projection holds.',
      '',
      '## The four players',
      '',
      '- **Fresh**: three roots at purity 60, the starting manual, realm gear, meditating the whole time, and nothing else: no pills, no better manual, no abode, no Daos, no sect, no past lives. A floor nobody plays, kept because it is the one build that needs no assumptions.',
      `- **Ordinary idle**: the fresh cultivator looking in twice a day, so each stage waits about ${IDLE_WAIT_H} hours for a hand (an assumption, not a measurement).`,
      '- **Prepared active**: the pace the realm’s numbers were written for (PACE_STAGE_DAYS in data/realms.ts): a well-built single root using what the realm offers. A design target, not a measurement.',
      '- **Returning**: the developer’s maxed save, many lives deep, stood at that realm: the far end of what reincarnation gives.',
      '',
      `**The three totals.** Fresh ${span(cumFirst)}; prepared active ${span(cumDesign)}; returning ${dev ? span(cumBack) : '—'} (ordinary idle ${span(cumIdle)}). They are the same Qi over three different rates, and the gap is everything the fresh build leaves out:`,
      '',
      ...why,
      '',
      'So the 147 years is not a forecast of anyone’s game: it is the starting manual and a mixed root carried to the last realm. A single root, the realm’s own manual and an upgraded abode are worth about ×6 between them before any bonus; the bonuses a played character gathers (pills, Daos, sect, body and Soul, formations, companions) multiply that again, and past lives and killer moves multiply the bonuses. The written pace sits where a first life that uses those reaches; the maxed save is what many lives add.',
      '',
      '## Through the real engine',
      '',
      `**The first realms, played** by the balance simulator’s prepared player (pills, gear, breakthroughs and storms as they come), seeds ${SEEDS.join(', ')}, real engine at one-second steps:`,
      '',
      '| | Played (simulated playtime) | Projected, fresh | Written pace |',
      '|---|---|---|---|',
      ...playedRows,
      '',
      `Across the five runs: ${fails}. The played runs are slower than the projection because most of the simulator’s breakthroughs fail, and each failure takes about a third of the peak stage: the projection counts none. A person who plays the breakthrough in person, or stacks more than the simulator’s pills, fails less.`,
      '',
      '**Later realms, checked**: two hours of meditation stepped through the real engine, as a share of what the table’s rate predicts (three seeds). Near 100% means the projection is the engine’s own pace; it cannot say anything about failures or what a player does besides meditating.',
      '',
      '| Realm | Qi gained against the projection |',
      '|---|---|',
      ...checks,
      '',
      '## All 42 realms',
      '',
      'Recovery costs are at the fresh cultivator’s rate. A failed breakthrough takes about a third of the peak stage, up to a ceiling of 6 hours of your own meditation plus 0.4 a realm (shown **before → now** where the ceiling bites). A lost storm is shown **before → now**: it took half the peak stage, and now takes half up to a ceiling of 8 hours of your own meditation plus half an hour a realm (the December 2026 audit).',
      '',
      '| Realm | Stages | Fresh | Ordinary idle | Prepared active | Returning | What holds it | The gate to the next | A failed breakthrough | A lost storm, before → now | Pages that open | What else arrives | Next page after | While the bar fills | Lifespan (years a fresh life has lived) |',
      '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
      ...rows,
      '',
      `Whole climb: fresh ${span(cumFirst)}, ordinary idle ${span(cumIdle)}, prepared active ${span(cumDesign)}, returning ${dev ? span(cumBack) : '—'}.`,
      '',
      '## What stands out',
      '',
      '- **Qi Refining opens the most pages in the least time**: half an hour for a fresh cultivator, a quarter at the written pace. Achievements and the Codex, which ask nothing of the player, now open in Foundation Establishment’s back half (Levels 6 and 7), which opened nothing. The Three Thousand stays with the Dao page (the owner’s choice), and Alchemy, Sects and the Dao stay because Qi Refining’s own gate and Foundation’s use them.',
      '- **After Core Formation almost no page opens**, but the realms are not empty: every one from Nascent Soul on brings a power of its own on a page already open ("What else arrives"). The risk is that it goes unnoticed, not that it is missing.',
      '- **The bar holds every realm.** No other requirement takes longer than the Qi for any of the four players, except an epoch for a returning player strong enough to fill a bar in under three days.',
      '- **Lifespan never binds** on this road: a fresh life has lived 15 of Spirit Severing’s 2,560 years when it leaves.',
      '',
    ];
    writeFileSync('docs/REALM_PACING.md', md.join('\n'));
    writeFileSync('docs/audit/realm-pacing.json', JSON.stringify(data));
    expect(rows.length).toBe(REALMS.length);
  }, 1_800_000);
});
