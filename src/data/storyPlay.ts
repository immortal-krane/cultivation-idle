import type { Modifier } from './types';

// Scenes you play, not only read (roadmap stage 45, release 3). The owner (2026-11-16): some story
// moments become a real fight against a story figure, or a short hand-craft test. Doing well or
// badly changes the result line, never blocks the story: the scene goes on to the same end either
// way, and a scene left to play itself out is simply played badly.

/** How you meet a story fight. The foe's lines hint at the one that answers them. */
export type Stance = 'press' | 'guard' | 'feint';

export const STANCES: { id: Stance; label: string; what: string }[] = [
  { id: 'press', label: 'Press the attack', what: 'Harder blows, and easier to hit.' },
  { id: 'guard', label: 'Hold your guard', what: 'Harder to wear down, and slower to hurt.' },
  { id: 'feint', label: 'Feint and wait', what: 'Surer blows, and more of them land true.' },
];

interface PlayBase {
  /** The play comes after this many of the beat's lines, the rest after it. */
  at: number;
  /** What is asked of you, said above the play. */
  prompt: string;
  /** The line that follows a good showing, and a poor one. */
  good: string;
  poor: string;
  /** A keepsake for a good showing (KEEPSAKES). */
  keepsake?: string;
}

export interface FightPlay extends PlayBase {
  kind: 'fight';
  foe: string;
  /** The stance that answers this foe: the right read is worth a great deal. */
  answer: Stance;
  /** The foe as strong as you, times this. */
  strength: number;
}

export interface CraftPlay extends PlayBase {
  kind: 'craft';
  /** The share of the refining spent with the fire in its band that counts as a good hand. */
  need: number;
}

export type StoryPlay = FightPlay | CraftPlay;

export const STORY_PLAYS: Record<string, StoryPlay> = {
  a1_pill_fox: {
    kind: 'craft',
    at: 3,
    need: 0.6,
    prompt: 'Mo Qingyu slides a cracked little cauldron across the counter. “Advice is free. Respect is not. Show me your hands.” Keep the fire in its band as the pill moves through its three stages.',
    good: 'Mo Qingyu tips the pill into her palm and looks at it for a long moment. “Good hands,” she says, as if it costs her something. She gives you the brass scale off her counter. “You will want to weigh things properly. Everyone cheats.”',
    poor: 'Mo Qingyu sniffs the pill and drops it into a jar marked “for rivals”. “Well,” she says. “You have a sense of humour, at least.”',
    keepsake: 'brassScale',
  },
  dyingSibling_5: {
    kind: 'craft',
    at: 2,
    need: 0.6,
    prompt: 'Doctor Kuang hands you the recipe and stands back. “Your hands, not mine. The Court will be watching mine.” Keep the fire in its band as the antidote moves through its three stages.',
    good: 'The antidote comes out clear as spring water. Kuang holds it up to the light and nods once. Lan will keep the first letter they write to you after it, and send it on to you when you are far away.',
    poor: 'The antidote comes out cloudy, and Kuang has to rework it through the night while you watch. It works, in the end. You will remember the night more than the cure.',
    keepsake: 'lansLetter',
  },
  a2_war_front: {
    kind: 'fight',
    at: 2,
    foe: 'Xue Wuhen',
    answer: 'guard',
    strength: 1.15,
    prompt: 'Xue Wuhen comes at you without a breath of hesitation, both blades at once, as if he has never once been made to wait. How do you meet him?',
    good: 'You let him spend himself on your guard, and when his blades slow you take one of them out of his hand. The red tassel on its hilt comes away in your fingers.',
    poor: 'He is faster than anything you have fought. You come out of it with his blade’s mark across your ribs, and it takes a month to close.',
    keepsake: 'redTassel',
  },
  a3_force_trusted: {
    kind: 'fight',
    at: 1,
    foe: 'Warden Jing',
    answer: 'feint',
    strength: 1.1,
    prompt: 'Warden Jing stands in his Gate like a mountain stands in the ground. Nothing you throw at him moves him an inch. How do you meet him?',
    good: 'You stop trying to move him and make him try to move you, feint after feint, until he leans. When the Gate opens, a sliver of its jade breaks off against your sleeve, and you keep it.',
    poor: 'You throw yourself at him until your arms are lead. It is her fan that saves you, not your hands, and you know it.',
    keepsake: 'gateShard',
  },
  a3_force_deceived: {
    kind: 'fight',
    at: 1,
    foe: 'Warden Jing',
    answer: 'feint',
    strength: 1.1,
    prompt: 'Warden Jing stands alone in his Gate like a mountain stands in the ground. Nothing you throw at him moves him an inch. How do you meet him?',
    good: 'You stop trying to move him and make him try to move you, feint after feint, until he leans. When the Gate opens, a sliver of its jade breaks off against your sleeve, and you keep it.',
    poor: 'You throw yourself at him until your arms are lead, and it is only his patience that runs out before yours does.',
    keepsake: 'gateShard',
  },
  a4_lin_choice: {
    kind: 'fight',
    at: 0,
    foe: 'Lin Tian',
    answer: 'press',
    strength: 1.08,
    prompt: 'Lin Tian has been a realm ahead of everyone his whole life. Nobody has ever pressed him, and he waits for you to come to him, smiling. How do you meet him?',
    good: 'You do not give him a breath to be brilliant in. For the first time in his life Lin Tian is the one falling back, and the tip of his sword breaks against your guard.',
    poor: 'He is brilliant, and for a few breaths it could have gone either way. You win the way you always have: by still being there, and you carry his bruises up to Golden Immortal.',
    keepsake: 'swordTip',
  },
  // A life born after the story's end meets the world it inherited (the story rework). No keepsake:
  // these are the world answering you, not a prize for having ended it.
  w_open_rival: {
    kind: 'fight',
    at: 2,
    foe: 'The toll-taker',
    answer: 'feint',
    strength: 1.12,
    prompt: 'The toll-taker laughs and comes at you fast and greedy, all reach and no patience. How do you meet him?',
    good: 'You give him nothing to grab until he overreaches, and then you put him on his back in the road. The travellers walk past him through the pass, one by one, and none of them pays.',
    poor: 'It is a long, ugly fight, and you win it bleeding. The travellers have already scattered back down the mountain. The road is open. Nobody promised it would be safe.',
  },
  w_throne_warden: {
    kind: 'craft',
    at: 2,
    need: 0.6,
    prompt: 'The warden pushes the cauldron toward you. “Your hands. Not your rank.” Keep the fire in its band as the pill moves through its three stages.',
    good: 'The warden writes one line and closes his book. “Good hands,” he says. “The sovereign will be glad. The sovereign is always glad when the climbers are better than the wall.”',
    poor: 'The warden writes a long time. “The wall will hold you a little longer,” he says, not unkindly. “It is fair. It will let you through when you are ready.”',
  },
};

