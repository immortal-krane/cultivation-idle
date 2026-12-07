// The progression rework's measurements (docs/PROGRESSION_REWORK.md). One upgrade at a time is
// switched on and off on the same save, everything else left as the save has it, and the gain is the
// rate with it over the rate without it. Saves:
//   control  the balance bot's own climb (npm run idlepacing with IDLE_CHECKPOINTS=1), 30 seeds,
//            the median kept: an ordinary played build at each realm it reached (Qi Refining to
//            Golden Immortal). Copy scripts/.checkpoints from a checkout that has them.
//   max      the dev save (npm run dev-save): everything the game has, at the top. An EDITED save,
//            an upper bound, never a typical player.
//   life2    a veteran's next life: seed 1's Golden Immortal life ended, its imprints spent as the
//            idle audit spends them, the new life at its first day.
// Run `PROG_PHASE=before npm run progression` on the old code, then `npm run progression` on the new:
// the second run writes docs/PROGRESSION_REWORK_REPORT.md with both side by side. Simulated, not
// played by a person.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { REALMS } from '../src/data/realms';
import { MAJOR_ACUPOINTS } from '../src/data/cycles';
import { COMPANIONS } from '../src/data/companions';
import { EPOCHS } from '../src/data/universe';
import { TREE_STAGES } from '../src/data/garden';
import { MANUALS } from '../src/data/manuals';
import { SIM_ROOT } from '../src/engine/balance/sim';
import { endLife, perkBuyCheck } from '../src/engine/systems/legacy';
import { Game } from '../src/engine/game';
import { deserialize, importString } from '../src/engine/save';
import { computeTotals } from '../src/engine/modifiers';
import { cultivationRate } from '../src/engine/systems/cultivation';
import { playerStats } from '../src/engine/stats';
import { soulRate } from '../src/engine/systems/soul';
import { effectiveLuck } from '../src/engine/systems/luck';
import { ownTownTaxPerDay } from '../src/engine/systems/arcs';
import { bondForLevel } from '../src/engine/systems/companions';
import type { GameState } from '../src/engine/state';
import type { Element } from '../src/data/types';

const RUN = import.meta.env.MODE === 'progression';
const PHASE = process.env.PROG_PHASE === 'before' ? 'before' : 'after';
const SEEDS = Number(process.env.PROG_SEEDS ?? 30);
const CONTROL_REALMS = [1, 2, 3, 5, 8, 11, 12];

type Metric = 'cult' | 'atk' | 'hp' | 'soul' | 'insight' | 'luck' | 'tax';
const measure = (s: GameState, m: Metric): number => {
  const mods = computeTotals(s);
  switch (m) {
    case 'cult': return cultivationRate(s, mods).total;
    case 'atk': return playerStats(s, mods).attack;
    case 'hp': return playerStats(s, mods).maxHp;
    case 'soul': return soulRate(s, mods);
    case 'insight': return 1 + mods.insightPct / 100;
    case 'luck': return effectiveLuck(s, mods);
    case 'tax': return ownTownTaxPerDay(s);
  }
};

// ── Switching one thing ──

