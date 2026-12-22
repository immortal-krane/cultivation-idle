import { an } from '../numText';
import { marginQty, kilnDone, kilnPace, luckyFirst, makersLift, noteMade, notebookMult, orderGather } from './imprintCraft';
import { workshopPace } from './imprintExtras';
import { magmaForgeSpeedPct, onBrewed, onForged } from './namedRoots';
import { almanacGather, noteLostRecipe } from './carryRecords';
import { ALMANAC_CHANCE } from '../../data/imprints';
import { craftJobCheck, craftMark, craftRunDone, deferJob, finishJob, jobDoneLine, queueRunning, runningJob } from './activityQueue';
import { cauldronFiner } from './races';
import { gatherToolBonus } from './enchanting';
import { mainWaitsForHand, takeHand } from './handcraft';
import { forgeInto, spendWorkedIn, workedIn } from './refined';
import { catchFish } from './fishing';
import { fireLawLift } from './daoLaws';
import { burstWords, callPillStorm, isOmen, MASTERPIECE_TIER, masterpieceChance, PUSH_BURST, recordMasterpiece, showOmen } from './fineCraft';
import { REFINING_STONE } from '../../data/crafting';
import { NAMED_ROOT_ACTIONS } from '../../data/namedRoots';
import { abilityExtra, abilityValue, atUnity, fusedIs, waitSpeed } from './daoAbilities';
import { MONSTERS } from '../../data/combat';
import { MASTERED_COMPREHENSION, QUALITY_THRESHOLDS, RUINED_OUTPUT } from '../../data/crafting';
import { favourWaiting, spendFavour } from './favours';
import { gradedItemId, isGraded, ITEMS } from '../../data/items';
import { cappedTier, craftTimeMult, isQualitySkill, professionLevelBonus, qualityBase, qualityTier, rollQuality, ruinChance } from './crafting';
import { realmTitle } from '../../data/realms';
import { CAPPED_XP_RATE, professionCap, SKILL_ACTIONS, SKILL_TITLE_RANKS, SKILLS, skillTitle } from '../../data/skills';
import type { SkillActionDef, SkillId } from '../../data/types';
import { chance } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { comprehensionFromXp, levelFromXp, xpForLevel, MAX_LEVEL } from '../xp';
import type { DaoId } from '../../data/daos';
import { regionGatherBonus } from './map';
import { feedDaos, giveInsightQuietly } from './dao';
import { addItem, haveForCost, payCost } from './inventory';
import { effectiveLuck, luckChanceMult } from './luck';
import { gatherTimeBonusPct } from './time';
import { skillCatchUp } from './memory';

/**
 * How high a profession can climb at your realm (data/skills.ts, professionCap): past 99 in the
 * immortal realms. Name the skill to count what enlightenment raised its ceiling by this life (roadmap
 * stage 59, systems/enlightenment.ts).
 */
export function skillCap(state: GameState, skill?: SkillId): number {
  const base = professionCap(state.player.realm);
  const raised = skill ? (state.player.capBonus?.[skill] ?? 0) : 0;
  return Math.min(MAX_LEVEL, base + raised);
}

export function skillLevel(state: GameState, skill: SkillId): number {
  return levelFromXp(state.skills[skill].xp, skillCap(state, skill));
}

export function comprehension(state: GameState, def: SkillActionDef): number {
  return comprehensionFromXp(state.skills[def.skill].comprehension[def.id] ?? 0);
}

