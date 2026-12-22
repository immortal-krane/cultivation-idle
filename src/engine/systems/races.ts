import { an } from '../numText';
import { wallClock } from '../clock';
import { RACE_BY_ID, RACE_NUMBERS, RACES, raceOf, type RaceDef, type RaceId } from '../../data/races';
import { REFINED, type RefinedDef } from '../../data/refined';
import { ITEMS } from '../../data/items';
import { REGIONS } from '../../data/combat';
import { GU_MAX_GRADE } from '../../data/gu';
import { TREE_STAGES } from '../../data/garden';
import { BODY_STAGES } from '../../data/bodyRoad';
import type { Modifier, TechniqueDef } from '../../data/types';
import { roleOf } from '../../data/techniqueRole';
import { MONSTERS } from '../../data/combat';
import { addStat, spendStones, type BeastInstance, type CombatState, type GameContext, type GameState, type PaperTrigger, type VesselKind } from '../state';
import { chance, type RngState } from '../rng';
import { inWindup } from './moments';
import { levelFromXp } from '../xp';
import { activeCompanions, beastName, feelingOf } from './beasts';
import { skillLevel } from './skills';
import { localDateKey } from './time';
import { addItem, itemCount, removeItem } from './inventory';
import { nextRoadRealm } from './bodyRoad';

// The races found in the world (roadmap stage 63, docs/RACES-PLAN.md). The first four are open at
// creation; these are found by a deed in any life, kept for every life after, and chosen at the next
// rebirth. Each changes how one system is played, and its numbers are in data/races.ts (RACE_NUMBERS).

// ── Found ────────────────────────────────────────────────────────────────────────────────────────

/** The region past the Yellow Springs: arriving there is crossing them (systems/map.ts counts it). */
export const YELLOW_SPRINGS_FAR_BANK = 'naiheBridge';
/** The Mid-Autumn Festival's keepsake (data/festivals.ts): the Moon Hare is found by bringing it home. */
export const JADE_RABBIT_KEEPSAKE = 'furn_jadeRabbit';
export const HARE_ALCHEMY_LEVEL = 60;
export const BEASTKIN_HATCHED = 10;
/** The Herb Garden's spirit tree at its fourth stage, the Shade Tree (data/garden.ts, TREE_STAGES). */
export const VERDANT_TREE_STAGE = 3;
/** The lords whose fall finds a race: Kunlun's for the Stoneborn, the Thousand Isles' for the Jiaoren. */
export const KUNLUN_LORD = 'brokenSwordPatriarch';
export const ISLES_LORD = 'isleTurtle';
/** Batch 3's deeds: the Leviathan Coast's lord, the tomb under the Valley of Wailing Souls, the road down. */
export const LEVIATHAN_LORD = 'abyssalLeviathan';
export const DREAM_DUNGEON = 'ghostKingTomb';
export const GHOST_GATE_HOLLOW = 'ghostGateHollow';
/** Past Nascent Soul (realm 4): a weapon named here finds the Awakened Artifact. */
export const ARTIFACT_NAMED_REALM = 5;

/**
 * Whether a race can be chosen: the first four always; a found race once its deed is done in any
 * life (the stats, the Codex and what is remembered of every skill outlive a life), or by one who is
 * it already.
 */
export function raceFound(state: GameState, id: RaceId): boolean {
  const def = RACE_BY_ID[id];
  if (!def) return false;
  if (!def.find || state.player.race === id) return true;
  return (state.stats[foundStat(id)] ?? 0) > 0 || deedDone(state, id);
}

/** Where a found race is kept for every life: the stats outlive a life (legacy.ts, rebirthState). */
const foundStat = (id: RaceId) => `raceFound_${id}`;

/**
 * Writes down every race found so far, where the next life reads it. Three deeds were read from
 * what a life does not keep (the map walked for the Ghost Cultivator and the Paper Spirit, a named
 * weapon for the Awakened Artifact), so they were open while that life lasted and gone from the
 * creation screen of the next (hentaiko, 2026-12-06). Called as a life ends and as a save loads.
 */
export function keepRacesFound(state: GameState): void {
  for (const r of RACES) if (r.find && raceFound(state, r.id)) state.stats[foundStat(r.id)] = 1;
}

