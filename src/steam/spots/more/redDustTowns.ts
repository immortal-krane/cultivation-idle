// DRAFTS: the second layer of the seven settlements of the Red Dust Crossroads (docs/world-plan/improve/HOW.md); the rest of the
// land is redDust.ts. Nothing of the game may import this file.
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';

const at = (id: string, says: string, after?: number): Mark => (after ? { id, says, after } : { id, says });
const L = 'redDust';
const CITY = `${L}:townRedDustCity`, OCHRE = `${L}:townOchreWells`, MAPLE = `${L}:townMapleford`, KILN = `${L}:townKilnrow`;
const CUT = `${L}:townCinnabarCut`, SALT = `${L}:townSaltgate`, REST = `${L}:townCaravanRest`;
const WELL = `${L}:lastCoolWell`, WHEEL = `${L}:dustwheelCircle`, ABACUS = `${L}:ironAbacusHall`, THIEVES = `${L}:honestThieves`;
const CARAVAN = `${REST}.longCaravan`, FALL = `${L}:dryAqueduct.fall`, SEAL = `${ABACUS}.word`;
const FIRE = 'azureFoothills:blueBowlKiln.fire', GAITS = 'willowmere:hoofmarshStud.gaits';

export const MORE: More[] = [
  // ---- 73 Red Dust City: the customs office, the guild's yard, the auction's back door, carters
  {
    id: CITY,
    people: {
      shao: { asks: [{ id: 'quarters', ask: 'Ask which quarter is which', says: '“By the west gate they shout, that is the carters. By the wall they whisper, that is customs. In the middle nobody says anything, they are the bankers. And here they talk about all three.” She wipes the table. “I have never had to go anywhere,” says Landlady Rong.' }] },
      gou: { lines: [{ says: 'You sent them out by the north road, and they came in by the south gate, all of them, with one more mule than they had. I counted twice. I have written “good”. There is no box for it on the form.', when: [{ did: `${CITY}.march` }] }] },
    },
    newPeople: [
      {
        id: 'ruan', by: 'banners', name: 'Guild Mistress Ruan', who: 'She has eleven caravans on the road, and one map with pins in it.', look: 'merchant', hours: [7, 20], offers: [`${CITY}.march`],
        lines: [
          { says: 'Red pins are on the way. Black pins are overdue. That one with the feather is my husband. He is always overdue.' },
          { says: 'They got home. All but one wheel. I have taken out the pin, and there is quite a hole there. I find that I do not want to put another one in it.', when: [{ did: `${CITY}.march` }] },
        ],
        asks: [{ id: 'dearer', ask: 'Ask what is dear this year', says: '“Straw,” says Guild Mistress Ruan. “Up in the ice. And quiet, in the Ember Wastes, there is a village there that buys felt by the cartload. And in the marsh they want anything that is dry.” She sighs. “If I could get the marsh to buy the straw!”' }],
      },
      {
        id: 'hammer', by: 'shao', name: 'Second Hammer Luo', who: 'He calls the lots at the auction house when the First Hammer has a cough.', look: 'host', hours: [9, 22], offers: [`${CITY}.lots`], serves: ['auction'],
        lines: [
          { says: 'The First Hammer has got a cough. She has had it since I bought her the pears. That was not why I bought them.' },
          { says: 'Forty-one bids for a teapot. It is the order that does it, you were right. They were still sorry about the sword.', when: [{ did: `${CITY}.lots` }] },
        ],
      },
      {
        id: 'carter', by: 'gou', name: 'Carter Yao', who: 'He leaves when the cart is full. The cart is a matter of opinion.', look: 'porter', hours: [5, 19], works: [{ is: 'ride', line: `${CITY}.cart`, label: 'Get up on the cart' }],
        lines: [
          { says: 'There is room. There is always room. Aunt, take the goose on your lap.' },
          { says: 'You again! Up in front with you. You are the only one who has never told me how to drive.', when: [{ met: 'carter', days: 4 }] },
        ],
      },
      {
        id: 'suo', by: 'banners', name: 'Caravan Mistress Suo', who: 'She leads the Long Caravan. She is only here when it is.', look: 'stallholder', seen: [{ stop: CARAVAN, at: 'city' }], serves: ['trade'], goods: ['spirit_inkstick', 'cloud_silk_sheet', 'wooden_parts', 'iron_parts', 'fate_thread', 'peach_wood', 'purple_bamboo'],
        lines: [
          { says: 'In the city they want what they have not got the word for. I put it out, and let them find one.' },
          { says: 'You came to look for me in the city? Nobody finds me here. I do not, either. I go by the camels, they always know where the camels are.', when: [{ met: 'suo', days: 2 }] },
        ],
      },
    ],
    newThings: [
      { id: 'customs', by: 'gou', name: 'The customs office, back room', use: 'Show the Hall’s seal', hidden: { until: [{ lent: SEAL }], hint: '“Closed,” says a voice through the hatch. “Unless you are from the Abacus. Are you from the Abacus? No. They have a seal, on a string.”' }, offers: [`${CITY}.seized`], text: [
        { says: ['Shelves up to the ceiling with what people did not declare. Eleven false bottoms, without their trunks. A drum full of tea. A very large pair of trousers, “with contents”.', 'The clerk gets up when he sees the seal, and wipes a chair. Nobody has ever been back here before, he says. He asks if you would like to see the trousers.'] },
        { says: ['There is a space on the shelf now, with a card: “Returned to owner. Our error.” The clerk has framed it. It is the first of its kind.'], when: [{ did: `${CITY}.seized` }] },
      ] },
      { id: 'mapStall', by: 'shao', name: 'Three maps in a window', use: 'Look at the prices', text: [
        { says: ['“Genuine map of the hidden vault.” “Genuine map of the hidden vault (large).” “Map of the town.” The third is the dearest. It is the only one, says the card, for which there has never been a complaint.'] },
        { says: ['You look at them as she taught you. The first two are brown from edge to edge, with not one line shaking anywhere. The third is black, and shakes at every corner, as if somebody had been pushed. You would get home by that one.'], when: [{ knows: `${L}:mapMendersRoof.grid` }] },
      ] },
    ],
    changed: [
      { id: 'homePennant', when: [{ did: `${CITY}.march` }], model: 'bannerOchre', by: 'ruan' },
      { id: 'caravanCity', when: [{ stop: CARAVAN, at: 'city' }], model: 'campTentPlain', by: 'suo' },
    ],
    rides: [{
      id: `${CITY}.cart`, place: CITY, name: 'Carter Yao’s cart', by: 'cart', fare: 1, hours: [5, 19],
      says: 'Two benches, a canvas, and a horse who has heard it all. Carter Yao looks up at the sun, says “just the one more”, and says so again three times. Then all at once he goes, and somebody always has to run.',
      stops: [{ place: KILN, name: 'Kilnrow' }, { place: MAPLE, name: 'Mapleford' }, { place: SALT, name: 'Saltgate' }, { place: OCHRE, name: 'Ochre Wells' }],
      talk: [
        'A woman holds a door on her knees all the way. A whole door, with a handle. When somebody wants to get by, she opens it.',
        'The horse stops. He always stops here, says Carter Yao. There used to be an inn. Everyone gets down and stands about for as long as it takes to drink a glass, and then you go on.',
        'A boy asks how far it is. A man says four songs. By the third it turns out that everybody on the cart knows it, and has different words.',
        'You get dust in your teeth, and the old man beside you hands you half a pear without looking. It has been in his pocket. It is the best pear of the year.',
        'The goose has put its head on your shoulder. Nobody says anything. One does not wake them.',
      ],
    }],
    tasks: [
      {
        id: `${CITY}.march`, title: 'Eleven carts, and who goes first', land: L, sub: 'Guild Mistress Ruan', when: { hours: [7, 20] },
        asks: ['“My caravan master has got married,” says Guild Mistress Ruan, “and is of no use to anybody. There are eleven carts in the yard, and they are to be out by the evening. Anyone can drive one cart. Eleven is a village, and it walks, and it has got a slowest.”'],
        parts: [
          { is: 'solve', says: 'He has left a note. “The slowest in front, or you will lose it. The water in the middle, where all can get to it. The cook behind the water. And at the very end somebody with good ears, for whatever comes, comes from there.”', right: ['ox', 'water', 'cook', 'ears'], wrong: 'They get as far as the gate. Then the front half is through, and the back half is having lunch. Gate Captain Gou sends them all back in.', turns: [{ id: 'ears', label: 'The widow who hears everything' }, { id: 'cook', label: 'The cook’s cart' }, { id: 'ox', label: 'The old ox' }, { id: 'horses', label: 'The four fast greys' }, { id: 'water', label: 'The water cart' }] },
          { is: 'choose', says: 'And the road. She has three strings on her map, and lets you take hold of the end of one.', options: [
            { id: 'ridge', label: 'Along the ridge: hot, and one can see', says: 'They see everything, for four days, and it is all dust. They come home burnt as red as pots. Not a nail is missing.' },
            { id: 'river', label: 'By the river: slow, and there is grass', says: 'It takes two days longer. The animals come back fatter than they went, and the cook has learned to fish. Two of the drivers are not speaking, and it is about a carp.' },
            { id: 'gully', label: 'Through the gully: short, and known for it', says: 'They are stopped, tried, and let go with a receipt. One of the carts was found to be too rich, and is lighter by four sacks. The driver says that it was very well argued.' },
          ] },
          { is: 'marks', nextDay: true, says: 'They are due back. Stand by the gate, and count them in.', marks: [at('count', 'Ten. You count again. Then, a good while after, the old ox comes round the corner. He had been in front when they set out. He had only stopped to look at something.')] },
        ],
        end: 'She pulls eleven pins out of the wall, one by one. The one with the feather she leaves.',
      },
      {
        id: `${CITY}.lots`, title: 'The order of the lots', land: L, sub: 'Second Hammer Luo', when: { hours: [9, 22] },
        asks: ['“It is not the things,” says Second Hammer Luo, “it is the order. Put a good thing up first, and they are still finding their seats. Put it up last, and they have spent it all on a rug.” He has four cards in his hand. They have been damp, and dried again. “She does it in her head,” he says. “She is asleep.”'],
        parts: [
          { is: 'solve', says: 'You go up and listen at her door, and hear her murmuring: “First something that makes them laugh. Then something they can all afford, so that their hands get used to going up. Then the one that they came for. And at the end something sad, or they will not go home.”', right: ['goose', 'rug', 'teapot', 'sword'], wrong: 'You try it on the porters, with beans. By the second lot they have run out of beans, and one of them is crying already.', turns: [{ id: 'sword', label: 'A child’s wooden sword, one owner' }, { id: 'teapot', label: 'A teapot of the old red clay' }, { id: 'goose', label: 'A portrait of a goose, in robes' }, { id: 'rug', label: 'A dozen plain rugs, one by one' }] },
          { is: 'marks', says: 'You carry, he calls.', holding: 'crate', inOrder: true, marks: [{ id: 'lotOne', says: 'The goose. A banker laughs so loudly that he is taken to have bid.' }, { id: 'lotTwo' }, at('lotThree', 'The teapot. It becomes so quiet that one hears the fans stop.'), { id: 'lotFour' }] },
        ],
        end: 'The sword goes to an old man in the last row for four coppers. Nobody bid against him. Somewhere upstairs a voice, quite clear, with no cough at all, says, “Not bad.”',
      },
      {
        id: `${CITY}.seized`, title: 'With contents', land: L, sub: 'The customs office, back room', gives: { karma: 1 }, when: { hours: [8, 19] },
        asks: ['One crate has been standing here for six years. “Not declared,” says the clerk. “We could never read what he had written. It might have been rude.” On the form, in a large and careful hand, somebody has filled in every line, and all of them are wrong.'],
        parts: [
          { is: 'marks', says: 'Look at what is in it, since you are here.', marks: [
            at('shoes', 'Eleven pairs of straw shoes, from very small to rather large. Tied to each pair there is a slip, with a year on it.'),
            at('form', '“Contents: they grow.” “Value: she will know.” “Owner:” and a drawing of a hat. So he could write. He had only answered the questions.'),
            at('stamp', 'The stamp is from Paddyford. That is fourteen days on foot, with a crate.'),
          ] },
          { is: 'choose', says: 'The clerk has gone rather red. “Six years,” he says. “She will be past the ninth pair by now.” What is to be done about it?', options: [
            { id: 'send', label: 'Send it on, with an apology', says: 'He writes it four times. The fourth says only: “We are sorry. We did not understand the form.” He pays the carriage himself, in small coins.' },
            { id: 'find', label: 'Find the father', says: 'He is not hard to find. He has been selling pears by the west gate for six years, so as to be near it. He looks at the crate, and then he opens it and counts. “Two more,” he says. “I shall have to hurry.”' },
          ] },
        ],
        end: 'The clerk takes down the form for things not declared, and at the bottom he adds a line in his own hand: “Anything else that you would like to tell us?”',
      },
    ],
  },

  // ---- 74 Ochre Wells: what each sister leaves behind, the seventh, and three tubs
  {
    id: OCHRE,
    people: {
      chang: {
        offers: [`${OCHRE}.crust`, `${OCHRE}.seventh`, `${OCHRE}.below`],
        lines: [{ says: 'We go over to her in the evening now and lift the lid a little, so that she can hear what is going on. My son says that she sounds pleased. He says it with his mouth quite straight.', when: [{ did: `${OCHRE}.seventh` }] }],
        asks: [{ id: 'fall', ask: 'Tell him how gently water can run', says: 'You tell him: a finger’s breadth to forty paces. “As little as that?” says Well Warden Chang. He goes along the row from the first well to the seventh, with his eyes on the ground, and counts. “Two hundred and eighty paces,” he says. “Seven fingers.” He looks at the lid. “Then she is the lowest,” he says. “Then she is not resting. Then they are all lying on top of her!”', when: [{ knows: FALL }] }],
      },
    },
    newPeople: [
      {
        id: 'bath', by: 'wells', name: 'Tub Mistress Ji', who: 'She washes carriers. She has found children under it, she says, and once a debt.', look: 'washerwoman', hours: [10, 23], works: [{ is: 'pool', pool: `${OCHRE}.tubs`, label: 'Ask for a tub' }],
        lines: [
          { says: 'Boots there. Not there. There. Which sister would you like? You do not know her? You will.' },
          { says: 'You go in brown and come out another brown. That is the most that I can do for anybody here.', when: [{ met: 'bath', days: 3 }] },
        ],
      },
    ],
    newThings: [
      { id: 'bigSister', by: 'wells', name: 'Big Sister', use: 'Look at the kerb', text: [{ says: ['The kerb is brown as a loaf, and so are the stones all round, and the hem of everybody who draws here. “Nails,” they say. It is iron. The women who are carrying are sent to her, and the smith, who says that he likes the taste of home.'] }] },
      { id: 'auntSour', by: 'bigSister', name: 'Aunt Sour', use: 'Smell the bucket', text: [{ says: ['She fizzes. If you hold your ear over her it is like a room full of people whispering. Copper comes up out of her as bright as on the first day. Beans never get soft in her, and nobody has ever been ill who drank from her. They were only cross.'] }] },
      { id: 'littleOne', by: 'auntSour', name: 'The Little One', use: 'Let down a stone', text: [
        { says: ['You count to nine before it says anything. She is the deepest and the coldest, and gives one bucket in an hour. They keep it for those who are dying, and for tea.'] },
      ] },
      { id: 'middle', by: 'littleOne', name: 'The three in the middle', use: 'Taste them, one after another', text: [{ says: ['The Twins, and the one they call Mrs Water. The left Twin is good for washing, the right Twin for dyeing, and if one mixes them up the laundry comes out with opinions. Mrs Water tastes of water. Everyone drinks from her. She is never mentioned.'] }] },
    ],
    changed: [
      { id: 'lidHalf', when: [{ chose: `${OCHRE}.seventh`, as: 'open' }], model: 'secretStone', by: 'wells' },
      { id: 'seventhLamp', when: [{ chose: `${OCHRE}.seventh`, as: 'rest' }], model: 'stoneLantern', by: 'wells' },
    ],
    pools: [{
      id: `${OCHRE}.tubs`, place: OCHRE, name: 'The Sisters’ tubs',
      says: 'Four tubs behind a wall of old doors, and a kettle as large as a calf. Tub Mistress Ji goes round with a bucket and an iron spoon. The spoon is for the water, she says. She has never said what else it might be for.',
      pools: [
        { id: 'twin', name: 'The left Twin, warm', heat: 2, says: 'Soft as a hand. The dust comes off you in one piece, like a coat, and lies on the bottom, and for a moment it has your shape.' },
        { id: 'iron', name: 'Big Sister, hot', heat: 4, says: 'It is brown, and it is heavy, and it gets hold of you by the bones. You will have a ring round your neck for two days, and will be asked about it.' },
        { id: 'sour', name: 'Aunt Sour, as she comes', heat: 1, says: 'All over you there are small bubbles, as if you were being thought about by a great many people. It is not restful. Afterwards your knees are ten years younger, and rather rude.' },
        { id: 'seven', name: 'A tub from the seventh', heat: 3, when: [{ chose: `${OCHRE}.seventh`, as: 'open' }], shut: '“From the seventh?” says Tub Mistress Ji. “She is resting. I would not like to be fetched out for you, either.”', says: 'It tastes of all of them. You sit in it up to the chin, and it is as if six people were talking in the next room and all of them were fond of you.' },
      ],
    }],
    tasks: [
      {
        id: `${OCHRE}.below`, title: 'Where all of them go', land: L, sub: 'Well Warden Chang', gives: { insight: 'water' }, when: { realm: 3, done: [`${OCHRE}.seventh`], hours: [9, 16] },
        asks: ['“A well is a hole into something,” says Well Warden Chang, for the hundredth time. Then he looks at you, and measures the seventh kerb with his arm, and your shoulders with the same arm. “I am too old for it,” he says, “and my son is too fat. You have got yourself a good deal more breath than you had when you first came.” He has the rope there already.'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'lantern', marks: [
            at('kerb', 'You go over the edge. Seven faces look down at you, and then six, and then it is one round coin of sky.'),
            at('ledgeSix', 'Six holes come out here in the wall, in a ring, and out of each runs a thread of water. One is brown, one is singing, one is so cold that it smokes. You could greet them all by name.'),
            at('poolBelow', 'And here they stop being six. It is a room, as large as the square up there, and quite full, and as black as an eye.', 6),
          ], spoilt: { lamp: 'Aunt Sour got the lamp. It is very dark in here all at once, and somebody is whispering. You give the rope two pulls, and are hauled up like a bucket, and are looked at by each of them in turn to see what you taste of.' } },
          { is: 'choose', says: 'You are to call something, so that they can hear up there which well it comes out of. What do you call?', options: [
            { id: 'chang', label: 'Chang’s name', says: 'You call it. It goes round the room once, and up. Out of all seven of them at once somebody is calling an old man by his name. He takes his hat off. He says, “Yes?” He says it seven times, along the row.' },
            { id: 'soup', label: '“Soup!”', says: 'All over Ochre Wells people come out of their doors with bowls. They stand round the wells, and look in, and then at each other. In the end somebody has to make some. It turns into quite a long evening.' },
            { id: 'nothing', label: 'Nothing. Hum, very low', says: 'You find the note at the third try, and the room takes it off your hands. Up there the water in seven buckets shivers in rings. A child puts her ear to the ground. “She is purring,” says the child.' },
          ] },
        ],
        end: 'They pull you up. “Well?” says Chang. You tell him: there is only one. She has seven doors. He sits down on the kerb of the seventh, and strokes it. “I have been introducing her to people as if she were a family,” he says.',
      }, {
        id: `${OCHRE}.crust`, title: 'What they leave in the kettle', land: L, sub: 'Well Warden Chang', gives: { skill: 'mining' }, when: { done: [`${OCHRE}.which`], hours: [5, 20] },
        asks: ['“A well is a hole into something,” says Well Warden Chang, “and I have always wanted to know into what. But I am too old to go down. So I thought, let it come up.” He has three old kettles, and has never once let anybody scrub them.'],
        parts: [
          { is: 'marks', says: 'Knock the crust out of each, and look at it in the sun.', marks: [
            at('brown', 'The first is lined with brown, in rings like a tree. A magnet that Chang has borrowed from the Abacus takes hold of it and will not give it back.'),
            at('white', 'The second is white and hard as an egg. You put a drop of vinegar on it, and it froths, and laughs, and is gone.'),
            at('blue', 'In the third there is hardly anything: one thin skin, blue-green, like the neck of a duck.'),
          ] },
          { is: 'solve', says: '“So it lies in three beds down there,” says Chang, “like quilts.” Aunt Sour is the shallowest, and she froths. Big Sister goes deeper, and tastes of nails. The Little One goes down through them all. Stack them, from the top.', right: ['white', 'brown', 'blue'], wrong: '“Then Big Sister would fizz,” he says, and is shocked at the thought.', turns: [{ id: 'blue', label: 'The blue-green skin' }, { id: 'white', label: 'The white crust' }, { id: 'brown', label: 'The brown rings' }] },
        ],
        end: 'He puts the three bits one on top of the other in a glass, and stands it in the window. “So that is where we live,” says Chang.',
      },
      {
        id: `${OCHRE}.seventh`, title: 'The one with the lid on', land: L, sub: 'Well Warden Chang', when: { done: [`${OCHRE}.crust`], hours: [5, 20] },
        asks: ['“My father put the lid on,” says Well Warden Chang, “and I have gone over the date every year. She had run dry, he said. But I sleep next to her. And I hear her.” He takes hold of the stone at one end, and looks at you, and at the other end.'],
        parts: [
          { is: 'marks', says: 'Lift it, and find out how she is.', inOrder: true, holding: 'rope', marks: [
            at('listen', 'You lie on your stomach, and put your head in. It is not silent. It is a sound like somebody turning the pages of a large book.'),
            at('lower', 'The rope goes down and down. It comes up wet, by a hand’s breadth, and with six colours on it, one above the other.'),
            at('stick', 'You throw chaff into Big Sister, and Chang’s son holds the lamp here. It takes as long as a pipe. Then there it goes by, down below, one husk after another.'),
          ] },
          { is: 'choose', says: 'So she is not dry. They all run into her, and out again underneath. She only never kept any. Chang has taken off his hat. What is to become of the lid?', options: [
            { id: 'open', label: 'Take it off', says: 'It is done with a good deal of cake. She gives a bucket a day, no more, and no two people agree about what it tastes of. The stone is used as a bench. Whoever sits on it can hear her.' },
            { id: 'rest', label: 'Put it back: she has six to look after', says: 'He puts it back himself, very gently, like a blanket. Where it said “She is resting” he writes something else, and stands in front of it until you have gone. “She is busy.”' },
          ] },
        ],
      },
    ],
  },

  // ---- 75 Mapleford: cloth made to order, a leaf harvest, and a blue that nobody has asked for
  {
    id: MAPLE,
    people: {
      mei: {
        offers: [`${MAPLE}.leaves`, `${MAPLE}.blue`],
        lines: [{ says: 'She has written! From the marsh, on one breath, she says, so it is short. “It IS blue.” I have hung it in the window. Beside the red. They are not getting on, and it does them both good.', when: [{ used: `${MAPLE}.blue` }] }],
      },
    },
    newPeople: [{
      id: 'weaver', by: 'mei', name: 'Weaver Tong', who: 'He has three looms, and four daughters who will not come away from them.', look: 'townsman', hours: [6, 20], works: [{ is: 'order', maker: `${MAPLE}.looms`, label: 'Have something woven' }],
      lines: [
        { says: 'You must speak up. It is the looms. I have been hearing them since I was born. When they stop I wake up.' },
        { says: 'My second one has put a mistake in it on purpose. She says it lets the luck out. I say it lets the draught in. It sold first.', when: [{ met: 'weaver', days: 3 }] },
      ],
      asks: [{ id: 'wear', ask: 'Ask what people wear out here', says: '“Red,” says Weaver Tong, “because it will be. Long at the back, for the horse. A flap over the mouth, and it is thought polite to lower it when one says something kind. In the city they sew it down. You can draw your own conclusions.”' }],
    }],
    newThings: [{
      id: 'line', by: 'weaver', name: 'Forty lengths on a line', use: 'Walk through between them', text: [
        { says: ['Red, and red, and red. After the tenth you begin to tell them apart: brick, plum, cheek, sunset, somebody who has been caught. At the end of the line there hangs one that is blue, and it has been hung there a little behind the others.'] },
        { says: ['The blue hangs in front. People stop. “What is that?” they say. “That is what it looks like,” says Dyer Mei, “when one has not been asked for it for twenty years.”'], when: [{ used: `${MAPLE}.blue` }] },
        { says: ['It is the week of the maple. The cloth on the line and the leaves over it are the same, and when the wind goes through both of them you do not know for a moment which way is up.'], when: [{ season: 'autumn' }] },
      ],
    }],
    changed: [{ id: 'blueVat', when: [{ used: `${MAPLE}.blue` }], model: 'dyeVatBlue', by: 'mei' }],
    makers: [{
      id: `${MAPLE}.looms`, place: MAPLE, who: 'weaver', name: 'Weaver Tong’s three looms',
      says: '“Thread,” shouts Weaver Tong, “you bring! Colour, she has! The mistake is free!” The eldest has already taken your measure, with her eyes, without stopping. She holds up a number of fingers to the others. You would rather not know what for.',
      makes: [
        { what: 'hemp_robe', n: 1, uses: [['lake_reed', 6], ['thin_cane', 2]], hours: 6 },
        { what: 'cloud_silk_sheet', n: 3, uses: [['spirit_thread', 3]], hours: 8 },
        { what: 'furn_cushion', n: 1, uses: [['spirit_thread', 2], ['rabbit_fur', 5]], hours: 10 },
        { what: 'woven_silk', n: 1, uses: [['spider_silk', 3], ['spirit_thread', 4]], hours: 24, bond: 1 },
      ],
      done: 'It lies folded on the bench, with a leaf on top. You look for the mistake, and find it, in one corner. It has the shape of a small bird, and has been done with great care.',
    }],
    tasks: [
      {
        id: `${MAPLE}.leaves`, title: 'The ones that are just about to be', land: L, sub: 'Dyer Mei', when: { done: [`${MAPLE}.red`], hours: [6, 18] },
        asks: ['“Green gives you soup,” says Dyer Mei, “and red gives you nothing. They have spent it by then, on being looked at. I need them on the day before. And no tree has them all on the one side.” She gives you a basket, and turns you by the shoulders until you are facing the right way.'],
        parts: [
          { is: 'marks', says: 'One basket, from four trees. Leave the red ones for the people with the chairs.', holding: 'basket', marks: [
            at('north', 'On the shady side they are late, and yellow only in the veins. You take three handfuls. The tree does not seem to mind.'),
            at('top', 'A child is sitting high up in this one, and passes them down to you. She has been waiting for somebody with a basket since breakfast.'),
            at('ford', 'The one by the ford has not even begun. It never has. You wish it good morning, and go on.'),
            at('old', 'Here there are as many as you could want, all exactly right, and under it sits an old couple with a flask. You ask. They move their feet.'),
          ] },
          { is: 'solve', says: '“The hard ones go in first,” says Dyer Mei, “then the ones with the yellow veins. Then the salt, that holds it. And last the soft ones, for one breath.”', right: ['hard', 'veins', 'salt', 'soft'], wrong: 'It has gone brown. It is a good brown. She has nine lengths of it already, and calls it “autumn, late”.', turns: [{ id: 'soft', label: 'The soft ones' }, { id: 'salt', label: 'The salt' }, { id: 'hard', label: 'The hard ones' }, { id: 'veins', label: 'The ones with yellow veins' }] },
        ],
        end: 'It is not a red that you have seen before. She looks at it for a while, with her head to one side, and writes a number on it, and the name of the child.',
      },
      {
        id: `${MAPLE}.blue`, title: 'Nobody has asked to see the blue', land: L, sub: 'Dyer Mei', keep: 'a length of blue, in brown paper', use: { is: 'show', to: 'blackwindMarsh:quietLoomHouse.qiao', says: 'Yin Qiao comes out of the vat shed holding her breath, and undoes the paper with her blue hands. She looks. She forgets, and breathes in. She has to sit down on the step, and is coughing, and holds the cloth away from her so as not to cough on it. “How,” says Yin Qiao, “did she get it to STOP there?” Then she turns red, for she has said it quite loudly. Nobody in the house has minded. They have all come out to look.' }, when: { done: [`${MAPLE}.leaves`], hours: [7, 19] },
        asks: ['She waits until the shop is empty. Then she unlocks a drawer. “That,” says Dyer Mei. It is blue. It is as if somebody had opened a window in the drawer. “There is a house in the marsh,” she says, “where they do nothing else. I only want somebody to look at it who knows. She need not buy it. She need not even say anything.”'],
        parts: [{ is: 'marks', says: 'Help her to wrap it.', inOrder: true, marks: [{ id: 'fold' }, at('paper', 'Three sheets of brown paper. It shines through the first two.'), at('string', 'She ties it herself. She undoes it again, and has one more look, and ties it.')] }],
        end: '“If they laugh,” says Dyer Mei, “then you need not come and tell me.” She thinks about it. “No,” she says. “Come and tell me.”',
      },
    ],
  },

  // ---- 76 Kilnrow: contracts for bricks, a bench and a kiln of one's own, and a whole firing
  {
    id: KILN,
    people: {
      huo: {
        offers: [`${KILN}.firing`],
        works: [{ is: 'supply', house: `${KILN}.contracts`, label: 'Look at the contracts' }],
        lines: [{ says: 'Four hundred, and eleven for the heap. Eleven! I have been doing it for forty years, and I have had fifty on that heap after a good night. You have got an ear for it. It is a pity about the rest of you, you could have been a brickmaker.', when: [{ did: `${KILN}.firing` }] }],
        asks: [{ id: 'straw', ask: 'Talk to him about the colour of a fire', says: '“Straw, cherry, and the white that ruins everything,” says Brickmaker Huo slowly. “Who told you that? A potter! They say ‘cherry’.” He looks through the spy hole. “We say ‘washing day’,” he says, “I do not know why. My grandfather burnt one on a washing day.” But he lets you stand at the hole until it is dark.', when: [{ knows: FIRE }] }],
      },
    },
    newPeople: [{
      id: 'pot', by: 'seconds', name: 'Potter Shan', who: 'She makes the things that are not bricks. In Kilnrow that is a scandal.', look: 'youthFemale', hours: [7, 21], works: [{ is: 'craft', craft: 'clay', says: '“Come in, and shut the door. If he sees you, he will want to give you a brick.”' }, { is: 'leave', kind: 'kiln', as: 'corner', label: 'The warm corner behind the big kiln' }, { is: 'order', maker: `${KILN}.tiles`, label: 'Have her make something' }, { is: 'gift', likes: ['copper_ore', 'spirit_rice'], says: 'She turns it over, and holds it to the light, and has already forgotten you. Then she remembers. “I shall see what the fire makes of it,” says Potter Shan. Whatever one gives her, it goes into the kiln or into her, and she is not always sure which she had meant.' }],
      lines: [
        { says: 'He has given me the corner behind the third kiln. He says that it is only waste heat. He has got me four sacks of the good clay, and says that they fell off a cart.' },
        { says: 'He was in here last night, with the lamp. In the morning there was one of my cups standing by his kiln, with tea in it. I have not said anything. I have put out a saucer.', when: [{ met: 'pot', days: 3 }] },
      ],
    }],
    newThings: [{ id: 'wall', by: 'huo', name: 'A wall that does not hold up anything', use: 'Look along it', text: [
      { says: ['One brick for every contract since the first. “Toll house.” “Bridge, east pier.” “Oven, for a widow, no charge.” It is as long as the street by now, and it is in the way of everybody, and is never moved.'] },
      { says: ['There is a new one at the end. It has your name on it, and the number of the firing, and beside the number a small dash. That, says the boy with the barrow, means that nothing blew up.'], when: [{ did: `${KILN}.firing` }] },
    ] }],
    changed: [
      { id: 'pierBricks', when: [{ chose: `${KILN}.firing`, as: 'bridge' }], model: 'stakePatchA', by: 'wall' },
      { id: 'ovenBricks', when: [{ chose: `${KILN}.firing`, as: 'oven' }], model: 'goodsStove', by: 'wall' },
    ],
    makers: [{
      id: `${KILN}.tiles`, place: KILN, who: 'pot', name: 'The corner behind the third kiln',
      says: 'It is as warm as a cat back there. On the shelf stand jars, lids, tiles, and a row of small clay men who are all carrying something. “I had a brick once that looked at me,” says Potter Shan. “That is how it started.”',
      makes: [
        { what: 'roof_tile', n: 4, uses: [['blue_clay', 3], ['forge_ash', 1]], hours: 4 },
        { what: 'medicine_jar', n: 1, uses: [['blue_clay', 3]], hours: 4 },
        { what: 'wine_jar', n: 1, uses: [['blue_clay', 4]], hours: 6 },
        { what: 'spirit_clay_jar', n: 1, uses: [['spirit_clay', 2], ['blue_clay', 1]], hours: 20, bond: 2 },
      ],
      done: 'It is still warm. She knocks on it, and holds it to your ear, so that you can hear it as well. She has pressed her thumb into it underneath, where it says “brick” on all the others.',
    }],
    supplies: [{
      id: `${KILN}.contracts`, place: KILN, name: 'The contracts of Kilnrow',
      says: 'They hang on a nail, and the nail is bent. Half of Red Dust would like to be rebuilt before the winter. “I can make the bricks,” says Brickmaker Huo. “What I cannot make is what they are made of.”',
      wants: [
        { goods: [['blue_clay', 24]], says: 'Clay, twenty-four baskets. For a school, and it is to have a step that is low enough.' },
        { goods: [['forge_ash', 15]], says: 'Ash, fifteen sacks, for the mortar. The bridge at Twin Ropes has been wanting a pier since the last pull.' },
        { goods: [['spirit_wood', 15]], says: 'Fifteen logs, dry. A kiln eats like an uncle.' },
        { goods: [['pine_resin', 10], ['twisted_rope', 4]], says: 'Pitch and rope, for the scaffold. The last scaffold was held up by a man called Ding.' },
        { goods: [['iron_ore', 8]], says: 'Iron, for clamps. It is for the aqueduct. Somebody seems to have put water in it.' },
      ],
      ranks: ['Has carried clay', 'Has a wheelbarrow here', 'Is built in'],
      thanks: ['“Hm,” says Brickmaker Huo. He takes one handful out of the middle and squeezes it, and looks at it. Then he throws it back with the rest, and that was the compliment.', 'There is a wheelbarrow by the gate with your mark on it. The wheel has been oiled. In Kilnrow nobody oils somebody else’s wheel.', 'They have put you in the wall. It is only a brick, with a name on it, in the front of the school, at the height at which children lean. “It will be worn off in thirty years,” says Brickmaker Huo. “That is how you know that it was a good place.”'],
    }],
    tasks: [{
      id: `${KILN}.firing`, title: 'Four hundred, and one night', land: L, sub: 'Brickmaker Huo', when: { done: [`${KILN}.stamp`] },
      asks: ['“You have made one,” says Brickmaker Huo. “One is a present. Four hundred is bricks.” The third kiln is standing open. He has a back, he says, and it has gone home without him. He will sit there, on that barrel. He will not say anything. You will be able to tell.'],
      parts: [
        { is: 'solve', says: 'He says it to the barrel, not to you. “On their edges, with a finger between, so that it can get round them. Then shut the door with clay. Small fire till they have stopped sweating. And only then feed it. Whoever feeds it wet has gravel.”', right: ['edge', 'door', 'small', 'big'], wrong: 'There is a noise in the kiln like a dropped plate. The barrel creaks. He has turned round on it, so as not to have to see.', turns: [{ id: 'big', label: 'Feed it' }, { id: 'flat', label: 'Lay them flat, close together' }, { id: 'small', label: 'A small fire, till the steam stops' }, { id: 'edge', label: 'Stand them on edge, with a gap' }, { id: 'door', label: 'Shut the door with clay' }] },
        { is: 'marks', says: 'Now stay up with it.', inOrder: true, marks: [
          { id: 'evening', hours: [18, 24], says: 'Through the spy hole it is dark red, and there is a wisp from the chimney, white. They are still sweating.' },
          { id: 'midnight', hours: [0, 4], says: 'Cherry. The wisp has gone. He has fallen asleep upright on his barrel, with one eye open.' },
          { id: 'dawn', hours: [4, 9], says: 'It coughs. You step to the side. “Good,” says the barrel.' },
        ] },
        { is: 'choose', nextDay: true, says: 'It has cooled. Three hundred and eighty-nine of them ring. He scratches his neck. “They are not promised to anybody yet. Who gets them?”', options: [
          { id: 'bridge', label: 'The pier at Twin Ropes', says: 'Both banks send a cart, and they meet at the gate. There is a long silence. Then they load up, one from the left and one from the right.' },
          { id: 'oven', label: 'An oven, for whoever has none', says: 'It is built in Saltgate, in a yard with eight doors. It has no owner. There is a list on it by the second day, and by the third nobody looks at the list.' },
        ] },
      ],
      end: 'He goes along the row and knocks on every one, all three hundred and eighty-nine. It takes him until noon, and sounds like rain that is in a good mood.',
    }],
  },

  // ---- 77 Cinnabar Cut: the upper gallery, stones told apart, what is made of the red, and the air
  {
    id: CUT,
    people: {
      nuan: {
        offers: [`${CUT}.air`],
        lines: [{ says: 'Nobody has had a headache since the spring. I sit there with my jar of willow bark like a woman who has cooked for a wedding, and it has been called off. I am so pleased that I could scream.', when: [{ did: `${CUT}.air` }] }],
      },
    },
    newPeople: [
      {
        id: 'kang', by: 'cut', name: 'Foreman Kang', who: 'He is in his sixth year. He has begun to look at the sky.', look: 'porter', hours: [5, 21], works: [{ is: 'judge', eye: `${CUT}.stones`, label: 'Sort what comes up with him' }],
        lines: [
          { says: 'Another year, and then it is over, she has got it written down. I would like to have a duck pond. I have never seen a duck pond. It has been described to me.' },
          { says: 'You pick it up at the edges. You have learned that. The new ones grab it like bread.', when: [{ eye: `${CUT}.stones`, of: 1 }] },
        ],
      },
      {
        id: 'grinder', by: 'nuan', name: 'Grinder Bai', who: 'She turns the red into ink. She holds her head to one side, away from it.', look: 'scholar', hours: [8, 18], works: [{ is: 'order', maker: `${CUT}.mill`, label: 'Have something ground' }],
        lines: [
          { says: 'Under water. Always under water. It must never find out that it could be dust.' },
          { says: 'A man from a talisman house was here and wanted forty sticks by the tenth. I showed him the water. It is a slow sort of water, I said. He has taken lodgings.', when: [{ met: 'grinder', days: 3 }] },
        ],
      },
    ],
    newThings: [{
      id: 'gallery', by: 'cut', name: 'The upper gallery', use: 'Take a lamp, and go in', hidden: { until: [{ did: `${CUT}.hands` }], hint: '“Not with those hands,” says somebody at the ladder. “Ask her first. We all had to ask her first.”' }, text: [
        { says: ['It is worked out, and they let people in as far as the second beam. The walls sparkle dark red, like the inside of something. On the beam there are strokes in chalk: seven to each name, and then a small drawing of what he meant to do afterwards. A boat. A shop. A chair.'] },
        { says: ['There is a wind in here now. It is no more than a breath, it moves the flame of the lamp by a finger’s breadth, always in the same direction. Under the drawings somebody has added a new one. It is a duck.'], when: [{ did: `${CUT}.air` }] },
      ], works: [{ is: 'bench', craft: 'mining', label: 'Practise at the old face' }],
    }],
    changed: [{ id: 'airChimney', when: [{ did: `${CUT}.air` }], model: 'kilnChimney', by: 'cut' }],
    eyes: [{
      id: `${CUT}.stones`, place: CUT, name: 'What has come up in the basket', skill: 'mining',
      says: 'The basket comes up, and Foreman Kang tips it out on wet boards. “Half of it is hill,” he says. He pushes one over to you with a stick. “Do not lick it. You would be surprised how many people lick it. What is it?”',
      answers: [{ id: 'cinnabar', label: 'Cinnabar' }, { id: 'iron', label: 'Red iron' }, { id: 'copper', label: 'Copper' }, { id: 'gold', label: 'Fool’s gold' }, { id: 'clay', label: 'Hill' }],
      lots: [
        { id: 'heavy', right: 'cinnabar', says: 'It is dark red and shines like wet lacquer. It is no larger than an egg, and your hand goes down with it as if somebody had taken hold of your sleeve.', why: 'Nothing else that is red weighs so much. Now go and wash.' },
        { id: 'streak', right: 'iron', says: 'Dark red, nearly black, and heavy, but not absurdly so. You draw it across the board, and it leaves a line like dried blood, brown at the edges.', why: 'Cinnabar writes scarlet. That one writes brown, and it is iron, and goes to Kilnrow.' },
        { id: 'green', right: 'copper', says: 'A grey stone with a green skin, in small round cushions, one beside the other. Where it has broken there is something yellowish that goes violet at the edges as you look.', why: 'Green outside and peacock inside. The Little One at Ochre Wells has it in her kettle.' },
        { id: 'cube', right: 'gold', says: 'There is gold in it! It sits in the stone in tiny dice, bright yellow, with corners so sharp that they might have been filed. You strike it, and it gives a spark, and a smell of eggs.', why: 'Gold has no corners. It has no smell, either, or people would have found it sooner.' },
        { id: 'soft', right: 'clay', says: 'Red all through, quite light, and it sticks to your thumb. When you breathe on it, it smells like a road after rain.', why: 'That is the hill. Say good day to it, and throw it on the heap.' },
        { id: 'drops', right: 'cinnabar', says: 'A pale stone with thin red veins. In one of the cracks there is a drop. It is silver, and runs away from your finger as if it had an appointment.', why: 'When it sweats silver it is good, and we shut that gallery for three days. Do not touch it. I mean it.' },
        { id: 'kidney', right: 'iron', says: 'It is round and smooth and black, like a kidney, and quite heavy. Where it has a chip in it, it is red as brick.', why: 'Black coat, red lining. Iron. My grandmother had one to keep the pickles down.' },
        { id: 'flakes', right: 'gold', says: 'Yellow glitter all through it. You scratch it with a nail, and it crumbles, and there is black powder under the nail.', why: 'You can dent gold. You cannot crumble it. He has sold that one twice, the man under the arch.' },
        { id: 'wire', right: 'copper', says: 'Something is sticking out of it like a bent twig, brown and dull. You bend it, and it stays bent. Where your nail has been it is as pink as a cat’s tongue.', why: 'It grows like that. As metal, by itself. One wonders why it goes to the trouble.' },
        { id: 'painted', right: 'clay', says: 'It is wonderfully red, the reddest of them all. You weigh it in your hand. You weigh it again. Your thumb is red, and the stone is getting paler.', why: 'Somebody has dipped it. That will have been the boy. He wanted to see whether you would say something.' },
      ],
      ranks: ['Knows hill from not hill', 'Knows by the hand', 'Knows in the dark'],
      gives: [{ skill: 'mining' }, undefined, { item: 'cinnabar_ink' }],
    }],
    makers: [{
      id: `${CUT}.mill`, place: CUT, who: 'grinder', name: 'Grinder Bai’s wet mill',
      says: 'Two stones, and always water over them. What comes out is laid on a cloth, and she does not let anybody carry it who has not washed. “You bring me the red, and what it is to go on,” she says. “I take a year longer than the others. I also have all of my teeth.”',
      makes: [
        { what: 'cinnabar_ink', n: 2, uses: [['cinnabar', 1], ['pine_resin', 2], ['spirit_ink', 2]], hours: 8 },
        { what: 'cinnabar_inkstick', n: 2, uses: [['cinnabar', 1], ['pine_soot_inkstick', 2]], hours: 10 },
        { what: 'cinnabar_wash_sheet', n: 3, uses: [['cinnabar', 1], ['talisman_paper', 3]], hours: 6 },
      ],
      done: 'It is wrapped in oiled paper, and there is a slip with it: “Wash your hands.” On the back it says, “Again.”',
    }],
    tasks: [{
      id: `${CUT}.air`, title: 'A draught for the lower gallery', land: L, sub: 'Pit Nurse Nuan', gives: { karma: 1 }, when: { done: [`${CUT}.hands`], hours: [5, 21] },
      asks: ['“It is their hands, and I have seen to their hands,” says Nurse Nuan. “And still they come up with a head like a drum. So it is what they breathe. I am a nurse, I cannot wash the air.” She looks at you, and one can see that she has thought of it.'],
      parts: [
        { is: 'marks', says: 'Go down with a candle, and see where it burns badly.', holding: 'candle', inOrder: true, marks: [
          at('ladder', 'At the foot of the ladder it stands up straight. The air here is only old.'),
          at('bend', 'At the bend it goes small and blue. Three men are sitting there and having their lunch. They say that one gets sleepy after eating.'),
          at('face', 'At the face it goes out. You wait for a moment, and it is rather too long a moment.'),
        ], spoilt: { dropped: 'It is dark, and you are sitting down, and that is not good. Somebody takes hold of your collar and pulls you as far as the ladder. Again, and with somebody behind you.' } },
        { is: 'solve', says: 'Over the bend there is an old shaft, full of rubble. Open it, hang a fire basket in it so that it draws, and then put a door at the bend, so that what comes in has to go round by the face.', right: ['shaft', 'basket', 'door'], wrong: 'The smoke comes down instead of going up, and out come eleven men, who are as black as they are otherwise red.', turns: [{ id: 'door', label: 'Hang a door at the bend' }, { id: 'basket', label: 'Hang the fire basket in the shaft' }, { id: 'shaft', label: 'Clear the old shaft' }] },
      ],
      end: 'Down at the face a flame leans over, and stays leaning. The three men finish their lunch, and look at each other. None of them is sleepy.',
    }],
  },

  // ---- 78 Saltgate: what is really in the cart, papers, the other half of a story, and the cook's three doors
  {
    id: SALT,
    people: {
      older: {
        offers: [`${SALT}.papers`],
        works: [{ is: 'judge', eye: `${SALT}.carts`, label: 'Look over the carts with her' }],
        lines: [{ says: 'We let one through for a mule yesterday that was two men in a blanket. I knew it. You knew it. But they had practised so hard.', when: [{ eye: `${SALT}.carts`, of: 2 }] }],
      },
      younger: {
        lines: [{ says: 'Somebody leaves soup at three doors in this town. They think that I do not see it, from up here. I have charge of a gate. I see everything that goes by. I have it down as “steam”.', when: [{ did: `${THIEVES}.pots` }] }],
      },
    },
    newPeople: [
      {
        id: 'panner', by: 'gate', name: 'Salt Merchant Hu', who: 'He sells four sorts. He will let you taste, and then watches you look for water.', look: 'merchant', hours: [6, 19], offers: [`${SALT}.salt`],
        lines: [
          { says: 'White for the rich, grey for the pot, pink for people who have been somewhere. The black one I do not sell. It is for my own egg.' },
          { says: 'There, now you can taste it! It wants to be alone with some water, now and then, and to think. Then it comes back, and it is itself again. I have a sister like that.', when: [{ did: `${SALT}.salt` }] },
        ],
      },
      {
        id: 'suo', by: 'gate', name: 'Caravan Mistress Suo', who: 'She leads the Long Caravan. She is only here when it is.', look: 'stallholder', seen: [{ stop: CARAVAN, at: 'saltGate' }], serves: ['trade'], goods: ['copper_ore', 'iron_ore', 'refining_stone', 'copper_ingot', 'wolf_pelt', 'rabbit_fur', 'willow_perch'],
        lines: [
          { says: 'Three days for a gate that one walks through in ten steps. She weighs my camels. The camels have begun to breathe in.' },
          { says: 'I tell them both that the other one tells it better. It has never cost me a copper in toll.', when: [{ met: 'suo', days: 2 }] },
        ],
      },
    ],
    newThings: [
      { id: 'ledger', by: 'gate', name: 'The book of what went through', use: 'Lay the Hall’s seal on the table', hidden: { until: [{ lent: SEAL }], hint: 'There is a ledger under the counter, as thick as a step. The older sister puts her elbow on it. “That is for the Abacus,” she says. “They have a seal.”' }, text: [
        { says: ['Two hands, one for the morning, and one for the afternoon. “Mule, thin, 1.” “Mule, NOT thin, 2.” “Salt, 40.” “Salt, she says 40.” Forty years of it. If one reads only the margins, it is a correspondence.', 'On one page there is nothing but the date, and in both hands, one below the other: “Mother.”'] },
      ] },
      { id: 'doors', by: 'younger', name: 'Three doors in the lower street', use: 'Walk past, slowly', hidden: { until: [{ did: `${THIEVES}.pots` }] }, text: [
        { says: ['The low one, the green one and the blue one. There is a clean pot upside down on each of the steps. By the blue one a ladle has been put out as well, with a ribbon on it. So they do not know who it is. But they know that somebody cooks.'] },
        { says: ['Smoke is coming from a yard behind the green door, and one can smell bread as far as the gate. In front of the oven people are standing in a line. Everybody lets the next one go first, and so it does not move.'], when: [{ did: `${THIEVES}.sacks` }] },
      ] },
    ],
    changed: [{ id: 'caravanSalt', when: [{ stop: CARAVAN, at: 'saltGate' }], model: 'campTentRed', by: 'suo' }],
    eyes: [{
      id: `${SALT}.carts`, place: SALT, name: 'Anything to declare',
      says: 'A cart draws up. “The board says what one pays,” says the older sister. “The board has never looked at anybody. You look at the cart, because carts do not practise. Then you look at who has brought it. And then you say what we do.”',
      answers: [{ id: 'toll', label: 'The toll, and a good journey' }, { id: 'open', label: 'Open it, please' }, { id: 'free', label: 'No toll. Drive on' }, { id: 'tea', label: 'Put the kettle on first' }],
      lots: [
        { id: 'hay', right: 'open', says: '“Hay,” says the driver. It is hay. The wheels have gone in up to the second nail, and the ox is steaming.', why: 'Hay does not make an ox think about its life. There were forty bars of iron in it.' },
        { id: 'pots', right: 'toll', says: '“Pots,” says a man with a grey apron. Straw sticks out everywhere. He has already begun to lift them down for you, one after another, and shows you where each of them has a flaw.', why: 'Nobody who is hiding something shows you his mistakes. Take the toll, or we shall be here till evening.' },
        { id: 'melons', right: 'open', says: '“Melons.” They lie there, one layer, very handsome. You look at the cart from the side. The boards come up to your belt. The melons begin at your chest.', why: 'Between the belt and the chest there was tea.' },
        { id: 'coffin', right: 'open', says: '“My uncle,” says the driver, and takes off his hat. There is a coffin on the cart. There is a dog sitting behind the cart with its eyes shut and its nose up, dribbling.', why: 'One does not dribble at an uncle. It was hams.' },
        { id: 'coffinTrue', right: 'free', says: '“My aunt,” says the driver. He has not taken off his hat. He has forgotten that he is wearing it. The reins are lying on the ground, and the horse has been finding the way by itself.', why: 'No toll. No questions. And you hold the gate open with your own hand, and not with the bar.' },
        { id: 'chicken', right: 'free', says: '“Twelve hens,” says a girl, and has the toll for twelve in her fist. You count twelve. Then from below, quite close together, there come eleven small noises, and she goes white.', why: 'She did not know herself, and she has not got it. We have written “twelve hens, and joy”.' },
        { id: 'books', right: 'toll', says: '“Books,” says a scholar. They are books. He has been walking beside the cart, so that the ox should have less to pull. He has the toll ready, counted, in a twist of paper.', why: 'He had saved it up. One must let people pay, when they have saved it up.' },
        { id: 'boy', right: 'tea', says: '“Nails,” says the driver. They are nails. He is about twelve. He has come over the ridge by himself, in the dark, and is holding the reins as if there were nothing else on the end of them.', why: 'Nails can wait. His father was two days behind, with a bad foot. He went to sleep with the cup in his hand.' },
        { id: 'pair', right: 'tea', says: '“Pickles,” say two people at once, and then neither of them says anything more. One is looking out to the left, and the other to the right. The cart is quite in order.', why: 'We know that one, my sister and I. You put the pot down between them, and go out and count the wheels for a while.' },
        { id: 'salt', right: 'open', says: '“Salt, for the city.” White sacks. It has rained this morning, and the sacks are wet, and not one of them has got any smaller.', why: 'Salt would have wept. It is sand. He is going to sell it by night, to somebody who deserves it.' },
      ],
      ranks: ['Stands by the gate', 'Holds the bar', 'Could be a cousin of the Yuns'],
      gives: [undefined, { item: 'spirit_inkstick' }, { item: 'spirit_jade' }],
    }],
    tasks: [
      {
        id: `${SALT}.papers`, title: 'A permit for a man with a drum', land: L, sub: 'Toll Sister Yun, the older', when: { hours: [6, 13] },
        asks: ['A man with a very large drum has been standing at the gate since yesterday. He has a permit, and it is for a cow. “It was the last one they had,” he says. The older sister will not let him through. The younger let him through in the afternoon, and he came back, because he did not want there to be trouble.'],
        parts: [
          { is: 'marks', says: 'Get him a paper that fits him.', marks: [
            at('form', 'There are forms for horned beasts, for grain, for the dead, and for “other”. The one for “other” has run out. It is what everybody is.'),
            at('ask', 'You ask him what he does. He plays for people who have finished a house. They have got to dance on the floor, all of them, or it will creak. He has never thought of it as a trade.'),
            at('ink', 'The younger sister lends you ink. She lends it to you behind her sister’s back. Her sister moves the lamp nearer, so that you can see.'),
          ] },
          { is: 'choose', says: 'You have the paper for the cow, and a fresh pen. What do you write?', options: [
            { id: 'cow', label: 'Leave the cow, and describe her', says: '“One cow. Hollow. Red, with a gold rim. Answers to two sticks.” The older sister reads it through, and stamps it. It is all true, she says, and that is more than she can say of the hay.' },
            { id: 'trade', label: '“Settler of floors”', says: 'She has never had that. She has to open a new page for it. By the next month there are nine of them on it, and it turns out that people had always wondered what to call themselves.' },
          ] },
        ],
        end: 'He asks what it costs. The older says two. The younger, from the other side, calls out that the floor in the toll house creaks. That evening one can hear it as far as the ridge.',
      },
      {
        id: `${SALT}.salt`, title: 'What the buyer was sent', land: L, sub: 'Salt Merchant Hu', pay: { stones: 6 }, again: true, when: { hours: [6, 17] },
        asks: ['A buyer from the city has sent one of his sacks back. “He says that it is white,” says Salt Merchant Hu. “Of course it is white. It is too white.” He has bitten on it, and it was like biting on a school. “Somebody has stretched it with chalk, between here and there. It is good salt, all the same, if one can get it to let go.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'bowl', marks: [
          at('tub', 'Into the tub with it, and water on it. You stir. It looks like milk, and it tastes like a slate.'),
          at('settle', 'Now nobody is to touch it. The salt has gone into the water. The chalk would like to, and cannot, and lies down.', 14),
          at('pour', 'You pour off the clear part, over the lip, with your tongue between your teeth. At the last finger’s breadth you stop. That is the hard bit.', 5),
          at('pan', 'And into the pan with it, over a small fire. For a long time there is nothing there.'), { id: 'skin', after: 10, says: 'Then there is a skin on the nothing, and the skin has corners.' },
        ], spoilt: { stirred: 'You knocked against the tub, and all of it has got up again. “That is what I always do,” says Hu, and is glad of the company. You wait for it once more.' } }],
        end: 'It is two thirds of a sack, and grey, and it is salt. He puts some on his egg, and shuts his eyes. “There you are,” he says to it. The chalk goes to the buyer, with his compliments, for his school.',
        later: { asks: ['“Another white one,” says Salt Merchant Hu. “They are getting better at it. This time I very nearly liked it.”'], ends: [
          'There was sand in this one too. He has never been so insulted, and puts it by for the path.',
          'He gives the man the good one, and two pinches of the black, for his egg.',
          '“I shall have to put a seal on it,” says Hu. He has been saying so for thirty years. He likes to be asked.',
        ] },
      },
    ],
  },

  // ---- 79 Caravan Rest: last year's camel, a stable, three drivers to choose from, and the Long Caravan
  {
    id: REST,
    people: {
      gan: {
        offers: [`${REST}.hoof`, `${REST}.crew`],
        works: [{ is: 'care', beast: `${REST}.lastYear`, label: 'See to last year’s camel' }, { is: 'ride', line: `${REST}.camel`, label: 'Ask whether a beast is going somewhere' }],
        lines: [{ says: 'He has gone with the Long Caravan, the one that you picked. I had a card from him. He writes that nobody has sung to anybody. That is praise, among us.', when: [{ did: `${REST}.crew` }] }],
        asks: [{ id: 'ears', ask: 'Tell him about the ears', says: '“Before the legs,” says Stable Boy Gan. “Well, naturally. Did you think that they fell over first?” But then he goes and looks at the straps for a long time. “I have never written that down,” he says. “I thought that everybody saw it.” He takes the chalk, and writes it over the door, where the drivers have to duck.', when: [{ knows: GAITS }] }],
      },
    },
    newPeople: [{
      id: 'suo', by: 'gan', name: 'Caravan Mistress Suo', who: 'She leads the Long Caravan. This is where it goes home to.', look: 'stallholder', seen: [{ stop: CARAVAN, at: 'rest' }], serves: ['trade'], goods: ['beast_feed', 'beast_meat', 'spring_silt', 'beast_manure', 'spirit_wood', 'ironwood', 'furn_rug'],
      lines: [
        { says: 'At home I sell what is left over. It is the honest end of the business. Here they know what I gave for it.' },
        { says: 'My mother led it, and her uncle before her. It has never once stopped for good. Every one of the camels has been changed, and all the people, and it is the same caravan. Do not think about it too long, you will want to sit down.', when: [{ met: 'suo', days: 2 }] },
      ],
      asks: [{ id: 'where', ask: 'Where is it, when it is not here?', says: '“Three days at the Last Cool Well,” says Suo. “Three at Saltgate. Three in the city, and three at the races. Then here. If I am late, it is the camel in front. If I am early, somebody has been singing.”' }],
    }],
    newThings: [{
      id: 'board', by: 'saddles', name: 'A slate by the gate', use: 'Read who is stabled', text: [
        { says: ['“Boarders.” Under it eleven names, what each gets, and what each says it gets. In the last line stands: “Last year’s camel. Everything.” Whoever has a beast of their own may put it in with the others for the night. It costs a bucket of water, and one has to carry it.'] },
        { says: ['Somebody has drawn a line round the last name, and written “and friend” beside it.'], when: [{ bond: `${REST}.lastYear`, of: 3 }] },
      ],
    }],
    changed: [
      { id: 'caravanTentRed', when: [{ stop: CARAVAN, at: 'rest' }], model: 'campTentRed', by: 'suo' },
      { id: 'caravanSacks', when: [{ stop: CARAVAN, at: 'rest' }], model: 'goodsCartSacks', by: 'suo' },
    ],
    beasts: [{
      id: `${REST}.lastYear`, place: REST, name: 'Last year’s camel', kind: 'a camel, brown, with one hump and a view',
      eats: ['beast_feed', 'spirit_grass', 'honeyed_rice', 'lake_reed'], likes: 'honeyed_rice',
      says: [
        { of: 0, says: 'She chews. She looks at you from very far up. It is quite clear that she has seen people before, and that she has not found that it was necessary.' },
        { of: 1, says: 'She has stopped chewing when you came in. For her that is as if somebody else had jumped up.' },
        { of: 2, says: 'She has lain down with her back to you, near enough for you to lean on. If you do she sighs. If you do not she moves nearer.' },
        { of: 3, says: 'She hums. Gan stands in the doorway with a bucket and does not dare to come in. He says that she has not done that since she had her young.' },
        { of: 4, says: 'She was standing at the gate, and looking down the road. Gan says that she has begun to do it at about this time. She denies it. She is looking at a bird.' },
      ],
      does: { feed: 'She takes one mouthful, and thinks about it, with her jaw going from left to right. Then she takes the rest, and your cuff.', groom: 'A whole winter comes off her, by the armful. She stretches out her neck, and her eyes go shut from below, as they do with camels.', sit: 'You sit against her in the sun. She is as warm as a wall, and there is a sound in there like a mill a long way off.' },
      gives: [{ of: 2, gain: { skill: 'beastTaming' } }],
    }],
    rides: [{
      id: `${REST}.camel`, place: REST, name: 'Whoever is going that way', by: 'camel', fare: 2, hours: [4, 20],
      says: '“They walk there in any case,” says Stable Boy Gan. “You only have to sit on top, and not say anything about it.” He makes a step out of his hands. The camel looks round, to see how much of you there is.',
      stops: [{ place: WELL, name: 'The Last Cool Well' }, { place: WHEEL, name: 'Dustwheel Circle' }, { place: SALT, name: 'Saltgate' }],
      talk: [
        'You go up at the back, and then at the front, and are nearly over her head. She has been doing that to people for years. One can feel that she is pleased.',
        'From up here you see that the road is not straight. It goes round things that are no longer there.',
        'The man in front of you is asleep with his mouth open. His camel is walking so as not to wake him. Yours is watching how it is done.',
        'You meet a caravan coming the other way. The animals greet one another, one by one, all along the line. The people only nod.',
        'At noon they all stop at once, without anybody having said so, and stand in each other’s shade.',
      ],
    }],
    roams: [{
      id: CARAVAN, place: REST, name: 'The Long Caravan', days: 3,
      stops: [
        { id: 'well', near: 'behind the stable at the Last Cool Well', says: 'Nine tents, and forty camels lying down in the shade of the inn, all facing the ash as one looks at the door of somebody who pulls teeth.' },
        { id: 'saltGate', near: 'before the gate at Saltgate, being weighed', says: 'They stand in a long line in front of the gate. The toll sisters are going along it from both ends, and have not met yet.' },
        { id: 'city', near: 'under the banners in Red Dust City', says: 'The tents are up below the wall, and half of the city is walking about between them and saying that it used to be larger.' },
        { id: 'wheel', near: 'outside the rail at Dustwheel Circle', says: 'They have camped well outside the rail. The camels have been turned round, so that they do not have to look.' },
        { id: 'rest', near: 'at home, at Caravan Rest', says: 'Everything has been unloaded and lies in the sun. People are asleep under the carts. It is the only place where nobody is on guard.' },
      ],
    }],
    tasks: [
      {
        id: `${REST}.hoof`, title: 'He goes as if he had a secret', land: L, sub: 'Stable Boy Gan', again: true, when: { done: [`${REST}.loads`], hours: [5, 20] },
        asks: ['One of them has come in on three legs, and the driver says that he was like that when he bought him. “They all say that,” says Stable Boy Gan. “I have got the bucket, the hook and the pitch. I only need to know which. If I get it wrong he will look at me like my mother.”'],
        parts: [{ is: 'guess', says: 'What is the matter with him?', tries: 2, wrong: 'Gan does what one does for that. The mule looks at him. Gan says “Yes, Mother”, and puts the hook away.', among: [
          { id: 'stone', label: 'A stone in the foot', tell: 'On sand he goes quite well. On the paving he snatches the foot up as if it were hot, and shakes it.' },
          { id: 'strap', label: 'The girth has rubbed him', tell: 'All four feet are cool. But when you put your hand behind his elbow the skin runs away from it, and the hair there is lying the wrong way.' },
          { id: 'tooth', label: 'It is a tooth', tell: 'He goes on three legs, and it is each time a different one. He has dropped half of his feed in a neat row, and holds his head to one side.' },
          { id: 'nothing', label: 'Nothing: he has seen the other one limp', tell: 'He is watching you over his shoulder. Each time that you look away he puts the foot down.' },
          { id: 'heat', label: 'The hoof is hot, and wants the bucket', tell: 'He stands leaning back, with both forefeet out in front of him, like somebody on ice. You put your palm on the hoof, and take it away again.' },
        ] }],
        end: 'He stands there for a while, and tries it. Then he puts his whole weight on it, and on your sleeve. Gan writes it on the strap, for the next one.',
        later: { asks: ['“That one,” says Stable Boy Gan. “Since the bridge, the driver says. Before the bridge, says his wife.” The mule says nothing. He is standing there with one foot in the air, like a guest who does not know where to put his cup.'], ends: [
          'By the evening he is walking. The driver tells everyone how he had seen it at once.',
          '“Two days,” says Gan. The driver says that he has not got two days. The mule lies down. “Three,” says Gan.',
          'He does not say thank you. But when you go by later on he moves over, so that you can get to the trough.',
        ] },
      },
      {
        id: `${REST}.crew`, title: 'One more for the long road', land: L, sub: 'Stable Boy Gan', when: { done: [`${REST}.loads`], hours: [5, 20] },
        asks: ['“Suo is one short,” says Stable Boy Gan. “It is the third camel from the end that has got nobody. She says that I am to find someone. I find them all nice. You had better do it. Three of them are sitting on the wall. Do not ask them anything, they have all thought of what they are going to say. Give them something to do.”'],
        parts: [
          { is: 'marks', says: 'Give each of them the same bucket.', marks: [
            at('strong', 'The strong one carries it in one hand, and fetches three more, which nobody had asked for. The camel gets wet.'),
            at('quick', 'The quick one has noticed that there is a hole in it, and has mended it, and told everybody. The camel is still thirsty.'),
            at('slow', 'The slow one puts it down, and waits. It takes a long time. He does not look at the camel. When it has drunk, he drinks what is left.'),
          ] },
          { is: 'choose', says: 'They are sitting on the wall again, all three, and swinging their legs. Whom do you send?', options: [
            { id: 'strong', label: 'The strong one', says: 'He lifts the camel’s whole load on to his own back on the very first day, because it had looked tired. Suo writes that he will learn. The camel has already learned.' },
            { id: 'quick', label: 'The quick one', says: 'By the second stop all the straps have been moved over by one hole, and it goes better. By the third they have asked her, very kindly, whether she could also do it without saying so.' },
            { id: 'slow', label: 'The slow one', says: 'It turns out that the third from the end had always been in a hurry because the last man had been. The whole caravan has become a little later, and arrives everywhere on time.' },
          ] },
        ],
        end: 'The other two stay sitting there for a bit. Then Gan comes out, sighing, with two more buckets. “I have forty-one in there,” he says. “And I am sixty.”',
      },
    ],
  },
];
