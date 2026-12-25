// DRAFTS: the second layer of the Battlefield of Fallen Gods (docs/world-plan/improve/HOW.md), entries 316 to 337. Nothing of the
// game may import this file. What was there first is ../lands/fallenBattlefield.ts and ../lands/towns.ts.
//
// The two armies stay without names, and are treated alike: the river army (belts knotted on the right) and the hill army (on the
// left). Nothing of the dead is loot. What is dug up is named, given back, mended for the living, or laid down again.
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';
import type { Ask } from '../types';

const L = 'fallenBattlefield';
const O = `${L}:orderOfTheLevelGrave`, G = `${L}:gravediggerGeneralsRows`, Q = `${L}:quarrelsEndFord`, P = `${L}:pangDrillYard`, R = `${L}:pickersRow`, S = `${L}:sappersTown`;
const T = `${L}:parleyTable`, A = `${L}:strawArmy`, W = `${L}:washingStone`, H = `${L}:shrineOfBothArmies`, C = `${L}:rollCall`, X = `${L}:letterCart`, B = `${L}:secondPlanting`;
const D = `${L}:dogsOfTheLeftWing`, N = `${L}:houseOfTheNinthWick`, REST = `${L}:townBannersRest`, IRON = `${L}:townIronLine`, WELL = `${L}:townLastWell`;
const did = (task: string): Ask => ({ did: task });
const chose = (task: string, as: string): Ask => ({ chose: task, as });
const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));

