import { daoStillWaking } from '../systems/memory';
import type { MartialPathId, PathId } from '../../data/types';
import { MONSTERS, PATHS, REGIONS, TECHNIQUE_LIST, TECHNIQUE_SLOTS, TECHNIQUES } from '../../data/combat';
import { roleOf } from '../../data/techniqueRole';
import { TURBULENCE_WARNING } from '../../data/cycles';
import { ALL_DAO_ORDER, DAO_BARRIER_LEVELS, daoOpen, MAX_DAO_LEVEL, ownDaoRequirement, UNIQUE_DAOS, type DaoId } from '../../data/daos';
import { ITEM_LIST } from '../../data/items';
import { REALMS, realmStageName, stageRequirement } from '../../data/realms';
import type { EquipSlot, ItemDef } from '../../data/types';
import { AMMO_TIERS } from '../../data/ammo';
import { PUPPETS, puppetItemId } from '../../data/puppets';
import { Game } from '../game';
import { combatPuppetIn, combatPuppetSlots, setCombatPuppet } from '../systems/puppets';
import { createInitialState, type SpiritRoot } from '../state';
import { playerStats, toxicityThreshold } from '../stats';
import { availableRoutes } from '../systems/circulation';
import { breakthroughChance, isAtBottleneck, nextRealmAvailable } from '../systems/cultivation';
import { lordBeatenThisLife, lordNodMet, lordsAsked } from '../systems/lordNod';
import { daoRealmBlocker, highestDaoId, highestDaoLevel, isDaoAtBottleneck, ownDaoGateMet, uniqueBreakthroughPreview } from '../systems/dao';
import { addItem, itemCount, removeItem } from '../systems/inventory';
import { estimateTribulation, TALISMAN_ID } from '../systems/tribulation';
import { levelFromXp, xpForLevel } from '../xp';

// Headless balance simulation. See docs/SPEC.md (M7) §5.

/** Design pacing targets: cumulative hours to reach each realm (docs/SPEC.md ("Game design") §4.1). */
export const TARGET_HOURS: Record<number, number> = { 1: 10 / 60, 2: 10 / 60 + 1.5, 3: 10 / 60 + 1.5 + 6, 4: 10 / 60 + 1.5 + 6 + 20 };

export const SIM_ROOT: SpiritRoot = {
  grade: 'human',
  elements: [{ element: 'wood', purity: 60 }, { element: 'fire', purity: 60 }, { element: 'earth', purity: 60 }],
};

/**
 * The best healing a cultivator of each realm can make. It ran out at Spirit Severing, so from Void
 * Refinement up the "prepared" bot went into every tribulation with no healing at all; the heals of
 * the upper professions (docs/SPEC.md, "Every profession to 99") carry it to the top.
 */
const HEAL_BY_REALM = ['minor_healing_pill', 'vitality_pill', 'greater_vitality_pill', 'supreme_vitality_pill', 'lingzhi_braise', 'dragon_root_feast', 'blood_jade_rebirth_pill'];
const healFor = (realm: number) => HEAL_BY_REALM[Math.min(realm, HEAL_BY_REALM.length - 1)];
const WARDING_PILL = 'thunder_warding_pill';
/**
 * Tribulation resistance a prepared cultivator burns at the attempt, by the realm it can first make
 * them in: the Heaven-Sheltering Talisman (Talismans 76) and the Tribulation Lotus Pill (Alchemy 96).
 */
const RESIST_SUPPLIES: [item: string, realm: number][] = [
  ['heaven_sheltering_talisman', 4],
  ['tribulation_lotus_pill', 6],
  // And for the heart demon that follows the lightning from Nascent Soul on: the Heart-Calming Pill
  // (Alchemy 60) and the Heart-Mirror Talisman (Talismans 80).
  ['heart_calming_pill', 3],
  ['heart_mirror_talisman', 4],
];

/**
 * meditation, no pills, no gear upgrades: the slowest reasonable path.
 * prepared  , realm-appropriate gear, and for every attempt the realm's breakthrough pills plus tribulation supplies
 *              (warding talismans, a Thunder-Warding Pill, healing pills): a player who crafts for their breakthroughs.
 */
