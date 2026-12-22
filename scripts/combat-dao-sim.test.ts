// Combat Dao simulation: writes docs/COMBAT-DAO-SIM.md. Skipped during the normal test run.
//
//   npx vitest run scripts/combat-dao-sim.test.ts --mode daosim
//
// Knobs (environment): DAOSIM_SEEDS (default 30), DAOSIM_TECH_SEEDS (10),
// DAOSIM_ONLY=fire,water (some Daos only), DAOSIM_POINTS=6,11 (some realm points only),
// DAOSIM_SKIP_TECH=1 (Daos only), DAOSIM_SKIP_DAO=1 (moves only), DAOSIM_PATHS=shan,dao (some paths' moves only). A full run takes about 35 minutes.
//
// Players asked for "simulations of how much value each is getting to fine tune the numbers to some
// baseline" (allhailgingging, Harimi, 2026-12). This measures each combat Dao ability (with its Unity
// effect where the realm allows Unity) in the real combat engine, against beasts and a lord of the
// realm, beside the same cultivator with no Dao at all. Then each weapon-resource move (stance, stun,
// finisher) against a plain damage art of the same path and realm. It reads the game and changes
// nothing in it: every number below comes from src/, as it stands when this runs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MONSTERS, PATHS, REGIONS, TECHNIQUE_LIST, TECHNIQUE_SLOTS } from '../src/data/combat';
import { ABILITY_LEVEL, DAO_ABILITIES, DAO_ABILITY_BY_DAO } from '../src/data/daoAbilities';
import { DAO_LEVEL_NAMES, daoLevelRealmReq, DAOS, MAX_DAO_LEVEL, type DaoId } from '../src/data/daos';
import { DAO_UNITY } from '../src/data/daoUnity';
import { ITEM_LIST } from '../src/data/items';
import { REALMS } from '../src/data/realms';
import { roleOf, type TechniqueRole } from '../src/data/techniqueRole';
import type { MonsterDef, PathId, TechniqueDef } from '../src/data/types';
import { gearUp, newSimGame } from '../src/engine/balance/sim';
import type { Game } from '../src/engine/game';
import { playerStats } from '../src/engine/stats';
import { masteryUses, newCombatState, PATH_DAOS } from '../src/engine/systems/combat';
import * as inventory from '../src/engine/systems/inventory';
import { addItem, itemCount } from '../src/engine/systems/inventory';

/** Cooking's Unity, whichever way it stands: a share of your health on top of the meal's heal. */
const FEAST_SHARE = (inventory as Record<string, unknown>).FEAST_HEAL_SHARE as number | undefined;

const RUN = import.meta.env.MODE === 'daosim';
const seedsOf = (n: number) => Array.from({ length: n }, (_, i) => 101 + i);
const SEEDS = seedsOf(Number(process.env.DAOSIM_SEEDS ?? 30));
const TECH_SEEDS = seedsOf(Number(process.env.DAOSIM_TECH_SEEDS ?? 10));
const ONLY = process.env.DAOSIM_ONLY?.split(',').filter(Boolean) as DaoId[] | undefined;
const ONLY_PATHS = process.env.DAOSIM_PATHS?.split(',').filter(Boolean) as PathId[] | undefined;
const ONLY_POINTS = process.env.DAOSIM_POINTS?.split(',').filter(Boolean).map(Number);
/** Seconds of steady hunting per run: several kills, and time for the 30-second effects to turn. */
const HUNT_SEC = 180;
/** The longest a lord fight runs before it counts as not won. */
const LORD_CAP_SEC = 240;
const STEP = 0.1;

/** Realm points. Early: Elemental and Specialized at Dao Seed. Mid: their Unity. Late: Conceptual at Unity. End: everything at Unity. */
const POINTS = [
  { realm: 3, label: 'Early' },
  { realm: 6, label: 'Mid' },
  { realm: 11, label: 'Late' },
  { realm: 16, label: 'End' },
].filter((p) => !ONLY_POINTS || ONLY_POINTS.includes(p.realm));

/** The path each Dao is measured on: where its ability can do its work. The rest fight on the sword. */
const HOME: Partial<Record<DaoId, PathId>> = {
  ...Object.fromEntries((Object.entries(PATH_DAOS) as [PathId, DaoId[]][]).flatMap(([path, daos]) => daos.map((d) => [d, path]))),
  // Lifesteal is the saber path's (Blood-Drinking Stance); beasts and puppets fight beside the puppeteer.
  blood: 'dao',
  music: 'kuilei',
  shield: 'kuilei',
  // Fire's burn works on any path: the sword, like the other elements, so they compare with each other.
  fire: 'jian',
};
const homeOf = (id: DaoId): PathId => HOME[id] ?? 'jian';

/** The combat abilities, and Cooking: its Unity is a heal, asked about with them. */
const MEASURED: DaoId[] = [...DAO_ABILITIES.filter((a) => a.slot === 'combat').map((a) => a.dao), 'cooking'].filter((d) => !ONLY || ONLY.includes(d));

