/**
 * The story: The Sealed Dao. Written from the owner's outline (../story/ascendant-dao-story-outline.md),
 * which is the source of truth; this is the prologue, the six origins and Act I, from Body Tempering
 * to Core Formation. Acts II to IV come once the owner has read this one.
 *
 * Every name here is the outline's placeholder until the owner says otherwise.
 *
 * A beat is data: what it is (a chapter scene, a conversation, something written, a place, a
 * choice, a line in the Chronicle, a trial), when it happens, and its words. The engine
 * (systems/story.ts) watches for the moment and queues it; the story window shows it.
 *
 * Text may use {name} (the cultivator's name) and {sect} (their sect's name). Nothing is gendered:
 * the cultivator is "you", and the outline leaves the families' details to the owner.
 */

export type OriginId = 'burnedVillage' | 'debt' | 'lostMaster' | 'prophecy' | 'dyingSibling' | 'stolenRoot';

export const ORIGINS: { id: OriginId; name: string; line: string }[] = [
  { id: 'burnedVillage', name: 'The Burned Village', line: 'Your village is ash, and you were hidden in a well.' },
  { id: 'debt', name: 'The Debt', line: 'Your family was sold for a debt, and you were left behind.' },
  { id: 'lostMaster', name: 'The Lost Master', line: 'Your first teacher ascended and promised to write.' },
  { id: 'prophecy', name: 'The Prophecy', line: 'A blind man said you would break the sky, and then he died.' },
  { id: 'dyingSibling', name: 'The Dying Sibling', line: 'Your younger sibling is wasting away from an illness with no name.' },
  { id: 'stolenRoot', name: 'The Stolen Root', line: 'Someone tried to cut out your spirit root while you slept.' },
];

export const ORIGIN_BY_ID: Record<OriginId, (typeof ORIGINS)[number]> = Object.fromEntries(ORIGINS.map((o) => [o.id, o])) as never;

export type StoryMark = 'scene' | 'talk' | 'writing' | 'place' | 'choice' | 'chronicle' | 'trial';

/** When a beat happens. Read from the state the game already keeps. */
export type StoryTrigger =
  | { kind: 'start' }
  | { kind: 'realm'; min: number }
  /** This stage of this realm (0 Early to 3 Peak) or anything beyond: Act II spreads through a realm. */
  | { kind: 'stage'; realm: number; stage: number }
  | { kind: 'cycles'; min: number }
  | { kind: 'unlocked'; page: string }
  | { kind: 'sect' }
  | { kind: 'bottleneck' }
  | { kind: 'duelWon' }
  | { kind: 'secretRealm' }
  | { kind: 'visited'; region: string }
  | { kind: 'landmark'; region: string }
  | { kind: 'auctionWon' }
  | { kind: 'opportunity' }
  | { kind: 'skill'; skill: string }
  | { kind: 'heartDemon' }
  /** A Dao companion at your side. */
  | { kind: 'partner' }
  /** Whichever of these comes first: an optional road into a scene, or the climb that stands in for it. */
  | { kind: 'any'; of: StoryTrigger[] };

/**
 * Where this cultivator stands, read when a line or a choice is shown: who they are, whom they serve
 * and what they have already chosen. Every field must hold. Affiliation is the sect they belonged to
 * when the scene was told (systems/story.ts keeps it), so a replay reads as it happened.
 */
export interface StoryCond {
  origin?: OriginId[];
  /** 'none': no sect. 'palace': the Blood Moon Palace. 'sect': any other sect. */
  sect?: ('none' | 'sect' | 'palace')[];
  /** Choices made, every one of them (as StoryBeat.if). */
  if?: { beat: string; choice: string[] }[];
  /** At least one of these choices. */
  ifAny?: { beat: string; choice: string[] }[];
  /** Scenes already told, all of them. */
  seen?: string[];
  /** At least one of these scenes told. */
  seenAny?: string[];
  /** Scenes not told. */
  notSeen?: string[];
}

/** The kinds of decision the player keeps however far they climb before answering (systems/story.ts, held). */
export type Pivotal = 'allegiance' | 'fate' | 'gate' | 'ending';

/** What a choice does, beyond being remembered. Small: the story should not be a stat source. */
export interface StoryEffect {
  karma?: number;
  luck?: number;
  daoHeart?: number;
  stones?: number;
  /** Added to every element of the spirit root. */
  rootPurity?: number;
  /** Healing pills given, exactly this many (the cheapest first). The choice waits until you hold them. */
  healingPills?: number;
  /** The story's end: how every life after this one finds the world. */
  seal?: 'open' | 'throne';
}

export interface StoryChoice {
  id: string;
  label: string;
  /** What happens, shown after choosing. */
  result: string[];
  effect?: StoryEffect;
  /**
   * Other ways to take this same choice, opened by a route finished in this life (roadmap stage 64):
   * its words and its result are its own, but it is this choice for everything the story does after,
   * so no road it leads to is new and none is lost.
   */
  earned?: { route: import('./routes').RouteId; label: string; result: string[] }[];
  /** Offered only where this holds (an origin's own answer, evidence in hand, a sect's way). */
  needs?: StoryCond;
  /**
   * The same choice said another way where its condition holds, first match wins: a Palace disciple
   * reports to their own master, evidence changes how mercy is offered. The road it opens is the same.
   */
  ways?: { when: StoryCond; label?: string; result?: string[] }[];
}

export interface StoryLine {
  /** Who speaks. Absent for narration. */
  who?: string;
  text: string;
  /** Said only where this holds: one exchange that changes with what this cultivator did. */
  when?: StoryCond;
}

export interface StoryBeat {
  id: string;
  act: 0 | 1 | 2 | 3 | 4;
  /** Only for cultivators of this origin. */
  origin?: OriginId;
  /** For every origin but this one. */
  notOrigin?: OriginId;
  /**
   * Only for a life born after the story was ended this way (StoryState.world). A beat without one
   * belongs to the sealed world, and is never told in a life born after the seal broke.
   */
  world?: 'open' | 'throne';
  mark: StoryMark;
  title: string;
  when: StoryTrigger;
  /** Beats that must have been seen first, so a thread is told in order. */
  after?: string[];
  /** And at least one of these: a beat that follows a scene told several ways, one per road. */
  afterAny?: string[];
  /** And this beat of the cultivator's own origin (1 to 5), for a scene that follows it. */
  afterOrigin?: number;
  /**
   * Only on the road earlier choices opened: each names a choice beat and the choices that lead
   * here. The story branches by these (the owner, 2026-10-27: choices decide the next step).
   */
  if?: { beat: string; choice: string[] }[];
  /** And at least one of these, for a beat reached by more than one road. */
  ifAny?: { beat: string; choice: string[] }[];
  /**
   * For a choice: the road taken by somebody who was never asked, because they had already climbed
   * past it when it was written. Always the road the story first had.
   */
  default?: string;
  /**
   * Passed by, unshown, for a cultivator already at this realm (an index) or beyond: a beat added
   * to a stretch of the story they have left behind does not open late and out of place.
   */
  before?: number;
  /** Not told once any of these has been: the other telling of the same clue. */
  unless?: string[];
  /**
   * A decision that belongs to the player: never answered for them, however far they climb before
   * it is asked (systems/story.ts). The scenes that hang on it wait with it.
   */
  pivotal?: Pivotal;
  /** A scene that sets up a decision: told even if climbed past, so the question never comes cold. */
  hold?: boolean;
  /**
   * What the journal records once this scene is told, where the condition holds: the link between a
   * decision and what came of it. Never shown before the scene, so nothing is spoiled.
   */
  learned?: { when: StoryCond; note: string }[];
  lines: StoryLine[];
  choices?: StoryChoice[];
}

const say = (who: string, text: string): StoryLine => ({ who, text });
const tell = (text: string): StoryLine => ({ text });

// ── Prologue ──────────────────────────────────────────────────────

const PROLOGUE: StoryBeat[] = [
  {
    id: 'p0', act: 0, mark: 'scene', title: 'The top of the ladder', when: { kind: 'start' },
    lines: [
      tell('There are eighteen rungs on the ladder of cultivation, and every child who shows a spirit root is told the same thing: climb, and you will live longer than mountains.'),
      tell('They are not told the other thing, because nobody says it aloud. In ten thousand years no one has reached the top. Not the greatest sect masters, not the immortals above the clouds. Somewhere near the summit, everyone stops.'),
      tell('The old men in the teahouses say the top does not exist. The older ones say nothing at all.'),
    ],
  },
];

// ── The six origins ───────────────────────────────────────────────

