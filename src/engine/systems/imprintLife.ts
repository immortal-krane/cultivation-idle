// The Life branch of the Imprint rework (data/imprints.ts), with Ageless and the Life confluences:
// Remembered Scriptures' preferred manual, Soul-Bound Abode's layout, Seasoned Meridians' familiar
// pill, Name on the Gate's privilege, Ageless's final retreat, Incense Across Lifetimes' rest stop,
// Gentle Fate's rescue and Patient Fields' replanting. Game.createCharacter, inventory.ts, legacy.ts,
// carryVisits.ts, secretRealm.ts, farming.ts and sect.ts call in.

import { ITEMS } from '../../data/items';
import { MANUALS } from '../../data/manuals';
import { REALMS } from '../../data/realms';
import { SECT_RANKS } from '../../data/sects';
import { RETREAT_YEARS_SHARE } from '../../data/imprints';
import { addItem, itemCount } from './inventory';
import { spendStones, type GameContext, type GameState } from '../state';
import { carries } from './carryRecords';
import { impNow, impOf, marksOf, onceIn, owns, prefsNow, prefsOf } from './imprints';
import { roomLayouts, setOutLayout } from './furniture';
import type { RoomKey } from '../../data/abodeRooms';

// ── At birth: the manual and the layout a life before chose ─────────────────────────────────────

/** Remembered Scriptures and Soul-Bound Abode: what the life before chose, taken up as the new one begins. */
export function afterBirth(g: GameContext): void {
  const s = g.state;
  const a = s.legacy.carry?.active.imp;
  if (!a) return;
  if (a.manual && owns(s, 'rememberedManuals') && MANUALS[a.manual] && s.player.learnedManuals.includes(a.manual) && s.player.manual !== a.manual) {
    s.player.manual = a.manual;
    g.log(`📖 Remembered Scriptures: you take up the ${MANUALS[a.manual].name} again, as you chose before the wheel.`, 'info');
  }
  if (a.layout && owns(s, 'soulBoundAbode')) {
    const rooms = Object.keys(s.abode.layouts ?? {}) as RoomKey[];
    for (const room of rooms) {
      const i = roomLayouts(s, room).findIndex((l) => l.name === a.layout);
      if (i >= 0) setOutLayout(g, room, i);
    }
  }
  delete a.manual;
  delete a.layout;
}

/** Soul-Bound Abode: the names of saved layouts, any of which the next life can open on. */
export function layoutNames(state: GameState): string[] {
  return [...new Set(Object.values(state.abode.layouts ?? {}).flatMap((list) => (list ?? []).map((l) => l.name)))];
}

/** Choose the manual or layout the next life opens with; null to leave it as it falls. */
export function chooseForNext(g: GameContext, what: 'manual' | 'layout', value: string | null): boolean {
  const s = g.state;
  const picks = (s.legacy.carry ??= { life: {}, picks: {}, active: {} }).picks;
  const imp = (picks.imp ??= {});
  if (what === 'manual') {
    if (value !== null && (!owns(s, 'rememberedManuals') || !s.player.learnedManuals.includes(value))) return false;
    if (value === null) delete imp.manual;
    else imp.manual = value;
  } else {
    if (value !== null && (!owns(s, 'soulBoundAbode') || !layoutNames(s).includes(value))) return false;
    if (value === null) delete imp.layout;
    else imp.layout = value;
  }
  g.invalidate();
  return true;
}

// ── Seasoned Meridians ──────────────────────────────────────────────────────────────────────────

const pillKey = (itemId: string) => ITEMS[itemId]?.doseOf ?? itemId;

/** Pills you could make your familiar one: those taken this life or in the ring. */
export function meridianOptions(state: GameState): string[] {
  if (!owns(state, 'pillTolerance')) return [];
  const held = Object.keys(state.bank).filter((id) => ITEMS[id]?.pill && !ITEMS[id].pill!.book && itemCount(state, id) > 0);
  return [...new Set([...Object.keys(state.resistance.byPill), ...held].map(pillKey))].filter((id) => ITEMS[id]?.pill);
}

/** Pin the familiar pill, kept from life to life (unset: the first pill you take in a life). */
export function chooseMeridians(g: GameContext, itemId: string): boolean {
  const s = g.state;
  if (!owns(s, 'pillTolerance') || !meridianOptions(s).includes(pillKey(itemId))) return false;
  const family = pillKey(itemId);
  prefsOf(s).familiarPill = family;
  impOf(s).meridians = { family, realms: impNow(s).meridians?.realms ?? [] };
  g.log(`🧪 Seasoned Meridians: ${ITEMS[family].name} is your familiar pill. Its first dose in each realm leaves no toxicity.`, 'info');
  g.invalidate();
  return true;
}

