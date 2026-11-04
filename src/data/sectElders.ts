import type { BaseElement, DamageType, RootGrade } from './types';

/**
 * The heads and elders of the six old sects (Roadmap stage 3; docs/SPEC.md, "The old sects' heads
 * and elders"). A player asked for the sects to be people rather than names on a page. Each sect
 * has a head and two elders. They grow on the world's clock against your own progress, a step
 * ahead of you early and left behind by you late (`ELDER_RANK`); they lead their sect's raids on
 * your gate, test the finalists of its Elder Tournament, and stand by its main hall in the walk.
 */

export interface ElderDef {
  id: string;
  sect: string;
  role: 'head' | 'elder';
  name: string;
  title: string;
  gender: 'male' | 'female';
  root: RootGrade;
  talent: number;
  element: BaseElement;
  damageType: DamageType;
  /** One line about them, for the Sects page. */
  about: string;
  /** What they say when you walk up to them. */
  lines: string[];
}

/**
 * Where they stand against you, in realms: so far ahead of your progress, never below the floor,
 * never above the ceiling. A sect head is a realm ahead of a young cultivator and is passed, in the
 * end, by one who keeps climbing; an elder half a realm ahead, and passed sooner.
 */
export const ELDER_RANK = {
  head: { ahead: 1, floor: 5, ceiling: 8 },
  elder: { ahead: 0.5, floor: 4, ceiling: 6.5 },
};

/** The Upper Lands' heads and elders stand higher, and are passed later (data/sects.ts, UPPER_SECTS). */
export const ELDER_RANK_UPPER = {
  head: { ahead: 1, floor: 10, ceiling: 16 },
  elder: { ahead: 0.5, floor: 8, ceiling: 13 },
};

