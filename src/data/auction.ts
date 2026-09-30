
// The Auction House (拍卖会). See docs/SPEC.md (M10).
//
// Held every few days, open for one day. You bid against named cultivators who have their own
// budgets and their own tastes, and you cannot afford everything on the board. The point is the
// decision: how high is this worth to you, and what are you giving up to win it.

/** In-game days between auctions. */
export const AUCTION_INTERVAL_DAYS = 7;
/** How long the hall stays open once it opens. Miss it and you wait for the next. */
export const AUCTION_OPEN_DAYS = 1;
/** Lots on the board each time. */
export const LOTS_PER_AUCTION = 6;

/** Each raise must beat the standing bid by at least this much. */
export const MIN_RAISE_PCT = 10;

/** What the house takes from anything you consign. */
export const CONSIGNMENT_FEE_PCT = 12;
/**
 * Consigned goods sell for this much more than a shop would pay, before the fee: 1.4 x 0.88, about
 * 1.23 times a shop, so it still beats selling over a counter. It was 2.2 (1.94 after the fee),
 * which was more than a city charges for the same thing: buying in a city and consigning it was
 * money for nothing, as often as you liked. It stays below the cheapest any market sells for, and
 * below the opening bid of any lot (scripts: src/engine/economy.test.ts holds both).
 */
export const CONSIGNMENT_MULT = 1.4;

export interface LotDef {
  /** An ordinary item, or a Heaven and Earth Treasure by its id. */
  kind: 'item' | 'treasure';
  id: string;
  qty: number;
  /** Realm band this lot can appear in. */
  minRealm: number;
  maxRealm: number;
  /** Multiplier on the item's sell price to get the opening bid. */
  openMult: number;
  weight: number;
}

/**
 * Bidders are drawn from this pool. Interest decides how far above the opening price they will
 * chase a lot, and it is deliberately hidden from the player: you learn it by pushing.
 */
export interface BidderDef {
  id: string;
  name: string;
  title: string;
  /** Multiplier on their realm-scaled purse. */
  wealth: number;
  /** How stubbornly they chase a lot they want. */
  tenacity: number;
}

export const BIDDERS: BidderDef[] = [
  { id: 'fatMerchant', name: 'Elder Pang', title: 'a merchant with too many rings', wealth: 1.6, tenacity: 0.9 },
  { id: 'veiledWoman', name: 'A veiled woman', title: 'who has not spoken once', wealth: 1.3, tenacity: 1.25 },
  { id: 'youngMaster', name: 'Young Master Wei', title: 'of a family that bought its name', wealth: 1.9, tenacity: 1.4 },
  { id: 'sectElder', name: 'An outer sect elder', title: 'buying on someone else’s behalf', wealth: 1.1, tenacity: 0.8 },
  { id: 'scarredSwordsman', name: 'A scarred swordsman', title: 'who keeps one hand on his hilt', wealth: 0.8, tenacity: 1.5 },
  { id: 'quietMonk', name: 'A quiet monk', title: 'who bids only for one thing', wealth: 1.0, tenacity: 1.6 },
  { id: 'palaceSteward', name: 'Steward Lu', title: 'of the Blood Moon Palace', wealth: 1.5, tenacity: 1.1 },
  { id: 'wanderingAlchemist', name: 'A wandering alchemist', title: 'with burn scars to the elbow', wealth: 0.9, tenacity: 1.3 },
];

/**
 * What can come up for auction. Items are drawn from the game's own catalogue, so anything added
 * later can be listed here without new art or new systems.
 */
