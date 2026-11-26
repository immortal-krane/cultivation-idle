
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

/**
 * Each house leans to what its town trades in (XjoeCZ: every house sold the same lots). A lot the
 * house likes is drawn this many times as often as one it does not; everything else can still turn up.
 */
export const HOUSE_LEAN = 4;

export interface HouseTaste {
  /** One line for the board: what this hall is known for. */
  note: string;
  /** Item categories it favours, and whether it favours Heaven and Earth Treasures. */
  categories: string[];
  treasures?: boolean;
  /** Particular items it favours whatever their category. */
  ids?: string[];
}

/** By settlement id. A town with an auction hall and no entry here simply has no leaning. */
export const HOUSE_TASTES: Record<string, HouseTaste> = {
  cloudrest: {
    note: 'The Azure Cloud Sect’s own hall: pills, herbs and teas for the cultivation of its disciples, and of anyone who can outbid them.',
    categories: ['pill', 'herb', 'food'],
    ids: ['dao_enlightenment_tea', 'stele_rubbing', 'spirit_jade', 'bodhi_leaf', 'purple_lingzhi'],
  },
  cinderforge: {
    note: 'The furnace city’s hall: ore off the vents, forging marrows, and gear still warm from somebody else’s hammer.',
    categories: ['ore', 'material', 'weapon', 'robe', 'tool', 'wood'],
    ids: ['heavens_fortune_pendant'],
  },
  tidewatch: {
    note: 'The harbour’s hall, where nothing has papers: Heaven and Earth Treasures, beast eggs, and rarities nobody will say where they found.',
    categories: ['egg', 'treasure', 'talisman', 'formation'],
    treasures: true,
    ids: ['heaven_defying_fruit', 'star_marrow', 'sky_mending_stone', 'dragon_blood_grass'],
  },
  redDustCity: {
    note: 'The crossroads’ hall, where every caravan sells what it could not sell at home: a little of everything, and more of it than anywhere else.',
    categories: ['pill', 'herb', 'ore', 'material', 'food', 'tool'],
    ids: ['thunderwood_bark', 'phoenix_parasol', 'koi_scale_amulet'],
  },
  pearlhaven: {
    note: 'The isles’ hall, on the quay: pearls, reef jade and what the divers bring up from wrecks that nobody admits were wrecked.',
    categories: ['treasure', 'talisman', 'ore'],
    treasures: true,
    ids: ['sea_sovereign_pearl', 'dragonvein_jade', 'leviathan_scale'],
  },
  gatewatch: {
    note: 'The gate city’s hall: whatever gets a cultivator through a tribulation, bought by people who have seen what happens without it.',
    categories: ['pill'],
    ids: ['heavens_mandate_talisman', 'tribulation_lotus', 'sky_mending_stone'],
  },
  jadeBazaar: {
    note: 'The Court’s hall: robes, charms and arrays of office, auctioned when their last holder is no longer in a position to object.',
    categories: ['robe', 'weapon', 'treasure', 'formation', 'tool'],
    ids: ['disc_heavenEarthGathering', 'disc_ninePalaces', 'disc_heavensFavour'],
  },
  kingsrest: {
    note: 'The lodge’s hall: beast eggs, trophies and the treasures kings wager and lose over a hunt.',
    categories: ['egg'],
    treasures: true,
    ids: ['star_marrow', 'beast_core_4', 'beast_core_5', 'beast_core_6', 'beast_core_7', 'beast_core_8'],
  },
};