export const MORE: More[] = [
  // ---- 316 and 334. The Order of the Level Grave, and the days on which everybody sweeps
  {
    id: O,
    topics: [
      { id: `${O}.badges`, place: O, name: 'The badges of two armies', says: 'One side sewed them on. The other side was in a hurry, and used pins. The pin outlasts the badge, and leaves two small holes that nothing else makes.' },
      { id: `${O}.quiet`, place: O, name: 'Why they get up', says: 'Whoever gets up again has been left in the middle of something. One does not ask what he wants. One looks at what his hands are doing.' },
    ],
    people: {
      duan: {
        asks: [{ id: 'xu', ask: 'Tell her about Xu Ping', says: 'She hears all of it standing. “On neither side,” she says, “and it took the two of them to lose him.” She takes a spade out to the field by herself, and is gone for the length of one handle. When she comes back she does not say where. “It is level,” says Elder Duan Ping.', when: [did(`${C}.missing`)] }],
      },
      lu: {
        works: [{ is: 'gift', likes: ['pine_soot_inkstick', 'talisman_paper', 'lotus_seed_cake', 'spirit_ink'], says: 'She writes it down before she thanks you. “It goes under ‘received’,” says Lu Shuzhen. “That column is mostly boots.”' }],
        asks: [
          { id: 'find', ask: 'Ask how a name is found', says: '“By what nobody would steal,” says Lu Shuzhen. “A mended strap. A sum scratched into a bowl. Mothers put a mark in a collar where only the washing sees it. It is all written down over there, and half of it was told to me by washerwomen.”', when: [{ met: 'lu', days: 2 }] },
          { id: 'six', ask: 'Ask about the six whom she met', says: '“They got up,” she says, “when I still carried the lantern at night. I was twenty. I asked them their names, because nobody had told me that one does not. All six knew. They were so pleased to be asked that they lay down of their own accord.” She squares up a pile of paper that was square already.', when: [{ bond: 'lu', of: 2 }] },
        ],
        lines: [{ says: 'I have had to rule a new column. It says “Neither”. There is one name in it, and it is the best line of ruling that I have ever done.', when: [did(`${C}.missing`)] }],
      },
      chu: { works: [{ is: 'bench', craft: 'forging', label: 'Work at his forge' }] },
    },
    things: {
      cell: { works: [{ is: 'dwell', ground: `${O}.cell`, when: [did(`${O}.bearer`)] }] },
      field: { text: [{ says: ['They are all flat and all the same size, and nothing is written on any of them.', 'Somewhere in here now lies a man who belonged to neither side. You look along the stones for him. There is nothing to be seen, and it is a great relief.'], when: [did(`${C}.missing`)] }] },
    },
    newPeople: [{
      id: 'shen', by: 'bell', name: 'Bearer Shen Mo', who: 'She sits up with those who will not lie down.', look: 'oldWoman', hours: [18, 6], offers: [`${O}.up`, `${O}.stitch`],
      lines: [
        { says: 'Good evening. If somebody goes by behind me, just nod to him. He has been going by since the spring.' },
        { says: 'You have good hands for it. You keep them where he can see them. Most people hold them out, as if he were a dog.', when: [did(`${O}.up`)] },
        { says: 'It is quiet. I do not like to say so. I have knitted a whole sleeve.', when: [did(`${O}.up`), { eye: `${O}.eye`, of: 2 }] },
        { says: 'I have kept the rest of that thread, here in the basket. It is quite slack. I look at it when I am about to pull something tight.', when: [{ did: `${O}.stitch` }, { knows: 'soulValley:lampNeedles.thread' }] },
      ],
      asks: [
        { id: 'fight', ask: 'Ask whether one ever has to fight them', says: '“They know how to fight,” says Shen Mo. “It is the only thing that they are sure of. If you begin with that, you will be there all night, and in the end he is broken, and it says ‘broken’ in the book. I have been here for thirty-one years. It says it twice.”' },
        { id: 'strong', ask: 'Ask about the ones who are too strong', says: 'She points with the needle, to where the ground goes up. “There is a general over there who will not lie down for anybody. We have all been to ask. If you go, go strong, and ask him first all the same. He may say yes. Nobody has ever been there when he was in a good mood.”', when: [did(`${O}.up`)] },
      ],
    }],
    newThings: [
      {
        id: 'books', by: 'lu', name: 'The record house', use: 'Look along the shelves', works: [{ is: 'library', library: `${O}.books` }],
        text: [{ says: ['Shelves up to the roof, and a ladder on a rail. The books are all of one height. Somebody has had to cut down a very handsome one to make it fit.'] }],
      },
      {
        id: 'tray', by: 'lu', name: 'A tray of small things', use: 'Help her sort them', works: [{ is: 'judge', eye: `${O}.eye`, label: 'Say which army he was with' }],
        text: [{ says: ['Buckles, pins, half a belt, a spoon. Each lies on a slip of paper with a number, and the number is a man.', '“I do not need to know which side,” says Lu Shuzhen. “I need to know which book.”'] }],
      },
      {
        id: 'visitors', by: 'gate', name: 'People with brooms at the gate', use: 'See what they need', offers: [`${O}.known`], seat: 'Forty people are sweeping, and not one of them is talking loudly. If you shut your eyes, it is like sitting beside the sea.',
        hidden: { until: [{ event: 'sweepingDay' }] },
        text: [
          { says: ['They have come from both sides, with brooms and baskets, and they ask which one is theirs. The bearers tell them. “All of them,” the bearers say, and most people seem to have expected it.'] },
          { says: ['A family of nine has come about a cook. They heard that he has his name back. They have brought his ladle’s cousin, as they call it, which is another ladle, and they are asking everybody whether he was a good cook. Everybody says yes.'], when: [did(`${C}.names`)] },
          { says: ['A family of nine is telling everybody about a cook. A little apart from them stand Jia Ting, Yi Bing and Ding Mo, washed, and in clean collars. “We are his people,” says Jia Ting. “Xu Ping’s. We have thought about it, and there is nobody else, so it is us.”'], when: [did(`${C}.names`), did(`${C}.missing`)] },
        ],
      },
    ],
    changed: [{ id: 'nightLamp', when: [did(`${O}.up`)], model: 'postLanternCream', by: 'bell' }],
    libraries: [{
      id: `${O}.books`, place: O, name: 'The record house of the Order', keeper: 'lu', lends: true,
      says: 'Forty thousand and six people are in here, one line to each. It smells of ink and floor soap. A notice hangs from the ladder: “If you find him, please do not shout.”',
      floors: [
        { name: 'The front room', books: [`${O}.book1`, `${O}.book2`, `${O}.book3`] },
        { name: 'Up the ladder', books: [`${O}.book4`, `${O}.book5`], when: [did(`${O}.helmet`)], shut: '“That is where I put the ones that I am still arguing with,” says Lu Shuzhen. “Help me with one first. There is a helmet on my desk.”' },
      ],
    }],
    writings: [
      {
        id: `${O}.book1`, place: O, title: 'The register, newest volume', by: 'Lu Shuzhen, Recorder', kind: 'records', chained: true,
        pages: [
          '“Found by the gorge path. Hill army, belt on the left. Right boot resoled, and the left not. No name. He had been saving up.”\n\n“Found under the willow that is no longer there. River army. Pin of the third boat. A dried plum in the cheek. We have left it there.”',
          '“Found together, two. One from each side. They cannot be got apart without breaking something, so they have one line, one grave and one stone. It was put to the elders. The elders asked what the question was.”',
          '“Found by a farmer’s child, who came six li to tell us, and would not sit down. A drummer. The sticks are worn on one side only. The child asked whether she might say something, and said: ‘You can stop now.’ I put it down here because it is what we have been trying to say for a thousand years.”',
          'The last page is ruled and empty. At the foot of it, very small, she has written the date, and after it: “Nobody today.” It looks as if she had underlined it, and then thought better of it.',
        ],
      },
      {
        id: `${O}.book2`, place: O, title: 'How a man is known when nobody knows him', by: 'eleven recorders, one after another', kind: 'craft',
        study: { hours: 3, topic: `${O}.badges`, says: 'You close it, and look at the buckle of the woman opposite you, and know what she had for breakfast and that her brother is left-handed. It takes a while to stop.' },
        pages: [
          'Do not begin with the sword. Swords were changed about, and taken up, and thrown away. Begin with whatever is nearest to the skin.',
          'The river men had their badges from the quartermaster, on pins, the evening before they got into the boats. The hill men had a winter in front of them, and sewed. Where the thread has gone there is a row of holes. Where the pin has gone there are two.',
          'A cook has burns on the inside of the wrist. A drummer has one sleeve longer. A clerk has sharpened his pencil with his dagger, and very little else.',
          'If there are two names on a thing, take the second. The first is whoever gave it to him. A later hand: “Or whoever he took it from.” A third hand: “Do not write in the book.” The third hand has written it very large.',
          'If you find nothing at all, put down what the weather was. It will be the one thing in the line that he knew too.',
        ],
      },
      {
        id: `${O}.book3`, place: O, title: 'What it says on the tablets, and what does not', by: 'a warden who was asked too often', kind: 'history',
        pages: [
          'I am asked who won. The hill men lost the hill. The river men stood on it at noon, and looked for somebody to tell, and went home in half of the boats that they had come in.',
          'I am asked what it was about. I have found four causes. They were a toll, a marriage, a remark, and a well. The well is at Last Well, and is still in use, and both sides had been drinking from it for a month with no trouble at all.',
          'I am asked about the gods, since the field is called after them. Something fell here. It was long before, or in the middle, or it was the reason, according to whom one asks. We do not have it in the books. It would not have fitted under a stone.',
          'I am asked whether it will happen again. I say that I only make the entries.',
        ],
      },
      {
        id: `${O}.book4`, place: O, title: 'The day itself, hour by hour', by: 'two people who did not know of each other', kind: 'history',
        damaged: { pages: [2], mend: [['talisman_paper', 2], ['spirit_ink', 1]], says: 'The middle of it has been wet. If somebody laid new paper behind the page and went over the letters, it could be read again.' },
        study: { hours: 4, gives: { insight: 'order' }, says: 'Two people wrote this from two sides, and somebody has cut the pages and laid them together by the hour. It fits. That is the worst of it. At no hour of the day was either of them wrong about anything but the other.' },
        pages: [
          '“First light. Fog. We can hear them eating.”\n\n“First light. Fog. They can hear us eating. The sergeant says to chew quietly.”',
          '“Drums. Ours or theirs, nobody knows. We stood up, because everybody else did.”\n\n“Drums. We thought that they were theirs. Everybody stood up.”',
          '“In the middle of the morning the fog went, all at once, like a cloth off a table. They were much nearer than we had thought. There was a man opposite me with a plum in his hand. I think that we both hoped that somebody would say something.”',
          '“Noon. It is ours. It is a hill.”\n\n“Noon. It was a good hill.”',
        ],
      },
      {
        id: `${O}.book5`, place: O, title: 'Of those who get up', by: 'Shen Mo, Bearer', kind: 'soul',
        study: { hours: 2, topic: `${O}.quiet`, says: 'It is thirty-one years of evenings, in a round and patient hand. You find that you have been reading with your own hands in your lap, quite still, where anybody could see them.' },
        pages: [
          'He is not angry. He is in the middle of something. People come and shout at him that it is over, and he thinks: then I must be quick.',
          'Look at the hands. If they are at the belt he has lost something. If they are at the ear he is waiting for an order. If they are folded he is cold. If he has a hand out to one side there used to be somebody there.',
          'Give him the end of it. It need not be true. It has to be the end. “They have relieved you.” “She had it already.” “You can put that down now.” I have said to a man that his soup was ready, and he lay down like a child.',
          'Sit with him until it gets light. It is not needed. I have never been able to leave it out.',
        ],
      },
    ],
    eyes: [{
      id: `${O}.eye`, place: O, name: 'Which book does he go in?',
      says: 'She pushes one of the slips across to you. There is a man in it, as far as there is anything left of him. “Hill, river, or neither,” says Lu Shuzhen. “There were a good many who were only there with the cart.”',
      answers: [{ id: 'hill', label: 'The hill army’s book' }, { id: 'river', label: 'The river army’s book' }, { id: 'neither', label: 'Neither. He was only there' }],
      lots: [
        { id: 'pin', says: 'A scrap of collar, as stiff as bark. In it are two small holes, a finger apart, and a brown stain round each.', right: 'river', why: 'That was a pin, and the pin rusted. Only the river men had pins.' },
        { id: 'holes', says: 'A piece of sleeve, with a square on it that is a little darker than the rest. Round the square runs a row of tiny holes.', right: 'hill', why: 'There was a badge there, and it was sewn on. They had had the evenings for it.' },
        { id: 'left', says: 'Half a belt. The end is worn thin where the knot was, and the knot sat over the left hip.', right: 'hill', why: 'Belts on the left are the hill’s.' },
        { id: 'pitch', says: 'A boot. The sole is black and smells of tar when you warm it in your hand.', right: 'river', why: 'He had stood for a fortnight in the bottom of a boat.' },
        { id: 'measure', says: 'A wooden rod with notches at even distances, and a bag with a handful of millet in it. Nothing with an edge.', right: 'neither', why: 'He sold grain to both of them, and gave good measure. They have found him with nineteen creditors.' },
        { id: 'kettle', says: 'A little pan with a lid, and in the pan the shells of nine pine nuts, counted out into threes.', right: 'hill', why: 'Three a day. They had food for four days, and he was making it last for seven.' },
        { id: 'rope', says: 'A palm, or the glove that was on it. There is one groove across it, as straight as a ruler.', right: 'river', why: 'A rope did that, and there is no rope on a hill.' },
        { id: 'girl', says: 'A comb, a needle case, and a list: “4 shirts, 2 with cuffs, pay on the tenth.”', right: 'neither', why: 'She did the washing. The shirts were for four different people, and two of those were enemies.' },
        { id: 'both', says: 'He has a belt that was knotted on the left. In the seam of his coat is a pin, with no badge on it.', right: 'hill', why: 'The belt was his. The pin was given to him, by somebody who had no other use for it that evening. There were four weeks at that well.' },
        { id: 'calves', says: 'Strips of cloth, wound for the calves, and very neat. The mud in the folds has got shells in it, as small as a pinhead.', right: 'river', why: 'River mud. There is not a shell on the whole of the hill.' },
        { id: 'goat', says: 'A bell, too small for a horse, and a stick with a crook. He was found at the edge, facing the wrong way.', right: 'neither', why: 'He was looking for a goat. It is not known whether he found it. Lu Shuzhen has written “yes”.' },
        { id: 'stone', says: 'In his pocket were eleven round stones, all of one size, and a sling that had been mended with hair.', right: 'hill', why: 'One brings no stones up a river to a hill. He picked them up where he stood.' },
      ],
      ranks: ['Can tell a pin from a stitch', 'Knows them by their boots', 'Is asked before the book is'],
      gives: [{ topic: `${O}.badges` }, { skill: 'enchanting' }, { item: 'spirit_inkstick' }],
    }],
    grounds: [{
      id: `${O}.cell`, place: O, name: 'The hook and the window', dao: 'order', kind: 'dao',
      says: 'A mat, a window and a hook. Everybody who has ever sat here has looked at the same three things, and got up knowing something else.',
      depths: [
        { name: 'The mat', hint: 'Sit down. There is nothing else to do in here.', minutes: 3, says: 'You begin by putting your thoughts in order. After a time you notice that they had been in order, and that it was you who kept getting up to look.' },
        { name: 'The window', when: [did(`${O}.up`)], hint: 'You keep listening for steps outside. Perhaps you should go and meet one of them first.', minutes: 6, says: 'From here one sees a piece of the field, as wide as a hand. It might be any piece. You had been thinking of order as a thing that somebody does to a heap. It is what is left when nobody wants to be the first any more.' },
        { name: 'The hook', when: [{ realm: 5 }], hint: 'The hook means something. You are not old enough in the Dao to see what, and it is no use staring at it.', minutes: 10, says: 'In the elders’ cells it hangs higher up, because their sashes are longer. That is all the difference that there is. You see the whole order at once, from the first bearer to the last elder, and it is as long as a piece of cloth.' },
        { name: 'The handle’s length', when: [{ realm: 7 }], hint: 'Somebody outside is digging. You can hear how deep he is, but not yet what he is measuring by.', minutes: 15, says: 'Dig, and stop. It is not the digging that makes them level, for anybody can dig. It is that everybody has agreed where to stop.' },
      ],
    }],
    tasks: [
      {
        id: `${O}.up`, title: 'What are his hands doing?', land: L, again: true, pay: { itemId: 'steamed_spirit_rice' }, when: { hours: [20, 4], done: [`${O}.stand`] },
        asks: ['“There is one over by the wall,” says Shen Mo, without looking up from her knitting. “I have put my cup down where he can see it. He is in the middle of something. Look at his hands, and then give him the end of it.”'],
        parts: [{ is: 'guess', says: 'He stops when he sees you, and does not come any closer. What do you say to him?', tries: 2, wrong: 'He listens to you very politely. Then he goes back to where he was, and begins once more. “Not that,” says Shen Mo. “Look again.”', among: [
          { id: 'relieved', label: '“You have been relieved.”', tell: 'He stands very straight. Every few breaths he puts a hand behind his ear, and looks along the road to see who is coming.' },
          { id: 'found', label: '“We have found it. Here it is.”', tell: 'He feels at his belt, first on one side and then on the other, and then he goes down on his knees and pats the grass.' },
          { id: 'cold', label: '“There is a fire. Come and sit down.”', tell: 'He has folded his arms, with a hand in each armpit. His feet go up and down, up and down, and the grass under them does not move.' },
          { id: 'home', label: '“He got home. He sent word.”', tell: 'He walks with one arm held out from his side, bent, as if there were a neck in it. He goes at the pace of somebody who cannot walk any faster.' },
          { id: 'letter', label: '“She has had your letter.”', tell: 'He takes something flat out of his coat, looks at it, and puts it back. Then he looks for a pocket that shuts better.' },
          { id: 'won', label: '“They have stopped. You can put it down.”', tell: 'He is holding up something heavy with both hands, over his head, where a gate might have been. His elbows shake.' },
        ] }],
        end: 'He looks at you a little longer. Then all of it goes out of his shoulders. He looks round for somewhere to lie, and finds that a place has been dug, and is embarrassed to have kept people waiting.',
        later: {
          asks: ['“Another one,” says Shen Mo. “By the wall. They tell each other that there is somebody here who asks properly.” She moves her cup. “Look at his hands first.”'],
          ends: [
            'He lies down. Shen Mo comes over with the lantern, and stands there until it is over. “That was well done,” she says, and it is not quite clear to which of you.',
            'He lies down, and then sits up again, and salutes, and lies down. You have saluted before you knew it.',
            'He would like to shake hands on it. It is like holding a sleeve full of cold air. You hold it for as long as he does.',
          ],
        },
      },
      {
        id: `${O}.known`, title: 'For those who have their names again', land: L, again: true, when: { hours: [7, 17], done: [`${O}.bearer`] },
        asks: ['“They sweep, and then they stand about and do not know what one says,” says Elder Duan Ping. “We have a form for it. It has only got four parts. Somebody ought to go first, so that they can see how it is done.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'broom', marks: [
          at('water', 'You pour a little water at the head, so that the dust stays where it is. An old man beside you does the same out of a teacup.'),
          at('swept', 'From the head to the foot, and once round. The snail from last year is on the wall. It has got as far as the corner.'),
          { id: 'names', after: 5, says: 'You say the ones whom you know. There is a ladle in it, and a drum. Along the row people have begun to say theirs, not loudly, a hill name and a river name and a hill name.' },
          { id: 'stood', after: 20, says: 'Then one stands there. That is the fourth part. It is by far the hardest, and nobody can tell you what to do with your hands.' },
        ], spoilt: { down: 'The broom has gone over, with a crack like a gate. Forty people look round. Not one of them minds. You take it up, and begin again at the head.' } }],
        end: 'All along the field they are standing. A child asks how long, and is told: until you think of something else, and then a little longer.',
        later: { ends: ['The woman who sweeps the wrong row has done four this year. A man on the far side has done five of hers.', 'Somebody has brought a flute, and has had the sense not to play it.'] },
      },
      {
        id: `${O}.stitch`, title: 'Where he was pulled', land: L, sub: 'Bearer Shen Mo', gives: { karma: 1 }, when: { hours: [18, 6], done: ['soulValley:lampNeedles.ear', `${O}.up`] },
        asks: ['“This one I cannot do,” says Shen Mo. “I have looked at his hands since the spring, and they are quite still.” She has put down her knitting. He goes by behind her again, and nods, and you see that he goes a little crooked, over to the left, like somebody who has got hold of a strap. You have sat beside a needle, up in the valley, where it was about an ear, and then it was not.'],
        parts: [{ is: 'solve', says: 'What does one do for him, and in what order?', right: ['day', 'held', 'stitch', 'hand'], wrong: 'He limps. You had not known that one could, without any weight. Shen Mo undoes it again and does not say a word, and you begin from the beginning.', turns: [{ id: 'hurts', label: 'Ask him where it hurts' }, { id: 'stitch', label: 'One stitch there, with a little slack' }, { id: 'day', label: 'Ask him about the day' }, { id: 'tight', label: 'Pull it tight, so that it holds' }, { id: 'hand', label: 'Take your hand away' }, { id: 'held', label: 'Ask what he was holding on to' }] }],
        end: '“The mule,” he says. It is the first thing that he has said. She had gone down the bank, and he had the strap round his left hand, and did not let go. “She swam,” says Shen Mo. “It is in the book. She got across, and was a great nuisance to everybody.” He stands there for a while. Then he opens his hand.',
      },
    ],
  },

  // ---- 317. The Gravedigger General's Rows
  {
    id: G,
    topics: [{ id: `${G}.day`, place: G, name: 'How the day went, by the rows', says: 'The drummers fell first, then the boats, then the hill’s spears, then the cooks who had picked up the spears. After that there is one row with both in it, and nobody has sorted it.' }],
    people: {
      general: {
        offers: [`${G}.hour`],
        asks: [
          { id: 'sorted', ask: 'Ask why the rows are different', says: '“I put them down in the order in which they came to me,” says the General. He digs for a while. “I was standing up there. I had a very good view.” That is all he says, until the sun has gone.', when: [did(`${G}.order`)] },
          { id: 'level', ask: 'Tell him about the General on the mound', says: '“He was better at it than I was,” says the Gravedigger General. “He never could leave a thing alone.” He squares off a corner. “There is one here for him. I have done it twice as wide. He turns over a great deal.”', when: [did(`${G}.dig`), { met: 'general', days: 3 }] },
        ],
      },
    },
    things: {
      edge: { works: [{ is: 'dwell', ground: `${G}.sit`, when: [did(`${G}.dig`)] }] },
    },
    newThings: [
      { id: 'rowDrums', by: 'first', name: 'The first row', use: 'Look along the first row', offers: [`${G}.order`], hidden: { until: [did(`${G}.line`)] }, text: [{ says: ['They are narrower than the rest. On each stone lies a pair of sticks, and the sticks are laid crosswise.', 'Drummers. They went ahead of everybody so that everybody should keep in step. The row is short, and it is the oldest. The first spade broke on it.'] }] },
      { id: 'rowBoats', by: 'bowl', name: 'The rows with a plank', use: 'Look along the plank rows', hidden: { until: [did(`${G}.line`)] }, text: [{ says: ['Over each of these there is a bit of board, as long as an arm, set in like a keel. The wood is not from here. He must have gone back to the river for it, two hundred times, and carried it.', 'On every one of them the grain runs the same way: towards the water.'] }] },
      { id: 'rowSpears', by: 'shed', name: 'The rows that face uphill', use: 'Look along the uphill rows', hidden: { until: [did(`${G}.line`)] }, text: [{ says: ['Here he has dug them a little steeper at the head, so that whoever lies in it is looking up. There is a hill over there. It is not much of a hill.', 'They held it until past noon. In the last forty graves somebody has laid flat stones along the sides, as if to keep out a draught.'] }] },
      { id: 'rowCooks', by: 'bowl', name: 'The row with the spoons', use: 'Look along the spoon row', hidden: { until: [did(`${G}.line`)] }, text: [{ says: ['Cooks, carters, a man who mended tents. When there was nobody else left to stand up, they had taken whatever was lying about and stood up.', 'It is the best kept of all the rows. You would not see it if you had not walked along the others. He has never liked this one.'] }] },
      { id: 'rowBoth', by: 'edge', name: 'The row that is not sorted', use: 'Look along the last long row', hidden: { until: [did(`${G}.line`)] }, text: [
        { says: ['A hill belt, a river pin, a river pin, a hill belt. They lie as they were found, shoulder to shoulder, and it goes on like that to the end.', 'It is the only place in the whole field where he has put two into one line. You suppose that he was tired. Then you see that he has made it a hand wider.'] },
        { says: ['A hill belt, a river pin. You know now by the holes which is which, all the way along, without having to bend down. Half way along you stop doing it.'], when: [{ knows: `${O}.badges` }] },
      ] },
    ],
    grounds: [{
      id: `${G}.sit`, place: G, name: 'With your feet in it', dao: 'death', kind: 'dao',
      says: 'He has moved up. There is room for one more on the edge, and the earth is cool. He does not ask what you are thinking about, and that makes it easier.',
      depths: [
        { name: 'The depth of it', hint: 'You sit down, and dangle your feet.', minutes: 4, says: 'It is only a hole. You have been afraid of a hole that is one handle deep, and has a man in a straw hat sitting beside it, eating rice.' },
        { name: 'The length of the row', when: [did(`${G}.order`)], hint: 'You see graves, and not yet what they say. Perhaps you ought to walk along the rows first, and read them in their order.', minutes: 8, says: 'A thousand years, and he has never once dug two in a day. He could have. You had taken it for grief. It is manners.' },
        { name: 'The one that waits', when: [{ realm: 5 }], hint: 'There is one that he keeps looking at. You will have to be further along yourself before you see whom it is for.', minutes: 12, says: 'At the end of the newest row there is one more that he has marked out with string and not begun. It is his own length. When he sees you looking at it he shrugs. “There is always somebody in a hurry,” he says. “I let them go first.”' },
        { name: 'When it is enough', when: [{ realm: 8 }], hint: 'He stops digging, always at the same moment, and you do not know yet how he can tell.', minutes: 20, says: 'You see it come. The light goes off the edge of the spade, and he puts it down in the middle of a stroke. Nothing is finished. It is only enough. You had not known that those were two things.' },
      ],
    }],
    tasks: [
      {
        id: `${G}.order`, title: 'In the order in which they came', land: L, gives: { topic: `${G}.day` }, when: { done: [`${G}.line`] },
        asks: ['There are a thousand graves, and at first they are all alike. Then you see that there are sticks on some, and boards on others, and that whoever dug them dug one kind after the other. If you walked along the rows from the oldest, they would tell you how the day went.'],
        parts: [
          { is: 'marks', says: 'Walk along five of the rows, and look at how worn the edges are.', marks: [
            at('drums', 'The corners have gone quite round. There is moss in the sticks.'),
            at('boats', 'The boards are grey, and sound. Two hundred of them. The first is right beside the drummers.'),
            at('spears', 'They begin where the boards leave off. On the first of them a splinter of board has fallen across.'),
            at('spoons', 'The edges here are sharper. Somebody has been back to trim them.'),
            at('both', 'It is the longest, and the last of the old ones. After it the rows are all of one kind again: whoever was found later.'),
          ] },
          { is: 'solve', says: 'Now lay the day together, from the morning on.', right: ['drums', 'boats', 'spears', 'cooks', 'both'], wrong: 'That would be a battle in which the cooks went first. You walk back to the oldest row.', turns: [
            { id: 'cooks', label: 'The cooks stand up' }, { id: 'both', label: 'Nobody can tell them apart' }, { id: 'boats', label: 'The boats land' }, { id: 'drums', label: 'The drums go ahead' }, { id: 'spears', label: 'The hill holds until noon' },
          ] },
        ],
        end: 'You have been reading it with your lips moving. When you look up, the old man has stopped digging, and is waiting to hear whether you have got it right.',
      },
      {
        id: `${G}.hour`, title: 'An hour beside him', land: L, again: true, gives: { body: true }, when: { hours: [6, 18], done: [`${G}.dig`] },
        asks: ['The second spade has been put out against the wall of the hut. He has not said anything about it. It is on the side where you usually stand.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'spade', marks: [{ id: 'begin' }, { id: 'roots', after: 30, says: 'There is a root. He goes round it on the left, and you on the right, and you meet behind it.' }, { id: 'level', after: 40, says: 'The handle is level with the ground. You both stop. It was on the same stroke.' }] }],
        end: 'He nods. It is not for the digging. It is for the stopping.',
        later: { ends: ['“Rain,” he says, at the end of the hour. There is not a cloud. It rains in the night.', 'He has eaten half of his rice and pushed the bowl along to you, with the onion on your side.', 'Today he leaned on the spade in the middle and looked at the hill, and you did not ask, and he went on again.'] },
      },
    ],
  },

  // ---- 318 and 335. Quarrel's End Ford, and the day for quarrels
  {
    id: Q,
    people: {
      gou: {
        works: [{ is: 'rooms', inn: `${Q}.inn` }, { is: 'gift', likes: ['lotus_seed_cake', 'honey_cake', 'spirit_rice', 'wine_plum_year'], says: '“What is this for?” says Gou Dazhen. She turns it over and looks underneath. “Nothing? You want nothing for it? I shall have to tell the west bank. They will want to know what I am hiding.”' }],
        asks: [
          { id: 'fugui', ask: 'Ask what she thinks of Ke Fugui', says: '“That man,” says Gou Dazhen, “has never in his life been right about anything. If he is ill, I send soup. I tell the boy to say that it was left over.” She wipes a clean table. “He sends back the pot with a nail in it. I am a long way short of understanding that.”', when: [{ met: 'gou', days: 2 }] },
          { id: 'nails', ask: 'Tell her about the nails', says: 'She goes to the shelf and gets down a jar. There are thirty-one nails in it. “To hang something up,” she says slowly. “He has noticed that I have no hooks. From over there.” It is some time before she remembers that there are guests.', when: [{ bond: 'gou', of: 2 }, { met: 'ke', days: 3 }] },
          { id: 'doors', ask: 'Ask how the shed is getting on', says: '“It has two doors, and so there is a draught, and so both sides have to shut theirs,” she says. “We have never agreed on anything as we have agreed about that draught.”', when: [chose(`${Q}.shed`, 'two')] },
        ],
      },
      ke: {
        offers: [`${Q}.shed`], works: [{ is: 'supply', house: `${Q}.store`, when: [did(`${Q}.shed`)] }],
        asks: [{ id: 'nail', ask: 'Ask why he puts a nail in the soup pot', says: '“There is not a hook in the whole of that house,” says Ke Fugui. “She lays her coat on a barrel. I can see it from here.” He straightens the nails in the box, which are straight. “One does not say such a thing. It would be a remark.”', when: [{ met: 'ke', days: 3 }] }],
      },
      shui: {
        works: [{ is: 'ride', line: `${Q}.boat` }],
        asks: [{ id: 'dogs', ask: 'Ask about the gorge below', says: '“I let the boat drift there,” says Shui Ada, “and I take off my hat. There are dogs. They do not bark at the boat. They count us. If I have one more on board than yesterday, one of them comes along the bank for a bit, to look at him.”' }],
      },
    },
    things: {
      board: { text: [
        { says: ['The newest line is “The fence post”, and after it, in two hands, “Settled”, and in a third: “It is only leaning.” They have left a good deal of room below.'], when: [did(`${Q}.post`)] },
      ] },
    },
    newThings: [
      {
        id: 'stool', by: 'board', name: 'The judge’s stool', use: 'Sit down on it', offers: [`${Q}.post`, `${Q}.next`],
        hidden: { until: [{ event: 'quarrelDay' }] },
        text: [
          { says: ['It has three legs, so that it stands firmly on any floor. One leg was sawn a little shorter, by somebody who thought that a judge ought not to be too comfortable.'] },
          { says: ['Somebody has tied a cushion on it. The knot is an east bank knot, and the cushion is a west bank cushion.'], when: [did(`${Q}.post`)] },
        ],
      },
      {
        id: 'shed', by: 'landing', name: 'The one shed', use: 'Look at the doors', hidden: { until: [did(`${Q}.shed`)] },
        text: [
          { says: ['It is the first thing that both banks have ever built together. You can see exactly where the one lot of carpenters left off. The nails change direction.'] },
          { says: ['It has a door to the east and a door to the west. Over each of them stands FRONT.'], when: [chose(`${Q}.shed`, 'two')] },
          { says: ['The door looks at the river. One can only get to it by boat, and so everybody has to ask the ferryman, and he has bought himself a second hat.'], when: [chose(`${Q}.shed`, 'river')] },
          { says: ['It has a roof on four posts and no walls at all. Nobody can say who shut whom out. In the evening they all sit in it.'], when: [chose(`${Q}.shed`, 'none')] },
        ],
      },
    ],
    changed: [
      { id: 'commonShed', when: [did(`${Q}.shed`)], model: 'hmFieldShed', by: 'landing' },
      { id: 'postOld', when: [chose(`${Q}.post`, 'back')], model: 'fenceBamboo', by: 'board' },
      { id: 'postGate', when: [chose(`${Q}.post`, 'gate')], model: 'fenceBamboo', by: 'board' },
    ],
    rides: [{
      id: `${Q}.boat`, place: Q, name: 'The long way round by boat', by: 'boat', fare: 1, hours: [7, 18], sky: ['clear', 'mist', 'rain', 'dust', 'ash', 'motes', 'snow'],
      says: '“Across is the ferry,” says Shui Ada. “Along is me, privately.” He has a second boat, a narrow one. He goes when there is no storm, and he hums, and he will not say what.',
      stops: [
        { place: D, name: 'Down the gorge, to the dogs', when: [did(`${P}.whistle`)], shut: 'He will not land there with a stranger. “Get them to know you first,” he says. “The Pangs have a whistle for it.”' },
        { place: WELL, name: 'To the cart road below Last Well' },
      ],
      talk: [
        '“My aunt fell in here,” says Shui Ada. “And here. And over there. She liked it. It was the only way to get out of the washing-up.”',
        'A plank goes by, and he lifts his hat to it. “You never know,” he says. “It may be somebody’s boat.”',
        '“On that side they say that the river belongs to them, and on this side they say the same,” says Shui Ada, “and I say, then one of you might come and take the dead branches out of it.”',
        'He stops humming. It turns out that he was humming because of a rock. “It likes that,” he says, when you are past it.',
        '“They are building something together,” he says, very low, as if the banks could hear. “I row past it slowly. I do not look at it directly.”',
        'He tells you the whole of the wedding, with the menu. It was held in this boat’s grandmother.',
      ],
    }],
    inns: [{
      id: `${Q}.inn`, place: Q, name: 'The inn on the east bank',
      rooms: [
        { id: 'long', name: 'A bed in the long room', says: 'Twelve beds, and a line of chalk down the middle of the floor, for people from both banks. The west has the window. The east has the stove. Since the wedding everybody has slept wherever there is room, and the line is chalked afresh every spring.', price: 1 },
        { id: 'back', name: 'The room that looks at the water', says: 'There is a bed, a jug, and a window with the river in it. At night a light goes on in the shop on the other side, and somebody over there does his accounts with his lips moving.', price: 3, quiet: true },
        { id: 'wedding', name: 'The wedding room', says: 'Nobody has it. She has it aired every week. The bed has two sides, and on the headboard there is carved on the left “The toll was fair”, and on the right “It was not”. The hand is the same as on the marriage contract.', price: 8, quiet: true, when: [{ bond: 'gou', of: 2 }] },
      ],
      book: [
        '“Bed good. Egg good. Asked whose it was, and was three hours getting away.”',
        '“I came to collect a debt from the west bank. The west bank says that it is the east bank’s. I have been here for nine days. The soup is excellent.”',
        '“We came down from the Pang yard, all thirty-four of us, for the feast. We were asked to form up on the other side of the room.”',
        '“To whoever has the bed by the stove after me: it is not a ghost. It is the hen.”',
        '“Slept on the chalk line, so as to give no offence. Have offended both.”',
        '“I had a letter for here with no name on it, only ‘the one who is always right’. I left it on the counter. By the evening it had been opened by eleven people. Xin, retired.”',
      ],
    }],
    supplies: [{
      id: `${Q}.store`, place: Q, name: 'The shed that belongs to both',
      says: 'There are two lists on the wall, one from each bank, and they are the same list. Nobody has remarked on it. “Whatever comes in goes on the scales in the middle,” says Ke Fugui, “and then we each write down that we had the larger half.”',
      wants: [
        { goods: [['stream_minnow', 12]], says: 'It is fish that they want, small ones, for the smoking. “For both sides,” says Ke Fugui. “You need not say so over there.”' },
        { goods: [['iron_parts', 8]], says: 'Nails, hinges, a new hook for the ferry chain. “And she might have some of the hooks,” he says to the wall.' },
        { goods: [['spirit_rice', 20]], says: 'Rice, for the autumn. They have had one harvest supper since the shed was built, by mistake, and are preparing for another.' },
        { goods: [['twisted_rope', 10], ['boat_pitch', 6]], says: 'The ferry wants a new rope. They have both offered to pay for all of it, and it is becoming ugly.' },
      ],
      ranks: ['Somebody’s cousin', 'Everybody’s cousin', 'Asked to the wedding'],
      thanks: [
        'Ke Fugui writes you into the book as somebody’s cousin. “It is easier,” he says. “Otherwise they will ask me which side you are for.”',
        'They have put up a peg for your coat, exactly in the middle of the back wall. It took two people with a string.',
        'There is no wedding. There is nobody who is getting married. But should there ever be one, they say, both of them, and do not look at each other, then you are to come.',
      ],
    }],
    tasks: [
      {
        id: `${Q}.shed`, title: 'Two lists on one wall', land: L, when: { hours: [8, 20], done: [`${Q}.quarrel`] },
        asks: ['Each bank stores its own nails, its own rope and its own salt, and in the spring each has too much of one and none of the others. “Somebody has suggested a shed,” says Ke Fugui. “One. I do not say who.” It was he. “It would want a stranger to bring the first plank. Then neither of us has begun.”'],
        parts: [
          { is: 'give', says: 'Something to build with.', gives: [[{ itemId: 'boat_plank', qty: 4 }], [{ itemId: 'ironwood', qty: 5 }], [{ itemId: 'spirit_wood', qty: 12 }]] },
          { is: 'choose', says: 'By the evening it has got four posts and a crowd. There is only one question left, and it is where the door is to be.', options: [
            { id: 'two', label: 'One on each side', says: '“And which of them is the front?” somebody asks. There is a long silence. Then two people go off to fetch paint.' },
            { id: 'river', label: 'Towards the river', says: 'So nobody can get in but by the ferry. Shui Ada sits down on a coil of rope. He says that he has never been in the middle of anything before that was not wet.' },
            { id: 'none', label: 'No door, and no walls', says: '“Then anybody could just walk in,” says the west bank. “From either side,” says the east bank. They think it over. They leave the walls off.' },
          ] },
        ],
        end: 'The first thing to be put into it is a barrel of nails from the west, and the second is a coat, from the east, laid on the barrel. Next morning there is a hook.',
      },
      {
        id: `${Q}.post`, title: 'A hand’s breadth', land: L, when: { every: { days: 10, on: 6 }, hours: [9, 17] },
        asks: ['A man has brought a fence post into the inn as a witness. Another man has not brought it, and says that this was to be expected. The post stood in one place, and now it stands in another, and the difference is one hand. “Go and look,” says Gou Dazhen. “Everybody else has only talked about it.”'],
        parts: [
          { is: 'marks', says: 'Hear them both, and look at the hole.', marks: [
            at('plaintiff', '“My grandfather set that post,” says the man with the post. “He said: this is where I end.”'),
            at('defendant', '“It was rotten,” says the man without it. “I put in a new one. I used my own wood. I thought that he would say something. He did.”'),
            at('hole', 'There are two holes, a hand apart. The old one is full of water. In a wet year no post would stand in it for a month, and it has been wet since the spring.'),
            at('path', 'From one of the two doors to the other goes a path, trodden as hard as a floor. It ends at the fence. There is grass on it that is about as old as this quarrel.'),
          ] },
          { is: 'choose', says: 'They have both stopped talking, which people say has not happened since the harvest.', options: [
            { id: 'back', label: 'Put it back where it stood', says: 'It goes back into the old hole. Within a week it is leaning. The two of them come out every morning, from two doors, to hold it up.' },
            { id: 'new', label: 'Leave it, and thank him for the wood', says: 'The man with the post says it as one swallows a pill. “Thank you for the wood.” The other one goes the colour of a brick. “It was only lying about,” he says. It had been meant for his own roof.' },
            { id: 'gate', label: 'Hang a gate between the two holes', says: 'It is a hand wider than it need be. That is his grandfather’s hand, they agree. In the evening somebody goes through it with a covered dish, to try the hinge.' },
          ] },
        ],
      },
      {
        id: `${Q}.next`, title: 'What it is really about', land: L, again: true, pay: { itemId: 'steamed_spirit_rice' }, when: { every: { days: 10, on: 6 }, hours: [9, 17], done: [`${Q}.post`] },
        asks: ['“Next!” calls Gou Dazhen. Two people come in and stand in front of the stool, and begin at the same moment. It is about a bucket. “It is never about the bucket,” says Shui Ada in your ear.'],
        parts: [{ is: 'guess', says: 'What does one of them want the other to say?', tries: 2, wrong: 'They both look at you kindly, and go on about the bucket.', among: [
          { id: 'sorry', label: '“I am sorry.”', tell: '“And I do not even want it back,” says the one with the red nose, for the third time. “I only want to know whether he knows that it was mine.”' },
          { id: 'thanks', label: '“Thank you.”', tell: '“Seven winters I have cleared that path,” says the taller one. “I do not mention it. I have not mentioned it for seven winters.”' },
          { id: 'come', label: '“You ought to have come to us.”', tell: '“He might have asked anybody,” she says. “Anybody. He went all the way over to the smith. I live next door.”' },
          { id: 'miss', label: '“It is dull without you.”', tell: 'They sat side by side in the ferry for thirty years, it turns out. Since the bucket one of them goes an hour earlier. Both say that it is a much better hour.' },
          { id: 'afraid', label: '“I was frightened.”', tell: '“The child was halfway down the well,” he says, “and she is shouting at me about a bucket.” The bucket, it seems, was what the child was sitting in.' },
          { id: 'right', label: '“You were right.”', tell: '“I said so at the time,” says the old man. “I said it, and it is written down, and there are witnesses, and I would like it to be read out again.”' },
        ] }],
        end: 'It is said. It is said so quietly that Gou Dazhen has to ask for it again, for the book. Then there is some coughing, and somebody orders two of whatever that was.',
        later: {
          asks: ['“Next!” calls Gou Dazhen. It is about a ladder this time, or a goose. People have started coming from as far as Last Well. “You get a better class of quarrel here,” one of them tells you.'],
          ends: [
            'They leave together, and can be heard starting on something else before they are at the door.',
            'Gou Dazhen writes it in the book, and blots it. “Settled,” she says. She sounds a little sad about it.',
            'It is said. The other one says that he did not hear it. He heard it perfectly well. He would like to have it twice.',
          ],
        },
      },
    ],
  },

  // ---- 319. The Pang Drill Yard
  {
    id: P,
    people: {
      jinhua: {
        offers: [`${P}.form`, `${P}.hold`],
        works: [{ is: 'spar', ladder: `${P}.ring`, when: [did(`${P}.dawn`)] }],
        lines: [{ says: 'The guest holds the left. I have had it written on the wall. Do not let it go to your feet.', when: [{ course: `${P}.hold`, tier: 3 }] }],
        asks: [{ id: 'whole', ask: 'Ask what the drill is for', says: '“Forward, so that they stop. Kneel, so that the second rank can see. Turn, because by then they are behind you,” says Pang Jinhua. “Close, and back. It is a whole battle. It takes forty breaths, and at the end of it everybody is standing where he was, and nobody has been hurt. I have never understood why they did not do it like that.”', when: [did(`${P}.dawn`)] }],
      },
      jiulao: {
        asks: [
          { id: 'nine', ask: 'Tell him about the ninth stone', says: '“Eight hold, and the ninth lets go,” says Pang Jiulao, and shuts his eyes. “We had that. We had a ninth man. He stood at the end of the line with nothing in his hands, and when he sat down everybody knew that they might go home. They shot him first. That is why we are still here.”', when: [{ knows: 'soulValley:ninefoldArrayField.ninefold' }] },
          { id: 'day', ask: 'Tell him how the day went, by the rows', says: 'He wants to hear it twice. “The cooks,” says Pang Jiulao. “The cooks stood up? Nobody ever told us that.” After a while he calls to the kitchen, and a man with flour on his hands puts his head out. “You are in the front rank tomorrow,” says Pang Jiulao.', when: [{ knows: `${G}.day` }] },
        ],
      },
      daoshan: { asks: [{ id: 'relief', ask: 'Give him the sentry’s board from the gorge', says: '“Nothing to report,” he reads. “Nothing to report. Nothing to report. Dog has had puppies.” He turns it over. He is looking for an end, and it has none. “They did hold until relieved,” says Pang Daoshan. He goes and stands in front of the wall of names, and after some time he begins to fill in dashes.', when: [did(`${D}.post`)] }] },
      xiaoyi: { lines: [{ says: 'I am the first in the ring. That is because I am the smallest. It is a position of trust.', when: [{ rung: `${P}.ring`, of: 1 }] }] },
    },
    things: {
      names: { text: [
        { says: ['It is the roll of the left wing, man by man. Below it a strip of new wood has been put up: GUESTS WHO HELD. There is one name on it, and it is yours, and after it stands a small dash.', '“For when you go,” says somebody behind you, “and for when you come back.”'], when: [{ course: `${P}.hold`, tier: 3 }] },
      ] },
      armoury: { works: [{ is: 'bench', craft: 'forging', label: 'Help to keep the spears up' }] },
    },
    newPeople: [{
      id: 'shuihua', by: 'armoury', name: 'Pang Shuihua', who: 'She teaches the school. There is a shield on the wall, and she writes on it with chalk.', look: 'staffFemale', hours: [8, 18],
      lines: [
        { says: 'Sit at the back, please. If you are taller than the table you have to help with the sums.' },
        { says: 'We are doing the hill today. If there are ninety men on a hill, and food for four days, how many days have they got? You would not believe how many children say seven.', when: [{ met: 'shuihua', days: 2 }] },
      ],
      asks: [
        { id: 'many', ask: 'Ask how one fights against many', says: 'She draws a circle on the shield, and nine crosses. “You are not fighting nine. You are fighting two, and seven are waiting for their turn. Move so that it is always the same two. If one of the seven gets impatient, he will run into one of the two. That is where the word ‘many’ comes to an end.”' },
        { id: 'line', ask: 'Ask how a line is broken', says: '“At the end, never in the middle,” says Pang Shuihua. “In the middle everybody has a neighbour on both sides. At the end is a man who has one. So we put the best at the end, and we tell him that it is an honour, and it is not even a lie.”' },
        { id: 'run', ask: 'Ask when one ought to run', says: '“Early,” she says, “or not at all. That is the first lesson, and the parents always want me to leave it out.” She draws an arrow, and it goes right off the edge of the shield.', when: [{ met: 'shuihua', days: 2 }] },
        { id: 'general', ask: 'Ask about the general on the mound', says: '“He fights that day again every night, with whoever happens to be there,” she says. “So he always opens with what he opened with then: everything, on the left. If you know that, you are one stroke ahead of him. After that he is a good deal better than you.”', when: [{ rung: `${P}.ring`, of: 2 }] },
      ],
    }],
    newThings: [
      {
        id: 'slate', by: 'names', name: 'The board by the gong', use: 'Read who is ahead', works: [{ is: 'records', courses: [`${P}.form`, `${P}.hold`] }],
        text: [{ says: ['It is a door, laid on two trestles, and the names are in chalk. Those who have died are still on it. If they are beaten somebody goes and tells them.'] }],
      },
    ],
    changed: [{ id: 'guestStrip', when: [{ course: `${P}.hold`, tier: 3 }], model: 'wtNoticeBoard', by: 'names' }],
    ladders: [{
      id: `${P}.ring`, place: P, name: 'The ring behind the armoury',
      says: 'It is a circle of trodden earth, with a bench round it for the family. There are blunt spears and a bucket. “We go in order,” says Pang Jinhua. “We do everything in order. You begin at the bottom, and he has been looking forward to it since breakfast.”',
      rungs: [
        { name: 'Pang Xiaoyi', who: 'Nearly seven', edge: 0.7, right: 'patience', tell: 'He is running at you already. She has not said “begin” yet. The spear is twice as long as he is, and the front half of it is going somewhere else.', wins: 'You step aside, and he goes past, and sits down in the cabbages. “Again!” he shouts. The whole bench claps, and none of it is for you.', loses: 'He has got you behind the knee. He is so surprised that he forgets to stop. “I won!” he tells everybody, one at a time, by name.' },
        { name: 'Pang Dayong', who: 'He bakes for thirty-four people', edge: 0.95, right: 'speed', tell: 'He plants his feet as if he were going to knead something. He is as broad as a door. He breathes in before he strikes, and it takes him a long time.', wins: 'You have been and gone while he was still breathing in. “Yes,” he says. “My wife tells me that too.”', loses: 'It was one blow, and it came from above, like a sack from a cart. He helps you up with a hand that smells of sesame.', gives: { item: 'steamed_spirit_rice' } },
        { name: 'Pang Shuihua', who: 'She teaches the school', edge: 1.1, right: 'force', tell: 'She has drawn her foot along the ground and made a line. Her spear goes left, right, left, very prettily, and never quite at you. She is keeping you busy.', wins: 'You walk straight through all of it, and there was nothing behind it. “Good,” she says. “Most people stop to admire the handwriting.”', loses: 'You have parried eleven thrusts, and not one of them was meant. The twelfth was. “What have we learned?” says Pang Shuihua.', gives: { body: true } },
        { name: 'Pang Daoshan', who: 'The head of the family', edge: 1.2, right: 'guard', tell: 'He is putting everything into it. He has not slept again, one sees that, and he would like somebody to hit. He is very strong, and he will be tired in forty breaths.', wins: 'You let it all go by over your shield, until there is no more. He leans on his spear, and then he begins to laugh. “I needed that,” says Pang Daoshan.', loses: 'You wanted to answer him, and there was no gap to put an answer in. “I am so sorry,” he says, with his foot on your spear.' },
        { name: 'Pang Jinhua', who: 'She calls the drill', edge: 1.3, right: 'patience', tell: 'She stands quite still, in the first position. She knows the whole drill by heart, forwards, and if you do nothing at all she will have to begin it.', wins: 'Forward. Kneel. Turn. On the turn she looks down at her feet. It is for less than a blink, and it is the first time in thirty years. Nobody on the bench says a word.', loses: 'Forward, kneel, turn, close. You are lying on your back. “You moved first,” says Pang Jinhua. “They always move first.”', gives: { art: 'cat_qiang_coilingReedSpear' } },
      ],
      top: '“Then you had better call it tomorrow,” says Pang Jinhua, and holds out the stick with which she beats time. She takes it back again at once. She only wanted to see whether you would reach for it.',
    }],
    tasks: [
      {
        id: `${P}.form`, title: 'The whole drill, by yourself', land: L, again: true, when: { done: [`${P}.dawn`] },
        asks: ['“In the line the others carry you,” says Pang Jinhua. “Now do it with nobody beside you. All of it, twice through. I shall beat time, and you move on the beat, and not before it and not after it.” She has a stick and an old shield. The first stroke counts.'],
        course: { by: 'marks', hand: 'tap', tiers: [{ name: 'Has two feet', marks: 3 }, { name: 'In step', marks: 6, gives: { body: true } }, { name: 'Ahead of the porridge', marks: 9 }, { name: 'Both times through', marks: 12, gives: { item: 'wine_plum_three' } }] },
        parts: [{ is: 'marks', inOrder: true, holding: 'spear', marks: marks('stand1', 'forward1', 'kneel1', 'turn1', 'close1', 'back1', 'stand2', 'forward2', 'kneel2', 'turn2', 'close2', 'back2'), spoilt: { beat: 'You were kneeling, and she was at “turn”. The stick stops. In the quiet a small voice says, with great satisfaction: “That is where I always go wrong, too.”' } }],
        end: '“And stand,” says Pang Jinhua. She has been watching your feet, and not hers.',
      },
      {
        id: `${P}.hold`, title: 'Hold the left', land: L, again: true, when: { done: [`${P}.dawn`] },
        asks: ['Eight of them line up opposite with their shields together, and there is one of you, and a rope laid on the ground behind your heels. “You are the end of the line,” says Pang Jinhua. “They are going to lean on you. Nobody has to win. You have only got to be there.”'],
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'Was there', marks: 2 }, { name: 'Is still there', marks: 4 }, { name: 'Holds the left', marks: 6, gives: { body: true } }, { name: 'Until relieved', marks: 8, gives: { insight: 'shield' } }] },
        parts: [{ is: 'marks', inOrder: true, holding: 'shield', marks: [
          { id: 'push1' }, { id: 'push2', after: 4 }, { id: 'push3', after: 5, says: '“Do not push back,” calls Pang Shuihua. “Lean. A wall does not push.”' }, { id: 'push4', after: 5 }, { id: 'push5', after: 6, says: 'It is no longer eight people. It is one thing with sixteen feet, and it is breathing.' }, { id: 'push6', after: 6 }, { id: 'push7', after: 7, says: 'Pang Jiulao has stood up. Nobody has seen him stand since the spring.' }, { id: 'push8', after: 8 },
        ], spoilt: { rope: 'Your heel is over the rope. “Down!” calls Pang Jinhua, and all eight of them stop at once and help you up. It is a very friendly way to lose.' } }],
        end: 'The gong. All eight of them let go at the same moment, and you fall on your face, and they knew that you would.',
      },
    ],
  },

  // ---- 320. Pickers' Row
  {
    id: R,
    people: {
      ren: {
        works: [{ is: 'judge', eye: `${R}.finds`, label: 'Say what can still be done with it', when: [did(`${R}.mud`)] }],
        asks: [
          { id: 'bog', ask: 'Tell her about iron out of a bog', says: '“Thirty years, if you leave it some,” says Old Ren. She looks along the street, at the holes, and the holes behind the holes. “We have not left it any,” she says. Next morning one of the nephews is filling something in. He does not know why either.', when: [{ knows: 'blackwindMarsh:bogIronDiggings.bogIron' }] },
          { id: 'awake', ask: 'Ask what she does with one that is awake', says: '“It goes to the Order,” says Old Ren, “at night, in a basket, with a cloth over it. I ring, and I run. I am seventy-four. They could catch me if they liked. Last time there was a bun on the step.”', when: [{ eye: `${R}.finds`, of: 1 }] },
        ],
        lines: [{ says: 'Her great-granddaughter came by. She had her hair up in it. She did not buy anything. She only wanted us to see it.', when: [chose(`${R}.comb`, 'well')] }],
      },
    },
    things: {
      shelf: {
        offers: [`${R}.comb`],
        text: [{ says: ['A flute stopped with earth. Half a pair of scissors. A cup, whole, with a thumbprint fired into the clay.', 'There is a gap where the comb lay. Nobody has moved the other things up.'], when: [did(`${R}.comb`)] }],
      },
    },
    newPeople: [{
      id: 'luo', by: 'pit', name: 'Straightener Luo', who: 'She mends what is worth it, and says so when it is not.', look: 'washerwoman', hours: [8, 20],
      works: [{ is: 'order', maker: `${R}.mend` }],
      lines: [
        { says: 'Bent I can do. Broken I can do. Sorry for itself I cannot do, that goes to the old lady.' },
        { says: 'You bring your own iron. That is right. I do not put anything from out there into something that somebody is going to use again. It would not be fair to either of them.', when: [{ met: 'luo', days: 2 }] },
      ],
      asks: [{ id: 'own', ask: 'Ask whether she sells what she finds', says: '“I do not find anything,” says Straightener Luo. “I had a brother who found things. One evening he found something with our name on it. We had never known that there had been any of us here. Since then I only mend.”', when: [{ met: 'luo', days: 2 }] }],
    }],
    makers: [{
      id: `${R}.mend`, place: R, who: 'luo', name: 'Straightener Luo’s anvil',
      says: 'It is a piece of rail on a tree stump. She works with new iron for the edge and old patience for the rest. “You bring it, I beat it,” she says. “What comes out of the field stays out of it.”',
      makes: [
        { what: 'iron_parts', n: 6, uses: [['iron_ore', 4]], hours: 1 },
        { what: 'ash_shaft_spear', n: 1, uses: [['iron_ingot', 1], ['spirit_wood', 3]], hours: 4 },
        { what: 'iron_sword', n: 1, uses: [['iron_ingot', 1], ['wolf_pelt', 1]], hours: 4 },
        { what: 'iron_pickaxe', n: 1, uses: [['iron_ingot', 1], ['ironwood', 1]], hours: 6, bond: 1 },
      ],
      done: 'She lays it across two fingers, and it stays there. “There,” says Straightener Luo. “It has forgotten all about it.”',
    }],
    eyes: [{
      id: `${R}.finds`, place: R, name: 'On the assay table', skill: 'forging',
      says: '“There are only four sorts,” says Old Ren. “What can be mended, what cannot, what was made last winter by somebody’s cousin, and what is still awake. The first three are business. Do not touch it. Look at it.”',
      answers: [{ id: 'mend', label: 'It can be mended' }, { id: 'gone', label: 'It is past mending' }, { id: 'false', label: 'It was made last winter' }, { id: 'awake', label: 'It is still awake' }],
      lots: [
        { id: 'bend', says: 'A spearhead, bent like a finger. The rust comes off under a thumbnail, and it is bright beneath.', right: 'mend', why: 'The rust has only been on the outside. It wants a fire and somebody with patience.' },
        { id: 'flake', says: 'A helmet, whole and handsome. When it is put down on the table, a ring of brown powder is left round it.', right: 'gone', why: 'There is no iron left in it. It is only standing there out of habit.' },
        { id: 'even', says: 'A dagger. It is rusty all over, to exactly the same depth, and so are the rivets.', right: 'false', why: 'Rust has favourites. That one was laid in vinegar on washing day.' },
        { id: 'warm', says: 'A gauntlet. It is a cold morning, and all the other iron has dew on it.', right: 'awake', why: 'It is warm. Somebody has not let go yet.' },
        { id: 'lean', says: 'A short sword. You lay it with the point to the wall, and turn round to get the lamp. The point is towards the door.', right: 'awake', why: 'It has heard somebody in the street. It goes to the Order tonight, under a cloth.' },
        { id: 'strap', says: 'A shield with the strap torn out. The wood sounds the same wherever you knock on it.', right: 'mend', why: 'The same everywhere means that there is no hollow in it. It is an evening’s work and a piece of leather.' },
        { id: 'worm', says: 'A lance, as straight as the day it was turned. It is as light as a reed, and there are pinholes along one side.', right: 'gone', why: 'The worms have eaten it, and been too polite to touch the varnish.' },
        { id: 'name', says: 'A belt plate with a hero’s name on it in large letters. He was born, if you remember rightly, two hundred years after the battle.', right: 'false', why: 'The nephew who made it cannot remember rightly. He is very hurt.' },
        { id: 'edge', says: 'A sword with nine notches. Between the notches the edge still catches on a hair.', right: 'mend', why: 'Good steel, badly used. It could be a very good short one.' },
        { id: 'crack', says: 'A mace. It rings, but the ring has a buzz in it, like a fly in a cup.', right: 'gone', why: 'That is a crack, and it goes all the way through. The next blow would be its last, and probably the holder’s.' },
        { id: 'hum', says: 'An arrowhead, no longer than a finger. The water in Old Ren’s cup has got rings in it, and nobody has touched the table.', right: 'awake', why: 'Very small, and very angry. She has moved her cup.' },
        { id: 'mud', says: 'A stirrup, thick with red mud. The mud is red on the outside, and inside, where it is still damp, it is brown.', right: 'false', why: 'Garden earth with brick dust over it. There is even half a radish seed in it.' },
      ],
      ranks: ['Somebody’s nephew', 'The old lady’s nephew', 'Is shown things before they are washed'],
      gives: [{ skill: 'forging' }, { item: 'copper_ingot' }],
    }],
    tasks: [{
      id: `${R}.comb`, title: 'A comb with four teeth', land: L, when: { done: [`${R}.hands`, `${R}.mud`] }, givesBy: { well: { karma: 1 }, sell: { karma: -1 } },
      asks: ['It has been on the shelf for a year. Mr Yan has offered twice for it. “It is nothing,” says Old Ren. “It has four teeth.” But on the back, where a thumb would lie, there is a carp, and it was cut by somebody who had seen one. “I should like to know who has the other half of the story,” she says.'],
      parts: [
        { is: 'marks', says: 'Ask those who would know.', marks: [
          at('recordHouse', '“A carp,” says Lu Shuzhen. “Wait.” She is a long time up the ladder. “‘In his left hand, half a comb. Hill army.’ We buried that half with him.”'),
          at('luo', '“It was not broken,” says Straightener Luo. “It was sawn. Down the middle, and the edges were polished. That is what people do who mean to put it together again.”'),
          at('oldWell', 'At Last Well a girl is drawing water. She has a scarf, with a carp worked on it, and the carp has the same silly eye. “That is how we do them,” she says. “My great-grandmother did. Why?”'),
        ] },
        { is: 'choose', says: 'It weighs nothing at all. What is to become of it?', options: [
          { id: 'well', label: 'Give it to the girl at the well', says: 'She does not say anything. She takes off the scarf, and puts the comb in her hair, and it has four teeth and it holds. She goes home without the bucket.' },
          { id: 'order', label: 'Let it be laid beside the other half', says: 'Two bearers go out with a lantern. They do not take the stone up. They push it in at the side with a long spoon that has been made for it. It would seem that this has come up before.' },
          { id: 'sell', label: 'Let Mr Yan have it', says: 'He pays well. He asks you what the fish is supposed to mean. You could tell him, and you do. He looks at the comb, and at the money, and it is too late for either of you to take it back politely.' },
        ] },
      ],
    }],
  },

  // ---- 321. The Sappers' Town
  {
    id: S,
    topics: [{ id: `${S}.props`, place: S, name: 'How a tunnel is held up', says: 'The timber groans first. As long as it groans it is working. When it stops, leave.' }],
    things: {
      chapel: { works: [{ is: 'dwell', ground: `${S}.chapel` }] },
      duty: { offers: [`${S}.maps`], text: [{ says: ['The plain peg is out of the row. It is in a box in the record house now, on a slip of paper, with a name beside it. In the hole where it was somebody has put a boat and an arrow, tied together with a thread.'], when: [did(`${C}.missing`)] }] },
      lids: { text: [{ says: ['They are the same size and the same stone. There is a scratch on the left one now, from your boots. Whoever did this would not have been pleased.'], when: [{ course: `${S}.dark`, tier: 1 }] }] },
    },
    newThings: [
      { id: 'timber', by: 'drumStand', name: 'The timber store', use: 'Look at the props', offers: [`${S}.prop`, `${S}.dark`], works: [{ is: 'records', courses: [`${S}.dark`] }], hidden: { until: [did(`${S}.drum`)] }, text: [{ says: ['Props, cut to length, stand along the wall by size. Over them is painted: IF IT TALKS, STAY. IF IT STOPS, GO. It is in arrow lettering, and a boat has been drawn underneath, by way of a signature.', 'A string runs from here into the dark, at the height of a hand. There are twelve knots in it. Somebody has cut it off after the first.'] }] },
      { id: 'bunks', by: 'duty', name: 'The bunk room', use: 'Look at the beds', hidden: { until: [did(`${S}.drum`)] }, text: [{ says: ['Bunks, three high, down both sides, boats on the left and arrows on the right, for as far as the fourth. After that they have simply been filled up as people came off duty.', 'On the lowest somebody has written on the slats above him, where only he could read it: “He snores, but he is alive.”'] }] },
      { id: 'bake', by: 'duty', name: 'The bakehouse', use: 'Look into the oven', works: [{ is: 'bench', craft: 'cuisine', label: 'Light the oven' }], hidden: { until: [did(`${S}.drum`)] }, text: [{ says: ['The chimney goes up inside a hollow tree, so that nobody above should see smoke. It still draws.', 'There is a paddle with a burnt edge, and a row of loaf tins that were once shoulder plates. They have been scoured until the river badge and the hill badge are equally hard to read.'] }] },
      { id: 'sick', by: 'chapel', name: 'The sick bay', use: 'Read the cards', hidden: { until: [did(`${S}.drum`)] }, text: [{ says: ['Six beds with a card on each. “Foot.” “Foot.” “Cough.” “Foot.” “Homesick, let him peel onions.”', 'On the last it says: “Fell over a prop in the dark. Third time. Take his lamp away from him, he does better without.”'] }] },
      { id: 'lamps', by: 'timber', name: 'The lamp room', use: 'Look at the hooks', hidden: { until: [did(`${S}.drum`)] }, text: [
        { says: ['Forty hooks, and forty lamps, filled, and trimmed. The rule on the door says that the last man out counts them. He has. He has written “40”, and the date.'] },
        { says: ['Forty hooks, and forty lamps, filled and trimmed. You hang the one that you have borrowed beside them for a moment, to see. It is the same lamp. The quartermistress must have had it from somewhere.'], when: [{ lent: `${REST}.lamp` }] },
      ] },
      { id: 'sump', by: 'tally', name: 'The pump at the bottom', use: 'Try the handle', hidden: { until: [did(`${S}.drum`)] }, text: [{ says: ['Two handles, one on each side, so that it can only be worked by two people who face each other. The seats have been padded.', 'You try it by yourself. It goes up, and there it stays, waiting politely for somebody to pull it down.'] }] },
      { id: 'gap', by: 'letters', name: 'The wall that both broke through', use: 'Look at the edges', hidden: { until: [did(`${S}.drum`)] }, text: [
        { says: ['The hole is as high as a man, and it was broken from both sides at once. You can still see it in the marks: the picks on this side go down, and on the other side they go up.', 'In the end somebody rounded off the edge, so that nobody should tear a sleeve on it.'] },
        { says: ['The hole is as high as a man. You have seen the maps now, and you know that it is no accident. Each side had been digging straight at the other’s cough for eleven nights.', 'They could have come out anywhere. They came out here, at the height of each other’s faces.'], when: [did(`${S}.maps`)] },
      ] },
      { id: 'hand', by: 'bunks', name: 'A hand on the wall', use: 'Look where it points', works: [{ is: 'ride', line: `${S}.truck` }], hidden: { until: [{ knows: 'mirageSands:yongsha.underStreets' }], hint: 'Somebody has painted a hand on the wall in chalk, and beside it a foot. The foot points at the floor. You suppose that they were bored.' }, text: [{ says: ['A foot points down, and a hand points out. Whoever painted this had learned to dig under a city, a long way from here.', 'Behind the hand is a door the size of a door in a cupboard, and behind that are rails. There is a truck on them. It has a cushion.'] }] },
    ],
    grounds: [{
      id: `${S}.chapel`, place: S, name: 'Under the road', dao: 'earth', kind: 'pressure',
      says: 'There is a roof of earth over you, as thick as a house is high, and it is resting on eleven sticks of wood. If you are quiet you can feel it thinking about it.',
      depths: [
        { name: 'The weight', hint: 'Sit down. Breathe out first.', minutes: 4, says: 'It is very heavy, and it is not leaning on you. It takes some time to believe that. When you do your shoulders come down by about a finger, and they had been up there for years.' },
        { name: 'The sticks', when: [{ knows: `${S}.props` }], hint: 'You start at every creak. You ought to find out from the timber store what the timber is saying.', minutes: 8, says: 'It creaks, and you are glad. A thing that complains is a thing that is still holding. You go through several people whom you know in this light.' },
        { name: 'The dust', when: [{ realm: 5 }], hint: 'Something goes by overhead, now and then, and you feel it a moment too late.', minutes: 12, says: 'A cart goes over. You have felt it from a long way off, first the horse and then the wheels, and that the left wheel wants greasing. The dust comes down in a line, and you have already moved your knee.' },
        { name: 'The floor', when: [{ realm: 7 }], hint: 'You know what is above. You have not thought yet about what is underneath, and it is a good deal more.', minutes: 18, says: 'All this time you have been minding the roof. You sit on what holds up the roof, and the road, and the hill, and both armies. It has never once been thanked. You lay your hand flat on it.' },
      ],
    }],
    rides: [{
      id: `${S}.truck`, place: S, name: 'The truck behind the hand', by: 'cart', fare: 0,
      says: 'A low truck on wooden rails, with a rope that one hauls oneself along by. It goes slightly downhill, in both directions, as far as you can make out. On the front there is a small carved prow, and on the back a few feathers, as on an arrow.',
      stops: [{ place: IRON, name: 'As far as the rails go', when: [{ course: `${S}.dark`, tier: 2 }], shut: 'The rails go off into the dark, and there are turnings. You had better know your way about down here first, without a lamp.' }],
      talk: [
        'Something cold drips on your neck at exactly the same place as on everybody else’s. There is a dent in the cushion where they all moved over.',
        'Every so often a word goes by on the wall. DUCK. Then: DUCK. Then: TOLD YOU.',
        'It gets warmer, and there is a smell of iron, and then you are looking up at the soles of somebody’s boots.',
        'On one of the props sits a cricket, and you hear it get louder, and go past, and get quieter. It never lost a beat.',
      ],
    }],
    tasks: [
      {
        id: `${S}.prop`, title: 'The one that has stopped talking', land: L, gives: { topic: `${S}.props` }, when: { done: [`${S}.drum`] },
        asks: ['Beyond the timber store the passage is held up by six props. They creak, one after another, like old men on a bench. It says on the wall what that means. You put your ear to each of them before you go under.'],
        parts: [{ is: 'guess', says: 'Which of them has to be changed before anybody goes any further?', tries: 1, wrong: 'You put the new prop beside a perfectly good one. There is a sound behind you like somebody laying down a book, and a barrow of earth lies in the passage. Nobody was under it. Come back when the dust has settled.', among: [
          { id: 'first', label: 'The first, by the store', tell: 'Five of them creak when you lean on the wall. The one next to the store says nothing. It is the only one that has a coat hook in it, and the hook has begun to hang down.' },
          { id: 'second', label: 'The second, with the notch', tell: 'You breathe out, and five of them answer. The one with the notch in it does not. There is fresh yellow dust in the notch.' },
          { id: 'third', label: 'The third, that is a mast', tell: 'One of them was a mast once, and still has a ring on it. The rest groan. The ring hangs perfectly still, and so does everything else about it.' },
          { id: 'fourth', label: 'The fourth, with the arrow', tell: 'Somebody has cut an arrow into one of them, pointing up. All the others are grumbling. When you lay your hand on the arrow it is like laying it on a table.' },
          { id: 'fifth', label: 'The fifth, behind the bucket', tell: 'There is a bucket in front of one of them, and the water in it does not tremble when the others creak. You move the bucket. The prop behind it has gone quiet, and is a little bent.' },
          { id: 'sixth', label: 'The sixth, at the turning', tell: 'At the turning it ought to groan the loudest, for it holds up two roofs. It is as quiet as a guest who has said the wrong thing.' },
        ] }],
        end: 'You knock the new one in beside it. For a breath there is nothing. Then it takes the weight, and says “crrrk”, and all the others say it too, along the whole passage, as if somebody had come back to the table.',
      },
      {
        id: `${S}.dark`, title: 'Twelve knots without a lamp', land: L, again: true, when: { done: [`${S}.prop`] },
        asks: [
          'Whoever dug here had to be able to find his way out with the lamps blown out. They practised it. You go through all twelve rooms with your lamp shut, and tell where you are by your hands, your feet and your nose.',
          'If you do not know where you are, open the lamp. That is no disgrace. You have come as far as you have come.',
        ],
        course: { by: 'marks', tiers: [{ name: 'Knows the way to supper', marks: 4 }, { name: 'Could be sent for water', marks: 7, gives: { item: 'wooden_parts' } }, { name: 'Needs no lamp', marks: 10, gives: { insight: 'darkness' } }, { name: 'One of the town', marks: 12, gives: { item: 'glyph_eye_1' } }] },
        parts: [{ is: 'marks', inOrder: true, holding: 'shutLamp', marks: [
          at('timber', 'Resin. The props stand on your left, from short to long. You go along them like a stick along a fence.'),
          at('lamps', 'Oil. If you hold up your hand, it touches a hook, and the hook next to it, forty times.'),
          at('drum', 'The floor hums a little here. The drum stands on it, and has heard you.'),
          at('mess', 'You can feel the table before you touch it. The echo of your steps has got a corner in it. This is supper.'),
          at('bake', 'It is still a trifle warm to the left, which it cannot be. Your nose says bread. It is a thousand years old, and it is bread.'),
          at('bunks', 'Straw, and a very low ceiling, and then a very low ceiling again. That was your forehead.'),
          at('tally', 'Your fingers are counting. Five, and five, and five. Ho was ahead by three games.'),
          at('sump', 'Water, down on the right, a long way. The rail is there. It has been worn round by hands on both sides.'),
          at('letters', 'Paper has a smell of its own, dry and a little sweet. Walk softly here, somebody is reading.'),
          at('gap', 'There is a draught on both your cheeks at once. This is the wall. Lift your feet.'),
          at('sick', 'Onions. Somebody has been peeling a great many onions.'),
          at('chapel', 'And then nothing at all: no smell and no draught, and your steps stop coming back. You have arrived. Sit down.'),
        ], spoilt: { lamp: 'You have opened the lamp. The room jumps back to where it was all the time, one step to the left of where you had thought.' } }],
        end: 'You open the lamp in the chapel. It is a great deal too bright, and the two altars look as if you had woken them up.',
      },
      {
        id: `${S}.maps`, title: 'Under the short leg', land: L, gives: { insight: 'earth' }, when: { done: [`${S}.pegs`] },
        asks: ['One of the two tables in the mess hall stands on three folded maps, so that it should not rock. You put a piece of wood there instead, and unfold them. Two are arrow maps, and one has boats on it. All three are of this place, and no two of them agree.'],
        parts: [
          { is: 'marks', says: 'Lay each of them against the walls that it shows.', marks: [
            at('arrowOld', 'The first shows one tunnel, dead straight, going for the river camp. At the end is a cross, and beside it: “Powder here.”'),
            at('boat', 'The boat map comes from the other side. It bends. At the place where it bends it says: “Cough heard. Went towards it.”'),
            at('arrowNew', 'The third is the arrow map again, eleven days on. The cross has been scratched out. The tunnel has a bend in it now as well.'),
          ] },
          { is: 'solve', says: 'Now put it together, as it happened.', right: ['powder', 'cough', 'turn', 'ginger', 'table'], wrong: 'Then they would have been friends before they had heard each other. You turn the maps round.', turns: [
            { id: 'ginger', label: 'Somebody leaves ginger' }, { id: 'table', label: 'They push two tables together' }, { id: 'powder', label: 'The hill digs, to blow them up' }, { id: 'turn', label: 'Both turn towards the sound' }, { id: 'cough', label: 'Somebody has a cold' },
          ] },
        ],
        end: 'You fold them up as they were and put them back. The table has begun to rock. It is used to them.',
      },
    ],
  },

  // ---- 322. The Parley Table
  {
    id: T,
    people: {
      river: {
        asks: [
          { id: 'hands', ask: 'Tell him about the kettle', says: '“It was not on,” says the river general. He says it slowly. “The kettle was not on. And I sat there and thought, he wants me to see how cold he can be.” He looks across at the other. “One word about firewood,” he says. “We had a whole boat full.”', when: [did(`${T}.proof`)] },
          { id: 'sick', ask: 'Ask how the crossing was', says: '“Smooth,” says the river general at once. Then he looks to see whether the other is listening, and leans over to you. “I had a bucket,” he says.', when: [{ knows: `${G}.day` }] },
        ],
        lines: [{ says: 'He has laid out a cup for me, and one for the moon. He has never mentioned the moon before. We are getting quite reckless.', when: [{ event: 'oneCake' }, did(`${T}.message`)] }],
      },
      hill: {
        asks: [
          { id: 'boats', ask: 'Tell him about the boats', says: '“They were turned round,” says the hill general. “With the bows to the river, and the bread already in them.” He puts a hand flat on the stone. “From up there one could only see that there were a great many. I counted them. I never thought to look which way they were pointing.”', when: [did(`${T}.proof`)] },
          { id: 'cooks', ask: 'Tell him that the cooks stood up', says: 'He is quiet for so long that you think it has started again from the beginning. “I had told them to go,” he says. “I told them at breakfast. I put it as an order.” Then he says: “What were they called?” You tell him the one whom you know. “Zuo,” says the hill general. “He made a thing with turnips.”', when: [{ knows: `${G}.day` }, did(`${C}.names`)] },
        ],
        lines: [{ says: 'You find us in the middle of supper. It is half of a cake. I have not eaten for a thousand years, and it seems that I still do not care for the yolk.', when: [{ event: 'oneCake' }, did(`${T}.message`)] }],
      },
    },
    things: {
      table: {
        offers: [`${T}.proof`],
        text: [
          { says: ['There are two rings on it, close together, in the middle. Beside them somebody has scratched a line with a spoon, and on it: “Hill: how many fires?” and under that: “River: which way were you facing?”', 'It is your writing. Neither of them has rubbed it out.'], when: [did(`${T}.message`), did(`${T}.proof`)] },
        ],
      },
    },
    newThings: [{
      id: 'boatMarks', by: 'hearths', name: 'Long hollows in the ground', use: 'Look which way they lie',
      text: [
        { says: ['Forty hollows lie side by side in the grass, as long as boats. They were hauled up here so that nobody should steal them. At one end each is deeper than at the other.'] },
        { says: ['Forty hollows, and all of them are deeper at the end that lies away from the river. That is where the load was. One loads a boat at the back if one is about to push off.'], when: [did(`${T}.proof`)] },
      ],
    }],
    tasks: [{
      id: `${T}.proof`, title: 'What neither of them could see', land: L, when: { done: [`${T}.river`, `${T}.hill`] }, keep: 'a charcoal drawing of two camps, seen from above',
      use: { is: 'show', to: `${O}.lu`, says: 'Lu Shuzhen holds the drawing up to the window. She looks at the fires on the one side, and at the boats on the other. “I have read four hundred books about this,” she says, “and every one of them was written on one of the two benches.” She rules a double line round it, and puts it in at the front.' },
      asks: ['You have heard the evening from both benches now. Each of them tells the truth, and it cannot all be true. By day there is nobody here, and the two camps are still lying in the grass, for anybody who cares to go and look.'],
      parts: [
        { is: 'marks', says: 'Look at what is left, on both sides.', marks: [
          at('ash', 'In the north there are two hundred hearths, and thick ash in every one. They were warm, and well fed, and had been here for a month.'),
          at('clean', 'In the south nine have ash in them. The rest were laid with green sticks, and never lit. That is from below, for whoever was counting.'),
          at('kettle', 'By the ninth lies a kettle on its side. The bottom is quite clean. He had it with him at the table, and it was empty, and he hoped that nobody would lift it.'),
          at('boats', 'The hollows of the boats are deepest at the end that lies away from the water. They had been loaded. They meant to go home in the morning.'),
        ] },
        { is: 'choose', says: 'Two people sat here and were both frightened, and both hid it very well. What will you write on the table, for whoever comes after?', options: [
          { id: 'pride', label: '“They were both too proud”', says: 'You write it. It is what everybody says. While you are writing, it seems to you less true with every letter, and by the end you are only being tidy.' },
          { id: 'kind', label: '“They were both being polite”', says: 'You write it. He did not want to say that the tea was cold, and the other did not want to say that he had noticed. It looks very small on so much stone.' },
          { id: 'ask', label: 'Only the two questions', says: 'How many fires? Which way were you facing? You leave room under each for an answer. The next evening you see one of them put a finger on the first, and look up.' },
        ] },
      ],
    }],
  },

  // ---- 323. The Straw Army
  {
    id: A,
    people: {
      gao: {
        offers: [`${A}.thirty`],
        works: [{ is: 'contest', contest: `${A}.match`, when: [did(`${A}.ten`)] }],
        asks: [{ id: 'blue', ask: 'Tell him where the blue straw comes from', says: '“Out of a boat,” says Gao Liang. He sits down on a soldier. “It was packing. A thousand years ago somebody shook out a boat here, and it seeded itself, and it has been coming up ever since.” He is so relieved that he laughs. Then he stops. “That is the straw,” he says. “That is not who stuffs them.”', when: [did(`${B}.blue`)] }],
      },
    },
    things: {
      match: { works: [{ is: 'records', courses: [`${A}.thirty`] }], text: [
        { says: ['THE PANG FAMILY YEARLY MATCH. HOLDER OF THE LADLE:', 'It is the same name all the way down but for one cough. Then the paint is fresh, and it says: “A guest”, and your name, and in brackets: “(she was perfectly well).”'], when: [{ won: `${A}.match` }] },
      ] },
      ranks: { text: [{ says: ['They have each got a face, two dabs of tar and a line. There is one in the second rank who has got yours. It is only the eyebrows. But whoever did it had looked at you closely.'], when: [{ course: `${A}.thirty`, tier: 3 }] }] },
    },
    contests: [{
      id: `${A}.match`, place: A, name: 'The match for the ladle', on: { every: 12, day: 5 }, by: { course: `${A}.thirty` },
      says: 'The Pangs come over the hill in step, with their supper in baskets. Everybody has thirty straw soldiers, a wooden sword and one go. Whoever is fastest keeps the ladle until next time. The ladle has more dents in it than any of the swords.',
      turns: [
        { says: 'The straw is damp this morning, and heavy. In the rack are three swords, and a ladle.', options: [
          { id: 'long', label: 'Take the long sword', by: 2, says: 'It reaches two at once. It also takes twice as long to come back.' },
          { id: 'short', label: 'Take the short one', by: 12, says: 'Damp straw holds on to a long blade. The short one is out again before it has noticed.' },
          { id: 'ladle', label: 'Take the ladle', by: 5, says: 'There is a cheer from the Pangs. It is not a good weapon, but it is a popular one.' },
        ] },
        { says: 'The three ranks stand one behind the other. The third has the sun behind it, and is leaning a little.', options: [
          { id: 'front', label: 'Front to back, as they stand', by: 4, says: 'It is honest work. By the third rank you have the sun in your eyes.' },
          { id: 'weave', label: 'Down one file and up the next', by: 14, says: 'You never have to turn round, and never have to look into the sun for longer than one soldier.' },
          { id: 'last', label: 'The leaning ones first', by: -4, says: 'They fall over at once, towards you, all ten of them.' },
        ] },
      ],
      rivals: [
        { name: 'Pang Xiaoyi', strength: 20, says: 'He talks to each of them before he hits it. He says that it is only fair.' },
        { name: 'Pang Dayong', strength: 38, says: 'He knocks down four at a stroke, and then has to look for the sword.' },
        { name: 'Gao Liang’s mother', strength: 52, says: 'She is only going past to the well. She does ten on the way there and ten on the way back, and would like to know why everybody is standing about.' },
        { name: 'Pang Daoshan', strength: 68, says: 'He has won it once. He did not enjoy it. He has asked his sister eleven times whether her cough is quite gone.' },
        { name: 'Pang Jinhua', strength: 88, says: 'She has slept with the ladle under her pillow for so long that she cannot sleep without it.' },
      ],
      gives: { insight: 'spear' },
      won: 'Pang Jinhua hands you the ladle with both hands, in front of everybody. “It has to be oiled,” she says. “And it pulls a little to the right. And you must not let him have it, whatever he says.” She stands there a moment longer. Then supper is brought, and somebody has to serve it out, and so she gets it back until pudding.',
      placed: 'There is a list on the barn, in chalk, and you are on it, between two Pangs. Both of them tell you that you were in their way.',
      last: 'You are the last. That has its own prize here, and it is that you may sit beside Pang Jiulao, who has been last nineteen times and will tell you about all of them.',
    }],
    tasks: [{
      id: `${A}.thirty`, title: 'Thirty, and none of them twice', land: L, again: true, when: { done: [`${A}.ten`] },
      asks: ['“A hundred is for the wind,” says Gao Liang. “Thirty is for the head.” He has set out three ranks with a gap between them, and hung a rag on nine of the straw men, one to go to after another. “Those are the officers. If the officer goes down, the rest of his lot fall over. I have tied them so.”'],
      course: { by: 'time', tiers: [{ name: 'Good for the crows', within: 60 }, { name: 'Before breakfast', within: 38, gives: { body: true } }, { name: 'As fast as Gao’s mother', within: 26, gives: { item: 'spirit_rice' } }, { name: 'A Pang by courtesy', within: 18, gives: { item: 'wine_plum_ten' } }] },
      parts: [{ is: 'marks', inOrder: true, holding: 'woodenSword', marks: marks('go', 'officer1', 'officer2', 'officer3', 'officer4', 'officer5', 'officer6', 'officer7', 'officer8', 'officer9') }],
      end: 'It rustles, and then thirty of them lie down, a little after you had stopped looking.',
    }],
  },

  // ---- 324. The Washing Stone
  {
    id: W,
    people: {
      she: {
        offers: [`${W}.find`, `${W}.owners`, `${W}.thirteen`],
        lines: [
          { says: 'You have brought me something of somebody’s. Good. Put it down there, and do not tell me where you had it from. The water will say.', when: [did(`${W}.find`)] },
          { says: 'You saw them, then. They are very punctual. I had thought that they would like a different day now and then, but no.', when: [did(`${W}.owners`)] },
        ],
        asks: [{ id: 'thirteen', ask: 'Tell her about Xu Ping', says: 'She does not stop rubbing. “So that is whose it is,” she says. “I have had it for a long time. It has no badge, and no pin holes, and I could not hang it with the one or with the other. I have been putting it back under the stone.” She wrings it out. “You might put up a hook,” says the washerwoman.', when: [did(`${C}.missing`)] }, { id: 'both', ask: 'Ask whether she washes for both sides', says: '“It is water,” she says. “It goes over the one and then over the other, and then it goes away downhill. If you find out at which point it changes sides, come and tell me.”' }],
      },
    },
    things: {
      hooks: { text: [
        { says: ['Eleven hooks are empty, and one is not. On the twelfth hangs a plain shirt, washed so often that you can see the hook through it. It would be about your size.', 'Nobody has said that it is for you. It has simply not been called for.'], when: [did(`${W}.owners`)] },
      ] },
    },
    tasks: [
      {
        id: `${W}.find`, title: 'What the water says', land: L, again: true, when: { hours: [5, 20], done: [`${W}.wash`] },
        asks: ['A mourner has left a bundle, something out of the red ground, stiff as a board. “One thing a day,” says the washerwoman. “Hold it under, and do not rub. Look at what comes out. Then hang it on the hook where it belongs.”'],
        parts: [{ is: 'guess', says: 'The water clouds, and clears. Whose was it?', tries: 2, wrong: 'She takes it off the hook again and puts it back into your hands. “He never in his life sat on a horse,” she says.', among: [
          { id: 'cook', label: 'A cook’s', tell: 'First a little grease comes up, in rings, and then a smell of leeks. The cuffs are burnt, both, on the inside.' },
          { id: 'drummer', label: 'A drummer’s', tell: 'It is small. One sleeve has been let down by three fingers. The front is worn through in one round place, at the height of the belly.' },
          { id: 'rider', label: 'A rider’s', tell: 'Horse hair comes out, a great deal of it, chestnut. The seat has been patched, and patched, and patched.' },
          { id: 'clerk', label: 'A clerk’s', tell: 'The water goes blue. It is ink. In the pocket is a lump that was once a very long list.' },
          { id: 'boatman', label: 'A boatman’s', tell: 'There is a sound like frying. It is sand, fine white sand, running out of every seam. There is none like it within two hundred li.' },
          { id: 'father', label: 'Somebody’s father’s', tell: 'At the shoulder there is a stain that will not come out. It is milk. It is only on the left, where one would hold it.' },
        ] }],
        end: 'You hang it up. It drips for a time and then stops, and begins to move a little, as a shirt does when there is somebody in it.',
        later: {
          asks: ['There is another bundle by the stone. The washerwoman has kept it for you. “Under, and do not rub,” she says.'],
          ends: [
            'You hang it up. By the time that you have dried your hands the hook is empty. She does not seem to think that this wants explaining.',
            '“They are pleased to have the right one,” says the washerwoman. “You would not believe how long some of them have gone about in somebody else’s.”',
            'You hang it up, and she comes over and moves it by one hook. “He does not like to be next to the window,” she says. There is no window.',
          ],
        },
      },
      {
        id: `${W}.thirteen`, title: 'A hook on neither side', land: L, when: { hours: [5, 20], done: [`${W}.owners`, `${C}.missing`] },
        asks: ['Six hooks were put up by one hand, and six by another, and between them is a gap in the wall as wide as a hand, which both of them were careful to leave. The washerwoman has laid a wet shirt over her arm. It has no badge. On the inside of the collar, where a mother would put it, stands: “Xu P.”'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'hammer', marks: [at('gapHook', 'It goes in as if there had always been a hole there. You try to make it look like the sixth, and it comes out like the seventh.'), { id: 'dryShirt', after: 20, says: 'It drips. It stops dripping. You both sit on the warm end of the stone, and look at the path, both ways.' }] },
          { is: 'choose', says: 'Nobody comes for it. “He would not like to be a trouble,” says the washerwoman. “They told me that about him. He dried the cups.”', options: [
            { id: 'cloth', label: 'Hang a dish cloth beside it', says: 'You hang it up, folded in three. In the morning the shirt has gone. The cloth is still there, and it is wet, and all the hooks have been wiped.' },
            { id: 'call', label: 'Call his name down the path', says: 'You call it to the north, and then to the south, so that it should be fair. It comes back from both sides at once. When you turn round the hook is swinging a little.' },
            { id: 'wait', label: 'Leave it, and say that there is no hurry', says: '“No,” says the washerwoman. “There is not.” It hangs there for eight days. On the ninth he comes last, after all the others, and he has to look for it. He had not expected one.' },
          ] },
        ],
        end: '“Thirteen,” says the washerwoman. “I shall have to get up earlier.” She says it like somebody who has been given something.',
      },
      {
        id: `${W}.owners`, title: 'The ninth day’s', land: L, when: { hours: [17, 20], done: [`${W}.arrive`, `${W}.find`] }, keep: 'a wooden peg, worn quite smooth', use: { is: 'shelf', line: 'A wooden peg. On some mornings it is damp.' },
        asks: ['All twelve hooks are full tonight. “You may stay, if you like,” says the washerwoman, “but you must not count them aloud. They are shy about it.” She has lit no lamp. She sits down on the stone and folds her hands, and it comes to you that you have never before seen her with nothing in them.'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          { id: 'sit' }, { id: 'first', after: 15, says: 'The first shirt lifts its arms, as one does to get into something. Then the hook is empty, and there are wet steps on the stone, going south.' },
          { id: 'others', after: 20, says: 'They come from both ends of the path, by turns, and each waits until the one before has gone. One of them has stopped to hold the next one’s sleeve for him.' },
          { id: 'small', after: 15, says: 'The small one cannot reach. The washerwoman gets up and takes it down for him.' },
          { id: 'last', after: 10, says: 'There is one left on the twelfth hook. You both look at it. Nobody comes.' },
        ], spoilt: { spoke: 'You have said a number. Every shirt on the row hangs quite still, like washing. “Well,” says the washerwoman, “now they are embarrassed.” She waits, and it begins again.' } }],
        end: '“That one has been on its way for a while,” she says. “I do it every week. It would be a pity if he came, and it was not clean.” She gives you a peg to hold.',
      },
    ],
  },

  // ---- 325 and 336. The Shrine of Both Armies, and the one cake
  {
    id: H,
    people: {
      zhongan: {
        works: [{ is: 'rooms', inn: `${H}.hall` }, { is: 'bench', craft: 'cuisine', label: 'Help in the kitchen' }],
        asks: [{ id: 'offer', ask: 'Ask what one gives them', says: '“The hill had nothing hot for four days,” says Zhong’an. “The river had been sick for a fortnight. So on the one side it is something warm, and on the other it is something that stays down. People come with gold paper. I take it, and thank them, and light the stove with it.”' }],
      },
      qi: { lines: [{ says: 'You laid it on both. I counted. I have told him that you were on our side first, and he says that you were on theirs first, and we are both quite certain.', when: [did(`${H}.warm`), did(`${H}.plain`)] }] },
    },
    newThings: [
      {
        id: 'hillAltar', by: 'altars', name: 'The altar that looks north', use: 'Read the hill’s list', offers: [`${H}.warm`],
        text: [
          { says: ['Under the lamp hangs a list on a string: “Heng, who sang. The three from Oxbow. Our lieutenant, and his dog. Whoever had the nuts.” It goes on for eleven sheets. New ones are added when somebody remembers.'] },
          { says: ['There is a bowl in front of the list, and it is steaming. It has been steaming since you set it down. “We do not ask,” says a monk who is going past with a broom.'], when: [did(`${H}.warm`)] },
        ],
      },
      {
        id: 'riverAltar', by: 'altars', name: 'The altar that looks south', use: 'Read the river’s list', offers: [`${H}.plain`],
        text: [
          { says: ['The list here is by boats. “Third boat: Old Tu, sick. Young Tu, sick. The cat. Fourth boat: all of them, sick, but for the woman at the oar, who laughed.” Somebody has painted a small wave along the edge, and then thought better of it.'] },
          { says: ['The list is by boats. In front of it stands your bowl. It is quite empty, and has been set down very carefully in the exact middle of the altar, as one does with a bowl when the floor is moving.'], when: [did(`${H}.plain`)] },
        ],
      },
      {
        id: 'bell', by: 'porch', name: 'The bell with two ropes', use: 'Take hold of one rope', offers: [`${H}.alone`],
        text: [
          { says: ['If two people pull, it rings, and it can be heard as far as the Order. If one person pulls, there is nothing. That is what everybody will tell you.'] },
          { says: ['If two people pull, it rings, and everybody hears it. If one person pulls, somebody hears it. You know that now, and you take your hand off the rope carefully.'], when: [did(`${H}.alone`)] },
        ],
      },
      {
        id: 'cake', by: 'altars', name: 'The one cake', use: 'Take the knife', offers: [`${H}.cut`], hidden: { until: [{ event: 'oneCake' }] },
        text: [
          { says: ['It is as wide as a cartwheel, and it has not got a picture on it, because they could not agree on one. There is a thumbprint in the middle. That one was agreed on.'] },
          { says: ['It is as wide as a cartwheel. Beside it, on a plate of its own, lies a very thin slice, cut last year and gone quite hard. “For the generals,” says Zhong’an. “It seems that they have begun to eat.”'], when: [did(`${T}.message`)] },
        ],
      },
    ],
    changed: [
      { id: 'hillBowl', when: [did(`${H}.warm`)], model: 'goodsJars', by: 'hillAltar' },
      { id: 'riverBowl', when: [did(`${H}.plain`)], model: 'goodsJars', by: 'riverAltar' },
    ],
    inns: [{
      id: `${H}.hall`, place: H, name: 'The guest hall between the paths',
      rooms: [
        { id: 'mat', name: 'A mat in the hall', says: 'The mats lie in one row, and are given out as people come in, hill, river, hill. The monks say that it is on account of the stove. Nobody has ever been able to make out what the stove has to do with it.', price: 1 },
        { id: 'loft', name: 'The loft over the kitchen', says: 'It is warm from below, and it smells of everything that has ever been in the pot. There is a small window to the north, and another to the south, and if you open both of them you can sit very quietly in the draught.', price: 3, quiet: true },
      ],
      book: [
        '“I have come to curse them. It is a small place, and the only seat was next to one. She passed me the salt. I shall come back next year and do it properly.”',
        '“Year two. Passed her the salt.”',
        '“My grandfather held the hill, and never spoke of it. On the river side there is an old man who has his ears.”',
        '“To the lady with the knee: it is ginger and hot water, and one must not talk while drinking it. T.”',
        '“To the gentleman on the south side: I did not talk. It is better. Q.”',
        '“We were told that one of us had to be on nobody’s side this month. I have found it very lonely, and I have never been asked for advice so often. Fourth monk.”',
        '“Rang it by myself, at night. There was no sound. I should like it to be written down somewhere that there was no sound, and that I have stopped worrying about my brother.”',
      ],
    }],
    tasks: [
      {
        id: `${H}.warm`, title: 'Something hot for the hill', land: L,
        asks: ['Four days’ food for a winter’s hill, and no wood for the fires. On the altar that looks north there are paper swords, and a paper horse, and nothing that one could eat. “They are very nice swords,” says a monk, and looks at your pack.'],
        parts: [{ is: 'give', says: 'Something that has been cooked.', gives: [[{ itemId: 'steamed_spirit_rice', qty: 2 }], [{ itemId: 'roast_beast_meat', qty: 2 }], [{ itemId: 'honeyed_rice', qty: 2 }]] }, { is: 'marks', says: 'Set it down, and stay until it stops steaming.', inOrder: true, marks: [{ id: 'hillAltar' }, { id: 'steam', after: 20, says: 'It does not stop. You wait, and you wait, and the steam leans a little to one side, as if somebody had bent over it.' }] }],
        end: 'Nobody has touched it. But there is a sound all along the wall like a great many people breathing out.',
      },
      {
        id: `${H}.plain`, title: 'Something that stays down', land: L,
        asks: ['The altar that looks south has had roast duck, and wine, and a whole candied pig, and the monks have had to eat it all. “They had been on the water for a fortnight,” says one of them. He has a hand on his stomach. “One ought to think of that.”'],
        parts: [{ is: 'give', says: 'Something plain, for people who have been sick.', gives: [[{ itemId: 'lotus_root_congee', qty: 1 }], [{ itemId: 'spirit_rice', qty: 5 }], [{ itemId: 'plain_antidote', qty: 1 }]] }, { is: 'marks', says: 'Set it down in the middle, where it cannot slide off.', inOrder: true, marks: [{ id: 'riverAltar' }, { id: 'still', after: 20, says: 'The lamps on this side have always swung a little. It was put down to the draught. They have stopped.' }] }],
        end: 'Mr Tu has been watching from the doorway. “Plain,” he says. “Three hundred years, and it never occurred to anybody. Plain!”',
      },
      {
        id: `${H}.alone`, title: 'One rope', land: L, gives: { insight: 'balance' }, when: { hours: [20, 4], done: [`${H}.ropes`] },
        asks: ['Everybody has gone to bed. The bell hangs there with its two ropes, and there is only one of you. Zhong’an has seen where you are looking. “It makes no sound,” he says. “I do not say that nothing happens. Only do not pull it for fun.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          { id: 'rope' }, { id: 'pulled', after: 6, says: 'You pull. The bell swings, and the clapper swings with it, side by side, and they never touch. There is no sound at all.' },
          { id: 'waited', after: 20, says: 'You feel it in the soles of your feet, and then in the rope. It is a very small tug. It comes from the other side of the wall, and there is nobody there.' },
          { id: 'answered', after: 8, says: 'You give a small tug back. So there you both are.' },
        ], spoilt: { let: 'You let go, and the rope ran up, and the bell gave one crooked clank. Five monks have turned over in bed. Stand still for a while, and then take hold again.' } }],
        end: 'You do not know who it was. When you go over in the morning, the other rope is wound up neatly on its hook, by somebody left-handed.',
      },
      {
        id: `${H}.cut`, title: 'You cut, they choose', land: L, again: true, pay: { itemId: 'honey_cake' }, when: { hours: [17, 24] },
        asks: ['“Somebody from the one side cuts it, and somebody from the other side chooses,” says Zhong’an. “But this year they have each said that the other ought to have the choosing. So they are both standing there, and nobody will take the knife.” He looks at you, and turns the handle round.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'cakeKnife', marks: [
          at('measure', 'Forty people lean forward. You lay a string over it, and it is not in the middle, and forty people breathe in. You lay it again.'),
          at('cut', 'You cut. The yolk is on one side. It was bound to be on one side.'),
          at('hillPiece', 'You carry the first piece round to the north. “Oh, no,” says Mrs Qi, “that is the one with the yolk. Take it over to him.”'),
          at('riverPiece', '“Certainly not,” says Mr Tu. You go to and fro four times. In the end you cut the yolk.'),
        ], spoilt: { slipped: 'The knife slipped. There is a third piece now, the size of a thumb. Everybody looks at it with interest. Zhong’an eats it, and pushes the cake together.' } }],
        end: 'Two halves of a cake, and two of a yolk. All round the shrine people are asking each other whom they lost. They have never asked before. It had seemed rude.',
        later: { ends: ['This year they had put in two yolks. They were both on the same side.', 'A boy from the hill and a girl from the river have eaten their pieces already, and are looking for crumbs under both altars.', 'Somebody has set two cups on the wall between the altars, close together. They steam, although there is no kettle.'] },
      },
    ],
  },

  // ---- 326. The Roll Call
  {
    id: C,
    people: {
      jia: {
        offers: [`${C}.missing`],
        lines: [{ says: 'We had it framed as well. We have had to put up a wall. It is quite a small wall.', when: [did(`${C}.missing`)] }],
        asks: [{ id: 'own', ask: 'Tell her how one finds one’s own', says: '“One does not look,” says Jia Ting. “One says one’s name, and waits for somebody to say ‘here’. Ten thousand of them, on a cliff, and it works.” She screws the lid on her ink. “I have been a scholar for forty years,” she says. “I have been looking.”', when: [{ knows: 'thousandIsles:tenThousandWings.own' }] }],
      },
      yi: { works: [{ is: 'gift', likes: ['honey_salve', 'clear_honey', 'steamed_spirit_rice', 'wolf_pelt'], says: '“For me?” says Yi Bing. He looks round, to see whether there is another one with his name. “I am sorry,” he says. “It is a habit. Thank you. For me.”' }], offers: [`${C}.own`] },
      dingmo: {
        offers: [`${C}.tonight`],
        asks: [
          { id: 'drums', ask: 'Tell him the four calls of the drum holes', says: '“Water, weather, stranger, supper,” says Ding Mo. He turns back through his notebook, a long way. “Sorry. There. And there. That is what the boy with the drum has been doing in his pause. I had put it down as wind. Sorry. He has been telling us for six years that it is supper.”', when: [{ knows: 'southernWilds:drumHoles.drums' }] },
          { id: 'long', ask: 'Ask which is the longest pause', says: 'He does not have to look it up. “After Xu Ping,” says Ding Mo. “Sorry. It is as long as it would take somebody to come up a ladder.”', when: [{ met: 'dingmo', days: 2 }] },
        ],
        lines: [{ says: 'I was wrong. Sorry. It was twenty-six rungs. I went and counted. It is exactly as long as twenty-six rungs.', when: [did(`${C}.missing`)] }],
      },
    },
    newThings: [{
      id: 'notebook', by: 'slope', name: 'An open notebook', use: 'Read the page',
      text: [
        { says: ['They write it so that somebody who cannot hear the wind can read it. First comes the name. After it stands a row of dots, one to a breath, for as long as the wind waits.', '“Wei the Fifth . . . .”  “Zuo, cook . . . and laughter.”  “The boy with the drum . . . . . .”  “Xu Ping . . . . . . . . . . . . . .”'] },
        { says: ['“Wei the Fifth . . . .”  “Zuo, cook . . . and laughter.”  “The boy with the drum . . . . . .”', 'Where Xu Ping used to stand there is a new entry in three different hands: “Has come up.” There are no dots after it.'], when: [did(`${C}.missing`)] },
      ],
    }],
    tasks: [
      {
        id: `${C}.tonight`, title: 'Whose pause is this?', land: L, again: true, when: { hours: [17, 20], done: [`${C}.names`] },
        asks: ['The wind has dropped the name tonight. That happens when it comes over the hill too fast. “But I have got the gap,” says Ding Mo, and turns the notebook round, so that you can see it. “Sorry. If you know them, you can tell. One waits differently for everybody.”'],
        parts: [{ is: 'guess', says: 'He has drawn it, dot by dot, with what was in it. Who was called?', tries: 2, wrong: '“Sorry,” says Ding Mo. “He would never have let that one go by without a remark.”', among: [
          { id: 'cook', label: 'Zuo, the cook', tell: 'Three dots, and then a curl like a pig’s tail. “That is where somebody laughed,” he says. “It is always the same somebody.”' },
          { id: 'drum', label: 'The boy with the drum', tell: 'Six dots, but they are not in a line. They are in twos. Tap tap, tap tap, tap tap.' },
          { id: 'fifth', label: 'Wei the Fifth', tell: 'Four dots, and in each a smaller dot. “As if four others had said ‘here’, very quickly, and only then he,” says Ding Mo.' },
          { id: 'deaf', label: 'Old Bao, who was deaf', tell: 'There is a dot, and a gap, and then the same dot again, much larger. The wind has said it twice, and louder.' },
          { id: 'late', label: 'Hu Lai, who was always late', tell: 'The dots stop. There is the next name. And after the next name, right at the edge of the page, comes one more dot, out of breath.' },
          { id: 'sergeant', label: 'The sergeant himself', tell: 'There are no dots at all. The wind has called it out, and has not waited. Whoever was calling knew that he was there.' },
        ] }],
        end: 'Ding Mo writes it in with a very sharp pencil. A gust comes back over the slope, quite small, and lays the grass flat round the three of them and you, once, like a hand on a head.',
        later: {
          asks: ['“It dropped one again,” says Ding Mo. “Sorry. I have saved it for you.” He turns the notebook round.'],
          ends: ['He writes it in. “Sorry,” he says to the name, for having had to ask.', 'Yi Bing coughs, and all three of them write something down.', '“That makes the page complete,” says Ding Mo. He looks at it for as long as one looks at a full table.'],
        },
      },
      {
        id: `${C}.missing`, title: 'In no line of any book', land: L, when: { done: [`${C}.answer`, `${S}.pegs`] }, keep: 'a peg with nothing carved on it', gives: { karma: 1 },
        use: { is: 'show', to: `${O}.lu`, says: 'Lu Shuzhen has made a small box for the box. “It is the only thing in this house that belongs to nobody’s side,” she says. She lets you hold the peg again. Then she shows you the line. She has ruled it right across both columns.' },
        asks: ['You have answered for Xu Ping, and he is still in no book. “He has no family, and no grave, and neither army has him,” says Jia Ting. “So he is a mistake of the wind’s. Only the wind has never made one.” She bites her pencil. “Where would one look for somebody who was on neither side?”'],
        parts: [
          { is: 'marks', says: 'Ask in three places.', marks: [
            at('recordHouse', '“Neither side,” says Lu Shuzhen. “There is only one place where they had one roll for both. It hung in a mess hall. I have never seen it. I do not go down ladders.”'),
            at('dutyBoard', 'Boat, arrow, boat, arrow, and the one plain peg that you put up yourself. On the back, where the hole hides it, it is written in pencil after all: “Xu P. Came with the ginger. Does not want to say which.”'),
            at('rungs', 'Twenty-six rungs. He was next for the dishes when they were all called up. He let everybody else go first. At the foot of the ladder, right at the back, lies a dishcloth, folded.'),
          ] },
          { is: 'marks', nextDay: true, says: 'Two bearers have been down there with a lantern. Go with them to the record house.', inOrder: true, marks: [
            at('hall', 'He weighs very little. He had stayed to finish. There were two cups that had not been dried.'),
            at('book', '“Which column?” says Lu Shuzhen, and has already begun to rule a new one.'),
          ] },
        ],
        end: 'At dusk you sit with the three of them. Wei the Fifth. Zuo, cook. Then there is a short pause, as when somebody turns over a page, and the wind goes on.',
      },
      {
        id: `${C}.own`, title: 'What if it is looking for somebody?', land: L, sub: 'Yi Bing', gives: { insight: 'wind' }, when: { hours: [16, 20], done: ['thousandIsles:tenThousandWings.whose', `${C}.names`] },
        asks: ['You have told them about the birds, and Yi Bing has let his tea go cold. “We write down whom it calls,” he says. “It has never once struck us that it might be looking for them. That it goes along ten thousand people, and says a name, and WAITS.” He looks up the slope. “And we sit here every evening, and it goes over us, and none of us has ever said who we are.”'],
        parts: [{ is: 'choose', says: 'The grass has begun to move, right at the top. What does one say to it?', options: [
          { id: 'mine', label: 'Say your own name, once', says: 'You say it into the grass, not loudly. The wind goes over you, and on, and stops. You would not have thought that it could stop. It comes back, and lays one blade flat beside your knee, and then it goes on with the list. “Oh,” says Yi Bing. “It likes to know.”' },
          { id: 'theirs', label: 'Let the three of them say theirs', says: '“Jia Ting.” “Yi Bing.” “Ding Mo. Sorry.” They have never said it, up here. There is a pause after each of them, and it is quite a short one, as between people who are all in the same room. Ding Mo has got his pencil up, and forgets to write it down.' },
        ] }],
      },
    ],
  },

  // ---- 327. The Letter Cart
  {
    id: X,
    roams: [{
      id: `${X}.round`, place: X, name: 'Old Xin’s walk', days: 2,
      stops: [
        { id: 'pang', near: 'on the Mirage road, a little way past the Pang yard', says: 'He is standing at the Pangs’ corner with his hat straight. They salute him as they go by, and he has never got used to it.' },
        { id: 'well', near: 'by the milestone at Last Well', says: 'He is at Last Well, washing the wheels. He says that it is not for the look of it. They squeak, and it wakes the letters.' },
        { id: 'rest', near: 'at the gate of Banner’s Rest', says: 'He is at Banner’s Rest, because of the helmets. The quartermistress keeps back whatever is found in them. She has a drawer for it, and it says POST on it.' },
        { id: 'order', near: 'under the gate without a door, at the Order of the Level Grave', says: 'He is at the Order, on the step. He goes through the new names with Lu Shuzhen every time, and now and then one of the two of them says “Ah”.' },
      ],
    }],
    people: {
      xin: {
        offers: [`${X}.captain`, `${X}.jiulao`, `${X}.dazhen`],
        works: [{ is: 'ride', line: `${X}.ride` }, { is: 'gift', likes: ['wine_plum_three', 'honey_cake', 'twisted_rope', 'furn_cushion'], says: '“I do not take presents,” says Old Xin, “I am retired.” He puts it into a pigeonhole. The label says WHEN PASSING. “I shall just be passing it this evening,” he says.' }],
        lines: [
          { says: 'At the Pangs’ corner. They present arms. Thirty-four people! I have got a letter for one of them, and I hardly dare to take it out.', when: [{ stop: `${X}.round`, at: 'pang' }, { met: 'xin', days: 2 }] },
          { says: 'I always do the wheels here. Look at that. You can read the hub again. It says “Return to the Post Office.”', when: [{ stop: `${X}.round`, at: 'well' }, { met: 'xin', days: 2 }] },
          { says: 'She has got a drawer full for me. Eleven. One is only a pressed flower, and “Soup day”.', when: [{ stop: `${X}.round`, at: 'rest' }, { met: 'xin', days: 2 }] },
          { says: 'Hush. She has just found one. “Ba’s friend.” I have had a parcel for Ba’s friend since the year of the flood.', when: [{ stop: `${X}.round`, at: 'order' }, { met: 'xin', days: 2 }] },
        ],
        asks: [
          { id: 'where', ask: 'Ask where he will be next', says: '“I have no round,” says Old Xin. “I am retired.” He counts on his fingers. “Two days at the Pangs’ corner, two at Last Well, two at Banner’s Rest, two at the Order, and then home, only that I never get there, because by then I am at the Pangs’ corner.”' },
          { id: 'answers', ask: 'Ask whether anybody ever writes back', says: 'He opens the pigeonhole at the very top. It has no label. There are three in it, and they are quite new. “They began this year,” says Old Xin. “I do not know what to do with them. I have never had to go in this direction.”', when: [did(`${X}.captain`), did(`${X}.jiulao`), did(`${X}.dazhen`)] },
        ],
      },
    },
    rides: [{
      id: `${X}.ride`, place: X, name: 'On the back of the letter cart', by: 'cart', fare: 0, hours: [7, 17],
      says: '“You could sit on MOTHERS,” says Old Xin. “It is the only one that is full enough.” He goes at the pace of a man on a walk. It costs nothing, but if there is a hill you have to get off and say that it is one.',
      stops: [
        { place: P, name: 'As far as the Pang yard' },
        { place: WELL, name: 'As far as Last Well' },
        { place: REST, name: 'As far as Banner’s Rest' },
        { place: O, name: 'As far as the Order' },
      ],
      talk: [
        '“That is a good box, that one,” says Old Xin of a box at the roadside. “Dry. I put in a letter to myself once, to see. It took four days. I was delighted.”',
        'He stops, gets down, moves a stone off the road, and gets up again. “Somebody might be reading as he walks,” he says.',
        '“If it says ‘urgent’ I go at the same speed,” says Old Xin, “but I hum.”',
        'A dog trots along beside the wheel for a while. They do not look at each other. “Professional,” says Old Xin.',
        '“People think that it is the bad news that is heavy,” he says. “It is not. It is the ones that say ‘I shall tell you when I see you.’”',
      ],
    }],
    tasks: [
      {
        id: `${X}.captain`, title: 'To the officer commanding', land: L, again: true, order: {}, when: { hours: [7, 18], done: [`${X}.three`] },
        asks: ['“There is a captain at the Iron Line,” says Old Xin, “who writes to headquarters every week for more men. There has been no headquarters for nine hundred years. So it comes back to me. I cannot simply bring it back to him. Somebody ought to have written something on it.” He holds out a pencil, and looks at the sky.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'letter', marks: [at('wrote', 'You think about it for some time. Then you write: “Received. You are doing well.” It is more than headquarters ever wrote.'), at('captain', 'The captain at the Iron Line reads it standing up. She turns it over to see whether there is any more. Then she folds it very small, and puts it in the pocket that shuts.')] }],
        end: 'That night there is one lamp fewer on the wall. She has let one of the straw men go off duty.',
        later: { asks: ['“The captain has written again,” says Old Xin. “It is no longer about men. She asks how we are.” He gives you the pencil.'], ends: ['She reads it standing up. “They are well,” she tells the straw man on her left.', 'You had written: “Raining here.” She looks at the clear sky, and nods. It must be raining at headquarters.', 'She has an answer ready. It is an invitation to supper, and it begins with “Dear Headquarters”.'] },
      },
      {
        id: `${X}.jiulao`, title: 'From a hill, a long time ago', land: L, again: true, order: {}, when: { hours: [7, 18], done: [`${X}.three`] },
        asks: ['It was in a boot, under the insole. “To my little brother at the corner house,” it says, “who is to have the good knife.” Below that is a name, and the name is Pang. “They are all somebody’s little brother up there,” says Old Xin. “Give it to the oldest. He will know what to do.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'letter', marks: [at('yard', 'They are at drill. You stand at the end of the line until it is over. It would not be right to walk through.'), at('jiulao', '“To my little brother,” reads Pang Jiulao, at arm’s length. He is ninety-one. He goes quite pink.')] }],
        end: 'There is no good knife. There is a very old one, with half a blade, that cuts the cake at new year, and nobody could ever say why it was that one.',
        later: { asks: ['There is another from the same hand. “He wrote every day,” says Old Xin, “and wore very large boots.”'], ends: ['“He says that I am not to climb on the roof,” says Pang Jiulao. He looks up at the roof. He looks sorry.', 'Pang Jiulao has it read out at supper. It is about socks. Nobody in the hall makes a sound.', '“He has forgotten to say how he is,” says Pang Jiulao. He folds it up. “He says that the soup was thin. So he was well.”'] },
      },
      {
        id: `${X}.dazhen`, title: 'The one who is always right', land: L, again: true, order: {}, when: { hours: [7, 18], done: [`${X}.three`] },
        asks: ['“East bank or west bank, I do not know,” says Old Xin. “It says ‘To the one who is always right, at the ford.’ I took one there before, and it was opened by eleven people. This time you had better watch who puts out a hand.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'letter', marks: [at('inn', 'You read out the address in the inn. Fourteen people get up. Gou Dazhen stays sitting, and turns red.'), at('gou', '“It will be about the hooks,” she says, and holds out her hand under the counter.')] }],
        end: 'On the far bank a lamp has been lit in the shop, a good hour earlier than usual. Somebody is standing beside it, and pretending to look for something on the floor.',
        later: { asks: ['“For the ford again,” says Old Xin. “The writing slopes the other way now. I believe that this one is the answer to the answer.”'], ends: ['She reads it with her back to the room. “The nerve of the man,” she says, and hangs up her coat on a hook.', 'She reads it, and goes out on the landing, and shouts across: “NO!” After a while she shouts: “MARKET DAY!”', 'You are asked to wait. She licks her pencil, writes one word, crosses it out, and writes it again larger.'] },
      },
    ],
  },
  // ---- 328. Second Planting
  {
    id: B,
    people: {
      tian: {
        works: [{ is: 'grow', as: 'tenth', crops: ['spiritRice', 'spiritGrass', 'dewLotus', 'bloodvine', 'jadeGinseng'], when: [did(`${B}.water`)] }],
        asks: [{ id: 'tenth', ask: 'Ask about the tenth bed', says: '“That is yours,” says Tian Youliang. “I ploughed one too many. I was counting beans at the time.” He shows you where the string begins. “It is slow ground. It has to get used to being asked for something other than iron.”', when: [did(`${B}.water`)] }],
        lines: [
          { says: 'Under the snow it is not red. I went out this morning only to look at it. My wife came as well. We did not say what we were doing.', when: [{ season: 'winter' }, did(`${B}.water`)] },
          { says: 'It smells of earth. You will say, what else. But it has not done that before. It has always smelt of a gate.', when: [{ season: 'spring' }, did(`${B}.night`)] },
        ],
      },
      chun: {
        offers: [`${B}.blue`],
        works: [{ is: 'gift', likes: ['spirit_rice', 'spring_silt', 'beast_manure', 'spirit_grass'], says: 'She weighs it in her hand, and you can see her doing the sum. Then she does not finish it. “We shall just have it,” says Chun Niang. “For no reason.”' }],
      },
      erdou: { lines: [{ says: 'I was awake. I saw all of it. He took off his hat to the beans! I have been practising it.', when: [did(`${B}.night`)] }, { says: 'I say good evening to him every day. He does not say it. But he stops, down there by the string. I can hear him stopping.', when: [{ did: `${B}.greet` }, { knows: 'soulValley:lampCraft.walker' }] }], offers: [`${B}.greet`] },
    },
    things: {
      scarecrow: { offers: [`${B}.night`] },
      well: { text: [{ says: ['It tastes like a spoon. But if you wait a moment, there is something behind it that is only wet.', 'Somebody has hung a second bucket beside the first, with a cloth in it, and sand in the cloth.'], when: [did(`${WELL}.sieve`)] }] },
    },
    newThings: [{
      id: 'heap', by: 'well', name: 'A heap by the barn', use: 'Put your hand in it', works: [{ is: 'bench', craft: 'farming', label: 'See to your fields from here' }],
      text: [
        { says: ['Leaves, bean straw, and what the neighbours’ goat has left. It is the most valuable thing on the farm, and the children have been told so, and have put a crown on it.'] },
        { says: ['It is warm right through, and has worms in it. The girl counts them on washing days. “A hundred and six,” she says. “Last year there was one, and we did not know whether he was only passing.”'], when: [{ met: 'tian', days: 5 }] },
      ],
    }],
    changed: [
      { id: 'tenthBed', when: [did(`${B}.water`)], model: 'plantingBed', by: 'heap' },
      { id: 'blueSheaf', when: [did(`${B}.blue`)], model: 'goodsBaskets', by: 'scarecrow' },
    ],
    tasks: [
      {
        id: `${B}.night`, title: 'Something walks in the beans', land: L, when: { hours: [20, 24], done: [`${B}.water`] },
        asks: ['In the mornings there are footprints between the rows. They come in at one end and go out at the other, and not one bean is bent. “It is a man’s boot,” says Tian Youliang. “I do not like it, and I have nothing to complain of.” The scarecrow has got its visor up. You sit down beside it.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [
            { id: 'sit' }, { id: 'steps', after: 15, says: 'Somebody comes over the rise. He has no lamp, and nothing where his face would be, and he is walking as one walks with a heavy pack at the end of a very long day.' },
            { id: 'fence', after: 10, says: 'He stops at the fence of spears. He goes along it and touches each of the rags. At the ninth he finds the gap that the children use.' },
            { id: 'rows', after: 10, says: 'He comes along between the rows. He puts his feet down side by side, heel to toe, like somebody in a room where a child is asleep.' },
          ], spoilt: { ran: 'You ran, and he ran as well, in the other direction. There are two people now in one night who have been badly frightened. Sit down again beside the scarecrow.' } },
          { is: 'choose', says: 'He has stopped in front of the tallest bean. You could still do something.', options: [
            { id: 'call', label: 'Wish him a good evening', says: 'He takes off what he has on his head. He looks round for the right answer, and points at the bean. “Yes,” you say. “This year they are up.”' },
            { id: 'still', label: 'Keep still', says: 'He bends down. He takes away a stone, no bigger than a plum, and puts it into his pocket, and goes on. In the morning you look, and there is not one stone left in the whole row.' },
            { id: 'row', label: 'Walk along the next row', says: 'You go along beside him, he in his row and you in yours. At the end you both turn round and look back over the field, with your hands on your hips.' },
          ] },
        ],
        end: 'He goes over the rise again. It will have been his field, you think, before it was anybody’s battle. The Tians leave the gap in the fence open from then on.',
      },
      {
        id: `${B}.blue`, title: 'Where blue comes from', land: L, when: { done: [`${B}.flower`] }, keep: 'three blue straws, plaited', use: { is: 'show', to: `${A}.gao`, says: 'Gao Liang lays your plait beside a handful out of the barn. It is the same blue, and it smells of the same salt. He looks at three hundred straw men. “I have been selling boat stuffing to farmers,” he says, “for eleven years.” Then he laughs until he has to hold on to one of them.' },
        asks: ['“It is a stranger,” says Chun Niang, about the flower. “I have nothing against strangers. I should only like to know who its people are.” She has kept one leaf, pressed in the account book. It is long and blue. It smells of salt, and the nearest sea is two lands away.'],
        parts: [
          { is: 'marks', says: 'Ask those who have seen that colour.', marks: [
            at('barn', 'Every spring the straw soldiers are full of long blue straw, and Gao Liang does not know why. You hold the leaf against it. It is the same.'),
            at('boatHollow', 'By the stone table are the hollows where the boats lay. All along the edge of one of them grows a thin blue line.'),
            at('riverList', 'On the river’s list at the shrine it says: “Fourth boat. Packed with sea grass, for the crockery.”'),
          ] },
          { is: 'marks', nextDay: true, says: 'Tell it to the five of them.', marks: [at('kitchen', '“So it came as packing,” says Chun Niang. “Somebody packed plates, to take to a war. Well. Then it has come through it too.”')] },
        ],
        end: 'In the evening there are plates on the table, not bowls. They were her grandmother’s. They came packed in something blue.',
      },
      {
        id: `${B}.greet`, title: 'He goes away when I come', land: L, sub: 'Tian Erdou', gives: { insight: 'soul' }, when: { hours: [17, 20], done: ['soulValley:lampCraft.dark', `${B}.night`] },
        asks: ['“I want to say good evening to him,” says Tian Erdou. “I have tried it. I was VERY quiet, and I held the lamp up here, so that he could see who it was, and I ran.” He pushes back the helmet. “He went through the fence. Not over it. What did I do wrong?” You once went back along the way of somebody who walks about in the dark with a lamp, and saw how that is done.'],
        parts: [{ is: 'solve', says: 'There he is, between the rows. What does one do?', right: ['walk', 'low', 'stop', 'wait'], wrong: '“That is what I did!” says Tian Erdou. “Only without you.” There is nobody between the rows. You both go in and have some beans.', turns: [{ id: 'creep', label: 'Creep up, and make no noise' }, { id: 'stop', label: 'Stop a little way off' }, { id: 'low', label: 'Hold the lamp down by your feet' }, { id: 'face', label: 'Hold the lamp up to your face' }, { id: 'wait', label: 'Let him come the rest of the way' }, { id: 'walk', label: 'Walk as you always do, so that he hears it' }] }],
        end: 'He comes down the row as far as the string. He looks at the helmet for a long time. Then he puts out a hand and sets it straight, the way that it is worn, with the buckle at the back. “Oh,” says Tian Erdou, so that one can hardly hear it. “It goes THAT way round.”',
      },
    ],
  },

  // ---- 329. The Dogs of the Left Wing
  {
    id: D,
    things: {
      mouth: { offers: [`${D}.follow`], works: [{ is: 'records', courses: [`${D}.follow`] }] },
      kennel: {
        works: [{ is: 'care', beast: `${D}.grey`, label: 'Sit down by the grey one' }],
        text: [{ says: ['Twenty hollows in the straw, and by the gate a larger one, with a folded cloak in it.', 'The cloak has been unfolded. There is a dent in the middle, and there are grey hairs in the dent. It has taken her a thousand years, and then she did it in one evening.'], when: [{ bond: `${D}.grey`, of: 4 }] }],
      },
    },
    newThings: [
      {
        id: 'lookout', by: 'paw', name: 'The place under the overhang', use: 'Climb up', offers: [`${D}.post`],
        hidden: { until: [{ course: `${D}.follow`, tier: 2 }], hint: 'The dogs go in under the rock there, one at a time, and come out higher up. You have never yet been near enough behind them to see how.' },
        text: [
          { says: ['A shelf in the rock, with a wall of stones in front of it as high as a kneeling man. From here you can see the ford, the gorge, and both banks. From below you can see nothing at all.', 'There is a jar, a stool with two legs, and a board on a nail. Behind the stool is a hollow the size of a dog.'] },
          { says: ['A shelf in the rock. The board is gone from its nail. It hangs in the Pang yard now, beside the roll. The dogs still look in here on every round. They lie down for as long as somebody would need to read them the day’s report.'], when: [did(`${D}.post`)] },
        ],
      },
      {
        id: 'bones', by: 'kennel', name: 'A row of buried bones', use: 'Look, and do not touch', hidden: { until: [{ bond: `${D}.grey`, of: 2 }] },
        text: [
          { says: ['She has shown you where they are. It is a great honour, and you do not know what to say. There are forty small heaps, each patted flat with a nose.'] },
          { says: ['Forty small heaps. Old marrow, old teeth: you can tell now whose they are. Ox, sheep, boar. There is nothing among them that ever had a name.', 'They lived beside a field with an army in it for a thousand years, and were hungry, and that is what is not here.'], when: [{ knows: 'kunlun:boneShelf.bones' }] },
        ],
      },
      {
      id: 'pack', by: 'kennel', name: 'The pack, off the line', use: 'Stand still and look', hidden: { until: [{ did: 'fallenBattlefield:dogsOfTheLeftWing.order' }] },
      text: [
        { says: ['You count nineteen. When you count again it is twenty, and one of them is behind you.'] },
        { says: ['They lie about in the sun, anyhow, on a mat that they have fetched from somewhere. One has a stick. Two are pulling at the ends of it, and stop when they see you, and look as recruits look. The grey one shuts her eyes again.'], when: [{ chose: 'fallenBattlefield:dogsOfTheLeftWing.order', as: 'down' }] },
        { says: ['There are ten at the wall and ten out on the line, and when the ten come in the other ten get up. Nobody barks. Over the stone with the paw somebody has set up a pole with a blue rag on it. It has tooth marks all the way down.'], when: [{ chose: 'fallenBattlefield:dogsOfTheLeftWing.order', as: 'on' }] },
        { says: ['They let you come in as far as the wall. In the fourth row there is a twenty-first hollow, not a deep one, with a mat in it. It is about as long as you are.'], when: [{ chose: 'fallenBattlefield:dogsOfTheLeftWing.order', as: 'sit' }] },
      ],
    },
    ],
    beasts: [{
      id: `${D}.grey`, place: D, name: 'The grey one', kind: 'war hound', eats: ['beast_meat', 'roast_beast_meat', 'bloodvine_jerky'], likes: 'roast_beast_meat',
      says: [
        { of: 0, says: 'She sits with her back quite straight and looks past your left ear. You have not been announced.' },
        { of: 1, says: 'She looks at you. Then she looks at the place beside her. It is an arm’s length away, and it is an order.' },
        { of: 2, says: 'She has turned her back to you. It takes you some time to see what that means. She is keeping watch on that side now, and you are to have this one.' },
        { of: 3, says: 'When you come up the gorge her tail moves, once, to the left. The other nineteen have seen it. It will be talked about.' },
        { of: 4, says: 'She has put her chin on your boot and gone to sleep. All round you the pack is standing guard, and is hardly breathing.' },
        { of: 5, says: 'She gets up when you do. She goes with you as far as the last rock, and sits down there. She will not leave her post, and you would never ask her. But she looks after you for as long as there is anything to see.' },
      ],
      does: { feed: 'She waits until the youngest have had some. Then she takes it out of your hand, as carefully as if it were a letter.', groom: 'You find an arrowhead’s worth of burrs, and a very old scar. She lets you do the ears last.', sit: 'You sit, and look where she is looking. It is the ford. Nobody is coming over it. You are both quite sure.' },
      gives: [{ of: 2, gain: { insight: 'beastTaming' } }, { of: 5, gain: { insight: 'shield' } }],
    }],
    tasks: [
      {
        id: `${D}.follow`, title: 'As far as you can keep up', land: L, again: true, when: { hours: [5, 20], done: [`${D}.patrol`] },
        asks: ['On a patrol they go at your pace, out of politeness. This is how they go when nobody is with them. There are eleven places where the whole pack seems to vanish, and at each there is something to see, if you look at once: a wet print, a hair on a thorn, a stone that is still rocking.'],
        course: { by: 'marks', tiers: [{ name: 'A guest on the line', marks: 3 }, { name: 'Is waited for', marks: 6, gives: { body: true } }, { name: 'Runs in the third pair', marks: 9 }, { name: 'The twenty-first', marks: 11, gives: { insight: 'wind' } }] },
        parts: [{ is: 'marks', inOrder: true, marks: [
          { id: 'wall' }, at('wetStone', 'Four wet prints on a dry stone, and then none. They have not gone on along the bank. They have jumped.'), { id: 'thorn' },
          at('rocking', 'A pebble is still rocking, high up, on the left. You would have gone right.'), at('birds', 'There are no birds in the willow, and there are birds in all the others.'), { id: 'overhang' },
          at('shelf', 'They have gone under the rock, one by one, and it is just wide enough. You come out higher up, on your stomach, with a face in front of yours that is mostly teeth and surprise.'), { id: 'ridge' },
          at('smell', 'It smells of dog, warm, straight across the wind. So they have doubled back. They have been behind you for some time.'), { id: 'falls' }, at('ford', 'They are lying at the ford in a row, looking across. In the second pair from the left there is a gap, and it is your width.'),
        ], spoilt: { lost: 'You stand still and listen, and there is only the river. After a while a grey head looks over a rock, to see what is keeping you.' } }],
        end: 'You lie down in the gap. Nobody looks at you. Nobody would dream of it. But the one on the right moves over by half a paw.',
      },
      {
        id: `${D}.post`, title: 'Nothing to report', land: L, when: { hours: [5, 20], done: [`${D}.order`] },
        asks: ['On the board is the sentry’s report, a line for every watch. “Nothing to report. Nothing to report. Dog has had puppies. Nothing to report.” Then the writing stops, in the middle of a watch, and below it are scratches: four short ones and a long one, over and over, down to the foot of the board and on to the rock.'],
        parts: [
          { is: 'marks', says: 'Find out how long they went on.', inOrder: true, marks: [
            at('board', 'Four short and one long. That is four watches and a night. Somebody has gone on with the report, as well as one can without a hand.'),
            at('rock', 'It goes along the wall behind the stool, and round the corner. It gets fainter, and lower down, and then all at once it is strong again. That will have been a grandson.'),
            at('newest', 'The last ones are at the height of the grey one’s shoulder. They are from this morning.'),
          ] },
          { is: 'marks', says: 'Take the board to the people whose left wing it is.', holding: 'board', marks: [at('pangYard', 'All thirty-four of them come out. Pang Jinhua reads every line aloud, in the voice in which she calls the drill.')] },
        ],
        end: '“Dog has had puppies,” says Pang Daoshan, and a good many of them have to look at the ground. That evening a bowl stands at the mouth of the gorge. It was filled by ranks, from the left.',
      },
    ],
    changed: [
      { id: 'matInSun', when: [{ chose: 'fallenBattlefield:dogsOfTheLeftWing.order', as: 'down' }], model: 'goodsMat', by: 'mouth' },
      { id: 'watchPole', when: [{ chose: 'fallenBattlefield:dogsOfTheLeftWing.order', as: 'on' }], model: 'bannerBlue', by: 'paw' },
      { id: 'matForYou', when: [{ chose: 'fallenBattlefield:dogsOfTheLeftWing.order', as: 'sit' }], model: 'goodsMat', by: 'kennel' },
    ],
  },

  // ---- 330. The House of the Ninth Wick
  {
    id: N,
    people: {
      grandmother: {
        offers: [`${N}.accounts`],
        works: [{ is: 'gift', likes: ['beeswax', 'furn_waxCandle', 'lotus_seed_cake', 'twisted_rope'], says: '“That is very good wax,” says Grandmother Deng. She holds it to her nose, and then to her nephew’s. “He says that it is not,” she says. “So it is.”' }],
        asks: [{ id: 'truth', ask: 'Tell her how the ninth wick began', says: '“For a daughter,” says Grandmother Deng. She sits down beside the lamp. “We have told each other fourteen stories about cleverness, and pride, and a clause in a contract. And he had simply left a light on.” She looks at the door for some time. “She came home,” says Grandmother Deng. “She must have done. We are here.”', when: [did(`${N}.accounts`)] }],
      },
      baihe: { offers: [`${N}.flame`], works: [{ is: 'order', maker: `${N}.lamps`, when: [did(`${N}.light`)] }] },
      suguang: { asks: [{ id: 'attic', ask: 'Tell him about the daughter', says: '“She married one of ours,” says Su Guang. He has gone quite white. “That is our drawing. It is in a woman’s hand. We always said that it had been stolen.” He holds the umbrella over nobody for a moment. “By whom,” he says, “I now see that we never said.”', when: [did(`${N}.accounts`)] }] },
    },
    things: {
      lamp: { works: [{ is: 'dwell', ground: `${N}.vigil`, when: [did(`${N}.light`)] }] },
    },
    makers: [{
      id: `${N}.lamps`, place: N, who: 'baihe', name: 'The second wick room',
      says: 'Four of them are for making small lamps for other people, and five are against it, and the rest have gone to look for the scissors. “We do it on the quiet,” says Deng Baihe, in a voice that carries to the road. “You bring the wax.”',
      makes: [
        { what: 'furn_waxCandle', n: 2, uses: [['beeswax', 4], ['hemp_robe', 1]], hours: 2 },
        { what: 'boat_lantern', n: 1, uses: [['thin_cane', 4], ['beeswax', 2]], hours: 4 },
        { what: 'furn_lantern', n: 1, uses: [['thin_cane', 6], ['pressed_paper', 2], ['beeswax', 3]], hours: 12, bond: 1 },
      ],
      done: 'It is wrapped up in fourteen layers of paper. Each of them did not think that the last had been properly tied.',
    }],
    grounds: [{
      id: `${N}.vigil`, place: N, name: 'The evening lighting', dao: 'yang', kind: 'element',
      says: 'Oil, the back ones, the front ones, and then one stops and looks. They used to do it without a flame. Now there is one, and the whole house has gone quiet, and that is a thing that the neighbours come out to listen to.',
      depths: [
        { name: 'Eight to see by', hint: 'Sit down. They are just pouring the oil.', minutes: 4, says: 'Eight flames, and each has a shadow of its own. You try to look at one. It is quite hopeless, and after a while restful.' },
        { name: 'The pause before the ninth', when: [did(`${N}.accounts`)], hint: 'You are waiting for it to be lit, and do not know yet for whom. There are fourteen people in this house who will tell you.', minutes: 8, says: 'One stops, and looks. You had always thought that they were admiring the lamp. They are listening whether there is anybody on the road.' },
        { name: 'The ninth', when: [{ realm: 5 }], hint: 'It is very bright. You will have to be stronger before you can look at it for as long as it wants to be looked at.', minutes: 12, says: 'It does not make the room any lighter. You have measured it against the wall. All of its light goes out of the window, and you, who are inside, sit in the back of it, as one sits behind somebody who is waving.' },
        { name: 'What burns it', when: [{ realm: 7 }], hint: 'There is wax, and there is a wick, and there is something else that is being used up. You cannot see yet what it is.', minutes: 18, says: 'It is not the wax. They weighed it once, and there was a quarrel. It burns for as long as somebody is sitting beside it, and tonight that is you, and you find that there is enough.' },
      ],
    }],
    tasks: [
      {
        id: `${N}.accounts`, title: 'Fourteen accounts of one wick', land: L, gives: { insight: 'light' }, when: { done: [`${N}.offers`] },
        asks: ['“What does it do,” the lamp makers asked, and Grandmother Deng knew the answer. But why the first Deng ever put it in is another matter. You ask in the main house, and at once there is a queue.'],
        parts: [
          { is: 'marks', says: 'Hear a few of them, and then go and look in the wax cellar.', marks: [
            at('uncle', '“To show them that he could,” says an uncle. He says it standing up.'),
            at('aunt', '“He had miscounted,” says an aunt, “and then he was too proud to say so.” There is uproar, and she enjoys it.'),
            at('cousin', '“He would never talk about it,” says a very old cousin, who has not been asked. “My grandmother said that he used to light it by himself. Late. And only when the weather was bad.”'),
            at('cellar', 'The oldest round of wax in the cellar has got something scratched on it, very small: “For Deng Lian, on the marsh road. Ninth, so that she can tell it from the others.”'),
          ] },
          { is: 'solve', says: 'Now tell it to them, from the beginning. They will interrupt.', right: ['late', 'fog', 'ninth', 'home', 'contract'], wrong: '“That cannot be right,” say nine people at once, and for once it is not.', turns: [
            { id: 'contract', label: 'He is told to take it out again' }, { id: 'fog', label: 'Every lamp on the marsh has eight' }, { id: 'home', label: 'She sees which house is hers' }, { id: 'late', label: 'His daughter works late in the Fens' }, { id: 'ninth', label: 'He puts a ninth in his own' },
          ] },
        ],
        end: 'Nobody interrupts. It is very strange in that house. Then an uncle blows his nose, and an aunt says that he always was a noisy man, and it begins again. But somebody has moved the lamp a little nearer to the window.',
      },
      {
        id: `${N}.flame`, title: 'What is the matter with it?', land: L, again: true, pay: { itemId: 'beeswax' }, when: { hours: [17, 24], done: [`${N}.wicks`] },
        asks: ['“It is burning badly,” says Deng Baihe. He has five small lamps on the bench, for trying things out. “My cousin says that it is the wick. My aunt says that it is me. Look at the flame. A flame cannot keep anything to itself.”'],
        parts: [{ is: 'guess', says: 'What is wrong with this one?', tries: 2, wrong: 'You put that right. It burns exactly as before. Behind you five people say “Ah” in five different ways.', among: [
          { id: 'long', label: 'The wick is too long', tell: 'It is tall and yellow, and there is a thread of black at the tip. On the ceiling there is a spot the size of a coin.' },
          { id: 'wet', label: 'There is water in the oil', tell: 'It spits. Then it is quiet, and then it spits again, like somebody who has thought of another thing to say.' },
          { id: 'low', label: 'The oil is nearly out', tell: 'It is blue at the foot, and small, and jumps up on its toes from time to time, to look over the edge.' },
          { id: 'draught', label: 'It stands in a draught', tell: 'It leans to the left. You put your hand on the right of it, and it stands up straight, and looks relieved.' },
          { id: 'salt', label: 'Somebody has put salt in it', tell: 'It is a beautiful even yellow, a good deal too yellow. Nobody in the room wants to meet anybody’s eye.' },
          { id: 'nothing', label: 'Nothing. Leave it alone', tell: 'It stands there as still as a leaf on a windless day, and it has not got a fault. Six people are looking at it with their heads on one side.' },
        ] }],
        end: 'It burns. For the space of a breath the whole house agrees with you. You can feel how much it takes out of them.',
        later: {
          asks: ['“There is another,” says Deng Baihe. “It was all right this morning. I have not touched it. I have only had a look at it.” He holds the snuffers behind his back.'],
          ends: ['“I said so,” says Deng Baihe, and so do four others. They had all said something different.', 'It burns. A child is allowed to blow it out, because it is late, and does it beautifully.', 'An uncle writes it down in the book of flames. It is in its sixth volume, and has never once been looked anything up in.'],
        },
      },
    ],
  },

  // ---- 331. Banner's Rest
  {
    id: REST,
    people: {
      xue: {
        offers: [`${REST}.survey`],
        works: [{ is: 'borrow', lender: `${REST}.stores` }, { is: 'supply', house: `${REST}.house` }],
        lines: [{ says: 'He has been in for his letters. He says that he does not work here. He has a hook of his own, and his own cup.', when: [{ stop: `${X}.round`, at: 'rest' }] }],
        asks: [
          { id: 'rule', ask: 'Ask what may be brought in', says: '“Anything,” says Quartermistress Xue. “What may be taken out again is a shorter list. If it has a name on it, it goes to the Order. If it talks, I ask it. If it is only iron, it goes to the foreman, and he asks it.”' },
          { id: 'strong', ask: 'Ask what is out there that is dangerous', says: '“There are three sorts,” she says. “Those who go to and fro along the old lines, and they will let you by if you walk as if you had an errand. The red mist, and you do not go into that. And him, up on the mound. He was a general. There is something lying under that mound as well that is a great deal larger, and we do not talk about it before dinner.”' },
          { id: 'array', ask: 'Tell her what will not let a needle settle', says: '“A needle that will not settle?” says Quartermistress Xue. She pulls the big map round. “Here. And here, and along here. We had put that down to bad compasses.” She draws a line through the three crosses, and it is dead straight. “That is one of their arrays,” she says, “and nobody has told it either.”', when: [{ knows: 'redDust:compassThatWillNotSettle.pull' }] },
        ],
      },
    },
    newPeople: [{
      id: 'weng', by: 'poles', name: 'Strap Weng', who: 'He sews whatever has to hold.', look: 'host', hours: [7, 20], works: [{ is: 'order', maker: `${REST}.straps` }],
      lines: [
        { says: 'Everything out there gives way at the strap. Nobody has ever been killed by a bad breastplate. It fell off first.' },
        { says: 'Turn round. Lift your arm. Hm. Who sewed that? No, do not tell me, I might know him.', when: [{ met: 'weng', days: 2 }] },
      ],
      asks: [{ id: 'banners', ask: 'Ask who mends the banners', says: '“I do,” says Strap Weng. “Both sorts, with the same thread. I ought not to say it, but there is one hanging over there that I have patched with a piece of the other. It was exactly the right red. You will not find it. I cannot find it myself.”' }],
    }],
    newThings: [
      {
        id: 'bigMap', by: 'poles', name: 'The big map on the wall', use: 'See what has been marked',
        text: [
          { says: ['It is made of eleven tablecloths. The camps are in blue thread, the wells in green, and there are only two green ones. A good deal of it is empty.', 'In red wool, with no names: a pair of long lines, a hill with a cross on it, a field of small strokes like pins, and one flag. Beside the wool hangs a needle. “If you have been, put it in,” it says.'] },
          { says: ['The red places have names now, in your stitches. The two long lines: THE REVENANT LINES, go across and not along. The strokes: THE SWORD GRAVE, take nothing. The flag: THE BANNER THAT WILL NOT FALL, the Pangs’ own, take off your hat.', 'And the hill with the cross: THE GENERAL’S MOUND. He opens on the left. If you are not sure of yourself, you are not there yet.'], when: [did(`${REST}.survey`)] },
        ],
      },
      {
        id: 'shelf', by: 'poles', name: 'The shelf by the window', use: 'Look, with your hands behind you',
        text: [
          { says: ['These are the ones who have been asked and have nothing more to say. A flute. A pair of spectacles. A small wooden horse, with a card: “Belonged to a grown man.”', 'There are no numbers on this shelf. There is a duster, and a list of who has dusted.'] },
          { says: ['There are no numbers on this shelf. At the end, where the sun comes in, stands a helmet with a felt hat under it. Both of them have been turned a little, so that they can see the road.'], when: [did(`${REST}.lost`)] },
        ],
      },
    ],
    lenders: [{
      id: `${REST}.stores`, place: REST, who: 'xue', name: 'The stores',
      says: '“It is lent,” says Quartermistress Xue. “It is not given, and it is not sold, and if you lose it you come and tell me yourself, and do not send somebody.” Every shelf has a hook, and every hook has got a shadow painted behind it, in the shape of what ought to be hanging there.',
      late: '“There is a shadow on my wall with nothing in front of it,” says Quartermistress Xue. “I look at it every morning.”',
      things: [
        { id: `${REST}.lamp`, name: 'A sapper’s lamp', says: 'It has a shutter, and it shuts so well that one could carry it through a powder store. On the foot is an arrow, and on the lid a small boat. It came to her in a box of saucepans.', days: 10, back: 'She holds it against the shadow on the wall. It fits. “Filled,” she says, and there is approval in it.' },
        { id: `${REST}.cloak`, name: 'A cloak of no colour', says: 'It was cut out of two old ones, by Strap Weng, one from each side. From any distance the two of them make a brown that nobody has ever fought for. The old lines let it by.', days: 10, back: '“Did anybody stop you?” she asks. Nobody did. “No,” she says. “They never do. I sometimes think that they are glad to see it.”' },
        { id: `${REST}.glass`, name: 'A field glass with one lens', says: 'One looks through it with one eye, and with the other one sees where one is putting one’s feet. She thinks that this is the better arrangement altogether.', days: 7, back: 'She breathes on the lens, and wipes it, and looks at you through it for a moment. “You have been sleeping badly,” says Quartermistress Xue.' },
      ],
    }],
    supplies: [{
      id: `${REST}.house`, place: REST, name: 'Forty people who dig',
      says: 'There are forty people to be fed, dressed and patched here, and the nearest town is in another land. “They come to dig up the past,” says Quartermistress Xue. “None of them ever thinks of bringing soap.”',
      wants: [
        { goods: [['minor_healing_pill', 5]], says: 'Somebody has put a spade through his boot. It is always the same foot, she says, whoever it is.' },
        { goods: [['steamed_spirit_rice', 6]], says: 'The cook has gone out to look at a trench, and is still looking at it. They have had cold turnip for two days.' },
        { goods: [['hemp_robe', 6]], says: 'It is red ground, and it does not wash out. She has given up on white. She wants shirts, and any colour will do that is red already.' },
        { goods: [['furn_waxCandle', 6], ['talisman_paper', 10]], says: 'Candles, and paper for the labels. They write until late. They will all be blind before they are forty, and every trench will have a very good label.' },
        { goods: [['twisted_rope', 8], ['wooden_parts', 12]], says: 'Rope and pegs, for marking out. The last lot is holding up the washing.' },
      ],
      ranks: ['Knows where the soap goes', 'Has a hook of their own', 'Counts as stores'],
      thanks: [
        'She shows you where it goes. It is the third shelf. From now on you are somebody who knows that, and people will ask you.',
        'There is a new hook by the door. Behind it a shadow has been painted, and it is the shape of your hat.',
        '“If I should ever fall down a hole,” says Quartermistress Xue, “you have the keys.” She does not give you the keys. She only wanted it said.',
      ],
    }],
    makers: [{
      id: `${REST}.straps`, place: REST, who: 'weng', name: 'Strap Weng’s bench',
      says: 'There is an awl, and wax, and a leg of a table that he pulls everything tight over. “Hide and iron,” says Strap Weng. “You bring it. I do not use what is found. It has held once.”',
      makes: [
        { what: 'iron_knuckles', n: 1, uses: [['iron_parts', 3], ['wolf_pelt', 1]], hours: 3 },
        { what: 'leather_nine_whip', n: 1, uses: [['wolf_pelt', 4]], hours: 5 },
        { what: 'furn_cushion', n: 1, uses: [['rabbit_fur', 3], ['lake_reed', 8]], hours: 6 },
        { what: 'beast_hide_robe', n: 1, uses: [['wolf_pelt', 5], ['twisted_rope', 2]], hours: 12, bond: 1 },
      ],
      done: '“Pull,” says Strap Weng. You pull. “Harder.” You pull as hard as you can. “There,” he says, “and that was only my left hand.”',
    }],
    tasks: [{
      id: `${REST}.survey`, title: 'Four places in red wool', land: L, gives: { insight: 'space' }, when: { hours: [6, 18] },
      asks: ['“I have forty people who want to know where they may go,” says Quartermistress Xue, “and a map with four holes in it. You look as if you could run. Do not go in. Go near enough to be able to say what it is, and then come back and tell me. I can send an expedition any day. I would sooner send it a card first.”'],
      parts: [
        { is: 'marks', says: 'Look at all four of them, from a distance.', marks: [
          at('lines', 'Two long lines, and between them people who go to and fro. They walk along the lines, never across. Whoever goes straight over, at an ordinary pace, is taken for a messenger.'),
          at('swords', 'A slope full of swords, standing upright in the ground, as if somebody had sown them. There is no rust on them and no bird on them. A humming comes from it, at about the height of the teeth.'),
          at('mound', 'It is a hill that somebody has piled up in a hurry. Up on it a man is fighting. He is alone, and he is winning, and it does not seem to please him. He always begins on the left.'),
          at('flag', 'A pole, and a flag, and no wind. It is flying all the same. Somebody comes to look after it: at the foot is a very small cushion of moss, with no weeds in it.'),
        ] },
        { is: 'solve', says: '“And in what order should I let them go?” she asks. “The mildest first.”', right: ['flag', 'lines', 'swords', 'mound'], wrong: '“Then I should be writing letters to their mothers,” says Quartermistress Xue. “Again.”', turns: [
          { id: 'mound', label: 'The man on the hill' }, { id: 'lines', label: 'The two long lines' }, { id: 'flag', label: 'The flag with no wind' }, { id: 'swords', label: 'The slope of swords' },
        ] },
      ],
      end: 'She threads the needle and gives it to you. “Whoever has been there puts it in,” she says. You are not good at it. Of all the places on the map, those are the four that everybody will be able to read.',
    }],
  },

  // ---- 332. The Iron Line
  {
    id: IRON,
    people: {
      zhu: {
        offers: [`${IRON}.vein`],
        works: [{ is: 'order', maker: `${IRON}.melt` }, { is: 'supply', house: `${IRON}.carts` }, { is: 'bench', craft: 'mining', label: 'Dig on his side of the line' }],
        asks: [
          { id: 'what', ask: 'Ask what the line is', says: '“Two rows of people leant on each other,” says Picker Foreman Hei, “with iron, and none of them would take a step back. They leant until it went into the ground. That is what it is. When people ask me what we dig for here, I say: stubbornness. It makes very good nails.”' },
          { id: 'needle', ask: 'Tell him what pulls a compass aside', says: 'He gets out a compass. It has been nailed to the wall, because it turns. “So it tells the truth,” says Picker Foreman Hei. He takes out the nail, and walks along the line with it, slowly, and at one place it swings right round and stands still. “Well,” he says. “Then we have been digging a yard too far to the left since my father’s time.”', when: [{ knows: 'redDust:compassThatWillNotSettle.pull' }, did(`${IRON}.vein`)] },
        ],
      },
    },
    newPeople: [{
      id: 'meng', by: 'line', name: 'Captain Meng', who: 'She has eleven people for a wall that wants forty.', look: 'guard', hours: [5, 24],
      lines: [
        { says: 'Stand over there a moment, will you? Between those two. Thank you. From a distance that was three.' },
        { says: 'Headquarters has written! They say that we are doing well. I read it out at roll call, twice. The straw ones took it very quietly.', when: [did(`${X}.captain`)] },
      ],
      asks: [
        { id: 'straw', ask: 'Ask about the straw men on the wall', says: '“Twenty-nine,” says Captain Meng. “Good men. They never complain, and in the wind they move. Those out there count us every night. As long as they get to forty, they go by.” She straightens a helmet with some straw sticking out of it. “This one I would make a corporal,” she says, “but it would only cause feeling.”' },
        { id: 'who', ask: 'Ask who counts them at night', says: '“The ones from the lines,” she says, “and behind them one who is a good deal taller. He does not count. He looks for where the wall is thinnest. If you are strong, and want something to do, he has a hill of his own. I should be obliged to you. So would he, I believe.”', when: [{ met: 'meng', days: 2 }] },
      ],
    }],
    newThings: [{
      id: 'heaps', by: 'line', name: 'The two heaps', use: 'Look at the right-hand heap', works: [{ is: 'bench', craft: 'forging', label: 'Use the foreman’s fire' }],
      text: [{ says: ['On the left is ore, as high as a house. On the right, under a tarpaulin, lie those that have been something. A cart comes for them from the Order on every tenth day.', 'Somebody has put a jar with daisies on the tarpaulin. The foreman says that it is to stop it from blowing away.'] }],
    }],
    makers: [{
      id: `${IRON}.melt`, place: IRON, who: 'zhu', name: 'The foreman’s furnace',
      says: 'A clay tower with a door at the foot, as high as the foreman. “Only from the left heap, or your own,” he says. He listens to every piece before it goes in. “I had one shout once,” says Picker Foreman Hei. “I took it out again. We apologised to each other.”',
      makes: [
        { what: 'copper_ingot', n: 1, uses: [['copper_ore', 5]], hours: 2 },
        { what: 'iron_ingot', n: 1, uses: [['iron_ore', 5]], hours: 3 },
        { what: 'refining_stone', n: 2, uses: [['forge_ash', 6], ['iron_ore', 2]], hours: 4 },
        { what: 'black_iron_ingot', n: 1, uses: [['black_iron', 3], ['cloud_pine', 1]], hours: 10, bond: 1 },
      ],
      done: 'He knocks on it, and holds it to his ear. “Nothing,” says Picker Foreman Hei, and beams. “It has not been anything yet.”',
    }],
    supplies: [{
      id: `${IRON}.carts`, place: IRON, name: 'The smithies’ carts',
      says: 'Three carts stand by the wall, and each has a board on it: Coldforge, Cinderforge, Slagfoot. What the smithies send for is not always there. “They write ‘black iron, plain’,” says Picker Foreman Hei. “Plain! From here!”',
      wants: [
        { goods: [['iron_ore', 10]], says: 'Coldforge wants ore that has never been anything. They had a horseshoe once that would only go forward.' },
        { goods: [['black_iron', 2]], says: 'Cinderforge wants two lumps of the black. They write that their fire is bored.' },
        { goods: [['copper_ore', 20]], says: 'Slagfoot wants copper, for kettles. “They are quite right,” says the foreman. “There are enough swords.”' },
        { goods: [['forge_ash', 15], ['iron_parts', 6]], says: 'The carts themselves want something for once: ash for the axles, and nails. One wheel has been held on for a month by a prayer.' },
      ],
      ranks: ['Can tell left from right', 'Is let into the furnace shed', 'Has an ear'],
      thanks: [
        'He has painted a small L on your left boot. “It is no reflection on you,” says Picker Foreman Hei. “I have one too.”',
        '“Come in and get warm,” he says, and holds the shed door open. There are two stools. The other has been empty since his father.',
        'He gives you a piece, and turns away while you listen to it. When you say “plough” he only nods. He has stopped checking.',
      ],
    }],
    tasks: [{
      id: `${IRON}.vein`, title: 'Where to put in the pick', land: L, again: true, pay: { itemId: 'iron_ore' }, when: { hours: [6, 19] },
      asks: ['“If you dig where it is black, you get what everybody has leant on,” says Picker Foreman Hei. “That goes on the right, and I have nothing from it but bad dreams. The real vein runs underneath. It does not show itself. But the ground above it cannot keep quiet about it.”'],
      parts: [{ is: 'guess', says: 'Where will you dig today?', tries: 2, wrong: 'You dig. It is a stirrup. The foreman takes it out of your hand, puts it on the right, and says good morning to it.', among: [
        { id: 'daisy', label: 'By the daisies', tell: 'There are daisies right up to the edge, all along, and all white. In one place they have a rim of rust red round every petal.' },
        { id: 'frost', label: 'Where the frost has gone', tell: 'It has frozen in the night, or else it is dew. There is one strip, as long as a man, where the ground is already dry.' },
        { id: 'puddle', label: 'By the puddle', tell: 'It is an ordinary puddle. On the water lies a skin with all the colours in it. You touch it, and it breaks like a plate, and so it is not oil.' },
        { id: 'ants', label: 'At the ants’ road', tell: 'The ants go straight across the line, as they do everywhere. At one place their road makes a bend round nothing at all.' },
        { id: 'sound', label: 'Where it sounds full', tell: 'You walk along it stamping. Tock, tock, tock. Then there is one step that says “tum”, like a jar with something in it.' },
      ] }],
      end: 'It rings, black and clean, and there is nothing else in the ring. “Ore,” says Picker Foreman Hei, and shuts his eyes for a moment. “Listen to that. As innocent as an egg.”',
      later: {
        asks: ['“It has gone deeper,” says Picker Foreman Hei. “It does that. Have a look what the ground says today.”'],
        ends: ['“Left,” says the foreman, without putting it to his ear at all. He goes away whistling.', 'Captain Meng has come down from the wall to watch. “It is so quiet,” she says of the ore. She would like to have it on the wall.', 'It rings. On the heap on the right something small rings with it. The foreman lays his hand on the tarpaulin until it has stopped.'],
      },
    }],
  },

  // ---- 333. Last Well
  {
    id: WELL,
    people: {
      kui: {
        offers: [`${WELL}.source`, `${WELL}.sieve`, `${WELL}.cover`, `${WELL}.round`, `${WELL}.ring`],
        works: [{ is: 'gift', likes: ['spirit_spring_water', 'twisted_rope', 'lotus_seed_cake', 'hemp_robe'], says: '“Does it want water?” asks Well Keeper Kui Liu, and holds it at arm’s length. When it is clear that it wants nothing he does not know what to do. In the end he gives you some water.' }],
        lines: [{ says: 'Two buckets! One for each stair. I pull with the left, and then I pull with the right. Nobody has had to wait since you were here, and they do not know what to do with themselves.', when: [did(`${WELL}.source`)] }],
        asks: [
          { id: 'wind', ask: 'Tell him that the reeds lean first', says: '“We have no reeds,” says Well Keeper Kui Liu. He goes out, and sticks a row of dry stalks along the wall, to the north. He sits and looks at them for a whole afternoon. “They lean!” he shouts, and has the lid on before there is any wind at all. He has never in his life been early before.', when: [{ knows: 'blackwindMarsh:whereTheWindIsBlack.blackWind' }] },
          { id: 'never', ask: 'Ask why they never fought over it', says: '“It was in both their orders,” he says. “I have seen them. They hang in the record house, side by side. ‘The well is not to be mentioned.’ So nobody mentioned it. They drank, and said nothing. It is the longest peace that there has ever been in this land, and it was a matter of embarrassment.”' },
          { id: 'crack', ask: 'Tell him how a cistern goes dry', says: '“As wide as a finger,” says Well Keeper Kui Liu. He looks at his own, on both sides. “And a whole town.” He goes down the steps, and is gone for a good while, and when he comes up one of his ears is wet. “Right at the bottom,” he says. “All the way round. I shall do that whenever the moon is new.”', when: [{ knows: 'cloudpiercer:oldCloudsaddle.drying' }] },
        ],
      },
    },
    things: {
      well: { text: [
        { says: ['Two flights of steps go down to it, and over it hang two buckets, one to each side. The second is new. On the rope somebody has made a knot for every household in the village.'], when: [did(`${WELL}.source`)] },
      ] },
    },
    newThings: [
      {
        id: 'lid', by: 'well', name: 'The lid of the well', use: 'Lift one end of it', hidden: { until: [did(`${WELL}.cover`)] },
        text: [{ says: ['Six shields, side by side, on two old spear shafts. Three have the hill’s mark and three the river’s. They have been put down turn about, because in that way they lock.', 'In a dust storm it makes a noise like applause.'] }],
      },
      {
        id: 'seep', by: 'well', name: 'A door behind the lowest step', use: 'Listen at it', hidden: { until: [did(`${WELL}.source`)] }, seat: 'It is dark, and as cool as the inside of a melon. Beside you there is a drop, and after a time another. It is in no hurry at all.',
        text: [{ says: ['Behind it is a passage, as high as a child, and at the end of that the rock is wet. That is the whole of the source. It comes a drop at a time, out of a crack that one could stop up with a thumb.', 'In front of it lie two small cushions, side by side, and the river’s knot is on one of them and the hill’s on the other.'] }],
      },
    ],
    changed: [
      { id: 'wellLid', when: [did(`${WELL}.cover`)], model: 'shieldLid', by: 'well' },
      { id: 'wellBucketTwo', when: [did(`${WELL}.source`)], model: 'waterTrough', by: 'well' },
      { id: 'sieveJars', when: [did(`${WELL}.sieve`)], model: 'goodsJars', by: 'well' },
    ],
    tasks: [
      {
        id: `${WELL}.source`, title: 'Behind the lowest step', land: L, when: { hours: [5, 20], done: [`${WELL}.queue`] },
        asks: ['The bucket comes up only half full. It has done that since the spring. “It is getting tired,” says Well Keeper Kui Liu. He has told nobody. “My father said that there is somebody who looks after it, further in. I thought that it was a way of speaking. But behind the lowest step there is a hinge.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'lamp', marks: [
          at('step', 'It is a hinge. The step swings up like the lid of a chest, and there is a passage behind it, and it has been swept. That was a long time ago.'),
          at('names', 'Two rows of names on the wall, with dates. They took turns to clean it out, one from the hill and one from the river, every tenth day. They went on for three years after the battle.'),
          at('crack', 'The rock is wet. The crack is as long as your hand, and it is choked with fine red silt. A thousand years of that have come down with it, a grain at a time.'),
          { id: 'cleared', after: 25, says: 'You scrape it out with a spoon. Somebody has left a spoon there for the purpose. It drips, and drips faster, and then there is a thread of water as thick as a straw.' },
          at('signed', 'There is room under the last name. You put yours, and then you see that you are standing exactly between the two rows.'),
        ], spoilt: { lamp: 'The lamp went out, from a drop. It is very dark, and you can hear exactly where the crack is. You feel your way back for a light.' } }],
        end: 'By the evening the water stands a whole step higher. Kui Liu lets down the bucket, and it comes up full, and he does not know where to put it. The next morning he buys a second.',
      },
      {
        id: `${WELL}.sieve`, title: 'Clean enough for a child', land: L, again: true, pay: { itemId: 'steamed_spirit_rice' }, when: { hours: [6, 19], done: [`${WELL}.queue`] },
        asks: ['After rain the red comes through. “Grown-ups can drink it,” says Well Keeper Kui Liu. “They only dream. For the children I put it through the jar.” The jar has to be packed anew each time, and in the right order, or else one gets sand with a taste of water.'],
        parts: [{ is: 'solve', says: '“From the bottom,” he says. “What is coarse holds up what is fine. The black takes out the taste, and it has to lie where the sand can keep it down. The cloth is for me, so that I can sleep.”', right: ['pebbles', 'gravel', 'charcoal', 'sand', 'cloth'], wrong: 'What comes out at the bottom is black, and there is a pebble in it. Kui Liu drinks it, so as not to hurt your feelings.', turns: [
          { id: 'sand', label: 'Fine sand' }, { id: 'pebbles', label: 'Pebbles' }, { id: 'cloth', label: 'The cloth' }, { id: 'charcoal', label: 'Charcoal' }, { id: 'gravel', label: 'Gravel' },
        ] }],
        end: 'It takes an hour for the first cup. Seven children stand and watch it fill. Nobody has ever got them to stand still for anything else.',
        later: {
          asks: ['“It has rained,” says Well Keeper Kui Liu. The jar is standing there empty and scrubbed. “You do it. Your last one had no taste at all. People asked me whether it was water.”'],
          ends: ['The smallest is given the first cup. She drinks half, and pours the other half carefully back into the well, so that it shall have some too.', 'It runs clear. Kui Liu holds it up to the light and looks through it at the village. It looks very well, he says.', 'A cart from Second Planting has stopped, and somebody has written down the order of the layers on his arm.'],
        },
      },
      {
        id: `${WELL}.cover`, title: 'A lid out of six shields', land: L, when: { hours: [5, 21], done: [`${WELL}.queue`] },
        asks: ['When the dust comes over the plain it takes them three days to get the well clean again. “It wants a lid,” says Well Keeper Kui Liu. “We have no wood. There is only one thing that we have plenty of here, and I do not like to ask for it.” In the shed lie six shields, that the Order had back and sent here. “They said that nobody could mind,” he says.'],
        parts: [
          { is: 'give', says: 'Something to hold them together.', gives: [[{ itemId: 'iron_parts', qty: 6 }], [{ itemId: 'twisted_rope', qty: 6 }]] },
          { is: 'marks', says: 'Carry them down and lay them over the well, before the wind is here.', inOrder: true, within: 60, holding: 'shield', marks: marks('hill1', 'river1', 'hill2', 'river2', 'hill3', 'river3') },
        ],
        end: 'The dust goes over. Under the lid it is as quiet as in a cupboard. It was made for one man each, and it now covers forty. “That is how it was meant, I dare say,” says Kui Liu, “more or less.”',
      },
      {
        id: `${WELL}.round`, title: 'Water for those who have none', land: L, again: true, order: {}, when: { hours: [5, 17], done: [`${WELL}.source`] },
        asks: ['Now that there is some over, Kui Liu cannot sleep for thinking who has none. “The Iron Line,” he says. “They drink out of a ditch, and the captain says that it is character. Would you?” There is a yoke with two jars, and he has tied the lids on with a bow.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'yoke', marks: [{ id: 'steps' }, at('stone', 'You put it down at the milestone. A dog comes, and looks, and you give him some out of your hand.'), at('wall', 'Captain Meng has them all come by, one at a time. She drinks last, and after that she says nothing about character.')], spoilt: { spilt: 'One jar has gone over, and the road has drunk it. It is red ground, and it did not leave so much as a spot. You go back to the steps.' } }],
        end: 'On the way home the empty jars hum in the wind, one a little lower than the other. By the time that you are back at the well you know the tune.',
        later: { asks: ['The yoke is ready, and the bows are tied. “They have sent back the jars,” says Well Keeper Kui Liu, “washed. With what, I ask you?”'], ends: ['The foreman has listened to a jar, before he drank. “Rain,” he said. “A long time ago.”', 'One of the straw men has been given a cup as well. It is in case anybody is counting.', 'They have put up a shelf for the jars. Over it stands: WATER, NOT TO BE MENTIONED.'] },
      },
      {
        id: `${WELL}.ring`, title: 'A ring a little lower', land: L, sub: 'Well Keeper Kui Liu', gives: { skill: 'mining' }, when: { hours: [5, 20], done: ['cloudpiercer:oldCloudsaddle.jars', `${WELL}.source`] },
        asks: ['“I am not a man who worries,” says Well Keeper Kui Liu. He has been up all night with a lamp. The jar by his own door has a ring in it, and the ring is a little lower than one would have thought. He has told nobody. You have stood in a town where that was how it began, and looked into four jars, one after another.'],
        parts: [{ is: 'solve', says: 'What does one do about it, and in what order?', right: ['mark', 'ear', 'finger', 'clay'], wrong: 'Kui Liu nods. He would nod if you told him to paint it. “I dare say that is what they said up there, too,” he says. Begin again, before anybody touches a bucket.', turns: [{ id: 'ear', label: 'Put an ear to the wall, at the very bottom' }, { id: 'deeper', label: 'Dig it deeper' }, { id: 'clay', label: 'Stop it with clay and hemp' }, { id: 'mark', label: 'Draw nothing, and mark the water' }, { id: 'year', label: 'Say that it is a dry year' }, { id: 'finger', label: 'Feel for a crack as wide as a finger' }] }],
        end: 'It was right at the bottom, where nobody thinks of putting an ear. It had been whistling, very softly, for nobody knows how long. Now it says nothing. In the evening Kui Liu goes round to every house in the village, and tells them that nothing has happened.',
      },
    ],
  },
];
