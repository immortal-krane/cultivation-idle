// The twelve extra perks of the Imprint rework (data/imprints.ts): Borrowed Dawn, The Spare Pill, A
// Third Answer, Dao in the Workshop, The Body Remembers Its Shape, A Rival Worth Keeping, Salvage the
// Prototype, Master and Apprentice, A Collector's Bargain, Returning Customer, The Heirloom Chest and
// Guardian at the Gate. The systems they touch call in; the Legacy page's Imprint panel chooses.

import { ACQUIRED_BY_ID, gradeRealm, PHYSIQUE_STAGE_NAMES, PHYSIQUE_TOP } from '../../data/physiques';
import {
  BARGAIN_GIVE, DAWN_CHANCE, DAWN_SHARE, SPAR_RELATION, SPAR_SHARE, WORKSHOP_DAOS, WORKSHOP_PER_LEVEL,
} from '../../data/imprints';
import { MONSTERS, PATHS } from '../../data/combat';
import { DAOS, type DaoId } from '../../data/daos';
import { ITEMS } from '../../data/items';
import { MERCHANT_BY_ID } from '../../data/merchants';
import { REALMS } from '../../data/realms';
import { RIVAL_BY_ID } from '../../data/rivals';
import { BEAST_BY_ID } from '../../data/beasts';
import { SKILL_ACTIONS as ACTION_TABLE } from '../../data/skills';
import type { PathId, SkillId } from '../../data/types';
import { levelFromXp, xpForLevel } from '../xp';
import { spendStones, type GameContext, type GameState } from '../state';
import { chance } from '../rng';
import { impNow, impOf, marksOf, onceIn, owns, prefsNow, prefsOf } from './imprints';
import { ordinaryGood } from './imprintCraft';
import { addItem, itemCount, removeItem } from './inventory';

const SKILL_ACTIONS = Object.values(ACTION_TABLE);

// ── Borrowed Dawn ───────────────────────────────────────────────────────────────────────────────

/** Choose how the first hour away is spent: progress as ever, or half of it set aside for the next breakthrough. */
export function setDawn(g: GameContext, way: 'progress' | 'stability'): boolean {
  if (!owns(g.state, 'borrowedDawn')) return false;
  // Kept from life to life (the passive rework): set once, on the Cultivation page.
  prefsOf(g.state).dawn = way;
  g.invalidate();
  return true;
}

/** An hour into time away: with stability chosen, half that hour's Qi is set aside as preparation. */
export function borrowDawn(g: GameContext, qiThatHour: number): void {
  const s = g.state;
  if (dawnWay(s) !== 'stability' || !owns(s, 'borrowedDawn') || qiThatHour <= 0 || impNow(s).dawnPrep) return;
  const taken = Math.min(s.player.cultivation, qiThatHour * DAWN_SHARE);
  if (taken <= 0) return;
  s.player.cultivation -= taken;
  impOf(s).dawnPrep = DAWN_CHANCE;
  g.log(`🌅 Borrowed Dawn: half of your first hour away went into steadying yourself: +${Math.round(DAWN_CHANCE * 100)}% on your next breakthrough.`, 'info');
}

/** How the first hour away is spent: as set (progress unless changed). */
export const dawnWay = (state: GameState): 'progress' | 'stability' => prefsNow(state).dawn ?? impNow(state).dawn ?? 'progress';

/** The breakthrough chance Borrowed Dawn has set aside, until the next attempt spends it. */
export const dawnChance = (state: GameState) => (owns(state, 'borrowedDawn') ? (impNow(state).dawnPrep ?? 0) : 0);

export function spendDawn(state: GameState): void {
  if (impNow(state).dawnPrep) delete impOf(state).dawnPrep;
}

// ── The Spare Pill ──────────────────────────────────────────────────────────────────────────────

/** Why the Spare Pill cannot be armed now, or null. */
export function spareBlocker(state: GameState): string | null {
  if (!owns(state, 'sparePill')) return 'Engrave The Spare Pill first.';
  if (impNow(state).spare?.includes(state.player.realm)) return 'A pill has been kept in this realm already.';
  return null;
}

