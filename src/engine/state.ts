import type { BonesWay, CarryPerk, DiscipleTask, IncenseAnswer, KindDeedId } from '../data/carry';
import type { RiddleState } from './systems/daoRiddle';
import { newKept, type KeptState } from './systems/kept';
import { newKnown, type KnownState } from './systems/known';
import type { RequestKind, RumourKind } from '../data/wilds';
import type { CurseId } from '../data/curses';
import type { FestivalId } from '../data/festivals';
import type { Tide } from '../data/heavensWill';
import type { RaceId } from '../data/races';
import type { CaravanSize, ChildDuty } from '../data/clan';
import type { Furnishing, RoomKey } from '../data/abodeRooms';
import type { FireMode } from '../data/crafting';
import type { OriginId } from '../data/story';
import type { PaceId } from '../data/cycles';
import type { DailyStat } from '../data/daily';
import { ALL_DAO_ORDER, type DaoId } from '../data/daos';
import type { WorldStage } from '../data/worldGrowth';
import type { FloorType } from '../data/secretRealms';
import type { SeclusionFocus, MomentKind } from '../data/seclusion';
import { MAX_COMPANIONS, MAX_INCUBATORS } from '../data/beasts';
import { FORMATION_SLOTS_MAX } from '../data/formations';
import { WORKER_ROOM } from '../data/puppets';
import type { Gender } from '../data/pronouns';
import type { StanceId, TrialGifts } from '../data/bodyRoad';
import type { Duty } from '../data/ownSect';
import { HOME_REGION } from '../data/map';
import { RIVALS } from '../data/rivals';
import type { Alignment } from '../data/sects';
import { treasureSlots } from '../data/treasures';
import type { BaseElement, CombatElement, Element, EquipSlot, Modifier, ModifierKey, PathId, RootGrade, SkillId } from '../data/types';
import type { RngState } from './rng';

export const SAVE_VERSION = 172;
/** What holds glyphs (systems/enchanting.ts): the gear slots, and the gathering tools. */
export type GlyphHolder = EquipSlot | 'axe' | 'pickaxe' | 'sickle' | 'leash' | 'board' | 'hoe' | 'stylus' | 'rod';

/** How long a cultivator's own story may run: a page, not a novel. */
export const BIO_MAX = 1000;

/**
 * Slots at the highest realm, plus headroom for the ones spiritual sense grants, so the array is
 * allocated once and topped up on load. A slot the array cannot hold is a slot silently wasted.
 */
export const MAX_TREASURE_SLOTS = treasureSlots(17) + 3;

export interface CompanionsState {
  /** Wandering candidates met through opportunities (rivals are always known). */
  met: string[];
  affinity: Record<string, number>;
  /** Local date of the last gift / time together, per candidate. */
  giftDate: Record<string, string>;
  timeDate: Record<string, string>;
  partner: string | null;
  bond: number;
  vowAt: number | null;
  dualCultivation: boolean;
  /** Candidates whose bond you broke; they never accept another vow. */
  exes: string[];
  /** The in-game day (with its fraction) of your last trade with each friend (systems/friendship.ts). */
  tradeDay: Record<string, number>;
  /** Close friends you chose to count first (MAX_FRIEND_BONUSES); the closest fill any place left (Aprix). */
  bonusPick: string[];
  /** What your Dao companion or a close friend has asked of you, if anything (systems/companionAsks.ts). */
  ask: CompanionAsk | null;
  /** The last in-game day the asking was rolled. */
  askDay: number;
  /** You and your Dao companion on the road together, and the day you last came home (-1: never). */
  outing: { regionId: string; untilDay: number } | null;
  outingDoneDay: number;
  /**
   * Realms (as fractions) a companion has gained beyond their own clock, from breakthroughs you saw
   * them through (data/opportunities.ts, partnerBreakthrough). Their realm was only ever their clock,
   * so "emerges stronger" left a partner at the same peak stage (Aaru, 2026-11-11).
   */
  lift: Record<string, number>;
  /** Seconds of their own cultivation a partner has gained from sitting with you (systems/companions.ts, TOGETHER_PACE). */
  together?: Record<string, number>;
  /** People you keep your distance from: deeds done to others warm them no further than Close (systems/natures.ts). Missing is none. */
  distant?: string[];
  /** The in-game day a Jealous Heart last came to an end (systems/opportunities.ts); missing is never. */
  jealousDay?: number;
}

/** A request from your Dao companion or a close friend (data/companionAsks.ts). */
export interface CompanionAsk {
  id: string;
  kind: 'gift' | 'foe' | 'meet';
  itemId: string | null;
  qty: number;
  monsterId: string | null;
  /** Kills of the monster when asked, so only the ones after count. */
  since: number;
  regionId: string | null;
  untilDay: number;
  text: string;
  /** Asked of your mask, not your own face (systems/maskFace.ts). Answered only in the face it was asked of. */
  mask?: boolean;
}

export interface PastLife {
  life: number;
  name: string;
  realm: number;
  stage: number;
  cause: 'oldAge' | 'voluntary';
  imprints: number;
  ageYears: number;
  endedAt: number;
  breakdown: { label: string; value: number }[];
  /** That life's story as it stood when it ended (roadmap stage 45). Absent for lives before it was kept. */
  story?: LifeStory;
  /** What that life is remembered by (roadmap stage 46). Absent for lives before it was kept. */
  marks?: LifeRecord;
}

/** A life's marks as they are kept while it is lived (roadmap stage 46, systems/lifeMarks.ts). */
export interface LifeMarks {
  /** The first master you bowed to this life. */
  firstMaster: string | null;
  /** The strongest foe you brought down this life. */
  greatestFoe: string | null;
  /** The closest you came to the end and walked away from: a fight won, a storm stood or a talisman's flare. */
  narrowest: { kind: 'fight' | 'storm' | 'talisman'; what: string; hpPct: number; age: number } | null;
}

/** A weapon's deeds while it was in your hand this life, and the name they earned it. */
export interface WeaponDeeds {
  kills: number;
  bosses: number;
  storms: number;
  /** The strongest boss it brought down. */
  felled: string | null;
  /** Its name, once its deeds earn one; a player may rename it. */
  name: string | null;
  /** The age you were when it earned its name. */
  namedAge: number;
}

/**
 * Something a past life left in the world, waiting to be met in a later one (roadmap stage 46,
 * release 2, systems/lifeEchoes.ts): a named weapon, a disciple's family line, an art still taught.
 */
export interface LifeEcho {
  uid: number;
  kind: 'heirloom' | 'line' | 'art';
  life: number;
  lifeName: string;
  /** Met in a later life, and so done. */
  met: boolean;
  weapon?: { itemId: string; deeds: WeaponDeeds };
  disciple?: { name: string; grade: RootGrade; gender: 'male' | 'female' };
  art?: { techniqueId: string; uses: number };
}

/** A life's record, kept when it ends. */
export interface LifeRecord extends LifeMarks {
  /** The rival you crossed most often, and how it stood. */
  rival: { id: string; wins: number; losses: number } | null;
  /** The weapon that life is remembered with: the one with the most deeds, named or not. */
  weapon: { itemId: string; name: string | null; deeds: number; felled: string | null } | null;
  /** The masterpieces made in that life (roadmap stage 58): the item each became. Absent on lives kept before. */
  masterpieces?: string[];
}

/** A life's story kept at its end: where it began, the world it was born into, and what was chosen. */
export interface LifeStory {
  origin: OriginId | null;
  world: 'open' | 'throne' | null;
  /** Beat id to the choice made there, as StoryState.choices. */
  choices: Record<string, string>;
  /** Scenes read in that life, and scenes passed by unshown. */
  told: number;
  passed: number;
  /** The scenes told, the ones passed by, how each was told, and the routes' ways taken (save 165; absent before). */
  seen?: string[];
  passedIds?: string[];
  at?: Record<string, StoryAt>;
  earned?: Record<string, import('../data/routes').RouteId>;
  played?: Record<string, 'good' | 'poor'>;
}

/** A bloodline a cultivator founded (roadmap stage 54, data/bodyRoad.ts FOUNDED_ID). */
export interface FoundedBloodline {
  name: string;
  /** The stance it was founded in, which shapes its trait in a trial. */
  stance: StanceId;
  /** A share of the body it was founded in, which it gives every carrier. */
  modifiers: Modifier[];
  /** The body it was founded in, for the page. */
  body: string;
  /** Bloodlines blended into it since (data/bodyRoad.ts, BLEND_MAX), each giving a share of its trait. */
  blended: string[];
}

export interface LifetimeRecord {
  turned: number;
  furthest: number;
  bestClimb: number;
}

/** An unpaid kindness (data/carry.ts): the deed, who owes it, and where it was done. */
export interface KindDeed {
  key: string;
  deed: KindDeedId;
  who: string;
  place: string;
}

/** A disciple given a task to keep across the wheel (data/carry.ts), as they were when you left them. */
export interface CarriedDisciple {
  name: string;
  gender: 'male' | 'female';
  grade: RootGrade;
  /** A sentence's worth of who they were: their story's title, or their trait. */
  nature: string;
  closeness: number;
  task: DiscipleTask;
  /** Your own disciple waits at your abode; one of your sect, at its gate. */
  origin: 'abode' | 'sect';
  sectName?: string;
  /** time.worldSec when the task was given; world time runs on across the wheel. */
  startedSec: number;
  /** The Dao you had worked hardest at when you died, and how far into its level you were. */
  dao?: DaoId;
  daoPercent?: number;
}

/**
 * The mechanics the ranked Imprint nodes open at their first rank (the rework's second pass,
 * engine/systems/imprints.ts), for the life being lived. Every field is optional and checked on load.
 */
export interface ImprintLife {
  /** Overflowing Dantian: Qi banked past a full stage, for the next breakthrough, and the most it holds now. */
  bank?: number;
  bankCap?: number;
  /** Heart of the Furnace: the next failed breakthrough roll burns the bank for a second. */
  furnaceArmed?: boolean;
  /** Ashes of the Storm: realms whose failed storm has given back talismans. */
  ashes?: number[];
  /** Still Waters: realms whose first seclusion has calmed the turbulence. */
  still?: number[];
  /** Clear as Jade: the twice-rolled refining trial of this life is spent. */
  jade?: boolean;
  /** A Question Worth Asking: the Dao asked of, from which realm, and the insights doubled in `realm`. */
  /** `dao` is 'own' once every Dao is mastered and the doubling goes to your own Dao (the Legacy rework). */
  question?: { dao: DaoId | 'own'; from: number; realm: number; used: number; was?: DaoId };
  /** Qi and Truth: the Dao chosen after this realm's first breakthrough, and its charges left. */
  truth?: { dao: DaoId | 'own'; realm: number; left: number };
  /** Mirror Answers: a changed answer's doubled hour, waiting for you to meditate. */
  mirrorHour?: boolean;
  /** Know Your Demon: demons lost to, each with whether an answer is prepared for its rematch. */
  demons?: Record<string, boolean>;
  /** A Gate Worn Thin: failures on each gate since its last free try, and free tries waiting. */
  gates?: Record<string, { fails: number; free: number }>;
  /** Lightning Rod: the next storm's first talisman is set to turn more. */
  rod?: boolean;
  /** Iron Before Flesh: ordinary fights left with the shield of the last major breakthrough. */
  iron?: number;
  /** Tempering Mold: paid failures at each trial since its last free retry, and free retries waiting. */
  mold?: Record<string, { fails: number; free: number }>;
  /** Apprentice's Notebook: the profession chosen and the recipes stamped. */
  notebook?: { skill: string; recipes: string[] };
  /** Gather to Order: the ingredient, how many are wanted, and the gatherings counted. */
  order?: { itemId: string; want: number; count: number };
  /** A Maker's Mark: crafts of each recipe in a row below the quality wanted. */
  marks?: Record<string, number>;
  /** A Day at the Kiln: the recipe and its completions in a row. */
  kiln?: { recipe: string; run: number };
  /** The Master's Margin: batches of the noted recipe that have given back. */
  margin?: number;
  /** Fork in the Road: realms whose first encounter was chosen from two. */
  forks?: number[];
  /** An Appointment with Fate: realms whose appointment is spent, and the family it waits on. */
  fate?: { realms: number[]; family?: string };
  /** Seasoned Meridians: the pill family chosen, and the realms its first dose was free. */
  meridians?: { family: string; realms: number[] };
  /** Remembered Scriptures: the manual to take up as soon as you can. */
  manual?: string;
  /** Enlightened Soul: the two Daos bound for this life. */
  bound?: [DaoId, DaoId];
  /** Grandmaster's Legacy: the signature recipe, and the realms its masterwork was made in. */
  signature?: { recipe: string; realms: number[] };
  /** Heart of the Furnace: realms whose second roll is spent. */
  furnace?: number[];
  /** Mind over Flesh: whether the barrier rises by itself. */
  mindAuto?: boolean;
  /** Forged Body: the robe bound, its paid tempering sessions in it, and the strength it has taken. */
  forged?: { item: string; sessions: number; gains: number };
  /** Lucky Hands: recipes already made once this life. */
  lucky?: string[];
  /** Gentle Fate: a rescue earned and not yet used. */
  rescue?: boolean;
  /** Patient Fields: fields to sow again with your own seed after the harvest. */
  replant?: boolean;
  /** Incense Across Lifetimes: realms whose rest stop has been used. */
  rest?: number[];
  /** Name on the Gate: the privilege chosen. */
  privilege?: 'hall' | 'commission';
  /** The Road Not Taken: the encounter called back this life. */
  recalled?: boolean;
  /** One More Bid: a second seller's lot held until the next visit. */
  reserve?: { kind: 'item' | 'treasure'; lot: string; qty: number; price: number };
  /** Fork in the Road: the two encounters offered, waiting for your choice. */
  forkOffer?: { realm: number; offers: string[] };
  /** Ancestral Physique: the body asleep in the blood by choice, sure to wake at the first breakthrough. */
  ancestral?: string;
  /** Hidden Inheritance: credit toward cave rooms and the grounds, kept apart from stones. */
  credit?: number;
  /** Ageless: the age the final retreat was offered at, and whether it has been answered. */
  retreatAt?: number;
  retreatTaken?: boolean;
  /** Patient Fields: fields sown again from your seed, each once until tended by hand. */
  replanted?: number[];
  /** Borrowed Dawn: how the first hour away is spent, and the breakthrough chance it set aside. */
  dawn?: 'progress' | 'stability';
  dawnPrep?: number;
  /** The Spare Pill: armed for the next breakthrough, and the realms a pill was kept in. */
  spareArmed?: boolean;
  spare?: number[];
  /** A Third Answer: realms whose riddle was drawn again. */
  thirdAnswer?: number[];
  /** Dao in the Workshop: the Dao bound to a craft for this life, and the crafts that taught it this realm. */
  workshop?: { dao: DaoId; skill: string; realm: number; count: number };
  /** The Body Remembers Its Shape: the finished body rebuilt, and the bonus it wakes a grade early. */
  shape?: { body: string; key: string };
  /** A Rival Worth Keeping: the partner marked, and the realms sparred in. */
  sparring?: { rival: string; realms: number[] };
  /** Salvage the Prototype: realms a piece was salvaged in. */
  salvaged?: number[];
  /** Master and Apprentice: the recipe, units left, and seconds into the next. */
  apprentice?: { recipe: string; left: number; progress: number };
  /** Returning Customer: the merchant chosen, and the listing held for you until their next visit. */
  customer?: { merchant: string; hold?: { itemId: string; qty: number; price: number; visit: number } };
  /** Guardian at the Gate: realms the bonded beast turned a raid in. */
  guarded?: number[];
  /** A Familiar Opponent: the bosses whose habit has been forgotten once this life. */
  familiarUsed?: string[];
  /** The Body Remembers Its Shape: failed trials forgiven this life, by body. */
  forgiven?: Record<string, number>;
  /** Ashes of the Storm: a lost storm's softer retry waits for the next storm into this realm. */
  ashesFor?: number;
  /** A Third Answer: the local day the riddle last answered itself. */
  riddleDay?: string;
}

/** Chosen in this life for the next by the rework's mechanics (engine/systems/imprints.ts). */
export interface ImprintPicks {
  /** Remembered Scriptures: the manual the next life takes up as soon as it can. */
  manual?: string;
  /** Soul-Bound Abode: the name of the saved furniture layout the next life opens on. */
  layout?: string;
  /** The Heirloom Chest: the weapon or tool sealed for the next life. */
  heirloom?: string;
}

/** What the life before delivered for the rework's mechanics. */
export interface ImprintActive {
  /** Remembered Arts: each path's belt of the life before, put back as its arts become usable. */
  belts?: Partial<Record<PathId, (string | null)[]>>;
  /** Off Hand: the second path's belt of the life before. */
  offBelt?: { path: PathId; belt: (string | null)[] };
  /** The Heirloom Chest: the item sealed, given at its equip gate. */
  heirloom?: { item: string; given?: boolean };
  /** Remembered Scriptures and Soul-Bound Abode: the manual and the layout taken up at birth. */
  manual?: string;
  layout?: string;
  /** Smith's Own Bones: the body kept and the grade it was earned to. */
  keptBody?: { id: string; stage: number };
  /** The Empty Chair: the Heavenly Treasure kept, given back subdued once your realm could subdue it. */
  keptTreasure?: { defId: string; devourPoints: number; devoured: number; given?: boolean };
  /** The Heirloom Chest: the robe and the treasure-slot gear worn at the wheel, each given at its equip gate. */
  chest?: { robe?: string; treasure?: string; robeGiven?: boolean; treasureGiven?: boolean };
  /** Name on the Gate: the sect you led, offered back at Nascent Soul. */
  sectLine?: InheritedSect;
}

/** Your own sect as it stood at the wheel, for Name on the Gate. */
export interface InheritedSect {
  name: string;
  alignment: Alignment;
  specialty: string;
  halls: Record<string, number>;
  grounds: number;
  conquered: number;
  outer: number[];
  submitted: string[];
  reputation: number;
  /** How the other sects stood toward it: regard and any pact (Name on the Gate). Optional: older records have none. */
  relations?: Record<string, { regard: number; pact: 'ally' | 'war' | null }>;
  taken?: boolean;
}

/** Across every life: what the rework's mechanics remember (legacy.marks). */
export interface ImprintMarks {
  /** The finest Foundation and Golden Core any life held, as grade ids. */
  foundation?: string;
  core?: string;
  /** Scars into Scripture: wounds healed by time, never again as long. */
  healed?: string[];
  /** Walk Beside My Shadow: the highest level each path reached in any life. */
  paths?: Record<string, number>;
  /** Ancestral Physique: physiques awakened in any life. */
  physiques?: string[];
  /** Ageless: the final retreat has been taken (once, ever, a life). */
  retreatLife?: number;
  /** The Body Remembers Its Shape: bodies finished to the top in any life. */
  finished?: string[];
  /** The passive rework (docs/LEGACY-PASSIVE-REWORK.md): standing choices, kept through every rebirth. */
  prefs?: LegacyPrefs;
  /** Roads Taken: encounters resolved in any life, by opportunity id. */
  faced?: string[];
  /** Incense Across Lifetimes: landmarks and secrets found in any life, and World regions visited. */
  landmarks?: string[];
  secrets?: string[];
  regions?: string[];
  /** A Familiar Opponent: every boss a finished life defeated. */
  beaten?: string[];
  /** Grandmaster's Legacy: the most comprehension (seconds) each recipe reached in any life, by skill. */
  comprehension?: Record<string, Record<string, number>>;
  /** A Disciple Remembers: your disciples of every life, and the lives each served beside you. */
  roster?: RememberedDisciple[];
  /** Keeper of Legacies: each Supreme Inheritance Art held in a life that ended with the perk, at the furthest stage and mastery any such life took it. */
  keptArts?: Record<string, { stage: number; mastery: number }>;
}

/** One standing choice per perk that has one; each has a default when unset (systems/legacyPrefs.ts). */
export interface LegacyPrefs {
  /** Gatherer's Eye: the order, the ingredient and how many, set again at each life's start. */
  order?: { itemId: string; want: number };
  /** One Breath, Two Truths: the two mastered Daos whose stats each life begins with. */
  breath?: [DaoId, DaoId];
  /** Enlightened Soul: the Dao ability held from birth, outside the slots. */
  enlightened?: DaoId;
  /** A Third Answer: the day's riddle solves itself, and for which Dao. */
  riddleAuto?: boolean;
  riddleDao?: DaoId;
  /** Dao in the Workshop: the craft and the elemental Dao bound to it. */
  workshop?: { skill: string; dao: DaoId };
  /** Dao Memory and Qi and Truth: the Daos their doubled insights go to, first to last. */
  daoPriority?: DaoId[];
  /** Borrowed Dawn: how the first hour away each day is spent. */
  dawn?: 'progress' | 'stability';
  /** Heart of the Furnace: keep the Overflowing Dantian bank rather than burn it on a failure. */
  keepBank?: boolean;
  /** Craftsman's Soul: the profession whose notebook each life keeps (unset: the first crafted). */
  notebook?: string;
  /** Seasoned Meridians: the familiar pill family (unset: the first pill taken). */
  familiarPill?: string;
  /** Smith's Own Bones: the finished body kept (unset: the last brought to Grade 6). */
  bones?: string;
  /** The Seed Vault: the crop kept (unset: the last harvested). */
  seed?: string;
  /** Master and Apprentice: what the apprentice works at. */
  apprentice?: string;
  /** A Rival Worth Keeping: the sparring partner (unset: the warmest rival). */
  spar?: string;
  /** The Empty Chair: the Heavenly Treasure kept, by its uid this life (unset: the one attuned first). */
  chair?: number;
}

