import {
  CHILDREN_MAX,
  COMFORT_AFFINITY,
  COMFORT_DAYS,
  COMFORT_LINES,
  FAR_PEOPLE,
  LOAN_DUE_DAYS,
  LOAN_LATE_AFFINITY,
  LOAN_MIND_EVERY,
  LOAN_SHORT,
  LOAN_STONES,
  NEWS_CHANCE_PER_DAY,
  NEWS_KEEP,
  NEWS_LINES,
  PASTIME_BY_ID,
  PASTIME_MOOD,
  PASTIMES,
  SWORN_AFFINITY,
  SWORN_ALLY_SHARE,
  SWORN_LINES,
  SWORN_MAX,
  VISIT_CHANCE_PER_DAY,
  VISIT_LINES,
  VISIT_ROAD_DAYS,
  VISIT_SPAR_INSIGHT,
  VISIT_WINE_HEART,
  type NewsKind,
  type PastimeDef,
  type VisitKind,
} from '../../data/circle';
import { BEAST_BY_ID } from '../../data/beasts';
import { COMPANIONS, COMPANION_BY_ID, type CompanionDef } from '../../data/companions';
import { fillPronouns } from '../../data/pronouns';
import { DAY_REAL_SEC } from '../../data/time';
import { amount } from '../numText';
import { earnStones, freshCircle, spendStones, type CircleState, type GameContext, type GameState } from '../state';
import { beastName, findBeast } from './beasts';
import { affinity, changeAffinity, companionStats } from './companions';
import { gainInsight } from './dao';
import { friendTier } from './friendship';
import { favourDao, natureOf } from './natures';
import { inSeclusion } from './seclusion';

// Your circle has a life (roadmap stage 60, Release 2; data/circle.ts, docs/STAGE-60-PEOPLE-PLAN.md).
//
// Rolls here never draw from the game's random stream (state.rng): a visit or a letter must not move
// what a fight or a gathering trip rolls later in the life, so pacing stays what it was. Each day's
// roll is a hash of the day, the life and what is being rolled for.

/** The circle slice, made whole on a save that has none (a test's hand-built state). */
export function circle(state: GameState): CircleState {
  return (state.circle ??= freshCircle());
}

const today = (state: GameState) => Math.floor(state.time.worldSec / DAY_REAL_SEC);

/** A number in [0, 1) fixed by the day, the life and what it is for. */
function roll(state: GameState, what: string): number {
  const text = `${today(state)}|${state.createdAt}|${state.legacy.lives}|${state.player.name}|${what}`;
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), h | 1);
  h ^= h + Math.imul(h ^ (h >>> 7), h | 61);
  return ((h ^ (h >>> 14)) >>> 0) / 4294967296;
}

function pickBy<T>(state: GameState, what: string, list: readonly T[]): T {
  return list[Math.floor(roll(state, what) * list.length)];
}

function say(def: CompanionDef, text: string, extra: Record<string, string> = {}): string {
  let out = text.replaceAll('{name}', def.name);
  for (const [k, v] of Object.entries(extra)) out = out.replaceAll(`{${k}}`, v);
  return fillPronouns(out, 'c', def.gender);
}

/** Realm scale for stones, as an encounter's haul (systems/natures.ts, favourStones). */
const stonesAt = (state: GameState, base: number) => Math.round(base * Math.pow(4, state.player.realm));

// ── Friends who come to you ─────────────────────────────────────────

/** Who may turn up at your door: close friends, your sworn kin first among them. */
export function visitors(state: GameState): CompanionDef[] {
  return COMPANIONS.filter((d) => friendTier(state, d.id) === 'close');
}

/** Whether your purse is thin enough that a friend would lend to you. */
export function shortOfStones(state: GameState): boolean {
  return state.spiritStones < stonesAt(state, LOAN_SHORT);
}

function visit(g: GameContext, def: CompanionDef): void {
  const s = g.state;
  const c = circle(s);
  const kinds: VisitKind[] = shortOfStones(s) && !c.loan ? ['loan'] : c.road ? ['wine', 'spar'] : ['wine', 'spar', 'road'];
  const kind = pickBy(s, `visit-kind|${def.id}`, kinds);
  const line = say(def, pickBy(s, `visit-line|${def.id}`, VISIT_LINES[kind]));
  let what = '';
  if (kind === 'wine') {
    const before = s.player.daoHeart;
    s.player.daoHeart = Math.min(100, s.player.daoHeart + VISIT_WINE_HEART);
    if (s.player.daoHeart > before) what = ` Dao Heart +${s.player.daoHeart - before}.`;
  } else if (kind === 'spar') {
    const dao = favourDao(s, def.id);
    const insight = Math.round(VISIT_SPAR_INSIGHT * Math.pow(3, s.player.realm));
    gainInsight(g, dao, insight);
    what = ` ${amount(insight)} insight.`;
  } else if (kind === 'road') {
    c.road = { id: def.id, untilDay: today(s) + VISIT_ROAD_DAYS };
    what = say(def, ' {c:They} fights beside you until tomorrow.');
  } else {
    const stones = stonesAt(s, LOAN_STONES);
    earnStones(s, stones, 'loan');
    c.loan = { id: def.id, stones, day: today(s), mindedDay: today(s) };
    what = ` ${amount(stones)} spirit stones, paid back by itself once you hold twice that.`;
  }
  g.log(`🏮 ${line}${what}`, 'success');
  g.invalidate();
}

