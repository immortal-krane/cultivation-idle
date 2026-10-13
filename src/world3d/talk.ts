import type { VenueKind } from '../data/settlements';

/**
 * What people say when you walk up to them (docs/SPEC.md (M19), M19.4).
 *
 * The cast speak in the voices their personalities describe (src/data/companions.ts, rivals.ts):
 * Lin Tian proud, Gu Yan plain, Shen Yue already knowing. Townsfolk talk about where they live, and
 * some of what they say is a hint: where in the region somebody worth meeting can be found. A line
 * is chosen by the day, so the same person says something else tomorrow.
 */

/** The cast, once you know them. */
export const CAST_LINES: Record<string, string[]> = {
  // Rivals
  linTian: [
    'You again. You have improved. Slightly. Do not let it go to your head, there is not much room in it.',
    'The stele puts my name above yours. I read it every morning, to be sure nobody has moved it.',
  ],
  suMeiyue: [
    'You kept your word last time. I have not forgotten. I rarely forget anything.',
    'Your qi is uneven on the left side. Fix it before you fight anyone who can see it.',
  ],
  moQingyu: [
    'A pill for your troubles? The first one is a gift. The second one is also a gift, but you will owe me.',
    'Everything has a price. Yours is higher than it was. Congratulations, I suppose.',
  ],
  xueWuhen: [
    'I keep a list. You are not on it. Yet.',
    'Speak softly here. The marsh carries sound, and I carry grudges.',
  ],
  guYan: [
    'Talent is a head start. I did not have one. I am still running.',
    'Ten thousand strikes this morning. Ten thousand more before dark. Walk with me if you like.',
  ],
  baiShou: [
    'Mind where you step. Not everything here that moves is a leaf.',
    'I do not fight fair. I fight to be standing afterwards. There is a difference.',
  ],
  jiangWanyin: [
    'Say what you came to say. I dislike people who arrive at a point by walking round it.',
    'You lost to me once, cleanly. Good. Clean losses teach. Clever wins do not.',
  ],
  tangShuang: [
    'One thrust. Again. Again. Rest is for when the thrust is right.',
    'If you have time to talk, you have time to train. I will allow one question.',
  ],
  chengYuanzhi: [
    'Every fight is a diagram with a mistake in it. I am looking at yours now.',
    'Stand on the third star from the gate. No, the other third star. There. Now nothing will hit you.',
  ],
  xiaoLinglong: [
    'I have never once fought for free, and I am not starting with a conversation.',
    'Charm costs nothing, darling. Everything after the charm costs a great deal.',
  ],
  yanHongluan: [
    'You came to see me! Nobody comes to see me on purpose. This is wonderful.',
    'I lost last week and it was the best afternoon I have had in a year.',
  ],
  shiTiezhu: [
    'Push if you want. Everyone does, sooner or later. I am still standing.',
    'There is no hurry. The mountain has been here longer than both of us.',
  ],
  // Wanderers
  yunQingxuan: [
    'Sit a while. Your qi is racing ahead of you. Let it catch its breath.',
    'This melody is for turbulence. You looked as if you needed it before you knew it.',
  ],
  huaLian: [
    'I found a new mushroom this morning. I have tasted it. I will let you know.',
    'Want to see the cliff I nearly fell off? It has the best herbs in the region.',
  ],
  fengXiao: [
    'You are just in time. I have two cups and only one mouth, and that is a tragedy.',
    'Fight me later! Eat with me now. The order matters.',
  ],
  shenYue: [
    'I knew you would come today. I did not know you would bring that face with you.',
    'The stars say something kind about you this month. I am choosing not to tell you what.',
  ],
  lanRuoxi: [
    'She likes you. She does not like many people. Neither do I, so do not waste it.',
    'The beasts here are honest. They want you gone or they want you fed. People are harder.',
  ],
  heiYao: [
    'You still owe me. I have decided to enjoy that for a while.',
    'I am dangerous. So are you, a little. That is why we get along.',
  ],
  muChengfeng: [
    'Across? Then step in and sit still. The water does not care what realm you are.',
    'Thirty years on this marsh. Cultivators come and go. The water only goes.',
  ],
  anQiyue: [
    'Steel.',
    'Good ore. Bad heat. Come back when the wind turns.',
  ],
  weiZhaoyan: [
    'Sit. Eat. The spears will not mind.',
    'I do not talk about the sect. I will talk about anything else, which is most things.',
  ],
  luoQingtian: [
    'Did you feel that wind? Of course you did, you have skin. Wasn’t it wonderful?',
    'I landed badly twice today. That is a good day. Usually it is four.',
  ],
  shangYinniang: [
    'Whatever you are about to buy on this quay, you are about to pay too much for it.',
    'I was never here, and the crate was never mine. Now, what do you need?',
  ],
  gengWuyou: [
    'Don’t step there. Or there. Actually, stand still. Thank you.',
    'Eleven years on this array. It is nearly right. I say that every year.',
  ],
  baiLuoxue: [
    'It is cold up here. I had not noticed until you mentioned it by shivering.',
    'I am told I am difficult to get to know. It takes about a year. You have started.',
  ],
  tuobaYe: [
    'Hold still, she is only curious. That one is not. That one is hungry.',
    'I named them all. That one is Plum. She bit a sect elder once and I have never been prouder.',
  ],
  qiaoWanqing: [
    'Someone changed this word, a very long time ago. I want to know why.',
    'I do not take what the inscription guards. I take what it says. It is usually worth more.',
  ],
  duZhanhun: [
    'Not you. Not today. Probably not ever, if you keep your accounts.',
    'A debt is a promise that has not finished yet. I help them finish.',
  ],
};