const ORIGIN_BEATS: StoryBeat[] = [
  // 1. The Burned Village
  {
    id: 'burnedVillage_1', act: 1, origin: 'burnedVillage', mark: 'scene', title: 'Ash', when: { kind: 'start' }, after: ['p0'],
    lines: [
      tell('They came at dusk, a band of rogue cultivators with their faces wrapped, asking for "the child who would not stop glowing".'),
      tell('Your mother lowered you into the well and told you to stop glowing. You tried. You stayed in the dark water until the shouting ended, and then until the crackling ended, and then until morning.'),
      tell('When you climbed out there was no village. There was a field of ash in the shape of one, and you, still faintly glowing.'),
    ],
  },
  {
    id: 'burnedVillage_2', act: 1, origin: 'burnedVillage', mark: 'writing', title: 'A scorched banner', when: { kind: 'realm', min: 1 }, after: ['burnedVillage_1'],
    lines: [
      tell('You go back once, now that you can walk the foothills without fear. Under a fallen beam where the headman’s house stood, there is a banner the fire did not finish.'),
      tell('It is not your village’s. It is theirs: black cloth, and stitched on it in faded thread, nine rings, each one through the next.'),
      tell('You fold it and keep it. You do not know why yet.'),
    ],
  },
  {
    id: 'burnedVillage_3', act: 1, origin: 'burnedVillage', mark: 'talk', title: 'A survivor in the marsh', when: { kind: 'visited', region: 'blackwindMarsh' }, after: ['burnedVillage_2'],
    lines: [
      tell('In a stilt house in Blackwind Marsh, an old woman sees the banner on your pack and goes very still.'),
      say('The old woman', 'I was the healer in the next valley. They came to us first, asking the same question. We had no glowing child, so they only burned the granary.'),
      say('The old woman', 'Their leader called himself Commander Hei Yan. A man came to him one night, in clean white robes, and Hei Yan knelt in the mud. He said the order came from "someone above the clouds".'),
      say('The old woman', 'Burn that banner, child. Or carry it a long way up.'),
    ],
  },
  {
    id: 'burnedVillage_4', act: 1, origin: 'burnedVillage', mark: 'choice', title: 'The farmer', when: { kind: 'realm', min: 2 }, after: ['burnedVillage_3'], default: 'revenge',
    lines: [
      tell('He is old now, and farms millet on a hillside, and he knows you the moment he sees your face. He was one of them. He held a torch.'),
      tell('He does not run. He kneels in his own furrow and tells you where Hei Yan hides: a camp in the Scorched Ember Wastes. Then he waits for whatever you are going to do.'),
    ],
    choices: [
      { id: 'spare', label: 'Spare him', effect: { karma: 10 }, result: ['You leave him in his millet. Some debts are not yours to collect, and some are better collected from the man who gave the order.', 'Behind you, you hear him weeping. It does not sound like relief.'] },
      { id: 'revenge', label: 'Take your revenge', effect: { karma: -10 }, result: ['It is quick. He does not resist.', 'The field is very quiet afterwards. You thought it would feel like something. It feels like a field.'] },
    ],
  },
  {
    id: 'burnedVillage_5', act: 1, origin: 'burnedVillage', mark: 'scene', title: 'Hei Yan', when: { kind: 'realm', min: 3 }, after: ['burnedVillage_4'],
    if: [{ beat: 'burnedVillage_4', choice: ['revenge'] }],
    lines: [
      tell('The camp in the Wastes is smaller than you imagined, and Hei Yan is older. He fights well, and not well enough.'),
      tell('Dying in the ash, he laughs. "They will send better than me. They always do." He opens his hand as if to show you something he is proud of. Burned into the palm, old and white: nine rings.'),
      tell('He did not choose your village. He was sent.'),
    ],
  },
  {
    // The farmer spared: he gave you more than a hiding place, and Hei Yan is taken alive.
    id: 'burnedVillage_5b', act: 1, origin: 'burnedVillage', mark: 'scene', title: 'Hei Yan, taken alive', when: { kind: 'realm', min: 3 }, after: ['burnedVillage_4'],
    if: [{ beat: 'burnedVillage_4', choice: ['spare'] }],
    lines: [
      tell('The old farmer told you more than a hiding place. He told you about the goat track behind the camp, the one the guards never watch because nobody has ever come up it. You come up it.'),
      tell('Hei Yan is asleep when you reach him, and awake a moment later with your blade at his throat. He is older than you imagined, and very calm.'),
      say('Hei Yan', 'You want a name. I will give you one, since it will not help you. The orders came through Palace Master Xue Ming of the Blood Moon Palace, and he takes his from someone above the clouds. I never saw that one. Nobody does.'),
      tell('He opens his hand to show you the mark burned into the palm: nine rings. Before he can close it, a needle no longer than a fingernail comes out of the dark and finds his throat. Whoever threw it is gone before you reach the tent flap.'),
      tell('He did not choose your village. He was sent, and the ones who sent him tidy up after themselves.'),
    ],
  },

  // 2. The Debt
  {
    id: 'debt_1', act: 1, origin: 'debt', mark: 'scene', title: 'Useless', when: { kind: 'start' }, after: ['p0'],
    lines: [
      tell('The debt was not large. It was bought anyway, by a steward from the Blood Moon Palace who paid three times what it was worth.'),
      tell('They took your parents and your sibling as indentured servants, to work it off in a place nobody comes back from. They looked at you, the quiet one, and the steward said: "That one is useless. Leave it."'),
      tell('The next spring, a travelling elder tested the village children for spirit roots, and yours lit the stone so brightly she dropped it.'),
    ],
  },
  {
    id: 'debt_2', act: 1, origin: 'debt', mark: 'chronicle', title: 'A rumour about debts', when: { kind: 'realm', min: 1 }, after: ['debt_1'],
    lines: [tell('A rumour in the market: the Blood Moon Palace’s Steward Lu buys up debts, but only from families with a gifted child.')],
  },
  {
    id: 'debt_3', act: 1, origin: 'debt', mark: 'talk', title: 'Steward Lu', when: { kind: 'auctionWon' }, after: ['debt_2'], unless: ['debt_3b'],
    lines: [
      tell('Someone bid against you all the way, and lost. He finds you afterwards in the hall: a soft man in silk, with a ledger under his arm.'),
      say('Steward Lu', 'Congratulations, {name}. Yes, I know your name. I wrote it down myself, years ago, in this very book. Under "useless".'),
      say('Steward Lu', 'I see I was wrong. I am so rarely wrong. Your family is well, by the way. Working hard. Do give my regards to your root.'),
    ],
  },
  {
    // The same clue for one who never won at auction: a clerk who wrote the entry (the story rework).
    id: 'debt_3b', act: 1, origin: 'debt', mark: 'talk', title: 'The ledger clerk', when: { kind: 'realm', min: 2 }, after: ['debt_2'], unless: ['debt_3'],
    lines: [
      tell('In a market teahouse a thin clerk with ink on his cuffs hears your family’s name and goes white. He kept the Blood Moon Palace’s debt ledgers for six years, until he lost a finger for a mistake in one.'),
      say('The clerk', 'Steward Lu bought your family’s debt himself. I wrote the entry. Three times what it was worth, and a line he made me copy exactly: “The child is useless. Watch it anyway.”'),
      say('The clerk', 'He watches every name in that book. If you have a root now, he knows. Expect a letter.'),
    ],
  },
  {
    id: 'debt_4', act: 1, origin: 'debt', mark: 'choice', title: 'A price in the ledger', when: { kind: 'realm', min: 2 }, afterAny: ['debt_3', 'debt_3b'], default: 'wait',
    lines: [
      tell('A letter arrives with the Palace’s seal. Steward Lu, all courtesy, offers to sell you back one member of your family. Your sibling, he suggests. The price is 3,000 spirit stones, today only.'),
      tell('One, now. Or none, and a chance at all of them later, if you are strong enough to take them.'),
    ],
    choices: [
      { id: 'buyOne', label: 'Buy your sibling back (3,000 spirit stones)', effect: { stones: -3000, karma: 3 }, result: ['Your sibling arrives a week later, thinner, with a servant’s brand on one wrist and nothing to say for two days.', 'On the third day they say: "They are still there. Both of them." You know.'] },
      { id: 'wait', label: 'Refuse, and come for all of them', result: ['You burn the letter. Lu will take it as a refusal, and as a promise.', 'It is a promise.'] },
    ],
  },
  {
    id: 'debt_5', act: 1, origin: 'debt', mark: 'scene', title: 'The ledger hall', when: { kind: 'realm', min: 3 }, after: ['debt_4'],
    if: [{ beat: 'debt_4', choice: ['wait'] }],
    lines: [
      tell('You go in through the roof of the Palace’s ledger hall at midnight, and you come out at dawn with your family behind you and Steward Lu’s ledger under your arm.'),
      tell('You read it on the road. Page after page of debts bought from families with gifted children, every one marked at the foot with the same stamp. Not the Palace’s crescent. Nine rings, each through the next.'),
      tell('The debts were bought on someone else’s orders, to bring talents within reach. Yours was one of them.'),
    ],
  },
  {
    // Your sibling bought back: they know the Palace from the inside.
    id: 'debt_5b', act: 1, origin: 'debt', mark: 'scene', title: 'The servants’ door', when: { kind: 'realm', min: 3 }, after: ['debt_4'],
    if: [{ beat: 'debt_4', choice: ['buyOne'] }],
    lines: [
      tell('Your sibling knows the Palace from the inside: which kitchens never sleep, which gates the guards drink at, and the narrow servants’ door behind the ledger hall that was never meant to be a way in.'),
      tell('You go in together. Your sibling walks ahead with their head down, the way they were taught, and nobody looks twice at one more servant. By dawn your parents are out, and Steward Lu’s ledger is under your arm.'),
      tell('You read it on the road, all of you looking over your shoulders. Page after page of debts bought from families with gifted children, every one stamped at the foot with the same mark. Not the Palace’s crescent. Nine rings, each through the next.'),
      say('Your sibling', 'They did not want us. They wanted you. We were the bait.'),
    ],
  },

  // 3. The Lost Master
  {
    id: 'lostMaster_1', act: 1, origin: 'lostMaster', mark: 'scene', title: 'Master Song', when: { kind: 'start' }, after: ['p0'],
    lines: [
      tell('Master Song taught you to breathe. A kind old cultivator with ink on every sleeve, who found you at the roadside and decided, for no reason anyone could see, that you were worth teaching.'),
      tell('When you were nine, Song broke through and ascended, in a column of light the whole valley came out to watch. "I will write," Song promised. "The moment I arrive. Watch for the letter."'),
      tell('You watched for years. No letter came.'),
    ],
  },
  {
    id: 'lostMaster_2', act: 1, origin: 'lostMaster', mark: 'writing', title: 'A letter never sent', when: { kind: 'realm', min: 1 }, after: ['lostMaster_1'],
    lines: [
      tell('A pedlar sells you a bundle of old papers for a few stones. Inside, in handwriting you would know anywhere, is a letter addressed to you.'),
      tell('"…arrived safely, though not where I expected. They are very polite here, and they will not let me leave. Do not try to follow me until you are strong, and tell no one I wrote…"'),
      tell('It is dated three years after Song ascended. It was never sent. Someone stopped it, and kept it, and then threw it away.'),
    ],
  },
  {
    id: 'lostMaster_3', act: 1, origin: 'lostMaster', mark: 'talk', title: 'Elder Fang', when: { kind: 'sect' }, after: ['lostMaster_2'], unless: ['lostMaster_3b'],
    lines: [
      tell('On your first day in {sect}, an elder you have never met asks to see your breathing.'),
      say('Elder Fang', 'Interesting. Very interesting. That third breath, the one that turns back on itself: who taught you that?'),
      say('Elder Fang', 'An old master, you say. Did they ever write to you? No? How sad. Come and see me again. Often.'),
      tell('Elder Fang smiles the whole time. You do not go back unless you have to.'),
    ],
  },
  {
    // Elder Fang for one who joined no sect: he comes looking (the story rework).
    id: 'lostMaster_3b', act: 1, origin: 'lostMaster', mark: 'talk', title: 'Elder Fang', when: { kind: 'realm', min: 2 }, after: ['lostMaster_2'], unless: ['lostMaster_3'],
    lines: [
      tell('A sect elder you have never met is waiting on the foothill road, as if he had been there a while. His robes are a sect’s you do not belong to. He asks to see your breathing.'),
      say('Elder Fang', 'Interesting. That third breath, the one that turns back on itself: who taught you that? An old master, you say. Did they ever write to you? No? How sad.'),
      say('Elder Fang', 'I am Elder Fang. I keep rooms in the town below, for my sins. Come and see me if you ever want to talk about your master. Often.'),
      tell('He smiles the whole time. You do not go, unless you have to.'),
    ],
  },
  {
    // Once only a place; now a choice, so the Lost Master's thread branches like the others.
    id: 'lostMaster_4', act: 1, origin: 'lostMaster', mark: 'choice', title: 'Song’s cave', when: { kind: 'realm', min: 2 }, afterAny: ['lostMaster_3', 'lostMaster_3b'], default: 'keep',
    lines: [
      tell('You find Master Song’s old cave abode at last, high in the foothills, its door grown over with moss.'),
      tell('Inside there is almost nothing, as if it was cleared in a hurry. On the back wall, a stele has been half chiselled away. What is left reads: "…the road is closed above. Whoever reads this, do not…"'),
      tell('The rest is chisel marks, recent ones. Somebody knew this was here, and came back to finish the job.'),
    ],
    choices: [
      { id: 'show', label: 'Show Elder Fang the stele, and watch him', result: ['You copy the words onto paper and take them to Elder Fang, and watch his face while he reads.', 'He smiles, and thanks you, and asks where exactly the cave is. That night you sit on the hillside in the dark and watch him come up the path with a chisel.'] },
      { id: 'keep', label: 'Keep it to yourself', result: ['You tell no one. Whoever finished chiselling that stele did it recently, and you would rather they did not know you have read what was left.'] },
    ],
  },
  {
    id: 'lostMaster_5', act: 1, origin: 'lostMaster', mark: 'scene', title: 'The letters', when: { kind: 'realm', min: 3 }, after: ['lostMaster_4'],
    if: [{ beat: 'lostMaster_4', choice: ['keep'] }],
    lines: [
      tell('Elder Fang’s rooms have a locked chest, and the chest has a false bottom, and under it are letters. Dozens of them, in Song’s hand, all addressed to you, all opened and read and kept.'),
      tell('Fang does not deny it. "The Court asks us to watch for anyone whose master went up. Song taught you something they would rather nobody knew. I was only doing my duty." On the back of every letter, the same small stamp: nine rings.'),
      tell('The last letter is only a year old. Song is alive, somewhere above the clouds, and still writing.'),
    ],
  },
  {
    // The stele shown to Fang: he is caught at it with the chisel in his hand.
    id: 'lostMaster_5b', act: 1, origin: 'lostMaster', mark: 'scene', title: 'Caught at the stele', when: { kind: 'realm', min: 3 }, after: ['lostMaster_4'],
    if: [{ beat: 'lostMaster_4', choice: ['show'] }],
    lines: [
      tell('You let Elder Fang finish his work on the stele before you step out of the dark. A chisel is a hard thing to explain on a hillside at midnight.'),
      tell('He does not try. "The Court asks us to watch for anyone whose master went up," he says, almost relieved. "Song taught you something they would rather nobody knew."'),
      tell('He takes you to his rooms himself, opens a chest with a false bottom, and gives you the letters: dozens of them, in Song’s hand, all addressed to you, all opened and read and kept. On the back of every one, the same small stamp: nine rings.'),
      say('Elder Fang', 'Go up, if you must. When you find Song, tell them I was sorry. I was only ever doing my duty.'),
      tell('The last letter is only a year old. Song is alive, somewhere above the clouds, and still writing.'),
    ],
  },

  // 4. The Prophecy
  {
    id: 'prophecy_1', act: 1, origin: 'prophecy', mark: 'scene', title: 'Old Man Ji', when: { kind: 'start' }, after: ['p0'],
    lines: [
      tell('Old Man Ji told fortunes at the foothill crossroads for thirty years, blind, and mostly wrong, and everyone loved him for it.'),
      tell('When you were small he caught your hand as you passed, and held on hard, and said in a voice nobody had heard him use before: "This one will break the sky."'),
      tell('Three days later he was found dead in his chair, with no mark on him at all.'),
    ],
  },
  {
    id: 'prophecy_2', act: 1, origin: 'prophecy', mark: 'chronicle', title: 'The masked woman', when: { kind: 'realm', min: 1 }, after: ['prophecy_1'],
    lines: [tell('A rumour: a masked woman has been asking in the foothill villages after "the child Old Man Ji touched".')],
  },
  {
    id: 'prophecy_3', act: 1, origin: 'prophecy', mark: 'talk', title: 'Lady Mei', when: { kind: 'opportunity' }, after: ['prophecy_2'],
    lines: [
      tell('She finds you on the road: a woman in a smiling porcelain mask, dressed for a much grander road than this one.'),
      say('Lady Mei', 'There you are! I have been looking everywhere. I am Mei. People call me the Lady of the Hundred Masks, which is unkind, because I only ever wear one at a time.'),
      say('Lady Mei', 'I knew Old Man Ji. Such a loss. I promised him I would look after you. We are going to be the best of friends.'),
      tell('The mask smiles. Under it, you are fairly sure, so does she. It is not the same smile.'),
    ],
  },
  {
    id: 'prophecy_4', act: 1, origin: 'prophecy', mark: 'choice', title: 'Hiding a fate', when: { kind: 'realm', min: 2 }, after: ['prophecy_3'], default: 'refuse',
    lines: [
      tell('Old Man Ji had an apprentice, a nervous young woman who sells charms now, and she finds you before Lady Mei can.'),
      tell('"He saw something in you, and he said it aloud, and that is what killed him. Heaven listens for that kind of thing." She can hide your fate from heaven’s eye. It will cost you some of your luck, for good. "Fortune and fate are the same thread. I can only hide it by cutting some."'),
    ],
    choices: [
      { id: 'hide', label: 'Hide your fate (−4 luck, for good)', effect: { luck: -4, daoHeart: 5 }, result: ['She burns a paper with your name on it and grinds the ash into your palm. For a moment the world feels slightly less interested in you.', 'It is restful.'] },
      { id: 'refuse', label: 'Refuse: let heaven look', result: ['"Then walk carefully," she says, and is gone before you can thank her.', 'Somewhere, you suspect, Lady Mei has just heard that you said no.'] },
    ],
  },
  {
    id: 'prophecy_5', act: 1, origin: 'prophecy', mark: 'scene', title: 'The last mask', when: { kind: 'realm', min: 3 }, after: ['prophecy_4'],
    if: [{ beat: 'prophecy_4', choice: ['refuse'] }],
    lines: [
      tell('Lady Mei strikes on the night of your breakthrough, as you knew she would, smiling. She is very good. You are better.'),
      tell('Her mask cracks, and there is another under it, and another, and under the last one her own face, with nine rings tattooed in a circle around it.'),
      tell('"It was never personal," she says. "Prophecies of sky-breakers are what the Court listens for. Old Man Ji said it aloud. Somebody has to tidy up."'),
    ],
  },
  {
    // Your fate hidden: she loses you, and you find her first.
    id: 'prophecy_5b', act: 1, origin: 'prophecy', mark: 'scene', title: 'The hunter hunted', when: { kind: 'realm', min: 3 }, after: ['prophecy_4'],
    if: [{ beat: 'prophecy_4', choice: ['hide'] }],
    lines: [
      tell('With your fate hidden, Lady Mei loses you. For a season she searches the wrong villages, asks the wrong questions, and grows careless.'),
      tell('So it is you who finds her, on the night of your breakthrough, in a roadside shrine where she sits waiting for news that is not coming. She is very good. You came first.'),
      tell('Her mask cracks, and there is another under it, and another, and under the last one her own face, with nine rings tattooed in a circle around it.'),
      say('Lady Mei', 'Hidden. Clever. Ji’s girl did that, I suppose. It was never personal, you know. Prophecies of sky-breakers are what the Court listens for. Somebody has to tidy up.'),
    ],
  },

  // 5. The Dying Sibling
  {
    id: 'dyingSibling_1', act: 1, origin: 'dyingSibling', mark: 'scene', title: 'Lan', when: { kind: 'start' }, after: ['p0'],
    lines: [
      tell('Your younger sibling, Lan, has been ill for a year, with something no physician can name. Thinner every month. Bright-eyed, still, and always asking about the world outside the window.'),
      tell('A travelling doctor looked once and shook his head. "Only an immortal’s elixir would touch this. Do you know any immortals?"'),
      tell('You do not. So you decide to become one.'),
    ],
  },
  {
    id: 'dyingSibling_2', act: 1, origin: 'dyingSibling', mark: 'talk', title: 'Doctor Kuang', when: { kind: 'realm', min: 1 }, after: ['dyingSibling_1'],
    lines: [
      tell('The village physician, Doctor Kuang, has looked after Lan from the start. He is kind, tired and very thorough.'),
      say('Doctor Kuang', 'It is rare. Very rare. But I have seen it before, you know. Always in gifted children, strangely. Children with a root.'),
      say('Doctor Kuang', 'Keep giving the tonic, morning and night. And let me know the moment you learn anything about alchemy. I would be fascinated.'),
    ],
  },
  {
    id: 'dyingSibling_3', act: 1, origin: 'dyingSibling', mark: 'writing', title: 'The recipe', when: { kind: 'skill', skill: 'alchemy' }, after: ['dyingSibling_2'], unless: ['dyingSibling_3b'],
    lines: [
      tell('Your first real alchemy text has a chapter on wasting illnesses, and in it, word for word, is Doctor Kuang’s tonic.'),
      tell('Except the book does not call it a cure. It calls it the slow form of Withering Root Powder, and notes, in the margin, that it is used "to dim a spirit root so that it cannot be found".'),
      tell('You read it four times. Then you throw the tonic in the river.'),
    ],
  },
  {
    // The same truth for one who never took up Alchemy: an apothecary's order book (the story rework).
    id: 'dyingSibling_3b', act: 1, origin: 'dyingSibling', mark: 'writing', title: 'The apothecary’s book', when: { kind: 'realm', min: 2 }, after: ['dyingSibling_2'], unless: ['dyingSibling_3'],
    lines: [
      tell('The apothecary who sells Doctor Kuang his herbs writes down every order, because her mother did. You ask to see the book, and she is glad of the company.'),
      tell('Every month for a year, the same six herbs for Lan’s tonic. Five are in any physician’s chest. The sixth, withering root, is no medicine at all. Beside it, in the mother’s old hand: “For dimming a root so it cannot be found. Sell only to the Court’s people.”'),
      tell('You read it four times. Then you go home and pour the tonic into the river.'),
    ],
  },
  {
    id: 'dyingSibling_4', act: 1, origin: 'dyingSibling', mark: 'choice', title: 'Lan or the truth', when: { kind: 'realm', min: 2 }, afterAny: ['dyingSibling_3', 'dyingSibling_3b'], default: 'truth',
    lines: [
      tell('Without the tonic Lan is better, and then worse: the damage is done, and the body is fighting it. Five healing pills would hold the line for a season.'),
      tell('Or you could go after Kuang now, while the trail is fresh, and trust Lan to hold on.'),
    ],
    choices: [
      { id: 'pills', label: 'Give Lan five healing pills', effect: { healingPills: 5, karma: 5 }, result: ['You sit by the bed and feed them one at a time, all five. Lan complains about the taste, which is the best thing you have heard in a year.'] },
      { id: 'truth', label: 'Go after the truth first', result: ['"Go," Lan says. "Find out who did this. I am not going anywhere." It is meant as a joke. Neither of you laughs.'] },
    ],
  },
  {
    id: 'dyingSibling_5', act: 1, origin: 'dyingSibling', mark: 'scene', title: 'The antidote', when: { kind: 'realm', min: 3 }, after: ['dyingSibling_4'],
    if: [{ beat: 'dyingSibling_4', choice: ['truth'] }],
    lines: [
      tell('Doctor Kuang has moved three villages away and taken a new name, and he is still kind, and still thorough, when you find him.'),
      tell('"Your sibling has a root too," he says, as if that explains everything. "A small one. But the Court culls in pairs. A gifted child grows up to look for the one who was taken." On the lid of his medicine chest: nine rings.'),
      tell('You leave with the antidote. A month later Lan walks to the window on their own, and looks at you, and says, "Look at you. You are actually doing it."'),
    ],
  },
  {
    // Lan kept alive with your pills: strong enough to come with you.
    id: 'dyingSibling_5b', act: 1, origin: 'dyingSibling', mark: 'scene', title: 'Lan on the road', when: { kind: 'realm', min: 3 }, after: ['dyingSibling_4'],
    if: [{ beat: 'dyingSibling_4', choice: ['pills'] }],
    lines: [
      tell('The pills held. More than held: by spring Lan is out of bed and refusing to go back into it, and when you set out after Doctor Kuang, Lan comes too.'),
      tell('It is Lan who knows him, three villages away under a new name, by the way he folds his hands. "He used to do that," Lan says quietly, "when he gave me the tonic."'),
      tell('"Your sibling has a root too," Kuang tells you, as if that explains everything. "A small one. But the Court culls in pairs." On the lid of his medicine chest: nine rings.'),
      tell('You leave with the antidote, and Lan leaves with a look back at Kuang that you hope never to have turned on you.'),
      say('Lan', 'Look at you. You are actually doing it. Look at us.'),
    ],
  },

  // 6. The Stolen Root
  {
    id: 'stolenRoot_1', act: 1, origin: 'stolenRoot', mark: 'scene', title: 'The scar', when: { kind: 'start' }, after: ['p0'],
    lines: [
      tell('When you were small, you woke in the night to a pale stranger kneeling over you with a thin silver knife, reaching into your chest for something that was not your heart.'),
      tell('Your mother drove him off with a cooking pot. He went out of the window like smoke. The cut healed in a week, and the scar never faded, and on cold nights it aches.'),
      tell('Your spirit root, the testing elder says, is whole. "Whoever it was, they nearly had it."'),
    ],
  },
  {
    id: 'stolenRoot_2', act: 1, origin: 'stolenRoot', mark: 'trial', title: 'The scar speaks', when: { kind: 'heartDemon' }, after: ['stolenRoot_1'],
    lines: [
      tell('In the trial, the scar burns like a brand. Out of the dark comes a voice you have never heard and somehow know.'),
      say('The voice', 'They will finish it. They always finish it.'),
      tell('Then the trial ends, and the scar is only a scar again.'),
    ],
  },
  {
    id: 'stolenRoot_3', act: 1, origin: 'stolenRoot', mark: 'talk', title: 'Bai Shou', when: { kind: 'realm', min: 2 }, after: ['stolenRoot_2'],
    lines: [
      tell('Bai Shou, the Gu Whisperer, sees the scar when your sleeve slips, and catches your wrist before you can pull it back.'),
      say('Bai Shou', 'I know that cut. Three short strokes and one long. That is Pale Hand Shen. He takes spirit roots out of children while they sleep, and sells them.'),
      say('Bai Shou', 'He does not usually fail. You must have a very loud mother.'),
    ],
  },
  {
    id: 'stolenRoot_4', act: 1, origin: 'stolenRoot', mark: 'choice', title: 'Washing the scar', when: { kind: 'realm', min: 2 }, after: ['stolenRoot_3'], default: 'keep',
    lines: [
      tell('A root-washing master in the market offers to heal the scar for nothing. "A wound in the root is a door. Somebody tried that door once. Let me close it."'),
      tell('Closing it would cost a little of your root’s purity. Keeping it open means the scar stays, and so does whatever listens through it.'),
    ],
    choices: [
      { id: 'heal', label: 'Heal the scar (−5 purity to every root)', effect: { rootPurity: -5, daoHeart: 8 }, result: ['The master works for an hour. When he is done the ache is gone for the first time in your life.', 'You did not know how loud it was until it stopped.'] },
      { id: 'keep', label: 'Keep it', result: ['You keep the scar. It is yours, and it may be the only thread that leads to him.'] },
    ],
  },
  {
    id: 'stolenRoot_5', act: 1, origin: 'stolenRoot', mark: 'scene', title: 'Pale Hand Shen', when: { kind: 'realm', min: 3 }, after: ['stolenRoot_4'],
    if: [{ beat: 'stolenRoot_4', choice: ['keep'] }],
    lines: [
      tell('Pale Hand Shen lives in a hut in the Myriad Venom Jungle, among shelves of sealed jars. He is gentle, and sad, and very fast.'),
      tell('When it is over you look at the jars. Inside each, a spirit root, faintly glowing, labelled with a child’s name and a village. Every lid is stamped with the same mark: nine rings.'),
      tell('They were not for sale. They were a tithe, and somebody above the clouds was collecting it.'),
    ],
  },
  {
    // The scar healed: nothing leads you to him through it, so Bai Shou finds the trail instead.
    id: 'stolenRoot_5b', act: 1, origin: 'stolenRoot', mark: 'scene', title: 'The trail of dust', when: { kind: 'realm', min: 3 }, after: ['stolenRoot_4'],
    if: [{ beat: 'stolenRoot_4', choice: ['heal'] }],
    lines: [
      tell('With the scar closed, nothing listens through it any more, and nothing leads you to him either. It is Bai Shou who finds the trail: a gu worm that eats only the dust of stolen roots, let loose in the market and crawling patiently south.'),
      tell('It leads into the Myriad Venom Jungle, to a hut among shelves of sealed jars. Pale Hand Shen does not sense you coming. He looks up from his work, gentle and sad, and very surprised.'),
      tell('When it is over you look at the jars. Inside each, a spirit root, faintly glowing, labelled with a child’s name and a village. Every lid is stamped with the same mark: nine rings.'),
      tell('They were not for sale. They were a tithe, and somebody above the clouds was collecting it.'),
    ],
  },
];

