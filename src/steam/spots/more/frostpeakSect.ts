// DRAFTS: the second layer of the monastery of Heavenly Thunder and of Frostpeak's settlements (docs/world-plan/improve/HOW.md).
// Nothing of the game may import this file. The rest of the land is in frostpeak.ts.
import type { More } from '../../works/types';
import type { Mark } from '../../tasks/types';

const L = 'frostpeak';
const at = (id: string, says: string, after?: number): Mark => ({ id, says, ...(after ? { after } : {}) });
const FOOT = `${L}:thunderFoot`, CELLS = `${L}:thunderCells`, IRON = `${L}:thunderIron`, BELLS = `${L}:thunderBells`, GARDEN = `${L}:thunderGarden`, ABBOT = `${L}:thunderAbbot`, RODS = `${L}:thunderRods`;
const HOLD = `${L}:townFrostmarch`, PINE = `${L}:townPinewatch`, COLD = `${L}:townColdforge`, WARM = `${L}:townWarmwater`, MELT = `${L}:townSnowmelt`;
const SECT = 'heavenlyThunder';
const BREATH = `${FOOT}.breath`, WOOD = `${PINE}.wood`, STONES = 'azureFoothills:witheredBoneGate.stances', NINE = 'soulValley:ninefoldArrayField.ninefold';

