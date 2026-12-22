import { QUALITY_SKILLS, gradesForSkill } from '../../data/crafting';
import { gradedItemId, isGraded, ITEMS } from '../../data/items';
import { REFINED } from '../../data/refined';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import type { SkillActionDef, SkillId } from '../../data/types';
import { addStat, spendStones, type GameContext, type GameState } from '../state';
import { abilityValue } from './daoAbilities';
import { addItem, itemCount, removeItem } from './inventory';
import { recipeFor, skillLevel } from './skills';
import { calendar } from './time';

/**
 * Craft unions (roadmap stage 58, Release 3): one for each graded craft, with a hall in every city.
 * Join for a fee; each game year (a real day) the union sets an exam, so many of one recipe at a set
 * grade or better, handed in that year. Passing wins the union's hallmark, kept for this life: what
 * that craft makes sells for more, and the union's market opens. A failed or missed exam costs
 * nothing but the year.
 */

export const UNION_SKILLS = Object.keys(QUALITY_SKILLS) as SkillId[];

export const UNION_NAMES: Partial<Record<SkillId, string>> = {
  alchemy: 'the Cinnabar Furnace Union',
  forging: 'the Thousand Hammers Union',
  talismans: 'the Vermilion Brush Union',
  formations: 'the Nine Palaces Union',
  cuisine: 'the Five Flavours Union',
  puppetry: 'the Silent Strings Union',
};

/** What a hallmark adds to the price of what its craft makes. */
export const HALLMARK_SELL_MULT = 1.15;
/** How many an exam asks for. */
export const EXAM_QTY = 5;
/** The union market's price, as a share over what the market pays you for it. */
const MARKET_MARKUP = 2;

export const joinFee = (state: GameState) => 500 * (1 + state.player.realm);

export function union(state: GameState, skill: SkillId) {
  return state.unions?.[skill] ?? { joined: false, hallmark: false, passedYear: null as number | null };
}

/** This year's exam for a craft: a recipe a few levels under yours, so many of it, at a set grade or better. */
export function examFor(state: GameState, skill: SkillId): { def: SkillActionDef; itemId: string; qty: number; tier: number; year: number } | null {
  const year = calendar(state).year;
  const level = skillLevel(state, skill);
  const pool = Object.values(SKILL_ACTIONS)
    .filter((a) => a.skill === skill && !a.lost && !a.hidden && a.level <= Math.max(1, level - 5) && a.level >= level - 30 && (a.realmReq ?? 0) <= state.player.realm)
    .filter((a) => a.outputs.some((o) => o.chance === undefined && isGraded(o.itemId)))
    .sort((a, b) => a.id.localeCompare(b.id));
  if (!pool.length) return null;
  // The same exam all year for a craft, a different one the next.
  const n = [...`${skill}:${year}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const def = pool[n % pool.length];
  const itemId = def.outputs.find((o) => o.chance === undefined && isGraded(o.itemId))!.itemId;
  return { def, itemId, qty: EXAM_QTY, tier: level >= 60 ? 3 : level >= 30 ? 2 : 1, year };
}

/** The graded ids that answer an exam: its item at the grade asked or any better. */
export function examAnswers(exam: { itemId: string; tier: number }): string[] {
  return [0, 1, 2, 3, 4, 5].filter((t) => t >= exam.tier).map((t) => gradedItemId(exam.itemId, t)).filter((id, i, all) => ITEMS[id] && all.indexOf(id) === i);
}

export function examHeld(state: GameState, exam: { itemId: string; tier: number }): number {
  return examAnswers(exam).reduce((n, id) => n + itemCount(state, id), 0);
}

export function joinBlocker(state: GameState, skill: SkillId): string | null {
  if (!UNION_SKILLS.includes(skill)) return 'This craft has no union.';
  if (union(state, skill).joined) return 'You are a member already.';
  if (state.spiritStones < joinFee(state)) return `Joining costs ${joinFee(state).toLocaleString()} spirit stones.`;
  return null;
}

export function joinUnion(g: GameContext, skill: SkillId): boolean {
  const s = g.state;
  if (joinBlocker(s, skill)) return false;
  spendStones(s, joinFee(s), 'Craft unions');
  (s.unions ??= {})[skill] = { ...union(s, skill), joined: true };
  g.log(`You join ${UNION_NAMES[skill]}. Its exam is set each year.`, 'success');
  g.invalidate();
  return true;
}

export function examBlocker(state: GameState, skill: SkillId): string | null {
  const u = union(state, skill);
  if (!u.joined) return 'Join the union first.';
  const exam = examFor(state, skill);
  if (!exam) return 'The union has no exam for you yet. Raise the craft a little.';
  if (u.passedYear === exam.year) return 'You have passed this year’s exam.';
  if (examHeld(state, exam) < exam.qty) return `Bring ${exam.qty} ${ITEMS[gradedItemId(exam.itemId, exam.tier)].name} or finer.`;
  return null;
}

/** Hands in this year's exam: the lowest grades that pass go first. */
export function sitExam(g: GameContext, skill: SkillId): boolean {
  const s = g.state;
  if (examBlocker(s, skill)) return false;
  const exam = examFor(s, skill)!;
  let left = exam.qty;
  for (const id of examAnswers(exam)) {
    const take = Math.min(left, itemCount(s, id));
    if (take > 0) removeItem(s, id, take);
    left -= take;
    if (left <= 0) break;
  }
  const had = union(s, skill).hallmark;
  (s.unions ??= {})[skill] = { joined: true, hallmark: true, passedYear: exam.year };
  addStat(s, 'unionExamsPassed');
  g.log(had ? `${UNION_NAMES[skill]} passes your work again this year.` : `You pass ${UNION_NAMES[skill]}'s exam. Your ${SKILLS[skill].name} now carries its hallmark.`, 'success');
  g.invalidate();
  return true;
}

/**
 * What one of an item sells for at a market, wherever it is sold (the ring, the counter, a junk
 * sale): a hallmark's share when its craft's union has passed you, and To Unmake's on gear. The
 * ring once showed the hallmark and the counter paid To Unmake, each without the other.
 */
export function sellValue(state: GameState, itemId: string): number {
  const def = ITEMS[itemId];
  if (!def) return 0;
  const by = recipeFor(itemId);
  const hallmark = by && state.unions?.[by.skill]?.hallmark ? HALLMARK_SELL_MULT : 1;
  const unmake = def.equip ? 1 + abilityValue(state, 'destruction') / 100 : 1;
  return Math.round(def.sellPrice * hallmark * unmake);
}

/** The union market's goods for a craft: the refined materials worked into it, at a fair price. */
export function unionMarket(skill: SkillId): { itemId: string; price: number }[] {
  return REFINED.filter((r) => r.usedIn === skill).map((r) => ({ itemId: r.id, price: ITEMS[r.id].sellPrice * MARKET_MARKUP }));
}

export function buyFromUnion(g: GameContext, skill: SkillId, itemId: string, qty: number): boolean {
  const s = g.state;
  const good = unionMarket(skill).find((x) => x.itemId === itemId);
  const n = Math.max(1, Math.floor(Number(qty)) || 1);
  if (!union(s, skill).hallmark || !good || s.spiritStones < good.price * n) return false;
  spendStones(s, good.price * n, 'Craft unions');
  addItem(s, itemId, n);
  g.invalidate();
  return true;
}

/** The grade names an exam's tier is said in. */
export const examGradeName = (skill: SkillId, tier: number) => gradesForSkill(skill)[tier]?.name ?? '';
