// The idle audit, phase 1 (docs/IDLE-AUDIT-PLAN.md): the played climb. The prepared bot plays a first
// life over many seeds and on past Great Ascension, into the immortal realms: it takes a Dao of its own,
// raises it, and fights its realm's lord, as a player has to. Each run counts what held it at a full
// base (its walls) and what it was handed rather than made (supplies a real player must find).
//
// Run with `npm run idlepacing`; writes docs/IDLE-PACING-REPORT.md.
//   IDLE_SEEDS=1-30   seeds, a range or a list (30 to 40 for a verdict: one seed flips on luck)
//   IDLE_DAYS=150     game days a run plays
//   IDLE_STEP=5       seconds a simulation step
//   IDLE_CHECKPOINTS=1  also save each seed's state on reaching each realm, in scripts/.checkpoints/
//   IDLE_FROM=<file>  start every seed from a saved checkpoint instead of a new character
//   IDLE_OUT=<file>   write the report there instead
//   IDLE_REBIRTH=voluntary|oldAge  with IDLE_FROM: end that life there, spend its imprints as players
//                     said they would, and play the next life from its first day
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../src/data/combat';
import { ITEMS } from '../src/data/items';
import { REALMS, realmStageName } from '../src/data/realms';
import { newSimGame, SIM_ROOT, simulateProgression, type ProgressionResult } from '../src/engine/balance/sim';
import { endLife, perkBuyCheck } from '../src/engine/systems/legacy';
import { Game } from '../src/engine/game';
import { deserialize, serialize } from '../src/engine/save';
import { SKILLS } from '../src/data/skills';
import { levellingSec, making } from './making';

