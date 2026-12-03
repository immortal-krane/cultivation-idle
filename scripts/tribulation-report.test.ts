// Tribulation report: `npm run tribulations` writes docs/TRIBULATION_REPORT.md. Skipped during the
// normal test run, as the balance report is.
//
// Every tribulation, met by three preparations at three sizes of body, the idle way and in person;
// what each defence is worth at four points of the climb; and what failing costs. It measures with
// the resolver itself (stormSetup, simulateLightning, strikeStorm), never a copy of its arithmetic.
//
// TRIBULATION_LABEL=before keeps the numbers as docs/audit/tribulation-before.json, and a later
// plain run prints them beside its own, so a change to the storm is read as before and after.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REALMS, stageRequirement } from '../src/data/realms';
import { gearUp, newSimGame, prepareTribulation } from '../src/engine/balance/sim';
import { Game } from '../src/engine/game';
import { importString } from '../src/engine/save';
import { playerStats } from '../src/engine/stats';
import { meditationRate } from '../src/engine/systems/cultivation';
import { addItem } from '../src/engine/systems/inventory';
import { ARRAY_DISC, beginStorm, estimateTribulation, simulateLightning, STORM_WEIGHT, stormSetup, strikeStorm, WRATH_MAX, WRATH_MIN, type StormSetup, MAX_LASTING_RESIST, STORM_SETBACK, stormSetback,
} from '../src/engine/systems/tribulation';

const RUN = import.meta.env.MODE === 'tribulation';
const LABEL = process.env.TRIBULATION_LABEL ?? 'now';
const RUNS = Number(process.env.TRIBULATION_RUNS ?? 400);

type Prep = 'under' | 'ordinary' | 'heavy';
type Body = 'gear' | 'developed' | 'deep';
const PREPS: Prep[] = ['under', 'ordinary', 'heavy'];
const BODIES: Body[] = ['gear', 'developed', 'deep'];
/** Health over what realm gear alone gives, for each body. The developer's maxed save stands at 30 to 45 times. */
const BODY_HP: Record<Body, number> = { gear: 1, developed: 4, deep: 25 };

/**
 * A cultivator at the peak before `target`, prepared and built as asked.
 *
 * - under: realm gear and its healing pills on auto-heal. Nothing against lightning.
 * - ordinary: and a warding talisman for every bolt, and a Thunder-Warding Pill. What the breakthrough
 *   panel teaches at the first storm.
 * - heavy: and every ward the realm can make (the Heaven-Sheltering Talisman, the Tribulation Lotus
 *   Pill) and the heart demon's supplies.
 *
 * - gear: the body realm gear gives.
 * - developed: four times that health, and the lasting resistance of a player who has built for
 *   storms: Lightning Remembered at full rank (a past life), the Tribulation Warding Array set in the
 *   abode, and the Dao of Heavenly Tribulation at level 3.
 * - deep: twenty-five times the health, the same and the Dao at level 9, luck 100. Near the
 *   developer's maxed save.
 */
function build(target: number, prep: Prep, body: Body, seed = 11, companion = false): Game {
  const game = newSimGame(seed);
  const s = game.state;
  s.player.realm = target - 1;
  s.player.stage = REALMS[target - 1].stageNames.length - 1;
  s.player.cultivation = stageRequirement(target - 1, s.player.stage);
  gearUp(game, target - 1);
  if (body !== 'gear') {
    // Health from the body's own growth, not a buff: a buff's resistance is a ward (tribulation.ts).
    s.legacy.perks.tribulationMemory = 4;
    s.formations.slots[0] = ARRAY_DISC;
    s.daos.tribulation.level = body === 'deep' ? 9 : 3;
    if (body === 'deep') s.player.luck = 100;
    s.buffs.push({ id: 'auditBody', name: 'A built body', kind: 'state', modifiers: [{ key: 'maxHpMorePct', value: (BODY_HP[body] - 1) * 100 }], remainingSec: 1e12 });
  }
  if (prep === 'under') {
    game.invalidate();
  } else {
    prepareTribulation(game, target, prep === 'heavy');
    if (companion) {
      s.companions.partner = 'yunQingxuan';
      s.companions.met.push('yunQingxuan');
      s.companions.bond = 16 * 300;
    }
  }
  game.invalidate();
  s.player.hp = playerStats(s, game.mods()).maxHp;
  return game;
}

interface Cell { lightning: number; overall: number; hpLeft: number; talismans: number; heals: number; resist: number; wards: number }

