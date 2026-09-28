/**
 * What the world's places and sects look like, for their prompts (art/WORLD-PROMPTS.txt).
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
};

/** Each sect's emblem: what is drawn inside the crest. */
export const SECT_EMBLEMS: Record<string, string> = {
  azureCloud: 'A straight jian sword standing point-down through a swirl of azure cloud, with a small floating mountain peak behind it.',
  hundredPills: 'A bronze three-legged pill cauldron with a wisp of green steam rising from it, a gourd and two herb leaves beside it.',
  myriadBeast: 'A great serpent coiled around a mountain peak, its head raised, with a beast’s claw mark behind it.',
  heavenlyThunder: 'A bronze temple bell with a forked bolt of violet lightning striking down through it.',
  nineStar: 'Nine stars joined by thin lines into a formation diagram, around a small eight-trigram (bagua) disc at the centre.',
  bloodMoon: 'A blood-red crescent moon hanging over the black spire of a palace, with a single red drop falling from the moon’s point.',
};
