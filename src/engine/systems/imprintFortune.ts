// The Fortune branch of the Imprint rework (data/imprints.ts), and Hidden Inheritance's credit: Roots
// Run Deep (Purified Roots), Ancestral Physique (Blood of the Ancients), Fork in the Road (Fated), An
// Appointment with Fate (Heaven's Favour), An Unpaid Kindness's held favour, The Road Not Taken called
// back this life, and One More Bid's reserved lot. character.ts, opportunities.ts, auction.ts,
// aroundFights.ts and abode.ts call in. Only state and data here, so any system can.

import { FATE_FAMILIES, INHERIT_CREDIT_MULT, ROOTS_DEEP_PER_RANK, type FateFamily } from '../../data/imprints';
import { OPPORTUNITY_BY_ID, OPPORTUNITY_INBOX_MAX, type OpportunityDef } from '../../data/opportunities';
import { PHYSIQUES } from '../../data/roots';
import { RANKED_BY_ID } from '../../data/physiqueRanks';
import { wallClock } from '../clock';
import { spendStones, type GameContext, type GameState, type SpiritRoot } from '../state';
import { carryOf } from './carryRecords';
import { impNow, impOf, marksOf, onceIn, owns } from './imprints';

const rank = (state: GameState, perk: string) => state.legacy.perks[perk] ?? 0;

// ── Roots Run Deep (Purified Roots) ─────────────────────────────────────────────────────────────

/** Purity more for the one element chosen at birth, on top of what every element already has. */
export const deepBonus = (state: GameState) => rank(state, 'rootPurity') * ROOTS_DEEP_PER_RANK;

/** The root as it is born with the chosen element deepened, never past 100. */
export function deepenRoot(root: SpiritRoot, element: string | null | undefined, bonus: number): SpiritRoot {
  if (!element || bonus <= 0 || !root.elements.some((e) => e.element === element)) return root;
  return { ...root, elements: root.elements.map((e) => (e.element === element ? { ...e, purity: Math.min(100, e.purity + bonus) } : e)) };
}

// ── Ancestral Physique (Blood of the Ancients) ──────────────────────────────────────────────────

/** Note a gifted body this life has been, for every life after. */
export function noteBody(state: GameState, id: string | null): void {
  if (!id || !PHYSIQUES.some((p) => p.id === id)) return;
  const m = marksOf(state);
  m.physiques = onceIn(m.physiques, id);
}

/** Bodies a life before awakened that can sleep in this one's blood, by choice. Secret and story bodies keep their own roads. */
export function ancestralOptions(state: GameState): string[] {
  if (!owns(state, 'physiqueChance')) return [];
  return (state.legacy.marks?.physiques ?? []).filter((id) => PHYSIQUES.some((p) => p.id === id) && RANKED_BY_ID[id]);
}

/** A body chosen to sleep in the blood wakes at the first breakthrough that can wake one, for sure. */
export const ancestralSure = (state: GameState, id: string) => impNow(state).ancestral === id;

// ── Hidden Inheritance's credit ─────────────────────────────────────────────────────────────────

/** Credit toward cave rooms and the grounds, if taken at birth in place of stones. */
export const buildCredit = (state: GameState) => impNow(state).credit ?? 0;

/** The credit a life is born with when it takes it in place of Hidden Inheritance's stones. */
export const creditFor = (stones: number) => stones * INHERIT_CREDIT_MULT;

/** Pay for building: credit first, stones for the rest. The caller checked it can be paid. */
export function payBuilding(state: GameState, cost: number): void {
  const credit = buildCredit(state);
  const fromCredit = Math.min(credit, cost);
  if (fromCredit > 0) impOf(state).credit = credit - fromCredit;
  spendStones(state, cost - fromCredit, 'Cave abode');
}

/** What can be spent on building: stones and credit together. */
export const buildingPurse = (state: GameState) => state.spiritStones + buildCredit(state);

// ── Fork in the Road (Fated) and An Appointment with Fate (Heaven's Favour) ─────────────────────

/** An encounter anyone could meet: not one about a rival, a companion, an echo or a carried debt. */
const ordinary = (o: OpportunityDef) => !o.rival && !o.companion && !o.echo && !o.carried && !o.followUpOnly;

export function familyOf(o: OpportunityDef): FateFamily {
  if (o.rival || o.companion || o.echo) return 'people';
  if (o.sources.includes('explore')) return 'treasure';
  if (o.sources.includes('meditate')) return 'insight';
  return 'battle';
}

/** The family an appointment waits on, if one is set. */
export const appointment = (state: GameState): FateFamily | null => {
  const f = impNow(state).fate?.family;
  return f && f in FATE_FAMILIES ? (f as FateFamily) : null;
};

/** Why an appointment cannot be made now, or null. Once a realm. */
export function appointmentBlocker(state: GameState): string | null {
  if (!owns(state, 'heavensFavor')) return 'Engrave Heaven’s Favour first.';
  if (appointment(state)) return 'An appointment already waits.';
  if (impNow(state).fate?.realms.includes(state.player.realm)) return 'You have made this realm’s appointment.';
  return null;
}