/** `helper`: a puppet or apprentice at work, who keeps the Steady pace whatever craft speed you set. */
export function effectiveInterval(g: GameContext, def: SkillActionDef, helper = false): number {
  const c = comprehension(g.state, def);
  // Hands of a Hundred Years (data/lifespan.ts) multiplies on its own, as Life Fire does for qi.
  const more = 1 + Math.max(0, g.mods().skillSpeedMorePct) / 100;
  // The River's Bank quickens every craft; A Place for Everything, the crafts of your queue.
  const held = waitSpeed(g.state) * (queueRunning(g.state) ? 1 + abilityValue(g.state, 'order') / 100 : 1);
  // A Magma Root's heat quickens the forge (systems/namedRoots.ts).
  const heat = def.skill === 'forging' ? 1 + magmaForgeSpeedPct(g.state) / 100 : 1;
  // A Day at the Kiln (Imprint Tree): a quarter faster after five of the recipe in a row.
  const sec = (def.intervalSec * (1 - c * 0.002) * craftTimeMult(g.state, def, helper)) / held / heat / kilnPace(g.state, def) / (1 + (g.mods().skillSpeedPct + professionLevelBonus(g.state, def.skill).speedPct + gatherToolBonus(g.state, def.skill).speedPct) / 100) / more;
  // Dao in the Workshop (Imprint Tree): its own factor, and never under a second.
  const pace = workshopPace(g.state, def.skill);
  return pace < 1 ? Math.min(sec, Math.max(1, sec * pace)) : sec;
}

/** Crafts that can keep their materials: every artisan profession, and Beast Taming's feed (its kind is 'passive' for the page, but mixing feed is a craft). */
export function keepsMaterials(skill: SkillId): boolean {
  return SKILLS[skill].kind === 'artisan' || skill === 'beastTaming';
}

/** The most a double haul or kept ingredients can be: past it the share turns into overflowChance. */
export const BONUS_CAP = 0.8;

/** The chance before the cap: everything that adds to a double haul or kept ingredients. */
export function rawBonusChance(g: GameContext, def: SkillActionDef): number {
  const c = comprehension(g.state, def);
  const kind = SKILLS[def.skill].kind;
  const mod = kind === 'gathering' ? g.mods().gatherYieldPct + gatherTimeBonusPct(g.state, def) + professionLevelBonus(g.state, def.skill).yieldPct + gatherToolBonus(g.state, def.skill).yieldPct : g.mods().preserveChancePct;
  return Math.max(0, c * 0.002 + mod / 100);
}

/** Chance to double gathering output / preserve artisan inputs. */
export function bonusChance(g: GameContext, def: SkillActionDef): number {
  return Math.min(BONUS_CAP, rawBonusChance(g, def));
}

/**
 * Past the cap (roadmap stage 58, Xardio, Legion and Blackshard): every point above 80% is half a
 * point of chance of a third, a triple haul when gathering, one more batch when crafting. Only the
 * work of your own hands rolls it: a worker puppet keeps the old cap (systems/puppets.ts).
 */
export function overflowChance(g: GameContext, def: SkillActionDef): number {
  return Math.min(BONUS_CAP, Math.max(0, rawBonusChance(g, def) - BONUS_CAP) / 2);
}

/** Clockwork (Dao of Order): while the queue runs, this share of its crafts use no materials, rolled apart from ordinary preservation. */
export const CLOCKWORK_CHANCE = 0.05;

/**
 * The chance a craft's ingredients are not spent, for the page. `manual` is a craft you start
 * yourself; `queued` is one the queue runs, where Clockwork also rolls on its own. A chance, not a
 * promise: what the stock surely covers is runsToHold (batchPlan.ts). Artisan crafts only.
 */
export function preserveChances(g: GameContext, def: SkillActionDef): { manual: number; queued: number; clockwork: number } {
  if (!keepsMaterials(def.skill)) return { manual: 0, queued: 0, clockwork: 0 };
  const ordinary = bonusChance(g, def);
  const clockwork = atUnity(g.state, 'order') ? CLOCKWORK_CHANCE : 0;
  return { manual: ordinary, queued: 1 - (1 - ordinary) * (1 - clockwork), clockwork };
}

