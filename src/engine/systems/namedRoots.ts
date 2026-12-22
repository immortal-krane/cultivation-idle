import {
  MAGMA_BATCHES,
  MAGMA_COOL_SEC,
  MAGMA_DAO_LEVEL,
  MAGMA_MAX_HEAT,
  MAGMA_RELEASE_COOLDOWN_SEC,
  MAGMA_RELEASE_MULT,
  MAGMA_RELEASE_PER_HEAT,
  MAGMA_SPEED_PER_HEAT,
  NAMED_ROOT_ACTIONS,
  NAMED_ROOT_BY_ID,
  NAMED_ROOTS,
  STORM_BARK,
  STORM_BARK_YIELD,
  THUNDERWOOD_FIELDS,
  THUNDERWOOD_WOOD_DAO,
  isNamedRootId,
  CHAOS_PACE_ROOTS,
  CHAOS_PURITY,
  CHAOS_STAGES,
  CHAOS_SUTRA,
  FIVE_PHASES,
  TEMPER_CAP,
  TEMPER_SEC,
  TWIN_BALANCE_STABILITY_PCT,
  TWIN_CANON,
  TWIN_LEAN_HOLD_SEC,
  TWIN_LEAN_PCT,
  TWIN_LEAN_SEC,
  WORLDSEED_EVERY_SEC,
  WORLDSEED_QTY,
  WORLDSEED_STAGE,
  WORLDSEED_STORE,
  VOID_ART_PCT,
  VOID_BANK_SHARE,
  EMBER_BAND,
  EMBER_BATCHES,
  EMBER_COOL_SEC,
  EMBER_CULTIVATION_PCT,
  EMBER_FOE,
  EMBER_MAX,
  EMBER_OVERHEAT,
  EMBER_RISE_SEC,
  EMBER_TURBULENCE_PER_MIN,
  IRON_BLOWS,
  IRON_CAP,
  IRON_POWER,
  JADEVINE_DAY_CAP_SEC,
  JADEVINE_HARVESTS,
  JADEVINE_SEC,
  MARROW_LEVEL_SEC,
  MARROW_MAX,
  MARROW_PCT,
  TIDE_EBBING_PCT,
  TIDE_MANUAL,
  TIDE_RISING_PCT,
  TIDE_SEC,
  MIRROR_WINS,
  SPRING_DAY_CAP_SEC,
  SPRING_KEEP,
  SPRING_SEC_PER_BAR,
  STEAM_WINS,
  FROST_FOE,
  THUNDERLINE_DAO,
  THUNDERLINE_FOE,
  ORIGIN_MATCH_MULT,
  STAR_SWITCH_SEC,
  STARFALL_RANK,
  STARFALL_SHARE,
  THREAD_BROKEN_PCT,
  THREAD_KEPT_PCT,
  THREAD_KEPT_SEC,
  YELLOW_MAX,
  YELLOW_PCT,
  VOID_REALM,
  type NamedRootDef,
  type NamedRootId,
} from '../../data/namedRoots';
import { ITEMS } from '../../data/items';
import { REALMS } from '../../data/realms';
import { BASE_ELEMENTS, ELEMENT_INFO } from '../../data/roots';
import { MANUALS } from '../../data/manuals';
import type { BaseElement, Modifier, MonsterDef } from '../../data/types';
import { REGION_GOODS, STEP_GOODS_LEVEL } from '../../data/worldGrowth';
import { addStat, type GameContext, type GameState, type PlotState, type SpiritRoot } from '../state';
import { rewrittenRoot } from './beyond';
import { randInt } from '../rng';
import { elementBase, masteredElements, rootCount, rootMultiplier } from './character';
import { daoLevel } from './dao';
import { addItem } from './inventory';
import { goodsAt, worldDev, worldName, worldStage } from './worldGrowth';
import { CROP_BY_ID } from '../../data/farming';
import { CONSTELLATIONS } from '../../data/divination';
import { foeKind } from '../../data/blowNatures';
import { mansionRank } from './divination';
import { MONSTERS } from '../../data/combat';
import { addCultivatedQi } from './circulation';
import { cultivationTotal } from './cultivation';
import { currentRegionId, regionName } from './place';
import { inSeclusion } from './seclusion';

// Named roots (data/namedRoots.ts). Found by a deed, kept for every life; woken by choice, one a
// life; asleep whenever the root stops holding what it needs.

/** Whether this named root has been found, in this life or one before. */
export function rootFound(state: GameState, id: NamedRootId): boolean {
  return (state.legacy.rootsFound ?? []).includes(id);
}

/** Whether the root you hold now is one this named root can wake in. */
export function holdsFor(state: GameState, id: NamedRootId, root: SpiritRoot = state.player.root): boolean {
  const held = masteredElements(root);
  switch (id) {
    case 'magma':
      return held.includes('fire') && held.includes('earth');
    case 'thunderwood':
      return held.includes('metal') && (held.includes('wood') || (root.elements.some((e) => e.element === 'lightning') && daoLevel(state, 'wood') >= THUNDERWOOD_WOOD_DAO));
    case 'chaos':
      return held.length === BASE_ELEMENTS.length && root.elements.every((e) => e.purity >= CHAOS_PURITY);
    case 'twin':
      return held.includes('fire') && held.includes('water');
    case 'worldseed':
    case 'void':
      return true;
    case 'emberheart':
      return held.includes('fire');
    case 'marrow':
      return held.includes('earth');
    case 'jadevine':
      return held.includes('wood');
    case 'blackIron':
      return held.includes('metal');
    case 'tidal':
      return held.includes('water');
    case 'steamVeil':
      return held.includes('fire') && held.includes('water');
    case 'deepfrost':
      return held.includes('water') && held.includes('earth');
    case 'mirrorLake':
      return held.includes('water') && held.includes('metal');
    case 'witheredSpring':
      return held.includes('wood');
    case 'primordial':
      return held.length === BASE_ELEMENTS.length;
    case 'starfall':
    case 'karmicThread':
    case 'yellowSprings':
    case 'returningOrigin':
      return true;
    case 'thunderline': {
      const has = (el: string) => root.elements.some((e) => e.element === el);
      return (
        (held.includes('metal') && held.includes('wood')) ||
        (has('lightning') && daoLevel(state, 'wind') >= THUNDERLINE_DAO) ||
        (has('wind') && daoLevel(state, 'lightning') >= THUNDERLINE_DAO)
      );
    }
  }
}

/** Whether the root holds all five base elements, whatever their purity. */
function holdsFive(root: SpiritRoot): boolean {
  return masteredElements(root).length === BASE_ELEMENTS.length;
}