export function makeAppointment(g: GameContext, family: FateFamily): boolean {
  const s = g.state;
  if (appointmentBlocker(s) || !(family in FATE_FAMILIES)) return false;
  const f = (impOf(s).fate ??= { realms: [] });
  f.realms = onceIn(f.realms, s.player.realm);
  f.family = family;
  g.log(`🌟 An appointment with fate: the next encounter will be ${FATE_FAMILIES[family].text}.`, 'info');
  g.invalidate();
  return true;
}

/**
 * Narrow the draw as the Fortune perks ask, before the weighted pick: the appointment's family when
 * any can be met. Returns the candidates to draw from and whether the appointment was kept.
 */
export function fateCandidates<T extends OpportunityDef>(state: GameState, candidates: T[]): { list: T[]; kept: boolean } {
  const family = appointment(state);
  if (!family) return { list: candidates, kept: false };
  const fit = candidates.filter((o) => familyOf(o) === family);
  return fit.length ? { list: fit, kept: true } : { list: candidates, kept: false };
}

export function keepAppointment(state: GameState): void {
  const f = impNow(state).fate;
  if (f) delete f.family;
}

/** Whether this find should be a fork: the first ordinary one of the realm, while no other fork waits. */
export function forkDue(state: GameState, def: OpportunityDef): boolean {
  const imp = impNow(state);
  return owns(state, 'innateLuck') && ordinary(def) && !imp.forkOffer && !imp.forks?.includes(state.player.realm);
}

/** Hold two encounters at the fork in place of one: both stay as they are until you choose. */
export function offerFork(g: GameContext, a: OpportunityDef, b: OpportunityDef): void {
  const s = g.state;
  const imp = impOf(s);
  imp.forks = onceIn(imp.forks, s.player.realm);
  imp.forkOffer = { realm: s.player.realm, offers: [a.id, b.id] };
  g.log(`🍀 A fork in the road: ${a.icon} ${a.title} or ${b.icon} ${b.title}. Choose which comes to you, on the Legacy page.`, 'loot');
}

/** Take one road at the fork: it comes to the inbox, and the other is gone. */
export function chooseFork(g: GameContext, id: string): boolean {
  const s = g.state;
  const offer = impNow(s).forkOffer;
  const def = OPPORTUNITY_BY_ID[id];
  if (!offer || !offer.offers.includes(id) || !def || s.opportunities.inbox.length >= OPPORTUNITY_INBOX_MAX) return false;
  delete impOf(s).forkOffer;
  s.opportunities.inbox.push({ uid: s.opportunities.nextUid++, id, foundAt: wallClock(), realm: offer.realm, rivalId: null, companionId: null });
  (s.opportunities.record[id] ??= { met: 0, chose: {} }).met++;
  g.log(`${def.icon} You take the road to ${def.title}. It awaits your decision.`, 'loot');
  g.invalidate();
  return true;
}

// ── An Unpaid Kindness: a favour held for your next wound ───────────────────────────────────────

/** A favour held turns the next wound away, and is spent. True if it did. */
export function favourTurnsWound(g: GameContext, woundName: string): boolean {
  const k = g.state.legacy.carry?.active.kindness;
  if (!k?.favor) return false;
  k.favor = false;
  g.log(`🎐 The favour you held is called in: their healer reaches you before ${woundName.toLowerCase()} can set in.`, 'success');
  return true;
}

// ── The Road Not Taken: called back this life ───────────────────────────────────────────────────

/** Encounters let pass this life that can be called back now: none once one has been. */
export function recallOptions(state: GameState): string[] {
  if (!owns(state, 'roadNotTaken') || impNow(state).recalled) return [];
  return [...(state.legacy.carry?.life.declined ?? [])].reverse().filter((id) => {
    const d = OPPORTUNITY_BY_ID[id];
    return !!d && ordinary(d) && d.minRealm <= state.player.realm && !state.opportunities.inbox.some((o) => o.id === id);
  });
}

/** Call an encounter let pass back, once this life. The entry is spent: it cannot also go to the next life. */
export function recallRoad(g: GameContext, id: string): boolean {
  const s = g.state;
  if (!recallOptions(s).includes(id) || s.opportunities.inbox.length >= OPPORTUNITY_INBOX_MAX) return false;
  const def = OPPORTUNITY_BY_ID[id];
  const c = carryOf(s);
  c.life.declined = (c.life.declined ?? []).filter((x) => x !== id);
  if (c.picks.road === id) delete c.picks.road;
  impOf(s).recalled = true;
  s.opportunities.inbox.push({ uid: s.opportunities.nextUid++, id, foundAt: wallClock(), realm: s.player.realm, rivalId: null, companionId: null });
  (s.opportunities.record[id] ??= { met: 0, chose: {} }).met++;
  g.log(`🛤️ You go back for the road not taken: ${def.title}. It waits on the Opportunities page.`, 'loot');
  g.invalidate();
  return true;
}
