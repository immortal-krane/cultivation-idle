// What is done at the new places of Kunlun (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). Drafts: who offers each of these is in
// spots/lands/kunlun.ts.
//
// Nobody here knows why the sect of this mountain fell, and the Unsworn only wonder.
import type { Mark, Task } from '../types';

const LAND = 'kunlun';
const at = (id: string, says: string, after?: number): Mark => (after ? { id, says, after } : { id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const id = (place: string, word: string): string => `${LAND}:${place}.${word}`;

export const KUNLUN_TASKS: Task[] = [
  // ---- The Dou Iron-Wool Clan
  {
    id: id('douIronWoolClan', 'shear'), title: 'Whose turn it is', land: LAND, pay: { stones: 10 }, again: true, when: { realm: 1, hours: [6, 18] },
    asks: ['Five rams in the pen. “One of them will stand for it today,” says Dou Tie. “Do not go and pick him. He picks you. Shut the gate, lean on the trough, and look at something else. The other four have not forgotten last time, and they all look the same from the ground.”'],
    parts: [
      { is: 'marks', says: 'Shut the gate behind you, and lean on the trough until one of them comes. Walk.', inOrder: true, marks: [
        at('gate', 'Five heads come up. They look at the shears, and then at Dou Tie, who is looking at the sky.'),
        { id: 'trough', after: 12, says: 'Something breathes on your ear. Then there is a nose in your sleeve, and a great deal of wool against your knee. This is the one for today.' },
      ], spoilt: { ran: 'You went at them. You are outside the pen again, and did not use the gate. Dou Tie dusts you down and says that the wall was built for exactly that.' } },
      { is: 'marks', says: 'Shear along the grain, and keep uphill of him.', inOrder: true, marks: marks('left', 'back', 'right'), spoilt: { startled: 'You came at him from below. Now he is facing you, and so are the other four. Wait until they have all gone back to chewing.' } },
    ],
    end: 'The fleece comes off in one piece, and stands up by itself. It has rust in it where the rain got in. You carry it between two of you, like a door.',
    later: {
      asks: ['“Gate, trough, and look at something else,” says Dou Tie. “It will not be the one it was last time. He is still not speaking to me.”'],
      ends: [
        'Without it he is half the size. He goes and stands behind somebody bigger.',
        'Dou Mian pulls a lock out of it, holds it to her ear and bends it. “Rain,” she says. “Two weeks of it.”',
        'There is a nail in the fleece, and most of a spoon. They lick what they like, says Dou Tie, and some of it stays.',
      ],
    },
  },
  {
    id: id('douIronWoolClan', 'spin'), title: 'A thread that does not snap', land: LAND, gives: { insight: 'metal' }, keep: 'a padded lining of iron wool', use: { is: 'show', to: 'frostpeak:fourthWall.sergeant', says: 'The drill sergeant knocks on your chest with a knuckle that is not quite there, and listens to it. “Dou wool,” he says. “They wrote that it was on its way.” He walks round you, once. “Four hundred years,” he says. “It is good work. I take back what I said about them.”' }, when: { realm: 1, done: [id('douIronWoolClan', 'shear')] },
    asks: [
      'Dou Mian spins in the warm, by the dye house wall. Cold wool cracks. “Two turns forward, or it is only fluff,” she says. “One turn back, or it kinks. Hang the weight on it. Draw last of all.”',
      '“Everybody draws first,” she says.',
    ],
    parts: [
      { is: 'solve', turns: [{ id: 'draw', label: 'Draw it out' }, { id: 'on', label: 'A turn forward' }, { id: 'hang', label: 'Hang the weight' }, { id: 'back', label: 'A turn back' }], right: ['on', 'on', 'back', 'hang', 'draw'], wrong: 'It snaps with a ping. One end has gone into the wall. Dou Mian pulls it out without getting up: there is a row of small holes there, and they are all at the height of a beginner.' },
      { is: 'marks', nextDay: true, says: 'It has hung for a night with a stone on it. Take it down, and take it to the needle.', inOrder: true, marks: [at('hook', 'It has not stretched by a hair. You flick it, and the hook it hangs from gives a note.'), { id: 'needle' }] },
    ],
    end: 'She sews with it at once, while you hold the lamp. It makes a quilted lining, as thick as a slice of bread, to go under a breastplate. “It will not stop a spear,” she says. “It will stop you from noticing until you are home.”',
  },
  {
    id: id('douIronWoolClan', 'apology'), title: 'Tell her, ram', land: LAND, when: { realm: 1, done: [id('douIronWoolClan', 'shear')] },
    asks: [
      'The aunts are twins, and have not spoken for thirty years. “Ram,” says one, “tell my sister that the soup is ready.” “Ram,” says the other, “say that I have a nose.”',
      'The elder of two always says sorry first. That is the custom, and neither of them would dream of breaking it. Each of them says that the elder is the other one.',
    ],
    parts: [
      { is: 'marks', says: 'Somebody must know which of them came first.', marks: [
        at('jin', '“She was born first,” says Dou Jin. “Look at her. She has been in front of me all my life, in everybody’s light.”'),
        at('yin', '“Jin was,” says Dou Yin. “She has never once asked me the way anywhere. That is an elder sister.”'),
        at('dyer', '“The first one out has a red thread tied on her wrist,” says Dou Hong. “My grandmother dyed it. When the thread comes off it goes on the horn of that year’s ram, and when the ram goes the horn is hung up in the hall. So look on the horn.”'),
        at('horn', 'The horn is there, and a tag with the year. There are two threads on it. Both are red. On the back of the tag somebody has written: “Out of white.”'),
      ] },
      { is: 'choose', says: 'So nobody knows, and nobody ever did. What do you do?', options: [
        { id: 'threads', label: 'Give each of them a thread', says: 'They cannot be tied with one hand. After a time Yin holds out her wrist, looking at the ram. Jin ties it, looking at the ram. “Tell her that she has cold fingers,” says Yin. “Tell her that she always did.”' },
        { id: 'sorry', label: 'Say the other one is sorry', says: 'Each of them asks for the exact words. They turn out to be the same words. For a quarter of an hour the two of them discuss what sort of person you are, across the table, without one pause. Nobody has remembered to go through the ram.' },
        { id: 'door', label: 'Lead the ram out, and shut the door', says: 'You stand in the yard with the ram. There is no sound from inside for as long as it takes to boil an egg. Then somebody says, very stiffly, “Well,” and somebody else says, “Well.” The ram lies down.' },
      ] },
    ],
  },

  // ---- Unsworn House
  {
    id: id('unswornHouse', 'papers'), title: 'Forty jars of vinegar', land: LAND, when: { realm: 2 },
    asks: [
      'When the sect of this mountain fell, six of its disciples were away on an errand. These people are their great-grandchildren. The papers of the errand lie in a box in the library.',
      '“Read them in order,” says Teacher Shang. “We have all tried it in other orders. It does not help.”',
    ],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('order', '“Six to go down to the coast, for forty jars of vinegar. There is no need to hurry back.” It has the Patriarch’s own seal on it. He is not known to have taken an interest in vinegar before.'),
      at('store', 'A page out of the storekeeper’s book, of the same week. “In the cellar: vinegar, sixty jars.”'),
      at('daybook', '“Ninth day. Still no cart to be had for forty jars. Pei has learned to whistle. We have all asked him to stop.”'),
      at('road', '“From the sea road we could see smoke over the top. Pei said that they were burning leaves.” Then a line left empty, and in the same writing: “It is spring.”'),
      { id: 'receipt' },
    ] }],
    end: 'There is nothing after that but a receipt for the jars. “Some of us think he knew,” says Shang, “and some of us think he liked vinegar.” He puts the papers back in their order. “It is a different thing to be, you see. Sent away, or only away.”',
  },
  {
    id: id('unswornHouse', 'who'), title: 'With a cloth over your eyes', land: LAND, again: true, when: { realm: 2, hours: [7, 19] },
    asks: ['To spar with the five one has to know them apart in the dark. That is the rule of the yard. You stand in the middle with a cloth over your eyes, and one of them comes at you. Say a name before the stick lands.'],
    parts: [{ is: 'guess', says: 'Who is it?', tries: 2, wrong: 'The stick lands, not very hard. Nobody tells you whose it was. Five people are breathing as if they had nothing to do with it.', among: [
      { id: 'luo', label: 'Luo Heng', tell: 'One boot squeaks, and the other one tries to cover for it.' },
      { id: 'an', label: 'An Zhi', tell: 'Somebody is counting under their breath. They have got to four, and you believe that something happens on six.' },
      { id: 'shi', label: 'Shi Wu', tell: 'There is a smell of hot iron, and it is getting nearer.' },
      { id: 'tong', label: 'Tong Yu', tell: 'You hear nothing, and then the very beginning of a laugh.' },
      { id: 'qiao', label: 'Qiao Man', tell: 'You hear nothing. You go on hearing nothing. It has come closer.' },
    ] }],
    end: 'You say the name, and put up your arm, and the stick is there. Then you take off the cloth and the round begins in earnest. It goes to whoever is still laughing at the end.',
  },
  {
    id: id('unswornHouse', 'hall'), title: 'The swept hall', land: LAND, when: { realm: 2, done: [id('unswornHouse', 'papers')] },
    asks: [
      'Behind the house is a hall. Their great-grandparents built it for the sect, for when it should come back. It has been swept each morning since, and never used.',
      'They have never sworn to anything either. The oath was to be spoken in front of the Patriarch, and nobody knows whether one may do it without. Teacher Shang would like to hear what somebody thinks who was not born here.',
    ],
    parts: [
      { is: 'marks', says: 'Hear all of them first.', marks: [
        at('shang', '“My mother swept it, and I sweep it,” says Shang. “I do it rather well. I should not like to find out that it was only a room.”'),
        at('ke', '“Boards want feet,” says Smith Ke. “They dry, with nobody on them. In ten years it will not be a question.”'),
        at('students', '“Two hundred and twelve boards,” says An Zhi, “and I have stood on four. That is where the broom lives.” Qiao Man says nothing, but takes a look at her own feet.'),
      ] },
      { is: 'choose', says: 'It is a clean, cold, handsome hall, and they are all in the doorway. What do you say?', options: [
        { id: 'practise', label: 'Practise in it', says: 'Five pairs of boots in a row outside. The first cut makes a sound in there that the yard never gave them, and all five stop to listen to where it went. Shang stands in the door with the broom. He has no idea where to put it.' },
        { id: 'supper', label: 'Have supper in it', says: 'Before anybody has answered, Qiao Man has gone and fetched the table, by herself. Smith Ke takes the last of the forty jars from its shelf, and looks at Shang, and breaks the seal. They all lean over. It is vinegar. It goes very well with the dumplings.' },
        { id: 'keep', label: 'Keep it for whoever may come', says: 'Shang nods. He was afraid that you would say so, and he was afraid that you would not. In the morning there are six brooms by the door instead of one. It is done in no time, and they stand about in there and talk for an hour.' },
      ] },
    ],
  },
  {
    id: id('unswornHouse', 'form'), title: 'The third row of boards', land: LAND, gives: { insight: 'sword', art: 'cat_jian_returningSwallowSword' }, when: { realm: 2, done: [id('unswornHouse', 'hall'), id('unswornHouse', 'who')] },
    asks: ['“I may not teach you,” says Teacher Shang. “I have never been sworn, so I have nothing to teach. I practise in the hall after breakfast, with my back to the door. I am a little deaf. I do not know who may be standing there.”'],
    parts: [
      { is: 'marks', says: 'He goes along the third row of boards. Watch his feet from the door.', inOrder: true, marks: [
        at('go', 'He goes out as a swallow does, low, and as if he had thought of something.'),
        at('turn', 'There is no turn. He is going the other way, and you missed it. He coughs, goes back, and does that part again, more slowly, for nobody.', 12),
        at('home', 'The blade comes home under his own arm. He looks surprised that there is room.', 12),
      ], spoilt: { left: 'You went out for a moment. In the hall somebody deaf said, rather loudly, that he would start again from the beginning.' } },
      { is: 'marks', nextDay: true, says: 'He has left the door open, and gone to see to the garden. Now you.', inOrder: true, within: 30, marks: marks('go', 'turn', 'home'), spoilt: { strayed: 'That was the fourth row. The boards there are smooth. Try the ones with a hollow in them.' } },
    ],
    end: 'The boards give a little at three places. Somebody went this way, long before there was anybody to practise with, at night probably, and in socks. In the garden Shang tells the beans that this was not at all bad.',
  },

  // ---- The Rope-Basket Library
  {
    id: id('ropeBasketLibrary', 'first'), title: 'Stones for Beginners', land: LAND,
    asks: ['Scholar Kang lends one book at a time, and when it comes back he asks one question. The first is always the same book: Stones for Beginners. The goat has read the corners.'],
    parts: [
      { is: 'marks', says: 'Sit down somewhere and read it.', inOrder: true, marks: [
        at('page1', '“A stone is what is left when everything has been taken away from a mountain that could be.”'),
        at('page2', '“It follows that a stone is not hard. It is finished. The reader will now see why the second kind of stone cannot float.” You turn back. There has been no first kind.', 10),
        at('page3', '“This is so plain that I shall not prove it.” Three pages have been proved in the margin, by several people, in different ways. They do not agree.', 10),
      ] },
      { is: 'choose', says: 'Kang takes back the book, looks to see whether it is dry, and asks his question. “Did you understand it?”', options: [
        { id: 'yes', label: 'Yes', says: '“Good,” he says. “What floats?” You open your mouth. The goat stops chewing. “That is where I am as well,” says Kang. “I have been there for thirty-six years. I should have said yes too, at your age.” He reaches up for another book.' },
        { id: 'most', label: 'Most of it', says: '“Which part?” he says, very quickly, and gets out paper. When it turns out to be the page numbers he writes that down too. He says that it is further than the last man got.' },
        { id: 'no', label: 'No', says: 'He sits down. He takes off his glasses and holds your sleeve for a moment. “No,” he says. “Nor did the man who wrote it. I have his letters.” Then he goes to the other shelf, the one behind the curtain.' },
      ] },
    ],
    end: 'You are given a second book. It is much thinner, and on the cover it says: Stones, by Somebody Less Sure.',
  },
  {
    id: id('ropeBasketLibrary', 'second'), title: 'By Somebody Less Sure', land: LAND, gives: { insight: 'stone' }, keep: 'a library slip with your name on it, and no date to be back', use: { is: 'show', to: 'cloudpiercer:undercliff.fei', says: 'Teacher Fei reads the slip, and then the place where the date ought to be. “There is no date on it,” he says. You say that there is not. He sits down on one of the small benches, with his knees up to his ears. “One can simply go on having it?” he says. “They do that?”' }, when: { done: [id('ropeBasketLibrary', 'first')] },
    asks: ['It has eleven pages. Kang says that it takes three days, and that he once knew a man who did it in an afternoon, and had to be given it again.'],
    parts: [
      { is: 'marks', says: 'Read as far as the string.', inOrder: true, marks: [{ id: 'seat' }, at('string', '“I have sat beside this one for a year,” it says, “and today I moved over, to give it room. I do not know why I tell you.”', 30)], spoilt: { left: 'You got up, and lost the place, and the goat has the string.' } },
      { is: 'marks', nextDay: true, says: 'Read on from the string.', inOrder: true, marks: [{ id: 'seat' }, at('blank', 'There are four pages with nothing on them. On the fifth it says: “It said nothing today either. I have left out the other days.”', 30)], spoilt: { left: 'You shut it to stretch your legs. It is a hard book to find your place in. You had better take the empty pages again.' } },
      { is: 'marks', nextDay: true, says: 'Read the last page. It wants to be read outside, with your back against the rock.', marks: [at('rock', '“It is warm on the side where I sit. I thought at first that this was the sun.”', 30)] },
    ],
    end: 'That is the last line. You stay where you are for a while, and then you move over a little.',
  },
  {
    id: id('ropeBasketLibrary', 'marks'), title: 'A nick on the spine', land: LAND, when: { done: [id('ropeBasketLibrary', 'second')] },
    asks: ['The Fallen Sect marked its books, and the list of the marks is lost. Some of its books have ended up here, sold by miners by the weight. Kang does not know which. You have seen things in the Broken Halls. He would be glad of your eyes.'],
    parts: [
      { is: 'marks', says: 'Look along the shelves for books that belonged together.', marks: [
        at('shelf1', 'One Hundred Cuts. There is a nick in the spine, thin and very straight. It has been made with a sword, and by somebody showing off.'),
        at('shelf2', 'On Falling, with a nick. And On Falling Properly, with two. So it is one for a pupil, and two for whoever has passed.'),
        at('shelf3', 'A Cook’s Year: one nick. The corner of every page is sticky. In the back somebody has worked out how much vinegar sixty people need in ten years. It is not much.'),
        at('shelf4', 'This has no nick, only a ring burnt into the spine, and inside it a note: “Not to be lent. Not to be asked about.” It is a book of songs.'),
      ] },
      { is: 'choose', says: 'Four books on the table, and Kang with his hand flat on top of them. “They are not mine, then,” he says. “Whose are they?”', options: [
        { id: 'unsworn', label: 'Unsworn House has six people’s books', says: 'He packs them himself, in his own scarf, with a slip in each. Where the date to be back should be he has written: “When you like.”' },
        { id: 'stay', label: 'They are safe and dry here', says: '“They are,” he says. He gives the four a shelf to themselves, moves the goat’s blanket to the other end of the house, and puts up a card: “Left with us.”' },
        { id: 'lend', label: 'Whoever asks for them', says: 'He thinks about that with his eyes shut. Then he takes the one with the ring, crosses out the note, and lends it to you on the spot. You are to bring it back when you can sing one.' },
      ] },
    ],
  },

  // ---- The Shrine to Whoever Is Next
  {
    id: id('shrineToWhoeverIsNext', 'box'), title: 'Take one and leave one', land: LAND, gives: { item: 'lotus_seed_cake' },
    asks: ['There is a box in the shrine, with a lid that sticks. On the lid is written: “For whoever is next. Then it is your turn.”'],
    parts: [
      { is: 'marks', says: 'See what is in it.', marks: [at('box', 'A pair of socks, darned at both heels, and a note: “They were too big for me. The road down is worse than the road up. Nobody tells you.” They fit.')] },
      { is: 'give', says: 'Now it is your turn. What do you leave?', gives: [[{ itemId: 'steamed_spirit_rice', qty: 1 }], [{ itemId: 'minor_healing_pill', qty: 1 }], [{ itemId: 'rabbit_fur', qty: 2 }], [{ itemId: 'spirit_thread', qty: 1 }], [{ itemId: 'bamboo_arrow', qty: 5 }]] },
      { is: 'marks', nextDay: true, says: 'Come by again another day, and lift the lid.', marks: [at('box', 'It is gone. In its place is a wooden spoon with a bite out of it. “Very good spoon,” says the note. “I was in a hurry.” You put it back for whoever is next.')] },
      { is: 'marks', nextDay: true, says: 'And once more.', inOrder: true, marks: [at('box', 'What you left is back. Somebody has mended the corner of it, which you had hoped would not be noticed, and tied it up with better string. “I had one,” says the note. “Now it is a pair with mine.”'), { id: 'leaf' }] },
    ],
    end: 'Beside it lies a cake in a leaf, and that has your name on it. You did not leave your name. You lift the lid again, to see whether you could have been seen.',
  },
  {
    id: id('shrineToWhoeverIsNext', 'rack'), title: 'Who keeps the rack', land: LAND, when: { hours: [15, 20] },
    asks: ['Sticks for the Seafoot road stand in a rack beside the shrine, in order of length. Whoever walks down takes one, and whoever has walked up leaves one, all day long. The shrine has no keeper, and you have never seen the rack untidy. Sit on the bench, and find out who does it.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'bench' },
      at('carter', 'A carter comes up, and drops his stick in anywhere. He walks ten steps, stops, comes back, and changes it with the one beside it.', 20),
      at('girl', 'A girl takes the smallest for her brother. She pushes the rest along, so that there should not be a gap.', 20),
      at('officer', 'A soldier with a great deal on his chest looks up and down the road. He takes out a handkerchief and wipes all the handles.', 20),
      at('dusk', 'It gets dark. The road is empty, and nobody else is going to come.', 20),
    ], spoilt: { left: 'You went to stretch your legs, and when you looked round, one of the sticks had been turned to face the front. You will have to sit down again and pay attention.' } }],
    end: 'So nobody does it. You get up to go. The third one from the left is standing a little proud of the others, and you are thirty steps down the road before you notice that you have seen to it.',
  },

  // ---- The Well Digger's House
  {
    id: id('wellDiggersHouse', 'windlass'), title: 'A turn on the windlass', land: LAND, pay: { stones: 8 }, again: true, when: { hours: [6, 18] },
    asks: ['Ma is at the bottom of the ninth well, cleaning it out. He says that one should not leave a hole in a state. What he digs comes up in a basket, and somebody has to turn the handle. The mule used to. The mule has formed an opinion about this well.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'basket', marks: [
      at('first', 'Yellow clay, and dry. From far below a voice asks whether it is wet.'),
      at('second', 'Gravel. “What about that one?” says the well.'),
      at('third', 'This one weighs nothing, and there is a lunch bowl in it. It has been washed with sand. That is Ma’s idea of a hint.'),
      at('heap', 'You tip it all out on the ninth heap. You can see from here that he has got better at heaps.'),
    ], spoilt: { ran: 'The handle got away from you. It went round and round by itself, and then a voice said, with great patience, “That was my hat.”' } }],
    end: 'He comes up last, with one foot in the basket and his eyes shut against the light. “Nine is not so many,” he says. “My father was at fourteen before he moved house.”',
    later: {
      asks: ['Ma is down the ninth again. It only wants a little tidying, he says, and he has said so before. The mule has seen you coming, and is looking the other way.'],
      ends: [
        '“Is it dry?” Hou Xiulan calls from the house. “Beautifully,” calls Ma.',
        'He comes up last, blinking, with a stone in his hand that he thinks rather handsome. There is a row of them on the kitchen sill.',
        'He climbs out, beats his hat on his knee, and looks down to where he has been. “You could eat off that,” he says.',
      ],
    },
  },
  {
    id: id('wellDiggersHouse', 'ninth'), title: 'The bottom of the ninth', land: LAND, gives: { insight: 'earth' }, when: { done: [id('wellDiggersHouse', 'windlass')] },
    asks: ['“There is water,” says Ma. “I can hear it from down there. I can hear it so well that I have been wrong nine times.” He gives you the end of the rope. Perhaps it wants somebody who has not made up his mind.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('floor', 'The sky is a coin, a long way up. Somebody leans over the edge of it to see whether you have arrived.'),
      at('still', 'At first there is only you: your blood, your collar, a pebble making up its mind.', 40),
      at('steps', 'Then you can hear the house. That is Hou Xiulan, going out with the washing. That is the mule. He crosses the yard, and stops where he always stops.', 30),
      at('under', 'And under the mule, something that is not footsteps goes on after he has stopped.', 30),
    ], spoilt: { left: 'You pulled on the rope, and up you went. It was your own stomach, most likely. Go down again when you are ready to listen to something else.' } }],
    end: 'You climb out. Ma asks you which way, and you point across the yard, and he looks where you are pointing. It is his own back door. “No,” he says. “That is where we live.”',
  },
  {
    id: id('wellDiggersHouse', 'tenth'), title: 'Where the tenth goes', land: LAND, keep: 'your name on the rim of a well that works', use: { is: 'opens', at: `${LAND}:wellDiggersHouse.holes`, says: 'Ma steps back from the rope of the tenth. Anybody with a name on the rim lets down the bucket for himself. Nobody had told you so, since nobody had thought that it wanted saying. You let it down, and it hits something.' }, when: { done: [id('wellDiggersHouse', 'ninth')] },
    asks: ['Ma has a hazel stick, a father, a grandfather and a system. In all these years the only person he has not asked is his wife, because she has never said that she minded.'],
    parts: [
      { is: 'marks', says: 'So go round and ask everybody.', marks: [
        at('ma', '“By the thorn,” says Ma. “It leans. Or else on the slope. Water likes a slope.” He has said that about the other nine. He told you so himself.'),
        at('hou', '“I hang the washing by the back door,” says Hou Xiulan. “The left-hand end of the line never dries. I have told him that. I said it was a nuisance. I did not say it was a well.”'),
        at('mule', 'The mule is asleep on his feet, at the left-hand end of the line. The whole yard is baking. The ground under him is cool, when you put your hand on it.'),
      ] },
      { is: 'solve', says: 'Show him where the stake goes in, and then at which end.', turns: [{ id: 'thorn', label: 'By the thorn' }, { id: 'slope', label: 'On the slope' }, { id: 'line', label: 'Under the washing line' }, { id: 'right', label: 'The right-hand end' }, { id: 'left', label: 'The left-hand end' }], right: ['line', 'left'], wrong: 'The stake goes in as far as your thumb, and rings. Ma says hopefully that it is a good sort of dry. Behind him his wife shakes out a sheet.' },
      { is: 'marks', nextDay: true, says: 'The washing has been moved. Dig.', holding: 'basket', inOrder: true, marks: [at('clay', 'Yellow clay. Ma is whistling, in the way of somebody who has decided not to hope.'), at('grey', 'Grey clay. He has stopped whistling.'), at('dark', 'The next basket is heavier than it ought to be, and it leaves a line of drops across the yard. The mule follows them with his nose.')] },
      { is: 'marks', nextDay: true, says: 'It has had a night to fill.', inOrder: true, marks: [at('cup', 'Ma lets down the bucket, and it does not knock. He brings it up and gives the first cup to his wife. She drinks half, and looks at the sheets. “So it was a nuisance and a well,” she says.'), { id: 'rim' }] },
    ],
    end: 'He cuts the names into the rim that evening: hers, the mule’s and yours. It takes him until dark. He has never had to write hers before, and he wants to be told twice how it goes.',
  },

  // ---- The Back Practice Court
  {
    id: id('backPracticeCourt', 'wall'), title: 'What the novices scratched', land: LAND, when: { realm: 1 },
    asks: ['The novices of the Fallen Sect were sent here to be bad at things where nobody could see. Along the back of the court runs a wall as long as a street, and they wrote down on it how it went.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('low', '“Sentinel 40, me 0.” “Sentinel 40, me 0.” “Sentinel 40, me 1. It slipped.”'),
      at('rules', '“If you cry, go behind the third rack. Everybody does. There is a cushion.”'),
      at('master', 'High up, in neat letters: “Whoever wrote that I cannot see this wall is mistaken. The cushion was my idea.”'),
      at('pei', '“Pei 11.” “Pei 14.” “Pei 17, and it bowed first.” They go along at the height of one shoulder, and it is a shoulder that is growing.'),
      at('last', '“Pei 19, Sentinel 20. Off to fetch vinegar. I shall have you when I get back.”'),
    ] }],
    end: 'After that there is only wall, a long way of it, and nothing on it. The two sentinels stand at the edge of the court. One of them has turned its head towards the road from the sea.',
  },
  {
    id: id('backPracticeCourt', 'low'), title: 'At the lowest grade', land: LAND, again: true, gives: { body: true }, when: { realm: 1, done: [id('backPracticeCourt', 'wall')] },
    asks: ['Bow, and hold up as many fingers as you would like to be hurt. It begins at one. They stop when you bow again. That is the whole of the rules, and it has been scratched on the wall with a ring round it.'],
    parts: [{ is: 'marks', inOrder: true, within: 60, marks: marks('bow', 'high', 'low', 'back', 'over', 'bowOut'), spoilt: { fell: 'You are looking at the sky. A stone hand comes into it, open, and waits until you have taken hold.', left: 'You walked off without bowing. It has come after you, very politely, as far as the edge of the court. It will not count that one.' } }],
    end: 'It bows. There is moss in the joint of its neck, and it creaks, and holds the bow until you have got your breath. You go and scratch your score on the wall. Nobody would know if you put one more. You do not.',
  },
  {
    id: id('backPracticeCourt', 'high'), title: 'Pei 19, Sentinel 20', land: LAND, when: { realm: 3, done: [id('backPracticeCourt', 'low')] },
    asks: ['You hold up both hands, with all the fingers. The two sentinels look at each other. The one with the moss walks to the wall, puts a stone finger under the last score that Pei wrote, and stays there. It has been keeping its place in the game.'],
    parts: [
      { is: 'marks', says: 'There is one stroke still to be made, and it is Pei’s. Make it for him.', inOrder: true, within: 40, marks: marks('bow', 'rush', 'under', 'turn', 'reach', 'strike'), spoilt: { fell: 'That would have made it twenty-one to nineteen. It shakes its head, goes back to where it was standing, and forgets it.' } },
      { is: 'choose', says: 'It stands with your blade against its chest, and waits. What do you scratch on the wall?', options: [
        { id: 'pei', label: 'Pei 20', says: 'It is the tidiest thing on the wall. The sentinel reads it, from the first stroke to the last, and then goes and stands facing the court, like the other one.' },
        { id: 'both', label: 'Pei 19, and a friend 1', says: 'It looks longest at the word in the middle. Then it takes the nail out of your fingers and scratches a line under the whole of it, as deep as a hinge.' },
        { id: 'nothing', label: 'Nothing. He was coming back for it', says: 'You hand it the nail. It puts it back on its ledge. When you leave it has turned its head to the sea road again, and it does not look sorry.' },
      ] },
    ],
  },

  // ---- The Wood That Lies Down
  {
    id: id('woodThatLiesDown', 'trunks'), title: 'End to end', land: LAND, again: true, gives: { body: true }, when: { hours: [7, 19] },
    asks: ['The pines lie flat, all one way, for two hundred paces, and they are green at the far end. The children of Hornfold run it from the roots to the tips. “You must not touch the ground,” says Dundun. “The ground is soup.” “It was lava,” says Xiuxiu. “It is soup on days when there is soup.”'],
    parts: [{ is: 'marks', inOrder: true, within: 60, marks: marks('roots', 'fork', 'twins', 'gap', 'bent', 'tips'), spoilt: { fell: 'Soup. All five of them stop and make the noise of somebody drowning in it. It is done very well, and takes a while.' } }],
    end: 'The trunks get thinner and begin to give, and by the end the wood is throwing you forward and you need only agree. “You have to fall in front of yourself,” says Quezi, who is seven. “And then be there.”',
    later: {
      asks: ['“It is still soup,” says Dundun, “but today it has things in it. You must not touch it.”'],
      ends: [
        'Quezi was there first. She says that she has been there since yesterday.',
        'Mantou comes in last, and tells each of you what you looked like from behind.',
        'Somebody’s shoe has come off, and lies on the ground beside the trunk. It is agreed that it has drowned.',
      ],
    },
  },
  {
    id: id('woodThatLiesDown', 'upright'), title: 'The one that stands up', land: LAND, when: { hours: [7, 19], done: [id('woodThatLiesDown', 'trunks')] },
    asks: ['There is one pine in the wood that grows straight up, taller than a house. Ask the children about it, and they all begin at once to show you something in the other direction.'],
    parts: [
      { is: 'marks', says: 'Go and look for yourself.', inOrder: true, marks: [
        at('west', 'A wall of loose stones stands on the windy side of it, bent round like an arm. The wind goes over the top and comes down a good way behind the tree.'),
        at('foot', 'The stones at the bottom are huge, and black with moss. No child could have moved them. It must have been children all the same: there is a hopping game scratched into the lowest.'),
        at('top', 'Higher up they get smaller and cleaner. The top row is about the size of a bun. One is still wet with mud, and has a thumb in it.'),
      ] },
      { is: 'choose', says: 'Five children have come up behind you, and none of them says anything. That has not happened before.', options: [
        { id: 'why', label: 'Ask what it is for', says: '“You cannot hang a swing on the others,” says Goudan. The rest of them look at him. It was a secret for about three hundred years.' },
        { id: 'stone', label: 'Ask whether you may add a stone', says: 'They talk it over behind the tree. It is allowed. But the grown-ups go at the bottom, says Xiuxiu, that is how it is done, so first you will have to lift it all up. They show you where to hold.' },
        { id: 'quiet', label: 'Say what a fine wall for sheep', says: '“Yes,” says Mantou, much too loudly. “It is for the sheep.” They bring you back to the path, one at each hand and one behind. That night there is a pine cone in your pocket. It grew straight.' },
      ] },
    ],
  },

  // ---- The West Door
  {
    id: id('westDoor', 'posts'), title: 'What the posts hold', land: LAND, when: { realm: 3 },
    asks: ['Twelve door-posts stand in a ring round nothing at all, and the wind comes out of the middle. It does not come through the ring from the other side. You have walked round and tried. For three hundred years people have said that the wind on Kunlun comes from the west. It comes from here.'],
    parts: [{ is: 'marks', marks: [
      at('east', 'On the east side the posts are worn as thin as a wrist. It all goes out this way. The one in the middle has a hare cut in it, almost gone: the hour of sunrise.'),
      at('north', 'A rat, for midnight. There is frost on it at noon. The wind goes by this one on its way, and pulls at it.'),
      at('south', 'A horse, for midday. The stone is warm, but it is pulled at just the same.'),
      at('west', 'A cock, for sunset. This one is as sharp as new. Behind it a hollow is worn in the ground, as if somebody had stood here holding a door for a guest, and then been called away.'),
      at('chalk', 'A chalk line runs from post to post, and stops at the ninth. Beside it: “Do not finish this. I was wrong about the fourth. If you think that I was wrong about the fifth, sit down until it passes. Geng Wuyou.”'),
    ] }],
    end: 'So it is a door, and it was made to be opened. Nobody built it badly, and nobody broke it. It has only been left.',
  },
  {
    id: id('westDoor', 'breath'), title: 'Shut it for one breath', land: LAND, gives: { insight: 'formation' }, keep: 'one minute in which no bell on Kunlun moved', use: { is: 'show', to: 'soulValley:ninefoldArrayField.geng', says: 'Geng Wuyou sits back on his heels. “How long?” he says. You tell him. “I had it for two breaths, and then I was on the grass.” He asks about the bells. “All of them?” he says. “As far as the sea?” He rubs out something that he had just drawn, and looks delighted.' }, when: { realm: 3, done: [id('westDoor', 'posts')] },
    asks: ['On the back of the chalk note is a second one. “It is shut as a farmer shuts a house. First the side that everything is flying out of. Then the cold side, before the warm one. Last the side you mean to sit on yourself. It will hold for as long as you do not breathe out. Do not ask me how I know.” For a name there is a small man under it, drawn upside down.'],
    parts: [
      { is: 'solve', says: 'Lay a hand on the posts, one after another.', turns: [{ id: 'rat', label: 'The rat, in the north' }, { id: 'horse', label: 'The horse, in the south' }, { id: 'cock', label: 'The cock, in the west' }, { id: 'hare', label: 'The hare, in the east' }], right: ['hare', 'rat', 'horse', 'cock'], wrong: 'It slams. You are sitting on the grass a good way off with your sleeves inside out. The grass has a dent in it already, of about the size of Geng Wuyou.' },
      { is: 'marks', says: 'Breathe in, and hold it.', inOrder: true, marks: [
        { id: 'middle' },
        at('grass', 'The grass stands up. It does not seem to know what to do next.', 8),
        at('bells', 'You had stopped hearing the bells of the dead sect long ago. Now you hear them stop: the near ones first, and then the far ones, all the way to the sea.', 8),
        { id: 'out', after: 6 },
      ], spoilt: { breath: 'You breathed out, and so did it. Take another one, and lay your hand on the cock again.' } },
    ],
    end: 'A dog barks on the other side of the mountain. Somewhere a man is shouting at somebody beside him, and hears himself, and stops. Then you have to breathe.',
  },
  {
    id: id('westDoor', 'good'), title: 'Shut it for good', land: LAND, when: { realm: 3, done: [id('westDoor', 'breath'), id('woodThatLiesDown', 'trunks')] },
    asks: ['One more hand on each post, in the same order, and it would stay shut. You know how. Kunlun would have still air for the first time in three hundred years. You could do it before supper.'],
    parts: [
      { is: 'marks', says: 'Shut it for another breath first, and this time listen to the rest.', inOrder: true, marks: [
        at('wood', 'Something groans in the east. It is a whole wood that has been lying down for three hundred years, and it is trying to remember how one gets up.'),
        at('rams', 'On the ledges rams are falling over. They have leaned on it since the day that they were born, and so did their mothers.'),
        at('halls', 'Then comes a crack from the ruins, and another. There are walls there that have nothing to hold them up but what has been pushing at them.'),
      ] },
      { is: 'choose', says: 'You breathe out, and it all leans back into place. What do you do about the door?', options: [
        { id: 'leave', label: 'Leave it as it is', says: 'You dust off your hands. The wind takes your hat. That evening, when you have climbed down out of it at last, you stand on level ground, in the quiet, and fall over to the west.' },
        { id: 'less', label: 'Leave it open a hand less', says: 'By evening seven hermits have come down from five huts to ask who has done that. They cannot sleep. They can hear each other. You put it back, and they thank you separately.' },
        { id: 'shut', label: 'Shut it all the same', says: 'Your hand is on the last post. There is chalk on the back of it, very small, where only somebody in your place would ever see it. “I know,” it says. “I stood here as well. Come away.” It takes you some time, but you do.' },
      ] },
    ],
  },

  // ---- The Struck Table
  {
    id: id('struckTable', 'fourteen'), title: 'How the fourteen stood', land: LAND, gives: { insight: 'lightning' }, when: { realm: 3, sky: ['clear'] },
    asks: ['Here generations came out to meet their tribulation. The ground has been struck so often that it is glass. Fourteen of them left their footprints in it, and one can still see how each of them stood.'],
    parts: [
      { is: 'marks', says: 'Look at how they stood.', marks: [
        at('first', 'Heels together, toes even. They stood as one does to be measured for a coat.'),
        at('fourth', 'Only the toes. This one was leaning forward, and could hardly wait.'),
        at('seventh', 'Two knees and two hands. In front of them the glass is cloudy, in a patch as big as a face.'),
        at('ninth', 'One foot. The other was in the air. They had thought of something.'),
        at('last', 'The fourteenth faces away from all the others, towards the rock where the path comes up. Whoever this was had turned round to look at somebody.'),
      ] },
      { is: 'marks', says: 'There is no cloud today. Find a pair that fits, and stand in it.', inOrder: true, marks: [{ id: 'stand' }, at('hum', 'It is still in there. It comes up through your soles, very low down, like a voice from the next house.', 40)], spoilt: { left: 'You stepped out of them. The hum goes on for a moment without you, and then it waits.' } },
    ],
    end: 'None of them stood well. You step out and look back, and there you were: one foot turned in, as you always have it.',
  },
  {
    id: id('struckTable', 'clouds'), title: 'Gone before the clouds', land: LAND, pay: { itemId: 'calm_qi_pill' }, again: true, when: { realm: 3, sky: ['snow'] },
    asks: ['Zuo Niang sells pills for the nerves at the edge of the glass on every fine day, and on no other. When the clouds come over she packs, and she does it fast. Today she is late. “Take the other end,” she says.'],
    parts: [{ is: 'marks', inOrder: true, within: 80, holding: 'crate', marks: marks('stall', 'box', 'rock', 'path'), spoilt: { down: 'You have put it down on the glass, and it is humming. She picks up her end again, and looks at you until you have picked up yours.' } }],
    end: 'Down on the path she stops, and counts her pills. There is one too few. There always is. She leaves it on the rock before she goes, under a cup, for whoever comes up in a hurry without any. “I must have dropped it,” she says.',
    later: {
      asks: ['The clouds are over the table. Zuo Niang has a bottle in every pocket, and half the stall is down. “The other end,” she says.'],
      ends: [
        'Down on the path she counts. One too few. She looks at you, to see whether you are going to say anything.',
        'Behind you the wind gets hold of the cup on the rock, and rattles it. “I put a stone on it,” says Zuo Niang.',
        '“Hand,” says Zuo Niang, at the bottom. You hold it out, flat. She looks at it, and puts away the bottle that she had ready.',
      ],
    },
  },

  // ---- The Sealed Abode
  {
    id: id('sealedAbode', 'tea'), title: 'One cup', land: LAND, when: { realm: 3 },
    asks: ['A court on top of a cliff, with no road to it. It has been swept. On a stone table is one cup of tea, and it is hot. You call, as one does. It is a good echo, and very well brought up: it waits until you have finished.'],
    parts: [
      { is: 'marks', says: 'Look for whoever made it.', marks: [
        at('mat', 'One mat. It has been sat on for so long that the reeds have gone the other way.'),
        at('door', 'The door in the cliff has no handle on this side. It also has no dust.'),
        at('kettle', 'You cannot find a kettle, or a stove, or a hearth, or a leaf.'),
      ] },
      { is: 'choose', says: 'When you come back to the table the cup is still steaming, and has been turned so that the good side is towards you.', options: [
        { id: 'drink', label: 'Drink it', says: 'It is the kind of tea that one makes for oneself. You put down the cup. You look at the view for a moment, because it would be rude not to, and when you look back it is full.' },
        { id: 'leave', label: 'Leave it', says: 'You bow to the cup, for want of anybody else. You are halfway down the cliff when you smell it again. It has been put out on the edge, where the wind would bring it to you.' },
        { id: 'cover', label: 'Lay your hat over it, for the heat', says: 'You go down the mountain with a cold head. When you next come the hat is on a peg. There was no peg. The band has been mended.' },
      ] },
    ],
  },
  {
    id: id('sealedAbode', 'tidied'), title: 'What was tidied last', land: LAND, again: true, when: { realm: 3, done: [id('sealedAbode', 'tea')] },
    asks: ['Nothing in the court is ever out of place. But things that have only now been put away are not quite the same as things that have been away for some time. He cannot be far ahead of you.'],
    parts: [{ is: 'guess', says: 'What did he see to last?', tries: 2, wrong: 'You go and look closely at it. It has been done for hours. Behind you there is a very small click, as of something being put straight.', among: [
      { id: 'gravel', label: 'The gravel', tell: 'The gravel has been raked in long lines, up to the wall. They go across your own footprints, from when you came in.' },
      { id: 'lamp', label: 'The lamp', tell: 'A thread of smoke stands over the lamp. As you look it comes to an end.' },
      { id: 'broom', label: 'The broom', tell: 'The broom hangs on its nail. It is swinging, by about the width of a straw.' },
      { id: 'mat', label: 'The mat', tell: 'The reeds of the mat are standing up again one at a time.' },
      { id: 'cloth', label: 'The tea cloth', tell: 'A drop is hanging from the corner of the tea cloth. It falls. There is no second one, and no wet place under it.' },
      { id: 'hats', label: 'The shelf for hats', tell: 'The shelf for hats has been wiped. The damp is going off it from the left, and has a hand’s breadth still to go.' },
    ] }],
    end: 'You say so, aloud. Behind the door in the cliff somebody puts something down, very carefully, and then does not move.',
    later: {
      ends: [
        'You say so, aloud. When you turn to go, your hat has been put straight. You were wearing it.',
        'You say so, aloud. There is one more line in the gravel than there was, and it stops just behind you.',
        'You say so, aloud. Somewhere behind the rock somebody sneezes, and is very quiet after that.',
      ],
    },
  },
  {
    id: id('sealedAbode', 'second'), title: 'A second cup', land: LAND, keep: 'your own cup, kept on his table', use: { is: 'opens', at: `${LAND}:sealedAbode.court`, says: 'This time you rinse your cup yourself, and look for the place where it goes. There is a nail for it, by the lamp, and the nail is new. On the shelf for hats a space has been marked off in charcoal, very lightly: so wide, and so high.' }, when: { realm: 3, done: [id('sealedAbode', 'tidied')] },
    asks: ['There is one table, one mat and one cup. It is all very well thought out, and it leaves nothing for a guest to do but stand. You might bring something that a cup can be made of.'],
    parts: [
      { is: 'give', says: 'What do you leave on the table?', gives: [[{ itemId: 'spirit_jade', qty: 1 }], [{ itemId: 'purple_bamboo', qty: 1 }], [{ itemId: 'copper_ingot', qty: 1 }], [{ itemId: 'peach_wood', qty: 2 }]] },
      { is: 'marks', nextDay: true, says: 'Go up and see.', marks: [at('table', 'It is where you put it. A line has been drawn round it in charcoal, very lightly: so wide, and so high. There is a question mark beside the handle.')] },
      { is: 'marks', nextDay: true, says: 'Go up again.', inOrder: true, marks: [at('table', 'Two cups, and both of them hot. Yours has a handle.'), at('sit', 'There is a second mat, a new one. It pricks. You sit on it and look at the view, and so, it may be, do two of you.', 40)], spoilt: { left: 'You turned round to look. Of course you did. The steam goes on rising from both the cups. Sit down again, and look at the view.' } },
    ],
    end: 'Nobody says anything. When you have finished, both of the cups are empty.',
  },

  // ---- The Night Winch
  {
    id: id('nightWinch', 'load'), title: 'In with the ore', land: LAND, when: { realm: 2, hours: [21, 4] },
    asks: ['Ramstone owes its dues in ore, and it is always short, and nobody can say where the rest goes. Behind a shed on the northern rim stands a winch that is on no plan. A crate waits beside it with the lid half on.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('crate', 'You lie down on the ore. It is every bit as comfortable as it sounds.'),
      at('lift', '“This one is heavier than the last one,” says a voice. “You are older than you were for the last one,” says another. The lid is nailed down with two nails out of four. They are saving nails.', 15),
      at('over', 'Then there is nothing under you but the crate, and nothing under the crate. One of the porters says a prayer as he pushes. It is for the rope.', 15),
      at('stream', 'Water, and a cold like a cellar’s. Two boats go off with the ore under straw. Somebody is fishing here in the pitch dark, and says good evening to them, and they pretend that they are not there.', 20),
      { id: 'lid' },
    ], spoilt: { seen: 'The lid goes up, and there are nine faces round it. You are given a cup of something hot and shown to the road. They are not very good at this.', breath: 'You sneezed. It is the straw. “Bless you,” says the crate behind yours, or somebody leaning on it. You had better get out.' } }],
    end: 'In the lid is a paper for the boatmen. It is an account, and a tidy one. So much ore went over the edge, and it came to so much rice, eleven blankets, and a doctor for the lower huts. At the foot it says: “Short this month: us.”',
  },
  {
    id: id('nightWinch', 'choose'), title: 'Whose account it is', land: LAND, when: { realm: 2, hours: [21, 4], done: [id('nightWinch', 'load')] },
    keep: { report: 'a letter of thanks from Ramstone, with the seal on straight', blame: 'a tally stick with ten names, one of them yours', cut: 'a hand’s length of winch rope' }, use: { report: { is: 'show', to: 'cloudpiercer:lowcloudLanding.xi', says: 'Officer Xi reads it to the end, and then he reads the seal. “A real one,” he says. “Nine of them. At night, with a winch.” He puts it down, and has to pick it up again. “And let off with working,” he says. “Oh, that is good. I should never have known what to do with nine.”' }, blame: { is: 'show', to: `${LAND}:nightWinch.gou`, says: 'Gou San holds the stick up against the doorpost, where there are nine cuts for nine bowls. He takes out his knife and makes one more. “Ten,” he says. “I cannot have somebody eating out of the ladle every night until it is paid off. I shall have to buy a bowl.”' }, cut: { is: 'opens', at: 'blackwindMarsh:ferrymensRopeShrine.ropes', says: 'You tie it to the end of the last rope, as the ferrymen do with theirs. It has never crossed over anything. It only went down, and came up heavy. When you let go of it, it hangs as straight as the others do.' } },
    asks: ['“It is not stealing,” says Boss Nie. “It is only paying in a different order.” He has the lamp behind him, so that you cannot see his face, but his ears are red. The man with the ledger is Zhuo Xiaowu. His brother keeps the tally at Ramstone, and lies awake over it.'],
    parts: [
      { is: 'marks', says: 'Hear the other two before you say anything.', marks: [
        at('zhuo', '“He thinks that he cannot add,” says Zhuo Xiaowu. “My own brother. He does it again every night, and it is always short. I hear him through the wall. Every morning I have nearly told him.”'),
        at('fang', '“If the dues are not paid in full Ramstone loses its licence to dig,” says Little Fang. “Then it is not eleven blankets. Then it is everybody.” He is holding on to the shed. He does not care for the edge.'),
      ] },
      { is: 'choose', says: 'Nine of them, a winch, and half a load. Nobody has thought of stopping you from leaving.', options: [
        { id: 'report', label: 'Report it to Ramstone', says: 'The foreman reads the account twice, and then goes through the lower huts with a lamp and counts blankets. The nine are let off with working. They are the night shift now, on the same winch, for wages, and Ramstone pays its own doctor. Nobody at the winch looks up when you come.' },
        { id: 'blame', label: 'Take a share of the blame', says: 'You go to Ramstone with them, ten in a row. It is hard to shout at ten people. The dues are to be made good out of everybody’s wages, a little at a time, and yours. Zhuo’s brother adds it up there and then, and it comes out, and he puts his head down on the table.' },
        { id: 'cut', label: 'Cut the rope while it is empty', says: 'It goes over the edge without a sound, and a good while later there is one. They look at it. They look at you. “Well, that is that decided,” says Little Fang, and lets go of the shed. By the new moon there is another rope. It is thinner, and only goes down for blankets.' },
      ] },
    ],
  },
  {
    id: id('nightWinch', 'lookout'), title: 'Eyes for Nearsighted Hao', land: LAND, again: true, pay: { stones: 12 }, when: { realm: 2, hours: [20, 4], done: [id('nightWinch', 'choose')] },
    asks: ['Hao is the lookout, since he sleeps badly. He sees as far as his own hand. “There are three posts along the rim, and I go round them every night,” he says. “On my hands and knees. With a sleeve to hold on to I could do it standing up. Not fast. And do not say ‘mind’. Say what.”'],
    parts: [{ is: 'marks', says: 'Lead him along the rim, from post to post. Walk, and keep to the path.', inOrder: true, marks: [
      at('post1', '“That is the first,” says Hao, and pats it. “It has a splinter on the north side.” It has.'),
      at('post2', 'The path is two feet wide here. You tell him so. “Two feet is plenty,” says Hao, and takes hold of your sleeve with both hands.'),
      at('post3', 'A stone goes over the edge. You both wait to hear it land. Then you go on.'),
      at('look', 'There is a light on the road. You tell him how it moves, and he tells you who it is.'),
    ], spoilt: {
      ran: 'Your sleeve came out of his hand. He is standing where you left him, with one foot out, feeling for the path. Fetch him, and begin again at the first post.',
      strayed: 'You took the short way, over the loose stones. “This is not the path,” says Hao, very politely. Back to the first post.',
    } }],
    end: 'Hao whistles down to it, softly, two notes. It is not the warning. It is for whoever is out there, so that they should know they have been seen. He began it in his first week, and has not told the others.',
    later: {
      asks: ['“There is a light on the road,” says Hao. “Or else there is something in my eye. Come round with me, and we shall see. You will.”'],
      ends: [
        'Hao whistles his two notes. Out in the dark somebody stops, and then goes on, a little faster.',
        'Hao whistles his two notes. “Was I facing the right way?” he says. You turn him round by the shoulders.',
        'Two notes. From behind the winch Little Fang whistles them back, out of tune. “He thinks that it is a song,” says Hao.',
      ],
    },
  },

  // ---- The Bone Shelf
  {
    id: id('boneShelf', 'carry'), title: 'Carry her with us', land: LAND, gives: { insight: 'death' }, when: { realm: 2, hours: [6, 12] },
    asks: ['An old woman of Hornfold has died, in her bed, with everybody there. She kept rams for seventy years. She asked for the birds, as her people do. Keeper Leng has come for her with a bier. It wants four, and there are three.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'bier', marks: [
      at('gate', '“We walk at the pace she walked at,” says Leng. It is brisk. At the gate the rams are standing in a row, and nobody has put them there.'),
      at('rise', 'Her son changes shoulders with you. “She will be cross,” he says. “She never could stand to be carried.”'),
      at('shelf', 'The rock is warm. Leng takes back the cloth and says her name, once, in the voice in which one says that somebody has come to see you. Then everybody goes and stands by the wall with their backs turned.'),
      at('edge', 'You sit down at the edge, and nobody talks. There is a sound of wings, and later on there is a different sound of wings.', 60),
      { id: 'up' },
    ], spoilt: { down: 'They all stop. One does not set her down on the way, says Leng quietly. She is not luggage. You go back as far as the gate, and take her up from there.' } }],
    end: 'When you look up they are over the ram ground already, six of them, going round. “There,” says her son. “That is higher than she ever got.” He has brought buns. She had said that he was to.',
  },
  {
    id: id('boneShelf', 'first'), title: 'Who goes down first', land: LAND, again: true, when: { realm: 2, hours: [7, 17], done: [id('boneShelf', 'carry')] },
    asks: ['Nobody on the Bone Shelf eats until one of them has gone down. There is no eldest, and they do not fight about it. Leng has watched them for twenty-six years, and has it right on most days. Today it is only an old ram. He asks you to say who.'],
    parts: [{ is: 'guess', says: 'Which of them will go down first?', tries: 2, wrong: 'The bird you named looks at you, and pulls its head in. Leng makes a mark in a small book. He has a page for guests.', among: [
      { id: 'magistrate', label: 'The Magistrate', tell: 'The Magistrate has walked twice round, with his hands behind him. He has heard both sides.' },
      { id: 'auntie', label: 'Auntie', tell: 'Auntie is looking hard at something else altogether. She has moved four steps nearer to it, sideways.' },
      { id: 'twins', label: 'The Twins', tell: 'The Twins have stopped quarrelling.' },
      { id: 'late', label: 'Late', tell: 'Late is here. He is out of breath, and nobody has begun, and he cannot believe his luck.' },
      { id: 'widow', label: 'The Widow', tell: 'The others have all looked round at the Widow. She lost her mate this spring. They have left a space.' },
    ] }],
    end: '“How did you see it?” says Leng. You tell him. He nods. “I used to think that it was hunger,” he says. “It is more like who gets up first from a table.”',
    later: {
      asks: ['Nobody has gone down yet. Leng has written a name in his small book, and has put his thumb over it. He looks at you.'],
      ends: [
        'Leng takes his thumb off the page. He had written the same one.',
        'Leng takes his thumb off the page. He had somebody else. He crosses it out, and puts you down in the margin, as the reason.',
        'The others go down after. Leng holds his sleeve out of the wind, and writes down who was second.',
      ],
    },
  },
  {
    id: id('boneShelf', 'whistle'), title: 'What was never eaten', land: LAND, when: { realm: 2, done: [id('boneShelf', 'carry')] },
    asks: ['The birds bring the bones to one heap, and Leng sorts them by size. They leave alone what was never alive. He keeps those things on a ledge: buckles, a tooth of silver, a comb. One of them bothers him.'],
    parts: [
      { is: 'marks', inOrder: true, says: 'Find out whose it was.', marks: [
        at('ledge', 'A herder’s whistle, of ram’s horn. The mouth of it is bitten nearly through. That is a child’s bite: whoever had it was given it before they had their second teeth, and never got another.'),
        at('heap', '“It came with Old Suo,” says Leng, “four winters ago. He was found out on the ram ground after the big snow. He had it in his hand, and not round his neck. So he was blowing it.”'),
        at('hornfold', 'In Hornfold everybody knows the Suo house. The door has been left on the latch, and there is a boy of nine on the step, who stands up. His mother is behind him. She has seen what you are holding.'),
      ] },
      { is: 'choose', says: 'They both have their hands out, and neither of them has noticed the other’s.', options: [
        { id: 'mother', label: 'Give it to her', says: 'She holds it against her front with both hands, the way one holds something that is asleep. After a while she bends down and shows the boy the place where his grandfather bit it. He puts his own teeth there. They fit.' },
        { id: 'boy', label: 'Give it to the boy', says: 'He looks up at his mother. She nods. He goes out behind the house with it, and for a long time there is no sound at all, and then there is a dreadful one. All over the village the old rams get up.' },
        { id: 'blow', label: 'Blow it once, first', says: 'Two notes. Down in the pen an old dog, who has not got up for anybody in four years, gets up. He comes the whole length of the street and stands looking past you, wagging, at where the sound came from.' },
      ] },
    ],
  },

  // ---- The Ram With the Medicine Bag
  {
    id: id('ramWithTheMedicineBag', 'round'), title: 'Walk the round', land: LAND, gives: { item: 'minor_healing_pill' }, when: { hours: [8, 13] },
    asks: ['A big old ram comes over the grass with a bag round his neck, at the same hour as yesterday. A herders’ doctor taught him the round. He does not stop for you. He does slow down a little, as one does to let somebody fall in beside.'],
    parts: [{ is: 'marks', inOrder: true, says: 'Go with him. Do not get in front.', marks: [
      at('hut', 'A hut you would have taken for a rock. A hand comes out, feels in the bag, takes a packet and puts in a coin. He has gone on before it is shut. It has a well behind it, if you should ever need one.'),
      at('halt', 'At the carters’ halt a man already has his boot off. The ram stands on the lee side of him, and stays exactly as long as a bandage takes.'),
      at('pit', 'He goes round this bit of grass, wide, and puts himself between you and it. You drop a pebble there. It is some time before you hear it.'),
      at('mound', 'The fourth is a long low mound with a stone at the head. Nobody is ill here. He stands beside it for as long as one visit takes, and then for as long as it takes to be told to come along.'),
      { id: 'bend' },
    ], spoilt: { ran: 'You went on ahead. He has stopped, and is looking at you as a doctor looks at somebody who has got out of bed. He goes back to the hut and starts again.' } }],
    end: 'At the last bend he puts his head down and moves the bag round to your side. There is one packet left in it. You had not said anything about your knee.',
  },
  {
    id: id('ramWithTheMedicineBag', 'bag'), title: 'Fill the bag', land: LAND, keep: 'a coin the ram would not take', use: { is: 'opens', at: `${LAND}:shrineToWhoeverIsNext.box`, says: 'You put the coin in the box. It has been refused once already, by somebody who knew what he was doing. It may only have been meant for whoever is next. In the little tin mirror you look like a person who has got rid of something.' }, when: { hours: [8, 13], done: [id('ramWithTheMedicineBag', 'round')] },
    asks: ['The herders keep the bag filled, a little each, and nobody has ever drawn up a list. Today it hangs rather flat. You take hold of the strap, and he lets you. He turns his head to see what you will do.'],
    parts: [
      { is: 'give', says: 'What goes in?', gives: [[{ itemId: 'minor_healing_pill', qty: 2 }], [{ itemId: 'jade_ginseng', qty: 1 }], [{ itemId: 'bloodvine', qty: 2 }], [{ itemId: 'spirit_grass', qty: 10 }]] },
      { is: 'marks', says: 'The strap has rubbed him. See to that as well, while you are here.', inOrder: true, marks: [at('strap', 'There is a doctor’s hand in the leather, worn in, just where yours goes. It was smaller than yours.'), { id: 'buckle' }] },
      { is: 'marks', nextDay: true, says: 'Meet him tomorrow, and see whether it has been any use.', marks: [at('bag', 'It is half empty, and full of coins. You try to put one more in, for the strap. He moves the bag to his other side.')] },
    ],
    end: 'He goes off over the grass at the pace of somebody who has other people to see. He walks more evenly.',
  },

  // ---- The Brine Spring
  {
    id: id('brineSpring', 'bench'), title: 'Where it is today', land: LAND, pay: { itemId: 'dew_lotus' }, again: true, when: { realm: 1, hours: [6, 18] },
    asks: ['Fresh water and salt come up side by side in the red meadow, and what is worth picking grows only where they mix. The place wanders, and the herbalist’s bench has to wander after it. A cup hangs from the bench on a string. Taste, and spit, and do not hurry, or you stir it up.'],
    parts: [
      { is: 'marks', says: 'Taste it at the salt end, then at the fresh end, and then find where the one turns into the other.', inOrder: true, holding: 'cup', marks: [
        at('saltEnd', 'It is salt here. A sea snail looks at you over the rim of the cup.'),
        at('freshEnd', 'Here it is fresh, and there is a small frog in it. You put back the frog.'),
        { id: 'where', after: 5, says: 'Salt. Fresh. Salt. Then a mouthful that cannot decide. You put your hat down on the place, and go for the bench.' },
      ], spoilt: { ran: 'You ran, and now all of it tastes of boots. Let it clear, and begin again at the salt end.' } },
      { is: 'marks', says: 'Now the bench. One end is heavier: that is the end with the knives.', holding: 'crate', inOrder: true, marks: marks('lift', 'plank', 'set'), spoilt: { down: 'It is sinking. It does that. Pull it out by the leg, and go back.' } },
    ],
    end: 'You wipe it down. The knives are in a roll underneath, from the left, in the order in which the herbalist will want them. By the time you have tied it up again there is a new spring, as wide as a cup, under one leg.',
    later: {
      ends: [
        'One leg is in the salt already. Going by the rims on it, that leg has the worst of it every time.',
        'When you come round to the other side of the bench there is a grey feather on it, still wet.',
        'It stands level for as long as it takes you to let go. You put a flat stone under one leg. There are three flat stones there already.',
      ],
    },
  },
  {
    id: id('brineSpring', 'hands'), title: 'A hand in each', land: LAND, gives: { insight: 'water' }, when: { realm: 1, done: [id('brineSpring', 'bench')] },
    asks: ['Kneel where the two waters come up, and put your left hand in the fresh one and your right hand in the salt. The cutters from Stoneshelf say that it is good for the skin. The herbalist says that it depends on whose.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'kneel' },
      at('fresh', 'The left hand is cold at once, and then it is only a hand.', 15),
      at('salt', 'The right hand is held up. The salt has put its shoulder under it. In every small cut you ever had on that hand somebody lights a lamp.', 20),
      at('between', 'They run together between your thumbs. You look for the line, and there is one, and it is never in the same place, and it is always there.', 40),
    ], spoilt: { left: 'You took them out to look at them. One is dry already, and the other has a white edge. The heron has not moved, and it has been at this for much longer.' } }],
    end: 'You lift them out. For the rest of that day the left one feels everything a little sooner, and the right one goes on remembering it.',
  },
];