/** A disciple remembered across lives (A Disciple Remembers, Name on the Gate). */
export interface RememberedDisciple {
  uid: number;
  origin: 'abode' | 'sect';
  name: string;
  gender: Gender;
  grade: RootGrade;
  /** The sect disciple's trait, or the abode disciple's background. */
  trait?: string;
  background?: string;
  /** The lives (legacy.lives at the time) this disciple served beside you. */
  lives: number[];
  /** Back with you in the life being lived. */
  returned?: boolean;
}

/** What a life carries forward (engine/systems/carry.ts). Absent until something is first recorded. */
export interface CarryState {
  /** Deeds of the life being lived, which the next one may answer to. */
  life: {
    /** Comprehension earned by your own work in each Dao, in points of 100 a level. */
    daoEarned?: Partial<Record<DaoId, number>>;
    /** Bosses defeated, the latest last. */
    bosses?: string[];
    /** Lost recipes you made a batch of, the latest last. */
    recipes?: string[];
    deeds?: KindDeed[];
    /** Villages and caravans met this life, helped or turned away, the latest last (Incense Across Lifetimes). */
    places?: { key: string; id: string; helped: boolean; place: string }[];
    /** Realms whose gate this life has fought One Breath, Two Truths at. */
    truths?: number[];
    /** Crops harvested this life (Last Good Seed). */
    harvested?: string[];
    /** Pairings that laid an egg this life, as `first+second` kinds, the latest last (Bloodline Ledger). */
    pairings?: string[];
    /** Ordinary encounters let pass this life, the latest last (The Road Not Taken). */
    declined?: string[];
    /** Paths taken up as a second path this life, the latest last (Off Hand). */
    seconds?: PathId[];
    /** Fight wounds suffered this life (Scars into Scripture reads them). */
    wounds?: string[];
    /** Mirror Answers: what you said back to each heart demon of this life's trials, and whether its next trial has read it. */
    mirror?: Record<string, { answer: 'own' | 'deny'; used?: boolean }>;
    /** First Mountain: seconds of this life's doubled cultivation already used. */
    mountainSec?: number;
    /** The Hunter's List: the drop marked, and the kills of its beast since it last fell. */
    hunt?: { monsterId: string; itemId: string; dry: number; pinned?: boolean };
    /** Child of Heaven: realms whose Heaven's Favour is spent, and the boss drop it is waiting on. */
    heaven?: { realms: number[]; mark?: { monsterId: string; itemId: string; realm: number } };
    /** The ranked nodes' mechanics (engine/systems/imprints.ts). */
    imp?: ImprintLife;
  };
  /** Chosen in this life for the next. Anything left unchosen takes the latest. */
  picks: {
    verse?: DaoId;
    familiar?: string;
    margin?: string;
    kindness?: string;
    disciple?: { uid: number; origin: 'abode' | 'sect'; task: DiscipleTask; startedSec: number };
    offHand?: PathId;
    road?: string;
    ledger?: string;
    /** Last Good Seed: a seed taken from the bag and set aside for the next life; given back if taken back. */
    seed?: string;
    /** The Empty Chair: the treasure lead the letter left in the abode is about. */
    chair?: string;
    twins?: [DaoId, DaoId];
    bones?: { body: string; way: BonesWay };
    almanac?: string;
    incense?: string;
    imp?: ImprintPicks;
  };
  /** What the life before delivered into this one, each with whether it has been used. */
  active: {
    /** Realms whose wall has already given back, this life. */
    wall?: { realms: number[]; refunded: number; last?: { realm: number; qi: number } };
    /** The Unfinished Verse: the bank, given back a third at a time over `left` genuine gains. */
    verse?: { dao: DaoId; points: number; used?: boolean; left?: number };
    familiar?: { monsterId: string; used?: boolean };
    margin?: { recipe: string; used?: boolean };
    kindness?: { deed: KindDeed; status: 'waiting' | 'offered' | 'used'; notBefore?: number; chosen?: string; discount?: boolean; favor?: boolean };
    disciple?: { who: CarriedDisciple; used?: boolean; outcome?: string };
    /** Incense Across Lifetimes: a village or caravan of the life before, to go back to once. */
    incense?: { id: string; helped: boolean; place: string; answer?: IncenseAnswer };
    /** Traveling Almanac: a material the life before wrote down, three of it once a source is open to you. */
    almanac?: { itemId: string; used?: boolean; count?: number; retargeted?: number };
    /** Smith's Own Bones: a body the life before finished, forged again faster or with failures forgiven. */
    bones?: { body: string; way: BonesWay; forgiven?: number };
    /** Twin Reflections: two Daos mastered in the life before; the first to wake brings the other with it. */
    twins?: { daos: [DaoId, DaoId]; used?: boolean; woke?: DaoId };
    /** The Empty Chair: a letter in the abode about a treasure lead the life before was following. */
    chair?: { defId: string; read?: boolean; outcome?: string; progress?: number; regionId?: string };
    /** Name on the Gate: the sect the life before died an Elder of, which opens to you another way once. */
    gate?: { sectId: string; used?: boolean };
    /** Last Good Seed: a seed of the life before, given once farming opens. */
    seed?: { itemId: string; given?: boolean };
    /** Bloodline Ledger: a pairing of the life before whose first egg in this one comes at once, and quickens. */
    ledger?: { key: string; used?: boolean };
    /** The Road Not Taken: an encounter let pass in the life before, to come once more. */
    road?: { id: string; used?: boolean };
    /** Off Hand: a second path of the life before, and the level it had reached. */
    offHand?: { path: PathId; level: number };
    /** Sealed Breath: a seclusion term held where it stopped, and the days it had served. */
    breath?: { held: Omit<SeclusionState, 'pendingReport'>; servedDays: number };
    /** The perks good once a life that this life has used (Ashes of the Storm and the like). */
    spent?: CarryPerk[];
    imp?: ImprintActive;
  };
}

export interface LegacyState {
  /**
   * A Ranked Ascent season cultivator (engine/rankedAscent.ts), in every life it lives: each is born
   * with the season's one fate, and the season's rules for the wheel apply (data/rankedStart.ts).
   */
  seasonal: boolean;
  /** What a life carries forward (engine/systems/carry.ts). */
  carry?: CarryState;
  /** What the Imprint nodes' mechanics remember across every life (engine/systems/imprints.ts). */
  marks?: ImprintMarks;
  /** Rings of Karma (systems/karmaRings.ts): karma moved each way, in every life. Never shrinks. */
  karmaRings: { merit: number; sin: number };
  /**
   * The places of the Heavenly Treasure Ranking this cultivator has held, in any life, by treasure id
   * (data/treasures.ts, HEAVENLY_COLLECTION): found, bought or led to, or climbed into by devouring or
   * tempering. Never shrinks; eating, losing or leaving one behind at rebirth does not take it back.
   */
  heavenlyTreasures: string[];
  /**
   * The same for the Immortal Ranking (data/treasures.ts, IMMORTAL_COLLECTION), for Treasures Under
   * Immortal. Optional: a save from before it starts empty. Never shrinks.
   */
  immortalTreasures?: string[];
  /** The elixirs you have invented (roadmap stage 58, systems/refined.ts), by their properties; kept for every life. */
  inventions?: string[];
  /** Hidden recipes found (roadmap stage 58, data/hiddenRecipes.ts), by action id; kept for every life. */
  hiddenFound?: string[];
  /** Named roots found by their deed (data/namedRoots.ts), kept for every life; woken one a life (rootLife). */
  rootsFound?: string[];
  /** Each base element held at Nascent Soul or later, with the first life it was held in (the Returning Origin Root). */
  originHeld?: Record<string, number>;
  /** Crafts kept in hand (systems/memory.ts): up to two begin the next life at half their best level. */
  handsKept?: SkillId[];
  /** The Beast That Waits (systems/beasts.ts): the beast chosen to return, by uid, in the life being lived. */
  keptBeast?: number | null;
  /** The beast on its way back: its kind and gift, an egg as soon as a beast pen can take it. */
  waitingBeast?: { species: string; gift?: string; nick?: string; cross?: string } | null;
  /** The spirit tree in the Herb Garden (roadmap stage 58, systems/garden.ts), grown across lives. */
  /**
   * The spirit tree (systems/garden.ts). Past the Tree of Ages (the progression rework): the crop its
   * roots grow and when they last gave, where its canopy's shade is turned, and the Worldroot's
   * specialty with the day it was last changed. All optional, kept across lives with the tree.
   */
  /**
   * Dao Laws (data/daoLaws.ts): surplus insight gathered once every open Dao is at Unity and your own
   * Dao is full, the Laws inscribed with it (kept for every life), the one worn, the deeds of each
   * waiting ready, and the roads your ships have sailed home from (`from>toRegion`), which the Law of
   * Space can fold. Absent on a save from before: read as empty.
   */
  daoLaw?: { surplus: number; learned: ('wood' | 'fire' | 'space')[]; worn: 'wood' | 'fire' | 'space' | null; charges: Partial<Record<'wood' | 'fire' | 'space', number>>; roads: string[] };
  spiritTree?: { growth: number; rootCrop?: string; rootAt?: number; canopy?: 'fields' | 'chamber'; worldroot?: 'yield' | 'propagation' | 'soul'; worldrootDay?: number };
  /** Lives completed. */
  lives: number;
  /** Unspent Dao Imprints. */
  imprints: number;
  totalImprints: number;
  perks: Record<string, number>;
  /** Achievement id → epoch ms unlocked. */
  achievements: Record<string, number>;
  pastLives: PastLife[];
  /** What past lives left in the world, to be met in later ones (roadmap stage 46, systems/lifeEchoes.ts). */
  echoes: LifeEcho[];
  echoUid: number;
  /** Set when the current life has ended; the rebirth screen shows until the next life begins. */
  ending: PastLife | null;
  /** Highest realm reached in any earlier life. */
  highestRealm: number;
  /**
   * Records of every life ended, counted as each one ends (systems/legacy.ts, recordLife): the wheel's
   * turnings, the furthest realm reached and the best climb in imprints. Kept apart from `pastLives`,
   * which holds only the last 50, so the oldest lives still count (review F31).
   */
  lifetime: LifetimeRecord;
  /** The Echo chosen for this life (data/legacy.ts, ECHOES), from the third life. */
  echo: string | null;
  /** The Vow sworn for this life (data/legacy.ts, VOWS), from the fifth life. */
  vow: string | null;
  /** The discipline held this life (data/disciplines.ts), from the second life; cleared when kept or set down. */
  discipline: string | null;
  /** Each discipline kept, and the life it was kept in. Its reward holds in every life after. */
  disciplinesKept: Record<string, number>;
  /** How the story was ended, in whatever life ended it: heaven left open, or its throne taken. */
  seal: 'open' | 'throne' | null;
  /**
   * Your universe (systems/universe.ts), kept through every life: the epochs forged, the shape
   * chosen for each, and the one underway (begun, and the hours of cultivation it has had).
   */
  universe: { epoch: number; shapes: string[]; begun: boolean; hours: number; works?: string[] };
  /** The second universe, from Origin Emperor (data/universe.ts, SECOND_EPOCHS), kept the same way. */
  universe2: { epoch: number; shapes: string[]; begun: boolean; hours: number; works?: string[] };
  /** The name written into the Dao by a Nameless One (systems/beyond.ts), beside which Dao, in which life. */
  nameInDao: { dao: DaoId; name: string; life: number } | null;
  /**
   * The furthest any life took each skill (its XP) and each Dao (its level, and how far into it). Muscle
   * Memory speeds a skill back up to here; a Dao wakes back up to here as its realm allows (systems/memory.ts).
   */
  remembered: {
    skills: Partial<Record<SkillId, number>>;
    daos: Partial<Record<DaoId, number>>;
    daoProgress?: Partial<Record<DaoId, { percent: number; banked: number }>>;
  };
  /** The Dao abilities in your slots (data/daoAbilities.ts), kept as a build from life to life. */
  daoBuild: { combat: (DaoId | null)[]; utility: (DaoId | null)[] };
  /**
   * The clan a past life founded, which the next life is born into (systems/clan.ts, CLAN_LINE_*):
   * its name, its seat, and the tier it had reached. Null until a life has founded one.
   */
  clanLine: { name: string; seat: string; tier: number } | null;
  /** The Dao trials passed (data/daoTrials.ts), kept through every life. */
  daoTrials: string[];
  /** Secret bodies earned by their deeds (data/secretBodies.ts, roadmap stage 54), chosen at any birth after. */
  secretBodies: string[];
  /** What earlier lives left for later ones (roadmap stage 57, Release 3, systems/finds.ts). */
  inheritance: Inheritance;
  /**
   * The ideas understood in each Dao (data/daoIdeas.ts, roadmap stage 54), by index, in the order
   * understood. Kept in every life; each life counts as many as its Dao levels and realm allow.
   */
  daoIdeas: Partial<Record<DaoId, number[]>>;
  /**
   * The worlds you have grown (roadmap stage 42, release 3; systems/worldGrowth.ts), by key: a great
   * Dao's id, or "s" and a small Dao's place. Kept through every life, like the worlds' light.
   */
  worlds: Record<string, WorldDev>;
  /** The sanctuaries whose Dao you draw on now, by world key (release 4), as many as your realm allows. */
  sanctuaries: string[];
  /**
   * Worlds pinned to the top of The Three Thousand, by key, newest last (Aaru). In the save, not the
   * device's settings, so a pin made on a phone is there on the tablet after a cloud sync.
   */
  pinnedWorlds: string[];
  /** Ships out between your worlds (release 4), by real time. */
  expeditions: Expedition[];
  /**
   * Routes (roadmap stage 64, systems/routes.ts): those found, kept for every life; those finished,
   * with the life they were first finished in (the rebirth benefit counts from the life after); and
   * the clue each unfound route is at, with the stat's value when that clue began. Optional (save 158).
   */
  routes?: { found: import('../data/routes').RouteId[]; done: Partial<Record<import('../data/routes').RouteId, number>>; clues: Partial<Record<import('../data/routes').RouteId, { step: number; from: number }>> };
  /**
   * The Body Road across lives (roadmap stage 49): the highest body realm any life reached, which a new
   * life retrains faster, and the realms whose rare material a life won, whose trials it meets readier.
   */
  bodyRoad: {
    highest: number;
    won: number[];
    /** Every inheritance found, and the ones practised (release 2). */
    inheritances: string[];
    practised: string[];
    /** Each stance's mastery experience. */
    mastery: Partial<Record<StanceId, number>>;
    /** The bloodline a past life awakened, regained free at Blood Refining (release 3). */
    bloodline: string | null;
    /** A trait carried from birth: a child of the clan you were born into had it. */
    bornTrait: string | null;
    /** The purest any life took each bloodline (roadmap stage 54): a new life starts at half of it. */
    purity: Record<string, number>;
    /** The bloodline a life founded of its own (stage 54), carried by its children and later lives. */
    founded: FoundedBloodline | null;
  };
  /**
   * The Soul Road's Eternal Memory (data/soul.ts): earned by filling the Eternal Soul's last Peak bar,
   * then one trial's answer carried into every life after, which passes that trial.
   */
  soulMemory?: { earned: boolean; toRank: number | null; choice: number | null };
  /** The art the Eternal Soul carries through rebirth. */
  soulKept?: string | null;
}

/** Soul cultivation (data/soul.ts, systems/soul.ts): rank 0 until the soul first wakes. */
export interface SoulState {
  rank: number;
  stage: number;
  force: number;
  /** The Soul Manual held. */
  method: string | null;
  /** 0 to 100: how steady the self is. A trial asks for 50; failing one empties it. */
  clarity: number;
  /** Deep Contemplation chosen (paid with Soul Essence) rather than Still. */
  deep: boolean;
  /** Soul Essence that sittings, seclusion and the Astral Dao never spend below. */
  reserve: number;
  /** Essence owed for Deep sittings, paid a whole one at a time. */
  owed: number;
  /** The memory placed in the Sea at Sea Opening (SOUL_ANCHORS), or null. */
  anchor: string | null;
  /** The answer given to each trial passed this life, by the rank it opened. */
  answers: Record<number, number>;
  /** What unsettled the soul at its last failed trial, for the page. */
  shaken: string | null;
  /** Soul-calming incense lit for the stage under way. */
  incense: boolean;
  /** The next realm's remnant, bound at its first trial, kept through failures. */
  remnant: boolean;
  /** The Dao imprinted on the avatar (Dao Soul), and the day the soul last walked out (Yang Spirit). */
  imprint: string | null;
  scoutDay: string | null;
  /** The soul art at the palace's centre (Soul Palace on), and the day the World Soul last reached out. */
  palaceArt: string | null;
  worldDay: string | null;
}

/** One expedition (systems/expeditions.ts): from a grown world to another lit one and home again. */
export interface Expedition {
  from: string;
  to: string;
  /** The far world's region, which decides what it brings back. */
  toRegion: string;
  /** How grown the home world was when it set out. */
  fromStage: number;
  depart: number;
  back: number;
}

/** One world as you have grown it (data/worldGrowth.ts). */
export interface WorldDev {
  stage: WorldStage;
  /** Tending toward the next step, in seconds at a pace of one. */
  progressSec: number;
  /** Whether the next step's offering has been made. */
  paid: boolean;
  /** Its region, which decides its offerings and, for a small world, which Dao its insight goes to. */
  region: string;
  /** The Fire world: each vent's pressure, 0 to 100. */
  vents?: number[];
  /** The Sword world: monuments restored. */
  restored?: number;
  /** The Time world: each land's tending this step, the land being tended, and the tending that has moved the currents. */
  lands?: number[];
  land?: number;
  currentSec?: number;
  /** Lightning: tending until the next bolt, and what is left of the window to catch one. */
  boltIn?: number;
  boltOpen?: number;
  /** Life: beds planted this step. */
  beds?: number;
  /** Death: spirits waiting, tending toward the next, and those bound for the next step and working on this one. */
  spirits?: number;
  spiritClock?: number;
  bound?: number;
  boundNow?: number;
  /** Stars: the omen in the sky, tending until the next, a clear sky's time left, and wandering stars' goods to come. */
  omen?: 'favour' | 'clear' | 'star' | null;
  omenIn?: number;
  omenCount?: number;
  clearSec?: number;
  extraGoods?: number;
  /** Dreams: dreamed tending, banked. */
  dreams?: number;
  /** Void: pieces drifted off, and tending toward the next. */
  drifted?: number;
  driftClock?: number;
  /** A disciple tending it for you (release 4), by their uid; they go with the life they were taken in. */
  steward?: number;
  /** The Water world: tides stored, the tide last stored from, and what is left of a released one. */
  tides?: number;
  tideCycle?: number;
  releaseSec?: number;
}

export interface CodexState {
  /** Base item id → quantity ever obtained. */
  items: Record<string, number>;
  techniques: Record<string, number>;
  beasts: Record<string, number>;
}

export interface AbodeState {
  location: string;
  rooms: Record<string, number>;
  /** What is left to change in the abode (roadmap stage 58, systems/ageing.ts), one per slot. */
  ageing?: ({ id: string; itemId: string; qty: number; startSec: number } | null)[];
  /** Times the grounds have been expanded: each lets every room go a level past where you live. */
  expansions: number;
  /** The personal disciple set to guard the abode (systems/abode.ts), by uid. */
  guard: number | null;
  /**
   * Who answers raiders inside when you have not gone home by the time they leave (systems/abode.ts,
   * Xie Yang): 'self', a combat puppet's item id (held here, out of the ring), or nobody.
   */
  answer?: string | null;
  /** Raiders on their way, or inside (systems/abode.ts). */
  raid: AbodeRaid | null;
  /** World seconds when the next raid is sighted; -1 until raids begin. */
  nextRaidAt: number;
  raidsRepelled: number;
  raidsLost: number;
  /** What happened to the last raid, for the page. */
  lastRaid: string | null;
  /**
   * Each room's furniture once you have changed it (systems/furniture.ts); a room not here stands
   * as it was built (data/abodeRooms.ts).
   */
  placed?: Partial<Record<RoomKey, Furnishing[]>>;
  /** Each room's arrangements kept under a name, to set it out that way again (systems/furniture.ts). */
  layouts?: Partial<Record<RoomKey, RoomLayout[]>>;
}

/** A room as you once arranged it: where each piece stood, the room's own and yours. */
export interface RoomLayout {
  name: string;
  pieces: Furnishing[];
}

/** A raid on your cave abode: sighted, then at the door, and if it gets through, inside. */
export interface AbodeRaid {
  kind: 'rogues' | 'beasts' | 'demonic';
  /** World seconds when it reaches the door. */
  dueAt: number;
  /** Once through the door: world seconds when the raiders leave with what they took. */
  leavesAt: number | null;
  /** The rank its leader stands at, a little either side of yours when it was sighted (in realms). */
  progress: number;
}

export interface BeastInstance {
  uid: number;
  species: string;
  xp: number;
  /** Spare beasts of its own kind bound into it (systems/beasts.ts, bindBeast), each a little more of everything. */
  bound: number;
  /** Blood purity, 1 to 100 (data/beasts.ts, PURITY_BONUS): more of everything it gives. Missing reads as 35. */
  purity?: number;
  /** A gift of its own (data/beasts.ts, BEAST_GIFTS), sometimes hatched with by a bred young. */
  gift?: string;
  /** A crossblood's other kind (roadmap stage 66, data/beasts.ts CROSS_SHARE): a share of its gifts too. */
  cross?: string;
  /** 0 its first form, 1 evolved (data/beasts.ts, EVOLUTIONS). Missing reads as 0. */
  form?: number;
  /** How it feels about you, 0 to 100 (data/beasts.ts, FEELINGS). Missing reads as 50, Content. */
  feeling?: number;
  /** World seconds when it was last fed; a beast at your side unfed for a week sours. */
  fedAt?: number;
  /** World seconds when it last lost a fight beside you. */
  lostAt?: number;
  /** Out hunting for materials (systems/beasts.ts, huntKills), or null at home. Missing reads as null. */
  hunt?: BeastHunt | null;
  /** The last few things it brought home, newest last, as "Name x2". Kept after it is called back. */
  brought?: string[];
  /** A name of your own for it (systems/beasts.ts, renameBeast). Missing: it goes by its kind's name. */
  nick?: string;
}

