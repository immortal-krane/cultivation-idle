import type { Line } from './linePicker';
import type { Modifier } from './types';

// People from the story who travel with you for a while (roadmap stage 45, release 2). The owner
// (2026-11-16): the story's own cast, joining for a stretch of realms when your choices allow, each
// with one small help, a line now and then, and leaving or staying by what you chose. The help is
// small on purpose: they are company, not a stat source.

/** A choice made at a story beat: `{ beat, choice }` holds when that beat was answered with one of these. */
export interface ChoiceCondition {
  beat: string;
  choice: string[];
}

export interface TravellerDef {
  id: string;
  name: string;
  /** Who they are, in a line, for the panel. */
  who: string;
  /** They join once any of these beats has been told, and every `if` holds. */
  joinAfter: string[];
  if?: ChoiceCondition[];
  /** And go their own way at this realm (an index), or when any of these beats is told. */
  leaveAt: number;
  leaveAfter?: string[];
  /** Or as soon as any of these choices is made. */
  leaveIf?: ChoiceCondition[];
  /** Their help while they travel with you. */
  modifiers: Modifier[];
  /** What the help is, in words. */
  help: string;
  /** Said in the Chronicle as they join, now and then on the road, and as they go. */
  joins: string;
  talk: string[];
  leaves: string;
  /** Said instead when a choice of yours sends them away (leaveIf). */
  sentAway?: string;
}

