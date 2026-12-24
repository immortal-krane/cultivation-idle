// The crafts of the Steam world (docs/world-plan/TWO-LANDS-PLAN.md, S4 and S5): who has shown them what, what they have made, and
// the making. Kept among what they remember (systems/known.ts), so it lasts through every life: `craft.<craft>` is written down
// when a teacher takes them on, and each piece by its own id when it is first made.
//
// Making pays nothing but the piece. The profession it counts for learns from it once on a real day.
import { ITEMS } from '../../data/items';
import { CRAFT_RANKS, CRAFTS, isDeed, PIECE_BY_ID, PIECES, PIECES_A_RANK, SKILL_LESSON_SHARE, type CraftId, type CraftRank, type Piece } from '../../data/steamCrafts';
import { RAWS } from '../../data/steamGoods';
import { realmTitle } from '../../data/realms';
import { SKILLS } from '../../data/skills';
import type { SkillId } from '../../data/types';
import { wallClock } from '../clock';
import type { GameContext, GameState } from '../state';
import { xpForLevel } from '../xp';
import { RANKED } from './blessing';
import { localDay } from './festivals';
import { addItem, itemCount, payAnyGrade } from './inventory';
import { hadBy, metToday, noteMet, noteStamp, stepOf, takeStep } from './known';
import { cannotPart, type Given } from './knownGive';
import { senses } from './sense';
import { gainSkillXp, skillLevel } from './skills';
import { isUnlocked } from './tutorial';

const begun = (craft: CraftId): string => `craft.${craft}`;
const pieceMark = (id: string): string => `made.${id}`;
const recipeMark = (id: string): string => `recipe.${id}`;

export const hasMade = (s: GameState, id: string): boolean => stepOf(s, pieceMark(id)) > 0;
export const piecesMade = (s: GameState, craft: CraftId): string[] => PIECES.filter((p) => p.craft === craft && hasMade(s, p.id)).map((p) => p.id);
/** Nobody yet until a teacher takes them on, then a rank for every three different pieces. */
export function craftRank(s: GameState, craft: CraftId): CraftRank {
  if (!stepOf(s, begun(craft))) return 0;
  return Math.min(4, 1 + Math.floor(piecesMade(s, craft).length / PIECES_A_RANK)) as CraftRank;
}
export const knowsRecipe = (s: GameState, id: string): boolean => stepOf(s, recipeMark(id)) > 0;

/** A teacher takes them on. False when somebody has already. */
export function beginCraft(g: GameContext, craft: CraftId): boolean {
  if (g.state.legacy.seasonal || !Object.hasOwn(CRAFTS, craft) || !takeStep(g.state, begun(craft), 1)) return false;
  g.log(`${CRAFTS[craft].name}: you are ${CRAFT_RANKS[1]} now.`, 'success');
  g.invalidate();
  return true;
}
/** Somebody shows them how a thing is made that nobody makes unshown. False when they know it. */
export function learnRecipe(g: GameContext, id: string): boolean {
  if (g.state.legacy.seasonal || !PIECE_BY_ID[id]?.taught || !takeStep(g.state, recipeMark(id), 1)) return false;
  g.log(`You know now how it is made: ${PIECE_BY_ID[id].name}.`, 'success');
  g.invalidate();
  return true;
}

const LESSON = (skill: SkillId): string => `lesson.${skill}`;
/** The day's lesson in a profession, and what is told of it. A day on which nothing could be learned is not used up. */
export function skillLesson(g: GameContext, skill: SkillId): string {
  const s = g.state;
  const today = localDay(wallClock());
  if (s.legacy.seasonal || hadBy(s, LESSON(skill), today)) return '';
  const { name } = SKILLS[skill];
  if (!isUnlocked(s, `skill:${skill}`)) return `There was something in it about ${name}. You will make more of that later on.`;
  const level = skillLevel(s, skill);
  const xp = Math.floor((xpForLevel(level + 1) - xpForLevel(level)) * SKILL_LESSON_SHARE);
  if (xp <= 0 || !noteStamp(s, LESSON(skill), today)) return '';
  gainSkillXp(g, skill, xp);
  return `It counts for your ${name} today.`;
}