/** A beast out hunting: seconds toward the next kill, toward the next Chronicle line, and what it carries since. */
export interface BeastHunt {
  killSec: number;
  reportSec: number;
  bag: Record<string, number>;
}

/** What a bred egg carries into its incubator, and what hatches with it. */
export interface BeastBlood {
  purity: number;
  gift?: string;
  /** A cross's other kind, hatched into the young (BeastInstance.cross). */
  cross?: string;
  /** Laid by a pair in your pen: it hatches BRED_HATCH_MULT times faster. */
  bred?: boolean;
}

/** Two beasts of one kind breeding in the pen (roadmap stage 56). */
export interface BeastPair {
  a: number;
  b: number;
  /** Toward the next egg, in real seconds (data/beasts.ts, PAIR_EGG_SEC). */
  progressSec: number;
  /** An egg laid with no incubator free to take it: the pair waits until one is. */
  egg: BeastBlood | null;
  /** Eggs this pair has laid. */
  laid: number;
}

export interface BeastsState {
  owned: BeastInstance[];
  nextUid: number;
  incubators: ({ eggItem: string; progressSec: number; blood?: BeastBlood } | null)[];
  /** Beast uids per companion slot. */
  companions: (number | null)[];
  /** The breeding pair, if any. Neither can be at your side while it breeds. */
  pair: BeastPair | null;
  /** Beast layouts kept under a name (Genocidio, 2026-12-05, systems/beasts.ts): who is at your side, and who hunts. */
  layouts: BeastLayout[];
}

/** A saved beast layout: the beast in each companion slot, and the beasts sent out hunting. */
export interface BeastLayout {
  name: string;
  companions: (number | null)[];
  hunting: number[];
}

export interface WorkerPuppetState {
  /** Puppet item id installed in this slot. */
  puppet: string | null;
  actionId: string | null;
  progressSec: number;
}

export interface PuppetsState {
  workers: WorkerPuppetState[];
  combat: string | null;
  /**
   * Keep a Treatise on the Crafts open (roadmap stage 40, flawzz): when its time runs out and a
   * profession is being worked, the next one is read by itself.
   */
  readTreatise: boolean;
  /**
   * The puppeteer's further combat puppets (roadmap stage 41), beside `combat`: the path fields one
   * more at each of PUPPETEER_SLOT_LEVELS. Empty for every other path.
   */
  extraCombat: (string | null)[];
  /**
   * Worker layouts kept under a name (Ava, Legion: "saved puppet setups like formations"): which
   * puppet sits in each worker slot and what it is set to. Loaded from what you own (systems/puppets.ts).
   */
  layouts?: PuppetLayout[];
}

/** A saved worker layout: slot by slot, the puppet and its task. */
export interface PuppetLayout {
  name: string;
  workers: { puppet: string | null; actionId: string | null }[];
}

export interface HeavenState {
  /** The tides in force, as the tick last found them on the real calendar. */
  tides: Tide[];
  /** Tides whose beginning the map has stamped. */
  seen: string[];
  /** Tides a Heaven's Calendar has shown for what they are. */
  read: string[];
  /** Realms whose storm was stood through with heaven's disfavour on you (systems/disfavour.ts): its Dao Heart is given once. */
  overcome: number[];
  /** Heaven's Jealousy, 0 to 5 (systems/jealousy.ts), and the world time it last rose or cooled. */
  jealousy: number;
  quietSec: number;
  /** When the next hunting party comes (world seconds), -1 for none planned; and the one waiting, if any. */
  huntDueSec: number;
  hunt: { arrivedSec: number; pip: number } | null;
  /** Heaven's fetters before each realm from Dao Ancestor on (systems/fetters.ts), by target realm. */
  fetters: Record<number, { broken: number; heat: number; tight: number; done: boolean }>;
}

export interface DivinationState {
  mansions: Record<string, number>;
  /** Local date of the last fortune reroll. */
  rerollDate: string;
  /** Local date each reading of the stars was last cast (data/divination.ts, READINGS). */
  readings: Record<string, string>;
}

export interface FloorEvent {
  type: FloorType;
  monsterId?: string;
  rivalId?: string;
  /** A fork: the floor beyond each passage, rolled when the fork is found, and which are seen into. */
  routes?: FloorEvent[];
  seen?: boolean[];
  /** A trapped passage: which trap (data/secretRealms.ts, TRAPS). */
  trap?: import('../data/secretRealms').TrapKind;
  resolved: boolean;
  result: string | null;
  success: boolean | null;
}

export interface SecretRealmRun {
  realmId: string;
  openingId: number;
  /** Epoch ms when this opening closes. */
  closesAt: number;
  floor: number;
  hp: number;
  supplies: number;
  bag: Record<string, number>;
  secured: Record<string, number>;
  bagStones: number;
  securedStones: number;
  steleUsed: boolean;
  event: FloorEvent;
  /** The floor beyond the passage taken at a fork, which the next step deeper leads to. */
  next?: FloorEvent;
}

export interface SecretRealmsState {
  /** Opening id last entered, per realm. */
  entered: Record<string, number>;
  run: SecretRealmRun | null;
  bestFloor: Record<string, number>;
  clears: Record<string, number>;
}

export interface WorldBossState {
  bossId: string | null;
  hp: number;
  maxHp: number;
  spawnedAt: number;
  lastWorldTick: number;
  playerDamage: number;
  attemptsDate: string;
  attempts: number;
  slainAt: number | null;
  claimed: boolean;
  kills: number;
}

export interface SectWarState {
  week: number;
  weekMerit: number;
  date: string;
  battles: number;
  wins: number;
  totalMerit: number;
  /** The highest realm of anyone beaten this week, which sets the war chest (-1: nobody yet). */
  bestRealm: number;
}

export type MissionType = 'hunt' | 'gather' | 'deliver' | 'cultivate' | 'dungeon';

export interface MissionState {
  uid: number;
  type: MissionType;
  /** Monster id, item id or dungeon id (empty for cultivate). */
  target: string;
  qty: number;
  /** Stats counter measured for progress (null for deliveries, which check storage). */
  stat: string | null;
  base: number;
  contribution: number;
  stones: number;
  /**
   * A perilous mission (systems/sect.ts, PERIL_*): richer, and failed if not done by `deadline` (epoch ms).
   * The deadline is set when you accept it, not when it is posted (review F22); until then it has none.
   */
  perilous?: boolean;
  deadline?: number;
}

export interface SectState {
  id: string | null;
  rank: number;
  contribution: number;
  totalContribution: number;
  /** Sects you have left; they will never take you back. */
  left: string[];
  missions: MissionState[];
  nextMissionUid: number;
  /** When an abandoned mission's empty place is next filled (epoch ms; 0 when none is waiting). */
  nextPostAt: number;
  /** In-game month index of the last stipend. */
  stipendMonth: number;
  /** Local date of the last Outer Tournament. */
  tournamentDate: string;
  /** The real week of the last Inner Tournament, and the real month of the last Elder one (-1: never). */
  innerWeek: number;
  elderMonth: number;
  /**
   * Highest floor of the Scripture Pavilion you may climb to, 1..PAVILION_FLOORS.
   *
   * Per character rather than per sect: what you were permitted to read is something you earned,
   * and leaving for another sect does not unlearn it — but the new sect's pavilion is its own
   * building, so the floor travels with you and the shelves do not.
   */
  pavilionFloor: number;
  /** The day you last stood a trial of rank against an elder (systems/sect.ts, rankTrial). -1: never. */
  trialDay: number;
}

export interface RivalState {
  relation: number;
  wins: number;
  losses: number;
  /** Cumulative fraction by which the rival's progress has been set back. */
  setback: number;
  /** The day you last challenged them; a rival will not be challenged again for ten days. -1: never. */
  lastDuelDay: number;
  /** Spirit stones in their purse on `purseDay`, refilling a tenth of a full purse a day. -1: full. */
  purse: number;
  purseDay: number;
  /** Broken in a life-and-death duel: they will not fight anyone until this day. */
  brokenUntilDay: number;
  /**
   * How close behind you they had come (progress, in realms) at `chaseAt` (world seconds): a rival
   * left behind closes the gap at a pace (systems/rivals.ts, CHASE_REALMS_PER_DAY). -1: not yet.
   */
  chase: number;
  chaseAt: number;
  /** Out of seclusion a step past you until this day (systems/rivals.ts, SURGE_LEAD). -1: not. */
  surgeUntilDay: number;
  /** Losses to you since they last beat you, each a little more training (data/rivals.ts, GRUDGE_STEP). */
  grudge: number;
}

export interface EnemyEffects {
  venom: number;
  suppressPct: number;
  suppressSec: number;
  shredPct: number;
  shredSec: number;
  dots: { mult: number; remainingSec: number; burn?: boolean }[];
  /** What your lore of this kind takes off its guard and its evasion (data/beastLore.ts). */
  loreGuardPct?: number;
  loreEvasionPct?: number;
  /** A Stone shell's hardening still to run (data/bossHabits.ts). */
  shellSec?: number;
  /** The calligrapher's words written on it (roadmap stage 41, systems/calligraphy.ts). */
  words?: WrittenWord[];
}

export interface WrittenWord {
  char: string;
  meaning: string;
  /** Seconds before it fades. */
  sec: number;
}

/** What a boss's habit is keeping count of in this fight (data/bossHabits.ts). */
export interface HabitFight {
  /** Seconds this foe has stood. */
  clock: number;
  /** Toward the next venom stack or the next hardening. */
  timer: number;
  /** Venom tide stacks in you. */
  stacks: number;
  /** When you last cast an art, on the clock above. */
  lastCast: number;
  /** A Familiar Opponent has already undone this foe's last stand (data/carry.ts). */
  countered?: boolean;
}

export interface DungeonRecord {
  clears: number;
  fastestSec: number | null;
  firstClearClaimed: boolean;
  /**
   * A run left part-way (roadmap stage 40, Haru): the floor it stopped on, the vitality you left
   * with and the time it had taken. Resumed without paying the entry again; null when none waits.
   */
  paused?: {
    index: number;
    hp: number;
    elapsed: number;
    /** The foe's vitality when you left: coming back is not a fresh foe (fair-play audit F6). */
    enemyHp?: number;
    /**
     * The once-a-fight saves already spent on this floor (`anchor`, `unbroken`, `frame`, `whole`,
     * `impFrame`, `mind`), so leaving and coming back does not hand them back (fair-play audit F6).
     */
    spent?: string[];
  } | null;
  /** Clears of its chaos version (roadmap stage 61, Release 3). */
  chaosClears?: number;
}

export interface CraftingState {
  furnace: string | null;
  hammer: string | null;
  flame: string | null;
  /** The other crafts' tools (Stage 15): a talisman brush, an array compass, a wok, a carving knife. */
  brush: string | null;
  compass: string | null;
  wok: string | null;
  knife: string | null;
  /** Gathering tools (data/gatheringTools.ts): an axe, a pickaxe and a sickle. */
  axe: string | null;
  pickaxe: string | null;
  sickle: string | null;
  /** The leash (roadmap stage 56): more Beast Taming and more growth from food. */
  leash: string | null;
  /** Roadmap stage 58: the divining board, the spirit hoe and the engraving stylus (data/gatheringTools.ts). */
  board: string | null;
  hoe: string | null;
  stylus: string | null;
  /** The fishing rod (player reports 2026-12-03). */
  rod: string | null;
  fireMode: FireMode;
  /** The highest grade a craft may come out at, by skill (Armyman654), or none set. */
  qualityCap: Partial<Record<SkillId, number>>;
  /**
   * The batch you have worked by hand at its station (systems/handcraft.ts): the quality it adds when
   * it comes out, or, for a craft with no grades, the chance it comes out twice.
   */
  hand?: { actionId: string; quality: number; double?: number; pushed?: boolean } | null;
  /**
   * A batch started and worked by hand at its station (systems/handcraft.ts, JOLicorice): one batch, made
   * beside whatever you are doing, never in its place. Its own hand rides with it. Optional: absent is none.
   */
  byHand?: { actionId: string; progressSec: number; quality: number; double: number; pushed?: boolean } | null;
  /** A Heaven-Grade pill's own tribulation, waiting for you to stand through it or let it pass (systems/fineCraft.ts). */
  pillStorm?: { itemId: string; qty: number } | null;
  /** Every masterpiece made this life (roadmap stage 58): what, by which craft, at what age and by whom. */
  masterpieces?: { itemId: string; skill: SkillId; age: number; maker: string }[];
  /** The refined material worked into each craft (roadmap stage 58, systems/refined.ts), by skill. */
  refined?: Partial<Record<SkillId, string>>;
  /** When you last invented something new (world seconds): one invention a game year. */
  inventedAt?: number | null;
  /** The item on the study desk (roadmap stage 58, systems/study.ts): studied or taken apart, done at endsAt (world seconds). */
  study?: { itemId: string; mode: 'study' | 'apart'; endsAt: number; /** Start the same again when done, while you hold one (optional: older saves just lack it). */ repeat?: boolean } | null;
}

export interface PlotState {
  crop: string | null;
  growthSec: number;
  fertilized: boolean;
  /** Which fertiliser (roadmap stage 58, data/garden.ts); none named on a field fertilised before, which had Pill Dregs. */
  fertilizer?: string;
  /** Auto-replant could not plant this field again: the crop it last grew (roadmap stage 52, to say why). */
  last?: string;
  /** Charged by a storm a Thunderwood Root stood through (data/namedRoots.ts): its next harvest gives bark. */
  storm?: boolean;
}

export interface FormationState {
  /** Installed disc item ids per cave abode slot. */
  slots: (string | null)[];
  /** False when upkeep could not be paid. */
  powered: boolean;
  /** Named layouts to change into at a press (XjoeCZ, Inirlan). */
  presets: { name: string; slots: (string | null)[] }[];
}

export interface SpiritRoot {
  grade: RootGrade;
  elements: { element: Element; purity: number }[];
}

export interface Buff {
  id: string;
  name: string;
  /** 'state' buffs (e.g. Unsettled Realm, Heart Demon) do not expire with time. */
  kind: 'pill' | 'technique' | 'injury' | 'state';
  modifiers: Modifier[];
  remainingSec: number;
  /** What it leaves when it runs out, as an injury (a demonic pill's price, data/lifePills.ts). */
  after?: { id: string; name: string; modifiers: Modifier[]; durationSec: number };
  /**
   * Waiting while you are away (the Dao of Eternity's Without End, game.ts step): it neither runs
   * down nor gives anything until you are back. Set and cleared by the tick; absent on every other buff.
   */
  asleep?: boolean;
}

/** A set of gear and the belt of arts that goes with it, on one path, saved under a name. */
export interface GearSet {
  name: string;
  path: PathId;
  gear: Record<EquipSlot, string | null>;
  belt: (string | null)[];
  /** The beasts at your side, slot by slot; null in a set kept before sets held them (left as they are). */
  beasts: (number | null)[] | null;
  /** The treasures attuned, slot by slot; null as for beasts. */
  treasures: (number | null)[] | null;
  /** The title worn (flawzz, Haru). */
  title: string | null;
  /** The close friends whose bonuses count first (CompanionsState.bonusPick), as Haru asked. */
  friends: string[];
  /** The Dao abilities awake in each kind of slot (legacy.daoBuild); absent in a set kept before sets held them. */
  daos?: { combat: (DaoId | null)[]; utility: (DaoId | null)[] };
  /** The formation discs laid out, slot by slot; absent as for daos. */
  formation?: (string | null)[];
  /** What changing into it changes: the rest is left as it is (flawzz: a set of only what you want). */
  parts: GearSetParts;
}

export interface GearSetParts {
  gear: boolean;
  belt: boolean;
  beasts: boolean;
  treasures: boolean;
  title: boolean;
  friends: boolean;
  /** Absent in a set kept before sets held them: off. */
  daos?: boolean;
  formation?: boolean;
}

/** Something to gather: so many of an item, counted across every grade of it. */
export interface Goal {
  itemId: string;
  qty: number;
}

/**
 * When an art on the belt is cast (roadmap stage 35, a review 2026-11-10), beyond being ready:
 * always; only below `value`% vitality; only with qi above `value`%; only against bosses and lords;
 * or only once the path's stacks (venom, the element chain, intent) reach `value`.
 */
export type ArtRuleKind = 'always' | 'hpBelow' | 'qiAbove' | 'bosses' | 'stacks' | 'windup' | 'finisher';
export interface ArtRule {
  when: ArtRuleKind;
  value?: number;
}

/** A job in the queue: make (or gather) this recipe so many times. */
export interface CraftJob {
  kind: 'craft';
  actionId: string;
  qty: number;
  /** How many have been made so far. */
  made: number;
  /** Done once you hold this many of what it makes, however many that takes (`qty` is then the most). */
  until?: number;
  /** Never use an ingredient below this many. */
  keep?: number;
  /**
   * Make (Alexandregd, 2026-12-10): done once this job has put this many of what it makes in the bag,
   * doubles and extra batches counted, however many times that takes. `qty` is then the runs it still
   * expects, kept up to date as it goes. Absent: Times, `qty` runs.
   */
  make?: number;
  /** For `make`: how many of what it makes this job has put in the bag so far (absent: none). */
  produced?: number;
  /** Why it could not start last time it was tried, while it waits its turn again. */
  waiting?: string;
}

/** A job in the queue: so many kills of one beast. */
export interface FightJob {
  kind: 'fight';
  regionId: string;
  monsterId: string;
  qty: number;
  done: number;
  /** Stop before the healing item you eat in a fight goes below this many. */
  keepHeal?: number;
  /** Done once you hold this many of a drop, or at `qty` kills, whichever comes first (roadmap stage 52). */
  until?: { itemId: string; qty: number };
  /** Make: done once this job's kills have dropped this many of an item, or at `qty` kills, whichever comes first. */
  make?: { itemId: string; qty: number };
  /** For `make`: how many of the item this job's kills have dropped so far (absent: none). */
  got?: number;
  waiting?: string;
}

/** The activities with no count of their own, queued for a time (systems/activityQueue.ts). */
export type TimedActivity = 'meditate' | 'temper' | 'nurtureSoul' | 'refineDantian' | 'contemplate' | 'comprehendUnique';

/** A job in the queue: an activity for so long, or until it stops by itself (`sec` 0). */
export interface TimedJob {
  kind: 'timed';
  activity: TimedActivity;
  /** The Dao to contemplate, for `contemplate`. */
  daoId?: DaoId;
  sec: number;
  spent: number;
  waiting?: string;
}

/** A job in the queue: so many runs of a dungeon (Kit, 2026-12-06), each paid as it begins. */
export interface DungeonJob {
  kind: 'dungeon';
  dungeonId: string;
  qty: number;
  /** Runs cleared so far. */
  done: number;
  /** The chaos version (roadmap stage 61, Release 3). */
  chaos?: boolean;
  /** Stop at the end of a run once your healing items are down to this many. */
  keepHeal?: number;
  /** Done once you hold this many of a drop, or at `qty` runs, whichever comes first. */
  until?: { itemId: string; qty: number };
  waiting?: string;
}

export type QueueJob = CraftJob | FightJob | TimedJob | DungeonJob;

/**
 * A queue job kept for later, without its progress (roadmap stage 52: routines and Again). `feeder`
 * marks a gathering or craft whose output only fed a later craft in the routine: it is planned again
 * from what you hold when the routine is loaded, rather than copied.
 */
export type RoutineJob =
  | (Omit<CraftJob, 'made' | 'waiting'> & { feeder?: boolean })
  | Omit<FightJob, 'done' | 'waiting'>
  | Omit<TimedJob, 'spent' | 'waiting'>
  | Omit<DungeonJob, 'done' | 'waiting'>;

/** A named set of queue jobs, loaded in one press (systems/routines.ts). */
export interface Routine {
  name: string;
  jobs: RoutineJob[];
}

/** Suggest planning an item back up to `to` once it falls below `below` (systems/routines.ts). Never automatic. */
export interface RestockRule {
  itemId: string;
  below: number;
  to: number;
}

/**
 * What you do when nothing else is asked of you (a player, 2026-11-21): when the queue is done, while
 * every job in it waits, or when an activity stops by itself. Each as it opens; meditation always.
 */
export type IdleActivity = 'meditate' | 'nurtureSoul' | 'temper';

/** idle: started as the default activity (systems/activityQueue.ts, startIdle), not by you or a job. queued: started by the activity queue, so it counts toward the queue's first job and moves on when that is done. */
export type ActionState =
  | { type: 'meditate'; queued?: boolean; idle?: boolean }
  | { type: 'nurtureSoul'; queued?: boolean; idle?: boolean }
  | { type: 'refineDantian'; queued?: boolean }
  | { type: 'contemplate'; daoId: DaoId; queued?: boolean }
  | { type: 'comprehendUnique'; queued?: boolean }
  | { type: 'tendWorld'; world: string; queued?: boolean }
  | { type: 'temper'; progressSec: number; resting?: boolean; queued?: boolean; idle?: boolean }
  | { type: 'skill'; actionId: string; progressSec: number; queued?: boolean }
  | { type: 'combat'; regionId: string; monsterId: string; queued?: boolean }
  | {
      type: 'dungeon';
      dungeonId: string;
      index: number;
      /** Runs still to go after this one (roadmap stage 40); unset repeats while you can pay. */
      runs?: number;
      /** Stop once you hold this many of a drop (roadmap stage 52). */
      until?: { itemId: string; qty: number };
      /** Stop at the end of a run once your healing items are down to this many (roadmap stage 52). */
      keepHeal?: number;
      /** The chaos version (roadmap stage 61, Release 3): every foe with a habit, less healing between floors. */
      chaos?: boolean;
      /** Started by the activity queue (a dungeon job). */
      queued?: boolean;
    }
  | { type: 'invasion'; index: number };

