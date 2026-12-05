// Race report (roadmap stage 63, docs/RACES-PLAN.md "Balance"): `npm run races` writes docs/RACE_REPORT.md.
// It measures; it changes nothing in the game. Skipped during the normal test run.
//
// Two things, because the progression bot only meditates and breaks through:
// 1. Time to Nascent Soul for every race, over many seeds (the plan's bar: no race more than 5% faster
//    than the human).
// 2. Fights with each found race's mechanic fully in play (a Ghost at its Sense ceiling, a Phoenixkin's
//    feathers grown, a Beastkin's packmate at the last step of the bond) against the human with the same
//    gear and the same beast at its side: foes slain a minute, and falls.
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MONSTERS, REGIONS } from '../src/data/combat';
import { RACE_BY_ID, RACE_NUMBERS, RACES, type RaceId } from '../src/data/races';
import { REALMS, realmStageName } from '../src/data/realms';
import { gearUp, newSimGame, simulateProgression, type SimPolicy } from '../src/engine/balance/sim';
import type { Game } from '../src/engine/game';
import { ghostSenseCap, packMoveOf } from '../src/engine/systems/races';
import { BEAST_BY_ID } from '../src/data/beasts';

const RUN = import.meta.env.MODE === 'races';
const env = (k: string, d: number) => Number(process.env[k] ?? d);
const NASCENT = 4;

const median = (xs: number[]) => {
  if (!xs.length) return null;
  const a = [...xs].sort((x, y) => x - y);
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};
const fmtH = (h: number | null) => (h === null ? '—' : `${h.toFixed(1)} h`);
const pctDiff = (x: number | null, base: number | null) => (x === null || base === null || base === 0 ? '—' : `${x <= base ? '' : '+'}${(((x - base) / base) * 100).toFixed(1)}%`);

/** A sim cultivator of this race, as if born so (createCharacter only gives a found race). */
function asRace(g: Game, race: RaceId): Game {
  g.state.player.race = race;
  g.state.player.karma = RACE_BY_ID[race].karma;
  g.invalidate();
  return g;
}

const BEAST = 'thunderRoc';

/** The same beast at everybody's side; a Beastkin's is its packmate at the last step of the bond. */
function withBeast(g: Game, race: RaceId, species = BEAST): void {
  const s = g.state;
  s.abode.rooms.beastPen = 5;
  s.skills.beastTaming.xp = 1e9;
  s.beasts.owned.push({ uid: 501, species, xp: 1e7, bound: 0, feeling: 70 });
  s.beasts.companions[0] = 501;
  if (race === 'beastkin') {
    s.raceLife.packmate = 501;
    s.raceLife.bond = RACE_NUMBERS.packSteps[2];
  }
  if (race === 'ghost') s.raceLife.sense = ghostSenseCap(s);
  g.invalidate();
}

