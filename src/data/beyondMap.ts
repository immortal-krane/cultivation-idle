import type { RegionMapDef } from './map';
import { MONSTERS, REGIONS } from './combat';
import { ELEMENT_COLOR, RANK, VALENCE } from './palette';
import type { MapLandmark, MapPoint } from './worldMap';

/**
 * The realms past Dao Ancestor on a chart of their own (roadmap stage 47, the owner's choice of
 * 2026-11-17; the owner's painting, art/world/beyond-map.png, 2026-11-18). Every hunting ground from
 * Dao Sovereign to True Eternity was on no map at all, only in the Combat list. Now they are places
 * to go, as the Upper Lands' and the world below's became when theirs were painted: one road on
 * from the Unspoken Name at the top of the Upper Lands, winding up the chart realm by realm, each
 * place on its own floating island. Nobody walks here in 3D: the walk is the mortal world's.
 *
 * What a place yields while you gather there is one of the highest herbs, ores or woods, never a
 * band's rare drop (severed thread, primordial qi, law shards and the rest): those stay the hunts'
 * and the dungeons', as the Upper Lands keep their Dao Fragments.
 */

/** The first realm the chart covers: the hunting grounds past Dao Ancestor. */
export const BEYOND_FROM = 18;

/** The lowest realm a hunting ground's beasts belong to. */
const floorOf = (regionId: string) => Math.min(...REGIONS.find((r) => r.id === regionId)!.monsters.map((m) => MONSTERS[m]?.realm ?? Infinity));

/** Every hunting ground past Dao Ancestor, in the order the climb reaches them. */
export const BEYOND_REGIONS: string[] = REGIONS.filter((r) => floorOf(r.id) >= BEYOND_FROM)
  .map((r) => r.id)
  .sort((a, b) => floorOf(a) - floorOf(b));

/** The one road on: from the last place in the Upper Lands to the first past Dao Ancestor. */
export const BEYOND_GATE = { upper: 'unspokenName', beyond: 'hallOfRuledDaos' } as const;