/** The highest level of this Dao the realm allows, or null below Dao Seed. */
function levelAt(id: DaoId, realm: number): number | null {
  let level = 0;
  for (let l = 1; l <= MAX_DAO_LEVEL; l++) if (daoLevelRealmReq(id, l) <= realm) level = l;
  return level >= ABILITY_LEVEL ? level : null;
}

interface Foes {
  /** The beast of the realm a player farms: its middle stage. */
  farm: MonsterDef;
  region: string;
  /** A lord of the realm (a dungeon boss): the hard fight, for win rate and time to kill. */
  lord: MonsterDef;
}

function foesAt(realm: number): Foes {
  const pool: { m: MonsterDef; region: string }[] = [];
  for (const r of REGIONS) for (const id of r.monsters) if (MONSTERS[id]?.realm === realm && !MONSTERS[id].boss) pool.push({ m: MONSTERS[id], region: r.id });
  if (!pool.length) throw new Error(`no beasts at realm ${realm}`);
  const byStage = [...pool].sort((a, b) => a.m.stage - b.m.stage || a.m.hp - b.m.hp || a.m.id.localeCompare(b.m.id));
  const farm = byStage[Math.floor(byStage.length / 2)];
  // The gentlest lord of the realm that is not a Terror (those are a later, optional hunt).
  const lords = Object.values(MONSTERS)
    .filter((m) => m.boss && m.realm === realm && !m.id.startsWith('terror_'))
    .sort((a, b) => a.hp * a.attack - b.hp * b.attack);
  if (!lords.length) throw new Error(`no lord at realm ${realm}`);
  return { farm: farm.m, region: farm.region, lord: lords[0] };
}

interface Setup {
  realm: number;
  path: PathId;
  dao?: { id: DaoId; level: number; slotted: boolean };
  /** A belt to fight with instead of gearUp's. An empty list fights with plain strikes alone. */
  belt?: string[];
  /** Fist: fight with no weapon in hand. */
  bare?: boolean;
  /** Eat this dish to heal, in place of the realm's healing pill. */
  food?: string;
}

function prepare(seed: number, set: Setup, stage: number, painted: string): Game {
  const game = newSimGame(seed);
  const s = game.state;
  s.player.realm = set.realm;
  s.player.stage = Math.min(stage, REALMS[set.realm].stageNames.length - 1);
  gearUp(game, set.realm, set.path);
  if (set.bare) s.equipment.weapon = null;
  if (set.belt) {
    s.player.learnedTechniques = [...new Set([...s.player.learnedTechniques, ...set.belt])];
    s.player.loadout = Array.from({ length: TECHNIQUE_SLOTS }, (_, i) => set.belt![i] ?? null);
  }
  if (set.food) {
    addItem(s, set.food, 40);
    s.autoHeal = { itemId: set.food, thresholdPct: 50, heldDay: -1 };
  }
  // No Dao at all, unless this run gives one.
  for (const d of Object.values(s.daos)) {
    d.level = 0;
    d.percent = 0;
  }
  s.legacy.daoBuild = { combat: [], utility: [] };
  if (set.dao) {
    const { id, level, slotted } = set.dao;
    s.daos[id].level = level;
    if (slotted) s.legacy.daoBuild[DAO_ABILITY_BY_DAO[id]!.slot] = [id];
    // What some abilities lean on, given as a player who chose them would have it.
    if (id === 'taiji') {
      s.daos.yin.level = Math.max(s.daos.yin.level, ABILITY_LEVEL);
      s.daos.yang.level = Math.max(s.daos.yang.level, ABILITY_LEVEL);
    }
    if (id === 'tribulation') s.daoPowers.stormBolts = stormBoltsAt(set.realm);
    if (id === 'painting') s.daoPowers.painted = painted;
  }
  game.invalidate();
  const stats = playerStats(s, game.mods());
  s.player.hp = stats.maxHp;
  s.player.qi = stats.maxQi;
  return game;
}

/** Bolts in the last storm, for Taken In and Thunder Within: the storms grow with the realm. */
function stormBoltsAt(realm: number): number {
  return Math.max(3, realm * 4);
}

interface Hunt {
  killsPerMin: number;
  /** Foe health taken per second of fighting (the waits between foes left out). */
  dps: number;
  /** Damage taken per second of fighting. */
  takenPerSec: number;
  heals: number;
  died: boolean;
  /** Casts of the first art on the belt, per minute. */
  casts: number;
}

function engage(game: Game, region: string, m: MonsterDef): void {
  const s = game.state;
  s.action = { type: 'combat', regionId: region, monsterId: m.id };
  s.combat = { ...newCombatState(m.id), resource: 0 };
}