/** A rumour heard in a teahouse (data/wilds.ts): true or not is settled when it is told, and found out by going there. */
export interface Rumour {
  id: number;
  kind: RumourKind;
  regionId: string;
  truth: boolean;
  /** The game day it was heard. */
  day: number;
}

/** A request taken from a town's board (data/wilds.ts). */
export interface HeldRequest {
  id: string;
  kind: RequestKind;
  townId: string;
  regionId: string;
  /** An item to bring (deliver) or a monster to put down (cull, grudge). */
  target: string;
  qty: number;
  /** Kills of the target when it was taken (cull, grudge). */
  since: number;
  pay: number;
  text: string;
}

/** A life's grave (data/finds.ts): where it ended and what it kept, opened by a later life of its realm. */
export interface Grave {
  life: number;
  name: string;
  regionId: string;
  realm: number;
  stones: number;
  items: { itemId: string; qty: number }[];
}

export interface Inheritance {
  graves: Grave[];
  /**
   * Sealed by a clan for the next life of its blood, released realm by realm up to the realm it was
   * sealed in (systems/finds.ts, sealPlan); `released` is what has been paid out of it so far.
   */
  sealed: { stones: number; realm: number; life: number; released?: number } | null;
  /** The lost recipes found in earlier lives (systems/roads.ts), known again from birth. */
  recipes: string[];
  /** The sect an earlier life rose in, which remembers you; `claimedLife` once it has. */
  sectLine: { id: string; rank: number; total: number; claimedLife?: number } | null;
}

/**
 * People with a nature (roadmap stage 60, Release 1, systems/natures.ts). A person is a companion or
 * rival id, `s:<uid>` for a disciple of your own sect, or `p:<uid>` for a personal disciple.
 */
export interface NaturesState {
  /** Your own two traits (data/natures.ts), or null until chosen. */
  own: string[] | null;
  /** Deeds that went against each of your traits since it was taken, toward it giving way (DRIFT_AT). */
  against: Record<string, number>;
  /** How often each kind of deed has been done this life: what your nature drifts toward. */
  shown: Record<string, number>;
  /** Pleasing deeds done at full affinity, per person, toward winning their heart wholly (HEART_WHOLE). */
  heart: Record<string, number>;
  /** People whose heart is won wholly. */
  wholly: string[];
  /** Favours a person owes you, in thirds of a favour (FAVOUR_EVERY gifts or times together each). */
  owed: Record<string, number>;
  /** What moved each person, the newest last (NOTE_KEEP). */
  notes: Record<string, { day: number; text: string; pleased: boolean }[]>;
  /** The in-game day a person (or `you`) last reacted to a kind of deed: `<person>|<deed>`. */
  seen: Record<string, number>;
  /** A favour of help called in, waiting for your next breakthrough: the person's id. */
  armed: string | null;
  /** People kept out of orders given to everyone. */
  held: string[];
}

export function freshNatures(): NaturesState {
  return { own: null, against: {}, shown: {}, heart: {}, wholly: [], owed: {}, notes: {}, seen: {}, armed: null, held: [] };
}

/** Your circle has a life (roadmap stage 60, Release 2; data/circle.ts, systems/circle.ts). Per life. */
export interface CircleState {
  /** The in-game day visits and news were last rolled. */
  day: number;
  /** A friend fighting beside you after help on the road, until this in-game day. */
  road: { id: string; untilDay: number } | null;
  /** Stones a friend lent you, waiting to be paid back. */
  loan: { id: string; stones: number; day: number; mindedDay: number } | null;
  /** Your sworn kin, the first sworn first. */
  sworn: string[];
  /** What each person's card keeps of their news, the newest last (NEWS_KEEP). */
  news: Record<string, { day: number; text: string }[]>;
  /** Friends who married this life, and how many children each has had. */
  wed: string[];
  children: Record<string, number>;
  /** A friend in mourning you may still send words of comfort to. */
  comfort: { id: string; untilDay: number } | null;
  /** The last idle hour spent with each person or beast, as a line, for their card. */
  pastime: Record<string, string>;
}

export function freshCircle(): CircleState {
  return { day: -1, road: null, loan: null, sworn: [], news: {}, wed: [], children: {}, comfort: null, pastime: {} };
}

/** Fame and infamy in one land (roadmap stage 60, Release 3; data/renown.ts). */
export interface LandRenown {
  fame: number;
  infamy: number;
}

/** Your name in the world (roadmap stage 60, Release 3; data/renown.ts, systems/renown.ts). Per life. */
export interface RenownState {
  /** The in-game day word last spread and rumours were last rolled. */
  day: number;
  /** Fame and infamy, land by land. */
  lands: Record<string, LandRenown>;
  /** A rival's rumour, holding down your fame in one land until a deed answers it. */
  rumour: { regionId: string; by: string; lost: number; answers: string[]; text: string } | null;
  /** Someone sworn to surpass you: away training until `backDay`, then waiting for you from `waitingSec`. */
  nemesis: { name: string; why: string; backDay: number; heard: boolean; waitingSec: number | null } | null;
  /** A mask and false name: deeds done in it go to its own fame and infamy, until it is seen through. */
  /**
   * `relations`: the face not worn's affinities and rival feelings (systems/maskFace.ts): your own while
   * the mask is on, the mask's while it is off. Null once seen through.
   */
  mask: { name: string; on: boolean; lands: Record<string, LandRenown>; exposed: boolean; relations: import('./systems/maskFace').FaceRelations | null } | null;
  /** A hero's request taken where you are Famed: put down `qty` of a beast, counted from `since`. */
  hero: { regionId: string; monsterId: string; qty: number; since: number } | null;
  /** Black stall lots bought, as `<day>:<region>:<lot>`; only today's are kept. */
  bought: string[];
}

/** Reactions and combos found (roadmap stage 61, Release 1; data/moments.ts). Kept for every later life. */
export interface FightsState {
  reactions: string[];
  combos: string[];
  /** This life's arts cast at bosses, by how often (roadmap stage 61, Release 3): the most is remembered. */
  bossCasts: Record<string, number>;
  /** The art you cast most at bosses in your last life: a named boss opens ready for it. */
  favourite: string | null;
}

/** A route taken up this life (roadmap stage 64): its trial and the step within it, and the Lantern's rooms. */
export interface RouteRun {
  status: 'active' | 'suspended' | 'done';
  trial: number;
  step: number;
  demons?: import('../data/routes').DemonTrick[];
}

export function freshFights(): FightsState {
  return { reactions: [], combos: [], bossCasts: {}, favourite: null };
}

/** What a fight is reading (roadmap stage 61, Release 1; systems/moments.ts). Starts again with each foe. */
export interface FightRead {
  /** Seconds this foe has stood. */
  clock: number;
  /** The element lingering on the foe, and the seconds it has left. */
  mark: { el: import('../data/moments').MarkElement; sec: number; by?: string } | null;
  /** The mark beneath it, held over from the element before; a new element can react with either. */
  held: { el: import('../data/moments').MarkElement; sec: number; by?: string } | null;
  /** The last art that set the foe up, when, and whether a reaction came of it. */
  setup: { id: string; at: number } | null;
  /** Seconds a waiter keeps the guard open. */
  opened: number;
  /** A surge has readied a turned blow. */
  turn: boolean;
  /** The last named moment, for the fight screen, and the seconds it stays. */
  shown: { text: string; sec: number } | null;
  /** Seconds a greater realm still presses on you (roadmap stage 61, Release 2). */
  pressed?: number;
  /** Held back: the share your blows land for, and its blows on you are divided by. Absent is not held back. */
  heldBack?: number;
  /** This foe was sensed before it came. */
  sensed?: boolean;
  /** A learning foe: the times it has taken each art this fight (roadmap stage 61, Release 3). */
  taken?: Record<string, number>;
  /** The art it has learned and guards against, if any. */
  learned?: string | null;
}

export function freshRenown(): RenownState {
  return { day: -1, lands: {}, rumour: null, nemesis: null, mask: null, hero: null, bought: [] };
}

export interface ArcsState {
  /** The town below your Cave Abode: its level, and the game day its taxes were last gathered. */
  town: { level: number; taxDay: number } | null;
  /** The mortal throne you hold, and the game day its taxes were last gathered. */
  throne: { kingdomId: string; sinceDay: number; taxDay: number } | null;
  /** A pretender to it, to be answered by this game day or the throne is theirs. */
  pretender: { untilDay: number } | null;
  /** The game day the next pretender rises (-1 until a throne is held). */
  nextPretenderDay: number;
  /**
   * A standing order (Xie Yang, 2026-12-05): a pretender still unanswered when the days run out is
   * fought as you are then, where the court would have called it an abdication. Missing reads as off.
   */
  answerAway?: boolean;
  /** The five lands of the inner world, by phase, level 0 to 10. */
  inner: Record<'wood' | 'fire' | 'earth' | 'metal' | 'water', number>;
}

export interface FindsState {
  /** Rough stones cut, by id (town:day:index). */
  cut: string[];
  /** Waiting on a hidden master: where, and since what game day. */
  waiting: { regionId: string; sinceDay: number } | null;
  /** Masters who have taught you this life. */
  masters: string[];
  /** A master who beat you will not see you again until this game day. */
  refused: Record<string, number>;
  /** Ghost Market lots bought, by id (day:index). */
  ghostBought: string[];
  /** The board week the arena was last fought. */
  arenaWeek: number;
}

export interface WildsState {
  /** Each land's terror: tracks toward it, and whether it is dead this life. */
  terrors: Record<string, { tracks: number; slain?: boolean }>;
  rumours: Rumour[];
  nextRumour: number;
  /** The game day you last listened in each town's teahouse. */
  heard: Record<string, number>;
  requests: HeldRequest[];
  /** Board requests taken or finished, so they leave the board (ids name their week). */
  boardDone: string[];
}

/** What a fight against one foe has been like so far, for the report if it is lost (systems/combat.ts). */
export interface FightTally {
  sec: number;
  /** The hardest single blow taken, in vitality. */
  biggestHit: number;
  /** Healing eaten in this fight. */
  heals: number;
  /** Arts that were ready but waited for qi, by id: how many ticks they waited. */
  qiShort: Record<string, number>;
}

/** Why a fight was lost (roadmap stage 35): what it was like, and what would help. */
export interface DefeatReport {
  monsterId: string;
  at: number;
  seconds: number;
  /** How much of the foe's vitality was left, 0 to 1. */
  foeLeft: number;
  /** The hardest blow taken, as a share of your vitality. */
  biggestHit: number;
  heals: number;
  /** Arts that waited for qi, by name. */
  qiShort: string[];
  /** Your power against theirs in the matchup (systems/power.ts): below 1, they were stronger. */
  ratio: number;
  /** What would help, in a few plain lines. */
  tips: string[];
}

export interface CombatState {
  /** The Imprint nodes in this fight (systems/imprintBody.ts): the shield pool, Mind over Flesh's barrier, what is spent. */
  imp?: { met?: boolean; shield?: number; barrier?: number; opened?: boolean; frame?: boolean; mindUsed?: boolean; familiar?: boolean };
  /** A blade poison on your blade (roadmap stage 58, data/refined.ts): which, and the blows it has left. */
  coat?: { itemId: string; blows: number } | null;
  /** This foe's fight so far (FightTally); absent in a fight saved before it was kept. */
  tally?: FightTally;
  monsterId: string;
  enemyHp: number;
  enemyAttackTimer: number;
  enemyStunSec: number;
  playerAttackTimer: number;
  respawnSec: number;
  cooldowns: Record<string, number>;
  resource: number;
  /** Soul Guard (the Soul Road) has caught this fight's soul blow. */
  soulGuarded?: boolean;
  /** The Immortal Soul's anchor has held against this fight's decisive soul blow. */
  anchorHeld?: boolean;
  effects: EnemyEffects;
  /** Spellcraft: current generating chain length and the last element cast. */
  chain: number;
  lastElement: BaseElement | null;
  /** Formation Combat: whether this enemy has already been ambushed. */
  ambushed: boolean;
  /** Dungeon: the enemy that appears after the respawn delay. */
  nextMonsterId: string | null;
  dungeonElapsed: number;
  /** Companion beasts and combat puppets strike on a shared timer. */
  allyTimer: number;
  /** Seconds to the Beastkin packmate's next move (systems/races.ts). Missing reads as the full wait. */
  packSec?: number;
  /** A Jiaoren's pearl woven into the shield talisman raised last: it rises at half strength when that one ends. */
  pearlWard?: { key: string; name: string; modifiers: Modifier[]; sec: number } | null;
  /** A Dragonkin's pearl: qi held this fight. The Awakened bell: rung this fight. */
  dragonPearl?: number;
  bellRung?: boolean;
  /** What your Dao abilities are keeping count of in this fight. Only there once one has needed it. */
  dao?: DaoFight;
  /** What this boss's habit is keeping count of; absent for an ordinary beast. */
  habit?: HabitFight;
  /** A Dao trial under way (systems/daoTrials.ts): its rule's counts. */
  trial?: TrialFight;
  /** Miasma Cloud still hanging on the field: the venom each new foe starts with, and the seconds left. Optional, so older saves load. */
  cloud?: { stacks: number; sec: number };
  /** The painter's creatures off the page (roadmap stage 41, systems/paintings.ts), until the ink runs. */
  painted?: Painting[];
  /** Marks, setups, surges and broken blows (roadmap stage 61, systems/moments.ts). Optional, so a fight saved before loads. */
  read?: FightRead;
}

export interface Painting {
  name: string;
  icon: string;
  /** Fraction of your attack per strike, as an ally's. */
  power: number;
  /** Seconds before the ink runs. */
  sec: number;
}

export interface TrialFight {
  id: import('../data/daoTrials').DaoTrialId;
  /** Seconds the lord has stood, and the blows it has landed on you. */
  sec: number;
  landed: number;
  /** Qi spent on arts, against what you hold when full. */
  qiSpent: number;
  qiBudget: number;
  /** Whether a healing pill was taken. */
  healed: boolean;
  /** One Breath, Two Truths: the Dao this trial is fought for, for comprehension and no title. */
  dao?: DaoId;
}

/** The first four start again with each foe; the rest run on for as long as you keep fighting. */
export interface DaoFight {
  first: boolean;
  bigHit: boolean;
  slow: number;
  guardSec: number;
  rootedSec: number;
  rootedLost: boolean;
  kills: number;
  saberSec: number;
  strikes: number;
  /** What the Unity effects count. The first three start again with each foe. */
  frozen?: boolean;
  walled?: boolean;
  /** The Only Moment's strikes still to come on this foe, after the first. */
  bowLeft?: number;
  /** Skin Tempering has softened this foe's first physical blow (data/bodyRoad.ts). */
  skin?: boolean;
  /** The Body Road's bloodlines and late realms (data/bodyRoad.ts): Thunder Roc's first miss seen, a
   *  Tortoise's stored force, a strike charged by thunder, and the Indestructible Body's stand spent. */
  rocFirst?: boolean;
  roadStored?: boolean;
  /** Named roots (systems/namedRoots.ts): Steam made this fight; Steam Veil's last element, cooldown and guard (fight clock); Deepfrost's stacks; Mirror Lake's blow seen; Thunderline's momentum and last element; Withered Spring's overflow kept and whether you fell below 15%. */
  steamMade?: boolean;
  veilLast?: 'fire' | 'water' | null;
  veilCd?: number;
  veilGuard?: number;
  frost?: number;
  mirrored?: boolean;
  momentum?: number;
  momentumEl?: 'metal' | 'wood' | null;
  /** Primordial Five-Phase: elements answered in this cycle, and the elements themselves, comma-joined. */
  phaseStep?: number;
  phaseEls?: string;
  overflow?: number;
  lowHp?: boolean;
  roadCharge?: number;
  unbroken?: boolean;
  /** Routes (stage 64): the Frame's stand spent, the counter it readied, Ninth Revolution's first strike, the Verdict spent. */
  frame?: boolean;
  frameCounter?: boolean;
  ninth?: boolean;
  verdict?: boolean;
  /** The eighteen bloodlines found in the world (data/bodyRoad.ts): a dragon's scale and the blows
   *  that grow it, a phoenix's ember, a qilin's foreseen strike, the Kun-Peng's brace, the bell rung,
   *  a fox's afterimage, Hundun's slow first read, and Qiongqi's count of strikes. */
  dragonBlows?: number;
  scale?: boolean;
  ember?: boolean;
  qilinStruck?: boolean;
  kunBraced?: boolean;
  bellRung?: boolean;
  foxUsed?: boolean;
  afterimage?: boolean;
  hundunRead?: boolean;
  qiongqiStrikes?: number;
  /** A whole Dao has answered in this fight (systems/daoIdeas.ts, stage 54). */
  wholeAnswered?: boolean;
  vanish?: boolean;
  blows?: number;
  casts?: number;
}

/**
 * `craft`: a craft at Perfection or better, its own kind so it can be kept out of the way (WhirlyKing).
 * `find`: a rare find that comes again and again, from gathering, a worker puppet or a monster's
 * rare drop, its own kind for the same reason (Blackshard and Agralian, 2026-11-27). A find that
 * comes once (a chest, a gift, an inheritance) stays `loot`.
 */
export type LogKind = 'info' | 'success' | 'warning' | 'danger' | 'loot' | 'realm' | 'craft' | 'find';

export interface LogEntry {
  id: number;
  time: number;
  text: string;
  kind: LogKind;
}

/**
 * settle    , just broke into a new realm; the base must settle before qi can accumulate.
 * accumulate, qi fills the stage bar.
 * stabilize , the bar is full; cycles raise stability until the stage can advance.
 */
export type CultivationPhase = 'settle' | 'accumulate' | 'stabilize';

export interface CirculationState {
  phase: CultivationPhase;
  stability: number;
  purity: number;
  flaws: number;
  turbulence: number;
  route: string;
  pace: PaceId;
  opened: string[];
  openingProgress: Record<string, number>;
  /** Position in the current lap, 0..1. */
  lapProgress: number;
  /** Accumulated resonance bonus for this lap. */
  resonance: number;
  /** Acupoint indices already guided (or missed) this lap. */
  guided: number[];
}

export interface GateState {
  opened: string[];
  assault: { target: string; pressure: number } | null;
  /** Ranks of refinement of each open minor acupoint (data/cycles.ts, REFINE_REALMS). */
  refined: Record<string, number>;
  /** The acupoint being refined, and the pressure built toward its next rank. */
  refining: { point: string; pressure: number } | null;
  /**
   * Pressure left at an acupoint when you stopped or turned to another before its rank was done
   * (Blackshard, 2026-11-27: a misclick lost it all). Taken up again when you come back to it.
   */
  refineKept: Record<string, number>;
  /** "Least refined first": after each rank, the refining moves to the acupoint furthest behind (systems/gates.ts). */
  refineLowest: boolean;
  /** Failed breaches of each gate not yet opened, which steady the next try (hentaiko; systems/gates.ts). */
  failed: Record<string, number>;
}

export interface DaoProgress {
  level: number;
  /** Comprehension inside the current level, 0 to 100. At 100 a breakthrough is needed. */
  percent: number;
  /** An epiphany guarantees the next breakthrough. */
  epiphany: boolean;
  confusionSec: number;
  /**
   * Insight learned while full at a bottleneck, kept for the next level, as a percent of it (0 to
   * 100): paid in when it breaks through (systems/dao.ts, gainInsight).
   */
  banked: number;
}

export interface OpportunityInstance {
  uid: number;
  id: string;
  /** Epoch ms when found (expires after 24 h). */
  foundAt: number;
  /** Realm when found, rewards scale with it. */
  realm: number;
  /** The rival involved, for rival opportunities. */
  rivalId?: string | null;
  /** The companion candidate involved, for companion opportunities. */
  companionId?: string | null;
  /** The echo of a past life this meets (roadmap stage 46, systems/lifeEchoes.ts), and the words it fills in. */
  echo?: number | null;
  fill?: Record<string, string>;
}

export interface OpportunityState {
  inbox: OpportunityInstance[];
  nextUid: number;
  /** Every encounter met, and the choices made in it (the Opportunities pass): the page's record. */
  /** `last`: what each choice gave or cost the last time it was made, in a short line (systems/opportunities.ts). */
  record: Record<string, { met: number; chose: Record<string, number>; last?: Record<string, string> }>;
  /** Finds since each encounter was last drawn while it could have been (catch-up for the long unmet). */
  drought?: Record<string, number>;
  /** Encounters coming back, due at a world time (data/lateOpportunities.ts, FOLLOW_UPS). */
  pending: { id: string; dueSec: number; realm: number; rivalId?: string | null; companionId?: string | null }[];
}

/** How a guard met an impact in the endurance trial (systems/bodyRoad.ts). */
export type GuardQuality = 'perfect' | 'good' | 'miss';

/** One impact of an endurance trial, as it landed. */
export interface TrialBlow {
  /** What it would have dealt, before any guard. */
  force: number;
  taken: number;
  guard: GuardQuality | 'dodge';
  hpAfter: number;
  /** Vitality a River guard gave back. */
  restored?: number;
}