const wanderers = COMPANIONS.filter((c) => c.kind === 'wanderer');
// Friends whose gifts are rates (vitality, attack, insight), so the rate columns can show them.
const rateFriends = ['muChengfeng', 'baiLuoxue', 'qiaoWanqing'].map((id) => COMPANIONS.find((c) => c.id === id)!).filter(Boolean);
function partner(s: GameState, level: number): void {
  const id = wanderers[0].id;
  if (!s.companions.met.includes(id)) s.companions.met.push(id);
  s.companions.partner = id;
  s.companions.affinity[id] = 100;
  s.companions.bond = bondForLevel(level);
  s.companions.dualCultivation = true;
  s.companions.outing = null as never;
  s.action = { type: 'meditate' };
}
function noPartner(s: GameState): void {
  s.companions.partner = null;
  s.companions.dualCultivation = false;
}
function friends(s: GameState, n: number, aff = 100): void {
  for (const c of rateFriends.slice(0, n)) {
    if (!s.companions.met.includes(c.id)) s.companions.met.push(c.id);
    s.companions.affinity[c.id] = aff;
  }
  s.companions.bonusPick = [];
}
function noFriends(s: GameState): void {
  for (const c of wanderers.slice(1)) if (s.companions.partner !== c.id) s.companions.affinity[c.id] = 0;
}
function gates(s: GameState, upTo: string | null): void {
  const i = upTo ? MAJOR_ACUPOINTS.findIndex((g) => g.id === upTo) : -1;
  s.gates.opened = MAJOR_ACUPOINTS.slice(0, i + 1).map((g) => g.id);
}
function clan(s: GameState, towns: number): void {
  s.clan.founded = towns >= 0;
  s.clan.name = 'Test Clan';
  s.clan.children = [];
  s.clan.caravansHome = 0;
  s.clan.towns = Array.from({ length: Math.max(0, towns) }, (_, i) => ({ id: `t${i}`, takenDay: 0 }));
}
function town(s: GameState, level: number): void {
  s.arcs.town = level > 0 ? { level, taxDay: 0 } : null;
}
function epochs(s: GameState, n: number): void {
  const shapes = EPOCHS.slice(0, n).map((e) => (e.shapes.find((x) => x.modifiers.some((m) => m.key === 'cultivationPct')) ?? e.shapes[0]).id);
  s.legacy.universe = { ...s.legacy.universe, epoch: n, shapes };
}
function title(s: GameState, id: string | null): void {
  if (id) s.legacy.achievements[id] = s.legacy.achievements[id] ?? (1 as never);
  s.player.title = id;
}
function manual(s: GameState, id: string): void {
  s.player.manual = id;
}
function roots(s: GameState, n: number): void {
  const els: Element[] = ['wood', 'fire', 'earth', 'metal', 'water'];
  s.player.root = { ...s.player.root, elements: els.slice(0, n).map((element) => ({ element, purity: 80 })) } as never;
}
function room(s: GameState, id: string, level: number): void {
  (s.abode.rooms as Record<string, number>)[id] = level;
}
function tree(s: GameState, stage: number | null): void {
  // A tree is planted in a Herb Garden, and its later stages need the garden there.
  if (stage !== null) room(s, 'herbGarden', Math.max(1, (s.abode.rooms as Record<string, number>).herbGarden ?? 0));
  s.legacy.spiritTree = stage === null ? undefined : { growth: TREE_STAGES[Math.min(stage, TREE_STAGES.length - 1)].growth };
}

interface Case {
  id: string;
  name: string;
  /** Lasting milestone, or a tier-local upgrade later realms are meant to outgrow. */
  kind: 'lasting' | 'tier-local';
  unlock: string;
  metrics: Metric[];
  on: (s: GameState) => void;
  off: (s: GameState) => void;
}

const lateManuals = ['tenThousandStreamsReturningScripture', 'primordialSeaGatheringArt', 'boundlessSkyCommunion'].filter((id) => MANUALS[id]);

