// The twelve extra perks of the Imprint rework (data/imprints.ts): Borrowed Dawn, The Spare Pill, A
// Third Answer, Dao in the Workshop, The Body Remembers Its Shape, A Rival Worth Keeping, Salvage the
// Prototype, Master and Apprentice, A Collector's Bargain, Returning Customer, The Heirloom Chest and
// Guardian at the Gate. The systems they touch call in; the Legacy page's Imprint panel chooses.

import { ACQUIRED_BY_ID, PHYSIQUE_TOP, STAGE_BONUS_FRACTION } from '../../data/physiques';
import {
  APPRENTICE_UNITS, BARGAIN_GIVE, DAWN_CHANCE, DAWN_SHARE, SPAR_RELATION, SPAR_SHARE, WORKSHOP_CRAFTS, WORKSHOP_DAOS, WORKSHOP_SHARE,
} from '../../data/imprints';
import { MONSTERS, PATHS } from '../../data/combat';
import { DAOS, daoInsightBar, type DaoId } from '../../data/daos';
import { gradedItemId, ITEMS } from '../../data/items';
import { MERCHANT_BY_ID } from '../../data/merchants';
import { REALMS } from '../../data/realms';
import { RIVAL_BY_ID } from '../../data/rivals';
import { BEAST_BY_ID } from '../../data/beasts';
import { SKILL_ACTIONS as ACTION_TABLE } from '../../data/skills';
import type { PathId } from '../../data/types';
import { levelFromXp, xpForLevel } from '../xp';
import { spendStones, type GameContext, type GameState } from '../state';
import { impNow, impOf, marksOf, onceIn, owns } from './imprints';
import { ordinaryGood } from './imprintCraft';
import { addItem, haveForCost, itemCount, payCost, removeItem } from './inventory';

const SKILL_ACTIONS = Object.values(ACTION_TABLE);

// ── Borrowed Dawn ───────────────────────────────────────────────────────────────────────────────

/** Choose how the first hour away is spent: progress as ever, or half of it set aside for the next breakthrough. */
export function setDawn(g: GameContext, way: 'progress' | 'stability'): boolean {
  if (!owns(g.state, 'borrowedDawn')) return false;
  impOf(g.state).dawn = way;
  g.invalidate();
  return true;
}

/** An hour into time away: with stability chosen, half that hour's Qi is set aside as preparation. */
export function borrowDawn(g: GameContext, qiThatHour: number): void {
  const s = g.state;
  if (impNow(s).dawn !== 'stability' || !owns(s, 'borrowedDawn') || qiThatHour <= 0 || impNow(s).dawnPrep) return;
  const taken = Math.min(s.player.cultivation, qiThatHour * DAWN_SHARE);
  if (taken <= 0) return;
  s.player.cultivation -= taken;
  impOf(s).dawnPrep = DAWN_CHANCE;
  g.log(`🌅 Borrowed Dawn: half of your first hour away went into steadying yourself: +${Math.round(DAWN_CHANCE * 100)}% on your next breakthrough.`, 'info');
}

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

export function armSpare(g: GameContext, on: boolean): boolean {
  if (on && spareBlocker(g.state)) return false;
  impOf(g.state).spareArmed = on || undefined;
  g.invalidate();
  return true;
}

/** After a breakthrough that held: if its roll would have held without the pills, one comes back. */
export function keepSparePill(g: GameContext, roll: number, unassisted: number, pills: string[]): void {
  const s = g.state;
  if (!impNow(s).spareArmed || spareBlocker(s) || !pills.length || roll >= unassisted) return;
  const imp = impOf(s);
  delete imp.spareArmed;
  imp.spare = onceIn(imp.spare, s.player.realm);
  addItem(s, pills[0], 1);
  g.log(`💊 The Spare Pill: the breakthrough would have held on its own. ${ITEMS[pills[0]].name} goes back in your ring.`, 'success');
}

// ── A Third Answer ──────────────────────────────────────────────────────────────────────────────

/** Why the riddle under way cannot be drawn again for another Dao, or null. */
export function thirdAnswerBlocker(state: GameState, dao: DaoId): string | null {
  const r = state.daoRiddle;
  if (!owns(state, 'thirdAnswer')) return 'Engrave A Third Answer first.';
  if (!r || r.done || r.against) return 'Only your own riddle, while it is under way.';
  if (r.guesses.length) return 'Only before your first guess.';
  if (impNow(state).thirdAnswer?.includes(state.player.realm)) return 'You have drawn again in this realm.';
  if (dao === r.dao || (state.daos[dao]?.level ?? 0) < 1) return 'Choose another Dao you have glimpsed.';
  return null;
}

