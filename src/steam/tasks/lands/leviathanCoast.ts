// What is done at the new places of the Leviathan Coast (spots/lands/leviathanCoast.ts has the people). DRAFTS: the owner has read
// none of it yet (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). Over this coast it either rains or storms.
import type { Mark, Task } from '../types';

const at = (id: string, says: string): Mark => ({ id, says });
const L = 'leviathanCoast';
const GARDEN = `${L}:shelteredGarden`, DRIFT = `${L}:driftrow`, SHIP = `${L}:shipOnTheHill`, WOMAN = `${L}:womanWhoFishesWithoutALine`;
const WEIGH = `${L}:weighingHouse`, PINES = `${L}:houseUnderThePines`, SKINS = `${L}:shedSkins`, CAVE = `${L}:thirdTideCave`;
const STREET = `${L}:streetBehindTheGate`, WATER = `${L}:standingWater`, BLUE = `${L}:blueFireOnThePines`, BOAT = `${L}:manWhoOwesABoat`;

export const LEVIATHAN_COAST_TASKS: Task[] = [
  // ---- The Sheltered Garden
  {
    id: `${GARDEN}.round`, title: 'The gardener’s round', land: L, gives: { insight: 'life' }, when: { realm: 2 },
    asks: ['A wooden gardener with a can goes round six beds, creaking, as it has every day for longer than the wall has been down. Only one of the beds is green. The others are a tangle.'],
    parts: [
      { is: 'marks', says: 'Walk behind it, and see what it does.', inOrder: true, marks: [
        at('bed1', 'It walks straight by the first bed. It does not even turn its head.'),
        at('bed2', 'At the second it stops, bends, and tips the can. The can is empty by the look of it. It waits the proper time all the same.'),
        at('bed3', 'Round the third it goes on tiptoe. There is something asleep in there, or there was.'),
        at('bed4', 'The fourth gets real water. It fills the can for this one only, at the tank. There is just enough left in its spring to carry one.'),
        at('bed5', 'It walks by the fifth.'),
        at('bed6', 'At the sixth it stops, and bends, and tips the empty can. It stays a little longer than at the second.'),
      ] },
      { is: 'solve', says: 'Take the can out of its hand. It lets you. Go the round as it was meant.', right: ['two', 'four', 'six'], wrong: 'The gardener creaks. It walks back to the gate and stands there, ready to begin again.', turns: [{ id: 'one', label: 'Water the first bed' }, { id: 'two', label: 'Water the second bed' }, { id: 'three', label: 'Water the third bed' }, { id: 'four', label: 'Water the fourth bed' }, { id: 'five', label: 'Water the fifth bed' }, { id: 'six', label: 'Water the sixth bed' }] },
    ],
    end: 'It stands beside you with its hands hanging and looks at three wet beds. Then it bends down to the sixth and firms the earth with its thumb.',
  },
  {
    id: `${GARDEN}.weed`, title: 'All but one', land: L, gives: { skill: 'farming' }, when: { done: [`${GARDEN}.round`] },
    asks: ['The sixth bed is a mat of bindweed, as thick as a quilt. The gardener kneels next to you and pulls when you pull. But there is one thing in there that it will not have touched. It has no way of saying which.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'edge' },
      at('corner', 'You reach for something thin and pale. A wooden hand comes down on yours. It is not rough. It only stays there until you let go.'),
      { id: 'middle' },
      at('root', 'The last of the bindweed comes up in one piece, as long as a boat rope.'),
    ], spoilt: { pulled: 'It comes up with a small sound. The gardener takes it from you, puts it back in its hole, and firms the earth. It will live. The gardener moves you to the other end. Begin again there.' } }],
    end: 'What is left standing in all that bare earth is one pale stalk the height of your finger. It has two leaves, and it does not look like anything. The gardener goes to fetch the can.',
  },
  {
    id: `${GARDEN}.key`, title: 'The key in its back', land: L, keep: { full: 'the knack of a very old key', four: 'the knack of a very old key', rest: 'a small brass key with three leaves cut in it' }, use: {
      full: { is: 'opens', at: `${L}:shelteredGarden.gardener`, says: 'It has all but run down when you come, with the can half lifted. You know the key by now: it wants a push before it turns, like a door that has swollen. Ninety. Before it trots off it takes off its hat and puts it on your head, since you have been standing in the sun.' },
      four: { is: 'show', to: `${L}:weighingHouse.aunt`, says: 'Fourth Aunt turns your hand this way and that. “You have wound something up,” she says. “Something old. And you stopped before the end of it.” She feels the place on your thumb. “Everybody else goes on until it will not turn any more. Who taught you to stop?” You say that somebody had once, and that you counted.' },
      rest: { is: 'map', place: 'kunlun:unswornHouse', name: 'Unsworn House' },
    }, when: { done: [`${GARDEN}.weed`] },
    asks: ['There is a key between its shoulders, where it cannot reach. You can hear by the tick that there is not much left. Somebody else must have wound it once, and gone in for supper.'],
    parts: [{ is: 'choose', says: 'The gardener has stopped beside the tank, one foot in the air. It turns its back to you.', options: [
      { id: 'full', label: 'Wind it as far as it goes', says: 'Ninety turns. It goes off at a trot. By evening it has done all six beds and the path, and is looking at the broken wall with its hands on its hips.' },
      { id: 'four', label: 'Wind it as far as it was used to', says: 'You count: just the turns that will carry it to the fourth bed and home. That is how somebody left it. Now it goes as far as the sixth, though. It must have been saving.' },
      { id: 'rest', label: 'Take out the key, and water them yourself', says: 'It sits down on the edge of the tank, rather suddenly, with the can on its knees. You do the round. Its head follows you as far as the second bed. When you come back there is a bee on its hat.' },
    ] }],
  },

  // ---- Driftrow
  {
    id: `${DRIFT}.tide`, title: 'What the night left', land: L, sub: 'Zhou the carpenter', pay: { itemId: 'ironwood' }, again: true, when: { hours: [4, 9] },
    asks: ['The village was not built so much as washed up. “First light, bottom of the beach, walk north,” says Zhou. “If it is wood, whistle. If it is a bottle, there is nothing in it, I have looked. If it is a person, run.”'],
    parts: [{ is: 'marks', need: 4, marks: [
      at('spar', 'A spar as long as two men, hardly worn. You whistle.'),
      at('crate', 'Half a crate, marked “This side up”. It is.'),
      at('ribs', 'Three ribs of something, bolted together. You whistle, and somebody whistles back a long way off, and you both feel rather pleased.'),
      at('boot', 'A boot. You look about for the other for longer than you meant to.'),
      at('door', 'A cabin door, with its brass number still on. Somebody in Driftrow will have to be that number now.'),
    ] }],
    end: 'Zhou walks round the heap and knocks on it. “That is a kitchen,” he says. “And nearly half of a stair.”',
    later: { asks: ['“It blew again,” says Zhou, who is already outside in his trousers. “North end, and look under the weed. I am short of a good straight one.”'], ends: [
      'Zhou walks round it, and knocks. “Shelf,” he says. “Shelf. Shelf. Somebody’s leg.” He means a table’s.',
      '“That has been a house already,” says Zhou, and shows you the nail holes. “Twice.” He is very pleased with it.',
      'He measures the longest piece with his arms, and then stands there with them spread, and asks you to go and open the door for him.',
    ] },
  },
  {
    id: `${DRIFT}.frame`, title: 'A house by lunch', land: L, sub: 'Zhou the carpenter', keep: 'a thumb still black from a door in Driftrow', use: { is: 'show', to: `${L}:shipOnTheHill.lu`, says: 'Captain Lu takes hold of your thumb and smells it. “Pitch,” he says. “Whose ship?” You say that it is a house now, and used to be several. He does not say anything for a while. “They put the name up over the door?” he asks. “Before there is a door? Yes. Yes, that is the right way round.”' }, when: { hours: [6, 14] },
    asks: ['A frame is built lying down, and then the whole village stands it up at once, on ropes. You are given the rope on the seaward corner. “Pull on the third shout,” says Zhou. “Not the second. The second is me finding out who does not listen.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'rope', marks: [
      { id: 'rope' },
      { id: 'shout1', after: 8, says: '“HUP!” Forty people lean back, and a good many bits of ship groan.' },
      { id: 'shout2', after: 8, says: '“HUP!” The man beside you is on his back in the sand. He has lived here all his life.' },
      { id: 'shout3', after: 8, says: '“HUP!” It comes up all of a piece, and hangs there, and drops on to its stones with a thud that you feel in your teeth.' },
    ], spoilt: { early: 'You pulled on the second. The whole frame twists, and leans, and lies down again. “Now we know,” says Zhou. Everybody spits on their hands.' } }],
    end: 'They nail a ship’s name over the door before there is a door. You are shown where to put your thumb.',
  },
  {
    id: `${DRIFT}.names`, title: 'Which of them still floats', land: L, sub: 'Haitang, who has them all in a book', keep: 'the name of a ship that is not lost', use: { is: 'show', to: 'thousandIsles:keelrest.she', says: '“Say it again,” says Clerk She. You say it again. She does not reach for her list. She knows her list. “That is not one of mine,” she says. “That is from the other shore. They had written ‘lost’, I suppose.” She takes a clean sheet, and rules a line down the middle of it.' }, when: { hours: [8, 19] },
    asks: ['Over each door in Driftrow is the name board of a ship. Haitang is nine, and has them all in her book. “But a board can come off, and the ship not know it,” she says. “One of these is still afloat. In Tidewatch there is a family that sold the table, so as not to see the empty chair.”'],
    parts: [
      { is: 'guess', says: 'Six boards. Whose ship is not lost?', tries: 2, wrong: 'Haitang looks at the back of the board, and then shows it to you. It is burnt, or broken, or a hole goes through it. She pats you on the arm.', among: [
        { id: 'heron', label: 'The Grey Heron', tell: 'Only one was held on with screws. You can see that somebody took them out one by one, and kept them. That was the Grey Heron’s.' },
        { id: 'patience', label: 'Second Patience', tell: 'Behind the board Second Patience there is a coat of fresh paint, and a line where a longer board has been cut to fit. They were putting up a new one.' },
        { id: 'plum', label: 'The Plum Rain', tell: 'All of them have salt in the grain but one. The Plum Rain’s has shavings in it, clean ones. It never went to sea. It fell off a workbench.' },
        { id: 'uncle', label: 'Uncle’s Loan', tell: 'Someone has gone over the letters of Uncle’s Loan in chalk, to copy them. Nobody copies the name of a ship that is at the bottom.' },
        { id: 'lantern', label: 'Nine Lanterns', tell: 'On Nine Lanterns the paint has run. It was still wet when it went into the water, and it dries in a day. There was no storm that week. She looks it up.' },
        { id: 'goose', label: 'Contrary Goose', tell: 'The Contrary Goose has teeth marks along the lower edge. “A goat,” says Haitang. “They do not have goats at sea.” It came off in a harbour.' },
      ] },
      { is: 'marks', says: 'Take it to Tidewatch, to the house with no table.', marks: [at('tidewatch', 'A woman opens. You say the name. You say “afloat”. She holds on to the door for a bit. Then she calls over her shoulder, in a very ordinary voice, that somebody had better go round to the neighbours and ask for the table back.')] },
    ],
  },

  // ---- The Ship on the Hill
  {
    id: `${SHIP}.bells`, title: 'The watches', land: L, sub: 'Captain Lu, retired', pay: { stones: 8 }, again: true, when: { hours: [6, 10] },
    asks: ['The ship has been on the hill for twenty-six years, and in that time has not missed a watch. The bell is rung at morning, noon and dusk, and each time the captain looks at the sky, looks at the beans, and says what the weather is doing. “I overslept once,” says Captain Lu. “We hit nothing. But it was luck.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'morning', hours: [6, 11], says: '“Fair,” says the captain, whatever it is doing up there. “Fair for beans.”' },
      { id: 'noon', hours: [11, 15], says: '“Position?” he asks you. “On a hill, sir.” He writes it down.' },
      { id: 'dusk', hours: [17, 21] },
    ], spoilt: { late: 'You rang it late. He says nothing. He goes and looks over the side to see whether anything has happened. Begin again at the morning bell.' } }],
    end: '“All well,” says Captain Lu. He has said so to nobody for twenty-six years. He has to clear his throat.',
    later: { asks: ['The rope of the bell has been left where you can reach it. “You have the watch,” says Captain Lu. He has cleaned his buttons.'], ends: [
      '“All well,” says Captain Lu. The beans have come up a finger’s breadth since the last time, and that goes in the log too.',
      '“All well.” He looks over the side, as always. A goat looks up at him, as always.',
      '“All well,” he says. He goes below, and you hear him tell the cat, in case there is a cat.',
    ] },
  },
  {
    id: `${SHIP}.wheel`, title: 'At the wheel', land: L, sub: 'Captain Lu, retired', gives: { insight: 'water' }, when: { sky: ['storm'], done: [`${SHIP}.bells`] },
    asks: ['In a storm the hull remembers. It groans, it leans, and the lamp swings. The captain has gone below to hold on to something. “You take her!” he calls up. “Nose into them! When they come from port you put her to port, and when they come from starboard, to starboard! And after the big one let go! She knows the way out of a big one!”', 'They come out of the dark. One to port. Another to port. Then one to starboard. And behind that, something as high as the hill.'],
    parts: [{ is: 'solve', says: 'Take the wheel.', right: ['port', 'port', 'starboard', 'letGo'], wrong: 'The deck leans right over. Beans go past you. You climb back to the wheel, and the first of them is coming again.', turns: [{ id: 'port', label: 'Hard to port' }, { id: 'starboard', label: 'Hard to starboard' }, { id: 'letGo', label: 'Let go of the wheel' }] }],
    end: 'The wheel spins by itself, slows, and stops, just so. It is raining on a hill. The captain comes up and looks round at the wet dark fields. “Nicely done,” he says. “We have not moved an inch.”',
  },
  {
    id: `${SHIP}.cargo`, title: 'One from the hold', land: L, sub: 'Captain Lu, retired', keep: { heavy: 'a rough stone, never cut', cracked: 'a rough stone with a green crack in it', plain: 'a rough stone that kept a hatch open' }, use: { is: 'show', to: 'redDust:underArchMarket.ou', says: 'Cutter Ou wets her thumb and draws it over the stone. She sets the saw to it, and stops. “If I cut, it is jade, or it is not,” she says. “At the moment it is both.” She gives it back to you. It is the first time that anybody has seen her put a sheet over the saw while there was a customer.' }, when: { done: [`${SHIP}.bells`] },
    asks: ['He was carrying rough stones to be cut: a gambler’s cargo. Each of them may have jade inside or may have stone inside, and the owners have never come. “I delivered them,” says Captain Lu. “I was not told how high.” He holds the lamp. “You stood the watches. You may have one. Not two. I shall not tell you which I should take. I have been looking at them for twenty-six years, and I have changed my mind every winter.”'],
    parts: [{ is: 'choose', says: 'There are three on top.', options: [
      { id: 'heavy', label: 'The heavy one', says: '“That was my winter of the big snow,” he says. He gives it a pat as it goes by. “You might cut it. Or you might be a person who has got a stone that nobody has cut.”' },
      { id: 'cracked', label: 'The one with a green line in it', says: '“Everybody would take that,” he says. “Some of those lines go right in. Some go in as far as a fingernail.” He is dying to know. You can see it. He says that you are not to tell him.' },
      { id: 'plain', label: 'The one that is holding the hatch open', says: 'He starts to laugh. “I have stubbed my toe on that every night,” he says. “It never crossed my mind to wonder.” He fetches a brick for the hatch.' },
    ] }],
  },

  // ---- The Woman Who Fishes Without a Line
  {
    id: `${WOMAN}.sit`, title: 'Sit', land: L, keep: 'a morning on a rock', use: { is: 'show', to: 'venomJungle:greenEye.angler', says: 'You tell him how it went: the gull, and the tip of the rod. “And how big was it?” asks Yan Jing. You hold up your hands to show him, as she did. He cannot see them. He feels for your wrist, and along to the end of the one hand, and all the way back to the other. “Oh,” he says. “That is a very big one.”' }, when: { realm: 3, hours: [4, 11] },
    asks: ['She has the rod out over the water. There is no line on it. She moves along the rock by about the width of a person, without looking round.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'rock' },
      { id: 'gull', after: 25, says: 'A gull walks up. It looks at the end of the rod, and then at you. You very nearly shrug.' },
      { id: 'tip', after: 25, says: 'The tip of the rod dips. There is nothing on it. There cannot be. She lets it go down a little way, and come up, and she nods, as you nod to somebody you see every day.' },
      { id: 'tide', after: 25 },
    ], spoilt: { spoke: 'You said something. It was quite a good remark. She turns the rod the other way. The gull goes. You had better come back with less in your mouth.' } }],
    end: 'The tide has turned. She lifts the rod, and looks at where a fish would be, and holds up her hands to show you how big it was. It was very big.',
  },
  {
    id: `${WOMAN}.tea`, title: 'The fishers’ tea', land: L, when: { realm: 3, hours: [5, 10], done: [`${WOMAN}.sit`] },
    asks: ['The fishers of the coast leave a covered cup for her on the slip every morning. They have done it for longer than anybody can remember. “And does she like it?” you ask. There is a silence. It would seem that no one had thought to find out.'],
    parts: [
      { is: 'marks', says: 'Ask on the slip what goes into it.', marks: [
        at('ginger', '“Ginger,” says the man with the crab pots. “It was my father who put in ginger. It is cold out there.”'),
        at('plum', '“Dried plum,” says his wife, when he has gone for his pots. “Against the salt. I put it in after him. He does not know.”'),
        at('honey', '“Nothing,” says a small boy, very fast. There is honey on his chin.'),
      ] },
      { is: 'choose', says: 'There is the kettle, and there is a clean cup. What do you row out to her?', options: [
        { id: 'all', label: 'All three, as it has always been', says: 'She drinks half, and pours the other half carefully into the sea. Then she looks over at the slip, where three people are mending one net. She nods to them: one, two, and a smaller one.' },
        { id: 'plain', label: 'Hot water, and nothing in it', says: 'She looks into the cup, and there is the sky in it. She drinks it to the bottom. It is the first time that the sea has got none, and on the slip they talk about water until the evening.' },
        { id: 'empty', label: 'An empty cup, and ask her', says: 'She takes the cup, and turns it upside down, and one drop falls out. She holds it under the edge of a wave, and gives it back to you, full. You had asked. It is very cold, and tastes of everything there is.' },
      ] },
    ],
  },

  // ---- The Weighing House
  {
    id: `${WEIGH}.false`, title: 'The one that lies', land: L, sub: 'Fourth Aunt, at the bench', pay: { stones: 9 }, again: true, when: { hours: [8, 19] },
    asks: ['Six weights, all stamped, all shining, and one of them is false. Fourth Aunt puts it in herself every morning and forgets which it is by lunch. “Do not use the scale,” she says. “Anybody can use a scale. Pick them up and listen with your wrist.”'],
    parts: [{ is: 'guess', says: 'Which one?', tries: 2, wrong: 'She puts it on the pan. It is as honest as bread. “You have hurt its feelings,” says Fourth Aunt.', among: [
      { id: 'one', label: 'The one-catty', tell: 'You knock them together, two by two. They all go “tink”, except that with the smallest it is “tup”.' },
      { id: 'two', label: 'The two-catty', tell: 'It is a cold morning, and they are all as cold as each other. But the two warms up in your hand at once. There is not much in it to warm.' },
      { id: 'three', label: 'The three-catty', tell: 'You roll them along the bench. Five go straight. The three goes round in a slow curve, and comes home to her.' },
      { id: 'five', label: 'The five-catty', tell: 'Thumbs have worn every one of them bright on top. The five is bright underneath too, where somebody has had the plug out.' },
      { id: 'ten', label: 'The ten-catty', tell: 'You breathe on them. The mist goes off five of them from the edge inwards. Off the ten it goes from the middle.' },
      { id: 'twenty', label: 'The twenty-catty', tell: 'You brace yourself for the twenty, and up it comes, and you nearly hit yourself in the chin.' },
    ] }],
    end: '“Lead heart,” says Fourth Aunt, or else “cork”: she will not say which. She drops it into her apron and shuffles the others about. “Now I have forgotten again,” she says happily.',
  },
  {
    id: `${WEIGH}.fish`, title: 'A fish of five', land: L, sub: 'Madam Tan', gives: { insight: 'balance' }, when: { hours: [8, 19], done: [`${WEIGH}.false`] },
    asks: ['A boatman wants five catties of fish, not more, not less. The mackerel lies in the left pan. In her box this morning there are only three weights: a one, a three and a nine. “He says that it cannot be done,” says Madam Tan. “He says it so loudly that I should like it to be done. The heaviest first, if you please.”'],
    parts: [{ is: 'solve', says: 'Nothing says that a weight may not sit next to a fish.', right: ['nineR', 'threeL', 'oneL'], wrong: 'The beam swings, and one pan bangs on the table. The boatman folds his arms. She takes everything off again but the fish.', turns: [
      { id: 'nineL', label: 'The nine, beside the fish' }, { id: 'nineR', label: 'The nine, across from it' }, { id: 'threeL', label: 'The three, beside the fish' }, { id: 'threeR', label: 'The three, across from it' }, { id: 'oneL', label: 'The one, beside the fish' }, { id: 'oneR', label: 'The one, across from it' },
    ] }],
    end: 'The beam trembles, and lies level. No one in the hall says anything. The boatman bends down to see whether there is a thread. “Five,” says Madam Tan. “And I shall have to charge you for the lesson.”',
  },
  {
    id: `${WEIGH}.anchor`, title: 'The widow’s anchor', land: L, sub: 'Madam Tan', when: { hours: [8, 19], done: [`${WEIGH}.false`] },
    asks: ['Madam Tan has three sets of weights. The black set is the coast’s, the brass set is the capital’s, and the white set is her own. She always tells you which one she is using. Today a woman has brought in an anchor. It was found without the boat. She would like to know what it is worth, and she does not care, and she has two children on her sleeve.', '“I have been doing this for thirty years,” says Madam Tan behind her hand. “I find that I have something in my eye. You had better fetch the weights.”'],
    parts: [{ is: 'choose', says: 'The boxes stand open. Which set do you put on the table?', options: [
      { id: 'black', label: 'The black, the coast’s', says: 'It weighs what it weighs. The woman counts the money and puts it away. “That is right,” she says, for he had always told her what it weighed. He had carried it. She goes out quite straight.' },
      { id: 'brass', label: 'The brass, the capital’s', says: 'Those run light, so the anchor comes out heavy. “The capital’s weights,” says Madam Tan, as she must. The woman looks at them, and at you. She has been a fisherman’s wife all her life. “Thank you,” she says.' },
      { id: 'white', label: 'The white, her own', says: '“My own,” says Madam Tan. She seems surprised. Nobody has seen her use them. The anchor turns out to weigh as much as a good winter, two pairs of shoes, and a place for the elder one here at the bench when she is ten.' },
    ] }],
  },

  // ---- The House Under the Pines
  {
    id: `${PINES}.throw`, title: 'The throw', land: L, sub: 'Bao Qing', gives: { body: true }, when: { realm: 3, hours: [7, 19] },
    asks: ['They roll a barrel down the hill and you have one harpoon. “It is not in the arm,” says Bao Qing. “When it comes up you want to throw. You do not. It goes under. It will come up again further on, always further on, and you turn your feet to where it is going to be. And when you see it you still do not. You let your breath go. Now you may throw.”'],
    parts: [{ is: 'solve', says: 'Here comes the barrel.', right: ['hold', 'feet', 'breath', 'throw'], wrong: 'The harpoon goes into the smoke house. Somebody hands it back to you out of the window. It is plainly not the first.', turns: [{ id: 'throw', label: 'Throw' }, { id: 'feet', label: 'Turn your feet to where it will be' }, { id: 'hold', label: 'Hold still' }, { id: 'breath', label: 'Let your breath go' }] }],
    end: 'It goes in up to the binding. Nobody cheers. They are looking at the barrel as it rolls on down, slower and slower, with the shaft standing up out of it. “Yes,” says Bao Qing. “That is what it is like.”',
  },
  {
    id: `${PINES}.eye`, title: 'What they saw in its eye', land: L, sub: 'Bao Qing', when: { realm: 3, done: [`${PINES}.throw`] },
    asks: ['Five of them were in the boat, thirty years ago. They struck it once. It rose up beside them and looked. They rowed home, and built a house with no window to the sea. “We have never talked about it,” says Bao Qing. “Each of us thinks that he is the only one who saw. You might ask. Not at the table.”'],
    parts: [{ is: 'marks', marks: [
      at('shed', '“I had the oar,” says Bao Su in the harpoon shed. “It did not look at us at all. It looked past us. There was something behind the boat, quite small.”'),
      at('smoke', '“We were in between,” says the one in the smoke house. He turns over a fish. “I have three girls. We were in between.”'),
      at('well', 'At the well it takes a long time. “I thought that it was a wave that had been left over,” he says. “Then it blew. It was no bigger than our boat.”'),
      at('hearth', 'The eldest was the one who threw. He sits with his back to you. “It never even hit us,” he says. “It could have. It put itself round the little one and went down.”'),
    ] }],
    end: 'You go back to Bao Qing. He has his mouth open to tell you his own. He sees your face. “All of them?” he says.',
  },
  {
    id: `${PINES}.harpoon`, title: 'Back to the water', land: L, sub: 'Bao Tieshan, the eldest', keep: 'a leviathan scale, worn smooth', use: { is: 'show', to: `${SHIP}.lu`, says: 'Captain Lu holds it against the light, and then against the hull, where there is a dent of just that curve. “So that was you,” he says to it. He is not cross. He sounds like somebody who has at last been introduced to a neighbour.' }, when: { realm: 3, hours: [4, 8], done: [`${PINES}.eye`] },
    asks: ['It hangs over the hearth. The iron is black, and there is one bright line on it that nobody has polished. “They have all told each other,” says Bao Tieshan. “They were up till morning. They would not let each other finish.” He takes it down. “I should like to go as far as the last pine. You will have to do the rest. I have not seen it for thirty years. Tell me whether it is still so big.”'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'harpoon', marks: [
        at('hearth', 'Everybody comes out. Nobody says where they are going. They all happen to be going the same way.'),
        at('lastPine', 'At the last pine he stops, and stands with his hand on it. He can hear it from here. He begins to breathe in time with it.'),
        at('shore', 'It is grey, and very quiet, and still so big.'),
      ] },
      { is: 'choose', says: 'You have the oldest harpoon on the coast in your hand, and it is a good throwing hand now.', options: [
        { id: 'throw', label: 'Throw it, as far as you can', says: 'It goes in without a splash. A long way out something breathes, twice, a deep one and a light one. Behind you the old man has come out from under the trees. He has not noticed. He is up to his knees.' },
        { id: 'lay', label: 'Lay it down where the tide will take it', says: 'The first wave turns it over. The second drags it a little way. The third has it. The Bao stand along the beach in a row, like people who have come to see somebody off.' },
        { id: 'plant', label: 'Stand it in the sand, point down', says: 'It stands there like a post for tying up a boat. By the next morning there is a boat. They have built it in one night, the five of them. It is quite small, and has no place on it for a harpoon.' },
      ] },
    ],
  },

  // ---- The Shed Skins
  {
    id: `${SKINS}.skin`, title: 'When the guard turns its head', land: L, keep: 'a sea serpent’s skin, as thin as a page', use: { is: 'shelf', line: 'A sea serpent’s skin, rolled up like a letter. When it is going to rain it unrolls by itself, and the room is full of small grey windows.' }, when: { realm: 3 },
    asks: ['They come here to change. One lies in the warm pool and struggles out of its old skin like somebody getting out of a wet boot, and the others keep watch, with their heads up, turning slowly. It is rude to look. The old skins are hung over the rocks to dry, or it seems so. Take a dry one. Move while the head is turned away.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'plank' }, { id: 'rock1', after: 6 }, { id: 'rock2', after: 9 }, { id: 'skin', after: 6 }, { id: 'back', after: 9 }], spoilt: { seen: 'A head as big as a cart is looking at you from quite near. It does not bite. It breathes out, and you are sitting on the bank, soaked, some way away. Try the first plank again.' } }],
    end: 'It weighs nothing. You hold it up to the sky, and can see the grey through it, and all the small windows where the scales were. When you look round, the guard is watching you, all three heads of it.',
  },
  {
    id: `${SKINS}.guard`, title: 'The small one', land: L, gives: { insight: 'water' }, when: { realm: 3, done: [`${SKINS}.skin`] },
    asks: ['The outermost pool is not a good one. It is not very warm, and there is no guard. There is a serpent in it no longer than a rowing boat, half way out of its skin and stuck there. Crabs are coming down from the rocks. They have all day.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'pool' },
      { id: 'left', after: 14, says: 'You step to the left. The crabs stop. They hold a sort of meeting.' },
      { id: 'right', after: 14, says: 'You step to the right. They had left two of their number on that side. It was a trick. You are ashamed to have been taken in by a crab.' },
      { id: 'still', after: 30, says: 'It has got its neck free. It lays its chin on the stone beside your foot, and pushes, and rests, and pushes.' },
      { id: 'out', after: 20 },
    ], spoilt: { chased: 'You went off after one of them. That was what it was for. The others have reached the pool, and the small one has gone back in all the way to its nose. Begin again.' } }],
    end: 'All at once it is out, and is a different colour, wet and quite new. It looks at its own tail as if it had been given it. Then it swims round your ankles once. It does not know yet how one does that.',
  },
  {
    id: `${SKINS}.ducks`, title: 'Seven ducks from Dewfield', land: L, keep: { tell: 'a serpent-pool duck egg, blown', count: 'a grey feather, still warm', quiet: 'a grey feather, still warm' }, use: {
      tell: { is: 'shelf', line: 'A duck’s egg, blown, grey and rather large. You had put a card beside it to say on whose head it was laid. You took the card away again, since nobody got as far as the egg.' },
      count: { is: 'show', to: 'ghostlightFens:craneFlats.qu', says: '“Duck,” says Grandmother Qu. You tell her in whose service it is. She listens with her head on one side, and so does something tall in the reeds behind her. “Regular meals?” she asks at last. “And only the one watch?” She looks round at her cranes. “I should not have said that aloud,” she says.' },
      quiet: { is: 'opens', at: `${L}:shedSkins.skins`, says: 'You hold it up. Three heads come round. They look at the feather, and then at you, and something small and stout gets down off the middle one and walks all the way across the rocks to see for itself. It goes round you once. It goes back, and says something short, and the three heads turn away again.' },
    }, when: { done: [`${SKINS}.guard`] },
    asks: ['Dewfield has been missing seven ducks since last year, and has blamed a fox, two families, and the tax man. You are sitting quietly by the warm pools when one of the serpents lifts its head to look at something, and there is a duck on it.'],
    parts: [
      { is: 'marks', says: 'Look about for the rest.', marks: [
        at('nest', 'A nest is built in a coil of old skin. It is much the best nest you ever saw.'),
        at('watch', 'Two of them are swimming round the outermost pool, one each way. When a crab shows itself they make the most appalling noise, and three great heads come round.'),
        at('young', 'Nine ducklings go by in a line. The last one is the small serpent.'),
      ] },
      { is: 'choose', says: 'In Dewfield they will ask you whether you have seen a duck.', options: [
        { id: 'tell', label: 'Tell them just what you saw', says: 'There is a pause. “On its head,” says somebody. They talk it over. On the whole they feel that it is an honour. The tax man gets a letter of apology, and there is an egg in it. On feast days they all walk out now as far as the dunes, in their good clothes, and somebody holds up the smallest child so that it can see the duck.' },
        { id: 'count', label: 'Tell them that all seven are well', says: '“With whom?” they ask. “In service,” you say. It goes round the village by nightfall, and it has improved. By the end the ducks are at court. In the spring Dewfield hatches forty more, and has them taught to walk in step.' },
        { id: 'quiet', label: 'Say that you have seen no duck of theirs', says: 'It is true. You thought about it the entire way, and they are not theirs. They have a post now, and people who rely on them. But Dewfield goes on setting traps for the fox, and the two families still sit at opposite ends of the bench, and you know why, and cannot say so.' },
      ] },
    ],
  },

  // ---- The Third-Tide Cave
  {
    id: `${CAVE}.flowers`, title: 'Fresh flowers', land: L, keep: 'a jade slip with a wave on it', use: { is: 'show', to: `${L}:houseUnderThePines.tieshan`, says: 'Bao Tieshan looks at it, and at the door behind him, and closes your hand over it with his own. It is not quite steady. “Not in here,” he says. “I thought that the sea had it. That would have been all right.” And after a time, to the wall: “I was a whole winter over that word. There were more of them, to begin with.”' }, when: { realm: 3, every: { days: 3, on: 2 } },
    asks: ['On every third low water the sea goes out a little further than it needs to. For a few minutes there is a hole in the cliff. It goes a long way in, and the floor climbs. Something white is lying at the back.'],
    parts: [
      { is: 'marks', says: 'In and out again before the water is back.', inOrder: true, within: 200, marks: [
        at('mouth', 'The walls drip. You can hear the sea behind you, standing still.'),
        at('cradle', 'It is a cradle, made of whalebone and lashed with good cord. In it lie the bones of something with fins. All of them are there, every small one in its place. It would have been as long as a boat.'),
        at('flowers', 'There are flowers on it. They are from this morning. One of them has a pine needle sticking to it.'),
        { id: 'out' },
      ] },
      { is: 'choose', says: 'You stand on the wet sand, and the hole in the cliff is gone. Pine needles do not grow by the sea. On this coast you have to walk an hour inland for them.', options: [
        { id: 'pines', label: '“The people who live out of its sight”', says: 'Behind the dune somebody has left prints, going inland: a man’s, with a stick. He comes by night, then, and does not look at the water.' },
        { id: 'mother', label: '“Its mother found somebody to bring them”', says: 'You do not know why you think so. But far out, off the Reach, something lies along the horizon that was not there before, and it is not moving at all, and it is facing this way.' },
      ] },
    ],
    end: 'In your sleeve is a slip of jade that lay beside the cradle. There is one word on it, in a hand that shook. “Sorry.”',
  },
  {
    id: `${CAVE}.bring`, title: 'In his place', land: L, when: { realm: 3, every: { days: 3, on: 2 }, done: [`${CAVE}.flowers`, `${PINES}.eye`] },
    asks: ['It was a year after they struck. The big one had healed. The little one was on the beach one morning, and no one had done it, it was only the winter. Bao Tieshan carried the bones up himself. He has come on every third tide since. He is eighty-one, and the rocks are wet. He has cut the flowers, and he is standing at the last pine with them, not asking.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'flowers', within: 420, marks: [
      { id: 'lastPine' }, { id: 'mouth' },
      at('cradle', 'You take out the old ones and lay the new ones in. There is a trick to it. He told you twice: nothing over the eyes.'),
      { id: 'out' },
    ], spoilt: { dropped: 'Some have gone into the surf. That is not so bad, he says: it is the same address. He cuts you fresh ones.' } }],
    end: 'Out past the Reach there is a breath, slow, going up white into the rain. Then another, nearer. You have taken off your hat.',
  },

  // ---- The Street Behind the Gate
  {
    id: `${STREET}.swim`, title: 'Down the street by its lamps', land: L, gives: { insight: 'time' }, keep: 'a sealed key', use: { is: 'opens', at: `${STREET}.cupboard`, says: 'The wax comes off in one piece. The key turns as if it had been oiled that morning, and the cupboard opens a hand’s breadth, and stops.' }, when: { realm: 3 },
    asks: ['Behind the drowned gate there is a street. The lamps are lit. Nine houses stand along it with their doors shut, and weed grows up out of the flower pots, very well kept. Take a deep breath. Take another.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('lamp1', 'There is no flame in the lamp. There is just light, and it does not flicker when you go past.'),
      at('house3', 'The third door opens before you have touched it. There is a hall, with shoes in it. They stand in a row, toes to the wall. You have an urge to take off your own.'),
      at('house7', 'The seventh door opens. There is a kitchen, with something still hanging over the hearth, and a calendar on the wall, one leaf for every day.'),
      at('calendar', 'You turn back the leaves. Market. Market. Aunt’s birthday. The last one has no writing on it. Somebody has torn it half way off, and then stopped, as if there had been a knock.'),
      at('lamp9', 'Under the last lamp you wait. You ought to need air by now. A leaf from somewhere is hanging in the water, and it is not falling.'),
    ], spoilt: { air: 'You had to go up. When you have your breath again the lamps are still lit, and all the doors are shut. Go down and begin at the first lamp.' } }],
    end: 'On the way back the seventh door opens again. Someone has put a key on the step, with wax over it.',
  },
  {
    id: `${STREET}.table`, title: 'The place that is laid', land: L, when: { realm: 3, done: [`${STREET}.swim`] },
    asks: ['The door of the third house stands ajar today. You are quite certain that you had shut it. Behind the hall with the shoes there is a room, and in the room a table is laid. There are five bowls. Four of them have been used. There is a gap in the row of shoes as well, now that you count them.'],
    parts: [{ is: 'choose', says: 'The fifth chair has been drawn out a little.', options: [
      { id: 'sit', label: 'Sit down', says: 'It is only a chair. The water is warmer here. You sit with your hands on either side of the bowl, and it is some time before you notice that you had taken off your shoes in the hall. When you go, your own pair are pointing at the door.' },
      { id: 'clear', label: 'Clear the table', says: 'You stack the bowls, as one does. Next time they are on their shelf, clean, all five of them. Somebody has put a cloth over the bread.' },
      { id: 'leave', label: 'Push the chair in, and go', says: 'The door closes behind you, not hard. The lamp over it goes a little brighter as you pass, until you are by the next. They see you home as far as the gate.' },
    ] }],
  },

  // ---- Standing Water
  {
    id: `${WATER}.first`, title: 'Ten waves', land: L, sub: 'Kang, who has a cough', when: { hours: [5, 20] },
    asks: ['Twelve iron posts go down the beach and out into the sea. You stand at the first one, and you do not hold on to it. “It is there to show where you were,” says Kang, and coughs. “If you are in front of it after ten waves you have leaned. If you are behind it, you have not.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'post1' },
      { id: 'wave3', after: 10, says: 'Three. It is not the water coming that does it. It is the water going, and taking the ground with it from under your heels.' },
      { id: 'wave7', after: 14, says: 'Seven. Some children have come over from Saltgrass, and brought their lunch.' },
      { id: 'wave10', after: 12 },
    ], spoilt: { fell: 'You are lying in a foot of water, and there is applause. Kang’s three pupils are not laughing. They are looking kindly at you, which is worse. Again.' } }],
    end: '“You were fighting it,” says Kang. “Everybody does. It has no idea that you are there. You might try that yourself.”',
  },
  {
    id: `${WATER}.far`, title: 'Further out', land: L, sub: 'Kang, who has a cough', gives: { body: true }, keep: 'a curl of iron from your mark on the ninth post', use: { is: 'show', to: 'thousandIsles:ninePosts.tan', says: '“The NINTH!” says Coach Tan Lu. “Of TWELVE! And which foot did you stand on?” You say that one does not stand on it. One stands next to it, and the sea goes over one’s head. He is quiet for so long that a pupil looks out of the shelter. “In the water,” he says. “On PURPOSE.”' }, when: { realm: 1, hours: [5, 20], done: [`${WATER}.first`] },
    asks: ['“One day, three posts,” says Kang. “The sea is not deeper out there by very much. It is only that you cannot see your feet, and you begin to have ideas.”'],
    parts: [
      { is: 'marks', says: 'To the fourth post, up to the waist. Ten waves.', inOrder: true, marks: [{ id: 'post4' }, { id: 'held4', after: 25, says: 'At the ninth you were sure. At the tenth you left off being sure, and it went by.' }], spoilt: { fell: 'It has carried you as far as the second post. You go by it feet first. Again.' } },
      { is: 'marks', nextDay: true, says: 'To the sixth. It comes up to your ribs, and a big one lifts you. Let it. Come down in the same place.', inOrder: true, marks: [{ id: 'post6' }, { id: 'held6', after: 30, says: 'Up. Down. There were your feet, just where you had left them.' }], spoilt: { fell: 'You came down in another place, and not on your feet. Again.' } },
      { is: 'marks', nextDay: true, says: 'To the ninth. Only your head is out, some of the time.', inOrder: true, marks: [{ id: 'post9' }, { id: 'held9', after: 40 }], spoilt: { fell: 'You are washed up in front of the children. One of them shares a pickle with you. Again.' } },
    ],
    end: 'The youngest pupil swims out with a file between his teeth. There are eight marks on the ninth post. He holds on to you while you cut yours.',
  },
  {
    id: `${WATER}.hot`, title: 'Something hot', land: L, sub: 'The three pupils', when: { hours: [15, 21], done: [`${WATER}.first`] },
    asks: ['“He goes in with us every morning,” says the eldest pupil. “He is not supposed to. If we tell him, he says that it is a dry cough. We are all better than him now. We hide it as well as we can. He should eat something. If we bring it to him, he gives it back to us.”'],
    parts: [
      { is: 'give', says: 'Something hot in a bowl, and it had better come from somebody else.', gives: [[{ itemId: 'lotus_root_congee', qty: 1 }], [{ itemId: 'steamed_spirit_rice', qty: 1 }], [{ itemId: 'roast_beast_meat', qty: 1 }]] },
      { is: 'choose', says: 'Kang looks at the bowl, and at you, and at the drying hut, which has three heads in the window.', options: [
        { id: 'extra', label: '“I had one too many”', says: '“Did you,” says Kang. He eats it. He eats all of it, looking at the hut. “Tell them that it wanted salt,” he says, and he has stopped coughing for as long as it takes to say so.' },
        { id: 'truth', label: '“They are worried about you”', says: '“They are holding back at the seventh post,” says Kang. “They must think that I am blind.” He eats a spoonful. “Do not tell them that I know. It is the kindest thing that anybody ever did badly.”' },
      ] },
    ],
  },
  {
    id: `${WATER}.twelfth`, title: 'The twelfth post', land: L, sub: 'Kang, who has a cough', when: { hours: [5, 20], done: [`${WATER}.far`, `${WATER}.hot`] },
    asks: ['There is one single mark on the twelfth. The rust has nearly closed it. The crews of the Broken Oar Covenant come by when they train, and touch their caps toward it, and none of them know why. Kang says that he does not remember who it was. It is the only thing he says without coughing.'],
    parts: [
      { is: 'marks', says: 'Swim out with a brush, and clean it.', inOrder: true, marks: [{ id: 'post12' }, at('mark', 'Under the rust is half a character. It is the left half of “Kang”. Somebody had not had the breath to finish.')] },
      { is: 'choose', says: 'He is sitting on the bench, in a blanket. He has seen where you were.', options: [
        { id: 'ask', label: 'Ask him about it', says: '“It was the coldest month,” says Kang. “I was twenty, and there was a girl on the bench. I stood out there for eleven waves, to be on the safe side. That is where I got the cough.” He wraps himself up again. “She married a man with a boat. She sends me honey.”' },
        { id: 'finish', label: 'Say nothing, and finish the name', says: 'You had taken the file with you. He looks at the post, and goes on looking. He has very good eyes, for a man who says he does not remember. The next morning his three pupils swim out as far as the eleventh, and there they stop.' },
      ] },
    ],
  },

  // ---- Blue Fire on the Pines
  {
    id: `${BLUE}.run`, title: 'Down to Gullwatch', land: L, sub: 'Old Shan, the lookout', pay: { stones: 14 }, again: true, when: { realm: 3, sky: ['storm'] },
    asks: ['There is a small blue flame on the tip of every pine. They do not burn. They hiss a little. “That is the quarter of an hour,” says Old Shan. “When it goes out, there it is. The lamp in Gullwatch should be lit before that. I used to run it. I used to have knees.”'],
    parts: [{ is: 'marks', inOrder: true, within: 150, marks: [{ id: 'pines' }, { id: 'bend' }, { id: 'steps' }, { id: 'lamp' }], spoilt: { fell: 'You took the corner fast, and the slope faster. You are not hurt. You are at the bottom of the wrong valley. Begin again from the pines.' } }],
    end: 'You get the shutter open and the wick lit, and out in the dark five little lights turn round, all together, as if somebody had called them by their names.',
    later: { asks: ['The blue is on the pines again. Old Shan has his hand on your back already. “I have counted the boats,” he says. “They are all still out. Go!”'], ends: [
      'The shutter, the wick. Two little lights turn round, and then a third, that had not known which way it was facing.',
      'Somebody has trimmed the wick since the last time, and left a dry cloth on the nail for you. All the boats have turned before the thunder is over.',
      'The lamp catches. Down on the slip people begin to shout names into the rain, and one after another the names shout back.',
      'The last boat takes a long time to turn. When it does there is a dog in the bow of it, barking at the lamp.',
    ] },
  },
  {
    id: `${BLUE}.sit`, title: 'Until the first thunder', land: L, sub: 'Old Shan, the lookout', gives: { insight: 'lightning' }, when: { realm: 3, sky: ['storm'], done: [`${BLUE}.run`] },
    asks: ['“There is another thing that one can do,” says Old Shan. “I have only ever told my wife. One can stay.” Sit under the third tree, not the tallest. Take everything iron out of your sleeves. When all your hair stands up, that is only it having a look at you.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'tree' },
      { id: 'hair', after: 15, says: 'It stands up, every bit of it. There is a flame on the end of your finger, blue, about as big as a grain of rice. It is not even warm.' },
      { id: 'hush', after: 20, says: 'The rain stops. The hissing stops. All the little lights lean over, the same way.' },
      { id: 'thunder', after: 10 },
    ], spoilt: { ran: 'You are half way down the hill. It was your legs. Old Shan holds out his flask. “The first time I got as far as the sea,” he says.' } }],
    end: 'It is not a noise. It is white, and it is everywhere, and then you are sitting under a tree with your mouth open. The tallest one is smoking. Old Shan is beside you, soaked, telling you something. It will be a while before either of you hears what it was.',
  },

  // ---- The Man Who Owes a Boat
  {
    id: `${BOAT}.plank`, title: 'A plank', land: L, sub: 'Ruan, who borrowed a boat',
    asks: ['“You see before you,” says Ruan, “a man who borrowed a boat for an afternoon.” He has a keel, or a beam that he calls one. There was a whale, he says. It took the boat. It was very civil about it.', 'He is building the owner another one. All he lacks is wood.'],
    parts: [{ is: 'give', says: 'Anything that floats.', gives: [[{ itemId: 'spirit_wood', qty: 3 }], [{ itemId: 'ironwood', qty: 1 }]] },
      { is: 'choose', says: 'He holds it against the keel this way, and that way. “Is that the front?” he asks you.', options: [
        { id: 'front', label: '“That is the front”', says: '“Then she will know where she is going,” says Ruan, and knocks it on at that end. He makes her a small bow. He is on the wrong side of her for it.' },
        { id: 'back', label: '“That is the back”', says: '“The back! Of course,” says Ruan. “That is the part that the whale saw last.” He knocks it on very firmly, and pulls at it, and puts in another nail.' },
        { id: 'you', label: '“You are the one who is building it”', says: '“That is what they all say,” says Ruan. He goes round to the other end and looks from there. Then he knocks it on in the middle, to keep the peace.' },
      ] }],
    end: 'He steps back with one eye shut. “It is a different sort of boat now,” he says with deep respect.',
  },
  {
    id: `${BOAT}.ribs`, title: 'Wood from Driftrow', land: L, sub: 'Ruan, who borrowed a boat', when: { hours: [7, 19], done: [`${BOAT}.plank`] },
    asks: ['It was not really a whale. It was a waterspout. It came down like a finger, he says, and pointed. “In Driftrow they have ribs lying about,” says Ruan. “I cannot very well go there myself. I owe them a door.” They will let you have some if you do not say whom it is for. It is best to come at low water and carry them along the beach.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'timber', marks: [
      at('driftrow', '“Who is it for?” asks Zhou. You look at the sky. “It is for Ruan,” says Zhou. He puts another one on top. “Tell him that I want my door.”'),
      { id: 'beach' }, { id: 'boat' },
    ] }],
    end: 'They do not fit. They are from a much bigger ship. Ruan walks round them and scratches his neck. Then he goes and makes the boat fatter.',
  },
  {
    id: `${BOAT}.owner`, title: 'An apology, carried', land: L, sub: 'Ruan, who borrowed a boat', when: { hours: [7, 19], done: [`${BOAT}.ribs`] },
    asks: ['It was pirates. It was a very small number of pirates. It was the current. “I tied it up,” says Ruan in the end, to his feet. “I thought that I had tied it up.” He has written that down. It has taken him a year, and all the other stories. Now it only has to go to Saltgrass, to a widow called Ning, whose boat it was.'],
    parts: [
      { is: 'marks', says: 'Take it to her.', marks: [at('ning', 'Widow Ning reads it standing at the door. She reads it again. “He tied it up,” she says. “I saw him. I had shown him how to do it. It was my rope, and I knew that it was rotten.”')] },
      { is: 'choose', says: 'She folds the letter up very small. “He looked so happy, going out,” she says. What do you tell him?', options: [
        { id: 'all', label: 'Tell him everything she said', says: 'Ruan sits down on the keel. He says nothing at all for as long as it takes the tide to turn. “A year,” he says. “I have made up fourteen kinds of whale.” He goes on building it all the same. He would not know how to stop.' },
        { id: 'come', label: '“Tell him yourself”', says: 'She comes the next day, along the beach, with a basket. You see them from a long way off. He is explaining something with both arms. It appears to be about a whale. She is nodding.' },
        { id: 'little', label: 'Tell him that he is forgiven', says: '“Forgiven!” says Ruan. He dances round the boat. He hits his head on it. Widow Ning is told about it in Saltgrass, and looks out of the window, and says that she had never put it quite like that.' },
      ] },
    ],
  },
  {
    id: `${BOAT}.name`, title: 'What it is called', land: L, sub: 'Ruan, who borrowed a boat', keep: { sorry: 'a boat called Sorry', knot: 'a rope end off the Good Knot, with the knot in it', whale: 'the first name board of The Civil Whale' }, use: {
      sorry: { is: 'show', to: `${L}:driftrow.haitang`, says: 'Haitang licks her pencil. “Sorry what?” she asks. You say that it is only Sorry. She writes it down, and looks at it. “All the others are called Good Fortune or something,” she says, “and then they are sorry afterwards.” She draws a box round it. None of the others has a box.' },
      knot: { is: 'show', to: `${L}:driftrow.sao`, says: 'She comes up to it backwards, as she comes to everything, so it is her hands that find it first. They go over the knot, and stop. “That is my rope,” says Sao Mei. “Who did this?” You say that it was Ruan. “Ruan could not tie his own belt,” she says. She tries to get it undone, and cannot. She is delighted.' },
      whale: { is: 'shelf', line: 'A board with THE CIVIL WH on it. He had begun too large. He was going to put it on the fire, and could not, and then you came by and he had an idea.' },
    }, when: { done: [`${BOAT}.owner`] },
    asks: ['It has a front now, and even a back, and one can tell which is which if he points. He has mixed the last of the paint. “Nothing long,” says Ruan. “I have not got much paint, and there are not many words that I can write.”'],
    parts: [{ is: 'choose', says: 'He holds the brush over the bow, and looks at you.', options: [
      { id: 'sorry', label: 'Sorry', says: 'He paints it with his tongue between his teeth. “People will say it to me all along the coast now,” he says. “ ‘Sorry!’ they will call. It makes a change.”' },
      { id: 'knot', label: 'Good Knot', says: 'He gets as far as “Good” and has a rest. When it is done he ties the boat up, though it is standing in the middle of a beach. He ties it up very well.' },
      { id: 'whale', label: 'The Civil Whale', says: '“So you did believe it,” says Ruan. His eyes are wet. He has to paint the last word round the corner.' },
    ] }],
  },
  {
    id: `${BOAT}.float`, title: 'The day it floats', land: L, sub: 'Ruan, who borrowed a boat', keep: 'the worst voyage on the coast', use: { is: 'show', to: 'southernWilds:brokenOathCove.mei', says: 'You tell her all of it: the fish, the bailing, how it would only go to the left. Captain Mei does not laugh. She moves three mugs about on the table. “So you went out by the left, and round by the left, and ran aground at the one door that he wanted,” she says. “That is not bad steering. That is very good steering, in a very bad boat.”' }, when: { hours: [6, 18], done: [`${BOAT}.name`] },
    asks: ['Half of Driftrow has come, and all of Saltgrass, and a man in black who says that he only collects from the living and is here to look at the sea. No one else wishes to get in. “You first,” says Ruan. “I built it. I know what is in it.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('push', 'Forty hands. It goes down the sand with a noise like a cow, and into the water, and under it. Then it comes up again, looking surprised.'),
      at('row', 'It will only go round to the left. Ruan says that most things are to the left. You bail. He rows. There is a fish in the boat.'),
      { id: 'buoy' },
      at('land', 'You run aground in front of Widow Ning. He steps out, up to his neck, and hands her the rope.'),
    ] }],
    end: 'She walks round it, in the water, in her good shoes. “It is not the same one,” she says. “No,” says Ruan. She tries the knot. “May I borrow it back, now and then?” he asks.',
  },
];
