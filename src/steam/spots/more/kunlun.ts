// DRAFTS: the second layer of the Kunlun Highlands and their four settlements (docs/world-plan/improve/HOW.md). Nothing of the game
// may import this file. The owner said yes to them on 25 December 2026, and what ships is written from here. Nobody here knows why the sect of this mountain fell.
import type { Ask } from '../types';
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';

const L = 'kunlun';
const DOU = `${L}:douIronWoolClan`, HOUSE = `${L}:unswornHouse`, BOOKS = `${L}:ropeBasketLibrary`, SHRINE = `${L}:shrineToWhoeverIsNext`, WELLS = `${L}:wellDiggersHouse`, COURT = `${L}:backPracticeCourt`, WOOD = `${L}:woodThatLiesDown`, DOOR = `${L}:westDoor`;
const TABLE = `${L}:struckTable`, ABODE = `${L}:sealedAbode`, WINCH = `${L}:nightWinch`, SHELF = `${L}:boneShelf`, RAM = `${L}:ramWithTheMedicineBag`, BRINE = `${L}:brineSpring`;
const STONE = `${L}:townRamstone`, HORN = `${L}:townHornfold`, FALLS = `${L}:townUnderfall`, SEA = `${L}:townSeafoot`;
const did = (task: string): Ask => ({ did: task });
const chose = (task: string, as: string): Ask => ({ chose: task, as });
const days = (met: string, n: number): Ask => ({ met, days: n });
const knows = (topic: string): Ask => ({ knows: topic });
const tier = (course: string, n: number): Ask => ({ course, tier: n });
const bond = (who: string, of: number): Ask => ({ bond: who, of });
const studied = (book: string): Ask => ({ studied: book });
const stop = (at: string): Ask => ({ stop: `${RAM}.rounds`, at });
const SHEARING: Ask = { event: 'firstShearing' }, PAPER: Ask = { event: 'redPaper' };
const at = (id: string, says: string, after?: number): Mark => (after ? { id, says, after } : { id, says });

