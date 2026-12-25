// DRAFTS: the second layer of the Azure Cloud Sword Sect and of the towns of its foothills (docs/world-plan/improve/HOW.md). The land's
// other places are azureFoothills.ts. The land's one full library is on the Three Shelves, and its one ladder on Sword Peak.
// Nothing of the game may import this file.
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';
import type { Ask } from '../types';

const L = 'azureFoothills', S = `${L}:azure`;
const GATE = `${S}Gate`, SHELVES = `${S}Shelves`, INNER = `${S}Inner`, SWORD = `${S}Sword`, CRAFTS = `${S}Crafts`, TRIAL = `${S}Trial`, SUPREME = `${S}Supreme`, SPUR = `${S}Spur`, SHUT = `${S}Seclusion`;
const CITY = `${L}:townCloudrest`, RIVER = `${L}:townRiverside`, TRADE = `${L}:townMerchant`, FARM = `${L}:townFarming`, HUNT = `${L}:townHunter`, MOUNT = `${L}:townMountain`, MINE = `${L}:townMining`;
const at = (id: string, says: string, after?: number): Mark => ({ id, says, ...(after ? { after } : {}) });
const did = (task: string): Ask => ({ did: task });
const chose = (task: string, as: string): Ask => ({ chose: task, as });
const knows = (topic: string): Ask => ({ knows: topic });
const OURS: Ask = { sect: 'azureCloud' };
const riddles: Ask = { event: 'riddleStreet' }, weighDay: Ask = { event: 'weighDay' };

