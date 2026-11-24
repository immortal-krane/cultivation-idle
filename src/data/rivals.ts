import type { Line } from './linePicker';
import { VALENCE } from './palette';
import type { Gender } from './pronouns';
import type { Alignment } from './sects';
import type { BaseElement, PathId, RootGrade } from './types';

// Rival cultivators. See docs/SPEC.md (M4) §3.

export interface RivalDef {
  id: string;
  name: string;
  title: string;
  icon: string;
  root: RootGrade;
  talent: number;
  sect: string;
  alignment: Alignment;
  path: PathId;
  element: BaseElement | null;
  gender: Gender;
  personality: string;
}

export const RIVALS: RivalDef[] = [
  { id: 'linTian', name: 'Lin Tian', title: 'the Azure Prodigy', icon: '🌤️', gender: 'male', root: 'heavenly', talent: 1.35, sect: 'azureCloud', alignment: 'righteous', path: 'jian', element: 'metal', personality: 'Proud and brilliant. Considers anyone slower than him beneath notice.' },
  { id: 'suMeiyue', name: 'Su Meiyue', title: 'the Frost Lotus', icon: '❄️', gender: 'female', root: 'variant', talent: 1.25, sect: 'nineStar', alignment: 'righteous', path: 'soul', element: 'water', personality: 'Cold, precise, and fair. She respects strength, and remembers kindness.' },
  { id: 'moQingyu', name: 'Mo Qingyu', title: 'the Pill Fox', icon: '🦊', gender: 'female', root: 'earth', talent: 1.1, sect: 'hundredPills', alignment: 'neutral', path: 'spell', element: 'fire', personality: 'A smiling alchemist who trades in favours. To her, everything has a price.' },
  { id: 'xueWuhen', name: 'Xue Wuhen', title: 'the Traceless Blood', icon: '🩸', gender: 'male', root: 'variant', talent: 1.3, sect: 'bloodMoon', alignment: 'demonic', path: 'soul', element: 'fire', personality: 'Soft-spoken and utterly ruthless. He collects grudges like trophies.' },
  { id: 'guYan', name: 'Gu Yan', title: 'the Iron Monk', icon: '🧘', gender: 'male', root: 'human', talent: 1, sect: 'heavenlyThunder', alignment: 'righteous', path: 'quan', element: 'earth', personality: 'Plain-spoken and tireless. He believes hard work outlasts talent.' },
  { id: 'baiShou', name: 'Bai Shou', title: 'the Gu Whisperer', icon: '🐛', gender: 'male', root: 'mixed', talent: 0.9, sect: 'myriadBeast', alignment: 'neutral', path: 'poison', element: 'wood', personality: 'Quiet and patient. He never fights fair, and never forgets.' },

  // The second six. The stele had seven names on it, which made a regional ranking feel like a
  // small class of students; and with four of the first six men, a woman looking for a Dao partner
  // among her rivals had three choices in the entire world. These even both, and between them the
  // twelve now cover every one of the eleven paths, so whatever you picked, somebody walks it
  // better than you do.
  { id: 'jiangWanyin', name: 'Jiang Wanyin', title: 'the Ninefold Saber', icon: '🌗', gender: 'female', root: 'earth', talent: 1.2, sect: 'heavenlyThunder', alignment: 'righteous', path: 'dao', element: 'metal', personality: 'Direct to the point of rudeness. She would rather lose plainly than win by cleverness.' },
  { id: 'tangShuang', name: 'Tang Shuang', title: 'the Frost Spear', icon: '🔱', gender: 'female', root: 'human', talent: 1.05, sect: 'nineStar', alignment: 'righteous', path: 'qiang', element: 'water', personality: 'Disciplined and unsmiling. She drills the same thrust ten thousand times and calls it rest.' },
  { id: 'chengYuanzhi', name: 'Cheng Yuanzhi', title: 'the Array Architect', icon: '📐', gender: 'male', root: 'earth', talent: 1.15, sect: 'nineStar', alignment: 'neutral', path: 'formation', element: 'earth', personality: 'Treats every duel as a diagram with a mistake in it. Wins before the first move, or not at all.' },
  // The bow (roadmap stage 41): somebody in the world walks every path.
  // The puppeteer's two (roadmap stage 41), a man and a woman so the cast stays even.
  // The painter's two (roadmap stage 41), a man and a woman so the cast stays even.
  // The calligrapher's two (roadmap stage 41), a man and a woman so the cast stays even.
  { id: 'guWenshu', name: 'Gu Wenshu', title: 'the Iron Hand', icon: '✒️', gender: 'male', root: 'earth', talent: 1.16, sect: 'azureCloud', alignment: 'righteous', path: 'shu', element: 'metal', personality: 'Stern, exact and secretly funny. He corrects your grammar mid-duel, and his jokes are written so small you only find them later.' },
  { id: 'xueMochi', name: 'Xue Mochi', title: 'the Red Decree', icon: '🟥', gender: 'female', root: 'heavenly', talent: 1.2, sect: 'heavenlyThunder', alignment: 'demonic', path: 'shu', element: 'fire', personality: 'Imperious and unhurried. She writes her opponents’ names in cinnabar before a fight, the way a court writes a sentence.' },
  { id: 'meiQingshan', name: 'Mei Qingshan', title: 'the Living Landscape', icon: '🎨', gender: 'male', root: 'human', talent: 1.14, sect: 'azureCloud', alignment: 'righteous', path: 'hua', element: 'water', personality: 'Absent-minded, kind and always a little inky. He stops mid-fight to admire the light, and what he paints in that moment is usually what wins it.' },
  { id: 'baiYunxiu', name: 'Bai Yunxiu', title: 'the Crane Scroll', icon: '🦢', gender: 'female', root: 'heavenly', talent: 1.18, sect: 'hundredPills', alignment: 'neutral', path: 'hua', element: 'wood', personality: 'Precise, proud and quick to judge. She will tell you exactly what is wrong with your brushwork, and she will be right.' },
  { id: 'luoJiyuan', name: 'Luo Jiyuan', title: 'the Hundred Hands', icon: '🪆', gender: 'male', root: 'variant', talent: 1.12, sect: 'nineStar', alignment: 'neutral', path: 'kuilei', element: 'metal', personality: 'Polite, tireless and a little lonely. He talks to his puppets more than to people, and they are better company than you might think.' },
  { id: 'qinMuyao', name: 'Qin Muyao', title: 'the Lacquer Doll', icon: '🎎', gender: 'female', root: 'earth', talent: 1.2, sect: 'bloodMoon', alignment: 'demonic', path: 'kuilei', element: 'wood', personality: 'Sweet-voiced and entirely cold. Her puppets wear faces she remembers, and she will not say whose.' },
  { id: 'yeLingxi', name: 'Ye Lingxi', title: 'the Moon Bow', icon: '🌙', gender: 'female', root: 'heavenly', talent: 1.22, sect: 'heavenlyThunder', alignment: 'righteous', path: 'gong', element: 'water', personality: 'Proud, exact and fair to a fault. She will tell you where your stance is wrong before she puts an arrow through it.' },
  { id: 'lanFeiyu', name: 'Lan Feiyu', title: 'the Falling Feather', icon: '🏹', gender: 'male', root: 'human', talent: 1.15, sect: 'myriadBeast', alignment: 'neutral', path: 'gong', element: 'wood', personality: 'Quiet, patient and impossible to hurry. He counts his arrows after every fight, and he has never once come up short.' },
  { id: 'xiaoLinglong', name: 'Xiao Linglong', title: 'the Scattering Fan', icon: '🪭', gender: 'female', root: 'variant', talent: 1.28, sect: 'hundredPills', alignment: 'neutral', path: 'shan', element: 'wood', personality: 'Charming, mercenary and entirely without shame about it. She has never once fought for free.' },
  { id: 'yanHongluan', name: 'Yan Hongluan', title: 'the Crimson Coil', icon: '🩸', gender: 'female', root: 'variant', talent: 1.32, sect: 'bloodMoon', alignment: 'demonic', path: 'bian', element: 'fire', personality: 'Delighted by everything, including losing. What frightens people is that she means it.' },
  { id: 'shiTiezhu', name: 'Shi Tiezhu', title: 'the Standing Pillar', icon: '🪵', gender: 'male', root: 'human', talent: 0.95, sect: 'myriadBeast', alignment: 'righteous', path: 'gun', element: 'wood', personality: 'Slow to anger and slower to move. Nobody in the region has knocked him off his feet.' },
];

