// Body Road report (roadmap stage 49, measured before the Soul Road): `npm run bodyroad` writes
// docs/BODY_ROAD_REPORT.md. It measures; it changes nothing in the game. Skipped during the normal test run.
//
// For each body realm, at the qi realm it asks for:
//   - tempering: the three stages run in the real engine (sessions, their vitality drain and the rests);
//   - supplies: what the sessions and three baths spend, and the hours to gather or brew them at base speed;
//   - the trial: the forecast unprepared and prepared, the attempts that implies, and the injuries waited out;
//   - the rare material: whether a geared cultivator of the qi realm beats its king, and how fast.
// Then the whole against the hours a Human Root spends in that qi realm.
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BODY_REALMS, BODY_STAGES, STANCES, TRIAL_PILL_SHARE, TRIAL_PILLS_MAX, type BodyRealmDef } from '../src/data/bodyRoad';
import { BODY_METHODS } from '../src/data/bodyMethods';
import { MONSTERS, REGIONS } from '../src/data/combat';
import { ITEMS } from '../src/data/items';
import { PACE_REF_ROOT, PACE_STAGE_DAYS, REALMS, realmTitle } from '../src/data/realms';
import { SKILL_ACTIONS } from '../src/data/skills';
import { DAY_REAL_SEC } from '../src/data/time';
import type { PathId } from '../src/data/types';
import { gearUp, newSimGame, simulateProgression } from '../src/engine/balance/sim';
import type { Game } from '../src/engine/game';
import type { SpiritRoot } from '../src/engine/state';
import { rootMultiplier } from '../src/engine/systems/character';
import { forecastOf, ROAD_BODY, trialSetup, trialStones } from '../src/engine/systems/bodyRoad';
import { addItem, itemCount } from '../src/engine/systems/inventory';
import { playerStats } from '../src/engine/stats';
import { monsterDuelStats, simulateFight } from '../src/engine/systems/quickFight';
import { playerDuelStats } from '../src/engine/systems/rivals';
import { DUNGEONS } from '../src/data/dungeons';

const RUN = import.meta.env.MODE === 'bodyroad';
/** Blood Refining: the first body realm held to the late share. */
const LATE_FROM = 5;

const HUMAN: SpiritRoot = { grade: 'human', elements: ['wood', 'fire', 'earth'].map((e) => ({ element: e as 'wood', purity: 65 })) };
const fmtH = (h: number | null | undefined) => (h == null ? '—' : h < 1 ? `${Math.round(h * 60)} min` : `${h.toFixed(1)} h`);
const pct = (n: number | null) => (n == null ? '—' : `${Math.round(n * 100)}%`);
const median = (xs: number[]) => {
  if (!xs.length) return null;
  const a = [...xs].sort((x, y) => x - y);
  return a[Math.floor((a.length - 1) / 2)];
};

/** Hours a well-built Human Root spends in a qi realm, by the design pace (as the fairness report's section 9). */
function paceHours(realm: number): number | null {
  const days = PACE_STAGE_DAYS[realm];
  if (days == null) return null;
  return ((days * REALMS[realm].stageNames.length * DAY_REAL_SEC) / 3600) * (PACE_REF_ROOT / rootMultiplier(HUMAN));
}

/** A cultivator standing at the start of a qi realm, geared for it, one body realm short of `def`. */
function standAt(def: BodyRealmDef, path: PathId): Game {
  const game = newSimGame(7, HUMAN, 'azureWoodScripture', path === 'quan' ? 'quan' : 'jian');
  const s = game.state;
  s.player.realm = def.qiRealm;
  s.player.stage = 0;
  gearUp(game, def.qiRealm, path);
  s.bodyRoad.realm = def.realm - 1;
  s.bodyRoad.stage = 0;
  s.bodyRoad.progress = 0;
  game.invalidate();
  s.player.hp = playerStats(s, game.mods()).maxHp;
  return game;
}

/** The three stages tempered in the real engine, with every material on hand. Hours, and sessions run. */
function temperRealm(def: BodyRealmDef, path: PathId): { hours: number; sessions: number } {
  const game = standAt(def, path);
  const s = game.state;
  for (const m of def.materials ?? []) addItem(s, m.itemId, m.qty * 50_000);
  if (def.bath) addItem(s, def.bath, BODY_STAGES);
  const before = s.stats.temperingSessions ?? 0;
  let t = 0;
  const LIMIT = 200 * 3600;
  while (s.bodyRoad.stage < BODY_STAGES && t < LIMIT) {
    if (s.action?.type !== 'temper') {
      if (def.bath && !s.bodyRoad.bath) game.takeBath();
      game.temper(ROAD_BODY);
      if (s.action?.type !== 'temper') throw new Error(`${def.name}: tempering would not start`);
    }
    game.simulate(60, 1);
    t += 60;
  }
  return { hours: t / 3600, sessions: (s.stats.temperingSessions ?? 0) - before };
}