/** Note the redraw; the riddle itself is drawn by daoRiddle.ts. */
export function noteThirdAnswer(state: GameState): void {
  const imp = impOf(state);
  imp.thirdAnswer = onceIn(imp.thirdAnswer, state.player.realm);
}

// ── Dao in the Workshop ─────────────────────────────────────────────────────────────────────────

/** Elemental Daos you could bind to this craft. */
export function workshopDaos(state: GameState, skill: string): DaoId[] {
  if (!owns(state, 'daoWorkshop')) return [];
  return (Object.keys(WORKSHOP_DAOS) as DaoId[]).filter((d) => WORKSHOP_DAOS[d]!.includes(skill) && (state.daos[d]?.level ?? 0) >= 1);
}

/** Bind an awake elemental Dao to a craft, once a life. */
export function bindWorkshop(g: GameContext, dao: DaoId, skill: string): boolean {
  const s = g.state;
  if (impNow(s).workshop || !workshopDaos(s, skill).includes(dao)) return false;
  impOf(s).workshop = { dao, skill, realm: s.player.realm, count: 0 };
  g.log(`⚒️ Dao in the Workshop: your ${DAOS[dao].name} is bound to your ${skill}. Its first ${WORKSHOP_CRAFTS} crafts in each realm teach it.`, 'info');
  g.invalidate();
  return true;
}

/** A craft made: if it is the bound one, and the realm's ten are not spent, the Dao learns from it. */
export function workshopCraft(g: GameContext, skill: string, gain: (dao: DaoId, amount: number) => void): void {
  const s = g.state;
  const w = impNow(s).workshop;
  if (!w || w.skill !== skill || !owns(s, 'daoWorkshop')) return;
  const ws = impOf(s).workshop!;
  if (ws.realm !== s.player.realm) {
    ws.realm = s.player.realm;
    ws.count = 0;
  }
  if (ws.count >= WORKSHOP_CRAFTS) return;
  ws.count++;
  gain(ws.dao, daoInsightBar(ws.dao, s.daos[ws.dao]?.level ?? 0) * WORKSHOP_SHARE);
}

// ── The Body Remembers Its Shape ────────────────────────────────────────────────────────────────

/** Note the bodies a life finished, for every life after (called at rebirth). */
export function noteFinishedBodies(old: GameState, next: GameState): void {
  const done = old.physique.bodies.filter((b) => b.stage >= PHYSIQUE_TOP && ACQUIRED_BY_ID[b.id]).map((b) => b.id);
  if (!done.length) return;
  const m = marksOf(next);
  for (const id of done) m.finished = onceIn(m.finished, id);
}

/** The bonuses of a body finished in a life before, any one of which can wake a grade early. */
export function shapeOptions(state: GameState): { body: string; key: string }[] {
  if (!owns(state, 'bodyRemembers')) return [];
  return (state.legacy.marks?.finished ?? []).flatMap((body) => (ACQUIRED_BY_ID[body]?.fullModifiers ?? []).map((m) => ({ body, key: m.key as string })));
}

/** Choose the bonus that wakes a grade early, once a life. */
export function chooseShape(g: GameContext, body: string, key: string): boolean {
  const s = g.state;
  if (impNow(s).shape || !shapeOptions(s).some((o) => o.body === body && o.key === key)) return false;
  impOf(s).shape = { body, key };
  g.log(`🦴 Your body remembers the shape of the ${ACQUIRED_BY_ID[body].name}: one of its gifts wakes a grade early.`, 'info');
  g.invalidate();
  return true;
}

/** Whether this body has a gift waking a grade early. */
export const shapeWakes = (state: GameState, body: string) => impNow(state).shape?.body === body && owns(state, 'bodyRemembers');

/** The bonus fraction a body's modifier counts at, one grade early if it is the shape remembered. */
export function shapeFraction(state: GameState, body: string, key: string, stage: number): number {
  const s = impNow(state).shape;
  const early = s && s.body === body && s.key === key && owns(state, 'bodyRemembers');
  return STAGE_BONUS_FRACTION[Math.min(STAGE_BONUS_FRACTION.length - 1, stage + (early ? 1 : 0))];
}

// ── A Rival Worth Keeping ───────────────────────────────────────────────────────────────────────