export const RIVAL_BY_ID: Record<string, RivalDef> = Object.fromEntries(RIVALS.map((r) => [r.id, r]));

/** Rivals' equipment, roughly matching an on-level player's gear [T]. */
export const RIVAL_GEAR_MULT = 1.15;

/**
 * What a rival's equipment and training are worth at each realm, over the plain stat line every
 * cultivator shares (systems/rivals.ts, rivalStats). Measured against the balance bot's prepared
 * player at the peak of each realm (gear of the realm, the path at sixty per cent of its cap): with
 * it, an average rival is about that player's match. Without it a prepared player out-fought every
 * rival of their own rank from Core Formation on (rockinroll39: "not really rivals"). It steps
 * every other realm because the player's gear comes in tiers that do.
 */
export const RIVAL_EDGE: number[] = [1.1, 1.25, 1.15, 1.24, 2, 1.5, 2.5, 1.6, 2.5, 2.5, 1.6, 2.55, 1.65, 2.55, 1.6, 2.55, 1.6, 2.55];

/** The edge past the realms RIVAL_EDGE lists: the middle of its steps. */
export const RIVAL_EDGE_BEYOND = 2;

/**
 * What the years of training a rival puts in are worth, over RIVAL_EDGE, by realm. RIVAL_EDGE matches
 * a player with gear and a path, and nothing else; a real cultivator past Void Refinement also has
 * their Daos, bodies, past lives and glyphs, and the ranking showed it (2026-11-09, 113 cultivators):
 * the middle player of each realm was 3 to 5 times the average rival's power up to Body Integration,
 * 10 to 25 times through the immortal ranks, and hundreds of times past Dao Ancestor, where no edge
 * was given at all. El [FATE]: the Martial Stage "becomes too easy over time". With this, that middle
 * player stands about twice the average rival, and a gifted one is an even fight. The early realms
 * are left as they were: a first life there was already a contest. Past the end of the list, the last.
 */