export const LOT_POOL: LotDef[] = [
  // ── Early: Qi Refining and Foundation ───────────────────────────
  { kind: 'item', id: 'hundred_year_ginseng', qty: 3, minRealm: 1, maxRealm: 3, openMult: 1.4, weight: 8 },
  { kind: 'item', id: 'snow_lotus', qty: 2, minRealm: 1, maxRealm: 4, openMult: 1.5, weight: 6 },
  { kind: 'item', id: 'dao_enlightenment_tea', qty: 3, minRealm: 1, maxRealm: 5, openMult: 1.6, weight: 7 },
  { kind: 'item', id: 'stele_rubbing', qty: 1, minRealm: 1, maxRealm: 4, openMult: 1.8, weight: 5 },
  { kind: 'item', id: 'spirit_jade', qty: 40, minRealm: 1, maxRealm: 3, openMult: 1.3, weight: 6 },
  { kind: 'item', id: 'egg_jadeRabbit', qty: 1, minRealm: 1, maxRealm: 3, openMult: 2.0, weight: 4 },
  { kind: 'item', id: 'egg_cloudFox', qty: 1, minRealm: 1, maxRealm: 4, openMult: 2.0, weight: 3 },

  // ── Middle: Foundation and Core ─────────────────────────────────
  { kind: 'item', id: 'thunderwood_bark', qty: 8, minRealm: 2, maxRealm: 5, openMult: 1.3, weight: 6 },
  { kind: 'item', id: 'frost_jade', qty: 6, minRealm: 2, maxRealm: 5, openMult: 1.4, weight: 6 },
  { kind: 'item', id: 'golden_essence_ore', qty: 5, minRealm: 2, maxRealm: 5, openMult: 1.5, weight: 5 },
  { kind: 'item', id: 'heavens_fortune_pendant', qty: 1, minRealm: 2, maxRealm: 5, openMult: 2.2, weight: 4 },
  { kind: 'item', id: 'forging_iron_bone', qty: 1, minRealm: 2, maxRealm: 5, openMult: 2.0, weight: 4 },
  { kind: 'item', id: 'egg_frostSerpent', qty: 1, minRealm: 2, maxRealm: 5, openMult: 2.2, weight: 3 },
  { kind: 'item', id: 'egg_thunderRoc', qty: 1, minRealm: 3, maxRealm: 5, openMult: 2.4, weight: 3 },

  // ── Late: Core, Nascent Soul and beyond ─────────────────────────
  { kind: 'item', id: 'dragon_blood_grass', qty: 3, minRealm: 3, maxRealm: 5, openMult: 1.6, weight: 5 },
  { kind: 'item', id: 'soul_calming_orchid', qty: 3, minRealm: 3, maxRealm: 5, openMult: 1.6, weight: 5 },
  { kind: 'item', id: 'forging_sword_marrow', qty: 1, minRealm: 3, maxRealm: 5, openMult: 2.4, weight: 3 },
  { kind: 'item', id: 'forging_thunder_body', qty: 1, minRealm: 4, maxRealm: 5, openMult: 2.6, weight: 3 },
  { kind: 'item', id: 'egg_qilin', qty: 1, minRealm: 4, maxRealm: 5, openMult: 3.0, weight: 2 },
  { kind: 'item', id: 'heaven_defying_fruit', qty: 1, minRealm: 4, maxRealm: 5, openMult: 3.0, weight: 2 },

  // ── The upper levels of the professions ─────────────────────────
  { kind: 'item', id: 'purple_lingzhi', qty: 3, minRealm: 3, maxRealm: 6, openMult: 1.5, weight: 5 },
  { kind: 'item', id: 'dragonvein_jade', qty: 4, minRealm: 4, maxRealm: 6, openMult: 1.5, weight: 4 },
  { kind: 'item', id: 'bodhi_leaf', qty: 2, minRealm: 5, maxRealm: 7, openMult: 1.6, weight: 4 },
  { kind: 'item', id: 'star_marrow', qty: 1, minRealm: 5, maxRealm: 8, openMult: 1.8, weight: 3 },
  { kind: 'item', id: 'sky_mending_stone', qty: 1, minRealm: 6, maxRealm: 8, openMult: 1.8, weight: 2 },
  { kind: 'item', id: 'egg_moonToad', qty: 1, minRealm: 3, maxRealm: 6, openMult: 2.4, weight: 2 },
  { kind: 'item', id: 'egg_kunPeng', qty: 1, minRealm: 4, maxRealm: 6, openMult: 2.6, weight: 2 },
  { kind: 'item', id: 'egg_vermilionPhoenix', qty: 1, minRealm: 5, maxRealm: 7, openMult: 2.8, weight: 1 },

  // ── The reason anyone comes: a treasure on the block ────────────
  { kind: 'treasure', id: 'whisper_wind_pearl', qty: 1, minRealm: 2, maxRealm: 4, openMult: 1, weight: 3 },
  { kind: 'treasure', id: 'stone_vein_essence', qty: 1, minRealm: 2, maxRealm: 4, openMult: 1, weight: 3 },
  { kind: 'treasure', id: 'cold_marrow_ice', qty: 1, minRealm: 2, maxRealm: 4, openMult: 1, weight: 3 },
  { kind: 'treasure', id: 'iron_bark_heart', qty: 1, minRealm: 2, maxRealm: 4, openMult: 1, weight: 3 },
  { kind: 'treasure', id: 'fallen_heart_flame', qty: 1, minRealm: 3, maxRealm: 5, openMult: 1, weight: 2 },
  { kind: 'treasure', id: 'thunder_veined_amber', qty: 1, minRealm: 3, maxRealm: 5, openMult: 1, weight: 2 },
  { kind: 'treasure', id: 'abyssal_cold_marrow', qty: 1, minRealm: 4, maxRealm: 5, openMult: 1, weight: 1 },
  { kind: 'treasure', id: 'star_iron_essence', qty: 1, minRealm: 4, maxRealm: 5, openMult: 1, weight: 1 },
];

/** A treasure's opening bid comes from its potency, since treasures have no sell price. */
export function treasureOpeningBid(potency: number, realm: number): number {
  return Math.round(potency * 420 * Math.pow(1.7, realm));
}

/** Everyone's purse scales with the realm band the auction is drawn for. */
export function bidderPurse(bidder: BidderDef, realm: number, roll: number): number {
  const base = 3_000 * Math.pow(3.4, realm);
  return Math.round(base * bidder.wealth * (0.7 + roll * 0.8));
}

/** The smallest legal raise over a standing bid. */
export function minimumRaise(current: number): number {
  return Math.max(1, Math.ceil((current * (100 + MIN_RAISE_PCT)) / 100));
}

/** What the house pays out for a consigned stack, after its cut. */
export function consignmentValue(sellPrice: number, qty: number): number {
  const gross = sellPrice * qty * CONSIGNMENT_MULT;
  return Math.round(gross * (1 - CONSIGNMENT_FEE_PCT / 100));
}

/** Renown earned for winning a lot, which is what draws attention afterwards. */
export function renownForWin(price: number, realm: number): number {
  const expected = 8_000 * Math.pow(3.4, realm);
  return Math.max(1, Math.round((price / expected) * 10));
}

export const CONSIGN_SLOTS = 4;

export interface LotFlavour {
  opening: string;
  outbid: string;
  won: string;
  lost: string;
}

export const AUCTIONEER: LotFlavour = {
  opening: 'The auctioneer sets it down and does not bother to describe it. Everyone here can see what it is.',
  outbid: 'A hand goes up behind you.',
  won: 'The hammer falls. Heads turn to see who paid that.',
  lost: 'The hammer falls, and it is not for you.',
};