describe.skipIf(!RUN)('race report', () => {
  it('writes docs/RACE_REPORT.md', () => {
    const started = Date.now();
    const seeds = Array.from({ length: env('RACE_SEEDS', 30) }, (_, i) => i + 1);
    const hours = env('RACE_HOURS', 60);
    const policy = (process.env.RACE_POLICY ?? 'prepared') as SimPolicy;

    // ── 1. Time to Nascent Soul ──
    const toNascent: Record<string, number[]> = {};
    const never: Record<string, number> = {};
    for (const r of RACES) {
      toNascent[r.id] = [];
      never[r.id] = 0;
      for (const seed of seeds) {
        const game = asRace(newSimGame(seed), r.id);
        const res = simulateProgression({ seed, hours, stepSec: 2, decideEverySec: 20, untilRealm: NASCENT, policy, game });
        const h = res.realmHours[NASCENT];
        if (h === null) never[r.id]++;
        else toNascent[r.id].push(h);
      }
    }
    const humanMedian = median(toNascent.human);

    // ── 2. Fights with the mechanics in play ──
    const fightSec = env('RACE_FIGHT_SEC', 600);
    const fightSeeds = Array.from({ length: env('RACE_FIGHT_SEEDS', 6) }, (_, i) => i + 1);
    const foes: string[] = [];
    for (let realm = 0; realm <= NASCENT; realm++) {
      const ids = REGIONS.flatMap((reg) => reg.monsters.map((id) => ({ reg: reg.id, id }))).filter((x) => MONSTERS[x.id].realm === realm && !MONSTERS[x.id].boss);
      const hardest = ids.sort((a, b) => MONSTERS[a.id].stage - MONSTERS[b.id].stage).at(-1);
      if (hardest) foes.push(`${hardest.reg}:${hardest.id}`);
    }
    const fightRaces: RaceId[] = ['human', 'ghost', 'phoenix', 'beastkin', 'guspirit', 'dragonkin'];
    /** Every seed's fight of this foe by this race with this beast at its side, summed. */
    const fightAll = (regionId: string, monsterId: string, race: RaceId, species: string) => {
      const m = MONSTERS[monsterId];
      let kills = 0;
      let falls = 0;
      let embers = 0;
      for (const seed of fightSeeds) {
        const g = asRace(newSimGame(seed), race);
        const s = g.state;
        s.player.realm = m.realm;
        s.player.stage = Math.min(m.stage, REALMS[m.realm].stageNames.length - 1);
        gearUp(g, m.realm);
        withBeast(g, race, species);
        // A Gu Spirit with two shares out: one fighting beside it, one scouting this ground (-20% vitality).
        if (race === 'guspirit') {
          s.raceLife.swarm.fight = true;
          s.raceLife.swarm.scout = regionId;
          g.invalidate();
        }
        g.startCombat(regionId, monsterId);
        let t = 0;
        while (t < fightSec && s.action?.type === 'combat') {
          g.simulate(10, 0.2);
          t += 10;
        }
        kills += s.stats.kills ?? 0;
        falls += s.stats.defeats ?? 0;
        embers += s.stats.embersBurnt ?? 0;
      }
      return { kills, falls, embers };
    };
    const fights: { foe: string; race: RaceId; killsPerMin: number; falls: number; embers: number }[] = [];
    for (const foe of foes) {
      const [regionId, monsterId] = foe.split(':');
      const m = MONSTERS[monsterId];
      for (const race of fightRaces) {
        const { kills, falls, embers } = fightAll(regionId, monsterId, race, BEAST);
        fights.push({ foe: `${m.name} (${realmStageName(m.realm, Math.min(m.stage, REALMS[m.realm].stageNames.length - 1))})`, race, killsPerMin: kills / fightSeeds.length / (fightSec / 60), falls, embers });
      }
    }

    // ── 3. The packmate's move, one beast of each kind of move ──
    const KINDS = ['jadeRabbit', 'ironTortoise', 'thunderRoc', 'emberSalamander', 'moonToad'];
    const pack: { foe: string; species: string; human: { kills: number; falls: number }; kin: { kills: number; falls: number } }[] = [];
    for (const foe of foes) {
      const [regionId, monsterId] = foe.split(':');
      const m = MONSTERS[monsterId];
      if (!fights.some((f) => f.foe.startsWith(m.name) && f.race === 'human' && f.killsPerMin > 0)) continue;
      for (const species of KINDS) {
        pack.push({ foe: m.name, species, human: fightAll(regionId, monsterId, 'human', species), kin: fightAll(regionId, monsterId, 'beastkin', species) });
      }
    }

    // ── Report ──
    const md: string[] = [
      '# Race Report',
      '',
      `Generated ${new Date().toISOString()} by \`npm run races\` (${((Date.now() - started) / 1000).toFixed(0)} s simulating).`,
      '',
      `## Time to Nascent Soul (${policy}, ${seeds.length} seeds, up to ${hours} h)`,
      '',
      'The bar (docs/RACES-PLAN.md): no race faster than the human by more than 5%. The progression bot meditates and breaks through; it does not hunt, so the found races\' fight mechanics do not show here (part 2 measures them).',
      '',
      '| Race | Median | vs human | Fastest | Slowest | Never reached |',
      '|---|---|---|---|---|---|',
    ];
    for (const r of RACES) {
      const xs = toNascent[r.id];
      md.push(`| ${r.icon} ${r.name} | ${fmtH(median(xs))} | ${r.id === 'human' ? '—' : pctDiff(median(xs), humanMedian)} | ${fmtH(xs.length ? Math.min(...xs) : null)} | ${fmtH(xs.length ? Math.max(...xs) : null)} | ${never[r.id]} |`);
    }
    md.push(
      '',
      `## Fights with the mechanic in play (${fightSeeds.length} seeds, ${fightSec / 60} min each)`,
      '',
      `Realm gear (gearUp), the same ${BEAST} at everybody's side. Ghost at its Sense ceiling for the realm; Phoenixkin's feathers grown; Beastkin's packmate at the last step of the bond (${RACE_NUMBERS.packSteps[2]} foes); Gu Spirit with its swarm fighting and scouting the ground (${2 * RACE_NUMBERS.swarmHpPct}% less vitality). The hardest ordinary foe of each realm, fought at its own realm and stage.`,
      '',
      '| Foe | Race | Foes a minute | vs human | Falls | Feathers burnt |',
      '|---|---|---|---|---|---|',
    );
    for (const f of fights) {
      const human = fights.find((x) => x.foe === f.foe && x.race === 'human')!;
      md.push(`| ${f.foe} | ${RACE_BY_ID[f.race].name} | ${f.killsPerMin.toFixed(2)} | ${f.race === 'human' ? '—' : pctDiff(f.killsPerMin, human.killsPerMin)} | ${f.falls} | ${f.embers} |`);
    }
    md.push(
      '',
      `## The packmate's move by kind (${fightSeeds.length} seeds, ${fightSec / 60} min each)`,
      '',
      'One beast of each move at the side of a human and of a Spirit Beastkin whose packmate it is, at the last step of the bond. Foes the human could kill at all.',
      '',
      '| Foe | Beast (move) | Human foes a minute | Beastkin foes a minute | vs human | Human falls | Beastkin falls |',
      '|---|---|---|---|---|---|---|',
    );
    const perMin = (k: number) => k / fightSeeds.length / (fightSec / 60);
    for (const p of pack) {
      md.push(`| ${p.foe} | ${BEAST_BY_ID[p.species].name} (${packMoveOf(p.species)}) | ${perMin(p.human.kills).toFixed(2)} | ${perMin(p.kin.kills).toFixed(2)} | ${pctDiff(perMin(p.kin.kills), perMin(p.human.kills))} | ${p.human.falls} | ${p.kin.falls} |`);
    }
    md.push('');
    writeFileSync('docs/RACE_REPORT.md', md.join('\n'));
    expect(toNascent.human.length + never.human).toBe(seeds.length);
  }, 6 * 3600 * 1000);
});
