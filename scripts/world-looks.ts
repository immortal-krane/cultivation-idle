/**
 * What the world's places and sects look like, for their prompts (art/OTHER-ART-PROMPTS.txt).
 *
 * Written by hand, one per region on the world map and one per sect. The prompt adds the name, the
 * style and the framing. A test fails if a region or a sect is added without one.
 */

/** Each region, as a landscape: the mood first, then what is in it. */
export const REGION_SCENES: Record<string, string> = {
  azureFoothills:
    'Terraced green slopes climbing up into drifting cloud, with a sword sect’s tiled roofs on the ridge far above and its peaks floating in the sky. Morning mist burning off, bright spring green and azure. Peaceful and cultivated - somewhere safe, in a way that is not going to last.',
  blackwindMarsh:
    'Standing black water and dead reeds under a low, colourless sky. Crooked dead trees, a broken boardwalk, shapes under the surface that might be logs and might not. Utterly, wrongly still. Black-green and slate grey.',
  emberWastes:
    'A grey ash plain with live earth-fire glowing up through cracks in the ground, ash falling like snow, black rock spires, heat shimmer near the ground. Warm ground, cold sky: cinnabar and orange below, ash grey above.',
  frostpeak:
    'Ice and bare rock above the last line of pines, a jagged range of white peaks against a sky both too blue and too dark, a monastery bell tower clinging to a ledge. Thin, painfully clear air. White, ice blue and deep indigo.',
  leviathanCoast:
    'Black sand, and a deep sea with heavy rolling waves. Enormous pale bones of some sea beast half-buried at the waterline, far too big to identify, a lonely harbour town on the cliff. Storm light. Deep blue, teal and bone white.',
  soulValley:
    'A narrow valley with no weather at all: dead air, unnaturally even violet light, wisps of pale qi running the wrong way, falling downward like smoke poured out. Stone lanterns, a silent temple gate. Eerie, but nothing gory or violent. Violet, grey and pale jade.',
  venomJungle:
    'A jungle canopy thick enough to make its own weather: huge leaves, hanging vines, dripping wet, everything faintly iridescent and faintly poisonous, strange glowing flowers and fungus. Green-black with acid green and purple accents.',
  fallenBattlefield:
    'Old ground that has not finished with what happened on it: broken swords and spears grown over with grass, tattered banners, and a vast rusted armoured shape in the far distance, far too big to have been a person. Quiet and sad rather than gruesome - no bodies, no blood. Rust, ochre and faded green.',
  willowmere:
    'Wide river plains of willow trees and flooded rice paddies, a farming village round a mill with a turning waterwheel, ducks on the water. Soft green, gold and river blue. Gentle and peaceful.',
  redDust:
    'The great trading city where every road meets: high walls, many red-tiled roofs, a tall market tower, caravans of carts and camels on the dusty roads outside the gates. Warm red and dusty ochre, busy and loud.',
  kunlun:
    'A high windswept plateau of pale gold grass under a huge sky, the broken halls and toppled statues of a fallen sect, mine entrances in the cliffs and flocks of rams. Pale gold, slate grey and faded red.',
  mirageSands:
    'Rolling desert dunes with the tops of buried tombs and a ruined gateway sticking out of the sand, an oasis with palms and a small pagoda, heat shimmer on the horizon. Sand gold and sun-bleached orange.',
  thousandIsles:
    'A cluster of small green islands in a turquoise sea, a harbour town of stilts and painted boats on the largest one, coral shallows and pearl-coloured sandbars. Turquoise, jade and white.',
  ghostlightFens:
    'A pale haunted mire at dusk, drifting blue-white lights over still water, shrines sunk to their roofs, a shuttered little town on stilts with a lamp at every window. Pale blue, grey-green and moonlight white. Eerie, not gory.',
  cloudpiercer:
    'The tallest mountains in the world, needle peaks rising out of a sea of cloud, a monastery town on a high saddle between them and a long stone stair winding up the cliffs to the sky. White, gold light and storm grey.',
  southernWilds:
    'An untamed ancient forest of giant trees, far bigger than any others, with a hunters’ outpost of wooden watchtowers at its edge and red cords tied round the trunks. Deep green and mossy brown.',
};

/** Each sect's emblem: what is drawn inside the crest. */
export const SECT_EMBLEMS: Record<string, string> = {
  azureCloud: 'A straight jian sword standing point-down through a swirl of azure cloud, with a small floating mountain peak behind it.',
  hundredPills: 'A bronze three-legged pill cauldron with a wisp of green steam rising from it, a gourd and two herb leaves beside it.',
  myriadBeast: 'A great serpent coiled around a mountain peak, its head raised, with a beast’s claw mark behind it.',
  heavenlyThunder: 'A bronze temple bell with a forked bolt of violet lightning striking down through it.',
  nineStar: 'Nine stars joined by thin lines into a formation diagram, around a small eight-trigram (bagua) disc at the centre.',
  bloodMoon: 'A blood-red crescent moon hanging over the black spire of a palace, with a single red drop falling from the moon’s point.',
  severedSky: 'A sword raised point-up into a dark sky split by a long jagged white wound, broken stones floating upward around the blade.',
  marginShadow: 'A half-moon at the edge of a blank map, a figure’s shadow falling the wrong way from it, a thin dagger crossing the shadow.',
  nineCauldron: 'Nine small flames in a ring around a heavy closed iron cauldron, the ninth flame larger and white-hot at the top.',
};
