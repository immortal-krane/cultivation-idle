import { DECOR_BY_ITEM } from './abodeRooms';
import { FESTIVAL_FOOD_IDS } from './festivals';
import { ITEMS, ITEM_LIST } from './items';
import { LIFE_PILL_RECIPES } from './lifePills';
import { ESSENCE_ITEM } from './lifespan';
import { SKILL_ACTIONS } from './skills';
import type { Modifier } from './types';

/**
 * Cities, towns and villages, and the places inside them worth walking into.
 *
 * The map gave the eight regions a terrain and a danger rating, and then left them empty of people.
 * Everything a cultivator actually buys was scattered elsewhere: the auction hall floated free of
 * geography, there was nowhere at all to spend spirit stones on ordinary goods, and the food the
 * cuisine skill makes could only ever be cooked, never ordered.
 *
 * So the regions have settlements now, and the settlements have venues. Two regions deliberately
 * have none: Soul Valley, where the qi runs wrong and nobody lives, and the Fallen Battlefield,
 * which has not finished with what happened on it. Standing in the wild means the nearest market is
 * days away, and that is the point: the map already said a journey should be a decision.
 */

export type VenueKind = 'market' | 'auction' | 'restaurant' | 'teahouse';

/** Bigger places have deeper shelves, softer prices and more to do in them. */
export type SettlementTier = 'village' | 'town' | 'city';

export interface TierRule {
  name: string;
  /** Highest equipment realm requirement the shelves reach. Above this, forge it or win it. */
  gearRealm: number;
  /** Most a single consumable on the shelves can be worth. */
  goodsCeiling: number;
  /** What the market charges over what it pays. Remote places gouge. */
  markup: number;
  /** How far up the menu the kitchen can cook. */
  menuCeiling: number;
  /**
   * The most demanding recipe whose ingredients these shelves carry.
   *
   * This is the rule that decides what a market IS. A market deals in what ordinary people trade:
   * pills, food, cloth, tools, common ore and herbs, a serviceable sword. The reagents of high
   * cultivation — star iron, third-tier beast cores, dragon blood grass — are not bought over a
   * counter. You hunt them, you gather them somewhere that can kill you, or you outbid someone for
   * them. Without this a city market sells every input to a 44,000-stone puppet and crafting
   * becomes a money printer that pays six times what hunting does at the same realm.
   */
  craftBand: number;
}

export const TIERS: Record<SettlementTier, TierRule> = {
  village: { name: 'Village', gearRealm: 0, goodsCeiling: 60, markup: 2.6, menuCeiling: 60, craftBand: 14 },
  town: { name: 'Town', gearRealm: 1, goodsCeiling: 400, markup: 2.2, menuCeiling: 350, craftBand: 26 },
  city: { name: 'City', gearRealm: 2, goodsCeiling: 3_000, markup: 1.9, menuCeiling: 1_000, craftBand: 38 },
};

/**
 * The most demanding recipe each item is an ingredient for.
 *
 * Built from the game's own recipe list so that adding a recipe automatically pulls its exotic
 * inputs off the shelves, rather than leaving a hole for somebody to find later.
 */
const FEEDS_RECIPE_LEVEL = new Map<string, number>();
for (const action of Object.values(SKILL_ACTIONS)) {
  for (const input of action.inputs) {
    FEEDS_RECIPE_LEVEL.set(input.itemId, Math.max(FEEDS_RECIPE_LEVEL.get(input.itemId) ?? 0, action.level));
  }
}

/** What the highest recipe using this as an ingredient demands. Zero if nothing does. */
export function craftDemandOf(itemId: string): number {
  return FEEDS_RECIPE_LEVEL.get(itemId) ?? 0;
}

export interface SettlementDef {
  id: string;
  name: string;
  /** The map region it stands in. One settlement per region at most. */
  regionId: string;
  tier: SettlementTier;
  /** What it is like to walk into. */
  description: string;
  venues: VenueKind[];
  /**
   * What grows, is dug or is landed here, and is therefore sold HERE AND NOWHERE ELSE. The reason
   * to make the journey rather than shop at home — and the reason the note below is true.
   */
  specialty: string[];
  /** One line on why anyone comes here to buy. */
  specialtyNote: string;
}