// ── Act I: The Mortal Road ────────────────────────────────────────

const ACT_ONE: StoryBeat[] = [
  {
    id: 'a1_body', act: 1, mark: 'scene', title: 'Body Tempering', when: { kind: 'cycles', min: 1 }, after: ['p0'],
    lines: [
      tell('You sit, and breathe, and for the first time feel it: qi, thin as mist, drifting through a body that has no idea what to do with it.'),
      tell('It is not much. It is a beginning. Everybody who ever climbed the ladder began here, cross-legged on cold ground, trying not to fidget.'),
    ],
  },
  {
    id: 'a1_first_qi', act: 1, mark: 'chronicle', title: 'Qi gathers', when: { kind: 'cycles', min: 1 }, after: ['a1_body'],
    lines: [tell('Qi gathers. Somewhere far above, something notices.')],
  },
  {
    id: 'a1_qi_refining', act: 1, mark: 'scene', title: 'Qi Refining', when: { kind: 'realm', min: 1 }, after: ['a1_body'],
    lines: [
      tell('The mist in your meridians thickens into something that flows. You can feel it now without trying: a second pulse under the first.'),
      tell('The world opens. Roads that were only roads become routes; the beasts on the hillside become something you could fight; a sword becomes something you could learn. This is the first true step, and you have taken it.'),
    ],
  },
  {
    id: 'a1_rivals', act: 1, mark: 'talk', title: 'Lin Tian and Gu Yan', when: { kind: 'unlocked', page: 'martial' }, after: ['a1_qi_refining'],
    lines: [
      tell('At the Martial Stage, the young cultivators everyone talks about are lounging under the ranking stele.'),
      say('Lin Tian', 'Another one. Where are you from, the turnip fields? Do not take it personally. Most people who climb onto this stage climb back off it.'),
      tell('He turns away. A broad, shaven-headed young man in plain robes does not.'),
      say('Gu Yan', 'Ignore him. He was born talented and has never forgiven anyone else for working hard. I am Gu Yan. If you want to spar, I am here every morning. I am slow, but I am always here.'),
    ],
  },
  {
    id: 'a1_boundary_stone', act: 1, mark: 'place', title: 'A boundary stone', when: { kind: 'landmark', region: 'azureFoothills' }, after: ['a1_qi_refining'],
    lines: [
      tell('Half buried at the edge of the old road is a boundary stone older than any sect. Rain and centuries have worn it almost smooth.'),
      tell('Almost. Run your fingers over the top and you can still feel the carving: nine rings, each one through the next. Whatever boundary it marked, it was not between two villages.'),
    ],
  },
  {
    id: 'a1_sect_elder', act: 1, mark: 'talk', title: 'The ceiling above the ceiling', when: { kind: 'sect' }, after: ['a1_qi_refining'],
    lines: [
      tell('Your first lesson in {sect} is given by an elder with a long white beard and a short temper.'),
      say('The elder', 'Eighteen realms. Body Tempering, Qi Refining, Foundation, Core, Nascent Soul, and on up through the immortal ranks to Dao Ancestor. Learn them. You will be tested.'),
      say('A disciple', 'Elder, has anyone ever reached Dao Ancestor?'),
      say('The elder', 'Ha. There is the ceiling, child, and then there is the ceiling above the ceiling. Worry about the first one.'),
      tell('Everyone laughs. The elder does not, quite.'),
    ],
  },
  {
    id: 'a1_foundation', act: 1, mark: 'scene', title: 'Foundation Establishment', when: { kind: 'realm', min: 2 }, after: ['a1_qi_refining'],
    lines: [
      tell('Everything you have gathered settles and sets, the way river silt becomes stone. A foundation: the floor you will build every later realm upon.'),
      tell('How well it was laid will follow you for the rest of this life. The masters say a cracked foundation can carry a cultivator a surprisingly long way. They do not say it can carry one to the top.'),
    ],
  },
  {
    id: 'a1_bottleneck', act: 1, mark: 'chronicle', title: 'The first wall', when: { kind: 'bottleneck' }, after: ['a1_qi_refining'],
    lines: [tell('Your first bottleneck. The wall does not feel like rock. It feels like a door.')],
  },
  {
    id: 'a1_jiang', act: 1, mark: 'talk', title: 'Jiang Wanyin', when: { kind: 'duelWon' }, after: ['a1_rivals'],
    lines: [
      tell('After your first win on the stele, a woman with a heavy saber across her back walks over and looks at you for a long time.'),
      say('Jiang Wanyin', 'You fought straight. No tricks, no poison, no talismans up the sleeve. That is rare enough on this stage that I wanted to see your face.'),
      say('Jiang Wanyin', 'I am Jiang Wanyin. Keep fighting like that and we will get along. Stop, and I will be the one who beats it back into you.'),
    ],
  },
  {
    id: 'a1_stele_fragment', act: 1, mark: 'writing', title: 'A stele fragment', when: { kind: 'secretRealm' }, after: ['a1_qi_refining'],
    lines: [
      tell('Deep in the secret realm, wedged in a crack in the floor, is a shard of black stele with a few lines of very old script.'),
      tell('"…and so the first of us closed the road behind him, and wove the closing into heaven and earth, so that none would rise as we rose…"'),
      tell('The rest is broken off. The edge of the break is clean, as though somebody cut it.'),
    ],
  },
  {
    id: 'a1_core', act: 1, mark: 'scene', title: 'Core Formation', when: { kind: 'realm', min: 3 }, after: ['a1_foundation'], afterOrigin: 5,
    lines: [
      tell('Your foundation draws in on itself and condenses into a core: a small, dense sun in your dantian, turning.'),
      tell('You hold the nine rings in your hand: a banner, a ledger, a stamped letter, a tattoo, a medicine chest, a jar lid. Whichever it was, you understand now what you could not before. What happened to you at the start was not bad luck.'),
      tell('Someone, somewhere above the clouds, has been tidying away anyone who might climb too far. They missed one.'),
    ],
  },
  {
    // Act I's turning: who you trust with the rings. It decides who brings you the next clue, who
    // expects a favour, and what evidence is on the table at the war council (the story rework).
    // Asked in a sect, or at Middle Core Formation by one who joined none: nobody is skipped.
    id: 'a1_who_to_tell', act: 1, mark: 'choice', title: 'Who to tell', when: { kind: 'any', of: [{ kind: 'sect' }, { kind: 'stage', realm: 3, stage: 1 }] }, after: ['a1_core'], default: 'keep', before: 5, pivotal: 'allegiance',
    lines: [
      tell('You keep the nine rings wrapped in cloth at the bottom of your pack, and you cannot stop thinking about them. Someone above the clouds is removing people like you.'),
      { text: 'You think of Hei Yan, kneeling in the mud to a man in clean white robes, as the old healer told it.', when: { origin: ['burnedVillage'] } },
      { text: 'You think of Steward Lu, who wrote your name in his ledger with perfect courtesy and never once looked up.', when: { origin: ['debt'] } },
      { text: 'You think of Elder Fang, who smiled the whole time he asked about your master.', when: { origin: ['lostMaster'] } },
      { text: 'You think of Lady Mei, who wore a mask over a mask over a mask.', when: { origin: ['prophecy'] } },
      { text: 'You think of Doctor Kuang, who was kind to Lan for a whole year.', when: { origin: ['dyingSibling'] } },
      { text: 'You think of Pale Hand Shen, who was gentle, and sad, and very fast.', when: { origin: ['stolenRoot'] } },
      { text: 'Someone in {sect} might know who. Or someone in {sect} might be one of them. Elders have carried that mark before.', when: { sect: ['sect'] } },
      { text: 'Your Palace’s elders will know who; the crescent and the rings have been seen together. That may be the trouble. Elders have carried that mark before.', when: { sect: ['palace'] } },
      { text: 'You have no sect to ask. You do have two people at the Martial Stage who have never lied to you: Gu Yan, who is always there, and Jiang Wanyin, who says what she thinks.', when: { sect: ['none'] } },
      tell('Whoever you tell will be in this with you. Whoever you do not tell, you will have to buy what you need from.'),
    ],
    choices: [
      {
        id: 'tell',
        label: 'Take the rings to the elders of {sect}',
        ways: [
          {
            when: { sect: ['none'] },
            label: 'Show the rings to Gu Yan and Jiang Wanyin',
            result: [
              'Gu Yan turns the cloth over in his big hands and says nothing for a long time. Jiang Wanyin says a great deal, most of it about what she will do to whoever made the mark.',
              '“Then we watch your back,” Gu Yan says at last. “Both of us. It is what we are good at.”',
            ],
          },
          {
            when: { sect: ['palace'] },
            result: [
              'The Palace elder unwraps the cloth, and his face closes like a door.',
              '“Where did you find this?” he asks, very quietly. You tell him. He folds the cloth over the rings and pushes it back across the table as if it burned. “Never show this to anyone outside this room. You are not the first disciple to bring us one of these. You are the first who lived to.” You are not sure whether that is a kindness.',
            ],
          },
        ],
        result: [
          'The white-bearded elder who joked about the ceiling above the ceiling unwraps the cloth, and stops joking.',
          '“Put that away,” he says, very quietly, “and never show it to anyone outside this room. You are not the first to bring us one of these. You are the first who lived to.”',
        ],
      },
      {
        id: 'keep',
        label: 'Keep them to yourself, and find out alone',
        result: [
          'You keep the cloth at the bottom of your pack and your mouth shut. If you cannot know who to trust, you will trust no one, and find out what you need some other way.',
          'Word gets round, somehow, that you are asking careful questions. A week later a note is pushed under your door in a very elegant hand: “Information is expensive. Curiosity is more so. Come and see me. M.”',
        ],
      },
    ],
  },
  {
    id: 'a1_sect_wing', act: 1, mark: 'talk', title: 'Someone at your back', when: { kind: 'any', of: [{ kind: 'sect' }, { kind: 'stage', realm: 3, stage: 1 }] }, after: ['a1_who_to_tell'], before: 5,
    if: [{ beat: 'a1_who_to_tell', choice: ['tell'] }],
    lines: [
      { text: 'Afterwards, small things change. A senior sister falls into step beside you on the road to the market and does not explain why. Your door has a ward on it that you did not put there.', when: { sect: ['sect'] } },
      { who: 'The elder', text: 'Cultivate. Grow strong. When you are strong enough to be told the rest, we will tell you. Until then {sect} stands at your back, and that is more than most of the ones who carried those rings ever had.', when: { sect: ['sect'] } },
      { text: 'Afterwards, small things change. A senior brother falls into step beside you in the Palace’s red galleries. Your door has a ward on it that you did not put there. You are not sure it is there to keep anything out.', when: { sect: ['palace'] } },
      { text: 'Afterwards, Gu Yan takes to doing his morning forms outside your door, and Jiang Wanyin takes to telling anyone who lingers near it to move along.', when: { sect: ['none'] } },
      { who: 'Jiang Wanyin', text: 'I have seen that mark before. On the saddle of a Blood Moon rider, the year the flood took the lower villages. When we find out who made it, I want to be there.', when: { sect: ['none'] } },
    ],
  },
  {
    id: 'a1_pill_fox', act: 1, mark: 'talk', title: 'The Pill Fox', when: { kind: 'realm', min: 3 }, after: ['a1_who_to_tell'], before: 5,
    if: [{ beat: 'a1_who_to_tell', choice: ['keep'] }],
    lines: [
      tell('The note leads to a pill shop in a back street, and behind the counter, a young woman with a fox’s smile and a fox’s eyes, weighing powders on a tiny brass scale.'),
      say('Mo Qingyu', 'Mo Qingyu. The Pill Fox, people say, which is unkind, because foxes give nothing away and I sell everything. Including, today, a little advice, for free.'),
      say('Mo Qingyu', 'The thing in your pack. Do not show it to any sect, or to anyone in white robes. When you want to know who made it, come back with stones. I will be here. I am always here.'),
    ],
  },
];

// ── Act II: The Severed Sky ───────────────────────────────────────
//
// Nascent Soul to Void Refinement (realms 4 to 6). The road splits three ways at Xue Wuhen's
// question (the story rework, 2026-12-07): help him from inside the Palace (the spy road), take what
// he said to the coalition (the war road, where you meet him on the field and decide his fate), or
// warn his father (the Palace road). Every road crosses the convoy at Willow Ford, where you save a
// witness or take the Palace's orders, and every road meets again in the Palace archive after the
// war, with what each one carried there. Act I's choice of who to tell decides who vouches for you.
// Each beat is passed by, unshown, for a cultivator already past its realm (`before`), except the
// decisions that belong to the player and what hangs on them (`pivotal`, systems/story.ts).

const ON_SPY = [{ beat: 'a2_wuhen_choice', choice: ['help'] }];
const ON_WAR = [{ beat: 'a2_wuhen_choice', choice: ['sect'] }];
const ON_WARN = [{ beat: 'a2_wuhen_choice', choice: ['warn'] }];
/** What you did at Willow Ford: kept a witness alive, or took the Palace's orders. */
const WITNESS = [{ beat: 'a2_convoy', choice: ['wounded'] }];
const ORDERS = [{ beat: 'a2_convoy', choice: ['courier'] }];
const TOLD = [{ beat: 'a1_who_to_tell', choice: ['tell'] }];
const KEPT = [{ beat: 'a1_who_to_tell', choice: ['keep'] }];