/** Whether the deed that finds this race is done, as this life alone can tell. */
function deedDone(state: GameState, id: RaceId): boolean {
  switch (id) {
    case 'ghost':
      return (state.stats.crossedYellowSprings ?? 0) > 0 || state.map.visited.includes(YELLOW_SPRINGS_FAR_BANK);
    case 'phoenix':
      return (state.codex.beasts.vermilionPhoenix ?? 0) > 0;
    case 'hare':
      return (
        (state.codex.items[JADE_RABBIT_KEEPSAKE] ?? 0) > 0 ||
        skillLevel(state, 'alchemy') >= HARE_ALCHEMY_LEVEL ||
        levelFromXp(state.legacy.remembered?.skills?.alchemy ?? 0) >= HARE_ALCHEMY_LEVEL
      );
    case 'beastkin':
      return (state.stats.beastsHatched ?? 0) >= BEASTKIN_HATCHED;
    case 'verdant':
      return (state.legacy.spiritTree?.growth ?? 0) >= TREE_STAGES[VERDANT_TREE_STAGE].growth;
    case 'stoneborn':
      return (state.stats[`kill_${KUNLUN_LORD}`] ?? 0) > 0;
    case 'jiaoren':
      return (state.stats[`kill_${ISLES_LORD}`] ?? 0) > 0;
    case 'guspirit':
      return (state.stats.guRaisedFull ?? 0) > 0 || state.gu.held.some((g) => (g.grade ?? 0) >= GU_MAX_GRADE);
    case 'dragonkin':
      return (state.stats[`kill_${LEVIATHAN_LORD}`] ?? 0) > 0;
    case 'dreamborn':
      return (state.stats[`dungeon_${DREAM_DUNGEON}`] ?? 0) > 0;
    case 'paper':
      return state.map.visited.includes(GHOST_GATE_HOLLOW);
    case 'artifact':
      return (
        (state.stats.masterpieces ?? 0) > 0 ||
        (state.stats.namedPastNascent ?? 0) > 0 ||
        (state.player.realm >= ARTIFACT_NAMED_REALM && Object.values(state.weaponDeeds ?? {}).some((d) => !!d.name))
      );
    default:
      return false;
  }
}

/** The races open to a life beginning now. */
export function raceChoices(state: GameState): RaceDef[] {
  return RACES.filter((r) => raceFound(state, r.id));
}

/** The found races not yet found, each with its hint, for the creation card. */
export function racesHidden(state: GameState): RaceDef[] {
  return RACES.filter((r) => r.find && !raceFound(state, r.id));
}

// ── Ghost Cultivator ─────────────────────────────────────────────────────────────────────────────

/** The most Spiritual Sense soul arts can build in this life now: so much for each realm reached. */
export function ghostSenseCap(state: GameState): number {
  return RACE_NUMBERS.ghostSensePerRealm * (state.player.realm + 1);
}

/**
 * A soul-damage art landed in a fight (combat.ts): a Ghost Cultivator's Sense grows, a little, to a
 * ceiling for the day and for the realm, so a hunt never takes the place of the soul's own growth.
 */
export function ghostSoulArtLanded(state: GameState, now = wallClock()): number {
  if (raceOf(state).id !== 'ghost') return 0;
  const r = state.raceLife;
  const today = localDateKey(now);
  if (r.senseDay !== today) {
    r.senseDay = today;
    r.senseToday = 0;
  }
  const room = Math.min(RACE_NUMBERS.ghostSensePerDay - r.senseToday, ghostSenseCap(state) - r.sense);
  const add = Math.max(0, Math.min(RACE_NUMBERS.ghostSensePerArt, room));
  r.sense += add;
  r.senseToday += add;
  return add;
}

/** Spiritual Sense soul arts have built (sense.ts adds it), whole points only. */
export function ghostSense(state: GameState): number {
  return raceOf(state).id === 'ghost' ? Math.floor(state.raceLife.sense) : 0;
}

/** The share of a healing pill's vitality your body takes: less for a spirit body. */
export function pillHealShare(state: GameState): number {
  return raceOf(state).id === 'ghost' ? RACE_NUMBERS.ghostPillHeal : 1;
}

// ── Phoenixkin ───────────────────────────────────────────────────────────────────────────────────

/** Whether the ember feathers are grown: never burnt, or a day has passed since. */
export function embersReady(state: GameState): boolean {
  if (raceOf(state).id !== 'phoenix') return false;
  const at = state.raceLife.embersBurntAt;
  return at === null || state.time.worldSec - at >= RACE_NUMBERS.emberRegrowSec;
}

/** World seconds until burnt feathers have grown back, 0 when they are grown. */
export function embersRegrowIn(state: GameState): number {
  const at = state.raceLife.embersBurntAt;
  return at === null ? 0 : Math.max(0, RACE_NUMBERS.emberRegrowSec - (state.time.worldSec - at));
}

/**
 * A blow that would end you in a hunt, a dungeon or a secret realm: the feathers burn and you stand on
 * part of your vitality. Only the caller decides where it may happen; never a storm, a duel or the stage.
 * Returns the vitality you stand on, or 0 if the feathers were not there to burn.
 */
export function burnEmbers(g: GameContext, maxHp: number): number {
  const s = g.state;
  if (!embersReady(s)) return 0;
  s.raceLife.embersBurntAt = s.time.worldSec;
  s.stats.embersBurnt = (s.stats.embersBurnt ?? 0) + 1;
  g.log('🪶 Your ember feathers burn in place of you. You stand again, and the feathers will take a day to grow back.', 'warning');
  return Math.max(1, Math.round((maxHp * RACE_NUMBERS.emberRevivePct) / 100));
}

export function embersHurryCost(state: GameState): number {
  return RACE_NUMBERS.emberStonesBase * Math.pow(4, state.player.realm);
}

/** Why the feathers cannot be hurried now, or null. Not out on a hunt, a dungeon or in a secret realm. */
export function embersHurryBlocker(state: GameState): string | null {
  if (raceOf(state).id !== 'phoenix') return 'Only a Phoenixkin has ember feathers';
  if (embersReady(state)) return 'Your feathers are grown';
  if (state.combat || state.secretRealms.run) return 'Not while you are out: they grow back at home';
  if (state.spiritStones < embersHurryCost(state)) return 'Not enough spirit stones';
  return null;
}