export const RIVAL_TRAINING: number[] = [1, 1, 1, 1, 1, 1, 1.2, 1.2, 1.4, 2, 3, 4, 4, 4, 4.5, 5, 5, 5, 25, 28, 32, 40, 50, 60];

/** A cultivator's years of training at this realm (RIVAL_TRAINING). */
export function npcTraining(realm: number): number {
  return RIVAL_TRAINING[Math.max(0, Math.min(realm, RIVAL_TRAINING.length - 1))];
}

/** A rival's equipment and training together, at this realm. */
export function npcEdge(realm: number): number {
  return (RIVAL_EDGE[realm] ?? RIVAL_EDGE_BEYOND) * npcTraining(realm);
}

/**
 * How far behind you a rival may fall, in realms, before they catch up: the less talented the
 * further. Rivals walk their own road on their own clock, and a fast cultivator used to leave them
 * whole realms behind, an Immortal King among Grade 8s (rockinroll39). The first floor held them a
 * stage behind you, which read as rivals cultivating as fast as a heavenly root in seclusion and
 * punished every system you put work into (inirlan): now the prodigies trail by half a realm and
 * the plodders by a whole one, so the work shows, and nobody is left six realms down.
 */
export function rivalLag(talent: number): number {
  return Math.max(0.55, Math.min(1, 1.9 - talent));
}
/**
 * A rival's breakthrough (ElOP: NPCs who can challenge you and even pass you on the Martial Stage).
 * Rivals trail you (rivalLag), so none ever stood above a fast cultivator for long. Now, at each
 * ten-day round of the stele, one gifted rival may come out of seclusion a step past you and stay
 * there for a round, and cut a challenge naming you. Beat them and they fall back behind you; lose,
 * or let it stand, and they hold your place until their breakthrough settles.
 */
export const SURGE_LEAD = 0.15;
export const SURGE_DAYS = 10;
export const SURGE_CHANCE = 0.35;
/** Only the gifted break through like this: talent at least this. */
export const SURGE_TALENT = 1.1;
/**
 * A rival you beat trains for the rematch: each loss to you adds this share to their numbers in a
 * duel, up to GRUDGE_MAX, and beating you clears it. The same name is not an easy win forever.
 */
