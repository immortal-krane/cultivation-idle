import type { BlowNature, MonsterDef } from './types';

// Karmic and Death (roadmap stage 65, docs/STAGE-65-ICE-KARMA-DEATH-PLAN.md).
//
// Not damage types of their own: a fourth defence would touch every foe, piece of gear and table. A
// blow's nature rides on its physical, qi or soul type and that type's armour, then meets a resistance
// every foe has, read from what it is (by its name, as soul weakness is, data/soul.ts).

export const NATURES: Record<BlowNature, { name: string; icon: string; line: string }> = {
  karmic: { name: 'Karmic', icon: '☸️', line: 'Judged by karma: the demonic take most, the heavenly least.' },
  death: { name: 'Death', icon: '💀', line: 'It takes life: the living take most, the dead almost nothing.' },
};

/** What a blow of a nature is worth before the foe resists it. */
export const NATURE_EDGE = 1.25;

/** Each lit turn of a ring of karma turns this share of every blow to its nature (merit karmic, sin death). */
export const RING_NATURE_PER_TURN = 0.02;

/**
 * What a foe is, for these two (stage 65, 2026-12-04). Its **body** says how much life a death blow
 * finds in it; its **heart** how karma judges it.
 *
 * - Body: `living` 0 (a death blow lands whole), `lifeless` 0.5 (golems, puppets, a living sword, a
 *   mirror), `dead` 0.75 (corpses, ghosts, shades). A boss turns at least a quarter whatever it is.
 * - Heart: `person` 0 (karma judges people in full), `beast` 0.25, `heavenly` 0.6, `demonic` −0.4.
 */
export type FoeBody = 'living' | 'lifeless' | 'dead';
export type FoeHeart = 'person' | 'beast' | 'heavenly' | 'demonic';
export interface FoeKind {
  body?: FoeBody;
  heart?: FoeHeart;
}

const BODY_RESIST: Record<FoeBody, number> = { living: 0, lifeless: 0.5, dead: 0.75 };
const HEART_RESIST: Record<FoeHeart, number> = { person: 0, beast: 0.25, heavenly: 0.6, demonic: -0.4 };

/**
 * Foes whose kind is written down, by id, so a renamed foe keeps how it fights. The bosses first, and
 * every foe whose name would be read wrong: a wolf king is no person, a sword patriarch is no sword,
 * a serpent's scales are not a set of weighing scales, a counterfeit immortal is a con man.
 * What is written here wins; a part left out is read from the name (below).
 */
export const FOE_KINDS: Record<string, FoeKind> = {
  // Beasts a title would make people of.
  moonshadowWolfKing: { body: 'living', heart: 'beast' },
  blackwaterCrocKing: { body: 'living', heart: 'beast' },
  salamanderKing: { body: 'living', heart: 'beast' },
  theEmperorSFavourite: { body: 'living', heart: 'beast' },
  skyHoundOfTheKing: { body: 'living', heart: 'beast' },
  yetiElder: { body: 'living', heart: 'beast' },
  walkingElder: { body: 'living', heart: 'beast' },
  primevalEggGuard: { body: 'living', heart: 'beast' },
  greenSerpent: { body: 'living', heart: 'beast' },
  goldenCarpKing: { body: 'living', heart: 'beast' },
  whiteStag: { body: 'living', heart: 'beast' },
  // People a name does not say are people.
  brokenSwordPatriarch: { body: 'living', heart: 'person' },
  theLastAbbot: { body: 'living', heart: 'person' },
  wardenOfTheShore: { body: 'living', heart: 'person' },
  thePrefect: { body: 'living', heart: 'person' },
  theUndefeated: { body: 'living', heart: 'person' },
  stairGatekeeper: { body: 'living', heart: 'person' },
  tollKing: { body: 'living', heart: 'person' },
  counterfeitImmortal: { body: 'living', heart: 'person' },
  jadeGuardCaptain: { body: 'living', heart: 'person' },
  marshalOfTheJadeCourt: { body: 'living', heart: 'heavenly' },
  // The dead.
  ghostKing: { body: 'dead', heart: 'person' },
  godCorpse: { body: 'dead', heart: 'heavenly' },
  godbloodWraith: { body: 'dead', heart: 'heavenly' },
  sandQueen: { body: 'dead', heart: 'person' },
  lanternKeeper: { body: 'dead', heart: 'person' },
  vaultBoneAbbot: { body: 'dead', heart: 'person' },
  theThroneOfBones: { body: 'dead' },
  terror_soulValley: { body: 'dead', heart: 'person' },
  terror_ghostlightFens: { body: 'dead', heart: 'person' },
  terror_fallenBattlefield: { body: 'dead', heart: 'person' },
  // Things made, not born: a living sword, an empty robe that still fights, a mirror, a cauldron.
  terror_kunlun: { body: 'lifeless', heart: 'person' },
  forgottenSwordSpirit: { body: 'lifeless', heart: 'beast' },
  consortSBlade: { body: 'lifeless', heart: 'beast' },
  vaultRelicKeeper: { body: 'lifeless' },
  mirrorOfTheFirst: { body: 'lifeless' },
  abyssalMirror: { body: 'lifeless' },
  theNinthCauldron: { body: 'lifeless' },
  scaleOfMerit: { body: 'lifeless', heart: 'heavenly' },
  heavenTornColossus: { body: 'lifeless', heart: 'heavenly' },
};

