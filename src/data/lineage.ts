import type { Modifier } from './types';

// Master and Disciple (师徒). See docs/SPEC.md (M11) §3.
//
// The genre's central relationship, and the one thing a cultivator cannot buy. A master gives you
// a shortcut you did not earn and a debt you did. Disciples give the opposite: they cost you time,
// and they hand back understanding, because explaining a thing is how you find out you knew it.
//
// This is deliberately not the same as the disciples in your own sect. Those are staff. These are
// lineage: three at most, taught by hand, and they make you better at the Dao rather than richer.
// Once one has broken through under you, they can graduate into the sect you founded
// (systems/ownSect.ts, graduateDisciple), as loyal staff, which frees their place for someone new.

export interface MasterDef {
  id: string;
  name: string;
  title: string;
  /**
   * The band of the road this master is for.
   *
   * `maxRealm` is the old rule: nobody takes a student who has already come further than they can
   * teach. `minRealm` is the other half of it, and the reason masters could not be written for the
   * upper realms before — without it, a Body Tempering novice could bow to somebody who teaches
   * Great Ascension and collect the modifiers on their first afternoon.
   */
  minRealm: number;
  /** Highest realm you may still be at when you ask to be taken in. */
  maxRealm: number;
  description: string;
  /** The figure drawn when they visit your hall (world3d/residents.ts), for those written as he or she. */
  figure?: 'male' | 'female';
  /** What serving them is worth while the bond stands. */
  modifiers: Modifier[];
  /** The scroll they press on you the first day. An ordinary item, so reading it works as usual. */
  gift: string | null;
  /** One line they say when guidance actually helps. */
  guidance: string;
  /** The favour you may call in exactly once: its words, and in plain terms what it does (systems/favours.ts). */
  favour: { name: string; description: string; effect: string };
}

