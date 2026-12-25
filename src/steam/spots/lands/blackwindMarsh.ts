// DRAFTS: who and what is found at the new places of the Blackwind Marsh. The owner said yes to them on 25 December 2026, and what ships is written from here. What a place is
// stands in shared/world/places-words.json, and what is done there in tasks/lands/blackwindMarsh.ts.
//
// Two of these were planned for the Ghostlight Fens, the Cold Row and the Other Lampwick. They stand on this land's ground.
import type { Spot } from '../types';

const L = 'blackwindMarsh';
const t = (task: string): string => `${L}:${task}`;

export const BLACKWIND_MARSH_SPOTS: Spot[] = [
  {
    id: `${L}:nineShadeLotusWater`,
    people: [
      {
        id: 'picker', name: 'Shuang Er', who: 'She picks the lotus, in a mask and two pairs of gloves.', look: 'townswoman', hours: [6, 21],
        offers: [t('nineShadeLotusWater.chart'), t('nineShadeLotusWater.pick'), t('nineShadeLotusWater.inner')],
        lines: [
          { says: 'Stand there. No, there. You were downwind of a yellow one.' },
          { says: 'You came back. Put out your tongue. Good. You have no idea what I was looking for, and I shall not tell you.', when: [{ met: 'picker', days: 1 }] },
          { says: 'Your chart is better than mine. You wrote down what the water did. I used to draw the flowers.', when: [{ did: t('nineShadeLotusWater.chart') }] },
          { says: 'You have been in the middle. Well? No, tell me while I work, I have forty to cut before they turn. Nothing? Twenty years I have been going round it, and there is nothing in it?', when: [{ did: t('nineShadeLotusWater.inner') }] },
        ],
        asks: [
          { id: 'mask', ask: 'Ask about the mask', says: 'It is for my nose. It wants to help. It says, what a lovely smell, let us go nearer. The mask is so that we do not have to discuss it.' },
          { id: 'buyers', ask: 'Ask who buys them', says: 'Reedmoor. They ask for the one that acts slowly. I say that all of them act slowly if you are patient with them. Then they give me money, and I go home and wash.' },
          { id: 'raft', ask: 'Ask about the raft', says: 'South-west, where nobody would live. She is there because nobody would live there. Take her toad’s venom, or serpent’s gall. She does not care for cake.' },
          { id: 'gourd', ask: 'Ask whether she drinks it herself', says: 'I did, once. After that I could not smell them, and I could not taste them, and I thought: but then this is only gardening. I went back to the mask.', when: [{ used: `${L}:poisonEatersRaft.antidote` }] },
        ],
      },
    ],
    things: [
      { id: 'punt', name: 'A rotten punt', use: 'Look into it', text: [{ says: ['There is a hand’s breadth of water in it, and a cushion. Shuang Er has painted a line on the inside. While the water is under the line it is a boat.'] }] },
      {
        id: 'stakes', name: 'The white stakes', use: 'Read the nearest',
        text: [
          { says: ['“Outside is work,” it says. “Inside is your own affair.”'] },
          { says: ['The same words are on the back of it, for people on their way out: “Inside was your own affair.” You had not looked round.'], when: [{ did: t('nineShadeLotusWater.inner') }] },
        ],
        seat: 'Nine colours go out one by one behind you. You breathe through your mouth, and do not lean.',
      },
    ],
  },
  {
    id: `${L}:baskingBanks`,
    people: [],
    things: [
      {
        id: 'hide', name: 'A hide in the reeds', use: 'Get in', offers: [t('baskingBanks.day'), t('baskingBanks.barge')],
        text: [
          { says: ['It is just high enough to lie in. From here you see all of the banks, and with luck none of them sees you.', 'On the post somebody has cut a row of strokes. The last one stops half way.'] },
          { says: ['A sun, and a shut eye. It is your own knife. Below it there is a tick now, in another hand.'], when: [{ did: t('baskingBanks.day') }] },
        ],
      },
      { id: 'kingsBank', name: 'The king’s bank', use: 'Look at it from here', text: [{ says: ['It is the highest of them, and gets the light first. The mud is worn into the shape of one crocodile, fourteen paces from the nose to the end.', 'The others lie facing it. When he turns over in his sleep, so do they, from the front row to the back.'] }] },
      { id: 'secondBank', name: 'The second-best bank', use: 'Look at it from here', text: [{ says: ['It is nearly as high as the king’s, and gets nearly as much light, and nobody lies on it. The small ones go round.', 'There is a shape in this one too. The left eye of it must have been on the side away from the king. That may be how he lost the bank. They call him Old Sunken-Eye, where he lives now.'] }] },
      { id: 'bones', name: 'Bones in a neat heap', use: 'Look at them', text: [{ says: ['Deer, pig, goose. One boot. Every bone is clean, and all the long ones lie the same way. It bothers you more than the teeth did.'] }] },
    ],
  },
  {
    id: `${L}:threeChimneys`,
    people: [
      {
        id: 'boy', name: 'Tan Diandian', who: 'He is not living here. He is only looking for something.', look: 'childBoy', hours: [20, 7], offers: [t('threeChimneys.book')],
        lines: [
          { says: 'There is nobody here.' },
          { says: 'You came up without missing the plank. Nobody does that. I missed it, and I was born here.', when: [{ did: t('threeChimneys.smoke') }] },
          { says: 'I am only visiting. My aunt knows. She packed me this. She has packed enough for you as well, she said that you would be thin.', when: [{ chose: t('threeChimneys.book'), as: 'home' }] },
          { says: 'I am on page six. I am taking it slowly. Did you ever notice that the farmer never says thank you to the duck?', when: [{ chose: t('threeChimneys.book'), as: 'stay' }] },
        ],
        asks: [
          { id: 'fire', ask: 'Ask why he lights the fire', says: 'So that there is smoke. When you came home you could always see whose supper was on. Ours was the middle one. I know that nobody is coming. It looked wrong without.', when: [{ did: t('threeChimneys.smoke') }] },
        ],
      },
    ],
    things: [
      {
        id: 'chimneys', name: 'Three chimneys', use: 'Look up at them', offers: [t('threeChimneys.smoke')],
        text: [
          { says: ['There were nine houses. The water took wood and reed and clay, and could do nothing with the brick. On each chimney there is a stork’s nest, and the storks have moved away as well.'] },
          { says: ['By day all three of them are cold. You find that you look at the middle one first.'], when: [{ did: t('threeChimneys.smoke') }] },
          { says: ['Three chimneys, and in the old storks’ nests stand ash cranes, two to a chimney, all of them talking. There is some feeling about the middle one, because it used to be the warm one.', 'He is still holding the stick. She still does not want it.'], when: [{ used: 'emberWastes:ashCraneRookery.leaving' }] },
        ],
      },
      { id: 'school', name: 'The school with floating benches', use: 'Look in at the window', text: [{ says: ['Thirteen benches go slowly round the room. The small ones are in front. Every so often one touches the wall where the board used to be, waits, and goes to the back.'] }] },
      { id: 'thirdChimney', name: 'The third chimney', use: 'Put your arm up it', offers: [t('threeChimneys.register')], hidden: { until: [{ did: t('threeChimneys.book') }], hint: 'A chimney with nobody under it.' }, text: [{ says: ['A brick is loose, up where the damper was. It has been loosened by somebody who took care that it should not look so.'] }, { says: ['The place behind the brick is there, and is as big as a book.'], when: [{ did: t('threeChimneys.register') }] }] },
    ],
  },
  {
    id: `${L}:stubbornHollow`,
    standing: [
      [{ met: 'geng', days: 2 }],
      [{ did: t('stubbornHollow.dyke') }],
      [{ did: t('stubbornHollow.roof') }, { did: t('stubbornHollow.well') }],
      [{ did: t('stubbornHollow.table') }, { met: 'qiu', days: 5 }],
    ],
    people: [
      {
        id: 'geng', name: 'Old Geng', who: 'He keeps the dyke, or it keeps him.', look: 'oldMan', hours: [6, 21], offers: [t('stubbornHollow.dyke')],
        lines: [
          { says: 'Do not come any nearer, unless you have brought clay.' },
          { says: 'My daughter is still looking at the dyke. She has hung up curtains, to see it better.', when: [{ did: t('stubbornHollow.dyke') }] },
          { says: 'It held in the night. I got up to see. There were three of us standing there in our shirts, seeing.', when: [{ standing: 3 }] },
        ],
        asks: [{ id: 'leave', ask: 'Ask why they did not leave', says: 'They told us that in ten years there would be nobody here. That was twelve years ago. After that it was a matter of principle.' }],
      },
      {
        id: 'qiu', name: 'Granny Qiu', who: 'She cooks for all of them on one stove.', look: 'oldWoman', offers: [t('stubbornHollow.table')],
        lines: [
          { says: 'Five bowls, and one for whoever comes. Nobody comes. Sit down, it is getting cold.' },
          { says: 'I have stopped putting out one too many. Now I put out one too few and shout. It is quicker.', when: [{ did: t('stubbornHollow.letter') }] },
          { says: 'You are late. I do not say it to guests.', when: [{ standing: 4 }] },
        ],
      },
      {
        id: 'bing', name: 'Uncle Bing', who: 'He is deaf, and has the roof that talks.', look: 'oldMan', hours: [6, 20], offers: [t('stubbornHollow.roof')],
        lines: [
          { says: 'WHAT? Oh. I thought that you said something.' },
          { says: 'THE MAN NEXT DOOR SINGS. THEY ALL COMPLAIN. I THINK THAT HE IS VERY GOOD.', when: [{ did: t('stubbornHollow.roof') }] },
        ],
      },
      {
        id: 'nian', name: 'Grandfather Nian', who: 'He knows what is in the well.', look: 'oldMan', hours: [6, 21], offers: [t('stubbornHollow.well')],
        lines: [
          { says: 'Three sons, and every one of them cleverer than I am. That is how I lost them. Have you got any?' },
          { says: 'The left one is comfortable. The right one has been down there too long, it has got ideas. I wear it when nobody is coming.', when: [{ did: t('stubbornHollow.well') }] },
          { says: 'Have you learned anything from that spoon? There is no hurry. I gave it sixty-eight years.', when: [{ used: `${L}:stubbornHollow.table` }, { chose: `${L}:stubbornHollow.table`, as: 'stove' }] },
        ],
      },
      {
        id: 'xi', name: 'Granny Xi', who: 'She writes letters, and used to be able to read them.', look: 'oldWoman', hours: [7, 21], offers: [t('stubbornHollow.letter')],
        lines: [
          { says: 'You have a young step, and a heavy bag, and you had fish. Come in.' },
          { says: 'I can hear eleven people. I know which one is which by how they shut a door. He still bangs it.', when: [{ did: t('stubbornHollow.letter') }] },
        ],
      },
    ],
    things: [
      {
        id: 'dog', name: 'The Headman', use: 'Scratch him behind the ear',
        text: [
          { says: ['He is a brown dog. When there were only five of them left they had to choose a headman, and none of the five would vote for another. He was nobody’s second choice.'] },
          { says: ['He gets up, shakes himself, and goes the whole way round the village with you. He stops at each house with a light in it and looks at you, to see whether you have understood.'], when: [{ standing: 3 }] },
        ],
      },
      { id: 'empty', name: 'An empty house', use: 'Look in', text: [{ says: ['It has been swept. All the empty ones are. Granny Qiu does two a week. “It is not for anybody,” she says, if you ask. “It is so that they do not look at me like that.”'] }, { says: ['There are two chairs in it now, and a lamp, and on the table stands a bowl with a cloth over it. “It is not for anybody,” says Granny Qiu, if you ask. The bowl is still warm.'], when: [{ used: `${L}:stubbornHollow.table` }, { chose: `${L}:stubbornHollow.table`, as: 'door' }] }] },
    ],
    changed: [
      { id: 'dykeMended', when: [{ did: t('stubbornHollow.dyke') }] },
      { id: 'smokeFifth', when: [{ did: t('stubbornHollow.dyke') }] },
      { id: 'roofMended', when: [{ did: t('stubbornHollow.roof') }] },
      { id: 'smokeSixth', when: [{ did: t('stubbornHollow.roof') }] },
      { id: 'smokeSeventh', when: [{ did: t('stubbornHollow.letter') }] },
    ],
  },
  {
    id: `${L}:novicesStilts`,
    people: [
      {
        id: 'cook', name: 'Aunt Pei', who: 'She cooks for ninety, and knows which of them do not eat.', look: 'washerwoman', offers: [t('novicesStilts.bunk')],
        lines: [
          { says: 'If you are a prisoner it is the left-hand pot. If you are not, it is the same soup, but you may complain.' },
          { says: 'I heard about the bed. In here everybody hears about a bed.', when: [{ did: t('novicesStilts.bunk') }] },
          { says: 'One bowl fewer. I have told them that I miscounted. I have been miscounting since before Leng Jiu came. They think I am simple.', when: [{ did: t('novicesStilts.friend') }] },
        ],
        asks: [{ id: 'why', ask: 'Ask why she stays', says: 'Somebody has to be here when they find out that they are hungry. The Palace tells them about blood for the whole day. By evening it is mostly about dumplings.' }],
      },
      {
        id: 'leng', name: 'Leng Jiu', who: 'The monitor. He is nineteen, and has the third hall and a bucket.', look: 'swordMale', hours: [6, 4],
        lines: [
          { says: 'Guests walk on the left. There is no reason. I want to see whether they do it.' },
          { says: 'It is always the lamp at the end that goes out first. I only mention it. Somebody might like to see to the oil.', hours: [20, 4] },
          { says: 'I said something to you, the other night. You will have forgotten it. Good.', when: [{ chose: t('novicesStilts.friend'), as: 'talk' }] },
          { says: 'Somebody lit it again. I have been thinking about who. It would have been quicker for her not to.', when: [{ chose: t('novicesStilts.friend'), as: 'lamp' }] },
        ],
      },
      {
        id: 'ningQue', name: 'Ning Que', who: 'A novice in her second year. She has a friend.', look: 'discipleFemale', offers: [t('novicesStilts.friend'), t('novicesStilts.night')],
        lines: [
          { says: 'We are not supposed to talk to guests. We are supposed to be watched talking to them. Smile.' },
          { says: 'She has written. It is a drawing of a cow, with nothing under it. She always said that she would have a cow.', when: [{ did: t('novicesStilts.friend') }] },
          { says: 'The man in the third cell has gone. Nobody has noticed yet. Aunt Pei has been taking the soup there and eating it herself, to give him a few days.', when: [{ did: t('novicesStilts.night') }] },
        ],
        asks: [{ id: 'you', ask: 'Ask why she does not go too', says: 'Who would tell them that I had seen nothing? It has to be somebody they believe. I have been truthful for a year and a half. I have been saving it up.', when: [{ did: t('novicesStilts.friend') }] }],
      },
      {
        id: 'buGao', name: 'Bu Gao', who: 'He feeds the hatchlings, and has nine fingers and no complaints.', look: 'discipleMale', hours: [6, 20], offers: [t('novicesStilts.hatchlings')],
        lines: [
          { says: 'That one is smiling at you. They cannot help it, it is how the face goes. That one means it.' },
          { says: 'Sister looks up when she hears you on the boards. She does not do that for me. I am only the one who brings things.', when: [{ did: t('novicesStilts.hatchlings') }] },
        ],
      },
      {
        id: 'elder', name: 'The elder whose week it is', who: 'There are two of them, and they take turns.', look: 'sectElder', hours: [8, 18],
        lines: [
          { says: 'I have not seen you. It is my week for not seeing people. My colleague sees them.' },
          { says: 'You again. When I was a novice the monitor snored. One always knew where he was. It must be much harder for them with one who is awake.', when: [{ met: 'elder', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'post', name: 'The whipping post', use: 'Look at it', text: [{ says: ['It is worn smooth at the height of a novice’s forehead. Higher up, where only somebody tall would see it, there are nineteen small cuts. The last of them says, “Enough. Leng.”'] }] },
      { id: 'library', name: 'A small library', use: 'Look along the shelf', text: [{ says: ['Forty copies of “On Blood”, all of them clean. One copy of “Common Birds of the Marsh”, which has been read to pieces and sewn together again with red thread.', 'Beside the wren somebody has written: “heard one!!”'] }] },
      { id: 'deck', name: 'The drill deck', use: 'Stand on it', text: [{ says: ['Ninety pairs of feet have made ninety hollows in the planks. They practise when the moon is up. It never shows, in this mist. They are told when it is up.'] }], seat: 'You sit in one of the hollows. It was made by somebody smaller than you.' },
    ],
  },
  {
    id: `${L}:bloodPool`,
    people: [
      {
        id: 'kang', name: 'Kang Shi', who: 'He guards the stair, in his eleventh year.', look: 'swordMale', hours: [6, 22], offers: [t('bloodPool.stair')],
        lines: [
          { says: 'You may look. You may look for as long as you like. I have looked at it for eleven years, and it has never done anything.' },
          { says: 'Your hands are clean. I can tell that you have been washing them. It goes off after a month or so. The washing, I mean.', when: [{ did: t('bloodPool.stair') }] },
          { says: 'I have sent home for my things. I do not know yet whether I am leaving. I wanted to see whether they would fit in one box.', when: [{ chose: t('bloodPool.spring'), as: 'guard' }] },
        ],
        asks: [{ id: 'elder', ask: 'Ask whose house that is', says: 'Elder Hong Lingxi’s. She comes out in the evening and looks at the water, and she does not look at it as I do. I look to see whether it has changed. She looks as though it had promised her something.' }],
      },
      {
        id: 'she', name: 'She Wanying', who: 'She has the wall by the towers, and a cold.', look: 'swordFemale', hours: [18, 7],
        lines: [
          { says: 'Four towers, four lamps, one of me, and not a dry handkerchief in the place. If you have come to steal it, bring your own bucket. Do not stand there. You are in the draught, and then I am.' },
          { says: 'It is you. Good. I need not shout, then. It goes to my ears when I shout.', when: [{ met: 'she', days: 1 }] },
        ],
      },
    ],
    things: [
      { id: 'pool', name: 'The Blood Pool', use: 'Feel for the vein', serves: ['vein'], opens: 'bloodPool', text: [{ says: ['Forty paces of red water inside a ring of wall. It lies as flat as a table. Far down under it something is alive in the rock, and has nothing to do with the colour.', 'You can see the vein from here, yellow in the wall under the waterline, where the ore comes through. It is not the kind that one takes away in a bag.'] }] },
      { id: 'attendants', name: 'Two silent attendants', use: 'Greet them', text: [{ says: ['Both of them bow. They wear red to the chin. One holds towels and the other holds a tray with nothing on it.', 'You ask them what the water is. One lays a finger on her lips. It is the finger with which she had been pointing out that your boot was undone.'] }, { says: ['Both of them bow. This time there is a cup on the tray, and the tea in it is red, and tastes of nails, and does you good.'], when: [{ did: t('bloodPool.spring') }] }] },
      { id: 'wall', name: 'The back of the ring wall', use: 'Walk round it', offers: [t('bloodPool.spring')], text: [{ says: ['Nobody has built anything here, or carved anything, or lit a lamp. When a palace is so proud of the front of a thing, it is worth while to go round.'] }] },
      { id: 'ledge', name: 'A ledge above the water', use: 'Sit down', text: [{ says: ['It is warm to the hand.'] }], seat: 'Your pulse slows until it keeps time with something under the floor. You are fairly sure that it was there first.' },
    ],
  },
  {
    id: `${L}:bloodMoonOutpost`,
    people: [],
    things: [
      { id: 'stake', name: 'The outermost stake', use: 'Read what is scratched on it', offers: [t('bloodMoonOutpost.channel')], text: [{ says: ['Somebody has gone over the letters again and again, as if they had been made to learn it by heart, here, in the cold, until they could.', 'A scout had the same rhyme in his cache on the way to Cinnabar Ford. He had got one line of it wrong. That may be why it was still there.'] }] },
      { id: 'reeds', name: 'Flattened reeds', use: 'Lie down in them', offers: [t('bloodMoonOutpost.guard')], hidden: { until: [{ did: t('bloodMoonOutpost.channel') }] }, text: [{ says: ['You are not the first to have lain here. There is a heap of sunflower husks at about the place where a mouth would be.'] }, { says: ['You know them all by now. The second one limps, the fourth hums, and the fifth is on his way.'], when: [{ did: t('bloodMoonOutpost.guard') }] }] },
      { id: 'gate', name: 'The gate of the Outpost', use: 'Look at the gate', serves: ['dungeon'], opens: 'bloodMoonOutpost', hidden: { until: [{ did: t('bloodMoonOutpost.channel') }], hint: 'Stakes, and mist, and more stakes.' }, text: [{ says: ['Black palings, two towers, and cages along the wall with their doors open. Something is moving in the pool inside, and it is not in a cage at all.'] }] },
    ],
  },
  {
    id: `${L}:eelLanternMarket`,
    people: [
      {
        id: 'judge', name: 'The judge', who: 'She has the boat in the middle, and settles things.', look: 'oldWoman', hours: [20, 5], comes: { oneIn: 4 }, offers: [t('eelLanternMarket.fingers'), t('eelLanternMarket.sell')],
        lines: [
          { says: 'You found us, so somebody told you, or you followed the eel. If somebody told you, I should like his name. I am joking. I have it.' },
          { says: 'Good evening. You are holding your hand quite flat now. It is a pleasure to be greeted.', when: [{ did: t('eelLanternMarket.fingers') }] },
          { says: 'I let him go in the morning. He asked whether he might stay until the evening. It was the first quiet day he had had since he took that calf.', when: [{ chose: t('eelLanternMarket.calf'), as: 'judge' }] },
        ],
        asks: [
          { id: 'cheats', ask: 'Ask how she settles cheating', says: 'I make them change places. Whoever sold it must buy it back, at the price that he asked, and drink it, if it is a drink. We have had very little cheating in the drinks.' },
          { id: 'rival', ask: 'Ask about the market in the Fens', says: 'The dead go to that one, and are said to be very honest. I have never been. Their judge sends me a lamp every year with nothing in it, and I send him an eel.' },
        ],
      },
      {
        id: 'stock', name: 'The woman with the clean jars', who: 'She sells what Reedmoor will not.', look: 'stallholder', hours: [20, 5], comes: { oneIn: 4, with: 'judge' }, serves: ['market'],
        lines: [
          { says: 'Do not lift the lid. If you have to know, it is alive, it is in a bad temper, and it is nine stones.' },
          { says: 'You are back, and you are walking straight. So you did not open it. I like a customer who can read.', when: [{ met: 'stock', days: 1 }] },
        ],
      },
      {
        id: 'traveller', name: 'A merchant in three scarves', who: 'He will not be here next week, and says so.', look: 'merchant', hours: [20, 5], comes: { oneIn: 4, with: 'judge' }, serves: ['merchant'],
        lines: [
          { says: 'All of it was given to me by people who had no further use for it. I did not ask why. I noticed, and I did not ask.' },
          { says: 'I said that I should not be here. I am as surprised as you are.', when: [{ met: 'traveller', days: 1 }] },
        ],
      },
      {
        id: 'dogman', name: 'The man in the last boat', who: 'He has one thing for sale, and a scarf on it.', look: 'farmer', hours: [20, 5], comes: { oneIn: 4, with: 'judge' }, offers: [t('eelLanternMarket.calf')],
        lines: [
          { says: 'Dog.' },
          { says: 'It is a good dog. It gives milk. I mean that it will, later on.', when: [{ met: 'dogman', days: 1 }] },
          { says: 'I am in eels now. One knows where one is with an eel. Not one of them has ever eaten my pillow.', when: [{ did: t('eelLanternMarket.calf') }] },
        ],
      },
      {
        id: 'news', name: 'A voice under an awning', who: 'It sells true news, one piece a visit.', look: 'townsman', hours: [20, 5], comes: { oneIn: 4, with: 'judge' },
        lines: [
          { says: 'True news. It costs you nothing the first time. That ought to have worried you.' },
          { says: 'Was it true? You see. I shall not say that I am never wrong. I say that I have never had to give one back.', when: [{ met: 'news', days: 1 }] },
        ],
        asks: [
          { id: 'first', ask: 'What is true tonight?', says: 'On the Basking Banks they sleep at noon, all of them, the king too. There is a barge behind him. Do not go at any other hour. That is the news. The rest is only advice.' },
          { id: 'second', ask: 'Something else that is true', says: 'You have never felt any wind in this marsh. It is all in one place. Go to the hill in the north-east when the light goes, and hold on to your hat.', when: [{ met: 'news', days: 1 }] },
          { id: 'third', ask: 'One more', says: 'There is a water in the far west that is clear to the bottom. The frogs know the way. Do not listen for them. Listen for where they are not.', when: [{ met: 'news', days: 2 }] },
          { id: 'fourth', ask: 'And the best one?', says: 'There were nine serpents on that stone, and eight of them look to the north. I had walked past it for thirty years before I thought of asking what the ninth one was looking at.', when: [{ met: 'news', days: 3 }] },
        ],
      },
    ],
    things: [
      { id: 'lantern', name: 'A green eel lantern', use: 'Look at it', text: [{ says: ['It is the skin of an eel, blown up like a bladder, with a candle in it. On the nights when it is lit, there is a market. On the others it is a very ugly pole.'] }] },
      { id: 'lastBoat', name: 'The last boat', use: 'Look in', text: [{ says: ['Straw, a bucket, and half a bed. The other half has been eaten.'] }, { says: ['There is a new bed in it, and no calf. The scarf hangs over the end of it, washed.'], when: [{ did: t('eelLanternMarket.calf') }] }] },
    ],
  },
  {
    id: `${L}:tombOfTheNinthSerpent`,
    people: [],
    things: [
      {
        id: 'coil', name: 'A coil of stone in the grass', use: 'Follow it inwards with your foot',
        text: [
          { says: ['On the stele to the north eight serpents look up at the sky. The ninth looks over its shoulder at this islet, where there is nothing. You walk round the coil, and at the middle you are standing on a stair.'] },
          { says: ['The pythons have come back up, and are lying round the coil in the order of their size. They leave you just room enough to go in.'], when: [{ did: t('tombOfTheNinthSerpent.rooms') }] },
        ],
      },
      { id: 'rooms', name: 'Four small rooms', use: 'Look into each of them', offers: [t('tombOfTheNinthSerpent.rooms')], text: [{ says: ['It is a tidy tomb. There is no gold, no spear in the wall, and nothing that falls on you. There is a place to wipe your feet.'] }, { says: ['They are all asleep, one warm, one dark, one quiet, and one with its chin on the step under its own name.'], when: [{ did: t('tombOfTheNinthSerpent.rooms') }] }] },
      { id: 'pool', name: 'A pool like clear glass', use: 'Look down', offers: [t('tombOfTheNinthSerpent.refusal')], hidden: { until: [{ did: t('tombOfTheNinthSerpent.rooms') }], hint: 'A floor, with water standing under it.' }, text: [{ says: ['The bottom of it is written on. It is a round, unhurried hand, for somebody who had no hands.'] }], seat: 'Heaven asked, and was told no, and went on being Heaven. You sit by the water and think of the things that you have said yes to.' },
    ],
  },
  {
    id: `${L}:bogIronDiggings`,
    people: [
      {
        id: 'hong', name: 'Hong Laoda', who: 'The foreman. His hands are red to the wrist, and so were his father’s.', look: 'porter', hours: [6, 20], offers: [t('bogIronDiggings.dig')],
        lines: [
          { says: 'You can look at the pits, and you can fall in the pits. If you fall in, you fill the bucket before you come up.' },
          { says: 'There is a line of rust through my porridge bowl in the shape of a road. I thought of you.', when: [{ did: t('bogIronDiggings.dig') }] },
          { says: 'Somebody told me what you did with the things from the second spit. I shall not say what I think. I would have been a day about it, and you were not.', when: [{ did: t('bogIronDiggings.offerings') }] },
        ],
        asks: [{ id: 'where', ask: 'Ask where the iron goes', says: 'To Kilnrow, in Red Dust. They make it into pots. My father said that he had not dug for forty years for pots. But he ate out of one.' }],
      },
      {
        id: 'tie', name: 'Tie Sanniang', who: 'She smelts it, and listens to it.', look: 'townswoman', hours: [6, 21], offers: [t('bogIronDiggings.nail')],
        lines: [
          { says: 'Shh. It is saying something. No. It was my stomach.' },
          { says: 'You have your nail with you. Everybody does, for the first year. Then you find out one day that you have hung a coat on it.', when: [{ did: t('bogIronDiggings.nail') }] },
        ],
      },
      {
        id: 'zhu', name: 'Little Zhu', who: 'The youngest digger. He finds things.', look: 'farmer', hours: [6, 20], offers: [t('bogIronDiggings.offerings')],
        lines: [
          { says: 'I once found a cow. It was eight hundred years old. It looked at me.' },
          { says: 'I go slower now under the second spit. The foreman has noticed it. He has started to go slower too.', when: [{ did: t('bogIronDiggings.offerings') }] },
        ],
      },
    ],
    things: [
      { id: 'racks', name: 'Drying racks', use: 'Look at the peat', text: [{ says: ['Peat, cut like bread, a thousand slices of it. Whoever cut the end of the fourth row was in love, or had cut his thumb.'] }] },
      { id: 'shelf', name: 'The shelf in the hut', use: 'Look at it', text: [{ says: ['Eight cups, a pack of cards with one card in it, and a jar of something that somebody has labelled “Not for Zhu”.'] }, { says: ['A bowl, a plait, and a wooden sword with the mend to the front. The eight cups have been moved to the window sill.'], when: [{ chose: t('bogIronDiggings.offerings'), as: 'shelf' }] }] },
    ],
  },
  {
    id: `${L}:dryBoot`,
    people: [
      {
        id: 'ke', name: 'Landlord Ke', who: 'He has one leg, and an inn on twenty.', look: 'host', offers: [t('dryBoot.loft')], serves: ['bed', 'teahouse'],
        lines: [
          { says: 'Boots off. I do not mind who you are, or what you have killed. Boots off, and then you can tell me.' },
          { says: 'You turned the odd one. Nobody turns it. I went up afterwards to do it, and it was done.', when: [{ did: t('dryBoot.loft') }] },
          { says: 'There is a fire on your side of the house tonight. You did not ask for it. I am only telling you so that you do not mention it.', when: [{ met: 'ke', days: 4 }] },
        ],
        asks: [
          { id: 'ready', ask: 'Am I ready for the south?', says: 'Stand up. Turn round. No. I say no to everybody the first time. If you are going to go anyway, buy salt, and leave a name with Corporal Lu. If you are not, there are dumplings.' },
          { id: 'again', ask: 'Am I ready now?', says: 'You would come back from the Battlefield, if you walked round what is shining. From the Fens too, if you did not answer anything that knew your name. That is a yes. I do not say it often, I have to go and lie down.', when: [{ realm: 3 }] },
          { id: 'leg', ask: 'Ask about the leg', says: 'It is on the Battlefield. I have had word of it twice.' },
        ],
      },
      {
        id: 'ding', name: 'Widow Ding', who: 'She has the kitchen, and one pair of boots in the loft.', look: 'oldWoman', hours: [5, 23],
        lines: [
          { says: 'Dumplings. There were to be nine each, and then the scholars came. There are six each.' },
          { says: 'I still grease them. You need not look at me like that. It is good leather.', when: [{ chose: t('dryBoot.notebook'), as: 'widow' }] },
          { says: 'They come in and wash up now, all three. Nobody has asked them to. They are terrible at it. I have two plates left.', when: [{ chose: t('dryBoot.notebook'), as: 'scholars' }] },
          { says: 'I know it by heart, so I need not keep taking it out. ‘The soup is not as good as yours.’ He never once said so at home.', when: [{ chose: t('whereTheWindIsBlack.kites'), as: 'boots' }] },
        ],
      },
      {
        id: 'shan', name: 'Madam Shan', who: 'A sergeant’s widow. She has the best chair, and an opinion of the south.', look: 'oldWoman', hours: [8, 23],
        lines: [
          { says: 'Everybody who goes there wants to see where it happened. I can tell you where it happened. It happened in my kitchen, when a boy came to the door with his cap in his hand.' },
          { says: 'You went, and you came back, and you have wiped your feet. Sit here. Not in that one, that one is mine.', when: [{ met: 'shan', days: 2 }] },
        ],
      },
      {
        id: 'dou', name: 'Scholar Dou', who: 'He says that he is a scholar. He has a spade.', look: 'scholar', hours: [18, 9], offers: [t('dryBoot.bones')],
        lines: [
          { says: 'We are making a study of the, of the soil. Mostly of the upper six feet.' },
          { says: 'Our friend here was asked last night what he had wanted to be. He had wanted to be a scholar. Nobody knew where to look.', when: [{ did: t('dryBoot.bones') }] },
          { says: 'A hundred and sixty-four now. We have found nineteen of the people who ought to be told. It is slower than digging.', when: [{ did: t('dryBoot.notebook') }] },
        ],
      },
      {
        id: 'meng', name: 'Scholar Meng', who: 'He really is one. It has not helped him.', look: 'scholar', hours: [18, 9], serves: ['union'],
        lines: [
          { says: 'I do the writing. They do the, the other thing. I also do the crying, on the whole, it is a fair division.' },
          { says: 'You did not tell anybody about us. Or you did. I find that I am glad of it both ways.', when: [{ did: t('dryBoot.notebook') }] },
        ],
      },
      {
        id: 'gan', name: 'Scholar Gan', who: 'The third of them. He carries the bag.', look: 'scholar', hours: [18, 9],
        lines: [
          { says: 'Do you hear it? No, it does not rattle. I wrap them.' },
          { says: 'I have put a new one in for you. It took me the whole day to find it, and you will never get it.', when: [{ did: t('dryBoot.bones') }] },
        ],
      },
      {
        id: 'guard', name: 'Corporal Lu', who: 'He guards the last board before the border.', look: 'guard', hours: [6, 22], serves: ['board'],
        lines: [
          { says: 'That is all the work there is, going south. Read it from the bottom. The top ones have been there the longest, and there is a reason.' },
          { says: 'I keep the board, and I count who goes by. I count them on the way back too. I use two books, so as not to see it on one page.', when: [{ met: 'guard', days: 2 }] },
          { says: 'You are in the second book. I have left the day open. I do not care for an open day in that book, so I look at it rather often.', when: [{ used: `${L}:dryBoot.loft` }] },
        ],
      },
    ],
    things: [
      { id: 'chapel', name: 'A chapel to nobody in particular', use: 'Go in', text: [{ says: ['There is no name over the altar. Landlord Ke could not decide, and then he noticed that people used it all the same. Somebody has left an orange. Somebody else has left half of it.'] }, { says: ['There is still no name over the altar. There is a nail. Somebody has hung a hat on it, and somebody else a horseshoe, and under it is a card in Landlord Ke’s hand: “Mind the nail.” The orange is a new one.'], when: [{ used: `${L}:bogIronDiggings.nail` }] }], seat: 'It is dry, and nobody asks you for anything. Through the wall you can hear the kitchen, and one of the scholars losing an argument.' },
      { id: 'parcels', name: 'Three long parcels', use: 'Look at them', offers: [t('dryBoot.notebook')], hidden: { until: [{ did: t('dryBoot.loft') }, { did: t('dryBoot.bones') }], hint: 'Somebody’s luggage. It is not yours.' }, text: [{ says: ['Oilcloth, and a great deal of string. On each of them hangs a label: “Scrolls. Fragile.” One has fallen over, and it went through the floor.'] }] },
      { id: 'salt', name: 'Salt, by the sack', use: 'Read the board above it', text: [{ says: ['“For the Fens: carry some. For the Battlefield: carry some. For soup: ask Widow Ding.” And below that: “It does not work on anything with a face. K.”'] }] },
    ],
  },
  {
    id: `${L}:clearwaterEye`,
    people: [],
    things: [
      { id: 'islet', name: 'The last islet with a bush on it', use: 'Stand and listen', offers: [t('clearwaterEye.frogs')], text: [{ says: ['There is no boardwalk here, nor even a stake. The black water goes on to the west until the mist has had enough of it.'] }, { says: ['You could walk it with your eyes shut now. In fact that is easier.'], when: [{ did: t('clearwaterEye.frogs') }] }] },
      {
        id: 'eye', name: 'The clear pool', use: 'Look into it', offers: [t('clearwaterEye.sky'), t('clearwaterEye.flask')], hidden: { until: [{ did: t('clearwaterEye.frogs') }], hint: 'Black water, and beyond it more of the same.' },
        text: [
          { says: ['It is twenty paces across and perfectly round, and there is black marsh on every side of it, coming up to the edge and no further. Nothing holds it back that you can see. You put a finger in on either side, and one of them comes out brown.'] },
          { says: ['It is evening in there today, and there are swifts. In the marsh it is not evening, and there has never been a swift.'], when: [{ did: t('clearwaterEye.sky') }] },
        ],
      },
      { id: 'stones', name: 'Nine flat stones', use: 'Choose one', hidden: { until: [{ did: t('clearwaterEye.frogs') }] }, text: [{ says: ['Eight of them are worn in the middle. The ninth is not. You feel that it would be pushing yourself forward, and take the eighth.'] }, { says: ['On the ninth stone stands an empty flask. It has a label, in the hand of somebody who writes a great many labels: “The same again, please, if anybody is going. It need not be soon. Geng, Bittersweet Vale.”', 'Nobody has ever sat on the ninth, so it was a good place to put it.'], when: [{ used: `${L}:clearwaterEye.flask` }] }], seat: 'The stone has been worn to fit somebody rather broader than you. Nobody has left anything behind here, not so much as a name.' },
    ],
  },
  {
    id: `${L}:poisonEatersRaft`,
    people: [
      {
        id: 'mei', name: 'Mei Kushen', who: 'She has swallowed one new poison a year for forty years.', look: 'oldWoman',
        offers: [t('poisonEatersRaft.taster'), t('poisonEatersRaft.antidote'), t('poisonEatersRaft.turn'), t('poisonEatersRaft.year')],
        lines: [
          { says: 'Do not touch the beans, or the railing, or me. The chair is all right. I think that the chair is all right.' },
          { says: 'You came back. That is either affection or a side effect. Sit down, and we shall see whether it wears off.', when: [{ met: 'mei', days: 1 }] },
          { says: 'I have written you down under ‘Present’ so often that I have given you a line of your own.', when: [{ did: t('poisonEatersRaft.taster') }] },
          { says: 'I am still enjoying my year off. I had an egg yesterday. It was only an egg.', when: [{ chose: t('poisonEatersRaft.year'), as: 'rest' }] },
        ],
        asks: [
          { id: 'why', ask: 'Ask why she does it', says: 'My sister ate a mushroom. The healer had a book, and the book said, ‘the effect is not known’. So I began. Now there is a better book. It is very nearly no use to her at all.' },
          { id: 'pupil', ask: 'Ask about her pupil', says: 'She sings bass, and has a shop. She had a friend who used to sit on that corner, with her feet in the water, asking what one could mix with what. They call her the Night Lotus now. I thought at the time that she was being polite.' },
          { id: 'chart', ask: 'Ask what she did with the nine shades', says: 'I have pinned it over my bed. Year 12 was the fourth of those, at noon. I had it down as a bad plum. I owe that plum an apology, and I have told it so.', when: [{ used: `${L}:nineShadeLotusWater.chart` }] },
        ],
      },
    ],
    things: [
      { id: 'beds', name: 'Floating beds of ugly plants', use: 'Read the labels', text: [{ says: ['“Hand goes numb.” “Do not.” “Pretty dreams, no legs.” “Beans.” “I SAID DO NOT.” “Beans, but ask first.”'] }] },
      { id: 'book', name: 'A book of forty years', use: 'Turn the pages', text: [{ says: ['“Year 1. Buttercup. Mouth hurts. Cried.” “Year 9. Grey toad. Could hear my own hair.” “Year 23. Nothing at all for three days, and on the fourth forgot the word for door.” “Year 24. Door.”'] }, { says: ['You turn to the last page. It has your name on it, under “Present”, and the ink has not been blotted. She must have been in a hurry to write it.'], when: [{ did: t('poisonEatersRaft.year') }] }] },
    ],
  },
  {
    id: `${L}:stakeField`,
    people: [
      {
        id: 'huang', name: 'Old Huang', who: 'He was an eel poacher. He is retired, and so is the man who was after him.', look: 'oldMan', hours: [6, 4], offers: [t('stakeField.slow'), t('stakeField.night'), t('stakeField.race')],
        lines: [
          { says: 'I drove in every one of those. They held my nets. Whose eels they held I have forgotten, it was a different time.' },
          { says: 'You came over last night without a splash. The eels have asked who you are.', when: [{ did: t('stakeField.night') }] },
          { says: 'They have a song about you. It has a second verse now, and that one is almost kind.', when: [{ did: t('stakeField.jar') }] },
        ],
        asks: [{ id: 'stilts', ask: 'Ask what else stands on stakes', says: 'The Blood Moon’s novices. They sleep on old piles, and there are cells under the end hall. You walk it just as you walk this. How should I know that? I once lost my way with a sack.', when: [{ did: t('stakeField.night') }] }],
      },
      {
        id: 'tadpole', name: 'Tadpole', who: 'She is eight, and has never fallen in.', look: 'childGirl', hours: [7, 20], offers: [t('stakeField.fast')],
        lines: [
          { says: 'You are quite old. Can you still learn things?' },
          { says: 'I fell in. It was on purpose, I wanted to know what it is like for you.', when: [{ did: t('stakeField.fast') }] },
        ],
      },
      {
        id: 'bigTooth', name: 'Big Tooth', who: 'He has the record with the jar, and a ribbon.', look: 'childBoy', hours: [7, 20], offers: [t('stakeField.jar')],
        lines: [
          { says: 'This is a ribbon. You may look at it.' },
          { says: 'I have cut the ribbon in two. Half a cup, half a ribbon. The other half is not for you. It is for whoever does it without a spill, and that was you.', when: [{ did: t('stakeField.jar') }] },
        ],
      },
      {
        id: 'chives', name: 'Chives', who: 'She looks after the kitten, and the barrel.', look: 'childGirl', hours: [7, 20],
        lines: [
          { says: 'This is Admiral. He has been over four times. He does it asleep.' },
          { says: 'We all said how far you would get. I said the ninth stake. That is good, nobody else gave you more than five.', when: [{ met: 'chives', days: 1 }] },
          { says: 'I said the ninth stake, and you went and did all of them. You might have told me.', when: [{ did: t('stakeField.slow') }] },
        ],
      },
      {
        id: 'sprat', name: 'Sprat', who: 'He laughs first, and falls off things.', look: 'childBoy', hours: [7, 20],
        lines: [
          { says: 'Are you going to do it? Wait. Wait until I am sitting down.' },
          { says: 'Do the one with the arms again. Please. When you went like that.', when: [{ did: t('stakeField.slow') }] },
          { says: 'I can do it as well now. Listen. No, that was a goose. Wait. I have to be sitting down for it.', when: [{ used: `${L}:threeChimneys.book` }, { chose: `${L}:threeChimneys.book`, as: 'stay' }] },
        ],
      },
    ],
    things: [
      { id: 'line', name: 'A drying line', use: 'See whose they are', text: [{ says: ['Four small shirts, all dry. One large pair of trousers, wet. They belong to somebody from Reedmoor, who is sitting behind the hut in a blanket and would rather not be greeted.'] }] },
      { id: 'hut', name: 'The judge’s hut', use: 'Read the wall', text: [{ says: ['The winners of the ninth, in chalk, for thirty years. The names get smaller and smaller, and it is some time before you see that it is only one family.'] }, { says: ['The winners of the ninth, in chalk, for thirty years, and all of them one family.', 'On the side wall it says NOT TOO BAD, and under that there are three more names by now. One of them is ADMIRAL, and has been signed with a paw.'], when: [{ used: `${L}:stakeField.jar` }] }] },
    ],
  },
  {
    id: `${L}:ferrymensRopeShrine`,
    people: [
      {
        id: 'shu', name: 'Shu Kuan', who: 'The eldest ferryman. He keeps the ropes.', look: 'fisherman', hours: [6, 22], offers: [t('ferrymensRopeShrine.knot')], serves: ['ferry'],
        lines: [
          { says: 'Sit in the middle, and keep your hands inside. If the rope creaks, let it creak. If I creak, that is the knee.' },
          { says: 'I looked at your knot this morning. It is holding. I would have tied it lower down, but it is holding.', when: [{ did: t('ferrymensRopeShrine.knot') }] },
        ],
        asks: [
          { id: 'mu', ask: 'Ask why Mu Chengfeng has no rope', says: 'He was here one winter. The Ferryman of the Black Water, they call him. I made him a rope, and he gave it back. He said that it was too early, or else too late. I did not like to ask which of the two.' },
          { id: 'serpents', ask: 'Ask about the carved serpent', says: 'My people leave milk for it. Eight went up to be dragons, and send us floods. One of them stayed here and minded the eels. You tell me whom you would give milk to.' },
        ],
      },
      {
        id: 'bigHe', name: 'Big He', who: 'He pulls, and does not talk while he does it.', look: 'fisherman', hours: [5, 21], offers: [t('ferrymensRopeShrine.pull')],
        lines: [
          { says: 'In or out. Mind the duck.' },
          { says: 'You did not talk. My wife came to look at you, because I had told her that somebody did not talk.', when: [{ did: t('ferrymensRopeShrine.pull') }] },
        ],
      },
      {
        id: 'hu', name: 'Hu Jie', who: 'He splices, and has been married four times.', look: 'fisherman', hours: [6, 20], offers: [t('ferrymensRopeShrine.splice')],
        lines: [
          { says: 'Give me your bootlace a moment. No. I cannot leave it like that. Sit down.' },
          { says: 'Yours is over the middle. In a high wind, if we ever had one, that would be the one that everybody was thinking of.', when: [{ did: t('ferrymensRopeShrine.splice') }] },
        ],
      },
      {
        id: 'shen', name: 'Little Shen', who: 'He is the youngest, so he has the nights.', look: 'fisherman', hours: [20, 6], offers: [t('ferrymensRopeShrine.night')],
        lines: [
          { says: 'I am not alone. I only look it.' },
          { says: 'Oh, it is you. One moment, I was just telling them who you are.', when: [{ did: t('ferrymensRopeShrine.night') }] },
        ],
      },
    ],
    things: [
      { id: 'ropes', name: 'Forty old ropes', use: 'Look at the knots', text: [{ says: ['One for each of them. This one smells of tobacco. This one has a child’s sock tied into it. This one has been cut through, and spliced, and there is a story about that which they tell you all three at once, in three different ways.', 'One hook is empty, and it has been polished.'] }, { says: ['One of the knots is yours. Beside it there is another one, which was not there yesterday, and you do not know the hand.'], when: [{ did: t('ferrymensRopeShrine.knot') }] }, { says: ['One for each of them, and one that is only a hand long, tied to the last. It has a label: “From a winch. Never crossed anything, and stopped in time.” The ferrymen tell you the story of it now, all three at once, in three different ways.', 'One hook is empty, and it has been polished.'], when: [{ used: 'kunlun:nightWinch.choose' }, { chose: 'kunlun:nightWinch.choose', as: 'cut' }] }] },
      { id: 'step', name: 'The step of the shrine', use: 'Sit down', text: [{ says: ['A saucer of milk stands on it. Something has been at it, and it was not a cat. The wet goes off down the step in one long line, without any feet.'] }], seat: 'The rope creaks as the boat goes over, and creaks as it comes back. You breathe with it, and the river goes by underneath.' },
    ],
  },
  {
    id: `${L}:whereTheWindIsBlack`,
    people: [
      {
        id: 'lin', name: 'Hua Yuan', who: 'He makes kites, in a land without any wind.', look: 'townsman', hours: [15, 21], comes: { oneIn: 2 }, offers: [t('whereTheWindIsBlack.kites')],
        lines: [
          { says: 'I sell four a year. People here buy them to hang on a wall. I tell them about this hill, and they look at me very kindly.' },
          { says: 'You felt it. You have it in your hair. Do not brush it out before you have shown somebody.', when: [{ did: t('whereTheWindIsBlack.gust') }] },
          { says: 'I have made another patched one, in case that one comes back and wants to know where everybody went.', when: [{ chose: t('whereTheWindIsBlack.kites'), as: 'kite' }] },
        ],
      },
    ],
    things: [
      { id: 'reeds', name: 'Reeds, all combed one way', use: 'Stand among them', offers: [t('whereTheWindIsBlack.gust')], text: [{ says: ['They lie flat and point to the north, like the hair of somebody who has been told to look nice. You wet a finger and hold it up. It gets cold on no side at all.'] }], seat: 'You sit with your back to the south. After a while you turn up your collar. There is no wind at all. You leave it up.' },
      { id: 'ash', name: 'Black dust under a stone', use: 'Rub it between your fingers', text: [{ says: ['It is ash. There is iron in it, and thread, and something that was once painted blue. Somebody’s whole camp has come over this hill, a pinch at a time.'] }] },
    ],
  },
  {
    id: `${L}:quietLoomHouse`,
    standing: [
      [{ met: 'baosi', days: 1 }],
      [{ did: t('quietLoomHouse.signs') }],
      [{ did: t('quietLoomHouse.spiders') }, { did: t('quietLoomHouse.weave') }],
      [{ did: t('quietLoomHouse.cousin') }],
    ],
    people: [
      {
        id: 'baosi', name: 'Yin Baosi', who: 'The eldest. She talks only outside the gate, and not much there.', look: 'oldWoman', offers: [t('quietLoomHouse.signs'), t('quietLoomHouse.weave'), t('quietLoomHouse.cousin')],
        lines: [
          { says: 'You may stay in the guest room, and you may look. If you must cough, there is a jar for it.' },
          { says: 'You sent the child to bed. She asked me in the morning whether you were a deaf person. I took it as praise, and so may you.', when: [{ did: t('quietLoomHouse.signs') }] },
          { says: 'A heron stands on one leg, and has a second, for emergencies. That girl drew a third. I have been laughing at it in the evenings.', when: [{ chose: t('quietLoomHouse.cousin'), as: 'ruo' }] },
          { says: 'In this house you are a quiet person. I do not think that you know what we call the others.', when: [{ standing: 4 }] },
        ],
        asks: [{ id: 'frames', ask: 'Ask who makes the looms', says: 'The frames come from Whistling Canes. They hum a little. The first week we have to teach them not to.' }, { id: 'scarf', ask: 'Ask about the scarf', says: 'We have tried it for three nights, all four of us. It cannot be done with silk. It seems that they use weather. I have written to them. It is a letter of four words, and I am thinking of taking one out.', when: [{ used: 'cloudpiercer:quSilkCourt.loom' }] }],
      },
      {
        id: 'lan', name: 'Yin Lan', who: 'She has the spiders, and may talk up there.', look: 'youthFemale', offers: [t('quietLoomHouse.spiders')],
        lines: [
          { says: 'You can speak up here, they like it, they like a low voice, they cannot stand whistling, are you a whistler? You look like one. Mind the Old Lady.' },
          { says: 'She gave you a MOTH! I told everybody. I had to do it with my hands, so it took all through supper.', when: [{ did: t('quietLoomHouse.spiders') }] },
        ],
      },
      {
        id: 'ruo', name: 'Yin Ruo', who: 'She weaves at the window, and goes to Reedmoor on market days.', look: 'youthFemale', hours: [7, 21],
        lines: [
          { says: '“…” She lifts a hand from the loom, flat, for good day, and puts it back before the thread has noticed.' },
          { says: 'She comes out as far as the gate to say it aloud. “She slept through last night. The whole night. I sat up to listen to it.”', when: [{ chose: t('quietLoomHouse.cousin'), as: 'cough' }] },
          { says: 'She holds up two fingers, and then, after thinking about it, a third, and looks at you quite steadily. “Herons,” she says, and goes in.', when: [{ chose: t('quietLoomHouse.cousin'), as: 'nobody' }] },
        ],
      },
      {
        id: 'qiao', name: 'Yin Qiao', who: 'She has the dye vat, and the blue arms.', look: 'youthFemale', hours: [6, 20],
        lines: [
          { says: 'Out here I may talk, but I am holding my breath. It is the vat. Ask me something short.' },
          { says: 'They thought that it was me, because I am left-handed. I am blue. If I had touched that gate you would see it from the road.', when: [{ did: t('quietLoomHouse.cousin') }] },
        ],
      },
    ],
    things: [
      { id: 'loom', name: 'The empty loom', use: 'Look at it', text: [{ says: ['It has a cushion with a dip in it. Nobody tells you whose it was. One of them lays a hand on the frame each time she goes past.'] }, { says: ['Somebody has set it up again. The first two rows are done, and then it stops, in the middle, where you would sit.'], when: [{ did: t('quietLoomHouse.weave') }] }] },
      { id: 'cloth', name: 'A bolt with herons on it', use: 'Look at it closely', text: [{ says: ['They are grey on grey. You see nothing, and then you walk past, and all of them fly up.'] }] },
    ],
  },
  {
    id: `${L}:boatWithNoOars`,
    people: [
      {
        id: 'sleeper', name: 'The man under the hat', who: 'He is asleep.', look: 'fisherman', hours: [3, 6], offers: [t('boatWithNoOars.first'), t('boatWithNoOars.second'), t('boatWithNoOars.third')],
        lines: [
          { says: 'Mm. No. The other shoe.' },
          { says: 'Tell her that I am on my way.', when: [{ did: t('boatWithNoOars.first') }] },
          { says: 'It was you with the cold feet.', when: [{ did: t('boatWithNoOars.second') }] },
          { says: 'Sit down, sit down. You know where everything is.', when: [{ did: t('boatWithNoOars.third') }] },
        ],
      },
    ],
    things: [
      { id: 'grass', name: 'Grass, pressed flat', use: 'Look at it', text: [{ says: ['Something long and narrow has been lying here at the edge of the water, and not long ago, for the grass is only now getting up. It is quite dry underneath. There are no footprints, going or coming.'] }, { says: ['It is the shape of the boat, down to the dent where he has his elbow. Whatever goes on here goes on before it is light.'], when: [{ did: t('boatWithNoOars.first') }] }] },
    ],
  },
  {
    id: `${L}:coldRow`,
    standing: [
      [{ met: 'qi', days: 1 }],
      [{ did: t('coldRow.contracts') }],
      [{ did: t('coldRow.wash') }, { did: t('coldRow.ending') }],
      [{ did: t('coldRow.ninth') }],
    ],
    people: [
      {
        id: 'qi', name: 'Qi Wen', who: 'He keeps the contracts, and keeps to them.', look: 'townsman', hours: [7, 21], offers: [t('coldRow.contracts')],
        lines: [
          { says: 'Visitors by day, and the caves are not a sight. If you have come from the Order of the Level Grave, the nails for your notice are in that box.' },
          { says: 'You read them, and then you did not say anything clever. I have written that down.', when: [{ did: t('coldRow.contracts') }] },
          { says: 'There is a number in it now. I wrote it myself, with him standing next to me. It was a nought.', when: [{ chose: t('coldRow.ninth'), as: 'tell' }] },
          { says: 'Master Hai has asked me for a mason. He has not said what for. I have sent the one who does names.', when: [{ chose: t('coldRow.ninth'), as: 'him' }] },
        ],
        asks: [
          { id: 'order', ask: 'Ask about the Order of the Level Grave', says: 'They say that nobody may own the dead. We say so too, in the first clause. They have never read as far as the first clause.' },
          { id: 'lamp', ask: 'Ask what the Row lives on', says: 'We make things for the Market of the Snuffed Lamp. Patient things: rope, nets, beads. Work that nobody living will sit still for.' },
        ],
      },
      {
        id: 'bo', name: 'Auntie Mi', who: 'She washes them, and knows each by the hands.', look: 'townswoman', hours: [5, 19], offers: [t('coldRow.wash')],
        lines: [
          { says: 'Wipe your feet. They have just done the floor.' },
          { says: 'The baker was looking at his hands this morning. No, he was not. But I stopped, and waited until he had finished.', when: [{ did: t('coldRow.wash') }] },
        ],
      },
      {
        id: 'ji', name: 'Old Ji', who: 'He is the chaplain. He says the three words.', look: 'oldMan', hours: [6, 22], offers: [t('coldRow.ending')],
        lines: [
          { says: 'I have said it three hundred and six times. I still practise it in the mornings. One can say it wrong.' },
          { says: 'You stood in the right place. Behind him, and a little to the side, so that there was room to go.', when: [{ did: t('coldRow.ending') }] },
        ],
      },
      {
        id: 'hai', name: 'Master Hai', who: 'The oldest hand on the Row. He has the ninth cave.', look: 'oldMan', hours: [8, 17],
        lines: [
          { says: 'You will excuse me. I am expected at supper.' },
          { says: 'I made one bowl of rice last night. Then I made another. It takes the hands longer. You need not have come, and I see that you did.', when: [{ chose: t('coldRow.ninth'), as: 'him' }] },
          { says: 'They sat outside until it got light, all of them. Nobody said that I was wrong. Old Ji had brought a blanket for her.', when: [{ chose: t('coldRow.ninth'), as: 'tell' }] },
          { says: 'You will excuse me. Somebody did not let the curtain fall quite as I do. It was you? Then you know. She thought that it was a draught. I am expected at supper.', when: [{ chose: t('coldRow.ninth'), as: 'leave' }] },
        ],
      },
    ],
    things: [
      { id: 'blank', name: 'A contract with no number in it', use: 'Look at it again', offers: [t('coldRow.ninth')], hidden: { until: [{ did: t('coldRow.ending') }], hint: 'Four hundred contracts, in order of the year.' }, text: [{ says: ['Under “Reason” it says, “He asked me.” The hand is unsteady. The witness has signed three times, as though he had been practising.'] }] },
      { id: 'graves', name: 'The graves behind the hill', use: 'Walk along them', text: [{ says: ['Three hundred and six stones. Not one of them has a weed on it. Behind the last lies a spade, and beside it a pair of gloves, to be ready.'] }, { says: ['Three hundred and seven. “Qiu Da. He mended the road to Lampwick.” There is a loose stone on his path, and somebody has left it there for him.'], when: [{ did: t('coldRow.ending') }] }] },
      { id: 'bench', name: 'A bench in the chapel', use: 'Sit down', text: [{ says: ['It is long enough for all of them. Half of it is worn, and half of it is only clean.'] }], seat: 'It is very still. You notice after a time that you are the only one on this bench who is breathing, and that nobody holds it against you.' },
    ],
  },
  {
    id: `${L}:otherLampwick`,
    people: [
      {
        id: 'wei', name: 'Grandfather Wei', who: 'He comes from Lampwick on still nights, and does not say why.', look: 'oldMan', hours: [19, 5], offers: [t('otherLampwick.count')],
        lines: [
          { says: 'It is a good place for the knees. I come for the knees.' },
          { says: 'You did not ask me about it. You asked how many. That was kindly done.', when: [{ did: t('otherLampwick.count') }] },
          { says: 'I slept last night, in a bed, with the lamp out. I had forgotten that one side of it is mine.', when: [{ chose: t('otherLampwick.window'), as: 'out' }] },
          { says: 'She waved. No, not over there. Huilan told me. You saw it, from the boat. What was she wearing? No. Do not tell me. The green.', when: [{ chose: t('otherLampwick.window'), as: 'row' }] },
        ],
      },
      {
        id: 'huilan', name: 'Wei Huilan', who: 'She brings his coat, and stays.', look: 'townswoman', hours: [20, 5], offers: [t('otherLampwick.window')],
        lines: [
          { says: 'He tells people that it is for his knees. I tell them that I am here for his coat. We have never once asked each other.' },
          { says: 'He talks about her now. She sang flat, did you know? I thought I had made that up.', when: [{ did: t('otherLampwick.window') }] },
        ],
      },
    ],
    things: [
      { id: 'bench', name: 'A stone bench by the water', use: 'Sit down', text: [{ says: ['It has two dips in it, one deep and one beginning.'] }], seat: 'The lamps over there are quite steady. A lamp in water ought to shake a little. You throw in a pebble, and they do not.' },
      { id: 'shore', name: 'The other town', use: 'Look across', text: [{ says: ['On most nights it is only mist. When it is quite still there are roofs in it, and stairs, and a washing line, and it is all as it is in Lampwick, down to the shirt.'] }, { says: ['You look for the third from the bridge before you have looked at anything else. So does everybody who has ever been told.'], when: [{ did: t('otherLampwick.count') }] }] },
    ],
  },
];