export const TRAVELLERS: TravellerDef[] = [
  {
    id: 'guYan',
    name: 'Gu Yan',
    who: 'Slow, steady, and on the practice ground every morning.',
    joinAfter: ['a1_rivals'],
    leaveAt: 4,
    modifiers: [{ key: 'pathXpPct', value: 5 }],
    help: 'Spars with you every morning: +5% path experience.',
    joins: 'Gu Yan starts turning up wherever you train, with two wooden swords and no explanation. “Every morning,” he says. “That is all it takes.”',
    talk: [
      'Gu Yan, after your third bout of the morning: “Again. You dropped your guard on the turn. I only saw it because I drop mine there too.”',
      'Gu Yan eats his rice standing up, watching the sun come over the ridge. “Lin Tian will be a realm ahead of us for years,” he says. “Good. It gives me something to walk toward.”',
      '“You are faster than me,” Gu Yan says, rubbing a bruise. “I am still here, though. Remember that one, when it is hard.”',
      'Gu Yan has carved a mark on the practice post for every morning you have sparred. There are a great many marks.',
    ],
    leaves: 'Gu Yan bows at the crossroads. “Nascent Soul is a road you walk alone,” he says. “I will see you at the top of something.” He takes the mountain path, and does not look back.',
  },
  {
    id: 'jiangWanyin',
    name: 'Jiang Wanyin',
    who: 'A saber on the Martial Stage who likes a straight fight.',
    joinAfter: ['a1_jiang'],
    leaveAt: 6,
    // Going over to the Palace Master is the one road she will not walk beside you (the story rework).
    leaveIf: [{ beat: 'a2_wuhen_choice', choice: ['warn'] }],
    modifiers: [{ key: 'accuracyPct', value: 5 }],
    help: 'Calls your openings: +5% accuracy.',
    joins: 'Jiang Wanyin falls in beside you on the road out of town, her saber across her shoulders. “You fight straight,” she says. “I want to see how long that lasts.”',
    talk: [
      'Jiang Wanyin, watching you fight: “There. Left side, low. You saw it and did not take it. Next time take it.”',
      '“People who use poison are in a hurry,” Jiang Wanyin says, cleaning her saber. “I have never once been in a hurry.”',
      'Jiang Wanyin wins a bet on you at a roadside stage and spends all of it on wine she does not share.',
      '“If you ever start fighting crooked,” Jiang Wanyin says, not looking at you, “I will know before you do.”',
    ],
    leaves: 'Jiang Wanyin stops at the edge of the Void Refinement wilds. “My saber has a road of its own,” she says. “Keep fighting straight. I will hear about it if you do not.”',
    sentAway: 'Jiang Wanyin is not on the road the morning after you go to the Palace Master. Her saber is gone from beside the fire, and she has left nothing behind, not even a word.',
  },
  {
    id: 'moQingyu',
    name: 'Mo Qingyu',
    who: 'The Pill Fox, who sells everything, advice included.',
    joinAfter: ['a1_pill_fox'],
    if: [{ beat: 'a1_who_to_tell', choice: ['keep'] }],
    leaveAt: 8,
    leaveIf: [{ beat: 'a2_fox_price', choice: ['owe'] }],
    modifiers: [{ key: 'preserveChancePct', value: 3 }],
    help: 'Knows a cheaper way to every recipe: +3% chance to keep ingredients.',
    joins: 'A note in an elegant hand finds you wherever you go now, and sometimes Mo Qingyu herself does, with a basket of pills and an opinion. “Nobody else stands with you,” she says. “That makes you a very good investment.”',
    talk: [
      'Mo Qingyu sniffs at a pill you made. “Two breaths too long on the fire. Still, I would sell it. To someone I disliked.”',
      '“Everyone in this town owes me something,” Mo Qingyu says, smiling at a passing elder, who walks faster. “It is restful.”',
      'Mo Qingyu leaves a pouch of herbs on your sill with a bill tucked inside it, marked “paid, this once”.',
      '“The white robes were asking about you,” Mo Qingyu says. “I told them you were boring. You are welcome.”',
    ],
    leaves: 'Mo Qingyu’s shop is shuttered one morning, a note on the door: “Gone up. Business. You know where to find me, darling, if you have stones.”',
    sentAway: 'Mo Qingyu takes your promise of a favour, and is gone by morning. Debts, she says, are best kept at a distance: you will hear from her when she wants it paid.',
  },
  {
    id: 'xueWuhen',
    name: 'Xue Wuhen',
    who: 'The Traceless Blood, the Palace Master’s son.',
    joinAfter: ['a3_wuhen_spy', 'a3_wuhen_spared', 'a3_wuhen_freed'],
    leaveAt: 10,
    modifiers: [{ key: 'critChancePct', value: 3 }],
    help: 'Watches the shadows for you: +3% critical chance.',
    joins: 'Xue Wuhen walks a step behind you on the Cloudpiercer stair, blades loose in his hands. Nobody comes at you from behind any more.',
    talk: [
      'Xue Wuhen sleeps sitting up, facing the door. You have never once caught him with his eyes closed.',
      '“My father taught me everything I know,” Xue Wuhen says. “I have spent years deciding which parts to keep.”',
      'Xue Wuhen hands you back a purse you did not know you had lost. “The boy by the well,” he says. “Do not worry. I gave him something better to steal.”',
      '“You let me live,” Xue Wuhen says, out of nowhere, on a quiet night. Then he says nothing else for a day.',
    ],
    leaves: 'Xue Wuhen stops where the Court’s light begins. “Up there, I am a Blood Palace killer and nothing else,” he says. “I will be more use to you down here.” He is gone between one step and the next.',
  },
  {
    id: 'xiaoLinglong',
    name: 'Xiao Linglong',
    who: 'The Scattering Fan, a mercenary who keeps her price.',
    joinAfter: ['a3_linglong_choice'],
    if: [{ beat: 'a3_linglong_choice', choice: ['trust'] }],
    leaveAt: 10,
    leaveIf: [{ beat: 'a3_gate_choice', choice: ['kneel'] }],
    modifiers: [{ key: 'evasionPct', value: 5 }],
    help: 'Teaches you to step where a blow is not: +5% evasion.',
    joins: 'Xiao Linglong takes your stones, counts them twice, and snaps her fan shut. “Bought and paid for,” she says. “Until the Gate, I am yours.”',
    talk: [
      'Xiao Linglong fans herself through a fight she could have ended in a breath. “You learn more,” she says, “if I let you.”',
      '“Everyone at the Gate has a price,” Xiao Linglong says. “Warden Jing’s is very high, and very boring.”',
      'Xiao Linglong buys you tea and makes you pay for it.',
      '“You trusted me,” Xiao Linglong says, sounding almost offended. “Nobody trusts me. It is very hard to sell you out.”',
    ],
    leaves: 'Xiao Linglong stops on the far side of the forced Gate. “My price covered the Gate,” she says, “and I have never once worked for free.” She bows, and almost means it.',
    sentAway: 'Xiao Linglong watches you kneel, and closes her fan. “I was paid to help you force it,” she says, “not to watch you go up as one of them.” She walks back down the stair.',
  },
  {
    id: 'wenLixue',
    name: 'Wen Lixue',
    who: 'The Exiled Immortal, one of the Unbowed.',
    joinAfter: ['a4_wen', 'a4_wen_court'],
    leaveAt: 14,
    modifiers: [{ key: 'insightPct', value: 5 }],
    help: 'Reads the Dao with you at night: +5% insight.',
    joins: 'Wen Lixue starts leaving books where you will find them, with the important lines marked in a hand that shakes a little. Then she starts reading them with you.',
    talk: [
      '“Ten thousand years,” Wen Lixue says, “and they still file the old records upside down, so nobody reads them.” She turns one the right way up.',
      'Wen Lixue touches the scar on her brow when she thinks nobody is looking.',
      '“You do not have to be brave,” Wen Lixue says. “You only have to be stubborn for longer than they are.”',
      'Wen Lixue falls asleep over an archive scroll and wakes up mid-sentence, finishing the thought.',
    ],
    leaves: 'Wen Lixue stays behind at Immortal King. “The Unbowed need someone in the old archive,” she says. “And I am too old to climb as fast as you. Go on.”',
  },
  {
    id: 'linTian',
    name: 'Lin Tian',
    who: 'The Azure Prodigy, who was a realm ahead of you for most of your life.',
    joinAfter: ['a4_lin_choice'],
    if: [{ beat: 'a4_lin_choice', choice: ['spare'] }],
    leaveAt: 16,
    modifiers: [{ key: 'attackPct', value: 3 }],
    help: 'Will not let you be second at anything: +3% attack.',
    joins: 'Lin Tian follows you down from the place you spared him, a step behind and furious about it. “I am not grateful,” he says. “I am remembering. You asked me to.”',
    talk: [
      '“I was a realm ahead of you,” Lin Tian says, for the fourth time today. Nobody asked.',
      'Lin Tian trains when he thinks you are asleep. So do you. Neither of you mentions it.',
      '“From the turnip fields,” Lin Tian says, watching you break a lord’s guard. He does not sound unkind any more.',
      'Lin Tian corrects your stance, then his own, then yours again.',
    ],
    leaves: 'Lin Tian stops at the foot of Immortal Venerate. “From here you go first,” he says. “I will not watch your back. I will watch you, and catch up.”',
  },
];