/** Rivals warm enough to spar with. */
export function sparPartners(state: GameState): string[] {
  if (!owns(state, 'rivalWorthKeeping')) return [];
  return Object.entries(state.rivals).filter(([id, r]) => RIVAL_BY_ID[id] && r.relation >= SPAR_RELATION).map(([id]) => id);
}

export function markSparPartner(g: GameContext, rival: string): boolean {
  const s = g.state;
  if (!sparPartners(s).includes(rival)) return false;
  const was = impNow(s).sparring;
  impOf(s).sparring = { rival, realms: was?.realms ?? [] };
  g.invalidate();
  return true;
}

export function sparBlocker(state: GameState): string | null {
  const sp = impNow(state).sparring;
  if (!sp || !owns(state, 'rivalWorthKeeping')) return 'Mark a sparring partner first.';
  if (!sparPartners(state).includes(sp.rival)) return `${RIVAL_BY_ID[sp.rival]?.name ?? 'They'} would not spar with you now.`;
  if (sp.realms.includes(state.player.realm)) return 'You have sparred in this realm.';
  return null;
}

/** Spar the partner's recorded build, once a realm: a quarter of a level of your path. Win or lose, still friends. */
export function spar(g: GameContext): boolean {
  const s = g.state;
  if (sparBlocker(s)) return false;
  const sp = impOf(s).sparring!;
  sp.realms = onceIn(sp.realms, s.player.realm);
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

/** Pieces of the lowest grade, of recipes you know, that could be salvaged now: none once one has been this realm. */
export function salvageOptions(state: GameState): string[] {
  if (!owns(state, 'salvagePrototype') || impNow(state).salvaged?.includes(state.player.realm)) return [];
  return Object.keys(state.bank).filter((id) => {
    if (itemCount(state, id) < 1) return false;
    const base = SKILL_ACTIONS.find((a) => a.outputs.some((o) => gradedItemId(o.itemId, 0) === id && o.itemId !== id));
    return !!base && ordinaryGood(id);
  });
}

/** Take a lowest-grade piece apart, once a realm: its ordinary ingredients come back. */
export function salvage(g: GameContext, itemId: string): boolean {
  const s = g.state;
  if (!salvageOptions(s).includes(itemId)) return false;
  const def = SKILL_ACTIONS.find((a) => a.outputs.some((o) => gradedItemId(o.itemId, 0) === itemId));
  if (!def || !removeItem(s, itemId, 1)) return false;
  const made = def.outputs.find((o) => gradedItemId(o.itemId, 0) === itemId)!.qty || 1;
  const back = def.inputs.filter((i) => ordinaryGood(i.itemId)).map((i) => ({ itemId: i.itemId, qty: Math.max(1, Math.floor(i.qty / made)) }));
  for (const b of back) addItem(s, b.itemId, b.qty);
  const imp = impOf(s);
  imp.salvaged = onceIn(imp.salvaged, s.player.realm);
  g.log(`🔧 You take the ${ITEMS[itemId].name} apart: ${back.map((b) => `${b.qty}× ${ITEMS[b.itemId].name}`).join(', ') || 'nothing worth keeping'} back.`, 'success');
  g.invalidate();
  return true;
}

// ── Master and Apprentice ───────────────────────────────────────────────────────────────────────

/** Why an apprentice cannot be set to this recipe now, or null. */
export function apprenticeBlocker(state: GameState, recipeId: string): string | null {
  if (!owns(state, 'masterApprentice')) return 'Engrave Master and Apprentice first.';
  const def = SKILL_ACTIONS.find((a) => a.id === recipeId);
  if (!def || !def.inputs.length) return 'Not a recipe.';
  if (impNow(state).apprentice) return 'Your apprentice is already at work.';
  if ((state.skills[def.skill]?.xp ?? 0) < xpForLevel(def.level)) return 'You do not know this recipe well enough to teach it.';
  const short = def.inputs.find((i) => haveForCost(state, i.itemId) < i.qty * APPRENTICE_UNITS);
  if (short) return `They need ${short.qty * APPRENTICE_UNITS}× ${ITEMS[short.itemId].name} set aside.`;
  return null;
}

/** Set the apprentice to make five of a recipe, its ingredients set aside now. */
export function setApprentice(g: GameContext, recipeId: string): boolean {
  const s = g.state;
  if (apprenticeBlocker(s, recipeId)) return false;
  const def = SKILL_ACTIONS.find((a) => a.id === recipeId)!;
  for (const i of def.inputs) payCost(s, i.itemId, i.qty * APPRENTICE_UNITS);
  impOf(s).apprentice = { recipe: recipeId, left: APPRENTICE_UNITS, progress: 0 };
  g.log(`🧑‍🎓 Your apprentice takes up ${def.name}: ${APPRENTICE_UNITS} to make, at the ordinary pace.`, 'info');
  g.invalidate();
  return true;
}

/** The apprentice's work goes on while you work elsewhere: one unit an ordinary interval, at the lowest grade. */
export function tickApprentice(g: GameContext, dt: number): void {
  const s = g.state;
  const a = impNow(s).apprentice;
  if (!a) return;
  const def = SKILL_ACTIONS.find((x) => x.id === a.recipe);
  if (!def) {
    delete impOf(s).apprentice;
    return;
  }
  const ap = impOf(s).apprentice!;
  ap.progress += dt;
  while (ap.progress >= def.intervalSec && ap.left > 0) {
    ap.progress -= def.intervalSec;
    ap.left--;
    for (const o of def.outputs) addItem(s, gradedItemId(o.itemId, 0), o.qty);
  }
  if (ap.left <= 0) {
    delete impOf(s).apprentice;
    g.log(`🧑‍🎓 Your apprentice has finished: ${APPRENTICE_UNITS} batches of ${def.name} are in your ring.`, 'success');
  }
}

// ── A Collector's Bargain ───────────────────────────────────────────────────────────────────────

/** A boss's ordinary trophies: the goods it drops that are not keys, treasures or money. */
function trophies(bossId: string): string[] {
  const m = MONSTERS.find((x) => x.id === bossId);
  return m?.boss ? m.loot.map((l) => l.itemId).filter((id) => ordinaryGood(id) && !ITEMS[id].equip?.slot) : [];
}

/** Trades the collection book offers: three of one trophy you hold for one of the same boss you have never had. */
export function bargains(state: GameState): { boss: string; give: string; get: string }[] {
  if (!owns(state, 'collectorsBargain')) return [];
  const out: { boss: string; give: string; get: string }[] = [];
  for (const m of MONSTERS) {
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

export function chooseCustomer(g: GameContext, merchant: string): boolean {
  const s = g.state;
  if (!customerOptions(s).includes(merchant)) return false;
  impOf(s).customer = { merchant };
  g.invalidate();
  return true;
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
  if (!c || c.merchant !== merchant || !owns(s, 'returningCustomer') || (c.hold && visit <= c.hold.visit + 1)) return false;
  impOf(s).customer!.hold = { itemId: offer.itemId, qty: offer.qty, price: offer.price, visit };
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

/** Weapons and tools of yours an heirloom could be sealed from: ordinary, equippable, in the ring or in hand. */
export function heirloomOptions(state: GameState): string[] {
  if (!owns(state, 'heirloomChest')) return [];
  const held = [...Object.keys(state.bank).filter((id) => itemCount(state, id) > 0), state.equipment.weapon].filter((id): id is string => !!id);
  return [...new Set(held)].filter((id) => ITEMS[id]?.equip && (ITEMS[id].equip!.slot === 'weapon' || ITEMS[id].category === 'tool') && ordinaryGood(id));
}

/** Seal it for the next life (picks.imp.heirloom); null to unseal. */
export function sealHeirloom(g: GameContext, itemId: string | null): boolean {
  const s = g.state;
  if (itemId !== null && !heirloomOptions(s).includes(itemId)) return false;
  const picks = ((s.legacy.carry ??= { life: {}, picks: {}, active: {} }).picks.imp ??= {});
  if (itemId === null) delete picks.heirloom;
  else picks.heirloom = itemId;
  g.invalidate();
  return true;
}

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

/** The bonded beast that guards the abode: one at your side, not hunting, while you are secluded. */
export function guardianBeast(state: GameState): string | null {
  if (!owns(state, 'guardianGate') || !state.seclusion?.termId || impNow(state).guarded?.includes(state.player.realm)) return null;
  const uid = state.beasts.companions.find((u) => u !== null);
  const b = state.beasts.owned.find((x) => x.uid === uid && !x.hunt);
  const pair = state.beasts.pair;
  if (!b || (pair && (pair.a === b.uid || pair.b === b.uid))) return null;
  return b.nick ?? BEAST_BY_ID[b.species]?.name ?? 'your beast';
}

/** The guardian turns the raid at the door, once a realm. True if it did. */
export function guardianTurns(g: GameContext): string | null {
  const name = guardianBeast(g.state);
  if (!name) return null;
  const imp = impOf(g.state);
  imp.guarded = onceIn(imp.guarded, g.state.player.realm);
  return name;
}
