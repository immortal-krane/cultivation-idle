import { MONSTERS } from '../../data/combat';
import { MASTERED_COMPREHENSION, RUINED_OUTPUT } from '../../data/crafting';
import { spendFavour } from './favours';
import { gradedItemId, isGraded, ITEMS } from '../../data/items';
import { cappedTier, craftTimeMult, isQualitySkill, professionLevelBonus, qualityTier, rollQuality, ruinChance } from './crafting';
import { REALMS, realmTitle } from '../../data/realms';
import { CAPPED_XP_RATE, SKILL_ACTIONS, SKILL_TITLE_RANKS, SKILLS, skillTitle } from '../../data/skills';
import type { SkillActionDef, SkillId } from '../../data/types';
import { chance } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { comprehensionFromXp, levelFromXp } from '../xp';
import type { DaoId } from '../../data/daos';
import { regionGatherBonus } from './map';
import { feedDaos } from './dao';
import { addItem, haveForCost, payCost } from './inventory';
import { effectiveLuck, luckChanceMult } from './luck';
import { gatherTimeBonusPct } from './time';

export function skillCap(state: GameState): number {
  return REALMS[state.player.realm].skillCap;
}

export function skillLevel(state: GameState, skill: SkillId): number {
  return levelFromXp(state.skills[skill].xp, skillCap(state));
}

export function comprehension(state: GameState, def: SkillActionDef): number {
  return comprehensionFromXp(state.skills[def.skill].comprehension[def.id] ?? 0);
}

export function effectiveInterval(g: GameContext, def: SkillActionDef): number {
  const c = comprehension(g.state, def);
  return (def.intervalSec * (1 - c * 0.002) * craftTimeMult(g.state, def)) / (1 + (g.mods().skillSpeedPct + professionLevelBonus(g.state, def.skill).speedPct) / 100);
}

/** Chance to double gathering output / preserve artisan inputs. */
export function bonusChance(g: GameContext, def: SkillActionDef): number {
  const c = comprehension(g.state, def);
  const kind = SKILLS[def.skill].kind;
  const mod = kind === 'gathering' ? g.mods().gatherYieldPct + gatherTimeBonusPct(g.state, def) + professionLevelBonus(g.state, def.skill).yieldPct : g.mods().preserveChancePct;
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
export function gainSkillXp(g: GameContext, skill: SkillId, amount: number): void {
  const data = g.state.skills[skill];
  const cap = skillCap(g.state);
  const before = levelFromXp(data.xp, cap);
  data.xp += before >= cap ? amount * CAPPED_XP_RATE : amount;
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
  if (!(kind === 'artisan' && bonus)) {
    for (const input of def.inputs) payCost(s, input.itemId, input.qty);
  }
  const luckMult = luckChanceMult(effectiveLuck(s, g.mods()));
  // Grandmother Ye's furnace (systems/favours.ts): the next pill she refines for you cannot fail.
  const herFurnace = def.skill === 'alchemy' && spendFavour(g, 'pillCrone', 'she refined it in her own furnace, and it came out whole.');
  const ruined = !herFurnace && chance(s.rng, ruinChance(s, def));
  let xpMult = 1;
  if (ruined) {
    addItem(s, RUINED_OUTPUT, 1);
    xpMult = 0.5;
    addStat(s, 'ruinedBatches');
  }
  for (const out of ruined ? [] : def.outputs) {
    if (out.chance !== undefined && !chance(s.rng, out.chance * luckMult)) continue;
    const qty = kind === 'gathering' && bonus && out.chance === undefined ? out.qty * 2 : out.qty;
    let itemId = out.itemId;
    if (isQualitySkill(def.skill) && out.chance === undefined && isGraded(out.itemId)) {
      const tier = cappedTier(s, def.skill, qualityTier(rollQuality(g, def)));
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
  if (kind === 'gathering' && !ruined) regionGatherBonus(g);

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

export function tickSkill(g: GameContext, dt: number): void {
  const action = g.state.action;
  if (action?.type !== 'skill') return;
  const def = SKILL_ACTIONS[action.actionId];
  if (!def) {
    g.state.action = null;
    return;
  }
  action.progressSec += dt;
  let interval = effectiveInterval(g, def);
  while (action.progressSec >= interval) {
    action.progressSec -= interval;
    // A mastered recipe is made two at a time, when there is enough for two (XjoeCZ).
    if (madeTwoAtATime(g.state, def) && canPerform(g.state, def).ok && hasForTwo(g.state, def)) completeAction(g, def);
    if (!completeAction(g, def)) {
      // Out of what it needs: back to meditation, rather than standing idle at a tenth of the
      // cultivation until somebody notices (a player's suggestion).
      g.state.action = { type: 'meditate' };
      g.log('You return to meditation.', 'info');
      return;
    }
    interval = effectiveInterval(g, def);
  }
}