export const SETTLEMENTS: SettlementDef[] = [
  {
    id: 'cloudrest',
    name: 'Cloudrest Town',
    regionId: 'azureFoothills',
    tier: 'town',
    description:
      'Terraced streets below the Azure Cloud gate, kept prosperous by disciples who have to eat. Half the shopfronts are really the sect, and everyone knows it.',
    venues: ['market', 'auction', 'restaurant', 'teahouse'],
    specialty: ['spirit_grass', 'dew_lotus'],
    specialtyNote: 'Foothill grass and dew lotus off the terraces above, and the gentlest prices you will ever see again.',
  },
  {
    id: 'reedmoor',
    name: 'Reedmoor Landing',
    regionId: 'blackwindMarsh',
    tier: 'village',
    description:
      'A dozen stilt houses and a jetty where the marsh boats tie up. Blood Moon Palace takes a cut of everything that moves through, and does not pretend otherwise.',
    venues: ['market', 'teahouse'],
    specialty: ['bloodvine', 'serpent_gall', 'toad_venom'],
    specialtyNote: 'Poison stock nobody upriver will sell you, at prices that assume you have no choice.',
  },
  {
    id: 'cinderforge',
    name: 'Cinderforge City',
    regionId: 'emberWastes',
    tier: 'city',
    description:
      'Built over the earth fire itself, on stilts of black iron. The Hundred Pills Valley runs the furnaces, the air tastes of metal, and the whole city hums at night.',
    venues: ['market', 'auction', 'restaurant', 'teahouse'],
    specialty: ['scorch_iron', 'ember_ginseng', 'flame_lily'],
    specialtyNote: 'Scorch iron off the vents, and ember ginseng that will not grow anywhere the ground is cold.',
  },
  {
    id: 'frostmarch',
    name: 'Frostmarch Hold',
    regionId: 'frostpeak',
    tier: 'town',
    description:
      'A walled hold cut into the last ridge before the ice, held by the Heavenly Thunder Sect. Nothing here is decorative. Everything is for staying alive above the tree line.',
    venues: ['market', 'restaurant', 'teahouse'],
    specialty: ['frost_orchid', 'frost_jade', 'snow_lotus'],
    specialtyNote: 'Ice-grown herbs, gathered at a height that kills people, sold by the people who survived it.',
  },
  {
    id: 'tidewatch',
    name: 'Tidewatch Harbour',
    regionId: 'leviathanCoast',
    tier: 'town',
    description:
      'Nobody holds the coast, so nobody holds the harbour either. Ships come in at odd hours, nothing on the quay has papers, and asking where a thing came from is bad manners.',
    venues: ['market', 'auction', 'restaurant'],
    specialty: ['spirit_spring_water', 'dragon_blood_grass', 'spirit_jade'],
    specialtyNote: 'Goods that came off a boat at night. Expensive, unexplained, and genuinely rare.',
  },
  {
    id: 'nineleaf',
    name: 'Nineleaf Camp',
    regionId: 'venomJungle',
    tier: 'village',
    description:
      'A Myriad Beast outpost on stilts above the canopy floor, rebuilt every few years after something walks through it. Beast tamers, gu keepers, and nobody who came here by accident.',
    venues: ['market', 'restaurant'],
    specialty: ['jade_ginseng', 'gu_venom', 'spider_silk'],
    specialtyNote: 'The only shelves in the region with live gu stock and the things you feed them.',
  },
  // The eight lands painted onto the big map (2026-10-23). Each sells what no market sold before,
  // so a new town's local goods never take anything off a shelf a player already shops at.
  {
    id: 'willowmereVillage',
    name: 'Willowmere',
    regionId: 'willowmere',
    tier: 'village',
    description:
      'A farming village on the river, built round a mill whose waterwheel has not stopped turning in two hundred years. The rice feeds three sects, and all three are polite here.',
    venues: ['market', 'restaurant'],
    specialty: ['spirit_rice'],
    specialtyNote: 'Spirit rice by the sack, the only place it is sold, straight off the paddies that grew it.',
  },
  {
    id: 'redDustCity',
    name: 'Red Dust City',
    regionId: 'redDust',
    tier: 'city',
    description:
      'The greatest city in the mortal lands, walled, roofed in red tile and loud from dawn to the night watch. Every road in the world ends at one of its gates, and every caravan pays at all of them.',
    venues: ['market', 'auction', 'restaurant', 'teahouse'],
    specialty: ['thunderwood_bark', 'phoenix_parasol'],
    specialtyNote: 'Caravan goods from both ends of the world: thunder-struck bark from the north, phoenix parasol wood from the fire lands.',
  },
  {
    id: 'ramstone',
    name: 'Ramstone Camp',
    regionId: 'kunlun',
    tier: 'village',
    description:
      'Miners’ huts in the lee of the fallen sect’s outer wall, built from its stones. They dig where its disciples used to dig, and leave the inner halls alone.',
    venues: ['market', 'teahouse'],
    specialty: ['black_iron', 'earth_marrow_crystal', 'violet_gold_ore'],
    specialtyNote: 'Ore out of the old sect’s own mines, sold by the sack to anyone who will carry it down the mountain.',
  },
  {
    id: 'ninewells',
    name: 'Ninewells Oasis',
    regionId: 'mirageSands',
    tier: 'town',
    description:
      'Palms, a pagoda and nine wells round a spring that never fails. Grave robbers and the people who guard against them drink at the same tables, and pretend not to know each other.',
    venues: ['market', 'restaurant', 'teahouse'],
    specialty: ['golden_essence_ore', 'ember_scale'],
    specialtyNote: 'Tomb gold and glass-scorpion scale, brought up out of the sand and asked no questions about.',
  },
  {
    id: 'pearlhaven',
    name: 'Pearlhaven',
    regionId: 'thousandIsles',
    tier: 'town',
    description:
      'A harbour town on the largest of the isles, all stilts, nets and painted boats. Free cultivators come here to be left alone, and the harbourmaster charges them for the privilege.',
    venues: ['market', 'auction', 'restaurant'],
    specialty: ['leviathan_scale', 'dragonvein_jade'],
    specialtyNote: 'Scale and jade off the reefs, landed by divers who know which reef and do not say.',
  },
  {
    id: 'lampwick',
    name: 'Lampwick',
    regionId: 'ghostlightFens',
    tier: 'village',
    description:
      'A shuttered little town on stilts above the fen, where every house hangs a lamp of its own so nobody mistakes it for one of the others.',
    venues: ['market', 'teahouse'],
    specialty: ['moonshadow_grass', 'ghost_willow'],
    specialtyNote: 'What the fen gives up to people patient enough to wait on it: moonshadow grass, and the pale willow that grows out of the water.',
  },
  {
    id: 'cloudsaddle',
    name: 'Cloudsaddle Monastery',
    regionId: 'cloudpiercer',
    tier: 'town',
    description:
      'A monastery town on the saddle between two peaks, at the foot of the long stair. The monks keep the road up open, and keep an eye on everyone who takes it.',
    venues: ['market', 'restaurant', 'teahouse'],
    specialty: ['thunder_crystal', 'starsilver_ore', 'thunder_eagle_feather'],
    specialtyNote: 'Storm-grown crystal and starsilver off peaks so high the lightning strikes upward.',
  },
  {
    id: 'redcord',
    name: 'Redcord Watch',
    regionId: 'southernWilds',
    tier: 'village',
    description:
      'Wooden watchtowers at the edge of the great trees, where six generations of hunters have tied red cord to mark how far in they dared to go.',
    venues: ['market', 'restaurant'],
    specialty: ['purple_lingzhi', 'golden_silk_nanmu'],
    specialtyNote: 'Lingzhi and golden nanmu from under the giant trees, the hunters’ trade when the hunting is lean.',
  },
  // The Upper Lands (data/upperMap.ts). Few places up here are lived in. What their markets carry is
  // the ordinary article as a city's is, and the region's own herb: a late band's rare materials are
  // never sold over a counter, since a single kill up here pays more than a shelf of them would cost.
  {
    id: 'gatewatch',
    name: 'Gatewatch City',
    regionId: 'ascensionGate',
    tier: 'city',
    description:
      'Built against the gate by the ones who failed to pass it and would not go home. Half of it is an inn and the other half is people waiting for their nerve to come back.',
    venues: ['market', 'auction', 'restaurant', 'teahouse'],
    specialty: ['tribulation_lotus'],
    specialtyNote: 'Tribulation lotus off the lightning-struck slopes, sold by people who have watched what it is for.',
  },
  {
    id: 'jadeBazaar',
    name: 'The Jade Court Bazaar',
    regionId: 'jadeCourt',
    tier: 'city',
    description:
      'The Court’s market, licensed and inspected, where every stall keeps a seal and every seal costs something. Officials shop here in plain robes and fool nobody.',
    venues: ['market', 'auction', 'teahouse'],
    specialty: ['immortal_peach_blossom'],
    specialtyNote: 'Peach blossom from the Court’s own orchards, which are not for sale, except here.',
  },
  {
    id: 'kingsrest',
    name: 'Kingsrest Lodge',
    regionId: 'kingsHunt',
    tier: 'town',
    description:
      'The hunting lodge of a sky kept for sport. The guests are kings, the staff are older than most sects, and the trophies on the walls are still watching.',
    venues: ['market', 'auction', 'restaurant'],
    specialty: ['star_marrow'],
    specialtyNote: 'Star marrow out of the hunt’s own quarry, which the lodge sells to whoever did not catch any.',
  },
];

