// The few shared lines that point the wrong way in the Steam world, whose lands are laid out afresh, and what Steam says
// instead (owner, 2026-12-23: corrected on Steam only). The website's text stays as it is, and so does the save: a line is
// changed only as it is told. words.test.ts holds every direction here against where the land's report puts the place.
import { HIDDEN_PLACE_BY_ID } from '../data/hiddenPlaces';

/** What an old map says of a hidden place, where the website's own hint is not true here. */
export const STEAM_HINTS: Record<string, string> = {
  hpHermitsCave: 'West of the sect, where the cloud sits lowest.',
  hpReedShrine: 'South into the reeds, where the frogs go quiet.',
  hpGlassField: 'South-west and far, where the sand was melted into a mirror.',
  hpFrozenBell: 'South-east, down in the old ice, where the wind rings.',
  hpLastWord: 'East, on the slope the mourners do not climb.',
  hpHangedGarden: 'East and far, under the tallest canopy. Look up.',
  hpMillersWheel: 'North-east of the town, past where the willows end.',
  hpDebtorsWell: 'South-west of the walls, where the city throws what it does not want.',
  hpFirstStep: 'East, the highest ledge of the ruins, toward the sky.',
  hpBuriedCaravan: 'North-west, under the dune that never moves.',
  hpTurtleIsle: 'South-east and far, the smallest island, which is not always there.',
  hpSkyWell: 'North-east, on the saddle, where the clouds are below you.',
  hpWatchersPlatform: 'West, the oldest tree the hunters will not cut.',
};

/** The townsfolk's talk (world3d/talk.ts) and the secrets' words (data/explore.ts): the part that is wrong here, and what stands in its place. */
export const STEAM_LINES: { was: string; now: string }[] = [
  { was: 'went up the cliffs east of town with a rope', now: 'went up the cliffs north-west of town with a rope' },
  { was: 'The Palace on the hill buys', now: 'The Palace on the water buys' },
  { was: 'he keeps the west road safe', now: 'he keeps the salt road safe' },
  { was: 'Smugglers watched the city gates from a hill', now: 'Smugglers watched the roads from a hill' },
  { was: 'In the reeds at the oasis edge', now: 'In the reeds at the water’s edge' },
  { was: 'and climbed the cliffs beside it instead', now: 'and went up the cliffs their own way instead' },
];

/** Where the website names a page of its own, and what does the same here. */
const STEAM_PAGES = [{ was: 'Meet them from the Combat page within', now: 'Ask a guard who keeps a board to let you hold the gate, within' }];

const CHANGES = [...Object.entries(STEAM_HINTS).map(([id, now]) => ({ was: HIDDEN_PLACE_BY_ID[id].hint, now })), ...STEAM_LINES, ...STEAM_PAGES];

/** A line of the website's as Steam tells it: the same, but for the few above. */
export const steamWords = (text: string): string => CHANGES.reduce((t, c) => (t.includes(c.was) ? t.replace(c.was, c.now) : t), text);