export const TRAVELLER_BY_ID: Record<string, TravellerDef> = Object.fromEntries(TRAVELLERS.map((t) => [t.id, t]));

/** Days of the world between one traveller's line and the next. */
export const TALK_EVERY_DAYS = 3;

/**
 * Bonds and debts (roadmap stage 45, release 2): a story choice that still stands in your life, said
 * as it stands now. `while` keeps a line for as long as the beat it waits for is untold.
 */
export interface BondDef {
  beat: string;
  choice: string;
  kind: 'debt' | 'spared' | 'ended' | 'ally' | 'mark';
  text: string;
  /** The line holds until this beat is told; then `then` takes its place, if there is one. */
  until?: string;
  then?: string;
}

export const BONDS: BondDef[] = [
  { beat: 'a1_who_to_tell', choice: 'tell', kind: 'ally', text: 'You showed the rings to people you trust, and they stand with you.' },
  { beat: 'a1_who_to_tell', choice: 'keep', kind: 'ally', text: 'You kept the rings to yourself. Only the Pill Fox knows.' },
  { beat: 'a2_fox_price', choice: 'owe', kind: 'debt', text: 'You owe Mo Qingyu a favour. She has not said what it is yet.', until: 'a3_fox_favour', then: 'Your debt to Mo Qingyu is a sealed letter, carried until someone above the clouds asks whether you knelt.' },
  { beat: 'a2_fox_price', choice: 'pay', kind: 'ally', text: 'You paid the Pill Fox in full. Nothing is owed either way.' },
  { beat: 'a2_wuhen_choice', choice: 'help', kind: 'ally', text: 'You went into the Blood Palace with Xue Wuhen. He has not forgotten it.' },
  { beat: 'a2_wuhen_choice', choice: 'sect', kind: 'ally', text: 'You carried Xue Wuhen’s words to the coalition, and stood with it in the war.' },
  { beat: 'a2_wuhen_choice', choice: 'warn', kind: 'debt', text: 'You gave Xue Wuhen up to his father. The coalition remembers whose side you stood on.' },
  { beat: 'a2_convoy', choice: 'wounded', kind: 'spared', text: 'You held Willow Ford, and Tang Wei lived to remember every order he copied.' },
  { beat: 'a2_convoy', choice: 'courier', kind: 'mark', text: 'You took the courier’s case at Willow Ford. Tang Wei did not live to morning.' },
  { beat: 'a2_warn_war', choice: 'free', kind: 'spared', text: 'You climbed the Red Tower and broke Xue Wuhen’s chains.', until: 'a3_wuhen_freed', then: 'You climbed the Red Tower for Xue Wuhen, and he came up the stair with you.' },
  { beat: 'a2_warn_war', choice: 'stay', kind: 'ended', text: 'You stayed at the Palace Master’s side while his son went into the river.' },
  { beat: 'a2_wuhen_fate', choice: 'spare', kind: 'spared', text: 'You spared Xue Wuhen in the orchard. He said he would remember.', until: 'a3_wuhen_spared', then: 'You spared Xue Wuhen in the orchard, and he paid it back at the foot of the stair.' },
  { beat: 'a2_wuhen_fate', choice: 'strike', kind: 'ended', text: 'You ended Xue Wuhen in the orchard. The Blood Palace has a long memory.' },
  { beat: 'a3_linglong_choice', choice: 'trust', kind: 'ally', text: 'You bought Xiao Linglong’s blade honestly.' },
  { beat: 'a3_linglong_choice', choice: 'deceive', kind: 'debt', text: 'You fed Xiao Linglong a false plan. She will not forget being made a fool of.' },
  { beat: 'a3_gate_choice', choice: 'refuse', kind: 'mark', text: 'You would not kneel at the Jade Gate. Your brow carries no mark.' },
  { beat: 'a3_gate_choice', choice: 'kneel', kind: 'mark', text: 'You knelt at the Jade Gate, and wear the Court’s mark on your brow.' },
  { beat: 'a4_lin_choice', choice: 'spare', kind: 'spared', text: 'You spared Lin Tian, and asked him to remember.' },
  { beat: 'a4_lin_choice', choice: 'strike', kind: 'ended', text: 'You struck Lin Tian down. The Azure sect mourns its prodigy.' },
  { beat: 'a4_dragon', choice: 'refuse', kind: 'mark', text: 'You refused the seat beside the Azure Dragon King.' },
  { beat: 'a4_dragon', choice: 'accept', kind: 'mark', text: 'You sat beside the Azure Dragon King, for a while.' },
];