/**
 * The Spare Pill (Imprint Tree), by itself once a realm: a breakthrough that held, and would have held
 * without its pills, gives back the dearest of them.
 */
export function keepSparePill(g: GameContext, roll: number, unassisted: number, pills: string[]): void {
  const s = g.state;
  if (spareBlocker(s) || !pills.length || roll >= unassisted) return;
  const imp = impOf(s);
  delete imp.spareArmed;
  imp.spare = onceIn(imp.spare, s.player.realm);
  const dearest = [...pills].sort((a, b) => (ITEMS[b]?.sellPrice ?? 0) - (ITEMS[a]?.sellPrice ?? 0))[0];
  addItem(s, dearest, 1);
  g.log(`💊 The Spare Pill: the breakthrough would have held on its own. ${ITEMS[dearest].name} goes back in your ring.`, 'success');
}

// ── Dao in the Workshop ─────────────────────────────────────────────────────────────────────────

/** The elemental Daos that suit this craft (awake or not: the binding stays from life to life). */
export function workshopDaos(state: GameState, skill: string): DaoId[] {
  if (!owns(state, 'daoWorkshop')) return [];
  return (Object.keys(WORKSHOP_DAOS) as DaoId[]).filter((d) => WORKSHOP_DAOS[d]!.includes(skill));
}

/**
 * The craft and Dao bound: the binding set, else the craft with the most comprehension and its
 * highest-level suited Dao. Null without the perk or a craft any Dao suits.
 */
export function workshopBinding(state: GameState): { skill: string; dao: DaoId } | null {
  if (!owns(state, 'daoWorkshop')) return null;
  const pin = prefsNow(state).workshop;
  if (pin && workshopDaos(state, pin.skill).includes(pin.dao)) return pin;
  const crafts = [...new Set(Object.values(WORKSHOP_DAOS).flat() as string[])].filter((k) => state.skills[k as SkillId]);
  const seconds = (k: string) => Object.values(state.skills[k as SkillId].comprehension ?? {}).reduce((a, b) => a + b, 0);
  const skill = crafts.reduce<string | null>((best, k) => (best === null || seconds(k) > seconds(best) ? k : best), null);
  if (!skill) return null;
  const daos = workshopDaos(state, skill);
  const dao = daos.reduce((best, d) => ((state.daos[d]?.level ?? 0) > (state.daos[best]?.level ?? 0) ? d : best), daos[0]);
  return { skill, dao };
}

/** Bind an elemental Dao to a craft that suits it; the binding stays from life to life. */
export function bindWorkshop(g: GameContext, dao: DaoId, skill: string): boolean {
  const s = g.state;
  if (!workshopDaos(s, skill).includes(dao)) return false;
  prefsOf(s).workshop = { skill, dao };
  g.log(`⚒️ Dao in the Workshop: your ${DAOS[dao].name} is bound to your ${skill}.`, 'info');
  g.invalidate();
  return true;
}

/** What Dao in the Workshop multiplies this craft's time by: 1 − WORKSHOP_PER_LEVEL a level of the bound Dao. */
export function workshopPace(state: GameState, skill: string): number {
  const w = workshopBinding(state);
  if (!w || w.skill !== skill) return 1;
  return 1 - WORKSHOP_PER_LEVEL * (state.daos[w.dao]?.level ?? 0);
}

// ── The Body Remembers Its Shape ────────────────────────────────────────────────────────────────

/** Note the bodies a life finished, for every life after (called at rebirth). */
export function noteFinishedBodies(old: GameState, next: GameState): void {
  const done = old.physique.bodies.filter((b) => b.stage >= PHYSIQUE_TOP && ACQUIRED_BY_ID[b.id]).map((b) => b.id);
  if (!done.length) return;
  const m = marksOf(next);
  for (const id of done) m.finished = onceIn(m.finished, id);
}

/**
 * The Body Remembers Its Shape: a body any past life finished, other than the one Smith's Own Bones
 * keeps, is tempered faster to Grade 3 and its first failed trials are forgiven (Smith's old two ways).
 */