function hunt(game: Game, region: string, m: MonsterDef): Hunt {
  const s = game.state;
  engage(game, region, m);
  const healId = s.autoHeal.itemId;
  const art = s.player.loadout.find((x) => !!x) ?? null;
  const uses0 = art ? masteryUses(s, art) : 0;
  const heal0 = healId ? itemCount(s, healId) : 0;
  let t = 0;
  let fighting = 0;
  while (t < HUNT_SEC && s.action?.type === 'combat' && s.combat) {
    const busy = s.combat.respawnSec <= 0;
    game.simulate(STEP, STEP);
    if (busy) fighting += STEP;
    t += STEP;
  }
  const kills = s.stats.kills ?? 0;
  const onFoe = s.combat && s.combat.respawnSec <= 0 ? Math.max(0, m.hp - s.combat.enemyHp) : 0;
  return {
    killsPerMin: kills / (t / 60),
    dps: (kills * m.hp + onFoe) / Math.max(STEP, fighting),
    takenPerSec: (s.stats.damageTaken ?? 0) / Math.max(STEP, fighting),
    heals: Math.max(0, heal0 - (healId ? itemCount(s, healId) : 0)),
    died: (s.stats.defeats ?? 0) > 0,
    casts: art ? (masteryUses(s, art) - uses0) / (t / 60) : 0,
  };
}

interface LordFight {
  won: boolean;
  sec: number;
  /** Share of the lord's health taken. */
  taken: number;
  /** Fell to it within the time. */
  died: boolean;
}

function lordFight(game: Game, region: string, m: MonsterDef): LordFight {
  const s = game.state;
  engage(game, region, m);
  let t = 0;
  let lowest = m.hp;
  while (t < LORD_CAP_SEC && s.action?.type === 'combat' && s.combat && (s.stats.kills ?? 0) === 0) {
    game.simulate(STEP, STEP);
    t += STEP;
    if (s.combat) lowest = Math.min(lowest, Math.max(0, s.combat.enemyHp));
  }
  const won = (s.stats.kills ?? 0) > 0 && !(s.stats.defeats ?? 0);
  return { won, sec: t, taken: won ? 1 : Math.min(1, (m.hp - lowest) / m.hp), died: (s.stats.defeats ?? 0) > 0 };
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const o = [...xs].sort((a, b) => a - b);
  return o.length % 2 ? o[(o.length - 1) / 2] : (o[o.length / 2 - 1] + o[o.length / 2]) / 2;
};

interface Measure {
  dps: number;
  kpm: number;
  taken: number;
  heals: number;
  casts: number;
  huntSurvive: number;
  lordWin: number;
  /** Share of lord fights you came out of alive, won or not (the time ran out). */
  lordAlive: number;
  lordShare: number;
  /** Median seconds to kill the lord, over the fights won. */
  lordSec: number | null;
}

function measure(set: Setup, foes: Foes, seeds: number[], lord = true): Measure {
  const hunts: Hunt[] = [];
  const lords: LordFight[] = [];
  for (const seed of seeds) {
    hunts.push(hunt(prepare(seed, set, foes.farm.stage, foes.farm.id), foes.region, foes.farm));
    if (lord) lords.push(lordFight(prepare(seed, set, foes.lord.stage, foes.farm.id), foes.region, foes.lord));
  }
  const won = lords.filter((d) => d.won);
  return {
    dps: mean(hunts.map((h) => h.dps)),
    kpm: mean(hunts.map((h) => h.killsPerMin)),
    taken: mean(hunts.map((h) => h.takenPerSec)),
    heals: mean(hunts.map((h) => h.heals)),
    casts: mean(hunts.map((h) => h.casts)),
    huntSurvive: hunts.filter((h) => !h.died).length / hunts.length,
    lordWin: lords.length ? won.length / lords.length : 0,
    lordAlive: lords.length ? lords.filter((d) => !d.died).length / lords.length : 0,
    lordShare: mean(lords.map((d) => d.taken)),
    lordSec: won.length ? median(won.map((d) => d.sec)) : null,
  };
}

const signed = (v: number) => `${v >= 0 ? '+' : ''}${Math.round(v * 100)}%`;
const share = (v: number) => `${Math.round(v * 100)}%`;
const secs = (v: number | null) => (v === null ? '—' : `${Math.round(v)} s`);
const ratio = (a: number, b: number) => (b > 0 ? a / b - 1 : 0);
const fmtN = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : n.toFixed(0));

/**
 * One number for "how much is this worth in a fight": how much faster you kill, times how much less
 * you take (a fighter that kills 20% faster and takes the same, and one that kills at the same pace
 * and takes a sixth less, are worth about the same to a hunt). Lord fights are reported beside it.
 */
function value(m: Measure, base: Measure): number {
  const off = base.dps > 0 ? m.dps / base.dps : 1;
  const def = m.taken > 0 && base.taken > 0 ? base.taken / m.taken : 1;
  return off * def - 1;
}

interface DaoRow {
  id: DaoId;
  level: number;
  path: PathId;
  base: Measure;
  full: Measure;
  passive: Measure;
  value: number;
  passiveValue: number;
  /** The hunts came out exactly as with the Dao unslotted: the ability never once did anything. */
  idle: boolean;
  /** At Unity: the ability's worth one level short (Dao Domain), to tell the Unity effect from the ability's numbers. */
  domainValue: number | null;
  note: string;
}