export type SimPolicy = 'meditation' | 'prepared';

/**
 * A discipline held for the life (docs/CHALLENGE-RUNS-PLAN.md), as the sim plays it, to measure its cost:
 * noStar        luck 0 at birth and effective luck held at 0; Hardened by misfortune still pays.
 * noStarFlat    the same, without the misfortune bonus (birth luck 50 under a fortune of nothing).
 * bareHands     no weapon, robe or treasure, ever.
 * selfTaught    only a path's innate arts, no scrolls.
 */
export type SimRule = 'noStar' | 'noStarFlat' | 'bareHands' | 'selfTaught';

export interface ProgressionResult {
  seed: number;
  policy: SimPolicy;
  hoursSimulated: number;
  /** Hours at which each realm index was reached (null if never). */
  realmHours: (number | null)[];
  stages: { realm: number; stage: number; hours: number }[];
  breakthroughAttempts: number;
  breakthroughFailures: number;
  tribulationsSurvived: number;
  tribulationsFailed: number;
  pillsUsed: number;
  daoAttempts: number;
  finalLabel: string;
  /** Where the run ended up: action, circulation phase, buffs and best Daos, for spotting walls. */
  finalDetail: string;
  /**
   * Hours spent at a full base with a breakthrough held by something else, by what held it: the
   * walls a player has to learn about (the idle audit, phase 1). Keyed "<realm>: <what held it>".
   */
  walls: Record<string, number>;
  /**
   * What the prepared bot was handed rather than made or bought (breakthrough pills, tribulation
   * supplies, Dao catalysts), by item: what a real player has to find for the same climb.
   */
  given: Record<string, number>;
  /** Fights started against a realm's lord for an immortal breakthrough, and how many were lost. */
  lordFights: number;
  lordLosses: number;
  /** Each lord fought: fights, lost, won. */
  lordTally: Record<string, { fights: number; lost: number; won: number }>;
  /** Your own Dao, if one was taken, and its level at the end. */
  ownDao: string | null;
}

export interface ProgressionOptions {
  seed?: number;
  hours: number;
  stepSec?: number;
  decideEverySec?: number;
  root?: SpiritRoot;
  manual?: string;
  /** Stop as soon as this realm is reached. */
  untilRealm?: number;
  policy?: SimPolicy;
  /** Play on from this character, a life after the first, instead of a new one. */
  game?: Game;
  /** Called on arriving in each new realm: for saving checkpoints a later run can start from. */
  onRealm?: (realm: number, game: Game) => void;
  /** A discipline the life keeps (docs/CHALLENGE-RUNS-PLAN.md). */
  rule?: SimRule;
}

/** Hold luck where a discipline puts it: called at the start and after every decision, so a new day's fortune cannot lift it. */
export function holdRule(game: Game, rule: SimRule | undefined): void {
  if (rule !== 'noStar' && rule !== 'noStarFlat') return;
  const s = game.state;
  s.player.luck = rule === 'noStar' ? 0 : 50;
  // effectiveLuck clamps at 0, so no fortune, gear or Dao can lift it.
  s.daily.fortune = -1000;
}

export function newSimGame(seed: number, root = SIM_ROOT, manual = 'azureWoodScripture', path: MartialPathId = 'jian'): Game {
  const game = new Game(createInitialState(seed, 0), 'balance-sim');
  game.createCharacter({ name: 'Simulated Disciple', root, physique: null, luck: 50, manual, path });
  // The sim never touches storage.
  game.save = () => {};
  return game;
}

/** The cheapest catalyst that works for any Dao, what a prepared player brews for a Dao Barrier. */
export function commonDaoCatalyst(): string | null {
  return ITEM_LIST.filter((i) => !i.baseId && i.daoCatalyst && !i.daoCatalyst.dao).sort((a, b) => a.sellPrice - b.sellPrice)[0]?.id ?? null;
}