export function hurryEmbers(g: GameContext): boolean {
  const s = g.state;
  if (embersHurryBlocker(s)) return false;
  spendStones(s, embersHurryCost(s), 'Ember feathers');
  s.raceLife.embersBurntAt = null;
  g.log('🪶 Fed with spirit stones, your ember feathers grow back at once.', 'info');
  return true;
}

// ── Spirit Beastkin ──────────────────────────────────────────────────────────────────────────────

export type PackMove = 'mend' | 'shield' | 'stun' | 'bleed' | 'shred';

/** The move each kind learns with you, from what it is: written once, a bleed for any kind not named. */
export const PACK_MOVES: Record<string, PackMove> = {
  jadeRabbit: 'mend', cloudFox: 'stun', ironTortoise: 'shield', frostSerpent: 'stun', guWorm: 'bleed',
  thunderRoc: 'stun', emberSalamander: 'bleed', qilin: 'mend', moonToad: 'shred', kunPeng: 'shield',
  vermilionPhoenix: 'mend', azureDragon: 'bleed', chaosTaotie: 'shred', chaosQiongqi: 'bleed',
  chaosTaowu: 'stun', chaosHundun: 'shred', bloodJiao: 'bleed', yinYangKoi: 'mend',
};

export function packMoveOf(species: string): PackMove {
  return PACK_MOVES[species] ?? 'bleed';
}

/** What the move does at a step of the bond, in a few words with its numbers. */
export function packMoveText(move: PackMove, step: number): string {
  const n = Math.max(1, step);
  switch (move) {
    case 'mend':
      return `mends ${4 + 4 * n}% of your vitality`;
    case 'shield':
      return `shields you (+${20 * n}% defence for ${RACE_NUMBERS.packEffectSec} s)`;
    case 'stun':
      return `stuns the foe for ${(1.25 + 0.75 * n).toFixed(2).replace(/0$/, '')} s`;
    case 'bleed':
      return `bleeds the foe for ${30 * n}% of your attack over ${RACE_NUMBERS.packEffectSec} s`;
    case 'shred':
      return `tears ${20 + 10 * n}% from the foe's defence for a while`;
  }
}

/** Your packmate if it is at your side, or null. */
export function packmate(state: GameState): BeastInstance | null {
  if (raceOf(state).id !== 'beastkin' || state.raceLife.packmate === null) return null;
  return activeCompanions(state).find((b) => b.uid === state.raceLife.packmate) ?? null;
}

/** The step of the bond, 0 (no move yet) to 3. */
export function packStep(state: GameState): number {
  return RACE_NUMBERS.packSteps.filter((n) => state.raceLife.bond >= n).length;
}

/** Why this beast cannot become your packmate, or null. */
export function packmateBlocker(state: GameState, beast: BeastInstance): string | null {
  if (raceOf(state).id !== 'beastkin') return 'Only a Spirit Beastkin takes a packmate';
  if (state.raceLife.packmate === beast.uid) return 'Already your packmate';
  if (feelingOf(beast).name === 'Resentful') return 'It resents you too much to bond';
  return null;
}

/** Choose a packmate. Another before it starts the bond again. */
export function setPackmate(g: GameContext, uid: number): boolean {
  const s = g.state;
  const beast = s.beasts.owned.find((b) => b.uid === uid);
  if (!beast || packmateBlocker(s, beast)) return false;
  const had = s.raceLife.packmate !== null && s.raceLife.bond > 0;
  s.raceLife.packmate = uid;
  s.raceLife.bond = 0;
  g.log(`🐾 ${beastName(beast)} is your packmate now.${had ? ' The bond with the last one is gone; this one starts from nothing.' : ''}`, 'info');
  return true;
}

/** A foe slain with your packmate at your side: the bond grows, unless it resents you. */
export function packKill(g: GameContext): void {
  const s = g.state;
  const mate = packmate(s);
  if (!mate || feelingOf(mate).name === 'Resentful') return;
  const before = packStep(s);
  s.raceLife.bond++;
  const after = packStep(s);
  if (after > before) {
    const move = packMoveOf(mate.species);
    g.log(`🐾 ${beastName(mate)} and you fight as one: ${after === 1 ? 'it has learned' : 'it is stronger at'} its move, and ${packMoveText(move, after)}.`, 'info');
  }
}

/**
 * The packmate's move in a fight (combat.ts calls it each tick): every so often once the bond has
 * taught it one. `maxHp` is yours, for the mend; the bleed is a share of your attack as it ticks.
 */