/** The woken named root a fate rewrite of the root would put to sleep, or null (systems/beyond.ts, rewrittenRoot). */
export function sleepsOnRewrite(state: GameState): NamedRootDef | null {
  const id = wokenRoot(state);
  const next = rewrittenRoot(state.player.root);
  return id && next && holdsFor(state, id) && !holdsFor(state, id, next) ? NAMED_ROOT_BY_ID[id] : null;
}

/** The named root woken this life, whether or not it is awake right now. */
export function wokenRoot(state: GameState): NamedRootId | null {
  const id = state.rootLife?.named;
  return isNamedRootId(id) ? id : null;
}

/** Whether this named root is working now: woken this life, and the root still holds what it needs. */
export function namedRootActive(state: GameState, id: NamedRootId): boolean {
  return wokenRoot(state) === id && holdsFor(state, id);
}

/** What is still to do for a deed, as clauses; none once it can be found. */
function deedSteps(state: GameState, def: NamedRootDef): string[] {
  const steps: string[] = [];
  if (def.id === 'chaos') return chaosSteps(state);
  if (!holdsFor(state, def.id)) steps.push(`hold ${def.needs}`);
  if (def.id === 'magma') {
    const level = daoLevel(state, 'magma');
    if (level < MAGMA_DAO_LEVEL) steps.push(`raise the Dao of Magma (${level} of ${MAGMA_DAO_LEVEL})`);
    const batches = state.stats.forgedBatches ?? 0;
    if (batches < MAGMA_BATCHES) steps.push(`forge ${MAGMA_BATCHES - batches} more batches`);
  }
  if (state.player.realm < def.realm) steps.push(`reach ${REALMS[def.realm].name}`);
  if (def.id === 'thunderwood') steps.push('stand through a storm with a field planted');
  if (def.id === 'twin') {
    if (!state.rootLife?.fireStage) steps.push('stabilize a level or settle a new realm under a fire method');
    if (!state.rootLife?.waterStage) steps.push('stabilize a level or settle a new realm under a water method');
  }
  if (def.id === 'worldseed' && !habitableWorlds(state).length) steps.push('grow a world you lit to Habitable');
  if (def.id === 'void') steps.push('defeat the guardian at the bottom of the Sunken Sutra Library');
  const r = state.rootLife;
  if (def.id === 'emberheart') {
    const brewed = state.stats.alchemyBatches ?? 0;
    if (brewed < EMBER_BATCHES) steps.push(`brew ${EMBER_BATCHES - brewed} more batches of pills whole`);
    if (!r?.salamander) steps.push(`defeat the ${MONSTERS[EMBER_FOE]?.name ?? 'Salamander King'} at ${REALMS[def.realm].name} or later`);
  }
  if (def.id === 'marrow') steps.push('finish a term of seclusion');
  if (def.id === 'jadevine') {
    const best = Math.max(0, ...Object.values(r?.vine ?? {}));
    steps.push(`harvest the same crop ${JADEVINE_HARVESTS} times (${best} of ${JADEVINE_HARVESTS} so far)`);
  }
  if (def.id === 'blackIron') steps.push(`take ${IRON_BLOWS - (r?.ironBlows ?? 0)} more blows in Mountain stance`);
  if (def.id === 'tidal') steps.push(`meditate a full tide of two hours under the ${MANUALS[TIDE_MANUAL].name}`);
  if (def.id === 'steamVeil') steps.push(`win ${STEAM_WINS - (r?.steamWins ?? 0)} more fights in which you make Steam (water on a kindled foe)`);
  if (def.id === 'deepfrost') steps.push(`defeat the ${MONSTERS[FROST_FOE]?.name ?? 'Frostpeak Wyrm'}`);
  if (def.id === 'mirrorLake') steps.push(`beat a boss or named foe ${MIRROR_WINS - (r?.mirrorWins ?? 0)} more times, having beaten it before (it must land a blow on you)`);
  if (def.id === 'witheredSpring') steps.push('win a fight after falling below 15% vitality in it');
  if (def.id === 'thunderline') steps.push(`defeat the ${MONSTERS[THUNDERLINE_FOE]?.name ?? 'Thunder Roc'}`);
  if (def.id === 'primordial') steps.push('close the cycle in one fight: cast arts of four different elements among Wood, Fire, Earth, Metal and Water, then one more');
  if (def.id === 'starfall' && !bestMansion(state)) steps.push(`attune a mansion to rank ${STARFALL_RANK}`);
  if (def.id === 'karmicThread') steps.push('answer a companion’s ask before its time runs out');
  if (def.id === 'yellowSprings') steps.push('open the grave of one of your past lives');
  if (def.id === 'returningOrigin') {
    if (state.legacy.lives < 1) steps.push('live a second life');
    else if (!carriedElements(state).length) steps.push('hold a root missing an element you held at Nascent Soul in a former life');
  }
  return steps;
}

/** "a Wood foe", "an Earth foe". */
const foeWord = (el: BaseElement) => `${/^[AEIOU]/.test(ELEMENT_INFO[el].name) ? 'an' : 'a'} ${ELEMENT_INFO[el].name} foe`;
const capital = (s: string) => `${s[0].toUpperCase()}${s.slice(1)}`;

/** What is left of the Chaos deed: purity, realm, the Sutra, its three stages, and the five phases. */
function chaosSteps(state: GameState): string[] {
  const root = state.player.root;
  if (!holdsFive(root)) return ['hold all five elements'];
  const steps: string[] = [];
  const low = root.elements.filter((e) => e.purity < CHAOS_PURITY);
  if (low.length) steps.push(`temper ${low.map((e) => `${ELEMENT_INFO[e.element].name} (${e.purity} of ${CHAOS_PURITY})`).join(', ')}`);
  if (state.player.realm < 4) steps.push(`reach ${REALMS[4].name}`);
  const sutra = MANUALS[CHAOS_SUTRA].name;
  if (!state.player.learnedManuals.includes(CHAOS_SUTRA)) steps.push(`learn the ${sutra}`);
  const stages = state.rootLife?.sutraStages ?? 0;
  if (stages < CHAOS_STAGES) steps.push(`settle ${CHAOS_STAGES - stages} more ${CHAOS_STAGES - stages === 1 ? 'stage' : 'stages'} circulating it`);
  const phases = state.rootLife?.phases ?? 0;
  if (phases < FIVE_PHASES.length) steps.push(`hunt the five phases in order (${phases} of 5, next ${foeWord(FIVE_PHASES[phases])})`);
  return steps;
}

const sentence = (clauses: string[]) => {
  const text = clauses.join(', and ');
  return text ? `${text[0].toUpperCase()}${text.slice(1)}.` : '';
};

export interface NamedRootProgress {
  def: NamedRootDef;
  found: boolean;
  /** Woken this life. */
  woken: boolean;
  /** Woken, and the root holds what it needs. */
  active: boolean;
  /** Why it cannot be woken now, or null when it can (only for a found root). */
  blocker: string | null;
  /** The next step: the deed before it is found, what wakes it after. */
  next: string;
}

