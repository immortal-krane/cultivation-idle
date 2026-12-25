// DRAFTS: the second layer of the five settlements of Cloudpiercer Peaks (docs/world-plan/improve/HOW.md). Nothing of the game may
// import this file. The land's other places are cloudpiercer.ts, and what was done for each entry is
// docs/world-plan/improve/record/cloudpiercer.json.
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';

const LAND = 'cloudpiercer';
const id = (place: string, word = ''): string => `${LAND}:${place}${word && `.${word}`}`;
const at = (word: string, says: string, after?: number): Mark => (after ? { id: word, says, after } : { id: word, says });
const SADDLE = id('townCloudsaddle'), PINE = id('townPinegate'), FIELDS = id('townSaddlefields'), SILVER = id('townStarsilver'), SEA = id('townSeaward');
/** Taught at the land's other places. */
const STARS = id('starNeedle', 'stars'), HEMS = id('fieldOfEmptyRobes', 'says');

export const MORE: More[] = [
  // ---- Cloudsaddle
  {
    id: SADDLE,
    inns: [{
      id: `${SADDLE}.house`, place: SADDLE, name: 'The pilgrims’ house',
      rooms: [
        { id: 'row', name: 'A mat in the long room', price: 1, says: 'Forty mats, and on each a pilgrim, breathing. They all turn over at about the same time. It sounds like the sea, and one is carried along by it.' },
        { id: 'back', name: 'The room for those who are back', price: 3, says: 'It is on the ground floor, and has no step anywhere, not even at the door. Somebody thought of that who had come down himself.' },
        { id: 'cell', name: 'A cell on the side of the well', price: 8, quiet: true, says: 'A mat, a cushion, a shutter. Brother Wuyin takes the clapper out of the bell for you. In the floor one can feel, very faintly, that there is nothing under the mountain.' },
      ],
      book: [
        '“Feet bad. View good.”',
        '“Feet good! View not visible.”',
        '“I have asked Brother Wuyin how far it still is. He told me. I am staying another night.”',
        '“For whoever finds a left shoe between the second and the third pavilion: keep it. I threw it.”',
        '“I came up angry with my brother. At the fourth pavilion I had forgotten what it was about. At the fifth it came back to me. I shall go up once more.”',
        '“The soup is on the left. I repeat, the soup is on the LEFT.”',
        '“My father’s name is in volume twelve. He has pressed so hard that one can read it in volume thirteen.”',
      ],
    }],
    pools: [{
      id: `${SADDLE}.basins`, place: SADDLE, name: 'Feet are on the right',
      says: 'Stone basins in a row, each with a stool in front of it, and a towel that has seen a great deal. The water is melted snow that has been round the kitchen stove twice. Nobody speaks for the first few minutes. Then somebody says “Oh”, and somebody else says “Yes”.',
      pools: [
        { id: 'warm', name: 'For feet that have come up', heat: 2, says: 'It is only just warm, so that they are not frightened. After a time you can feel your toes, and count them. All present.' },
        { id: 'hot', name: 'For feet that have come down', heat: 4, says: 'You put them in, and take them out, and put them in. The man beside you has his in up to the knee, and is weeping quite contentedly.' },
        { id: 'herbs', name: 'Infirmarian Sheng’s basin', heat: 3, says: 'It is brown, and smells like a wet barn. Sheng comes over from Stillrain now and then to ask what it has done. You feel it go up as far as the knees, and there have a word with them.', herbs: [['jade_ginseng', 1], ['spirit_grass', 2]] },
      ],
    }],
    libraries: [{
      id: `${SADDLE}.volumes`, place: SADDLE, name: 'The ninety volumes', keeper: 'wuyin',
      says: 'It is one long shelf in the passage between the soup and the feet. Everybody who has ever come through has written in it. “Most of it is about feet,” says Brother Wuyin. “But so is the stair.”',
      floors: [{ name: 'The shelf in the passage', books: [`${SADDLE}.stairBook`, `${SADDLE}.guests`] }],
    }],
    writings: [
      {
        id: `${SADDLE}.stairBook`, place: SADDLE, title: 'What the Stair Has Cost', by: 'eleven cellarers', kind: 'history',
        pages: [
          '“Of those who cut it we have nothing. Of those who mended it we have the bills.” So it begins. The first is for three hundred and six steps, “renewed where worn”, and beside it: “Paid in beans. They were not pleased.”',
          'In the time of the fourth cellarer the lowest pavilion slid. It went down eleven steps in one night, with two pilgrims in it, who did not wake up. It was left where it had come to rest. That is why it is not opposite the well, and why nobody is to put it right.',
          '“The town has moved,” writes the seventh, “and we have moved after it, with the soup. The old cistern held out for as long as it could. There is no water here either, but there is more snow, and one is nearer to the people who want to sit down.” Then there are four pages of what a new soup pot costs.',
          'The ninth has gone up himself, with a measuring stick, and written down each pavilion. “First: draughty. Second: good. Third: apes. Fourth: draughty. Fifth: one is surprised to be here. Above that I did not measure any more. I had the stick with me the whole way. I found that I was leaning on it.”',
          'The last entry is Brother Wuyin’s. “Soup for two hundred and six. Two hundred and four came down again. One is still sitting up there, and is quite well. One has gone on.” He has drawn a small bowl beside each of the two.',
        ],
        study: { hours: 6, gives: { skill: 'cuisine' }, says: 'You add up the bowls. It takes up most of the evening. It comes to rather more than three million, and none of them was ever paid for.' },
      },
      {
        id: `${SADDLE}.guests`, place: SADDLE, title: 'Volume Forty-One, With Feet', by: 'whoever came by', kind: 'letters', chained: true,
        pages: [
          '“Feet bad. View good.” “Feet very bad.” “We are four brothers. Two of us are writing this. The other two are lying down.” “I do not have anything to say, but the monk is looking at me.”',
          '“I had a speech ready for the top. I practised it on the way. I got as far as the fourth pavilion, and there was an old woman, and I said it to her instead. She told me to do up my coat.”',
          '“This is my third time in the book. Volume nineteen: ‘I will do it.’ Volume thirty: ‘I will do it.’ I should like it to be known that the handwriting has got better.”',
          'Somebody has drawn the whole stair down the margin, step by step, very small. At each pavilion there is a dot. Near the very top there is a dot that is not a pavilion, and from it goes a thread of steam.',
        ],
      },
    ],
    rides: [
      {
        id: `${SADDLE}.tray`, place: SADDLE, name: 'The rope with the tea on it', by: 'basket', fare: 0,
        says: 'Once a day the apes haul a basket up the cliff beside the stair, with three cups in it. They do not ask what is in the basket. They only care that it goes up.',
        stops: [{ place: id('manOnTheLastStep'), name: 'The last step but a few, above you', when: [{ course: `${SADDLE}.stair`, tier: 4 }], shut: 'An ape sits down in the basket, and folds its arms. Brother Wuyin comes by with the soup. “They only take up people who have been up,” he says. “They can smell it on the knees. Walk it once, the whole way. After that they are very obliging.”' }],
        talk: ['It jerks, and you go up. Beside you the pilgrims stand still and count you.', 'At the third pavilion an ape leans out of the wall and looks to see whether there are pears.', 'You hold the cups on your knees. All those steps, and you have never seen them from in front.'],
      },
      {
        id: `${SADDLE}.cart`, place: SADDLE, name: 'The cart for people who are back', by: 'cart', fare: 1, hours: [6, 19],
        says: 'It is flat, it has a mattress on it, and it goes only on the level. The driver has never been up the stair. He says that he has heard about it.',
        stops: [
          { place: id('secondCup'), name: 'The Second Cup, on this level' },
          { place: id('dewGarden'), name: 'The Dew Garden, on this level' },
          { place: SEA, name: 'Seaward, on this level, by the edge' },
        ],
        talk: ['Three pilgrims lie on the mattress side by side, with six feet over the end, and look up at the sky.', '“Is it far?” somebody asks. “No,” says the driver. It is the first time in days that anybody has told them that.', 'A wheel squeaks. After a time everybody is breathing with it.'],
      },
    ],
    people: {
      wuyin: {
        offers: [`${SADDLE}.stair`, `${SADDLE}.sky`],
        works: [{ is: 'rooms', inn: `${SADDLE}.house`, label: 'Ask for a place to sleep' }, { is: 'library', library: `${SADDLE}.volumes`, label: 'Ask for the ninety volumes' }, { is: 'pool', pool: `${SADDLE}.basins`, label: 'Feet, on the right' }],
        asks: [
          { id: 'where', ask: 'What is above here, and what is below?', says: '“Above, that is the stair, and at the end of it somebody sitting. On a level with us are all the others: the Second Cup, the Dew Garden, Starsilver, Pinegate, the old town. Below are the Cloudfall, a little, and the landing, a good deal, by the lift. And right under us is a great deal of sky. But that is another matter.”' },
          { id: 'four', ask: 'Tell him that four of the robes have names', says: 'He fetches volume sixty, and finds the four of them, and writes beside each: “Has been seen.” He blows on it. “The schoolmaster asked me how far it still was,” he says. “I told him. He said, ‘Oh, but that is no distance.’ I have often thought about that.”', when: [{ did: id('fieldOfEmptyRobes', 'names') }] },
        ],
      },
      pots: { asks: [{ id: 'hem', ask: 'Look at the left hem of her apron', says: 'She sees where you are looking, and puts her hand on it. Then she takes the hand away. There is one word there, in red thread, quite small. “It says ‘Salt’,” says Kitchen Sister Lao. “My mother sewed it in when I went into the kitchen. She did not say anything at the door. I thought for years that she had been cross.”', when: [{ knows: HEMS }] }] },
    },
    things: { sticks: { offers: [`${SADDLE}.stair`], works: [{ is: 'records', courses: [`${SADDLE}.stair`], label: 'Notches of your own' }] } },
    newThings: [
      { id: 'signpost', by: 'sticks', name: 'The post with nine arms', use: 'Read it from the top', text: [{ says: ['The arms that point up say: “The Stair.” “The Last Step.” “He Is Not Lost, Do Not Ask Him.” The ones that point level say: “Second Cup, soup.” “Dew.” “Starsilver, no lamps.” “Seaward, turn round.”', 'The ones that point down say: “Cloudfall, wet.” “Lift, everything else.” Somebody has nailed on a tenth, that points at your feet. It says: “Here.”'] }] },
      { id: 'basins', by: 'pots', name: 'The stone basins', use: 'Sit down, and take off your shoes', works: [{ is: 'pool', pool: `${SADDLE}.basins`, label: 'Put them in' }], text: [{ says: ['A row of stone basins, and in front of it a row of shoes, all pointing the same way, out. They look very tired, and as if they were talking about you.'] }] },
      { id: 'well', by: 'wuyin', name: 'The Well Into the Sky', use: 'Look down into it', offers: [`${SADDLE}.sky`], text: [
        { says: ['A ring of worn stone, as high as your knee, and in it a shaft, straight down. At the bottom it is blue. A cloud goes across, quite small.', 'You look up. There is another one. It is not the same shape.'] },
        { says: ['A ring of worn stone, a shaft, and at the bottom of it the afternoon. Beside it stands a bucket now with a feather in it, and a slate, on which Brother Wuyin writes down each day which of the two skies had it right.'], when: [{ did: `${SADDLE}.sky` }] },
      ] },
      { id: 'teaRope', by: 'signpost', name: 'The rope beside the stair', use: 'Look up along it', works: [{ is: 'ride', line: `${SADDLE}.tray`, label: 'Get in beside the cups' }], text: [{ says: ['It goes up the cliff in one line, as if the stair had only been somebody’s opinion. At the bottom stands a basket with three cups in it. An ape has got the other end, a long way above you.'] }] },
      { id: 'cartStand', by: 'signpost', name: 'A cart with a mattress on it', use: 'Look at the mattress', works: [{ is: 'ride', line: `${SADDLE}.cart`, label: 'Lie down, and be driven' }], text: [{ says: ['The mattress has the outline of three people on it. On the side of the cart it says, in good clear letters: “Level.”'] }] },
    ],
    changed: [{ id: 'skySlate', when: [{ did: `${SADDLE}.sky` }], model: 'noticeBoard', by: 'well' }],
    tasks: [
      {
        id: `${SADDLE}.stair`, title: 'The Long Stair', land: LAND, again: true,
        asks: ['“You need not get to the top,” says Brother Wuyin. “Nobody has ever been asked for that. You go as far as you go, and then you have been as far as that. Sit down at the pavilions. Do not turn round between them, one gets giddy. And at the third there are apes. If they throw something it is meant kindly, on the whole.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          { id: 'foot' }, { id: 'pav1' }, at('pav2', 'The second. It is good, as somebody has written. You sit, and your legs go on for a while without you.'), at('pav3', 'A pear goes past your ear. It was a nice one, and it was underarm.'), { id: 'pav4' },
          at('pav5', 'The fifth. One is surprised to be here.'), at('throat', 'It is only as wide as you are, and the rock leans in from both sides. You have not lost your way. There is only the one.'), at('last', 'There is a step on which somebody is sitting. He moves his cup, so that you can get by.'),
        ], spoilt: { giddy: 'You turned round. It goes down, and down, and it is still going down when you are sitting at the foot of it with a bowl in your hand. “Everybody does that once,” says Brother Wuyin.' } }],
        end: 'You turn round, where one may, and see how far it is. You come down more slowly than you went up. You put back the stick, and cut a notch in it first.',
        course: { by: 'marks', tiers: [{ name: 'The good pavilion', marks: 3 }, { name: 'The apes know you', marks: 5 }, { name: 'Surprised to be here', marks: 6 }, { name: 'As far as he sits', marks: 8 }] },
      },
      {
        id: `${SADDLE}.sky`, title: 'Which of the two', land: LAND, when: { hours: [7, 18] },
        asks: ['“It is a reflection, I say,” says Brother Wuyin. “I have been saying it for thirty years. I say it to pilgrims who have asked me how far it still is, and I have told them the truth about that. It has begun to trouble me.” He has brought a bucket, and a very long string.'],
        parts: [
          { is: 'marks', says: 'Find out what is down there.', inOrder: true, marks: [
            at('pebble', 'You drop in a pebble, and both of you count. At two hundred Brother Wuyin begins to breathe again. There was no splash.'),
            at('word', 'You say one short word into it. You wait. It does not come back.'),
            at('lower', 'You let down the bucket, all the string there is. Then it gets lighter, as though something had taken the weight. It swings, as in a wind.', 10),
            at('raise', 'You pull it up. There is frost on the rim. In it lies a feather, white, as long as your arm, and still warm.', 10),
          ] },
          { is: 'choose', says: 'Brother Wuyin holds the feather, and looks at you. The next pilgrim is just coming round the corner. “What do I say now?” he says.', options: [
            { id: 'say', label: 'Say that you do not know', says: 'He tries it out, under his breath. It takes him two goes. Then he says it aloud, and the pilgrim sits down on the edge, and looks in for an hour.' },
            { id: 'reflect', label: 'Say that it is a reflection', says: '“Yes,” he says. “But of what?” He looks up for a long time. A single crane goes over.' },
            { id: 'both', label: 'Say that there are two', says: '“Two,” he says. “And we are in between, with the soup.” It seems to do him good.' },
          ] },
        ],
        end: 'That night he looks in with a lamp. There were stars in it, he says afterwards, all in the right places, and it had been snowing up here at the time.',
      },
    ],
  },

  // ---- Pinegate
  {
    id: PINE,
    makers: [{
      id: `${PINE}.pit`, place: PINE, who: 'saw', name: 'What two brothers and a saw can do',
      says: '“You bring it round,” says Left. “We make it flat,” says Right. “It is all that we can do,” says Left. “It is all that anybody wants,” says Right.',
      makes: [
        { what: 'boat_plank', n: 4, uses: [['spirit_wood', 6]], hours: 4 },
        { what: 'wooden_parts', n: 6, uses: [['spirit_wood', 3]], hours: 3 },
        { what: 'hardwood_staff', n: 1, uses: [['ironwood', 2], ['beeswax', 1]], hours: 8 },
        { what: 'furn_lowTable', n: 1, uses: [['cloud_pine', 3], ['ironwood', 2], ['pine_resin', 3]], hours: 24, bond: 1 },
        { what: 'furn_shelf', n: 1, uses: [['cloud_pine', 5], ['ironwood', 4], ['pine_resin', 4]], hours: 36, bond: 2 },
      ],
      done: 'It stands in the yard with its label turned to the wall. “One end is mine,” says Left. “You will see at once which,” says Right. You look at both ends for a long time. They look at you looking.',
    }],
    supplies: [{
      id: `${PINE}.yard`, place: PINE, name: 'The timber yard',
      says: 'On the wall of the yard hangs a plank with what they are short of. They have cut the words in, because chalk is for people who change their minds. When something has come in they plane it off.',
      wants: [
        { goods: [['twisted_rope', 6]], says: 'Rope, for the logs. They let them down over the edge on it. They used to throw them, and then there was a letter.' },
        { goods: [['beeswax', 8]], says: 'Beeswax, for the saw. It goes in with a sigh then, and not with a remark.' },
        { goods: [['iron_parts', 6]], says: 'Iron wedges. They have four, and one of them is still in a tree, and the tree is doing well.' },
        { goods: [['steamed_spirit_rice', 5]], says: 'Something hot, at noon, for ten sawyers who have not been speaking to one another since breakfast.' },
        { goods: [['pine_resin', 12]], says: 'Resin, for the ends of the planks, so that they do not split. It comes from the same trees. They think that it is only fair to give it back.' },
      ],
      ranks: ['Somebody who brings things', 'Has a peg in the yard', 'Knows Left from Right'],
      thanks: [
        '“Put it there,” says Left. “Not there,” says Right. They are talking about the same spot.',
        'There is a peg by the door with nothing on it. It has been sanded. “That is for your hat,” says Right. “Or for whatever you like,” says Left.',
        'They have cut your name into the end of the plank where one writes who is owed something. Below it is a line, and below that they have written: “Us.”',
      ],
    }],
    people: { saw: {
      offers: [`${PINE}.pull`], serves: ['trade'], goods: ['spirit_wood', 'ironwood', 'cloud_pine'],
      works: [{ is: 'order', maker: `${PINE}.pit`, label: 'Have something sawn' }, { is: 'supply', house: `${PINE}.yard`, label: 'Bring the yard something' }, { is: 'bench', craft: 'woodcutting', label: 'Take an axe, and earn your lunch' }],
      asks: [
        { id: 'where', ask: 'What is above here, and what is below?', says: '“Above, nothing,” says Left. “Trees,” says Right. “And then nothing.” “On this level, that is where people fall into straw,” says Left. “Below us is a river,” says Right, “inside.” “You can hear it when the saw stops,” says Left. They both stop, so that you can hear it.' },
        { id: 'hole', ask: 'Ask about the hole by the gate', says: '“That is a rabbit’s,” says Left. “It breathes out in winter,” says Right. “It is a warm rabbit,” says Left. You say that you have looked out of it. They put down the saw, both at once, and you hear the river quite clearly.', when: [{ course: id('sunkenStream', 'chains'), tier: 3 }] },
      ],
    } },
    things: { gate: { works: [{ is: 'raw', raw: 'pineResin', label: 'Take what it has to spare' }] } },
    newThings: [{ id: 'wantPlank', by: 'saw', name: 'The plank on the yard wall', use: 'Read what is cut into it', works: [{ is: 'supply', house: `${PINE}.yard`, label: 'Look at what they are short of' }], text: [{ says: ['Rope, wax, wedges, something hot. It has been planed off and cut again so often that in the middle it is as thin as a biscuit, and the light comes through it.'] }] }],
    changed: [{ id: 'hatPeg', when: [{ supplied: `${PINE}.yard`, of: 2 }], model: 'wallPegs', by: 'wantPlank' }],
    tasks: [{
      id: `${PINE}.pull`, title: 'You, and me, and you', land: LAND, again: true, when: { hours: [7, 17], done: [`${PINE}.saw`] },
      asks: ['“Now without thinking,” says Left. A trunk lies over the pit, as thick as a barrel. “Last time there was thinking in it,” says Right. “One hears it. It goes ‘you, me, you, hm’.” They look at you. How far does it go before the saw has something to say?'],
      parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'bark' }, { id: 'sap' }, at('ring40', 'Forty rings. In that one there was a dry summer. You feel it in the wrists.'), { id: 'ring80' }, at('heartwood', 'The heart. It goes slower, and lower, and nobody on either end of it is there any more.'), { id: 'farSap' }, { id: 'farBark' }], spoilt: { sang: 'It sang. “Hm,” it said, on two notes. “There,” says Right. “I heard that,” says Left. “So did the dog.”' } }],
      end: 'It drops. You stagger back, and whoever is on the other end staggers back, and it is only then that you see which of the two it was.',
      course: { by: 'marks', hand: 'tap', tiers: [{ name: 'Through the bark', marks: 2 }, { name: 'Into the heart', marks: 5 }, { name: 'And out on the other side', marks: 7, gives: { skill: 'woodcutting' } }] },
    }],
  },

  // ---- Saddlefields
  {
    id: FIELDS,
    people: { dew: {
      offers: [`${FIELDS}.jar`, `${FIELDS}.uncle`],
      works: [{ is: 'gift', likes: ['honey_cake', 'dew_lotus', 'lotus_seed_cake'], says: 'She wipes her hand, takes it, and looks round to see where the goat is. Then she puts it under her hat.' }],
      asks: [
        { id: 'where', ask: 'What is above here, and what is below?', says: '“The stair is above, and nobody up there drinks. On our level are the brothers with the nets. They catch it out of the air. We say that is cheating. Below is all the water in the world.” She points down over the edge with her chin. “You can see it from here. It is very salt.”' },
        { id: 'since', ask: 'Ask how the great jar is doing', says: '“It has got two rings above the old one. I go and look at them. That is not vanity, it is accounts.” She counts on her fingers. “We could have a wedding,” she says, “with washing up.”', when: [{ did: `${FIELDS}.jar` }] },
      ],
    } },
    newThings: [
      { id: 'terrace', by: 'cloths', name: 'The strip that nobody has', use: 'Feel the soil', works: [{ is: 'grow', as: 'strip', crops: ['spiritGrass', 'jadeGinseng', 'snowLotus', 'frostOrchid'], label: 'A strip on the top terrace' }], text: [{ says: ['It is the highest strip, and the narrowest. Every stone has been taken out of it and laid along the edge, by size. It belonged to an uncle who went to look at the stair.', 'Things grow slowly up here. They have a good look round first.'] }, { says: ['It is the highest strip, and the narrowest, and all along its edge lie the stones that were taken out of it. “By size,” they say in the village. You have learned in the Long Grass how one reads a row of stones, and you go along it again, with your thumb.', 'There is one to a year. The small ones are the years when nothing came up. They lean, all the same way, because the wind comes over the edge here. And each of them has been rubbed smooth on the one side, by somebody who went along there every evening, as far as the end, and stood, and looked down at the stair.'], when: [{ knows: 'southernWilds:herdersCount.years' }] }] },
      { id: 'greatJar', by: 'dew', name: 'The great jar', use: 'Look into it', offers: [`${FIELDS}.jar`], text: [
        { says: ['It is as high as a man, and stands in a house of its own, and has a lid with a lock. It holds what the whole village has been able to save. There is a line inside, at the height of your chest. The water stands a finger below the line.'] },
        { says: ['It has a seam of pine resin at the bottom, as black and neat as a moustache, and the water stands two fingers above the line. Somebody has cut a new line there, and the date.'], when: [{ did: `${FIELDS}.jar` }] },
      ] },
      { id: 'channel', by: 'cloths', name: 'The channel on the terraces', use: 'Put a finger in', hidden: { until: [{ chose: `${FIELDS}.jar`, as: 'terraces' }], hint: 'A channel of split cane goes along the terraces. It is dry, and there is a spider in it.' }, text: [{ says: ['Water is running in it, as thin as a plait. The beans on both sides have turned towards it. The spider has moved up by one house.'] }] },
      { id: 'goatTrough', by: 'dew', name: 'A trough, and a goat', use: 'Wait your turn', hidden: { until: [{ chose: `${FIELDS}.jar`, as: 'goat' }], hint: 'An old trough, upside down. The goat is standing on it.' }, text: [{ says: ['The trough is the right way up, and there is water in it. The goat no longer gets up before the sun. She is not quite sure what to do with her mornings.'] }] },
      { id: 'wayCup', by: 'dew', name: 'A cup on a string by the road', use: 'Drink', hidden: { until: [{ chose: `${FIELDS}.jar`, as: 'road' }], hint: 'A post stands by the road with a hook on it. Something used to hang there.' }, text: [{ says: ['A small jar, a cup on a string, and a board: “One mouthful. Then you may talk.” Pilgrims stand round it in a ring with full cheeks.'] }] },
    ],
    changed: [{ id: 'uncleStone', when: [{ did: `${FIELDS}.uncle` }], model: 'handBoulder', by: 'terrace' }, { id: 'greenTerrace', when: [{ chose: `${FIELDS}.jar`, as: 'terraces' }], model: 'plantingBed', by: 'channel' }],
    tasks: [{
      id: `${FIELDS}.uncle`, title: 'He only went to look', land: LAND, when: { realm: 4, done: [`${FIELDS}.jar`, id('stairThatGoesDown', 'broom')], hours: [5, 14] },
      asks: ['The strip at the top had belonged to an uncle. “He went over to look at the stair,” says Dew Aunt Meng Xia. “The one that goes down. He took his broom, because he never went anywhere without it. That is thirty years ago.” She has a small jar in her hands, with a cloth tied over it. “You go there,” she says. “I do not ask anything. I only thought, one does get thirsty.”'],
      parts: [
        { is: 'marks', inOrder: true, holding: 'jar', says: 'Take it, and look at the strip before you go.', marks: [
          at('topStrip', 'The stones along the edge are laid by size, largest to smallest, and the smallest is no bigger than a bean. There is a gap in the row. It is at the place for a flat one, as long as a hand.'),
          at('pathEast', 'Here the path goes off to the stair. You set the jar down on the landing that evening, on the clean side of the middle. You did not wait. It would not have been polite.'),
        ], spoilt: { spilt: 'You have spilt it. She does not scold you. She looks at the wet place on the ground, and begins to spread out a cloth. You help her. It takes until the next morning.' } },
        { is: 'marks', nextDay: true, says: 'Go up to the strip again in the morning.', marks: [at('topStrip', 'The gap in the row has gone. The stone in it is flat, and as long as a hand, and rubbed smooth on one side. There are no footprints. But the path has been swept.')] },
        { is: 'choose', says: 'Down by the houses she is wringing out cloths. She does not look round. She says, “Did you find somewhere to put it?”', options: [
          { id: 'show', label: 'Take her up to the strip', says: 'She looks at the row of stones for as long as one looks at a letter. She does not touch it. “He always did leave the last one lying,” says Dew Aunt Meng Xia, “and said that he would do it tomorrow.”' },
          { id: 'drunk', label: '“It has been drunk”', says: 'She goes on wringing. She wrings that one cloth until it is bone dry. “Good,” she says then. “It was from the fourth hour.” In the evening there is a second small jar on the wall, with a cloth on it, by the first.' },
          { id: 'swept', label: '“The path has been swept”', says: '“Has it,” she says. She walks up there by herself. When she comes down again her shoes are in her hand. She did not like to tread on it, she says.' },
        ] },
      ],
      end: 'Nobody has seen anybody. Nobody says anything else. Only the cloth that they had spread out over the top strip that night was wrung out in the morning, and folded, and had been hung on the line with four pegs, as he used to do it. One needs two.',
    }, {
      id: `${FIELDS}.jar`, title: 'A finger below the line', land: LAND, when: { hours: [6, 14], done: [`${FIELDS}.cloth`, id('oldCloudsaddle', 'jars')] },
      asks: ['“It is a dry year,” says Dew Aunt Meng Xia. The great jar stands a finger lower than it did last month. “We take a little less, and then it will be all right.” You have been in a house where the rings went down one after the other. They will have said that there, too.'],
      parts: [
        { is: 'marks', says: 'It is not the year. Look where nobody puts an ear.', inOrder: true, marks: [
          at('rings', 'One ring, two, three. Each is as far below the last as that one was. A dry year is not so regular.'),
          at('floor', 'You lie down on the floor of the jar house and put your ear to the foot of the jar. Meng Xia stands over you with the lamp. “What does it say?” It says “tick”.'),
          at('crack', 'It is as wide as a hair, down at the back, and goes into the ground. Next year one could have put a finger in.'),
        ] },
        { is: 'give', gives: [[{ itemId: 'pine_resin', qty: 4 }, { itemId: 'beeswax', qty: 2 }]], says: 'Four lumps of resin and two of beeswax, to stop it with.' },
        { is: 'choose', nextDay: true, says: 'It is tight. By the next morning there is more in the jar than they need, and nobody in this village has ever had to decide such a thing. They all look at you.', options: [
          { id: 'terraces', label: 'It goes to the terraces', says: '“To the beans?” somebody says. Then nobody says anything. Then they all run for the cane.' },
          { id: 'goat', label: 'It goes to the goat', says: 'There is a long silence. Then the small boy laughs, and has to swallow what he had been saving in his cheek.' },
          { id: 'road', label: 'It goes to whoever comes by', says: '“To strangers,” says Meng Xia. She thinks of all the people who have gone past, and have not asked. “Yes,” she says.' },
        ] },
      ],
      end: 'In the evening you find her on the floor with her ear to the foot of the jar. “Nothing,” she says. She stays there a good while longer, to hear it properly.',
    }],
  },

  // ---- Starsilver Rest
  {
    id: SILVER,
    lenders: [{
      id: `${SILVER}.hooks`, place: SILVER, who: 'miner', name: 'What hangs behind the second curtain',
      says: '“We do not sell it,” says Night Foreman Xing. “What would you do with it by day? You can have it for as long as you need it. Hang it back where it hung. We find things here by knowing where they are.”',
      things: [
        { id: `${SILVER}.feltShoes`, name: 'A pair of felt shoes', days: 6, says: 'Three fingers thick, with no left and no right. In them you walk like somebody who is not there. They have been darned with starsilver thread by a man who could not find the other kind.', back: 'He feels for the hook, and hangs them up without looking. “You walk on the outside of your feet,” he says. “I could tell by the shoes.”' },
        { id: `${SILVER}.lid`, name: 'A lamp with a lid', days: 4, says: 'One can open it by as much as a hair, downwards. It lights one toe. For people, he says, who would like to know that they still have one.', back: 'He opens it by a hair, looks at his toe, and shuts it again. “Works,” he says.' },
      ],
      late: '“There is a hook here with nothing on it,” says Night Foreman Xing. “I have walked into it twice.”',
    }],
    makers: [{
      id: `${SILVER}.draw`, place: SILVER, who: 'miner', name: 'What is made of it by day',
      says: '“By day we sleep,” says Night Foreman Xing, “but my wife does not. She draws it out into thread, with her eyes shut. She says that it is like pulling a word out of a child. You bring it to me. She will know whom it is for.”',
      makes: [
        { what: 'starsilver_thread', n: 2, uses: [['starsilver_ore', 1], ['beeswax', 1]], hours: 24 },
        { what: 'starsilver_array_flag', n: 1, uses: [['starsilver_thread', 1], ['cloud_silk_sheet', 2], ['hardwood_staff', 1]], hours: 48, bond: 1 },
      ],
      done: 'It is in a black bag, and the bag is tied up. “Open it at night,” he says. “Then it is worth it. By day it is only expensive.”',
    }],
    people: { miner: {
      offers: [`${SILVER}.tap`, `${SILVER}.seam`],
      works: [{ is: 'bench', craft: 'mining', label: 'Take a place at the face' }, { is: 'order', maker: `${SILVER}.draw`, label: 'Have it drawn out' }, { is: 'borrow', lender: `${SILVER}.hooks`, label: 'Borrow something for the dark' }],
      lines: [
        { says: 'We are on the other side now. It is thinner. Nobody has given anything a name yet. One wants to wait and see what it does.', when: [{ did: `${SILVER}.seam` }] },
        { says: 'Mind the third prop. That is to say, you cannot miss it. Put your hand out.', when: [{ chose: `${SILVER}.seam`, as: 'cut' }] },
      ],
      asks: [
        { id: 'where', ask: 'What is above here, and what is below?', says: '“Above us is where it comes from,” he says, and points with the pick. “There is somebody up there on a needle who writes down when one falls. She sends us a slip. ‘One, small, towards you.’ And we send her one back. ‘Got it.’ The rest is on the level. Below I have only ever been in here.”' },
        { id: 'names', ask: 'Tell him the names of the seven', says: 'You say them over to him, from the Ox to the Legs. He holds his pick quite still. “The one with four in a square, by the third prop,” he says, “I have always called Table.” He looks up, and in through the curtain, and up again. “Encampment,” he says. “Well. They will have been hungry there, too.”', when: [{ knows: STARS }] },
        { id: 'back', ask: 'Ask who warms his hands outside', says: '“That will be young Fang. He thinks that I do not know. I know everybody by how much dark there is where they stand.” He considers. “It is a good stove,” he says. “And that porter stands so that it does not shine in. You may tell him that somebody has noticed.”', when: [{ stop: id('porterWithTheStove', 'road'), at: 'silver' }] },
        { id: 'shoes', ask: 'Ask whose the felt shoes were', says: '“Mine, before I was foreman. A foreman has to be heard coming.” He listens to you walking up and down in them. “There,” he says. “That is what I used to sound like.” He waits a little, in case there should be more of it.', when: [{ lent: `${SILVER}.feltShoes` }] },
      ],
    } },
    newThings: [{ id: 'hookWall', by: 'curtain', name: 'The wall with the hooks', use: 'Feel along it', works: [{ is: 'borrow', lender: `${SILVER}.hooks`, label: 'Take something off its hook' }], text: [
      { says: ['Shoes, a rope, a jacket, shoes, a pan. Everything hangs where it has always hung. Under every hook there are notches, so that one can read whose it is with one’s thumb.'] },
      { says: ['You open the lid by a hair and move the light along the wall. It is covered with writing, from the floor to as high as an arm goes. “Good.” “Good.” “Hollow, mind your head.” “Good. Married today.” Nobody in here has ever seen it. They only know it by hand.'], when: [{ lent: `${SILVER}.lid` }] },
    ] }],
    tasks: [
      {
        id: `${SILVER}.tap`, title: 'What the wall says', land: LAND, again: true, gives: { skill: 'mining' }, when: { hours: [19, 5], done: [`${SILVER}.dark`, id('sunkenStream', 'word')] },
        asks: ['“You know how to ask a room something,” says Night Foreman Xing. “Now ask a wall. You knock, and then you do not listen to the knock.” He knocks. “Good rock says it back at once. Rotten rock mumbles. Where it is hollow it says it twice. And silver hums, a little after, when it thinks that you have gone.”'],
        parts: [{ is: 'guess', says: 'You knock, and take your ear away, and put it back. What is behind it?', tries: 2, wrong: '“You were listening to the knock,” says the dark beside you. He takes hold of your wrist, and moves it a hand’s breadth to the left.', among: [
          { id: 'good', label: 'Good rock', tell: 'It has already answered. You had hardly got your knuckles back.' },
          { id: 'rotten', label: 'Rotten rock', tell: 'It says something into its beard. A little dust runs down over your wrist.' },
          { id: 'hollow', label: 'A hollow', tell: 'Tock. And then, from a little further in, and very politely: tock.' },
          { id: 'silver', label: 'Silver', tell: 'It is silent for the space of a breath. Then, right down under your fingertips, something is pleased.' },
        ] }],
        end: '“That is it,” he says, and scratches a sign into the wall with his thumbnail. You run your own over it. So that is how they write to each other in here.',
        later: { asks: ['“At once is good, mumbling is rotten, twice is hollow, and late is silver,” says Night Foreman Xing. “Here. This one.”'], ends: ['He scratches it in. There is already the same sign under it, from somebody who has been dead for forty years. He had knocked here too.', 'Further along somebody has been listening as well. “Mm,” says the dark, in agreement.', '“You closed your eyes to do that,” says Night Foreman Xing. You ask how he can tell. “Everybody does,” he says.'] },
      },
      {
        id: `${SILVER}.seam`, title: 'What becomes of Table', land: LAND, when: { hours: [19, 5], done: [`${SILVER}.dark`] },
        asks: ['“Go along it as far as it goes,” says Night Foreman Xing. “Do not look at it. Look beside it, then it lets you. I want somebody to see it who has never had to earn by it.” It goes off in front of you at the height of your knee, as thin as the edge of a door with light behind it. He sounds as if he had a cold, or something to decide.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [
            { id: 'thread' }, at('prop3', 'The third prop. Four bright points in a square. Somebody has laid a crust of bread on the ledge below it, and the crust is fresh.', 8), at('step', 'Here a step goes down. You know that because the seam has a step in it.'),
            at('pool', 'It goes into a puddle, and there it is a second time, upside down.', 6), at('end', 'It ends in a point. You put your finger on it, and the finger has a little light on it, all the way back.'),
          ], spoilt: { looked: 'You looked round, and somebody was just coming in through the third curtain. For a long while there is only that curtain, in green, wherever you look. You sit it out on the bench.' } },
          { is: 'choose', nextDay: true, says: '“That is the end of it, then,” he says. “So the only silver left on this side is Table.” All the picks have stopped. “My father cut round it. He said that it was holding the roof up. It is not. I looked. I have cut round it as well.” He holds something out in the dark, and it is a pick. “You say.”', options: [
            { id: 'leave', label: 'Cut round it', says: 'Nobody says anything. Then a long way off a pick begins, and then all of them, and they are all going round. Somebody sets down something soft on the ledge. It is another crust.' },
            { id: 'cut', label: 'Take it, and tell the roof', says: 'He does it himself, in four blows. Then it is dark by the third prop. In the morning there is a thread of it drawn out, no thicker than a hair, and he has wound it nine times round the prop, at the height of a hand. One can feel it as one goes by.' },
            { id: 'one', label: 'Take three. Leave one to steer by', says: '“Three,” he says. He is quite a while about it. “That one, then,” he says at last. “It was always the one that I looked for.” The others come up, one by one, to see how it looks by itself.' },
          ] },
        ],
        end: 'Night Foreman Xing brushes the light off your finger into his palm. “That stays here,” he says, and claps you on the back so that you find yourself outside. It is the whole sky, with all the lamps on. You had forgotten how badly it is put away.',
      },
    ],
  },

  // ---- Seaward
  {
    id: SEA,
    rides: [{
      id: `${SEA}.cart`, place: SEA, name: 'Sen Ruo’s cart, facing backwards', by: 'cart', fare: 1, hours: [6, 19],
      says: '“All the other carts have the bench at the front,” says Sen Ruo. “There you see where you are going. You will see that in any case. In mine you sit the other way round, and see what you would have missed.”',
      stops: [
        { place: id('cloudfall'), name: 'The Cloudfall, below, by the cliff road' },
        { place: SADDLE, name: 'Cloudsaddle, on this level' },
        { place: id('leopardsThreeDoors'), name: 'The three doors, on this level', when: [{ did: id('leopardsThreeDoors', 'road') }], shut: '“Past her?” says Sen Ruo. “With a horse? If somebody could tell the shepherds which way is right, I would go the same. Until then I take the long road, like the sheep.”' },
      ],
      talk: ['Everything that you go past gets smaller, and you have the time to say goodbye to it.', '“On the right, in a moment,” says Sen Ruo, and in a moment there it is, on the left.', 'A pilgrim comes along behind you. For a time you look each other in the face, and then nod.', 'The sea stays where it is. It is the only thing that does.'],
    }],
    people: { view: {
      works: [{ is: 'gift', likes: ['bamboo_flute', 'boat_lantern', 'honey_cake', 'wine_plum_year'], says: 'He holds it out at arm’s length, against the sea, and shuts one eye. “It goes well with it,” he says.' }],
      asks: [
        { id: 'sheep', ask: 'Ask whether the sheep have come by', says: '“At noon! On tiptoe! Forty of them, and the shepherd with his shoes in his hand. I have been selling this view for thirty years, and I had never seen that in it.”', when: [{ chose: id('leopardsThreeDoors', 'road'), as: 'noon' }] },
        { id: 'bell', ask: 'Ask what the bell is that one hears', says: '“That is the first sheep. They go by the short road now, with a bell on. And when they have gone by there is somebody lying on the cliff up there with her eyes shut, white, about so long. Do not say it aloud. I have put it on the board as ‘a cloud’.”', when: [{ chose: id('leopardsThreeDoors', 'road'), as: 'bell' }] },
        { id: 'long', ask: 'Ask why the sheep still go round', says: '“Because it is her field, they say. It costs them half a day. They have started to take their lunch with them, and sit down here to eat it, and turn round. So I have nothing against leopards.”', when: [{ chose: id('leopardsThreeDoors', 'road'), as: 'stay' }] },
      ],
    } },
    newPeople: [
      {
        id: 'guide', by: 'view', name: 'Sen Ruo', who: 'She takes people to places, and lets them look back.', look: 'youthFemale', hours: [6, 20], works: [{ is: 'ride', line: `${SEA}.cart`, label: 'Climb up, and sit backwards' }],
        lines: [
          { says: 'I went up the stair once, as far as the third pavilion. Everybody was looking up. I looked round, and there was a whole country. I thought, somebody ought to tell them.' },
          { says: 'You have found the pegs. My grandfather used to show people the place from the road. “There went somebody,” he used to say, “who did not like queues.”', when: [{ did: `${SEA}.pegs` }] },
        ],
        asks: [{ id: 'where', ask: 'What is above here, and what is below?', says: '“Below, down the cliff road, that is the Cloudfall. You need a second collar. On this level, inland, is Cloudsaddle. And above, that is the stair, and beside the stair, where there is none, there is something that I have never been able to count. It wants his tube, and low light.”' }],
      },
      {
        id: 'gateMan', by: 'bench', name: 'The old man from the last field', who: 'He has shut his gate, and come to see the sea.', look: 'oldMan', seen: [{ did: id('cloudfall', 'gate') }], comes: { oneIn: 2 }, hours: [8, 19],
        lines: [
          { says: 'I never came here. I live a hundred paces away. I always thought, if I go and look at it, somebody has to stay by the gate.' },
          { says: 'It is soft. One can see that from here. She would have told me that with her hands.', when: [{ met: 'gateMan', days: 1 }] },
        ],
      },
    ],
    newThings: [{ id: 'tube', by: 'view', name: 'Old Yonder’s tube', use: 'Look through it', offers: [`${SEA}.sight`, `${SEA}.pegs`], text: [
      { says: ['A brass tube as long as an arm, on a post. A ship’s captain left it here, who had come up to see the place where he had always been. It is free. One is only asked to say what one has seen.', 'On the board beside it are things that people have seen. “A sail.” “My house!” “Another one of these, looking at me.”'] },
      { says: ['The tube, the post, and the board. Somebody has fixed a second peg in the post. When the tube is laid on that, it points at a ledge high up beside the stair, and one need not look for it.'], when: [{ did: `${SEA}.pegs` }] },
    ] }],
    changed: [{ id: 'secondPeg', when: [{ did: `${SEA}.pegs` }], model: 'spyglassPost', by: 'tube' }],
    tasks: [
      {
        id: `${SEA}.sight`, title: 'Say what you have seen', land: LAND, again: true, when: { hours: [6, 19], sky: ['clear'] },
        asks: ['“There is something on the line,” says Old Yonder. “I have been able to see that it is something for ten years now. If you would look, and say what it is, I will write it on the board. But take a good look. Last time somebody told me it was an island, and it dived.”'],
        parts: [{ is: 'guess', says: 'You wait until your own eyelashes have got out of the way. There. What is it?', tries: 2, wrong: '“Hm,” says Old Yonder, with the chalk in the air. “And why is it doing that, then?” You look again.', among: [
          { id: 'sail', label: 'A sail', tell: 'It leans, and all of it leans the same way, and there is a small one behind that has to hurry.' },
          { id: 'whale', label: 'Something that breathes', tell: 'It is not there. Then there is a bush on the water. Then it is not there.' },
          { id: 'isle', label: 'An island', tell: 'The waves go round it. Everything else out there goes with them.' },
          { id: 'cloud', label: 'A cloud', tell: 'It has lifted off the line by the width of a hair, and there is light under it.' },
        ] }],
        end: 'He writes it on the board, with the hour, and stands back to see how it looks. A pilgrim reads it over his shoulder, and gets into the queue behind you.',
        later: { asks: ['“There is something on the line again,” says Old Yonder. He has got the chalk ready. “Take your time. It does.”'], ends: ['He writes it up. “That is the third this month,” he says, “and I have not seen one of them.” He says it like somebody with a good income.', 'The pilgrim behind you says that it is the other thing. You look again, both of you, by turns. It is a very pleasant quarrel.', 'You keep on looking for a while after you have said it. He lets you. It is free.'] },
      },
      {
        id: `${SEA}.pegs`, title: 'Without the stair', land: LAND, when: { realm: 3, hours: [6, 19], sky: ['clear'], done: [`${SEA}.sight`] },
        asks: ['“You have good eyes,” says Old Yonder. He turns the tube round, away from the sea. It is the first time you have seen him do that. “Beside the stair,” he says. “To the left, where there is not anything. In the evening, when the light is low, I used to see points there. One above the other.”'],
        parts: [
          { is: 'marks', says: 'Go up the cliff with the tube, from the bottom.', inOrder: true, marks: [
            at('peg1', 'A peg, of iron, at the height of a house. Somebody has gone up beside the stair, and has not used it.'),
            at('peg6', 'Six pegs. By the sixth a rag is tied, and it is blue. There is a shelf there, as wide as a tray, and on it a little ring of stones for a fire.'),
            at('peg11', 'Eleven. They stand further and further apart. They were in a hurry, or were running out of pegs.'),
            at('ledge', 'Above that is a ledge, and something on it that shines. Just below it somebody is sitting, quite still, as they have for a very long time.'),
          ] },
          { is: 'choose', says: 'You take your eye away. Old Yonder has the chalk in his hand, and has not asked. What does he write?', options: [
            { id: 'near', label: '“They nearly made it.”', says: 'He writes it, and then rubs out the second word, and looks at it, and writes it in again.' },
            { id: 'eleven', label: '“Eleven pegs.”', says: 'He writes it. “That is better,” he says. “Then people will count, and one has to look up for that.”' },
            { id: 'blank', label: 'Nothing. But leave the tube there', says: 'He puts the chalk away. The next pilgrim bends down to it for the sea, and gets a cliff, and stays bent down.' },
          ] },
        ],
        end: 'He knocks a second peg into the post, for the tube to rest on. The ledge is beyond any path. But you know now where to look, if you should ever go up to them.',
      },
    ],
  },
];