/**
 * The chance of one rare output at a single completion: the one calculation the roll and the page share.
 * Luck always applies; Every Grain (Sand) lifts a gathering spot's finds and Ten Thousand Lamps (Star)
 * lifts Star Fragments, but only when you do the work yourself: a worker puppet gets Luck alone.
 */
export function rareOutputChance(g: GameContext, def: SkillActionDef, out: { itemId: string; chance?: number }, byHand = true): number {
  if (out.chance === undefined) return 1;
  const s = g.state;
  const kind = SKILLS[def.skill].kind;
  const rarer = byHand ? (kind === 'gathering' ? 1 + abilityValue(s, 'sand') / 100 : 1) * (out.itemId === 'star_fragment' ? 1 + abilityValue(s, 'star') / 100 : 1) : 1;
  return out.chance * luckChanceMult(effectiveLuck(s, g.mods())) * rarer;
}

/** Whether Grandmother Ye's furnace would carry the next batch of this recipe: a look, never a spend. */
export function furnaceProtects(state: GameState, def: SkillActionDef): boolean {
  return def.skill === 'alchemy' && favourWaiting(state, 'pillCrone');
}

/** The Daos each profession feeds (data/daos.ts): its own craft's first, then its elements. */
const SKILL_DAOS: Record<SkillId, DaoId[]> = {
  herbGathering: ['wood', 'medicine'],
  mining: ['earth', 'metal', 'stone'],
  woodcutting: ['wood'],
  alchemy: ['alchemy', 'fire'],
  forging: ['forging', 'metal'],
  talismans: ['talisman', 'calligraphy', 'lightning'],
  formations: ['formation', 'earth'],
  cuisine: ['cooking', 'water'],
  farming: ['wood', 'life'],
  beastTaming: ['beastTaming'],
  puppetry: ['puppet'],
  divination: ['fate', 'star'],
  fishing: ['water'],
  enchanting: ['calligraphy', 'crystal'],
};

/**
 * Grant skill xp from any source, logging level-ups.
 *
 * A skill already at the ceiling its realm allows banks what it earns at CAPPED_XP_RATE instead of
 * in full. At full rate the cap cost nothing — you stockpiled everything and cashed it the moment
 * your realm rose, which made the ceiling decorative. At a hundredth, hitting it is a reason to go and
 * break through rather than a reason to keep grinding the same action.
 *
 * The reduction applies only when you were ALREADY capped. A single grant that carries you from
 * under the ceiling to over it still counts in full, because being taxed for crossing a line in
 * the same breath you reach it reads as a bug.
 */
/**
 * A cultivator sees further than their craft has gone (O_foR_LiL_olD): a profession 40 levels or more
 * below what your realm could reach learns twice as fast. It was ×2, ×3 and ×5 at 20, 40 and 60 levels
 * short, and on top of an immortal's other bonuses a new craft (Enchanting) went from 1 to 33 in a minute
 * of work (XjoeCZOP). The first levels of any craft are cheap already; this only spares the long middle.
 */
export function realmInsightMult(level: number, cap: number): number {
  return cap - level >= 40 ? 2 : 1;
}

/**
 * Insight for each point of skill XP earned by a profession already at level 120, the highest there
 * is. That XP did nothing at all: the level cannot rise, and a craft's comprehension is its own. Now it
 * is insight, to your Daos as a lesson's is, and once they are all at Unity, surplus for a Dao Law.
 * Measured (docs/PROGRESSION_REWORK.md): an hour of the top brew or the top mine at 120 earns 1.4-2.9
 * million XP before XP bonuses, so an hour of mastered work is about an hour of surplus (LAW_HOUR),
 * and XP bonuses keep paying past 120.
 */
export const MASTERED_XP_INSIGHT = 1 / 2500;

/** XP for a profession at level 120 turned to insight; returns whether it was (so the caller banks nothing). */
export function masteredXpToInsight(g: GameContext, skill: SkillId, amount: number): boolean {
  if (amount <= 0 || levelFromXp(g.state.skills[skill].xp) < MAX_LEVEL) return false;
  giveInsightQuietly(g, amount * MASTERED_XP_INSIGHT);
  return true;
}