export function bodyRemembered(state: GameState, body: string): boolean {
  return owns(state, 'bodyRemembers') && !!state.legacy.marks?.finished?.includes(body) && state.legacy.carry?.active.imp?.keptBody?.id !== body;
}

// ── Smith's Own Bones ───────────────────────────────────────────────────────────────────────────

/** The bodies that can be kept: every forged body past Unformed. */
export function bonesOptions(state: GameState): { id: string; stage: number }[] {
  return state.physique.bodies.filter((b) => b.stage > 0 && ACQUIRED_BY_ID[b.id]).map((b) => ({ id: b.id, stage: b.stage }));
}

/** The body kept at the wheel: the one pinned, else the last finished to the top grade, else the highest graded. */
export function keptBodyChoice(state: GameState): { id: string; stage: number } | null {
  if (!owns(state, 'smithsOwnBones')) return null;
  const all = bonesOptions(state);
  if (!all.length) return null;
  const pin = all.find((b) => b.id === prefsNow(state).bones);
  if (pin) return pin;
  const top = all.filter((b) => b.stage >= PHYSIQUE_TOP);
  if (top.length) return top[top.length - 1];
  return all.reduce((best, b) => (b.stage > best.stage ? b : best), all[0]);
}

export function chooseBones(g: GameContext, body: string): boolean {
  if (!bonesOptions(g.state).some((b) => b.id === body)) return false;
  prefsOf(g.state).bones = body;
  g.invalidate();
  return true;
}

/**
 * The kept body at birth and at each new realm: in the first body slot, its method known, at the
 * highest grade it earned whose trial your realm has reached. It rises by itself as the realms come.
 */
export function wakeKeptBody(g: GameContext): boolean {
  const grade = raiseKeptBody(g.state);
  if (grade === null) return false;
  const def = ACQUIRED_BY_ID[g.state.legacy.carry!.active.imp!.keptBody!.id];
  g.log(`🦴 Smith's Own Bones: your ${def.name} remembers itself, ${PHYSIQUE_STAGE_NAMES[grade]}.`, 'success');
  g.invalidate();
  return true;
}

/** The state half of wakeKeptBody (also at rebirth): the grade it rose to, or null. */
export function raiseKeptBody(s: GameState): number | null {
  const kept = s.legacy.carry?.active.imp?.keptBody;
  const def = kept && ACQUIRED_BY_ID[kept.id];
  if (!kept || !def || !owns(s, 'smithsOwnBones')) return null;
  let b = s.physique.bodies.find((x) => x.id === kept.id);
  if (!b) {
    b = { id: kept.id, stage: 0, progress: 0 };
    s.physique.bodies.unshift(b);
    if (!def.element && !s.physique.learned.includes(kept.id)) s.physique.learned.push(kept.id);
  }
  let grade = 0;
  while (grade < kept.stage && gradeRealm(def, grade) <= s.player.realm) grade++;
  if (grade <= b.stage) return null;
  b.stage = grade;
  b.progress = 0;
  delete b.fails;
  return grade;
}

// ── A Rival Worth Keeping ───────────────────────────────────────────────────────────────────────

/** Rivals warm enough to spar with. */
export function sparPartners(state: GameState): string[] {
  if (!owns(state, 'rivalWorthKeeping')) return [];
  return Object.entries(state.rivals).filter(([id, r]) => RIVAL_BY_ID[id] && r.relation >= SPAR_RELATION).map(([id]) => id);
}

/** Pin the rival you spar with (kept from life to life); unset, the warmest. */
export function markSparPartner(g: GameContext, rival: string): boolean {
  const s = g.state;
  if (!owns(s, 'rivalWorthKeeping') || !RIVAL_BY_ID[rival]) return false;
  prefsOf(s).spar = rival;
  g.invalidate();
  return true;
}

/** The rival you would spar with now: the one pinned if warm enough, else the warmest. */
export function sparPartner(state: GameState): string | null {
  const all = sparPartners(state);
  if (!all.length) return null;
  const pin = prefsNow(state).spar;
  if (pin && all.includes(pin)) return pin;
  return all.reduce((best, id) => (state.rivals[id].relation > state.rivals[best].relation ? id : best), all[0]);
}