const CASES: Case[] = [
  { id: 'shenque', name: 'Shenque Gate (early gate)', kind: 'tier-local', unlock: 'Qi Refining', metrics: ['cult'], on: (s) => { gates(s, 'shenque'); }, off: (s) => { gates(s, 'weilu'); } },
  { id: 'originGate', name: 'Gate of the Origin (final gate)', kind: 'lasting', unlock: 'Dao Ancestor', metrics: ['cult', 'atk', 'hp'], on: (s) => { gates(s, 'originGate'); }, off: (s) => { gates(s, 'daoHeartGate'); } },
  { id: 'partnerNew', name: 'A new Dao companion (bond 1)', kind: 'lasting', unlock: 'any', metrics: ['cult', 'atk', 'hp'], on: (s) => { noFriends(s); partner(s, 1); }, off: (s) => { noFriends(s); noPartner(s); } },
  { id: 'partnerDeveloped', name: 'A developed bond (bond 6)', kind: 'lasting', unlock: 'any', metrics: ['cult', 'atk', 'hp', 'insight'], on: (s) => { noFriends(s); partner(s, 6); }, off: (s) => { noFriends(s); noPartner(s); } },
  { id: 'vow', name: 'Eternal Vow, same person (bond 9 to 10)', kind: 'lasting', unlock: 'any', metrics: ['cult', 'hp'], on: (s) => { noFriends(s); partner(s, 10); }, off: (s) => { noFriends(s); partner(s, 9); } },
  { id: 'friend1', name: 'One close friend', kind: 'lasting', unlock: 'any', metrics: ['atk', 'hp', 'insight'], on: (s) => { noPartner(s); noFriends(s); friends(s, 1, 60); }, off: (s) => { noPartner(s); noFriends(s); } },
  { id: 'friendGrown', name: 'A close friend grown from affinity 60 to 100', kind: 'lasting', unlock: 'any', metrics: ['hp'], on: (s) => { noPartner(s); noFriends(s); friends(s, 1, 100); }, off: (s) => { noPartner(s); noFriends(s); friends(s, 1, 60); } },
  { id: 'loadout', name: 'Partner at bond 10 and three close friends', kind: 'lasting', unlock: 'any', metrics: ['cult', 'atk', 'hp', 'insight'], on: (s) => { noFriends(s); partner(s, 10); friends(s, 3); }, off: (s) => { noFriends(s); noPartner(s); } },
  { id: 'clanAge', name: 'Clan of the age (prestige 200 over 120)', kind: 'lasting', unlock: 'any', metrics: ['cult'], on: (s) => { clan(s, 8); }, off: (s) => { clan(s, 5); } },
  { id: 'kingdom', name: 'Kingdom (town level 16 over 15)', kind: 'lasting', unlock: 'Great Ascension', metrics: ['atk', 'tax'], on: (s) => { town(s, 16); }, off: (s) => { town(s, 15); } },
  { id: 'epochs', name: 'Nine epochs shaped for cultivation', kind: 'lasting', unlock: 'Immortal Emperor', metrics: ['cult'], on: (s) => { epochs(s, 9); }, off: (s) => { epochs(s, 0); } },
  { id: 'title', name: 'A gold title worn (Maker of a World)', kind: 'lasting', unlock: 'any', metrics: ['cult'], on: (s) => { title(s, 'universeWhole'); }, off: (s) => { title(s, null); } },
  { id: 'meditation', name: 'Meditation Chamber Lv 10', kind: 'lasting', unlock: 'any', metrics: ['soul'], on: (s) => { room(s, 'meditation', 10); }, off: (s) => { room(s, 'meditation', 0); } },
  { id: 'tree', name: 'Spirit Tree of Ages (stage 7 over 6)', kind: 'lasting', unlock: 'any', metrics: ['cult', 'insight'], on: (s) => { tree(s, 7); }, off: (s) => { tree(s, 6); } },
  { id: 'soulshade', name: 'Soulshade Canopy over the chamber (tree stage 9 over 7, chamber Lv 10)', kind: 'lasting', unlock: 'any', metrics: ['soul'], on: (s) => { room(s, 'meditation', 10); tree(s, 9); if (s.legacy.spiritTree) s.legacy.spiritTree.canopy = 'chamber'; }, off: (s) => { room(s, 'meditation', 10); tree(s, 7); } },
  { id: 'worldroot', name: 'Three stages past the Tree of Ages (stage 10 over 7)', kind: 'lasting', unlock: 'any', metrics: ['cult', 'soul'], on: (s) => { tree(s, 10); }, off: (s) => { tree(s, 7); } },
  { id: 'roots3', name: 'Three roots over one', kind: 'lasting', unlock: 'birth', metrics: ['cult', 'atk', 'hp'], on: (s) => { roots(s, 3); }, off: (s) => { roots(s, 1); } },
  { id: 'roots5', name: 'Five roots over one', kind: 'lasting', unlock: 'birth', metrics: ['cult', 'atk', 'hp'], on: (s) => { roots(s, 5); }, off: (s) => { roots(s, 1); } },
  ...lateManuals.slice(1).map((id, i): Case => ({ id: `manual_${id}`, name: `${MANUALS[id].name} over ${MANUALS[lateManuals[i]].name}`, kind: 'tier-local', unlock: REALMS[MANUALS[id].realm ?? 0]?.name ?? '?', metrics: ['cult'], on: (s) => { manual(s, id); }, off: (s) => { manual(s, lateManuals[i]); } })),
  { id: 'purity', name: "A late manual's +6 purity cap, filled", kind: 'lasting', unlock: 'True Immortal', metrics: ['cult'], on: (s) => { manual(s, 'tenThousandStreamsReturningScripture'); s.circulation.purity = 106; }, off: (s) => { manual(s, 'tenThousandStreamsReturningScripture'); s.circulation.purity = 100; } },
  { id: 'luckItem', name: '+5 luck worn (a gold luck title)', kind: 'lasting', unlock: 'any', metrics: ['luck'], on: (s) => { title(s, 'achievements60'); }, off: (s) => { title(s, null); } },
];