export function tickPack(g: GameContext, c: CombatState, dt: number, maxHp: number): void {
  const s = g.state;
  const mate = packmate(s);
  const step = packStep(s);
  if (!mate || step === 0 || feelingOf(mate).name === 'Resentful') return;
  c.packSec = (c.packSec ?? RACE_NUMBERS.packMoveSec) - dt;
  if (c.packSec > 0 || c.enemyHp <= 0) return;
  c.packSec += RACE_NUMBERS.packMoveSec;
  const move = packMoveOf(mate.species);
  const e = c.effects;
  const sec = RACE_NUMBERS.packEffectSec;
  switch (move) {
    case 'mend':
      s.player.hp = Math.min(maxHp, s.player.hp + (maxHp * (4 + 4 * step)) / 100);
      break;
    case 'shield':
      s.buffs = s.buffs.filter((b) => b.id !== 'packShield');
      s.buffs.push({ id: 'packShield', name: `${beastName(mate)}'s guard`, kind: 'technique', modifiers: [{ key: 'physiquePct', value: 20 * step }, { key: 'qiShieldPct', value: 20 * step }], remainingSec: sec });
      g.invalidate();
      break;
    case 'stun':
      c.enemyStunSec = Math.max(c.enemyStunSec, 1.25 + 0.75 * step);
      break;
    case 'bleed':
      e.dots.push({ mult: (0.3 * step) / sec, remainingSec: sec });
      break;
    case 'shred':
      e.shredPct = Math.min(75, Math.max(e.shredSec > 0 ? e.shredPct : 0, 20 + 10 * step));
      e.shredSec = Math.max(e.shredSec, sec);
      break;
  }
}

// ── Verdant Spirit ───────────────────────────────────────────────────────────────────────────────

/** What counts as cultivating at home, for a rooted field. */
const CULTIVATING = new Set(['meditate', 'nurtureSoul', 'refineDantian', 'contemplate', 'comprehendUnique']);

/** Why you are not at home now (a hunt, a dungeon, a raid, a journey, a secret realm), or null. */
export function awayFromHome(state: GameState): string | null {
  const a = state.action?.type;
  if (state.combat || a === 'combat' || a === 'dungeon' || a === 'invasion') return 'out hunting';
  if (state.map.travellingTo) return 'on the road';
  if (state.secretRealms.run) return 'in a secret realm';
  return null;
}

/** Why you cannot root yourself in this field now, or null. */
export function rootBlocker(state: GameState, index: number, plots: number): string | null {
  if (raceOf(state).id !== 'verdant') return 'Only a Verdant Spirit takes root';
  if (index < 0 || index >= plots) return 'No such field';
  if (state.raceLife.rootedPlot === index) return 'Already rooted here';
  const away = awayFromHome(state);
  return away ? `Not while you are ${away}` : null;
}

/** Take root in a field. A crop grows wholly rooted only from a field empty or just sown. */
export function takeRoot(g: GameContext, index: number, plots: number): boolean {
  const s = g.state;
  if (rootBlocker(s, index, plots)) return false;
  const plot = s.farming.plots[index];
  s.raceLife.rootedPlot = index;
  s.raceLife.rootedWhole = !plot?.crop || plot.growthSec === 0;
  g.log(`🌳 You take root beside field ${index + 1}. While you cultivate at home it grows with you.`, 'info');
  g.invalidate();
  return true;
}

export function pullRoots(g: GameContext, why?: string): void {
  const r = g.state.raceLife;
  if (r.rootedPlot === null) return;
  g.log(`🌳 You pull up your roots from field ${r.rootedPlot + 1}${why ? `: you are ${why}` : ''}. The crop keeps what it grew.`, why ? 'warning' : 'info');
  r.rootedPlot = null;
  r.rootedWhole = false;
  g.invalidate();
}

/**
 * The farm's tick (farming.ts) asks how fast this field grows beside you: double while rooted and
 * cultivating, as fast as any otherwise. Leaving home ends the session first (rootCheck).
 */
export function rootGrowthMult(state: GameState, index: number): number {
  if (raceOf(state).id !== 'verdant' || state.raceLife.rootedPlot !== index) return 1;
  return CULTIVATING.has(state.action?.type ?? '') ? RACE_NUMBERS.rootGrowth : 1;
}

/** Leaving home pulls the roots up (farming.ts calls it each tick). */
export function rootCheck(g: GameContext): void {
  const s = g.state;
  if (s.raceLife.rootedPlot === null) return;
  if (raceOf(s).id !== 'verdant') {
    s.raceLife.rootedPlot = null;
    return;
  }
  const away = awayFromHome(s);
  if (away) pullRoots(g, away);
}

/** A crop sown in the rooted field grows wholly rooted from here. */
export function rootSown(state: GameState, index: number): void {
  if (state.raceLife.rootedPlot === index) state.raceLife.rootedWhole = true;
}

/** The harvest's multiplier for this field: half again for a crop grown wholly rooted. Spent by the harvest. */
export function rootHarvest(state: GameState, index: number): number {
  const r = state.raceLife;
  if (raceOf(state).id !== 'verdant' || r.rootedPlot !== index || !r.rootedWhole) return 1;
  r.rootedWhole = false;
  return RACE_NUMBERS.rootWholeYield;
}

// ── Stoneborn ────────────────────────────────────────────────────────────────────────────────────

/** The ores a Stoneborn body smelts: the smith's ingots and plates (data/refined.ts), not the silk. */
export const STONE_ORES: Record<string, RefinedDef> = Object.fromEntries(
  REFINED.filter((r) => r.madeBy === 'forging' && r.id !== 'woven_silk').map((r) => [r.inputs[0][0], r]),
);

/** The ore of one smelt, as the smith's recipe takes it. */
export const stoneSmelt = (oreId: string): number => STONE_ORES[oreId]?.inputs[0][1] ?? 0;