// The fallback, for a foe not written down (and a rival or a stranger made for one fight): read
// from its name, as soul weakness is (data/soul.ts). A person's word beats a thing's, so a Sword
// Cultivator is a living person and a Sword Puppet a made thing; the dead beat both.
const DEAD = /\b(corpses?|skeletons?|skeletal|bones?|revenants?|zombies?|jiangshi|lich|liches|wraiths?|ghosts?|ghostly|spectres?|specters?|spectral|phantoms?|shades?|ghouls?|banshees?|undead|haunt\w*|memory of a death|drowned)\b/i;
const LIFELESS = /\b(golems?|puppets?|constructs?|automat\w*|statues?|colossus|terracotta|sentinels?|shuttles?|mirrors?|swords?|blades?|cauldrons?)\b/i;
const DEMONIC = /\b(demons?|demonic|devils?|fiends?|fiendish|blood|bloody|evil|cultists?|bandits?|robbers?|assassins?|asuras?|rakshasas?|sin|sins|sinful|heretic\w*|devour\w*|ghouls?)\b/i;
const HEAVENLY = /\b(heaven|heavens|heavenly|celestial|divine|immortal|qilin|phoenix|cranes?|buddha|saints?|holy|sacred|sages?|merit|seraph\w*|luminous|radiant)\b/i;
const PEOPLE = /\b(cultivators?|elders?|disciples?|sect|masters?|patriarchs?|matriarchs?|monks?|swordsm[ae]n|generals?|lords?|kings?|emperors?|empress|warlords?|hermits?|envoys?|guards?|champions?|rivals?|abbots?|magistrates?|captains?|queens?|princes?|princess)\b/i;

type Foe = Pick<MonsterDef, 'name'> & { id?: string; boss?: boolean };

/** What a foe is: written down by id first, then read from its name, part by part. */
export function foeKind(m: Foe): Required<FoeKind> {
  const set = (m.id && FOE_KINDS[m.id]) || {};
  const body: FoeBody = set.body ?? (DEAD.test(m.name) ? 'dead' : PEOPLE.test(m.name) ? 'living' : LIFELESS.test(m.name) ? 'lifeless' : 'living');
  const heart: FoeHeart = set.heart ?? (DEMONIC.test(m.name) ? 'demonic' : HEAVENLY.test(m.name) ? 'heavenly' : PEOPLE.test(m.name) ? 'person' : 'beast');
  return { body, heart };
}

/** Share of a death blow this foe turns aside: the dead and the lifeless have none to take. A boss at least a quarter. */
export function deathResist(m: Foe): number {
  const kind = BODY_RESIST[foeKind(m).body];
  return m.boss ? Math.max(0.25, kind) : kind;
}

/** Share of a karmic blow this foe turns aside: the demonic less than nothing, the heavenly most, a beast a little. */
export function karmicResist(m: Foe): number {
  return HEART_RESIST[foeKind(m).heart];
}

export function natureResist(nature: BlowNature, m: Foe): number {
  return nature === 'death' ? deathResist(m) : karmicResist(m);
}

/** What a blow of this nature is worth against this foe, against an ordinary blow's 1. */
export function natureMult(_nature: BlowNature, resist: number): number {
  return NATURE_EDGE * (1 - resist);
}

/**
 * Arts of a nature, by their names: a Judgement is karma's verdict, and what withers or rots takes
 * life. Set once over every art (data/combat.ts). An art may be given one by hand as well.
 */
const KARMIC_ART = /\b(judgement|judgment|verdict)\b/i;
const DEATH_ART = /\b(withering|wither|corpse|death|deathly|reaping|reaper)\b/i;
export function natureOfArt(name: string): BlowNature | undefined {
  if (KARMIC_ART.test(name)) return 'karmic';
  if (DEATH_ART.test(name)) return 'death';
  return undefined;
}

/** Arts whose name is cold, and which carried no element: they carry ice. */
const COLD_ART = /\b(frost|frosted|ice|icy|glacial|glacier|hoarfrost|winter|frozen|freezing|rime|blizzard)\b|frost-/i;
export function coldArt(name: string): boolean {
  return COLD_ART.test(name);
}