const ACT_TWO: StoryBeat[] = [
  {
    id: 'a2_kneel', act: 2, mark: 'trial', title: 'The lightning speaks', when: { kind: 'realm', min: 4 }, after: ['a1_core'], before: 5,
    lines: [
      tell('The tribulation comes down on you bolt after bolt, and somewhere in the middle of it you stop hearing thunder and start hearing a voice.'),
      tell('It is not loud. It does not need to be. It is the same voice you have felt in every wall you have ever climbed, every bottleneck, every door that would not open.'),
      say('The voice', 'Kneel.'),
      tell('You do not. The next bolt is the worst of them, and then the sky is empty and you are still standing.'),
    ],
  },
  {
    id: 'a2_nascent', act: 2, mark: 'scene', title: 'Nascent Soul', when: { kind: 'realm', min: 4 }, after: ['a2_kneel'], before: 5,
    lines: [
      tell('Inside your core, something opens its eyes. A small figure of light, sitting cross-legged in your dantian with your face: a soul born within you, that could leave your body and live on if the body fell.'),
      tell('Most cultivators weep the first time they see it. You find you are listening instead, for the voice from the lightning. It is gone. But you know now that it has a mouth, and that it has noticed you.'),
    ],
  },
  {
    id: 'a2_su_journal', act: 2, mark: 'talk', title: 'Su Meiyue’s find', when: { kind: 'stage', realm: 4, stage: 1 }, after: ['a2_nascent'], before: 5,
    lines: [
      tell('Su Meiyue, the Frost Lotus, finds you at dusk with frost still on her sleeves and a bundle wrapped in oilcloth held against her chest like something alive.'),
      say('Su Meiyue', 'The Sundered Monastery. Under the flooded lower halls there is a library nobody has read in four hundred years. I read it. Most of it was sutras. This was not.'),
      say('Su Meiyue', 'It is a journal. The writer says they were an immortal, and that they came back down. Nobody comes back down. I need someone who will not laugh at me, and who reads the old script faster than I do.'),
    ],
  },
  {
    id: 'a2_journal_1', act: 2, mark: 'writing', title: 'The journal: the locks', when: { kind: 'stage', realm: 4, stage: 1 }, after: ['a2_su_journal'], before: 5,
    lines: [
      tell('"I went up as everyone goes up, through the lightning, and I thought that was the hardest thing I would ever do. I was wrong. The hardest thing was coming back down, and knowing."'),
      tell('"The tribulations are not heaven testing us. They are locks. Every bottleneck, every heart demon, every bolt of lightning: a lock on a door, and somebody holds the key."'),
      tell('The next page is water-stained past reading. Su Meiyue turns it over as if the words might be hiding on the back.'),
    ],
  },
  {
    id: 'a2_war_begins', act: 2, mark: 'chronicle', title: 'The Blood Moon moves', when: { kind: 'stage', realm: 4, stage: 2 }, after: ['a2_journal_1'], before: 5,
    lines: [tell('The Blood Moon Palace moves on the righteous sects. Three border villages burn in a night, and the sects call their disciples home.')],
  },
  {
    id: 'a2_xue_wuhen', act: 2, mark: 'talk', title: 'Xue Wuhen', when: { kind: 'stage', realm: 4, stage: 2 }, after: ['a2_war_begins'], before: 5,
    lines: [
      tell('He comes alone, at night, through a window you were sure was warded. Xue Wuhen, the Traceless Blood, the Palace Master’s son. He sits on your sill as if it were his.'),
      say('Xue Wuhen', 'Peace. If I wanted you dead, you would have woken up that way. I came to ask a question.'),
      { who: 'Xue Wuhen', text: 'You wear my father’s crescent, so I will ask it quietly. He kneels to something he will not name, in a room even his son is not allowed into, and when he comes out he burns villages.', when: { sect: ['palace'] } },
      { who: 'Xue Wuhen', text: 'My father serves something he will not name. He kneels to it in a room I am not allowed into, and when he comes out he burns villages.', when: { sect: ['none', 'sect'] } },
      say('Xue Wuhen', 'I want to know what it is. I think you do too. I have seen what you carry in your pack.'),
    ],
  },
  {
    id: 'a2_wuhen_choice', act: 2, mark: 'choice', title: 'Father and son', when: { kind: 'stage', realm: 4, stage: 2 }, after: ['a2_xue_wuhen'], default: 'sect', before: 5, pivotal: 'allegiance',
    lines: [
      say('Xue Wuhen', 'Help me. I can get you inside the Palace, into the room he kneels in. Nobody else alive could.'),
      { text: 'Or you could send him back out of the window and take what he said to {sect} and the sects gathering with it. Or you could take it to his father, and see what a Palace Master pays for his son’s treason.', when: { sect: ['sect'] } },
      { text: 'Or you could send him back out of the window and carry what he said to the coalition Jiang Wanyin is gathering at the Azure Cloud Sword Sect. Or you could take it to his father, and see what a Palace Master pays for his son’s treason.', when: { sect: ['none'] } },
      { text: 'Or you could report him to your Palace Master, as a disciple is sworn to. Or you could carry what he said across the lines, to the sects gathering against your own.', when: { sect: ['palace'] } },
      tell('A war is coming either way. The question is which side of the wall you will be standing on, and who will know you stood there.'),
    ],
    choices: [
      {
        id: 'help',
        label: 'Go into the Palace with him, in secret',
        result: ['Xue Wuhen smiles for the first time, and it makes him look very young.', '“Three nights from now,” he says. “Wear something dark. And whatever you see in that room, do not make a sound.”'],
      },
      {
        id: 'sect',
        label: 'Send him away, and tell {sect}',
        ways: [
          {
            when: { sect: ['none'] },
            label: 'Send him away, and take what he said to the coalition',
            result: ['He does not argue. “I thought you might,” he says, and is gone from the sill without a sound.', 'Jiang Wanyin hears you out in the hall of the Azure Cloud Sword Sect with her arms folded. “The Palace Master’s own son,” she says. “Then they are already rotting from the inside.” By morning you have a place in the coalition’s vanguard.'],
          },
          {
            when: { sect: ['palace'] },
            label: 'Go over to the coalition with what he said',
            result: ['He does not argue. “I thought you might,” he says. “Most of us only dream of leaving.”', 'You leave the Palace that night with your sword and nothing else. At the coalition’s gate they nearly kill you for the crescent on your robe, until Jiang Wanyin hears what you have brought them and tells them to put their swords away.'],
          },
        ],
        result: ['He does not argue. “I thought you might,” he says, and is gone from the sill without a sound.', 'The elders hear you out in silence. By morning the sect is preparing for war, and somewhere in the Blood Moon Palace, a son is deciding what he will do when it comes.'],
      },
      {
        id: 'warn',
        label: 'Warn the Palace Master what his son is planning',
        effect: { karma: -6 },
        ways: [{ when: { sect: ['palace'] }, label: 'Report him to your Palace Master, as you are sworn to' }],
        result: ['Xue Ming hears you out without moving. When you finish he is quiet for a long time, and then he thanks you, very courteously.', 'You are still in the hall when the guards go past on the stairs toward his son’s rooms. They do not hurry.'],
      },
    ],
  },
  // The spy road.
  {
    id: 'a2_spy_palace', act: 2, mark: 'scene', title: 'The room he kneels in', when: { kind: 'stage', realm: 4, stage: 3 }, after: ['a2_wuhen_choice'], before: 5, if: ON_SPY,
    lines: [
      tell('Xue Wuhen takes you in through the Palace’s drains, which smell exactly as you feared, and up through a library, and along a gallery hung with red silk, to a door with no handle.'),
      tell('Behind it is a small bare room, and in it Palace Master Xue Ming is on his knees before a figure made of white light, too bright to look at straight. The figure speaks, and you know the voice. It is the one from the lightning.'),
      say('The figure', 'There is one you missed. A Nascent Soul, with the rings in their pack. Find them. The Court is patient, Xue Ming, but it does not forget.'),
      tell('Beside you in the dark, Xue Wuhen has stopped breathing. When the light is gone and his father has left, he stays kneeling where he is for a long time.'),
    ],
  },
  // The war road.
  {
    id: 'a2_war_council', act: 2, mark: 'talk', title: 'The council of war', when: { kind: 'stage', realm: 4, stage: 3 }, after: ['a2_wuhen_choice'], before: 5, if: ON_WAR,
    lines: [
      tell('The sects meet in the great hall of the Azure Cloud Sword Sect: six banners, six masters, and a great many elders who have spent centuries disliking each other.'),
      { text: 'Every head turns when you walk in with the Blood Moon crescent still on your robe. A Thunder Monastery elder half draws his blade.', when: { sect: ['palace'] } },
      say('Jiang Wanyin', 'The Palace burned three villages in one night. We can talk about who disliked whom in the year of the flood afterwards. I say we go to them before they come to us.'),
      { text: 'Then the white-bearded elder of {sect} sets a lacquered box on the table and opens it. Inside, on old silk, lie nine-ringed tokens taken from people who did not live to bring them. Yours is the newest. The hall goes quiet.', when: { sect: ['sect'], if: TOLD } },
      { text: 'Gu Yan stands up at the back, because nobody else will, and tells the hall what you showed him. Jiang Wanyin backs him. Nobody laughs at the turnip from the Martial Stage after that.', when: { sect: ['none'], if: TOLD } },
      { text: 'Nobody here knows what is in your pack. A boy brings you a folded note in a very elegant hand: “Six banners. Two of their masters bought from me this month. Do not sit near either. M.”', when: { if: KEPT } },
      { who: 'Jiang Wanyin', text: 'This one came over from the Palace with the son’s own words. That is more than any of you have done. Sit down.', when: { sect: ['palace'] } },
      tell('They agree, in the end, mostly because Jiang Wanyin does not sit down until they do. You are given a place in the vanguard.'),
    ],
    learned: [
      { when: { if: TOLD, sect: ['sect', 'none'] }, note: 'Because you shared the rings, someone stood up for you at the council of war, with evidence of their own.' },
      { when: { if: KEPT }, note: 'Because you kept the rings to yourself, nobody at the council could vouch for you; the Pill Fox warned you which masters to avoid.' },
    ],
  },
  // The Palace road.
  {
    id: 'a2_warn_palace', act: 2, mark: 'scene', title: 'The Palace Master’s gratitude', when: { kind: 'stage', realm: 4, stage: 3 }, after: ['a2_wuhen_choice'], before: 5, if: ON_WARN,
    lines: [
      tell('Xue Ming keeps his word. You are given rooms in the Palace, a red sash that opens doors, and the run of his order-house: a long hall of shelves where the Palace keeps every order it has ever been given.'),
      tell('The crescent seals the top of each one. At the foot of each, under the Palace Master’s own mark, is a second seal: nine rings, each through the next. The orders did not begin in this Palace. They only passed through it.'),
      tell('From the hall’s high windows you can see the Red Tower, where they have put his son. On the third evening Xue Wuhen is at its window, looking down at you. He does not look away first.'),
      { text: 'The coalition hears where you are within the week. A letter comes from Jiang Wanyin with no greeting and one line: “So that is which side.”', when: { sect: ['none', 'sect'] } },
    ],
  },
  // Every road crosses Willow Ford: a witness, or the Palace's orders.
  {
    id: 'a2_convoy', act: 2, mark: 'choice', title: 'The convoy at Willow Ford', when: { kind: 'stage', realm: 4, stage: 3 }, afterAny: ['a2_spy_palace', 'a2_war_council', 'a2_warn_palace'], default: 'wounded', before: 5, pivotal: 'fate',
    lines: [
      { text: 'Two nights after the room with no handle, Xue Wuhen wakes you. “My father sends his orders north tonight. The courier rides with the riders who will fall on the coalition’s wounded at Willow Ford. I can be in one place. You choose the other.”', when: { if: ON_SPY } },
      { text: 'You ride escort on the coalition’s convoy of wounded down to Willow Ford, with Gu Yan on the lead cart. At the ford the Palace’s riders come out of the reeds.', when: { if: ON_WAR } },
      { text: 'Xue Ming sends you north with his riders, to see what his gratitude has bought. At Willow Ford they fall on the coalition’s convoy of wounded, and Gu Yan, on the lead cart, sees your red sash and knows you.', when: { if: ON_WARN } },
      tell('In the middle of the riders is a courier in red with a sealed case on his back, who does not fight. He goes through the ford at a gallop and on up the north road.'),
      { text: 'Gu Yan is on the lead cart. He sees you on the ridge with Xue Wuhen and lifts one hand, and asks nothing.', when: { if: ON_SPY } },
      tell('In the second cart a man is shouting over the noise that he was a Palace scribe, that he copied the orders for six years and remembers every one, that they must not let him die here. His name is Tang Wei.'),
      { text: 'Lan is in that cart too, sleeves rolled, binding the scribe’s leg as if healing had always been the plan. Lan looks up at you once, and does not ask you to stay.', when: { origin: ['dyingSibling'], seen: ['dyingSibling_5b'] } },
    ],
    choices: [
      {
        id: 'wounded',
        label: 'Stay and hold the ford for the wounded',
        ways: [
          {
            when: { if: ON_WARN },
            label: 'Turn on the riders you came with, and hold the ford',
            result: [
              'You turn your horse in the middle of the ford and cut down the rider beside you. The rest break when they see a red sash fighting for the carts. One of them gallops south, to tell Xue Ming what his gratitude bought.',
              'Gu Yan watches you wipe your blade and says nothing at all. Tang Wei lives. He grips your sleeve with an ink-stained hand and says, “I will remember every word for you. Every one.”',
            ],
          },
        ],
        result: ['You hold the ford until the riders break. The courier is long gone up the north road with whatever he carried.', 'Tang Wei lives. He grips your sleeve with an ink-stained hand and says, “I will remember every word for you. Every one.”'],
      },
      {
        id: 'courier',
        label: 'Ride after the courier and his sealed case',
        ways: [
          {
            when: { if: ON_WARN },
            label: 'Ride with the courier, as the Palace Master’s own',
            result: [
              'You ride up the north road at the courier’s side to an order-house in the rocks above the river, where a woman in clean white robes breaks the case open and hands the order to you, to carry back to your master.',
              'You read it on the road: the coalition’s camp, its hour, and “the one with the rings in their pack”. You copy it before you hand it over. Behind you at the ford, Gu Yan holds the carts alone. Tang Wei does not live to morning.',
            ],
          },
        ],
        result: ['You follow him up the north road to an order-house in the rocks above the river, where a woman in clean white robes takes the case from him. You take it from her.', 'Inside is an order under the crescent and the nine rings: the coalition’s camp, its hour, and “the one with the rings in their pack”. Behind you at the ford, Gu Yan holds the carts alone. Tang Wei does not live to morning.'],
      },
    ],
  },
  {
    id: 'a2_severing', act: 2, mark: 'scene', title: 'Spirit Severing', when: { kind: 'realm', min: 5 }, after: ['a2_wuhen_choice'], before: 6,
    lines: [
      tell('To sever your spirit is to cut, cleanly, the threads that tie your soul to the things of this world: fear, hunger, the small loud wants. You cut them one by one.'),
      tell('As the last one parts, something else gives too. For one moment you feel it all around you, vast and fine as a fishing net cast over the whole sky: every lock, every wall, every bottleneck in the world, knotted into one thing.'),
      tell('Then it is gone, and you are sitting in your cave with your heart going like a drum. But one of the knots, you would swear, is a little looser than it was.'),
    ],
  },
  {
    id: 'a2_journal_2', act: 2, mark: 'writing', title: 'The journal: the rope', when: { kind: 'stage', realm: 5, stage: 1 }, after: ['a2_severing'], before: 6,
    lines: [
      tell('Su Meiyue has dried the stained pages over a brazier, one at a time, and some of the words have come back.'),
      tell('“Every bottleneck is a knot in the same rope. I have seen the rope from above. It goes all the way down to the mortal world, and all the way up to a throne.”'),
      tell('“I tried to cut one knot. They took my rank, and my name, and sent me down. I am writing this so that somebody, someday, cuts better than I did.”'),
    ],
  },
  {
    id: 'a2_spy_letters', act: 2, mark: 'talk', title: 'Word from inside', when: { kind: 'stage', realm: 5, stage: 1 }, after: ['a2_severing'], before: 6, if: ON_SPY,
    lines: [
      tell('A paper crane lands on your windowsill and unfolds itself into a letter in Xue Wuhen’s small, sharp hand.'),
      say('Xue Wuhen', 'He has been told to find you, so he is going to war to do it. He will be in the war camp below the Palace on the night of the attack, and the white light will be there with him. Come for him then. I will be at his side, and I will be on yours.'),
      { who: 'Xue Wuhen', text: 'He knows the courier’s case was taken at Willow Ford. He has had the north road searched twice. Keep that order close.', when: { if: ORDERS } },
      { who: 'Xue Wuhen', text: 'He knows his scribe lived. He has tripled the guard on the archive. Whatever Tang Wei remembers, it frightens him.', when: { if: WITNESS } },
    ],
  },
  {
    id: 'a2_war_front', act: 2, mark: 'scene', title: 'The front', when: { kind: 'stage', realm: 5, stage: 1 }, after: ['a2_severing'], before: 6, if: ON_WAR, hold: true,
    lines: [
      tell('The war comes down out of the hills like weather. For a month the sects and the Palace grind at each other across a valley of burned orchards, and you learn things about yourself that no sect ever teaches.'),
      tell('On the worst day, the Palace’s vanguard breaks through on your flank, and at the head of it, his blood-red blades drawn, is Xue Wuhen. He sees you, and does not hesitate, and neither do you.'),
      tell('It is close. Closer than you would like to remember. But at the end of it he is on his back in the ash of an orchard with your blade at his throat, looking up at you without fear.'),
      say('Xue Wuhen', 'Well? You chose your side. Finish it.'),
    ],
  },
  {
    id: 'a2_wuhen_fate', act: 2, mark: 'choice', title: 'In the orchard', when: { kind: 'stage', realm: 5, stage: 1 }, after: ['a2_war_front'], default: 'spare', before: 6, if: ON_WAR, pivotal: 'fate',
    lines: [
      tell('Around you the battle has moved on. Nobody is watching. Whatever you do now, only the two of you will ever know.'),
      { text: 'In your pack is the order from Willow Ford, with his father’s crescent above the nine rings.', when: { if: ORDERS } },
      { text: 'You remember what Tang Wei told the coalition, word for word, about the orders his father signed.', when: { if: WITNESS } },
    ],
    choices: [
      {
        id: 'spare',
        label: 'Spare him',
        effect: { karma: 8 },
        ways: [
          {
            when: { if: ORDERS },
            label: 'Show him his father’s order, and lower your blade',
            result: ['He reads it lying in the ash, twice. The second time his hands shake.', '“He sold you to them,” he says. “He would have sold me.” He gets up without asking leave, and is gone into the smoke. He takes the order with him, and you let him.'],
          },
          {
            when: { if: WITNESS },
            label: 'Tell him what his father’s scribe remembers, and lower your blade',
            result: ['You tell him what Tang Wei told the coalition: the orders, the villages, the names. He listens to all of it on his back in the ash.', '“I wanted it not to be true,” he says. “I will not thank you. But I will remember.” He is gone into the smoke before you can answer.'],
          },
        ],
        result: ['You lower the blade. He looks at you for a long moment, as if you have said something in a language he almost knows.', '“I will not thank you,” he says. “But I will remember.” He is gone into the smoke before you can decide whether that was a threat.'],
      },
      {
        id: 'strike',
        label: 'End it',
        effect: { karma: -8 },
        result: ['It is quick. He does not close his eyes.', 'Later, when the Palace finds what is left of him, they say his father screamed loud enough to be heard across the valley. You did not hear it. You find you are glad of that.'],
      },
    ],
  },
  {
    id: 'a2_warn_war', act: 2, mark: 'choice', title: 'The Red Tower', when: { kind: 'stage', realm: 5, stage: 1 }, after: ['a2_severing'], default: 'free', before: 6, if: ON_WARN, pivotal: 'fate',
    lines: [
      tell('On the night the sects break the outer wall, Xue Ming stands at his order-house window and watches the fires come closer. He does not look at you when he speaks.'),
      say('Xue Ming', 'My son will open the Red Tower to them if they reach it. See that he does not. I would ask someone else, but there is nobody else I trust.'),
      { text: 'He has not trusted you since Willow Ford. He sends a guard with you anyway, and the guard keeps a hand on his hilt the whole way.', when: { if: WITNESS } },
      tell('Below the tower stair, a man with a bare sword is already going up.'),
    ],
    choices: [
      {
        id: 'free',
        label: 'Get up the tower stair before the swordsman',
        result: ['You reach the top first, and when the swordsman comes through the door you are standing between him and the chained man by the window.', 'Xue Wuhen watches you fight for him without a word. When you break his chains he only says, “You put me in here. Now you take me out. I will not pretend to understand you.”'],
      },
      {
        id: 'stay',
        label: 'Stay at the Palace Master’s side',
        result: ['You stay at the window, and watch the man with the sword go up the tower stair.', 'A while later, there is a crash from the Red Tower, and a shape drops from its window into the river below, and does not come up where anyone is looking.'],
      },
    ],
  },
  // The Pill Fox: an old friend if you kept the rings secret in Act I; a merchant if you did not.
  {
    id: 'a2_fox_friend', act: 2, mark: 'talk', title: 'A gift from the Pill Fox', when: { kind: 'stage', realm: 5, stage: 2 }, after: ['a2_severing'], before: 6, if: KEPT,
    lines: [
      tell('Mo Qingyu’s pill shop has moved twice since you first found it, and both times a note came telling you where. Today she is waiting at the door.'),
      { who: 'Mo Qingyu', text: 'For my best customer, no charge. The Palace Master will be in his war camp on the night the sects attack, and he will not be alone. Something from above will be with him. Every informant I have who went near that camp has stopped answering my letters.', when: { if: [{ beat: 'a2_wuhen_choice', choice: ['help', 'sect'] }] } },
      { who: 'Mo Qingyu', text: 'For my best customer, no charge. You sleep under the Palace Master’s roof, so you will be at his side when the sects come through the inner wall. Something from above will be standing there too. Every informant I have who went near it has stopped answering my letters.', when: { if: ON_WARN } },
      say('Mo Qingyu', 'Go if you must. But you still owe me for that advice about the rings, and I would hate to have to collect it from your estate.'),
    ],
  },
  {
    id: 'a2_fox_price', act: 2, mark: 'choice', title: 'The Pill Fox’s price', when: { kind: 'stage', realm: 5, stage: 2 }, after: ['a2_severing'], default: 'owe', before: 6, if: TOLD,
    lines: [
      tell('A young woman with a fox’s smile finds you in the market, weighing powders on a tiny brass scale as she walks.'),
      { who: 'Mo Qingyu', text: 'Mo Qingyu. We have not met, but I know all about you, which is my trade. I know where the Palace Master will be on the night the sects attack, and what will be with him. It is the kind of thing worth knowing before you walk into it.', when: { if: [{ beat: 'a2_wuhen_choice', choice: ['help', 'sect'] }] } },
      { who: 'Mo Qingyu', text: 'Mo Qingyu. We have not met, but I know all about you, which is my trade. You will be at the Palace Master’s side when the sects come through the inner wall. I know what else will be standing there. It is the kind of thing worth knowing before you are standing next to it.', when: { if: ON_WARN } },
      say('Mo Qingyu', 'Fifty thousand spirit stones. Or a favour, to be named later. I do recommend the stones. My favours have a way of coming due at awkward moments.'),
    ],
    choices: [
      {
        id: 'pay',
        label: 'Pay her (50,000 spirit stones)',
        effect: { stones: -50000 },
        result: ['She counts it twice, which you suspect is a courtesy. “The war camp below the Palace. And something from above, in white. Do not look straight at it.”'],
        ways: [{ when: { if: ON_WARN }, result: ['She counts it twice, which you suspect is a courtesy. “Something from above, in white, at his shoulder. It will not fight for him. Do not look straight at it.”'] }],
      },
      {
        id: 'owe',
        label: 'Owe her a favour, to be named later',
        result: ['“Lovely,” she says, and writes something in a very small book. “The war camp below the Palace. And something from above, in white. I will be in touch.”', 'You have the feeling you have just bought something much more expensive than fifty thousand stones.'],
        ways: [{ when: { if: ON_WARN }, result: ['“Lovely,” she says, and writes something in a very small book. “Something from above, in white, at his shoulder. It will not fight for him. I will be in touch.”', 'You have the feeling you have just bought something much more expensive than fifty thousand stones.'] }],
      },
    ],
  },
  {
    id: 'a2_god_corpse', act: 2, mark: 'place', title: 'The god in the battlefield', when: { kind: 'visited', region: 'fallenBattlefield' }, after: ['a2_journal_2'], before: 6,
    lines: [
      tell('On the Battlefield of Fallen Gods there is a corpse the size of a hill, lying where it fell an age ago, its armour gone green and its face turned to the sky.'),
      tell('You climb it. Everyone does, once. On the breastplate, over where the heart would be, is the mark you have carried in your pack since the start: nine rings, each one through the next, each as wide as a courtyard.'),
      tell('The gods were sealed too. Whatever sealed the sky did it to them first.'),
    ],
  },
  {
    id: 'a2_cheng', act: 2, mark: 'talk', title: 'An array has anchors', when: { kind: 'stage', realm: 5, stage: 3 }, after: ['a2_journal_2'], before: 6,
    lines: [
      tell('Cheng Yuanzhi, the Array Architect, spends three days with your notes, the journal and a great deal of tea, and then sends for you in the middle of the night.'),
      say('Cheng Yuanzhi', 'It is not a curse. A curse does not have a structure, and this has nothing but structure. Look: the bottlenecks fall at the same intervals, the tribulations at the same angles. It is an array. The largest array ever laid, over the whole of heaven and earth.'),
      say('Cheng Yuanzhi', 'And arrays have anchors. Points where the whole weight rests. Find the anchors, and you could take it apart.'),
    ],
  },
  // The Blood Moon war, four ways: Xue Wuhen at your side, spared, gone, or freed by you from his father's tower.
  {
    id: 'a2_blood_moon', act: 2, mark: 'scene', title: 'The Blood Moon war', when: { kind: 'stage', realm: 5, stage: 3 }, after: ['a2_cheng'], before: 6, if: ON_SPY,
    lines: [
      tell('The sects attack at midnight, and in the confusion you go where nobody else is going: down into the war camp below the Palace, to the Palace Master’s tent.'),
      tell('Xue Ming is waiting, with his red blades out and the white light standing behind him. And then Xue Wuhen steps out of the shadows at your side, and his father’s face does something you will never forget.'),
      { text: 'You hold up the order from Willow Ford, crescent and rings uppermost, where his father can see it. Xue Ming does not need to read it.', when: { if: ORDERS } },
      tell('The white light is gone before the first blow lands. It does not fight its own battles. The Palace Master fights alone, father against son and you, and he is very strong, and it is not enough.'),
      say('Xue Ming', 'You think I wanted this? The Court pays the Palace in ascension. Every talent we take is another of ours allowed up. A thousand years we have done it. Ask what they promised me. Ask what they promised you, boy.'),
      tell('Xue Wuhen does not answer him. He only stands over his father until it is over, and then he goes to find the room with no handle, and burns it.'),
    ],
  },
  {
    id: 'a2_blood_moon_spared', act: 2, mark: 'scene', title: 'The Blood Moon war', when: { kind: 'stage', realm: 5, stage: 3 }, after: ['a2_cheng'], before: 6,
    if: [...ON_WAR, { beat: 'a2_wuhen_fate', choice: ['spare'] }],
    lines: [
      tell('The sects break the Palace’s walls at midnight, and you go down into the war camp below it, to the Palace Master’s tent, with the white light burning behind its silk.'),
      tell('Xue Wuhen is standing at the entrance with his blades drawn. For a long moment you face each other, as you did in the orchard.'),
      { who: 'Xue Wuhen', text: 'I read his order again every night this month. I have decided what it means, that you showed it to me instead of using it.', when: { if: ORDERS } },
      { who: 'Xue Wuhen', text: 'You let me live. I have spent a month deciding what that means.', when: { if: WITNESS } },
      tell('He steps aside. Behind him, his father turns, and the white light is gone before the first blow lands. It does not fight its own battles. Xue Ming fights alone, and he is very strong, and it is not enough.'),
      say('Xue Ming', 'The Court pays the Palace in ascension. Every talent we take is another of ours allowed up. A thousand years we have done it. You think you are the first to stand where you are standing?'),
      tell('When it is over, his son walks past you into the tent without a word, and when he comes out he is carrying a small bare box, and he burns it.'),
    ],
  },
  {
    id: 'a2_blood_moon_struck', act: 2, mark: 'scene', title: 'The Blood Moon war', when: { kind: 'stage', realm: 5, stage: 3 }, after: ['a2_cheng'], before: 6,
    if: [...ON_WAR, { beat: 'a2_wuhen_fate', choice: ['strike'] }],
    lines: [
      tell('The sects break the Palace’s walls at midnight, and you go down into the war camp below it, to the Palace Master’s tent, with the white light burning behind its silk.'),
      tell('Xue Ming does not wait for you to come in. He comes out, red blades drawn, and his face is a terrible thing to see.'),
      say('Xue Ming', 'You. You are the one who killed my son.'),
      tell('The white light is gone before the first blow lands. It does not fight its own battles. He fights like a man who has nothing left to lose, because he has not, and it is very nearly enough.'),
      say('Xue Ming', 'The Court pays the Palace in ascension. A thousand years. I gave them everything they asked for, and they never once asked for him. You did that. Remember it when you go up.'),
    ],
  },
  {
    id: 'a2_blood_moon_warned', act: 2, mark: 'scene', title: 'The Blood Moon war', when: { kind: 'stage', realm: 5, stage: 3 }, after: ['a2_cheng'], before: 6, if: ON_WARN,
    lines: [
      tell('The sects come through the inner wall at midnight. Xue Ming goes down to meet them in the courtyard under the order-house, with the white light standing behind him, and you go with him.'),
      { text: 'Xue Wuhen comes over the courtyard wall with the coalition at his back, the broken chain still on one wrist. He looks at you, and then at his father, and chooses which of you to face.', when: { if: [{ beat: 'a2_warn_war', choice: ['free'] }] } },
      { text: 'Jiang Wanyin comes over the courtyard wall first. She sees you at the Palace Master’s side and does not say a word. She does not have to.', when: { if: [{ beat: 'a2_warn_war', choice: ['stay'] }] } },
      tell('The white light is gone before the first blow lands. It does not fight its own battles. Xue Ming fights alone, and he is very strong, and it is not enough.'),
      say('Xue Ming', 'You came to me with my son’s treason. You thought it would buy you a place. Look what it bought me.'),
      { text: 'When it is over, Xue Wuhen goes up to the order-house and comes down with an armful of orders, and gives them to you, not to the coalition. “You read them first,” he says. “You were the one who was in there.”', when: { if: [{ beat: 'a2_warn_war', choice: ['free'] }] } },
      { text: 'When it is over, the coalition takes the order-house, and you stand in the courtyard with the crescent sash still on, and nobody tells you where to go.', when: { if: [{ beat: 'a2_warn_war', choice: ['stay'] }] } },
    ],
  },
  // Every road meets in the Palace archive after the war, with what it carried there.
  {
    id: 'a2_reckoning', act: 2, mark: 'talk', title: 'The archive after the war', when: { kind: 'stage', realm: 5, stage: 3 }, afterAny: ['a2_blood_moon', 'a2_blood_moon_spared', 'a2_blood_moon_struck', 'a2_blood_moon_warned'], before: 6,
    lines: [
      tell('Three days after the war the coalition goes through the Palace archive shelf by shelf. Jiang Wanyin, Su Meiyue with the journal, Cheng Yuanzhi with his tea gone cold, and you.'),
      { text: 'Tang Wei leads them, limping, with a stick. He knows every shelf. He takes down the debt ledgers, the root tithes, the orders for each burned village, and reads out the names of the families. People in the room start to weep who did not know they were going to.', when: { if: WITNESS } },
      { text: 'Lan stands beside Tang Wei the whole time, ready to catch him if his leg goes. It does not.', when: { if: WITNESS, origin: ['dyingSibling'], seen: ['dyingSibling_5b'] } },
      { text: 'There is no Tang Wei to find the shelves; he died at Willow Ford. It takes them a week. But you lay the courier’s order on the table first, and Cheng Yuanzhi bends over its nine-ringed seal for a long time.', when: { if: ORDERS } },
      { who: 'Cheng Yuanzhi', text: 'Look at the seal. Not drawn: pressed. Every ring is a slightly different weight. Nine different hands hold this seal, one ring each. Find the hands.', when: { if: ORDERS } },
      { who: 'Gu Yan', text: 'I held the ford with three of us and a cart. We lost Tang Wei. I am not angry. I wanted you to know what it cost.', when: { if: ORDERS } },
      { text: 'Xue Wuhen opens the archive for them himself, and stands at the door with his arms folded while they read his father’s life.', when: { if: ON_SPY } },
      { who: 'Jiang Wanyin', text: 'You went to him. And then you went up that tower for his son. I do not know what you are yet. I will find out.', when: { if: [...ON_WARN, { beat: 'a2_warn_war', choice: ['free'] }] } },
      { who: 'Jiang Wanyin', text: 'You stood beside him to the end. Get out of my sight. Come back when you know which side you are on.', when: { if: [...ON_WARN, { beat: 'a2_warn_war', choice: ['stay'] }] } },
      { who: 'Jiang Wanyin', text: 'Whatever you did out there, it brought us this. That is enough for me.', when: { ifAny: [...ON_WAR, ...ON_SPY] } },
    ],
    learned: [
      { when: { if: WITNESS }, note: 'Because you held the ford, Tang Wei lived to lead the coalition through the Palace archive and name the families it sold.' },
      { when: { if: ORDERS }, note: 'Because you took the courier’s case, the Palace’s own order was on the table, and Cheng Yuanzhi read nine hands in its seal. Tang Wei did not survive Willow Ford.' },
      { when: { if: ON_WARN }, note: 'Because you warned the Palace Master, the Palace’s order-house was open to you before the war, and the coalition has not forgotten whose side you stood on.' },
    ],
  },
  {
    id: 'a2_journal_last', act: 2, mark: 'writing', title: 'The journal: the name', when: { kind: 'stage', realm: 5, stage: 3 }, after: ['a2_cheng'], afterAny: ['a2_blood_moon', 'a2_blood_moon_spared', 'a2_blood_moon_struck', 'a2_blood_moon_warned'], before: 6,
    lines: [
      tell('The last page of the journal is the one Su Meiyue could not dry. It takes Cheng Yuanzhi’s arrays, and two of your nights, to lift the ink from the stain.'),
      tell('“I know who holds the key. I knelt to him myself, the day I arrived. He was the first of us to reach the top, and when he got there he looked back down the road and saw it was full of people climbing.”'),
      tell('“So he closed it behind him. He sits on the Court’s throne, and they call him the Heavenly Sovereign, and every one of us who goes up kneels to him and is let through, and never rises past the rank he gives us.”'),
      tell('“If you are reading this, do not kneel.”'),
    ],
  },
  {
    id: 'a2_void', act: 2, mark: 'scene', title: 'Void Refinement', when: { kind: 'realm', min: 6 }, after: ['a2_journal_last'], before: 7,
    lines: [
      tell('You refine the void: the nothing between things, that the old masters say is where all things come from. For a month you sit in it, and learn how much of you is made of it.'),
      tell('On the last night you look up, and for the first time you can see past the clouds. Far above them, so faint it might be a trick of the light, there is a city. Towers of white jade, and a palace, and on the palace a throne.'),
      tell('It is a long way up. It is not as far as it was.'),
    ],
  },
  {
    id: 'a2_tear', act: 2, mark: 'chronicle', title: 'A tear in heaven', when: { kind: 'stage', realm: 6, stage: 2 }, after: ['a2_void'], before: 7,
    lines: [tell('In the Severed Sky, a tear in heaven has started to bleed light. Nobody can say when it began.')],
  },
];

