import { spendStones } from '../state';
import { abilityValue, atUnity } from './daoAbilities';
import { REGIONS, regionFloor } from '../../data/combat';
import { FINDABLE_TREASURES, LEAD_KILLS, LEAD_PRICE_BASE, MAX_LEADS, TREASURE_BY_ID } from '../../data/treasures';
import { nextFloat, randInt } from '../rng';
import type { GameContext, GameState } from '../state';
import { grantTreasure, rollTreasureFor } from './treasures';

// Treasure leads (the Opportunities and Treasures pass): a rumour that a particular treasure lies
// in a particular region, followed by hunting there. Found by an encounter, or bought on the
// Treasures page. Each kill in the region brings it closer; the treasure arrives wild, to be
// subdued like any other.

export { LEAD_KILLS, LEAD_PRICE_BASE, MAX_LEADS };

/** A lead bought: dearer when it is one of the treasures you are looking for, chosen and not left to chance. */
export function leadPrice(state: GameState): number {
  return Math.round((1 - abilityValue(state, 'light') / 100) * LEAD_PRICE_BASE * Math.pow(4, state.player.realm) * (lookingFor(state).length ? WANTED_PRICE_MULT : 1));
}

/** How much dearer a lead is on a treasure you chose (flawzz: choose them, rather than buy and drop until one comes). */
export const WANTED_PRICE_MULT = 2;

/** Every treasure a lead could point to for you now: findable, of your realm or below, not held, not followed. */
export function leadCandidates(state: GameState): string[] {
  const following = new Set(state.treasures.leads.map((l) => l.defId));
  return FINDABLE_TREASURES.filter((t) => t.realmReq <= state.player.realm && !following.has(t.id) && !state.treasures.owned.some((o) => o.defId === t.id)).map((t) => t.id);
}

/** The treasures you are looking for that a lead could find now. */
export function lookingFor(state: GameState): string[] {
  const open = new Set(leadCandidates(state));
  return (state.treasures.wanted ?? []).filter((id) => open.has(id));
}

/** Mark a treasure as one you are looking for, or not. */
export function setWanted(state: GameState, defId: string, on: boolean): void {
  const list = (state.treasures.wanted ?? []).filter((id) => id !== defId);
  state.treasures.wanted = on && TREASURE_BY_ID[defId] ? [...list, defId] : list;
}

/** The regions a lead may point to: the three highest you can hunt in. */
export function leadRegions(state: GameState): string[] {
  return REGIONS.filter((r) => regionFloor(r) <= state.player.realm)
    .sort((a, b) => regionFloor(b) - regionFloor(a))
    .slice(0, 3)
    .map((r) => r.id);
}

/** Why a lead cannot be had now, or null. */
export function leadBlocker(state: GameState): string | null {
  if (state.player.realm < 2) return 'Treasures do not show themselves to a cultivator below Foundation Establishment.';
  if (state.treasures.leads.length >= MAX_LEADS) return `You are already following ${MAX_LEADS} leads.`;
  if (!leadRegions(state).length) return 'There is nowhere to look.';
  return null;
}

/**
 * Take up a lead on a treasure you do not hold. Returns a line for the log and the encounter's
 * result, or null when there is nothing left to find or no room.
 */
export function gainTreasureLead(g: GameContext): string | null {
  const s = g.state;
  if (leadBlocker(s)) return null;
  const following = new Set(s.treasures.leads.map((l) => l.defId));
  let defId: string | null = null;
  // One you are looking for, while any is open to you; otherwise heaven's choice, as before.
  const wanted = lookingFor(s);
  if (wanted.length) defId = wanted[randInt(s.rng, 0, wanted.length - 1)];
  for (let i = 0; i < 6 && !defId; i++) {
    const id = rollTreasureFor(s, () => nextFloat(s.rng));
    if (id && !following.has(id)) defId = id;
  }
  if (!defId) return null;
  const regions = leadRegions(s);
  const regionId = regions[randInt(s.rng, 0, regions.length - 1)];
  s.treasures.leads.push({ defId, regionId, progress: 0, need: LEAD_KILLS });
  const def = TREASURE_BY_ID[defId];
  const region = REGIONS.find((r) => r.id === regionId)!;
  const line = `A lead on ${def.name}: it lies somewhere in ${region.name}`;
  g.log(`🗺️ ${line}. Hunt there to find it.`, 'loot');
  return line;
}

/** Buy a rumour on the Treasures page. */
export function buyTreasureLead(g: GameContext): boolean {
  const s = g.state;
  const price = leadPrice(s);
  if (leadBlocker(s) || s.spiritStones < price) return false;
  spendStones(s, price, 'Treasure leads');
  if (!gainTreasureLead(g)) {
    spendStones(s, -price, 'Treasure leads');
    g.log('No rumour worth buying: every treasure you could find, you already hold or follow.', 'warning');
    return false;
  }
  return true;
}

/** A kill in a region brings every lead there closer; a finished one gives up its treasure. */
export function progressLeads(g: GameContext, regionId: string): void {
  const s = g.state;
  if (!s.treasures.leads.length) return;
  for (const lead of s.treasures.leads) if (lead.regionId === regionId) lead.progress += atUnity(s, 'light') ? 2 : 1;
  const done = s.treasures.leads.filter((l) => l.progress >= l.need);
  if (!done.length) return;
  s.treasures.leads = s.treasures.leads.filter((l) => l.progress < l.need);
  for (const lead of done) {
    // Someone else may have got there first, if you found it another way meanwhile.
    if (s.treasures.owned.some((t) => t.defId === lead.defId)) continue;
    g.log(`🗺️ The lead pays off.`, 'loot');
    grantTreasure(g, lead.defId, s.lastUpdate);
  }
}

/** Give up a lead. */
export function dropTreasureLead(g: GameContext, index: number): void {
  g.state.treasures.leads = g.state.treasures.leads.filter((_, i) => i !== index);
}
