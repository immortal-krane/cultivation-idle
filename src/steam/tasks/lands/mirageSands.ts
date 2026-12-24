// What is done at the new places of the Mirage Sands (spots/lands/mirageSands.ts has the people). DRAFTS: the owner has read none
// of it yet (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). The sky here is clear, or it is full of dust.
import type { Mark, Task } from '../types';

const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const L = 'mirageSands';
const YONGSHA = `${L}:yongsha`, OASIS = `${L}:secondOasis`, KILN = `${L}:nineChainKiln`, AWNING = `${L}:redAwningPeople`;
const GLASS = `${L}:houseOfUnpouredGlass`, READER = `${L}:sandReadersTower`, DUNE = `${L}:duneThatRuns`, CELLAR = `${L}:coolCellar`;
const FOXES = `${L}:courtOfSmallFoxes`, UNDER = `${L}:waterUnderTheSand`, CAMP = `${L}:diggersCamp`;

export const MIRAGE_SANDS_TASKS: Task[] = [
  // ---- Yongsha, the City Under
  {
    id: `${YONGSHA}.tower`, title: 'The one that breathes', land: L, when: { realm: 2, hours: [9, 18] },
    asks: ['Six stumps of brick stand in the sand, as high as your waist. They were chimneys, the caravans say. But no fire was ever lit in this country for the sake of being warm. Somebody built these to catch the wind, and there would have to be something down there that wanted it.'],
    parts: [
      { is: 'guess', says: 'Which of them still leads anywhere?', tries: 2, wrong: 'You lift off the stone. There is sand, right to the top. A beetle looks up at you.', among: [
        { id: 'north', label: 'The northernmost', tell: 'Lizards sit on five of the stumps, for the warmth. On the northernmost there is none.' },
        { id: 'broken', label: 'The broken one', tell: 'You sprinkle sand over each. It falls straight. Over the broken one it thinks better of it, and drifts off sideways.' },
        { id: 'twin', label: 'The left one of the pair', tell: 'You put your ear to them. The left one of the pair is saying “hhh”, very softly, over and over.' },
        { id: 'low', label: 'The lowest', tell: 'There is a little green thing growing at the foot of the lowest one. It has two leaves, and must have got its water from somebody.' },
        { id: 'leaning', label: 'The one that leans', tell: 'Your face is burning wherever you stand, except that by the leaning one it is only your back.' },
        { id: 'far', label: 'The one by itself', tell: 'It smells of hot brick everywhere. By the one that stands alone it smells of a cellar, and, you would swear, of onions.' },
      ] },
      { is: 'marks', says: 'Go down.', inOrder: true, marks: [
        { id: 'shaft' },
        at('stair', 'A stair goes round and round, and there is a niche for a lamp at every turn. It is cool. You had forgotten what that was.'),
        at('onions', 'At the foot of it a boy of nine is sitting, peeling onions. He looks you up and down. “It is somebody!” he calls into the dark. “With shoes!”'),
      ] },
    ],
  },
  {
    id: `${YONGSHA}.first`, title: 'The First Street', land: L, sub: 'Chu Anming, lamp keeper', when: { realm: 2, done: [`${YONGSHA}.tower`] },
    asks: ['“There were six hundred of us, once,” says Chu Anming. “Lamp keepers, I mean. The people I could not count for you.” Now there are three. They keep six lamps, by their own door. There are eighty on this street. “One lights them walking towards the gate,” he says. “Never away from it. Otherwise it looks as if one were leaving.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'taper', marks: [
      { id: 'lamp1' },
      at('lamp2', 'The light runs up a wall that has fish painted on it. Nobody alive has seen that they are blue.'),
      { id: 'lamp3' },
      at('lamp4', 'There are doors, and door steps, worn in the middle. On one a jar of buttons has been put down, while somebody went back for something.'),
      { id: 'lamp5' },
      at('gate', 'The last one shows you the gate. It is very high, and the bolts are on the inside.'),
    ], spoilt: { away: 'You have your back to the gate. The boy takes you by the sleeve and turns you round. He blows them all out, and is very sorry about it.' } }],
    end: 'Chu Anming’s wife has come out in her apron. She stands in the middle of the street and turns round once, slowly. “It goes on further than I was told,” she says.',
  },
  {
    id: `${YONGSHA}.petition`, title: 'Who gave the order', land: L, sub: 'Chu Lan, in the court of petitions', gives: { insight: 'sand' }, when: { realm: 2, done: [`${YONGSHA}.first`] },
    asks: ['The caravans say that a wicked king buried Yongsha. “It is what I was told too,” says Chu Lan. “But here is every paper that anybody ever sent the court. My grandmother kept them dry. She could not read. I can.” She has got as far as the reign before the last.'],
    parts: [
      { is: 'marks', says: 'Read along the last shelf.', inOrder: true, marks: [
        at('heat', '“The street of the dyers asks for awnings.” Granted. “The street of the dyers asks for thicker awnings.” Granted.'),
        at('raid', '“The outer wards ask not to be so easily seen from the road.” There are four hundred names under it. Granted. Paid for out of the king’s kitchen.'),
        at('roof', '“We ask that the roofs be joined.” Granted. “We ask what we shall do with the sand on the roofs.” In the margin, small: “Leave it. It is so quiet.”'),
        at('child', 'The last of them is in big round letters. “Dear King, please may it be a bit cooler still. Thank you. Bao, aged seven.” It is stamped like all the others.'),
      ] },
      { is: 'choose', says: '“So nobody did it,” says Chu Lan. “They asked.” One petition is left in the tray, unstamped: “We ask to go up again and look.” It is signed Chu.', options: [
        { id: 'grant', label: 'Stamp it', says: 'The stamp has not been used for six hundred years. It leaves a mark, just about. That evening three people stand in the sand by a low brick stump, holding hands, and look at the moon. The boy says that it is not as big as he was told. He looks at it until he falls over.' },
        { id: 'leave', label: 'Leave the stamp with her', says: 'She turns it round in her hand. “I should want to think it over,” says Chu Lan. She puts it in her apron. She has it there still. You can see her feel for it, now and then, going by the stair.' },
      ] },
    ],
  },
  {
    id: `${YONGSHA}.second`, title: 'The Second Street, in the dark', land: L, sub: 'Chu Anming, lamp keeper', keep: 'a round coin with a well on it', use: { is: 'show', to: `${CAMP}.scholar`, says: 'He holds it by the edges. “This was struck,” he says. “It was struck, look, and it was spent. Somebody bought an onion with this.” He gives it back at once, before he can begin to want it.' }, when: { realm: 3, done: [`${YONGSHA}.petition`] },
    asks: ['Below the first street there is a second, with the mint on it, and guards. “They are only clay,” says Chu Anming, “but they were told to stop anybody who comes with a light. It was on account of thieves.” Nobody ever thought to tell them about lamp keepers. So go in the dark, along the wall with your left hand, and do not strike a flame until you are behind them.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('bottom', 'You blow out the lamp. It is darker than any night. You find the wall. It has a rail, at the right height, as smooth as a spoon.'),
      { id: 'guard1', after: 8, says: 'Something is breathing dust, close to your right ear. It is much taller than you.' },
      { id: 'guard2', after: 8 },
      at('mint', 'The rail ends. You strike the flame. Six broad clay backs stand in front of you, and they are looking the other way.'),
      { id: 'lamps' },
    ], spoilt: { lit: 'There is a scrape, all round you, like a great many chairs. A hand as big as a table takes the taper out of yours and pinches it. You are carried up the stair like a full bowl, and put down. Begin again.' } }],
    end: 'When the street is lit they turn round. You have the taper in your hand, and stand still. One after another they salute.',
  },

  // ---- The Second Oasis
  {
    id: `${OASIS}.turn`, title: 'Look away, and count to a hundred', land: L, again: true, pay: { itemId: 'dew_lotus' }, when: { realm: 2, sky: ['clear'], hours: [10, 15] },
    asks: ['There are palms over there, and a pool, and it is an hour’s walk. It has always been an hour’s walk. Someone has put up a post here with a tin cup on it, and has scratched on the post, “Go on, then. But turn round at the flag.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'post' },
      at('shade', 'You can see the shade under the palms, and it is blue. You can hear water.'),
      at('flag', 'Here is a rag on a stick. The palms are no nearer. A frog croaks. That is unkind.'),
      { id: 'count', after: 25, says: 'You turn your back and count. At forty you notice your tongue. At seventy you notice how low the sun has got. At a hundred you look round, and there is sand.' },
      { id: 'home' },
    ], spoilt: { on: 'You went on past the flag. It was only a little further. It was only a little further for some time. You come to yourself on your knees, drinking sand. The post is a long way behind. Begin again there.' } }],
    end: 'Back at the post you fill the tin cup out of your own skin and leave it on its nail. It was full when you came.',
  },
  {
    id: `${OASIS}.follow`, title: 'The one who did not turn round', land: L, when: { realm: 2, done: [`${OASIS}.turn`] },
    asks: ['At the flag there are prints that go on. They are a hundred years old. The wind has been over them ten thousand times and has let them be. They were made by one person, with a stick, in no hurry at all.'],
    parts: [
      { is: 'marks', says: 'Follow them. Take your own water.', inOrder: true, marks: [
        { id: 'flag' },
        at('stick', 'The stick stands upright in the sand. He had not dropped it. He had put it there, as you do at your own door.'),
        at('man', 'He lies by the Dead King’s Sundial, on his side, with his arm under his head. One hand is stretched out in front of him, bent, as if there were water running over it. He is smiling. His skin is full.'),
      ] },
      { is: 'choose', says: 'So he had water with him. He had it the entire time.', options: [
        { id: 'bury', label: 'Bury him facing it', says: 'You turn him so that he can see the palms at noon. It takes till dark. When you pull out the stick, to mark the place, the hole it leaves is wet at the bottom.' },
        { id: 'skin', label: 'Take his skin back to the post', says: 'You hang it beside the cup. The next to come by will find some water that is a hundred years old, and rather good, and a scratched line underneath yours: “He knew.”' },
        { id: 'leave', label: 'Leave him as he is', says: 'You set his hat straight. As you go you do look round. There is nobody lying there. There is an old man asleep under a palm, with his hand in a pool, and you turn your back, and count.' },
      ] },
    ],
  },
  {
    id: `${OASIS}.real`, title: 'The day it is there', land: L, sub: 'A man with a watering can', gives: { insight: 'illusion' }, keep: 'a date stone from the Second Oasis', use: { is: 'shelf', line: 'A date stone. On some days, at noon, you could swear that it is not on the shelf at all, and on others that the shelf has got a small green shoot on it.' }, when: { realm: 2, hours: [9, 16], done: [`${OASIS}.turn`] },
    asks: ['You had your back to it. You had got as far as a hundred. There is a hand on your shoulder, and it is wet. “You may stop counting,” says somebody. “It is one of the days.” He has a watering can.'],
    parts: [{ is: 'marks', marks: [
      at('palms', 'The bark is rough. You put your forehead against it. It has ants.'),
      at('pool', 'You drink. It is so cold that it hurts. You go on until you have to lie down.'),
      at('bed', 'There is a small bed of beans. “They do not know, either,” he says. “I do not tell them. They come up all the same.”'),
      at('shade', 'You ask him where it goes, on the other days. “Where do you go,” he says, “when I am not looking?”'),
    ] }],
    end: 'You must have closed your eyes. You are lying on hot sand by a post, with a date stone in your hand, and your chin is wet.',
  },

  // ---- The Nine-Chain Kiln
  {
    id: `${KILN}.watch`, title: 'Nine notes', land: L, sub: 'Warden Hao, the elder', pay: { stones: 12 }, again: true, when: { realm: 2, hours: [18, 23] },
    asks: ['Something is shut up in the kiln. It has been in there for longer than the wardens’ village has been a village, and the nine chains hold it because it once agreed that they should. “You walk round once in the night and you strike each of them with this,” says the elder Hao. “You will hear which one is out of tune. And if he speaks to you, you are deaf.”'],
    parts: [{ is: 'marks', says: 'Strike all nine of them, one after another, and say nothing to anybody.', holding: 'hammer', inOrder: true, marks: [
      { id: 'chain1' }, at('chain2', '“Good evening,” says the kiln. You are deaf.'), { id: 'chain3' },
      at('chain4', '“You have a light hand,” says the kiln. “The brothers only hit them.” You are still deaf.'), { id: 'chain5' },
      at('chain6', '“I believe that you have a stone in your shoe,” it says. You had not noticed it until now.'), { id: 'chain7' },
      at('chain8', '“That one was flat,” says the kiln, kindly.'), at('chain9', 'That is nine. One of them was flat, and it was not the one that he said.'),
    ], spoilt: { spoke: '“Ah,” says the kiln, very warmly. “There you are.” The younger Hao takes you by the collar and walks you back to the first chain.' } }],
    end: 'You wake him, and hum him the one that was flat. He puts on his boots and goes and sits against that post with his back, until it is light. He has done so on more nights than he has slept.',
    later: {
      asks: ['“Once round,” says the elder Hao, and gives you the little hammer. “Strike, and listen. And if he pays you a compliment, you are deaf.”'],
      ends: [
        '“Good night,” says the kiln, as you hang up the hammer. The younger Hao looks hard at you, until he is sure that you have not answered.',
        'Mrs Xi comes out in her nightshirt and chalks a cross on that post. There is half of an old cross under it.',
        'The elder Hao goes and sits against that post, and is asleep again before you have hung up the hammer.',
      ],
    },
  },
  {
    id: `${KILN}.chain`, title: 'One link', land: L, sub: 'Mrs Xi, who has the forge', gives: { skill: 'forging' }, when: { realm: 2, hours: [6, 18], done: [`${KILN}.watch`] },
    asks: ['A chain cannot be taken off to mend it, for obvious reasons. “You put the new link in next to the old one before you cut anything,” says Mrs Xi. “Then you heat it. You close it. And you only cut out the old one when the new one has gone cold, and not when you think it has.” Her uncle thought it had.'],
    parts: [{ is: 'solve', says: 'He is singing in there. It is a lullaby. Go on.', right: ['hang', 'heat', 'close', 'cool', 'cut'], wrong: 'The chain jerks. All nine of them jerk. Mrs Xi has her whole weight on it before you have breathed in, and the elder Hao, and the younger. “From the beginning,” she says between her teeth.', turns: [{ id: 'cut', label: 'Cut out the old link' }, { id: 'cool', label: 'Pour water, and wait' }, { id: 'hang', label: 'Hang the new link beside it' }, { id: 'close', label: 'Hammer it shut' }, { id: 'heat', label: 'Heat the new link' }] }],
    end: 'It takes the load with a sigh. The singing stops. “That was rather well done,” says the voice in the kiln, and the worst of it is that one is pleased.',
  },
  {
    id: `${KILN}.talk`, title: 'A conversation', land: L, sub: 'Warden Hao, the younger', keep: 'a black bowl from Yongsha', use: { is: 'opens', at: `${YONGSHA}.cupboard`, says: 'It goes back into the ring in the dust, which it fits exactly. The other five are all a little to one side. They must have been keeping its place.' }, when: { realm: 2, hours: [20, 4], done: [`${KILN}.chain`] },
    asks: ['“Somebody has to talk to him, or he talks to all of us,” says the younger Hao. “It is my turn. I have said yes to him once, when I was tired. It was only about the weather. It did not rain for two years.”', 'So: bid him good evening, or he is hurt. Answer his question with another. Tell him something that is no use to him. Then go, and do not say goodbye, because he will ask when.'],
    parts: [
      { is: 'solve', says: '“You came in from the east, I think,” says the kiln. “Your shoes are thinking about it. You must be tired. You are, are you not?”', right: ['evening', 'question', 'useless', 'go'], wrong: '“Ah,” says the voice, with interest, and something in the dark shifts its weight. The younger Hao pulls you back by the collar. Have a drink of water. Begin again.', turns: [{ id: 'yes', label: '“Yes, a little”' }, { id: 'evening', label: '“Good evening”' }, { id: 'thanks', label: '“Thank you, that is kind”' }, { id: 'useless', label: '“My aunt had a goat”' }, { id: 'question', label: '“Is it always this quiet?”' }, { id: 'go', label: 'Go' }] },
      { is: 'marks', says: 'Behind you he is still wondering about the goat. The younger Hao holds something out.', marks: [at('bowl', 'It is a black bowl. The first warden was asked for it, and gave it, and that is how it all began. “He has not got anything of ours any more,” says the younger Hao. “It is from the city. If you should ever be passing.”')] },
    ],
  },
  {
    id: `${KILN}.lesson`, title: 'What he offers', land: L, sub: 'The voice in the kiln', givesBy: { rain: { insight: 'fire', karma: -1 }, name: { insight: 'fire', karma: -1 }, goat: { insight: 'fire', karma: -1 } }, when: { realm: 3, hours: [20, 4], done: [`${KILN}.talk`] },
    asks: ['“You do not have to like me,” says the voice. “I was fire before there was anybody to be warm. I could tell you what it is. It would take me about as long as it takes you to be sorry.” Heaven will mark it against you. The wardens will not say anything. They will only move their bedding a bit further off.', 'You may also say no to him. It costs nothing, says the elder Hao. People forget that it is allowed.'],
    parts: [{ is: 'choose', says: '“And in return?” you ask. “Oh,” he says, “something small. You choose.”', options: [
      { id: 'rain', label: 'Promise to tell him when it rains', says: '“That is all?” he says, and for a moment he forgets to be charming. Then he tells you what fire is, as somebody tells it who is afraid of the rain. When it does rain, you come, and stand in front of the kiln with a wet hat. He breathes in.' },
      { id: 'name', label: 'Promise him a name nobody uses', says: 'You give him your milk name. He tries it over, and then he calls you by it, and for one breath you see the whole of fire, as one sees a room when the stove door is opened. Since then, when a stove is lit somewhere in the night, you now and then hear yourself called in to supper.' },
      { id: 'goat', label: 'Promise to tell him about the goat', says: 'There is a very long silence. “I did wonder,” says the voice. So you make up a goat, and he pays for it as you go: a piece of fire for a piece of goat. He stops twice at the best part, to make you go on. You do the same to him. It is light before you are both done.' },
      { id: 'no', label: 'Say no, and good night', says: '“No?” says the voice. “To all of it?” You go and sit with the wardens. After a while the younger Hao moves his bedding back to where it was. In the kiln somebody has begun to hum, to show that he is not offended.' },
    ] }],
  },

  // ---- The Red Awning People
  {
    id: `${AWNING}.load`, title: 'Loading Mother-in-Law', land: L, sub: 'Grandmother Whether', pay: { itemId: 'copper_ingot' }, again: true, when: { realm: 2, hours: [15, 20] },
    asks: ['The camel is called Mother-in-Law. She will carry anything if it is done in the right order, and nothing at all if it is not. “Salt, both sides at once,” says Grandmother Whether. “Then the tent. Then you scratch her behind the left ear. Then the eggs. If you scratch her last she thinks that it was for the eggs, and lies down.”'],
    parts: [{ is: 'solve', says: 'She is chewing, and looking at a point above your head.', right: ['salt', 'tent', 'ear', 'eggs'], wrong: 'Mother-in-Law lies down. She does it in three stages, like a house. Everything has to come off again.', turns: [{ id: 'eggs', label: 'The eggs' }, { id: 'tent', label: 'The tent' }, { id: 'ear', label: 'Behind the left ear' }, { id: 'salt', label: 'The salt, both sides' }] }],
    end: 'She stands up: the back first, then the front, then, after a while, the expression. A child brings you a cup of milk. You are told not to ask whose.',
    later: {
      asks: ['Mother-in-Law has seen you, and has begun to chew the other way. “Salt, both sides,” says Grandmother Whether. “Tent. Left ear. Eggs. I mention it in case you had thought of something new.”'],
      ends: [
        'She stands up in three stages, and puts one foot on a word that Xiaoshu has just finished writing. It was ‘camel’.',
        'She stands up. One of the eggs has a crack in it. Everybody agrees that it was like that.',
        'She stands up, and walks off with your sleeve. You get most of it back.',
      ],
    },
  },
  {
    id: `${AWNING}.water`, title: 'Ask a camel', land: L, sub: 'Grandmother Where', when: { realm: 2, hours: [5, 11] },
    asks: ['“People dig where it is green,” says Grandmother Where, “and get a drink for one. You let out six camels, and sit down, and see who stops chewing.” She can do it with her eyes shut. She does it with her eyes shut because she is nearly blind. That is a secret, and the entire clan keeps it.'],
    parts: [
      { is: 'guess', says: 'Six camels are standing about in the valley. Under which of them should one dig?', tries: 1, wrong: 'They dig down to the length of a spade. It is dry, and warm. The camel seems surprised that anybody should have paid attention. They will try again another morning.', among: [
        { id: 'old', label: 'Mother-in-Law', tell: 'Five are looking at each other. Mother-in-Law has her lip out and is looking at her own feet, as if they had said something.' },
        { id: 'white', label: 'The white one', tell: 'The white one has knelt down. It is far too early to kneel. It lays its neck flat along the ground.' },
        { id: 'calf', label: 'The calf', tell: 'The calf has left its mother. It is pawing, not as they do in play, but on the same spot, again and again.' },
        { id: 'one', label: 'The one-eyed one', tell: 'There are gnats. It is a very small cloud of them, and it hangs about the one-eyed one’s knees and nobody else’s.' },
        { id: 'tall', label: 'The tall one', tell: 'They all have a white crust on their nostrils, this time of the morning. The tall one’s is melting.' },
        { id: 'last', label: 'The one at the back', tell: 'The one at the back has not moved since sunrise. The others have drifted a good way. They keep looking round at it.' },
      ] },
      { is: 'marks', says: '“There,” says Grandmother Where, before you have opened your mouth. She was listening to you turn your head.', marks: [at('dig', 'At the length of an arm the sand is dark. At the length of two there is a gleam in the bottom of the hole, and it creeps up, and has a camel’s nose in it.')] },
    ],
  },
  {
    id: `${AWNING}.stage`, title: 'One stage', land: L, sub: 'Grandmother When', keep: 'a red tassel off a bridle', use: { is: 'show', to: `${CELLAR}.dong`, says: 'Madam Dong looks at the tassel, and takes back the key she has just given you, and gives you another. “That is the room with the shelf,” she says. “You had not said that you were family.”' }, when: { realm: 2, hours: [17, 20], done: [`${AWNING}.load`] },
    asks: ['“When?” says Grandmother When. “When the shadow of the pole touches the salt store. Not when you are ready. Nobody was ever ready.” It is one stage of the salt road, by night. You walk beside the third camel. If you fall asleep, you hold on to the girth and go on walking. People do.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'pole' },
      at('bells', 'There are bells on the first and on the last. As long as you can hear both, says the man behind you, nobody has been born and nobody has died.'),
      { id: 'cold', after: 15, says: 'It is bitterly cold. The camel walks nearer to you. It may be for its own sake.' },
      { id: 'song', after: 15, says: 'Somebody up in front begins a song with a hundred verses. It is about a man who has mislaid his hat. By the thirtieth you are worried about the hat.' },
      { id: 'camp', hours: [3, 8] },
    ], spoilt: { slept: 'You let go of the girth. When you woke up you were asleep in the sand, on your feet, more or less, and could hear only the last bell. A child came back to fetch you. Begin again at the pole.' } }],
    end: 'They have the awning up before you have found your own hands. Nobody says that you did well. But when the tea comes round it is poured for you in your turn: after the uncles, and before the dog.',
  },
  {
    id: `${AWNING}.whether`, title: 'Whether', land: L, sub: 'All three grandmothers', when: { realm: 2, done: [`${AWNING}.stage`, `${AWNING}.water`] },
    asks: ['One of them decides where, one of them when, and one of them whether. It has worked since they were girls. Now a trading house in the city has offered them a good price to go by the same road, on the same day, every month. “Where” would not be needed any more, nor “when”. They have asked the only grown person here who is not related to anybody.'],
    parts: [{ is: 'choose', says: 'Three old women are looking at you, or two of them are, and one is listening.', options: [
      { id: 'no', label: 'Turn it down', says: '“Good,” says Grandmother When. “I should have had to learn to knit.” Whether says nothing. Later you hear her counting something over, in salt. They will be short this year. She has the whole clan singing by nightfall.' },
      { id: 'yes', label: 'Take it, and let the two of them rest', says: 'They take it. For the first month it goes like a clock. In the second the well at the third stage is dry, and forty camels and one city clerk stand round it. Someone goes and wakes Grandmother Where. She has had her shoes on for two weeks.' },
      { id: 'half', label: 'One caravan by the clock, one without', says: 'They look at each other. It is not certain that it had not occurred to them. “And who goes with which?” asks Whether, very sweetly, and you see that you have been handed a camel with the eggs on first.' },
    ] }],
  },

  // ---- The House of Unpoured Glass
  {
    id: `${GLASS}.windows`, title: 'What is not there', land: L, sub: 'Brother Wuying, in the hall of windows', again: true, pay: { itemId: 'jade_ginseng' }, when: { realm: 2, hours: [7, 18] },
    asks: ['Nine windows look out on one garden. The glass was poured by nine abbots, and each saw it a little differently. “Look through them all,” says Brother Wuying. “Today one of them is showing you something that is not there. We change it round. Guests always look for what is odd. Look for what is too good.”'],
    parts: [{ is: 'guess', says: 'Go outside if you like, and come in again. Which window is lying?', tries: 2, wrong: 'He opens it. It is just so out there, down to the beetle. “You were thinking of the garden as it ought to be,” says Brother Wuying.', among: [
      { id: 'first', label: 'The first window', tell: 'The gardener is at work in all of them. In the first he has got his back straight.' },
      { id: 'second', label: 'The second window', tell: 'The wind is moving the reeds in all nine. In the second it is moving them, and there is no dust in it.' },
      { id: 'fourth', label: 'The fourth window', tell: 'Through the fourth you see the well with the bucket up. You were out there a moment ago. You left it down.' },
      { id: 'fifth', label: 'The fifth window', tell: 'The shadows all go the same way, and so does the fifth’s. But in there the cat has one on both sides.' },
      { id: 'seventh', label: 'The seventh window', tell: 'In the seventh there are ripe figs. You like figs. You go out and look at the tree, and it is a plane.' },
      { id: 'ninth', label: 'The ninth window', tell: 'In the ninth, somebody is standing in the garden and looking in at you. They have your coat on, and look much better rested.' },
    ] }],
    end: '“Yes,” says Brother Wuying. He does not take it down. He writes a small “no” on a slip of paper and puts it on the sill, and you both look through it a little longer.',
    later: {
      asks: ['“I have changed them round,” says Brother Wuying. “I was up half the night over it. Remember: not what is odd. What is too good.”'],
      ends: [
        '“Yes,” says Brother Wuying. “I was fond of that one.” He lays his small “no” on the sill.',
        'The Abbot comes by, reads the slip that says “no”, and goes on looking through the window all the same.',
        'He opens it, and there is the garden. The gardener looks up, and asks whether you would all mind not staring.',
      ],
    },
  },
  {
    id: `${GLASS}.fire`, title: 'A night with the furnace', land: L, sub: 'Abbot Kongping', gives: { insight: 'light' }, when: { realm: 2, hours: [18, 22] },
    asks: ['There is a pot of glass in the furnace that has not been poured for a hundred and forty years. Every abbot has meant to. It is so clear by now that you cannot see it. “We are waiting until somebody knows what it should be,” says Abbot Kongping. The fire has to be fed every night, a shovel at a time, always before it asks.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'shovel', marks: [
      { id: 'coal1' },
      { id: 'coal2', hours: [20, 1], says: 'You look into the pot. It looks empty, and there is a light in it that has no edge.' },
      { id: 'coal3', hours: [22, 3], says: 'You begin to see things in it that it might be. A cup. A window. A very small horse. It would be good at any of them.' },
      { id: 'coal4', hours: [1, 6] },
    ], spoilt: { cold: 'You were looking into the pot, and the fire sank. A monk is there with a shovel before you have turned round. He has been standing behind you all night. They always do, for guests. Begin again.' } }],
    end: 'The sun comes in and goes straight through the pot, and throws a round of light on the wall with nothing in it whatever. The Abbot looks at it with his head on one side. “Not yet,” he says, very contented.',
  },
  {
    id: `${GLASS}.lens`, title: 'Glass for Ma Suyin', land: L, sub: 'Brother Chengzi, who grinds', keep: { clear: 'a lens with nothing wrong with it', flawed: 'a lens with one bubble in it' }, use: { clear: { is: 'opens', at: `${READER}.tube`, says: 'It goes in with a click. The stars come up so sharp that you step back. There is one more of them in the Ox than there was.' }, flawed: { is: 'opens', at: `${READER}.tube`, says: 'It goes in with a click. In the middle of the Ox hangs a bubble, silver, like a very small moon. “I shall call it Chengzi,” says Ma Suyin. “It can be the one that does not move.”' } }, when: { realm: 2, hours: [8, 18], done: [`${GLASS}.windows`] },
    asks: ['The Sand Reader has ordered a lens. Brother Chengzi has ground two. One took him a week and is perfect. The other took him a year, and on the last day a bubble came to light, as fine as a pin, right in the middle. “I know which one she should have,” he says. “I only cannot let go of the other.” He has shut his eyes, and is holding out both.'],
    parts: [{ is: 'choose', says: 'They lie in his palms like two drops of water.', options: [
      { id: 'clear', label: 'Take the perfect one', says: 'He opens one eye. “Yes,” he says. He wraps it up in silk. Then he puts the other one in his own window, where it makes a spot on the wall at noon. He is seen moving his stool so as to sit in it.' },
      { id: 'flawed', label: 'Take the one with the bubble', says: '“But she will see it,” says Brother Chengzi. “Every night. Whatever she looks at.” Then he hears what he has said. A slow smile goes over his whole face.' },
    ] }],
  },

  // ---- The Sand Reader's Tower
  {
    id: `${READER}.dial`, title: 'The shadow at midnight', land: L, sub: 'Ma Suyin', when: { realm: 2, hours: [19, 23] },
    asks: ['“At noon it is wrong,” says Ma Suyin of the Dead King’s Sundial. “Everybody knows that. It has been wrong by the same amount for a thousand years. No one makes the same mistake for a thousand years without meaning something by it. I want to know what it says at midnight.” There is no moon tonight. She does not appear to see that as an objection.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'dial', hours: [21, 24] },
      { id: 'midnight', hours: [23, 2], says: 'There is a shadow. It lies on the stones, as sharp as a cut. You hold up your hand, and there is none of that. You turn round, to see what might be shining. There is nothing there.' },
      { id: 'mark', after: 15, says: 'It moves. It crosses one line and stops on the next. You make a chalk mark at the tip.' },
      { id: 'tower' },
    ], spoilt: { lamp: 'You lit your lamp to see it better. That was the end of the shadow. It will not come back while you smell of oil. Begin again from the dial.' } }],
    end: 'Ma Suyin puts your mark into her chart, and goes very still. “It is right,” she says. “It is right, for a sky from which one star is missing.” She will not tell you which. She draws the curtain on that side.',
  },
  {
    id: `${READER}.deck`, title: 'So that somebody is up', land: L, sub: 'Ma Suyin', gives: { insight: 'star' }, when: { realm: 2, hours: [19, 23], done: [`${READER}.dial`] },
    asks: ['She has not slept at night for twenty years. It is not that she cannot. “I looked down to sharpen a pen, once,” says Ma Suyin. “And when I looked up there was one fewer. I should like to be looking, the next time.” You offer to look. She says that that is nonsense. She has already taken her shoes off.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'deck' },
      { id: 'first', after: 25, says: 'One cannot watch all of them. You watch one, and the others go on behind your back. You try to be fair.' },
      { id: 'second', after: 25, says: 'After a while you leave off looking at them, and only look. They all come forward a little.' },
      { id: 'dawn', hours: [4, 7] },
    ], spoilt: { looked: 'You went to see whether she was asleep. She was. When you come back it takes you a very long quarter of an hour to be certain that there are as many as before. Begin again.' } }],
    end: 'She comes up in the sun, with creases on her cheek. “Well?” “All there,” you say. She sits down on the top step. She laughs, and then it turns into the other thing, and you look at the view.',
  },
  {
    id: `${READER}.chart`, title: 'Which one is out', land: L, sub: 'Ma Suyin', gives: { skill: 'divination' }, again: true, when: { realm: 2, hours: [19, 5], done: [`${READER}.dial`] },
    asks: ['She has one wall for tonight’s sky and one for the same night twenty years ago. Everything creeps on by the breadth of a hair, and all by the same hair. “Except for one of them,” she says. “It is a different one each night. I think that they take it in turns. But the sky is upstairs and the wall is down here, and I have only the one thumb.”'],
    parts: [{ is: 'marks', says: 'Go up to the deck, measure a star against your thumb, and bring the thumb down to the wall. Walk, and do not bend it.', inOrder: true, marks: [
      at('star1', 'You shut one eye. From the star that she has told you to the next one it is a thumb and a half.'),
      at('wall1', 'A thumb and a half. It was that twenty years ago as well. “Then it is not his turn,” says Ma Suyin. “Try the one under him.”'),
      at('star2', 'One thumb, and the black under the nail.'),
      at('wall2', 'Twenty years ago it was one thumb. You both look at your nail.'),
    ], spoilt: { ran: 'You ran, and bent it. “That is a hand,” says Ma Suyin, looking at it. “I wanted a measure.” Go up again.' } }],
    end: 'She draws a tiny arrow next to it, with the date. There are thousands of arrows on that wall. From the door you see for the first time that they are all beginning to bend the same way.',
    later: {
      asks: ['“Tonight’s, and twenty years ago’s,” says Ma Suyin, with a pencil between her teeth. “One of them has moved. I know which I think. I shall not say, or you will see it too. Take your thumb upstairs.”'],
      ends: [
        'She draws the arrow, writes the date, steps back to look at the whole wall, and treads in her tea.',
        '“I had the one next to it,” says Ma Suyin. She goes up to the deck to have a word with it.',
        'She draws the arrow. It bends the way that all the others bend. She bites the pencil, and says nothing about it.',
      ],
    },
  },

  // ---- The Dune That Runs
  {
    id: `${DUNE}.bell`, title: 'Reach the bell', land: L, sub: 'Old Kuai, who sells water', gives: { body: true }, again: true, when: { realm: 2, hours: [5, 20] },
    asks: ['It is a long way to the top, and the dune runs down as fast as you run up. If you stop, you go home. “Small steps,” says Old Kuai. “Quicker than you think, and no deeper than your ankle. The people who go up like lions I sell two cups to.”'],
    parts: [{ is: 'marks', inOrder: true, within: 75, marks: marks('foot', 'knee', 'shoulder', 'bell'), spoilt: { stopped: 'You stood still in order to breathe. The dune took you down on its back, turning you round slowly, so that you should see the view. “Water?” says Old Kuai.' } }],
    end: 'You hit it with both hands, because you can no longer aim. Far below somebody has stood up from a bench and put a cup on the end of it, full.',
  },
  {
    id: `${DUNE}.dust`, title: 'Against the wind', land: L, sub: 'Old Kuai, who sells water', keep: 'your name, burnt into the bell post', use: { is: 'show', to: 'fallenBattlefield:letterCart.xin', says: 'You tell Old Xin whose name is the fourth on that post, above yours. He stops the cart. “Kuai?” he says. “With the letters in his teeth? We had one of his come through here in the year of the flood. It had been bitten right through, and it was on time.”' }, when: { realm: 2, sky: ['dust'], done: [`${DUNE}.bell`] },
    asks: ['When it blows, the dune is half as quick again, and you cannot see your knees. In forty years as a courier Old Kuai crossed it seventeen times in a wind, with letters in his teeth. “There is a trick,” he says. “I shall tell you, since you will not believe me. Shut your eyes. The eyes are what want to stop.”'],
    parts: [{ is: 'marks', inOrder: true, within: 55, marks: marks('foot', 'knee', 'shoulder', 'bell'), spoilt: { stopped: 'You opened your eyes, and saw where you were. It is never a good idea. The dune sets you down by the bench and goes on by without you.' } }],
    end: 'You run into the bell with your head. It rings all over the country. There are nine names on the post, and Old Kuai’s is the fourth. He comes up with a hot nail for yours. He has to come up on his hands and knees, and does it as if it were the usual way.',
  },
  {
    id: `${DUNE}.price`, title: 'Why it is so dear', land: L, sub: 'Old Kuai, who sells water', when: { realm: 2, hours: [4, 9], done: [`${DUNE}.bell`] },
    asks: ['A cup costs three times what it does in Saltferry, and everybody shouts at him. He nods. If you should want to know why, he says, he fills up at first light. He has a yoke, with two skins, and there is a second yoke.'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'yoke', marks: [
        at('well', 'The well is on the other side. Of course it is. You had not thought about it.'),
        { id: 'top' },
        at('bench', 'It is the third time over the dune this morning, for him. He is seventy. You look at the cup on the end of the bench. It is not very large.'),
      ], spoilt: { spilt: 'The dune has had a skin and a half. It does not run any slower for it. Back to the well.' } },
      { is: 'choose', says: 'A carter pulls up, red in the face. “How much?” he shouts. Old Kuai opens his mouth. What do you do?', options: [
        { id: 'tell', label: 'Tell the carter where the well is', says: 'The carter looks up at the dune. He looks at the old man’s feet. He pays, takes off his hat and drinks it very slowly, to the last drop, like wine. He leaves a sack of oranges on the bench without a word.' },
        { id: 'pay', label: 'Hold out your own cup to the carter', says: 'The man is so taken aback that he pays for the next one’s. By noon it has gone on down the road for a dozen people. “They are all being polite,” says Old Kuai. “I do not know where to look.”' },
        { id: 'sit', label: 'Sit down next to Old Kuai, and say nothing', says: 'The man shouts, drinks, and goes. “They shout, and I nod,” says Old Kuai. “I spent forty years running. No one ever stopped long enough to shout at me before.” He looks down the road, to see whether there is another one coming.' },
      ] },
    ],
  },

  // ---- The Cool Cellar
  {
    id: `${CELLAR}.noon`, title: 'Sleep through noon', land: L, sub: 'Madam Dong', keep: 'a dream belonging to somebody else', use: { is: 'shelf', line: 'It is only a room key with a wooden tag. If you fall asleep under it you dream of a market in a town where you have never been, and somebody there asks after your wife.' }, when: { realm: 2, hours: [10, 13] },
    asks: ['Nobody in this country goes out at noon who has the choice. Down twenty steps there are nine rooms, a jar of cold water in each, and straw. “Shoes at the top,” says Madam Dong. “Talk at the bottom. In between, you sleep. I can hear it when people are only lying there.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'steps' },
      { id: 'bed', after: 10, says: 'Someone is snoring behind the left-hand wall, and somebody behind the right. They are not in time. Then, after a while, they are.' },
      { id: 'dream', after: 30, says: 'You dream of a market. You know nobody there. A man asks how your wife is. You say that her tooth is better, and you are so glad about it.' },
      { id: 'up', hours: [13, 18] },
    ], spoilt: { awake: '“You are thinking,” says Madam Dong through the door. “I can hear it from the kitchen.” Turn over, and begin again.' } }],
    end: 'At the long table you tell it to the others. A merchant from Saltferry puts down his spoon. “Her tooth is better?” he says. He had the room on the left. He has had no letter for a month.',
  },
  {
    id: `${CELLAR}.chess`, title: 'Chess with the owner', land: L, sub: 'Madam Dong', keep: 'the Hermit’s Token', use: { is: 'show', to: `${READER}.ma`, says: '“Oh, that,” says Ma Suyin. “I won it off him as well, thirty years ago, and gave it back. He lost on purpose. Has she still not noticed that he always lost on purpose? You had better not tell her.”' }, when: { realm: 2, hours: [18, 24], done: [`${CELLAR}.noon`] },
    asks: ['Nobody has ever beaten Madam Dong. Nine years ago she won a token off a hermit, and it has hung over the stove since, in case somebody should win it back. She plays fast, and talks. “I give away my horse,” she tells you, setting up. “I always do. They always take it. You watch their hand go out!” She laughs so much that she has to put down the teapot.', 'The old porter by the stove says something into his cup. It sounds like, “Wagon. She never looks at the wagon.”'],
    parts: [{ is: 'solve', says: 'The horse stands there, free of charge. After that she comes with her cannon. Then it is quiet for one move, and a door is open.', right: ['leave', 'guard', 'wagon'], wrong: '“Check,” says Madam Dong, pouring, without looking at the board. “Another?”', turns: [{ id: 'take', label: 'Take the horse' }, { id: 'leave', label: 'Leave the horse where it is' }, { id: 'guard', label: 'Step a guard in front of the cannon' }, { id: 'wagon', label: 'The wagon, all the way down' }, { id: 'cannon', label: 'Take the cannon' }] }],
    end: 'She stops in the middle of a word. The whole common room has got up. “The wagon,” she says at last. She unhooks something from over the stove and pushes it across the table. “Again tomorrow,” says Madam Dong. It is not a question.',
  },
  {
    id: `${CELLAR}.news`, title: 'East table, west table', land: L, sub: 'Old Ji, the porter', again: true, pay: { itemId: 'lotus_seed_cake' }, when: { realm: 2, hours: [12, 22], done: [`${CELLAR}.noon`] },
    asks: ['The people from the Wastes sit at one table and the people from the sands at another. Each of them wants to know what the other knows, and would rather die than ask. So it goes across with the soup. “Roads you may carry,” says Old Ji. “Wells, weather, somebody’s baby. But if a man tells you a price, he wants it said, and then there is a fight. Prices you spill.”'],
    parts: [{ is: 'marks', holding: 'soup', marks: [
      at('road', '“Not that anybody asked,” says a man from Slagfoot, and he tells his spoon how the road by the vents is today. You mention it to the wall, near the other table. The wall is very glad to hear it.'),
      at('rope', '“If anybody were to wonder,” says a woman from Saltferry, and she tells the ceiling whether the ferry is running.'),
      at('baby', 'Somebody says something into his collar, about a baby. You carry that one over with both hands, and a second helping comes back for him.'),
    ], spoilt: { price: '“Salt is at nine,” you say. Fourteen people stand up. It takes Madam Dong, a ladle, and the whole of the soup to get them to sit down again. Old Ji gives you a cloth. Begin again.' } }],
    end: 'When the lamps are put out you see the man from Slagfoot get up to go. He hesitates by the other table. “A girl,” he says to his hat, gruffly. “Good.”',
    later: {
      asks: ['Both tables are full, and both of them are looking at their soup. “Roads, wells, weather, babies,” says Old Ji, and gives you the tray. “Prices you spill.”'],
      ends: [
        'Nobody crosses over. But somebody pushes the pickles to the very end of the one table, where an arm from the other could reach them.',
        '“Has he said anything about the wells?” a woman asks you, behind her hand. He has not. He looks up, and says it, to the lamp.',
        'Old Ji counts the bowls. Nothing broken, and no western cup on the east table. “It does not get better than that,” he says.',
      ],
    },
  },

  // ---- The Court of Small Foxes
  {
    id: `${FOXES}.gift`, title: 'Unarmed, and with a present', land: L, when: { realm: 2, hours: [18, 6] },
    asks: ['The fox that looked back sits down in the entrance. Behind it, on a camel saddle set up on three stones, there is a very old one with one white ear. Forty pairs of eyes look at your sword, and then at your other hand, which is empty. It would seem that nobody told you.'],
    parts: [{ is: 'give', says: 'You lay the sword down outside. What do you put before the saddle?', gives: [[{ itemId: 'roast_beast_meat', qty: 1 }], [{ itemId: 'mud_eel', qty: 2 }], [{ itemId: 'lotus_seed_cake', qty: 1 }]] }],
    end: 'She smells it. Then she smells you, which takes longer. She eats exactly half and pushes the rest across to the smallest. A stir goes through the court. Somebody fetches you a cushion. It is somebody else’s hat.',
  },
  {
    id: `${FOXES}.hat`, title: 'Which one is a fox in a hat', land: L, again: true, pay: { itemId: 'rabbit_fur' }, when: { realm: 2, hours: [18, 6], done: [`${FOXES}.gift`] },
    asks: ['Five courtiers are brought before you, in robes, with fans. They bow. Four are nothing at all: moonlight, folded so as to look like somebody. One is a fox in a hat. The court is enormously proud of this game and has been practising all day.'],
    parts: [{ is: 'guess', says: 'All five of them smile at you.', tries: 1, wrong: 'You take hold of a sleeve, and it is moonlight. Forty foxes fall over on their sides. One of them has to be led out. You may try again tomorrow. They very much hope that you will.', among: [
      { id: 'left', label: 'The one on the left', tell: 'You ask them their names. All five of them tell you, beautifully. While they do so the hat on the left moves its ears.' },
      { id: 'middle', label: 'The one in the middle', tell: 'You drop a crumb of cake. They look graciously over your head. The middle one goes on doing so a little too long, and swallows.' },
      { id: 'right', label: 'The one on the right', tell: 'You walk round them. There is nothing behind them on the sand but five neat shadows. The right-hand one has a tail in it. It is wagging.' },
      { id: 'fan', label: 'The one with the big fan', tell: 'The night is still, and five fans are going. Only the big one makes a wind.' },
      { id: 'bow', label: 'The one who bows lowest', tell: 'You ask them to bow again. Four come up together. The lowest is still down there, and has found something to eat.' },
    ] }],
    end: 'The hat comes off. The fox under it looks at you with real hatred for about a second. Then it cannot keep it up, and turns three somersaults, and the whole court barks.',
  },
  {
    id: `${FOXES}.word`, title: 'One true word', land: L, sub: 'The old one, on the saddle', keep: 'the name of the fox who said it', use: { is: 'show', to: 'soulValley:lanternVixenWood.vixen', says: 'You say the name, low, as it was given to you. All the lanterns in the wood lean over a little to one side. “With the white ear?” says Madam Xun. “That was my doing. I told her that it was only flour.” She pours out one cup more than there are people, and lets it stand.' }, when: { realm: 2, hours: [18, 6], done: [`${FOXES}.hat`] },
    asks: ['She does not speak, not as one speaks. She looks at you, and it is as if you had just remembered something. They lie about everything for a living, and are entitled to one true word in a lifetime. Hers is about the caravan over the hill: twelve camels, buried up to the neck, all facing the same way. She sat on this very saddle. She was in the packs, a cub.'],
    parts: [
      { is: 'marks', says: 'Go over the hill and look at them, now that you know.', inOrder: true, marks: [
        at('first', 'They are facing the Second Oasis, everybody says. They followed it, and died.'),
        at('ropes', 'The ropes have been untied. All of the packs are off, and stacked. Nobody does that who is running after water.'),
        at('last', 'The twelfth has its head down on its knees. They are all kneeling. They had been told that they might.'),
      ] },
      { is: 'choose', says: 'They were not lost. It was one of the days on which it is there. They had arrived. “Do you tell people that?” she looks at you.', options: [
        { id: 'tell', label: '“I should like to”', says: 'She thinks it over. “They will go and look for it,” you remember, all at once, clearly, in a voice that is not yours. You had not considered that. She lets you consider it.' },
        { id: 'keep', label: '“No”', says: 'She lays her chin on her paws. You have the feeling of having been given something heavy by a person who has carried it for a long time and would like to go to sleep.' },
        { id: 'ask', label: '“Why did you not stay?”', says: 'She looks at the smallest one, and at the rest of them, rolling about in other people’s hats. Somebody had to go out and look for something to eat. When she came back it was sand.' },
      ] },
    ],
  },

  // ---- The Water Under the Sand
  {
    id: `${UNDER}.knock`, title: 'Lunch for the one below', land: L, sub: 'Old Kan, at the top of the shaft', when: { realm: 2, hours: [10, 14] },
    asks: ['One keeper works above and one below. They have not seen each other by daylight for thirty years. They talk by knocking on the pipe. “Two means the bucket is coming,” says Old Kan. “He gives one back, that means that he is under it. Then you wait. Then you give one: let go. If you do not wait, that is his foot. I know. I did not.” He has a bad shoulder today. The bucket has dumplings in it.'],
    parts: [{ is: 'solve', says: 'The pipe is cold, and hums.', right: ['knock', 'knock', 'listen', 'knock', 'lower'], wrong: 'There is a silence down there. Then come nine knocks, very quick. Old Kan blushes. “That is not in the list,” he says. “Begin again.”', turns: [{ id: 'knock', label: 'Knock once' }, { id: 'listen', label: 'Put your ear to it, and wait' }, { id: 'lower', label: 'Lower the bucket' }, { id: 'shout', label: 'Shout down the shaft' }] }],
    end: 'It goes slack. For a time there is nothing. Then knock, knock-knock, knock. “He says there is one too few,” says Old Kan, chewing. “Do you know, I believe we can let you go down.”',
  },
  {
    id: `${UNDER}.fall`, title: 'Clear a fall', land: L, sub: 'Old Ba, at the bottom', gives: { insight: 'water' }, when: { realm: 2, done: [`${UNDER}.knock`] },
    asks: ['It is half an hour of tunnel, as high as your chin, with black water going by at your ankles as if it had an appointment. A piece of the roof is down. “Take it from the bottom,” says Old Ba. He talks in a whisper: he has got out of the way of it. “Little stones first. Every time you have moved one, you stop, and let the water say what it thinks.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'stone1' },
      { id: 'stone2', after: 10, says: 'It has begun to talk behind there. One voice.' },
      { id: 'stone3', after: 10, says: 'Two voices. They do not agree.' },
      { id: 'stone4', after: 10, says: 'It goes quiet. Old Ba takes hold of your belt from behind, and lifts one finger.' },
      { id: 'big', after: 12 },
    ], spoilt: { rushed: 'You had the big one out before the small ones had finished. It all comes down at once, and you are sitting some way down the tunnel in the dark, with a dumpling. Old Ba relights the lamp. Again.' } }],
    end: 'The last stone turns over by itself. The water goes past your knees, black and cold, and somewhere far off over your head nine buckets are about to come up fuller than people expected.',
  },
  {
    id: `${UNDER}.which`, title: 'Which well', land: L, sub: 'Both keepers', keep: { nine: 'a channel keeper’s hammer', third: 'a channel keeper’s hammer', city: 'a channel keeper’s hammer' }, use: { is: 'show', to: `${YONGSHA}.anming`, says: 'Chu Anming takes the hammer and knocks on the wall with it, once, softly, as a man might who does not expect much. They all listen. The boy has stopped peeling. A very long way off, somebody knocks back.' }, when: { realm: 2, done: [`${UNDER}.fall`] },
    asks: ['In the gauge room there are nine sluices, one to each of the wells of Ninewells, and a tenth, rusted shut. There is a hand’s breadth of water to spare this year. It can go one way. They have been knocking about it since the spring and have got no further, and what is said on the pipe can be heard in every well.'],
    parts: [{ is: 'choose', says: 'Old Ba holds the lamp. Up above, Old Kan has his ear to the pipe.', options: [
      { id: 'nine', label: 'To all nine, a finger each', says: 'It is hardly to be seen. Nobody will ever know that it was done. An old woman in Ninewells remarks that the tea is nice today. Old Kan hears it through the pipe, and knocks it down to Old Ba, word for word.' },
      { id: 'third', label: 'To the third, which nobody owns to', says: 'It is the one where the guards drink, and the robbers, on different days. Now there is enough for both, so they meet there. There is a great deal of coughing. One of them says that it is warm for the time of the year.' },
      { id: 'city', label: 'Through the tenth, wherever it goes', says: 'It takes all three of you, and a hammer. It screams like a goose. Then you hear the water going away into the dark, on and on. Old Ba listens with his mouth open. “That is a long pipe,” he whispers.' },
    ] }],
  },

  // ---- The Diggers' Camp
  {
    id: `${CAMP}.real`, title: 'Last week’s antiquities', land: L, sub: 'Boss Lai, at the sorting table', pay: { stones: 15 }, again: true, when: { realm: 2, hours: [7, 18] },
    asks: ['They dig up old pots in this camp. They also make them. “It is a matter of supply,” says Boss Lai. The trouble is that it was a good week, and they have all got mixed up on the table. The buyer comes tonight. “One of these is really old,” he says. “I should not like to sell him that by mistake.”'],
    parts: [{ is: 'guess', says: 'Which one is old?', tries: 2, wrong: '“That is mine,” says a very large man, and goes pink. “Do you really think so?”', among: [
      { id: 'blue', label: 'The blue shard', tell: 'They have all been rubbed with tea, to make them brown. You lick your finger. On the blue one it does not come off.' },
      { id: 'handle', label: 'The handle', tell: 'All the breaks are sharp, except that the handle’s has been worn round, as it would be if somebody had gone on using it after it broke.' },
      { id: 'spout', label: 'The spout', tell: 'You blow through each of them. Sand comes out. Out of the spout comes sand, and then a seed.' },
      { id: 'foot', label: 'The foot of a cup', tell: 'There is a potter’s mark on every one of them, very fine and clear. On the foot of the cup there is none, but there is a thumbprint, much too small to be anybody’s here.' },
      { id: 'lid', label: 'The lid', tell: 'You hold them against your cheek. They are as hot as the table. The lid is cold. It has been a long way down, and has not got used to it yet.' },
      { id: 'stopper', label: 'The stopper', tell: 'You tap them one after another with a nail. They say “tick”. The stopper says “tock”.' },
    ] }],
    end: '“There, I thought as much!” says Boss Lai. He wraps it up in his own scarf. It will not be sold. You have noticed by now that under his bed there is an entire box of things which he has not sold by mistake.',
    later: {
      asks: ['“It was another good week,” says Boss Lai. The table is full, they have got mixed up again, and the buyer comes tonight.'],
      ends: [
        '“Not for sale!” says Boss Lai at once, and puts it in his scarf. He has bought a second scarf.',
        'Tiny comes and looks at it, with his hands behind his back. “How did they get it so thin?” he says.',
        'It goes into the box under the bed. Boss Lai has to sit on the lid to get it shut.',
      ],
    },
  },
  {
    id: `${CAMP}.night`, title: 'Everybody robs everybody', land: L, sub: 'Boss Lai, at the sorting table', keep: 'a list of who stole what from whom', use: { is: 'show', to: 'fallenBattlefield:pickersRow.ren', says: 'Old Ren goes round the list with one finger, from the first man to the thirteenth, and there she is at the first again. “So nobody is short of anything,” she says. “I never heard of such an honest camp.” She asks whether she may copy it out, for the young ones.' }, when: { realm: 2, hours: [21, 3], done: [`${CAMP}.real`] },
    asks: ['By day they are partners. At night each of the thirteen creeps out to steal from the pit of the next man. Nobody ever has a thing to show for it, and nobody can think why. “Find out who has got my good trowel,” says Boss Lai. “Do not let them see you. They would be so embarrassed.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('pit1', 'A man climbs out of a pit with a trowel, and tiptoes off to the left.'),
      at('pit2', 'The man from the left-hand pit has just gone by, the other way round the cart, with a sieve.'),
      { id: 'cart', after: 12, says: 'They all go round the camp in the same direction. You count thirteen of them. They are keeping excellent distance.' },
      at('pit13', 'The last one puts Boss Lai’s trowel into the pit where the first one started. He pats it. “There,” he says. “Nobody will look here.”'),
    ], spoilt: { seen: 'You and a very large man have bumped into each other. “I was looking for the privy,” he says. “So was I,” you say. You both have to go to it now. Begin again.' } }],
    end: 'You draw it for him in the sand, in a ring. “So if we all stayed in bed,” says Boss Lai slowly. He rubs it out. “No. They would only lie there.”',
  },
  {
    id: `${CAMP}.scholar`, title: 'The one who can read it', land: L, sub: 'Yan Shouyi, who is a real scholar', keep: 'a clay tablet with a street on it', use: { is: 'map', place: YONGSHA, name: 'Yongsha, the City Under' }, when: { realm: 2, hours: [20, 4], done: [`${CAMP}.night`] },
    asks: ['He thought that it was an expedition. He came with six pencils and his own cup. By the time he had understood, he had also found something, and he has not been able to leave it. “It is a street plan,” says Yan Shouyi. “It has house numbers! It is a city, and there is nobody but me who knows that it is one. They would have it up in a week, brick by brick. And if I go, I go without the notes. He has locked them in the cart.”'],
    parts: [
      { is: 'marks', says: 'The cart. The key is on a string round the dog’s neck.', inOrder: true, marks: [at('dog', 'It is a very bad watchdog. It holds up its chin for you.'), at('cart', 'There are the notes, four hundred pages, in tiny writing. Somebody has put a dry cloth round them, and written “DO NOT SELL” on it, and underlined it twice.')] },
      { is: 'choose', says: 'Yan Shouyi stands at the edge of the lamplight, with his cup. There is one road, and it is a clear night. What becomes of the notes?', options: [
        { id: 'go', label: 'He goes, and takes them with him', says: 'He walks off backwards, bowing. He leaves you the tablet: he knows it by heart. In the morning Boss Lai looks into the empty cart. He tells the men that it was wolves. He tells them so all day long, and nobody has seen him so light on his feet.' },
        { id: 'stay', label: 'He asks Boss Lai for them', says: 'It takes the whole night. You sit on the shaft of the cart, in case. “You mean to say that people LIVED there?” you hear Boss Lai ask, several times. By the morning there is a new sign at the edge of the camp. “Expedition”, it says. They have made it look three hundred years old.' },
        { id: 'burn', label: 'He burns them, and keeps it in his head', says: 'It takes a long time to burn four hundred pages. He does it one by one, reading them. At the last he stops, and gives you the tablet instead. “You go,” he says. “You do not write things down.”' },
      ] },
    ],
  },
];