/** Why a found named root cannot be woken now, or null. */
export function awakenBlocker(state: GameState, id: NamedRootId): string | null {
  const def = NAMED_ROOT_BY_ID[id];
  if (!rootFound(state, id)) return 'Not found yet';
  const woken = wokenRoot(state);
  if (woken === id) return 'Already awake';
  if (woken) return `Your ${NAMED_ROOT_BY_ID[woken].name} is this life’s named root`;
  if (!holdsFor(state, id)) return `Your root does not hold ${def.needs}`;
  if (state.player.realm < def.realm) return `Reach ${REALMS[def.realm].name}`;
  return null;
}

/** Every named root, with where you stand. */
export function namedRootProgress(state: GameState): NamedRootProgress[] {
  return NAMED_ROOTS.map((def) => {
    const found = rootFound(state, def.id);
    const woken = wokenRoot(state) === def.id;
    const blocker = found ? awakenBlocker(state, def.id) : null;
    const next = !found ? sentence(deedSteps(state, def)) : woken ? (holdsFor(state, def.id) ? '' : `Asleep: your root no longer holds ${def.needs}.`) : blocker ? `${blocker}.` : 'Ready to wake.';
    return { def, found, woken, active: woken && holdsFor(state, def.id), blocker, next };
  });
}

/** Marks a named root found, with a line in the Chronicle. Returns whether it was new. */
export function findNamedRoot(g: GameContext, id: NamedRootId): boolean {
  const s = g.state;
  if (rootFound(s, id)) return false;
  (s.legacy.rootsFound ??= []).push(id);
  addStat(s, 'namedRootsFound');
  const def = NAMED_ROOT_BY_ID[id];
  g.log(`${def.icon} Something in your root stirs: the ${def.name}. It is yours to wake, in this life or any after. See your root on the Character page.`, 'realm');
  g.invalidate();
  return true;
}

/** Wakes a found named root for this life. One a life, and it cannot be undone. */
export function awakenNamedRoot(g: GameContext, id: NamedRootId): boolean {
  const s = g.state;
  if (!isNamedRootId(id) || awakenBlocker(s, id)) return false;
  s.rootLife.named = id;
  s.rootLife.heat = 0;
  s.rootLife.releaseAt = 0;
  const def = NAMED_ROOT_BY_ID[id];
  g.log(`${def.icon} Your root wakes as the ${def.name}. ${def.effect}`, 'realm');
  g.invalidate();
  return true;
}

/** Deeds found by reaching them rather than at a moment: the Magma Root. Safe to call at any time. */
export function checkNamedRoots(g: GameContext): void {
  const s = g.state;
  if (!s.created) return;
  recordOrigin(s);
  for (const id of ['magma', 'chaos', 'twin', 'worldseed', 'emberheart', 'starfall', 'returningOrigin'] as const) if (!rootFound(s, id) && !deedSteps(s, NAMED_ROOT_BY_ID[id]).length) findNamedRoot(g, id);
  tickNamedRoots(g);
}

/**
 * What an awake root does as world time passes: a lean that ends, the Worldseed's goods, the Emberheart's heat,
 * the Mountain Marrow's levels, the tide's turn and a star or thread lit. Every step of the game's time
 * (Game.step), so time away and simulated time count as played time does.
 */
export function tickNamedRoots(g: GameContext): void {
  if (!g.state.created || !g.state.rootLife) return;
  endLean(g);
  deliverWorldseed(g);
  emberTick(g);
  marrowTick(g);
  tidePhaseTick(g);
  lightTick(g);
}

// ── Magma ────────────────────────────────────────────────────────────────────────────────────────

/** Steps of heat now: what the forge left, less a step for every MAGMA_COOL_SEC it has been cold. */
export function magmaHeat(state: GameState): number {
  if (!namedRootActive(state, 'magma')) return 0;
  const cold = Math.floor(Math.max(0, state.time.worldSec - state.rootLife.heatAt) / MAGMA_COOL_SEC);
  return Math.max(0, state.rootLife.heat - cold);
}

/** Forging speed from the heat, %. */
export function magmaForgeSpeedPct(state: GameState): number {
  return magmaHeat(state) * MAGMA_SPEED_PER_HEAT;
}

/** A forging batch has left the forge whole: counted for the deed, and a step of heat. */
export function onForged(g: GameContext): void {
  const s = g.state;
  addStat(s, 'forgedBatches');
  if (!namedRootActive(s, 'magma')) return;
  s.rootLife.heat = Math.min(MAGMA_MAX_HEAT, magmaHeat(s) + 1);
  s.rootLife.heatAt = s.time.worldSec;
}

/** Whether the next plain strike lets the heat out. */
export function magmaReleaseReady(state: GameState): boolean {
  return namedRootActive(state, 'magma') && state.time.worldSec >= state.rootLife.releaseAt;
}

/** A plain strike that lets the heat out: how much harder it lands. Spends the heat; 1 when not ready. */
export function magmaRelease(g: GameContext): number {
  const s = g.state;
  if (!magmaReleaseReady(s)) return 1;
  const heat = magmaHeat(s);
  s.rootLife.heat = 0;
  s.rootLife.releaseAt = s.time.worldSec + MAGMA_RELEASE_COOLDOWN_SEC;
  return MAGMA_RELEASE_MULT + MAGMA_RELEASE_PER_HEAT * heat;
}

// ── Thunderwood ──────────────────────────────────────────────────────────────────────────────────

function plantedFields(state: GameState): PlotState[] {
  return state.farming.plots.filter((p) => !!p.crop);
}

/** A storm stood through: the Thunderwood Root's deed, and its charge once awake. */
export function onStormStood(g: GameContext, targetRealm: number): void {
  const s = g.state;
  const def = NAMED_ROOT_BY_ID.thunderwood;
  const planted = plantedFields(s);
  if (!rootFound(s, 'thunderwood') && targetRealm >= def.realm && holdsFor(s, 'thunderwood') && planted.length) findNamedRoot(g, 'thunderwood');
  if (!namedRootActive(s, 'thunderwood')) return;
  const charged = planted.filter((p) => !p.storm).slice(0, THUNDERWOOD_FIELDS);
  for (const p of charged) p.storm = true;
  if (charged.length) g.log(`🌩️ The lightning runs down into ${charged.length === 1 ? 'a field' : `${charged.length} fields`}: the next harvest there will be storm-touched.`, 'success');
}

