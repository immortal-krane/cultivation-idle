// DRAFTS: the second layer of the Mirage Sands, its villages with it (docs/world-plan/improve/HOW.md). Nothing of the game may
// import this file. What is done of each of the owner's entries is docs/world-plan/improve/record/mirageSands.json.
import type { Ask } from '../types';
import type { More } from '../../works/types';

const L = 'mirageSands';
const YONGSHA = `${L}:yongsha`, OASIS = `${L}:secondOasis`, KILN = `${L}:nineChainKiln`, AWNING = `${L}:redAwningPeople`;
const GLASS = `${L}:houseOfUnpouredGlass`, READER = `${L}:sandReadersTower`, DUNE = `${L}:duneThatRuns`, CELLAR = `${L}:coolCellar`, CHESS = `${CELLAR}.chessBoard`;
const FOXES = `${L}:courtOfSmallFoxes`, UNDER = `${L}:waterUnderTheSand`, CAMP = `${L}:diggersCamp`;
const NINE = `${L}:townNinewells`, PALM = `${L}:townPalmgate`, POTTERS = `${L}:townPottersShade`, WIND = `${L}:townGlasswind`, SALT = `${L}:townSaltferry`, GREEN = `${L}:townGreenEdge`;
const did = (task: string): Ask => ({ did: task });
const chose = (task: string, as: string): Ask => ({ chose: task, as });
const days = (met: string, n: number): Ask => ({ met, days: n });
const knows = (topic: string): Ask => ({ knows: topic });
const tier = (course: string, n: number): Ask => ({ course, tier: n });
const bond = (who: string, of: number): Ask => ({ bond: who, of });
const event = (id: string): Ask => ({ event: id });

