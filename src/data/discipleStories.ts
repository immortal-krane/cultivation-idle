/**
 * Closeness with your own disciples, and the life each of them brings to your door. See
 * docs/SPEC.md ("Master and Disciple", closeness).
 *
 * A player asked for the master and disciple bond to be more than a button: for disciples to fight
 * beside you, bring you things, and have a story you learn as you grow close, the way companions
 * do. Each disciple is born with one of the backgrounds below. A chapter opens at every step of
 * closeness, and the last asks you to choose.
 *
 * Placeholders: {name} is the disciple, {master} is you, and {d:they} / {d:them} / {d:their} are
 * the disciple's pronouns (data/pronouns.ts). Sentences are written so the verb agrees for he and
 * she alike: past tense or "will".
 */

export interface DiscipleTier {
  min: number;
  name: string;
  /** What this step opens, said once on the card. */
  opens: string;
}

export const DISCIPLE_TIERS: DiscipleTier[] = [
  { min: 0, name: 'Newly taken in', opens: 'They are still learning where everything is kept.' },
  { min: 20, name: 'Settling in', opens: 'Brings you things from their own hunts now and then.' },
  { min: 45, name: 'Trusted', opens: 'Can fight at your side.' },
  { min: 70, name: 'Like family', opens: 'Fights harder, and brings more back.' },
  { min: 100, name: 'Heir to your Dao', opens: 'Their progress counts half again toward your lineage.' },
];

export const MAX_CLOSENESS = 100;
/** The step from which a disciple can be brought into your fights. */
export const AT_SIDE_TIER = 2;
/** The step from which a disciple brings you things. */
export const GIFT_TIER = 1;

/** Closeness for a lesson, a breakthrough under you, and an afternoon together (a range, by luck). */
export const CLOSENESS_TEACH = 4;
export const CLOSENESS_BREAKTHROUGH = 8;
export const CLOSENESS_TIME: [number, number] = [4, 8];
/** For every enemy that falls with them at your side. Small: a day's hunting is thousands. */
export const CLOSENESS_PER_KILL = 0.004;

/** Chance each real hour that a disciple brings you something, by step. About two to three a day. */
export function giftChancePerHour(tier: number): number {
  return tier < GIFT_TIER ? 0 : 0.06 + 0.02 * tier;
}
/** Offline, at most this many hours of gifts are rolled, so a week away is not a pile of fifty. */
export const GIFT_HOURS_CAP = 12;

/** Fraction of your attack a disciple at your side strikes for, before the gap between your realms. */
export function discipleAllyBase(tier: number): number {
  return tier < AT_SIDE_TIER ? 0 : 0.12 + 0.04 * (tier - AT_SIDE_TIER);
}

/** What an afternoon together looks like. One is picked each time. */
export const TIME_TOGETHER = [
  'You walked the ridge with {name} and answered {d:their} questions until the stars came out.',
  'You sparred with {name} until {d:they} landed one clean blow, and then let {d:them} enjoy it.',
  '{name} cooked, badly. You ate all of it.',
  'You sat with {name} by the spirit spring and said nothing at all for an hour. It was a good hour.',
  '{name} asked about your own master. You told {d:them} more than you meant to.',
  'You went over {d:their} breathing, one cycle at a time, until it was yours made new.',
];

/** What a disciple says bringing a gift: one is picked each time. {item} is what they bring. */
export const GIFT_LINES = [
  '{name} came back from the wilds with {item} and pretended it was nothing.',
  '{name} left {item} by your meditation mat before dawn.',
  '{name} traded for {item} in the market and would not say what it cost.',
  '{name} brought you {item}. "It was just lying there," {d:they} said. It was not.',
];

export interface DiscipleChoiceEffect {
  karma?: number;
  luck?: number;
  daoHeart?: number;
  /** Spirit stones, scaled by your realm as opportunities are. */
  stones?: number;
  /** Added to every element of your spirit root. */
  rootPurity?: number;
}

export interface DiscipleChoice {
  id: string;
  label: string;
  result: string;
  effect: DiscipleChoiceEffect;
}

export interface DiscipleBackground {
  id: string;
  /** The title of their story, as the card shows it. */
  title: string;
  /** Chapters 1 to 4, opening at closeness steps 1 to 4. The last one asks you to choose. */
  chapters: [string, string, string, string];
  choices: [DiscipleChoice, DiscipleChoice];
}