/** Why this ore cannot go into the body now, or null. */
export function stoneBlocker(state: GameState, oreId: string, loads: number): string | null {
  if (raceOf(state).id !== 'stoneborn') return 'Only a Stoneborn body holds ore';
  const ref = STONE_ORES[oreId];
  if (!ref) return 'Not an ore the body can smelt';
  if (state.raceLife.stoneOre) return 'Your body already holds ore until this stage is done';
  if (ref.realmReq !== undefined && state.player.realm < ref.realmReq) return 'Your realm is too low for this ore';
  if (!nextRoadRealm(state) || state.bodyRoad.stage >= BODY_STAGES) return 'No Body Road stage under way to hold it through';
  if (!Number.isInteger(loads) || loads < 1 || loads > RACE_NUMBERS.stoneLoads) return `From 1 to ${RACE_NUMBERS.stoneLoads} smelts`;
  if (itemCount(state, oreId) < loads * stoneSmelt(oreId)) return `Needs ${loads * stoneSmelt(oreId)} ${ITEMS[oreId]?.name ?? oreId}`;
  return null;
}

export function holdOre(g: GameContext, oreId: string, loads: number): boolean {
  const s = g.state;
  if (stoneBlocker(s, oreId, loads)) return false;
  const qty = loads * stoneSmelt(oreId);
  removeItem(s, oreId, qty);
  s.raceLife.stoneOre = { itemId: oreId, qty };
  g.log(`🪨 ${qty} ${ITEMS[oreId].name} sink into your body. They come out as ${ITEMS[STONE_ORES[oreId].id].name} when this stage of tempering is done.`, 'info');
  g.invalidate();
  return true;
}

/** Ingots the held ore comes out as: half again what the smith draws from the same ore. */
export function stoneIngots(held: { itemId: string; qty: number }): number {
  return Math.floor((held.qty / Math.max(1, stoneSmelt(held.itemId))) * RACE_NUMBERS.stoneYield);
}

/** Body Road tempering, times this while ore is held. */
export function stoneTemperMult(state: GameState): number {
  return raceOf(state).id === 'stoneborn' && state.raceLife.stoneOre ? 1 + RACE_NUMBERS.stoneTemperPct / 100 : 1;
}

/** A Body Road stage is done (bodyRoad.ts): the held ore comes out as ingots. */
export function drawOutOre(g: GameContext): void {
  const s = g.state;
  const held = s.raceLife.stoneOre;
  if (!held) return;
  s.raceLife.stoneOre = null;
  const ref = STONE_ORES[held.itemId];
  const n = stoneIngots(held);
  if (ref && n > 0) {
    addItem(s, ref.id, n);
    g.log(`🪨 The stage is tempered, and you draw ${n} ${ITEMS[ref.id].name} out of your body.`, 'loot');
  }
}

// ── Jiaoren Pearlfolk ────────────────────────────────────────────────────────────────────────────

/** Pearls held now: those counted, and one more for every 8 hours since, to three. */
export function pearlCount(state: GameState): number {
  if (raceOf(state).id !== 'jiaoren') return 0;
  const r = state.raceLife;
  return Math.min(RACE_NUMBERS.pearlMax, r.pearls + Math.floor(Math.max(0, state.time.worldSec - r.pearlAt) / RACE_NUMBERS.pearlSec));
}

/** World seconds to the next pearl, 0 when the shell is full. */
export function pearlIn(state: GameState): number {
  if (pearlCount(state) >= RACE_NUMBERS.pearlMax) return 0;
  const since = Math.max(0, state.time.worldSec - state.raceLife.pearlAt) % RACE_NUMBERS.pearlSec;
  return RACE_NUMBERS.pearlSec - since;
}

/** Spend a pearl. A full shell starts forming the next one now. */
export function spendPearl(state: GameState): boolean {
  const r = state.raceLife;
  const n = pearlCount(state);
  if (n <= 0) return false;
  const now = state.time.worldSec;
  const grown = Math.floor(Math.max(0, now - r.pearlAt) / RACE_NUMBERS.pearlSec);
  r.pearlAt = n >= RACE_NUMBERS.pearlMax ? now : r.pearlAt + grown * RACE_NUMBERS.pearlSec;
  r.pearls = n - 1;
  addStat(state, 'pearlsSpent');
  return true;
}

/** Keep the pearls for tribulations only, or weave them into the shields of a hunt too. */
export function setPearlsForStorms(g: GameContext, on: boolean): void {
  g.state.raceLife.pearlsForStorms = on;
  g.invalidate();
}

/**
 * A shield talisman raised in a fight (combat.ts): a pearl is woven into it, to raise it again at
 * half strength when it ends. Spent only when it rises.
 */
export function armPearlWard(state: GameState, key: string, name: string, modifiers: Modifier[], sec: number): void {
  const c = state.combat;
  if (!c || state.raceLife.pearlsForStorms || pearlCount(state) <= 0) return;
  c.pearlWard = { key, name, modifiers: modifiers.map((m) => ({ key: m.key, value: m.value * RACE_NUMBERS.pearlWard })), sec };
}

/** Whether a storm's pearl takes its share of this bolt: once, after the last warding talisman. */
export function stormPearlReady(state: GameState): boolean {
  return pearlCount(state) > 0;
}

// ── Gu Spirit ────────────────────────────────────────────────────────────────────────────────────