/** The cast, before you know them, if they will not stop to be met (a rival you have not faced). */
export const STRANGER_LINE = 'They look at you, weigh you, and go back to what they were doing.';

/** Townsfolk, by region: talk of the place, and hints at who can be found in it. */
export const TOWN_LINES: Record<string, string[]> = {
  azureFoothills: [
    'Half the shops on this street are the sect’s, if you look at who takes the money.',
    'There is zither music up in the pavilion on the hill some mornings. Nobody knows who plays it.',
    'A herbalist went up the cliffs east of town with a rope I would not hang washing on.',
    'The terraces feed three towns. The sect feeds on the terraces. Everybody eats.',
    'Travellers come through here soft and leave here slightly less soft. That is the foothills.',
  ],
  blackwindMarsh: [
    'Nobody walks the black water. There is an old man with a boat, if he decides he likes you.',
    'Keep to the boards after dark. The marsh keeps what falls in.',
    'The Palace on the hill buys what nobody else will sell. Do not ask what for.',
    'Somebody killed six hunters on the causeway last month, and did it quietly. A woman, they say.',
    'The frogs are louder than usual. That means something. I have never found out what.',
  ],
  emberWastes: [
    'Listen for the hammer that stops when you walk in. That is the best smith in the city.',
    'The Hundred Pills Valley buys ember ginseng by the cartload. Nobody sells it by the cartload.',
    'Don’t lean on the walls near the forges. Everybody does it once.',
    'The lava moved a street’s width last year. We moved the street.',
    'A city built on the earth’s fire, and still the tea is lukewarm. Explain that to me.',
  ],
  frostpeak: [
    'There is a man who flies up there on a kite. On purpose. In this wind.',
    'Tracks with no depth to them, up above the trees. Leave them be.',
    'The monastery bell carries to the next valley on a still day. There are not many still days.',
    'Frostmarch has held this pass for four hundred years. The cold has held it longer.',
    'Eat before you climb. Eat again at the top. Nobody ever died of too much soup.',
  ],
  leviathanCoast: [
    'Out on the pier, the woman arguing with three captains at once. She is usually right.',
    'A quiet man came off the last ship looking for somebody. He did not look for long.',
    'The harbour master counts the boats every morning and gets a different number.',
    'Don’t buy anything that comes ashore after dark. Or do, and don’t tell me.',
    'Something very large swam under the pier last week. The fish have not come back.',
  ],
  soulValley: [
    'The chalk lines on the valley floor are a man’s life work. Don’t scuff them.',
    'On the ridge, where the stars are clearest, somebody waits most nights. He is expecting you. He says.',
    'The Pavilion reads the stars and the qi both. Neither of them likes being read.',
    'The mist here is not weather. Do not breathe it for long.',
    'You hear voices in the valley at night. Answer none of them.',
  ],
  venomJungle: [
    'The keeper at the camp’s edge has names for all of his gu. Do not ask him to introduce you.',
    'A woman walks the deep forest with a wounded wolf. The wolf decides who comes close.',
    'Everything here is faintly poisonous. Including, on a bad day, the cook.',
    'The Myriad Beast sect trades eggs at the market. Check they have stopped moving.',
    'The canopy is so thick at noon you would swear it was dusk. Carry a lamp.',
  ],
  fallenBattlefield: [
    'A swordsman drinks out by the banners after every fight. He always pours a second cup.',
    'There is a ring of spears in the ash, and a woman sits in it eating her lunch.',
    'The scholar by the great skull has been copying the same stone for three days.',
    'The bones are older than any sect. Older than the gods, some say. They fell here anyway.',
    'Nothing grows here but the grass, and the grass grows very well. Think about why.',
  ],
};

