// DRAFTS: the second layer of the Thousand Isles, its villages with it (docs/world-plan/improve/HOW.md). Nothing of the game may
// import this file. What is done of each of the owner's entries is docs/world-plan/improve/record/thousandIsles.json.
import type { Ask } from '../types';
import type { More } from '../../works/types';

const L = 'thousandIsles';
const STEPS = `${L}:unlitSteps`, KEEL = `${L}:keelrest`, OAR = `${L}:houseOfTheQuietOar`, TOMB = `${L}:tideLockTomb`, ISLE = `${L}:isleWithNoName`;
const LAMP = `${L}:lampNobodyLit`, MARKET = `${L}:lashedMarket`, POSTS = `${L}:ninePosts`, WINGS = `${L}:tenThousandWings`, LUNG = `${L}:lung`;
const STAIR = `${L}:pearlStair`, SAILS = `${L}:schoolOfNineSails`, LATE = `${L}:lateBoat`;
const PEARL = `${L}:townPearlhaven`, GOLD = `${L}:townGoldsteps`, NETS = `${L}:townNetmend`, RING = `${L}:townLotusRing`;
const did = (task: string): Ask => ({ did: task });
const chose = (task: string, as: string): Ask => ({ chose: task, as });
const used = (task: string): Ask => ({ used: task });
const days = (met: string, n: number): Ask => ({ met, days: n });
const knows = (topic: string): Ask => ({ knows: topic });
const tier = (course: string, n: number): Ask => ({ course, tier: n });
const bond = (who: string, of: number): Ask => ({ bond: who, of });
const event = (id: string): Ask => ({ event: id });
const boats = (at: string): Ask => ({ stop: `${MARKET}.tail`, at });

