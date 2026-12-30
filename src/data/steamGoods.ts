// The small goods of the Steam world (docs/world-plan/TWO-LANDS-PLAN.md, S5): what is dug, thrown, pressed, brewed, woven and
// built at its places. Only that world gives them. The website knows them, because it opens the same save, and neither sells
// them nor counts them as missing (`steam`, types.ts).
//
// Worth little on purpose. Nobody is to live from pots and honey: steamCrafts.test.ts holds every piece to what goes into it.
// None of them comes in grades. Every name and line here is a draft until the owner has read it.
import type { ItemDef, ModifierKey } from './types';

const good = (id: string, name: string, icon: string, sellPrice: number, description: string, more: Partial<ItemDef> = {}): ItemDef => ({ id, name, category: 'material', icon, sellPrice, steam: true, description, ...more });

const chair = (id: string, name: string, icon: string, sellPrice: number, description: string): ItemDef => good(id, name, icon, sellPrice, description, { category: 'furniture' });

/** What is lit, burned, read or taken by the drop, one at a time whatever it is: another puts the first one out. As little as a low wine does. */
export const COMFORT_ID = 'smallComfort', COMFORT_SEC = 600, COMFORT_LONG = 1200;
const comfort = (key: ModifierKey, value: number, durationSec = COMFORT_SEC) => ({ id: COMFORT_ID, name: 'A Small Comfort', modifiers: [{ key, value }], durationSec });
const small = (id: string, name: string, icon: string, sellPrice: number, description: string, key: ModifierKey, value: number, sec?: number): ItemDef => good(id, name, icon, sellPrice, description, { talisman: { buff: comfort(key, value, sec) } });
const dish = (id: string, name: string, icon: string, sellPrice: number, description: string, heal: number, buff?: [key: ModifierKey, value: number], sec = 0): ItemDef =>
  good(id, name, icon, sellPrice, description, { category: 'food', food: { heal, ...(buff && { buff: { name, modifiers: [{ key: buff[0], value: buff[1] }], durationSec: sec } }) } });
/** What a tool is for, at the end of its line. */
const more = (what: string): string => `While you have it, a day’s gathering brings one more ${what}.`;

