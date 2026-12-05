// Fairness report (roadmap stage 47, "Fairer balance"): `npm run fairness` writes docs/FAIRNESS_REPORT.md.
// It measures; it changes nothing in the game. Skipped during the normal test run.
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MONSTERS, PATHS, REGIONS, TECHNIQUE_SLOTS } from '../src/data/combat';
import { dailyReward } from '../src/data/daily';
import { DUNGEONS } from '../src/data/dungeons';
import { ITEMS } from '../src/data/items';
import { MANUALS, STARTER_MANUALS } from '../src/data/manuals';
import { discipleRealmCap, DISCIPLE_LAG, DISCIPLE_MAX_REALM, MAX_GROUNDS } from '../src/data/ownSect';
import { LAST_OPEN_REALM, REALMS, realmTitle } from '../src/data/realms';
import { SECRET_REALMS } from '../src/data/secretRealms';
import { SKILL_ACTIONS } from '../src/data/skills';
import type { PathId } from '../src/data/types';
import { WORLD_BOSS_ASSAULT_SEC, WORLD_BOSSES } from '../src/data/worldBosses';
import { gearUp, newSimGame, simulateProgression, type ProgressionResult, type SimPolicy } from '../src/engine/balance/sim';
import type { Game } from '../src/engine/game';
import type { SpiritRoot } from '../src/engine/state';
import { manualCompatibility } from '../src/engine/systems/cultivation';
import { endLife } from '../src/engine/systems/legacy';
import { TALISMAN_ID } from '../src/engine/systems/tribulation';
import { MISSION_CONTRIBUTION_MULT, missionRealmScale, SECT_RANKS } from '../src/data/sects';
import { SOUL_FOCUS, SOUL_RANK_BONUS, SOUL_RANKS, SOUL_STAGES, stageForce } from '../src/data/soul';
import { PACE_REF_ROOT, PACE_STAGE_DAYS } from '../src/data/realms';
import { DAY_REAL_SEC } from '../src/data/time';
import { perkBuyCheck } from '../src/engine/systems/legacy';
import { xpForLevel } from '../src/engine/xp';
import { monsterDuelStats, simulateFight } from '../src/engine/systems/quickFight';
import { artsForm, playerDuelStats } from '../src/engine/systems/rivals';
import { playerStats } from '../src/engine/stats';
import { rootMultiplier } from '../src/engine/systems/character';
import { PURITY_FLOOR } from '../src/data/roots';

const RUN = import.meta.env.MODE === 'fairness';
const env = (k: string, d: number) => Number(process.env[k] ?? d);

const fmtH = (h: number | null | undefined) => (h == null ? '—' : h < 1 ? `${Math.round(h * 60)} min` : `${h.toFixed(1)} h`);
const pct = (n: number) => `${Math.round(n * 100)}%`;
const quantile = (xs: number[], q: number) => {
  if (!xs.length) return null;
  const a = [...xs].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.floor(q * (a.length - 1) + 0.5))];
};
const median = (xs: number[]) => quantile(xs, 0.5);

/** The starter manual a player with this root picks: the one creation ranks first for it. */
const bestStarter = (root: SpiritRoot) => [...STARTER_MANUALS].sort((a, b) => manualCompatibility(root, b).mult - manualCompatibility(root, a).mult)[0];

/** The middle of a grade's purity roll. */
const mid = (grade: 'human' | 'mixed' | 'pseudo') => Math.round((PURITY_FLOOR[grade] + 100) / 2);

/** Each grade at the middle of its purity roll (data/roots.ts rollSpiritRoot), and the worst rolls of the common grades. */
const ROOTS: { label: string; root: SpiritRoot }[] = [
  { label: 'Heavenly (wood, purity 78)', root: { grade: 'heavenly', elements: [{ element: 'wood', purity: 78 }] } },
  { label: 'Variant (wind, purity 78)', root: { grade: 'variant', elements: [{ element: 'wind', purity: 78 }] } },
  { label: 'Earth (wood, fire, purity 68)', root: { grade: 'earth', elements: [{ element: 'wood', purity: 68 }, { element: 'fire', purity: 68 }] } },
  { label: `Human (3, purity ${mid('human')})`, root: { grade: 'human', elements: ['wood', 'fire', 'earth'].map((e) => ({ element: e as 'wood', purity: mid('human') })) } },
  { label: `Mixed (4, purity ${mid('mixed')})`, root: { grade: 'mixed', elements: ['wood', 'fire', 'earth', 'metal'].map((e) => ({ element: e as 'wood', purity: mid('mixed') })) } },
  { label: `Pseudo (5, purity ${mid('pseudo')})`, root: { grade: 'pseudo', elements: ['wood', 'fire', 'earth', 'metal', 'water'].map((e) => ({ element: e as 'wood', purity: mid('pseudo') })) } },
  { label: `Human, worst roll (purity ${PURITY_FLOOR.human})`, root: { grade: 'human', elements: ['wood', 'fire', 'earth'].map((e) => ({ element: e as 'wood', purity: PURITY_FLOOR.human })) } },
  { label: `Pseudo, worst roll (purity ${PURITY_FLOOR.pseudo})`, root: { grade: 'pseudo', elements: ['wood', 'fire', 'earth', 'metal', 'water'].map((e) => ({ element: e as 'wood', purity: PURITY_FLOOR.pseudo })) } },
];
const HUMAN = ROOTS[3].root;