/** A field brought in: a charged one gives Storm-Touched Bark, and the first teaches its two recipes. */
export function onHarvested(g: GameContext, plot: PlotState): void {
  const s = g.state;
  vineHarvest(g, plot);
  if (!plot.storm) return;
  const qty = randInt(s.rng, STORM_BARK_YIELD[0], STORM_BARK_YIELD[1]);
  addItem(s, STORM_BARK, qty);
  g.log(`🪵 The field gives up ${qty} ${ITEMS[STORM_BARK].name}.`, 'loot');
  const found = (s.legacy.hiddenFound ??= []);
  const fresh = NAMED_ROOT_ACTIONS.filter((a) => !found.includes(a.id));
  if (!fresh.length) return;
  found.push(...fresh.map((a) => a.id));
  g.log(`📜 The bark teaches its own use: ${fresh.map((a) => a.name).join(' and ')}. Yours in every life.`, 'craft');
}

// ── Chaos ────────────────────────────────────────────────────────────────────────────────────────

/** Whether a Chaos Root is awake now. */
export const chaosActive = (state: GameState) => namedRootActive(state, 'chaos');

/** How many roots cultivation and a breakthrough count: three for an awake Chaos Root, else the root's own. */
export function paceRoots(state: GameState): number {
  return chaosActive(state) ? CHAOS_PACE_ROOTS : rootCount(state.player.root);
}

/** Cultivation speed from the root, as this life has it (data/roots.ts, rootPace; an awake Chaos Root's three). */
export function rootPaceFor(state: GameState): number {
  return rootMultiplier(state.player.root, paceRoots(state));
}

/** Whether you circulate the Five Elements Sutra with every element it asks for held. */
function sutraHeld(state: GameState): boolean {
  const held = new Set(masteredElements(state.player.root));
  return state.player.manual === CHAOS_SUTRA && (MANUALS[CHAOS_SUTRA].elements ?? []).every((e) => held.has(e));
}

/** A stage settled in meditation (systems/circulation.ts): one toward the Chaos deed, if it was under the Sutra. */
export function onStageSettled(g: GameContext): void {
  const s = g.state;
  if (sutraHeld(s)) s.rootLife.sutraStages++;
  onBaseSteadied(g);
}

/**
 * A base brought to full: a level stabilized (the last one too) or a new realm settled. The Yin–Yang
 * Twin's deed wants one under each side, at Core Formation or later, holding both.
 */
export function onBaseSteadied(g: GameContext): void {
  const s = g.state;
  const side = twinSideOf(s.player.manual);
  if ((side === 'fire' || side === 'water') && s.player.realm >= NAMED_ROOT_BY_ID.twin.realm && holdsFor(s, 'twin')) {
    if (side === 'fire') s.rootLife.fireStage = true;
    else s.rootLife.waterStage = true;
  }
}

/** The element tempering raises next: the weakest under the cap, or null. */
export function temperTarget(state: GameState): BaseElement | null {
  if (!sutraHeld(state)) return null;
  const weakest = [...state.player.root.elements].sort((a, b) => a.purity - b.purity)[0];
  return weakest && weakest.purity < TEMPER_CAP ? elementBase(weakest.element) : null;
}

/** Meditating under the Sutra tempers the weakest element, a point every TEMPER_SEC, up to TEMPER_CAP. */
export function temperRoot(g: GameContext, dt: number): void {
  const s = g.state;
  if (!temperTarget(s)) return;
  s.rootLife.temperSec += dt;
  while (s.rootLife.temperSec >= TEMPER_SEC) {
    s.rootLife.temperSec -= TEMPER_SEC;
    const weakest = [...s.player.root.elements].sort((a, b) => a.purity - b.purity)[0];
    if (!weakest || weakest.purity >= TEMPER_CAP) break;
    weakest.purity++;
    if (weakest.purity === CHAOS_PURITY && s.player.root.elements.every((e) => e.purity >= CHAOS_PURITY)) {
      g.log(`☯ Every element of your root now stands at ${CHAOS_PURITY} purity or more. The five are close to even.`, 'realm');
    }
  }
}

/** A foe felled (systems/combat.ts): the next of the five phases, in order, or the hunt starts over. */
export function onFoeFelled(g: GameContext, m: MonsterDef): void {
  const s = g.state;
  // The Emberheart Root's foe (data/namedRoots.ts).
  if (m.id === EMBER_FOE && s.player.realm >= NAMED_ROOT_BY_ID.emberheart.realm) s.rootLife.salamander = true;
  // The Deepfrost and Thunderline Roots' foes.
  if (m.id === FROST_FOE && s.player.realm >= NAMED_ROOT_BY_ID.deepfrost.realm && holdsFor(s, 'deepfrost')) findNamedRoot(g, 'deepfrost');
  if (m.id === THUNDERLINE_FOE && s.player.realm >= NAMED_ROOT_BY_ID.thunderline.realm && holdsFor(s, 'thunderline')) findNamedRoot(g, 'thunderline');
  // The dead put down: a stack of the Yellow Springs.
  if (foeKind(m).body === 'dead') addYellowStack(g);
  const p = s.player;
  const phases = s.rootLife.phases;
  if (phases >= FIVE_PHASES.length || p.realm < 4 || !holdsFive(p.root) || !m.element) return;
  const el = m.element as BaseElement;
  // Only the five phases count; ice, lightning and wind foes neither help nor break the hunt.
  if (!FIVE_PHASES.includes(el)) return;
  if (m.realm < p.realm - 1) return;
  if (el === FIVE_PHASES[phases]) {
    s.rootLife.phases++;
    const next = FIVE_PHASES[s.rootLife.phases];
    g.log(
      next
        ? `☯ The ${ELEMENT_INFO[el].name} phase falls to you. Next in the cycle: ${foeWord(next)}.`
        : '☯ The fifth phase falls, and the cycle closes: Wood, Fire, Earth, Metal, Water.',
      'success',
    );
    return;
  }
  const again = el === FIVE_PHASES[0] ? 1 : 0;
  if (phases > 0 && again !== phases) g.log(`☯ ${capital(foeWord(el))} out of turn breaks the cycle. ${again ? 'It begins again from Wood.' : 'Begin again with a Wood foe.'}`, 'warning');
  s.rootLife.phases = again;
}

// ── Yin–Yang Twin ────────────────────────────────────────────────────────────────────────────────

export type TwinSide = 'fire' | 'water' | 'both';

/** Which side of the pair a method is: a fire method, a water method, the Dual Canon (both), or none. */
export function twinSideOf(manualId: string | null | undefined): TwinSide | null {
  if (!manualId) return null;
  if (manualId === TWIN_CANON) return 'both';
  const m = MANUALS[manualId];
  if (!m) return null;
  const els = m.element ? [m.element] : (m.elements ?? []);
  if (els.length !== 1) return null;
  return els[0] === 'fire' ? 'fire' : els[0] === 'water' ? 'water' : null;
}

/** Whether a switch between these two methods is free: an awake Twin Root, both in the pair. */
export function twinFreeSwitch(state: GameState, from: string | null | undefined, to: string): boolean {
  return namedRootActive(state, 'twin') && twinSideOf(from) !== null && twinSideOf(to) !== null;
}

