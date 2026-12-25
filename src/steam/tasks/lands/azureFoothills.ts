// What is done at the new places of the Azure Cloud Foothills beyond the first drafts (../drafts.ts, which count as this land's
// own). The owner said yes to them on 25 December 2026 (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). Who and what stands there is
// spots/lands/azureFoothills.ts.
import type { Mark, Task } from '../types';

const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const L = 'azureFoothills';
const PEAK = `${L}:eighthPeaksFooting`, PINE = `${L}:coldPineHollow`, KETTLE = `${L}:halfwayKettle`, KILN = `${L}:blueBowlKiln`, BONE = `${L}:witheredBoneGate`, BEES = `${L}:yusBeeCliff`;

export const AZURE_FOOTHILLS_TASKS: Task[] = [
  // ---- The Eighth Peak's Footing
  {
    id: `${PEAK}.line`, title: 'The line that was cut out', land: L, when: { done: [`${PEAK}.stories`] },
    keep: 'a rubbing of half a sentence', use: { is: 'show', to: `${PEAK}.tao`, says: 'He holds it to the light of the stove, and turns it over, and turns it back. “That is a whole sentence,” he says. “It only stops badly.” He folds it along your folds and gives it back.' },
    asks: ['“Look at it as long as you like,” says the librarian, and rolls out the sect’s roll of names. There is a slot in the paper where one line was. “Everybody looks at the hole,” he says. “Nobody has ever asked me what it was lying on.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('roll', 'The cut is as straight as a ruler, and it does not go one hair too far at either end. Whoever did this was not angry.'),
      at('page', 'The sheet underneath has never been written on. All the same, your thumb does not find it quite smooth.'),
      { id: 'charcoal', after: 12, says: 'You go over it with charcoal, lightly, as children do with coins. White strokes come up out of the black: “…given to the keeping of”.' },
    ] }],
    end: 'That is where the paper ends. The librarian reads it over your shoulder. “And I have been sitting on that,” he says, and looks at his chair.',
  },
  {
    id: `${PEAK}.awake`, title: 'Nine of them are only posts', land: L, when: { realm: 2 },
    asks: ['You had taken it for the wind. But there is no wind, and it goes on: a hum so low that you hear it with your teeth. It comes from the ring of posts. It does not come from all of them.'],
    parts: [{ is: 'marks', says: 'Lay your forehead against the ones that hum. There are three.', marks: [
      at('post2', 'This one. It feels like a cat that has not decided about you.'),
      at('post7', 'This one as well. The grass has not grown up it, and a ring of small stones has walked in towards its foot.'),
      at('post11', 'And this. It stops while you are touching it, and goes on when you take your hand away.'),
    ], spoilt: { asleep: 'That one is a post. Somebody going by has seen you with your ear to it. Begin again when they have gone.' } }],
    end: 'You sit down in the middle, where the three of them meet. For the space of a breath you have the feeling of being indoors.',
  },
  {
    id: `${PEAK}.ring`, title: 'Turn the ring', land: L, when: { realm: 3, done: [`${PEAK}.awake`, `${PEAK}.stories`] }, gives: { skill: 'formations' },
    asks: ['A post that hums can be turned, with both arms and some bad language. There are three stories and three posts, and the night guard has thought about it. “It will go by who gets up first,” he says. “Everything in a sect goes by who gets up first.”'],
    parts: [{ is: 'solve', says: '“The sweeper wants the steps to himself, before anybody’s feet. But he will not lift a broom until he has had his rice. As for the librarian, he has never seen the sun come up, and does not believe in it.”', right: ['cook', 'sweeper', 'librarian'], wrong: 'The post turns back by itself, gently, as you would take a cup away from a child. Begin again.', turns: [
      { id: 'librarian', label: 'The librarian’s: it was given away' }, { id: 'sweeper', label: 'The sweeper’s: it sank' }, { id: 'cook', label: 'The cook’s: we are what moved' },
    ] }],
    end: 'Where there was only sky there is an edge. Then a long slope, and one pine on it, leaning. It stands there as a window does on your eyes when you have looked away from it. Then your arms give out.',
  },
  {
    id: `${PEAK}.inside`, title: 'As long as you can hold it', land: L, when: { realm: 3, done: [`${PEAK}.ring`] },
    givesBy: { ward: { art: 'cat_formation_fourCornersSpiritWard' }, spear: { art: 'cat_qiang_gatekeepersSixThrusts' }, pond: { art: 'cat_soul_stillPondMeditation' } },
    asks: ['With the ring turned there is a door beside the last of the wet footprints. It stays for as long as you can hold the ring in your head and walk at the same time, which is not long.'],
    parts: [
      { is: 'marks', says: 'Go in as far as the first room.', inOrder: true, within: 90, marks: [{ id: 'door' }, at('hall', 'A long hall. The lamps have just been put out. All of them are still smoking, straight up.'), at('mat', 'Forty mats in rows, and one a little crooked. You straighten it before you know that you have.')] },
      { is: 'marks', nextDay: true, says: 'Hold it longer. There is a second door behind the hall.', inOrder: true, within: 90, marks: [{ id: 'door' }, { id: 'hall' }, at('kitchen', 'The kitchen is warm. A ladle has been left in the pot. By the stove there is a list: rice, salt, lamp oil, “ask about the beans”.')] },
      { is: 'marks', nextDay: true, says: 'And the third.', inOrder: true, within: 90, marks: [{ id: 'door' }, { id: 'hall' }, { id: 'kitchen' }, at('wall', 'A wall of names, cut one under the other, in every hand there is. At the very bottom one place has been smoothed and left. There is a chisel on the floor.')] },
      { is: 'choose', nextDay: true, says: 'Your name is on the wall. On the way out there is a bookshelf, and time for one hand. It is the lowest shelf, the one for new disciples.', options: [
        { id: 'ward', label: 'Four Corners Spirit Ward', says: 'On the first page somebody has written, “Do it wrong once, on purpose, so that you know what that looks like.”' },
        { id: 'spear', label: 'Gatekeeper’s Six Thrusts', says: 'There is a pressed leaf at the fourth thrust. Everybody stops at the fourth thrust.' },
        { id: 'pond', label: 'Still Pond Meditation', says: 'It has been borrowed more often than any other, and somebody has drawn a frog on the back.' },
      ] },
    ],
    end: 'You are standing on the grass with a book. Your sleeve smells of lamp smoke until the evening.',
  },
  {
    id: `${PEAK}.version`, title: 'As the night guard tells it', land: L, again: true, when: { hours: [21, 5], done: [`${PEAK}.stories`] },
    asks: ['He has asked to hear your story back, to see whether he has it right. He does not have it right. He tells it better than you did, and every night there is one thing in it that you never said.'],
    parts: [{ is: 'guess', says: 'What has he put in tonight?', tries: 2, wrong: '“No,” he says, “that was in it yesterday. You told me that yourself.”', among: [
      { id: 'rain', label: 'Rain', tell: 'At the good part he turns up his collar.' },
      { id: 'goat', label: 'A goat', tell: 'As he talks he goes round something on the grass, and keeps his sleeve out of its reach.' },
      { id: 'sister', label: 'A sister', tell: 'He does the sweeper’s voice, and then he does it again, a good deal higher and more sensible.' },
      { id: 'tall', label: 'You, but taller', tell: 'He holds out his hand to show how somebody stood there, and has to go up on his toes.' },
      { id: 'bell', label: 'A bell', tell: 'He stops in the middle of a word, with one finger up, and counts to six.' },
    ] }],
    end: '“And then?” you say. He looks at the stove. “I have not decided,” he says. “Come tomorrow.”',
  },

  // ---- Cold Pine Hollow
  {
    id: `${PINE}.tray`, title: 'Something wrong with one of them', land: L, again: true, gives: { skill: 'mining' }, when: { hours: [7, 18] },
    asks: ['Tang Suhe has put five pieces of jade on the tray. “Four are sold,” she says. “The fifth would have been, but I looked at it.” She holds up the lamp for you and does not say which.'],
    parts: [{ is: 'guess', says: 'Which one is flawed?', tries: 2, wrong: '“There is nothing wrong with that one,” she says. “It must be a hard thing, to look at something perfect and feel like that.”', among: [
      { id: 'leaf', label: 'The leaf', tell: 'There is a crack in one of them as fine as a hair. You see it because the light goes all the way through.' },
      { id: 'button', label: 'The button', tell: 'One has been dyed. The green has collected round two small holes.' },
      { id: 'ring', label: 'The ring', tell: 'One is two pieces and some very good glue. You go along the edge until you are back where you began, and there is the seam.' },
      { id: 'toad', label: 'The toad', tell: 'Somebody has carved round a stain. Nothing has that many warts by accident.' },
      { id: 'bead', label: 'The bead', tell: 'She taps the tray. One of them rolls a little, and always stops with the same side down.' },
    ] }],
    end: 'She drops it on the path outside. “It is the prettiest path in these hills,” she says, “and there is something wrong with every stone in it.”',
    later: { asks: ['Five pieces of jade on the tray, and she has been over them already. “Four,” says Tang Suhe, and holds up the lamp.'], ends: [
      'She drops it on the path outside, and treads it in with her heel.',
      '“I bought that one myself,” she says. “In the rain. From somebody with a nice face.” She puts the nice face down in her book.',
      'She turns it over once more and puts it in her own pocket. “That one I like,” she says. “Do not tell anybody that I like one.”',
    ] },
  },
  {
    id: `${PINE}.cuts`, title: 'A bead, a plate, a pendant', land: L, gives: { skill: 'forging' }, when: { hours: [7, 18], done: [`${PINE}.needles`] },
    keep: 'a jade pendant of your own cutting', use: { is: 'show', to: `${KILN}.guang`, says: 'He runs his thumb round it once. “There is a slip here, on the left,” he says. “Leave it in. Somebody was breathing.”' },
    asks: ['“Three things,” says Tang Suhe, “and each is harder than it looks. People come to me and want to begin with a dragon.”'],
    parts: [
      { is: 'marks', says: 'A bead is a cube that has been talked out of it. Turn it against the wheel, and do not stop to look.', inOrder: true, marks: [{ id: 'wheel' }, { id: 'round', after: 25, says: 'It is round. It is about a third of the size that you had meant.' }] },
      { is: 'marks', nextDay: true, says: '“A round thing forgives you,” she says. “Now do a flat one.”', inOrder: true, marks: [{ id: 'wheel' }, at('table', 'You put the plate on the table and it rocks. She does not say anything. It rocks again.'), { id: 'flat', after: 30, says: 'It lies there as if it had been poured. She puts her cup on it.' }] },
      { is: 'choose', nextDay: true, says: 'For the pendant she gives you a piece with a dark streak across it. What do you make of the streak?', options: [
        { id: 'branch', label: 'A branch, with nothing on it', says: '“Winter,” she says. “Good. Nobody buys winter, so you will have to keep it.”' },
        { id: 'fish', label: 'Water, with a fish under it', says: 'She looks for the fish. “It has just gone,” you say. She turns the thing over to see whether it is on the back.' },
        { id: 'streak', label: 'A streak', says: 'You polish the whole of it and leave the streak where it was. She is quiet for a time. “That took me nine years,” she says.' },
      ] },
    ],
  },
  {
    id: `${PINE}.cold`, title: 'Stand in the cold', land: L, again: true, gives: { insight: 'stone', body: true },
    asks: ['There are three steps down into the pool. Fei Yao has been in up to the neck, once, for a bet. She recommends the first step.'],
    parts: [{ is: 'marks', says: 'Go down one step at a time, and count your breath on each.', inOrder: true, marks: [
      { id: 'ankles', says: 'The ankles. This is only unpleasant.' }, { id: 'waist', after: 20, says: 'The waist. You have stopped counting in numbers.' }, { id: 'neck', after: 30, says: 'The neck. It is very quiet. The cold has stopped. You know that it has not.' }, { id: 'out', after: 10 },
    ], spoilt: { hands: 'Your hands have shut and will not open. Two disciples pull you out by the collar, with the air of people who have done it before. Get warm, and begin again.' } }],
    end: 'Somebody hands you a blanket and turns away until you have finished saying things about the water.',
    later: { asks: ['The pool is where it was, and so are the three steps. Fei Yao has come to watch. She says that she is only passing.'], ends: [
      'Somebody hands you a blanket. It has been by the stove.',
      'Ai Jun has written down how long you were in. He shows you yesterday’s as well.',
      '“Knees,” says Fei Yao, counting out coins to Zhong Li. “I said knees.”',
    ] },
  },
  {
    id: `${PINE}.green`, title: 'Where the green line goes', land: L, when: { realm: 2, done: [`${PINE}.needles`] },
    keep: 'a root with one green thread in it', use: { is: 'map', place: 'willowmere:rainCupSpring', name: 'Rain Cup Spring' },
    asks: ['The vein goes into the wall of the pool, and the keepers say that is the end of it. You put your hand on the stone. It goes on. It goes downhill, like anybody with a long way to walk.'],
    parts: [
      { is: 'marks', says: 'Follow it out of the hollow.', inOrder: true, marks: [at('wall', 'Here it is as wide as your arm.'), at('oldestPine', 'It has come up among the roots of the oldest pine, for a look round. The tree is a little greener on this side, and has never mentioned it.')] },
      { is: 'marks', nextDay: true, says: 'It went on towards Willowmere. Find it again.', inOrder: true, marks: [at('road', 'Nothing, for the length of a village and its fields. Then your left foot is cold.'), at('well', 'A well beside the road, frozen over in every month of the year. Carters break the ice and curse it. Far down there is a line, as thin as a stalk.')] },
    ],
    end: 'After that it is too thin for you. But it is following water now, and there is only one spring that way.',
  },
  {
    id: `${PINE}.nuts`, title: 'Who has eaten the pine nuts', land: L, again: true, pay: { itemId: 'steamed_spirit_rice' }, when: { hours: [10, 18] },
    asks: ['The cook will trade a hot bowl for a bag of pine nuts, and had a bag, this morning, on the sill. “I accuse nobody,” she says. “I have five of them here, and I accuse nobody.”'],
    parts: [{ is: 'guess', says: 'Who was it today?', tries: 2, wrong: 'They are deeply wounded. They are so wounded that they have to sit down and be given a bowl.', among: [
      { id: 'ai', label: 'Ai Jun', tell: 'Behind the shed you find the shells, laid out in tens.' },
      { id: 'zhong', label: 'Zhong Li', tell: 'There are shells under the watch platform. They fell from a height, all morning, one at a time.' },
      { id: 'fei', label: 'Fei Yao', tell: 'There are no shells. There is a wager chalked on the wall, “200, in one go”, and it has been crossed out as paid.' },
      { id: 'squirrel', label: 'The squirrel', tell: 'Some of the bag has been eaten as well.' },
      { id: 'cook', label: 'The cook', tell: 'Nobody has a guilty face. Somebody has salt on her chin.' },
    ] }],
    end: '“I accuse nobody,” says the cook again, and fills your bowl to the brim, so that you will have something in your mouth.',
    later: { asks: ['There was a full bag on the sill this morning. “I accuse nobody,” says the cook. She has put out a bowl for you already.'], ends: [
      '“I accuse nobody,” says the cook, and gives them the smaller ladle.',
      '“I shall hang it from the ceiling,” she says. The bag has been on the ceiling before. You can see the hook.',
      'She fills the bag again. She makes the knot very loud, so that they all hear it.',
    ] },
  },

  // ---- The Halfway Kettle
  {
    id: `${KETTLE}.jar`, title: 'A jar for Old Yu', land: L, again: true, order: {}, when: { hours: [6, 18] },
    asks: ['“Empty, up to the bee cliff,” says the slip on the board. “They come back full.” Somebody has added underneath: “Carry it upside down. You will see why.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'jar', marks: [{ id: 'yard' }, at('bend', 'Bees. They look the jar over, inside and out, and go on ahead of you.'), { id: 'yusBeeCliff' }], spoilt: { upright: 'You turned it the right way up, and at once there were nine of them in it, and then one of them was in your sleeve. Go back to the yard.' } }],
    end: 'Old Yu knocks on the bottom of the jar and listens. “She sent the good one,” he says. “She wants something.”',
    later: { asks: ['Another empty jar for the bee cliff. You know by now which way up.'], ends: [
      'Old Yu knocks on the bottom of the jar and puts it with the others.',
      '“Tell her that the last one was mostly foam,” he says. “No. Do not tell her that.”',
      'There is a note tied to the neck, from the kitchen. He holds it at arm’s length. “Is that a five?” he says. You say that it is an eight. “It is a five,” he says.',
    ] },
  },
  {
    id: `${KETTLE}.letter`, title: 'To be read aloud', land: L, order: {}, when: { hours: [7, 20] },
    asks: ['A letter for a mother in the farming village, from a son in Cloudrest. “To be read aloud to her,” it says on the outside, “as she has not learned, and I have only just.” So you will have to open it.'],
    parts: [
      { is: 'marks', says: 'Find her, and read it to her.', inOrder: true, holding: 'letter', marks: [{ id: 'farmingVillage' }, at('mother', '“Dear Mother,” you read. “I am eating well. I have a room with a window. Everybody is kind to me.” She nods at each of them, as if she were paying somebody.')] },
      { is: 'choose', says: 'The next line is, “Do not let her see it, but I am coming home.” He has run out of paper there. She is looking at you.', options: [
        { id: 'read', label: 'Read it as it stands', says: 'She takes the letter out of your hand and looks at it closely, though she cannot read it. “He always did ruin a surprise,” she says.' },
        { id: 'skip', label: 'Say that it ends there', says: '“It goes down to here,” she says, with her finger on the line. You say that it is only his name. “He has got a longer name, then,” she says.' },
        { id: 'ask', label: 'Ask how many beds she has made up', says: '“Two,” she says. “Why?” Then she puts both her hands on the table and is very careful with her face.' },
      ] },
      { is: 'marks', says: 'She has an answer. It is not in writing.', inOrder: true, holding: 'cake', marks: marks('yard') },
    ],
    end: 'It is a cake, in a cloth, for whoever comes along the road from Cloudrest looking hungry and pleased with himself.',
  },
  {
    id: `${KETTLE}.nails`, title: 'Nails for the first arch', land: L, order: {}, when: { hours: [6, 18], done: [`${KETTLE}.parcel`] },
    asks: ['A sack of nails for the arches of Red Dust: three hundred, counted by the third son. “Three hundred,” he says again as you go. He seems anxious to have said it.'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'sack', marks: [{ id: 'yard' }, at('arch', 'The foreman tips out the sack and counts. Two hundred and ninety-six. There is a small hole in the corner. There is a long straight road behind you.')] },
      { is: 'marks', says: 'There are four of them, somewhere on the road.', holding: 'nail', marks: [at('nail1', 'One, in a rut.'), at('nail2', 'One, in a carter’s wheel. He has been wondering about the noise.'), at('nail3', 'One, in the beak of a magpie. You give it a button.'), at('nail4', 'One, in your shoe. It explains the limp.')] },
      { is: 'marks', says: 'Take them back to the foreman.', marks: marks('arch') },
    ],
    end: '“Three hundred,” says the foreman. He looks at you for a while. “You know,” he says, “I would have signed for two hundred and ninety-six.”',
  },
  {
    id: `${KETTLE}.tents`, title: 'Nine tents and one wind', land: L, again: true, pay: { stones: 12 }, when: { sky: ['rain'] },
    asks: ['It has come over the hill all at once. There are nine tents in the yard, and eight traders holding on to them. The ninth is holding on to his hat.'],
    parts: [{ is: 'marks', says: 'Rope them down, all nine, before one of them goes to Willowmere.', within: 120, holding: 'rope', marks: marks('tent1', 'tent2', 'tent3', 'tent4', 'tent5', 'tent6', 'tent7', 'tent8', 'tent9') }],
    end: 'They stand under the inn’s eaves with you and watch the canvas pull. “I sell umbrellas,” says the ninth. “I should like somebody to know that.”',
    later: { asks: ['It is raining on the nine tents, and all the traders are shouting for the same rope.'], ends: [
      'One of them gives you a dry pair of socks from his stock, and then the price of them.',
      'The dentist has gone on working all through it. His customer would like you to know that he noticed.',
      'They have bet on which one would go first. It was the salt. It is always the salt.',
    ] },
  },
  {
    id: `${KETTLE}.table`, title: 'Who has really been there', land: L, again: true, when: { hours: [18, 24] },
    asks: ['The long table is full, and everybody at it has been somewhere terrible. “One of those is true,” says the innkeeper as she puts down the bowls. “It is generally one.”'],
    parts: [{ is: 'guess', says: 'Listen less, and look at them. Who has been where they say?', tries: 2, wrong: 'You ask one more question, a small one, about the food there. “Indescribable,” you are told. The table sighs.', among: [
      { id: 'desert', label: 'The one who crossed the desert', tell: 'Somebody has picked up both shoes from under the bench and shaken them out before putting them on, without stopping talking.' },
      { id: 'marsh', label: 'The one who lived in the marsh', tell: 'Before sitting down, somebody tied both trouser legs shut at the ankle.' },
      { id: 'north', label: 'The one who wintered in the north', tell: 'The seat beside the stove is the best one in the house. Somebody has been offered it twice, and looks at it as if it were a drunk uncle.' },
      { id: 'sea', label: 'The one who went to sea', tell: 'Nothing here is moving. Somebody is keeping a hand on the bowl all the same.' },
      { id: 'mountain', label: 'The one who climbed Kunlun', tell: 'On the way up to bed somebody stops at every third stair and breathes, though there is plenty of air.' },
    ] }],
    end: 'You move your bowl along the bench. They tell it to you again, quietly, and this time it is shorter, and there is nothing brave in it at all.',
    later: { asks: ['The long table is full again. “One,” says the innkeeper as she goes by with the bowls. “I am not saying which end.”'], ends: [
      'You move your bowl along the bench, and they show you the scar. It is quite a small one.',
      '“I would go again,” they say, very low. “Do not tell my wife.”',
      'They ask where you have been. It takes you both until the lamps are out.',
    ] },
  },
  {
    id: `${KETTLE}.ill`, title: 'The night she was ill', land: L, pay: { stones: 15 }, when: { hours: [17, 24], done: [`${KETTLE}.bed`] },
    asks: ['The innkeeper is upstairs with a cloth on her forehead, giving orders through the floor. Six guests have come in out of the dark. There are four beds left. “I hear hooves,” says the ceiling. “Why do I hear hooves?”'],
    parts: [
      { is: 'marks', says: 'Go round and see who they are.', marks: [
        at('widow', 'An old widow, who says that she can sleep anywhere. She says it holding on to the door.'),
        at('brothers', 'Two brothers, who each ask you to tell the other one something.'),
        at('clerk', 'A tax clerk. He would like a bed to himself, and has it in writing.'),
        at('pedlar', 'A pedlar who walks in his sleep. He tells everybody. It is why he is a pedlar, he says.'),
        at('girl', 'A girl with a goat. The goat has been to inns before, and has gone straight to the kitchen.'),
      ] },
      { is: 'choose', says: 'The widow has the bed downstairs, and the girl will not be parted from the goat. Who sleeps in the stable with them?', options: [
        { id: 'clerk', label: 'The tax clerk', says: 'He writes it down. In the morning you find him asleep with his head on the goat, and the page has been torn out. One hopes that he did it.' },
        { id: 'brothers', label: 'The brothers, together', says: 'There is shouting until midnight. Then there is something worse, and you go down with a lamp. They are laughing. It is about a hat, thirty years ago.' },
        { id: 'pedlar', label: 'The pedlar', says: 'He gets up at two, walks nine times round the yard, feeds the mule, bars the gate, and goes back to bed. It has never been done so well.' },
        { id: 'you', label: 'Nobody. You take the stable.', says: 'The goat puts its chin on your knee and looks at you all night, like somebody trying to remember a name.' },
      ] },
      { is: 'marks', says: 'See them off in the morning.', marks: [{ id: 'gate', hours: [5, 11] }], spoilt: { left: 'You went before anybody had paid. She heard that, too, through the floor. Come back in the evening.' } },
    ],
    end: '“Six?” says the innkeeper. She has come down in two shawls. “In four beds? And they paid?” She sits down on the stairs. “I might be ill again,” she says.',
  },
  {
    id: `${KETTLE}.kettle`, title: 'About the kettle', land: L, when: { done: [`${KETTLE}.parcel`] },
    keep: 'a drawing of an arch, on the back of a bill', use: { is: 'map', place: 'redDust:underArchMarket', name: 'The Under-Arch Market' },
    asks: ['Everybody on this road knows not to mention the kettle. Three carters each know a different reason why.'],
    parts: [
      { is: 'marks', says: 'Buy each of them a tea, and wait until she is out of the room.', marks: [
        at('carter1', '“Her eldest walked out,” says the first. “Four years ago. He took the kettle, the big one, off the fire. You could hear her from the bridge.”'),
        at('carter2', '“There were two kettles,” says the second. “One of them leaked. For a year she had been telling that boy to mend it.”'),
        at('carter3', '“I have seen him,” says the third. “He has a stall under the arches, in the dust. Very good tea, if you are quick. It comes out at the bottom.”'),
      ] },
      { is: 'choose', says: 'She is in the doorway. She has been there for some time. “Well?” she says.', options: [
        { id: 'leak', label: 'He took the one that leaks', says: 'She sits down. Her shoulders begin to shake, and it is a moment before you see what it is. “Four years,” she says. “He will have thought it was the good one.”' },
        { id: 'tea', label: 'He makes very good tea', says: '“He does not,” she says at once. Then: “Who says so? How good?”' },
        { id: 'where', label: 'He is under the arches', says: '“I know where he is,” she says. “I send a parcel every day. What did you think was in them?”' },
      ] },
    ],
    end: 'The third carter draws you the arch on the back of his bill, while she is not looking. She is not looking so hard that she has to hold on to the counter.',
  },
  {
    id: `${KETTLE}.cook`, title: 'Cook for the house', land: L, gives: { skill: 'cuisine' }, when: { hours: [15, 20], done: [`${KETTLE}.ill`] },
    asks: ['“You can put people to bed,” says the innkeeper. “Can you feed them?” She unties her apron and holds it out. Nobody at the Kettle has ever seen her without it. She is much smaller.'],
    parts: [
      { is: 'give', says: 'Road rice for twenty. Bring the rice, and something with a taste to it.', gives: [[{ itemId: 'spirit_rice', qty: 6 }, { itemId: 'beast_meat', qty: 2 }], [{ itemId: 'spirit_rice', qty: 6 }, { itemId: 'stream_minnow', qty: 2 }]] },
      { is: 'solve', says: '“Fry it dry first, or it will not keep. Never salt a thing before it is hot: it sulks. The water goes in when it smells like a dusty road in the sun. And the lid last, and then your hand on the lid, because somebody will want to look.”', right: ['fry', 'salt', 'water', 'lid'], wrong: '“That is porridge,” says the innkeeper, from outside the window. Begin again.', turns: [
        { id: 'water', label: 'Pour in the water' }, { id: 'lid', label: 'Put on the lid' }, { id: 'salt', label: 'Salt it' }, { id: 'fry', label: 'Fry the rice dry' },
      ] },
    ],
    end: 'Twenty bowls come back empty. She looks into every one of them. “That will still be holding them up at new year,” she says, and hangs the apron on the hook next to hers. There is a hook next to hers.',
  },

  // ---- The Blue Bowl Kiln
  {
    id: `${KILN}.glaze`, title: 'With the lamp out', land: L, again: true, gives: { skill: 'forging' }, when: { hours: [17, 23] },
    asks: ['Sun Guang puts out the lamp. It makes no difference to him, he says, and it will do you good. He puts a bowl into your hands. There are four glazes in this house.'],
    parts: [{ is: 'guess', says: 'Which is it?', tries: 1, wrong: '“Nearly,” he says. He says it kindly. There are only four, so everything is nearly.', among: [
      { id: 'blue', label: 'The blue', tell: 'It is so smooth that your thumb goes off the edge and is surprised.' },
      { id: 'ash', label: 'The ash', tell: 'It is dry, like the inside of a wrist, and it is warm sooner than you are.' },
      { id: 'salt', label: 'The salt', tell: 'It has a skin like an orange.' },
      { id: 'iron', label: 'The iron', tell: 'Afterwards your hands smell of coins.' },
    ] }],
    end: 'He takes it back. “Hers,” he says. “In the ninth month. She had a cold.” He puts it on the shelf in the dark, between two others, without a sound.',
    later: { asks: ['Sun Guang has put out the lamp, and has a bowl ready for you. “Not the same one,” he says. “I would not do that to you.”'], ends: [
      '“That was the day the roof leaked,” he says, with his thumb inside the foot. He puts it back on the shelf in the dark.',
      'He gives it to you to put back yourself. Between two others, without a sound. There is a small sound. “The left one,” he says.',
      '“The boy stirred that one,” he says. “He stirs as if somebody were chasing him.”',
    ] },
  },
  {
    id: `${KILN}.cups`, title: 'What they mean by cups', land: L, again: true, order: {}, when: { hours: [6, 18] },
    asks: ['The potter has an order that she does not understand, and no time to be polite about it. “You go,” she says. “Read it, and see what sort of cups they want. They never say. They only complain about the last ones.”'],
    parts: [
      { is: 'guess', says: 'Which cups do you pack?', tries: 2, wrong: '“Read it again,” says the potter. “Not what it says. What it is cross about.”', among: [
        { id: 'thin', label: 'The thin ones', tell: 'From the teahouse in Cloudrest: “The last ones were so heavy that people put them down and went home.”' },
        { id: 'heavy', label: 'The heavy ones', tell: 'From the Tipsy Heron: “The last ones were very elegant. The storyteller has bitten one.”' },
        { id: 'odd', label: 'The ones that do not match', tell: 'From the Joining Waters: “Any will do. Only please not ones that look as if somebody had chosen them.”' },
        { id: 'lids', label: 'The ones with lids', tell: 'From the bee cliff: “It is not that we mind sharing.”' },
        { id: 'one', label: 'Only one, the best', tell: 'From the Halfway Kettle: “For the guest by the window. He does not drink. We should like him to have something to look at.”' },
      ] },
      { is: 'marks', says: 'Everything from the kiln goes out from the yard of the Kettle.', inOrder: true, holding: 'crate', marks: marks('cart', 'halfwayKettle'), spoilt: { down: 'You set the crate down. It said something. Go back to the cart and pack it again.' } },
    ],
    end: 'The carter shakes the crate beside his ear, which nobody ought to do. “Alive,” he says, and signs.',
    later: { asks: ['Another order, and the potter has got clay up to her elbows. “Read it to me,” she says. “Then tell me what it says.”'], ends: [
      'The carter shakes the crate beside his ear and signs.',
      'The carter has brought back a lid from the last lot. It is not one of hers. She keeps it all the same.',
      '“Did they pay for the last ones?” says the potter when you come back. They did. In eggs. She counts the eggs.',
    ] },
  },
  {
    id: `${KILN}.teahouse`, title: 'A foot under every cup', land: L, order: { wants: [{ itemId: 'furn_clayCups', qty: 1 }] }, when: { hours: [7, 20], craft: { is: 'clay', rank: 1 } },
    asks: ['“These are not mine,” says the potter. She has one of your cups upside down in her hand, with your mark on it. “I could sell them as mine. I could also sell them as yours. The teahouse in Cloudrest wants a set by tonight.”'],
    parts: [{ is: 'marks', says: 'Take a set of your own cups down to the teahouse.', inOrder: true, holding: 'crate', marks: [{ id: 'cart' }, at('teahouse', 'The owner lines them up. She turns the first one over and finds the foot. Then she turns over all of the others, to see whether they have one as well.')], spoilt: { down: 'You set the crate down, and it said something. Go back to the cart and pack it again.' } }],
    end: 'You sit by the door for an hour. At the fourth table an old man finishes his tea, holds the cup over his head, and looks to see who made it.',
  },
  {
    id: `${KILN}.shelf`, title: 'Forty years of accidents', land: L, when: { done: [`${KILN}.bowl`] },
    asks: ['There is a shelf in the back that customers are not shown. Nothing on it came out as it was meant to, and nobody has been able to throw any of it away.'],
    parts: [
      { is: 'marks', says: 'Ask her about them.', marks: [
        at('teapot', 'A teapot with two spouts. “It was meant to end an argument,” says the potter. “It began one.”'),
        at('pair', 'Two bowls that have melted into each other. “We never found out which of them was mine,” she says. Her husband, across the yard, says that it was the left.'),
        at('handle', 'A cup with the handle on the inside. “I was tired,” she says.'),
        at('shard', 'A shard, blue all the way through, like something cut out of the sky. “That one is not ours,” she says. “It came up in the clay. It sings if you leave it alone.”'),
      ] },
      { is: 'choose', says: 'Her husband has come in. “You have eyes,” he says. “What is it like, the blue? She only ever tells me that it is blue.”', options: [
        { id: 'morning', label: 'Like getting up before anybody else', says: 'He thinks about it. “Then I did know it,” he says.' },
        { id: 'water', label: 'Like cold water on your teeth', says: 'He laughs, and puts a hand to his jaw. For the rest of the day he goes round the yard drinking out of things.' },
        { id: 'her', label: 'Like her voice when she says it', says: 'The potter drops something in the next room. He waits until she has finished sweeping it up. “Yes,” he says. “I thought it might be that.”' },
      ] },
    ],
  },
  {
    id: `${KILN}.apprentice`, title: 'The lazy apprentice', land: L, when: { hours: [18, 24], done: [`${KILN}.bowl`] },
    asks: ['“He is lazy,” says the potter. Since before it was light Lai Xi has dug the clay, stacked the wood and swept the yard twice. It is only when the kiln door is open that he is lazy.'],
    parts: [
      { is: 'marks', says: 'Sit with him while the fire is up.', inOrder: true, marks: [{ id: 'stool' }, { id: 'watched', after: 20, says: 'His stool is five steps from the door. There are marks in the dust where it has stood before. Yesterday it was four.' }] },
      { is: 'choose', nextDay: true, says: 'Tonight it is six. He is looking at the woodpile, very hard. What do you do?', options: [
        { id: 'stool', label: 'Move your own stool back to his', says: 'You sit there side by side and look at the woodpile. “It is a good woodpile,” he says after an hour. You say that it is.' },
        { id: 'log', label: 'Put a log in the fire, and miss', says: 'It takes the hair off the back of your hand. You say a word. He stares at you. “You as well?” he says.' },
        { id: 'ask', label: 'Ask him what the fire says to him', says: '“It says my name,” he says. “It got our house. It must have learned it there.” He has never told anybody, and now he looks round to see whether it heard.' },
      ] },
      { is: 'marks', nextDay: true, says: 'Sit with him once more.', inOrder: true, marks: [{ id: 'stool' }, { id: 'door', after: 20, says: 'He gets up, takes one stick from the pile, a very small one, walks five steps as if they were a plank, and gives it to the fire. Then he walks back and sits on his hands.' }] },
    ],
    end: '“Lazy,” says the potter in the morning. “One stick.” But she has moved the woodpile, and there is no way to it now except past the door.',
  },
  {
    id: `${KILN}.hum`, title: 'Clay that is awake', land: L, gives: { item: 'spirit_clay_jar' }, when: { realm: 3, done: [`${KILN}.shelf`] },
    asks: ['The blue shard sings on its shelf when nobody is near it. The diggers in Willowmere say that there is clay like that at the bottom of their pit, and that they throw it back. “It will not fire,” says the potter. “I tried. It lay there and looked at me.” You think that it was waiting for something warmer than wood.'],
    parts: [
      { is: 'give', says: 'Bring two lumps of the clay that hums.', gives: [[{ itemId: 'spirit_clay', qty: 2 }]] },
      { is: 'marks', nextDay: true, says: 'Hold the fire steady with your own qi, from dark until it is light.', inOrder: true, marks: [
        { id: 'dusk', hours: [18, 24], says: 'It takes your qi as a cat takes milk. It leaves you the last drop, and waits.' },
        { id: 'small', hours: [1, 4], says: 'It is the worst hour. Your hands are steady and the rest of you is not. Sun Guang has come out and is standing next to you. “It has gone up a tone,” he says.' },
        { id: 'light', hours: [5, 9] },
      ], spoilt: { left: 'You let it go, only for a moment. The clay has gone quiet, like somebody who has been interrupted. It can wait. Begin again in the evening.' } },
    ],
    end: 'One jar, no larger than a head. The potter lifts the lid, and something inside goes on humming until she puts it back. “What is it for?” she says. You say, for waiting in. Whatever is in it will not have to do it for so long.',
  },

  // ---- The Withered Bone Gate
  {
    id: `${BONE}.advice`, title: 'One of them should stay out', land: L, again: true, gives: { karma: 1 },
    asks: ['Five of them on the bench, waiting for it to open, all being very brave. One of them should not go in today. Nobody will thank you for saying so.'],
    parts: [{ is: 'guess', says: 'Which one do you take aside?', tries: 1, wrong: '“I was perfectly all right,” that one tells you an hour later, rather hurt, and shows you a bone.', among: [
      { id: 'sword', label: 'The boy with the new sword', tell: 'There are fine bright filings all over the ground. Somebody has been sharpening since breakfast, and the sword is narrower than its sheath.' },
      { id: 'laughs', label: 'The one who laughs', tell: 'It has gone quiet on the bench, and it is some time before you notice what has stopped.' },
      { id: 'tall', label: 'The tall one', tell: 'One shadow reaches as far as the seal stone. It is the only one that is shaking.' },
      { id: 'eating', label: 'The one who is always eating', tell: 'There is a dumpling on the bench with one bite out of it. It has been there for an hour.' },
      { id: 'list', label: 'The girl who has read about it', tell: 'A page has been folded and unfolded until it has come apart, and somebody is holding both halves together.' },
    ] }],
    end: 'The other four go in. The two of you sit there and watch the seal. “I was going to go tomorrow anyway,” says the one beside you after a while. Then: “What time do you suppose they will be out?”',
    later: { asks: ['There are five on the bench again, all new, and all being brave. One of them should not go in today.'], ends: [
      'You wait with them until the others come out, and lend them your cloak.',
      '“Do I look as if I minded?” they ask you. You say no. They ask you again a little later.',
      'They go home. They have left you their lunch. It has a note in it, from somebody’s mother, about chewing.',
    ] },
  },
  {
    id: `${BONE}.counts`, title: 'Eleven in, ten out', land: L,
    asks: ['The two disciples have not spoken for an hour. The one says that eleven went in this morning and ten came out. The other says that in that case somebody cannot count, and has not said who.'],
    parts: [{ is: 'marks', says: 'Find out who it is.', inOrder: true, marks: [
      at('list', 'Ten names have a tick. The eleventh is Bai Duo, “small, brown coat, says he is fourteen”.'),
      at('tent', 'The woman in the tent sold him a rope this morning. Nobody has ever bought a rope. She thought of asking him why.'),
      at('rope', 'The rope is tied to the great rib, on the side that nobody looks at. It goes round behind.'),
      { id: 'sleeper', says: 'He is asleep in the hollow of the bone, in a brown coat, with the rope round his waist in case. He never went in at all.' },
    ] }],
    end: '“Put me down as having been,” says Bai Duo. The two disciples look at each other. For the first time this week they are in complete agreement. They write: “Went as far as the rib. Came back.”',
  },
  {
    id: `${BONE}.rib`, title: 'Names on the rib', land: L, when: { done: [`${BONE}.counts`] },
    asks: ['Everybody who has come out again has cut a name into the great rib. They begin at the height of a hand, and by now you need a ladder.'],
    parts: [
      { is: 'marks', says: 'Find the oldest, the smallest, and the one that was cut from the inside.', marks: [
        at('oldest', 'The oldest is no name. It is a line, and then another line. Somebody was only counting how often they had come out, and there are two.'),
        at('smallest', 'The smallest is under the curve, where you have to lie on your back. “Fang Ren was here and was very frightened.” Fang Ren keeps the list now. He is looking the other way.'),
        at('inside', 'The rib is hollow. The third name is on the inner face, further in than any arm could reach. It is beautiful work. Whoever it was had time.'),
      ] },
      { is: 'choose', says: 'There is a knife on a string. Where do you put yours?', options: [
        { id: 'low', label: 'Low down, where a child could read it', says: 'You are still cutting when somebody small asks you what it says. You tell them. They say it over to themselves, twice.' },
        { id: 'beside', label: 'Beside the smallest', says: '“That was private,” says Fang Ren, not turning round. A little later he says that there is a better knife in the tent.' },
        { id: 'high', label: 'At the top of the ladder', says: 'From up here you can see over the edge of the gully, as far as the road. All the other names are below you. It is colder than you expected.' },
      ] },
    ],
  },
  {
    id: `${BONE}.list`, title: 'Keep the list for an hour', land: L, when: { realm: 2, done: [`${BONE}.rib`] },
    asks: ['The seal does not let you in any more. You are too strong for it, as a grown foot is too strong for a shoe. “Then you can hold the list,” says Lu Ke. “There are three of them, and one place at the front. I am going to lie down behind the tent. If anybody asks, I am measuring it.”'],
    parts: [
      { is: 'marks', says: 'Hear why each of them should be first.', marks: [
        at('best', '“I am the best of us,” says the first. She is. The others nod.'),
        at('owes', '“I owe eighty stones,” says the second. “By tonight.”'),
        at('last', 'The third says that he does not mind. He says it from behind the other two, and you have to ask him to say it again.'),
      ] },
      { is: 'choose', says: 'You have the brush. Who goes in first?', options: [
        { id: 'best', label: 'The best of them', says: 'She is out again in no time, with two bones and no scratches. The other two come out an hour after, with nothing, talking and talking.' },
        { id: 'owes', label: 'The one who owes', says: 'He comes out grey in the face with something wrapped in his shirt. He does not stop. You see him on the road, running, for a long time.' },
        { id: 'last', label: 'The one who does not mind', says: 'He looks behind him to see whom you mean. It takes him three tries to go through. When he comes out he is no taller, but the other two make room.' },
      ] },
      { is: 'marks', nextDay: true, says: 'Lu Ke wants to hear how it went.', marks: [at('luKe', '“Yes,” he says when you have told him. “I had that once, with the other two as well. It is always those three.”')] },
    ],
    end: 'He takes back the list and looks at your writing. “There is no right one,” he says. “I ought to have told you. Nobody told me, either.”',
  },

  // ---- Yu's Bee Cliff
  {
    id: `${BEES}.press`, title: 'Press, strain, seal', land: L, again: true, gives: { skill: 'cuisine' }, pay: { itemId: 'beeswax' }, when: { hours: [8, 18], done: [`${BEES}.smoke`] },
    asks: ['The press has one handle and two opinions. “Turn it until it goes heavy,” says Old Yu, “and then wait. Everybody is good at the first half.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'comb' }, { id: 'heavy', after: 10, says: 'It has gone heavy. Take your hand off it.' }, { id: 'strain', after: 20, says: 'It comes through the cloth as slowly as an apology. There is a leg in it. The leg stays in the cloth.' }, { id: 'seal' },
    ], spoilt: { forced: 'You leaned on it. There is wax in the honey, and honey on the ceiling, and a certain amount of interest from outside. Begin again.' } }],
    end: 'The jar is filled to the line and shut. You lick your thumb. Old Yu has been licking his since you started.',
    later: { asks: ['The combs are stacked by the press, and Old Yu is sitting where he can see your hands.'], ends: [
      'The jar is filled to the line and shut. Old Yu holds it against the light, and finds a wing, and does not mention it.',
      '“Darker than yesterday’s,” says Old Yu. “They have been at the pines.”',
      'You shut the jar, and it will not open again. You hand it to Old Yu. He hands it back.',
    ] },
  },
  {
    id: `${BEES}.drawings`, title: 'The boy in the shed', land: L, when: { done: [`${BEES}.smoke`] },
    asks: ['Old Yu’s grandson is not coming out until they are all asleep, and he knows that they are never all asleep. He has been in there since the spring. There is a light under the door, and a sound like a mouse with a brush.'],
    parts: [
      { is: 'give', says: 'He is on the last of his paper. “Three sheets,” says the gap under the door. “Please.”', gives: [[{ itemId: 'xuan_sheet', qty: 3 }]] },
      { is: 'marks', nextDay: true, says: 'He has moved the bucket from behind the door. Go in and look.', marks: [
        at('wall1', 'Bees, from the floor to the roof, each as large as a hand. Not one of them is the same as another.'),
        at('wall2', 'He has written beside each what she does. “Carries water.” “Stands at the door.” “Is tired. Goes on.”'),
        at('wall3', 'On the last wall is a man with a smoker, seen from behind, through a knot hole. It is a very good back.'),
      ] },
      { is: 'choose', nextDay: true, says: 'He will let one of them out. It is to hang by the hives, where his grandfather will see it. Which?', options: [
        { id: 'water', label: 'The one who carries water', says: 'Old Yu looks at it with his nose almost on the paper. “I have wondered for forty years where that one goes,” he says.' },
        { id: 'tired', label: 'The one who is tired', says: 'Old Yu takes off his hat. Then he finds that he has nothing to do with it, and puts it on the hive.' },
        { id: 'back', label: 'The man with the smoker', says: '“Who is that old fellow?” says Old Yu. Nobody answers. He straightens himself up a little.' },
      ] },
    ],
    end: 'In the evening the shed door is open by a hand. A bee goes in, looks round, and comes out again. Nobody screams.',
  },
  {
    id: `${BEES}.colonies`, title: 'Four who live by themselves', land: L, gives: { piece: 'bees.swarm' }, when: { done: [`${BEES}.swarm`], craft: { is: 'bees', rank: 1 } },
    asks: ['“There are four more,” says Old Yu, “that nobody keeps. I used to know where.” An empty bee flies about, he says. A full one goes home, and she goes straight. You only have to stand still and see which way.'],
    parts: [
      { is: 'marks', says: 'Two lands, and four swarms. Look for something that hums and should not.', marks: [
        at('mill', 'In a mill, inside the wheel’s own housing. The miller has not ground on that side for three years. “It would be rude,” he says.'),
        at('bell', 'In a bell that nobody has rung since the spring. They have closed the mouth of it with wax. If you knock, it says one word.'),
        at('skull', 'In a skull beside the marsh road, as big as a cart. They go in at the left eye and out at the right. It looks more cheerful than it can have done before.'),
        at('eaves', 'Under the eaves of the toll clerk at Nine Paddle Landing. His office has been humming since the spring. He believes that it is him.'),
      ] },
      { is: 'marks', nextDay: true, says: 'The clerk’s are too many for his roof. Bring half of them home, and do not run.', inOrder: true, holding: 'queenBox', marks: marks('eaves', 'yusBeeCliff'), spoilt: { ran: 'You ran, and they noticed. You are standing in the lake up to your chin. Begin again at the clerk’s window.' } },
    ],
    end: 'Old Yu gives them the hive by the pear tree. As for the clerk, he has asked a doctor why he has gone quiet.',
  },
  {
    id: `${BEES}.night`, title: 'The bees that fly at night', land: L, when: { realm: 3, hours: [21, 4], done: [`${BEES}.colonies`] },
    keep: 'a comb with light in it', use: { is: 'shelf', line: 'You can read by it, if the writing is large and you already know what it says.' },
    asks: ['One of the four did not go to bed. You hear them as you hear a word in another room. There is nothing in flower at this hour. They are going out empty, and they are coming home heavy.'],
    parts: [
      { is: 'marks', says: 'Go where they go.', inOrder: true, marks: [
        at('window', 'A lit window. They go along the sill, one behind the other, and the lamp inside burns a shade lower.'),
        at('puddle', 'A puddle with the moon in it. They have a queue.'),
        at('grave', 'A lantern on a grave, by the road. They go round it, and take nothing.'),
        at('rock', 'A crack in the rock above the cliff. It is bright inside, like a door with somebody still up behind it.'),
      ], spoilt: { lamp: 'You have a lamp with you. They have taken it for a kindness, and now it is dark, and they are gone. Begin again without one.' } },
      { is: 'choose', says: 'Their queen has come out to look at you. She would fit in the box.', options: [
        { id: 'leave', label: 'Leave them where they are', says: 'A piece of comb falls at your feet. It cannot have been an accident. They do not seem to have accidents.' },
        { id: 'hold', label: 'Hold out your hand', says: 'She walks across it from one side to the other. For a moment you can see all the small bones. Then she goes in, and one of them brings you a piece of comb.' },
      ] },
    ],
    end: 'You carry it home inside your coat, and all the way your shadow goes in front of you.',
  },
];