export function gainSkillXp(g: GameContext, skill: SkillId, amount: number): void {
  if (masteredXpToInsight(g, skill, amount)) return;
  const data = g.state.skills[skill];
  const cap = skillCap(g.state, skill);
  const before = levelFromXp(data.xp, cap);
  // Muscle Memory (systems/memory.ts) hurries a skill back to where a past life had it; never past the ceiling.
  data.xp += before >= cap ? amount * CAPPED_XP_RATE : amount * skillCatchUp(g.state, skill) * realmInsightMult(before, cap);
  const after = levelFromXp(data.xp, cap);
  if (after > before) {
    g.log(`${SKILLS[skill].name} reached level ${after}.`, 'success');
    // A new title, when a level crossed is one a title comes at.
    if (SKILL_TITLE_RANKS.some((r) => r.level > before && r.level <= after && r.level > 1)) {
      g.log(`You are now ${an(skillTitle(skill, after))}.`, 'realm');
    }
    g.invalidate();
  }
}

/**
 * Seconds to this skill's next level at the pace of the work you are doing in it now, or null when
 * you are not working it (or it is at its ceiling). Players worked it out by hand every time
 * (Mostnongenericname); the page says it now.
 */
export function nextLevelEta(g: GameContext, skill: SkillId): number | null {
  const s = g.state;
  const a = s.action;
  const def = a?.type === 'skill' ? SKILL_ACTIONS[a.actionId] : undefined;
  if (!def || def.skill !== skill || isSkillCapped(s, skill)) return null;
  const perSec = (def.xp * (1 + g.mods().skillXpPct / 100)) / effectiveInterval(g, def);
  if (!(perSec > 0)) return null;
  return Math.max(0, xpForLevel(skillLevel(s, skill) + 1) - s.skills[skill].xp) / perSec;
}

/** True when this skill is at the ceiling its realm allows, so it is banking at a hundredth. */
export function isSkillCapped(state: GameState, skill: SkillId): boolean {
  return skillLevel(state, skill) >= skillCap(state, skill);
}
const SKILL_INSIGHT_PER_SEC = 0.15;

/**
 * Why a recipe is not yours to make yet, or null: a lost recipe no torn page has taught (roadmap stage
 * 46, data/roads.ts), or a hidden one no experiment or study has found (roadmap stage 58). The one test
 * the craft, the queue's forecast, the planner, the codex and routines all ask: the forecast once asked
 * only the first, and planned a hidden pill the craft then refused (the idle audit, 2026-12-06).
 */
export function recipeUnknown(state: GameState, def: SkillActionDef): string | null {
  if (def.lost && !state.roads.recipes.includes(def.id)) return 'A lost recipe you have not found';
  if (def.hidden && !(state.legacy.hiddenFound ?? []).includes(def.id)) return NAMED_ROOT_ACTIONS.some((a) => a.id === def.id) ? 'A hidden recipe: the bark of a storm-charged field teaches it (Thunderwood Root)' : 'A hidden recipe you have not found';
  return null;
}

export function canPerform(state: GameState, def: SkillActionDef): { ok: boolean; reason?: string } {
  if (def.realmReq !== undefined && state.player.realm < def.realmReq) {
    return { ok: false, reason: `Requires ${realmTitle(def.realmReq)}` };
  }
  if (skillLevel(state, def.skill) < def.level) return { ok: false, reason: `Requires level ${def.level}` };
  const unknown = recipeUnknown(state, def);
  if (unknown) return { ok: false, reason: unknown };
  for (const input of def.inputs) {
    if (haveForCost(state, input.itemId) < marginQty(state, def, input)) {
      return { ok: false, reason: `Missing ${ITEMS[input.itemId].name}${madeWhere(input.itemId, def.skill)}` };
    }
  }
  return { ok: true };
}

