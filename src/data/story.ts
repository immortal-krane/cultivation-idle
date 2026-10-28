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
  | { kind: 'heartDemon' };

/** What a choice does, beyond being remembered. Small: the story should not be a stat source. */
export interface StoryEffect {
  karma?: number;
  luck?: number;
  daoHeart?: number;
  stones?: number;
  /** Added to every element of the spirit root. */
  rootPurity?: number;
  /** Pills given up, up to this many, the cheapest healing pills first. */
  healingPills?: number;
}

export interface StoryChoice {
  id: string;
  label: string;
  /** What happens, shown after choosing. */
  result: string[];
  effect?: StoryEffect;
}

export interface StoryLine {
  /** Who speaks. Absent for narration. */
  who?: string;
  text: string;
}

export interface StoryBeat {
  id: string;
  act: 0 | 1 | 2 | 3;
  /** Only for cultivators of this origin. */
  origin?: OriginId;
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
    id: 'debt_3', act: 1, origin: 'debt', mark: 'talk', title: 'Steward Lu', when: { kind: 'auctionWon' }, after: ['debt_2'],
    lines: [
      tell('Someone bid against you all the way, and lost. He finds you afterwards in the hall: a soft man in silk, with a ledger under his arm.'),
      say('Steward Lu', 'Congratulations, {name}. Yes, I know your name. I wrote it down myself, years ago, in this very book. Under "useless".'),
      say('Steward Lu', 'I see I was wrong. I am so rarely wrong. Your family is well, by the way. Working hard. Do give my regards to your root.'),
    ],
  },
  {
    id: 'debt_4', act: 1, origin: 'debt', mark: 'choice', title: 'A price in the ledger', when: { kind: 'realm', min: 2 }, after: ['debt_3'], default: 'wait',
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
    id: 'lostMaster_3', act: 1, origin: 'lostMaster', mark: 'talk', title: 'Elder Fang', when: { kind: 'sect' }, after: ['lostMaster_2'],
    lines: [
      tell('On your first day in {sect}, an elder you have never met asks to see your breathing.'),
      say('Elder Fang', 'Interesting. Very interesting. That third breath, the one that turns back on itself: who taught you that?'),
      say('Elder Fang', 'An old master, you say. Did they ever write to you? No? How sad. Come and see me again. Often.'),
      tell('Elder Fang smiles the whole time. You do not go back unless you have to.'),
    ],
  },
  {
    // Once only a place; now a choice, so the Lost Master's thread branches like the others.
    id: 'lostMaster_4', act: 1, origin: 'lostMaster', mark: 'choice', title: 'Song’s cave', when: { kind: 'realm', min: 2 }, after: ['lostMaster_3'], default: 'keep',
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
    id: 'dyingSibling_3', act: 1, origin: 'dyingSibling', mark: 'writing', title: 'The recipe', when: { kind: 'skill', skill: 'alchemy' }, after: ['dyingSibling_2'],
    lines: [
      tell('Your first real alchemy text has a chapter on wasting illnesses, and in it, word for word, is Doctor Kuang’s tonic.'),
      tell('Except the book does not call it a cure. It calls it the slow form of Withering Root Powder, and notes, in the margin, that it is used "to dim a spirit root so that it cannot be found".'),
      tell('You read it four times. Then you throw the tonic in the river.'),
    ],
  },
  {
    id: 'dyingSibling_4', act: 1, origin: 'dyingSibling', mark: 'choice', title: 'Lan or the truth', when: { kind: 'realm', min: 2 }, after: ['dyingSibling_3'], default: 'truth',
    lines: [
      tell('Without the tonic Lan is better, and then worse: the damage is done, and the body is fighting it. Your healing pills would hold the line for a season.'),
      tell('Or you could go after Kuang now, while the trail is fresh, and trust Lan to hold on.'),
    ],
    choices: [
      { id: 'pills', label: 'Spend your healing pills on Lan', effect: { healingPills: 5, karma: 5 }, result: ['You sit by the bed and feed them one at a time. Lan complains about the taste, which is the best thing you have heard in a year.'] },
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
    id: 'a1_body', act: 1, mark: 'scene', title: 'Body Tempering', when: { kind: 'start' }, after: ['p0'],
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
    // Act I's turning: who stands with you in Act II. Your sect, or nobody but the Pill Fox.
    id: 'a1_who_to_tell', act: 1, mark: 'choice', title: 'Who to tell', when: { kind: 'sect' }, after: ['a1_core'], default: 'keep', before: 5,
    lines: [
      tell('You keep the nine rings wrapped in cloth at the bottom of your pack, and you cannot stop thinking about them. Someone above the clouds is removing people like you. Someone in {sect} might know who.'),
      tell('Or someone in {sect} might be one of them. Elders have carried that mark before. Hei Yan knelt in the mud to a man in clean white robes.'),
    ],
    choices: [
      {
        id: 'tell',
        label: 'Take the rings to the elders of {sect}',
        result: [
          'The white-bearded elder who joked about the ceiling above the ceiling unwraps the cloth, and stops joking.',
          '"Put that away," he says, very quietly, "and never show it to anyone outside this room. You are not the first to bring us one of these. You are the first who lived to."',
        ],
      },
      {
        id: 'keep',
        label: 'Keep them to yourself',
        result: [
          'You keep the cloth at the bottom of your pack and your mouth shut. If you cannot know who to trust, you will trust no one, and find out what you need some other way.',
          'Word gets round, somehow, that you are asking careful questions. A week later a note is pushed under your door in a very elegant hand: "Information is expensive. Curiosity is more so. Come and see me. M."',
        ],
      },
    ],
  },
  {
    id: 'a1_sect_wing', act: 1, mark: 'talk', title: 'Under the sect’s wing', when: { kind: 'sect' }, after: ['a1_who_to_tell'], before: 5,
    if: [{ beat: 'a1_who_to_tell', choice: ['tell'] }],
    lines: [
      tell('Afterwards, small things change. A senior sister falls into step beside you on the road to the market and does not explain why. Your door has a ward on it that you did not put there.'),
      say('The elder', 'Cultivate. Grow strong. When you are strong enough to be told the rest, we will tell you. Until then {sect} stands at your back, and that is more than most of the ones who carried those rings ever had.'),
    ],
  },
  {
    id: 'a1_pill_fox', act: 1, mark: 'talk', title: 'The Pill Fox', when: { kind: 'realm', min: 3 }, after: ['a1_who_to_tell'], before: 5,
    if: [{ beat: 'a1_who_to_tell', choice: ['keep'] }],
    lines: [
      tell('The note leads to a pill shop in a back street, and behind the counter, a young woman with a fox’s smile and a fox’s eyes, weighing powders on a tiny brass scale.'),
      say('Mo Qingyu', 'Mo Qingyu. The Pill Fox, people say, which is unkind, because foxes give nothing away and I sell everything. Including, today, a little advice, for free.'),
      say('Mo Qingyu', 'The thing in your pack. Do not show it to your sect, or to anyone in white robes. When you want to know who made it, come back with stones. I will be here. I am always here.'),
    ],
  },
];

