import type { Modifier } from './types';

// Reincarnation: Dao Imprints and perks. See docs/SPEC.md (M7) §2.

/**
 * Imprints for reaching each realm (cumulative), one per realm of the ladder.
 *
 * This stopped at Spirit Severing when the ladder had six realms, and nobody extended it when the
 * ladder grew to eighteen: a life that ended at Void Refinement or Dao Ancestor earned exactly what
 * one ending at Spirit Severing did. It keeps climbing now, more slowly past the mortal world, so a
 * long first life buys most of the perks (1,269 imprints for every one at full rank) without one
 * life buying all of them.
 */
export const REALM_IMPRINTS = [0, 3, 12, 40, 110, 280, 400, 540, 700, 880, 1080, 1280, 1480, 1680, 1880, 2080, 2280, 2480,
  // Past Dao Ancestor (data/realms.ts, BEYOND), two hundred more a realm as before.
  ...Array.from({ length: 24 }, (_, i) => 2480 + 200 * (i + 1))];
export const VOLUNTARY_REALM_REQ = 2;
/** Wisdom of Age (systems/legacy.ts, wisdomOfAge): a point a rank for every this many days lived, up to the cap. */
export const WISDOM_DAYS_PER_PCT = 5;
export const WISDOM_CAP = 15;
export const WISDOM_CAP_AGELESS = 25;
export const OLD_AGE_IMPRINT_MULT = 0.8;
/** A life ends at lifespan × this. */
export const DEATH_AGE_MULT = 1.1;
export const LONGEVITY_DIMINISH = 0.5;

/**
 * The wheel's turnings: every life that climbs near your furthest makes each later one quicker. A
 * second life was much faster than a first, and a third, fourth and fifth no faster than the second
 * (measured 2026-11-08, and the commonest complaint about other idle cultivation games).
 */
export const TURNING_PCT = 4;
export const TURNING_CAP = 10;
/** A life below this realm, or more than one realm short of the furthest before it, does not turn the wheel. */
export const TURNING_MIN_REALM = 3;
/** The life from which an Echo can be chosen at birth, and the life from which a Vow can be sworn. */
export const ECHO_FROM_LIFE = 3;
export const VOW_FROM_LIFE = 5;

export interface EchoDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  modifiers: Modifier[];
}

/** One of the six branches of the tree, leaned on for one life and chosen again at the next. */
export const ECHOES: EchoDef[] = [
  { id: 'recluse', name: 'Echo of the Recluse', icon: '🧘', description: '+10% cultivation', modifiers: [{ key: 'cultivationPct', value: 10 }] },
  { id: 'sage', name: 'Echo of the Sage', icon: '☯️', description: '+20% Dao insight', modifiers: [{ key: 'insightPct', value: 20 }] },
  { id: 'warrior', name: 'Echo of the Warrior', icon: '⚔️', description: '+10% attack and health', modifiers: [{ key: 'attackPct', value: 10 }, { key: 'maxHpPct', value: 10 }] },
  { id: 'artisan', name: 'Echo of the Artisan', icon: '⚒️', description: '+15% skill XP and +5% skill speed', modifiers: [{ key: 'skillXpPct', value: 15 }, { key: 'skillSpeedPct', value: 5 }] },
  { id: 'wanderer', name: 'Echo of the Wanderer', icon: '🍀', description: '+10% loot and +15% chance of opportunities', modifiers: [{ key: 'lootChancePct', value: 10 }, { key: 'opportunityChancePct', value: 15 }] },
  { id: 'elder', name: 'Echo of the Elder', icon: '🕯️', description: '+15% lifespan', modifiers: [{ key: 'lifespanPct', value: 15 }] },
];

export interface VowDef extends EchoDef {
  /** More imprints from this life, if it reaches the furthest realm of any before it. */
  imprintPct: number;
}

/** A hardship sworn for one life, paid for in imprints when the life is over. */
export const VOWS: VowDef[] = [
  { id: 'slowRoad', name: 'Vow of the Slow Road', icon: '🐢', description: '20% less cultivation', imprintPct: 50, modifiers: [{ key: 'cultivationPct', value: -20 }] },
  { id: 'bareBody', name: 'Vow of the Bare Body', icon: '🩸', description: '25% less attack and health', imprintPct: 50, modifiers: [{ key: 'attackPct', value: -25 }, { key: 'maxHpPct', value: -25 }] },
  { id: 'emptyHands', name: 'Vow of Empty Hands', icon: '🫳', description: '30% less skill XP and 20% less skill speed', imprintPct: 40, modifiers: [{ key: 'skillXpPct', value: -30 }, { key: 'skillSpeedPct', value: -20 }] },
  { id: 'fewYears', name: 'Vow of Few Years', icon: '⏳', description: '40% less lifespan', imprintPct: 40, modifiers: [{ key: 'lifespanPct', value: -40 }] },
  // A harder life by choice (roadmap stages 53 and 57): the whole world against you, not one number.
  { id: 'huntedLife', name: 'Vow of the Hunted Life', icon: '👁️', description: "foes strike 25% harder, breakthroughs are 10 points harder, and heaven's hunters come from Foundation; 25% more drops", imprintPct: 50, modifiers: [{ key: 'breakthroughChance', value: -10 }, { key: 'lootChancePct', value: 25 }] },
];