export type SwarmPart = 'tend' | 'scout' | 'fight';

/** Shares of the swarm away now: a tended Gu that is gone, or a scouted ground no more, does not count. */
export function swarmAway(state: GameState): number {
  if (raceOf(state).id !== 'guspirit') return 0;
  const w = state.raceLife.swarm;
  return (tendedGu(state) ? 1 : 0) + (w.scout && REGIONS.some((r) => r.id === w.scout) ? 1 : 0) + (w.fight ? 1 : 0);
}

/** The Gu the swarm tends, if you still hold it. */
export function tendedGu(state: GameState) {
  const uid = state.raceLife.swarm.tend;
  return uid === null ? null : (state.gu.held.find((g) => g.uid === uid) ?? null);
}

/** What the swarm away costs, for the Bonuses tab (modifiers.ts). */
export function raceSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  const away = swarmAway(state);
  if (away) out.push({ source: `Your swarm away (${away} of ${RACE_NUMBERS.swarmShares})`, modifiers: [{ key: 'maxHpPct', value: -RACE_NUMBERS.swarmHpPct * away }] });
  const step = vesselStep(state, 'sword');
  if (step) out.push({ source: `Your vessel, the sword (step ${step})`, modifiers: [{ key: 'critChancePct', value: RACE_NUMBERS.swordCritPct * step }, { key: 'attackPct', value: RACE_NUMBERS.swordAttackPct * step }] });
  return out;
}

/** Send a share of the swarm out, or call it back (null / false). */
export function sendSwarm(g: GameContext, part: SwarmPart, to: number | string | boolean | null): boolean {
  const s = g.state;
  if (raceOf(s).id !== 'guspirit') return false;
  const w = s.raceLife.swarm;
  if (part === 'tend') {
    if (to !== null && !s.gu.held.some((x) => x.uid === to)) return false;
    w.tend = to as number | null;
  } else if (part === 'scout') {
    if (to !== null && !REGIONS.some((r) => r.id === to)) return false;
    w.scout = to as string | null;
  } else {
    w.fight = !!to;
  }
  g.invalidate();
  return true;
}

/** The fighting share strikes beside you (allies.ts). */
export function swarmAlly(state: GameState): { name: string; icon: string; power: number } | null {
  return raceOf(state).id === 'guspirit' && state.raceLife.swarm.fight ? { name: 'Your swarm', icon: '🐛', power: RACE_NUMBERS.swarmPower } : null;
}

/** A tended Gu eats nothing of yours (gu.ts). */
export function guTended(state: GameState, uid: number): boolean {
  return raceOf(state).id === 'guspirit' && state.raceLife.swarm.tend === uid;
}

// ── In a fight ───────────────────────────────────────────────────────────────────────────────────

/** A foe stands before you (combat.ts): in the hunting ground your swarm scouts, it comes marked. */
export function raceFoeAppears(state: GameState, regionId: string | null): void {
  const c = state.combat;
  if (!c || raceOf(state).id !== 'guspirit' || !regionId || state.raceLife.swarm.scout !== regionId) return;
  const e = c.effects;
  e.shredPct = Math.max(e.shredSec > 0 ? e.shredPct : 0, RACE_NUMBERS.scoutShredPct);
  e.shredSec = Math.max(e.shredSec, RACE_NUMBERS.scoutShredSec);
}

/** Each tick of a fight (combat.ts): the pearled ward rises when the first one ends. */
export function tickRaceFight(g: GameContext, c: CombatState, maxQi = Infinity): void {
  const s = g.state;
  // The dragon pearl holds back its share of your maximum qi.
  if (c.dragonPearl) s.player.qi = Math.min(s.player.qi, Math.max(0, maxQi - c.dragonPearl));
  ringBell(g, c);
  const ward = c.pearlWard;
  if (!ward || s.buffs.some((b) => b.id === ward.key)) return;
  c.pearlWard = null;
  if (!spendPearl(s)) return;
  s.buffs = s.buffs.filter((b) => b.id !== 'pearlWard');
  s.buffs.push({ id: 'pearlWard', name: `${ward.name}, pearled`, kind: 'technique', modifiers: ward.modifiers, remainingSec: ward.sec });
  g.log(`🫧 Your ${ward.name} fails, and the pearl woven into it raises a second ward, half as strong.`, 'info');
  g.invalidate();
}

// ── Dragonkin ────────────────────────────────────────────────────────────────────────────────────

/** The most the dragon pearl holds now. */
export const dragonCap = (maxQi: number) => (maxQi * RACE_NUMBERS.dragonCapPct) / 100;

/** An art paid for its qi (combat.ts): a share of it goes into the pearl. */
export function dragonStore(state: GameState, paid: number, maxQi: number): void {
  const c = state.combat;
  if (!c || raceOf(state).id !== 'dragonkin' || paid <= 0) return;
  c.dragonPearl = Math.min(dragonCap(maxQi), (c.dragonPearl ?? 0) + paid * RACE_NUMBERS.dragonShare);
}

/**
 * An attack art about to strike (combat.ts): a full pearl empties into it, unless it waits for a boss.
 * Returns the art's multiplier, 1 when the pearl holds.
 */
