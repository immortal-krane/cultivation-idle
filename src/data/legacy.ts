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
  { id: 'rootPurity', name: 'Purified Roots', icon: '💧', kind: 'birth', maxRank: 5, baseCost: 5, growth: 1.6, description: 'Spirit roots are born at least 5 purity higher per rank. Roots Run Deep: at birth, choose one element to take the rank’s purity once more.' },
  { id: 'innateLuck', name: 'Fated', icon: '🍀', kind: 'birth', maxRank: 5, baseCost: 4, growth: 1.5, description: '+3 innate luck at birth per rank. Fork in the Road: the first ordinary encounter of each realm comes as two, and you choose which road to take.' },
  { id: 'physiqueChance', name: 'Blood of the Ancients', icon: '🩸', kind: 'birth', maxRank: 4, baseCost: 8, growth: 1.7, description: '+5% chance of a special physique at birth per rank. Ancestral Physique: at birth, choose a gifted body a life before awakened to sleep in your blood; it wakes, for sure, at your first breakthrough that can wake one.' },
  { id: 'inheritedWealth', name: 'Hidden Inheritance', icon: '💠', kind: 'birth', maxRank: 5, baseCost: 3, growth: 1.5, description: 'A cache from your past life: +500 spirit stones at birth per rank. Or take it as building credit, worth twice as much, spent only on cave rooms and the grounds.' },
  { id: 'skillRetention', name: 'Muscle Memory', icon: '🛠️', kind: 'birth', maxRank: 6, baseCost: 10, growth: 1.5, description: 'A skill learns 2× more per rank (×13 at full rank) until it is back to the most a past life gave it; past that, the ordinary pace.' },
  { id: 'rememberedManuals', name: 'Remembered Scriptures', icon: '📖', kind: 'birth', maxRank: 1, baseCost: 30, growth: 1, description: 'Every cultivation manual you learned stays in your memory, and you may choose the one the next life begins on. Techniques are kept by Remembered Arts, in the Body branch.' },
  { id: 'rememberedTechniques', name: 'Remembered Arts', icon: '📜', kind: 'birth', maxRank: 1, baseCost: 40, growth: 1, description: 'Every combat technique and every forging method for a forged body you learned stays in your memory. Cultivation manuals are kept by Remembered Scriptures, in the Life branch.' },
  { id: 'soulBoundAbode', name: 'Soul-Bound Abode', icon: '🏡', kind: 'birth', maxRank: 1, baseCost: 60, growth: 1, description: 'Your cave abode, location and rooms, waits for you in the next life, and you may choose which saved layout it opens on.' },
  { id: 'beastThatWaits', name: 'The Beast That Waits', icon: '🥚', kind: 'birth', maxRank: 1, baseCost: 45, growth: 1, description: 'One beast you choose before the wheel comes back to you in the next life as soon as you have a beast pen, already hatched: the same kind, the same name, the same gift, and its cross if it was one. Its level, its evolution and its blood purity stay with the life that raised it.' },
  { id: 'cultivationMemory', name: 'Echoes of Cultivation', icon: '🧘', kind: 'passive', maxRank: 10, baseCost: 6, growth: 1.35, perRank: [{ key: 'cultivationPct', value: 5 }], description: 'Your soul remembers the way qi flows: +5% cultivation per rank.' },
  // The doc of 2026-12-06 (Ascendant_Dao_Imprint_Perk_Rework.md): a node that pays on the ground a life
  // walks again, where a repeat climb earns only a quarter. Echoes of Cultivation stays as it was.
  { id: 'firstMountain', name: 'First Mountain', icon: '⛰️', kind: 'carry', maxRank: 1, baseCost: 6, growth: 1, description: 'The first 30 minutes of cultivation in each life go twice as fast, while you are below the furthest stage any life before reached. The clock runs only while you meditate or sit in seclusion.' },
  { id: 'craftMemory', name: 'Craftsman’s Soul', icon: '⚒️', kind: 'passive', maxRank: 5, baseCost: 5, growth: 1.4, perRank: [{ key: 'skillXpPct', value: 4 }], description: '+4% skill XP per rank. Apprentice’s Notebook: choose a profession, and the first five recipes of it you complete this life learn three times as much.' },
  { id: 'daoMemory', name: 'Dao Memory', icon: '☯️', kind: 'passive', maxRank: 5, baseCost: 6, growth: 1.4, perRank: [{ key: 'insightPct', value: 5 }], description: '+5% Dao insight per rank. A Question Worth Asking: name an awake Dao each realm, and its first three genuine insights there count twice.' },
  // Long Life gave +15 years a rank, which stopped mattering a realm or two in, once lifespans grew
  // with every realm (mrityunjay's report). Its id stays, so the ranks already engraved carry over.
  { id: 'longLife', name: 'Wisdom of Age', icon: '🦉', kind: 'passive', maxRank: 5, baseCost: 8, growth: 1.5, description: 'The longer a life lasts, the more it knows: +1% cultivation and skill XP per rank for every 5 days this life has lived, up to +15% a rank (+25% with Ageless). It multiplies your other bonuses.' },
  { id: 'heavensFavor', name: 'Heaven’s Favour', icon: '🌟', kind: 'passive', maxRank: 3, baseCost: 12, growth: 1.8, perRank: [{ key: 'opportunityChancePct', value: 10 }], description: '+10% chance of encounters per rank. An Appointment with Fate: once a realm, ask for a kind of encounter (people, discovery, insight or battle), and the next one that finds you is of that kind.' },
  // The imprint tree's own (the owner's skill tree, 2026-10-23): more to spend imprints on, each a
  // small, lasting edge, deeper in the tree the dearer. Players asked for sinks for their imprints.
  { id: 'steadyBase', name: 'Steady Base', icon: '🪨', kind: 'passive', maxRank: 5, baseCost: 10, growth: 1.5, perRank: [{ key: 'breakthroughChance', value: 1 }], description: '+1 breakthrough chance per rank. The Second Attempt: after a failed breakthrough, the next try at the same wall gains 10 more, under the usual ceiling. A success clears it.' },
  { id: 'deepDantian', name: 'Deep Dantian', icon: '🌊', kind: 'passive', maxRank: 5, baseCost: 14, growth: 1.5, perRank: [{ key: 'maxQiPct', value: 4 }], description: '+4% maximum Qi per rank. Overflowing Dantian: a full stage banks up to 20 minutes of your meditation, paid out after your next successful breakthrough. It never pays the breakthrough itself.' },
  { id: 'calmQi', name: 'Calm Qi', icon: '🍃', kind: 'passive', maxRank: 3, baseCost: 12, growth: 1.6, perRank: [{ key: 'turbulenceDecayPct', value: 10 }], description: 'Unsettled qi settles 10% faster per rank. Still Waters: the first seclusion of each realm clears half your turbulence.' },
  { id: 'purityRemembered', name: 'Purity Remembered', icon: '💎', kind: 'passive', maxRank: 5, baseCost: 22, growth: 1.5, perRank: [{ key: 'purityCapFlat', value: 1 }], description: '+1 purity cap per rank. Clear as Jade: once a life, a refining trial toward a grade a life before held is rolled twice and keeps the better. The price is as ever.' },
  { id: 'unshakenBase', name: 'Unshaken Base', icon: '🗻', kind: 'passive', maxRank: 3, baseCost: 20, growth: 1.6, perRank: [{ key: 'stabilityPct', value: 5 }], description: '+5% stability per rank. Foundation Stone: a Foundation one grade below the finest any life held can be raised that step by a refining trial that cannot fail. Its hours and price are as ever.' },
  { id: 'heartOfDao', name: 'Heart of the Dao', icon: '🪷', kind: 'passive', maxRank: 3, baseCost: 12, growth: 1.6, perRank: [{ key: 'heartDemonResist', value: 5 }], description: '+5 heart demon resistance per rank. Know Your Demon: after a lost trial, its strongest demon is known; prepare an answer and it weighs a quarter less at your next.' },
  { id: 'acupointEcho', name: 'Acupoint Echo', icon: '✨', kind: 'passive', maxRank: 4, baseCost: 14, growth: 1.5, perRank: [{ key: 'acupointChancePct', value: 5 }], description: 'The Heavenly and Immortal Gates give way more readily: +5% breach chance a rank (the odds still stop at 60%). A Gate Worn Thin: two failed breaches of one gate, paid in full, earn a try without materials.' },
  { id: 'tribulationMemory', name: 'Lightning Remembered', icon: '⚡', kind: 'passive', maxRank: 4, baseCost: 24, growth: 1.5, perRank: [{ key: 'tribulationResistPct', value: 5 }], description: '+5% tribulation resistance per rank. Lightning Rod: choose a warding talisman, and it turns half as much again on the first bolt of each storm.' },
  { id: 'bodyMemory', name: 'Body Remembered', icon: '🫀', kind: 'passive', maxRank: 5, baseCost: 8, growth: 1.45, perRank: [{ key: 'maxHpPct', value: 4 }], description: '+4% health per rank. Iron Before Flesh: after a major breakthrough, your next three ordinary fights each open behind a shield of a quarter of your health.' },
  { id: 'warriorMemory', name: 'Warrior’s Echo', icon: '⚔️', kind: 'passive', maxRank: 5, baseCost: 10, growth: 1.45, perRank: [{ key: 'attackPct', value: 3 }], description: '+3% attack per rank. Read the Opening: your first blow against a beast you have already beaten this life lands twice as hard.' },
  { id: 'pathMemory', name: 'The Path Remembered', icon: '🥋', kind: 'passive', maxRank: 4, baseCost: 14, growth: 1.5, perRank: [{ key: 'pathXpPct', value: 5 }], description: '+5% path XP per rank. Walk Beside My Shadow: path XP is doubled until the path is halfway back to the best any life brought it to.' },
  { id: 'temperedSoul', name: 'Tempered Soul', icon: '🔥', kind: 'passive', maxRank: 4, baseCost: 18, growth: 1.5, perRank: [{ key: 'temperingPct', value: 5 }], description: '+5% tempering per rank. Tempering Mold: two failed Tempering Trials, paid in full, earn one retry free of materials.' },
  { id: 'gathererSoul', name: 'Gatherer’s Eye', icon: '🌿', kind: 'passive', maxRank: 5, baseCost: 8, growth: 1.45, perRank: [{ key: 'gatherYieldPct', value: 4 }], description: '+4% gathering yield per rank. Gather to Order: name an ingredient and how many you want; every third gathering that gives it gives one more, until you hold that many.' },
  { id: 'artisanHands', name: 'Artisan’s Hands', icon: '🏺', kind: 'passive', maxRank: 5, baseCost: 16, growth: 1.5, perRank: [{ key: 'craftQualityFlat', value: 1 }], description: '+1 craft quality per rank. A Maker’s Mark: after three batches in a row of one recipe come out below the grade you want, the next is lifted a grade.' },
  { id: 'swiftHands', name: 'Swift Hands', icon: '🪶', kind: 'passive', maxRank: 5, baseCost: 14, growth: 1.5, perRank: [{ key: 'skillSpeedPct', value: 3 }], description: '+3% skill speed per rank. A Day at the Kiln: after five completions in a row of one recipe, the rest of the run is a quarter faster.' },
  { id: 'lootMemory', name: 'Treasure Sense', icon: '🎁', kind: 'passive', maxRank: 4, baseCost: 16, growth: 1.55, perRank: [{ key: 'lootChancePct', value: 5 }], description: 'You feel where the good things fall.' },
  { id: 'huntersList', name: 'The Hunter’s List', icon: '🎯', kind: 'passive', maxRank: 1, baseCost: 18, growth: 1, description: 'Mark one ordinary drop of a beast you have defeated. After five of its kills without it, the sixth always gives it. One mark at a time; a new mark starts the count again.' },
  // The confluences, where two branches meet (an interconnected network, the owner's ask after
  // ChatGPT's advice): each opens from the outer node of either branch beside it.
  { id: 'qiAndTruth', name: 'Qi and Truth', icon: '🌀', kind: 'passive', maxRank: 3, baseCost: 30, growth: 1.6, perRank: [{ key: 'qiRegenPct', value: 5 }], description: '+5% Qi regeneration per rank. After the first breakthrough of each realm, name an awake Dao: its next three genuine insights in this realm count twice (never on top of A Question Worth Asking).' },
  { id: 'mindOverFlesh', name: 'Mind over Flesh', icon: '🧠', kind: 'passive', maxRank: 3, baseCost: 30, growth: 1.6, perRank: [{ key: 'soulDefensePct', value: 5 }], description: '+5% soul defence per rank. Once a fight, below 30% health, a fifth of your Qi raises a barrier that halves the next two blows. You can keep it from rising.' },
  { id: 'forgedBody', name: 'Forged Body', icon: '🛡️', kind: 'passive', maxRank: 3, baseCost: 30, growth: 1.6, perRank: [{ key: 'physiquePct', value: 4 }], description: '+4% physique per rank. Bind the robe you wear: every fifth paid tempering session in it strengthens it, three times at most. A new robe starts again.' },
  { id: 'luckyHands', name: 'Lucky Hands', icon: '🤲', kind: 'passive', maxRank: 3, baseCost: 30, growth: 1.6, perRank: [{ key: 'preserveChancePct', value: 3 }], description: '+3% chance per rank to keep a craft’s ingredients. The first whole craft of each artisan recipe in a life makes one more of its ordinary output.' },
  { id: 'gentleFate', name: 'Gentle Fate', icon: '🌙', kind: 'passive', maxRank: 3, baseCost: 30, growth: 1.6, perRank: [{ key: 'hpRegenPct', value: 5 }], description: '+5% health regeneration per rank. A kind deed for someone with a name earns a rescue: the next time a secret realm throws you out, half your unsecured bag is kept.' },
  { id: 'patientFields', name: 'Patient Fields', icon: '🌾', kind: 'passive', maxRank: 3, baseCost: 30, growth: 1.6, perRank: [{ key: 'farmingYieldPct', value: 5 }], description: '+5% farming yield per rank. Turn on replanting: while you cultivate or sit in seclusion, a field you planted by hand is sown again from your own seed when it is harvested.' },
  // The keystones, one at the end of each branch: dear, single-rank, and only for a branch
  // walked to its end (every node it grows from). They gave less than their branch's first node for
  // four times the imprints (Enlightened Soul's +15% insight beside Dao Memory's +25%, mrityunjay's
  // report), so they pay like the end of a branch now, 2026-11-01.
  { id: 'heartOfFurnace', name: 'Heart of the Furnace', icon: '🔆', kind: 'passive', maxRank: 1, baseCost: 260, growth: 1, perRank: [{ key: 'cultivationPct', value: 40 }, { key: 'breakthroughChance', value: 5 }], description: 'The whole of the Cultivation branch, burning as one: +40% cultivation and +5 breakthrough chance. Once a realm, arm it with a full Overflowing Dantian bank: a failed breakthrough burns the bank for a second roll.' },
  { id: 'enlightenedSoul', name: 'Enlightened Soul', icon: '🕉️', kind: 'passive', maxRank: 1, baseCost: 240, growth: 1, perRank: [{ key: 'insightPct', value: 50 }], description: '+50% Dao insight. Bind two awake Daos for this life: a quarter of every genuine insight in the first is also gained in the second.' },
  { id: 'indomitableFrame', name: 'Indomitable Frame', icon: '🏯', kind: 'passive', maxRank: 1, baseCost: 240, growth: 1, perRank: [{ key: 'maxHpPct', value: 25 }, { key: 'attackPct', value: 15 }], description: '+25% health and +15% attack. Once a boss fight, a blow that would end you leaves you on 1, behind a shield.' },
  { id: 'grandmasterLegacy', name: 'Grandmaster’s Legacy', icon: '🎖️', kind: 'passive', maxRank: 1, baseCost: 220, growth: 1, perRank: [{ key: 'skillXpPct', value: 30 }, { key: 'craftQualityFlat', value: 3 }], description: '+30% skill XP and +3 craft quality. Choose a signature recipe; once a realm, two batches’ ingredients make one masterwork of it at the top ordinary grade, for sure.' },
  { id: 'childOfHeaven', name: 'Child of Heaven', icon: '☀️', kind: 'passive', maxRank: 1, baseCost: 180, growth: 1, perRank: [{ key: 'luckFlat', value: 5 }, { key: 'lootChancePct', value: 5 }], description: 'Heaven has noticed you, and for once it is pleased. Once in each realm, Heaven’s Favour: name a boss you have defeated and one of its drops, and the next time it falls that drop is rolled a second time; or choose your next encounter from three. Unused, it is gone when you break into the next realm.' },
  { id: 'ageless', name: 'Ageless', icon: '⏳', kind: 'passive', maxRank: 1, baseCost: 220, growth: 1, perRank: [{ key: 'lifespanPct', value: 25 }], description: 'A quarter more lifespan in every realm, and Wisdom of Age grows to +25% a rank. Once a life, as old age comes, buy a final retreat: a tenth of this realm’s lifespan more, for spirit stones.' },
  { id: 'pillTolerance', name: 'Seasoned Meridians', icon: '🧪', kind: 'passive', maxRank: 4, baseCost: 10, growth: 1.5, perRank: [{ key: 'toxicityThreshold', value: 5 }], description: '+5 toxicity tolerance per rank. Choose a familiar pill once a life: its first dose in each realm leaves no toxicity.' },
  // What a life carries forward (data/carry.ts): each answers to a deed of the life before.
  { id: 'wallRemembers', name: 'The Wall Remembers', icon: '🧱', kind: 'carry', maxRank: 1, baseCost: 24, growth: 1, description: 'The first failed breakthrough of a life at a wall an earlier life broke through gives back all the Qi it took. Pills, time and wounds still count.' },
  { id: 'unfinishedVerse', name: 'The Unfinished Verse', icon: '🖋️', kind: 'carry', maxRank: 1, baseCost: 24, growth: 1, description: 'Inscribe one unfinished Dao. Half of what you earned in it this life is banked, up to a level, and given back over your first three genuine insights in it in the next life. What was carried or given does not count.' },
  { id: 'familiarOpponent', name: 'A Familiar Opponent', icon: '👹', kind: 'carry', maxRank: 1, baseCost: 30, growth: 1, description: 'Remember one boss you defeated. In the next life, the first time its habit would show against you, it does not.' },
  { id: 'mastersMargin', name: 'The Master’s Margin', icon: '📝', kind: 'carry', maxRank: 1, baseCost: 35, growth: 1, description: 'Note one lost recipe you made. Its first three batches in the next life each give back their dearest ordinary ingredient.' },
  { id: 'unpaidKindness', name: 'An Unpaid Kindness', icon: '🎐', kind: 'carry', maxRank: 1, baseCost: 45, growth: 1, description: 'Someone you helped remembers. In the next life they seek you out and repay it: shelter, a merchant’s introduction, what their elder learned, or a favour that turns your next wound away.' },
  { id: 'discipleRemembers', name: 'A Disciple Remembers', icon: '🪴', kind: 'carry', maxRank: 1, baseCost: 90, growth: 1, description: 'Give a disciple a task before the wheel: a garden, your teaching or a letter. Return to them in the next life. The longer they had, the more waits.' },
  { id: 'sealedBreath', name: 'Sealed Breath', icon: '🫁', kind: 'carry', maxRank: 1, baseCost: 24, growth: 1, description: 'Open the door of a seclusion with its term held: the days served and what waits behind it stay as they are until you take it up again. One term held at a time, as often as you like; days count only behind the door.' },
  { id: 'mirrorAnswers', name: 'Mirror Answers', icon: '🪞', kind: 'carry', maxRank: 1, baseCost: 35, growth: 1, description: 'Answer each demon of a heart demon trial, once a life: own what it said, for 8% more resolve at its next trial, or change your answer, for an hour of doubled cultivation if you pass it.' },
  { id: 'scarsIntoScripture', name: 'Scars into Scripture', icon: '📜', kind: 'carry', maxRank: 1, baseCost: 45, growth: 1, description: 'Once a life, poison, cold qi or a soul scar you have healed from before comes back for half as long: the body remembers how it healed.' },
  { id: 'offHand', name: 'Off Hand', icon: '🤚', kind: 'carry', maxRank: 1, baseCost: 40, growth: 1, description: 'Remember a second path you trained. In the next life, taken up as your second path again, it learns three times as fast until it is back to half its old level.' },
  { id: 'roadNotTaken', name: 'The Road Not Taken', icon: '🛤️', kind: 'carry', maxRank: 1, baseCost: 20, growth: 1, description: 'Mark an ordinary encounter you let pass. In the next life it comes to you once more. Or call one you let pass back in this life, once.' },
  { id: 'oneMoreBid', name: 'One More Bid', icon: '🔨', kind: 'carry', maxRank: 1, baseCost: 40, growth: 1, description: 'Once a life, when a lot you bid on goes to someone else, a second seller offers the same goods at their opening price, with nobody else bidding. Unbought when the hall closes, it is held for its next opening.' },
  { id: 'bloodlineLedger', name: 'Bloodline Ledger', icon: '📒', kind: 'carry', maxRank: 1, baseCost: 40, growth: 1, description: 'Write down a pairing that laid an egg in your Beast Pen. In the next life, the same two kinds paired again lay their first egg at once, and a cross’s first egg always quickens.' },
  { id: 'lastGoodSeed', name: 'The Seed Vault', icon: '🌱', kind: 'carry', maxRank: 1, baseCost: 24, growth: 1, description: 'Register a crop you harvested. In the next life, once you can grow it, seed enough to plant every field you have waits for you. Nothing leaves your bag.' },
  { id: 'nameOnGate', name: 'Name on the Gate', icon: '⛩️', kind: 'carry', maxRank: 1, baseCost: 30, growth: 1, description: 'Die an Elder of a sect, still its member. In the next life, once, its gate opens to you even if your karma would not: a letter, a duel or a day of service, by its nature. Once inside, choose one privilege of your old rank. No rank or contribution comes with it.' },
  { id: 'emptyChair', name: 'The Empty Chair', icon: '🪑', kind: 'carry', maxRank: 1, baseCost: 35, growth: 1, description: 'Leave a letter in your abode about a treasure lead you were following. In the next life, reading it takes up that trail again where you left it; if the treasure is already yours, it points somewhere else.' },
  { id: 'twinReflections', name: 'Twin Reflections', icon: '🎎', kind: 'carry', maxRank: 1, baseCost: 60, growth: 1, description: 'Name two Daos you mastered in one life. In the next, whichever wakes first brings the other up beside it, to the same level, once, though its own realm has not come yet.' },
  { id: 'oneBreathTwoTruths', name: 'One Breath, Two Truths', icon: '☯️', kind: 'carry', maxRank: 1, baseCost: 160, growth: 1, description: 'At the gate of a realm from Core Formation on, fight a Dao trial for an awake Dao you have not mastered: kept, it gives that Dao 25 comprehension. Once a gate, three a life, and no title.' },
  { id: 'smithsOwnBones', name: 'Smith’s Own Bones', icon: '🦴', kind: 'carry', maxRank: 1, baseCost: 160, growth: 1, description: 'Name a body you tempered to Grade 6. In the next life, forging it again is either twice as fast until Grade 3, or forgives its first two failed Tempering Trials. Your choice.' },
  { id: 'travelingAlmanac', name: 'Traveling Almanac', icon: '📖', kind: 'carry', maxRank: 1, baseCost: 60, growth: 1, description: 'Write down a herb, ore, wood or material you have found. In the next life, every third gathering of it gives it twice over. Once in each realm you may write down another instead.' },
  { id: 'incenseAcrossLifetimes', name: 'Incense Across Lifetimes', icon: '🪔', kind: 'carry', maxRank: 1, baseCost: 160, growth: 1, description: 'Remember a plague village or a beset caravan you helped or turned away. In the next life, go back once: those you helped offer hospitality or let you pay for repairs; those you turned away let you make amends, at a cost, or leave. Helped, it becomes a rest stop you can use once a realm.' },
  { id: 'ashesOfStorm', name: 'Ashes of the Storm', icon: '⚱️', kind: 'carry', maxRank: 1, baseCost: 40, growth: 1, description: 'Once a realm, a tribulation you fail gives back half the warding talismans it burned, rounded up, and tells you what broke you.' },
  // The twelve extra perks of the Imprint rework (2026-12-06): each a mechanic of its own, chosen on the Legacy page.
  { id: 'borrowedDawn', name: 'Borrowed Dawn', icon: '🌅', kind: 'passive', maxRank: 1, baseCost: 60, growth: 1, description: 'Before you leave, choose how your first hour away is spent: progress as ever, or stability, which sets half of that hour’s Qi aside as +5% on your next breakthrough.' },
  { id: 'sparePill', name: 'The Spare Pill', icon: '💊', kind: 'passive', maxRank: 1, baseCost: 70, growth: 1, description: 'Arm it before a breakthrough. If the roll would have held without your pills, one of them comes back. Once a realm.' },
  { id: 'thirdAnswer', name: 'A Third Answer', icon: '❔', kind: 'passive', maxRank: 1, baseCost: 50, growth: 1, description: 'Once a realm, set a Dao riddle aside after reading it, before your first guess, and draw one of another Dao you have glimpsed. The day’s riddle is still the one you have.' },
  { id: 'daoWorkshop', name: 'Dao in the Workshop', icon: '⚒️', kind: 'passive', maxRank: 1, baseCost: 70, growth: 1, description: 'Bind an awake elemental Dao to a craft that suits it for this life. The first ten crafts of each realm teach it 1% of a level each: a smith can train Fire while forging.' },
  { id: 'bodyRemembers', name: 'The Body Remembers Its Shape', icon: '🦴', kind: 'passive', maxRank: 1, baseCost: 80, growth: 1, description: 'Rebuilding a body a life before finished, choose one of its gifts: it counts a grade early, from the moment you begin it.' },
  { id: 'rivalWorthKeeping', name: 'A Rival Worth Keeping', icon: '🤺', kind: 'passive', maxRank: 1, baseCost: 50, growth: 1, description: 'Mark a friendly rival as your sparring partner. Once a realm, spar their build for a quarter of a level of your path. A loss costs no friendship.' },
  { id: 'salvagePrototype', name: 'Salvage the Prototype', icon: '🔧', kind: 'passive', maxRank: 1, baseCost: 50, growth: 1, description: 'Once a realm, take apart a lowest-grade piece of a recipe you know: its ordinary ingredients come back, one batch’s worth.' },
  { id: 'masterApprentice', name: 'Master and Apprentice', icon: '🧑‍🎓', kind: 'passive', maxRank: 1, baseCost: 90, growth: 1, description: 'Set an apprentice to a recipe you know, with five batches of ingredients set aside. They make them at the ordinary pace while you work at anything else.' },
  { id: 'collectorsBargain', name: 'A Collector’s Bargain', icon: '📚', kind: 'passive', maxRank: 1, baseCost: 60, growth: 1, description: 'Trade three of one boss trophy for one of the same boss you have never had. Treasures, keys and gear keep their own roads.' },
  { id: 'returningCustomer', name: 'Returning Customer', icon: '🛒', kind: 'passive', maxRank: 1, baseCost: 40, growth: 1, description: 'Choose a wandering merchant you have bought from. At their stall, have one listing held at its price until their next visit, and collect it from wherever you are. One hold at a time.' },
  { id: 'heirloomChest', name: 'The Heirloom Chest', icon: '🧰', kind: 'passive', maxRank: 1, baseCost: 90, growth: 1, description: 'Seal one ordinary weapon or tool before the wheel. The next life takes it back from the chest once its realm can wield it.' },
  { id: 'guardianGate', name: 'Guardian at the Gate', icon: '🐾', kind: 'passive', maxRank: 1, baseCost: 70, growth: 1, description: 'While you are in seclusion, the beast at your side (not hunting, not breeding) guards the abode. It turns away the first raid of each realm.' },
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

  // The twelve extra perks (the Imprint rework, 2026-12-06), placed clear of the rest.
  { perk: 'borrowedDawn', branch: 'cultivation', ring: 5.2, side: 0, angle: -102, from: ['calmQi'] },
  { perk: 'sparePill', branch: 'cultivation', ring: 5.55, side: 0, angle: -113, from: ['deepDantian'] },
  { perk: 'thirdAnswer', branch: 'dao', ring: 2.65, side: 0, angle: -11, from: ['heartOfDao'] },
  { perk: 'daoWorkshop', branch: 'dao', ring: 3.8, side: 0, angle: -15, from: ['acupointEcho'] },
  { perk: 'bodyRemembers', branch: 'body', ring: 1.75, side: 0, angle: 56, from: ['bodyMemory'] },
  { perk: 'rivalWorthKeeping', branch: 'body', ring: 4.2, side: 0, angle: 19, from: ['warriorMemory'] },
  { perk: 'salvagePrototype', branch: 'craft', ring: 5.05, side: 0, angle: 102, from: ['skillRetention'] },
  { perk: 'masterApprentice', branch: 'craft', ring: 6.05, side: 0, angle: 130, from: ['artisanHands'] },
  { perk: 'collectorsBargain', branch: 'fortune', ring: 5.95, side: 0, angle: 142, from: ['lootMemory'] },
  { perk: 'returningCustomer', branch: 'fortune', ring: 1.75, side: 0, angle: 124, from: ['innateLuck'] },
  { perk: 'heirloomChest', branch: 'life', ring: 5.75, side: 0, angle: 201, from: ['inheritedWealth'] },
  { perk: 'guardianGate', branch: 'life', ring: 5.55, side: 0, angle: 233, from: ['inheritedWealth'] },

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