/** The Vow of the Hunted Life: how much harder foes strike, and the realm heaven's hunters come from (Foundation). */
export const HUNTED_FOE_PCT = 25;
export const HUNTED_FROM_REALM = 2;
/** Whether this life is sworn to the Vow of the Hunted Life. */
export const huntedLife = (state: { legacy: { vow: string | null } }): boolean => state.legacy.vow === 'huntedLife';

export const ECHO_BY_ID: Record<string, EchoDef> = Object.fromEntries(ECHOES.map((e) => [e.id, e]));
export const VOW_BY_ID: Record<string, VowDef> = Object.fromEntries(VOWS.map((v) => [v.id, v]));

/** 'carry': the next life answers to something this one did (data/carry.ts). */
export type PerkKind = 'birth' | 'passive' | 'carry';

export interface PerkDef {
  id: string;
  name: string;
  icon: string;
  kind: PerkKind;
  maxRank: number;
  baseCost: number;
  growth: number;
  /** Passive perks: modifiers per rank. */
  perRank?: Modifier[];
  description: string;
}

export const PERKS: PerkDef[] = [
  { id: 'rootRerolls', name: 'Tested Again', icon: '🔄', kind: 'birth', maxRank: 5, baseCost: 3, growth: 1.6, description: '+1 spirit root test at birth per rank. While you test, you may keep one fate aside and begin with it or with the last you rolled.' },
  { id: 'rootPurity', name: 'Purified Roots', icon: '💧', kind: 'birth', maxRank: 5, baseCost: 5, growth: 1.6, description: 'Spirit roots are born at least 5 purity higher per rank.' },
  { id: 'innateLuck', name: 'Fated', icon: '🍀', kind: 'birth', maxRank: 5, baseCost: 4, growth: 1.5, description: '+3 innate luck at birth per rank.' },
  { id: 'physiqueChance', name: 'Blood of the Ancients', icon: '🩸', kind: 'birth', maxRank: 4, baseCost: 8, growth: 1.7, description: '+5% chance of a special physique at birth per rank.' },
  { id: 'inheritedWealth', name: 'Hidden Inheritance', icon: '💠', kind: 'birth', maxRank: 5, baseCost: 3, growth: 1.5, description: 'A cache from your past life: +500 spirit stones at birth per rank.' },
  { id: 'skillRetention', name: 'Muscle Memory', icon: '🛠️', kind: 'birth', maxRank: 6, baseCost: 10, growth: 1.5, description: 'A skill learns 2× more per rank (×13 at full rank) until it is back to the most a past life gave it; past that, the ordinary pace.' },
  { id: 'rememberedManuals', name: 'Remembered Scriptures', icon: '📖', kind: 'birth', maxRank: 1, baseCost: 30, growth: 1, description: 'Every cultivation manual you learned stays in your memory. Techniques are kept by Remembered Arts, in the Body branch.' },
  { id: 'rememberedTechniques', name: 'Remembered Arts', icon: '📜', kind: 'birth', maxRank: 1, baseCost: 40, growth: 1, description: 'Every combat technique and every forging method for a forged body you learned stays in your memory. Cultivation manuals are kept by Remembered Scriptures, in the Life branch.' },
  { id: 'soulBoundAbode', name: 'Soul-Bound Abode', icon: '🏡', kind: 'birth', maxRank: 1, baseCost: 60, growth: 1, description: 'Your cave abode, location and rooms, waits for you in the next life.' },
  { id: 'beastThatWaits', name: 'The Beast That Waits', icon: '🥚', kind: 'birth', maxRank: 1, baseCost: 45, growth: 1, description: 'One beast you choose before the wheel comes back to you in the next life as soon as you have a beast pen, already hatched: the same kind, the same name, the same gift, and its cross if it was one. Its level, its evolution and its blood purity stay with the life that raised it.' },
  { id: 'cultivationMemory', name: 'Echoes of Cultivation', icon: '🧘', kind: 'passive', maxRank: 10, baseCost: 6, growth: 1.35, perRank: [{ key: 'cultivationPct', value: 5 }], description: 'Your soul remembers the way qi flows.' },
  // The doc of 2026-12-06 (Ascendant_Dao_Imprint_Perk_Rework.md): a node that pays on the ground a life
  // walks again, where a repeat climb earns only a quarter. Echoes of Cultivation stays as it was.
  { id: 'firstMountain', name: 'First Mountain', icon: '⛰️', kind: 'carry', maxRank: 1, baseCost: 6, growth: 1, description: 'The first 30 minutes of cultivation in each life go twice as fast, while you are below the furthest stage any life before reached. The clock runs only while you meditate or sit in seclusion.' },
  { id: 'craftMemory', name: 'Craftsman’s Soul', icon: '⚒️', kind: 'passive', maxRank: 5, baseCost: 5, growth: 1.4, perRank: [{ key: 'skillXpPct', value: 4 }], description: 'Hands that have worked for a thousand years learn quickly.' },
  { id: 'daoMemory', name: 'Dao Memory', icon: '☯️', kind: 'passive', maxRank: 5, baseCost: 6, growth: 1.4, perRank: [{ key: 'insightPct', value: 5 }], description: 'Truths once grasped come easier: more Dao insight, in every life.' },
  // Long Life gave +15 years a rank, which stopped mattering a realm or two in, once lifespans grew
  // with every realm (mrityunjay's report). Its id stays, so the ranks already engraved carry over.
  { id: 'longLife', name: 'Wisdom of Age', icon: '🦉', kind: 'passive', maxRank: 5, baseCost: 8, growth: 1.5, description: 'The longer a life lasts, the more it knows: +1% cultivation and skill XP per rank for every 5 days this life has lived, up to +15% a rank (+25% with Ageless). It multiplies your other bonuses.' },
  { id: 'heavensFavor', name: 'Heaven’s Favour', icon: '🌟', kind: 'passive', maxRank: 3, baseCost: 12, growth: 1.8, perRank: [{ key: 'opportunityChancePct', value: 10 }], description: 'Fortune finds those it has found before.' },
  // The imprint tree's own (the owner's skill tree, 2026-10-23): more to spend imprints on, each a
  // small, lasting edge, deeper in the tree the dearer. Players asked for sinks for their imprints.
  { id: 'steadyBase', name: 'Steady Base', icon: '🪨', kind: 'passive', maxRank: 5, baseCost: 10, growth: 1.5, perRank: [{ key: 'breakthroughChance', value: 1 }], description: 'A soul that has broken through before knows where the wall is thinnest.' },
  { id: 'deepDantian', name: 'Deep Dantian', icon: '🌊', kind: 'passive', maxRank: 5, baseCost: 14, growth: 1.5, perRank: [{ key: 'maxQiPct', value: 4 }], description: 'The sea of qi remembers how wide it once was.' },
  { id: 'calmQi', name: 'Calm Qi', icon: '🍃', kind: 'passive', maxRank: 3, baseCost: 12, growth: 1.6, perRank: [{ key: 'turbulenceDecayPct', value: 10 }], description: 'Unsettled qi settles faster in a soul that has been still before.' },
  { id: 'purityRemembered', name: 'Purity Remembered', icon: '💎', kind: 'passive', maxRank: 5, baseCost: 22, growth: 1.5, perRank: [{ key: 'purityCapFlat', value: 1 }], description: 'Qi refined clean in one life is refined a little cleaner in the next.' },
  { id: 'unshakenBase', name: 'Unshaken Base', icon: '🗻', kind: 'passive', maxRank: 3, baseCost: 20, growth: 1.6, perRank: [{ key: 'stabilityPct', value: 5 }], description: 'The foundation holds, as it held before.' },
  { id: 'heartOfDao', name: 'Heart of the Dao', icon: '🪷', kind: 'passive', maxRank: 3, baseCost: 12, growth: 1.6, perRank: [{ key: 'heartDemonResist', value: 5 }], description: 'Demons that were faced once are smaller the second time.' },
  { id: 'acupointEcho', name: 'Acupoint Echo', icon: '✨', kind: 'passive', maxRank: 4, baseCost: 14, growth: 1.5, perRank: [{ key: 'acupointChancePct', value: 5 }], description: 'The Heavenly and Immortal Gates give way more readily: +5% breach chance a rank (the odds still stop at 60%).' },
  { id: 'tribulationMemory', name: 'Lightning Remembered', icon: '⚡', kind: 'passive', maxRank: 4, baseCost: 24, growth: 1.5, perRank: [{ key: 'tribulationResistPct', value: 5 }], description: 'A soul that has stood under heaven’s lightning flinches less.' },
  { id: 'bodyMemory', name: 'Body Remembered', icon: '🫀', kind: 'passive', maxRank: 5, baseCost: 8, growth: 1.45, perRank: [{ key: 'maxHpPct', value: 4 }], description: 'Flesh that was tempered once takes the shape again.' },
  { id: 'warriorMemory', name: 'Warrior’s Echo', icon: '⚔️', kind: 'passive', maxRank: 5, baseCost: 10, growth: 1.45, perRank: [{ key: 'attackPct', value: 3 }], description: 'The hand remembers every blow it struck.' },
  { id: 'pathMemory', name: 'The Path Remembered', icon: '🥋', kind: 'passive', maxRank: 4, baseCost: 14, growth: 1.5, perRank: [{ key: 'pathXpPct', value: 5 }], description: 'A path walked before is quicker to walk again.' },
  { id: 'temperedSoul', name: 'Tempered Soul', icon: '🔥', kind: 'passive', maxRank: 4, baseCost: 18, growth: 1.5, perRank: [{ key: 'temperingPct', value: 5 }], description: 'Tempering goes deeper in a body that has burned before.' },
  { id: 'gathererSoul', name: 'Gatherer’s Eye', icon: '🌿', kind: 'passive', maxRank: 5, baseCost: 8, growth: 1.45, perRank: [{ key: 'gatherYieldPct', value: 4 }], description: 'You know where the best herbs grow before you look.' },
  { id: 'artisanHands', name: 'Artisan’s Hands', icon: '🏺', kind: 'passive', maxRank: 5, baseCost: 16, growth: 1.5, perRank: [{ key: 'craftQualityFlat', value: 1 }], description: 'The furnace and the anvil answer to hands they have known.' },
  { id: 'swiftHands', name: 'Swift Hands', icon: '🪶', kind: 'passive', maxRank: 5, baseCost: 14, growth: 1.5, perRank: [{ key: 'skillSpeedPct', value: 3 }], description: 'Work done a thousand times is done a little faster.' },
  { id: 'lootMemory', name: 'Treasure Sense', icon: '🎁', kind: 'passive', maxRank: 4, baseCost: 16, growth: 1.55, perRank: [{ key: 'lootChancePct', value: 5 }], description: 'You feel where the good things fall.' },
  { id: 'huntersList', name: 'The Hunter’s List', icon: '🎯', kind: 'passive', maxRank: 1, baseCost: 18, growth: 1, description: 'Mark one ordinary drop of a beast you have defeated. After five of its kills without it, the sixth always gives it. One mark at a time; a new mark starts the count again.' },
  // The confluences, where two branches meet (an interconnected network, the owner's ask after
  // ChatGPT's advice): each opens from the outer node of either branch beside it.
  { id: 'qiAndTruth', name: 'Qi and Truth', icon: '🌀', kind: 'passive', maxRank: 3, baseCost: 30, growth: 1.6, perRank: [{ key: 'qiRegenPct', value: 5 }], description: 'Where cultivation meets the Dao, qi returns faster.' },
  { id: 'mindOverFlesh', name: 'Mind over Flesh', icon: '🧠', kind: 'passive', maxRank: 3, baseCost: 30, growth: 1.6, perRank: [{ key: 'soulDefensePct', value: 5 }], description: 'A body ruled by a clear mind is harder to reach.' },
  { id: 'forgedBody', name: 'Forged Body', icon: '🛡️', kind: 'passive', maxRank: 3, baseCost: 30, growth: 1.6, perRank: [{ key: 'physiquePct', value: 4 }], description: 'The smith’s patience, turned on the body.' },
  { id: 'luckyHands', name: 'Lucky Hands', icon: '🤲', kind: 'passive', maxRank: 3, baseCost: 30, growth: 1.6, perRank: [{ key: 'preserveChancePct', value: 3 }], description: 'Now and then the furnace gives the ingredients back.' },
  { id: 'gentleFate', name: 'Gentle Fate', icon: '🌙', kind: 'passive', maxRank: 3, baseCost: 30, growth: 1.6, perRank: [{ key: 'hpRegenPct', value: 5 }], description: 'Fortune is kind to the long-lived, and wounds close sooner.' },
  { id: 'patientFields', name: 'Patient Fields', icon: '🌾', kind: 'passive', maxRank: 3, baseCost: 30, growth: 1.6, perRank: [{ key: 'farmingYieldPct', value: 5 }], description: 'A cultivator with years to spare grows a better harvest.' },
  // The keystones, one at the end of each branch: dear, single-rank, and only for a branch
  // walked to its end (every node it grows from). They gave less than their branch's first node for
  // four times the imprints (Enlightened Soul's +15% insight beside Dao Memory's +25%, mrityunjay's
  // report), so they pay like the end of a branch now, 2026-11-01.
  { id: 'heartOfFurnace', name: 'Heart of the Furnace', icon: '🔆', kind: 'passive', maxRank: 1, baseCost: 260, growth: 1, perRank: [{ key: 'cultivationPct', value: 40 }, { key: 'breakthroughChance', value: 5 }], description: 'The whole of the Cultivation branch, burning as one.' },
  { id: 'enlightenedSoul', name: 'Enlightened Soul', icon: '🕉️', kind: 'passive', maxRank: 1, baseCost: 240, growth: 1, perRank: [{ key: 'insightPct', value: 50 }], description: 'Truth seen so many times it no longer needs looking for.' },
  { id: 'indomitableFrame', name: 'Indomitable Frame', icon: '🏯', kind: 'passive', maxRank: 1, baseCost: 240, growth: 1, perRank: [{ key: 'maxHpPct', value: 25 }, { key: 'attackPct', value: 15 }], description: 'A body that has fallen in a hundred lives and stood up in every one.' },
  { id: 'grandmasterLegacy', name: 'Grandmaster’s Legacy', icon: '🎖️', kind: 'passive', maxRank: 1, baseCost: 220, growth: 1, perRank: [{ key: 'skillXpPct', value: 30 }, { key: 'craftQualityFlat', value: 3 }], description: 'Every craft you ever mastered, remembered at once.' },
  { id: 'childOfHeaven', name: 'Child of Heaven', icon: '☀️', kind: 'passive', maxRank: 1, baseCost: 180, growth: 1, perRank: [{ key: 'luckFlat', value: 5 }, { key: 'lootChancePct', value: 5 }], description: 'Heaven has noticed you, and for once it is pleased. Once in each realm, Heaven’s Favour: name a boss you have defeated and one of its drops, and the next time it falls that drop is rolled a second time; or choose your next encounter from three. Unused, it is gone when you break into the next realm.' },
  { id: 'ageless', name: 'Ageless', icon: '⏳', kind: 'passive', maxRank: 1, baseCost: 220, growth: 1, perRank: [{ key: 'lifespanPct', value: 25 }], description: 'A quarter more lifespan in every realm, and Wisdom of Age grows to +25% a rank. Time takes a little less from a soul this old.' },
  { id: 'pillTolerance', name: 'Seasoned Meridians', icon: '🧪', kind: 'passive', maxRank: 4, baseCost: 10, growth: 1.5, perRank: [{ key: 'toxicityThreshold', value: 5 }], description: 'A body that has taken many pills takes a few more.' },
  // What a life carries forward (data/carry.ts): each answers to a deed of the life before.
  { id: 'wallRemembers', name: 'The Wall Remembers', icon: '🧱', kind: 'carry', maxRank: 1, baseCost: 24, growth: 1, description: 'A failed breakthrough into a realm an earlier life broke into gives back half the Qi it took, once for each realm in a life.' },
  { id: 'unfinishedVerse', name: 'The Unfinished Verse', icon: '🖋️', kind: 'carry', maxRank: 1, baseCost: 24, growth: 1, description: 'Inscribe one unfinished Dao. Once it wakes in the next life, your first gain in it brings a quarter of what you earned in it this life, up to 20 comprehension. What was carried or given does not count.' },
  { id: 'familiarOpponent', name: 'A Familiar Opponent', icon: '👹', kind: 'carry', maxRank: 1, baseCost: 30, growth: 1, description: 'Remember one boss you defeated. In the next life, the first time its habit would show against you, it does not.' },
  { id: 'mastersMargin', name: 'The Master’s Margin', icon: '📝', kind: 'carry', maxRank: 1, baseCost: 35, growth: 1, description: 'Note one lost recipe you made. The first batch of it in the next life makes one piece more, at its usual cost.' },
  { id: 'unpaidKindness', name: 'An Unpaid Kindness', icon: '🎐', kind: 'carry', maxRank: 1, baseCost: 45, growth: 1, description: 'Someone you helped remembers. In the next life they seek you out and repay it: shelter, a merchant’s introduction, or what their elder learned.' },
  { id: 'discipleRemembers', name: 'A Disciple Remembers', icon: '🪴', kind: 'carry', maxRank: 1, baseCost: 90, growth: 1, description: 'Give a disciple a task before the wheel: a garden, your teaching or a letter. Return to them in the next life. The longer they had, the more waits.' },
  { id: 'sealedBreath', name: 'Sealed Breath', icon: '🫁', kind: 'carry', maxRank: 1, baseCost: 24, growth: 1, description: 'Open the door of a seclusion with its term held: the days served and what waits behind it stay as they are until you take it up again. One term held at a time, as often as you like; days count only behind the door.' },
  { id: 'mirrorAnswers', name: 'Mirror Answers', icon: '🪞', kind: 'carry', maxRank: 1, baseCost: 35, growth: 1, description: 'Answer each demon of a heart demon trial, once a life: own what it said, for 8% more resolve at its next trial, or change your answer, for an hour of doubled cultivation if you pass it.' },
  { id: 'scarsIntoScripture', name: 'Scars into Scripture', icon: '📜', kind: 'carry', maxRank: 1, baseCost: 45, growth: 1, description: 'Once a life, poison, cold qi or a soul scar you have healed from before comes back for half as long: the body remembers how it healed.' },
  { id: 'offHand', name: 'Off Hand', icon: '🤚', kind: 'carry', maxRank: 1, baseCost: 40, growth: 1, description: 'Remember a second path you trained. In the next life, taken up as your second path again, it learns three times as fast until it is back to half its old level.' },
  { id: 'roadNotTaken', name: 'The Road Not Taken', icon: '🛤️', kind: 'carry', maxRank: 1, baseCost: 20, growth: 1, description: 'Mark an ordinary encounter you let pass. In the next life it comes to you once more.' },
  { id: 'oneMoreBid', name: 'One More Bid', icon: '🔨', kind: 'carry', maxRank: 1, baseCost: 40, growth: 1, description: 'Once a life, when a lot you bid on goes to someone else, a second seller offers the same goods at their opening price, with nobody else bidding, while the hall is open.' },
  { id: 'bloodlineLedger', name: 'Bloodline Ledger', icon: '📒', kind: 'carry', maxRank: 1, baseCost: 40, growth: 1, description: 'Write down a pairing that laid an egg in your Beast Pen. In the next life, the same two kinds paired again lay their first egg at once, and a cross’s first egg always quickens.' },
  { id: 'lastGoodSeed', name: 'The Seed Vault', icon: '🌱', kind: 'carry', maxRank: 1, baseCost: 24, growth: 1, description: 'Register a crop you harvested. In the next life, once you can grow it, seed enough to plant every field you have waits for you. Nothing leaves your bag.' },
  { id: 'nameOnGate', name: 'Name on the Gate', icon: '⛩️', kind: 'carry', maxRank: 1, baseCost: 30, growth: 1, description: 'Die an Elder of a sect, still its member. In the next life, once, its gate opens to you even if your karma would not: a letter, a duel or a day of service, by its nature. No rank or contribution comes with it.' },
  { id: 'emptyChair', name: 'The Empty Chair', icon: '🪑', kind: 'carry', maxRank: 1, baseCost: 35, growth: 1, description: 'Leave a letter in your abode about a treasure lead you were following. In the next life, reading it takes up that trail again; if the treasure is already yours, it points somewhere else.' },
  { id: 'twinReflections', name: 'Twin Reflections', icon: '🎎', kind: 'carry', maxRank: 1, baseCost: 60, growth: 1, description: 'Name two Daos you mastered in one life. In the next, whichever wakes first brings the other up beside it, to the same level, once, though its own realm has not come yet.' },
  { id: 'oneBreathTwoTruths', name: 'One Breath, Two Truths', icon: '☯️', kind: 'carry', maxRank: 1, baseCost: 160, growth: 1, description: 'At the gate of a realm from Core Formation on, fight a Dao trial for an awake Dao you have not mastered: kept, it gives that Dao 10 comprehension. Once a gate, three a life, and no title.' },
  { id: 'smithsOwnBones', name: 'Smith’s Own Bones', icon: '🦴', kind: 'carry', maxRank: 1, baseCost: 160, growth: 1, description: 'Name a body you tempered to Grade 6. In the next life, forging it again is either 20% faster until Grade 3, or forgives its first two failed Tempering Trials. Your choice.' },
  { id: 'travelingAlmanac', name: 'Traveling Almanac', icon: '📖', kind: 'carry', maxRank: 1, baseCost: 60, growth: 1, description: 'Write down a herb, ore, wood or material you have found. In the next life, every third gathering of it gives it twice over. Once in each realm you may write down another instead.' },
  { id: 'incenseAcrossLifetimes', name: 'Incense Across Lifetimes', icon: '🪔', kind: 'carry', maxRank: 1, baseCost: 160, growth: 1, description: 'Remember a plague village or a beset caravan you helped or turned away. In the next life, go back once: those you helped offer hospitality or let you pay for repairs; those you turned away let you make amends, at a cost, or leave.' },
  { id: 'ashesOfStorm', name: 'Ashes of the Storm', icon: '⚱️', kind: 'carry', maxRank: 1, baseCost: 40, growth: 1, description: 'Once a life, a tribulation you fail gives back one warding talisman it burned.' },
];

