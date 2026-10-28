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
  act: 0 | 1;
  /** Only for cultivators of this origin. */
  origin?: OriginId;
  mark: StoryMark;
  title: string;
  when: StoryTrigger;
  /** Beats that must have been seen first, so a thread is told in order. */
  after?: string[];
  /** And this beat of the cultivator's own origin (1 to 5), for a scene that follows it. */
  afterOrigin?: number;
  /**
   * Only on the road earlier choices opened: each names a choice beat and the choices that lead
   * here. The story branches by these (the owner, 2026-10-27: choices decide the next step).
   */
  if?: { beat: string; choice: string[] }[];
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

export const STORY_BEATS: StoryBeat[] = [...PROLOGUE, ...ORIGIN_BEATS, ...ACT_ONE];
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