/** The familiar pill of this life: the one it began with, else the one pinned. Null until a first pill decides it. */
export function familiarFamily(state: GameState): string | null {
  return impNow(state).meridians?.family ?? prefsNow(state).familiarPill ?? null;
}

/** Whether a dose of this pill now leaves no toxicity: the familiar pill's first in this realm (the first pill of a life becomes it). */
export function familiarDose(state: GameState, itemId: string): boolean {
  if (!owns(state, 'pillTolerance') || !ITEMS[itemId]?.pill) return false;
  const family = familiarFamily(state) ?? pillKey(itemId);
  return family === pillKey(itemId) && !impNow(state).meridians?.realms.includes(state.player.realm);
}

export function noteFamiliarDose(state: GameState, itemId: string): void {
  if (!familiarDose(state, itemId)) return;
  const m = (impOf(state).meridians ??= { family: familiarFamily(state) ?? pillKey(itemId), realms: [] });
  m.realms = onceIn(m.realms, state.player.realm);
}

// ── Name on the Gate's privilege ────────────────────────────────────────────────────────────────

const ELDER = SECT_RANKS.findIndex((r) => r.name === 'Elder');

/** Whether the privilege can be chosen: the gate opened in your old name, and none chosen yet. */
export function privilegeOpen(state: GameState): boolean {
  const gate = state.legacy.carry?.active.gate;
  return !!gate?.used && state.sect.id === gate.sectId && !impNow(state).privilege && carries(state, 'nameOnGate');
}

export function choosePrivilege(g: GameContext, privilege: 'hall' | 'commission'): boolean {
  const s = g.state;
  if (!privilegeOpen(s)) return false;
  impOf(s).privilege = privilege;
  g.log(
    privilege === 'hall'
      ? '⛩️ The training hall you once held opens to you again: the sect’s bonuses count as an Elder’s until your own rank passes it.'
      : '⛩️ An old commission is yours again: your stipend is paid at the rank above yours until you are promoted past an Elder.',
    'realm',
  );
  g.invalidate();
  return true;
}

const privilegeHere = (state: GameState, p: 'hall' | 'commission') => impNow(state).privilege === p && state.legacy.carry?.active.gate?.sectId === state.sect.id;

/** The sect bonus multiplier with the hall privilege counted. */
export function sectRankMult(state: GameState): number {
  const own = SECT_RANKS[state.sect.rank].mult;
  return privilegeHere(state, 'hall') && state.sect.rank < ELDER ? Math.max(own, SECT_RANKS[ELDER].mult) : own;
}

/** The stipend's rank multiplier with the commission privilege counted. */
export function sectStipendMult(state: GameState): number {
  const own = SECT_RANKS[state.sect.rank].stipend;
  return privilegeHere(state, 'commission') && state.sect.rank < ELDER ? SECT_RANKS[Math.min(SECT_RANKS.length - 1, state.sect.rank + 1)].stipend : own;
}

// ── Ageless: the final retreat ──────────────────────────────────────────────────────────────────

/** Spirit stones the final retreat asks, by realm. */
export const retreatCost = (realm: number) => Math.round(200 * Math.pow(3, realm));
/** Years the final retreat buys: a share of this realm's lifespan. */
export const retreatYears = (realm: number) => Math.round(REALMS[realm].lifespan * RETREAT_YEARS_SHARE);
/** How long the offer holds death off before old age takes you anyway, in years. */
export const RETREAT_GRACE_YEARS = 1;

/** Whether the final retreat is on offer now: Ageless held, old age at the door, and not taken this life. */
export const retreatOffered = (state: GameState) => impNow(state).retreatAt !== undefined && !impNow(state).retreatTaken;

/**
 * Called as old age would end the life. True if the end is held off: the final retreat is offered, or
 * waiting on your answer. Once a life.
 */
export function holdForRetreat(g: GameContext): boolean {
  const s = g.state;
  if (!owns(s, 'ageless') || s.legacy.marks?.retreatLife === s.legacy.lives) return false;
  const imp = impOf(s);
  if (imp.retreatTaken) return false;
  if (imp.retreatAt === undefined) {
    imp.retreatAt = s.player.ageYears;
    g.log(`⏳ Ageless: old age is at the door, but you may go into a final retreat. ${retreatYears(s.player.realm)} more years for ${retreatCost(s.player.realm).toLocaleString()} spirit stones, or let this life end now. The choice is on the Legacy page.`, 'danger');
    g.invalidate();
  }
  return s.player.ageYears < imp.retreatAt + RETREAT_GRACE_YEARS;
}

