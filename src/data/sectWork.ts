import type { ItemCategory, SkillId } from './types';
import { hallRewardUnit, hallGoalReward } from './sectHalls';

/**
 * Work a sect hall does together (roadmap stage 44, release 2): expeditions with a role for each
 * member, and a weekly order the professions fill. The numbers the server decides are in
 * supabase/migrations/020_sect_expeditions_and_orders.sql: change both together.
 */

export type ExpeditionRole = 'alchemist' | 'formation' | 'scout' | 'fighter1' | 'fighter2';

export interface RoleDef {
  id: ExpeditionRole;
  name: string;
  /** The profession that makes a member good at it; fighters go by combat power. */
  skill: SkillId | null;
  says: string;
}

/** Five places on an expedition, one member to each. */
export const EXPEDITION_ROLES: RoleDef[] = [
  { id: 'alchemist', name: 'Alchemist', skill: 'alchemy', says: 'Keeps the party on its feet. Goes by Alchemy.' },
  { id: 'formation', name: 'Formation master', skill: 'formations', says: 'Lays the camp’s wards each night. Goes by Formations.' },
  { id: 'scout', name: 'Scout', skill: 'divination', says: 'Reads the road ahead in the stars. Goes by Divination.' },
  { id: 'fighter1', name: 'Fighter', skill: null, says: 'Meets what the road sends. Goes by combat power for your realm.' },
  { id: 'fighter2', name: 'Fighter', skill: null, says: 'Meets what the road sends. Goes by combat power for your realm.' },
];
export const ROLE_BY_ID = Object.fromEntries(EXPEDITION_ROLES.map((r) => [r.id, r])) as Record<ExpeditionRole, RoleDef>;

export type ExpeditionPlace = 'ridges' | 'battlefield' | 'palace';

export interface PlaceDef {
  id: ExpeditionPlace;
  name: string;
  hours: number;
  says: string;
}

/** Where a hall can send its party. Longer is not better by the hour: it only asks less often. */
export const EXPEDITION_PLACES: PlaceDef[] = [
  { id: 'ridges', name: 'The Near Ridges', hours: 4, says: 'Four hours out and back.' },
  { id: 'battlefield', name: 'The Old Battlefield', hours: 8, says: 'Eight hours among the broken banners.' },
  { id: 'palace', name: 'The Sunken Palace', hours: 16, says: 'Sixteen hours below the lake.' },
];
export const PLACE_BY_ID = Object.fromEntries(EXPEDITION_PLACES.map((p) => [p.id, p])) as Record<ExpeditionPlace, PlaceDef>;

/** A party may set out once it has this many; a full one sets out by itself. */
export const EXPEDITION_MIN_PARTY = 2;

/**
 * How well a party did, 0 to 1: each of the five places adds its member's strength (0 to 1) and an
 * empty place adds nothing. The server works this out the same way.
 */
export const expeditionScore = (strengths: number[]) => Math.min(1, strengths.reduce((a, b) => a + Math.max(0, Math.min(1, b)), 0) / EXPEDITION_ROLES.length);

/**
 * A member's share when the party returns, by their own realm: a quarter of a hall gift's price for
 * every hour just for going, rising to the whole price for a full and able party.
 */
export const expeditionShare = (score: number) => 0.25 + 0.75 * Math.max(0, Math.min(1, score));
export const expeditionReward = (realm: number, hours: number, score: number) => Math.round(hallRewardUnit(realm) * hours * expeditionShare(score));

/** The same words in the hall, the receipt and Online History: the score is not the share of the reward. */
export const expeditionScoreText = (score: number) => `party strength ${Math.round(Math.max(0, Math.min(1, score)) * 100)}% · pays ${Math.round(expeditionShare(score) * 100)}% of the full reward`;

export type OrderKind = 'pill' | 'talisman' | 'formation' | 'food' | 'weapon';

export interface OrderDef {
  kind: OrderKind;
  /** What the order asks for. */
  name: string;
  /** Item categories that count toward it. */
  categories: ItemCategory[];
  skill: SkillId;
}

/** The week's order, one of five, chosen by the server from the week. */
export const ORDERS: OrderDef[] = [
  { kind: 'pill', name: 'pills', categories: ['pill'], skill: 'alchemy' },
  { kind: 'talisman', name: 'talismans', categories: ['talisman'], skill: 'talismans' },
  { kind: 'formation', name: 'formation flags', categories: ['formation'], skill: 'formations' },
  { kind: 'food', name: 'dishes', categories: ['food'], skill: 'cuisine' },
  { kind: 'weapon', name: 'weapons and robes', categories: ['weapon', 'robe'], skill: 'forging' },
];
export const ORDER_BY_KIND = Object.fromEntries(ORDERS.map((o) => [o.kind, o])) as Record<OrderKind, OrderDef>;

/** How many pieces one member may hand in a day. */
export const ORDER_PIECES_A_DAY = 10;
/** What a filled order pays each member who handed in at least one piece: the same as the gift goal. */
export const orderReward = hallGoalReward;