/** The last run's numbers, so the report can be written again without the half hour (DAOSIM_FROM_CACHE=1). */
const CACHE = 'node_modules/.cache/combat-dao-sim.json';

function saveCache(dao: unknown[], tech: unknown[]): void {
  mkdirSync(dirname(CACHE), { recursive: true });
  writeFileSync(CACHE, JSON.stringify({ dao, tech }, (_k, v) => (v instanceof Map ? { __map: [...v] } : v)));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function loadCache(): { dao: any[]; tech: any[] } {
  return JSON.parse(readFileSync(CACHE, 'utf8'), (_k, v) => (v && typeof v === 'object' && '__map' in v ? new Map(v.__map) : v));
}

/**
 * Written by hand from the run of 2026-12-10 (30 seeds). A rerun after a balance change refreshes the
 * tables above but not these words: read them against the new tables, or rewrite them.
 */
const RECOMMENDATIONS: string[] = [
  '## Recommendations (by hand, from the run of 2026-12-10)',
  '',
  '**Built and live since 2026-12-10**, so the numbers called "now" below are the old ones. They were suggestions when written. "Ability" is the slot\'s own worth (see above); the median at Mid, Late and End is about +15% to +20%, so that is the baseline these aim at. Each is one number to move first; rerun this sim after a change to see where it lands.',
  '',
  '### Too strong',
  '',
  '- **Spear, Through and Through (Unity)**: the biggest outlier in the game. Every third strike adds 5% of the foe\'s health, capped at 5× your attack; against late beasts with huge health it always hits the cap. Unity alone adds +34% (Mid), +56% (Late) and **+242% (End)**. Lower the cap from 5× attack to about 1× attack (or 5% of health to about 1%).',
  '- **Shield, The Wall (Unity)**: on the puppeteer the first hit of every foe does nothing, worth +67% at Mid, +41% at Late. Make it once every 10 to 15 seconds instead of once per foe, or halve that hit instead of cancelling it.',
  '- **Fan, The Wind Sent Back (Unity)**: almost all of Fan\'s worth (+41% to +51%) is the Unity. A miss sends back half your attack: try a quarter.',
  '- **Sword, One Sword Breaks All Laws (Unity)**: the Unity is the bulk again (+48% to +61%). Ignore a quarter of the armour instead of half. One Edge itself is fine.',
  '- **Soul, What Looks Out**: +82% Mid, +59% Late, almost none of it Unity. But the soul path is the weakest bare path (about 28% below the sword at Mid), so Soul Dao is carrying the path. Better to lift the soul path a little and then trim 15/25/35 to about 10/18/25, than to trim the Dao alone.',
  '- **Painting, The Mountain Moves**: +42% to +63%, and already the top Dao at Early (+12% against a +2% median). Painted beast at 50/75/100% of your attack: try 30/45/60.',
  '- **Palm, Strikes Inward**: +53% to +61%. 6/9/12% of attack to the soul every blow: try 4/6/8, or The Inner Wound every 15th blow instead of every 10th.',
  '- **Fire, Lingering Burn**: +40% to +58%, nearly all the ability. Burn 15/25/35% of attack: try 10/17/25.',
  '- **Earth (Unity, The Mountain Answers)** +32% and **Lightning (Unity, Chain Without End)** +32% at End: high only at End. Earth: 0.5% of your health a strike → 0.25%. Lightning: a fork forks again at an even chance → about one in three.',
  '- **Heavenly Tribulation, Thunder Within**: +61% at End, given a last storm of 64 bolts (4 a realm, an assumption). It grows with bolts; cap it lower (3× attack → 1.5×) if storms are really that long.',
  '',
  '### Too weak',
  '',
  '- **Fist, Nothing Between**: worse than nothing at every point (Ability −50% Early, −70% Mid, −85% Late, −27% End), because going bare-handed costs far more than +20/30/40% attack gives back. Simplest fix: let the fist path\'s own weapons count as an empty hand. Otherwise the attack bonus would need to be roughly 3× what it is (about 60/90/120).',
  '- **Staff, A Firm Stand**: about nothing (+8% Mid, −2% End), and its Unity stun of half a second does nothing measurable. Raise the answer chance 10/15/20% to about 25/35/50%, and the Unity stun to 1.5 seconds.',
  '- **Music, A Note Held True**: +4% Mid, +6% Late, The Chorus about nothing. Beasts and puppets 10/15/20% faster: try 25/35/50%.',
  '- **Bow, The Only Moment**: +9% Mid, +5% End: one strike a foe is too little once foes take minutes to kill. Let it hold for the first three strikes, or every tenth strike.',
  '- **Balance, Neither Side**: +1% at Late and End. Closing the gap between your defences does little when they are close already. A new shape rather than a bigger number (the owner\'s call).',
  '- **Ice, Slowing Cold**: −1% Late, +16% End. 3/4/5% per hit, up to 3 stacks: try 5/7/10%, or 5 stacks.',
  '- **Karma, The Thread Pulled**: +5% Late, +15% End: 8/12/16% back → about 15/22/30%.',
  '',
  '### Did nothing in these fights',
  '',
  '- **Water, Flow Around**: never once triggered. A "big hit" is 15% of your health (`BIG_HIT_SHARE`), and a realm\'s ordinary beasts never hit that hard. Lower it to about 8%, or make it the first hit from each foe.',
  '- **Crystal, See Through**: never triggered: it needs a foe weak to your blow\'s element, and these fights never had one. Let it also count your root\'s element, or turn it into a flat armour pierce.',
  '- **Blood, The River Inside**: needs lifesteal, which a player only has from a few stances (the bot\'s belt had none). Give the Dao a small lifesteal of its own (about 2/3/4%) so its heal works.',
  '- **Life, The Door Held Open**: no effect on hunting, as it should be, but it works: at Late you come out of the lord fight alive 100% of the time against 7% with no Dao. Fine as it is.',
  '- **Infinity**, **Yang** and **Yin–Yang**: no effect alone on the sword: Infinity needs burns or venom (a pairing Dao), Yang needs a fight where qi runs short, Yin–Yang\'s Turning needs you below 30%. Not measured as pairs; worth a later run with Fire + Infinity.',
  '- **Cooking, The Feast** (measured as **×3 a meal\'s heal**, the version now in `src/`): no effect seen at any point. A dish of the realm heals a flat amount, so tripling it is small next to the realm\'s health. If the Feast should matter in a fight, make it heal a share of your health (for example 10% of max health per meal) rather than a multiple of the dish.',
  '',
  '### Weapon-resource moves',
  '',
  '- **Stances** give a seventh to a quarter of what a plain damage art of the same path and realm gives (Early +12% against +82%; End +44% against +172%). Every stance measured is under half. Double their buff numbers, or halve their cooldowns.',
  '- **Stuns (control arts)** give about a third to a half (Early +23% against +65%; Late +38% against +102%). Give each a strike of its realm\'s damage on top of the stun (a `damageMult` like the strike arts beside it).',
  '- **Finishers** give about half to two-thirds at Early to Late (+32% against +60%, +58% against +118%) and nearly catch up at End (+93% against +147%). Raise `damagePerResource` by about 40% for the early and middle realms; the Fan, Whip and Puppet finishers are the lowest.',
  '- **Not measured**: Formation Combat\'s control arts and the Five Elements chain finishers were never cast alone (they need another art or array materials to set them up). They need a belt-combination run.',
  '',
  '### What this cannot see',
  '',
  '- One Dao at a time, on the balance bot (common gear, no other Daos, no pairs). Pairs (Fire + Infinity, Yin + Yang + Yin–Yang) and fused Daos are not measured.',
  '- At End the realm\'s beasts outlast the 3-minute hunt, so kills a minute there read 0: read DPS. The gentlest lord at Late and End is not beaten by anyone here, so read "Lord survived" and "Lord health taken".',
];

const NOTES: Partial<Record<DaoId, string>> = {
  fist: 'Fought with the best fist weapon, which counts as an empty hand for this Dao.',
  taiji: 'Yin and Yang given at Dao Seed, as it needs.',
  tribulation: 'Given a last storm of 4 bolts a realm.',
  painting: 'The farmed beast given as the one painted.',
  music: 'On the puppeteer, with its combat puppets.',
  shield: 'On the puppeteer, with its combat puppets.',
  cooking: 'Heals with a dish of the realm (not the pill), with and without the Dao.',
  karma: 'Its Unity (doubled back on a boss) shows only in the lord column.',
  gravity: 'Its larger share against bosses shows only in the lord column.',
  death: 'The Other Door builds on kills, so the hunt shows it and the lord fight barely does.',
  life: 'Saves you from one death in 30 minutes: shows in survival, not damage.',
  illusion: 'Takes one hit, then needs time: shows in damage taken.',
};

/** The strongest dish that heals no more than a quarter of your health at this realm: what a cook of the realm eats. */
function foodFor(realm: number): string {
  const g = newSimGame(1);
  g.state.player.realm = realm;
  gearUp(g, realm);
  const maxHp = playerStats(g.state, g.mods()).maxHp;
  const dishes = ITEM_LIST.filter((i) => !i.baseId && i.food?.heal).sort((a, b) => b.food!.heal - a.food!.heal);
  return (dishes.find((i) => i.food!.heal <= maxHp / 4) ?? dishes[dishes.length - 1]).id;
}

interface TechRow {
  path: PathId;
  t: TechniqueDef;
  role: TechniqueRole;
  gain: number;
  taken: number;
  casts: number;
}

/** Arts of this path the realm reaches, near the top of what it reaches: the ones a player belts now. */
function techniquesAt(path: PathId, realm: number): TechniqueDef[] {
  const level = Math.max(1, Math.round(REALMS[realm].skillCap * 0.6));
  const own = TECHNIQUE_LIST.filter((t) => t.path === path && !t.sixPath && !t.beastArt && t.pathLevel <= level && (t.realm ?? 0) <= realm);
  const top = Math.max(-1, ...own.map((t) => t.realm ?? 0));
  return own.filter((t) => (t.realm ?? 0) >= top - 1);
}

const WATCHED: TechniqueRole[] = ['stance', 'control', 'finisher'];
const REFERENCE: TechniqueRole[] = ['strike', 'flurry'];

describe.skipIf(!RUN)('combat Dao simulation', () => {
  it('writes docs/COMBAT-DAO-SIM.md', () => {
    const started = Date.now();
    const log = (msg: string) => console.log(`[${Math.round((Date.now() - started) / 1000)} s] ${msg}`);
    const daoTables: { point: (typeof POINTS)[number]; foes: Foes; rows: DaoRow[]; bases: Map<PathId, Measure> }[] = [];
    const techTables: { point: (typeof POINTS)[number]; rows: TechRow[]; plain: Map<PathId, Measure> }[] = [];
    const cached = process.env.DAOSIM_FROM_CACHE ? loadCache() : null;
    if (cached) {
      daoTables.push(...cached.dao);
      techTables.push(...cached.tech);
    }

    for (const point of cached ? [] : POINTS) {
      const foes = foesAt(point.realm);
      const food = foodFor(point.realm);
      if (!process.env.DAOSIM_SKIP_DAO) {
        const bases = new Map<string, Measure>();
        const baseFor = (path: PathId, extra: Partial<Setup> = {}, key = path as string) => {
          if (!bases.has(key)) bases.set(key, measure({ realm: point.realm, path, ...extra }, foes, SEEDS));
          return bases.get(key)!;
        };
        const rows: DaoRow[] = [];
        for (const id of MEASURED) {
          const level = levelAt(id, point.realm);
          if (level === null) continue;
          const path = homeOf(id);
          const extra: Partial<Setup> = id === 'cooking' ? { food } : {};
          const base = baseFor(path, extra, id === 'cooking' ? `${path}+food` : path);
          const full = measure({ realm: point.realm, path, ...extra, dao: { id, level, slotted: true } }, foes, SEEDS);
          // The same seeds, so that the slot's own worth stands clear of the luck of the draw.
          const passive = measure({ realm: point.realm, path, ...extra, dao: { id, level, slotted: false } }, foes, SEEDS, false);
          let note = NOTES[id] ?? '';
          // At Unity, the same Dao at Dao Domain, slotted and not: the ability's worth one level short, so the Unity effect stands apart.
          const atDomain = (slotted: boolean) => measure({ realm: point.realm, path, ...extra, dao: { id, level: MAX_DAO_LEVEL - 1, slotted } }, foes, SEEDS, false);
          const domain = level >= MAX_DAO_LEVEL ? value(atDomain(true), base) - value(atDomain(false), base) : null;
          const idle = id !== 'fist' && full.dps === passive.dps && full.taken === passive.taken && full.kpm === passive.kpm;
          const row: DaoRow = { id, level, path, base, full, passive, value: value(full, base), passiveValue: value(passive, base), idle, domainValue: domain, note };
          rows.push(row);
          log(`${point.label} ${id} L${level}: value ${signed(row.value)} (passive ${signed(row.passiveValue)}), lord ${share(full.lordWin)} vs ${share(base.lordWin)}`);
        }
        daoTables.push({ point, foes, rows, bases: new Map([...bases].filter(([k]) => !k.includes('+')) as [PathId, Measure][]) });
      }
      if (!process.env.DAOSIM_SKIP_TECH) {
        const rows: TechRow[] = [];
        const plain = new Map<PathId, Measure>();
        for (const path of (Object.keys(PATHS) as PathId[]).filter((p) => !ONLY_PATHS || ONLY_PATHS.includes(p))) {
          const arts = techniquesAt(path, point.realm).filter((t) => [...WATCHED, ...REFERENCE].includes(roleOf(t)));
          if (!arts.some((t) => WATCHED.includes(roleOf(t)))) continue;
          const none = measure({ realm: point.realm, path, belt: [] }, foes, TECH_SEEDS, false);
          plain.set(path, none);
          for (const t of arts) {
            const m = measure({ realm: point.realm, path, belt: [t.id] }, foes, TECH_SEEDS, false);
            rows.push({ path, t, role: roleOf(t), gain: ratio(m.dps, none.dps), taken: ratio(m.taken, none.taken), casts: m.casts });
          }
          log(`${point.label} moves on ${path}: ${arts.length} arts`);
        }
        techTables.push({ point, rows, plain });
      }
    }
    if (!cached) saveCache(daoTables, techTables);

    // ── The report ──────────────────────────────────────────
    const md: string[] = [
      '# Combat Dao simulation',
      '',
      `Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC by \`npx vitest run scripts/combat-dao-sim.test.ts --mode daosim\` (${cached ? 'rewritten from the saved run' : `${Math.round((Date.now() - started) / 60000)} min`}).`,
      'It reads the game as it stands; it changes nothing. Recommendations below are suggestions for the owner, not changes.',
      '',
      '## How it was measured',
      '',
      `- **Real combat engine**, ${SEEDS.length} fixed seeds per row (${SEEDS[0]}–${SEEDS[SEEDS.length - 1]}), steps of ${STEP} s.`,
      '- **The cultivator**: the balance bot\'s (`gearUp` in `src/engine/balance/sim.ts`): best common gear for the realm, path at 60% of the realm\'s skill cap with its arts belted, healing pills at 50% health. No Dao at all in the baseline.',
      '- **Each Dao** at the highest level its realm allows (Dao Seed, Intent, Domain or Unity, by its category), alone in a combat slot, on the path where it does its work (the sword for the rest). Its Unity effect counts wherever Unity is reached.',
      '- **Hunt**: ' + `${HUNT_SEC / 60} minutes of steady hunting of the realm\'s middle beast (one foe after another). **DPS** is foe health taken per second of fighting; **taken** is damage taken per second.`,
      `- **Lord**: one fight with the gentlest lord of the realm (a dungeon boss, Terrors left out), up to ${LORD_CAP_SEC / 60} minutes: how often you come out alive (won, or the time ran out), win rate, its health taken, and the median time to kill over the wins. Healing and saving Daos show here.`,
      '- **Worth** = (DPS ÷ baseline DPS) × (baseline damage taken ÷ damage taken) − 1: how much faster you kill times how much less you take. One number to rank by; the columns beside it say where it comes from.',
      '- **Passive** = the same Dao at the same level but left out of the slot, on the same seeds: what its levels give (its per-level bonuses) without the ability. **Ability** = Worth − Passive, what the slot itself is worth. A row marked **no effect seen** hunted exactly as the unslotted run: the ability did not change kill speed or damage taken at all (it waits on something these fights did not bring, or it only heals, which shows in the lord survival column).',
      '- **Unity adds** = Ability at Unity − Ability at Dao Domain (each against its own unslotted run, same seeds): what the Unity effect itself brings, apart from the ability\'s numbers. (Reaching Unity also lifts every stat a good deal through the Dao\'s own levels; that is in Passive, not here.)',
      '- Run to run, a single row moves by a few points (more at Early, where fights are short). Read differences under about 5 points as noise.',
      `- **Dao of Cooking** is measured as it is in \`src/\` when this runs: ${FEAST_SHARE ? `**its Unity makes a meal heal its own amount and ${Math.round(FEAST_SHARE * 100)}% of max health** (\`FEAST_HEAL_SHARE\` in \`src/engine/systems/inventory.ts\`)` : '**its Unity restores health in full** with a meal'}. It eats the strongest dish that heals at most a quarter of the realm\'s health, in place of the pill, with and without the Dao.`,
      '- Rows marked "—" for the lord had no win in the time.',
    ];

    for (const { point, foes, rows, bases } of daoTables) {
      md.push('', `## ${point.label}: ${REALMS[point.realm].name} (realm ${point.realm})`, '');
      md.push(`Hunted: **${foes.farm.name}** (stage ${foes.farm.stage}, ${fmtN(foes.farm.hp)} health). Lord: **${foes.lord.name}** (${fmtN(foes.lord.hp)} health).`, '');
      md.push('Baselines (no Dao), by path:', '', '| Path | DPS | Kills/min | Taken/s | Pills/hunt | Hunts survived | Lord survived | Lord won | Lord health taken | Lord time |', '|---|---|---|---|---|---|---|---|---|---|');
      for (const [path, b] of bases) md.push(`| ${PATHS[path].name} | ${fmtN(b.dps)} | ${b.kpm.toFixed(2)} | ${fmtN(b.taken)} | ${b.heals.toFixed(1)} | ${share(b.huntSurvive)} | ${share(b.lordAlive)} | ${share(b.lordWin)} | ${share(b.lordShare)} | ${secs(b.lordSec)} |`);
      md.push('', '| Dao | Level | Path | Worth | Ability | Passive | Unity adds | DPS | Kills/min | Taken | Hunts survived | Lord survived (base) | Lord won (base) | Lord health taken (base) | Lord time (base) | Note |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
      for (const r of [...rows].sort((a, b) => b.value - a.value)) {
        const unity = r.level >= MAX_DAO_LEVEL ? ` (${DAO_UNITY[r.id].name})` : '';
        md.push(
          `| ${DAOS[r.id].name}${r.idle ? ' (no effect seen)' : ''} | ${DAO_LEVEL_NAMES[r.level]}${unity} | ${PATHS[r.path].name} | **${signed(r.value)}** | ${signed(r.value - r.passiveValue)} | ${signed(r.passiveValue)} | ${r.domainValue === null ? '' : signed(r.value - r.passiveValue - r.domainValue)} | ${signed(ratio(r.full.dps, r.base.dps))} | ${signed(ratio(r.full.kpm, r.base.kpm))} | ${signed(ratio(r.full.taken, r.base.taken))} | ${share(r.full.huntSurvive)} | ${share(r.full.lordAlive)} (${share(r.base.lordAlive)}) | ${share(r.full.lordWin)} (${share(r.base.lordWin)}) | ${share(r.full.lordShare)} (${share(r.base.lordShare)}) | ${secs(r.full.lordSec)} (${secs(r.base.lordSec)}) | ${r.note} |`,
        );
      }
    }

    // Outliers: by Ability (what the slot is worth), against the median of the Daos measured at that point.
    if (daoTables.length) {
      md.push('', '## Outliers', '');
      md.push('Against the **median ability worth** at each realm point. "Far above" is more than twice the median and at least 10 points over it; "far below" is 10 points or more under it. "No effect seen" means the ability changed nothing in the hunts (see the note above it). Defensive Daos are judged on Worth too, so one that only saves you from death (Life) or only helps against lords (Karma, Gravity) can read low here: their lord and survival columns say more.', '');
      for (const { point, rows } of daoTables) {
        const own = (r: DaoRow) => r.value - r.passiveValue;
        const mid = median(rows.map(own));
        md.push(`### ${point.label} (${REALMS[point.realm].name}): median ability worth ${signed(mid)}`, '');
        const list = (xs: DaoRow[]) => xs.sort((a, b) => own(b) - own(a)).map((r) => `${DAOS[r.id].name} ${signed(own(r))}`).join(', ') || 'none';
        md.push(`- **Far above**: ${list(rows.filter((r) => own(r) > Math.max(2 * mid, mid + 0.1)))}`);
        md.push(`- **Far below**: ${list(rows.filter((r) => !r.idle && own(r) < mid - 0.1))}`);
        md.push(`- **No effect seen**: ${list(rows.filter((r) => r.idle))}`, '');
      }
    }
    md.push('', ...RECOMMENDATIONS);

    // Moves.
    if (techTables.length) {
      md.push('', '## Weapon-resource moves against a plain damage art', '');
      md.push(`Each art alone on the belt, ${TECH_SEEDS.length} seeds, the same ${HUNT_SEC / 60}-minute hunt. **Gain** is DPS over plain strikes alone (an empty belt). A stance, a stun or a finisher is compared with the median gain of the plain damage arts (strike and flurry) of the same path at the same realm point. "Res" marks an art that spends the path's resource.`, '');
      const summary: string[] = ['| Point | Role | Arts cast | Median gain | Median of plain arts beside them | Arts below half the plain arts |', '|---|---|---|---|---|---|'];
      for (const { point, rows } of techTables) {
        md.push(`### ${point.label} (${REALMS[point.realm].name})`, '', '| Path | Art | Role | Realm | Qi | Cooldown | Res | Casts/min | Gain | Plain arts (median) | Against them | Taken |', '|---|---|---|---|---|---|---|---|---|---|---|---|');
        const refByPath = new Map<PathId, number>();
        for (const path of new Set(rows.map((r) => r.path))) refByPath.set(path, median(rows.filter((r) => r.path === path && REFERENCE.includes(r.role)).map((r) => r.gain)));
        for (const r of rows.filter((x) => WATCHED.includes(x.role)).sort((a, b) => a.path.localeCompare(b.path) || a.role.localeCompare(b.role))) {
          const ref = refByPath.get(r.path) ?? 0;
          md.push(`| ${PATHS[r.path].name} | ${r.t.name} | ${r.role} | ${r.t.realm ?? 0} | ${r.t.qiCost} | ${r.t.cooldownSec} s | ${r.t.resourceCost !== undefined ? (r.t.resourceCost === 'all' ? 'all' : r.t.resourceCost) : ''} | ${r.casts > 0 ? r.casts.toFixed(1) : '0 (never cast alone)'} | ${signed(r.gain)} | ${signed(ref)} | ${ref > 0 ? `×${((1 + r.gain) / (1 + ref)).toFixed(2)}` : '—'} | ${signed(r.taken)} |`);
        }
        md.push('');
        for (const role of WATCHED) {
          // An art that was never cast alone is left out: it waits on another art or on materials (see its row).
          const these = rows.filter((r) => r.role === role && r.casts > 0);
          if (!these.length) continue;
          const refs = these.map((r) => refByPath.get(r.path) ?? 0);
          const weak = these.filter((r) => r.gain < (refByPath.get(r.path) ?? 0) / 2).length;
          summary.push(`| ${point.label} | ${role} | ${these.length} | ${signed(median(these.map((r) => r.gain)))} | ${signed(median(refs))} | ${weak} of ${these.length} |`);
        }
      }
      md.push('### Summary by role', '', ...summary);
    }

    writeFileSync('docs/COMBAT-DAO-SIM.md', md.join('\n') + '\n');
    expect(daoTables.length + techTables.length).toBeGreaterThan(0);
  }, 24 * 3600 * 1000);
});

