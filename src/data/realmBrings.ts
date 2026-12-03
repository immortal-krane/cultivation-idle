// What each realm brings beside its numbers: the powers that open on pages already open. From
// Nascent Soul to Dao Ancestor almost no new page opens, and players took those realms for empty
// (the December 2026 audit, docs/REALM_PACING.md). Each entry names gates that exist in the engine
// (SECT_JOIN_REALM, DOMAIN_REALM, CAVE_HEAVEN_REALM and the rest); keep it in step with them.
export const REALM_BRINGS: Record<number, string> = {
  1: 'joining a sect, seclusion',
  2: 'reincarnation by choice, raids, the open tournament, road bosses',
  3: 'core grade, the Dao trial, stances',
  4: 'founding a clan, a second martial path, taking a disciple, might',
  5: 'a domain, soul projection, bloodlines, concept Daos, curses',
  6: 'sect duties, rifts',
  7: 'an avatar',
  8: 'ascension, lectures',
  9: 'a cave heaven, the great Daos, the indestructible body',
  10: 'threads of fate',
  11: 'an inner world, laws',
  12: 'the Dao body',
  13: 'territory',
  14: 'a retinue',
  15: 'edicts',
  16: 'arts of your own realm',
  17: 'your universe, a created art',
  18: 'the throne', 19: 'pressing lesser realms', 20: 'supreme arts', 21: 'defying heaven', 22: 'fate severed', 23: 'agelessness', 24: 'the primordial',
  25: 'making realms', 26: 'chaos beasts', 27: 'tribute from your peoples', 28: 'the chaos storm', 29: 'the well', 30: 'principles', 31: 'a second universe',
  32: 'unmaking and remaking epochs', 33: 'crossing into friends’ universes', 34: 'echoes', 35: 'a name written into the Dao', 36: 'the void walk', 37: 'pacts',
  38: 'unbinding', 39: 'creation', 40: 'unwriting', 41: 'eternity',
};

/** The line said on reaching a realm, or null where it brings only pages. */
export function realmBrings(realm: number): string | null {
  return REALM_BRINGS[realm] ?? null;
}