export const MASTERS: MasterDef[] = [
  {
    id: 'swordHermit',
    figure: 'male',
    minRealm: 0,
    name: 'The Hermit of Cold Pine Ridge',
    title: 'a swordsman who stopped competing',
    maxRealm: 2,
    description:
      'He has not drawn on a living person in sixty years and does not intend to start. He will teach you the draw anyway, because he thinks not needing it is the point.',
    modifiers: [
      { key: 'swordIntentGainPct', value: 25 },
      { key: 'attackPct', value: 8 },
      { key: 'insightPct', value: 10 },
    ],
    gift: 'tech_flowing_water',
    guidance: 'He corrects your wrist by two degrees and says nothing else for an hour.',
    favour: {
      name: 'One cut',
      description: 'He answers once, for one fight. Your next tribulation is met with his sword beside yours.',
      effect: 'Every bolt of your next tribulation is 40% weaker.',
    },
  },
  {
    id: 'pillCrone',
    figure: 'female',
    minRealm: 0,
    name: 'Grandmother Ye',
    title: 'an alchemist barred from three sects',
    maxRealm: 2,
    description:
      'Her furnace has not gone out in forty years. She was expelled for what she refined and readmitted for what it cured, twice, by the same sect.',
    modifiers: [
      { key: 'craftQualityFlat', value: 7 },
      { key: 'skillXpPct', value: 18 },
      { key: 'toxicityThreshold', value: 15 },
    ],
    gift: 'manual_nine_suns',
    guidance: 'She tells you which of your pills was going to fail, and why, before you light the furnace.',
    favour: {
      name: 'Her own furnace',
      description: 'She refines for you once. The next pill you attempt cannot fail.',
      effect: 'Your next alchemy attempt cannot be ruined.',
    },
  },
  {
    id: 'wanderingMonk',
    figure: 'male',
    minRealm: 0,
    name: 'The Monk Who Counts Stones',
    title: 'of no temple in particular',
    maxRealm: 3,
    description:
      'He walks a circuit of the region and has done for longer than anyone can account for. He says he is counting something. He will not say what.',
    modifiers: [
      { key: 'heartDemonResist', value: 22 },
      { key: 'insightPct', value: 18 },
      { key: 'tribulationResistPct', value: 10 },
    ],
    gift: null,
    guidance: 'He asks you a question you cannot answer, and the not-answering loosens something.',
    favour: {
      name: 'He stands with you',
      description: 'Your next heart demon trial is faced with company. It counts for a great deal.',
      effect: 'You pass your next heart demon, whatever it would have taken.',
    },
  },

  // Masters for the rest of the road.
  //
  // The first three all stop teaching at Core Formation, which meant that the genre's central
  // relationship was an early-game feature: you took a master for three realms and then walked
  // fifteen more alone. These six carry it the whole way, in bands, so that outgrowing a master is
  // a thing that happens to you rather than the end of the system.
  {
    id: 'ashGateWidow',
    figure: 'female',
    name: 'The Widow of the Ash Gate',
    title: 'who held a pass for nine days',
    minRealm: 2,
    maxRealm: 5,
    description:
      'She stood in the Ember Wastes gate while her sect withdrew behind her, and she is the only part of that sect still standing. She teaches the way she fought: without ornament.',
    modifiers: [
      { key: 'attackPct', value: 16 },
      { key: 'critChancePct', value: 6 },
      { key: 'maxHpPct', value: 12 },
    ],
    gift: 'tech_ten_thousand',
    guidance: 'She makes you hold a stance until it stops being a stance and starts being how you are standing.',
    favour: {
      name: 'She holds the line',
      description: 'She answers once. Your next defeat is turned aside: you survive a fight you should not have.',
      effect: 'The next time you would fall in a fight, you stand again with half your vitality.',
    },
  },
  {
    id: 'nineStarArchivist',
    figure: 'male',
    name: 'Elder Ku',
    title: 'who has never left the archive',
    minRealm: 2,
    maxRealm: 5,
    description:
      'Four decades in the Nine Star formation vaults and a deep suspicion of daylight. He does not teach you arrays so much as teach you to see that everything already is one.',
    modifiers: [
      { key: 'skillXpPct', value: 24 },
      { key: 'craftQualityFlat', value: 9 },
      { key: 'insightPct', value: 14 },
    ],
    gift: 'manual_flowing_river',
    guidance: 'He redraws one line of your work and the whole diagram stops fighting itself.',
    favour: {
      name: 'The vault opens',
      description: 'He signs you into the sealed shelves once. What you read there does not leave with you, but you do not need it to.',
      effect: 'At once: up to three of the Daos you have begun are comprehended to their next breakthrough.',
    },
  },
  {
    id: 'reedmoorButcher',
    figure: 'male',
    name: 'The Butcher of Reedmoor',
    title: 'who charges by the body',
    minRealm: 2,
    maxRealm: 5,
    description:
      'He is perfectly pleasant, keeps his word, and has killed more cultivators than the marsh has. He will teach anyone who can pay and does not ask what for.',
    modifiers: [
      { key: 'lifestealPct', value: 9 },
      { key: 'attackPct', value: 20 },
      { key: 'bloodQiGainPct', value: 18 },
    ],
    gift: 'tech_blood_surge',
    guidance: 'He shows you where a person comes apart, cheerfully, using you as the diagram.',
    favour: {
      name: 'A name off his list',
      description: 'He takes one contract on your behalf. Somebody who was going to be a problem stops being one.',
      effect: 'At once: the rival just above you on the stele is broken and drops below you. No karma.',
    },
  },
  {
    id: 'skySealingMonk',
    figure: 'male',
    name: 'The Sky-Sealing Monk',
    title: 'who has met eleven tribulations',
    minRealm: 5,
    maxRealm: 8,
    description:
      'He has been struck by heaven more times than anyone alive and speaks about it the way other people discuss weather. He teaches what to do in the half-second before the bolt lands.',
    modifiers: [
      { key: 'tribulationResistPct', value: 22 },
      { key: 'heartDemonResist', value: 30 },
      { key: 'maxHpPct', value: 18 },
    ],
    gift: 'tech_vajra',
    guidance: 'He describes the eleventh bolt in detail until you stop being afraid of the first.',
    favour: {
      name: 'He takes the bolt',
      description: 'Once, he stands in your tribulation in your place for one strike. He has done this before.',
      effect: 'In your next tribulation, the one bolt that would drop you below a quarter of your vitality does nothing.',
    },
  },
  {
    id: 'fallingStarMistress',
    figure: 'female',
    name: 'The Mistress of the Falling Star',
    title: 'who reads what has not happened yet',
    minRealm: 5,
    maxRealm: 8,
    description:
      'She knows roughly when you will break through and declines to say. Her students all describe the same thing: the sense of being slightly ahead of themselves.',
    modifiers: [
      { key: 'cultivationPct', value: 20 },
      { key: 'insightPct', value: 26 },
      { key: 'breakthroughChance', value: 8 },
    ],
    gift: null,
    guidance: 'She tells you to wait four days. On the fourth day it goes exactly as she did not say it would.',
    favour: {
      name: 'One certainty',
      description: 'She names the hour. Your next breakthrough attempt cannot fail, and you will never be sure she did anything.',
      effect: 'Your next breakthrough attempt succeeds, whatever its chance (a tribulation after it must still be survived).',
    },
  },
  {
    id: 'theOneWhoReturned',
    name: 'The One Who Came Back',
    title: 'who ascended, and did not stay',
    minRealm: 8,
    maxRealm: 12,
    description:
      'They went up. Whatever is above, they looked at it and came down again, and they will not discuss what changed their mind. They teach only those who are nearly at the same door.',
    modifiers: [
      { key: 'lifespanFlat', value: 400 },
      { key: 'cultivationPct', value: 30 },
      { key: 'tribulationResistPct', value: 25 },
    ],
    gift: null,
    guidance: 'They correct one assumption you did not know you were making, and a realm of work falls into place behind it.',
    favour: {
      name: 'What is up there',
      description: 'They answer the question once, plainly. Your next ascension is attempted by somebody who knows what they are walking into.',
      effect: 'Your next tribulation comes at heaven’s gentlest, and its heart demon is passed.',
    },
  },
  // The top realms had no master at all: above Golden Immortal, nobody would take you (Max4).
  {
    id: 'cloudCraneSovereign',
    name: 'The Sovereign of Cloud Crane Peak',
    title: 'who stopped climbing to watch others try',
    minRealm: 12,
    maxRealm: 14,
    description:
      'Their peak has no sect on it and no road up. Every few centuries someone finds the road anyway, and is allowed to stay.',
    modifiers: [
      { key: 'cultivationPct', value: 35 },
      { key: 'insightPct', value: 20 },
      { key: 'tribulationResistPct', value: 20 },
    ],
    gift: null,
    guidance: 'They watch you cultivate for a morning, then move one of your hands an inch. The rest of the day goes better.',
    favour: {
      name: 'The hour, named',
      description: 'They name the hour your next breakthrough will hold.',
      effect: 'Your next breakthrough attempt succeeds, whatever its chance (a tribulation after it must still be survived).',
    },
  },
  {
    id: 'namelessAncestor',
    name: 'The Ancestor Who Kept No Name',
    title: 'older than the sects that remember them',
    minRealm: 15,
    maxRealm: 17,
    description:
      'Three sects claim to have been founded by them. All three are wrong. They teach very rarely, and only those who are nearly at the end of the road.',
    modifiers: [
      { key: 'cultivationPct', value: 40 },
      { key: 'attackPct', value: 15 },
      { key: 'lifespanFlat', value: 1000 },
    ],
    gift: null,
    guidance: 'They say one sentence. You spend a week understanding it, and the week is not wasted.',
    favour: {
      name: 'Heaven, asked politely',
      description: 'They have spoken with heaven before, and it listened.',
      effect: 'Your next tribulation comes at heaven’s gentlest, and its heart demon is passed.',
    },
  },
  {
    id: 'sovereignOfTheEmptyThrone',
    name: 'The Sovereign of the Empty Throne',
    title: 'who ruled the Daos once, and gave it up',
    minRealm: 18,
    maxRealm: 20,
    description:
      'They sat the Dao Throne for an age and then stood up and walked away from it, and nobody has dared sit there since. They teach those who mean to sit there anyway.',
    modifiers: [
      { key: 'cultivationPct', value: 45 },
      { key: 'insightPct', value: 20 },
      { key: 'lifespanFlat', value: 1500 },
    ],
    gift: null,
    guidance: 'They make you sit on a plain stool for a day and tell them what it is like to rule. The answer you give at sunset is better than the one at dawn.',
    favour: {
      name: 'The throne, lent',
      description: 'For one attempt, they let you borrow the authority they gave up.',
      effect: 'Your next breakthrough attempt succeeds, whatever its chance (a tribulation after it must still be survived).',
    },
  },
  {
    id: 'weaverWhoCutHerOwnThread',
    name: 'The Weaver Who Cut Her Own Thread',
    title: 'who wove fates for heaven, and then cut hers loose',
    minRealm: 21,
    maxRealm: 23,
    description:
      'She sat at heaven’s loom for longer than there have been stars, and one day she took the shears to her own thread and walked out. She teaches those who mean to do the same.',
    modifiers: [
      { key: 'cultivationPct', value: 50 },
      { key: 'tribulationResistPct', value: 15 },
      { key: 'luckFlat', value: 5 },
    ],
    gift: null,
    guidance: 'She hands you a thread and a pair of shears and waits. You do not cut it. She nods, as if that was the lesson, and perhaps it was.',
    favour: {
      name: 'A storm unwoven',
      description: 'For one tribulation, she pulls out the threads heaven’s anger is made of.',
      effect: 'Your next tribulation comes as gently as heaven’s storms ever come, and she sits with you through the heart demon after it.',
    },
  },
  {
    id: 'keeperOfTheFirstFire',
    name: 'The Keeper of the First Fire',
    title: 'who kept the one fire burning before there was a world to warm',
    minRealm: 24,
    maxRealm: 26,
    description:
      'Before heaven and earth were parted there was one fire, and somebody sat beside it. They are sitting there still, and they will show you how to hold what was here first.',
    modifiers: [
      { key: 'cultivationPct', value: 55 },
      { key: 'insightPct', value: 15 },
      { key: 'luckFlat', value: 5 },
    ],
    gift: null,
    guidance: 'They pass you a coal from the first fire. It does not burn your hand, and when you look up they are smiling as if it ought to have.',
    favour: {
      name: 'A coal from the first fire',
      description: 'For one breakthrough, they lend you the fire that was here before heaven.',
      effect: 'Your next breakthrough attempt succeeds, whatever its chance (a tribulation after it must still be survived).',
    },
  },
  {
    id: 'firstLawgiver',
    name: 'The First Lawgiver',
    title: 'who set the first law in chaos, and lived to break it',
    minRealm: 27,
    maxRealm: 29,
    description:
      'Before there was a single law anywhere, she set one down in the chaos and watched it hold. She has broken most of her own laws since, and will teach you which were worth keeping.',
    modifiers: [
      { key: 'cultivationPct', value: 60 },
      { key: 'tribulationResistPct', value: 18 },
      { key: 'luckFlat', value: 6 },
    ],
    gift: null,
    guidance: 'She writes a law on your palm in a script nobody reads any more. It fades, and you find you are keeping it anyway.',
    favour: {
      name: 'A law against lightning',
      description: 'For one tribulation, she sets down a law that heaven’s storm must keep.',
      effect: 'Your next tribulation comes as gently as heaven’s storms ever come, and she sits with you through the heart demon after it.',
    },
  },
  {
    id: 'smithOfTwoWorlds',
    name: 'The Smith of Two Worlds',
    title: 'who made a universe, unmade it, and made it better',
    minRealm: 30,
    maxRealm: 32,
    description:
      'They struck a universe on the forge of genesis, lived in it an age, took it apart and struck it again. They teach the ones who mean to make worlds, and mostly they teach patience.',
    modifiers: [
      { key: 'cultivationPct', value: 65 },
      { key: 'insightPct', value: 18 },
      { key: 'luckFlat', value: 6 },
    ],
    gift: null,
    guidance: 'They hand you a hammer and a lump of nothing, and watch you hit it for a day. At sunset they nod: it is starting to be something.',
    favour: {
      name: 'A world struck right',
      description: 'For one breakthrough, they strike your next step on their anvil until it holds.',
      effect: 'Your next breakthrough attempt succeeds, whatever its chance (a tribulation after it must still be survived).',
    },
  },
  {
    id: 'oneWhoForgotTheirName',
    name: 'The One Who Forgot Their Name',
    title: 'who wrote their name into the Dao, and let the rest of themselves go',
    minRealm: 33,
    maxRealm: 35,
    description:
      'They wrote their name on the last page of the Dao so long ago that they no longer remember it, only that it is there. They teach whoever comes looking for the same page.',
    modifiers: [
      { key: 'cultivationPct', value: 70 },
      { key: 'insightPct', value: 20 },
      { key: 'luckFlat', value: 7 },
    ],
    gift: null,
    guidance: 'They ask you your name, and listen to it as if it were the first time anyone had said a name aloud.',
    favour: {
      name: 'A name for the storm',
      description: 'For one tribulation, they speak the storm’s own name, and it listens.',
      effect: 'Your next tribulation comes as gently as heaven’s storms ever come, and they sit with you through the heart demon after it.',
    },
  },
  {
    id: 'walkerWhoCameBack',
    name: 'The Walker Who Came Back',
    title: 'who went to the end of the gaps, and did not care for it',
    minRealm: 36,
    maxRealm: 38,
    description:
      'They have walked every gap there is, and they came back with one piece of advice, which is to carry less. They teach out of doors, somewhere between two places.',
    modifiers: [
      { key: 'cultivationPct', value: 75 },
      { key: 'attackPct', value: 22 },
      { key: 'luckFlat', value: 7 },
    ],
    gift: null,
    guidance: 'They walk beside you for a while and take something out of your pack, and it turns out you did not need it.',
    favour: {
      name: 'A known way through',
      description: 'For one breakthrough, they walk you round the part where people fall.',
      effect: 'Your next breakthrough attempt succeeds, whatever its chance (a tribulation after it must still be survived).',
    },
  },
  {
    id: 'firstDraftOfYou',
    name: 'The First Draft',
    title: 'who was you, before somebody changed their mind',
    minRealm: 39,
    maxRealm: 41,
    description:
      'They were the first draft of a cultivator very like you, and they were struck out with one line. They have read everything since, and they make notes.',
    modifiers: [
      { key: 'cultivationPct', value: 80 },
      { key: 'insightPct', value: 24 },
      { key: 'luckFlat', value: 8 },
    ],
    gift: null,
    guidance: 'They read your last year back to you, and they cross out one sentence. You find you can do without it.',
    favour: {
      name: 'A note in the margin',
      description: 'For one tribulation, they write a word in heaven’s margin, and heaven reads it.',
      effect: 'Your next tribulation comes as gently as heaven’s storms ever come, and they sit with you through the heart demon after it.',
    },
  },
];