/** An endurance trial under way: the impacts rolled when it began, and how far through you are. */
export interface BodyTrialRun {
  /** The body realm it leads into. */
  realm: number;
  /** Each impact's force, before any guard: rolled when the trial began. */
  forces: number[];
  /** Which impacts Swallow slips, rolled when the trial began. */
  dodges: boolean[];
  /** Which impacts land as heavy blows, for the page to warn of. */
  heavy?: boolean[];
  /** What the run was begun with (release 2 on): its guard, River's restore, a pill's share, the gifts. */
  guard?: { perfect: number; good: number };
  restore?: number;
  pillShare?: number;
  gifts?: TrialGifts;
  /** The once-a-trial gift has been spent. */
  secondUsed?: boolean;
  index: number;
  hp: number;
  maxHp: number;
  stance: StanceId | null;
  /** The pill brought, and how many are left of those brought. */
  pill: string | null;
  pills: number;
  blows: TrialBlow[];
  /** Played by hand, or left to the automatic strategy. */
  played: boolean;
}

/** What the last trial came to, said plainly on the page. */
export interface BodyTrialReport {
  realm: number;
  won: boolean;
  lines: string[];
}

/** The Body Road (data/bodyRoad.ts, systems/bodyRoad.ts): body refining as a second road. */
export interface BodyRoadState {
  /** Body realms reached: 0 before Skin Tempering. */
  realm: number;
  /** Stages of the next realm finished, 0 to 3. At 3 its trial waits. */
  stage: number;
  /** Tempering toward the stage under way. */
  progress: number;
  /** The stage under way has its medicinal bath. It lasts until the stage ends. */
  bath: boolean;
  /** The next realm's rare material is absorbed: its trial is open for the rest of this life. */
  absorbed: boolean;
  /** Real seconds left of a failed trial's injury, and how long it was. */
  injurySec: number;
  injuryFullSec: number;
  stance: StanceId | null;
  /** Chosen at Blood Refining: its trait is yours at once. */
  bloodline: string | null;
  /** The chosen bloodline is awakened (release 3). */
  awakened: boolean;
  /** How pure the blood you carry runs, 0 to 100 (roadmap stage 54): gifts wake at 30, 60 and 90. */
  purity: number;
  /** A reserve of each material that a session never spends. */
  keep: Record<string, number>;
  /** The healing pill a trial brings, and how many (up to TRIAL_PILLS_MAX). */
  trialPill: string | null;
  trialPills: number;
  trial: BodyTrialRun | null;
  last: BodyTrialReport | null;
  /** Attempts at the next realm's trial this life. */
  attempts: number;
}

/** A body that has not set foot on the Body Road. */
export function newBodyRoad(): BodyRoadState {
  return { realm: 0, stage: 0, progress: 0, bath: false, absorbed: false, injurySec: 0, injuryFullSec: 0, stance: null, bloodline: null, awakened: false, purity: 0, keep: {}, trialPill: null, trialPills: 0, trial: null, last: null, attempts: 0 };
}

export interface PhysiqueState {
  /** Forging methods comprehended from scrolls. The element bodies need none (data/physiques.ts). */
  learned: string[];
  /** Every body being forged or forged, one to a slot (`bodySlots`), in the order begun. */
  /**
   * `fails`: failed trials at its current grade, which steady the next. `spec`: at Grade 6, the one
   * bonus deepened and how many steps (data/physiques.ts, SPEC_*).
   */
  bodies: { id: string; stage: number; progress: number; fails?: number; spec?: { key: string; steps: number } }[];
  /** A Grade 6 body laid down: the next body begun starts at this grade. */
  laidDown?: number;
  /** The body the tempering action works on. */
  focus: string | null;
  /** The fused body taken this life, if any (data/physiques.ts, FUSED_BODIES). It takes a slot. */
  fused: string | null;
  /** The fused body's grade, which its strength follows: its halves' when fused, raised by its own trials since. */
  fusedGrade: number;
  /** Tempering done on the fused body toward its next trial (systems/physique.ts). Absent is 0. */
  fusedProgress?: number;
  /** Failed trials at the fused body's current grade, which steady the next. Absent is 0. */
  fusedFails?: number;
  /** The body tempering moves on to when the one in focus is ready for its trial (`CORE_BODY` for your own, `NEXT_IN_ORDER` for each in turn). */
  next: string | null;
  /** Heaven awakened an innate body in you this life (systems/ascent.ts, awakenInnate): genius talent, as one born to it. */
  awakened?: boolean;
  /** Your own body's climb through the ranks (data/physiqueRanks.ts, systems/ascent.ts). */
  ascent: {
    /** The next rank's physique you are tempering toward. */
    target: string | null;
    progress: number;
    /** The physiques your body has been, birth first. */
    history: string[];
  };
  /** Food eaten while tempering when vitality falls below a share, instead of resting (XjoeCZ). */
  autoEat: { itemId: string | null; thresholdPct: number };
}

/** One attempt to break through to a realm, kept for the Cultivation page (systems/cultivation.ts). */
export interface BreakthroughRecord {
  /** The realm reached for. */
  realm: number;
  chance: number;
  /** Through; failed at the threshold; or struck down by the tribulation. */
  outcome: 'success' | 'failed' | 'tribulation';
  /** How old you were, in years. */
  age: number;
  /** The grade it gave, for a graded breakthrough. */
  grade?: string;
}

export interface PlayerState {
  name: string;
  /** The cultivator's story in the player's own words (the Character page), up to BIO_MAX. */
  bio: string;
  /** A line from data/profileStatus.ts shown on the profile, by its number; null for none. */
  profileStatus: number | null;
  /** What the last realm breakthrough changed (headline figures either side), kept so a reload still shows it. */
  lastRealmChange: { realm: number; age: number; before: { attack: number; maxHp: number; qiPerSec: number }; after: { attack: number; maxHp: number; qiPerSec: number } } | null;
  /** The title worn beside the name (data/titles.ts), one earned by an achievement; null for none. */
  title: string | null;
  /** This life's breakthrough attempts, the newest last (BREAKTHROUGH_LOG_KEEP of them): the Cultivation page's record. */
  breakthroughLog: BreakthroughRecord[];
  /** This life has torn its path down once already (systems/cultivation.ts, tearDownPath; roadmap stage 54). */
  toreDown: boolean;
  /**
   * The deed asked at the peak of a realm (systems/peak.ts, roadmap stage 59): which, the counter it
   * is measured against, where you stood when it was asked, and whether it is done. Null until a peak.
   */
  peakDeed: { realm: number; id: import('./systems/peak').PeakDeedId; base: number; from?: string; done: boolean } | null;
  /** The grade of the breakthrough into the realm you stand in (systems/peak.ts), for realms graded Ordinary to Heavenly. */
  realmGrade: string | null;
  /** The breakthrough scene played for the try at this realm (systems/peak.ts, release 2): the share of its beats met. Spent by the attempt. */
  scene: { realm: number; score: number } | null;
  /** Stability gathered past a full base at this realm's peak (systems/peak.ts, pushing past the goal). */
  push: { realm: number; stability: number } | null;
  /** Pushes past the goal taken into the realm you stand in: each adds to its base stats. */
  realmPush: number;
  /** A fiercer storm asked for at the next breakthrough (systems/peak.ts, COURT_STEPS): 0 is heaven's own. */
  courting: number;
  /** Blood Refining (systems/karmaRings.ts): whether, and how, the blood of the slain is refined. */
  bloodRefining: import('../data/karmaRings').BloodMode;
  /** When blood was last refined (world seconds), which paces it to meditation's speed. */
  bloodAt: number;
  /** Karma refining has cost and not yet written to the log (less than a whole point). */
  bloodOwed: number;
  /** Blood Pearls carried, and the measures of blood set toward the next (systems/karmaRings.ts). */
  bloodPearls?: number;
  bloodSet?: number;
  /** Heaven Looks Away (a Secret of the Heavens, data/divination.ts): the next storm comes at its gentlest. */
  heavenAway: boolean;
  /** Qi gathered past a full peak toward its tenth level or Great Perfection (systems/peak.ts, release 3). */
  perfection: { realm: number; qi: number } | null;
  /** The realm you stand in was entered from the step past the last one's peak: which, or null. */
  realmPerfect: 'tenth' | 'great' | null;
  /**
   * Enlightenment (systems/enlightenment.ts, release 3): an insight held until it is spent or fades
   * (real time), and the clock toward the next that comes unbidden.
   */
  enlightenment: { held: { until: number; why: string } | null; clock: number; next: number; count: number };
  /** Profession ceilings raised for this life by enlightenment, in levels. */
  capBonus: Partial<Record<SkillId, number>>;
  /** Steadying the core before forming it, at Foundation's peak (systems/quietRealms.ts, release 4): the hours chosen and the seconds sat. */
  coreSteady: { hours: number; sec: number } | null;
  /** A soul projection tending one job while you fight, from Spirit Severing (systems/quietRealms.ts). */
  projection: { actionId: string; progress: number } | null;
  /** A disciple set to a standing duty, from Void Refinement (systems/quietRealms.ts): who, which, and the last day it paid. */
  duty: { uid: number; kind: 'ward' | 'gather'; day: number } | null;
  /** Your master's preparation for a breakthrough (systems/breakthroughCircle.ts): the realm it is for; and whether this life has had it. */
  masterPrepared: { realm: number } | null;
  masterPrepareUsed: boolean;
  /** A friend at their threshold asking you to stand guard (systems/breakthroughCircle.ts), and the friend who owes you a watch in return. */
  guard: { id: string; untilDay: number; needSec: number; sec: number; accepted: boolean } | null;
  guardOwed: string | null;
  /** A friend online standing guard over your next breakthrough (data/gifts.ts, the 'guard' gift): their name, until that try. */
  friendGuard?: string | null;
  /** The last in-game day a friend's threshold was looked for. */
  guardDay: number;
  /** Chosen at creation; null for saves from before genders existed until the player picks one. */
  gender: Gender | null;
  root: SpiritRoot;
  /** Innate physique rolled at birth. */
  physique: string | null;
  /**
   * A body asleep in the blood (roadmap stage 54): a gifted Heaven-rank body this life carries without
   * knowing it, which may wake at death's door, a tribulation or a major breakthrough. Null for none.
   */
  sleepingBody: string | null;
  /** What this life was born as (data/races.ts). */
  race: RaceId;
  luck: number;
  realm: number;
  stage: number;
  cultivation: number;
  ageYears: number;
  daoHeart: number;
  karma: number;
  /** The last changes of karma, with when (world seconds) and why (systems/karma.ts, addKarma). */
  karmaLog: { at: number; delta: number; why: string }[];
  toxicity: number;
  hp: number;
  qi: number;
  manual: string;
  learnedManuals: string[];
  foundationGrade: string | null;
  coreGrade: string | null;
  soulStrength: string | null;
  /** Permanent stacks from surviving tribulation bolts. */
  lightningRefinement: number;
  /**
   * The bolts this life has already been refined by, toward each realm (target realm -> bolts). A
   * storm refines only bolts past this (systems/tribulation.ts, conclude). Optional: absent, nothing
   * yet, which is where a save from before stands. Goes with the life, as `player` does.
   */
  stormCredit?: Record<number, number>;
  deviations: number;
  learnedTechniques: string[];
  /** Body and soul methods learned from scrolls of their own (roadmap stage 64, data/pathManuals.ts). Optional (save 158). */
  foundMethods?: string[];
  /** The belt you are fighting with right now, for the active path. */
  loadout: (string | null)[];
  /** A second path from Nascent Soul, its arts at part strength (roadmap stage 61, Release 3). Null for none. */
  secondPath: PathId | null;
  /** Its own belt of three. */
  secondBelt: (string | null)[];
  /**
   * One saved belt per path. Switching paths restores the belt you last used on it, so changing
   * your mind is not a re-equipping chore.
   */
  loadouts: Record<PathId, (string | null)[]>;
  /** The gear last worn on each path, put back on when you take the path up again. */
  gearByPath: Partial<Record<PathId, Record<EquipSlot, string | null>>>;
  /** When each art is cast, by technique id (systems/combat.ts, ArtRule); an art with none is cast whenever ready. */
  artRules: Record<string, ArtRule>;
  activePath: PathId;
  /** World time at which this life began (age counts from here). */
  bornWorldSec: number;
  /**
   * Real seconds this life has lasted, online or away. Its age counts burned years too; this does
   * not, so Wisdom of Age (data/legacy.ts) grows with the life truly lived.
   */
  livedSec: number;
  /** Years added by longevity pills this life, less the years burned (kept in years before any lifespan share). */
  lifespanBonus: number;
  /**
   * The share of this life burned away (data/lifespan.ts, burnDearer), 0 to 1. Taken off the whole
   * lifespan, so it is not won back by breaking through, and it makes the next burn dearer. Years
   * burned before save 157 stay where they were, in lifespanBonus.
   */
  lifeBurned: number;
  /**
   * The share that prices the next burn (data/lifespan.ts, burnDearer): it grows with every burn as
   * lifeBurned does, and halves at each major breakthrough, so a life burned early is not dearer
   * for the rest of it (hentaiko, 2026-12-05; the owner chose halving). The years stay gone: the
   * lifespan still reads lifeBurned.
   */
  burnPrice: number;
  /**
   * A life already under the Vow of Few Years when the vow began to cost its years (save 110): that
   * life keeps the lifespan it was living with, and the vow costs in full from the next one sworn.
   */
  lifespanCutWaived?: boolean;
  /** Longevity pills eaten, by base item id. */
  longevityPills: Record<string, number>;
  /** 0 = none, 1 = warned at 90% of lifespan, 2 = warned at exhaustion. */
  lifespanWarning: number;
}

export interface DailyTaskState {
  id: string;
  target: number;
  base: number;
  claimed: boolean;
}

/**
 * What the game has revealed and explained so far. See `src/engine/systems/tutorial.ts`.
 *
 * Every field here is additive, so `mergeDefaults` fills it in on an old save without a
 * migration. `seeded` is what makes that safe: the first load of an existing save marks
 * everything it has already earned as announced, so a veteran is not handed thirty-five
 * "this has opened to you" cards at once.
 */
export interface TutorialState {
  /** Page keys ever revealed. Permanent — rebirth must not take the map back. */
  announced: string[];
  /** Page keys whose own introduction has been read and dismissed. */
  seen: string[];
  /** The opening sequence has been played. */
  opened: boolean;
  /** Set once the save has been reconciled with the unlock table. */
  seeded: boolean;
  /** The player asked the game to stop explaining itself. Nothing re-locks. */
  off: boolean;
}

export interface DailyState {
  /** Local calendar date (YYYY-MM-DD) of the last reset. */
  date: string;
  fortune: number;
  tasks: DailyTaskState[];
  /** Whether today's fortune has been drawn (the card at the top of the page, DailyFortune.tsx). */
  drawn: boolean;
  /** Days in a row the game has been opened, counting today. Nothing is lost by breaking it. */
  streak: number;
}

export interface TimeState {
  /** In-game seconds elapsed since the world began. */
  worldSec: number;
  onlineSec: number;
  offlineSec: number;
  realmSec: Record<string, number>;
}

/** One treasure you have found. Unsubdued until you have wrestled it down. */
export interface TreasureInstance {
  uid: number;
  /** Id in TREASURES. Changes when a treasure climbs the Ranking by devouring. */
  defId: string;
  subdued: boolean;
  /** Devour progress toward the next place on the Ranking. */
  devourPoints: number;
  /**
   * How much this one has eaten, in full meals: each treasure devoured counts by its worth, at most
   * one (a scrap worth 0.1 counts 0.1). Its potency grows with it (systems/treasures.ts). Saves
   * from before 2026-11-20 counted every treasure as one, and keep what that gave them.
   */
  devoured: number;
  foundAt: number;
  /** The in-game day it was last tempered with materials (systems/treasures.ts, temperTreasure), or -1. */
  temperedDay: number;
  /** Told to keep its place on the Ranking: it eats and grows, and does not climb. Missing is no. */
  hold?: true;
}

export interface TreasureState {
  owned: TreasureInstance[];
  /** The one treasure tempered for you each in-game day, and the cores never spent on it (systems/treasures.ts, tickDailyTemper). */
  daily?: { uid: number; keep: number };
  nextUid: number;
  /** How many times the Hourglass of Borrowed Years has been turned this life, up to its top level (data/lifespan.ts). */
  hourglassLevel: number;
  /** Attuned treasure uids, one per slot. Padded to the maximum on load. */
  attuned: (number | null)[];
  /** Failed subdue attempts, for the codex. */
  failures: number;
  /** Absolute in-game day the spirit vein was last rolled for a treasure. */
  veinDay: number;
  /** Leads on treasures, each to a region where kills there bring it closer (systems/treasureLeads.ts). */
  leads: TreasureLead[];
  /** The treasures you are looking for: a lead, bought or found, is only ever one of these while any is open to you. */
  wanted: string[];
}

export interface TreasureLead {
  defId: string;
  regionId: string;
  /** Kills in the region so far, and how many it takes. */
  progress: number;
  need: number;
}

export interface DiscipleState {
  uid: number;
  name: string;
  gender: 'male' | 'female';
  grade: RootGrade;
  realm: number;
  progress: number;
  loyalty: number;
  duty: Duty;
  joinedAt: number;
  /** Their nature (data/sectLife.ts, TRAITS). */
  trait: string;
  /** What has happened to them, the newest last (STORY_KEEP of it). */
  story: { day: number; text: string; say: string }[];
  /** Away from the sect, and so from their duty, until a day: on an errand, or gone home. */
  away: { kind: 'hunt' | 'escort' | 'envoy' | 'leave'; regionId: string | null; untilDay: number } | null;
  /** A sworn sibling or a rival among the sect's disciples. */
  bond: { uid: number; kind: 'sworn' | 'rival' } | null;
  /** The real date of your last gift to them (systems/nurture.ts). */
  giftDate?: string | null;
  /**
   * The last errand they were sent on, so their card offers it again, and whether they set out on it
   * again by themselves when they are back (Fordal).
   */
  errand?: { kind: 'hunt' | 'escort' | 'envoy'; regionId: string; repeat: boolean } | null;
  /** A Disciple Remembers: the lives this disciple has served beside you before this one. */
  lives?: number;
}

/** One old sect's regard for your sect, and any pact between you (data/diplomacy.ts). */
export interface SectRelation {
  regard: number;
  pact: 'ally' | 'war' | null;
  /** The last day a gift went to them, and the last day you struck at them (-1: never). */
  giftDay: number;
  strikeDay: number;
  /** Strikes won in this war. */
  wins: number;
  /** Beaten, they have sued for peace and wait for your terms (systems/ownSect.ts, takeTerms). */
  suing?: boolean;
}

/** Something a disciple has asked of you (data/sectLife.ts), waiting on your answer. */
export interface SectRequest {
  kind: 'bottleneck' | 'cores' | 'quarrel' | 'leave';
  uid: number;
  /** The other party to a quarrel. */
  other: number | null;
  itemId: string | null;
  qty: number;
  /** Which quarrel, or which relative. */
  topic: number;
  /** The day it is taken as no. */
  expiresDay: number;
}

export interface OwnSectState {
  founded: boolean;
  name: string;
  alignment: Alignment;
  specialty: string;
  foundedAt: number;
  halls: Record<string, number>;
  /** Times the grounds have been expanded (data/ownSect.ts, MAX_GROUNDS): halls rise higher, disciples climb further. */
  grounds: number;
  /** Whether newcomers are taken in. Closed, nobody new comes up the mountain (deviantMAC). */
  gateOpen: boolean;
  /** The last in-game day a banquet was held for the sect, or -1 (XjoeCZ). */
  banquetDay: number;
  /** The last in-game day the sect's own tournament was held, or -1, and how many it has held (Dekar Light). */
  tournamentDay: number;
  tournaments: number;
  /** Lectures given while leading it (systems/immortal.ts), each a little renown, to a point. */
  lectures: number;
  /** The in-game day the sect was disbanded, or -1: a season must pass before founding again (El). */
  disbandedDay: number;
  disciples: DiscipleState[];
  nextDiscipleUid: number;
  reputation: number;
  /** Stones and materials waiting to be collected. */
  pending: { stones: number; items: Record<string, number> };
  /** What the sect earns goes straight to your ring, with no Collect to press (the owner, 2026-11-29). */
  autoCollect: boolean;
  /** Absolute in-game day already paid out, so offline catch-up knows how many days it owes. */
  incomeDay: number;
  /**
   * The core tier the Beast Garden herds (Inirlan; roadmap stage 66), at or below the sect's band's:
   * twice as many for each tier lower. Missing herds the band's own.
   */
  herdCore?: number;
  recruitDays: number;
  raidDays: number;
  raidsWon: number;
  raidsLost: number;
  /** The last raid, kept so the player sees what happened. */
  lastRaid: { at: number; won: boolean; text: string } | null;
  /** A raid on the road to the gate, to be met in person or left to the gate (systems/raid.ts). */
  raid: IncomingRaid | null;
  /** Something a disciple has asked of you, if anyone is waiting on an answer. */
  request: SectRequest | null;
  /** How each of the six old sects stands with yours (systems/diplomacy.ts), by sect id. Filled as needed. */
  relations: Record<string, SectRelation>;
  /** Old sects that have submitted to yours as the price of peace (systems/ownSect.ts, takeTerms): their founder's trial and library are open to you. */
  submitted: string[];
  /** The month you last called an elite disciple from each sect that submitted (systems/ownSect.ts, takeElite). */
  eliteMonth: Record<string, number>;
  /** The weakest root your gate takes in; those below are turned away (Duty list, O_foR_LiL_olD). Null: anyone. */
  gateRoot: RootGrade | null;
  /** Outer disciples, a headcount in bands (data/lowerRealms.ts, OUTER_BANDS). */
  outer: number[];
  /** Lower realms taken (systems/lowerRealms.ts), and the day of the last campaign (-1: none). */
  conquered: number;
  campaignDay: number;
  /** Bouts against other players' sects (systems/sectBouts.ts): the date of the last, and the record. */
  bouts: { date: string; wins: number; losses: number } | null;
  log: { at: number; text: string }[];
}