// ── The saves ──

/** A checkpoint is saved on arrival: the realm settled, as it stands for most of the time spent in it. */
function settled(s: GameState): GameState {
  s.buffs = s.buffs.filter((b) => b.id !== 'unsettledRealm');
  return s;
}
function fromFile(f: string): GameState | null {
  return existsSync(f) ? settled(deserialize(readFileSync(f, 'utf8'))) : null;
}
function life2(): GameState | null {
  const st = fromFile('scripts/.checkpoints/seed-1-realm-11.json');
  if (!st) return null;
  const game = new Game(st, 'progression');
  game.save = () => {};
  endLife(game, 'voluntary');
  const perks = ['soulBoundAbode', 'skillRetention', 'rememberedTechniques', 'rememberedManuals', 'cultivationMemory', 'daoMemory', 'craftMemory', 'innateLuck', 'rootPurity', 'longLife', 'heavensFavor', 'inheritedWealth', 'physiqueChance', 'rootRerolls'];
  for (let bought = true; bought; ) {
    const id = perks.find((p) => perkBuyCheck(game.state, p).ok);
    bought = !!id;
    if (id) game.buyPerk(id);
  }
  game.reincarnate();
  game.createCharacter({ name: 'Simulated Disciple', root: SIM_ROOT, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  return game.state;
}

function gain(state: GameState, c: Case, m: Metric): number | null {
  const a = structuredClone(state);
  const b = structuredClone(state);
  c.on(a);
  c.off(b);
  const on = measure(a, m);
  const off = measure(b, m);
  if (m === 'luck' || m === 'tax') return on - off;
  return off > 0 ? (on / off - 1) * 100 : null;
}

const median = (xs: number[]) => (xs.length ? [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] : null);

type Results = Record<string, Record<string, Partial<Record<Metric, number | null>>>>;

function run(): { results: Results; pools: Record<string, { cult: number; atk: number; hp: number }> } {
  const results: Results = {};
  const pools: Record<string, { cult: number; atk: number; hp: number }> = {};
  const saves: { key: string; states: GameState[] }[] = [];
  for (const r of CONTROL_REALMS) {
    const states = Array.from({ length: SEEDS }, (_, i) => fromFile(`scripts/.checkpoints/seed-${i + 1}-realm-${r}.json`)).filter((x): x is GameState => !!x);
    if (states.length) saves.push({ key: `control ${REALMS[r].name}`, states });
  }
  if (existsSync('dev-save/ascendant-dao-dev.txt')) saves.push({ key: 'max (edited)', states: [importString(readFileSync('dev-save/ascendant-dao-dev.txt', 'utf8').trim())] });
  const l2 = life2();
  if (l2) saves.push({ key: 'life2 first day', states: [l2] });
  for (const { key, states } of saves) {
    const piles = states.map((s) => computeTotals(s));
    pools[key] = { cult: median(piles.map((m) => m.cultivationPct))!, atk: median(piles.map((m) => m.attackPct))!, hp: median(piles.map((m) => m.maxHpPct))! };
    for (const c of CASES) {
      for (const m of c.metrics) {
        const g = states.map((s) => gain(s, c, m)).filter((x): x is number => x !== null);
        ((results[c.id] ??= {})[key] ??= {})[m] = median(g);
      }
    }
  }
  return { results, pools };
}

/**
 * The Dao Laws' hour (data/daoLaws.ts, LAW_HOUR): surplus insight gathered in an hour of play on the
 * bot's Dao Ancestor saves, every open Dao set to Unity and their own Dao full, as they stand.
 * Only after: before the rework there was no surplus to count.
 */
async function lawSurplusPerHour(): Promise<number[]> {
  const { ALL_DAO_ORDER, MAX_DAO_LEVEL, daoOpen } = await import('../src/data/daos');
  const out: number[] = [];
  for (let i = 1; i <= 6; i++) {
    const st = fromFile(`scripts/.checkpoints/seed-${i}-realm-12.json`);
    if (!st) continue;
    const g = new Game(st, 'progression');
    g.save = () => {};
    for (const id of ALL_DAO_ORDER) if (st.daos[id] && daoOpen(st.player.realm, id)) Object.assign(st.daos[id], { level: MAX_DAO_LEVEL, percent: 0 });
    st.uniqueDao.level = MAX_DAO_LEVEL;
    (st.legacy as { daoLaw?: unknown }).daoLaw = { surplus: 0, learned: [], worn: null, charges: {}, roads: [] };
    g.invalidate();
    g.simulate(3600, 1);
    out.push(Math.round((st.legacy as { daoLaw?: { surplus: number } }).daoLaw?.surplus ?? 0));
  }
  return out;
}

const fmt = (v: number | null | undefined, m: Metric) => (v == null ? 'n/a' : m === 'luck' ? `${v >= 0 ? '+' : ''}${Math.round(v)} luck` : m === 'tax' ? `${v >= 0 ? '+' : ''}${Math.round(v).toLocaleString()} stones/day` : `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`);

describe.skipIf(!RUN)('progression rework measurements', () => {
  it(`measures (${PHASE})`, { timeout: 1_800_000 }, async () => {
    const out: ReturnType<typeof run> & { lawSurplusPerHour?: number[] } = run();
    if (PHASE === 'after') out.lawSurplusPerHour = await lawSurplusPerHour();
    mkdirSync('docs/progression', { recursive: true });
    writeFileSync(`docs/progression/${PHASE}.json`, JSON.stringify(out, null, 1));
    if (PHASE === 'before' || !existsSync('docs/progression/before.json')) return;
    const before = JSON.parse(readFileSync('docs/progression/before.json', 'utf8')) as typeof out;
    const md: string[] = [
      '# Progression rework: measured before and after',
      '',
      '> **Generated file.** `npm run progression` (see scripts/progression-report.test.ts). Simulated on saves, not played by a person.',
      '',
      'Each row switches one upgrade on and off on the same save, everything else as the save has it. "Control" is the median of the balance bot\'s own 30 played climbs on arriving in that realm; "max (edited)" is the dev save with everything in the game, an upper bound and never a typical player; "life2" is a veteran\'s next life on its first day.',
      '',
      '## The pools the gains are measured against (cultivation, attack, vitality percentage, layers included)',
      '',
      '| Save | Cultivation before | after | Attack before | after | Vitality before | after |',
      '|---|---|---|---|---|---|---|',
      ...Object.keys(out.pools).map((k) => `| ${k} | ${Math.round(before.pools[k]?.cult ?? NaN)}% | ${Math.round(out.pools[k].cult)}% | ${Math.round(before.pools[k]?.atk ?? NaN)}% | ${Math.round(out.pools[k].atk)}% | ${Math.round(before.pools[k]?.hp ?? NaN)}% | ${Math.round(out.pools[k].hp)}% |`),
      '',
    ];
    for (const c of CASES) {
      md.push(`## ${c.name}`, '', `${c.kind === 'lasting' ? 'Lasting milestone' : 'Tier-local upgrade'}; opens at ${c.unlock}.`, '', '| Save | ' + c.metrics.map((m) => `${m} before | ${m} after`).join(' | ') + ' |', '|---|' + c.metrics.map(() => '---|---|').join('') );
      for (const k of Object.keys(out.results[c.id] ?? {})) {
        md.push(`| ${k} | ` + c.metrics.map((m) => `${fmt(before.results[c.id]?.[k]?.[m], m)} | ${fmt(out.results[c.id][k][m], m)}`).join(' | ') + ' |');
      }
      md.push('');
    }
    if (out.lawSurplusPerHour) md.push('## Dao Law prices', '', `Surplus insight in an hour, the bot's Dao Ancestor saves (seeds 1-6 that reached it) with every open Dao set to Unity: ${out.lawSurplusPerHour.join(', ')}. LAW_HOUR in data/daoLaws.ts is set from these.`, '');
    writeFileSync('docs/PROGRESSION_REWORK_REPORT.md', md.join('\n'));
  });
});