export const GRUDGE_STEP = 0.06;
export const GRUDGE_MAX = 3;

/** ± share of pace, a stable per-save variance so no two rivals move in lockstep [T]. */
export const RIVAL_VARIANCE = 0.08;
/**
 * The game days of cultivating a rival had behind them when your life began, times their talent
 * [T]. Forty days of the pace puts them in Foundation Establishment while you are still tempering
 * your body: ahead of you at first, as established cultivators are.
 */
export const RIVAL_HEAD_START_DAYS = 40;

export function relationLabel(relation: number): { name: string; color: string } {
  // A diverging scale, not a ladder: this runs from bad through neutral to good, so it uses
  // VALENCE rather than RANK. See src/data/palette.ts.
  if (relation >= 70) return { name: 'Sworn Friend', color: VALENCE.good };
  if (relation >= 30) return { name: 'Friendly', color: VALENCE.fair };
  if (relation > -30) return { name: 'Acquaintance', color: VALENCE.neutral };
  if (relation > -70) return { name: 'Grudge', color: VALENCE.poor };
  return { name: 'Sworn Enemy', color: VALENCE.hostile };
}

/**
 * What the game remembers about you and a rival, as their lines read it (NPC dialogue pass,
 * data/linePicker.ts). `beaten` is your wins since they last beat you (the grudge count), `daysSince`
 * the days since you last crossed blades (null: never), `ahead` that they stand above you now.
 */
export interface RivalCtx {
  wins: number;
  losses: number;
  beaten: number;
  relation: number;
  daysSince: number | null;
  ahead: boolean;
}

/** How each rival talks. They share six voices, picked from their personality above. */
export type RivalVoice = 'proud' | 'exact' | 'sly' | 'cold' | 'plain' | 'glad';

export const RIVAL_VOICE: Record<string, RivalVoice> = {
  linTian: 'proud', yeLingxi: 'proud', baiYunxiu: 'proud', xueMochi: 'proud',
  suMeiyue: 'exact', tangShuang: 'exact', chengYuanzhi: 'exact', guWenshu: 'exact', jiangWanyin: 'exact',
  moQingyu: 'sly', xiaoLinglong: 'sly',
  xueWuhen: 'cold', baiShou: 'cold', qinMuyao: 'cold',
  guYan: 'plain', shiTiezhu: 'plain', lanFeiyu: 'plain', luoJiyuan: 'plain', meiQingshan: 'plain',
  yanHongluan: 'glad',
};

const streak = (c: RivalCtx) => c.beaten >= 2;
const theyLead = (c: RivalCtx) => c.losses > 0 && c.beaten === 0;
const apart = (c: RivalCtx) => c.daysSince !== null && c.daysSince >= 30;
const unmet = (c: RivalCtx) => c.wins + c.losses === 0;
const warm = (c: RivalCtx) => c.relation >= 30;
const sour = (c: RivalCtx) => c.relation <= -30;