export const MASTER_BY_ID: Record<string, MasterDef> = Object.fromEntries(MASTERS.map((m) => [m.id, m]));

/** In-game days between one piece of guidance and the next. */
export const GUIDANCE_INTERVAL_DAYS = 14;
/** Guidance is worth this much insight, scaled by realm. */
export const GUIDANCE_INSIGHT = 45;
/** And settles this much turbulence. */
export const GUIDANCE_CALM = 12;

/** Leaving a master is remembered. */
export const ABANDON_MASTER_KARMA = -15;
export const ABANDON_MASTER_DAO_HEART = -10;

// ── Sparring, tasks and the master's trial (S3chultzz: things to do with your master) ─────
// The owner's choices, 2026-10-19. Spar once a day: lose and learn, win and they acknowledge you.
// Do the tasks they set for their favour. With enough of both they put you to a last trial; pass it
// and you leave with their blessing (no karma, no Dao Heart lost) and keep half of what they gave
// you for the rest of this life, free to bow to a master for the road above.

/** A master fights as one this far past the last realm they teach (MasterDef.maxRealm). */
export const MASTER_SPAR_PROGRESS = 1.5;
/** And at the trial, this much further still: they stop holding back. */
export const MASTER_TRIAL_EXTRA = 0.4;
/** A lost spar teaches this share of a piece of guidance. */
export const SPAR_LOSS_INSIGHT_SHARE = 0.3;
/** Acknowledgement and task favour the trial asks for. */
export const MASTER_ACK_FOR_TRIAL = 5;
export const MASTER_FAVOUR_FOR_TRIAL = 3;
/** The share of a master's bonus kept for life after passing their trial. */
export const PARTING_LESSON_SHARE = 0.5;
/** The chance each in-game day that a master sets a task, when none is waiting, and days to do it. */
export const MASTER_TASK_CHANCE = 0.2;
export const MASTER_TASK_DAYS = 8;
/** How many of a thing a task asks you to fetch, or of a beast to put down. */
export const MASTER_TASK_FETCH = 6;
export const MASTER_TASK_HUNT = 8;