/** What each place is like, in the order of BEYOND_REGIONS: its land, its weather, what you notice on arriving, what turns up while gathering, and its short name on the chart. */
const LANDS: Record<string, { terrain: string; weather: string; atmosphere: string; native: string; land: string }> = {
  hallOfRuledDaos: { terrain: 'A palace of lit alcoves, one for every Dao', weather: 'Still, and lit from inside', atmosphere: 'Each alcove holds a Dao. A few of them lean out as you pass, to see whether you are the one.', native: 'heaven_dao_grass', land: 'Hall' },
  throneSteps: { terrain: 'A long stair of thrones', weather: 'A cold draught down the steps', atmosphere: 'Every throne is taken. Every one of them watches you count the steps that are left.', native: 'dao_pattern_ore', land: 'Steps' },
  emperorsDaoCourt: { terrain: 'A red-pillared court of judgement', weather: 'Incense, and a long silence before each verdict', atmosphere: 'A world’s Dao is being judged as you arrive. The court does not stop for you, and does not need to.', native: 'immortal_bodhi_wood', land: 'Court' },
  summitWhereRoadsEnd: { terrain: 'A peak where every road stops', weather: 'Thin, high and clear', atmosphere: 'You look back down the way you came, and see every other way, all ending here beside yours.', native: 'cloud_silver', land: 'Summit' },
  heavensBreach: { terrain: 'A tear in the sky full of stars', weather: 'Starlight pouring through the gap', atmosphere: 'The edges of the tear creep closed a hair’s breadth while you watch, and open again when you look away.', native: 'star_core_ore', land: 'Breach' },
  brokenRestrictions: { terrain: 'A sky of shattered panes', weather: 'Glass falling, slowly, and never landing', atmosphere: 'Each pane was a rule once. You can still read some of them, backwards, in the pieces.', native: 'chaos_crystal', land: 'Restrictions' },
  loomOfFate: { terrain: 'A loom as big as a palace, and its cloth', weather: 'The clack of the shuttle, always', atmosphere: 'The cloth runs off the loom and away into the dark. Somewhere in it is a thread that stops short.', native: 'nine_turn_lotus', land: 'Loom' },
  riverOutsideTime: { terrain: 'A river looping round rings of gold', weather: 'None of it changes', atmosphere: 'Your reflection in the water is a moment behind you, then a moment ahead.', native: 'primordial_ginseng', land: 'River' },
  primordialExpanse: { terrain: 'Mountains, fire and ice before they were parted', weather: 'Every weather at once, unsorted', atmosphere: 'There is no up here, so you choose one, and the land politely agrees with you for now.', native: 'primordial_crystal', land: 'Expanse' },
  clayOfRealms: { terrain: 'A plain of wet grey clay and half-made worlds', weather: 'Damp, and smelling of rain on stone', atmosphere: 'Some of the half-made realms have small skies of their own. One of them is raining on you.', native: 'primordial_crystal', land: 'Clay' },
  chaosSea: { terrain: 'A whirlpool of chaos on a floating rock', weather: 'Spray that tastes of everything', atmosphere: 'The sea turns round and round, and each turn brings something up from the bottom to look at you.', native: 'chaos_gold', land: 'Sea' },
  wombOfUniverses: { terrain: 'Cloud full of curled, sleeping worlds', weather: 'Warm, and very quiet', atmosphere: 'The worlds in the cloud are dreaming. You walk softly without being asked.', native: 'world_tree_heartwood', land: 'Womb' },
  lawgiversReach: { terrain: 'A causeway of standing law-stones', weather: 'A hard, even wind', atmosphere: 'Every stone has one law cut into it. Between the stones, the chaos waits to see which will crack.', native: 'dao_pattern_ore', land: 'Reach' },
  edgeOfChaos: { terrain: 'A ragged shore where chaos breaks like surf', weather: 'Waves of grey breaking upward', atmosphere: 'The surf comes in from both directions. The shore is the only thing here sure where it stands.', native: 'chaos_crystal', land: 'Edge' },
  pastTheEdge: { terrain: 'A blaze of first light over cloud', weather: 'Bright enough to hear', atmosphere: 'This is where everything came from. It is a little disappointed in some of it.', native: 'heaven_dao_grass', land: 'Past the Edge' },
  springOfOrigin: { terrain: 'A clear spring under a flowering tree', weather: 'Cool, and the sound of water', atmosphere: 'The water is the clearest thing you have ever seen. Something on the far side is drinking and watching.', native: 'primeval_jianmu_core', land: 'Spring' },
  libraryOfPrinciples: { terrain: 'Shelves of scrolls floating in the open', weather: 'Pages turning on their own', atmosphere: 'Every principle the world runs on is here. Someone has been writing in the margins.', native: 'immortal_bodhi_wood', land: 'Library' },
  secondDawn: { terrain: 'The rim of a new world, and its first sunrise', weather: 'The first morning there has ever been', atmosphere: 'The light is new and has not decided what colour to be. It tries several on you.', native: 'wutong_heartwood', land: 'Dawn' },
  fieldOfUnmaking: { terrain: 'Pieces of worlds strewn across the dark', weather: 'Fragments drifting past like snow', atmosphere: 'A piece of a mountain floats by, still with a path on it. Someone is still walking the path.', native: 'star_core_ore', land: 'Field' },
  forgeOfGenesis: { terrain: 'An anvil the size of a sky, and its hammer', weather: 'Sparks, and the ring of the hammer', atmosphere: 'Each blow of the hammer makes a little light that becomes a little world. The smiths do not look up.', native: 'chaos_gold', land: 'Forge' },
  roomsBeyondSpace: { terrain: 'Doorways standing open in nothing', weather: 'A draught from every door', atmosphere: 'You step through a door and are in the same room, from a different side.', native: 'cloudsea_pine_heart', land: 'Rooms' },
  gapBetweenUniverses: { terrain: 'The dark between two worlds', weather: 'No light, but you can see', atmosphere: 'Two universes lean together here with a thin dark between. You are standing in it.', native: 'cloudsea_lingzhi', land: 'Gap' },
  hallOfPastLives: { terrain: 'A colonnade of standing figures', weather: 'Murmuring, like a crowd at a distance', atmosphere: 'Every face in the hall is one you have worn. Some of them nod to you.', native: 'nine_turn_lotus', land: 'Past Lives' },
  unwrittenPage: { terrain: 'A blank scroll the size of a country', weather: 'The smell of fresh paper', atmosphere: 'Nothing is written here yet. Your footprints are the first marks on it.', native: 'heaven_dao_grass', land: 'Page' },
  theGapsBetween: { terrain: 'Bubbles of whole universes drifting in the dark', weather: 'Silence, and the soft knock of worlds touching', atmosphere: 'A universe the size of a lantern drifts past your shoulder. Someone inside it waves.', native: 'primordial_ginseng', land: 'Gaps' },
  theAbyssUnderTheOrigin: { terrain: 'A pit ringed with falling water', weather: 'A rising breath from far below', atmosphere: 'The water falls in and does not land. Something down there has been listening since before the Origin.', native: 'chaos_gold', land: 'Abyss' },
  whereTheRulesCameUndone: { terrain: 'Loose bands of law knotted in the air', weather: 'It falls up today', atmosphere: 'A pebble you kick goes sideways and keeps going. Nobody here thinks this is strange.', native: 'dao_pattern_ore', land: 'Undone' },
  theMakersWorkshop: { terrain: 'A workbench of instruments, scrolls and brushes', weather: 'Dust in a long beam of light', atmosphere: 'The tools are still warm. Some of the trial pieces have got up from the bench to look at you.', native: 'primeval_jianmu_core', land: 'Workshop' },
  theStruckOutPages: { terrain: 'Torn pages blowing in the dark', weather: 'A wind made of crossed-out words', atmosphere: 'A page sails past with your name on it, struck through. Another has it written in again.', native: 'immortal_bodhi_wood', land: 'Pages' },
  theHourThatStays: { terrain: 'A single falling drop of gold that never lands', weather: 'This hour, and only this hour', atmosphere: 'The drop has been falling for as long as there has been time. You stand with the others and wait.', native: 'primordial_ginseng', land: 'The Hour' },
};