// ── Where supplies come from, at base speed ─────────────────────────────────────────────────────

const killCache = new Map<string, number | null>();
/** Kills a minute against one beast, geared for its realm, in the real combat engine (null: it beats you). */
function killsPerMin(monsterId: string, realm: number): number | null {
  const key = `${monsterId}@${realm}`;
  if (killCache.has(key)) return killCache.get(key)!;
  const region = REGIONS.find((r) => r.monsters.includes(monsterId));
  let rate: number | null = null;
  if (region) {
    const game = newSimGame(7);
    const s = game.state;
    s.player.realm = Math.max(realm, MONSTERS[monsterId].realm);
    s.player.stage = 0;
    gearUp(game, s.player.realm);
    game.startCombat(region.id, monsterId);
    let t = 0;
    while (t < 600 && s.action?.type === 'combat') {
      game.simulate(10, 0.1);
      t += 10;
    }
    const kills = s.stats.kills ?? 0;
    rate = (s.stats.defeats ?? 0) > 0 && kills === 0 ? null : kills / (Math.max(10, t) / 60);
  }
  killCache.set(key, rate);
  return rate;
}

/** Where a king stands: a hunting ground or a dungeon. */
function whereIs(monsterId: string): string {
  const region = REGIONS.find((r) => r.monsters.includes(monsterId));
  if (region) return region.name;
  const dungeon = DUNGEONS.find((d) => d.monsters.includes(monsterId));
  return dungeon ? `${dungeon.name} (dungeon)` : 'nowhere found';
}

/** The share of 40 quick duels a geared cultivator at the start of this qi realm wins against a king, alone. */
function winChance(monsterId: string, realm: number): number {
  const game = newSimGame(13);
  const s = game.state;
  s.player.realm = realm;
  s.player.stage = 0;
  gearUp(game, realm);
  const m = MONSTERS[monsterId];
  const me = playerDuelStats(game);
  let won = 0;
  for (let i = 0; i < 40; i++) if (simulateFight(s.rng, me, me.maxHp, monsterDuelStats(m), m.hp, 600, m.habit ?? null).won) won++;
  return won / 40;
}

/** Inputs no source could be timed for, said in the report. */
const missing = new Set<string>();

/** Realms past the qi realm before half the duels are won (null: not within six). */
function firstHalf(monsterId: string, realm: number): number | null {
  for (let k = 0; k <= 6 && realm + k < REALMS.length; k++) if (winChance(monsterId, realm + k) >= 0.5) return k;
  return null;
}

interface Source {
  hours: number;
  how: string;
}

/** The quickest way to one of an item at a qi realm: a gathering or crafting action, else a beast that drops it. */
function sourceOf(itemId: string, realm: number, depth = 0): Source | null {
  const options: Source[] = [];
  for (const a of Object.values(SKILL_ACTIONS)) {
    if ((a.realmReq ?? 0) > realm) continue;
    const out = a.outputs.find((o) => o.itemId === itemId);
    if (!out) continue;
    const per = out.qty * (out.chance ?? 1);
    if (per <= 0) continue;
    let hours = a.intervalSec / per / 3600;
    let ok = true;
    if (a.inputs.length) {
      if (depth >= 3) continue;
      for (const i of a.inputs) {
        const src = sourceOf(i.itemId, realm, depth + 1);
        if (!src) {
          missing.add(ITEMS[i.itemId]?.name ?? i.itemId);
          ok = false;
          break;
        }
        hours += (src.hours * i.qty) / per;
      }
    }
    if (ok) options.push({ hours, how: a.inputs.length ? `${a.name} (${a.skill})` : `${a.skill}` });
  }
  if (!options.length) {
    // From beasts: the one of your realm or below with the best yield a minute.
    let best: Source | null = null;
    for (const m of Object.values(MONSTERS)) {
      if (m.realm > realm || m.realm < realm - 2) continue;
      const l = m.loot.find((x) => x.itemId === itemId);
      if (!l) continue;
      const each = l.chance * ((l.min + l.max) / 2);
      // A rough yield first; only the most promising beasts are fought.
      if (best && each * 2 < 1 / (best.hours * 60 * 10)) continue;
      const kpm = killsPerMin(m.id, realm);
      if (!kpm) continue;
      const hours = 1 / (kpm * 60 * each);
      if (!best || hours < best.hours) best = { hours, how: `drop: ${m.name}` };
    }
    if (best) options.push(best);
  }
  return options.sort((a, b) => a.hours - b.hours)[0] ?? null;
}

