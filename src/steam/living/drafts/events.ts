// DRAFTS: the days on which something is on at the new places and in the towns, two or three for each land. The owner said yes to them on
// 25 December 2026. What ships is written from here, and nothing of the game may import this file (spots/gate.test.ts). He reads them in
// docs/world-plan/read/livingWorld.md, and a yes is one line in spots/list.ts, APPROVED_EVENTS.
//
// A festival lasts for days on the player's own calendar, so whatever is said then has its hours: the rest of the day people have
// their own things to say. Nobody is told that they missed anything, and every one of these comes round again.
import type { Mark } from '../../tasks/types';
import type { LivingEvent } from '../types';

const at = (id: string, says: string): Mark => ({ id, says });
const A = 'azureFoothills', W = 'willowmere', R = 'redDust', B = 'blackwindMarsh', G = 'ghostlightFens', V = 'venomJungle', S = 'southernWilds', I = 'thousandIsles';
const E = 'emberWastes', L = 'leviathanCoast', M = 'mirageSands', F = 'frostpeak', O = 'soulValley', C = 'cloudpiercer', K = 'kunlun', X = 'fallenBattlefield';

export const EVENTS: LivingEvent[] = [
  // ---- Azure Cloud Foothills
  {
    id: 'riddleStreet', place: `${A}:townCloudrest`, name: 'The street of riddles', on: { festival: 'lantern' },
    people: [{ id: 'riddler', by: 'arch', name: 'The woman with the riddle lanterns', who: 'She writes them herself, and is sorry about some of them.', look: 'townswoman', hours: [17, 23], offers: [`${A}:townCloudrest.riddle`], lines: [
      { says: 'Read it before you take it down. Last year a man took one down, and then stood here until it got light.' },
      { says: 'You have a face that gets them. Do not say the answer aloud, there are people behind you.', when: [{ did: `${A}:townCloudrest.riddle` }] },
    ] }],
    says: [
      { who: 'storyteller', hours: [17, 23], says: 'There is no story tonight. I cannot compete with paper.' },
      { who: 'fu', hours: [17, 23], says: 'Two hundred candles in paper, in a street made of wood. I love this festival. I have not sat down since noon.' },
    ],
    put: [{ id: 'riddleLamp1', model: 'postLanternRed', by: 'arch' }, { id: 'riddleLamp2', model: 'postLanternCream', by: 'notices' }],
    tasks: [{
      id: `${A}:townCloudrest.riddle`, title: 'One riddle, and no hurry', land: A, again: true, when: { hours: [17, 23] },
      asks: ['The lanterns hang in a row, each with a strip of paper under it. “One each,” she says, “and what you win is that you have got it.”'],
      parts: [{ is: 'guess', says: 'Which of these is your lantern asking for?', tries: 2, wrong: '“People do say that,” she tells you kindly. “It fits nearly everything but the last line.”', among: [
        { id: 'shadow', label: 'Your shadow', tell: 'Your strip says: it goes ahead of you in the evening, and lies down when you do, and nobody ever fed it.' },
        { id: 'snow', label: 'Snow', tell: 'Your strip says: it comes without a sound, sits on every roof, and leaves by the gutter.' },
        { id: 'needle', label: 'A needle', tell: 'Your strip says: it has one eye and sees nothing, and dresses everybody but itself.' },
        { id: 'well', label: 'A well', tell: 'Your strip says: the more is taken out of it, the more of it is still there, and it has the moon by heart.' },
      ] }],
      end: 'She takes the lantern down and gives you the candle end. The paper she keeps. “I shall want it next year,” she says, “for somebody who was not listening.”',
    }],
  },
  {
    id: 'kilnDay', place: `${A}:blueBowlKiln`, name: 'The kiln is opened', on: { every: 10, day: 6 },
    people: [{ id: 'buyer', by: 'cart', name: 'A buyer from Cloudrest', who: 'He has brought straw, and is standing on it.', look: 'merchant', hours: [8, 17], lines: [
      { says: 'I take the good ones. My wife takes the ones that leaned. Do not ask me which of us sells more.' },
      { says: 'You were here the last time it was opened. We did not lose one that day. Stand where you stood.', when: [{ met: 'buyer', days: 1 }] },
    ] }],
    says: [
      { who: 'sun', hours: [8, 17], says: 'I have not looked yet. As long as I have not looked, they are all good.' },
      { who: 'guang', hours: [8, 17], says: 'Hold it to your ear and flick it with a nail. If it sings, put it on the left. If it says “tock”, that one is ours, we eat from those.' },
      { who: 'lai', hours: [8, 17], says: 'I was up with the fire. They will tell you that I was not. Ask the fire.' },
    ],
    put: [{ id: 'openedRack', model: 'goodsRackCool', by: 'kiln' }, { id: 'openedCrates', model: 'goodsCrates', by: 'cart' }],
  },
  {
    id: 'weighDay', place: `${A}:townMerchant`, name: 'The day of honest weights', on: { every: 6, day: 2 },
    people: [{ id: 'farmwife', by: 'scales', name: 'A woman with a goose under her arm', who: 'The goose has been here before.', look: 'townswoman', hours: [7, 14], lines: [
      { says: 'We are having her weighed. Not to sell. My husband says that she has got fat, and I say that she has not, and it is easier to ask a stranger.' },
      { says: 'A hand heavier than the last time. He has been unbearable. So has she.', when: [{ met: 'farmwife', days: 1 }] },
    ] }],
    says: [{ who: 'qiao', hours: [6, 19], says: 'Today anybody may bring me their own weights, and I tell them the truth for nothing. Nineteen so far. Eleven were right. One was a cheese.' }],
    put: [{ id: 'weighStall', model: 'stallC', by: 'scales' }, { id: 'weighBaskets', model: 'goodsBaskets', by: 'scales' }],
  },

  // ---- Willowmere
  {
    id: 'raceDay', place: `${W}:ninePaddleLanding`, name: 'Race day', on: { every: 7, day: 6 },
    people: [
      { id: 'aunt', by: 'raceBoard', name: 'An aunt of the third boat', who: 'She has a spoon and a pot lid.', look: 'oldWoman', hours: [8, 18], lines: [
        { says: 'My nephew is in the third boat. He is the one looking at the wrong bank. THE OTHER BANK! Excuse me.' },
        { says: 'You came again! Hold the lid, and hit it whenever I breathe in.', when: [{ met: 'aunt', days: 1 }] },
      ] },
      { id: 'judge', by: 'scales', name: 'The judge of the finish', who: 'He is the only man here with dry feet, and it is a rule.', look: 'scholar', hours: [9, 18], lines: [{ says: 'I say who was first. That is all I say. It has cost me two brothers in law.' }, { says: 'You again. Do not wave at me, they will think it means something.', when: [{ met: 'judge', days: 1 }] }] },
    ],
    says: [
      { who: 'ning', hours: [8, 18], says: 'Tolls are half today, since nobody can get near the bank. I wrote that rule myself, and then stood behind it.' },
      { who: 'yue', hours: [8, 18], says: 'Rowers eat afterwards. The ones who watch eat the whole time, and it is they who say that they are worn out.' },
    ],
    put: [{ id: 'raceFlagRed', model: 'bannerRed', by: 'raceBoard' }, { id: 'raceFlagBlue', model: 'bannerBlue', by: 'scales' }, { id: 'raceMelons', model: 'goodsCartMelons', by: 'office' }],
  },
  {
    id: 'ricePackets', place: `${W}:heronwatch`, name: 'Rice for the river', on: { festival: 'dragonBoat' },
    says: [
      { who: 'yan', hours: [7, 13], says: 'Two for the pot and one for the water. The fish have never thanked us. They have never come up and complained either.' },
      { who: 'eel', hours: [9, 13], says: 'I dive after the ones they throw in. You must not tell Popo. They are better when they have been in.' },
    ],
    put: [{ id: 'riceTable', model: 'teaTable', by: 'jetty' }, { id: 'riceBaskets', model: 'goodsBaskets', by: 'jetty' }],
    things: [{ id: 'leaves', by: 'jetty', name: 'A tub of wet leaves', use: 'See how they are folded', offers: [`${W}:heronwatch.packets`], text: [{ says: ['Broad leaves, soaking. Beside them are rice, dates and a heap of string, and an empty place on the bench.'] }] }],
    tasks: [{
      id: `${W}:heronwatch.packets`, title: 'Fold a packet of rice', land: W, again: true, when: { hours: [7, 13] },
      asks: ['“Make a pocket,” says Yan Popo. “Rice, then the date, then rice, so that it does not see out. Fold it shut. String last. Anybody who starts with the string has married badly.”'],
      parts: [{ is: 'solve', right: ['pocket', 'rice', 'date', 'rice', 'fold', 'string'], wrong: 'It opens from the bottom, all at once, over your shoes. Yan Popo hands you another leaf without looking round.', turns: [
        { id: 'fold', label: 'Fold it shut' }, { id: 'date', label: 'Put in the date' }, { id: 'string', label: 'Tie the string' }, { id: 'pocket', label: 'Make a pocket of the leaf' }, { id: 'rice', label: 'Rice, two fingers of it' },
      ] }],
      end: 'It has three corners, more or less. You throw it as far as you can. There is a splash, and a little later another, smaller, further down, where Little Eel is not supposed to be.',
    }],
  },
  {
    id: 'waterLamps', place: `${W}:shrineOfTheJoiningWaters`, name: 'Lamps on the water', on: { festival: 'ghost' },
    people: [{ id: 'mother', by: 'point', name: 'A woman with one paper boat', who: 'She has folded it very small.', look: 'townswoman', hours: [18, 23], lines: [
      { says: 'He was four. He would be taller than you are. I make it the same size every year, I would not know how to make another.' },
      { says: 'You were here. It went a long way that time, did it not? I thought so too.', when: [{ met: 'mother', days: 1 }] },
    ] }],
    says: [
      { who: 'deng', hours: [18, 23], says: 'It is not to call them back. It is dark out there, and one leaves a light on.' },
      { who: 'yun', hours: [18, 19], says: 'I fold, Little Fan lights, the river does the rest. We ran out of the fishing accounts and have started on the sermons.' },
    ],
    put: [{ id: 'waterLampTable', model: 'teaTable', by: 'point' }, { id: 'waterLampPost', model: 'postLanternCream', by: 'point' }],
    things: [{ id: 'lampTable', by: 'point', name: 'A table of paper lamps', use: 'Take three', offers: [`${W}:shrineOfTheJoiningWaters.lamps`], text: [{ says: ['Little boats of written paper, each with a candle end. On one can be read: “eleven perch, small”.'] }] }],
    tasks: [{
      id: `${W}:shrineOfTheJoiningWaters.lamps`, title: 'Three lamps for the river', land: W, again: true, when: { hours: [18, 23] },
      asks: ['“One for somebody of yours,” says Brother Deng. “One for somebody of theirs. And one for whoever has nobody, there are always a good many of those. Do not push them. They know the way.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'lantern', marks: [at('own', 'It turns round once, as people do in a doorway, and goes.'), at('theirs', 'This one keeps to the bank for a long time, in the reeds, and has to think about it.'), at('nobody', 'The third catches up with the other two. You had not expected that to matter.')], spoilt: { down: 'The wind has it, and it is out. There are more on the table.' } }],
      end: 'Where the brown water meets the clear all the lamps slow down, and go on in one row. Nobody on the steps says anything. Somebody has brought a baby, and it is looking at the lights with its mouth open.',
    }],
  },

  // ---- Red Dust
  {
    id: 'wheelDay', place: `${R}:dustwheelCircle`, name: 'The races', on: { every: 3, day: 1 },
    people: [{ id: 'red', by: 'line', name: 'A man in red shoes', who: 'He is seventy, and stretching.', look: 'oldMan', hours: [8, 18], lines: [
      { says: 'Second. Thirty years. One gets to know the backs of people very well.' },
      { says: 'You came to see it! It will be today. I say that every time, and one of these times I shall have been right.', when: [{ met: 'red', days: 1 }] },
    ] }],
    says: [
      { who: 'shao', hours: [8, 18], says: 'Noodles are on the left. On the right is whoever fell off. Do not carry the bowl to the right, Bai eats it.' },
      { who: 'bai', hours: [8, 18], says: 'A quiet morning: one collar bone, one bite. The horse was provoked. I set the man, and I apologised to the horse.' },
    ],
    put: [{ id: 'wheelRed', model: 'bannerRed', by: 'line' }, { id: 'wheelOchre', model: 'bannerOchre', by: 'jar' }, { id: 'wheelStall', model: 'stallE', by: 'jar' }],
  },
  {
    id: 'pullDay', place: `${R}:twinRopes`, name: 'The day of the pull', on: { every: 9, day: 4 },
    people: [{ id: 'both', by: 'post', name: 'A woman with half her face painted', who: 'Red on one side, and yellow on the other.', look: 'townswoman', hours: [9, 18], lines: [
      { says: 'I was born on that bank and married on this one. I stand in the middle, and shout for the rope.' },
      { says: 'You are back! Did you wash off which side you were on? One never gets it out of the ears.', when: [{ met: 'both', days: 1 }] },
    ] }],
    says: [
      { who: 'shun', hours: [9, 18], says: 'We shall win. They have all the big ones over there, but they stop to argue about how to hold it.' },
      { who: 'zhu', hours: [9, 18], says: 'We shall win. That side pulls very nicely together. It is what they pull that is wrong.' },
      { who: 'heng', hours: [9, 18], says: 'I am asked to pray for both. I pray for the rope. It has done nothing to anybody.' },
    ],
    put: [{ id: 'pullRed', model: 'bannerRed', by: 'post' }, { id: 'pullOchre', model: 'bannerOchre', by: 'rock' }],
  },
  {
    id: 'moonInTheWell', place: `${R}:lastCoolWell`, name: 'The moon in the well', on: { festival: 'midAutumn' },
    says: [
      { who: 'qing', hours: [19, 24], says: 'Tonight nobody pays, and nobody has since my great-grandmother. She said, one cannot sell a person the moon and then ask for the bucket back.' },
      { who: 'man', hours: [19, 24], says: 'Look in, go on. It is at the very bottom, quite clean. You can hear people stop talking when they lean over.' },
      { who: 'da', hours: [19, 24], says: 'She sends me down to scrub it, the day before. The well. Though you should hear how she says it.' },
    ],
    put: [{ id: 'moonTable', model: 'teaTable', by: 'well' }, { id: 'moonMat', model: 'goodsMat', by: 'well' }],
    things: [{ id: 'moon', by: 'well', name: 'The moon, a long way down', use: 'Draw it up', offers: [`${R}:lastCoolWell.moon`], text: [{ says: ['It lies on the water, no larger than a coin. A row of people is waiting with cups.'] }] }],
    tasks: [{
      id: `${R}:lastCoolWell.moon`, title: 'Draw up the moon', land: R, again: true, when: { hours: [19, 24] },
      asks: ['“Whoever gets it up whole has a good year,” says Shi Man. “The trick is not to hurry over the last arm’s length. Everybody hurries over the last arm’s length.”'],
      parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'down', says: 'The bucket goes through it, and there are a hundred of them.' }, { id: 'still', after: 12, says: 'You wait. They come back one after another, and make up their minds.' }, { id: 'up', after: 8 }], spoilt: { left: 'You let go of the rope, and hear about it for some time from below. Begin again.' } }],
      end: 'It is still in the bucket when you set it down, and it shakes a little, like anybody who has been lifted. You drink. The row moves up by one.',
    }],
  },

  // ---- Blackwind Marsh
  {
    id: 'stakeRace', place: `${B}:stakeField`, name: 'The race on the ninth', on: { every: 9, day: 8 },
    people: [{ id: 'buns', by: 'hut', name: 'The baker of the prize', who: 'He has one bun on a cushion.', look: 'stallholder', hours: [8, 18], lines: [
      { says: 'It is a plain bun. I did it with sesame once, and there was a fight.' },
      { says: 'You want to know what is in it? Everybody does. Bun is in it. It is the walking home with it that people taste.', when: [{ met: 'buns', days: 1 }] },
    ] }],
    says: [
      { who: 'tadpole', hours: [8, 18], says: 'I am running for Rushlight. Sprat is running for Reedmoor. We are not speaking until supper.' },
      { who: 'sprat', hours: [8, 18], says: 'Tadpole said she is not speaking to me. She said it three times. She came over here to say it.' },
    ],
    put: [{ id: 'stakeFlagBlue', model: 'bannerBlue', by: 'line' }, { id: 'stakeFlagGreen', model: 'bannerGreen', by: 'hut' }],
  },
  {
    id: 'emptyFerry', place: `${B}:ferrymensRopeShrine`, name: 'The ferry that goes over empty', on: { festival: 'ghost' },
    says: [
      { who: 'shen', hours: [20, 5], says: 'All night, there and back, with nobody in her. She sits lower going over. I say what I see.' },
      { who: 'hu', hours: [18, 20], says: 'On these nights we do not ask the fare, and we do not count the heads. My father forgot once and counted.' },
    ],
    put: [{ id: 'emptyLampA', model: 'postLanternCream', by: 'step' }, { id: 'emptyLampB', model: 'stoneLantern', by: 'ropes' }],
    things: [{ id: 'empty', by: 'step', name: 'The empty ferry', use: 'Take a turn at the rope', offers: [`${B}:ferrymensRopeShrine.empty`], text: [{ says: ['There is a lamp at each end of her. The benches have been wiped, and somebody has laid out a dry cloth on each.'] }] }],
    tasks: [{
      id: `${B}:ferrymensRopeShrine.empty`, title: 'Pull nobody across', land: B, again: true, when: { hours: [20, 5] },
      asks: ['“You pull as you would for anybody,” says Little Shen. “Not slower. They would think that we were sorry for them.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'ferryRope', marks: [{ id: 'here', says: 'She comes away from the bank as if she had been waiting.' }, { id: 'middle', after: 15, says: 'In the middle the rope goes heavy, and then it is a good deal lighter than before.' }, { id: 'over', after: 15 }], spoilt: { down: 'The rope runs back through your hands, and she with it. Take hold again.' } }],
      end: 'She touches the other side. You stand a while, as one does, to let people get out first. On the way back one of the cloths is damp.',
    }],
  },
  {
    id: 'reedmoorMarket', place: `${B}:townReedmoor`, name: 'Market morning', on: { every: 5, day: 2 },
    people: [
      { id: 'frogman', by: 'oath', name: 'The frog seller', who: 'His basket is making a noise.', look: 'farmer', hours: [5, 12], lines: [{ says: 'Forty. You need not count them. Ask anybody on this side of the marsh how they slept.' }, { says: 'Thirty-nine. One of them has been bought by a child, and is living in a hat.', when: [{ met: 'frogman', days: 1 }] }] },
      { id: 'widow', by: 'oath', name: 'A woman selling one chair', who: 'She is sitting on it.', look: 'oldWoman', hours: [6, 12], lines: [{ says: 'It is a good chair. I bring it every time. If somebody really wanted it I should have to stand all the way home.' }, { says: 'No, still not sold. Thank you for asking. Do not ask again, you might mean it.', when: [{ met: 'widow', days: 1 }] }] },
    ],
    says: [{ who: 'lei', hours: [5, 12], says: 'Market day. Nobody has been robbed since dawn, and two people have been overcharged. That is trade, I am not paid to stop it.' }],
    put: [{ id: 'reedStallA', model: 'stallA', by: 'oath' }, { id: 'reedStallB', model: 'stallH', by: 'oath' }, { id: 'reedSacks', model: 'goodsCartSacks', by: 'oath' }],
  },

  // ---- Ghostlight Fens
  {
    id: 'weddingTable', place: `${G}:eelward`, name: 'The day nobody fishes', on: { every: 7, day: 3 },
    says: [
      { who: 'yaer', hours: [12, 20], says: 'I put out the bowls. I used to say that there was one too many. Now I only put them out.' },
      { who: 'nian', hours: [12, 23], says: 'Sit, sit. Not there. There is somebody’s. Anywhere else.' },
      { who: 'sang', hours: [12, 23], says: 'The smokehouse is out today. One does not go to a wedding smelling of eel. We all do, all the same, but one does not light it.' },
    ],
    put: [{ id: 'weddingLampA', model: 'postLanternCream', by: 'platform' }, { id: 'weddingLampB', model: 'postLanternCream', by: 'lock4' }],
  },
  {
    id: 'longestNight', place: `${G}:warmPan`, name: 'Dumplings in the last pool', on: { festival: 'solstice' },
    people: [{ id: 'cold', by: 'bench', name: 'A punter with blue ears', who: 'He has been in the third pool since noon.', look: 'fisherman', hours: [14, 23], lines: [
      { says: 'It is the longest night of the year. I mean to be in here for all of it. My wife knows where I am. She is in the fourth.' },
      { says: 'Oh, it is you. Get in. No, I have been out, look, I am only wrinkled again.', when: [{ met: 'cold', days: 1 }] },
    ] }],
    says: [
      { who: 'tang', hours: [14, 23], says: 'They are done when they float. She says: when they have floated for as long as it takes to say so. We have eaten both kinds for forty years.' },
      { who: 'guihua', hours: [14, 23], says: 'He takes them out too soon. I put them back when he turns round. That is a marriage.' },
    ],
    put: [{ id: 'dumplingTable', model: 'teaTable', by: 'sign' }, { id: 'dumplingLamp', model: 'postLanternRed', by: 'sign' }],
    things: [{ id: 'hotPool', by: 'sign', name: 'The last pool, which boils', use: 'Look at the net in it', offers: [`${G}:warmPan.dumplings`], text: [{ says: ['A net hangs in the water on two sticks, and in the net things are going round, slowly, white and round.'] }] }],
    tasks: [{
      id: `${G}:warmPan.dumplings`, title: 'Watch over the dumplings', land: G, again: true, when: { hours: [14, 23] },
      asks: ['Each of the two has taken you aside. Old Tang says that they come out as soon as they float. Shi Guihua says that they do not. Both of them are going to look the other way now, and trust you.'],
      parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'in', says: 'They go straight to the bottom, and sulk.' }, { id: 'float', after: 20, says: 'One comes up, and looks about. Then all the others.' }, { id: 'out', after: 6 }], spoilt: { left: 'You went away, and there is soup in the pool now. The people in the next one do not mind. Begin again.' } }],
      end: '“You see?” says Old Tang. “You see?” says Shi Guihua. You have a bowl in your hands, and it is so hot that you cannot tell them which of the two is right.',
    }],
  },

  // ---- Venom Jungle
  {
    id: 'goatCount', place: `${V}:thornfold`, name: 'The counting of the goats', on: { every: 8, day: 3 },
    people: [{ id: 'counter', by: 'well', name: 'The counter from Ropewater', who: 'He has a knotted string, and a headache.', look: 'scholar', hours: [7, 16], lines: [
      { says: 'Two hundred and six. The time before it was two hundred and six too, and I had counted one of the herders. She had not said anything.' },
      { says: 'Stand still, please. I have you down already.', when: [{ met: 'counter', days: 1 }] },
    ] }],
    says: [
      { who: 'miao', hours: [7, 16], says: 'I hold the gate, and they go through one at a time. The brown one goes round and goes through again. She likes it.' },
      { who: 'ke', hours: [7, 16], says: 'We know how many there are. We have him come and count so that somebody else knows it too.' },
    ],
    put: [{ id: 'goatStall', model: 'stallK', by: 'well' }, { id: 'goatJars', model: 'goodsJars', by: 'well' }],
  },
  {
    id: 'bridgeNight', place: `${V}:highLoosetop`, name: 'The night of the bridges', on: { festival: 'qixi' },
    people: [{ id: 'pair', by: 'deckEdge', name: 'Two people on one bridge', who: 'They set out from both ends, and have stopped.', look: 'youthFemale', hours: [18, 23], lines: [
      { says: 'We said we would meet in the middle. This is not the middle. It is nearer his side. We are talking about it.' },
      { says: 'We measured it. He was right. I have told him that it does not count, because I was wearing the heavier shoes.', when: [{ met: 'pair', days: 1 }] },
    ] }],
    says: [
      { who: 'oldest', hours: [18, 23], says: 'She came over the long bridge with a lamp in her teeth, because she wanted both hands. I never looked at anybody else. I did not dare to.' },
      { who: 'teacher', hours: [18, 23], says: 'I have told the children why two stars meet on this night. They asked me who holds the bridge up. That is Loosetop for you.' },
      { who: 'boy', hours: [18, 21], says: 'You tie a thread on the rail, and you must not say who for. Mine is for the goat.' },
    ],
    put: [{ id: 'bridgeLampA', model: 'postLanternRed', by: 'deckEdge' }, { id: 'bridgeLampB', model: 'postLanternRed', by: 'basket' }],
    things: [{ id: 'threads', by: 'deckEdge', name: 'A rail with red threads on it', use: 'Look along the rail', offers: [`${V}:highLoosetop.thread`], text: [{ says: ['Hundreds of threads. The old ones have gone pink, and then white. Nobody unties them, and nobody has ever counted the ones that came true.'] }] }],
    tasks: [{
      id: `${V}:highLoosetop.thread`, title: 'A thread on the middle bridge', land: V, again: true, when: { hours: [18, 23] },
      asks: ['A spool goes from hand to hand. The thread is tied where the bridge swings most, which is where people hold on. You need not say who it is for. You need not know it, either.'],
      parts: [{ is: 'marks', inOrder: true, holding: 'thread', marks: [{ id: 'spool' }, { id: 'swing', says: 'Here the boards go up and down like somebody asleep. You wait for them to breathe out.' }, { id: 'tied', after: 6 }], spoilt: { down: 'The spool has gone over the edge. Far below somebody shouts thank you. There is another.' } }],
      end: 'It is one among hundreds before you have let go of it. When you come back over you find that you know where it is, all the same.',
    }],
  },
  {
    id: 'newRope', place: `${V}:ropewater`, name: 'The rope is turned', on: { every: 12, day: 6 },
    says: [
      { who: 'lei', hours: [6, 18], says: 'It wears where it goes over the post. So we turn it end for end, and then it wears where it did not. Then we do that again. Then we buy a rope.' },
      { who: 'pi', hours: [6, 18], says: 'I am allowed to shout. I shout “hup”. It was Gao Ping’s job, but he has a small voice for a man.' },
      { who: 'zhai', hours: [6, 20], says: 'Whoever pulls today eats for nothing. You can tell who did not pull. They ask me whether it is true.' },
    ],
    put: [{ id: 'ropeCrates', model: 'goodsCrates', by: 'bellPost' }, { id: 'ropeFlag', model: 'bannerBlue', by: 'bellPost' }],
    things: [{ id: 'oldRope', by: 'bellPost', name: 'The great rope, on the bank', use: 'Find a place to hold it', offers: [`${V}:ropewater.newRope`], text: [{ says: ['It lies there wet, as thick as a leg, with thirty people along it. Each of them has their own way of spitting in their hands.'] }] }],
    tasks: [{
      id: `${V}:ropewater.newRope`, title: 'Hup', land: V, again: true, pay: { stones: 8 }, when: { hours: [6, 18] },
      asks: ['Pull on the “hup”, and not before it. It sounds simple. “There is always one,” says Lei Dashou, going along the row, and she looks at each of you for the same length of time.'],
      parts: [{ is: 'marks', inOrder: true, holding: 'rope', marks: [{ id: 'hup1', says: 'Hup! It moves by the length of a hand.' }, { id: 'hup2', after: 4, says: 'Hup! Somebody’s hat goes by underfoot.' }, { id: 'hup3', after: 4, says: 'Hup! You are all leaning on one another, and nobody has fallen, and you could not say why.' }, { id: 'post', after: 4 }], spoilt: { down: 'You let go. Twenty-nine people sat down. They are being very nice about it. Take hold again.' } }],
      end: 'It goes round the post with a groan, and is made fast. Lei Dashou walks its whole length with one hand on it. “There was not one,” she says. She sounds a little put out.',
    }],
  },

  // ---- Southern Wilds
  {
    id: 'lampsBelow', place: `${S}:upperleaf`, name: 'The night of the moon', on: { festival: 'midAutumn' },
    says: [
      { who: 'mayor', hours: [17, 18], says: 'On this night I go to the edge. I go with my eyes shut, and Xiaodeng tells me. She says that it is very round. I take her word for it.' },
      { who: 'xiaodeng', hours: [17, 21], says: 'I tell the mayor what it looks like. I say it slowly, so that he stays out longer.' },
      { who: 'wan', hours: [18, 23], says: 'One cake between two people, that is how it is done here. If you are by yourself, wait a bit. You will see, it does not last.' },
    ],
    put: [{ id: 'moonsTable', model: 'teaTable', by: 'deck' }, { id: 'moonsLamp', model: 'postLanternCream', by: 'deck' }],
  },
  {
    id: 'wrestlingDay', place: `${S}:tentsOfLongGrass`, name: 'Wrestling day', on: { every: 9, day: 7 },
    people: [{ id: 'champion', by: 'pen', name: 'Last month’s champion', who: 'She is about as high as your elbow.', look: 'staffFemale', hours: [10, 19], offers: [`${S}:tentsOfLongGrass.stand`], lines: [
      { says: 'They look for where I am strong. I am not strong anywhere. I am just very much here.' },
      { says: 'You stood well. I have told my horse about you.', when: [{ did: `${S}:tentsOfLongGrass.stand` }] },
    ] }],
    says: [
      { who: 'eji', hours: [8, 20], says: 'I was good, you know. I threw his grandfather. He got up and said, “Whose daughter is that?” I said, “Lie down again, and I shall tell you.”' },
      { who: 'muren', hours: [8, 20], says: 'Whoever loses does the milking. That is why there are people here who have milked for years, and do it beautifully.' },
    ],
    put: [{ id: 'wrestleFlag', model: 'bannerOchre', by: 'pen' }, { id: 'wrestleFire', model: 'campFire', by: 'pen' }],
    tasks: [{
      id: `${S}:tentsOfLongGrass.stand`, title: 'Be very much here', land: S, again: true, when: { hours: [10, 19] },
      asks: ['“No throwing,” she says. “You stand in the ring, and I lean on you. When you have stopped thinking about your feet you may stop.” A good many people have come over to watch, and are chewing.'],
      parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'ring', says: 'She puts one shoulder against you. It is like being leaned on by a hill that likes you.' }, { id: 'stood', after: 25 }], spoilt: { left: 'You are sitting on the grass. “You went to look where your feet were,” she says. “They were down there. They are always down there.”' } }],
      end: 'She steps back, and you nearly fall over forwards. Everybody thinks that this is the best part. Somebody puts a cup of milk into your hand.',
    }],
  },
  {
    id: 'harbourDay', place: `${S}:townCordhaven`, name: 'Harbour day', on: { every: 7, day: 4 },
    people: [{ id: 'waver', by: 'quay', name: 'A woman with a white handkerchief', who: 'She is waving.', look: 'townswoman', hours: [8, 14], lines: [
      { says: 'There is no boat. I know that there is no boat. But somebody has to wave, or else it is only a wall.' },
      { says: 'You waved back last time. I told everybody. Would you go and stand over there again?', when: [{ met: 'waver', days: 1 }] },
    ] }],
    says: [{ who: 'hull', hours: [6, 21], says: 'Flags at six, bell at seven, and at eight we look out. “Nothing sighted.” I write that every week, in my best hand, and it has been right every time.' }],
    put: [{ id: 'harbourFlagA', model: 'bannerBlue', by: 'quay' }, { id: 'harbourFlagB', model: 'bannerRed', by: 'quay' }, { id: 'harbourCrates', model: 'goodsCrates', by: 'quay' }],
  },

  // ---- Thousand Isles
  {
    id: 'launchDay', place: `${I}:keelrest`, name: 'A launch', on: { every: 9, day: 3 },
    people: [{ id: 'owner', by: 'slip', name: 'The one whose ship it is', who: 'He has walked round her eleven times.', look: 'merchant', hours: [7, 18], lines: [
      { says: 'I have paid for her. I have seen her built, every board. And now they are going to push her into the sea. I did know that. I did not know it like this.' },
      { says: 'She floated! The last one. This is another. No, it does not get any better.', when: [{ met: 'owner', days: 1 }] },
    ] }],
    says: [
      { who: 'bei', hours: [7, 18], says: 'The tar is mine. If she leaks, it is the wood. If she does not leak, it is the tar.' },
      { who: 'hu', hours: [7, 23], says: 'I broach the good barrel when she is afloat. Not before. We did it before, once, and everybody pushed in a different direction.' },
    ],
    put: [{ id: 'launchRed', model: 'bannerRed', by: 'slip' }, { id: 'launchBlue', model: 'bannerBlue', by: 'mooring' }],
  },
  {
    id: 'classRace', place: `${I}:schoolOfNineSails`, name: 'Pupils against masters', on: { festival: 'dragonBoat' },
    says: [
      { who: 'fan', hours: [9, 17], says: 'First the small boats, once round the isle, and then the long ones. We win by knowing where the current is. We do not tell them. They have had a year to ask.' },
      { who: 'tou', hours: [9, 17], says: 'In the long boats we lost by a nose, last year. Theirs has a longer nose. We have built one on.' },
      { who: 'bing', hours: [9, 17], says: 'Whoever is sick in my boat rows the next one too. Nobody has been sick since.' },
    ],
    put: [{ id: 'classFlagRed', model: 'bannerRed', by: 'deck' }, { id: 'classFlagGreen', model: 'bannerGreen', by: 'charts' }],
  },
  {
    id: 'pearlMorning', place: `${I}:townPearlhaven`, name: 'The morning of the split shells', on: { every: 5, day: 3 },
    people: [{ id: 'splitter', by: 'quay', name: 'A shell splitter', who: 'Her knife goes by itself, and she talks.', look: 'washerwoman', hours: [8, 13], offers: [`${I}:townPearlhaven.shell`], lines: [
      { says: 'Three hundred this morning. Two pearls, and one tooth. I do not ask.' },
      { says: 'You again. Sit where the light is. And mind the bucket, he is not dead.', when: [{ met: 'splitter', days: 1 }] },
    ] }],
    says: [{ who: 'orr', hours: [8, 14], says: 'What has no pearl in it goes in my pot. I have the better half of the business, and I tell the pearl people so.' }],
    put: [{ id: 'shellBaskets', model: 'goodsBaskets', by: 'quay' }, { id: 'shellMat', model: 'goodsMat', by: 'quay' }],
    tasks: [{
      id: `${I}:townPearlhaven.shell`, title: 'One shell out of the basket', land: I, again: true, when: { hours: [8, 13] },
      asks: ['“You choose, and I open,” says the splitter. “It costs you nothing, and there is hardly ever anything in it. But look at them first. A shell that has had something to put up with shows it.”'],
      parts: [{ is: 'guess', tries: 2, wrong: 'Oyster. A very good one. She has eaten it before you can say so.', among: [
        { id: 'ridged', label: 'The one with a ridge', tell: 'The one with the ridge has a second, finer ridge, as if it had tried to close and there was something in the way.' },
        { id: 'smooth', label: 'The smooth one', tell: 'The smooth one is heavier on one side. It lies crooked, however you put it down.' },
        { id: 'small', label: 'The small one', tell: 'The small one has grown lopsided, like somebody sitting on a stone and too polite to get up.' },
        { id: 'chipped', label: 'The chipped one', tell: 'The chipped one has been mended from the inside, layer over layer, and has not stopped at the chip.' },
      ] }],
      end: 'It is as large as a grain of rice, and quite crooked. “That is worth nothing at all,” says the splitter, and holds it up, and you both look at it for much longer than that.',
    }],
  },

  // ---- Ember Wastes
  {
    id: 'contestDay', place: `${E}:pillTerraces`, name: 'The brewing contest', on: { every: 12, day: 5 },
    people: [{ id: 'mother', by: 'furnaces', name: 'The mother of furnace nineteen', who: 'She has brought him a clean shirt.', look: 'townswoman', hours: [8, 18], lines: [
      { says: 'He is number nineteen. He does not know that I am here. If you see him, his collar is inside out.' },
      { says: 'He came fourteenth! Out of thirty! The thing went off, and he came fourteenth all the same.', when: [{ met: 'mother', days: 1 }] },
    ] }],
    says: [
      { who: 'huo', hours: [8, 18], says: 'I am quite calm. I have only put the lid on twice. On the same furnace. It has one lid.' },
      { who: 'ku', hours: [8, 18], says: 'Thirty pills by this evening, all of them the same pill. By the tenth I can taste who has slept badly.' },
      { who: 'an', hours: [8, 18], says: 'Thirty pills, so thirty verdicts. I have written down “promising” nineteen times. It is not what she said.' },
    ],
    put: [{ id: 'contestRed', model: 'bannerRed', by: 'furnaces' }, { id: 'contestOchre', model: 'bannerOchre', by: 'beds' }],
  },
  {
    id: 'leavingMorning', place: `${E}:ashCraneRookery`, name: 'The leaving', on: { every: 24, day: 16 },
    people: [
      { id: 'smith', by: 'hide', name: 'A smith from Cinderforge', who: 'He has shut his forge for it.', look: 'porter', hours: [3, 8], lines: [{ says: 'We put out the fires from the third bell, the whole street. They go better when they can see the stars. No, nobody asked us to.' }, { says: 'I miss them every time. I look up when it is over. Somebody has to blink, I suppose.', when: [{ met: 'smith', days: 1 }] }] },
      { id: 'grandchild', by: 'hide', name: 'A child on his shoulders', who: 'She is not to make a noise.', look: 'childGirl', hours: [3, 8], lines: [{ says: '“I am not making a noise,” she says, so that everybody can hear it.' }, { says: '“I was four and now I am older,” she says.', when: [{ met: 'grandchild', days: 1 }] }] },
    ],
    put: [{ id: 'leavingMat', model: 'goodsMat', by: 'hide' }, { id: 'leavingStove', model: 'goodsStove', by: 'hide' }],
  },
  {
    id: 'firstLeaf', place: `${E}:leeward`, name: 'The first leaf', on: { every: 15, day: 3, season: 'spring' },
    says: [
      { who: 'jing', hours: [4, 12], says: 'The first picking is two leaves and the tip, and no talking. After that one may talk. It never tastes the same after that.' },
      { who: 'biyun', hours: [6, 20], says: 'The first pot goes on the ground, for the hill. The hill has better manners than you would think, it has never sent it back.' },
      { who: 'mo', hours: [6, 20], says: 'BEND IT! YOU FEEL IT IN THE THUMB! TICK! THAT IS THE FIRST ONE OF THE YEAR! THEY ALL HAVE TO SIT DOWN WHEN I SAY SO!' },
    ],
    put: [{ id: 'leafBaskets', model: 'goodsBaskets', by: 'bushes' }, { id: 'leafTable', model: 'teaTable', by: 'loft' }],
    things: [{ id: 'firstPot', by: 'loft', name: 'Four small cups', use: 'Taste the first leaf', offers: [`${E}:leeward.firstPot`], text: [{ says: ['The cups have no handles, and no two are alike. The tea in them is hardly a colour.'] }] }],
    tasks: [{
      id: `${E}:leeward.firstPot`, title: 'Which cup is this morning’s?', land: E, again: true, when: { hours: [6, 20] },
      asks: ['Four cups. Three are last year’s leaf, very good, and one was still on the bush at dawn. “It is not the strongest one,” says Bi Yun, and then she is cross with herself for having helped.'],
      parts: [{ is: 'guess', tries: 2, wrong: '“That one is last year’s,” says Bi Yun. “It is the best we had last year. You have hurt nobody.”', among: [
        { id: 'white', label: 'The white cup', tell: 'After the white cup nothing happens. Then, when you have given up, there is grass, and rain a long way off.' },
        { id: 'brown', label: 'The brown cup', tell: 'The brown cup smells of nothing until you breathe out.' },
        { id: 'cracked', label: 'The cracked cup', tell: 'The cracked cup is thin and quick, like cold water that has thought of something.' },
        { id: 'tall', label: 'The tall cup', tell: 'The tall cup leaves your mouth cooler than it was. The others leave it warm.' },
      ] }],
      end: '“Yes,” says Bi Yun. Grandmother Mo pours out the other three on the step, one after another, and thanks each of them for the year. They will have heard it in Kunlun.',
    }],
  },

  // ---- Leviathan Coast
  {
    id: 'frameDay', place: `${L}:driftrow`, name: 'A house goes up', on: { every: 8, day: 5 },
    says: [
      { who: 'zhou', hours: [7, 17], says: 'She was a mast, that one, and before that a tree. Now she is somebody’s door post. I should like to be asked about as often.' },
      { who: 'sao', hours: [7, 17], says: 'The pegs are his, and the rope is mine. He says that it is the pegs that hold it. I walk away from that conversation. Backwards, but I walk away.' },
      { who: 'pi', hours: [7, 17], says: 'I am holding this. I do not know what it is. I was told to hold it.' },
    ],
    put: [{ id: 'framePile', model: 'woodPile', by: 'boards' }, { id: 'frameFlag', model: 'bannerGreen', by: 'boards' }],
    things: [{ id: 'frame', by: 'boards', name: 'Half a house, lying down', use: 'Look for a free corner', offers: [`${L}:driftrow.raise`], text: [{ says: ['Four posts and a ridge, pegged together on the sand. Eight people have a corner, or say that they have.'] }] }],
    tasks: [{
      id: `${L}:driftrow.raise`, title: 'Get it standing up', land: L, again: true, pay: { stones: 6 }, when: { hours: [7, 17] },
      asks: ['“Everybody lifts,” says Zhou the carpenter. “Then everybody walks. Then nobody lets go, and that is the part people get wrong, they step back to have a look at it.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'beam', marks: [{ id: 'lift', says: 'It is off the ground. For a moment nobody in the world has a free hand.' }, { id: 'walk', after: 5, says: 'It comes up like somebody getting out of bed.' }, { id: 'hold', after: 12, says: 'Zhou goes round with the pegs. He is not a man who hurries over a peg.' }, { id: 'peg', after: 6 }], spoilt: { down: 'You stepped back to look at it. So did it. Lift again.' } }],
      end: 'It stands. Now everybody steps back and has a look. There is nothing in it but the sea, seen through where a wall will be, and Little Pi, who has asked whether he may let go.',
    }],
  },
  {
    id: 'crewAboard', place: `${L}:shipOnTheHill`, name: 'The crew comes aboard', on: { festival: 'spring' },
    people: [{ id: 'bosun', by: 'wheel', name: 'The old bosun', who: 'He has walked up the hill in his good boots.', look: 'oldMan', hours: [9, 16], lines: [
      { says: 'We stand down there and ask whether we may come aboard, and he looks us over, and takes his time. One of us has a shop now. He stands straighter for that look than he does for the tax man.' },
      { says: 'You here again? Then you have a watch, my friend. I do not make the rules. I only shout them.', when: [{ met: 'bosun', days: 1 }] },
    ] }],
    says: [{ who: 'lu', hours: [9, 16], says: 'All hands! ALL HANDS! Look at them. They have got fat. Mind the beans! They have got fat, and they have all come.' }],
    put: [{ id: 'crewTable', model: 'teaTable', by: 'wheel' }, { id: 'crewLamp', model: 'postLanternRed', by: 'wheel' }],
    things: [{ id: 'cupsRow', by: 'wheel', name: 'Cups on the deck, in a row', use: 'Go along the row', text: [{ says: ['They stand in the order of the watches. In one of them is a bean flower.', 'Every cup has been wedged with a bit of cork, so that it does not slide. The ship has not moved for twenty-six years. Nobody has said anything about the cork.'] }] }],
  },
  {
    id: 'fishMorning', place: `${L}:townTidewatch`, name: 'Market on the pier', on: { every: 5, day: 0 },
    people: [{ id: 'crab', by: 'pier', name: 'A woman arguing with a crab', who: 'It has hold of her scales.', look: 'stallholder', hours: [4, 11], lines: [
      { says: 'He is sold! I have sold him! He will not let go, and I cannot weigh him, and she will not pay for him by eye.' },
      { says: 'He lives here now. We came to an arrangement. He does the thumbs of people who touch.', when: [{ met: 'crab', days: 1 }] },
    ] }],
    says: [{ who: 'hai', hours: [4, 11], says: 'First off the boat, first in the pot. Whoever asks me what it is gets the head.' }],
    put: [{ id: 'pierStallA', model: 'stallB', by: 'pier' }, { id: 'pierStallB', model: 'stallG', by: 'pier' }, { id: 'pierBaskets', model: 'goodsBaskets', by: 'pier' }],
  },

  // ---- Mirage Sands
  {
    id: 'newYearTent', place: `${M}:redAwningPeople`, name: 'New year under the red awning', on: { festival: 'spring' },
    says: [
      { who: 'where', hours: [8, 12], says: 'In the old year we were never lost. We were twice somewhere else. Eat something.' },
      { who: 'when', hours: [8, 12], says: 'Now. There, that was it. That was the new year. You were looking at the camel.' },
      { who: 'whether', hours: [8, 12], says: 'If it is a good year, I said so. If it is not, I said that too. Sit where Xiaoshu can see you. She has got coins to show.' },
      { who: 'xiaoshu', hours: [8, 12], says: 'I got three coins, one from each. I have to say thank you to them in the right order, or it starts again.' },
    ],
    put: [{ id: 'yearLampA', model: 'postLanternRed', by: 'pole' }, { id: 'yearLampB', model: 'postLanternRed', by: 'mother' }, { id: 'yearMat', model: 'goodsMat', by: 'pole' }],
  },
  {
    id: 'shadowNight', place: `${M}:townNinewells`, name: 'The long shadow play', on: { every: 6, day: 1 },
    people: [{ id: 'front', by: 'sundial', name: 'A boy in the front row', who: 'He has seen it forty times.', look: 'childBoy', hours: [18, 23], lines: [
      { says: '“The fox gets away,” he says. “She always does. But you should see him nearly get her.”' },
      { says: '“You were the fox last time,” he says. “You were quite good. She has more tail.”', when: [{ did: `${M}:townNinewells.fox` }] },
    ] }],
    says: [{ who: 'shadow', hours: [18, 24], says: 'Tonight it is the whole play, all nine wells of it. My second pair of hands has married and moved to Palmgate. Have you got hands?' }],
    put: [{ id: 'shadowMat', model: 'goodsMat', by: 'sundial' }, { id: 'shadowLamp', model: 'postLanternCream', by: 'sundial' }],
    things: [{ id: 'screen', by: 'sundial', name: 'A white cloth with a lamp behind it', use: 'Go round to the back', offers: [`${M}:townNinewells.fox`], text: [{ says: ['From the front it is a desert, with a moon. From the back it is a sheet, eleven sticks, and an oil lamp that has been told to stand still.'] }] }],
    tasks: [{
      id: `${M}:townNinewells.fox`, title: 'Be the fox', land: M, again: true, pay: { stones: 6 }, when: { hours: [18, 23] },
      asks: ['“She comes in low,” says Shadow Man Bi, with his mouth full of sticks. “She sees the well. She drinks. Then she hears him: ears up! Then she is gone, and quick. Everything else you leave to me and the lamp.”'],
      parts: [{ is: 'solve', right: ['low', 'drink', 'ears', 'away'], wrong: 'Out in front they are laughing. That is not in this part. “Again,” says Bi, quite calmly, and has the moon go down and come up.', turns: [{ id: 'away', label: 'Away, and quick' }, { id: 'ears', label: 'Ears up' }, { id: 'low', label: 'Come in low' }, { id: 'drink', label: 'Drink' }] }],
      end: 'There is a gasp in front, forty people of it, and you have done that with two sticks. “She has more tail,” says a voice in the first row.',
    }],
  },
  {
    id: 'chessDay', place: `${M}:coolCellar`, name: 'Chess at noon', on: { every: 7, day: 3 },
    people: [{ id: 'loser', by: 'board', name: 'A camel driver, losing', who: 'He has been losing since breakfast.', look: 'farmer', hours: [10, 17], lines: [
      { says: 'She gave me two chariots and the first ten moves. I am thinking. You may stand there, but do not breathe in like that when I touch a piece.' },
      { says: 'The same game. We wrote it down and went on from there. I have found something. No. No, I have not.', when: [{ met: 'loser', days: 1 }] },
    ] }],
    says: [
      { who: 'ji', hours: [10, 17], says: 'Six bowls for six people, and six bowls go cold. I put the lids on without asking. In my second year here I asked.' },
      { who: 'dong', hours: [10, 17], says: 'I take on six at once. It is no more work, they all make the same mistakes. They make them in another order, that is what is charming about people.' },
    ],
    put: [{ id: 'chessTableA', model: 'stoneTable', by: 'board' }, { id: 'chessMat', model: 'goodsMat', by: 'board' }],
  },

  // ---- Frostpeak
  {
    id: 'longNight', place: `${F}:threeBlanketHouse`, name: 'The longest night', on: { festival: 'solstice' },
    says: [
      { who: 'nie', hours: [16, 24], says: 'Nobody goes over tonight. I have locked the blankets up. There is dough for eighty and there are nineteen of us, so wash your hands.' },
      { who: 'guo', hours: [16, 24], says: 'Mine look like hinges. They hold, though.' },
      { who: 'hu', hours: [16, 24], says: 'We have a bet on who eats more. We are brothers. It has been a draw for eleven years, and we are both ill.' },
    ],
    put: [{ id: 'nightTable', model: 'teaTable', by: 'stove' }, { id: 'nightLamp', model: 'postLanternRed', by: 'tags' }],
    things: [{ id: 'dough', by: 'stove', name: 'A table white with flour', use: 'Wash your hands', offers: [`${F}:threeBlanketHouse.dumplings`], text: [{ says: ['Rows of dumplings on a board. One can tell who made which. One row is asleep, one is on parade, and one has hinges.'] }] }],
    tasks: [{
      id: `${F}:threeBlanketHouse.dumplings`, title: 'Ears for the longest night', land: F, again: true, when: { hours: [16, 24] },
      asks: ['“They are ears,” says Landlady Nie. “Whoever eats one tonight keeps their own all winter. Filling in the middle, and less than you think. Wet the edge. Fold it over. Then pinch, from one end to the other, and mean it.”'],
      parts: [{ is: 'solve', right: ['fill', 'wet', 'fold', 'pinch'], wrong: 'It is smiling at you, and what is inside is coming out. Landlady Nie takes it away and gives it to the cat, who has been counting on you.', turns: [{ id: 'pinch', label: 'Pinch it along the edge' }, { id: 'fold', label: 'Fold it over' }, { id: 'fill', label: 'A little filling' }, { id: 'wet', label: 'Wet the edge' }] }],
      end: 'It goes on the board between a hinge and somebody’s first. Outside the wind tries the door, as it does. In here eighty ears are lying in rows, and nobody listens.',
    }],
  },
  {
    id: 'thawBet', place: `${F}:lowthaw`, name: 'The bet on the thaw', on: { every: 5, day: 1, season: 'spring' },
    people: [{ id: 'stick', by: 'wall', name: 'A man with a stick and a pond', who: 'He taps, and listens, and writes nothing down.', look: 'farmer', hours: [7, 17], lines: [
      { says: 'It says “tock”. When it says “tuck”, get off it. I have never heard it say “tuck”. My uncle did.' },
      { says: 'Still “tock”. A lower “tock”. I have put my soup on the fourth day from now. It is always the fourth day from now.', when: [{ met: 'stick', days: 1 }] },
    ] }],
    says: [
      { who: 'pu', hours: [7, 20], says: 'Forty-three bowls of soup have been bet, and it says here on which day. I am the clerk. I may not bet. I have told nobody what I think, and they all look at me when I go past the pond.' },
      { who: 'ba', hours: [7, 20], says: 'I do not like to talk about it. I was only standing there. By the window. With the leek. I have told it to eleven people today, and I did not like it any of the times.' },
    ],
    put: [{ id: 'thawTable', model: 'teaTable', by: 'wall' }, { id: 'thawFlag', model: 'bannerBlue', by: 'wall' }],
  },
  {
    id: 'scrubDay', place: `${F}:townWarmwater`, name: 'The pool is scrubbed', on: { every: 7, day: 5 },
    people: [{ id: 'towel', by: 'pool', name: 'A guest in a towel', who: 'Nobody had told her.', look: 'townswoman', hours: [7, 14], lines: [
      { says: 'I walked for two days for this bath. He gave me a brush.' },
      { says: 'I came on purpose this time. Do not tell him. One gets fond of a floor.', when: [{ met: 'towel', days: 1 }] },
    ] }],
    says: [{ who: 'bo', hours: [6, 14], says: 'On this day the pool has a rest, and we go in and see to it. Everybody who has ever sat in it owes it a corner.' }],
    put: [{ id: 'scrubJars', model: 'goodsJars', by: 'pool' }],
    things: [{ id: 'emptyPool', by: 'pool', name: 'The pool, with no water in it', use: 'Climb down', offers: [`${F}:townWarmwater.scrub`], text: [{ says: ['It is smaller without water, and there is a drawing of a fish on the bottom that nobody has seen since last time.'] }] }],
    tasks: [{
      id: `${F}:townWarmwater.scrub`, title: 'A corner of the pool', land: F, again: true, pay: { stones: 6 }, when: { hours: [7, 14] },
      asks: ['“The corners,” says Bath Father Bo. “Anybody can do the middle. And leave the fish. My father painted him, he keeps the plug company.”'],
      parts: [{ is: 'marks', holding: 'broom', marks: [at('north', 'A hairpin. Bo puts it on the sill, in a row of forty hairpins.'), at('east', 'Green, grey, and then stone, and the stone is pink. You had not known that.'), at('south', 'Somebody has scratched “ow” here, low down, in small letters.'), at('west', 'The warm comes up through the floor even now. You do this corner twice.')], spoilt: { down: 'You put the brush down, and somebody has taken it. There is another.' } }],
      end: 'He lets the water in. It comes with a sound like a crowd of people sitting down. For a moment the fish looks as if he were swimming, and then one cannot see him any more.',
    }],
  },

  // ---- Soul Valley
  {
    id: 'lanternRest', place: `${O}:townLanternRest`, name: 'The night of all the lamps', on: { festival: 'lantern' },
    people: [{ id: 'carter', by: 'lanterns', name: 'A carter from Wickhouse', who: 'He has brought the last hundred, and sold them already.', look: 'porter', hours: [17, 23], lines: [
      { says: 'The three sisters have never seen it. I tell them about it when I get back. I say that it was lovely. What else can one say? I am no good at it.' },
      { says: 'I told them what you said. Suyun asked what colour the smoke was. I had never looked. I am looking now.', when: [{ met: 'carter', days: 1 }] },
    ] }],
    says: [{ who: 'an', hours: [17, 24], says: 'On other nights it is one lantern for each guest. Tonight it is one for everybody who has ever been a guest. You have no idea how many nails that takes.' }],
    put: [{ id: 'restLampA', model: 'postLanternRed', by: 'lanterns' }, { id: 'restLampB', model: 'postLanternCream', by: 'lanterns' }, { id: 'restLampC', model: 'stoneLantern', by: 'lanterns' }],
  },
  {
    id: 'smallNamesDay', place: `${O}:hallOfSmallNames`, name: 'The washing of the names', on: { festival: 'qingming' },
    people: [{ id: 'visitor', by: 'bench', name: 'A farmer with clean hands', who: 'He cannot read, and knows which one it is.', look: 'farmer', hours: [7, 17], lines: [
      { says: 'Third shelf, seventh from the end. She was my grandfather’s aunt. She sat the examination in her brother’s coat, and she passed, and then she went home and kept pigs.' },
      { says: 'You remembered. Third shelf, seventh from the end. There, now there are two of us who know it.', when: [{ met: 'visitor', days: 1 }] },
    ] }],
    says: [{ who: 'ning', hours: [7, 17], says: 'Today I have to look for them. On other days they are all just here.' }],
    put: [{ id: 'nameJars', model: 'goodsJars', by: 'shelves' }, { id: 'nameTable', model: 'teaTable', by: 'bench' }],
    things: [{ id: 'basin', by: 'shelves', name: 'A basin and a pile of cloths', use: 'Take a cloth', offers: [`${O}:hallOfSmallNames.four`], text: [{ says: ['The water is warm. It has been changed twice already today, and the names have only been begun.'] }] }],
    tasks: [{
      id: `${O}:hallOfSmallNames.four`, title: 'Wash four names', land: O, again: true, when: { hours: [7, 17] },
      asks: ['“With the grain,” says Ning Shoucheng, “and say it when you are done, so that they know who was meant. You need not know anything about them. I do, but I shall not go on.” He goes on a little.'],
      parts: [{ is: 'marks', holding: 'cloth', marks: [at('first', 'Lin Sui. The ink runs a little, and stays.'), at('second', 'Mo Baogen. Under the name, very small: “was good at kites”.'), at('third', 'Hua, and no more than Hua. You say it anyway.'), at('fourth', 'Guan Yushi. He came last in his year. Somebody had to, and the tablet says so with some pride.')], spoilt: { down: 'You have put the cloth down on the floor. He gives you a clean one.' } }],
      end: 'They stand drying on the bench in the sun, four of them, like people waiting for a cart. “They will be good for another year,” he says.',
    }],
  },
  {
    id: 'sheetDay', place: `${O}:palewater`, name: 'All the sheets at once', on: { every: 6, day: 3 },
    says: [
      { who: 'yulan', hours: [6, 18], says: 'There is a dry wind and no dust, and one gets that once in a week. So every frame we have is out. If you sneeze, turn round.' },
      { who: 'jiang', hours: [6, 18], says: 'I run from frame to frame. It is not hard. I was told that it was not hard by somebody sitting down.' },
      { who: 'zhi', hours: [6, 18], says: 'If you stand behind one you can see people’s shadows, and guess who they are. You are easy.' },
      { who: 'pearl', hours: [6, 18], says: 'Mine is the small frame. It has a petal in it. It was a mistake, and now everybody wants one.' },
    ],
    put: [{ id: 'sheetRackA', model: 'dyeRack', by: 'wall' }, { id: 'sheetRackB', model: 'dyeRack', by: 'rule' }],
  },

  // ---- Cloudpiercer
  {
    id: 'highNinth', place: `${C}:secondCup`, name: 'The day for climbing', on: { festival: 'doubleNinth' },
    people: [{ id: 'climber', by: 'platform', name: 'A cheerful man with one shoe', who: 'He has come down.', look: 'youthMale', hours: [8, 19], lines: [
      { says: 'Three thousand steps! Then there was a cloud, and I thought, that will be soft. No, no, I am quite well. Is there any of the yellow wine left?' },
      { says: 'Four thousand! I kept both shoes, and lost the hat. I think that it can be done by losing smaller and smaller things.', when: [{ met: 'climber', days: 1 }] },
    ] }],
    says: [
      { who: 'hui', hours: [8, 19], says: 'On this day everybody goes up something. I send them up full, and I set out the cups for when they come down again. I have never yet had to put one back.' },
      { who: 'ge', hours: [8, 19], says: 'There is a flower in the wine today. It is for a long life. I have had thirty of them, and I feel that I have had a long life.' },
    ],
    put: [{ id: 'ninthTable', model: 'teaTable', by: 'platform' }, { id: 'ninthFlag', model: 'bannerOchre', by: 'board' }],
    things: [{ id: 'yellowCups', by: 'platform', name: 'A row of cups with yellow flowers', use: 'Take the jug', offers: [`${C}:secondCup.yellow`], text: [{ says: ['There are as many cups as went up this morning. The petals have all gone to one side, away from the wind.'] }] }],
    tasks: [{
      id: `${C}:secondCup.yellow`, title: 'For those who are coming down', land: C, again: true, when: { hours: [8, 19] },
      asks: ['“They will say that they nearly did it,” says Host Hui. “You pour. You do not say anything about nearly. When they sit down it is over, and until then it is not.”'],
      parts: [{ is: 'marks', holding: 'jug', marks: [at('first', 'She says that she nearly did it. You pour.'), at('second', 'He does not say anything. He holds the cup in both hands, as one holds a bird.'), at('third', 'This one is laughing so much that you have to wait for the cup to stand still.')], spoilt: { down: 'You set the jug down on a slope. One learns that here. There is another.' } }],
      end: 'They have moved up along the bench to make room for one another, and one of them is showing the others with two fingers how the cloud came. Host Hui counts the cups, and then the people. It comes out.',
    }],
  },
  {
    id: 'stormGuests', place: `${C}:stillrainMonastery`, name: 'Guests for the storm', on: { every: 5, day: 3 },
    people: [{ id: 'shoes', by: 'rail', name: 'A lady holding her shoes', who: 'She has come up from Cloudsaddle for it.', look: 'townswoman', hours: [6, 21], lines: [
      { says: 'My sister says, a storm is a storm. I said, yes, but have you ever looked down the back of one?' },
      { says: 'I brought my sister. She is over there. She has not said anything for an hour, and I am enjoying that as well.', when: [{ met: 'shoes', days: 1 }] },
    ] }],
    says: [
      { who: 'jue', hours: [6, 21], says: 'Shoes there, please, in pairs. One of them always wants to leave them on. We tell him about Brother Wu’s sandal. It came back from Pinegate, with a bill.' },
      { who: 'mu', hours: [6, 21], says: 'I count between the light and the bang. When it is underneath you, the bang is in your feet. I am not supposed to like it as much as I do.' },
    ],
    put: [{ id: 'stormMats', model: 'goodsMat', by: 'rail' }, { id: 'stormTea', model: 'teaTable', by: 'bell' }],
  },
  {
    id: 'ropeWalk', place: `${C}:undercliff`, name: 'The great rope is looked over', on: { every: 10, day: 4 },
    says: [
      { who: 'cao', hours: [6, 18], says: 'At night I do this by myself. Once in ten days I do it by daylight, so that they can all see what they are hanging on. I talk to it. You need not write that down.' },
      { who: 'fei', hours: [8, 16], says: 'With the rope standing still one can hear oneself. The children are terrified. They had no idea that I was saying whole sentences.' },
      { who: 'shitou', hours: [6, 18], says: 'If you find a bad strand you get a sweet. I found two. One of them I had found before.' },
    ],
    put: [{ id: 'walkFlag', model: 'bannerRed', by: 'rope' }, { id: 'walkSacks', model: 'goodsCartSacks', by: 'rope' }],
    things: [{ id: 'ropeRun', by: 'rope', name: 'The rope, standing still', use: 'Run your hand along it', offers: [`${C}:undercliff.strand`], text: [{ says: ['It is brown and warm, and hums even now. People have worn a groove in the cliff beside it, just by looking down.'] }] }],
    tasks: [{
      id: `${C}:undercliff.strand`, title: 'Find the bad strand', land: C, again: true, pay: { stones: 6 }, when: { hours: [6, 18] },
      asks: ['“Shut your eyes,” says Rope Master Cao. “Eyes see a rope. Hands feel the one hair that has had enough. Four lengths, and tell me which.”'],
      parts: [{ is: 'guess', tries: 2, wrong: 'He feels it himself, for a long time. “No,” he says, “this one is only old. So am I. Again.”', among: [
        { id: 'top', label: 'The length by the wheel', tell: 'By the wheel something catches on your thumb, once, like a cat’s tongue.' },
        { id: 'knot', label: 'The length with the old splice', tell: 'At the old splice it is warmer than anywhere else, and a little flat.' },
        { id: 'shade', label: 'The length in the shade', tell: 'In the shade the hum has a second note in it, thinner, and not quite in tune.' },
        { id: 'low', label: 'The lowest length', tell: 'On the lowest length the lay of it goes slack for a finger’s breadth, and then takes hold again.' },
      ] }],
      end: 'He cuts it out, and splices it, and it takes him as long as it takes to drink a pot of tea. Then he puts his whole weight on it over a thousand feet of air. “There,” he says. You are given a sweet.',
    }],
  },

  // ---- Kunlun
  {
    id: 'firstShearing', place: `${K}:douIronWoolClan`, name: 'The great shearing', on: { every: 15, day: 4, season: 'spring' },
    people: [{ id: 'cousin', by: 'pen', name: 'A cousin from Hornfold', who: 'He has come to help, and to look.', look: 'farmer', hours: [6, 18], lines: [
      { says: 'Ours are softer. I would not say so in there. You can also shear ours without a helmet, and I would not say that either.' },
      { says: 'They let me hold a back leg! In my family nobody has been let hold a back leg.', when: [{ met: 'cousin', days: 1 }] },
    ] }],
    says: [
      { who: 'tie', hours: [6, 18], says: 'Sixty by this evening. I do not look at the wool any more, I look at the ears. When both go back at once, one lets go and says something nice.' },
      { who: 'mian', hours: [6, 20], says: 'Do not lean on the bales. There was a clerk who leaned on the bales, and he went home with a pattern on him.' },
    ],
    put: [{ id: 'shearSacks', model: 'goodsCartSacks', by: 'pen' }, { id: 'shearFlag', model: 'bannerRed', by: 'pen' }],
  },
  {
    id: 'trunkRun', place: `${K}:woodThatLiesDown`, name: 'The run of the whole wood', on: { every: 7, day: 4 },
    people: [{ id: 'granny', by: 'trunk', name: 'Somebody’s grandmother', who: 'She has the bell, and the last word.', look: 'oldWoman', hours: [8, 17], lines: [
      { says: 'From the first root to the last crown, and no foot on the ground. I had the best time in this wood for nineteen years. The trees were lower then. So was I.' },
      { says: 'You had a foot on the ground at the fourth. I shall say nothing. I rang the bell, that is all that I am here for.', when: [{ did: `${K}:woodThatLiesDown.whole` }] },
    ] }],
    says: [
      { who: 'dundun', hours: [8, 17], says: 'I go third, because Mantou is second, and he always falls in the same place, and then I know where it is.' },
      { who: 'quezi', hours: [8, 17], says: 'I am the smallest, so I get ten breaths before the others. I only need six. I use the rest for waiting for them.' },
    ],
    put: [{ id: 'runFlagA', model: 'bannerGreen', by: 'trunk' }, { id: 'runFlagB', model: 'bannerRed', by: 'tree' }],
    things: [{ id: 'start', by: 'trunk', name: 'The first root', use: 'Stand on it', offers: [`${K}:woodThatLiesDown.whole`], text: [{ says: ['It has been worn quite flat by people standing on it and thinking better of it.'] }] }],
    tasks: [{
      id: `${K}:woodThatLiesDown.whole`, title: 'From the root to the crown', land: K, again: true, when: { hours: [8, 17] },
      asks: ['Five trunks, one after another, and a bell at the end. The children have gone already. They did not wait to hear whether you were ready, since nobody ever is.'],
      parts: [{ is: 'marks', inOrder: true, within: 60, marks: [{ id: 'root' }, { id: 'second' }, { id: 'third', says: 'Here is where Mantou falls. He waves.' }, { id: 'fourth' }, { id: 'crown' }], spoilt: { fell: 'You are in the moss, and it is very comfortable. Five faces look down at you. Begin again from the root.' } }],
      end: 'You hit the bell with your hand, and then with your head, since there was not much room to stop. “That counts,” says the grandmother. The children discuss it.',
    }],
  },
  {
    id: 'redPaper', place: `${K}:townRamstone`, name: 'Red paper on the great block', on: { festival: 'spring' },
    says: [
      { who: 'mo', hours: [8, 14], says: 'No firecrackers under this cliff. My grandfather let one off, and there is a second cliff over there since. We hit the big block with hammers instead, all at once. It is quite as loud, and it stays where it is.' },
      { who: 'chun', hours: [8, 14], says: 'Red paper on the door, on the jug, on the mule. The mule has eaten his. That is luck too, it is only further in.' },
    ],
    put: [{ id: 'blockFlagA', model: 'bannerRed', by: 'block' }, { id: 'blockLamp', model: 'postLanternRed', by: 'block' }],
  },

  // ---- Fallen Battlefield
  {
    id: 'sweepingDay', place: `${X}:orderOfTheLevelGrave`, name: 'The sweeping', on: { festival: 'qingming' },
    people: [{ id: 'stranger', by: 'field', name: 'A woman who sweeps the wrong row', who: 'Her people lie on the other side.', look: 'townswoman', hours: [7, 17], lines: [
      { says: 'Nobody has come for these. I have done my own already. One has the broom in one’s hand.' },
      { says: 'A man on the far side is doing ours. We have never spoken. This year he waved.', when: [{ met: 'stranger', days: 1 }] },
    ] }],
    says: [
      { who: 'duan', hours: [7, 17], says: 'They come from both sides on these days, and ask us for a broom. We have one kind of broom. That is all that this order has ever had to say.' },
      { who: 'chu', hours: [7, 17], says: 'I make spades. For these days I make brooms. It is the same handle. It is only that what is on the end of it has calmed down.' },
    ],
    put: [{ id: 'sweepJars', model: 'goodsJars', by: 'field' }, { id: 'sweepTable', model: 'teaTable', by: 'gate' }],
    things: [{ id: 'brooms', by: 'field', name: 'Brooms against a wall', use: 'Take one', offers: [`${X}:orderOfTheLevelGrave.sweep`], text: [{ says: ['Forty brooms. The handles are worn at two heights, one for people who lean on them and one for people who do not.'] }] }],
    tasks: [{
      id: `${X}:orderOfTheLevelGrave.sweep`, title: 'Three that nobody came for', land: X, again: true, when: { hours: [7, 17] },
      asks: ['“From the head to the foot,” says Chu Dali, “and round the stone with your hand, where the broom does not get to. Then stop a moment. It need not be long. They are used to waiting.”'],
      parts: [{ is: 'marks', holding: 'broom', marks: [at('left', 'Leaves, and a snail. You put the snail on the wall. It was going there in any case.'), at('middle', 'The stone has only a number. Somebody has laid a plum on it, today.'), at('far', 'There is a hollow in the grass here, as if someone sat beside this one quite often.')], spoilt: { down: 'You have leaned the broom on a stone, and it has fallen over. In this place that is a very loud noise. Take it up again.' } }],
      end: 'You look back along the row from the end of it. They are all alike now. A long way off on the other side somebody straightens up with a hand on their back, and you both pretend to have been looking at the weather.',
    }],
  },
  {
    id: 'quarrelDay', place: `${X}:quarrelsEndFord`, name: 'The day for quarrels', on: { every: 10, day: 6 },
    people: [
      { id: 'plaintiff', by: 'board', name: 'A man with a fence post', who: 'He has brought it along as a witness.', look: 'farmer', hours: [9, 17], lines: [{ says: 'It stood here. Now it stands there. I ask you. It is a hand’s breadth. I have not slept since the harvest.' }, { says: 'I won. We put it back. It is in the way there. I am thinking of asking him to move it.', when: [{ met: 'plaintiff', days: 1 }] }] },
      { id: 'defendant', by: 'board', name: 'A man without a fence post', who: 'He is looking at the river.', look: 'townsman', hours: [9, 17], lines: [{ says: 'I moved it because it was rotten, and I gave him a new one. He never asked me about that. Nobody ever asks me anything, they only tell me what I said.' }, { says: 'He came over with a cake. Now I do not know what to do with my evenings.', when: [{ met: 'defendant', days: 1 }] }] },
    ],
    says: [
      { who: 'gou', hours: [8, 20], says: 'One quarrel at a time, loudest first. Everybody else drinks while they wait. By the time it is their turn half of them have made it up, and still owe me for the drink.' },
      { who: 'shui', hours: [8, 20], says: 'I take both parties over in one boat. I row very slowly in the middle.' },
    ],
    put: [{ id: 'quarrelBench', model: 'stoneBench', by: 'board' }, { id: 'quarrelFlag', model: 'bannerOchre', by: 'board' }],
  },
  {
    id: 'oneCake', place: `${X}:shrineOfBothArmies`, name: 'One cake, cut in two', on: { festival: 'midAutumn' },
    says: [
      { who: 'zhongan', hours: [18, 23], says: 'We bake one. It has to be cut by somebody from one side, and the first piece is chosen by somebody from the other. You never saw a cake cut so straight.' },
      { who: 'qi', hours: [18, 23], says: 'He has given me the piece with the yolk. I shall not eat it at once. I want him to see me not eating it at once.' },
      { who: 'tu', hours: [18, 23], says: 'I gave her the one with the yolk. It is only a yolk. My brother never got to eat one in his life, and I thought, well.' },
    ],
    put: [{ id: 'cakeTable', model: 'teaTable', by: 'altars' }, { id: 'cakeLampA', model: 'postLanternCream', by: 'altars' }, { id: 'cakeLampB', model: 'postLanternCream', by: 'porch' }],
  },
];