const RUN = import.meta.env.MODE === 'idlepacing';
const seedsFrom = (v: string) => (v.includes('-') ? (([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i))(v.split('-').map(Number)) : v.split(',').map(Number));
const SEEDS = seedsFrom(process.env.IDLE_SEEDS ?? '1-30');
const DAYS = Number(process.env.IDLE_DAYS ?? 150);
const STEP = Number(process.env.IDLE_STEP ?? 5);
const CHECKPOINTS = !!process.env.IDLE_CHECKPOINTS;
const FROM = process.env.IDLE_FROM;
const REBIRTH = process.env.IDLE_REBIRTH as 'voluntary' | 'oldAge' | undefined;
/** The order a player at the end of a first life said they would spend imprints in (scripts/rebirth-report.test.ts). */
const PERKS = ['soulBoundAbode', 'skillRetention', 'rememberedTechniques', 'rememberedManuals', 'cultivationMemory', 'daoMemory', 'craftMemory', 'innateLuck', 'rootPurity', 'longLife', 'heavensFavor', 'inheritedWealth', 'physiqueChance', 'rootRerolls'];

const span = (h: number) => (h < 48 ? `${h.toFixed(1)} h` : `${(h / 24).toFixed(1)} days`);
const quantile = (xs: number[], q: number) => {
  const v = [...xs].sort((a, b) => a - b);
  return v[Math.min(v.length - 1, Math.floor(q * v.length))];
};
const median = (xs: number[]) => quantile(xs, 0.5);

function start(seed: number): Game {
  if (!FROM) return newSimGame(seed);
  const state = deserialize(readFileSync(FROM, 'utf8'));
  // The same character, its luck rolled again for each seed.
  state.rng = { seed };
  const game = new Game(state, 'idle-pacing');
  game.save = () => {};
  if (REBIRTH) {
    endLife(game, REBIRTH);
    // Spent on the end-of-life screen, before the wheel.
    for (let bought = true; bought; ) {
      const id = PERKS.find((p) => perkBuyCheck(game.state, p).ok);
      bought = !!id;
      if (id) game.buyPerk(id);
    }
    game.reincarnate();
    game.createCharacter({ name: 'Simulated Disciple', root: SIM_ROOT, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    game.save = () => {};
  }
  return game;
}

describe.skipIf(!RUN)('idle pacing (the idle audit, phase 1)', () => {
  it('plays the climb on every seed and writes the report', { timeout: 24 * 3_600_000 }, () => {
    const began = Date.now();
    if (CHECKPOINTS) mkdirSync('scripts/.checkpoints', { recursive: true });
    const runs: { seed: number; r: ProgressionResult }[] = SEEDS.map((seed) => ({
      seed,
      r: simulateProgression({
        seed,
        hours: DAYS * 24,
        policy: 'prepared',
        stepSec: STEP,
        game: start(seed),
        onRealm: CHECKPOINTS ? (realm, game) => writeFileSync(`scripts/.checkpoints/${REBIRTH ? `life2-${REBIRTH}-` : ''}seed-${seed}-realm-${realm}.json`, serialize(game.state)) : undefined,
      }),
    }));
    const n = runs.length;

    const md: string[] = [
      '# Idle Pacing Report (the idle audit, phase 1)',
      '',
      '> **Generated file.** Produced by `npm run idlepacing`. Do not edit by hand. Plan: docs/IDLE-AUDIT-PLAN.md.',
      '',
      `**Played**: the prepared bot plays ${REBIRTH ? `a second life, after ending the first at the checkpoint \`${FROM}\` (${REBIRTH === 'oldAge' ? 'of old age' : 'by choice'}) and spending its imprints` : FROM ? `on from the checkpoint \`${FROM}\`` : 'a first life from a new character'} for ${DAYS} game days on ${n} seeds (${SEEDS[0]} to ${SEEDS[n - 1]}), in ${STEP}-second steps. Simulated in ${Math.round((Date.now() - began) / 60_000)} min.`,
      '',
      'What it does: realm gear at each realm, meditation on the best route, each breakthrough as soon as the base is full, a Dao worked when a realm asks for one. From Earth Immortal on it also takes a Dao of its own (the pair of Daos nearest Unity), raises it, and fights the weakest lord of its realm. It never fights for fun, gathers or crafts.',
      '',
      '**Given, not played**: the breakthrough pills, tribulation supplies and Dao catalysts. The bot is handed them at each attempt. The last table counts them: a real player has to make or buy every one, and that time is not in these hours.',
      '',
      '## When each realm is reached',
      '',
      '| Realm | Reached by | Day reached (median) | 10% to 90% | Time in the realm (median) |',
      '|---|---|---|---|---|',
    ];
    for (let realm = 1; realm < REALMS.length; realm++) {
      const at = runs.map((x) => x.r.realmHours[realm]).filter((h): h is number => h != null);
      // A run from a checkpoint starts past the lower realms: skip them.
      if (!at.length && realm < Math.min(...runs.map(({ r }) => r.realmHours.findIndex((h, i) => i > 0 && h != null)).filter((i) => i > 0))) continue;
      if (!at.length) {
        md.push(`| ${REALMS[realm].name} | 0 of ${n} | | | |`);
        break;
      }
      const spent = runs.flatMap(({ r }) => (r.realmHours[realm] != null && r.realmHours[realm + 1] != null ? [r.realmHours[realm + 1]! - r.realmHours[realm]!] : []));
      md.push(`| ${REALMS[realm].name} | ${at.length} of ${n} | ${span(median(at))} | ${span(quantile(at, 0.1))} to ${span(quantile(at, 0.9))} | ${spent.length ? span(median(spent)) : 'still there'} |`);
    }

    md.push('', '## The walls', '', 'Hours a run sat at a full base with its breakthrough held by something else, summed over the run; a lord fight counts against its lord. Two walls of one realm can hold at the same time (working your own Dao while the lord is still unbeaten), so they overlap. Only runs that met the wall are counted.', '');
    const keys = [...new Set(runs.flatMap(({ r }) => Object.keys(r.walls)))];
    const walls = keys
      .map((k) => {
        const hs = runs.map(({ r }) => r.walls[k]).filter((h): h is number => h != null);
        return { k, met: hs.length, med: median(hs), worst: quantile(hs, 0.9) };
      })
      .sort((a, b) => b.med - a.med);
    if (walls.length) {
      md.push('| Realm: what held it | Runs that met it | Hours held (median) | 90% of runs within |', '|---|---|---|---|');
      for (const w of walls) md.push(`| ${w.k} | ${w.met} of ${n} | ${span(w.med)} | ${span(w.worst)} |`);
      md.push('', `**The three biggest**: ${walls.slice(0, 3).map((w) => `${w.k} (${span(w.med)})`).join('; ')}.`);
    } else md.push('No run met a wall beyond the base itself.');

    md.push('', '## Lords and your own Dao', '');
    const fights = runs.map(({ r }) => r.lordFights);
    const losses = runs.map(({ r }) => r.lordLosses);
    md.push(`- Lord fights started (median per run): ${median(fights)}; lost: ${median(losses)}. Most in one run: ${Math.max(...fights)} fights, ${Math.max(...losses)} lost.`);
    const tally = new Map<string, { fights: number; lost: number; won: number }>();
    for (const { r } of runs) for (const [id, t] of Object.entries(r.lordTally)) {
      const all = tally.get(id) ?? { fights: 0, lost: 0, won: 0 };
      tally.set(id, { fights: all.fights + t.fights, lost: all.lost + t.lost, won: all.won + t.won });
    }
    if (tally.size) {
      md.push('', '| Lord | Realm | Fights (all runs) | Lost | Won |', '|---|---|---|---|---|');
      for (const [id, t] of tally) md.push(`| ${MONSTERS[id]?.name ?? id} | ${REALMS[MONSTERS[id]?.realm ?? 0]?.name ?? ''} | ${t.fights} | ${t.lost} | ${t.won} |`);
      md.push('');
    }
    const owns = new Map<string, number>();
    for (const { r } of runs) owns.set(r.ownDao ?? 'none taken', (owns.get(r.ownDao ?? 'none taken') ?? 0) + 1);
    md.push(`- Own Dao at the end: ${[...owns].sort((a, b) => b[1] - a[1]).map(([k, c]) => `${k} (${c})`).join(', ')}.`);

    md.push(
      '',
      '## Given, not made',
      '',
      'What the bot was handed over the run, per run (median), and the work to make it (**projected**, not played: scripts/making.ts). Making is at base speed, every input gathered, no skill speed or double hauls, so a real player is faster. Levelling is each profession from nothing to the level its recipes ask, on its best work, once for the whole life.',
      '',
      '| Item | Per run (median) | Making it (projected) |',
      '|---|---|---|',
    );
    const items = [...new Set(runs.flatMap(({ r }) => Object.keys(r.given)))];
    const handed = Object.fromEntries(items.map((id) => [id, median(runs.map(({ r }) => r.given[id] ?? 0))]));
    for (const id of items.sort((a, b) => handed[b] - handed[a])) {
      md.push(`| ${ITEMS[id]?.name ?? id} | ${handed[id]} | ${span(making({ [id]: handed[id] }).makeSec / 3600)} |`);
    }
    const all = making(handed);
    const top = Math.max(...runs.map(({ r }) => r.stages[r.stages.length - 1].realm));
    const levelling = Object.entries(all.levels).map(([k, lv]) => ({ k, lv: lv!, sec: levellingSec(k as keyof typeof SKILLS, lv!, top) }));
    md.push(
      '',
      `- Making all of it: about ${span(all.makeSec / 3600)} of work in a life (projected).`,
      `- Professions it asks for, levelled once (projected): ${levelling.map((l) => `${SKILLS[l.k as keyof typeof SKILLS]?.name ?? l.k} ${l.lv} (${span(l.sec / 3600)})`).join(', ')}; ${span(levelling.reduce((n, l) => n + l.sec, 0) / 3600)} in all.`,
      `- Not made by any recipe, so hunted or bought: ${Object.entries(all.found).map(([id, n]) => `${Math.round(n)} ${ITEMS[id]?.name ?? id}`).join(', ') || 'nothing'}.`,
    );

    md.push('', '## Where each run ended', '');
    for (const { seed, r } of runs) {
      const last = r.stages[r.stages.length - 1];
      md.push(`- Seed ${seed}: ${realmStageName(last.realm, last.stage)}, reached at ${span(last.hours)}. ${r.finalDetail}`);
    }
    md.push('');
    writeFileSync(process.env.IDLE_OUT ?? 'docs/IDLE-PACING-REPORT.md', md.join('\n'));
    expect(n).toBe(SEEDS.length);
  });
});
