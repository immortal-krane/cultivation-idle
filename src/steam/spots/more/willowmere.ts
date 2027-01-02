// DRAFTS: the second layer of Willowmere Plains (docs/world-plan/improve/HOW.md), but for its villages (willowmereTowns.ts).
// Nothing of the game may import this file. The land's economy is full: nothing here pays stones or goods but for `supply`.
import type { Ask } from '../types';
import type { More } from '../../works/types';

const L = 'willowmere';
const JOIN = `${L}:shrineOfTheJoiningWaters`, CROSS = `${L}:twoLanternCrossing`, HERON = `${L}:heronwatch`, WHISKER = `${L}:shrineOfTheWhisker`, ROOFS = `${L}:roofsBelow`, PADDLE = `${L}:ninePaddleLanding`;
const CANES = `${L}:whistlingCanes`, CAMPHOR = `${L}:camphorThatRemembers`, STUD = `${L}:hoofmarshStud`, THORN = `${L}:thornappleHideout`, INN = `${L}:tipsyHeron`, LOW = `${L}:lowWater`;
const SPRING = `${L}:rainCupSpring`, SLUICE = `${L}:sluiceUnderTheDyke`, DROVER = `${L}:gooseDroverAtNight`, PITS = `${L}:gooseBlueClayPits`;
const REED = `${L}:townReedLanding`, PADDY = `${L}:townPaddyford`, DYKE = `${L}:townDykeEnd`, MILL = `${L}:townMillrace`, GOOSE = `${L}:townGoosewater`;
const did = (task: string): Ask => ({ did: task });
const chose = (task: string, as: string): Ask => ({ chose: task, as });
const days = (met: string, n: number): Ask => ({ met, days: n });
const knows = (topic: string): Ask => ({ knows: topic });
const tier = (course: string, n: number): Ask => ({ course, tier: n });
const bond = (who: string, of: number): Ask => ({ bond: who, of });

