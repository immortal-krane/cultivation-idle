import { REGIONS, regionFloor } from '../../data/combat';
import { LEAD_KILLS, LEAD_PRICE_BASE, MAX_LEADS, TREASURE_BY_ID } from '../../data/treasures';
import { nextFloat, randInt } from '../rng';
import type { GameContext, GameState } from '../state';
import { grantTreasure, rollTreasureFor } from './treasures';

// Treasure leads (the Opportunities and Treasures pass): a rumour that a particular treasure lies
// in a particular region, followed by hunting there. Found by an encounter, or bought on the
// Treasures page. Each kill in the region brings it closer; the treasure arrives wild, to be
// subdued like any other.

export { LEAD_KILLS, LEAD_PRICE_BASE, MAX_LEADS };

export function leadPrice(state: GameState): number {
  return Math.round(LEAD_PRICE_BASE * Math.pow(4, state.player.realm));
}

/** The regions a lead may point to: the three highest you can hunt in. */
function leadRegions(state: GameState): string[] {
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
  s.spiritStones -= price;
  if (!gainTreasureLead(g)) {
    s.spiritStones += price;
    g.log('No rumour worth buying: every treasure you could find, you already hold or follow.', 'warning');
    return false;
  }
  return true;
}

/** A kill in a region brings every lead there closer; a finished one gives up its treasure. */
export function progressLeads(g: GameContext, regionId: string): void {
  const s = g.state;
  if (!s.treasures.leads.length) return;
  for (const lead of s.treasures.leads) if (lead.regionId === regionId) lead.progress++;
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
