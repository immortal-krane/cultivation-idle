import { hallRewardUnit } from './sectHalls';

/**
 * Commissions: errands taken in a settlement of the Steam edition's roads, paid into the shared
 * cultivator through the server's receipts (supabase/migrations/034_commission_receipts.sql), so a
 * reward earned on Steam arrives once on every edition, however the connection behaves.
 *
 * PROPOSAL (docs/STEAM-UNITY-PLAN.md): the waystation and tea garden on the slope of the Red Dust road
 * are on the approved Azure Foothills sheet (docs/map-sheets, Mortal Lands, Azure Foothills no. 11, "New").
 * Their keeper and this errand are new and wait for the owner's yes.
 */
export interface CommissionDef {
  id: string;
  name: string;
  /** The settlement or spot it is taken at. */
  at: string;
  /** Once per sect week per cultivator: the server refuses a second claim in the same week. */
  weekly: true;
  /** Spirit stones, by realm: a small errand, a third of a sect hall's weekly goal share. */
  stones: (realm: number) => number;
  item: { id: string; qty: number } | null;
  said: string;
}

export const COMMISSIONS: Record<string, CommissionDef> = {
  waystationTea: {
    id: 'waystationTea',
    name: 'Tea for the waystation',
    at: 'redDustWaystation',
    weekly: true,
    stones: (realm) => hallRewardUnit(realm) * 3,
    item: { id: 'dew_lotus', qty: 2 },
    said: 'The waystation keeper pays for the Cloudrest tea you carried down the slope',
  },
};