/**
 * The imprint tree (Legacy page): six branches round the soul, like the Nioh skill board the owner
 * showed. A node sits at a ring (1 next to the soul, outward from there) on its branch, nudged left
 * or right (`side`) where a branch splits. It can be engraved once a node it grows from has a rank;
 * a branch's first node grows from the soul itself. Ranks bought before the tree existed stand,
 * whatever their place in it.
 */
export interface TreeBranch {
  id: string;
  name: string;
  /** Where it points, in degrees: 0 is to the right, -90 is up. */
  angle: number;
}

export const TREE_BRANCHES: TreeBranch[] = [
  { id: 'cultivation', name: 'Cultivation', angle: -90 },
  { id: 'dao', name: 'Dao', angle: -30 },
  { id: 'body', name: 'Body', angle: 30 },
  { id: 'craft', name: 'Crafts', angle: 90 },
  { id: 'fortune', name: 'Fortune', angle: 150 },
  { id: 'life', name: 'Life', angle: 210 },
];

export interface TreeNode {
  perk: string;
  branch: string;
  ring: number;
  /** -1 left, 0 on the branch's line, 1 right, as you look outward. */
  side: -1 | 0 | 1;
  /** The nodes it grows from; none means the soul. */
  from: string[];
  /** 'all': every node it grows from needs a rank (a keystone), not just one. */
  needs?: 'all';
  /** A keystone ends a branch; a confluence joins two. Drawn larger, and framed. */
  tier?: 'keystone' | 'confluence';
  /** Set for a node between two branches: where it points, in degrees. */
  angle?: number;
}