/**
 * A raiding party on its way (Roadmap stage 3). Its strength is rolled when it is sighted, so
 * meeting it changes only how much of it reaches the gate, not how strong it was.
 */
export interface IncomingRaid {
  /** The old sect that sent it. */
  from: string;
  /** Its strength against the gate, swing included. */
  attack: number;
  /** How many come up the road; each one cut down takes its share off the attack. */
  party: number;
  /** The rank its cultivators stand at: yours, when it was sighted. */
  realm: number;
  /** World seconds when it reaches the gate. Unmet by then, the gate meets it alone. */
  dueAt: number;
  /** Met in person: when the fight ends whatever happens (world seconds), or null if not met. */
  endsAt: number | null;
  /** Raiders cut down so far, and which (by place in the party), so none falls twice. */
  cut: number[];
  /** The elder of that sect who leads it (data/sectElders.ts), if one does. */
  leader?: string | null;
}

export interface AuctionLotState {
  uid: number;
  kind: 'item' | 'treasure';
  defId: string;
  qty: number;
  /** The standing bid, and who holds it. */
  bid: number;
  leader: string | null;
  /** Bidder ids still in the room for this lot, with the purse each brought. */
  rivals: { id: string; purse: number; interest: number; out: boolean }[];
  settled: boolean;
  /** Set once the hammer falls, for the player to read. */
  outcome: string | null;
  /** You bid on it (One More Bid reads a lot you lost). */
  youBid?: boolean;
  /** One More Bid's second seller: the same goods at their opening price, nobody else in the room. */
  second?: boolean;
  /** One More Bid: a second seller's lot held over from the hall before; never held again. */
  reserved?: boolean;
}

export interface ConsignmentState {
  itemId: string;
  qty: number;
  payout: number;
  /** Auction number this was consigned for; it pays out at the next one. */
  readyAt: number;
}

export interface AuctionState {
  /** Auctions held since the world began, used as a stable id for the current board. */
  number: number;
  /** In-game day the current board opened. */
  openedDay: number;
  lots: AuctionLotState[];
  nextLotUid: number;
  consignments: ConsignmentState[];
  /** Standing in the hall. High renown raises prices and attracts the wrong attention. */
  renown: number;
  lotsWon: number;
  totalSpent: number;
  /** Day the next auction opens, so the page can count down. */
  nextDay: number;
  /**
   * The town whose hall holds the current board (data/settlements.ts): the one you stand in when it
   * opens, or the nearest. Null on a board from before halls differed, which any hall may serve.
   */
  townId: string | null;
}

/** What you missed, handed back when the door opens. */
export interface EmergeReportState {
  early: boolean;
  daysServed: number;
  daysOwed: number;
  /** Insight your Daos really took in (review F33), not what the term offered. */
  insight: number;
  /** What the term offered, when some of it could not be taken in (every Dao full at its bottleneck). */
  insightOffered?: number;
  /** Where the insight went, in words ("the Dao of Light, +12.0%"). */
  insightWhere?: string;
  /** Terms this report covers: repeated terms that ended before you looked add up here (review F34). */
  terms?: number;
  missed: string[];
  text: string;
  /** Facing the Wall only: karma when you sat down, and when you stood up. */
  karmaBefore?: number;
  karmaAfter?: number;
}

/** A child of yours (systems/clan.ts). */
export interface ChildState {
  uid: number;
  name: string;
  /** The bloodline whose trait they carry, from birth (data/bodyRoad.ts). */
  trait?: string | null;
  /** How pure it runs in them: half the parent's at birth (roadmap stage 54). */
  traitPurity?: number;
  gender: 'male' | 'female';
  grade: RootGrade;
  elements: BaseElement[];
  /** The in-game day they were born. */
  bornDay: number;
  realm: number;
  progress: number;
  /** 0 to 100. */
  closeness: number;
  duty: ChildDuty;
  /** The town they guard, on that duty. */
  guardTown: string | null;
  /** The real dates of their last lesson and the last afternoon together (one of each a day). */
  lessonDate: string | null;
  timeDate: string | null;
  /** The real date of your last gift to them (systems/nurture.ts). */
  giftDate?: string | null;
  /** Whether you have named them yourself. */
  named: boolean;
}

/** A caravan of the clan's trading house on the road. */
export interface CaravanState {
  id: number;
  to: string;
  stake: number;
  size: CaravanSize;
  /** The in-game day it comes home. */
  back: number;
  /** The grown child riding with it, if any. */
  escort: number | null;
  /** It sets out again when it comes home, while a child runs the trading house. Missing is no. */
  again?: boolean;
}

export interface ClanState {
  children: ChildState[];
  expecting: { dueDay: number; partner: string } | null;
  /** The day the youngest was born, or -1. */
  lastBirthDay: number;
  nextUid: number;
  founded: boolean;
  name: string;
  seat: string | null;
  foundedDay: number;
  /** Towns the clan holds; `bought` ones were paid for, and no sect comes to take them back. */
  towns: { id: string; takenDay: number; bought?: boolean }[];
  /** Towns rented for business (systems/clan.ts, rentTown): a caravan's road and their tribute, until a day. */
  leases: { id: string; untilDay: number }[];
  caravans: CaravanState[];
  nextCaravan: number;
  caravansHome: number;
  /** The in-game day each town was last stormed. */
  tryDay: Record<string, number>;
  /** The in-game month the sects last came for their towns, and the last day lived. */
  retakeMonth: number;
  day: number;
}

export function newClan(): ClanState {
  return {
    children: [], expecting: null, lastBirthDay: -1, nextUid: 1, founded: false, name: '', seat: null, foundedDay: -1,
    towns: [], leases: [], caravans: [], nextCaravan: 1, caravansHome: 0, tryDay: {}, retakeMonth: -1, day: -1,
  };
}

export interface PersonalDiscipleState {
  uid: number;
  name: string;
  gender: 'male' | 'female';
  grade: RootGrade;
  realm: number;
  progress: number;
  taughtCount: number;
  takenAt: number;
  /** Which life they bring with them (data/discipleStories.ts). */
  background: string;
  /** 0 to 100: how close they have grown to you (DISCIPLE_TIERS). */
  closeness: number;
  /** Chapters of their story you have read. One opens at each step of closeness. */
  read: number;
  /** What you chose in their last chapter. */
  choice: string | null;
  /** The real date of the last afternoon you spent together (one a day). */
  timeDate: string | null;
  /** The real date of your last gift to them (systems/nurture.ts). */
  giftDate?: string | null;
  /** Of a family line a past life taught (roadmap stage 46): the disciple they descend from. They wait at your door until taken. */
  descendantOf?: string;
  /** Their next breakthrough is prepared by you (roadmap stage 59): it will land finer. */
  prepared?: boolean;
  /** Breakthroughs of theirs you prepared: each makes them grow a little faster. */
  fine?: number;
  /** Comprehension your lessons to them have spent and not yet given back (systems/lineage.ts, teach). */
  given?: number;
}

export interface LineageState {
  masterId: string | null;
  formerMasters: string[];
  lastGuidanceDay: number;
  guidanceCount: number;
  favourUsed: boolean;
  /** Called in but not yet spent on the thing it protects. */
  favourArmed: boolean;
  /** The day lessons last gave more than they cost, and how many did (data/lineage.ts, TEACH_GAINS_A_DAY). */
  lessonGains?: { day: string; n: number };
  disciples: PersonalDiscipleState[];
  candidates: PersonalDiscipleState[];
  candidateDay: number;
  nextUid: number;
  /** The disciple fighting at your side, if any (from the Trusted step). */
  atSide: number | null;
  /** When gifts were last rolled for, in ms: one roll per disciple per real hour since. */
  giftCheckedAt: number;
  /** Your master's acknowledgement (spars won) and favour (tasks done), toward their trial. */
  ack: number;
  favourPts: number;
  /** The last in-game day you sparred, and the last day a task was rolled for. */
  sparDay: number;
  taskDay: number;
  /** What your master has set you to do, if anything. */
  task: MasterTask | null;
  /** Masters whose trial you passed: half of what each gave you is yours for this life. */
  lessons: string[];
  /** The in-game day your disciples last went to the Gathering of Young Talents, or -1. */
  gatheringDay: number;
}

/** A task your master set (data/lineage.ts, MASTER_TASK_LINES). */
export interface MasterTask {
  kind: 'fetch' | 'hunt' | 'visit';
  itemId: string | null;
  qty: number;
  monsterId: string | null;
  /** Kills of the monster when set, so only those after count. */
  since: number;
  regionId: string | null;
  untilDay: number;
  text: string;
}

/** The people you meet (systems/cast.ts): the realm each stood at when last looked at. */
export interface CastState {
  realms: Record<string, number>;
  /** The last in-game day they were looked at. */
  day: number;
  /** What each has done with their own life (data/deeds.ts), newest last, and their feats counted. */
  deeds: Record<string, { day: number; text: string; feat: boolean }[]>;
  feats: Record<string, number>;
  /** The in-game day each will next do something. */
  nextDeed: Record<string, number>;
}

export interface GuInstance {
  uid: number;
  defId: string;
  /** Consecutive in-game days it has gone unfed: dormant from the first, dead at STARVE_DAYS. */
  hungryDays: number;
  /** Times refined upward (data/gu.ts, GU_MAX_GRADE): a rank heavier and stronger each time. */
  grade: number;
  fedTotal: number;
  refinedAt: number;
}

export interface GuState {
  held: GuInstance[];
  nextUid: number;
  lastFedDay: number;
  refined: number;
  starved: number;
  /** The in-game day food was last said to be running low, so it is said once, not every day. */
  warnedDay: number;
}

export interface MapState {
  /** Where you are standing. */
  regionId: string;
  /** Where you are walking to, if anywhere. */
  travellingTo: string | null;
  /** Absolute in-game day you arrive. */
  arrivesOnDay: number;
  /** Absolute in-game day you set out, so the journey's length is the one you began (review F13). */
  departedOnDay?: number;
  visited: string[];
  journeys: number;
  ambushed: number;
  ambushesAvoided: number;
}

/** What you have found walking the regions yourself (docs/SPEC.md (M19), M19.5). */
/**
 * Heaven's lightning, faced in person (Roadmap stage 2, systems/tribulation.ts). Kept in the save
 * so that a storm cannot be escaped by closing the game: one found on load strikes out in full.
 */
export interface StormState {
  /** A Jiaoren's pearl this storm: ready once a warding talisman has been spent, then spent (systems/races.ts). */
  pearl?: 'ready' | 'spent';
  /** A Paper Spirit's inscription fired at this storm's first bolt. */
  paperFired?: boolean;
  /** The realm being broken into, and the breakthrough's chance (it decides a grade on success). */
  target: number;
  chance: number;
  /** Heaven's anger for this storm, rolled once at its start. */
  wrath: number;
  /** The next bolt, from 0. */
  bolt: number;
  hp: number;
  healsUsed: number;
  /** Your Dao companion has already thrown themself in front of one bolt. */
  companionSaved: boolean;
  /** Where you planted your Tribulation Warding Array this storm, if you have. */
  array: { x: number; z: number } | null;
  /** Treasures raised this storm (each once), and the one held up for the next bolt. */
  treasuresUsed: number[];
  raised: number | null;
  bolts: { index: number; damage: number; talisman: boolean; healed: number; hpAfter: number; graze: boolean; companion: boolean; inArray?: boolean; treasure?: string | null }[];
  /** Faced by hand on the Cultivation page (ui/HandStorm.tsx), not out in the walk. */
  byHand?: boolean;
}

export interface WalkState {
  /** Gathering spot ("region:index") to the in-game day it was last picked. */
  picked: Record<string, number>;
  /** Landmarks reached, and secrets found: once each, for good. */
  landmarks: string[];
  secrets: string[];
}

export interface VeinsState {
  /** Vein id to holder: a sect id, or 'you'. Absent means the original holder. */
  held: Record<string, string>;
  lastDay: number;
  lastReclaimDay: number;
  seized: number;
  lost: number;
  defended: number;
  totalStones: number;
}

export interface HeartDemonState {
  trials: number;
  failures: number;
  /** False until the player has read the last report, so a trial is never missed. */
  seen: boolean;
  /** The last trial, kept so the player can read what was said to them. */
  lastReport: {
    passed: boolean;
    realmName: string;
    demons: { id: string; name: string; accusation: string; weight: number }[];
    resolve: number;
    difficulty: number;
    text: string;
  } | null;
}

export interface SteleState {
  lastChallengeDay: number;
  /** A challenge waiting for an answer, if any. */
  pending: { rivalId: string; stake: 'stones' | 'setback' | 'nothing'; atDay: number } | null;
  answered: number;
  refused: number;
  bestRank: number;
  /** The names on the slab, top first ('you' among them). Set by duels, not by cultivation. */
  order: string[];
  /** The day you took first place and have held it since, or -1 (the Martial Stage pass). */
  firstSince: number;
  /** The last month (in-game days / 30) a purse was paid for your place, and the last day checked. */
  purseMonth: number;
  checkedDay: number;
  /** The next round's bouts between rivals, drawn a round ahead so they can be bet on. */
  card: [string, string][];
  /** Your stake on one of them: who fights, who you backed, how much, and their odds when you did. */
  bet: { a: string; b: string; on: string; stones: number; odds: number } | null;
  /** The week (data/sectWar.ts, weekIndex) you last fought the Open Tournament, or -1. */
  openWeek: number;
}

/** Your name on the Upper Slab (data/upperSlab.ts, systems/upperSlab.ts). */
export interface UpperSlabState {
  /** World seconds when it opened to you, or -1. */
  openedAt: number;
  /** Your realm when it opened (Spirit Severing at the least): the names stand relative to it. */
  anchor: number;
  /** How many names stand above yours (0: first). */
  place: number;
  /** Your best place, 1 at the top (99 before it opens). */
  best: number;
  /** Today's challenges: the day, and the names fought. */
  day: number;
  fought: string[];
  /** The last day a name below came up for your place, and the last month a purse was paid. */
  defendDay: number;
  purseMonth: number;
  wins: number;
  losses: number;
}

export interface ResistanceState {
  /** Resistance per pill id, 0 to the cap. */
  byPill: Record<string, number>;
  /** Absolute in-game day resistance last decayed, so time away still fades it. */
  lastDecayDay: number;
  purges: number;
}

/** A named root through one life: which is awake, and the Magma Root's heat. */
export interface RootLifeState {
  /** The named root woken this life, or null. */
  named: string | null;
  /** Magma: steps of heat, the world second the last batch left the forge, and when the next release is ready. */
  heat: number;
  heatAt: number;
  releaseAt: number;
  /** Chaos: stages settled circulating the Five Elements Sutra, the five phases hunted so far (0 to 5), and meditation toward the next point of tempering. */
  sutraStages: number;
  phases: number;
  temperSec: number;
  /** Yin–Yang Twin: stages settled under a fire and under a water method; the side meditated on now and for how long; the side leant to, and the world second the lean ends after changing sides (0: holds while you stay). */
  fireStage: boolean;
  waterStage: boolean;
  twinSide: 'fire' | 'water' | null;
  twinSec: number;
  lean: 'fire' | 'water' | null;
  leanUntil: number;
  /** Worldseed: the world bound (a world key), and the world second its last delivery was counted from. */
  seedWorld: string | null;
  seedAt: number;
  /** Void: qi banked from won fights, for a cast your own qi cannot pay. */
  voidQi: number;
  /** Emberheart: heat 0-100, when it was last counted, and whether it gives now; the Salamander King beaten for its deed. */
  emberHeat: number;
  emberAt: number;
  emberBand: boolean;
  salamander: boolean;
  /** Mountain Marrow: the region stayed in, its level and when the level was last counted. */
  marrowRegion: string | null;
  marrowLevel: number;
  marrowAt: number;
  /** Jadevine: harvests of each crop for its deed; the world day and seconds of qi fed that day. */
  vine: Record<string, number>;
  vineDay: number;
  vineUsed: number;
  /** Black Iron: heavy blows taken in Mountain for its deed, and the vitality stored. */
  ironBlows: number;
  ironStore: number;
  /** Tidal: seconds meditated without break under the Moon-Tide Classic, when last counted, and the tide's half now (-1 unknown). */
  tideSec: number;
  tideAt: number;
  tidePhase: number;
  /** Steam Veil: fights won with Steam made, for its deed. Mirror Lake: wins over a boss or named foe after its heavy blow. Withered Spring: the world day and seconds of qi fed that day. */
  steamWins: number;
  mirrorWins: number;
  springDay: number;
  springUsed: number;
  /** Returning Origin: the element carried back. Starfall: the constellation chosen, when it answers, and whether it does now. Karmic Thread: a kept thread's end, a broken one, and whether a kept one gives now. Yellow Springs: its stacks. */
  originEl: string | null;
  star: string | null;
  starAt: number;
  starLit: boolean;
  threadUntil: number;
  threadBroken: boolean;
  threadLit: boolean;
  yellowStacks: number;
}

/** A life's named-root state at its beginning, a fresh object each time. */
export function rootLifeStart(): RootLifeState {
  return {
    named: null, heat: 0, heatAt: 0, releaseAt: 0, sutraStages: 0, phases: 0, temperSec: 0,
    fireStage: false, waterStage: false, twinSide: null, twinSec: 0, lean: null, leanUntil: 0, seedWorld: null, seedAt: 0, voidQi: 0, emberHeat: 0, emberAt: -1, emberBand: false, salamander: false, marrowRegion: null, marrowLevel: 0, marrowAt: 0, vine: {}, vineDay: -1, vineUsed: 0, ironBlows: 0, ironStore: 0, tideSec: 0, tideAt: 0, tidePhase: -1, steamWins: 0, mirrorWins: 0, springDay: -1, springUsed: 0, originEl: null, star: null, starAt: 0, starLit: false, threadUntil: 0, threadBroken: false, threadLit: false, yellowStacks: 0,
  };
}

/** The found races' own state through one life (data/races.ts, RACE_NUMBERS; systems/races.ts). */
/** A life's found-race state at its beginning (roadmap stage 63), a fresh object each time. */
export function raceLifeStart(): RaceLifeState {
  return {
    sense: 0, senseDay: '', senseToday: 0, embersBurntAt: null, packmate: null, bond: 0,
    rootedPlot: null, rootedWhole: false, stoneOre: null, pearls: 0, pearlAt: 0, pearlsForStorms: false,
    swarm: { tend: null, scout: null, fight: false },
    dragonForBosses: false, rehearsed: null, rehearsedReady: false, inscribed: null, vessel: null, vesselStep: 0,
  };
}

export interface RaceLifeState {
  /** Ghost: Spiritual Sense built by soul arts this life, and how much on the day `senseDay` (a local date key). */
  sense: number;
  senseDay: string;
  senseToday: number;
  /** Phoenixkin: world seconds when the ember feathers last burned, or null while they are grown. */
  embersBurntAt: number | null;
  /** Beastkin: the uid of the beast that is your packmate, and foes slain together since it became one. */
  packmate: number | null;
  bond: number;
  /** Verdant: the field you are rooted in, or null, and whether its crop has grown wholly while rooted. */
  rootedPlot: number | null;
  rootedWhole: boolean;
  /** Stoneborn: ore held in the body until the Body Road stage ends. */
  stoneOre: { itemId: string; qty: number } | null;
  /** Jiaoren: pearls counted at `pearlAt` (world seconds); more form from then. Kept for storms only when set. */
  pearls: number;
  pearlAt: number;
  pearlsForStorms: boolean;
  /** Gu Spirit: the swarm's shares away: the Gu it tends (uid), the hunting ground it scouts, and whether it fights. */
  swarm: { tend: number | null; scout: string | null; fight: boolean };
  /** Dragonkin: keep a full pearl for a boss rather than the next attack art. */
  dragonForBosses: boolean;
  /** Dreamborn: the art rehearsed, and whether a seclusion served has readied it. */
  rehearsed: string | null;
  rehearsedReady: boolean;
  /** Paper Spirit: the talisman inscribed on the body and what sets it off. */
  inscribed: { itemId: string; trigger: PaperTrigger } | null;
  /** Awakened Artifact: the vessel chosen this life and its reforging steps. */
  vessel: VesselKind | null;
  vesselStep: number;
}

export type PaperTrigger = 'low' | 'boss' | 'soul' | 'storm';
export type VesselKind = 'sword' | 'bell' | 'mirror' | 'cauldron';

export interface SenseState {
  /** Points bought by tempering, which persist. */
  tempered: number;
  temperCount: number;
}

export interface SeclusionState {
  /** Null when the door is open. */
  termId: string | null;
  startedDay: number;
  /** The world second the door was sealed, so a term runs its full length (review F32). */
  startedWorldSec?: number;
  startedAt: number;
  /** Things that happened while you were sealed in, in the order they happened. */
  missed: string[];
  lastTickDay: number;
  /** Set when a term completes on its own, so the player is told rather than just finding out. */
  pendingReport?: EmergeReportState | null;
  /** Facing the Wall (data/seclusion.ts): its length, and the karma you sat down with. */
  wall?: { days: number; karma: number } | null;
  /** What the term is for (data/seclusion.ts): insight, or qi alone. */
  focus: SeclusionFocus;
  /** The Dao the term's insight goes to; null for your best Dao that can still learn. */
  daoId: DaoId | null;
  /** Seal the same term again as soon as one ends. Kept from term to term. */
  repeat: boolean;
  /** Days into the term (counted from its start) when moments are still to come. */
  momentDays: number[];
  /** A moment behind the door waiting on your answer, and the day it passes unanswered. */
  moment: { kind: MomentKind; expiresDay: number } | null;
}