/** The side you lean to now, or null while in balance. */
export function twinLean(state: GameState): 'fire' | 'water' | null {
  if (!namedRootActive(state, 'twin')) return null;
  const r = state.rootLife;
  return r.lean && (!r.leanUntil || state.time.worldSec < r.leanUntil) ? r.lean : null;
}

/** Meditating on one side: six hours there leans you to it (systems/circulation.ts). */
export function twinTick(g: GameContext, dt: number): void {
  const s = g.state;
  if (!namedRootActive(s, 'twin')) return;
  const r = s.rootLife;
  const side = twinSideOf(s.player.manual);
  const one = side === 'fire' || side === 'water' ? side : null;
  if (one !== r.twinSide) {
    r.twinSide = one;
    r.twinSec = 0;
  }
  if (!one) return;
  r.twinSec += dt;
  if (r.twinSec >= TWIN_LEAN_SEC && (r.lean !== one || r.leanUntil)) {
    r.lean = one;
    r.leanUntil = 0;
    g.log(`☯ Six hours on the ${one} side and your root leans to it: ${one} methods run ${TWIN_LEAN_PCT}% faster, the other side’s ${TWIN_LEAN_PCT}% slower, until two hours after you change.`, 'info');
    g.invalidate();
  }
}

/** A method changed (Game.setManual): leaving the side you lean to starts the two hours; coming back stops them. */
export function onManualChanged(g: GameContext, manualId: string): void {
  const s = g.state;
  const r = s.rootLife;
  if (!namedRootActive(s, 'twin') || !twinLean(s)) return;
  r.twinSide = null;
  r.twinSec = 0;
  if (twinSideOf(manualId) === r.lean) r.leanUntil = 0;
  else if (!r.leanUntil) r.leanUntil = s.time.worldSec + TWIN_LEAN_HOLD_SEC;
  g.invalidate();
}

/** A lean whose two hours have run out lets go. */
function endLean(g: GameContext): void {
  const r = g.state.rootLife;
  if (!r?.lean || !r.leanUntil || g.state.time.worldSec < r.leanUntil) return;
  r.lean = null;
  r.leanUntil = 0;
  g.log('☯ Your root comes back into balance.', 'info');
  g.invalidate();
}

/** What an awake Twin Root gives now (engine/modifiers.ts): steadier in balance, faster or slower when leaning. */
export function twinSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  if (!namedRootActive(state, 'twin')) return [];
  const side = twinSideOf(state.player.manual);
  const lean = twinLean(state);
  const mods: Modifier[] = [];
  if (side === 'both' || !lean) mods.push({ key: 'stabilityPct', value: TWIN_BALANCE_STABILITY_PCT });
  if (lean && (side === 'fire' || side === 'water')) mods.push({ key: 'cultivationPct', value: side === lean ? TWIN_LEAN_PCT : -TWIN_LEAN_PCT });
  return mods.length ? [{ source: `Yin–Yang Twin Root${lean ? ` (leaning ${lean})` : ' (in balance)'}`, modifiers: mods }] : [];
}

// ── Worldseed ────────────────────────────────────────────────────────────────────────────────────

/** Your worlds grown to Habitable or beyond, by key. */
export function habitableWorlds(state: GameState): string[] {
  return Object.keys(state.legacy.worlds ?? {}).filter((k) => worldStage(state, k) >= WORLDSEED_STAGE);
}

/** The world an awake Worldseed Root is bound to, or null. */
export function seedWorld(state: GameState): string | null {
  const k = namedRootActive(state, 'worldseed') ? state.rootLife.seedWorld : null;
  return k && worldStage(state, k) >= WORLDSEED_STAGE ? k : null;
}

/** What one delivery from a world is: the region's goods at its stage, and how many. */
export function worldseedGoods(state: GameState, key: string): { itemId: string; qty: number } {
  const stage = worldStage(state, key);
  const skill = REGION_GOODS[worldDev(state, key)?.region ?? ''] ?? 'mining';
  return { itemId: goodsAt(skill, STEP_GOODS_LEVEL[Math.min(stage, STEP_GOODS_LEVEL.length - 1)]), qty: WORLDSEED_QTY[Math.min(stage, 4)] ?? 0 };
}

/** Binds an awake Worldseed Root to a world grown to Habitable. Changing the world starts its two hours over. */
export function bindWorldseed(g: GameContext, key: string): boolean {
  const s = g.state;
  if (!namedRootActive(s, 'worldseed') || worldStage(s, key) < WORLDSEED_STAGE || s.rootLife.seedWorld === key) return false;
  s.rootLife.seedWorld = key;
  s.rootLife.seedAt = s.time.worldSec;
  g.log(`🌱 Your root puts a thread of itself into ${worldName(key)}. It will send you its goods every two hours.`, 'success');
  g.invalidate();
  return true;
}

/** Every two hours the bound world sends its goods; at most WORLDSEED_STORE deliveries wait. */
function deliverWorldseed(g: GameContext): void {
  const s = g.state;
  const key = seedWorld(s);
  if (!key) return;
  const due = Math.floor((s.time.worldSec - s.rootLife.seedAt) / WORLDSEED_EVERY_SEC);
  if (due < 1) return;
  const n = Math.min(due, WORLDSEED_STORE);
  s.rootLife.seedAt = due > WORLDSEED_STORE ? s.time.worldSec : s.rootLife.seedAt + due * WORLDSEED_EVERY_SEC;
  const { itemId, qty } = worldseedGoods(s, key);
  if (!qty) return;
  addItem(s, itemId, qty * n);
  g.log(`🌱 ${worldName(key)} sends you ${qty * n} ${ITEMS[itemId]?.name ?? itemId}.`, 'loot');
}

// ── Void ─────────────────────────────────────────────────────────────────────────────────────────

/** The named root that changes how a method matches your root, if awake: Chaos or Void (systems/cultivation.ts). */
/** The element an awake Returning Origin Root carries back for matching methods, or null (systems/cultivation.ts). */
export function originElement(state: GameState): BaseElement | null {
  const el = namedRootActive(state, 'returningOrigin') ? state.rootLife.originEl : null;
  return el && carriedElements(state).includes(el as BaseElement) ? (el as BaseElement) : null;
}

export function compatRoot(state: GameState): 'chaos' | 'void' | null {
  return namedRootActive(state, 'chaos') ? 'chaos' : namedRootActive(state, 'void') ? 'void' : null;
}

/** A secret realm's guardian beaten (systems/secretRealm.ts): the Sunken Sutra Library's finds the Void Root. */
export function onGuardianFelled(g: GameContext, realmId: string): void {
  if (realmId === VOID_REALM && g.state.player.realm >= NAMED_ROOT_BY_ID.void.realm) findNamedRoot(g, 'void');
}