export const SETTLEMENT_BY_ID: Record<string, SettlementDef> = Object.fromEntries(
  SETTLEMENTS.map((s) => [s.id, s]),
);

export const SETTLEMENT_BY_REGION: Record<string, SettlementDef> = Object.fromEntries(
  SETTLEMENTS.map((s) => [s.regionId, s]),
);

/** Categories a market deals in. Manuals belong to the pavilion, treasures to the auction floor. */
const MARKET_CATEGORIES = new Set(['pill', 'food', 'herb', 'ore', 'wood', 'material', 'weapon', 'robe', 'talisman', 'tool', 'furniture']);

/**
 * Everyday goods on every market's shelves, however many recipes want them. Beast meat came only from
 * killing a few kinds of beast, and twenty dishes and a hungry Gu wanted it (a player's Gu nearly died).
 */
// The cheapest arrows and spare parts too (roadmap stage 41): the bow's and the puppeteer's arts spend
// them, and a new cultivator of either path should be able to buy more before they can make them.
/** Everything brewed from Life Essence (data/lifePills.ts), and the essence itself. */
const LIFE_PRICED = new Set<string>([ESSENCE_ITEM, ...LIFE_PILL_RECIPES.flatMap((r) => (r.outputs ?? []).map((o) => o.itemId))]);
const STAPLES = new Set(['beast_meat', 'bamboo_arrow', 'wooden_parts', 'xuan_sheet', 'pine_soot_inkstick']);