/** Which recipe makes each item for certain, so a missing ingredient can say where it comes from. */
const MADE_BY: Record<string, SkillActionDef> = {};
for (const a of Object.values(SKILL_ACTIONS)) {
  for (const o of a.outputs) if (!o.chance && !MADE_BY[o.itemId]) MADE_BY[o.itemId] = a;
}

/** The recipe that makes an item (its plain grade, or the piece a forged one was made from), if any recipe does. */
export function recipeFor(itemId: string): SkillActionDef | null {
  const plain = ITEMS[itemId]?.baseId ?? itemId.split('@')[0];
  return MADE_BY[plain] ?? MADE_BY[ITEMS[plain]?.baseId ?? plain] ?? null;
}

/**
 * The page where a thing comes from, for a "go there" button (the roadmap's getting around the
 * game): the profession that makes or gathers it, or Combat when a beast drops it; null otherwise.
 */
export function sourcePageOf(itemId: string): { page: string; name: string } | null {
  const by = MADE_BY[itemId];
  if (by) return { page: `skill:${by.skill}`, name: SKILLS[by.skill].name };
  if (Object.values(MONSTERS).some((m) => (m.loot ?? []).some((l) => l.itemId === itemId))) return { page: 'combat', name: 'Combat' };
  return null;
}

/**
 * Where a missing ingredient is made, when a recipe makes it: a player with a page of talismans all
 * marked "Missing Spirit Ink" asked how to get one, with the ink's own recipe two cards up.
 */
function madeWhere(itemId: string, skill: SkillId): string {
  const by = MADE_BY[itemId];
  if (!by) return '';
  return by.skill === skill ? '. Make it first, on this page.' : `. It comes from ${SKILLS[by.skill].name}.`;
}