export interface StoryState {
  /** Drawn when the cultivator is made. Null only for a save from before the story, until it loads. */
  origin: OriginId | null;
  /** Beats told, in the order they were told. */
  seen: string[];
  /** Beats due and waiting to be shown, first first. */
  queue: string[];
  /** Beat id to the choice made there. */
  choices: Record<string, string>;
  /** The world this life was born into: under the seal (null), or after the story was ended. */
  world: 'open' | 'throne' | null;
  /** Put aside until the player opens it again: no scene comes up on its own meanwhile (inirlan). */
  aside: boolean;
  /**
   * Beats counted as seen without ever being shown (climbed past, or behind a save from before the
   * story), kept apart so the Codex can offer them to read (roadmap stage 45). Reading one removes it.
   */
  passed: string[];
  /** Who from the story travels with you now (data/travellers.ts), as last said in the Chronicle. */
  company: string[];
  /** Travellers you parted ways with before their road ended. They do not come back in this life. */
  parted: string[];
  /** Lines said on the road so far, and the world day of the last one. */
  talks: number;
  talkDay: number;
  /** Scenes played in this life (data/storyPlay.ts) and how they went (roadmap stage 45, release 3). */
  played: Record<string, 'good' | 'poor'>;
  /** Choices taken by the way a finished route opened (roadmap stage 64), beat id to route. Optional (save 158). */
  earned?: Record<string, import('../data/routes').RouteId>;
  /**
   * Who the cultivator was when each scene was told (the story rework, save 165): their name, sect and
   * Dao companion, so a replay reads as it happened. Absent for scenes told before it was kept.
   */
  at?: Record<string, StoryAt>;
}

/** A scene's moment, kept when it was told (StoryState.at). */
export interface StoryAt {
  name: string;
  sect: string | null;
  partner: string | null;
}

export interface GameState {
  version: number;
  /**
   * Set when the save's checksum did not match its contents on load — that is, when the file was
   * edited outside the game. See `src/engine/save.ts`. Play is untouched; the one consequence is that
   * this cultivator cannot stand on the public boards (systems/heavenlyRanking.ts, rankingIneligible).
   */
  edited?: boolean;
  created: boolean;
  rng: RngState;
  createdAt: number;
  lastUpdate: number;
  playSec: number;
  player: PlayerState;
  circulation: CirculationState;
  gates: GateState;
  daos: Record<DaoId, DaoProgress>;
  /** The Dao to move on to when the one being contemplated fills or clouds (Dao page); null: back to meditation. */
  /** The Daos to contemplate in turn when the one you are on fills or clouds, first first (DAO_QUEUE_MAX). */
  daoQueue: DaoId[];
  /** Break the early Dao levels through by themselves at this chance or better (data/daos.ts, DAO_AUTO_MAX_LEVEL); 0: off. */
  daoAuto: number;
  /** A Riddle of the Dao under way or just finished (systems/daoRiddle.ts, roadmap stage 54). */
  daoRiddle: RiddleState | null;
  /** The real date of the last riddle answered for yourself. */
  daoRiddleDate: string | null;
  /** The real date each companion or rival was last debated, by id. */
  debated: Record<string, string>;
  /** Crafts, fights and timed activities to do in turn, first first (systems/activityQueue.ts). */
  activityQueue: QueueJob[];
  /** What you do when nothing is scheduled: the default activity (systems/activityQueue.ts). */
  idleActivity: IdleActivity;
  /** Named sets of gear and belt to change into at once (systems/presets.ts). */
  gearSets: GearSet[];
  /** Queue routines kept under a name (systems/routines.ts, roadmap stage 52). */
  routines: Routine[];
  /** The last craft and fight you queued, for Again and the repeat key; `last` is the newer. */
  lastJobs: { craft: RoutineJob | null; fight: RoutineJob | null; last: 'craft' | 'fight' | null };
  /** What you had on before wearing a set for an activity, for Put back; cleared once it is put back. */
  gearBefore: { name: string; set: GearSet } | null;
  /** Low-stock suggestions (systems/routines.ts). */
  restock: RestockRule[];
  /** The pills ticked for the next breakthrough, kept while you go and make one (roadmap stage 52). */
  breakthroughPicks: string[];
  /** Each profession's last recipe and amount in its queue adder, so it opens as you left it. */
  lastRecipe: Record<string, { actionId: string; mode: 'times' | 'until' | 'make'; qty: number; keep: number }>;
  /** Openings you asked to be reminded of while the game is closed (systems/reminders.ts, roadmap stage 52). */
  remindMe: { key: string; title: string; at: number }[];
  /** Standing answers to prompts that keep coming back (systems/standing.ts, roadmap stage 52). */
  standing: Record<string, string>;
  /** Things you are working toward, shown in the sidebar (systems/presets.ts). */
  goals: Goal[];
  /**
   * Things marked as favourites, so they stay at the top of their lists (roadmap stage 40, Haru):
   * `item:<id>` (the ring, the market, the restaurant, pills), `recipe:<action>`, `beast:<uid>`,
   * `companion:<id>`.
   */
  favourites: string[];
  /** The unique Dao chosen this life, fused from two Daos at level 9 (data/daos.ts). */
  /** `name`: what you call it, given at Dao Ancestor (systems/createdArts.ts, nameOwnDao). */
  uniqueDao: { id: string | null; level: number; percent: number; epiphany: boolean; confusionSec: number; name?: string };
  opportunities: OpportunityState;
  sect: SectState;
  rivals: Record<string, RivalState>;
  secretRealms: SecretRealmsState;
  worldBoss: WorldBossState;
  sectWar: SectWarState;
  physique: PhysiqueState;
  crafting: CraftingState;
  refinement: Record<EquipSlot, number>;
  /** Enchanting's glyphs, socket by socket, on each gear slot (systems/enchanting.ts). */
  enchantments: Record<GlyphHolder, (string | null)[]>;
  /** Your natal treasure (systems/natal.ts): the piece bound to you, and the realm it is tempered to. */
  natal: { itemId: string | null; realm: number };
  /** The natal treasures opened by realm trials (systems/trials.ts, bondsOpen). */
  natalExtra: { itemId: string | null; realm: number }[];
  /** The level of the player-run sect hall you belong to, as last read from the server; 0 for none. */
  hallLevel: number;
  /** Realm trials passed in this life, by realm (data/trials.ts). */
  trials: { done: number[] };
  /**
   * A curse from above (data/curses.ts, systems/curse.ts): which, the day it came, the step of the
   * quest to lift it (0 hunt, 1 offer cores, 2 face the caster), the kills when the hunt began, and
   * the day you last faced the caster.
   */
  curse: { id: CurseId; since: number; step: number; base: number; tryDay: number } | null;
  /** The Proving Grounds (systems/challenges.ts): by realm, clears and the day last faced. */
  challenges?: Record<number, { cleared: number; day?: number }>;
  /** The in-game month last rolled for one, or -1. */
  curseMonth: number;
  /**
   * Festivals of the calendar (systems/festivals.ts): the festival years announced and kept (as
   * "lantern-2027"), the day number each festival's rite was last kept, the lantern riddles read
   * today and lately, and the festivals whose keepsake you hold.
   */
  /**
   * Your family and clan (systems/clan.ts): the children you raise with your Dao companion, the clan
   * they grow into, its seat, the towns it holds and its trading house's caravans.
   */
  clan: ClanState;
  /**
   * Playing with others (systems/heavenlyRanking.ts): whether this cultivator has chosen to be on
   * the Heavenly Ranking, the real date each other cultivator was last fought, and the gifts from
   * friends opened today (systems/gifts.ts), and the server receipts this save has already paid
   * (systems/receipts.ts), newest last, so a reward handed back again is never paid twice.
   */
  online: {
    ranked: boolean;
    duels: Record<string, string>;
    gifts: { day: string; opened: number };
    receipts: number[];
    /**
     * The highest realm reached in each sect week the realm rose (`2026-49`), so a sect or Calamity
     * share is worth the realm it was earned at (systems/weekRealm.ts, fair-play audit F8). Absent in
     * older saves, which value shares at the realm held now until the first rise.
     */
    weekRealm?: Record<string, number>;
  };
  /**
   * What the realms past Dao Ancestor have of their own (systems/beyond.ts): the Daos seated on the
   * Dao Throne and the day it was last seated, and your Supreme Dao and how far past the last level;
   * whether the next storm is struck back at, what this life's fate was rewritten in, and the day
   * you last stepped outside time; the meditation toward the next wisp of primordial qi, how far
   * each place you wear gear is tempered in it, and the secret realm you shaped; the days your
   * universe last sent tribute and you last faced the Chaos Tribulation, how many times it has
   * tempered you, and how full the Origin Well is (seconds of filling); the principles rewritten and
   * the day they were, and the day an epoch was last unmade and remade; and the day you last
   * crossed into a friend's universe.
   */
  beyond: {
    throne: DaoId[];
    throneDay: string;
    supreme: DaoId | null;
    supremeLevel: number;
    defy: boolean;
    fateRewritten: 'race' | 'root' | 'physique' | null;
    timeDay: string;
    condenseSec: number;
    forged: Partial<Record<EquipSlot, number>>;
    ownRealm: { name: string; monsters: string[]; guardian: string; floors: number } | null;
    tributeDay: string;
    stormDay: string;
    chaosTempered: number;
    wellSec: number;
    principles: string[];
    principleDay: string;
    remakeDay: string;
    acrossDay: string;
    /** The Path Beyond the Dao (systems/beyondPath.ts): the walk in the gaps, today's and the furthest. */
    voidDay: string;
    voidWalk: { depth: number; stones: number; items: number } | null;
    voidBest: number;
    /** The pact an Abyssal Origin has sworn, and the day they last swore one. */
    pact: string | null;
    pactDay: string;
    /** The rule an Unbound Existence has untied, and the day they last did. */
    unbound: 'technique' | 'treasure' | 'companion' | null;
    unboundDay: string;
    /** The being made Beyond Creation, and the parts it has been given. */
    being: { name: string; icon: string; parts: string[] } | null;
    /** The Unwritten: the thing that may yet be struck out, and whether this life has struck one. */
    lastFailure: { kind: string; cultivation: number; daoHeart: number; stability: number; phase: string } | null;
    unwritten: boolean;
    /** True Eternity's ladder: the rung you stand on, and the day a rung last beat you. */
    ladder: { rung: number; shutDay: string };
  };
  /**
   * What the immortal realms have of their own (systems/immortal.ts): the day of the rifts and the
   * ones you have been through, your avatar's work, and the day you last lectured; your cave
   * heaven's level and the day it last grew, the day you last pulled a karmic thread, your Laws,
   * and the day your golden body last held; your territory, your retinue (each guard's name and
   * when they rode out, -1 at your side), the day of your last edict, and your own art and when it
   * was written.
   */
  immortal: {
    riftDay: string;
    riftsDone: string[];
    avatar: { actionId: string | null; progressSec: number };
    lectureDay: string;
    caveHeaven: number;
    caveDay: string;
    threadDay: string;
    laws: [DaoId, DaoId][];
    goldenDay: string;
    territory: { regionId: string | null; tributeDay: string; answeredDay: string; plunderedUntil: string };
    retinue: { name: string; campaignAt: number }[];
    edictDay: string;
    art: { name: string; daos: DaoId[] } | null;
    artAt: number;
  };
  festivals: {
    seen: string[];
    kept: string[];
    rite: Partial<Record<FestivalId, number>>;
    riddles: { day: number; done: number; seen: string[] };
    keepsakes: FestivalId[];
  };
  talismanBelt: (string | null)[];
  /** Craft unions (roadmap stage 58, systems/unions.ts): membership, the hallmark and the year last passed, by craft. */
  /** Fishing (roadmap stage 58, systems/fishing.ts): what each water and bait has given, and the pond in the Spirit Spring room. */
  fishing?: { book: Record<string, string[]>; pond: { fishId: string; count: number; lastSec: number } | null };
  unions?: Partial<Record<SkillId, { joined: boolean; hallmark: boolean; passedYear: number | null }>>;
  /** Pills and talismans taken again as their bonus runs out while you meditate (systems/autoBuffs.ts). */
  autoBuffs: string[];
  /**
   * A kept-up pill's resistance cutoff (systems/autoBuffs.ts): stop taking it once your body's resistance
   * reaches `at`, and stay stopped (`paused`) until it answers the pill at full potency again. Saved, so
   * a pause survives a reload. No entry: kept up as before, to the resistance cap.
   */
  autoBuffPause: Record<string, { at: number; paused: boolean }>;
  /** Casts per technique, driving mastery tiers. */
  techniqueMastery: Record<string, number>;
  dungeonRecords: Record<string, DungeonRecord>;
  formations: FormationState;
  /** byproduct: when the Beast Pen and Spirit Spring last gave their fertiliser (roadmap stage 58, systems/garden.ts). */
  farming: { plots: PlotState[]; auto: boolean; byproduct?: { manureAt: number; siltAt: number } };
  abode: AbodeState;
  beasts: BeastsState;
  puppets: PuppetsState;
  divination: DivinationState;
  /** Heaven's Will (systems/heavensWill.ts): the tides in force, and which the map and Heaven's Calendar have shown. */
  heaven: HeavenState;
  legacy: LegacyState;
  /** Today's buried caches already dug up (systems/caches.ts): reset by a new day. */
  caches: { day: number; dug: string[] };
  /** What was taken from the Tally Exchange this week: one of each thing on the shelf. */
  exchange: { week: number; bought: string[] };
  codex: CodexState;
  companions: CompanionsState;
  treasures: TreasureState;
  /** Supreme Inheritance Arts and the Nine Sages (systems/supreme.ts). */
  supreme: {
    owned: Record<string, { stage: number; mastery: number }>;
    belted: string | null;
    /** Trials under way: the step reached, and when the guardian last turned you away (real ms). */
    trials: Record<string, { step: number; lastFailAt: number }>;
  };
  ownSect: OwnSectState;
  auction: AuctionState;
  seclusion: SeclusionState;
  sense: SenseState;
  /** What a found race keeps through this life (roadmap stage 63, systems/races.ts). Starts empty each life. */
  raceLife: RaceLifeState;
  /** The named root woken this life and what it holds (data/namedRoots.ts, systems/namedRoots.ts). Starts empty each life. */
  rootLife: RootLifeState;
  resistance: ResistanceState;
  stele: SteleState;
  upperSlab: UpperSlabState;
  cast: CastState;
  heartDemon: HeartDemonState;
  veins: VeinsState;
  map: MapState;
  walk: WalkState;
  /** Books read, people who know them, places looked into (systems/known.ts). */
  known: KnownState;
  /** What stands somewhere and waits for them, and the small house and the boat of the Steam world (systems/kept.ts). */
  kept: KeptState;
  gu: GuState;
  lineage: LineageState;
  /** A tribulation being faced in person in the walk (systems/tribulation.ts), or null. */
  storm: StormState | null;
  /** What Dao abilities keep between fights, this life (systems/daoAbilities.ts). */
  daoPowers: {
    /** Seconds of fighting left before each can act again. */
    cooldowns: Record<string, number>;
    /** Bolts you came through in your last storm. */
    stormBolts: number;
    painted: string | null;
    paintDay: number;
    paintSec: number;
    /** No Master's gathering job, and how far along it. */
    side: string | null;
    sideSec: number;
    /** The band of the day the sun and moon were last told about. */
    clock: string;
    stepDay: string;
    stepUsed: number;
    starDay: string;
    magmaDay: string;
    readDay: string;
    fateDay: string;
    fateUsed: number;
  };
  /** What you have bought from each travelling merchant on their current visit (systems/merchants.ts). */
  /**
   * The merchants' standing order for an immortal material (stage 66, systems/standingOrder.ts). Days
   * are world days (worldSec / DAY_REAL_SEC). `paidTo` is the first day not paid for; `deliveredTo`
   * the first day not yet delivered, so a reload at a boundary never brings or charges a day twice.
   * `ends` once cancelled: nothing more is charged, and the paid days still come. `lapsed` when a
   * month could not be paid. Absent: no order (save 158, optional).
   */
  /**
   * The Arena on the Martial Stage (stage 66, systems/arena.ts): the trials tried on `day` (the daily
   * date), the Gauntlet's best run, and trials come through whole. Absent until first entered (save 158).
   */
  arena?: { day: string; tried: string[]; best: number; gauntlets: number; wards: number };
  standingOrder?: { itemId: string; paidTo: number; deliveredTo: number; ends?: boolean; lapsed?: boolean };
  /** This life's routes (roadmap stage 64, systems/routes.ts). A new life starts with none. Optional (save 158). */
  routes?: Partial<Record<import('../data/routes').RouteId, RouteRun>>;
  merchants: Record<string, { visit: number; bought: string[]; /** The realm this visit's stall was laid out at (absent in older saves: the realm you have now). */ realm?: number }>;
  time: TimeState;
  daily: DailyState;
  tutorial: TutorialState;
  spiritStones: number;
  /** The last day of spirit stones in and out, an hour at a time (earnStones, spendStones). */
  ledger: StoneLedgerHour[];
  bank: Record<string, number>;
  /** Items the player has marked as junk, sold together at a market (systems/settlement.ts). */
  junk: string[];
  /**
   * Items locked in the ring, by their plain id so every grade is held (a player's ask: so nothing
   * is sold by a slip among similar names). A locked thing cannot be sold, marked as junk or
   * consigned until it is unlocked.
   */
  locked: string[];
  /** Soul cultivation (data/soul.ts, systems/soul.ts): rank 0 until the soul first wakes. */
  soul: SoulState;
  /** Soul Energy in the hunt by hand (systems/hunt.ts): what it held, and when (real ms). */
  handSoul?: { energy: number; at: number };
  /** How far this device's clock was put back and has not come forward again, in ms (game.ts, clockSteps). */
  clockDebtMs?: number;
  /** In a season: when the last foe felled by hand was paid for, in ms (systems/hunt.ts, handPace). */
  handPaidTo?: number;
  /** In a season: when each technique cast by hand may be cast again, in ms (systems/hunt.ts). Only those still waiting. */
  handArtAt?: Record<string, number>;
  /**
   * In a season: how much play may still arrive late, in ms, and when that was counted (server's clock).
   * Missing is the whole allowance (rankedAscent.ts, LATE_PLAY_MS).
   */
  seasonLate?: { leftMs: number; at: number };
  /** The body method held (data/bodyMethods.ts), a learned body refinement art. */
  bodyMethod: string | null;
  /** The Body Road (data/bodyRoad.ts): body realms, Skin Tempering to Dao Body. */
  bodyRoad: BodyRoadState;
  /** Invasions (data/invasions.ts): the town besieged now, the ones fallen, and when the next comes (real ms). */
  invasion: {
    active: { kind: 'beasts' | 'demons'; townId: string; regionId: string; force: string[]; startedAt: number; endsAt: number } | null;
    /** The next one, seen gathering in a land a road away before it marches (roadmap stage 57). */
    coming?: { kind: 'beasts' | 'demons'; townId: string; from: string } | null;
    nextAt: number;
    fallen: Record<string, number>;
    repelled: number;
    lost: number;
    /** A combat puppet posted as gate warden (systems/invasion.ts): it meets a siege nobody went out to. */
    guard: string | null;
  };
  /** Terrors, teahouse rumours and the request board (roadmap stage 57, systems/wilds.ts). This life's. */
  wilds: WildsState;
  /** Rough stones bought, masters waited on, the Ghost Market and the arena (roadmap stage 57, Release 3). This life's. */
  finds: FindsState;
  /** A throne, a town of your own and an inner world (roadmap stage 57, Release 4, systems/arcs.ts). This life's. */
  arcs: ArcsState;
  /** Natures, hearts won, favours owed and who is held back (roadmap stage 60, systems/natures.ts). This life's. */
  natures: NaturesState;
  circle: CircleState;
  renown: RenownState;
  /** Reactions and combos found (roadmap stage 61). Kept for every later life. */
  fights: FightsState;
  /** Fight a foe below your realm at its measure (roadmap stage 61, Release 2): more insight, a rarer drop. */
  holdBack: boolean;
  /** Refining a Foundation or Golden Core a grade higher (systems/dantianRefining.ts). */
  dantianWork: { target: 'foundation' | 'core' | null; progress: number; retryAt: number };
  /** The story (data/story.ts, systems/story.ts): this life's origin, what has been told, and the choices made. */
  story: StoryState;
  equipment: Record<EquipSlot, string | null>;
  skills: Record<SkillId, { xp: number; comprehension: Record<string, number> }>;
  paths: Record<PathId, { xp: number }>;
  buffs: Buff[];
  action: ActionState | null;
  combat: CombatState | null;
  /**
   * The pill or food taken in a fight when health falls below a share of it. `heldDay`: the last
   * in-game day it held off for toxicity and said so (systems/combat.ts, autoHealHolds), -1 never.
   */
  autoHeal: { itemId: string | null; thresholdPct: number; heldDay: number };
  /** The last fight lost, and why, until it is read (Combat page). */
  lastDefeat: DefeatReport | null;
  /** What this life will be remembered by (roadmap stage 46, systems/lifeMarks.ts). */
  lifeMarks: LifeMarks;
  /** Each weapon's deeds this life, by item id, and the names they earned. */
  weaponDeeds: Record<string, WeaponDeeds>;
  /**
   * The lords of each realm answered this life (roadmap stage 46, systems/lordNod.ts): beaten in a
   * fight, or acknowledged without one by a gift, or by a word that is answered on `readyDay`. A new
   * life starts with none, so each life answers its lords again.
   */
  lordNods: { realm: number; by: 'fight' | 'gift' | 'word'; readyDay: number }[];
  /**
   * Roads opened by rare finds this life (roadmap stage 46, systems/roads.ts): the lost recipes
   * known, the hidden places marked and found, today's glints picked (`region:day`), and the lands
   * where Wayfarer's Rice called a glint, by day.
   */
  roads: { recipes: string[]; revealed: string[]; found: string[]; glints: string[]; riceDay: Record<string, number>; wanderers: string[] };
  /** The Dao your domain is shaped by, if you chose one (systems/domain.ts); else your best (Aprix). */
  domainDao: string | null;
  log: LogEntry[];
  stats: Record<string, number>;
}