/** Lines a rival says about you. {name} is theirs. Lines with no condition are the plain rotation. */
export const RIVAL_LINES: Record<RivalVoice, Line<RivalCtx>[]> = {
  proud: [
    { when: streak, text: '{name} has stopped saying “luck”. Of the last few duels {name} says nothing at all, which is louder.' },
    { when: theyLead, text: '{name} brings up the last duel unprompted, and the way it ended, and brings it up again later.' },
    { when: apart, text: '“It has been a while,” {name} says. “I trust you have been working. I would hate to waste a good duel.”' },
    { when: warm, text: '{name} nods to you across the stele, a very small nod, and a long way down for someone that proud.' },
    { when: sour, text: '{name} looks through you in the street, with great care, as if you were weather.' },
    { when: unmet, text: '“I have heard of you,” {name} says. “Prove I should have bothered.”' },
    { when: (c) => c.ahead, text: '{name} stands a step higher than you, and does not once glance down. There is no need.' },
    { text: '{name} straightens a sleeve that was already straight and waits for you to speak first.' },
    { text: '“Do not mistake my patience for interest,” {name} says, and stays another hour.' },
  ],
  exact: [
    { when: streak, text: '{name} has written down how you won, step by step, and finds it unfortunately sound.' },
    { when: theyLead, text: '“I won, and you know where,” {name} says. “Fix it, and then I will have something worth beating.”' },
    { when: apart, text: '{name} says it has been exactly long enough that you will have changed, and asks to see how.' },
    { when: warm, text: '{name} says you are fair, which from {c:them} is the whole of a friendship.' },
    { when: sour, text: '{name} keeps a ledger of what is owed between you, and reads it aloud the same as before, but slower.' },
    { when: unmet, text: '{name} looks you over once, the way a ruler looks at a line, and says nothing yet.' },
    { text: '“Say what you want plainly,” {name} says. “I will give you the same.”' },
    { text: '{name} corrects something small about how you stand. It is correct.' },
  ],
  sly: [
    { when: streak, text: '“You keep winning,” {name} says, smiling. “I have started pricing it in. You are very good for business.”' },
    { when: theyLead, text: '“I won,” {name} says, “and I am a gracious creditor. I will let you buy the next round as well.”' },
    { when: apart, text: '“So long without a visit,” {name} says. “A person could think you had found cheaper friends.”' },
    { when: warm, text: '{name} sets a cup in front of you before you have sat down, and for once does not mention the price.' },
    { when: sour, text: '{name} is still very polite, which is how you know the account is closed.' },
    { when: unmet, text: '“A new face,” {name} says. “Everything has a price. Let us find yours.”' },
    { text: '{name} turns a coin over and over without looking at it, and looks at you instead.' },
    { text: '“Favours are just stones that have not been counted yet,” {name} says.' },
  ],
  cold: [
    { when: streak, text: '{name} has stopped hiding the interest. “Twice, now,” {name} says, and does not say what comes after twice.' },
    { when: theyLead, text: '{name} remembers the last duel for you, in every detail, and says it softly.' },
    { when: apart, text: '“I wondered,” {name} says, “whether you had forgotten me. I had not forgotten you.”' },
    { when: warm, text: '{name} lowers {c:their} voice when you are near, the way one does for something worth keeping.' },
    { when: sour, text: '{name} says nothing, and has not stopped watching you since you walked in.' },
    { when: unmet, text: '{name} has already learned your name. You have not yet learned why.' },
    { text: '{name} stands very still at the edge of the crowd, and is somehow the only thing you see.' },
    { text: '“Be careful,” {name} says, gently, and it is not clear what for.' },
  ],
  plain: [
    { when: streak, text: '“You have been putting in the work,” {name} says. “I can tell. Hard work shows, in the end.”' },
    { when: theyLead, text: '{name} won, and says so once, and spends the rest of the visit trying to teach you what went wrong.' },
    { when: apart, text: '“Been a while,” {name} says. “Are you still training? Good. Come and show me.”' },
    { when: warm, text: '{name} shares a meal with you without being asked, and counts it no kindness.' },
    { when: sour, text: '{name} still answers when you speak, in as few words as it takes, and no more.' },
    { when: unmet, text: '{name} nods, and goes back to the work at hand. You are expected to prove yourself.' },
    { text: '{name} is up before light and still at it after dark. It seems to cost {c:them} nothing.' },
    { text: '“Take your time,” {name} says. “It is the same road either way.”' },
  ],
  glad: [
    { when: streak, text: 'You beat {name} again, and {name} only laughs, delighted, and asks to go once more.' },
    { when: theyLead, text: '{name} beat you, and is so pleased to have found an equal that an offer to lose the next one is made, and meant.' },
    { when: apart, text: '{name} spreads both arms when you come in. “You are alive. I assumed the worst, which is the best.”' },
    { when: warm, text: '{name} takes your arm and will not be shaken off.' },
    { when: sour, text: '{name} is cheerful with you still, and the cheer has an edge that was not there before.' },
    { when: unmet, text: '“A new friend, or a new foe,” {name} says. “Either is wonderful. I will not decide yet.”' },
    { text: '{name} hums over a blade being sharpened, and does not stop when you ask what it is for.' },
    { text: '“I lost once, years ago,” {name} says. “Best day of my life. Come, try.”' },
  ],
};