export function dragonRelease(g: GameContext, boss: boolean, maxQi: number): number {
  const s = g.state;
  const c = s.combat;
  if (!c || raceOf(s).id !== 'dragonkin' || maxQi <= 0) return 1;
  const held = c.dragonPearl ?? 0;
  if (held < dragonCap(maxQi) * 0.999 || (s.raceLife.dragonForBosses && !boss)) return 1;
  c.dragonPearl = 0;
  addStat(s, 'dragonPearls');
  g.log('🐉 Your dragon pearl breaks open into the art.', 'info');
  return 1 + (RACE_NUMBERS.dragonPower * held) / maxQi;
}

export function setDragonForBosses(g: GameContext, on: boolean): void {
  g.state.raceLife.dragonForBosses = on;
  g.invalidate();
}

// ── Dreamborn ────────────────────────────────────────────────────────────────────────────────────

const onBelt = (state: GameState, id: string) => state.player.loadout.includes(id);

/** The art rehearsed, if still on the belt (taking it off ends the rehearsal). */
export function rehearsedArt(state: GameState): string | null {
  const id = state.raceLife.rehearsed;
  return raceOf(state).id === 'dreamborn' && id && onBelt(state, id) ? id : null;
}

/** Rehearse an art on the belt through the next seclusion, or stop (null). Changing it discards a readied one. */
export function rehearse(g: GameContext, artId: string | null): boolean {
  const s = g.state;
  if (raceOf(s).id !== 'dreamborn' || (artId !== null && !onBelt(s, artId))) return false;
  if (artId === s.raceLife.rehearsed) return false;
  s.raceLife.rehearsed = artId;
  s.raceLife.rehearsedReady = false;
  g.invalidate();
  return true;
}

/** A seclusion served to its end (seclusion.ts): the rehearsed art is ready. */
export function rehearsalServed(g: GameContext): void {
  const s = g.state;
  const id = rehearsedArt(s);
  if (!id) return;
  s.raceLife.rehearsedReady = true;
  g.log('🦋 The art you rehearsed in the dark is ready: its first cast out here will be sure.', 'info');
}

export type RehearsalGift = 'crit' | 'sure' | 'heal' | 'last';

/** The rehearsed art is cast (combat.ts): its gift, once, for its role. */
export function takeRehearsal(state: GameState, t: TechniqueDef): RehearsalGift | null {
  const r = state.raceLife;
  if (!r.rehearsedReady || rehearsedArt(state) !== t.id) return null;
  r.rehearsedReady = false;
  addStat(state, 'rehearsalsCast');
  const role = roleOf(t);
  if (role === 'mend') return 'heal';
  if (role === 'stance' || role === 'guard') return 'last';
  if (role === 'control' || role === 'weaken' || role === 'affliction') return 'sure';
  return 'crit';
}

// ── Paper Spirit ─────────────────────────────────────────────────────────────────────────────────

/** The warding talisman a storm takes (systems/tribulation.ts, TALISMAN_ID). */
export const STORM_TALISMAN = 'lightning_warding_talisman';
export const PAPER_TRIGGERS: { id: PaperTrigger; text: string }[] = [
  { id: 'low', text: `below ${RACE_NUMBERS.paperLowPct}% vitality` },
  { id: 'boss', text: 'as a boss stands before you' },
  { id: 'soul', text: 'when a soul blow strikes you' },
  { id: 'storm', text: "at a storm's first bolt" },
];

/** Why this talisman cannot be inscribed with this trigger, or null. */
export function inscribeBlocker(state: GameState, itemId: string, trigger: PaperTrigger): string | null {
  if (raceOf(state).id !== 'paper') return 'Only a Paper Spirit inscribes its body';
  if (itemCount(state, itemId) < 1) return 'You hold none';
  if (trigger === 'storm') return itemId === STORM_TALISMAN ? null : 'Only a warding talisman answers a storm';
  const kind = ITEMS[itemId]?.talisman?.combat?.kind;
  if (kind !== 'shield' && kind !== 'attack' && kind !== 'coat') return 'Only a shield, an attack or a coating talisman fires by itself';
  return null;
}

/** Inscribe a talisman, spending it. One already there burns away. */
export function inscribe(g: GameContext, itemId: string, trigger: PaperTrigger): boolean {
  const s = g.state;
  if (inscribeBlocker(s, itemId, trigger)) return false;
  removeItem(s, itemId, 1);
  const old = s.raceLife.inscribed;
  s.raceLife.inscribed = { itemId, trigger };
  const when = PAPER_TRIGGERS.find((x) => x.id === trigger)!.text;
  g.log(`📜 ${ITEMS[itemId].name} is inscribed on your body, to fire ${when}.${old ? ` The ${ITEMS[old.itemId]?.name ?? 'old one'} under it burns away.` : ''}`, 'info');
  g.invalidate();
  return true;
}

/** The inscription fires if this is what sets it off: its talisman, spent. */
export function takeInscription(state: GameState, trigger: PaperTrigger): string | null {
  const ins = state.raceLife.inscribed;
  if (raceOf(state).id !== 'paper' || !ins || ins.trigger !== trigger) return null;
  state.raceLife.inscribed = null;
  addStat(state, 'inscriptionsFired');
  return ins.itemId;
}