/**
 * The breakthrough pill a player brings to `target`: the one made for that realm, or else the mildest that
 * works anywhere. It used to be every pill that applied, and as they were added that came to two dozen
 * before every attempt: toxicity in the tens of thousands, and odds at the floor for ever.
 */
export function breakthroughPillsFor(target: number): string[] {
  const pills = ITEM_LIST.filter((i) => !i.baseId && i.pill?.breakthroughBonus);
  const own = pills.filter((i) => i.pill!.breakthroughRealm === target);
  const any = pills.filter((i) => i.pill!.breakthroughRealm === undefined).sort((a, b) => (a.pill!.toxicity ?? 0) - (b.pill!.toxicity ?? 0));
  return (own.length ? own : any).slice(0, 1).map((i) => i.id);
}

function bestEquip(slot: EquipSlot, realm: number, filter: (i: ItemDef) => boolean = () => true): string | null {
  return (
    ITEM_LIST.filter((i) => !i.baseId && i.equip?.slot === slot && i.equip.realmReq <= realm && filter(i)).sort((a, b) => b.sellPrice - a.sellPrice)[0]?.id ?? null
  );
}

const ATTACK_ROLES = new Set(['strike', 'flurry', 'finisher', 'weaken', 'affliction', 'control']);

const COMBAT_TREASURE_KEYS = new Set(['attackFlat', 'critChancePct', 'maxHpPct', 'maxHpFlat', 'physiqueFlat']);

/**
 * Equip a cultivator the way an engaged player at this realm would be: the best common-grade sword, robe and combat
 * treasure the realm allows, sword path at ~60% of the realm's skill cap with every technique it unlocks, and healing
 * pills on auto-consume.
 */
export function gearUp(game: Game, realm: number, path: PathId = 'jian', rule?: SimRule): void {
  const s = game.state;
  // A path's own weapon; the paths that hold none (soul, spell, poison, formation) keep the sword.
  const kinds: string[] = PATHS[path].weapons?.length ? PATHS[path].weapons! : ['jian'];
  // By weapon type: the swords are named *_sword, so an id holding "jian" matched none and left the sword bare.
  const ownWeapon = (i: ItemDef) => kinds.includes(i.equip!.weaponType ?? '');
  s.equipment = {
    weapon: bestEquip('weapon', realm, ownWeapon) ?? bestEquip('weapon', realm, (i) => i.equip!.weaponType === 'jian'),
    robe: bestEquip('robe', realm),
    treasure: bestEquip('treasure', realm, (i) => i.equip!.modifiers.some((m) => COMBAT_TREASURE_KEYS.has(m.key))),
  };
  const level = Math.max(1, Math.round(REALMS[realm].skillCap * 0.6));
  if (levelFromXp(s.paths[path].xp) < level) s.paths[path].xp = xpForLevel(level);
  if (rule === 'bareHands') s.equipment = { weapon: null, robe: null, treasure: null };
  const techniques = TECHNIQUE_LIST.filter((t) => t.path === path && !t.sixPath && t.pathLevel <= level && (rule !== 'selfTaught' || t.innate)).map((t) => t.id);
  s.player.learnedTechniques = [...new Set([...s.player.learnedTechniques, ...techniques])];
  s.player.activePath = path;
  s.player.loadout = Array.from({ length: TECHNIQUE_SLOTS }, (_, i) => techniques.slice(-TECHNIQUE_SLOTS)[i] ?? null);
  // A guard, a stance or a mending art in a slot gives way to the latest attack the realm allows: the
  // staff and the fist teach mostly guards in their manuals, and the bot belted those, so it hunted at
  // half the sword's pace and read the paths as weak (idle audit, Phase 5 #16). A belt of attacks
  // already, which is every path but those few, is left as it was.
  const attacks = techniques.filter((id) => ATTACK_ROLES.has(roleOf(TECHNIQUES[id])) && (TECHNIQUES[id].realm ?? 0) <= realm);
  for (let i = 0; i < s.player.loadout.length; i++) {
    const id = s.player.loadout[i];
    if (id && ATTACK_ROLES.has(roleOf(TECHNIQUES[id]))) continue;
    const swap = [...attacks].reverse().find((a) => !s.player.loadout.includes(a));
    if (swap) s.player.loadout[i] = swap;
  }
  // The paths that fight with what they make (data/ammo.ts) carry plenty of the best made for the realm,
  // and a puppeteer fields its strongest combat puppets for the realm in every slot it has.
  const ammo = AMMO_TIERS.filter((t) => t.path === path && t.realm <= realm).sort((a, b) => b.realm - a.realm)[0];
  if (ammo && itemCount(s, ammo.id) < 500) addItem(s, ammo.id, 500 - itemCount(s, ammo.id));
  if (path === 'kuilei') {
    const combat = PUPPETS.filter((p) => p.kind === 'combat').sort((a, b) => (a.combatPower ?? 0) - (b.combatPower ?? 0));
    const pick = combat[Math.min(combat.length - 1, Math.floor((realm * combat.length) / 18))];
    for (let slot = 0; slot < combatPuppetSlots(s); slot++) {
      if (combatPuppetIn(s, slot)) continue;
      addItem(s, puppetItemId(pick.id), 1);
      setCombatPuppet(game, puppetItemId(pick.id), slot);
    }
  }
  const heal = healFor(realm);
  if (itemCount(s, heal) < 20) addItem(s, heal, 20 - itemCount(s, heal));
  s.autoHeal = { itemId: heal, thresholdPct: 50, heldDay: -1 };
  game.invalidate();
  s.player.hp = playerStats(s, game.mods()).maxHp;
}