export const MORE: More[] = [
  // ---- 435. The Unlit Steps
  {
    id: STEPS,
    people: {
      hei: {
        offers: [`${STEPS}.dark`],
        works: [{ is: 'ride', line: `${STEPS}.over2`, label: 'Ask to be taken along tonight', when: [did(`${STEPS}.over`)] }],
        lines: [{ when: [did(`${LAMP}.keeper`)], says: 'You have lit that lamp. Everybody can see where the reef is. Everybody can see where I am, too. No, no, leave it. We go round behind it now, on the dark side. It is longer, and nobody drowns.' }],
        asks: [{ id: 'soles', when: [{ lent: `${OAR}.felt` }], ask: 'Come down the steps in felt soles', says: 'She is looking straight at you, and jumps all the same. “Do not DO that,” says Skipper Hei. She looks at your feet. Then she looks out over the water, towards an isle where nobody lives. “I have always wondered,” she says, “who it is that waves us off.”' }],
      },
      er: { asks: [{ id: 'landing', when: [did(`${OAR}.cove`)], ask: 'Tell him of a landing that nobody knows', says: '“There is no landing there,” says Hai Er. “I have rowed round it for eleven years.” You say that this is right, and that there is soup. He thinks about that for a long time. “When it blows from the north, and I have children in the boat,” he says, “I could do with a place where there is no landing.”' }] },
      zhu: {
        offers: [`${STEPS}.pairs`],
        works: [{ is: 'supply', house: `${STEPS}.feet`, label: 'Bring something for their feet' }, { is: 'gift', likes: ['rabbit_fur', 'honey_cake', 'woven_silk', 'honey_salve'], says: '“For me?” says Aunt Zhu. She has turned it over already, to see what size it is.' }],
        lines: [{ when: [{ supplied: `${STEPS}.feet`, of: 2 }], says: 'Last night they all went down with something dry on. All of them! One could hear nothing at all. I had not known that it was the shoes that one always heard.' }],
      },
    },
    things: { tin: { text: [{ when: [{ supplied: `${STEPS}.feet`, of: 3 }], says: ['There is a drawing on the top, by a child. It is of two shoes, very large, and quite small above them there is a person. “I still have them,” it says. “They are too small now.” Skipper Hei has not written a name on it in pencil. She has written: “Zhu’s.”'] }] } },
    tasks: [
      {
        id: `${STEPS}.dark`, title: 'Seven rocks, and no light', land: L, sub: 'Skipper Hei', again: true, when: { realm: 2, hours: [20, 4], done: [`${STEPS}.over`] },
        asks: ['“If one has a lamp one sees the lamp,” says Skipper Hei. “The first smells of weed, the second gurgles, and on the third there is a cormorant who snores. After that you have to find out for yourself. I will not tell you what the seventh does. You will be pleased about it if you get so far.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'oar', marks: [{ id: 'weed' }, { id: 'gurgle' }, { id: 'snore', says: 'He is snoring. You lift the oars out until you are past. One does not wake people.' }, { id: 'warm' }, { id: 'echo', says: 'Your own breath comes back to you from the left. So you go right.' }, { id: 'sand' }, { id: 'still' }], spoilt: { scraped: 'There is a long, soft scrape. It is not a hole. It is only that everybody on the shore now knows how much you weigh. Drift home, and begin again.' } }],
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'As far as the cormorant', marks: 3 }, { name: 'By ear', marks: 5, gives: { topic: `${STEPS}.dark` } }, { name: 'All seven', marks: 7 }] },
        end: 'The seventh does nothing. That is how one knows it: the whole sea is making some noise or other, and just there it is not. Behind it the water is as smooth as a table, and there you are, on the other side.',
      },
      {
        id: `${STEPS}.pairs`, title: 'Whose shoe is that?', land: L, sub: 'Aunt Zhu', again: true, when: { realm: 2, hours: [18, 4], done: [`${STEPS}.watch`] },
        asks: ['One has been left behind in the cave, the left one, and there is a boat that has not gone yet. “I cannot call down there and ask,” whispers Aunt Zhu. “They would all look at their feet, and then they would all start talking.” She holds it under your nose. “Five people. Go along, and look. But as if you were counting the bundles.”'],
        parts: [{ is: 'guess', tries: 2, says: 'A left shoe, wet, and with something about it.', wrong: 'He lifts both his feet politely, one after the other. They are both shod. You count his bundle twice, for the look of it.', among: [
          { id: 'baker', label: 'The baker’s boy', tell: 'There is a fine white line round the edge of the sole, and where it is wet the line has turned to paste.' },
          { id: 'clerk', label: 'The clerk', tell: 'The heel is as good as new. The toe is worn right through. Whoever had it on sat on a high stool and hooked his foot round the leg.' },
          { id: 'bride', label: 'The girl with the dress', tell: 'It has been white. Somebody has gone over it with boot black, in a great hurry, and has missed the bow.' },
          { id: 'monk', label: 'The monk', tell: 'It is a straw one, and it has been mended with three kinds of straw, by somebody with all the time in the world.' },
          { id: 'granny', label: 'The old lady with the clock', tell: 'There is a coin in the toe, wrapped in a bit of paper. “For the journey,” it says. “Do not tell your father.” It is a very old bit of paper.' },
        ] }],
        end: 'You put it down next to the right foot, and go on counting. The foot feels about, and finds it, and slips in. Nobody has said a word. A little later a hand is laid on your sleeve in the dark, quite lightly, and taken away again.',
        later: { ends: ['“Forty-one, narrow,” says Aunt Zhu. That is how she will remember them.', 'It fits. It is not theirs, it turns out later. But it fits.', 'She has put a bun in the other one, she says. They will find it at Keelrest.'] },
      },
    ],
    topics: [{ id: `${STEPS}.dark`, place: STEPS, name: 'How one steers without a light', says: 'By what each rock does: one smells, one gurgles, one snores. Where nothing makes a sound, there is the way through.' }],
    rides: [{
      id: `${STEPS}.over2`, place: STEPS, name: 'One more in the boat', by: 'boat', fare: 0, hours: [20, 4],
      says: '“If you are only going across, sit in the middle,” says Skipper Hei. “Keep your hands in your sleeves, they are pale. If somebody holds on to you, let them. You need not say anything.”',
      stops: [
        { place: KEEL, name: 'Over to the slip at Keelrest' },
        { place: GOLD, name: 'To Goldsteps, behind the pier' },
        { place: OAR, name: 'To where there is no landing', when: [did(`${OAR}.cove`)], shut: '“That is an empty isle,” says Skipper Hei. “There is nothing there. I have never seen anything there. I have waved, once or twice.”' },
      ],
      talk: [
        'Somebody is breathing very carefully beside you. After a while you notice that you have both got into step.',
        'A child is told in a whisper that it is a game. “Who is winning?” whispers the child.',
        'Far off there is a dog. It barks four times, thinks, and barks once more, more quietly.',
        'The oars go in like spoons. Something that is not an oar goes along with you for a bit, breathes out, and dives.',
        'An old man has brought his door key. He takes it out and looks at it, and holds it over the water for a long time, and puts it away again.',
      ],
    }],
    supplies: [{
      id: `${STEPS}.feet`, place: STEPS, name: 'The shelf of odd shoes',
      says: 'They come down the cliff at night, in what they had on. “One cannot begin again with wet feet,” says Aunt Zhu. She has a last, an awl, and a great many left ones.',
      wants: [
        { goods: [['rabbit_fur', 3]], says: 'For the insides. They do not notice until they are half way across. Then you see them all wiggle.' },
        { goods: [['wolf_pelt', 2]], says: 'Soles. It is one wolf to four people, if I cut it cleverly, and I do cut it cleverly.' },
        { goods: [['beeswax', 2]], says: 'So that the wet stays outside. I did it with candle ends until now. The skipper has been sitting in the dark.' },
        { goods: [['steamed_spirit_rice', 3]], says: 'That is not for the feet. But have you ever tried to put shoes on somebody who has not eaten?' },
      ],
      ranks: ['Has an eye for sizes', 'Keeps them dry', 'Everybody’s aunt, on that side'],
      thanks: ['She has it cut up before you have sat down. “That one is going to be a boy of nine,” she says, with pins in her mouth.', 'There is a stool by the shelf now. It is for you. It is also for the glue.', 'Aunt Zhu does not say anything. She shows you the shelf. There are pairs on it, all along, with their toes to the front.'],
    }],
  },

  // ---- 436 and 452. Keelrest, and the day of a launch
  {
    id: KEEL,
    people: {
      gong: {
        works: [
          { is: 'craft', craft: 'boats', teaches: true, label: 'Work at his bench', when: [did(`${KEEL}.hull`)], says: 'Up in Willowmere they build them for a lake. That is a good school. A lake forgives one. Here you do the same thing again, and you do it as though somebody were going to lie awake over it.' },
          { is: 'supply', house: `${KEEL}.yard`, label: 'Bring something for the yard', when: [did(`${KEEL}.hull`)] },
        ],
        offers: [`${KEEL}.order`],
        lines: [{ when: [event('launchDay')], hours: [7, 18], says: 'Do not talk to me today. She is going. I have told her that she is to keep left at the harbour mouth. She was not listening. They never are.' }],
        asks: [
          { id: 'keels', when: [knows('leviathanCoast:shipOnTheHill.keels')], ask: 'Tell him how they laid the old keels', says: '“Not one nail?” says Shipwright Gong. He puts down the plane. “Mortised. So that one could take her apart.” He goes and looks at the keel on the slip, and it has forty nails in it, and each of them seems to embarrass him. “They did not think of her going out,” he says. “They thought of her coming home.” The next keel is laid without. It takes three weeks longer, and he whistles.' },
          { id: 'heron', when: [{ owns: 'boat' }], ask: 'Ask what he thinks of your boat', says: 'He goes to the edge and looks down at her for some time. Wherever a boat has come from, he finds the same three places on her, and nods at two of them. “She has been looked after,” says Shipwright Gong. “There is only the one of her for you, mind. I do not build people a second. She would know.”' },
        ],
      },
      bei: { offers: [`${KEEL}.tar`], lines: [{ when: [{ supplied: `${KEEL}.yard`, of: 2 }], says: 'That is your resin in the pot. I know it by the smell. The others smell of forest, and yours smells of somebody who carried it.' }] },
      hu: { works: [{ is: 'rooms', inn: `${KEEL}.bunks`, label: 'Ask for a bunk' }] },
      she: { serves: ['trade'], goods: ['spirit_wood', 'wooden_parts', 'iron_parts', 'hemp_robe'] },
      nail: { offers: [`${KEEL}.fleet`] },
    },
    newPeople: [{
      id: 'mo', by: 'slip', name: 'Sailmaker Mo', who: 'He sits on the floor of the loft with a sail over his knees, like a very large napkin.', look: 'oldMan', hours: [7, 19],
      works: [{ is: 'order', maker: `${KEEL}.loft`, label: 'Order something from the loft' }],
      lines: [
        { says: 'Mind where you tread. That is a mainsail. That is a mainsail as well. That is my lunch.' },
        { when: [days('mo', 2)], says: 'One does not sew against the wind. One leaves it a little belly to lie in. My wife always said that I was describing myself.' },
        { when: [did(`${SAILS}.voyage`)], says: 'Those red ones at the school are mine. You had one up last week and let it flap. I heard that. I was in bed.' },
      ],
    }],
    newThings: [
      {
        id: 'book', by: 'slip', name: 'The book of launches', use: 'Read the last pages',
        text: [
          { says: ['“Slid. Floated. Everybody cried.” That is one line, and there are two hundred and eighty of them, and they are nearly all the same. Once it says: “Slid. Floated. Went back up a bit. Floated.” And once, in the hand of a six-year-old: “I AM A SHIP.”'] },
          { when: [did(`${KEEL}.launch`)], says: ['Next to the last launch but one there is a column of six names, one to a wedge. Yours is by “stern, left”. Somebody has put a very small “well struck” after it, and has crossed out “very”.'] },
          { when: [did(`${KEEL}.ways`)], says: ['“Slid. Floated. Everybody cried.” Beside it stand the six wedges, with a name to each, and under them: “Ways greased by”, and that is you. It is the only job in the book that nobody else has ever asked to be written down for.'] },
          { when: [did(`${KEEL}.escort`)], says: ['“Slid. Floated. Everybody cried.” In the margin somebody has drawn two boats, a large one, and in front of her a very small one. An arrow goes to the small one. “Showed her the way out,” it says. There follows the name of your boat, or what they take for it.'] },
        ],
      },
      { id: 'ahead', by: 'mooring', name: 'The water in front of the slip', use: 'Look from her to your own boat', hidden: { until: [event('launchDay'), { owns: 'boat' }] }, offers: [`${KEEL}.escort`], text: [{ says: ['There is nothing on it, for once. They have cleared it, right out to the harbour mouth. She looks at it from up there on her planks, and it looks very wide. Somewhere at the edge lies your own boat, and she has done it already.'] }] },
      { id: 'ways', by: 'slip', name: 'The greased planks', use: 'See what is still to be done', hidden: { until: [event('launchDay')] }, offers: [`${KEEL}.ways`], text: [{ says: ['Two rows of planks run down into the water, and she sits on them like a very large lady on a very small sledge. There is a bucket of tallow, and there is a brush. It seems that there is one job that nobody has taken.'] }] },
    ],
    changed: [{ id: 'fleetBottles', when: [did(`${KEEL}.fleet`)], model: 'paperBoat', by: 'mooring' }],
    tasks: [
      {
        id: `${KEEL}.order`, title: 'What comes after what', land: L, sub: 'Shipwright Gong', when: { realm: 3, hours: [6, 19], done: [`${KEEL}.hull`] },
        asks: ['He has emptied a box out on the bench, and it is a ship. She is as long as your arm, in forty pieces. “Every one of them wants to begin with the planks,” says Shipwright Gong, “because then one sees something. And then one has a very beautiful basket.” He folds his arms. “First what she lies on. Then what she breathes with. And nothing goes over a seam that has not been stuffed.”'],
        parts: [{ is: 'solve', says: 'Put her together, and do it so that she would float.', right: ['keel', 'ribs', 'planks', 'hemp', 'tar'], wrong: 'It falls open like a book. Nail, under the bench, holds up the piece that you will be wanting in a moment. Then she remembers that she is not here.', turns: [{ id: 'planks', label: 'The planks' }, { id: 'tar', label: 'The tar' }, { id: 'keel', label: 'The keel' }, { id: 'paint', label: 'The paint, and two eyes' }, { id: 'hemp', label: 'The hemp, in the seams' }, { id: 'ribs', label: 'The ribs' }] }],
        end: 'He puts her in the rain barrel. She floats. The eyes are left over, and he puts those in his pocket. “They do that in Pearlhaven,” says Gong. “She does not need to see yet. She is still with us.”',
      },
      {
        id: `${KEEL}.tar`, title: 'Just before it burns', land: L, sub: 'Tar Widow Bei', again: true, pay: { itemId: 'boat_pitch' }, when: { realm: 3, hours: [6, 20], done: [`${KEEL}.hull`] },
        asks: ['“If you take it off too soon it cracks in the first winter,” says the Tar Widow, “and if you take it off too late, then we have no tar house. So you do not look away. It tells you, but it only tells you once.” She gives you the paddle. She sits down with her back to you. She can hear it.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'paddle', marks: [
          { id: 'stir', says: 'It is thick, and as black as a hat. It says “blop”, a good way apart, like somebody who is thinking.' },
          { id: 'thin', after: 12, says: 'It has begun to run off the paddle. It says “blop, blop”. There is a smell of forest.' },
          { id: 'shine', after: 14, says: 'It is quiet. It has a skin, and in it you can see your face, and the whole tar house, the wrong way up. Now.' },
          { id: 'off' },
        ], spoilt: { looked: 'You looked round, for there was a gull. Behind you there is a “fffp”. The Tar Widow has put the lid on it already, with her foot. “That was my eyebrows, the first time,” she says. A new pot.' } }],
        end: 'She dips in a splinter, blows on it, and bends it. It bends, and does not crack, and goes back. “That will keep twenty years,” says the Tar Widow. She holds out a black hand, remembers, and takes it back.',
        later: { ends: ['“You did not look at the gull,” she says. The gull has given up.', 'Three brushes are waiting at the door already, with three people on them.', 'You smell of it until market day. On the road an old sailor turns round to look after you.'] },
      },
      {
        id: `${KEEL}.fleet`, title: 'Nail builds one', land: L, sub: 'Nail, who is six', when: { realm: 3, hours: [8, 18], done: [`${KEEL}.launch`] }, keep: 'a walnut shell with a mast', use: { is: 'shelf', line: 'It has been tarred inside and out. It took more tar than nut. On the bottom, very small, it says “tock”.' },
        asks: ['“I am going to be a shipwright,” says Nail. “I have finished one. You must not laugh.” It is half a walnut. It has a keel, and you need good eyes for it. “Now she has to go down the slip. But properly. You are Gong. You have to look as if somebody had taken away your dinner.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'listen', says: 'You put your ear to it. “Well?” says Nail. She has stopped breathing. “Tock,” you say.' }, { id: 'wedges', says: 'There are six wedges. They are matches. From the bow down, and turn about.' }, { id: 'slides' }], spoilt: { laughed: 'You laughed. She takes the ship, and turns her back on you, and holds it in both hands until you have finished.' } }],
        end: 'It slides, it floats, it turns round once. Fifty-five people have been pretending to work. Nobody has struck a blow for some time. Shipwright Gong blows his nose. “She pulls to the left,” he says. “That is a good sign.”',
      },
      {
        id: `${KEEL}.ways`, title: 'The one job that nobody asks for', land: L, sub: 'A bucket of tallow', again: true, when: { realm: 2, hours: [7, 18] },
        asks: ['It has to be done from below, lying on one’s back, with the whole ship over one’s nose. It has to be done last of all, so that no sand gets in. “Whoever does it does not see her go,” says somebody. “He is still wiping his face.” There are sixty people here, and they have all got something in their hands.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'brush', marks: [{ id: 'top' }, { id: 'middle', says: 'Up there somebody walks across the deck. It sounds as though you were lying in her stomach.' }, { id: 'low' }, { id: 'water', says: 'The last plank goes under the water. You do it by feel, with your sleeve full.' }], spoilt: { sand: 'You have dropped the brush in the sand. She would go half way, and sit there, and look at everybody. Wipe it all off, and from the top.' } }],
        end: 'You are still wiping your face when somebody takes you by both shoulders and turns you round. They have waited. Gong has his hand up, and is looking at you. “Now,” he says.',
        later: { ends: ['She goes so easily that the owner is still making his speech.', 'Lao Hu has put a bowl by for you, and a towel, and has labelled both.', 'Nail is holding the bucket for you. She has tallow in her hair. She says that it was there before.'] },
      },
      {
        id: `${KEEL}.escort`, title: 'Somebody small, going ahead', land: L, sub: 'Shipwright Gong, not looking at anybody', when: { realm: 3, hours: [7, 18], done: [`${KEEL}.launch`] },
        asks: ['“They do not know, when they are new, that one can go out there,” says Shipwright Gong. “They sit in the harbour and look at the wall. It is a good thing if somebody goes ahead, somebody small, who has done it before.” He is looking past you, at your own boat. “I am not asking,” he says.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'oar', marks: [{ id: 'mooring' }, { id: 'beside', says: 'She is as high as a house. You go along her side, and knock on it, twice, with the oar. Tock, she says. Tock.' }, { id: 'mouth', says: 'At the harbour mouth the swell begins. Your boat goes up a bit, and down a bit. Behind you, after a moment, something very large does the same.' }, { id: 'open' }], spoilt: { far: 'You have looked round, and there she is, still by the wall, with her nose to it. You were too quick. Go back and knock again.' } }],
        end: 'Out there she goes past you, with everything up, and does not turn her head. The water that she leaves behind rocks you for a while. When you come in Gong is standing on the slip. “Did she keep left?” he says.',
      },
    ],
    makers: [{
      id: `${KEEL}.loft`, place: KEEL, who: 'mo', name: 'Out of the sail loft',
      says: '“Whatever is flat, and is meant to hold something,” says Sailmaker Mo. “Wind, or fish, or a person who is asleep. Bring me the stuff and tell me what it is going to have to put up with.”',
      done: 'He shakes it out, and it cracks like a whip, and all the gulls get up. “It has only been folded once,” says Sailmaker Mo. “It has no bad memories yet.”',
      makes: [
        { what: 'boat_sail', n: 1, uses: [['woven_silk', 2], ['twisted_rope', 1]], hours: 18 },
        { what: 'hand_net', n: 1, uses: [['twisted_rope', 2], ['spirit_thread', 1]], hours: 8 },
        { what: 'hemp_robe', n: 1, uses: [['twisted_rope', 2]], hours: 6 },
      ],
    }],
    inns: [{
      id: `${KEEL}.bunks`, place: KEEL, name: 'Lao Hu’s bunks',
      rooms: [
        { id: 'lower', name: 'A lower bunk', price: 1, says: 'There is a board along the side, and a strap. Over you somebody turns over, and the whole frame says so. You sleep like a stone in a boat.' },
        { id: 'upper', name: 'An upper bunk, by the hatch', price: 3, quiet: true, says: 'You can see one star, and it goes by, and then it is another one. If you lie quite still you could swear that you are under way.' },
      ],
      book: ['“Fell out. On land.” (A captain. He has asked that nobody be told)', '“He tucks one in.” And, in another hand: “He tucks EVERYBODY in.”', '“Woke at four and stood my watch at the window. It was very quiet. Went back to bed.” (A mate, forty years at sea)', '“There is a person in the lower bunk who says that she is a ship.” (A buyer of planks)', '“The soup has rope in it.” Below that: “That is seaweed. L. H.” Below that: “It has a knot in it.”'],
    }],
    supplies: [{
      id: `${KEEL}.yard`, place: KEEL, name: 'What the yard has run out of',
      says: 'It stands on a board by the sawpit, in chalk, and nobody rubs anything out. They only add to it. “A ship eats for a year before she can swim,” says Shipwright Gong.',
      wants: [
        { goods: [['pine_resin', 6]], says: 'For the pot. The Tar Widow has been looking at the furniture.' },
        { goods: [['spirit_wood', 6]], says: 'Planks. Not the straight ones. Everybody brings me straight ones. A ship has no straight side.' },
        { goods: [['twisted_rope', 4]], says: 'Rope. We measure it by Clerk She’s arm, and she has been ill, and has got thinner.' },
        { goods: [['beeswax', 3]], says: 'For the thread. Otherwise it squeaks when one pulls it through, and Mo cannot bear that.' },
      ],
      ranks: ['Has carried a plank', 'Is asked which plank', 'One of the fifty-five'],
      thanks: ['Somebody strikes it off the board. No, he has only added something underneath.', 'They have left you the end of the bench where one can see the water. A mallet is lying there. It is the right weight.', '“Fifty-six,” says Shipwright Gong, when he counts at dinner. He does not look up. Nail looks up.'],
    }],
  },

  // ---- 437. The House of the Quiet Oar
  {
    id: OAR,
    people: {
      ruo: {
        works: [
          { is: 'ride', line: `${OAR}.night`, label: 'Ask whether somebody is rowing tonight', when: [did(`${OAR}.widow`)] },
          { is: 'gift', likes: ['wine_plum_year', 'roast_beast_meat', 'goose_feather', 'woven_silk'], says: '“A PRESENT!” shouts Mother Ruo. All the doors open. It is handed round, and thirty people say something about it, and in the end it comes back to her, warm.' },
        ],
        asks: [{ id: 'jar', when: [bond('ruo', 3)], ask: 'Ask what she would like to have forgotten', says: 'For the first time since you have known her she speaks quietly, and the whole house stops to listen. “There was one whom we did not go for,” says Mother Ruo. “It was blowing. We said, tomorrow. There is a peg for her, over the door. We have never hung anything on it.” Then she claps her hands together. “SOUP!” she shouts.' }],
      },
      boy: { offers: [`${OAR}.behind`] },
      lian: {
        offers: [`${OAR}.blade`, `${OAR}.drops`],
        works: [{ is: 'borrow', lender: `${OAR}.soles`, label: 'Borrow something quiet', when: [did(`${OAR}.cove`)] }],
        lines: [{ when: [tier(`${OAR}.drops`, 3)], says: 'I did not hear you come. I am not being polite. I looked up, and you were there, and I have dropped a stitch. That has not happened to me since my mother.' }],
      },
    },
    newThings: [{
      id: 'peg', by: 'oars', name: 'A peg over the door, with nothing on it', use: 'Look at it', hidden: { until: [bond('ruo', 3)] },
      text: [{ says: ['Everybody who goes out by this door touches it, without looking, the way one touches a thing that has always been there. It has got quite thin. On the wall behind it, where an oar would hang, the plaster is a little lighter. Somebody has taken care that it should be.'] }],
    }],
    tasks: [
      {
        id: `${OAR}.blade`, title: 'How an oar learns to be quiet', land: L, sub: 'Lian, who felts them', when: { realm: 3, hours: [8, 23], done: [`${OAR}.cove`] }, gives: { topic: `${OAR}.felt` },
        asks: ['“It is not the water that makes the noise,” says Lian. “It is the wood, and it is the drop, and it is you.” She lays it across her knees. “So first the wood: it gets wax. Then the felt, wet, for if it goes on dry it goes on talking. Then the edge, thin as a leaf, so that it goes in between the water and the water. And then you hang it up overnight. It has to think it over.”'],
        parts: [{ is: 'solve', says: 'Everything is lying there. Nobody shouts. That is unusual here, and you can feel them all not shouting.', right: ['wax', 'wet', 'felt', 'edge', 'hang'], wrong: 'She dips it into the tub. “Plip,” says the oar. Thirty people sigh. Lian peels off the felt and lays everything back in a row.', turns: [{ id: 'felt', label: 'Lay on the felt' }, { id: 'hang', label: 'Hang it up' }, { id: 'edge', label: 'Shave the edge' }, { id: 'wax', label: 'Wax the wood' }, { id: 'wet', label: 'Wet the felt' }, { id: 'paint', label: 'Paint it' }] }],
        end: 'In the morning Lian puts it into the tub, and you watch it, and there is nothing to hear. The ring goes out to the edge, and comes back. “NOT BAD!” shout thirty people.',
      },
      {
        id: `${OAR}.drops`, title: 'Round the cove without a drop', land: L, sub: 'Lian, and an audience', again: true, when: { realm: 3, hours: [20, 5], done: [`${OAR}.cove`] },
        asks: ['They sit along the landing in the dark, all of them, with their bowls. Nobody is eating. There are eight cups floating in the cove, each with a bean in it, and you are to go round behind every one. “If it rattles, we have heard you,” says Lian. “And do not think of the bean.” It would have been better if she had not said that.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'oar', marks: [{ id: 'cup1' }, { id: 'cup2' }, { id: 'cup3', says: 'You have thought of the bean. The bean has not noticed.' }, { id: 'cup4' }, { id: 'cup5' }, { id: 'cup6', says: 'Somebody on the landing has put down his spoon, as slowly as one can put down a spoon.' }, { id: 'cup7' }, { id: 'cup8' }], spoilt: { rattled: 'Rattle. “BEAN!” shout thirty people, overjoyed, and begin to eat.' } }],
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'As good as a duck', marks: 2 }, { name: 'As good as a guest', marks: 5, gives: { item: 'boat_lantern' } }, { name: 'One could take you along', marks: 7 }, { name: 'Nobody was there', marks: 8 }] },
        end: 'You come in to the landing. They are all looking out at the cove, past you, and waiting for you to begin. You sit down between two of them, and reach for a bowl.',
      },
      {
        id: `${OAR}.behind`, title: 'You did not hear me', land: L, sub: 'Ayu, who is eight', again: true, when: { realm: 3, hours: [8, 21], done: [`${OAR}.cove`] },
        asks: ['“I AM GOING TO CREEP UP ON YOU!” shouts Ayu. “You have to say where from! You sit there and shut your eyes. If you are wrong I get to shout in your ear!” He runs off. He runs like a cart. Then, from one step to the next, there is nobody running any more.'],
        parts: [{ is: 'guess', tries: 1, says: 'It is perfectly quiet. It is much too quiet, in one place more than in the others.', wrong: '“HERE!” shouts Ayu into your other ear. When you can hear again he is rolling on the ground.', among: [
          { id: 'stairs', label: 'From the stairs', tell: 'A cricket was singing on the stairs. It has left off in the middle, as one does when somebody comes in.' },
          { id: 'net', label: 'From behind the net', tell: 'The wind has been moving the net the whole time. Now it moves everywhere but at the bottom, on the left.' },
          { id: 'boat', label: 'From the boat', tell: 'All the boats are nodding, one after another. One of them nods a little later than it ought to, and deeper.' },
          { id: 'kitchen', label: 'From the kitchen', tell: 'It smells of soup, as it always does. It smells a little more of soup than it did a moment ago, and there is a breath of onion on the back of your neck.' },
        ] }],
        end: '“THERE!” you shout, and point. He is standing on one leg, with his mouth open and his arms out. “You CHEATED!” says Ayu. “You LISTENED!” He is so proud of having been found that he tells everybody.',
        later: { ends: ['He has put felt under the cat as well.', 'He gets as far as your shoulder. You feel him decide not to shout. He leans against you instead.', '“YOU ARE GETTING BETTER!” shouts Ayu from half way up the cliff.'] },
      },
    ],
    topics: [{ id: `${OAR}.felt`, place: OAR, name: 'How an oar is made quiet', says: 'Wax the wood, wet the felt, shave the edge thin, and let it hang for a night to think it over.' }],
    lenders: [{
      id: `${OAR}.soles`, place: OAR, who: 'lian', name: 'Lent by the family',
      says: '“We do not say that we have such things,” says Lian. “So you do not say that you have got them. Bring them back when it is dark. If you see an old man in Netmend looking at your feet, he has seen it, and he is pleased.”',
      late: 'It is lying on your own window sill: a strip of grey felt with a knot in it. Nobody has been there. It means that they would like to have them back.',
      things: [
        { id: `${OAR}.felt`, name: 'Felt soles', days: 12, says: 'You tie them on over your shoes. For the first few steps you think that you have gone deaf. Then you hear a snail.', back: 'She turns them over. “Rock,” says Lian. “Rock. Cliff steps. And what is that, feathers?” She laughs without a sound, and then once more, properly.' },
        { id: `${OAR}.cup`, name: 'A cup with a bean in it', days: 12, says: 'It is for practising at home. You carry it about in one hand, all day, as you go. The children here get one when they are four.', back: 'She holds it against her ear and shakes it. There is no bean in it. “You have eaten it?” says Lian. It is what they all do.' },
      ],
    }],
    rides: [{
      id: `${OAR}.night`, place: OAR, name: 'Whoever is rowing tonight', by: 'boat', fare: 0, hours: [20, 5],
      says: '“You get in at the back,” says Mother Ruo, and for once it is only a whisper. “When it stops, you get out. They will not say goodbye. They have said it already, now, in here, that is what the noise was.”',
      stops: [
        { place: NETS, name: 'To Netmend, behind the ninth net' },
        { place: TOMB, name: 'To a round stone door in the north' },
        { place: LAMP, name: 'To the lamp, on its dark side', when: [did(`${LAMP}.diary`)], shut: '“We do not land there,” whispers Mother Ruo. “We were out that night as well. We heard them. We were on the wrong side of the reef.” She turns away. “Somebody ought to read what he wrote.”' },
        { place: ISLE, name: 'To an isle that is not on the chart', when: [did(`${ISLE}.tea`)], shut: '“Which isle?” whispers Mother Ruo. “There is none there. There is only an old woman, and you would have to have found her by yourself.”' },
      ],
      talk: [
        'You could not say when it was that you left the landing.',
        'A fish jumps, and you are quite shocked at it.',
        'The one in front lifts a finger. All of you stop breathing. Something with three lanterns goes by, talking about supper. The finger goes down.',
        'After an hour you can hear the stars. No. It is the felt, drying.',
        'Your nose itches. You had not known that that was a sound.',
      ],
    }],
  },

  // ---- 438. The Tide-Lock Tomb
  {
    id: TOMB,
    things: {
      lock: { offers: [`${TOMB}.fifth`], text: [{ when: [did(`${TOMB}.levels`), knows('willowmere:sluiceUnderTheDyke.locks')], says: ['There are three brass wheels, and now you see that there is hardly anything to turn. Whoever waits until the water stands level on both sides can lift the gate with a finger. Whoever does not wait can pull until his back goes.', 'So that is what the hollow in the floor is for, at “slowly”. He did not make it hard. He made it so that it was only hard for people in a hurry.'] }] },
      boat: { text: [
        { when: [did(`${TOMB}.berth`)], says: ['The navigator lies there in his good coat. Beside him, where the cushion for visitors was, there is a hollow in the cushion now. The painted sea has a new isle on it, as small as a thumbprint. It is a thumbprint. It is yours.'] },
      ] },
    },
    newThings: [
      {
        id: 'painted', by: 'hall', name: 'A room with the sea on its walls', use: 'Hold up the lamp', hidden: { until: [did(`${TOMB}.ropes`)] }, offers: [`${TOMB}.painted`],
        text: [
          { says: ['It goes all the way round: the isles, the reefs, a whale, and a small cross wind with cheeks. He has painted it from memory, lying in the bottom of a boat, and so all the heights are right and all the houses look as if one were just going by.'] },
          { when: [did(`${TOMB}.painted`)], says: ['When the water stands at half the painted isles stand in it up to their beaches, and it is quite a different map. You had been looking at the bottom of the sea. He must have laughed for years.'] },
        ],
      },
      { id: 'locker', by: 'boat', name: 'A locker under the thwart', use: 'Try the lid', hidden: { until: [did(`${TOMB}.painted`), did(`${TOMB}.helmsman`)], hint: 'There is a locker here, and no keyhole in it. There is a small painted isle on the lid. You have seen that isle, but you cannot say where.' }, offers: [`${TOMB}.berth`], text: [{ says: ['It opens at the third isle from the left, with the thumb. Inside there is a pair of spectacles, half a pencil, and a lot of paper with the corners all turned the same way. It is what a man takes with him who thinks that he will be back for supper.'] }] },
    ],
    tasks: [
      {
        id: `${TOMB}.fifth`, title: 'What the sluices do when nobody is there', land: L, when: { realm: 3, done: [`${TOMB}.levels`] },
        asks: ['The water comes back. It does so twice a day, without being asked, and then the door that you came through is at the bottom of a pond. One would like to know that beforehand. There are three lines on the wall, with weed on them, and a stone fish who has been watching it for a thousand years.'],
        parts: [{ is: 'marks', says: 'Sit on the ledge, and let it come.', inOrder: true, marks: [
          { id: 'ledge' },
          { id: 'low', after: 15, says: 'It is at the first line. The stone fish opens its mouth. The lower door goes “tock”, and is shut. Nobody has touched it.' },
          { id: 'mid', after: 15, says: 'The second line. The chain lifts off its hook, by itself, like an arm out of a sleeve. So it is not locked against you. It is only that it goes to bed.' },
          { id: 'top', after: 15, says: 'The third. The boat on the ledge has begun to rock, and up under the roof there is a small door that you had taken for a shadow.' },
          { id: 'out' },
        ], spoilt: { waded: 'You had thought that you could still just get across. You float round the room once, slowly, past the stone fish. It looks as though it were used to it. Up on the ledge again.' } }],
        end: 'The small door leads out on top, among the gulls. It is the one for people who have stayed too long. Over it, on the inside, is cut: “There. That was no trouble, was it?”',
      },
      {
        id: `${TOMB}.painted`, title: 'The map at half water', land: L, when: { realm: 3, done: [`${TOMB}.ropes`, `${TOMB}.fifth`] },
        asks: ['One of the isles on this wall does not exist. You have been right round, and you know the rest of them. It lies in the north, it has a house on it, and somebody has touched it so often that the paint is gone. There are four sluice wheels in the skirting, no larger than buttons, and there is a tide line all the way round, at the height of your knee.'],
        parts: [{ is: 'guess', tries: 2, says: 'He would not have wanted to be found out by everybody. Only by somebody who had looked. Which of the wheels?', wrong: 'It gurgles. The painted sea turns a shade darker, and dries again. It is a very good varnish.', among: [
          { id: 'whale', label: 'The one under the whale', tell: 'Every ship on the wall is sailing away from it, with all her sails the wrong way for the wind. Only by the whale they are all pointing in.' },
          { id: 'wind', label: 'The one under the cross wind', tell: 'The dust in the skirting lies thick. By the cross wind it has been blown away, in a fan, from the inside.' },
          { id: 'reef', label: 'The one under the reef', tell: 'You lay your hand on the plaster. It is as cold as a cellar wall. Under the reef it is a little colder than that, and damp.' },
          { id: 'harbour', label: 'The one under the harbour', tell: 'He has given every isle its shadow, on the right. The harbour has its shadow on the left, as if the light came out of the wall just there.' },
        ] }],
        end: 'The water comes in as far as your knees, and stops at the line. All the isles have beaches. The one that does not exist is gone. It was a rock, and it is covered at half tide. A house on that! There was only ever the one evening in the month on which one could have called.',
      },
      {
        id: `${TOMB}.berth`, title: 'What he left lying about', land: L, when: { realm: 3, done: [`${TOMB}.painted`, `${TOMB}.helmsman`] },
        keep: { log: 'a navigator’s logbook, with the corners turned', glasses: 'a pair of spectacles that has looked at a lot of weather', leave: 'the other half of a pencil' },
        use: { log: { is: 'show', to: `${SAILS}.fan`, says: 'Master Hongfan does not open it at once. She smells it. “He turned his corners down,” she says. “I have had to stand people against the mast for that.” Then she reads, until the lamp goes out, and has it copied, seventy times, once by each of them.' }, glasses: { is: 'shelf', line: 'Through the left one everything is a little further off, and through the right one it is a little nearer. With both of them on you want to go outside.' }, leave: { is: 'shelf', line: 'He had broken it in two, so as to have one left if he lost one. He had not lost either.' } },
        asks: ['There is no gold here. There is what he had in his pockets. A boat like this has two berths, and he has only taken up one of them, and pushed his things along a little, as one does for somebody who is getting in at the next landing. On the uppermost sheet it says: “For whoever waited. Take one thing, and leave the rest tidy.”'],
        parts: [{ is: 'choose', says: 'The helmsman is looking somewhere else. He does it so that you can hear it.', options: [
          { id: 'log', label: 'Take the logbook', says: '“Fine. Fine. Fine. Blew a bit. Fine.” That is forty years. On the last page is a drawing of a breaking wave, seen from below, and next to it: “So that is how it goes. Must tell them tomorrow.”' },
          { id: 'glasses', label: 'Take the spectacles', says: 'You put them on. The painted sea moves. It does not move much, only as it does on a good day. He must have sat here of an evening, when it was finished, with these on his nose.' },
          { id: 'leave', label: 'Leave it all, and tidy up', says: 'You lay the papers in order, and turn up the corners. The helmsman clears his throat. It sounds like a millstone. He bends down, picks something up from between the boards, and holds it out to you. It is half a pencil.' },
        ] }],
      },
    ],
  },

  // ---- 439. The Isle with No Name
  {
    id: ISLE,
    people: {
      grandmother: {
        offers: [`${ISLE}.wool`, `${ISLE}.name`],
        works: [
          { is: 'gift', likes: ['mountain_plum', 'pale_honey', 'lotus_seed_cake', 'woven_silk', 'fest_tangyuan'], says: '“Put it there,” she says. She does not look to see what it is. A good while later, when you are talking about something quite different, she reaches out and lays one finger on it.' },
        ],
        lines: [
          { when: [bond('grandmother', 2)], says: 'I have moved your chair. The sun comes round there in the afternoon. You will not have noticed that it is your chair. It is.' },
          { when: [did(`${ISLE}.wool`), bond('grandmother', 3)], says: 'You need not say anything today. I can see that you have brought it with you. Put it down by the door. It will still be there when you go, or it will not.' },
        ],
        asks: [{ id: 'teach', when: [bond('grandmother', 4)], ask: 'Ask nothing, and hold out your cup', says: 'She pours. It gets dark, and neither of you gets up to see to the lamp. “That is it, more or less,” says the Ferryman’s Grandmother, some time later. “What I teach. I do not know why they are all in such a hurry to get to it.”' }],
      },
    },
    things: { step: { works: [{ is: 'care', beast: `${ISLE}.cat`, label: 'Fill the saucer', when: [did(`${ISLE}.cups`)] }] } },
    newThings: [{
      id: 'sill', by: 'step', name: 'What lies on the window sill', use: 'Look, and do not touch', hidden: { until: [days('grandmother', 3)] },
      text: [
        { says: ['A shell. A button. A bit of blue glass that has been in the sea until it had no edges left. She does not say what they are. They all lie there with the same side up.'] },
        { when: [bond('grandmother', 2)], says: ['A shell, a button, a bit of blue glass, and a plum stone, washed. She has put them in a row, and the row leaves a gap in the middle, about as wide as something that you have in your pocket.'] },
        { when: [bond('grandmother', 4)], says: ['It is a chart. You see it all at once, with the light coming from the side. The shell is Pearlhaven. The glass is the ring of lotus. The button is a rock of which you had thought that nobody but you had ever sat on it. The plum stone is here.'] },
      ],
    }],
    tasks: [
      {
        id: `${ISLE}.wool`, title: 'Both hands', land: L, sub: 'The Ferryman’s Grandmother', again: true, when: { realm: 3, done: [`${ISLE}.tea`] },
        asks: ['“Hold these up,” she says. You hold up your hands, and she lays a skein over them, and now you have not got any. “They all sit down on that chair, and then their hands do not know where to go,” she says. “They go into the pockets, and on the sword, and in the beard. I cannot look at it.” She begins to wind.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'threads', marks: [
          { id: 'hold' },
          { id: 'left', after: 20, says: 'Your nose itches. She winds. It stops itching.' },
          { id: 'right', after: 20, says: 'You have both been listening to the same gull for some time.' },
          { id: 'end', after: 20 },
        ], spoilt: { dropped: 'You had only wanted to scratch your ear. Now it is a bird’s nest. “Oh, how nice,” says the Ferryman’s Grandmother. “Then we can do it all over again.”' } }],
        end: 'It is a ball. You are still holding up your hands. They feel very light, and as if somebody had washed them. “What is it going to be?” you ask. She looks at the ball. “Smaller,” she says.',
        later: { ends: ['It is the same wool. You are nearly sure that it is the same wool.', 'She tells you about her grandson’s ears. It takes the whole skein, and it is very interesting.', 'This time something had been wound in with it: a cat’s hair, a long one, white. “Out,” she says, before you can ask.'] },
      },
      {
        id: `${ISLE}.name`, title: 'Something for the chart', land: L, sub: 'The Ferryman’s Grandmother', when: { realm: 3, done: [`${ISLE}.wool`, `${SAILS}.pilot`] },
        asks: ['A letter has come. She has been using it as a coaster. “They are asking again,” she says. “From the school. There is a hole in the chart, and somebody runs into it with his pencil every year. You are a pilot, it seems. Then it would be you who has to write it down.” She pushes over the ink, and gets on with her peas.'],
        parts: [{ is: 'choose', says: 'You have the pen in your hand. She does not seem to be waiting.', options: [
          { id: 'ask', label: 'Ask the isle', says: 'So you go outside and ask. It rains a little on the roof and a little on the sea. The two of you stand there under the eaves and listen to it. “I should say that it was thinking,” says the Ferryman’s Grandmother. In the hole on the chart you write: “Has been asked.”' },
          { id: 'here', label: 'Write “Here”', says: '“Here,” she reads. “Well, that is true.” She says it once or twice, as one tries on a hat. “If they come and ask, ‘Where am I?’, then one can point at it.” She laughs so much that a pea falls down, and neither of you hears it land.' },
          { id: 'cup', label: 'Put down your cup on the hole', says: 'It leaves a ring. It is round, it is brown, it is about the right size, and there is even a landing place, where the chip is. She bends over it. “Yes,” she says, “that is quite like.” It is on all the new charts now. Nobody has dared to ask.' },
        ] }],
      },
    ],
    beasts: [{
      id: `${ISLE}.cat`, place: ISLE, name: 'The cat, who is out', kind: 'a cat, by all accounts', eats: ['stream_minnow', 'silver_mackerel', 'smoked_perch', 'mud_eel'], likes: 'silver_mackerel', unseen: 4,
      says: [
        { of: 0, says: 'There is a saucer. There is nobody there. The grass at the corner of the house is moving a little, but it is windy.' },
        { of: 1, says: 'There is nobody there. On the step there is a round place that is warmer than the rest of the step.' },
        { of: 2, says: 'You find a white hair on your sleeve. You had not sat down anywhere.' },
        { of: 3, says: 'You wake up from having nodded off. Something has just got off your lap. You can feel the four places where it stood.' },
        { of: 4, says: 'It is sitting in the doorway with its back to you. It is quite an ordinary cat. It looks round at you for as long as it wants to, and then it goes in, and leaves the door open.' },
      ],
      does: { feed: 'You put it down and look at the sea. When you look back the saucer is empty and has been turned round.', sit: 'You sit on the step and say nothing in particular. After some time you have the feeling that somebody is saying nothing in particular back.' },
    }],
  },

  // ---- 440. The Lamp Nobody Lit
  {
    id: LAMP,
    things: {
      lens: { offers: [`${LAMP}.night`], works: [{ is: 'judge', eye: `${LAMP}.lights`, label: 'Read the lights that go by', when: [did(`${LAMP}.night`)] }, { is: 'records', courses: [`${LAMP}.night`], label: 'Read how the nights went', when: [did(`${LAMP}.night`)] }] },
      names: { text: [{ when: [did(`${LAMP}.night`), used(`${LATE}.name`)], says: ['The old one is shut, with a ribbon round it. In the new one there is a page in your writing. “Clear. Lamp lit anyway,” it says, and lower down, where you had thought that nobody would look: “Is it always as lovely as this?” Under that, in the keeper’s hand: “Yes.”'] }] },
    },
    newThings: [
      {
        id: 'stores', by: 'names', name: 'The oil room', use: 'Look at the shelf', hidden: { until: [did(`${LAMP}.keeper`)] }, works: [{ is: 'supply', house: `${LAMP}.oil2`, label: 'Bring something out for the lamp' }, { is: 'raw', raw: 'glassSand', label: 'Sieve what has blown in at the door', when: [{ knows: 'mirageSands:townGlasswind.sorts' }] }],
        text: [
          { says: ['Six barrels, and room for sixty. There is a hook with a coat on it, and somebody has written up on the door how much went in and how much was burned. The one can stands by itself on the upper shelf. It is empty. It has been polished.'] },
          { when: [{ supplied: `${LAMP}.oil2`, of: 3 }], says: ['It is full right up to the door. The keeper has had to put the ladder outside. On the last barrel there is a letter from the Board: they are informed that the lamp is being burned every night, whether there is a ship or not. They enclose a clean cloth.'] },
        ],
      },
      {
        id: 'fromHere', by: 'lens', name: 'The rail on the land side', use: 'See who steers by it', hidden: { until: [did(`${LAMP}.keeper`)] },
        text: [
          { says: ['There used to be a great bend in the water here, a day old by the look of it, where every boat in the isles went out of its way. You can still see it, if the light is low. There are new lines across it now, quite straight, going close by the reef and on, like people who have found out that there is a door in the wall.'] },
          { when: [{ eye: `${LAMP}.lights`, of: 2 }], says: ['You know them by now. That is the rice from Goldsteps, low on the left. That is the school, much too fast. And that one there, without a light, going round by the dark side and thinking that nobody has seen her, you look past, as the keeper does.'] },
        ],
      },
    ],
    tasks: [{
      id: `${LAMP}.night`, title: 'A night at the lamp', land: L, sub: 'Whoever keeps it', again: true, when: { realm: 3, hours: [18, 5], done: [`${LAMP}.keeper`] },
      asks: ['The keeper has gone to bed. You had offered, and before you had finished the sentence there was a snore. It says on the wall what there is to do. “Every bell: trim it, wind it, write it down. Do not read. Do not look into it. If you fall asleep it goes out, and it will not say anything.” There are six bells in a night. Somebody has scratched a seventh underneath: “Breakfast.”'],
      parts: [{ is: 'marks', inOrder: true, marks: [
        { id: 'bell1', says: 'First bell. You trim it. You are very exact about it. It would have done just as well without.' },
        { id: 'bell2', says: 'Second bell. You wind it up, and the great lens goes round, and the whole night goes round with it.' },
        { id: 'bell3', says: 'Third bell. A ship. She sees you, and turns a little, and goes on. That was all.' },
        { id: 'bell4', says: 'Fourth bell. It was here that he sat, with the match. You trim it.' },
        { id: 'bell5', says: 'Fifth bell. You have told it a good deal about yourself. It has gone on shining.' },
        { id: 'bell6' },
      ], spoilt: { asleep: 'It is dark. You have it lit again before you know that you are awake. Far out there is a ship who had held her breath. “It happens,” the keeper says in the morning, reading your page. “Everybody has one of those.”' } }],
      course: { by: 'marks', hand: 'breath', tiers: [{ name: 'Until the first yawn', marks: 2 }, { name: 'Past the middle', marks: 4, gives: { karma: 1 } }, { name: 'Until it was day', marks: 6, gives: { item: 'furn_clayLamp' } }] },
      end: 'It gets grey, and then all at once you can no longer tell whether it is burning. You look up quite close, with your hand in front of it. It is. You put it out. On the stairs there is somebody with two eggs. “Well?” says the keeper. “Clear,” you say.',
    }],
    eyes: [{
      id: `${LAMP}.lights`, place: LAMP, name: 'What is that, out there?',
      says: 'At night there are no ships, there are only lights. The keeper writes them all down, with a guess, and in the morning somebody in the harbour laughs. You wipe the window. What is it?',
      answers: [{ id: 'coming', label: 'She is coming in' }, { id: 'going', label: 'She is going out' }, { id: 'fishing', label: 'She is lying there, fishing' }, { id: 'help', label: 'She is in trouble' }],
      lots: [
        { id: 'redgreen', right: 'coming', says: 'There is a red one on the left and a green one on the right, close together. You look away, and look back, and there is a little more room between them.', why: 'You see both of her cheeks at once, and they are getting further apart. She is looking straight at you, and is getting bigger.' },
        { id: 'white', right: 'going', says: 'It is one white light, low down. There is nothing red and nothing green. It goes up and down, and each time it stays down a little longer.', why: 'Only the stern has a white one. She has turned her back to you, and there is more and more sea in between.' },
        { id: 'row', right: 'fishing', says: 'There are five of them in a row on the water, as if on a string. They all go up together and down together, and do not get anywhere.', why: 'That is a net with lamps on its floats. The boat is the dark place at the end, with somebody in it having tea.' },
        { id: 'swing', right: 'help', says: 'There is one light, high up, and it is going to and fro. It goes much further than the sea does tonight, and it is not in time with it.', why: 'The sea does not swing a lamp like that. An arm does.' },
        { id: 'under', right: 'fishing', says: 'It is under the water. It is pale green, and as large as a table, and round the edge of it you can see that something is hopping.', why: 'They let down a lamp, and the squid come to have a look. That is all there is to it. It is not a dragon, whatever they say in the harbour.' },
        { id: 'blink', right: 'help', says: 'It is there. It is gone. It is there, there, and gone, and then there for a long time. You think of a loose shutter. Then it does exactly the same thing again.', why: 'What does it twice the same way means it. Somebody is holding a hat in front of it.' },
        { id: 'song', right: 'coming', says: 'There are a great many lights, all sorts, and they are all over the place. You open the window. They are singing. They are singing the harbour song, and somebody has started on the last verse.', why: 'Nobody sings the last verse on the way out. They have seen the lamp, and are putting on clean shirts.' },
        { id: 'shut', right: 'going', says: 'There were three windows with light in them, warm and yellow. One goes out. The second goes out. The third gets smaller.', why: 'They have eaten, and are turning in, and the one at the helm has the night before him. If she were coming in, they would all be up.' },
        { id: 'low', right: 'help', says: 'Red on the left, green on the right, as it should be. But the green one is so low that every wave puts it out for a moment.', why: 'She is lying over, with one cheek in the water. She will not wave. She still thinks that she can manage.' },
      ],
      ranks: ['Guesses better than the harbour', 'Is asked by the harbour', 'Knows them by their walk'],
      gives: [{ topic: `${LAMP}.lights` }],
    }],
    topics: [{ id: `${LAMP}.lights`, place: LAMP, name: 'How ships’ lights are read', says: 'Red and green together, and she is coming. One white one, and she is going. If it is not in time with the sea, there is an arm on it.' }],
    supplies: [{
      id: `${LAMP}.oil2`, place: LAMP, name: 'What a lamp eats',
      says: '“It burns every night now,” it says on a slate by the landing, “and it has a good appetite.” The oil boat still brings half of what it ought to. The other half comes from whoever happens to be passing.',
      wants: [
        { goods: [['pine_resin', 6]], says: 'Resin. A little of it in the oil, and it burns white and does not smoke. One smells of forest afterwards. That is pleasant, out here.' },
        { goods: [['beeswax', 4]], says: 'Wax, for the hand lamps, and for the hinges. There is a door on the second landing that says “no” all night.' },
        { goods: [['woven_silk', 1]], says: 'A cloth for the lens. It must not have a seam. He used his shirt, the other one, and then had only the one with the seams.' },
        { goods: [['steamed_spirit_rice', 3]], says: 'That is not for the lamp. But it also burns every night.' },
      ],
      ranks: ['Somebody who was passing', 'Is looked out for', 'Half the oil boat'],
      thanks: ['It is taken up at once, a hundred and eight steps, and you hear it being put down, and somebody being pleased by himself up there.', 'There is a cup on the landing with your name on it. It has a lid, because of the gulls.', 'The light stops as you put off, just for a breath, on you. Then it hurries to catch up with itself.'],
    }],
    people: { keeper: { asks: [{ id: 'sand', ask: 'Ask him what the lens is made of', says: '“Of glass,” he says. “Of sand that makes no sound,” you say, and tell him how they grade it in Glasswind. The keeper has sat down on the stairs again. “It blows in at the oil room door,” he says. “I sweep it out every morning. I had thought that I was getting deaf.” He gives you the shovel. “There is a heap,” he says.', when: [{ knows: 'mirageSands:townGlasswind.sorts' }] }] } },
  },

  // ---- 441. The Lashed Market
  {
    id: MARKET,
    people: {
      qiong: { offers: [`${MARKET}.planks`], asks: [{ id: 'whose', when: [did(`${MARKET}.across`)], ask: 'Ask whose boat is on the end tonight', says: '“Go and look,” says Sister Qiong. “They tie up behind the goats, whoever comes last, and nobody comes last twice running. I do not know their names. One smells of seeds. One smells of iron. And one of them you had better not smell until you have eaten.”' }] },
      mi: { offers: [`${MARKET}.faces`], asks: [{ id: 'chest', ask: 'Look at one of his chests from all sides', says: '“This one is worn on the one side,” you say, “where it lay. That one is old all round. Somebody has made it so, on a table.” Auctioneer Mi shuts his mouth. He walks round it himself, twice. “I have said to them for twenty years that I do not know what is in it,” he says. “And now I know.” He pushes it under the bench with his foot. “I shall sell the table,” he says.', when: [{ knows: 'leviathanCoast:weighingHouse.sea' }] }] },
      cook: { works: [{ is: 'bench', craft: 'cuisine', label: 'Lend a hand in the cook boat', when: [did(`${MARKET}.across`)] }] },
      coral: {
        asks: [{ id: 'pearl', when: [{ eye: `${PEARL}.grade`, of: 1 }], ask: 'Tell her which of the pearls are scale', says: 'You point at two of them. Granny Coral does not go red. She has never been able to. “Three,” she says. “The large one as well.” She takes the three out, and puts them in her mouth, and then you do not know where they are. “You can come and stand behind the counter,” she says, a little indistinctly.' }],
      },
    },
    newPeople: [
      {
        id: 'seeds', by: 'coral', name: 'Seed Boat Miao', who: 'Her whole boat rustles. Something in the stern has begun to grow.', look: 'townswoman', comes: { oneIn: 5, with: 'qiong' }, hours: [20, 5], seen: [boats('seeds')], serves: ['trade'], goods: ['spring_silt', 'beast_manure', 'spirit_grass_extract', 'furn_plant'],
        lines: [
          { says: 'They all fell out of somewhere. Out of sacks, out of birds, out of pockets. I only pick them up. No, I cannot tell you what it will be. You will have to be there.' },
          { when: [days('seeds', 2)], says: 'That one behind me has been with me for two years. It was going to be a cabbage. I have had to raise the roof.' },
        ],
      },
      {
        id: 'iron', by: 'coral', name: 'Rust Boat Old Pang', who: 'He dives for it. He is rather brown himself.', look: 'fisherman', comes: { oneIn: 5, with: 'qiong' }, hours: [20, 5], seen: [boats('iron')], serves: ['trade'], goods: ['iron_parts', 'copper_ingot', 'refining_stone', 'iron_knuckles'],
        lines: [
          { says: 'It was all something once. A hinge. An anchor. A very bad idea. Now it is all by weight.' },
          { when: [days('iron', 2)], says: 'I found my own father’s knife down there. He always said that it had been stolen. I have put it back.' },
        ],
      },
      {
        id: 'pickle', by: 'coral', name: 'Pickle Boat Sun', who: 'You can smell him at two boats’ distance. At one, you have got used to it.', look: 'townsman', comes: { oneIn: 5, with: 'qiong' }, hours: [20, 5], seen: [boats('pickle')], serves: ['trade'], goods: ['bloodvine_jerky', 'lotus_seed_cake', 'steamed_spirit_rice', 'lotus_root_congee'],
        lines: [
          { says: 'What is in it? Time! And a cucumber. But mostly time.' },
          { when: [days('pickle', 2)], says: 'The harbour has forbidden me. Not the goods. Me. I am to stay to leeward. So I am always the last boat, and I have the finest view of all.' },
        ],
      },
    ],
    newThings: [{
      id: 'chalk', by: 'water', name: 'A rope end with chalk on it', use: 'Fish it out', hidden: { until: [did(`${MARKET}.dawn`)] },
      text: [
        { says: ['There are twenty-five notches on it, for twenty-five boats, and between them small signs: a fish, a pot, a horn. That will be the order in which they lay. By the twenty-fifth there is a different sign, and it has been rubbed out and drawn again so often that the rope is thin there.'] },
        { when: [boats('seeds')], says: ['Twenty-five notches. By the last of them stands a leaf. So it will be the seed boat on the end, when they come.'] },
        { when: [boats('iron')], says: ['Twenty-five notches. By the last of them stands an anchor. So it will be the rust boat on the end, when they come.'] },
        { when: [boats('pickle')], says: ['Twenty-five notches. By the last of them stands a nose, with a line through it. So it will be the pickle boat on the end, when they come.'] },
      ],
    }],
    tasks: [
      {
        id: `${MARKET}.planks`, title: 'All twenty-five', land: L, sub: 'Sister Qiong, the lookout', again: true, when: { realm: 3, hours: [20, 4], done: [`${MARKET}.across`] },
        asks: ['“There is a rule for when the Board comes,” says Sister Qiong. “One runs from the first boat to the last and says it in every ear. Not loudly. ‘Fish,’ one says. Then they have all been fishing.” She has a sand glass. “They are not coming tonight. But I like to know who could do it. And the soup is on whoever upsets the pickles.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'first' }, { id: 'silk', says: '“Fish.” Two bales become a mattress.' }, { id: 'lanterns' }, { id: 'raft', says: '“Fish.” Auctioneer Mi has a rod in his hand. Nobody has seen him pick it up.' }, { id: 'goats', says: '“Fish.” The goats look doubtful.' }, { id: 'cook' }, { id: 'last' }], spoilt: { wet: 'A swell came, and there was no plank there, and then there was. They fish you out. “Fish,” you say, dripping, and everybody agrees that it was very convincing. From the first boat.' } }],
        course: { by: 'time', tiers: [{ name: 'They would have got the goats', within: 90 }, { name: 'They would have got the silk', within: 70, gives: { item: 'boat_lantern' } }, { name: 'A fishing ground', within: 55 }, { name: 'Nothing but sea', within: 45 }] },
        end: 'You look back. There are sixty people sitting there in the dark with a line in the water, and over them hangs an innocent silence. Somebody has caught something. He is quite put out.',
      },
      {
        id: `${MARKET}.faces`, title: 'Who wants it?', land: L, sub: 'Auctioneer Mi, on the raft', again: true, when: { realm: 3, hours: [21, 4], done: [`${MARKET}.lot`] },
        asks: ['“They sit there like sacks of flour,” says Auctioneer Mi. “Nobody lifts a finger, it is a point of honour. And yet one of them would give his boat for it. I have to know which of them, or else I look at the wrong one when I say ‘going’.” He holds up something wrapped in a cloth. It is long, and it clinks. Five faces look at nothing.'],
        parts: [{ is: 'guess', tries: 1, says: 'Look anywhere but at the faces.', wrong: 'Mi looks at him, and says “going”. The man looks behind him, to see who is meant. There is a sigh from quite another corner. “Oh, I have broken his heart,” whispers Mi.', among: [
          { id: 'hat', label: 'The man in the hat', tell: 'They are all sitting quite still. But the hat is nodding, very slightly. He is counting out something in his lap.' },
          { id: 'fan', label: 'The lady with the fan', tell: 'There is a breath of air, always from the same side. Then it stops. It has stopped since he took off the first corner of the cloth.' },
          { id: 'twins', label: 'The two who share a stool', tell: 'Under the bench one foot treads on another foot. There is only one stool over there with two pairs of feet to it.' },
          { id: 'boy', label: 'The boy with the ham', tell: 'Somebody has stopped chewing.' },
          { id: 'captain', label: 'The captain with the pipe', tell: 'It has got clearer in the last few moments. One can see the lanterns on the far side. Somebody has let his pipe go out.' },
        ] }],
        end: '“Going,” says Auctioneer Mi, to nobody, up into the air, and turns round at the last moment and looks him in the eye. “GONE.” The hand has gone up by itself. Everybody looks at it, and most of all the man that it belongs to.',
        later: { asks: ['“Tonight it is something that ticks,” whispers Auctioneer Mi. “I have not looked. Watch them for me.”'], ends: ['It is a clock with no hands. He is beside himself with joy. “Then it is never late,” he says.', 'It was a left boot. The buyer takes off his own left boot, and throws it in the sea, and puts this one on.', 'It was eleven spoons, tied together, and one fork. Nobody can say what the fork had done.'] },
      },
    ],
    roams: [{ id: `${MARKET}.tail`, place: MARKET, name: 'The last boat on the rope', days: 5, stops: [
      { id: 'seeds', near: 'The seed boat has the end of the rope just now.', says: 'It rustles from the far end of the market, although there is no wind.' },
      { id: 'iron', near: 'The rust boat has the end of the rope just now.', says: 'The whole market lies over a little to one side. That will be the iron.' },
      { id: 'pickle', near: 'The pickle boat has the end of the rope just now.', says: 'Everybody has moved up by one. They say that it is for the sake of the view.' },
    ] }],
  },

  // ---- 442. The Nine Posts
  {
    id: POSTS,
    people: {
      tan: {
        offers: [`${POSTS}.line`, `${POSTS}.blow`, `${POSTS}.moon`],
        works: [{ is: 'gift', likes: ['rabbit_fur', 'honey_salve', 'roast_beast_meat', 'wine_plum_year'], says: '“For ME?” shouts Coach Tan Lu. He stops shouting. He does not know where to put it. It is a very small post.' }],
        lines: [
          { when: [chose(`${POSTS}.moon`, 'tell')], says: 'They ask me now what the moon is doing! Before breakfast! I had to get up and LOOK!' },
          { when: [chose(`${POSTS}.moon`, 'rags')], says: 'I have had to tie on new rags! They had worn out the old ones with LOOKING at them! It is the finest thing that I ever taught anybody, and I did not say a WORD!' },
          { when: [chose(`${POSTS}.moon`, 'jump')], says: 'She with my hat falls in on purpose now, at the high water and the low, and says a number when she comes up! She is always RIGHT! I want the hat back!' },
          { when: [tier(`${POSTS}.line`, 1)], says: 'You got there! Yes! You jumped like somebody getting out of a bath! The knees! They are not luggage, you can BEND them!' },
          { when: [tier(`${POSTS}.line`, 2)], says: 'Better! You have stopped saying goodbye to the post before you leave it! Now stop saying hello to the next!' },
          { when: [tier(`${POSTS}.line`, 3)], says: 'I have nothing to shout. I have been standing here and thinking of something. Your left foot. No. Your left foot was all right.' },
          { when: [tier(`${POSTS}.line`, 4)], says: 'I shut my eyes for that. One hears it better. It was one sound. Nine posts, and it was only one sound. Go away now. I have something in my eye.' },
        ],
        asks: [{ id: 'glasses', when: [{ lent: `${OAR}.felt` }], ask: 'Show him the felt under your feet', says: '“FELT?” shouts Coach Tan Lu. “On wet ROCK?” Then he looks again. He asks you to lift one foot, and then the other one. He has gone quite thoughtful. “One would have to come down flat,” he says, in an ordinary voice. “There would be no cheating with the heel.” He would like to have thirty pairs, and does not know whom to ask.' }],
      },
    },
    things: { shelter: { works: [{ is: 'records', courses: [`${POSTS}.line`, `${POSTS}.blow`], label: 'Read the slate behind the socks' }] } },
    newThings: [{
      id: 'marks', by: 'bell', name: 'Two lines on the sixth post', use: 'Feel along them', hidden: { until: [did(`${POSTS}.cross`)] },
      text: [
        { says: ['One is high up and green. One is low down and white with shells. In between it is as tall as you are. So it is not that the sixth post is easier some days. It is that there is less of it.'] },
        { when: [did(`${POSTS}.moon`)], says: ['There are three rags on it, red, yellow and blue, a hand’s breadth and a half apart, like buttons. The gull has taken a thread out of the yellow one. Below them somebody has begun to tie on a fourth, and has lost count, and tied a bow.'] },
        { when: [knows(`${POSTS}.moon`)], says: ['The green one is the full moon and the new. The white one is the half. You lay your hand in between, where it stands today, and know what day it is, and what they are having for supper in Netmend.'] },
        { when: [knows('leviathanCoast:standingWater.tides')], says: ['Somebody has scratched a small table under the lines, with the moon on one side and the wind on the other. You check it by what you know, and it is right, apart from one place. There it says: “Do not go by this. Go by the gull.”'] },
      ],
    }],
    tasks: [
      {
        id: `${POSTS}.line`, title: 'All nine, one after another', land: L, sub: 'Coach Tan Lu, on the first post', again: true, when: { realm: 3, hours: [6, 20], done: [`${POSTS}.cross`] },
        asks: ['“Before, you left out every second one!” shouts Coach Tan Lu. “I SAW it! I said nothing! Now you do all nine! And do not go fast! If you want to go fast you will go slowly! Go EVENLY, and then I will tell you afterwards that it was fast!”'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'p1' }, { id: 'p2' }, { id: 'p3' }, { id: 'p4' }, { id: 'p5' }, { id: 'p6' }, { id: 'p7' }, { id: 'p8' }, { id: 'p9' }], spoilt: { gap: 'You looked at it. You know that you did. He knows it too, and for once he only says it quite quietly, and that is worse. “Gap.”' } }],
        course: { by: 'time', tiers: [{ name: 'Like getting out of a bath', within: 90 }, { name: 'Without saying goodbye', within: 65, gives: { body: true } }, { name: 'Bored on the seventh', within: 50 }, { name: 'One sound', within: 38 }] },
        end: 'You are standing by the bell, and the gull is looking at you. She has not got up. You did not come past her as something that jumps. You came past her as something that is going by.',
      },
      {
        id: `${POSTS}.blow`, title: 'When it blows across', land: L, sub: 'Coach Tan Lu, holding on to his hat', again: true, when: { realm: 3, sky: ['rain'], done: [`${POSTS}.line`] },
        asks: ['“On a fine day it is gymnastics!” shouts Coach Tan Lu. The rain goes into his mouth. “Today it leans on you! So you lean back, but not on the POST! In between! You jump to where the next one is NOT, and by the time that you get there, it has blown you to where it is! I have had pupils who wept!”'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'w1' }, { id: 'w2' }, { id: 'w3', says: 'You jumped beside it, and landed on it. Your stomach does not believe it.' }, { id: 'w4' }, { id: 'w5' }, { id: 'w6', says: 'It let go of you just then, in the middle. It does that. It is not a wall, it is somebody leaning.' }, { id: 'w7' }, { id: 'w8' }, { id: 'w9' }], spoilt: { fell: 'You are under water, and it is surprisingly quiet and dry there. Then you come up. “THAT WAS WHERE IT IS!” he shouts. “I SAID, WHERE IT IS NOT!”' } }],
        course: { by: 'marks', tiers: [{ name: 'Wet, and none the wiser', marks: 3 }, { name: 'Leaning', marks: 6, gives: { item: 'goose_feather' } }, { name: 'The wind did half of it', marks: 9 }] },
        end: 'You turn round. You cannot see him for the rain. You can hear him. He is shouting your name, and he has got it right, and in the shelter thirty people are beating on a tray.',
      },
      {
        id: `${POSTS}.moon`, title: 'How tall is a post?', land: L, sub: 'Coach Tan Lu, for once in a low voice', gives: { topic: `${POSTS}.moon` }, when: { realm: 3, hours: [18, 23], done: [`${POSTS}.cross`] },
        asks: ['“The sixth is a different post every day,” says Coach Tan Lu. “They think that I shout louder on some days because I am in a temper. I shout louder because it is further DOWN.” He looks round. “It is the moon. We do not say it to people from ashore. They always ask whether it does something to us as well.” He pulls his hat down. It is nearly full tonight.'],
        parts: [
          { is: 'marks', says: 'He gives you three strips of rag, red, yellow and blue. “When it rings from Netmend,” he says. “Three evenings, and always when it rings. Tie one on where the water stands.”', marks: [{ id: 'ragRed', says: 'It is ringing. The water stands at your hip. You tie the red one round the sixth post, and it floats there, and looks foolish.' }] },
          { is: 'marks', nextDay: true, marks: [{ id: 'ragYellow', says: 'It is ringing. The red one is dry. You have to kneel down for the yellow. So the water is not late by a little, it is late by most of an hour.' }] },
          { is: 'marks', nextDay: true, marks: [{ id: 'ragBlue', says: 'You lie on your stomach on the sixth post, and tie on the blue one at arm’s length. On this day thirty pupils have fallen off it. They had jumped quite well. It was only not there.' }] },
          { is: 'choose', says: '“They all think that it is them,” says Coach Tan Lu. He has not shouted for three evenings. It is not good for him. “Do I say it to them?”', options: [
            { id: 'tell', label: '“Say it to them.”', says: 'He says it to them in the morning. It is so quiet afterwards that one hears the gull. “So on Netmend’s fish day it is HIGH?” says a small one. By noon they have a table, scratched on the shelter, and nobody weeps any more on the low days. They weep on the high ones.' },
            { id: 'rags', label: '“Leave the rags where they are.”', says: 'He leaves them. On the second day somebody asks what they are for. “WHAT DO YOU THINK?” shouts Coach Tan Lu, and is happy again. It takes them until the new moon. The one who found it out has told all the others, and has not told him that she has.' },
            { id: 'jump', label: '“Let them fall. Then ask why.”', says: 'There are six in the water at once. “WHY?” he shouts at each head that comes up. The fourth of them says, “It was too far down?” He helps her out himself. He gives her his hat to hold.' },
          ] },
        ],
      },
    ],
    topics: [{ id: `${POSTS}.moon`, place: POSTS, name: 'What the moon has to do with it', says: 'More than anybody ashore will admit. Full or new, and the water goes furthest both ways, and every day it is an hour later. Then ask the wind.' }],
  },

  // ---- 443. Ten Thousand Wings
  {
    id: WINGS,
    people: {
      shu: {
        offers: [`${WINGS}.fell`, `${WINGS}.inspector`],
        lines: [
          { when: [{ season: 'spring' }], says: 'They are sitting. All of them. Do not say anything beginning with “egg”. I have got to seven hundred, and I am breathing through one side only.' },
          { when: [did(`${WINGS}.inspector`)], says: 'I dream of him now and then. In the dream he counts, and I count, and we both get the same. I wake up quite wet.' },
          { when: [did(`${WINGS}.egg`)], says: 'One more! I look up now, when I count. I had never looked up. There is a good deal going on up there, and nobody has asked me for the number of it.' },
        ],
        asks: [{ id: 'soles', when: [{ lent: `${OAR}.felt` }], ask: 'Walk past him in felt soles', says: 'You go upright. You go right through the middle, past four hundred of them, and not one head comes round. Uncle Shu is watching with his pencil in the air. When you are back he counts, from the beginning, all the way to the end, for the first time in years. Then he looks at what he has got, and tears it into very small pieces, and you help him.' }],
      },
    },
    things: { ledge: { offers: [`${WINGS}.whose`], works: [{ is: 'care', beast: `${WINGS}.chick`, label: 'See how the small one is', when: [did(`${WINGS}.fell`)] }] } },
    newThings: [{
      id: 'bigEgg', by: 'ledge', name: 'An egg that is not one of theirs', use: 'Bend down to it', hidden: { until: [{ season: 'spring' }, did(`${WINGS}.whose`)] }, offers: [`${WINGS}.egg`], text: [
        { says: ['It is lying at the end of the ledge, where nobody sits. It is twice too big, and grey as a cloud, and when you put your hand near it your hand feels lighter. They have all moved up by one place, to be on the safe side.'] },
        { when: [did(`${WINGS}.egg`)], says: ['There is a dent in the grass, as large as a soup plate, and half a shell in it, grey as a cloud. You blow on it. It goes up, and does not come down again for some time.'] },
      ],
    }, {
      id: 'screen', by: 'ledge', name: 'A screen of grass with a slit in it', use: 'Look through the slit', seat: 'They have forgotten you. It takes about as long as it takes to get pins and needles.',
      text: [
        { says: ['He has woven it himself, and it is as tall as a man who is sitting down. From here you see them as they are when nobody is there. They quarrel. They yawn. One of them has laid down a pebble in front of another, and is looking the other way with great unconcern.'] },
        { when: [{ season: 'autumn' }], says: ['It is quiet. The ledges are white, and there is nobody on them. They all went in one morning. Uncle Shu has hung up his pencil, and sweeps. “Nought,” he says. “That is the only one that I am sure of.”'] },
      ],
    }],
    tasks: [
      {
        id: `${WINGS}.egg`, title: 'Twice too big', land: L, sub: 'Uncle Shu, behind his hand', gives: { skill: 'beastTaming' }, when: { realm: 3, hours: [5, 20], done: [`${WINGS}.whose`] },
        asks: ['“It comes every few years,” whispers Uncle Shu. “Something flies over in the night, and in the morning there is one of THOSE. I never see who. I have never put it down, because what would I write?” No one here will sit on it. It is getting cold. “It wants three evenings,” he says. “My knees will not do it.” He looks at your coat.'],
        parts: [
          { is: 'marks', says: 'Sit down with your back to the wind, and take it in under your coat.', marks: [{ id: 'warmEgg', after: 15, says: 'It weighs nothing at all. You keep a hand on it so that it does not get out at the collar. Something in there turns over, and lies the other way.' }] },
          { is: 'marks', nextDay: true, says: 'Uncle Shu has sat up with a hot brick, and is asleep on his feet.', marks: [{ id: 'nameEgg', after: 15, says: 'You know how they do it here. You say your name to it, once, quite low. After a while, from inside, there is a knock.' }] },
          { is: 'choose', nextDay: true, says: 'On the third evening there is a crack in it, and in the crack an eye. It looks at you, and out over the sea, and at you.', options: [
            { id: 'up', label: 'Carry it to the top of the stack', says: 'It climbs out on your hand. It is all wings, and has forgotten to bring a bird. Up here there is nothing but wind. It lets go of your thumb, one toe at a time, and does not fall.' },
            { id: 'bent', label: 'Put it under the bent tail', says: 'She looks at it. She looks at you, and you can see that you are getting a name for this. Then she puts it away under her, as far as it will go. In a week it is feeding her.' },
            { id: 'wait', label: 'Sit there, and see who comes', says: 'Nobody comes. It gets dark. Then there are no stars for a moment, all across the sky, without a sound. When they are back your lap is empty, and somebody has breathed on your hair.' },
          ] },
        ],
        end: 'Uncle Shu has opened his book. He turns the pencil round. In the end he writes, very small, at the edge, where the Board does not look: “One more.”',
      },
      {
        id: `${WINGS}.fell`, title: 'One of them has come down', land: L, sub: 'Uncle Shu, who counts', when: { realm: 3, hours: [5, 19], done: [`${WINGS}.low`] },
        asks: ['It is sitting at the foot of the second stack. It is grey, and it is furious, and it is about as large as a bun. “It has come down over the edge,” whispers Uncle Shu. “There are eleven nests up there. If I put it in the wrong one she will throw it out again, and she would be quite right.” He holds out his hat to you. “You have to listen. There is one who has stopped quarrelling.”'],
        parts: [
          { is: 'marks', says: 'Up the second stack, slowly.', inOrder: true, holding: 'basket', marks: [{ id: 'foot', says: 'You put it in the hat. It bites you. Then it holds on to what it has bitten.' }, { id: 'half', after: 8, says: 'You climb, with your nose to the rock, and go on climbing when they look. “Good morning,” you say, at each ledge. It seems the right thing.' }, { id: 'nests' }], spoilt: { flap: 'One of them opened her wings. You stood quite still, with a foot in the air. She shut them again. But now they are all looking. Down again, and wait until they are bored.' } },
          { is: 'guess', tries: 2, says: 'There are three that it might be.', wrong: 'She looks at it. She looks at you. She puts out her neck, and moves it back towards you, politely, with her beak.', among: [
            { id: 'pebble', label: 'The one with the pebbles', tell: 'She is turning over her pebbles, one after another, and looks under each of them.' },
            { id: 'bent', label: 'The one with the bent tail', tell: 'She has two of them under her, and she counts: left, right, and then a glance at the empty side. Her tail is not quite straight.' },
            { id: 'loud', label: 'The one who shouts', tell: 'Of all the thousands there is one shouting the same thing over and over, and stopping after it to listen.' },
          ] },
        ],
        end: 'She pushes it under her without looking, the way one puts away a purse. Then she looks at you, for quite a while. Uncle Shu says, when you are down again, that he has not written it down. It would only have been one more.',
      },
      {
        id: `${WINGS}.whose`, title: 'How they find their own', land: L, sub: 'Through the slit', gives: { topic: `${WINGS}.own` }, when: { realm: 3, hours: [5, 19], done: [`${WINGS}.fell`] },
        asks: ['All the ledges are full and there is not one that has lost her own egg. You have been wondering about it since you first lay down here. They come in from the sea at full speed, a thousand at once, and each of them drops down on the one spot, as big as a plate. If one watched one of them, just one, for long enough, one ought to find out.'],
        parts: [{ is: 'marks', says: 'Choose one, and do not let her out of your sight.', inOrder: true, marks: [
          { id: 'pick', says: 'You have chosen the one with the bent tail. She is off. There she goes. No, that is another. There.' },
          { id: 'call', after: 12, says: 'She comes back with a fish. She is still over the sea, and says something short. It is not loud. Of ten thousand, one small one lifts its head.' },
          { id: 'answer', after: 12, says: 'It answers. The whole cliff is shrieking, and it goes “eep”. She turns in the air as if somebody had pulled a string.' },
          { id: 'again', after: 12 },
        ], spoilt: { sneezed: 'You sneezed. There is a very short silence, and then there is no sky for a while. When they are all sitting again, you begin again with another one. You think that it is another one.' } }],
        end: 'So they do not look for it at all. They say their name, and somebody says, “Here.” You tell Uncle Shu. He turns it over for a time. “Then one would only have to ask,” he says. “All of them. Once.” He looks out over the ledges, and you can see that he is thinking of doing it.',
      },
      {
        id: `${WINGS}.inspector`, title: 'A gentleman from the Board', land: L, sub: 'Uncle Shu, very pale', when: { realm: 3, hours: [8, 18], done: [`${WINGS}.count`, `${WINGS}.whose`] },
        asks: ['He has clean shoes, and a small brass thing that says “click” if one presses it. He is a pleasant young man. “It is always just under,” he says. “Thirty-three years. It is a remarkable thing.” He is not here to find fault. He has got a mother in Pearlhaven, and in Pearlhaven eggs are dear, and there are children there who have not had one this year. Uncle Shu sits on the bench, and looks at his hands. Click, it says. Click.'],
        parts: [{ is: 'choose', says: 'He has got to four thousand, and he is good at it.', options: [
          { id: 'up', label: 'Clap your hands', says: 'There is no sky. When it comes back he is sitting on the ground with an egg on his hat, and the brass thing says nought. “I had four thousand and eleven,” he says. Uncle Shu sits down beside him. “Yes,” he says. “That is how it goes.” He writes “just under”. On the way to the boat he laughs. The eggs in Pearlhaven are as dear as they were.' },
          { id: 'tell', label: 'Tell him what would happen', says: 'You show him the rule, and you show him the one with the bent tail. He listens to it all. He looks at the brass thing for a long time. “My mother would like an egg,” he says. In the end he writes down a number, and does not show it to you. Nobody has come so far with baskets. Uncle Shu gets up every morning, and looks at the sea.' },
          { id: 'both', label: 'Ask what a true number is worth', says: 'So all three of you sit there until it is dark. In the end it says in the report: “Above ten thousand. Eggs may be taken from the west stack, before the first chick is out, by hand, by Shu.” Forty children had one. The west stack was very loud, and then it was quiet, and the next year they had moved. Uncle Shu still does not know. You do not know either.' },
        ] }],
      },
    ],
    beasts: [{
      id: `${WINGS}.chick`, place: WINGS, name: 'The one who fell', kind: 'a young sea swallow', eats: ['stream_minnow', 'silver_mackerel', 'bait_worms', 'bait_dough'], likes: 'stream_minnow',
      says: [
        { of: 0, says: 'It is grey, and is made of anger and fluff. It opens its beak at you. There is more beak than bird.' },
        { of: 1, says: 'It says “eep” before you have got to the ledge. Its mother looks at you as one looks at an aunt who brings sweets.' },
        { of: 2, says: 'It has real feathers now, and one tuft that will not go away. It practises on the edge, with its eyes shut, and holds on with its feet.' },
        { of: 3, says: 'It flies! It flies like a thrown glove. It comes down on your head, because that is what it was aiming at, or because it was not.' },
        { of: 4, says: 'There is one up there among the ten thousand that turns in the air when you say its name. You had not told anybody that you had given it one.' },
      ],
      does: { feed: 'It is gone, and so was very nearly your finger. “Eep,” it says. That means: and?', sit: 'It sits down on your boot, and puts its head in its own back, and leaves you standing there until it is finished.' },
      gives: [{ of: 3, gain: { item: 'goose_feather' } }],
    }],
    topics: [{ id: `${WINGS}.own`, place: WINGS, name: 'One’s own among ten thousand', says: 'One does not look. One says one’s name, and waits for somebody to say “here”.' }],
  },

  // ---- 444. The Lung
  {
    id: LUNG,
    things: {
      mouth: { text: [{ when: [knows('leviathanCoast:standingWater.tides')], says: ['Hhhhh, says the hole. You look at the moon, and take something off for the wind, and now you know how deep it will be breathing in today. You could go in without counting. You count all the same. It seems to like that.'] }], offers: [`${LUNG}.draught`] },
      wall: { offers: [`${LUNG}.fifth`], works: [{ is: 'dwell', ground: `${LUNG}.breath`, label: 'Sit down in the hollow', when: [did(`${LUNG}.wall`)] }] },
    },
    newThings: [{
      id: 'side', by: 'mouth', name: 'A crack that breathes the other way', use: 'Hold the lamp to it', hidden: { until: [did(`${LUNG}.draught`)] },
      text: [{ says: ['When the cave breathes in, this breathes out. It goes up, a hand wide, a very long way, and at the top there is a bit of sky as big as a coin. So it is not a lung. It is a flute, and somebody is holding a finger over the end.', 'If the sea should ever come further in than it ought, one can stand here, with one’s mouth to the crack. There are two worn places, for the hands.'] }],
    }],
    tasks: [
      {
        id: `${LUNG}.draught`, title: 'Where the air goes', land: L, when: { realm: 3, done: [`${LUNG}.in`] },
        asks: ['It has struck you only on the way home. The water comes in, and fills it up to the roof of the second chamber, and you do not burst. So the air that was in there must be going somewhere. You have a candle, and as much time as there is between two breaths.'],
        parts: [{ is: 'marks', inOrder: true, within: 100, holding: 'lantern', says: 'The sea is on its way in. Your ears click. Hold the candle low, go where it leans, and keep it alight.', marks: [
          { id: 'sill', says: 'It leans inland, like somebody listening at a door. So it is not the roof, where you had wanted to look.' },
          { id: 'pillar', says: 'There is weed everywhere, brown, up to your chest. On this pillar it stops short, as at a clean parting. The flame goes round it to the left, and takes your eyebrow with it.' },
          { id: 'ledge3', says: 'It whistles. It is so high that you had taken it for your own ears. It gets louder when you bend down.' },
          { id: 'crack' },
        ], spoilt: { out: 'It is out. It is quite astonishingly dark. You sit down where you are, and hold on to the rock, and it breathes over you, and has a good deal of salt on its breath. Then there is light at the mouth again, and you begin from there.' } }],
        end: 'The flame lies down flat and points. There is a crack there as wide as a hand, and it is sucking at the candle like a child at a straw. You put your ear to it. A very long way up a gull says something, and it comes out down here like an old man.',
      },
      {
        id: `${LUNG}.fifth`, title: 'A place at the bottom of the wall', land: L, when: { realm: 3, done: [`${LUNG}.wall`, `${LUNG}.draught`] }, gives: { topic: `${LUNG}.breath` },
        asks: ['There are four lines. There is room for one more, down by the floor, and somebody has made it smooth. You had not seen that the first time. Beside it lies a bit of iron with a point to it. It has been used by four people, and each of them has put it back.'],
        parts: [
          { is: 'marks', says: 'Before you do anything, do what it says. Out first.', inOrder: true, marks: [{ id: 'out1', says: 'Out. It is further down than you had thought. There is always a little more.' }, { id: 'in1', after: 10, says: 'In. You have not done anything for it. It came by itself, as the sea does, because there was room.' }, { id: 'long', after: 15, says: 'You lose count. You are not sure, for a time, who began.' }] },
          { is: 'choose', says: 'The iron is lying there.', options: [
            { id: 'cut', label: 'Cut one short line', says: 'It takes you eleven breaths. “It is no hurry,” it says. You had wanted to say something cleverer, but the stone is hard, and by the end of it that was what was left.' },
            { id: 'smooth', label: 'Leave it smooth', says: 'You run your thumb over it, and blow away the dust. Somebody will come who has more need of it. Then you see that the place is a little hollow. You are not the first one who has thought so.' },
            { id: 'stroke', label: 'Copy the stroke from the top', says: 'Up a bit, and down a bit. You do it with your eyes shut, in one breath. When you look, yours joins on to the fourth, right round the corner of the rock, as if it had been left off there and waited.' },
          ] },
        ],
      },
    ],
    grounds: [{
      id: `${LUNG}.breath`, place: LUNG, name: 'The hollow in the last chamber', dao: 'water', kind: 'body',
      says: 'It fits you. It has fitted everybody. The sea comes to the door, and goes, and you have only to get out of the way.',
      depths: [
        { name: 'Two breaths', minutes: 4, hint: 'Sit down. You will be out of step with it at first. That is not your fault.', says: 'It breathes, and you breathe. You try to keep up with it, and get giddy. Then you leave off trying, and begin to yawn, and in the middle of the yawn you notice that it is yawning as well.' },
        { name: 'One, with a gap in it', minutes: 9, when: [did(`${LUNG}.fifth`)], hint: 'There is still something at the bottom of the wall that you have not looked at.', says: 'There is a moment when it is all out, and has not begun to come in. It is not long. You had always hurried across there, as one does by a dark door. Now you look in. There is nothing in there. It is very friendly.' },
        { name: 'A day’s sail long', minutes: 18, when: [{ realm: 4 }, knows(`${POSTS}.moon`)], hint: 'Something moves it, and it is not in here. Out at the posts there is a man who shouts, and who knows what it is, and does not like to say.', says: 'It is not this cave that breathes. It is all of it, from here as far as the island that is never in the same place, and out beyond that, and it goes round after the moon like a child after a cart. You are breathing with something that has never once been in a hurry. When you stand up you are hungry, and it is the tenth day.' },
        { name: 'Yours as well', minutes: 25, when: [{ realm: 5 }, { knows: 'emberWastes:throat.standing' }], hint: 'It carries you off with it every time, and you are glad to go. You have yet to learn how one stands beside something large, and be stronger than you are.', says: 'You have been breathing with it, as one falls into step with a crowd. Now you leave off. It goes in, and you go out, at your own pace, short and a little crooked, and you do not hold it, and do not hide it. It had not noticed until then that there was anybody. For half a breath the sea waits, as one does when somebody has spoken. Then it goes on, and so do you, beside it.' },
      ],
    }],
    topics: [{ id: `${LUNG}.breath`, place: LUNG, name: 'Out first', says: 'Everybody begins at the wrong end. Breathe out, to the bottom, and wait. It comes in by itself.' }],
  },

  // ---- 445. The Pearl Stair
  {
    id: STAIR,
    things: {
      hall: { offers: [`${STAIR}.hands`, `${STAIR}.weights`] },
      garden: { works: [{ is: 'dwell', ground: `${STAIR}.gap`, label: 'Sit down by the old one', when: [did(`${STAIR}.answer`)] }], text: [{ when: [did(`${STAIR}.nine`)], says: ['The old one shifts a little on her stone, and there is room beside her. The small one has got a knife with a wooden handle now, and prunes with that. It is too big for it. It does so with its teeth as well, out of habit.'] }] },
    },
    newThings: [
      {
        id: 'signs', by: 'hall', name: 'A wall of hands', use: 'Lay your own on one of them', hidden: { until: [did(`${STAIR}.songs`)] },
        text: [
          { says: ['There are hands cut into the wall, hundreds of them, in three long rows. Some of them do not sing, among the Pearlfolk, and some do not hear. So here every song stands a second time. One goes along it with one’s palms, from hand to hand, and has it.'] },
          { when: [knows(`${STAIR}.hands`)], says: ['You go along with your palm. A flat one: somebody comes. A cupped one: eat. One with its back to you: go well. By now you could not say whether you know them by ear or by hand. The one who stands beside you has never known either.'] },
        ],
      },
      {
        id: 'deep', by: 'garden', name: 'A door of green water', use: 'Put your arm through', hidden: { until: [did(`${STAIR}.answer`), knows(`${LUNG}.breath`)], hint: 'Behind the coral there is another door, and it is made of water, and on the other side there are lights. It is a long way. You would have to know something about breathing that you do not know yet.' }, offers: [`${STAIR}.nine`],
        text: [
          { says: ['It is as cold as a key. Behind it there are nine rooms, one after another, and nobody has let the water out of them. The Pearlfolk go in there as one goes to look at old clothes. They have drawn a line on the floor, of mother of pearl, for whoever cannot see very well with his cheeks full.'] },
          { when: [did(`${STAIR}.nine`)], says: ['Nine rooms, and you know them now. The fourth has the air under its roof, for whoever is in need of it. You have left a hand there, on the wall, in the wet lime. They showed you where.'] },
        ],
      },
      {
        id: 'records', by: 'hall', name: 'Shells on strings', use: 'Run them through your fingers', hidden: { until: [did(`${STAIR}.weights`)] },
        text: [
          { says: ['Every string is a year. There is a shell for everybody who came down the stair, and a hole in it for everybody who went up again. On the last string, right at the end, is one that is quite new, with a hole. It has been bored with great care, not quite in the middle.'] },
          { when: [did(`${STAIR}.nine`)], says: ['You have found her: the diver with the knife. It is a small grey shell, forty years back, with no hole in it. Beside it on the string hangs a second one, tied on afterwards, with a very fine thread. It is the pearl. They would have given it to her.'] },
        ],
      },
    ],
    changed: [{ id: 'handOnWall', when: [did(`${STAIR}.hands`)], model: 'markBand', by: 'signs' }],
    tasks: [
      {
        id: `${STAIR}.hands`, title: 'The songs, for the palm', land: L, gives: { topic: `${STAIR}.hands` }, when: { realm: 3, done: [`${STAIR}.songs`] },
        asks: ['One of them takes you by the wrist. It is the tallest, and you have never seen her open her mouth. She taps her ear, and shakes her head, and smiles. Then she lays your hand on the wall, into one that is cut there, and leads it along. A flat hand is held out. A cupped one goes round and round. The third turns its back to you, and the fingers let go one after another.'],
        parts: [{ is: 'solve', says: 'She stands in front of you now, and holds up both of her own hands, and waits. Somebody has come. They should eat something. Then they have to go.', right: ['flat', 'cup', 'back'], wrong: 'She laughs without a sound, with her whole face. You have sent her away before she had sat down. She goes out, and comes in again.', turns: [{ id: 'cup', label: 'The cupped hand, going round' }, { id: 'fist', label: 'A fist' }, { id: 'back', label: 'The back of the hand, letting go' }, { id: 'flat', label: 'The flat hand, held out' }] }],
        end: 'She does it again after you, and leaves a gap at the end of the first, with her head on one side. It is for your name. You think for a moment, and then you do something with your fingers. She does it back. So that is what you are called, down here.',
      },
      {
        id: `${STAIR}.weights`, title: 'The hall of weights', land: L, when: { realm: 3, done: [`${STAIR}.down`] },
        asks: ['There are four pans on one beam, and it hangs crooked. Behind it is a door that is only shut because everything is a little out of true. On the ledge lie the things that people have left here, because they were too heavy for them. You take them up one by one. It has nothing to do with size.'],
        parts: [{ is: 'solve', says: 'Lay on the lightest first, or it will swing. Lightest is what somebody has really let go of.', right: ['ring', 'letter', 'debt', 'sorry'], wrong: 'It swings, and all four pans turn over, quite slowly, one after another, and the things sink down again to where they were. A fish has been watching. It goes out.', turns: [{ id: 'sorry', label: 'An apology, never made' }, { id: 'ring', label: 'A ring, given back' }, { id: 'debt', label: 'A bill, nearly paid' }, { id: 'letter', label: 'A letter, never opened' }] }],
        end: 'The beam stands level, and the door drifts open, as doors do. It is the record room. You look round once more. The apology is still in its pan, and it is not lying as heavily as it did. Perhaps it only wanted to be put somewhere.',
      },
      {
        id: `${STAIR}.nine`, title: 'Nine rooms with the water in', land: L, when: { realm: 3, done: [`${STAIR}.answer`, `${LUNG}.fifth`] }, keep: 'a diver’s knife, clean', use: { is: 'show', to: `${PEARL}.ringer`, says: 'He reads the initials on the handle, and his lips move. He knows them all by heart. “She was the first that I rang for by myself,” he says. “I was nine, and my father held the rope above my hands.” He gets out the list, and puts a small mark beside her. It is not a line through it. It is a pearl.' },
        asks: ['The small one is going ahead. It has a light in its fist, and turns round to see whether you are coming, and swims backwards. Out first, you think. To the bottom. Then you put your head through the door, as one does into a very cold hat.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'lamp', marks: [
          { id: 'first', says: 'It is a dining room. The bowls are on the table, and in each of them lives somebody with claws.' },
          { id: 'mirrors', says: 'Here all the walls are of mother of pearl. There are forty of you, with fat cheeks, and one small one, who is showing off.' },
          { id: 'air', says: 'The fourth. It pulls you up by the sleeve. Under the roof there is air, and it smells of candles. It has been kept for a very long time.' },
          { id: 'nursery', says: 'This was a nursery. There is a rope with a knot for every year. The small one shows you how far up it is already.' },
          { id: 'knife', says: 'In the last there is a cushion, with a knife on it. They fetched it up from the stair. They had not known whom to give it to.' },
          { id: 'back' },
        ], spoilt: { gasp: 'You had begun with the breathing in. Now you are sitting on the coral with somebody’s cool hand on your back. They do not laugh. The small one does, but in the next room. Out first, and begin again.' } }],
        end: 'You take it up by the handle, and look round at them. All of them have lifted one hand, with its back to you, and the fingers let go, one after another. It is not for you. It is for her.',
      },
    ],
    grounds: [{
      id: `${STAIR}.gap`, place: STAIR, name: 'Beside the old one', dao: 'music', kind: 'dao',
      says: 'She is not singing. She has not been for some time. It is a very particular kind of not singing.',
      depths: [
        { name: 'What is still going on', minutes: 6, hint: 'Sit down beside her. She will not mind. She has been here since before there was a stair.', says: 'You wait for it to begin. After a while you see that it has not stopped. The weed goes to and fro, and the light on the floor, and your own blood. She nods, very slightly, on the beat.' },
        { name: 'The gap at the end', minutes: 14, when: [knows(`${STAIR}.hands`), { realm: 4 }], hint: 'You have only ever had it by ear. In the hall there is one who has never heard it, and knows it better.', says: 'At the end of the first song there is a gap, for the name. You had taken it for the place where the song leaves off. It is the only part that they have not made up. All the rest is so that somebody should be able to come in just there, and say who it is.' },
      ],
    }],
    topics: [{ id: `${STAIR}.hands`, place: STAIR, name: 'Three songs, for the palm', says: 'A flat hand: somebody comes. A cupped one, going round: eat. The back of the hand, letting go: go well.' }],
  },

  // ---- 446 and 453. The School of Nine Sails, and its race
  {
    id: SAILS,
    people: {
      fan: {
        offers: [`${SAILS}.rail`, `${SAILS}.nine`],
        works: [{ is: 'library', library: `${SAILS}.library`, label: 'Ask for the key to the library', when: [did(`${SAILS}.knots`)] }],
        lines: [
          { when: [did(`${SAILS}.nine`)], says: 'You came to the ninth, and you said no. I have had people here with six gold buttons who could not do that. They are very good sailors. They are all lying off the north reef.' },
          { when: [event('classRace')], hours: [9, 17], says: 'You may row with whom you like. We shall find out about your character. I have put you down in pencil.' },
        ],
        asks: [{ id: 'needle', when: [knows('redDust:compassThatWillNotSettle.pull')], ask: 'Tell her of a needle that will not settle', says: '“It tells the truth about something underneath,” says Master Hongfan after you. She goes to a drawer, and gets out a chart, and on it one spot has been rubbed quite thin. “Here they all write ‘compass broken’,” she says. “For two hundred years. I have thrown away eleven good compasses.” She takes the pen. “Something here,” she writes, and hangs up the twelfth on a nail, where everybody can see it.' }],
      },
      bo: {
        offers: [`${SAILS}.voyage`],
        works: [{ is: 'spar', ladder: `${SAILS}.tillers`, label: 'Sail round the rocks against somebody', when: [did(`${SAILS}.class`)] }, { is: 'judge', eye: `${SAILS}.go`, label: 'Say whether one should go out', when: [did(`${SAILS}.class`)] }],
        lines: [{ when: [{ rung: `${SAILS}.tillers`, of: 6 }], says: 'I lifted my hat, yesterday, when you went about. Just by a finger. I have not told the others. One has a reputation.' }],
      },
      bing: { works: [{ is: 'bench', craft: 'cuisine', label: 'Peel something for her', when: [did(`${SAILS}.supper`)] }] },
      tou: {
        lines: [{ when: [tier(`${SAILS}.rail`, 3)], says: 'You did it faster than me! I have been practising on my shoes. I could not get out of them last night. I slept in them.' }],
        works: [{ is: 'gift', likes: ['twisted_rope', 'honey_cake', 'lotus_seed_cake', 'goose_feather'], says: '“Is that for ME?” says Little Tou. He looks to see whether there is a rope in it. If there is one, he cannot speak for a moment.' }],
      },
      xun: {
        offers: [`${SAILS}.bearings`],
        lines: [{ when: [did(`${SAILS}.voyage`)], says: 'You asked me where we were. In front of everybody. And then you simply went there.' }],
        asks: [{ id: 'why', when: [days('xun', 3)], ask: 'Ask how she always knows', says: '“I do not,” says Xun. “I only know when it is not so.” She thinks. She does it with her whole forehead. “They all look for the right way,” she says, “and there are such a lot of ways that could be it. I look for the ones that it is not. In the end there is usually only one left over. And then I say it quietly, in case.”' }],
      },
    },
    things: {
      charts: { text: [{ when: [did(`${ISLE}.name`)], says: ['Nine hundred charts. On the big one by the window the hole has gone, the one that they all used to put a pencil through. Something is there now. The first form stands in front of it, and argues about whether it is a remark or a landing place.', 'Your hat is on its peg.'] }] },
      deck: { offers: [`${SAILS}.dry`], text: [{ when: [event('classRace')], says: ['They are all hanging in the rigging, right up to the masthead, and shouting. She has never been in the water, but today she has a crew of forty. The figurehead has a red scarf on one side and a green one on the other. She is not going to take sides.'] }] },
    },
    newThings: [{
      id: 'board', by: 'charts', name: 'The board with the paper boats', use: 'Find your own', hidden: { until: [did(`${SAILS}.class`)] }, works: [{ is: 'contest', contest: `${SAILS}.race`, label: 'Put your name down for the race' }, { is: 'records', courses: [`${SAILS}.rail`], label: 'Read the times for the nine knots' }],
      text: [
        { says: ['Everybody at the school has a boat on it, folded out of paper. Under it stands what they can do: knots, charts, weather, a night at sea. Most have got to charts. Yours is at the bottom, next to a boy who is nine. It has been folded very neatly.'] },
        { when: [did(`${SAILS}.bearings`)], says: ['Your boat has been moved up as far as “charts”. Nobody has said anything. The boy who is nine has written “good” on it, very small.'] },
        { when: [did(`${SAILS}.voyage`)], says: ['Your boat hangs at “a night at sea”. There are only eleven up there. They all lean a little to the left, for that is where the window is. Somebody has given it a lantern, with a yellow pencil.'] },
        { when: [did(`${SAILS}.nine`)], says: ['It is not on the board any more. For a moment you are quite hurt. Then you see that they have taken it off, and put it in the window, where the pilots’ boats are. There the sun has bleached them all until one cannot read the names.'] },
      ],
    }],
    tasks: [
      {
        id: `${SAILS}.rail`, title: 'Nine knots along a rail', land: L, sub: 'Master Hongfan, with the watch', again: true, when: { realm: 3, hours: [7, 18], done: [`${SAILS}.knots`] },
        asks: ['“A knot is a promise,” says Master Hongfan. “It says: I shall hold for as long as you want, and I shall let go when you ask me. If it only does the one it is a tangle, and if it only does the other it is a bow.” There are nine pegs along the rail, and a rope’s end at every peg. This time she really has set the watch going.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'rope', marks: [{ id: 'k1' }, { id: 'k2' }, { id: 'k3', says: 'The third is for a bucket. It has to put up with being empty as well.' }, { id: 'k4' }, { id: 'k5', says: 'The fifth is for a person. You do it twice.' }, { id: 'k6' }, { id: 'k7' }, { id: 'k8' }, { id: 'k9' }], spoilt: { granny: 'She pulls at it with one finger, and it lies down. “That,” says Master Hongfan, “was a bow.” All the rope ends are shaken out again.' } }],
        course: { by: 'time', tiers: [{ name: 'It would hold a goat', within: 100 }, { name: 'It would hold a boat', within: 75, gives: { item: 'twisted_rope' } }, { name: 'In the dark, in a hurry', within: 55 }, { name: 'As the coil monitor dreams of it', within: 42 }] },
        end: 'She goes along the rail, and undoes them, one after another, each with one short tug, and they fall open like hands. “Good,” says Master Hongfan. “They let go.”',
      },
      {
        id: `${SAILS}.dry`, title: 'Sinking on dry land', land: L, sub: 'The first form, all at once', again: true, when: { realm: 3, hours: [8, 17], done: [`${SAILS}.knots`] },
        asks: ['“You be the captain!” they say. “We are going to have a storm!” There are ten of them, and they have rehearsed it. She stands on her blocks in the grass, a buttercup is growing by the rudder, and she is sunk three times a week. “You have to shout it in the right order. If you shout it wrong we all fall down.” They are looking forward to that.'],
        parts: [{ is: 'marks', inOrder: true, within: 45, says: '“IT IS BLOWING!” shouts the lookout. Little Tou throws a bucket of water over you. That is his job. Sail, hatches, helm, and then the heads: that is yours, and you have as long as the bucket needs to run dry.', marks: [
          { id: 'stormSail', says: '“SAIL!” They hang on to it, all five, and it is a bed sheet.' },
          { id: 'stormHatch', says: '“HATCHES!” Bang. Somebody has shut in his own plait.' },
          { id: 'stormHelm', says: '“ROUND INTO IT!” She stands on blocks, and does not move, and everybody leans over to the left.' },
          { id: 'stormHeads' },
        ], spoilt: { late: '“AAAH!” They all fall down, very thoroughly. It takes some time until the last of them has stopped rolling. The lookout has gone down with one hand at her cap.' } }],
        end: '“...eight, nine, ten,” they count. “All there, Captain!” They are quite disappointed, and quite proud. Then one of them says, “And you?” They had left you out. They write it down, on a slate, for next time: count the captain.',
        later: { ends: ['They have been saved again. “Tomorrow with a whale,” says the lookout.', 'You forgot nothing. Little Tou throws the second bucket anyway. It had been filled.', 'Somebody has hidden in the hold so as to be one too few. It took you four minutes to find out. She is delighted with you.'] },
      },
      {
        id: `${SAILS}.bearings`, title: 'The second paper: where are we?', land: L, sub: 'Xun, who holds the lamp', when: { realm: 3, hours: [19, 24], done: [`${SAILS}.class`, `${SAILS}.rail`] },
        asks: ['One sits on the star deck with a chart and a bit of string. Xun is allowed to hold the lamp, and is not allowed to help. She is suffering. “You have the pole star,” she says, to the lamp. “And you have the light at the reef, and the pagoda. One of them tells you how far up you are. Two of them, crossed, tell you where. And it is no use before you have turned the chart the right way round.” She claps her hand over her mouth.'],
        parts: [{ is: 'solve', says: 'You have a chart, a string, and a pencil. The wind has got under one corner already.', right: ['turn', 'star', 'light', 'pagoda', 'cross'], wrong: 'You are in the middle of a rice field. Xun looks at the lamp with all her might. You rub it out.', turns: [{ id: 'light', label: 'A line from the light on the reef' }, { id: 'cross', label: 'A cross where the lines meet' }, { id: 'turn', label: 'Turn the chart to the north' }, { id: 'guess', label: 'A cross where it looks nice' }, { id: 'pagoda', label: 'A line from the pagoda' }, { id: 'star', label: 'Measure up to the pole star' }] }],
        end: 'You make the cross. It is on the star deck, on the third plank from the left, and that is where you are sitting. Xun breathes out. “One can tell from that that it is right,” she says. “It is a thing that hardly anybody checks.” In the hall they have lit the lamps, and somebody is moving a paper boat.',
      },
      {
        id: `${SAILS}.voyage`, title: 'The third paper: a night at sea', land: L, sub: 'Old Master Bo', again: true, pay: { stones: 14 }, when: { realm: 3, hours: [17, 23], done: [`${SAILS}.bearings`] },
        asks: ['Six pupils, one boat, and all the isles. “I am coming along,” says Old Master Bo. “I shall be in the bottom, under the sail. I shall not say anything, whatever you do. If you go on to a rock I shall get wet, and I shall remember it. That is the only thing that I am there for.” He gets in, and lies down. The hat goes over his face.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'lantern', marks: [
          { id: 'jetty', says: 'Six, and a hat.' },
          { id: 'ring', says: 'You pass the lotus ring. They have all left off talking by themselves. One of them has her hand in the water.' },
          { id: 'reef', says: 'Here the wind drops. They look at you. You ask Xun where you are. She says it, very quietly, and you turn the helm.' },
          { id: 'posts', says: 'By the nine posts somebody shouts across the water that your left foot is lazy. “It is,” says the hat.' },
          { id: 'home' },
        ], spoilt: { rock: 'Crunch. It is only a small one. Water comes in over the hat. Nobody says anything, for a very long time, and then you all row back to the jetty together.' } }],
        end: 'It is getting light. Four of them are asleep on one another. The hat sits up. “The third rock,” says Old Master Bo, “was nearer than you thought, and further than I thought. So I have learned something as well.” He goes off to breakfast.',
        later: { ends: ['Another six. One of them has brought a pillow. In the end it is you who has it.', 'All the way there somebody sang. All the way back somebody else did. It was the same song.', '“You did not count,” says the hat, as you tie up. You count. There are seven. The seal goes home by himself.'] },
      },
      {
        id: `${SAILS}.nine`, title: 'A pilot’s nine questions', land: L, sub: 'Master Hongfan', gives: { topic: `${SAILS}.pilot` }, when: { realm: 3, hours: [18, 23], done: [`${SAILS}.pilot`, `${SAILS}.voyage`] },
        asks: ['“I told you that there was only one question,” says Master Hongfan. “That was for the certificate. This is for the sea.” She counts them on her fingers. What is the wind, what is the bottom, where is the moon. Who is waiting, who is aboard, who is tired. What is she carrying, what has she got against you. There she stops, and has a finger over.', '“They have loaded,” she says. “They have paid. They are all standing there with their hats on, and it is a lovely evening. Your left knee hurts.”'],
        parts: [{ is: 'solve', says: 'She waits. The window is open, and outside it really is a lovely evening.', right: ['smell', 'ask', 'no'], wrong: '“Then you are out there now,” says Master Hongfan, “and it is ten o’clock, and it is beginning.” She does not raise her voice. “They trusted your hat. Again.”', turns: [{ id: 'go', label: '“Cast off”' }, { id: 'ask', label: 'Ask what the gulls are doing' }, { id: 'no', label: '“Not tonight”' }, { id: 'smell', label: 'Go to the window, and smell' }, { id: 'pay', label: 'Ask how much they have paid' }] }],
        end: '“They will be angry,” she says. “They will say that it did not blow at all. And you will never be able to show them.” At ten a shutter begins to bang. She goes and hooks it up. “The ninth is whether to go at all,” says Master Hongfan. “It is the only one that nobody ever thanks you for.”',
      },
    ],
    ladders: [{
      id: `${SAILS}.tillers`, place: SAILS, name: 'Round the three rocks',
      says: 'Two boats, two helms, out from the jetty, round the three rocks, and home. Whoever gets there second puts away both sails. Old Master Bo is the judge. He listens to it.',
      rungs: [
        { name: 'The boy who is nine', who: 'He has a cushion under him, so as to be able to see over the side.', edge: 0.7, right: 'patience', tell: 'He takes every puff of wind that comes, and goes off after it like a dog after a cart. There is a better one coming, a little behind.', wins: 'You let him go. He is by the gulls already, and has got no wind, when yours arrives. “How did you KNOW?” he shouts, across half the sea.', loses: 'You went after him. There were two of you by the gulls, and it was very peaceful there.' },
        { name: 'Little Tou', who: 'He has tied everything that can be tied.', edge: 0.8, right: 'speed', tell: 'His knots are wonderful. At each rock he has to undo four of them.', wins: 'You are round while he is still at the second. He shows it to you afterwards, and it really is a very good one.', loses: 'You wanted to do it as neatly as he does. But he has had practice at being slow.' },
        { name: 'Two sisters who do charts', who: 'They only steer by paper, and it is right.', edge: 0.9, right: 'force', tell: 'They keep well off the second rock, because it says so on the chart. Between the rock and them there is room for a boat, if somebody wants it badly.', wins: 'You go through the gap with your sail hard in and your heart in your mouth. They make a note of it. “Passable,” they write.', loses: 'You kept well off it as well. So they were ahead, and they were right, and there was nothing to be done.' },
        { name: 'Xun', who: 'She says “sorry” when she overtakes.', edge: 1.0, right: 'guard', tell: 'She has seen the puff on the water, on your weather side. She is going to go by just there. She is already looking sorry.', wins: 'You are sitting there already, on the exact spot, and she has to go round you. She beams. “Nobody ever does that,” she says.', loses: '“Sorry,” says somebody, close beside you, and then you are looking at a stern.' },
        { name: 'The harbour master of Pearlhaven', who: 'He was at the mast until supper once, and he has come up in the world, and he has put on weight.', edge: 1.08, right: 'speed', tell: 'His boat is heavy, and likes going straight on. At every rock she needs a moment to be talked round.', wins: 'You are round the third while he is still explaining it to her. He takes off his cap to you, and one sees that he has got no hair left.', loses: 'It was a long straight stretch, and you let him have it. He waves his net at you.' },
        { name: 'Cook Bing', who: 'She does not sail. She goes where she wants to go, and it gets out of her way.', edge: 1.15, right: 'patience', tell: 'She comes straight at you with everything up. She has a pot on the stove. She will have to turn back.', wins: 'You give way, and wait. Between the second and the third rock she lifts her nose, says a word, and goes home. The soup is saved, and you have won.', loses: 'You did not want to give way. Hardly anybody has ever wanted to, more than once.' },
        { name: 'Old Master Bo', who: 'With his hat over his face.', edge: 1.22, right: 'guard', tell: 'He lies there, and does nothing. His boat goes where the current goes. By the third rock it runs along on the inside, just where you would like to be.', wins: 'You are in the current before him. His boat bumps against yours, very softly. The hat moves. “Oh,” it says, “is there somebody here?”', loses: 'You sailed beautifully. He drifted. He is putting on his shoes on the jetty when you get in.' },
        { name: 'Master Hongfan', who: 'She has not been out for nine years. She has put a scarf on.', edge: 1.3, right: 'force', tell: 'She looks at the sky, at you, at the sky. She has reefed. She believes that it is going to blow up. It is what she always believes.', wins: 'You leave it all standing. It blows up just as you come in under the jetty, and she is right, and you are first. “That was stupid,” says Master Hongfan. She is laughing. You have never heard it before.', loses: 'It blew up. You sit there beside your mast, which is lying down, and she throws you a rope as she goes by. There is a very good knot in it.', gives: { item: 'boat_sail' } },
      ],
      top: 'There is nobody left who has not put away your sail for you. In the first form they play at being you. One of them is the hat. Old Master Bo says that you may come and lie in the bottom of the boat now, if you like, and be got wet by somebody else.',
    }],
    contests: [{
      id: `${SAILS}.race`, place: SAILS, name: 'Pupils against masters', on: { event: 'classRace' }, by: { ladder: `${SAILS}.tillers` },
      says: 'Once a year they go right round the isle, and everybody has a crew. You have been given four, two reds and two greens, and one of them has never been in a boat before, and they are all looking at you. “It is nothing to do with winning,” says Master Hongfan. She has not slept. The long boats, with twelve oars, are for afterwards.',
      turns: [
        { says: 'They want to know who is to do what. There is the quick one, the strong one, the one who has never been out, and Xun.', options: [
          { id: 'xun', label: 'Xun at the bow, looking', by: 14, says: '“A bit to the left,” she says. Nobody asks why. The new one gets the bailer, and bails like an angel.' },
          { id: 'strong', label: 'The strong one everywhere', by: -4, says: 'He does it all. By the first rock he is purple, and the others are holding his coat.' },
          { id: 'lots', label: 'Let them draw lots', by: 3, says: 'It is fair. The quick one has got the anchor. He would so much like to be quick with it.' },
        ] },
        { says: 'At the north end the second form has gone down, tub and all, at the same place as every year. There are eight heads in the water, in a row, and they wave to you, very politely.', options: [
          { id: 'take', label: 'Take them all aboard', by: 14, says: 'There are thirteen of you now, in a boat for five. She sits so deep that the wind cannot do a thing with her, and eight of them are rowing with their hands.' },
          { id: 'rope', label: 'Throw them a rope', by: 4, says: 'They hold on to it, one behind the other, and sing. It is like sailing with a wet carpet. But it is a brave carpet.' },
          { id: 'call', label: 'Call that the masters are coming', by: -6, says: '“They always are!” the second form calls back. You look round, to see how near they are. You do it five times, and one cannot steer in that direction.' },
        ] },
        { says: 'It is the last stretch, against the tide. The new one has turned green. The masters are half a length ahead. On the jetty seventy people are screaming, and one ladle.', options: [
          { id: 'song', label: 'Let them sing', by: 12, says: 'You begin, and it is the wrong tune. They all come in. It pulls together, all of a sudden, as if there had only been one oar the whole time.' },
          { id: 'shout', label: 'Shout “faster”', by: -2, says: 'They all go faster. They all do it at a different time.' },
          { id: 'green', label: 'Give the green one the helm', by: 8, says: 'He looks at the jetty, and nothing but the jetty, because then he feels better. She has never gone so straight.' },
        ] },
      ],
      rivals: [
        { name: 'The second form, in a tub', strength: 24, says: 'They have painted teeth on it. They are here every year, and go down every year at the same place.' },
        { name: 'The two chart sisters', strength: 44, says: 'They sailed it yesterday, on paper. They know already how it came out.' },
        { name: 'The harbour master, with his old crew', strength: 60, says: 'They are all fat, and all important, and today they call each other by names that you would not repeat.' },
        { name: 'Cook Bing’s boat', strength: 76, says: 'Whoever was sick last year is rowing. It is a very strong crew.' },
        { name: 'The six masters', strength: 94, says: 'Five of them are rowing. The sixth has a hat over his face, and is steering.' },
      ],
      gives: { item: 'boat_sail' },
      won: 'You are in by half a nose. For a moment nobody understands. Then seventy pupils jump into the water in their clothes. “We tell them every year that one does not win by stopping,” says Master Hongfan. She is quite pale. “I shall have to leave off saying it.” She gives you the sail, folded, and shakes hands with your crew one after another, and with the green one twice.',
      placed: 'There was one ahead of you, and it was not by much. Your crew would like to go round again at once. There is soup. She has asked what is in it, and today everybody shouts something, and it is all of it right.',
      last: 'When you come in they have lit the lanterns. They have all waited. “Fifth,” says the new one, in wonder. He has never been fifth at sea before.',
    }],
    libraries: [{
      id: `${SAILS}.library`, place: SAILS, name: 'The library of the Nine Sails', keeper: 'fan', lends: true,
      says: 'It smells of tar, and of paper that has been wet once. Every shelf has a strip of wood along the front, so that nothing slides out in a swell. It is on dry land. “It is a matter of principle,” says Master Hongfan. “If you lend something, you tie it on.”',
      floors: [
        { name: 'For the first form', books: [`${SAILS}.sorry`, `${SAILS}.wind`, `${SAILS}.home`] },
        { name: 'For whoever has been out at night', books: [`${SAILS}.oldPilots`, `${SAILS}.stars`], when: [did(`${SAILS}.voyage`)], shut: 'It says on it: “After the third paper.” Under that a small hand has written: “It is only stars. I have looked through the keyhole.”' },
        { name: 'A shelf by itself', books: [`${SAILS}.log`], when: [chose(`${TOMB}.berth`, 'log')], shut: 'It is an empty shelf with a strip along the front. There is a card. “Kept free. He said that he would bring it.”' },
      ],
    }],
    writings: [
      {
        id: `${SAILS}.sorry`, place: SAILS, title: 'Rocks That Somebody Was Sorry About', by: 'two hundred and six captains', kind: 'travel',
        pages: [
          '“Here. North of the ring, a hand under the water. It was a fine day, and I was explaining something to my brother-in-law.” Then come the bearings, very exact. They have all given their bearings very exactly. They had plenty of time to take them.',
          '“Here also. I had read about the one before, and was so careful to keep away from it that I did not see this one. I propose the name ‘The Other’.” In the margin somebody has written: “There is a third. I propose no name. I should like to go home.”',
          '“Not here. I was mistaken. It was a whale. I apologise to those who have been going round it for eleven years, and I apologise to the whale.”',
          'The last entry has been written by a child, with a ruler. “I have read them all. There are two hundred and six. At a hundred and ninety of them somebody was talking.”',
        ],
      },
      {
        id: `${SAILS}.wind`, place: SAILS, title: 'The Wind, for People in a Hurry', by: 'Old Master Bo, when he was young', kind: 'craft',
        study: { hours: 2, says: 'You put it away, and look out of the window. A dark patch is coming across the water, and you know just when it will be at the jetty. You count. The rope slaps against the mast.' },
        pages: [
          '“You cannot see it. That is the first thing that people hold against it. But one can see everything that it does, and it does nothing in secret. It draws on the water with its finger beforehand, it asks every single blade of grass, and it pushes its own smell along in front of it.”',
          '“If the water is dark in one place, something is on its way there. If it is dark everywhere, it has come. If it is quite smooth, and the gulls are sitting on the roofs with their heads in, all looking the same way, it is still taking off its coat.”',
          '“One does not sail against it. One sails a little to the left of being against it, and then a little to the right, and in the end one is there, and it has not noticed. My wife says that she has known about this for a long time.”',
          '“To people in a hurry: it is not going your way. It is not going against you either. It has not heard about you. Once you have got over that, it is a very great relief.”',
        ],
      },
      {
        id: `${SAILS}.home`, place: SAILS, title: 'Letters That Were Not Sent', by: 'various first forms', kind: 'letters',
        pages: [
          '“Dear Mother, I am well. I was tied to a mast, but it is allowed. The food is good, and there is somebody with a ladle. I have not cried. Rain has come in here on the paper.” It is a very regular sort of rain.',
          '“Dear Uncle, you said that it would make a man of me. It has made a coil monitor of me. Kindly tell Grandfather that he has been doing it wrong all his life. Tell him nicely.”',
          '“Dear all, I had written that I wanted to come home. I have found the letter again in my other trousers. So you did not get it. That is a good thing, because today I had the helm, and somebody said ‘that was rather nice’.”',
          'On the last sheet there is only: “Dear Mother.” Then there is a drawing of the sea. It is just a line, from one side to the other. Whoever drew it has pressed very lightly, and must have taken a long time.',
        ],
      },
      {
        id: `${SAILS}.oldPilots`, place: SAILS, title: 'What the Old Pilots Would Not Say', by: 'a pupil who asked them', kind: 'history', chained: true,
        damaged: { pages: [2], mend: [['pressed_paper', 1], ['spirit_ink', 1]], says: 'The third leaf has been out in the rain. It has been out there on somebody’s knees, by the look of it. One would have to lay it on new paper, and go over what is left.' },
        pages: [
          '“I asked eleven of them what was the worst that they had been through. Nine told me about a storm. One of them told me about a flat calm. The last said, ‘My first passenger.’ He would not say any more, and he bought me a bun.”',
          '“I asked who had been the best. They all named somebody who was dead, and they all named somebody different, and each of them said, ‘He was not brave, you know.’ It was meant as praise. I have thought about that a good deal.”',
          '“I asked them about the night of the Late Boat. Four of them had been out on the quay. They had seen the lamp not being lit. They had said to one another that it was odd. ‘One of us could have rowed over,’ he said. ‘It is not far. We have all of us rowed over since, in our heads. I have done it every night for thirty years.’”',
          '“I asked what they would like to have written over them. ‘He got there,’ said the first. ‘They got there,’ said the second, and they looked at each other, and the first one asked me to change his.”',
        ],
      },
      {
        id: `${SAILS}.stars`, place: SAILS, title: 'A Pilot’s Stars', by: 'the star deck, over some centuries', kind: 'dao',
        study: { hours: 3, gives: { skill: 'divination' }, says: 'You go up to the deck with the book under your arm, and do not open it. They are all there. You nod to the seventh. The eighth is leaning over, and trying to look as if it were one of them.' },
        pages: [
          '“There are seven to steer by. Learn them as one learns the names of one’s aunts: not in order, but so that you would know every one of them from behind. One day there will be cloud over six, and you will have only the back of the seventh.”',
          '“They turn. The one in the middle does not. It is not the brightest, and people are always disappointed when you show it to them. ‘That one?’ they say. But it has never yet left anybody standing.”',
          '“There is one that looks like a pilot’s star. It is large, it is warm, and it stands just where you would like it to be. We have lost four ships to it. If ever you should have the feeling that a star is being particularly helpful, then count again.”',
          'Under it is written, in the hand of a school rule: “It is forbidden to wish on the seven. They are working.”',
        ],
      },
      {
        id: `${SAILS}.log`, place: SAILS, title: 'The Founder’s Log', by: 'whoever lies behind the round door', kind: 'records',
        study: { hours: 3, gives: { karma: 1 }, says: 'You read all forty years of it, every “fine”. By the end you know exactly which of them were not. He made the f a little smaller.' },
        pages: [
          '“Fine. Fine. Blew a bit. Fine. Took nine pupils out, and brought nine back. Fine.” It goes on like that for page after page. On some days there is a number after it. It is always the same number twice.',
          '“Took nine out. Brought eight back.” Then there is nothing for a year, neither “fine” nor anything else, only the dates, every one of them, written out in full. After the year stands: “Took nine out. Counted them. Counted them again. Brought nine back. Fine.”',
          '“Have been asked to say something wise, for over the gate. Said: ‘Count them.’ They thought that I was joking. They have put up something about the horizon.”',
          'The last is the drawing of a wave, from below, with small arrows. “So that is how it goes. Must tell them tomorrow.” All seventy of them have copied it out by now. Some have made it very beautiful. The boy who is nine has drawn somebody in it, quite small, holding up a hand, as one does when one knows the answer.',
        ],
      },
    ],
    eyes: [{
      id: `${SAILS}.go`, place: SAILS, name: 'Would you go out?', skill: 'fishing',
      says: '“I do not ask you what the weather is,” says the hat. “It will tell us that by itself. I ask you what you do. There is a boat, there are people in it, and they would all like to go.”',
      answers: [{ id: 'go', label: 'Go, and go now' }, { id: 'hour', label: 'Wait an hour or two' }, { id: 'stay', label: 'Not today' }],
      lots: [
        { id: 'roofs', right: 'stay', says: 'There is not a breath. The sea is like a plate. All the gulls are sitting on the boat house with their heads drawn in, and all of them are facing south.', why: 'They have had the news already. A gull does not stay at home on a fine day for her pleasure.' },
        { id: 'fog', right: 'hour', says: 'There is a shower over the ring, a dark one, with a sharp edge. Behind it it is blue, right down to the water. It is coming this way at a walk.', why: 'It has an edge, and there is an end to it. Let it go over, dry your seat, and go out behind it.' },
        { id: 'mares', right: 'stay', says: 'High up there are long white feathers, all combed one way. It is lovely. Last night there was a ring round the moon, and your knee has something to say.', why: 'Feathers, a ring, and a knee: that makes three. It will be here by evening, and so would you, half way.' },
        { id: 'breeze', right: 'go', says: 'There are small quick waves, and here and there a white one, all of the same size. The flag stands straight out, and hardly flutters. The smoke from the kitchen lies down, and stays down.', why: 'It is steady, and it means it. It will not be better than this. What are you still doing here?' },
        { id: 'tide', right: 'hour', says: 'The wind is good. The sky is good. But at the harbour mouth the waves are standing still, and are quite steep, and have got their backs up.', why: 'The tide is running out there against the wind. In an hour it turns round, and then they will both be going your way, and lie down.' },
        { id: 'dew', right: 'go', says: 'It is grey early in the morning, and dripping, and one cannot see across. Every spider’s web on the rail is hung with drops. The swallows are flying so high that you hear them, and do not see them.', why: 'Dew on the webs and swallows up under the roof. Go at once, and by the first rock you will have to take off your coat.' },
        { id: 'swell', right: 'stay', says: 'It is a radiant day without a breath of wind. Only the water in the harbour is going slowly up and down, a hand’s breadth, and the boats creak, and nobody has thrown anything in.', why: 'That is a very long wave, from a very long way off. Something out there has made it, and it will want to see where it has gone.' },
        { id: 'proud', right: 'go', says: 'There are fat white clouds with flat bottoms, quite far apart, like sheep. They are casting shadows on the sea, and between the shadows it glitters. All the washing in Goldsteps is waving.', why: 'Sheep keep their distance as long as they are in a good mood. If they begin to climb on one another, then come home.' },
        { id: 'late', right: 'stay', says: 'It would do. It would just do. You have one hour of light, two hours to go, a pupil with a cough, and a skipper who says that he knows the way.', why: 'There was nothing in the sky at all. It was all in the boat. One has to look in there as well.' },
      ],
      ranks: ['Looks at the gulls', 'Looks in the boat', 'Can say no on a fine day'],
      gives: [{ skill: 'fishing' }],
    }],
    topics: [{ id: `${SAILS}.pilot`, place: SAILS, name: 'A pilot’s nine questions', says: 'Wind, bottom, moon. Who is waiting, who is aboard, who is tired. What she carries, and what she has against you. The ninth is whether to go at all.' }],
  },

  // ---- 447. The Late Boat
  {
    id: LATE,
    things: { box: { text: [{ when: [did(`${LATE}.name`), did(`${LAMP}.night`)], says: ['It is an empty box, and it has gone soft with the sea air. Somebody comes by in a boat now and then, and puts a cake in it. By the next evening it is gone. That will be the gulls. Everybody says that it will be the gulls.'] }] } },
    newThings: [{
      id: 'water', by: 'ferry', name: 'A place where it only rains', use: 'Ship your oars, and listen', hidden: { until: [did(`${LATE}.name`)] }, seat: 'It rains on the water, and on you, and all of it makes one sound.',
      text: [
        { says: ['It is dusk. In Pearlhaven they are ringing. You count, without meaning to. It is one less than it used to be, and after the last stroke there is a small gap, and everybody in the isles knows what it is that is not in it.', 'Nothing is here. You had thought that you would be sorry. You row on home, a little faster, because they will have kept your supper.'] },
        { when: [did(`${LAMP}.night`)], says: ['The light comes across the water, lies on you for a moment, and goes on. Where they lay for sixty years there is a bit of sea like any other, and it glitters. A real ferry is going by, quite late, with a full deck. They are singing the song to the wrong tune. Somebody waves.'] },
        { says: ['It is only raining. You have taken to writing it down all the same, as the look-out does at Gullwatch. “Dusk. Rain. One gull, sitting.” “Dusk. Rain. A boat, far out, going home.”', 'Somebody will have done that for them, too. “Ferry, full, all lanterns lit, somebody waving an umbrella,” it will have said, and whoever wrote it went in to supper. It is one line among all the others. One does not know beforehand which of them will have been the last.'], when: [{ knows: 'leviathanCoast:townGullwatch.last' }] },
      ],
    }],
  },

  // ---- 448 and 454. Pearlhaven, and the morning of the split shells
  {
    id: PEARL,
    people: {
      orr: {
        lines: [{ when: [{ eye: `${PEARL}.grade`, of: 1 }], hours: [8, 24], says: 'So you grade them now? With the bald one? Then look at this. No, do not say! It is over my till. I should have to know it every time that I open the drawer.' }],
        works: [{ is: 'bench', craft: 'cuisine', label: 'Take a turn at the big pan', when: [did(`${PEARL}.shells`)] }],
      },
      kids: { asks: [{ id: 'light', when: [did(`${LAMP}.keeper`)], ask: 'Ask who is the lamp now', says: '“Nobody!” they say. “We have a real one!” They all point out to sea. “Now there are four who are the sea.” The smallest comes back once more. “It was me who was going to be it,” he says. “I had got quite good.” He holds out his arms and shows you.' }] },
    },
    things: { quay: { works: [{ is: 'ride', line: `${PEARL}.launch`, label: 'See which boat is putting off' }] } },
    newPeople: [
      {
        id: 'grader', by: 'quay', name: 'Grader Fu', who: 'He is bald, and has one long fingernail, and a black cloth.', look: 'merchant', hours: [8, 18], offers: [`${PEARL}.seed`],
        works: [{ is: 'judge', eye: `${PEARL}.grade`, label: 'Sit down at the black cloth' }, { is: 'order', maker: `${PEARL}.setting`, label: 'Have something set', when: [did(`${PEARL}.lines`)] }],
        lines: [
          { says: 'Not with the hands. With the eyes. And not yet. First you let it lie there until it has got over you.' },
          { when: [days('grader', 2)], says: 'People ask me what it is worth. I say, to whom? There is a man who paid me eleven stones for one that looks like his wife’s ear.' },
          { when: [{ eye: `${PEARL}.grade`, of: 3 }], says: 'I have started asking you about the ones that I am sure of. That is a bad sign. In my trade one ought to retire then. Sit down, sit down.' },
        ],
      },
      {
        id: 'farmer', by: 'quay', name: 'Rope Wife Hai', who: 'She has nine hundred oysters on strings, and knows them by the string.', look: 'washerwoman', hours: [6, 16], offers: [`${PEARL}.lines`],
        works: [{ is: 'supply', house: `${PEARL}.farm`, label: 'Bring something for the oyster ropes', when: [did(`${PEARL}.lines`)] }],
        lines: [
          { says: 'They do nothing. They hang there and drink. And one day you open one, and there is the moon. I have been at it for thirty years, and I still find it a bit much.' },
          { when: [did(`${PEARL}.seed`)], says: 'Yours is on the seventh rope, third from the bottom. I have not touched it. I say good morning to it. One should not overdo it either.' },
          { when: [{ season: 'winter' }], hours: [6, 16], says: 'In winter they shut, and one has to leave them alone. I sit at home and do not know what to do with my hands. I have knitted one of them a hat.' },
        ],
      },
      {
        id: 'ringer', by: 'quay', name: 'The bell ringer', who: 'He strikes it at dusk, once for each boat that did not come home.', look: 'oldMan', hours: [15, 21], offers: [`${PEARL}.stair`],
        lines: [
          { says: 'You must not talk to me from the first stroke to the last. If I lose count, somebody is out there twice, or not at all.' },
          { when: [used(`${LATE}.name`)], says: 'It is one less now. It has been one less every evening since. I had thought that my arm would not know how. It knew. It only stops up there for a moment, every time, as if somebody had taken hold of the sleeve.' },
          { when: [used(`${LATE}.name`), did(`${LAMP}.keeper`)], says: 'I have not had to add one. Not one, since it has been burning. I keep the pencil in the other jacket now. You cannot imagine what that is, to have a pencil in the other jacket.' },
        ],
      },
    ],
    newThings: [
      {
        id: 'ropes', by: 'quay', name: 'Floats in nine rows', use: 'Pull one up a little way',
        text: [
          { says: ['They are glass, and green, and each has a rope under it, and on the rope the oysters hang one below another like washing. Somebody has painted a face on every ninth float. It is so that the gulls should think twice.'] },
          { when: [did(`${PEARL}.seed`)], says: ['The seventh rope, third from the bottom. It is shut. There is a grain of sand in there of which you have the other half, so to speak. It has not made up its mind yet. When you let it down again it clicks.'] },
        ],
      },
      {
        id: 'cloth', by: 'quay', name: 'A long table with a black cloth', use: 'Take a place at it', hidden: { until: [event('pearlMorning')] }, offers: [`${PEARL}.split`], works: [{ is: 'contest', contest: `${PEARL}.table`, label: 'Grade against the others' }, { is: 'records', courses: [`${PEARL}.split`], label: 'See who opened how many' }],
        text: [{ says: ['On one side sit those who open, and on the other those who look. In between it rolls, now and then, and everything goes quiet, as when a child stands up at table. By noon the quay will be white with shells up to one’s ankles, and all the cats of the town will have eaten too much.'] }],
      },
    ],
    tasks: [
      {
        id: `${PEARL}.lines`, title: 'Washing day for oysters', land: L, sub: 'Rope Wife Hai', again: true, pay: { stones: 8 }, when: { hours: [6, 16] },
        asks: ['“They get grown over,” says Rope Wife Hai. “Weed, and barnacles, and small people who sit down on them because they were just passing. Then they cannot open their mouths any more, and sulk.” One pulls up the rope, a bit at a time, brushes each of them, and lets it down. “Not too long in the air. They hold their breath, and they are not good at it.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'brush', marks: [{ id: 'row1' }, { id: 'row2', says: 'One of them squirts you in the eye. “That is Number Forty,” says Rope Wife Hai. “He does that.”' }, { id: 'row3' }, { id: 'row4', says: 'There is a crab on it who will not go. You brush round him.' }, { id: 'row5' }], spoilt: { dry: 'You stopped to look at one. When you look round, the whole rope has gone a little grey, and it is gaping. She lets it down quickly, and says “there, there” to it. From the first row.' } }],
        end: 'The floats bob up again behind you, one after another, all quite clean. For a time there is nothing. Then, right along all nine rows, very small bubbles begin to come up. “They are talking about you,” says Rope Wife Hai.',
        later: { ends: ['Number Forty has got you in the other eye.', 'The crab has brought his wife.', 'There is a new face on one of the floats. It is squinting a little. She says that it is not you.'] },
      },
      {
        id: `${PEARL}.seed`, title: 'Something to put up with', land: L, sub: 'Grader Fu', when: { hours: [8, 18], done: [`${PEARL}.lines`] },
        asks: ['“You cannot make a pearl,” says Grader Fu. “You can only give one of them something to put up with, and be very polite about it.” He has five grains on his black cloth, and an oyster is lying there with a little wedge between its lips. “If it is too smooth, it does not notice. If it is too rough, it spits it out. And if it is too large, it dies, and then I do not eat for two days.”'],
        parts: [
          { is: 'guess', tries: 2, says: 'Which would you put up with, for five years?', wrong: 'The oyster thinks about it. Then there is a small wet sound, and it is lying in front of you on the cloth again. “No,” translates Grader Fu.', among: [
            { id: 'shell', label: 'The splinter of shell', tell: 'You run each of them over the back of your hand. Most of them slide or scratch. The splinter of shell does neither. It only stays where it is.' },
            { id: 'sand', label: 'The grain of sand', tell: 'You breathe on them. Four of them go dull, and stay dull. The sand clears again at once, from the edge.' },
            { id: 'bead', label: 'The tiny white bead', tell: 'He has put down five, and he looks at none of them, and he does not look at the little white bead quite particularly.' },
          ] },
          { is: 'marks', says: 'And now put it in. Not in the middle. A little to one side, where one has room to walk round it.', inOrder: true, holding: 'tongs', marks: [{ id: 'lift', says: 'You hold your breath. So does the oyster. So does Grader Fu.' }, { id: 'lay' }, { id: 'close' }] },
        ],
        end: 'He pulls out the wedge, and it shuts, quite slowly, like somebody who has a good deal to think about. “In five years,” says Grader Fu. He ties a red thread round the rope. “Or in six. Or it will have been a very good oyster.”',
      },
      {
        id: `${PEARL}.split`, title: 'Ten shells against the clock', land: L, sub: 'A table full of knives', again: true, when: { hours: [8, 13], done: [`${PEARL}.shells`] },
        asks: ['“In at the hinge, and turn,” they say, all along the bench. “Not with the arm. With the wrist. As if you were telling it something.” They do it without looking, and talk about somebody’s wedding. You get ten in a basket, and a glove, and an old lady beside you who has been waiting for somebody to race against.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'knife', marks: [{ id: 's1' }, { id: 's2' }, { id: 's3' }, { id: 's4' }, { id: 's5', says: 'Half. She is at her eighth, and is telling you about her nephew.' }, { id: 's6' }, { id: 's7' }, { id: 's8' }, { id: 's9' }, { id: 's10' }], spoilt: { slipped: 'The knife went into the glove. That is what the glove is for. There are forty small cuts in it already, and they are not from you. “Wrist,” says the old lady. A fresh basket.' } }],
        course: { by: 'time', tiers: [{ name: 'All ten, and all your fingers', within: 80 }, { name: 'While talking', within: 60, gives: { item: 'plain_antidote' } }, { name: 'As fast as the nephew', within: 45 }, { name: 'As fast as the old lady', within: 34 }] },
        end: 'She feels in every one of your shells with her thumb, quickly, as one looks to see whether children have washed behind their ears. In the ninth she stops. “Nothing,” she says. “But it was nearly something.”',
      },
      {
        id: `${PEARL}.stair`, title: 'Up to the Pearl Palace', land: L, sub: 'The bell ringer', when: { hours: [15, 19] },
        asks: ['A stair goes up behind the quay to the Pearl Palace. It is white, and long, and nobody sits on it. “People think that one may not,” says the bell ringer. “One may. One only has to have something to say. I go up every evening with the number.” His knee is bad today. He writes it on a bit of paper, and folds it, and holds on to it for a moment longer.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'letter', marks: [
          { id: 'foot', says: 'At the foot there is a bowl of sand. One puts one’s hand into it, and it takes off the fish.' },
          { id: 'half', says: 'Half way up you turn round. There are all the isles. There is the reef. From up here it is as big as a crumb.' },
          { id: 'gate', says: 'The disciple at the gate knows the paper. She does not open it. “Is it more?” she asks. She has a brother with a boat.' },
          { id: 'down' },
        ], spoilt: { read: 'You had opened it, only a little. The disciple looks at the fold. “He folds it differently,” she says. You have to go back down, and be ashamed of yourself, and get another.' } }],
        end: '“Did she ask?” says the bell ringer. “She always asks. They all say up there that they are above that sort of thing.” He looks up the white stair. “Go up again some time,” he says. “They will know you now. You are the one with the number.”',
      },
    ],
    eyes: [{
      id: `${PEARL}.grade`, place: PEARL, name: 'What is lying on the cloth',
      says: 'He rolls it out in front of you on the black cloth, and it goes on for a little, and stops. That tells one something already. “Do not say ‘beautiful’,” says Grader Fu. “They are all beautiful. What is it?”',
      answers: [{ id: 'fine', label: 'A fine one, for the palace' }, { id: 'odd', label: 'Crooked, and honest' }, { id: 'powder', label: 'Fit for medicine' }, { id: 'false', label: 'It has never seen an oyster' }],
      lots: [
        { id: 'tooth', right: 'false', says: 'It is perfectly round, and perfectly white. You rub it very gently along your front teeth. It slides like soap.', why: 'A real one is a little sandy between the teeth. Nobody likes to do it in company, and that is what Granny Coral lives on.' },
        { id: 'straight', right: 'fine', says: 'He tilts the cloth. It rolls straight across, without swerving, and stops at the edge like somebody who has been well brought up. You see the window in it, and yourself in the window.', why: 'It runs straight, so it is round. It has a window in it, so it is deep. There are two like that in a year.' },
        { id: 'pear', right: 'odd', says: 'It rolls round in a circle and comes back to him. It has a belly on one side. But the light in it is warm, and goes a long way down.', why: 'It will never go on a string. But it has a good light, and there is always somebody who has been looking for just that belly.' },
        { id: 'chalk', right: 'powder', says: 'It is as large as a pea, and grey. The light lies on it as on a plate, and does not go in. When you scratch it with your nail, a little comes away.', why: 'It is chalk. It sat in there and got larger, and never had an idea. But ground up in milk it is good for the stomach.' },
        { id: 'weight', right: 'false', says: 'It shines most splendidly, in all the colours. He lays a real one of the same size in your other hand. This one is not there at all.', why: 'It is glass, blown thin, with fish scale and wax on the inside. It is lovely work. She should have put her name to it.' },
        { id: 'twin', right: 'odd', says: 'There are two. They have grown together in the middle, like people who have been standing in a doorway for too long. Each by itself would be quite small, and nearly round.', why: 'One could saw them apart, and would have two bad ones. He does not saw. He has got a box for those.' },
        { id: 'cold', right: 'fine', says: 'It is small. You nearly overlooked it. It is as cold as well water, and gets warm in your hand only slowly. When you close your fingers you could swear that there is light coming out between them.', why: 'One looks at the light first, and then at the size. The palace always asks for large ones, and always keeps the small ones.' },
        { id: 'worm', right: 'powder', says: 'It was once round. Something has eaten a passage into it, in at the top and out at the side, and in the passage it is quite brown.', why: 'It is eaten right through to the heart. It is no use to look at any more. In a mortar nobody sees that.' },
        { id: 'drill', right: 'false', says: 'It has been drilled already, for a string. You hold it up and look through the hole. Along the edge there is a thin skin peeling, and under that it is as blank as an egg.', why: 'A real one is the same all the way in, skin upon skin. This one has only got its feast-day coat on.' },
        { id: 'thumb', right: 'odd', says: 'It is quite flat on one side, as if somebody had pressed it against the wall of the shell with a thumb. On that side one sees the marks of the shell, as fine as the lines of a hand.', why: 'It has lain against the wall, and never got round to going all the way. As a button it would be the finest one in the province.' },
      ],
      ranks: ['Does not say “beautiful”', 'Has a corner of the cloth', 'Is asked by Grader Fu'],
      gives: [{ topic: `${PEARL}.pearls` }],
    }],
    contests: [{
      id: `${PEARL}.table`, place: PEARL, name: 'At the black cloth', on: { event: 'pearlMorning' }, by: { eye: `${PEARL}.grade` },
      says: 'What was split this morning goes round the table, from hand to hand. Everybody writes down what it is, and turns over the paper. In the end Grader Fu reads them all out, and says nothing at all, and that is quite dreadful.',
      turns: [
        { says: 'You have a dish of eleven. One can begin with the large one, that everybody is looking at. Or somewhere else.', options: [
          { id: 'small', label: 'With the smallest', by: 12, says: 'You have to bend down for it. While they are all still looking at the large one you have found the only one in the dish that shines by itself.' },
          { id: 'large', label: 'With the large one', by: 0, says: 'It is large. Everybody has written that.' },
          { id: 'roll', label: 'Tilt the dish, and see who rolls', by: 9, says: 'Three roll straight on. Five go round in a circle. Two stay lying there, and one falls off the table, and a cat has got it, and gives it back.' },
        ] },
        { says: 'A cloud has come over. Under it every one of them looks better than it is. The others are writing.', options: [
          { id: 'wait', label: 'Wait for the sun', by: 10, says: 'You fold your hands. The others are done. Then it gets light, and somebody says “oh”, and would like to have his paper back.' },
          { id: 'lamp', label: 'Ask for a lamp', by: 3, says: 'You get one. It is yellow, and so now they are all yellow. But all of them equally.' },
          { id: 'write', label: 'Write, like the others', by: -5, says: 'You have written “fine” four times. There are not that many in a year.' },
        ] },
        { says: 'There is one left, and you do not know. It might be false. It is very well done, if it is.', options: [
          { id: 'say', label: 'Write “I do not know”', by: 12, says: 'Grader Fu reads it out. He looks up. “I do not either,” he says. It is the first thing that he has said today.' },
          { id: 'tooth', label: 'Put it to your teeth', by: 8, says: 'It is a little sandy. Everybody is looking. You smile at them, with the pearl between your front teeth.' },
          { id: 'fine', label: 'Write “fine”, and look firm', by: -4, says: 'You look firm. In the second row Granny Coral’s niece nudges her neighbour.' },
        ] },
      ],
      rivals: [
        { name: 'A jeweller’s boy', strength: 26, says: 'He writes “beautiful” every time, and crosses it out.' },
        { name: 'Oyster Cook Mai', strength: 42, says: 'She can tell by the smell what the oyster was like. It does not help, but it is very interesting.' },
        { name: 'Granny Coral’s niece', strength: 60, says: 'She knows all the false ones, by their first names.' },
        { name: 'A gentleman from the palace', strength: 74, says: 'He is wearing gloves, and does not take them off. That is his mistake.' },
        { name: 'The old lady with the knife', strength: 90, says: 'She has seen more of them than anybody else, for half a second each.' },
      ],
      gives: { item: 'furn_waxCandle' },
      won: 'He turns over the last paper, and puts it on top of yours, and they are the same. He pushes a corner of the black cloth across to you. “That side is yours,” says Grader Fu. “On these mornings. Do not put a teacup on it.”',
      placed: 'You had nine out of eleven. “Which were the two?” you ask. He shows you. You look at them until the others have gone home, and he leaves the lamp on for you.',
      last: 'You had taken two for palace pearls that are fit for the stomach. “It happens to kings,” says Grader Fu. He makes you a present of one. You are to put it on the window sill, and to be annoyed.',
    }],
    topics: [{ id: `${PEARL}.pearls`, place: PEARL, name: 'How a pearl is told from a pretty thing', says: 'It runs straight if it is round, it is cold and warms slowly, and between the teeth it is a little sandy.' }],
    makers: [{
      id: `${PEARL}.setting`, place: PEARL, who: 'grader', name: 'Set by Grader Fu',
      says: '“I do not like doing it,” says Grader Fu. “It lies there and is finished, and then one puts a hook through it. But if it has to be, then I had better do it, and not somebody who hums.”',
      done: 'It lies on the black cloth, with a corner turned over it. He lets you uncover it yourself, and looks at you, and not at it.',
      makes: [
        { what: 'jade_pendant', n: 1, uses: [['spirit_jade', 2], ['spirit_thread', 1]], hours: 20 },
        { what: 'refining_stone', n: 1, uses: [['spirit_stone_shard', 1], ['iron_ore', 1]], hours: 8 },
        { what: 'koi_scale_amulet', n: 1, uses: [['spirit_jade', 4], ['spirit_thread', 2], ['copper_ingot', 1]], hours: 48, bond: 2 },
      ],
    }],
    supplies: [{
      id: `${PEARL}.farm`, place: PEARL, name: 'What the nine rows are short of',
      says: 'There is a list on the oyster shed, in oyster shell on black tar. “They want for nothing,” says Rope Wife Hai. “It is always me who wants for something.”',
      wants: [
        { goods: [['twisted_rope', 4]], says: 'Rope. The storm in the spring took the ninth row. They are lying about somewhere now, having the time of their lives.' },
        { goods: [['boat_pitch', 3]], says: 'Pitch, for the knots. Otherwise somebody eats them. I have never found out who. He has very good teeth.' },
        { goods: [['furn_caneBasket', 3]], says: 'Baskets, with lids. An octopus lives under the quay, and he can count.' },
        { goods: [['iron_ingot', 1]], says: 'Knives. They wear away to nothing. My grandmother’s is a toothpick now, and still goes in like a dream.' },
      ],
      ranks: ['Has wet sleeves', 'Is squirted at by name', 'Has a row to say good morning to'],
      thanks: ['“Hang it there,” says Rope Wife Hai, and does not take her eyes off the ropes. Something splashes. She says that it is pleased.', 'She has left half of her bench free. There is a towel on it, for when Number Forty has seen you.', 'The tenth row has been laid, and it has your name on its float. The face on it has got your nose.'],
    }],
    rides: [{
      id: `${PEARL}.launch`, place: PEARL, name: 'Out from Pearl Quay', by: 'boat', fare: 1, hours: [6, 20],
      says: '“If it is painted red and green it is one of ours,” says the man with the rope. “If it is looking at you, sit down at the back, it does not like to be blocked.” All the boats here have eyes. One of them is shut. It has been out all night.',
      stops: [
        { place: GOLD, name: 'To the pier at Goldsteps' },
        { place: NETS, name: 'To Netmend' },
        { place: RING, name: 'To Lotus Ring' },
        { place: KEEL, name: 'To Keelrest' },
        { place: SAILS, name: 'To the School of Nine Sails' },
        { place: LAMP, name: 'Straight across, past the lamp', when: [did(`${LAMP}.keeper`)], shut: '“Not that way,” says the man with the rope. “There is a reef there. There is a lamp there as well, but nobody has ever lit it.” He looks at his feet.' },
      ],
      talk: [
        'A hen is travelling with you. She has a ticket.',
        'Somebody asks you to hold his fish for a moment, and then he gets off.',
        'They are talking about the harbour master. When you go by him they are all talking about the weather.',
        'You sit across from a bride, and a man with a cabbage. After a while they begin to talk, and it turns out that it is for her.',
        'Two boats meet, and slow down, and a pie is handed across. Nobody explains it.',
        'It rains. A sail is pulled over everybody, and underneath it is dark, and smells of oranges, and somebody starts a riddle.',
      ],
    }],
  },

  // ---- 449. Goldsteps
  {
    id: GOLD,
    people: {
      step: {
        offers: [`${GOLD}.sacks`, `${GOLD}.first`],
        works: [{ is: 'supply', house: `${GOLD}.steps`, label: 'Bring something for the terraces', when: [did(`${GOLD}.chain`)] }],
        lines: [{ when: [did(`${GOLD}.first`)], says: 'They have looked it up, whether it has ever been done like that before. It has not. So now it has been done like that before.' }],
      },
    },
    things: { terraces: { works: [{ is: 'grow', as: 'step400', crops: ['spiritRice', 'dewLotus', 'spiritGrass'], label: 'See to your step', when: [did(`${GOLD}.chain`)] }] } },
    newThings: [
      {
        id: 'pier', by: 'step', name: 'The low end of the pier', use: 'Look at the water', works: [{ is: 'boat', when: [{ owns: 'boat' }] }],
        text: [
          { says: ['Here the water is deep right up to the planks, and one can step across without thinking. The big ones lie further out, for the rice. There is an iron ring here for somebody small. A child is sitting on the edge, trying to put his foot through it.'] },
          { when: [{ owns: 'boat' }], says: ['Your boat can lie at the iron ring. She nods to the big ones, and the big ones, after a time, nod back. There is a grain of rice in the bilge already. There is always one, here.'] },
        ],
      },
      {
        id: 'tally', by: 'step', name: 'The tally of the steps', use: 'Read where it all goes',
        text: [
          { says: ['A hundred sacks: thirty to Pearlhaven, twenty to the school, ten to Keelrest, on launching days twenty. Five to Netmend, for fish. Three to “the usual place”, and against that nobody has written a name. The rest stays up here, and is not much.'] },
          { when: [chose(`${GOLD}.first`, 'usual')], says: ['The same names, but the topmost line has been written anew. “The usual place, first,” it says. Nobody asks which place that is. The sacks stand on the pier in the evening, and in the morning there is a wet footprint there, a child’s, in a shoe that is too large.'] },
          { when: [chose(`${GOLD}.first`, 'up')], says: ['The same names, but the topmost line has been written anew. “Up,” it says. On the evening after the harvest it goes up instead of down now, one sack in ten, from arm to arm, nine hundred steps. They say that it is much heavier. They have never sung so loudly.'] },
          { when: [chose(`${GOLD}.first`, 'lamp')], says: ['The same names, but the topmost line has been written anew. “The one at the lamp, first,” it says. “If he falls over, all the others are no use either.” The rice boat goes out there before all the rest, and it goes straight across.'] },
        ],
      },
    ],
    changed: [{ id: 'usualSacks', when: [chose(`${GOLD}.first`, 'usual')], model: 'goodsCrates', by: 'pier' }],
    tasks: [
      {
        id: `${GOLD}.sacks`, title: 'Down is easy', land: L, sub: 'Pier Aunt Suli', again: true, order: {}, when: { hours: [6, 15], done: [`${GOLD}.chain`] },
        asks: ['“Down here it stops being a song,” says Pier Aunt Suli. “From here on it is a sack.” There are twenty of them for the school, and one ought to stow them so that the boat does not notice. “The heavy ones at the bottom, in the middle. And dry! If it gets wet it swells, and then you have a boat full of porridge.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'sack', marks: [{ id: 'stow', says: 'You lay the last on top, and she sits down on it, and rocks. Nothing moves. “Go,” says Pier Aunt Suli.' }, { id: 'reef', says: 'You go by the reef with the sheet pulled tight. A wave looks over the side, and thinks better of it.' }, { id: 'kitchen' }], spoilt: { wet: 'A wave came in, and one of the sacks is steaming. There will be porridge, for the gulls. Back to the pier for another.' } }],
        end: 'Cook Bing has slit open a sack with her thumb. She smells it, and bites a grain in two. “The four hundredth step,” she says. “They are leaning again up there.” She looks at your shoulders.',
        later: { ends: ['The pupils carry them up in a line. Somebody has told them about the song. They have got the wrong word.', '“Twenty,” says Cook Bing. “And one hat.” She holds it up. Somewhere up there somebody has no hat.', 'She makes you eat some of it at once, so that you should know what you have been carrying.'] },
      },
      {
        id: `${GOLD}.first`, title: 'Who gets the first boat?', land: L, sub: 'Pier Aunt Suli, and nine hundred steps', when: { hours: [6, 18], done: [`${GOLD}.sacks`] },
        asks: ['It has been a thin year. There are seventy sacks where there ought to be a hundred. Who comes first on the list is full, and who comes last is told that next year will be better. “It has always been Pearlhaven,” says Pier Aunt Suli. “They pay. We have been talking about it up there for three days. The grandmother says that one should ask somebody who has carried it, and does not eat it.”'],
        parts: [{ is: 'choose', says: 'They are standing on the steps, all of them, right to the top. It is very quiet for so many people.', options: [
          { id: 'lamp', label: 'Whoever keeps the light', says: '“That is one sack!” says somebody. “Yes,” says the grandmother, “and it is the one that the other sixty-nine go past.” Then it goes down the steps, from mouth to mouth, and arrives at the bottom as something about a goat. But they do it.' },
          { id: 'usual', label: 'The usual place', says: 'Nobody says anything. Pier Aunt Suli looks at you for some time, and then at her shoes. “I did not know that you knew,” she says. She rubs out “Pearlhaven, first”, and does it with her sleeve. The price goes up in Pearlhaven, and there is grumbling, and all of them have enough to grumble on.' },
          { id: 'up', label: 'Whoever has grown it', says: 'It takes some time to get to the top, and then it is very quiet up there too. In ninety years nobody had put that on the list. “We eat what is left over,” says the boy. “What else?” The grandmother has sat down on her step. “Well,” she says. “Well, why not?”' },
        ] }],
      },
    ],
    supplies: [{
      id: `${GOLD}.steps`, place: GOLD, name: 'What nine hundred steps are short of',
      says: 'It is shouted down from the top, from mouth to mouth, and by the time that it gets here it is usually something else. Pier Aunt Suli writes down both.',
      wants: [
        { goods: [['spring_silt', 5]], says: '“Silt.” What came down was “silk”. We were quite astonished at them.' },
        { goods: [['beast_manure', 10]], says: 'Manure. That one arrived just as it was sent. It always does.' },
        { goods: [['blue_clay', 8]], says: 'Clay for the walls. If one of them goes, all the ones below it get a bath, and the last to get it is me.' },
        { goods: [['furn_caneBasket', 3]], says: 'Baskets for the seedlings. “Biscuits,” was what came down. We sent some up. They kept them.' },
      ],
      ranks: ['Stands on a step', 'Has a step', 'Is sung about, one word'],
      thanks: ['It goes up from arm to arm. After a time there comes down, from arm to arm, a cup of tea. It is still half full.', 'They have put a flat stone on the four hundredth step. It is for sitting on. Nobody else sits on it.', 'The song has one word more. It comes between “and” and “but”. It is your name, and the boy sings it, and he goes red.'],
    }],
  },

  // ---- 450. Netmend
  {
    id: NETS,
    people: {
      knot: {
        serves: ['trade'], goods: ['hemp_robe', 'willow_perch', 'stream_minnow', 'wooden_parts'],
        offers: [`${NETS}.cast`, `${NETS}.own`],
        works: [
          { is: 'craft', craft: 'boats', pieces: ['boats.rope', 'boats.net', 'boats.crabPot'], label: 'Work at the net rack', when: [did(`${NETS}.hole`)] },
          { is: 'judge', eye: `${NETS}.catch`, label: 'Guess what was in the net', when: [did(`${NETS}.hole`)] },
        ],
        asks: [
          { id: 'old', when: [did(`${OAR}.favours`)], ask: 'Ask about the old man with the net', says: '“Which old man?” says Net Father Ou. He holds up his work, and looks at you through a mesh. “There is somebody who unpicks a perfectly good net every night, and does it up again. He uses a knot that my grandfather stopped using. I have never seen him. I lay out twine for him, of a washing day.”' },
          { id: 'green', when: [did(`${STAIR}.answer`)], ask: 'Ask him about the long green hair', says: 'He gets out a tin. There are eleven of them in it, wound round eleven bits of cork. “I always thought, one must not say that aloud,” says Net Father Ou. “They cut their way out, from inside, twelve meshes, and very neatly. And then there is a knot on the last one. Do you see? They have tied it off for me, so that it should not run.”' },
        ],
      },
    },
    newThings: [{
      id: 'wall', by: 'nets', name: 'A wall of things that were in nets', use: 'Go along it',
      text: [
        { says: ['A boot. A bell. Half a chair, and, four years later, the other half. There is a slip on everything, with who and where. On a clean nail in the middle there is only a slip. “Looked at me,” it says. “Let it go.”'] },
        { when: [did(`${NETS}.own`)], says: ['A boot. A bell. The whole of a chair. Between them a small net is hanging, a bit crooked in one corner. “First,” it says on the slip, and your name. All of them have one there somewhere. They are none of them for sale.'] },
      ],
    }],
    tasks: [
      {
        id: `${NETS}.own`, title: 'A net from the first mesh', land: L, sub: 'Net Father Ou', when: { hours: [6, 20], done: [`${NETS}.hole`] },
        asks: ['“Mending is easy,” says Net Father Ou. “There is something round it already. But where do you begin when there is nothing?” He takes a nail, and hits it into the post. “There. With a nail. Then one mesh, as large as three fingers. Not mine. Yours, you are going to have to live with it. And then all the others go by the first. So take care over that one. It is just as with children.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'needle', marks: [{ id: 'nail' }, { id: 'mesh', says: 'It is one hole with string round it. You look at it for some time, and are proud.' }, { id: 'row', after: 12, says: 'The first row. Over, under, through. One of them is a bit too wide. Now they are all a bit too wide, below it.' }, { id: 'edge', after: 12, says: 'It has a corner. It hangs. The wind goes through it, and does not stop, and that is right.' }, { id: 'wet' }], spoilt: { mean: 'You have pulled it so tight that a herring would have to take his hat off. “Who are you angry with?” says Net Father Ou. He cuts it off at the nail.' } }],
        end: 'You throw it in, and pull it out, and in it there is one small, very surprised fish, exactly as wide as three of your fingers. You look at each other. You let it go. “That is a net,” says Net Father Ou.',
      },
      {
        id: `${NETS}.cast`, title: 'Where they are standing', land: L, sub: 'Net Father Ou', again: true, gives: { skill: 'fishing' }, when: { hours: [5, 20], done: [`${NETS}.hole`] },
        asks: ['“Everybody can throw,” says Net Father Ou. “They throw it where the water is. There is a lot of water.” You are in his boat, and he has put the pole down. “The fish are standing somewhere, and they have a reason for it. It is cool, or it is dark, or their dinner comes by there. Look, and then tell me. I am an old man, I shall throw it only once.”'],
        parts: [{ is: 'guess', tries: 1, says: 'It is flat, and green, and there does not seem to be anything the matter with it.', wrong: 'It flies out, and opens like a flower, and comes down. In it there is a stick. “It was a lovely throw,” says Net Father Ou. He hangs up the stick to dry.', among: [
          { id: 'shade', label: 'Under the overhanging rock', tell: 'The sun has got hot. There is a strip of shade under the rock, and in it the water winks, again and again, although nothing falls in.' },
          { id: 'seam', label: 'Where the two waters meet', tell: 'There is a line in the bay, with foam on it, and leaves, and a dead wasp. Everything that is drifting ends up there. One of the leaves has just gone under.' },
          { id: 'weed', label: 'Along the edge of the weed', tell: 'The weed leans over with the tide, all of it, like hair. At the edge a few of the stalks lean the other way, and then stand up again.' },
          { id: 'birds', label: 'Where the terns are', tell: 'Three terns are sitting on a post, and looking bored. All three are looking bored in the same direction.' },
          { id: 'mud', label: 'In the brown patch', tell: 'By the beach there is a small brown cloud in the clear water. It moves on a little, and stands still, and moves on.' },
        ] }],
        end: 'It flies out, and opens, and comes down with a sound like a sigh. Then the ropes begin to talk. He gives you one of them to hold. “They were having their dinner,” says Net Father Ou, with some sympathy.',
        later: { ends: ['He takes out the small ones one by one, says how old they are, and puts them back.', 'His wife is standing on the landing, and holding her hands apart, to show him how large it is going to have been.', 'There is a hole in it afterwards. He holds it up to the sky, and forgets all about the fish.'] },
      },
    ],
    eyes: [{
      id: `${NETS}.catch`, place: NETS, name: 'What was in here',
      says: 'They bring him their nets as other people bring their hands to be read. It is all in there: the scales, the slime, the way that it has been stretched. “It has had a visitor,” says Net Father Ou. “What do we do with it?”',
      answers: [{ id: 'mend', label: 'Mend it, and go back there' }, { id: 'stronger', label: 'Knot it thicker' }, { id: 'move', label: 'Do not fish there any more' }, { id: 'tell', label: 'That was no fish. Go and tell somebody' }],
      lots: [
        { id: 'silver', right: 'mend', says: 'There are scales in it like coins, hundreds of them, all of one size. Two meshes have burst, right at the bottom, where the weight was.', why: 'It was only too full. That is the finest thing that can be the matter with a net.' },
        { id: 'bite', right: 'stronger', says: 'It is a clean half moon, with every end the same length. A yard further along there is a second, of the same width. In one of the knots there is something white and three-cornered, as sharp as glass.', why: 'It was a shark, and he came back. He will come a third time. Then he should have something to chew on.' },
        { id: 'fry', right: 'move', says: 'It is full of something like wet glass. When you hold it against the light it is fish, thousands of them, no longer than an eyelash, and every one of them has two eyes.', why: 'That is a nursery. Whoever goes on fishing there will be mending nets out of sheer boredom in three years’ time.' },
        { id: 'button', right: 'tell', says: 'There are weed, and a crab, and one button of horn with a bit of blue thread on it. The thread has not faded.', why: 'It has not been in the water for a week. Somebody is missing a button. One has to go and ask whether that is all that is missing.' },
        { id: 'slime', right: 'move', says: 'It is all covered in clear slime. It does not smell. Where you touch it your fingers go to sleep, one after another, quite pleasantly.', why: 'Jellyfish, and a great many of them. They will be there for as long as the water is warm. One leaves them the bay, and they give it back.' },
        { id: 'elbows', right: 'mend', says: 'There are two round holes next to each other. The twine has been pushed apart and not torn. Between them there is a green smear, and it smells of lawn.', why: 'It was a turtle, and it has thought of its elbows. It is in Pearlhaven by now. Two knots, and that is that.' },
        { id: 'rope', right: 'tell', says: 'In the foot rope there is another rope, as thick as your arm, cut, and quite new. Somebody has painted the end red.', why: 'That is somebody’s mooring. There is a boat adrift out there, and perhaps they are all still asleep in it.' },
        { id: 'fray', right: 'stronger', says: 'It has not been torn anywhere. But along the whole of the lower edge it is as thin as thread, and furry. There is sand in the knots.', why: 'It was the bottom. It drags along there, day after day, and in the end the bottom wins. A thicker edge, and a few corks more.' },
        { id: 'comb', right: 'tell', says: 'There are twelve meshes cut, from the inside. On the last there is a small, neat knot. In the pocket of the net lies a comb of shell, and it has been put there, not lost.', why: 'It is payment, for the net. One takes the net somewhere else, and says at the harbour that there is somebody living there.' },
      ],
      ranks: ['Can read a hole', 'Can read a net', 'Can read who has been sitting in the boat'],
    }],
  },

  // ---- 451. Lotus Ring
  {
    id: RING,
    people: {
      paddle: {
        offers: [`${RING}.gather`, `${RING}.middle`],
        works: [
          { is: 'ride', line: `${RING}.once`, label: 'Sit in the boat, and be rowed' },
          { is: 'gift', likes: ['goose_feather', 'pale_honey', 'lotus_seed_cake', 'furn_waxCandle'], says: 'She lays it in the bow, in front, where it can see something. It goes round with her, once. After that it has been given.' },
        ],
        asks: [{ id: 'quiet', when: [knows(`${OAR}.felt`)], ask: 'Offer to put felt on her oar', says: '“Oh, no,” says Granny Lotus-Boat. “Then I should not hear the drops.” She lifts the oar, and you both listen. Plip. Plip. Plip. “That is how they know who it is,” she says. “If it were quite quiet, they would be frightened.”' }],
      },
    },
    things: { middle: { works: [{ is: 'dwell', ground: `${RING}.moon`, label: 'Sit on the jetty when it is dark', when: [did(`${RING}.round`)] }, { is: 'grow', as: 'ringBed', crops: ['dewLotus'], label: 'See to your corner of the ring', when: [did(`${RING}.gather`)] }], text: [
      { when: [did(`${RING}.middle`)], says: ['There is nothing but lotus, and nobody rows in there. You know what is there now. When a stranger asks, you say, “Nothing. Lotus.” And you notice how all the others on the shore go on with their work again, one after another.'] },
    ] } },
    tasks: [
      {
        id: `${RING}.gather`, title: 'One in nine', land: L, sub: 'Granny Lotus-Boat', again: true, pay: { itemId: 'dew_lotus' }, when: { hours: [5, 9], done: [`${RING}.round`] },
        asks: ['“You may take one in nine,” says Granny Lotus-Boat. “You count aloud, but softly. They ought to hear that you are counting. The first eight you wish good morning. And the ninth you ask. If it holds on, then it was the tenth.” She gives you a knife. It is quite blunt. It is only for people who have not asked.'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          { id: 'nine', says: 'You ask. It comes away in your hand, as if it had only been leaning there.' },
          { id: 'eighteen', says: 'This one holds on. There is a frog on it, asleep. So it was the tenth.' },
          { id: 'twentySeven', says: 'You have wished a dew drop good morning. It does no harm.' },
          { id: 'jetty' },
        ], spoilt: { greedy: 'There were two side by side, and you took both. Nobody has said anything. But all round the ring, on every veranda, somebody has stopped doing what they were doing. You lay them on the water, and begin again.' } }],
        end: 'There are three, and all of them are still wet. She keeps one for the soup and one for her window. The third she lays back into your hand. “They will have noticed that one of them has gone with you,” she says. “They like to get about.”',
        later: { ends: ['She counts along with you under her breath. You both get to eleven, and have to laugh.', 'The frog is awake today. He has moved over by one.', 'One came away before you had asked. It must have heard about you.'] },
      },
      {
        id: `${RING}.middle`, title: 'Where nobody rows', land: L, sub: 'Granny Lotus-Boat', when: { hours: [16, 18], done: [`${RING}.gather`] },
        asks: ['“You would like to know what is in there,” says Granny Lotus-Boat. “They all would. Nobody has forbidden it.” The village lies round it with its face to the middle, and the first lamps are being lit. “I was in there. I was seven. I came out again, and my mother asked me what I had seen, and I said it. And ever since then I have been rowing round it.” She holds out the oar to you. “I shall sit here. I do not mind which.”'],
        parts: [{ is: 'choose', says: 'The leaves are lying close together. There is one gap, as wide as a small boat, and it is not an accident.', options: [
          { id: 'in', label: 'Row in', says: 'The leaves shut behind you. In the middle there is a piece of open water, no larger than a table, perfectly round, and the moon is in it. You look up. There is no moon up yet. You look down. When you come out she asks you what you have seen. You say it. “Yes,” she says. “It was still there, then.”' },
          { id: 'round', label: 'Row round it, as always', says: 'You go round once, with the ring on your left. All the faces turn after you. In front of the gap you do not turn your head, and you have never known your neck so clearly. “And?” says Granny Lotus-Boat. “It is still there,” you say. She nods. “That is really all that one needs to know about it,” she says.' },
          { id: 'sit', label: 'Sit down beside her', says: 'So you sit there. The lamps are lying on the water, in a ring, and it is dark in the middle. After an hour you see that it is not as dark there as it ought to be. Neither of you mentions it. “My husband never asked,” says Granny Lotus-Boat. “In fifty years. He only always sat on this side.”' },
        ] }],
      },
    ],
    grounds: [{
      id: `${RING}.moon`, place: RING, name: 'The jetty, when it is dark', dao: 'moon', kind: 'dao',
      says: 'The boards are still warm. All round, the doors stand open, and the lamps go out in them one after another.',
      depths: [
        { name: 'The one on the water', minutes: 5, hint: 'Sit down. Let your feet hang over. She does it too.', says: 'It lies between the leaves, in pieces. A fish comes up, and then there are more pieces. You wait. They all find each other again, and nobody has helped them.' },
        { name: 'The dark side of it', minutes: 10, when: [did(`${RING}.middle`)], hint: 'You are still wondering about the middle. That is not a question that one can sit out here. She will talk to you about it, if you help her pick.', says: 'Tonight there is only a rim of it. You had always thought that the rest was missing. But one can see it, if one does not look directly: round, and dark, and quite complete, with its back to you. It has never once been a half.' },
        { name: 'What it pulls', minutes: 18, when: [{ realm: 4 }, knows(`${POSTS}.moon`)], hint: 'It does something to the water, and here nobody will tell you what. There is somebody out at the posts who would shout it at you.', says: 'The whole ring lifts, by the breadth of a finger, every leaf, every boat, the jetty and you. It does it so evenly that nobody has ever noticed. You notice. You sit there with your feet over the edge, and are lifted up a little, and put down again, like something that somebody is weighing in her hand, and is fond of.' },
      ],
    }],
    rides: [{
      id: `${RING}.once`, place: RING, name: 'In Granny Lotus-Boat’s boat', by: 'boat', fare: 0, hours: [5, 18],
      says: '“Left foot,” says Granny Lotus-Boat. “I go round once, with the ring on the left, and where it leaves the village I can put you out by the big boats, if you have to go anywhere. Hardly anybody ever has to, by then.”',
      stops: [
        { place: GOLD, name: 'Once round, and over to Goldsteps' },
        { place: PEARL, name: 'Once round, and over to Pearl Quay' },
        { place: POSTS, name: 'Once round, and out to the first post' },
      ],
      talk: [
        'The houses go by, one after another, and in each of them somebody lifts a hand, and says nothing.',
        'She rows as other people breathe. After the third house you do it along with her.',
        'A child runs along beside you on the planks, right round the village, and is there before you, and waves as if you had been away for years.',
        'One of them opens as you go by. You both pretend not to have seen.',
        'There is a house with its shutters closed. She stops rowing there, and lets the boat glide, and only begins again at the next.',
        '“That is where I was born,” says Granny Lotus-Boat. It is the ninth house. “And that is where I moved to.” It is the tenth.',
      ],
    }],
  },
];