// ── Act II: The Severed Sky ───────────────────────────────────────
//
// Nascent Soul to Void Refinement (realms 4 to 6). The road splits at Xue Wuhen's question: help
// him spy on his father (the spy road), or tell your sect (the war road, where you meet him on the
// field and decide his fate). Both meet at the Blood Moon war, told three ways. Act I's choice of
// who to tell decides how the Pill Fox deals with you. Each beat is passed by, unshown, for a
// cultivator already past its realm when it was written (`before`).

const ON_SPY = [{ beat: 'a2_wuhen_choice', choice: ['help'] }];
const ON_WAR = [{ beat: 'a2_wuhen_choice', choice: ['sect'] }];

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
      say('Xue Wuhen', 'My father serves something he will not name. He kneels to it in a room I am not allowed into, and when he comes out he burns villages. I want to know what it is. I think you do too. I have seen what you carry in your pack.'),
    ],
  },
  {
    id: 'a2_wuhen_choice', act: 2, mark: 'choice', title: 'Father and son', when: { kind: 'stage', realm: 4, stage: 2 }, after: ['a2_xue_wuhen'], default: 'sect', before: 5,
    lines: [
      say('Xue Wuhen', 'Help me. I can get you inside the Palace, into the room he kneels in. Nobody else alive could.'),
      tell('Or you could send him back out of the window, and tell {sect} that the Palace Master’s son is offering to betray his father. A war is coming either way. The question is which side of the wall you will be standing on.'),
    ],
    choices: [
      {
        id: 'help',
        label: 'Help him spy on his father',
        result: ['Xue Wuhen smiles for the first time, and it makes him look very young.', '"Three nights from now," he says. "Wear something dark. And whatever you see in that room, do not make a sound."'],
      },
      {
        id: 'sect',
        label: 'Send him away, and tell {sect}',
        result: ['He does not argue. "I thought you might," he says, and is gone from the sill without a sound.', 'The elders hear you out in silence. By morning the sect is preparing for war, and somewhere in the Blood Moon Palace, a son is deciding what he will do when it comes.'],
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
      say('Jiang Wanyin', 'The Palace burned three villages in one night. We can talk about who disliked whom in the year of the flood afterwards. I say we go to them before they come to us.'),
      tell('They agree, in the end, mostly because Jiang Wanyin does not sit down until they do. You are given a place in the vanguard. Across the hall, a white-bearded elder of {sect} catches your eye, and nods once.'),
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
      tell('"Every bottleneck is a knot in the same rope. I have seen the rope from above. It goes all the way down to the mortal world, and all the way up to a throne."'),
      tell('"I tried to cut one knot. They took my rank, and my name, and sent me down. I am writing this so that somebody, someday, cuts better than I did."'),
    ],
  },
  {
    id: 'a2_spy_letters', act: 2, mark: 'talk', title: 'Word from inside', when: { kind: 'stage', realm: 5, stage: 1 }, after: ['a2_severing'], before: 6, if: ON_SPY,
    lines: [
      tell('A paper crane lands on your windowsill and unfolds itself into a letter in Xue Wuhen’s small, sharp hand.'),
      say('Xue Wuhen', 'He has been told to find you, so he is going to war to do it. He will be in the war camp below the Palace on the night of the attack, and the white light will be there with him. Come for him then. I will be at his side, and I will be on yours.'),
    ],
  },
  {
    id: 'a2_war_front', act: 2, mark: 'scene', title: 'The front', when: { kind: 'stage', realm: 5, stage: 1 }, after: ['a2_severing'], before: 6, if: ON_WAR,
    lines: [
      tell('The war comes down out of the hills like weather. For a month the sects and the Palace grind at each other across a valley of burned orchards, and you learn things about yourself that no sect ever teaches.'),
      tell('On the worst day, the Palace’s vanguard breaks through on your flank, and at the head of it, his blood-red blades drawn, is Xue Wuhen. He sees you, and does not hesitate, and neither do you.'),
      tell('It is close. Closer than you would like to remember. But at the end of it he is on his back in the ash of an orchard with your blade at his throat, looking up at you without fear.'),
      say('Xue Wuhen', 'Well? You chose your side. Finish it.'),
    ],
  },
  {
    id: 'a2_wuhen_fate', act: 2, mark: 'choice', title: 'In the orchard', when: { kind: 'stage', realm: 5, stage: 1 }, after: ['a2_war_front'], default: 'spare', before: 6, if: ON_WAR,
    lines: [tell('Around you the battle has moved on. Nobody is watching. Whatever you do now, only the two of you will ever know.')],
    choices: [
      {
        id: 'spare',
        label: 'Spare him',
        effect: { karma: 8 },
        result: ['You lower the blade. He looks at you for a long moment, as if you have said something in a language he almost knows.', '"I will not thank you," he says. "But I will remember." He is gone into the smoke before you can decide whether that was a threat.'],
      },
      {
        id: 'strike',
        label: 'End it',
        effect: { karma: -8 },
        result: ['It is quick. He does not close his eyes.', 'Later, when the Palace finds what is left of him, they say his father screamed loud enough to be heard across the valley. You did not hear it. You find you are glad of that.'],
      },
    ],
  },
  // The Pill Fox: an old friend if you kept the rings secret in Act I; a merchant if you did not.
  {
    id: 'a2_fox_friend', act: 2, mark: 'talk', title: 'A gift from the Pill Fox', when: { kind: 'stage', realm: 5, stage: 2 }, after: ['a2_severing'], before: 6, if: [{ beat: 'a1_who_to_tell', choice: ['keep'] }],
    lines: [
      tell('Mo Qingyu’s pill shop has moved twice since you first found it, and both times a note came telling you where. Today she is waiting at the door.'),
      say('Mo Qingyu', 'For my best customer, no charge. The Palace Master will be in his war camp on the night the sects attack, and he will not be alone. Something from above will be with him. Every informant I have who went near that camp has stopped answering my letters.'),
      say('Mo Qingyu', 'Go if you must. But you still owe me for that advice about the rings, and I would hate to have to collect it from your estate.'),
    ],
  },
  {
    id: 'a2_fox_price', act: 2, mark: 'choice', title: 'The Pill Fox’s price', when: { kind: 'stage', realm: 5, stage: 2 }, after: ['a2_severing'], default: 'owe', before: 6, if: [{ beat: 'a1_who_to_tell', choice: ['tell'] }],
    lines: [
      tell('A young woman with a fox’s smile finds you in the market, weighing powders on a tiny brass scale as she walks.'),
      say('Mo Qingyu', 'Mo Qingyu. We have not met, but I know all about you, which is my trade. I know where the Palace Master will be on the night the sects attack, and what will be with him. It is the kind of thing worth knowing before you walk into it.'),
      say('Mo Qingyu', 'Fifty thousand spirit stones. Or a favour, to be named later. I do recommend the stones. My favours have a way of coming due at awkward moments.'),
    ],
    choices: [
      {
        id: 'pay',
        label: 'Pay her (50,000 spirit stones)',
        effect: { stones: -50000 },
        result: ['She counts it twice, which you suspect is a courtesy. "The war camp below the Palace. And something from above, in white. Do not look straight at it."'],
      },
      {
        id: 'owe',
        label: 'Owe her a favour',
        result: ['"Lovely," she says, and writes something in a very small book. "The war camp below the Palace. And something from above, in white. I will be in touch."', 'You have the feeling you have just bought something much more expensive than fifty thousand stones.'],
      },
    ],
  },
  {
    id: 'a2_god_corpse', act: 2, mark: 'place', title: 'The god in the battlefield', when: { kind: 'visited', region: 'fallenBattlefield' }, after: ['a2_journal_2'], before: 6,
    lines: [
      tell('On the Battlefield of Fallen Gods there is a corpse the size of a hill, lying where it fell an age ago, its armour gone green and its face turned to the sky.'),
      tell('You climb it. Everyone does, once. On the breastplate, over where the heart would be, is a carving you have seen on a banner, a ledger, a medicine chest: nine rings, each one through the next, each as wide as a courtyard.'),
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
  // The Blood Moon war, three ways: Xue Wuhen at your side, in your way, or gone.
  {
    id: 'a2_blood_moon', act: 2, mark: 'scene', title: 'The Blood Moon war', when: { kind: 'stage', realm: 5, stage: 3 }, after: ['a2_cheng'], before: 6, if: ON_SPY,
    lines: [
      tell('The sects attack at midnight, and in the confusion you go where nobody else is going: down into the war camp below the Palace, to the Palace Master’s tent.'),
      tell('Xue Ming is waiting, with his red blades out and the white light standing behind him. And then Xue Wuhen steps out of the shadows at your side, and his father’s face does something you will never forget.'),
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
      say('Xue Wuhen', 'You let me live. I have spent a month deciding what that means.'),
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
    id: 'a2_journal_last', act: 2, mark: 'writing', title: 'The journal: the name', when: { kind: 'stage', realm: 5, stage: 3 }, after: ['a2_cheng'], afterAny: ['a2_blood_moon', 'a2_blood_moon_spared', 'a2_blood_moon_struck'], before: 6,
    lines: [
      tell('The last page of the journal is the one Su Meiyue could not dry. It takes Cheng Yuanzhi’s arrays, and two of your nights, to lift the ink from the stain.'),
      tell('"I know who holds the key. I knelt to him myself, the day I arrived. He was the first of us to reach the top, and when he got there he looked back down the road and saw it was full of people climbing."'),
      tell('"So he closed it behind him. He sits on the Court’s throne, and they call him the Heavenly Sovereign, and every one of us who goes up kneels to him and is let through, and never rises past the rank he gives us."'),
      tell('"If you are reading this, do not kneel."'),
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
      say('Xiao Linglong', 'I have something you want. The Gatekeeper, Warden Jing, has a weakness: the Gate is his, and while he stands in it he cannot be moved, but step him off it and he is only a very strong old man. I can tell you how.'),
      say('Xiao Linglong', 'And since you will find out anyway: I have also offered Warden Jing everything I know about you. He has not paid yet. You could outbid him. Or you could decide what I am going to hear.'),
    ],
  },
  {
    id: 'a3_linglong_choice', act: 3, mark: 'choice', title: 'Buying a mercenary', when: { kind: 'stage', realm: 7, stage: 3 }, after: ['a3_linglong'], default: 'trust', before: 8,
    lines: [tell('She waits, fanning herself, perfectly patient. It occurs to you that she has done this many times, on both sides of many tables, and has never once been the one who lost.')],
    choices: [
      {
        id: 'trust',
        label: 'Trust her: pay her price and ask her to stand with you',
        result: ['You pay, and she tells you, and then you ask her to come with you to the Gate. She laughs. Then she stops laughing.', '"Nobody has ever asked me to be on their side before," she says. "They only ever ask me to be on the other one." She closes her fan. "Fine. Once."'],
      },
      {
        id: 'deceive',
        label: 'Feed her a false plan to sell to Jing',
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
    ],
  },
  {
    id: 'a3_gate_choice', act: 3, mark: 'choice', title: 'The Jade Gate', when: { kind: 'stage', realm: 8, stage: 3 }, after: ['a3_bargain'], default: 'refuse', before: 9,
    lines: [
      tell('Behind you, far down the stair, your friends are waiting to see what you do. Ahead of you the Gate hums. Everyone who has ever gone up went through it this way.'),
      tell('You could kneel, and go up, and pick the lock from the inside where nobody would think to look. Or you could refuse, here, in front of everyone, and find out whether a door that has never been forced can be.'),
    ],
    choices: [
      {
        id: 'refuse',
        label: 'Refuse',
        result: ['"No," you say.', 'Warden Jing looks at you for a long moment. Then he takes his hands out of his sleeves, and they are not an old man’s hands at all.'],
      },
      {
        id: 'kneel',
        label: 'Kneel, and go up as one of them',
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
      tell('While he stands in his Gate, Warden Jing cannot be moved. You learn that in the first ten breaths, and it very nearly kills you.'),
      tell('Then a fan opens behind him with a sound like a blade, and Xiao Linglong, who climbed the cliff instead of the stair, does the one thing she told you about: she steps on the hem of his robe. For half a heartbeat, the Warden of the Jade Gate is standing a finger’s width off his threshold.'),
      tell('Half a heartbeat is enough. Far below, your friends are holding the stair against the Keeper and his men, and you can hear Jiang Wanyin laughing. Jing falls, and the Gate shudders, and opens for someone who did not kneel, for the first time in ten thousand years.'),
      say('Xiao Linglong', 'Once, I said. Do not make a habit of asking.'),
    ],
  },
  {
    id: 'a3_force_deceived', act: 3, mark: 'scene', title: 'Forcing the Gate', when: { kind: 'stage', realm: 8, stage: 3 }, after: ['a3_gate_choice'], before: 9,
    if: [{ beat: 'a3_gate_choice', choice: ['refuse'] }, ...XIAO_DECEIVED],
    lines: [
      tell('Warden Jing bought Xiao Linglong’s plan, and it shows: his men are waiting on the wrong cliff, for a day that has already passed, for friends who are holding the stair below instead.'),
      tell('That leaves the warden alone in his Gate, and while he stands in it he cannot be moved. So you do not try. You fight him until he forgets where his feet are, and steps forward to finish you, off his threshold and onto the stair.'),
      tell('He is only a very strong old man after that. He falls, and the Gate shudders, and opens for someone who did not kneel, for the first time in ten thousand years.'),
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

export const STORY_BEATS: StoryBeat[] = [...PROLOGUE, ...ORIGIN_BEATS, ...ACT_ONE, ...ACT_TWO, ...ACT_THREE];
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
];

export const MARK_NAMES: Record<StoryMark, string> = {
  scene: 'Chapter',
  talk: 'A conversation',
  writing: 'Something written',
  place: 'A place',
  choice: 'A choice',
  chronicle: 'The Chronicle',
  trial: 'A trial',
};