export const TREE: TreeNode[] = [
  { perk: 'cultivationMemory', branch: 'cultivation', ring: 1, side: 0, from: [] },
  { perk: 'steadyBase', branch: 'cultivation', ring: 2, side: 0, from: ['cultivationMemory'] },
  { perk: 'deepDantian', branch: 'cultivation', ring: 3, side: -1, from: ['steadyBase'] },
  { perk: 'calmQi', branch: 'cultivation', ring: 3, side: 1, from: ['steadyBase'] },
  { perk: 'purityRemembered', branch: 'cultivation', ring: 4, side: -1, from: ['deepDantian'] },
  { perk: 'unshakenBase', branch: 'cultivation', ring: 4, side: 1, from: ['calmQi'] },

  { perk: 'daoMemory', branch: 'dao', ring: 1, side: 0, from: [] },
  { perk: 'heartOfDao', branch: 'dao', ring: 2, side: 0, from: ['daoMemory'] },
  { perk: 'acupointEcho', branch: 'dao', ring: 3, side: 0, from: ['heartOfDao'] },
  { perk: 'tribulationMemory', branch: 'dao', ring: 4, side: 0, from: ['acupointEcho'] },

  { perk: 'bodyMemory', branch: 'body', ring: 1, side: 0, from: [] },
  { perk: 'warriorMemory', branch: 'body', ring: 2, side: 0, from: ['bodyMemory'] },
  { perk: 'rememberedTechniques', branch: 'body', ring: 3, side: -1, from: ['warriorMemory'] },
  { perk: 'pathMemory', branch: 'body', ring: 3, side: 1, from: ['warriorMemory'] },
  { perk: 'temperedSoul', branch: 'body', ring: 4, side: 1, from: ['pathMemory'] },

  { perk: 'craftMemory', branch: 'craft', ring: 1, side: 0, from: [] },
  { perk: 'skillRetention', branch: 'craft', ring: 2, side: 0, from: ['craftMemory'] },
  { perk: 'gathererSoul', branch: 'craft', ring: 3, side: -1, from: ['skillRetention'] },
  { perk: 'artisanHands', branch: 'craft', ring: 3, side: 1, from: ['skillRetention'] },
  { perk: 'swiftHands', branch: 'craft', ring: 4, side: 0, from: ['gathererSoul', 'artisanHands'] },

  { perk: 'innateLuck', branch: 'fortune', ring: 1, side: 0, from: [] },
  { perk: 'rootRerolls', branch: 'fortune', ring: 2, side: 0, from: ['innateLuck'] },
  { perk: 'rootPurity', branch: 'fortune', ring: 3, side: -1, from: ['rootRerolls'] },
  { perk: 'physiqueChance', branch: 'fortune', ring: 3, side: 1, from: ['rootRerolls'] },
  { perk: 'heavensFavor', branch: 'fortune', ring: 4, side: 1, from: ['physiqueChance'] },
  { perk: 'lootMemory', branch: 'fortune', ring: 4, side: -1, from: ['rootPurity'] },

  { perk: 'longLife', branch: 'life', ring: 1, side: 0, from: [] },
  { perk: 'inheritedWealth', branch: 'life', ring: 2, side: 0, from: ['longLife'] },
  { perk: 'rememberedManuals', branch: 'life', ring: 3, side: -1, from: ['inheritedWealth'] },
  { perk: 'pillTolerance', branch: 'life', ring: 3, side: 1, from: ['inheritedWealth'] },
  { perk: 'soulBoundAbode', branch: 'life', ring: 4, side: 0, from: ['rememberedManuals', 'pillTolerance'] },
  { perk: 'beastThatWaits', branch: 'life', ring: 4, side: -1, from: ['rememberedManuals'] },

  // What a life carries forward, each beside the node it grows from.
  { perk: 'wallRemembers', branch: 'cultivation', ring: 2.2, side: 0, angle: -116.5, from: ['steadyBase'] },
  { perk: 'unfinishedVerse', branch: 'dao', ring: 2.65, side: 0, angle: -46, from: ['daoMemory'] },
  { perk: 'familiarOpponent', branch: 'body', ring: 3.35, side: 0, angle: 30, from: ['warriorMemory'] },
  { perk: 'mastersMargin', branch: 'craft', ring: 4, side: 0, angle: 72, from: ['artisanHands'] },
  { perk: 'unpaidKindness', branch: 'fortune', ring: 5, side: 0, angle: 161, from: ['heavensFavor'] },
  { perk: 'discipleRemembers', branch: 'life', ring: 5, side: 0, angle: 222, from: ['soulBoundAbode'] },
  { perk: 'mirrorAnswers', branch: 'dao', ring: 3.65, side: 0, angle: -42.5, from: ['heartOfDao'] },
  { perk: 'scarsIntoScripture', branch: 'body', ring: 5.05, side: 0, angle: 42, from: ['temperedSoul'] },
  { perk: 'offHand', branch: 'body', ring: 3.6, side: 0, angle: 57.5, from: ['pathMemory'] },
  { perk: 'roadNotTaken', branch: 'fortune', ring: 2.05, side: 0, angle: 171.5, from: ['innateLuck'] },
  { perk: 'oneMoreBid', branch: 'fortune', ring: 5, side: 0, angle: 135, from: ['lootMemory'] },
  { perk: 'bloodlineLedger', branch: 'craft', ring: 4, side: 0, angle: 108, from: ['gathererSoul'] },
  { perk: 'lastGoodSeed', branch: 'craft', ring: 4.95, side: 0, angle: 78, from: ['gathererSoul'] },
  { perk: 'nameOnGate', branch: 'life', ring: 4, side: 0, angle: 228, from: ['longLife'] },
  { perk: 'emptyChair', branch: 'life', ring: 4.95, side: 0, angle: 192, from: ['rememberedManuals'] },
  { perk: 'twinReflections', branch: 'cultivation', ring: 5.4, side: 0, angle: -46, from: ['qiAndTruth'] },
  { perk: 'oneBreathTwoTruths', branch: 'cultivation', ring: 5.65, side: 0, angle: -60, from: ['unshakenBase', 'tribulationMemory'], needs: 'all', tier: 'confluence' },
  { perk: 'smithsOwnBones', branch: 'body', ring: 5.65, side: 0, angle: 60, from: ['temperedSoul', 'swiftHands'], needs: 'all', tier: 'confluence' },
  { perk: 'travelingAlmanac', branch: 'craft', ring: 5.65, side: 0, angle: 120, from: ['swiftHands', 'lootMemory'], tier: 'confluence' },
  { perk: 'firstMountain', branch: 'cultivation', ring: 1.75, side: 0, angle: -64, from: ['cultivationMemory'] },
  { perk: 'huntersList', branch: 'fortune', ring: 3.45, side: 0, angle: 150, from: ['rootRerolls'] },
  { perk: 'incenseAcrossLifetimes', branch: 'fortune', ring: 5.65, side: 0, angle: 180, from: ['heavensFavor', 'soulBoundAbode'], needs: 'all', tier: 'confluence' },
  { perk: 'sealedBreath', branch: 'cultivation', ring: 3.6, side: 0, angle: -63, from: ['calmQi'] },
  { perk: 'ashesOfStorm', branch: 'cultivation', ring: 5.45, side: 0, angle: -80.5, from: ['unshakenBase'] },

  // The keystones, at the end of each branch.
  { perk: 'heartOfFurnace', branch: 'cultivation', ring: 5, side: 0, from: ['purityRemembered', 'unshakenBase'], needs: 'all', tier: 'keystone' },
  { perk: 'enlightenedSoul', branch: 'dao', ring: 5, side: 0, from: ['tribulationMemory'], needs: 'all', tier: 'keystone' },
  { perk: 'indomitableFrame', branch: 'body', ring: 5, side: 0, from: ['rememberedTechniques', 'temperedSoul'], needs: 'all', tier: 'keystone' },
  { perk: 'grandmasterLegacy', branch: 'craft', ring: 5, side: 0, from: ['swiftHands'], needs: 'all', tier: 'keystone' },
  { perk: 'childOfHeaven', branch: 'fortune', ring: 5, side: 0, from: ['heavensFavor', 'lootMemory'], needs: 'all', tier: 'keystone' },
  { perk: 'ageless', branch: 'life', ring: 5, side: 0, from: ['soulBoundAbode'], needs: 'all', tier: 'keystone' },

  // The confluences, between two branches: from the outer node of either.
  { perk: 'qiAndTruth', branch: 'cultivation', ring: 4.6, side: 0, angle: -60, from: ['unshakenBase', 'tribulationMemory'], tier: 'confluence' },
  { perk: 'mindOverFlesh', branch: 'dao', ring: 4.6, side: 0, angle: 0, from: ['tribulationMemory', 'rememberedTechniques'], tier: 'confluence' },
  { perk: 'forgedBody', branch: 'body', ring: 4.6, side: 0, angle: 60, from: ['temperedSoul', 'swiftHands'], tier: 'confluence' },
  { perk: 'luckyHands', branch: 'craft', ring: 4.6, side: 0, angle: 120, from: ['swiftHands', 'lootMemory'], tier: 'confluence' },
  { perk: 'gentleFate', branch: 'fortune', ring: 4.6, side: 0, angle: 180, from: ['heavensFavor', 'soulBoundAbode'], tier: 'confluence' },
  { perk: 'patientFields', branch: 'life', ring: 4.6, side: 0, angle: 240, from: ['soulBoundAbode', 'purityRemembered'], tier: 'confluence' },
];

export const TREE_BY_PERK: Record<string, TreeNode> = Object.fromEntries(TREE.map((n) => [n.perk, n]));

/** How far out a ring is, as a share of the board's width (5.4, a little round from the keystone, is where a branch is named). */
export const treeRadius = (ring: number) => 0.05 + ring * 0.072;

/** Where a node sits, as a share of the board (0 to 1 each way, the soul at the middle). */
export function treePosition(node: TreeNode): { x: number; y: number } {
  const branch = TREE_BRANCHES.find((b) => b.id === node.branch)!;
  // A split spreads less the farther out it is, so the two arms stay beside their branch.
  const deg = node.angle ?? branch.angle + (node.side * 26) / Math.sqrt(node.ring);
  const angle = (deg * Math.PI) / 180;
  const r = treeRadius(node.ring);
  return { x: 0.5 + Math.cos(angle) * r, y: 0.5 + Math.sin(angle) * r };
}

export const PERK_BY_ID: Record<string, PerkDef> = Object.fromEntries(PERKS.map((p) => [p.id, p]));

/** Imprint cost of buying the next rank when you already own `rank`. */
export function perkCost(perk: PerkDef, rank: number): number {
  return Math.round(perk.baseCost * Math.pow(perk.growth, rank));
}