/** One completion of an action: its inputs, outputs, experience and insight. Also a gathering spot picked by hand (explore.ts). */
export function completeAction(g: GameContext, def: SkillActionDef): boolean {
  const s = g.state;
  const check = canPerform(s, def);
  if (!check.ok) {
    g.log(`${SKILLS[def.skill].verb} stopped: ${check.reason}.`, 'warning');
    return false;
  }

  const kind = SKILLS[def.skill].kind;
  const bonus = chance(s.rng, bonusChance(g, def));
  // Past the cap: a third, rolled only on a double, so the page's two chances read as at least x2 and x3.
  const third = bonus && chance(s.rng, overflowChance(g, def) / BONUS_CAP);
  // Clockwork: now and then the queue makes one from nothing.
  const keeps = keepsMaterials(def.skill);
  const clockwork = keeps && atUnity(s, 'order') && queueRunning(s) && chance(s.rng, CLOCKWORK_CHANCE);
  if (!(keeps && bonus) && !clockwork) {
    for (const input of def.inputs) payCost(s, input.itemId, marginQty(s, def, input));
  }
  // Grandmother Ye's furnace (systems/favours.ts): the next pill she refines for you cannot fail.
  const herFurnace = def.skill === 'alchemy' && spendFavour(g, 'pillCrone', 'she refined it in her own furnace, and it came out whole.');
  const ruined = !herFurnace && chance(s.rng, ruinChance(s, def));
  let xpMult = 1;
  if (ruined) {
    // Dregs are what a furnace or a forge leaves; a spoiled talisman, array, dish or puppet leaves nothing.
    if (def.skill === 'alchemy' || def.skill === 'forging') addItem(s, RUINED_OUTPUT, 1);
    xpMult = 0.5;
    addStat(s, 'ruinedBatches');
  }
  // A batch you worked by hand at its station comes out the better for it (systems/handcraft.ts):
  // finer, or for a craft with no grades, now and then twice over.
  const hand = takeHand(s, def);
  // A batch you chose to push (systems/fineCraft.ts) may burst: that batch is lost, and nothing else.
  const burst = !ruined && hand.pushed && chance(s.rng, PUSH_BURST);
  if (burst) {
    xpMult = 0.5;
    addStat(s, 'burstBatches');
    g.log(burstWords(def.skill, def.name), 'warning');
  }
  let omened = false;
  let marked = false;
  // A refined material worked into the batch (systems/refined.ts): read before the roll, spent with the batch.
  const worked = workedIn(s, def);
  const doubling = def.skill === 'alchemy' ? abilityValue(s, 'alchemy') : def.skill === 'cuisine' ? abilityExtra(s, 'cooking') : 0;
  // The engraving stylus (roadmap stage 58): its haul is a chance of inscribing two glyphs at once.
  const stylus = def.skill === 'enchanting' ? gatherToolBonus(s, 'enchanting').yieldPct : 0;
  const twice = (hand.double > 0 && chance(s.rng, hand.double)) || (doubling > 0 && chance(s.rng, doubling / 100)) || (stylus > 0 && chance(s.rng, stylus / 100));
  // A cast at Fishing rolls its own catch (roadmap stage 58, systems/fishing.ts).
  if (def.fishing && !ruined) catchFish(g, def, bonus);
  for (const out of ruined || burst || def.fishing ? [] : def.outputs) {
    // Every Grain, Ten Thousand Lamps and Luck all sit in rareOutputChance, which the page reads too.
    if (out.chance !== undefined && !chance(s.rng, rareOutputChance(g, def, out))) continue;
    // A breakthrough pill of your own brewing, for the deed a realm's peak may ask (systems/peak.ts).
    const forRealm = ITEMS[out.itemId]?.pill?.breakthroughRealm;
    if (forRealm !== undefined) addStat(s, `brewedBreakthrough_${forRealm}`);
    const haul = kind === 'gathering' && bonus ? (third ? 3 : 2) : keeps && third ? 2 : 1;
    const qty = (out.chance === undefined ? out.qty * haul : out.qty) * (twice && out.chance === undefined ? 2 : 1);
    let itemId = out.itemId;
    if (isQualitySkill(def.skill) && out.chance === undefined && isGraded(out.itemId)) {
      const creation = abilityValue(s, 'creation');
      const higher =
        (creation > 0 && chance(s.rng, creation / 100) ? (atUnity(s, 'creation') && chance(s.rng, 0.25) ? 2 : 1) : 0) +
        // An Awakened cauldron: a pill a grade finer, now and then (roadmap stage 63).
        (def.skill === 'alchemy' && cauldronFiner(s, s.rng) ? 1 : 0);
      // Held at the top grade a roll can reach: the grade above it is a masterpiece's alone (below).
      // A Maker's Mark (Imprint Tree): a grade higher after three in a row below the grade wanted.
      const lift = makersLift(s, def);
      let tier = cappedTier(s, def.skill, Math.min(QUALITY_THRESHOLDS.length, qualityTier(rollQuality(g, def) + hand.quality) + higher + lift));
      // The Law of Fire (systems/daoLaws.ts): the batch a grade finer, if the top or your cap leaves one to reach.
      if (def.skill === 'alchemy' && !marked) tier = fireLawLift(s, tier, cappedTier(s, def.skill, QUALITY_THRESHOLDS.length));
      if (!marked) {
        marked = true;
        noteMade(s, def, tier, lift > 0);
        if (lift > 0) g.log(`🏺 A Maker's Mark: after three that fell short, your hands find the grade: ${ITEMS[gradedItemId(out.itemId, tier)].name}.`, 'craft');
      }
      itemId = gradedItemId(out.itemId, tier);
      // At the anvil, its property forges itself into a piece whose slot takes it.
      if (worked && def.skill === 'forging') itemId = forgeInto(g, worked, itemId, skillLevel(s, 'forging'));
      addStat(s, `quality_${def.skill}_${tier}`, qty);
      if (tier === 3) {
        g.log(`Perfection! You craft ${ITEMS[itemId].name}.`, 'craft');
        feedDaos(g, ['creation'], 50 * qty * (1 + s.player.realm));
      } else if (tier >= 4) {
        g.log(`Beyond Peak! Heaven itself would keep ${ITEMS[itemId].name}.`, 'craft');
        feedDaos(g, ['creation'], 150 * qty * (1 + s.player.realm));
      }
      // Roadmap stage 58: an omen over a batch far above its usual grade, once a batch.
      if (!omened && isOmen(tier, qualityTier(qualityBase(g, def)))) {
        omened = true;
        showOmen(g, def.skill, ITEMS[itemId].name);
      }
      if (hand.worked && tier === QUALITY_THRESHOLDS.length) {
        // Now and then, for a master ready for it, one piece of the batch a grade above the top.
        if (chance(s.rng, masterpieceChance(g, def.skill, hand.pushed))) {
          const piece = gradedItemId(out.itemId, MASTERPIECE_TIER);
          addItem(s, piece, 1);
          addStat(s, `made_${piece}`, 1);
          recordMasterpiece(g, def.skill, piece);
          feedDaos(g, ['creation'], 500 * (1 + s.player.realm));
          if (qty === 1) continue;
          addItem(s, itemId, qty - 1);
          addStat(s, `made_${itemId}`, qty - 1);
          continue;
        }
        // A Heaven-Grade pill worked by hand calls a tribulation of its own.
        if (def.skill === 'alchemy') callPillStorm(g, itemId, qty);
      }
    }
    addItem(s, itemId, qty);
    if (out.chance !== undefined) g.log(`Rare find: ${ITEMS[itemId].name}!`, 'find');
    addStat(s, `made_${itemId}`, qty);
  }
  if (worked) spendWorkedIn(s, worked);
  // Traveling Almanac (Imprint Tree): now and then one more of a herb, ore or wood.
  // Gather to Order (Imprint Tree) only where the almanac gave nothing: one targeted bonus a gathering.
  if (kind === 'gathering' && !ruined && !almanacGather(g, def, ALMANAC_CHANCE)) orderGather(g, def);
  // A lost recipe made is one the next life can note in its margin (systems/carryRecords.ts).
  if (def.lost && !ruined && !burst) {
    noteLostRecipe(s, def.id);
  }
  // Now and then the ground gives up what only grows where you are standing (data/map.ts natives).
  // The map promised this on every region's card and nothing ever paid it out.
  if (kind === 'gathering' && !ruined) {
    regionGatherBonus(g);
    // The Whole Desert.
    if (atUnity(s, 'sand')) regionGatherBonus(g);
  }
  // The Rich Seam.
  if (def.skill === 'mining' && fusedIs(s, 'goldAndStone') && chance(s.rng, 0.05)) addItem(s, REFINING_STONE, 1);

  addStat(s, 'skillActions');
  if (!ruined && !burst) {
    // Lucky Hands and A Day at the Kiln (Imprint Tree).
    luckyFirst(g, def);
    kilnDone(s, def);
  }
  // A forging batch out whole: the Magma Root's deed, and a step of its heat.
  if (def.skill === 'forging' && !ruined && !burst) onForged(g);
  // A batch of pills out whole: the Emberheart Root's deed.
  if (def.skill === 'alchemy' && !ruined && !burst) onBrewed(g);
  // Works crafted, for the record of your deeds (roadmap stage 52).
  if (kind !== 'gathering' && !ruined) addStat(s, 'worksCrafted');
  // Dao in the Workshop (Imprint Tree): the bound Dao learns from the realm's first ten crafts.
  const daos = SKILL_DAOS[def.skill];
  feedDaos(g, daos, def.intervalSec * SKILL_INSIGHT_PER_SEC);

  const skill = s.skills[def.skill];
  // Apprentice's Notebook (Imprint Tree): the first five recipes of the profession named learn three times over.
  if (!ruined) xpMult *= notebookMult(s, def);
  gainSkillXp(g, def.skill, def.xp * xpMult * (1 + g.mods().skillXpPct / 100));

  const compBefore = comprehension(s, def);
  skill.comprehension[def.id] = (skill.comprehension[def.id] ?? 0) + def.intervalSec;
  const compAfter = comprehension(s, def);
  if (compAfter > compBefore && compAfter % 10 === 0) {
    g.log(`Comprehension of ${def.name} deepens to ${compAfter}.`, 'info');
  }
  return true;
}