/** Treasures only the story gives, kept for the life that earned them (roadmap stage 45). */
export interface KeepsakeDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  modifiers: Modifier[];
  help: string;
  /** Also given by a choice, besides a good showing in a scene. */
  forChoice?: { beat: string; choice: string };
}

export const KEEPSAKES: KeepsakeDef[] = [
  { id: 'brassScale', name: 'The Pill Fox’s brass scale', icon: '⚖️', description: 'A tiny brass scale that weighs powders true. Everyone cheats, she said.', modifiers: [{ key: 'preserveChancePct', value: 2 }], help: '+2% chance to keep ingredients' },
  { id: 'lansLetter', name: 'Lan’s first letter', icon: '✉️', description: 'Six lines in a hand still shaky from the illness. You have read it more times than any manual.', modifiers: [{ key: 'cultivationPct', value: 2 }], help: '+2% cultivation' },
  { id: 'redTassel', name: 'A red tassel', icon: '🧶', description: 'Cut from the hilt of a Blood Palace blade in the ash of an orchard.', modifiers: [{ key: 'critChancePct', value: 2 }], help: '+2% critical chance' },
  { id: 'gateShard', name: 'A shard of the Jade Gate', icon: '💠', description: 'A sliver of the Gate that nobody passed unkneeling for ten thousand years. It is warm.', modifiers: [{ key: 'tribulationResistPct', value: 3 }], help: '+3% tribulation resistance' },
  { id: 'swordTip', name: 'The Azure Prodigy’s sword tip', icon: '🗡️', description: 'A hand’s length of azure steel, broken against your guard.', modifiers: [{ key: 'attackPct', value: 2 }], help: '+2% attack' },
  { id: 'paidReceipt', name: 'A receipt marked paid', icon: '🧾', description: 'In Mo Qingyu’s elegant hand: “Paid in full. Nothing owed, either way. Rare.”', modifiers: [{ key: 'luckFlat', value: 2 }], help: '+2 luck', forChoice: { beat: 'a2_fox_price', choice: 'pay' } },
  { id: 'fanRib', name: 'A rib of the Scattering Fan', icon: '🪭', description: 'Xiao Linglong snapped it off and handed it to you at the Gate. “Proof,” she said, “that I was paid.”', modifiers: [{ key: 'evasionPct', value: 2 }], help: '+2% evasion', forChoice: { beat: 'a3_linglong_choice', choice: 'trust' } },
];

export const KEEPSAKE_BY_ID: Record<string, KeepsakeDef> = Object.fromEntries(KEEPSAKES.map((k) => [k.id, k]));