export const MORE: More[] = [
  // ---- 414. Yongsha, the City Under
  {
    id: YONGSHA,
    people: {
      anming: {
        offers: [`${YONGSHA}.round`, `${YONGSHA}.roofs`],
        lines: [{ when: [did(`${YONGSHA}.dyers`), days('anming', 3)], says: 'Three streets. My grandfather used to say the names of them to me, to send me to sleep. I had taken them for a poem.' }],
        asks: [
          { id: 'ninth', when: [knows('soulValley:ninefoldArrayField.ninefold')], ask: 'Tell him about the ninth stone', says: '“Eight that hold, and one that lets go?” says Chu Anming. He looks up at the arches, and counts, and his lips move. “We have always propped the ninth,” he says. “It creaks. It has creaked since my father’s time.” He goes and takes the prop away. You both step back. It creaks once more, and then, for the first time in sixty years, it stops.' },
        ],
      },
      lan: {
        offers: [`${YONGSHA}.dyers`],
        works: [{ is: 'library', library: `${YONGSHA}.library`, label: 'Read what the city kept', when: [did(`${YONGSHA}.first`)] }],
        asks: [
          { id: 'hand', when: [knows('ghostlightFens:conventOfWrittenNames.script')], ask: 'Ask about the shelf in round writing', says: '“That? I had thought that it was a pattern,” says Chu Lan. You read her the first line. There are no corners in it anywhere. “So that no name is ever crossed,” she says after you. She puts down her apron, and goes up the ladder in her stockings.' },
        ],
      },
      wick: {
        lines: [{ when: [bond('wick', 2)], says: 'I have crossed off eleven. You are good at questions. Mother says that you make up the ones you do not know, but I have put a small dot by those.' }],
        works: [{ is: 'gift', likes: ['goose_feather', 'mountain_plum', 'honey_cake', 'dew_lotus', 'fest_mooncake'], says: 'He holds it up to the lamp, and turns it round, and holds it against his cheek. “Is there more than one of these?” says Wick. He writes something on his list, and crosses it off.' }],
        asks: [
          { id: 'hill', ask: 'Tell him what a hill is', when: [days('wick', 2)], says: '“It is a floor that has got up,” you say. He thinks about it. “All of it? And people live on that?” You say that they do, and that they complain about it. He writes down: stairs, but without the edges.' },
          { id: 'map', when: [bond('wick', 3)], ask: 'Ask to see the back of his list', says: 'It is a map. He has drawn every street that is lit, and a good many that are not. “Those I have only heard,” says Wick. “If you shout, it comes back different. A long street is late. A square says it twice.” At the bottom stands a street that says nothing at all, and he has drawn a door on it, with a question mark for a handle.' },
        ],
      },
    },
    newThings: [
      {
        id: 'sign', by: 'cupboard', name: 'A sign cut in the corner', use: 'See which way it points', hidden: { until: [did(`${YONGSHA}.first`)] }, works: [{ is: 'judge', eye: `${YONGSHA}.signs`, label: 'Learn to read the signs' }],
        text: [
          { says: ['Forty thousand people had to find their way home here, and there was never any sun to go by. So there is a stone let into every corner, at the height of a child’s eyes, with a small picture on it. Nobody has looked at them for a long time. They are quite clean. The boy uses them to scratch his back.'] },
          { when: [knows(`${YONGSHA}.underStreets`)], says: ['A foot points down. A hand points out. A drop is water, and an eye means that somebody is looking, so behave.', 'You go by them now without stopping, as one does at home. It is only when you are past that you notice you have read something.'] },
        ],
      },
      {
        id: 'press', by: 'cupboard', name: 'The coin press in the mint', use: 'Look at the press', hidden: { until: [did(`${YONGSHA}.second`)] }, offers: [`${YONGSHA}.mint`],
        text: [
          { says: ['It is as tall as you are, and it has been oiled. That must have been the last thing that anybody did here. In the tray lie eleven blanks, waiting their turn, and on the wall there is a hook with a leather apron on it, and in the pocket of the apron there is half a biscuit.'] },
          { when: [did(`${YONGSHA}.mint`)], says: ['Wick has taken over the mint. He has a stool to stand on. The apron goes round him twice. There are now coins under the leg of the kitchen table, on the eyes of the painted fish, and one in the soup.'] },
        ],
      },
      {
        id: 'blankWall', by: 'library', name: 'A wall with two signs on it', use: 'Read the signs', hidden: { until: [did(`${YONGSHA}.dyers`), knows(`${YONGSHA}.underStreets`)], hint: 'There is a wall at the end of the third street with something cut into it. You cannot read it yet. Somebody could teach you the signs.' }, offers: [`${YONGSHA}.window`],
        text: [
          { says: ['A foot and a hand, on one stone. Down, and out. No other corner has both. Under them the plaster is a little newer than the rest, and at the height of a hand it has been worn quite smooth, as a wall gets when somebody leans on it to think.'] },
          { when: [did(`${YONGSHA}.window`)], says: ['It stands open. There is a small room, a chair, and a pane of thick green glass with the sand lying against it on the other side. There is a second chair now. Chu Lan brings her sewing.'] },
        ],
      },
    ],
    changed: [
      { id: 'thirdLamps', when: [did(`${YONGSHA}.dyers`)], model: 'lampNicheLit', by: 'library' },
      { id: 'kingsWindow', when: [did(`${YONGSHA}.window`)], model: 'coolWallPlug', by: 'blankWall' },
    ],
    tasks: [
      {
        id: `${YONGSHA}.dyers`, title: 'Where the dyers lived', land: L, sub: 'Chu Lan, over a map with a hole in it', when: { realm: 3, done: [`${YONGSHA}.second`] }, keep: 'a strip of blue from the Street of the Dyers', use: { is: 'shelf', line: 'It was dyed before anybody thought of living underground. In lamplight it is black. In the sun it is the colour of the thing they were all trying to get away from.' },
        asks: ['“They asked for awnings, and then for thicker awnings,” says Chu Lan. “I should like to see where they lived. The map has a hole in it just there. But they left it in writing.” She holds the lamp to it. “Go down first. Then go where the water went, for they could do nothing without it. And then take the street that has no sign. It never needed one. One went by the nose.”'],
        parts: [
          { is: 'solve', says: 'Four ways lead off the square, and there is a stone at each corner.', right: ['foot', 'drop', 'none'], wrong: 'You come round three corners, and there is the square again, and Chu Lan with the lamp. “That is how they did it with the tax men,” she says.', turns: [{ id: 'hand', label: 'The way with the hand' }, { id: 'none', label: 'The way with no sign' }, { id: 'foot', label: 'The way with the foot' }, { id: 'eye', label: 'The way with the eye' }, { id: 'drop', label: 'The way with the drop' }] },
          { is: 'marks', says: 'Light the lamps as you go. There are only five on this street, and a great many hooks.', inOrder: true, holding: 'taper', marks: [
            { id: 'hooks', says: 'The hooks are for cloth. It hung across the street from side to side, all the way along, so that nobody here had seen the sky for years before it was taken away.' },
            { id: 'vats', says: 'Six vats, dry, and round each of them a ring on the floor: red, red, yellow, green, red. The sixth ring is blue, and it is still damp. No. It only looks like that.' },
            { id: 'fourteen', says: 'Number fourteen. Three rooms, and a bird cage. The little door is open. They let it go before they went down. Somebody has written the date on the wall, and “sang”.' },
            { id: 'jar', says: 'In the last house there is one jar with the lid tied on. You lift it. The blue in there has been waiting for six hundred years, and it goes up your sleeve as if it had only been a week.' },
            { id: 'square' },
          ], spoilt: { away: 'You turned back, and the lamps went out one after another behind you. It is the draught, says Chu Anming. He says it very quickly. Begin again at the first.' } },
        ],
        end: 'Chu Lan stands under the hooks and holds up both arms, as if there were cloth. “It must have been like walking about in a tent,” she says. “I begin to see it. It crept up on them.”',
      },
      {
        id: `${YONGSHA}.mint`, title: 'One coin', land: L, again: true, gives: { skill: 'forging' }, when: { realm: 3, done: [`${YONGSHA}.second`] },
        asks: ['There is a slate next to the press, for whoever had the early shift. “The blank first. Then the upper die down on it, by hand, and gently. Then the bar, once, with all your weight. LIFT THE DIE BEFORE YOU TOUCH THE COIN. Signed, what is left of Master Zhu.”'],
        parts: [{ is: 'solve', says: 'The clay guards are watching. It is what they are for.', right: ['blank', 'lower', 'bar', 'lift', 'take'], wrong: 'There is a crunch. It has come out with half a well on it, and a thumbnail. “That one is mine!” says Wick.', turns: [{ id: 'take', label: 'Take the coin' }, { id: 'bar', label: 'Swing the bar, once' }, { id: 'blank', label: 'Lay in a blank' }, { id: 'lift', label: 'Lift the die' }, { id: 'lower', label: 'Bring the die down by hand' }] }],
        end: 'It rolls out and falls over. It is quite new, and there is nowhere in the world where one could spend it. The nearest of the guards bends down, very slowly, to see whether it is a good one, and straightens up again.',
        later: { ends: ['Wick bites it, as he has read that one should. He has now got a loose tooth, which he had also been wanting.', 'It goes to the guards. One each, says Wick. They have not been paid for six hundred years.', 'This one has the well upside down. Chu Lan says that they would have been stoned for it. She has put it in her purse.'] },
      },
      {
        id: `${YONGSHA}.roofs`, title: 'Which arch is tired', land: L, sub: 'Chu Anming, lamp keeper', again: true, gives: { skill: 'formations' }, when: { realm: 3, done: [`${YONGSHA}.second`] },
        asks: ['“It is not the walls that keep it off us,” says Chu Anming. “Walls would have given up long ago. It is the nine arches. They pass it round. It is always somebody else’s turn to carry it, and so nobody has too much.” He gives you a hand lamp. “But one of them is always the one who is carrying. He should have a flag put in him, before he drops it.”'],
        parts: [{ is: 'guess', tries: 2, says: 'You go along under all nine. The sand up there does not make a sound.', wrong: 'You push in the flag. The arch does not take any notice. Behind you a little sand comes down somewhere else, politely.', among: [
          { id: 'fish', label: 'The arch with the fish', tell: 'You hold up the lamp under each. The flame stands straight, except that by the painted fish it leans in, as one leans in to hear somebody who is speaking low.' },
          { id: 'cat', label: 'The arch with the cats', tell: 'You lay your hand on every pillar. They are cold. The one with the cats on it is as warm as a cat.' },
          { id: 'grain', label: 'The arch by the granary', tell: 'There is a line of ants on the floor. It goes straight along the wall, and by the granary it makes a great bow round nothing at all, and comes back.' },
          { id: 'mint', label: 'The arch by the mint', tell: 'The guards stand in a row. The one next to the mint has moved over by one step. You would not say so to his face.' },
          { id: 'bare', label: 'The arch with no picture', tell: 'You hum. The arches hum back, all on one note. Only from the bare one it comes a little flat, like a man singing with a trunk on his shoulders.' },
        ] }],
        end: 'The flag goes in, and hums. Overhead something is handed on, very large and quite gentle, from one to the next, and round. “Good night,” says Chu Anming to the arch. He does not mean it as a joke.',
        later: { asks: ['“Somebody has got it again,” says Chu Anming, and looks up. “Somebody always has. Go and find out who, and let him put it down for a bit.”'], ends: ['It passes over your head with a noise like a large animal turning over in its sleep.', 'A handful of sand comes down, and stops, and that is all. It has only been counting its change.', '“My wife says that it is just the same with us three,” says Chu Anming.'] },
      },
      {
        id: `${YONGSHA}.window`, title: 'Down, and out', land: L, when: { realm: 3, done: [`${YONGSHA}.dyers`] },
        asks: ['A foot, and a hand. They built nothing in this city that they did not write down, and nobody ever wrote this down. You put your palm where the plaster is smooth. It gives, like somebody who has been waiting to be asked.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [
            { id: 'plug', says: 'The stone swings in without a sound. There are nine steps, and they go down.' },
            { id: 'room', says: 'It is the smallest room in the city. It has a bed, a stove for one pot, and a chair. Over the bed hangs a crown, on a nail, with somebody’s nightcap in it.' },
            { id: 'glass', says: 'The chair faces a window. The glass is as thick as a book, and behind it there is sand, lit up a very little from above. He must have had them leave a shaft open.' },
            { id: 'paper', says: 'There is a petition on the sill. “To the people of Yongsha. The undersigned asks whether he might keep one window.” Under it there are four thousand seals, and every one of them says “granted”.' },
          ] },
          { is: 'choose', says: 'He signed it with his own name, and not with his title. It was Bo.', options: [
            { id: 'read', label: 'Read it out to Chu Lan', says: 'She does not say anything for so long that the boy comes to see what has happened. “I was brought up to spit when I heard his name,” says Chu Lan. “And it was Bo.” She takes the nightcap down, and washes it.' },
            { id: 'sit', label: 'Sit down in his chair for a while', says: 'The sand behind the glass moves. It is one grain, and then another one, a long way apart. After an hour you find that you have been following it as one follows a fire. He was not looking for the way out. He just liked to have something to look at.' },
            { id: 'close', label: 'Close it again, and tell nobody', says: 'You push the stone home. In the evening Wick comes and leans against the wall there with his list. He has his hand on the smooth place. He looks at you, and you look at him, and neither of you says anything about it.' },
          ] },
        ],
      },
      {
        id: `${YONGSHA}.round`, title: 'The lamp round', land: L, sub: 'Chu Anming, lamp keeper', again: true, when: { realm: 2, done: [`${YONGSHA}.first`] },
        asks: ['“It takes me until noon, or midnight,” says Chu Anming. “My knee is not what it was, whatever time it is. You might do the lower corner for me. Always towards the gate. The oil runs down again behind you, so it is no use to be thorough. One has to be quick, and look as though one were not.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'taper', marks: [{ id: 'door' }, { id: 'fishWall', says: 'The fish. Good evening.' }, { id: 'steps' }, { id: 'buttons', says: 'The jar of buttons. She has still not come back for it.' }, { id: 'square' }, { id: 'gate', says: 'The gate. The bolts are on the inside. You check, as he does.' }], spoilt: { away: 'You turned your back to the gate. He is only one man, but he can sigh like six hundred. Begin again.' } }],
        course: { by: 'time', tiers: [{ name: 'In time for noon', within: 210 }, { name: 'In time for breakfast', within: 160, gives: { item: 'furn_clayLamp' } }, { name: 'Before the oil has noticed', within: 120 }, { name: 'As his father did it', within: 90 }] },
        end: '“And they are all lit at once,” says Chu Anming. He stands at the top of the street with his hands behind him. “We never get to see that. By the time I am here, I am still down there.”',
      },
    ],
    libraries: [{
      id: `${YONGSHA}.library`, place: YONGSHA, name: 'The library of the City Under', keeper: 'lan', lends: true,
      says: 'It is one hall with four thousand shelves in it, and you have a lamp. The books are sorted by who would have needed them. “You may take one home,” says Chu Lan. “They used to charge a day’s fine for a day late. I have worked it out for the last one who did not bring his back. He owes us the palace.”',
      floors: [
        { name: 'For whoever has just come down', books: [`${YONGSHA}.way`, `${YONGSHA}.heat`, `${YONGSHA}.noise`] },
        { name: 'For the people of the second street', books: [`${YONGSHA}.neighbours`, `${YONGSHA}.daybook`], when: [did(`${YONGSHA}.second`)], shut: 'The stair to it goes past the clay guards. They let nobody by who has not been introduced. Light the second street first.' },
        { name: 'The shelf in the round hand', books: [`${YONGSHA}.kitchen`], when: [knows('ghostlightFens:conventOfWrittenNames.script')], shut: 'It might be writing. It might be a very long drawing of eggs. There are no corners in it. Somewhere, somebody still writes like that.' },
      ],
    }],
    writings: [
      {
        id: `${YONGSHA}.way`, place: YONGSHA, title: 'Which Way Is Down', by: 'the Office of Corners', kind: 'records',
        pages: [
          '“Welcome. You will have noticed that there is no sky. This is not a mistake and need not be reported. There is a stone at each corner with a picture on it. A foot shows the way to a lower street. A hand shows the way to a gate. A drop shows the way to water. An eye shows that there is a guard. If you see all four on one stone, you are in the Office of Corners. Please wipe your feet.”',
          '“Where a stone has two pictures, go by the larger. Where they are of one size, somebody has made an error, and we should be glad to hear of it. Where there is no stone, ask a child. Do not follow a cat. The cats know a very good way everywhere, but it is as high as a cat.”',
          '“A long street answers late when you call. A square answers twice. A street that has fallen in does not answer. If a street answers before you have called, come back up and tell somebody.”',
        ],
      },
      {
        id: `${YONGSHA}.heat`, place: YONGSHA, title: 'On the Management of Heat', by: 'a Commission of Eleven', kind: 'craft',
        study: { hours: 3, topic: `${YONGSHA}.cool`, says: 'It is a book about pots, in the end. You put your hand on the wall of the library, and it is damp, and you know why.' },
        pages: [
          '“The Commission was asked how a city can be made cool. The first member proposed to move it. The second proposed to move the sun. The remaining nine have written this book. It should be said at the beginning that heat is not an enemy. It is a guest who does not see when it is time to go, and one gets rid of him in the usual way: by leaving a door open on the far side of the house.”',
          '“Air that is let in low and let out high will carry its own weight in heat, and asks for nothing. Hence the towers. A tower must be taller than its neighbour’s opinion of it. A wet cloth hung in the mouth of it is worth forty servants with fans. The Commission has tried both, and the cloth did not talk.”',
          '“A jar that holds its water perfectly will have warm water in it. A jar that lets a little go will have cold. What goes out takes the heat with it, and what stays has the benefit. The Commission has considered whether this is true of other things as well, and has been asked by its wives to stop.”',
          '“Finally: earth forgets. At the depth of a man it has forgotten the day, at the depth of a house it has forgotten the summer. Whoever could live at the depth of ten houses would never be hot again. This is meant as an illustration only.” Under that somebody has written, in another ink: “Why only?”',
        ],
      },
      {
        id: `${YONGSHA}.noise`, place: YONGSHA, title: 'On the Management of Noise', by: 'the same Commission, less one', kind: 'letters',
        pages: [
          '“It has been brought to our attention that it is now cool, and that one can hear everything. Under a roof that is joined to all the other roofs, a man who drops a spoon in the Street of the Dyers wakes up a baby at the North Gate. We have had nine hundred petitions about spoons.”',
          '“We therefore recommend sand. Sand on the roofs takes up sound like bread takes up soup. A finger’s depth, and the carts are gone. A hand’s depth, and there are no more dogs. We tried an arm’s depth over our own office, by way of experiment. We have never got so much done. Three of us have moved in.”',
          'In the margin there is a small drawing of a swift, with its mouth open. Next to it stands, in pencil, and in quite another hand: “One could hear these too, before.”',
        ],
      },
      {
        id: `${YONGSHA}.neighbours`, place: YONGSHA, title: 'On Neighbours, the fourth volume', by: 'one of the Commission, by now alone', kind: 'letters',
        pages: [
          '“In the first three volumes I dealt with neighbours who sing, neighbours who borrow, and neighbours who are right. There remains the neighbour whom one has never seen. He lives behind the wall by my bed. He coughs at night. I cough too, so that he should know that he is not the only one.”',
          '“I have now lived beside him for thirty years. Since there is no weather any more, we have nothing to speak of on the stairs, and so we have never spoken. But when I had the fever he knocked, twice, in the evening. I knocked twice. He did it each night until I was well. I do not know what he looks like. I have dedicated this volume to him.”',
          '“Conclusion. One can do without a sky. I had not thought so, but one can. I have made a list of what one cannot do without, and it is a short one, and I have put it in an envelope, and pushed it under his door.”',
        ],
      },
      {
        id: `${YONGSHA}.daybook`, place: YONGSHA, title: 'The Lamp Keepers’ Daybook', by: 'Chu, and Chu, and Chu', kind: 'records', chained: true,
        damaged: { pages: [1, 2], mend: [['pressed_paper', 2], ['beeswax', 1]], says: 'Two of the pages have been used to wrap candles in. The wax has kept them, in its way. They would have to be eased apart and backed with fresh paper.' },
        study: { hours: 2, gives: { karma: 1 }, says: 'You read out the six hundred names, one after another, aloud, as the first page asks. It takes the evening. Chu Anming stands in the door and answers for each of them. “Here,” he says.' },
        pages: [
          '“We are six hundred, and every one of us has eighty lamps. Whoever reads this after us, please read out the names at the back, aloud, once. It is only that we have never all been in one room, and should like to be.” Then come the names. They are all written very small, to leave room for the others.',
          '“Five hundred and ten. We have given up the outer wards. One does not say so. One says that the lamps there are being rested. It is a good word, and we have all begun to use it. My brother has gone up the tower, to see whether there is still anything there. He said that he would knock.”',
          '“Forty. He has not knocked. I do not think that it means what people say it means. I think that he got to the top, and it was morning.”',
          '“Three. There are now more lamps than one can visit. We have moved six of them to our own door, and we light those. A light by a door means that somebody lives there. That is all it ever meant, really. The rest was only so that one should not fall over things.”',
        ],
      },
      {
        id: `${YONGSHA}.kitchen`, place: YONGSHA, title: 'What the King’s Kitchen Did Without', by: 'a cook who wrote with no corners', kind: 'records',
        study: { hours: 2, says: 'Forty years of suppers, and they get smaller. At the end it is one bowl a day, and he sends half of it back, so that the scullery boy should not go short. It is not a thing that one would find in a chronicle.' },
        pages: [
          '“First year of the roofs. The roofs are to be paid for out of the kitchen. We shall do without the peacocks. His Majesty says that he has never liked them. He says that they look at one.” It is a beautiful hand, all loops, like a string laid down by somebody who was thinking.',
          '“Ninth year. We do without the second course, the wine, and the man who played during the wine. His Majesty came down himself to tell him. They both cried. He has given him the good lute.”',
          '“Thirtieth year. I have asked him why he does not simply say no to them. He was peeling his own onion. ‘They only ever ask for something small,’ he said. ‘You cannot imagine how small. It would have been unkind.’”',
        ],
      },
    ],
    eyes: [{
      id: `${YONGSHA}.signs`, place: YONGSHA, name: 'The stones at the corners',
      says: 'A foot, a hand, a drop, an eye. But the stones are old, and people have leant on them, and some have been mended by somebody who had not seen the first one. You hold up the lamp. Where does it send you?',
      answers: [{ id: 'down', label: 'Down, to a lower street' }, { id: 'out', label: 'Out, to a gate' }, { id: 'water', label: 'To water' }, { id: 'guard', label: 'Nowhere: a guard stands there' }],
      lots: [
        { id: 'toes', right: 'down', says: 'Most of it is gone. There are five small dents in a row at the top, the first of them as large as the other four together.', why: 'A hand has its thumb at the side. Only a foot has them all in a row.' },
        { id: 'thumb', right: 'out', says: 'It is worn as flat as a plate. Four lines go up. One goes off to the left by itself, and has been rubbed quite black.', why: 'The one by itself is a thumb. People touched it as they went out, for luck.' },
        { id: 'tear', right: 'water', says: 'It is an eye, or it was. It has no lid, and it comes to a point at the top. The floor below it slopes, and there is a groove in it.', why: 'An eye has two corners. This has one, and that is a drop. The groove knew it all along.' },
        { id: 'lid', right: 'guard', says: 'It is round at the bottom, and pointed at the left, and pointed at the right. In the dust on the ground there are two very broad square footprints, with their toes to the wall.', why: 'Two corners make an eye. And whatever stood there had been told to stand there.' },
        { id: 'both', right: 'down', says: 'There are two on this one. The hand is as big as a coin. The foot is as big as a hand.', why: 'Where a stone has two, you go by the larger. The Office of Corners says so on its first page.' },
        { id: 'child', right: 'out', says: 'This one has been drawn on the plaster by a child, with chalk. It is a circle with five long sticks on it, going every way.', why: 'Every child draws a hand like that. He had been told to wait here, and where they would all come by.' },
        { id: 'moss', right: 'water', says: 'You cannot see anything at all. The whole stone is under something soft and green. It is the only green thing on the street.', why: 'It does not need its picture any more. Moss only sits where there is something to drink.' },
        { id: 'swept', right: 'guard', says: 'The picture has broken off. But there is no dust at all in front of this doorway, in a half circle, as wide as an arm with a spear in it.', why: 'Something here has been turning round on the spot for six hundred years, and sweeping.' },
        { id: 'heel', right: 'down', says: 'The bottom half is all that is left. It is round and deep, and it is worn deepest at the back.', why: 'One treads on a heel. Nobody has ever leant that hard on the heel of a hand.' },
        { id: 'draught', right: 'out', says: 'There is only a hole where the stone was. You hold up the lamp to it, and the flame lies down flat, and points along the street.', why: 'Air only goes in a hurry when it is going out. The stone would have told you nothing else.' },
      ],
      ranks: ['Finds the way back', 'Is asked the way', 'Could work at the Office of Corners'],
      gives: [{ topic: `${YONGSHA}.underStreets` }],
    }],
    topics: [
      { id: `${YONGSHA}.underStreets`, place: YONGSHA, name: 'The street signs of the city under', says: 'A foot points down, a hand points out. A drop is water, and an eye means that somebody is standing there. Where there are two, go by the larger.' },
      { id: `${YONGSHA}.cool`, place: YONGSHA, name: 'How a city was kept cool', says: 'Let it in low and out high, hang up a wet cloth, and keep your water in a jar that loses a little.' },
    ],
  },

  // ---- 415. The Second Oasis
  {
    id: OASIS,
    people: {
      gardener: {
        works: [
          { is: 'grow', as: 'row', crops: ['spiritGrass', 'jadeGinseng', 'sunfireChrysanthemum'], label: 'See to your row beside the beans', when: [did(`${OASIS}.real`)] },
          { is: 'gift', likes: ['beast_manure', 'spring_silt', 'spirit_rice', 'pale_honey'], says: '“For the beans?” he says. He takes off his hat to it. “They have never been brought anything. People come here and want something. One is pleased, naturally. But one notices.”' },
        ],
        asks: [
          { id: 'when', when: [knows(`${OASIS}.noon`)], ask: 'Tell him what you look out for now', says: '“The lizards!” he says. “They go and stand in the ditch? So that is why they look at me like that.” He waters a bean, thoughtfully. “Then somebody always knows,” he says. “You cannot imagine how often I have sat here and thought, today nobody has noticed.”' },
          { id: 'man', when: [did(`${OASIS}.follow`), bond('gardener', 2)], ask: 'Ask about the man with the full skin', says: '“He stayed for lunch,” says the gardener. “He had brought his own water, and he said that it seemed rude to drink it in front of me. At sunset I told him. He put his head down on his arm, and he said, ‘I know. But would you mind if I were asleep?’” He goes on watering one place for a long time.' },
        ],
      },
    },
    things: {
      post: {
        offers: [`${OASIS}.signs`],
        works: [{ is: 'dwell', ground: `${OASIS}.away`, label: 'Sit down with your back to it', when: [did(`${OASIS}.turn`)] }],
      },
    },
    newThings: [
      {
        id: 'lizards', by: 'post', name: 'Where the lizards stand', use: 'Keep still and watch them',
        text: [
          { says: ['There are four of them, on four stones. Each lifts two feet, and then the other two. They are looking at the palms as well. They do not go. They have seen it before.'] },
          { when: [knows(`${OASIS}.noon`)], says: ['As long as they stand on the stones and lift their feet, it is only light. On the day when it is there, the stones are empty. They have gone, one behind the other, and are standing in a ditch up to their chins.', 'You look at the stones first, now. The palms come second.'] },
        ],
      },
      {
        id: 'edge', by: 'prints', name: 'The edge of something', use: 'Feel along it', hidden: { until: [did(`${OASIS}.turn`), { sense: 60 }], hint: 'There is something about the air by the flag, like a word that you nearly remember. Your senses are not fine enough for it yet.' },
        text: [
          { says: ['You shut your eyes, and hold out your hand. Here it is hot. Here it is hot. Here, for the breadth of two fingers, it is evening, and somebody has just watered something.', 'It goes on to the left and to the right, as straight as a hedge. It is always there. It is only the garden that is not.'] },
          { when: [did(`${OASIS}.real`)], says: ['You find the place at once. Two fingers wide. You put your hand in as far as the wrist. After a moment somebody puts a bean into it, and closes your fingers.'] },
        ],
      },
    ],
    tasks: [{
      id: `${OASIS}.signs`, title: 'What it looks like when it is not there', land: L, gives: { topic: `${OASIS}.noon` }, when: { realm: 2, sky: ['clear'], hours: [9, 14], done: [`${OASIS}.turn`] },
      asks: ['You know by now how it goes when one walks towards it. This time you stay by the post, with your own water, and only look. Somebody has scratched a frog there. Somebody has taken the trouble to scratch a whole frog, and it is not a joke. It has got its mouth shut.'],
      parts: [
        { is: 'marks', says: 'Look at one thing at a time.', inOrder: true, marks: [
          { id: 'palms', says: 'The palms have shadows. It is nearly noon, and yours is a puddle round your feet. Theirs go off to the side as they do at four. It is some other afternoon over there.' },
          { id: 'frog', after: 15, says: 'You listen for the frog. It croaks as you look, and it stops when you look away. A real frog does it exactly the other way round.' },
          { id: 'lizards', after: 15, says: 'Four lizards stand on four hot stones, and lift their feet. If there were water over there, would they?' },
        ] },
        { is: 'solve', says: 'So on the day when it is there, what will you look for, and in which order? Begin with what is nearest to you.', right: ['stones', 'quiet', 'short'], wrong: 'You look, and it is as lovely as ever, and you have taken two steps before you notice. You sit down again by the post, and begin with what is nearest.', turns: [{ id: 'short', label: 'The shadows are as short as mine' }, { id: 'green', label: 'It looks very green' }, { id: 'stones', label: 'The lizards have left their stones' }, { id: 'near', label: 'It seems nearer than before' }, { id: 'quiet', label: 'The frog is quiet when I look' }] },
      ],
      end: 'Under the frog you scratch four small stones with nobody on them. The next person may make of it what they like. They will have time.',
    }],
    grounds: [{
      id: `${OASIS}.away`, place: OASIS, name: 'With your back to it', dao: 'illusion', kind: 'sense',
      says: 'It is behind you. You can hear the leaves. Everything in you would like to turn round, and you sit there with your water beside you, and do not.',
      depths: [
        { name: 'It is still there', minutes: 3, hint: 'Sit down. You need not do anything. That is the difficult part.', says: 'You count your breaths, and between them there is a small voice that says, perhaps today. You had thought that it came from over there. It has the same accent as you.' },
        { name: 'The two fingers', minutes: 8, when: [did(`${OASIS}.signs`)], hint: 'You still do not know what you are not looking at. Watch it from the post one day, properly, one thing at a time.', says: 'There is a line in the heat, behind your left shoulder, where it stops being hot. It has not moved since you sat down. So it is not a dream, for they never keep still. It is a place with its door shut.' },
        { name: 'Who is looking', minutes: 14, when: [{ sense: 90 }, did(`${OASIS}.real`)], hint: 'You have not been there. Or you have been, and could not hear the half of it.', says: 'It comes to you quite slowly that somebody over there has got his back to you. He is watering, and counting, and he does not turn round either. He too was told that you die of it. You both sit there until the evening, and it is very companionable.' },
      ],
    }],
    topics: [{ id: `${OASIS}.noon`, place: OASIS, name: 'When the Second Oasis is there', says: 'The lizards leave their stones, the frog goes quiet when you look, and its shadows are as short as yours.' }],
  },

  // ---- 416. The Nine-Chain Kiln
  {
    id: KILN,
    people: {
      hao: {
        lines: [{ when: [did(`${KILN}.amends`)], says: 'You came back, and sat. There is nothing about that in the roster. I have made a column for it.' }],
        asks: [{ id: 'cost', ask: 'Ask what it costs to take his lesson', says: '“It will all be true, what he teaches you,” says the elder Hao. “That is what is so nasty about it. And heaven will write it down against your name, and that does not come off by washing. It is one line, and it is heavier karma from then on. You cannot learn it and then not have learned it. If you say no, it costs nothing, and he will still say good evening. That is everything. Now you know as much as we do.”' }],
      },
      xi: {
        offers: [`${KILN}.tuning`],
        works: [{ is: 'bench', craft: 'forging', label: 'Use her anvil', when: [did(`${KILN}.chain`)] }],
        asks: [
          { id: 'straw', when: [knows('azureFoothills:blueBowlKiln.fire')], ask: 'Ask what colour the kiln burns', says: '“Straw,” says Mrs Xi, “then cherry. If I ever see white through the cracks, I drop everything and run, and you may do the same.” You tell her that it is just so at the Blue Bowl Kiln. “And there it is only bowls?” she says. She looks at the forty metres of it, humming to itself. “How nice that must be,” says Mrs Xi.' },
          { id: 'ember', when: [knows('emberWastes:salamandersEmberTomb.embers')], ask: 'Tell her how an ember is carried', says: '“In ash, in clay, and never in a hurry,” says Mrs Xi after you. She goes on hammering. Then she stops. “But that is what we are doing,” she says. “That is all we are doing! For six generations! We are carrying him somewhere, very slowly.” She looks quite cheerful about it. “I wonder where to.”' },
        ],
      },
      young: {
        offers: [`${KILN}.nothing`],
        lines: [{ when: [did(`${KILN}.nothing`)], says: 'I have written it on the inside of my hat. What you did. “It is kind of you, and no.” I say it to my mother-in-law now as well.' }],
      },
    },
    things: { kiln: { offers: [`${KILN}.amends`] } },
    newThings: [{
      id: 'slate', by: 'kiln', name: 'The wardens’ slate', use: 'Read it before you talk to him',
      text: [
        { says: ['“WHAT IT COSTS. One. A chain that is out of tune: a bad night. Two. Good evening: nothing. Three. A yes, to anything: ask the younger Hao about the rain. Four. His lesson: it is a true one, and your karma is the worse for it, and we cannot take that off you. Five. No: nothing.”', 'Somebody has underlined the fifth, and somebody else has underlined it again.'] },
        { when: [did(`${KILN}.lesson`)], says: ['“WHAT IT COSTS.” It is the same five lines. By the fourth there is a row of small strokes, one for each person who has ever paid it, and by the fifth there is another row. They are nearly of a length.', 'Yours is there too. They have not written the name. You would know it anywhere. It is still chalk-white.'] },
      ],
    }],
    tasks: [
      {
        id: `${KILN}.tuning`, title: 'Bring the ninth down to the eight', land: L, sub: 'Mrs Xi, who has the forge', again: true, gives: { skill: 'forging' }, when: { realm: 2, hours: [6, 18], done: [`${KILN}.chain`] },
        asks: ['“They hold him because they are one chord,” says Mrs Xi. “If one of them slips, there is a gap between the notes, and he puts a finger in it. So. You let it ring, and see whether it is high or low. If it is high, it is too tight. You give it one tooth on the ratchet, and you damp it with your hand, and let it ring again. And you do not look at the kiln. He will be shaking his head at you.”'],
        parts: [{ is: 'solve', says: 'It is the ninth today, and it is high. It sets your teeth on edge.', right: ['strike', 'ease', 'damp', 'strike'], wrong: '“Oh, I should not have done it like that,” says the kiln, full of sympathy. Eight chains groan. Mrs Xi puts it back to where it was with her knee.', turns: [{ id: 'ease', label: 'Ease it by one tooth' }, { id: 'strike', label: 'Strike it, and listen' }, { id: 'tight', label: 'Tighten it by one tooth' }, { id: 'damp', label: 'Lay your hand on it' }, { id: 'ask', label: 'Ask the kiln what it thinks' }] }],
        end: 'They ring all together, once, and it goes out over the red rocks, and comes back. Inside it somebody draws in his breath and does not let it out until the last of it has gone. He would never say so. But he is fond of music.',
        later: { ends: ['The note lies down among the other eight, like a dog among dogs.', '“A little flat, I should have said,” says the kiln. It is not flat. Mrs Xi goes over it again all the same, and is annoyed with herself.', 'The younger Hao has taken the wax out of his ears for it. He puts it back in when it is over.'] },
      },
      {
        id: `${KILN}.nothing`, title: 'Three presents, and no thank you', land: L, sub: 'Warden Hao, the younger', gives: { topic: `${KILN}.no` }, when: { realm: 2, hours: [20, 4], done: [`${KILN}.lesson`] },
        asks: ['“Tonight he is giving things away,” says the younger Hao. “For nothing, he says. He gets like that when it is cold. If you say thank you, you have taken it. If you say why, he will tell you why, until washing day. And if you are rude he has got you angry, and that is a present too, and it is from you.” He is quite pale. “You did it so well the other time. Or you did not, and so you know.”'],
        parts: [{ is: 'solve', says: '“I have a little warmth over,” says the kiln. “It would only go to waste. Do take it. I ask for nothing.”', right: ['kind', 'no', 'night'], wrong: '“There,” says the kiln, very softly, “that did not hurt.” The younger Hao bangs two pot lids together until you have forgotten what it was that you were going to accept.', turns: [{ id: 'why', label: '“Why should you?”' }, { id: 'kind', label: '“It is kind of you”' }, { id: 'thanks', label: '“Thank you”' }, { id: 'no', label: '“And no”' }, { id: 'rude', label: '“Keep your warmth!”' }, { id: 'night', label: 'Sit down again with the wardens' }] }],
        end: 'It is quiet in there for some time. “How do you do that?” says the kiln at last, in an ordinary voice. It is a rather tired one. Nobody answers. The younger Hao pours you some tea, and it is the warmest thing for miles.',
      },
      {
        id: `${KILN}.amends`, title: 'One line, and what one can do about it', land: L, gives: { karma: 1 }, when: { realm: 3, hours: [18, 22], done: [`${KILN}.lesson`], unless: { chose: `${KILN}.lesson`, as: 'no', says: 'You said no to him. There is nothing here that you would have to make good.' } },
        asks: ['You took something, and it was marked down. It cannot be given back. But three people have been keeping watch over him since before you were born, and in all that time nobody has let all three of them go to bed on the same night.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'hammer', marks: [
          { id: 'send', says: '“All of us?” says Mrs Xi. “At once?” They stand there with their blankets, like children who have been let off school and do not trust it.' },
          { id: 'half', hours: [22, 2], says: '“So it is you,” says the kiln. “My pupil.” It says nothing that could be answered. You strike the nine, and the nine are sound.' },
          { id: 'deep', hours: [2, 5], says: 'He sings the lullaby. It strikes you that he must have had it from somebody. You do not ask. You keep time with the hammer, and he does not remark on it.' },
          { id: 'light', hours: [5, 8] },
        ], spoilt: { slept: 'You nodded. The third chain has gone slack by a hand, and there is a finger of smoke in the gap, and it is beckoning. You hit it with the hammer. Begin the night again.' } }],
        end: 'They come out at sunrise. All three of them have slept on their left ears. Nobody thanks you. The elder Hao looks at the roster, and writes your name in it, between two of theirs.',
      },
    ],
    topics: [{ id: `${KILN}.no`, place: KILN, name: 'How one says no to a kind voice', says: 'It is kind of you, and no. Then sit down again among your own people.' }],
  },

  // ---- 417 and 431. The Red Awning People, and their new year
  {
    id: AWNING,
    people: {
      where: {
        asks: [
          { id: 'wells', when: [knows('kunlun:wellDiggersHouse.wells')], ask: 'Tell her how they find wells in Kunlun', says: '“Where the frost goes first, and the goats lie down last,” says Grandmother Where after you. She turns her good ear to it. “Goats,” she says. “Well. One works with what one has.” In the evening she has the whole camp sent to bed, in order to find out where the dogs lie down last. It is on your bedding.' },
          { id: 'eyes', when: [bond('where', 3)], ask: 'Say that you know, and will not say', says: '“Know what?” says Grandmother Where. She smiles just past you. Then she puts out her hand, and finds your face at once, without feeling for it. “Ears too large,” she says. “I thought so. You turn your head like somebody who has had remarks made.”' },
        ],
        works: [{ is: 'gift', likes: ['peach_wood', 'honey_cake', 'mountain_plum', 'pine_resin'], says: 'She smells it before you have got it out. “That has come over a mountain,” says Grandmother Where, “and there was an onion next to it.”' }],
      },
      when: {
        lines: [{ when: [event('newYearTent'), did(`${AWNING}.supper`)], hours: [8, 12], says: 'You ate when it was hot. There are people who have been in this family for forty years and have still not learned that.' }],
      },
      whether: {
        offers: [`${AWNING}.guest`],
        works: [
          { is: 'ride', line: `${AWNING}.string`, label: 'Ask whether you may ride along', when: [did(`${AWNING}.load`)] },
          { is: 'supply', house: `${AWNING}.stores`, label: 'Bring something for the road stores', when: [did(`${AWNING}.load`)] },
        ],
        lines: [{ when: [{ supplied: `${AWNING}.stores`, of: 2 }], says: 'There is a peg for your coat now. It was my second husband’s peg. You do not need to know more than that about it.' }],
      },
      cousin: {
        serves: ['trade'], goods: ['beast_feed', 'hemp_robe', 'bloodvine_jerky', 'wolf_pelt', 'steamed_spirit_rice'],
        asks: [{ id: 'knots', when: [knows('redDust:ironAbacusHall.count')], ask: 'Show him the old merchants’ counting', says: 'You tie it for him on a bit of girth: three small knots and a notch. “And the other one sees only a piece of string?” says Cousin Tie. “And he does not have to look at my FACE?” He has to sit down. That evening he sells a saddle cloth for eleven, with the string in his hand, looking at the sky, and walks round the camp twice.' }],
      },
      xiaoshu: {
        lines: [{ when: [bond(`${AWNING}.calf`, 3)], says: 'He follows you! He does not follow anybody! I have written it down, look. “He follows.” Do not let him stand on it.' }],
        asks: [{ id: 'word', when: [days('xiaoshu', 3)], ask: 'Learn a word from her', says: 'She writes it very large, with her tongue out. It is ‘water’. “It has three feet,” says Xiaoshu, “because it runs away.” You write it underneath. She looks at yours for some time. “We just wait,” she says, kindly.' }],
      },
    },
    things: { mother: { text: [{ when: [event('newYearTent')], says: ['She has a red cloth over her back, bells on her knees, and an orange balanced between her ears. It has been there since daybreak. She knows exactly what would happen if she moved. She is thinking about it.'] }] } },
    newThings: [
      {
        id: 'lines', by: 'mother', name: 'The camel lines', use: 'Go along the row', works: [{ is: 'care', beast: `${AWNING}.calf`, label: 'See to the calf', when: [did(`${AWNING}.load`)] }],
        text: [
          { says: ['There are sixty of them, kneeling in four rows, all facing the way they will be going. They are talking it over. At the end there is a calf that has knelt down the wrong way round, and is looking everybody in the face.'] },
          { when: [did(`${AWNING}.stage`)], says: ['You know the third one from behind, by now, better than you know most people. She makes room. It is a very small amount of room, and you are given to understand what it cost her.'] },
        ],
      },
      {
        id: 'table', by: 'pole', name: 'A cloth with forty dishes on it', use: 'Sit down where there is room', hidden: { until: [event('newYearTent')] }, offers: [`${AWNING}.dress`, `${AWNING}.supper`],
        text: [{ says: ['It lies on the sand under the whole length of the awning. One dish is from every place where they bought something this year, or sold something, or were given soup: smoked fish from the marsh, buns from Red Dust, and in the middle a bowl of plain salt, because that is from here.', 'There is no top end and no bottom end. The dog has worked out that this means everywhere.'] }],
      },
    ],
    changed: [
      { id: 'yearCloths', when: [event('newYearTent')], model: 'caravanBanners', by: 'pole' },
      { id: 'guestPeg', when: [{ supplied: `${AWNING}.stores`, of: 2 }], model: 'emptyHookPost', by: 'pole' },
    ],
    tasks: [
      {
        id: `${AWNING}.guest`, title: 'How one is a guest', land: L, sub: 'Grandmother Whether', gives: { topic: `${AWNING}.guest` }, when: { realm: 2, done: [`${AWNING}.load`] },
        asks: ['“You go about in the sands,” says Grandmother Whether, “and one day you will come to a tent where nobody knows you. If you do it properly they have to keep you for three days, and fight for you, and nobody may ask what you have done. If you do it wrong, you are only somebody standing there.” She points to the outside. “Go out. Come in again.”'],
        parts: [{ is: 'solve', says: 'The cloth hangs in front of you. Forty people are pretending not to look.', right: ['cough', 'left', 'salt', 'sit', 'news'], wrong: '“Out,” says Grandmother Whether. It is not unfriendly. An uncle whispers something to you about salt as you go by.', turns: [{ id: 'news', label: 'Tell what the road is like' }, { id: 'salt', label: 'Take the salt that is offered' }, { id: 'cough', label: 'Cough, outside' }, { id: 'sit', label: 'Sit where you are shown' }, { id: 'left', label: 'Lay your sword to the left of the door' }, { id: 'business', label: 'Say what you have come for' }] }],
        end: '“There,” says Grandmother Whether. “And on the third evening you say that you must be going, before they have to think it.” Then she notices that you are still holding the salt. “One is meant to eat that,” she says.',
      },
      {
        id: `${AWNING}.dress`, title: 'Bells on Mother-in-Law', land: L, sub: 'All the children at once', again: true, when: { realm: 2, hours: [8, 12] },
        asks: ['On the first morning of the year every camel is dressed. The small ones do the small ones. “You are tall,” says Xiaoshu, “so you have to do HER. The cloth first, or she feels the bells. Then the knees, both. Then she gets the orange, but on top, not in the mouth. She must think that she is only minding it.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'cloth', marks: [{ id: 'cloth', says: 'You throw it, and it lies there, and for a moment she looks like an empress whom somebody has woken.' }, { id: 'kneeLeft' }, { id: 'kneeRight', after: 5, says: 'She rings, once, and looks round to see who did that.' }, { id: 'orange', after: 5, says: 'You take your hand away. It stays. Forty children breathe in.' }], spoilt: { eaten: 'She has eaten the orange. She did it without moving her head. There is another orange. There is a whole basket of them, because this is not the first year.' } }],
        end: 'She gets up, in three stages, ringing. She goes once round the awning at a walk that nobody has taught her, and everybody whom she passes stands up.',
      },
      {
        id: `${AWNING}.supper`, title: 'Something from where you have been', land: L, sub: 'Grandmother When', when: { realm: 2, hours: [8, 12] }, keep: 'a new-year coin with a camel’s bite in it', use: { is: 'shelf', line: 'You were given it third, after the uncles and before the dog. Mother-in-Law had tried it first, to see whether it was real.' },
        asks: ['“There is a gap,” says Grandmother When, and points at the cloth. It is as large as a dish. “We left it. Everybody puts down something from where they have been this year. It need not be good. It must only be from somewhere.”'],
        parts: [
          { is: 'give', says: 'They have moved up, on both sides of the gap.', gives: [[{ itemId: 'smoked_perch', qty: 1 }], [{ itemId: 'honey_cake', qty: 1 }], [{ itemId: 'lotus_seed_cake', qty: 1 }], [{ itemId: 'fest_jiaozi', qty: 1 }]] },
          { is: 'marks', inOrder: true, says: 'And now you say where it is from. That is the custom. They will ask.', marks: [{ id: 'tell', says: 'They want to know who made it, and whether she was well, and what the road was like. By the time you have finished your dish is empty. An uncle is wiping it out with bread. “Now we have been there,” he says.' }, { id: 'thanks' }] },
        ],
        end: 'Late in the morning three old women come along the cloth with coins. You are given yours in your turn. You say thank you in the right order: where, when, whether.',
      },
    ],
    beasts: [{
      id: `${AWNING}.calf`, place: AWNING, name: 'The calf who kneels the wrong way', kind: 'camel calf', eats: ['beast_feed', 'spirit_rice', 'lotus_seed_cake', 'dew_lotus'], likes: 'lotus_seed_cake',
      says: [
        { of: 0, says: 'He looks at you along the whole of his nose. There is a lot of nose, and he has not grown into the rest. When you put out your hand he sits down, by accident.' },
        { of: 1, says: 'He has got up before you are there. He does the front first, and then he remembers how it goes, and has to begin again.' },
        { of: 2, says: 'He puts his chin on your shoulder. It is heavy, and it hums. You are not to move until he has finished thinking.' },
        { of: 3, says: 'He walks behind you, exactly in your steps. If you stop he walks into you. In the lines he kneels facing the way you went.' },
        { of: 4, says: 'He carries your hat now. Nobody taught him. He brings it to you at evening, chewed only at the back.' },
      ],
      does: { feed: 'He takes it, and your sleeve, and gives back the sleeve.', groom: 'The winter wool comes off him in handfuls, and floats away over the camp. A small brown calf comes to light under it, and is embarrassed.', sit: 'You sit down against his side. It goes up and down, and somewhere in the middle of it there is a noise like a distant cart.' },
      gives: [{ of: 3, gain: { topic: `${AWNING}.lip` } }],
    }],
    topics: [
      { id: `${AWNING}.guest`, place: AWNING, name: 'The rights of a guest under red', says: 'Cough outside, lay the sword to the left, eat the salt, sit where you are shown, and tell what the road is like. On the third evening say that you must be going.' },
      { id: `${AWNING}.lip`, place: AWNING, name: 'How a camel says that there is water', says: 'The lower lip goes first. Then he looks at his own feet, as if they had spoken.' },
    ],
    rides: [{
      id: `${AWNING}.string`, place: AWNING, name: 'With the caravan', by: 'camel', fare: 1,
      says: '“Somebody is always going somewhere,” says Grandmother Whether. “You sit behind the salt and in front of the eggs. If she runs, let her. If she stops, get off and look at what she is looking at.”',
      stops: [
        { place: NINE, name: 'To Ninewells Oasis' },
        { place: PALM, name: 'To Palm Gate' },
        { place: KILN, name: 'Past the Nine-Chain Kiln' },
        { place: UNDER, name: 'To the first shaft of the channel' },
        { place: CELLAR, name: 'By night to the Cool Cellar', when: [did(`${AWNING}.stage`)], shut: '“That is a night stage,” says Grandmother Whether. “You have not walked one yet. Speak to When about it. She will say, not yet. Then she will say yes.”' },
        { place: SALT, name: 'By night to Saltferry', when: [did(`${AWNING}.stage`)], shut: '“That is a night stage,” says Grandmother Whether. “First you walk one. After that you may sit.”' },
      ],
      talk: [
        'It is like a boat that has its own opinion of the sea.',
        'The man in front is asleep. He is also holding the rope, singing, and telling somebody off.',
        'There are bones by the road. “Donkey,” says somebody, and then, further on, “Donkey.” Then for a while nobody says anything.',
        'A child walks along beside you and asks what your camel is called. It turns out that she knew, and was seeing whether you did.',
        'You learn the eleventh verse. He has looked for the hat in the well. It is not in the well.',
        'Everything ahead of you is the same as everything behind you, and they turn left. Nobody has said why. In an hour there is a tree.',
        'The eggs are fine. Somebody comes by every so often to ask.',
      ],
    }],
    supplies: [{
      id: `${AWNING}.stores`, place: AWNING, name: 'The road stores',
      says: 'It is a tent with nothing in it but shelves, and on the shelves are the things that nobody thinks of until the third day. “A caravan does not die of thirst,” says Grandmother Whether. “It dies of a strap.”',
      wants: [
        { goods: [['beast_feed', 8]], says: 'Sixty camels, and the grazing has gone over to the other side of the hill. They have all noticed.' },
        { goods: [['wolf_pelt', 3]], says: 'For under the saddles. A pelt lasts two winters, or one Mother-in-Law.' },
        { goods: [['steamed_spirit_rice', 4]], says: 'The cook has put his back out. The clan has been eating dates for three days and nobody is speaking.' },
        { goods: [['iron_ingot', 1]], says: 'Buckles. There were forty. The children have found out that they make a noise.' },
      ],
      ranks: ['Somebody who brings things', 'Has a peg under the awning', 'Is waited for at the stage'],
      thanks: ['“Put it there,” says Grandmother Whether. “No, there. Yes.” She does not say thank you. She pushes the dates across.', 'An uncle has it off your shoulder before you are under the cloth. Somebody has kept you a place out of the wind.', 'They saw you coming an hour ago, and the tea is exactly right. “Whether you would come,” says Grandmother Whether, “was never the question.”'],
    }],
  },

  // ---- 418. The House of Unpoured Glass
  {
    id: GLASS,
    people: {
      kong: {
        works: [{ is: 'dwell', ground: `${GLASS}.pot`, label: 'Sit before the pot with him', when: [did(`${GLASS}.fire`)] }],
        lines: [{ when: [{ depth: `${GLASS}.pot`, of: 3 }], says: 'You have stopped wanting to tell it what to be. One sees it at once. It is in the shoulders.' }],
      },
      wuying: {
        offers: [`${GLASS}.tenth`],
        asks: [{ id: 'fox', when: [did(`${FOXES}.hat`)], ask: 'Tell him about the fox in the hat', says: '“Its ears moved?” says Brother Wuying. He has you tell him twice. “So they go in for the odd,” he says. “And we go in for the too good. They must laugh themselves sick over there.” The next time that you come there is a very small hat on one of his window sills. He says that it was there before.' }],
      },
      chengzi: {
        offers: [`${GLASS}.blow`],
        works: [{ is: 'order', maker: `${GLASS}.bench`, label: 'Have something made of glass', when: [did(`${GLASS}.lens`)] }, { is: 'craft', craft: 'glass', teaches: true, label: 'Learn glass from him, at the back', when: [did(`${GLASS}.blow`)], says: 'It is sand that has been talked round. Do not look at the fire. Look at what the fire is looking at. And we do not pour. We lay it in the sand, and let it lie down by itself. So nobody has poured anything, if you are asked.' }],
        lines: [
          { when: [{ craft: 'glass', rank: 1 }], says: 'You have sand under your nails. That does not come out again. I have had some of mine since I was nine.' },
          { when: [{ craft: 'glass', rank: 3 }], says: 'I put one of yours among mine, for the Abbot to look at. He looked through all of them. He thanked me for eleven. There are ten of mine.' },
        ],
        asks: [{ id: 'sand', when: [{ eye: `${WIND}.sand`, of: 2 }], ask: 'Talk to him about sand', says: '“You can tell sea sand from hill sand?” whispers Brother Chengzi. He looks round at the door. Then he takes a small box from under the bench, and in it there are eleven little heaps. It takes the two of you until dark. The last of them you both get wrong. “Sugar,” he says, when he has put his tongue to it. “That will have been Brother Man.”' }],
      },
    },
    newThings: [{
      id: 'furnace', by: 'shards', name: 'The small furnace at the back', use: 'Look through the hole in the door', hidden: { until: [did(`${GLASS}.lens`)] },
      works: [{ is: 'leave', kind: 'kiln', as: 'furnace', what: ['glass.beads', 'glass.vial', 'glass.cup', 'glass.chimney', 'glass.pane'], label: 'See to the furnace', when: [{ craft: 'glass', rank: 1 }] }],
      text: [
        { says: ['It is no taller than a goat, and stands behind the kitchen, where it can be taken for something to do with bread. Beside it is a tray of damp sand with shapes pressed into it: a bead, a finger, a square. The glass goes in there of its own accord. It is only shown the way.', 'All eleven monks know about it. Each of them has told you so in confidence.'] },
        { when: [{ craft: 'glass', rank: 2 }], says: ['There is a shape in the sand tray that was not there before, and it is the print of your thumb. Brother Chengzi has cast it. It is on the kitchen window, and has a card: “Pupil. First pane. He would not let go.”'] },
      ],
    }, {
      id: 'frame', by: 'pot', name: 'A window frame with nothing in it', use: 'Knock on the nothing', hidden: { until: [did(`${GLASS}.windows`)] },
      text: [
        { says: ['It stands at the end of the hall of windows, the tenth, and nobody mentions it. You can see the garden through it, and there is no glass. You are nearly sure that there is no glass. A fly comes along, and goes through, and comes back, and looks puzzled.'] },
        { when: [did(`${GLASS}.tenth`)], says: ['It is the tenth window. You breathe on it, and there is your breath, hanging in the air, with a fingermark in it that is a hundred years old. You wipe it off again. It is only polite.'] },
      ],
    }],
    tasks: [
      {
        id: `${GLASS}.blow`, title: 'A bubble that is allowed to be one', land: L, sub: 'Brother Chengzi, who grinds', again: true, gives: { skill: 'alchemy' }, when: { realm: 2, hours: [8, 18], done: [`${GLASS}.lens`] },
        asks: ['“The big pot we do not pour,” says Brother Chengzi. “But one has to live, and there is a small one, out at the back. We do not speak of it at meals.” He gives you the pipe. “Take some up. Turn it, always. Then a breath, a short one, as if you had been told something surprising. Turn it. And then it goes in the ash to cool, slowly, or it will think of something in the night and crack.”'],
        parts: [{ is: 'solve', says: 'It hangs on the end like honey that has gone to heaven.', right: ['gather', 'turn', 'breath', 'turn', 'ash'], wrong: 'It has slid off, and is sitting on the floor in a very bright pool. You both watch until it has stopped being beautiful. “For the garden,” says Brother Chengzi.', turns: [{ id: 'breath', label: 'One short breath' }, { id: 'ash', label: 'Lay it in the ash' }, { id: 'gather', label: 'Take some up on the pipe' }, { id: 'turn', label: 'Turn it' }, { id: 'water', label: 'Dip it in water' }] }],
        end: 'In the morning you blow off the ash. It is a cup, more or less, and it leans, and there is a bubble in it. You catch Brother Chengzi holding it up to the window when he thinks that you have gone.',
        later: { ends: ['It leans to the other side. If you stand the two together, they look as if they were talking.', 'It cracked in the night. It has got a card already. “Abbot’s guest,” it says. “They laughed.”', 'This one is quite straight. Nobody knows what to say about it.'] },
      },
      {
        id: `${GLASS}.tenth`, title: 'The tenth window', land: L, sub: 'Brother Wuying, in the hall of windows', gives: { topic: `${GLASS}.clear` }, when: { realm: 2, hours: [7, 18], done: [`${GLASS}.windows`, `${GLASS}.fire`] },
        asks: ['“There are nine windows,” says Brother Wuying, and looks at the ceiling. “And there is a frame. The eighth abbot had it put up. He said that it was finished, and went to bed, and that was the last thing he said. We have been wondering ever since whether he meant that there is a glass in it, or that there is not.” He gives you a feather, a candle and a damp cloth.'],
        parts: [
          { is: 'marks', says: 'Do not put your hand through it. Two of the brothers did, on different days, and they do not agree.', inOrder: true, marks: [
            { id: 'feather', says: 'You let the feather fall through the frame. It falls through the frame. Half way down it stops for a moment, as one does on the stairs when one has forgotten something.' },
            { id: 'candle', says: 'You hold up the candle. There is one flame. You move it a little to the left. There are two, very close together, and the second is a breath behind.' },
            { id: 'cloth', says: 'You reach out with the damp cloth, quite slowly. There is nothing there. The cloth has stopped, all the same, and is getting wet along one edge, flat as a hand.' },
          ] },
          { is: 'choose', says: '“Well?” says Brother Wuying. He has shut his eyes. “No. Wait. Do I want to know?”', options: [
            { id: 'glass', label: '“There is a glass in it”', says: '“So he had finished it,” says Brother Wuying. He stands in front of it for a long time, and looks at the clearest thing that anybody ever made. “It is the only one of the ten that has nothing wrong with it,” he says. “And we took him for confused.”' },
            { id: 'leave', label: '“I would leave it a little longer”', says: '“Yes,” he says at once. “Yes, so would I.” He takes back the feather. He is so relieved that he sings, going down the hall. The Abbot puts his head out of a door, and Brother Wuying says that it was the wind.' },
          ] },
        ],
      },
    ],
    grounds: [{
      id: `${GLASS}.pot`, place: GLASS, name: 'Before the unpoured glass', dao: 'light', kind: 'dao',
      says: 'The Abbot has moved his cushion over by a hand, and there is another beside it. There is light in the pot. It does not come from anywhere.',
      depths: [
        { name: 'The bottom of the pot', minutes: 4, hint: 'Sit down. You need not see anything. Hardly anybody does.', says: 'You look at the glass, and see a pot. You look at the pot, and it has got a scratch, a little rust, and the most beautiful bottom in the world. It is the only thing here that has been shown to you as it is. It takes you a while to be grateful for that.' },
        { name: 'All that it might be', minutes: 8, when: [did(`${GLASS}.blow`)], hint: 'You have not yet had it on the end of a pipe. Brother Chengzi has a small pot, out at the back.', says: 'A cup, a window, a horse. They come up, one after another, and stand there, and each of them would be a pity for the rest. You feel how much you would like to choose. It is a kind of itch. After an hour the itch is still there, and you are not.' },
        { name: 'Not yet', minutes: 15, when: [{ realm: 3 }, knows(`${GLASS}.clear`)], hint: 'There is something at the other end of the house that is already finished, and you have not seen it. Nobody has, quite.', says: 'It is not waiting. You had always thought that it was waiting, and that was only you. It is quite finished. It has been finished all along: light, with nothing in the way. “Ah,” says the Abbot, without turning his head. “And now it is nearly lunch.”' },
      ],
    }],
    topics: [{ id: `${GLASS}.clear`, place: GLASS, name: 'How to find a thing that cannot be seen', says: 'A feather stops at it, a candle has a brother in it, and a wet cloth knows where it is.' }],
    makers: [{
      id: `${GLASS}.bench`, place: GLASS, who: 'chengzi', name: 'Out of the small pot',
      says: '“It is not done, officially,” whispers Brother Chengzi. “I grind. Now and then something is left over. If you bring me metal for the frame and something clear to melt, then it will very likely be left over in the shape that you want.”',
      done: 'It is wrapped in one of his stockings. “I was not sorry to see it go,” says Brother Chengzi. He is still holding on to the other end of the stocking.',
      makes: [
        { what: 'furn_lantern', n: 1, uses: [['copper_ore', 3], ['spirit_stone_shard', 1]], hours: 6 },
        { what: 'jade_pendant', n: 1, uses: [['spirit_jade', 2], ['spirit_thread', 1]], hours: 18, bond: 1 },
      ],
    }],
  },

  // ---- 419. The Sand Reader's Tower
  {
    id: READER,
    people: {
      ma: {
        offers: [`${READER}.floor`, `${READER}.fourth`],
        works: [
          { is: 'bench', craft: 'divination', label: 'Use her table and her thumb', when: [did(`${READER}.chart`)] },
          { is: 'gift', likes: ['furn_waxCandle', 'spirit_ink', 'honey_cake', 'qi_gathering_pill'], says: '“What is it for?” says Ma Suyin. You say that it is not for anything. She puts it down in the middle of the map floor, and walks round it. She takes a bearing on it from time to time, all evening.' },
        ],
        asks: [
          { id: 'seven', when: [knows('cloudpiercer:starNeedle.stars')], ask: 'Name the seven that pilots go by', says: 'She lets you name them. At the seventh she lifts her pencil. “And the eighth?” says Ma Suyin. “The one that only looks like them?” You point at it. “I know him,” she says. “He has been moving over, a hair each night. I had thought that he was one of the ones who bend. But he is only trying to get in.”' },
          { id: 'drops', when: [{ made: 'glass.drops' }], ask: 'Offer her your drops for the eyes', says: '“They are only tired,” says Ma Suyin. But she tips her head back. Then she looks at the lamp, and at you, and goes up the stairs without a word, all hundred and eight. You find her at the rail. “There are more of them,” she says. “There are a good many more. Oh, dear. I shall have to begin again.” You have never seen anybody so happy.' },
          { id: 'name', when: [bond('ma', 3)], ask: 'Ask what she had called it', says: '“It was a child’s name,” says Ma Suyin. “I was a child.” She looks at the cloth over that bit of the sky. “I am not going to tell you. You would say it, one night, up there, without meaning anything by it. And then I should look.” She pours your tea. It is the first time that she has remembered the cup.' },
        ],
      },
    },
    things: {
      deck: { works: [{ is: 'dwell', ground: `${READER}.sky`, label: 'Lie down under it for longer', when: [did(`${READER}.deck`)] }] },
      floor: {
        works: [{ is: 'judge', eye: `${READER}.reading`, label: 'Read a dune with her pencil' }],
        text: [{ when: [did(`${READER}.floor`)], says: ['You know your way about on it. That is the Dune That Runs, rubbed quite through. That is Ninewells, with nine dots, and somebody’s breakfast. In the corner by the stairs a line has been put in that is a shade browner than the rest, with your initial beside it, and a question mark, and the question mark has been crossed out.'] }],
      },
    },
    newThings: [{
      id: 'stairs', by: 'floor', name: 'The stair through four floors', use: 'See what is on each',
      text: [
        { says: ['The cellar is for sleeping, in theory. Over it is the library, eleven books and a kettle. Over that is the map floor, and on that you walk in your stockings. And over that there is the deck, and then there is nothing for a very long way.', 'It is a hundred and eight steps. In the middle of each there is a dip. On the eighty-first there are two: that is where she sits down.'] },
        { when: [did(`${READER}.deck`)], says: ['The cellar has been swept. There is a pillow there, and it has been used. On the stair up to the library she has pinned a note to herself: “Cloudy. Go down. Go DOWN.”'] },
      ],
    }],
    changed: [{ id: 'lensInGlass', when: [did(`${GLASS}.lens`), did(`${READER}.fourth`)], model: 'farGlass', by: 'deck' }],
    tasks: [
      {
        id: `${READER}.floor`, title: 'Where the map has guessed', land: L, sub: 'Ma Suyin', when: { realm: 2, hours: [18, 23], done: [`${READER}.dial`] },
        asks: ['“Whoever laid this floor had never been to the north-west,” says Ma Suyin. “He put in some dunes, so that it should not look bare. I have known it for years, and I have never found out where he stops knowing and begins being polite.” She gives you the lamp, and takes off your shoes for you. “You have young eyes. And you have been there.”'],
        parts: [
          { is: 'marks', says: 'Walk along the edge of what is true.', inOrder: true, marks: [
            { id: 'kiln', says: 'Here is the kiln. The stone is worn where people have pointed at it. That was put down by somebody who had been frightened there.' },
            { id: 'camels', says: 'Twelve little camels, in black. He has given each of them its own face. He knew them.' },
            { id: 'even', says: 'And from here on the dunes are all of one size, and an equal distance apart, like buns on a tray.' },
          ] },
          { is: 'choose', says: 'So that is the line. She holds out a brown pencil. What belongs there?', options: [
            { id: 'draw', label: 'Draw what you have seen', says: 'You kneel down and put in six small stumps of brick, and then, after some thought, a post with a cup on it. “What is that?” says Ma Suyin. “Water,” you say. “Sometimes.” She writes “sometimes” next to it. It is the only word on the whole floor.' },
            { id: 'blank', label: 'Rub out his dunes, and leave it bare', says: 'It takes half the night, and a loaf of bread. Then there is a piece of floor with nothing on it. Ma Suyin walks out into the middle of it and stands there. “How large it is,” she says. “He had made it look so finished.”' },
          ] },
        ],
      },
      {
        id: `${READER}.fourth`, title: 'Four shadows in one day', land: L, sub: 'Ma Suyin', when: { realm: 2, done: [`${READER}.dial`, `${READER}.chart`] }, keep: 'a chalk line with four hours on it', use: { is: 'shelf', line: 'A piece of string, chalked blue, with four knots. At noon the third is wrong. It is wrong by exactly the length of the fourth.' },
        asks: ['“It is wrong at noon and right at midnight,” says Ma Suyin. “And what does it do in between? Nobody has ever stayed. They get hot, or cold, or they think of supper.” She gives you a ball of blue string. “A knot where the shadow stops. At sunrise, noon, sunset and midnight. And do not tell me what you think. Tell me what you have tied.”'],
        parts: [{ is: 'marks', says: 'The Dead King’s Sundial, a whole day of it.', inOrder: true, holding: 'line', marks: [
          { id: 'sunrise', hours: [5, 8], says: 'It lies just where it ought to. You are nearly disappointed. A beetle walks up it as if it were a street.' },
          { id: 'noon', hours: [11, 13], says: 'It ought to be under the pointer, as small as a coin. It is a hand’s breadth off, to the north. It does not look guilty at all.' },
          { id: 'sunset', hours: [17, 20], says: 'It has caught up again. It must have hurried, some time after lunch. You were looking at a camel.' },
          { id: 'midnight', hours: [23, 2], says: 'There it is, and there is no moon. It is a hand’s breadth off, to the south. You hold the string up against it. It is the same hand.' },
          { id: 'tower' },
        ], spoilt: { lamp: 'You lit the lamp, and it went away. Everything here goes by the light, and hates to be looked at with one. Begin again from sunrise.' } }],
        end: 'She pulls the string through her fingers. “It leans over at noon,” says Ma Suyin, “and at midnight it leans back.” Then she says, quite low, “It is only bowing. To where the other one was. Twice a day.” She has to go and see to the kettle.',
      },
    ],
    eyes: [{
      id: `${READER}.reading`, place: READER, name: 'How a dune is read', skill: 'divination',
      says: '“People look at the top of a dune,” says Ma Suyin. “That is as if you looked at somebody’s hat.” She draws one on the floor for you with the pencil, or she takes you to the rail and points. What will it do?',
      answers: [{ id: 'walk', label: 'It will walk towards its steep side' }, { id: 'stay', label: 'It has come to stay' }, { id: 'slide', label: 'It is about to slide' }, { id: 'under', label: 'There is something under it' }],
      lots: [
        { id: 'gentle', right: 'walk', says: 'On the west it comes up as gently as a lap. On the east it goes down like a wall. There is a thin smoke of sand on the top, and it is all going over.', why: 'What is blown up the gentle side falls down the steep one. The steep side is tomorrow.' },
        { id: 'grass', right: 'stay', says: 'There is grass on it, in tufts, on both sides, and round each of the tufts there is a small ring, drawn by its own leaves.', why: 'Grass does not get up on a thing that is going somewhere. This one has unpacked.' },
        { id: 'crack', right: 'slide', says: 'It is very steep, and very smooth. Just under the edge there is a crack, as long as a street, and as fine as a hair.', why: 'That is where it has already let go. It is only that the sand has not been told.' },
        { id: 'round', right: 'under', says: 'All the others are bent like new moons, with their horns to the east. In the midst of them there is one that is quite round.', why: 'The wind makes horns. If there are none, it could not get hold of it, and there is something in there with corners.' },
        { id: 'horns', right: 'walk', says: 'You see it from above, on the floor. It is a new moon lying on its back, and the two tips of it are a good way ahead of the middle.', why: 'The tips are thin, so they go faster. It is on its way in the direction in which the horns point.' },
        { id: 'star', right: 'stay', says: 'It has five arms, and no two of them point the same way. It is higher than anything near it. She has not rubbed it out once in twenty years.', why: 'The wind comes at it from every side, and they have all pushed it up, and none of them away. A star dune stays where it is.' },
        { id: 'hum', right: 'slide', says: 'It is a hot noon, and there is no wind at all. You put your ear to the sand, and it is humming, on one deep note, like somebody who has made up his mind.', why: 'Dry sand sings as it begins to move against itself. When you can hear it with your ear off the ground, run sideways.' },
        { id: 'dew', right: 'under', says: 'It is early in the morning, and the whole slope is grey with dew. In one place, as long as a cart and as wide, there is none.', why: 'Dew does not settle over something that has kept yesterday’s warmth. That will be stone, or brick, or a great many saddles.' },
        { id: 'fence', right: 'walk', says: 'Somebody has put up a fence of palm leaves against it. The fence stands half way up the gentle side now, and comes out at the back.', why: 'The fence has not moved. So it was the other one.' },
        { id: 'line', right: 'under', says: 'The ripples come across the sand like a comb, all along the valley, and at one place they part, and go round, and close up again behind.', why: 'Ripples part for something, even when it is a hand deep. Water does it over a stone.' },
      ],
      ranks: ['Has been told about hats', 'Is asked before a caravan leaves', 'Is given the pencil'],
      gives: [{ topic: `${READER}.dunes` }, { skill: 'divination' }],
    }],
    grounds: [{
      id: `${READER}.sky`, place: READER, name: 'The star deck', dao: 'star', kind: 'stars',
      says: 'You lie on your back with her blanket up to your chin. The mug faces north. After a while there is no deck.',
      depths: [
        { name: 'Counting', minutes: 5, hint: 'Lie down. Bring the blanket. It is colder than you think, up there.', says: 'You begin at the rail and count towards the middle. At four hundred you find that you have been counting some of them twice, because you like them. You begin again. She must have been doing this for the first five years.' },
        { name: 'All by the same hair', minutes: 10, when: [did(`${READER}.chart`)], hint: 'You still think that they stand still. Go and measure some of them, and carry it down to her wall on your thumb.', says: 'It turns. You had known it, as one knows that one’s parents were young. Now you feel it in your back. The whole of it goes round, very quietly, and takes care not to spill you.' },
        { name: 'The gap', minutes: 20, when: [{ realm: 3 }, did(`${READER}.fourth`)], hint: 'There is something about the shadow on the king’s stone that you have not got to the end of. It takes a whole day.', says: 'There is a place where they do not look. You go along from one to the next, and each of them, very slightly, is turned aside from it, as people are in a room where somebody has sat for years. You do not look either. You pull the blanket up, and keep them company.' },
      ],
    }],
    topics: [{ id: `${READER}.dunes`, place: READER, name: 'How a dune is read', says: 'The steep side is tomorrow. Grass means that it has unpacked, a hum means run sideways, and a round one has something in it.' }],
  },

  // ---- 420. The Dune That Runs
  {
    id: DUNE,
    people: {
      kuai: {
        offers: [`${DUNE}.run`, `${DUNE}.far`],
        works: [{ is: 'contest', contest: `${DUNE}.letters`, label: 'Ask about the letter race', when: [did(`${DUNE}.bell`)] }],
        lines: [{ when: [tier(`${DUNE}.run`, 3)], says: 'I was as quick as that once. I had forgotten what it looks like. It looks as though somebody were late.' }],
        asks: [
          { id: 'steep', when: [knows(`${READER}.dunes`)], ask: 'Tell him how a dune is read', says: '“The steep side is tomorrow,” says Old Kuai after you. He looks up at it. “I have been carrying the bench after it for twenty-two years,” he says. “Behind it! Every morning!” He gets up. He takes the one end of the bench, and you take the other, and you put it down on the far side, and sit, and wait for it to come. He gives you a cup on the house.' },
          { id: 'spectacles', when: [{ lent: `${NINE}.smoked` }], ask: 'Let him try the smoked glasses', says: 'He puts them on, and looks at the dune, and says nothing. He looks at the road. He looks at you. “It is evening,” says Old Kuai, “and nobody is thirsty.” He gives them back at once. “Take them away,” he says. “They would ruin me.”' },
        ],
      },
    },
    newThings: [{
      id: 'slope', by: 'bench', name: 'A stone with chalk strokes on it', use: 'Read it', works: [{ is: 'records', courses: [`${DUNE}.run`, `${DUNE}.far`], label: 'See how you did' }],
      text: [
        { says: ['“DOWN AGAIN AT THE KNEE,” says the stone, “AT THE KNEE, AT THE KNEE, AT THE SHOULDER, AT THE KNEE.” Then comes a blank, as long as a hand. Then: “RANG.” He must have been out of chalk with joy.', 'Under it he keeps a column for everybody who has come by more than once.'] },
        { when: [did(`${DUNE}.dust`)], says: ['There are two columns for you now, one for bright days and one for dust. Over the second he has written, “Eyes shut. Told them so.”'] },
      ],
    }],
    tasks: [
      {
        id: `${DUNE}.run`, title: 'The same dune, but quicker', land: L, sub: 'Old Kuai, who sells water', again: true, when: { realm: 2, hours: [5, 20], done: [`${DUNE}.bell`] },
        asks: ['“You have rung it. Good. So now you know that it can be done,” says Old Kuai, “and that is when it gets interesting.” He has a little glass with sand in it, out of the dune itself. “It runs as fast up there as it does in here. That is only fair.” He turns it over when your foot comes off the stone.'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'foot' }, { id: 'knee', says: 'The knee. Small steps. Lions go down from here.' }, { id: 'hip' }, { id: 'shoulder', says: 'The shoulder. It gets steeper, and it has noticed you.' }, { id: 'bell' }], spoilt: { stopped: 'You stood still, to think. It does not carry people who think. It carries them down. “Water?”' } }],
        course: { by: 'time', tiers: [{ name: 'Got there', within: 85 }, { name: 'Did not look down', within: 65, gives: { body: true } }, { name: 'As Kuai did it at forty', within: 50 }, { name: 'With a letter in the teeth', within: 40 }] },
        end: 'It rings, and you hang on to the post, and the whole of the dune goes on running under you as if nothing had happened. Down below he holds up the little glass, and points at what is left in the top.',
      },
      {
        id: `${DUNE}.far`, title: 'How far, with your eyes shut', land: L, sub: 'Old Kuai, who sells water', again: true, when: { realm: 2, sky: ['dust'], done: [`${DUNE}.dust`] },
        asks: ['“You need not get to the top,” shouts Old Kuai. One has to shout, in this. “In this the top is not a place, it is an opinion! There are eight sticks along the ridge. You go from one to the next. When it takes you, it takes you. That is no shame. I once got as far as the second, and I had a letter for a duke!”'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'stick1' }, { id: 'stick2', says: 'The second. That is where the duke’s letter went.' }, { id: 'stick3' }, { id: 'stick4', says: 'You have your hand on it before you know that it is there. So this is what he meant.' }, { id: 'stick5' }, { id: 'stick6', says: 'It has got quiet. No. It has got so loud that you have left off hearing it.' }, { id: 'stick7' }, { id: 'stick8' }], spoilt: { taken: 'It takes you. You go down on your back, in no hurry, and end up more or less in front of the bench. He has already put out the cup.' } }],
        course: { by: 'marks', tiers: [{ name: 'As far as the duke’s letter', marks: 2 }, { name: 'Past the middle', marks: 5, gives: { body: true } }, { name: 'Where the ridge ends', marks: 8 }] },
        end: 'There is no ninth. You put out your hand for it, and there is only wind, and it leans on you as an old friend does. Then you sit down on your coat, and let the dune take you home.',
      },
    ],
    contests: [{
      id: `${DUNE}.letters`, place: DUNE, name: 'The letter race', on: { every: 9, day: 5 }, by: { course: `${DUNE}.run` },
      says: 'Every ninth day a few people come who used to run for a living, and some who would like to have. Each of them has a letter in his teeth. It is always the same letter. It says, “If you can read this, you have opened it.”',
      turns: [
        { says: 'You stand at the foot of it in a row. There was a wind in the night, and the left-hand side is dark and hard, but it is the longer way.', options: [
          { id: 'left', label: 'Take the dark side, and the long way', by: 14, says: 'It carries. You are last for the length of a street, and then you go by two of them who are swimming.' },
          { id: 'middle', label: 'Straight up the middle', by: 2, says: 'It is the shortest way to the bell, and also the shortest way back.' },
          { id: 'lion', label: 'Go off like a lion', by: -6, says: 'You are first! You are first as far as the knee. A lion has nowhere to put his feet either.' },
        ] },
        { says: 'At the shoulder the one in front of you goes down, and comes towards you, on his back, with his letter.', options: [
          { id: 'jump', label: 'Jump over him', by: 8, says: 'He lifts his feet for you, to be helpful. You get over. “Thank you,” you say, and so your letter is gone too, and you have to catch it.' },
          { id: 'hand', label: 'Give him a hand', by: 4, says: 'You both go down by three steps, and then you both go up. He laughs so much that he is of no further danger to anybody.' },
          { id: 'wait', label: 'Stop until he has gone by', by: -8, says: 'You stopped. The dune has been waiting for that the entire time.' },
        ] },
        { says: 'The bell. There is hardly any air left, and there is a gust coming. You can see it on the ridge.', options: [
          { id: 'shut', label: 'Shut your eyes, and go on', by: 12, says: 'It goes over you like a cart. When you open your eyes you have the rope in your hand.' },
          { id: 'low', label: 'Get down, and let it go over', by: 3, says: 'It goes over. It takes you along, by a yard. That is not so much. It was a yard that you were fond of.' },
        ] },
      ],
      rivals: [
        { name: 'The baker’s boy from Saltferry', strength: 34, says: 'He runs with his elbows, and tells everybody that it is only for fun.' },
        { name: 'Two sisters, who count as one', strength: 50, says: 'One of them runs, and the other shouts from below what she is doing wrong.' },
        { name: 'A courier on his day off', strength: 66, says: 'He does this all week. He could not think of anything else to do.' },
        { name: 'A goat', strength: 82, says: 'It belongs to nobody, and it has no letter. It comes every time, and nobody has liked to say anything.' },
      ],
      gives: { item: 'furn_clayCups' },
      won: 'You ring it first. The goat arrives, looks at the rope in your hand, and eats your letter. “Now it is delivered,” says Old Kuai.',
      placed: 'You ring it after somebody else has rung it. It sounds just the same, which surprises you.',
      last: 'By the time that you get to it, they are all sitting on the bench below with their cups, and are clapping. The goat is not clapping. It nods.',
    }],
  },

  // ---- 421 and 433. The Cool Cellar, and its chess
  {
    id: CELLAR,
    people: {
      dong: {
        works: [{ is: 'board', board: CHESS, who: 'dong' }, { is: 'rooms', inn: `${CELLAR}.nine`, label: 'Ask which of the nine rooms is free' }],
        lines: [
          { when: [{ board: CHESS, of: 2 }], says: 'Two of my regulars have asked me where you sit. I said, wherever you like. They have begun to keep a chair. They do not know that they do it.' },
          { when: [{ board: CHESS, of: 1, who: 'dong' }], says: 'I dreamt of that game. In the dream I had seen it. I got up and set out the board, and I had not seen it. Sit down. I shall say nothing at all this time. I shall not be able to.' },
          { when: [{ board: CHESS, of: 1, who: 'gentleman' }], says: 'He has left you his second bowl. He asked me whether you would be in tomorrow. In all these years he has never asked me whether anybody would be in.' },
        ],
      },
      ji: {
        offers: [`${CELLAR}.moves`],
        works: [{ is: 'gift', likes: ['wine_plum_year', 'pale_honey', 'lotus_seed_cake', 'honey_salve'], says: 'Old Ji puts it into the pocket of his apron, where it is with a spoon, a cork and a black soldier. “I shall think that somebody has left it behind,” he says.' }],
        asks: [{ id: 'knees', when: [bond('ji', 3)], ask: 'Ask whether he plays, himself', says: '“Me? No,” says Old Ji. He wipes a bowl. “I carry the soup by, that is all. One sees a good deal over people’s shoulders. In my third year I saw how she could be beaten. I thought, somebody will tell her. In my tenth I saw that she would be sad.” He puts the bowl down. “It is twenty twenty-two moves,” he says. “If you do not count the horse.”' }],
      },
      peng: { works: [{ is: 'board', board: CHESS, who: 'peng' }], lines: [{ when: [{ board: CHESS, of: 1, who: 'peng' }], hours: [10, 23], says: 'You have been looking at my elbows. Somebody has told you about my elbows. I am going to play with them under the table.' }] },
      sui: { asks: [{ id: 'cool', when: [knows(`${YONGSHA}.cool`)], ask: 'Tell her why her jars are cold', says: '“They let a little go?” says Sui. She holds her hand against one, in the dark. “And what stays has the benefit.” She is quiet, and then she pours, and stops, just before the cup would have wished it. “That is what I do as well,” she says. “I had thought that it was manners.”' }] },
    },
    things: {
      board: { works: [{ is: 'board', board: CHESS, label: 'Sit down to a game of chess' }], text: [{ when: [{ board: CHESS, of: 4 }], says: ['Somebody has scratched a small mark into the edge of the back table, at one of its two places. It is where you put your cup.'] }] },
      icewell: { works: [{ is: 'leave', kind: 'jar', as: 'iceShelf', label: 'Leave a jar on the cold shelf', when: [{ craft: 'brewing', rank: 1 }] }] },
    },
    newThings: [{
      id: 'horse', by: 'board', name: 'A black horse beside the teapot', use: 'See what is to become of it', hidden: { until: [{ board: CHESS, of: 1, who: 'dong' }] }, offers: [`${CELLAR}.second`],
      text: [
        { says: ['It is lying on its side, on a folded cloth. Everybody in the cellar knows what it is, and nobody sits down next to it.'] },
        { when: [did(`${CELLAR}.second`)], says: ['The cloth is still there, folded. There is a ring on it from a teapot.'] },
      ],
    }, {
      id: 'game', by: 'board', name: 'A board on the window sill, by itself', use: 'See how it stands', hidden: { until: [did(`${CELLAR}.moves`)] },
      text: [
        { says: ['East has red, and west has black. It stands exactly half way between the two tables, and nobody is ever seen to go near it. Every evening it stands a little differently.'] },
        { when: [event('chessDay')], says: ['On the day of the six boards this one is the seventh. A stool has been put on each side of it. Nobody is sitting on them. But both of them are warm.'] },
      ],
    }],
    tasks: [
      {
        id: `${CELLAR}.moves`, title: 'A game between two tables', land: L, sub: 'Old Ji, the porter', when: { realm: 2, hours: [12, 22], done: [`${CELLAR}.news`] },
        asks: ['A man from Slagfoot has said to his soup that people from the sands cannot play chess. A woman from Saltferry has told the lamp that she has beaten better soups than that. “They will not sit down at one board,” says Old Ji. “They would have to look at each other. So it goes with the bowls. You carry the moves. You say them exactly. You do not say how they were said.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'soup', marks: [
          { id: 'east1', says: '“If anybody happened to be asking,” the man says to his spoon, “the cannon goes to the middle.”' },
          { id: 'west1', says: '“Oh, does it,” she says. All seven of them bend over the bread crumbs that they are playing with. “The horse comes out. Tell that to whoever it was that did not say anything.”' },
          { id: 'east2', says: 'There is a good deal of whispering, and an argument about a crumb. “The wagon,” he says. His ears are red. “And it is a very decent horse. That is not to be told.”' },
          { id: 'west2', says: 'You tell her about the wagon. You do not tell her about the horse. She looks at your face for a long time. “What did he say about my horse?” she says.' },
          { id: 'sill' },
        ], spoilt: { said: 'You told them how he had said it. Seven chairs are pushed back. Old Ji puts a dumpling in your mouth, and goes over himself, and says that you are unwell. Begin again, with the cannon.' } }],
        end: 'In the end Old Ji fetches a board after all. He puts it on the sill, half way, and lays the pieces out as they stand. “So that nobody eats the wagon,” he says.',
      },
      {
        id: `${CELLAR}.second`, title: 'The horse that she gives away', land: L, sub: 'Madam Dong', when: { realm: 2, done: [`${CELLAR}.chess`] },
        keep: { take: 'a black horse, polished by other people’s hands', board: 'the lid of a teapot', girl: 'a slate with a horse on it' },
        use: { take: { is: 'shelf', line: 'It is the one that she always gave away. “It has had a hard life,” she said. “Let it stand somewhere where nobody takes it.”' }, board: { is: 'shelf', line: 'It came off in her hand that evening, and she would not have it back. The pot has a saucer on it now, and pours as well as ever.' }, girl: { is: 'shelf', line: 'It is a good horse. One of its legs is standing on a point where no horse may go, and she has crossed that one out.' } },
        asks: ['It is lying by itself beside the teapot. She put it there when you had won, and has walked round it ever since. “Thirty years I have been giving that away,” says Madam Dong. “They take it, and I have them. You had me. So it ought to go to somebody. I do not know how that is done, giving it away and not wanting anything.”'],
        parts: [{ is: 'choose', says: 'It is black, and smooth as a date stone, and warm from the pot.', options: [
          { id: 'take', label: 'Put it into your own pocket', says: 'She watches it go in, and pats the pocket from the outside. “Do not play with it,” she says. “It loses.”' },
          { id: 'board', label: 'Stand it back among the sixteen', says: 'You set it on its own point. All sixteen are there. Madam Dong looks at them, and does not say a word for as long as it takes to drink a cup. “I shall have to learn a new trick,” she says.' },
          { id: 'girl', label: 'Give it to the girl with the cushion', says: '“Is there anything the matter with it?” the girl asks. She turns it round. She looks at Madam Dong, and then at the board, and one can see that she is counting. “Oh,” she says. “I see. That is mean.” She holds on to it with both hands.' },
        ] }],
        end: 'Madam Dong puts out fifteen black pieces, and a button for the sixteenth, until she remembers that it need not be there.',
      },
    ],
    boards: [{
      id: CHESS, place: CELLAR, name: 'Chess at noon',
      says: 'Noon lasts for four hours here, and nobody goes out in it. There are six boards, and on every one of them somebody has got up to see about a camel. “Sit,” says Madam Dong. “It does not matter where. You will lose from any chair.”',
      players: [
        {
          id: 'driver', name: 'A camel driver, who is losing', who: 'He has been losing since breakfast, to whoever sits down. He says that it is cooler than winning.',
          sees: 1, misses: 35, greed: 1,
          tell: 'He takes whatever is put in front of him. It is how he orders, too.',
          says: {
            open: ['“I ought to tell you that I have been getting better,” he says. “It has not shown yet.”', '“You will want to be quick,” he says. “I have camels waiting. They have been waiting since the spring.”'],
            take: ['“Oh, is that mine now?” he says. He puts it in a row with the others he has had today.', '“I saw that,” he says, and is as surprised as you are.'],
            lose: ['“I was not using it,” he says.', 'He looks at the empty point, and moves his cup on to it.'],
            check: ['“Is that check?” he asks. You both look. It is.', '“That is your general I am pointing at,” he says. “I think.”'],
            checked: ['“He has been in worse,” he says. He tries to think when.', 'He picks up his general, looks underneath, and puts him down again.'],
            slip: ['“Did you mean that?” he asks. He is truly asking.', '“I do that one,” he says warmly. “I do that one all the time.”'],
            wins: ['He counts the pieces, and then the palace. “Do not tell the camels,” he says. “They will expect it.”', '“That is one,” he says. He has to ask Old Ji for a piece of chalk.'],
            loses: ['“There,” he says, quite content. “Now I know another thing that does not work.”', 'He sets them up again before you have got your hand off the board.'],
            drawn: ['“Nobody lost?” he says. He tells the next table, and they do not believe him.'],
            refuse: ['“A draw? But I am doing so well,” he says. He is, for him.'],
            back: ['“I have not touched it,” he says. “I thought about touching it.”'],
          },
        },
        {
          id: 'peng', person: 'peng', name: 'Peng, the salt dealer', who: 'He has the room on the left. His face is a shut door. The rest of him is an open window.',
          sees: 2, misses: 12, attack: 2,
          tell: 'He goes for your general at once, with everything, as though the shop were closing. Whoever stays at home and counts will find that there is nobody in his own house.',
          says: {
            open: ['“I shall give nothing away,” says Peng. His elbows are already across the river.', '“Business is business,” says Peng, and rubs his hands under the table where you cannot see. You can hear it.'],
            take: ['“Weighed and paid,” says Peng.', 'He takes it off the board with two fingers, like a coin that he means to bite later.'],
            lose: ['His face does nothing at all. His left foot stamps.', '“A sample,” says Peng. “I give samples.”'],
            check: ['“Check!” he says, before he has let go of the piece.', '“There is somebody at your door,” says Peng. He cannot sit still.'],
            checked: ['“I had seen that,” says Peng to the lamp. The lamp has its doubts.', 'He puts both hands flat on the table. It is what he does when a scale has been looked at.'],
            slip: ['He leans back and asks after your family. He has never asked after your family.', 'Peng hums. He does not know that he hums.'],
            wins: ['“A shut door!” says Peng, and slaps it, which is to say his own cheek. He orders noodles for two.', '“And I did not even look at the wagon,” says Peng. He had looked at nothing else.'],
            loses: ['“It was the elbows,” says Peng. “My wife says that it is the elbows.”', 'He pays for the soup. He says that it is cheaper than being read by a customer.'],
            drawn: ['“Half each,” says Peng. “That is not a bad price.”'],
            refuse: ['“I do not sell at that,” says Peng.', '“Ask me again when I am sadder,” says Peng.'],
            back: ['“I have kept it for you,” says Peng. “I looked at it only from the front.”'],
          },
        },
        {
          id: 'girl', name: 'The girl from the salt works', who: 'She is eleven. She has brought a cushion, so as to be able to see over the edge.',
          sees: 3, misses: 8, gives: ['horse'],
          tell: 'She swings her legs. When they stop, she has seen something. She will offer you a horse to begin with, because somebody once did that to her.',
          says: {
            open: ['“You can go to the well first, if you need to,” she says. “It takes a while.”', 'She puts her cushion straight, climbs up on it, and is suddenly quite tall.'],
            take: ['“Thank you,” she says. She has been brought up well.', 'She stands it beside her on the bench, facing the board, so that it can see how things go on.'],
            lose: ['“That one was going to be a surprise,” she says.', 'Her legs swing once. “All right,” she says.'],
            check: ['“Check,” she says, as one says that it has begun to rain.', '“You have to do something about that,” she says kindly.'],
            checked: ['“I know,” she says.', 'She pushes her sleeves up. They come down again. They are her sister’s.'],
            slip: ['Her legs have stopped.', '“You can look at it a bit longer, if you like,” she says. It is too late, and she knows that it is.'],
            wins: ['“You were good in the middle,” she says. She means it, and that is what is hard about it.', '“Again?” she says. “I have got until the cart goes.”'],
            loses: ['She looks at it until she has got all of it by heart. Then she nods. You will not win like that twice.', '“Show me where,” she says, and moves over on her cushion.'],
            drawn: ['“Nobody ever told me that you could do that,” she says. “Does it count?”'],
            refuse: ['“No, thank you,” she says. “I am not finished.”'],
            back: ['“You took ages,” she says. “I have thought about it as you as well. You are not doing so badly.”'],
          },
        },
        {
          id: 'nun', name: 'A nun on her way to somewhere', who: 'She does not say where. She has been on her way for nine days, and is on good terms with the soup.',
          sees: 3, misses: 3, guard: 1, keep: 1, gives: ['cannon'],
          tell: 'She changes nothing off, and gives nothing away. She waits until you would like something to happen. Then you make it happen, and she has been waiting there.',
          says: {
            open: ['She folds her hands into her sleeves, and takes one out again to move. That is how you know that it has begun.', '“There is no hurry,” she says. It is the most frightening thing that anybody has said in here today.'],
            take: ['“It was suffering where it stood,” she says.', 'She lays it down on its side, with care, and covers it with a corner of her cloth.'],
            lose: ['“One has less to carry,” she says.', 'She bows to it, very slightly, as it goes.'],
            check: ['“Your general,” she says, in the way of somebody who picks up a dropped glove.'],
            checked: ['She looks at the check with interest. “Everything comes to the door in the end,” she says.', 'Not a fold of her sleeve has moved.'],
            slip: ['She closes her eyes for a moment. It might be a prayer. It might be for you.', '“Ah,” she says. “You were in a hurry.”'],
            wins: ['“You wanted it very much,” she says. “I had it easier.” She pushes the last dumpling over to you.', 'She sets both generals upright again, yours first.'],
            loses: ['She laughs out loud, once. The whole cellar turns round. “I did want that,” she says. “How annoying.”', '“Good,” she says. “I had begun to be proud of it.”'],
            drawn: ['“That is how I like it best,” she says. “Nobody has to be consoled.”'],
            refuse: ['“Why?” she asks. “Is something the matter with this one?”'],
            back: ['“It has been a very quiet game,” she says, “since you left.”'],
          },
        },
        {
          id: 'dong', person: 'dong', name: 'Madam Dong', who: 'It is her cellar, and her board. For thirty years she lost to nobody but one gentleman, and he had a cough.',
          sees: 4, misses: 2, guard: 2, gives: ['horse', 'wagon', 'horses'],
          tell: 'She talks, and pours, and is never where her voice is. Her two guards stand close, and everything comes home at night. She will give you a horse as soon as look at you. Fourteen people have written in the guest book what they think of that.',
          says: {
            open: ['“Tea?” says Madam Dong. “Mind the pot. Mind the step. Mind your left horse.” She has moved already.', '“I only play so that people have something to do with their hands,” says Madam Dong.'],
            take: ['“That was in the way of the teapot,” says Madam Dong.', 'She has it off the board while she tells you about a cousin in Saltferry who was careless too.', '“You were not fond of it, were you?” she says.'],
            lose: ['“Take it, take it,” says Madam Dong. “You look thin.”', 'She goes on pouring. It is a very full cup.'],
            check: ['“And how is your general keeping?” says Madam Dong.', '“Check, dear,” she says, and wipes the table round him.'],
            checked: ['She stops in the middle of the cousin. The next table has gone quiet.', '“Who let you in?” she says to the piece.'],
            slip: ['She fills up your cup without being asked. That is a bad sign.', '“Old Ji!” she calls. “You can bring the noodles. We are nearly finished here.”'],
            wins: ['“It was the chair,” says Madam Dong. “I did say.” She sets them up again with one hand, and your soup is still warm.', '“You were thinking,” she says. “I could hear it from the kitchen. That was nice.”'],
            loses: ['She holds the teapot in the air over nothing. “So that is what it is like,” she says. She begins to laugh, and has to hold on to the table.', '“Sit down again,” says Madam Dong. She has not poured. The whole room can see that she has not poured.'],
            drawn: ['“A draw!” says Madam Dong. “In my own house. What am I to put on the slate?”'],
            refuse: ['“In my cellar?” says Madam Dong. “With all these people looking?”', '“Have some more tea,” she says, which is a no.'],
            back: ['“I have dusted round it,” says Madam Dong. “It is still your move, and it is still not good.”'],
          },
        },
        {
          id: 'gentleman', name: 'A very quiet gentleman', who: 'He has the table by the ice well. He has a bad cough, and somebody always puts a second bowl down for him.',
          sees: 5, misses: 0, when: [{ board: CHESS, of: 2 }], shut: 'He is eating his soup. He does not look at your board. He has not found any reason to.', gives: ['horse'],
          tell: 'With the others he loses in the end, and seems to enjoy choosing when. He has moved his bowl to one side for you. Old Ji says that he has not seen him do that for anybody.',
          says: {
            open: ['He turns the board a little, so that the lamp is not in your eyes.', '“If you do not mind,” he says, “I shall not lose this one on purpose.”'],
            take: ['He lifts it away without a sound, and sets it down where you can still see it.', '“I am sorry,” he says. “It was a good place for it.”'],
            lose: ['“Yes,” he says, as though you had answered something.', 'He nods. He had wondered whether you would.'],
            check: ['He coughs, and only then do you see that it is check.', '“Your general,” he says, very low, so that the next table need not know.'],
            checked: ['He puts down his spoon.', 'He looks at the board for as long as a bowl takes to go cold. It is the first time that he has looked at it so long.'],
            slip: ['He looks at you, and not at the board. He would give it back if he could.', '“That was the other one,” he says. “The one beside it was the good one. It always is.”'],
            wins: ['“Thank you,” he says. “I have not had to think since the wells were cleaned.” He goes through it with you from the beginning, and shows you the place.', 'He lays your general down for you, on something soft.'],
            loses: ['He is quite still. Then he smiles, and one sees how long it is since he used it. “Would you do that again?” he says. “I should like to see where I went wrong. It is so long since I went wrong.”', 'He stands up, though it makes him cough, and bows to you across the board.'],
            drawn: ['“That was peaceful,” he says. “One could live there.”'],
            refuse: ['“Not yet,” he says. “I should like to see what you do with it.”'],
            back: ['He is sitting in front of it as you left him. The soup has been changed several times.'],
          },
        },
      ],
      studies: [
        { id: 'race', name: 'Two attacks', at: '3k1a3/9/b1R5N/9/5P3/8c/3P5/5rn2/9/3AK1B2 w', goal: { mate: 1 }, says: 'You can win in one. She can win in one. She has a splendid attack, and you are quite frightened of it. It is your turn.', done: 'It was your turn. That was all that there was to see. It is surprising how many people put up a guard.', again: 'You were frightened of it. So was the man who left this board. He has gone to see about a camel that he has not got.' },
        { id: 'screen', name: 'Her soldier in the middle', at: '2bak4/3R5/8b/1p2p4/2nR3P1/1C7/r6P1/8B/4A4/3AK4 w', goal: { mate: 2 }, says: 'Her wagon has gone to the far edge to eat a soldier. Between the middle of the board and her general there is exactly one piece, and it is her own.', done: 'A cannon needs just one thing to fire over. She had brought it herself, and gone to lunch.', again: 'Her wagon has come home from lunch. A cannon wants one thing to fire over. Where is there one already?' },
        { id: 'blocked', name: 'The horse in the way', at: '4k4/8C/bc1aN3b/P1n6/4R4/6p2/6P2/4B4/4A1r2/3K5 w', goal: { mate: 2 }, says: 'Your wagon looks straight at her general, but your own horse is standing in the way. It has to go somewhere. There is one good place for it, and there are a good many that only look nice.', done: 'It had to go in any case. So it knocked on the door as it went, and she had to see to that first.', again: 'The horse is out of the way, and it has not taken anything with it. As it goes, the wagon speaks. Let the horse go where it has something to say as well.' },
        { id: 'behind', name: 'A wagon down', at: '5kb2/R3a1P2/7r1/4N4/9/7c1/9/8B/2r6/3K1A3 w', goal: { mate: 2 }, says: 'You are a wagon down. You can lose slowly and politely by supper. Or there is a soldier that you could put right under her general’s nose. He would have to come out for it.', done: 'If the quiet way loses, it is not the quiet way. Out in the open he has caught cold.', again: 'That was politely done, and supper is at the usual time. Look at the soldier again.' },
        { id: 'humming', name: 'A horse for nothing', at: '2bak4/4a4/1c2b4/3p5/1n7/1P2Pr2p/1c7/2N1B4/3RA4/3AK1B2 w', goal: { hold: 2 }, says: 'Her horse is standing where your soldier could take it. Nothing guards it. She is humming. She has already picked up the teapot.', done: 'What is free has not been paid for yet. She has left off humming, and is looking into the pot.', again: 'She pours. That was what it cost. Ask yourself what the horse was standing in front of.' },
        { id: 'late', name: 'One move too late', at: '4ka3/4a4/b8/9/8R/9/5n2C/B8/r8/3AKA3 w', goal: { hold: 2 }, says: 'You can see how to win. It takes two moves. She can see it too. She can also win, and it takes her one. It is your turn.', done: 'Count first, and be brilliant afterwards. A guard in the gap, and your two moves are still there.', again: 'It would have been a beautiful win. It would have been one move after hers.' },
      ],
      day: {
        event: 'chessDay', who: 'dong', without: 'horse', name: 'Chess at noon, all six boards',
        says: 'Six boards, six people, and Madam Dong goes along the row with the teapot. She has given everybody a horse. Whoever lasts the longest has won, and she says that anybody who beats her has won even more. The bowls are getting cold. Nobody has ever once finished a bowl.',
        rivals: [
          { name: 'A camel driver, who is losing', lasts: 12, says: 'He says that he is getting better at it.' },
          { name: 'Peng, with his elbows in', lasts: 18, says: 'He has tied his sleeves together under the table.' },
          { name: 'A nun on her way to somewhere', lasts: 28, says: 'She has not looked up. She has sent the horse back.' },
          { name: 'The girl from the salt works', lasts: 37, says: 'She has brought her cushion, and a slate.' },
          { name: 'A very quiet gentleman', lasts: 55, says: 'He loses in the end every time. He seems to enjoy choosing when.' },
        ],
        first: { item: 'furn_cushion' },
        won: 'The room is quite still. Then Madam Dong puts your name on a slate and hangs it where the token used to be. “Until next time,” she says. She is already setting up.',
        placed: 'You have lasted longer than some. She pats you on the hand with the lid of the teapot, and goes on to the next board.',
        last: 'Yours is the first board to go. You are given a stool, and noodles, and the others tell you what you should have done. They are all of them wrong, and it does you good.',
      },
      names: [{ beaten: 1, name: 'Somebody who has won once' }, { beaten: 2, name: 'Asked for by name' }, { beaten: 4, name: 'The one for the back table' }, { beaten: 6, name: 'Somebody who is not given horses' }],
    }],
    inns: [{
      id: `${CELLAR}.nine`, place: CELLAR, name: 'The nine rooms',
      rooms: [
        { id: 'left', name: 'The room on the left', price: 1, says: 'Peng is behind the wall. If you dream of salt, that will be why. It is cool, there is straw, and a jar of water that ticks.' },
        { id: 'under', name: 'The room under the well', price: 3, quiet: true, says: 'It is the deepest of them. You can hear a drop fall, and then for so long nothing that you begin to worry about the next one. Then it comes.' },
        { id: 'shelf', name: 'The room with the shelf', price: 8, quiet: true, when: [{ used: `${AWNING}.stage` }], says: 'It is kept for family. The three grandmothers have their notches in the door post, and there is a cheese. You are to cut from the left.' },
      ],
      book: [
        '“Slept through noon. Woke up at noon. Was told that it was the next one.” (A mapmaker, or so he says)',
        '“She gives away the horse. DO NOT TAKE THE HORSE.” (Fourteen signatures)',
        '“I took the horse.” (The fifteenth)',
        '“My mother-in-law sends her thanks for the name of the tooth man. How did you know about the tooth?” (Saltferry)',
        '“It is so dark that I introduced myself to my own coat.” (A silk buyer)',
        '“Nothing is wrong with the west table.” And under it, in another hand: “Nothing is wrong with the east one either.”',
      ],
    }],
  },

  // ---- 422. The Court of Small Foxes
  {
    id: FOXES,
    people: {},
    things: {
      saddle: {
        offers: [`${FOXES}.hunter`],
        text: [
          { when: [did(`${FOXES}.word`), knows('soulValley:lanternVixenWood.vixen')], says: ['You tell her how her cousin in the lantern wood counts: those that are out. She opens both eyes. All forty of them go very quiet.', 'Then it is as if you remembered something. There is a row of small lights, and one of them is out, and it is hers. Somebody goes by it every evening and touches it, so that it should not think that it has been left off the list.'] },
        ],
      },
      court: { text: [{ when: [did(`${FOXES}.hunter`)], says: ['Forty foxes sit in rows by rank. There is a place for you now, between the lampshade and one of the bonnets. It is a good place. The tea cosy has had to move down, and is taking it well.', 'A bow is hanging over the entrance, with the string off. They are using it to dry socks. Nobody has asked whose socks.'] }] },
    },
    newThings: [
      {
        id: 'smallest', by: 'saddle', name: 'The smallest one', use: 'Hold out your hand, and look away', hidden: { until: [did(`${FOXES}.gift`)] }, works: [{ is: 'care', beast: `${FOXES}.small`, label: 'Sit down near it' }],
        text: [
          { says: ['It is meant to be sitting in the third row. It has been in the third row for as long as a sneeze. Now it is behind you. If you turn round it is sitting in the third row.'] },
          { when: [bond(`${FOXES}.small`, 3)], says: ['It takes the end of your sleeve in its teeth, and walks off, and looks round. Then it comes back and takes hold of the sleeve again, in case you had not understood. There is a gap in the rock over there, as wide as a hat.'] },
        ],
      },
      {
        id: 'den', by: 'court', name: 'A gap as wide as a hat', use: 'Go in on your elbows', hidden: { until: [bond(`${FOXES}.small`, 3)], hint: 'The small one keeps looking at a gap in the rock, and then at you, and then at the ceiling. It is not sure of you yet.' }, offers: [`${FOXES}.bell`],
        text: [{ says: ['It is their treasury. There are seven left gloves, a thimble, a very good spoon, the moon off the top of somebody’s sign, and a heap of arrow heads, sorted by whom they missed.', 'Right at the back, on a cushion of its own, there is a camel bell. Nobody has ever tried it on.'] }],
      },
    ],
    changed: [{ id: 'bowOverDoor', when: [did(`${FOXES}.hunter`)], model: 'emptyHookPost', by: 'court' }],
    tasks: [
      {
        id: `${FOXES}.hunter`, title: 'A man with a bow', land: L, sub: 'The old one, on the saddle', when: { realm: 2, hours: [18, 6], done: [`${FOXES}.hat`] },
        asks: ['He is lying on the ridge. He has been lying there since sunset, and he is good at it. Forty foxes are looking at you. They could make him see anything at all, and he would shoot at it. They have only ever dealt with people who want to believe in something. This one wants a fur for his wife. You know what people are like. Tell them what to show him.'],
        parts: [{ is: 'solve', says: 'He must go home of his own accord, and not feel that he has been made a fool of. Begin with something that he will not be surprised at.', right: ['fox', 'limp', 'cloud', 'lamp'], wrong: 'There is a twang. The lampshade has got a hole in it. The court looks at the hole, and then at you. One small voice sneezes. “Again,” you remember, though nobody has said it.', turns: [{ id: 'palace', label: 'A palace with a fountain' }, { id: 'lamp', label: 'A lamp in a window, the way he came' }, { id: 'fox', label: 'One fox, thin, a long way off' }, { id: 'cloud', label: 'Dust coming up in the west' }, { id: 'dragon', label: 'A dragon' }, { id: 'limp', label: 'It limps, and has a cub with it' }] }],
        end: 'He looks along the arrow for a long time. Then he lets down the bow. “Not worth the walk,” he says aloud, to nobody. He sees the dust, and the light. In the morning the bow is still lying there. He was carrying something else home, and had no hand free.',
      },
      {
        id: `${FOXES}.bell`, title: 'The bell of the twelfth camel', land: L, when: { realm: 2, hours: [18, 6], done: [`${FOXES}.word`, `${FOXES}.hunter`] },
        keep: { camel: 'a camel hair, plaited very small', court: 'a thimble that somebody insisted on', people: 'a red thread off an old bell' },
        use: { camel: { is: 'shelf', line: 'Three hairs, one from each side and one from the middle. A very small paw did the plaiting. It has come undone twice, and you have done it up again.' }, court: { is: 'shelf', line: 'It fits nobody whom you know. It was the second-best thing they had.' }, people: { is: 'shelf', line: 'They took it off to put a new one on. It had been tied with the knot that they still use.' } },
        asks: ['It is brass, and as large as a pear, and there is a palm tree on it, and there is not a scratch. The small one sits down beside it, and looks at the ceiling. They took it off her that evening because it rang when she breathed, and the cubs could not sleep. They had meant to put it back in the morning.'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'bell', marks: [{ id: 'lift', says: 'You lift it by the ring, so that it should not speak. It is lighter than you had thought. It has been polished with something soft, every day, for a hundred years.' }, { id: 'entrance', says: 'They have all come. Nobody is wearing a hat.' }] },
          { is: 'choose', says: 'The twelfth is kneeling over the hill, with her head on her knees. Where does it belong?', options: [
            { id: 'camel', label: 'Back round the twelfth camel’s neck', says: 'You go in a row, by rank, with the smallest in front. You tie it on. There is no wind. It rings once, all the same, quite low, as when somebody turns over in bed. Forty foxes sit there until it is light.' },
            { id: 'court', label: 'Here. They have looked after it', says: 'You put it back on its cushion. There is a silence, and then somebody lets out his breath, and then all forty do. The old one looks at you, and it is as if you remembered having been given something. It is a thimble.' },
            { id: 'people', label: 'To the Red Awning People', says: 'Grandmother Where holds it for a long time. She rings it, close to her ear. “That was my grandmother’s aunt,” she says. “They sang, that lot. One could hear them for miles.” She has it hung on the last camel. In the night, over the hill, somebody barks once.' },
          ] },
        ],
      },
    ],
    beasts: [{
      id: `${FOXES}.small`, place: FOXES, name: 'The smallest of the court', kind: 'mirage fox cub', eats: ['roast_beast_meat', 'stream_minnow', 'lotus_seed_cake', 'mud_eel'], likes: 'mud_eel',
      says: [
        { of: 0, says: 'It looks at your hand. Then it looks at your other hand. You have the feeling of being counted.' },
        { of: 1, says: 'There are two of it. You offer the one on the left a bit of eel, and the one on the right swallows.' },
        { of: 2, says: 'It has put on a hat for you. It is a walnut shell. It holds its head very straight, and cannot see where it is going.' },
        { of: 3, says: 'It goes to sleep on your foot, and what it is dreaming stands about in the air: a mouse, a very large mouse, a mouse with your face.' },
        { of: 4, says: 'It makes you for the others: your walk, your hat, the way you hold out your hand. The court rolls about. It looks round, to see whether you mind.' },
      ],
      does: { feed: 'It takes it politely, by one corner, and carries it round behind a stone. Then there is a noise like a much larger animal.', groom: 'There is sand in its ears, a burr behind the left one, and somebody else’s feather. It holds still for the length of one breath, and that is a record.', sit: 'You sit. After a time something that weighs nothing at all is leaning against you.' },
      gives: [{ of: 2, gain: { topic: `${FOXES}.two` } }],
    }],
    topics: [{ id: `${FOXES}.two`, place: FOXES, name: 'Which of two foxes is there', says: 'Offer something to the one that is not. The other one swallows.' }],
  },

  // ---- 423. The Water Under the Sand
  {
    id: UNDER,
    people: {
      kan: {
        works: [{ is: 'ride', line: `${UNDER}.bucket`, label: 'Be let down in the bucket', when: [did(`${UNDER}.knock`)] }],
        asks: [{ id: 'frost', when: [knows('kunlun:wellDiggersHouse.wells')], ask: 'Tell him how wells are found in Kunlun', says: '“By goats?” says Old Kan. He knocks it down the pipe. It takes some time, for there is no knock for “goat”. You wait. There comes one knock, and a long rattle. “He says that it sounds right to him,” says Old Kan. “He says that he has not been able to look at a frost for thirty years, and would I mind telling him what it does.” He begins to knock again. You leave them to it.' }],
      },
      ba: {
        offers: [`${UNDER}.words`, `${UNDER}.leak`, `${UNDER}.walk`],
        lines: [{ when: [did(`${UNDER}.tenth`)], says: 'I have put a lamp down there, at the far end. They light theirs, and I light mine. You cannot see the one from the other. I know that it is there, that is enough.' }],
        asks: [{ id: 'props', when: [knows('fallenBattlefield:sappersTown.props')], ask: 'Ask whether his timbers ever groan', says: '“All the time,” whispers Old Ba. “That is company.” You tell him what they say about it in Sapperstown: that when it stops, one should leave. He holds up his finger. You both listen. It groans. He lets out his breath, and pats the nearest post. “There,” he says to it. “You just go on complaining.”' }],
      },
    },
    things: { shrine: { works: [{ is: 'water' }] } },
    newThings: [
      {
        id: 'chart', by: 'shrine', name: 'A board with seven holes in it', use: 'Find where you are', works: [{ is: 'records', courses: [`${UNDER}.walk`], label: 'Read the notches on the edge', when: [did(`${UNDER}.walk`)] }],
        text: [
          { says: ['It is the whole of the channel, cut into one plank, for people without a light. The groove is the water. Each hole is a shaft, and there are as many notches beside it as there are shafts behind you. You go with your thumb. Where the water runs cold over the thumb, says a line at the edge, you have it upside down.', 'By the first, the fourth and the seventh hole there is a small ladder. There you can always get out.'] },
          { when: [did(`${UNDER}.tenth`)], says: ['Somebody has lengthened the plank. The new piece is lighter, and nailed on, and the groove goes on in it, on and on, without a single hole. Right at the end there is a very small house with smoke coming out of it.'] },
        ],
      },
      {
        id: 'sluice', by: 'shrine', name: 'The tenth sluice', use: 'Put your hand on it', hidden: { until: [did(`${UNDER}.which`)] }, offers: [`${UNDER}.tenth`],
        text: [
          { says: ['It is rusted, but not shut. Somebody must once have left it a finger wide, on purpose, and gone away. There is a draught through the gap, and it smells of onions.'] },
          { when: [chose(`${UNDER}.which`, 'city')], says: ['It is open, as you left it, and it has stopped screaming. The water goes in there as though it had only been away for the week. The draught that comes back smells of onions, and now and then of soap.'] },
          { when: [did(`${UNDER}.tenth`)], says: ['There is a rope along the wall now, and a flat boat tied up to it. Somebody at the other end has sent back the bucket, washed, with a scroll in it. It is the third volume of “On Neighbours”.'] },
        ],
      },
    ],
    changed: [{ id: 'longBoat', when: [did(`${UNDER}.tenth`)], model: 'dugoutA', by: 'sluice' }],
    tasks: [
      {
        id: `${UNDER}.words`, title: 'How one says things to a pipe', land: L, sub: 'Old Ba, at the bottom', gives: { topic: `${UNDER}.knocks` }, when: { realm: 2, done: [`${UNDER}.fall`] },
        asks: ['“You ought to be able to say something, if you are going to be about down here,” whispers Old Ba. “One is ‘I am here.’ Two is ‘look out, something is coming.’ Then a pause, that is ‘please’. Nine is not in the list. The first thing that one learns is ‘I am here, please let down the rope, I am here.’ He has a rope. He only wants to be asked.”'],
        parts: [{ is: 'solve', says: 'Rope is a scrape with the nail, long, from the top to the bottom.', right: ['one', 'pause', 'scrape', 'one'], wrong: 'It is quiet, and then a cheese comes down on a string. “You have said cheese,” whispers Old Ba. He does not appear to mind.', turns: [{ id: 'one', label: 'One knock' }, { id: 'two', label: 'Two knocks' }, { id: 'pause', label: 'A pause' }, { id: 'scrape', label: 'The long scrape' }, { id: 'nine', label: 'Nine knocks, quick' }] }],
        end: 'Something slaps against the wall beside you, and it is the rope. From very high up come three knocks and a scrape. “He says that you have got my accent,” whispers Old Ba. He blows his nose, without a sound.',
      },
      {
        id: `${UNDER}.leak`, title: 'Where it gets away', land: L, sub: 'Old Ba, at the bottom', again: true, pay: { stones: 10 }, when: { realm: 2, done: [`${UNDER}.fall`] },
        asks: ['“There is a cup less at the ninth well than there ought to be,” whispers Old Ba. “He has heard it, from up there. He can hear a cup. So it is getting out somewhere on the way, and it has been careful about it.” He gives you a lump of clay to put in the hole, and a lamp, and tells you to use the lamp last.'],
        parts: [{ is: 'guess', tries: 2, says: 'There are five galleries. In which of them will you put the clay?', wrong: 'You press it in. Old Ba lays his ear on it. “It was dry there,” he whispers. “Now it is dry and has clay on it.”', among: [
          { id: 'second', label: 'Behind the second shaft', tell: 'A straw is coming down on the water. It goes along with you, quite steadily, and behind the second shaft it goes over to the wall, and stands there and turns round.' },
          { id: 'low', label: 'In the low gallery', tell: 'The walls are wet everywhere, up to your knee. In the low gallery they are wet only up to the ankle.' },
          { id: 'shrine', label: 'By the shrine', tell: 'You stand still, and breathe through your mouth. By the shrine somebody seems to be drinking through a very thin reed.' },
          { id: 'bend', label: 'At the long bend', tell: 'You count your steps from shaft to shaft, and how long the leaf takes. It is always the same. At the long bend the leaf is late.' },
          { id: 'stairs', label: 'Under the old stairs', tell: 'The rats down here go about in a line, one behind the other, on their own business. Under the old stairs they have got a new door, and wet feet.' },
        ] }],
        end: 'The clay goes in up to your wrist, and something on the other side lets go of it, unwillingly. You both wait. From above come two knocks and then one. “A cup,” whispers Old Ba. “He has got his cup.”',
        later: { ends: ['A cup, says the pipe, and then something about dumplings.', 'You have clay in your ear. Old Ba says that it was the same with him, for the first ten years.', 'In Ninewells somebody fills a kettle to the brim, and is pleased, and does not know why.'] },
      },
      {
        id: `${UNDER}.walk`, title: 'From the first shaft to the seventh', land: L, sub: 'Old Ba, at the bottom', again: true, when: { realm: 2, done: [`${UNDER}.fall`] },
        asks: ['“If a lamp goes out down here there is no need to shout,” whispers Old Ba. “You put one hand in the water. It wants to go to Ninewells. So you know where that is.” It is two kilometres, there are seven shafts, and at each there is a spot of daylight as big as a plate. He would like you to have walked it so often that you could do it asleep. He has.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'lamp', marks: [{ id: 'shaft1' }, { id: 'shaft2' }, { id: 'shaft3', says: 'The third. Mind your head. It has a dent in it already, and that was Old Ba.' }, { id: 'shaft4', says: 'The fourth. There is a ladder here. Half way.' }, { id: 'shaft5' }, { id: 'shaft6', says: 'The sixth. Somebody up there is singing, and does not know that you can hear.' }, { id: 'shaft7' }], spoilt: { lost: 'You went against the water. After a while you met Old Ba, who had been on his way to fetch you. “It happens to salmon as well,” he whispers. Begin at the first.' } }],
        course: { by: 'time', tiers: [{ name: 'With a hand on the wall', within: 600 }, { name: 'As fast as the water', within: 420, gives: { item: 'stone_cup' } }, { name: 'Ahead of it', within: 330 }, { name: 'As Old Ba does it in the dark', within: 270 }] },
        end: 'You lay your hand on the last ladder and give the pipe one knock: I am here. It takes a moment. Then it comes from both ends at once: I am here. I am here.',
      },
      {
        id: `${UNDER}.tenth`, title: 'A long way, by hand', land: L, sub: 'Both keepers', when: { realm: 2, done: [`${UNDER}.which`, `${YONGSHA}.first`] },
        asks: ['Nobody has ever been through the tenth. Now you say that you know where it comes out, for you have smelled those onions before. Old Ba looks at you. He knocks. It is a long message, and he gets stuck twice. Then the rope comes down, all of it. There are sixty fathoms. “He says that you are to tie the end to something,” whispers Old Ba. “He says that I am.”'],
        parts: [{ is: 'marks', says: 'Take the end with you.', inOrder: true, holding: 'rope', marks: [
          { id: 'gap', says: 'You have to breathe out in order to get through. On the other side it is as wide as a street, and it has kerbs.' },
          { id: 'boats', says: 'Here is a landing place, with rings in the wall. They came and went by water, then. A child has cut a boat into the edge, with a cat in it.' },
          { id: 'dark', says: 'The rope is at an end. You knot your belt to it, and then your scarf. Behind you, very small, somebody whispers your name, to see whether it carries. It does.' },
          { id: 'grate', says: 'There is a grate, and light behind it. A boy is standing there with a bucket. “Father!” he shouts. “The drain has got a face!”' },
          { id: 'tied' },
        ], spoilt: { let: 'You let go of the rope. It is not far away. It cannot be. It takes you a very long quarter of an hour to go back to Old Ba, and he does not say anything. Begin again at the gap.' } }],
        end: 'You tie it to the ring by the granary door. Chu Anming lays two fingers on it. After a while it jerks, once. “That is him,” you say. “That is ‘I am here’.”',
      },
    ],
    topics: [{ id: `${UNDER}.knocks`, place: UNDER, name: 'What the two keepers say on the pipe', says: 'One is “I am here”. Two is “look out”. A pause is “please”. Nine is not in the list.' }],
    rides: [{
      id: `${UNDER}.bucket`, place: UNDER, name: 'By bucket, and then by water', by: 'basket', fare: 0,
      says: '“Both feet in, and keep your elbows at home,” says Old Kan. He spits in his hands. “At the bottom you lie down flat in the trough and let it take you. When you see daylight, sit up. Not before. That was a bishop.” He gives the pipe two knocks.',
      stops: [
        { place: NINE, name: 'Up the ladder at Ninewells' },
        { place: GREEN, name: 'Out by the ditch at Green Edge' },
        { place: YONGSHA, name: 'Through the tenth, to the City Under', when: [did(`${UNDER}.tenth`)], shut: '“The tenth?” says Old Kan. “Nobody knows where that goes.” He looks down the shaft. “Somebody would have to go along it once, on foot, and tie a rope to the end.”' },
      ],
      talk: [
        'The sky gets smaller, and smaller, until it is a coin, and somebody has got his face in the middle of it.',
        'It is so cool that you can hear your own teeth thinking about it.',
        'A straw overtakes you. A little later you overtake it. That goes on.',
        'Overhead somebody lets down a bucket, and it goes past your nose, fills up, and goes away again. You have been in somebody’s kitchen.',
        'The water says the same word over and over again. Just as you have nearly got it, it is a different word.',
        'At the third shaft you lie down flatter than flat. There is a dent in the stone just there, and it has got a name.',
      ],
    }],
  },

  // ---- 424. The Diggers' Camp
  {
    id: CAMP,
    people: {
      lai: {
        works: [{ is: 'judge', eye: `${CAMP}.shards`, label: 'Go through the table with him', when: [did(`${CAMP}.real`)] }],
        asks: [{ id: 'cloth', when: [{ lent: `${NINE}.shade` }], ask: 'Put up the shade cloth over the pit', says: 'It takes the four of you. Then there is a piece of shade in the camp as large as a room, and thirteen men come out of their holes and stand in it, and nobody digs. “It is ruin,” says Boss Lai. He is standing in the middle. “Could you leave it here for a month?”' }],
      },
      scholar: {
        offers: [`${CAMP}.tablet`],
        asks: [{ id: 'signs', when: [knows(`${YONGSHA}.underStreets`)], ask: 'Tell him what the feet and hands mean', says: '“Down?” says Yan Shouyi. “It means DOWN?” He has thirty of those stones. He has written forty pages about them. He had taken it for a cult of the foot. He sits down in the sand and laughs until he has to take his glasses off. “It is so much better,” he says. “They were only trying to help people get home.”' }],
      },
      niu: {
        works: [{ is: 'order', maker: `${CAMP}.tiny`, label: 'Order one of his, as his', when: [did(`${CAMP}.real`)] }],
        lines: [{ when: [{ eye: `${CAMP}.shards`, of: 3 }], says: 'You can always tell mine, now? Always? What is it, the handles? The thumbs? No, do not say. If I know, I shall stop doing it.' }],
      },
      mao: { offers: [`${CAMP}.pit`] },
    },
    newThings: [
      {
        id: 'winch', by: 'cart', name: 'The winch over the third pit', use: 'Look down',
        text: [
          { says: ['Two men, a drum, a rope and a basket. Down goes an empty basket with a man in it, and up comes a full one without him. It squeals on one note. “We do not oil it,” says somebody. “If it stops squealing, somebody has got the basket.”'] },
          { when: [did(`${CAMP}.whose`)], says: ['It squeals as it always did. Beside it stands a second table, with a cloth on it, and a card in very careful letters: “NOT OURS. DO NOT SORT.” So far there are nine things on it. Thirteen men go round it on tiptoe.'] },
        ],
        offers: [`${CAMP}.whose`],
      },
    ],
    changed: [{ id: 'secondTable', when: [did(`${CAMP}.whose`)], model: 'stoneTable', by: 'winch' }],
    tasks: [
      {
        id: `${CAMP}.pit`, title: 'With a brush, and backwards', land: L, sub: 'Six Fingers, who has five', again: true, pay: { itemId: 'copper_ore' }, when: { realm: 2, hours: [6, 18], done: [`${CAMP}.real`] },
        asks: ['“I dig like this,” says Six Fingers, and shows you, and there is a hole. “He says that it is wrong.” He nods towards the scholar. “He says that one must take off what came last, first. The last thing that happened lies on the top. So you go backwards. It takes all day! And in the end one knows what happened, and what is one to do with that?” But he gives you the brush, and stays.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'brush', marks: [
          { id: 'sand', says: 'Blown sand, yellow. That is every day since nobody was here any more. It is as deep as your arm.' },
          { id: 'fallen', after: 10, says: 'Broken brick. The roof came down, and it was all in one night, for there is no sand between the pieces.' },
          { id: 'floor', after: 10, says: 'A floor. It has been swept. Whoever left here had time to sweep first.' },
          { id: 'thing', after: 10, says: 'In the corner, where the broom does not reach, there is something green. You blow. You blow again.' },
          { id: 'basket' },
        ], spoilt: { shovel: 'You took the shovel, just for the last bit. There is a crunch. “That was me as well, every time,” says Six Fingers. Another corner, from the top.' } }],
        end: 'It goes up in the basket, squealing. Six Fingers looks at the swept floor. “She will have been annoyed,” he says, “that we have come in with our boots on.” He steps off it, and takes his boots off.',
        later: { ends: ['A nail. But one knows now which door it was in, and that it was mended twice.', 'A chicken bone, says the scholar, and is as happy as if it were a dragon’s.', 'Nothing at all. It was a yard. Six Fingers is quite moved by it. “They just had it to walk about in,” he says.'] },
      },
      {
        id: `${CAMP}.tablet`, title: 'What it says on the lid', land: L, sub: 'Yan Shouyi, who is a real scholar', when: { realm: 2, hours: [18, 23], done: [`${CAMP}.scholar`, `${CAMP}.pit`] }, gives: { topic: `${CAMP}.reading` },
        asks: ['It is a pot with a lid, and there is writing round the lid, in a ring, and so it has no beginning. “I have read it in six ways,” says Yan Shouyi, “and I have cursed the man who opened it in five of them. One finds the beginning by the thumb. Whoever wrote it held it still with his left, and there he left a gap. After that they always say to whom, and then what, and last of all from whom.”'],
        parts: [{ is: 'solve', says: 'He turns the lid under the lamp. There are five bits of text, and a thumbprint.', right: ['thumb', 'whom', 'what', 'from'], wrong: '“Then we have been cursed again,” says Yan Shouyi. “And quite badly, as to the feet.” He turns the lid back.', turns: [{ id: 'from', label: '“your aunt in the Dyers’ Street”' }, { id: 'what', label: '“not before the holiday, I count them”' }, { id: 'whom', label: '“for the boy”' }, { id: 'curse', label: '“or it will go badly with you”' }, { id: 'thumb', label: 'Begin at the thumbprint' }] }],
        end: '“It is a jar of sweets,” says Yan Shouyi. He tips it up. There is nothing in it. He holds it upside down for quite some time. “So he did not wait,” he says. “Oh, good.”',
      },
      {
        id: `${CAMP}.whose`, title: 'Whose is it?', land: L, sub: 'Everybody, at once', when: { realm: 2, done: [`${CAMP}.tablet`, `${YONGSHA}.first`] },
        keep: { home: 'a slip that says “received, one horse”', camp: 'a card in thirteen kinds of handwriting', back: 'a pinch of sand from the third pit' },
        use: { home: { is: 'shelf', line: '“Received, one horse, with thanks,” it says, and the date, or her best guess.' }, camp: { is: 'shelf', line: '“Not ours. Do not sort.” They had to practise it on this one first. Two of them have signed with a cross.' }, back: { is: 'shelf', line: 'You have it in a very small bottle. There is one green grain in it.' } },
        asks: ['It has come up out of the third pit: a horse of green bronze on wheels, as long as your hand, and there is a string on it. The string is still there. Somebody pulled this along a street. The gentleman who comes by night would pay a year’s wages for it. Boss Lai has put his scarf over it, and is not saying anything, and thirteen men are looking at you.'],
        parts: [{ is: 'choose', says: 'You know where that street is. It has got its lamps on.', options: [
          { id: 'home', label: 'Take it back to the City Under', says: 'You put it down on the First Street and step back. Wick looks at it, and at his father. Then he takes hold of the string. It squeaks. It goes the whole length of the street, squeaking, and Chu Lan stands in the door with her hand over her mouth.' },
          { id: 'camp', label: 'It stays here, for anybody to look at', says: 'They build a table for it. It takes them all night, and there are thirteen opinions about the cloth. The gentleman comes, and is told that it is not for sale. “What is it for, then?” he says. “For looking at,” says Tiny, and holds up the lamp for him.' },
          { id: 'back', label: 'Put it back where it was', says: 'You lay it on the swept floor, in the corner. Six Fingers lets the sand run in with his own hands. “In a thousand years somebody will find it,” he says. “With a brush. And he will be so pleased.” He pats it flat.' },
        ] }],
      },
    ],
    eyes: [{
      id: `${CAMP}.shards`, place: CAMP, name: 'Old, new, or both',
      says: '“I sell them, so I must know what they are,” says Boss Lai. “Otherwise it would be dishonest.” He pushes something across the table, and looks away, and whistles.',
      answers: [{ id: 'old', label: 'It is old' }, { id: 'tiny', label: 'Tiny made it' }, { id: 'both', label: 'Old, but somebody has helped' }],
      lots: [
        { id: 'tea', right: 'tiny', says: 'It is brown and venerable, and it is brown all over: on the outside, on the inside, and along the broken edge.', why: 'Age gets in from the outside. A break that is as brown as the rest has been in the teapot along with it.' },
        { id: 'root', right: 'old', says: 'There are fine white lines all over it, like hair. You scratch at one. It goes a little way into the clay.', why: 'Those were roots. They lay against it for some hundreds of summers, and there is no kiln that does that.' },
        { id: 'handle', right: 'both', says: 'The jar is worn, thin and cold. The handle is a really beautiful handle. It is as warm as your hand.', why: 'The body is three thousand years old. The handle is from last market. He cannot bear to see one without.' },
        { id: 'signed', right: 'tiny', says: 'It is a lion. There is a date on the bottom, and it says in what year of the dynasty it was made, and that it is very old.', why: 'Nobody has ever written “very old” on a thing that was new. It ought to have made him think.' },
        { id: 'mend', right: 'old', says: 'It has been broken in two and put together again, with small bronze staples. The staples have gone green, and have run a little into the clay.', why: 'It was mended by somebody who still wanted to drink out of it. The green says how long ago.' },
        { id: 'paint', right: 'both', says: 'It is a plain grey dish, very worn. In the middle there is a phoenix, bright red. When you wet your finger, the phoenix comes along.', why: 'The dish was honest for a thousand years. Then somebody thought that it wanted cheering up.' },
        { id: 'thumb', right: 'tiny', says: 'You look inside. All round the wall there are dents, where the potter has pressed. Your whole fist would fit into one of them.', why: 'There is one man in this camp with a thumb like that. He is standing behind you, and is holding his breath.' },
        { id: 'soot', right: 'old', says: 'It is an ugly, lopsided cooking pot. It is black underneath. On one side it is blacker, and there the rim has been worn down in a curve.', why: 'That is ten years on the one stove and with the one spoon. Nobody would forge an ugly pot, with the wear in the right place.' },
        { id: 'sand', right: 'both', says: 'It is full of sand, as it ought to be. It is an old bottle, you would swear to it. The sand is yellow. In the pits here the sand is grey.', why: 'It is a true bottle from somewhere else. They have only filled it up, so that it should have a home.' },
      ],
      ranks: ['Has licked a pot', 'May sort by lamplight', 'Is not invited when the buyer comes'],
      gives: [{ topic: `${CAMP}.fakes` }],
    }],
    topics: [
      { id: `${CAMP}.fakes`, place: CAMP, name: 'How an old pot is told from a new one', says: 'Look at the break and not at the pot. Age comes in from outside, wear sits where the hand was, and nobody forges an ugly one.' },
      { id: `${CAMP}.reading`, place: CAMP, name: 'Where writing in a ring begins', says: 'At the gap where the thumb was. Then to whom, then what, and last of all from whom.' },
    ],
    makers: [{
      id: `${CAMP}.tiny`, place: CAMP, who: 'niu', name: 'By Tiny, last week',
      says: '“As mine?” says Tiny. “You mean, and SAY so?” He has gone red as far as the collar. “You would have to bring the clay. Good clay, for that. I have never made one that was meant to be from me.”',
      done: 'He has wrapped it up in his other shirt. On the bottom there is a mark, very small, right at the edge, where one might overlook it: a large thumb.',
      makes: [
        { what: 'furn_clayLamp', n: 1, uses: [['blue_clay', 1], ['beeswax', 1]], hours: 6 },
        { what: 'furn_clayVase', n: 1, uses: [['blue_clay', 3]], hours: 10 },
        { what: 'medicine_jar', n: 2, uses: [['blue_clay', 3]], hours: 8 },
      ],
    }],
  },

  // ---- 425 and 432. Ninewells Oasis, and the long shadow play
  {
    id: NINE,
    people: {
      shadow: {
        offers: [`${NINE}.sticks`],
        asks: [
          { id: 'king', when: [did(`${YONGSHA}.petition`)], ask: 'Tell him who buried the city', says: '“Nobody did it?” says Shadow Man Bi. He has a whole box for that story, with a king in it, and the king has eyebrows like two axes. He takes him out. He goes over the eyebrows with his thumb until they lie down. “And what does he say, then?” he asks. “‘Granted,’” you say. “All evening?” says Bi. He tries it on the sheet, very low. Then he does not say anything himself for some time.' },
          { id: 'camels', when: [did(`${OASIS}.real`), did(`${FOXES}.word`)], ask: 'Tell him about the twelve camels', says: 'He has always had them fall down one after another, with a drum. “They knelt?” says Bi. “With the packs off? Because they had ARRIVED?” He gets down twelve small camels, and puts them in a row on the sheet, and lets the lamp go down very slowly. “No drum,” says Shadow Man Bi. “There will be people crying, and I shall not have done anything at all.”' },
          { id: 'bench', when: [did(`${DUNE}.price`)], ask: 'Tell him why the water is so dear', says: '“Three times over the dune?” he says. “Every morning? And he nods?” He cuts it out while you are talking: a dune, a yoke, an old man. It is no larger than a thumb. “I shall let him go across behind, during the other plays,” says Bi. “From left to right. I shall not explain it. In the end somebody will ask.”' },
        ],
      },
      cook: { works: [{ is: 'bench', craft: 'cuisine', label: 'Cook beside her for a while', when: [did(`${NINE}.pour`)] }] },
    },
    newPeople: [
      {
        id: 'meng', by: 'sundial', name: 'Outfitter Meng', who: 'He asks where you are going, and when you do not know he sells you nothing.', look: 'merchant', hours: [6, 18], serves: ['trade'], goods: ['hemp_robe', 'bloodvine_jerky', 'steamed_spirit_rice', 'calm_qi_pill', 'furn_lantern', 'bronze_compass'],
        offers: [`${NINE}.pack`], works: [{ is: 'borrow', lender: `${NINE}.kit`, label: 'Borrow something for the sands' }],
        lines: [
          { says: 'Where to? How many days? With whom? What will you do when the one with the water is not there? No, do not tell me. Go and think, and come back.' },
          { when: [did(`${NINE}.pack`)], says: 'You put the water on top. Good. I have a brother-in-law who puts the water at the bottom. I have had to go and fetch him three times.' },
          { when: [did(`${SALT}.across`), days('meng', 3)], says: 'You went over the salt with Zhan? Then you will have seen the donkey. No? Good. That means that he has moved it.' },
        ],
        asks: [{ id: 'jars', when: [knows(`${YONGSHA}.cool`)], ask: 'Ask why he sells jars that drip', says: '“So that it stays cold,” says Outfitter Meng. “Everybody brings them back in the first week. ‘It leaks!’ I say, it is supposed to. ‘Then I shall have none left!’ I say, a cup in a day. And the rest you will be glad of.” You tell him who thought of it first. He has it written over the shelf: “As in the City Under.” He has sold twice as many since.' }],
      },
      {
        id: 'qu', by: 'sundial', name: 'Landlady Qu', who: 'Her house has its door on the north, and its beds on the roof.', look: 'townswoman', serves: ['bed'], offers: [`${NINE}.wells`], works: [{ is: 'rooms', inn: `${NINE}.roof` }],
        lines: [
          { says: 'By day you sleep downstairs, and by night on the roof. If you do it the other way round you will wake up cooked, or frozen. Shoes in the basket. Not that basket, that one is the cat.' },
          { when: [days('qu', 2)], hours: [6, 16], says: 'Not so loud. They are all asleep. You can hear it, from about ten: the whole town breathes in, and then nobody can think of anything to say until four.' },
          { when: [did(`${NINE}.wells`)], says: 'Which of them did you like best? The seventh? Nobody likes the seventh. I shall have to tell my husband. He was born beside it.' },
        ],
      },
      {
        id: 'niece', by: 'sundial', name: 'The bucket girl', who: 'She has nine keys, and wears them round her neck.', look: 'youthFemale', hours: [16, 23],
        lines: [
          { says: 'In the evening each street gets its hour. I open, I count to a thousand, I shut. If anybody talks to me I have to begin again. That is why they are all so polite.' },
          { when: [chose(`${UNDER}.which`, 'nine')], says: 'They are all up by a finger. I have measured. I put it in the book, and I have not told anybody, because they would only argue whose finger it is.' },
          { when: [chose(`${UNDER}.which`, 'third')], says: 'The third is up by a whole hand! The guards and the robbers have asked for the same hour. They say that it is on account of the shade.' },
          { when: [chose(`${UNDER}.which`, 'city')], says: 'There was a hand’s breadth to spare this year, and then there was not. Uncle Kan says that it has gone to some neighbours. We have not got any neighbours.' },
        ],
      },
    ],
    newThings: [
      {
        id: 'wellRow', by: 'sundial', name: 'Nine lids in the square', use: 'Read what is painted on them',
        text: [
          { says: ['Each has a number and a word. “One: for tea. Two: for babies. Three: nobody’s. Four: washing. Five: camels. Six: camels, but not that one. Seven: strange. Eight: the good one. Nine: do not all come at once.”'] },
          { when: [did(`${UNDER}.fall`)], says: ['You kneel down by the ninth, and put your ear to the lid. A long way below somebody goes by, whispering to the water. You give one knock on the iron with your ring. It stops. Then there is one knock back.'] },
        ],
      },
      {
        id: 'cloth', by: 'sundial', name: 'The front row, on the sand', use: 'Sit down with the children', hidden: { until: [event('shadowNight')] }, offers: [`${NINE}.front`],
        text: [
          { says: ['There are cushions, and under each of the cushions there is a child, for it is warmer underneath. They know it all by heart. They have come to see whether he does.'] },
          { when: [did(`${YONGSHA}.petition`)], says: ['There is a new one tonight, “Granted”. The king is quite small. He says only that one word, forty times, and each time a street behind him goes dark. The children do not laugh. When it is over one of them says aloud, “But he could have said no.” An old man at the back says, “Yes.”'] },
          { when: [did(`${OASIS}.real`), did(`${FOXES}.word`)], says: ['“Twelve Camels,” it says on the slate, “without drum.” They come over the sheet in a row, and kneel down, and the light goes lower, and that is all. Nobody gets up. Someone behind you is blowing her nose. A small fox goes across at the very end, and looks back.'] },
        ],
      },
    ],
    tasks: [
      {
        id: `${NINE}.pack`, title: 'What goes in last', land: L, sub: 'Outfitter Meng', gives: { topic: `${NINE}.packing` }, when: { realm: 2, hours: [6, 18] },
        asks: ['He has laid it all out on the counter. “Everybody asks what they should take,” says Outfitter Meng. “Nobody asks in what order. You will want each thing in a hurry, and with sand in your eyes, and it will be under all the others. So what you need last goes in first. The cold comes at night. The storm comes when it likes. Thirst comes all the time.”'],
        parts: [{ is: 'solve', says: 'There is one bag, and four things to go in it. The other two stay here.', right: ['blanket', 'food', 'cloth', 'water'], wrong: 'He tips it out again. “You are standing in a storm,” says Outfitter Meng, “and you are holding a blanket.”', turns: [{ id: 'water', label: 'The skin of water' }, { id: 'blanket', label: 'The blanket, for the night' }, { id: 'chair', label: 'The folding chair' }, { id: 'cloth', label: 'The face cloth, for a storm' }, { id: 'food', label: 'The dates and the dried meat' }, { id: 'parasol', label: 'The parasol' }] }],
        end: 'He picks it up, shakes it, and listens. “Nothing talks,” says Outfitter Meng. He is satisfied. “A bag that rattles is a bag that somebody will leave behind.”',
      },
      {
        id: `${NINE}.wells`, title: 'All nine, one after another', land: L, sub: 'Landlady Qu', gives: { topic: `${NINE}.taste` }, when: { realm: 2, hours: [17, 23] },
        asks: ['“They come here, and say that they have been to Ninewells,” says Landlady Qu, “and then they have drunk out of one! That is as if you had met my family, and it was only Uncle.” She gives you a cup on a string. “A mouthful of each. In between you walk about. And do not make a face at the seventh, it is a small town.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'cup', marks: [
          { id: 'one', says: 'It is soft. It tastes of the inside of a teapot, although there has never been any tea in it.' }, { id: 'two' },
          { id: 'three', says: 'Two men have got up from the edge, on two different sides, and are looking very hard at the sky. It is good water. Nobody will say so.' }, { id: 'four' },
          { id: 'five', says: 'It is the one for camels. It is by far the best. The camels have never let on, and they are all looking at you.' }, { id: 'six' },
          { id: 'seven', says: 'It tastes of iron, and cellar, and a little of violets. A window opens. You smile. The window shuts, satisfied.' }, { id: 'eight', says: 'It is cold right up to the ears. That is the good one, as everybody says. It is the fifth again, but with a roof over it.' }, { id: 'nine' },
        ], spoilt: { face: 'You made a face. Three shutters bang. You walk about for a bit, and look pleasant, and begin again at the first.' } }],
        end: '“Well?” says Landlady Qu. You say that they are all the same water, and that no two of them are alike. She takes back the cup. “That is just what I mean,” she says. “Family.”',
      },
      {
        id: `${NINE}.sticks`, title: 'The camel understands something', land: L, sub: 'Shadow Man Bi', again: true, when: { realm: 2, hours: [18, 24], done: [`${NINE}.tale`] },
        asks: ['“It is all in how far off the lamp is,” says Shadow Man Bi. “Close to the sheet he is small and clear, and he is only a camel. Then you take him back towards the lamp, and he gets large, and soft at the edges. That is when he is thinking. Then the little finger, for the ear. And then nothing! That is the most difficult. You hold still until somebody in front breathes in.”'],
        parts: [{ is: 'solve', says: 'Your hands are the camel. The thumb is not an ear, whatever people say.', right: ['sheet', 'back', 'finger', 'still'], wrong: '“Now it is a goose,” says Shadow Man Bi, with interest. “It has understood something else.”', turns: [{ id: 'finger', label: 'Lift the little finger' }, { id: 'sheet', label: 'Hold it close to the sheet' }, { id: 'shake', label: 'Shake it, so that it looks alive' }, { id: 'still', label: 'Hold still' }, { id: 'back', label: 'Draw it slowly back to the lamp' }] }],
        end: 'There it stands, as high as a house, and it has understood something. You could not say what. Out in the dark somebody breathes in.',
        later: { ends: ['Tonight it understood it a little sooner. “You are getting old,” says Bi. It is praise.', 'A child asks aloud what the camel is thinking. Somebody tells it. It is not what you were thinking.', '“And that with only two hands,” says Shadow Man Bi. He is looking at them as a man looks at somebody else’s horses.'] },
      },
      {
        id: `${NINE}.front`, title: 'What the front row is for', land: L, sub: 'Forty children, on the sand', again: true, when: { realm: 2, hours: [18, 23] },
        asks: ['“You have to help him,” says a girl under a cushion. “He cannot see it from behind. When the robber comes you shout ‘behind you’. When the wind comes you all blow. When she waits at the well you do not do anything, or I shall pinch you. And at the end you say ‘again’.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          { id: 'robber', says: '“BEHIND YOU!” The robber gives such a start that he loses his hat. It was not in the play yesterday. It will be in it from now on.' },
          { id: 'wind', after: 8, says: 'Forty people blow, and you with them. The sheet fills like a sail, and the whole desert leans over.' },
          { id: 'well', after: 12, says: 'She waits. Nobody moves. A camel in the square is about to say something, and thinks better of it.' },
          { id: 'again' },
        ], spoilt: { pinch: 'You coughed, at the well. She pinches hard, for somebody of that size. “From the robber,” calls Shadow Man Bi from behind the sheet, quite calmly.' } }],
        end: '“AGAIN!” The lamp goes out behind the sheet, and is lit again. “Which bit?” calls Bi. All forty of them say another one, and he does them all.',
        later: { ends: ['Tonight he has put you in it. You are a palm tree. You are not bad.', 'The girl has kept you a cushion. It is still warm from somebody.', 'In the middle a real fox runs across in front of the sheet, and has a shadow three times the size of any of his. “I cannot do that,” says Bi afterwards.'] },
      },
    ],
    lenders: [{
      id: `${NINE}.kit`, place: NINE, who: 'meng', name: 'Lent for the sands',
      says: '“I do not sell these,” says Outfitter Meng. “If I sold them, people would keep them at home, on a wall. They have to go out. So you sign, you go, you bring them back, and you tell me what it was like. That is the rent.”',
      late: '“It was to be back by now,” says Outfitter Meng. “I am not angry. I was up on the roof, looking. Twice.”',
      things: [
        { id: `${NINE}.smoked`, name: 'Smoked glasses', days: 12, says: 'Two discs of brown glass from Glasswind, on a strap. With them on it is evening whenever you like. The old couriers wore them, and some of them never took them off again.', back: 'He holds them up, and looks at your fingermarks. “You took them off to look at something,” says Outfitter Meng. “They all do. What was it?”' },
        { id: `${NINE}.shade`, name: 'A shade cloth with four poles', days: 12, says: 'It is as large as a room, and weighs as much as a cat. Under it you can sit at noon with other people, and that is what it is for. By yourself, he says, one does not put it up.', back: 'There is something spilt on one corner. “Tea?” he says. “How many of you were there?” He folds it with the spot on the outside.' },
        { id: `${NINE}.boards`, name: 'Two short boards with straps', days: 12, says: 'You tie them under your feet. You walk like a duck, and the salt carries you, where it would let a man through. They are Saltferry work, and nobody in Saltferry admits to wearing them.', back: 'He runs his thumb along the edges. “White as far as there,” he says. “So you were out as far as the blue. Did you look down?”' },
      ],
    }],
    inns: [{
      id: `${NINE}.roof`, place: NINE, name: 'Down by day, up by night',
      rooms: [
        { id: 'row', name: 'A mat in the row on the roof', price: 1, says: 'There are a good many of you, under one sky. Somebody snores, and somebody tells him, and somebody tells her to be quiet. Then the stars come out, and nobody says anything.' },
        { id: 'corner', name: 'The corner with the wind tower', price: 3, quiet: true, says: 'There is a wet cloth hanging in the shaft. What comes down is as cool as a hand. It was the grandfather who built it. He had it from a book, and had never seen one that worked.' },
      ],
      book: [
        '“Went to bed on the roof. Woke up on the roof. Never been so proud of anything.” (A scholar from the hills)',
        '“The cat was in the shoe basket after all.” (Somebody with one shoe)',
        '“We came for the sights, and slept through them. They tell us that this was the sight.” (Two sisters)',
        '“Heard whispering in the ninth well at midnight. It said, ‘Good night, Kan.’ My name is not Kan. I said good night all the same.”',
        '“The tea is poured from too high up and tastes the better for it.” (A dealer in cups)',
      ],
    }],
    topics: [
      { id: `${NINE}.packing`, place: NINE, name: 'What goes into the bag last', says: 'Water. Before that the cloth, before that the food, and right at the bottom the blanket.' },
      { id: `${NINE}.taste`, place: NINE, name: 'What each of the nine wells tastes of', says: 'They are all the same water. The fifth is the best, and belongs to the camels, and one does not make a face at the seventh.' },
    ],
  },

  // ---- 426. Palm Gate
  {
    id: PALM,
    people: {
      gate: {
        offers: [`${PALM}.book`, `${PALM}.missing`],
        works: [{ is: 'ride', line: `${PALM}.strings`, label: 'Ask who is leaving, and for where' }],
        lines: [{ when: [did(`${PALM}.missing`)], says: 'There is a line in the sand now between the palms and the trough. I have drawn it a little wider. It costs nothing, and some people come in at a slant.' }],
        asks: [{ id: 'red', when: [knows(`${AWNING}.guest`)], ask: 'Cough, and lay your sword to the left', says: 'Gatekeeper Hu Tuo stands up at once. He puts on his good hat. “Under red!” he says to the camels. “Why did nobody say so?” He fetches salt, and shows you where to sit, and it is his own chair. He stands beside it for as long as you are there. You ask him what the road is like. “No, no,” he says. “You have to tell ME.”' }],
      },
    },
    newPeople: [{
      id: 'waiting', by: 'gatePalms', name: 'A woman with two bundles', who: 'One is hers. The other is tied the way a man ties it.', look: 'townswoman', hours: [6, 22],
      lines: [
        { says: 'He went to see to the girths, and I was to go on ahead with the bags. That was the day before yesterday. He is never late. He is very often early, and stands about.' },
        { when: [did(`${PALM}.missing`)], says: 'We are staying on for a bit. He goes in and out between the palms, to get used to it. This morning he did it eight times. The camels have begun to greet him.' },
      ],
    }],
    newThings: [{
      id: 'gateBook', by: 'gatePalms', name: 'The gate book', use: 'Turn back a few pages',
      text: [
        { says: ['The camels have a column each: name, mother, temper, left ear. The people have one column between them. “One with a hat,” it says. “One who sang. Three, damp.”', 'Every so often there is a line in red. “In, not out,” or “Out, not in.” Once: “In twice.”'] },
        { when: [did(`${PALM}.book`)], says: ['There is a page for the last month in your hand. Beside the camels it is quite correct. Beside the people you have written their names. Hu Tuo has gone over it afterwards, and put in after each of them what they were riding on, so that one can tell who is meant.'] },
      ],
    }],
    tasks: [
      {
        id: `${PALM}.book`, title: 'Who is this supposed to be?', land: L, sub: 'Gatekeeper Hu Tuo', again: true, gives: { skill: 'beastTaming' }, when: { realm: 2, hours: [15, 22], done: [`${PALM}.count`] },
        asks: ['Every camel that comes in is written down: whose child it is, and what it is like. This one says nothing, and its driver says that it is called Pearl of the Morning, seven years old, and quiet. “I have got a Pearl in the book,” says Gatekeeper Hu Tuo. “She bites. They change the names, you see, when they want to sell one. A camel can do nothing about that.” He lays the open book on your knees.'],
        parts: [{ is: 'guess', tries: 2, says: 'You go round it once with the lamp. Which of these is it?', wrong: 'Hu Tuo reads the line out to it. It goes on chewing. “She would have been offended by that,” he says. “If it were she.”', among: [
          { id: 'biter', label: '“Pearl. Bites. Mother: also”', tell: 'There is a scar on the driver’s wrist, in a half circle, and he keeps the lamp between himself and the front end.' },
          { id: 'singer', label: '“Drum. Hums before rain. Left ear torn”', tell: 'The left ear has been tied up in a pretty ribbon. Under the ribbon there is rather less ear than one would expect.' },
          { id: 'widow', label: '“Aunt. Will not go last”', tell: 'As soon as another one steps in front of it, it walks round, without any hurry, and stands in front of that one.' },
          { id: 'old', label: '“Judge. Twenty-two. Knows every well”', tell: 'Seven years old, he says. You lift the lip, and there are hardly any teeth there. It looks at you over your hand, very patiently, like somebody who has read the law.' },
          { id: 'swimmer', label: '“Ferry. Born on the salt. Lifts her feet”', tell: 'It walks across the square, and lifts each foot as if it were stepping over a sill. There is no sill.' },
        ] }],
        end: 'You read the true name out. The animal stops chewing. It turns its whole head and looks at you, from quite near, for a long time. “There,” says Hu Tuo. “You see. Nobody had asked.” He writes: “In. As herself.”',
        later: { ends: ['The driver goes red, and pays the proper toll. The camel pays with a look.', '“We were at school together,” says Hu Tuo, of the camel.', 'It is written down. Mother-of-Dates comes over, and they stand with their necks side by side, and catch up.'] },
      },
      {
        id: `${PALM}.missing`, title: 'Out, not in', land: L, sub: 'Gatekeeper Hu Tuo', when: { realm: 2, hours: [16, 21], done: [`${PALM}.count`] },
        asks: ['“Thirty people went by the well at noon,” says Gatekeeper Hu Tuo, “and twenty-nine of them came in here. I count people as well. I do not enjoy it, but I count them.” By the palms there is a woman sitting on two bundles. She has been sitting there for two days, and is not making any fuss. “It is her husband. He cannot have got lost. One can see the palms from the well!”'],
        parts: [
          { is: 'marks', says: 'Go back along the way they came.', inOrder: true, marks: [
            { id: 'trough', says: 'Here they all watered. Thirty pairs of feet, and one of them has stood about a little to one side, so as not to be in anybody’s way.' },
            { id: 'prints', says: 'The others go straight for the palms. This one stops to do up a girth. When he looked up they had gone, and he hurried, and took the shortest way.' },
            { id: 'round', says: 'The shortest way goes round the outside of the left-hand palm. By a yard. Here he stood still. Here he saw what he had done.' },
          ] },
          { is: 'guess', says: 'And then what? You know how they talk here about whoever has gone round the outside.', tries: 2, wrong: 'You look there. A lizard. You go back to the last print, and look at it once more.', among: [
            { id: 'well', label: 'He has gone back to the well', tell: 'His prints lead away again, close beside the first ones. He has trodden in his own steps, backwards, so that it should not be seen.' },
            { id: 'wall', label: 'He is behind the bakery', tell: 'His prints go off along the backs of the houses. By the bakery a cat is sitting, and it is washing itself, and smells of somebody else’s cheese.' },
            { id: 'dune', label: 'He is up on the dune', tell: 'His prints go up the slope. From up there one can see the palms, and the two bundles, and who is sitting on them.' },
          ] },
          { is: 'choose', says: 'There he is, with his hat in his hands. “I came in round the side,” he says. “They will have seen.” They did see. How is he to get in?', options: [
            { id: 'again', label: 'Go out with him, and come in again', says: 'You walk with him as far as the well, and turn round. This time you both go in between the palms, with your chins up. Gatekeeper Hu Tuo reads out his name. It is the first time that he has done that for a person. She stands up, and gives him his bundle.' },
            { id: 'both', label: 'Go in round the outside too', says: 'You take him by the arm and go in by the left of the left-hand palm, slowly, in front of everybody. There is a silence. Then an old camel gets up out of the line, and walks round the outside after you. After that there is nothing left to be said.' },
          ] },
        ],
      },
    ],
    rides: [{
      id: `${PALM}.strings`, place: PALM, name: 'Whoever is going that way', by: 'camel', fare: 1, hours: [5, 20],
      says: '“You do not pay the man,” says Gatekeeper Hu Tuo. “You pay me, and I buy dates, and she gets them.” He looks along the row, and then at you, and then along the row again. He is making a match. “That one,” he says. “She does not like people who talk. You will do each other good.”',
      stops: [
        { place: NINE, name: 'To Ninewells Oasis' },
        { place: POTTERS, name: 'To Potters’ Shade' },
        { place: AWNING, name: 'To the red awning' },
        { place: GREEN, name: 'To Green Edge' },
        { place: GLASS, name: 'To the House of Unpoured Glass', when: [did(`${PALM}.book`)], shut: '“Nobody goes there with a string,” says Hu Tuo. “One would have to go alone, with a camel that knows the way. And I do not give her to people who cannot read.”' },
      ],
      talk: [
        'She walks as if she had thought of it herself.',
        'After an hour you tell her something that you have not told anybody. She lays back one ear.',
        'The road is a row of small stone heaps. Somebody has put a hat on one of them, so that it should not be so alone.',
        'You meet a string coming the other way. The people say good day. The camels say a good deal more than that.',
        'It gets hot, and then it gets so hot that it is funny, and then it is only hot.',
        'She stops at a place where there is nothing. You wait. After some time a gust goes by, as high as a house, just where you would have been.',
      ],
    }],
  },

  // ---- 427. Potters' Shade
  {
    id: POTTERS,
    people: {
      potter: {
        offers: [`${POTTERS}.cart`],
        works: [
          { is: 'craft', craft: 'clay', teaches: true, label: 'Sit down at the second wheel', when: [did(`${POTTERS}.jar`)], says: 'Your own bowl you may make how you like. For a water jar you do it my way. You have got until the shade reaches that stone. After that it dries on the wheel, and so do you.' },
          { is: 'order', maker: `${POTTERS}.shelf`, label: 'Have a jar made', when: [did(`${POTTERS}.jar`)] },
          { is: 'supply', house: `${POTTERS}.clay`, label: 'See what the wheels are short of', when: [did(`${POTTERS}.jar`)] },
        ],
        asks: [
          { id: 'blue', when: [knows('azureFoothills:blueBowlKiln.fire')], ask: 'Talk about the Blue Bowl Kiln', says: '“Up to white?” says Potter Sha Lan. “On purpose? Nothing gets through that any more. No water, no air, nothing.” She shakes her head. “It is a beautiful thing, a bowl like that. It keeps everything.” She stops at straw, she says, and that has reasons. In the end she gives you one of her small jars for them. “They should put it next to one of theirs,” she says, “in the sun. At noon they should feel both.”' },
          { id: 'heat', when: [knows(`${YONGSHA}.cool`)], ask: 'Tell her that it stands in a book', says: '“A commission of eleven?” says Potter Sha Lan. “For that?” You tell her the sentence about the jar that loses a little. She has you say it twice. “My grandmother said it shorter,” she says. “She said, ‘It has to be allowed to sweat.’” But in the afternoon you hear her telling it to the apprentices, and it is the long one, and she says “the Commission”.' },
        ],
      },
    },
    newThings: [
      {
        id: 'drip', by: 'shade', name: 'Forty jars in the wind', use: 'Walk along under them',
        text: [
          { says: ['They hang from one long beam in the strip of shade, and each of them has a dark belly, and from each there falls a drop, now here, now there. Under every one there stands a pot with a melon in it. Nothing is wasted. It is only used twice.'] },
          { when: [{ supplied: `${POTTERS}.clay`, of: 2 }], says: ['There are forty-one. The last hangs a little lower than the others, so that a stranger can reach it without asking. A cup is tied to it. “For whoever brings the clay,” it says on the cup, and there is a drawing, and you are nearly sure that it is of you.'] },
        ],
      },
      { id: 'pitKiln', by: 'shade', name: 'A kiln in the ground', use: 'Hold your hand over it', works: [{ is: 'leave', kind: 'kiln', as: 'pit', label: 'Put a piece of yours in the pit', when: [{ craft: 'clay', rank: 1 }] }], text: [{ says: ['There is no chimney, only a hole with a lid of old shards on it. They burn it with camel dung and thorn, no hotter than straw. Anybody who wants to may put something in at the edge. You have to scratch a mark on it. The marks are mostly camels.'] }] },
    ],
    changed: [{ id: 'fortyFirst', when: [{ supplied: `${POTTERS}.clay`, of: 2 }], model: 'goodsJars', by: 'drip' }],
    tasks: [{
      id: `${POTTERS}.cart`, title: 'Eleven jars, and they are full', land: L, sub: 'Potter Sha Lan', again: true, order: {}, when: { realm: 2, hours: [5, 11], done: [`${POTTERS}.jar`] },
      asks: ['“They go to Ninewells, for the inn,” says Potter Sha Lan. “And they go full! An empty one knocks against its neighbour, and then I have two halves. A full one sits still, and thinks of its weight. Walk in the shade where there is any. And if one of them stops sweating, turn it round, it has gone to sleep on that side.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'jar', marks: [{ id: 'wall', says: 'You come out of the shade, and it is as if somebody had opened an oven to ask you something.' }, { id: 'halfway', says: 'Half way. All eleven are dark and wet. You put your forehead against the fourth. Nobody has told you not to.' }, { id: 'ninewells' }], spoilt: { knocked: 'Clack. Two halves. She has heard it, as far away as that. She has another one ready, and says nothing, very clearly. From the wall again.' } }],
      end: 'Landlady Qu knocks on each of them with one knuckle, and listens. She keeps the last one back for herself, holds it in both arms, and shuts her eyes. “I shall be with you in a moment,” she says.',
      later: { asks: ['“Eleven, full, for Ninewells,” says Potter Sha Lan. “It was a hot week. They have been putting their feet in the last ones.”'], ends: ['One of them has a lizard on it. It came the whole way. It has never been so comfortable.', '“That one was meant to be for the guests,” says Landlady Qu, and carries it into her bedroom.', 'They are all sweating. So are you. It suits them better.'] },
    }],
    makers: [{
      id: `${POTTERS}.shelf`, place: POTTERS, who: 'potter', name: 'Jars that sweat, and jars that do not',
      says: '“For water, for wine, for medicine?” says Potter Sha Lan. “They all want something different. Water wants to lose a little. Wine must not lose anything. And medicine must not know that there is anything outside at all. Bring me the clay for it. Mine is spoken for.”',
      done: 'It stands in the shade with your name on it, in chalk. She pours a cup of water in, waits, and wipes the outside with her thumb. “Right,” she says, whichever it was.',
      makes: [
        { what: 'wine_jar', n: 1, uses: [['blue_clay', 3], ['forge_ash', 1]], hours: 12 },
        { what: 'medicine_jar', n: 2, uses: [['blue_clay', 4]], hours: 10 },
        { what: 'furn_clayCups', n: 1, uses: [['blue_clay', 2]], hours: 6 },
        { what: 'spirit_clay_jar', n: 1, uses: [['spirit_clay', 2]], hours: 24, bond: 1 },
      ],
    }],
    supplies: [{
      id: `${POTTERS}.clay`, place: POTTERS, name: 'What the wheels are short of',
      says: 'There are eleven wheels along the wall, and whoever sits at them moves up with the shade. “We have got sand,” says Potter Sha Lan. “We have got a great deal of sand. If somebody could bring us something else, that would be nice.”',
      wants: [
        { goods: [['blue_clay', 10]], says: 'Ours is brown and full of opinions. A little of the blue from Willowmere, kneaded in, and it does what one says.' },
        { goods: [['forge_ash', 8]], says: 'Ash. That is what makes the holes. It goes in, and in the fire it goes away again, and leaves its place to the water.' },
        { goods: [['beast_manure', 10]], says: 'For the pit. Do not make that face. It burns slowly, it burns evenly, and it does not talk.' },
        { goods: [['furn_caneBasket', 3]], says: 'Baskets to carry them in. The last ones were eaten. One has to know the camel.' },
      ],
      ranks: ['Brings something other than sand', 'Has a cup tied to a jar', 'Moves up with the shade'],
      thanks: ['“Not there, that is wet. There,” says Potter Sha Lan. She has already got both hands in it.', 'The apprentices have made room for you in the strip. It is the best place, right in the corner, where the wind comes round.', 'All eleven wheels stop for a moment. Then they go on. In Potters’ Shade that is a speech.'],
    }],
  },

  // ---- 428. Glasswind
  {
    id: WIND,
    people: {
      sifter: {
        offers: [`${WIND}.dusk`, `${WIND}.cart`],
        works: [{ is: 'raw', raw: 'glassSand' }, { is: 'judge', eye: `${WIND}.sand`, label: 'Grade sand with him', when: [did(`${WIND}.listen`)] }],
        asks: [{ id: 'pane', when: [{ made: 'glass.pane' }], ask: 'Show him what became of his sand', says: 'You hold up the pane. Sand Sifter Sai does not look at it. He puts his ear against it. He goes quite red. “It is the ninth day’s,” he says. “From the hollow. I was not even sure that I would keep it.” He taps it with one fingernail, and it answers, and he has to go and stand by the window with no house for a while.' }],
        lines: [{ when: [did(`${WIND}.cart`)], says: 'They looked THROUGH it? All of them? And said nothing? My master says that this is the highest thing they say. He had to sit down. He has been sending there for thirty years.' }],
      },
    },
    newThings: [{
      id: 'heaps', by: 'pane', name: 'Five heaps under five cloths', use: 'Lift the corners',
      text: [
        { says: ['“WINDOWS,” it says on the first of the cloths, “BOTTLES,” on the second, “LENSES. DO NOT BREATHE,” on the third, and on the fourth, “FOR THE HOUSE.” On the fifth it says, “I DO NOT KNOW. SAI.”'] },
        { when: [{ eye: `${WIND}.sand`, of: 2 }], says: ['The fifth heap has got quite small. The cloth over it says, “I DO NOT KNOW. ASK THEM.” That is you.'] },
      ],
    }],
    tasks: [
      {
        id: `${WIND}.dusk`, title: 'Sand that has just come in', land: L, sub: 'Sand Sifter Sai', again: true, pay: { itemId: 'refining_stone' }, when: { realm: 2, hours: [16, 21], done: [`${WIND}.listen`] },
        asks: ['“The best comes in the evening,” says Sand Sifter Sai. “The wind drops, and it has to put down what it is carrying. The heavy things first, right by the ridge. That is no good. Then the middling. And the finest it holds on to until the very end, and lets go of it in the hollow, when it thinks that nobody is looking. You must have your cloth down before that, and be gone.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'cloth', marks: [
          { id: 'ridge', says: 'It rattles down like peas. You go on. One learns to leave a thing lying.' },
          { id: 'middle', says: 'It rustles. Bottles, thinks something in you. You have been here too long.' },
          { id: 'hollow', says: 'You lay the cloth in the hollow, with a stone on each corner, and go away on tiptoe. Nobody could say why on tiptoe.' },
          { id: 'fold', after: 20, says: 'You fold it up, corner over corner. It is hardly a handful, and it runs like water, and makes no sound at all.' },
          { id: 'home' },
        ], spoilt: { trodden: 'You trod on the cloth. Now it has got you in it as well. Sai holds it up to his ear and hands it back. “That says ‘shoe’,” he says. Tomorrow’s wind is another wind, but tonight’s is not over yet. Again.' } }],
        end: 'Sai pours it through his fingers. For a moment it hangs there, and you see the lamp through it. Then he remembers to breathe, and a good third of it is gone.',
        later: { ends: ['It has picked up a little red tonight. That is from the kiln country. “For the bottles,” says Sai. “They like to have come from somewhere.”', 'There is a moth in the cloth. It has been polished on one side.', 'He weighs it. He does not say what it weighs. He writes it on his arm.'] },
      },
      {
        id: `${WIND}.cart`, title: 'The fourth heap', land: L, sub: 'Sand Sifter Sai', again: true, order: {}, when: { realm: 2, hours: [6, 16], done: [`${WIND}.dusk`] },
        asks: ['“This goes to the House of Unpoured Glass,” says Sand Sifter Sai. He says it as others say “to the capital”. “They put it in the pot, a spoonful each night. It has to be so clean that they cannot tell afterwards where the old stops and the new begins. If they can tell, they send it back. They are very nice about it. My master was ill for a week.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'jar', marks: [{ id: 'pane', says: 'You go by the window with no house. For the length of a step you are in better order than you really are.' }, { id: 'ridge', says: 'It is windy up here. You put your hand over the lid, and you could swear that something in there is listening.' }, { id: 'glassHouse' }], spoilt: { opened: 'You only wanted to see. So did the wind. Sai fills it up again from the fourth heap, and holds the lid on with his chin while he ties it. From the window again.' } }],
        end: 'The Abbot lets it run into the pot. Eleven monks bend over it, and look for the place, for a long time. Nobody says anything. One of them brings you a dumpling.',
        later: { ends: ['They look for the place, and do not find it. Brother Man says that this is what comes of not eating.', '“We had been hoping for a little something wrong with it,” says Brother Chengzi in your ear. “Next time, perhaps.”', 'The Abbot thanks you. He is facing slightly past you. There is a pillar there, he tells you later, and it is very clear.'] },
      },
    ],
    eyes: [{
      id: `${WIND}.sand`, place: WIND, name: 'What this sand will be', skill: 'mining',
      says: 'He puts a pinch in your hand, and one under your ear, so to speak, and holds the lamp from behind. “Do not think about what it looks like,” says Sand Sifter Sai. “Think of what it would look like if you could not see it any more.”',
      answers: [{ id: 'window', label: 'Windows' }, { id: 'bottle', label: 'Bottles' }, { id: 'lens', label: 'Lenses' }, { id: 'none', label: 'It will never be glass' }],
      lots: [
        { id: 'grey', right: 'window', says: 'It is a pale grey, and even, and it rustles all on one note. Between the fingers there is not one grain that you would know again.', why: 'Even, and nobody pushes to the front. That is what a pane is, sixty thousand of them agreeing.' },
        { id: 'green', right: 'bottle', says: 'It is clean, and it rustles nicely. But if you hold the lamp behind it, there is a breath of green in it, like water in a ditch.', why: 'That is iron. A window would make you feel ill. In a bottle nobody has ever minded.' },
        { id: 'silent', right: 'lens', says: 'You tip your hand, and it is gone, and you had not heard anything. Only on the lines of your palm there is a little left, and it shines.', why: 'What makes no sound at all is all of one size, and very small. There are perhaps two jars of it in a year.' },
        { id: 'fizz', right: 'none', says: 'It is as white as flour. Sai lets fall one drop of vinegar on it. It hisses, and stands up, and is offended.', why: 'That was shells. It burns to lime. One can build a wall with it, but one cannot look through.' },
        { id: 'salt', right: 'none', says: 'It is beautiful. All the grains are square and as clear as water. You put out your tongue.', why: 'Salt. Everybody is taken in by it, once. It is Saltferry’s idea of a joke.' },
        { id: 'red', right: 'bottle', says: 'There is one red grain to every hundred white ones. You pick out ten of them. There are still just as many.', why: 'You will never get that out. It turns brown in the fire, and brown bottles keep the light off the medicine.' },
        { id: 'round', right: 'window', says: 'All the grains are round, and a bit dull, like people who have come a long way together. When you press them they give, and close up again.', why: 'The wind has rounded them. They melt quietly and lie down flat. Sharp ones make bubbles.' },
        { id: 'light', right: 'lens', says: 'He scatters a pinch over a printed page. You can read every letter through it. They are a very little larger than they were.', why: 'If it does that before it has been melted, one should not breathe on it, and should send for Brother Chengzi.' },
        { id: 'wet', right: 'none', says: 'It clings together. When it has dried on your hand it cracks, and curls up at the edges like old paint.', why: 'That is not sand, that is mud that has heard of sand. Send it to Potters’ Shade, they will be delighted.' },
      ],
      ranks: ['Has a sieve', 'Is asked about the fifth heap', 'Hears it before he does'],
      gives: [{ skill: 'mining' }, { topic: `${WIND}.sorts` }],
    }],
    topics: [{ id: `${WIND}.sorts`, place: WIND, name: 'What sand will be', says: 'Even sand for windows, green for bottles, and what makes no sound at all for lenses. If it hisses, build a wall with it.' }],
  },

  // ---- 429. Saltferry
  {
    id: SALT,
    people: {
      ferry: {
        offers: [`${SALT}.pole`],
        works: [{ is: 'ride', line: `${SALT}.raft`, label: 'Have yourself taken across', when: [did(`${SALT}.across`)] }],
        asks: [
          { id: 'keel', when: [knows('leviathanCoast:shipOnTheHill.keels')], ask: 'Look at how the raft is put together', says: 'You lie down on your back underneath. There is not one nail in it. “Mortised,” you say. “Like the old ships. So that one can take it apart again.” Ferryman Zhan gets down on the salt beside you, and looks at it for the first time in his life from there. “So they were not sure,” he says. “My people. When it dried up. They thought, one had better be able to turn it back into a boat.”' },
          { id: 'boards', when: [{ lent: `${NINE}.boards` }], ask: 'Show him the boards under your feet', says: '“Where did you get THOSE?” says Ferryman Zhan. He looks to see whether anybody is watching. “They are for children. We all had them. One is not seen in them once one has a pole.” He walks round you. He asks whether he might, just for a moment. You stand by the raft and look the other way, and somewhere out on the white an old man is going round in circles like a duck.' },
          { id: 'line', when: [did(`${UNDER}.which`)], ask: 'Ask whether the brine is still rising', says: '“By another half finger,” says Ferryman Zhan. He shows you the step. “They say in Ninewells that the water is going somewhere new this year. Everything comes from somewhere.” He has got out a brush, and a pot of tar. “I am only doing the lowest board,” he says. “It is not that I believe it.”' },
        ],
      },
    },
    newThings: [{
      id: 'slip', by: 'raft', name: 'The slate on the jetty', use: 'Read the salt report', works: [{ is: 'records', courses: [`${SALT}.pole`], label: 'See how far you have got', when: [did(`${SALT}.pole`)] }],
      text: [
        { says: ['“HARD as far as the third post. THIN by the donkey. BLUE beyond that, and moving. NOBODY after ten in the morning, it goes soft like a biscuit. NOBODY alone. NOBODY with a goat.”', 'Every line has been written by somebody who had found out.'] },
        { when: [{ season: 'spring' }], says: ['“SPRING. Ferry goes from the fifth step. The fourth is wet.” Somebody has underlined “wet”, twice, and after it somebody else has drawn a very small fish, with a question mark.'] },
      ],
    }],
    tasks: [{
      id: `${SALT}.pole`, title: 'You take the pole', land: L, sub: 'Ferryman Zhan', again: true, when: { realm: 2, hours: [4, 9], done: [`${SALT}.across`] },
      asks: ['“I sit in front today,” says Ferryman Zhan, and does so, and folds his hands. “You set it down. You listen. You lean on it, but not before you have listened. There are nine posts out there. When it breaks, you throw yourself flat, and I pull. Everybody breaks through somewhere. My father got as far as the seventh, and he had me with him.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'pole', marks: [
        { id: 'post1', says: 'Tock. As good as a street.' }, { id: 'post2' }, { id: 'post3', says: 'Tock. The last one that anybody would swear to.' }, { id: 'post4', says: 'It says something, but with its mouth full. You go left. In front of you a back relaxes.' }, { id: 'post5' },
        { id: 'post6', says: 'On the right it is blue, and there is a shape down there with long ears. You both take off your hats.' }, { id: 'post7', says: 'The seventh. He puts his hand on the post as you go by.' }, { id: 'post8' }, { id: 'post9' },
      ], spoilt: { through: 'It goes through. You are lying flat before you know that you have thrown yourself, and he has got you by the belt. The pole stands up straight in the blue, and is slowly getting shorter. “Good,” says Ferryman Zhan. “You listened too late, but you fell very well.”' } }],
      course: { by: 'marks', hand: 'steady', tiers: [{ name: 'As far as anybody swears to', marks: 3 }, { name: 'Past the donkey', marks: 6 }, { name: 'As far as his father', marks: 7, gives: { item: 'boat_lantern' } }, { name: 'All the way over', marks: 9 }] },
      end: 'You bring her in alongside the other jetty, and she does not even bump. He stays sitting there with his back to you. “From in front,” says Ferryman Zhan, “one sees much more.” He has been standing behind for forty years.',
    }],
    rides: [{
      id: `${SALT}.raft`, place: SALT, name: 'The salt raft', by: 'raft', fare: 1, hours: [4, 10],
      says: '“Life belt?” says Ferryman Zhan. He asks it of everybody. If you say yes he is delighted, and has to go and look for the second one. He pushes off, and it hisses, and the jetty gets smaller, as if one were really leaving.',
      stops: [
        { place: CELLAR, name: 'Over to the stairs of the Cool Cellar' },
        { place: CAMP, name: 'Over to the Diggers’ Camp' },
        { place: DUNE, name: 'The long way, to the Dune That Runs', when: [tier(`${SALT}.pole`, 2)], shut: '“That goes by the donkey,” says Ferryman Zhan. “I do not take anybody by there who would scream. Learn the pole for a bit first.”' },
      ],
      talk: [
        'It is so white that you can see the inside of your own eyes.',
        'He sings out the depth, out of habit. “None,” he sings. “None. None. A little. None.”',
        'You see yourself from underneath, quite blue, going along with you.',
        'Far out there is another raft, the other way up. It is yours, says Zhan. It is only the heat. He waves to it all the same.',
        '“Feet up!” Something under the salt clears its throat.',
        'A gull is standing out here. It is a very long way from the sea, and has the air of having been told to wait.',
      ],
    }],
  },

  // ---- 430. Green Edge
  {
    id: GREEN,
    people: {
      judge: {
        offers: [`${GREEN}.bowl`, `${GREEN}.tenth`],
        lines: [
          { when: [chose(`${GREEN}.tenth`, 'turns')], says: 'They have sent me a bowl from Ninewells. It has a hole in it. It is a smaller hole than ours. We shall have to talk about that.' },
          { when: [chose(`${GREEN}.tenth`, 'night')], says: 'I sit out here at night now, with the bowl. One hears it come, in the dark. I had not known that beans make a noise.' },
          { when: [chose(`${GREEN}.tenth`, 'keep')], says: 'They are not speaking to us, in Ninewells. We are green right up to the edge. I look at it, and it is very green.' },
        ],
      },
    },
    newThings: [
      {
        id: 'waterBoard', by: 'edge', name: 'The board with the pegs', use: 'See whose turn it is',
        text: [
          { says: ['There are eleven fields, and eleven pegs, and one small red bowl on a hook that goes from peg to peg. By each peg there is a sign for what grows there. Whoever has the bowl may open his board. Whoever opens his board without the bowl has to eat supper with the judge.'] },
          { when: [chose(`${GREEN}.tenth`, 'turns')], says: ['There are twelve pegs. The twelfth is a little to one side, and has nine small dots over it. Every eleventh day the bowl hangs there, and nobody in Green Edge opens anything. The beans are a finger shorter this year. They are all still standing.'] },
          { when: [chose(`${GREEN}.tenth`, 'night')], says: ['Beside each of the pegs there is a second one, painted black. By day nobody has the bowl now. It goes round at night, when the sun cannot get at it, and what used to go up into the sky goes down to Ninewells. The whole village has rings under its eyes.'] },
          { when: [chose(`${GREEN}.tenth`, 'keep')], says: ['Eleven fields, eleven pegs. It has all stayed as it was. The furrow has gone out by a step, into the sand, and there are melons on it. Somebody has put up a new board on the side towards Ninewells. It is quite high. Nobody has said what it is for.'] },
        ],
      },
      {
        id: 'corner', by: 'edge', name: 'A corner that nobody has asked for', use: 'Kneel down and feel the earth', hidden: { until: [did(`${GREEN}.turn`)] }, works: [{ is: 'grow', as: 'corner', crops: ['spiritRice', 'spiritGrass', 'jadeGinseng'], label: 'See to your corner' }],
        text: [{ says: ['It is six steps by four, just inside the last furrow. “That one is always the first to go,” Water Judge Kou has said. “If you want it, then it will at least have somebody to be sorry about it.” When the bowl goes round there is a thumb’s breadth left at the end, and that comes here.'] }],
      },
    ],
    changed: [
      { id: 'furrowOut', when: [chose(`${GREEN}.tenth`, 'keep')], model: 'turnedEarth', by: 'edge' },
      { id: 'twelfthPeg', when: [chose(`${GREEN}.tenth`, 'turns')], model: 'markBand', by: 'waterBoard' },
      { id: 'nightLamps', when: [chose(`${GREEN}.tenth`, 'night')], model: 'postLanternCream', by: 'waterBoard' },
    ],
    tasks: [
      {
        id: `${GREEN}.bowl`, title: 'Who cannot wait until tomorrow?', land: L, sub: 'Water Judge Kou', again: true, gives: { skill: 'farming' }, when: { realm: 2, hours: [5, 10], done: [`${GREEN}.turn`] },
        asks: ['“The order is the order,” says Water Judge Kou. “But every morning one of them comes first, and that is not in the order, that I decide. They all say that it is they. So I go and ask the field.” She gives you the red bowl. She has a blister on her heel, and it is a long way round.'],
        parts: [{ is: 'guess', tries: 2, says: 'You go along the furrow before the sun is high. Five of them are standing by their boards already.', wrong: 'The bowl gurgles and goes under. The field drinks it politely, as one drinks at a neighbour’s. The judge has been watching. “It would have got through till tomorrow,” she says.', among: [
          { id: 'beans', label: 'Old Tao’s beans', tell: 'At this hour everything is standing up straight, after the night. Old Tao’s beans have not stood up. They have had the whole night for it.' },
          { id: 'melons', label: 'The widow’s melons', tell: 'You knock on a melon in each row. They say “tunk”. The widow’s say “tonk”, and there is a fine crack in the ground round every one.' },
          { id: 'onions', label: 'The brothers’ onions', tell: 'The brothers’ onions have tips as brown as tobacco. They have both noticed, and each of them is waiting for the other to say it.' },
          { id: 'flax', label: 'The flax by the wall', tell: 'You push your finger into the earth, up to the second joint, in every field. By the wall it comes out as clean as from a sugar bowl.' },
          { id: 'cress', label: 'The schoolmaster’s cress', tell: 'There are ants on all the boards, going up and down. From the schoolmaster’s they are moving out. They have the eggs with them.' },
        ] }],
        end: 'You hang the bowl on that peg. The other four grumble, all in one voice, and it does them good. Behind the board the water comes along the ditch with a leaf in front of it, like somebody who has been sent for.',
        later: { ends: ['“Why them?” says everybody. “Go and look,” you say. They go and look. That is new.', 'The leaf in front of the water is the same one as yesterday, says a child. It has been keeping an eye on it.', 'Water Judge Kou nods, from the wall. Then she goes and has a word with the field that thought it was its turn.'] },
      },
      {
        id: `${GREEN}.tenth`, title: 'What Ninewells wants', land: L, sub: 'Water Judge Kou', when: { realm: 2, hours: [6, 18], done: [`${GREEN}.bowl`, `${UNDER}.fall`] },
        asks: ['A letter has come from Ninewells, with nine seals on it. The channel runs under Green Edge first, and then on to them, and they have done some sums. They want a turn. “They drink it,” says Water Judge Kou, “and we eat it. And they pay us for the beans with what they have saved on the water.” She pushes the letter over to you. “You have been down there. I have only ever seen it come out.”'],
        parts: [
          { is: 'marks', says: 'Go and look at where it goes.', inOrder: true, marks: [
            { id: 'ditch', says: 'It comes in by the wall as broad as your two hands. You go along beside it. At the end of the last furrow it is as broad as one.' },
            { id: 'noon', says: 'At noon the whole ditch steams, very faintly. So there is somebody drinking here who has not got a peg.' },
          ] },
          { is: 'choose', says: 'She has laid the bowl on the letter, so that it should not blow away. What is to be the answer?', options: [
            { id: 'turns', label: 'Give Ninewells the twelfth peg', says: '“One day in twelve,” says the judge. There is a great noise in the village. Then Old Tao says that his sister lives there, by the seventh well, and nobody has got anything to say against Old Tao’s sister.' },
            { id: 'night', label: 'Water at night, and send them the rest', says: 'They look at you. “Then who is to sleep?” says the widow. But they try it. In the first week the ditch runs over at the bottom end, and nobody knows what that is, and they all stand round it with lamps and look.' },
            { id: 'keep', label: 'Say no. The fields come first', says: '“As you say,” says Water Judge Kou. She writes it herself, and it is only one word long. The melons are the finest for years. That autumn two carts fewer come out from Ninewells to buy them.' },
          ] },
        ],
      },
    ],
  },
];