/** Qi banked in the void now. */
export function voidQi(state: GameState): number {
  return namedRootActive(state, 'void') ? state.rootLife.voidQi : 0;
}

/** A fight won (systems/combat.ts): a quarter of the qi left unspent sinks into the void, up to one full bar. */
export function bankVoid(g: GameContext, maxQi: number): void {
  const s = g.state;
  if (!namedRootActive(s, 'void') || maxQi <= 0) return;
  s.rootLife.voidQi = Math.min(maxQi, s.rootLife.voidQi + Math.max(0, s.player.qi) * VOID_BANK_SHARE);
}

/**
 * An art about to be paid for (systems/combat.ts): the void pays first, into your qi, before your own is spent.
 * Returns how much harder the art strikes: VOID_ART_PCT when the void paid all of it, else nothing.
 */
export function drawVoid(g: GameContext, cost: number): number {
  const s = g.state;
  const bank = voidQi(s);
  if (cost <= 0 || bank <= 0) return 1;
  const took = Math.min(cost, bank);
  s.rootLife.voidQi = bank - took;
  s.player.qi += took;
  return took >= cost ? 1 + VOID_ART_PCT / 100 : 1;
}

// ── Everything a named root gives as modifiers ──────────────────────────────────────────────────

/** What the awake named root gives now, as modifiers (engine/modifiers.ts). */
export function namedRootSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  return [...twinSources(state), ...emberSources(state), ...marrowSources(state), ...tideSources(state), ...starSources(state), ...threadSources(state), ...yellowSources(state)];
}

// ── Emberheart ───────────────────────────────────────────────────────────────────────────────────

const onFireSide = (state: GameState) => state.action?.type === 'meditate' && twinSideOf(state.player.manual) === 'fire';
const inEmberBand = (heat: number) => heat >= EMBER_BAND[0] && heat <= EMBER_BAND[1];

/** Heat now. */
export function emberHeat(state: GameState): number {
  return namedRootActive(state, 'emberheart') ? state.rootLife.emberHeat : 0;
}

/** Fire meditation stokes the heat (past the band only at a forceful pace), anything else cools it; past EMBER_OVERHEAT it adds turbulence. */
function emberTick(g: GameContext): void {
  const s = g.state;
  const r = s.rootLife;
  if (!r) return;
  const now = s.time.worldSec;
  const dt = r.emberAt < 0 ? 0 : Math.max(0, now - r.emberAt);
  r.emberAt = now;
  if (!namedRootActive(s, 'emberheart') || dt <= 0) return;
  const was = r.emberHeat;
  // A gentle or steady pace stokes it to the top of the band and holds it there; only a forceful one drives it past.
  const top = s.circulation.pace === 'forceful' ? EMBER_MAX : EMBER_BAND[1];
  if (!onFireSide(s)) r.emberHeat = Math.max(0, was - dt / EMBER_COOL_SEC);
  else if (was > top) r.emberHeat = Math.max(top, was - dt / EMBER_COOL_SEC);
  else r.emberHeat = Math.min(top, was + dt / EMBER_RISE_SEC);
  if (r.emberHeat > EMBER_OVERHEAT) {
    s.circulation.turbulence += (EMBER_TURBULENCE_PER_MIN * dt) / 60;
    if (was <= EMBER_OVERHEAT) g.log('🔥 Your heat climbs past 90: it overheats, and stirs your qi. Let it cool.', 'warning');
  }
  const band = inEmberBand(r.emberHeat);
  if (band !== r.emberBand) {
    r.emberBand = band;
    g.invalidate();
  }
}

function emberSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  if (!namedRootActive(state, 'emberheart') || !inEmberBand(state.rootLife.emberHeat)) return [];
  return [{ source: 'Emberheart Root (heat in the band)', modifiers: [{ key: 'cultivationPct', value: EMBER_CULTIVATION_PCT }] }];
}

/** A batch of pills brewed whole (systems/skills.ts): one toward the Emberheart's deed. */
export function onBrewed(g: GameContext): void {
  addStat(g.state, 'alchemyBatches');
}

// ── Mountain Marrow ──────────────────────────────────────────────────────────────────────────────

/** A term of seclusion carried to its end (systems/seclusion.ts): the Mountain Marrow's deed. */
export function onSeclusionDone(g: GameContext): void {
  const s = g.state;
  if (s.player.realm >= NAMED_ROOT_BY_ID.marrow.realm && holdsFor(s, 'marrow')) findNamedRoot(g, 'marrow');
}

/** A level an hour in one region, up to MARROW_MAX; each change of region loses one. */
function marrowTick(g: GameContext): void {
  const s = g.state;
  const r = s.rootLife;
  if (!r || !namedRootActive(s, 'marrow')) return;
  const here = currentRegionId(s);
  const now = s.time.worldSec;
  if (r.marrowRegion !== here) {
    if (r.marrowRegion !== null && r.marrowLevel > 0) r.marrowLevel--;
    r.marrowRegion = here;
    r.marrowAt = now;
    g.invalidate();
    return;
  }
  if (r.marrowLevel >= MARROW_MAX) {
    r.marrowAt = now;
    return;
  }
  const gained = Math.floor((now - r.marrowAt) / MARROW_LEVEL_SEC);
  if (gained < 1) return;
  r.marrowLevel = Math.min(MARROW_MAX, r.marrowLevel + gained);
  r.marrowAt += gained * MARROW_LEVEL_SEC;
  g.invalidate();
}

/** Mountain Marrow's level now. */
export function marrowLevel(state: GameState): number {
  return namedRootActive(state, 'marrow') && state.rootLife.marrowRegion === currentRegionId(state) ? state.rootLife.marrowLevel : 0;
}

/** The region it has sunk into, by name. */
export function marrowRegionName(state: GameState): string {
  return regionName(currentRegionId(state));
}

function marrowSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const level = marrowLevel(state);
  if (!level) return [];
  const mods: Modifier[] = [{ key: 'temperingPct', value: MARROW_PCT * level }];
  if (inSeclusion(state)) mods.push({ key: 'cultivationPct', value: MARROW_PCT * level });
  return [{ source: `Mountain Marrow Root (level ${level})`, modifiers: mods }];
}

// ── Jadevine ─────────────────────────────────────────────────────────────────────────────────────

const worldDay = (state: GameState) => Math.floor(state.time.worldSec / 86_400);

/** Seconds of cultivation harvests may still feed today. */
export function vineLeft(state: GameState): number {
  const r = state.rootLife;
  return Math.max(0, JADEVINE_DAY_CAP_SEC - (r.vineDay === worldDay(state) ? r.vineUsed : 0));
}

