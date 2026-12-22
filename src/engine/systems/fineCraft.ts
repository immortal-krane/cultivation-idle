import { an } from '../numText';
import { ROOM_BY_ID, type RoomId } from '../../data/abode';
import { QUALITY_SKILLS } from '../../data/crafting';
import { ITEMS } from '../../data/items';
import { SKILLS } from '../../data/skills';
import type { SkillId, ToolKind } from '../../data/types';
import { chance } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { roomLevel } from './abode';
import { handAt } from './handcraft';
import { addItem, itemCount, removeItem } from './inventory';
import { effectiveLuck, luckChanceMult } from './luck';
import { skillLevel } from './skills';
import { isQualitySkill, toolQuality } from './crafting';
import { witness } from './natures';

/**
 * A fine craft (roadmap stage 58, Release 1): what a craft does when it goes very well, or when you
 * push it. All of it is for the batch you work by hand at its station (systems/handcraft.ts), except
 * the omen, which any batch that comes out far above its usual grade shows. Idle crafting gives what
 * it always gave.
 *
 * - **Omens**: a batch at the top two grades, or two grades above what the recipe usually gives,
 *   shows a sign over the work in the Chronicle.
 * - **Pushing**: once a batch has been worked by hand you may push it further, for more quality and a
 *   chance it bursts. A burst loses that batch and nothing else, and only ever when you chose to push.
 * - **A pill's own tribulation**: a Heaven-Grade pill worked by hand calls clouds over the cauldron.
 *   Stand through them for a little more of it, or let them pass.
 * - **Masterpieces**: at level 99, with the finest tool in the rack and the craft's room built to the
 *   top, a hand-worked batch at the top grade now and then gives one piece a grade above the top.
 */

/** What pushing adds to a worked batch's quality, and the chance it bursts. */
export const PUSH_QUALITY = 12;
export const PUSH_BURST = 0.3;

/** The chance of standing through a pill's tribulation, before Alchemy's level adds to it. */
export const PILL_STORM_BASE = 0.6;
export const PILL_STORM_MAX = 0.9;

/** The chance a hand-worked batch at the top grade gives a masterpiece, once you are ready for one. */
export const MASTERPIECE_CHANCE = 0.03;
/** The same for a batch pushed further, when it does not burst: the risk is what buys it. */
export const MASTERPIECE_CHANCE_PUSHED = 0.05;
/** The grade above the top, reached only by a masterpiece (data/crafting.ts). */
export const MASTERPIECE_TIER = 5;
export const MASTERPIECE_LEVEL = 99;

/** The room in the cave abode each craft is worked in, where it has one. */
const CRAFT_ROOM: Partial<Record<SkillId, RoomId>> = {
  alchemy: 'alchemyRoom',
  forging: 'forge',
  formations: 'formationCore',
  puppetry: 'puppetWorkshop',
};

/** The sign over the work, by craft. */
const OMEN: Partial<Record<SkillId, string>> = {
  alchemy: 'Pill clouds gather over the cauldron, and the room smells of rain',
  forging: 'A ring of light stands on the anvil for a breath after the last blow',
  talismans: 'The ink moves on the paper by itself before it settles',
  formations: 'The array hums, and every flag turns to face the same way',
  cuisine: 'The steam off the dish rises in a slow spiral and does not break',
  puppetry: 'The puppet turns its head toward you before you have strung it',
};

/** The words for a batch that burst, by craft. */
const BURST: Partial<Record<SkillId, string>> = {
  alchemy: 'The furnace bursts',
  forging: 'The blade cracks across',
  talismans: 'The paper tears under the brush',
  formations: 'The array flares and goes dark',
  cuisine: 'The wok scorches it black',
  puppetry: 'The frame snaps at the joints',
};

/** Whether a batch that came out at `tier`, where the recipe usually gives `usual`, shows an omen. */
export function isOmen(tier: number, usual: number): boolean {
  return tier >= 3 || tier >= usual + 2;
}

/** Writes the omen for a batch of `skill` into the Chronicle. */
export function showOmen(g: GameContext, skill: SkillId, itemName: string): void {
  addStat(g.state, 'omens');
  g.log(`✨ ${OMEN[skill] ?? 'The work shines for a moment'}: ${itemName}.`, 'craft');
  witness(g, 'craft', `Made ${itemName}`);
}

// ── Pushing ──────────────────────────────────────────────────────────────────────────────────────

/** Why the batch of `skill` cannot be pushed now, or null. */
export function pushBlocker(state: GameState, skill: SkillId): string | null {
  // The batch by hand beside your main work (systems/handcraft.ts), or the main work's batch once tended.
  const at = handAt(state, skill);
  if (!at) return 'Work the batch by hand first.';
  const hand = at.hand;
  if (!isQualitySkill(skill) || hand.quality <= 0) return 'Only a batch with grades to raise can be pushed.';
  if (hand.pushed) return 'You have pushed this batch already.';
  return null;
}