export type ModifierTotals = Record<ModifierKey, number>;

/** What systems need from the Game without importing it (avoids circular deps). */
/**
 * One blow in a fight, reported as it happens so the battle screen can show it: the number rising
 * off whoever was hit, the monster lunging, the ink it dissolves into. Nothing in the engine reads
 * these back, and they are never saved.
 */
export type Blow =
  | { kind: 'strike'; by: 'you' | 'ally'; amount: number; crit: boolean; technique?: string; element: CombatElement | null; /** Which ally struck: its icon and name (roadmap stage 56). */ who?: string }
  | { kind: 'miss'; by: 'you' | 'foe'; technique?: string }
  | { kind: 'struck'; amount: number; crit: boolean }
  | { kind: 'kill'; monsterId: string }
  /**
   * An attack about to come (roadmap stage 43): sent a moment before the blow, so the screen can show
   * the wind-up before the impact rather than after it. Shown only; it changes nothing in the fight.
   */
  | { kind: 'windup'; by: 'you' | 'foe' };

export interface GameContext {
  state: GameState;
  mods(): ModifierTotals;
  invalidate(): void;
  log(text: string, kind?: LogKind): void;
  /** Optional: a context that does not show fights (the tests, the balance report) can leave it out. */
  blow?(b: Blow): void;
  /** Optional: true while time away is being caught up, so a thing that is only ever done by hand can refuse. */
  catchingUp?(): boolean;
}

const newDao = (): DaoProgress => ({ level: 0, percent: 0, epiphany: false, confusionSec: 0, banked: 0 });

export function freshArcs(): ArcsState {
  return { town: null, throne: null, pretender: null, nextPretenderDay: -1, inner: { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 } };
}

export function freshFinds(): FindsState {
  return { cut: [], waiting: null, masters: [], refused: {}, ghostBought: [], arenaWeek: -1 };
}

export function freshInheritance(): Inheritance {
  return { graves: [], sealed: null, recipes: [], sectLine: null };
}

export function freshWilds(): WildsState {
  return { terrors: {}, rumours: [], nextRumour: 1, heard: {}, requests: [], boardDone: [] };
}

export function createInitialState(seed: number, now: number): GameState {
  return {
    version: SAVE_VERSION,
    created: false,
    rng: { seed },
    createdAt: now,
    lastUpdate: now,
    playSec: 0,
    player: {
      name: '',
      bio: '',
      profileStatus: null,
      lastRealmChange: null,
      title: null,
      breakthroughLog: [],
      toreDown: false,
      peakDeed: null,
      realmGrade: null,
      scene: null,
      push: null,
      realmPush: 0,
      courting: 0,
      bloodRefining: 'off',
      bloodAt: 0,
      bloodOwed: 0,
      heavenAway: false,
      perfection: null,
      realmPerfect: null,
      enlightenment: { held: null, clock: 0, next: 0, count: 0 },
      capBonus: {},
      coreSteady: null,
      projection: null,
      duty: null,
      masterPrepared: null,
      masterPrepareUsed: false,
      guard: null,
      guardOwed: null,
      guardDay: -1,
      gender: null,
      root: { grade: 'human', elements: [] },
      physique: null,
      sleepingBody: null,
      luck: 50,
      realm: 0,
      stage: 0,
      cultivation: 0,
      ageYears: 16,
      daoHeart: 50,
      karma: 0,
      karmaLog: [],
      race: 'human',
      toxicity: 0,
      hp: 60,
      qi: 20,
      manual: 'basicBreathing',
      learnedManuals: ['basicBreathing'],
      foundationGrade: null,
      coreGrade: null,
      soulStrength: null,
      lightningRefinement: 0,
      deviations: 0,
      learnedTechniques: [],
      loadout: [null, null, null, null],
      secondPath: null,
      secondBelt: [null, null, null],
      gearByPath: {},
      artRules: {},
      loadouts: {
        jian: [null, null, null, null],
        dao: [null, null, null, null],
        gong: [null, null, null, null],
        kuilei: [null, null, null, null],
        hua: [null, null, null, null],
        shu: [null, null, null, null],
        qiang: [null, null, null, null],
        gun: [null, null, null, null],
        bian: [null, null, null, null],
        shan: [null, null, null, null],
        quan: [null, null, null, null],
        soul: [null, null, null, null],
        spell: [null, null, null, null],
        poison: [null, null, null, null],
        formation: [null, null, null, null],
      },
      activePath: 'jian',
      bornWorldSec: 0,
      livedSec: 0,
      lifespanBonus: 0,
      lifeBurned: 0,
      burnPrice: 0,
      longevityPills: {},
      lifespanWarning: 0,
    },
    circulation: {
      phase: 'accumulate',
      stability: 0,
      purity: 50,
      flaws: 0,
      turbulence: 0,
      route: 'microcosmic',
      pace: 'steady',
      opened: ['qihai'],
      openingProgress: {},
      lapProgress: 0,
      resonance: 0,
      guided: [],
    },
    gates: { opened: [], assault: null, refined: {}, refining: null, refineKept: {}, refineLowest: false, failed: {} },
    uniqueDao: { id: null, level: 0, percent: 0, epiphany: false, confusionSec: 0 },
    daos: Object.fromEntries(ALL_DAO_ORDER.map((id) => [id, newDao()])) as Record<DaoId, DaoProgress>,
    daoQueue: [],
    daoAuto: 0,
    daoRiddle: null,
    daoRiddleDate: null,
    debated: {},
    activityQueue: [],
    idleActivity: 'meditate',
    gearSets: [],
    routines: [],
    lastJobs: { craft: null, fight: null, last: null },
    gearBefore: null,
    restock: [],
    breakthroughPicks: [],
    lastRecipe: {},
    remindMe: [],
    standing: {},
    goals: [],
    favourites: [],
    opportunities: { inbox: [], nextUid: 1, record: {}, pending: [] },
    sect: { id: null, rank: 0, contribution: 0, totalContribution: 0, left: [], missions: [], nextMissionUid: 1, nextPostAt: 0, stipendMonth: 0, tournamentDate: '', innerWeek: -1, elderMonth: -1, pavilionFloor: 1, trialDay: -1 },
    rivals: Object.fromEntries(RIVALS.map((r) => [r.id, { relation: 0, wins: 0, losses: 0, setback: 0, lastDuelDay: -1, purse: -1, purseDay: 0, brokenUntilDay: -1, chase: 0, chaseAt: -1, surgeUntilDay: -1, grudge: 0 }])),
    secretRealms: { entered: {}, run: null, bestFloor: {}, clears: {} },
    worldBoss: { bossId: null, hp: 0, maxHp: 0, spawnedAt: 0, lastWorldTick: 0, playerDamage: 0, attemptsDate: '', attempts: 0, slainAt: null, claimed: true, kills: 0 },
    sectWar: { week: -1, weekMerit: 0, date: '', battles: 0, wins: 0, totalMerit: 0, bestRealm: -1 },
    physique: { learned: [], bodies: [], focus: null, fused: null, fusedGrade: 3, next: null, ascent: { target: null, progress: 0, history: [] }, autoEat: { itemId: null, thresholdPct: 50 } },
    crafting: { furnace: null, hammer: null, flame: null, brush: null, compass: null, wok: null, knife: null, axe: null, pickaxe: null, sickle: null, leash: null, board: null, hoe: null, stylus: null, rod: null, fireMode: 'steady', qualityCap: {}, pillStorm: null, masterpieces: [], refined: {} },
    refinement: { weapon: 0, robe: 0, treasure: 0 },
    enchantments: { weapon: [], robe: [], treasure: [], axe: [], pickaxe: [], sickle: [], leash: [], board: [], hoe: [], stylus: [], rod: [] },
    natal: { itemId: null, realm: 0 },
    natalExtra: [{ itemId: null, realm: 0 }, { itemId: null, realm: 0 }],
    trials: { done: [] },
    hallLevel: 0,
    curse: null,
    curseMonth: -1,
    festivals: { seen: [], kept: [], rite: {}, riddles: { day: -1, done: 0, seen: [] }, keepsakes: [] },
    clan: newClan(),
    online: { ranked: false, duels: {}, gifts: { day: '', opened: 0 }, receipts: [] },
    beyond: { throne: [], throneDay: '', supreme: null, supremeLevel: 0, defy: false, fateRewritten: null, timeDay: '', condenseSec: 0, forged: {}, ownRealm: null, tributeDay: '', stormDay: '', chaosTempered: 0, wellSec: 0, principles: [], principleDay: '', remakeDay: '', acrossDay: '', voidDay: '', voidWalk: null, voidBest: 0, pact: null, pactDay: '', unbound: null, unboundDay: '', being: null, lastFailure: null, unwritten: false, ladder: { rung: 0, shutDay: '' } },
    immortal: { riftDay: '', riftsDone: [], avatar: { actionId: null, progressSec: 0 }, lectureDay: '', caveHeaven: 0, caveDay: '', threadDay: '', laws: [], goldenDay: '', territory: { regionId: null, tributeDay: '', answeredDay: '', plunderedUntil: '' }, retinue: [], edictDay: '', art: null, artAt: -1 },
    talismanBelt: [null, null, null],
    autoBuffs: [],
    autoBuffPause: {},
    techniqueMastery: {},
    dungeonRecords: {},
    formations: { slots: Array.from({ length: FORMATION_SLOTS_MAX }, () => null), powered: true, presets: [] },
    farming: {
      plots: Array.from({ length: 6 }, () => ({ crop: null, growthSec: 0, fertilized: false })),
      auto: true,
    },
    abode: { location: 'hollow', rooms: {}, expansions: 0, guard: null, raid: null, nextRaidAt: -1, raidsRepelled: 0, raidsLost: 0, lastRaid: null, placed: {}, layouts: {} },
    beasts: { owned: [], nextUid: 1, incubators: Array.from({ length: MAX_INCUBATORS }, () => null), companions: Array.from({ length: MAX_COMPANIONS }, () => null), pair: null, layouts: [] },
    puppets: { workers: Array.from({ length: WORKER_ROOM }, () => ({ puppet: null, actionId: null, progressSec: 0 })), combat: null, readTreatise: false, extraCombat: [null, null, null] },
    divination: { mansions: {}, rerollDate: '', readings: {} },
    heaven: { tides: [], seen: [], read: [], overcome: [], jealousy: 0, quietSec: 0, huntDueSec: -1, hunt: null, fetters: {} },
    supreme: { owned: {}, belted: null, trials: {} },
    treasures: {
      owned: [],
      nextUid: 1,
      hourglassLevel: 0,
      attuned: Array.from({ length: MAX_TREASURE_SLOTS }, () => null),
      failures: 0,
      leads: [],
      wanted: [],
      veinDay: -1,
    },
    sense: { tempered: 0, temperCount: 0 },
    raceLife: raceLifeStart(),
    rootLife: rootLifeStart(),
    resistance: { byPill: {}, lastDecayDay: -1, purges: 0 },
    stele: { lastChallengeDay: -1, pending: null, answered: 0, refused: 0, bestRank: 99, order: [], firstSince: -1, purseMonth: -1, checkedDay: -1, card: [], bet: null, openWeek: -1 },
    upperSlab: { openedAt: -1, anchor: 5, place: 30, best: 99, day: -1, fought: [], defendDay: -1, purseMonth: -1, wins: 0, losses: 0 },
    cast: { realms: {}, day: -1, deeds: {}, feats: {}, nextDeed: {} },
    heartDemon: { trials: 0, failures: 0, seen: true, lastReport: null },
    gu: { held: [], nextUid: 1, lastFedDay: -1, refined: 0, starved: 0, warnedDay: -1 },
    map: { regionId: HOME_REGION, travellingTo: null, arrivesOnDay: -1, visited: [HOME_REGION], journeys: 0, ambushed: 0, ambushesAvoided: 0 },
    walk: { picked: {}, landmarks: [], secrets: [] },
    known: newKnown(),
    kept: newKept(),
    storm: null,
    daoPowers: { cooldowns: {}, stormBolts: 0, painted: null, paintDay: -1, paintSec: 0, side: null, sideSec: 0, clock: '', stepDay: '', stepUsed: 0, starDay: '', magmaDay: '', readDay: '', fateDay: '', fateUsed: 0 },
    merchants: {},
    veins: { held: {}, lastDay: -1, lastReclaimDay: -1, seized: 0, lost: 0, defended: 0, totalStones: 0 },
    lineage: {
      masterId: null,
      formerMasters: [],
      lastGuidanceDay: -1,
      guidanceCount: 0,
      favourUsed: false,
      favourArmed: false,
      disciples: [],
      candidates: [],
      candidateDay: -1,
      nextUid: 1,
      atSide: null,
      giftCheckedAt: 0,
      ack: 0,
      favourPts: 0,
      sparDay: -1,
      taskDay: -1,
      task: null,
      lessons: [],
      gatheringDay: -1,
    },
    seclusion: { termId: null, startedDay: -1, startedAt: 0, missed: [], lastTickDay: -1, pendingReport: null, focus: 'insight', daoId: null, repeat: false, momentDays: [], moment: null },
    auction: {
      number: 0,
      openedDay: -1,
      lots: [],
      nextLotUid: 1,
      consignments: [],
      renown: 0,
      lotsWon: 0,
      totalSpent: 0,
      nextDay: -1,
      townId: null,
    },
    ownSect: {
      founded: false,
      name: '',
      alignment: 'neutral',
      specialty: '',
      foundedAt: 0,
      halls: {},
      grounds: 0,
      gateOpen: true,
      banquetDay: -1,
      tournamentDay: -1,
      tournaments: 0,
      lectures: 0,
      disbandedDay: -1,
      disciples: [],
      nextDiscipleUid: 1,
      reputation: 0,
      pending: { stones: 0, items: {} },
      autoCollect: false,
      incomeDay: -1,
      recruitDays: 0,
      raidDays: 0,
      raidsWon: 0,
      raidsLost: 0,
      lastRaid: null,
      raid: null,
      request: null,
      relations: {},
      submitted: [],
      eliteMonth: {},
      gateRoot: null,
      outer: [0, 0, 0],
      conquered: 0,
      campaignDay: -1,
      bouts: null,
      log: [],
    },
    caches: { day: -1, dug: [] },
    exchange: { week: -1, bought: [] },
    legacy: { seasonal: false, karmaRings: { merit: 0, sin: 0 }, heavenlyTreasures: [], lives: 0, imprints: 0, totalImprints: 0, perks: {}, achievements: {}, pastLives: [], echoes: [], echoUid: 1, ending: null, highestRealm: 0, lifetime: { turned: 0, furthest: 0, bestClimb: 0 }, echo: null, vow: null, discipline: null, disciplinesKept: {}, seal: null, universe: { epoch: 0, shapes: [], begun: false, hours: 0 }, universe2: { epoch: 0, shapes: [], begun: false, hours: 0 }, nameInDao: null, remembered: { skills: {}, daos: {}, daoProgress: {} }, daoBuild: { combat: [], utility: [] }, clanLine: null, daoTrials: [], secretBodies: [], inheritance: freshInheritance(), daoIdeas: {}, worlds: {}, sanctuaries: [], pinnedWorlds: [], expeditions: [], bodyRoad: { highest: 0, won: [], inheritances: [], practised: [], mastery: {}, bloodline: null, bornTrait: null, purity: {}, founded: null } },
    codex: { items: {}, techniques: {}, beasts: {} },
    companions: { met: [], affinity: {}, giftDate: {}, timeDate: {}, partner: null, bond: 0, vowAt: null, dualCultivation: true, exes: [], tradeDay: {}, bonusPick: [], ask: null, askDay: -1, outing: null, outingDoneDay: -1, lift: {} },
    time: { worldSec: 0, onlineSec: 0, offlineSec: 0, realmSec: {} },
    daily: { date: '', fortune: 0, tasks: [], drawn: true, streak: 1 },
    spiritStones: 0,
    ledger: [],
    bank: {},
    junk: [],
    locked: [],
    soul: newSoulState(),
    bodyMethod: null,
    bodyRoad: newBodyRoad(),
    dantianWork: { target: null, progress: 0, retryAt: 0 },
    invasion: { active: null, coming: null, nextAt: 0, fallen: {}, repelled: 0, lost: 0, guard: null },
    wilds: freshWilds(),
    finds: freshFinds(),
    arcs: freshArcs(),
    natures: freshNatures(),
    circle: freshCircle(),
    renown: freshRenown(),
    fights: freshFights(),
    holdBack: false,
    story: { origin: null, seen: [], queue: [], choices: {}, world: null, aside: false, passed: [], company: [], parted: [], talks: 0, talkDay: 0, played: {}, at: {} },
    equipment: { weapon: null, robe: null, treasure: null },
    skills: {
      herbGathering: { xp: 0, comprehension: {} },
      mining: { xp: 0, comprehension: {} },
      woodcutting: { xp: 0, comprehension: {} },
      alchemy: { xp: 0, comprehension: {} },
      forging: { xp: 0, comprehension: {} },
      talismans: { xp: 0, comprehension: {} },
      formations: { xp: 0, comprehension: {} },
      cuisine: { xp: 0, comprehension: {} },
      farming: { xp: 0, comprehension: {} },
      beastTaming: { xp: 0, comprehension: {} },
      puppetry: { xp: 0, comprehension: {} },
      divination: { xp: 0, comprehension: {} },
      fishing: { xp: 0, comprehension: {} },
      enchanting: { xp: 0, comprehension: {} },
    },
    paths: {
      jian: { xp: 0 }, dao: { xp: 0 }, qiang: { xp: 0 }, gun: { xp: 0 }, bian: { xp: 0 }, shan: { xp: 0 }, quan: { xp: 0 }, gong: { xp: 0 }, kuilei: { xp: 0 }, hua: { xp: 0 }, shu: { xp: 0 },
      soul: { xp: 0 }, spell: { xp: 0 }, poison: { xp: 0 }, formation: { xp: 0 },
    },
    buffs: [],
    action: null,
    combat: null,
    autoHeal: { itemId: null, thresholdPct: 40, heldDay: -1 },
    lastDefeat: null,
    lifeMarks: { firstMaster: null, greatestFoe: null, narrowest: null },
    weaponDeeds: {},
    lordNods: [],
    roads: { recipes: [], revealed: [], found: [], glints: [], riceDay: {}, wanderers: [] },
    domainDao: null,
    log: [],
    stats: {},
    tutorial: { announced: [], seen: [], opened: false, seeded: false, off: false },
  };
}

export function addStat(state: GameState, key: DailyStat | (string & {}), amount = 1): void {
  state.stats[key] = (state.stats[key] ?? 0) + amount;
}

// ── Where the stones go (O_foR_LiL_olD: "some time i lose million without knowing where") ──

/** One hour of the stone ledger, by the world's clock: what came in and went out, by where. */
export interface StoneLedgerHour {
  hour: number;
  earned: Record<string, number>;
  spent: Record<string, number>;
}

/** How many hours the ledger keeps. */
export const LEDGER_HOURS = 24;

function ledgerHour(s: GameState): StoneLedgerHour {
  const hour = Math.floor(s.time.worldSec / 3600);
  s.ledger ??= [];
  let h = s.ledger[s.ledger.length - 1];
  if (!h || h.hour !== hour) {
    h = { hour, earned: {}, spent: {} };
    s.ledger.push(h);
    s.ledger = s.ledger.filter((x) => x.hour > hour - LEDGER_HOURS);
  }
  return h;
}

/** Spirit stones in, and where from, for the ledger. */
export function earnStones(s: GameState, amount: number, kind: string): void {
  // One amount that is not a number would empty the purse at the next load (security audit, 2026-12-22).
  if (!Number.isFinite(amount)) return;
  s.spiritStones += amount;
  if (!amount) return;
  // The richest you ever were, for the record of your deeds (roadmap stage 52).
  if (s.spiritStones > (s.stats.richestStones ?? 0)) s.stats.richestStones = s.spiritStones;
  const h = ledgerHour(s);
  h.earned[kind] = (h.earned[kind] ?? 0) + amount;
}

/** Spirit stones out, and where to. A negative amount is a refund: it comes back off the spending. */
export function spendStones(s: GameState, amount: number, kind: string): void {
  if (!Number.isFinite(amount)) return;
  s.spiritStones -= amount;
  if (!amount) return;
  const h = ledgerHour(s);
  h.spent[kind] = (h.spent[kind] ?? 0) + amount;
}

export function newSoulState(): SoulState {
  return { rank: 0, stage: 0, force: 0, method: null, clarity: 100, deep: false, reserve: 0, owed: 0, anchor: null, answers: {}, shaken: null, incense: false, remnant: false, imprint: null, scoutDay: null, palaceArt: null, worldDay: null };
}