// ── Act III: The Gate ─────────────────────────────────────────────
//
// Body Integration and Great Ascension (realms 7 and 8). The Jade Gate stands at the top of the
// Cloudpiercer long stair (the owner, 2026-10-27), above the Keeper who stops the weak on the way.
// Its warden offers every ascender the same bargain, and here the story splits for the rest of the
// climb: refuse and force the Gate (told two ways by what you did with Xiao Linglong), or kneel and
// go up as the Court's servant. Act II's choices decide whether Xue Wuhen stands with you, and what
// you owe the Pill Fox comes due.

const XIAO_TRUSTED = [{ beat: 'a3_linglong_choice', choice: ['trust'] }];
const XIAO_DECEIVED = [{ beat: 'a3_linglong_choice', choice: ['deceive'] }];
/** Xue Wuhen came to the stair: he fought beside you, you spared him, or you freed him from his father's tower. */
const WUHEN_ALLY = ['a3_wuhen_spy', 'a3_wuhen_spared', 'a3_wuhen_freed'];

const ACT_THREE: StoryBeat[] = [
  {
    id: 'a3_integration', act: 3, mark: 'scene', title: 'Body Integration', when: { kind: 'realm', min: 7 }, after: ['a2_void'], before: 8,
    lines: [
      tell('Body and soul, which have lived side by side in you all this while like two travellers sharing a road, become one thing. Your soul is in your bones. Your bones are in your soul. When you raise your hand, all of you raises it.'),
      tell('The voice of the seal has not spoken since the lightning. But it is quieter now in a different way, the way a room goes quiet when everyone in it has turned to look at the door. It is listening.'),
    ],
  },
  {
    id: 'a3_lin_tian', act: 3, mark: 'talk', title: 'The first of our generation', when: { kind: 'stage', realm: 7, stage: 1 }, after: ['a3_integration'], before: 8,
    lines: [
      tell('Lin Tian, the Azure Prodigy, has reached Great Ascension a full realm ahead of you, and has come down off his mountain to say so.'),
      say('Lin Tian', 'I will be the first of our generation through the Jade Gate. I wanted you to hear it from me. You climbed further than I thought you would, turnip fields, and I find I would like you to watch.'),
      say('Lin Tian', 'They say the Gate asks something of everyone who goes through. I do not care what. Whatever it is, I will pay it, and then I will be an immortal, and nobody will ever look at me the way they looked at you on that stage.'),
    ],
  },
  {
    id: 'a3_void_margin', act: 3, mark: 'place', title: 'The names at the edge', when: { kind: 'visited', region: 'voidMargin' }, after: ['a3_integration'], before: 9,
    lines: [
      tell('At the Void Margin, where the world stops and something else begins, there is a wall of black stone covered in names. Thousands of them, cut by thousands of hands, in scripts nobody has written for an age.'),
      tell('Most are names of the dead, left by friends. But one stretch, low down and half worn away, is different. Each name has the same mark beside it: a single ring, broken. Under them, someone has cut: "They would not kneel."'),
      tell('There are very few of them. None of the names is anyone you have heard of.'),
    ],
  },
  {
    // What you owe the Pill Fox comes due: a favour named in Act II, or the advice of Act I.
    id: 'a3_fox_favour', act: 3, mark: 'talk', title: 'The Pill Fox collects', when: { kind: 'stage', realm: 7, stage: 2 }, after: ['a3_integration'], before: 8,
    ifAny: [{ beat: 'a2_fox_price', choice: ['owe'] }, { beat: 'a1_who_to_tell', choice: ['keep'] }],
    lines: [
      tell('Mo Qingyu does not come herself. A boy brings you a letter sealed with green wax, and a note in her elegant hand.'),
      say('Mo Qingyu', 'You owe me, and this is what I want. When you go up through the Jade Gate, if you go up, carry this letter with you, and give it to the first person above the clouds who asks you whether you knelt. Not before. Do not open it. I will know.'),
      say('Mo Qingyu', 'Consider the debt paid, then, and consider this: everyone sells something, darling. I have only ever sold to the right side.'),
    ],
  },
  {
    id: 'a3_linglong', act: 3, mark: 'talk', title: 'The Scattering Fan', when: { kind: 'stage', realm: 7, stage: 3 }, after: ['a3_integration'], before: 8,
    lines: [
      tell('Xiao Linglong, the Scattering Fan, sits down at your table in a teahouse without being asked, opens her fan, and smiles at you over it.'),
      say('Xiao Linglong', 'I have something you want. The Gatekeeper, Warden Jing, has a weakness. While he stands in his Gate he cannot be moved; step him off it, and he is only a very strong old man. I can tell you how.'),
      say('Xiao Linglong', 'And since you will find out anyway: I have also offered Warden Jing everything I know about you. He has not paid yet. You could outbid him. Or you could decide what I am going to hear.'),
    ],
  },
  {
    id: 'a3_linglong_choice', act: 3, mark: 'choice', title: 'Buying a mercenary', when: { kind: 'stage', realm: 7, stage: 3 }, after: ['a3_linglong'], default: 'trust', before: 8, pivotal: 'gate',
    lines: [tell('She waits, fanning herself, perfectly patient. It occurs to you that she has done this many times, on both sides of many tables, and has never once been the one who lost.')],
    choices: [
      {
        id: 'trust',
        label: 'Pay her price, and ask her to stand with you at the Gate',
        result: ['You pay, and she tells you, and then you ask her to come with you to the Gate. She laughs. Then she stops laughing.', '"Nobody has ever asked me to be on their side before," she says. "They only ever ask me to be on the other one." She closes her fan. "Fine. Once."'],
      },
      {
        id: 'deceive',
        label: 'Feed her a false plan for her to sell to Jing',
        result: ['You let her draw it out of you a piece at a time: the day you will climb, the side you will come from, the friends you will bring. None of it is true.', 'She leaves smiling. You wonder, watching her go, whether she knew. With Xiao Linglong you suspect you will never be sure.'],
      },
    ],
  },
  {
    id: 'a3_ascension', act: 3, mark: 'scene', title: 'Great Ascension', when: { kind: 'realm', min: 8 }, after: ['a3_linglong_choice'], before: 9,
    lines: [
      tell('Great Ascension. The last rung of the mortal ladder. Your body has begun, very slightly, to weigh less than it should, as if the world were letting go of you a finger at a time.'),
      tell('At the top of the long stair on Cloudpiercer, above the Keeper who stops the weak, the Jade Gate is waiting. Everyone who has ever gone up went through it. You can feel it from here, the way you once felt the first wall: like a door.'),
    ],
  },
  // Who comes with you to the foot of the stair.
  {
    id: 'a3_wuhen_spy', act: 3, mark: 'talk', title: 'Xue Wuhen', when: { kind: 'stage', realm: 8, stage: 1 }, after: ['a3_ascension'], before: 9,
    if: [{ beat: 'a2_wuhen_choice', choice: ['help'] }],
    lines: [
      tell('Xue Wuhen is waiting at the foot of the Cloudpiercer stair, sitting on a rock with his blades across his knees as if he had been there for days. He probably has.'),
      say('Xue Wuhen', 'I went into that room with you, and I burned it. I am not going to let you walk up to the thing that sent the white light by yourself.'),
    ],
  },
  {
    id: 'a3_wuhen_freed', act: 3, mark: 'talk', title: 'Xue Wuhen', when: { kind: 'stage', realm: 8, stage: 1 }, after: ['a3_ascension'], before: 9,
    if: [{ beat: 'a2_wuhen_choice', choice: ['warn'] }, { beat: 'a2_warn_war', choice: ['free'] }],
    lines: [
      tell('Xue Wuhen is waiting at the foot of the Cloudpiercer stair. There is still a pale band on one wrist where the chain was.'),
      say('Xue Wuhen', 'You sold me to my father, and then you climbed his tower for me. I have stopped trying to make those two things agree. I am coming up the stair with you. Do not ask me which of them I am paying back.'),
    ],
  },
  {
    id: 'a3_wuhen_spared', act: 3, mark: 'talk', title: 'Xue Wuhen', when: { kind: 'stage', realm: 8, stage: 1 }, after: ['a3_ascension'], before: 9,
    if: [{ beat: 'a2_wuhen_choice', choice: ['sect'] }, { beat: 'a2_wuhen_fate', choice: ['spare'] }],
    lines: [
      tell('Xue Wuhen is waiting at the foot of the Cloudpiercer stair, his blades across his knees. You have not seen him since the orchard.'),
      say('Xue Wuhen', 'I said I would remember. I have decided what it meant, that you let me live. It meant I owe you a life, and I would rather pay it here than anywhere else.'),
    ],
  },
  {
    id: 'a3_gathering', act: 3, mark: 'scene', title: 'The foot of the stair', when: { kind: 'stage', realm: 8, stage: 2 }, after: ['a3_ascension'], before: 9,
    lines: [
      tell('They come, one by one, to the foot of the long stair. Gu Yan, steady as ever, who has trained every morning of his life to be here. Jiang Wanyin, with her saber. Su Meiyue, with the journal in oilcloth against her chest.'),
      { text: 'Tang Wei comes too, leaning on his stick. “I cannot fight,” he says. “But I can tell anyone on that stair exactly whose orders they are following.”', when: { if: WITNESS } },
      { text: 'Gu Yan still walks with the limp he brought back from Willow Ford. He does not mention it. He takes the lowest step, where the fighting will be worst.', when: { if: ORDERS } },
      { text: 'Jiang Wanyin comes last, and stands a little apart from you.', when: { if: [...ON_WARN, { beat: 'a2_warn_war', choice: ['stay'] }] } },
      say('Gu Yan', 'We are not going through the Gate. We are not ready, and it would not let us. But we can hold the stair while you do whatever you are going to do at the top of it.'),
      say('Jiang Wanyin', 'And if what you are going to do is kneel, I will come up there and beat it out of you myself. I said so years ago. I meant it.'),
    ],
  },
  {
    id: 'a3_bargain', act: 3, mark: 'talk', title: 'Warden Jing’s bargain', when: { kind: 'stage', realm: 8, stage: 3 }, after: ['a3_gathering'], before: 9,
    lines: [
      tell('The Keeper of the Long Stair steps aside for you without a word. At the top, in an arch of green jade that hums like a struck bell, stands an old man in clean white robes with his hands folded in his sleeves: Warden Jing, Keeper of the Jade Gate.'),
      tell('Lin Tian is ahead of you. You watch him stop before the warden, and kneel, and swear. Warden Jing touches his brow, and a small mark glows there, nine rings, and the Gate opens for him like a curtain. He does not look back.'),
      say('Warden Jing', 'Kneel to the Sovereign, and swear never to rise past the rank he gives you, and you may pass. It is a small thing. Everyone above the clouds has done it. Nobody you will meet up there will think less of you.'),
      { text: 'In your pack is the order from Willow Ford. The nine rings pressed under the crescent are the same rings that glow on Lin Tian’s brow. Jing’s hand, folded in his sleeve, wears a signet with one ring on it.', when: { if: ORDERS } },
      { text: 'Mo Qingyu’s letter in green wax is at the bottom of your pack. Not before, she said. Give it to the first person above the clouds who asks whether you knelt.', when: { seen: ['a3_fox_favour'] } },
    ],
  },
  {
    id: 'a3_gate_choice', act: 3, mark: 'choice', title: 'The Jade Gate', when: { kind: 'stage', realm: 8, stage: 3 }, after: ['a3_bargain'], default: 'refuse', before: 9, pivotal: 'gate',
    lines: [
      tell('Behind you, far down the stair, your friends are waiting to see what you do. Ahead of you the Gate hums.'),
      tell('Kneel, and the mark goes on your brow, and the Court lets you in as one of its own; you could pick the lock from the inside where nobody would think to look, and your friends on the stair will watch you do it. Refuse, and you fight the warden in his own Gate while they hold the stair below you.'),
      { text: 'Xue Wuhen is three steps behind you. Whatever you do, he will see it first.', when: { seenAny: WUHEN_ALLY } },
    ],
    choices: [
      {
        id: 'refuse',
        label: 'Refuse, and fight him for the Gate',
        result: ['"No," you say.', 'Warden Jing looks at you for a long moment. Then he takes his hands out of his sleeves, and they are not an old man’s hands at all.'],
      },
      {
        id: 'kneel',
        label: 'Kneel, take the Court’s mark, and go up as one of them',
        effect: { daoHeart: -10 },
        result: ['You kneel. The jade is cold through your robes. You say the words, and they taste of nothing.', 'Far below, someone shouts your name. You do not turn round.'],
      },
    ],
  },
  // Refused: forcing the Gate, two ways.
  {
    id: 'a3_force_trusted', act: 3, mark: 'scene', title: 'Forcing the Gate', when: { kind: 'stage', realm: 8, stage: 3 }, after: ['a3_gate_choice'], before: 9,
    if: [{ beat: 'a3_gate_choice', choice: ['refuse'] }, ...XIAO_TRUSTED],
    lines: [
      tell('Xiao Linglong was right about the warden. You learn exactly how right in the first ten breaths, and it very nearly kills you.'),
      tell('Then a fan opens behind him with a sound like a blade, and Xiao Linglong, who climbed the cliff instead of the stair, does the one thing she told you about: she steps on the hem of his robe. For half a heartbeat, the Warden of the Jade Gate is standing a finger’s width off his threshold.'),
      { text: 'Xue Wuhen has been waiting in the Gate’s shadow for exactly that half heartbeat. His blades are at the warden’s back before Jing knows he is there.', when: { seenAny: WUHEN_ALLY } },
      tell('Half a heartbeat is enough. Far below, your friends are holding the stair against the Keeper and his men, and you can hear Jiang Wanyin laughing. Jing falls, and the Gate shudders, and opens for someone who did not kneel, for the first time in ten thousand years.'),
      say('Xiao Linglong', 'Once, I said. Do not make a habit of asking.'),
    ],
  },
  {
    id: 'a3_force_deceived', act: 3, mark: 'scene', title: 'Forcing the Gate', when: { kind: 'stage', realm: 8, stage: 3 }, after: ['a3_gate_choice'], before: 9,
    if: [{ beat: 'a3_gate_choice', choice: ['refuse'] }, ...XIAO_DECEIVED],
    lines: [
      tell('Warden Jing bought Xiao Linglong’s plan, and it shows: his men are waiting on the wrong cliff, for a day that has already passed, for friends who are holding the stair below instead.'),
      tell('That leaves the warden alone in his Gate. So you do not try to move him. You fight him until he forgets where his feet are, and steps forward to finish you, off his threshold and onto the stair.'),
      tell('He falls, and the Gate shudders, and opens for someone who did not kneel, for the first time in ten thousand years. It cost you the plan Xiao Linglong could have sold you honestly, and a wound in your side that takes a season to close.'),
      tell('Somewhere on the wrong cliff, you would swear you hear a woman laughing behind a fan.'),
    ],
  },
  // Knelt: the Court road begins.
  {
    id: 'a3_knelt', act: 3, mark: 'scene', title: 'Through the Gate', when: { kind: 'stage', realm: 8, stage: 3 }, after: ['a3_gate_choice'], before: 9,
    if: [{ beat: 'a3_gate_choice', choice: ['kneel'] }],
    lines: [
      tell('Warden Jing touches your brow, and something cold settles under the skin there and stays. Nine rings, glowing faintly, the same mark you have carried in your pack since you were young.'),
      tell('The Gate opens like a curtain. On the other side, Lin Tian is waiting. He sees the mark on your brow, and something in his face that has been clenched for years lets go.'),
      say('Lin Tian', 'So you knelt too. Good. I was afraid I was the only one who would.'),
      { text: 'Halfway up the cliff beside the stair, Xiao Linglong closes her fan. She was paid to help you force a Gate, not to watch you kneel at one. She does not come over the top.', when: { if: XIAO_TRUSTED } },
      { text: 'Jing’s men are on the wrong cliff, waiting for the fight Xiao Linglong sold them. There is no fight. You wonder, going through, whether she knew you would kneel all along.', when: { if: XIAO_DECEIVED } },
      { text: 'Xue Wuhen does not follow you through. He stops at the arch, and looks at the mark on your brow, and goes back down the stair without a word.', when: { seenAny: WUHEN_ALLY } },
      tell('You do not tell him why you knelt. A lock can be picked from the inside. But only by someone who is already in.'),
    ],
  },
  {
    id: 'a3_heard_refused', act: 3, mark: 'chronicle', title: 'Heaven hears', when: { kind: 'stage', realm: 8, stage: 3 }, after: ['a3_gate_choice'], before: 9,
    if: [{ beat: 'a3_gate_choice', choice: ['refuse'] }],
    lines: [tell('Above the clouds, the Immortal Court hears that a mortal has refused the Gate, and forced it.')],
  },
  {
    id: 'a3_heard_knelt', act: 3, mark: 'chronicle', title: 'Heaven hears', when: { kind: 'stage', realm: 8, stage: 3 }, after: ['a3_gate_choice'], before: 9,
    if: [{ beat: 'a3_gate_choice', choice: ['kneel'] }],
    lines: [tell('Above the clouds, the Immortal Court records a new servant. Far below, on the Cloudpiercer stair, your friends go home without a word.')],
  },
];