/**
 * Stock tribulation supplies: a warding talisman for every bolt (it was five, whatever the storm,
 * against tribulations of up to 83 bolts) and a Thunder-Warding Pill. With `resist`, also burn the
 * resistance supplies the realm can make. Returns items used.
 */
export function prepareTribulation(game: Game, target: number, resist = false, given?: Record<string, number>): number {
  const give = (id: string, n: number) => {
    addItem(game.state, id, n);
    if (given && n > 0) given[id] = (given[id] ?? 0) + n;
  };
  const s = game.state;
  const bolts = REALMS[target].tribulation?.bolts ?? 0;
  const talismans = Math.max(0, bolts - itemCount(s, TALISMAN_ID));
  give(TALISMAN_ID, talismans);
  let used = talismans;
  if (!s.buffs.some((b) => b.id === 'thunderWarding')) {
    give(WARDING_PILL, 1);
    game.usePill(WARDING_PILL);
    used++;
  }
  if (resist) {
    for (const [item, realm] of RESIST_SUPPLIES) {
      if (s.player.realm < realm) continue;
      give(item, 1);
      game.usePill(item);
      used++;
    }
  }
  s.player.hp = playerStats(s, game.mods()).maxHp;
  return used;
}

/** What holds a breakthrough, in a word, from a requirement's label (systems/cultivation.ts, breakthroughChance). */
export function wallKind(label: string): string {
  if (/own Dao/.test(label)) return 'Your own Dao';
  if (/Dao at insight/.test(label)) return 'A Dao level';
  if (/lord/.test(label)) return 'A lord of your realm';
  if (/epoch/.test(label)) return 'Universe epochs';
  if (/Core steadied/.test(label)) return 'A steadied core';
  return label.split(':')[0];
}

/**
 * Work a Dao toward its next level as the bot does for a realm's Dao requirement: contemplate it, and
 * at its bottleneck try the breakthrough (with a catalyst at a barrier, prepared). Returns pills used.
 */
