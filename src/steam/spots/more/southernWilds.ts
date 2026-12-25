// DRAFTS: the second layer of the Southern Wilds (docs/world-plan/improve/HOW.md), entries 338 to 361. Nothing of the game may
// import this file. What was there first is ../lands/southernWilds.ts and ../lands/towns.ts.
//
// What goes round here: the tents go with the grass, the wood goes uphill, and the herd goes between them. Whoever has learned one of
// the three can guess the other two.
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';
import type { Ask } from '../types';

const L = 'southernWilds';
const TENTS = `${L}:tentsOfLongGrass`, COUNT = `${L}:herdersCount`, COVE = `${L}:brokenOathCove`, DRUM = `${L}:drumHoles`, SHELL = `${L}:shellbackStrand`, HALL = `${L}:hallOfSharedBreath`;
const SAGE = `${L}:rootSagesTree`, SAW = `${L}:silentSawyard`, LEAF = `${L}:upperleaf`, CORD = `${L}:cordsEnd`, HAND = `${L}:galleryOfHands`, GREEN = `${L}:swallowingGreen`;
const AMBER = `${L}:honeyglassBank`, GROVE = `${L}:walkingGrove`, BRIDE = `${L}:barrowOfTheWoodsBride`, HONEY = `${L}:honeyHunters`, OYSTER = `${L}:oysterRacks`;
const WATCH = `${L}:townRedcordWatch`, HAVEN = `${L}:townCordhaven`, MERE = `${L}:townReedmere`;
const did = (task: string): Ask => ({ did: task });
const chose = (task: string, as: string): Ask => ({ chose: task, as });
const days = (met: string, n: number): Ask => ({ met, days: n });
const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));