/** A harvest: counted toward the Jadevine's deed, and once awake, qi for your cultivation. */
function vineHarvest(g: GameContext, plot: PlotState): void {
  const s = g.state;
  const r = s.rootLife;
  if (!plot.crop) return;
  if (!rootFound(s, 'jadevine') && s.player.realm >= NAMED_ROOT_BY_ID.jadevine.realm && holdsFor(s, 'jadevine')) {
    const n = (r.vine[plot.crop] = (r.vine[plot.crop] ?? 0) + 1);
    if (n >= JADEVINE_HARVESTS) findNamedRoot(g, 'jadevine');
  }
  if (!namedRootActive(s, 'jadevine')) return;
  const sec = Math.min(JADEVINE_SEC, vineLeft(s));
  if (sec <= 0) return;
  if (r.vineDay !== worldDay(s)) {
    r.vineDay = worldDay(s);
    r.vineUsed = 0;
  }
  r.vineUsed += sec;
  addCultivatedQi(g, cultivationTotal(s, g.mods()) * sec);
  if (vineLeft(s) <= 0) g.log(`🌿 Your fields have fed you all they can today (${CROP_BY_ID[plot.crop]?.name ?? 'the harvest'} was the last).`, 'info');
}

// ── Black Iron ───────────────────────────────────────────────────────────────────────────────────

/** A blow taken in Mountain stance (systems/combat.ts): toward the deed, and stored once awake. */
export function onMountainBlow(g: GameContext, amount: number, maxHp: number): void {
  const s = g.state;
  const r = s.rootLife;
  if (!rootFound(s, 'blackIron') && s.player.realm >= NAMED_ROOT_BY_ID.blackIron.realm && holdsFor(s, 'blackIron')) {
    r.ironBlows++;
    if (r.ironBlows >= IRON_BLOWS) findNamedRoot(g, 'blackIron');
  }
  if (namedRootActive(s, 'blackIron')) r.ironStore = Math.min(maxHp * IRON_CAP, r.ironStore + amount);
}

/** An art or a plain strike: how much harder the stored blows make it, spending them; 1 with nothing stored. */
export function ironRelease(g: GameContext, maxHp: number): number {
  const s = g.state;
  const stored = namedRootActive(s, 'blackIron') ? s.rootLife.ironStore : 0;
  if (stored <= 0 || maxHp <= 0) return 1;
  s.rootLife.ironStore = 0;
  return 1 + IRON_POWER * Math.min(IRON_CAP, stored / maxHp);
}

// ── Tidal ────────────────────────────────────────────────────────────────────────────────────────

/** The tide's half now: 0 rising, 1 ebbing; and the minutes until it turns. */
export function tideNow(state: GameState): { ebbing: boolean; turnsInMin: number } {
  const half = TIDE_SEC / 2;
  const t = state.time.worldSec;
  return { ebbing: Math.floor(t / half) % 2 === 1, turnsInMin: Math.max(1, Math.ceil((half - (t % half)) / 60)) };
}

/** Meditating under the Moon-Tide Classic (systems/circulation.ts): a whole tide without a break finds the Tidal Root. */
export function tideTick(g: GameContext, dt: number): void {
  const s = g.state;
  const r = s.rootLife;
  if (rootFound(s, 'tidal') || s.player.manual !== TIDE_MANUAL || s.player.realm < NAMED_ROOT_BY_ID.tidal.realm || !holdsFor(s, 'tidal')) {
    r.tideSec = 0;
    return;
  }
  const now = s.time.worldSec;
  if (now - r.tideAt > 120) r.tideSec = 0;
  r.tideAt = now;
  r.tideSec += dt;
  if (r.tideSec >= TIDE_SEC) findNamedRoot(g, 'tidal');
}

/** The modifiers change when the tide turns. */
function tidePhaseTick(g: GameContext): void {
  const r = g.state.rootLife;
  if (!r || !namedRootActive(g.state, 'tidal')) return;
  const phase = tideNow(g.state).ebbing ? 1 : 0;
  if (phase === r.tidePhase) return;
  r.tidePhase = phase;
  g.invalidate();
}

function tideSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  if (!namedRootActive(state, 'tidal')) return [];
  return tideNow(state).ebbing
    ? [{ source: 'Tidal Root (ebbing)', modifiers: [{ key: 'turbulenceDecayPct', value: TIDE_EBBING_PCT }] }]
    : [{ source: 'Tidal Root (rising)', modifiers: [{ key: 'cultivationPct', value: TIDE_RISING_PCT }] }];
}

// ── Steam Veil, Mirror Lake, Withered Spring: a fight won (systems/combat.ts) ─────────────────────

/** What a won fight carried for the named roots: Steam made, a heavy blow taken, a fall below 15%, healing overflowed. */
export interface FightForRoots {
  steamMade?: boolean;
  mirrored?: boolean;
  lowHp?: boolean;
  overflow?: number;
}

/** Seconds of cultivation overflowed healing may still feed today. */
export function springLeft(state: GameState): number {
  const r = state.rootLife;
  return Math.max(0, SPRING_DAY_CAP_SEC - (r.springDay === worldDay(state) ? r.springUsed : 0));
}

export function onFightWon(g: GameContext, f: FightForRoots, maxHp: number, learns: boolean): void {
  const s = g.state;
  const r = s.rootLife;
  const realm = s.player.realm;
  if (f.steamMade && !rootFound(s, 'steamVeil') && realm >= NAMED_ROOT_BY_ID.steamVeil.realm && holdsFor(s, 'steamVeil')) {
    r.steamWins++;
    if (r.steamWins >= STEAM_WINS) findNamedRoot(g, 'steamVeil');
  }
  if (f.mirrored && learns && !rootFound(s, 'mirrorLake') && realm >= NAMED_ROOT_BY_ID.mirrorLake.realm && holdsFor(s, 'mirrorLake')) {
    r.mirrorWins++;
    if (r.mirrorWins >= MIRROR_WINS) findNamedRoot(g, 'mirrorLake');
  }
  if (f.lowHp && realm >= NAMED_ROOT_BY_ID.witheredSpring.realm && holdsFor(s, 'witheredSpring')) findNamedRoot(g, 'witheredSpring');
  if (!namedRootActive(s, 'witheredSpring') || !f.overflow || maxHp <= 0) return;
  const sec = Math.min((SPRING_KEEP * f.overflow * SPRING_SEC_PER_BAR) / maxHp, springLeft(s));
  if (sec <= 0) return;
  if (r.springDay !== worldDay(s)) {
    r.springDay = worldDay(s);
    r.springUsed = 0;
  }
  r.springUsed += sec;
  addCultivatedQi(g, cultivationTotal(s, g.mods()) * sec);
}

// ── Primordial Five-Phase ────────────────────────────────────────────────────────────────────────

/** A whole generating cycle cast in one fight (systems/combat.ts): the Primordial Five-Phase Root's deed. */
export function onPhaseCycle(g: GameContext): void {
  const s = g.state;
  if (s.player.realm >= NAMED_ROOT_BY_ID.primordial.realm && holdsFor(s, 'primordial')) findNamedRoot(g, 'primordial');
}