export const MASTER_TASK_LINES: Record<'fetch' | 'hunt' | 'visit', string[]> = {
  fetch: [
    '{master} wants {qty} {item}, and will not say what for. You suspect it is a test of whether you ask.',
    '{master} sends you for {qty} {item}. "If you cannot find it, you are not ready for what I would make of it."',
  ],
  hunt: [
    '{master} points at the hills. "{qty} {monster}. Come back with the cores and the lesson."',
    '{master} wants to see how you fight when nobody is grading you. {qty} {monster}, alone.',
  ],
  visit: [
    '{master} tells you to go and sit in {region} for an hour and come back and say what you saw.',
    '{master} sends you to {region}. "There is a stone there older than your family. Go and look at it."',
  ],
};

// ── Your own disciples ───────────────────────────────────────────────

/** The realm at which anyone would let you teach. */
export const TAKE_DISCIPLE_REALM = 4;
export const MAX_DISCIPLES = 3;

/**
 * Teaching spends comprehension from your highest Dao: you hand over certainty you had. Their
 * breakthrough hands back all the lessons cost and a little more, and never less than the return: a
 * flat return paid back less than four lessons spent. The gain stays small because lessons take no time.
 */
export const TEACH_PERCENT_COST = 6;
export const TEACH_PERCENT_RETURN = 18;
export const TEACH_PERCENT_GAIN = 3;
/**
 * Breakthroughs a day that teach you more than you spent. After those a lesson gives back exactly its
 * cost: disciples taken, taught and sent away by the dozen were ten times contemplation's pace.
 */
export const TEACH_GAINS_A_DAY = 3;
export const TEACH_PROGRESS = 0.18;
/**
 * Once every Dao you hold is at Unity, your own included, there is no comprehension left to give
 * away: you teach from what you are instead, and a lesson costs this share of your qi.
 */
export const TEACH_QI_SHARE = 0.5;

/** Each disciple, and how far they have come, feeds back into your own cultivation. */
export function lineageModifiers(totalDiscipleRealms: number, count: number): Modifier[] {
  if (count === 0) return [];
  return [
    { key: 'insightPct', value: Math.round(count * 4 + totalDiscipleRealms * 1.5) },
    { key: 'cultivationPct', value: Math.round(count * 2 + totalDiscipleRealms) },
  ];
}

export const DISCIPLE_CANDIDATE_POOL = 3;
/** Days before the candidates who came to your door are replaced by others. */
export const CANDIDATE_REFRESH_DAYS = 21;