/** Whether this recipe is mastered: an artisan's craft comprehended to MASTERED_COMPREHENSION. */
export function madeTwoAtATime(state: GameState, def: SkillActionDef): boolean {
  return SKILLS[def.skill].kind === 'artisan' && comprehension(state, def) >= MASTERED_COMPREHENSION;
}

function hasForTwo(state: GameState, def: SkillActionDef): boolean {
  return def.inputs.every((i) => haveForCost(state, i.itemId) >= i.qty * 2);
}

// The queue a craft can be part of is systems/activityQueue.ts.

function backToMeditation(g: GameContext): void {
  g.state.action = { type: 'meditate' };
  g.log('You return to meditation.', 'info');
}

export function tickSkill(g: GameContext, dt: number): void {
  const action = g.state.action;
  if (action?.type !== 'skill') return;
  const def = SKILL_ACTIONS[action.actionId];
  if (!def) {
    g.state.action = null;
    return;
  }
  // A batch of the same craft by hand has its station (systems/handcraft.ts): this waits until it is out.
  if (mainWaitsForHand(g.state)) return;
  // The queue's first job, when the queue is what started this.
  const running = runningJob(g.state);
  const job = running?.kind === 'craft' ? running : null;
  action.progressSec += dt;
  let interval = effectiveInterval(g, def);
  while (action.progressSec >= interval) {
    action.progressSec -= interval;
    // The queue's conditions, before each one: held enough already, or down to a reserve to keep.
    if (job) {
      const check = craftJobCheck(g.state, job);
      if (check === 'done') {
        finishJob(g, jobDoneLine(job));
        return;
      }
      if (check) {
        deferJob(g, check);
        return;
      }
    }
    // A mastered recipe is made two at a time, when there is enough for two (XjoeCZ), and the
    // queue's job has two left to make and no reserve to keep.
    const room = job ? job.qty - job.made : Infinity;
    // Make counts what lands in the bag (activityQueue.ts, craftRunDone), so each run is marked first.
    let mark = craftMark(g.state, job);
    if (room >= 2 && !job?.keep && madeTwoAtATime(g.state, def) && canPerform(g.state, def).ok && hasForTwo(g.state, def) && completeAction(g, def) && job) {
      if (craftRunDone(g.state, job, mark)) {
        finishJob(g, jobDoneLine(job));
        return;
      }
      mark = craftMark(g.state, job);
      // The first of the pair may already hold enough: asked again, so the second is not spent on
      // stock nobody wanted (the idle audit, 2026-12-06: a goal of two made four).
      const again = craftJobCheck(g.state, job);
      if (again === 'done') {
        finishJob(g, jobDoneLine(job));
        return;
      }
      if (again) {
        deferJob(g, again);
        return;
      }
    }
    if (!completeAction(g, def)) {
      // Out of what it needs: in the queue it waits its turn again, so whatever feeds it can run
      // first; by hand, back to meditation rather than standing idle at a tenth of the cultivation.
      if (job) deferJob(g, 'Out of what it needs');
      else backToMeditation(g);
      return;
    }
    if (job && craftRunDone(g.state, job, mark)) {
      finishJob(g, jobDoneLine(job));
      return;
    }
    interval = effectiveInterval(g, def);
  }
}