/** A loan paid back as soon as you can, and minded by the lender's nature while it is not. */
function tendLoan(g: GameContext): void {
  const s = g.state;
  const c = circle(s);
  const loan = c.loan;
  if (!loan) return;
  const def = COMPANION_BY_ID[loan.id];
  if (s.spiritStones >= loan.stones * 2) {
    spendStones(s, loan.stones, 'loan');
    c.loan = null;
    g.log(`🏮 You paid ${def?.name ?? 'your friend'} back the ${amount(loan.stones)} spirit stones.`, 'info');
    g.invalidate();
    return;
  }
  const day = today(s);
  if (day - loan.day < LOAN_DUE_DAYS || day - loan.mindedDay < LOAN_MIND_EVERY) return;
  loan.mindedDay = day;
  const hard = natureOf(s, loan.id).some((n) => n.id === 'mercenary' || n.id === 'shrewd');
  changeAffinity(g, loan.id, -LOAN_LATE_AFFINITY * (hard ? 2 : 1));
  g.log(`🏮 ${def?.name ?? 'Your friend'} is still waiting on the ${amount(loan.stones)} spirit stones you owe.`, 'warning');
}

/** What the loan waiting asks of you, for the card that lent it. */
export function loanLine(state: GameState, id: string): string | null {
  const loan = circle(state).loan;
  if (!loan || loan.id !== id) return null;
  return `Lent you ${amount(loan.stones)} spirit stones. Paid back by itself once you hold ${amount(loan.stones * 2)}.`;
}

// ── Sworn kin ─────────────────────────────────────────────────────

export function isSworn(state: GameState, id: string): boolean {
  return circle(state).sworn.includes(id);
}

/** What to call the oath with this person: sworn brothers, sisters, or kin. */
export function kinWord(state: GameState, id: string): string {
  const them = COMPANION_BY_ID[id]?.gender;
  const you = state.player.gender;
  return them && them === you ? (you === 'male' ? 'brothers' : 'sisters') : 'kin';
}

export function swearBlocker(state: GameState, id: string): string | null {
  const c = circle(state);
  if (c.sworn.includes(id)) return 'Already sworn.';
  if (friendTier(state, id) !== 'close') return 'Only a close friend.';
  if (affinity(state, id) < SWORN_AFFINITY) return `At ${SWORN_AFFINITY} affinity.`;
  if (c.sworn.length >= SWORN_MAX) return `You have ${SWORN_MAX} sworn kin already.`;
  return null;
}

export function swearKin(g: GameContext, id: string): boolean {
  const s = g.state;
  if (swearBlocker(s, id)) return false;
  const def = COMPANION_BY_ID[id];
  circle(s).sworn.push(id);
  g.log(`🍶 ${say(def, pickBy(s, `sworn|${id}`, SWORN_LINES))}`, 'realm');
  g.invalidate();
  return true;
}

/** Friends beside you in a fight: help on the road, and the first of your sworn kin (systems/allies.ts). */
export function circleAllies(state: GameState, playerAttack: number): { name: string; icon: string; power: number }[] {
  if (playerAttack <= 0) return [];
  const c = circle(state);
  const ids = [c.road && today(state) < c.road.untilDay ? c.road.id : null, c.sworn.find((id) => friendTier(state, id) === 'close') ?? null];
  const out: { name: string; icon: string; power: number }[] = [];
  for (const id of new Set(ids)) {
    const def = id ? COMPANION_BY_ID[id] : null;
    if (!def || state.companions.partner === id) continue;
    const ratio = Math.max(0.3, Math.min(1.2, companionStats(state, def.id).attack / playerAttack));
    out.push({ name: def.name, icon: def.icon, power: ratio * SWORN_ALLY_SHARE });
  }
  return out;
}

// ── News of your circle ─────────────────────────────────────────────

/** Whose news reaches you: friends and your sworn kin, never your Dao companion's (that is the bond's own story). */
function newsSubjects(state: GameState): CompanionDef[] {
  return COMPANIONS.filter((d) => friendTier(state, d.id) !== 'none');
}

