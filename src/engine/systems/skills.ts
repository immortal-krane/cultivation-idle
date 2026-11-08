import { roomFor } from '../supporter';
import { gatherToolBonus } from './enchanting';
import { takeHand } from './handcraft';
import { REFINING_STONE } from '../../data/crafting';
import { abilityExtra, abilityValue, atUnity, fusedIs, waitSpeed } from './daoAbilities';
import { MONSTERS } from '../../data/combat';
import { CRAFT_JOB_MAX, CRAFT_QUEUE_MAX, MASTERED_COMPREHENSION, RUINED_OUTPUT } from '../../data/crafting';
import { spendFavour } from './favours';
import { gradedItemId, isGraded, ITEMS } from '../../data/items';
import { cappedTier, craftTimeMult, isQualitySkill, professionLevelBonus, qualityTier, rollQuality, ruinChance } from './crafting';
import { realmTitle } from '../../data/realms';
import { CAPPED_XP_RATE, professionCap, SKILL_ACTIONS, SKILL_TITLE_RANKS, SKILLS, skillTitle } from '../../data/skills';
import type { SkillActionDef, SkillId } from '../../data/types';
import { chance } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { comprehensionFromXp, levelFromXp, xpForLevel } from '../xp';
import type { DaoId } from '../../data/daos';
import { regionGatherBonus } from './map';
import { feedDaos } from './dao';
import { addItem, haveForCost, payCost } from './inventory';
import { effectiveLuck, luckChanceMult } from './luck';
import { gatherTimeBonusPct } from './time';
import { skillCatchUp } from './memory';

/** How high a profession can climb at your realm (data/skills.ts, professionCap): past 99 in the immortal realms. */
export function skillCap(state: GameState): number {
  return professionCap(state.player.realm);
}

export function skillLevel(state: GameState, skill: SkillId): number {
  return levelFromXp(state.skills[skill].xp, skillCap(state));
}

export function comprehension(state: GameState, def: SkillActionDef): number {
  return comprehensionFromXp(state.skills[def.skill].comprehension[def.id] ?? 0);
}

export function effectiveInterval(g: GameContext, def: SkillActionDef): number {
  const c = comprehension(g.state, def);
  // Hands of a Hundred Years (data/lifespan.ts) multiplies on its own, as Life Fire does for qi.
  const more = 1 + Math.max(0, g.mods().skillSpeedMorePct) / 100;
  // The River's Bank quickens every craft; A Place for Everything, the jobs of your work queue.
  const held = waitSpeed(g.state) * (queueRunning(g.state) ? 1 + abilityValue(g.state, 'order') / 100 : 1);
  return (def.intervalSec * (1 - c * 0.002) * craftTimeMult(g.state, def)) / held / (1 + (g.mods().skillSpeedPct + professionLevelBonus(g.state, def.skill).speedPct + gatherToolBonus(g.state, def.skill).speedPct) / 100) / more;
}