export const MORE: More[] = [
  // ==== The Foot of the Stair: who comes, what they want, and whether they should climb.
  {
    id: GATE,
    people: {
      dazhi: { lines: [{ says: 'Core. You need not show it to me. You come up to the gate as one comes up to one’s own cupboard.', when: [OURS, { sectRank: 3 }] }] },
      juan: { works: [{ is: 'gift', likes: ['honey_cake', 'pressed_paper', 'furn_waxCandle', 'plain_antidote'], says: 'She turns it over to see whether it is addressed to anybody. “To me?” she says. “Then I shall have to read the inside for once.”' }] },
    },
    newPeople: [{
      id: 'ning', by: 'stele', name: 'Registrar Ning', who: 'She has the visitors’ book, and a second brush for people who press too hard.', look: 'youthFemale', hours: [6, 18], offers: [`${GATE}.visitors`],
      lines: [
        { says: 'Name, and what you have come for. If you do not know what you have come for, there is a column for that. It is the longest.' },
        { says: 'You sent the cheese to the shelves, and the two who were not speaking up by different landings. I should like to keep you, but there is no column for it.', when: [did(`${GATE}.visitors`)] },
        { says: 'Azure Cloud. Good. You sign on the left, where the pen is better. What do you need today?', when: [OURS] },
        { says: 'Elder. I was going to stand up. Then I thought that you would rather I did not, and now I have been thinking about it for so long that it is too late.', when: [OURS, { sectRank: 4 }] },
      ],
      asks: [
        { id: 'fit', ask: 'Ask whether they would take you', says: 'She looks at your boots, your hands, and last at your face. “Three things,” she says. “Can you climb, do you finish what you carry, and is anybody afraid of you who has done nothing? The first two one can learn. If it is the third, go home, put it right, and then come. They will know. I do not know how, but they will.”' },
        { id: 'how', ask: 'Ask how one joins', says: 'You go up, and you ask an elder. That is all of it. People stand here for days, looking for the trick. Then you are a servant, and you carry things. Two hundred services, and you are of the outer court. A thousand, and a realm behind you, and you are of the inner. After that it gets steep.' },
        { id: 'where', ask: 'Ask where everything is', says: '“Shelves first: soup, beds, books. Above them the Inner Court, and be quiet there. Left is Sword Peak, and hold on to your sword. Right are Alchemy and Artifact, you will smell the one and hear the other. Trial Peak is over the bridge. And Supreme is the one with the flag, and you will not need it.” She has said it in one breath.' },
        { id: 'back', ask: 'Ask what there is for you today', says: '“Your bed is on the middle shelf, as long as nobody is ill in it. The drill store lends until the bell. There is a floor of books for you, and a man on Sword Peak who will hit you for nothing.” She turns the page. “And your laundry is ready. It has been ready since spring.”', when: [OURS, { sectRank: 1 }] },
        { id: 'inner', ask: 'Ask what the Inner Court lets you do', says: 'The second floor of the books. A mat behind Lecturer Guo’s screen. And you may stay sitting when the outer court comes in, though I have noticed that the good ones never do.', when: [OURS, { sectRank: 2 }] },
        { id: 'eighth', ask: 'Ask how many peaks there are', says: '“Seven,” says Registrar Ning. She has written an eight. She looks at it. “My hand does that,” she says, and makes a small flower out of it.', when: [{ studied: `${SHELVES}.peaks` }] },
      ],
      works: [{ is: 'ride', line: `${GATE}.basket`, label: 'Ask about the rice basket' }],
    }],
    tasks: [{
      id: `${GATE}.visitors`, title: 'What have they come for?', land: L, again: true, pay: { stones: 7 }, when: { hours: [6, 18] },
      asks: ['Forty people are standing in front of the first step, and all of them have come for something. “They will say that they have come to see the sect,” says Registrar Ning. “That is not a place. Listen to this one for me, and tell me where I am to send them.”'],
      parts: [{ is: 'guess', says: 'Where do they really want to go?', tries: 2, wrong: 'They go up. After a while they come down again, much slower. “Not there,” they say.', among: [
        { id: 'shelves', label: 'To the Three Shelves', tell: 'A woman with a whole cheese under her arm. “I am only passing,” she says. She has walked for four days. “He was always such a thin child.”' },
        { id: 'elder', label: 'To an elder, to ask to be let in', tell: 'He has packed his bag so well that one can see what is not in it: a way back. He asks very lightly whether one needs an appointment.' },
        { id: 'trial', label: 'To the bone-setter on Trial Peak', tell: '“I fell off a wall,” says the man. He holds his arm quite still, and there is sand in his hair, white sand, which there is only one place for.' },
        { id: 'home', label: 'To Host Wan, and home tomorrow', tell: 'He has read the stone at the first step, and looked up, and read it again. “It is very high,” he says. He sounds like somebody who has had a stone taken out of his shoe.' },
        { id: 'crafts', label: 'To Artifact Peak', tell: 'She says nothing, and unrolls a cloth. There is a sword in it, in two pieces, and she has laid the pieces so that they do not touch.' },
      ] }],
      end: '“How did you know?” asks Registrar Ning. You tell her. She writes it down, not under the visitor but on the inside of the cover, where she keeps what is useful.',
      later: { asks: ['“Good that you are here,” says Registrar Ning, with the brush in her mouth. “This one says that they have come to see the sect. They have all said that today.”'], ends: ['They go up. They do not come back, so it was right.', 'They turn round on the first landing, and wave.', '“Next,” says Registrar Ning. She has begun to say it in your voice.'] },
    }],
    rides: [{
      id: `${GATE}.basket`, place: GATE, name: 'The rice basket', by: 'basket', fare: 1, hours: [6, 18],
      says: 'Rice goes up the mountain on a rope, and has never once complained of the stair. “It is for rice,” says Registrar Ning. “If somebody should be sitting on the rice, I have not seen it. Lean to the left when it passes the pine.”',
      stops: [
        { place: SHELVES, name: 'The kitchen door of the Three Shelves' },
        { place: SHUT, name: 'The Seclusion Terrace, where the rope ends', when: [did(`${SHUT}.four`)], shut: 'The upper rope is for whoever carries the bowls there. Rong Zhi goes by it every morning.' },
        { place: CRAFTS, name: 'Artifact Peak, with the coal', when: [OURS, { sectRank: 1 }], shut: '“The coal rope is for our own people,” she says. “You would have to sign for your clothes.”' },
      ],
      talk: [
        'Your feet hang over eleven hundred steps. On every one of them somebody is standing and holding their side. One of them looks up at you, and you will not forget that look.', 'The basket stops. It hangs there. Far above somebody says, “I only wanted to scratch my nose.” It goes on.',
        'You pass the pine. You have leant to the left. There is a hat in the pine, and a shoe, and a rather good umbrella, from people who had not.', 'The cloud comes in, and there is nothing any more, not even the rope. Something with wings overtakes you, talking to itself.', 'There is a mouse in the rice. You look at one another. Neither of you has paid the full fare.',
      ],
    }],
  },

  // ==== The Three Shelves: beds, bowls, brooms and books. The one full library of the land.
  {
    id: SHELVES,
    people: {
      zong: {
        works: [{ is: 'supply', house: `${SHELVES}.kitchen`, label: 'Ask what the kitchen has run out of' }],
        lines: [{ says: 'You can come in by this door now. That one is for people who are hungry. This one is for people who know where the bowls are.', when: [{ supplied: `${SHELVES}.kitchen`, of: 2 }] }],
      },
      junior: {
        works: [{ is: 'rooms', inn: `${SHELVES}.beds`, label: 'Ask about a bed' }, { is: 'gift', likes: ['furn_caneMat', 'honey_cake', 'mountain_plum', 'rabbit_fur'], says: 'He thanks you, and bows, and has already thought of who needs it more. You see him think it. Then he puts it into his own sleeve after all. “Only until tonight,” he says.' }],
        offers: [`${SHELVES}.lastRound`],
        asks: [{ id: 'chores', ask: 'Ask what there is to do', says: 'Pots before the sun is up. Row nine, if there is a gap. Letters, at the gate. Books want carrying back, and nobody ever carries them back. We call it contribution up here. At home it was called helping.', when: [OURS] }],
      },
      tie: { works: [{ is: 'borrow', lender: `${SHELVES}.store`, label: 'Ask for something from the drill store' }] },
    },
    newPeople: [{
      id: 'tan', by: 'line', name: 'Book Sister Tan', who: 'She lends out the books, and dries them when they come back.', look: 'discipleFemale', hours: [7, 21], works: [{ is: 'library', library: `${SHELVES}.books`, label: 'Go in to the books' }], offers: [`${SHELVES}.returned`],
      lines: [
        { says: 'Wash your hands. There is a bowl. No, I can see from here. Yes, I know that you think so.' },
        { says: 'You have read the one about the peaks! And how many did you make it? Do not tell me. I have a bet with myself.', when: [{ studied: `${SHELVES}.peaks` }] },
        { says: 'You bring them back before I have missed them. It is a little uncanny. I have begun to miss them earlier, to be on the safe side.', when: [did(`${SHELVES}.returned`), { met: 'tan', days: 3 }] },
      ],
      asks: [{ id: 'floors', ask: 'Ask about the three floors', says: 'One for each shelf of the mountain. The bottom one is for everybody, for whoever has climbed that far has earned a chair. The middle one is for our own. And the top one is for the Inner Court, because the stair up to it is rotten, and they are taught to walk lightly.' }],
    }],
    libraries: [{
      id: `${SHELVES}.books`, place: SHELVES, name: 'The books of the Three Shelves', keeper: 'Book Sister Tan', lends: true,
      says: 'It was the drying room once. Lines still run along under the ceiling, and on them hang those books that somebody has dropped in the soup. It smells of paper, soap and a little of barley.',
      floors: [
        { name: 'The bottom floor, for anybody', books: [`${SHELVES}.beginning`, `${SHELVES}.stair`, `${SHELVES}.peaks`, `${SHELVES}.bowls`], shelves: ['teaching', 'customs'] },
        { name: 'The middle floor, for the sect', books: [`${SHELVES}.willow`, `${SHELVES}.unsent`, `${SHELVES}.children`], shelves: ['crafts'], when: [OURS, { sectRank: 1 }], shut: 'A washing line is hung across the stair with one sock on it. “Disciples,” says Book Sister Tan. “It is not secret. It is only that they cry over some of them, and they would rather do that among themselves.”' },
        { name: 'The top floor, for light feet', books: [`${SHELVES}.edges`, `${SHELVES}.heads`], shelves: ['travel'], when: [OURS, { sectRank: 2 }], shut: 'The third step is missing, and the fifth is painted on. “The Inner Court,” says Book Sister Tan. “They get as far as the sixth, mostly.”' },
      ],
    }],
    writings: [
      { id: `${SHELVES}.beginning`, place: SHELVES, title: 'On Beginning, the Forty-first Book', by: 'somebody who had read the other forty', kind: 'dao', pages: [
        'There are forty books on how to begin. I have read them. Each of them begins by saying that the beginning is hard, and then goes on for two hundred pages, by which time whoever is reading it has become somebody who reads about beginning. I was that for nine years. I was very good at it, and people came to me with questions.',
        'One morning I had left the books at home and it was raining, so that I could not go and fetch them. There was a sword leaning by the door. I do not say that I began. I moved it out of the wet. To do that one has to pick it up. To pick it up one has to put one’s feet somewhere. I noticed where I had put them, and moved the left one a little.',
        'That is all I know about it. This is the last page, and there is a good deal of white left on it. I should like you to shut the book now. You may keep a finger in the place, if that makes it easier.',
      ], study: { hours: 3, gives: { insight: 'sword' }, says: 'You shut it on your finger. Your feet are somewhere. You move the left one a little.' } },
      { id: `${SHELVES}.stair`, place: SHELVES, title: 'The Stair, by One Who Polished It', by: 'Liu Shan, servant', kind: 'records', pages: [
        'The first two hundred steps are of the local stone, and wear in the middle. The next three hundred were a gift, and wear at the edge, because they were cut by somebody who had measured his own foot. On the third landing there are nine that are not worn at all. Everybody jumps them. Nobody has told them to.',
        'I have done it from bottom to top in one day and from top to bottom in two. It is harder going down. Going up one cleans what is in front of one’s face. Going down one sees all of it, and that somebody has already walked on it.',
        'There is one step near the top that is of quite another stone, blue, and a hand higher than the rest. It does not fit. It has been cut to fit something else. I asked, and was told that it had been left over. I asked from what. I was given a second brush.',
      ] },
      { id: `${SHELVES}.peaks`, place: SHELVES, title: 'A Count of the Peaks', by: 'two different hands', kind: 'history', pages: [
        'First hand. “I have been asked to count the peaks of Azure Cloud for the new map. I have done it from the Halfway Kettle, on a clear morning, with a bean for each. From the left: Sword, Artifact, Beast, Alchemy, Trial, the Inner, Supreme. I have seven beans in the bowl. I mention that I put eight into my pocket at breakfast.”',
        'First hand. “Counted again, from the Merchant road. Seven. I have now numbered the beans. Number five is missing. I did not drop it, I heard no bean. My wife says that I have eaten it. I wish that people would be serious.”',
        'Second hand, the ink much newer. “I am the grandchild. I have the bowl. There are eight beans in it, and always have been. I have shown it to six people. Four of them said seven, and one said that it was a nice bowl. The last one counted with his finger, said eight, and began to laugh, and could not tell me at what.”',
        'Second hand. “I do not put forward an opinion. I only write down that the map was printed with seven, and is quite correct, and that the man who cut the block for it was paid for eight, and nobody has ever asked for the money back.”',
      ], study: { hours: 4, says: 'You take eight things out of your pocket, and count them back in. It is all right. You do it once more, though.' }, damaged: { pages: [3], mend: [['pressed_paper', 1], ['spirit_ink', 1]], says: 'The last page has gone soft, and two lines of it have come off on the one before. With paper behind it and a little ink it could be read again.' } },
      { id: `${SHELVES}.bowls`, place: SHELVES, title: 'Two Thousand Bowls', by: 'the cook before the cook before Zong', kind: 'craft', pages: [
        'For two thousand. One does not take what one takes for four, five hundred times over. I did that in my first week. Salt does not multiply, it adds. Ginger adds and then sulks. Only rice does as it is told. So you cook for four, very well, and taste it. Then for forty. Then you shut your eyes and think of the noise that two thousand people make, and salt until it is quiet.',
        'If it burns: say nothing, and do not stir. The burnt part lies at the bottom, and is quite content there. It is only when one begins to make inquiries that everybody has it in their bowl. I have applied this to other matters as well.',
        'If somebody comes to the hatch a second time, you have cooked enough. If somebody comes a third time, look at the size of him, and find out which shelf he sleeps on, and whether anybody writes to him.',
      ], study: { hours: 4, gives: { skill: 'cuisine' }, says: 'You had always multiplied the salt. It explains several evenings.' } },
      { id: `${SHELVES}.willow`, place: SHELVES, title: 'Willow Leaf Forms, with Corrections', by: 'Elder Qiu Lan’s teacher, corrected by Elder Qiu Lan', kind: 'sword', pages: [
        '“First form. The sword hangs as a leaf hangs, from the stalk and not from the tip. The wrist is the stalk.” Beside it, in red: “The ELBOW is the stalk. He had a bad elbow and would not admit it.”',
        '“Second form. A leaf does not go to meet the wind. It lets itself be met.” In red: “Yes.”',
        '“Third form. When it falls, it falls all the way.” In red, smaller, and much later to judge by the ink: “I took this for a flourish. I crossed it out when I was thirty. I have now put it back in. If you are thirty, cross it out. It will wait for you.”',
      ], study: { hours: 8, gives: { art: 'cat_jian_willowLeafSwordForms' }, says: 'You let it hang from the elbow. The third form you do not understand. You put a slip of paper in there, with your age on it.' } },
      { id: `${SHELVES}.unsent`, place: SHELVES, title: 'Letters That Were Not Sent', by: 'the middle shelf', kind: 'letters', chained: true, pages: [
        '“Dear Father, I have been here for a month and I am the best in my row.” Crossed out: “the best”. Above it: “in my row”. That is where it stops.',
        '“Dear Mother, please do not send any more hats. I have nine. I have given them to the others, and now the whole of row four looks as if you had made it. Yesterday Instructor Tie asked who was in command of us. Send one more. There is a new boy.”',
        '“To whom it may concern. I am leaving in the night. It is nobody’s fault. I have left my blanket for bed twelve, and the broom is behind the water butt.” Below, on the same sheet: “It rained. I shall go tomorrow.” There are nine of these sheets. On the last it says only: “Bed twelve has asked me how one holds the broom.”',
      ], study: { hours: 2, gives: { karma: 1 }, says: 'You put them back in their order. Somebody has laid a clean handkerchief in at the back, for the next one.' } },
      { id: `${SHELVES}.children`, place: SHELVES, title: 'The Book of the Children’s House', by: 'whoever was on duty', kind: 'records', chained: true, pages: [
        '“Bed four has a tooth. Bed nine has a tooth. Bed nine’s is bed four’s. Returned.” “It has snowed. All present. All wet.” “Bed twenty wishes it to be put on record that there was a tiger. It is put on record.”',
        '“The water comes up brown, and an arm’s length lower than last week. We have told them that it is tea.” “Elder came to look into the well. He looked for a long time. He has bought thirty-one pairs of boots out of his own pocket, and does not wish it to be known.”',
        '“Tonight. Lanterns at each turn. The big ones carry the small ones. They think that it is a game, and that whoever is quiet wins. I have never known it so quiet.” Then a list of thirty-one beds, with a tick against each. Against bed six the tick has been made twice.',
      ], study: { hours: 3, topic: `${SPUR}.children`, says: 'You count the ticks. There are thirty-two. You think of somebody going back down the row with a lantern to look once more.' } },
      { id: `${SHELVES}.edges`, place: SHELVES, title: 'On Standing on Edges', by: 'Lin Tian, for himself', kind: 'sword', pages: [
        'It holds you up. That is not the difficulty. The difficulty is that you do not believe it, and stand on it as one stands on ice, with all your weight in your ears. Stand on it as on a doorstep when you are talking to somebody.',
        'It goes where you look. So do not look at the pine. Everybody looks at the pine. I have hit that pine seventeen times. Look at the gap beside it. There is far more gap than pine, if one thinks about it, and up there one does not think about it.',
        'Getting off. Nobody has written about this. You step off while it is still moving, forwards, with the left foot, as from a cart. If you wait until it has stopped you have waited too long, and are standing on a sword in front of people.',
      ], study: { hours: 6, topic: `${SWORD}.edges`, says: 'You stand on the threshold for a while, as if you were talking to somebody. Book Sister Tan asks whether you are coming in or going out.' } },
      { id: `${SHELVES}.heads`, place: SHELVES, title: 'What the Heads of the Sect Were Asked', by: 'their secretaries', kind: 'history', pages: [
        'The first was asked what a sword was for. He said that he had made one, and should now have to find out. The second was asked how the first had been. “Loud,” she said.',
        'The fourth was asked for a decision, on thirty separate occasions. The answers are bound in a volume of their own. It is empty, and very well bound. In his time, nevertheless, there was no war, and the roofs were mended.',
        'Lu Changfeng was asked on the day of his choosing why he does not draw. He said, “When I do you will wish that you had not asked.” The secretary has added that he said it kindly, that he was holding a saucer at the time, and that he was looking into the scabbard.',
      ], study: { hours: 5, topic: `${SUPREME}.heads`, says: 'You have the order of them now, and what each was afraid of. It would be of use to somebody who had to dust them.' } },
    ],
    topics: [],
    tasks: [{
      id: `${SHELVES}.lastRound`, title: 'The last round', land: L, sub: 'A duty of the Inner Court', again: true, pay: { itemId: 'spirit_rice' }, when: { sect: 'azureCloud', sectRank: 2, hours: [21, 24], done: [`${SHELVES}.blankets`] },
      asks: ['At ten the lamps are put out in all the dormitories, and somebody from the Inner Court goes round to see that they are. It is a duty. Most of them stamp, so as not to have to find anybody. “Take the felt shoes,” whispers Old Junior. “They are by the door. If you hear something, you have heard it. You need not have seen it.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'shadedLamp', marks: [
        at('roundOne', 'Dormitory one. Twenty people are breathing much too evenly. You count to thirty in the doorway. Somebody giggles into a pillow.', 4),
        at('roundTwo', 'In dormitory two there is a light under a blanket. It is somebody with “Letters That Were Not Sent”. You put one more finger’s breadth of oil beside the bed.'),
        at('roundThree', 'Dormitory three has a window open and an empty bed. The rope is quite new. You leave the window as it is, and bolt nothing.'),
        at('roundFour', 'In four somebody is crying, quietly, as one does it who is good at it. You sit down on the end of the bed. You say nothing at all. After a while there is only breathing.', 8),
        at('roundYard', 'And over the yard. Two thousand pairs of hollows are full of moonlight.'),
      ], spoilt: { stamped: 'A board creaked. In all four dormitories there is at once a tremendous silence. There is no point any more. You go out, and wait until they have begun to live again.' } }],
      end: 'In the book by the door you write, as everybody does, “All quiet.” The page is full of it, back to the first year. You wonder for the first time what they had all heard.',
      later: { asks: ['The felt shoes are by the door. Old Junior has warmed them.'], ends: ['“All quiet,” you write. The empty bed in three has somebody in it again, with grass on his feet.', 'In two they have put out a cushion at the end of the bed, in case you should want to read as well.', 'You find that somebody has written under your last “All quiet”: “Thank you.” It has been rubbed out, but not very hard.'] },
    }, {
      id: `${SHELVES}.returned`, title: 'Books that are late', land: L,
      asks: ['“Three are out that should be in,” says Book Sister Tan. “I know where they are. I can hear where they are. But if I go myself they all stand up and apologise, and it takes the whole afternoon.”'],
      parts: [{ is: 'marks', holding: 'book', says: 'Bring back the three books.', marks: [
        at('kitchen', '“Two Thousand Bowls” is under the short leg of the kneading table. You put a piece of wood there. Auntie Zong pushes down on the table. “It was better with the book,” she says.'),
        at('dormitory', '“Letters That Were Not Sent.” The boy with it is not reading. He has only laid it on his stomach, like a cat. He asks whether he may put one in.'),
        at('drillYard', '“On Beginning” stands at the end of row twenty, and keeps the place of somebody who has gone to be sick.'),
      ] }],
      end: 'She hangs up one by the corners, smells the second and says “barley”, and opens the third at the back. There is a sheet in it more than there was. She does not read it. She turns it the right way up.',
    }],
    lenders: [{
      id: `${SHELVES}.store`, place: SHELVES, who: 'tie', name: 'The drill store', says: 'He has no voice left for it, and so he points: at the shelf, at the thing, at you, at the ground in front of him. You understand that it is to be brought back to just here.',
      things: [
        { id: `${SHELVES}.store.coat`, name: 'A quilted coat', days: 3, says: 'It has been hit by everybody who is now an inner disciple. Some of them come by and pat it.', back: 'He feels along the seams, finds the new dent, and holds up a thumb.' },
        { id: `${SHELVES}.store.weights`, name: 'Two sandbags for the ankles', days: 5, says: 'You are to wear them to meals. That is all the instruction there is. The stair does the rest.', back: 'He takes them off you and watches how you walk away. You go up the first three steps much too fast.' },
        { id: `${SHELVES}.store.rope`, name: 'Forty feet of rope, with knots', days: 3, says: 'It belongs to rule one hundred and twelve. Nobody is to be lowered. It says nothing about people who lower themselves.', back: 'He counts the knots, and then you, and is satisfied with both.' },
      ],
      late: 'He does not say anything. He cannot. He points at the shelf, where there is a gap in the dust exactly as large as what you have brought back.',
    }],
    inns: [{
      id: `${SHELVES}.beds`, place: SHELVES, name: 'The beds of the middle shelf',
      rooms: [
        { id: 'guest', name: 'The bench by the drying line', price: 1, says: 'It is for parents who have missed the way down. It is not a bed, but there is always a blanket on it, and nobody has ever seen who puts it there.' },
        { id: 'bed', name: 'A bed in dormitory four', price: 1, when: [OURS], says: 'Twenty in a room. One of them snores, one of them talks, and one of them answers him. In the middle of the night a lamp goes past, and somebody pulls your blanket straight.' },
        { id: 'cell', name: 'A copying cell with a door', price: 3, when: [OURS, { sectRank: 2 }], quiet: true, says: 'A mat, a sill, a view of the washing. When there is no wind it is as quiet as snow. When there is wind three hundred robes do the drill in front of your window.' },
      ],
      book: ['“Came to see my son. He has grown a neck.”', '“I was told that the bench was hard. It was hard. I slept for ten hours.”', '“To dormitory nine: we know that it was you. Dormitory eight.” “To dormitory eight: good.”', '“There was a blanket on me in the morning. Please thank whoever it was.” Underneath, in a neat small hand: “It was nobody.”', '“My daughter showed me her place in the row. It is a stone. I have stood on it.”'],
    }],
    supplies: [{
      id: `${SHELVES}.kitchen`, place: SHELVES, name: 'The refectory kitchen', says: '“For two thousand,” says Auntie Zong. “I am not asking for two thousand. But if everybody only brought what they can carry, then it would be soup.”',
      wants: [
        { goods: [['spirit_rice', 20]], says: 'Rice. It is always rice. You could answer “rice” before I have opened my mouth.' },
        { goods: [['steamed_spirit_rice', 4], ['spirit_grass', 10]], says: 'Rows seven to twelve have a cough. I want to put something green in it, and not tell them.' },
        { goods: [['beast_meat', 12]], says: 'They have the examination on the shelf above. They ought to have had meat once beforehand. Afterwards it does not help.' },
        { goods: [['medicine_jar', 5], ['beeswax', 4]], says: 'Jars. The lids go to Trial Peak. I do not know what they do there with lids. They come back with dents.' },
        { goods: [['spirit_wood', 15], ['copper_ore', 4]], says: 'Wood for under the pots, and a bit of copper for the big one. It has sung since the feast, and I do not like the tune.' },
      ],
      ranks: ['A pair of hands', 'Comes in by the kitchen door', 'Knows where the ladle is'],
      thanks: ['“Down there,” she says, “no, there,” and it is already in the pot.', '“That will be tomorrow’s,” she says, and behind the wall somebody shouts, and she throws in the salt without looking.', 'She gives you the ladle to hold. It is only while she wipes her hands. The two girls at the sink have stopped washing up.'],
    }],
  },

  // ==== The Inner Court: a lecture with questions, a screen with mats behind it, and one character that everybody gets wrong.
  {
    id: INNER,
    people: {
      guo: {
        works: [{ is: 'contest', contest: `${INNER}.floor`, label: 'Speak on the day of the open floor' }],
        asks: [{ id: 'days', ask: 'Ask when he lectures', says: 'Every day, on the nature of the sword. And one day in seven there is no lecture. Then the floor is open, and they ask each other, and I sit at the side with my hands in my sleeves. I had to be talked into it. I look forward to it from the day after.' }],
        lines: [{ says: 'I have changed the notes. I had written “for not needing”. Now there is a space there. They copy the space down. I am very proud of them.', when: [{ won: `${INNER}.floor` }] }],
      },
      mian: {
        works: [
          { is: 'gift', likes: ['spirit_inkstick', 'xuan_sheet', 'cloud_silk_sheet', 'honeyed_rice', 'spirit_ink'], says: 'She moves her sleeve so that it hides what she is copying, takes it, and moves her sleeve back. “That was very well timed,” says Shu Mian. “I had just got to that character.”' },
          { is: 'dwell', ground: `${INNER}.stroke`, label: 'Copy beside her', when: [OURS] },
        ],
        lines: [{ says: 'Sit on the light side. No, go on. I know where the paper is. I have been first every day for four years, and I have found out that it is quite nice to be second.', when: [{ bond: 'mian', of: 3 }] }],
      },
    },
    newThings: [{ id: 'screen', by: 'desk', name: 'The screen of the demonstrations', use: 'Look past the edge of it', works: [{ is: 'judge', eye: `${INNER}.strokes`, label: 'Watch, and say what was wrong' }], text: [
      { says: ['Two seniors cut the same cut, a hundred times a morning. A paper screen stands in front, for they do not like to be stared at. The lamp stands behind them. So one sees nothing but the cut.'] },
      { says: ['You no longer look at the arm. You look at the floor, where it begins, and wait for it to arrive up there.'], when: [knows(`${INNER}.begins`)] },
    ] }],
    topics: [{ id: `${INNER}.begins`, place: INNER, name: 'Where a cut begins', says: 'In the heel. The hand is only the last to hear of it.' }],
    eyes: [{
      id: `${INNER}.strokes`, place: INNER, name: 'The two behind the screen',
      says: 'They cut, and their shadows cut. “Do not tell me whether it was beautiful,” says Lecturer Guo. “Tell me what was wrong with it. If nothing was wrong with it, say so, and be ready to be asked twice.”',
      answers: [{ id: 'feet', label: 'It was the feet' }, { id: 'breath', label: 'It was the breath' }, { id: 'wrist', label: 'It was the wrist' }, { id: 'nothing', label: 'Nothing was wrong with it' }],
      lots: [
        { id: 'scrape', right: 'feet', says: 'The cut is quick and clean. A hair before it one hears something scrape on the boards.', why: 'He had to look for the ground first. The other one has heard that too, and is no longer there.' },
        { id: 'flutter', right: 'wrist', says: 'The shadow of the arm goes down like a door. At the end of it the shadow of the tip draws a small extra loop, like a flourish under a name.', why: 'It arrived, and then it wanted to be looked at.' },
        { id: 'hold', right: 'breath', says: 'Very fast, and very hard, and then again, and then again. On the fourth the shoulders are up beside the ears.', why: 'He had held his breath since the first. One can do that three times.' },
        { id: 'dull', right: 'nothing', says: 'It goes up. It comes down. You would have missed it if you had looked at the clock. The paper of the screen has not even moved.', why: 'It was so ordinary that you doubted it. That is what they practise for.' },
        { id: 'lean', right: 'feet', says: 'The shadow is taller than it was at the beginning. After the cut it takes one small step forward to catch itself up.', why: 'She had stood on her toes. What one has to step after was never one’s own.' },
        { id: 'whistle', right: 'wrist', says: 'It whistles. You have been told that it is good when it whistles. This one whistles in two notes.', why: 'Two notes, because the blade turned on the way. It cut the air once with the edge and once with the flat.' },
        { id: 'speak', right: 'breath', says: 'As he cuts he says “ha”. It is a very good “ha”. The cut comes after it, a little late, like somebody carrying the luggage.', why: 'All the breath went into the word.' },
        { id: 'tired', right: 'nothing', says: 'The ninety-eighth. It is slower than the first, and lower, and you can hear that she is tired. The end of it is where the end of the first one was, to a hair.', why: 'Tired is not wrong. Only look where it ended.' },
        { id: 'sway', right: 'feet', says: 'The lamp behind him flickers. The tip shakes. But the boards creak in time with the tip, under the back foot.', why: 'The shaking came up from below. The heel was in the air.' },
      ],
      ranks: ['May stand by the screen', 'May sit by the screen', 'Is asked, behind the screen'], gives: [{ topic: `${INNER}.begins` }],
    }],
    grounds: [{
      id: `${INNER}.stroke`, place: INNER, name: 'The character that everybody gets wrong', dao: 'calligraphy', kind: 'dao',
      says: 'She pushes a sheet over to you, and the brush after it. It has nineteen strokes. Every one of them is easy. The character says “patience”, and at the sixteenth everybody hurries.',
      depths: [
        { name: 'Sixteen strokes', hint: 'Take the brush.', minutes: 4, says: 'You hurry at the sixteenth. Shu Mian does not look up. “There,” she says.' },
        { name: 'Seventeen', when: [{ bond: 'mian', of: 2 }], hint: 'She only shows how she does it to people whom she does not have to be polite to.', minutes: 8, says: 'She lays two fingers on the back of your hand and does nothing with them. You had wanted to be finished. That is the whole mistake, and it is as thick as a thumb, and one can see it from across the room.' },
        { name: 'Nineteen', when: [{ sectRank: 2 }], hint: 'The last strokes belong to the lessons behind the screen, and those are for the Inner Court.', minutes: 12, says: 'Nineteen. It stands there. It is not beautiful, but it is not leaning on anything. You notice that it has got dark, and that somebody has lit the lamp for you.' },
        { name: 'None', when: [{ sectRank: 3 }], hint: 'There is a kind of copying that is done with a dry brush. The Core does it, and does not talk of it much.', minutes: 20, says: 'You write it without ink. When you hold the sheet up to the window there is nothing on it. Shu Mian looks at it for a long time. “Fourteen is a little short,” she says.' },
      ],
    }],
    contests: [{
      id: `${INNER}.floor`, place: INNER, name: 'The day of the open floor', on: { every: 7, day: 3 }, by: { eye: `${INNER}.strokes` },
      says: 'Sixty people sit in a ring, and in the middle is an empty mat. Whoever sits down on it says one thing about the sword. The others ask. One gets up again when one has no answer left. Nobody claps. The clock has been turned to the wall.',
      turns: [
        { says: 'You sit down. Sixty people look at you. What do you begin with?', options: [
          { id: 'big', label: 'With the nature of the sword', by: -4, says: 'They have heard it. Thirty of them could go on for you, and two of them are doing it, with their lips.' },
          { id: 'heel', label: 'With somebody’s heel this morning', by: 12, says: 'You say what you saw through the screen. Somebody in the third row slowly pulls in his foot.' },
          { id: 'ask', label: 'With something that you do not know', by: 9, says: 'It gets quiet, in the way in which it gets quiet when somebody else has said it.' },
        ] },
        { says: '“And if the other one is better than you?” asks a girl of twelve.', options: [
          { id: 'never', label: '“Then one must practise.”', by: 1, says: '“Yes,” she says. “But if he is standing there now.”' },
          { id: 'watch', label: '“Then I want to see how he does it.”', by: 12, says: 'She thinks about it. “From how near?” she asks, and everybody laughs, you as well, and she writes it down.' },
          { id: 'run', label: '“Then I run.”', by: 8, says: 'It is the first time today that Lecturer Guo has nodded.' },
        ] },
        { says: 'Somebody asks something that you cannot answer. It is a good question. They wait.', options: [
          { id: 'up', label: 'Get up from the mat', by: 11, says: 'You get up, and bow to the question, and go back to your place. Three people move up for you.' },
          { id: 'long', label: 'Give a long answer', by: -9, says: 'Halfway through it you hear yourself say “in a certain sense”. So does everybody else.' },
          { id: 'back', label: 'Ask what they think themselves', by: 5, says: 'It turns out that they have thought about it for a year, and only wanted to be asked.' },
        ] },
      ],
      rivals: [
        { name: 'A boy with a list of questions', strength: 26, says: 'He has forty, and has numbered them. He loses his place at the third.' },
        { name: 'Senior Brother Wei', strength: 48, says: 'He speaks very well. Afterwards nobody can say about what.' },
        { name: 'The girl of twelve', strength: 66, says: 'She has only the one question. She asks it of everybody.' },
        { name: 'Shu Mian', strength: 82, says: 'She stays sitting for longer than anybody, and says six words.' },
      ],
      gives: { skill: 'enchanting' },
      won: 'When you look up the light has gone round to the other wall. “That was the quarter of an hour,” says Lecturer Guo. It was two hours. They go out without talking. You hear them begin on the stair, all at once.',
      placed: 'You had to get up in the end. Somebody has kept your place warm by putting their books on it. “That about the foot,” they whisper. “Say it again.”',
      last: 'You have sat down again before the mat was warm. “That is what it is there for,” says Lecturer Guo. “I got up from it four times when I was young, and once I fell over.”',
    }],
  },

  // ==== Sword Peak: the land's one ladder, the warm side of the Stone, and a sword to stand on.
  {
    id: SWORD,
    people: {
      qi: {
        works: [{ is: 'spar', ladder: `${SWORD}.bouts`, label: 'Ask who is free for a bout' }, { is: 'gift', likes: ['wooden_sword', 'honey_salve', 'steamed_spirit_rice', 'spirit_thread'], says: '“Quick, before she sees it,” says Duan Qi, and has it up her sleeve. It is gone from there a moment later. Far off, on the terrace, Elder Qiu Lan is looking at it with interest.' }],
        offers: [`${SWORD}.edge`],
        asks: [{ id: 'wait', ask: 'Ask her how to stand on a sword', says: 'Like on a doorstep, he says, Lin Tian. I read it as well. But he does not say that one’s knees knock. Mine knock so hard that the sword rings. Down on the shelves they think that it is time for lunch.', when: [knows(`${SWORD}.edges`)] }],
      },
      heng: { lines: [{ says: 'You need not go round it any more. Sit down there. I shall sweep round the two of you.', when: [{ depth: `${SWORD}.warm`, of: 3 }] }] },
    },
    things: { stone: { works: [{ is: 'dwell', ground: `${SWORD}.warm`, label: 'Sit down on the warm side' }] } },
    newThings: [
      { id: 'posts', by: 'heng', name: 'The cutting posts', use: 'Look at the rope on them', works: [{ is: 'records', courses: [`${SWORD}.edge`], label: 'Read what is cut into the first post' }], text: [
        { says: ['Nine posts, wound with straw rope. The straw is new on eight of them. On the ninth it has been worn through, and the post behind it, nearly to the middle, all at one height and all by one cut.', 'A small sign says that it is not to be replaced. It belongs to somebody who is dead, and who was still working on it.'] },
        { says: ['You find that you stand in front of the ninth post with your left heel where the hollow is. The cut goes past you and into the notch, and fits.'], when: [{ rung: `${SWORD}.bouts`, of: 4 }] },
      ] },
    ],
    topics: [{ id: `${SWORD}.edges`, place: SWORD, name: 'How one stands on a sword', says: 'As on a doorstep, talking to somebody. And one looks at the gap, and not at the pine.' }],
    tasks: [{
      id: `${SWORD}.edge`, title: 'Once round the peak, standing', land: L, again: true, when: { realm: 2, done: [`${SWORD}.fetch`] },
      asks: ['“It is quite safe,” says Duan Qi. “There is a net. Well, there is a pine.” You lay the sword on the air, a hand above the grass. It stays there. It looks at you, if one may say that of a sword. “Left foot first,” she says, “and do not look at the pine.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'underfoot', says: 'Ride it round the peak, and do not touch the ground.', marks: [
        { id: 'terraceEdge', says: 'The terrace stops, and you do not.' }, { id: 'pond2', after: 3, says: 'Over the pond. The frog ducks.' }, { id: 'gap', after: 3, says: 'Past the pine. There is a great deal of gap.' }, { id: 'eastHall', after: 3 }, { id: 'stoneTop', after: 3, says: 'Over the Stone. The sweeper takes off his hat, or holds it on.' }, { id: 'home', after: 3 },
      ] }],
      course: { by: 'time', tiers: [{ name: 'Arrived', within: 240 }, { name: 'Arrived standing', within: 150 }, { name: 'Did not look at the pine', within: 95 }, { name: 'As if talking to somebody', within: 60 }] },
    }],
    ladders: [{
      id: `${SWORD}.bouts`, place: SWORD, name: 'The bouts under the Stone',
      says: 'Wooden swords, one touch, and whoever is touched says so. Nobody counts for you. “We tried it with a judge,” says Duan Qi. “They all began to fight for the judge.” The list hangs on a nail, and the names on it are on slips, so that they can be moved without anybody having to be crossed out.',
      rungs: [
        { name: 'Bao', who: 'He is eleven, and has a cushion under his shirt.', edge: 0.6, right: 'patience', tell: 'He runs at you with his eyes shut. He opens them again when he is through.', wins: 'You take a step to the side, and touch him on the cushion. “Me!” he calls, delighted. “Did you see? I nearly had you.”', loses: 'You had wanted to be kind, and he has run into you with all of it. He helps you up. He tells everybody, and gets faster every time he tells it.' },
        { name: 'The sister with the cold', who: 'She sneezes, and hits.', edge: 0.7, right: 'guard', tell: 'She breathes in. She breathes in further. It will be one or the other.', wins: 'You take it on the flat. It was the other. She says “bless me”, and that you have touched her.', loses: 'You had waited for the sneeze. It came afterwards.' },
        { name: 'Long Ke', who: 'He is so tall that they have told him.', edge: 0.8, right: 'speed', tell: 'He lifts it high. It takes some time to get up there, and it will take the same time to come down.', wins: 'You are inside it before it has arrived up there. He looks down at you from over his own elbow. “Yes,” he says sadly. “They all do that.”', loses: 'It came down. It had only been a long way off.' },
        { name: 'Two brothers, one at a time', who: 'They do not say which one it is.', edge: 0.9, right: 'patience', tell: 'He does something careless with his left. The other one, on the bench, is watching you and not him.', wins: 'You leave the left alone. He does it again, more carelessly. On the third time he believes it himself. “He never fell for it!” calls the one on the bench.', loses: 'You took the left. Both of them say “thank you”.' , gives: { skill: 'forging' } },
        { name: 'Duan Qi', who: 'With a sword in her hand, for once.', edge: 1.0, right: 'force', tell: 'She holds it so tightly that the tip hums. She is waiting for somebody to take it away.', wins: 'You strike it hard, on the flat, and it goes. She does not even look after it. “Gutter?” she asks. “Gutter,” you say. “I touched you, by the way,” she says. She did not.', loses: 'You wanted to be gentle with it. She has not been treated gently since she was fifteen, and does not know what to do with that, except to win.' },
        { name: 'Lin Tian', who: 'He comes when it is getting dark, and says that he was just passing.', edge: 1.15, right: 'speed', tell: 'He is not holding a sword. He looks up. It is on its way.', wins: 'You are past him before it comes down. It sticks in the grass where you had been, and trembles. He goes and fetches it. “That was the third form,” he says. “Nobody has ever been so rude to it.”', loses: 'You had looked at him, and one should have looked up.' },
        { name: 'The warden of the posts', who: 'She had that cut from her teacher, and the ninth post from him as well.', edge: 1.3, right: 'guard', tell: 'There is only the one. She lets you see it: the heel, the hip, the shoulder. It comes at the height at which the post is worn.', wins: 'You are standing where the post stands. It comes, and you are still there. She lowers the sword. “That is what it was for, then,” she says. “I had always wondered what he wanted with a post.”', loses: 'You saw all of it, from the heel upwards. It was quite clear. It is as when one sees the rain coming.', gives: { art: 'cat_jian_returningSwallowSword' } },
      ],
      top: 'Your slip hangs on the nail itself. Under it are all the others, and Bao has moved his up by one while nobody was looking. Elder Qiu Lan has come by. She has taken away your sword, weighed it, and given it back to you. Duan Qi says that she has never seen that. She has sat down.',
    }],
    grounds: [{
      id: `${SWORD}.warm`, place: SWORD, name: 'The warm side of the Stone', dao: 'sword', kind: 'sword',
      says: 'You sit with your back to the side that has no cut in it. Behind you are twenty-three people who all meant it. One feels it in the stone, as one feels through a wall that there is somebody in the next room.',
      depths: [
        { name: 'Leaning', hint: 'Sit down, and lean on it.', minutes: 3, says: 'It is warm, and rather comfortable. After a while you notice that you have been sitting for some time as one sits in front of a blow.' },
        { name: 'The first head', when: [did(`${SWORD}.round`)], hint: 'You do not know yet what is on the other sides. Walk round it once, with the sun.', minutes: 6, says: 'It is broad, and hot, and goes in at the top without asking. It is over at once. Behind it comes the other thing, the one that he spoke of for the rest of his life. You had not known that one can leave that in a stone as well.' },
        { name: 'The fourth head', when: [{ rung: `${SWORD}.bouts`, of: 3 }], hint: 'The small cuts are quick. One would have to have stood in front of a few people to be able to follow.', minutes: 10, says: 'Thirty little ones. You had thought that he could not decide. But no: each of them stops just before it would do harm. He was the only one of them who was thinking of the stone.' },
        { name: 'She who stopped', when: [{ realm: 3 }, { sectRank: 2 }], hint: 'The deep one that breaks off is for the Inner Court, and for somebody with three realms behind them. It pulls.', minutes: 15, says: 'It goes in like a door that is being shut, and in the middle of it, with all that weight behind it, it is over. You try it. You cannot do it. You could stop a hand, or an arm. She stopped all of it, because somebody had called her, one thinks, and it was more important.' },
        { name: 'What has not been cut', when: [{ sectRank: 4 }, { rung: `${SWORD}.bouts`, of: 6 }], hint: 'And there is the side on which there is nothing. One would have to be somebody whom they might ask to cut it.', minutes: 25, says: 'You had thought that it was warm from people’s backs. It is not. It is warm from inside. Lu Changfeng has been here at night, for years, with his hand flat upon it. He has not drawn because he has found out what the stone would like. You take your back away from it, very carefully. On the way down you tell nobody, and Tea-girl An, who meets you, looks at you and nods.' },
      ],
    }],
  },

  // ==== Artifact Peak: what broke it, what it wants, and one bridge that has a cold for good.
  {
    id: CRAFTS,
    people: {
      cuihua: {
        works: [{ is: 'order', maker: `${CRAFTS}.mending`, label: 'Have something made up out of yours' }], offers: [`${CRAFTS}.why`, `${CRAFTS}.stamp`],
        lines: [{ says: 'You ask what a thing has been through. The others ask what it costs. I have told the forge that you may use the small anvil, and that it is not to be admired.', when: [did(`${CRAFTS}.why`)] }],
      },
      qiao: {
        offers: [`${CRAFTS}.fifthStone`],
        lines: [{ says: 'I hit it last, now, before I go home. It rings a little lower than the others. That is the iron in it. I have got so that I wait for it.', when: [did(`${CRAFTS}.fifthStone`)] }],
      },
    },
    things: {
      heap: { text: [
        { says: ['Among the halves on the heap there are some with a small cup on them, under the guard. All of them have gone at the same place, as clean as a biscuit. The cat has begun to sleep at that end.'], when: [{ chose: `${CRAFTS}.stamp`, as: 'cup' }] },
        { says: ['Among the halves on the heap there are some with a small “9” on them, under the guard. The people from row nine have found out. They fight one another for them, and are proud of every one that breaks.'], when: [{ chose: `${CRAFTS}.stamp`, as: 'nine' }] },
        { says: ['Among the halves on the heap there are thirty that have nothing under the guard, where a mark should be. “Those are yours,” says Ren Cuihua. Everybody on the peak can tell them by it.'], when: [{ chose: `${CRAFTS}.stamp`, as: 'none' }] },
      ] },
      span: { text: [{ says: ['Halfway out, under the bench, an iron cramp goes across a crack like a hand across a mouth. It is not a beautiful piece of work. It is yours. Whoever sits down there has it between their heels.'], when: [did(`${CRAFTS}.fifthStone`)] }], works: [{ is: 'bench', craft: 'formations', label: 'Look after the lines under the stones', when: [did(`${CRAFTS}.fifthStone`)] }] },
    },
    newThings: [{ id: 'anvil', by: 'heap', name: 'The small anvil', use: 'Work at it', works: [{ is: 'bench', craft: 'forging', label: 'Work at the forge' }, { is: 'bench', craft: 'enchanting', label: 'Cut glyphs' }], text: [
      { says: ['It stands at the back, by the window, and has a dip in it from three generations of apprentices. Whatever one makes on it has a slight bend. “One learns to bend it back,” says Ren Cuihua. “That is the lesson.”'] },
    ] }],
    changed: [{ id: 'spanCramp', when: [did(`${CRAFTS}.fifthStone`)], model: 'bridgeCramp', by: 'span' }],
    tasks: [
      {
        id: `${CRAFTS}.stamp`, title: 'Thirty with your name on', land: L, sub: 'A duty of the Core', gives: { skill: 'forging' }, when: { sect: 'azureCloud', sectRank: 3, hours: [7, 19], done: [`${CRAFTS}.break`] },
        asks: ['“Core,” says Ren Cuihua, and hands you an apron. “Up to now other people have answered for your sword. From now on it is the other way about.” Whoever goes into the Core files one batch, thirty of them, and puts a mark on it. If one of those breaks where it should not, it is brought to you, and so is the arm. “Most of them stop talking,” she says, “at about the fourth.”'],
        parts: [
          { is: 'marks', says: 'File the notch in the first three. After that your hand will know.', inOrder: true, holding: 'notchFile', marks: [
            at('fileOne', 'The first. You measure it twice, and file, and measure it again. It is a notch. It is astonishing how much it looks like a mistake.', 4),
            at('fileTwo', 'The second is a hair deeper. You hold it up. Ren Cuihua takes it out of your hand, breaks it over her knee, and lays the halves on the heap. “Again,” she says.', 4),
            at('fileThree', 'The third. You do not think of the sword. You think of a wrist, about as thick as that, that belongs to somebody in row nine.', 4),
          ] },
          { is: 'choose', says: 'There are thirty. She lays the punches in front of you. Which mark?', options: [
            { id: 'cup', label: 'A cup', says: '“Because one can break it?” she asks. “Because one drinks out of it afterwards,” you say. She gives a snort. She has set it straighter than the others.' },
            { id: 'nine', label: 'A nine, for the row', says: '“Tie will pretend not to have seen it,” says Ren Cuihua. In the evening Instructor Tie is standing at the rack, and pretends it for quite some time.' },
            { id: 'none', label: 'None at all', says: '“Then nobody can bring them back to you.” “Then I shall have to come and look for them,” you say. She turns the punch over in her fingers, and puts it back in its place, and does not say anything.' },
          ] },
          { is: 'marks', nextDay: true, says: 'They went out this morning. Go and look at Trial Peak.', marks: [at('firstBreak', 'A clean, high crack. A girl of fourteen looks at the half in her hand, and moves her fingers, one after another. All of them are there. She goes to fetch another.')] },
        ],
        end: '“One,” says Ren Cuihua, and makes a stroke on the forge wall. “Twenty-nine to go.”',
      },
      {
        id: `${CRAFTS}.why`, title: 'What it died of', land: L, again: true, when: { hours: [7, 19] }, pay: { itemId: 'iron_ore' },
        asks: ['A sword comes in on a cushion, in two halves, with its owner behind it. “It simply broke,” they say. “They always simply break,” says Ren Cuihua. She sends them out for tea. “So. Before I mend it. What was it?”'],
        parts: [{ is: 'guess', tries: 2, wrong: 'She holds the two ends together before your eyes, and turns them to the light. “Then it would look otherwise here,” she says. “Look at the break. Not at the sword.”', among: [
          { id: 'cold', label: 'It was used in great cold', tell: 'The break is bright, as clean as a broken cup, and right across. In the scabbard there is fox hair, and a little water.' },
          { id: 'lever', label: 'Somebody opened something with it', tell: 'The blade is bent before the break, all to one side. In the notch at the tip there is a splinter of red lacquer, such as they put on chests.' },
          { id: 'old', label: 'It had been cracked for years', tell: 'One half of the break is black, and as old as the grip. Only the other half shines. It has gone about for ten years with a secret.' },
          { id: 'heat', label: 'It was too close to a fire', tell: 'Along the edge it has the colours of a pigeon’s neck. It has not so much broken as come apart, like bread.' },
          { id: 'block', label: 'It met something heavier', tell: 'There is a notch in the edge as deep as a fingernail, and the break starts at the bottom of it. The grip is cracked as well. So are, she has seen, two of the owner’s fingers.' },
        ] }],
        end: 'The owner comes back from their tea. She tells them what it was. They go red, and then they tell the whole story, and it is much better than the first one. “Now I know what to do with it,” says Ren Cuihua.',
        later: { asks: ['There is another on the cushion. “It simply broke,” says Ren Cuihua, in somebody’s voice. “Well? What did it die of?”'], ends: ['“That is it,” she says, and has already got it in the tongs.', 'The owner says that it was a friend’s sword. They say it twice.', 'She throws the shorter half on the heap. The cat looks at it, and moves over.'] },
      },
      {
        id: `${CRAFTS}.fifthStone`, title: 'The stone that goes on cracking', land: L, when: { done: [`${CRAFTS}.bridges`] }, gives: { skill: 'formations' },
        asks: ['“It is always the same one now,” says Xu Changqiao. “They put in a cramp, and it holds for a week. The smiths say that it is the stone. The formation people say that it is the smiths. I have only a stick.” He looks at you. “You could go underneath,” he says.'],
        parts: [
          { is: 'marks', holding: 'lantern', says: 'Look at the bridge from below, where nobody looks.', marks: [
            at('underSpan', 'Lines are cut into the underside, as fine as hair, from stone to stone. That is what it hangs on. There are no arches. You had never asked yourself about that.'),
            at('line3', 'Here a line has been filled in with mortar, very neatly. That was the smiths, with their first cramp. They had thought that it was a crack.'),
            at('nest', 'A swallow’s nest, exactly on the crossing of two lines. The young ones are quite warm. They glow a little.'),
          ] },
          { is: 'choose', says: 'It has two causes, then. The mortar can be scraped out, and that is a morning’s work. What about the nest?', options: [
            { id: 'wait', label: 'Leave it until they have flown', says: '“Until midsummer?” says the head of the smiths. “It is a BRIDGE.” Xu Changqiao says that he will knock on it four times a night, and that it can lean on him. The smiths go home. The next day they have hung a board under the nest, for the droppings.' },
            { id: 'line', label: 'Lead the line round the nest', says: 'It takes two people from the formation hall, who have not spoken to a smith for nine years, and one smith to hold the lamp. The line goes round in a small loop. It is quite wrong. It holds.' },
          ] },
          { is: 'give', says: 'And now one cramp more, a proper one, across the old crack: iron, and copper so that the line does not mind it.', gives: [[{ itemId: 'iron_ore', qty: 4 }, { itemId: 'copper_ore', qty: 4 }], [{ itemId: 'iron_parts', qty: 4 }]] },
          { is: 'marks', inOrder: true, says: 'Hold it while it is soft, and then go and knock.', holding: 'tongs', marks: [{ id: 'cramp' }, { id: 'cool', after: 15, says: 'It ticks as it cools. Nobody leans on the rail today.' }, { id: 'knock', after: 5, says: 'You take the stick, and knock. It rings.' }] },
        ],
        end: 'Xu Changqiao has shut his eyes. “G,” he says. “My mother would have known what to do with that.”',
      },
    ],
    makers: [{
      id: `${CRAFTS}.mending`, place: CRAFTS, who: 'cuihua', name: 'Ren Cuihua’s other bench',
      says: '“If it is to break, I do it for nothing,” she says. “If it is to hold, it costs something, because I have to think.”',
      makes: [
        { what: 'wooden_sword', n: 1, uses: [['spirit_wood', 2]], hours: 2 }, { what: 'iron_parts', n: 3, uses: [['iron_ore', 2]], hours: 4 }, { what: 'copper_ingot', n: 1, uses: [['copper_ore', 5]], hours: 4 },
        { what: 'iron_sword', n: 1, uses: [['iron_ore', 4], ['spirit_wood', 1]], hours: 12 }, { what: 'array_flag', n: 2, uses: [['spirit_thread', 1], ['iron_parts', 1]], hours: 6, bond: 1 },
      ],
      done: 'She has it on the bench, and beside it one that she has broken, so that you can see what yours is not going to do.',
    }],
  },

  // ==== Trial Peak: one round of posts at whatever pace is set, and a day on which one is told how one fights.
  {
    id: TRIAL,
    people: {
      kuang: {
        offers: [`${TRIAL}.before`, `${TRIAL}.table`], works: [{ is: 'contest', contest: `${TRIAL}.assessment`, label: 'Put your name down for the assessment' }],
        lines: [
          { says: 'Hou was here. He walked up to the north gate and stood on his left foot, all by himself, for as long as it takes to eat an egg. He says that an elder wrote that he could. I raked round him.', when: [{ chose: `${TRIAL}.table`, as: 'can' }] },
          { says: 'Hou has it in his belt, folded small. “He will hurt somebody, out of kindness.” He takes it out before every bout. He has begun to hit people properly. They come out with whole noses, and thank him.', when: [{ chose: `${TRIAL}.table`, as: 'plain' }] },
          { says: 'Hou came and asked me what the elder had meant by it. I said, what does it say? He said, “Who are you apologising to?” He went and sat by the coppersmith’s. He was back on the next day, and he was a good deal quieter.', when: [{ chose: `${TRIAL}.table`, as: 'ask' }] },
          { says: 'You have been assessed. I raked it as slowly as I could. There is a place by the north gate where you turned round. I went round it.', when: [{ won: `${TRIAL}.assessment` }] },
        ],
        asks: [{ id: 'when', ask: 'Ask about the assessment', says: 'One day in ten. Three wardens, one ring, and nobody wins against anybody. They write down how you fight, and read it to you. Most people would rather be hit.' }],
      },
      lou: { asks: [{ id: 'prepare', ask: 'Ask how one gets ready for a fight', says: 'Sleep. Eat, but not beans. Cut your nails. I have pulled more nails out of more people than you want to know. And drink something, because you will not think of it afterwards, and you will come in here grey and tell me that it is your soul.' }] },
      yin: { lines: [{ says: 'I walk the posts every morning before it is light, at my own pace. I have put a pebble on the one where I always fall off. I say good morning to it.', when: [{ course: `${TRIAL}.posts`, tier: 1 }] }] },
    },
    newThings: [{ id: 'walk', by: 'ring', name: 'The walk of posts', use: 'Look along them', offers: [`${TRIAL}.posts`], works: [{ is: 'records', courses: [`${TRIAL}.posts`], label: 'See the board of the posts' }], text: [
      { says: ['Seven posts, as high as a man, no two at the same distance. Between them hang sacks of sand on ropes. At the foot stands a boy with a crank, and he asks how fast you would like it. He has the face of somebody who has a favourite answer.'] },
    ] }],
    changed: [{ id: 'postsPebble', when: [{ course: `${TRIAL}.posts`, tier: 1 }], model: 'secretStone', by: 'walk' }],
    topics: [{ id: `${TRIAL}.sand`, place: TRIAL, name: 'What a fight looks like before it', says: 'The one who has already stood on the spot for a long time will not move first.' }],
    tasks: [
      {
        id: `${TRIAL}.posts`, title: 'As fast as you said', land: L, again: true, when: { hours: [6, 20] },
        asks: ['“Slow, middling, or the other?” asks the boy with the crank. “You get what you get to. If you are still up there at the end, I go a tooth faster, and you do not have to say anything.”'],
        parts: [{ is: 'marks', inOrder: true, says: 'Go from post to post, and let no sack touch you.', marks: [
          { id: 'p1' }, { id: 'p2' }, { id: 'p3', says: 'The third is the short one. It has been cut off by a warden who wanted to teach people something.' }, { id: 'p4' }, { id: 'p5', says: 'The sacks have changed over. He does that without a word.' }, { id: 'p6' }, { id: 'p7', says: 'The last. You stand there. Below, the crank goes “clack”.' }, { id: 'back1' }, { id: 'back2', says: 'Backwards it is another walk altogether.' }, { id: 'back3' },
        ], spoilt: { sack: 'It was not a hard sack. It came from the side on which you had just been admiring yourself.', ground: 'You are down. The sand has your shape in it. Warden Kuang goes round it with the rake, looks, and says, “Left foot.”' } }],
        course: { by: 'marks', tiers: [{ name: 'Slow', marks: 4 }, { name: 'Middling', marks: 7 }, { name: 'The other', marks: 10, gives: { skill: 'puppetry' } }] },
      },
      {
        id: `${TRIAL}.table`, title: 'The brush in the middle', land: L, sub: 'A duty of the elders', when: { sect: 'azureCloud', sectRank: 4, hours: [8, 17], done: [`${TRIAL}.before`] },
        asks: ['There are three chairs at the table, and the one in the middle is empty. “She has gone to see her sister,” says Warden Kuang. “An elder has to sit there. It is a rule. You hold the brush. You do not say who has won.” He pulls out the chair. It has been sat in for so long that it has a left and a right.'],
        parts: [
          { is: 'marks', says: 'Four people one after another, and Iron Hou is the last. Watch him from all three chairs.', marks: [
            at('chairLeft', 'From the left you see his fist. It is a coppersmith’s, and it is very good, and he pulls it back by a hand’s breadth every time before it lands. So it lands crooked. That is what breaks the noses.'),
            at('chairRight', 'From the right you see his face. “Sorry,” it says, before anything has happened at all.'),
            at('chairMiddle', 'From the middle you see the other one, who is waiting for the “sorry”, and goes in under it. So Hou is hit as well. He looks relieved.'),
          ] },
          { is: 'choose', says: 'The warden on the left has written “sound”. The one on the right has written “apologises”. Both of them look at you.', options: [
            { id: 'can', label: '“He can stand still. Begin with that.”', says: 'They read it out to him. He looks down at his feet. It seems that nobody has ever told him about something that he can do.' },
            { id: 'plain', label: '“He will hurt somebody, out of kindness.”', says: 'It gets quiet. Hou has gone as red as copper. Then he bows, a little too low, and asks whether he may keep the paper.' },
            { id: 'ask', label: '“Who are you apologising to?”', says: '“That is not an assessment,” says the warden on the left. “No,” says the one on the right, and blots it.' },
          ] },
        ],
        end: 'You wash the brush. On the underside of the table, where one’s knees are, somebody has cut in small letters: “They remember it for thirty years. So do you.”',
      },
      {
        id: `${TRIAL}.before`, title: 'Read it beforehand', land: L, when: { hours: [6, 18], done: [`${TRIAL}.sand`] }, gives: { topic: `${TRIAL}.sand` },
        asks: ['“Afterwards anybody can do it,” says Warden Kuang. He has said that to you before, but not with the rake behind his back. Two people are standing in the ring, and the gong has not gone yet. “They have been there since I raked,” he says. “Look at the sand under them. Who moves first?”'],
        parts: [
          { is: 'marks', says: 'Look at the sand under each of them, without going in.', marks: [
            at('eastFeet', 'Under the one in the east it is trodden as flat as a plate. He has moved his weight from one foot to the other and back, perhaps a hundred times. Always on the one spot.'),
            at('westFeet', 'The one in the west is standing in quite fresh sand. Behind her there are four other places where she has stood. They go forward, half a foot each time.'),
          ] },
          { is: 'choose', says: '“Well?” says Warden Kuang. The one with the gong is lifting his arm.', options: [
            { id: 'west', label: 'She does. She has begun already.', says: 'The gong. She is there. He is still changing feet. It is over so quickly that the sand has hardly noticed. “She began when I raked,” says Warden Kuang. “He was waiting for the gong.”' },
            { id: 'east', label: 'He does. He cannot stand it any longer.', says: 'The gong. He changes feet, and she is there. “He could not stand it,” Warden Kuang agrees, “and he has stood it. That is what he is good at. It is not the same as beginning.”' },
          ] },
        ],
        end: 'He gives you the rake. You go over the flat place twice. It does not want to come loose.',
      },
    ],
    contests: [{
      id: `${TRIAL}.assessment`, place: TRIAL, name: 'The assessment', on: { every: 10, day: 4 }, by: { ladder: `${SWORD}.bouts` },
      says: 'Three wardens sit at a table with one brush between them. You go in to four people, one after another. Nobody says who has won. Afterwards they read out what you are like. It counts for the trial of rank, says the warden in the middle, in so far as one goes to it differently.',
      turns: [
        { says: 'The first is afraid of you. It is in the feet, and in the way in which he looks at your hands.', options: [
          { id: 'quick', label: 'Get it over with', by: 3, says: 'It is over. “Efficient,” writes the warden on the left. It does not sound like praise.' },
          { id: 'slow', label: 'Let him have a stroke first', by: 11, says: 'He hits. It surprises him. After that it is a fight. The brush goes on for quite some time.' },
          { id: 'fright', label: 'Shout', by: -8, says: 'He falls down. “Loud,” writes the warden on the left.' },
        ] },
        { says: 'The second is better than you, and is bored.', options: [
          { id: 'hold', label: 'Give nothing away, and wait', by: 9, says: 'After a while he is no longer bored. It is worse for you, but it looks a good deal better.' },
          { id: 'all', label: 'Everything at once', by: 4, says: 'He has to take a step back. One. All three of them have seen it, and so has he.' },
          { id: 'stop', label: 'Say that he is better', by: -2, says: '“Yes,” he says. “And?” The brush waits. You find that you have not got anything to follow it.' },
        ] },
        { says: 'The last one has hurt herself in the bout before. She has not mentioned it. She is standing on the other leg.', options: [
          { id: 'leg', label: 'Go for the leg', by: -10, says: 'It works, of course. The warden in the middle lays down the brush.' },
          { id: 'say', label: 'Point to it, and lower your sword', by: 14, says: '“That is not in the rules,” she says. “No,” you say. Mistress Lou is already there. She must have been standing behind the gate.' },
          { id: 'round', label: 'Fight so that she need not use it', by: 12, says: 'You stay in front of her the whole time. It looks like nothing at all. The warden on the right has leant forward.' },
        ] },
      ],
      rivals: [
        { name: 'Yin Ling', strength: 30, says: 'She has tied her belt once.' },
        { name: 'Iron Hou', strength: 52, says: 'They have written that he apologises in the middle. He has apologised for it.' },
        { name: 'Senior Sister Bai Ruo', strength: 71, says: 'She has been read out eight times, and it has been the same every time. She finds that restful.' },
        { name: 'A warden, to keep her hand in', strength: 88, says: 'She has written her own beforehand, and wants to see whether they agree.' },
      ],
      gives: { body: true },
      won: 'They read it to you. It is four lines. In the third it says something that you had not told anybody. “Nothing about that is to be changed,” says the warden in the middle. She blots it, and hands it to you, and keeps no copy.',
      placed: '“Sound,” they read. “Looks at the other one. Looks at them a little too long.” You go out. You look at the guard at the gate, and notice for how long.',
      last: '“Was elsewhere,” they read. It is all that they have written. You were, too. You had been thinking about how it would look.',
    }],
  },

  // ==== Supreme Peak: tea for guests, the lamps for the Core, and one question for Elders.
  {
    id: SUPREME,
    people: {
      uncle: {
        works: [{ is: 'dwell', ground: `${SUPREME}.lamps`, label: 'Sit with him among the lamps', when: [OURS, { sectRank: 3 }] }],
        asks: [
          { id: 'fear', ask: 'Tell him what each of them was afraid of', says: 'He goes along the wall with you. You say it, and he looks at each of them. “Fire,” you say. “Being thanked. Horses.” At the fourth you say, “Of being wrong.” The flame there goes quite small. “You need not have said it so loud,” whispers Uncle Yin. He strokes the frame with his sleeve.', when: [knows(`${SUPREME}.heads`)] },
          { id: 'nails', ask: 'Ask why there is one nail too many', says: 'There are twenty-three heads, and twenty-four nails. I have hung my hat on it for thirty years. I asked my master, and he hung his hat on it as well. It is a very good nail. It is older than the others.', when: [OURS, { sectRank: 3 }] },
        ],
      },
      an: { offers: [`${SUPREME}.tray`], works: [{ is: 'gift', likes: ['honey_cake', 'lotus_seed_cake', 'goose_feather', 'pale_honey'], says: '“For not telling?” asks Tea-girl An. You say that it is just so. She looks at it from all sides. “Nobody has ever given me one just so,” she says. “I do not know what I am supposed not to say now.”' }] },
    },
    newThings: [{ id: 'audience', by: 'bricks', name: 'The room at the end of the offices', use: 'Go in', hidden: { until: [OURS, { sectRank: 4 }], hint: 'Behind the guard there is a passage with doors. It is for Elders.' }, offers: [`${SUPREME}.audience`], text: [
      { says: ['A table, twelve chairs that do not match, and a window with the whole of the foothills in it. On the table there is a plate of biscuits, counted. It really is only offices.', 'Nobody sits in the chair with its back to the window. That is so that whoever is speaking has to look at the people down there.'] },
      { says: ['There is a thirteenth chair at the table. It is a kitchen chair, and has a cushion on it from somebody’s home.'], when: [did(`${SUPREME}.audience`)] },
    ] }],
    topics: [{ id: `${SUPREME}.heads`, place: SUPREME, name: 'What the heads were afraid of', says: 'Fire, being thanked, horses, being wrong. Of the others it is not known, and that is what they were afraid of.' }],
    tasks: [
      {
        id: `${SUPREME}.tray`, title: 'One tray, and no questions', land: L, when: { hours: [8, 18] },
        asks: ['Tea-girl An has a plaster on her knee. “It is only down to the door,” she says, “and then you put it on the floor, and knock with your foot. You must not look in. You may look in if it is open. It is mostly open.”'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'tray', says: 'Carry it to the last door, and do not spill any.', marks: [
            at('court', 'Four guards look at the tray, and not at you. You could be anybody. You could be ten years old.'),
            at('gallery', 'Here there is a hollow in the floor, at every step, from small feet. If you walk in them the cup does not tremble.'),
            { id: 'lastDoor', after: 4, says: 'It is open. A man in an old coat sits there with his back to you. On the table in front of him lies a sword in its scabbard, and he is holding a saucer under the mouth of it, with one drop of water in it, and is waiting.' },
          ], spoilt: { spilt: 'It is in the saucer. An looks at it, tips it back into the cup, and holds out the tray again. “He does not mind,” she says. “I do.”' } },
          { is: 'choose', says: '“She drinks at about this time,” he says without turning round. He thinks that you are An. What do you do?', options: [
            { id: 'quiet', label: 'Put it down, and knock with your foot', says: '“Thank you, An,” says the head of the Azure Cloud Sect. You are already in the gallery. Behind you, very softly, he begins to hum to somebody the size of a button.' },
            { id: 'say', label: 'Say that you are not An', says: 'He turns round. He has a crumb in his beard. You look at each other. “Then you must swear,” he says. You swear. “Is she heavier than last week?” he asks. You look closely. You say that you think so.' },
          ] },
        ],
        end: '“Well?” says An. You say that you do not tell. She gives you half of a sweet. It is yours now, too, and it is a good job.',
      },
      {
        id: `${SUPREME}.audience`, title: 'What the old house should be', land: L, when: { sect: 'azureCloud', sectRank: 4, done: [`${SPUR}.houses`] },
        asks: ['“You have been there,” says Elder Fang Yuqing, and pushes the ledger across the table. “It stands under ‘roofs, sundry’. We have the money for one thing. Thirty years ago eleven people sat here and decided to say that something terrible had happened, because it was the quickest. I was the youngest. I have not been hungry in this room since.” Nobody takes a biscuit.'],
        parts: [
          { is: 'marks', says: 'Three of them have an opinion, and will only give it in the passage.', marks: [
            at('qiuLan', 'Elder Qiu Lan says nothing. She takes your sleeve, turns you to the window, and points. Down there somebody is climbing the stair with a child on their back.'),
            at('fang', '“If we open it we have to say why it was shut,” says Elder Fang Yuqing. “I have drafted it. It is eleven words long. I have been drafting it since I was twenty-nine.”'),
            at('head', 'The man in the old coat is looking for his glasses. “I should only like,” says Lu Changfeng, “that they do not have to be quiet.”'),
          ] },
          { is: 'choose', says: 'They have all sat down again. It is you they are looking at.', options: [
            { id: 'open', label: 'Mend it, and take children in again', says: '“And the well?” asks somebody. “Carry it,” you say. It goes round the table. Twelve hands. On the paper that goes out it says: “There was no water. We are sorry about the rest.” It has eleven words, if one counts as Elder Fang does.' },
            { id: 'keep', label: 'Leave it, and say what it was', says: 'A board is painted. It says how many beds there were, and that all of them got down safely. On the day on which it is put up Old Junior asks for an hour off, for the first time in twenty-two years.' },
            { id: 'stair', label: 'Put the money into the stair', says: 'Nobody says anything against it. There will be a bench on every landing, and water. Elder Fang Yuqing writes. “It is a good decision,” he says. He shuts the ledger, and leaves the old house in it.' },
          ] },
        ],
        end: 'Afterwards somebody passes the biscuits. They are counted again. One is missing, and all twelve of them look at the ceiling.',
      },
    ],
    grounds: [{
      id: `${SUPREME}.lamps`, place: SUPREME, name: 'Among the lamps', dao: 'eternity', kind: 'soul',
      says: 'He gives you the low stool. There are twenty-three small flames, and he tells you which of them does not like a draught. Then he goes on dusting. After a while you do not hear him any more.',
      depths: [
        { name: 'Good evening', hint: 'Sit down. He will tell you when it is enough.', minutes: 5, says: 'You had expected something grand. They burn as lamps do. But one after the other they lean over a little, as people do at a table when somebody new has sat down.' },
        { name: 'The one who smiles', when: [did(`${SUPREME}.order`)], hint: 'They would first have to hang in the right order. He has asked you about that.', minutes: 10, says: 'It is only a mood, and it is not yours: early, and a good deal of light, and a mountain with nothing on it. He has a spade. He has not told the others yet what he has in mind. That is why he is smiling.' },
        { name: 'The one at the door', when: [{ realm: 5 }], hint: 'The last of the five will not sit still for anybody who is in a hurry themselves. Come back with five realms behind you.', minutes: 18, says: 'He looks at the door. You look at it with him. It has been so long that you have begun to know the grain of it. Nobody is coming. He knows. He only wants that there should be somebody looking, in case.' },
        { name: 'The empty nail', when: [{ realm: 8 }, { sectRank: 5 }], hint: 'Uncle Yin has hung his hat on the last nail. For a Grand Elder he might take it down.', minutes: 30, says: 'He has taken his hat away. There is no lamp under the nail, and no picture, and you sit in front of it for a good half of the night. It does not feel like somebody who has been forgotten. It feels like a chair that is being kept. Uncle Yin asks nothing. He hangs his hat up again, and pats it.' },
      ],
    }],
  },

  // ==== The Abandoned Spur: the fifth house, and what one does with it.
  {
    id: SPUR,
    things: {
      gate: { offers: [`${SPUR}.fifth`, `${SPUR}.roof`], text: [
        { says: ['The path has been swept. At the gate stand thirty-one pairs of boots, in a row, and not one of them has got its own neighbour beside it. From inside comes a noise like starlings.'], when: [chose(`${SUPREME}.audience`, 'open')] },
        { says: ['There is a board beside the gate now. “The Children’s House. 31 beds. The well ran dry. All of them were carried down, and all of them arrived.” Somebody has laid a mitten on top of it.'], when: [chose(`${SUPREME}.audience`, 'keep')] },
      ] },
      well: { text: [{ says: ['The buckets have been taken out of one another and stand in a circle round the well, filled with earth. Something green is coming up in most of them. In the smallest there is a very large onion.'], when: [did(`${SPUR}.roof`)] }], works: [{ is: 'grow', as: 'buckets', crops: ['spiritGrass', 'spiritRice'], when: [did(`${SPUR}.roof`)] }] },
    },
    newThings: [
      { id: 'fifthHouse', by: 'post', name: 'The fifth house', use: 'Look at the toys', hidden: { until: [did(`${SPUR}.fifth`)] }, text: [
        { says: ['The shelves are as high as your knee. A horse with three legs, a boat, five tops, and a dragon made out of a sleeve. Everything stands where it was put, in the evening, by somebody who said, “Tidy up first.”'] },
        { says: ['You know now that it was a game, and that whoever was quiet won. So that is why nobody cried for the horse. They all thought that they would be back in the morning.'], when: [knows(`${SPUR}.children`)] },
      ] },
    ],
    newPeople: [{ id: 'small', by: 'well', name: 'Four who are playing at being elders', who: 'They have a ledger. There is a snail in it.', look: 'childGirl', hours: [8, 18], seen: [chose(`${SUPREME}.audience`, 'open')], lines: [
      { says: '“There is a new rule,” says the biggest. “Rule one. Nobody is an orphan on soup days.” They vote. The snail abstains.' },
      { says: '“You are the one with the chair,” they say. “Old Junior told us. He sleeps in bed six. He has to have his feet out at the end.”', when: [{ met: 'small', days: 2 }] },
    ] }],
    changed: [
      { id: 'newRoof', when: [did(`${SPUR}.roof`)], model: 'roofMended', by: 'gate' }, { id: 'bucketBeds', when: [did(`${SPUR}.roof`)], model: 'plantingBed', by: 'well' },
      { id: 'spurBoard', when: [chose(`${SUPREME}.audience`, 'keep')], model: 'noticeBoard', by: 'gate' }, { id: 'spurLamp', when: [chose(`${SUPREME}.audience`, 'open')], model: 'postLanternCream', by: 'gate' },
    ],
    topics: [{ id: `${SPUR}.children`, place: SPUR, name: 'How the children got down', says: 'By night, with a lantern at each turn. They were told that whoever was quiet would win.' }],
    tasks: [
      {
        id: `${SPUR}.fifth`, title: 'A door for somebody smaller', land: L, when: { done: [`${SPUR}.houses`] }, gives: { karma: 1 },
        asks: ['Four houses have doors. The fifth has a wall on every side, and a chimney. People say that whatever happened, happened in there. You go round it twice. It is only on the third time that you think of getting down on your knees.'],
        parts: [
          { is: 'marks', says: 'Look for the way in, at the height of somebody who is six.', marks: [
            at('hedge', 'Behind the hedge the grass is worn away in a path as wide as a cat.'),
            at('stoneBall', 'A round stone, and in it, with chalk that has outlasted thirty winters: “KNOCK”.'),
            at('flap', 'A flap, with leather hinges. You knock. You feel foolish, and then it seems wrong to go in without waiting a little.'),
          ] },
          { is: 'marks', inOrder: true, holding: 'candle', says: 'Crawl in.', marks: [
            at('tunnel', 'It goes round a corner. Your shoulders just fit. In the wood at the corner there is a groove from heads.'),
            { id: 'toys', after: 5, says: 'It opens up. A low, long room, and toys on shelves as high as your knee. A blanket hangs over the biggest one, against the cold.' },
          ] },
        ],
        end: 'You leave everything as it is, and shut the flap. Somebody inside your head says “thank you”. It is probably you. You knock once more, for the horse.',
      },
      {
        id: `${SPUR}.roof`, title: 'Under roofs, sundry', land: L, when: { done: [`${SPUR}.fifth`] },
        asks: ['It rains into three of the five houses. It rains onto the beds. There is nobody who has to mind that. You have walked past it four times now, and you mind it.'],
        parts: [
          { is: 'give', says: 'Tiles for the holes, or reed, if it is to be quick, and pitch for the seams.', gives: [[{ itemId: 'roof_tile', qty: 12 }, { itemId: 'pine_resin', qty: 4 }], [{ itemId: 'lake_reed', qty: 20 }, { itemId: 'pine_resin', qty: 4 }]] },
          { is: 'marks', holding: 'hammer', says: 'Mend the roofs before the evening.', marks: [
            at('bedsRoof', 'Over the beds. You lay the last one, and look down through the hole beforehand. Thirty-one places on the floor are a little paler than the rest.'),
            at('schoolRoof', 'Over the school. A bird has nested in the word on the wall, just above the cow.'),
            at('kitchenRoof', 'Over the kitchen. When it is shut you smell it again at once: porridge. After thirty years.'),
          ] },
          { is: 'choose', nextDay: true, says: 'In the morning it rains, and you go and stand under it. It is dry. You have one thing over: the small buckets. What do you do with them?', options: [
            { id: 'plant', label: 'Fill them with earth', says: 'You stand them round the well in a circle. In the evening Old Junior is there. He has brought an onion. He does not say why. It was a day in the autumn, one gathers, and somebody had promised him that it would come up.' },
            { id: 'stack', label: 'Plant in all but the smallest', says: 'You put the smallest back where it was, for whoever meant to come back for it. The next time there is an onion in it.' },
          ] },
        ],
      },
    ],
  },

  // ==== The Seclusion Terrace: a shut door of one's own, and what to do when there is somebody behind it.
  {
    id: SHUT,
    people: {
      zhi: {
        offers: [`${SHUT}.mine`], works: [{ is: 'rooms', inn: `${SHUT}.houses`, label: 'Ask which houses are free' }],
        lines: [{ says: 'You knock back quite differently from the others. Twice, and then a small one. I have told the second house about it. She laughed. I have never heard her laugh, it sounded like a drawer.', when: [{ depth: `${SHUT}.shutIn`, of: 2 }] }],
        asks: [{ id: 'cross', ask: 'Ask how one gets ready to break through', says: 'I only carry the rice. But I have seen eleven of them come out, and nine of them had tidied up first. They had written to somebody, and had given back whatever was borrowed. They ate for three days, properly, and slept for one. The other two came out as well, but they came out through the wall.' }],
      },
    },
    newThings: [
      { id: 'wayUp', by: 'bench', name: 'A rope with a basket at the end of it', use: 'Look over the edge', text: [
        { says: ['The path goes as far as the rock, and then it is no longer a path. There are holes in the stone where steps were once fastened. Everything that comes up here comes by the rope: rice, salt, and whoever wishes to be left alone.'] },
        { says: ['The new steps go down beside the rope, a hand’s breadth from the rock. Somebody has already worn the first one. It was you.'], when: [did(`${SHUT}.steps`)] },
      ], offers: [`${SHUT}.steps`] },
      { id: 'mat', by: 'fifth', name: 'A mat behind a shut door', use: 'Sit down', hidden: { until: [did(`${SHUT}.mine`)] }, works: [{ is: 'dwell', ground: `${SHUT}.shutIn`, label: 'Shut the door, and sit' }], text: [
        { says: ['A mat, a shelf, a cup, a window too high to look out of. It is the house next to the fifth one. When you have shut the door it is as if the day had been put down somewhere, carefully, outside.'] },
      ] },
    ],
    changed: [{ id: 'terraceSteps', when: [did(`${SHUT}.steps`)], model: 'placeStair_cliff_0', by: 'wayUp' }, { id: 'ownSlate', when: [did(`${SHUT}.mine`)], model: 'landStake', by: 'mat' }],
    tasks: [
      {
        id: `${SHUT}.mine`, title: 'There is somebody in it', land: L, when: { hours: [6, 19], done: [`${SHUT}.four`] },
        asks: ['“The sixth house has been free since the feast,” says Rong Zhi. “It is not grand, but whoever has carried the bowls may have it for a night, that is an old custom.” You open the door. A man is sitting in it, with a beard down to his belt. He has his eyes shut. “Ah,” says Rong Zhi, very quietly. She looks at her list.'],
        parts: [
          { is: 'marks', says: 'Look round, without waking him, for what might tell you how long he has been here.', marks: [
            at('dust', 'There is dust on his knees, but none on his shoulders. So something moves, now and then. It breathes.'),
            at('tally', 'He has scratched a line into the wall for every day. There are eighty. Then come lines that are only half as long. Then dots.'),
            at('ricebowl', 'A bowl, under the mat. It is the fourth house’s. So that is where it went.'),
          ] },
          { is: 'choose', says: '“One must not wake them,” whispers Rong Zhi. “It is dangerous. For them. And also for whoever does it.” He is on the eleventh month of a stay of three. What do you do?', options: [
            { id: 'soup', label: 'Put a bowl of soup by the door', says: 'It steams. It steams in his direction. After a quarter of an hour the beard says, in a voice like a rusty hinge, “Is there ginger in that?” He had only been waiting for somebody to say that it was enough.' },
            { id: 'sit', label: 'Sit down beside him, and wait', says: 'You sit until it gets dark. You breathe as he breathes. Then a little slower, and he goes with it, and then a little quicker. “Who are you?” he asks at last. “I am next,” you say. He laughs until he has to hold on to the wall.' },
            { id: 'leave', label: 'Shut the door again', says: 'You take the house beside it, which leaks. In the morning there is a slip under your door, in very shaky writing. “I heard you shut it. Thank you. I came out for the first time in a year, because somebody had let me be.”' },
          ] },
        ],
        end: 'Rong Zhi hangs a slate on every door. “In since”, it says, and “out by”, and “knock if late”. “Why did we never have that?” she asks. Behind the second door somebody coughs, meaningfully.',
      },
      {
        id: `${SHUT}.steps`, title: 'A way that does not hang on a rope', land: L, when: { done: [`${SHUT}.mine`] },
        asks: ['The holes for the steps are still there, a pair for every tread. Rong Zhi has looked at them every morning for six years out of the basket. “If one had planks,” she says. “And somebody who does not look down. I look down.”'],
        parts: [
          { is: 'give', says: 'Planks for the treads, and rope to hold on to.', gives: [[{ itemId: 'boat_plank', qty: 6 }, { itemId: 'twisted_rope', qty: 3 }], [{ itemId: 'ironwood', qty: 4 }, { itemId: 'twisted_rope', qty: 3 }]] },
          { is: 'marks', inOrder: true, holding: 'planks', says: 'Go down along the rock, and set them.', marks: [
            at('tread1', 'The first one goes in as if it had only been out to lunch.'), at('tread2', 'In this pair of holes there is a coin. Somebody laid it there for luck, when they were new. You leave it in, under the wood.'), { id: 'tread3', after: 6, says: 'You have looked down. It is quite beautiful. You hold on to the rock for a while with your face against it.' }, at('tread4', 'The last one. Below it is the path, and on the path a goat, who has been waiting.'),
          ] },
        ],
        end: 'Rong Zhi comes down on foot, with the empty tray on her head. At the bottom she turns round and goes up again, only because she can. “Now they will get visitors,” she says. She sounds not at all sure whether that is what they wanted.',
      },
    ],
    grounds: [{
      id: `${SHUT}.shutIn`, place: SHUT, name: 'Behind a shut door', dao: 'time', kind: 'pressure',
      says: 'You shut the door. There is a small square of light on the wall. That is the clock, and it is the only thing that is going to happen today.',
      depths: [
        { name: 'The first hour', hint: 'Shut the door, and sit down.', minutes: 5, says: 'You think of everything that you have not done. It takes its place along the wall. After a while you have thought of it all, and it stands there, and has nothing more to say either.' },
        { name: 'The square of light', when: [{ realm: 1 }], hint: 'It goes across the wall. You cannot keep your eyes on it yet. Come back when your breath is longer.', minutes: 12, says: 'You see it move. It does not take a jerk, as you had thought. It is always moving, and so evenly that one only sees it when one does so as well. Next door somebody knocks. You knock back.' },
        { name: 'What wants to get out', when: [{ realm: 3 }], hint: 'There is a wall inside as well, a good way in. You feel only that there is one.', minutes: 20, says: 'You come up against it. You do not hit it. You sit down in front of it, as Rong Zhi sits down, and set out a bowl. After a good while something on the other side comes and sits down too. It will not be today. But now each of you knows that the other is there.' },
        { name: 'Out by', when: [{ realm: 6 }, did(`${SHUT}.steps`)], hint: 'The last thing that one learns in here is how to come out. For that there would first have to be steps.', minutes: 30, says: 'You could stay. That is what frightens you: how easily. You look at the slate, on which you had written a day yourself. You get up, wash the bowl, and open the door. It has snowed, or it has blossomed. You had not been listening. It is astonishingly loud, and it smells of goat.' },
      ],
    }],
    inns: [{
      id: `${SHUT}.houses`, place: SHUT, name: 'The houses of the terrace',
      rooms: [
        { id: 'sixth', name: 'The sixth house, for a night', price: 3, when: [did(`${SHUT}.mine`)], quiet: true, says: 'It is for whoever has carried the bowls. The man with the beard has left his ginger in it, and a note: “The third board is warmer.”' },
        { id: 'core', name: 'A house of the Core', price: 8, when: [OURS, { sectRank: 3 }], quiet: true, says: 'The walls are two bricks thicker, and the shelf has a second shelf. On the inside of the door hangs a list of what one ought to have done before one shuts it. The last line says: “Have you told anybody where you are?”' },
        { id: 'visitor', name: 'The visitors’ loft over the rice store', price: 1, says: 'It is for those who have come to sit on the bench. One lies on sacks. In the night one hears five people being quiet, each in their own way.' },
      ],
      book: ['“Visited my master. He coughed twice. I was very moved.”', '“Day forty. I have thought of a joke. I shall have to wait sixty days to tell it.” And lower down: “It was not a good joke.”', '“Please, less salt.” “Please, more salt.” “Please, who is taking the salt?”', '“I came to break through, and slept for nine days. I am not in the next realm. I am, however, awake.”', '“To the first house: you hum. To the first house: do not stop.”'],
    }],
  },

  // ==== Cloudrest City. Its nine ordinary houses are rooms/; what is here is what only Cloudrest has.
  {
    id: CITY,
    people: {
      qin: {
        works: [{ is: 'supply', house: `${CITY}.pharmacy`, label: 'Ask what the pharmacy is short of' }],
        lines: [{ says: 'Go through to the back. The drawers are by smell, from left to right. If you find one that smells of nothing, that is the money.', when: [{ supplied: `${CITY}.pharmacy`, of: 2 }] }],
      },
      bian: { works: [{ is: 'order', maker: `${CITY}.smithy`, label: 'Shout what you need' }] },
      mu: { works: [{ is: 'order', maker: `${CITY}.joinery`, label: 'Ask whether he would make something' }, { is: 'bench', craft: 'woodcutting', label: 'Cut up the elm for him' }] },
      fu: { offers: [`${CITY}.stall`] },
      hu: { works: [{ is: 'gift', likes: ['furn_clayCups', 'honeyed_rice', 'lotus_seed_cake', 'pale_honey'], says: 'He puts it on a saucer, and looks at it, and turns the saucer by a finger’s breadth. “Now it is a present,” says Tea Master Hu. “Before that it was only yours.”' }] },
      elder: { asks: [{ id: 'forms', ask: 'Ask how one gets anything done here', says: 'With the slip. First you get the slip from the watch, and then somebody signs it who can write, and that is me. Then it goes to the wall. Most things in this city are allowed as soon as somebody has written down that they are. I have been waiting for forty years for anybody to notice.' }] },
    },
    newPeople: [
      { id: 'crowd', by: 'arch', name: 'People with their heads back', who: 'All of them have nearly got it.', look: 'townswoman', hours: [17, 23], seen: [riddles], lines: [
        { says: '“Do not tell me,” says a woman. “Do not tell me. Is it soup?” Her husband says that it has not been soup for eight years. “One day it will be,” she says.' },
        { says: 'They make room for you under the lantern. “You had the difficult one,” says somebody with a child on his shoulders. “The one about the tenth. We have lived here all our lives, and had to go and look.”', when: [did(`${CITY}.riddleHard`)] },
      ] },
      { id: 'kites', by: 'notices', name: 'A family of seven with one lantern', who: 'They take turns at holding it. There is a list.', look: 'childBoy', hours: [17, 22], seen: [riddles], lines: [
        { says: '“You can have a go,” says the smallest, and holds it up to you with both arms. “Until I have counted to ten. I can only count to six.”' },
        { says: '“Seven!” says the smallest, as soon as she sees you. She has been practising. The whole family looks away, to give you a little longer with the lantern.', when: [did(`${CITY}.riddleEasy`)] },
      ] },
    ],
    newThings: [
      { id: 'lowLantern', by: 'arch', name: 'A row of low lanterns', use: 'Read one of them', hidden: { until: [riddles] }, offers: [`${CITY}.riddleEasy`], text: [{ says: ['They hang so low that one has to stoop. They are for the children. Most of those who are standing here are not children, and are looking about them as if they were waiting for one.', 'On a post beside it hangs a slate, with everything that is on the lanterns written out large, for whoever cannot read by red light.'] }] },
      { id: 'midLantern', by: 'notices', name: 'The lanterns at the height of your eyes', use: 'Read one of them', hidden: { until: [riddles] }, offers: [`${CITY}.riddleMid`], text: [{ says: ['Here people stand still, with their lips moving. The slips are pinned under the lantern, one for every guess. The wrong ones are not thrown away. The best of them are read out at midnight.', 'The slate on the post says the same as the lanterns do, in letters as long as a finger.'] }] },
      { id: 'highLantern', by: 'yourTable', name: 'One lantern, very high up', use: 'Lean back and read', hidden: { until: [riddles] }, offers: [`${CITY}.riddleHard`], text: [{ says: ['This one is only about Cloudrest. One can know everything under heaven and stand beneath it until morning. The baker’s boy, who has never been farther than the gate, got it last year while he was carrying bread.', 'For those with stiff necks it is written out on the slate below, and it is not any easier there.'] }] },
      { id: 'yourStall', by: 'notices', name: 'A stall with your slip on it', use: 'See what there is', hidden: { until: [did(`${CITY}.stall`)] }, works: [{ is: 'bench', craft: 'talismans', label: 'Write something for people' }], text: [{ says: ['Two trestles, a plank and an awning. The slip is nailed to the post: “Allowed.” People have formed the habit of putting down what they do not need any more, and taking away what they do. You have no idea how it works. It works.'] }] },
    ],
    changed: [{ id: 'allowedStall', when: [did(`${CITY}.stall`)], model: 'stallC', by: 'yourStall' }],
    tasks: [
      {
        id: `${CITY}.stall`, title: 'Allowed', land: L, when: { hours: [8, 18] },
        asks: ['There is a gap in the row of stalls by the notices, two paces wide. Nobody has it. “Nobody may have it,” says Captain Fu. “There is no slip for it. If there were a slip, anybody could have it.” He thinks about that. He has a pad of slips in his drawer. “It would have to be signed,” he says.'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'slip', says: 'Take the slip round the city.', marks: [
            at('unionDesk', 'Elder Fang signs it without reading it. “I have read it,” he says. “I wrote it. In the year of the flood.”'),
            at('neighbourL', 'The dyer on the left has no objection, as long as it does not smell. She smells of nine colours.'),
            at('neighbourR', 'The dumpling woman on the right has no objection, as long as it is not dumplings. You promise. She wants it in writing. You write it on the slip: “No dumplings.”'),
            at('taxHouse', 'In the tax house they look for the rule. There is none. So they stamp it. The stamp says “NOT KNOWN HERE”, but it is a very good stamp.'),
          ] },
          { is: 'choose', says: '“And what is it for?” asks Captain Fu, with the nail between his teeth. “I have to write something.”', options: [
            { id: 'mend', label: '“For things that still work.”', says: 'By evening there is a kettle on it, and by morning the kettle has gone, and there is a pair of boots.' },
            { id: 'write', label: '“For people who cannot write.”', says: 'The first is an old man. He wants a letter to his daughter. You write down what he says. It is two lines long, and it takes the whole afternoon.' },
            { id: 'sit', label: '“For sitting down.”', says: 'He writes it. The man from the north steps comes past, reads the slip, and sits down on the plank. “At last,” he says. “Something from the authorities.”' },
          ] },
        ],
      },
      {
        id: `${CITY}.riddleEasy`, title: 'The low lanterns', land: L, again: true, when: { hours: [17, 23] }, pay: { itemId: 'honey_cake' },
        asks: ['It hangs at the height of your belt, and swings a little. A girl is standing in front of it with her hands over her mouth, because she knows.'],
        parts: [{ is: 'guess', says: 'What is it?', tries: 3, wrong: '“No-o-o,” says the girl through her fingers.', among: [
          { id: 'shoe', label: 'A pair of shoes', tell: '“Two brothers. They go everywhere together, and one is always in front. At night they lie under the bed with their mouths open.”' },
          { id: 'candle', label: 'A candle', tell: '“She stands there and cries, and gets smaller, and nobody comforts her. They only sit down nearer, so as to see better.”' },
          { id: 'umbrella', label: 'An umbrella', tell: '“When the sun shines he is a thin man in the corner. When it rains he takes a deep breath, and everybody wants to stand beside him.”' },
          { id: 'snow', label: 'Snow', tell: '“It has fallen from very high up and has not hurt itself. If you pick it up to comfort it, it is gone.”' },
          { id: 'needle', label: 'A needle', tell: '“She has one eye, and does not see with it. She has never owned a coat, and has made one for everybody.”' },
        ] }],
        end: '“YES,” says the girl. She has been holding it in for so long that she has to sit down.',
        later: { asks: ['There is another slip in the low lantern. The girl has her hands over her mouth again. She has brought her brother, and has put a hand over his as well.'], ends: ['“YES,” they say, both at once.', 'She is a little disappointed. She had hoped that you would need all three.', 'Somebody behind you, a grown man with a beard, says, “Ah. I had soup.”'] },
      },
      {
        id: `${CITY}.riddleMid`, title: 'At the height of the eyes', land: L, again: true, when: { hours: [17, 23] }, pay: { itemId: 'lotus_seed_cake' },
        asks: ['Eleven people are standing in front of this one, in silence. Somebody lifts a finger, thinks again, and lowers it.'],
        parts: [{ is: 'guess', says: 'What is meant?', tries: 2, wrong: 'The slip goes up beside the others. It is in good company there.', among: [
          { id: 'echo', label: 'An echo', tell: '“He has never yet begun a conversation, and never let anybody else have the last word. He has no house, but he lives best where there is nobody.”' },
          { id: 'debt', label: 'A debt', tell: '“It weighs nothing, and one stoops under it. If you give it to the one it belongs to, he is glad, and so are you. Everybody carries it past his door first, though.”' },
          { id: 'shadow', label: 'A shadow', tell: '“In the morning he is taller than I am, at noon he is under my feet, and in the evening he goes home before me. I have fallen on him, and he did not complain.”' },
          { id: 'name', label: 'Your own name', tell: '“It is mine, and yet the others use it more than I do. I have had it for longer than my teeth. When I hear it at night in the street, I turn round, and it was meant for somebody else.”' },
          { id: 'yesterday', label: 'Yesterday', tell: '“This morning it was not there yet. Tomorrow it will be older by one. Everybody knows what one ought to have done in it.”' },
        ] }],
        end: 'Somebody sighs. It goes through the whole crowd: “Of COURSE.” They look at you a little reproachfully. They had been enjoying it.',
        later: { asks: ['It is another one tonight. The eleven are the same.'], ends: ['“Of course,” they say, and stay where they are, to be cross about it together.', 'Two of them had it already, and had not wanted to spoil it for the others.', 'A man takes down his own slip, reads it, and puts it into his pocket to laugh at later.'] },
      },
      {
        id: `${CITY}.riddleHard`, title: 'The one about Cloudrest', land: L, again: true, when: { hours: [17, 23] }, pay: { itemId: 'lotus_root_congee' },
        asks: ['The high one. You lean your head back. All that it asks is what everybody here goes past every day.'],
        parts: [{ is: 'guess', says: 'Where in the city is it?', tries: 1, wrong: 'The baker’s boy comes past with his basket. He looks up, looks at you, and has the kindness to say nothing.', among: [
          { id: 'arch', label: 'The old arch, the tenth', tell: '“Nine have a father. Of the tenth two families say that it is theirs, and neither of them likes to walk underneath.”' },
          { id: 'cupboard', label: 'The cupboard at the auction', tell: '“It is sold every month and has never been bought. It has been in half the houses of the city, and has not got through the door of any of them the first time.”' },
          { id: 'glove', label: 'Captain Fu’s glove', tell: '“He looks for one who is missing, and has written it up himself. The other one is lying in his drawer, and is lonely.”' },
          { id: 'ladder', label: 'The long ladder', tell: '“How is one question. He who has it could tell us all from where he is sitting, if he could get down.”' },
          { id: 'fish', label: 'The sixth chalk fish', tell: '“Six swim through a city without a river. Five of them stand still. The sixth keeps order.”' },
        ] }],
        end: 'A lantern goes up beside the high one, a very small one. That is what they do when somebody has it. One sees it from the wall. In the kitchens they say, “There is one who has been paying attention.”',
        later: { asks: ['It is as high up as ever. Somebody has put a chair under it, for the neck.'], ends: ['The small lantern goes up. On the wall Captain Fu lifts his hand, the one with the glove.', 'The small lantern goes up. “That is somebody from here,” you hear them say behind you.', 'The small lantern goes up. The baker’s boy has brought you a bun, from one who knows to another.'] },
      },
    ],
    makers: [
      { id: `${CITY}.smithy`, place: CITY, who: 'bian', name: 'Smith Bian’s fire', says: '“IRON?” shouts Smith Bian. You nod. “GOOD,” he shouts. “COPPER I CANNOT HEAR.”', makes: [
        { what: 'iron_parts', n: 4, uses: [['iron_ore', 3]], hours: 3 }, { what: 'iron_hoe', n: 1, uses: [['iron_ore', 7], ['spirit_wood', 2]], hours: 12 }, { what: 'iron_knife', n: 1, uses: [['iron_ore', 7], ['spirit_wood', 1]], hours: 12 }, { what: 'iron_ingot', n: 1, uses: [['iron_ore', 5]], hours: 6 },
      ], done: '“IT IS FINISHED,” shouts Smith Bian. They have heard it three streets away. Somebody there says that it is not theirs.' },
      { id: `${CITY}.joinery`, place: CITY, who: 'mu', name: 'Joiner Mu’s bench', says: '“It will not be finished,” says Joiner Mu. “I tell you that now. You will take it away, and I shall lie awake thinking of the one corner.”', makes: [
        { what: 'wooden_parts', n: 6, uses: [['spirit_wood', 2]], hours: 2 }, { what: 'furn_caneBasket', n: 1, uses: [['thin_cane', 4]], hours: 4 }, { what: 'furn_clayLamp', n: 1, uses: [['blue_clay', 2], ['spirit_wood', 1]], hours: 6 }, { what: 'furn_plant', n: 1, uses: [['spirit_wood', 3], ['dew_lotus', 2]], hours: 12, bond: 1 },
      ], done: '“There,” he says, and holds on to it. You both pull a little. “The left corner,” he says. “Do not look at the left corner.”' },
    ],
    supplies: [{
      id: `${CITY}.pharmacy`, place: CITY, name: 'Qin Ruomei’s pharmacy', says: 'One drawer in five is open, and she shuts it when she sees you looking. “People think that it is all in there,” says Qin Ruomei. “It is in there because somebody has bent down for it.”',
      wants: [
        { goods: [['spirit_grass', 25]], says: 'Spirit grass. Before noon, if you can. After noon it knows that it has been picked.' },
        { goods: [['dew_lotus', 8], ['medicine_jar', 3]], says: 'Three streets have the same cough. They got it from the same wedding.' },
        { goods: [['clear_honey', 5], ['beeswax', 5]], says: 'For the captain’s feet. He does not know that I know. He says that it is for the stool.' },
        { goods: [['jade_ginseng', 2]], says: 'One root for a grandmother who has decided to stay a little longer after all, and one for the daughter who had already got used to the idea.' },
        { goods: [['plain_antidote', 4], ['honey_salve', 3]], says: 'The hunters are coming tomorrow. They always say that nothing happened, and hold out the arm.' },
      ],
      ranks: ['Bends down for things', 'Goes through to the back', 'Is asked what it smells of'],
      thanks: ['She smells it, and nods, and it is in a drawer.', '“You washed it in a stream and not in a bucket,” she says. She had not even turned round.', 'She holds out two of them to you, one in each hand, with her eyes on yours. You say left. She pours out the right one. “I thought so too,” she says.'],
    }],
  },

  // ==== Riverside town: fish, and what one does with them before noon.
  {
    id: RIVER,
    people: {
      lian: {
        offers: [`${RIVER}.stool`], works: [{ is: 'bench', craft: 'cuisine', label: 'Clean and cook at the back' }, { is: 'gift', likes: ['honey_cake', 'hemp_robe', 'wine_plum_season', 'furn_clayBowlThumb'], says: 'She puts it on the scale. It is from habit. “Four fingers and a bit,” says Fishwife Lian. She does not say for how long she is going to keep it, but it is a long time, one sees that.' }],
        lines: [{ says: 'They ask for you. “Where is the one on the stool?” they say. I tell them that you are out being immortal, and they say, “On a market day?”', when: [did(`${RIVER}.stool`), { met: 'lian', days: 3 }] }],
      },
      xu: { asks: [{ id: 'loft', ask: 'Ask who lives along the river', says: 'Us, in front, with our feet in it. Behind are those who sell to us. When the water comes, we go to them, and when there is a fire they come to us. So nobody here has ever built a wall. There is a loft over the nets, if you want to try it.' }] },
    },
    things: {
      smokehouse: { works: [{ is: 'order', maker: `${RIVER}.rail`, label: 'Hang something on your rail', when: [did(`${RIVER}.smoke`)] }] },
    },
    newPeople: [{
      id: 'gao', by: 'boat', name: 'Ferrywoman Gao', who: 'Hers does go out. She does not rub it in.', look: 'washerwoman', hours: [5, 20], offers: [`${RIVER}.chicken`], works: [{ is: 'ride', line: `${RIVER}.punt`, label: 'Ask where she is going' }, { is: 'rooms', inn: `${RIVER}.loft`, label: 'Ask about the loft over the nets' }],
      lines: [
        { says: 'Get in, sit down, and hold the chicken. It is not my chicken. It goes across twice a day, and I have never found out whose it is.' },
        { says: 'She looks over to Old Xu’s boat, as she does every time. “He has had the oars out,” says Ferrywoman Gao. “I did not say anything. I only made a bit of room beside me on the slip.”', when: [did(`${RIVER}.boat`)] },
        { says: 'It got in this morning with a ribbon round its foot, and got out at the other side, and I said, good morning, both of you. I take half a fare from each of them now. They think that it is for the hen.', when: [{ chose: `${RIVER}.chicken`, as: 'tell' }] },
        { says: 'You know whose it is. I can see it. You have had it in the corner of your mouth all week. Do not tell me. I have half my life of wondering in that hen, and I should not know what to put in the place.', when: [{ chose: `${RIVER}.chicken`, as: 'keep' }] },
      ],
    }],
    tasks: [{
      id: `${RIVER}.chicken`, title: 'Twice a day, there and back', land: L, sub: 'Ferrywoman Gao', gives: { karma: 1 }, when: { realm: 2, hours: [6, 15], done: [`${RIVER}.stool`] },
      asks: ['“It gets in at seven, and gets out over there,” says Ferrywoman Gao. “At four it is standing on the other bank. I cannot leave the boat. You have good legs, and you are getting to the point where one can walk behind a hen without its noticing. That takes a certain realm. I should only like to know.”'],
      parts: [
        { is: 'marks', says: 'Go after it. It must not think that it is being followed.', inOrder: true, marks: [
          at('henBank', 'It steps out before the boat has touched. It does not look round. It walks up the bank as somebody walks who has an office.'),
          at('henBlind', 'There is a hut, and an old man on the step, who is blind. “Seven,” he says, “good girl,” and puts out his hand, and the hen gets into it. “My wife had her from a chick. She has not laid since. She only comes to sit.”', 5),
          at('henLoft', 'And at four, on this side, up the outside stair of the net house. An old woman has the door open already. “She was my sister’s,” she says. “She is out all day. I suppose that she has her own affairs.”', 5),
        ], spoilt: { noticed: 'It has stopped. It looks at you with one eye, and then with the other. It turns round, and goes back to the boat, and sits down there as if it had only wanted some air.' } },
        { is: 'choose', says: 'They live two hundred paces apart, and each believes that the hen goes for walks.', options: [
          { id: 'tell', label: 'Tell the two of them', says: 'It turns out that the wife and the sister were one person. There had been a quarrel about a table. The old woman does not say anything for a time. Then she asks whether he still takes too much salt. On the next day two get into the boat at seven.' },
          { id: 'keep', label: 'Say nothing to anybody', says: 'You go down to the slip. “Well?” says Ferrywoman Gao. “She has an office,” you say. She thinks about it all evening, and is very content with it.' },
        ] },
      ],
      end: 'The hen is sitting in the bow, with the wind in her feathers. She is the only one in Riverside who has never been asked about it.',
    }, {
      id: `${RIVER}.stool`, title: 'Which fish for whom', land: L, again: true, when: { hours: [4, 12] }, pay: { itemId: 'stream_minnow' },
      asks: ['“Sit there,” says Fishwife Lian, and has got you by the shoulders. It is the stool. “I have got to go and shout at the ice man. They all say ‘something nice’. You look at them, and give them the right one. If they come back I shall hear about it, and then you will.”'],
      parts: [{ is: 'guess', says: 'Which one do you wrap for this one?', tries: 2, wrong: 'They open the paper a little and look in. “Hm,” they say. It is a very polite “hm”. You take it back.', among: [
        { id: 'minnows', label: 'A bag of minnows', tell: 'He has a small coin, and has held it so tightly that it has left a round mark in his hand. There are four of them at home. He says it as if there might be more by the time he gets there.' },
        { id: 'big', label: 'The biggest perch on the slab', tell: 'She does not look at the fish. She looks at who else is in the queue, and whether the woman from the corner house is among them. “It is only for the family,” she says loudly.' },
        { id: 'smoked', label: 'One from the smoke house', tell: 'He has a bundle on a stick, and good boots. He asks how far it is to Merchant town, and then he asks it again of somebody else.' },
        { id: 'head', label: 'The heads, for soup', tell: '“Something nice,” she says. She has a very ill husband and a very large pot, and she pretends to be looking at the perch.' },
      ] }],
      end: 'Fishwife Lian is back. She has the ice, and is a little hoarse. She looks after them until they have gone round the corner. “Good,” she says. “I should have put in some parsley. But good.”',
      later: { asks: ['“Stool,” says Fishwife Lian, and has already gone. The next one is standing there and says, “Something nice, please.”'], ends: ['They sniff at the paper, and put it under their coat.', '“How did you know?” they ask. “You said so,” you say.', 'They pay, and go, and come back, and give you a plum.'] },
    }],
    makers: [{ id: `${RIVER}.rail`, place: RIVER, name: 'Your rail in the smoke house', says: 'It is the one with the rag. You hang up what you have brought, and the man at the door lays alder on. He would like it to be known that he is not doing it for you. He is doing it for the fish.', makes: [
      { what: 'smoked_perch', n: 2, uses: [['willow_perch', 2], ['spirit_wood', 1]], hours: 6 }, { what: 'roast_beast_meat', n: 1, uses: [['beast_meat', 2], ['spirit_wood', 1]], hours: 8 },
    ], done: 'They hang there, the colour of old tables, looking the same way as everybody else’s. You come out weeping. Nobody asks.' }],
    rides: [{
      id: `${RIVER}.punt`, place: RIVER, name: 'Ferrywoman Gao’s punt', by: 'ferry', fare: 1, hours: [5, 20], sky: ['clear', 'rain', 'mist', 'cloud'],
      says: 'It is flat, and broad, and dry inside, except for the place where one sits. “Down is quick, and up is conversation,” says Ferrywoman Gao.',
      stops: [{ place: CITY, name: 'Below the washing steps of Cloudrest' }, { place: FARM, name: 'The sluice of the farming village' }, { place: `${L}:blueBowlKiln`, name: 'The clay landing, under the kiln' }],
      talk: ['She does not steer with the pole but with her hips. The chicken does it too.', 'A heron stands in the shallows. “That is my uncle,” says Ferrywoman Gao. You wait for her to laugh. She greets him.', '“That is where the big one lives,” she says, and lifts the pole over a certain place. She does not say what kind of a big one.', 'Two boys are swimming beside the boat and want to know whether you are somebody. You say no. They swim on.', 'On the bank somebody is washing a carpet. She stands up in the boat and shakes her fist. “My whole market,” she says, and sits down. “It is a nice carpet, though.”'],
    }],
    inns: [{ id: `${RIVER}.loft`, place: RIVER, name: 'The loft over the nets', rooms: [
      { id: 'nets', name: 'A bed of nets', price: 1, says: 'It gives in every direction. It smells of the river and of tar, and whoever lies down in it is not going to turn over again. In the morning you have a pattern on your cheek, and everybody in the street knows where you have slept.' },
      { id: 'window', name: 'The room with the river in the ceiling', price: 3, says: 'In the morning the light comes off the water and walks about over the bed. They pay for it by getting the flood first. They think that it is a fair price.' },
    ], book: ['“Slept like a fish.” “How do fish sleep?” “With their eyes open, and worried about the price of perch.”', '“The river came in at four, looked about, and went away again. They gave me breakfast for it.”', '“I have been here for three weeks because of the ceiling.”'] }],
  },

  // ==== Merchant town: who one is, what a thing is worth, and one day in six on which all of that is checked.
  {
    id: TRADE,
    people: {
      qiao: {
        offers: [`${TRADE}.register`, `${TRADE}.attic`, `${TRADE}.heft`], works: [{ is: 'records', courses: [`${TRADE}.heft`], label: 'Ask how good your arm is' }, { is: 'supply', house: `${TRADE}.loads`, label: 'Ask what loads are still short' }],
        lines: [{ says: 'He has been back. He had asked his grandmother. There never was a war. There was a play about one, and the old man was the third soldier, and got a clap. The boy has sold the sword to nobody. He wants to be in a play.', when: [{ chose: `${TRADE}.attic`, as: 'plain' }] }, { says: 'He came by on a mule, with that sword on his back, and saluted. I ask myself every day whether it was right. And then I think: it weighs two pounds and a half, whatever he believes. I am only responsible for the two pounds and a half.', when: [{ chose: `${TRADE}.attic`, as: 'kind' }] }, { says: 'They have asked me who you are. The salt people, and the paper people. I said that you were four sacks of rice on the ninth, when you had said the ninth. They nodded. There is nothing better that one can be.', when: [{ supplied: `${TRADE}.loads`, of: 2 }] }],
        asks: [{ id: 'agree', ask: 'Ask how one makes a bargain here', says: 'You say what you have, and I say what it weighs. Then you both look at the scale, and not at each other. Then you say a day. The day is the bargain. The rest is only goods.' }],
      },
    },
    things: { yard: { text: [{ says: ['Nine rings in the wall, and beside the ninth hangs your tag. It moves in the wind and taps on the stone. Whoever comes in now has a look to see who is in, and you are.'], when: [{ used: `${TRADE}.register` }] }] } },
    newPeople: [
      { id: 'salt', by: 'yard', name: 'A salt trader', who: 'He licks his finger, holds it up, and tells you the price of rain.', look: 'merchant', hours: [7, 19], comes: { oneIn: 4 }, serves: ['trade'], goods: ['refining_stone', 'pressed_paper', 'calm_qi_pill'], lines: [
        { says: 'I have salt. You do not need salt. Nobody has ever needed salt until the moment at which he does. So I carry a few other things, in order that you may stop.' },
        { says: 'You are the one with the tag on the ninth ring. Then I shall not tell you what I tell everybody. It is a good story, though. It is a pity.', when: [{ used: `${TRADE}.register` }] },
      ] },
      { id: 'wool', by: 'yard', name: 'The hide sisters', who: 'The one buys, the other sells, and they have not agreed on a price since they were girls.', look: 'townswoman', hours: [8, 18], comes: { oneIn: 3 }, seen: [{ supplied: `${TRADE}.loads`, of: 1 }], serves: ['trade'], goods: ['wolf_pelt', 'rabbit_fur', 'boar_tusk'], lines: [
        { says: '“She would let you have it for four,” says the one. “I would NOT,” says the other. “You see,” says the one, “now it is five, and you have had a warning.”' },
        { says: '“We only stop where somebody brings what they have promised,” says the one. “She wrote you down,” says the other. “I did NOT,” says the one. She did.', when: [{ supplied: `${TRADE}.loads`, of: 2 }] },
      ] },
      { id: 'inspector', by: 'scales', name: 'Inspector Tong', who: 'She has her own weights with her, in a case with velvet, and carries it as one carries a baby.', look: 'swordFemale', hours: [8, 17], seen: [weighDay], offers: [`${TRADE}.dispute`], works: [{ is: 'contest', contest: `${TRADE}.guessing`, label: 'Guess weights against the others' }], lines: [
        { says: 'Everybody is very friendly to me today. I have been given fourteen cups of tea. I have weighed them.' },
        { says: 'You were right about the sack. I have put it in my report, under “remarks”. It is the first time that there has been a remark.', when: [did(`${TRADE}.dispute`)] },
      ] },
    ],
    newThings: [{ id: 'thirdSoldier', by: 'yard', name: 'A sword on two nails', use: 'Read the slip', hidden: { until: [{ chose: `${TRADE}.attic`, as: 'hang' }] }, text: [
      { says: ['It is all over rust, as evenly as flour on a cake, and in the grooves of the grip there is none. The slip says, in Weigher Qiao’s hand: “Painted. Two and a half pounds. Left by a boy until he has asked his grandmother.”'] },
      { says: ['Under the slip there is a second one, in a child’s writing. “I have asked. He was in a play. He was the third soldier. You can keep it up, but write that he was good.” Below that, in ink, it says that he was good.'], when: [{ chose: `${TRADE}.attic`, as: 'hang' }, { did: `${TRADE}.heft` }] },
    ] }, { id: 'dayTable', by: 'scales', name: 'The table of short weights', use: 'See what is on it', hidden: { until: [weighDay] }, works: [{ is: 'order', maker: `${TRADE}.short`, label: 'Swap for something from the table' }], text: [
      { says: ['Whatever has been found too light today lies here, with a slip that says by how much. It may not be sold. It may only be swapped, for something that weighs what it says. By evening the table is always empty, and nobody can say why it is so popular.'] },
    ] }],
    tasks: [
      {
        id: `${TRADE}.heft`, title: 'What the arm knows', land: L, sub: 'Weigher Qiao', again: true, when: { hours: [6, 19], done: [`${TRADE}.weights`] },
        asks: ['“On the great day nobody may touch it,” says Weigher Qiao. “So one ought to have touched everything beforehand.” Seven things stand along the wall of the yard. You are to lift each of them to the height of the belt, hold it there quite still until the arm has spoken, and only then go on to the next.'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          at('heftSalt', 'Salt. It is exactly as heavy as it looks. That is what it is there for.'), at('heftTea', 'Tea. You nearly throw it over your shoulder.'), at('heftNails', 'A box of nails, as large as a loaf. Your arm says one thing, and your eye goes on saying the other.'), at('heftWater', 'A bucket. It wants to go on when you have stopped.'),
          at('heftGoose', 'A goose, alive. She is four pounds, and an opinion.'), at('heftLead', 'A small grey lump. Everybody bends down to it with one hand, says Qiao, and then fetches the other.'), at('heftBrass', 'The brass five, from the top of the set. You hold it out, and it lies there as if it had been on a table. “Put it down,” says Qiao softly. “It is five. So are you.”'),
        ], spoilt: { shook: 'It wobbled. “Now you are weighing yourself,” says Weigher Qiao. “Put it down, shake it out, and begin with the salt.”' } }],
        end: 'You carry it all back to where it belongs. Now every door handle weighs something, and every cup. It wears off by evening.',
        later: { asks: ['The seven stand along the wall again. The goose is another one. The last has been sold, by weight.'], ends: ['“Good,” says Qiao. “Now forget it, until you need it.”', 'The stable girl has been doing it after you, with a bale in each hand. She was better at the goose.'] },
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'Knows salt from tea', marks: 2 }, { name: 'Is not taken in by nails', marks: 4 }, { name: 'A straight arm', marks: 6, gives: { skill: 'mining' } }, { name: 'A set of weights', marks: 7 }] },
      },
      {
        id: `${TRADE}.attic`, title: 'What was in the attic', land: L, sub: 'Weigher Qiao', when: { hours: [6, 19], done: [`${TRADE}.weights`] },
        asks: ['One day in the week people come with what was in the attic. They would like to know what it is worth, and they would like it to be a great deal. “I say what it weighs,” says Weigher Qiao. “Today there are four, and my throat is bad. Look at what they have. Then somebody has got to tell the last one something, and I should prefer it to be somebody who is going to leave town.”'],
        parts: [
          { is: 'marks', says: 'Take them as they stand in line.', inOrder: true, marks: [
            at('atticBowl', 'A plain bowl, worn in a ring by a spoon, on one side only. Forty years of soup, by somebody left-handed. “That was she,” says the man. He had wanted to know only whether one could see it.'),
            at('atticHorse', 'A wooden horse without a tail. He puts it down, and does not take his hand off it. “Worth nothing,” you say, “and not to be sold.” He breathes out, and runs off with it.'),
            at('atticLetter', 'A letter in a frame, from a general. It asks whether the hens are laying, and is signed “Papa”. She turns it to the wall. She will hang it up at home, she says, the other way about.'),
            at('atticSword', 'A boy of twelve, with his grandfather’s sword from the war. There is rust all over it, evenly, and none at all in the grooves. Rust begins in the grooves. Somebody painted that on, and was in a hurry.'),
          ] },
          { is: 'choose', says: '“He was at the front,” says the boy. “Is it a good one?” Weigher Qiao has found something to do at the scales.', options: [
            { id: 'plain', label: '“It is painted. Ask your grandmother.”', says: 'He looks at the grip for a long time. “He had very clean hands,” he says at last, “for somebody at the front.” He is not crying. He is thinking, which is worse to watch.' },
            { id: 'kind', label: '“It is your grandfather’s.”', says: '“I know that,” says the boy, and beams, and has heard something else. Weigher Qiao drops a weight. He never drops weights.' },
            { id: 'hang', label: '“Leave it here until you have asked.”', says: '“Asked whom?” “Whoever knew him.” The boy thinks it over. He bargains for a receipt, and gets it. Weigher Qiao knocks two nails into the wall of the yard himself.' },
          ] },
        ],
        end: '“They always ask what it is worth,” says Weigher Qiao, “and never what it is.” He has quite got his voice back.',
      },
      {
        id: `${TRADE}.register`, title: 'A ring in the wall', land: L, when: { hours: [6, 19], done: [`${TRADE}.weights`] },
        keep: 'a brass tag with a nine on it', use: { is: 'opens', at: `${TRADE}.yard`, says: 'You hang it beside the ninth ring. It turns round once, and lies flat. A mule that is standing at the eighth looks at it, and then at you, and moves over by half a step.' },
        asks: ['“Anybody can come here with goods,” says Weigher Qiao. “If you want to be somebody whom they wait for, you must be in the book. It costs nothing. It only takes three people who say that they know you, and it has to be true.”'],
        parts: [
          { is: 'marks', says: 'Find three who will say so.', marks: [
            at('cookfire', 'The man at the cook fire looks at you. “They put a log on,” he says. “I have seen it.” That is one.'),
            at('stable', '“I do not know them,” says the stable girl, “but the grey one does, and she bites.” The grey one has laid her head on your shoulder. That is two.'),
            at('stairs', 'Below the stairs there is a gap in the dust, where a crate stood for thirty years. The book-keeper sits next to it. “I look at that every day,” she says, “and I am glad every day.” That is three.'),
          ] },
          { is: 'choose', says: '“And what do I write?” asks Weigher Qiao. “Under ‘deals in’.”', options: [
            { id: 'everything', label: '“This and that.”', says: '“That is what the honest ones say,” he says, “and the others.” He writes it down, and beside it something small, in pencil.' },
            { id: 'days', label: '“In days.”', says: 'He puts down the brush. “In my father’s time there was one who had that,” he says. “Whoever had something to be brought by a certain day went to him.” He writes it in ink.' },
          ] },
        ],
      },
      {
        id: `${TRADE}.dispute`, title: 'A sack that was full this morning', land: L, again: true, pay: { stones: 9 }, when: { hours: [8, 17] },
        asks: ['Two people are standing at the scale with a sack between them. “It was full,” says the one. “It is not full,” says the other. Both of them are right, and that is why they are shouting. “I may only weigh,” says Inspector Tong. “I may not think. You may think.”'],
        parts: [{ is: 'guess', says: 'Where did the rest go?', tries: 2, wrong: '“I have never been so insulted,” says the one, and the other says that he agrees with him. It is at least a beginning.', among: [
          { id: 'mouse', label: 'Something has eaten it', tell: 'The sack is tied, and the seal is whole. Down in the corner there is a hole that you could put a thumb through. The edge of it is quite neat, and a little damp.' },
          { id: 'dry', label: 'It has dried out', tell: 'No hole, no spill, not a grain on the cart. It is beans. When it was weighed it was raining, they both say. It has not rained since. They rattle.' },
          { id: 'pound', label: 'It was weighed by the other pound', tell: 'It is short by just a finger in every pound, and evenly, in all six sacks. The slip is from Red Dust, and very neatly written.' },
          { id: 'scoop', label: 'Somebody had a bowl of it on the way', tell: 'The knot is another one from that on the other five. It is a very good knot. The driver is looking at the sky. He has a pot with him, and it has been washed.' },
        ] }],
        end: '“Oh,” says the one. “Ah,” says the other. They look at the sack, which has made fools of them both, and it does them good to have somebody to be angry with together. Inspector Tong shuts her case.',
        later: { asks: ['There are two more at the scale, with another sack. “It was full,” says the one. Inspector Tong looks at you over their heads.'], ends: ['They shake hands. It takes a while before they let go.', '“Next time I shall look underneath,” says the one. “Next time I shall,” says the other.', '“I had thought so,” says Inspector Tong, “but I am not allowed to.”'] },
      },
    ],
    supplies: [{
      id: `${TRADE}.loads`, place: TRADE, name: 'The loads of the caravan yard',
      says: 'A board hangs in the yard, with a cart drawn on it for every one that leaves this week. Where something is missing there is a white patch. “They pay with thanks,” says Weigher Qiao, “and with the next question. After a year you will find that you live on the next question.”',
      wants: [
        { goods: [['iron_ore', 8]], says: 'For Red Dust. They have copper and no iron, and somewhere there is a man with iron and no copper. I spend my life introducing people.' },
        { goods: [['spirit_thread', 4], ['rabbit_fur', 6]], says: 'Frostpeak, before the pass shuts. They have asked for something warm, and for something to sew it with.' },
        { goods: [['wine_jar', 3], ['jar_seal', 3]], says: 'The vineyard’s jars have arrived in one piece. In one piece each, I mean, but there ought to have been six.' },
        { goods: [['spirit_rice', 15]], says: 'The outer villages. It is not worth it for anybody. That is why there is a patch.' },
        { goods: [['talisman_paper', 10], ['pine_soot_inkstick', 5]], says: 'A school in the Marsh. The last lot got damp, and has been used all the same. I have seen the letters. They run.' },
        { goods: [['willow_perch', 6]], says: 'Smoked or fresh, it is not on the slip. It is for the caravan master’s own supper. She would never ask.' },
      ],
      ranks: ['Known at the ninth ring', 'Their day is a day', 'They say: ask them'],
      thanks: ['He wipes the white patch off the board with his thumb. It leaves a clean place.', '“On the day,” says Weigher Qiao. He says it to himself. He has said it so that the whole yard could hear.', 'Nobody has weighed it. You wait. “What are you waiting for?” asks Weigher Qiao. “It is from you.”'],
    }],
    makers: [{ id: `${TRADE}.short`, place: TRADE, name: 'The table of short weights', says: '“One for one,” says the slip, “and a little for the brass.” It is only today. It is all things that one can use perfectly well, and that have only claimed to be a bit more.', makes: [
      { what: 'spirit_ink', n: 2, uses: [['spirit_inkstick', 1], ['talisman_paper', 1]], hours: 1 }, { what: 'twisted_rope', n: 2, uses: [['lake_reed', 3]], hours: 1 }, { what: 'array_flag', n: 1, uses: [['iron_parts', 1]], hours: 1 },
    ], done: 'It is wrapped, and on the slip there is what it really weighs. Somebody has drawn a face beside it. It looks relieved.' }],
    contests: [{
      id: `${TRADE}.guessing`, place: TRADE, name: 'Guessing against the great scales', on: { event: 'weighDay' }, by: { course: `${TRADE}.heft` },
      says: 'Something is brought in, and nobody may touch it. Everybody writes a weight on a slip. Then it goes on the scales, and it gets so quiet in the yard that one can hear the beam. It is not for money. There was money in it once, and then somebody fed his ox stones.',
      turns: [
        { says: 'A sheep. It has not been shorn. It looks at you as if it had been asked before.', options: [
          { id: 'wool', label: 'Look at the legs, and not at the wool', by: 13, says: 'They are thin little legs. There is a small sheep in there somewhere.' }, { id: 'big', label: 'Go by the size of it', by: -5, says: 'You write down a splendid figure. The sheep shakes itself, and there is a third less of it.' }, { id: 'farmer', label: 'Look at how the farmer carried it', by: 8, says: 'Under one arm. And he was talking.' },
        ] },
        { says: 'A chest, shut. Two men have carried it in. They are both out of breath.', options: [
          { id: 'breath', label: 'So it is heavy', by: 1, says: 'You look again. One of them winks at the other.' }, { id: 'floor', label: 'Watch the boards where it is standing', by: 12, says: 'They do not bend. Under the men they bend.' }, { id: 'ask', label: 'Ask what is in it', by: 3, says: '“Feathers,” they say. Everybody laughs. You are the only one who writes it down.' },
        ] },
        { says: 'And last, Weigher Qiao himself. He stands there with his arms at his sides and looks at nobody.', options: [
          { id: 'low', label: 'Write a little less than you think', by: 10, says: 'He goes up. He looks at the beam. He looks at you. He comes down again very upright.' }, { id: 'true', label: 'Write what you think', by: 9, says: 'It is right to a hair. He folds up the slip, and says that it must have been the boots.' }, { id: 'joke', label: 'Write “two sets”', by: 5, says: 'Inspector Tong reads it out. It is the only time in the year that he laughs.' },
        ] },
      ],
      rivals: [
        { name: 'The stable girl', strength: 28, says: 'She weighs everything in hay.' }, { name: 'The butcher', strength: 55, says: 'He makes the sheep nervous.' }, { name: 'Guard Lü', strength: 61, says: 'He has carried most of it already.' }, { name: 'An old woman from the farming village', strength: 85, says: 'She has not looked. She listened to how it was put down.' },
      ],
      won: 'Three slips, and none of them out by more than a cup of rice. They give you the prize. It is the smallest of the stone weights, to hold for the afternoon. You have never held anything that so many people have agreed about.',
      placed: 'The sheep you had. The chest you had almost. “It was the feathers,” says the butcher bitterly. You go and drink something with him.',
      last: 'You were out by a sheep. “Everybody is, the first time,” says the old woman. “One guesses what one would like it to be.”',
    }],
  },

  // ==== Farming village: water, seed, beasts and patience.
  {
    id: FARM,
    people: {
      xie: {
        offers: [`${FARM}.sluice`], works: [{ is: 'bench', craft: 'farming', label: 'Work in the common field' }],
        asks: [{ id: 'learn', ask: 'Ask how one learns to farm', says: 'By being late. The first year you sow too late. The second year you water too late, and the third you reap too late. In the fourth year you are early, and there is a frost. After that you are a farmer, and complain. There is a bed by the pear wall that belongs to nobody. Begin there.' }],
      },
      gu: { offers: [`${FARM}.waiting`] },
      ren: { works: [{ is: 'care', beast: `${FARM}.calf` }] },
    },
    newPeople: [{ id: 'chu', by: 'well', name: 'Widow Chu', who: 'She sells seed, and first asks what you have done with the last lot.', look: 'oldWoman', hours: [7, 18], serves: ['trade'], goods: ['spirit_grass', 'dew_lotus', 'spring_silt', 'beast_manure', 'forge_ash'], works: [{ is: 'order', maker: `${FARM}.mill`, label: 'Have your harvest worked up' }], lines: [
      { says: 'And where is it going to stand? In the wind? Then I shall not sell you any. I have not brought it through the winter in my apron for that.' },
      { says: 'You sat with it until it moved? My mother did that. The neighbours fetched the priest. Take two, and the second is for nothing.', when: [knows(`${FARM}.sprout`)] },
    ] }],
    newThings: [{ id: 'bed', by: 'gu', name: 'A bed by the pear wall', use: 'Work in it', works: [{ is: 'grow', as: 'pearBed', crops: ['spiritGrass', 'spiritRice', 'dewLotus'] }], text: [
      { says: ['It is six paces long, and gets the sun until four. Two households have each left it to the other for thirty years. So it has become the best earth in the village.'] },
      { says: ['Somebody has weeded it. From the left up to the middle it has been done one way, and from the right up to the middle another. They have met exactly at the pear.'], when: [did(`${FARM}.wall`)] },
    ] }],
    topics: [{ id: `${FARM}.sprout`, place: FARM, name: 'What a seed is waiting for', says: 'Not for water. It is waiting until it has been quiet for long enough to be sure.' }],
    beasts: [{ id: `${FARM}.calf`, place: FARM, name: 'The great-grandson of the very good ox', kind: 'a young ox', eats: ['beast_feed', 'spirit_grass', 'spirit_rice'], likes: 'spirit_rice', says: [
      { of: 0, says: 'He is standing with his behind to you. He has been told what he comes from, and does not want to talk about it.' },
      { of: 1, says: 'He turns his head when you come, and then quickly looks at something else, as if he had only been going to do that.' },
      { of: 3, says: 'He puts his forehead against your chest and leans. It is meant kindly. You are now standing one pace farther back.' },
      { of: 5, says: 'He goes along behind you through the whole village, without a rope, and stops when you stop. Grandfather Ren has got up to see it. “He never did THAT,” he says. “The old one. He only ever did what was right.”' },
    ], does: { feed: 'It is gone, and he looks at you as if you had been the one who took it.', groom: 'You brush him from the shoulder backwards. He shuts his eyes. He is the colour of a chestnut, it turns out.', sit: 'You sit on the wall. He stands beside you, and chews. After a while you have the same thoughts.' }, gives: [{ of: 3, gain: { skill: 'beastTaming' } }] }],
    makers: [{ id: `${FARM}.mill`, place: FARM, name: 'What Widow Chu makes of it', says: '“Fresh it is only food,” says Widow Chu. “Come here. Somebody has got to show you what one does with it when there is too much.”', makes: [
      { what: 'steamed_spirit_rice', n: 1, uses: [['spirit_rice', 3]], hours: 1 }, { what: 'rice_vinegar', n: 1, uses: [['spirit_rice', 1]], hours: 24 }, { what: 'beast_feed', n: 2, uses: [['spirit_grass', 5]], hours: 2 }, { what: 'wine_yeast', n: 1, uses: [['spirit_rice', 1]], hours: 12 }, { what: 'spirit_grass_extract', n: 1, uses: [['spirit_grass', 7]], hours: 6 },
    ], done: 'It stands on the rim of the well with a cloth over it, and on the cloth lies a stone, against the hens.' }],
    tasks: [
      {
        id: `${FARM}.sluice`, title: 'Whose turn the water is', land: L, again: true, pay: { itemId: 'spirit_rice' }, when: { hours: [5, 10] },
        asks: ['One ditch, four fields, and four little gates. “It goes downhill,” says Headwoman Xie, “and so whoever is at the top thinks that it is his. They asked me to see to it. So now it goes from the bottom up. The last one first, for he has waited longest.”'],
        parts: [{ is: 'solve', says: 'Beans by the river, at the very bottom. Above them the rice of the Pans. The turnips have the field below the pear. And at the top, right beside the ditch, is the headwoman’s own.', turns: [{ id: 'pear', label: 'The gate to the turnips' }, { id: 'own', label: 'The headwoman’s own gate' }, { id: 'beans', label: 'The gate to the beans' }, { id: 'pan', label: 'The gate to the Pans’ rice' }], right: ['beans', 'pan', 'pear', 'own'], wrong: 'The water goes into the wrong one with a gulp, and stays there. A head comes up over the wall. “From the BOTTOM,” it says. You let it run off, and begin again.' }],
        end: 'It goes along the rows like a rumour. When it gets to the last one it is only a trickle. Headwoman Xie looks at it. “That will do for me,” she says.',
        later: { asks: ['“Water,” says Headwoman Xie, and points down the hill. “From the bottom.”'], ends: ['The beans stand up. One can see it if one squats down.', 'There is a frog in the third gate. You wait for him.', 'Hers gets a trickle, and she nods at it.'] },
      },
      {
        id: `${FARM}.waiting`, title: 'Sitting with a seed', land: L, when: { realm: 1 }, gives: { topic: `${FARM}.sprout`, insight: 'life' },
        asks: ['“You are one of those who can sit,” says Mrs Gu. She has a pear pip in her hand. “My husband always said that one could see it, if one had the patience. The moment. He sat in front of a bean for a whole spring. On the day on which it came up he had gone in for his hat.” She gives you the pip.'],
        parts: [
          { is: 'marks', inOrder: true, says: 'Put it into the earth by the wall, and sit down.', marks: [at('pip', 'As deep as a knuckle. She checks it with her own knuckle.'), { id: 'sitLong', after: 40, says: 'Nothing. A hen. Nothing. The sun goes round the pear. You had been waiting for it, all this time. You stop doing that, and only sit.' }] },
          { is: 'marks', nextDay: true, inOrder: true, says: 'The next day you sit down again, and do not wait.', marks: [{ id: 'sitDown' }, { id: 'moves', after: 40, says: 'It is no sound. It is as when somebody in the next room has woken, and is lying there with open eyes. Then one crumb of earth rolls off another.' }] },
        ],
        end: '“Well?” says Mrs Gu. You show her. She has her hat on. She had put it on beforehand.',
      },
    ],
  },

  // ==== Hunter village: what is written on the ground.
  {
    id: HUNT,
    people: {
      yao: {
        works: [{ is: 'order', maker: `${HUNT}.arrows`, label: 'Ask her for arrows' }],
        asks: [{ id: 'teach', ask: 'Ask her to teach you something', says: '“Shut your eyes,” says Yao Lin. “Who is on the left?” You listen. Somebody heavy. No: somebody light, with something heavy. “That is the butcher’s girl,” she says, “with the bucket. You see, you did it. One hears the weight first, and then what is carrying it. An animal is only ever carrying itself. That is why they are so quiet.”', when: [did(`${HUNT}.eyes`)] }],
      },
      daughter: {
        offers: [`${HUNT}.snare`], works: [{ is: 'judge', eye: `${HUNT}.ground`, label: 'Read the tracks behind the racks' }],
        lines: [{ says: 'I have left you the strip by the stream. I have not looked at it myself. That is not true. I have looked at it, but I have not said anything to anybody, and it cost me something.', when: [{ eye: `${HUNT}.ground`, of: 2 }] }],
      },
      tie: { works: [{ is: 'gift', likes: ['roast_beast_meat', 'bloodvine_jerky', 'wine_pine_season', 'honeyed_rice'], says: '“That reminds me,” says Uncle Dun. You wait. He bites into it. It is the first time that anybody has seen him stop there.' }] },
    },
    newThings: [
      { id: 'bench', by: 'racks', name: 'The scraping bench', use: 'Take up the scraper', works: [{ is: 'bench', craft: 'beastTaming', label: 'Work with the dogs' }, { is: 'order', maker: `${HUNT}.hides`, label: 'Have hides worked up' }], text: [
        { says: ['A board, worn hollow, at the right height for somebody who has bent over it for forty years. “Flesh side up,” says a slip of wood. “Do not talk about supper.” Under it lie three dogs, each of whom has a very good reason for lying just there.'] },
      ] },
      { id: 'snarePath', by: 'clearing', name: 'Your place on the hare path', use: 'Look whether anything has come by', hidden: { until: [did(`${HUNT}.snare`)] }, text: [
        { says: ['The loop hangs where you hung it. There is hair on it, grey. Somebody has gone through it, and stopped, and has thought about it, and gone on.'] },
        { says: ['There is nothing in it. There is a dandelion lying in front of it that does not grow here. You have a feeling that somebody is trying to come to an arrangement.'], when: [knows(`${HUNT}.tracks`)] },
      ] },
    ],
    changed: [{ id: 'trackStrip', when: [{ eye: `${HUNT}.ground`, of: 1 }], model: 'trackSand', by: 'racks' }],
    topics: [{ id: `${HUNT}.tracks`, place: HUNT, name: 'How to read what went by', says: 'First how heavy, then how fast, then what it was thinking of. Only at the end what it was.' }],
    eyes: [{
      id: `${HUNT}.ground`, place: HUNT, name: 'The strip of sand', skill: 'beastTaming',
      says: 'She has raked nothing yet this morning. “Do not say ‘a deer’,” says Yao Xiaoqiu. “A child can see that it is a deer. Say what it was doing.”',
      answers: [{ id: 'feeding', label: 'It was eating, and at ease' }, { id: 'fleeing', label: 'It was running from something' }, { id: 'hunting', label: 'It was hunting' }, { id: 'hurt', label: 'It was hurt' }],
      lots: [
        { id: 'zigzag', right: 'feeding', says: 'Small hoofs. They go to the left, and stop, and to the right, and stop. Between them are little heaps, quite round.', why: 'Whoever has time for that is not worried about anything.' },
        { id: 'deep', right: 'fleeing', says: 'Four hoofs, all in one place, deep, with the sand thrown out behind. Then three paces of nothing. Then four hoofs again.', why: 'It is not running, it is flying. It only came down to push off.' },
        { id: 'line', right: 'hunting', says: 'Paws, one in front of the other, all in one line, as if they had been drawn with a ruler. It has put its hind foot exactly where the front one was.', why: 'Whoever walks like that does not wish to be heard twice.' },
        { id: 'light', right: 'hurt', says: 'Three of them are deep, and the fourth is hardly there. That one has a small smudge behind it every time.', why: 'It sets the one foot down as you do with a tooth that aches.' },
        { id: 'round', right: 'hunting', says: 'A boar, going along quite comfortably. Beside it, always behind a bush, and always when the boar has stopped, there are pads.', why: 'The question was not about the boar. The second one had stopped whenever the first did.' },
        { id: 'bark', right: 'feeding', says: 'Long ears have been laid here on the sand, on the left and on the right of a hollow. In front of it stands the stump of a dandelion.', why: 'It lay down to it. That is what supper looks like.' },
        { id: 'stream', right: 'fleeing', says: 'They come out of the wood on the straight way to the water, and go in without having drunk. On the other bank there is nothing.', why: 'It stayed in the stream. One does that so that nobody should smell where one has gone.' },
        { id: 'rest', right: 'hurt', says: 'Wolf. Ten paces, and then a place where he has lain down. Six paces, and a place. Four. There are other tracks beside his the whole time, and they lie down whenever he does.', why: 'He is the hurt one. The others are waiting for him. She did not rake this one for three days.' },
        { id: 'jump', right: 'hunting', says: 'A fox. He stands. He stands so long that all four feet have melted a little into the frost. Then he is gone, and a pace farther on there is a hole, from a nose.', why: 'He had heard a mouse under there. The nose got there first.' },
      ],
      ranks: ['Says “a deer”', 'Says what it was doing', 'Is left the strip by the stream'], gives: [{ topic: `${HUNT}.tracks` }],
    }],
    tasks: [{
      id: `${HUNT}.snare`, title: 'Where a hare would go', land: L, when: { hours: [6, 19], done: [`${HUNT}.track`] }, gives: { item: 'rabbit_fur' },
      asks: ['“Anybody can tie a loop,” says Yao Xiaoqiu. “My mother can do it with one hand, behind her back, while she is telling you off. But you can hang the best loop in the world in the wrong place, and you will catch the postman. Go and be a hare.”'],
      parts: [
        { is: 'marks', holding: 'snare', says: 'Go along the hedge on your hands and knees, and look where you would go.', marks: [
          at('gapWide', 'A fine, broad gap. You would never use it. One would be seen from the whole field.'), at('gapWet', 'This one is dry when everything else is wet, and it smells of fox. No.'), at('gapLow', 'And here you have put your hand on something without having noticed it: a path, as wide as a hand, pressed smooth. The grass over it has grown together into a roof.'),
        ] },
        { is: 'choose', says: 'You kneel in front of it with the loop. How high do you hang it?', options: [
          { id: 'fist', label: 'A fist and two fingers over the path', says: '“For hares,” says Yao Xiaoqiu. She lays a twig across it, above, for the deer to see and step over. “And now we go away, and that is the hard part.”' },
          { id: 'wide', label: 'So wide that it only touches them', says: 'She looks at it for a long time. “That will not catch anything,” she says. “It will only tell you that somebody has been by.” She thinks. “I used to hang them like that,” she says. “My mother never said a word. She knew.”' },
        ] },
      ],
      end: 'In the morning there is a bit of grey fur waiting for you on the racks, with a thread round it. It is the first time that there has been a thread of your colour.',
    }],
    makers: [
      { id: `${HUNT}.arrows`, place: HUNT, who: 'yao', name: 'Yao Lin’s arrows', says: '“I do them by feel,” says Yao Lin. She has always done them by feel, she says. It is only now that it is true. “Straight is not what it looks like. It is what it does between your fingers.”', makes: [
        { what: 'bamboo_arrow', n: 8, uses: [['thin_cane', 5]], hours: 2 }, { what: 'ironwood_arrow', n: 6, uses: [['ironwood', 2], ['rabbit_fur', 1]], hours: 6 }, { what: 'bamboo_shortbow', n: 1, uses: [['purple_bamboo', 1], ['spirit_thread', 1]], hours: 24, bond: 1 },
      ], done: 'She rolls them over the back of her hand, one after the other, and gives you all but one. “That one wants to go to the left,” she says. “I shall keep it for somebody whom I do not like.”' },
      { id: `${HUNT}.hides`, place: HUNT, name: 'The racks', says: 'You hang up your own, with your own thread. Whoever comes by scrapes a bit, that is the custom. Nobody has ever said so to you, but you have begun to do it as well.', makes: [
        { what: 'beast_hide_robe', n: 1, uses: [['wolf_pelt', 5], ['spirit_thread', 1]], hours: 48 }, { what: 'bloodvine_jerky', n: 1, uses: [['beast_meat', 2], ['bloodvine', 1]], hours: 24 }, { what: 'furn_cushion', n: 1, uses: [['rabbit_fur', 6]], hours: 12 },
      ], done: 'It is dry, and supple, and smells of smoke and a little of dog. One of the dogs is lying on it. He gets up as if he had only been keeping it warm.' },
    ],
  },

  // ==== Mountain village: goats, pilgrims, and the way that only one of them knows.
  {
    id: MOUNT,
    people: {
      lu: {
        works: [{ is: 'rooms', inn: `${MOUNT}.rooms`, label: 'Ask what the inn has free' }, { is: 'borrow', lender: `${MOUNT}.sticks`, label: 'Borrow something for the climb' }, { is: 'supply', house: `${MOUNT}.soup`, label: 'Ask what the soup is short of' }],
      },
      qing: { offers: [`${MOUNT}.climb`], works: [{ is: 'records', courses: [`${MOUNT}.climb`], label: 'See the marks on the door frame' }] },
      mao: { lines: [{ says: 'I have seen nothing. If I had seen it I should have to say that it went over the wall, that it had a beard, and that you were behind it.', when: [knows(`${MOUNT}.goats`)] }] },
    },
    newThings: [
      { id: 'nanny', by: 'earth', name: 'The goat with the bell', use: 'Stand still', works: [{ is: 'care', beast: `${MOUNT}.bell` }], text: [
        { says: ['Eighteen goats stand on the wall, and look at the sergeant. The nineteenth stands behind him.'] },
      ] },
      { id: 'goatWay', by: 'earth', name: 'A way that is not one', use: 'Go where she goes', hidden: { until: [knows(`${MOUNT}.goats`)], hint: 'A steep place with a few droppings on it. Goats are said to know something about it.' }, works: [{ is: 'ride', line: `${MOUNT}.ledge`, label: 'Follow the goat' }, { is: 'raw', raw: 'pineResin' }], text: [
        { says: ['One sees it only from the side, when one squats: a ledge, two hands wide, that goes round the whole hill. There are pines along it, and each of them has a tuft of white wool at the same height.'] },
      ] },
      { id: 'waterPost', by: 'names', name: 'The pilgrims’ bench', use: 'Sit down with them', works: [{ is: 'water' }], text: [
        { says: ['A bucket, a ladle, and a bench on which one always finds somebody who has taken off one shoe. The one shoe means that they are going on. If they have both off, one brings them the soup without asking.'] },
        { says: ['Since there has been something in the pot every day, more of them get up again. “It is not the soup,” says one of them, lacing his shoe. “It is that it was there.”'], when: [{ supplied: `${MOUNT}.soup`, of: 1 }] },
      ], seat: 'You stretch your legs beside eleven other pairs. Nobody asks whether you are going up or coming down. Somebody passes you the ladle.' },
    ],
    topics: [{ id: `${MOUNT}.goats`, place: MOUNT, name: 'How goats go round a mountain', says: 'Never up, never down. Always a little across, and never where one can see that it is a path.' }],
    beasts: [{ id: `${MOUNT}.bell`, place: MOUNT, name: 'The goat with the bell', kind: 'a mountain goat', eats: ['spirit_grass', 'mountain_plum', 'spirit_rice'], likes: 'mountain_plum', says: [
      { of: 0, says: 'She looks at you with one eye. The other one is looking at your sleeve.' },
      { of: 1, says: 'She has eaten a button of yours. It has made you acquainted.' },
      { of: 2, says: 'She walks ahead of you, and stops, and turns her head. You go after her. She takes you round a corner, and there, where the wall of rock was, is a ledge.' },
      { of: 4, says: 'She has taken off her bell. It hangs on a branch, over the gate, exactly where Sergeant Mao will find it. You do not know how she did it. She will not say.' },
    ], does: { feed: 'She takes it out of your hand, very daintily, and then the paper, and then the string.', groom: 'You comb the burrs out of her beard. She holds her head to one side and thinks of something else.', sit: 'You sit on the wall beside her and look at the sergeant. After a quarter of an hour it is really very exciting.' }, gives: [{ of: 2, gain: { topic: `${MOUNT}.goats` } }] }],
    rides: [{ id: `${MOUNT}.ledge`, place: MOUNT, name: 'The goats’ way', by: 'sled', fare: 0, hours: [5, 21], sky: ['clear', 'cloud', 'mist'], says: 'She goes ahead. In the steep place at the end there is a hay sled, which the herdsmen have left there, and one sits down on it, and lets go. It is not a road. If the sergeant asks, you have come by the gate.', stops: [
      { place: GATE, name: 'Behind the stables, below the stair' }, { place: HUNT, name: 'The top field of the hunters' }, { place: `${L}:coldPineHollow`, name: 'The pines above the cold pool', when: [{ bond: `${MOUNT}.bell`, of: 4 }], shut: 'She stops where the ledge forks, and looks at you. She does not know you well enough for that one.' },
    ], talk: ['Two hands wide. You look at her heels. They are the only thing that there is any point in looking at.', 'She stops in the middle, and eats something. Beneath you an eagle flies past. You see it from above.', 'You hold on to a pine. There is wool on it, and a thread of blue cloth, from somebody who was here long before you, and also held on.', 'Then comes the sled. You had meant to think about it first.', 'Far below somebody rings a bell, and counts to twenty. You duck, all three of you: you, the goat, and a woman gathering resin, who has not said good morning either.'] }],
    lenders: [{ id: `${MOUNT}.sticks`, place: MOUNT, who: 'lu', name: 'What others left behind', says: '“They leave them here when they have come down,” says Innkeeper Lou. “They say that they shall never need them again. I put them by the door for the next ones, who say that they do not need any.”', things: [
      { id: `${MOUNT}.sticks.stick`, name: 'A stick with nine notches', days: 4, says: 'One for each time. The ninth has a small flower cut round it. After that whoever it was did not need it any more, or had learned to like the soup.', back: 'He runs his thumb over the notches. “No new one?” he says. He is glad and sorry, and one sees both.' },
      { id: `${MOUNT}.sticks.shoes`, name: 'Straw shoes with iron teeth', days: 3, says: 'They are for ice. One walks in them like a hen, but one gets there. The hens have been laughing at it for generations.', back: 'He knocks the snow out of them against the door post, although there is none.' },
      { id: `${MOUNT}.sticks.hat`, name: 'A broad hat with a chin strap', days: 5, says: 'It is against the sun, the rain, and being recognised. Two elders have had it on. He is not allowed to say which.', back: 'He looks inside it, from habit. Somebody once left a poem there.' },
    ], late: '“I had thought that you had got in,” says Innkeeper Lou. “I was quite cast down about it. I mean, pleased.”' }],
    inns: [{ id: `${MOUNT}.rooms`, place: MOUNT, name: 'The last inn before the stair', rooms: [
      { id: 'common', name: 'The long bed by the stove', price: 1, says: 'Eleven people side by side, like spoons. Whoever has to turn over says so, and then all of them turn over.' },
      { id: 'up', name: 'The room with the mountain in it', price: 3, says: 'The window is just as large as the stair is long. Some people have the shutters closed. Some have sat in front of it all night with their shoes on.' },
      { id: 'second', name: 'A room on the second floor', price: 8, quiet: true, when: [chose(`${MOUNT}.breath`, 'whose')], says: 'It smells of new wood. She planned it herself: thick walls, a door that does not creak, a mat for people who do not sleep but sit. On the lintel it says, very small, “eleven hundred and five”.' },
    ], book: ['“Going up tomorrow. If I do not come back I have got in.” Under it, the next day: “I should like the soup.”', '“My son went up. I stayed for one more night, in case. He did not come. The innkeeper held my hand, and I his.”', '“A goat has eaten my application.” “It was a good application,” says another hand. “I heard it being read out.”', '“Fourth time. I had forgotten how nice it is here. I sometimes think that I do it for that.”'] }],
    supplies: [{ id: `${MOUNT}.soup`, place: MOUNT, name: 'The pot for whoever comes down', says: '“Going up they pay,” says Innkeeper Lou, “and coming down they do not, so somebody has to reckon it up in the middle. That is me. It does not come out even.”', wants: [
      { goods: [['spirit_rice', 12]], says: 'Rice. There is an examination on. There will be a great many coming down.' }, { goods: [['beast_meat', 8], ['spirit_grass', 5]], says: 'Something to chew. They do not like to talk at first, and it helps if they have got their mouths full.' },
      { goods: [['honey_salve', 4]], says: 'For the heels. The stair takes the left one first. I do not know why it is the left.' }, { goods: [['spirit_wood', 12], ['pine_resin', 5]], says: 'Wood. Whoever has lost wants to sit near a stove. Whoever has won does not notice that it is cold.' },
    ], ranks: ['Has brought something for the pot', 'Is asked to taste it', 'Has a ladle of their own'], thanks: ['It is in the pot before you have sat down. “You have got to have some too,” he says. “That is how it is with this pot.”', 'He holds the spoon out to you. “More salt?” “For whom?” you ask. He looks at who is sitting there. “No,” he says.', 'Somebody comes in with both shoes off. You have got up, and filled a bowl. Only then do you see that the innkeeper has remained sitting, and is smiling at the stove.'] }],
    tasks: [{
      id: `${MOUNT}.climb`, title: 'As far as the third pine', land: L, again: true, when: { hours: [5, 20] },
      asks: ['“Not the stair,” says Lou Qing. “Everybody does the stair. The rock behind the house. I learned on it. One goes up as if somebody were asleep above.” She has made marks on the door frame, for the time, and there are two names there. The lower one is hers when she was nine.'],
      parts: [{ is: 'marks', inOrder: true, says: 'Climb the rock behind the inn to the third pine.', marks: [{ id: 'foot' }, { id: 'crack', says: 'The crack. One foot goes in crosswise. Somebody has rubbed resin there.' }, { id: 'pine1', says: 'The first pine. From here one sees into the kitchen.' }, { id: 'nose', says: 'The nose. One goes round it on the left, and does not think about it.' }, { id: 'pine2' }, { id: 'pine3', says: 'The third. There is a ribbon on it. The whole village lies there, as large as a tray, and somebody down there is holding the ladder for nobody.' }] }],
      course: { by: 'time', tiers: [{ name: 'Got up', within: 300 }, { name: 'Got up without waking anybody', within: 180 }, { name: 'As she was at nine', within: 120 }, { name: 'Before the soup is cold', within: 75, gives: { body: true } }] },
    }],
  },

  // ==== Mining hamlet: a mountain that answers.
  {
    id: MINE,
    people: {
      kong: {
        offers: [`${MINE}.sounding`], works: [{ is: 'bench', craft: 'mining', label: 'Go in with the shift' }, { is: 'judge', eye: `${MINE}.rings`, label: 'Knock on the walls with him' }],
        lines: [{ says: 'We do not dig there. I have painted a line across it. Ping asked what for, and I said, because it was talking when we came in. One does not interrupt.', when: [did(`${MINE}.sounding`)] }],
      },
      cook: { works: [{ is: 'gift', likes: ['honey_cake', 'pale_honey', 'smoked_perch', 'furn_clayBowlWhole'], says: 'She divides it into fifteen in her head, and one can see her lips move. Then she stops. “This one I am going to eat by myself,” says Cook Niu, “behind the shed.” She takes the moth along for company.' }] },
      twins: { works: [{ is: 'order', maker: `${MINE}.tools`, label: 'Have them make up your ore' }], lines: [{ says: '“It was luck,” says Ping. “He heard it with his own ears,” says An, about you. It is the first time that they have been on different sides of it.', when: [did(`${MINE}.sounding`)] }] },
    },
    newPeople: [{ id: 'ore', by: 'cage', name: 'An ore buyer with a mule', who: 'He bites into everything. It has cost him two teeth, and made him respected.', look: 'merchant', hours: [8, 16], comes: { oneIn: 3 }, serves: ['trade'], goods: ['copper_ore', 'iron_ore', 'refining_stone', 'copper_ingot', 'iron_ingot'], lines: [
      { says: 'Copper is sweet, iron is sour, and lead you should spit out. I do not know what you are paying a master for.' }, { says: 'You knock on it first? With a hammer? Well, everybody has their own way of making themselves ridiculous. Show me how that goes.', when: [knows(`${MINE}.answer`)] },
    ] }],
    newThings: [{ id: 'gallery', by: 'warm', name: 'The gallery behind the wall', use: 'Stand still and listen', hidden: { until: [did(`${MINE}.sounding`)] }, works: [{ is: 'dwell', ground: `${MINE}.word`, label: 'Sit down in the dark' }], text: [
      { says: ['A slit, as wide as you are when you have breathed out. Behind it is a hall that nobody has dug. From the roof hang thousands of stone pipes, some as thin as straws. When a drop falls, one of them sounds.', 'On this side of the painted line stands a bench. Thirteen people carried it in, one after another, sideways.'] },
      { says: ['You say good morning, not loudly. It goes away from you along the pipes, and after a while it comes back, and is lower, and has found a second word on the way.'], when: [{ depth: `${MINE}.word`, of: 2 }] },
    ] }],
    changed: [{ id: 'galleryBench', when: [did(`${MINE}.sounding`)], model: 'stoneBench', by: 'gallery' }, { id: 'galleryLine', when: [did(`${MINE}.sounding`)], model: 'hangLanternCream', by: 'gallery' }],
    topics: [{ id: `${MINE}.answer`, place: MINE, name: 'How rock answers', says: 'Ore answers late and low. Water answers at once. And if it answers before you have knocked, go up and have your tea.' }],
    tasks: [{
      id: `${MINE}.sounding`, title: 'It answers before one knocks', land: L, when: { done: [`${MINE}.shift`], hours: [6, 18] }, gives: { skill: 'mining' },
      asks: ['“There is one wall that I have not told you about,” says Foreman Kong. He turns his hat round in his hands. “In the old east gallery. It says good morning first.” The twins are not looking at each other.'],
      parts: [
        { is: 'marks', holding: 'hammer', says: 'Go into the old east gallery, and knock in three places.', marks: [
          at('eastLow', 'Low down. You knock. It says the same as you did, a little deeper, and a little too late.'), at('eastMid', 'At the height of your chest. You have not yet lifted the hammer. It says “tock”.'), at('eastHigh', 'High up you feel a draught on your knuckles. It is quite fresh. It smells of rain, but not of today’s.'),
        ] },
        { is: 'choose', says: '“It is hollow,” whispers An. “It is somebody,” whispers Ping. Thirteen people look at you, and at the hammer.', options: [
          { id: 'knock', label: 'Knock three times, and wait', says: 'Three times. Nobody breathes. Then, from very far off, comes “tock”, and “tock”, and after such a long time that Ping has already turned round to go, the third.' },
          { id: 'sing', label: 'Ask Foreman Kong to hum something', says: '“I?” says the foreman. He takes off his hat. It is a lullaby, and he has only half of the words. Behind the wall it goes on when he stops.' },
        ] },
        { is: 'marks', inOrder: true, holding: 'pick', says: 'Open it, by a hand’s breadth, and no more.', marks: [{ id: 'openSlit' }, { id: 'lookIn', after: 8, says: 'The lamp does not reach the end. A drop falls, and something sounds. So that is who had been saying good morning: water, for ten thousand years, to nobody.' }] },
      ],
      end: 'They look in one after the other, with their hats off. Nobody says “ore”. Foreman Kong has gone to fetch the paint.',
    }],
    eyes: [{ id: `${MINE}.rings`, place: MINE, name: 'Good morning to the walls', skill: 'mining', says: 'He goes ahead with the lamp, and you knock. “Do not tell me what you would like to be in there,” says Foreman Kong. “I had a partner like that. We were rich every day until the evening.”', answers: [{ id: 'ore', label: 'There is ore behind it' }, { id: 'sound', label: 'Sound rock, and nothing else' }, { id: 'water', label: 'Water' }, { id: 'out', label: 'Out, all of us, now' }], lots: [
      { id: 'late', right: 'ore', says: 'You knock. Nothing. You are about to go on, and then it comes: low, and a little sleepy, like somebody who has had to come up from the cellar.', why: 'Ore is heavy, and answers late.' },
      { id: 'bright', right: 'sound', says: 'It rings, short and bright, like a plate. You knock a hand farther on. The same plate.', why: 'If it rings alike everywhere, it is all one thing, and it is holding up the mountain. Let it.' },
      { id: 'quick', right: 'water', says: 'It says “tup” before the hammer is properly away. On the stone, where you have struck, there is a dark spot, and it is getting larger.', why: 'Water is always just behind the door.' },
      { id: 'itself', right: 'out', says: 'You have not knocked. It says “crick”. Dust comes down from the roof, a thread of it, in the lamplight, and in front of the mine the cage is quite empty on this side.', why: 'If it answers before you have knocked, it is not talking to you.' },
      { id: 'taste', right: 'ore', says: 'A dull tone, going down at the end. Your hammer has a reddish smear on it. An sneezes. He only ever sneezes when there is something.', why: 'The tone went down into something heavier. The smear says copper, and so does An.' },
      { id: 'props', right: 'out', says: 'The wall rings very well. The prop beside it does not. When you lay your hand on it, it is trembling, as a horse does when there is a fly.', why: 'Never mind the wall. Wood is told of it a quarter of an hour earlier.' },
      { id: 'fern', right: 'water', says: 'The tone is soft, as if through a cloth. In the crack there is something green, no larger than an eyelash. It must have come a long way.', why: 'Nothing green lives on stone alone.' },
      { id: 'dull', right: 'sound', says: 'A short, dry “tock”, without anything behind it. You would so much like there to be something behind it. You knock again. “Tock,” it says patiently.', why: 'It has said so twice.' },
      { id: 'two', right: 'ore', says: 'A hand to the left it rings bright. A hand to the right it rings bright. In between it does as somebody does who has been asked about money.', why: 'That is the vein: a hand wide, and low, between two bright ones.' },
    ], ranks: ['Says good morning', 'Is answered', 'Is asked by the foreman'], gives: [{ topic: `${MINE}.answer` }] }],
    makers: [{ id: `${MINE}.tools`, place: MINE, name: 'The twins at the small furnace', says: '“It will be good,” says An. “It will be good if nobody whistles,” says Ping. They have one pair of tongs between them, and hold one handle each.', makes: [
      { what: 'copper_ingot', n: 1, uses: [['copper_ore', 4], ['spirit_wood', 1]], hours: 3 }, { what: 'iron_ingot', n: 1, uses: [['iron_ore', 5]], hours: 6 }, { what: 'iron_pickaxe', n: 1, uses: [['iron_ore', 7], ['ironwood', 1]], hours: 12 }, { what: 'forge_ash', n: 1, uses: [['spirit_wood', 1]], hours: 1 },
    ], done: 'It is lying in the bucket and hissing. “You see,” says An. “I had my fingers crossed,” says Ping. He has a blister on both of them.' }],
    grounds: [{ id: `${MINE}.word`, place: MINE, name: 'The long word', dao: 'stone', kind: 'element', says: 'You put out the lamp, and sit on this side of the line. At first there is nothing but your own ears. Then a drop falls somewhere, and one of the thousand pipes says one syllable of something.', depths: [
      { name: 'One syllable', hint: 'Sit down. Put out the lamp.', minutes: 5, says: 'It is always another pipe. High, low, a long way off. You try to make a tune out of it. It is not a tune. Nobody has said that it was one. You had only been hoping.' },
      { name: 'Two', when: [{ eye: `${MINE}.rings`, of: 1 }], hint: 'It would help if one could tell apart what answers and what only rings.', minutes: 10, says: 'You hear now which of them answer. When the low one by the wall has sounded, there comes, a good while later, the thin one at the back. They have been waiting for each other every time. It is a conversation, only with very long pauses. You have known couples like that.' },
      { name: 'A sentence', when: [{ realm: 3 }], hint: 'The pauses are longer than you can hold your mind still. Come back when you have three realms behind you.', minutes: 18, says: 'You let a pause be as long as it is. The word is not finished yet. It was begun before there was anybody. As far as you have understood it, it says something like “still”. As in “still here”. Foreman Kong asks afterwards what it was, and you tell him. He nods, and takes off his hat to it.' },
    ] }],
  },
];