export const MORE: More[] = [
  // ---- 294 and 312. The Dou Iron-Wool Clan: a ram out of work, a cloak to borrow, and sixty fleeces to sort
  {
    id: DOU,
    people: {
      jin: {
        works: [{ is: 'gift', likes: ['honey_cake', 'wine_plum_year', 'bone_broth'], says: 'Dou Jin breaks it in two without looking, and holds one half out to the right. “She likes the crust,” she says to you. “I have eaten the crust for thirty years, out of spite.”' }],
        lines: [{ says: 'We shear together today, she on the left horn and I on the right. We have not done that since we were girls. We are very bad at it. Do not write that down.', when: [SHEARING, did(`${DOU}.apology`)] }],
      },
      yin: { lines: [{ says: 'My sister has told you that she will do the sorting. She cannot tell a back from a belly. Mother used to say so, and she used to say it quite loudly.', when: [SHEARING] }] },
      tie: { works: [{ is: 'borrow', lender: `${DOU}.pegs`, label: 'Ask for something against the wind', when: [did(`${DOU}.shear`)] }] },
      mian: { works: [{ is: 'order', maker: `${DOU}.spindle`, label: 'Have her spin for you', when: [did(`${DOU}.spin`)] }] },
      sheng: { offers: [`${DOU}.holes`] },
    },
    newThings: [
      { id: 'messenger', by: 'pen', name: 'The ram who used to be told things', use: 'Tell him something', hidden: { until: [did(`${DOU}.apology`)] }, works: [{ is: 'care', beast: `${DOU}.ram`, label: 'Keep him company' }], text: [{ says: ['For thirty years he carried every word that was said in this house, four paces, from the left to the right and back. Now they simply talk. He stands under the window with his ears up. Nobody has thought of telling him that it was well done.'] }] },
      { id: 'bales', by: 'pen', name: 'Sixty fleeces, all in one heap', use: 'Roll up your sleeves', hidden: { until: [SHEARING] }, offers: [`${DOU}.sort`], text: [{ says: ['It is as high as the wall, and it hums. Whoever has a free hand sorts. The very small ones do bellies, since they need not bend down. At noon somebody comes by with soup, and picks the nails out of it with a magnet.'] }] },
    ],
    changed: [{ id: 'ramAtTheTable', when: [bond(`${DOU}.ram`, 3)], model: 'strawMat', by: 'vat' }],
    beasts: [{
      id: `${DOU}.ram`, place: DOU, name: 'the messenger ram', kind: 'ram', eats: ['iron_ore', 'copper_ore', 'spirit_grass', 'beast_feed'], likes: 'iron_ore',
      says: [{ of: 0, says: 'He looks at you, and waits. You have not said anything that he could take anywhere.' }, { of: 1, says: 'You tell him that it is cold. He carries it as far as the trough, finds nobody there, and brings it back to you.' }, { of: 2, says: 'He has begun to meet you at the gate. He looks from you to the house, and is ready.' }, { of: 3, says: 'Dou Jin has told him, in front of everybody, that he may lie by the vat. He went to tell Dou Yin. She knew. He told her all the same.' }, { of: 5, says: 'You say nothing to him, and he says nothing to you, and he does not go anywhere with it. It is meant for him.' }],
      does: { feed: 'He sucks it for a long time, with his eyes shut, first in the one cheek and then in the other. It makes a noise like a cartwheel far away.', groom: 'You take a wire brush. There is a spark now and then. Under the rust he is quite blue.', sit: 'He leans on you, and he weighs as much as a stove, and is as warm. You both listen to what they are saying in there. It is about soup.' },
      gives: [{ of: 3, gain: { skill: 'beastTaming' } }],
    }],
    makers: [{
      id: `${DOU}.spindle`, place: DOU, who: 'mian', name: 'Dou Mian’s spindle', says: '“You bring me iron, and I feed it to them, and in the spring I get it back as wool,” says Dou Mian. “You do not have to wait until spring. I have some of last year’s. But I should like to know that it was yours.”',
      makes: [{ what: 'spirit_thread', n: 2, uses: [['iron_ore', 2], ['spirit_grass', 1]], hours: 8 }, { what: 'twisted_rope', n: 3, uses: [['iron_ore', 1], ['rabbit_fur', 1]], hours: 6 }, { what: 'furn_cushion', n: 1, uses: [['rabbit_fur', 5], ['iron_ore', 2]], hours: 20 }, { what: 'iron_parts', n: 2, uses: [['iron_ore', 2]], hours: 6, bond: 1 }],
      done: 'She flicks it, and holds it to your ear, and it goes on for a while. “It has got your iron in it,” says Dou Mian. “A bit flat, but honest.”',
    }],
    lenders: [{
      id: `${DOU}.pegs`, place: DOU, who: 'tie', name: 'The pegs behind the door', says: 'There are pegs behind the door, for people who have to go up and have come without. “It is not a present,” says Dou Tie. “It is so that we do not have to come and look for you.”',
      things: [{ id: `${DOU}.cloak`, name: 'an iron-wool cloak', says: 'It weighs as much as a child, and holds on like one. The wind comes, and looks for a way in, and goes round to try the other side. Do not wear it near a compass, or under a thundercloud.', days: 4, back: 'He holds it up to the light, and finds two hairs of yours in it, and lets them stay. “They only make it warmer,” says Dou Tie.' }],
      late: '“There is a peg empty,” says Dou Tie. He does not mind for the cloak. He had already begun to put his boots on.',
    }],
    tasks: [
      {
        id: `${DOU}.sort`, title: 'Back, side and belly', land: L, sub: 'The heap of fleeces', again: true, gives: { skill: 'enchanting' }, when: { hours: [6, 19] },
        asks: ['Out of one fleece come five kinds of wool, and they go to five different places. If a soldier gets belly wool he freezes. If a baby gets back wool there is a hole in the cradle. “Shut your eyes,” says a cousin whom you have never seen before, “and put your hand in.”'],
        parts: [{ is: 'guess', says: 'Which heap does it go on?', tries: 2, wrong: '“Then somebody in Frostmarch would have a very soft arrow in him,” says the cousin, and moves it over.', among: [
          { id: 'back', label: 'The back, for breastplates', tell: 'It pushes your hand out again. It has stood in the rain all its life, and holds it against you.' }, { id: 'side', label: 'The side, for cloaks', tell: 'It is long and lies one way. When you let go it closes after you like a curtain.' }, { id: 'belly', label: 'The belly, for cradles', tell: 'It is there, and it is warm, and you cannot say where it begins.' },
          { id: 'neck', label: 'The neck, for ropes', tell: 'There is half a nail in it, and a good deal of hay. It has made itself into a string already, out of worry.' }, { id: 'tail', label: 'The tail. Nobody wants it', tell: 'You take your hand out again quickly. You will be washing it for some time.' },
        ] }],
        end: 'By evening the heap is five heaps. Somebody counts them, and somebody else counts who has done it, and you are in both numbers. They have put you between the cousins and the in-laws.',
        later: { asks: ['“Eyes shut,” says the cousin. They have kept a place for you, between two aunts who are explaining a third.'], ends: ['Two very small Dous have gone to sleep in the belly wool. One sorts round them.', 'Somebody asks whose you are. Before you can answer, three people have said: “Ours.”', '“Fifty-eight, fifty-nine,” says Dou Tie. The sixtieth is up on the roof. Nobody knows how.'] },
      },
      {
        id: `${DOU}.holes`, title: 'The ones that were sent back', land: L, sub: 'Dou Sheng', keep: 'a scrap of iron wool with a hole in it', use: { is: 'shelf', line: 'Iron wool, with a hole as round as a coin, and a name on the tag. He is a baker now. The hole did not go all the way through.' }, when: { hours: [7, 19], done: [`${DOU}.shear`] },
        asks: ['There is a basket under Dou Sheng’s table that is not on any list. The quartermaster sends them back, the linings with holes in them, each with a note of who had it on, and how he is. “I ought to unpick them for the wool,” says Dou Sheng. “I get as far as the notes.”'],
        parts: [
          { is: 'marks', says: 'Sit down with him and read them out.', marks: [at('first', '“Corporal Tan. Is well. Asks whether the wool comes in brown.”'), at('second', '“Recruit Fu. Is well. Has written to his mother that he fell on a rake.”'), at('third', '“Sergeant Mo. Was struck by lightning. Is well. The lining rings.”'), at('last', 'The last one has no hole. “Returned unused,” says the note. “He gave it to the man next to him, who is well.”')] },
          { is: 'choose', says: 'Dou Sheng folds that one up again. “I never know what to do with it,” he says. What do you think?', options: [
            { id: 'horn', label: 'Hang it in the hall of horns', says: 'You take it across. There is one horn without a thread, from the bad winter. It hangs there now, with a bell on the one side and a lining on the other. Dou Sheng stands in front of it with his list under his arm, and does not write anything.' },
            { id: 'send', label: 'Send it out again, with the note', says: 'He sews the note in, on the inside, where it will lie over the heart. “So that whoever gets it knows whom they have got it from,” says Dou Sheng. He puts it on the top of the pile, and then in the middle, so that it should be left to chance.' },
          ] },
        ],
        end: 'He gives you one with a hole in it. It is a very small hole. “That man bakes bread now,” says Dou Sheng. “He sent us some. It was not good bread.” He has kept a piece.',
      },
    ],
  },

  // ---- 295. Unsworn House: a forge before breakfast, six people to be beaten by, and what one actually knows
  {
    id: HOUSE,
    people: {
      shang: {
        lines: [
          { says: 'They came in his own scarf. Four books, and in each of them a slip that says: “When you like.” I have put them on the chair. It seemed to me that it might like something to read.', when: [chose(`${BOOKS}.marks`, 'unsworn')] },
          { says: 'I did not let you win. I want that quite clear. I was about to, out of politeness, and then I had no opportunity.', when: [{ rung: `${HOUSE}.yard`, of: 6 }] },
        ],
        asks: [{ id: 'hours', when: [did(`${ABODE}.knock`)], ask: 'Tell him who lives on the cliff', says: '“Somebody lives there?” says Teacher Shang. You say that somebody did the washing up. He goes to the garden, and stands among the beans, and looks at that cliff. He has seen it every day of his life. “Do they know about us?” he says. Then, after a while: “I shall have the front swept.”' }],
      },
      ke: { asks: [{ id: 'jade', when: [knows('azureFoothills:coldPineHollow.jade')], ask: 'Ask what one does with a cracked thing', says: '“That is jade,” says Smith Ke. “With jade you listen for it. With iron you do not have to. It tells everybody.” He knocks on a blade, and it says “tock”. All five of them look round, and one of them goes red. “You see,” says Smith Ke.' }] },
      an: { works: [{ is: 'spar', ladder: `${HOUSE}.yard`, label: 'Go into the yard', when: [did(`${HOUSE}.who`)] }] },
      qiao: { works: [{ is: 'gift', likes: ['honeyed_rice', 'wine_plum_season', 'spirit_inkstick'], says: '“Oh,” says Qiao Man. She turns it round, and looks at the other side of it. For the rest of the afternoon she carries it about with her, and thinks that nobody has noticed.' }], lines: [{ says: '“I had a joke,” says Qiao Man. “It was at breakfast. It is no longer funny.” She thinks. “It was about a jar,” she says. She has to sit down.', when: [bond('qiao', 3)] }] },
      luo: { lines: [{ says: 'You walked straight past my squeak. I put it on the wrong foot on purpose! I practised for a week.', when: [{ rung: `${HOUSE}.yard`, of: 2 }] }] },
    },
    things: { errand: { works: [{ is: 'judge', eye: `${HOUSE}.known`, label: 'Sort what is known from what is not', when: [did(`${HOUSE}.papers`)] }] } },
    newThings: [{ id: 'anvil', by: 'jar', name: 'The anvil in the forge shed', use: 'Put a hand on it', works: [{ is: 'bench', craft: 'forging', label: 'Work at the anvil', when: [did(`${HOUSE}.papers`)] }], text: [{ says: ['It came from the coast on the second day of the errand, on a cart that was meant for vinegar. The receipt says: “One anvil. It was cheap.” It has a dent in it, from Shi Wu’s grandfather, and another one beside that, from Shi Wu.'] }] }],
    topics: [{ id: `${HOUSE}.lines`, place: HOUSE, name: 'Seen, told and wished', says: 'Three things are said about the fallen sect: what somebody saw, what somebody was told, and what somebody would like. They are all said in the same voice.' }],
    ladders: [{
      id: `${HOUSE}.yard`, place: HOUSE, name: 'The yard of the Unsworn', says: 'It is not a school, and so there are no lessons. There are only six people who practise, and one may happen to be in the way. An Zhi has a slate for who has been in whose way, and how often.',
      rungs: [
        { name: 'Shi Wu', who: 'He has come straight from the forge, and still has the apron on.', edge: 0.75, right: 'speed', tell: 'He hits as one hits hot iron: hard, and then he looks what has become of it. While he looks he does nothing else.', wins: 'While he is looking what has become of the first one, he gets the second. “It would have needed another heat,” says Shi Wu, on his back.', loses: 'You wait to see what he will do. He does it. You have a good round dent in you now, and he is quite pleased with the shape.' },
        { name: 'Luo Heng', who: 'His boot squeaks. He has begun to use it.', edge: 0.85, right: 'patience', tell: 'The boot squeaks on the left. Everybody goes left. It is the right one that has the weight on it.', wins: 'You let it squeak. It squeaks three times, more and more loudly. Then he has to do something after all, and you are standing there.', loses: 'You went left. Everybody goes left. There is quite a worn place there.' },
        { name: 'Tong Yu', who: 'He is holding his breath so as not to laugh.', edge: 0.95, right: 'guard', tell: 'He knows what comes next, and it makes him so happy that he puts everything into it. There is nothing left over for afterwards.', wins: 'You hold. All that he has goes past, like a cart. Then he hiccups, and you put him down quite gently.', loses: 'You meet him halfway, and halfway is just where he has the most of it. The last thing that you hear is a hiccup.' },
        { name: 'An Zhi', who: 'She counts, and has told nobody that it is five now.', edge: 1.05, right: 'speed', tell: 'One. Two. Her stick goes up a little on three. Something is going to happen on five, and she is looking forward to it.', wins: 'You come on four. She stands there with a five in her hand, and nowhere to put it.', loses: '“Five,” says An Zhi. She says it quite kindly, when you can hear again.' },
        { name: 'Qiao Man', who: 'She bows. You look down to bow as well. She has gone.', edge: 1.15, right: 'force', tell: 'You hear nothing. She is as light as a towel. Wherever you wait she is not, and wherever you hurry she has been.', wins: 'You walk straight at the quietest place in the yard, with your whole shoulder. “Oof,” says Qiao Man. Everybody claps. They have never heard her say that.', loses: 'You listened for her. You stood quite still, and listened, and were very easy to find.' },
        { name: 'Teacher Shang', who: 'He was only going to sweep.', edge: 1.3, right: 'patience', tell: 'He sweeps. The broom goes out, and home, and out, always at the same height. If you come at him you have to come over the broom, and he is a little deaf, and has not seen you.', wins: 'You stand still. He sweeps up to your feet. He sweeps round the one, and round the other. Then he looks up, to say “Excuse me”, and there is your stick, quite close to his nose. “Ah,” says Teacher Shang.', loses: 'You went over the broom. It was not even a cut. He was doing the corner.' },
      ],
      top: 'An Zhi looks at the slate for a long time. Then she draws a line under it, and writes your name at the other end of the line, by itself. “We are not a sect,” says Teacher Shang, “so it does not mean anything.” He has had to turn away to say it.',
    }],
    eyes: [{
      id: `${HOUSE}.known`, place: HOUSE, name: 'What one knows', says: 'An Zhi has written on slips everything that the six ever said about the sect, and everything that has been said since. There are three boxes: somebody saw it, somebody was told it, somebody would like it to be so. “They are all said in the same voice,” says An Zhi. “That is what makes it so hard.”',
      answers: [{ id: 'saw', label: 'Somebody saw it' }, { id: 'told', label: 'Somebody was told it' }, { id: 'wish', label: 'Somebody would like it to be so' }],
      lots: [
        { id: 'smoke', says: '“We saw smoke from the sea road. There were two of them, a thick one and a thin one.”', right: 'saw', why: 'Two, a thick one and a thin one. Nobody makes up the thin one.' }, { id: 'send', says: '“He sent us away because he knew that something was coming, and he chose the six whom he was fondest of.”', right: 'wish', why: 'It has the word “fondest” in it. The storekeeper had sixty jars.' },
        { id: 'miners', says: '“It was one night, in the winter, and in the morning there was nobody. So they say at Ramstone.”', right: 'told', why: 'Look at the end of it. Somebody was honest enough to write that down.' }, { id: 'board', says: '“The name board was hanging by one nail. The other nail lay on the step. I picked it up.”', right: 'saw', why: 'He picked it up. It is in the drawer with the string.' },
        { id: 'quick', says: '“They will not have felt anything.”', right: 'wish', why: 'Whoever writes “will not have” was not there.' }, { id: 'bell', says: '“My mother had it from Pei himself that the bells rang by themselves for a month.”', right: 'told', why: 'Pei told her. Who told Pei, it does not say.' },
        { id: 'plates', says: '“The table in the kitchen was laid. There was one plate too few.”', right: 'saw', why: 'He had counted them. There had been six too many for some time.' }, { id: 'back', says: '“Somebody must have got out, and will come back, and will want his tea.”', right: 'wish', why: 'I know. We have a cup standing ready all the same.' },
        { id: 'sword', says: '“The elders are said to have fought to the last on the great stair.”', right: 'told', why: '“Are said to have.” Shi Wu has looked at the stair. It has moss on it. It says nothing.' }, { id: 'shoes', says: '“There were shoes outside the hall, in pairs. We did not count them. I should like to have that written here, that we did not count them.”', right: 'saw', why: 'Yes.' },
      ],
      ranks: ['Can hear the difference', 'Is given the slips first', 'Has never made one fit'], gives: [{ topic: `${HOUSE}.lines` }, undefined, { insight: 'wisdom' }],
    }],
  },

  // ---- 296. The Rope-Basket Library: three hands in one margin, twelve books, and post by basket
  {
    id: BOOKS,
    people: {
      kang: {
        offers: [`${BOOKS}.basket`], works: [{ is: 'library', library: `${BOOKS}.shelves`, label: 'Go along the shelves' }, { is: 'judge', eye: `${BOOKS}.hands`, label: 'Compare the notes in the margin', when: [did(`${BOOKS}.first`)] }],
        lines: [{ says: 'So it was him. Forty years they went for each other in his own margin, those two, and he sat there, and moderated! I have not slept. It is the happiest that I have been since the goat.', when: [knows(`${BOOKS}.notes`)] }],
        asks: [
          { id: 'lines', when: [knows(`${HOUSE}.lines`)], ask: 'Tell him of the three boxes', says: '“Saw it, was told it, would like it,” says Scholar Kang. He looks along the open shelf, slowly, from the left to the right. You see him moving books in his mind. “I should need a very small box,” he says, “and a very large one. And then I should need a goat for the third.”' },
          { id: 'ride', when: [did(`${BOOKS}.second`)], ask: 'Ask whether the basket carries people', says: '“It carried me,” says Scholar Kang. “I shut my eyes, and thought of a book, and when I opened them I was in the middle of that book, and up here. If you hold the cabbage you may go down with it.”' },
        ],
      },
    },
    things: {
      goat: { works: [{ is: 'care', beast: `${BOOKS}.goat`, label: 'Be polite to the goat' }] },
      seat: { works: [{ is: 'ride', line: `${BOOKS}.line`, label: 'Climb into the basket', when: [did(`${BOOKS}.second`)] }] },
    },
    newThings: [{ id: 'desk', by: 'seat', name: 'The desk with three inkwells', use: 'Open the drawer', hidden: { until: [knows(`${BOOKS}.notes`)], hint: 'There is a desk behind the goat’s blanket. It has a lock, and three inkwells for one chair.' }, offers: [`${BOOKS}.margin`], text: [{ says: ['Brown, black, and a green that has dried to a lawn. The chair has been worn on both sides, as if whoever sat in it had now and again moved over for himself.'] }, { says: ['Three inkwells, one chair. In the drawer lies a fourth pen. It is yours, and somebody has cut it for you.'], when: [did(`${BOOKS}.margin`)] }] }],
    changed: [{ id: 'fourthInkwell', when: [chose(`${BOOKS}.margin`, 'write')], model: 'openBook', by: 'desk' }],
    topics: [{ id: `${BOOKS}.notes`, place: BOOKS, name: 'Three hands in one margin', says: 'Two of them disagreed for forty years. The third was the author. He had never let on.' }],
    beasts: [{
      id: `${BOOKS}.goat`, place: BOOKS, name: 'the library goat', kind: 'goat', eats: ['pressed_paper', 'talisman_paper', 'spirit_grass', 'xuan_sheet'], likes: 'pressed_paper',
      says: [{ of: 0, says: 'She looks at your sleeves, to see whether there is anything written on them.' }, { of: 1, says: 'She has moved off the catalogue, so that you can use it. She has kept a foot on the page with the goats.' }, { of: 2, says: 'She has begun to push books out to you, from underneath, with her nose. Two of them were very good. The third was about goats.' }, { of: 3, says: 'She lies down on your feet when you read. If you skip a page she looks up.' }],
      does: { feed: 'She reads it first. You can see her eyes going from side to side. Then she eats it, from the end.', groom: 'You comb a good deal of index out of her beard.', sit: 'She puts her chin on the page. It has to be the one that you are reading. After some time you find that it was, in fact, the wrong page.' }, gives: [{ of: 2, gain: { skill: 'beastTaming' } }],
    }],
    rides: [{
      id: `${BOOKS}.line`, place: BOOKS, name: 'The rope basket', by: 'basket', fare: 1, hours: [6, 19], says: 'It is as wide as a bath, and hangs over nothing. The winch man at the bottom goes by weight. For books he turns evenly, for onions fast. For a person he stops halfway, to be sure, and calls up: “Is that a cabbage?”',
      stops: [{ place: HORN, name: 'Hornfold, with the mule from the foot' }, { place: FALLS, name: 'Underfall, by the lower path' }, { place: HOUSE, name: 'The Unsworn, with the returns' }],
      talk: ['It turns, slowly, the whole time. You see the mountain, and then you see nothing, and then the mountain again, and it has grown.', 'There is a book in it, for reading on the way. It is always the same one, and nobody has ever got beyond page four. The marker is in page four.', '“Is that a cabbage?” calls the winch man. You say no. There is a pause. “Onions?” he calls.', 'A chough lands on the rim, and rides down with you for a little. It has a page in its beak. You decide not to have seen that.'],
    }],
    tasks: [
      {
        id: `${BOOKS}.basket`, title: 'One down, one up', land: L, sub: 'Scholar Kang', again: true, order: {}, when: { hours: [7, 17], done: [`${BOOKS}.first`] },
        asks: ['A library that lends has books out, and Kang knows where every one of them is, and what page. One of them has been wanted at Underfall since the autumn. “She cannot hear herself think down there,” he says, “and it is a very loud book. I believe that they would suit each other. Would you?”'],
        parts: [{ is: 'marks', says: 'Down with it, dry, and into her hand.', inOrder: true, holding: 'letters', marks: [{ id: 'winchFoot' }, { id: 'sprayPath', says: 'You have it inside your coat, with your arms round it. A man coming up looks at you, and steps aside, and wishes you both well.' }, { id: 'loudDoor', says: 'Ling the Loud reads out one line. All Underfall turns round. “OH, THAT IS GOOD,” says Ling.' }], spoilt: { wet: 'It has got wet. Only the cover. It is about water, as it happens. All the same, you had better begin again with the other copy.' } }],
        end: 'She gives you the last one back to take with you. There is a soup ring on page nineteen. When Scholar Kang sees it, some days later, he will write beside it, in pencil: “Soup, here.”',
        later: { asks: ['“She has written to me,” says Scholar Kang. “In capitals. She wants the next one.” He has it tied up already, with string that the goat does not care for.'], ends: ['She has read to the end. She tells you how it ends, and so nobody in Underfall need read it now.', 'There were three people at the door this time, with clean hands, waiting for it.', 'You have read a little on the way. The path is steep there, and you do not advise it.'] },
      },
      {
        id: `${BOOKS}.margin`, title: 'Room for a fourth', land: L, sub: 'The desk with three inkwells', when: { done: [`${BOOKS}.first`] }, gives: { insight: 'calligraphy' },
        asks: ['In the drawer is his own copy of Stones for Beginners, clean but for the last page. There all three hands stand under one another. The brown says that there are two kinds of stone. The black says that there is one. The green says: “I left out the first kind so that somebody would write to me.” Below that is an empty line, ruled, with a date a hundred and ten years old.'],
        parts: [
          { is: 'marks', says: 'Read what they wrote to one another, from the first page to the last.', inOrder: true, marks: [at('first', 'Brown: “Nonsense!” Black: “Read it again.” They are quite new here, the two of them.'), at('middle', 'Brown: “I was in bed all winter. I thought about your note.” Black: “I had wondered. Are you warm enough?”', 10), at('last', 'Black: “He does not write any more. It is not the same without somebody who is wrong.” Then, in green, quite small: “Forgive me. That was me as well.”', 10)] },
          { is: 'choose', says: 'So it was one man all along, or it was three. The line is still empty.', options: [
            { id: 'write', label: 'Write in it', says: 'You write that you did not understand it, and that you have read it twice. When you next come there is an answer underneath. It is in pencil, and has been rubbed out, and written again. “Nor did I,” it says. “Which part?”' },
            { id: 'leave', label: 'Leave the line as it is', says: 'You put it back in the drawer. Somebody ruled that line for somebody, and it may well have been you, and it is very pleasant to have something waiting. Kang looks at your hands. There is no ink on them. He nods for quite a long time.' },
          ] },
        ],
      },
    ],
    eyes: [{
      id: `${BOOKS}.hands`, place: BOOKS, name: 'Whose note is it?', says: '“There are three of them in here,” says Scholar Kang, and lays the book in front of you like a sick bird. “The ink has gone, they are all brown now. One has only the voice to go by. There is one who is sure. There is one who is polite. And there is one who asks. I do not know who that is.”',
      answers: [{ id: 'sure', label: 'The one who is sure' }, { id: 'polite', label: 'The one who is polite' }, { id: 'asks', label: 'The one who asks' }],
      lots: [
        { id: 'wrong', says: '“Wrong. See my note on page 3, which is also about this gentleman.”', right: 'sure', why: 'He has always already said it somewhere.' }, { id: 'perhaps', says: '“My learned friend may not have had a stone beside him when he wrote this. I enclose one.”', right: 'polite', why: 'There is a dent in the page. He did enclose one.' },
        { id: 'cold', says: '“And if it were cold? Would it still be the second kind?”', right: 'asks', why: 'He never says which he thinks. Neither of them noticed that for forty years.' }, { id: 'line', says: 'Only a line under the word “therefore”, so hard that it has come through to the next page.', right: 'sure', why: 'It has come through to the next three.' },
        { id: 'thanks', says: '“I had not thought of that, and I thank you. It is quite mistaken, of course.”', right: 'polite', why: 'You can hear him bow.' }, { id: 'frog', says: '“Has either of you ever asked a frog?”', right: 'asks', why: 'For a while after that they both write about frogs.' },
        { id: 'proved', says: '“This is proved on the back of my laundry list, which I shall not copy out.”', right: 'sure', why: 'I have the laundry list. Four shirts. It does not prove it.' }, { id: 'health', says: '“I hope that your knee is better. As to the stone, no.”', right: 'polite', why: 'It was the brown one’s knee. He had mentioned it on page 60, in anger.' },
        { id: 'third', says: '“Why do you both begin on the second page?”', right: 'asks', why: 'There it is. Who but the man who tore it out would know that there had been a first?' },
      ],
      ranks: ['Can tell two of them apart', 'Knows the third one', 'Could go on with it'], gives: [undefined, { topic: `${BOOKS}.notes` }],
    }],
    libraries: [{
      id: `${BOOKS}.shelves`, place: BOOKS, keeper: 'kang', name: 'The Rope-Basket Library', lends: true, says: 'It is one room, and books are what keeps the roof up. Those at the bottom cannot be had, because of the roof. Scholar Kang knows what is in them, and will tell you, if you ask, with his eyes on the ceiling.',
      floors: [
        { name: 'The open shelf', books: [`${BOOKS}.stones`, `${BOOKS}.ledges`, `${BOOKS}.spear`, `${BOOKS}.weather`, `${BOOKS}.rams`], shelves: ['wild', 'travel'] },
        { name: 'Behind the curtain', when: [did(`${BOOKS}.first`)], shut: '“Not yet,” says Scholar Kang. “First you have to have read one by somebody who knew.”', books: [`${BOOKS}.lessSure`, `${BOOKS}.quietYear`, `${BOOKS}.mapOfWind`] },
        { name: 'Four fair copies', when: [did(`${BOOKS}.marks`)], shut: 'Four books lie there under his hand, on their faces. “I do not know yet whose they are,” he says. “One cannot lend what one does not know.”', books: [`${BOOKS}.cuts`, `${BOOKS}.falling`, `${BOOKS}.cook`, `${BOOKS}.songs`] },
      ],
    }],
    writings: [
      { id: `${BOOKS}.stones`, place: BOOKS, title: 'Stones for Beginners', by: 'nobody will say', kind: 'dao', pages: [
        '“A stone is what is left when everything has been taken away from a mountain that could be.”\nIn the margin, in one hand: “Nonsense!” In another: “I beg to differ, though I see what he means.” In a third: “What would you take away first?”',
        '“The second kind of stone cannot float.”\nThe first: “He has forgotten the first kind.” The second: “I should not like to say forgotten.” The third: “Have you looked?”\nThere is a page missing here. It has been cut out very neatly, with a ruler.',
        '“It follows that whoever sits long enough beside a stone will be sat beside.”\nThe first has written nothing. The second has written nothing. A good way down stands, in the first hand: “All right.”',
        '“The reader is now a beginner.” That is the last sentence. Under it all three have signed, and the signatures slope in the same direction.',
      ], study: { hours: 4, says: 'You shut it. You are now a beginner. It is a good deal further than you had been at breakfast.' } },
      { id: `${BOOKS}.ledges`, place: BOOKS, title: 'What to Do on a Ledge', by: 'a person who was on one', kind: 'travel', pages: [
        'Do not look down. Everybody will tell you this. I add: do not look up either. Look at the ledge. It is the only one of the three that concerns you.',
        'If the wind comes in gusts, count between them. If you can count to nine, go on eight. If you cannot count to nine, sit, and eat something. If you have nothing to eat, you are not on a ledge, you are in trouble, and want another book.',
        'A path that is grey on top and brown at the edge has been walked on. One that is brown on top and grey at the edge has come down, and been put back by nobody. Rams know it. Where there is dung, there is a way. Where there is a great deal of dung, there is a way with a ram on it.',
        'On the third day I was found by a boy of six, who had been going home that way since he could walk. I asked him how he did it. “With my feet,” he said. I have left out the rest of this chapter.',
      ], study: { hours: 3, gives: { skill: 'divination' }, says: 'You go to the window, and look at the ledge below it, and only at the ledge. It is grey on top.' } },
      { id: `${BOOKS}.spear`, place: BOOKS, title: 'The Spear, by a Short Man', kind: 'sword', damaged: { pages: [1, 2], mend: [['talisman_paper', 3], ['pine_resin', 2]], says: 'Something has eaten a half circle out of two pages. The goat is looking out of the window. The words are on the crumbs, and the crumbs are in an envelope.' }, pages: [
        'The old books say that the spear is the king of weapons, since it is long. They were written by long people.\nA short man with a long spear has one friend and two ends. Everything else in this book follows from that.',
        'They watch the point. Let them. Give the point something to do, like a child at a wedding. Draw a small circle with it, and go on drawing. The butt is meanwhile at home, and is thinking.',
        'Nobody ever steps back from a spear in a straight line. They go to the left, for that is where the door was in the hall where they learned. Go and stand by the door.',
        'My teacher was six feet tall and beat me every day for nine years. On the last day I hit him on the shin. He sat down, and was my height, and we had for the first time a proper conversation.',
      ], study: { hours: 6, gives: { insight: 'spear' }, says: 'You go round the room once with the broom. The point draws a small circle. The other end has knocked over the inkwell, and you see what he means.' } },
      { id: `${BOOKS}.weather`, place: BOOKS, title: 'Seven Weathers That People Do Not Believe', kind: 'travel', pages: [
        'One. Snow that comes up. On the north rim it falls past you from below, and goes into your sleeves the wrong way. It is ordinary snow. It has been down already, and did not like it.',
        'Two. The still quarter of an hour. Nobody has ever seen it but me, and I was alone. The grass stood up. I took my hat off.\nIn the margin, in a great many hands: “I had it too.” “I too, at Hornfold.” “My mother told me.”',
        'Three. Glass rain, on the table where they are struck. It is dust, melted on the way down. It rings. Whoever hears it is standing too near.\nFour. Dry fog. Five. The wind with the voices in it, which is Ramstone, and somebody has dropped something.',
        'Six. Salt frost, from the red meadow. It comes in the summer, on one side of the fence.\nSeven I shall not describe. I have been asked not to, by somebody who had left a door open, and was very much embarrassed.',
      ] },
      { id: `${BOOKS}.rams`, place: BOOKS, title: 'Conversation with Rams', by: 'four herders, in turn', kind: 'beasts', pages: [
        'He does not hate you. He wants to know where you stop. Everybody’s mother told them where they stop. His only told him where he does.',
        'Ears forward: he has seen you. Ears back: he has decided. One forward and one back: he is listening to somebody else, and you have time.\nThe second herder adds: “Not enough.”',
        'They know who is ill. Nobody taught them. The old ones go and stand on the windy side of whoever it is. We had one who learned a whole round, with a bag. We only ever hung it on him because he was going there anyway.',
        'When a ram has died the others walk round the place for a year. They do not look sad. They look like people who are going round a table in the dark, because they know that it is there.',
      ], study: { hours: 4, gives: { skill: 'beastTaming' }, says: 'Under the window somebody goes by on the ledge, with one ear forward and one back. You have time. It is not enough.' } },
      { id: `${BOOKS}.lessSure`, place: BOOKS, title: 'Stones, by Somebody Less Sure', kind: 'dao', chained: true, pages: [
        'I have sat beside this one for a year. I know that it is there. I put that down first, since it is what I am surest of.',
        'Somebody has asked me what I have learned. I said: it is on the left. He waited. I said: it was on the left yesterday.',
        '“It is warm on the side where I sit. I thought at first that this was the sun.”\nI have been asked to explain that sentence. I went and sat down again, and tried. It was warm.',
      ], study: { hours: 8, says: 'You had read it once already, with a string in it. This time you do not look for the end. You are quite surprised when it comes, and it is not very different from the middle.' } },
      { id: `${BOOKS}.quietYear`, place: BOOKS, title: 'A Year in Which I Was Mistaken', kind: 'stories', pages: [
        'In the first month I thought that the noise was the roof. In the second I had the roof mended.\nIn the third I thought that it was the neighbours. I went over to complain, and we have had supper together every tenth day since.',
        'In the sixth month I was sure that it was a ghost. I spoke to it. I told it a good deal that I had told nobody. It listened very well.\nIn the ninth I found out that it was the shutter.',
        'I have not fastened it. One gets used to being listened to.\nI set down the whole year here for people who are waiting until they are certain. I never once knew what it was, and I got a dry roof out of it, and friends, and am easier in my mind.',
      ] },
      { id: `${BOOKS}.mapOfWind`, place: BOOKS, title: 'An Attempt at a Map of the Wind', kind: 'formation', pages: [
        'I drew it from forty bent trees and nine hats. I wrote down where each hat was lost, and where it was found. If one draws the line from the one to the other, and carries it on backwards, they ought to come from the west, all nine of them.',
        'They do not. They meet. I drew it again. I used other hats. They meet at a point on the open grass, where, as every child knows, there is nothing but some old gateposts.',
        'I am a careful man, and shall not say what I think. I shall only say that my wife, when she saw the drawing, said without looking up from her sewing: “Somebody has left something open.”',
      ], study: { hours: 5, gives: { skill: 'formations' }, says: 'You carry one of the lines on with your finger, off the edge of the paper, and over the desk, and it points at the window. Outside it is blowing.' } },
      { id: `${BOOKS}.cuts`, place: BOOKS, title: 'One Hundred Cuts', by: 'the school of this mountain', kind: 'sword', pages: [
        'The first cut is downwards. You will do it ten thousand times. It is not that it is difficult. It is that you are, and it takes about that long.',
        'The ninth is called Shutting the Door. You step back, and it is the step that cuts.\nThe tenth is called Opening It Again. There were pupils who learned the ninth and went home. You will meet them.',
        'The forty-first to the sixty-sixth are for people who have been showing off. They are very beautiful. They have no use, and we teach them all the same, because otherwise you would think of them for yourselves.',
        'The hundredth is to put it back in the sheath. There should be no sound. If there is a sound, go back to the first.\nIn the margin, in a hand like a hen’s: “it made a sound. I said it was the hinge.” And in another, neat, high up on the page: “I heard.”',
      ], study: { hours: 7, gives: { insight: 'sword' }, says: 'You put the book back in its place. There is no sound. You stand there for a moment, waiting for somebody to have heard that.' } },
      { id: `${BOOKS}.falling`, place: BOOKS, title: 'On Falling, and On Falling Properly', kind: 'body', pages: [
        'Everybody is going to fall. We begin with it, so as to have it behind us.\nBreathe out. You are not a jug. It is only the jug that has to stay whole all at once.',
        'Do not put out your hand. You will put out your hand. We shall go on saying it until one day you have not, and then you will lie there and laugh, and that is the end of the first book.',
        'The second book. When you fall, somebody is looking. Choose where you are going to lie. Be on the way there already. A pupil who lands where he meant to has not fallen, he has moved.',
        'It has happened that a whole hall fell at one time, for a joke, when the Patriarch came in. He looked at us. Then he fell as well. It was perfect. He never spoke about it. We stood up very differently from how we had lain down.',
      ], study: { hours: 5, gives: { body: true }, says: 'You fall off the window seat, on purpose, twice. The second time you had got there before. The goat has seen it, and gives you a nod.' } },
      { id: `${BOOKS}.cook`, place: BOOKS, title: 'A Cook’s Year', kind: 'craft', pages: [
        'First month. Turnips. Second month. Turnips. In the third month they begin to say how much they respect me.',
        'Sixty people and one oven. The sword hall likes it salty, the array hall wants it cut in squares. The elders send word that they are fasting, and come down at night. I leave the light on, and the good bread at the front.',
        'Vinegar: a small jar does for a year and a half. The storekeeper has bought sixty. I asked him who was to drink that. He said that it had been cheap. Now I am told that six of the young ones are going for forty more. I have said nothing. I have given them pies for the road. A great many pies.',
        'The rest of the pages are empty, apart from the last, where there is a list. “On the way home they will be hungry. Six. Soup. The big pot.” It is not crossed out.',
      ], study: { hours: 4, gives: { skill: 'cuisine' }, says: 'You read the list once more. It is quite an ordinary list. You find that you have put the kettle on.' } },
      { id: `${BOOKS}.songs`, place: BOOKS, title: 'Not to Be Lent. Not to Be Asked About', kind: 'stories', chained: true, pages: [
        'It is a book of songs, in twenty hands at least. They have been given numbers, like cuts. A note says that Number Eleven is not to be sung within hearing of the gate, or of elders, or of anybody’s mother.',
        'Number Four is about a sentinel who is asked to a dance, and says each time that he must just finish this. It has thirty verses. In the thirtieth the dance comes to him.',
        'Number Nineteen has no words. There are only the breaths, drawn as small circles, where one takes them. It is what one hums on the way home when one has been beaten. Somebody has written: “Sing it slowly. It gets you just as far as the kitchen.”',
      ], study: { hours: 3, says: 'You can hum one now. It is Number Nineteen. It gets you exactly as far as the window, and there you do, all at once, smell soup.' } },
    ],
  },

  // ---- 297. The Shrine to Whoever Is Next: it goes on being somebody’s turn
  {
    id: SHRINE,
    things: {
      box: { offers: [`${SHRINE}.shine`], works: [{ is: 'order', maker: `${SHRINE}.turn`, label: 'Leave one, and see what comes', when: [did(`${SHRINE}.box`)] }] },
      bench: { text: [{ says: ['It has two hollows worn in it. Somebody has put a third thing on it now, a small cushion, tied down with string so that it should not be thought to belong to anybody.'], when: [chose(`${SHRINE}.shine`, 'cushion')] }] },
    },
    newThings: [{ id: 'gap', by: 'rack', name: 'A gap in the rack', use: 'Look at it', hidden: { until: [did(`${SHRINE}.rack`), { craft: 'bamboo', rank: 2 }], hint: 'Between the thorn stick and the half broom one place is empty. You would have to know something about cane to see what is missing there.' }, offers: [`${SHRINE}.stick`], text: [{ says: ['The sticks go down from the longest to the shortest like organ pipes, and here there is a step in it. Those who are neither tall nor short take one that is a little wrong for them, and are too polite to say so.'] }, { says: ['Your stick stands in its place, on every second day. On the others somebody is walking down to Seafoot with it. The loop is already quite dark from hands.'], when: [did(`${SHRINE}.stick`)] }] }],
    newPeople: [{ id: 'clerk', by: 'bench', name: 'Tax Clerk Bao', who: 'He is on his way to somebody who will not be pleased.', look: 'scholar', seen: [did(`${SHRINE}.shine`)], comes: { oneIn: 3 }, hours: [6, 20], lines: [
      { says: 'I was only sitting. I have nothing to do with this box. That is a perfectly ordinary duster, and I always have it with me.' },
      { says: 'They have a ram at Hornfold who does not let me through. I do not go round him. I should not like to hurt his feelings. I turn back, and write down that nobody was at home. It is a very good ram.', when: [days('clerk', 2)] },
      { says: 'Somebody has left me a hat. It says: “For whoever is next, if he has a cold head.” I have a cold head. I have had it for eleven years. I did not think that one could see it.', when: [chose(`${SHRINE}.shine`, 'hat')] },
    ], asks: [{ id: 'why', ask: 'Ask him why he does it', says: '“I go to forty-one houses in a year,” says Tax Clerk Bao, “and I take something from every one of them. It is quite right that I should, and somebody has to.” He folds the duster into four. “I like to have one where I leave something,” he says. “Then it comes out.”' }] }],
    changed: [{ id: 'cushionOnTheBench', when: [chose(`${SHRINE}.shine`, 'cushion')], model: 'seatCushion', by: 'bench' }],
    makers: [{
      id: `${SHRINE}.turn`, place: SHRINE, name: 'The box', says: 'You put something in, and shut the lid, and go away. By the next day somebody has been. One can put a note with it, to say what one could do with. They do read them. It never comes to more than what one left, or to much less, and there is only ever one thing at a time in it.',
      makes: [{ what: 'honey_cake', n: 1, uses: [['spirit_rice', 2]], hours: 12 }, { what: 'rabbit_fur', n: 2, uses: [['spirit_thread', 1]], hours: 12 }, { what: 'minor_healing_pill', n: 1, uses: [['bloodvine', 1], ['spirit_grass', 2]], hours: 12 }, { what: 'twisted_rope', n: 2, uses: [['rabbit_fur', 2]], hours: 12 }, { what: 'beeswax', n: 3, uses: [['pine_resin', 4]], hours: 12 }, { what: 'steamed_spirit_rice', n: 1, uses: [['honey_cake', 2]], hours: 12 }],
      done: 'It is there, tied up with string, and with the note turned over. On the back of it, in a small round hand, stands: “Just what I had. Go carefully on the third bend.”',
    }],
    tasks: [{
      id: `${SHRINE}.stick`, title: 'One for the middle-sized', land: L, sub: 'The rack of sticks', when: { done: [`${SHRINE}.rack`], craft: { is: 'bamboo', rank: 2 } },
      asks: ['A stick of cane is light, and gives a little, and does not go cold in the hand. There is none in the rack. There is ash, and thorn, and a table leg. You could make one, and put it there, and never find out who has got it. That is how it is done here.'],
      parts: [
        { is: 'give', says: 'Cane for a stick, and something for the loop.', gives: [[{ itemId: 'thin_cane', qty: 3 }, { itemId: 'twisted_rope', qty: 1 }]] },
        { is: 'choose', says: 'It is cut, and it fits in the gap. What do you put on it, for whoever is next?', options: [
          { id: 'face', label: 'A face, for company', says: 'The shortest one has a face, and now yours has one too. It has turned out a little surprised. From then on people put them back so that they are looking at each other.' },
          { id: 'notch', label: 'A notch at the height of the third bend', says: 'You cut it where the thumb goes when the road gets steep. Nobody will know what it is for. Then they come to the third bend, and know it.' },
          { id: 'plain', label: 'Nothing. It is a stick', says: 'You rub it down with sand, and put it in. A carter takes it out again before you have got to the bench. He leans on it, twice, and looks round for somebody to whom he could say something, and there is only you, tying your shoe.' },
        ] },
      ],
    }, {
      id: `${SHRINE}.shine`, title: 'Who polishes the mirror', land: L, sub: 'The shrine box', when: { done: [`${SHRINE}.box`, `${SHRINE}.rack`] },
      asks: ['The sticks look after themselves, that is settled. But tin goes dull in a week up here, and this mirror never has. It shows you every morning how you look, and that somebody has been. It is one person, then. You would only like to know whether they are warm enough.'],
      parts: [
        { is: 'marks', says: 'Look closely, and at more than one hour.', marks: [{ id: 'mirror', hours: [5, 9], says: 'It has just been done. There is a smell of ink on the tin. Whoever it was has polished it with a sleeve that writes a good deal.' }, at('string', 'The string is always tied with the same knot, a flat one. It is the knot on a bundle of receipts.'), { id: 'dust', hours: [15, 20], says: 'In the dust before the shrine are the marks of two good shoes, with the heels together. Beside them something square and heavy has been put down. A case, with a lock.' }] },
        { is: 'solve', says: 'Put it together: what does he do, and where is he going, and why has nobody ever said so?', right: ['counts', 'hornfold', 'liked'], wrong: 'It does not fit. You look at the shoes again. Those are the shoes of somebody who is never asked to come in.', turns: [{ id: 'liked', label: 'Nobody would believe it of him' }, { id: 'carter', label: 'He drives a cart' }, { id: 'counts', label: 'He writes down what people owe' }, { id: 'hornfold', label: 'He is going up to Hornfold' }] },
        { is: 'choose', says: 'It is the tax clerk. He will be back this way in a few days. What will he find?', options: [
          { id: 'hat', label: 'A warm hat in the box', says: 'You put in a hat, with a note. When you come by the next evening it has gone, and the note has been folded very small and pushed into a crack behind the mirror, where one keeps something that is not for the wind.' },
          { id: 'cushion', label: 'A cushion on the bench', says: 'You tie it to the bench, on the side where they look at their shoes. It is not in the box, so nobody has to feel that it is their turn. It has a dent in it by the end of the week, with the heels together.' },
          { id: 'nothing', label: 'Everything as it was', says: 'You wipe out your own footprints. It has taken him eleven years to be nobody at all, up here, and he is very good at it. The next morning the mirror is so bright that you have to look at yourself with one eye.' },
        ] },
      ],
    }],
  },

  // ---- 298. The Well Digger’s House: how the nine lie to one another, and work for a man with a hat
  {
    id: WELLS,
    people: {
      ma: {
        offers: [`${WELLS}.nine`, `${WELLS}.stake`],
        lines: [{ says: 'I had them all in my head as holes. You have put a string round them, and now it is a drawing. It is a drawing of a RIVER. I have been digging along the edge of it for thirty years, like a man who is looking for the door.', when: [did(`${WELLS}.nine`)] }],
        asks: [{ id: 'spring', when: [did(`${BRINE}.bench`)], ask: 'Tell him about the spring that wanders', says: '“It moves?” says Well digger Ma. He sits down on the rim of the seventh. “It gets UP, and goes somewhere else?” He thinks about this for a long time, and about all nine. “Then I may have been right,” he says. “Every time. I may only have been late.”' }],
      },
      hou: { works: [{ is: 'gift', likes: ['furn_clayCups', 'honey_cake', 'wine_plum_season'], says: '“For me?” says Hou Xiulan, and looks round, to see whether she is standing in front of somebody. “I shall have it on the other chair,” she says.' }], offers: [`${WELLS}.cups`], asks: [{ id: 'seventh', ask: 'Tell her of the seventh well at Ninewells', says: '“One does not make a face?” says Hou Xiulan. “Because it is a small town, and they see it?” She looks across the yard, at nine dry ones. “I made a face at the fourth,” she says. “He was looking up just then.” She wipes her hands, and goes over to the edge, and calls down that that time it had been the sun.', when: [{ knows: 'mirageSands:townNinewells.taste' }] }] },
    },
    things: { holes: { offers: [`${WELLS}.under`] } },
    topics: [{ id: `${WELLS}.wells`, place: WELLS, name: 'Where a well will be', says: 'Where the frost goes first and the goats lie down last. Water keeps one side of the house a little warmer in winter and a little cooler in summer.' }],
    changed: [{ id: 'stringOverNine', when: [did(`${WELLS}.nine`)], model: 'guideRopePost', by: 'holes' }],
    tasks: [
      {
        id: `${WELLS}.nine`, title: 'A string round nine holes', land: L, sub: 'Well digger Ma', gives: { topic: `${WELLS}.wells` }, when: { hours: [6, 18], done: [`${WELLS}.ninth`] },
        asks: ['“You must not call them mistakes,” says Hou Xiulan. “Nine people could have dug one hole each, and nobody would have said a word.” She gives you a ball of string. Ma has never looked at all nine of them together. He would have had to go up on the roof.'],
        parts: [
          { is: 'marks', says: 'Go from one to the next, let down a lamp, and hold your hand over it.', marks: [at('second', 'The second. It is as dry as a biscuit. The air stands still in it.'), at('fifth', 'The fifth. There is a breath of something on your palm, on the one side only.'), at('seventh', 'The seventh. The lamp leans, by about as much as a person does who has heard their name.'), at('ninth', 'The ninth. In winter the frost goes from this rim first, Hou Xiulan says. The mule always lies down here, last of all, when it has got too hot.')] },
          { is: 'solve', says: 'Tie the string from the driest to the one that breathes the most.', right: ['second', 'fifth', 'seventh', 'ninth'], wrong: 'Now it is a tangle, and the mule is in it. You had better begin again at the driest.', turns: [{ id: 'ninth', label: 'The ninth' }, { id: 'fifth', label: 'The fifth' }, { id: 'second', label: 'The second' }, { id: 'seventh', label: 'The seventh' }] },
        ],
        end: 'Ma comes down off the roof again very slowly. The string runs in a long bend from the thorn to the back door. “It goes on,” he says, “under the hill. One could FOLLOW it.” Behind him his wife is already packing buns.',
      },
      {
        id: `${WELLS}.under`, title: 'From the seventh to the ninth', land: L, sub: 'The nine wells', gives: { skill: 'mining' }, when: { done: [`${WELLS}.nine`] },
        asks: ['At the bottom of the seventh, on the side where the lamp leaned, a stone fits a little less well than the others. Ma built it. He never built a stone like that. Somebody was there before him, on the other side.'],
        parts: [{ is: 'marks', says: 'Move it, and go in, with the lamp in front of you.', inOrder: true, holding: 'lamp', marks: [at('crack', 'It is as high as a table. You go on your elbows. The rock is quite smooth: something soft went through here for a very long time.'), at('hall', 'It opens. You can sit up. The lamp shows shells in the roof, thousands of them. It was the sea, and it was up here.'), at('mark', 'There is a hand on the wall, a small one, red, with its fingers spread. Somebody stood here with a light long before there was any Ma, or any house. They were listening too.', 10), at('voice', '“MIND THE LAMP!” It comes from above. You are under the ninth, and Ma is leaning over it.')], spoilt: { dark: 'The lamp has gone out. It is only the draught. But you had better go back and light it. One does not want to be the tenth thing that he has lost down there.' } }],
        end: '“As small as that?” says Hou Xiulan, and looks at her own hand. The next day Ma puts the stone back, a little less well than the others, so that one can find it.',
      },
      {
        id: `${WELLS}.stake`, title: 'Where would you dig?', land: L, sub: 'Well digger Ma', again: true, pay: { stones: 7 }, when: { hours: [6, 18], done: [`${WELLS}.nine`] },
        asks: ['Since the tenth they send for him. Somebody has a farm, and no water, and Ma has a hat, and does not like to say that he is not sure. “Come with me,” he says. “You need not say anything. Only look where you think it is, and I shall look where you are looking.”'],
        parts: [{ is: 'guess', says: 'Where do you look?', tries: 2, wrong: 'Ma puts his stake in, and it rings. “That,” he says to the farmer, “was to show you what it sounds like when it is not.”', among: [
          { id: 'frost', label: 'At the bare place in the frost', tell: 'It is early, and all of the field is white, but for one place as large as a table, and that is black and steams.' }, { id: 'goats', label: 'Where the goats are lying', tell: 'It is noon. Two goats have gone in under the cart. The others lie all in a heap in the full sun, against that one bank, and look very content.' },
          { id: 'gnats', label: 'Under the gnats', tell: 'There is not a breath of wind. Over one corner of the yard hangs a small cloud of gnats, dancing up and down, and over the rest there are none.' }, { id: 'moss', label: 'By the foot of the wall', tell: 'The wall is dry and warm. But one of the stones at the bottom has a green edge to it, as if it had been drinking.' }, { id: 'dog', label: 'Where the dog has dug', tell: 'The farmer apologises for the dog. He has dug in that one spot ever since he was a puppy. They have filled it in forty times.' },
        ] }],
        end: 'At the depth of a man it is damp. At the depth of two it says “plip”. Ma takes off his hat, and holds it in front of him with both hands, as one does when somebody comes into the room.',
        later: { asks: ['“Another one,” says Well digger Ma. He has bought a second hat, for the wet ones.'], ends: ['The farmer’s wife asks him how he does it. “Nine of them,” says Ma. “One needs nine first.”', 'It is a poor little spring. Ma tells it that it will get better. He knows how that is.', 'They want to call it after him. He says that they should call it after the dog.'] },
      },
      {
        id: `${WELLS}.cups`, title: 'Whose water is this?', land: L, sub: 'Hou Xiulan', gives: { insight: 'water' }, when: { hours: [6, 20], done: ['mirageSands:townNinewells.wells', `${WELLS}.tenth`] },
        asks: ['“Water is water, he says,” says Hou Xiulan. “He digs for it, and he cannot tell one from another. I carried it for thirty years. I should know it in the dark.” There are cups on the washing stone, and she has got a cloth for your eyes. “You have drunk your way round Ninewells, all nine, and they say there that it is like a family. So you tell him.”'],
        parts: [{ is: 'guess', says: 'You drink it slowly, and you do not make a face, whatever it is.', tries: 1, wrong: '“No!” says Hou Xiulan. She is delighted. “He said that, too.” She gives you a biscuit, against the taste, and pours out another.', among: [
          { id: 'tenth', label: 'The tenth well', tell: 'It is cold, and quite plain, with a little iron right at the back. It tastes young. It is the kind of water that has not been told anything yet.' },
          { id: 'pavilion', label: 'The pavilion, two hours off', tell: 'It is soft, and a little warm, as things are that have been carried. There is wood in it, from a yoke, and under that a long way on foot.' },
          { id: 'butt', label: 'The rain butt', tell: 'It tastes of a roof. After that it tastes of a bird who had an opinion of the roof.' },
          { id: 'mule', label: 'The mule’s trough', tell: 'It is by far the best of them, sweet and cool, and there is a hair in it. You know that from somewhere. The best one always belongs to somebody with four legs.' },
        ] }],
        end: '“There!” says Hou Xiulan, and takes off the cloth. “One can so tell.” She says it in the direction of the yard. It takes a moment. Then it comes up out of the ground, rather hollow: “It is all WATER!”',
      },
    ],
  },

  // ---- 299. The Back Practice Court: forty fingers, one after another, and a wall that has room
  {
    id: COURT,
    things: {
      sentinels: { offers: [`${COURT}.score`] },
      wall: { works: [{ is: 'records', courses: [`${COURT}.score`], label: 'Look for your own scratches', when: [did(`${COURT}.low`)] }] },
      cushion: { text: [{ says: ['It is there. Somebody has beaten the dust out of it. There is a stone thumb mark in the silk, very small, as of someone who was afraid of tearing it.'], when: [tier(`${COURT}.score`, 4)] }] },
    },
    newThings: [{ id: 'feet', by: 'sentinels', name: 'Two hollows in the paving', use: 'Look at how it stands', hidden: { until: [did(`${COURT}.wall`), knows('azureFoothills:witheredBoneGate.stances')], hint: 'The sentinel always goes back to the same two hollows. There is something about the way it stands that you cannot put a name to.' }, offers: [`${COURT}.stance`], text: [{ says: ['You know the stance. It is out of the oldest book that there is on the subject. But it has its weight on the wrong leg, by about a finger. In three hundred years nobody has been able to tell it.'] }, { says: ['The hollow on the left is as deep as it ever was. In the other one there is some new dust. It has begun to stand on both feet.'], when: [did(`${COURT}.stance`)] }] }],
    tasks: [
      {
        id: `${COURT}.score`, title: 'As many fingers as you like', land: L, sub: 'The two sentinels', again: true, when: { realm: 1, done: [`${COURT}.low`] },
        asks: ['It holds up one finger, and then two, and then it goes on, a finger more for every stroke that you are still standing. The novices called it “asking for the bill”. You may bow out whenever you like. It will put down what you had.'],
        parts: [{ is: 'marks', says: 'Each one is a little quicker. Be where it has asked you to be.', inOrder: true, marks: [{ id: 'one' }, { id: 'two' }, { id: 'three' }, { id: 'four', says: 'It nods. That is what a novice has at the end of the first year.' }, { id: 'five' }, { id: 'six' }, { id: 'seven', says: 'Both hands now. The other sentinel has turned round to look.' }, { id: 'eight' }, { id: 'nine' }, { id: 'ten', says: 'It has no more fingers. It looks at its hands, first the one and then the other. Then it claps, once, and all the birds go up.' }], spoilt: { fell: 'You are looking at the sky. The hand comes, and waits. When you are up it goes over to the wall, and scratches for you, quite correctly, what you had.' } }],
        course: { by: 'marks', tiers: [{ name: 'First year', marks: 3 }, { name: 'Has stopped crying', marks: 5 }, { name: 'May use the good racks', marks: 7 }, { name: 'Pei’s row', marks: 9 }, { name: 'It has run out of fingers', marks: 10, gives: { insight: 'staff' } }] },
        later: { asks: ['It has seen you, and holds up a finger, with its head on one side. You bow. It bows. This time you both come up together.'] },
      },
      {
        id: `${COURT}.stance`, title: 'By about a finger', land: L, sub: 'Two hollows in the paving', when: { realm: 1, done: [`${COURT}.low`] },
        asks: ['Whoever carved it had never stood like that, or had stood like that with a sore foot. It has fought every novice of this mountain with its weight on the wrong leg. One would only have to show it. It is very quick at learning. It has just never been asked to.'],
        parts: [{ is: 'solve', says: 'Stand in front of it, and do it slowly.', right: ['bow', 'left', 'sink', 'wait'], wrong: 'It copies you exactly. Now you are both wrong, and it is looking at you full of trust. Bow, and begin again.', turns: [{ id: 'sink', label: 'Let the knees go' }, { id: 'wait', label: 'Wait until it has felt it' }, { id: 'left', label: 'Move your weight over, a finger’s breadth' }, { id: 'bow', label: 'Bow' }] }],
        end: 'It creaks. A little stone runs out of the hip. It stands there, and stands. It lifts one foot, and then the other. Then it goes for a walk, once round the court, with its hands behind its back, for no reason at all.',
      },
    ],
  },

  // ---- 300 and 313. The Wood That Lies Down: the run, by the clock, and the way that is not on top
  {
    id: WOOD,
    people: {
      dundun: { offers: [`${WOOD}.run`], lines: [{ says: 'You were faster than I was when I was six. I am nine now. I only wanted you to know that.', when: [tier(`${WOOD}.run`, 2)] }] },
      quezi: { lines: [{ says: 'I was asleep that time. No, I was not. I shall need to go away now, for a bit, and practise.', when: [tier(`${WOOD}.run`, 4)] }] },
      mantou: { offers: [`${WOOD}.under`], lines: [{ says: 'Now you know it too. I go in at the second one, and have a sit down, and come out at the fourth. They think that I fall in. I have a cushion there.', when: [did(`${WOOD}.under`)] }] },
      xiu: { offers: [`${WOOD}.windfall`], asks: [{ id: 'grove', when: [knows('southernWilds:walkingGrove.grove')], ask: 'Tell her about a grove that walks', says: '“Ours lie down, and theirs go for a walk?” says Xiuxiu. She has to think what the rule for that would be. “Then you may not run on them,” she says, “because they are busy. And if you want to say sorry you have to run after them.” She goes off to tell the others that it is a rule.' }] },
    },
    things: { trunk: { works: [{ is: 'raw', raw: 'pineResin', label: 'Scrape resin, and say thank you' }] } },
    newThings: [{ id: 'bell', by: 'tree', name: 'The bell at the last crown', use: 'Look at the bark beside it', works: [{ is: 'records', courses: [`${WOOD}.run`], label: 'Find your notch' }, { is: 'contest', contest: `${WOOD}.wholeRun`, label: 'Put yourself down for the run' }], text: [{ says: ['The notches go up the bark, one for each child and each year. Somebody’s grandmother is in there at the height of your hip, nineteen times. She has not been beaten. The children say that the tree was shorter then. She says so too.'] }, { says: ['There is a notch for you, at the height that they could agree upon. Beside it somebody has scratched a shoe.'], when: [tier(`${WOOD}.run`, 1)] }] }],
    changed: [{ id: 'mantousCushion', when: [did(`${WOOD}.under`)], model: 'seatCushion', by: 'trunk' }],
    contests: [{
      id: `${WOOD}.wholeRun`, place: WOOD, name: 'The run of the whole wood', on: { event: 'trunkRun' }, by: { course: `${WOOD}.run` }, says: 'They stand on the first root in order of size, and you are at the end. It counts what your best time in this wood has been, and then what you do today when it matters. The grandmother holds the rope of the bell. “No pushing,” she says. “Not before the second.”',
      turns: [
        { says: 'At the twins the trunks lie one over the other. Three people arrive there at the same moment, and there is room for one.', options: [{ id: 'over', label: 'Go over the top of them all', by: 11, says: 'You step on nobody, but it is close. “I have been JUMPED,” says Goudan, with deep satisfaction.' }, { id: 'after', label: 'Let the small ones go first', by: 3, says: 'They go. One of them says thank you. It takes her rather long.' }, { id: 'push', label: 'Go through the middle', by: -6, says: 'You are the largest person in the race, and everybody has seen it. The grandmother clears her throat.' }] },
        { says: 'The last trunk is thin, and begins to throw. It throws everybody at a different moment.', options: [{ id: 'agree', label: 'Fall in front of yourself', by: 14, says: 'You fall, and are there, and fall. The bell comes towards you with great speed.' }, { id: 'hold', label: 'Slow down, and hold on', by: -3, says: 'It is a sensible thing to do. Mantou overtakes you, waving.' }] },
      ],
      rivals: [{ name: 'Quezi', strength: 82, says: 'She is seven, and has done up her shoes twice. She does not look at anybody.' }, { name: 'Dundun', strength: 55, says: 'He has announced that it is lava today, and that he alone has the right boots.' }, { name: 'Goudan', strength: 48, says: 'He has told everybody how he is going to win. He was not supposed to.' }, { name: 'Xiuxiu', strength: 40, says: 'She will not break any rules, and there are so many that it slows her down.' }, { name: 'Mantou', strength: 25, says: 'He started yesterday evening, to be fair to the others. He had to come back for supper.' }],
      gives: { body: true }, won: 'You hit the bell. There is a silence. “That does not count,” says Quezi, “that is a grown-up.” They go behind the tree and discuss it. It counts. But you have to have your notch higher up, because of your legs.', placed: 'You have come in among them, and are pulled down into the moss with the rest. Everybody tells everybody else how it was. You are told that you make a very good noise when you jump.', last: 'Mantou has waited for you, just before the bell, so that you should not have to come in by yourself. You ring it together. “It is nicest at the back,” says Mantou.',
    }],
    tasks: [
      {
        id: `${WOOD}.run`, title: 'By the grandmother’s clock', land: L, sub: 'Dundun', again: true, when: { hours: [7, 19], done: [`${WOOD}.trunks`] },
        asks: ['“We count,” says Dundun, “all together, and out loud. If anybody counts too fast we begin again.” Four of them have already breathed in. “You have to touch everything. You must not touch anything else.”'],
        parts: [{ is: 'marks', says: 'From the roots to the tips.', inOrder: true, marks: ['roots', 'fork', 'twins', 'gap', 'bent', 'tips'].map((id) => ({ id })), spoilt: { fell: '“Soup!” They stop counting so as to drown with you. It is a matter of courtesy.' } }],
        course: { by: 'time', tiers: [{ name: 'Before supper', within: 60 }, { name: 'As fast as Dundun', within: 44 }, { name: 'As fast as anybody', within: 34 }, { name: 'As fast as Quezi', within: 26 }] },
        later: { asks: ['“One,” say five voices, before you have got up on the root.'] },
      },
      {
        id: `${WOOD}.under`, title: 'The way underneath', land: L, sub: 'Mantou', when: { hours: [7, 19], done: [`${WOOD}.run`] },
        asks: ['Mantou has waited until the others are a good way off. “I do not really fall,” he says. “I go in. It is a secret. It is only mine. But you were very slow just now too, and so I thought.” He holds up a branch. Below the second trunk there is a hole, and in it there is light.'],
        parts: [{ is: 'marks', says: 'Go in after him, on your stomach.', inOrder: true, marks: [at('hole', 'Under the trunks the wind does not come. For three hundred years the needles have fallen in here, and it is like crawling through a loaf.'), at('room', 'Here one can sit up. There is a cushion, and a jar with an apple in it. Overhead you hear them running, all four of them, like rain on a boat. They have not missed anybody.'), at('roots', '“Look,” whispers Mantou. The roots go down straight, as in any tree. Beside them new shoots have come up, a whole row, and they stand straight as well. There is no wind here. Nobody has told them.', 10), { id: 'out' }], spoilt: { heard: 'You have laughed out loud. The running has stopped. You both lie quite still, and are moss, until it goes on. Then you had better begin again.' } }],
        end: 'You come out at the fourth, in front of Dundun. “How did you do THAT?” he says. Mantou looks at you. You say that you fell. “I ALWAYS fall there,” says Mantou, and is red with happiness as far as his collar.',
      },
      {
        id: `${WOOD}.windfall`, title: 'What the wood has put down', land: L, sub: 'Xiuxiu', again: true, pay: { itemId: 'spirit_wood' }, when: { hours: [7, 18] },
        asks: ['One may not saw them. But now and then the wood puts down a branch of its own accord, and that one may have. One only has to know whether it has finished with it. “If you take one that it still wants,” says Xiuxiu, “you get splinters for a year. My uncle did.”'],
        parts: [{ is: 'guess', says: 'Pick one up. What is it?', tries: 2, wrong: 'Xiuxiu takes it from you, and lays it down again, just as it was, and pats it.', among: [
          { id: 'given', label: 'Finished. One may have it', tell: 'It is light, and grey, and rings a little. The end of it is round, like the end of a thumb. It let go in its own time.' }, { id: 'torn', label: 'Torn off. It wants to be bound up', tell: 'The end is white and long, and wet. It smells so strongly that you want to say sorry.' }, { id: 'root', label: 'Not a branch at all, but a root', tell: 'You pull, and something a good six paces away moves as well.' }, { id: 'house', label: 'Somebody’s house', tell: 'It is dry and light. It hums. You put it down a great deal more slowly than you took it up.' }, { id: 'sword', label: 'A practice sword. Three hundred years old', tell: 'It is quite straight. Nothing here is straight. At one end it is worn smooth, just as wide as a rather small hand.' },
        ] }],
        end: 'She finds you one that it has finished with. The rings in it are not round. They are all pushed over to one side, like people on a bench when somebody wants to sit down.',
        later: { asks: ['“It has been windy,” says Xiuxiu. It is always windy. “There are new ones.”'], ends: ['You say thank you to the root end. Nobody had to remind you.', 'One of them has a nest in it. You all wait until she has finished shouting at you.', 'There are straight ones too, very small, if one looks underneath. Xiuxiu has not said so. She has only stepped over them.'] },
      },
    ],
  },

  // ---- 301. The West Door: how long one can hold it, and what falls over
  {
    id: DOOR,
    things: {
      ring: { offers: [`${DOOR}.hold`] },
      middle: { works: [{ is: 'dwell', ground: `${DOOR}.sill`, label: 'Stay in the door' }], text: [{ says: ['It is quiet in the door itself. Somebody else has sat here, a long time ago and for a good while, on the way out. There is a hollow, and beside it a smaller one, for a hat.'], when: [{ depth: `${DOOR}.sill`, of: 3 }] }] },
    },
    newThings: [{ id: 'hats', by: 'ring', name: 'Hats, a good way off', use: 'Look through the heap', hidden: { until: [did(`${DOOR}.breath`)], hint: 'Something is lying in the grass a long way down the wind.' }, text: [
      { says: ['When the wind stopped, everything that was in it came down. There are forty hats, a sheet, a love letter, half a kite, and a very surprised hen. They have been laid out in rows. Whoever has lost anything in the last three hundred years can come and look.'] },
      { says: ['They fell again, all of them that nobody had fetched, a little nearer to the sea. Somebody has put up a board: “FOUND. PLEASE DO NOT DO THAT AGAIN.” Below it, in another hand: “Or only on market days.”'], when: [tier(`${DOOR}.hold`, 3)] },
    ] }],
    changed: [{ id: 'hatsInRows', when: [did(`${DOOR}.breath`)], model: 'goodsMat', by: 'hats' }],
    tasks: [{
      id: `${DOOR}.hold`, title: 'As long as you have breath', land: L, sub: 'The ring of posts', again: true, when: { realm: 3, done: [`${DOOR}.good`] },
      asks: ['You know now what leans on it, and so you will not do it for longer than you can hold your breath, and never more than once in a while. The rams have got used to it. When it goes quiet they sit down. Geng Wuyou had it for two breaths, and then he was on the grass.'],
      parts: [{ is: 'marks', says: 'Lay your hand on the cock, and do not breathe out.', inOrder: true, marks: [{ id: 'shut' }, { id: 'still', after: 4, says: 'The grass gets up.' }, { id: 'bells', after: 5 }, { id: 'rams', after: 5, says: 'On the ledges they sit down, one after another, like people in a theatre.' }, { id: 'sea', after: 6 }, { id: 'voice', after: 6, says: 'You hear somebody at Underfall say “soup” in quite an ordinary voice, and somebody else begin to cry.' }, { id: 'own', after: 7, says: 'There is one more sound. You wait to see what it is. It is you.' }], spoilt: { breath: 'It has breathed out before you did. You are lying in a dent in the grass. It fits.' } }],
      course: { by: 'marks', hand: 'breath', tiers: [{ name: 'As long as Geng Wuyou', marks: 2 }, { name: 'As far as the bells', marks: 3 }, { name: 'As far as the sea', marks: 5 }, { name: 'As far as yourself', marks: 7 }] },
      later: { asks: ['The posts know your hand. The hare is almost warm. You breathe in, and all over the mountain rams look for somewhere to sit.'] },
    }],
    grounds: [{
      id: `${DOOR}.sill`, place: DOOR, name: 'The sill', dao: 'wind', kind: 'formation', says: 'You sit exactly where a door would be, if it were shut. What comes from behind you is not wind yet. What goes out before you has been wind for some time.',
      depths: [
        { name: 'It goes out past you', hint: 'It is all happening a hand’s breadth from your nose. Sit down in the middle.', minutes: 5, says: 'Nobody pushes it. You had thought that somebody must. It goes because outside there is room.' },
        { name: 'It has a shape', when: [knows('cloudpiercer:nineGaps.wind')], hint: 'It goes past in nine or ten different ways, and you cannot tell them apart. In the mountains to the east there are people who have names for them.', minutes: 10, says: 'There is a fast one, and a wide one, and one that goes back every time for something that it has forgotten. They take turns. It is a procession, and you had taken it for a crowd.' },
        { name: 'It is kept open', when: [tier(`${DOOR}.hold`, 2)], hint: 'You know it only when it blows. Hold it shut for a little longer, and then sit down here again.', minutes: 15, says: 'A door that is only open would have swung to long ago. This one is held, by the same twelve posts that would shut it, and with the same strength. It takes just as much trouble to leave something open as to close it. Nobody had thanked them for that.' },
        { name: 'What is behind you', when: [{ realm: 5 }, { lent: `${DOU}.cloak` }], hint: 'From behind you comes a cold that is older than you are. You would want to be a good deal stronger, and to have on something of iron wool.', minutes: 20, says: 'You do not turn round. You have the feeling of a room with its lamp out and its chairs pushed back. Somebody meant to come back in directly. You sit, as one sits on somebody’s step until they come, and you keep an eye on it for them.' },
      ],
    }],
  },

  // ---- 302. The Struck Table: what is still in the glass, and a robe that is wanted
  {
    id: TABLE,
    people: {
      zuo: {
        lines: [{ says: 'Take that OFF. Iron wool! On the Struck Table! Give it to me. No, do not give it to me, put it down there, and go and stand over here. Have you no mother?', when: [{ lent: `${DOU}.cloak` }] }],
        works: [{ is: 'gift', likes: ['steamed_spirit_rice', 'furn_waxCandle', 'serpent_soup'], says: '“How is your hand?” says Zuo Niang, before she has looked at what is in it. Then she looks. “I sell,” she says. “I am not used to this. What do I say?”' }],
      },
    },
    things: {
      glass: { offers: [`${TABLE}.ticking`], works: [{ is: 'dwell', ground: `${TABLE}.prints`, label: 'Stand in a pair of footprints', when: [did(`${TABLE}.fourteen`)] }] },
      robes: { text: [{ says: ['Thirteen, on the rock, each folded with a stone on top. Between the fifth and the seventh there is a gap, and the rock under it is paler. Nobody has pushed the others together.'], when: [did(`${TABLE}.robe`)] }] },
    },
    newPeople: [{ id: 'grandchild', by: 'robes', name: 'Ru Ping', who: 'She has come three weeks on foot, with a drawing of a sleeve.', look: 'youthFemale', hours: [7, 18], seen: [did(`${TABLE}.fourteen`)], offers: [`${TABLE}.robe`], lines: [
      { says: 'It is one of these. I am not going to touch them. I thought that I should know it at once, and I have been standing here since the ninth.' },
      { says: 'It is too big for me. I have had it on every evening. You would not believe what is in the pockets. String! He had string.', when: [did(`${TABLE}.robe`)] },
    ] }],
    changed: [{ id: 'gapInTheRow', when: [did(`${TABLE}.robe`)], model: 'handBoulder', by: 'robes' }],
    tasks: [
      {
        id: `${TABLE}.robe`, title: 'The sleeve in the drawing', land: L, sub: 'Ru Ping', when: { hours: [7, 18], done: [`${TABLE}.fourteen`] },
        asks: ['Her great-grandfather went up to the Struck Table and did not come down. At home they had one drawing of him, and it is mostly sleeve. “They always told us how he walked,” says Ru Ping, “and what he did with his hands. Nobody ever said what colour it was. They all thought that somebody else had.” You know how all fourteen of them stood.'],
        parts: [
          { is: 'guess', says: '“I will tell you what I was told,” she says. Which of them was he?', tries: 3, wrong: 'She goes and looks at that one, with her hands behind her back. “No,” says Ru Ping. “I should have liked it to be. It has a nice collar.”', among: [
            { id: 'first', label: 'The first, with even toes', tell: '“When there was somebody at the door he always stood as if he were going to be measured.”' }, { id: 'fourth', label: 'The fourth, on his toes', tell: '“He could never wait. He used to eat standing. He was at the wedding a day early, and helped to put up the tables.”' }, { id: 'seventh', label: 'The seventh, on his knees', tell: '“He talked to the ground. He was a gardener, he said that one should. He had his face right down in it.”' }, { id: 'ninth', label: 'The ninth, with one foot up', tell: '“He would stop in the middle of anything. In the middle of the STAIRS. He had thought of something, and one had to go round him.”' },
          ] },
          { is: 'marks', says: 'It is the sixth in the row. Go over with her.', inOrder: true, marks: [at('stone', 'She takes the stone off herself. She does not know what to do with it, and so you hold it.'), at('fold', 'Somebody has folded it another way every spring, so that it should not break. Over there Zuo Niang is counting her pills very loudly.')] },
        ],
        end: 'She does not put it on. She puts her arm into one sleeve, up to the elbow, and leaves it there. “It is blue,” says Ru Ping. “I must write to my aunt. It was BLUE.”',
      },
      {
        id: `${TABLE}.ticking`, title: 'After it has struck', land: L, sub: 'The glass', again: true, pay: { itemId: 'spirit_stone_shard' }, when: { realm: 3, sky: ['clear'], done: [`${TABLE}.fourteen`] },
        asks: ['Where it has struck, splinters lie about, and some of them still have something in them. Zuo Niang takes them for the pills, those that have gone quiet. “The others you leave,” she says, “and you do not put them in your pocket. My husband put one in his pocket. He could not sit down until the autumn.”'],
        parts: [{ is: 'guess', says: 'Pick a splinter. Do not touch it yet. What is in it?', tries: 2, wrong: 'There is a small blue noise. When you can see again, Zuo Niang is holding out something for your fingers. She had it ready.', among: [
          { id: 'quiet', label: 'Nothing. It can go in the bag', tell: 'You hold a hair over it, and the hair hangs down. You tap it. It says “tick”, once, and has nothing to add.' }, { id: 'full', label: 'All of it. Leave it lying', tell: 'The hairs on your arm have stood up, every one of them, and lean towards it like people who are listening to a story.' }, { id: 'slow', label: 'It is letting go. Come back tomorrow', tell: 'It ticks. It ticks again, a little later. You count between them, and each time it has got one longer.' }, { id: 'twin', label: 'Half of one. The other half answers', tell: 'You tap it, and it ticks, and nine paces off somebody ticks back.' }, { id: 'plain', label: 'No lightning. A bit of bottle', tell: 'It is green. It has half of the word for plum wine on it.' },
        ] }],
        end: 'She pays you out of the bag, with one that has been quiet for a year. It is warm all the same. Everything here is a little warm, she says, if one waits.',
        later: { asks: ['“It was here again,” says Zuo Niang, “in the night. One could see to read.” She has the bag open. “Hair first,” she says. “Then finger.”'], ends: ['Your hair stands up until the evening. In the tea house at Ramstone they move their cups.', 'Two of them answered each other the whole way back. You laid them side by side, and they stopped.', '“You have good hands for it,” says Zuo Niang. She means that you have all of them.'] },
      },
    ],
    grounds: [{
      id: `${TABLE}.prints`, place: TABLE, name: 'A pair that fits', dao: 'lightning', kind: 'element', says: 'You stand where somebody stood who was more afraid than you are. The glass has kept it. It does not hurt. It is like hearing through a wall that they are speaking of you.',
      depths: [
        { name: 'The hum', hint: 'It is in the soles. Take off your boots.', minutes: 5, says: 'It was over in less time than it takes to say so. It has been going on ever since.' },
        { name: 'It looks for somebody', when: [knows('frostpeak:listeningBladeRetreat.listening')], hint: 'There is a tone in it which you do not catch. There is a house in the north where people do nothing but listen to blades.', minutes: 10, says: 'It does not come down on you. It asks its way. At every fork it chooses the one who has said yes, with a foot, or with a rod, or only by standing up straight. It is a very polite thing, and extremely quick.' },
        { name: 'The one who turned round', when: [did(`${TABLE}.robe`)], hint: 'You think of the robes all the time. There is somebody standing over there with a drawing.', minutes: 15, says: 'You stand in the fourteenth pair now, with your back to all of it, and look at the rock where the path comes up. That is how one can do it too. One need not look at what is coming. One can look at whom one is going home to.' },
        { name: 'Between two ticks', when: [{ realm: 6 }], hint: 'It goes by too fast. You would have to have been struck yourself, more than once, and have stayed.', minutes: 25, says: 'There is a moment when it has let go of the cloud and has not yet arrived. It is not short. There is a table in it, and a cup, and somebody has time to say something. You had always thought that they stood here waiting to be hit. They stood here for this.' },
      ],
    }],
  },

  // ---- 303. The Sealed Abode: what he does at which hour, and what is behind the door
  {
    id: ABODE,
    things: { table: { offers: [`${ABODE}.hours`] } },
    newThings: [
      { id: 'jamb', by: 'door', name: 'The worn place beside the door', use: 'Lean where he leans', hidden: { until: [knows(`${ABODE}.habits`)], hint: 'The stone beside the door is worn, as high as a hip. You do not know at what hour one would stand there, or what one would be looking at.' }, offers: [`${ABODE}.knock`], text: [{ says: ['It fits. From here one sees the West Door, and the weather, and a small piece of the path, just large enough to notice that somebody is coming and to put a kettle on.', 'Under your hand there is a seam in the rock. It goes round four corners.'] }, { says: ['It fits. The seam is open by the width of a hand. It has been left like that. There is a wedge under it, cut from a chopstick.'], when: [did(`${ABODE}.knock`)] }] },
      { id: 'room', by: 'jamb', name: 'The room behind the seam', use: 'Take off your boots', hidden: { until: [did(`${ABODE}.knock`)] }, works: [{ is: 'library', library: `${ABODE}.shelf`, label: 'Look at his shelf' }, { is: 'dwell', ground: `${ABODE}.bed`, label: 'Sit on the stone bed' }], text: [
        { says: ['It is one room, cut out of the rock with a sword, and then rubbed smooth with something softer. There is a stone bed, a shelf, a window the size of a plate. The kettle is here, then.', 'Everything is in its place, but on the chair hangs a cloth, still wet. On the floor beside the bed is a line in charcoal, very lightly drawn. It goes round exactly half of the room.'] },
        { says: ['One room, a bed, a shelf. In your half of it there is a stool now. It has been made by somebody who has not made a stool for a very long time, and has thought about it a great deal. It has four legs of three lengths. You sit on it very carefully.'], when: [studied(`${ABODE}.house`)] },
      ], seat: 'The window is the size of a plate, and the whole of Kunlun is on it.' },
    ],
    changed: [{ id: 'stool', when: [studied(`${ABODE}.house`)], model: 'seatCushion', by: 'room' }],
    topics: [{ id: `${ABODE}.habits`, place: ABODE, name: 'The hours of the man on the cliff', says: 'He rakes at dawn, sleeps at noon, looks at the weather at dusk. At midnight he goes somewhere, and is back before the tea is cold.' }],
    tasks: [
      {
        id: `${ABODE}.hours`, title: 'When somebody is out', land: L, sub: 'The tea table', gives: { topic: `${ABODE}.habits` }, when: { realm: 3, done: [`${ABODE}.second`] },
        asks: ['One does not spy on somebody who has given one a cup. But one may come for tea at different times of the day. If one comes at the wrong time, one learns when the right one is.'],
        parts: [{ is: 'marks', says: 'Come at dawn, at noon, at dusk and at midnight. Bring nothing.', marks: [
          { id: 'dawn', hours: [4, 7], says: 'The gravel is still moving. The rake leans on the wall, and has dew on the handle but for a place as wide as two hands.' }, { id: 'noon', hours: [11, 14], says: 'There is no tea. You wait. After a time you hear, behind the rock, very even and quite far down, somebody snoring. You go away on tiptoe. When you look round there is tea.' },
          { id: 'dusk', hours: [17, 20], says: 'By the door the stone is warm at the height of a hip. Somebody has stood there just now, looking out to the West Door. There is a sigh still hanging in the air. You would not have thought that one could see that.' }, { id: 'midnight', hours: [23, 3], says: 'Nobody is here. One knows it, as with a house. You sit and mind the tea. You do not hear him come back, but all at once the second cup has been drunk.' },
        ] }],
        end: 'So now you know when he is out. You go down when he is in, and make more noise with your boots than you need to.',
      },
      {
        id: `${ABODE}.knock`, title: 'The proper way to knock', land: L, sub: 'The worn place beside the door', when: { realm: 3, done: [`${ABODE}.hours`] },
        asks: ['There is a door, and it has no handle, and there is a seam, and it has no knocker. One could get it open. He lives alone, he is at home, and he is shy. The only question is how one does it so that he has time to put something away.'],
        parts: [
          { is: 'solve', says: 'You know his hours, and you know what he is like.', right: ['dusk', 'cough', 'back', 'wait'], wrong: 'Inside something falls down, and is caught. The seam has gone. A moment later the tea is there, in front of you, so that you should not think that he was angry.', turns: [{ id: 'wait', label: 'Wait for as long as it takes' }, { id: 'back', label: 'Turn your back to the door' }, { id: 'push', label: 'Push' }, { id: 'cough', label: 'Cough, once, a good way off' }, { id: 'dusk', label: 'Come at dusk, when he is up' }] },
          { is: 'marks', says: 'You stand with your back to it, and look at the weather.', inOrder: true, marks: [at('weather', 'It is good weather. You say so, aloud, to nobody. It seems to you that nobody agrees.', 15), at('seam', 'Behind you stone moves over stone, by the width of a hand. Then feet, quick and light, and a cupboard. Then nothing, for a very long time.', 15)], spoilt: { turned: 'You turned round. You saw a sleeve. It was grey, and had a darn in it, and it was gone. Come again tomorrow at dusk, and stand the other way.' } },
        ],
        end: 'When you do turn round the door stands open, and there is nobody in the room. It has been tidied in great haste. A corner of something is still sticking out from under the bed.',
      },
    ],
    grounds: [{
      id: `${ABODE}.bed`, place: ABODE, name: 'The stone bed', dao: 'stone', kind: 'dao', says: 'It has a hollow in it, and the hollow is that of somebody who sat, and not of somebody who lay. You sit down beside it. It would not be right to sit in it.',
      depths: [
        { name: 'Hard', hint: 'It is a stone. Begin there.', minutes: 5, says: 'It is hard. After a time you notice that it is not the stone which is hard, but you. The stone is only there.' },
        { name: 'Not in a hurry', when: [did(`${BOOKS}.second`)], hint: 'You are waiting for something to happen. There is a very thin book about this, by somebody less sure.', minutes: 15, says: 'You had been waiting. You stop. Nothing at all happens. It goes on not happening, more and more, and you would not miss it for anything.' },
        { name: 'The shape of somebody', when: [studied(`${ABODE}.house`)], hint: 'The hollow beside you has something to tell. You hardly know yet whose it is. His shelf would say.', minutes: 20, says: 'This is not worn away. He pressed for so long that the stone moved over. It has been said of him that he became one with the mountain. It was only that the two of them had got used to each other.' },
        { name: 'Two at the window', when: [{ realm: 6 }], hint: 'It is quiet, but you are not, not down there. You will need a few more years, and strength to sit through them.', minutes: 30, says: 'You open your eyes, and it is evening, and you could not say of which day. In the hollow beside you the stone is warm. A blanket has been put round your shoulders. It smells of tea. It has been darned.' },
      ],
    }],
    libraries: [{
      id: `${ABODE}.shelf`, place: ABODE, name: 'His shelf', says: 'There are three books and a row of pebbles, in order of size. The books have been pulled forward a little, all to the same line. That is what one does when one would like to be asked about something.',
      floors: [{ name: 'The shelf', books: [`${ABODE}.house`, `${ABODE}.sitting`] }, { name: 'What was sticking out', when: [{ realm: 4 }, knows('soulValley:ninefoldArrayField.ninefold')], shut: 'It is a roll of paper, pushed under the bed. It is covered in circles, nine in each. You had better leave it, until you know what you would be looking at.', books: [`${ABODE}.nine`] }],
    }],
    writings: [
      { id: `${ABODE}.house`, place: ABODE, title: 'Household', kind: 'records', pages: [
        'Moved in. It is quiet. That is what I wanted.\nBought: one cup.', 'Somebody came. I was behind the rock. They looked about, and went. I had tea ready. I did not know how one says it.\nThe next day I put it further forward.',
        'I went out for the evening. I have the feeling that I have left something open. I have been all round the room, and the window is shut, and so is the cupboard. It will come to me.',
        'It is very windy lately. People speak of it when they go by down there.', 'It has come to me.\nOh dear.', 'Went to see to it. There is a whole wood lying on its side. It has got children on it. I stood behind a post until they went home for supper. I had my hand on the last one.\nI shall leave it for today.',
        'Bought: one more cup. No. Was given it. Made it out of what was left on the table. It has a handle, in case they burn their fingers.\nI must think about a stool.',
      ], study: { hours: 6, says: 'You put it back, pulled forward to the same line. You look out of the window for a moment, at a wood, and you say aloud that the children are very fond of it. It is quiet for a time. Then something begins to be sawn, very softly.' } },
      { id: `${ABODE}.sitting`, place: ABODE, title: 'Sitting', kind: 'body', pages: [
        'Sit down.\nThat is really all. I have been asked to write more. I was asked by nobody. I thought that somebody might.', 'In the first ten years the knees hurt. In the second ten they are forgotten. After that one is glad of them again, for one needs something to get up with.',
        'I know people who have gone up through the clouds, and there were lights, and singing. I have looked into it. One can also stay. Nobody comes to tell you that this too is one of the ways. I should like to have been told.',
        'If somebody sits next to you, do not say anything. Move your cup a little to the left. They will know.',
      ], study: { hours: 8, gives: { body: true }, says: 'It takes you eight hours to read four pages, and for seven of them you were not reading. When you get up everything in you cracks, from the bottom to the top, and is in order.' } },
      { id: `${ABODE}.nine`, place: ABODE, title: 'Nine Doors, Drawn from Memory', kind: 'formation', chained: true, pages: [
        'The first eight are easy. They let in what one wants, and keep out what one does not. Any fool can make one. I made one for the kitchen, against ants.', 'The ninth is the one that opens outwards. There is no use for it. It only lets go. I was young, and I wanted to see whether it could be done. It could be done.',
        'One shuts it from outside: east, north, south, west. From inside it is the other way about. This I had not drawn on the plan, because I was already outside, and it was such a fine evening.',
        'Somebody has been trying the posts, with chalk. He is quite good. He was wrong about the fourth. I have put a small note where he will find it, and where the next one will. I could not think of what to say. I said: “I know.”',
      ], study: { hours: 8, gives: { insight: 'formation' }, says: 'You roll it up, and push it back under the bed, with one corner sticking out. When you get up there is a note on the pillow, in chalk. “Were you cross?” it says. You turn it over, and write, and leave it there.' } },
    ],
  },

  // ---- 304. The Night Winch: a place on the crate, and one name on the wage sheet too many
  {
    id: WINCH,
    people: {
      nie: { offers: [`${WINCH}.shift`], lines: [{ says: 'You are on the list. Under Little Fang, above the cough. I did not ask you, I was, ah, I was going to ask you. It is only that you were there anyway.', when: [did(`${WINCH}.shift`)] }], works: [{ is: 'ride', line: `${WINCH}.crate`, label: 'Ask for a place on the crate', when: [did(`${WINCH}.choose`)] }] },
      zhuo: { offers: [`${WINCH}.tenth`], lines: [{ says: 'I still draw it up with ten lines. The tenth says “sundries”. My brother has seen it. He asked me how sundries was getting on. I said, her cough is better.', when: [chose(`${WINCH}.tenth`, 'sundries')] }] },
      hao: { asks: [{ id: 'lens', ask: 'Hold your cutter’s lens before his eye', says: 'He is quite still for a while. “There are nine of us,” says Nearsighted Hao. “I had always counted ten. One of them is a post.” He looks at the stars for a very long time. Then he gives it back to you, with both hands. “If I had one I should see what is coming,” he says. “I think that I had better go on asking it to cough.”', when: [{ made: 'glass.lens' }] }], works: [{ is: 'gift', likes: ['furn_waxCandle', 'dew_lotus', 'boat_lantern'], says: 'He holds it right up to his nose, and then a little further off, and then right up again. “It is a present!” says Nearsighted Hao. “I thought that it was a bird.”' }] },
      fang: { lines: [{ says: 'I went down in the crate. By myself. With my eyes open, for a bit of it. There is a fish down there who looks just like my uncle. Now I push from the edge. Not with my toes over it. But from the edge.', when: [did(`${WINCH}.edge`)] }], offers: [`${WINCH}.edge`] },
    },
    changed: [{ id: 'tenthBowl', when: [did(`${WINCH}.tenth`)], model: 'teaTable', by: 'winch' }],
    rides: [{ id: `${WINCH}.crate`, place: WINCH, name: 'The night crate', by: 'lift', fare: 0, hours: [21, 4], says: '“Two nails out of four, or three?” asks Boss Nie. He asks everybody now. “With three it is safer. With two you get out more quickly.” Little Fang says the long prayer.', stops: [{ place: SEA, name: 'Seafoot, by the cold stream' }, { place: FALLS, name: 'Underfall, on the boat with the blankets' }, { place: BOOKS, name: 'In the “Candles”, which are not candles', when: [{ knows: 'willowmere:ninePaddleLanding.marks' }], shut: 'There is one more crate, and the paper on it says “Candles”. Nobody says anything about it. Little Fang looks at it, and then very hard at the sky.' }], talk: ['Somebody is fishing in the pitch dark. “Good evening,” he says. “Good evening,” says the crate.', 'Halfway down it stops, and turns a little. You hear nine people above you discussing whose turn it is. Then it goes on.', 'There is an apple under the straw. It has a note on it: “For the way.” It is Gou San’s writing, and there is some soup on it.'] }],
    tasks: [
      {
        id: `${WINCH}.shift`, title: 'A night at the crank', land: L, sub: 'Boss Nie', again: true, pay: { stones: 8 }, when: { realm: 2, hours: [21, 4], done: [`${WINCH}.edge`] },
        asks: ['“There are three loads tonight, and Old Meng’s place at the crank is, ah, it is free,” says Boss Nie. He turns his cap round in his hands. “It is paid. It is not paid well. Gou San puts the soup on at midnight. You need not say yes. I have already told them that you said yes.”'],
        parts: [{ is: 'marks', says: 'Three loads, and between them you hold the crank and do not let go.', inOrder: true, holding: 'crank', marks: [{ id: 'load1', says: 'Ore. It goes down as if it were glad to be rid of the mountain.' }, { id: 'hold1', after: 10, says: 'Two notes from Hao. That means stop. Everybody stops. It was an owl.' }, { id: 'load2', says: 'Blankets, coming up. They are wet from the stream, and weigh as much as a person who does not want to come.' }, { id: 'hold2', after: 10, says: 'Somebody puts a bowl on the beam beside you, where you can get at it with your mouth.' }, { id: 'load3', says: 'The last one is for the widow at the lower huts. Little Fang pushes that one by himself.' }], spoilt: { slipped: 'The crank has gone round by itself, and nine people have jumped on the rope. Nobody has been hurt. They are all very nice about it. Begin again with the first load.' } }],
        end: 'You are paid out of a tin, in very small coins, and Zhuo Xiaowu writes you down. “Name?” he says, and then he is ashamed, and writes it by himself.',
        later: { asks: ['“Three loads,” says Boss Nie. “If you are, ah. If you happened to be going to be here.” Your gloves are lying ready on the beam.'], ends: ['There was one bean in your soup with a face on it. Gou San is looking the other way.', 'Going home you notice that you are walking in step with eight other people.'] },
      },
      {
        id: `${WINCH}.tenth`, title: 'Nine men and ten wages', land: L, sub: 'Zhuo Xiaowu', when: { realm: 2, hours: [20, 4], done: [`${WINCH}.choose`] }, givesBy: { say: { karma: 1 }, sundries: { karma: 1 } },
        asks: ['“Would you go through it with me?” says Zhuo Xiaowu. “It comes out. That is just it. It comes out, and there is one wage too many in it, and I have only now seen it, because the sum was right.” There are nine at the winch. Ten wages have gone out, every month, for two years.'],
        parts: [
          { is: 'marks', says: 'Go through the book with him, page by page.', inOrder: true, marks: [at('names', 'Nine names that you know. The tenth is written like the others, neither larger nor smaller: Old Meng.'), at('mark', 'Eight have signed, and Hao has made a cross, roughly in the right place. After the name Old Meng there is a thumb. It is a very broad thumb.'), at('fang', 'You look at the thumbs that are holding bowls. Little Fang has put his behind his back.')] },
          { is: 'solve', says: 'So: where does it go, and why?', right: ['dead', 'widow', 'fang'], wrong: 'It would add up. But then he would not be looking at the floor like that.', turns: [{ id: 'fang', label: 'Fang signs for him, and carries it over' }, { id: 'drink', label: 'Fang drinks it' }, { id: 'widow', label: 'He has a wife at the lower huts' }, { id: 'dead', label: 'Old Meng is dead. The rope, two years ago' }] },
          { is: 'choose', says: '“I pushed,” says Little Fang. “It was the same push as always.” It is very quiet. “She thinks that he is on nights,” he says. What do you do?', options: [
            { id: 'say', label: 'Go with him, and tell her', says: 'She has the door open before you have knocked. “I know,” she says. “I have known since the first month. He never in his life brought home the whole of it.” She looks at Little Fang. “But you did not know where to go of an evening,” she says. There is a place laid for him.' },
            { id: 'sundries', label: 'Write “sundries”, and all ten pay', says: 'Zhuo Xiaowu crosses out the name, and writes the word. Nobody says anything. Each of them pushes a coin across the table, and Hao pushes a button, and it is explained to him. Boss Nie puts in two. “I did not check the rope,” he says. It is the first time.' },
            { id: 'leave', label: 'Shut the book', says: 'You shut it. “It comes out,” you say. Zhuo Xiaowu looks at you, and nods, slowly, and puts it under the others. Little Fang goes over the next evening with the whole of it, as ever. You have thought about it since, on some nights, and not always the same thing.' },
          ] },
        ],
      },
      {
        id: `${WINCH}.edge`, title: 'As far as the third plank', land: L, sub: 'Little Fang', when: { realm: 2, hours: [19, 4], done: [`${WINCH}.tenth`] },
        asks: ['Little Fang would like to push from where the others push. He has never told anybody, because they would have been nice about it. “It is not the falling,” he says. “It is that it is THERE.” There are five planks between the shed and the edge. He has got to know the first two quite well.'],
        parts: [{ is: 'marks', says: 'Go beside him, on the outside. Do not say anything about the edge.', inOrder: true, marks: [at('plank2', '“This is the second,” says Little Fang. “It has a knot in it. I call it Auntie.”'), at('plank3', 'He stands on the third. You talk about soup. He holds your sleeve, and you hear a seam go.', 10), at('plank4', '“What do you see?” he asks, with his eyes shut. You tell him: two boats, a light, somebody fishing. “Is he catching anything?” says Little Fang.', 10), at('edge', 'He has opened one of them. “It is just a lot of air,” he says after a while. “I had thought that it would be looking at me.”', 10)], spoilt: { hurried: 'You went ahead, and he is back at the shed, with both arms round it. “I am fine,” says Little Fang into the shed. Begin again with Auntie.' } }],
        end: 'Then the crate goes over, and it is he who has pushed it. The others have been behind the shed the whole time, holding their breath. “Was that Fang?” says Hao. “It SOUNDED like Fang.”',
      },
    ],
  },

  // ---- 305. The Bone Shelf: whose it was, and one who lies further down
  {
    id: SHELF,
    people: {
      leng: {
        offers: [`${SHELF}.ledge`], works: [{ is: 'judge', eye: `${SHELF}.whose`, label: 'Help him with the baskets', when: [did(`${SHELF}.carry`)] }],
        lines: [{ says: 'You have brought him up. He had been down there since before my father. The birds knew. They used to go down past that place more slowly, and I had thought that it was the air.', when: [did(`${SHELF}.ledge`)] }],
        asks: [{ id: 'sea', when: [did(`${WELLS}.under`)], ask: 'Tell him of the shells under the hill', says: '“Up here?” says Keeper Leng. He looks along the heap. He gets up, and takes out a thing that has lain at the very back, long, and flat, and grey. “I had always thought that this was a bird,” he says. “An enormous bird.” He turns it over. “Then it did fly, in a way,” he says.' }],
      },
    },
    topics: [{ id: `${SHELF}.bones`, place: SHELF, name: 'Whose bone it was', says: 'Old marrow, old teeth, and which beasts leave neither. A bone that has carried somebody is thicker on the side where they sat.' }],
    changed: [{ id: 'oneMoreRow', when: [did(`${SHELF}.ledge`)], model: 'handBoulder', by: 'heap' }],
    eyes: [{
      id: `${SHELF}.whose`, place: SHELF, name: 'Whose it was', says: 'He washes his hands before he takes them out of the basket, and you do the same. “I do not need to know,” says Keeper Leng. “It is only so that one can say good day to them properly. Go by the weight. Then go by where it is worn. Everybody gets worn where they were useful.”',
      answers: [{ id: 'person', label: 'A person' }, { id: 'ram', label: 'A ram, or something like it' }, { id: 'bird', label: 'A bird' }, { id: 'old', label: 'Something that is no longer about' }],
      lots: [
        { id: 'light', says: 'It is as long as your arm, and you nearly throw it over your shoulder, since you had expected it to weigh something.', right: 'bird', why: 'Hollow. That was the Magistrate’s father. He was very dignified as well.' }, { id: 'knee', says: 'A knee. The front of it has been rubbed quite flat, and shines.', right: 'person', why: 'Nobody else kneels. She scrubbed floors, or she prayed. It wears the same.' },
        { id: 'neck', says: 'A neck bone, thick as a fist, and cracked straight across and grown together again. And across. And across.', right: 'ram', why: 'He had opinions. Ten years of them.' }, { id: 'tooth', says: 'A tooth with a saw along both sides of it. It is black and heavy, and cold, although it has been lying in the sun.', right: 'old', why: 'There is no marrow in that. It is stone. It only remembers that it was a tooth.' },
        { id: 'finger', says: 'A finger bone. On the one side there is a groove, thin and very even, as from a thread.', right: 'person', why: 'She span. It is Hornfold wool, by the width of it.' }, { id: 'hip', says: 'A hip, broad and low. The left socket is deeper. It always went across the slope, and always the same way round.', right: 'ram', why: 'Round the hill, sunwise, for twelve years. One could draw you his path.' },
        { id: 'wish', says: 'A forked thing, like a twig. It springs a little when you press it together.', right: 'bird', why: 'That is what they have instead of a breastplate. Put it down. No, do not wish for anything.' }, { id: 'rib', says: 'A rib that would go round a table. The birds have not left a mark on it. They have only ever sat on it.', right: 'old', why: 'It was here before the shelf. I dust it.' },
        { id: 'shoulder', says: 'Two shoulder blades. The right one is thick, and the left one is thicker, with a dent in it as wide as a strap.', right: 'person', why: 'A porter. He changed sides when he got older. They all do.' }, { id: 'horn', says: 'It is curled, but it is not horn. It is all bone, and it has little rooms inside it, one after another, each larger than the last.', right: 'old', why: 'He moved house every year, and took the old one with him. I have never been able to say good day to him properly.' },
      ],
      ranks: ['Has clean hands', 'May open the baskets', 'Says good day to all of them'], gives: [{ topic: `${SHELF}.bones` }, undefined, { insight: 'life' }],
    }],
    tasks: [{
      id: `${SHELF}.ledge`, title: 'The one further down', land: L, sub: 'Keeper Leng', when: { realm: 2, hours: [6, 18], done: [`${SHELF}.first`, `${SHELF}.whistle`] },
      asks: ['On a ledge below the shelf something pale is lying, where no bier ever went. Leng has known of it for twenty-six years. “My knees,” he says, and then, since he is honest: “It was never my knees. I did not want to go down there by myself, and find out who it was.”'],
      parts: [
        { is: 'marks', says: 'Go along the rock, with your face to it. Late is flying beside you, to see where you are going.', inOrder: true, marks: [at('step', 'There are holds. They have been cut, and it was done by somebody who knew how, a long time ago.'), at('chimney', 'It goes down between two walls. You brace your back, and think of ledges. You do not look down, and not up either.'), at('ledge', 'He sits with his back to the wall, and a staff over his knees. He did not fall. He came here to look at the view.', 10)], spoilt: { slipped: 'That one was not a hold. You are hanging by your sleeve, and Late has turned round in the air to stare. You go back up to the first step, and wait until your heart has caught up.' } },
        { is: 'choose', says: 'Round his neck is a wooden tag. It was a name, but one cannot make out which. Leng is leaning over the edge, a long way up, and does not dare to call.', options: [
          { id: 'up', label: 'Carry him up to the others', says: 'He weighs no more than a coat. Leng has spread a cloth. He looks at the tag for a long while, and then he says good day to him, and tells him his own name, first, so that the other need not be embarrassed at having none.' },
          { id: 'stay', label: 'Leave him his view', says: 'You wipe the staff, and put it straight. Before you go you sit there beside him for a bit, because it is what the place is for. It is a very good view. Leng nods when you tell him. “Then I shall wave,” he says. He does it every morning, at about that spot.' },
        ] },
      ],
      end: 'That evening six of them go round over the ram ground, and a seventh, who is late. They go down past the ledge as they always have. It is not the air, then.',
    }],
  },

  // ---- 306. The Ram With the Medicine Bag: where he is just now, and those who wait for him
  {
    id: RAM,
    things: {
      ram: { works: [{ is: 'supply', house: `${RAM}.pouch`, label: 'Look what is wanting in the bag', when: [did(`${RAM}.bag`)] }], text: [
        { says: ['He is standing beside a rock that has a door in it. He has his good side to the door. Inside somebody is coughing, and telling him about it.'], when: [stop('hut'), did(`${RAM}.round`)] },
        { says: ['He is at the mound today. He has been here for some time, and does not look round. The bag hangs quite still. You take your hat off, and stay on the other side of it.'], when: [stop('mound'), did(`${RAM}.round`)] },
      ] },
    },
    roams: [{ id: `${RAM}.rounds`, place: RAM, name: 'The Ram With the Medicine Bag', days: 1, stops: [
      { id: 'hut', near: 'by the hut that looks like a rock, up on the tableland', says: 'He was seen going up in the morning, at the pace of somebody who is expected.' }, { id: 'halt', near: 'at the carters’ halt above Seafoot', says: 'There is always somebody there with a foot.' }, { id: 'pit', near: 'on the wide grass, near the old shaft', says: 'He makes a bend there that is not in the path. One should make it too.' }, { id: 'mound', near: 'by the long mound with a stone at its head', says: 'He takes the most time there. It is better not to ask him to hurry.' },
    ] }],
    newPeople: [
      { id: 'hand', by: 'ram', name: 'Somebody in a hut like a rock', who: 'One sees a hand, and sometimes a nose.', look: 'oldMan', hours: [7, 18], seen: [did(`${RAM}.round`), stop('hut')], lines: [
        { says: 'Is he alone? Who is that? I do not see people. I see him. Put it on the sill, and stand where I can say that I did not notice you.' },
        { says: 'It was better this time, what was in the bag. It did not taste of hoof. If you should happen to meet whoever it is, you may say that I said so.', when: [{ supplied: `${RAM}.pouch`, of: 1 }] },
        { says: 'I have opened the door. You see that? The whole of it. I thought that he might like to come in for once. He has looked at the carpet. He says that he has other people to see.', when: [{ supplied: `${RAM}.pouch`, of: 2 }] },
      ], asks: [{ id: 'long', ask: 'Ask how long he has lived here', says: '“Since I had enough of them,” says the hand. It is quiet for a time. “They were quite nice, some of them,” it says then. “I have been thinking about that lately. There is a well behind the house. If anybody should be thirsty.”' }] },
      { id: 'foot', by: 'ram', name: 'Carter Duan Si', who: 'He has a foot. He has had it for eleven years.', look: 'porter', hours: [7, 18], seen: [did(`${RAM}.round`), stop('halt')], lines: [
        { says: 'It is the left. It is always the left. The doctor taught him to stand on the windy side of you, and he still does it, and she has been dead for six years.' },
        { says: 'You do the bag, do you not? I saw how the strap was sewn. We put in what we have, a little each, and nobody ever said that it was enough. It was not. Thank you.', when: [{ supplied: `${RAM}.pouch`, of: 1 }] },
      ], asks: [{ id: 'doctor', ask: 'Ask him about the doctor', says: '“Doctor Shu,” says Carter Duan Si. “She was as small as that. She held on to his horn when she went uphill. In the last winter he went ahead, and she sat down for a moment.” He pulls his boot on again. “He did the whole round, that day,” he says, “by himself. And then he went back to her. That is why it ends where it does.”' }] },
    ],
    supplies: [{
      id: `${RAM}.pouch`, place: RAM, name: 'The medicine bag', says: 'You hold the bag open, and he holds still. One can tell what has been used from the shape that it has left. He looks past you, in the direction of the next one.',
      wants: [{ goods: [['minor_healing_pill', 3]], says: 'The front pocket is empty. That is for people who say that it is nothing.' }, { goods: [['spirit_grass', 12]], says: 'There is only dust in the big one. It was grass, for tea, for the cough up in the hut.' }, { goods: [['bloodvine', 4]], says: 'A strip of something red is left, as long as a finger. That goes on the foot.' }, { goods: [['honey_salve', 3]], says: 'The jar has been licked out. It was not him. He looks away.' }, { goods: [['rabbit_fur', 6], ['spirit_thread', 1]], says: 'There are no more bandages. In their place lies somebody’s good handkerchief, washed.' }],
      ranks: ['May touch the strap', 'Is waited for', 'Goes on the inside'], thanks: ['He moves the bag round to his other side himself, and breathes out. It is warm, and smells of peppermint.', 'At the next bend he stops, until you have caught up. He does not do that for anybody. They all say so.', 'At the place where the shaft is he goes round it as he always does, and puts himself between you and it. Then he waits, and lets you go round on the outside. You are one of the people who do the round now. There were two before you.'],
    }],
  },

  // ---- 307. The Brine Spring: two waters to sit in, and what is left in the pan
  {
    id: BRINE,
    people: {
      xin: { works: [{ is: 'order', maker: `${BRINE}.knives`, label: 'Bring her something to make up' }], asks: [{ id: 'wells', when: [knows(`${WELLS}.wells`)], ask: 'Tell her how one finds where it will be', says: '“Where the frost goes first,” says Herbalist Xin. She looks across the red meadow. “And the goats lie down last. We have no goats.” She thinks. “The heron,” she says slowly. “He always stands where it is going to be tomorrow. I had thought that he was sulking.”' }] },
    },
    things: { spring: { offers: [`${BRINE}.pan`], works: [{ is: 'pool', pool: `${BRINE}.two`, label: 'Get in', when: [did(`${BRINE}.hands`)] }], text: [
      { says: ['The fresh one has a skin of ice on it, thin as a watch glass, with a leaf in it. The salt one is steaming. It is no warmer than before. It is only that everything else has got so much colder.', 'Right in the middle, where they mix, stands the heron. He has found out something about his feet.'], when: [{ season: 'winter' }] },
    ] } },
    changed: [{ id: 'saltPan', when: [did(`${BRINE}.pan`)], model: 'waxPan', by: 'spring' }],
    pools: [{ id: `${BRINE}.two`, place: BRINE, name: 'The two waters', says: 'There is a plank to undress on. The boots of the cutter from Stoneshelf are standing on it. He is not in them. He is in the salt one, up to his chin, with his eyes shut, and says good day without opening them.', pools: [
      { id: 'fresh', name: 'The fresh one', heat: 1, says: 'You go straight to the bottom, and are awake. The frog moves up.' }, { id: 'salt', name: 'The salt one', heat: 2, says: 'You cannot sink. You try. It holds you up under the arms, like an aunt. Every scratch that you have announces itself, and then they are all quiet.' },
      { id: 'between', name: 'Where they cannot decide', heat: 3, herbs: [['bloodvine', 2], ['dew_lotus', 1]], when: [did(`${BRINE}.pan`)], shut: 'You do not find it. You are sitting in the one, and then you are sitting in the other. One would first have to know what is in them.', says: 'Your left side is cold and your right side is warm, and the line goes exactly down your nose. It moves. Now and then, for the length of a breath, it is nowhere, and you are the same all through.' },
    ] }],
    makers: [{ id: `${BRINE}.knives`, place: BRINE, who: 'xin', name: 'The bench that wanders', says: '“You bring it, and I make it up,” says Herbalist Xin, “and when it is ready I shall leave it on the bench. Where the bench is by then I cannot say. It will be wet on one side. I always wrap it for that.”', makes: [{ what: 'minor_healing_pill', n: 2, uses: [['bloodvine', 1], ['dew_lotus', 1]], hours: 10 }, { what: 'honey_salve', n: 2, uses: [['pale_honey', 2], ['spirit_grass', 2]], hours: 8 }, { what: 'plain_antidote', n: 2, uses: [['spirit_grass', 5], ['rice_vinegar', 1]], hours: 8 }, { what: 'calm_qi_pill', n: 1, uses: [['dew_lotus', 3]], hours: 12, bond: 1 }], done: 'It lies there wrapped in a red leaf. On the leaf there is one grey feather, laid crosswise. She says that she did not put it there.' }],
    tasks: [{
      id: `${BRINE}.pan`, title: 'What is left in the pan', land: L, sub: 'The two waters', again: true, pay: { itemId: 'spirit_stone_shard' }, when: { realm: 1, hours: [5, 19], done: [`${BRINE}.hands`] },
      asks: ['The cutter has left a flat pan on the plank. If you let the salt water stand in it, it goes, and what stays behind is not all salt. There are three things in there, and they leave the water one after another, like guests. You have to take each one off as it comes.'],
      parts: [{ is: 'solve', says: 'First comes what is heavy, as red sand. Then the salt, in small squares. Then you must wait, although it looks as if it were over. What comes last is blue, and there is very little of it.', right: ['sand', 'salt', 'wait', 'blue'], wrong: 'Now it is all one crust, and tastes of pan. The heron has seen everything. You rinse it out, and fill it again.', turns: [{ id: 'wait', label: 'Leave it alone' }, { id: 'blue', label: 'Take off the blue' }, { id: 'salt', label: 'Take off the white squares' }, { id: 'sand', label: 'Take off the red sand' }] }],
      end: 'It is as much as goes on a fingernail. In it is all the mountain that the water has come through. You give the salt to the cutter, for his egg.',
      later: { asks: ['The pan is standing ready, and the water has moved a little further on. The cutter has moved his boots.'], ends: ['Today the blue one came before the salt. You tell Herbalist Xin. She writes it down, and does not know under what.', 'The heron has walked through the pan. There are three toes in the salt, quite perfect. You leave that piece.', '“It was yellow once,” says the cutter, with his eyes shut. “In my father’s time. For one day. Nobody has ever got over it.”'] },
    }],
  },

  // ---- 308 and 314. Ramstone Camp: a bench for stone, a ledger that comes out, and paper on the great block
  {
    id: STONE,
    people: {
      mo: {
        offers: [`${STONE}.split`, `${STONE}.sledge`], works: [{ is: 'ride', line: `${STONE}.wagon`, label: 'Ask for a place on the stone cart' }, { is: 'order', maker: `${STONE}.yard`, label: 'Have something cut' }],
        lines: [{ says: 'We all hit it together, you with us, and there was one sound. One! I have heard that three times in my life. Nobody dropped anything. I am knocking on wood while I say so.', when: [PAPER, did(`${STONE}.together`)] }],
        asks: [{ id: 'jade', when: [knows('azureFoothills:coldPineHollow.jade')], ask: 'Tell him how one hears a cracked jade', says: '“So they do it as well,” says Foreman Mo. “With us it is the whole cliff. In the morning I knock on it, and it says how it has slept.” He knocks. You both listen. “Badly,” says Foreman Mo. “We shall do the other side today.”' }],
      },
      chun: { works: [{ is: 'gift', likes: ['furn_caneMat', 'honey_cake', 'dew_lotus'], says: 'She blows the dust off it, although there is none on it yet. It is habit. “You will spoil me,” says Tea Wife Ge, and puts it up on the high shelf, where it will have dust on it by the evening.' }] },
    },
    newPeople: [
      { id: 'tally', by: 'block', name: 'Zhuo Dayou, tallyman', who: 'He keeps the town’s book. He has a brother who works nights.', look: 'scholar', hours: [6, 20], lines: [
        { says: 'Four hundred and eleven. No. Four hundred and twelve. Please do not speak to me until I have written that down. It is short again. It is always short, and it is always me.' },
        { says: 'It COMES OUT. Look at it! I have hung it up, over the bed. My brother asked me what it was, and I said, that is a sum. He said that it was beautiful. He is not a man for figures.', when: [did(`${WINCH}.choose`)] },
        { says: 'You were at the winch, I hear. I know a good deal more than he thinks. I have known since I saw the blankets. I am a tallyman. But he looks so happy when he is keeping something from me.', when: [did(`${WINCH}.tenth`)] },
      ] },
      { id: 'lad', by: 'block', name: 'Mo Shitou', who: 'He is the lad. It was his dinner.', look: 'youthMale', hours: [6, 19], offers: [`${STONE}.tools`], lines: [{ says: 'That is a wedge, and that is a wedge, and that is my dinner. He tells everybody. I have been here for four years. I can cut a rose.' }, { says: 'You have a proper hammer hand now. Mine looks like that as well. The other one is my mother’s.', when: [did(`${STONE}.tools`)] }] },
    ],
    newThings: [
      { id: 'banker', by: 'block', name: 'A mason’s bench', use: 'Blow the dust off', works: [{ is: 'craft', craft: 'stone', label: 'Cut something small' }], text: [{ says: ['It is a stone bench for cutting stone on, and it has been hit by accident for sixty years, and by now it is a very fine piece of work. The tools hang over it, in order of how much one has to be trusted with them.'] }] },
      { id: 'paper', by: 'block', name: 'Red paper, paste and forty hammers', use: 'Take a brush', hidden: { until: [PAPER] }, offers: [`${STONE}.together`, `${STONE}.rubbing`], text: [{ says: ['They have pasted red paper over the whole of the great block, so that it looks like a present for somebody very large. Before it lies a loaf, a cup, and a pair of gloves: for the one who ordered it, in case he should come today. It is always today that they think he will.'] }] },
    ],
    changed: [{ id: 'redBlock', when: [PAPER], model: 'bannerRed', by: 'block' }, { id: 'evenDressedStones', when: [did(`${STONE}.split`)], model: 'cutBlocks', by: 'banker' }],
    rides: [{ id: `${STONE}.wagon`, place: STONE, name: 'The stone cart, going down', by: 'cart', fare: 1, hours: [6, 18], says: '“You may sit on the stone,” says Foreman Mo. “It is the safest seat on Kunlun. If anything happens, you will be underneath before you know about it.” He knocks on the shaft.', stops: [{ place: SEA, name: 'Seafoot' }, { place: HORN, name: 'Hornfold, by the upper road' }, { place: TABLE, name: 'The foot of the Struck Table' }], talk: ['The brake log smokes behind you. At every bend the carter says a word to it. It is the same word each time, and you begin to understand it.', 'You sit on a stone that will be a doorstep in some town. You think of all the people who are going to stand on it with bad news and good news. You wipe your place with your sleeve.', 'At the steep bit everybody gets off and walks. The mule looks round to see whether the stone is getting off too.'] }],
    makers: [{ id: `${STONE}.yard`, place: STONE, who: 'mo', name: 'The cutting yard', says: '“We do doorsteps, and troughs, and gods,” says Foreman Mo. “It is the same work, only that with gods one has to stop sooner. Small things as well. The lad does those. He has the eyes.”', makes: [{ what: 'stone_cup', n: 2, uses: [['spirit_stone_shard', 1]], hours: 6 }, { what: 'refining_stone', n: 1, uses: [['iron_ore', 2], ['spirit_stone_shard', 1]], hours: 12 }, { what: 'jade_parts', n: 2, uses: [['spirit_jade', 1], ['spirit_stone_shard', 1]], hours: 20 }, { what: 'furn_lantern', n: 1, uses: [['spirit_jade', 1], ['copper_ore', 3]], hours: 30, bond: 0 }], done: 'It stands on the bench under a wet cloth. The lad takes the cloth off, and looks at your face, and not at the stone. He knows what the stone looks like.' }],
    tasks: [
      {
        id: `${STONE}.split`, title: 'Where it wants to', land: L, sub: 'Foreman Mo of the quarry', again: true, gives: { skill: 'mining' }, when: { hours: [6, 18], done: [`${STONE}.wedges`] },
        asks: ['“Any stone will come apart,” says Foreman Mo. “The question is whether it does it for you or in spite of you.” He gives you the small hammer. You go along it from one end to the other, tapping, and you listen for where it would like to.'],
        parts: [{ is: 'guess', says: 'Where do the wedges go?', tries: 2, wrong: 'It would have gone, he says. It would have gone through the lad’s dinner, and the shed. Listen again.', among: [{ id: 'vein', label: 'Along the grey vein', tell: 'It rings, and rings, and at the grey line it stops as if somebody had put a hand on it.' }, { id: 'bed', label: 'Flat, along its bed', tell: 'You pour water over it. It runs in, all along one side, in a line as thin as a hair, and is drunk up.' }, { id: 'across', label: 'Straight across. It has no grain', tell: 'It has the same note from one end to the other. It has no wishes of its own. It will do whatever it is told.' }, { id: 'shell', label: 'Round the shell in the middle', tell: 'In the middle it sounds full, as if there were somebody in there with his mouth shut. There is a ridge that goes in a spiral.' }, { id: 'not', label: 'Nowhere. Leave this one alone', tell: 'It says “tock”. The one behind it says “tock” as well, and so does the cliff. You take your ear away from it very slowly.' }] }],
        end: 'By evening it is where it wanted to be, and so are you: sitting on it, with a cup, beside forty men who are chewing.',
        later: { asks: ['“That one,” says Foreman Mo. “I have been looking at it for a week. I say nothing. You tell me.”'], ends: ['It opened like a book. There was a fern in it. The whole camp has been to look.', 'The two halves lean on each other for a moment longer. They have known each other for some time.', '“Hm,” says Foreman Mo, and knocks on wood. That was a compliment.'] },
      },
      {
        id: `${STONE}.sledge`, title: 'A doorstep for Seafoot', land: L, sub: 'Foreman Mo of the quarry', again: true, order: {}, when: { hours: [6, 16], done: [`${STONE}.wedges`] },
        asks: ['A doorstep has been ordered for Seafoot. It is too small for the cart, and too heavy to carry. “So it goes on the sledge,” says Foreman Mo, “and you go in front, so that it does not get there without you.” He considers this. “Or behind,” he says. “There are two schools.”'],
        parts: [{ is: 'marks', says: 'Down the stone road with it, and slowly at the bends.', inOrder: true, holding: 'rope', marks: [{ id: 'loading' }, { id: 'secondBend', says: 'It would like to overtake you. You have a word with it. It is the same word that the carters use.' }, { id: 'chapelBend' }, { id: 'newDoor', says: 'A woman is standing in a door that has no step. She has been getting down backwards for a month. She puts one foot on it, and then the other, and stands there.' }], spoilt: { away: 'It has gone on ahead. It is lying in somebody’s cabbages, quite unharmed. You are to begin again at the top, says the somebody, and then come and do the cabbages.' } }],
        end: 'She asks you in. It would be the first time that anybody has come in over it. You wipe your feet for rather longer than you need to.',
        later: { asks: ['There is another step on the sledge. “They have all seen hers,” says Foreman Mo. “Now they have all noticed that they climb.”'], ends: ['The first one has been scrubbed so white that you walk round it.', 'A child sits on the new one, and does not let you put it down properly until you have pushed him along on it.', 'The road has got a groove from the sledge, just wide enough. It goes nearly by itself. You do not let it notice that you know.'] },
      },
      {
        id: `${STONE}.tools`, title: 'Six hammers, and what for', land: L, sub: 'Mo Shitou', when: { hours: [6, 19] }, gives: { skill: 'forging' },
        asks: ['“Everybody takes the big one first,” says Mo Shitou. “I took the big one first as well. Look.” He shows you a thumb. There are six of them on the wall, and each does only one thing, and if you do them out of their order the stone never forgives it.'],
        parts: [{ is: 'solve', says: '“First you take off what is certainly not it. Then you find the flat. Then you find the edge. Then come the small teeth, all over, that is what makes it look as if it had not been any trouble. And then sand, and water, and your mother’s birthday, because it takes that long.”', right: ['pitcher', 'point', 'edge', 'claw', 'sand'], wrong: '“Now it is a smaller doorstep,” says Mo Shitou. He is not laughing. He has said it to himself often enough.', turns: [{ id: 'sand', label: 'Sand and water' }, { id: 'edge', label: 'The straight chisel' }, { id: 'pitcher', label: 'The big one' }, { id: 'claw', label: 'The one with the teeth' }, { id: 'point', label: 'The pointed one' }] }],
        end: 'It is a small stone, and one side of it is flat, and square to the next. You run your hand over it. “You are doing that because it is nice,” says Mo Shitou. “They all do. Then they are masons.”',
      },
      {
        id: `${STONE}.together`, title: 'One sound', land: L, sub: 'Red paper, paste and forty hammers', again: true, when: { hours: [7, 15] },
        asks: ['No fireworks under the cliff. They hit the block, all at once, forty people round it with forty hammers. It has to be one sound. If it is a rattle, it will be a year of small annoyances. “Do not look at your hammer,” says Foreman Mo. “Look across at whoever is opposite you.”'],
        parts: [{ is: 'marks', says: 'Paste, then the hammer, then the breath.', inOrder: true, marks: [{ id: 'paste', says: 'Your sheet goes on a little crooked. You are told that somebody’s always does, and that this is where the luck gets in.' }, { id: 'hammer' }, { id: 'breath', after: 6, says: 'Opposite you stands a very old woman with a sugar hammer. She winks. All forty breathe in.' }, { id: 'strike', after: 3 }], spoilt: { early: 'You were early. It is not a tragedy. It is just very quiet afterwards. Everybody lifts their hammer again and looks across.' } }],
        end: '“DONG,” says the block. It goes out over Kunlun, and comes back, and goes out again. For a moment every one of them looks as if someone had called them by their name. Then they are all talking, and there is soup.',
        later: { asks: ['Forty hammers, and one of them has your name on the handle, in pencil. The old woman with the sugar hammer has kept the place opposite her.'], ends: ['“DONG.” Foreman Mo has his hand on the wood of the cart, and his eyes shut.', 'It was very nearly one. It was one and a bit. “A year with a bit in it,” says Tea Wife Ge. “Well, why not.”'] },
      },
      {
        id: `${STONE}.rubbing`, title: 'What the block says', land: L, sub: 'Red paper, paste and forty hammers', keep: 'a red rubbing of the great block', use: { is: 'shelf', line: 'Red paper, rubbed with soot. One can make out chisel marks, forty backs of forty chairs, and a very faint measurement with a name after it.' }, when: { hours: [7, 20] },
        asks: ['Where the paper has been pasted on, it takes up what is beneath it. If one rubs it with a little soot, one sees every mark that has ever been made on the block: who hit it, and who has sat there. It is done only on this day, since on the others there is no paper.'],
        parts: [{ is: 'marks', says: 'Go round it once with the soot.', marks: [at('east', 'Forty small hollows, side by side, at the height of a bench. That is where they sit. One of them is quite new. It is rather like you.'), at('north', 'A child’s hand, scratched round with a nail. Beneath it: “MO, 6 YEARS.” It is not the lad’s. Foreman Mo is suddenly very busy with the soup.'), at('top', 'High up there comes a line, and a number, and a line. Somebody once measured something here. Then, small: “Will send for it in the spring.”')] }],
        end: 'You read it out. Nobody speaks. Then somebody moves the loaf a little, so that it can be seen better from the road.',
      },
    ],
  },

  // ---- 309. Hornfold: rams that come home, terraces, and wool that would not stop an egg
  {
    id: HORN,
    people: {
      she: {
        offers: [`${HORN}.home`], works: [{ is: 'gift', likes: ['spirit_grass', 'honeyed_rice', 'wine_honey_season'], says: '“That is for the ram,” says Ram Aunt She at once. It is not. She looks at it more closely. “Then he need not know about it,” she says, and eats it behind the gatepost.' }],
        lines: [{ says: 'He walks beside you now. Thunder the Ninth! He does not take toll from you any more, he collects it from the others and looks round to see whether you saw.', when: [did(`${HORN}.home`), bond('she', 2)] }],
      },
    },
    newPeople: [{ id: 'weaver', by: 'horns', name: 'Suo Yue', who: 'She spins and knits, and keeps her door on the latch.', look: 'townswoman', hours: [6, 21], lines: [{ says: 'Feel that. No, you will not feel it, that is what is so good about it. It is on your hand already.' }, { says: 'He blows it every evening, for the dog. It is one note and a half. The neighbours have been very kind about it.', when: [chose(`${SHELF}.whistle`, 'boy')] }, { says: 'I had it here, against my front, the whole of the first night. Then I gave it to the boy. It was always meant to be bitten.', when: [chose(`${SHELF}.whistle`, 'mother')] }], works: [{ is: 'order', maker: `${HORN}.basket`, label: 'Have something made of soft wool' }] }],
    newThings: [{ id: 'terrace', by: 'horns', name: 'A step of the hill', use: 'Look at the wall', offers: [`${HORN}.wall`], works: [{ is: 'grow', as: 'terrace', crops: ['spiritGrass', 'frostOrchid', 'jadeGinseng'], label: 'See to your own step', when: [did(`${HORN}.wall`)] }], text: [{ says: ['The hill has been made into stairs, and every stair is a field, as wide as a bed. On the fourth the wall has bulged, and the earth is looking out. Nobody has got round to it. It was Old Suo’s.'] }, { says: ['The wall on the fourth step stands straight. Between two stones somebody has left a gap, just as wide as a ram’s nose. They only want to look.'], when: [did(`${HORN}.wall`)] }] }],
    changed: [{ id: 'fourthWall', when: [did(`${HORN}.wall`)], model: 'cutStoneShelf', by: 'terrace' }],
    makers: [{ id: `${HORN}.basket`, place: HORN, who: 'weaver', name: 'Suo Yue’s basket', says: '“From their undersides, in the spring, by hand,” says Suo Yue. “They like it. They lean on you. The Dou shear with helmets on. I do not say anything against it.” She holds something up against you, and it is exactly your size.', makes: [{ what: 'furn_cushion', n: 1, uses: [['rabbit_fur', 6], ['spirit_grass', 4]], hours: 16 }, { what: 'furn_caneMat', n: 2, uses: [['thin_cane', 4], ['rabbit_fur', 1]], hours: 10 }, { what: 'cloud_silk_sheet', n: 2, uses: [['rabbit_fur', 2], ['spirit_thread', 1]], hours: 12 }], done: 'It is so soft that you do not notice when she puts it in your arms. You go on holding them out. “You have got it,” says Suo Yue.' }],
    tasks: [
      {
        id: `${HORN}.home`, title: 'Home before the mist', land: L, sub: 'Ram Aunt She', again: true, pay: { itemId: 'rabbit_fur' }, when: { hours: [15, 20], done: [`${HORN}.ram`] },
        asks: ['In the evening they have to come down, all forty. “You cannot drive a ram,” says Ram Aunt She. “You can only be somewhere so that he would rather be somewhere else. Go behind the last one, on the lower side. And if Thunder stops, you stop too, and look at the view. He will want to see what you see in it.”'],
        parts: [{ is: 'marks', says: 'Up to the top, round behind them, and down again at a walk.', inOrder: true, marks: [{ id: 'topField' }, { id: 'behindLast', says: 'The last one is chewing. He has heard you. He gives you a look, and goes on, as if it had just occurred to him.' }, { id: 'narrow', says: 'Thunder the Ninth has stopped. So do you. There is a cloud. It really is quite a good cloud.' }, { id: 'gate' }], spoilt: { ran: 'You ran. Now there are forty rams on forty different rocks, all interested. Go up again, and round behind them, and take your time.' } }],
        end: 'She counts them in at the gate, by touching each of them on the back. “Thirty-nine,” says Ram Aunt She, “forty.” Then, since you are standing there, she touches you as well.',
        later: { asks: ['The mist is on the upper field. “They have been looking down here for an hour,” says Ram Aunt She. “They want to be fetched. It is a matter of form.”'], ends: ['Forty. One of them has somebody’s washing on his horns, and wears it well.', 'Somewhere behind the houses a whistle blows a note and a half. All forty of them start to walk faster.', 'Forty-one. “That one is a Dou,” says Ram Aunt She. He sticks to the hinge of the gate.'] },
      },
      {
        id: `${HORN}.wall`, title: 'The fourth step', land: L, sub: 'A step of the hill', when: { hours: [6, 18] },
        asks: ['A dry wall has no mortar. It stands because every stone is a little in the way of two others. If you leave one out, then that is where it bulges, twenty years later. Somebody has laid a hammer and a line ready, and gone away, so as not to seem to be asking.'],
        parts: [
          { is: 'marks', says: 'Take it down as far as the bulge, and lay the stones out in the grass.', marks: [{ id: 'cope' }, { id: 'bulge', says: 'Behind the bulge is a boot. It is a child’s. It must have been put in there to fill a hole, and has done quite well.' }, { id: 'foot' }] },
          { is: 'solve', nextDay: true, says: 'Now up again. The large ones below. Then one that goes right through, to hold the two sides together. Then the small ones in the middle, where nobody sees them, that is the part that matters. And the flat ones on top.', right: ['large', 'through', 'small', 'flat'], wrong: 'It stands. A sparrow sits down on it. It no longer stands.', turns: [{ id: 'flat', label: 'The flat ones on top' }, { id: 'small', label: 'The small ones, inside' }, { id: 'large', label: 'The large ones' }, { id: 'through', label: 'The one that goes right through' }] },
        ],
        end: 'In the evening Suo Yue is standing below the wall with a lamp. “He always meant to,” she says. She puts her hand flat on it. “Then have the step,” she says. “It is no good if a thing like that has nobody. I shall show you where the sun is.”',
      },
    ],
  },

  // ---- 310. Underfall: a kitchen where nobody shouts, and a room that is dry
  {
    id: FALLS,
    people: { ling: { offers: [`${FALLS}.across`], works: [{ is: 'rooms', inn: `${FALLS}.dry`, label: 'Ask with your hands for a bed' }], lines: [{ says: 'She does not shout. She stands there with the open book and reads, with her lips moving. When she sees you she shuts it on her finger, and signs, very small: he is sure, she is polite, who is the THIRD?', when: [did(`${BOOKS}.basket`)] }] } },
    newPeople: [{ id: 'cook', by: 'spray', name: 'The cook at the falls', who: 'His name is a sign: a ladle, and a bow.', look: 'host', hours: [6, 21], lines: [{ says: 'He looks at you, and then he draws a bowl in the air, and raises his eyebrows. Then a larger bowl.' }, { says: 'He has seen you, from behind, by the way the steam moved. He holds up the ladle, and bows. That is his name, and it is also “good morning”, and also “sit down”.', when: [did(`${FALLS}.signs`)] }], works: [{ is: 'bench', craft: 'cuisine', label: 'Use the second stove', when: [did(`${FALLS}.signs`)] }, { is: 'order', maker: `${FALLS}.ladle`, label: 'Point at what you would like' }] }],
    newThings: [{ id: 'spout', by: 'spray', name: 'A wooden spout in the falls', use: 'Hold something under it', works: [{ is: 'water', label: 'Fill a stone cup' }], text: [{ says: ['The water would take the cup out of your hand, and the hand with it. So somebody has cut a spout, as long as a street, that begins in the falls and ends as a trickle over a flat stone. One can hear the trickle. It is the only thing here that one can.'] }] }],
    makers: [{ id: `${FALLS}.ladle`, place: FALLS, who: 'cook', name: 'The kitchen by the falls', says: 'The bill of fare is painted on the wall, in hands. One hand holds a bone, one a lotus root. One hand is held under a chin, with the eyes shut, and nobody has ever been sorry who pointed to that.', makes: [{ what: 'bone_broth', n: 1, uses: [['beast_meat', 5], ['spirit_grass', 3]], hours: 12 }, { what: 'lotus_root_congee', n: 1, uses: [['dew_lotus', 2], ['spirit_rice', 2]], hours: 6 }, { what: 'herb_braised_meat', n: 1, uses: [['beast_meat', 3], ['bloodvine', 1]], hours: 8 }, { what: 'honeyed_rice', n: 2, uses: [['spirit_rice', 3], ['pale_honey', 1]], hours: 4 }], done: 'He sets it down, and does not go away. He watches your face. Here one says “good” with the whole face, and he waits until he has had all of it.' }],
    inns: [{ id: `${FALLS}.dry`, place: FALLS, name: 'The house behind the falls', rooms: [{ id: 'front', name: 'The front room', price: 1, says: 'The wall trembles, and the bed with it, all night long, like a very large cat. In the morning everything that you own is damp, and you have slept like a stone.' }, { id: 'back', name: 'The back room. It is dry', price: 3, when: [did(`${FALLS}.signs`)], says: 'It is cut into the rock, and one shuts a door as thick as a mattress. Then one hears it for the first time: nothing. People have been known to come out again and ask for some of the noise.' }], book: ['“I snore. Here nobody has ever mentioned it. We are staying for another week.”', '“My wife and I had not talked for a year. We learned eleven signs, and nine of them are friendly.”', '“SLEPT VERY WELL.” It is written in capitals. Beneath: “So did I. Why are we writing so loudly?”', '“The back room is dry. I read about it in a book and did not believe the book. I apologise to the book.”', '“To whoever has the back room next: the third hook squeaks. After a whole day out there it was the loveliest thing that I ever heard.”'] }],
    tasks: [{
      id: `${FALLS}.across`, title: 'What she says on the other bank', land: L, sub: 'Ling the Loud', again: true, gives: { skill: 'cuisine' }, when: { hours: [7, 20], done: [`${FALLS}.signs`] },
      asks: ['The kitchen is on this side, and those who are hungry are on the other. A girl stands over there on a stone and says with her hands what they want, and somebody here has to read it to the cook. Ling has put you on the box. “IT IS EASY,” says Ling. “WATCH THE EYEBROWS.”'],
      parts: [{ is: 'guess', says: 'What does she say?', tries: 2, wrong: 'The cook looks at you. He makes the sign for what you have ordered, slowly, and then the sign for “uncle”. So that was the difference.', among: [
        { id: 'two', label: 'Soup for two, and quickly', tell: 'A hollow hand with a finger going round in it. Two fingers. Then she jumps up and down, but that may not be a word.' }, { id: 'granny', label: 'Something soft. Grandmother’s teeth', tell: 'Two hands leaning together, a bent back, and then she takes hold of her own front tooth and shakes her head very sadly.' }, { id: 'none', label: 'Nothing. She wants to say good day', tell: 'A flat hand, held out, as if something lay on it. A sun goes up over the other one. She does it three times, and laughs.' }, { id: 'fish', label: 'No more fish. Please', tell: 'One hand swims. The other takes it, gently, and puts it back into the river, and folds itself, and begs.' }, { id: 'wedding', label: 'Everything, for thirty. A wedding', tell: 'Ten fingers, three times. Two hands leaning together, and then they dance. Behind her somebody falls off a stone.' },
      ] }],
      end: 'It goes over on the rope, with a lid on it. A minute later six pairs of hands come up on the far side, all at once, and flutter. That is applause. Nobody here has ever heard any. It is a great deal prettier.',
      later: { asks: ['The girl is on her stone already, and has her sleeves rolled up. Ling points at the box.'], ends: ['She asks you something that is not about food. You are three streets further on before you understand that it was a joke.', '“GOOD,” says Ling. The girl says it as well, much more quietly, with one finger.', 'It rains, so that one can see nothing. She does it larger. She does it with her whole body. The cook has got it before you.'] },
    }],
  },

  // ---- 311. Seafoot: the road that was a trench, and who goes where on it
  {
    id: SEA,
    people: { pan: { offers: [`${SEA}.road`], works: [{ is: 'ride', line: `${SEA}.carts`, label: 'Ask who is going up' }, { is: 'gift', likes: ['beast_feed', 'wine_plum_season', 'smoked_perch'], says: 'He breaks it in two. The larger half goes to the left, without his looking. “She would only have asked what it was,” says Carter Pan Long.' }], lines: [{ says: 'You can see the SEA from it now. Eleven years I have been coming down here, and I had thought that it was a sort of a corridor. Barley stood there with her mouth open. She had hay in it.', when: [did(`${SEA}.road`)] }] } },
    newPeople: [{ id: 'salt', by: 'brake', name: 'Mistress Yan of the salt loft', who: 'What comes down is stone. What goes up is hers.', look: 'stallholder', hours: [6, 20], serves: ['trade'], goods: ['copper_ore', 'iron_ore', 'spirit_rice'], lines: [{ says: 'Salt is for the upper villages, and vinegar is for whoever asks. I have a standing order for vinegar. Forty jars. It is three hundred years old. Nobody has ever cancelled it.' }, { says: 'They have written to me! From the house with the beans. “Please regard the order as filled.” I have framed it. My great-great-grandmother would have cried. She was a very orderly woman.', when: [did(`${HOUSE}.hall`)] }], asks: [{ id: 'six', when: [did(`${HOUSE}.papers`)], ask: 'Ask her about the six with the jars', says: '“They sat out there on the wall,” says Mistress Yan, “for nine days, and waited for a cart. It is in our book. We had carts.” She turns a jar until its label is in front. “They had all been hired the evening before,” she says, “for a wedding. It does not say whose. I have looked for that wedding for years. It may only have been a wedding.”' }] }],
    changed: [{ id: 'mendedRoad', when: [did(`${SEA}.road`)], model: 'cutBlocks', by: 'brake' }, { id: 'wayMark', when: [did(`${SEA}.road`)], model: 'wayMark', by: 'brake' }],
    rides: [{ id: `${SEA}.carts`, place: SEA, name: 'The salt carts, going up', by: 'cart', fare: 1, hours: [5, 17], says: '“Up is only work,” says Carter Pan Long. “You sit on the salt, and at the steep bit you get off and tell Barley how well she is doing. If you do not mean it, she stops.”', stops: [{ place: STONE, name: 'Ramstone Camp' }, { place: HORN, name: 'Hornfold' }, { place: SHRINE, name: 'The shrine at the top of the road' }, { place: BRINE, name: 'The red meadow' }], talk: ['You tell her how well she is doing. She turns one ear round. “You see?” says Carter Pan Long. “You meant it.”', 'A cart comes down with stone, and both of you stop, and the two mules talk for a while. It is not for you to hurry that.', 'He tells the tale going up. It has got the same people in it, but they are all twenty years younger, and in the end somebody leaves.', 'At the third bend somebody has left a stick for whoever is next. Pan Long takes off his hat to it. He does not know why either.'] }],
    tasks: [{
      id: `${SEA}.road`, title: 'Up out of the ditch', land: L, sub: 'Carter Pan Long', gives: { body: true }, when: { hours: [6, 18], done: [`${SEA}.tale`] },
      asks: ['Four hundred years of brake logs have ground the lower road down until it is a trench, and one sees nothing from it but two banks and the mule. When it rains it is a river. Everybody says that something ought to be done. They say it in the same place every time, for that is where the wheel comes off.'],
      parts: [
        { is: 'marks', says: 'First the water has to have somewhere else to go. Dig it three ways out.', marks: [{ id: 'drain1' }, { id: 'drain2', says: 'There is an older drain under yours, very well built. So somebody has done this before. They have even left the shovel.' }, { id: 'drain3' }] },
        { is: 'marks', nextDay: true, says: 'Now stones. Every cart that comes down leaves one. They have heard about it at Ramstone.', inOrder: true, holding: 'stone', marks: [{ id: 'lay1', says: 'The third carter leaves four, and his nephew.' }, { id: 'lay2' }, { id: 'lay3', says: 'A clerk with a locked case takes off his good shoes, and carries for an hour, and puts them on again. He asks you not to mention it to anybody.' }], spoilt: { cart: 'A cart has come down over it before it had set. Everybody is very sorry, the mule included. Lay that one again.' } },
        { is: 'marks', nextDay: true, says: 'And then it wants somebody to go over it first.', inOrder: true, marks: [{ id: 'barley', says: 'Barley puts one hoof on it. She thinks about her whole life. Then she puts down the next.' }, { id: 'ford' }] },
      ],
      end: 'From up there one sees the sea. It has been there all along. Nine carts have stopped, one behind another, and nobody is shouting. “Well, look at that,” says Carter Pan Long.',
    }],
  },
];