/** Whether a storm's first bolt meets an inscribed warding talisman (read, not spent). */
export function stormInscribed(state: GameState): boolean {
  return raceOf(state).id === 'paper' && state.raceLife.inscribed?.trigger === 'storm';
}

// ── Awakened Artifact ────────────────────────────────────────────────────────────────────────────

export const VESSELS: { id: VesselKind; name: string; gift: (step: number) => string }[] = [
  { id: 'sword', name: 'Sword', gift: (n) => `+${RACE_NUMBERS.swordCritPct * n}% crit chance and +${RACE_NUMBERS.swordAttackPct * n}% attack` },
  { id: 'bell', name: 'Bell', gift: (n) => `once a fight it breaks a foe's wind-up and stuns it ${(RACE_NUMBERS.bellStunSec * n).toFixed(1)} s` },
  { id: 'mirror', name: 'Mirror', gift: (n) => `turns ${RACE_NUMBERS.mirrorPct * n}% of each soul blow back on the foe` },
  { id: 'cauldron', name: 'Cauldron', gift: (n) => `${RACE_NUMBERS.cauldronPct * n}% that a pill comes out a grade finer` },
];

/** The reforging step of the vessel, if it is this one (any, with no kind given). */
export function vesselStep(state: GameState, kind?: VesselKind): number {
  if (raceOf(state).id !== 'artifact' || !state.raceLife.vessel || (kind && state.raceLife.vessel !== kind)) return 0;
  return state.raceLife.vesselStep;
}

/** Choose the vessel, once a life. */
export function chooseVessel(g: GameContext, kind: VesselKind): boolean {
  const s = g.state;
  if (raceOf(s).id !== 'artifact' || s.raceLife.vessel || !VESSELS.some((v) => v.id === kind)) return false;
  s.raceLife.vessel = kind;
  s.raceLife.vesselStep = 0;
  g.log(`🔔 You remember what you were: ${an(kind)}. Reforge yourself at the forge to wake its gift.`, 'info');
  g.invalidate();
  return true;
}

/** What each step of reforging asks: a realm, spirit stones, and the smith's refined metal. */
const VESSEL_METAL = ['copper_ingot', 'iron_ingot', 'black_iron_ingot', 'frost_jade_plate', 'frost_jade_plate'];
export function reforgeCost(state: GameState): { realm: number; stones: number; itemId: string; qty: number } | null {
  const k = state.raceLife.vesselStep;
  if (k >= RACE_NUMBERS.vesselSteps) return null;
  return { realm: 2 * k, stones: 500 * Math.pow(6, k), itemId: VESSEL_METAL[k], qty: k === 4 ? 15 : 5 };
}

export function reforgeBlocker(state: GameState): string | null {
  if (raceOf(state).id !== 'artifact') return 'Only an Awakened Artifact reforges itself';
  if (!state.raceLife.vessel) return 'Choose your vessel first';
  const cost = reforgeCost(state);
  if (!cost) return 'Reforged as far as it goes';
  if (state.player.realm < cost.realm) return `Needs a higher realm`;
  if (state.spiritStones < cost.stones) return 'Not enough spirit stones';
  if (itemCount(state, cost.itemId) < cost.qty) return `Needs ${cost.qty} ${ITEMS[cost.itemId]?.name ?? cost.itemId}`;
  return null;
}

export function reforgeVessel(g: GameContext): boolean {
  const s = g.state;
  if (reforgeBlocker(s)) return false;
  const cost = reforgeCost(s)!;
  spendStones(s, cost.stones, 'Reforging');
  removeItem(s, cost.itemId, cost.qty);
  s.raceLife.vesselStep++;
  const v = VESSELS.find((x) => x.id === s.raceLife.vessel)!;
  g.log(`🔔 You reforge yourself, step ${s.raceLife.vesselStep}: the ${v.name.toLowerCase()} ${v.gift(s.raceLife.vesselStep)}.`, 'success');
  g.invalidate();
  return true;
}

/** The vessel fills a treasure slot for the life (treasures.ts). */
export function vesselTakesSlot(state: GameState): number {
  return raceOf(state).id === 'artifact' && state.raceLife.vessel ? 1 : 0;
}

/** The mirror's share of a soul blow, back on the foe (combat.ts). */
export function mirrorReturn(state: GameState, amount: number): number {
  return (amount * RACE_NUMBERS.mirrorPct * vesselStep(state, 'mirror')) / 100;
}

/** Whether the cauldron makes this pill a grade finer (skills.ts). */
export function cauldronFiner(state: GameState, rng: RngState): boolean {
  const step = vesselStep(state, 'cauldron');
  return step > 0 && chance(rng, (RACE_NUMBERS.cauldronPct * step) / 100);
}

/** The bell: once a fight, a foe's wind-up broken (tickRaceFight). */
function ringBell(g: GameContext, c: CombatState): void {
  const step = vesselStep(g.state, 'bell');
  if (!step || c.bellRung || !inWindup(c)) return;
  c.bellRung = true;
  c.enemyAttackTimer = MONSTERS[c.monsterId]?.attackIntervalSec ?? c.enemyAttackTimer;
  c.enemyStunSec = Math.max(c.enemyStunSec, RACE_NUMBERS.bellStunSec * step);
  addStat(g.state, 'blowsBroken');
  g.blow?.({ kind: 'miss', by: 'foe' });
}