// ── Raw things: a handful a day of the walk, wherever they are had ──
export interface RawDef {
  itemId: string;
  qty: number;
  realm?: number;
  sense?: number;
  /** Made at one craft for the good of another: whoever has it brings back one more. It is not used up, and a second is no help. */
  tool?: string;
}
/** What a day's digging or cutting brings. Of each, once a day, whichever place it is had at. */
export const RAWS: Record<string, RawDef> = {
  blueClay: { itemId: 'blue_clay', qty: 6, tool: 'diggers_lamp' },
  thinCane: { itemId: 'thin_cane', qty: 6, tool: 'bone_knife' },
  lakeReed: { itemId: 'lake_reed', qty: 6, tool: 'stone_sickle' },
  mountainPlum: { itemId: 'mountain_plum', qty: 3, tool: 'picking_apron' },
  pineResin: { itemId: 'pine_resin', qty: 3, tool: 'resin_cup' },
  // Each of these in one land only. Paper is made of the lake reed.
  mothSilk: { itemId: 'soul_moth_silk', qty: 3, tool: 'moth_bell' },
  cloudThread: { itemId: 'cloud_thread', qty: 3, tool: 'thread_comb' },
  glassSand: { itemId: 'glass_sand', qty: 3, tool: 'silk_sieve' },
  shelfStone: { itemId: 'shelf_stone', qty: 3, tool: 'cutters_lens' },
  teaLeaf: { itemId: 'tea_leaf', qty: 3, tool: 'paper_umbrella' },
  whaleBone: { itemId: 'whale_bone', qty: 3, tool: 'tide_lamp' },
  bellTin: { itemId: 'bell_tin', qty: 3, tool: 'panning_dish' },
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
  // From the mill
  good('flour', 'Flour', '🌾', 2, 'Rice that has been between two stones. It gets into everything, and a beekeeper knows what to do with it.'),
  good('millrace_cake', 'Millrace Cake', '🥮', 6, 'Flat, sweet and heavy, as they bake it beside the wheel. You have to chew, and by then you feel better.', { category: 'food', food: { heal: 75 } }),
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
  // ── The eight crafts of the second layer (docs/world-plan/improve/CRAFTS.md) ──
  good('soul_moth_silk', 'Soul Moth Silk', '🤍', 1, 'Shed, not taken. It weighs less than the word for it.'),
  good('cloud_thread', 'Cloud Thread', '☁️', 1, 'Caught at dawn, before it remembers that it is only weather.'),
  good('glass_sand', 'Glass Sand', '⏳', 1, 'White, and sifted. The grains that were too proud to melt have been taken out.'),
  good('shelf_stone', 'Shelf Stone', '🪨', 1, 'Green when it is wet and grey when it is dry. It is the same stone. Ask it again.'),
  good('tea_leaf', 'Fresh Tea Leaf', '🍃', 1, 'Two leaves and a bud. It has to be seen to today.'),
  good('whale_bone', 'Whale Bone', '🦴', 1, 'What was over. It hums a little when the wind is in the west.'),
  good('bell_tin', 'Bell Tin', '⚪', 1, 'Soft, and dull to look at. Leave it out, and the bell only goes clonk.'),
  // Paper
  good('tea_paper', 'Tea Paper', '📄', 1, 'Thin, and it tastes of nothing, which took somebody years.'),
  good('waxed_paper', 'Waxed Paper', '📄', 2, 'Rain thinks about it and goes round.'),
  small('paper_charm', 'Paper Charm', '🧧', 4, 'A plain word against bad thoughts, in your own hand. It is burned.', 'heartDemonResist', 1),
  good('paper_umbrella', 'Paper Umbrella', '☂️', 10, `Held over the basket and not over yourself. ${more('tea leaf')}`),
  good('small_almanac', 'Small Almanac', '📖', 9, 'Good days for digging, and for leaving it. It lasts for one reading.', { category: 'pill', pill: { book: true, toxicity: 0, buff: comfort('skillXpPct', 1) } }),
  small('night_charm', 'Charm for the Whole Night', '🧧', 12, 'Folded nine times, and tied. It burns until you have stopped listening for things.', 'heartDemonResist', 1, COMFORT_LONG),
  // Lamps
  good('lamp_wick', 'Lamp Wick', '🧵', 1, 'Drawn by hand and not twisted. If you talk while you draw it, it smokes.'),
  small('tallow_dip', 'Tallow Dip', '🕯️', 4, 'It smells of supper. It is a light all the same, and it warms the hands.', 'hpRegenFlat', 1),
  small('water_lamp', 'Lamp for the Water', '🪷', 3, 'You set it down on the water, and say a name or do not. It knows the way.', 'heartDemonResist', 1),
  small('paper_lantern', 'Paper Lantern', '🏮', 5, 'It makes a small room out of a large night. One can think in it.', 'insightPct', 1),
  good('diggers_lamp', 'Digger’s Lamp', '🔦', 8, `It hangs on the belt and lights your feet and the good clay. ${more('goose-blue clay')}`),
  good('tide_lamp', 'Tide Lamp', '🏮', 9, `It does not go out in the spray. The best of what the sea leaves is there before it is light. ${more('whale bone')}`),
  small('scented_lamp', 'Scented Lamp', '🪔', 5, 'Lotus and warm wax. The qi lies down like a dog in front of it.', 'turbulenceDecayPct', 2),
  small('reading_lamp', 'Reading Lamp', '🪔', 8, 'One clear side, for the page. The other three are for your eyes.', 'skillXpPct', 1),
  small('long_night_lamp', 'Lamp for the Long Night', '🏮', 23, 'Jade dust in the wax. It has never been known to go out before the one who lit it.', 'insightPct', 1, COMFORT_LONG),
  // Weaving
  good('cloud_skein', 'Skein of Cloud Silk', '🧶', 3, 'Reeled without hurrying. Where somebody hurried there is a hole, and it rains through.'),
  good('silk_cord', 'Silk Cord', '🪢', 2, 'Eight threads, over and under. It will hold a bell, or a door, or a promise.'),
  good('silk_sieve', 'Silk Sieve', '🥅', 4, `It lets through what is sand, and keeps what only says so. ${more('glass sand')}`),
  good('picking_apron', 'Picking Apron', '🧺', 7, `One pocket, as wide as you are. ${more('mountain plum')}`),
  small('wish_ribbon', 'Ribbon to Burn', '🎀', 6, 'One line of writing, and then the fire. What it says is nobody’s business.', 'maxHpPct', 1),
  // Glass
  good('glass_beads', 'Glass Beads', '🔵', 1, 'A handful. No two are round in the same way.'),
  good('glass_vial', 'Glass Vial', '🧪', 2, 'You can see what is in it. The herbalists are not sure that they like that.'),
  good('resin_cup', 'Resin Cup', '🥛', 4, `Hung under the cut, and nothing sticks to it. ${more('pine resin')}`),
  good('lamp_chimney', 'Lamp Chimney', '🫙', 4, 'It gives a flame somewhere to stand.'),
  good('clear_pane', 'Clear Pane', '🪟', 6, 'If it is clean you walk into it. That is how it is tested.'),
  good('cutters_lens', 'Cutter’s Lens', '🔍', 6, `It shows the crack before the chisel finds it. ${more('shelf stone')}`),
  good('eye_drops', 'Drops for the Eyes', '💧', 3, 'For smoke, sand and staring. It clears the head as well, by way of the nose.', { category: 'pill', pill: { toxicity: 0, heal: 45 } }),
  good('lotus_tincture', 'Lotus Tincture', '🧪', 8, 'Three drops, and whatever was shouting in there sits down.', { category: 'pill', pill: { toxicity: 0, buff: comfort('heartDemonResist', 1) } }),
  // Stone
  good('panning_dish', 'Panning Dish', '🥏', 4, `Round and round, and the heavy ones stay. It is as good as sleeping. ${more('bell tin')}`),
  good('stone_sickle', 'Stone Sickle', '🌙', 5, `Older than iron, and it does not rust in the water. ${more('lake reed')}`),
  good('seal_stone', 'Seal', '🟥', 2, 'Your own mark, cut backwards. The first time it was not backwards.'),
  // Tea
  dish('plain_tea', 'Plain Tea', '🍵', 3, 'Hot, green, and enough.', 20, ['hpRegenFlat', 1], 300),
  dish('rice_tea', 'Rice Tea', '🍵', 4, 'Half a drink and half a supper.', 40),
  good('tea_cake', 'Pressed Tea Cake', '🟤', 6, 'Tea that has been sat on. It keeps, it travels, and it gets on with everybody.'),
  dish('lotus_tea', 'Lotus Tea', '🍵', 7, 'The leaves spent one night in a flower. You would be calm as well.', 20, ['turbulenceDecayPct', 2], 450),
  dish('honey_tea', 'Honey Tea', '🍵', 4, 'For the throat, one says, and has a second cup.', 30, ['hpRegenFlat', 1], 450),
  dish('whisked_tea', 'Whisked Tea', '🍵', 3, 'It is beaten until it stands up for itself.', 20, ['maxHpPct', 1], 600),
  dish('night_tea', 'Night Tea', '🍵', 5, 'It does not help you sleep. It helps you not mind.', 20, ['heartDemonResist', 1], 600),
  dish('first_leaf_tea', 'First Leaf', '🫖', 8, 'Picked on the first warm morning. The whole winter is in it, and the end of the winter.', 20, ['insightPct', 1], 600),
  // Bone
  good('bone_knife', 'Bone Knife', '🔪', 4, `It takes the cane at the joint and never splits it. ${more('thin cane')}`),
  dish('whale_broth', 'Whale Broth', '🍲', 3, 'Two days on the stove. The spoon stands up in it.', 60),
  good('thread_comb', 'Thread Comb', '🪮', 5, `Forty teeth, and you know each of them. ${more('cloud thread')}`),
  small('oracle_bone', 'Bone to Ask', '🦴', 7, 'Write the question on it and lay it in the fire. The crack is the answer. Mostly it says: go on, then.', 'luckFlat', 1),
  small('grey_amber', 'Grey Amber Incense', '🪨', 5, 'Nobody tells you where in the whale it comes from. It smells wonderful.', 'turbulenceDecayPct', 2),
  // Bells
  good('bell_bronze', 'Bell Bronze', '🟫', 8, 'Knock on it. If it answers, it can become a bell.'),
  good('little_bell', 'Little Bell', '🔔', 3, 'It is for goats, sleds, and people who creep up on one.'),
  good('bell_clapper', 'Clapper', '🔩', 6, 'The part that does the work. The bell gets all the praise.'),
  good('moth_bell', 'Moth Bell', '🔔', 6, `Rung so softly that only moths look round. They leave more behind when they are not startled. ${more('soul moth silk')}`),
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