/** Pushes the batch you worked by hand: more quality, and a chance it bursts when it comes out. */
export function pushHand(g: GameContext, skill: SkillId): boolean {
  const s = g.state;
  if (pushBlocker(s, skill)) return false;
  const { def, hand } = handAt(s, skill)!;
  hand.quality += PUSH_QUALITY;
  hand.pushed = true;
  g.log(`You push the ${def.name} past where it wants to stop: +${PUSH_QUALITY} quality, and ${an(`${Math.round(PUSH_BURST * 100)}%`)} chance it bursts.`, 'info');
  g.invalidate();
  return true;
}

/** The words when a pushed batch of `skill` bursts. */
export function burstWords(skill: SkillId, name: string): string {
  return `💥 ${BURST[skill] ?? 'The work breaks apart'}. The ${name} is lost, and nothing else.`;
}

// ── A pill's own tribulation ─────────────────────────────────────────────────────────────────────

/** The chance of standing through a pill's tribulation. */
export function pillStormChance(state: GameState): number {
  return Math.min(PILL_STORM_MAX, PILL_STORM_BASE + skillLevel(state, 'alchemy') / 330);
}

/** How many more pills standing through the storm gives, for a batch of `qty`. */
export const pillStormGift = (qty: number) => Math.max(1, Math.floor(qty / 2));

/** Clouds over the cauldron for a Heaven-Grade batch worked by hand. */
export function callPillStorm(g: GameContext, itemId: string, qty: number): void {
  g.state.crafting.pillStorm = { itemId, qty };
  g.log(`⛈️ Clouds gather over your ${ITEMS[itemId]?.name ?? 'pill'}. Stand through them at the cauldron, or let them pass.`, 'warning');
}

/** Stands through the pill's tribulation: more of the pill, or one lost to the lightning. */
export function standPillStorm(g: GameContext): 'stood' | 'lost' | null {
  const s = g.state;
  const storm = s.crafting.pillStorm;
  if (!storm) return null;
  s.crafting.pillStorm = null;
  const name = ITEMS[storm.itemId]?.name ?? 'pill';
  if (chance(s.rng, pillStormChance(s))) {
    const gift = pillStormGift(storm.qty);
    addItem(s, storm.itemId, gift);
    addStat(s, 'pillStormsStood');
    g.log(`The bolts pass through the cauldron and leave it brighter: ${gift} more ${name}.`, 'success');
    g.invalidate();
    return 'stood';
  }
  if (itemCount(s, storm.itemId) > 0) removeItem(s, storm.itemId, 1);
  g.log(`A bolt finds the cauldron: one ${name} is lost to it.`, 'warning');
  g.invalidate();
  return 'lost';
}

/** Lets the clouds pass: nothing gained, nothing lost. */
export function letPillStormPass(g: GameContext): void {
  if (!g.state.crafting.pillStorm) return;
  g.state.crafting.pillStorm = null;
  g.log('You let the clouds pass. The pills are as they were.', 'info');
  g.invalidate();
}

// ── Masterpieces ─────────────────────────────────────────────────────────────────────────────────

/** The best quality any tool of a kind can have. */
const BEST_TOOL: Partial<Record<ToolKind, number>> = {};
for (const item of Object.values(ITEMS)) {
  const t = item.tool;
  if (t) BEST_TOOL[t.kind] = Math.max(BEST_TOOL[t.kind] ?? 0, t.quality);
}

/** What still stands between you and a masterpiece of `skill`, each in a few words; empty when ready. */
export function masterpieceNeeds(state: GameState, skill: SkillId): string[] {
  const out: string[] = [];
  const tool = QUALITY_SKILLS[skill];
  if (!tool) return ['This craft has no grades'];
  if (skillLevel(state, skill) < MASTERPIECE_LEVEL) out.push(`${SKILLS[skill].name} level ${MASTERPIECE_LEVEL}`);
  if (toolQuality(state, tool) < (BEST_TOOL[tool] ?? 0)) out.push(`the finest ${tool} in the rack`);
  const room = CRAFT_ROOM[skill];
  if (room && roomLevel(state, room) < ROOM_BY_ID[room].maxLevel) out.push(`your ${ROOM_BY_ID[room].name} built to its top`);
  return out;
}

/** The chance now of a masterpiece from a hand-worked batch of `skill` at the top grade. */
export function masterpieceChance(g: GameContext, skill: SkillId, pushed = false): number {
  if (masterpieceNeeds(g.state, skill).length) return 0;
  return (pushed ? MASTERPIECE_CHANCE_PUSHED : MASTERPIECE_CHANCE) * luckChanceMult(effectiveLuck(g.state, g.mods()));
}

/** Records a masterpiece made of `itemId` (already in the bag): the Chronicle, the stats and the list. */
export function recordMasterpiece(g: GameContext, skill: SkillId, itemId: string): void {
  const s = g.state;
  (s.crafting.masterpieces ??= []).push({ itemId, skill, age: Math.floor(s.player.ageYears), maker: s.player.name });
  addStat(s, 'masterpieces');
  g.log(`🏮 A masterpiece. ${s.player.name}'s ${ITEMS[itemId]?.name ?? 'work'} will be spoken of after you.`, 'craft');
}