const COMBAT_PATHS = Object.keys(PATHS) as PathId[];

function play(seed: number, hours: number, untilRealm: number, root: SpiritRoot, policy: SimPolicy = 'prepared', game?: Game): ProgressionResult {
  const g = game ?? newSimGame(seed, root, bestStarter(root));
  return simulateProgression({ seed, hours, stepSec: 2, decideEverySec: 20, untilRealm, policy, game: g });
}

/** Longest run of failures before one breakthrough, from the attempt record. */
function longestStreak(game: Game): number {
  let best = 0;
  let n = 0;
  let realm = -1;
  for (const r of game.state.player.breakthroughLog ?? []) {
    if (r.realm !== realm) n = 0;
    realm = r.realm;
    if (r.outcome === 'success') n = 0;
    else best = Math.max(best, ++n);
  }
  return best;
}

/** One ordinary beast per realm, the middle of the realm's non-boss beasts by vitality. */
function beastOf(realm: number) {
  const list = Object.values(MONSTERS)
    .filter((m) => m.realm === realm && !m.boss && !m.guardian)
    .sort((a, b) => a.hp - b.hp);
  return list[Math.floor(list.length / 2)] ?? null;
}

interface Hunt {
  killsPerMin: number;
  died: boolean;
  /** The fight never began (the region is shut to this cultivator). */
  refused?: boolean;
}

/** A geared cultivator of `path` at the beast's realm hunts it for ten minutes in the real combat engine. */
function hunt(path: PathId, monsterId: string, techniques: boolean): Hunt {
  const m = MONSTERS[monsterId];
  const game = newSimGame(7);
  const s = game.state;
  s.player.realm = m.realm;
  s.player.stage = Math.min(m.stage, REALMS[m.realm].stageNames.length - 1);
  gearUp(game, m.realm, path);
  if (!techniques) s.player.loadout = Array.from({ length: TECHNIQUE_SLOTS }, () => null);
  game.invalidate();
  s.player.hp = playerStats(s, game.mods()).maxHp;
  const region = findRegion(monsterId);
  if (!region) return { killsPerMin: 0, died: false };
  game.startCombat(region, monsterId);
  if (s.action?.type !== 'combat') return { killsPerMin: 0, died: false, refused: true };
  let t = 0;
  const limit = 600;
  while (t < limit && s.action?.type === 'combat') {
    game.simulate(10, 0.1);
    t += 10;
  }
  // Damage a minute, in beasts' vitality: smoother than whole kills, which a slow realm counts in ones.
  return { killsPerMin: (s.stats.damageDealt ?? 0) / m.hp / (Math.max(10, t) / 60), died: (s.stats.defeats ?? 0) > 0 };
}

const findRegion = (monsterId: string) => REGIONS.find((r) => r.monsters.includes(monsterId))?.id ?? null;

/** Damage one world-boss assault does, for a geared cultivator of `path` at the boss's realm, averaged over tries. */
function bossAssault(path: PathId, bossIndex: number, techniques: boolean): number {
  const def = WORLD_BOSSES[bossIndex];
  const game = newSimGame(13);
  const s = game.state;
  s.player.realm = Math.min(def.realm, LAST_OPEN_REALM);
  s.player.stage = REALMS[s.player.realm].stageNames.length - 1;
  gearUp(game, s.player.realm, path);
  if (!techniques) s.player.loadout = Array.from({ length: TECHNIQUE_SLOTS }, () => null);
  game.invalidate();
  const me = playerDuelStats(game);
  let dealt = 0;
  const tries = 12;
  for (let i = 0; i < tries; i++) dealt += simulateFight(s.rng, me, me.maxHp, monsterDuelStats(def), def.hp, WORLD_BOSS_ASSAULT_SEC, def.habit ?? null).damageDealt;
  return dealt / tries / def.hp;
}

/** Seconds of craft to make `qty` of an item from the recipe that makes it (inputs not counted), or null if none. */
function craftSeconds(itemId: string, qty: number): number | null {
  const a = Object.values(SKILL_ACTIONS).find((x) => !x.lost && x.outputs.some((o) => o.itemId === itemId));
  if (!a) return null;
  const per = a.outputs.find((o) => o.itemId === itemId)!.qty * (a.outputs.find((o) => o.itemId === itemId)!.chance ?? 1);
  return (a.intervalSec * qty) / Math.max(0.01, per);
}