/** Whoever keeps a venue. */
export const KEEPER_LINES: Record<VenueKind, string[]> = {
  market: ['Look all you like. Touching costs extra. Buying costs less than touching.', 'Fresh in this morning, most of it. The rest was fresh yesterday.'],
  auction: ['The hall opens on the seventh day. Bring stones, and bring nerve.', 'Everything that comes through these doors has a story. The good ones cost more.'],
  restaurant: ['Sit, sit. The cook has made something, and it would be rude not to eat it.', 'A full cultivator is a patient cultivator. We are very good for patience.'],
  teahouse: ['A cup to settle the qi? We brew by the season here, and the season is good.', 'Tea first. Troubles after. That is the rule of the house.'],
};

/** A sect's disciples, in its courtyard. */
export const DISCIPLE_LINES: Record<string, string[]> = {
  azureCloud: ['Our sword is the sky’s edge. Or so the elders say, on good days.', 'Another thousand forms before the bell. Excuse me.', 'Lin Tian? He is up here most days, being better than us.'],
  bloodMoon: ['You are a long way from anywhere safe. You know that.', 'The moon over the pool is always full. Do not ask the price.', 'The Palace takes the strong. The rest take the long way home.'],
  hundredPills: ['Mind the cauldron. It is older than the Valley and in a worse temper.', 'A hundred pills, a thousand herbs, and one of us is always on fire.', 'Mo Qingyu is somewhere near. Keep your hand on your purse.'],
  heavenlyThunder: ['The bell sounds at dawn. You will not sleep through it. Nobody has.', 'Strike, breathe, strike. The monastery is patient. The thunder is not.', 'Gu Yan trained here before sunrise. He trains here before every sunrise.'],
  nineStar: ['Walk on the stars, not between them. Between them is where people vanish.', 'Nine stars, nine gates. I have mastered two. Two is good.', 'Su Meiyue will know you are here already. She knows most things.'],
  myriadBeast: ['The serpent is stone. Mostly. We think.', 'Every disciple raises a beast. Mine is small and furious and I love her.', 'Bai Shou will be down with the gu pens. Quietly. He is always quiet.'],
};

/** A city's gate guard. */
export const GUARD_LINES = ['Keep your weapon sheathed inside the walls and we will get along.', 'The gates close at dusk. If you are outside, you stay outside.'];

/** A line for today: the same person says something else tomorrow. */
export function lineFor(lines: string[], day: number, salt: number): string {
  if (!lines.length) return '';
  return lines[(day + salt) % lines.length];
}

/**
 * What someone says who knows you by your title (data/titles.ts): every third day or so, in place
 * of their usual line. The cast keep their own voices; this is for the towns, the guards, the
 * keepers and the old sects' disciples. Each title reads after "the": "the Kingslayer".
 */
export const TITLE_LINES: ((title: string) => string)[] = [
  (t) => `The ${t}, here? Wait until I tell my mother.`,
  (t) => `I know that face. They call you the ${t}.`,
  (t) => `The tea-house talks of nothing but the ${t}. And here you are, buying nothing.`,
  (t) => `Mind your manners, child. That is the ${t}.`,
  (t) => `The ${t}! My cousin swore you were taller.`,
  (t) => `Is it true what they say of the ${t}? No, do not tell me. I like the story better.`,
];

/** A line for someone who knows your title, on the days they bring it up; otherwise null. */
export function titleLineFor(title: string | null, day: number, salt: number): string | null {
  if (!title || (day + salt) % 3 !== 0) return null;
  return TITLE_LINES[(day + salt * 7) % TITLE_LINES.length](title);
}