function news(g: GameContext, def: CompanionDef): void {
  const s = g.state;
  const c = circle(s);
  const kinds: NewsKind[] = ['breakthrough'];
  if (!c.wed.includes(def.id)) kinds.push('wed');
  else if ((c.children[def.id] ?? 0) < CHILDREN_MAX) kinds.push('child');
  if (!c.comfort) kinds.push('loss');
  const kind = pickBy(s, `news-kind|${def.id}`, kinds);
  const far = pickBy(s, `news-far|${def.id}`, FAR_PEOPLE);
  const text = say(def, pickBy(s, `news-line|${def.id}`, NEWS_LINES[kind]), { far });
  if (kind === 'wed') c.wed.push(def.id);
  if (kind === 'child') c.children[def.id] = (c.children[def.id] ?? 0) + 1;
  if (kind === 'loss') c.comfort = { id: def.id, untilDay: today(s) + COMFORT_DAYS };
  const list = (c.news[def.id] ??= []);
  list.push({ day: today(s), text });
  if (list.length > NEWS_KEEP) list.splice(0, list.length - NEWS_KEEP);
  g.log(`Your circle: ${text}`, kind === 'loss' ? 'warning' : 'info');
  g.invalidate();
}

export function comfortBlocker(state: GameState, id: string): string | null {
  const c = circle(state).comfort;
  if (!c || c.id !== id || today(state) > c.untilDay) return 'Nobody is in mourning.';
  return null;
}

/** Send words of comfort to a friend in mourning: a little warmth, once. */
export function sendComfort(g: GameContext, id: string): boolean {
  const s = g.state;
  if (comfortBlocker(s, id)) return false;
  const def = COMPANION_BY_ID[id];
  circle(s).comfort = null;
  changeAffinity(g, id, COMFORT_AFFINITY);
  g.log(`🕯️ ${say(def, pickBy(s, `comfort|${id}`, COMFORT_LINES))}`, 'info');
  g.invalidate();
  return true;
}

// ── For the fun of it ─────────────────────────────────────────────

/** The idle hours you could spend with someone: people for a person, the beast ones for a beast. */
export function pastimesFor(key: string): PastimeDef[] {
  return PASTIMES.filter((p) => p.with === (key.startsWith('b:') ? 'beast' : 'person'));
}

export function pastimeBlocker(state: GameState, key: string): string | null {
  if (key.startsWith('b:')) return findBeast(state, Number(key.slice(2))) ? null : 'No such beast.';
  if (state.companions.partner === key || friendTier(state, key) === 'close') return null;
  return 'Only your Dao companion or a close friend.';
}

/** Spend an idle hour together. It gives nothing, and is not counted: it is only for the fun of it. */
export function spendIdleHour(g: GameContext, key: string, pastimeId: string): string | null {
  const s = g.state;
  const p = PASTIME_BY_ID[pastimeId];
  if (!p || pastimeBlocker(s, key) || !pastimesFor(key).includes(p)) return null;
  const turn = `${pastimeId}|${key}|${s.time.worldSec}`;
  let line: string;
  if (key.startsWith('b:')) {
    const beast = findBeast(s, Number(key.slice(2)));
    if (!beast || !BEAST_BY_ID[beast.species]) return null;
    line = pickBy(s, turn, p.lines).replaceAll('{name}', beastName(beast));
  } else {
    const def = COMPANION_BY_ID[key];
    const mood = PASTIME_MOOD[natureOf(s, key)[0]?.id ?? ''];
    line = say(def, `${pickBy(s, turn, p.lines)}${mood ? ` ${mood}` : ''}`);
  }
  circle(s).pastime[key] = line;
  g.log(line, 'info');
  g.invalidate();
  return line;
}

// ── Once a day ──────────────────────────────────────────────────────

/** Once a day: help on the road ends, a loan is paid or minded, a friend may come by, and news may arrive. */
export function tickCircle(g: GameContext): void {
  const s = g.state;
  if (!s.created) return;
  const c = circle(s);
  const day = today(s);
  if (c.day === day) return;
  if (c.day < 0) {
    c.day = day;
    return;
  }
  const passed = day - c.day;
  c.day = day;
  // A friend in mourning waits for your words while you are sealed away, as a companion's request does.
  if (c.comfort && inSeclusion(s)) c.comfort.untilDay += passed;
  if (c.road && day >= c.road.untilDay) {
    c.road = null;
    g.invalidate();
  }
  if (c.comfort && day > c.comfort.untilDay) c.comfort = null;
  tendLoan(g);
  const who = visitors(s);
  if (who.length && roll(s, 'visit') < VISIT_CHANCE_PER_DAY) visit(g, pickBy(s, 'visit-who', who));
  const heard = newsSubjects(s);
  if (heard.length && roll(s, 'news') < NEWS_CHANCE_PER_DAY) news(g, pickBy(s, 'news-who', heard));
}