export const MORE: More[] = [
  // ---- 338 and 359. The Tents of Long Grass, and wrestling day
  {
    id: TENTS,
    roams: [{
      id: `${TENTS}.camp`, place: TENTS, name: 'The camp', days: 9,
      stops: [
        { id: 'river', near: 'on the low grass by Reedmere, within sound of the frogs', says: 'The tents stand on the low grass now. The frogs are so loud at night that the dogs have given up.' },
        { id: 'rings', near: 'under the rise with the seven rings of stones', says: 'The tents stand below the Count. In the evening the shadows of the stones come down as far as the milk tent.' },
        { id: 'black', near: 'on the black earth, where the walking wood stood last', says: 'The tents stand where the wood has been. The grass there is so new that the horses blow on it before they eat.' },
        { id: 'shore', near: 'on the salt grass above the sea', says: 'The tents stand above the sea. The children have been told not to drink it, and each of them has checked.' },
      ],
    }],
    people: {
      rina: {
        offers: [`${TENTS}.drive`],
        lines: [
          { says: 'We are by the river. My uncle asks every evening whether the frogs could be spoken to.', when: [{ stop: `${TENTS}.camp`, at: 'river' }, { standing: 2 }] },
          { says: 'You have found us on the black ground. Dig your hand in. We take nothing out of it but breakfast for the horses.', when: [{ stop: `${TENTS}.camp`, at: 'black' }, { standing: 2 }] },
          { says: 'By the sea. I come here to look at something that is bigger than the grass. After nine days I have had enough.', when: [{ stop: `${TENTS}.camp`, at: 'shore' }, { standing: 2 }] },
        ],
        asks: [
          { id: 'when', ask: 'Ask when they move', says: '“When the horses stand with their backs to it,” says Su Rina. “It is about nine days. The river, then the stones, then where the wood was, then the sea, and round again. If you cannot find us, find horse dung, and see which end is fresher.”' },
          { id: 'grove', ask: 'Tell her which way the wood goes', says: '“Uphill,” says Su Rina, “in the dry years.” She looks along the rise for a long time. “So the black earth will be up there. And we have always gone and looked for it down here, for three days, with all the pots.” She calls for Granny Eji. It is not every day that somebody saves a chief three days.', when: [{ knows: `${GROVE}.grove` }] },
        ],
      },
      eji: { lines: [{ says: 'By the stones I sleep well. I can hear all of the years lying there, and I know which ones snored.', when: [{ stop: `${TENTS}.camp`, at: 'rings' }, did(`${COUNT}.missing`)] }] },
      muren: {
        works: [{ is: 'spar', ladder: `${TENTS}.belts`, when: [did(`${TENTS}.guest`)] }, { is: 'contest', contest: `${TENTS}.day`, when: [{ event: 'wrestlingDay' }] }],
        lines: [{ says: 'You have thrown me on a wrestling day, before my mother. She wants to know whether you have got a mother, and whether she has got a recipe for that.', when: [{ won: `${TENTS}.day` }] }],
      },
    },
    things: {
      pen: { works: [{ is: 'care', beast: `${TENTS}.foal`, when: [did(`${TENTS}.guest`)] }] },
      cushion: { works: [{ is: 'rooms', inn: `${TENTS}.felt` }] },
    },
    newPeople: [{
      id: 'taya', by: 'door', name: 'Taya of the felt', who: 'She beats wool, and has a bargain in her sleeve.', look: 'stallholder', hours: [7, 20], works: [{ is: 'order', maker: `${TENTS}.wool` }, { is: 'ride', line: `${TENTS}.wagon` }, { is: 'records', courses: [`${TENTS}.drive`] }],
      lines: [
        { says: 'Feel that. Go on. If it itches it is honest.' },
        { says: 'I drive to Reedmere and to the stones. There is room between the felt. You will smell of sheep, but you will be taken for somebody with sheep.', when: [days('taya', 2)] },
      ],
      asks: [{ id: 'price', ask: 'Ask how one bargains here', says: '“You say a price,” says Taya, “and I look sad. Then I say a price, and you look sad. Then we drink something. After that neither of us can remember who was sad, and we take the one in the middle.”' }],
    }],
    newThings: [{
      id: 'ring', by: 'pen', name: 'The ring in the grass', use: 'See who is waiting', works: [{ is: 'contest', contest: `${TENTS}.day` }], hidden: { until: [{ event: 'wrestlingDay' }] },
      text: [
        { says: ['It is a rope laid in a circle, and round it are eighty people, all of them eating. There are four pails beside it for those who lose. They are milk pails.'] },
        { says: ['It is a rope laid in a circle. When you come up the talk stops. Then somebody laughs, and says how your last throw went, and shows it with two dumplings.'], when: [{ won: `${TENTS}.day` }] },
      ],
    }],
    changed: [{ id: 'yourPeg', when: [{ rung: `${TENTS}.belts`, of: 4 }], model: 'bannerOchre', by: 'cushion' }],
    beasts: [{
      id: `${TENTS}.foal`, place: TENTS, name: 'Presently', kind: 'foal', eats: ['spirit_rice', 'beast_feed', 'spirit_grass'], likes: 'spirit_grass',
      says: [
        { of: 0, says: 'She is lying down. She has looked at you, and is thinking about whether that calls for getting up.' },
        { of: 1, says: 'She gets up for you, one end at a time. The two ends had not agreed on it.' },
        { of: 2, says: 'She has chewed through your bootlace, slowly, looking you in the eye. The mother has seen it. It seems to be a sort of signature.' },
        { of: 3, says: 'She walks beside you. If you stop, she stops. If you turn round, she is just looking at a flower.' },
        { of: 5, says: 'She has laid her chin over your shoulder and all her weight on top of it. You stand there until the evening. “Well,” says Granny Eji as she goes by, “now you are not a person any more. Now you are something to lean on.”' },
      ],
      does: { feed: 'She takes it out of your hand with her upper lip, a blade at a time. It takes as long as it takes.', groom: 'You brush out half of the winter. The birds have been waiting for it, and carry it off.', sit: 'You sit down in the straw. After a while there is a warm wind down your neck, and it smells of milk.' },
      gives: [{ of: 3, gain: { skill: 'beastTaming' } }],
    }],
    ladders: [{
      id: `${TENTS}.belts`, place: TENTS, name: 'Belts, all round the camp',
      says: 'In this camp anybody may take hold of anybody’s belt, if both of them have put down what they were carrying. They have an order among themselves. It was never written down, and all eighty know it. “You begin with the cook’s boy,” says Muren. “He is very keen.”',
      rungs: [
        { name: 'The cook’s boy', who: 'Nine, and in a hurry', edge: 0.7, right: 'guard', tell: 'He has both your knees already, and is shoving with his head like a calf at a pail. He has put everything that he has into it.', wins: 'You stand there. After a time he is sitting on your foot, and is out of breath, and very happy.', loses: 'You wanted to do something clever, and there was a knee missing. He has gone to tell the cook.' },
        { name: 'Bato the smith', who: 'He shoes three hundred horses', edge: 0.9, right: 'speed', tell: 'He sets one foot, and thinks. He sets the other. You can see that when he has finished setting them no power on earth will move him.', wins: 'You had him while he still had one foot in the air. “That is not fair,” says Bato, with deep admiration.', loses: 'He has finished setting his feet. It is like pulling at a hill, and then the hill comes along.' },
        { name: 'Muren', who: 'He also knits', edge: 1.0, right: 'patience', tell: 'He is smiling, and hanging in your belt like wet washing. Nothing at all is happening. He is waiting for you to be polite and begin.', wins: 'You were not polite. In the end he scratched his nose. He is still laughing about it on the ground.', loses: 'You began. You look at the sky. “Everybody does,” says Muren, and knits a row while you get up.', gives: { body: true } },
        { name: 'Old Sorghan', who: 'He is seventy, and all sinew', edge: 1.1, right: 'force', tell: 'He dances. He pulls on the left and pushes on the right and stamps, and makes eyes at the widow in the third row. There is not much of him behind it.', wins: 'You simply go through the dance as through a curtain. He lies on his back and blows the widow a kiss.', loses: 'You were watching his feet, as he had wished. Now you are watching them from below.' },
        { name: 'Muren’s mother', who: 'She makes the cheese', edge: 1.2, right: 'speed', tell: 'She rolls up her sleeves, one after the other, and folds them, and pats them flat. When she has done, nobody has ever yet been able to help you.', wins: 'She had one sleeve still to do. She lies in the grass with her mouth open. Then she starts to laugh, and it goes round the whole camp.', loses: 'She has set you down on the cheese table. She asks whether you are getting enough to eat.', gives: { item: 'honey_cake' } },
        { name: 'The champion', who: 'She is as high as your elbow', edge: 1.3, right: 'patience', tell: 'She is not doing anything. She is not going to do anything. She is very much here, and is looking at your collarbone, and she has got all day.', wins: 'The sun has moved round by a hand. Then she shifted one foot, by the width of a finger, and that was all that there was, and you were there. “Oh,” says the champion. “You waited.”', loses: 'You have only thought of pushing. You are on your back. “You leaned,” she says kindly. “In your head.”', gives: { insight: 'strength' } },
      ],
      top: 'They have given you a tent peg with your name burnt into it. Wherever the camp stands, it is knocked in first, beside the great tent. There is nothing tied to it. “It is so that we know where you would be,” says the chief.',
    }],
    contests: [{
      id: `${TENTS}.day`, place: TENTS, name: 'Wrestling day', on: { event: 'wrestlingDay' }, by: { ladder: `${TENTS}.belts` },
      says: 'Six people, one rope on the ground, and three falls. Before each fall you may choose how you go in. Whoever wins dances the eagle, and whoever loses does the milking. There are a great many cows, and they have been told.',
      turns: [
        { says: 'The grass is wet still, and the first of them has a new belt, stiff as a board.', options: [
          { id: 'low', label: 'Take hold low, under the belt', by: 12, says: 'The belt does not give. He does. It was a very handsome belt.' },
          { id: 'high', label: 'Take hold high, as one ought', by: 4, says: 'It is correct. The old men nod. Your hands slide off, correctly.' },
          { id: 'run', label: 'Go at him with a run', by: -5, says: 'It is wet. You go past him, sitting down, quite fast.' },
        ] },
        { says: 'The second one sings to himself. It is a slow song, and he pulls at the end of every line.', options: [
          { id: 'sing', label: 'Sing along', by: 14, says: 'You come in on the last word, together. He had never before been pulled on his own beat.' },
          { id: 'pull', label: 'Pull in the middle of a line', by: 7, says: 'He loses his place in the song. He is annoyed about it for the rest of the afternoon.' },
          { id: 'wait', label: 'Wait until the song is over', by: 0, says: 'It has forty verses.' },
        ] },
        { says: 'At the third fall the wind has got up, and the sun is low, right behind the rope.', options: [
          { id: 'sun', label: 'Walk round until the sun is behind you', by: 12, says: 'You go round in a half circle, as if you were thinking. Muren’s mother says “Aha.”' },
          { id: 'eyes', label: 'Shut your eyes and go by the belt', by: 9, says: 'It is all in the hands anyway. Somebody in the crowd shuts theirs as well, to see what it is like.' },
          { id: 'bow', label: 'Bow first', by: 2, says: 'He bows too. It is very nice. Nothing has changed.' },
        ] },
      ],
      rivals: [
        { name: 'The cook’s boy', strength: 15, says: 'He is out in the first round every time. He takes the pail as if it were a prize.' },
        { name: 'A salt trader from the west', strength: 35, says: 'He was only passing. He has been told that it is a sort of greeting.' },
        { name: 'Bato the smith', strength: 52, says: 'He has set his feet since breakfast.' },
        { name: 'Muren', strength: 68, says: 'He has a new belt on. It is striped.' },
        { name: 'The champion', strength: 90, says: 'She has brought her horse, so that it can watch.' },
      ],
      gives: { item: 'roast_beast_meat' },
      won: 'You dance the eagle. By now you know what the elbows do. The champion holds your coat, and all eighty of them sing, and somewhere behind the tents a great many cows are being milked by somebody else.',
      placed: 'You have thrown some and been thrown by some. You may sit with the people who only have to carry the pails.',
      last: 'The cows are waiting. The first one looks round at you. A child shows you which end. By the evening you do it quite nicely, and three people tell you so.',
    }],
    inns: [{
      id: `${TENTS}.felt`, place: TENTS, name: 'A bed in the grass',
      rooms: [
        { id: 'edge', name: 'By the door flap', says: 'This is where a guest lies the first time. It is draughty, and one is stepped over. One hears who comes in late, and one is expected not to mention it.', price: 1 },
        { id: 'wall', name: 'Along the wall, between two uncles', says: 'It is warm on both sides. One uncle snores in, and the other snores out. If you lie awake you can hear the wind going round the tent, looking for the way in.', price: 1, when: [{ standing: 2 }] },
        { id: 'own', name: 'A small tent of your own', says: 'It has a hearth as large as a hat, and one rug. A child has been put outside to see that nobody disturbs you. The child asks through the felt, every so often, whether you are being disturbed.', price: 3, quiet: true, when: [{ standing: 3 }] },
      ],
      book: [
        'They do not write. There is a string with knots in it. “That one is a man who sold needles,” says the chief’s uncle. “He cried in his sleep. We gave him a dog.”',
        '“This knot is a double one. They came as one and left as two.”',
        '“This is a tax collector. You see how small it is? And then the next year, here, that is the same man. We used the good string.”',
        '“That one we do not know. It was dark, and he went before it was light, and all the pots had been washed.”',
        '“And this long bit with nothing in it was the white winter,” says the uncle. He runs it through his fingers without stopping, and then goes back and does it again, slowly.',
      ],
    }],
    makers: [{
      id: `${TENTS}.wool`, place: TENTS, who: 'taya', name: 'The milk and felt tent',
      says: 'There is wool up to the knees, and hot water, and five women are walking up and down on it and singing. “You bring the hides and I shall bring the feet,” says Taya.',
      makes: [
        { what: 'twisted_rope', n: 4, uses: [['wolf_pelt', 1], ['lake_reed', 4]], hours: 1 },
        { what: 'furn_cushion', n: 1, uses: [['rabbit_fur', 6], ['spirit_thread', 1]], hours: 5 },
        { what: 'leather_nine_whip', n: 1, uses: [['wolf_pelt', 4], ['fate_thread', 2]], hours: 5 },
        { what: 'beast_hide_robe', n: 1, uses: [['wolf_pelt', 6], ['spirit_thread', 2]], hours: 12, bond: 1 },
      ],
      done: 'It has been trodden by five women through all forty verses. Water runs off it, and so does wind. It smells of the song.',
    }],
    rides: [{
      id: `${TENTS}.wagon`, place: TENTS, name: 'On the felt wagon', by: 'cart', fare: 1, hours: [7, 18],
      says: 'Two wheels as high as a man, an ox, and a hill of felt. One climbs up at the back and sinks in. The ox knows the way. Taya only sits in front so that it does not feel alone.',
      stops: [{ place: COUNT, name: 'To the seven rings' }, { place: MERE, name: 'To market at Reedmere' }, { place: GROVE, name: 'To where the wood is standing', when: [did(`${GROVE}.ribbon`)], shut: '“To the wood? It has not been introduced to you,” says Taya. “Go and tie something to it first.”' }],
      talk: [
        '“That is a lark,” says Taya. “That is also a lark. When it stops being larks, I shall tell you.”',
        'The ox stops. There is a nest in the wheel track. It thinks it over, and goes round.',
        '“My sister lives in a house,” Taya says, as one speaks of an illness. “It is always in the same place.”',
        'You have gone to sleep in the felt. When you wake there is a sheep beside you. Nobody can say where it got on.',
        '“They say that we wander,” says Taya. “I have never in my life been anywhere new. It is a very large house, that is all, and we go from room to room.”',
      ],
    }],
    tasks: [{
      id: `${TENTS}.drive`, title: 'Bring them in', land: L, again: true, when: { hours: [6, 19], done: [`${TENTS}.guest`] },
      asks: ['Three hundred horses are out on the grass, and want to be here by evening. “You do not chase them,” says the chief. “You go where they would rather not be. Then they will be where you want them. Muren’s mother does it with a wooden spoon.” She points out the eight places.'],
      course: { by: 'time', tiers: [{ name: 'They came, mostly', within: 90 }, { name: 'All of them', within: 60, gives: { item: 'beast_feed' } }, { name: 'Before the milk boils', within: 42, gives: { body: true } }, { name: 'With a wooden spoon', within: 30 }] },
      parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'spur' }, at('grey', 'The old grey mare looks at you. You step to the left. She sighs, and goes, and so do eighty behind her.'), { id: 'gully' }, { id: 'stream' }, at('colts', 'Four young ones have seen that it is a game. You turn your back on them. They cannot bear it.'), { id: 'rise' }, { id: 'dogs' }, { id: 'pen' }] }],
      end: 'The last one goes in and turns round, as if it had been its own idea. Somebody drops the bar.',
    }],
  },

  // ---- 339. The Herder's Count
  {
    id: COUNT,
    topics: [{ id: `${COUNT}.years`, place: COUNT, name: 'How to read a year from its stone', says: 'The size is the foals. The lean is the wind that winter. The side that is rubbed smooth is where the herd came by, and so one knows where the grass was.' }],
    things: {
      rings: { offers: [`${COUNT}.road`], works: [{ is: 'judge', eye: `${COUNT}.stones` }] },
      seat: { works: [{ is: 'dwell', ground: `${COUNT}.middle`, when: [did(`${COUNT}.missing`)] }] },
    },
    newThings: [
      {
        id: 'notches', by: 'rings', name: 'Notches at the foot of a stone', use: 'Count them', hidden: { until: [did(`${COUNT}.missing`)] },
        text: [
          { says: ['There are strokes along the foot, some long and some short, and here and there one lies on its side. Whoever cut them was keeping an account of something. It is not the number of the horses. You have tried.'] },
          { says: ['Knots and notches, the old merchants’ way: a long one for ten, a short one for one, and a lying one for what is owed. So three hundred and six came through, and eleven are owed.', 'You wonder to whom. Then you see that behind every lying stroke a very small horse has been scratched. They are the ones who did not come back.'], when: [{ knows: 'redDust:ironAbacusHall.count' }] },
        ],
      },
      {
        id: 'limping', by: 'edge', name: 'A stone with a groove in it', use: 'Look at the groove', hidden: { until: [did(`${COUNT}.road`)] },
        text: [
          { says: ['It is a long shallow groove at the height of a horse’s shoulder, and it is on this stone only. Something leaned here, every year, for a good many years.'] },
          { says: ['Something leaned here. The ears go before the legs do, you have learned that, and at the height of the ears the stone has been rubbed too, on one side, quite lightly. She was tired, and she put her head here, and the whole herd waited.', 'After the thirtieth ring of rain the groove leaves off. The stone for that year is large all the same.'], when: [{ knows: 'willowmere:hoofmarshStud.gaits' }] },
        ],
      },
    ],
    eyes: [{
      id: `${COUNT}.stones`, place: COUNT, name: 'What sort of year was it?', skill: 'divination',
      says: 'There are a hundred and forty, and there is nobody here to ask. But they were set by people who wanted to be understood. Go up to one of them, and say what sort of year it was.',
      answers: [{ id: 'good', label: 'A good year' }, { id: 'dry', label: 'A dry year' }, { id: 'white', label: 'A white winter' }, { id: 'moved', label: 'They went another way' }],
      lots: [
        { id: 'tall', says: 'It is as high as your chest and set a little crooked. Round the foot lie the crumbs of several other stones, that were used to wedge it.', right: 'good', why: 'It was too big for them, and they were laughing. Nobody wedges a stone so badly who is sad.' },
        { id: 'north', says: 'It is of a middling size, and leans to the south like somebody with his back to a door. There is no lichen at all on the north side.', right: 'white', why: 'The wind that winter came from the north and did not stop. The stone still has its back to it.' },
        { id: 'cracks', says: 'It is flat and pale. It is not from the stream bed, like the rest. It is a piece of the stream bed itself, with cracks in it like a plate.', right: 'dry', why: 'They could walk about on the bottom of the stream, and they took a piece of it.' },
        { id: 'shell', says: 'A round one. Somebody has pressed a sea shell into the earth before it, and there is another behind.', right: 'moved', why: 'There are no shells here. They had gone the whole way along the shore that year.' },
        { id: 'twins', says: 'Two stones, side by side, where there should be one. They touch at the shoulder.', right: 'good', why: 'There were twins that year. It happens once in a lifetime, and they did not care about the count.' },
        { id: 'small', says: 'It is as small as a fist. It has been rubbed with fat, and there is a scrap of felt under it.', right: 'white', why: 'One wraps up what is cold. There were very few of them left, and they were kept in the tents.' },
        { id: 'east', says: 'All the stones near it are rubbed smooth on the west side. This one is smooth on the east.', right: 'moved', why: 'The herd came past from the other side. It was the year in which the river had changed its bed.' },
        { id: 'root', says: 'It has a hole in it, and in the hole is a very old bit of root, as long as a finger, with toothmarks.', right: 'dry', why: 'There was no grass, and they dug. The teeth are not a horse’s.' },
        { id: 'flowers', says: 'It is broad and low, with a hollow in the top. In the hollow stands rainwater, and there are petals in it, and they are from this week.', right: 'good', why: 'It was a year in which a great many people got married. They still come by.' },
        { id: 'black', says: 'The stone is an ordinary one, but the earth round it is black and as soft as cake, and it was brought here in something.', right: 'moved', why: 'That is earth from where the walking wood has stood. They had camped behind it that year.' },
        { id: 'fire', says: 'It is black on one side. The stones on the left and right of it are black as well, but only at the edge.', right: 'dry', why: 'The grass burned. It came up as far as this stone, which must have been the newest, and stopped.' },
        { id: 'late', says: 'It stands a hand’s breadth out of the ring, on the outside. The earth under it is full of small stones, as if the ground had been as hard as iron.', right: 'white', why: 'They could not dig. It was late in the spring, and still frozen a foot deep.' },
      ],
      ranks: ['Can tell a stone from a year', 'Reads by the smooth side', 'Has been asked by the tents'],
      gives: [{ topic: `${COUNT}.years` }, { karma: 1 }],
    }],
    grounds: [{
      id: `${COUNT}.middle`, place: COUNT, name: 'In the middle of all the years', dao: 'time', kind: 'dao',
      says: 'You sit on the first year. All the others stand round you and look inward, as old people do when a child is going to recite.',
      depths: [
        { name: 'One round', hint: 'Sit down, and look along the first ring.', minutes: 4, says: 'You go round with your eyes, a stone to a breath. At the end you are back where you began, and it is not the same place. Something had been going on there meanwhile.' },
        { name: 'The gap', when: [did(`${COUNT}.turn`)], hint: 'Your eye always stops at the gap. You ought to see for once what comes through it, on the right morning.', minutes: 8, says: 'You had been counting what is there. Now you count the one that is not, and it is the longest of all of them. It took a whole year, and nobody has a stone for it, and it was a year all the same.' },
        { name: 'The outside', when: [did(`${COUNT}.stone`)], hint: 'The outermost ring is still open, and none of it is yours yet.', minutes: 12, says: 'There is one out there that you set yourself. From here it is as small as the others. It is a great comfort. You had thought that this year was going to be much larger than the rest.' },
        { name: 'The herd', when: [{ realm: 6 }], hint: 'You see stones. You are not yet far enough along to see what went by between them.', minutes: 18, says: 'They come through at a walk. The first ones have been dead for a hundred years, and the last are not yet born, and a foal in the middle stops to look at you. It has got Presently’s ears.' },
      ],
    }],
    tasks: [{
      id: `${COUNT}.road`, title: 'Where the smooth side is', land: L, gives: { topic: `${COUNT}.years` }, when: { done: [`${COUNT}.missing`] },
      asks: ['On each stone one side is smoother than the rest. That is the side on which three hundred horses have squeezed by, scratching themselves. Granny Eji says that nobody ever remembers which way they went. But it is written all over the stones, in wool.'],
      parts: [
        { is: 'marks', says: 'Feel for the smooth side, at one stone in each of four places.', marks: [
          at('west', 'It is smooth towards the river. In the cracks are reed seeds. They came up from there with wet feet.'),
          at('inner', 'It is smooth all round. So here they stood for some days, and were bored.'),
          at('uphill', 'It is smooth towards the rise. There is black earth trodden into the foot of it.'),
          at('seaward', 'It is smooth on the side of the sea, and it tastes of salt. You do not know why you had to find that out with your tongue.'),
        ] },
        { is: 'solve', says: 'So that is one whole year. In what order did they go?', right: ['river', 'stones', 'black', 'sea'], wrong: 'Then they would have had to eat the grass before it had grown. You go back to the reed seeds.', turns: [{ id: 'sea', label: 'To the salt grass' }, { id: 'black', label: 'To the black earth' }, { id: 'river', label: 'To the river' }, { id: 'stones', label: 'To the stones' }] },
      ],
      end: 'It is the same round that the tents make now. Nobody ever decided on it. The first six horses went that way, and people walked along behind them to see what would happen.',
    }],
  },

  // ---- 340. Broken Oath Cove
  {
    id: COVE,
    people: {
      quan: {
        offers: [`${COVE}.barrels`],
        works: [{ is: 'rooms', inn: `${COVE}.hulk` }],
        asks: [{ id: 'rules', ask: 'Ask what the rules of the harbour are', says: '“One lantern: come in,” says Fat Quan. “Two: go round once more, we are tidying up. Three: we are a fishing village and have never seen you before. If it is dark, I have gone to bed, and you may do what you like, as long as it is quiet.”' }],
      },
      lou: {
        works: [{ is: 'care', beast: `${COVE}.parrot`, label: 'Talk to the parrot' }],
        lines: [{ says: 'I went out and laid my hand on it. It is a very fine rock. I wept a little. Ban held the boat.', when: [did(`${COVE}.rock`)] }],
        asks: [{ id: 'temple', ask: 'Ask how he came by the parrot', says: '“It was in the hold,” says Captain Lou, “with a very small bag. It had left of its own accord. It says ‘Bless you’ at the wrong moments. I once had to give back a whole cargo of tea.”' }],
      },
      ban: { offers: [`${COVE}.run`], lines: [{ says: 'I have had to strike out eleven years of accounts. ‘Rock, imaginary, damages.’ It is the largest sum that I have ever lost, and I slept like a stone.', when: [did(`${COVE}.rock`)] }] },
      mei: {
        offers: [`${COVE}.rock`],
        works: [{ is: 'ride', line: `${COVE}.ship` }, { is: 'gift', likes: ['boat_lantern', 'old_map_fragment', 'wine_plum_three', 'smoked_perch'], says: 'She turns it round once, and it is already gone up her sleeve. “Now I shall have to be civil to you,” says Captain Mei. “It is all right. I have been practising on the parrot.”' }],
        lines: [{ says: 'Twenty years I have been right, and nobody to be right with. It turns out that being right is not at all interesting. I am going fishing with Ban.', when: [did(`${COVE}.rock`)] }],
      },
    },
    newPeople: [{
      id: 'needle', by: 'lookout', name: 'Sail Mistress Needle', who: 'She sews for all three ships, and has never told one about another.', look: 'washerwoman', hours: [8, 21], works: [{ is: 'order', maker: `${COVE}.sails` }, { is: 'supply', house: `${COVE}.store` }, { is: 'craft', craft: 'boats' }],
      lines: [
        { says: 'Mind the hem. That is the big one’s. No, I am not going to say which big one.' },
        { says: 'They have each asked me to sew them a flag that frightens the other two. I have sewn three rabbits. So far nobody has compared.', when: [days('needle', 2)] },
        { says: 'One sail! They have ordered one sail. I have had to ask how large a thing is when it is for three.', when: [did(`${COVE}.rock`), chose(`${COVE}.oath`, 'truth')] },
      ],
    }],
    newThings: [
      {
        id: 'stack', by: 'sign', name: 'A stack of honest barrels', use: 'Knock on them', offers: [`${COVE}.barrels`],
        text: [{ says: ['HERRING. HERRING. HERRING. NOT HERRING, and then that has been painted over, with HERRING.', 'Everything that has ever been stolen on this coast stands about here for a week, until somebody has decided whose fault it was.'] }],
      },
      {
        id: 'rockThing', by: 'lookout', name: 'A black tooth in the water', use: 'Take a telescope', hidden: { until: [did(`${COVE}.rock`)] },
        text: [{ says: ['It stands up out of the sea for an hour at the lowest water, and then it is gone again. There is a bucket on it, upside down, with a flag in it. On the flag is a rabbit.', 'They row out in the evenings now, all three of them, and look at it.'] }],
      },
    ],
    beasts: [{
      id: `${COVE}.parrot`, place: COVE, name: 'The Abbot', kind: 'temple parrot', eats: ['spirit_rice', 'lotus_seed_cake', 'mountain_plum'], likes: 'mountain_plum',
      says: [
        { of: 0, says: '“HAVE YOU EATEN?” asks the parrot, and looks at your ear as if it were an answer.' },
        { of: 1, says: '“ONE SHOULD NOT,” says the parrot, very quietly, just as you are about to.' },
        { of: 2, says: 'It has walked along your arm, reading your sleeve. “AH,” it says. It will not say what about.' },
        { of: 4, says: 'It has laid its head against your jaw. “IT IS NOT YOUR FAULT,” says the parrot. You do not know what it means, and it does not either. You both stand there for some time.' },
      ],
      does: { feed: 'It takes it in one foot, and says grace. It says all of it.', sit: 'You both look out of the window. Three ships lie there, a ropes’ length apart, and none of them looks at the others.' },
    }],
    makers: [{
      id: `${COVE}.sails`, place: COVE, who: 'needle', name: 'The sail store',
      says: 'It is a long loft, full of other people’s canvas. She sits in the middle of it, like a spider with spectacles on. “I do not ask where you got it from,” says Needle. “I ask whether it has been washed.”',
      makes: [
        { what: 'twisted_rope', n: 5, uses: [['lake_reed', 8], ['pine_resin', 1]], hours: 1 },
        { what: 'hand_net', n: 1, uses: [['twisted_rope', 2], ['thin_cane', 2]], hours: 2 },
        { what: 'crab_pot', n: 2, uses: [['thin_cane', 8]], hours: 2 },
        { what: 'boat_sail', n: 1, uses: [['hemp_robe', 3], ['twisted_rope', 1]], hours: 8 },
        { what: 'silk_cord', n: 1, uses: [['spirit_thread', 2]], hours: 2, bond: 1 },
      ],
      done: 'She bites off the thread. In one corner, where nobody would look, there is a very small rabbit.',
    }],
    supplies: [{
      id: `${COVE}.store`, place: COVE, name: 'What a cove runs out of',
      says: 'One cannot very well order it from anywhere, being a secret harbour. So there is a list on the inside of a cupboard door. Under it stands: PAID FOR. It has been underlined, because people did not believe it.',
      wants: [
        { goods: [['boat_pitch', 8]], says: 'Pitch, for the Quarrel. She leaks on the side on which Captain Lou sleeps.' },
        { goods: [['steamed_spirit_rice', 5]], says: 'Tan Popo has her day off. That is the cook. The whole cove has been living on pudding since yesterday.' },
        { goods: [['wine_jar', 6]], says: 'Jars, empty ones. The full ones are not the difficulty here.' },
        { goods: [['minor_healing_pill', 3], ['hemp_robe', 3]], says: 'Something for a head, and clean shirts for afterwards. There was a discussion about the anchor.' },
        { goods: [['pine_soot_inkstick', 10]], says: 'Ink. Captain Ban has got as far as the spring of the year before last, and is out.' },
      ],
      ranks: ['Did not see anything', 'Has their own mug', 'A fourth chair'],
      thanks: ['“You were never here,” says Needle warmly. It is said to everybody, but she has put a hand on your arm.', 'There is a mug on the shelf with your name on it. It has been spelled wrongly on purpose, in case anybody should come and ask.', 'There were always three chairs at the good table, and nobody could ever sit down to talk, since there was no one in the middle. Now there is a fourth. You are not asked to say anything. You are only to sit on it.'],
    }],
    inns: [{
      id: `${COVE}.hulk`, place: COVE, name: 'Berths in the hulk',
      rooms: [
        { id: 'hammock', name: 'A hammock on the lower deck', says: 'Forty hammocks, and eleven people. They hang so that everybody swings the same way. If you turn over against it, you are asked to stop.', price: 1 },
        { id: 'cabin', name: 'The mate’s cabin', says: 'There is a door that shuts, and a porthole, and a drawer with somebody’s love letters in it. A note lies on top: “Please put them back in the right order.”', price: 3, quiet: true },
        { id: 'stern', name: 'The great stern cabin', says: 'It has seven windows and three beds. They were for the three of them, when it was one ship. The names are still over the beds. All three captains know exactly who sleeps here, and in which.', price: 8, quiet: true, when: [did(`${COVE}.oath`)] },
      ],
      book: [
        '“Name: none. From: nowhere. Purpose of visit: herring.” There are three hundred and twelve entries, and every one reads the same.',
        '“Name: none. From: nowhere. Purpose of visit: I should like to go home, but I have told them that I am dangerous.”',
        '“Bed good. Parrot good. Was blessed at three in the morning, and again at four.”',
        '“To whoever has my left boot: I have your right one. I shall be at the bar.” Under it, in another hand: “So shall I.”',
        '“Reedmere, both of us. We were quite well treated. The soup was salty. We only sign so that Mother can see that we could.”',
      ],
    }],
    rides: [{
      id: `${COVE}.ship`, place: COVE, name: 'Round the cape with Captain Mei', by: 'ship', fare: 2, sky: ['clear', 'mist', 'rain', 'dust', 'ash', 'motes', 'snow'],
      says: '“I am going out anyway,” says Captain Mei, “to not hit something.” She does not sail in a storm. That is not fear. It is that in a storm nobody would notice how well she does it.',
      stops: [{ place: DRUM, name: 'To the holes in the cliff' }, { place: OYSTER, name: 'To the oyster sisters, round the north' }, { place: MERE, name: 'To Reedmere, by daylight, waving', when: [did(`${COVE}.cells`)], shut: '“To Reedmere? With what face?” says Captain Mei. “There are two people of theirs in our cellar. One cannot go and buy reeds.”' }, { place: SHELL, name: 'To where there is nothing, without a lamp', when: [{ knows: 'thousandIsles:unlitSteps.dark' }], shut: '“There is nothing there,” says Captain Mei, rather quickly. “And if there were, one could only go in by ear, with every lamp out. There are seven rocks. Come back when you know what a rock sounds like.”' }],
      talk: [
        '“There,” says Captain Mei. You look. There is nothing there. “Precisely,” she says.',
        'She steers with one hip. With both hands she is peeling an egg.',
        '“In the Isles they have a flag for ‘Good morning’,” she says. “I ask you. As if one could not shout.”',
        'A gull settles on the tiller. She lets it stay. For as long as an egg takes, it is the gull that is steering.',
        'The wind drops. You lie there. “This is the part that they never put into the songs,” says Captain Mei. “It is most of it.”',
        '“Lou can sing,” she says suddenly. “You would not think it. Do not ask him to. Only, if he does, do not say anything.”',
      ],
    }],
    tasks: [
      {
        id: `${COVE}.barrels`, title: 'Not herring', land: L, again: true, pay: { itemId: 'smoked_perch' }, when: { hours: [10, 24] },
        asks: ['Six barrels stand on the slip, and all of them say HERRING. One of them has been stolen from somebody who would very much like to have it back, says Fat Quan, and is not going to say from whom. “I do not want to know what is in it. I only want to know which one, so that nobody eats it by mistake.”'],
        parts: [{ is: 'guess', says: 'You walk round them, and knock, and sniff. What is in the one that is not herring?', tries: 2, wrong: 'You open it a crack. “HERRING,” says the parrot, with great satisfaction.', among: [
          { id: 'tea', label: 'Tea', tell: 'It is much too light, and it rustles when you tip it. The cat, who is lying on all the others, has not been near it.' },
          { id: 'salt', label: 'Salt', tell: 'It is very heavy. There is a white bloom along the hoops, and the wood is as dry as a bone, though all the rest are dripping.' },
          { id: 'books', label: 'Books', tell: 'When you roll it, something with corners falls over inside, and then something else with corners.' },
          { id: 'wine', label: 'Wine', tell: 'It gurgles. Somebody has already been here, and has put in a plug that is a different colour from the rest.' },
          { id: 'person', label: 'Somebody', tell: 'You knock. There is a pause. Then from inside something knocks back, politely, the same number of times.' },
          { id: 'bell', label: 'A bell', tell: 'You knock on it, and it is a dull sound, like the others. But it does not stop. It goes on, very low, when you have taken your hand away.' },
        ] }],
        end: 'It is rolled away behind the sail store. “Now that,” says Fat Quan, “is going to be found tomorrow, on the beach, by a very surprised fisherman.” He winks. He is not good at it.',
        later: {
          asks: ['There are six more on the slip. HERRING, they all say. “They have been told to write something else for once,” says Fat Quan. “It is a matter of principle with them.”'],
          ends: ['A very surprised fisherman has been arranged for. He is in the corner, practising.', 'It goes back tonight. Captain Ban writes it down under ‘Losses, voluntary’.', 'The cat has moved over on to it, now that it has been settled. She likes a barrel with a past.'],
        },
      },
      {
        id: `${COVE}.rock`, title: 'Whether there was a rock', land: L, when: { hours: [6, 20], done: [`${COVE}.oath`] },
        asks: ['“I changed course for a rock,” says Captain Mei. “In the night, and alone at the helm. In twenty years not one of them has gone out to look. I have never asked them to.” She lays a telescope on the bar. “I am not asking you either. It is low water in an hour.”'],
        parts: [
          { is: 'marks', says: 'Take the small boat, and look for it.', marks: [
            at('chart', 'In the hulk hangs the old chart, from when it was one ship. There is a pinhole in it, and no mark beside it. Somebody had pricked it in, and not dared to write it down.'),
            at('gulls', 'Out in the bay five gulls are standing in the water. They are standing. The nearest land is under their feet.'),
            at('wreck', 'Down in the green beside it lies a ship, on her side. She is not one of theirs. She is of the same length, and somebody had not turned the helm.'),
            at('anchor', 'And there is the anchor chain, jammed in a crack, with a cut end. So Ban had to sell an anchor that was lying here, and had told nobody. That will have been the expenses.'),
          ] },
          { is: 'solve', says: 'Now they are all three sitting on the edge of the slip, and swinging their feet. Tell it from the start.', right: ['night', 'turn', 'chain', 'weep', 'silent'], wrong: '“No,” say all three captains together, and are so startled by it that they look at each other.', turns: [
            { id: 'weep', label: 'Lou sees the wreck, and weeps' }, { id: 'silent', label: 'Nobody says why' }, { id: 'turn', label: 'Mei throws the helm over' }, { id: 'night', label: 'A black night, and no lamp out' }, { id: 'chain', label: 'The anchor catches, and Ban cuts it' },
          ] },
        ],
        end: 'So none of them had broken anything. They had each saved the ship, one after another, and been too ashamed of how. “Well, I am damned,” says Captain Ban. “BLESS YOU,” says the parrot, and for once it is exactly right.',
      },
      {
        id: `${COVE}.run`, title: 'A parcel for the light', land: L, again: true, order: {}, when: { hours: [9, 20], done: [`${COVE}.dice`] },
        asks: ['“This is not smuggling,” says Captain Ban. “It is oil for the lighthouse at Cordhaven. They have a light, and no sea, and no money for oil. If it were ever to go out, I should have to work out where I was by myself.” She has written on it GREASE, in case anybody should think well of her.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'parcel', marks: [{ id: 'path' }, at('keeper', '“Grease,” reads Harbour Master Tuo. He sniffs at it. “Lamp oil, the best. Every month, and never a name.” He salutes the sea, in the direction in which he has been told that it is.')], spoilt: { shown: 'Somebody asked you what that was, and you told him. Now he is telling you what he would have to do for it to be forgotten. You go back and get another parcel.' } }],
        end: 'Far out that night a ship goes by, close-hauled, without a light. On her stern somebody lifts a hat.',
        later: { asks: ['Captain Ban has another one. This time she has written LARD on it.'], ends: ['“Lard,” reads Harbour Master Tuo, and salutes.', 'He has given you a receipt. It is made out to “A Friend of Navigation”. Captain Ban puts it in the wrong drawer, and you see that there are thirty in there.'] },
      },
    ],
  },

  // ---- 341. The Drum Holes
  {
    id: DRUM,
    topics: [{ id: `${DRUM}.drums`, place: DRUM, name: 'The four calls of the drum holes', says: 'Two slow is water. Three quick is weather. One, and then nothing, is a stranger. Four, and the last one long, is supper.' }],
    things: {
      ledge: { works: [{ is: 'dwell', ground: `${DRUM}.note`, when: [did(`${DRUM}.calls`)] }] },
      mouth: { offers: [`${DRUM}.through`], works: [{ is: 'records', courses: [`${DRUM}.through`] }], text: [{ says: ['Boom, says the rock. You know which of the five that was. It is like hearing somebody on the stairs, and knowing who it is.'], when: [{ course: `${DRUM}.through`, tier: 2 }] }] },
    },
    newThings: [
      { id: 'cave1', by: 'mouth', name: 'The first cave, that knocks', use: 'Look at the pool', hidden: { until: [did(`${DRUM}.beat`)] }, text: [{ says: ['In the middle of the floor is a pool as big as a table. Each time that the sea hits the rock, rings start in it, but they start at the edge and run inward, and in the middle they meet and stand up, as high as a finger.'] }] },
      { id: 'cave2', by: 'mouth', name: 'The second cave, that shakes sand', use: 'Look at the flat stone', offers: [`${DRUM}.sand`], hidden: { until: [did(`${DRUM}.beat`)] }, text: [
        { says: ['There is a slab, propped up on three others like a table. On it lies fine dry sand. When the rock sounds, the sand hops, and lies down again, and it has made a pattern. It is a different one each time, and always as neat as embroidery.', 'Somebody has set that slab there. And beside it is a hollow for a child to sit in.'] },
        { says: ['The sand hops, and lies down in lines. You can read it now without having to listen: two bars, three darts, one dot, four with a tail. Anybody could who had never heard a sound in his life. It may be that this was the whole idea.'], when: [{ knows: `${DRUM}.drums` }] },
      ] },
      { id: 'cave3', by: 'hoard', name: 'The third cave, that hums', use: 'Hum back', hidden: { until: [did(`${DRUM}.beat`)] }, text: [{ says: ['It is narrow and high. It has one note, very low. If you hit the same one the wall takes it off you and holds it, and you can stop and breathe in, and it is still there.', 'From the roof hang little stalks of stone, as thin as straws. They tremble, all of them, but only at that one note.'] }] },
      { id: 'cave4', by: 'hands', name: 'The fourth cave, that answers', use: 'Say something', hidden: { until: [did(`${DRUM}.beat`)] }, text: [{ says: ['You say your name. It comes back, from the left, and a moment later from the right, and rather more kindly than you had said it.', 'On the wall, at the best place for it, is a red mouth, wide open. It is about as high as a six-year-old.'] }] },
      { id: 'cave5', by: 'ledge', name: 'The fifth cave, that is quiet', use: 'Hold your breath', offers: [`${DRUM}.calls`], hidden: { until: [did(`${DRUM}.beat`)] }, text: [
        { says: ['The sea goes past outside, and you see it do so, and there is nothing to be heard. Here all four of the others cancel each other out. Someone has lain here a good deal. There is a hollow, and in the hollow lies a skin, that is quite gone to powder.'] },
        { says: ['Nothing is to be heard. But if you lay your hand on the back wall, at one place it is not still. Behind it there is something else, and it is moving air.'], when: [{ depth: `${DRUM}.note`, of: 2 }] },
      ] },
      { id: 'sixth', by: 'ledge', name: 'The cave that is not counted', use: 'Hum the stone aside', hidden: { until: [{ depth: `${DRUM}.note`, of: 3 }] }, seat: 'It is dark, and dry, and round like the inside of an ear. If somebody were to tell you something here, you would never forget it.', text: [{ says: ['The slab at the back of the quiet cave will not move for a shoulder. It moves for a note, by itself, like a cat from a chair.', 'Behind it is a round room. All round the wall runs a row of painted people, sitting close together, and they have their mouths shut and their hands on the rock. In the middle is a drum skin, or the brown ring that one leaves. They did not beat it. They sat here and felt what the sea had to say.'] }] },
    ],
    grounds: [{
      id: `${DRUM}.note`, place: DRUM, name: 'One low note', dao: 'music', kind: 'body',
      says: 'It comes up through the ledge and into whatever you are sitting on. You can feel your own teeth, each for itself. It is not unpleasant. It is like being gone over by somebody who is looking for a loose plank.',
      depths: [
        { name: 'The bones', hint: 'Sit down, and unclench your teeth.', minutes: 4, says: 'The big ones answer first. You had not known that you had so many, or that they are strung so loosely.' },
        { name: 'The water', when: [{ realm: 4 }], hint: 'You are still holding on to yourself with both hands. You will have to be steadier before you can let that go.', minutes: 7, says: 'Then the rest. You are for the most part water, and water does as it is told. There are rings in you, running inward, and in the middle they meet and stand up.' },
        { name: 'The gap between', when: [{ course: `${DRUM}.through`, tier: 2 }], hint: 'You are always a little late for the seventh. Go through all five of the caves a few times, until your feet know it.', minutes: 10, says: 'It is not the six that beat that hold it together. It is the one that only comes in and looks round. You find it in your own breath, just at the top, where you had always hurried on.' },
        { name: 'The stone that hears', when: [{ realm: 7 }], hint: 'The whole cliff is listening for something, and it is not for you, not yet.', minutes: 15, says: 'You hum. The cliff takes it off you and holds it, and sends it out, and a good while later something answers from the high ground, very deep. It has been asleep up there on its side for a long time. It turns over.' },
      ],
    }],
    tasks: [
      {
        id: `${DRUM}.through`, title: 'Through all five', land: L, again: true, when: { done: [`${DRUM}.beat`] },
        asks: ['You have been through once, from hole to hole along the outside. Inside there is a way as well, from cave to cave, with the sea coming in through the floor. Go on the seventh. If you are not sure, wait for the next one. There is always a next one.'],
        course: { by: 'marks', tiers: [{ name: 'Got their feet wet', marks: 3 }, { name: 'Knows the seventh', marks: 6, gives: { body: true } }, { name: 'Dry to the knee', marks: 8 }, { name: 'The sea holds the door', marks: 10, gives: { item: 'glyph_well_1' } }] },
        parts: [{ is: 'marks', inOrder: true, marks: [
          { id: 'knock' }, { id: 'pool', after: 5, says: 'The rings in the pool stand up. That was the sixth. Now.' }, { id: 'sand', after: 5 }, { id: 'step', after: 5, says: 'The sand on the slab has jumped into four bars and a tail. You do not know yet what that means, but you are hungry.' }, { id: 'hum', after: 6 }, { id: 'narrow', after: 6, says: 'It gets narrow. The rock is humming on both sides, and you are what it is humming through.' }, { id: 'answer', after: 6 }, { id: 'mouth', after: 7, says: 'You have said “Now” aloud, and somebody has said it back. It was on the beat.' }, { id: 'stair', after: 7 }, { id: 'quiet', after: 7 },
        ], spoilt: { sank: 'It was the sixth. It takes you round the waist, quite gently, and carries you out by the way you came, and sets you down.' } }],
        end: 'It is quiet, all at once, as if somebody had shut a door. You stand there and drip.',
      },
      {
        id: `${DRUM}.sand`, title: 'What the sand says', land: L, again: true, pay: { itemId: 'lake_crab' }, when: { done: [`${DRUM}.calls`] },
        asks: ['The rock sounds. On the slab the sand hops, and lies down again. It is a call, and you need only read it. Out on the high ground somebody would be glad to know.'],
        parts: [{ is: 'guess', says: 'What has it drawn?', tries: 2, wrong: 'You wait, to see whether it comes true. It does not. The sand hops, and has drawn the same thing again, a little larger, as one speaks to the deaf.', among: [
          { id: 'water', label: 'Water', tell: 'Two long bars, side by side, with a good space between them. They are as calm as a pair of oars.' },
          { id: 'weather', label: 'Weather', tell: 'Three short darts, all at a slant. The last has not quite lain down yet.' },
          { id: 'stranger', label: 'A stranger', tell: 'One round dot, in the very middle. For the rest the slab is swept clean to the edges.' },
          { id: 'supper', label: 'Supper', tell: 'Four little heaps in a row, and from the fourth runs a tail, right to the edge of the stone, and round the corner.' },
        ] }],
        end: 'You hum it, on the one note, into the wall of the third cave. The cliff passes it on. After a time, a very long way off, a hunter’s dog begins to bark at the right moment.',
        later: { asks: ['The sand has hopped again. You have not even put down your bag.'], ends: ['You pass it on. A thin smoke goes up on the high ground. They have understood.', 'You pass it on. Something in the sea outside passes it on as well, deeper. You had not thought about who else might be listening.'] },
      },
      {
        id: `${DRUM}.calls`, title: 'Four calls', land: L, gives: { topic: `${DRUM}.drums` }, when: { done: [`${DRUM}.beat`] },
        asks: ['In the quiet cave somebody has scratched four small pictures into the wall, one below the other: a cup, a cloud, a man with no face, and a pot. Beside each there are strokes, some short and some long. This was where one learned it. It was explained here, where one could hear oneself speak.'],
        parts: [
          { is: 'marks', says: 'Go to the four loud caves, and see what the rock does with it.', marks: [
            at('one', 'In the first the pool stands up twice, slowly. On the rim is a scratched cup.'),
            at('two', 'In the second the sand jumps three times, quick, like rain on a lid. There is the cloud.'),
            at('three', 'In the third there is one note, and then nothing for so long that the hair rises on your neck. There is the man with no face.'),
            at('four', 'In the fourth comes one, two, three, and a long one that goes on and on, and comes back from both sides. There is the pot. There are a great many small hands round the pot.'),
          ] },
          { is: 'solve', says: 'Now you give the calls, by knocking, as they stand on the wall: cup, cloud, stranger, pot.', right: ['two', 'three', 'one', 'four'], wrong: 'You have told the whole coast that there is a stranger for supper. You begin again.', turns: [{ id: 'one', label: 'One, and then nothing' }, { id: 'two', label: 'Two, slowly' }, { id: 'three', label: 'Three, quickly' }, { id: 'four', label: 'Four, and the last one long' }] },
        ],
        end: 'From four sides it comes back to you, and it is right. Nobody has called supper here for four thousand years. You look round, in spite of yourself, to see who is coming.',
      },
    ],
  },

  // ---- 342. Shellback Strand
  {
    id: SHELL,
    things: {
      nests: { offers: [`${SHELL}.fence`], text: [
        { says: ['The sand is smooth, and there is nobody home. In the winter they are all out there somewhere, in the warm water, being as big as boats.'], when: [{ season: 'winter' }, did(`${SHELL}.watch`)] },
        { says: ['Round the dip stands a ring of reeds, knee high, all leaning outwards. There are fox prints as far as the reeds, and then a place where a fox has sat down and thought.'], when: [did(`${SHELL}.fence`)] },
      ] },
      tracks: { offers: [`${SHELL}.turned`] },
      ledge: { works: [{ is: 'dwell', ground: `${SHELL}.dark`, when: [did(`${SHELL}.watch`)] }] },
    },
    newThings: [
      {
        id: 'oldOne', by: 'plate', name: 'The old one', use: 'Sit down near her', works: [{ is: 'care', beast: `${SHELL}.oldOne` }], hidden: { until: [did(`${SHELL}.turned`)], hint: 'There is a boulder here with weed on it. You have the feeling that yesterday it was further to the left.' },
        text: [{ says: ['She lies where the last wave reaches, and lets it come and go. Her back is as high as your chest. In the forty-first ring is the mark of a harpoon.', 'She has got one eye open. It is black, and very old, and wet. It is only salt.'] }],
      },
      {
        id: 'scratch', by: 'ledge', name: 'Strokes on the rock', use: 'Read them', offers: [`${SHELL}.secret`],
        text: [
          { says: ['Beside the ring for the lantern there are strokes in the rock, in bundles of ten, a hand to a bundle. The oldest hand has pressed very hard. Every row ends with a small round thing with four feet.', 'So somebody has counted them, every year. And they say in Cordhaven that there is nothing here.'] },
          { says: ['The rows go back for ninety years. Under the last one you have put this year’s: sixty-one, and a small round thing with four feet. Yours looks like a bun. Theirs look like buns as well.'], when: [did(`${SHELL}.secret`)] },
        ],
      },
    ],
    changed: [{ id: 'reedRing', when: [did(`${SHELL}.fence`)], model: 'fenceBamboo', by: 'nests' }],
    beasts: [{
      id: `${SHELL}.oldOne`, place: SHELL, name: 'The old one', kind: 'shellback', eats: ['dew_lotus', 'lake_reed', 'lake_crab'], likes: 'dew_lotus',
      says: [
        { of: 0, says: 'She breathes out. After a time, when you had given up, she breathes in.' },
        { of: 1, says: 'She has shut the eye on your side. It does not mean that she is asleep. It means that she need not look.' },
        { of: 2, says: 'You have scraped the weed from the harpoon mark. It has healed over long ago. She lets you keep your hand on it.' },
        { of: 3, says: 'She has moved up the beach by one length, and in the sand where she lay is a hollow, and it is dry, and out of the wind. She looks at the hollow.' },
        { of: 5, says: 'She goes out before it is light. At the edge she stops, and lies there with the water going round her, as people stand about in a doorway. You go in as far as your knees. Then she is not heavy any more, and is gone, like a thought that somebody has finished.' },
      ],
      does: { feed: 'Her mouth opens like an old drawer. She takes it, and shuts it, and that was supper.', groom: 'You scrape, and she leans into it. You have never been leaned on by so much.', sit: 'Wave. Wave. You have the same breath after a while, four to the hour.' },
      gives: [{ of: 3, gain: { karma: 1 } }],
    }],
    grounds: [{
      id: `${SHELL}.dark`, place: SHELL, name: 'On the ledge, unlit', dao: 'moon', kind: 'sense',
      says: 'You hang up the lantern and do not light it. At first there is only black, and a noise. It takes longer than one thinks before the noise has a beach in it.',
      depths: [
        { name: 'Black', hint: 'Lie down, and leave the lantern alone.', minutes: 5, says: 'There is dark, and there is darker. The darker has edges. One of the edges has just breathed.' },
        { name: 'Grey', when: [did(`${SHELL}.hatch`)], hint: 'You keep looking for something large. Perhaps you should first have held one of the small ones.', minutes: 8, says: 'The sand gives a light of its own, very little. Against it every track is a line of ink. You read who came, and who thought better of it, and who has been here before.' },
        { name: 'The pull', when: [{ realm: 5 }], hint: 'Something is drawing at the water, and at them. You are not still enough yet to feel it draw at you.', minutes: 12, says: 'There is no moon to be seen, and you know where she is. It is as when somebody looks at the back of your head. All of them out there know it, and the sea does, and now that you come to think of it your own blood does too.' },
      ],
    }],
    tasks: [
      {
        id: `${SHELL}.turned`, title: 'On her back', land: L, when: { hours: [20, 5], done: [`${SHELL}.watch`] },
        asks: ['One of the rocks is waving its feet. She has come up over the big stones, and one of them rolled, and there she lies like a dish. The tide has turned already. She is as heavy as a wagon and is looking at you upside down, with no great hope.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'plank', marks: [
          at('plank', 'There is a plank in the tide line. It says CORDHAVEN on it, and it is as good as new.'), at('wedge', 'You push it in under the rim, at the side where the sand is soft. She draws in all four feet. She has understood that before you did.'), { id: 'wave', after: 12, says: 'You wait for a wave. It gets in under her, and she is lighter by half, and you lean.' }, at('over', 'She comes over like a door in the wind. You are lying in the water. Something breathes out, long and warm and fishy, all over your face.'),
        ], spoilt: { lit: 'There was a light up on the cliff, and it was yours. She has drawn in her head, and will not help you. You wait until it is quite dark again.' } }],
        end: 'She does not go. She lies there where the wave just reaches, and has got one eye on you. It is the one with the ring round it, and it is older than Cordhaven.',
      },
      {
        id: `${SHELL}.fence`, title: 'Fox, crab and boot', land: L, when: { done: [`${SHELL}.watch`] },
        asks: ['There are prints round the nests: a fox, eleven crabs, and one boot. The boot was yours. Whatever is under that sand will have to lie there for another fifty days, and it is no thicker than an eggshell. It is an eggshell.'],
        parts: [
          { is: 'give', says: 'Something to stick in the sand.', gives: [[{ itemId: 'lake_reed', qty: 12 }], [{ itemId: 'thin_cane', qty: 12 }]] },
          { is: 'marks', says: 'Four nests. Leaning outwards, so that they can get out and nobody can get in.', holding: 'reeds', marks: [{ id: 'nestA' }, at('nestB', 'You lay your ear to it. They are whispering. They stop, and then one goes on.'), { id: 'nestC' }, at('nestD', 'This one is above the wrack line. She knew exactly how high it would come. You had been about to correct her.')] },
        ],
        end: 'In the evening the fox comes. He walks all round it. Then he sits down and looks out to sea, as though that had been what he came for.',
      },
      {
        id: `${SHELL}.secret`, title: 'There is nothing there', land: L, when: { done: [`${SHELL}.watch`] },
        asks: ['Somebody has counted them here for ninety years, and carved it in the rock. In Cordhaven everybody says at once that there is nothing at Shellback Strand, and they all say it in the same words. You have begun to wonder who taught them the words.'],
        parts: [
          { is: 'marks', says: 'Ask three of them in Cordhaven.', marks: [
            at('baker', '“There is nothing there,” says the baker. He bakes something small and round with four feet. “Those are buns,” he says.'),
            at('child', '“There is nothing there,” says a child, “and it is SIXTY.” Somebody calls it indoors.'),
            at('tuo', '“There was a ship once,” says Harbour Master Tuo. “It wanted shell. My grandfather told them that there was nothing here, no beach and no harbour, and they put about. So it never came into the book.”'),
          ] },
          { is: 'choose', says: 'He is looking at you with his cap in his hand. “You will be asked,” he says. “Everybody is, some day.”', options: [
            { id: 'nothing', label: '“There is nothing there”', says: '“Word for word,” says Harbour Master Tuo, and puts his cap on again. The baker has come out with a tray. You may take a bun. It has four feet.' },
            { id: 'sixtyone', label: '“Sixty-one, this year”', says: 'He writes it on the inside of his cuff. His hand shakes. “My grandfather had fourteen,” he says. Then he remembers himself. “There is nothing there,” says Harbour Master Tuo, and blows his nose.' },
          ] },
        ],
        end: 'So they do have a harbour. It lies round the corner, and has had sixty ships in every spring for ninety years, and not one word about it has ever got into the book.',
      },
    ],
  },

  // ---- 343. The Hall of Shared Breath
  {
    id: HALL,
    topics: [{ id: `${HALL}.speech`, place: HALL, name: 'What a beast says first', says: 'Before it says anything it says where it is, and whether there is room. Most people answer the second thing, and wonder why they were bitten.' }],
    people: {
      yuan: {
        works: [{ is: 'gift', likes: ['clear_honey', 'dew_lotus', 'honey_cake', 'spirit_grass'], says: '“For me, or for her?” says Speaker Yuan Qi. The tiger is already looking into it. “For both of us, then,” she says. “That is what I thought. We have been the same person since about breakfast.”' }],
        asks: [
          { id: 'seven', ask: 'Tell her the seven pages, in their order', says: 'She hears it with her eyes shut. At the fourth she puts a hand on the tusker’s side. “There,” she says. “Hold it where it is empty, and not where it is full. That is why she coughs. We have been giving her full breaths for two hundred years.” She does it. The whole hill sinks by a hand’s breadth, and sighs, and does not cough.', when: [{ knows: 'willowmere:roofsBelow.seven' }] },
          { id: 'angry', ask: 'Ask about Antler-Crown', says: '“He was here once,” says Speaker Yuan Qi. “He was as high as that stool, and white, and he ate my hat. When they cut into the old tree he went out to look, and did not come back in.” She smooths the tiger’s ear flat. “If you must go and stand before him, go in with your hands down and breathe out first. He will not spare you. But he will know who sent you.”', when: [{ standing: 2 }] },
        ],
      },
      bo: { works: [{ is: 'supply', house: `${HALL}.pens` }, { is: 'craft', craft: 'beasts' }] },
      hai: {
        works: [{ is: 'library', library: `${HALL}.library`, when: [did(`${HALL}.tracks`)] }],
        lines: [{ says: 'You have read the one with the shoe in it. Then I need not explain. Most people think that it is about badgers.', when: [{ studied: `${HALL}.book4` }] }],
      },
    },
    things: {
      pangolin: { works: [{ is: 'care', beast: `${HALL}.half` }] },
      hearth: { offers: [`${HALL}.says`], works: [{ is: 'dwell', ground: `${HALL}.breathing`, when: [did(`${HALL}.breath`)] }] },
      gate: { offers: [`${HALL}.basket`] },
    },
    newThings: [
      {
        id: 'books', by: 'hai', name: 'The room behind the trays', use: 'See what is on the shelf', works: [{ is: 'library', library: `${HALL}.library` }], hidden: { until: [did(`${HALL}.tracks`)], hint: '“There is not a book in it,” says Hai Tong. Then he goes and stands in front of a small door.' },
        text: [{ says: ['“I told you that there was not a book in it,” says Hai Tong. “One has to say so. If people hear that there are books, they read the books.” There are five, on a shelf, at the height of a badger.'] }],
      },
    ],
    changed: [{ id: 'speakersStool', when: [{ standing: 3 }], model: 'stoneBench', by: 'hearth' }],
    libraries: [{
      id: `${HALL}.library`, place: HALL, name: 'The library that is not mentioned', keeper: 'hai', lends: true,
      says: 'There is one shelf, and a lamp, and a cat who has got herself appointed. Everything in here was written by somebody who had already read all nine thousand trays and still had a question.',
      floors: [
        { name: 'The shelf', books: [`${HALL}.book1`, `${HALL}.book2`, `${HALL}.book3`] },
        { name: 'The drawer under the cat', books: [`${HALL}.book4`, `${HALL}.book5`], when: [{ standing: 3 }], shut: 'The cat is lying on the drawer. She looks at you as one looks at somebody of the second standing. “When she gets up for you, you may,” says Hai Tong.' },
      ],
    }],
    writings: [
      {
        id: `${HALL}.book1`, place: HALL, title: 'Manners, for those with two legs', by: 'the first speaker', kind: 'beasts',
        study: { hours: 2, topic: `${HALL}.speech`, says: 'When you look up, the cat has turned over. You move your chair back by the width of a hand. She shuts her eyes. It is the first sentence that you have ever said right.' },
        pages: [
          'Do not come straight at it. Nobody comes straight at a friend but a stone.',
          'Do not smile. You mean it kindly. You are showing it your teeth.',
          'First it will tell you where it is. That is not a threat. It would like you to say where you are. Sit down, that is an answer. Stand still, that is an answer. Walking about is mumbling.',
          'It will ask whether there is room. There is always room. Move over a little, so that it can see it.',
          'After that you may talk. It does not matter what about. I have told the tusker everything about my sister’s wedding, and she has never repeated it.',
        ],
      },
      {
        id: `${HALL}.book2`, place: HALL, title: 'Hurts, and what they are called', by: 'the healing pens, over many years', kind: 'herbs',
        study: { hours: 3, gives: { skill: 'beastTaming' }, says: 'You have read it with one hand on your own knee, feeling where the stag’s would be. It bends the other way. The hurt is in the same place.' },
        pages: [
          'Cord burn: red, in a ring, on the lower leg. Spirit grass, chewed, and laid on wet. It has to be chewed by somebody. We draw straws.',
          'Thorn in the pad. He will say that it is nothing. He will say it with his ears. Tell him that it is nothing, and take it out while he is agreeing with you.',
          'Off his food. Look at who used to eat beside him.',
          'Old age. Warmth, and somebody there. One can also give honey. It is of no use at all, and we give it every time.',
          'In a small round hand, added later: “The sneezing one is better if you wear the hat.”',
        ],
      },
      {
        id: `${HALL}.book3`, place: HALL, title: 'Letters to and from the hunters at Redcord', by: 'eleven speakers', kind: 'letters',
        pages: [
          '“To the Cord Warden. Another of your snares, on our side of the stream. We send it back, and beg to remark that it was very badly tied.”',
          '“To the Hall. It was tied on our side. The stream has moved. We beg to remark that your deer have been in the cabbages again, and that they shut the gate behind them, which no deer of ours would think of.”',
          '“To the Cord Warden. We know nothing of cabbages. Kindly tell whoever left what we do not mention at our gate on the ninth that she is eating well, and has got her second teeth.”',
          '“To the Hall. We do not know what you mean, and nobody was at your gate. He is very glad to hear it.”',
        ],
      },
      {
        id: `${HALL}.book4`, place: HALL, title: 'Tray nine thousand and one', by: 'Hai Tong', kind: 'soul',
        study: { hours: 4, gives: { insight: 'life' }, says: 'It is about a footprint with a heel. He has measured it in every light. On the last page there is a hand’s breadth of clay, set into the paper, quite smooth. It is for you to look at for as long as you like, and not to touch.' },
        pages: [
          'What does a track say? I have read nine thousand of them, and they all say the same thing: I was going somewhere. That is all that they had in mind. They did not mean to leave anything.',
          'It is of a left shoe, of a middling size, a little worn on the outside. She carried her weight there, because of the basket.',
          'You can see that she stopped. The toe is deeper than it need be. She was standing there, and looking at me, and I had my back to her, and was filing a badger.',
          'I have been asked why there is no name on the tray. It is the only one of which I do not have to look up whose it is.',
        ],
      },
      {
        id: `${HALL}.book5`, place: HALL, title: 'To breathe for two, and for more', by: 'a speaker who went into the forest', kind: 'body',
        study: { hours: 6, gives: { body: true }, says: 'You try the first page, and the cat gets up from the drawer, turns round once, and lies down on your feet. She has the whole of her weight on them. You go on at her pace.' },
        pages: [
          'With one it is easy. You give, and it gives back. With two you will want to divide your breath. Do not. Give the whole of it to each.',
          'They will not all want the same. The tusker breathes four times while the pangolin breathes thirty. You are the floor under it. A floor does not hurry.',
          'I have had eleven round me in one night. At some point I did not know any longer which of us was out of breath. It was very restful to have it be somebody else.',
          'If one of them stops, you will know it. Go on breathing. The others are listening for whether you go on.',
        ],
      },
    ],
    beasts: [{
      id: `${HALL}.half`, place: HALL, name: 'Half an ear', kind: 'pangolin', eats: ['bait_worms', 'beast_feed', 'pale_honey'], likes: 'bait_worms',
      says: [
        { of: 0, says: 'There is a ball in the bucket. It is not at home.' },
        { of: 1, says: 'It is open by a finger’s breadth. A nose is there. It is only having the bucket aired.' },
        { of: 2, says: 'He has come out as far as the elbows, and is looking at your bootlace. He has clearly got a theory about it.' },
        { of: 3, says: 'You go across the yard, and there is a scraping behind you. The bucket is coming too. He is inside it, and walking.' },
        { of: 4, says: 'He has left the bucket. It stands there quite empty. He is on your foot, and has not noticed yet that he has come out, and nobody in the whole nursery says a word.' },
      ],
      does: { feed: 'A tongue comes out, as long as your arm and as thin as a string. It is gone again, and so is that.', groom: 'You go over his scales with a soft brush, all one way. He opens like a pinecone in front of a stove.', sit: 'You sit beside the bucket. Bo Lin tiptoes past, on the outside of her feet.' },
      gives: [{ of: 4, gain: { karma: 1 } }],
    }],
    grounds: [{
      id: `${HALL}.breathing`, place: HALL, name: 'One breath in the hall', dao: 'beastTaming', kind: 'soul',
      says: 'The old tusker goes up and down. Along her side lie a badger, three deer, a novice, and a thing of which nobody knows what it is. There is a place left.',
      depths: [
        { name: 'With her', hint: 'Lean on her, and give her one first.', minutes: 5, says: 'Out, and a space. It is no longer difficult. It is only slow. You had not known how much of the day you spend breathing in.' },
        { name: 'With those who are lying here', when: [{ bond: `${HALL}.half`, of: 2 }], hint: 'The small ones hold their breath when you come. It would be easier if one of them had already told the rest about you.', minutes: 8, says: 'The badger is quick, the deer are quicker, and the novice is worried about an examination. It all goes in and out through the same hall. Nobody has to give way.' },
        { name: 'Where it is empty', when: [{ knows: 'willowmere:roofsBelow.seven' }], hint: 'There is a place at the bottom of the breath, where nothing is, and you go past it each time in a hurry. In a drowned house in Willowmere there are said to be seven pages about it.', minutes: 12, says: 'You stop where it is empty, and do not mind. It is quite roomy there. Then something comes in of itself, and it smells of rain, and of a forest which you have never been in, and which she was born in.' },
        { name: 'With those who are not here', when: [{ realm: 6 }], hint: 'Now and then she lifts her head, and listens to something very far off. It does not reach you yet.', minutes: 18, says: 'There is one far out by the stump who is breathing hard, and has done since the axe. You cannot do anything for him. You breathe out all the same, and leave a space, in case he should wish to use it.' },
      ],
    }],
    supplies: [{
      id: `${HALL}.pens`, place: HALL, name: 'The healing pens',
      says: 'There are nineteen in the pens just now, and each of them eats something different, and one eats doors. Bo Lin has a list. It is written on the wall, because of the goat.',
      wants: [
        { goods: [['beast_feed', 12]], says: 'It is for the calves. They have found out where it is kept, and that is why there is none.' },
        { goods: [['spirit_grass', 25]], says: 'Spirit grass, for chewing. The novices have green teeth already, and are proud of it.' },
        { goods: [['honey_salve', 4]], says: 'Salve. A whole family of hedgehogs has been in the stubble fire. They have to be done one prickle at a time.' },
        { goods: [['bait_worms', 12]], says: 'Worms. It is for the bucket. “He has not asked for them,” says Bo Lin. “He has only looked at the empty dish, and then at me, for an hour.”' },
        { goods: [['twisted_rope', 6], ['hemp_robe', 4]], says: 'Rope, and old shirts for bedding. They like them better if somebody has worn them. Could you wear them a little?' },
      ],
      ranks: ['Is let in without the bell', 'Has been given a hat', 'They look round for you'],
      thanks: ['“You can come by the small door,” says Bo Lin. “It is for the hedgehogs. You will have to bend down.”', 'It is a hat of your own, with a wide brim. It has been sneezed on already, once, by way of blessing.', 'You come in, and nineteen heads go up, and then nineteen heads go down again. Bo Lin has stopped with the pail in her hand. “They only do that for the ones who belong to them,” she says.'],
    }],
    tasks: [
      {
        id: `${HALL}.says`, title: 'What did she say?', land: L, again: true, pay: { itemId: 'beast_feed' }, when: { done: [`${HALL}.breath`] },
        asks: ['A novice stands in the breath hall with a bucket, and is close to tears. “She has said something,” he whispers. “I do not know which of them. I do not know what. She has said it twice.” He looks at you. There is hay in his eyebrows.'],
        parts: [{ is: 'guess', says: 'You put down your bag, and watch for a while. What is it that is wanted?', tries: 2, wrong: 'The novice does it. There is a silence. Then she says it again, a little more slowly, and all the others look at the two of you with pity.', among: [
          { id: 'room', label: 'More room', tell: 'It is the badger. He gets up, turns round three times, lies down, gets up, and looks at the deer’s elbow.' },
          { id: 'door', label: 'The door shut', tell: 'It is all three of the deer. They stand with their noses together and their tails towards the same corner, and their hair is blowing.' },
          { id: 'water', label: 'Fresh water', tell: 'The old tusker lifts her trunk, holds it over the trough, and lets it hang there. A feather is floating in it.' },
          { id: 'company', label: 'Somebody to sit with her', tell: 'It is the tiger. She has eaten and drunk, and her bed is dry. She is lying with her back to everybody, and her tail goes up and down: once, and once more, and she looks round to see.' },
          { id: 'light', label: 'The lamp out', tell: 'It is something in the rafters. Every time that the flame jumps, two yellow lights go off and on again, and a bit of plaster comes down.' },
        ] }],
        end: 'It is done, and a sigh goes through the hall. The novice writes it on his hand. He has got a great deal on his hand.',
        later: { asks: ['“She has said it AGAIN,” says the novice. It is another novice. The first one has been promoted.'], ends: ['It is done. The tiger gives the novice one lick, on the ear. He is not going to wash that ear.', 'It is done. Speaker Yuan Qi has been standing in the door the whole time. “I had thought that it was the draught,” she says. “One gets lazy.”', 'It was something else as well, but that was private.'] },
      },
      {
        id: `${HALL}.basket`, title: 'Somebody runs away in the dark', land: L, when: { hours: [20, 24], done: [`${HALL}.heal`] },
        asks: ['After every hunt there is a basket at the root gate with a calf in it, and the sound of somebody running. The Hall has never looked to see who it is. “We should have to say thank you,” says Bo Lin, “and then he could not go on being angry with us.” Tonight the calf has got no blanket on. “If somebody were to stand there by chance,” says Bo Lin.'],
        parts: [
          { is: 'marks', says: 'Stand under the gate, by chance.', inOrder: true, marks: [{ id: 'gate' }, { id: 'steps', after: 20, says: 'Somebody comes, heavily and on tiptoe. He puts down the basket, and does not run yet. He has gone down on his knees and is telling the calf that they are quite decent people here.' }] },
          { is: 'choose', says: 'He looks up. It is Cord Warden Nanping. He has taken off his shirt, and wrapped it up in it.', options: [
            { id: 'shirt', label: 'Give him your coat', says: 'He puts it on. It is too short in the arms. “I was never here,” says Cord Warden Nanping. “No,” you say. “It is a very cold night not to be here in.”' },
            { id: 'look', label: 'Look hard at the moon', says: 'You look at the moon. It is a good moon. Behind you somebody gets up, and stands for a time, and says to the moon, “Every third hour. Warm, but not hot.” Then there are steps.' },
            { id: 'come', label: 'Hold the gate open', says: 'He shakes his head. He goes on shaking it all the way across the yard, and in at the nursery door. He is there until it gets light. He has got the hat on.' },
          ] },
        ],
        end: 'The next letter from Redcord complains about the cabbages. It is three pages long, and very sharp. At the bottom, in quite a different ink, it says: “Is he drinking?”',
      },
    ],
  },

  // ---- 344. The Root Sage's Tree
  {
    id: SAGE,
    topics: [{ id: `${SAGE}.roots`, place: SAGE, name: 'What the roots have been told', says: 'Trees are slow to pass on anything but thirst. That goes from root to root in one night, and everything else has to wait until it is over.' }],
    people: {
      sage: {
        offers: [`${SAGE}.thirst`, `${SAGE}.hand`],
        works: [{ is: 'dwell', ground: `${SAGE}.sitting`, when: [did(`${SAGE}.lesson`)] }],
        lines: [
          { says: '“Up,” says the Root Sage, and looks at the ceiling. It is a whole report. The stream has come up, and they have all had something to drink, and somebody down by the sawyard has asked who it was that dug.', when: [did(`${SAGE}.thirst`)] },
          { says: '“Snow,” says the Root Sage. There is none here, there never is. A pine has told a cedar, and it has been on its way since last winter.', when: [did(`${SAGE}.thirst`), { season: 'winter' }] },
        ],
        asks: [
          { id: 'poison', ask: 'Tell him how old Hundred sorts a poison', says: 'He thinks for as long as it takes a leaf to come down. “By what it is afraid of,” he repeats, and that is five words more than you have ever had from him at one time. He lays one finger on the bark, low down, where a black fungus is sitting. “Light,” says the Root Sage. The next day there is a hole in the leaves over that place, as big as a plate.', when: [{ knows: 'venomJungle:oldHundredPoisonsHut.antidotes' }] },
          { id: 'why', ask: 'Ask why he did not get up again', says: '“Meant to,” says the Root Sage. He looks down at himself, at where he leaves off and the root begins. A beetle walks from the one on to the other. “Presently,” he says.', when: [{ depth: `${SAGE}.sitting`, of: 2 }] },
        ],
      },
    },
    things: { edge: { text: [{ says: ['The birds go round it as they always did. But a wren is sitting on the lowest branch, all by herself, and she is not singing. She has come to see what it is like.'], when: [did(`${SAGE}.hand`)] }] } },
    newThings: [{
      id: 'cup', by: 'root', name: 'A hollow full of rain', use: 'Look into it', hidden: { until: [did(`${SAGE}.lesson`)] },
      text: [
        { says: ['It is a dent in the root, worn by a drop that has always fallen in the same place. At the bottom lies an acorn. You believe that it is waiting too.'] },
        { says: ['The acorn has split. A white thread has come out of it, and gone over the edge, and down. The Root Sage is looking at it. He has a look on his face that you have only seen on aunts.'], when: [{ depth: `${SAGE}.sitting`, of: 3 }] },
      ],
    }],
    grounds: [{
      id: `${SAGE}.sitting`, place: SAGE, name: 'Where the roots come together', dao: 'wood', kind: 'dao',
      says: 'There is a place beside him. It was not there on the first day. He says nothing, and you say nothing, and after a time you hear how much that is.',
      depths: [
        { name: 'The bark', hint: 'Sit down. Do not try to be a tree. Only sit.', minutes: 6, says: 'It itches. A tree does not scratch itself. By the evening the itching has found somewhere else to go.' },
        { name: 'The sap', when: [did(`${SAGE}.thirst`)], hint: 'Something is going past behind the wood, and you do not know what it carries. You would have to have been thirsty with them once.', minutes: 12, says: 'It rises. It takes three days from here to the first leaf. You go along with it for a hand’s breadth. When you look round you are hungry, and there is a cobweb between you and the wall.' },
        { name: 'The ring', when: [did(`${SAGE}.hand`)], hint: 'He is waiting for something. It may be that he has asked you a question, and that it was some days ago.', minutes: 18, says: 'This year is lying down round you, quite thin, next to the last one. It was not a good year. The tree lays it on all the same, all the way round, without leaving anything out. So that is how one gets thick.' },
        { name: 'The others', when: [{ realm: 5 }], hint: 'There are others down there. You are still too loud to hear them.', minutes: 25, says: 'You had thought that it was a forest. It is a conversation. It is at present about water, and it is polite, and it began before there were people. They have got as far as you. “Is it a tree?” somebody asks. “It is trying,” says the one beside you.' },
        { name: 'The axe', when: [{ realm: 7 }], hint: 'There is something that they do not speak of, and then they all fall silent at the same moment. You are not yet strong enough to ask.', minutes: 30, says: 'It is one stroke, by a tree in the east. It has been going round among the roots ever since, and has not grown any fainter. Nobody is angry. They are only holding it, all of them together, because it was too heavy for the one.' },
      ],
    }],
    tasks: [
      {
        id: `${SAGE}.thirst`, title: 'Dry', land: L, gives: { topic: `${SAGE}.roots` }, when: { done: [`${SAGE}.lesson`] },
        asks: ['“Dry,” says the Root Sage. He has said it to the floor. You wait, but this time there is nothing more to come. He has shut his eyes, and there are drops standing on his forehead. All round you, up on the shelf, the leaves have been hanging a little since yesterday, and nobody has noticed it, for it is only a little.'],
        parts: [
          { is: 'marks', says: 'It has come from somewhere. Follow the leaves that hang the lowest.', inOrder: true, marks: [
            at('oak', 'This one hangs. The next hangs more. They have passed it on, as people pass a bucket, only the other way about.'), at('gully', 'Down in the gully not one tree is hanging. They are standing quite stiff, and their leaves are brown at the edge. These have stopped asking.'), at('beam', 'A beam lies across the stream, sawn square. It came down from the sawyard with the last flood. Behind it stands a pond that nobody needs. Below it there is gravel.'),
          ] },
          { is: 'marks', says: 'It is only one beam.', inOrder: true, marks: [{ id: 'pull', after: 8, says: 'It does not want to. Then the water gets a shoulder under it as well.' }, at('flows', 'It goes down over the gravel, quite brown, with its nose to the ground like a dog.')] },
          { is: 'marks', nextDay: true, says: 'Go and see him.', marks: [at('sage', '“Told,” says the Root Sage. It has gone round already. It went faster than you could have walked.')] },
        ],
        end: 'He opens his hand. In it lies a drop of water, that he must have been holding since the night. He lets it fall in the dent in the root. “Theirs,” he says.',
      },
      {
        id: `${SAGE}.hand`, title: 'What do you want to know?', land: L, when: { done: [`${SAGE}.thirst`] }, givesBy: { wind: { insight: 'balance' }, axe: { insight: 'wood' }, death: { insight: 'life' } },
        asks: ['He is looking at you. You had been about to go. “Ask,” says the Root Sage. You are to understand that this does not come up often. He has held out his hand, palm up, and it looks as if he could keep it there until the autumn.'],
        parts: [
          { is: 'choose', says: 'What do you ask him?', options: [
            { id: 'wind', label: 'How one stands in a storm', says: 'He puts one finger on your forehead and pushes. You stiffen, and sit down on the floor. He pushes the beech sapling by the door. It bows to him, deeply, and comes back up, and has a leaf on his sleeve.' },
            { id: 'axe', label: 'What one does about an axe', says: 'He turns his arm over. There is a scar from the elbow to the wrist, as wide as a hand. Bark has grown over it from both sides, and in the middle the edges have met. He knocks on it. It is the hardest place on the whole of him.' },
            { id: 'death', label: 'What comes when a tree is dead', says: 'He reaches behind him, and takes something from a rotten place in the wall, and lays it in your hand. It is brown and wet, and there are eleven things living in it. One of them is a seedling. He seems to think that this is a full answer.' },
          ] },
          { is: 'marks', nextDay: true, says: 'He has not taken his hand back. Go and sit in front of it.', inOrder: true, marks: [{ id: 'sit' }, { id: 'given', after: 40, says: 'He lays it on your head. You had thought that there would be some light, or a voice. It is only a hand. It stays there all afternoon.' }] },
        ],
        end: '“Now,” says the Root Sage, “you.” It might have been the beginning of a sentence. You rather believe that it was the end.',
      },
    ],
  },

  // ---- 345. The Silent Sawyard
  {
    id: SAW,
    things: {
      book: { offers: [`${SAW}.ledger`, `${SAW}.after`], text: [{ says: ['It lies open at a new page. You turned it, and wrote the date on it. Under that stands, in your writing: “None felled.” There is plenty of room in the margin.', 'You are not good at birds. It looks like a potato. But it is the first in eleven pages.'], when: [did(`${SAW}.after`)] },
        { says: ['It lies open at a new page. Under “None felled”, and under your potato, there is another bird. It has not been drawn with a pencil. It has been pressed into the paper from below, with something like a twig, by somebody who had looked at one for a very long time.', 'It is spring. In the margin sits a real one, and has built, and is not going to move for the sake of a ledger.'], when: [{ season: 'spring' }, did(`${SAW}.after`)] },
        { says: ['On the last page somebody has drawn a line that goes uphill, with four crosses on it. You know what that is: it is the way that the wood takes. The yard is not on it. A little to one side there is a fifth cross, very small, and there the line has made a bend towards it, and gone on.', 'So it has thought of coming by.'], when: [{ knows: `${GROVE}.grove` }, did(`${SAW}.after`)] }] },
      bench: { works: [{ is: 'bench', craft: 'woodcutting', label: 'Saw up what the wind brought down' }], text: [{ says: ['Twelve sets of initials, and a draughts board between the fifth and the sixth. Somebody has set out the pieces: acorns against beech nuts. The acorns have moved.'], when: [did(`${SAW}.after`)] }] },
    },
    newThings: [
      { id: 'bunk', by: 'bench', name: 'The bunk house', use: 'Look in at the door', hidden: { until: [did(`${SAW}.day`)] }, text: [{ says: ['Twelve bunks. On one lies a half-knitted sock with the needles in it. A creeper has come in by the window and gone along the wall from peg to peg, and it is wearing a hat.'] }] },
      { id: 'smithy', by: 'cart', name: 'The saw sharpener’s shed', use: 'Look at the bench', hidden: { until: [did(`${SAW}.day`)] }, text: [{ says: ['There are nine blades on the wall, oiled. The tenth is clamped to the bench, and it is sharp for two thirds of its length. A robin has built in his cap.'] }] },
      { id: 'stable', by: 'cart', name: 'The ox stable', use: 'Look at the stalls', hidden: { until: [did(`${SAW}.day`)] }, text: [{ says: ['The halters have been untied, not torn. So on that morning somebody did stop, and ran back, and let the oxen out. It says over the stalls what they were called: PLUM, and OTHER PLUM.'] }] },
      { id: 'foreman', by: 'book', name: 'The foreman’s house', use: 'Read the slate', hidden: { until: [did(`${SAW}.day`)] }, text: [
        { says: ['On the slate by the door stands: “TODAY: 12. If they manage 13, a cask.” The cask is under the stairs. Nobody has touched it. It has gone over to vinegar, and is quite good vinegar.'] },
        { says: ['On the slate stands: “TODAY: 12. If they manage 13, a cask.” Somebody has wiped out the thirteen, with a sleeve. It was not you. The sleeve had moss on it.'], when: [did(`${SAW}.after`)] },
      ] },
      { id: 'drying', by: 'gutter', name: 'The drying shed', use: 'Smell the planks', offers: [`${SAW}.planks`], hidden: { until: [did(`${SAW}.day`)] }, text: [
        { says: ['Planks are stacked up to the roof, with sticks between them, so that the air can get through. They have been drying for thirty years, and are the best wood on the whole coast. Each of them has CORDHAVEN chalked on the end.'] },
        { says: ['There is a gap in the stack, as wide as a door. The light comes in through it, and in the light stand four small beeches, close together, as if they had been waiting outside.'], when: [did(`${SAW}.planks`)] },
      ] },
      { id: 'nursery', by: 'gutter', name: 'Rows of small pots', use: 'See to the seedlings', works: [{ is: 'grow', as: 'seedlings', crops: ['spiritGrass', 'bloodvine', 'jadeGinseng', 'soulOrchid'] }], hidden: { until: [chose(`${SAW}.after`, 'nursery')] }, text: [{ says: ['Stew bowls, mostly, and the cask, sawn in two. What comes up in the gutters is put in here until it knows its own mind. Between the trees there is room for something of yours.'] }] },
      { id: 'shelter', by: 'bench', name: 'The table laid for anybody', use: 'Sit down', hidden: { until: [chose(`${SAW}.after`, 'shelter')] }, seat: 'The stew has been scraped out. There are twelve clean bowls and a dry roof, and there is a branch that has come in to be with people.', text: [{ says: ['Over the door hangs a red cord, and under it a board: “Dry wood on the left. Please do not saw anything.” Someone has been here before you. There is a warm stone in the hearth.'] }] },
    ],
    changed: [
      { id: 'nurseryPots', when: [chose(`${SAW}.after`, 'nursery')], model: 'goodsCartPots', by: 'nursery' },
      { id: 'shelterFire', when: [chose(`${SAW}.after`, 'shelter')], model: 'campFire', by: 'shelter' },
    ],
    tasks: [
      {
        id: `${SAW}.ledger`, title: 'Fewer birds in the margin', land: L, gives: { karma: 1 }, when: { done: [`${SAW}.day`] },
        asks: ['He wrote down every tree for eleven years: how thick, how long, who for. And beside it, in the margin, what was sitting in it. Hornbill. Flycatcher. Two owls. He did not put down why. You read it from the front, and after a time you are reading only the margin.'],
        parts: [
          { is: 'marks', says: 'Go with the book to three of the stumps that it speaks of.', marks: [
            at('year1', '“No. 40, beech. Two owls, very cross.” Round the stump stand nine young beeches in a ring. They are its own.'), at('year6', '“No. 911, cedar. One wren.” There is a stump, and gravel. The stream used to go round here and now it comes straight down.'), at('year11', '“No. 2006, ironwood. Nobody.” He has pressed so hard that it has gone through to the next page.'),
          ] },
          { is: 'marks', says: 'There is something stuck to the inside of the back cover.', marks: [at('letter', 'It is a letter to the owners in Cordhaven. “I beg to give notice. I can no longer make the two columns come out.” It is dated the day before. He had not yet sent it off.')] },
        ],
        end: 'So one of them had already decided. He came to work all the same. He had thought that he would just finish the page.',
      },
      {
        id: `${SAW}.after`, title: 'A yard with no saw', land: L, when: { done: [`${SAW}.ledger`, `${SAW}.plant`] },
        asks: ['Nine buildings, and good roofs on six of them. The trees are coming in at the doors, and are in no hurry. Nobody will ever cut anything here again. But it need not therefore be good for nothing. The big trunk with the saw in it creaks, and it does not sound like a no.'],
        parts: [
          { is: 'choose', says: 'What is to become of it?', options: [
            { id: 'nursery', label: 'A place for young trees', says: 'You begin with the bowls. There are twelve of those. By the evening every gutter has been gone through, and there are forty small things standing in rows, looking about them.' },
            { id: 'shelter', label: 'A roof for whoever is out there', says: 'You sweep the bunk house, and scrape the bowls. It is hard work. The stew has had thirty years. In the end there are twelve beds, and a red cord on the door, so that people know that it is meant.' },
            { id: 'leave', label: 'Nothing. It is getting on by itself', says: 'You take down the twelve axes, so that nobody should tread on them, and lay them under the stairs. For the rest you only sit down for a while. It is getting on very well.' },
          ] },
          { is: 'marks', nextDay: true, says: 'And in the morning.', marks: [at('saw', 'The big saw has come out of the thirteenth trunk. It is leaning against it, quite clean. There are prints of hooves all round it, as wide as plates, and none of them has stamped.')] },
        ],
        end: 'You turn over a page in the tally book and write down the date. “None felled,” you write. Then you try your hand at a bird.',
      },
      {
        id: `${SAW}.planks`, title: 'Thirty years late', land: L, when: { hours: [6, 18], done: [`${SAW}.ledger`] },
        asks: ['CORDHAVEN, it says on the planks. They were paid for thirty years ago. They were to have been a ship. No tree will come to any harm by it any more, and it is a pity to let them lie. You make up a load and tie it to the handcart. It is as if the whole drying shed let out its breath.'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'handcart', marks: [at('load', 'You take them from the top. Under every layer lies a leaf, pressed quite flat. It was he who did that, with the birds.'), { id: 'road' }, at('tuo', '“Planks,” reads Harbour Master Tuo. “One ship’s worth. Overdue.” He has to look for the page. Then he has to sit down.')] },
          { is: 'choose', says: 'The whole village has come and is standing round the cart. Nobody here has ever built a ship, and the sea is over the hill.', options: [
            { id: 'keel', label: '“Then start with the keel”', says: 'They start with the keel. The baker knows how one bends wood: like dough, he says, only with more shouting. It is laid down at berth three, in the grass, and a cow has to be asked to move over.' },
            { id: 'jetty', label: '“Then mend the quay with it”', says: 'It is mended by evening. It has a new edge now, and one can sit on it and dangle one’s feet over the meadow. That night they are all sitting there, the whole length of it.' },
          ] },
        ],
        end: 'In the book it stands under ‘Received’. It is the first entry on that side. Harbour Master Tuo has blotted it, and then he has blotted it again.',
      },
    ],
  },

  // ---- 346 and 358. Upperleaf, and the night of the moon
  {
    id: LEAF,
    people: {
      cheng: { offers: [`${LEAF}.bridges`], works: [{ is: 'ride', line: `${LEAF}.line` }, { is: 'records', courses: [`${LEAF}.bridges`] }], lines: [{ says: 'You have come across all eight in one breath. I weighed you before, and I weighed you after. You are down by one bun.', when: [{ course: `${LEAF}.bridges`, tier: 3 }] }] },
      luo: { works: [{ is: 'order', maker: `${LEAF}.carvers` }] },
      mayor: { lines: [{ says: 'I looked down on the night of the moon. I had one hand on the rail and the other on Xiaodeng. There was another moon at the bottom! Nobody had ever told me that. They had thought that I knew.', when: [did(`${LEAF}.visits`)] }] },
      wan: { works: [{ is: 'rooms', inn: `${LEAF}.inn` }, { is: 'gift', likes: ['clear_honey', 'furn_waxCandle', 'beeswax', 'lotus_seed_cake'], says: 'Ye Wan ties a string to it before she says thank you. “Habit,” she says. “Up here you do not own a thing until it is tied to something.”' }] },
    },
    things: {
      deck: {
        works: [{ is: 'dwell', ground: `${LEAF}.moon` }],
        text: [
          { says: ['The boards are warm. Somebody has cut seven small stars into the rail, with their names, and an eighth that has been crossed out. You know why it is crossed out. It is the one that only looks like them.', 'So a pilot has stood here once, a long way from any ship, and has been homesick in good order.'], when: [{ knows: 'cloudpiercer:starNeedle.stars' }] },
        ],
      },
      garden: { works: [{ is: 'grow', as: 'basket', crops: ['spiritGrass', 'dewLotus', 'bloodvine', 'jadeGinseng', 'flameLily'], when: [did(`${LEAF}.water`)] }] },
    },
    newPeople: [
      {
        id: 'qing', by: 'garden', name: 'Gardener Bai Qing', who: 'He has not looked up for thirty years, and has seen everything there is under a leaf.', look: 'farmer', hours: [5, 20], offers: [`${LEAF}.water`],
        lines: [
          { says: 'Do not stand in her light. No, not yours. Hers. She is an onion.' },
          { says: 'The end basket is yours. It hangs a little crooked. That is so that it can see round the trunk.', when: [did(`${LEAF}.water`)] },
          { says: 'It has a second leaf. It took it eleven weeks. I have written down each of the days. On most of them it says: “Nothing.” They were some of the best.', when: [did(`${LEAF}.water`), chose(`${AMBER}.seed`, 'plant')] },
        ],
        asks: [{ id: 'dry', ask: 'Tell him what the roots have been told', says: '“Only thirst?” says Bai Qing. He lays down the can. “So if I water one of them in the evening, then by the morning they have all heard that there is some.” He looks along two hundred baskets. “I have been running about for thirty years,” he says slowly, “and they had it from the bean.”', when: [{ knows: `${SAGE}.roots` }] }],
      },
      {
        id: 'suyi', by: 'library', name: 'Doctor Ling Suyi', who: 'The clinic is on the sixth tree. She treats falls, mostly those of others, on to things.', look: 'staffFemale', hours: [8, 20], serves: ['doctor'],
        lines: [
          { says: 'Nobody falls off. They fall over. There are four thousand posts and eleven thousand roots, and everybody looks only at the posts.' },
          { says: 'How is the knee? I do not mean yours. The carver’s. You went by her this morning.', when: [days('suyi', 2)] },
        ],
        asks: [{ id: 'height', ask: 'Ask whether one can be cured of heights', says: '“Of heights, no,” says Doctor Ling. “They stay as high as they are. I have told the mayor to hold on to something that is worse off than he is. He takes a child along. It works very well for both of them.”' }],
      },
      {
        id: 'zhou', by: 'cheng', name: 'Zhou of the string post', who: 'She runs the letters. There are eight bridges, and she knows where each of them gives.', look: 'youthFemale', hours: [7, 18], offers: [`${LEAF}.brush`, `${LEAF}.honeyed`],
        lines: [
          { says: 'Hold that. No, that end. If I let go, the fourth tree gets the ninth tree’s soup.' },
          { says: 'On the third bridge you step on the left. On the seventh you do not stop. On the eighth there is a dog. That is all that they teach you.', when: [days('zhou', 2)] },
        ],
      },
    ],
    newThings: [
      { id: 'postString', by: 'deck', name: 'The post string', use: 'Look where it goes', text: [{ says: ['It runs from tree to tree on small wheels, and hung from it are baskets. At this moment there go past: a letter, a shoe, a pot with a lid on, and a cat. The cat is not addressed to anybody.'] }] },
      { id: 'school', by: 'garden', name: 'The school on the ninth tree', use: 'Look in at the window', text: [{ says: ['It is a sum. “If a melon falls from the seventh bridge, how long has the man underneath?” Everybody is writing. One child has put up her hand. “Is it a nice man?” she asks. They stop, and talk about that.'] }] },
      {
        id: 'moonLamps', by: 'deck', name: 'All the windows at once', use: 'Go and knock somewhere', offers: [`${LEAF}.visits`], hidden: { until: [{ event: 'lampsBelow' }] },
        text: [{ says: ['On this one night nobody draws a curtain. Forty homes on nine trees have put a lamp in the window, and hung another on the bridge outside, and the whole town hangs there in the dark like something that has been hauled up in a net, and is still wet.', 'Wherever there are two lamps, one may knock.'] }],
      },
    ],
    inns: [{
      id: `${LEAF}.inn`, place: LEAF, name: 'Ye Wan’s beds',
      rooms: [
        { id: 'row', name: 'A bed in the row', says: 'Nine beds hang on eighteen ropes. If one person sits down, the other eight go up a little. At about ten there is a general agreement to lie still.', price: 1 },
        { id: 'trunk', name: 'The one by the trunk', says: 'It has a wall that is alive on one side. All night he creaks, not much, like somebody who is reading and has got to a good bit. The regulars fight over it.', price: 3, when: [days('wan', 2)] },
        { id: 'leaves', name: 'The room among the leaves', says: 'It is by itself, out on a bough, up a ladder of eleven rungs. There are more windows than walls. In the morning something has generally been in and looked at your shoes.', price: 8, quiet: true },
      ],
      book: [
        '“I came to sell ladders. I have not sold a single one. They looked at me with so much kindness.”',
        '“It sways. My wife says that it does not. She is standing on the ground.”',
        '“Third night. It has stopped swaying. Now I am worried.”',
        '“From Cordhaven, to see somewhere that is even less by the sea. Splendid harbour for birds. T.”',
        '“Somebody has been in the night and tied a string to my hat, and to my bag, and round my ankle. I have slept here better than anywhere.”',
        '“My brother had the bed by the window for one whole summer, when his lungs were bad. He said that one could hear them grow. I only wanted to lie in it. It is true. W.”',
      ],
    }],
    makers: [{
      id: `${LEAF}.carvers`, place: LEAF, who: 'luo', name: 'Carvers’ street',
      says: 'There are seven benches along one bough, and under them a net, for the shavings and for the apprentices. “No green wood,” says Luo Diao. “Only what fell by itself. We ask him first,” and she knocks on the trunk.',
      makes: [
        { what: 'wooden_parts', n: 10, uses: [['spirit_wood', 5]], hours: 1 },
        { what: 'stone_cup', n: 2, uses: [['blue_clay', 3], ['spirit_wood', 1]], hours: 2 },
        { what: 'hardwood_staff', n: 1, uses: [['ironwood', 3]], hours: 4 },
        { what: 'bamboo_shortbow', n: 1, uses: [['ironwood', 2], ['spirit_thread', 1], ['purple_bamboo', 1]], hours: 6 },
        { what: 'furn_caneScreen', n: 1, uses: [['thin_cane', 12], ['spirit_wood', 2]], hours: 8, bond: 1 },
      ],
      done: 'She runs her thumb over it, the one on the hand with four. “It will do,” says Luo Diao. In the whole street somebody puts down a chisel, to hear that.',
    }],
    rides: [{
      id: `${LEAF}.line`, place: LEAF, name: 'The long basket', by: 'basket', fare: 1, hours: [6, 21], sky: ['clear', 'mist', 'rain', 'dust', 'ash', 'motes', 'snow'],
      says: '“Down is easy,” says Cheng Zhong. “Along is the art.” From the ninth tree three ropes go off over the tops of the forest, each to a post in a clearing. “I need your weight, and that of your bag, and nothing that you have not told me about.”',
      stops: [
        { place: WATCH, name: 'Over the trackers’ road, to Redcord' },
        { place: HALL, name: 'To the Hall, as far as the root gate', when: [did(`${HALL}.chosen`)], shut: '“Somebody there has to know you,” says Cheng Zhong. “Last year I sent them a tax man. They sent him back up. He weighed less.”' },
        { place: HONEY, name: 'To the top of the honey gorge', when: [did(`${HONEY}.rope`)], shut: '“That one is only for people who can keep hold of a rope,” says Cheng Zhong. “Ask Yan Shan.”' },
      ],
      talk: [
        'Below you the forest looks like moss. Then a tusker walks across a clearing, and it is a forest again.',
        'Half way over the basket stops. You hang there. Something goes by overhead, on slow wings, and looks in. Then it goes on, and so do you.',
        'The other basket comes to meet you. A goose is sitting in it, on a cushion, alone. You nod to one another.',
        '“THREE CATTIES OVER!” somebody calls after you through his hands. All the bridges hear it. It was the boots.',
        'A rope is singing. From the note one can tell the weight, Cheng Zhong says. Yours is a rather pleasant one.',
      ],
    }],
    grounds: [{
      id: `${LEAF}.moon`, place: LEAF, name: 'On the deck, at night', dao: 'moon', kind: 'stars',
      says: 'You lie down on the boards. Overhead there are nine crowns, and in the middle a hole, and in the hole is whatever is there tonight.',
      depths: [
        { name: 'The leaves', hint: 'Lie on your back, and let your eyes get used to it.', minutes: 4, says: 'They move, and the stars do not, and then it is the other way about. You hold on to the boards. Somebody next to you is doing it as well. It is the mayor, with his eyes shut.' },
        { name: 'The names', when: [did(`${LEAF}.lamps`)], hint: 'They are all only points as yet. Down there somebody knows every light by its house. Perhaps she would show you how one begins.', minutes: 8, says: 'You do it as she does: not all at once. That one is always late. Those two came out together. By midnight you have got forty-seven of them, and you would notice if one were missing.' },
        { name: 'The moon below', when: [{ realm: 5 }], hint: 'You are looking up. There is something underneath as well, and to see that you would have to be a good deal lighter.', minutes: 12, says: 'You turn over, and look down through a crack. At the very bottom lies a pool as big as a plate, with the moon in it. You hang between the two of them like the pan of a scale. Neither is heavier.' },
      ],
    }],
    tasks: [
      {
        id: `${LEAF}.bridges`, title: 'All eight, with soup', land: L, again: true, when: { hours: [7, 20], done: [`${LEAF}.lift`] },
        asks: ['“The post string is stuck,” says Cheng Zhong, “and the soup for the school is on the first tree.” Between here and there are eight bridges, and no two of them swing alike. “Run, if you like. But they feel it. If you go against one of them, it goes against you.” He has put a lid on it.'],
        course: { by: 'time', tiers: [{ name: 'It was still soup', within: 75 }, { name: 'It was still warm', within: 50, gives: { body: true } }, { name: 'Zhou has seen it', within: 36 }, { name: 'Went with the bridge', within: 27, gives: { item: 'glyph_gale_1' } }] },
        parts: [{ is: 'marks', inOrder: true, holding: 'soupPot', marks: [{ id: 'tree1' }, at('bridge1', 'The first is short and stiff. Take it as it comes.'), { id: 'bridge2' }, at('bridge3', 'On the left! There is a finger in the rail here. It is only a wooden one.'), { id: 'bridge4' }, { id: 'bridge5' }, { id: 'bridge6' }, at('bridge7', 'It is the long one. It goes down under you, and you go with it, and it throws you up the other side like a friend.'), at('bridge8', 'There is the dog. He knows soup when he sees it.')] }],
        end: 'Thirty children are holding thirty bowls. Somebody lifts the lid, and there is a silence in which one looks how much is left.',
      },
      {
        id: `${LEAF}.water`, title: 'Two hundred baskets', land: L, when: { hours: [5, 11] },
        asks: ['“One can to a basket,” says Bai Qing, “and you ask each one first.” He puts his finger in the earth, to show you. “She says yes. He says no. That one says that she does not know, and then it is half a can.” They hang out over nothing, on long poles. One has to pull them in, like horses.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'wateringCan', marks: [at('beans', 'Dry, down to the second knuckle. The beans reach for you a little. That will be the wind.'), at('onions', 'Damp. No. The onion that was planted upside down has grown round in a circle and come up again. It says no as well.'), at('lettuce', 'Half a can. On the underside of the leaf sits a snail, at a height of two hundred feet. She must have started in the spring.'), at('end', 'The last basket is empty. There is only earth in it, sieved, and a label with nothing on it.')], spoilt: { spilt: 'A whole can has gone over the edge. You wait. After quite a long time a voice far below says something. You go and fetch another.' } }],
        end: '“That is for you,” says Bai Qing. “It has hung empty for two years. I thought, there will be somebody some time who asks the onions.”',
      },
      {
        id: `${LEAF}.brush`, title: 'For the sixth tree', land: L, again: true, order: {}, when: { hours: [7, 18], done: [`${LEAF}.lift`] },
        asks: ['“This will not go on the string,” says Zhou. It is a jar of leeches, and they are awake. “It is for the doctor on the sixth. You must not let them see how high it is. They get upset, and then they hold on.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'jar', marks: [{ id: 'stairs' }, at('clinic', 'Doctor Ling counts them. “Eleven,” she says, “and all quite calm. What did you say to them?” You had told them about something flat.')], spoilt: { shaken: 'You ran, and now they are all at the top of the jar. It takes them some time to come down. You start again from the stairs.' } }],
        end: 'She lets one of them have a look out of the window, because it has been good.',
        later: { asks: ['“Doctor Ling again,” says Zhou. “It is eyeglasses. They are for somebody who keeps on bowing to the mayor’s coat.”'], ends: ['She has it out of your hand and on to somebody before you have said good morning.', '“Put it down there. No, tie it down there,” says Doctor Ling.', 'She has paid you, and looked at your tongue. The second was free.'] },
      },
      {
        id: `${LEAF}.honeyed`, title: 'Two hundred and twelve steps', land: L, again: true, pay: { stones: 4 }, when: { hours: [8, 18], done: [`${HONEY}.rope`] },
        asks: ['“There is another one on the stairs,” says Zhou. Ye Wan does something to a duck, with the clear honey, and people come up two hundred and twelve steps for it, with bad hearts. This one is sitting on the sixtieth. He says that he is looking at the view. There is no view from the sixtieth.'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          at('step60', 'You sit down beside him, and look at it too. It is a knothole. “I have been told not to,” he says after a time. You ask, not to what? “Stairs,” he says. “Ducks.”'),
          { id: 'step130', after: 12, says: 'From here one can see out. You ask him what the last one was like. He tells you, from the skin inwards. He has not noticed that he is breathing.' },
          { id: 'kitchen', after: 8 },
        ], spoilt: { hurried: 'You went up as you always do, and when you looked round he had come after you at the same pace, so as not to be a trouble. He is quite purple. You go down with him to the sixtieth, and look at the knothole.' } }],
        end: 'Ye Wan has seen the two of you from the window, and put it on when you were at the hundred and thirtieth. He eats with his eyes shut. “I shall die of it,” he says happily. “Not on my deck,” says Ye Wan. She gives you what he would not have been let off paying.',
        later: { asks: ['“Sixtieth step,” says Zhou. “A lady, this time. She has brought a cushion. She knows the knothole by name.”'], ends: ['She had been told that there was no more duck. She has asked to see where it had been.', 'He goes down by the basket, with his eyes shut, and waves. He will be back in ten days. He has asked whether you will.'] },
      },
      {
        id: `${LEAF}.visits`, title: 'Where there are two lamps', land: L, again: true, pay: { itemId: 'honey_cake' }, when: { hours: [17, 24] },
        asks: ['“You take half a cake with you,” says Ye Wan, “and you knock where there are two lamps. They have the other half. If it does not fit, that is no matter. One looks at it, and laughs, and eats it. By yourself you must not eat it. It is not forbidden. It just does not go down.”'],
        parts: [
          { is: 'marks', says: 'Three doors, on three different trees.', holding: 'halfCake', marks: [
            at('potter', 'An old man lives here with nine clocks. They all say something different. “It is about now,” he says. Your half does not fit his in the least. He is delighted.'),
            at('twins', 'Two sisters are here, who have not spoken for a week. You are to hand the plate from the one to the other. By the time that it has gone round, there is only one half left, and they are quarrelling about it, aloud.'),
            at('mother', 'She opens the door before you have knocked. There is a third cup on the table. “He is on a ship,” she says. “It is only so that it should not stand there empty.” So you drink his tea, and tell her what you have seen of the sea.'),
          ] },
          { is: 'marks', says: 'Now it is late. Go up on the watch deck. The whole town is lying there on its back.', inOrder: true, marks: [{ id: 'deck' }, { id: 'rises', after: 15, says: 'The mayor is there, holding on to Xiaodeng, and looking. Nobody has turned round to see it. All of them have, very quietly, moved over. Then she comes out over the ninth tree.' }] },
        ],
        end: 'Somebody has begun to put out the lamps, from the top down. When the last one goes, it is not dark.',
        later: { ends: ['The old man has a tenth clock. It has stopped. He says that this is the one he trusts.', 'The third cup is standing there again. She has got a letter from him. You read it together, and drink his tea.'] },
      },
    ],
  },

  // ---- 347. Cord's End
  {
    id: CORD,
    topics: [{ id: `${CORD}.knots`, place: CORD, name: 'Who tied that cord', says: 'A sailor ties it so that it holds, a mother so that it can be undone, and a frightened man ties it twice. Somebody who does not mean to come back cuts off the end.' }],
    people: {
      jie: {
        offers: [`${CORD}.dye`, `${CORD}.nameless`],
        works: [{ is: 'order', maker: `${CORD}.cords`, when: [did(`${CORD}.dye`)] }, { is: 'gift', likes: ['lotus_seed_cake', 'spirit_thread', 'hemp_robe', 'pale_honey'], says: '“You will have to put it into my mouth,” says Mrs Jie, and holds up two red hands. “Or into my pocket, if it is not that sort of thing.”' }],
        asks: [{ id: 'husband', ask: 'Ask about her husband’s cord', says: '“He never wore one,” she says. “He went in for mushrooms, for thirty years, and came out again. Then he died in his bed, of a fishbone.” She wrings out a skein. “I tied one on for him afterwards. It is up at the very top. It is of no use to anybody. I can see it from the kitchen.”', when: [{ bond: 'jie', of: 2 }] }],
        lines: [{ says: 'You have red under your nails. That does not come out again. From now on people will hold their doors open for you, and tell you things.', when: [did(`${CORD}.dye`)] }],
      },
      nan: { asks: [{ id: 'tents', ask: 'Ask her where the tents are now', says: 'Nan Ju squats down, and draws in the dust: a river, a ring, a wood and the sea. She lays a pebble at one of them. She looks at the sky, and pushes it on to the next. “Nine days,” she says. For her that was a lecture.', when: [did(`${CORD}.tracker`)] }] },
    },
    things: {
      tree: { works: [{ is: 'judge', eye: `${CORD}.knots` }], text: [{ says: ['It sounds like a great many people putting on their coats. You can tell some of them apart now, by the knots. That one was in a hurry. That one is a sailor. Those two came together, and one has been untied.'], when: [{ knows: `${CORD}.knots` }] }] },
    },
    newThings: [
      { id: 'vat', by: 'jie', name: 'The dye vat', use: 'Look at the colour', works: [{ is: 'craft', craft: 'weaving', pieces: ['weaving.cord'] }], text: [{ says: ['It is as wide as a bed, and it seethes. The colour goes in brown and comes out red, and in between there is a moment when it is no colour at all. Mrs Jie always looks away then. “One does not stare at it when it is changing,” she says.'] }] },
      { id: 'lowBough', by: 'tree', name: 'The bough for those who came back', use: 'Count the pegs', hidden: { until: [did(`${CORD}.nameless`)] }, text: [{ says: ['It has no cords on it. For every one that has been untied there is a small wooden peg, and children come and hang things on them: a ribbon, a bun, a drawing of a tusker with six legs.', 'There are two hundred and eleven. Nobody had ever counted them before. They had only ever counted the others.'] }] },
    ],
    changed: [{ id: 'pegBough', when: [did(`${CORD}.nameless`)], model: 'hangLanternRed', by: 'lowBough' }],
    makers: [{
      id: `${CORD}.cords`, place: CORD, who: 'jie', name: 'The cord walk',
      says: 'It is a path forty paces long, with a hook at one end and Mrs Jie at the other. She walks backwards all day, and has never yet fallen over anything. “You bring the thread. The red is mine,” she says.',
      makes: [
        { what: 'twisted_rope', n: 5, uses: [['lake_reed', 10]], hours: 1 },
        { what: 'blessing_cord', n: 5, uses: [['spirit_thread', 1]], hours: 1 },
        { what: 'silk_cord', n: 2, uses: [['spirit_thread', 3]], hours: 3 },
        { what: 'furn_caneBlind', n: 1, uses: [['thin_cane', 8], ['spirit_thread', 1]], hours: 6, bond: 1 },
      ],
      done: 'It lies there in a coil, still damp. “Give it a tug before you trust it,” says Mrs Jie. “It likes to be asked.”',
    }],
    eyes: [{
      id: `${CORD}.knots`, place: CORD, name: 'Reading the red tree',
      says: '“People think that they are all alike,” says Mrs Jie. “I have made them all alike. It is the tying.” She bends down a branch to you. “Who was that?”',
      answers: [{ id: 'sailor', label: 'Somebody from the sea' }, { id: 'parent', label: 'A mother or a father' }, { id: 'afraid', label: 'Somebody who was afraid' }, { id: 'staying', label: 'Somebody who did not mean to return' }],
      lots: [
        { id: 'twice', says: 'There is a knot. On top of it there is another. Then the ends have been tucked in, and round the whole of it goes a bit of string.', right: 'afraid', why: 'He tied it, went ten steps, and came back to see whether it was still tied.' },
        { id: 'bow', says: 'It is a bow with long loops, at the height of your hip. It would come undone if a child pulled at it.', right: 'parent', why: 'It was tied low down, for somebody small. She was to be able to do it herself.' },
        { id: 'cut', says: 'It is quite a good plain knot. The ends have been cut off close, with a knife, and the cut is straight.', right: 'staying', why: 'One leaves an end to pull on if one means to undo it.' },
        { id: 'hitch', says: 'It goes twice round and under itself. There is no knot in it anywhere, and it would hold an ox.', right: 'sailor', why: 'That is how one makes fast a boat. He never thought about it. His hands did it.' },
        { id: 'wet', says: 'The cord is stiff and has a white edge to it, and when you bend it salt falls out.', right: 'sailor', why: 'He had it in the pocket of his oilskin for a week, and was putting off going into the trees.' },
        { id: 'three', says: 'There are three on one twig, all tied by the same hand. The second is a little lower than the first, and the third a little lower than that.', right: 'parent', why: 'Three children, by height. She stood them against the trunk first.' },
        { id: 'chewed', says: 'The knot is quite small, and so tight that it has gone hard as a nut. One end has been chewed.', right: 'afraid', why: 'He pulled it tight with his teeth. His hands were not much use at the time.' },
        { id: 'high', says: 'It hangs right at the top. Somebody has climbed up there with a good deal of trouble, and tied it where nobody could reach it.', right: 'staying', why: 'Not even she herself. It was meant to be seen, and that is all it was meant for.' },
        { id: 'spliced', says: 'It was once torn. The two ends have been worked into one another, strand by strand, so that you have to look for the place.', right: 'sailor', why: 'He could have asked for a new one. It would not have occurred to him.' },
        { id: 'note', says: 'A scrap of cloth is rolled up in the knot. “Your blue shirt is at Aunt’s,” it says. “Eat something.”', right: 'parent', why: 'He is forty-six, says Mrs Jie. He was in there for one afternoon.' },
      ],
      ranks: ['Can tell a bow from a hitch', 'Hears who was in a hurry', 'Mrs Jie asks for a second opinion'],
      gives: [{ topic: `${CORD}.knots` }, { item: 'silk_cord' }],
    }],
    tasks: [
      {
        id: `${CORD}.dye`, title: 'Red to the elbow', land: L, when: { hours: [6, 18], done: [`${CORD}.cord`] },
        asks: ['“My girl has married a man with a white house,” says Mrs Jie, “and will not put her hands in it any more.” She pushes up your sleeves for you. “It is not difficult. You only have to do it in the right order. If the ash goes in before the madder, it turns out blue, and then it is of no use at all. Nobody has ever been looked for with a blue one.”'],
        parts: [{ is: 'solve', says: 'Five things are standing round the vat.', right: ['wash', 'alum', 'madder', 'ash', 'stream'], wrong: 'It is blue. It is a very nice blue. Mrs Jie hangs it on the hook where all the other nice blues are.', turns: [
          { id: 'madder', label: 'Madder, and stir' }, { id: 'stream', label: 'Out, and into the stream' }, { id: 'ash', label: 'A handful of ash' }, { id: 'wash', label: 'Wash the thread' }, { id: 'alum', label: 'Alum, so that it bites' },
        ] }],
        end: 'You go down to the stream with it, and the whole stream runs red as far as the bend. Down there somebody shouts. “He does that every time,” says Mrs Jie, “and he is the one who lives there.”',
      },
      {
        id: `${CORD}.nameless`, title: 'Whose is the knotted one?', land: L, givesBy: { tell: { karma: 1 }, leave: { karma: 1 } }, when: { done: [`${CORD}.dye`] },
        asks: ['One cord has been bothering Mrs Jie for years. There are three knots in it, one after another, as nobody ties them here, and it is red all the way through, though it must have been hanging for twenty years. “It is my red,” she says, “but not my cord. And every spring it has got one more thread round it. Somebody comes here at night and looks after it.”'],
        parts: [
          { is: 'marks', says: 'Ask those who know about knots.', marks: [
            at('eji', '“That is one of ours,” says Granny Eji. “It is a string for a guest. The first knot is that he came. The second, that he stayed. The third is that he went into the forest to fetch something for us.”'),
            at('rang', '“I know the feet,” says Cord Warden Nanping. “Small, and turned in. She comes in the spring, before it is light. I have never asked. One does not ask somebody at that tree.”'),
            at('needle', '“That thread is for sails,” says Sail Mistress Needle. She does not look up. She has gone on sewing, but there is no thread in her needle.'),
          ] },
          { is: 'choose', says: 'He was to have fetched her a comb out of the forest, for the wedding. She has moved as far away as there is land. What will you tell Mrs Jie?', options: [
            { id: 'tell', label: 'Tell her who it is', says: 'She listens. Then she goes in and rinses her hands, and rinses them, and they are red. In the spring there is a lamp in the kitchen, very early, and a pot of tea on the step with two cups.' },
            { id: 'leave', label: 'Say that it is well looked after', says: '“That is what I wanted to know,” says Mrs Jie. She does not want to know any more. She takes a skein from the good red, and lays it on the lowest bough, where somebody would find it who came in the dark.' },
          ] },
        ],
        end: 'After that she nails a row of pegs to a bough, one for every cord that has been untied. “I have only ever counted the others,” she says. “How stupid. This is much the larger number.”',
      },
    ],
  },

  // ---- 348. The Gallery of Hands
  {
    id: HAND,
    topics: [{ id: `${HAND}.beasts`, place: HAND, name: 'How the painted beasts fight', says: 'The tusker leads with the left. The tiger is where you are not looking, and only once. The weaver lets go before she drops. The stag lowers his head to warn you, and that is the time to go.' }],
    things: {
      walls: { works: [{ is: 'judge', eye: `${HAND}.lamp`, label: 'See what they will do next' }], text: [{ says: ['You know which foot she leads with. You know the crack, and the hand’s breadth beside it. They have become quite used to you. When you lift the lamp the tiger yawns.'], when: [{ knows: `${HAND}.beasts` }] }] },
      floor: { works: [{ is: 'dwell', ground: `${HAND}.dark`, when: [did(`${HAND}.light`)] }] },
    },
    newThings: [
      {
        id: 'eleven', by: 'boulder', name: 'Eleven large hands', use: 'Lay yours beside them', offers: [`${HAND}.whose`], hidden: { until: [did(`${HAND}.light`)] },
        text: [
          { says: ['They are in a row by the entrance, at shoulder height, where one would lean on the wall to take off one’s shoes. One has a crooked finger. One lacks the tip of a thumb. The last is very large, and next to it, inside its outline almost, there is a small one.'] },
          { says: ['There are eleven of them, and there are nine small ones in the cave by the sea. You have laid them together, by the thumbs. So that is a family, and that is a family, and the big hand with the small one in it belongs to the smudge that had to be lifted up.'], when: [did(`${HAND}.whose`)] },
        ],
      },
      {
        id: 'bones', by: 'floor', name: 'A shelf with bones on it', use: 'Look at them', hidden: { until: [did(`${HAND}.light`)] },
        text: [
          { says: ['They lie on a ledge, in order of size, and somebody has painted a red dot on every one. You cannot tell what they were.'] },
          { says: ['Old marrow, old teeth: an ox, a boar, a deer, a very old dog. You can tell them now. And there is one that leaves neither. It is stone, and somebody has carved it into the shape of a bone and laid it at the end of the row.', 'It has a red dot too. They had one who never came home, and there had been nothing to put there.'], when: [{ knows: 'kunlun:boneShelf.bones' }] },
        ],
      },
      { id: 'low', by: 'fawn', name: 'Something painted very low down', use: 'Lie on your back', hidden: { until: [{ eye: `${HAND}.lamp`, of: 1 }], hint: 'There are a few strokes there, under the overhang, and they make no sense at all.' }, text: [{ says: ['From above it is a few strokes. You have to lie down with your head on the clay, and hold the light on your chest. Then it is a sky. There are birds in it, seen from below, and the edge of a tree, and somebody’s chin.', 'It is what one sees when one is being carried.'] }] },
      {
      id: 'secondHand', by: 'fawn', name: 'Two hands, side by side', use: 'Hold yours up to it', hidden: { until: [{ chose: 'southernWilds:galleryOfHands.fawn', as: 'hand' }] },
      text: [
        { says: ['Four thousand years lie between the one and the other, and about as much room as one would leave on a bench. Yours is dry by now. It fits. You had not expected to be so relieved.'] },
      ],
    },
    ],
    eyes: [{
      id: `${HAND}.lamp`, place: HAND, name: 'Hold the light lower', skill: 'beastTaming',
      says: 'If you hold the light from the left you see one half of what it does, and from the right the other. Whoever painted these had stood in front of every one of them. Say what will happen next, before you move your hand.',
      answers: [{ id: 'charge', label: 'It is going to charge' }, { id: 'warn', label: 'It is only warning you' }, { id: 'hide', label: 'It wants not to be seen' }, { id: 'drop', label: 'It will come from above' }],
      lots: [
        { id: 'foot', says: 'An ancient tusker. The rock swells under the left forefoot, and there is a stroke of black where the toe has dug itself in.', right: 'charge', why: 'She leads with the left. When the toe goes in she has made up her mind.' },
        { id: 'ears', says: 'The same tusker, or her sister. Her ears stand out from the rock, as wide as doors, and there is red on the inside of them.', right: 'warn', why: 'Wide ears are talk. When they are laid flat, she has finished talking.' },
        { id: 'crack', says: 'There is a crack in the wall, and beside it two dabs of yellow, that go out when you lower the lamp by a finger.', right: 'hide', why: 'It is a shadow tiger. As long as you can see the eyes he has not decided. If they are gone, do not stand still.' },
        { id: 'thread', says: 'A canopy weaver, very small, right at the top. From her hangs one scratched line, and it has a kink in it.', right: 'drop', why: 'The thread is slack. She has let go of it already.' },
        { id: 'antler', says: 'A stag, side on. He has lowered his head so far that the points stand forward, and all four feet are together.', right: 'warn', why: 'With four feet together one cannot run at anybody. He is asking you to go, and one should.' },
        { id: 'stag2', says: 'A stag, side on, with lowered head. The hind legs are painted far apart, and behind them the clay is spattered.', right: 'charge', why: 'It is the hind feet that tell you. The painter was lying on his stomach at the time.' },
        { id: 'branch', says: 'It is only a branch, one would think. The branch has a shadow, and the shadow has a tail.', right: 'drop', why: 'He is lying along it. It is the tail that always forgets.' },
        { id: 'calf', says: 'You see a tusker from behind. Between her legs there are four more legs, thin ones, that do not quite fit.', right: 'hide', why: 'It is not she who hides, it is the one underneath. Go backwards, and do not take your eyes off the ground.' },
        { id: 'elder', says: 'It is a trunk with two knotholes. If you bring the light round from below there is a mouth, and it is open, and it goes on opening.', right: 'warn', why: 'It is a walking elder. He is about to say something. It will take him until the evening, and you may be gone by then.' },
        { id: 'web', says: 'It is an empty web, painted with great care. In the middle there is nothing. There is one hair of red at the very edge of the roof.', right: 'drop', why: 'If the web is empty, she is above it.' },
      ],
      ranks: ['Sees a tusker in the rock', 'Knows it by the feet', 'Lies on their stomach like the rest'],
      gives: [{ topic: `${HAND}.beasts` }, { skill: 'beastTaming' }],
    }],
    grounds: [{
      id: `${HAND}.dark`, place: HAND, name: 'With the lamp out', dao: 'painting', kind: 'soul',
      says: 'You blow out the light. For a while you can still see them, as one does. Then they go on without you.',
      depths: [
        { name: 'Blind', hint: 'Blow it out, and sit still.', minutes: 4, says: 'It is quite black. You are sure that something has turned its head. It is only that you now know where everything is.' },
        { name: 'With the fingers', when: [{ eye: `${HAND}.lamp`, of: 1 }], hint: 'You only know them with the light on. Learn first what each of them is about to do.', minutes: 8, says: 'You go over the wall with one hand. There the rock swells, and that is a shoulder. It was there before the painter. She had only seen it, and helped it out with a little brown.' },
        { name: 'From inside', when: [did(`${HAND}.whose`)], hint: 'There were people sitting here. You have not yet found out who they were, and how many.', minutes: 12, says: 'You are sitting where they sat. Somebody holds up the lamp, and moves it. The children scream, because she charges, and she stops, and they scream “Again!” It was never for the hunting. Or only a little.' },
        { name: 'How large it is', when: [{ realm: 5 }, { knows: 'cloudpiercer:sunkenStream.echo' }], hint: 'You think that you know how far back it goes. You have never asked it. One would have to know what to say to a dark room, and be a little stronger, to hear what comes home.', minutes: 20, says: 'You say one word, and wait. From the walls it comes back at once, and small, with all the beasts in it. From the back of the middle room it does not come back at all. So it goes on there, further than anybody has ever held a lamp. You do not take another step. You sit with your face that way for a long time, as one sits at a window. The word had been “plum”.' },
      ],
    }],
    tasks: [{
      id: `${HAND}.whose`, title: 'Thumb by thumb', land: L, gives: { karma: 1 }, when: { done: [`${HAND}.light`, `${DRUM}.beat`] },
      asks: ['There are eleven large hands by the entrance here. In the cave by the sea there are nine small ones. It is the same red, and the painter had the same way of blowing it out of her mouth, with a little skip at the wrist. You draw round the eleven on a sheet of bark, and take it with you to the sea.'],
      parts: [
        { is: 'marks', says: 'Lay them against each other.', marks: [
          at('crooked', 'The one with the crooked little finger: here it is again, twice, on two small hands side by side. That goes on for as long as there are people.'), at('thumb', 'The one without the tip of his thumb has left it off on purpose on the child’s hand as well. You can see where the child has laughed, and moved.'),
          at('smudge', 'The very large one has a small one inside it. The smallest one, by the sea, is only a smudge with a thumb. It fits.'), at('eleventh', 'One large hand has got nobody. You go along the nine twice. Then you see that this is the hand which blew the paint.'),
        ] },
        { is: 'solve', says: 'So what were they doing, on those days? Put it in order.', right: ['sea', 'forest', 'lie', 'paint', 'home'], wrong: 'Then the children would have been left with the tiger. You turn the bark round.', turns: [
          { id: 'paint', label: 'They paint what they have seen' }, { id: 'lie', label: 'They lie on their stomachs, and watch' }, { id: 'sea', label: 'They bring the children to the dry cave' }, { id: 'home', label: 'They show it to the children' }, { id: 'forest', label: 'They go to the forest, eleven of them' },
        ] },
      ],
      end: 'So the whole gallery is what one says when one comes home: you would never believe what we have seen. You hang up the bark by the door. In the evening light the hands on it look quite new.',
    }],
    changed: [{ id: 'handsOnWall', when: [{ chose: 'southernWilds:galleryOfHands.fawn', as: 'hand' }], model: 'clayHands', by: 'fawn' }],
  },

  // ---- 349. The Swallowing Green
  {
    id: GREEN,
    things: {
      pole: { offers: [`${GREEN}.across`], works: [{ is: 'records', courses: [`${GREEN}.across`] }], text: [
        { says: ['The bag hangs on its peg. There are fewer sparrows on the Green just now. They have got nests, and one goes on ahead of you with her beak full, and shows you the firm places on the way home.'], when: [{ season: 'spring' }, did(`${GREEN}.seed`)] },
        { says: ['The bag hangs on its peg. In the cold the Green is as stiff as a board at the top, and that is when it is worst. The sparrows do not come down on it at all. They walk along beside the poles, in single file.'], when: [{ season: 'winter' }, did(`${GREEN}.seed`)] },
      ] },
      lost: { offers: [`${GREEN}.glove`], text: [{ says: ['There is a cartwheel and a prayer drum. The glove has gone, and the wooden leg had been fetched already. Something new is lying there, washed quite clean. It is your spoon. You had not missed it yet.'], when: [did(`${GREEN}.glove`)] }] },
      clover: { works: [{ is: 'dwell', ground: `${GREEN}.afloat`, when: [did(`${GREEN}.seed`)] }] },
    },
    newThings: [
      { id: 'rail', by: 'pole', name: 'A rope along the bank', use: 'See what it is for', text: [{ says: ['It is tied to the first pole, and goes along the whole of the edge, just under the moss. There is a knot every arm’s length. If you go in, you are to go downward with your hands until you have hold of it, and then along.', '“EVERYBODY COMES OUT HERE,” it says on a board, “SOONER OR LATER.” Someone has crossed out the last two words, to be kind.'] }] },
      { id: 'under', by: 'space', name: 'A clear place in the moss', use: 'Look down', hidden: { until: [{ course: `${GREEN}.across`, tier: 2 }] }, text: [{ says: ['It is as wide as a tray, and one can see to the bottom. There is a road down there, paved, with a milestone. A pike is standing beside the milestone, as if he were waiting for a lift.', 'So once one simply walked across. And then it rained, says the Hall, for a considerable time.'] }] },
    ],
    grounds: [{
      id: `${GREEN}.afloat`, place: GREEN, name: 'A floor that breathes', dao: 'balance', kind: 'sense',
      says: 'You sit in the clover. Nothing here is fastened to anything. If you lean to the left the whole meadow thinks about it.',
      depths: [
        { name: 'Your weight', hint: 'Sit down, and do not hold on. There is nothing to hold on to.', minutes: 4, says: 'You feel exactly how heavy you are. It goes out from you in a ring, and comes back from the bank, and says: that heavy.' },
        { name: 'Theirs', when: [{ course: `${GREEN}.across`, tier: 1 }], hint: 'The sparrows come down all round, and you feel nothing. Go across a few times. It is they who know.', minutes: 8, says: 'A sparrow comes down twenty paces off. You have felt it, through the seat of your trousers. Two more. And something under the moss, long and slow, that has felt it too.' },
        { name: 'Nobody’s', when: [{ realm: 6 }], hint: 'You are still sitting on it. There is a way of sitting with it, and for that you must weigh less in your own mind.', minutes: 12, says: 'For a breath the whole green is quite level. You are on it, and it does not know it. A frog comes up beside your knee and looks round for whoever was there a moment ago.' },
      ],
    }],
    tasks: [
      {
        id: `${GREEN}.across`, title: 'Where they stay down', land: L, again: true, when: { done: [`${GREEN}.seed`] },
        asks: ['It is never the same way twice. The firm places wander about under the moss, like cats under a blanket. You throw, and look, and step. If a bird stays, you may. If it only touches down and is up again, do not. If all of them go up at once, then stand quite still and be a pole.'],
        course: { by: 'marks', tiers: [{ name: 'Came up by the first pole', marks: 3 }, { name: 'Is trusted by one sparrow', marks: 6, gives: { body: true } }, { name: 'Goes where it is green', marks: 9 }, { name: 'Dry shoes', marks: 11, gives: { item: 'glyph_mist_1' } }] },
        parts: [{ is: 'marks', inOrder: true, holding: 'seed', marks: [
          { id: 'first' }, { id: 'two' }, at('three', 'Two of them stay, and one goes up again. You take the place with two. It bounces, and holds.'), { id: 'five' }, at('wag', 'A wagtail is standing there and wagging. That does not count. She does it everywhere.'), { id: 'tussock' },
          { id: 'still', after: 6, says: 'They have all gone up at once. You stand. Something goes past beneath you and lifts you by a finger’s breadth, and sets you down.' }, at('heron', 'A heron is standing on one leg. He is much heavier than he looks. You go and stand beside him.'), { id: 'lily' }, at('late', 'The seed is running out. You throw the last of it a very long way. One comes down. It is the one from before, and she looks round at you.'), { id: 'bank' },
        ], spoilt: { sank: 'It shuts over you without a sound. You go down with your hands along the pole, and there is the rope, and then there are the knots, one after another. You come out by the board, and a sparrow is sitting on it.' } }],
        end: 'You are over. Your shoes are dry, or as good as. Behind you it lies there like something that you could cut into squares and sell.',
      },
      {
        id: `${GREEN}.glove`, title: 'The left-hand one', land: L, when: { done: [`${GREEN}.poles`] },
        asks: ['Of all that lies in the row there is one thing which nobody will ever come and ask for, the Hall thinks: a glove, for the left hand, of good red leather. Who would admit to it? You turn back the cuff. Inside there is a small rabbit, sewn in white thread.'],
        parts: [
          { is: 'marks', says: 'Somebody on this coast sews rabbits.', holding: 'glove', marks: [
            at('needle', '“That is mine,” says Sail Mistress Needle. “I mean, I made it. For one of the three, for a dare. He was to cross the Green in the dark with a goose under his arm.” She bites her lip. “The goose came home by herself.”'),
            at('lou', 'Captain Lou has always kept his left hand in his pocket. He goes red from the collar up. “I told them that a shark had it,” he says. “The glove, I mean.” He takes out the hand, to show you. It is rather pale.'),
          ] },
          { is: 'choose', says: '“Need they be told?” says Captain Lou. Behind him a door has opened, and two people have come in.', options: [
            { id: 'shark', label: '“It was a very big shark”', says: '“It was enormous,” says Captain Lou. He has put on the glove, and holds it up. There are no toothmarks in it. Captain Ban and Captain Mei look at each other for some time. “It was a gentle one,” says Captain Mei.' },
            { id: 'goose', label: '“It was the goose”', says: 'There is a silence. “I KNEW it,” says Captain Ban. “That goose never looked me in the eye again.” They laugh until Fat Quan comes to see who has been hurt. Captain Lou laughs too, in the end, with both hands on the table.' },
          ] },
        ],
        end: 'The next week somebody sends six pairs of good rope to the Hall, for the bank of the Green. There is no name on it. There is a small rabbit.',
      },
    ],
  },

  // ---- 350. Honeyglass Bank
  {
    id: AMBER,
    people: {
      po: {
        offers: [`${AMBER}.warm`, `${AMBER}.peddler`],
        works: [{ is: 'gift', likes: ['lotus_seed_cake', 'spirit_rice', 'hemp_robe', 'honeyed_rice'], says: 'She divides it by five, with a thumbnail. Then she looks at you, and divides it by six.' }],
        lines: [{ says: 'I am very glad that it was you. I have told him so myself every year, and he has such a soft face. One feels like somebody who has trodden on a loaf.', when: [did(`${AMBER}.peddler`)] }],
      },
    },
    things: {
      bank: { text: [
        { says: ['The earth is dark, with a yellow line through it. In one place now there is a small wooden door, no bigger than a book, with a leather hinge. The children made it. Behind it, in the dark, lies the piece that was warm. You are to knock first.'], when: [chose(`${AMBER}.warm`, 'back')] },
      ] },
    },
    newPeople: [{
      id: 'peddler', by: 'bank', name: 'A peddler with a soft face', who: 'He comes in the evening, when everything looks old.', look: 'merchant', hours: [16, 21], lines: [
        { says: 'Amber! Old amber, from the oldest trees, with everybody still in it! Do not hold it up just now. The light is not good for it.' },
        { says: 'Glass! Beetles, in glass! Made by me, last week! They laugh, and then they come nearer, and then they want one with a bee. I have not slept so well since I was apprenticed.', when: [chose(`${AMBER}.peddler`, 'name')] },
        { says: 'I turn the wheel for him now, in place of the child. He has given me one gnat to do. I have been at it for a week. He says that I am nearly at the window.', when: [chose(`${AMBER}.peddler`, 'true')] },
        { says: 'I only come by. I do not sell here. I wanted to see whether they had kept them. She has a bee in hers, that small one with no trousers, and he says good night to it.', when: [chose(`${AMBER}.peddler`, 'send')] },
      ],
    }, {
      id: 'aju', by: 'bank', name: 'Second Uncle Aju', who: 'He polishes. He has one eye that he uses for near, and one for far.', look: 'oldMan', hours: [8, 18], works: [{ is: 'order', maker: `${AMBER}.polish` }, { is: 'bench', craft: 'enchanting', label: 'Sit at the polishing bench' }],
      lines: [
        { says: 'Slowly. If it gets warm it smells, and if it gets hot it is gone. You are rubbing at a forest.' },
        { says: 'Sit down on that side. That is my far eye. I can see you when you have gone home.', when: [days('aju', 2)] },
      ],
      asks: [{ id: 'gnat', ask: 'Ask how one polishes it without harm', says: '“You find out first where he is looking,” says Second Uncle Aju. “Then you put the window there. All my life I have made windows for gnats.” He holds one out to you. It is true. It is looking straight at you, and is very much surprised.' }, { id: 'wet', ask: 'Tell him what a stone is when it is dry', says: '“Wet, everything is jade?” Second Uncle Aju puts down his cloth. “Here it is all honey, for as long as the stream has got it.” He calls it out of the window to the four of them: first into the wind with it, and then shout. It has become a good deal quieter down there. “Now they only shout when it is true,” he says, after a day of that. He misses it a little.', when: [{ knows: 'leviathanCoast:townStoneshelf.dry' }] }],
    }],
    newThings: [{
      id: 'warmOne', by: 'tin', name: 'The jar in the warm sand', use: 'See how it is getting on', hidden: { until: [chose(`${AMBER}.warm`, 'keep')] },
      text: [
        { says: ['It lies there in a jar, in warm sand, in the window. Four children breathe on it by turns. There is a list. As far as anyone can say it is exactly as it was, and the children say that it is better.'] },
        { says: ['It is spring. There is a crack across the drop, as fine as a hair. Nobody has touched it. The smallest one has moved his bed.'], when: [{ season: 'spring' }, chose(`${AMBER}.warm`, 'keep')] },
      ],
    }],
    makers: [{
      id: `${AMBER}.polish`, place: AMBER, who: 'aju', name: 'The polishing shed',
      says: 'He has chalk, a wet rag and a wheel that is turned by a child. What falls off in polishing is swept up. “That is for varnish,” says Second Uncle Aju. “Nothing is thrown away here. It has waited too long for that.”',
      makes: [
        { what: 'boat_pitch', n: 4, uses: [['pine_resin', 6]], hours: 1 },
        { what: 'stone_cup', n: 2, uses: [['blue_clay', 3], ['pine_resin', 1]], hours: 2 },
        { what: 'spirit_inkstick', n: 2, uses: [['pine_soot_inkstick', 3], ['pine_resin', 3]], hours: 3 },
        { what: 'cinnabar_inkstick', n: 1, uses: [['spirit_inkstick', 2], ['pine_resin', 4]], hours: 8, bond: 1 },
      ],
      done: 'He looks at it with the near eye, and then he holds it out at arm’s length and looks with the far one. They have agreed, he says.',
    }],
    tasks: [{
      id: `${AMBER}.peddler`, title: 'They all look the same in the evening', land: L, gives: { skill: 'divination' }, when: { hours: [16, 21], done: [`${AMBER}.pan`] },
      asks: ['“There are four sorts,” says Grandmother Po, “and three of them look the same in the evening. That is when he comes.” There he is, by the stream, with a tray round his neck. The people from Upperleaf buy from him on the stairs, and then they come here and are proud of it. “I tell him so every year,” she says. “Then he weeps, and then I weep.” She pushes you a little. The four children go along with you.'],
      parts: [
        { is: 'marks', says: 'You may try three of them, he says. He says it like somebody at the tooth-puller’s.', marks: [
          at('brine', 'The children have brought their cup of brine. Real amber swims in it, on its side, like somebody bathing. This one goes to the bottom at once, and is offended. Glass.'),
          at('beetle', 'There is a beetle in this one, with his legs spread out neatly, three to a side, as in a drawing. Nobody who has fallen into something sticky lies like that. He was laid there, and by a tidy person.'),
          at('thumbprint', 'You press your thumb on the third, and all of them count to twenty aloud. There is a thumb on it. “Come back in a few thousand years,” says the second eldest.'),
        ] },
        { is: 'choose', says: '“I know,” says the peddler. “I make them. At night.” He has begun to weep. “But who would buy one, if I said what it was?”', options: [
          { id: 'name', label: '“Say it, and see.”', says: 'He has to begin three times. “A beetle,” he says, “in glass. By me.” It is very quiet. “How much is the one with the bee?” asks the eldest.' },
          { id: 'true', label: 'Let him hold a real one', says: 'The smallest gives him his half a gnat, and he holds it up. He is gone for so long that they bring him a stool. “He was pulling,” he says at last. “That was a whole afternoon.” He takes the tray from round his neck, and looks for somewhere to put it.' },
          { id: 'send', label: 'Send him away', says: 'He goes. One can see the tray for a long time, going along the stream. In the morning five drops are lying on the good tin, one for each child, and he had counted right. “Not old,” it says on the leaf under them. “Made for you.”' },
        ] },
      ],
      end: 'Grandmother Po has been watching from behind the cloths. She does not weep this year. She has got out a handkerchief for it, and stands there, and does not know what to do with it.',
    }, {
      id: `${AMBER}.warm`, title: 'One that is warmer', land: L, when: { hours: [7, 19], done: [`${AMBER}.seed`] },
      asks: ['“They are all warm,” says Grandmother Po. “That one is warmer.” It is as big as a plum, and brown, and nothing can be seen in it, except that it is a little darker in the middle. She has put it out in the frost all night, and in the morning there was a round place in the frost. The children have stopped going near it. The smallest one goes to it all the time.'],
      parts: [
        { is: 'marks', says: 'Find out what it does. But do not open it.', marks: [
          at('light', 'You hold it to the sun. In the middle there is something curled up. It might be a fern. It might be a fist.'), at('water', 'You lay it in water, and the water moves, in small rings, very slowly: one, and after a hundred breaths another.'), at('stone', 'You lay it beside an ordinary one. After an hour the ordinary one is warm on that side too.'),
        ] },
        { is: 'marks', nextDay: true, says: 'Ask somebody who has time.', marks: [at('sage', 'The Root Sage holds it. That takes the whole morning. “Asleep,” he says, and then, very seriously, with a finger on his lips: “Sssh.”')] },
        { is: 'choose', says: 'So there is somebody in there, and he is asleep, and has been since before there were people. Five of them are looking at you.', options: [
          { id: 'back', label: 'Put it back in the bank', says: 'You push it in as deep as your arm will reach. The children have made a door for it, with a hinge. “So that he can get out,” says the second eldest, “if he wants to.”' },
          { id: 'keep', label: 'Keep it warm, and wait', says: 'It gets a jar, with sand in it, in the window. There is a list of who breathes on it when. Grandmother Po has put herself down for the nights.' },
        ] },
      ],
      end: '“And if it takes a thousand years?” asks the eldest. “Then somebody will have to tell the next ones that they are to go quietly,” says Grandmother Po. She counts them. This time she counts one more.',
    }],
  },

  // ---- 351. The Walking Grove
  {
    id: GROVE,
    topics: [{ id: `${GROVE}.grove`, place: GROVE, name: 'Which way the grove goes', says: 'Uphill in the dry years, by about a cart’s length more than it goes down again in the wet ones. It is always the one at the edge that sets off, and always at night.' }],
    roams: [{
      id: `${GROVE}.walk`, place: GROVE, name: 'The walking wood', days: 4,
      stops: [
        { id: 'flat', near: 'out on the flats, west of the tents’ old ground', says: 'It is standing out on the flats, with nothing round it. A hare lives there now, who has never had a wood before.' },
        { id: 'stream', near: 'down by the stream below the Count', says: 'It is standing by the stream, with its feet in the water, as one does after a long way.' },
        { id: 'slope', near: 'half way up the slope, among the stones', says: 'It is standing on the slope. All fourteen lean a little into the hill, and look as if they had just stopped talking.' },
        { id: 'crest', near: 'up on the crest, where one sees the sea', says: 'It is standing on the crest, in a row. From there one can see the sea. You do not know whether that is why.' },
      ],
    }],
    things: {
      grove: {
        offers: [`${GROVE}.trail`],
        text: [
          { says: ['Fourteen, up on the crest, all in a row. You sit down at the end. It is a good view. None of you says anything.'], when: [{ stop: `${GROVE}.walk`, at: 'crest' }, did(`${GROVE}.ribbon`)] },
          { says: ['Fourteen, and all of them are up to the ankles in the stream. Yours has let its ribbon hang in the water.'], when: [{ stop: `${GROVE}.walk`, at: 'stream' }, did(`${GROVE}.ribbon`)] },
        ],
      },
      hollow: { works: [{ is: 'dwell', ground: `${GROVE}.among`, when: [did(`${GROVE}.sleep`)] }] },
      patch: { offers: [`${GROVE}.fifteenth`] },
    },
    newThings: [{
      id: 'fifteen', by: 'grove', name: 'A small one, at the back', use: 'Look at the small one', hidden: { until: [did(`${GROVE}.fifteenth`)] },
      text: [
        { says: ['It is about as high as your knee, and stands very straight, in the middle, where the wind does not get at it. When all of them stand still, it stands stillest of all. It is practising.'] },
        { says: ['Fourteen are standing in the stream, and on the bank stands a small one, by itself, with one root stretched out, and is feeling whether it is cold.'], when: [{ stop: `${GROVE}.walk`, at: 'stream' }] },
      ],
    }],
    changed: [{ id: 'littleTree', when: [did(`${GROVE}.fifteenth`)], by: 'fifteen' }],
    grounds: [{
      id: `${GROVE}.among`, place: GROVE, name: 'Between fourteen trees', dao: 'freedom', kind: 'dao',
      says: 'You sit down with your back against yours. They know that you know. All the same, they are not going to do it while you look.',
      depths: [
        { name: 'Still', hint: 'Sit, and keep still. They do it very well, and you may learn it from them.', minutes: 5, says: 'You keep still. So do they. It is a sort of game, and you notice by degrees that you are the only one who is making an effort.' },
        { name: 'Almost', when: [{ knows: `${GROVE}.grove` }], hint: 'You do not know yet where they are off to, and they can tell. You should first go after their tracks for a while.', minutes: 10, says: 'It is not that they are standing still. They are only on their way so slowly that they never have to stop. You think of all the times that you have arrived somewhere, and were at once uneasy.' },
        { name: 'Along with them', when: [{ realm: 6 }], hint: 'They set off as soon as you nod. To be there when it happens you have to be awake in another way.', minutes: 15, says: 'You do not lie down, and you do not sleep, and you do not look. There is a rustling, as if somebody were gathering up a skirt. The hill goes past. Nobody has a hold of you, and you do not fall behind.' },
      ],
    }],
    tasks: [
      {
        id: `${GROVE}.trail`, title: 'After a wood', land: L, gives: { topic: `${GROVE}.grove` }, when: { done: [`${GROVE}.ribbon`] },
        asks: ['It leaves tracks. One only has to know that they are tracks: fourteen round places of black earth, and then again fourteen, a day’s walk of a tree further on. The newest are soft. The oldest have got thistles on them as high as your chest. You start with the thistles.'],
        parts: [
          { is: 'marks', says: 'Go along the old places, from the oldest to the newest.', inOrder: true, marks: [
            at('thistle', 'By the stream. The thistles are three summers old. Here the earth is cracked. That was the dry year.'), at('clover', 'Half way up, and clover on it. It was dry then too. You can see how they stood close together.'), at('daisy', 'On the crest there are daisies. In all the hollows up here it is still damp. They had found that out.'), at('soft', 'And down again by a little, on the other side. That was this spring, with all the rain. But it is not as far down as they had come up.'),
          ] },
          { is: 'solve', says: 'So how does it go, if you put the years one after another?', right: ['dry', 'up', 'wet', 'down'], wrong: 'Then they would be standing in the sea by now. You look at the thistles once more.', turns: [{ id: 'wet', label: 'It rains again' }, { id: 'up', label: 'They go up, where it is damp' }, { id: 'down', label: 'They come down, but not all the way' }, { id: 'dry', label: 'The stream dries up' }] },
        ],
        end: 'In a thousand years they will be up in the mountains. Nobody has told them that it is colder there. Or somebody has, and they are going to have a look at it all the same.',
      },
      {
        id: `${GROVE}.fifteenth`, title: 'Left behind', land: L, when: { done: [`${GROVE}.trail`] },
        asks: ['There is something in the last patch. It is as long as a finger, and has two leaves and one root, and that is stretched out towards the east. It has got as far as the edge. They must have set off in the night, and it had overslept.'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'seedling', marks: [at('dig', 'You take a good deal of the black earth with it, in your hat. It holds on to your finger. That may be the wind.'), { id: 'carry' }, at('grove', 'You set it down at the edge, and go off a little way, and turn your back. You hum something. It seems to you to be the right thing to do.')], spoilt: { ran: 'You ran, and it lost a leaf. You go back, and take more earth, and go at a walk. It is not in a hurry. Nobody here is.' } },
          { is: 'marks', nextDay: true, says: 'And in the morning.', marks: [at('middle', 'It is standing in the middle. Fourteen of them are standing round it in a ring, much closer than before, and all of them are looking somewhere else.')] },
        ],
        end: 'You count them. There are fifteen. The one with your ribbon on it has bent down a branch, exactly as low as your shoulder, and leaves it there for a moment.',
      },
    ],
  },

  // ---- 352. The Barrow of the Wood's Bride
  {
    id: BRIDE,
    things: {
      loom: {
        offers: [`${BRIDE}.dance`], works: [{ is: 'records', courses: [`${BRIDE}.dance`], label: 'Feel for your own rows' }, { is: 'craft', craft: 'weaving', when: [did(`${BRIDE}.weave`)] }],
        text: [{ says: ['It is finished, and the end has been knotted. But the loom has been strung again, with plain thread, and the bench has been pushed in by just as much as your legs are longer than hers.', 'On the breast beam lies a scrap with your row on it, and beside that another row, in green. It is an answer.'], when: [did(`${BRIDE}.bed`)] }],
      },
      cups: { offers: [`${BRIDE}.white`] },
      window: { text: [{ says: ['Roots, and dark earth, and somebody behind it who cannot lie still. One does not ask what he wants. One looks at what his hands are doing. So you sit down on the stool, and look.', 'One thin root goes up and down beside the pane, and up, and down, and at the end of every stroke it makes a small loop. It is some time before you see it. That is how one holds a needle. The thimble on the sill has been moved over to that side.'], when: [{ knows: 'fallenBattlefield:orderOfTheLevelGrave.quiet' }] }] },
    },
    newThings: [
      {
        id: 'leaves', by: 'window', name: 'The bed of leaves', use: 'Look at the bed', offers: [`${BRIDE}.bed`], hidden: { until: [did(`${BRIDE}.weave`)] },
        text: [
          { says: ['It is made of beech leaves, and has two hollows in it. The one is as long as a woman. The other has no end. It goes in under the wall, and where the shoulder would be there is a knot in the root, worn quite smooth.'] },
          { says: ['The leaves are fresh. In the longer hollow there is moss, as thick as a blanket, and in the shorter lies the end of the cloth, folded back, as if somebody had just got up.'], when: [did(`${BRIDE}.bed`)] },
        ],
      },
      {
        id: 'larder', by: 'cups', name: 'The room with the shelves', use: 'Look along the shelves', hidden: { until: [did(`${BRIDE}.weave`)] },
        text: [
          { says: ['It is the fourth room, and it was for the things that she had brought with her. A spindle. A string of dried mushrooms. A child’s slate, on which somebody has been learning to write: her name, forty times, in letters like twigs. They get better. The last one can be read.'] },
          { says: ['A spindle, a string of mushrooms, and the slate. Beside the reel lies a cocoon. From the outside in, and never on a windy day: you know now what the slate is about, on the back, where he has drawn it for himself. He had been listening when she talked about her work.'], when: [{ knows: 'cloudpiercer:quSilkCourt.silk' }] },
        ],
      },
      { id: 'paperChair', by: 'shoes', name: 'A chair by the root door', use: 'Look at the chair', hidden: { until: [did(`${BRIDE}.white`)] }, seat: 'It is made of paper, and holds you quite well. From here you see the shoes, and the door, and a bit of the wood, and it is as though you were waiting for somebody, and were not at all worried.', text: [{ says: ['It is white, and light, and there is nobody in it. A strip of clean paper has been put round one leg, where it had got damp. It was not there yesterday. In the sand outside there are marks, as if from a great many people who weighed nothing.'] }] },
    ],
    changed: [{ id: 'paperChairLeft', when: [did(`${BRIDE}.white`)], model: 'emptyChair', by: 'paperChair' }],
    tasks: [
      {
        id: `${BRIDE}.dance`, title: 'Over two, under two, over three', land: L, again: true, when: { done: [`${BRIDE}.weave`] },
        asks: ['She did not weave pictures, only rows. But in one place, quite early on, it goes over two, under two, over three, and over two, under two, over three, for as long as your arm. You tap it out on the beam with a finger, and it is a tune. It is a dance. The loom gives a jerk. There is a shuttle in your hand, and behind the wall somebody is holding his breath.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'shuttle', marks: marks('beat1', 'beat2', 'beat3', 'beat4', 'beat5', 'beat6', 'beat7', 'beat8', 'beat9'), spoilt: { trod: 'You came down on the wrong foot, and there is a loop in it as big as an egg. The loom stands still. Behind the wall something creaks, twice, and you know that sort of creak. He is laughing. He has done that as well.' } }],
        course: { by: 'marks', hand: 'tap', tiers: [{ name: 'Up to the crumb', marks: 3 }, { name: 'Up to where he trod on her foot', marks: 6 }, { name: 'To the end, and he kept time', marks: 9, gives: { item: 'spirit_thread' } }] },
        end: 'Under your hand there is one row that somebody else has woven. It is dreadful. It has loops in it, and a twig. He had wanted to try, and she left it in, and went on, and in the next row there is a mistake at every turn, because she could not see for laughing.',
      },
      {
        id: `${BRIDE}.white`, title: 'Tea for forty', land: L, when: { done: [`${BRIDE}.weave`] },
        asks: ['In the cloth there is a white border, forty small strokes, two and two, and a square in the middle. Of all the guests that she ever had these are the only ones who have been given a border. And on the shelf behind the two cups stand forty more, very small ones, folded out of paper.'],
        parts: [
          { is: 'marks', says: 'Find out who they were.', marks: [
            at('border', 'You count: a pair, a pair, and four that belong to the square. It is a chair, and there is nobody in it. She has put a single red stitch on the seat.'), at('cups', 'The forty cups have a ring in them, all of them, up to half way. So they did drink. One of them has been mended at the foot with a strip of clean paper.'), at('path', 'Outside the root door an old path goes off to the north, over the hills, to where the fens are. It is trodden very broad, and not deep at all.'),
          ] },
          { is: 'choose', says: 'So they came through here, with their empty chair, looking for a bride. And she was one, and already had somebody. What will you put on the shelf for them?', options: [
            { id: 'tea', label: 'Forty drops of tea', says: 'It takes the whole afternoon. The cups are no bigger than thimbles. When you put down the last, the first is empty.' },
            { id: 'stitch', label: 'A red stitch on a scrap of white', says: 'You lay it on the topmost cup. In the morning it is gone. In its place lies a small white flower, very accurately cut out, with five petals and a crease.' },
          ] },
        ],
        end: 'When you go out, a paper chair is standing by the root door, beside the red shoes. It has been set down so that whoever sits on it can see the way north. You believe that they will be back for it.',
      },
      {
        id: `${BRIDE}.bed`, title: 'Fresh leaves', land: L, when: { hours: [6, 20], done: [`${BRIDE}.window`] },
        asks: ['The leaves in the bed are nine hundred years old, and have become a sort of brown lace. Behind the wall it has creaked, in a way that you know from people who will not ask for something. She used to change them every autumn. He cannot very well get out to fetch any.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'leaves', marks: [
          { id: 'old' }, at('beech', 'You take only beech. You do not know how you know that. An armful, and another. A squirrel helps, or thinks that you are stealing.'), at('moss', 'And moss, for the long side. Where you press it down, something on the other side presses back, as one tests a mattress.'), { id: 'cloth', after: 6, says: 'You lay the end of her cloth over it, and turn it back at one corner. It smells of the forest when the first leaves are down.' },
        ] }],
        end: 'You go through the four rooms once more, and put things straight that were straight already. When you are at the door the loom gives a tap behind you. Somebody has strung it.',
      },
    ],
  },

  // ---- 353. The Honey Hunters
  {
    id: HONEY,
    people: {
      yan: {
        offers: [`${HONEY}.pot`, `${HONEY}.cliff`, `${HONEY}.yam`],
        works: [{ is: 'gift', likes: ['twisted_rope', 'beeswax', 'minor_healing_pill', 'roast_beast_meat'], says: 'She tugs at it, bites it, and hangs it on her belt, whatever it is. “Good,” says Yan Shan. “I shall think of you, on the way down.” From her that is not a small thing.' }],
        asks: [
          { id: 'father', ask: 'Ask about the boys’ father', says: '“He held it for eleven years,” says Yan Shan, “and never once wavered. Then he wanted to go down himself for once, to see what I always see.” She coils up the rope. “He saw it. He called up to me what it was like. It was a long call. I have still got it.”', when: [{ bond: 'yan', of: 2 }] },
          { id: 'half', ask: 'Ask why only half', says: '“Because I am coming back,” says Yan Shan.', when: [did(`${HONEY}.smoke`)] },
        ],
      },
      elder: { works: [{ is: 'records', courses: [`${HONEY}.cliff`] }] },
    },
    things: {
      groove: { text: [{ says: ['It goes over the edge, as smooth as the inside of a cup. Beside it there is a second groove now. It is quite shallow, and only someone who knew could feel it. That is yours.'], when: [{ course: `${HONEY}.cliff`, tier: 2 }] }] },
      edge: { text: [
        { says: ['The combs are dark and closed, and there is only a very low humming, like a kettle a long time before it boils. In winter nobody goes down. Yan Shan comes up here all the same, on the first of the month, and listens whether they are still in.'], when: [{ season: 'winter' }] },
      ] },
    },
    newThings: [{
      id: 'share', by: 'groove', name: 'Nine leaves in a row', use: 'See who gets what', works: [{ is: 'craft', craft: 'bees' }], hidden: { until: [did(`${HONEY}.smoke`)] },
      text: [{ says: ['Whatever comes up is laid out on nine dock leaves. One for the quiet tree. One for whoever held the rope. One for the bees, back over the edge, though they do not care for it. Two for the pot, and four to sell.', 'There is no scale. “If you have to weigh it,” says Yan Shan, “then you have been working with the wrong people.”'] }],
    }],
    tasks: [
      {
        id: `${HONEY}.pot`, title: 'What goes into the pot', land: L, when: { hours: [6, 12], done: [`${HONEY}.rope`] },
        asks: ['“If it burns, they are angry,” says Yan Shan. “If it goes out, they are angry and can see you.” She turns out the pot before your feet. “I have packed it for you so far. My mother let me do it myself once, wrongly, so that I should know. I shall not do that to you. Think about it first.”'],
        parts: [{ is: 'solve', says: 'From the bottom up.', right: ['ember', 'bark', 'dung', 'green', 'lid'], wrong: 'It goes “puff”, and there is a black ring on your forehead. The younger boy looks at it with envy.', turns: [
          { id: 'green', label: 'Green leaves, wet' }, { id: 'ember', label: 'An ember' }, { id: 'lid', label: 'The lid, a finger open' }, { id: 'bark', label: 'Dry bark, to feed it' }, { id: 'dung', label: 'Dung, so that it is slow' },
        ] }],
        end: 'It comes out white and cool, and creeps along the ground, and smells of autumn. On the nearest comb ten thousand of them turn round, and begin to eat, as people do who think that it may be a long journey.',
      },
      {
        id: `${HONEY}.cliff`, title: 'Down, across, and up', land: L, again: true, when: { hours: [6, 12], done: [`${HONEY}.smoke`] },
        asks: ['“Today not one comb but five,” says Yan Shan, “along the ledge. The smoke lasts for as long as it lasts. You swing, you say thank you, you cut half, you swing. If you hear me sing, that is the wind getting up.” The elder boy has set his foot against the stone. He says that it is for the view.'],
        course: { by: 'time', tiers: [{ name: 'All five, and much stung', within: 90 }, { name: 'Out before the smoke', within: 60, gives: { item: 'clear_honey' } }, { name: 'She did not have to sing', within: 42, gives: { body: true } }, { name: 'Like their father', within: 32 }] },
        parts: [{ is: 'marks', inOrder: true, holding: 'smokePot', marks: [{ id: 'edge' }, { id: 'comb1' }, at('comb2', 'Thank you. The curtain moves aside. There is a hornet in it. The curtain closes again, and opens, and there is no hornet.'), { id: 'swing' }, { id: 'comb3' }, at('comb4', 'Below you a hawk is going round. He looks up, to see whether you are something.'), { id: 'comb5' }, { id: 'ledge' }, { id: 'up' }] }],
        end: 'You lie on the grass, and the grass is quite still. The younger boy counts your stings aloud. He can count up to twenty now, thanks to you.',
      },
      {
        id: `${HONEY}.yam`, title: 'Dark, for the dumplings', land: L, pay: { itemId: 'mountain_plum' }, when: { hours: [6, 12], done: [`${HONEY}.rope`] },
        asks: ['“Red Yam at the Watch wants the dark,” says Yan Shan. “She puts it in the ones for the forest. She has got it into her head that he has a sweet tooth.” She lays three combs of it in your arms. “Upperleaf always asks for the clear,” she says. “People who live high up do not like to be reminded of anything.”'],
        parts: [
          { is: 'marks', holding: 'comb', marks: [at('kitchen', '“From the shady side,” says Cook Red Yam. She can tell by your boots. She shuts some of it up in a dumpling, and puts it in your hand, hot. “That one is not for you,” she says. “It goes on the last post. I have never seen who. One lays it down, and walks away, and does not turn round.”')] },
          { is: 'marks', inOrder: true, holding: 'dumpling', marks: [at('lastPost', 'You lay it down. The wood is just as it was, only that it has stopped doing whatever it had been doing.'), { id: 'notRound', after: 8, says: 'You walk. You had not known that one’s own back could be so large. Nobody steps on a twig. It is done with great care.' }], spoilt: { turned: 'You turned round. There is the post, and there is the dumpling. Nobody is there, in the way in which nobody is there when somebody is standing quite still. “Now it will be cold,” says Cook Red Yam, and gives you another.' } },
          { is: 'marks', nextDay: true, marks: marks('leafPost') },
        ],
        end: 'There is a leaf on the post, folded four times, very small, as one does with something that one would like to keep. It has been licked. On top of it, so that it should not blow away, stands a plum. It has been stood up the right way, with the stalk on top.',
      },
    ],
  },

  // ---- 354. The Oyster Racks
  {
    id: OYSTER,
    people: {
      haoyi: {
        offers: [`${OYSTER}.rattle`], works: [{ is: 'supply', house: `${OYSTER}.netmend` }, { is: 'judge', eye: `${OYSTER}.dish`, label: 'Go through this year’s with her', when: [{ knows: 'thousandIsles:townPearlhaven.pearls' }] }],
        lines: [
          { says: 'A button. All those years, and it was a button. I have written to him. I have only asked whether he is short of one.', when: [chose(`${OYSTER}.rattle`, 'saw')] },
          { says: 'We tell each other everything now. It is dreadful. I knew nothing about the vinegar. I had been so happy about the vinegar.', when: [chose(`${OYSTER}.rattle`, 'tell')] },
          { says: 'I was at rack nineteen this morning. I did not lift it out. I held my ear to it, and shook it a little. She is still going round it, whatever it is.', when: [chose(`${OYSTER}.rattle`, 'back')] },
        ],
        asks: [{ id: 'tide', ask: 'Tell her how one foretells a tide', says: '“By the moon, less what the wind says,” repeats Hao Yi. She has a slate on the wall with nineteen years of tides on it, all of them written down afterwards. She does a sum, and then another. “So the low one is on the tenth,” she says. “Before breakfast.” Both her sisters have stopped talking.', when: [{ knows: 'leviathanCoast:standingWater.tides' }] }],
      },
      haoer: { offers: [`${OYSTER}.smoke`], works: [{ is: 'bench', craft: 'cuisine', label: 'Use her stove' }, { is: 'gift', likes: ['spirit_wood', 'dark_honey', 'mountain_plum', 'pine_resin'], says: '“For the smoke?” says Hao Er. Nobody has ever brought anything for the smoke. She lays it on the fire by itself, and pulls you up a stool, and the two of you sit there and smell what you have brought.' }] },
      haosan: { offers: [`${OYSTER}.racks`], works: [{ is: 'records', courses: [`${OYSTER}.racks`] }, { is: 'ride', line: `${OYSTER}.raft` }] },
    },
    things: {
      racks: { text: [
        { says: ['The racks are half empty, and rightly so. In the summer they have their young, and are milky, and one leaves them in peace. On the nearest hangs a sign, turned to the water: “DO NOT DISTURB.”'], when: [{ season: 'summer' }] },
        { says: ['Bamboo, rope and patience. You know where the low ones are now, and which way the water goes out: from the third rack first, then round behind the smoke house. They come up one after another, and you nod to them.'], when: [{ course: `${OYSTER}.racks`, tier: 2 }] },
      ] },
    },
    newThings: [{
      id: 'stake', by: 'landing', name: 'The tide stake', use: 'See how the water stands', text: [
        { says: ['It is a post with nineteen years of notches on it. Twice a day the brown water goes out from under the house, as far as you can see, and the sixty racks stand there on the mud and drip. And twice a day it comes back and says nothing about where it has been.', 'Right at the bottom there is one notch, with a cross. That was the night on which San was born.'] },
        { says: ['It is a post with nineteen years of notches on it, and beside the topmost there is a new row, in chalk. They are the ones that have not happened yet. So far all of them have been right, except for one, and on that day there was a goose sitting on the post.'], when: [{ knows: 'leviathanCoast:standingWater.tides' }] },
      ],
    }],
    supplies: [{
      id: `${OYSTER}.netmend`, place: OYSTER, name: 'The long house on legs',
      says: 'Three sisters, sixty racks, and a boat that goes to Netmend once a week and comes back with a list. They have divided up the work. Yi reads out the list, San argues with it, and Er has already seen to it.',
      wants: [
        { goods: [['twisted_rope', 8]], says: 'Rope, for the racks. The sea has had eleven of them, and has only given back the knots.' },
        { goods: [['thin_cane', 20], ['wooden_parts', 8]], says: 'Cane, and pegs. It is for the third plank. They have decided on it. It has been a great day.' },
        { goods: [['spirit_wood', 12]], says: 'Oak, or something like it, for the smoke. “Not pine,” says Hao Er through the wall. “With pine they taste of an inn.”' },
        { goods: [['minor_healing_pill', 3], ['hemp_robe', 2]], says: 'It is for the bandage drawer. The naval captain has written that he is coming.' },
      ],
      ranks: ['Knows about the third plank', 'Is talked to by all three at once', 'The fourth bucket'],
      thanks: ['“You stepped over it,” says Hao Yi. “Without looking!” They have called San, so that you can do it again.', 'All three of them are telling you something, and you find that you can follow it. It is like hearing three streams at once. It was about the price of vinegar.', 'There is a fourth bucket, turned over, by the door to the shed. There is a cushion on it, and nobody says anything about it, except that all three do.'],
    }],
    rides: [{
      id: `${OYSTER}.raft`, place: OYSTER, name: 'On the oyster raft', by: 'raft', fare: 0, hours: [7, 17], sky: ['clear', 'mist', 'rain', 'dust', 'ash', 'motes', 'snow'],
      says: '“I am going anyway,” says Hao San, “and I am going faster than you think.” It is a raft, with a pole. Nobody has ever yet raced on it. She does not see why that should be a reason.',
      stops: [{ place: CORD, name: 'Up the creek to Cord’s End' }, { place: COVE, name: 'Round the cape to the cove' }],
      talk: [
        '“That was the record,” says Hao San. It has to be, she says, since nobody else has ever counted.',
        'She poles, and you sit on a basket, and out of the basket something squirts you, at regular intervals, quite cold.',
        '“Yi says that I ought to marry. Er says that I ought not to. So I am going to Cord’s End for vinegar,” says Hao San.',
        'You drift for a bit. In the brown water stands a heron, up to the knees, and looks like the naval captain. You have both had the same thought.',
      ],
    }],
    tasks: [
      {
        id: `${OYSTER}.rattle`, title: 'What it was that hurt her', land: L, gives: { karma: 1 }, when: { hours: [7, 19], done: [`${OYSTER}.pearl`] },
        asks: ['In the drawer, under the bandages, lies a pearl as big as a plum and as crooked as a knee. It came up out of rack nineteen. “People ask how big, and how round,” says Hao Yi. “I ask what it was that hurt her.” She shakes it. It rattles. “And this time I should really like to know,” she says. In the next room both of her sisters have stopped talking.'],
        parts: [
          { is: 'marks', says: 'Somebody has lost something. Ask them one at a time, where the others cannot hear.', marks: [
            at('atSan', '“I have never lost anything,” says Hao San at once. Then she looks to see where the others are. “A tooth,” she says. “In a race. I told them that I had had it pulled.”'),
            at('atEr', '“A thimble,” says Hao Er, through the smoke. “Mother’s. I was sewing on the landing, at night, so as not to wake them. I said that the goose had taken it.” She turns a fish. “It was a very good goose,” she says.'),
            at('atYi', 'Hao Yi goes right to the end of the landing with you. “A ring,” she says. “I did not lose it. I threw it. The naval captain had a very fine speech ready, and I had forty baskets to do.”'),
          ] },
          { is: 'choose', says: 'A tooth, a thimble, or a ring, and each believes that it is hers. All three are standing round the table and looking at you.', options: [
            { id: 'saw', label: 'Saw it open', says: 'San holds it, and Er saws, and Yi looks out of the window. It falls into two halves. It is none of the three. It is a brass button, with an anchor on it. “Oh,” says Hao Yi, and goes red as far down as one can see.' },
            { id: 'tell', label: '“You had better tell each other.”', says: 'It is quiet for longer than it has ever been in that house. Then it is louder. “A GOOSE?” one hears as far as the landing. “You had a RING?” When it gets dark they are still at it, and there is one lamp, and they have forgotten the pearl.' },
            { id: 'back', label: 'Put it back in rack nineteen', says: 'You wade out, and all three come with you, up to the knees, in their aprons. “She has not finished with it,” says Hao Yi. The oyster shuts. Hao San salutes. She could not say why.' },
          ] },
        ],
        end: 'You are given an oyster, by each of them, and each of them says that it is the best one. You have not told any of them about the others. It is a good deal to carry, on one landing.',
      },
      {
        id: `${OYSTER}.racks`, title: 'Before the water is back', land: L, again: true, when: { hours: [6, 19], done: [`${OYSTER}.shuck`] },
        asks: ['“It is out,” says Hao San. Sixty racks are standing on the mud, and every one of them wants turning, so that the weed should have the sun and the oysters should not. “You do the ones on the left. When it comes up to your ankles, that is a hint. When it is up to your knees, you ought to have been gone.”'],
        course: { by: 'time', tiers: [{ name: 'Wet to the knee', within: 80 }, { name: 'Wet to the ankle', within: 54, gives: { item: 'lake_crab' } }, { name: 'Dry', within: 40, gives: { body: true } }, { name: 'San has said “Hm!”', within: 30 }] },
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'ladder' }, { id: 'rack3' }, at('rack9', 'You turn it. Forty of them shut, one after another, all along the row, like doors in a street when the tax man comes.'), { id: 'rack14' }, { id: 'channel' }, at('rack22', 'There is a crab on it. He has raised both his claws. You are of the same opinion, but it has to be done.'), { id: 'rack27' }, { id: 'rack30' }, { id: 'plank' }] }],
        end: 'It comes in behind you, quite softly, without a wave. A moment ago you were standing there. Now a fish is.',
      },
      {
        id: `${OYSTER}.smoke`, title: 'Forty with pepper', land: L, again: true, order: {}, when: { hours: [6, 18], done: [`${OYSTER}.shuck`] },
        asks: ['Hao Er pulls you in, and shuts the door of the smoke house. “Fat Quan at the cove has written,” she whispers. “Forty, with pepper. If Yi hears of it she will want to talk to him about the price, and if San hears of it she will want to race him.” She puts the basket in your arms, and lays a cloth on it, and on the cloth a very ordinary fish.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'basket', marks: [at('landing', '“What have you got there?” call both of them. “A fish,” you say. It is true, as far as it goes.'), at('quan', 'Fat Quan lifts the cloth. All three captains have turned their heads, like dogs. “Fish,” says Fat Quan, and lays the cloth down again.')], spoilt: { dropped: 'It has tipped over, in full view of the whole landing. “Those are never fish,” says Hao San. Hao Er has to laugh so much that she cannot be angry. Begin again, by the back.' } }],
        end: 'The next time there is an oyster on the sill of the smoke house, on a leaf, with a great deal of pepper. It is for people who come round the back.',
        later: { asks: ['“Again,” whispers Hao Er. “They have fought over the last one, he writes. It was a tie.”'], ends: ['Captain Ban has a page for them, under ‘Medicine’.', '“HAVE YOU EATEN?” asks the parrot. It has pepper on its beak.', '“Tell her that they are too good,” says Fat Quan. “I have had to set a guard.” The guard is chewing.'] },
      },
    ],
    eyes: [{
      id: `${OYSTER}.dish`, place: OYSTER, name: 'What she has made of it',
      says: '“Into the window, or back to her,” says Hao Yi. She has got this year’s in a dish. “I open them, and I am so pleased that I cannot see straight. You have been in Pearlhaven. You have had them between your teeth.” She pushes the dish across. “I would sooner not do that,” she says. “I know where they have been.”',
      answers: [{ id: 'window', label: 'Into the window with it' }, { id: 'back', label: 'Back to her, she is not done' }, { id: 'never', label: 'That was never a pearl' }],
      lots: [
        { id: 'straight', says: 'You set it down on the tray. It goes straight across, and stops at the edge, and is still cold when you pick it up.', right: 'window', why: 'It runs straight, so it is round. It is cold, so it is thick. Hao Yi has got out the cotton wool already.' },
        { id: 'bow', says: 'It runs in a bow, and comes back to you, like a dog. It is no bigger than a lentil, and flat underneath.', right: 'back', why: 'She had only just begun. One does not take the pot off while somebody is still stirring.' },
        { id: 'warm', says: 'It runs quite straight, and shines like an eye, and it was warm almost before you had touched it.', right: 'never', why: 'That is glass. It came out of San’s sleeve. She had wanted to see whether you could do it.' },
        { id: 'yellow', says: 'It is yellow, and rather plain, and nobody would turn round for it. Between the teeth it is like very fine sand.', right: 'window', why: 'What colour she makes it is her own affair. The sand is how one knows her hand.' },
        { id: 'tooth', says: 'It is as white as anything can be. It slides along your teeth without a sound.', right: 'never', why: 'That is because it is one. Nobody in the shed will say whose.' },
        { id: 'husk', says: 'It is round, and very pretty, and as light as a husk. If you hold it to the lamp you can see the bit of shell in the middle.', right: 'back', why: 'That is one coat, and it wants forty. Hao Yi puts it back, and says to her that she is sorry.' },
      ],
      ranks: ['Has bitten one', 'Rolls it first', 'Asks her how long it took'], gives: [undefined, { karma: 1 }],
    }],
  },

  // ---- 355. Redcord Watch
  {
    id: WATCH,
    people: {
      yam: { works: [{ is: 'gift', likes: ['dark_honey', 'spirit_rice', 'bloodvine', 'wine_jar'], says: '“Put that down! You are much too thin to be carrying things about!” says Cook Red Yam. She has already tasted it. “It wants salt,” she says. It is what she says when she is moved.' }] },
      rang: {
        offers: [`${WATCH}.signs`, `${WATCH}.round`],
        works: [{ is: 'borrow', lender: `${WATCH}.hooks` }, { is: 'supply', house: `${WATCH}.stores` }],
        lines: [{ says: 'I was never at the gate of the Hall. If I had been there, I should thank you. It is getting on very well, the thing that I know nothing about. It weighs four hundredweight.', when: [did(`${HALL}.basket`)] }],
        asks: [
          { id: 'far', ask: 'Ask what lives past the last cord', says: '“Near in, tuskers. They tell you beforehand,” says Cord Warden Nanping. “Where it is dark by day, weavers. Look up. Where you suddenly hear no birds, that is the tiger, and he heard you an hour ago. And right in, by the stump, is one with antlers. I have tied no cord there. If you have to go to him, I should want you to be a good deal stronger than you need be.”' },
          { id: 'paint', ask: 'Tell him how the painted beasts fight', says: 'He has you tell it to him twice, and moves his feet to it. “Lets go before she drops,” says Cord Warden Nanping. “My brother always said that he had heard something like a harp string.” He writes it on the board, under the notices, in red. It is the only one there that nobody has to pay for.', when: [{ knows: `${HAND}.beasts` }] },
        ],
      },
    },
    newPeople: [{
      id: 'gu', by: 'spool', name: 'Forest guide Gu Yunxi', who: 'She takes people in. So far she has brought all of them out, and one of them twice.', look: 'drillFemale', hours: [5, 19], works: [{ is: 'ride', line: `${WATCH}.track` }, { is: 'order', maker: `${WATCH}.bows` }],
      lines: [
        { says: 'Walk where I walk. If I stop, you stop. If I run, then you should have been running already.' },
        { says: 'You put your feet down on the outside. Who taught you that? Nan Ju? She will never say so, but that is her walk that you have got.', when: [did(`${CORD}.tracker`)] },
        { says: 'You came out from quite another side than you went in, and with dry matches. I have stopped worrying about you. It leaves me with a free hour in the evening.', when: [did(`${WATCH}.signs`), days('gu', 3)] },
      ],
      asks: [{ id: 'ways', ask: 'Ask which ways go into the forest', says: '“Three,” says Gu Yunxi. “The trackers’ road, with the cords on it. The carts’ road, to the sawyard, which nobody uses, though it is the best of them. And one that I only know of because a deer once looked round at me on it.” She does not say where that is. She looks at a bush.' }],
    }],
    newThings: [{
      id: 'signs', by: 'spool', name: 'The board of warnings', use: 'Read today’s', text: [
        { says: ['“HERD on the trackers’ road until noon. They have the right of way. So does the calf.”  “WEAVER at the second bend. Hat.”  “Whoever has hung up a bell to frighten the tiger: he has got it now, and rings it.”'] },
        { says: ['“MATING. Of nearly everybody. Make a noise, and look the other way.”  “The old cow is in a mood. She is owed some respect, and is collecting it.”'], when: [{ season: 'spring' }] },
        { says: ['“BERRIES: the bears have the north bank and we have the south. This was agreed. Last year it was we who did not keep to it.”  “Somebody small has lost a mitten. It is on the fourth post.”'], when: [{ season: 'autumn' }] },
        { says: ['“SNOWED IN: nobody. It has never snowed here. Whoever keeps putting up this notice, we should like to meet you.”'], when: [{ season: 'winter' }] },
      ],
    }],
    lenders: [{
      id: `${WATCH}.hooks`, place: WATCH, who: 'rang', name: 'The hooks by the gate',
      says: '“You may take what is there,” says Cord Warden Nanping. “It has all been in before and come out again. That is worth more than if it were new.” Behind each of the hooks a name has been written in pencil. When a thing comes back he rubs it out, with his thumb, and is in a good mood.',
      late: '“There is a name still standing there,” says Cord Warden Nanping. He does not say it to you. He says it to the wall. It is yours.',
      things: [
        { id: `${WATCH}.horn`, name: 'A horn with a dent', says: 'One blast is “I am here.” Two is “Where are you?” There is a third, but that has only ever been blown by the wind, and everybody ran all the same.', days: 7, back: 'He wipes the mouthpiece. “You did not need it,” he says. It is not a question. He has been listening for a week.' },
        { id: `${WATCH}.boots`, name: 'Soft boots, size of a man', says: 'They are of deer hide, with moss in the soles. They were made for a hunter with large feet. Everyone else puts in a second pair of socks, and in them one hears oneself for the first time, and is horrified.', days: 7, back: '“And?” says Cord Warden Nanping. You tell him what you heard. He nods at every single one, as if you were giving him news of relations.' },
        { id: `${WATCH}.net`, name: 'A hat with a net', says: 'It is against weavers. It does not keep them off. But they come down on the hat, and then both of you have a moment to think it over.', days: 7, back: 'There is a thread on it. He takes it off carefully and winds it up on a matchstick. “She will want that back,” he says.' },
      ],
    }],
    supplies: [{
      id: `${WATCH}.stores`, place: WATCH, name: 'The store by the last post',
      says: 'What hangs in here is for whoever comes out of the forest without the things that he went in with. There is no counter, and no price. There is a pair of trousers. “You would not believe how often,” says Cord Warden Nanping.',
      wants: [
        { goods: [['bamboo_arrow', 40]], says: 'Arrows, the light ones. They are for shooting past something, so that it goes away.' },
        { goods: [['twisted_rope', 10]], says: 'Rope. Somebody has been down a hole. He is quite all right, and would like to come up now.' },
        { goods: [['minor_healing_pill', 5]], says: 'Pills. The new ones will always pat it.' },
        { goods: [['hemp_robe', 5], ['furn_waxCandle', 4]], says: 'Shirts, and candles. And trousers, if you have any.' },
        { goods: [['plain_antidote', 6]], says: 'Antidote. The weavers are moulting, and are short with everybody.' },
      ],
      ranks: ['Has been in and out', 'Has a cord of their own', 'One of the Watch'],
      thanks: ['“Your cord is on the first post,” says Cord Warden Nanping. “Everybody begins there.” It is a very good cord.', 'He has moved your cord. It is a good way further in now, on a tree with a view. He has had to go in there himself for it.', 'There is a lamp for you in the gatehouse. It is the forty-eighth. That evening, up on the deck at Upperleaf, somebody will have had to begin again from one.'],
    }],
    makers: [{
      id: `${WATCH}.bows`, place: WATCH, who: 'gu', name: 'The guides’ bench',
      says: 'In the evening they sit under the lamp and make up what was used by day. They talk, and nobody looks at his hands. “Bring your own feathers,” says Gu Yunxi. “We are not on such terms with the birds just now.”',
      makes: [
        { what: 'bamboo_arrow', n: 10, uses: [['thin_cane', 4], ['goose_feather', 4]], hours: 1 },
        { what: 'ironwood_arrow', n: 8, uses: [['ironwood', 1], ['goose_feather', 4], ['iron_parts', 1]], hours: 2 },
        { what: 'hand_net', n: 1, uses: [['twisted_rope', 3], ['thin_cane', 1]], hours: 2 },
        { what: 'bamboo_shortbow', n: 1, uses: [['purple_bamboo', 2], ['spirit_thread', 1]], hours: 5, bond: 1 },
      ],
      done: 'She flicks it with a nail, and listens. Then she puts a dab of red on it, at the end. “So that it finds its way home,” says Gu Yunxi.',
    }],
    rides: [{
      id: `${WATCH}.track`, place: WATCH, name: 'With the guide’s barrow', by: 'barrow', fare: 1, hours: [6, 16],
      says: 'It has one wheel and two shafts, and Gu Yunxi in between. On the way in she carries salt, and on the way out people. “You can sit in it,” she says, “or walk beside it and be quiet. Most of them prefer to sit once they have walked.”',
      stops: [
        { place: SAW, name: 'The carts’ road, to the sawyard' }, { place: CORD, name: 'Out along the cords, to Cord’s End' },
        { place: BRIDE, name: 'The way that the deer showed her', when: [did(`${SAW}.day`)], shut: '“That one? No,” says Gu Yunxi. “First go to the sawyard, and find out what happened there. Then you will know how one behaves.”' },
      ],
      talk: [
        'She stops. You stop. In front of you a branch that was not a branch gets up and goes away.',
        '“Everybody asks whether I am afraid,” says Gu Yunxi. “I am. It is very useful. It is always half an hour ahead of me.”',
        'There is a red cord on every tenth tree. She touches each of them as she goes by, with two fingers.',
        'An old cow is standing across the road. Gu Yunxi puts down the barrow, sits on the shaft, and takes out her sandwich. “It may be a while,” she says. “It is her road. We only pay for it.”',
        '“On the left,” she says softly. You look to the left, and there is nothing. “It was,” says Gu Yunxi.',
      ],
    }],
    tasks: [
      {
        id: `${WATCH}.signs`, title: 'What the wood is saying', land: L, again: true, pay: { itemId: 'roast_beast_meat' }, when: { hours: [5, 20], done: [`${CORD}.cord`] },
        asks: ['In the morning somebody goes as far as the tenth cord, listens, and comes back. After that the board is written. “I have got a cold,” says Cord Warden Nanping. “I have been hearing nothing but myself since yesterday. You go. And do not tell me what you saw. Tell me what is there.”'],
        parts: [{ is: 'guess', says: 'What goes on the board today?', tries: 2, wrong: 'He writes it down, and then he looks at the forest, and rubs it out again. “That is what you were afraid of,” he says. “Now tell me what is there.”', among: [
          { id: 'herd', label: 'The herd is on the road', tell: 'The puddles tremble. The birds are quite easy about it. On the third post the cord has been rubbed off, at the height of your head, and there is a warm smell of hay.' },
          { id: 'tiger', label: 'A tiger, close by', tell: 'It is a lovely morning, and there is not a sound. You have been standing there for some time before you notice that there is really not a sound.' },
          { id: 'weaver', label: 'A weaver over the road', tell: 'There is dew on everything. In one place, between two trees, at the height of a hat, there hangs a row of drops, on nothing.' },
          { id: 'fire', label: 'Fire, a long way off', tell: 'Snakes are crossing the road, and then mice, and then a fox, and none of them looks at the others.' },
          { id: 'nothing', label: 'Nothing at all', tell: 'A jay is scolding you. Two deer look up, and go on eating. Somewhere somebody small is dragging something much too large through the leaves.' },
        ] }],
        end: 'It goes up on the board in red chalk. All day long people stop in front of it, read it, say “Aha,” and go round another way, or do not.',
        later: { asks: ['“You do the board,” says Cord Warden Nanping. His cold is long since gone. “Yours are shorter,” he says.'], ends: ['The first hunter has read it, and turned round, and gone home to mend his roof.', 'You were right. In the evening he makes a small stroke in the corner of the board. You see that there are a good many of them.', '“Aha,” says Cook Red Yam, and makes nine fewer. Or nine more. She never says which.'] },
      },
      {
        id: `${WATCH}.round`, title: 'Eleven posts', land: L, when: { hours: [6, 17], done: [`${WATCH}.signs`] },
        asks: ['“Once a year somebody goes along all of the cords, to the very last, and feels whether they are still firm,” says Cord Warden Nanping. “My knee has got as far as the sixth this year.” He gives you a coil. “Where one is gone, tie a new one. And if one is there that is not ours, leave it.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'cordCoil', marks: [
          at('post3', 'It is firm. Under it somebody has scratched in: “Turned back here. Quite right. L.”'), at('post6', 'It is gone, and round the tree there is a bald place at the height of a shoulder. You tie a new one, somewhat higher. She will get that one down too. It is only that she should have to stretch a little.'),
          at('post9', 'There is a cord on it, and it is not one of ours. It is plaited out of grass, and is quite fresh. It has been tied from the other side.'), at('post11', 'That is the last. You put your hand on it. On the far side, too, the bark has been rubbed smooth by a hand.'),
        ], spoilt: { strayed: 'You have followed a very fine path, and there are no cords on it. Then you hear a horn, once, a long way behind you. You go back to the third post.' } }],
        end: '“From the other side,” says Cord Warden Nanping. He sits down on the step. “So they do it too. They tie one on, and do not dare to come any further. I wonder what they tell their children about us.”',
      },
    ],
  },

  // ---- 356 and 360. Cordhaven, and harbour day
  {
    id: HAVEN,
    people: {
      hull: {
        offers: [`${HAVEN}.berth`, `${HAVEN}.freight`],
        works: [{ is: 'ride', line: `${HAVEN}.packet`, when: [did(`${HAVEN}.harbour`)] }, { is: 'supply', house: `${HAVEN}.cargo`, when: [did(`${HAVEN}.harbour`)] }, { is: 'records', courses: [`${HAVEN}.berth`] }],
        lines: [
          { says: 'Berth three has a keel in it! They hammer until it gets dark. I have had to issue a regulation about hammering. It says that it is allowed.', when: [chose(`${SAW}.planks`, 'keel')] },
          { says: 'I sit on the edge in the evenings, with my feet over. It is quite against the regulations. They all are, all along the quay, and I have counted them, and put it under ‘Passengers waiting’.', when: [chose(`${SAW}.planks`, 'jetty')] },
        ],
        asks: [{ id: 'light', ask: 'Ask what the lighthouse is for', says: '“For the ones out there,” says Harbour Master Tuo. “It is over the hill, but they can see the glow. Somebody has been paying for the oil for years. I do not know who. I believe that it is the government.” He straightens his cap. “A light is a light,” he says. “One does not have to be able to get to it.”', when: [did(`${COVE}.run`)] }, { id: 'arm', ask: 'Tell him what the light out there is', says: '“Not in time with the sea,” repeats Harbour Master Tuo, “so there is an arm on it.” He sits down on a bollard. “Then somebody has been waving,” he says. “Every night. And I have entered it as weather.” He sends for the baker’s sons, and for his good cap. When it gets dark he goes up into the lighthouse, and puts his own arm in front of the lamp, and takes it away again.', when: [{ knows: 'thousandIsles:lampNobodyLit.lights' }] }],
      },
    },
    things: {
      quay: {
        works: [{ is: 'contest', contest: `${HAVEN}.regatta`, when: [{ event: 'harbourDay' }] }],
        text: [{ says: ['Bollards, rings, and a flight of steps down to a meadow. Berths one to six are taken: four handcarts, a wheelbarrow and a bed on wheels, all with masts, and all made fast fore and aft. The cow has moved to berth seven. She did it of her own accord, when she saw what was going on.', 'When the wind blows, all the ropes slap against all the masts. If you shut your eyes it is a harbour.'], when: [did(`${HAVEN}.freight`)] }],
      },
    },
    newPeople: [
      {
        id: 'awning', by: 'quay', name: 'A vessel with a striped awning', who: 'She calls at every harbour that has no sea. There are three.', look: 'merchant', hours: [8, 18], seen: [{ event: 'harbourDay' }], serves: ['trade'], goods: ['spirit_spring_water', 'spirit_jade', 'dragon_blood_grass', 'cloud_silk_sheet'],
        lines: [
          { says: 'Come alongside! No, alongside. You are standing on my anchor. Everything here has been carried, and nothing of it is wet. That is more than they can say in Tidewatch.' },
          { says: 'You again, and on your own feet! I have kept you what I could not get rid of. It has seen four harbours now, and not one gull.', when: [days('awning', 2)] },
        ],
      },
      {
        id: 'baker', by: 'quay', name: 'Captain Dough', who: 'He is the baker. He has berth two, and a ship called the Second Batch.', look: 'host', hours: [5, 20], serves: ['trade'], goods: ['willow_perch', 'mud_eel', 'dew_lotus', 'peach_wood', 'purple_bamboo', 'boar_tusk', 'cloud_silk_sheet'], works: [{ is: 'order', maker: `${HAVEN}.galley` }, { is: 'gift', likes: ['spirit_rice', 'clear_honey', 'boat_lantern', 'boat_sail'], says: '“For the ship?” says the baker. He goes out with it at once and holds it against the mast, first on this side, then on the other. Behind him something has begun to burn.' }],
        lines: [
          { says: 'She is not large, but she goes to windward like an angel. That is downhill, at the corner by the well.' },
          { says: 'I deliver by ship now, and never come home empty. Whatever they give me on the way lies in the stern, and is for sale. People come out and wave.', when: [days('baker', 2)] },
          { says: 'I came second to you, and I have told it everywhere. Before that I had never come anywhere.', when: [{ won: `${HAVEN}.regatta` }] },
        ],
      },
    ],
    newThings: [
      {
        id: 'roadstead', by: 'quay', name: 'The market on the meadow', use: 'See what has come in', works: [{ is: 'contest', contest: `${HAVEN}.regatta` }], hidden: { until: [{ event: 'harbourDay' }] },
        text: [
          { says: ['The whole roadstead is full. The oyster sisters have come with their raft on two wheels. Upperleaf has let down a basket, all the way from the last tree. A felt wagon is lying outside, at anchor, and the ox is chewing the buoy.', 'Everybody has to call out what he is and where from, and wait until he is answered. It takes a good while. It is the best part.'] },
          { says: ['The whole roadstead is full. In the very last berth, a little to one side, lies a cart with a black sail. HERRING, it says on it. Three people are sitting on it with their hats pulled down, and look straight ahead, and eat buns. Harbour Master Tuo has entered them as “Friends of Navigation”.'], when: [did(`${COVE}.rock`), did(`${COVE}.run`)] },
        ],
      },
    ],
    changed: [
      { id: 'fleet', when: [did(`${HAVEN}.freight`)], model: 'goodsCartSacks', by: 'quay' },
      { id: 'keelLaid', when: [chose(`${SAW}.planks`, 'keel')], by: 'quay' },
    ],
    contests: [{
      id: `${HAVEN}.regatta`, place: HAVEN, name: 'Once round the pumpkin', on: { event: 'harbourDay' }, by: { course: `${HAVEN}.berth` },
      says: 'Six vessels, one pumpkin, and one lap. One may push, pull, or sail, if there is a wind. The rules are read out beforehand by Harbour Master Tuo, all forty of them. The last is that everybody has to come home.',
      turns: [
        { says: 'The flag goes up. The wind is from the west, and there is a good deal of it, and the first bit is uphill.', options: [
          { id: 'reef', label: 'Take in the sail and push', by: 11, says: 'You go past two of them, who are going backwards, at some speed, with splendid sails.' },
          { id: 'full', label: 'Hoist all that you have', by: 1, says: 'It is a magnificent sight. It is going the wrong way.' },
          { id: 'tack', label: 'Tack, as one would at sea', by: 7, says: 'It is quite correct, and twice as far. Harbour Master Tuo has to take off his glasses.' },
        ] },
        { says: 'At the pumpkin there is a crush. The bed on wheels is lying across the fairway, and the cow is lying across the bed.', options: [
          { id: 'outside', label: 'Take the long way, outside', by: 9, says: 'Nobody else is there. In the grass there is a lark’s nest, and you go round that too.' },
          { id: 'horn', label: 'Sound the horn, and wait', by: 4, says: 'The cow gets up. She has regulations of her own, but she knows that one.' },
          { id: 'through', label: 'Straight through the middle', by: -6, says: 'You are now lying across the fairway as well.' },
        ] },
      ],
      rivals: [
        { name: 'The bed on wheels', strength: 18, says: 'Grandmother is in it. She did not want to get up for this.' },
        { name: 'The wheelbarrow Hope', strength: 34, says: 'She has one wheel and two captains. They each want to go to a different side of the pumpkin.' },
        { name: 'The Second Batch', strength: 56, says: 'The baker has greased his axles with butter. One can smell him coming.' },
        { name: 'Hao San, on a raft with wheels', strength: 74, says: 'She has been here since four in the morning, and has walked the course eleven times.' },
      ],
      gives: { item: 'boat_lantern' },
      won: 'Harbour Master Tuo hangs a rope end round your neck, spliced, with a blue thread in it. He made it forty years ago, he says, and it has been lying in a drawer. He had to be sure that somebody would win it.',
      placed: 'You have come home, and are entered in the book: name, ship, time, and under ‘Remarks’ it says: “Waved.”',
      last: 'It has got dark. They are all still standing on the quay, with a lantern, and are shouting to you which way it is. When you make fast, the whole village claps. Nobody has ever been waited for here before, not one that really came.',
    }],
    makers: [{
      id: `${HAVEN}.galley`, place: HAVEN, who: 'baker', name: 'The ship’s bakery',
      says: 'It has been called that since berth one. The oven is the old one. There is a bell now, and he calls the loaves “crew”. “Flour is on board,” says the baker. “You bring the rest.”',
      makes: [
        { what: 'steamed_spirit_rice', n: 2, uses: [['spirit_rice', 5]], hours: 1 },
        { what: 'honey_cake', n: 3, uses: [['spirit_rice', 3], ['pale_honey', 2]], hours: 2 },
        { what: 'lotus_seed_cake', n: 2, uses: [['dew_lotus', 5], ['pale_honey', 2]], hours: 3 },
        { what: 'wayfarers_rice', n: 1, uses: [['spirit_rice', 6], ['roast_beast_meat', 1]], hours: 4, bond: 1 },
      ],
      done: 'He rings the bell. It has been landed, dry, and only the one at the edge is a little black. That was during the launching.',
    }],
    supplies: [{
      id: `${HAVEN}.cargo`, place: HAVEN, name: 'The cargo book',
      says: 'It is large, and bound in blue, and until lately it had one line in it. “Cargo has to be asked for,” says Harbour Master Tuo. “One does not just bring something. I have asked round, and it turns out that everybody was in need of something, only that they had not known whom to tell.”',
      wants: [
        { goods: [['boat_plank', 6]], says: 'Planks. He says it quite carelessly. He has practised that.' },
        { goods: [['boat_pitch', 8], ['twisted_rope', 4]], says: 'Pitch and rope. There is nothing that has to be kept dry. But it smells right.' },
        { goods: [['spirit_rice', 25]], says: 'Rice, for the ship’s bakery. The crews are eating him out of house and home. They live next door.' },
        { goods: [['boat_lantern', 4]], says: 'Lanterns, red for the left and green for the right. There was a collision last market, between a barrow and a goose. Neither of them had been showing a light.' },
        { goods: [['willow_perch', 5]], says: 'Fish. A harbour ought to smell of fish. They have been making do with a drawing.' },
      ],
      ranks: ['Entered in the book', 'Regular line', 'Has a berth of their own'],
      thanks: ['It says “Regular?” after your name, with a question mark. He has written it in pencil, so as not to be too forward.', 'He has gone over it in ink. You are to have a flag of your own. It is a pillowcase, and the pumpkin on it is a very good likeness.', 'Berth eight is yours. A plate is screwed to the bollard, with your name on. He would like you to know that it is reserved whether you come or not. That is what a berth is, says Harbour Master Tuo.'],
    }],
    rides: [{
      id: `${HAVEN}.packet`, place: HAVEN, name: 'The packet boat', by: 'ship', fare: 1, hours: [7, 18], sky: ['clear', 'mist', 'rain', 'dust', 'ash', 'motes', 'snow'],
      says: 'She is a handcart with a mast, a bench, and a hen coop that was on it already. Two of the baker’s sons are the crew. She sails with the tide. The tide is when both of them have finished their breakfast.',
      stops: [
        { place: SAW, name: 'Coastwise, to the Silent Sawyard' }, { place: WATCH, name: 'Up country, to Redcord Watch' },
        { place: SHELL, name: 'To the place where there is nothing', when: [did(`${SHELL}.secret`)], shut: '“There is nothing there,” say both of the baker’s sons, in the same words.' },
        { place: COVE, name: 'To whoever is swinging that lantern', when: [{ knows: 'thousandIsles:lampNobodyLit.lights' }], shut: '“There is a light out there at night that does not keep time with the sea,” says the elder of the baker’s sons. “We have put it down as a star. We do not sail to stars.”' },
      ],
      talk: [
        '“Land!” shouts the younger one. It is true. It has been on every side since you cast off.',
        'You meet the mail. That is an old woman with a basket. Both ships dip their flags. She has only got a handkerchief.',
        'It rains. The elder one puts on an oilskin, and beams. “Heavy weather,” he says.',
        'There is a hen on the bench beside you. She has the look of somebody who has booked right through.',
        '“Would you like to steer for a bit?” they ask you. There is nothing to steer with. You take hold of the mast and look straight ahead, and it is wonderful.',
      ],
    }],
    tasks: [
      {
        id: `${HAVEN}.berth`, title: 'In to berth one', land: L, again: true, when: { hours: [7, 19], done: [`${HAVEN}.harbour`] },
        asks: ['“You came in very nicely the first time,” says Harbour Master Tuo. “But anybody can come in once.” He has got a watch in his hand. It is a real ship’s watch, with a lid. “Out past the point, round the pumpkin, in between the poles, and not on the cow. I shall whistle.”'],
        course: { by: 'time', tiers: [{ name: 'Made port', within: 70 }, { name: 'With the tide', within: 46, gives: { item: 'boat_pitch' } }, { name: 'Was applauded', within: 34, gives: { body: true } }, { name: 'As if there were a sea', within: 26 }] },
        parts: [{ is: 'marks', inOrder: true, holding: 'handcart', marks: [{ id: 'castOff' }, { id: 'point' }, { id: 'swell' }, at('pumpkin', 'On the left of it. He has taken the pumpkin in every autumn, and put out a new one. He keeps a list of them, with dates.'), { id: 'poles' }, { id: 'cow' }, { id: 'berth' }, { id: 'fast' }] }],
        end: 'He snaps the watch shut. “Vessel secured,” says Harbour Master Tuo, and it sounds as if he had said something quite different.',
      },
      {
        id: `${HAVEN}.freight`, title: 'The first real cargo', land: L, when: { hours: [7, 17], done: [`${HAVEN}.berth`] },
        asks: ['“There is something that I have never told anybody,” says Harbour Master Tuo. He unlocks the warehouse. It is swept, and it is as big as a temple, and in the middle stands one box. “That was for the first ship. My grandfather had it made ready. It is for the next harbour. One always sends the next harbour something, so that they know that one is there.” Nobody has ever fetched it.'],
        parts: [
          { is: 'marks', says: 'It is addressed: “To the next harbour, going south.”', holding: 'box', inOrder: true, marks: [at('load', 'He signs. You sign. He would like you to sign once more, more slowly.'), at('cove', 'The next harbour going south is a secret one. “For US?” says Captain Lou. Captain Ban cuts the string, and puts it in her pocket.')] },
          { is: 'choose', says: 'In it there are biscuits, a brass bell, and a card: “From one harbour to another. Good berth here. Do look in.” Then all three begin to look for something to send back.', options: [
            { id: 'flag', label: 'Take the flag that they give you', says: 'It has a rabbit on it. Sail Mistress Needle has sewn a second one next to it, in a cap, and with a whistle.' },
            { id: 'bearing', label: 'Take their bearings for the light', says: 'Captain Mei writes it down. “From us, your light is due north, and good. We have steered by it for nineteen years.” She has signed it. Under it stands “Lou”, and under that “Ban, with expenses”.' },
          ] },
        ],
        end: 'Harbour Master Tuo reads it standing. Then he goes up into the lighthouse and stays there the whole night. The light is as clean as if it had been licked. In the morning there are four new masts in the meadow.',
      },
    ],
  },

  // ---- 357. Reedmere
  {
    id: MERE,
    topics: [{ id: `${MERE}.frogs`, place: MERE, name: 'What four hundred frogs mean', says: 'If one stops, he is thinking. If ten stop, there is a heron. If they stop from one side to the other, something is swimming. If all of them stop, you stop.' }],
    people: {
      reed: {
        works: [{ is: 'judge', eye: `${MERE}.frogs`, when: [did(`${MERE}.quiet`)] }],
        lines: [
          { says: 'In the spring we do not cut. There is somebody at home in every tuft. I walk along the edge without my sickle, and excuse myself for being there at all.', when: [{ season: 'spring' }, did(`${MERE}.quiet`)] },
          { says: 'Now is the time. When they are brown and rustle, they do not mind. The frogs have gone down. I say excuse me all the same. One gets out of the way of it so quickly.', when: [{ season: 'winter' }, did(`${MERE}.quiet`)] },
        ],
        asks: [{ id: 'why', ask: 'Ask who it was who wanted to know why', says: '“My uncle,” says Reed Uncle Sang. “He said, there must be a reason, and went to look.” He ties a knot. “They were quiet for nine days. Then one of them began, and it was in his voice. It is that one there on the left. He has a very nice voice. My aunt brings her knitting.”', when: [{ knows: `${MERE}.frogs` }] }],
      },
    },
    things: { mere: { offers: [`${MERE}.bowl`], text: [{ says: ['There is a jetty on this side and a jetty on that side. In the evening they set down two bowls on this one. In the morning there is one bowl on that one, and one has been brought back, and is standing here, washed, with a water lily in it.'], when: [did(`${MERE}.bowl`)] }] } },
    newPeople: [{
      id: 'sangwife', by: 'reed', name: 'Mrs Sang', who: 'She weaves, and does not beg anybody’s pardon.', look: 'townswoman', hours: [6, 21], works: [{ is: 'order', maker: `${MERE}.mats` }, { is: 'supply', house: `${MERE}.shed` }, { is: 'craft', craft: 'bamboo' }, { is: 'ride', line: `${MERE}.punt` }],
      lines: [
        { says: 'He asks the frogs, and the reeds, and the sickle. Me he has never asked whether I should like to have forty bundles in the kitchen.' },
        { says: 'They are home, both of them. The girl wants to know why the ransom was only a sack of rice. I said, how much rice do you think we had? She has looked at me quite differently since.', when: [did(`${COVE}.cells`)] },
      ],
      asks: [{ id: 'yellow', ask: 'Ask why one mat is different', says: '“That is cut in the spring,” says Mrs Sang. “By my husband’s cousin. It is as soft as butter, and it lasted one summer. The one under your feet was cut in the winter. My grandmother danced on it.” She goes on weaving. “I hang it there for whoever is in a hurry,” she says.' }],
    }],
    newThings: [{
      id: 'sickle', by: 'plots', name: 'A sickle with its cork off', use: 'Take it down', hidden: { until: [{ season: 'winter' }] }, offers: [`${MERE}.cut`], text: [{ says: ['For three parts of the year it hangs on the stake with its edge in a cork. The cork is lying on top now. The quarter behind it is brown from one side to the other, and rattles, and the frogs have gone down.', 'There is a little table scratched on the handle, for which of the four it is this winter. It has been scratched by people who had begged its pardon first.'] }],
    }, {
      id: 'plots', by: 'mere', name: 'Four stakes in the mere', use: 'See whose turn it is', text: [
        { says: ['The mere has been divided into four with stakes. One quarter is cut each winter, one is growing, one is standing, and one belongs to the birds. Next year it all moves round by one.', 'On the fourth stake sits a bittern, with his beak straight up, being a reed. He does it very badly today, since there is no wind and he is swaying.'] },
        { says: ['Under every tuft something is peeping. All four quarters belong to the birds now, and nobody goes in before midsummer. On each of the stakes hangs a sickle, with its edge in a cork.'], when: [{ season: 'spring' }] },
      ],
    }],
    eyes: [{
      id: `${MERE}.frogs`, place: MERE, name: 'Four hundred voices', skill: 'fishing',
      says: '“Shut your eyes, if you like,” says Reed Uncle Sang, “or look at the water. It is the same thing. Where they are silent, it is smooth.” He draws it for you in the mud with a stalk: a dot for each, and a gap for each that has stopped.',
      answers: [{ id: 'heron', label: 'There is a heron' }, { id: 'swims', label: 'Something is swimming' }, { id: 'rain', label: 'It is going to rain' }, { id: 'nothing', label: 'It is nothing' }],
      lots: [
        { id: 'round', says: 'There is a round gap, close to the bank, about as wide as a table. All round it they are going on.', right: 'heron', why: 'He stands in the middle of it on one leg. They can see his feet.' },
        { id: 'line', says: 'The gap is long and thin, and it moves. It closes up behind as it opens in front.', right: 'swims', why: 'You need not ask what. It is going away from us.' },
        { id: 'loud', says: 'There is no gap at all. They are all in it, down to the smallest, and are shouting so much that the rings on the water cross.', right: 'rain', why: 'They are looking forward to it.' },
        { id: 'one', says: 'One dot is missing, in the middle, for about a breath. Then it is back.', right: 'nothing', why: 'He had a fly.' },
        { id: 'up', says: 'They have all come out on to the bank. They sit there with their faces to the west, and the water behind them is quite empty, and dimpled at one place.', right: 'rain', why: 'That dimple was the first drop.' },
        { id: 'two', says: 'There are two round gaps, one to the left and one to the right, and between them it is louder than anywhere else.', right: 'heron', why: 'There are two, and they cannot stand each other. The ones in the middle know that.' },
        { id: 'half', says: 'From the far jetty it has gone quiet, in a half ring, that is getting bigger. On this side they have not yet noticed.', right: 'swims', why: 'It has only just gone in, over there. We shall go and sit in the boat house for a bit.' },
        { id: 'song', says: 'Every eighth one leaves out a beat. It goes round the mere like a wheel, always the same way.', right: 'nothing', why: 'That is only how it goes. It is a canon. They have been practising since the thaw.' },
      ],
      ranks: ['Stops when they stop', 'Hears where the gap is', 'Is not even noticed any more'],
      gives: [{ topic: `${MERE}.frogs` }, { skill: 'fishing' }],
    }],
    makers: [{
      id: `${MERE}.mats`, place: MERE, who: 'sangwife', name: 'Mrs Sang’s frame',
      says: 'It takes up the whole kitchen, and one cooks round it. “Winter reed only,” says Mrs Sang. She bends a stalk of yours over her finger, listens to it, and either lays it down or gives it to the goat.',
      makes: [
        { what: 'furn_caneMat', n: 1, uses: [['lake_reed', 10]], hours: 1 },
        { what: 'furn_caneBasket', n: 1, uses: [['lake_reed', 6], ['thin_cane', 3]], hours: 2 },
        { what: 'furn_caneBlind', n: 1, uses: [['lake_reed', 12], ['twisted_rope', 1]], hours: 3 },
        { what: 'furn_caneScreen', n: 1, uses: [['lake_reed', 25], ['thin_cane', 6], ['wooden_parts', 4]], hours: 8, bond: 1 },
      ],
      done: 'She has rolled it up and sat down on it, to see. It has said nothing. “That will see you out,” says Mrs Sang. It is meant kindly.',
    }],
    supplies: [{
      id: `${MERE}.shed`, place: MERE, name: 'Forty households and one goat',
      says: 'They have reeds. They have so many reeds that they have written it in a letter to pirates. What they have not got stands on the door of the boat house, in chalk, and it is short, because they are modest people, and there is also not much room on the door.',
      wants: [
        { goods: [['wooden_parts', 15]], says: 'Pegs, for the racks. They have been using reeds.' },
        { goods: [['beast_feed', 6]], says: 'It is for the goat. She is sick of reeds, and has told everybody.' },
        { goods: [['iron_parts', 6]], says: 'Iron, for sickles. They want eleven, and one for the cousin, who is not to have his until the winter.' },
        { goods: [['furn_waxCandle', 5]], says: 'Candles. It is dark on the mere by four, and one would like to see what it is that one is excusing oneself to.' },
        { goods: [['spirit_rice', 15]], says: 'Rice. They ate the ransom.' },
      ],
      ranks: ['Has been excused', 'Knows the goat', 'Is asked to dance on the mat'],
      thanks: ['The frogs have stopped, and gone on again. “That was for you,” says Reed Uncle Sang. “I have mentioned you.”', 'The goat has got up as you come in. She does not do that for the elder.', 'It is midwinter, and the mat is new, and it has to be danced on once by everybody who had a hand in it. Mrs Sang pulls you up. The floor thumps, and it holds, and it is going to hold for eighty years.'],
    }],
    rides: [{
      id: `${MERE}.punt`, place: MERE, name: 'Mrs Sang’s punt', by: 'boat', fare: 1, hours: [6, 19], sky: ['clear', 'mist', 'rain', 'dust', 'ash', 'motes', 'snow'],
      says: '“If you want to be quiet, go with him,” says Mrs Sang. “If you want to get there, sit down.” The punt is as narrow as a drawer. She stands at the back, with a pole and a straw hat, and has views.',
      stops: [
        { place: GREEN, name: 'Through the reeds, to the Swallowing Green' }, { place: TENTS, name: 'Down the river, to the tents' },
        { place: COVE, name: 'Round to that so-called cove', when: [did(`${COVE}.cells`)], shut: '“They have two of ours,” says Mrs Sang. “When I have those back, I shall drive you over there, and go in with you, and say something to somebody.”' },
      ],
      talk: [
        '“EXCUSE US,” shouts Mrs Sang, for her husband’s sake. Four hundred frogs are silent, from sheer surprise.',
        'A bittern is standing in the reeds with his beak up. “I can see you, Wilful,” says Mrs Sang. He goes on being a reed.',
        'She pushes off from something. It was soft, and gave way. “Mud,” says Mrs Sang. A little later she says, “I expect.”',
        '“He is right, of course,” she says all of a sudden. “I do not tell him so. He would only want to beg its pardon.”',
        'Two otters keep up with you for a time, one on each side, like people who are seeing somebody to the door.',
      ],
    }],
    tasks: [
      {
        id: `${MERE}.cut`, title: 'Forty bundles', land: L, again: true, pay: { itemId: 'furn_caneMat' }, when: { hours: [6, 17], done: [`${MERE}.quiet`] },
        asks: ['“This is the quarter that wants cutting,” says Reed Uncle Sang, “but not all of it.” He points with his chin. “The brown ones, yes. Where there is a nest, no. The green ones will be wanted in a year’s time, by people whom we do not know yet.” He has already begged everybody’s pardon.'],
        parts: [{ is: 'guess', says: 'Which tuft will you begin with?', tries: 2, wrong: 'You have put the sickle to it. Four hundred frogs are silent. “Not that one,” says Reed Uncle Sang gently, and holds your wrist.', among: [
          { id: 'left', label: 'The one by the willow', tell: 'By the willow they are as brown as bread, and rattle. In all the rest something is moving, or they bend without breaking.' },
          { id: 'mid', label: 'The one in the middle', tell: 'You breathe on them. Only the ones in the middle rustle. By the willow a tail is hanging out, and the ones at the stake are quite green at the foot.' },
          { id: 'stake', label: 'The one at the stake', tell: 'At the stake the plumes have blown away already, and the stalks are hollow and dry. Out of the middle one a very small beak is pointing at you.' },
          { id: 'jetty', label: 'The one under the jetty', tell: 'Under the jetty there is old reed, two years old, that somebody has overlooked. Everywhere else you can still smell the green.' },
        ] }],
        end: 'You cut it low down, and towards you. It falls with a sigh. There is light now, on a place that has not had any for a year, and something is already coming up in it.',
        later: { asks: ['“Next quarter,” says Reed Uncle Sang. “Take your time. They have been told.”'], ends: ['You have left one stalk standing, for a dragonfly who was drying herself. He has seen it. He does not say anything about it until supper.', 'Mrs Sang has bent one of them over her finger. The goat gets nothing today.', 'The bittern has been standing among the ones that you had cut. He has only just noticed it.'] },
      },
      {
        id: `${MERE}.bowl`, title: 'Who washes it?', land: L, when: { hours: [17, 24], done: [`${MERE}.quiet`] },
        asks: ['In the evening they put down a bowl on this jetty. In the morning it is over on that one, empty, and washed. Nobody lives there. For a hundred years somebody has rowed across every day and fetched it. “It is no trouble,” says Reed Uncle Sang. Then he says: “We have never asked whether it is enough.”'],
        parts: [
          { is: 'marks', says: 'Sit beside it. When they stop, you stop.', inOrder: true, marks: [{ id: 'bowl' }, { id: 'hush', after: 15, says: 'They stop from the far side to the near one. You are a post.' }, { id: 'taken', after: 20, says: 'The bowl goes out on to the water. It floats, with a slight list. Under it there is something large, that is taking a great deal of trouble not to spill any.' }, { id: 'far', after: 15, says: 'On the other side there is a sound of washing-up. Then come other sounds, quite small ones, five or six of them. They are quarrelling.' }] },
          { is: 'choose', says: 'So that is one bowl, among six. It has never complained.', options: [
            { id: 'two', label: 'Put out a second bowl', says: 'You tell them in the village. There is some talk about it. The next evening there are two, and one is heaped up. In the morning there are six very small wet marks on the jetty, all in a row, by size.' },
            { id: 'row', label: 'Row over, and leave the pot', says: 'You set it down, and row back, and do not turn round. Behind you it is quite silent. Then somebody says something, very deep, and four hundred frogs answer all together. You have never heard them do that before.' },
          ] },
        ],
        end: '“Six,” says Reed Uncle Sang. He is quite pale. Then he goes in and begins to look for smaller spoons.',
      },
    ],
  },
];
