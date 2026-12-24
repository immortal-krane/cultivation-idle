// The small goods of the Steam world (docs/world-plan/TWO-LANDS-PLAN.md, S5): what is dug, thrown, pressed, brewed, woven and
// built at its places. Only that world gives them. The website knows them, because it opens the same save, and neither sells
// them nor counts them as missing (`steam`, types.ts).
//
// Worth little on purpose. Nobody is to live from pots and honey: steamCrafts.test.ts holds every piece to what goes into it.
// None of them comes in grades. Every name and line here is a draft until the owner has read it.
import type { ItemDef } from './types';

const good = (id: string, name: string, icon: string, sellPrice: number, description: string, more: Partial<ItemDef> = {}): ItemDef => ({ id, name, category: 'material', icon, sellPrice, steam: true, description, ...more });

const chair = (id: string, name: string, icon: string, sellPrice: number, description: string): ItemDef => good(id, name, icon, sellPrice, description, { category: 'furniture' });

// ── Raw things: a handful a day of the walk, wherever they are had ──
export interface RawDef { itemId: string; qty: number; realm?: number; sense?: number }
/** What a day's digging or cutting brings. Of each, once a day, whichever place it is had at. */
export const RAWS: Record<string, RawDef> = {
  blueClay: { itemId: 'blue_clay', qty: 6 },
  thinCane: { itemId: 'thin_cane', qty: 6 },
  lakeReed: { itemId: 'lake_reed', qty: 6 },
  mountainPlum: { itemId: 'mountain_plum', qty: 3 },
  pineResin: { itemId: 'pine_resin', qty: 3 },
  // The bottom of the pits, from Core Formation, for whoever can feel it hum.
  spiritClay: { itemId: 'spirit_clay', qty: 1, realm: 3, sense: 135 },
};

// ── Low wines: four of them, at five ages ──
export type WineId = 'plum' | 'honey' | 'lotus' | 'pine';
export const WINES: Record<WineId, { name: string; buff: { key: 'maxHpPct' | 'hpRegenFlat' | 'turbulenceDecayPct' | 'heartDemonResist'; value: number }; line: string }> = {
  plum: { name: 'Plum Wine', buff: { key: 'maxHpPct', value: 1 }, line: 'Sharp, then warm, then you notice you have stopped limping.' },
  honey: { name: 'Honey Wine', buff: { key: 'hpRegenFlat', value: 1 }, line: 'It tastes of one particular field.' },
  lotus: { name: 'Lotus Wine', buff: { key: 'turbulenceDecayPct', value: 2 }, line: 'Very little happens, and it goes on happening for some time.' },
  pine: { name: 'Pine Wine', buff: { key: 'heartDemonResist', value: 1 }, line: 'It tastes like a door. People come back for it.' },
};
export interface WineAge { id: string; name: string; /** Hours of the world's clock: a season of the calendar is six, a year is a day. */ hours: number; sellPrice: number; /** How long a cup is felt. No longer after the third year: from there on only the story gets better. */ sec: number }
export const WINE_AGES: WineAge[] = [
  { id: 'season', name: 'One Season', hours: 6, sellPrice: 5, sec: 300 },
  { id: 'year', name: 'One Year', hours: 24, sellPrice: 6, sec: 450 },
  { id: 'three', name: 'Three Years', hours: 72, sellPrice: 8, sec: 600 },
  { id: 'ten', name: 'Ten Years', hours: 240, sellPrice: 9, sec: 600 },
  { id: 'thirty', name: 'Thirty Years', hours: 720, sellPrice: 10, sec: 600 },
];
export const wineItem = (wine: WineId, age: string): string => `wine_${wine}_${age}`;

