// Soul against Qi and Body, and the Legacy board against what lives earn (players, 2026-12).
// `npm run soullegacy` writes docs/SOUL_LEGACY_REPORT.md. It measures; it changes nothing in the game.
import { writeFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { MONSTERS, REGIONS } from '../src/data/combat';
import { ITEMS } from '../src/data/items';
import { PERKS, perkCost, REALM_IMPRINTS } from '../src/data/legacy';
import { PACE_STAGE_DAYS, REALMS, stageRequirement } from '../src/data/realms';
import { essenceGrade, essencePerStage, SOUL_METHODS, SOUL_RANKS, SOUL_STAGES, SOUL_TALENT, SOUL_KEEPS_CAP, SOUL_KEEPS_PCT, soulDamageBonusPct, soulKeepsPct, soulSense, stageForce, STILL_PACE } from '../src/data/soul';
import { DAY_REAL_SEC } from '../src/data/time';
import { gearUp, newSimGame } from '../src/engine/balance/sim';
import type { Game } from '../src/engine/game';
import { playerStats } from '../src/engine/stats';
import { itemCount } from '../src/engine/systems/inventory';
import { climbImprints, lifeImprints } from '../src/engine/systems/legacy';
import { soulRate } from '../src/engine/systems/soul';

const RUN = import.meta.env.MODE === 'soullegacy';
const fmtH = (h: number) => (h < 1 ? `${Math.round(h * 60)} min` : h < 48 ? `${h.toFixed(1)} h` : `${(h / 24).toFixed(1)} days`);
const pct = (a: number, b: number) => `${a >= b ? '+' : ''}${(((a - b) / b) * 100).toFixed(0)}%`;

/** A realm-geared cultivator at a realm's first stage, with a soul and a body as given. */
function at(realm: number, soulRank: number, bodyRealm: number, method: string | null): Game {
  const g = newSimGame(5);
  const s = g.state;
  s.player.realm = realm;
  s.player.stage = 0;
  s.legacy.highestRealm = realm;
  s.player.soulStrength = 'stable';
  s.soul.rank = soulRank;
  s.soul.stage = 0;
  s.soul.method = method;
  s.bodyRoad.realm = bodyRealm;
  gearUp(g, realm);
  g.invalidate();
  return g;
}

/** Raw Soul Essence a grade of fuel is worth (5 to a Refined, 25 to a Dew). */
const RAW: Record<string, number> = { soul_essence: 1, refined_soul_essence: 5, primordial_soul_dew: 25 };

/** Soul Essence an hour, hunting the best foe that drops it and can be beaten at this realm. */
function essenceAnHour(realm: number): { perHour: number; foe: string } {
  let best = { perHour: 0, foe: 'none' };
  const foes = REGIONS.flatMap((r) => r.monsters.map((id) => ({ r, m: MONSTERS[id] })))
    .filter((x) => x.m.realm <= realm && x.m.loot.some((l) => l.itemId === 'soul_essence'))
    .sort((a, b) => b.m.realm - a.m.realm || b.m.stage - a.m.stage)
    .slice(0, 3);
  for (const f of foes) {
    const g = at(realm, 0, 0, null);
    const had = itemCount(g.state, 'soul_essence');
    g.startCombat(f.r.id, f.m.id);
    g.simulate(1800, 2);
    const got = (itemCount(g.state, 'soul_essence') - had) * 2;
    if (got > best.perHour) best = { perHour: got, foe: f.m.name };
  }
  return best;
}

describe.skipIf(!RUN)('Soul and Legacy report', () => {
  it('measures them', { timeout: 900_000 }, () => {
    const out: string[] = ['# Soul and Legacy Report', '', '> **Generated file.** Produced by `npm run soullegacy`. Do not edit by hand.', ''];
    out.push(
      'Simulated, not played: a first-life cultivator in realm gear (the balance simulator’s build, seed 5), a Stable soul. Hours are real hours of sitting or hunting.',
      '',
      '## Does Soul take two to three times as long?',
      '',
      '"Qi realm" is the written pace for the qi realm the soul realm asks for. **Deep** spends Soul Essence; **Still** is free at 40% of the pace; **Frail, Still** is the worst case (a Frail soul, no essence). **Hunting** is the time to gather the essence Deep spends, on the best essence foe the realm can beat. **Deep, all in** is sitting plus hunting.',
      '',
      '| Soul realm | Asks | Qi realm | Deep | Essence (raw) | Essence an hour | Hunting | Deep, all in | Still | Frail, Still | Still against Deep, all in |',
      '|---|---|---|---|---|---|---|---|---|---|---|',
    );
    const rows: { rank: number; deep: number; still: number; allIn: number }[] = [];
    for (const r of SOUL_RANKS.filter((x) => x.rank >= 4)) {
      const g = at(r.realmReq, r.rank, 0, null);
      const deep = (stageForce(r.rank) * SOUL_STAGES.length) / soulRate(g.state) / 3600;
      const still = deep / STILL_PACE;
      const frail = still / SOUL_TALENT.frail.pace;
      const grade = essenceGrade(r.rank);
      const raw = essencePerStage(r.rank) * SOUL_STAGES.length * (RAW[grade.id] ?? 1);
      const e = essenceAnHour(r.realmReq);
      const hunt = e.perHour > 0 ? raw / e.perHour : NaN;
      const days = PACE_STAGE_DAYS[r.realmReq];
      const qi = days == null ? NaN : (days * REALMS[r.realmReq].stageNames.length * DAY_REAL_SEC) / 3600;
      rows.push({ rank: r.rank, deep, still, allIn: deep + hunt });
      out.push(`| ${r.name} | ${REALMS[r.realmReq].name} | ${fmtH(qi)} | ${fmtH(deep)} | ${raw} | ${Math.round(e.perHour)} (${e.foe}) | ${fmtH(hunt)} | ${fmtH(deep + hunt)} | ${fmtH(still)} | ${fmtH(frail)} | ×${(still / (deep + hunt)).toFixed(1)} |`);
    }
    out.push('', 'Refined Soul Essence is five raw and an orchid; Primordial Soul Dew is five Refined and a Dao Fragment (Alchemy 70 and 100).', '');

    out.push(
      '## What a rank gives, beside a body realm and a qi stage',
      '',
      'Each cell is the change to the same cultivator from one more step of that road, everything else held. "Soul, War" holds a War manual (its focus counts from Condensed Soul).',
      '',
      '| At | Step | Hours it takes | Attack | Health | Other |',
      '|---|---|---|---|---|---|',
    );
    const war = SOUL_METHODS.find((m) => m.focus === 'war')?.techniqueId ?? null;
    for (const [realm, soulRank, bodyRealm] of [[4, 3, 4], [5, 4, 5], [7, 5, 7], [10, 7, 9]] as const) {
      const base = playerStats(at(realm, soulRank, bodyRealm, null).state, at(realm, soulRank, bodyRealm, null).mods());
      const stat = (g: Game) => playerStats(g.state, g.mods());
      const soul = stat(at(realm, soulRank + 1, bodyRealm, null));
      const baseWar = stat(at(realm, soulRank, bodyRealm, war));
      const soulWar = stat(at(realm, soulRank + 1, bodyRealm, war));
      const body = stat(at(realm, soulRank, bodyRealm + 1, null));
      const qiStage = (() => {
        const g = at(realm, soulRank, bodyRealm, null);
        g.state.player.stage = 1;
        g.invalidate();
        return stat(g);
      })();
      const rk = SOUL_RANKS[soulRank];
      const sitG = at(realm, soulRank + 1, bodyRealm, null);
      const deep = (stageForce(soulRank + 1) * SOUL_STAGES.length) / soulRate(sitG.state) / 3600;
      const qiH = ((PACE_STAGE_DAYS[realm] ?? 0) * DAY_REAL_SEC) / 3600;
      const name = REALMS[realm].name;
      out.push(
        `| ${name} | Soul: to ${rk.name} | ${fmtH(deep)} Deep, ${fmtH(deep / STILL_PACE)} Still | ${pct(soul.attack, base.attack)} | ${pct(soul.maxHp, base.maxHp)} | +9 heart-demon resist, +2% storm resist, +${soulSense(soulRank + 1, 0) - soulSense(soulRank, 0)} sense, soul arts +${soulDamageBonusPct(soulRank + 1, 0) - soulDamageBonusPct(soulRank, 0)}% |`,
        `| ${name} | Soul, War: to ${rk.name} | the same | ${pct(soulWar.attack, baseWar.attack)} | ${pct(soulWar.maxHp, baseWar.maxHp)} | crit +${(soulWar.critChance - baseWar.critChance).toFixed(1)} points |`,
        `| ${name} | Body: one realm | about the same (7% of the qi realm) | ${pct(body.attack, base.attack)} | ${pct(body.maxHp, base.maxHp)} | the body realm’s own power |`,
        `| ${name} | Qi: one stage | ${fmtH(qiH)} at the written pace | ${pct(qiStage.attack, base.attack)} | ${pct(qiStage.maxHp, base.maxHp)} | a quarter of the way to the next realm |`,
      );
    }
    out.push(
      '',
      '### What this supports',
      '',
      '- **The claim is half right.** Sat Deep, a soul realm takes 7% of its qi realm, the same as a body realm, and the essence for a whole realm is under a quarter hour of hunting. Sat Still it takes 2.5 times as long, and Still is how every soul begins (Deep is a choice the player has to find). A Frail soul sitting Still takes four times as long.',
      '- **The benefit is thinner than a body realm** unless a War manual is held: a plain soul realm adds no attack and about 3% health. Its heart-demon resistance guards a check a Heart-Calming Pill already wins.',
      `- **Changed:** the Still line on the Soul page now gives the stage’s time both ways and the essence Deep asks. And the soul has a strength of its own: a failed breakthrough or a lost storm takes ${SOUL_KEEPS_PCT}% less cultivation for each soul realm from Awakened Soul, to ${SOUL_KEEPS_CAP}% (Condensed Soul ${soulKeepsPct(5, 0)}%, Soul Lamp ${soulKeepsPct(6, 0)}%, Eternal Soul ${soulKeepsPct(12, 0)}%). Nobody is slower without it.`,
      '- **Not changed:** the pace of either way of sitting, essence costs, Soul Guard (still War only, the owner’s open call), the Soul Lamp and Sense.',
      '',
    );

    // ── Legacy ──
    const whole = PERKS.reduce((n, p) => n + Array.from({ length: p.maxRank }, (_, r) => perkCost(p, r)).reduce((a, b) => a + b, 0), 0);
    const byKind = (k: string) => PERKS.filter((p) => p.kind === k).reduce((n, p) => n + Array.from({ length: p.maxRank }, (_, r) => perkCost(p, r)).reduce((a, b) => a + b, 0), 0);
    const firsts = PERKS.reduce((n, p) => n + perkCost(p, 0), 0);
    out.push(
      '## The Legacy board against what lives earn',
      '',
      `The whole board costs **${whole.toLocaleString('en-US')} imprints** (${PERKS.length} perks; birth perks ${byKind('birth').toLocaleString('en-US')}, lasting bonuses ${byKind('passive').toLocaleString('en-US')}). One rank of everything costs ${firsts.toLocaleString('en-US')}.`,
      '',
      '| A life that ends at | Imprints from the climb alone, first time | The same climb again (a quarter) | Share of the whole board, first time |',
      '|---|---|---|---|',
    );
    for (const realm of [3, 4, 5, 8, 12, 17, 24, 41]) {
      if (!REALMS[realm]) continue;
      const top = REALMS[realm].stageNames.length - 1;
      const c = climbImprints(realm, top);
      out.push(`| ${REALMS[realm].name}, peak | ${Math.round(c).toLocaleString('en-US')} | ${Math.round(c * 0.25).toLocaleString('en-US')} | ${((100 * c) / whole).toFixed(0)}% |`);
    }
    const g = at(17, 0, 0, null);
    g.state.player.stage = REALMS[17].stageNames.length - 1;
    g.state.player.cultivation = stageRequirement(17, g.state.player.stage);
    const first = lifeImprints(g.state, 'voluntary');
    g.state.legacy.lifetime.bestClimb = climbImprints(17, g.state.player.stage);
    const again = lifeImprints(g.state, 'voluntary');
    out.push(
      '',
      `A bare first life ended at Dao Ancestor’s peak pays ${first.toLocaleString('en-US')} imprints in all (the climb, plus what else the life did). A second life to the same peak pays ${again.toLocaleString('en-US')}. Imprint table by realm: ${REALM_IMPRINTS.slice(0, 18).join(', ')}.`,
      '',
      `So one Dao Ancestor life buys ${first >= whole ? 'the whole board' : `${((100 * first) / whole).toFixed(0)}% of the board`}, and every life after it to the same place adds ${((100 * again) / whole).toFixed(0)}%. A single-life player has ${whole.toLocaleString('en-US')} imprints of board they never touch; a player who has reincarnated ${Math.max(0, Math.ceil((whole - first) / Math.max(1, again)))} more times to Dao Ancestor has all of it.`,
      '',
      '### Inheritance: what is already kept, and what would be new',
      '',
      '| Idea | Already in the game? | Verdict |',
      '|---|---|---|',
      '| Keep the abode, or its blueprint | Yes: Soul-Bound Abode (60 imprints) keeps the abode, its place and its rooms | Do not add |',
      '| Carry one treasure | Partly: a named weapon is left in the world as an heirloom and met in a later life | Do not add a second way |',
      '| Faster incubation | No, but it is one more speed bonus on a board that is mostly speed bonuses | Do not add |',
      '| Keep one bonded beast | No | The one distinctive choice: proposed below, not built |',
      '',
      '**Proposal, not built: "The Beast That Waits"** (one rank, about 120 imprints, on the Fate branch). Before ending a life you name one bonded beast on the rebirth screen. It survives as an egg: its kind, name and bloodline are kept; its level, evolution and purity are not. The egg is in your ring at birth and hatches at the ordinary pace once Beast Taming opens again (Core Formation, Middle). One beast only, chosen each life; a beast kept this way can be named again. It needs a new saved field and the rebirth screen’s picker, so it wants the owner’s yes first. The board itself is left alone: every purchase stands.',
      '',
      `Names used above: ${[ITEMS.soul_essence?.name, ITEMS.refined_soul_essence?.name, ITEMS.primordial_soul_dew?.name].join(', ')}.`,
      '',
    );
    writeFileSync('docs/SOUL_LEGACY_REPORT.md', out.join('\n'));
  });
});