// ── Starfall ─────────────────────────────────────────────────────────────────────────────────────

/** Whether any mansion stands at STARFALL_RANK or more. */
function bestMansion(state: GameState): boolean {
  return CONSTELLATIONS.some((c) => c.mansions.some((m) => mansionRank(state, m.id) >= STARFALL_RANK));
}

/** The constellation an awake Starfall Root shines on now, or null (chosen, and its day passed). */
export function starNow(state: GameState): string | null {
  const r = state.rootLife;
  return namedRootActive(state, 'starfall') && r.star && state.time.worldSec >= r.starAt ? r.star : null;
}

/** Chooses the constellation: the first at once, another after a day. */
export function chooseStar(g: GameContext, id: string): boolean {
  const s = g.state;
  const r = s.rootLife;
  const star = CONSTELLATIONS.find((c) => c.id === id);
  if (!namedRootActive(s, 'starfall') || r.star === id || !star) return false;
  r.starAt = r.star ? s.time.worldSec + STAR_SWITCH_SEC : s.time.worldSec;
  r.star = id;
  const name = star.name;
  g.log(r.starAt > s.time.worldSec ? `🌠 You turn to the ${name}. Its stars will answer in a day.` : `🌠 You turn to the ${name}, and its stars answer.`, 'info');
  g.invalidate();
  return true;
}

function starSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const id = starNow(state);
  const c = id ? CONSTELLATIONS.find((x) => x.id === id) : null;
  if (!c) return [];
  const mods = c.mansions.flatMap((m) => m.perRank.map((x) => ({ key: x.key, value: x.value * mansionRank(state, m.id) * STARFALL_SHARE }))).filter((m) => m.value);
  return mods.length ? [{ source: `Starfall Root (${c.name})`, modifiers: mods }] : [];
}

// ── Karmic Thread ────────────────────────────────────────────────────────────────────────────────

/** A companion's ask answered in time (systems/companionAsks.ts): the deed, and a thread kept. */
export function onAskAnswered(g: GameContext): void {
  const s = g.state;
  if (s.player.realm >= NAMED_ROOT_BY_ID.karmicThread.realm) findNamedRoot(g, 'karmicThread');
  if (!namedRootActive(s, 'karmicThread')) return;
  s.rootLife.threadUntil = s.time.worldSec + THREAD_KEPT_SEC;
  g.log('🧵 A thread kept: your cultivation runs 10% faster for a day.', 'success');
  g.invalidate();
}

/** A companion's ask let pass (systems/companionAsks.ts): a thread broken. */
export function onAskLapsed(g: GameContext): void {
  const s = g.state;
  if (!namedRootActive(s, 'karmicThread') || s.rootLife.threadBroken) return;
  s.rootLife.threadBroken = true;
  g.log('🧵 A thread broken: your cultivation runs 5% slower until your karma next rises.', 'warning');
  g.invalidate();
}

/** Karma moved (systems/karma.ts): a rise repays a broken thread. */
export function onKarma(g: GameContext, delta: number): void {
  const r = g.state.rootLife;
  if (delta <= 0 || !r?.threadBroken) return;
  r.threadBroken = false;
  g.log('🧵 A good deed ties the broken thread again.', 'success');
  g.invalidate();
}

const threadKept = (state: GameState) => namedRootActive(state, 'karmicThread') && state.time.worldSec < state.rootLife.threadUntil;

function threadSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  if (!namedRootActive(state, 'karmicThread')) return [];
  const pct = (threadKept(state) ? THREAD_KEPT_PCT : 0) - (state.rootLife.threadBroken ? THREAD_BROKEN_PCT : 0);
  return pct ? [{ source: 'Karmic Thread Root', modifiers: [{ key: 'cultivationPct', value: pct }] }] : [];
}

// ── Yellow Springs ───────────────────────────────────────────────────────────────────────────────

/** A grave of yours opened (systems/finds.ts): the deed, and a stack. */
export function onGraveOpened(g: GameContext): void {
  if (g.state.player.realm >= NAMED_ROOT_BY_ID.yellowSprings.realm) findNamedRoot(g, 'yellowSprings');
  addYellowStack(g);
}

function addYellowStack(g: GameContext): void {
  const r = g.state.rootLife;
  if (!namedRootActive(g.state, 'yellowSprings') || r.yellowStacks >= YELLOW_MAX) return;
  r.yellowStacks++;
  g.invalidate();
}

function yellowSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const n = namedRootActive(state, 'yellowSprings') ? state.rootLife.yellowStacks : 0;
  return n ? [{ source: `Yellow Springs Root (${n} stacks)`, modifiers: [{ key: 'attackPct', value: YELLOW_PCT * n }, { key: 'soulDefensePct', value: YELLOW_PCT * n }] }] : [];
}

// ── Returning Origin ─────────────────────────────────────────────────────────────────────────────

/** Notes each element held at Nascent Soul or later, with the first life it was held in. */
function recordOrigin(s: GameState): void {
  if (s.player.realm < 4) return;
  const held = (s.legacy.originHeld ??= {});
  const life = s.legacy.lives + 1;
  for (const el of masteredElements(s.player.root)) held[el] ??= life;
}

/** Elements held at Nascent Soul in a former life that the root does not hold now. */
export function carriedElements(state: GameState): BaseElement[] {
  const life = state.legacy.lives + 1;
  const held = new Set(masteredElements(state.player.root));
  return Object.entries(state.legacy.originHeld ?? {})
    .filter(([el, at]) => at < life && !held.has(el as BaseElement))
    .map(([el]) => el as BaseElement);
}

/** Chooses the element an awake Returning Origin Root carries back. */
export function chooseOrigin(g: GameContext, el: string): boolean {
  const s = g.state;
  if (!namedRootActive(s, 'returningOrigin') || !carriedElements(s).includes(el as BaseElement) || s.rootLife.originEl === el) return false;
  s.rootLife.originEl = el;
  g.log(`🔁 Your root remembers ${ELEMENT_INFO[el as BaseElement].name}: its methods match you at ×${ORIGIN_MATCH_MULT}.`, 'success');
  g.invalidate();
  return true;
}

/** A kept thread or a chosen star changes the modifiers when its time comes. */
function lightTick(g: GameContext): void {
  const r = g.state.rootLife;
  if (!r) return;
  const star = !!starNow(g.state);
  const thread = threadKept(g.state);
  if (star === r.starLit && thread === r.threadLit) return;
  r.starLit = star;
  r.threadLit = thread;
  g.invalidate();
}

/** The button's words for carrying an element back. */
export function chooseOriginLabel(el: string, switching: boolean): string {
  const name = ELEMENT_INFO[el as BaseElement]?.name ?? el;
  return switching ? `Carry ${name} instead` : name;
}