export const MORE: More[] = [
  // ---- 153 The Foot of the Nine Hundred
  {
    id: FOOT,
    topics: [{ id: BREATH, place: FOOT, name: 'How a stair is breathed', says: 'In for two, and out for three. The third is for the stair.' }],
    people: {
      maliang: {
        offers: [`${FOOT}.glass`, `${FOOT}.breath`],
        works: [{ is: 'ride', line: `${FOOT}.chair` }],
        lines: [{ says: 'I go up without anybody now and then. On my day off. I do not tell them that it is my day off. I say that I am testing the bench.', when: [{ did: `${FOOT}.glass` }] }],
        asks: [{ id: 'where', ask: 'What is where, up there?', says: 'First the cells, where the small ones are, and the kitchen. Left of that somebody is being hit: the Iron Hall. Right, and you will hear it: the bells. Then the garden, and you go round it, never through it. Then the abbot. And right at the top the rods, and there you go nowhere without being asked.' }],
      },
      shulan: { offers: [`${FOOT}.who`], asks: [{ id: 'tomorrow', ask: 'Who has been going up tomorrow?', says: 'Mr Fei. Since the thaw. He has his boots on every morning, and then it looks like snow. He has mended my roof meanwhile, and my gutter, and he does the breakfasts. I have not asked him whether he would like to stay. I am afraid that he would think that he had to go up first.' }] },
    },
    newThings: [{ id: 'sign', by: 'steps', name: 'The board at the gate', use: 'Read the way', text: [
      { says: ['“CELLS, KITCHEN, BOOKS: straight on. IRON HALL: left, and say thank you. BELLS: follow the noise. GARDEN: go round. ABBOT: he is generally in. RODS: no. (Third rank and above: yes, but tell Brother Chen Mo.)”', 'Below that hangs a list of times in Porter Ma Liang’s writing. It is headed “NOT A LIST OF TIMES”.'] },
      { says: ['“CELLS, IRON HALL, BELLS, GARDEN, ABBOT, RODS.” Under “RODS: no” somebody has written your name, and “may”.', 'Below that hangs the list that is not a list of times.'], when: [{ sect: SECT }, { sectRank: 3 }] },
    ] }],
    rides: [{ id: `${FOOT}.chair`, place: FOOT, name: 'The chair on his back', by: 'basket', says: '“You sit facing backwards,” says Porter Ma Liang. “So you see where you have been, and I see where we are going. It has kept a good many people from getting off.”', stops: [
      { place: CELLS, name: 'Up to the cells' }, { place: BELLS, name: 'Up to the bells' }, { place: GARDEN, name: 'Up to the garden' }, { place: ABBOT, name: 'Up to the abbot’s court' },
    ], fare: 2, hours: [6, 18], talk: [
      '“Two hundred,” he says. “Here they stop talking.” You had just been going to say something.', '“Do you see the bench?” he says. “I put that there. I have never sat on it.”', 'A monk of seventy goes by. He nods to you, on your chair, very kindly. It is the worst moment of the day.',
      '“I had a man in it once who weighed nothing at all,” he says. “I got to the top, and he had got off at six hundred, to walk. He had not liked to say.”', '“In for two,” he says, “and out for three.” After that he does not talk any more, and you find that you are doing it too, sitting down.',
    ] }],
    tasks: [
      {
        id: `${FOOT}.breath`, title: 'In for two, and out for three', land: L, gives: { topic: BREATH }, when: { hours: [5, 20] },
        asks: ['“You breathe like somebody who is running away,” says Porter Ma Liang. “It is the first thing that they teach the small ones up there, and nobody teaches it to anybody else, and then I have to carry them. Come here. We shall do ten steps. Only ten.”'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('gate', 'You stand. That is all. You notice how much you have been doing in order to stand.'), { id: 'step5', after: 8, says: 'In, on two steps. Out, on three. Now you are half a step out, and it bothers you. “Good,” he says. “It is meant to. It keeps you from counting the others.”' }, { id: 'step10', after: 8, says: 'Ten. You had been going to go on.' }], spoilt: { puffed: 'You did all ten in one breath. “Yes,” says Porter Ma Liang. “And the other eight hundred and ninety?” From the bottom.' } },
          { is: 'solve', says: '“And at the top you do not sit down,” he says. “First you stand, then you let your arms hang. Then you drink, and only as much as a sparrow would. And then you may be proud.”', right: ['stand', 'arms', 'drink', 'proud'], wrong: '“That is how one is sick on the abbot,” says Porter Ma Liang. He says it as a man who has seen it.', turns: [{ id: 'proud', label: 'Be proud' }, { id: 'drink', label: 'Drink a mouthful' }, { id: 'lie', label: 'Lie down flat' }, { id: 'arms', label: 'Let your arms hang' }, { id: 'stand', label: 'Stand still' }] },
        ],
        end: 'You go through the rest of the day like that, on the flat, in for two and out for three. By evening you have been overtaken by nobody, and are not tired.',
      },
      {
        id: `${FOOT}.glass`, title: 'The bench he put there', land: L, gives: { body: true }, when: { hours: [6, 18], done: [`${FOOT}.run`] },
        asks: ['“Do you see the bench?” Porter Ma Liang says to everybody whom he carries. “I put that there. I have never sat on it.” He says it facing the mountain, so nobody has ever seen his face. The chair is standing by the steps, and he has gone in for his tea. It would fit you. The straps have only been let out for somebody broader.'],
        parts: [
          { is: 'marks', inOrder: true, says: 'Get him up as far as the bench. He weighs more than a pilgrim. He has an opinion.', marks: [
            at('gate', '“No,” says Porter Ma Liang. “Out of the question. What would people say.” He has sat down in it, to show you how absurd it would look.'),
            at('first', '“In for two,” he says behind you, facing the wrong way. “Out for three. You are leaning. I never lean.” Then he does not say anything for ninety steps, and you suppose that he is looking at where he has been.', 8),
            at('bench', 'You turn round, and let him down in front of it. He stands there. He takes off his hat to it.', 10),
          ], spoilt: { tipped: 'He leaned out to look at something. You both sit on the step. “I have told people about that for thirty years,” says Porter Ma Liang. “I did not know that it was so interesting.” From the gate, once more.' } },
          { is: 'choose', says: 'He sits. It creaks a little, on one side. The whole valley is in front of him, and he has carried nine thousand people past it.', options: [
            { id: 'quiet', label: 'Sit down beside him, and say nothing', says: 'You sit. The bench has been worn into two shapes by six hundred years of people, no, by thirty: he only put it there when he was young. “That one is higher,” he says, about a mountain. He had always thought it was the other.' },
            { id: 'pilgrim', label: 'Tell him that he may talk now', says: '“They always do stop talking, by here,” he says. “I thought that it was the breath.” He looks for a while longer. “It is not the breath,” he says.' },
            { id: 'carry', label: 'Leave him there, and take the next pilgrim', says: 'A lady is waiting at the gate with a hatbox. You take her up. She is no lighter for having paid. As you go by the bench she nods to the man on it, very kindly, and he holds on to his hat, and laughs until he has to put his feet up.' },
          ] },
        ],
        end: 'He carries the chair down himself. He would not hear of anything else. In the evening there is a cushion on the bench, tied on with porter’s knots, and he says that he knows nothing about it.',
      },
      {
        id: `${FOOT}.who`, title: 'Four people on the first step', land: L, again: true, pay: { itemId: 'steamed_spirit_rice' }, when: { hours: [7, 17] },
        asks: ['“There are four of them sitting there,” says Innkeeper Hou Shulan at the window. “Three only want to be left alone, and one wants help, and he is not going to say so. I always go to the wrong one. Then I get told about their mother.”'],
        parts: [{ is: 'guess', tries: 2, says: 'You go past them once, slowly, as if you had lost something. To whom do you go back?', wrong: 'You are told about their mother. She sounds like a remarkable woman. It takes a quarter of an hour.', among: [
          { id: 'bag', label: 'The woman with the big bag', tell: 'The big bag has been packed, and unpacked, and packed again. She is looking at the first step and then at the bag, and moving her lips, as when one does a sum that will not come out.' }, { id: 'boots', label: 'The man who is lacing his boots', tell: 'The boots are laced already. He undoes the knot, and does it up again. His hands are quite blue.' },
          { id: 'boy', label: 'The boy with the lantern', tell: 'He holds his lantern up at each person who comes down, and looks into their face, and puts it down again.' }, { id: 'old', label: 'The old man with the brick', tell: 'The old man has his brick on his knees, and both hands on it. He has got up twice. Each time he has looked round to see whether anybody saw that he could not.' },
        ] }],
        end: 'It was not much. It took ten minutes, and you did not have to go up a single step. “Which was it?” says the innkeeper. You tell her. “I should have gone to the other one,” she says.',
        later: { ends: ['He says thank you to the step, so as not to have to say it to you.', 'It was the shoe. There was a stone in it. There had been a stone in it since Pinewatch.', 'You walk the first hundred with them, and then they have got the way of it, and forget that you were there.'] },
      },
    ],
  },

  // ---- 154 The Novices’ Court
  {
    id: CELLS,
    people: {
      deng: {
        works: [{ is: 'judge', eye: `${CELLS}.verses` }, { is: 'contest', contest: `${CELLS}.exam`, when: [{ did: `${CELLS}.day` }] }],
        lines: [{ says: 'I passed! I left out four lines, and the examiner had fallen asleep during two of them. That is only two lines each.', when: [{ did: `${CELLS}.day` }, { eye: `${CELLS}.verses`, of: 2 }] }],
      },
      pao: { offers: [`${CELLS}.buckets`], works: [{ is: 'supply', house: `${CELLS}.kitchen` }] },
    },
    newPeople: [{
      id: 'shelves', by: 'wall', name: 'Sister Moyan', who: 'She minds the books. She has read them all, and is waiting for somebody else to have done so.', look: 'staffFemale', hours: [6, 20], lines: [
        { says: 'You may take one away, and you may bring it back. If you have spilt something on it, tell me what it was. I put it on the card. People like to know what others were eating.' },
        { says: 'You can read the old hand! Then you are the second. The first is Brother Wuyan. He sends me notes on the text, under the door, and they are very rude about the commentator.', when: [{ studied: `${CELLS}.under` }] },
      ], asks: [
        { id: 'script', ask: 'Show her how the convent writes it', says: '“With the tail to the left?” says Sister Moyan. She looks from your paper to the book with the holes in it. She has stopped breathing. “Then that is not ‘thunder’,” she says. “All the way through. That is ‘guest’.” She sits down. “‘One does not resist the guest,’” she reads. “Oh, that is quite a different monastery.”', when: [{ knows: 'ghostlightFens:conventOfWrittenNames.script' }] },
        { id: 'notes', ask: 'Tell her about the library with a rope', says: '“They pull the books UP?” says Sister Moyan. “In a basket? And who writes the notes in the margins?” You say that everybody does. She closes her eyes. “I have a pencil,” she says. “I have had it for thirty years. I have never once.” She looks at the shelf in a new way.', when: [{ knows: 'kunlun:ropeBasketLibrary.notes' }] },
      ],
    }],
    newThings: [
      { id: 'shelf', by: 'wall', name: 'The room over the bath house', use: 'Go along the shelves', works: [{ is: 'library', library: `${CELLS}.books` }], text: [{ says: ['It is over the bath house because that is where it is warm, and dry, up to a point. The books on the lowest shelf have a wave in them. Nobody is allowed to talk, and now and then somebody below sings.'] }], seat: 'The floor is warm under you. You read the same line four times, and it is better each time.' },
      { id: 'mats', by: 'cell', name: 'Forty small mats', use: 'Take one', offers: [`${CELLS}.hour`], text: [{ says: ['They lie in rows, and each is the size of a person who is still growing. Two have been moved so that they touch. On one is a tooth, wrapped in paper, with a name on it.'] }] },
    ],
    libraries: [{
      id: `${CELLS}.books`, place: CELLS, name: 'The books over the bath house', keeper: 'shelves', lends: true, says: 'Three floors of shelves, and one ladder. The top floor is for those who have shown that they can read what is written, and not only what they would like to be written.',
      floors: [
        { name: 'Where the small ones may touch', books: [`${CELLS}.bricks`, `${CELLS}.home`], shelves: ['customs'] },
        { name: 'Where one washes one’s hands first', books: [`${CELLS}.manual`, `${CELLS}.weather`], shelves: ['teaching'] },
        { name: 'Up the ladder', books: [`${CELLS}.under`], shelves: ['teaching'], when: [{ eye: `${CELLS}.verses`, of: 1 }], shut: '“Say me three verses first, without helping them,” says Sister Moyan, and keeps one hand on the ladder. “Novice Dengdeng will hear you.”' },
      ],
    }],
    writings: [
      { id: `${CELLS}.bricks`, place: CELLS, title: 'One Each: How the Monastery Was Built', by: 'by several hands, one after another', kind: 'history', pages: [
        'In the first year there were nine monks and a rock. The ninth had carried up a brick, for no reason. He said that it had been lying at the bottom and had looked as if it wanted to come along. They put it down in the snow, and sat round it, and agreed that it was a wall.',
        'In the second year each pilgrim was asked to bring a hundred. Nobody came. In the third year each was asked for ten, and there came four people, all of them strong, and all of them cross. In the fourth year the abbot had fallen ill, and somebody else wrote the board. He was in a hurry, and he wrote: one each, if you can.',
        'The gate took sixty years. The hall of ancestors took ninety, because of a disagreement about the roof. The bath house has only been standing for a short time. The brother who had asked for it was a novice when he asked. He was carried into it on the first evening, and put in up to the chin. He said that it was a bit hot.',
        'It has been worked out that with an ox and a rope it could all have been done in five years. This was read out in the refectory. Everybody was silent for a time. Then an old porter at the lower table said: “And who would there be who had built it?” It has not been worked out again since.',
      ] },
      { id: `${CELLS}.home`, place: CELLS, title: 'Letters Home That Were Not Sent', by: 'by novices, collected by the cook', kind: 'letters', pages: [
        '“Dear Mother, I am well. It is quite cold. We get up when it is dark, and then we wait for it to get light, and when it is light it looks just the same. I have a friend. He does not know it yet, but he sits next to me. Please send my other socks. Do not send my sister’s socks. I shall know.”',
        '“Dear Father, you said that I would be back by the autumn. It is the autumn. I have been to the top step every evening this week and looked down. I should like you to know that I could have come. I went in again because it was my turn with the soup. Do not be proud, it was only the soup.”',
        '“Dear Grandmother, you asked what it is like when it thunders. It is like when you beat the carpets, and I was under the carpet. Elder Mo Gang goes along the corridor then, and says good night to every door. He says it in quite an ordinary voice. I think that he does not know that we are awake. Or perhaps that is why he does it.”',
        'On the last page is something in the cook’s hand. “They bring them to me, because I have a fire. ‘Burn it,’ they say. I say yes. I tell them on the day on which they are made monks. So far every one of them has read his own, and gone red, and asked if I had an envelope.”',
      ] },
      { id: `${CELLS}.manual`, place: CELLS, title: 'On Being Hit', by: 'Mo Gang, Elder of the Iron Hall', kind: 'body', pages: [
        'You are going to be hit. I say this first, because most books about it leave it until the end. It will be somewhere between the neck and the knee. It is no use thinking about where. Whoever thinks about where is standing there with only that one place, and all the rest of him has gone home.',
        'Breathe in, and be a large room. A fist that comes into a small room breaks something. In a large room it walks about for a bit, and looks at the pictures, and goes. I do not know how to say this better. I have hit eleven hundred people, and that is what it is like from my side.',
        'Do not be hard. A pot is hard. The post in the yard is hard, and look at its waist. Snow is not hard, and the mountain has been hitting it for as long as there has been a mountain, and there is always more snow. When you have understood this you may leave off reading, and go outside. Brother Tieniu is there.',
      ], study: { hours: 8, gives: { body: true }, says: 'You have read it standing up, because it says so in the margin of the second page. When you go down to the yard, somebody bumps into you with a bench, and apologises. You had been in a very large room at the time, and had to come back from the other end of it.' } },
      { id: `${CELLS}.weather`, place: CELLS, title: 'Four Hundred Years of Market Days', by: 'the bell ringers', kind: 'records', pages: [
        'It has been noted each market day since the bell was hung, by whoever rang it: snow or no snow. For most of the year it comes out nearly even. It is a little more often snow. From the first day of winter to the last there is not one market day in four hundred years on which there was none.',
        'The dry note for the market day of the big slide says: “Snow. Then all of the snow.” After it stands, in smaller writing: “It had gone ‘whumpf’ for three days beforehand, on the north side, always about noon. Whoever comes after me: when it goes ‘whumpf’, go home. Do not go and look. My brother went and looked.”',
        'In spring it comes down off the south slopes at noon. In autumn new snow slides off old ice, on the second day, and not on the first. In deep winter it is quiet, and one goes along the ridges and not below them. That is all that we know about it, and it has taken us four hundred years and one brother.',
      ] },
      { id: `${CELLS}.under`, place: CELLS, title: 'The Sutra of Sitting Under It', by: 'unsigned', kind: 'dao', chained: true, damaged: { pages: [2], mend: [['xuan_sheet', 2], ['beeswax', 1]], says: 'You lay the thin sheet over the holes and rub it down with a warm spoon. The strokes come up through it from beneath, brown and small. Sister Moyan holds the lamp. “Do not breathe,” she says, and does not either.' }, pages: [
        'They asked the first abbot: how does one endure thunder? He said: who told you to endure it? They said that it was written over the gate. He went out and looked. “So it is,” he said. “That must have been up there when we came.” And he sat down in the place where it always struck.',
        'One does not go to meet it. One does not run from it. One leaves the door on the latch, and puts on some water. It has come a long way, and it is in a hurry, and it has only ever been shouted at. When it has gone, see whether anything is burning. If nothing is burning, drink the tea.',
        'Afterwards they asked him what it had said. He had to think about it. His eyebrows had gone, and he looked like an egg. “It asked the way,” he said. That is all that is known of the first abbot’s teaching. The commentary has nine volumes. They are used for reaching this one down.',
      ], study: { hours: 12, gives: { insight: 'lightning' }, says: 'You shut it, and sit there. It has begun to thunder, a long way off, over Kunlun. You find that you have got up and put on some water.' } },
    ],
    eyes: [{
      id: `${CELLS}.verses`, place: CELLS, name: 'Hear him his verses', says: '“You hold the book,” says Novice Dengdeng, “and I say it, and you say whether it was right. You must not help. Brother Pao always helps, with his eyebrows.” He shuts his own eyes, and takes a deep breath.',
      answers: [{ id: 'right', label: 'That was right' }, { id: 'word', label: 'One word was wrong' }, { id: 'gone', label: 'You have left something out' }],
      lots: [
        { id: 'guest', right: 'right', says: 'The book: “Leave the door on the latch. Put on some water. It has come a long way.” Dengdeng: “Leave the door on the latch. Put on some water. It has come a long way.”', why: 'He opens one eye. “Really?” he says.' },
        { id: 'dog', right: 'word', says: 'The book: “A bowl that is full has no room for soup.” Dengdeng: “A bowl that is full has no need for soup.”', why: 'Room. He thinks about it. “But it is true as well,” he says.' },
        { id: 'three', right: 'gone', says: 'The book: “Sweep the yard. Sweep the step. Then sweep the broom.” Dengdeng: “Sweep the yard. Then sweep the broom.”', why: 'The step. He is the one who sweeps the step.' },
        { id: 'snow', right: 'right', says: 'The book: “Snow does not ask the roof.” Dengdeng, very fast: “Snowdoesnotasktheroof.”', why: 'All of it was there. One could wish for a little air in it.' },
        { id: 'heel', right: 'word', says: 'The book: “Whoever stamps his foot is asking the mountain a question.” Dengdeng: “Whoever stamps his foot is telling the mountain a question.”', why: 'Asking. “Oh,” says Dengdeng. “I thought that it was about my sister.”' },
        { id: 'list', right: 'gone', says: 'The book: “Heaven, wind, bell, stone, foot.” Dengdeng counts them off on his hand: “Heaven, wind, stone, foot.” He looks at his thumb, which is left over.', why: 'The bell. It rings at that very moment. He looks at you as though you had arranged it.' },
        { id: 'lamp', right: 'word', says: 'The book: “He blew out the lamp, in order to see.” Dengdeng: “He blew out the lamp, in order to sleep.”', why: 'See. “I would have slept,” says Dengdeng.' },
        { id: 'long', right: 'right', says: 'The book: “One step, and one step. That is the whole of it. The rest is view.” Dengdeng says it with his face to the wall, slowly, and stops for breath after “whole”.', why: 'It is right, and he has understood it as well, which is not asked for.' },
        { id: 'end', right: 'gone', says: 'The book: “If nothing is burning, drink the tea.” Dengdeng: “Drink the tea.”', why: 'He has left out the part where one looks. It is the important part.' },
      ],
      ranks: ['Holds the book', 'Does not help with the eyebrows', 'Is asked for by the small ones'], gives: [undefined, { insight: 'wisdom' }],
    }],
    contests: [{
      id: `${CELLS}.exam`, place: CELLS, name: 'The novices are examined', says: 'Forty small people sit in rows with washed necks. There is a chair at the end for guests. “You need not,” whispers Novice Dengdeng. “But if you do it too, then I shall not be the last.”',
      on: { every: 14, day: 9 }, by: { eye: `${CELLS}.verses` },
      turns: [
        { says: 'The examiner asks you for the first line of the morning verse. You know it. You have known it all week. It is not there.', options: [
          { id: 'breath', label: 'Breathe out, and wait for it', by: 9, says: 'It comes in by itself, like a cat, as soon as you have stopped calling.' }, { id: 'second', label: 'Begin with the second line', by: 3, says: 'You get right to the end, and then the first comes, and you say it after all. The examiner writes “in the round”.' }, { id: 'guess', label: 'Say something that sounds like it', by: -6, says: '“Soup does not ask the roof,” you say. A kind of shiver goes along the rows.' },
        ] },
        { says: 'Beside you Novice Dengdeng has stopped in the middle. His ears are scarlet. He is looking straight ahead of him.', options: [
          { id: 'cough', label: 'Hum the note that it begins on', by: 4, says: 'That is not helping. That is only humming. He draws breath, and off he goes. The examiner has a cough.' }, { id: 'still', label: 'Do nothing', by: 7, says: 'You look straight ahead as well. It is very quiet. Then he finds it, all alone, and it is his.' }, { id: 'say', label: 'Say it for him', by: -9, says: 'He gives you a look. You have never seen anybody so small be so disappointed.' },
        ] },
      ],
      rivals: [
        { name: 'The smallest novice', strength: 14, says: 'He knows one line. He says it whatever he is asked, and once it was the right one.' }, { name: 'Novice Dengdeng', strength: 36, says: 'He has been practising in the bath.' }, { name: 'Novice Zhu Bingwen', strength: 52, says: 'He is seventy-one. He answers each question with another, out of habit.' }, { name: 'Two twins', strength: 63, says: 'They are examined apart, and go wrong at the same word.' }, { name: 'A girl from Snowmelt', strength: 79, says: 'She learned it all in forty days, she says. One does, down there.' },
      ],
      gives: { insight: 'wisdom' },
      won: 'You are first. There is a prize, and it is that one may ring the bell for supper. They all watch you do it. You had not known that it would pull back.',
      placed: 'You are somewhere in the middle, between a boy with a plaster on his nose and a former judge. All three of you are given a bun. The judge cuts his in half, and weighs the halves.',
      last: 'You are last. Novice Dengdeng is last but one. He looks along the row, and counts again, to make sure. Then he takes your hand. “It is not so bad,” he says kindly. “Somebody always has to.”',
    }],
    supplies: [{
      id: `${CELLS}.kitchen`, place: CELLS, name: 'A hundred and twenty bowls', says: '“It all comes up on somebody’s back,” says Brother Pao, “and somebody else’s back has always just gone to have a lie-down.” He has a slate with one thing on it each week, underlined.',
      wants: [
        { goods: [['spirit_rice', 15]], says: '“Rice,” says the slate. After it he has drawn a mountain of it, and next to that, in the right proportion, Brother Tieniu.' }, { goods: [['dew_lotus', 6], ['spirit_grass', 10]], says: 'For the soup. He can hear the difference, he says, when they put down the spoons.' }, { goods: [['spirit_wood', 12]], says: 'The stove is six hundred years old and eats like a novice.' },
        { goods: [['pale_honey', 3], ['beeswax', 2]], says: 'Brother Ping has a cold again. The hall is counting on it, but all the same.' }, { goods: [['mountain_plum', 8]], says: 'They are to be dried, for Brother Ji. He never asks for them. He only looks into the empty bowl.' },
      ],
      ranks: ['Has seen the kitchen', 'May lift the lids', 'Has a bowl on the hook'], thanks: ['“Put it there,” says Brother Pao. “No, there. No, where you had it.”', 'He has put a stool by the stove. It is not for anybody in particular. It is just your height.', 'There is a hook with your name on it, and a bowl on the hook. “A hundred and twenty-one,” says Brother Pao. “I shall have to get a bigger ladle.”'],
    }],
    tasks: [
      {
        id: `${CELLS}.hour`, title: 'An hour on a small mat', land: L, again: true, when: { hours: [5, 20] },
        asks: ['“You only sit,” says the board on the wall. “If something comes, let it come. If it goes, let it go. If it is Novice Dengdeng, he is to go back to his own mat.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'mat', says: 'You sit. Your knees stick out over both your neighbours.' }, { id: 'itch', after: 20, says: 'Your nose itches. It is the only nose in the whole world. You look at it itching, and after a time it gets bored.' }, { id: 'quiet', after: 25, says: 'For the length of about one breath there is nobody there. Then you notice it, and there you are again, and rather pleased with yourself, and so it is over.' }], spoilt: { scratched: 'You scratched. All along the row forty noses begin to itch. Begin again, all of you.' } }],
        end: 'The bell goes. You get up, and one of your legs does not. You are held up on both sides by people who come to your elbow.',
        later: { ends: ['The bell goes. It cannot have been an hour. It had only just got interesting.', 'It was one long itch from beginning to end. “That counts,” whispers somebody on your left.', 'You open your eyes. Somebody has put a tooth on your knee. You are being asked to look after it.'] },
      },
      {
        id: `${CELLS}.buckets`, title: 'Two buckets, and a small brother', land: L, again: true, pay: { itemId: 'steamed_spirit_rice' }, when: { hours: [4, 10] },
        asks: ['“Water, from the spring to the kitchen,” says Brother Pao. “It is what they all begin with. The arms out, and the shoulders down, and the mind in the buckets. What you spill you explain to the small brother who has to wipe it up.”'],
        parts: [{ is: 'marks', inOrder: true, within: 120, holding: 'buckets', marks: [at('spring', 'They are full. They are fuller than you had meant.'), at('yardGate', 'Somebody is walking behind you with a cloth. He is about six, and full of hope.'), at('kitchen', 'You set them down. You look round. He is wringing out the cloth. Three drops come out of it.')], spoilt: { spilt: 'It is all over the yard, and is already turning to ice. The small brother looks at it. “I shall need the big cloth,” he says. Back to the spring.' } }],
        end: 'Brother Pao looks into the buckets, and gives you your breakfast out of one of the pots that one is not given breakfast out of.',
        later: { ends: ['You did not spill a drop. The small brother is quite crushed. You flick your fingers at him, and he cheers up.', 'There is a leaf in the left one. Brother Pao fishes it out and says that it is worth a soup.', 'You are in time. He puts an egg on it.'] },
      },
    ],
  },

  // ---- 155 The Iron Hall
  {
    id: IRON,
    people: {
      tieniu: { works: [{ is: 'spar', ladder: `${IRON}.yard` }], lines: [{ says: 'My mother came. I showed her where you had hit me. She was very moved. She has asked whether you are eating properly.', when: [{ did: `${IRON}.hit` }, { rung: `${IRON}.yard`, of: 4 }] }] },
      cangshi: { offers: [`${IRON}.posts`], works: [{ is: 'records', courses: [`${IRON}.posts`] }] },
    },
    things: {
      pool: { works: [{ is: 'pool', pool: `${IRON}.cold` }] },
      posts: { offers: [`${IRON}.posts`], text: [{ says: ['Thirty-six, each with a waist. On the ninth, at the height of your own shoulder, there is a new bright place, no larger than a coin. Brother Cangshi has seen it as well. He has chalked a small “2” beside it. Now there are two of you who wear it out.'], when: [{ course: `${IRON}.posts`, tier: 3 }] }] },
    },
    newThings: [
      { id: 'table', by: 'posts', name: 'A leg of the refectory table', use: 'Read what is on it', text: [{ says: ['It is an iron post with a very thin waist, and it has been turned upside down and given a foot. “Mo Gang, 19 years,” is scratched on it. “Gu Yan, 11 years.” “Jiang Wanyin, 7 years, and I was told off.” The table has stood on it ever since, and has never wobbled.'] }] },
      { id: 'wall', by: 'pool', name: 'A wall with hands on it', use: 'Lay yours beside them', text: [{ says: ['They are the prints of wet hands, from people who have come out of the cold pool and had to hold on to something. They freeze there. By noon they are gone, but at dawn there are always a few, some large, some small, all rather far apart.'] }] },
    ],
    ladders: [{
      id: `${IRON}.yard`, place: IRON, name: 'Whoever is in the yard', says: 'There is no list and no prize. They stand in the snow in a row with their shirts folded, and you bow to the first who looks up. “It is only so that we do not get rusty,” says Brother Tieniu.',
      rungs: [
        { name: 'Brother Fan', who: 'You are to leave out the ear.', edge: 0.7, right: 'force', tell: 'He has both hands up on the left, over the ear, and has put everything that he has got in front of it. He stands behind it like a man behind a door.', wins: 'You go straight through the door, and stop a finger’s breadth from the ear. He opens his eyes. “Thank you,” he says, from the heart.', loses: 'You went round the outside, to be considerate. That was exactly where the ear was not, and the elbow was.' },
        { name: 'Jiang Wanyin', who: 'She has come out to do the posts, and you are standing in front of them.', edge: 0.9, right: 'guard', tell: 'She has breathed in, and has not breathed out. She has counted your feet. She is going to do nine things one after another, and there will be no gap between them.', wins: 'You count them, behind your arms. After the ninth she stands there with nothing left in her hands. “Oh,” she says. “You can count.”', loses: 'You thought that five was the last. There is always somebody who thinks that five is the last.' },
        { name: 'Gu Yan', who: 'He is here every morning.', edge: 1.05, right: 'speed', tell: 'He is putting his foot down. He does it properly, heel, and edge, and toes. When it is down nobody is going to move him. It is not quite down.', wins: 'You are there before the toes are. He sits in the snow, and thinks it over. “Again tomorrow?” he says. He means it as a present.', loses: 'It was down. You run into him as one runs into a house in the dark.', gives: { body: true } },
        { name: 'Brother Tieniu', who: 'He has been looking forward to this.', edge: 1.2, right: 'patience', tell: 'He has made himself into a very large room, and all the doors are open. He is beaming. He would so like you to come in.', wins: 'You stay outside, and wait, and look at the snow. After a time he has to breathe out. “That is not fair,” he says, on his back. “That was VERY good.”', loses: 'You went in. It was a large room. The doors shut behind you.' },
        { name: 'Elder Mo Gang', who: 'He was only going to get a drink of water.', edge: 1.4, right: 'force', tell: 'He has put down the cup. “Hit me,” he says. He is not doing anything. He is not even holding his breath. He is looking at your shoulders, to see whether you mean it.', wins: 'You mean it. It goes in, and arrives, and somewhere under him a flagstone goes “tick”. He looks down at it. “There,” says Elder Mo Gang. He picks up his cup, and there is a crack in that as well.', loses: '“No,” he says. “You were afraid for your hand.” He turns it over, and looks at it, and puts it back where he found it.' },
      ],
      top: '“We are all here again tomorrow,” says Brother Tieniu. “It snows, but we are here.”',
    }],
    pools: [{
      id: `${IRON}.cold`, place: IRON, name: 'The cold pool', says: 'One towel, one nail. Nobody says how long. One gets out when one has stopped wanting to.',
      pools: [
        { id: 'edge', name: 'By the steps', heat: 2, says: 'You say a word. A novice at the far end writes it down. Then it has you, up to the ribs, and you find that you have no opinion on anything. When you come out the snow is warm.' },
        { id: 'middle', name: 'In the middle', heat: 3, says: 'It does not feel cold. It feels like a very loud noise which has been going on for a long time, and to which you are getting used. On the bottom you can see somebody’s sandal, quite well preserved.', when: [{ did: `${IRON}.stones` }], shut: '“First the stones,” says Brother Cangshi. “One goes in there warm, or one does not come out by oneself.”' },
        { id: 'under', name: 'Under the spout', heat: 5, says: 'It comes out of the mountain here, black, straight on to the crown of your head. There is nothing in it that could be said to anybody. When you come out you hold on to the wall, and leave your hand there.', when: [{ rung: `${IRON}.yard`, of: 3 }], shut: 'Somebody is under the spout already. He is not going to move for a person whom Gu Yan has not knocked down yet.' },
      ],
    }],
    tasks: [{
      id: `${IRON}.posts`, title: 'Thirty-six, before light', land: L, again: true, when: { hours: [4, 9], done: [`${IRON}.stones`] },
      asks: ['“Gu Yan does them from the left,” says Brother Cangshi, “and Jiang Wanyin does them from the right, when he has gone. In between there is just time for one more. Knuckle, palm, elbow, shoulder. When it hurts, that is how far it was. The day after you will get one post further.”'],
      parts: [{ is: 'marks', inOrder: true, marks: [
        at('post1', 'The first six. They hum when you hit them. It is all one chord.'), { id: 'post2', after: 6, says: 'Twelve. You have stopped hitting them, and are only leaning on them quickly.' }, { id: 'post3', after: 6, says: 'Eighteen. That is one with a very thin waist. You do it gently, it is nearly a table.' },
        { id: 'post4', after: 7, says: 'Twenty-four. The sky has gone grey. You do not know whose elbow that is.' }, { id: 'post5', after: 7, says: 'Thirty. Somebody is waiting under the eaves, with a saber on her back, and is looking at something else.' }, { id: 'post6', after: 8, says: 'Thirty-six. You bow to it. On top of the last post lies a pair of clean bandages, folded. She has left you the good ones.' },
      ], spoilt: { flinched: 'You pulled it, by the breadth of a hair, and so it hurt. It always hurts then. Brother Cangshi chalks up the number.' } }],
      course: { by: 'marks', tiers: [{ name: 'Twelve', marks: 2 }, { name: 'Twenty-four', marks: 4, gives: { body: true } }, { name: 'Thirty-six', marks: 6 }] },
    }],
  },

  // ---- 156 The Bell Quarter
  {
    id: BELLS,
    people: {
      zhong: {
        offers: [`${BELLS}.clay`, `${BELLS}.lip`],
        works: [
          { is: 'craft', craft: 'bells', teaches: true, when: [{ did: `${BELLS}.spoon` }], says: '“Any fool can do the bronze,” says Mistress Jin Zhongmei. “You and I are here for the hole in the middle. Pass me the tongs.” You pass her the tongs. That seems to have been all the ceremony that there is.' },
          { is: 'judge', eye: `${BELLS}.ring` },
        ],
        lines: [{ says: 'I heard a little bell in the yard this morning, and I thought, that is one of mine. It was not one of mine. I have been in a bad temper ever since, and it is a pleasure.', when: [{ did: `${BELLS}.spoon` }, { craft: 'bells', rank: 3 }] }],
      },
      yinhe: {
        offers: [`${BELLS}.round`],
        asks: [{ id: 'low', ask: 'Which of the bells is the oldest?', says: 'The one that you do not hear. It hangs at the back, and it is so low that one only feels it, in the bench. When we ring it, all the cats in the monastery sit down. It has a crack in it now, and we ring it on one day in the year, and very politely.' }, { id: 'lip', ask: 'Ask who has read the oldest bell', says: '“Everybody,” says Brother Yinhe, “and everybody begins wherever he happens to be standing.” You tell him about the gap where the thumb was. He goes and looks, and he is a long time gone. “I had always thought of that bell as something that had simply occurred,” he says. “And there is a THUMB in it.”', when: [{ knows: 'mirageSands:diggersCamp.reading' }] }],
      },
    },
    things: { mould: { works: [{ is: 'leave', kind: 'kiln', as: 'pit', what: ['bells.bronze', 'bells.small', 'bells.copper', 'bells.furnace', 'bells.wok', 'bells.incense'], label: 'See to the casting pit', when: [{ craft: 'bells', rank: 1 }] }] } },
    newThings: [
      { id: 'tin', by: 'mould', name: 'The stream behind the foundry', use: 'Look into the gravel', works: [{ is: 'raw', raw: 'bellTin', label: 'Wash out some tin', when: [{ did: `${BELLS}.spoon` }] }], text: [{ says: ['It is grey, and heavier than sand ought to be, and collects behind the big stones, where the water has to think. “It cries when you bend it,” says a board. “Do not take it personally.”'] }] },
      { id: 'frames', by: 'mat', name: 'Eleven bells in a row', use: 'Look at the ropes', text: [
        { says: ['Eleven bells, from one as big as a cow to one as big as a cup. The ropes are worn at different heights: whoever rings the third must be a child, and whoever rings the ninth has very bad knees.'] },
        { says: ['Eleven bells. You know them by now: there is the one that says what it was told, and the one with a stone in its throat, and the one that goes on talking when everybody else has stopped. The small one is hung with a new strap. You did that.'], when: [{ did: `${BELLS}.round` }] },
      ] },
    ],
    eyes: [{
      id: `${BELLS}.ring`, place: BELLS, name: 'What is it made of?', skill: 'forging', says: '“Shut your eyes,” says Mistress Jin Zhongmei, and hangs something on a string, and hits it with a spoon. “Do not tell me how it begins. That is only the spoon. Tell me about the end of it.”',
      answers: [{ id: 'bronze', label: 'Good bronze' }, { id: 'tin', label: 'Too much tin' }, { id: 'crack', label: 'It has a crack in it' }, { id: 'iron', label: 'That is iron' }],
      lots: [
        { id: 'long', right: 'bronze', says: 'It goes on. It goes on for so long that you begin to think about something else, and then it is still there, a little lower, looking over your shoulder.', why: 'One in tin, three in copper, and left alone to cool. That is all that it is.' },
        { id: 'thin', right: 'tin', says: 'It is very high and very bright, and it is over at once, like a remark that somebody wishes that he had not made.', why: 'Too much tin. It is lovely to look at. It will break the first time that somebody means it.' },
        { id: 'buzz', right: 'crack', says: 'It begins like a bell. Then there is a wasp in it.', why: 'You cannot see it, but the two sides are talking to each other.' },
        { id: 'dull', right: 'iron', says: '“Tonk,” it says. It has nothing to add.', why: 'Iron. It is a perfectly good soup ladle.' },
        { id: 'warm', right: 'bronze', says: 'It is a low one, round at both ends. The spoon in her other hand has begun to hum along.', why: 'If the spoon joins in, it is right. She has thrown away good bells because the spoon did not care for them.' },
        { id: 'glass', right: 'tin', says: 'It sounds like a glass being put down on a stone, by somebody careful.', why: 'More than one part in four, and it is not a bell any more. It is a mirror.' },
        { id: 'short', right: 'crack', says: 'It ought to go on. You can hear quite clearly where it was going to. It stops there, as people stop at a door that has been shut.', why: 'That is where the crack is. You could put your finger on it.' },
        { id: 'anvil', right: 'iron', says: 'It rings! It is hard, and clean, and as cold as a nail, and all on one floor.', why: 'It is iron, but good iron. That was the horn of an anvil. She was cheating a bit.' },
      ],
      ranks: ['Listens to the spoon', 'Listens to the end', 'The spoon listens to you'], gives: [undefined, { skill: 'forging' }],
    }],
    tasks: [
      {
        id: `${BELLS}.round`, title: 'Eleven bells, and an oil can', land: L, again: true, pay: { stones: 6 }, when: { hours: [6, 18] },
        asks: ['“They hang in the snow, and they swing, and nobody ever asks them how they are,” says Brother Yinhe. He gives you a can of oil and a mallet with felt on it. “A drop at the pin, and then you knock, and listen. If one of them says something new, tell Mistress Jin. Do not tell the others.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'oilCan', marks: [
          at('bigBell', 'The big one. It says what it has said since the monastery was built.'), at('midBells', 'The middle ones, one after another, like people answering their names.', 6),
          at('smallBell', 'The small one swings a little to the left, all by itself. There is a crumb of leather on the ground under it. The strap is nearly through.'), at('strap', 'You hold her in your arms while you put on a new one. She hums the whole time, like a child in a bath.', 6),
        ], spoilt: { rang: 'You used the wrong side of the mallet. In the refectory a hundred and twenty people stand up, look at one another, and sit down again. Begin again, softly.' } }],
        end: 'At noon they ring all eleven, and you stand below, and listen only for the small one. There she is. Nobody else notices anything, and that is how it ought to be.',
        later: { ends: ['When you knocked on the third there was an answer. It is a nest. You oil round it. Mistress Jin puts it down in the book as “occupied”.', 'The big one had ice in it. It slid, a long way up, and came down beside you, in the shape of the inside of a bell.', 'They ring. Far down on the stair you see somebody stop, with one foot in the air.'] },
      },
      {
        id: `${BELLS}.clay`, title: 'The hole in the middle', land: L, when: { hours: [6, 19], done: [`${BELLS}.spoon`] },
        asks: ['“Now I will show you what nobody comes to look at,” says Mistress Jin Zhongmei. Beside the pit stands a bell of clay, and next to it another, a little smaller. “That is the outside, and that is the inside. What is in between is what everybody pays for. We are going to see to the inside.”'],
        parts: [{ is: 'solve', says: '“Straw and clay first, for a core. Then you dry it, and I mean dry. Then fat, as thick as the bell is to be. Then the coat over it. Then you melt out the fat. And there you have it: a bell, made of nothing.”', right: ['core', 'dry', 'fat', 'coat', 'melt'], wrong: '“And that is how one gets a bell that goes ‘bang’,” says Mistress Jin Zhongmei, “once.”', turns: [
          { id: 'melt', label: 'Melt out the fat' }, { id: 'fat', label: 'Lay on the fat' }, { id: 'pour', label: 'Pour it at once' }, { id: 'core', label: 'Build the core' }, { id: 'coat', label: 'Put the coat over it' }, { id: 'dry', label: 'Dry it through' },
        ] }],
        end: 'You both look into it with a candle. There is nothing there at all. It is a very good shape. “Pretty,” says Mistress Jin Zhongmei. “It is a pity that one has to go and put bronze in it.”',
      },
      {
        id: `${BELLS}.lip`, title: 'Round the lip of the oldest one', land: L, sub: 'Mistress Jin Zhongmei', gives: { skill: 'forging' }, when: { hours: [6, 19], done: ['mirageSands:diggersCamp.tablet', `${BELLS}.spoon`] },
        asks: ['Mistress Jin Zhongmei is lying on her back under the oldest bell, with a lamp on her chest. “It goes round,” she says. Inside the lip there is writing, in a ring. “Three abbots have read it to me, and each of them began where he was standing. It is either a blessing or a recipe.” You lie down beside her. You have learned what to look for: a gap, as wide as a thumb.'],
        parts: [{ is: 'solve', says: 'There are five pieces of it, and one gap.', right: ['thumb', 'whom', 'what', 'from'], wrong: '“Then it is a recipe,” says Mistress Jin Zhongmei, “and it is for dumplings.” She blows the dust out of her eyes. “Again. Where did he have his thumb?”', turns: [{ id: 'what', label: '“pull once, and listen to the end of it”' }, { id: 'from', label: '“from the one who only made the hole”' }, { id: 'thunder', label: '“or there will be ten years of thunder”' }, { id: 'thumb', label: 'Begin at the gap' }, { id: 'whom', label: '“for whoever has to pull the rope”' }] }],
        end: '“For whoever has to pull the rope,” reads Mistress Jin Zhongmei. “Pull once, and listen to the end of it. From the one who only made the hole.” For a while she does not say anything. “I have been telling them that for thirty years,” she says to the bell. “I had thought that it was mine.”',
      },
    ],
  },

  // ---- 157 The Monks’ Garden
  {
    id: GARDEN,
    people: { mingxue: {
      offers: [`${GARDEN}.line`],
      lines: [
        { says: 'It is summer, and it is gravel. It has lain as I left it for nine days. I find that I go out in the evening and tread on it a little.', when: [{ season: 'summer' }] },
        { says: 'You were not here. I mean, you were sitting there, and I raked all round you, and I thought: that is a good rock.', when: [{ depth: `${GARDEN}.white`, of: 4 }] },
      ],
      asks: [{ id: 'seven', ask: 'Why seven rocks?', says: 'There are eight. From wherever you stand you can only see seven. I have been asked where one can see them all. There is a place. It is where the eighth is.' }],
    } },
    things: { sill: { works: [{ is: 'dwell', ground: `${GARDEN}.white` }], offers: [`${GARDEN}.line`] } },
    newThings: [
      { id: 'beds', by: 'garden', name: 'Two beds under the south wall', use: 'Brush off the snow', works: [{ is: 'grow', as: 'bed', crops: ['jadeGinseng', 'spiritGrass', 'bloodvine'], label: 'See to the medicine bed', when: [{ did: `${GARDEN}.rake` }] }], text: [{ says: ['The bath house is on the other side of the wall, and so there is always a strip here that does not freeze. They grow what the infirmary needs in it. The labels are for the monks and not for the plants: “This one is asleep. Do not help.”'] }] },
      { id: 'track', by: 'garden', name: 'What went across in the night', use: 'Read it', text: [
        { says: ['There are small feet, two and two, between the lines and never on them. In the middle they stop, and there is a round place where something sat for a while and looked at the rocks. Then it went back the way that it had come.'] },
        { says: ['There is no snow, and so nothing has been written down. But on the tall rock there is one hair, brown, and it has been laid exactly along the edge.'], when: [{ season: 'summer' }] },
        { says: ['Hare. Hare. A thrush, which hopped, and thought better of it. And along the very edge, as light as anything, the sides of two bare feet, going round towards the cells. You know whose those are. You do not say anything about it.'], when: [{ did: `${ABBOT}.soles` }] },
      ] },
    ],
    grounds: [{
      id: `${GARDEN}.white`, place: GARDEN, name: 'White on white', dao: 'snow', kind: 'dao',
      says: 'You sit on the porch of the quiet house. In front of you are seven rocks, and lines. There is nothing that you could do here for anybody.',
      depths: [
        { name: 'The lines', hint: 'Sit down. Mind the thread on the latch.', minutes: 4, says: 'You follow one of them with your eyes, round the tall rock and back. When you arrive you are not quite the person who set out. You go round again, to see who it was.' },
        { name: 'The spaces', when: [{ did: `${GARDEN}.rake` }], hint: 'You are looking at what somebody has drawn. Take the rake once yourself, while it lies still.', minutes: 6, says: 'It is not the lines. Those are only the edges of it. It is what has been left lying between them, which nobody has touched, and which is the same snow as on the roof, and over the pass, and on the hat of somebody whom you have not met.' },
        { name: 'It begins to fall', when: [{ realm: 3 }, { did: `${GARDEN}.line` }], hint: 'A flake comes down on the best line, and you are annoyed. So it is too early. Draw a line of your own, and lose it, and come back with a better foundation.', minutes: 8, says: 'The first one comes down on the best line. You look at it. It is not spoiling anything. It has come from very far up, in order to be the next thing. You could make room for it. You find that there is room.' },
        { name: 'The eighth rock', when: [{ realm: 5 }], hint: 'From here one sees seven. You have an idea that it is not a matter of where one sits, but of how much of you is still sitting there. That takes a strong core.', minutes: 12, says: 'Evening. Somebody comes by with a rake and goes round you, at the proper distance, with great care, and leaves you a line. You count the rocks. There are eight.' },
      ],
    }],
    tasks: [{
      id: `${GARDEN}.line`, title: 'One line', land: L, gives: { insight: 'wisdom' }, when: { hours: [6, 19], done: [`${GARDEN}.rake`] },
      asks: ['“You have done all of it once,” says Brother Mingxue. “That was sweeping. Now do one line. Only the one. I shall leave everything else as it is, and it can lie there next to mine, and we shall see what the two of them have to say to each other.” He gives you the rake, and goes away, so as not to look.'],
      parts: [
        { is: 'choose', says: 'You stand at the edge with the rake. There are seven rocks, and a great deal of white. Where does it go?', options: [
          { id: 'round', label: 'Round the smallest rock', says: 'Nobody ever looks at the smallest one. You go round it closely, and come back to where you began, and the two ends do not quite meet. Now it is what one looks at first.' },
          { id: 'across', label: 'Straight across, from wall to wall', says: 'Halfway over you want to look back, and you do not. It is straight as far as that. After that it is as straight as somebody can be who has thought of it.' },
          { id: 'short', label: 'Two steps long, and then stop', says: 'You put the rake down, and pull, and lift it. That is all. It is astonishing how long it takes you to lift it.' },
        ] },
        { is: 'marks', inOrder: true, says: 'Put away the rake, and sit where one sits.', marks: [{ id: 'sit' }, at('look', 'It is terrible. One can see that you wanted it to be good. You go on looking. Towards evening it has stopped being yours, and then it is only a line.', 20)] },
        { is: 'marks', nextDay: true, says: 'Go and see it in the morning, before he rakes.', marks: [at('look', 'Something has walked along it. They are small feet, two and two, exactly on the line, from one end to the other. It has not snowed, and nobody has said anything.')] },
        { is: 'choose', says: 'Brother Mingxue is standing beside you with the rake. “Well,” he says. “Does it stay?”', options: [
          { id: 'stay', label: 'It stays until it snows', says: '“That will be tonight,” he says. He looks at the sky, and you look at the sky. You notice that you are both a little sorry, and that this is quite in order.' },
          { id: 'go', label: 'Rake it out', says: 'He gives you the rake. It is gone in four strokes. You know exactly where it was. You will always know that. “Yes,” says Brother Mingxue. “That is where I keep mine, too.”' },
          { id: 'hare', label: 'Ask the hare', says: '“I do not talk to him,” says Brother Mingxue. “I only read what he writes.” He rakes round it, that day and the next, at the proper distance, as one does with a rock.' },
        ] },
      ],
      end: 'It snowed in the night. In front of the porch it is all white, with seven rocks in it, and there is nothing there that anybody has done. You look at it for quite a time. It is a good line.',
    }],
  },

  // ---- 158 The Abbot’s Court
  {
    id: ABBOT,
    people: { zhu: { asks: [{ id: 'in', ask: 'May one see the abbot?', says: 'He has no hours. I tried to give him some, I am used to a list. But he goes about on the sides of his feet, early, and if you have something to mend in your hands and are not in a hurry, he will generally come and stand next to you. The petitioners in the hall have never seen him. They have been asking me who the old man is.' }] } },
    newPeople: [{
      id: 'kong', by: 'staff', name: 'Abbot Kong Jue', who: 'He has come out to look for his other sandal. He has them both on.', look: 'sectElder', hours: [5, 10], seen: [{ did: `${ABBOT}.soles` }], offers: [`${ABBOT}.soldier`, `${ABBOT}.stool`, `${ABBOT}.errand`, `${ABBOT}.last`], lines: [
        { says: 'Somebody has put felt on them. Outside, on the edge. I have not said anything. If I said something, he would stop doing it so that I should not notice.' },
        { says: 'You are one of ours. Then I have to be a little stricter with you. I shall begin next week. Have you had breakfast?', when: [{ sect: SECT }] },
        { says: 'Ah. You have sat in all the draughts that we have. There is a book over the bath house which says it better than I can, and there is nothing in it. I am glad that you have come to see me about something else.', when: [{ did: `${ABBOT}.last` }] },
      ], asks: [
        { id: 'gate', ask: 'Why “endure heaven, and heaven yields”?', says: 'It was there when we came. I have always thought that a word had fallen off. I have looked for it in the nettles. A boy asked me last week whether it might not be “ask heaven to dinner”, and I have not been able to get it out of my head.' },
        { id: 'high', ask: 'What is there above the Iron Hall?', says: 'The rods, for those who hold the third rank here, and whom Brother Chen Mo likes. The terrace, for anybody, one seat at a time. And the last mat on the terrace, once for each time that heaven has something to say to you. I have been there six times. One ought to eat first.' },
        { id: 'stance', ask: 'Ask about the stance of the gatekeepers', says: '“There was a soldier,” says the abbot, “who came through here with letters, and stayed for the winter. He showed the stance to a novice, for a bowl of soup. It is the third thing that every one of ours learns now. We never knew what he was called. He complained the whole time about his brother.”', when: [{ knows: STONES }] },
      ],
    }],
    things: { hall: { text: [{ says: ['“Core disciples, with an elder.” The door is ajar. There are a great many candles, and the roof is old. One of the elders is asleep on a ladder, with a bucket. He opens one eye, sees the badge at your belt, and hands you the bucket.'], when: [{ sect: SECT }, { sectRank: 3 }] }] } },
    tasks: [
      {
        id: `${ABBOT}.soldier`, title: 'He stayed for the winter', land: L, when: { realm: 2, hours: [5, 10], done: [`${ABBOT}.soles`, `${L}:fourthWall.square`] },
        asks: ['You tell him about the wall, and the nine posts, and a sergeant who is still waiting to hear whether his letters came down. Abbot Kong Jue stands on one leg for a while. “There was a soldier here,” he says. “It is a thing that we tell the small ones. He taught us how to stand, for soup. I had always thought that somebody had made him up.”'],
        parts: [
          { is: 'marks', says: 'If he was here for a whole winter he will have left something lying about.', marks: [
            at('practicePost', 'The practice post in the court. Before it two feet have been worn into the stone, the left one forward. Four hundred years of novices have stood in them. You have stood in them yourself, up there, on a wall.'),
            at('oldBowl', 'At the back of the shelf in the hall, behind the bowls for the dead, is one of tin. A square is scratched in the bottom, with a notch in it. It has been washed every day with the others, and nobody knows why it is there.'),
            at('gutterStone', 'Under the eaves, where it is dry, somebody has scratched strokes for the days. There are ninety-one. After the fortieth it says: “He would say that these are crooked.”'),
          ] },
          { is: 'marks', nextDay: true, says: 'Novice Zhu is used to lists. Ask him where letters go that nobody has ever sent.', marks: [at('letterBox', 'He brings a box of them. The lowest is one leaf, folded small. “Brother,” it says. “I have arrived.”')] },
        ],
        end: '“Take it up to him,” says the abbot. “We are four hundred years late as it is.” He has the tin bowl in his hand. That evening it is standing in the first row, and there is soup in it.',
      },
      {
        id: `${ABBOT}.stool`, title: 'Somebody to stand next to', land: L, when: { hours: [5, 10], done: [`${ABBOT}.soles`] },
        asks: ['He is standing next to you. You do not know for how long he has been doing it. Novice Zhu has lost his voice, and is holding a sandal by the wrong end. “Go on with what you were doing,” says Abbot Kong Jue. “I only wanted to ask you something. Everybody always asks me.”'],
        parts: [
          { is: 'choose', says: '“There is a boy here who is afraid of thunder,” he says, “in this monastery. What would you say to him?”', options: [
            { id: 'pass', label: '“That it passes.”', says: '“Yes,” says the abbot. “I said that. He asked, ‘And then?’” He rubs his nose. “I said, then there is another one. It was not my best day.”' },
            { id: 'too', label: '“That you are afraid too.”', says: 'The abbot looks round, and bends down to you. “I am,” he says. “Each time. I had thought that it was better if they did not know.” He straightens up slowly. “I wonder why I thought that,” he says.' },
            { id: 'nothing', label: 'Sit with him, and say nothing', says: '“That is what Elder Mo Gang does,” says the abbot. “He says good night to all the doors. He thinks that I do not know. He thinks that THEY do not know.” He counts on his fingers how many people there are who think so.' },
          ] },
          { is: 'choose', says: '“And another,” he says. “When I was made abbot they gave me that staff. Nobody has told me what it is for. I put it by the door when I come in. What do you think?”', options: [
            { id: 'lean', label: '“To lean on.”', says: 'He tries it. He leans. It holds. “Well, now,” says Abbot Kong Jue. All that day he goes about the monastery and leans on it in different places.' },
            { id: 'dent', label: '“To make the dent.”', says: 'You both look at the small round hollow by the door, which seven people have made by putting something down before they went in. “So it is for putting down,” he says. He says it twice.' },
            { id: 'next', label: '“To give to the next one.”', says: '“Yes,” he says, after some time. “That does take a load off.” He weighs it in his hand as if it had only now got any weight. “He is eight,” he says. “He sleeps through the bell. We shall see.”' },
          ] },
        ],
        end: 'Then he looks at your sandals, on the soles, first the one and then the other. He nods to Novice Zhu, like one expert to another, and goes away on the sides of his feet.',
      },
      {
        id: `${ABBOT}.errand`, title: 'Something small for the monastery', land: L, again: true, pay: { stones: 12 }, when: { hours: [5, 10], sect: SECT, sectRank: 1, done: [`${ABBOT}.stool`] },
        asks: ['“There is a list,” says Abbot Kong Jue. “I made it in the night. It is all things that nobody has been told off to do, because nobody would think that anybody had to.” It is quite long, and at three of the places he has drawn a small sandal.'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          at('footBench', 'Sit down on the bench at four hundred, and see whether it is still comfortable. It is. You add: “Loose nail, left.”'), at('ironWall', 'In the Iron Hall, see whether there is a towel on the nail. There is. Turn it, so that the thin place is somewhere else.'), at('endCell', 'Go past the end cell, on the left, and do not hurry. The hatch opens a crack as you go by, and shuts. Tick.'), at('staffDoor', 'And come back here.'),
        ] }],
        end: 'He ticks them off. “It has been a great weight on my mind, that towel,” says the abbot. You had thought that he was joking.',
        later: { ends: ['He ticks them off. At the bottom he has written: “Whoever does this list, has he had soup?” You have to say yes or no.', 'He ticks them off. The nail in the bench has gone. So somebody else has been sitting there with a hammer.', '“And the hatch?” he says. “It opened,” you say. He writes that down on another piece of paper, which he keeps in his sleeve.'] },
      },
      {
        id: `${ABBOT}.last`, title: 'A cup for the guest', land: L, gives: { insight: 'heaven' }, when: { realm: 3, sky: ['snow'], hours: [5, 10], sect: SECT, sectRank: 2, done: [`${ABBOT}.stool`] },
        asks: ['It is dark over the peak, and it has begun to mutter. Abbot Kong Jue is sitting in the open doorway with a small stove and a pot. There are three cups. “Sit down,” he says. “This is the higher teaching. It is mostly a matter of not letting it boil.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          { id: 'cup', says: 'He pours out yours, and his own, and puts the third on the threshold.' }, { id: 'near', after: 20, says: 'It is over the gate. You look at your cup. There are rings in the tea, one inside another, and they are running inwards.' }, { id: 'here', after: 20, says: 'White. There is no noise, or it is all noise. It has gone in at one end of the courtyard, and out at the other. It went past the threshold on tiptoe.' }, { id: 'after', after: 12, says: 'It drips from the roof. Somewhere below forty small people are letting out their breath.' },
        ], spoilt: { rose: 'You were on your feet. “Sit, sit,” says the abbot. “It only thinks that you are going to say goodbye.” He warms up the pot again.' } }],
        end: 'The third cup is empty. The abbot looks at it, and at you, and you both look at the roof, for a hole. “It evaporates,” says Abbot Kong Jue at last. “I expect.” He washes all three.',
      },
    ],
  },

  // ---- 159 The Rod Terrace
  {
    id: RODS,
    people: { chen: {
      offers: [`${RODS}.fast`, `${RODS}.nines`, `${RODS}.guest`],
      lines: [{ says: 'Branches! Like a pear tree in winter, only that it is all at once. I have drawn it for them down in the kitchen, in flour. They say that I always told it better before. I do not mind. It was not true before.', when: [{ did: `${RODS}.fast` }] }],
      asks: [
        { id: 'may', ask: 'Who may do the chains?', says: 'Whoever has got the third rank in the house, because by then the Iron Hall has had them. Everybody else sits with me in the shelter. It is no disgrace. It has a roof, and the tea is there. I have met such nice people who were not allowed out.' },
        { id: 'ninefold', ask: 'Why are there nine of them?', says: '“Each holds up the one beside it?” says Brother Chen Mo. He looks along the row, moving his lips. Then his hair stands up. “Then if the eighth is loose, it is the ninth that gets it,” he says. “And I always stand by the ninth. I have a hook there. For my COAT.”', when: [{ knows: NINE }] },
      ],
    } },
    newThings: [
      { id: 'shelter', by: 'chen', name: 'The shelter', use: 'Get in under it', text: [{ says: ['It has a stone roof, and turf on the stone, and on the turf a frying pan, upside down. There are two stools. On the wall is a tally: four strokes for him, and next to it, under “kettle”, eleven.'] }], seat: 'You have both your feet on the wooden rail, as one is told to. It rumbles. Brother Chen Mo passes you a biscuit, by the edge.' },
      { id: 'plan', by: 'rods', name: 'Nine rings cut in the rock', use: 'Follow the groove', text: [
        { says: ['From each ring a groove runs to the next, as deep as a finger, and filled with something black. It has to be black in one place and shiny in another. That much you can see. It has not been drawn by the same people who put up the rods. It is much older.'] },
        { says: ['You walk along the groove from ring to ring. It is a very good piece of work. It does not lead the lightning away at all, it hands it on, from one to the next, until it has got tired. By the ninth it is about as strong as a slap.'], when: [{ did: `${RODS}.nines` }] },
      ] },
    ],
    tasks: [
      {
        id: `${RODS}.guest`, title: 'Not allowed out', land: L, again: true, when: { sky: ['snow'] },
        asks: ['“You stay in here,” says Brother Chen Mo, “with your feet on the wood, and you tell me what you see. I am out there with my back to it, you understand. I never see it. I have been asked about it so often, and I have to make it up.”'],
        parts: [{ is: 'guess', tries: 1, says: 'It is all white for a moment. Which of the nine was it?', wrong: '“Was it?” says Brother Chen Mo. He goes and puts his hand on it. “Cold,” he says. “But I like to think of it.”', among: [
          { id: 'r2', label: 'The second', tell: 'When you can see again there is a green stripe across everything, and it is thickest close beside the shelter.' }, { id: 'r5', label: 'The fifth', tell: 'It is snowing everywhere, except round the middle one. There it is raining.' }, { id: 'r7', label: 'The seventh', tell: 'They are all humming, and it is a chord, and there is a note missing, high up, third from the end.' }, { id: 'r9', label: 'The ninth', tell: 'The blob on top of the ninth is glowing, dark red, like the end of a pipe.' },
        ] }],
        end: '“And what did it LOOK like?” he says. You tell him. He listens with his mouth open. He has stood under it for thirty years. “Did it really?” he says. “Did it really?”',
        later: { ends: ['You tell him. “I shall say that to the next one who asks,” he says. “It is so much better than mine.”', 'The kettle has been struck. That makes twelve.', 'His hair stands up. You both look at it. It lies down again. “That was nothing,” he says. “That was only passing.”'] },
      },
      {
        id: `${RODS}.nines`, title: 'One after another', land: L, when: { realm: 3, done: [`${RODS}.guest`] },
        asks: ['“It used to be a slap,” says Brother Chen Mo. “When I was new. Now it is a mule. Something has got into it.” The groove in the rock goes from ring to ring. It ought to be black all the way. You could look at it on a quiet day. It is very seldom a quiet day.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('ringOne', 'By the first ring it is black, and as hard as glass. That is as it should be.'), at('ringFour', 'By the fourth there is moss in it. It is very pretty moss. It must have come up here for the quiet.'), at('ringSeven', 'From the sixth to the seventh there is only ice. And there is a biscuit.')] },
          { is: 'solve', says: 'It has to be able to go from each to the next, and it has to get tired on the way. So what does one do, and what does one do last?', right: ['clean', 'dry', 'fill', 'tread'], wrong: 'Brother Chen Mo lies down as a precaution. “I should not leave it like that,” he says from below.', turns: [
            { id: 'fill', label: 'Fill the groove with charcoal' }, { id: 'iron', label: 'Lay an iron bar in it' }, { id: 'tread', label: 'Tread it hard, from first to ninth' }, { id: 'clean', label: 'Scrape out the moss and the ice' }, { id: 'loose', label: 'Undo the ninth, to be safe' }, { id: 'dry', label: 'Dry the rock with a hot stone' },
          ] },
        ],
        end: 'It comes that same evening. You hear it go from one to the next, nine times, each a little more quietly than the last, like somebody going upstairs. At the end Brother Chen Mo gets a slap. He is beside himself with joy.',
      },
      {
        id: `${RODS}.fast`, title: 'His turn to look', land: L, gives: { insight: 'lightning' }, when: { sky: ['snow'], done: [`${RODS}.chains`, `${RODS}.guest`] },
        asks: ['Brother Chen Mo has stood under it for thirty years with his back to it, and has never seen it once. Today it is coming over from the pass, and you have the third rank, and two hands. You take the chains off his hook. “You are sitting in the shelter,” you tell him, “with your feet on the wood.” He looks at you as if you had said it in another language.'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'chain', says: 'Make all nine fast, before it gets here. He is calling out from the shelter what you are doing wrong.', within: 110, marks: [
            { id: 'chain1' }, { id: 'chain2' }, at('chain3', '“The third sticks!” he calls. “Give it a … yes. Like that.”'), { id: 'chain4' }, { id: 'chain5' }, at('chain6', 'They have begun to hum. It is a chord, and he sings the note that is missing.'), { id: 'chain7' }, { id: 'chain8' }, at('chain9', 'The ninth. It has a blob on its head. You make it fast, and take your hand away, and turn your back, as one does.'),
          ], spoilt: { stung: 'It had not quite made up its mind, and there was your elbow. You are sitting down. “Is it bad?” he calls. “Shall I come out?” He has half got up, and he wants so much to stay where he is. You tell him no.' } },
          { is: 'marks', says: 'Now stand still, and look at his face, and not at the sky.', marks: [{ id: 'shelter', after: 4 }] },
        ],
        end: 'It is all white. You see a man of sixty with his mouth open, and both his feet on the wood. He does not say anything until the tea is cold. “It has got BRANCHES,” says Brother Chen Mo. He looks along the rods. “All these years,” he says to the ninth. “You might have said.”',
      },
    ],
  },

  // ---- 160 Frostmarch Hold
  {
    id: HOLD,
    people: {
      nuan: { works: [{ is: 'rooms', inn: `${HOLD}.over` }] },
      zhai: { offers: [`${HOLD}.pack`] },
    },
    newPeople: [
      { id: 'qiao', by: 'zhai', name: 'Midwife Qiao', who: 'She sees to the beginning of people, and in between to the rest of them.', look: 'oldWoman', hours: [6, 21], serves: ['doctor'], lines: [
        { says: 'Show me your fingers. All of them. You would not believe how many people come in here and say that it is their stomach.' },
        { says: 'You dug me out this morning. It was a girl. She has a great deal of hair, and she was furious. I told her that somebody had been shovelling since four on her account.', when: [{ did: `${HOLD}.doors` }] },
      ], asks: [{ id: 'cold', ask: 'What does one do about frostbite?', says: 'You do NOT rub it with snow. Whoever says that is going to be shown the door. In under somebody’s arm with it, and wait, and it will hurt, and that is good. If it does not hurt you come to me, and you come quickly. And one does not blow on a baby’s nose. I do not know why people do that.' }] },
      { id: 'cen', by: 'coats', name: 'Coat-Maker Cen', who: 'She cuts for the weather, and not for the figure.', look: 'townswoman', hours: [7, 19], lines: [
        { says: 'Turn round. Yes. The wind has been going in there, and there, and out down there. Who made you that? A tailor. I can see that. This wants somebody who has been cold.' },
        { says: 'It is I who sew the coat by the gate. Every few years it is worn through, and one night I change it for another. Nobody has ever noticed. There are always two walnuts in it, and I do not put those in.', when: [{ met: 'cen', days: 3 }] },
      ], works: [{ is: 'order', maker: `${HOLD}.coats` }, { is: 'gift', likes: ['rabbit_fur', 'wolf_pelt', 'spirit_thread', 'honey_cake'], says: 'She blows into it, and holds it against her cheek, and then against yours. “That will do for a collar,” says Coat-Maker Cen. If it is a cake she says the same.' }] },
      { id: 'fu', by: 'zhai', name: 'Quartermaster Fu', who: 'He sends people up the pass with everything that they have forgotten.', look: 'guard', hours: [5, 20], offers: [`${HOLD}.route`], lines: [
        { says: 'Rope? Lamp? Something hot? Somebody who knows that you have gone? No? You were going to go up there with a sword. The mountain has not got a sword. It would not be fair.' },
        { says: 'I have you down as “comes back”. It is a short column.', when: [{ did: `${HOLD}.route` }] },
      ], works: [{ is: 'borrow', lender: `${HOLD}.stores` }] },
    ],
    newThings: [{ id: 'greyCoat', by: 'cen', name: 'A coat that nobody has ordered', use: 'Ask whose it is', hidden: { until: [{ bond: 'cen', of: 2 }], hint: 'She throws a cloth over something on the table when you come in. “That is nothing,” says Coat-Maker Cen. “That is for nobody.” She does not know you well enough.' }, offers: [`${HOLD}.coat`], text: [
      { says: ['It is grey, and as thick as a door. There is no name in it, and the size is “anybody”.'] },
      { says: ['There is another one begun. It has only the one sleeve as yet. She has time, she says. This one is going to last four winters. She looks at you over the needle, and for once she smiles.'], when: [{ did: `${HOLD}.coat` }] },
    ] }],
    inns: [{
      id: `${HOLD}.over`, place: HOLD, name: 'Over the soup',
      rooms: [
        { id: 'loft', name: 'A mat over the kitchen', says: 'The heat comes up through the floor, and so does the soup, and so does what people say about other people. By midnight you know the whole street.', price: 1 },
        { id: 'front', name: 'The room on the street', says: 'One hears everybody who comes home. Three knocks, and a door. Three knocks, and a door. You count them in without having meant to, and then you are asleep.', price: 3, quiet: true },
        { id: 'chimney', name: 'The room behind the chimney', says: 'It has no window, one warm wall, and a bed as deep as a boat. Hostess Nuan gives it to people who have been out in it. She can tell by the coat.', price: 3, quiet: true, when: [{ did: `${HOLD}.doors` }] },
      ],
      book: ['“Came in at night. Had soup. Was told to have more soup.”', '“I knocked twice. Nobody came. I should like to say that it was very cold, and that I now understand the story.”', '“It says here to put something in the pocket. I had only a button. It is a good button.”', '“My coat was a one-bowl coat. I have bought another.”', '“Everybody touches the stove.” Under it, in nine different hands: “Yes.”', '“For the hostess: the man in the front room did not come home. We went and looked. He was at the midwife’s. It is a boy.”'],
    }],
    makers: [{
      id: `${HOLD}.coats`, place: HOLD, who: 'cen', name: 'Coat-Maker Cen’s table', says: 'It is as long as a door, and there is a cat at the warm end of it. “Fur inside,” says Coat-Maker Cen. “The beast knew that. It is only people who wear it the wrong way round, in order to be looked at.”',
      makes: [{ what: 'hemp_robe', n: 1, uses: [['spirit_grass', 6], ['rabbit_fur', 1]], hours: 4 }, { what: 'furn_cushion', n: 1, uses: [['rabbit_fur', 6], ['goose_feather', 8]], hours: 8 }, { what: 'beast_hide_robe', n: 1, uses: [['wolf_pelt', 5], ['rabbit_fur', 6]], hours: 24 }],
      done: '“Stand in the door with it,” says Coat-Maker Cen, and pushes you out, and looks to see whether you shiver. You do not. She lets you in again. “Good,” she says. “The cat has slept on it. That is extra.”',
    }],
    lenders: [{
      id: `${HOLD}.stores`, place: HOLD, who: 'fu', name: 'The stores by the gate', says: '“It belongs to the Hold,” says Quartermaster Fu. “You sign for it. If you do not come back I send somebody to look for it, and if you should happen to be next to it, so much the better.”',
      things: [
        { id: `${HOLD}.shovel`, name: 'A snow shovel with a name', says: 'It is called Aunt. The handle is worn in two places, and your hands go there by themselves. For digging out things that have been snowed on, people included.', days: 12, back: 'He hangs it up. “Did she behave?” he says.' },
        { id: `${HOLD}.rope`, name: 'Forty paces of good rope', says: 'It has a red thread in it at each ten paces, so that one can feel in the dark how much there is left of it.', days: 12, back: 'He lets it run through his fingers from one end to the other with his eyes shut. “Four,” he says. “Good.”' },
      ],
      late: '“I had begun to put on my boots,” says Quartermaster Fu.',
    }],
    tasks: [
      {
        id: `${HOLD}.coat`, title: 'The coat that nobody changes', land: L, sub: 'Coat-Maker Cen', gives: { karma: 1 }, when: { hours: [19, 5] },
        asks: ['A coat is lying on her table that nobody has ordered. It is grey, and very thick, and there is no name in it. “It is time again,” says Coat-Maker Cen. “The one by the gate has a hole under the arm. Somebody will be out in it tomorrow. But I am getting stiff, and the street has nine windows. And they must not know that it is changed. They must think that it lasts.”'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'coat', marks: [
            at('cenTable', 'She has rubbed the elbows with ash, and trodden on the hem. It has taken her four winters to learn how one makes a new coat old.'),
            at('underWindow', 'Hostess Nuan’s window. She is counting bowls. You go by under the sill, with a coat in your arms, like somebody taking home a drunken friend.'),
            at('coatHook', 'The hook. The old one comes off. It is still warm. You hang up the new one, with the collar crooked, as it always was.', 5),
            at('cenDoor', 'Snow Warden Zhai is standing at the corner. He looks at the old coat. “Evening,” he says, and turns round, and digs out a door that has no snow in front of it.'),
          ], spoilt: { seen: 'A shutter opened. “Who is there?” You stood quite still, with your arms out, and were a coat. After a while the shutter closed. But you had better begin again. One does not get away with that twice.' } },
          { is: 'choose', says: '“The two walnuts have to go across,” says Cen, “and something of one’s own with them.” What do you put in?', options: [
            { id: 'flint', label: 'Something to make a fire with', says: 'She nods. “A practical one,” she says. In the spring somebody comes back over the pass who ought not to have come back over the pass. He has the coat on, and does not say how he did it. He only holds it very carefully when he takes it off.' },
            { id: 'word', label: 'A slip with the way to the soup', says: '“Third door on the left,” you write. “Knock three times. Do not touch the stove.” It is the most read thing that you have ever written. It has had to be copied out twice.' },
            { id: 'walnut', label: 'A third walnut', says: '“Hm,” says Coat-Maker Cen. The next time that you go by the gate there are four in it, and the time after that seven. Nobody knows where it is going to end. There has never been a tree in the Hold.' },
          ] },
        ],
        end: 'She cuts up the old coat that same night, for mitten linings. “It has kept a hundred and four people warm,” she says. “I have a notch for each of them, in the hem. They all thought that they were the only one.”',
      }, {
        id: `${HOLD}.pack`, title: 'A bag for the pass', land: L, when: { hours: [5, 20] },
        asks: ['“They pack as if they were going on a visit,” says Snow Warden Zhai. “All the good things at the bottom.” In front of him is a bag that was brought down off the pass last night with a man. “He is in the kitchen, with his feet in a bowl. Pack it so that he would not have been in the kitchen,” he says.'],
        parts: [{ is: 'solve', says: '“What do you need when you have fallen in and it is dark? That has to come out first, so it goes in last. What do you need only if you have to stay the night? That goes right down. And in between is what one eats while one is walking.”', right: ['blanket', 'food', 'rope', 'lamp'], wrong: '“Now you are in a hole,” says Snow Warden Zhai, “in the dark, and you are taking out a blanket, and a ham.” He tips it out again.', turns: [{ id: 'lamp', label: 'Lamp and flint' }, { id: 'food', label: 'Buns, and something with fat in it' }, { id: 'mirror', label: 'A good robe, for arriving in' }, { id: 'blanket', label: 'The blanket' }, { id: 'rope', label: 'The rope' }] }],
        end: 'He closes his eyes, puts in his hand, and has the lamp. He nods. In the kitchen somebody sneezes, and says that he would like to try it as well.',
      },
      {
        id: `${HOLD}.route`, title: 'Poles as far as the shrine', land: L, again: true, pay: { stones: 14 }, when: { hours: [5, 16], done: [`${HOLD}.pack`] },
        asks: ['“When it blows one does not see one’s own knees up there,” says Quartermaster Fu. “So there are poles, with a rag at the top. And every week the wind has one or two of them.” He loads four on to your shoulder. “If you find somebody holding on to one,” he says, “bring them along.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'poles', marks: [at('pole1', 'The first, by the bend. You lean on it with all your weight. It will do.'), at('pole2', 'The second. From here one can see the first. That is the whole idea.'), at('pole3', 'The third has not blown over. A goat is rubbing its back on it. You wait until it has done.'), at('pole4', 'And the last, by the shrine. You look back, and there is a road.')], spoilt: { lost: 'You put them down for a moment, and they are on their way to Snowmelt. They slide very well. Go back and get four more.' } }],
        end: 'You come down along them. It has begun to blow, and you see one, and then the next, and never more than one. You had not known what a friendly thing a rag is.',
        later: { ends: ['Somebody has tied a mitten to the third one instead of the rag. It waves.', 'You come down along them with your eyes shut, to try it out. You get as far as the goat.', 'At the last there are footprints that go from pole to pole, and hold on to each. They are quite fresh. He is in the kitchen.'] },
      },
    ],
  },

  // ---- 161 Pinewatch
  {
    id: PINE,
    topics: [{ id: WOOD, place: PINE, name: 'What a tree says when one knocks', says: '“Come in,” if it is hollow. If it says nothing, take off your hat.' }],
    people: { shan: {
      offers: [`${PINE}.tracks`, `${PINE}.nobody`],
      works: [{ is: 'judge', eye: `${PINE}.knock` }],
      lines: [{ says: 'My wife has asked which of us is the forester now. I said that it was still me. She knocked on me, to see.', when: [{ did: `${PINE}.fell` }, { eye: `${PINE}.knock`, of: 3 }] }],
      asks: [{ id: 'grove', ask: 'Tell him about the grove that walks', says: 'He puts down the axe very carefully. “How far?” he says. A stride in a year, you say, or two if it is dry. He takes you out behind the house. There are nine pins there in the ground, in a line, and each has a date. “I have not told anybody,” says Forester Shan. “I thought that it was the house.”', when: [{ knows: 'southernWilds:walkingGrove.grove' }] }],
    } },
    newThings: [
      { id: 'board', by: 'stump', name: 'A board with paths burned into it', use: 'Follow one with your finger', text: [
        { says: ['“HOLD: along the logs. LOWTHAW: along the stream. LASTCHIMNEY: nobody goes there. (Somebody goes there, about six.) HIGH WOOD: only if you have told my wife.” There are small marks beside the paths, pine cones, and one of them has been burned in twice: “WHERE IT STANDS. You will see.”'] },
        { says: ['It is winter, and the board has a hat on. Shan has hung a slate under it: “HIGH WOOD: under the ledge it has gone ‘whumpf’. So no. HOLD: along the poles. If you see a white thing as big as a haystack, it is only going home. Say good evening.”'], when: [{ season: 'winter' }] },
      ] },
      { id: 'stands', by: 'shan', name: 'A tree with an axe in it', use: 'Knock', hidden: { until: [{ did: `${PINE}.nobody` }] }, text: [{ says: ['The axe has been in it for a hundred years, and the bark has closed round it up to the handle, as one closes one’s hand on something. Forester Shan greases the handle in the autumn. You knock. “Come in,” says nobody. But it was very nearly said.'] }], seat: 'It is warm on the side where the axe is. The snow does not lie there. You lean your back against it, and it leans back.' },
    ],
    eyes: [{
      id: `${PINE}.knock`, place: PINE, name: 'Come in!', skill: 'woodcutting', says: '“You do not look up,” says Forester Shan. “Everybody looks up. One knocks, and smells it, and looks at what is lying round its feet.” He takes off his hat to the first one.',
      answers: [{ id: 'cloud', label: 'Cloud pine, and sound' }, { id: 'iron', label: 'Ironwood' }, { id: 'hollow', label: 'It is hollow' }, { id: 'leave', label: 'Leave that one alone' }],
      lots: [
        { id: 'white', right: 'cloud', says: 'The bark comes off in thin white sheets, like paper. The knock goes up, and you hear it arrive at the top. It smells of cold and a little of lemon.', why: 'If the knock gets to the top, there is nothing in the way.' },
        { id: 'stone', right: 'iron', says: 'You knock, and hurt your knuckles. The tree is not as thick as your leg. There is a broken saw lying in the needles.', why: 'It sinks in water, too. They tried to float a raft of it, once.' },
        { id: 'owl', right: 'hollow', says: 'You knock, and it takes a moment. Then somebody inside turns round.', why: '“Come in,” says Shan, and takes his hat off again. It is an owl. They have known each other for years.' },
        { id: 'ring', right: 'leave', says: 'It is straight, and tall, and as good as two houses. Round the foot of it is a ring of small stones, and in every gap between two stones lies a nut.', why: 'It is somebody’s. It does not matter whose.' },
        { id: 'sawdust', right: 'hollow', says: 'It is a beautiful trunk. At the foot is a little heap of brown dust, as fine as flour, and it is warm.', why: 'Ants. There is still bark, and there are still needles, and there is nobody at home.' },
        { id: 'rust', right: 'iron', says: 'The bark is nearly black, and runs with red where it has rained. The needles are so stiff that they stick in your sleeve.', why: 'It drinks the iron out of the hill. One cuts it on the coldest day in the year, or not at all.' },
        { id: 'scar', right: 'leave', says: 'There is a black stripe down it, from the crown to the root, as wide as your hand. The needles on that side have grown twice as long as on the other. Your hair is lifting.', why: 'It has been spoken to. One does not go and cut down somebody who has been spoken to.' },
        { id: 'moss', right: 'cloud', says: 'There is grey moss on it, on the one side only, and on the other the bark is white. A drop of resin has run down it, quite clear, and has a gnat in it.', why: 'It is healthy, and it knows where north is.' },
      ],
      ranks: ['Hurts his knuckles', 'Is asked in', 'Takes off his hat in time'], gives: [{ topic: WOOD }, { skill: 'woodcutting' }],
    }],
    tasks: [
      {
        id: `${PINE}.tracks`, title: 'Whom the party is for', land: L, again: true, pay: { itemId: 'pine_resin' }, when: { hours: [17, 21] },
        asks: ['There is a block of salt on the edge of the wood, for whoever comes. Every morning it has been pushed over. “I do not mind who it is,” says Forester Shan. “I only like to know whom I am giving a party for. I cannot stay up for it myself. I snore. They have complained.” He gives you the new block, and his second-best blanket.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'salt', marks: [
          at('saltPost', 'You put the salt on its post, and rub your hands clean with snow. Then you go backwards, in your own steps, as he has shown you.'),
          at('hide', 'You lie down behind the stump, and pull the blanket over your head. The dog has come along. She lays her chin on your back, and sighs.', 10),
          at('dusk', 'It gets dark from below. First there is nobody. Then there is still nobody, but it is standing nearer.', 12), { id: 'watch', after: 12 },
        ], spoilt: { stirred: 'You moved your foot. Out there, all at once, there is a great deal of nothing. The dog takes her chin away. Begin again, further back.' } }],
        end: 'A deer. She looks towards the house, and stamps. Then eleven more come out from between the trees, where you had been looking the whole time. They take turns. The smallest cannot reach. So you know what you will tell him: he is to make the post lower.',
        later: { ends: ['A boar. She has brought the family. The salt lasts for as long as it takes them to notice it, and then they have the post as well. “I shall want a bigger post,” says Forester Shan.', 'It is one single wolf. He goes round the block once, and licks nothing, and looks at your blanket for a long time. The dog has not breathed. “He always comes and looks,” says Forester Shan. “I think he is lonely.”', 'Something larger picks the whole block up, and looks at it from underneath, and puts it back. In the morning a frozen trout is lying beside it. “That is for the breakfast,” says Forester Shan, and asks no more.'] },
      },
      {
        id: `${PINE}.nobody`, title: 'Where it stands', land: L, when: { hours: [7, 17], done: [`${PINE}.fell`] },
        asks: ['“There is one up there that I do not knock on,” says Forester Shan. “My father did not either. He only said, ‘You will see.’ I have been seeing it for forty years. I should like it if somebody would go and see it who has not been told anything.”'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('cones', 'There are no cones under it. Everywhere else they lie as thick as gravel.'), at('birds', 'It is full of birds, of all kinds, side by side. Nobody is eating anybody.'), at('axe', 'And at the height of your chest there is an axe in it. It is very old. It has not been struck deep. It has been held on to.'), at('handle', 'There are letters in the handle, worn nearly smooth. “Sorry. I did not know. Shan the Elder.”')], spoilt: { called: 'You called out something, and it was too loud. All the birds have gone up. Now it is only a tree. Go away again, and come back more quietly.' } },
          { is: 'choose', says: 'You tell him what is written there. He has never dared to look so closely. “So he did knock,” says Forester Shan. “With the axe.” He turns his hat round in his hands. “And what did it say?”', options: [
            { id: 'nothing', label: '“It is still thinking about it.”', says: '“A hundred years,” says Forester Shan. “Well, it was a hard knock.” He is much relieved. He had been afraid that it had said something, and that nobody had passed it on.' },
            { id: 'birds', label: '“Ask the birds.”', says: 'He goes up there with you. He stands there. A tit comes down and sits on the handle of the axe, and then on his hat. He does not move until it is dark, and then only because his wife has come with the soup.' },
            { id: 'keep', label: '“It has kept the axe.”', says: '“So that nobody else should,” he says slowly. He goes home, and gets the grease, and comes back. It is not because the axe needs it.' },
          ] },
        ],
        end: 'In the evening he carves something into the stump in the square, very small, beside the pin that has no slip. When you look at it on the way past it says: “Knock first.”',
      },
    ],
  },

  // ---- 162 Coldforge
  {
    id: COLD,
    people: { ying: {
      offers: [`${COLD}.quench`],
      works: [
        { is: 'order', maker: `${COLD}.jade`, when: [{ did: `${COLD}.cut` }] },
        { is: 'craft', craft: 'stone', label: 'Sit down at the cold bench', when: [{ did: `${COLD}.cut` }, { craft: 'stone', rank: 1 }] },
      ],
      asks: [
        { id: 'learn', ask: 'Would you teach me to cut stone?', says: 'I? I cannot teach. I can only shout. Go to Mrs Yan at Stoneshelf, by the sea, she has the patience, and she has the stone. When you know which end of it is up you may have half of my bench. The left half. It is the colder one, but one sees the door from it.' },
        { id: 'melt', ask: 'Why may there not be a fire?', says: 'Frost jade remembers how warm it has been. You carry it past a stove once, and for the rest of its life it is only green. It is so with people as well, says my wife. She says it through the wall.' },
      ],
    } },
    newPeople: [{ id: 'wife', by: 'bench', name: 'Mrs Ouyang', who: 'She lives on the other side of the wall, where the stove is.', look: 'townswoman', hours: [6, 21], lines: [
      { says: 'IS HE EATING? You can speak quite normally. It is only with him that I have to shout. He has a scarf on over his ears, and a hat on over the scarf.' },
      { says: 'He came in on the ninth and sat by the stove, for an hour, with his eyes shut. I did not say a word. I put my feet on his. THEY WERE LIKE TWO FISH.', when: [{ did: `${COLD}.cut` }] },
    ], asks: [{ id: 'up', ask: 'What is upstairs?', says: 'His father’s things. Hammers that have no iron in them, tongs of horn, a saw that is only a string. And a bed. It used to be the warm room. He sleeps up there when he has a big piece on the bench, so as to be near it. I ask you.' }] }],
    newThings: [
      { id: 'anvil', by: 'bench', name: 'An anvil in the yard', use: 'Take up the hammer', works: [{ is: 'bench', craft: 'forging', label: 'Work at the cold anvil' }], text: [{ says: ['Here one heats it indoors, runs out with it, and strikes it in the frost. One has time for nine blows. They say that is why the blades from here are short, and why there is nobody in the village who is fat.'] }] },
      { id: 'stair', by: 'bench', name: 'The room upstairs', use: 'Go up, quietly', text: [
        { says: ['There is a north window, a narrow bed, and along the wall the tools of three generations, each in its own drawer, on felt: a saw that is a string, tongs made of horn, a small copper drum with a mouse’s nest in it. On the bed lies a hat, and it has been put there so as to look like somebody.'] },
        { says: ['The drawers stand open. Somebody has lit a lamp up here, in a corner, behind glass, a long way from everything. A second stool has been carried up. On it lies a pair of gloves, thin ones, and they are in your size.'], when: [{ did: `${COLD}.quench` }] },
      ] },
    ],
    changed: [{ id: 'coldLamp', when: [{ did: `${COLD}.quench` }], model: 'postLanternCream', by: 'stair' }],
    makers: [{
      id: `${COLD}.jade`, place: COLD, who: 'ying', name: 'The bench without a stove', says: '“You put it there. No, THERE, on the felt. You do not say what it is for. It listens,” says Jade Cutter Ouyang. “You tell my wife, and she tells me through the wall, and then it is only between the two of us.”',
      makes: [{ what: 'jade_parts', n: 2, uses: [['spirit_jade', 2], ['iron_ore', 1]], hours: 8 }, { what: 'jade_pendant', n: 1, uses: [['spirit_jade', 5], ['spirit_thread', 1]], hours: 20 }, { what: 'furn_lantern', n: 1, uses: [['spirit_jade', 2], ['copper_ingot', 1]], hours: 24 }],
      done: '“IT IS FINISHED,” says a voice through the wall. “HE SAYS THAT YOU ARE TO CARRY IT HOME ON THE SHADY SIDE.”',
    }],
    tasks: [{
      id: `${COLD}.quench`, title: 'Nine blows', land: L, again: true, gives: { skill: 'forging' }, when: { hours: [6, 19], done: [`${COLD}.cut`] },
      asks: ['“That is a file,” says Jade Cutter Ouyang, and holds up something that is not one yet. “I cannot buy them. They have to be hit in the frost, or they are too soft for jade. The stove is on my wife’s side, and the anvil is in the yard, and I am not allowed to run any more.”'],
      parts: [{ is: 'marks', inOrder: true, within: 45, holding: 'tongs', marks: [{ id: 'stove', says: '“MIND THE CAT!” It is red. It is orange. Now!' }, { id: 'yard', says: 'Out. The frost takes hold of it at once. You can hear it doing it.' }, { id: 'anvil', says: 'Three. Six. It is going grey. Eight. Nine. It rings differently on the ninth.' }, { id: 'snow', says: 'And into the snow with it. It screams.' }], spoilt: { grey: 'It has gone grey, and you were still in the doorway, being polite to the cat. “AGAIN,” say both sides of the wall.' } }],
      end: 'He draws it once over a splinter of jade, with his ear close to it. It sounds like a small animal eating. “That,” he says, “is a file. It is the first for three years that I have not had to swear at.”',
      later: { ends: ['“A bit coarse,” he says. “I shall use it for the outside.” It is hung on a nail of its own.', 'The ninth blow rang. “DID YOU HEAR THAT?” calls Mrs Ouyang. He had heard it.', 'A short one, very fine. He puts it behind his ear, and forgets it there, and looks for it all afternoon.'] },
    }],
  },

  // ---- 163 Warmwater, and 167 The pool is scrubbed
  {
    id: WARM,
    people: { bo: {
      works: [{ is: 'gift', likes: ['dark_honey', 'lotus_seed_cake', 'honey_cake', 'dew_lotus'], says: '“That is not necessary,” says Bath Father Bo, and takes it. He looks in his book. “I see that there is a towel put by in your name,” he says. There had not been one a moment ago.' }],
      lines: [
        { says: 'Your towel is on the hook. I have written “reserved” over it. Somebody asked whom it was reserved for, and I said that that was exactly what “reserved” meant.', when: [{ bond: 'bo', of: 2 }] },
        { says: 'Today there is no water in it. Look well: that is what you have all been sitting in. When it fills again, whoever has scrubbed goes in first. That is the only rule that my father wrote down.', when: [{ event: 'scrubDay' }] },
      ],
      asks: [{ id: 'herbs', ask: 'What do you put in the medicine pool?', says: 'Whatever you bring. Dew lotus, if one has been thinking too much. Bloodvine, if one has been hit. Spirit grass, if one has only read about being hit. You throw it in yourself, and you go in after it, and you stay until the colour has gone out of the water. It has gone into you then.' }, { id: 'pipe', ask: 'Tell him what a pipe can say', says: '“One is ‘I am here’,” says Bath Father Bo, and writes it on the wall, over the towels. “Two is ‘look out’. And a pause is ‘please’?” He stands before that one for some time. “So whenever I lay there with my ear on it, and it was quiet,” he says, “that was them being polite.”', when: [{ knows: 'mirageSands:waterUnderTheSand.knocks' }] }],
      offers: [`${WARM}.pipe`],
    } },
    things: { pool: { works: [{ is: 'pool', pool: `${WARM}.five`, label: 'See which pool' }] } },
    newThings: [
      { id: 'book', by: 'bo', name: 'The bath book', use: 'See who is in for today', text: [
        { says: ['“Mornings: backs. Noon: knees. Afternoons: anybody. Evening: the Hus, separately.” Everybody has a line and a towel. There is a column for “too hot” and a column for “said that it was not too hot”, and it is always the same names.'] },
        { says: ['“Mornings: backs. Noon: knees.” Between noon and the afternoon a line has been ruled in red, and it is yours. After it stands: “The corner pool. Do not knock.”'], when: [{ bond: 'bo', of: 2 }] },
      ] },
      { id: 'bench', by: 'pool', name: 'A warm stone bench', use: 'Lie down on it', text: [{ says: ['The pipe runs through under it. One lies here afterwards, in a row, wrapped up like dumplings, and is not to talk. Somebody at the end is snoring in time to the water.'] }], seat: 'All that aches in you comes up to the surface, looks round, and goes. There is nothing to be done about anything until you have got dry.' },
      { id: 'newWater', by: 'pool', name: 'The first water', use: 'Watch it come in', hidden: { until: [{ event: 'scrubDay' }] }, text: [{ says: ['It comes in from the hill, over the new white floor, hardly deeper than a hand, and steams like a horse. It goes round the painted fish. Then it takes him in its mouth, and he begins to swim.', 'They all stand round the edge with their brooms and look, and nobody makes a joke until it is up to his fin.'] }] },
    ],
    pools: [{
      id: `${WARM}.five`, place: WARM, name: 'From the lowest to the top', says: 'The water comes out of the hill boiling, and has calmed down a little at every step. “First you wash,” says Bath Father Bo. “Then you begin at the bottom. Nobody has ever been sorry that he began at the bottom.”',
      pools: [
        { id: 'low', name: 'The lowest pool', heat: 1, says: 'It is as warm as somebody else’s bed. Everyone who has ever sat in it is in it still, a little. You nod to a hat, and it nods back.' },
        { id: 'middle', name: 'The middle pool', heat: 2, says: 'You go in up to the knee, and stop, and pretend to be looking at the view. Then the rest. Whatever has been frozen since Pinewatch lets go of you, one thing at a time, and says that it is sorry.' },
        { id: 'herb', name: 'The medicine pool', heat: 2, says: 'It is brown, and smells like the inside of a cupboard. You lie there and are made into tea.', herbs: [['dew_lotus', 2], ['bloodvine', 1], ['spirit_grass', 4]] },
        { id: 'corner', name: 'The corner pool', heat: 3, says: 'There is a wall on two sides of it, and room for one. The snow falls straight down between the walls, and gets as far as your nose. Outside somebody says, “Is that one free?” and Bath Father Bo says, “No.”', when: [{ bond: 'bo', of: 2 }], shut: '“That one is reserved,” says Bath Father Bo. “For whom?” He looks at you kindly. “For whoever I should reserve it for,” he says.' },
        { id: 'fresh', name: 'The first water', heat: 3, says: 'It has not been sat in by anybody. It is so clear that you can see the fish between your feet, and he can see you. Your skin rings. By tomorrow it will be a bath again, and today it is still a spring.', herbs: [['dew_lotus', 1], ['mountain_plum', 2]], when: [{ event: 'scrubDay' }], shut: '“Now it is only water,” says Bath Father Bo. “You want it fresh? Then come on scrubbing day, and bring a brush.”' },
        { id: 'top', name: 'The top pool', heat: 4, says: 'There are three people in it, as red as lobsters, and none of them is going to be the first to say anything. It does not feel hot. It feels like being thought about, very hard, by a hill. When you get out it is evening, and your bones have been put back in a better order.', when: [{ did: `${WARM}.source` }], shut: '“It is a bit slack today,” says Bath Father Bo. “Something is wrong with the pipe. Up there that makes no sense at all.”' },
        { id: 'source', name: 'Where it comes out', heat: 5, says: 'It comes out of the hill here, and it has never met anybody. You have four breaths. In the third you see all your bones, quite clearly, like the beams of a house when the lamp is behind them.', when: [{ did: `${WARM}.source` }], shut: 'There is a grating over it, and a sign: “NO.” Beneath it, smaller: “Mend the pipe first. Then we shall talk.”' },
      ],
    }],
    changed: [{ id: 'poolDrained', when: [{ event: 'scrubDay' }], model: 'emptyBasin', by: 'pool' }, { id: 'boTowel', when: [{ bond: 'bo', of: 2 }], model: 'towelRail', by: 'book' }],
    tasks: [{
        id: `${WARM}.pipe`, title: 'It is not air', land: L, sub: 'Bath Father Bo', gives: { karma: 1 }, when: { done: ['mirageSands:waterUnderTheSand.words', `${WARM}.source`] },
        asks: ['“It knocks,” says Bath Father Bo. “From below, ever since it is running again. I thought that it was air. But air does not say the same thing twice.” You lie down on the warm bench, with your ear on the stone. One knock. A pause. One knock. You have heard that before, under a great deal of sand. “They make tea of it, down there,” he says. “And tonight the Hus go in.”'],
        parts: [{ is: 'solve', says: 'What do you knock, so that nobody down there puts a kettle on tonight?', right: ['one', 'two', 'pause'], wrong: 'It is quiet. Then something comes back that is quite long, and goes up at the end. “I believe that they have asked for a towel,” says Bath Father Bo.', turns: [{ id: 'nine', label: 'Nine knocks, quick' }, { id: 'two', label: 'Two knocks' }, { id: 'scrape', label: 'One long scrape' }, { id: 'pause', label: 'A pause' }, { id: 'one', label: 'One knock' }] }],
        end: 'For a time there is nothing. Then it comes up from below, quite small: one. They are there, you say. They have understood. Bath Father Bo looks at the pipe. “I have been sending them my bath water for forty years,” he says, “and nobody has ever told me that they had MANNERS.”',
      }],
  },

  // ---- 164 Snowmelt
  {
    id: MELT,
    people: { tian: {
      offers: [`${MELT}.forty`],
      lines: [
        { says: 'It is winter, and I am asleep. That is, I am standing here and talking to you, but do not believe it. I shall wake up when the first gate runs.', when: [{ season: 'winter' }] },
        { says: 'It is running! Hold this. And this. If you see anybody sitting down, tell me who it was. Thirty-nine!', when: [{ season: 'spring' }] },
        { says: 'It is in. All of it. We stood there on the last evening with our hands hanging down, and nobody knew what to do with them. My husband has slept in the bed again. He says that he misses the barley.', when: [{ season: 'autumn' }, { did: `${MELT}.forty` }] },
      ],
      asks: [
        { id: 'crops', ask: 'What will grow here at all?', says: 'Barley, if you lie to it. Leeks, they do not care. And those white orchids on the top step, which want it so cold that nobody else can be bothered with them. One has to find something that is glad of what one has got.' },
        { id: 'ruolan', ask: 'Did you see the light on the hill?', says: 'We all did. Nobody said anything. For three years the whole village has gone to bed at nine and stood at the window in its nightshirt. She thinks that we did not know. Now there are two lights up there. I have put aside a tray for them. If they want to have barley in the second year, they will have to begin with it in bed.', when: [{ did: `${L}:lastchimney.second` }] },
      ],
    } },
    newThings: [
      { id: 'terrace', by: 'tian', name: 'A strip on the third step', use: 'Feel the earth', works: [{ is: 'grow', as: 'field', crops: ['spiritGrass', 'frostOrchid', 'jadeGinseng'], label: 'See to your strip', when: [{ did: `${MELT}.channels` }] }], text: [
        { says: ['It is six strides long and two wide, with a slate at each end. Somebody has written on the slate: “Whoever brings the water has a strip.” The earth is as black as tea, and there is ice under it, a hand’s breadth down, all the year round.'] },
        { says: ['It lies under the snow, and has a stick at each end so that one can find it. Terrace Mother Tian has put straw on it. “It is cold for them otherwise,” she says. You say that nothing is planted there yet. “All the same,” she says.'], when: [{ season: 'winter' }] },
      ] },
      { id: 'calendar', by: 'trays', name: 'Forty notches on a door', use: 'Read the days', text: [
        { says: ['“1: run. 2: run. 3: sow top. 4: sow top, cry. 9: stones out. 15: weddings, if any, before noon. 22: water. 23: water. 24: my birthday, water. 38: cut. 39: cut. 40: cut by lantern. 41:” There is nothing after that. There is a drawing of a bed.'] },
        { says: ['“1: gates. 2: top rows, both ends at once.” Someone has planed the door, and cut it all in afresh. It is what you had worked out together. After 41 it now says “Spare”, and it has been underlined so often that it goes nearly through the wood.'], when: [{ did: `${MELT}.forty` }] },
      ] },
    ],
    tasks: [{
      id: `${MELT}.forty`, title: 'The forty-first day', land: L, when: { hours: [4, 21], done: [`${MELT}.channels`] },
      asks: ['“Barley needs forty-one,” says Terrace Mother Tian. “I have always got the one day out of my own sleep. I should like to have it back.” On the door are forty notches, and against each something is written. All of it has to be done. It is only that nobody has ever asked in which order.'],
      parts: [
        { is: 'marks', says: 'Go up through the terraces and look at who is waiting for whom.', inOrder: true, marks: [at('low', 'At the bottom four people are standing with their hoes, and are waiting for the water.'), at('mid', 'In the middle they are taking out stones, and carrying them down. Next to them others are carrying up slates, with empty baskets on the way back.'), at('high', 'Up here the sun comes two hours earlier, and nobody is here, because they always begin at the bottom.')] },
        { is: 'solve', says: 'So what comes first, and what comes after?', right: ['gates', 'top', 'baskets', 'low'], wrong: 'Terrace Mother Tian counts on her fingers. “Forty-three,” she says. “We should have to borrow two from the winter. It does not lend.”', turns: [{ id: 'low', label: 'Sow the lowest step last' }, { id: 'top', label: 'Sow the top step, where the sun is' }, { id: 'gates', label: 'Mend the gates before the thaw' }, { id: 'all', label: 'Everybody begins at the bottom' }, { id: 'baskets', label: 'Slates up, and stones down again' }, { id: 'sleep', label: 'Do without sleep' }] },
      ],
      end: 'She goes through it from one end to the other with her thumb. There is a notch left over. She looks at it as one looks at a visitor. “What does one DO with it?” says Terrace Mother Tian. In the end she sits down on the step, in the sun, for as long as it takes to drink a cup of tea. Nobody has ever seen that before.',
    }],
  },
];