// ── Act IV: Above the Clouds, and the end ─────────────────────────
//
// The nine immortal ranks (realms 9 to 17). The seal has nine anchors, one broken at each rank; the
// Four Heavenly Kings guard two each, and the Heavenly Sovereign is the ninth. Two roads from the
// Gate: refused, you break the anchors as an outlaw beside the Unbowed; knelt, you unpick them from
// inside, as the Court's own servant. Where the roads would only differ in a word, the beat is
// shared. Then the finale, the choice of how it ends, and the epilogue, a scene for each road taken.

const REFUSED = [{ beat: 'a3_gate_choice', choice: ['refuse'] }];
const KNELT = [{ beat: 'a3_gate_choice', choice: ['kneel'] }];

const ACT_FOUR: StoryBeat[] = [
  // Earth Immortal.
  {
    id: 'a4_earth', act: 4, mark: 'scene', title: 'Earth Immortal', when: { kind: 'realm', min: 9 }, afterAny: ['a3_force_trusted', 'a3_force_deceived'], before: 10, if: REFUSED,
    lines: [
      tell('Above the clouds it is beautiful, and orderly, and very quiet. Halls of white jade stand on islands of cloud, joined by bridges of light, and immortals walk them in silence with their hands in their sleeves.'),
      tell('Every one of them has a small mark on the brow: nine rings, faintly glowing. They see that you have none, and look away, quickly, the way people look away from a fire.'),
    ],
  },
  {
    id: 'a4_earth_court', act: 4, mark: 'scene', title: 'Earth Immortal', when: { kind: 'realm', min: 9 }, after: ['a3_knelt'], before: 10, if: KNELT,
    lines: [
      tell('Above the clouds it is beautiful, and orderly, and very quiet. You are given robes of white silk, a bed in a long hall of other new immortals, and a post: Under-Warden of the Northern Archive, in the quarter of the Black Tortoise King.'),
      tell('The mark on your brow itches when you think about why you knelt. You learn, quickly, to think about it only at night. In the next bed, Lin Tian sleeps like someone who has finally arrived.'),
    ],
  },
  {
    id: 'a4_wen', act: 4, mark: 'talk', title: 'The Exiled Immortal', when: { kind: 'stage', realm: 9, stage: 1 }, after: ['a4_earth'], before: 10, if: REFUSED,
    lines: [
      tell('She finds you on a bridge of light at the edge of the Court: a tall woman in grey with no mark on her brow, only a scar where one was burned away.'),
      say('Wen Lixue', 'Did you kneel? No. I can see you did not. I am Wen Lixue. They called me the Exiled Immortal, once, before they stopped calling me anything.'),
      say('Wen Lixue', 'There are a few of us up here who would not kneel, or who knelt and have regretted it every day since. We call ourselves the Unbowed. We have waited a long time for someone who forced the Gate.'),
    ],
  },
  {
    id: 'a4_wen_court', act: 4, mark: 'talk', title: 'The archivist', when: { kind: 'stage', realm: 9, stage: 1 }, after: ['a4_earth_court'], before: 10, if: KNELT,
    lines: [
      tell('An old archivist in grey works the shelves beside you, with a scar on her brow where her mark should be and a cloth tied over it. On your tenth night she sits down across from you without a word.'),
      say('Wen Lixue', 'Did you kneel? Yes, I watched you do it. And yet you read the archive at night like somebody looking for a door. I am Wen Lixue. The Court thinks I am a harmless old woman they broke a long time ago.'),
      say('Wen Lixue', 'There are a few of us. The Unbowed. Most of us are outside. One on the inside would be worth more to us than a hundred at the gates.'),
    ],
  },
  {
    id: 'a4_letter', act: 4, mark: 'writing', title: 'The Pill Fox’s letter', when: { kind: 'stage', realm: 9, stage: 1 }, afterAny: ['a4_wen', 'a4_wen_court'], after: ['a3_fox_favour'], before: 10,
    lines: [
      tell('She asked whether you knelt. You remember the letter in green wax at the bottom of your pack, and hand it over. Wen Lixue breaks the seal, reads it, and laughs for the first time.'),
      tell('"Teacher. This one is worth it. I sold them everything I knew, and they still came up. Look after them. Your student below, Mo Qingyu."'),
      say('Wen Lixue', 'She was the best student I ever had, and the only one I sent back down. Somebody had to find you all and send you up.'),
    ],
  },
  {
    id: 'a4_anchors', act: 4, mark: 'writing', title: 'Nine anchors', when: { kind: 'stage', realm: 9, stage: 2 }, afterAny: ['a4_wen', 'a4_wen_court'], before: 10,
    lines: [
      tell('A letter from Cheng Yuanzhi reaches you by way of the Unbowed, folded very small, the diagrams drawn in a hand that was clearly shaking with excitement.'),
      tell('"Nine. There are nine anchors, one at each of the immortal ranks, which is why nobody rises past their rank: they would have to break one. Each of the Four Heavenly Kings guards two. The ninth is not a place at all. It is a person. It is him."'),
    ],
  },
  {
    id: 'a4_anchor_one', act: 4, mark: 'scene', title: 'The first anchor', when: { kind: 'stage', realm: 9, stage: 3 }, after: ['a4_anchors'], before: 10, if: REFUSED,
    lines: [
      tell('The first anchor is a pillar of black stone in the Black Tortoise King’s quarter, guarded by immortals who have never once had to draw their swords. They draw them now. It does not help them.'),
      tell('The pillar cracks, top to bottom, with a sound you feel in your teeth. Far below, on the Ranking Stele in the mortal world, a hundred names move up a place at once, and nobody can say why.'),
    ],
  },
  {
    id: 'a4_anchor_one_court', act: 4, mark: 'scene', title: 'The first anchor', when: { kind: 'stage', realm: 9, stage: 3 }, after: ['a4_anchors'], before: 10, if: KNELT,
    lines: [
      tell('The first anchor is a pillar of black stone in the Black Tortoise King’s quarter, and the Under-Warden of the Northern Archive has a key to the room it stands in. Nobody has ever thought to wonder why.'),
      tell('It takes you a month of nights, a little at a time, with Wen Lixue’s chisel. On the last night the pillar cracks, top to bottom, and you are back in your bed before the alarm. Far below, a hundred names on the Ranking Stele move up a place at once.'),
    ],
  },
  {
    id: 'a4_tortoise', act: 4, mark: 'talk', title: 'The Black Tortoise King', when: { kind: 'stage', realm: 9, stage: 3 }, afterAny: ['a4_anchor_one', 'a4_anchor_one_court'], before: 10,
    lines: [
      tell('The Black Tortoise King does not come with soldiers. He comes alone, an old man heavier than a mountain, and sits down across from you as if he had all the time in the world, which he has.'),
      say('The Black Tortoise King', 'I know it was you. I am patient, and I am not angry. I am only telling you to stop. The seal is the only reason the strong do not eat the weak up here. Break it, and you will learn what we were holding back.'),
    ],
  },
  // Heaven Immortal.
  {
    id: 'a4_heaven', act: 4, mark: 'scene', title: 'Heaven Immortal', when: { kind: 'realm', min: 10 }, after: ['a4_tortoise'], before: 11,
    lines: [
      tell('The second anchor is the Black Tortoise King himself, or near enough: the seal is wound through his shell like a root through stone. You break it, and him with it. He falls slowly, the way mountains do.'),
      tell('North is open. You can feel the wind come through the gap, cold and clean, the first wind that has blown through heaven in ten thousand years.'),
    ],
  },
  {
    id: 'a4_bottleneck', act: 4, mark: 'chronicle', title: 'A wall gives', when: { kind: 'stage', realm: 10, stage: 1 }, after: ['a4_heaven'], before: 11,
    lines: [tell('In the mortal world, a cultivator broke through a bottleneck that had held for a century, and wept, and could not say why it had suddenly given.')],
  },
  {
    id: 'a4_song', act: 4, mark: 'talk', title: 'Master Song', when: { kind: 'stage', realm: 10, stage: 2 }, after: ['a4_heaven'], before: 11, origin: 'lostMaster',
    lines: [
      tell('In a cell beneath the Court, behind a door that has not been opened in years, an old cultivator with ink on every sleeve looks up from a letter they are writing to you.'),
      say('Master Song', 'You came. I knew you would, if anyone did. I wrote every year. Did any of them reach you?'),
      tell('You tell Song about Elder Fang, and the chest with the false bottom, and the letters. Song listens to all of it, and then takes your hand and says, "Then they reached you. Only late."'),
    ],
  },
  {
    id: 'a4_kept', act: 4, mark: 'talk', title: 'The kept', when: { kind: 'stage', realm: 10, stage: 2 }, after: ['a4_heaven'], before: 11, notOrigin: 'lostMaster',
    lines: [
      tell('In the cells beneath the Court there are people who ascended a long time ago and were never seen again. Teachers, parents, a sect master or two. They knelt, and then they asked a question, and they have been here ever since.'),
      say('An old prisoner', 'I promised my student I would write. Did anyone ever tell them why I did not?'),
      tell('You do not know the student. You promise anyway. There are a great many promises like that down here, waiting to be kept.'),
    ],
  },
  // True Immortal.
  {
    id: 'a4_true', act: 4, mark: 'scene', title: 'True Immortal', when: { kind: 'realm', min: 11 }, after: ['a4_heaven'], before: 12,
    lines: [
      tell('The White Tiger King does not send his soldiers either. He sends a message instead: one challenge, single combat, at noon, on the field before his hall. No tricks, and no friends.'),
      tell('It is the hardest fight of your life, and the cleanest. At the end of it you have broken the third anchor, and he is on one knee, laughing, with blood in his teeth.'),
      say('The White Tiger King', 'Good. Good! Nobody has fought me like that in an age. I will not stop you. But I will not get out of your way either. Come back for the fourth when you are ready, and we will do this again.'),
    ],
  },
  {
    id: 'a4_lin_sent', act: 4, mark: 'talk', title: 'Lin Tian', when: { kind: 'stage', realm: 11, stage: 1 }, after: ['a4_true'], before: 12, if: REFUSED,
    lines: [
      tell('They send Lin Tian to stop you. Of course they do: someone who came up from the same mortal world, who knew you when you were nobody. He stands in your way on a bridge of light, with the mark glowing on his brow and his sword drawn.'),
      say('Lin Tian', 'I knelt. I got what I wanted. Everyone up here looks at me the way I always wanted to be looked at. So why, every time I hear your name, do I feel like the one on the turnip fields?'),
    ],
  },
  {
    id: 'a4_lin_found', act: 4, mark: 'talk', title: 'Lin Tian', when: { kind: 'stage', realm: 11, stage: 1 }, after: ['a4_true'], before: 12, if: KNELT,
    lines: [
      tell('Lin Tian finds the chisel. It is the kind of bad luck you knew was coming: the bed beside yours, a loose board, a careless night. He is waiting for you in the archive with it in his hand, and his sword in the other.'),
      say('Lin Tian', 'It was you. All of it. You knelt beside me, and you meant none of it. I thought, for once, we were the same. I was so glad.'),
    ],
  },
  {
    id: 'a4_lin_choice', act: 4, mark: 'choice', title: 'The Azure Prodigy', when: { kind: 'stage', realm: 11, stage: 1 }, afterAny: ['a4_lin_sent', 'a4_lin_found'], default: 'spare', before: 12, pivotal: 'fate',
    lines: [tell('It does not take long. He was always talented, and you were always the one who kept going. At the end of it his sword is across the floor and yours is at his throat, and he is looking up at you the way he looked at you on the Martial Stage, a lifetime ago.')],
    choices: [
      {
        id: 'spare',
        label: 'Spare him, and ask him to remember',
        effect: { karma: 8 },
        result: ['"Remember what you gave up," you tell him. "The Gate asked you for something, and you paid it without looking. Look now."', 'He does not answer. But when you go, he does not raise the alarm, and the mark on his brow, you would swear, is a little dimmer than it was.'],
        earned: [
          {
            route: 'nineTurnCore',
            label: 'Lay a hand on his core, and show him what it is to recast one',
            result: ['You let him feel it: a core melted down and set again, nine times, each time with less in it that was not yours. "The Gate filled you with someone else," you tell him. "You can pour it out. It hurts. Do it anyway."', 'He is shaking when you take your hand away. The mark on his brow flickers, as a flame does when a door opens somewhere.'],
          },
          {
            route: 'dreamingLantern',
            label: 'Lift the lantern, and let him see the room the Gate emptied',
            result: ['For a breath your sea and his are one, and the lantern shows him a room in himself with nothing in it but a boy holding a wooden sword.', '"That was mine," he says. "I had forgotten it was mine." When you go he is still looking at the place where the light was.'],
          },
        ],
      },
      {
        id: 'strike',
        label: 'Strike him down',
        effect: { karma: -8 },
        result: ['He does not close his eyes. "First of our generation," he says, very quietly, and then nothing at all.', 'The mark on his brow goes out like a lamp. It is the only one up here you ever saw go out.'],
        earned: [
          {
            route: 'unbrokenFrame',
            label: 'Let him take one free blow at you, stand through it, then end it',
            result: ['You lower your sword and let him strike. It is the best blow of his life, and you stand through it, as you stood through the others the world gave you.', '"So that is how far you came," he says, and does not lift his sword again. You end it cleanly. The mark on his brow goes out like a lamp.'],
          },
        ],
      },
    ],
  },
  // Golden Immortal.
  {
    id: 'a4_golden', act: 4, mark: 'scene', title: 'Golden Immortal', when: { kind: 'realm', min: 12 }, after: ['a4_lin_choice'], before: 13,
    lines: [
      tell('You go back for the fourth anchor, as the White Tiger King asked. He is waiting on the same field at noon, and he fights even better than the first time, and it is still not enough.'),
      say('The White Tiger King', 'Ha. Worth it.'),
      tell('He falls laughing, and the fourth anchor falls with him. West is open.'),
    ],
  },
  {
    id: 'a4_decree', act: 4, mark: 'writing', title: 'The decree', when: { kind: 'stage', realm: 12, stage: 1 }, after: ['a4_golden'], before: 13,
    lines: [
      tell('In the White Tiger King’s hall, in a casket nobody has opened in ten thousand years, there is a decree on yellowed silk in a hand you have never seen and somehow know.'),
      tell('"On this day I close the road behind me. Let every bottleneck be a lock, every tribulation a key I hold, every heart a door I may look through. So that no one will ever do to me what I did to those before me."'),
      tell('It is signed with nine rings, each through the next. The first seal. His.'),
    ],
  },
  {
    id: 'a4_wuhen', act: 4, mark: 'talk', title: 'Xue Wuhen', when: { kind: 'stage', realm: 12, stage: 2 }, afterAny: WUHEN_ALLY, after: ['a4_golden'], before: 13,
    lines: [
      tell('Xue Wuhen has come up. You do not ask how; with Xue Wuhen you never do. He finds you on a bridge of light as if he had always been there.'),
      { text: 'He looks at the mark on your brow, and then at the chisel in your belt, and nods once, as if something he walked away from at the Gate has finally been explained.', when: { if: [{ beat: 'a3_gate_choice', choice: ['kneel'] }] } },
      say('Xue Wuhen', 'The Unbowed are rising all over the Court. Servants walking off their posts. An archive burned. Somebody painted a broken ring on the Azure Dragon King’s door last night, and it was not me, though I wish it had been.'),
      say('Xue Wuhen', 'They are not afraid of the Kings any more. They are afraid of you. I find I like that.'),
    ],
  },
  // Immortal Lord.
  {
    id: 'a4_lord', act: 4, mark: 'scene', title: 'Immortal Lord', when: { kind: 'realm', min: 13 }, after: ['a4_golden'], before: 14,
    lines: [
      tell('The Vermilion Bird King does not wait for you to come to her. She comes to you, and she comes burning: the whole southern sky goes up in red and gold flame, so that the mortal world below sees a second sunset at noon.'),
      tell('You break the fifth anchor in the middle of that fire, with your robes alight and your hair singed off on one side. She screams, and the sky burns brighter, and does not go out.'),
    ],
  },
  {
    id: 'a4_partner', act: 4, mark: 'talk', title: 'A quiet hour', when: { kind: 'partner' }, after: ['a4_lord'], before: 14,
    lines: [
      tell('In the middle of all of it, {partner} finds an hour when nobody is trying to kill you, and makes you sit down, and puts tea in your hands, and sits beside you without saying anything for a long while.'),
      say('{partner}', 'Whatever happens at the end. I wanted you to know I would have walked this road with you even if it led nowhere. It happens that it leads somewhere. That is a bonus.'),
    ],
  },
  // Immortal King.
  {
    id: 'a4_king', act: 4, mark: 'scene', title: 'Immortal King', when: { kind: 'realm', min: 14 }, after: ['a4_lord'], before: 15,
    lines: [
      tell('The sixth anchor is in the heart of the Vermilion Bird King’s flame, and to reach it you have to walk into the fire. So you walk into the fire.'),
      tell('When you come out the other side, the anchor is broken and the burning sky goes out all at once, like a candle pinched between two fingers. The Vermilion Bird King is gone with it. South is open.'),
    ],
  },
  {
    id: 'a4_dream', act: 4, mark: 'chronicle', title: 'The same dream', when: { kind: 'stage', realm: 14, stage: 1 }, after: ['a4_king'], before: 15,
    lines: [tell('Mortals everywhere report the same dream: a net of light over the sky, tearing, and on the other side of it, more sky.')],
  },
  {
    id: 'a4_dragon', act: 4, mark: 'choice', title: 'The Azure Dragon King’s offer', when: { kind: 'stage', realm: 14, stage: 2 }, after: ['a4_king'], default: 'refuse', before: 15, pivotal: 'ending',
    lines: [
      tell('The Azure Dragon King receives you in his own hall, alone, coiled around a throne of blue jade, and pours the wine himself.'),
      say('The Azure Dragon King', 'Six anchors. Three Kings. I have watched you, and I have decided not to be the fourth. There is a throne beside his. It has been empty for ten thousand years because nobody was worth putting in it. Take it.'),
      say('The Azure Dragon King', 'Sit beside the Sovereign, and the seal stays, and you hold half of it. Or refuse, and I will have to try to stop you, and I am the strongest of the four.'),
    ],
    choices: [
      {
        id: 'refuse',
        label: 'Refuse the throne',
        result: ['You put the wine down untouched.', 'He sighs, and uncoils, and fills the hall. "I hoped you would," he says. "I would have thought less of you otherwise. But I will still do my best to kill you."'],
      },
      {
        id: 'accept',
        label: 'Take the seat beside him',
        result: ['You drink. It tastes of very old things.', 'The Azure Dragon King bows his long head. "Then go up and meet him," he says. "Sit beside him, and see if you understand him better than I did. I will be watching which way you turn."'],
      },
    ],
  },
  // Immortal Emperor.
  {
    id: 'a4_emperor', act: 4, mark: 'scene', title: 'Immortal Emperor', when: { kind: 'realm', min: 15 }, after: ['a4_dragon'], before: 16, if: [{ beat: 'a4_dragon', choice: ['refuse'] }],
    lines: [
      tell('The Azure Dragon King is the strongest of the four, as he said. The fight goes on for three days, across the eastern sky, and the mortal world below has storms for a month afterwards.'),
      tell('On the third day you break the seventh anchor, which was coiled in his heart, and he falls into the sea of cloud with a long, low sound, like a great bell slowly going quiet.'),
      tell('His steward, an old carp-scaled man who poured the King’s wine for nine thousand years, watches from the hall door. He does not try to stop you. He only says, “Somebody should remember how he fell,” and goes down into the cloud after him.'),
    ],
  },
  {
    id: 'a4_emperor_seat', act: 4, mark: 'scene', title: 'Immortal Emperor', when: { kind: 'realm', min: 15 }, after: ['a4_dragon'], before: 16, if: [{ beat: 'a4_dragon', choice: ['accept'] }],
    lines: [
      tell('The Azure Dragon King keeps his word. He takes the seventh anchor out of his own heart, a knot of blue light, and puts it in your hands, and goes back to his throne of jade to wait.'),
      tell('It does not break. It is yours now. You can feel the seal through it, all of it, every lock in the world, and the terrible thing is how easy it would be to hold on.'),
    ],
  },
  {
    // Answered with something this cultivator actually did (the story rework): each answer is offered
    // only to one who did it, and the Sovereign has heard which one you gave.
    id: 'a4_mirror', act: 4, mark: 'choice', title: 'The last heart demon', when: { kind: 'stage', realm: 15, stage: 2 }, afterAny: ['a4_emperor', 'a4_emperor_seat'], before: 16, default: 'company', hold: true,
    lines: [
      tell('The last heart demon comes to you wearing your own face, older, with nine rings glowing on its brow and a crown of white jade.'),
      say('The heart demon', 'You think you are different from him. He thought he was different from the ones before him. He climbed to the top, and he looked back down the road, and he was afraid. You will be afraid too. You will close the road behind you. Everyone does.'),
      { text: 'In your hands the seventh anchor, the one the Dragon King gave you, pulses with every word, as if it agrees.', when: { if: [{ beat: 'a4_dragon', choice: ['accept'] }] } },
      tell('It waits for your answer. It knows everything you have done. So do you.'),
    ],
    choices: [
      {
        id: 'mercy',
        label: 'Tell it about the one you could have killed, and did not',
        needs: { ifAny: [{ beat: 'a2_wuhen_fate', choice: ['spare'] }, { beat: 'a4_lin_choice', choice: ['spare'] }, { beat: 'burnedVillage_4', choice: ['spare'] }, { beat: 'a2_warn_war', choice: ['free'] }] },
        ways: [
          { when: { if: [{ beat: 'a4_lin_choice', choice: ['spare'] }] }, label: 'Tell it you left Lin Tian alive, and asked him to remember' },
          { when: { if: [{ beat: 'a2_wuhen_fate', choice: ['spare'] }] }, label: 'Tell it you lowered your blade in the orchard' },
          { when: { if: [{ beat: 'a2_warn_war', choice: ['free'] }] }, label: 'Tell it you climbed the Red Tower for a son you had sold' },
          { when: { if: [{ beat: 'burnedVillage_4', choice: ['spare'] }] }, label: 'Tell it you left the farmer in his millet' },
        ],
        result: ['“He killed everyone who could have stopped him,” you say. “I did not. I had them under my blade, and I let them up.”', 'The demon opens its mouth, finds it has nothing to say to that, and is gone.'],
      },
      {
        id: 'refusal',
        label: 'Tell it you would not kneel at the Gate',
        needs: { if: [{ beat: 'a3_gate_choice', choice: ['refuse'] }] },
        result: ['“He made everyone kneel,” you say. “I would not, and the Gate opened anyway. A road that opens for someone who refuses is not his any more.”', 'The crown on the demon’s brow cracks down the middle. Then it is gone.'],
      },
      {
        id: 'inside',
        label: 'Tell it you knelt, wore his mark, and broke his anchors anyway',
        needs: { if: [{ beat: 'a3_gate_choice', choice: ['kneel'] }] },
        result: ['“I knelt,” you say. “I wore his mark on my brow and broke his anchors from inside his own archive. If even his servants can do that, nothing he closes stays closed.”', 'The demon touches the mark on its own brow, as if it had only just noticed it. Then it is gone.'],
      },
      {
        id: 'company',
        label: 'Tell it who is waiting for you at the gates',
        result: ['“He climbed alone,” you say. “I did not. There are people at the gates who held stairs and doors for me all the way up. Whatever I become, they will tell me.”', 'The demon looks past you, toward the gates, for a long moment. Then it is gone, and you are sitting alone in the dark with your heart going like a drum.'],
      },
    ],
  },
  // Immortal Venerate.
  {
    id: 'a4_venerate', act: 4, mark: 'scene', title: 'Immortal Venerate', when: { kind: 'realm', min: 16 }, afterAny: ['a4_emperor', 'a4_emperor_seat'], before: 17,
    lines: [
      tell('The eighth anchor stands at the gate of the Court itself, the last of the Kings’ charges, and it breaks almost gently, as if it had been waiting a long time for somebody to ask.'),
      tell('The four quarters of heaven are open. The wind comes through from every side at once. Only the throne remains, and the one who sits on it.'),
    ],
  },
  {
    id: 'a4_gates', act: 4, mark: 'scene', title: 'At the gates', when: { kind: 'stage', realm: 16, stage: 2 }, after: ['a4_venerate'], before: 17,
    lines: [
      tell('They come. Wen Lixue and the Unbowed, servants who have scraped the marks off their brows. Su Meiyue with the journal. Cheng Yuanzhi with his diagrams. Gu Yan, who climbed the whole way on hard work alone, and Jiang Wanyin, who climbed it out of spite.'),
      { text: 'On the gate’s roof, coiled like a sleeping cat, is the Azure Dragon King. “I said I would watch which way you turn,” he says. “You still have my anchor. When you are done in there, I will want to know what you mean to do with it.”', when: { if: [{ beat: 'a4_dragon', choice: ['accept'] }] } },
      { text: 'At the back of the crowd stands the Dragon King’s old steward, carp scales at his throat. “I came to see whether he fell for something,” he says. He does not say anything else.', when: { if: [{ beat: 'a4_dragon', choice: ['refuse'] }] } },
      say('Gu Yan', 'We cannot go in with you. But we can stand here, so that whatever he says to you in there, you know there is a door behind you with everybody you love on the other side of it.'),
    ],
  },
  // The finale.
  {
    id: 'a4_sovereign', act: 4, mark: 'talk', title: 'The Heavenly Sovereign', when: { kind: 'stage', realm: 16, stage: 3 }, after: ['a4_gates'], before: 17, hold: true,
    lines: [
      tell('He is not what you expected. A man of middle years in plain white, sitting on a throne that is far too big for him, with tired eyes. When he speaks, it is the voice from the lightning, very quiet now.'),
      say('The Heavenly Sovereign', 'Ten thousand years. In ten thousand years nobody has been eaten by anybody stronger than they could bear. That is what the seal kept. Break it, and anyone may become a god. The cruel as well as the kind. You know that.'),
      say('The Heavenly Sovereign', 'I was the first to the top. I looked back and saw the road full of people, and some of them were monsters. I closed it to keep them out. I was not wrong. I was only afraid.'),
      { who: 'The Heavenly Sovereign', text: 'You told your demon you let them up from under your blade. I heard you. I let nobody up. Perhaps that is the whole difference.', when: { if: [{ beat: 'a4_mirror', choice: ['mercy'] }] } },
      { who: 'The Heavenly Sovereign', text: 'You told your demon a road that opens for someone who refuses is not mine any more. You may be right. I have not been refused in ten thousand years.', when: { if: [{ beat: 'a4_mirror', choice: ['refusal'] }] } },
      { who: 'The Heavenly Sovereign', text: 'You wear my mark and you told your demon it means nothing. It meant something to everyone else who wore it.', when: { if: [{ beat: 'a4_mirror', choice: ['inside'] }] } },
      { who: 'The Heavenly Sovereign', text: 'You told your demon who waits for you at the gates. I had people at my gates once. I sent them away first.', when: { if: [{ beat: 'a4_mirror', choice: ['company'] }] } },
    ],
  },
  {
    id: 'a4_ninth', act: 4, mark: 'scene', title: 'The ninth anchor', when: { kind: 'stage', realm: 16, stage: 3 }, after: ['a4_sovereign'], before: 17,
    lines: [
      tell('The battle is not long, and it is not like any fight you have had. He is the seal; every lock in the world is his, and he throws them at you one by one: every bottleneck you ever broke, every bolt of lightning, every heart demon, all at once.'),
      tell('And you have broken all of them before. That is the thing he did not understand, sitting up here for ten thousand years. Everyone who climbs has.'),
      { text: 'Near the end he reaches for the seventh anchor in your hands, the one the Dragon King gave you, and for one long breath it pulls toward him like a dog to its old master. Then it remembers whose hands it is in.', when: { if: [{ beat: 'a4_dragon', choice: ['accept'] }] } },
      { text: 'Near the end he reaches for the seventh anchor, and there is nothing to reach: you broke it in the Dragon King’s heart, and it does not answer anyone now.', when: { if: [{ beat: 'a4_dragon', choice: ['refuse'] }] } },
      tell('He falls, and the seal falls with him, all at once, like a net cut loose and drifting down over the whole of the world.'),
    ],
  },
  {
    id: 'a4_ending', act: 4, mark: 'choice', title: 'Dao Ancestor', when: { kind: 'realm', min: 17 }, after: ['a4_ninth'], default: 'open', pivotal: 'ending',
    lines: [
      tell('Dao Ancestor: the top of the sealed world’s ladder, the eighteenth rung, that nobody in ten thousand years has reached. You understand the nine rings at last. They were never a sect’s mark. They were the seal itself, nine anchors pressed into every order, every brand, every tithe, and the ninth was the man on the throne.'),
      tell('With the seal gone you can see what it hid. The ladder does not end at eighteen rungs. Above the sealed world there is more sky, and more Dao, realms the old men in the teahouses never had names for. The top was only ever the top of his order.'),
      tell('The throne is empty. The road behind you is open, all the way down to a child in the foothills who has just felt qi for the first time. You could leave it that way. Or you could sit down, and hold what is left of the seal, and be kinder about it than he was.'),
    ],
    choices: [
      {
        id: 'open',
        label: 'Leave the throne empty, and heaven open',
        effect: { seal: 'open', daoHeart: 10 },
        result: ['You walk past the throne without sitting in it, and out of the far door, and leave it standing open behind you.'],
      },
      {
        id: 'throne',
        label: 'Sit on the throne, and hold the seal more kindly',
        effect: { seal: 'throne' },
        result: ['You sit. The throne is far too big, as it was for him. Through it you can feel every lock in the world, loosened now, waiting for your hand.', 'You will be kinder than he was. You are almost sure of it.'],
      },
    ],
  },
  {
    id: 'a4_end_open', act: 4, mark: 'scene', title: 'The open road', when: { kind: 'realm', min: 17 }, after: ['a4_ending'], if: [{ beat: 'a4_ending', choice: ['open'] }],
    lines: [
      tell('Nobody stops you on the way down. Behind you, Wen Lixue’s Unbowed are already taking the palace doors off their hinges.'),
      tell('The road is open, all the way to the top, for everyone who comes after. Some of them will be cruel. More of them will be kind. All of them will be able to try.'),
      { text: 'On your way down you stop at the edge of the sea of cloud and hold out the seventh anchor. The Azure Dragon King rises to take it, looks at you for a long moment, and crushes it in his teeth. “Which way you turned,” he says. “Good.”', when: { if: [{ beat: 'a4_dragon', choice: ['accept'] }] } },
      tell('In the mortal world, the bottlenecks still hold, because they are part of how anyone grows. But they are only walls now. Nobody is listening on the other side of them, and nobody is taking a tithe at the gate of the Azure Cloud Sword Sect.'),
      tell('Su Meiyue copies the old Sovereign’s journal for every sect library that wants one. Cheng Yuanzhi spends a year taking the Jade Gate apart to see how it worked, and then puts it back together without the lock. Gu Yan goes home to the foothills to teach. Jiang Wanyin goes on climbing, out of spite, into the sky above the old top that none of you had a name for.'),
    ],
  },
  {
    id: 'a4_end_throne', act: 4, mark: 'scene', title: 'The new sovereign', when: { kind: 'realm', min: 17 }, after: ['a4_ending'], if: [{ beat: 'a4_ending', choice: ['throne'] }],
    lines: [
      tell('The seal is yours now. You loosen it, a little, everywhere: the bottlenecks stay, but they are fair, and the lightning no longer tells anyone to kneel.'),
      { text: 'The Azure Dragon King comes up once, to see which way you turned. He looks at you on the throne, with his anchor still warm in your hand, for a long time. Then he goes back down to his sea without a word, and you do not know whether he is disappointed.', when: { if: [{ beat: 'a4_dragon', choice: ['accept'] }] } },
      tell('Wen Lixue’s Unbowed keep your doors, and they keep them open. Su Meiyue keeps the old Sovereign’s journal on a stand beside the throne, so that you have to walk past it every morning. Cheng Yuanzhi keeps the seal’s workings in order and complains about every change you make.'),
      tell('Gu Yan goes home to the foothills to teach, and writes once a season to say what the walls feel like from the bottom. Jiang Wanyin will not set foot in your hall. She sends word that she will come and take the throne off you the day you start to like it.'),
      tell('Below, they will call you the Sovereign. Some of them will hate you for it. You sit on the too-large throne in your plain robes and listen to the road, and hope, every day, that you are still the one who climbed it.'),
    ],
  },
  // The epilogue: a scene for each road taken.
  {
    id: 'ep_burnedVillage', act: 4, mark: 'scene', title: 'The well', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'], origin: 'burnedVillage',
    lines: [tell('In the foothills, where a village was ash, there is a village again. Its well has a new stone rim, carved with your name, and a child who glows faintly is drawing water from it, and nobody is afraid.')],
  },
  {
    id: 'ep_debt', act: 4, mark: 'scene', title: 'The ledger', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'], origin: 'debt',
    lines: [tell('Your family keeps a small shop now, in a town with no debts in it that anybody remembers. On the wall, framed, is the first page of Steward Lu’s ledger, with your name on it under "useless".')],
  },
  {
    id: 'ep_lostMaster', act: 4, mark: 'scene', title: 'The last letter', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'], origin: 'lostMaster',
    lines: [tell('Master Song writes to you every week now, from a cave abode in the foothills, in letters that arrive. Most of them are about the weather and their students. One of them is only five words long: "I knew you would come."')],
  },
  {
    id: 'ep_prophecy', act: 4, mark: 'scene', title: 'The crossroads', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'], origin: 'prophecy',
    lines: [tell('At the foothill crossroads, Old Man Ji’s apprentice tells fortunes now, mostly wrong, and everyone loves her for it. When people ask about the one who broke the sky, she only says: "He was right, for once."')],
  },
  {
    id: 'ep_dyingSibling', act: 4, mark: 'scene', title: 'Lan', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'], origin: 'dyingSibling',
    lines: [tell('Lan cultivates now, slowly and stubbornly, with the small root the Court once tried to cull. Every time you visit, Lan says the same thing, and every time it is true: "Look at you. Look at us."')],
  },
  {
    id: 'ep_stolenRoot', act: 4, mark: 'scene', title: 'The jars', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'], origin: 'stolenRoot',
    lines: [tell('The stolen roots from Pale Hand Shen’s jars went home, one by one, to the villages written on their labels. Most of the children they were taken from are grown now. Some of them have started to climb.')],
  },
  {
    id: 'ep_wuhen', act: 4, mark: 'scene', title: 'Xue Wuhen', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'], after: ['a4_wuhen'],
    lines: [tell('Xue Wuhen rebuilt the Blood Moon Palace, without the room with no handle, and opened its doors to anyone with a root. He still collects grudges. He has not acted on one in years.')],
  },
  {
    id: 'ep_wuhen_gone', act: 4, mark: 'scene', title: 'The orchard', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'],
    if: [{ beat: 'a2_wuhen_fate', choice: ['strike'] }],
    lines: [tell('The burned orchard in the valley grew back. Nobody planted it. There is one tree in the middle of it that never fruits, and you sometimes go and sit under it, and do not say why.')],
  },
  {
    id: 'ep_wuhen_apart', act: 4, mark: 'scene', title: 'The Red Tower', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'],
    if: [{ beat: 'a2_warn_war', choice: ['stay'] }],
    lines: [tell('Fishermen on the river below the old Palace swear a man in a red coat lives in the reeds, and pays for his fish in the Palace’s old coin. You go looking, once. You find a fire still warm and, pressed into the mud beside it, a crescent moon with no rings around it.')],
  },
  {
    id: 'ep_tang', act: 4, mark: 'scene', title: 'The scribe', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'],
    if: [{ beat: 'a2_convoy', choice: ['wounded'] }],
    lines: [tell('Tang Wei keeps the Palace archive now, open to anyone, with his stick hooked over the counter. When a family comes asking about a village that burned, he does not look anything up. He tells them from memory, and then he tells them who signed it.')],
  },
  {
    id: 'ep_lin', act: 4, mark: 'scene', title: 'Lin Tian', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'], if: [{ beat: 'a4_lin_choice', choice: ['spare'] }],
    lines: [tell('Lin Tian scraped the mark off his own brow the day the seal fell, and came back down to the Martial Stage, and teaches there now. He is a hard teacher. He has never once called anybody a turnip.')],
  },
  {
    id: 'ep_lin_gone', act: 4, mark: 'scene', title: 'First of our generation', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'], if: [{ beat: 'a4_lin_choice', choice: ['strike'] }],
    lines: [tell('On the ranking stele at the Martial Stage, someone has carved a new line at the very top, above every other name: "Lin Tian, the Azure Prodigy. First of our generation." You did not carve it. You do not have it taken down.')],
  },
  {
    id: 'ep_linglong', act: 4, mark: 'scene', title: 'Xiao Linglong', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'], if: [{ beat: 'a3_linglong_choice', choice: ['trust'] }],
    lines: [tell('Xiao Linglong still sells secrets to everyone. But there is one name in her little book she will not sell, at any price, and when people ask why, she only fans herself and says: "Once."')],
  },
  {
    id: 'ep_linglong_sold', act: 4, mark: 'scene', title: 'Xiao Linglong', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'], if: [{ beat: 'a3_linglong_choice', choice: ['deceive'] }],
    lines: [tell('Xiao Linglong sends you a letter once a year, on the day you went through the Gate. It always says the same thing: "I knew. I sold it anyway. Fair is fair." You have never decided whether you believe her.')],
  },
  {
    id: 'ep_fox', act: 4, mark: 'scene', title: 'The Pill Fox', when: { kind: 'realm', min: 17 }, afterAny: ['a4_end_open', 'a4_end_throne'], after: ['a4_letter'],
    lines: [tell('Mo Qingyu’s pill shop is in the best street of the best town now, and her prices are outrageous, and on the counter, framed, is a letter in green wax that was delivered above the clouds and sent back down, marked: "Paid in full."')],
  },
  // A life born after the story's end: a new opening, and the world remembering what you did.
  {
    id: 'w_open', act: 0, mark: 'scene', title: 'The open road', when: { kind: 'start' }, world: 'open',
    lines: [
      tell('There are eighteen rungs on the ladder of cultivation, and every child who shows a spirit root is told the same thing: climb, and you will live longer than mountains.'),
      tell('And now they are told the other thing too, because it is true again: somebody reached the top, once, and left the door open behind them. The old men in the teahouses argue about who. The older ones only smile.'),
    ],
  },
  {
    id: 'w_throne', act: 0, mark: 'scene', title: 'The sovereign’s world', when: { kind: 'start' }, world: 'throne',
    lines: [
      tell('There are eighteen rungs on the ladder of cultivation, and every child who shows a spirit root is told the same thing: climb, and you will live longer than mountains.'),
      tell('They are told, too, that a sovereign sits on the throne above the clouds, a new one, who climbed from the bottom and loosened every lock on the way. Some say the sovereign is kind. Some say only that it is early yet.'),
    ],
  },
  {
    id: 'w_open_foundation', act: 0, mark: 'chronicle', title: 'An easy night', when: { kind: 'realm', min: 2 }, after: ['w_open'], world: 'open',
    lines: [tell('A girl from the foothills broke through to Foundation Establishment in a single night, and nobody thought it strange any more.')],
  },
  {
    id: 'w_open_lightning', act: 0, mark: 'chronicle', title: 'Quiet lightning', when: { kind: 'realm', min: 4 }, after: ['w_open'], world: 'open',
    lines: [tell('Your tribulation came and went, and in all that lightning there was not a single voice. Only thunder, as there should be.')],
  },
  {
    id: 'w_open_court', act: 0, mark: 'chronicle', title: 'No throne', when: { kind: 'realm', min: 9 }, after: ['w_open'], world: 'open',
    lines: [tell('Above the clouds there is no throne any more. There is a long hall, open at both ends, where anyone may sit, and somebody has carved a broken ring over the door.')],
  },
  {
    // The open road's price, met in person (the story rework): somebody cruel is climbing too.
    id: 'w_open_rival', act: 0, mark: 'talk', title: 'Someone else climbing', when: { kind: 'realm', min: 6 }, after: ['w_open_lightning'], world: 'open',
    lines: [
      tell('On a mountain pass a cultivator in a black hood is collecting tolls from a line of frightened travellers, one spirit stone a head, or one finger.'),
      say('The toll-taker', 'Nobody is listening above the clouds any more. Nobody stops anyone. Isn’t that what the open road was for?'),
      tell('Behind him, carved into the rock of the pass long ago, is a broken ring. Somebody has scratched a new mark across it.'),
    ],
  },
  {
    id: 'w_throne_walls', act: 0, mark: 'chronicle', title: 'A fair wall', when: { kind: 'realm', min: 2 }, after: ['w_throne'], world: 'throne',
    lines: [tell('The bottlenecks feel different in this life: firm, but fair, like a door that knows your name.')],
  },
  {
    id: 'w_throne_lightning', act: 0, mark: 'chronicle', title: 'A voice in the lightning', when: { kind: 'realm', min: 4 }, after: ['w_throne'], world: 'throne',
    lines: [tell('In the middle of your tribulation, a voice you almost know speaks out of the lightning. It does not say kneel. It says: "Climb."')],
  },
  {
    id: 'w_throne_court', act: 0, mark: 'chronicle', title: 'The empty throne', when: { kind: 'realm', min: 9 }, after: ['w_throne'], world: 'throne',
    lines: [tell('Above the clouds, the sovereign’s throne stands empty more often than not. The sovereign, they say, prefers to walk the road.')],
  },
  {
    // The sovereign's world, met in person: the throne's warden at a wall, fair and watching.
    id: 'w_throne_warden', act: 0, mark: 'talk', title: 'The sovereign’s warden', when: { kind: 'realm', min: 6 }, after: ['w_throne_lightning'], world: 'throne',
    lines: [
      tell('At the foot of your next wall stands a warden in plain robes, with no mark on his brow, holding a little cauldron.'),
      say('The warden', 'The sovereign asks nothing of anyone who climbs. But I am asked to see the hands of everyone who reaches this wall, and to write down what I see. The sovereign reads every page.'),
      tell('He sets the cauldron down in front of you and waits, the way a fair wall waits.'),
    ],
  },
];