/**
 * Everything that is somebody's local goods.
 *
 * A speciality that every other market also stocks is not a speciality, it is decoration, and the
 * line under the settlement's name that calls it "the only shelves in the region with live gu
 * stock" would simply be false. So local goods are exclusive: they are sold where they come from
 * and nowhere else, whatever the buyer's tier could otherwise reach.
 */
const EXCLUSIVE: Map<string, string> = new Map();
for (const s of SETTLEMENTS) for (const id of s.specialty) EXCLUSIVE.set(id, s.id);

/** Where you have to walk to buy this, or null if any market with the shelf space stocks it. */
export function soldOnlyIn(itemId: string): SettlementDef | null {
  const id = EXCLUSIVE.get(itemId);
  return id ? SETTLEMENT_BY_ID[id] : null;
}

export interface StallEntry {
  itemId: string;
  /** Spirit stones to buy one. */
  price: number;
  /** True when this is here because the region produces it, not because the tier reaches it. */
  local: boolean;
}

/**
 * What is actually on the shelves, built from the game's own item list rather than a hand-kept
 * inventory that rots the moment an item is added.
 *
 * Equipment is capped by realm requirement and everything else by worth, so a market serves the
 * road up and never the summit: the best robe in the game is forged, looted or won at auction, and
 * no amount of spirit stones buys it over a counter.
 */
export function marketStock(settlement: SettlementDef): StallEntry[] {
  const rule = TIERS[settlement.tier];
  const local = new Set(settlement.specialty);
  const out: StallEntry[] = [];

  for (const item of ITEM_LIST) {
    if (!MARKET_CATEGORIES.has(item.category)) continue;
    // A manual disguised as a pill is still a manual, and a Dao Seed is not a thing with a price
    // on it: comprehension is not something a market can hand you across a counter.
    if (item.teaches || item.daoCatalyst) continue;
    // Nor what is given only at a place of the Steam world.
    if (item.steam) continue;
    // A pill made of years of somebody's life is on no shelf: nobody sells theirs for a few stones.
    // They stood in every big market by the hundred, so drawing your own essence was never worth it
    // (Blackshard, 2026-12-05).
    if (LIFE_PRICED.has(item.id)) continue;
    // Furniture that is made, won or found is not on any shelf (data/abodeRooms.ts, DecorDef.source).
    if (DECOR_BY_ITEM[item.id]?.source) continue;
    // Exceptional work is commissioned or forged. A market sells the standard article, not five
    // grades of the same sword, which is both truer and the difference between a shelf you can
    // read and three hundred rows of near-identical names.
    if (item.baseId) continue;
    const isLocal = local.has(item.id);
    if (STAPLES.has(item.id)) {
      out.push({ itemId: item.id, price: Math.max(1, Math.round(item.sellPrice * rule.markup)), local: isLocal });
      continue;
    }
    // Somebody else's local goods are not on these shelves at any price.
    if (!isLocal && EXCLUSIVE.has(item.id)) continue;
    // What high cultivation is made of is not sold over a counter — unless this is the ground it
    // grows out of, which is the whole reason to walk here.
    if (!isLocal && craftDemandOf(item.id) > rule.craftBand) continue;
    if (!isLocal) {
      if (item.equip) {
        if (item.equip.realmReq > rule.gearRealm) continue;
      } else if (item.sellPrice > rule.goodsCeiling) continue;
      // Worthless drops are not worth a stall's shelf space.
      if (item.sellPrice < 2) continue;
    }
    out.push({
      itemId: item.id,
      price: Math.max(1, Math.round(item.sellPrice * rule.markup)),
      local: isLocal,
    });
  }

  // Local goods first, because they are the reason to have come, then by worth.
  return out.sort((a, b) => Number(b.local) - Number(a.local) || a.price - b.price || a.itemId.localeCompare(b.itemId));
}

