/**
 * Travelling merchants (El's suggestion; docs/SPEC.md, "Travelling merchants"). Three traders go
 * round every town of the mortal lands on a timetable the whole world keeps: a few days in a town, a few on the
 * road, then the next town on their round. Each carries goods no market stocks, a few lots at a
 * time, picked for the cultivator you are. You find them in a town's market while they are there;
 * the World page says where each one is, and where they are going.
 *
 * Prices are built as an auction's are (data/auction.ts): the item's worth times a markup times
 * 1.35 a realm. The markup sits above any market's and below what the same lot usually fetches at
 * the hall once the bidding is done (the hall comes to about 1.7 times a merchant's price:
 * docs/AUCTION_REPORT.md, `npm run auction`), so a merchant is the sure thing: dearer than a shop,
 * and usually cheaper than winning it in a full room.
 */

export interface MerchantLot {
  itemId: string;
  qty: number;
  minRealm: number;
  maxRealm: number;
}

export interface MerchantDef {
  id: string;
  name: string;
  title: string;
  icon: string;
  /** What they say as you look over their goods. */
  greeting: string;
  /** The towns of their round, in order (data/settlements.ts ids). */
  route: string[];
  /** Where on the world's timetable they start, in days. */
  offset: number;
  /** The markup on an item's worth, before the realm. */
  markup: number;
  goods: MerchantLot[];
}

/** Days in a town, then days on the road; a round of every town in the mortal lands. */
export const MERCHANT_STAY_DAYS = 3;
export const MERCHANT_ROAD_DAYS = 3;
/** Lots laid out each visit. */
export const MERCHANT_LOTS = 4;
/** Prices rise this much with each realm of the buyer, as the auction's do. */
export const MERCHANT_REALM_PRICE = 1.35;

const lot = (itemId: string, minRealm: number, maxRealm: number, qty = 1): MerchantLot => ({ itemId, qty, minRealm, maxRealm });

export const MERCHANTS: MerchantDef[] = [
  {
    id: 'oldHu',
    name: 'Old Hu',
    title: 'the Menagerie Cart',
    icon: '🐾',
    greeting: 'Mind your fingers near the crate on the left. Everything in it is asleep, and I would like it to stay that way.',
    route: ['cloudrest', 'willowmereVillage', 'reedmoor', 'lampwick', 'nineleaf', 'redcord', 'ninewells', 'pearlhaven', 'tidewatch', 'cloudsaddle', 'frostmarch', 'ramstone', 'cinderforge', 'redDustCity'],
    offset: 0,
    markup: 3.5,
    goods: [
      lot('egg_jadeRabbit', 0, 3),
      lot('egg_cloudFox', 1, 4),
      lot('egg_ironTortoise', 1, 4),
      lot('egg_guWorm', 2, 5),
      lot('egg_frostSerpent', 2, 5),
      lot('egg_emberSalamander', 3, 6),
      lot('egg_thunderRoc', 3, 6),
      lot('egg_moonToad', 4, 7),
      lot('egg_qilin', 5, 8),
      lot('egg_kunPeng', 6, 9),
      lot('egg_vermilionPhoenix', 7, 11),
      lot('egg_azureDragon', 9, 17),
    ],
  },
  {
    id: 'grannyShen',
    name: 'Granny Shen',
    title: 'the Pill Peddler',
    icon: '🧺',
    greeting: 'Every one of these I made myself, or bought from somebody who swore they did. Take your time. I have all of it.',
    route: ['frostmarch', 'cloudsaddle', 'ramstone', 'redDustCity', 'cloudrest', 'willowmereVillage', 'reedmoor', 'lampwick', 'cinderforge', 'ninewells', 'tidewatch', 'pearlhaven', 'redcord', 'nineleaf'],
    offset: 2,
    markup: 3,
    goods: [
      lot('hundred_year_ginseng', 0, 3, 2),
      lot('bodhi_insight_pill', 3, 7),
      lot('dragon_root_marrow_pill', 3, 7),
      lot('blood_jade_rebirth_pill', 3, 7),
      lot('tribulation_lotus_pill', 4, 9),
      lot('tortoise_longevity_pill', 4, 10),
      lot('heaven_defying_fruit', 5, 9),
      lot('immortal_peach_pill', 6, 11),
      lot('void_crossing_pill', 7, 12),
      lot('hg_9_pill', 8, 10),
      lot('hg_11_pill', 10, 12),
      lot('hg_13_pill', 12, 14),
      lot('hg_15_pill', 14, 16),
      lot('hg_17_pill', 16, 17),
    ],
  },
  {
    id: 'masterLu',
    name: 'Master Lu',
    title: 'the Array Wagon',
    icon: '🧭',
    greeting: 'Every disc on this wagon has been tested. Some of them by people who are still with us.',
    route: ['tidewatch', 'pearlhaven', 'redcord', 'nineleaf', 'ninewells', 'cinderforge', 'redDustCity', 'cloudrest', 'willowmereVillage', 'lampwick', 'reedmoor', 'frostmarch', 'cloudsaddle', 'ramstone'],
    offset: 4,
    markup: 3,
    goods: [
      lot('disc_lesserGathering', 0, 3),
      lot('disc_herbNurturing', 0, 3),
      lot('disc_mindClearing', 2, 5),
      lot('disc_killing', 2, 5),
      lot('disc_greaterGathering', 3, 6),
      lot('cold_soul_flame', 5, 8),
      lot('star_hammer', 5, 8),
      lot('star_iron_furnace', 5, 8),
      lot('disc_fiveElementsHarvest', 5, 8),
      lot('disc_ninePalaces', 5, 9),
      lot('heavens_mandate_talisman', 6, 10),
      lot('disc_heavenEarthGathering', 6, 10),
      lot('nine_nether_flame', 7, 11),
      lot('disc_heartGuarding', 7, 12),
      lot('disc_longevity', 8, 13),
      lot('disc_zhouTianStar', 9, 17),
    ],
  },
];

export const MERCHANT_BY_ID: Record<string, MerchantDef> = Object.fromEntries(MERCHANTS.map((m) => [m.id, m]));

/**
 * The standing order (stage 66, O_foR: an immortal materials market "by subscription"). From Earth
 * Immortal, the merchants will bring one immortal material you choose every day, paid a world month
 * at a time. It saves a trip and never replaces the hunt: a real hour of deliveries comes to a third
 * of what an hour gathering it gives, and it is dear.
 */
export const ORDER_REALM = 9;
/** What a month costs, against the material's worth. */
export const ORDER_MARKUP = 3;
/** World days a payment covers. */
export const ORDER_MONTH_DAYS = 30;
/** Share of an hour's gathering a real hour of deliveries comes to. */
export const ORDER_GATHER_SHARE = 1 / 3;