/** The pill a prepared cultivator of this qi realm brings into a trial. */
function trialPillFor(qiRealm: number): string {
  const ids = Object.keys(TRIAL_PILL_SHARE).sort((a, b) => TRIAL_PILL_SHARE[a] - TRIAL_PILL_SHARE[b]);
  return ids[Math.min(ids.length - 1, Math.max(0, Math.floor((qiRealm - 1) / 1.5)))];
}

interface Row {
  def: BodyRealmDef;
  temper: { hours: number; sessions: number };
  temperFist: { hours: number; sessions: number };
  supplies: { item: string; qty: number; hours: number | null; how: string }[];
  supplyHours: number;
  unknown: string[];
  unprepared: number;
  prepared: number;
  injuryHours: number;
  stones: number;
  king: { name: string; realm: number; where: string; win: number; winNext: number; half: number | null } | null;
  qiHours: number | null;
}

describe.skipIf(!RUN)('Body Road report', () => {
  it('measures every body realm', () => {
    const rows: Row[] = [];
    for (const def of BODY_REALMS.filter((d) => d.open)) {
      const temper = temperRealm(def, 'jian');
      const temperFist = temperRealm(def, 'quan');

      // What the stages spend: every session's materials, and three baths.
      const need = new Map<string, number>();
      for (const m of def.materials ?? []) need.set(m.itemId, (need.get(m.itemId) ?? 0) + m.qty * temper.sessions);
      if (def.bath) need.set(def.bath, BODY_STAGES);
      const supplies: Row['supplies'] = [];
      const unknown: string[] = [];
      let supplyHours = 0;
      for (const [item, qty] of need) {
        const src = sourceOf(item, def.qiRealm);
        if (!src) unknown.push(ITEMS[item]?.name ?? item);
        supplies.push({ item: ITEMS[item]?.name ?? item, qty, hours: src ? src.hours * qty : null, how: src?.how ?? 'no source measured' });
        supplyHours += src ? src.hours * qty : 0;
      }

      // The trial, at its qi realm with the stages done.
      const game = standAt(def, 'jian');
      const s = game.state;
      s.bodyRoad.stage = BODY_STAGES;
      if (def.bath) s.bodyRoad.bath = true;
      const bare = trialSetup(game, { stance: null, pill: null, pills: 0 })!;
      const suited = s.bodyRoad.realm >= 3 ? STANCES.find((x) => x.suits === def.trial!.kind)!.id : null;
      s.bodyMethod = BODY_METHODS[0].techniqueId;
      const pill = trialPillFor(def.qiRealm);
      addItem(s, pill, TRIAL_PILLS_MAX - itemCount(s, pill));
      const ready = trialSetup(game, { stance: suited, pill, pills: TRIAL_PILLS_MAX })!;
      const unprepared = forecastOf(bare);
      const prepared = forecastOf(ready);
      // Failures expected before a win, each an injury that heals in real time while you do something else.
      const fails = prepared > 0 ? 1 / prepared - 1 : Infinity;
      const healRate = def.realm - 1 >= 6 ? 1.5 : 1;
      const injuryHours = (fails * (def.injuryMin ?? 30)) / 60 / healRate;

      const holder = def.rare ? MONSTERS[def.rare.holder] : null;
      const king = holder ? { name: holder.name, realm: holder.realm, where: whereIs(holder.id), win: winChance(holder.id, def.qiRealm), winNext: winChance(holder.id, def.qiRealm + 1), half: firstHalf(holder.id, def.qiRealm) } : null;

      rows.push({ def, temper, temperFist, supplies, supplyHours, unknown, unprepared, prepared, injuryHours, stones: trialStones(def.realm) * (fails + 1), king, qiHours: paceHours(def.qiRealm) });
    }

    // The early qi realms have no design pace: measure them with the prepared bot, three seeds.
    const early: Record<number, number | null> = {};
    const runs = [1, 2, 3].map((seed) => simulateProgression({ seed, hours: 60, policy: 'prepared', root: HUMAN, untilRealm: 5 }));
    for (const realm of [1, 2, 3, 4]) {
      early[realm] = median(runs.map((r) => (r.realmHours[realm + 1] != null && r.realmHours[realm] != null ? r.realmHours[realm + 1]! - r.realmHours[realm]! : null)).filter((h): h is number => h != null));
    }

    const md: string[] = [
      '# Body Road Report',
      '',
      '> **Generated file.** Produced by `npm run bodyroad`. Do not edit by hand.',
      '',
      `Generated ${new Date().toISOString().slice(0, 10)}. Measures only; changes nothing in the game.`,
      '',
      'Each body realm is measured at the qi realm it asks for, by a cultivator geared for that realm (the sword path, and the fist path whose level speeds tempering), with no Tempering Pool and no food: sessions drain vitality and the body rests by itself. Supplies are timed at base speed (the action\'s interval, no tools, levels or Daos), and drops by real kills against the best beast of your realm. The qi realm\'s hours are the design pace for a Human Root (data/realms.ts), or for the first four realms the prepared bot\'s median over three seeds.',
      '',
      '## The whole road',
      '',
      '| Body realm | Qi realm | Tempering (sword) | Tempering (fist) | Supplies | Injuries waited | Road total | Qi realm hours | Share |',
      '|---|---|---|---|---|---|---|---|---|',
    ];
    const shares: { name: string; share: number }[] = [];
    for (const r of rows) {
      const qi = r.qiHours ?? early[r.def.qiRealm] ?? null;
      const total = r.temper.hours + r.supplyHours + (Number.isFinite(r.injuryHours) ? r.injuryHours : 0);
      md.push(`| ${r.def.name} | ${realmTitle(r.def.qiRealm)} | ${fmtH(r.temper.hours)} | ${fmtH(r.temperFist.hours)} | ${fmtH(r.supplyHours)}${r.unknown.length ? '*' : ''} | ${fmtH(r.injuryHours)} | ${fmtH(total)} | ${fmtH(qi)} | ${qi ? pct(total / qi) : '—'} |`);
      // The owner's target (2026-11-20): from Blood Refining on, a body realm takes 6 to 8% of its qi realm's time, as the soul does.
      if (r.def.realm >= LATE_FROM && qi) shares.push({ name: r.def.name, share: total / qi });
    }
    md.push('', `\\* not counted: a bath whose inputs include something this measure found no gathering, recipe or beast for at that realm (${[...missing].join(', ') || 'none'}).`, '');

    md.push('## The trials', '', 'The forecast is the share of runs the automatic strategy survives. Unprepared: the bath, no stance, no body method, no pills. Prepared: the stance that suits the trial (from Sinew Tempering), a body method and two of the best healing pill of the realm. Attempts and stones are what the prepared forecast implies.', '', '| Body realm | Kind | Unprepared | Prepared | Attempts | Stones spent | Injury each |', '|---|---|---|---|---|---|---|');
    for (const r of rows) {
      const attempts = r.prepared > 0 ? 1 / r.prepared : Infinity;
      md.push(`| ${r.def.name} | ${r.def.trial!.kind} | ${pct(r.unprepared)} | ${pct(r.prepared)} | ${attempts.toFixed(1)} | ${Math.round(r.stones).toLocaleString('en')} | ${r.def.injuryMin} min |`);
    }

    md.push('', '## The kings', '', 'A cultivator at the start of the qi realm, geared for it, meets the king that holds the rare material alone, in 40 quick duels (the rules the other quick fights use; a dungeon\'s other floors are not counted). One realm later shows what waiting a realm buys.', '', '| Body realm | King | Where | King\'s realm | Wins at the qi realm | Wins a realm later | Realms later to win half |', '|---|---|---|---|---|---|---|');
    for (const r of rows) {
      if (!r.king) continue;
      md.push(`| ${r.def.name} | ${r.king.name} | ${r.king.where} | ${realmTitle(r.king.realm)} | ${pct(r.king.win)} | ${pct(r.king.winNext)} | ${r.king.half == null ? 'more than 6' : r.king.half} |`);
    }

    md.push('', '## Supplies by realm', '');
    for (const r of rows) {
      md.push(`**${r.def.name}** (${r.temper.sessions} sessions)`, '', '| Item | Needed | Hours | From |', '|---|---|---|---|');
      for (const x of r.supplies) md.push(`| ${x.item} | ${x.qty.toLocaleString('en')} | ${fmtH(x.hours)} | ${x.how} |`);
      md.push('');
    }

    writeFileSync('docs/BODY_ROAD_REPORT.md', md.join('\n') + '\n');
    expect(rows.length).toBeGreaterThan(0);
    const outside = shares.filter((x) => x.share < 0.06 || x.share > 0.08).map((x) => `${x.name} ${pct(x.share)}`);
    expect(outside, 'late body realms outside 6-8% of their qi realm').toEqual([]);
  }, 600_000);
});