export function sparBlocker(state: GameState): string | null {
  if (!owns(state, 'rivalWorthKeeping')) return 'Engrave A Rival Worth Keeping first.';
  if (!sparPartner(state)) return `No rival thinks well enough of you yet (${SPAR_RELATION} regard).`;
  if (impNow(state).sparring?.realms.includes(state.player.realm)) return 'You have sparred in this realm.';
  return null;
}

/**
 * A Rival Worth Keeping (Imprint Tree), by itself at a realm's first breakthrough: a spar with the
 * partner, a quarter of a level of your path. Win or lose, still friends.
 */
export function spar(g: GameContext): boolean {
  const s = g.state;
  if (sparBlocker(s)) return false;
  const rival = sparPartner(s)!;
  const sp = (impOf(s).sparring = { rival, realms: onceIn(impNow(s).sparring?.realms, s.player.realm) });
  const path = s.player.activePath as PathId;
  const cap = REALMS[s.player.realm].skillCap;
  const level = levelFromXp(s.paths[path].xp, cap);
  const xp = (xpForLevel(level + 1) - xpForLevel(level)) * SPAR_SHARE;
  s.paths[path].xp += Math.max(0, xp);
  g.log(`🤺 You spar with ${RIVAL_BY_ID[sp.rival].name}. Neither of you holds back, and neither minds: ${PATHS[path].name} +${Math.round(xp).toLocaleString()} XP.`, 'success');
  g.invalidate();
  return true;
}

// ── Salvage the Prototype ───────────────────────────────────────────────────────────────────────

// ── A Collector's Bargain ───────────────────────────────────────────────────────────────────────

/** A boss's ordinary trophies: the goods it drops that are not keys, treasures or money. */
function trophies(bossId: string): string[] {
  const m = MONSTERS[bossId];
  return m?.boss ? m.loot.map((l) => l.itemId).filter((id) => ordinaryGood(id) && !ITEMS[id].equip?.slot) : [];
}

/** Trades the collection book offers: three of one trophy you hold for one of the same boss you have never had. */
export function bargains(state: GameState): { boss: string; give: string; get: string }[] {
  if (!owns(state, 'collectorsBargain')) return [];
  const out: { boss: string; give: string; get: string }[] = [];
  for (const m of Object.values(MONSTERS)) {
    if (!m.boss) continue;
    const list = trophies(m.id);
    const give = list.filter((id) => itemCount(state, id) >= BARGAIN_GIVE);
    const want = list.filter((id) => !state.codex.items[id]);
    for (const g of give) for (const w of want) if (g !== w) out.push({ boss: m.id, give: g, get: w });
  }
  return out;
}

export function strikeBargain(g: GameContext, boss: string, give: string, get: string): boolean {
  const s = g.state;
  if (!bargains(s).some((b) => b.boss === boss && b.give === give && b.get === get)) return false;
  removeItem(s, give, BARGAIN_GIVE);
  addItem(s, get, 1);
  s.codex.items[get] = (s.codex.items[get] ?? 0) + 1;
  g.log(`📚 A collector takes ${BARGAIN_GIVE}× ${ITEMS[give].name} for one ${ITEMS[get].name}.`, 'loot');
  g.invalidate();
  return true;
}

// ── Returning Customer ──────────────────────────────────────────────────────────────────────────

/** Merchants you have traded with. */
export function customerOptions(state: GameState): string[] {
  if (!owns(state, 'returningCustomer')) return [];
  return Object.entries(state.merchants).filter(([id, r]) => MERCHANT_BY_ID[id] && r.bought.length > 0).map(([id]) => id);
}

/** The merchant you are a returning customer of: the one chosen this life, else the one you have bought most from. */
export function customerMerchant(state: GameState): string | null {
  if (!owns(state, 'returningCustomer')) return null;
  const chosen = impNow(state).customer?.merchant;
  if (chosen && MERCHANT_BY_ID[chosen]) return chosen;
  const all = customerOptions(state);
  return all.length ? all.reduce((best, id) => (state.merchants[id].bought.length > state.merchants[best].bought.length ? id : best), all[0]) : null;
}