export function workDao(game: Game, daoId: DaoId, policy: SimPolicy, given: Record<string, number>): number {
  const s = game.state;
  if (isDaoAtBottleneck(s, daoId)) {
    const catalyst = policy === 'prepared' && DAO_BARRIER_LEVELS.includes(s.daos[daoId].level + 1) ? commonDaoCatalyst() : null;
    if (catalyst) {
      addItem(s, catalyst, 1);
      given[catalyst] = (given[catalyst] ?? 0) + 1;
    }
    game.attemptDaoBreakthrough(daoId, catalyst ? [catalyst] : []);
    if (catalyst) removeItem(s, catalyst, itemCount(s, catalyst));
    return catalyst ? 1 : 0;
  }
  const a = s.action;
  if (a?.type !== 'contemplate' || a.daoId !== daoId) game.contemplate(daoId);
  return 0;
}

/** Game time between tries at a lord that beat the bot: a day spent raising its Daos first. */
export const LORD_RETRY_SEC = 24 * 3600;

/**
 * Raise the Daos while a breakthrough is held at a full base, as players do: every Dao that can still
 * climb in this realm, the lowest first (and of those, the one nearest its next level). Players at
 * Heaven Immortal hold nearly every Dao at its ninth level, in a first life too (live saves,
 * 2026-12-05); the bot that only ever meditated held two, and lost to every lord. Returns pills used,
 * or -1 when no Dao is left to raise.
 */
export function workDaos(game: Game, policy: SimPolicy, given: Record<string, number>): number {
  const s = game.state;
  const next = ALL_DAO_ORDER.filter((id) => daoOpen(s.player.realm, id) && !daoStillWaking(s, id) && s.daos[id].level < MAX_DAO_LEVEL && s.daos[id].confusionSec <= 0 && !daoRealmBlocker(s, id)).sort(
    (a, b) => s.daos[a].level - s.daos[b].level || s.daos[b].percent - s.daos[a].percent,
  )[0];
  return next ? workDao(game, next, policy, given) : -1;
}

/**
 * The immortal realms' ask for your own Dao (data/daos.ts, ownDaoRequirement): the bot chooses the
 * Dao of its own nearest to hand (the pair of Daos with the fewest levels still to raise to Unity),
 * raises both, takes it, and comprehends it level by level. Returns pills used.
 */
function workOwnDao(game: Game, policy: SimPolicy, given: Record<string, number>): number {
  const s = game.state;
  const u = s.uniqueDao;
  if (u.id) {
    if (uniqueBreakthroughPreview(game).ready) game.attemptUniqueBreakthrough();
    else if (s.action?.type !== 'comprehendUnique') game.comprehendUnique();
    return 0;
  }
  const open = (id: DaoId) => daoOpen(s.player.realm, id) && !daoStillWaking(s, id);
  const short = (id: DaoId) => Math.max(0, MAX_DAO_LEVEL - s.daos[id].level);
  const pick = UNIQUE_DAOS.filter((d) => d.parents.every(open)).sort((x, y) => x.parents.reduce((n, p) => n + short(p), 0) - y.parents.reduce((n, p) => n + short(p), 0))[0];
  if (!pick) return 0;
  const next = pick.parents.filter((p) => short(p) > 0).sort((x, y) => short(x) - short(y))[0];
  if (!next) {
    game.takeUniqueDao(pick.id);
    return 0;
  }
  return workDao(game, next, policy, given);
}

/**
 * The bot rides the best route, pushes Dao bottlenecks when a realm demands insight, waits out injuries, and attempts
 * each breakthrough the moment the base is stable at the peak.
 */
