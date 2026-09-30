import { ABODE_LOCATION_BY_ID, ABODE_LOCATIONS, ROOM_BY_ID, ROOMS, roomCapAt, roomUpgradeCost, type AbodeLocationDef, type RoomId } from '../../data/abode';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import type { ItemQty, Modifier } from '../../data/types';
import { addStat, type GameContext, type GameState } from '../state';
import { haveForCost, payCost } from './inventory';

// Cave abode. See docs/SPEC.md (M6) §1.

export function currentLocation(state: GameState): AbodeLocationDef {
  return ABODE_LOCATION_BY_ID[state.abode.location] ?? ABODE_LOCATIONS[0];
}

export function roomLevel(state: GameState, id: RoomId): number {
  return state.abode.rooms[id] ?? 0;
}

export function qiDensity(state: GameState): number {
  return currentLocation(state).qiDensity;
}

export interface RoomUpgradeCheck {
  ok: boolean;
  reason?: string;
  cost: { stones: number; items: ItemQty[] } | null;
}

export function roomUpgradeCheck(state: GameState, id: RoomId): RoomUpgradeCheck {
  const room = ROOM_BY_ID[id];
  const level = roomLevel(state, id);
  if (level >= room.maxLevel) return { ok: false, reason: 'Fully upgraded', cost: null };
  const cost = roomUpgradeCost(room, level + 1);
  const cap = roomCapAt(currentLocation(state), room);
  if (level >= cap) return { ok: false, reason: `Your abode's location limits this room to level ${cap}`, cost };
  if (state.spiritStones < cost.stones) return { ok: false, reason: 'Not enough spirit stones', cost };
  const missing = cost.items.find((i) => haveForCost(state, i.itemId) < i.qty);
  if (missing) return { ok: false, reason: `Missing ${ITEMS[missing.itemId].name}`, cost };
  return { ok: true, cost };
}

export function upgradeRoom(g: GameContext, id: RoomId): boolean {
  const s = g.state;
  const check = roomUpgradeCheck(s, id);
  if (!check.ok || !check.cost) {
    if (check.reason) g.log(`Cannot expand the ${ROOM_BY_ID[id].name}: ${check.reason}.`, 'warning');
    return false;
  }
  s.spiritStones -= check.cost.stones;
  for (const i of check.cost.items) payCost(s, i.itemId, i.qty);
  s.abode.rooms[id] = roomLevel(s, id) + 1;
  addStat(s, 'roomUpgrades');
  g.log(`Your ${ROOM_BY_ID[id].name} is expanded to level ${s.abode.rooms[id]}.`, 'success');
  g.invalidate();
  return true;
}

export function relocationCheck(state: GameState, locationId: string): { ok: boolean; reason?: string } {
  const loc = ABODE_LOCATION_BY_ID[locationId];
  const current = currentLocation(state);
  if (!loc) return { ok: false, reason: 'Unknown location' };
  if (ABODE_LOCATIONS.indexOf(loc) <= ABODE_LOCATIONS.indexOf(current)) return { ok: false, reason: 'You have already moved beyond this place' };
  if (state.player.realm < loc.realmReq) return { ok: false, reason: `Requires ${realmTitle(loc.realmReq)}` };
  if (state.spiritStones < loc.cost) return { ok: false, reason: 'Not enough spirit stones' };
  return { ok: true };
}

/** Moving carries every room with you, the rooms are carved anew at the better site. */
export function relocate(g: GameContext, locationId: string): boolean {
  const s = g.state;
  const check = relocationCheck(s, locationId);
  if (!check.ok) {
    g.log(`Cannot relocate: ${check.reason}.`, 'warning');
    return false;
  }
  const loc = ABODE_LOCATION_BY_ID[locationId];
  s.spiritStones -= loc.cost;
  s.abode.location = locationId;
  g.log(`You move your cave abode to ${loc.name}. The qi here is ×${loc.qiDensity} as dense.`, 'realm');
  g.invalidate();
  return true;
}

export function abodeModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  for (const room of ROOMS) {
    const level = roomLevel(state, room.id);
    if (level <= 0 || room.perLevel.length === 0) continue;
    out.push({ source: `${room.name} Lv ${level}`, modifiers: room.perLevel.map((m) => ({ key: m.key, value: m.value * level })) });
  }
  return out;
}