/** A hold still good: placed on this visit or the one before it (it lapses at the next restock but one). */
export function heldListing(state: GameState, visitNow: number): { itemId: string; qty: number; price: number; visit: number } | null {
  const h = impNow(state).customer?.hold;
  return h && visitNow <= h.visit + 1 ? h : null;
}

/** Hold one listing at its posted price, while at the stall: one hold at a time. */
export function holdListing(g: GameContext, offer: { itemId: string; qty: number; price: number }, visit: number, merchant: string): boolean {
  const s = g.state;
  const c = impNow(s).customer;
  if (customerMerchant(s) !== merchant || (c?.hold && visit <= c.hold.visit + 1)) return false;
  impOf(s).customer = { merchant, hold: { itemId: offer.itemId, qty: offer.qty, price: offer.price, visit } };
  g.log(`🛒 ${MERCHANT_BY_ID[merchant].name} sets ${ITEMS[offer.itemId].name} aside for you at ${offer.price.toLocaleString()} spirit stones, until their next visit.`, 'info');
  g.invalidate();
  return true;
}

/** Buy what is held, from wherever you are. */
export function buyHeld(g: GameContext, visitNow: number): boolean {
  const s = g.state;
  const h = heldListing(s, visitNow);
  if (!h || s.spiritStones < h.price) return false;
  spendStones(s, h.price, 'Wandering merchants');
  addItem(s, h.itemId, h.qty);
  delete impOf(s).customer!.hold;
  g.log(`🛒 You collect what was held for you: ${h.qty > 1 ? `${h.qty}× ` : ''}${ITEMS[h.itemId].name}.`, 'loot');
  g.invalidate();
  return true;
}

// ── The Heirloom Chest ──────────────────────────────────────────────────────────────────────────

/** The sealed piece comes back once the new life can take it up. */
export function tickHeirloom(g: GameContext): void {
  const s = g.state;
  const h = s.legacy.carry?.active.imp?.heirloom;
  if (!h || h.given || !owns(s, 'heirloomChest')) return;
  const item = ITEMS[h.item];
  if (!item?.equip || s.player.realm < item.equip.realmReq) return;
  h.given = true;
  addItem(s, h.item, 1);
  g.log(`🧰 The Heirloom Chest opens: your ${item.name}, from a life before, is in your ring.`, 'loot');
}

// ── Guardian at the Gate ────────────────────────────────────────────────────────────────────────

/** The beasts at your side that can guard: neither out hunting nor breeding in the pen. Their names. */
export function guardians(state: GameState): string[] {
  if (!owns(state, 'guardianGate')) return [];
  const pair = state.beasts.pair;
  return state.beasts.companions
    .map((uid) => state.beasts.owned.find((x) => x.uid === uid && uid !== null && !x.hunt && !(pair && (pair.a === x.uid || pair.b === x.uid))))
    .filter((b): b is NonNullable<typeof b> => !!b)
    .map((b) => b.nick ?? BEAST_BY_ID[b.species]?.name ?? 'your beast');
}

/** The beast that turns the realm's first raid on your abode, or null once one has this realm. */
export function guardianBeast(state: GameState): string | null {
  if (impNow(state).guarded?.includes(state.player.realm)) return null;
  return guardians(state)[0] ?? null;
}

/** Guardian at the Gate: a new pretender is turned away by your beasts, a third of the time for each (all three, always). */
export function guardiansTurnPretender(g: GameContext): string[] | null {
  const names = guardians(g.state);
  return names.length && chance(g.state.rng, Math.min(1, names.length / 3)) ? names : null;
}

/** The guardian turns the raid at the door, once a realm. True if it did. */
export function guardianTurns(g: GameContext): string | null {
  const name = guardianBeast(g.state);
  if (!name) return null;
  const imp = impOf(g.state);
  imp.guarded = onceIn(imp.guarded, g.state.player.realm);
  return name;
}