/** Every place past Dao Ancestor as somewhere to go, one road through them all in the order of the climb. */
export const BEYOND_MAP: RegionMapDef[] = BEYOND_REGIONS.map((id, i) => {
  const l = LANDS[id];
  const neighbours = [BEYOND_REGIONS[i - 1], BEYOND_REGIONS[i + 1]].filter((n): n is string => !!n);
  return { id, neighbours, terrain: l.terrain, danger: 5, realmReq: floorOf(id), travelDays: 8, heldBy: null, weather: l.weather, natives: [{ itemId: l.native, qty: 2 }], atmosphere: l.atmosphere };
});

/**
 * Where each sits on the painting, on the same 1000 × 667 canvas as the other maps: measured on the
 * owner's painting (2026-11-18), each on the blank plaque in front of its island. The road climbs
 * from the bottom left, back and forth across the chart, to the Hour That Stays at the top right.
 */
export const BEYOND_POS: Record<string, MapPoint> = {
  hallOfRuledDaos: { x: 99, y: 581 },
  throneSteps: { x: 264, y: 581 },
  emperorsDaoCourt: { x: 423, y: 583 },
  summitWhereRoadsEnd: { x: 583, y: 578 },
  heavensBreach: { x: 749, y: 579 },
  brokenRestrictions: { x: 911, y: 571 },
  loomOfFate: { x: 903, y: 431 },
  riverOutsideTime: { x: 747, y: 430 },
  primordialExpanse: { x: 583, y: 429 },
  clayOfRealms: { x: 421, y: 430 },
  chaosSea: { x: 260, y: 430 },
  wombOfUniverses: { x: 97, y: 426 },
  lawgiversReach: { x: 92, y: 316 },
  edgeOfChaos: { x: 258, y: 318 },
  pastTheEdge: { x: 419, y: 315 },
  springOfOrigin: { x: 582, y: 317 },
  libraryOfPrinciples: { x: 745, y: 319 },
  secondDawn: { x: 910, y: 317 },
  fieldOfUnmaking: { x: 911, y: 201 },
  forgeOfGenesis: { x: 745, y: 207 },
  roomsBeyondSpace: { x: 581, y: 206 },
  gapBetweenUniverses: { x: 424, y: 209 },
  hallOfPastLives: { x: 258, y: 204 },
  unwrittenPage: { x: 98, y: 203 },
  theGapsBetween: { x: 96, y: 87 },
  theAbyssUnderTheOrigin: { x: 258, y: 90 },
  whereTheRulesCameUndone: { x: 418, y: 92 },
  theMakersWorkshop: { x: 576, y: 84 },
  theStruckOutPages: { x: 746, y: 90 },
  theHourThatStays: { x: 906, y: 89 },
};

/** Each place's colour, for the chart drawn before the painting, and its short name on it. */
const TINTS = [RANK[4], RANK[5], ELEMENT_COLOR.fire, VALENCE.neutral, ELEMENT_COLOR.water, ELEMENT_COLOR.ice];
export const BEYOND_LOOK: Record<string, { tint: string; land: string }> = Object.fromEntries(
  BEYOND_REGIONS.map((id, i) => [id, { tint: TINTS[i % TINTS.length], land: LANDS[id].land }]),
);

/** The chart's own names. The places carry theirs; the chart has no country between them to name. */
export const BEYOND_LANDMARKS: MapLandmark[] = [];