export function simulateProgression(opts: ProgressionOptions): ProgressionResult {
  const seed = opts.seed ?? 1;
  const policy = opts.policy ?? 'meditation';
  const step = opts.stepSec ?? 1;
  const decide = opts.decideEverySec ?? 10;
  const game = opts.game ?? newSimGame(seed, opts.root, opts.manual);
  const s = game.state;
  let pillsUsed = 0;
  holdRule(game, opts.rule);
  // A life played on from a later realm keeps the gear of the realm it stands in.
  if (policy === 'prepared') gearUp(game, opts.game ? s.player.realm : 0, 'jian', opts.rule);
  game.meditate();

  const realmHours: (number | null)[] = REALMS.map((_, i) => (i === 0 ? 0 : null));
  const stages: ProgressionResult['stages'] = [{ realm: 0, stage: 0, hours: 0 }];
  let elapsed = 0;
  let last = { realm: s.player.realm, stage: s.player.stage };
  const walls: Record<string, number> = {};
  const given: Record<string, number> = {};
  let lordFights = 0;
  let lordLosses = 0;
  let lordFight: { id: string; defeats: number } | null = null;
  let lordRetryAt = 0;
  const lordTally: ProgressionResult['lordTally'] = {};

  while (elapsed < opts.hours * 3600) {
    game.simulate(decide, step);
    elapsed += decide;
    holdRule(game, opts.rule);
    if (s.legacy.ending) break;
    const hours = elapsed / 3600;

    if (s.player.realm !== last.realm || s.player.stage !== last.stage) {
      if (s.player.realm !== last.realm) {
        if (realmHours[s.player.realm] === null) realmHours[s.player.realm] = hours;
        opts.onRealm?.(s.player.realm, game);
        if (policy === 'prepared') gearUp(game, s.player.realm, 'jian', opts.rule);
      }
      stages.push({ realm: s.player.realm, stage: s.player.stage, hours });
      last = { realm: s.player.realm, stage: s.player.stage };
      if (opts.untilRealm !== undefined && s.player.realm >= opts.untilRealm) break;
    }

    // A lord fight under way: let it run until the lord falls or the bot does.
    if (lordFight) {
      // The fight is the wall too: its time counts against the lord.
      const key = `${REALMS[s.player.realm + 1]?.name}: ${wallKind('lord')}`;
      walls[key] = (walls[key] ?? 0) + decide / 3600;
      const won = lordBeatenThisLife(s);
      const lost = (s.stats.defeats ?? 0) > lordFight.defeats;
      if (!won && !lost && s.action?.type === 'combat') continue;
      if (lost && !won) {
        lordLosses++;
        lordRetryAt = elapsed + LORD_RETRY_SEC;
      }
      const tally = (lordTally[lordFight.id] ??= { fights: 0, lost: 0, won: 0 });
      tally.fights++;
      if (won) tally.won++;
      else if (lost) tally.lost++;
      lordFight = null;
      game.meditate();
      continue;
    }

    const routes = availableRoutes(s);
    const best = routes[routes.length - 1];
    if (best && s.circulation.route !== best.id) game.setRoute(best.id);
    // Ease off when turbulence climbs toward deviation; resume the steady rhythm once it has calmed.
    if (s.circulation.turbulence >= TURBULENCE_WARNING && s.circulation.pace !== 'gentle') game.setPace('gentle');
    else if (s.circulation.turbulence < TURBULENCE_WARNING / 3 && s.circulation.pace !== 'steady') game.setPace('steady');

    if (isAtBottleneck(s) && nextRealmAvailable(s)) {
      const target = REALMS[s.player.realm + 1];
      // A sensible cultivator heals injuries before gambling on a breakthrough.
      // (A prepared one raises its Daos while it heals: the base is full, so meditation gains nothing.)
      if (s.buffs.some((b) => b.kind === 'injury')) {
        const used = policy === 'prepared' ? workDaos(game, policy, given) : -1;
        if (used >= 0) pillsUsed += used;
        else if (s.action?.type !== 'meditate') game.meditate();
        continue;
      }
      if (target.daoRequirement && highestDaoLevel(s) < target.daoRequirement) {
        // A Dao still waking from a past life cannot be worked on: it comes by itself.
        const daoId = [...ALL_DAO_ORDER].filter((id) => daoOpen(s.player.realm, id) && !daoStillWaking(s, id)).sort((a, b) => s.daos[b].level - s.daos[a].level || s.daos[b].percent - s.daos[a].percent)[0] ?? highestDaoId(s);
        if (isDaoAtBottleneck(s, daoId)) {
          const catalyst = policy === 'prepared' && DAO_BARRIER_LEVELS.includes(s.daos[daoId].level + 1) ? commonDaoCatalyst() : null;
          if (catalyst) {
            addItem(s, catalyst, 1);
            given[catalyst] = (given[catalyst] ?? 0) + 1;
            pillsUsed++;
          }
          game.attemptDaoBreakthrough(daoId, catalyst ? [catalyst] : []);
          if (catalyst) removeItem(s, catalyst, itemCount(s, catalyst));
        } else if (s.action?.type !== 'contemplate') game.contemplate(daoId);
        continue;
      }
      // A sensible cultivator also waits out pill toxicity, which takes the odds away quickly above its limit.
      if (policy === 'prepared' && s.player.toxicity > toxicityThreshold(game.mods())) {
        if (s.action?.type !== 'meditate') game.meditate();
        continue;
      }
      // What else holds the breakthrough, counted while it holds it.
      const held = breakthroughChance(game, []).requirements.filter((r) => !r.met);
      for (const r of held) {
        const key = `${target.name}: ${wallKind(r.label)}`;
        walls[key] = (walls[key] ?? 0) + decide / 3600;
      }
      if (policy === 'prepared') {
        const own = ownDaoRequirement(target.index);
        if (own > 0 && !ownDaoGateMet(s, own)) {
          pillsUsed += workOwnDao(game, policy, given);
          continue;
        }
        const lords = lordsAsked(s);
        if (lords.length && !lordBeatenThisLife(s) && !lordNodMet(s)) {
          // The weakest of the realm's lords, geared for it, healed first.
          const lord = [...lords].sort((x, y) => x.stage - y.stage)[0];
          const region = REGIONS.find((r) => r.monsters.includes(lord.id));
          // Beaten last time: raise the Daos for a day first (or, with none left to raise, sit it out).
          if (elapsed < lordRetryAt) {
            const used = workDaos(game, policy, given);
            if (used >= 0) pillsUsed += used;
            else if (s.action?.type !== 'meditate') game.meditate();
            continue;
          }
          if (region) {
            gearUp(game, s.player.realm);
            s.player.hp = playerStats(s, game.mods()).maxHp;
            lordFight = { id: lord.id, defeats: s.stats.defeats ?? 0 };
            lordFights++;
            game.startCombat(region.id, lord.id);
          }
          continue;
        }
      }
      if (held.length) {
        const used = policy === 'prepared' ? workDaos(game, policy, given) : -1;
        if (used >= 0) pillsUsed += used;
        else if (s.action?.type !== 'meditate') game.meditate();
        continue;
      }
      const pills = policy === 'prepared' ? breakthroughPillsFor(target.index) : [];
      for (const id of pills) {
        addItem(s, id, 1);
        given[id] = (given[id] ?? 0) + 1;
      }
      pillsUsed += pills.length;
      if (policy === 'prepared' && target.tribulation) pillsUsed += prepareTribulation(game, target.index, true, given);
      game.attemptBreakthrough(pills);
      // Unused pills do not pile up between attempts.
      for (const id of pills) removeItem(s, id, itemCount(s, id));
      game.dismissTribulation();
      game.meditate();
      continue;
    }
    if (s.action?.type !== 'meditate') game.meditate();
  }

  return {
    seed,
    policy,
    hoursSimulated: elapsed / 3600,
    realmHours,
    stages,
    breakthroughAttempts: s.stats.breakthroughAttempts ?? 0,
    breakthroughFailures: s.stats.breakthroughFailures ?? 0,
    tribulationsSurvived: s.stats.tribulationsSurvived ?? 0,
    tribulationsFailed: s.stats.tribulationsFailed ?? 0,
    pillsUsed,
    daoAttempts: s.stats.daoAttempts ?? 0,
    finalLabel: realmStageName(s.player.realm, s.player.stage),
    finalDetail: describeState(game),
    walls,
    given,
    lordFights,
    lordLosses,
    lordTally,
    ownDao: s.uniqueDao.id ? `${UNIQUE_DAOS.find((d) => d.id === s.uniqueDao.id)?.name ?? s.uniqueDao.id} L${s.uniqueDao.level}` : null,
  };
}