function measure(game: Game, target: number): Cell {
  const st = stormSetup(game, target);
  const rng = { seed: 0xabc ^ target };
  let ok = 0;
  let left = 0;
  let talismans = 0;
  let heals = 0;
  for (let i = 0; i < RUNS; i++) {
    const sim = simulateLightning(rng, st);
    talismans += sim.talismansUsed;
    heals += sim.healsUsed;
    if (!sim.survived) continue;
    ok++;
    left += sim.bolts[sim.bolts.length - 1].hpAfter / st.maxHp;
  }
  const est = estimateTribulation(game, target, RUNS);
  const wards = game.state.buffs.filter((b) => b.modifiers.some((m) => m.key === 'tribulationResistPct' || m.key === 'heartDemonResist')).length;
  return { lightning: ok / RUNS, overall: est.lightning > 0 ? (ok / RUNS) * (est.overall / est.lightning) : 0, hpLeft: ok ? left / ok : 0, talismans: talismans / RUNS, heals: heals / RUNS, resist: st.resist, wards };
}

/** The same storm met in person: every bolt stepped out from under, or half of them, the array planted or not. */
function inPerson(target: number, prep: Prep, body: Body, dodge: number, array: boolean, runs = 120): number {
  let ok = 0;
  for (let i = 0; i < runs; i++) {
    const game = build(target, prep, body, 100 + i);
    const s = game.state;
    if (array) addItem(s, ARRAY_DISC, 1);
    beginStorm(game, target, 1);
    if (array) s.storm!.array = { x: 0, z: 0 };
    for (let guard = 0; guard < 500; guard++) {
      // Stepping out of a mark carries you out of the array about one time in three.
      const graze = (guard * 7919 + i * 31) % 100 < dodge * 100;
      const inside = !graze || (guard + i) % 3 !== 0;
      const strike = strikeStorm(game, graze, inside ? { x: 0, z: 0 } : { x: 50, z: 50 });
      if (!strike) break;
      if (strike.report) {
        if (strike.report.survivedLightning) ok++;
        break;
      }
    }
  }
  return ok / runs;
}

/**
 * What a lost storm costs in time, part by part, meditating at realm gear's pace: the cultivation
 * taken (by the old rule, half of it; by the rule now, half up to its ceiling of hours), and the two
 * hours of Grievous Injury (cultivation 60% slower), which cost 1.2 hours of meditation on top.
 */
function failureCost(game: Game, target: number): { oldHours: number; newHours: number; injuryHours: number; oldShare: number; newShare: number; bolts: number } {
  const s = game.state;
  const held = stageRequirement(target - 1, s.player.stage);
  game.meditate();
  const perSec = meditationRate(s, game.mods()).perSec;
  const oldLost = held * STORM_SETBACK;
  const newLost = stormSetback(held, STORM_SETBACK, perSec, target);
  const injuryHours = 2 * 0.6;
  return { oldHours: oldLost / perSec / 3600 + injuryHours, newHours: newLost / perSec / 3600 + injuryHours, injuryHours, oldShare: oldLost / held, newShare: newLost / held, bolts: REALMS[target].tribulation?.bolts ?? 0 };
}

const pc = (n: number) => `${Math.round(n * 100)}%`;
const hrs = (h: number) => (h < 1 ? `${Math.round(h * 60)} min` : h < 48 ? `${h.toFixed(1)} h` : `${(h / 24).toFixed(1)} days`);

const BANDS: { name: string; from: number; to: number; target: string }[] = [
  { name: 'The first two', from: 3, to: 4, target: 'gear with no healing 40%, ordinary 95%+' },
  { name: 'Spirit Severing', from: 5, to: 5, target: 'under 0%, ordinary 95%' },
  { name: 'Middle', from: 6, to: 8, target: 'under 0%, heavy about 90%' },
  { name: 'The immortal ranks', from: 9, to: 17, target: 'under 0%, heavy 85 to 90%' },
  { name: 'Past Dao Ancestor', from: 18, to: 41, target: 'under 0%, heavy 80 to 85%' },
];