/** What a market will pay for what you are carrying. The spread is how it stays open. */
export function marketPays(itemId: string): number {
  return ITEMS[itemId]?.sellPrice ?? 0;
}

export interface DishEntry {
  itemId: string;
  /** Spirit stones for a plate, served at the table. Nothing enters your storage ring. */
  price: number;
}

/**
 * The menu. A kitchen charges a great deal more than the ingredients are worth, because you are
 * buying the part you did not have to do: no gathering, no cuisine level, no waiting at a stove.
 * Cooking it yourself stays cheaper and always will.
 */
export function restaurantMenu(settlement: SettlementDef): DishEntry[] {
  const rule = TIERS[settlement.tier];
  // A festival's dish is served only while it lasts (systems/festivals.ts, festivalDish).
  return ITEM_LIST.filter((i) => i.category === 'food' && i.food && !i.steam && i.sellPrice <= rule.menuCeiling && !FESTIVAL_FOOD_IDS.has(i.id))
    .map((i) => ({ itemId: i.id, price: Math.max(5, Math.round(i.sellPrice * 9)) }))
    .sort((a, b) => a.price - b.price);
}

export interface TeaDef {
  id: string;
  name: string;
  description: string;
  /** Lowest tier of settlement that brews it. */
  tier: SettlementTier;
  price: number;
  modifiers: Modifier[];
  durationSec: number;
}

/**
 * Tea is the one thing on this page that helps with cultivation rather than with fighting, which is
 * why it is worth sitting down for. The buff shares the meal slot with food: you can have eaten or
 * you can have drunk, not both, and choosing is the interesting part.
 */
export const TEAS: TeaDef[] = [
  {
    id: 'roadside',
    name: 'Roadside Brew',
    description: 'Boiled twice, poured from a height, and strong enough to stand a chopstick in.',
    tier: 'village',
    price: 400,
    modifiers: [{ key: 'cultivationPct', value: 6 }],
    durationSec: 900,
  },
  {
    id: 'cloudMist',
    name: 'Cloud Mist Tea',
    description: 'Picked above the mist line before dawn. The cup clears the head as much as the qi.',
    tier: 'town',
    price: 3_000,
    modifiers: [
      { key: 'cultivationPct', value: 14 },
      { key: 'insightPct', value: 8 },
    ],
    durationSec: 1_800,
  },
  {
    id: 'spiritVein',
    name: 'Spirit Vein Reserve',
    description: 'Grown over a live vein and sold by the cup, because nobody could afford the pot.',
    tier: 'city',
    price: 24_000,
    modifiers: [
      { key: 'cultivationPct', value: 28 },
      { key: 'insightPct', value: 15 },
      { key: 'stabilityPct', value: 10 },
    ],
    durationSec: 2_700,
  },
];

const TIER_RANK: Record<SettlementTier, number> = { village: 0, town: 1, city: 2 };

/** Which teas this house can actually brew. A village pot is not a city's reserve. */
export function teaList(settlement: SettlementDef): TeaDef[] {
  return TEAS.filter((t) => TIER_RANK[t.tier] <= TIER_RANK[settlement.tier]);
}

/** Every region that has somebody living in it, for the travel page to say so. */
export function settlementOf(regionId: string): SettlementDef | null {
  return SETTLEMENT_BY_REGION[regionId] ?? null;
}