/**
 * What the game remembers, as a traveller's lines read it (NPC dialogue pass; data/linePicker.ts).
 * `won` and `lost` are your duels against them where they also walk the Martial Stage, `grudge` the
 * duels you have won since they last beat you, `ahead` whether your cultivation has passed theirs.
 */
export interface TravellerCtx {
  /** Lines said on the road so far, all travellers together: a long road has many. */
  talks: number;
  realm: number;
  leaveAt: number;
  won: number;
  lost: number;
  grudge: number;
  ahead: boolean;
  /** The choice made at a beat, or null while it is untold. */
  choice: (beat: string) => string | null;
}

const nearEnd = (c: TravellerCtx) => c.realm >= c.leaveAt - 1;
const longRoad = (c: TravellerCtx) => c.talks >= 10;
const youWon = (c: TravellerCtx) => c.won > 0 && c.grudge > 0;
const theyWon = (c: TravellerCtx) => c.lost > 0 && c.grudge === 0;
const made = (c: TravellerCtx, beat: string, choice: string) => c.choice(beat) === choice;

/** Lines that fit a story choice, a duel, a long road or a near goodbye. The plain ones stay in `talk`. */
export const TRAVELLER_LINES: Record<string, Line<TravellerCtx>[]> = {
  guYan: [
    { when: nearEnd, text: 'Gu Yan packs the two wooden swords, looks at them, and unpacks them again. “One more morning,” he says.' },
    { when: longRoad, text: 'Gu Yan has run out of room on the practice post and started on the next one.' },
    { when: youWon, text: '“You beat me again,” Gu Yan says, and sets his feet. “Good. Now beat me while I am ready for it.”' },
    { when: theyWon, text: 'Gu Yan wins the morning bout, then spends an hour showing you where it was lost. He does not gloat. He does not know how.' },
    { when: (c) => c.ahead, text: '“You are past me now,” Gu Yan says, tying his sleeve. “I will still be here at dawn. That has not changed.”' },
  ],
  jiangWanyin: [
    { when: nearEnd, text: 'Jiang Wanyin sharpens a saber that is already sharp. “Soon,” she says, to nobody.' },
    { when: youWon, text: '“You beat me straight,” Jiang Wanyin says, and it is the nearest she comes to a compliment. “Do it again.”' },
    { when: theyWon, text: 'Jiang Wanyin sheathes her saber after the bout. “You lost plainly,” she says. “I like that better than a clever loss.”' },
    { when: longRoad, text: '“We have walked a long way,” Jiang Wanyin says, “and you have not once fought crooked. I stopped watching for it. Do not make me start.”' },
    { when: (c) => c.ahead, text: 'Jiang Wanyin watches you finish a fight in one stroke. “That used to take you three,” she says. She does not say more.' },
  ],
  moQingyu: [
    { when: (c) => made(c, 'a2_fox_price', 'pay'), text: '“Paid in full,” Mo Qingyu says, tapping a ledger. “I do not know what to do with a friend I cannot invoice. It is very strange.”' },
    { when: nearEnd, text: 'Mo Qingyu starts counting her stock twice a day. “Moving season,” she says. “For me. Not you. Probably.”' },
    { when: longRoad, text: '“You are still here,” Mo Qingyu says, as if checking a scale. “Most of my investments have run off by now.”' },
    { when: youWon, text: 'Mo Qingyu looks at the bruise you gave her, then at you. “I will put that on your account,” she says, smiling. “At a very fair rate.”' },
    { when: theyWon, text: '“A free lesson,” Mo Qingyu says after beating you, and laughs. “The first one is always free. The second, we will discuss.”' },
  ],
  xueWuhen: [
    { when: (c) => made(c, 'a2_wuhen_choice', 'help'), text: '“You came into the Palace for me,” Xue Wuhen says. “Nobody has done that. I keep a list of such things, and you are the whole list.”' },
    { when: (c) => made(c, 'a2_wuhen_fate', 'spare'), text: 'Xue Wuhen goes quiet where the road passes an orchard. “I said I would remember,” he says. “I remember all of it.”' },
    { when: nearEnd, text: 'Xue Wuhen has started walking at the front of the road, where he can see what is ahead. “Soon I will not be behind you,” he says.' },
    { when: youWon, text: '“You beat me,” Xue Wuhen says, mild as milk. “I will not forget how. That is a threat, and also thanks.”' },
    { when: longRoad, text: 'Xue Wuhen has slept lying down for three nights now. He does not mention it, and neither do you.' },
  ],
  xiaoLinglong: [
    { when: (c) => made(c, 'a3_gate_choice', 'refuse'), text: '“You would not kneel,” Xiao Linglong says, fanning slowly. “It will cost you. I find I would pay to watch.”' },
    { when: nearEnd, text: 'Xiao Linglong totals what you owe her, aloud, with the Gate in sight. It is a very long total, and she is smiling.' },
    { when: longRoad, text: '“I have never stayed this long with a client,” Xiao Linglong says. “It is bad for business. I am staying anyway.”' },
    { when: youWon, text: 'Xiao Linglong dusts off her sleeve after the bout. “You won,” she says. “I will charge you less for the next one. Do not tell anyone.”' },
    { when: theyWon, text: '“Lesson one,” Xiao Linglong says, closing her fan on your throat as a joke. “Lesson two costs extra.”' },
  ],
  wenLixue: [
    { when: (c) => made(c, 'a3_gate_choice', 'kneel'), text: 'Wen Lixue sees the Court’s mark on your brow and says nothing for a long while. “I knelt once, too,” she says. “It is not the end of you.”' },
    { when: (c) => made(c, 'a3_gate_choice', 'refuse'), text: '“You did not kneel,” Wen Lixue says, turning a page. “Ten thousand years, and I can count on one hand the people who did not.”' },
    { when: (c) => made(c, 'a4_dragon', 'refuse'), text: '“You turned down a seat beside the Dragon King,” Wen Lixue says, and her laugh surprises her. “Good. The archive is better company.”' },
    { when: nearEnd, text: 'Wen Lixue has started marking a place in the archive for herself, a small flat stone beside the door. “For when I stop,” she says.' },
    { when: longRoad, text: 'Wen Lixue reads to you for an hour without being asked, and you realise she has not once looked at the page.' },
  ],
  linTian: [
    { when: (c) => c.ahead, text: '“You are ahead of me,” Lin Tian says, to the sword in his hands, not to you. “I did not think I would say that without wanting to break something.”' },
    { when: youWon, text: 'Lin Tian loses the bout and bows, stiffly. “Again,” he says. “I will not ask a third time. I will simply be there.”' },
    { when: theyWon, text: '“I won,” Lin Tian says, and then looks at his own hands. “It was not as good as I wanted it to be.”' },
    { when: nearEnd, text: 'Lin Tian trains harder than ever, and does not stop when you offer to. “There is not much road left,” he says. “I will not waste it on rest.”' },
    { when: longRoad, text: '“You spared me,” Lin Tian says, on a quiet night. “It has been a long time. I have not decided what to do with that. I am still deciding.”' },
  ],
};