describe.skipIf(!RUN)('tribulation report', () => {
  it('writes docs/TRIBULATION_REPORT.md', () => {
    const targets = REALMS.filter((r) => r.tribulation && !r.locked).map((r) => r.index);
    const table: Record<number, Record<string, Cell>> = {};
    for (const t of targets) {
      table[t] = {};
      for (const prep of PREPS) for (const body of BODIES) table[t][`${prep}/${body}`] = measure(build(t, prep, body), t);
    }

    // In person and by hand, at four points of the climb.
    const POINTS = [4, 8, 14, 20];
    const person: Record<number, Record<string, number>> = {};
    for (const t of POINTS) {
      person[t] = {};
      for (const prep of ['under', 'ordinary'] as Prep[]) {
        person[t][`${prep}: sat through`] = table[t][`${prep}/gear`].lightning;
        person[t][`${prep}: half the bolts dodged`] = inPerson(t, prep, 'gear', 0.5, false);
        person[t][`${prep}: every bolt dodged`] = inPerson(t, prep, 'gear', 1, false);
        person[t][`${prep}: every bolt dodged, in the array`] = inPerson(t, prep, 'gear', 1, true);
      }
    }

    // What each defence is worth: taken away from the heavy, developed preparation one at a time,
    // and added alone to the bare one.
    const knock: [string, (st: StormSetup) => StormSetup][] = [
      ['Everything (the heavy, developed preparation)', (st) => st],
      ['No resistance at all', (st) => ({ ...st, resist: 0 })],
      ['No wards burned (lasting resistance only)', (st) => st],
      ['No armour (defence)', (st) => ({ ...st, mitigation: 0 })],
      ['No warding talismans', (st) => ({ ...st, talismans: 0 })],
      ['No healing pills', (st) => ({ ...st, heals: 0 })],
      ['With a Dao companion at bond level 5 as well', (st) => st],
      ['Luck 0 in place of 50', (st) => ({ ...st, luck: 0 })],
      ['Luck 100 in place of 50', (st) => ({ ...st, luck: 100 })],
      ['The body of realm gear (a quarter of the health)', (st) => st],
      ['With the Sword Hermit’s favour as well', (st) => ({ ...st, hermitCut: 0.4 })],
      ['With the body path’s 15% as well', (st) => ({ ...st, bodyAbsorb: 0.15 })],
    ];
    const odds = (st: StormSetup) => {
      const rng = { seed: 7 };
      let ok = 0;
      for (let i = 0; i < RUNS; i++) if (simulateLightning(rng, st).survived) ok++;
      return ok / RUNS;
    };
    const ablation: Record<number, Record<string, number>> = {};
    for (const t of POINTS) {
      ablation[t] = {};
      const full = stormSetup(build(t, 'heavy', 'developed'), t);
      for (const [name, f] of knock) {
        if (name.startsWith('No wards')) {
          const g = build(t, 'heavy', 'developed');
          g.state.buffs = g.state.buffs.filter((b) => !b.modifiers.some((m) => m.key === 'tribulationResistPct'));
          g.invalidate();
          ablation[t][name] = odds(stormSetup(g, t));
        } else if (name.startsWith('With a Dao companion')) {
          ablation[t][name] = odds(stormSetup(build(t, 'heavy', 'developed', 11, true), t));
        } else if (name.startsWith('The body of realm gear')) {
          const g = build(t, 'heavy', 'developed');
          g.state.buffs = g.state.buffs.filter((b) => b.id !== 'auditBody');
          g.invalidate();
          g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
          ablation[t][name] = odds(stormSetup(g, t));
        } else ablation[t][name] = odds(f(full));
      }
    }

    // The heart demon alone, for one who has lived through the lightning: by what was brought for it.
    const demon: Record<number, Record<string, number>> = {};
    const HEART = ['heartCalming', 'heartMirror'];
    for (const t of POINTS) {
      demon[t] = {};
      for (const [name, keep] of [['Nothing brought for it', 0], ['A Heart-Calming Pill', 1], ['The pill and a Heart-Mirror Talisman', 2]] as const) {
        const g = build(t, 'heavy', 'deep');
        const heart = g.state.buffs.filter((b) => b.modifiers.some((m) => m.key === 'heartDemonResist'));
        const drop = new Set(heart.slice(keep).map((b) => b.id));
        g.state.buffs = g.state.buffs.filter((b) => !drop.has(b.id));
        g.invalidate();
        const est = estimateTribulation(g, t, RUNS);
        demon[t][name] = est.lightning > 0 ? est.overall / est.lightning : 0;
      }
      void HEART;
    }

    // TRIBULATION_SOLVE=1: the storm weights that would put each band's anchor preparation on its
    // target, read off how strong a storm that preparation lives through. Written beside the report.
    if (process.env.TRIBULATION_SOLVE) {
      const capacity = (st: StormSetup) => {
        const rng = { seed: 1 };
        let lo = 0;
        let hi = 40;
        for (let i = 0; i < 40; i++) {
          const mid = (lo + hi) / 2;
          if (simulateLightning(rng, st, mid).survived) lo = mid;
          else hi = mid;
        }
        return lo;
      };
      const lines: string[] = [];
      for (const t of targets) {
        // The first two: realm gear alone, with no healing, scrapes through four times in ten (the
        // owner's answer of 2026-11, held in src/engine/tribulation.test.ts).
        const [prep, p]: [Prep, number] = t <= 4 ? ['under', 0.4] : t === 5 ? ['ordinary', 0.95] : t <= 8 ? ['heavy', 0.9] : t <= 17 ? ['heavy', 0.85] : ['heavy', 0.8];
        const anchor = build(t, prep, 'gear');
        if (t <= 4) anchor.state.autoHeal = { itemId: null, thresholdPct: 50, heldDay: -1 };
        const cap = capacity(stormSetup(anchor, t));
        const want = WRATH_MIN + (WRATH_MAX - WRATH_MIN) * p;
        const now = STORM_WEIGHT[t] ?? 1;
        const next = (now * cap) / want;
        lines.push(`${t}: ${next >= 10 ? next.toFixed(0) : next >= 3 ? next.toFixed(1) : next.toFixed(2)},`);
      }
      writeFileSync('docs/audit/storm-weights-solved.txt', lines.join(' '));
    }

    // What failing costs, at the body of realm gear.
    const cost: Record<number, ReturnType<typeof failureCost>> = {};
    for (const t of targets) cost[t] = failureCost(build(t, 'under', 'gear'), t);

    // The developer's maxed save, as it stands and with nothing brought.
    let maxed: Record<string, string> | null = null;
    const maxedRange: string[][] = [];
    if (existsSync('dev-save/ascendant-dao-dev.txt')) {
      const dev = new Game(importString(readFileSync('dev-save/ascendant-dao-dev.txt', 'utf8')), 'dev');
      const s = dev.state;
      // Stood at the peak before the last open storm it has not passed, or the last one.
      const t = Math.min(s.player.realm + 1, targets[targets.length - 1]);
      if (s.player.realm >= t) s.player.realm = t - 1;
      dev.invalidate();
      s.player.hp = playerStats(s, dev.mods()).maxHp;
      const st = stormSetup(dev, t);
      const none = { ...st, talismans: 0, heals: 0 };
      // And with what a storm now asks of anyone: a talisman a bolt, and wards burned to their ceiling.
      prepareTribulation(dev, t, true);
      const warded = stormSetup(dev, t);
      // Between nothing and everything: wards a step at a time, against talismans for none, half or all the bolts.
      const lasting = Math.min(st.resist, MAX_LASTING_RESIST);
      for (const cover of [0, 0.5, 1]) {
        maxedRange.push([`Talismans for ${cover === 0 ? 'no bolt' : cover === 1 ? 'every bolt' : 'half the bolts'}`, ...[0, 0.15, 0.3, 0.35, 0.4, 0.45].map((w) => pc(odds({ ...warded, resist: lasting + w, talismans: Math.round(warded.bolts * cover) })))]);
      }
      maxed = {
        realm: REALMS[t].name,
        health: `${(st.maxHp / REALMS[t - 1].stats.hp).toFixed(0)} times the realm's own`,
        lastingResistance: `${Math.round(dev.mods().tribulationResistPct)}% held, ${pc(st.resist)} counted`,
        asItStands: pc(odds(st)),
        nothingBrought: pc(odds(none)),
        warded: pc(odds(warded)),
      };
    }

    mkdirSync('docs/audit', { recursive: true });
    const data = { label: LABEL, runs: RUNS, table, person, ablation, demon, cost, maxed };
    if (LABEL !== 'now') writeFileSync(`docs/audit/tribulation-${LABEL}.json`, JSON.stringify(data));
    const before: typeof data | null = existsSync('docs/audit/tribulation-before.json') && LABEL !== 'before' ? JSON.parse(readFileSync('docs/audit/tribulation-before.json', 'utf8')) : null;
    const was = (t: number, key: string) => (before?.table[t]?.[key] ? `${pc(before.table[t][key].lightning)} → ` : '');

    const md: string[] = [
      '# Tribulation Report',
      '',
      '> **Generated file.** Produced by `npm run tribulations`. Do not edit by hand.',
      '',
      `${RUNS} storms a cell, played by the resolver itself. ${before ? 'Each cell reads **before → after**: before is the game as it was on 2026-12-03 (docs/audit/tribulation-before.json).' : ''}`,
      '',
      'Three preparations:',
      '',
      '- **Under**: realm gear and its healing pills. Nothing against lightning.',
      '- **Ordinary**: and a warding talisman for every bolt and a Thunder-Warding Pill.',
      '- **Heavy**: and every ward the realm can make, and the heart demon’s supplies.',
      '',
      'Three bodies:',
      '',
      '- **Gear**: what realm gear gives (the balance bot).',
      '- **Developed**: four times that health, and lasting resistance from a past life, the abode’s array and the Dao of Heavenly Tribulation at level 3.',
      '- **Deep**: twenty-five times the health, that Dao at level 9, luck 100. Close to the developer’s maxed save.',
      '',
      '## Clearing the lightning, sat through (the idle way)',
      '',
      '| Tribulation | Bolts | Under, gear | Under, developed | Under, deep | Ordinary, gear | Ordinary, developed | Ordinary, deep | Heavy, gear | Heavy, developed | Heavy, deep |',
      '|---|---|---|---|---|---|---|---|---|---|---|',
    ];
    for (const t of targets) {
      const cells = PREPS.flatMap((p) => BODIES.map((b) => `${was(t, `${p}/${b}`)}${pc(table[t][`${p}/${b}`].lightning)}`));
      md.push(`| ${REALMS[t].name} | ${REALMS[t].tribulation!.bolts} | ${cells.join(' | ')} |`);
    }

    md.push('', '## By band, against the targets', '', '| Band | Target | Under, gear | Ordinary, developed | Heavy, gear | Heavy, developed | Under, deep |', '|---|---|---|---|---|---|---|');
    for (const band of BANDS) {
      const ts = targets.filter((t) => t >= band.from && t <= band.to);
      const avg = (key: string, from = table) => ts.reduce((n, t) => n + (from[t]?.[key]?.lightning ?? 0), 0) / Math.max(1, ts.length);
      const cell = (key: string) => `${before ? `${pc(avg(key, before.table))} → ` : ''}${pc(avg(key))}`;
      md.push(`| ${band.name} (${REALMS[band.from].name}${band.to > band.from ? ` to ${REALMS[band.to].name}` : ''}) | ${band.target} | ${cell('under/gear')} | ${cell('ordinary/developed')} | ${cell('heavy/gear')} | ${cell('heavy/developed')} | ${cell('under/deep')} |`);
    }

    md.push('', '## The whole tribulation: lightning, then the heart demon', '', 'Heavy preparation, by body. "Vitality left" is the share of health still standing after the last bolt, in the storms cleared.', '', '| Tribulation | Gear: cleared | vitality left | Developed: cleared | vitality left | Deep: cleared | vitality left | Talismans used | Heals used | Wards burned |', '|---|---|---|---|---|---|---|---|---|---|');
    for (const t of targets) {
      const c = (b: Body) => table[t][`heavy/${b}`];
      md.push(`| ${REALMS[t].name} | ${pc(c('gear').overall)} | ${pc(c('gear').hpLeft)} | ${pc(c('developed').overall)} | ${pc(c('developed').hpLeft)} | ${pc(c('deep').overall)} | ${pc(c('deep').hpLeft)} | ${c('gear').talismans.toFixed(0)} | ${c('gear').heals.toFixed(1)} | ${c('gear').wards} |`);
    }

    md.push('', '## In person, against sitting through it', '', 'The body of realm gear. Dodging is stepping out from under a bolt’s mark (a graze).', '', `| Preparation | ${POINTS.map((t) => REALMS[t].name).join(' | ')} |`, `|---|${POINTS.map(() => '---').join('|')}|`);
    for (const key of Object.keys(person[POINTS[0]])) md.push(`| ${key} | ${POINTS.map((t) => `${before?.person[t]?.[key] !== undefined ? `${pc(before.person[t][key])} → ` : ''}${pc(person[t][key])}`).join(' | ')} |`);

    md.push('', '## What each defence is worth', '', 'The heavy, developed preparation with one thing changed at a time.', '', `| Changed | ${POINTS.map((t) => REALMS[t].name).join(' | ')} |`, `|---|${POINTS.map(() => '---').join('|')}|`);
    for (const [name] of knock) md.push(`| ${name} | ${POINTS.map((t) => `${before?.ablation[t]?.[name] !== undefined ? `${pc(before.ablation[t][name])} → ` : ''}${pc(ablation[t][name])}`).join(' | ')} |`);

    md.push('', '## The heart demon alone', '', 'The share of storms lived through that the heart demon then lets pass, at the Dao Heart the balance bot has.', '', `| Brought | ${POINTS.map((t) => REALMS[t].name).join(' | ')} |`, `|---|${POINTS.map(() => '---').join('|')}|`);
    for (const key of Object.keys(demon[POINTS[0]])) md.push(`| ${key} | ${POINTS.map((t) => `${before?.demon?.[t]?.[key] !== undefined ? `${pc(before.demon[t][key])} → ` : ''}${pc(demon[t][key])}`).join(' | ')} |`);

    md.push(
      '',
      '## What failing costs',
      '',
      'Worked out from the engine’s rates at realm gear’s pace (a first life; a stronger cultivator rebuilds faster, and the ceiling is counted in their own hours). A storm that strikes you down costs four things:',
      '',
      '- **Cultivation**: half of what you hold. This is the part that grew without limit: a stage is longer every realm and the share never shrank. It is now half, up to a ceiling of 8 hours of your own meditation plus half an hour a realm.',
      '- **The injury**: Grievous Injury slows cultivation by 60% for two hours: 1.2 hours of meditation, the same at every realm.',
      '- **Supplies**: whatever the storm used up. A full ordinary preparation is a talisman a bolt and a warding pill; they are gone whether you pass or fail.',
      '- **Standing to try again**: nothing more than the bar being full again, so it is the cultivation above. Health is back within minutes; Dao Heart falls by five.',
      '',
      '| Tribulation | Bolts (talismans used) | Cultivation taken, before → now | Time to stand at the gate again, before → now |',
      '|---|---|---|---|',
    );
    for (const t of targets) md.push(`| ${REALMS[t].name} | ${cost[t].bolts} | ${pc(cost[t].oldShare)} → ${pc(cost[t].newShare)} | ${hrs(cost[t].oldHours)} → ${hrs(cost[t].newHours)} |`);
    md.push('', 'A heart demon that wins takes three tenths, under the same ceiling, and leaves the Heart Demon until a Heart-Calming Pill clears it.');

    // How much skill is worth: the share of bolts stepped out from under, a step at a time.
    const DODGES = [0, 0.25, 0.5, 0.75, 0.9, 1];
    md.push('', '## How far skill carries: bolts dodged, a step at a time', '', 'Realm gear, met in person, 120 storms each on fixed seeds. "Nothing brought" has healing pills only; "ordinary" adds a talisman a bolt and a warding pill.', '', `| Tribulation | Brought | ${DODGES.map((d) => `${Math.round(d * 100)}% dodged`).join(' | ')} |`, `|---|---|${DODGES.map(() => '---').join('|')}|`);
    for (const t of [5, 8, 14, 20]) for (const prep of ['under', 'ordinary'] as Prep[]) md.push(`| ${REALMS[t].name} | ${prep === 'under' ? 'nothing' : 'ordinary'} | ${DODGES.map((d) => pc(inPerson(t, prep, 'gear', d, false))).join(' | ')} |`);

    if (maxedRange.length) {
      md.push('', '## How far wards carry: the maxed save, a step at a time', '', 'The same save and storm as below, its own 30% of lasting resistance kept, with wards added in steps (a Thunder-Warding Pill is 15%; the ceiling is 45%). Without talismans nothing passes below 30%, then the odds climb steadily to the ceiling: a slope, not a step.', '', '| | No wards | 15% | 30% | 35% | 40% | 45% (the ceiling) |', '|---|---|---|---|---|---|---|');
      for (const row of maxedRange) md.push(`| ${row.join(' | ')} |`);
    }

    if (maxed) {
      md.push('', '## The developer’s maxed save', '', `At ${maxed.realm}: health ${maxed.health}; lasting resistance ${maxed.lastingResistance}.`, '', `- As it stands: ${before?.maxed ? `${before.maxed.asItStands} → ` : ''}${maxed.asItStands}`, `- With no talismans and no healing: ${before?.maxed ? `${before.maxed.nothingBrought} → ` : ''}${maxed.nothingBrought}`, `- With a talisman for every bolt and its wards burned: ${before?.maxed?.warded ? `${before.maxed.warded} → ` : ''}${maxed.warded}`);
    }
    md.push('');
    writeFileSync(LABEL === 'before' ? 'docs/audit/TRIBULATION_BEFORE.md' : 'docs/TRIBULATION_REPORT.md', md.join('\n'));
    expect(targets.length).toBeGreaterThan(30);
  }, 1_800_000);
});