/** It is made or done: written down the first time, with the rank it may bring, and the day's lesson. */
export function notePiece(g: GameContext, id: string): string[] {
  const s = g.state;
  const p = PIECE_BY_ID[id];
  if (!p || s.legacy.seasonal) return [];
  const out: string[] = [];
  if (p.craft) {
    const was = craftRank(s, p.craft);
    if (was > 0 && takeStep(s, pieceMark(id), 1)) {
      const now = craftRank(s, p.craft);
      out.push(`${CRAFTS[p.craft].name}: a new piece, ${p.name.charAt(0).toLowerCase()}${p.name.slice(1)}.`);
      if (now > was) { const line = `${CRAFTS[p.craft].name}: you are ${CRAFT_RANKS[now]} now.`; out.push(line); g.log(line, 'success'); }
    }
  }
  const skill = p.skill ?? (p.craft ? CRAFTS[p.craft].skill : null);
  if (skill) out.push(skillLesson(g, skill));
  return out.filter(Boolean);
}

const asGiven = (p: Piece, n = 1): Given[] => (p.uses ?? []).map(([itemId, qty]) => ({ itemId, qty: qty * n }));
/** What stands between them and this piece, but for what it is made of, or null. */
export function rankWhy(s: GameState, p: Piece): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (p.craft && craftRank(s, p.craft) < p.rank) return craftRank(s, p.craft) === 0 ? 'Nobody has shown you how.' : `That is for ${CRAFT_RANKS[p.rank]}. Make other pieces first.`;
  if (p.taught && !knowsRecipe(s, p.id)) return 'Nobody has shown you how.';
  if (p.realm !== undefined && s.player.realm < p.realm) return `It wants ${realmTitle(p.realm)}.`;
  return null;
}
/** Why it cannot be made or done now, or null. */
export function pieceWhy(s: GameState, id: string): string | null {
  const p = PIECE_BY_ID[id];
  if (!p) return 'There is nothing to make.';
  const shut = rankWhy(s, p);
  if (shut) return shut;
  if (p.from) return 'That is not made in the hand. It has to be left to itself for a while.';
  return isDeed(p) ? null : cannotPart(s, asGiven(p));
}
/** Hand over what so many of a piece are made of. */
export const partWith = (s: GameState, p: Piece, n = 1): void => { for (const { itemId, qty } of asGiven(p, n)) payAnyGrade(s, itemId, qty); };
export const partWhy = (s: GameState, p: Piece, n = 1): string | null => (p.uses ? cannotPart(s, asGiven(p, n)) : null);

/** Make it, or write down that it was done. What is told of it, and nothing when it cannot be. */
export function makePiece(g: GameContext, id: string): string[] {
  const s = g.state;
  const p = PIECE_BY_ID[id];
  if (!p || pieceWhy(s, id)) return [];
  const out: string[] = [];
  partWith(s, p);
  if (p.makes) { addItem(s, p.makes[0], p.makes[1]); out.push(`You have made ${p.makes[1]} ${ITEMS[p.makes[0]].name}.`); g.log(out[0], 'loot'); }
  out.push(...notePiece(g, id));
  g.invalidate();
  return out;
}

const rawMark = (raw: string): string => `raw.${raw}`;
/** Why there is none of it for them now, or null. */
export function rawWhy(s: GameState, raw: string): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (!Object.hasOwn(RAWS, raw)) return 'There is nothing here.';
  const { realm = 0, sense = 0 } = RAWS[raw];
  if (s.player.realm < realm || !senses(s, sense)) return 'You find nothing that is not ordinary mud.';
  return metToday(s, rawMark(raw)) ? 'You have had enough of it for one day.' : null;
}
/** The tool of theirs that brings one more of it, or null. */
export function rawTool(s: GameState, raw: string): string | null {
  const tool = Object.hasOwn(RAWS, raw) ? RAWS[raw].tool : undefined;
  return tool && itemCount(s, tool) >= 1 ? tool : null;
}
export function gatherRaw(g: GameContext, raw: string): boolean {
  if (rawWhy(g.state, raw) || !noteMet(g.state, rawMark(raw))) return false;
  const { itemId } = RAWS[raw];
  const qty = RAWS[raw].qty + (rawTool(g.state, raw) ? 1 : 0);
  addItem(g.state, itemId, qty);
  g.log(`You bring back ${qty} ${ITEMS[itemId].name}.`, 'loot');
  g.invalidate();
  return true;
}