function describeState(game: Game): string {
  const s = game.state;
  const c = s.circulation;
  const daos = Object.entries(s.daos)
    .filter(([, d]) => d.level > 0 || d.percent > 0)
    .sort((a, b) => b[1].level - a[1].level || b[1].percent - a[1].percent)
    .slice(0, 2)
    .map(([id, d]) => `${id} L${d.level} (${Math.round(d.percent)}%${d.confusionSec > 0 ? ', confused' : ''})`);
  const buffs = s.buffs.map((b) => b.name).join(', ') || 'none';
  return `${s.action?.type ?? 'idle'} · ${c.phase} ${Math.round(c.stability)}% · turbulence ${Math.round(c.turbulence)} · deviations ${s.player.deviations} · Dao Heart ${Math.round(s.player.daoHeart)} · buffs: ${buffs} · Dao: ${daos.join('; ') || 'none'}`;
}

export interface MonsterRow {
  region: string;
  monster: string;
  realmLabel: string;
  killsPerMin: number;
  survivedSec: number;
  died: boolean;
}

export const COMBAT_TEST_SEC = 900;

/** Fight each monster in the real combat engine for 15 minutes as a geared cultivator at its realm and stage. */
export function combatTable(): MonsterRow[] {
  const rows: MonsterRow[] = [];
  for (const region of REGIONS) {
    for (const id of region.monsters) {
      const m = MONSTERS[id];
      const game = newSimGame(7);
      const s = game.state;
      s.player.realm = m.realm;
      s.player.stage = Math.min(m.stage, REALMS[m.realm].stageNames.length - 1);
      gearUp(game, m.realm);
      game.startCombat(region.id, id);
      let t = 0;
      while (t < COMBAT_TEST_SEC && (s.action?.type === 'combat')) {
        game.simulate(10, 0.1);
        t += 10;
      }
      const died = (s.stats.defeats ?? 0) > 0;
      rows.push({
        region: region.name,
        monster: m.name,
        realmLabel: realmStageName(m.realm, s.player.stage),
        killsPerMin: (s.stats.kills ?? 0) / (Math.max(10, t) / 60),
        survivedSec: t,
        died,
      });
    }
  }
  return rows;
}