/** Whether a house favours this lot. */
export function houseLikes(houseId: string | null, def: LotDef, category: string | undefined): boolean {
  const taste = houseId ? HOUSE_TASTES[houseId] : undefined;
  if (!taste) return false;
  if (def.kind === 'treasure') return !!taste.treasures;
  return (taste.ids?.includes(def.id) ?? false) || (!!category && taste.categories.includes(category)) || (!!category && def.id.startsWith('egg_') && taste.categories.includes('egg'));
}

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
  // Furniture for the abode that no town sells (data/abodeRooms.ts).
  { kind: 'item', id: 'furn_guqin', qty: 1, minRealm: 2, maxRealm: 17, openMult: 1.5, weight: 2 },
  { kind: 'item', id: 'furn_calligraphy', qty: 1, minRealm: 4, maxRealm: 17, openMult: 1.5, weight: 2 },
  // ── Early: Qi Refining and Foundation ───────────────────────────
  { kind: 'item', id: 'hundred_year_ginseng', qty: 3, minRealm: 1, maxRealm: 3, openMult: 1.4, weight: 8 },
  { kind: 'item', id: 'snow_lotus', qty: 2, minRealm: 1, maxRealm: 4, openMult: 1.5, weight: 6 },
  { kind: 'item', id: 'dao_enlightenment_tea', qty: 3, minRealm: 1, maxRealm: 5, openMult: 1.6, weight: 7 },
  { kind: 'item', id: 'stele_rubbing', qty: 1, minRealm: 1, maxRealm: 4, openMult: 1.8, weight: 5 },
  // Dao Fruit now and then, the grade by the realm (data/daos.ts, daoFruitFor).
  { kind: 'item', id: 'dao_fruit_lesser', qty: 1, minRealm: 3, maxRealm: 7, openMult: 1.8, weight: 3 },
  { kind: 'item', id: 'dao_fruit_greater', qty: 1, minRealm: 6, maxRealm: 13, openMult: 1.8, weight: 3 },
  { kind: 'item', id: 'dao_fruit_heavenly', qty: 1, minRealm: 12, maxRealm: 17, openMult: 1.8, weight: 2 },
  { kind: 'item', id: 'spirit_jade', qty: 40, minRealm: 1, maxRealm: 3, openMult: 1.3, weight: 6 },
  { kind: 'item', id: 'egg_jadeRabbit', qty: 1, minRealm: 1, maxRealm: 3, openMult: 2.0, weight: 4 },
  { kind: 'item', id: 'egg_cloudFox', qty: 1, minRealm: 1, maxRealm: 4, openMult: 2.0, weight: 3 },
  { kind: 'item', id: 'qi_gathering_pill', qty: 10, minRealm: 1, maxRealm: 2, openMult: 1.6, weight: 5 },
  { kind: 'item', id: 'body_tempering_pill', qty: 5, minRealm: 1, maxRealm: 2, openMult: 1.5, weight: 4 },
  { kind: 'item', id: 'base_consolidation_pill', qty: 5, minRealm: 1, maxRealm: 3, openMult: 1.5, weight: 4 },
  { kind: 'item', id: 'beast_core_1', qty: 8, minRealm: 1, maxRealm: 2, openMult: 1.4, weight: 4 },
  { kind: 'item', id: 'meridian_breaking_pill', qty: 1, minRealm: 1, maxRealm: 4, openMult: 1.6, weight: 3 },
  // Each realm's own breakthrough pill, at the realm that reaches for it.
  { kind: 'item', id: 'foundation_establishment_pill', qty: 1, minRealm: 1, maxRealm: 1, openMult: 1.8, weight: 3 },
  { kind: 'item', id: 'core_condensing_pill', qty: 1, minRealm: 2, maxRealm: 2, openMult: 1.8, weight: 3 },
  { kind: 'item', id: 'soul_condensation_pill', qty: 1, minRealm: 3, maxRealm: 3, openMult: 1.8, weight: 3 },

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
  { kind: 'item', id: 'heaven_defying_fruit', qty: 1, minRealm: 4, maxRealm: 12, openMult: 3.0, weight: 2 },

  // ── The upper levels of the professions ─────────────────────────
  { kind: 'item', id: 'purple_lingzhi', qty: 3, minRealm: 3, maxRealm: 6, openMult: 1.5, weight: 5 },
  { kind: 'item', id: 'dragonvein_jade', qty: 4, minRealm: 4, maxRealm: 6, openMult: 1.5, weight: 4 },
  { kind: 'item', id: 'bodhi_leaf', qty: 2, minRealm: 5, maxRealm: 10, openMult: 1.6, weight: 4 },
  { kind: 'item', id: 'star_marrow', qty: 1, minRealm: 5, maxRealm: 12, openMult: 1.8, weight: 3 },
  { kind: 'item', id: 'sky_mending_stone', qty: 1, minRealm: 6, maxRealm: 12, openMult: 1.8, weight: 2 },
  { kind: 'item', id: 'egg_moonToad', qty: 1, minRealm: 3, maxRealm: 6, openMult: 2.4, weight: 2 },
  { kind: 'item', id: 'egg_kunPeng', qty: 1, minRealm: 4, maxRealm: 9, openMult: 2.6, weight: 2 },
  { kind: 'item', id: 'egg_vermilionPhoenix', qty: 1, minRealm: 5, maxRealm: 10, openMult: 2.8, weight: 1 },

  // ── Spirit Severing to Great Ascension ──────────────────────────
  // The lot list used to end at Great Ascension: a player there saw the same few lots every time,
  // and from Earth Immortal on the board was empty. Each band now has its own goods.
  { kind: 'item', id: 'spirit_severing_pill', qty: 1, minRealm: 4, maxRealm: 4, openMult: 1.8, weight: 3 },
  { kind: 'item', id: 'void_crossing_pill', qty: 1, minRealm: 5, maxRealm: 5, openMult: 1.8, weight: 3 },
  { kind: 'item', id: 'spirit_shard', qty: 3, minRealm: 5, maxRealm: 8, openMult: 1.5, weight: 5 },
  { kind: 'item', id: 'beast_core_4', qty: 6, minRealm: 5, maxRealm: 8, openMult: 1.4, weight: 5 },
  { kind: 'item', id: 'bodhi_insight_pill', qty: 2, minRealm: 5, maxRealm: 9, openMult: 1.6, weight: 4 },
  { kind: 'item', id: 'tribulation_lotus_pill', qty: 2, minRealm: 5, maxRealm: 17, openMult: 1.6, weight: 4 },
  { kind: 'item', id: 'tortoise_longevity_pill', qty: 1, minRealm: 5, maxRealm: 17, openMult: 1.8, weight: 3 },
  { kind: 'item', id: 'disc_heavensFavour', qty: 1, minRealm: 5, maxRealm: 9, openMult: 1.6, weight: 2 },
  { kind: 'item', id: 'heavens_mandate_talisman', qty: 2, minRealm: 6, maxRealm: 17, openMult: 1.6, weight: 3 },
  { kind: 'item', id: 'tribulation_lotus', qty: 3, minRealm: 6, maxRealm: 12, openMult: 1.5, weight: 4 },
  { kind: 'item', id: 'disc_ninePalaces', qty: 1, minRealm: 6, maxRealm: 10, openMult: 1.6, weight: 2 },
  { kind: 'item', id: 'ascendant_marrow', qty: 2, minRealm: 7, maxRealm: 10, openMult: 1.5, weight: 4 },
  { kind: 'item', id: 'hg_8_robe', qty: 1, minRealm: 7, maxRealm: 9, openMult: 1.6, weight: 3 },
  { kind: 'item', id: 'hg_8_charm', qty: 1, minRealm: 7, maxRealm: 9, openMult: 1.6, weight: 3 },
  { kind: 'item', id: 'immortal_peach_blossom', qty: 3, minRealm: 8, maxRealm: 14, openMult: 1.5, weight: 4 },
  { kind: 'item', id: 'immortal_peach_pill', qty: 1, minRealm: 8, maxRealm: 17, openMult: 1.7, weight: 3 },
  { kind: 'item', id: 'egg_azureDragon', qty: 1, minRealm: 8, maxRealm: 14, openMult: 2.4, weight: 1 },

  // ── The immortal realms: each band's own materials, pills and gear ──
  { kind: 'item', id: 'hg_9_pill', qty: 2, minRealm: 9, maxRealm: 10, openMult: 1.6, weight: 4 },
  { kind: 'item', id: 'gate_sundering_pill', qty: 1, minRealm: 9, maxRealm: 17, openMult: 1.6, weight: 3 },
  { kind: 'item', id: 'hg_9_robe', qty: 1, minRealm: 9, maxRealm: 10, openMult: 1.6, weight: 3 },
  { kind: 'item', id: 'hg_9_charm', qty: 1, minRealm: 9, maxRealm: 10, openMult: 1.6, weight: 3 },
  { kind: 'item', id: 'immortal_jade', qty: 2, minRealm: 9, maxRealm: 13, openMult: 1.5, weight: 5 },
  { kind: 'item', id: 'beast_core_5', qty: 4, minRealm: 9, maxRealm: 12, openMult: 1.4, weight: 5 },
  { kind: 'item', id: 'disc_heavenEarthGathering', qty: 1, minRealm: 9, maxRealm: 13, openMult: 1.6, weight: 2 },
  { kind: 'item', id: 'disc_heartGuarding', qty: 1, minRealm: 10, maxRealm: 14, openMult: 1.6, weight: 2 },
  { kind: 'item', id: 'hg_11_pill', qty: 2, minRealm: 11, maxRealm: 12, openMult: 1.6, weight: 4 },
  { kind: 'item', id: 'hg_11_robe', qty: 1, minRealm: 11, maxRealm: 12, openMult: 1.6, weight: 3 },
  { kind: 'item', id: 'hg_11_charm', qty: 1, minRealm: 11, maxRealm: 12, openMult: 1.6, weight: 3 },
  { kind: 'item', id: 'void_iron', qty: 2, minRealm: 11, maxRealm: 17, openMult: 1.5, weight: 5 },
  { kind: 'item', id: 'disc_longevity', qty: 1, minRealm: 11, maxRealm: 15, openMult: 1.6, weight: 2 },
  { kind: 'item', id: 'beast_core_6', qty: 3, minRealm: 12, maxRealm: 14, openMult: 1.4, weight: 5 },
  { kind: 'item', id: 'hg_13_pill', qty: 2, minRealm: 13, maxRealm: 14, openMult: 1.6, weight: 4 },
  { kind: 'item', id: 'hg_13_robe', qty: 1, minRealm: 13, maxRealm: 14, openMult: 1.6, weight: 3 },
  { kind: 'item', id: 'hg_13_charm', qty: 1, minRealm: 13, maxRealm: 14, openMult: 1.6, weight: 3 },
  { kind: 'item', id: 'disc_zhouTianStar', qty: 1, minRealm: 13, maxRealm: 17, openMult: 1.6, weight: 2 },
  { kind: 'item', id: 'dao_fragment', qty: 1, minRealm: 14, maxRealm: 17, openMult: 1.5, weight: 5 },
  { kind: 'item', id: 'beast_core_7', qty: 3, minRealm: 14, maxRealm: 16, openMult: 1.4, weight: 5 },
  { kind: 'item', id: 'hg_15_pill', qty: 2, minRealm: 15, maxRealm: 16, openMult: 1.6, weight: 4 },
  { kind: 'item', id: 'hg_15_robe', qty: 1, minRealm: 15, maxRealm: 16, openMult: 1.6, weight: 3 },
  { kind: 'item', id: 'hg_15_charm', qty: 1, minRealm: 15, maxRealm: 16, openMult: 1.6, weight: 3 },
  { kind: 'item', id: 'beast_core_8', qty: 2, minRealm: 16, maxRealm: 17, openMult: 1.4, weight: 5 },
  { kind: 'item', id: 'hg_17_pill', qty: 2, minRealm: 17, maxRealm: 17, openMult: 1.6, weight: 4 },
  { kind: 'item', id: 'hg_17_robe', qty: 1, minRealm: 17, maxRealm: 17, openMult: 1.6, weight: 3 },
  { kind: 'item', id: 'hg_17_charm', qty: 1, minRealm: 17, maxRealm: 17, openMult: 1.6, weight: 3 },

  // ── The reason anyone comes: a treasure on the block ────────────
  { kind: 'treasure', id: 'whisper_wind_pearl', qty: 1, minRealm: 2, maxRealm: 4, openMult: 1, weight: 3 },
  { kind: 'treasure', id: 'stone_vein_essence', qty: 1, minRealm: 2, maxRealm: 4, openMult: 1, weight: 3 },
  { kind: 'treasure', id: 'cold_marrow_ice', qty: 1, minRealm: 2, maxRealm: 4, openMult: 1, weight: 3 },
  { kind: 'treasure', id: 'iron_bark_heart', qty: 1, minRealm: 2, maxRealm: 4, openMult: 1, weight: 3 },
  { kind: 'treasure', id: 'fallen_heart_flame', qty: 1, minRealm: 3, maxRealm: 5, openMult: 1, weight: 2 },
  { kind: 'treasure', id: 'thunder_veined_amber', qty: 1, minRealm: 3, maxRealm: 5, openMult: 1, weight: 2 },
  { kind: 'treasure', id: 'abyssal_cold_marrow', qty: 1, minRealm: 4, maxRealm: 9, openMult: 1, weight: 1 },
  { kind: 'treasure', id: 'star_iron_essence', qty: 1, minRealm: 4, maxRealm: 9, openMult: 1, weight: 1 },
  { kind: 'treasure', id: 'gale_severing_wind_spirit', qty: 1, minRealm: 5, maxRealm: 10, openMult: 1, weight: 1 },
  { kind: 'treasure', id: 'yellow_springs_earth_heart', qty: 1, minRealm: 5, maxRealm: 10, openMult: 1, weight: 1 },
  { kind: 'treasure', id: 'myriad_beast_spirit_wood', qty: 1, minRealm: 6, maxRealm: 12, openMult: 1, weight: 1 },
  { kind: 'treasure', id: 'six_paths_reincarnation_flame', qty: 1, minRealm: 7, maxRealm: 14, openMult: 1, weight: 1 },
  { kind: 'treasure', id: 'nine_dragon_lightning', qty: 1, minRealm: 8, maxRealm: 17, openMult: 1, weight: 1 },
  { kind: 'treasure', id: 'nine_serene_wind_flame', qty: 1, minRealm: 9, maxRealm: 17, openMult: 1, weight: 1 },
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

/**
 * How far a rival chases a lot: this many times their interest, times the lot's opening bid. With
 * interest running from about a half to two and a half, the keenest bidder in the room stops
 * somewhere between the opening bid and five times it (scripts/auction-report.test.ts, `npm run
 * auction`, plays the boards and writes what that comes to at each realm).
 */
export const RIVAL_REACH = 2.2;

/**
 * The most a rival pays for a lot: what it is worth to them, or their whole purse if that is less.
 * It is measured from the opening bid, which no bid moves. It was measured from the standing bid,
 * so every raise of yours raised their limit with it, nobody ever dropped out until their purse
 * was empty, and a lot that opened at 1,500 went for 200,000 (audit AD-0068).
 */
export function rivalLimit(openingBid: number, interest: number, purse: number): number {
  return Math.min(purse, Math.round(openingBid * interest * RIVAL_REACH));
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