export const ELDERS: ElderDef[] = [
  // Azure Cloud Sword Sect
  {
    id: 'luChangfeng', sect: 'azureCloud', role: 'head', name: 'Lu Changfeng', title: 'Sect Head, the Sword That Waits', gender: 'male', root: 'heavenly', talent: 1.3, element: 'metal', damageType: 'physical',
    about: 'Has not drawn his sword in forty years. Nobody has given him a reason.',
    lines: ['A sword drawn is a sword that has already failed to persuade.', 'The Azure Cloud remembers its friends and its debts. Mind which you are.', 'You walk like someone who has been in a real fight. Good.'],
  },
  {
    id: 'qiuLan', sect: 'azureCloud', role: 'elder', name: 'Qiu Lan', title: 'Elder of the Sword Peak', gender: 'female', root: 'earth', talent: 1.15, element: 'metal', damageType: 'physical',
    about: 'Teaches the inner disciples, mostly by disarming them.',
    lines: ['Grip too tight and the sword fights you instead.', 'Come to the Sword Peak some dawn. Bring a blade you don’t mind losing.', 'My students say I am harsh. My students are alive.'],
  },
  {
    id: 'fangYuqing', sect: 'azureCloud', role: 'elder', name: 'Fang Yuqing', title: 'Elder of Discipline', gender: 'male', root: 'human', talent: 1.05, element: 'water', damageType: 'qi',
    about: 'Keeps the sect’s rules and the sect’s grudges, in separate ledgers.',
    lines: ['Every rule here was written in someone’s blood. Usually not theirs.', 'I know your name. I know most names.', 'Discipline is not cruelty. It only looks like it from the outside.'],
  },
  // Hundred Pills Valley
  {
    id: 'wenShuyi', sect: 'hundredPills', role: 'head', name: 'Wen Shuyi', title: 'Mistress of the Valley', gender: 'female', root: 'variant', talent: 1.25, element: 'fire', damageType: 'qi',
    about: 'Has poisoned three kings and cured four, and charged all seven.',
    lines: ['Every life is a recipe. Yours is missing an ingredient. I can sell it to you.', 'The furnaces have not gone cold in three hundred years. Neither have my accounts.', 'Sit. Drink. It is only tea. Probably.'],
  },
  {
    id: 'gaoBai', sect: 'hundredPills', role: 'elder', name: 'Gao Bai', title: 'Elder of the Thousand Furnaces', gender: 'male', root: 'earth', talent: 1.1, element: 'fire', damageType: 'qi',
    about: 'Can tell a pill’s grade by its smell from across a room.',
    lines: ['Smell that? Somebody on the third floor is about to ruin a batch.', 'Heat is easy. Patience is the ingredient nobody stocks.', 'I have eaten every pill this valley makes. That is why I look like this.'],
  },
  {
    id: 'peiRuolan', sect: 'hundredPills', role: 'elder', name: 'Pei Ruolan', title: 'Elder of the Herb Terraces', gender: 'female', root: 'human', talent: 1.05, element: 'wood', damageType: 'physical',
    about: 'Talks to her herbs. They do better than the ones that aren’t talked to.',
    lines: ['The terraces like you. The moonleaf turned when you passed.', 'Pick it at dawn or don’t pick it at all.', 'Half of alchemy is gardening. Nobody wants to hear that.'],
  },
  // Myriad Beast Mountain
  {
    id: 'baTieshan', sect: 'myriadBeast', role: 'head', name: 'Ba Tieshan', title: 'Lord of the Mountain', gender: 'male', root: 'earth', talent: 1.2, element: 'earth', damageType: 'physical',
    about: 'Rode a dragon once, and has never let anybody forget it.',
    lines: ['The beast does not lie. People do. I prefer the beasts.', 'Mind the python by the gate. She bites people she doesn’t like. She doesn’t like anyone.', 'I rode a dragon once. Did I mention that?'],
  },
  {
    id: 'ningXiu', sect: 'myriadBeast', role: 'elder', name: 'Ning Xiu', title: 'Elder of the Gu Caves', gender: 'female', root: 'variant', talent: 1.15, element: 'wood', damageType: 'qi',
    about: 'Keeps a centipede in her sleeve that has outlived two husbands.',
    lines: ['Don’t touch the jars.', 'A gu is honest. It wants to eat, and it tells you so.', 'My centipede has made up its mind about you. I won’t say which way.'],
  },
  {
    id: 'shanHu', sect: 'myriadBeast', role: 'elder', name: 'Shan Hu', title: 'Elder of the Kennels', gender: 'male', root: 'human', talent: 1, element: 'earth', damageType: 'physical',
    about: 'Raised half the sect’s beasts from eggs, and talks about them like grandchildren.',
    lines: ['That one’s grandmother bit a Core Formation cultivator in half. Good girl.', 'Feed a beast first and yourself second, and it will die for you.', 'You smell of wolves. Have you been in the foothills?'],
  },
  // Heavenly Thunder Monastery
  {
    id: 'kongJue', sect: 'heavenlyThunder', role: 'head', name: 'Kong Jue', title: 'Abbot of the Monastery', gender: 'male', root: 'human', talent: 1.2, element: 'metal', damageType: 'physical',
    about: 'Has stood under more lightning than any man alive, and smiles about it.',
    lines: ['Endure heaven, and heaven yields. It took me sixty years to believe it.', 'Sit with me in the next storm. It is very peaceful in the middle.', 'Your body is a temple. Yours needs work.'],
  },
  {
    id: 'jingYuan', sect: 'heavenlyThunder', role: 'elder', name: 'Jing Yuan', title: 'Elder of the Bell', gender: 'female', root: 'earth', talent: 1.1, element: 'metal', damageType: 'physical',
    about: 'Rings the dawn bell with her fist. The bell has never complained.',
    lines: ['I ring the bell with my hand. It is good for the bell and better for the hand.', 'Run the stairs. All nine hundred. Then we will talk.', 'Pain is a teacher who never repeats a lesson you’ve learned.'],
  },
  {
    id: 'moGang', sect: 'heavenlyThunder', role: 'elder', name: 'Mo Gang', title: 'Elder of the Iron Hall', gender: 'male', root: 'human', talent: 1.05, element: 'earth', damageType: 'physical',
    about: 'Has broken every bone in his body at least once, on purpose.',
    lines: ['Hit me. No, harder. No, you’ll hurt your hand. There.', 'Iron skin is only skin that has been told no enough times.', 'Gu Yan is my best student. Don’t tell him. It will go to his head.'],
  },
  // Nine Star Formation Pavilion
  {
    id: 'xuanJi', sect: 'nineStar', role: 'head', name: 'Xuan Ji', title: 'Master of the Pavilion', gender: 'female', root: 'heavenly', talent: 1.3, element: 'water', damageType: 'qi',
    about: 'Has not left the pavilion in a century, and knows everything that happens outside it.',
    lines: ['You found the pavilion. That means we let you.', 'Heaven and earth are an array. Most people are standing on the wrong node.', 'Your sect’s Guardian Formation has a flaw on its east side. I’m only saying.'],
  },
  {
    id: 'linShou', sect: 'nineStar', role: 'elder', name: 'Lin Shou', title: 'Elder of the Star Charts', gender: 'male', root: 'earth', talent: 1.05, element: 'water', damageType: 'qi',
    about: 'Reads the stars every night, and is right one time in three. He tells you about those times.',
    lines: ['The stars are favourable tonight. For somebody.', 'I predicted your coming. Roughly. In general terms.', 'Never trust an array you can see the whole of.'],
  },
  {
    id: 'huaMian', sect: 'nineStar', role: 'elder', name: 'Hua Mian', title: 'Elder of the Seventy Gates', gender: 'female', root: 'variant', talent: 1.15, element: 'earth', damageType: 'qi',
    about: 'Built the pavilion’s outer array, and still gets lost in it.',
    lines: ['Turn left at the third stone. No, the other third stone.', 'An array is a promise the earth makes for you. Make sure it can keep it.', 'Find your way out of my garden unaided, and I will teach you something.'],
  },
  // Blood Moon Palace
  {
    id: 'yeWushuang', sect: 'bloodMoon', role: 'head', name: 'Ye Wushuang', title: 'Lord of the Palace', gender: 'male', root: 'variant', talent: 1.35, element: 'fire', damageType: 'soul',
    about: 'Became Palace Lord the traditional way, and has kept the post the same way.',
    lines: ['Take, or be taken. Which are you here to do?', 'The righteous sects call us monsters. They are not wrong, only slow to reach the same conclusion.', 'Sit down. If I wanted you dead, you would already be resting.'],
  },
  {
    id: 'hongLingxi', sect: 'bloodMoon', role: 'elder', name: 'Hong Lingxi', title: 'Elder of the Crimson Pool', gender: 'female', root: 'variant', talent: 1.2, element: 'fire', damageType: 'soul',
    about: 'Bathes in the Crimson Pool every full moon. Nobody asks what is in it.',
    lines: ['Your blood has a good colour. Strong. I notice these things.', 'Mercy is a luxury. I am very rich, and I still don’t buy it.', 'Xue Wuhen thinks he will be Palace Lord one day. He might. I like him.'],
  },
  {
    id: 'zhaoYin', sect: 'bloodMoon', role: 'elder', name: 'Zhao Yin', title: 'Elder of the Soul Tower', gender: 'male', root: 'earth', talent: 1.1, element: 'water', damageType: 'soul',
    about: 'Keeps the souls of his enemies in lanterns, and reads to them.',
    lines: ['Each lantern is somebody who once said no to me. They are good company now.', 'Do not look too long at the tower. It looks back.', 'The dead are excellent listeners.'],
  },
  // Severed Sky Sword Court (the Upper Lands)
  {
    id: 'peiCanghai', sect: 'severedSky', role: 'head', name: 'Pei Canghai', title: 'Lord of the Court', gender: 'male', root: 'heavenly', talent: 1.4, element: 'metal', damageType: 'physical',
    about: 'Says he did not cut the sky. He does not say who did, and he keeps the sword.',
    lines: ['Look up, if you must. Everyone does, the first year.', 'A sword that has cut heaven has nothing left to prove to you. I do.', 'Your stance is mortal. That is not an insult yet.'],
  },
  {
    id: 'wenQiyue', sect: 'severedSky', role: 'elder', name: 'Wen Qiyue', title: 'Elder of the Falling Heights', gender: 'female', root: 'variant', talent: 1.2, element: 'metal', damageType: 'physical',
    about: 'Trains disciples on stone that falls upward, so that they learn to stand on nothing.',
    lines: ['Stand. No, on that one. It is going up, so go with it.', 'Heaven struck at us once. We struck back. It is still thinking about it.', 'Fall well and you may fight again. Fall badly and you are a lesson.'],
  },
  {
    id: 'luoShen', sect: 'severedSky', role: 'elder', name: 'Luo Shen', title: 'Elder of the Thunder Ledger', gender: 'male', root: 'earth', talent: 1.1, element: 'metal', damageType: 'physical',
    about: 'Keeps a ledger of every tribulation a disciple has survived, and frowns at the short ones.',
    lines: ['Three bolts? Write it down. It will be nine next time.', 'A tribulation is heaven asking a question. Answer it with the edge.', 'I have been struck forty times. I counted, so you do not have to.'],
  },
  // Margin Shadow Hall (the Upper Lands)
  {
    id: 'yinWuming', sect: 'marginShadow', role: 'head', name: 'Yin Wuming', title: 'Keeper of the Margin', gender: 'female', root: 'variant', talent: 1.38, element: 'water', damageType: 'soul',
    about: 'Nobody remembers who led the Hall before her. That, she says, is the point of the Hall.',
    lines: ['You found the edge of the world. Most people only fall off it.', 'Your shadow is late. Do not worry. Mine has not come back at all.', 'We keep what the world forgets. Try not to be forgotten here.'],
  },
  {
    id: 'qiaoMo', sect: 'marginShadow', role: 'elder', name: 'Qiao Mo', title: 'Elder of the Quiet Knife', gender: 'male', root: 'human', talent: 1.1, element: 'water', damageType: 'soul',
    about: 'Has never been seen to draw his knife, and is the reason several people stopped being seen.',
    lines: ['Breathe out before the strike. They hear the breath in.', 'Speak softly here. The margin carries sound to the wrong ears.', 'Every enemy has a moment they forget you. Live in it.'],
  },
  {
    id: 'shaHong', sect: 'marginShadow', role: 'elder', name: 'Sha Hong', title: 'Elder of the Twin Gu', gender: 'female', root: 'variant', talent: 1.2, element: 'wood', damageType: 'qi',
    about: 'Breeds her gu in pairs, so that whatever one of them bites, the other knows where it went.',
    lines: ['Two gu, one heart. If you kill one, run.', 'Poison is patience that someone else drinks.', 'Do not touch the jars. They were fed today and they are still hungry.'],
  },
  // Nine Cauldron Hall (the Upper Lands)
  {
    id: 'zhuLianxin', sect: 'nineCauldron', role: 'head', name: 'Zhu Lianxin', title: 'Keeper of the Nine Fires', gender: 'female', root: 'heavenly', talent: 1.35, element: 'fire', damageType: 'qi',
    about: 'Feeds the ninth furnace herself, and has never said with what.',
    lines: ['The fires were lit before the Hall. We are only the latest hands.', 'A pill that fails in the ninth furnace was never a pill. It was a wish.', 'Your hands are steady. Let us see if your heart is.'],
  },
  {
    id: 'tieGuan', sect: 'nineCauldron', role: 'elder', name: 'Tie Guan', title: 'Elder of the Anvil Vault', gender: 'male', root: 'earth', talent: 1.1, element: 'fire', damageType: 'physical',
    about: 'Has forged in the vault so long that the heat no longer notices him.',
    lines: ['Strike when the iron asks. It asks quietly, up here.', 'Void iron does not cool. You simply stop being in a hurry.', 'Bring me ore. Bring me patience. I have the rest.'],
  },
  {
    id: 'mengYaoqin', sect: 'nineCauldron', role: 'elder', name: 'Meng Yaoqin', title: 'Elder of the Recipe Hall', gender: 'female', root: 'human', talent: 1.15, element: 'wood', damageType: 'qi',
    about: 'Keeps the Hall’s recipes in her head, since a thief gnawed through the last copy.',
    lines: ['Measure twice. Burn once. Taste never.', 'Every recipe here was paid for with someone’s eyebrows.', 'The vault keeps a recipe thief. Lock your notes.'],
  },
];

export const ELDER_BY_ID: Record<string, ElderDef> = Object.fromEntries(ELDERS.map((e) => [e.id, e]));

export function eldersOf(sectId: string): ElderDef[] {
  return ELDERS.filter((e) => e.sect === sectId);
}

export function headOf(sectId: string): ElderDef | undefined {
  return ELDERS.find((e) => e.sect === sectId && e.role === 'head');
}
