// DRAFTS: what is done at the new places of the Battlefield of Fallen Gods (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). Who stands
// there is spots/lands/fallenBattlefield.ts. The owner said yes to them on 25 December 2026, and what ships is written from here.
//
// The two armies have no names here, only what the living call them: the river army, which came up in boats and knotted its belts
// on the right, and the hill army, which held the heights, knotted them on the left, and lost.
import type { Mark, Task } from '../types';

const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const L = 'fallenBattlefield';

export const FALLEN_BATTLEFIELD_TASKS: Task[] = [
  // ---- The Order of the Level Grave
  {
    id: `${L}:orderOfTheLevelGrave.bearer`, title: 'Bring him in', land: L, keep: 'a bearer’s sash', use: { is: 'show', to: `${L}:washingStone.she`, says: 'She takes the sash from you, and finds the one place on it, and washes that, and nothing else. “He held on to it,” she says. “They do. It is only a hand.” When it has dried you cannot see where it was. She folds it along the old folds.' },
    asks: ['There is no door in the Order’s gate, so there is nothing to knock on. Elder Duan Ping looks at your back and not at your face. “One is lying out by the gorge path,” she says. “He has been very patient. Would you bring him in?”'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'bier', marks: [at('gorgePath', 'He weighs very little. The knot of his belt is on the left, so he held the hill. Nobody has asked you to look.'), { id: 'bend' }, { id: 'hall' }], spoilt: { down: 'You set him down in the road. That is not done. Go back to where he was lying, and begin again.' } },
      { is: 'solve', nextDay: true, says: '“His name first, if we have it, so that he knows who is meant. Then himself. Then his boots, beside him and not on him, because he has walked enough. Then the earth. The stone is last, and it lies flat.”', right: ['name', 'body', 'boots', 'earth', 'stone'], wrong: '“He has time,” says the elder. “Begin again, and do it in order.”', turns: [
        { id: 'boots', label: 'Set his boots beside him' }, { id: 'stone', label: 'Lay the stone' }, { id: 'name', label: 'Say his name' }, { id: 'earth', label: 'Fill in the earth' }, { id: 'body', label: 'Lay him down' },
      ] },
    ],
    end: 'The stone is plain, and level with all the others. You walk back to the gate and turn round, and cannot tell any more which one it is. “No,” says Elder Duan Ping. “That is what we do here.”',
  },
  {
    id: `${L}:orderOfTheLevelGrave.helmet`, title: 'Three names in one helmet', land: L, when: { done: [`${L}:orderOfTheLevelGrave.bearer`] },
    asks: ['Lu Shuzhen keeps the record house. On her desk is a helmet with writing inside it. “Three men owned this,” she says, “one after the other. It is the third that we have found.”'],
    parts: [
      { is: 'marks', says: 'Read what is scratched inside.', inOrder: true, marks: [
        at('first', '“BA”, cut deep, with a star after it. It must have been his first helmet.'),
        at('second', '“Ba’s friend.” He has left the star as it was.'),
        at('third', 'The third has written very small. “Ba and his friend were here.” He has put no name of his own.'),
      ] },
      { is: 'choose', says: 'The line in the book is still empty. She has inked the brush.', options: [
        { id: 'friend', label: 'Write: a friend of them both', says: 'She writes it out in full, and it is the longest entry on the page. “It is also the only one that I would call a description,” she says.' },
        { id: 'three', label: 'Write all three on the one line', says: 'It is against the rule, so she reads the rule again, aloud, twice. It says one line for each grave. It says nothing about how many may be in it.' },
        { id: 'empty', label: 'Leave it empty', says: 'She leaves it, and presses her seal beside it, so that nobody who comes after will think that it was forgotten.' },
      ] },
    ],
  },
  {
    id: `${L}:orderOfTheLevelGrave.stand`, title: 'Ask him how it went', land: L, gives: { insight: 'death' }, when: { hours: [20, 4], done: [`${L}:orderOfTheLevelGrave.bearer`] },
    asks: ['Some of them get up at night and go on with it. The Order sends one person, with no weapon. “You need not tell him that it is over,” says Elder Duan Ping. “Everybody has told him that. Ask him how it went.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('spearLine', 'He comes along the line of spears, keeping step with people who are not there.'),
      { id: 'asked', after: 15, says: 'You ask him. The point of the spear comes down until it is looking at the ground.' },
      { id: 'heard', after: 40, says: 'He has no voice. He shows you with his hands: here, and here, and then all of them, from the left.' },
      at('grave', 'He sees the place that has been dug. He takes off his helmet, and points at himself, to be sure.'),
    ], spoilt: { ran: 'You ran, and he did what he was taught to do when somebody runs. The bearers have pulled you out by the collar. Get your breath, and begin again.' } }],
    end: 'You help him with the strap. He lies down on his side, with one hand under his cheek.',
  },

  // ---- The Gravedigger General's Rows
  {
    id: `${L}:gravediggerGeneralsRows.line`, title: 'The only straight line', land: L,
    asks: ['Nothing on the north plain is straight. The roads go round things, and even the grass leans. Then you see a flat stone, and ten paces further on another, and ten paces on from that.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('row1', 'It is a grave, squared at the corners. The next is exactly like it, and so is the next.'),
      at('row2', 'You have counted two hundred, and the row goes on. None of them has been hurried.'),
      at('bowl', 'On one stone stands a covered bowl, with a spoon laid across it. On the lid is the mark of the Order.'),
      at('spade', 'Here the row stops. A spade is standing in the ground. The handle is warm.'),
    ], spoilt: { strayed: 'You cut a corner. At once there are only mounds, every way, and none of them in line with any other. Begin again at the first stone.' } }],
    end: 'An old man is sitting on the edge of the next one with his feet in it, eating rice. He moves up to make room.',
  },
  {
    id: `${L}:gravediggerGeneralsRows.dig`, title: 'As long as he digs', land: L, gives: { body: true }, when: { done: [`${L}:gravediggerGeneralsRows.line`] },
    asks: ['He has not said how many, or for whom, or until when. There is a second spade against the wall of the hut. It has been oiled.'],
    parts: [
      { is: 'marks', says: 'Dig when he digs. Stop when he stops.', inOrder: true, holding: 'spade', marks: [{ id: 'begin' }, { id: 'noon', after: 40, says: 'He has stopped. He shuts one eye, looks along the edge, takes off a piece of earth the size of a coin, and goes on.' }, { id: 'evening', after: 40 }] },
      { is: 'marks', nextDay: true, says: 'He has begun without you, but only just.', inOrder: true, holding: 'spade', marks: [{ id: 'begin' }, { id: 'noon', after: 60, says: 'Towards noon he speaks. The word is “roots”. You go round them.' }, { id: 'evening', after: 40 }] },
      { is: 'choose', nextDay: true, says: 'It is finished. Now one of you has to get in, to see whether it is long enough.', options: [
        { id: 'me', label: 'Get in', says: 'It is cold at the back, and there is a great deal of sky. He sits on the edge and lets you have as long as you like.' },
        { id: 'him', label: 'Let him', says: 'He lies down and folds his hands and shuts his eyes, and he looks so comfortable that you do not know where to look. “Too short,” he says after a time. It is not too short. He gets up.' },
        { id: 'spade', label: 'Measure it with the spade', says: 'You do. It is right to the width of a finger. “Yes,” he says. “That is how I do it as well.” He had only wondered about you.' },
      ] },
    ],
  },

  // ---- Quarrel's End Ford
  {
    id: `${L}:quarrelsEndFord.quarrel`, title: 'This year’s quarrel', land: L, keep: 'a blown egg with a verdict on it', use: { is: 'shelf', line: 'A blown egg. The verdict goes round it, so that one has to turn it to read it, and by the time one has got to the end one has come over to the other side.' },
    asks: ['Two villages fought here over the toll, until somebody thought of a wedding. Since then they have had one small quarrel every autumn, so as not to lose the knack. This year’s is about a hen. She lives on the east bank, and she lays on the west.'],
    parts: [
      { is: 'marks', says: 'Hear everybody who has a claim.', marks: [
        at('east', '“I feed her,” says Gou Dazhen. “What is an egg? Last week’s barley.”'),
        at('west', '“She walks on to the ferry by herself,” says Ke Fugui. “Ask yourself why.”'),
        at('ferryman', '“She has never once paid,” says the ferryman.'),
      ] },
      { is: 'choose', says: 'Both banks have brought stools. Whose are the eggs?', options: [
        { id: 'east', label: 'Whoever feeds her', says: 'The east bank cheers. The west bank groans, and of the two it is the groan that sounds the happier. They have already thought of something for next year.' },
        { id: 'west', label: 'Whoever’s bank she lays on', says: 'Gou Dazhen takes it standing. That evening she has the henhouse carried on to the ferry, with the hen in it, and then she gets on too, with her bedding.' },
        { id: 'ferry', label: 'One egg in seven to the ferry', says: 'Nobody had thought of the ferryman. Both banks begin to count on their fingers. He has gone red to the ears, and does not know what to do with his hat.' },
      ] },
    ],
    end: 'Then there is the feast, on trestles, half on one landing and half on the other. As the judge you may favour neither. You eat in the ferry.',
  },
  {
    id: `${L}:quarrelsEndFord.rope`, title: 'Mind the ferry', land: L, pay: { stones: 7 }, again: true, when: { hours: [7, 18] },
    asks: ['Shui Ada has been asked to lunch on both banks, and to say no to either would be this year’s second quarrel. “Pull hand over hand,” he says, “and lean upstream. If they talk to you about the old toll, you are deaf. I have been deaf since I was married.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'ferryRope', marks: [
      { id: 'east' }, at('middle', 'In the middle a man stands up to point out where the old toll post was. A dozen people tell him to sit down, from both sides of the argument.'), at('west', 'They pay in walnuts, and count them into your hand aloud, so that the other bank can hear.'), { id: 'back' },
    ], spoilt: { lost: 'You let the rope run. You are a long way down the river, and people on both banks are pointing and are in complete agreement. Begin again from the east landing.' } }],
    end: 'He comes back very slowly, with a hand on his stomach. He has had to finish everything, twice.',
    later: {
      asks: ['“Lunch,” says Shui Ada. “Both of them again. I have let out my belt.” He puts the rope into your hands. “Lean upstream, and you are deaf.”'],
      ends: [
        'Today a woman took a door across on her back, and left it a little open, to talk. Shui Ada wants to know whether she paid for one or for two.',
        'He comes back with a covered dish from each bank. If anybody asks, he says, he finished them both.',
        'One boy has been across four times, there and back, for the ride. “My nephew,” says Shui Ada. “They are all my nephews.”',
      ],
    },
  },
  {
    id: `${L}:quarrelsEndFord.hoe`, title: 'What else it can do', land: L, keep: 'a hoe that used to be a spear', use: { is: 'show', to: `${L}:secondPlanting.tian`, says: 'Tian Youliang tries it along the string. It goes off to the left, round something that is not there. He tries again, and it does it again. Then he gets up and moves the string. “That is quicker,” he says. “And the beans will not mind. They go round things as well.”' },
    asks: ['Half of what is ploughed up here has an edge on it. “This was a spearhead,” says the smith, “and there is good iron in it yet, but the rust has been at the middle. Bring me something to put where the rust was.”'],
    parts: [
      { is: 'give', says: 'He wants plain iron.', gives: [[{ itemId: 'iron_ore', qty: 2 }], [{ itemId: 'iron_parts', qty: 2 }]] },
      { is: 'marks', says: 'He holds. You strike.', inOrder: true, holding: 'hammer', marks: [{ id: 'heat', after: 10 }, at('flat', '“Flatter,” he says. “It is going to be pushed into the ground, not into somebody.”'), { id: 'bend' }, { id: 'quench' }] },
    ],
    end: 'He tries it on the bit of earth behind the smithy, and gets as far as digging over the whole bed. He hands it to you, with a radish. “It pulls to the left,” he says. “It will always want to go round a shield.”',
  },

  // ---- The Pang Drill Yard
  {
    id: `${L}:pangDrillYard.dawn`, title: 'The gap in the line', land: L, pay: { itemId: 'steamed_spirit_rice' }, again: true, when: { hours: [5, 8] },
    asks: ['Every morning the Pangs form up for a battle that was lost a thousand years ago. There is a gap on the left. “Stand there,” says Pang Jinhua. “Move when I call. If you look down at your feet, the enemy will look at them too.”'],
    parts: [{ is: 'marks', inOrder: true, within: 45, holding: 'spear', marks: marks('stand', 'forward', 'kneel', 'turn', 'close', 'back') }],
    end: 'They salute the field. A hare gets up out of it, sees thirty-four spears, and has clearly seen them every day of its life. Then there is porridge, by ranks, from the left.',
    later: {
      asks: ['The Pangs are forming up, and there is a gap on the left. “You know where,” says Pang Jinhua. “Eyes up.”'],
      ends: [
        'They salute the field. Pang Jiulao has done the whole drill sitting down, with his porridge spoon, and was ahead of everybody.',
        '“Somebody was late on the turn,” says Pang Jinhua. The whole line looks at the ground. It was not you. You look at the ground too.',
        'They salute the field. The hare has brought another hare, to show it.',
      ],
    },
  },
  {
    id: `${L}:pangDrillYard.stakes`, title: 'Three against forty', land: L, gives: { art: 'cat_formation_threeStakesGuardingArray' }, when: { done: [`${L}:pangDrillYard.dawn`] },
    asks: ['Pang Jiulao is ninety-one, and drills sitting down. He has three bamboo stakes across his knees, and a rope. “In a line you are only as clever as the man beside you,” he says. “This is for when there is no man beside you.”'],
    parts: [{ is: 'solve', says: '“One stake where they would like to come. One where you would like them to go. The rope between those two, and slack, so that they despise it. The third stake goes in behind your own back, last of all, and you do not mention it to anybody.”', right: ['come', 'go', 'rope', 'behind'], wrong: '“Dead,” says Pang Jiulao cheerfully. “Up you get. My sister was killed on that one for a whole summer.”', turns: [
      { id: 'rope', label: 'Hang the rope, slack' }, { id: 'behind', label: 'A stake behind your back' }, { id: 'go', label: 'A stake where they should go' }, { id: 'come', label: 'A stake where they would come' },
    ] }],
    end: 'Six children charge you with brooms. All six finish up in the cabbages, and not one of them can say at what point it was decided.',
  },
  {
    id: `${L}:pangDrillYard.whistle`, title: 'Three people’s worth of a whistle', land: L, keep: 'a bone whistle', use: { is: 'opens', at: `${L}:dogsOfTheLeftWing.paw`, says: 'You stand by the stone with the paw mark, and blow it, very softly. Nobody comes out. But from behind the rocks, all round you, there is one short sound. It is made by about twenty tails, on gravel.' }, when: { done: [`${L}:pangDrillYard.dawn`] },
    asks: ['In the armoury hangs the whistle that called in the hounds of the left wing. Nobody living has heard it blown properly. But three of the family have each been left a piece of it, and it turns out that none of them has ever mentioned it to the others.'],
    parts: [
      { is: 'marks', says: 'Ask them for their pieces.', marks: [
        at('daoshan', '“A long one to begin with,” says Pang Daoshan. “As long as it takes to pull on a boot.”'),
        at('jinhua', '“Then you take a breath, and they have to hear it,” says Pang Jinhua. “That is not the gap between. It is part of it.”'),
        at('jiulao', '“Two short ones, at the end,” says Pang Jiulao. “Like a tail against a door.”'),
      ] },
      { is: 'solve', says: 'Now all of it, from the beginning.', right: ['long', 'breath', 'short', 'short'], wrong: 'Nothing comes of it, except that every hen in the yard lies down.', turns: [{ id: 'short', label: 'A short one' }, { id: 'breath', label: 'A breath' }, { id: 'long', label: 'A long one' }] },
    ],
    end: 'It is hardly a sound at all. Then, a long way off, down in the river gorge, something answers it. Every Pang in the yard has turned to face the same way.',
  },
  {
    id: `${L}:pangDrillYard.children`, title: 'Seven tomorrow', land: L, when: { done: [`${L}:pangDrillYard.dawn`] },
    asks: ['Pang Daoshan is the head of the family, and he has not slept. His son will be seven tomorrow. At seven they are given a spear and a place in the line. “Against whom?” the boy has asked him.'],
    parts: [
      { is: 'marks', says: 'Find out what the others say.', marks: [
        at('jiulao', '“I have drilled for eighty-four years, and nobody has come,” says Pang Jiulao. “I count that as holding the position.”'),
        at('jinhua', '“It is the one hour of the day when we are all in one place,” says Pang Jinhua, “and nobody has started on anybody yet.”'),
        at('boy', '“I do not mind getting up,” says the boy. “I only want to know whether we win.”'),
      ] },
      { is: 'choose', says: '“You have stood in the line,” says Pang Daoshan. “Should they go on?”', options: [
        { id: 'on', label: 'They should go on', says: 'In the morning there is a very short spear at the end of the line. He is out of step for the whole of it, and the whole line, one after another, changes step to suit him.' },
        { id: 'sleep', label: 'Let the children sleep', says: 'They sleep until the sun is on the blankets, for one day. On the second they are sitting along the wall in their nightshirts, calling out who is late on the turn.' },
        { id: 'win', label: 'Let somebody win', says: 'So every seventh morning there are now two armies, and it is settled with a beanbag. Pang Jiulao has been taken prisoner four times. He surrenders to whoever has the cake.' },
      ] },
    ],
  },

  // ---- Pickers' Row
  {
    id: `${L}:pickersRow.hands`, title: 'A picker with clean hands', land: L,
    asks: ['There is a street where the finds are sold, and no picker will tell you where. “Ask one with clean hands,” a mourner says. Five of them are sitting outside their tents. They have all been digging since first light, or so they will tell you.'],
    parts: [{ is: 'guess', says: 'Which of the five has not been digging?', tries: 2, wrong: '“A street? Here?” they say, and pat you on the shoulder. You will be brushing that off for days.', among: [
      { id: 'tent', label: 'The one mending a tent', tell: 'The canvas here is the colour of the ground. Along one seam the thread is new, and white, and white all the way.' },
      { id: 'bun', label: 'The one eating a bun', tell: 'The cook has handed round the buns. A few minutes later every bun that is left has a black thumb in it, but for one.' },
      { id: 'dog', label: 'The one with the dog', tell: 'All the dogs here are brown with mud. One of them has just been stroked, and where the hand went it is still yellow.' },
      { id: 'hat', label: 'The one asleep under a hat', tell: 'Somebody has pulled a straw hat down by the brim, and there is no mark on the brim.' },
      { id: 'cards', label: 'The one dealing cards', tell: 'They are playing with a greasy old pack. After one of them has dealt, you can still read the cards.' },
    ] }],
    end: 'They look at their hands as if the hands had said something. Then: “Behind the third spoil heap. Say that you are somebody’s nephew. Everybody is.”',
  },
  {
    id: `${L}:pickersRow.mud`, title: 'Sold as found', land: L, pay: { itemId: 'iron_ore' }, again: true, when: { done: [`${L}:pickersRow.hands`] },
    asks: ['Finds are sold the way they come up, in the mud and by weight. Then there is a bucket. “You say what it is first, and wash it after,” says Old Ren at the assay table. “The other way round is only shopping.”'],
    parts: [{ is: 'guess', says: 'It is the size of a loaf, and it is mostly mud. What is in it?', tries: 2, wrong: 'Old Ren laughs so much that she has to hold on to the table. “Try again, nephew.”', among: [
      { id: 'bell', label: 'A bell', tell: 'You turn it over. Something inside it moves a little later than the rest.' },
      { id: 'stirrup', label: 'A stirrup', tell: 'It is a ring with one flat side. The flat side has worn thin, and more on the left.' },
      { id: 'ladle', label: 'A ladle', tell: 'One end is as round as a fist. The other has a bend in it, just where one would hang it on the edge of a pot.' },
      { id: 'mirror', label: 'A mirror', tell: 'A flake of mud comes away under your thumb. Behind it is a very small piece of sky.' },
      { id: 'lock', label: 'A lock', tell: 'It is far too heavy for the size of it. There is one small hole, and a root has grown in, and turned.' },
      { id: 'buckle', label: 'A buckle', tell: 'You close your hand on it, and one end of it pricks you. The rest is only cold.' },
      { id: 'whistle', label: 'A whistle', tell: 'You blow the mud off, close to. Something in there clears its throat.' },
    ] }],
    end: 'It goes into the bucket, and comes out with a shape. She sets it on the shelf with the others, all facing the street, and pays you out of the scrap box.',
  },
  {
    id: `${L}:pickersRow.ring`, title: 'It was not lost', land: L, keep: { back: 'mud to the elbows, and an easy mind', sell: 'a receipt for one ring, plain', keep: 'a ring that says “Back by harvest”' }, use: { back: { is: 'show', to: `${L}:orderOfTheLevelGrave.chu`, says: 'Chu Dali looks at your sleeves, and asks nothing. He holds a spade up against you, and marks a place on the handle with his thumb. “One of ours had the lantern,” he says. “I was told that you went in up to the shoulder. Somebody ought to have given you a spade.”' }, sell: { is: 'show', to: `${L}:pickersRow.yan`, says: 'Mr Yan knows the paper before you have unfolded it. He takes out a pencil and crosses through “plain”. Then he stands there with the point on the page. “What would you call it?” he says. In the end he writes “as promised”, and gives it back to you to keep.' }, keep: { is: 'show', to: `${L}:letterCart.xin`, says: 'Old Xin reads the three words, and takes off his hat. “No name,” he says. “Then one has to find out whom they were fond of.” He copies it on to a slip, puts the slip in the cart, and gives you back the ring. “You mind that,” he says. “I shall ask on the way. If I should be going that way.”' } }, when: { done: [`${L}:pickersRow.mud`] },
    asks: ['In today’s mud there is a glove, and in the glove a ring. The glove had been sewn shut. “Ah,” says Old Ren, and puts down her lens. “That one was not dropped. Somebody buried that on purpose. I am going to look at the weather for a while. Do what you like.”'],
    parts: [{ is: 'choose', says: 'Inside the band there are three words: “Back by harvest.”', options: [
      { id: 'back', label: 'Put it back where it came from', says: 'Somebody shows you the hole. You are in it to the shoulder when a lantern is held over you. It is a bearer of the Order. They have hunted this street for years, and they hold the lantern steady, and do not ask.' },
      { id: 'sell', label: 'Sell it to the buyer from the city', says: 'He weighs it and pays you, and it is a fair price. He has not looked inside the band. You do not tell him.' },
      { id: 'keep', label: 'Keep it', says: 'It fits none of your fingers. Within a week you are turning it round and round while you think about something else.' },
    ] }],
  },

  // ---- The Sappers' Town
  {
    id: `${L}:sappersTown.lids`, title: 'Two well covers', land: L,
    asks: ['Two well covers lie side by side near the Fens road. One of them covers a well. The other is a door.'],
    parts: [{ is: 'guess', says: 'Which one do you climb into?', tries: 1, wrong: 'It is a well. It is a deep one, and you see all of it twice, once going down and once coming up. Look again tomorrow, before you climb.', among: [
      { id: 'left', label: 'The left one', tell: 'The rim of the right one has been cut by ropes, a hundred grooves, as fine as a comb. On the left one there is not a scratch.' },
      { id: 'right', label: 'The right one', tell: 'You drop a pebble down each. The left one says: plop. The right one says nothing for a moment, and then it says: floor.' },
    ] }],
    end: 'There are twenty-six rungs, each wrapped in rag, so that nobody would hear a boot. At the bottom is a row of pegs for coats.',
  },
  {
    id: `${L}:sappersTown.drum`, title: 'Arrows and boats', land: L, when: { done: [`${L}:sappersTown.lids`] },
    asks: ['Both armies dug here, under the road, each to get beneath the other. A listening drum still stands at the first fork: a skin over a jar. Put it on the floor and lay an ear to it, and it will tell you which piece of roof is thinking of coming down.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'listeningDrum', marks: [
      at('fork', 'The hill men marked their way with arrows, cut with a pick. The other tunnel has little boats, in chalk.'),
      at('fall', 'The drum ticks like a stove going cold. You wait, and a barrowload of roof comes down where you would have been.'),
      at('listen', 'Arrows and boats are only a wall apart here. On both sides of it, at the same height, somebody has written: LISTEN.'),
      at('gap', 'There is a hole as high as a man, broken from both sides at once. The edges have been tidied up afterwards.'),
    ], spoilt: { fell: 'You went on without asking the drum. It is nothing that a brush will not take off. Begin again at the fork.' } }],
    end: 'Past it is a mess hall with one long table. If you look underneath, it is two tables, and one of them stands on three folded maps.',
  },
  {
    id: `${L}:sappersTown.pegs`, title: 'Whose turn it is', land: L, when: { done: [`${L}:sappersTown.drum`] },
    asks: ['On the wall of the mess hall hangs a board with four words on it, WATER, BREAD, LISTENING and DISHES, and a row of pegs, boats and arrows. Somebody was next for the dishes when they all went up. There are twelve bowls in the trough.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'water' }, { id: 'bowls', after: 20, says: 'Each has an arrow or a boat on its foot. Going by the chips, nobody ever looked.' }, { id: 'shelf' }, at('peg', 'In the box under the board there is one peg left. Nothing has been carved on it.'),
    ] }],
    end: 'You put it in the board, beside DISHES. That is you done. After you it goes boat, arrow, boat, arrow, to the end of the row.',
  },

  // ---- The Parley Table
  {
    id: `${L}:parleyTable.river`, title: 'The seat that faces the hill', land: L, when: { hours: [18, 23] },
    asks: ['Two generals sat at this table on the evening before. They sit here still, at dusk, and have the same talk. On this side sits the one who came up the river. There is room on the bench beside him.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'sit' }, { id: 'heard', after: 40 }], spoilt: { left: 'You got up in the middle. They wait, with their mouths a little open, until you sit down again. It begins from the beginning.' } }],
    end: '“He gave me cold tea,” says the shade beside you. “He told me that he could hold his hill all winter, and I know a threat when I hear one. So I said that we had boats. He went white. I thought: good.”',
  },
  {
    id: `${L}:parleyTable.hill`, title: 'The seat that faces the river', land: L, when: { hours: [18, 23] },
    asks: ['On this side sits the one who held the hill. It is the same bench, and the same evening. They have come to the part with the tea.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'sit' }, { id: 'heard', after: 40 }], spoilt: { left: 'You got up in the middle. The tea is poured back into the pot. It begins from the beginning.' } }],
    end: '“I could not let him see how few fires we had,” says the shade. “So the tea was cold. I said that we could hold out all winter. We had food for four days. Then he said that they had boats, and I thought: they are going home. I was too glad to speak.”',
  },
  {
    id: `${L}:parleyTable.message`, title: 'By hand, urgent', land: L, keep: { river: 'a river general’s seal, worn smooth', hill: 'a cup that stays warm', table: 'an envoy’s letter, unopened' }, use: { river: { is: 'show', to: `${L}:shrineOfBothArmies.tu`, says: 'Mr Tu holds the seal in his palm. There is nothing left on it to read. “My ancestor rowed for whoever had this,” he says, “and was sick the whole way. I had always thought that it would be a hard sort of thing.” He closes his hand over it. “Somebody has held on to it very hard,” he says.' }, hill: { is: 'show', to: 'emberWastes:warmSnowHermitage.shaoyan', says: 'Sister Shaoyan takes the cup in both hands, and says nothing. After a while she holds it to one cheek, and then to the other. Behind her the lid of the pot has begun to rattle. “The soup is ready,” she says, and does not move.' }, table: { is: 'opens', at: 'venomJungle:envoysTomb.shelf', says: 'You lay it back in the one place with no dust on it, which it fits. It has been delivered. It was only never opened. In the next room somebody made of stone has stopped writing, to listen to you do it.' } }, when: { hours: [18, 23], done: [`${L}:parleyTable.river`, `${L}:parleyTable.hill`, `${L}:letterCart.late`] },
    asks: ['An envoy was sent to stop it all. He came a day late, and is buried in the jungle to the south, and his letter has been waiting there ever since for somebody to carry it the rest of the way. You take it out. They have stopped talking. They have never stopped before.'],
    parts: [{ is: 'choose', says: 'It is for both of them, and you have only the one.', options: [
      { id: 'river', label: 'Give it to the river general', says: 'He reads it. He reads it again, and then he holds it out over the table, and the other bends forward, and they read the end of it together with their heads almost touching.' },
      { id: 'hill', label: 'Give it to the hill general', says: 'He reads it, and folds it small. Then he reaches over for the other’s cup, and holds it between his hands until it steams, and sets it down again where it was.' },
      { id: 'table', label: 'Lay it on the table between them', says: 'Neither takes it. They look at the seal, and then at each other, and you can see that they know very well what it says. One of them pushes it an inch away from him. The other pushes it an inch back.' },
    ] }],
    end: 'It gets dark. They do not begin again from the beginning.',
  },

  // ---- The Straw Army
  {
    id: `${L}:strawArmy.ten`, title: 'A rank of ten', land: L,
    asks: ['“They are tied in tens,” says Gao Liang. “Wooden swords are in the rack. You may break those. You may break them too. What you may not do is feel sorry for them, or you will be here all day.”'],
    parts: [{ is: 'marks', inOrder: true, within: 40, holding: 'woodenSword', marks: marks('man1', 'man2', 'man3', 'man4', 'man5', 'man6', 'man7', 'man8', 'man9', 'man10') }],
    end: 'The tenth had a bird’s nest in his hat. You had not known. You put it back on him, eggs and all, and stand him up again, and call it nine.',
  },
  {
    id: `${L}:strawArmy.hundred`, title: 'A hundred before the gong', land: L, again: true, gives: { body: true }, keep: 'a painted straw captain', use: { is: 'shelf', line: 'A straw captain, as high as your hand, with two dabs of tar and a line for a face. Whichever way you turn him in the evening, by morning he is watching the door.' }, when: { done: [`${L}:strawArmy.ten`] },
    asks: ['Ten ranks, one behind the other. Gao Liang sits on the barn step with a gong between his knees and a pipe going, and when the pipe is out he will hit the gong. The Pangs once did it in half a pipe. They will tell you so themselves.'],
    parts: [{ is: 'marks', inOrder: true, within: 120, holding: 'woodenSword', marks: marks('rank1', 'rank2', 'rank3', 'rank4', 'rank5', 'rank6', 'rank7', 'rank8', 'rank9', 'rank10') }],
    end: 'You are full of straw. It is in places where nobody hit you. Gao Liang looks into his pipe and says that there were three puffs left in it.',
    later: {
      asks: ['Ten ranks are standing again. Gao Liang fills his pipe, and looks at the gong, and looks at you.'],
      ends: [
        '“It had only just begun to draw,” says Gao Liang. He knocks the pipe out on the gong, and jumps.',
        'A crow comes down on the only one still standing, which is you. Gao Liang asks you not to move. It is good for trade, he says.',
        'You pull a straw out of your collar, and then another. By supper there is enough for a small one.',
      ],
    },
  },
  {
    id: `${L}:strawArmy.stuff`, title: 'Put them up again', land: L, pay: { itemId: 'spirit_rice' }, again: true, when: { hours: [7, 18], done: [`${L}:strawArmy.ten`] },
    asks: ['Whoever knocks them down puts them up. That is the only rent. Straw in the legs first, then the belly, then the hemp round it. The head goes on last. “Otherwise they watch,” says Gao Liang.'],
    parts: [{ is: 'marks', holding: 'strawBundle', marks: [{ id: 'fallen1' }, { id: 'fallen2' }, at('fallen3', 'Something has made a bed in this one. You stuff him round it, and tie him loosely.'), { id: 'fallen4' }, { id: 'fallen5' }] }],
    end: 'Gao Liang goes along behind you and turns each of them a hand’s width to the left. “I found them that way,” he says. “I do not know what is over there. I turn them back.”',
    later: {
      asks: ['You knocked them down, so up they go again. Legs, belly, hemp, and the head last.'],
      ends: [
        'There was a mouse in one of them today, with six pink children. Gao Liang has moved him to the end of the row, out of the fighting.',
        'Gao Liang goes along behind you and turns them, a hand’s width to the left, every one. Today he does not say anything about it.',
        'One of them has got two left arms. Gao Liang walks round him. “He can stand opposite the Pangs,” he says.',
      ],
    },
  },

  // ---- The Washing Stone
  {
    id: `${L}:washingStone.wash`, title: 'One thing', land: L,
    asks: ['It is the only clean water in the red south. Both armies washed here, at different hours, and left the soap for each other. “One thing,” says the washerwoman, without turning her head. “I do not take bundles.”'],
    parts: [{ is: 'choose', says: 'She holds out her hand behind her.', options: [
      { id: 'blade', label: 'Your blade', says: 'The water goes red. You have not drawn it for days. It goes on being red for longer than you would like, and she goes on rinsing, and neither of you remarks on it.' },
      { id: 'robe', label: 'Your robe', says: 'She holds it up against the light and shows you: there, and there, and under the arm. Somebody has mended it. You never did that. You stand there trying to think who would have.' },
      { id: 'hands', label: 'Your hands', says: 'She takes them, turns them over, and scrubs the backs first, as one does with children. Then she looks at them for a moment, and lets you have them back.' },
    ] }],
    end: 'She hangs up whatever there is to hang up. The row of hooks is full now. When you came down the path there had been one to spare.',
  },
  {
    id: `${L}:washingStone.arrive`, title: 'When she comes', land: L, when: { hours: [20, 24], done: [`${L}:washingStone.wash`] },
    asks: ['There is no path to the stone but the one that you came by. In the morning she is there, and the first sheet is already wet. The mourners have four different explanations. You could simply sit up and look.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'sit' }, { id: 'midnight', hours: [0, 4], says: 'Midnight. Twelve hooks, and nothing on any of them. You count them again, for something to do.' }, { id: 'morning', hours: [5, 9], says: 'It is getting light. Nobody has come. You rub one eye.' },
    ], spoilt: { left: 'You went to look behind the bank. When you come back the stone is wet. Try again another night, and stay where you are.' } }],
    end: '“Hold this end,” says the washerwoman.',
  },

  // ---- The Shrine of Both Armies
  {
    id: `${L}:shrineOfBothArmies.ropes`, title: 'The bell with two ropes', land: L,
    asks: ['The bell has two ropes, one for each army, and it only sounds if they are pulled together. An old woman whose people held the hill has been standing at one of them since breakfast. An old man whose people came by river is on the other side of the wall, sitting on his hat.'],
    parts: [
      { is: 'marks', says: 'Go and speak to them both.', marks: [
        at('qi', '“I am not waiting,” says Mrs Qi. “I am resting my hand on it.”'),
        at('tu', '“They told me that there would be somebody,” says Mr Tu. “I did not like to ask who.”'),
      ] },
      { is: 'marks', says: 'There is a doorway in the wall, where both of them can hear you. Count for them.', inOrder: true, marks: [{ id: 'doorway' }, { id: 'three', after: 5, says: '“Three,” you say. For the length of a breath nothing happens, because each of them has politely waited for the other. You say it again.' }] },
    ],
    end: 'It has a far bigger voice than either of them expected, and they both let go. When it has finished, you hear her ask through the wall whether that is ginger that she can smell.',
  },
  {
    id: `${L}:shrineOfBothArmies.bowls`, title: 'Who is served first', land: L, pay: { itemId: 'lotus_root_congee' }, when: { hours: [16, 21] },
    asks: ['There is one meal a day here, out of one pot. This evening it is for a pilgrim from each side, one monk, and you. “In my first year I served the river before the hill,” says Zhong’an, who cooks. “I am still getting letters.”'],
    parts: [{ is: 'solve', says: 'Neither pilgrim may be first, and neither may be last. The monk must not be last either, or he will say that he is not hungry. Yesterday the river had its bowl before the hill.', right: ['monk', 'hill', 'river', 'you'], wrong: 'Two spoons are laid down at the same moment, very softly. Zhong’an gathers up all four bowls and pours them back.', turns: [
      { id: 'river', label: 'The river pilgrim' }, { id: 'you', label: 'Yourself' }, { id: 'hill', label: 'The hill pilgrim' }, { id: 'monk', label: 'The monk' },
    ] }],
    end: 'Nobody remarks on it at all. Zhong’an sits down on the kitchen step, and for the first time this week he has some himself.',
  },

  // ---- The Roll Call
  {
    id: `${L}:rollCall.names`, title: 'What the wind has on its list', land: L, when: { hours: [17, 20] },
    asks: ['At dusk the wind comes over this slope from the Red Dust side, and there are names in it. Three scholars sit in the grass with notebooks, a little apart. “Write down what you hear,” says Jia Ting, “and not what they must have meant.”'],
    parts: [
      { is: 'marks', says: 'Sit still and listen.', inOrder: true, holding: 'notebook', marks: [
        { id: 'sit' }, { id: 'name1', after: 12, says: '“Wei the Fifth.” Then a pause, just as long as an answer.' },
        { id: 'name2', after: 12, says: '“Zuo, cook.” Another pause. Somebody always laughed at that one. You can hear where.' },
        { id: 'name3', after: 12, says: '“The boy with the drum.” So they did not know it either.' },
      ], spoilt: { spoke: 'You said something. The wind waits for you to finish, and does not repeat itself. Turn over a page, and begin again.' } },
      { is: 'marks', says: 'Take the page to the record house of the Order.', holding: 'notebook', marks: [at('recordHouse', 'Lu Shuzhen runs her finger down three books at once.')] },
    ],
    end: '“We have a cook,” she says. “We have had him since the spring, with his ladle. We called him Ladle.” She crosses it out and writes the right one in, and then she sits there grinning, a woman of sixty with ink on her chin.',
  },
  {
    id: `${L}:rollCall.answer`, title: 'The one who never answers', land: L, gives: { insight: 'soul' }, when: { hours: [17, 20], done: [`${L}:rollCall.names`] },
    asks: ['One name has come every evening for as long as anybody has sat here: Xu Ping. There is no grave with it, no family, and no line in any book. “After that one the pause is longer,” says Yi Bing. “It is hard to sit through.”'],
    parts: [{ is: 'choose', says: 'The grass goes flat. Here it comes. “Xu Ping.”', options: [
      { id: 'here', label: 'Call out: “Here!”', says: 'The wind stops altogether. Then it goes on to the next name, and the next, quicker now, like somebody who has been held up by one line for a very long time.' },
      { id: 'home', label: 'Call out: “Gone home!”', says: 'There is a pause, as if something were being looked up, and crossed through. “Xu Ping,” says the wind once more, not asking. It has not been heard since.' },
      { id: 'stand', label: 'Say nothing, and stand up', says: 'You stand up straight, where somebody would be standing. The pause is as long as ever. But when you look round, Jia Ting is on her feet as well, and Yi Bing, and Ding Mo, with his notebook shut.' },
    ] }],
  },

  // ---- The Letter Cart
  {
    id: `${L}:letterCart.three`, title: 'Only if you were going that way', land: L, keep: 'a postman’s spare button', use: { is: 'map', place: 'redDust:templeOfUndeliveredLetters', name: 'Temple of Undelivered Letters' },
    asks: ['Old Xin has been retired for nine years. “But they keep turning up,” he says. “In helmets. In boots.” He has three for towns beyond this land, and where each road leaves it there is a letter box. “Only if you were going that way,” he says. “I would not ask it.”'],
    parts: [{ is: 'marks', holding: 'letters', marks: [
      at('fensBox', 'The Fens road. “To the lamp shop at Lampwick. Please keep mine lit.”'),
      at('jungleBox', 'The jungle road. “To my aunt at Nineleaf. You were right about the food.”'),
      at('sandBox', 'The Mirage road. “To whoever has the third well at Ninewells. I did not mean it.”'),
    ] }],
    end: 'He says that it is none of his business any more, and does the flap on the third box still stick? He gives you a button off his old coat. A door is stamped on the back, and a road in Red Dust.',
  },
  {
    id: `${L}:letterCart.late`, title: 'Addressed to a table', land: L, when: { hours: [7, 18] },
    asks: ['“This one beats me,” says Old Xin. “It was a stone clerk who gave it to me, at an envoy’s tomb down in the jungle, and he made me sign for it. Look who it is for.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('address', 'TO THE TWO GENTLEMEN AT THE STONE TABLE. BY HAND. URGENT.'),
      at('signed', 'You have to sign as well. There are four names above yours.'),
    ] }],
    end: '“There is a table, on the flat ground in the south,” he says. “I went at noon. There was nobody. Now I ask myself whether I went at the right time of day.”',
  },
  {
    id: `${L}:letterCart.road`, title: 'As far as the eighth stone', land: L, pay: { stones: 5 }, again: true, when: { hours: [7, 16] },
    asks: ['It is the same eight milestones each time that he goes out. “You push on the hills,” he says. There are no hills. He has noticed that people like to be told that they will be useful.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'cart', marks: [
      { id: 'stone1' }, at('stone3', 'He lifts his hat to a cairn. “He had seventeen,” he says, “all from the one girl. He had them in order.”'), at('stone5', 'There is a helmet in the ditch. He has looked inside it before. He looks inside it.'), { id: 'stone8' },
    ] }],
    end: 'At the last stone he turns the cart round. “Well, that is me finished,” says Old Xin. “For good, this time.” He has said it at this stone for nine years, and he always seems to mean it.',
    later: {
      ends: [
        'Somebody has left a letter on top of the last stone, with a pebble on it. “There, you see?” says Old Xin. “They will not let me stop.”',
        'At the last stone he looks at the clock, and takes off the four minutes. “In good time,” says Old Xin. There is nobody there.',
        'At the last stone he turns the cart round, and gives it a pat, as one does a mule. “That is me finished,” says Old Xin.',
      ],
    },
  },

  // ---- Second Planting
  {
    id: `${L}:secondPlanting.plough`, title: 'What comes up', land: L,
    asks: ['Tian Youliang ploughs, and every four paces the plough stops. “Last year we went round things,” he says. “The beans could tell. This year whatever comes up comes up.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'plough', marks: [
      at('spears', 'Eleven spearheads, all pointing the same way. They go into the fence.'),
      at('helmet', 'A helmet. The middle child puts it on, and is told to take it off, and wears it.'),
      at('pot', 'A cooking pot, upside down. Under it the ground is brown. It is plain brown earth, as big as a plate, and all of them come over to see.'),
      at('soldier', 'Here is somebody. The eldest boy runs for the Order. You eat your lunch where you are, beside him. It would be rude to go and eat it somewhere else.'),
    ] }],
    end: 'There are nine beds by evening, and the furrows are as straight as string, but for one. It bends a little round the place where he was.',
  },
  {
    id: `${L}:secondPlanting.water`, title: 'Clean water', land: L, when: { done: [`${L}:secondPlanting.plough`] },
    asks: ['“Our well is red,” says Chun Niang. “They say that it is only the ground. They do not have to drink it, and nor should a bean.” There is clean water at the Washing Stone, south of here. The first planting never had any.'],
    parts: [
      { is: 'marks', says: 'Two buckets from the Washing Stone.', inOrder: true, holding: 'yoke', marks: [{ id: 'stone' }, at('beds', 'You pour, and the ground drinks it with a noise like a small boy with soup.')], spoilt: { spilt: 'It is in your shoes. The path has had more of it than the beans will. Go back to the stone.' } },
      { is: 'marks', nextDay: true, says: 'And two more.', inOrder: true, holding: 'yoke', marks: [{ id: 'stone' }, at('beds', 'The girl has put a stick in every bed to show how high the beans are. They are not. She has gone round and pushed the sticks in further.')], spoilt: { spilt: 'It is in your shoes again. The girl brings you a stick, to show how deep. Go back to the stone.' } },
      { is: 'marks', nextDay: true, says: 'Come and look.', marks: [at('look', 'It is a green hook, no longer than a fingernail, with a crumb of earth on its head. Five people are lying round it on their stomachs.')] },
    ],
    end: 'Nobody says anything. The scarecrow has put up its visor.',
  },
  {
    id: `${L}:secondPlanting.flower`, title: 'It is not a bean', land: L, when: { done: [`${L}:secondPlanting.water`] },
    asks: ['Something has come up in the fourth bed that nobody sowed. It has one flower, and it is blue. “It is standing where a bean should be,” says Tian Youliang. He has been saying it for three days, and has stepped over it for three days.'],
    parts: [{ is: 'choose', says: 'They have agreed to do whatever you say. It was the only thing that they could agree on.', options: [
      { id: 'leave', label: 'Leave it where it is', says: '“If you say so,” he says, very quickly. By the evening there is a small fence round it, and one spearhead at each corner, pointing outward.' },
      { id: 'soldier', label: 'Plant it where the soldier was', says: 'They carry it over on a spade, all five of them walking slowly. The youngest wants to know what he was called. Nobody knows, so she tells it to the flower instead: “This was him.”' },
      { id: 'seed', label: 'Let it go to seed', says: 'In the autumn there are eighteen seeds, six for each child, in twists of paper. Erdou has eaten his by supper. “I wanted to know,” he says. He says that they taste blue.' },
    ] }],
  },

  // ---- The Dogs of the Left Wing
  {
    id: `${L}:dogsOfTheLeftWing.patrol`, title: 'One patrol', land: L, when: { hours: [5, 11], done: [`${L}:pangDrillYard.whistle`] },
    asks: ['You blow the whistle at the mouth of the gorge. For a time there is only the river. Then there are about twenty of them, sitting in a row, and a grey one out in front who looks you up and down as if you were late.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('wall', 'They go two and two. On the side by the water one has nobody beside him. He looks at you until you understand.'),
      at('ford', 'At the ford they lie down and look across. Nobody has come over it in a thousand years. They give it as long as they gave it yesterday.'),
      at('pawStone', 'Each of them puts a foot in the hollow of the stone as they go by. It has been worn as deep as a bowl. They wait for yours.'),
      { id: 'kennel' },
    ], spoilt: { ran: 'You went on ahead. All of them have sat down. They are looking at the place where you ought to be. Go back to the wall and begin again.' } }],
    end: 'At the kennel wall the grey one sits down in front of you, with her back very straight, and does not go. It takes you a moment to see what she is waiting for. You salute.',
  },
  {
    id: `${L}:dogsOfTheLeftWing.order`, title: 'Nobody ever told them', land: L, keep: 'a grey hair on your sleeve that will not brush off', use: { is: 'opens', at: `${L}:pangDrillYard.names`, says: 'At the very end of the roll stands “Hounds, twenty”, with the small dash after it. You hold your sleeve up against that. Pang Jinhua has come to stand behind you. She looks at the hair, and then at the gate. Then she goes and fetches the brush, and writes something after the dash.' }, when: { done: [`${L}:dogsOfTheLeftWing.patrol`] },
    asks: ['Somebody put their great-grandmothers here and said: until I come back. You have the whistle now, and you have walked the line. If anybody can tell them otherwise, it is you.'],
    parts: [{ is: 'choose', says: 'Twenty pairs of ears have come forward.', options: [
      { id: 'down', label: 'Blow them “stand down”', says: 'They look at each other. The grey one goes first: she folds up all at once, like a tent. A young one lies on his back in the river to see whether that is allowed. Next morning they are out on patrol again. But they are late, and one of them has brought a stick.' },
      { id: 'on', label: 'Blow them “carry on”', says: 'Twenty backs go straight. They are off down the gorge, two and two, before the note is over.' },
      { id: 'sit', label: 'Put the whistle away, and sit down', says: 'It takes them some time to work out what sort of order this is. Then a chin is laid on your knee. It is heavy, and it smells of fish, and it stays until dark.' },
    ] }],
  },

  // ---- The House of the Ninth Wick
  {
    id: `${L}:houseOfTheNinthWick.wicks`, title: 'Without a flame', land: L,
    asks: ['A Lampwick lamp has eight wicks. Four generations ago a Deng put in a ninth, and was told to take it out, and would not, and so they lost the contract. The family has been at work on that one lamp ever since. Every evening they practise lighting it. They have never yet used a flame.'],
    parts: [{ is: 'solve', says: '“The oil before anything,” says Grandmother Deng, “and people have forgotten. Then the back ones, or you will be reaching over fire. Then the front. Then you stop, and you look at it. And then the ninth.”', right: ['oil', 'back', 'front', 'look', 'ninth'], wrong: 'Fourteen people breathe in through their teeth. An uncle says that this is how the curtains went in his father’s time.', turns: [
      { id: 'ninth', label: 'Light the ninth' }, { id: 'front', label: 'Light the front ones' }, { id: 'oil', label: 'Pour the oil' }, { id: 'look', label: 'Stop, and look at it' }, { id: 'back', label: 'Light the back ones' },
    ] }],
    end: 'You bow to a lamp that is not burning. “Very nice,” say several of them. The others say that it was better yesterday.',
  },
  {
    id: `${L}:houseOfTheNinthWick.offers`, title: 'By way of the stone', land: L,
    asks: ['Neither house will set foot on the other’s doorstep. So letters go by a stone halfway along the Fens road, where Su Guang sits for the lamp makers. He has a stool and an umbrella. In four generations nobody has got beyond the first letter.'],
    parts: [{ is: 'marks', says: 'Carry whatever they write, there and back, until one of them stops.', inOrder: true, holding: 'letter', marks: [
      at('house1', 'The first offer took them all day. It says: “We forgive you.”'),
      at('stone1', '“They forgive us?” says Su Guang. He writes back one word. The word is “What?”'),
      at('house2', 'There is an uproar, and then a silence, and then a very short letter. “We have been trying to remember,” it says.'),
      at('stone2', 'Su Guang reads this one twice. He takes the umbrella down, for some reason, before he answers it.'),
      at('house3', '“So have we,” it says. “What does the ninth one do?”'),
    ] }],
    end: 'It goes from hand to hand all round the room. Grandmother Deng takes it into the wick room and shuts the door. “In four generations,” you hear her tell the lamp, “they might have asked.”',
  },
  {
    id: `${L}:houseOfTheNinthWick.light`, title: 'The ninth wick', land: L, keep: 'a small lamp with nine wicks, for your own house', use: { is: 'shelf', line: 'It has nine wicks. Eight of them you light to see by. The ninth you light when somebody is late.' }, when: { hours: [18, 24], done: [`${L}:houseOfTheNinthWick.wicks`, `${L}:houseOfTheNinthWick.offers`] },
    asks: ['Tonight it is to be lit. All fourteen of them agree on that, and it has frightened them badly. Happily they do not agree on where.'],
    parts: [{ is: 'choose', says: 'You have the taper.', options: [
      { id: 'home', label: 'Here, in their own court', says: 'It lights the court, and the road, and the fields as far as the stone. In the morning there is a board on the halfway stone, from the lamp makers: EIGHT IS PLENTY. The Dengs walk out in a body to read it. They have not been so happy for years. It is a proper feud again.' },
      { id: 'stone', label: 'At the halfway stone', says: 'They carry it out between them, and for once they are all in step. Toward midnight a row of lamps comes down the road from Lampwick, stops, and comes on. Su Guang has given up his stool to somebody’s grandmother.' },
      { id: 'quay', label: 'On the quay at Lampwick', says: 'Nobody in the streets says a word. When it is lit, the false lights far out on the water go out, one after another, like people taking off their hats.' },
    ] }],
    end: '“Eight are to see by,” says Grandmother Deng, “and the ninth is so that they can see you coming.”',
  },
];