export const STORY_BEATS: StoryBeat[] = [...PROLOGUE, ...ORIGIN_BEATS, ...ACT_ONE, ...ACT_TWO, ...ACT_THREE, ...ACT_FOUR];
export const STORY_BEAT_BY_ID: Record<string, StoryBeat> = Object.fromEntries(STORY_BEATS.map((b) => [b.id, b]));

/**
 * The order beats are shown in when several are due at once: the prologue, then your origin's
 * opening, then the act's chapter for a new realm before the origin's beat for it.
 */
export const STORY_ORDER: string[] = [
  ...PROLOGUE.map((b) => b.id),
  ...ORIGIN_BEATS.filter((b) => b.id.endsWith('_1')).map((b) => b.id),
  ...ACT_ONE.map((b) => b.id),
  ...ORIGIN_BEATS.filter((b) => !b.id.endsWith('_1')).map((b) => b.id),
  ...ACT_TWO.map((b) => b.id),
  ...ACT_THREE.map((b) => b.id),
  ...ACT_FOUR.map((b) => b.id),
];

/**
 * What a life born after the story's end carries: a small easing, never a shortcut. Leaving heaven
 * open loosens every bottleneck a little; taking the throne makes the seal answer to you.
 */
export function worldSource(world: 'open' | 'throne' | null): { source: string; modifiers: { key: 'breakthroughChance' | 'cultivationPct'; value: number }[] } | null {
  if (world === 'open') return { source: 'Heaven left open', modifiers: [{ key: 'breakthroughChance', value: 3 }] };
  if (world === 'throne') return { source: 'Your own seal', modifiers: [{ key: 'cultivationPct', value: 5 }] };
  return null;
}

export const MARK_NAMES: Record<StoryMark, string> = {
  scene: 'Chapter',
  talk: 'A conversation',
  writing: 'Something written',
  place: 'A place',
  choice: 'A choice',
  chronicle: 'The Chronicle',
  trial: 'A trial',
};