describe.skipIf(!RUN)('fairness report', () => {
  it('writes docs/FAIRNESS_REPORT.md', () => {
    const started = Date.now();
    const ROOT_SEEDS = env('FAIR_ROOT_SEEDS', 8);
    const ROOT_HOURS = env('FAIR_ROOT_HOURS', 160);
    const ROOT_UNTIL = env('FAIR_ROOT_UNTIL', 7);
    const LUCK_SEEDS = env('FAIR_LUCK_SEEDS', 40);
    const LUCK_UNTIL = env('FAIR_LUCK_UNTIL', 5);
    const PREP_SEEDS = env('FAIR_PREP_SEEDS', 10);
    const LIFE_SEEDS = env('FAIR_LIFE_SEEDS', 4);
    const md: string[] = [];
    const finds: string[] = [];
    // FAIR_ONLY=paths (or a comma list of roots,luck,prep,paths,arts,life,content,sect,soul,lives) runs only those parts.
    const only = process.env.FAIR_ONLY?.split(',');
    const want = (part: string) => !only || only.includes(part);

    if (want('roots')) {
    // ── 1. Roots ─────────────────────────────────────────────────────────────────────────────
    const realmsShown = Array.from({ length: ROOT_UNTIL }, (_, i) => i + 1);
    const rootRuns = ROOTS.map((r) => ({ ...r, runs: Array.from({ length: ROOT_SEEDS }, (_, i) => play(i + 1, ROOT_HOURS, ROOT_UNTIL, r.root)) }));
    md.push(
      '## 1. Spirit roots',
      '',
      `${ROOT_SEEDS} seeds each, up to ${ROOT_HOURS} hours, the prepared bot (realm gear, the realm's breakthrough pill and tribulation supplies). Each root takes the starter manual creation ranks first for it. Median hours to reach each realm, and the speed of the root itself (count and purity, before the manual).`,
      '',
      '| Root | Speed | Manual | ' + realmsShown.map((r) => REALMS[r].name).join(' | ') + ' | Breakthroughs failed |',
      '|---|---|---|' + realmsShown.map(() => '---').join('|') + '|---|',
    );
    const rootMedians = rootRuns.map((r) => realmsShown.map((realm) => {
      const hs = r.runs.map((x) => x.realmHours[realm]).filter((h): h is number => h !== null);
      return hs.length * 2 > r.runs.length ? median(hs) : null;
    }));
    rootRuns.forEach((r, i) => {
      const failed = median(r.runs.map((x) => x.breakthroughFailures / Math.max(1, x.breakthroughAttempts)))!;
      md.push(`| ${r.label} | ×${rootMultiplier(r.root).toFixed(2)} | ${MANUALS[bestStarter(r.root)].name} | ${rootMedians[i].map(fmtH).join(' | ')} | ${pct(failed)} |`);
    });
    md.push('', 'Times against the Human Root (the common one), at the last realm every root reached:', '');
    const lastAll = [...realmsShown].reverse().find((_, k) => rootMedians.every((m) => m[realmsShown.length - 1 - k] !== null));
    if (lastAll) {
      const col = realmsShown.indexOf(lastAll);
      const human = rootMedians[3][col]!;
      md.push(`| Root | ${REALMS[lastAll].name} | Against Human |`, '|---|---|---|');
      rootRuns.forEach((r, i) => md.push(`| ${r.label} | ${fmtH(rootMedians[i][col])} | ×${(rootMedians[i][col]! / human).toFixed(2)} |`));
      const heaven = rootMedians[0][col]!;
      const worstCommon = Math.max(rootMedians[3][col]!, rootMedians[4][col]!, rootMedians[5][col]!);
      finds.push(`Roots: at ${REALMS[lastAll].name} the Heavenly Root takes ${fmtH(heaven)}, the Human ${fmtH(human)} (×${(human / heaven).toFixed(1)}), the slowest ordinary grade ${fmtH(worstCommon)} (×${(worstCommon / heaven).toFixed(1)}). Target: rare roots up to about ×2.`);
    }
    // How many seeds missed each realm inside the time limit, and the slowest that made it (stage 67):
    // a median hides both.
    md.push('', `Seeds that did not reach each realm within ${ROOT_HOURS} hours (of ${ROOT_SEEDS}), and the slowest seed that did:`, '');
    md.push('| Root | ' + realmsShown.map((r) => REALMS[r].name).join(' | ') + ' |', '|---|' + realmsShown.map(() => '---').join('|') + '|');
    rootRuns.forEach((r) => {
      const cells = realmsShown.map((realm) => {
        const hs = r.runs.map((x) => x.realmHours[realm]).filter((h): h is number => h !== null);
        const missed = r.runs.length - hs.length;
        return hs.length ? `${missed} missed · slowest ${fmtH(Math.max(...hs))}` : `${missed} missed`;
      });
      md.push(`| ${r.label} | ${cells.join(' | ')} |`);
    });
    const stuck = rootRuns.filter((r, i) => rootMedians[i].some((h) => h === null));
    if (stuck.length) finds.push(`Roots that did not reach ${REALMS[ROOT_UNTIL].name} in ${ROOT_HOURS} hours (median): ${stuck.map((r) => r.label).join('; ')}.`);

    }
    if (want('luck')) {
    // ── 2. Unlucky runs ──────────────────────────────────────────────────────────────────────
    const luckGames = Array.from({ length: LUCK_SEEDS }, (_, i) => {
      const game = newSimGame(i + 1, HUMAN, bestStarter(HUMAN));
      const run = play(i + 1, 80, LUCK_UNTIL, HUMAN, 'prepared', game);
      return { run, streak: longestStreak(game) };
    });
    md.push('', '## 2. Unlucky runs', '', `Human Root, prepared bot, ${LUCK_SEEDS} seeds. A failed breakthrough already adds 5% to the next try, up to 25% (the Foundation wall has its own rule), and a success resets it.`, '', '| Realm | Median | Unlucky (1 in 10) | Worst | Worst ÷ median |', '|---|---|---|---|---|');
    for (let realm = 1; realm <= LUCK_UNTIL; realm++) {
      const hs = luckGames.map((g) => g.run.realmHours[realm]).filter((h): h is number => h !== null);
      const med = median(hs)!;
      const worst = Math.max(...hs);
      md.push(`| ${REALMS[realm].name} | ${fmtH(med)} | ${fmtH(quantile(hs, 0.9))} | ${fmtH(worst)} | ×${(worst / med).toFixed(2)} |`);
      if (realm === LUCK_UNTIL) finds.push(`Luck: to ${REALMS[realm].name}, the unluckiest of ${LUCK_SEEDS} seeds took ×${(worst / med).toFixed(2)} the median (1 in 10: ×${(quantile(hs, 0.9)! / med).toFixed(2)}).`);
    }
    const streaks = luckGames.map((g) => g.streak);
    md.push('', `Longest run of failed breakthroughs in a row: median ${median(streaks)}, 1 in 10 ${quantile(streaks, 0.9)}, worst ${Math.max(...streaks)}.`);
    finds.push(`Failure streaks: median longest ${median(streaks)}, worst ${Math.max(...streaks)} in a row.`);

    }
    if (want('prep')) {
    // ── 3. Preparation ───────────────────────────────────────────────────────────────────────
    const prep = (['meditation', 'prepared'] as SimPolicy[]).map((policy) => ({ policy, runs: Array.from({ length: PREP_SEEDS }, (_, i) => play(i + 1, 80, LUCK_UNTIL, HUMAN, policy)) }));
    md.push('', '## 3. What preparing is worth', '', `Human Root, ${PREP_SEEDS} seeds, median hours. "meditation" brings nothing; "prepared" brings gear, the realm's pill and tribulation supplies.`, '', '| Realm | Meditation | Prepared | Saved |', '|---|---|---|---|');
    for (let realm = 1; realm <= LUCK_UNTIL; realm++) {
      const [a, b] = prep.map((p) => median(p.runs.map((x) => x.realmHours[realm]).filter((h): h is number => h !== null)));
      md.push(`| ${REALMS[realm].name} | ${fmtH(a)} | ${fmtH(b)} | ${a && b ? pct(1 - b / a) : '—'} |`);
    }
    md.push('', 'What one breakthrough asks you to make, and the crafting time for it (the time at the bench, not gathering the inputs):', '', '| To reach | Pill | Warding talismans | Craft time |', '|---|---|---|---|');
    for (let realm = 1; realm <= Math.min(LAST_OPEN_REALM, 17); realm++) {
      // The pill made for the realm, or else the strongest high-grade one a cultivator of the realm below can make.
      const pill =
        Object.values(ITEMS).find((i) => !i.baseId && i.pill?.breakthroughRealm === realm) ??
        Object.values(ITEMS)
          .filter((i) => !i.baseId && i.pill?.breakthroughBonus && i.pill.breakthroughRealm === undefined)
          .map((i) => ({ i, r: Object.values(SKILL_ACTIONS).find((a) => a.outputs.some((o) => o.itemId === i.id))?.realmReq ?? -1 }))
          .filter((x) => x.r >= 0 && x.r <= realm - 1)
          .sort((a, b) => b.r - a.r)[0]?.i;
      const bolts = REALMS[realm].tribulation?.bolts ?? 0;
      const secs = (pill ? craftSeconds(pill.id, 1) ?? 0 : 0) + (bolts ? craftSeconds(TALISMAN_ID, bolts) ?? 0 : 0);
      md.push(`| ${REALMS[realm].name} | ${pill?.name ?? '—'} | ${bolts || '—'} | ${secs ? fmtH(secs / 3600) : '—'} |`);
    }
    md.push('', `Past ${REALMS[17].name} every tribulation asks ${REALMS[18]?.tribulation?.bolts ?? '—'} talismans, and the high-grade pills (one forged tier every realm or two) carry on.`);

    }
    if (want('paths')) {
    // ── 4. Paths in a hunt ───────────────────────────────────────────────────────────────────
    const huntRealms = Array.from({ length: Math.min(LAST_OPEN_REALM, 17) }, (_, i) => i + 1).filter((r) => r % 2 === 1 && beastOf(r));
    md.push('', '## 4. Every fighting path in a hunt', '', 'A cultivator of each path, geared for the realm (its own weapon, the realm\'s robe and treasure, path at 60% of the realm\'s skill cap with every art it opens), hunts an ordinary beast of the realm for ten minutes. Damage a minute, counted in whole beasts; † died.', '', '| Path | ' + huntRealms.map((r) => REALMS[r].name).join(' | ') + ' |', '|---|' + huntRealms.map(() => '---').join('|') + '|');
    const huntRows = COMBAT_PATHS.map((path) => ({ path, cells: huntRealms.map((r) => hunt(path, beastOf(r)!.id, true)) }));
    for (const row of huntRows) md.push(`| ${PATHS[row.path].name} | ${row.cells.map((c) => (c.refused ? 'shut' : `${c.killsPerMin.toFixed(1)}${c.died ? ' †' : ''}`)).join(' | ')} |`);
    // Compared only where the median path kills at least one beast in five minutes: past that the bot's bare gear is the wall, not the path.
    const fair = huntRealms.map((_, k) => median(huntRows.map((o) => o.cells[k].killsPerMin))!).map((m, k) => ({ k, m })).filter((x) => x.m >= 0.2);
    md.push('', `Compared where the median path deals a beast's worth in five minutes: ${fair.map((x) => REALMS[huntRealms[x.k]].name).join(', ')}. Past those the bot's plain gear is the wall for every path (a player carries Daos, legacy and much more).`);
    const pathScore = huntRows.map((row) => ({ path: row.path, score: median(fair.map((x) => row.cells[x.k].killsPerMin / x.m)) ?? 0, deaths: fair.filter((x) => row.cells[x.k].died).length }));
    pathScore.sort((a, b) => a.score - b.score);
    md.push('', 'Each path against the median path (damage a minute, median over the realms):', '', pathScore.map((p) => `${PATHS[p.path].name} ×${p.score.toFixed(2)}${p.deaths ? ` (died ${p.deaths}×)` : ''}`).join(', ') + '.');
    finds.push(`Paths in a hunt: weakest ${PATHS[pathScore[0].path].name} ×${pathScore[0].score.toFixed(2)} of the median, strongest ${PATHS[pathScore[pathScore.length - 1].path].name} ×${pathScore[pathScore.length - 1].score.toFixed(2)}.`);

    }
    if (want('arts')) {
    // ── 5. Techniques by mode ────────────────────────────────────────────────────────────────
    const modeRealm = 5;
    const bossIdx = WORLD_BOSSES.findIndex((b) => b.realm >= modeRealm);
    md.push('', '## 5. What arts are worth in each kind of fight', '', `A cultivator at ${REALMS[modeRealm].name}, with their arts slotted and with none. Hunts use the real combat engine. World bosses, rivals and the other quick fights count a share of your arts (systems/rivals.ts, duelArts), measured from a full set of the arts a path teaches itself; a secret realm's floors count them whole.`, '', '| Path | Hunt, arts | Hunt, none | Arts add | World boss share, arts | World boss share, none | Arts add | Secret realm floor, arts add |', '|---|---|---|---|---|---|---|---|');
    let artHunt = 0;
    let artBoss = 0;
    let artFloor = 0;
    for (const path of COMBAT_PATHS) {
      const beast = beastOf(modeRealm)!.id;
      const [ha, hn] = [hunt(path, beast, true), hunt(path, beast, false)];
      const [ba, bn] = bossIdx >= 0 ? [bossAssault(path, bossIdx, true), bossAssault(path, bossIdx, false)] : [0, 0];
      artHunt += ha.killsPerMin / Math.max(0.01, hn.killsPerMin) / COMBAT_PATHS.length;
      artBoss += ba / Math.max(1e-9, bn) / COMBAT_PATHS.length;
      const fg = newSimGame(13);
      fg.state.player.realm = modeRealm;
      gearUp(fg, modeRealm, path);
      const floor = artsForm(fg.state);
      artFloor += floor / COMBAT_PATHS.length;
      md.push(`| ${PATHS[path].name} | ${ha.killsPerMin.toFixed(1)} | ${hn.killsPerMin.toFixed(1)} | ${pct(ha.killsPerMin / Math.max(0.01, hn.killsPerMin) - 1)} | ${(ba * 100).toFixed(2)}% | ${(bn * 100).toFixed(2)}% | ${pct(ba / Math.max(1e-9, bn) - 1)} | ${pct(floor - 1)} |`);
    }
    finds.push(`Arts: slotted arts add ${pct(artHunt - 1)} to a hunt on average, ${pct(artBoss - 1)} to a world boss assault${bossIdx >= 0 ? '' : ' (no boss at this realm)'}, ${pct(artFloor - 1)} to a blow on a secret realm's floor.`);

    }
    if (want('life')) {
    // ── 6. A second life ─────────────────────────────────────────────────────────────────────
    const SECOND = 200;
    const lifeRows = [
      { label: 'First life', first: 0 },
      { label: 'After a short first life (30 h)', first: 30 },
      { label: 'After a long first life (150 h)', first: 150 },
    ].map((row) => ({
      ...row,
      runs: Array.from({ length: LIFE_SEEDS }, (_, i) => {
        const seed = i + 1;
        const game = newSimGame(seed, HUMAN, bestStarter(HUMAN));
        if (row.first === 0) return play(seed, SECOND, 8, HUMAN, 'prepared', game);
        play(seed, row.first, 8, HUMAN, 'prepared', game);
        endLife(game, 'voluntary');
        game.reincarnate();
        game.state.created = false;
        game.createCharacter({ name: 'Simulated Disciple', root: HUMAN, physique: null, luck: 50, manual: bestStarter(HUMAN), path: 'jian' });
        game.save = () => {};
        return play(seed, SECOND, 8, HUMAN, 'prepared', game);
      }),
    }));
    const lifeRealms = Array.from({ length: 7 }, (_, i) => i + 1);
    md.push('', '## 6. Coming back after a rebirth', '', `Human Root, ${LIFE_SEEDS} seeds, prepared bot, no imprints spent. Median hours of the new life to each realm (up to ${SECOND} h).`, '', '| Life | ' + lifeRealms.map((r) => REALMS[r].name).join(' | ') + ' |', '|---|' + lifeRealms.map(() => '---').join('|') + '|');
    for (const row of lifeRows) md.push(`| ${row.label} | ${lifeRealms.map((r) => fmtH(median(row.runs.map((x) => x.realmHours[r]).filter((h): h is number => h !== null)))).join(' | ')} |`);

    }
    if (want('content')) {
    // ── 7. The late game ─────────────────────────────────────────────────────────────────────
    md.push('', '## 7. Content by realm', '', 'What each open realm has to do. Recipes count those that open at the realm (by realm requirement, or by skill level between the last realm\'s cap and this one\'s).', '', '| Realm | Beasts | Bosses | Dungeons | Secret realms | World bosses | Recipes | Daily pill | Disciples reach |', '|---|---|---|---|---|---|---|---|---|');
    const thin: string[] = [];
    const noLord: string[] = [];
    let lastRecipes = 1;
    for (let realm = 0; realm <= LAST_OPEN_REALM; realm++) {
      const beasts = Object.values(MONSTERS).filter((m) => m.realm === realm && !m.guardian);
      const bosses = beasts.filter((m) => m.boss).length;
      const dungeons = DUNGEONS.filter((d) => !d.key && d.monsters.some((id) => MONSTERS[id]?.realm === realm)).length;
      const secret = SECRET_REALMS.filter((d) => !d.festival && d.minRealm <= realm && d.maxRealm >= realm).length;
      const worldBosses = WORLD_BOSSES.filter((b) => b.realm === realm).length;
      const prevCap = realm ? REALMS[realm - 1].skillCap : 0;
      const recipes = Object.values(SKILL_ACTIONS).filter((a) => !a.lost && (a.realmReq !== undefined ? a.realmReq === realm : a.level > prevCap && a.level <= REALMS[realm].skillCap)).length;
      const daily = dailyReward(realm).items[0];
      const disciples = discipleRealmCap(3, realm);
      md.push(`| ${realmTitle(realm)} | ${beasts.length - bosses} | ${bosses} | ${dungeons} | ${secret} | ${worldBosses} | ${recipes} | ${ITEMS[daily.itemId]?.name ?? daily.itemId} | ${REALMS[Math.min(disciples, REALMS.length - 1)].name} |`);
      // A realm with no new recipes sits between forged tiers made to last two realms (data/highCrafting.ts):
      // thin only if the realm before added none either.
      if (realm >= 5 && (beasts.length - bosses < 3 || dungeons === 0 || (recipes === 0 && lastRecipes === 0))) thin.push(`${REALMS[realm].name} (${beasts.length - bosses} beasts, ${recipes} recipes, ${dungeons} dungeons)`);
      if (realm >= 5 && bosses === 0) noLord.push(REALMS[realm].name);
      lastRecipes = recipes;
    }
    const lastPill = [...Array(LAST_OPEN_REALM + 1).keys()].reverse().find((r) => r > 0 && dailyReward(r).items[0].itemId !== dailyReward(r - 1).items[0].itemId) ?? 0;
    md.push('', `Disciples: ordinary disciples climb to ${REALMS[DISCIPLE_MAX_REALM].name} plus one realm for each expansion of the grounds (three expansions shown), and past that to ${DISCIPLE_LAG} realms behind you, never past you. The daily pill last changes at ${REALMS[lastPill].name}.`);
    finds.push(thin.length ? `Thin realms (fewer than 3 beasts, no dungeon, or two realms running with no new recipe): ${thin.join('; ')}.` : 'No thin realm: every realm has 3 or more beasts and a dungeon, and none goes two realms running without a new recipe.');
    if (noLord.length) finds.push(`Realms with no boss of their own (their immortal breakthrough then asks no lord): ${noLord.join(', ')}.`);
    finds.push(`The daily pill last changes at ${REALMS[lastPill].name} (${ITEMS[dailyReward(lastPill).items[0].itemId].name}); disciples reach ${REALMS[discipleRealmCap(MAX_GROUNDS, LAST_OPEN_REALM)].name} behind a cultivator at ${REALMS[LAST_OPEN_REALM].name}.`);

    }
    // ── 8. Sect contribution ─────────────────────────────────────────────────────────────────
    if (want('sect')) {
      // Missions refill the moment one is done (systems/sect.ts), so a rank costs missions, not days on a board.
      const missionPay = (r: number) => {
        const kinds: [number, number][] = [
          [3, 20 * (1 + r) + 14], // hunt, 8 to 20 beasts
          [2, 15 * (1 + r) + 20], // gather, 20 to 60
          [2, 40 * (1 + r) + 33], // deliver, 3 to 10 crafted
          [1, 30 * (1 + r)], // cultivate
          [1, 150 * (1 + r)], // a dungeon
        ];
        return (kinds.reduce((sum, [w, c]) => sum + w * c, 0) / kinds.reduce((sum, [w]) => sum + w, 0)) * MISSION_CONTRIBUTION_MULT * missionRealmScale(r);
      };
      md.push('', '## 8. Sect contribution', '', 'Missions refill the moment one is done, so what a rank costs is missions. The average mission pays by the realm you are at, over the board\'s mix (hunts, gathering, deliveries, cultivation, dungeons). Measured at the realm each rank first asks for.', '', '| Rank | Realm it asks | Contribution from the rank below | Average mission pays | Missions |', '|---|---|---|---|---|');
      let worst = { rank: '', missions: 0 };
      SECT_RANKS.forEach((rank, i) => {
        if (i === 0) return;
        const step = rank.contribution - SECT_RANKS[i - 1].contribution;
        const pay = missionPay(rank.realm);
        const missions = Math.ceil(step / pay);
        if (missions > worst.missions) worst = { rank: rank.name, missions };
        md.push(`| ${rank.name} | ${REALMS[rank.realm].name} | ${step.toLocaleString()} | ${Math.round(pay).toLocaleString()} | ${missions.toLocaleString()} |`);
      });
      finds.push(`Sect contribution: the slowest rank is ${worst.rank}, about ${worst.missions.toLocaleString()} missions from the rank below.`);
    }

    // ── 9. Soul cultivation ──────────────────────────────────────────────────────────────────
    if (want('soul')) {
      const humanHours = (realm: number) => {
        const days = PACE_STAGE_DAYS[realm];
        if (days == null) return null;
        return ((days * REALMS[realm].stageNames.length * DAY_REAL_SEC) / 3600) * (PACE_REF_ROOT / rootMultiplier(HUMAN));
      };
      md.push('', '## 9. Soul cultivation', '', 'Hours of Soul Nurturing for each rank (four stages, a Stable soul, no method), against the hours a well-built cultivator with a Human Root spends cultivating the realm the rank asks for (data/realms.ts, PACE_STAGE_DAYS). Nurturing takes meditation\'s place, so its hours are hours off qi. What it gives is at the rank\'s peak, with the War method\'s focus as an example.', '', '| Rank | Realm it asks | Nurturing | That realm | Share | Vitality and tribulation resistance | War focus attack |', '|---|---|---|---|---|---|---|');
      let totalSoul = 0;
      for (const r of SOUL_RANKS) {
        const hours = (stageForce(r.rank) * SOUL_STAGES.length) / 3600;
        totalSoul += hours;
        const realmH = humanHours(r.realmReq);
        const depth = r.rank + (SOUL_STAGES.length - 1) / SOUL_STAGES.length;
        const hp = (SOUL_RANK_BONUS.find(([k]) => k === 'maxHpPct')?.[1] ?? 0) * depth;
        const atk = (SOUL_FOCUS.war.perRank.find(([k]) => k === 'attackPct')?.[1] ?? 0) * depth;
        md.push(`| ${r.name} | ${REALMS[r.realmReq].name} | ${fmtH(hours)} | ${fmtH(realmH)} | ${realmH ? pct(hours / realmH) : '—'} | +${hp.toFixed(0)}% | +${atk.toFixed(0)}% |`);
      }
      finds.push(`Soul cultivation: all nine ranks take about ${Math.round(totalSoul)} hours of nurturing; section 9 gives each rank's share of its realm and what it gives.`);
    }

    // ── 10. Later lives ──────────────────────────────────────────────────────────────────────
    if (want('lives')) {
      const LIVES = [1, 2, 5, 10];
      const LIVES_SEEDS = env('FAIR_LIVES_SEEDS', 4);
      const PRIORITY = ['soulBoundAbode', 'skillRetention', 'rememberedTechniques', 'rememberedManuals', 'cultivationMemory', 'daoMemory', 'craftMemory', 'innateLuck', 'rootPurity', 'longLife', 'heavensFavor', 'inheritedWealth'];
      const lifeRuns = LIVES.map((n) => ({
        n,
        runs: Array.from({ length: LIVES_SEEDS }, (_, i) => {
          const seed = i + 1;
          const game = newSimGame(seed, HUMAN, bestStarter(HUMAN));
          for (let life = 1; life < n; life++) {
            // Each earlier life ends where a reviewing player's first did: late Void Refinement, a built abode,
            // skills in the sixties and Daos at level 3, its imprints spent as that player said they would.
            const st = game.state;
            st.player.realm = 6;
            st.player.stage = REALMS[6].stageNames.length - 1;
            st.abode = { ...st.abode, location: 'dragonVein', rooms: { ...st.abode.rooms, spiritVein: 8, meditation: 4, scriptureHall: 3, alchemyRoom: 3, beastPen: 3 } };
            for (const k of Object.keys(st.skills) as (keyof typeof st.skills)[]) st.skills[k].xp = Math.max(st.skills[k].xp, xpForLevel(60));
            for (const d of Object.values(st.daos)) d.level = Math.max(d.level, 3);
            endLife(game, 'voluntary');
            for (let bought = true; bought; ) {
              bought = false;
              for (const id of PRIORITY) {
                if (perkBuyCheck(game.state, id).ok) {
                  game.buyPerk(id);
                  bought = true;
                  break;
                }
              }
            }
            game.reincarnate();
            game.state.created = false;
            game.createCharacter({ name: 'Simulated Disciple', root: HUMAN, physique: null, luck: 50, manual: bestStarter(HUMAN), path: 'jian' });
            game.save = () => {};
          }
          return play(seed, 80, 5, HUMAN, 'prepared', game);
        }),
      }));
      const shown = [1, 2, 3, 4, 5];
      md.push('', '## 10. Later lives', '', `Human Root, ${LIVES_SEEDS} seeds, prepared bot. Every earlier life ends at late Void Refinement with a built abode, skills in the sixties and Daos at level 3, and its imprints are bought in the order a reviewing player gave (the abode first, then what carries skills over). Median hours of the life to each realm.`, '', '| Life | ' + shown.map((r) => REALMS[r].name).join(' | ') + ' |', '|---|' + shown.map(() => '---').join('|') + '|');
      for (const row of lifeRuns) md.push(`| Life ${row.n} | ${shown.map((r) => fmtH(median(row.runs.map((x) => x.realmHours[r]).filter((h): h is number => h !== null)))).join(' | ')} |`);
      const at = (n: number, r: number) => median(lifeRuns.find((x) => x.n === n)!.runs.map((x) => x.realmHours[r]).filter((h): h is number => h !== null));
      const first = at(1, 3);
      const tenth = at(10, 3);
      if (first && tenth) finds.push(`Later lives: Core Formation took ${fmtH(first)} in a first life and ${fmtH(tenth)} in a tenth (×${(tenth / first).toFixed(2)}).`);
    }

    const head = [
      '# Fairness Report',
      '',
      '> **Generated file.** Produced by `npm run fairness` (roadmap stage 47, Fairer balance). Do not edit by hand.',
      '',
      `Generated ${new Date().toISOString()} (${Math.round((Date.now() - started) / 1000)} s simulating). It measures; nothing in the game is changed by it.`,
      '',
      'The bot is the balance bot (src/engine/balance/sim.ts): it meditates on the best route, pushes Dao bottlenecks, waits out injuries and toxicity, and tries each breakthrough at the peak. It keeps its starter manual and never hunts, crafts or joins a sect, so read hours against each other, not as a player\'s.',
      '',
      '## Findings',
      '',
      ...finds.map((f) => `- ${f}`),
      '',
    ];
    writeFileSync(only ? 'docs/FAIRNESS_REPORT.partial.md' : 'docs/FAIRNESS_REPORT.md', [...head, ...md, ''].join('\n'));
    expect(md.length).toBeGreaterThan(0);
  }, 3_600_000);
});