/** Chance to double gathering output / preserve artisan inputs. */
export function bonusChance(g: GameContext, def: SkillActionDef): number {
  const c = comprehension(g.state, def);
  const kind = SKILLS[def.skill].kind;
  const mod = kind === 'gathering' ? g.mods().gatherYieldPct + gatherTimeBonusPct(g.state, def) + professionLevelBonus(g.state, def.skill).yieldPct + gatherToolBonus(g.state, def.skill).yieldPct : g.mods().preserveChancePct;
  return Math.max(0, Math.min(0.8, c * 0.002 + mod / 100));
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

export function gainSkillXp(g: GameContext, skill: SkillId, amount: number): void {
  const data = g.state.skills[skill];
  const cap = skillCap(g.state);
  const before = levelFromXp(data.xp, cap);
  // Muscle Memory (systems/memory.ts) hurries a skill back to where a past life had it; never past the ceiling.
  data.xp += before >= cap ? amount * CAPPED_XP_RATE : amount * skillCatchUp(g.state, skill) * realmInsightMult(before, cap);
  const after = levelFromXp(data.xp, cap);
  if (after > before) {
    g.log(`${SKILLS[skill].name} reached level ${after}.`, 'success');
    // A new title, when a level crossed is one a title comes at.
    if (SKILL_TITLE_RANKS.some((r) => r.level > before && r.level <= after && r.level > 1)) {
      g.log(`You are now a ${skillTitle(skill, after)}.`, 'realm');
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
  return skillLevel(state, skill) >= skillCap(state);
}
const SKILL_INSIGHT_PER_SEC = 0.15;

export function canPerform(state: GameState, def: SkillActionDef): { ok: boolean; reason?: string } {
  if (def.realmReq !== undefined && state.player.realm < def.realmReq) {
    return { ok: false, reason: `Requires ${realmTitle(def.realmReq)}` };
  }
  if (skillLevel(state, def.skill) < def.level) return { ok: false, reason: `Requires level ${def.level}` };
  for (const input of def.inputs) {
    if (haveForCost(state, input.itemId) < input.qty) {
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
  // Clockwork: now and then the queue makes one from nothing.
  const clockwork = kind === 'artisan' && atUnity(s, 'order') && queueRunning(s) && chance(s.rng, 0.05);
  if (!(kind === 'artisan' && bonus) && !clockwork) {
    for (const input of def.inputs) payCost(s, input.itemId, input.qty);
  }
  const luckMult = luckChanceMult(effectiveLuck(s, g.mods()));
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
  const doubling = def.skill === 'alchemy' ? abilityValue(s, 'alchemy') : def.skill === 'cuisine' ? abilityExtra(s, 'cooking') : 0;
  const twice = (hand.double > 0 && chance(s.rng, hand.double)) || (doubling > 0 && chance(s.rng, doubling / 100));
  for (const out of ruined ? [] : def.outputs) {
    // Every Grain: rare finds at a gathering spot. Ten Thousand Lamps: Star Fragments, wherever they come from.
    const rarer = (kind === 'gathering' ? 1 + abilityValue(s, 'sand') / 100 : 1) * (out.itemId === 'star_fragment' ? 1 + abilityValue(s, 'star') / 100 : 1);
    if (out.chance !== undefined && !chance(s.rng, out.chance * luckMult * rarer)) continue;
    const qty = (kind === 'gathering' && bonus && out.chance === undefined ? out.qty * 2 : out.qty) * (twice && out.chance === undefined ? 2 : 1);
    let itemId = out.itemId;
    if (isQualitySkill(def.skill) && out.chance === undefined && isGraded(out.itemId)) {
      const creation = abilityValue(s, 'creation');
      const higher = creation > 0 && chance(s.rng, creation / 100) ? (atUnity(s, 'creation') && chance(s.rng, 0.25) ? 2 : 1) : 0;
      const tier = cappedTier(s, def.skill, qualityTier(rollQuality(g, def) + hand.quality) + higher);
      itemId = gradedItemId(out.itemId, tier);
      addStat(s, `quality_${def.skill}_${tier}`, qty);
      if (tier === 3) {
        g.log(`Perfection! You craft ${ITEMS[itemId].name}.`, 'loot');
        feedDaos(g, ['creation'], 50 * qty * (1 + s.player.realm));
      } else if (tier >= 4) {
        g.log(`Beyond Peak! Heaven itself would keep ${ITEMS[itemId].name}.`, 'loot');
        feedDaos(g, ['creation'], 150 * qty * (1 + s.player.realm));
      }
    }
    addItem(s, itemId, qty);
    if (out.chance !== undefined) g.log(`Rare find: ${ITEMS[itemId].name}!`, 'loot');
    addStat(s, `made_${itemId}`, qty);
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
  const daos = SKILL_DAOS[def.skill];
  feedDaos(g, daos, def.intervalSec * SKILL_INSIGHT_PER_SEC);

  const skill = s.skills[def.skill];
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

// ── The work queue (the roadmap's crafting queue) ──────────────────────────────────────────────
// Up to CRAFT_QUEUE_MAX jobs from any profession, each a recipe and a number of times. Started by
// hand, it runs them in turn, away or not: a job done or out of what it needs gives way to the next,
// and an empty queue goes back to meditation. Starting anything by hand pauses it where it is.

/** Add a job to the end of the queue. */
export function queueCraft(g: GameContext, actionId: string, qty: number): boolean {
  const q = g.state.craftQueue;
  const n = Math.min(CRAFT_JOB_MAX, Math.floor(qty));
  if (!SKILL_ACTIONS[actionId] || !(n >= 1) || q.length >= roomFor(CRAFT_QUEUE_MAX)) return false;
  q.push({ actionId, qty: n, made: 0 });
  return true;
}

/** Whether the work queue is what you are doing now. */
export function queueRunning(state: GameState): boolean {
  const a = state.action;
  return a?.type === 'skill' && !!a.queued && state.craftQueue[0]?.actionId === a.actionId;
}

/** Take a job out. Taking out the one under way moves on to the next. */
export function unqueueCraft(g: GameContext, index: number): void {
  const q = g.state.craftQueue;
  if (index < 0 || index >= q.length) return;
  const wasRunning = index === 0 && queueRunning(g.state);
  q.splice(index, 1);
  if (wasRunning && !runQueue(g)) backToMeditation(g);
}

/**
 * Start the first job that can be done now. One that cannot (a level, a realm, a missing material
 * that nothing earlier in the queue made) is dropped, and the chronicle says why.
 */
export function runQueue(g: GameContext): boolean {
  const q = g.state.craftQueue;
  while (q.length) {
    const def = SKILL_ACTIONS[q[0].actionId];
    const check = def ? canPerform(g.state, def) : { ok: false, reason: 'no such recipe' };
    if (def && check.ok) {
      g.state.action = { type: 'skill', actionId: def.id, progressSec: 0, queued: true };
      return true;
    }
    q.shift();
    g.log(`Work queue: ${def?.name ?? 'a job'} skipped. ${check.reason}.`, 'warning');
  }
  return false;
}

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
  // The queue's first job, when the queue is what started this.
  const job = queueRunning(g.state) ? g.state.craftQueue[0] : null;
  action.progressSec += dt;
  let interval = effectiveInterval(g, def);
  while (action.progressSec >= interval) {
    action.progressSec -= interval;
    // A mastered recipe is made two at a time, when there is enough for two (XjoeCZ), and the
    // queue's job has two left to make.
    const room = job ? job.qty - job.made : Infinity;
    if (room >= 2 && madeTwoAtATime(g.state, def) && canPerform(g.state, def).ok && hasForTwo(g.state, def) && completeAction(g, def) && job) job.made++;
    if (!completeAction(g, def)) {
      // Out of what it needs: on to the next job, or back to meditation, rather than standing idle
      // at a tenth of the cultivation until somebody notices (a player's suggestion).
      if (job) g.state.craftQueue.shift();
      if (!job || !runQueue(g)) backToMeditation(g);
      return;
    }
    if (job && ++job.made >= job.qty) {
      g.state.craftQueue.shift();
      g.log(`Work queue: ${def.name} done, ${job.qty} times.`, 'success');
      if (!runQueue(g)) backToMeditation(g);
      return;
    }
    interval = effectiveInterval(g, def);
  }
}