export const STEAM_GOODS: ItemDef[] = [
  good('blue_clay', 'Goose-Blue Clay', '🧱', 1, 'Blue-grey, cold, and in no hurry to become anything.'),
  good('spirit_clay', 'Clay That Hums', '🔵', 12, 'Blue all the way through. The diggers call it bad clay and throw it back.'),
  good('thin_cane', 'Thin Cane', '🎍', 1, 'Finger-thick bamboo. Good for baskets, and for learning on.'),
  good('lake_reed', 'Lake Reed', '🌾', 1, 'Cut below the water, where it is still thinking of growing.'),
  good('mountain_plum', 'Mountain Plum', '🍑', 1, 'Small, hard and sour. It has other plans than being eaten.'),
  good('pine_resin', 'Pine Resin', '🟠', 1, 'It sticks to the knife, the hand and the sleeve, in that order.'),
  // Clay
  good('medicine_jar', 'Medicine Jar', '🏺', 3, 'A lid that fits. Half of the art is in the lid.'),
  good('wine_jar', 'Wine Jar', '🏺', 4, 'Tall, narrow in the neck, and heavier than it looks. It will hold what you brew.'),
  good('spirit_clay_jar', 'Jar of Humming Clay', '🏺', 18, 'What is put into it gets older twice as quickly. Nobody has asked the clay why.'),
  good('roof_tile', 'Roof Tiles', '🧱', 1, 'A stack of four. They ring if they are good.'),
  // Bees
  good('pale_honey', 'Pale Honey', '🍯', 3, 'From the grass by the bank. Thin and quick, and the one for cooking.'),
  good('clear_honey', 'Clear Honey', '🍯', 3, 'From the lotus. You can read a label through it. It goes into salve.'),
  good('dark_honey', 'Dark Honey', '🍯', 3, 'From under the pines. People find it too strong. Beasts do not.'),
  good('beeswax', 'Beeswax', '🟡', 1, 'It smells of the whole summer it was made in.'),
  good('jar_seal', 'Wax Jar Seal', '🟡', 1, 'A wax seal, thumb-sized. Under it a jar can be left alone.'),
  good('honey_salve', 'Honey Salve', '🫙', 5, 'Honey, a herb and patience. It closes a scratch without asking how you came by it.', { category: 'pill', pill: { toxicity: 0, heal: 50 } }),
  good('honeyed_rice', 'Honeyed Rice', '🍚', 6, 'Sweet at the bottom of the bowl, for those who finish.', { category: 'food', food: { heal: 70 } }),
  good('honey_cake', 'Honey Cakes', '🍘', 3, 'They were for later. They are always for later.', { category: 'food', food: { heal: 35 } }),
  // Brewing
  good('wine_yeast', 'Yeast Cake', '🟤', 2, 'Grey, dry and alive. Keep it away from the vinegar.'),
  good('rice_vinegar', 'Rice Vinegar', '🍶', 2, 'The famous mistake. It is better than what it was going to be.'),
  ...(Object.keys(WINES) as WineId[]).flatMap((w) => WINE_AGES.map((a) => good(wineItem(w, a.id), `${WINES[w].name}, ${a.name}`, '🍶', a.sellPrice, WINES[w].line, { category: 'food', food: { heal: 20, buff: { name: `${WINES[w].name}, ${a.name}`, modifiers: [WINES[w].buff], durationSec: a.sec } } }))),
  // The herbalist's
  good('plain_antidote', 'Plain Antidote', '🧪', 5, 'Bitter, cheap and quick. It clears a poison a fight left, and does nothing else at all. Cures Poisoned.', { category: 'pill', pill: { toxicity: 1, cleanse: ['poisoned'] } }),
  // Bamboo
  good('bamboo_flute', 'Bamboo Flute', '🎶', 2, 'You cut it yourself. The third hole is a little off, and by now you play to it.'),
  // Boats and nets
  good('twisted_rope', 'Twisted Rope', '🪢', 2, 'Made walking backwards. It is stronger than any one part of it.'),
  good('boat_pitch', 'Pitch', '⚫', 1, 'What keeps the lake on the outside.'),
  good('boat_plank', 'Boat Plank', '🪵', 4, 'Steamed and bent, and still a little cross about it.'),
  good('hand_net', 'Hand Net', '🕸️', 7, 'Knots a finger apart. You know which ones are yours.'),
  good('crab_pot', 'Crab Pot', '🧺', 4, 'Easy to get into. That is the whole idea.'),
  good('lake_crab', 'Lake Crab', '🦀', 3, 'It holds on to things. It has hold of your sleeve now.'),
  good('smoked_perch', 'Smoked Perch', '🐟', 6, 'It keeps for as long as the road does.', { category: 'food', food: { heal: 80 } }),
  good('boat_sail', 'Small Sail', '⛵', 12, 'Patched before it was ever used, for luck.'),
  good('boat_tank', 'Fish Tank for a Boat', '🪣', 8, 'It keeps a catch alive, and wet, and offended.'),
  good('boat_lantern', 'Bow Lantern', '🏮', 3, 'It hangs over the water, so that there are two.'),
  // What people of the two lands give, or make you
  good('blessing_cord', 'Blessing Cord', '🧵', 1, 'Red, three knots. Tied on before a journey, it comes off in the water by itself.'),
  good('goose_feather', 'Goose Feather', '🪶', 1, 'It turns by itself when somebody is near who is not quite there.'),
  good('stone_cup', 'Stone Cup', '🥣', 1, 'It used to have a chain. Fill it at a spring.'),
  good('stone_cup_full', 'Stone Cup, Full', '🥣', 1, 'Spring water, and no lid. Walk carefully. It is not for selling.'),
  // Furniture: for the look of a room only, so none of it is in the abode's own list with its bonuses (abodeRooms.ts).
  chair('furn_clayCups', 'Clay Cups', '🍵', 3, 'Four, and no two agree about their size.'),
  chair('furn_clayBowlCracked', 'Blue Bowl with a Crack', '🥣', 4, 'The crack goes round and stops. You opened the kiln early, and it forgave you.'),
  chair('furn_clayBowlThumb', 'Blue Bowl with a Thumbprint', '🥣', 4, 'Your own thumb, fired in for good. It fits.'),
  chair('furn_clayBowlWhole', 'Blue Bowl', '🥣', 4, 'Nothing is wrong with it. You have looked.'),
  chair('furn_clayVase', 'Blue Vase', '🏺', 4, 'It leans a little towards the window.'),
  chair('furn_clayLamp', 'Clay Lamp', '🪔', 4, 'A small light, and warm to hold.'),
  chair('furn_waxCandle', 'Wax Candle', '🕯️', 3, 'It burns slowly and smells of the bank in summer.'),
  chair('furn_caneBasket', 'Cane Basket', '🧺', 3, 'For by the door, and whatever you came home with.'),
  chair('furn_caneMat', 'Reed Mat', '🟫', 3, 'Cool in summer. In winter it is a mat.'),
  chair('furn_caneBlind', 'Cane Blind', '🎋', 4, 'It cuts the afternoon into thin pieces.'),
  chair('furn_caneScreen', 'Standing Screen', '🎋', 12, 'To stand between you and the rest of the room.'),
  chair('furn_caneBed', 'Bamboo Bed', '🛏️', 25, 'It says something each time you turn over.'),
  chair('furn_camphorChest', 'Camphor Chest', '🧰', 15, 'It smells of a cold morning. What you lay in it cannot be sold or thrown out by mistake.'),
];
/** The cup of Rain Cup Spring, empty and full: one of them at a time. */
export const CUP = { empty: 'stone_cup', full: 'stone_cup_full' } as const;