export interface TribulationRow {
  realm: string;
  /** Starter gear, nothing else. */
  bare: number;
  /** Realm gear only. */
  geared: number;
  /** Realm gear, a Thunder-Warding Pill and a warding talisman for every bolt, no healing. */
  supplied: number;
  /** Supplied, plus the realm's healing (capped per tribulation) and the resistance supplies it can make. */
  full: number;
}

/** Survival odds at each tribulation for a cultivator stabilized at the previous realm's peak. */
export function tribulationTable(): TribulationRow[] {
  const rows: TribulationRow[] = [];
  REALMS.forEach((target, index) => {
    if (!target.tribulation || target.locked) return;
    const setupPeak = () => {
      const game = newSimGame(11);
      const s = game.state;
      s.player.realm = index - 1;
      s.player.stage = REALMS[index - 1].stageNames.length - 1;
      s.player.cultivation = stageRequirement(index - 1, s.player.stage);
      game.invalidate();
      s.player.hp = playerStats(s, game.mods()).maxHp;
      return game;
    };
    const noHeals = (game: Game) => {
      game.state.autoHeal = { itemId: null, thresholdPct: 50, heldDay: -1 };
      return game;
    };
    const bare = noHeals(setupPeak());
    const geared = setupPeak();
    gearUp(geared, index - 1);
    noHeals(geared);
    const supplied = setupPeak();
    gearUp(supplied, index - 1);
    prepareTribulation(supplied, index);
    noHeals(supplied);
    const full = setupPeak();
    gearUp(full, index - 1);
    prepareTribulation(full, index, true);
    rows.push({
      realm: target.name,
      bare: estimateTribulation(bare, index).overall,
      geared: estimateTribulation(geared, index).overall,
      supplied: estimateTribulation(supplied, index).overall,
      full: estimateTribulation(full, index).overall,
    });
  });
  return rows;
}