/** Answer the final retreat: take it, paying, or let the life end as it would have. */
export function answerRetreat(g: GameContext, take: boolean): boolean {
  const s = g.state;
  if (!retreatOffered(s)) return false;
  const imp = impOf(s);
  if (take) {
    const cost = retreatCost(s.player.realm);
    if (s.spiritStones < cost) return false;
    spendStones(s, cost, 'Ageless');
    s.player.lifespanBonus += retreatYears(s.player.realm);
    g.log(`⏳ You seal yourself into a final retreat. ${retreatYears(s.player.realm)} more years are yours, and no more after them.`, 'realm');
  }
  imp.retreatTaken = true;
  marksOf(s).retreatLife = s.legacy.lives;
  // Let pass: old age comes for you at once (legacy.ts, checkLifespan).
  if (!take) imp.retreatAt = -RETREAT_GRACE_YEARS;
  g.invalidate();
  return true;
}

// ── Incense Across Lifetimes: the rest stop ─────────────────────────────────────────────────────

/** Whether the place you went back to is a rest stop now, and its use this realm waits. */
export function restStopOpen(state: GameState): boolean {
  const i = state.legacy.carry?.active.incense;
  if (!i || !carries(state, 'incenseAcrossLifetimes')) return false;
  if (i.answer !== 'hospitality' && i.answer !== 'repairs' && i.answer !== 'amends') return false;
  return !impNow(state).rest?.includes(state.player.realm);
}

/** Pills the rest stop resupplies you with. */
export const REST_PILLS = 5;

/** Use the rest stop, once a realm: your wounds tended, or supplies for the road. */
export function useRestStop(g: GameContext, way: 'wounds' | 'supply'): boolean {
  const s = g.state;
  if (!restStopOpen(s)) return false;
  const i = s.legacy.carry!.active.incense!;
  const imp = impOf(s);
  imp.rest = onceIn(imp.rest, s.player.realm);
  if (way === 'wounds') {
    s.buffs = s.buffs.filter((b) => b.kind !== 'injury');
    g.log(`🪔 Near ${i.place} they tend your wounds as one of their own. Every wound is closed.`, 'success');
  } else {
    const pill = s.autoHeal?.itemId && ITEMS[s.autoHeal.itemId]?.pill ? s.autoHeal.itemId : 'minor_healing_pill';
    addItem(s, pill, REST_PILLS);
    g.log(`🪔 Near ${i.place} they fill your pack for the road: ${REST_PILLS}× ${ITEMS[pill].name}.`, 'success');
  }
  g.invalidate();
  return true;
}

// ── Gentle Fate: a rescue earned by a kindness ──────────────────────────────────────────────────

/** A kind deed done for someone with a name earns one rescue, if none is held. */
export function earnRescue(g: GameContext, who: string): void {
  const s = g.state;
  if (!owns(s, 'gentleFate') || impNow(s).rescue) return;
  impOf(s).rescue = true;
  g.log(`🌙 Gentle Fate: ${who} will not forget this. If a secret realm ever hurls you out, they will be there to save half your bag.`, 'success');
}

/** Spend the rescue as a secret realm throws you out: half the unsecured bag is kept. True if it was. */
export function useRescue(g: GameContext, bag: Record<string, number>, bagStones: number): { bag: Record<string, number>; stones: number } | null {
  const s = g.state;
  if (!impNow(s).rescue || !owns(s, 'gentleFate')) return null;
  impOf(s).rescue = false;
  const kept: Record<string, number> = {};
  for (const [id, qty] of Object.entries(bag)) if (Math.floor(qty / 2) > 0) kept[id] = Math.floor(qty / 2);
  g.log('🌙 Gentle Fate: someone you once helped pulls you clear as the realm throws you out. Half your bag comes with you.', 'success');
  return { bag: kept, stones: Math.floor(bagStones / 2) };
}

// ── Patient Fields ──────────────────────────────────────────────────────────────────────────────

/** Turn Patient Fields' replanting on or off. */
export function setReplant(g: GameContext, on: boolean): boolean {
  if (!owns(g.state, 'patientFields')) return false;
  impOf(g.state).replant = on;
  g.invalidate();
  return true;
}

/** Whether a field just harvested is sown again from your own seed: on, while you cultivate or are secluded, once a field until you tend it. */
export function replantsNow(state: GameState, index: number): boolean {
  const imp = impNow(state);
  if (!imp.replant || !owns(state, 'patientFields') || imp.replanted?.includes(index)) return false;
  const t = state.action?.type;
  return t === 'meditate' || !!state.seclusion?.termId;
}

export function noteReplanted(state: GameState, index: number): void {
  const imp = impOf(state);
  imp.replanted = onceIn(imp.replanted, index);
}

/** A field you plant by hand is yours to tend again. */
export function tendedByHand(state: GameState, index: number): void {
  const r = state.legacy.carry?.life.imp?.replanted;
  if (r?.includes(index)) impOf(state).replanted = r.filter((i) => i !== index);
}