export const MORE: More[] = [
  // ---- 1. The Tipsy Heron
  {
    id: INN,
    people: {
      ying: {
        works: [{ is: 'gift', likes: ['mountain_plum', 'furn_clayCups', 'pale_honey'], says: 'She turns it over to look at the bottom, as she does with everything. “You need not have,” says Mistress Ying, and puts it where she can see it from the vats.' }],
        asks: [{ id: 'rice', when: [knows(`${PADDY}.rice`)], ask: 'Talk about how the rice was watered', says: 'She has stopped stirring. “Dry for the last nine days? They told you that?” She takes a handful out of the sack and bites one grain in half. “So that is why the Paddyford rice goes quiet a day sooner. Thirty-one years I have been blaming the jar.”' }],
      },
      chun: { works: [{ is: 'bench', craft: 'cuisine', label: 'Use the kitchen', when: [did(`${INN}.evening`)] }] },
      xia: { works: [{ is: 'rooms', inn: `${INN}.rooms`, label: 'Look at the rooms' }] },
      qiu: { works: [{ is: 'judge', eye: `${INN}.palate`, label: 'Taste what she hands you', when: [days('qiu', 2)] }] },
      storyteller: {
        works: [{ is: 'gift', likes: ['wine_plum_year', 'wine_plum_season', 'honey_cake'], says: 'He puts it in his sleeve, and pats the sleeve. “I shall say that somebody gave it to her,” he says. “In the story. She was getting thirsty.”' }],
        asks: [
          { id: 'roofs', when: [did(`${ROOFS}.notes`)], ask: 'Ask whether he knows the roofs in the lake', says: '“There is a village in it, further on, that goes under,” he says. “I have always told it as if everybody got out. Did they?” You tell him what you have read. He nods for some time. “Good,” he says. “Then I need not change it.”' },
          { id: 'whose', when: [bond('storyteller', 3)], ask: 'Ask where he had the story from', says: '“My aunt told it to me while she plucked geese,” he says. “She had got as far as the hill when they sent me home. I waited the whole winter to hear the rest, and in the spring she had forgotten that she ever began. So I had to go and find out.”' },
        ],
      },
    },
    newThings: [{
      id: 'cellarBook', by: 'cellar', name: 'The cellar book', use: 'Find your own page',
      text: [
        { says: ['One page for each jar, in four hands. The oldest hand writes only when something has gone wrong. There is a great deal of the youngest.'] },
        { when: [did(`${INN}.wine`)], says: ['You have a page. “Trodden with clean feet,” it says. “Strained. Laid at the back. Visited.” After “Visited” there is a row of small strokes, and they are all you.'] },
        { when: [{ made: 'brewing.plum' }], says: ['Your page has a second jar on it now. “Plum,” somebody has written, and beside it, smaller: “Theirs. Do not help.”', 'What goes in decides what it is, and how long you leave it decides how well it says so. After the third year the hand gets lazy, and only writes “still there”.'] },
        { when: [{ made: 'brewing.old' }], says: ['Under your oldest jar there is a line in the hand that writes only when something has gone wrong. “Nothing wrong,” it says.', 'Ying Chun shows it to everybody who comes down. She does not say that it is yours. She waits until they ask.'] },
      ],
    }],
    eyes: [{
      id: `${INN}.palate`, place: INN, name: 'Ying Qiu’s spoon', skill: 'cuisine',
      says: '“Do not tell me whether you like it,” says Ying Qiu. “Nobody can do anything with that. Tell me what I am to do with the jar.” She holds out a spoon, and her other hand under it.',
      answers: [{ id: 'leave', label: 'Leave it shut' }, { id: 'drink', label: 'Drink it now' }, { id: 'vinegar', label: 'It wants to be vinegar' }, { id: 'warm', label: 'The jar stands too warm' }],
      lots: [
        { id: 'plumThin', right: 'leave', says: 'Plum. First it is sharp, then it is gone, and there is a gap where something ought to come. You catch yourself waiting for it.', why: 'What is not there yet is still coming. A wine with a gap in it is young, not bad.' },
        { id: 'nails', right: 'vinegar', says: 'It smells of green apples, and of a coin held in the hand. A skin has begun to form on the top, as thin as breath on a window.', why: 'The skin is alive. Give it air and it makes very good vinegar. Shut it, and it makes neither.' },
        { id: 'round', right: 'drink', says: 'Plum, and nothing in it is first. The sharp and the sweet come in through the door together, and hold it for each other.', why: 'When nothing pushes any more it is done. It will not get better, only older.' },
        { id: 'bread', right: 'warm', says: 'It smells of bread, quite strongly, and there are bubbles all round the spoon. The jar is only a month old, and stood by the kitchen wall.', why: 'It is working too fast. Bread and bubbles mean heat. Six paces further in it would have taken its time.' },
        { id: 'pineDoor', right: 'leave', says: 'Pine. It tastes like a door that somebody has shut. It is not unfriendly. There is a light under it.', why: 'Pine is always shut for the first year. The light under it is what you wait for.' },
        { id: 'honeyField', right: 'drink', says: 'Honey. You can taste which side of the field it was. At the end there is a little salt, as when one has laughed a good deal.', why: 'The salt comes last of all in a honey wine. After that nothing else is on its way.' },
        { id: 'socks', right: 'vinegar', says: 'Lotus, it says on the jar. It is quite clear. It makes your ears move back, and then the hinge of your jaw, and then you want pickled radish.', why: 'If you think of pickles, it has decided. One should not argue with it.' },
        { id: 'jam', right: 'warm', says: 'It is thick, and sweet, and rather brown for its year. It tastes of plums that somebody has cooked. The wax on the lid had gone soft.', why: 'Nobody cooked them. The summer did. Soft wax is the first thing to look at.' },
        { id: 'quiet', right: 'leave', says: 'Rice and plum. It has only just gone quiet, and is still a little cloudy, like somebody who has been woken up and says that they were not asleep.', why: 'Cloudy settles by itself. It has stopped singing, and now it has to think about it.' },
        { id: 'wedding', right: 'drink', says: 'Ten years, says the wax. It is dark and dry, and very polite, and there is less in the jar than there was. It has been going out through the clay, a cup a year.', why: 'After ten years the jar drinks more of it than it improves. The jar has had its share.' },
      ],
      ranks: ['May hold the spoon', 'Is asked for a second opinion', 'Is argued with'],
      gives: [{ skill: 'cuisine' }],
    }],
    inns: [{
      id: `${INN}.rooms`, place: INN, name: 'The rooms at the Heron',
      rooms: [
        { id: 'stairs', name: 'The room by the stairs', price: 1, says: 'You hear everybody who goes up and everybody who comes down, and after a while you know them by the third step.' },
        { id: 'over', name: 'The room over the cellar', price: 3, quiet: true, says: 'The boards are cool, and there is a smell of plums. Four hundred jars are being quiet under you. It is very hard not to join in.' },
        { id: 'wedding', name: 'The room with the good quilt', price: 8, quiet: true, when: [{ standing: 2 }], says: 'It is the one that Mistress Ying was married out of. There are two ducks on the quilt. Somebody has once sewn an extra leg on the one, and nobody has ever been able to say why.' },
      ],
      book: [
        '“Came for one night. The storyteller was nearly at the end. Stayed for eleven.” (A dealer in combs)',
        '“The bed is good. The roof is low. I have now met it four times.” (A tall person, name smudged)',
        '“My mule was given a better breakfast than I was, and deserved it.” (Carter Wu)',
        '“I guessed the year. I should like it to be written down somewhere that I guessed the year.” (No name)',
        '“We asked for two rooms and there was one. We are getting married in the spring.” (Two hands, the same pen)',
        '“Slept so well that I missed the boat, the next boat, and my brother’s funeral. He would have understood.” (A salt seller)',
        '“There is somebody laughing behind the cellar wall. I did not mind it at all.” (A nun of no fixed address)',
      ],
    }],
  },

  // ---- 2. The Goose Drover at Night
  {
    id: DROVER,
    people: {
      drover: {
        lines: [{ hours: [20, 24], when: [did(`${DROVER}.nights`), { season: 'winter' }], says: 'Cold, they tell me. I look at their feet and I believe it. Yours have a very nice red to them.' }],
        offers: [`${DROVER}.nod`],
        works: [{ is: 'ride', line: `${DROVER}.cart`, label: 'Ride home on the cart', when: [did(`${DROVER}.nights`)] }],
        asks: [
          { id: 'girl', when: [did(`${CROSS}.seventh`)], ask: 'Tell him about the girl on the ferry', says: '“Up the hill and down again?” he says. “Well! I had always thought she was waiting for somebody. It never came into my head that it might be a hill.” He tells the geese. They look at the river with new respect.' },
          { id: 'horse', when: [did(`${STUD}.rider2`)], ask: 'Tell him about the man and his horse', says: '“So they brought her round,” he says. “I told him, they will bring her round. I told him that every night for years. I never thought that somebody would have to go and do it.”' },
          { id: 'buns', when: [did(`${PADDLE}.bun`)], ask: 'Tell him that the buns were smelled', says: 'He takes off his hat. “All of them?” he says. “At noon? With their own noses?” He walks a good way with the hat in his hand. “I must bring the geese,” he says. “They have never been to a town.”' },
          { id: 'sums', when: [did(`${SLUICE}.counting`)], ask: 'Tell him about the man who counts', says: '“Then he has got it to come out,” says the drover. He looks along his geese, and his lips move, and he stops them. “It must be very quiet,” he says. “Afterwards.”' },
        ],
      },
    },
    newThings: [{
      id: 'cart', by: 'road', name: 'A cart with no horse', use: 'Look under the cloth', hidden: { until: [did(`${DROVER}.nights`)] },
      text: [
        { says: ['It stands in the meadow with its shafts on the grass. Under the cloth are sixty small dents in the straw, and one the size of a person who sits up straight.'] },
        { when: [chose(`${DROVER}.gate`, 'tell')], says: ['The straw is fresh. There is a folded blanket on the board now, and it smells of a house. On clear nights the lamp on the shaft is lit, and you have never seen who does it.'] },
        { when: [chose(`${DROVER}.gate`, 'walk')], says: ['There are sixty-one small dents in the straw now. The sixty-first is deeper than the rest, and there is a white feather in it, and it has been bitten.'] },
      ],
    }],
    changed: [{ id: 'gooseCart', when: [did(`${DROVER}.nights`)], model: 'gooseCart', by: 'road' }],
    tasks: [{
      id: `${DROVER}.nod`, title: 'How one nods', land: L, when: { hours: [20, 24], sky: ['clear'], done: [`${DROVER}.nights`] }, gives: { topic: `${DROVER}.nod` },
      asks: ['“There are others on the road tonight,” says the drover, “and you look at them as if they owed you something. It makes them shy. One nods. No, that was a bow. No, now you are looking for a coin.”'],
      parts: [
        { is: 'solve', says: '“You see them, and then you let them see that you have. Then the chin, a finger’s breadth. And then on you go, and that is the most important, because they want to be getting on as well.”', right: ['see', 'seen', 'chin', 'walk'], wrong: '“Now he thinks that you want his hat,” says the drover. “Wait. There is another one coming.”', turns: [{ id: 'walk', label: 'Go on walking' }, { id: 'chin', label: 'Lower your chin a little' }, { id: 'see', label: 'Look up' }, { id: 'seen', label: 'Let them notice it' }, { id: 'bow', label: 'Bow' }] },
        { is: 'marks', inOrder: true, says: 'Three of them are coming. Take them one at a time.', marks: [{ id: 'first', says: 'There is nothing on the road but a little cold. You nod to it. It goes by more slowly, and then it is a little less cold.' }, { id: 'second', says: 'This one stops. Something is lifted, about as high as a hat, and put on again.' }, { id: 'third', says: 'The third nods first.' }], spoilt: { road: 'The geese have gone on without you, and are on the road. One cannot nod and do geese. Begin again.' } },
      ],
      end: '“There,” says the drover. “That is all it is. People make such a business of it.” Behind you on the road somebody says something to somebody, quite pleased.',
    }],
    topics: [{ id: `${DROVER}.nod`, place: DROVER, name: 'How one nods to those on the road', says: 'You look, you let them see it, you lower your chin by a finger, and you walk on. They have somewhere to be as well.' }],
    rides: [{
      id: `${DROVER}.cart`, place: DROVER, name: 'The drover’s cart', by: 'cart', fare: 0, hours: [20, 24], sky: ['clear'],
      says: '“You have walked enough,” says the drover. “Get up. She knows the way.” You look at the shafts. There is nothing between them. The cart has already begun to move, at about the speed of a goose.',
      stops: [
        { place: GOOSE, name: 'To the gate at Goosewater' },
        { place: PADDY, name: 'To Paddyford' },
        { place: MILL, name: 'To Millrace' },
        { place: DYKE, name: 'To Dyke End' },
        { place: STUD, name: 'To the far fence of the stud', when: [did(`${STUD}.rider2`)], shut: '“There is a man there who waits for his horse,” says the drover. “If I come by with a cart he will think it is her. I could not do it to him.”' },
      ],
      talk: [
        'The wheels go round without a sound. The geese make up for it.',
        '“That light is my sister’s,” he says. It is a star. You do not say so. “She always was one to stay up,” he says.',
        'A goose has got into your lap. She weighs nothing at all, and she is warm.',
        'You pass a dog. It gets up, looks at the cart, looks at you, and decides to say that it was asleep.',
        '“I never used to ride,” he says. “I thought that it was for old people.”',
        'He tells you the names of eleven fields. Three of them have been lake for sixty years.',
        'You must have closed your eyes. When you open them there is a blanket over your knees, and grass seed on it.',
        'The moon is in every puddle. He lifts his feet each time, so as not to disturb it.',
      ],
    }],
  },

  // ---- 3 and 25. Shrine of the Joining Waters, and its lamps
  {
    id: JOIN,
    people: {
      deng: {
        offers: [`${JOIN}.claim`],
        lines: [{ when: [{ event: 'waterLamps' }, did(`${JOIN}.whose`)], hours: [18, 23], says: 'Yours went out past the willows, and then I could not see it any more. I am told that this is what they are for.' }],
        asks: [
          { id: 'cord', when: [did(`${JOIN}.knots`)], ask: 'Ask what the cord is good for', says: '“For one road,” he says. “You tie it on before you set out, and if the rivers are up they let you by. In spring you will notice it. Then it comes off by itself, in the water. Do not go after it. It has done what it was tied for.”' },
          { id: 'names', when: [knows('soulValley:hallOfSmallNames.names')], ask: 'Tell him how a small name is given', says: '“One asks for it?” he says. “We have always written ‘for whoever has nobody’, on the third lamp.” He is quiet. “We might leave the paper blank, and wait a little, before we let it go.” He goes and tells the other two. None of them has any more to say that evening.' },
        ],
      },
      yun: { asks: [{ id: 'silence', when: [days('yun', 3)], ask: 'Ask why he puts the carp back', says: '“I took a vow not to take what is not lost,” he says. “A carp always knows exactly where it is. I have never yet pulled one out that looked relieved.”' }] },
      fan: { lines: [{ when: [did(`${JOIN}.claim`), days('fan', 3)], says: 'I write the labels now! That is my hand, the round one. I put the bun so that people know it is a friendly shelf.' }], works: [{ is: 'gift', likes: ['honey_cake', 'steamed_spirit_rice', 'honeyed_rice'], says: 'It is gone. You never saw him chew. “It was for somebody who is standing where I am,” says Little Fan, “and he says thank you.”' }] },
    },
    newPeople: [{
      id: 'claimant', by: 'shelf', name: 'Somebody who has lost something', who: 'They walk up and down before the shelf, and do not touch anything.', look: 'townsman', hours: [7, 18], comes: { oneIn: 3 },
      lines: [
        { says: 'It is silly. It was not worth anything. I only happened to be coming by, for the third time.' },
        { when: [did(`${JOIN}.claim`)], says: 'You found my neighbour’s for him. He put it in his pocket and walked home with his hand on it. So I thought that I would look as well.' },
        { when: [did(`${JOIN}.letter`)], says: 'They say that you once had one letter and three people for it, and sent nobody away. I have only lost a hat.' },
      ],
    }],
    things: { point: { works: [{ is: 'dwell', ground: `${JOIN}.between`, label: 'Sit where the line is' }] }, desk: { works: [{ is: 'library', library: `${JOIN}.desk`, label: 'Ask for something to read' }] } },
    newThings: [
      {
        id: 'lampBench', by: 'point', name: 'A bench with paper and paste', use: 'Make a lamp of your own', hidden: { until: [{ event: 'waterLamps' }] }, offers: [`${JOIN}.whose`],
        text: [{ says: ['Sheets of old fishing accounts, a pot of paste, and candle ends in a saucer. There is a brush too. It is for whoever wants to write something on the inside, where only the river reads it.'] }],
      },
      {
        id: 'lastLamp', by: 'point', name: 'A light behind the others', use: 'Look at it for longer', hidden: { until: [{ event: 'waterLamps' }, { sense: 60 }] },
        text: [
          { says: ['The lamps go down the river in one row. You count what was put in, and then you count what is out there. There is one more. It does not flicker when the wind comes.'] },
          { when: [knows(`${DROVER}.nod`)], says: ['There is one more than was put in, and it does not flicker. You look at it, and let it see that you have, and lower your chin by a finger.', 'It goes down in the water, just so far, and comes up again, and then it goes on after the rest.'] },
        ],
      },
    ],
    changed: [{ id: 'riverLamps', when: [{ event: 'waterLamps' }, did(`${JOIN}.whose`)], model: 'paperLampRow', by: 'point' }],
    tasks: [
      {
        id: `${JOIN}.claim`, title: 'Whose is it, on the shelf?', land: L, again: true, when: { hours: [7, 18] }, later: { asks: ['Somebody is standing at the shelf again. Brother Deng looks at you, and then at the river, very hard.'], ends: ['They hold it in both hands. They tell you how it was lost. It takes a good while, and it is not a good story, and you would not have missed it.', 'They say thank you to the shelf first, and then to you.', 'They had brought a coin for it. They put the coin on the shelf. “Coin,” writes Little Fan. “Owner known.”'] },
        asks: ['“One does not ask them what it was,” says Brother Deng. “They would say that it does not matter. One looks at them, and then at the shelf, and holds out the right one.”'],
        parts: [{ is: 'guess', tries: 2, says: 'Look at whoever has come today.', wrong: 'They look at it politely, and turn it round once. “Somebody will be glad of that,” they say.', among: [
          { id: 'comb', label: 'The comb', tell: 'She has long hair, and has put it up with a chopstick.' },
          { id: 'ring', label: 'The large ring', tell: 'He keeps turning something on his finger that is not there.' },
          { id: 'spoon', label: 'The wooden spoon', tell: 'There is flour on her sleeves, and she has been stirring the air while she waits.' },
          { id: 'line', label: 'The coil of line', tell: 'His hands are all small white scars, across the fingers, and he looks at the water and not at you.' },
          { id: 'top', label: 'The spinning top', tell: 'He is about seventy. He says that it is for a boy. He says it twice, and has gone red.' },
        ] }],
        end: 'They do not say anything at all. They hold it. Behind you Little Fan is taking down a label, very quietly, with his tongue between his teeth.',
      },
      {
        id: `${JOIN}.whose`, title: 'Whose lamp is it?', land: L, when: { hours: [18, 23] },
        keep: { mine: 'a candle end from the river lamps', theirs: 'a corner of written paper, with a name on it', unknown: 'a blank slip that smells of paste' },
        use: { mine: { is: 'shelf', line: 'It is as long as a thumbnail. You have never lit it. You know whose turn it would be.' }, theirs: { is: 'shelf', line: 'The name is not one that you knew. You read it out sometimes, when you dust.' }, unknown: { is: 'shelf', line: 'Nothing is written on it. Now and then you look, to see whether that is still so.' } },
        asks: ['This one is not off the table. You make it yourself: the sheet, the four corners, the paste, and the candle, which must stand straight or it will burn its own boat.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [{ id: 'fold', says: 'Four corners. It has been “eleven perch, small” until now.' }, { id: 'paste', says: 'The paste is rice. A moth is very interested.' }, { id: 'candle', says: 'It stands straight. You hold your breath, and then you laugh at yourself, and have to begin again with the breath.' }] },
          { is: 'choose', says: 'The brush is in your hand. On the inside, where only the river reads it: for whom?', options: [
            { id: 'mine', label: 'For somebody of your own', says: 'You write it. It is a very short word for how long you take over it.' },
            { id: 'theirs', label: 'For one of the eleven houses', says: 'You write a name that you have read on a door. She was as high as your belt, in the last line that they cut.' },
            { id: 'unknown', label: 'Leave it blank', says: 'You put the brush down again. Whoever it is will know.' },
          ] },
          { is: 'marks', inOrder: true, holding: 'lantern', says: 'Now down to the end of the stones, and set it on the water.', marks: [{ id: 'stones' }, { id: 'letGo', says: 'It turns round once, and finds the line between the two waters, and goes along it.' }], spoilt: { down: 'The wind has it, and it is out. Light it at the next one along. Everybody does.' } },
        ],
        end: 'You stand there until you cannot tell it from the others. Then you stand there a little longer.',
      },
    ],
    grounds: [{
      id: `${JOIN}.between`, place: JOIN, name: 'Between the two waters', dao: 'water', kind: 'dao',
      says: 'Brown on the left and clear on the right, and the stone under you is neither. You sit with a hand in each.',
      depths: [
        { name: 'Two waters', minutes: 3, hint: 'Sit down. It is only water.', says: 'The one hand is colder. You had thought it would be the clear one. It is the brown: it comes from further up, and has not been warned about the plain.' },
        { name: 'The line', minutes: 6, when: [did(`${JOIN}.copy`)], hint: 'There is something in the river book about this, and you have not got as far as page eight.', says: 'They lie side by side for half a day and are polite, the book says. You feel for the place where the one stops. There is a fish on it, facing upstream, with one eye in each. It looks quite used to it.' },
        { name: 'Where it goes', minutes: 10, when: [knows(`${ROOFS}.seven`)], hint: 'You breathe as if somebody were going to take it away. There is a page about that, or there are seven.', says: 'You breathe as the seven leaves say, and let the last of it out, and do not hurry to fetch it back. Then there is no line. There never was. There are two rivers that have not finished telling each other where they have been.' },
      ],
    }],
    libraries: [{
      id: `${JOIN}.desk`, place: JOIN, name: 'What the three monks read', keeper: 'deng',
      says: 'It is one shelf over the desk, and it is not straight. “We have three,” says Brother Deng. “There were more. One of them we are fairly sure Brother Yun has fished up again, but he cannot find where he put it to dry.”',
      floors: [{ name: 'The shelf over the desk', books: [`${JOIN}.riverBook`, `${JOIN}.smallBoat`, `${JOIN}.found`] }],
    }],
    writings: [
      {
        id: `${JOIN}.riverBook`, place: JOIN, title: 'The River Book', by: 'nobody who signed it', kind: 'dao', chained: true,
        pages: [
          '“Everybody who comes to a river wants it to be somewhere else. Those on this bank want to be on that one. Those with a boat want to be further down. Those who are washing want it to be warmer. The river has been listening to this for a long time, and has not taken any of it personally.”',
          '“Do not ask where it begins. I went to look. I came to a wet place in some grass, and thought, here. Then I saw that the grass above it was wet as well. I went on until there was only a cloud, sitting on a hill with its shoes off. I came home. It is a long book, and I should like to get on.”',
          '“It takes the way that is offered, and has never been heard to ask who offered it. This is not weakness. I once saw it take a bridge. Nobody had offered that. It had only been leaning on it, politely, since the year of my birth.”',
          '“Two rivers do not mix at once. For half a day they lie side by side and are polite. I have been married, and I have lived among monks, and I can only say that half a day is quick.”',
        ],
      },
      {
        id: `${JOIN}.smallBoat`, place: JOIN, title: 'The Sutra of the Small Boat', kind: 'dao',
        pages: [
          '“A man came to the teacher and said: my boat is too small. I cannot take my house across, or my field, or my good name. What am I to do? The teacher said: who asked you to bring them? The man said: nobody. He sat down on the bank. That was forty years ago, and he is doing much better.”',
          '“The disciple said: when I sit, I think of my supper. The teacher said: and when you eat your supper? The disciple said: then I think that I ought to be sitting. The teacher said: you want a second boat. Leave them both on the bank, and swim.” In the margin somebody hungry has written: what was for supper?',
          '“At the last they asked him what was on the other side. He opened one eye. The same, he said, but one arrives without luggage. Then he asked whether somebody would be so kind as to move the cat.” The page is worn through at the word “cat”.',
        ],
        study: { hours: 6, says: 'You read it until it has stopped being funny, and then on until it is funny again. By then it has got dark, and you have not thought of your supper once.' },
      },
      {
        id: `${JOIN}.found`, place: JOIN, title: 'What Was Found, and Who Came', kind: 'records',
        pages: [
          '“A pot. Nobody came. We cook in it.” “A flute, half. Nobody came for the half. The other half is said to be at the clay pits, where it does not play either.” “A hat. Three came. It fitted none of them, and they went home together, and we are told that they still see each other.”',
          '“A ring, large. He came after nineteen years. He said that he had not been able to find the time. We gave it to him. He held it, and gave it back, and asked whether he might come and look at it now and then. It is still here. So is he, on most ninth days.”',
          '“Shoes, children’s, left. Eleven. Nobody.” Below that, in fresh ink and in a very round hand, somebody has put: “Yet.” There is a small bun in the corner of the page, and a bite has been drawn out of it.',
        ],
      },
    ],
  },

  // ---- 4. The Two Lantern Crossing
  {
    id: CROSS,
    people: {
      cenDa: {
        offers: [`${CROSS}.stroke`],
        lines: [{ when: [did(`${CROSS}.lanterns`), days('cenDa', 5)], sky: ['mist'], says: 'There it is, the far one. You see it? A thumb over the water. Before you began seeing to them I used to find that bank with the boat.' }],
        works: [{ is: 'ride', line: `${CROSS}.day`, label: 'Ask to be taken up the lake' }],
      },
      cenYue: {
        works: [{ is: 'ride', line: `${CROSS}.night`, label: 'Hold out your hand for the lantern', when: [did(`${CROSS}.lanterns`)] }],
        asks: [{ id: 'why', when: [did(`${CROSS}.stroke`)], ask: 'Ask why she took the nights', says: '“Quiet,” she says. You wait. There is a good deal of river. “He talks to the day people,” she says. “Somebody has to not talk to the others.”' }],
      },
      girl: { asks: [{ id: 'nod', when: [knows(`${DROVER}.nod`)], ask: 'Nod to her, as one does', says: 'She stops with her mouth open for the good evening. Then she nods back, a little too low, as one does the first time. “Nobody ever,” she says. “They always say it. They never do it.” She does it again, to the lantern, and to the pole.' }] },
    },
    things: { lantern: { text: [{ when: [did(`${CROSS}.lanterns`)], says: ['“LIGHT BOTH OR NEITHER.” “He forgets.” “I do not.” Under that there is room for one more line, and somebody has begun it with a nail, and has only got as far as “They”.', 'The glass is clean on the inside, where you did it, and on the outside, where you did not.'] }] } },
    changed: [{ id: 'bothLanterns', when: [did(`${CROSS}.lanterns`)], model: 'crossingLanternLit', by: 'lantern' }],
    tasks: [{
      id: `${CROSS}.stroke`, title: 'A dog, a goose and a sack', land: L, gives: { skill: 'beastTaming' }, when: { hours: [6, 20], done: [`${CROSS}.rope`] },
      asks: ['On the bank stand a dog, a goose, a sack of barley, and a small girl to whom all three belong. “I can take one,” says Cen Da. “I have been over and back since breakfast, and it has not got any less.” He holds out the pole to you. “You have got a head,” he says. “I have only got arms.”'],
      parts: [
        { is: 'solve', says: 'The dog cannot be left with the goose, and the goose cannot be left with the barley. The boat takes you, and one of them. What do you do, from the first?', right: ['goose', 'dog', 'barley', 'again'], wrong: 'In the middle of the river you look round. On one of the banks there is a great deal of noise, and then there is none. You pole back, and everybody is put where they were, and is crosser.', turns: [
          { id: 'dogFirst', label: 'Over with the dog, and back alone' }, { id: 'goose', label: 'Over with the goose, and back alone' }, { id: 'barley', label: 'Over with the barley, and back alone' },
          { id: 'both', label: 'Over with the barley, back with the dog' }, { id: 'dog', label: 'Over with the dog, back with the goose' }, { id: 'again', label: 'Over with the goose, once more' },
        ] },
        { is: 'marks', inOrder: true, holding: 'pole', says: 'That is how it has to go. Now go.', marks: [{ id: 'push', says: 'Off. From the hip, says Cen Da, not from the pride. The goose sits in the bow and looks ahead, like an admiral.' }, { id: 'current', says: 'Here it wants you to go to the lake. Lean, and be somebody who is not going to the lake.' }, { id: 'eddy', says: 'Behind the big stone it turns you round, if you let it. The goose has turned her head already, to be ready for it.' }, { id: 'farBank' }], spoilt: { turned: 'You are facing the way you came. It is a nice view of it. Begin again from the bank.' } },
      ],
      end: 'She bumps. On the far side the girl puts the goose in the empty end of the sack, with its head out, and the dog lies down beside it. “It only minds when it can walk,” she says. “You did not ask me,” she says. Cen Da is studying the river.',
    }],
    rides: [
      {
        id: `${CROSS}.day`, place: CROSS, name: 'Cen Da’s boat, by day', by: 'ferry', fare: 1, hours: [5, 20], sky: ['clear', 'mist', 'rain'],
        says: '“Over the river is only over the river,” says Cen Da. “But if you have got the time, she goes up the lake as well. Not in a storm. In a storm I tell people about it from the bank.”',
        stops: [{ place: DYKE, name: 'Dyke End' }, { place: HERON, name: 'Heronwatch', when: [did(`${CROSS}.lanterns`)], shut: '“That is dark before I am home,” he says, “and there is one lantern lit, if I am lucky. When somebody sees to the pair of them, then yes.”' }, { place: JOIN, name: 'The Joining Waters' }],
        talk: [
          '“You see that post? I have hit that post. You see that one? That one as well.”',
          'He tells you about a passenger who paid with a hen. He tells you about the hen. It takes as far as the bend.',
          '“People think that a river is the same all over,” he says. “This bit here I cannot stand.”',
          'He hums. He stops, and looks round at the empty stern, and goes on more softly.',
          '“My sister says that I talk to fill the boat. I say, somebody has to be ballast.”',
          'A heron stands in the shallows with one foot up. “He is waiting for me to say something clever,” says Cen Da. “He has been here for years.”',
        ],
      },
      {
        id: `${CROSS}.night`, place: CROSS, name: 'Cen Yue’s boat, by night', by: 'ferry', fare: 1, hours: [20, 5], sky: ['clear', 'mist'],
        says: 'She looks at the two lanterns, first the one and then the other. Then she looks at the boat, and at you, and moves the rug to the dry side.',
        stops: [{ place: DYKE, name: 'Dyke End' }, { place: HERON, name: 'Heronwatch' }, { place: ROOFS, name: 'The roofs in the lake', when: [did(`${ROOFS}.roofs`)], shut: '“What roofs?” she says. It is the longest thing that she has said tonight. She goes on looking at you until you have chosen something else.' }],
        talk: [
          'She does not say anything. After a while you find that you have been telling her about your mother.',
          'The pole goes in without a sound and comes out without a drop. You try to hear it, and hear everything else.',
          'Half way over she lifts one finger. An owl goes across the lantern, so low that the flame bends. She puts the finger down again.',
          '“Fish,” she says. There is no fish. A moment later there is.',
          'There is somebody else in the boat, asleep under a hat. When you land there is only the hat. She hangs it on its nail.',
          'She gives you half of a pear. She does not say where the other half has gone. You can hear it.',
        ],
      },
    ],
  },

  // ---- 5 and 24. Heronwatch, and rice for the river
  {
    id: HERON,
    people: {
      yan: {
        lines: [{ when: [{ event: 'ricePackets' }], hours: [6, 19], says: 'No nets today. Today everything that goes into the lake is a present. Sit down, wash your hands, not in that order.' }],
        works: [{ is: 'order', maker: `${HERON}.netYard`, label: 'Order something knotted', when: [did(`${HERON}.nets`)] }],
      },
      chai: {
        lines: [{ when: [{ event: 'ricePackets' }], says: 'Thirty boats, all of them dressed, and not one of them going anywhere. My wife says that it is the only day on which we look like sensible people.' }],
        works: [{ is: 'borrow', lender: `${HERON}.shed`, label: 'Ask what the boat shed lends', when: [{ standing: 1 }] }],
        asks: [
          { id: 'jetties', ask: 'Ask why there are three jetties', says: '“The short one is for work. Nobody sits there. The middle one is for eating, and sometimes it is for swimming, when Dan has been at the posts. The long one is the herons’. We only built it.”' },
          { id: 'pilot', when: [knows('thousandIsles:schoolOfNineSails.pilot')], ask: 'Ask him a pilot’s nine questions', says: 'He answers eight of them without looking up from his rope: the wind, the bottom, who is waiting. At the ninth he does look up. “Whether to go at all,” he says. “We do not ask that aloud here. We ask who wants breakfast first. If nobody does, we stay in.”' },
        ],
      },
      eel: {
        offers: [`${HERON}.down`],
        lines: [{ when: [tier(`${HERON}.down`, 3)], hours: [8, 19], says: 'You were GONE. I counted, and then I ran out of what comes after. Can you do it again, with him watching?' }],
      },
      grandfather: { asks: [
        { id: 'lamps', when: [knows(`${REED}.lamps`)], ask: 'Tell him why the lamps stand at one height', says: '“So it is the same street,” he says. He looks across the lake, where one can just see them. “I have sat here for ten years and thought, how neat they are over there.” He asks you to turn his chair by a hand’s breadth. No. Back. There.' },
        { id: 'turning', when: [knows(`${WHISKER}.turning`)], ask: 'Tell him what the whisker does', says: '“It turns towards whoever is in the boat?” he says. He thinks of something, and you can see how long ago it was. “Then it was not the wind,” he says. “I told them all, at home, that it was the wind.”' },
      ] },
      dan: { lines: [{ when: [{ event: 'ricePackets' }], says: 'I am cooking for everybody and for the lake. The lake does not send anything back. I wish that I could say it of my cousin.' }] },
    },
    newPeople: [{
      id: 'smoker', by: 'dan', name: 'Smoke Aunt Mei', who: 'She keeps the smoke house, the fourth from the end. Every other house can tell which way the wind is by her.', look: 'washerwoman', hours: [7, 20],
      works: [{ is: 'gift', likes: ['pine_resin', 'spirit_wood', 'willow_perch'], says: 'She smells it before she looks at it. “That will burn slowly,” says Smoke Aunt Mei. It is the best thing that she can say of anybody.' }],
      lines: [
        { says: 'Stand on that side. No, that side, now it has turned. You will find out. Everybody I like has red eyes.' },
        { when: [days('smoker', 3)], says: 'Twenty-six houses, and I can tell you what each of them had for supper. Two of them would not want me to.' },
        { when: [{ event: 'ricePackets' }], says: 'The fire is out. Once in the year. I do not know what to do with my face, there is so much air on it.' },
      ],
      asks: [{ id: 'houses', ask: 'Ask who lives in all these houses', says: '“The first six are Chais. Then come the ones who married Chais. The green door is two brothers who share a boat and do not speak, and it is a very small boat. The one with the shells is the widow Lu. She has let the upstairs to a heron, she says, but it does not pay.”' }],
    }],
    things: {
      jetty: { works: [{ is: 'judge', eye: `${HERON}.water`, label: 'Watch what the herons watch', when: [did(`${HERON}.boat`)] }] },
      nets: { works: [{ is: 'care', beast: `${HERON}.otter`, label: 'See whether the otter is about', when: [did(`${HERON}.nets`)] }] },
    },
    newThings: [
      {
        id: 'workJetty', by: 'slipway', name: 'The short jetty', use: 'See what is being done to it',
        text: [
          { says: ['Ropes, pitch, a boat upside down with somebody’s legs under it. A board says who takes which boat out tomorrow. There is a notch in the last post for every boat that did not come back. There are four, and one of them has been filled in again with pitch, very carefully. He had only been to see his brother.'] },
          { when: [{ owns: 'boat' }], says: ['Your boat has a line on the board now, at the bottom. Under “where” somebody has written a question mark for you every morning. They would like to know. It is not that they are worried. It is in case they have to come and fetch you.'] },
          { when: [did(`${HERON}.hull`), did('thousandIsles:keelrest.boat')], says: ['Your boat has a line on the board, at the bottom, with a question mark beside it every morning. Above it somebody has written: “One pair of hands, one boat.” Whoever comes home with a second ties her up here, and she goes out with whoever’s own is lying upside down that day.'] },
        ],
      },
      {
        id: 'farReeds', by: 'reeds', name: 'The gap in the far reeds', use: 'Push in with the boat', hidden: { until: [{ lent: `${HERON}.glass` }], hint: 'The water is black here, and gives you your own face back. One would want something to look through it with.' },
        text: [
          { says: ['You put the glass box on the water, and your face into it. The lake has a floor. A road goes across it, with ruts. In one of the ruts lies a turtle as large as a door, with weed on her back like a lawn, and she is walking.', 'It takes her a quarter of an hour to go by. You have never seen anybody so little interested in getting somewhere.'] },
          { when: [did(`${HERON}.breath`)], says: ['You put the glass box on the water. There she goes, along the drowned road, as large as a door. On her back, among the weed, sits a snail, looking out to the side. You know that snail. She lives by the fifteenth post. She seems to have been visiting.'] },
        ],
      },
      {
        id: 'boatDress', by: 'slipway', name: 'The boats in their best', use: 'See what is still missing', hidden: { until: [{ event: 'ricePackets' }] }, offers: [`${HERON}.dress`],
        text: [
          { says: ['Red cloth on the bows, leaves along the sides, and a small dish of rice in each, with a spoon. The old skiff has nothing yet. Everybody has thought that somebody else was doing it.'] },
          { when: [did(`${HERON}.dress`)], says: ['The old skiff is lying in the middle of them all. One eye is a little higher than the other. She looks as if she had just heard something very interesting.'] },
        ],
      },
      {
        id: 'underRice', by: 'jetty', name: 'The water after the rice', use: 'Put your face in', hidden: { until: [{ event: 'ricePackets' }, tier(`${HERON}.down`, 1)], hint: 'Something is going on down there. You would have to be able to hold a breath for longer than a sneeze.' },
        text: [{ says: ['The packets come down slowly, turning, with a string of bubbles each. They are all waiting for them: perch in a ring, and crabs under those with their arms up, like people at a wedding.', 'Behind them, where it gets dark, there is something long. It is keeping very still, so as not to be in anybody’s way. One packet sinks past the others. Then there is no packet.'] }],
      },
    ],
    changed: [
      { id: 'feastBoats', when: [{ event: 'ricePackets' }], model: 'paddleBoatRed', by: 'slipway' },
      { id: 'feastBanners', when: [{ event: 'ricePackets' }], model: 'bannerRed', by: 'jetty' },
      { id: 'feastLamps', when: [{ event: 'ricePackets' }], model: 'postLanternRed', by: 'dan' },
      { id: 'feastSkiff', when: [{ event: 'ricePackets' }, did(`${HERON}.dress`)], model: 'paddleBoatGreen', by: 'boatDress' },
    ],
    tasks: [
      {
        id: `${HERON}.down`, title: 'How far down?', land: L, again: true, when: { hours: [8, 19], done: [`${HERON}.breath`] },
        asks: ['“There are eight marks on the post,” says Little Eel. “I painted them. The last one is a face, because by then you want somebody to talk to.” She has got a stone for you to hold. It is her second best.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'stone', marks: [{ id: 'mark1' }, { id: 'mark2' }, { id: 'mark3', says: 'Your ears say something. Swallow, and they take it back.' }, { id: 'mark4' }, { id: 'mark5', says: 'It is green here, and nobody is shouting any more.' }, { id: 'mark6' }, { id: 'mark7', says: 'You are not cold. You notice that you have stopped wanting anything.' }, { id: 'face', says: 'It is a face. It has got its tongue out.' }], spoilt: { breath: 'Up. Air. Five children are holding up fingers, and no two of them the same number.' } }],
        course: { by: 'marks', hand: 'breath', tiers: [{ name: 'Got your hair wet', marks: 2 }, { name: 'Has been under', marks: 4 }, { name: 'Lives there a little', marks: 6 }, { name: 'Met the face', marks: 8 }] },
        end: '“You saw him!” says Little Eel. “What did he do?” You put your tongue out. All five of them scream with joy.',
      },
      {
        id: `${HERON}.dress`, title: 'Dress the old skiff', land: L, again: true, when: { hours: [7, 18] },
        asks: ['Nobody has dressed the old skiff. It is not that they have forgotten her. Each of them has thought of it, and has been touched by the thought, and has gone home to dinner.'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'cloth', says: 'The red cloth goes round the bow. There is just enough of it, if she breathes in.' }, { id: 'leaves', says: 'Leaves along the side, the points to the back, so that she looks quick.' }, { id: 'eyes', says: 'You wet your thumb, and go over the two eyes with it. One is higher than the other. Now she is looking at you.' }, { id: 'dish', says: 'A dish of rice, for the lake, and the spoon. The spoon is for manners.' }], spoilt: { tipped: 'She has tipped, and everything that you had put on is floating beside her in the right order. Begin again.' } }],
        end: 'Chai Rong comes down the steps and stops. “That was my grandfather’s,” he says. He says nothing about the eyes. In the evening they push all the boats out on one rope, and she goes first.',
        later: { ends: ['She goes first again. Nobody has decided it. The others just let her by.', 'This year somebody had been there before you, and had hung one small shell on her. It was very low down. It must have been one of the five.'] },
      },
    ],
    eyes: [{
      id: `${HERON}.water`, place: HERON, name: 'What the heron is looking at', skill: 'fishing',
      says: 'You stand at the end of the row, and hold your neck as they do. The lake says what is in it. It only says it to people who have been standing there for a while.',
      answers: [{ id: 'perch', label: 'Perch, near the top' }, { id: 'crab', label: 'A crab, walking' }, { id: 'deep', label: 'Something deep, going by' }, { id: 'wind', label: 'Only the wind' }],
      lots: [
        { id: 'rings', right: 'perch', says: 'Small rings, five or six together, each no bigger than a cup. They come up in one place, and then a yard on, and then a yard on.', why: 'A cup’s width, and moving along together. They are feeding as they go.' },
        { id: 'silt', right: 'crab', says: 'A little cloud of mud in the shallows. Beside it is another, already settling. They go sideways, and the last of them stops at a stone.', why: 'Puffs in a row, and sideways. Nobody else walks like that.' },
        { id: 'shiver', right: 'wind', says: 'A dark patch comes across the water, all over tiny scales, quite fast. The reeds at its edge bow, one after another, as it gets to them.', why: 'The reeds saw it as well. What the reeds see is not a fish.' },
        { id: 'smooth', right: 'deep', says: 'The whole lake is ruffled, but for one long smooth place like a stretched cloth. It is going slowly against the wind.', why: 'Something large pushes the water up, and it lies flat over its back. It never goes with the wind.' },
        { id: 'minnows', right: 'perch', says: 'A handful of minnows jump out of the water, all at once and all the same way, as if somebody had thrown them.', why: 'They do not do it for fun. Something striped is right behind them.' },
        { id: 'bubble', right: 'crab', says: 'One string of bubbles, very fine, by the leg of the jetty. It stops. The heron next to you has put down her other foot.', why: 'Fine bubbles and a post: somebody is sitting there with his back to it, blowing.' },
        { id: 'gulls', right: 'wind', says: 'Two leaves come sailing over, and turn round each other, and go on. Behind them the water is wrinkled like the skin on milk.', why: 'If the leaves dance and the birds yawn, it is only weather.' },
        { id: 'cold', right: 'deep', says: 'Nothing moves. Then all the herons, the whole row, take one step back from the edge. They do it without looking at each other.', why: 'You need not see it. They have. One steps back too, out of politeness.' },
        { id: 'flash', right: 'perch', says: 'Under the willow there is a glint, and it is gone, and there is another beside it. It is as if somebody down there were turning over spoons.', why: 'They turn on their sides to rub, and show their bellies. Perch under a willow, on any warm day.' },
        { id: 'weed', right: 'crab', says: 'A piece of weed comes along the bottom. It stops when you move. When you stand still it goes on, rather faster.', why: 'He is wearing it. He thinks that he looks like weed.' },
      ],
      ranks: ['Stands with the herons', 'Is not looked at by the herons', 'A heron, near enough'],
      gives: [{ skill: 'fishing' }, { topic: `${HERON}.water` }],
    }],
    topics: [{ id: `${HERON}.water`, place: HERON, name: 'How the top of the water is read', says: 'Rings the size of a cup are perch, mud in a row is a crab, and a smooth place that goes against the wind you leave alone.' }],
    beasts: [{
      id: `${HERON}.otter`, place: HERON, name: 'The otter', kind: 'otter', eats: ['stream_minnow', 'willow_perch', 'lake_crab'], likes: 'lake_crab',
      says: [
        { of: 0, says: 'There is a wet place on the stones between the nets, in the shape of somebody lying on their back. It is still warm.' },
        { of: 1, says: 'A flat head looks at you round a post. When you look back there is only the post, and it seems to be holding its breath.' },
        { of: 2, says: 'She comes out with a perch in her mouth, sees you, and stops. She thinks it over. Then she eats it in front of you, which is a great deal.' },
        { of: 3, says: 'She lies on your foot. She is heavier than she looks, and she drips. If you move she looks up, surprised that you are still attached to it.' },
        { of: 4, says: 'This morning there was half of a fish on the end of your bench. It was the good half. Yan Popo said that she had not seen anything.' },
        { of: 5, says: 'She has brought them to show you: two of them, blind, and cross about it. She puts one into your lap, and goes for a swim.' },
      ],
      does: { feed: 'She takes it with both hands, turns it round, and washes it, although it has just come out of the lake.', groom: 'There is a knot of net round her hind foot. You undo it. She watches how you do it, and you have a feeling that she is going to tell the others.', sit: 'You sit between the nets and do nothing. After a while there is somebody beside you who is doing nothing as well, only much better.' },
      gives: [{ of: 2, gain: { skill: 'beastTaming' } }],
    }],
    makers: [{
      id: `${HERON}.netYard`, place: HERON, who: 'yan', name: 'Knotted by Yan Popo',
      says: '“If you can do it yourself, do it yourself,” says Yan Popo. “If you cannot, bring me what it is made of, and do not stand there while I do it. I put the holes where they belong, and I cannot do that with somebody breathing.”',
      done: '“There. Pull on it. No, properly, as if you were a pike.” It holds. She looks at you as if you had said that it would not.',
      makes: [{ what: 'twisted_rope', n: 1, uses: [['lake_reed', 2]], hours: 4 }, { what: 'hand_net', n: 1, uses: [['twisted_rope', 1], ['spirit_thread', 1]], hours: 12 }, { what: 'crab_pot', n: 1, uses: [['thin_cane', 2], ['twisted_rope', 1]], hours: 8, bond: 2 }],
    }],
    lenders: [{
      id: `${HERON}.shed`, place: HERON, who: 'chai', name: 'The boat shed',
      says: 'It is dark in there, and smells of three grandfathers. “You may have what hangs on the left,” says Chai Rong. “What hangs on the right is waiting for somebody to come back for it.”',
      late: '“There is a nail in there with nothing on it,” says Chai Rong. He says it to his rope. “I walk past it, that is all.”',
      things: [
        { id: `${HERON}.glass`, name: 'A box with a glass bottom', days: 7, says: 'You put it on the water and your face into it, and the lake has no lid any more.', back: 'He holds it up to the light, and looks at you through it. “Well?” he says. You tell him about the road. He hangs it up. “Yes,” he says. “She walks there.”' },
        { id: `${HERON}.rod`, name: 'The long rod', days: 7, says: 'It is twice as long as you are, and has been mended in four places by people who did not like each other’s knots.', back: '“Did it bite?” he says. He does not mean the fish. The third knot has a splinter in it that everybody meets once.' },
      ],
    }],
  },

  // ---- 6. Shrine of the Whisker
  {
    id: WHISKER,
    people: {
      liang: {
        offers: [`${WHISKER}.sightings`],
        works: [{ is: 'contest', contest: `${WHISKER}.longLine`, label: 'The day of the long line', when: [did(`${WHISKER}.beacon`)] }],
        asks: [{ id: 'reading', when: [knows(`${HERON}.water`)], ask: 'Ask about the smooth place on the lake', says: '“Against the wind?” says Priest Liang. “A large, smooth place, that goes against the wind?” He looks out of the window for some time. “Carp are strong swimmers,” he says. He pulls the curtain. It is the first time that you have noticed that there is a curtain.' }],
      },
    },
    things: {
      case: { text: [
        { when: [did(`${WHISKER}.sightings`)], says: ['It is pointing at you. You go to the left of the case, and it is pointing at the left of the case. “It is the floor,” says the priest from the next room. “It slopes.”'] },
        { when: [did(`${WHISKER}.landed`)], says: ['It is lying in a curl today, quite loosely, as a cat’s tail does when the cat knows you. On the cloth beside it is a small round wet mark, and it is not a carp’s.', 'You had meant to say something about it. You find that you have said good morning.'] },
        { when: [knows(`${WHISKER}.turning`)], says: ['You hold your hand over the glass, and breathe out, slowly. At the other end of the case the tip lifts, by the width of a hair. You breathe in. It lies down.', 'On the back of the card, where nobody would look, somebody has written in very small letters: “Carp (?)”.'] },
      ] },
      point: { works: [{ is: 'dwell', ground: `${WHISKER}.edge`, label: 'Sit until the lake forgets you', when: [did(`${WHISKER}.still`)] }] },
    },
    tasks: [{
      id: `${WHISKER}.sightings`, title: 'Three who have seen it', land: L, when: { done: [`${WHISKER}.proofs`] },
      asks: ['“If there were such a thing,” says Priest Liang, “and there is not, then somebody would have seen it. So one need only go and ask, and they will all say no, and I can sleep.” He has written you a list. He has put a tick beside each “no” in advance.'],
      parts: [
        { is: 'marks', says: 'Ask at Heronwatch, at the crossing, and at Reed Landing.', marks: [
          { id: 'heronwatch', says: 'Grandfather Chai says no. Then he says, how long did the priest think that it was? You tell him. “Longer,” says Grandfather Chai.' },
          { id: 'crossing', says: '“No,” says Cen Yue. After a while she lifts her pole out of the river, turns it, and shows you the lower end. It has been polished, on one side only, by something that went past.' },
          { id: 'reedLanding', says: '“That was never a fish,” says Eel Woman Bian. “I had my arm in up to here. I had hold of it. It waited until I had finished.” She has not put that arm in there since.' },
        ] },
        { is: 'choose', nextDay: true, says: 'Priest Liang has sharpened a pencil. “So, three times no,” he says. He is looking at the pencil.', options: [
          { id: 'no', label: 'Three times no', says: '“There you are,” he says, and writes it down. He does not look as pleased as he should. That evening the beacon burns twice as high as usual, for a carp.' },
          { id: 'said', label: 'Tell him what they said', says: 'He listens to the end. He puts the pencil behind his ear. “Did any of them say that it was unkind?” he asks. You think about it. None of them did. “No,” he says. “I should not have thought so either.”' },
          { id: 'you', label: 'Say that there is a fourth, who tends it', says: 'He opens his mouth to say “carp”. He shuts it. He goes and straightens the blue cloth, which is straight. “It is only that it gets dusty,” says Priest Liang.' },
        ] },
      ],
    }],
    grounds: [{
      id: `${WHISKER}.edge`, place: WHISKER, name: 'The end of the point', dao: 'water', kind: 'sense',
      says: 'Rock on one side of you, and lake on the other three. You sit down, and take care not to expect anything.',
      depths: [
        { name: 'A flat lake', minutes: 4, hint: 'Sit. It will not come for being called.', says: 'It is a lake. There is nothing on it, and nothing in it, and you know that as one knows that a room is empty when somebody in it is standing very still.' },
        { name: 'A hand’s breadth', minutes: 8, when: [{ sense: 60 }], hint: 'There is something at the edge of what you can feel, and your edge is too near. Your sense would have to reach further.', topic: `${WHISKER}.turning`, says: 'You let your sense go out along the bottom, and it comes to something, and stops there, as a hand stops on a door. It is not asleep. It has been listening to you since you sat down. Up in the shrine you hear the whisker turn round in its case.' },
        { name: 'Both of you', minutes: 12, when: [{ realm: 3 }, did(`${WHISKER}.landed`)], hint: 'It knows your step by now, and not yet your hand. Off this point, on a clear night, it has sometimes taken a line.', says: 'You breathe out, and the lake comes up by a hand. You breathe in, and it goes down. You could not say which of you began. After a long time one of you laughs, and there are rings all the way to the other shore.' },
      ],
    }],
    topics: [{ id: `${WHISKER}.turning`, place: WHISKER, name: 'What the whisker turns to', says: 'It points at whoever is being listened to. Most of the time that is nobody. The priest puts it down to draughts.' }],
    contests: [{
      id: `${WHISKER}.longLine`, place: WHISKER, name: 'The day of the long line', on: { every: 10, day: 3 }, by: { skill: 'fishing' },
      says: 'Every tenth day they come out to the point from both shores, and let down one long line each, off the rock. What counts is one fish. It is measured, and thanked, and put back. The priest holds the ruler, and always gives them a finger too much.',
      turns: [
        { says: 'The lake lies grey, with a dark patch coming over from the west. Where do you stand?', options: [{ id: 'lee', label: 'Behind the rock, in the lee', by: 4, says: 'It is quiet there. It is quiet for the fish as well.' }, { id: 'edge', label: 'Where the dark patch will come', by: 14, says: 'The wind brings the small ones, and the small ones bring the others. You had to hold on to your hat.' }, { id: 'middle', label: 'In the middle, where one is seen', by: -4, says: 'Everybody can see you. So can the perch.' }] },
        { says: 'There is a knock on the line, and then nothing. Then there is a second knock, a little more polite.', options: [{ id: 'pull', label: 'Pull', by: -6, says: 'You have the hook, and a very small piece of lip.' }, { id: 'wait', label: 'Wait for the third', by: 12, says: 'The third is not a knock. It is somebody coming in.' }, { id: 'give', label: 'Give it a yard of line', by: 8, says: 'It takes the yard, and then it takes the point of the matter.' }] },
        { says: 'It is on. It goes straight down, and all the herons have taken a step back from the edge.', options: [{ id: 'hold', label: 'Hold with all your strength', by: 0, says: 'The line sings like a kettle. It does not break. You are not sure who is being kind to whom.' }, { id: 'let', label: 'Let it go where it likes', by: 10, says: 'It goes down, looks round, finds that nobody is pulling, and comes up to see why.' }, { id: 'cut', label: 'Cut the line', by: 2, says: '“Very proper,” says the priest, extremely quietly. You put on another hook. There is still time for a perch.' }] },
      ],
      rivals: [
        { name: 'Grandmother Lu of Heronwatch', strength: 24, says: 'She has brought a chair, and falls asleep on it, and has a bite every time.' },
        { name: 'The two brothers with the green door', strength: 38, says: 'They hold one rod between them, and look in opposite directions.' },
        { name: 'Fishwife Cao', strength: 52, says: 'She shouts at the lake. It seems to answer better than one would think.' },
        { name: 'Eel Woman Bian', strength: 68, says: 'She does not think much of rods. She has one sleeve rolled up, to be on the safe side.' },
        { name: 'Old Shui from the west shore', strength: 84, says: 'He says good morning, and nothing else until the evening, when he says a number.' },
      ],
      gives: { skill: 'fishing' },
      won: 'It is longer than the ruler. Priest Liang lays his arm down after it, and then his foot. “A carp,” he says, with real affection, and for once it is one. You put it back all together.',
      placed: 'It is a good fish. Somebody has a better one. They have already begun to explain to you how you ought to have stood.',
      last: 'You have caught the priest’s other shoe. He is very glad of it. It has been a wet fortnight.',
    }],
  },

  // ---- 7. The Roofs Below
  {
    id: ROOFS,
    people: { shuYin: { asks: [
      { id: 'height', when: [knows(`${REED}.lamps`)], ask: 'Tell her why the lamps stand at one height', says: 'She measures it against herself, from the sill to her elbow. “I always thought that I only liked it there,” says Shu Yin. She moves the lamp by the breadth of a finger. Now it is right. It was right before as well, but now she knows why.' },
      { id: 'plain', when: [knows(`${CAMPHOR}.plain`)], ask: 'Tell her where the street once went', says: '“To a tree?” she says. You tell her how it ran, out at the end and through the grass. She looks out of the window, along the bottom of the lake. “Then people came home on it,” she says. “From weddings.”' },
      { id: 'sixth', when: [knows(`${MILL}.sixth`)], ask: 'Tell her what else turns on the sixth day', says: '“A mill?” She begins to laugh, and holds the oil can away from herself so as not to spill it. “He wrote that nobody but him had noticed. He was so proud of it. And all the time there was a miller somewhere who thought that it was ghosts.”' },
    ] } },
    things: { waterStair: { offers: [`${ROOFS}.depths`], text: [{ when: [did(`${ROOFS}.depths`)], says: ['There is a rope now from the landing down along the wall, with a knot at each place where there is air. You tied it. The knots are at the height of your own hand. The fish has already learned to come up along it.'] }] } },
    newThings: [{
      id: 'table', by: 'dryRoom', name: 'A copy of the seven leaves', use: 'Sit down with them', hidden: { until: [did(`${ROOFS}.sutra`)] }, works: [{ is: 'library', library: `${ROOFS}.shelf`, label: 'Read them in their order' }],
      text: [{ says: ['The seven leaves lie on the floor, where you put them. This is a copy. Shu Yin has made it, in the evenings, and sewn it down one side with lamp wick. It lies on the table, and the kettle has had to move up.'] }, { when: [{ studied: `${ROOFS}.leaves` }], says: ['It falls open by itself at the last leaf now. There is a ring on the cover. You did put the kettle on it, once. The real ones have one as well.'] }],
    }],
    changed: [{ id: 'guideRope', when: [did(`${ROOFS}.depths`)], model: 'guideRopePost', by: 'waterStair' }],
    tasks: [{
      id: `${ROOFS}.depths`, title: 'A knot wherever there is air', land: L, gives: { body: true }, when: { realm: 2, done: [`${ROOFS}.stair`] },
      asks: ['You know the way to the lower door. After that it is a matter of how long one breath is, and yours is one house long. In each house the air has stayed in a corner, up under the beams. One could find it in the dark, if there were a rope down there, with a knot in it wherever one may breathe. There is no such rope. You have brought one.'],
      parts: [
        { is: 'marks', inOrder: true, holding: 'rope', marks: [{ id: 'landing', says: 'You make it fast to the ring on the landing. It has held boats that nobody remembers.' }, { id: 'lowerDoor' }, { id: 'shop', says: 'Air. You take one breath of it, and leave the rest, and tie a knot. It is old air. It tastes of somebody’s supper.' }, { id: 'school', says: 'On the wall is a row of hooks, low down. You tie the second knot to the last of them, and that is as far as it goes today.' }], spoilt: { breath: 'That was all of it. You come up between two roofs, and a duck says what it thinks.' } },
        { is: 'marks', nextDay: true, inOrder: true, holding: 'rope', says: 'Go on from where you tied it.', marks: [{ id: 'kitchen', says: 'Air, and onions. You laugh, and it costs you a good deal of it.' }, { id: 'square', says: 'You are in the open, with the whole lake over you. There is nothing to tie a knot to. You go across with the rope in your teeth.' }, { id: 'farHouse' }], spoilt: { breath: 'You turned back too late, and then not at all, and then you were up. It was the rope that brought you. You had not noticed that you were holding it.' } },
      ],
      end: 'The last house. A cup stands on the windowsill, the right way up. You do not touch it. You look at it for as long as you can, and tie the last knot, and go back from hand to hand, and come up on the stair as somebody comes home.',
    }],
    topics: [{ id: `${ROOFS}.seven`, place: ROOFS, name: 'The seven pages of the drowned house', says: 'What the seven pages say of breathing, once they lie in their order: let all of it go, and do not run after it.' }],
    libraries: [{
      id: `${ROOFS}.shelf`, place: ROOFS, name: 'The table in the dry room', says: 'There is one chair, one lamp and one book. The water stands in the window and reads over your shoulder.',
      floors: [{ name: 'On the table', books: [`${ROOFS}.leaves`] }],
    }],
    writings: [{
      id: `${ROOFS}.leaves`, place: ROOFS, title: 'Seven Leaves About Water', by: 'the man who came to see to a tile', kind: 'dao', chained: true,
      pages: [
        '“I came for one night, to see to a tile. It is quiet here. This morning I noticed that I was breathing with the window, up a hand and down a hand, and that I had been doing so for some time, and that nobody had asked me to. So I shall write down how it goes, in case it is of use to somebody with less time.”',
        'On being carried. “It is no use holding on to water. But it will hold on to you, if you lie flat and stop arguing. Do the same with the breath. Let it go out until it stops by itself. There is a place there, like the bottom of a stair. Stand on it. Nothing happens to you. That is the whole of the first lesson, and it took me nine days.”',
        'On being deep. “Shallow water talks. If you want to know how deep it is, wait until it has nothing more to say. When you breathe with the top of your chest it is all conversation. Go down. Under the ribs it is slower. Below the belt it is so slow that you will think you have forgotten to. You have not. Something else has remembered.”',
        'On being in the way. “Put a stone in its way, and it will thank you for the company, and go round. When the qi comes to a place where you are hard, do not push. It has all the time there is. Be interested in the stone. I had one under the left shoulder, from my father. It is still there. The river goes round it, and they are on good terms.”',
        'On boiling. “Look at the kettle. It sits quite still until it cannot, and then it is all over the ceiling. If you feel it hurry, take the lid off. That is all a lid is for. Breathe out through the mouth, twice, like somebody who has put down a heavy basket. I speak as somebody who has cleaned a ceiling.”',
        'On what it was before. “All of it was something else yesterday: snow, soup, somebody crying. It is why one feels better for washing one’s face. The breath that you have in you has been in everybody. When it goes out, do not be sorry for it. It is only going on to the next house.”',
        'On finding a way. “It has never found a way. It tries all of them. Afterwards we say that it found one. So let it try. In along the back, down along the front, round by the feet if it likes. You need not steer. You have only to leave all the doors open, and not be offended when it comes home wet.”',
      ],
      study: { hours: 12, topic: `${ROOFS}.seven`, says: 'You read them in the window, one after the other, until you no longer need to look. Up a hand and down a hand. When you lift your head it is getting light, and for once you could not say which of the two of you is the lake.' },
    }],
  },

  // ---- 8 and 23. Nine Paddle Landing, and its race
  {
    id: PADDLE,
    people: {
      ning: {
        works: [{ is: 'judge', eye: `${PADDLE}.crates`, label: 'Look over the crates with him', when: [did(`${PADDLE}.papers`)] }, { is: 'supply', house: `${PADDLE}.hold`, label: 'See what the hold is short of', when: [did(`${PADDLE}.week`)] }],
        asks: [{ id: 'lists', when: [{ eye: `${PADDLE}.crates`, of: 1 }], ask: 'Ask why he never opens them', says: '“If I open it I have to write down what is in it,” says Clerk Ning. “If I only look at it, I may write down what I think. I have been a clerk for twenty-two years, and I have never had to be wrong.”' }],
      },
      tong: {
        offers: [`${PADDLE}.pace`],
        works: [{ is: 'contest', contest: `${PADDLE}.raceDay`, label: 'Put your name down for the race', when: [did(`${PADDLE}.seat`)] }],
        lines: [
          { when: [{ event: 'raceDay' }], hours: [8, 18], says: 'Eat something. Not that much. Sit down. No, stand, you will get stiff. I am quite calm. That is my wife over there, with the flag. She is quite calm as well.' },
          { when: [{ won: `${PADDLE}.raceDay` }, days('tong', 4)], hours: [19, 23], says: 'I went round the far buoy last night. Without the boat. In my head, in bed. My wife says that I shouted “wide”.' },
        ],
      },
      yue: { works: [{ is: 'ride', line: `${PADDLE}.packet`, label: 'Ask who is sailing today' }] },
      scarf: { asks: [{ id: 'channels', when: [knows('blackwindMarsh:eelLanternMarket.channels')], ask: 'Say which lamps mean water', says: 'All that you see is eyes, and they have got rounder. “Green,” says the trader. “And you know about the yellow.” There is a noise under the scarf that you take a moment to recognise. “We used to have such fun with that,” says the trader.' }] },
    },
    newPeople: [{
      id: 'upriver', by: 'scales', name: 'A cloth trader from the hills', who: 'She is waiting for a boat, a paper, or her husband, whichever comes first.', look: 'townswoman', hours: [8, 17], comes: { oneIn: 4 },
      lines: [
        { says: 'Down here they weigh cloth. Cloth! At home we feel it. I put my hand on the scales with it, and nobody said a word.' },
        { when: [days('upriver', 2)], says: 'It is you. I have sold the green and kept the blue. My husband came. He had been on the other quay since the morning, feeling the ropes.' },
      ],
      asks: [{ id: 'hills', ask: 'Ask what goes from here to the hills', says: '“Rice goes up, and cups come down,” she says. “And everybody in between takes one of each. If ever a cart got through with everything that was on it, they would stop it at the gate for being suspicious.”' }],
    }],
    things: { raceBoard: {
      text: [{ when: [{ won: `${PADDLE}.raceDay` }], says: ['There is a new line at the top, in gold: “The Porters. Went straight.” Somebody has gilded the full stop as well.', 'Next to it hangs a slate, and there the times are written in chalk, everybody’s. A child has worked out how far you would be by now if you had never stopped.'] }],
      works: [{ is: 'records', courses: [`${PADDLE}.pace`, `${STUD}.gallop`, `${HERON}.down`, `${SLUICE}.round`], label: 'Read the slate beside it' }],
    } },
    newThings: [{
      id: 'warehouse', by: 'office', name: 'The long warehouse', use: 'Go in between the stacks', hidden: { until: [{ eye: `${PADDLE}.crates`, of: 2 }], hint: 'It is locked. “It is not that I do not trust you,” says Clerk Ning through the crack. “It is that I am not certain.”' }, offers: [`${PADDLE}.stack`],
      text: [{ says: ['It is as long as the quay. The marsh stands on the left, the hills on the right, and in the middle is what nobody has come for. There is a chair among those, with a cushion. You think that it is freight, until you see the clerk’s tea beside it.'] }],
    }],
    changed: [
      { id: 'raceCrowdStand', when: [{ event: 'raceDay' }], model: 'raceStand', by: 'raceBoard' },
      { id: 'raceRails', when: [{ event: 'raceDay' }], model: 'raceRail', by: 'scales' },
      { id: 'winnersPennant', when: [{ won: `${PADDLE}.raceDay` }], model: 'racePennantGreen', by: 'tong' },
    ],
    tasks: [
      {
        id: `${PADDLE}.pace`, title: 'Round the buoys, against the clock', land: L, again: true, when: { hours: [6, 20], done: [`${PADDLE}.race`] },
        asks: ['“On any day but the seventh there is nobody looking,” says Tong Dali. “That is when one gets better.” He has the porters’ boat out, and a water clock with a duck on it. “To the far buoy and back. You keep the stroke. We keep quiet.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'paddle', marks: [{ id: 'start' }, { id: 'buoy1' }, { id: 'buoy2' }, { id: 'farBuoy', says: 'Round it. Not round and round it. “Now!” says somebody behind you, with tears in his voice.' }, { id: 'buoy3' }, { id: 'finish' }], spoilt: { capsized: 'You are all standing in the lake, up to the chest, holding a boat over your heads. It is very heavy, and nobody is laughing yet.' } }],
        course: { by: 'time', tiers: [{ name: 'Came back', within: 130 }, { name: 'Went straight', within: 105 }, { name: 'Made the melon seller look up', within: 85 }, { name: 'Nine paddles, one splash', within: 70, gives: { skill: 'fishing' } }] },
        end: 'Tong Dali holds the clock up to his ear. Then he holds it up to yours. It is only dripping. “Do you hear that?” he says.',
      },
      {
        id: `${PADDLE}.stack`, title: 'What stands on what', land: L, again: true, when: { hours: [6, 23] },
        asks: ['Clerk Ning would like the middle row stacked again. “It leans,” he says. “I have written that it leans. I have also written that it has not fallen. I should like to be able to go on writing that.”'],
        parts: [{ is: 'solve', says: '“What can be wet goes at the bottom. What can be heavy goes on that. What can be neither stands on those. And whatever is alive goes on the top, facing the door.”', right: ['fish', 'bowls', 'tea', 'hen'], wrong: 'It leans the other way now. Clerk Ning has taken up his pencil.', turns: [{ id: 'tea', label: 'The tea' }, { id: 'hen', label: 'The hen' }, { id: 'fish', label: 'The salt fish' }, { id: 'bowls', label: 'The bowls' }] }],
        end: 'It stands straight. Clerk Ning walks round it with a plumb line. “It does not lean,” he writes. He reads it over. He looks as if he would like to have it framed. The hen has laid an egg.',
        later: { asks: ['The middle row leans again. Something has been taken from the bottom of it, as something always is.'], ends: ['It stands straight. The hen looks down at you with something like approval.', 'It stands. “I shall put today’s date to that,” says Clerk Ning.'] },
      },
    ],
    eyes: [{
      id: `${PADDLE}.crates`, place: PADDLE, name: 'Reading a crate from outside',
      says: 'Clerk Ning holds the paper and you walk round the crate. No lid is lifted. “It is a question of what it does to the floor,” he says, “and to the cat.”',
      answers: [{ id: 'true', label: 'It is what it says' }, { id: 'heavy', label: 'It is too heavy for its paper' }, { id: 'alive', label: 'Something in there is alive' }, { id: 'wet', label: 'It has been in the water' }],
      lots: [
        { id: 'feathers', right: 'heavy', says: '“Feathers, one crate,” says the paper. Two porters have put it down, and they are both looking at their hands. The board under it has bent.', why: 'A crate of feathers is carried by one man, who whistles.' },
        { id: 'fish', right: 'true', says: '“Salt fish.” The corners are white with salt, the cat is sitting on it with her eyes shut, and nobody wants to stand on that side.', why: 'A cat does not lie about fish. It is one of the few things.' },
        { id: 'rope', right: 'alive', says: '“Rope, coiled.” The cat goes past it in a curve. There is a hole in the lid the size of a thumb, and it has been bored from the outside, and quite neatly.', why: 'Rope does not need air.' },
        { id: 'tea', right: 'wet', says: '“Tea, from the hills.” The label has run. There is a brown line all round the wood, a hand above the bottom, as straight as if it had been ruled.', why: 'That line is where the river stood. It has been tea already, for some days.' },
        { id: 'bowls', right: 'true', says: '“Bowls, blue, with care.” Straw is coming out at the seams. When it is set down there is a small clear sound from inside, all through, and then nothing.', why: 'Whole bowls ring once. Broken ones go on talking.' },
        { id: 'hats', right: 'heavy', says: '“Hats, straw.” The nails in the bottom are twice as long as those in the lid. Somebody has put a rope handle on each end, and one more in the middle.', why: 'Nobody has ever needed three handles for hats.' },
        { id: 'seed', right: 'alive', says: '“Melon seed.” It is standing by itself. When you lay your hand on the side it is warmer than the wall, and then for a moment it is a little warmer still.', why: 'It breathed. Seed waits. It does not hold its breath while you are listening.' },
        { id: 'paper', right: 'wet', says: '“Writing paper, first quality.” It has swollen, so that the boards stand away from each other, and there is a very young snail on the lid.', why: 'Dry paper is square. And snails do not go for a walk in the hills.' },
        { id: 'pots', right: 'true', says: '“Iron pots.” It took four men, and all four have gone to sit down. It has left a dent in the quay, and the paper says: “Mind the quay.”', why: 'It is dreadfully heavy, and says so. Honest people pack like that.' },
        { id: 'lanterns', right: 'heavy', says: '“Paper lanterns, folded.” The boat that it came in lay a hand lower in the water than the boat beside it, and that one was carrying stones.', why: 'The boat never lies. One should always look at the boat before one looks at the paper.' },
      ],
      ranks: ['Is allowed to walk round them', 'Has the key to the warehouse', 'The clerk writes down what they think'],
      gives: [undefined, { topic: `${PADDLE}.marks` }],
    }],
    topics: [{ id: `${PADDLE}.marks`, place: PADDLE, name: 'What a crate says from outside', says: 'Look at the boat, the floor and the cat, and only then at the paper.' }],
    supplies: [{
      id: `${PADDLE}.hold`, place: PADDLE, name: 'The hold of the lake packet',
      says: 'The packet sails for the marsh when her hold is full, and it is never quite full. Clerk Ning keeps the list of what is wanting. He has written “wanting” over it, and then, because it looked sad, “at present”.',
      wants: [
        { goods: [['twisted_rope', 4]], says: '“Four lengths of rope,” he reads. “It says here, ‘the old ones are now string’.”' },
        { goods: [['lake_reed', 12]], says: '“Twelve bundles of reed. It goes between the bowls. Last time they used hay, and there was a goat.”' },
        { goods: [['smoked_perch', 3]], says: '“Three smoked perch, for the crew. It must be three. There are two of them, and they cannot share.”' },
        { goods: [['roof_tile', 8]], says: '“Eight stacks of tiles. They are for somebody in the marsh who is tired of thatch. I should like to have met them.”' },
        { goods: [['furn_caneBasket', 3], ['thin_cane', 6]], says: '“Three baskets, and cane to mend the others with.” He turns the page over. “It does not say what happened to the others.”' },
      ],
      ranks: ['Known on the quay', 'Has a line in the book', 'The packet waits for them'],
      thanks: ['“Received,” says Clerk Ning, and stamps it, and stamps your sleeve by mistake. It does not come out. He seems rather pleased.', '“I have given you a line of your own,” he says. He shows you. It is a very straight line, and your name is on it.', '“She was to have sailed at noon,” he says, “but I said that you were sure to come.” He was certain. He looks as if it had made him dizzy.'],
    }],
    rides: [{
      id: `${PADDLE}.packet`, place: PADDLE, name: 'The lake boats', by: 'boat', fare: 1, hours: [6, 20], sky: ['clear', 'mist', 'rain'],
      says: 'Cook Yue leans out over the pots, and shouts a name of a place, and two boatmen look up from their bowls. “Those two,” she says. “They have eaten. They have no excuse.”',
      stops: [{ place: HERON, name: 'Heronwatch' }, { place: REED, name: 'Reed Landing' }, { place: CROSS, name: 'The Two Lantern Crossing' }, { place: WHISKER, name: 'The Shrine of the Whisker', when: [did(`${PADDLE}.week`)], shut: '“Out there?” say the two boatmen, and take up their spoons again. “We do not know you.” It appears that one has to have carried something for them first.' }],
      talk: [
        'You sit on a sack of beans. Every time that the boat rolls they all move over together, like people on a bench.',
        '“Is that your own boat, at Heronwatch?” says the one who steers. “Then what are you doing in ours?” He does not mean it unkindly. He would really like to know.',
        'There is a crate between your feet. On its paper it says, “Not to be sat next to”.',
        'The two boatmen have a song with forty verses. They cannot stand the thirtieth, and row through it in silence.',
        'Half way over they stop, and each of them drops one bean into the lake. Nobody explains it.',
        '“When it is flat like this,” says the one in front, “I always feel that somebody is about to say something.”',
      ],
    }],
    contests: [{
      id: `${PADDLE}.raceDay`, place: PADDLE, name: 'The race of the nine-paddle boats', on: { event: 'raceDay' }, by: { course: `${PADDLE}.pace` },
      says: 'To the far buoy and back, five boats, nine paddles in each. Your name is on the porters’ list, between a man called Ox and a man who is called Little Ox, and is his father. How you do it today depends on how you did it on the days when nobody was looking.',
      turns: [
        { says: 'The signal is a man called Pang, who shouts. Tong Dali looks round at you. How do you start?', options: [{ id: 'hard', label: 'As hard as you can', by: 2, says: 'You are first for eleven strokes. It is a lovely view. Then it is somebody else’s.' }, { id: 'long', label: 'Long and slow, until she lifts', by: 12, says: 'She sits, and sits, and then she gets up on the water like a cat on a wall.' }, { id: 'watch', label: 'Watch the others first', by: -4, says: 'You see them all very well. You see mostly their backs.' }] },
        { says: 'The far buoy. The third boat has gone in close and is scraping paint. There is a brown streak on the water, out to the left, going your way.', options: [{ id: 'close', label: 'In close behind them', by: 0, says: 'You get their wash, and a good deal of their opinion.' }, { id: 'wide', label: 'Out wide, on to the brown streak', by: 14, says: 'It is the river, still going, out in the middle of the lake. It takes you round like somebody taking your elbow.' }, { id: 'stop', label: 'Hold water, and turn on the spot', by: 4, says: 'It is very neat. It is what a boat does that has nobody else to think of.' }] },
        { says: 'Two hundred strokes from home, Little Ox has begun to paddle on the wrong side. He is seventy, and is crying with happiness.', options: [{ id: 'shout', label: 'Shout at him', by: -6, says: 'Now there are three of them on the wrong side.' }, { id: 'change', label: 'Change over yourself', by: 12, says: 'You change over. The one behind you changes too. Nobody has said anything. She goes straight.' }, { id: 'on', label: 'Go on, and hope', by: 2, says: 'You go home a little to the left. It is a kind of home.' }] },
      ],
      rivals: [
        { name: 'The Rope Walk', strength: 20, says: 'They sit facing backwards, out of habit, and are the only ones who see everybody.' },
        { name: 'The Marsh Boat', strength: 45, says: 'Nine scarves. They do not cheer. When they are pleased they all blink.' },
        { name: 'The Third Boat', strength: 62, says: 'They have an aunt on the bank with a pot lid, and are more afraid of her than of the buoy.' },
        { name: 'The Boatmen’s Hall', strength: 82, says: 'They have won eight times in eleven years. They are very nice about it. That is what nobody can bear.' },
      ],
      won: 'You cross the line, and it is extremely quiet. Then Tong Dali stands up in the boat, which one must not do, and says, “Straight.” That is all he can say. You are all of you in the water before the shouting starts.',
      placed: 'Not first, and nobody went round. Tong Dali shakes your hand, and then Ox’s, and then the paddle’s. “The next time,” he says, and there is nobody on the quay who laughs.',
      last: 'Last. But there were four boats to be last after, and you could still see all of them. “We used to finish in the dark,” says Little Ox. He is very content.',
    }],
  },

  // ---- 9. Whistling Canes
  {
    id: CANES,
    people: {
      qing: { asks: [
        { id: 'roadWhite', when: [chose(`${CANES}.road`, 'white')], ask: 'Ask what the road will do to the flutes', says: '“There will be people who want one by the evening,” she says. “I have thought about it. I shall tell them, yes, by the evening. I shall not tell them which.”' },
        { id: 'roadBlack', when: [chose(`${CANES}.road`, 'black')], ask: 'Ask whether she misses the road', says: '“One cannot miss what was not built,” she says. She is blowing dust out of a finger hole, and takes her time. “I had only thought what I would say to them. The first ones. I had got it quite good.”' },
        { id: 'roadBoth', when: [chose(`${CANES}.road`, 'both')], ask: 'Ask who has the gate today', says: '“I have,” she says. “It is on the hook, there, under my hat. Nobody has come. If somebody comes, I am to say that I shall have to see. I have been practising it all morning.”' },
      ] },
      lan: {
        works: [{ is: 'order', maker: `${CANES}.loom`, label: 'Have something woven', when: [did(`${CANES}.pattern`)] }],
        lines: [{ when: [{ season: 'autumn' }, did(`${CANES}.pattern`)], says: 'They cut best now. In spring they are full of themselves, and split wherever they like. Hold the end of that. You need not do anything. You are being a wall.' }],
      },
      sprout: { asks: [{ id: 'sight', ask: 'Ask how she finds her way in', says: '“I cannot hear it when I have a cold,” says Sprout. “Then I look. The right ones stand still. All the others wag, because they want you to come, and the right ones do not care.” She shows you how they do not care. She is very good at it.' }] },
    },
    newThings: [{
      id: 'stillCane', by: 'wall', name: 'A cane with a white thread on it', use: 'Watch it for a while',
      text: [
        { says: ['The wind goes through the wood, and every cane in it sways, and says something. But this one stands still. Next to it, a step further on, there is another that stands still, and behind that a third.', 'Whoever cannot hear which of them is true can see it. Somebody has tied a thread to the first, at the height of a child’s hand, so that one knows where to begin looking.'] },
        { when: [did(`${CANES}.flute`)], says: ['It stands still, because its note goes straight up through the middle. In those that are flat it runs about and knocks against the sides. You know that from your own flute. The third hole wags.'] },
      ],
    }],
    makers: [{
      id: `${CANES}.loom`, place: CANES, who: 'lan', name: 'Woven by Zhu Lan',
      says: '“Bring me cane, and I shall see what is in it,” says Zhu Lan. “If you want it to be round, say so now. Afterwards I am always told that it was to be round.”',
      done: 'It has come over the wall. You nearly caught it. There is a strand of your own pattern in one corner, where only you would look for it.',
      makes: [{ what: 'furn_caneMat', n: 1, uses: [['lake_reed', 2], ['thin_cane', 1]], hours: 6 }, { what: 'furn_caneBlind', n: 1, uses: [['thin_cane', 2], ['lake_reed', 1]], hours: 10 }, { what: 'furn_caneScreen', n: 1, uses: [['purple_bamboo', 2], ['lake_reed', 2]], hours: 24, bond: 2 }],
    }],
  },

  // ---- 10. The Camphor That Remembers
  {
    id: CAMPHOR,
    people: { painter: { asks: [
      { id: 'book', when: [did(`${CAMPHOR}.seventh`)], ask: 'Describe the seven scenes to her', says: 'She draws while you talk. She does not look at you, and she does not look at the paper. “Which hand was the bride waving with?” she says. “How many tent pegs?” You find that you know. When it has got too dark she shuts the book, and pushes it under a root for you, in a tin.' },
    ] } },
    things: { crown: { works: [{ is: 'dwell', ground: `${CAMPHOR}.shade`, label: 'Grow old under it for a while', when: [did(`${CAMPHOR}.first`)] }] } },
    newThings: [
      {
        id: 'tin', by: 'roots', name: 'A tin under the root', use: 'Take out the sketchbook', hidden: { until: [did(`${CAMPHOR}.first`)] }, works: [{ is: 'library', library: `${CAMPHOR}.tin`, label: 'Turn the pages' }],
        text: [{ says: ['A biscuit tin, with a painter’s sketchbook in it. On the first sheet is a man with a stick, a belt and a problem. The sheets behind it are blank, but she has numbered them, up to seven. She seems to know something about you.'] }, { when: [did(`${CAMPHOR}.seventh`)], says: ['All seven sheets are full. On the last there is somebody under a tree with a hand on the bark. It is you. She has got the ears right, unfortunately.'] }],
      },
      {
        id: 'secondLook', by: 'further', name: 'The edge of the sixth scene', use: 'Look at the bank', hidden: { until: [{ sense: 135 }, did(`${CAMPHOR}.sixth`)], hint: 'There is more dark in the sixth picture than there need be, and something is standing in it.' },
        text: [
          { says: ['The cheer goes up from the side of the town. You have seen that. This time you look away from the wheel. On the bank stands a man in a wet coat, with a lantern, by himself. He is not cheering. His lips are moving.'] },
          { when: [did(`${SLUICE}.gates`)], says: ['It is the clerk. He counts, and gets to the end, and begins at the beginning. Behind him a small boy is holding a lamp, and then he is not holding it any more.', 'One of the men at the wheel looks round, straight at the tree. He could not have known that anybody was there. You take your hand away first.'] },
        ],
      },
    ],
    grounds: [{
      id: `${CAMPHOR}.shade`, place: CAMPHOR, name: 'The shade of the camphor', dao: 'wood', kind: 'element',
      says: 'You lean your back against it. It is a good deal broader than you are, and in no hurry to tell you so.',
      depths: [
        { name: 'This year', minutes: 3, hint: 'Sit down with your back to it.', says: 'Something goes up behind your back, slowly, from the wet to the light. It has been at it since the spring. A leaf comes down, and you know where it was.' },
        { name: 'The rings', minutes: 7, when: [did(`${CAMPHOR}.seventh`)], hint: 'It only shows its rings to somebody who has seen what they are made of. There are seven scenes, and you have not seen them all.', says: 'A thin one: there was no rain. A thick one: there was nothing but. There is a dark one, as fine as a thread, all the way round, from the year of the water. After that they go on, every one of them, as if somebody had cleared their throat.' },
        { name: 'What it is told', minutes: 12, when: [knows('southernWilds:rootSagesTree.roots')], hint: 'It is saying something, down there, and not to you. There is said to be somebody in the far south who knows what roots pass on.', says: 'You listen lower down. Thirst, says the willow in town. Thirst, says a mulberry. That is all they ever pass on, you have been told, and it is nearly true. Then the camphor says something. It is longer than the word for thirst. It takes the whole afternoon, and at the end of it all the roots are quite still.' },
        { name: 'Before the stick', minutes: 20, when: [{ realm: 5 }, { sense: 200 }], hint: 'There is one more ring, inside the smallest. You will have to come back when you are a good deal older, or a good deal further on.', says: 'In the very middle there is no ring. There is a belt, pulled tight, and somebody’s two warm hands, and grass, and the donkey. It has not kept this as it kept the others. It has built the whole tree round it.' },
      ],
    }],
    topics: [{ id: `${CAMPHOR}.plain`, place: CAMPHOR, name: 'How the plain lay before the lake', says: 'One street of a hundred and forty houses, and a path through the grass to a tree. The lake lies on the street, and the path is still there.' }],
    libraries: [{
      id: `${CAMPHOR}.tin`, place: CAMPHOR, name: 'The painter’s sketchbook', says: 'It smells of camphor and biscuits. The corners are thumbed, and one of the thumbs has been in the blue.',
      floors: [{ name: 'Seven sheets', books: [`${CAMPHOR}.sketches`], when: [did(`${CAMPHOR}.seventh`)], shut: 'Only the first sheet is drawn. The others have a number in the corner, and are waiting for you to have seen something.' }],
    }],
    writings: [{
      id: `${CAMPHOR}.sketches`, place: CAMPHOR, title: 'Seven Sheets of One Tree', by: 'the painter, from what you told her', kind: 'history',
      pages: [
        'The first sheet is nearly all grass. In the middle there is a stick, and it is tied up with a belt. “No lake,” she has written on the horizon. “Nobody to tell him that it is the wrong place for a tree. Buckle still under the roots, north side.”',
        'The second is tents. She has drawn a hundred and eleven of them, and then written “and so on”. An army is eating breakfast. A pot hangs on the tree. “The pot is at Paddyford. There is a rose in it. I have been to see it, and it has greenfly.”',
        'The third is the wedding. There are dancers, all feet. High up in the branches she has put in two red strokes, for the shoes. Under them runs a path, out through the grass towards the edge of the paper. “Where does it go?” she asks. She has turned the sheet over, to see.',
        'The fourth is rain. The path comes in again on this side and turns into a street: six roofs, one of them smoking, and behind those a great many more, if you count what the rain has nearly rubbed out. She has. It comes to a hundred and forty. “So this is where they came home to,” she has written.',
        'The fifth is black, from edge to edge. She has gone over it until the paper shines. Then she has taken a wet cloth, and wiped the moon on to the ground, right across the street, as far as the roots. There it stops. There is nothing written on this one.',
        'The sixth is the dyke, and the wheel, with four men at it. There are eleven doors on the other side. The lake was there already, by then: it is a second time, and a smaller water. “They are not the same night,” she has written, and underlined it. “Everybody tells it as if they were.”',
        'The seventh is the plain as it is. She has drawn the lake last, over the street, in one wash, so thin that you can see them through it. The path runs out of the water at the near side, and up to the roots. It is still there. You came on it.',
      ],
      study: { hours: 8, topic: `${CAMPHOR}.plain`, says: 'You lay the seven sheets side by side in the grass. The path goes off the edge of the third and comes in on the fourth. You had been walking along it for weeks, and had thought that it was the sheep.' },
    }],
  },

  // ---- 11. Hoofmarsh Stud
  {
    id: STUD,
    people: {
      hua: { lines: [{ when: [bond(`${STUD}.greyOne`, 3), did(`${STUD}.grey`)], hours: [5, 9], says: 'It is past the hour. Look at her. She is chewing. I came out every morning for sixteen years to stand beside her at this time, and today she looked at me as if to say, was there something?' }] },
      jin: {
        asks: [{ id: 'hall', when: [did(`${L}:willowStaffHall.week`)], ask: 'Tell him that you have been at the hall', says: '“With the breeder’s cousin?” says Ma Jin. “Did he do the posts? He came here to practise. We have eleven posts. He got as far as the second, and the black-footed one came and leaned on it, to help.”' }],
      },
      children: { lines: [{ when: [did(`${STUD}.gallop`)], says: '“You went ROUND,” says the loud one. “On the BROWN one.” The one with the list has written down how long it took. The third moves over on the rail, so that there is a place.' }] },
    },
    newThings: [
      {
        id: 'greyStall', by: 'jin', name: 'The grey one’s stall', use: 'Go in to her', hidden: { until: [did(`${STUD}.morning`)] }, works: [{ is: 'care', beast: `${STUD}.greyOne`, label: 'See to the grey one' }],
        text: [
          { says: ['She is standing with her head in the corner. The straw is trodden down in a half circle, as far as she goes when she shakes. Somebody has hung sacks along the boards, so that she does not hurt herself.'] },
          { when: [did(`${STUD}.grey`)], says: ['She is standing at the side where the dyke is, with her ears up. It is not yet the hour. She only wants to be in time. In the corner where she used to put her head there is a cobweb, quite a new one.'] },
          { when: [bond(`${STUD}.greyOne`, 3)], says: ['She is standing with her head over the door. The straw is flat in one place only, and it is the shape of somebody who has slept there right through. They have taken down the sacks.'] },
        ],
      },
      {
        id: 'horses', by: 'hay', name: 'The two young horses', use: 'Stand at the rail', works: [{ is: 'care', beast: `${STUD}.colt`, label: 'Hold out a hand to the brown one' }],
        text: [{ says: ['One of them is black, and knows it. The other is brown, and has a white foot, and has put it into the bucket. They came here to be sold. That was in the spring. Niu Hua says every week that she must write to somebody.'] }, { when: [bond(`${STUD}.colt`, 3)], says: ['The brown one hears your step before the dogs do. The black one looks the other way, so that nobody should think that he had been waiting as well.'] }],
      },
      {
        id: 'saddle', by: 'horses', name: 'A saddle on the rail', use: 'See whether he will have it', hidden: { until: [bond(`${STUD}.colt`, 2)], hint: 'There is a mark on the rail where a saddle hangs. “When he comes to you by himself,” says Ma Jin, “then I shall look where I put it.”' }, offers: [`${STUD}.gallop`],
        text: [{ says: ['It is old, and has been made smaller, and then larger, and then smaller. The brown one smells at it. He takes a step to the side. It is so that you can get up more easily, although he would not want it said.'] }],
      },
      {
        id: 'backHome', by: 'wallow', name: 'The calves that came back', use: 'Count them', hidden: { until: [did(`${THORN}.pens`)] },
        text: [
          { says: ['Nine of them, in the near pasture, where one can see them from every window. They stay close together. When somebody comes to the gate they all look at his hands first.'] },
          { when: [did(`${THORN}.tall`)], says: ['They have spread out again, all over the pasture. One has a blanket on, with a name on it: “Biscuit”. Somebody brought it round, and left it on the gate, and was seen running.'] },
          { when: [did(`${THORN}.eight`)], says: ['You count nine. You count them again, because there are ten. The tenth is a man, sitting in the grass with his back to you. One of them has her chin on his shoulder.'] },
        ],
      },
      {
        id: 'calf', by: 'children', name: 'The calf from that night', use: 'See whether it knows you', hidden: { until: [did(`${STUD}.birth`)] },
        text: [
          { says: ['It is behind its mother. First there is an ear. Then there is the other ear. It has worked out that if it cannot see you, you are not there, and it is looking at you while it does so.'] },
          { when: [did(`${STUD}.calf`)], says: ['It has seen you. It comes across the whole yard at a run, and has only just learned how one starts, and not yet how one stops. You are leaned on, very suddenly.'] },
          { when: [did(`${STUD}.grown`)], says: ['There is another small one here now, on thin legs. Yours is standing beside it, large and patient, and shows it who you are. It does this by pushing it at you with its head.'] },
        ],
      },
    ],
    changed: [
      { id: 'returnedCalves', when: [did(`${THORN}.pens`)], model: 'buffaloCalfGroup', by: 'backHome' },
      { id: 'calfBed', when: [did(`${STUD}.birth`)], model: 'strawMat', by: 'children' },
      { id: 'ownStraw', when: [did(`${STUD}.grown`)], model: 'strawMat', by: 'ownBuffalo' },
      { id: 'sacksDown', when: [bond(`${STUD}.greyOne`, 3)], model: 'strawMat', by: 'greyStall' },
    ],
    tasks: [{
      id: `${STUD}.gallop`, title: 'Round the four pastures', land: L, again: true, when: { hours: [6, 19] },
      asks: ['“He has never had anybody on him who did not want to be somewhere,” says Ma Jin. “So do not want to. Only go round.” Three children have climbed on to the rail. One of them has a list, and a water clock that she has borrowed without saying so.'],
      parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'yard' }, { id: 'nearGate', says: 'He has seen that it is open. You had only thought of it.' }, { id: 'ford' }, { id: 'reeds', says: 'Something gets up out of the reeds. He goes sideways, and then looks back at you, to see whether it was all right to be frightened.' }, { id: 'farFence' }, { id: 'home', says: 'He knows this bit. You are only on it.' }], spoilt: { fell: 'You are sitting in the grass. He has stopped, and come back, and is standing over you with the reins hanging down. He looks terribly sorry. Begin again.' } }],
      course: { by: 'time', tiers: [{ name: 'Came home together', within: 140 }, { name: 'A canter', within: 100, gives: { topic: `${STUD}.gaits` } }, { name: 'The hat came off', within: 75 }, { name: 'The black one looked up', within: 60 }] },
      end: 'You get down, and he breathes into your collar, once, from the very bottom. His ears are still up. “Then you stopped in time,” says Ma Jin. “They go before the legs do, the ears. That is the only thing there is to know about it.”',
    }],
    topics: [{ id: `${STUD}.gaits`, place: STUD, name: 'How a horse says it is tired', says: 'The ears go before the legs do.' }],
    beasts: [
      {
        id: `${STUD}.greyOne`, place: STUD, name: 'The grey one', kind: 'buffalo', eats: ['beast_feed', 'spirit_grass', 'dark_honey'], likes: 'dark_honey',
        says: [
          { of: 0, says: 'She does not look round. All along her side the skin runs in small waves, like water when a cart goes over the bridge.' },
          { of: 1, says: 'One ear comes round to you, and stays there. The rest of her is still listening to something else.' },
          { of: 2, says: 'She lets you stand on the side where the sound comes from. Nobody had known that there was a side.' },
          { of: 3, says: 'She has slept lying down. Niu Hua found her in the morning, and ran, and then stood there with her hand over her mouth, because the cow was snoring.' },
          { of: 4, says: 'She has got a little stout. When the long low note comes over from the dyke she lifts her head, and answers it, and goes on chewing.' },
          { of: 5, says: 'There is a young one in the next stall that has bad nights. The grey one has been moved in beside it. She leans on the boards, and the boards lean on the calf.' },
        ],
        does: { feed: 'She takes it very carefully, with the lip only, as if it might be somebody’s.', groom: 'You brush along her side, slowly, and always the same way. Under your hand the small waves get smaller.', sit: 'You sit down in the straw with your back to hers. She breathes. After a time you notice that the two of you have come to an agreement about it.' },
        gives: [{ of: 3, gain: { skill: 'beastTaming' } }],
      },
      {
        id: `${STUD}.colt`, place: STUD, name: 'The brown one with the white foot', kind: 'horse', eats: ['spirit_grass', 'beast_feed', 'mountain_plum'], likes: 'mountain_plum',
        says: [
          { of: 0, says: 'He throws up his head and goes to the far end of the pasture. Then he stands there and looks to see whether you have noticed how fast that was.' },
          { of: 1, says: 'He comes as far as the bucket. It just happens to be standing beside you.' },
          { of: 2, says: 'He puts his nose into your sleeve, up to the elbow. There was a plum in there once. He has an excellent memory.' },
          { of: 3, says: 'He walks beside you along the rail, and turns when you turn. If you stop he goes one step further, and is embarrassed.' },
          { of: 4, says: 'He has opened the gate. He could have gone anywhere. He is standing in front of the house where you are, asleep on three legs.' },
        ],
        does: { feed: 'It is gone, and he is looking in your other hand, and then behind you.', groom: 'He leans into the brush until you have to lean back, and the two of you stand there like a roof.', sit: 'You sit on the rail and look at the same thing that he is looking at. You never do find out what it is.' },
      },
    ],
  },

  // ---- 12. Thornapple Hideout
  {
    id: THORN,
    people: {
      kuo: {
        works: [{ is: 'order', maker: `${THORN}.pot`, label: 'Have him make up a remedy', when: [did(`${THORN}.herbalist`)] }],
        asks: [{ id: 'waters', when: [knows(`${SPRING}.waters`)], ask: 'Talk about which water he boils', says: '“From the spring?” says Doctor Kuo. “Not boiled at all? For a fever?” He puts down his spoon. “I have been boiling the goodness out of it for thirty years, because my teacher had a bad stomach.” He writes it on the wall. The wall is quite full.' }],
      },
      tall: { lines: [{ when: [{ rung: `${THORN}.yard`, of: 4 }, did(`${THORN}.tall`)], hours: [6, 12], says: 'They told me how you did it. All four of them, one after another, and then you helped the last one look for his hat. I had always thought that being strong was the other thing.' }] },
    },
    newPeople: [{
      id: 'pole', by: 'cutFence', name: 'Gao with the pole', who: 'He guards the front of the camp. Nobody has ever come in by the front.', look: 'guard', hours: [6, 22], seen: [did(`${THORN}.prints`)],
      works: [{ is: 'spar', ladder: `${THORN}.yard`, label: 'Go in by the front' }],
      lines: [
        { says: 'Halt! Who goes there? You do? Straight up to me, in broad daylight? Well. Wait. Nobody has told me what comes after that.' },
        { when: [did(`${THORN}.pens`)], says: 'The calves are gone. I guarded the front the whole night. I want that to be known. Nothing got past me at the front.' },
        { when: [{ rung: `${THORN}.yard`, of: 2 }], says: 'You could simply have gone round. Everybody does. It does something to a man, when somebody comes to the front.' },
        { when: [did(`${THORN}.tall`)], says: 'The others have got work. I have stayed. The doctor says that a garden wants somebody at the gate, to tell people that it is open.' },
      ],
      asks: [{ id: 'reckon', when: [did(`${THORN}.tall`), did(`${THORN}.eight`)], ask: 'Ask what has become of the others', says: '“One washes up at the stud. One is a night watchman, and is awake for the first time in his life. Two of them carry clay. The cook has gone home to his mother, and she has put him in the kitchen. And the quiet one ties up beans. That makes eight, with me and him.” He nods at a hut. “It is a strange thing, to know where everybody is.”' }],
    }],
    things: { drain: { text: [{ when: [did(`${THORN}.tall`)], says: ['It is still dark in there, and it still smells of washing-up, but there is no light at the far end for anybody to walk across. Somebody has put a saucer down. There is a hedgehog now who comes in that way.'] }] } },
    changed: [{ id: 'sticksInRack', when: [{ rung: `${THORN}.yard`, of: 4 }], model: 'stickRack', by: 'pole' }],
    ladders: [{
      id: `${THORN}.yard`, place: THORN, name: 'In by the front',
      says: 'There is the drain, and there is the dark, and there is the front. At the front they are ashamed to come at you all together. They come one at a time, with whatever they had in their hands. Nobody here wants to hurt anybody. They have none of them ever got further than wanting the calf.',
      rungs: [
        { name: 'Gao with the pole', who: 'His pole is a good deal longer than the yard is wide.', edge: 0.6, right: 'speed', tell: 'He has to take three steps back to swing it, and there is a hut behind him.', wins: 'You are inside the pole before it has come round. He looks at you over it. “Nobody has ever been this near,” he says.', loses: 'It comes round after all, with all the time in the world, and takes your feet along. He is terribly pleased, and helps you up.' },
        { name: 'The cook', who: 'He has a pan lid, and a grievance.', edge: 0.75, right: 'patience', tell: 'He hits the lid with the ladle and shouts, and he is already red in the face. There is something on the fire behind him, and he keeps smelling the air.', wins: 'You wait. He shouts himself hoarse, and then he says, “It is catching!” and runs. You have won, and there is soup.', loses: 'You went for the lid. It is a very good lid. Your ears are still talking about it.' },
        { name: 'The two who share a coat', who: 'One has the left sleeve and one the right. They count as one.', edge: 0.95, right: 'force', tell: 'They look at each other before every step. The coat has been sewn up down the back, so that it will not hold much longer.', wins: 'You go straight through the middle. The coat has always wanted to be two. They stand there, an arm’s length apart, and see each other for the first time from the front.', loses: 'You dodged to the left, and there was one. You dodged to the right, and there was the other. They shake hands behind your back.' },
        { name: 'The one who ties them', who: 'He is the quiet one. He has a rope, and he is really good with it.', edge: 1.15, right: 'guard', tell: 'He does not come any nearer. He is looking at your wrists, and the loop is lying quite still beside his foot. He wants you to reach.', wins: 'You keep your elbows in, and your hands at home. The loop comes, and comes, and finds nothing that sticks out. In the end he coils it up. “You have held calves,” he says.', loses: 'You reached. It is a beautiful knot. He undoes it for you, and shows you how, and asks you not to tell the calves.' },
      ],
      top: '“Again?” says the quiet one. He has laid the rope out already, in a neat round. “It is only for practice,” he says. “I tie up beans now.”',
    }],
    makers: [{
      id: `${THORN}.pot`, place: THORN, who: 'kuo', name: 'Out of Doctor Kuo’s pot',
      says: '“You have my note. You can do it yourself, with clean hands,” says Doctor Kuo. “If your hands are not clean, bring me the things, and go and sit with the thorns for a while. They are very restful.”',
      done: '“It is bitter,” he says. “If it is ever not bitter, throw it away, and move house.”',
      makes: [{ what: 'plain_antidote', n: 1, uses: [['spirit_grass', 2], ['rice_vinegar', 1], ['medicine_jar', 1]], hours: 6 }],
    }],
  },

  // ---- 13. Low Water
  {
    id: LOW,
    people: {
      he: {
        offers: [`${LOW}.table`],
        asks: [
          { id: 'dyke', when: [knows(`${DYKE}.dyke`)], ask: 'Tell her what you have learned of dykes', says: '“So one can see it beforehand,” she says. “It sweats, and then it sweats brown.” She looks up at it from below, as somebody looks at a neighbour. “Then they knew,” says Widow He. “They knew, and they had to choose. I should not have liked to be asked.”' },
          { id: 'plain', when: [knows(`${CAMPHOR}.plain`)], ask: 'Tell her what lay here before the lake', says: '“There was a street before ours?” she says. “Out there? And it went under as well?” She counts something on her fingers. “Then we were the ones who had moved up,” says Widow He. She laughs, rather shortly. “Nobody can say that we do not learn. We only do it slowly.”' },
        ],
      },
      doorMan: { lines: [{ when: [did(`${LOW}.table`), days('doorMan', 2)], says: 'She has laid for me. She did not ask. There was a plate, and I was behind it. It is a strange thing to be handed the salt.' }] },
    },
    newThings: [{
      id: 'streetTable', by: 'well', name: 'The long table in the street', use: 'Read what is cut in it', hidden: { until: [did(`${LOW}.ninth`)] },
      text: [
        { says: ['They leave it standing now between the ninth days. The fish have got used to it, and sit under it in the heat. Three families have cut their names into the edge, where they sit, and there is a chair for a fourth.'] },
        { when: [did(`${LOW}.table`)], says: ['There are eleven names round the edge. Seven of those have nobody left to sit there. In front of each there is a cup all the same, turned over, so that no leaves fall in.', 'Next to the kitchen end is a twelfth. They have cut it a little deeper than their own, because you are not here to see to it.'] },
      ],
    }],
    changed: [{ id: 'streetTable', when: [did(`${LOW}.ninth`)], model: 'longTable', by: 'well' }, { id: 'washingOut', when: [did(`${LOW}.roof`)], model: 'washHooks', by: 'doors' }],
    tasks: [{
      id: `${LOW}.table`, title: 'Three doors, and supper behind each', land: L, when: { done: [`${LOW}.ninth`] }, gives: { topic: `${LOW}.names` },
      keep: 'a wooden spoon with eleven notches', use: { is: 'shelf', line: 'One notch for each house. You have never eaten with it. It does not seem to be that sort of spoon.' },
      asks: ['“You have sat at our table in the water,” says Widow He. “Now you come and sit at the ones on dry land. They have all asked. They asked me to ask, because they were afraid that you might say no.”'],
      parts: [
        { is: 'marks', says: 'The Luo family, at Paddyford. Come hungry.', marks: [{ id: 'paddyford', says: 'Four people and one quilt. You get a corner of it for your knees. They argue about which house had the pear tree, and all four of them draw it for you on the table with a wet finger, in four different places.' }] },
        { is: 'marks', nextDay: true, says: 'Mr Peng, at Reed Landing.', marks: [{ id: 'reedLanding', says: 'He gives you his own chair, and stands. He tells you who lived in the first house, and the second, and so on down the street, and at every one he moves his hand a little to the left. When he gets to his own he sits down on the floor.' }] },
        { is: 'marks', nextDay: true, says: 'And Widow He herself, at Goosewater.', marks: [{ id: 'goosewater', says: 'She has cooked for eleven. “I always do,” she says. “With less it does not taste.”' }] },
      ],
      end: 'She gives you the spoon that she stirred with. “You know all of them now,” says Widow He.',
    }],
    topics: [{ id: `${LOW}.names`, place: LOW, name: 'Who lived in the eleven houses', says: 'He, Peng, Luo, the man with the door, and seven more whom you know only from supper. Eleven houses, and you could go down the street and greet them.' }],
  },

  // ---- 14. Rain Cup Spring
  {
    id: SPRING,
    people: { ningSao: {
      lines: [{ when: [did(`${SPRING}.outlet`), { season: 'winter' }], hours: [5, 12], says: 'It does not freeze, this one. It only goes a little slower, and thinks about it. Put your hands in, it is warmer than you are.' }],
      asks: [{ id: 'cup', when: [{ has: 'stone_cup' }], ask: 'Ask what the water is good for', says: '“For being thirsty,” says Ning Sao. “And if you have been knocked about, it takes the worst off. Fill your cup, and drink it there and then. By the time it has been carried home it is only water. The pagoda does not like me to say that.”' }],
    } },
    things: {
      cup: { text: [
        { when: [did(`${LOW}.roof`)], says: ['The grey stone cup, with a chip where everybody’s lip goes. Today there is something of wood smoke in it, and wet rope, and thirty people shouting “now”.'] },
        { when: [did(`${HERON}.hull`), { season: 'spring' }], says: ['The grey stone cup. It tastes of pitch. You cannot say that it is nice. You drink all of it, and look rather proud.'] },
        { when: [did(`${STUD}.grey`), { season: 'summer' }], says: ['The grey stone cup. It tastes of warm animal, and of walking beside somebody, a long way, at her speed.'] },
        { when: [did(`${DROVER}.nights`), { season: 'autumn' }], says: ['The grey stone cup. It tastes of cold grass at night. At the bottom there is something that you would have sworn was a goose.'] },
        { when: [did(`${ROOFS}.sutra`), { season: 'winter' }], says: ['The grey stone cup. It tastes of lamp oil and ink. When you have finished it you have the feeling that somebody has turned over a page.'] },
      ] },
      roof: { works: [{ is: 'dwell', ground: `${SPRING}.pool`, label: 'Sit with the pool' }] },
    },
    newThings: [{
      id: 'herbs', by: 'outlet', name: 'What grows below the outlet', use: 'Kneel down and look', hidden: { until: [did(`${SPRING}.outlet`)] },
      text: [
        { says: ['Since the water runs, something has come up along it. There is mint, and a small blue flower, and a kind of cress that frogs seem to think a lot of. It was all in the mud. It had only been waiting for somebody to move a stone.'] },
        { when: [knows(`${SPRING}.waters`)], says: ['You know by now what each of them is there for. The mint stands where the water is quick, and is good for the head. The cress stands where it is slow, and is good for the blood. The blue one stands wherever it likes. It is good for people who have to look at something.'] },
      ],
    }],
    changed: [{ id: 'runningWater', when: [did(`${SPRING}.outlet`)], model: 'springRunnel', by: 'outlet' }, { id: 'politeTable', when: [{ chose: 'willowmere:rainCupSpring.thread', as: 'sect' }], model: 'teaTable', by: 'roof' }],
    grounds: [{
      id: `${SPRING}.pool`, place: SPRING, name: 'The pool in the reeds', dao: 'rain', kind: 'element',
      says: 'It is six paces across, and has no opinion of itself. You sit down on the stone, and lean to the east, because of the roof.',
      depths: [
        { name: 'The top of it', minutes: 3, hint: 'Sit down. There is nothing to be clever about.', says: 'A frog. A ring. A cloud, upside down, with a reed through it. You sat down with a list of things in your head. It has got shorter, and you have not done any of them.' },
        { name: 'Where it comes in', minutes: 6, when: [did(`${SPRING}.outlet`)], hint: 'It is as quiet as somebody with a full mouth. Something is lying in its throat, over by the reeds.', topic: `${SPRING}.waters`, says: 'Now that it runs you can feel where it comes from. There are three small mouths in the sand, and they do not agree. One is quick and cold, for the head. One is slow, for the blood. And from the third it comes up as warm as a hand, and that is the one that people mean when they say that they feel better.' },
        { name: 'Under the stone', minutes: 12, when: [{ realm: 3 }, did(`${SPRING}.thread`)], hint: 'There is something under all this, as thin as a thread. You have not yet followed it to its end.', says: 'You go along the thread, as far as the knot. This time you do not pull at it. It was tied so that somebody should not forget something. You sit there and keep it company. You think of three things that you had forgotten yourself, and one of them makes you laugh aloud, and the frog goes in.' },
      ],
    }],
    topics: [{ id: `${SPRING}.waters`, place: SPRING, name: 'Which water is good for what', says: 'The quick one for the head, the slow one for the blood, the warm one for everything that cannot be explained to a doctor. None of them boiled.' }],
    newPeople: [
      { id: 'politeLeft', by: 'outlet', name: 'The disciple on the left', who: 'He has been told to be polite.', look: 'youthMale', seen: [{ chose: 'willowmere:rainCupSpring.thread', as: 'sect' }], lines: [
        { says: 'Good morning. Please do not mind us. If we are standing in the way, we should be very glad to stand somewhere else.' },
        { says: 'Good morning. We have been here for some time now, and have not been in anybody’s way. We have written that in the report. It was a short report.', when: [{ met: 'politeLeft', days: 3 }] },
      ] },
      { id: 'politeRight', by: 'roof', name: 'The disciple on the right', who: 'She has been told to be polite as well.', look: 'discipleFemale', seen: [{ chose: 'willowmere:rainCupSpring.thread', as: 'sect' }], lines: [
        { says: 'Good morning. He has said it already? Then I shall say it to the frog.' },
        { says: 'Ning Sao gave me a jar to hold, and went off, and came back, and did not say anything. I believe that we have been accepted. I still have the jar.', when: [{ met: 'politeRight', days: 3 }] },
      ] },
    ],
  },

  // ---- 15. The Sluice Under the Dyke
  {
    id: SLUICE,
    people: {
      duo: {
        offers: [`${SLUICE}.round`],
        asks: [
          { id: 'sweat', when: [knows(`${DYKE}.dyke`)], ask: 'Tell him where the dyke is sweating', says: '“By the second alder,” you say, “and it is still clear.” He looks at you for some time. “My sister said the third,” says Warden Duo. He puts on his boots. In the evening he comes back, and there is mud on them up to the knee. “Second,” he says.' },
          { id: 'spring', when: [chose(`${SLUICE}.mend`, 'leave'), { season: 'spring' }], ask: 'Do the spring looking-at with him', says: 'You go down together. He holds the lamp, and you lay your hand on the gate. Up a hand, down a hand. “Is it the same as last year?” he says. It is the same. He cuts two strokes into the door post, one under the other, and blows the dust off yours.' },
        ],
      },
      clerk: { asks: [{ id: 'nod', when: [knows(`${DROVER}.nod`)], ask: 'Nod to him, and say nothing', says: 'He stops in the middle of a step. He looks behind him, to see for whom it is. Then he shifts the dark lantern to the other hand, and nods as well, and writes something in his book, and draws a line under it, with great care.' }] },
    },
    things: { wheels: { works: [{ is: 'records', courses: [`${SLUICE}.round`], label: 'Read the chalk by the wheels', when: [did(`${SLUICE}.round`)] }] } },
    newThings: [
      {
        id: 'gauge', by: 'mouth', name: 'The gauge in the first tunnel', use: 'See how high it stands', hidden: { until: [did(`${SLUICE}.gates`)] },
        text: [
          { says: ['A board with lines on it, as tall as you are. The water stands at the third line, and three steps of the stair are dry that were not dry before you came. On the fourth sits a crab, and does not know what to make of it.'] },
          { when: [chose(`${SLUICE}.mend`, 'mend')], says: ['The water stands at the third line. It stood there yesterday. Somebody has oiled the float, and it has nothing to do. The crabs have moved all their things down to the lowest step, in order of size. They seem to have decided that it can be trusted.'] },
          { when: [chose(`${SLUICE}.mend`, 'leave')], says: ['Up a hand, down a hand. There is a wet band on the board as wide as that, and it shines. The crabs move their things up a step in the evening and down a step in the morning. They would be quite lost without it.'] },
        ],
      },
      {
        id: 'crabs', by: 'mouth', name: 'Eyes, on the fourth step', use: 'Hold still', hidden: { until: [did(`${SLUICE}.gates`)] },
        text: [
          { says: ['There are more of them than you thought. The largest is as wide as a table, and has a hinge on her back that she must have put there herself. They look at your buttons, one after another, from the top down.'] },
          { when: [did(`${SLUICE}.bronze`)], says: ['They know you. The large one with the hinge comes up a step, and lifts one claw, slowly. There is a button in it. She does not want to give it back. She only wants you to see how well it has kept.'] },
        ],
      },
    ],
    changed: [
      { id: 'dryStairs', when: [did(`${SLUICE}.gates`)], model: 'markBand', by: 'gauge' },
      { id: 'straightGate', when: [chose(`${SLUICE}.mend`, 'mend')], model: 'levelSluiceGate', by: 'lakeGate' },
    ],
    tasks: [{
      id: `${SLUICE}.round`, title: 'The warden’s round', land: L, again: true, when: { done: [`${SLUICE}.gates`] },
      asks: ['“My father did it while the rice was boiling,” says Warden Duo. “Lake, marsh, the middle one, and then through the office and up the ladder. If the water stands level on both sides, she lifts with one finger. If it does not, you may bring your whole family.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'lamp', marks: [{ id: 'lakeWheel', says: 'Shut. You feel the lake lean on it, and think better of it.' }, { id: 'marshWheel', says: 'Open. It goes away down there with a noise like an uncle after soup.' }, { id: 'level', says: 'Wait until it is the same height on both sides. Now one finger.' }, { id: 'office' }, { id: 'ladder' }], spoilt: { rushed: 'The gate would not lift, and then it did. You are sitting in the marsh, in good company. Begin again from the lake wheel.' } }],
      course: { by: 'time', tiers: [{ name: 'The rice is burnt', within: 160 }, { name: 'The rice is soft', within: 120, gives: { topic: `${SLUICE}.locks` } }, { name: 'The rice is right', within: 90 }, { name: 'It wants another minute', within: 70 }] },
      end: 'You come up through the lid. Warden Duo is standing there with the pot in one hand and two bowls in the other. He takes off the lid and looks in. He does not say what he thinks. You both eat it.',
    }],
    topics: [{ id: `${SLUICE}.locks`, place: SLUICE, name: 'How a sluice holds', says: 'A sluice gate lifts only when the water stands level on both sides. Then it lifts with one finger.' }],
  },

  // ---- 16. The Goose-Blue Clay Pits
  {
    id: PITS,
    people: {
      mo: { offers: [`${PITS}.trench`], works: [{ is: 'judge', eye: `${PITS}.grading`, label: 'Sort the lumps with him', when: [did(`${PITS}.dig`)] }] },
      shi: {
        offers: [`${PITS}.washing`],
        asks: [{ id: 'badge', when: [knows('fallenBattlefield:orderOfTheLevelGrave.badges')], ask: 'Ask to see the thing with the holes', says: '“That? A button,” says Digger Shi. You turn it over. There are four small holes round the edge, and in one of them there is still thread. Somebody had sewn it on, properly, and with a double knot. So you know which of the two it was. “Is it worth something?” he says. You tell him what it is. He wipes the shelf before he puts it back.' }],
      },
      nie: { works: [{ is: 'order', maker: `${PITS}.kilnCart`, label: 'Send an order up to the kiln', when: [did(`${PITS}.cart`)] }] },
    },
    newThings: [{
      id: 'trough', by: 'shed', name: 'The washing trough', use: 'Look at what has settled',
      text: [
        { says: ['Three basins, one below the other. Into the first they throw what comes out of the pit. In the last there is something as smooth as cream, and a leaf lying on it, and the leaf has not sunk.'] },
        { when: [did(`${PITS}.washing`)], says: ['Three basins. You know them now. The sand gives up first, then the roots, and then the brown. What stays in the water longest is the blue. It is in no hurry to come down, and nobody is allowed to speak loudly near it.'] },
      ],
    }],
    changed: [{ id: 'openTrench', when: [did(`${PITS}.trench`)], model: 'turnedEarth', by: 'oldWall' }],
    tasks: [
      {
        id: `${PITS}.washing`, title: 'Down through three basins', land: L, again: true, when: { hours: [6, 18], done: [`${PITS}.dig`] }, gives: { skill: 'forging' },
        asks: ['“Digging is only fetching it,” says Digger Shi. “Now it has to be washed, and one washes it by leaving it alone at the right moments. The potters send it back, you know. With a note.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'bucket', marks: [{ id: 'stir', says: 'You stir, until it is all one brown soup and you cannot believe that there was ever anything blue in it.' }, { id: 'sand', after: 20, says: 'The sand has gone down. Pour off what is still floating, and not the last hand of it.' }, { id: 'roots', says: 'A root, a snail shell, somebody’s fish hook. They go into the bowl for the shelf.' }, { id: 'cloth', after: 20, says: 'Into the cloth, and hang it up. It drips blue.' }], spoilt: { shaken: 'You knocked against the basin. It has all got up again. You will have to wait until it has forgotten.' } }],
        end: 'You put your thumb into it, and there is nothing in the way at all. “That one will not come back with a note,” says Digger Shi.',
        later: { ends: ['Smooth as cream. A leaf has come down on it, and lies there.', 'There was a tooth in it. It goes to the others on the shelf.', 'A little of it is brown still. “For the diggers’ cups,” says Digger Shi. “We like to know what we are drinking out of.”'] },
      },
      {
        id: `${PITS}.trench`, title: 'The road in the wall', land: L, when: { hours: [6, 18], done: [`${PITS}.wall`] },
        keep: 'a cart nail out of an old road', use: { is: 'shelf', line: 'It is bent. Somebody stopped here once, and swore, and went on with three.' },
        asks: ['You have read it in the wall: under the white shells, a hand deep, there runs a road. “It must go somewhere,” says Digger Mo. “They do. I have never looked. One does not dig sideways, it brings down the top.” He has already got the small spade in his hand.'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'brush', says: 'Go in from the side, a finger at a time.', marks: [{ id: 'shells', says: 'The shells come away first. They are as small as fingernails, and each of them has a little of that night’s sand in it.' }, { id: 'ruts', says: 'Two ruts, an arm’s length and a half apart. The carts were narrower than ours. So, presumably, were the quarrels.' }, { id: 'nail', says: 'A nail, bent, right in the left-hand rut.' }] },
          { is: 'guess', nextDay: true, tries: 2, says: 'By morning the light comes in low, and you see it better. Which way did they go when they were loaded?', wrong: 'Digger Mo gets down on his stomach and looks along it. “I should not have said so,” he says. “Look at the edges again.”', among: [
            { id: 'lake', label: 'Towards the lake', tell: 'On the side towards the lake the ruts are deep, and the clay stands up at the edges. Coming back they are hardly a scratch.' },
            { id: 'hills', label: 'Towards the hills', tell: 'On the side towards the hills the ruts are deep, with the marks of small feet pushing. Coming back they are hardly a scratch.' },
            { id: 'both', label: 'Both ways the same', tell: 'The ruts are as deep on this side as on that, and in the middle the two pairs have worn into one.' },
          ] },
        ],
        end: '“So they had something to carry,” says Digger Mo. He stays where he is, with his chin on the road. Then he puts two boards over it, and a stone on the boards. “We shall go round,” he says.',
      },
    ],
    eyes: [{
      id: `${PITS}.grading`, place: PITS, name: 'Blue, brown, or neither', skill: 'forging',
      says: 'Digger Mo throws you a lump. You are to say what it is before it has got warm. “Do not look at it so hard,” he says. “It is not going to confess.”',
      answers: [{ id: 'bowls', label: 'Blue, for bowls' }, { id: 'tiles', label: 'Brown, for tiles' }, { id: 'sandy', label: 'Sandy: back it goes' }, { id: 'jars', label: 'Fat clay, for tall jars' }],
      lots: [
        { id: 'cold', right: 'bowls', says: 'It is cold right through. When you break it, it does not crumble. It lets go of itself along one smooth face, blue-grey, like slate.', why: 'One smooth face and no grain. That is what a thin wall is made of.' },
        { id: 'grit', right: 'sandy', says: 'It is a lovely blue. You bite off a crumb, as he does, and it says something between your teeth.', why: 'It crunched. In the kiln every one of those grains wants to go its own way.' },
        { id: 'red', right: 'tiles', says: 'It is the brown of a cow, and has a rusty thread through it. It is firm, and smells of rain on a path.', why: 'The rust burns red and hard. It makes a poor cup, and a roof for eighty years.' },
        { id: 'slug', right: 'jars', says: 'It is dark, and nearly greasy. You roll it into a string and wind the string round your finger, and it does not crack anywhere.', why: 'If it goes round a finger it will stand up by itself as high as your hip. Potters call that fat.' },
        { id: 'thumb', right: 'bowls', says: 'You press your thumb in and take it away. Every line of your thumb is there, and it is still there when you have counted ten.', why: 'It keeps what it is given. That is all one asks of a bowl.' },
        { id: 'crumb', right: 'tiles', says: 'It breaks off in lumps as large as a walnut, brown, with a bit of straw in them. If you wet it, it sulks for a while, and then it holds.', why: 'Slow, brown and stubborn. That is a tile already.' },
        { id: 'spark', right: 'sandy', says: 'You hold it up to the sun, and it glitters all over, very prettily, like a frost.', why: 'What glitters is sand. Visitors from town always take that one home.' },
        { id: 'belt', right: 'jars', says: 'It comes off the spade in one long piece, like a belt, and hangs down on both sides of your hand, and thinks about falling, and does not.', why: 'It holds on to itself. A tall jar has nothing else to hold on to.' },
        { id: 'worm', right: 'bowls', says: 'It is wet and pale. A brown streak runs through it that wipes off with the thumb, and under that it is blue as a goose’s eyelid.', why: 'The brown was only on the outside, off the spade. One should always wipe it before one judges it.' },
      ],
      ranks: ['Has caught a lump', 'Is thrown the difficult ones', 'Need not bite it'],
      gives: [{ skill: 'forging' }, { topic: `${PITS}.seam` }],
    }],
    topics: [{ id: `${PITS}.seam`, place: PITS, name: 'How blue clay is told from the rest', says: 'It breaks along one smooth face, keeps your thumb, and says nothing between the teeth.' }],
    makers: [{
      id: `${PITS}.kilnCart`, place: PITS, who: 'nie', name: 'By cart to the Blue Bowl Kiln',
      says: '“I go up there with clay, and come down with nothing,” says Carter Nie. “It hurts me, all that empty cart. If you want something thrown, give me the clay for it, and tell me how high it is to be. I show them with my hand.”',
      done: 'It is on the cart, in straw, and his daughter is sitting next to it. She has held it with both arms, the whole way down. “It is still warm,” she says. It was a two hours’ drive.',
      makes: [{ what: 'roof_tile', n: 2, uses: [['blue_clay', 1]], hours: 8 }, { what: 'medicine_jar', n: 1, uses: [['blue_clay', 2]], hours: 8 }, { what: 'furn_clayVase', n: 1, uses: [['blue_clay', 2]], hours: 12 }, { what: 'wine_jar', n: 1, uses: [['blue_clay', 3]], hours: 16, bond: 2 }],
    }],
  },
];