export const DISCIPLE_BACKGROUNDS: DiscipleBackground[] = [
  {
    id: 'ashVillage',
    title: 'The burned village',
    chapters: [
      '{name} sleeps with {d:their} back to the wall and wakes before anyone else. When you asked why, {d:they} said only that the last time {d:they} slept late, the village was already burning.',
      '{name} told you the rest tonight, a piece at a time. A cultivator in a red robe wanted the village well, which ran with a thread of spirit water. The headman said no. {name} was nine, and had been sent up the hill for firewood. {d:They} watched from there.',
      'A merchant on the road spoke of a man in a red robe who keeps a manor two valleys over. {name} heard it too. {d:They} said nothing, trained until dawn, and then asked you, very quietly, whether cultivation could be used for anything other than going up.',
      'The man in the red robe is old now, and weaker than {name}. {d:They} stood at his gate with you a step behind, and turned to ask what you would have {d:them} do.',
    ],
    choices: [
      {
        id: 'end',
        label: 'Let {d:them} end it',
        result: 'It was quick. {name} stood over him a long while, then washed {d:their} hands in the stream and walked home beside you without a word. The next morning, for the first time, {d:they} slept late.',
        effect: { daoHeart: 3, karma: -3 },
      },
      {
        id: 'spare',
        label: 'Tell {d:them} to walk away',
        result: '{name} looked at the gate for a long time. Then {d:they} turned. "He will die old and alone," {d:they} said. "That will have to be enough." You have never been prouder of anyone.',
        effect: { karma: 8 },
      },
    ],
  },
  {
    id: 'runawayHeir',
    title: 'The merchant’s heir',
    chapters: [
      '{name} can price a spirit herb at a glance and knows four ways to cheat a scale. {d:They} learned it at a counting-table, {d:they} admitted, in a house with more ledgers than windows.',
      'The house was the Qian trading clan, and {name} was meant to inherit it, along with a marriage arranged in {d:their} sixth year. {d:They} left a letter on the ledger the night before the wedding and walked until {d:their} shoes gave out.',
      'A letter came today, sealed in Qian gold wax. {name} read it, dropped it in the fire, and pulled it back out before it caught. "My mother," {d:they} said. "She says the clan forgives me." {d:They} did not sound as if {d:they} believed it.',
      'A Qian steward arrived at your door with a chest of spirit stones and a polite request: the heir comes home, and the chest is yours for the trouble of having taught {d:them}.',
    ],
    choices: [
      {
        id: 'refuse',
        label: 'Send the steward away',
        result: '{name} watched the chest go back down the road and laughed for the first time you can remember. "They thought you could be bought," {d:they} said. "So did I, once."',
        effect: { daoHeart: 3, karma: 4 },
      },
      {
        id: 'theirChoice',
        label: 'Leave the choice to {name}',
        result: '{name} wrote a letter of {d:their} own and sent the steward home with it and half the chest, which {d:they} insisted the clan owed for twelve years of lessons. The other half {d:they} pressed on you, and would not hear a word against it.',
        effect: { stones: 600, luck: 2 },
      },
    ],
  },
  {
    id: 'formerBandit',
    title: 'The mountain road',
    chapters: [
      '{name} knows every knot for tying a prisoner and is ashamed of knowing them. {d:They} rode with the Black Ridge bandits for three years, {d:they} told you, before {d:they} ever touched a manual.',
      'It was the bandits who found {d:them} a manual: one page, torn from a caravan’s cargo. {name} read it by stolen candlelight, and a month later could outrun the horses. {d:They} rode away that night and never went back.',
      'One of the Black Ridge riders came to the gate today, thinner and older. He did not ask for money. He asked whether {name} remembered the old signal, and left before anyone could answer.',
      'The Black Ridge band means to rob a pilgrim caravan on the mountain road, and the old rider has asked {name} to ride with them one last time. {name} came to you before giving an answer.',
    ],
    choices: [
      {
        id: 'warn',
        label: 'Ride ahead and warn the pilgrims',
        result: 'The pilgrims took the long road. The bandits found nothing, and the old rider found {name} waiting for him at the pass. They talked until morning. He did not go back either.',
        effect: { karma: 10 },
      },
      {
        id: 'break',
        label: 'Go with {name} and break the band',
        result: 'It was not much of a fight. The band scattered, and {name} kept the old signal-whistle on a cord around {d:their} neck, to remember what {d:they} used to be.',
        effect: { daoHeart: 3, karma: 4, luck: 2 },
      },
    ],
  },
  {
    id: 'willowGate',
    title: 'The last of the Willow Gate',
    chapters: [
      '{name} practises a morning form you have never seen: slow and low, every movement folding back on itself. {d:They} said it belonged to the Willow Gate Sect, and changed the subject.',
      'The Willow Gate was eleven people on a hillside, and a larger sect wanted the hill. {name} was the youngest, and was sent away with the sect’s one book sewn into {d:their} coat. {d:They} had never opened it.',
      '{name} opened the book tonight, in front of you. It was not a manual. It was every disciple the Willow Gate ever took, two hundred years of names, and {d:they} wrote {d:their} own at the bottom, and yours above it, as {d:their} master.',
      '{name} asked whether the Willow Gate may go on: whether {d:they} may teach its morning form under your name, so the list does not end with {d:them}.',
    ],
    choices: [
      {
        id: 'goOn',
        label: 'Let the Willow Gate go on',
        result: '{name} wrote a new line in the book: the Willow Gate, founded again under {master}. The morning form is practised in your courtyard now, and you have started joining in.',
        effect: { rootPurity: 1, karma: 3 },
      },
      {
        id: 'rest',
        label: 'Let it rest with honour',
        result: 'You helped {name} bury the book under the willow in your courtyard. {d:They} wept, and then laughed, and then went back to training in your own style, lighter than before.',
        effect: { daoHeart: 5 },
      },
    ],
  },
  {
    id: 'riverChild',
    title: 'The river',
    chapters: [
      '{name} is a fisherman’s child from the Lanjiang delta, the first cultivator {d:their} family ever had. {d:They} wrote home again this month, in careful characters learned here.',
      'A parcel came from {name}’s father: dried fish, and a letter mostly about the weather. At the bottom, in a neighbour’s hand because he cannot write: “Tell the master thank you.” {name} read it to you twice.',
      'The river flooded. {name} asked leave to go home, and came back a week later with mud to the knees, having held a dyke with {d:their} bare hands through a night while the village moved its boats. {d:They} apologised for the mud.',
      '{name}’s father is dying, slowly and without fuss, the way he did everything. {name} asked whether {d:they} should go home and stay, or keep climbing.',
    ],
    choices: [
      {
        id: 'home',
        label: 'Send {d:them} home for as long as it takes',
        result: '{name} was gone a season, and came back thinner and steadier, with the old man’s fishing knife on {d:their} belt. "He said to keep climbing," {d:they} told you. "So I came back."',
        effect: { daoHeart: 3, karma: 5 },
      },
      {
        id: 'together',
        label: 'Go with {d:them}',
        result: 'You sat with a fisherman you had never met for his last three evenings, and he told you about the river. When it was over, {name} bowed to you lower than {d:they} ever had as a student.',
        effect: { karma: 6, luck: 3 },
      },
    ],
  },
  {
    id: 'lateScholar',
    title: 'The failed examination',
    chapters: [
      '{name} came to cultivation late, after failing the imperial examination three times. {d:They} wrote down every word of today’s lesson, and you caught {d:them} correcting your grammar in the margins.',
      '{name} told you {d:they} failed the examinations not for want of learning but for an essay arguing that the examiners were wrong. Three times, the same essay. "I wanted to see if they would read it," {d:they} said.',
      '{name} has been writing a commentary on your teaching. It is better organised than your teaching. You read it in one sitting and found two things you believed without knowing it.',
      'The commentary is finished, and a scholar from the capital wants to copy it for the imperial library. {name} asked you whether it should carry your name instead of {d:their} own.',
    ],
    choices: [
      {
        id: 'theirs',
        label: 'It is {d:their} work: {d:their} name',
        result: 'The commentary went to the capital under {name}’s name, with a line for {d:their} master on the first page. You read it once more before it left, and understood something new.',
        effect: { daoHeart: 2, luck: 3 },
      },
      {
        id: 'both',
        label: 'Put both names on it',
        result: 'Both names went on the cover. {name} grumbled that yours was written larger, and the copy that came back from the capital had them the same size.',
        effect: { karma: 4, luck: 2 },
      },
    ],
  },
];

export const DISCIPLE_BACKGROUND_BY_ID: Record<string, DiscipleBackground> = Object.fromEntries(
  DISCIPLE_BACKGROUNDS.map((b) => [b.id, b]),
);
