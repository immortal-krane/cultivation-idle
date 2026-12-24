// What is done at the new places of the Ember Wastes (spots/lands/emberWastes.ts has the people). DRAFTS: the owner has read none
// of it yet (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). It is always ash that falls here, so nothing in this file waits for a sky.
import type { Mark, Task } from '../types';

const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const L = 'emberWastes';
const PILLS = `${L}:pillTerraces`, VENTS = `${L}:emberVents`, TOMB = `${L}:salamandersEmberTomb`, GROTTO = `${L}:grottoDoor`;
const PAINTER = `${L}:ashPaintersHouse`, THROAT = `${L}:throat`, SNOW = `${L}:warmSnowHermitage`, CRANES = `${L}:ashCraneRookery`;
const MILE = `${L}:barefootMile`, FIRE = `${L}:ashenWanderersFire`, BATHS = `${L}:twinBasinBaths`, LEE = `${L}:leeward`, LIGHT = `${L}:falseLightShore`;

export const EMBER_WASTES_TASKS: Task[] = [
  // ---- The Pill Terraces
  {
    id: `${PILLS}.whose`, title: 'Whose pill is this?', land: L, sub: 'Granny Ku, in the tasting hall', pay: { itemId: 'calm_qi_pill' }, again: true, when: { hours: [8, 20] },
    asks: ['Five apprentices brew from one recipe, on one fire, on one morning. “They are all the same pill,” says Granny Ku. “Now bite it, and tell me who was standing over it.” She has a list of the five beside her, turned over.'],
    parts: [{ is: 'guess', says: 'Who made it?', tries: 2, wrong: '“No, but I shall tell them that you thought so,” says Granny Ku. “It will do one of them good.”', among: [
      { id: 'late', label: 'The one who oversleeps', tell: 'It is raw in the middle, and it has been scorched on the outside, to make up for that.' },
      { id: 'love', label: 'The one who is in love', tell: 'He has put the honey in twice. Granny An asks for the rest of it.' },
      { id: 'afraid', label: 'The one who is afraid of the fire', tell: 'It has never been hot. It has only been warm for a very long time, like something under a hen.' },
      { id: 'clever', label: 'The clever one', tell: 'There is a ninth herb in it. The recipe has eight. It is an improvement, and it makes your left ear ring.' },
      { id: 'proud', label: 'The one whose mother is visiting', tell: 'It is polished. You can see your face in it. He has ground his thumbprint off.' },
    ] }],
    end: 'She turns over the list and lays her finger on the name. “I could always tell,” she says, “even when I still had my teeth. It is the only part of them they cannot weigh out.”',
    later: {
      asks: ['“Five more,” says Granny Ku, and pushes the plate across. The list is beside her, turned over. “One recipe, one fire. Bite.”'],
      ends: [
        'She turns over the list. “Yes,” says Granny Ku. “And had onions first.”',
        'Granny An writes down the name, and puts ‘mature’ after it.',
        'She turns over the list, and nods. “They will ask you how you knew,” she says. “Say that it is a gift. It keeps them on their toes.”',
      ],
    },
  },
  {
    id: `${PILLS}.glass`, title: 'Ash on the glass', land: L, sub: 'Elder Pei Ruolan', pay: { itemId: 'flame_lily' }, again: true, when: { hours: [5, 9] },
    asks: ['By the morning the ash lies as thick as a blanket on the glass, and the beds under it think that it is still night. Elder Pei goes ahead and wishes each bed good morning by name. Someone has to come behind her with the long brush, and quickly. She cannot bear to have woken them for nothing.'],
    parts: [{ is: 'marks', inOrder: true, within: 120, holding: 'longBrush', marks: marks('bed1', 'bed2', 'bed3', 'bed4', 'bed5') }],
    end: 'The light goes in, a row at a time, and the lilies turn their heads to see who it was. “This is somebody new,” Elder Pei tells them. “Be nice.”',
    later: {
      asks: ['There is fresh ash on the glass. Elder Pei is two beds ahead of you already, saying good morning. The long brush leans by the door.'],
      ends: [
        'The light goes in, a row at a time. The fourth bed looks the other way. “That is not about you,” says Elder Pei.',
        '“They say that you have missed a corner,” Elder Pei tells you. You have. It is the third bed’s.',
        'You wipe your eyes, and it leaves two clean rings. Elder Pei takes you by the sleeve and shows you to the second bed. She says that it needed cheering up.',
      ],
    },
  },
  {
    id: `${PILLS}.contest`, title: 'The brewing contest', land: L, sub: 'Elder Gao Bai', gives: { insight: 'alchemy' }, keep: 'a burnt spoon on a ribbon', use: { is: 'shelf', line: 'A burnt spoon. The ribbon says “BEAUTIFULLY ROUND”. Guests ask what it was for, and you tell them, and they move their chairs back a little.' }, when: { every: { days: 12, on: 5 }, hours: [9, 18] },
    asks: ['Thirty furnaces, thirty apprentices, one guest. It is always the same pill, and the recipe is on the wall. Only the heats are missing from it. “They are in the library,” says Elder Gao Bai, “in the only book there that nobody opens: the one with the failures in it. Everything on those shelves is somebody telling you what not to do.”', '“Too hot at the start and it cracks. Never left to cool, it sulks. Cooled at the very end, it is chalk.” So says page one.'],
    parts: [{ is: 'solve', says: 'Four turns of the fire, and page one to go by. The last is not a cool one, the first is not a hot one, and somewhere between two hot ones it has to rest.', right: ['low', 'high', 'low', 'high'], wrong: 'There is a small flat bang. Around you twenty-nine people duck without looking up. An apprentice brings you a fresh pot, and pats your sleeve out.', turns: [{ id: 'high', label: 'Open the fire' }, { id: 'low', label: 'Bank the fire' }] }],
    end: 'The pill is good. Then the pot goes, all at once, as you lift it off. You come eleventh. The one who comes first is given a certificate. Whoever has the best explosion is given the spoon, and carried round the court on a door. Mind your head at the gate.',
  },

  // ---- The Ember Vents
  {
    id: `${VENTS}.spit`, title: 'Which one is going to spit', land: L, sub: 'Hou, who collects the rent', pay: { stones: 10 }, again: true, when: { hours: [5, 20] },
    asks: ['There are six booths over six vents, and once a day one of them spits. Nobody can tell which, so everybody has to come out, and bring the furnace. “I am not a clever man,” says Hou. “I just do not have any eyebrows, and I should like to know why. You take the doors. I shall shout.”'],
    parts: [
      { is: 'marks', says: 'Have all six of them out before it goes. Take the doors in any order you like.', within: 110, marks: [
        at('booth1', 'You knock. The lizard on the step has left before the alchemist has found his other shoe.'),
        at('booth2', 'Booth two comes out backwards, shouting at the pot.'),
        at('booth3', 'He would like to finish his sentence first. You take the other handle of the furnace, and he finishes it on the way.'),
        at('booth4', 'You knock at booth four, count to three, look in, and pull the door shut.'),
        at('booth5', 'She says that it is not hers. It is next door’s. It is always next door’s. She comes, all the same.'),
        at('booth6', 'Old Bu is asleep against the furnace. You take him by the feet, and he thanks you.'),
      ] },
      { is: 'marks', says: 'Now get down behind the wall with the others, and stay down.', marks: [{ id: 'wall', after: 10, says: 'Somebody’s teeth are chattering, or it is a lid.' }], spoilt: { looked: 'You put your head up to see. Hou pulls it down again by the collar. That, he says, is how it was with him.' } },
    ],
    end: 'It goes up as high as a pine, white, with a roar, and there is the roof of the booth sitting on top of it. It comes down two booths along. Hou touches the place where his eyebrows were, tenderly, and writes a six in his book, for luck.',
    later: {
      asks: ['“It is one of the six again,” says Hou. “I have been along the row twice, and now I have only frightened myself. You take the doors.”'],
      ends: [
        'It goes up with a roar, and takes somebody’s shirt with it. The shirt comes down on booth two, and you can hear from here what Mistress Yan thinks of that.',
        'It goes up white, and comes down as warm rain into everybody’s tea. Hou counts heads. “All of them,” he says, and writes that in the book as well.',
        'It is a small one today, a cough and then a hiccup. Hou looks almost let down. “It counts,” he says.',
      ],
    },
  },
  {
    id: `${VENTS}.heat`, title: 'Between two vents', land: L, gives: { body: true }, again: true, when: { realm: 2 },
    asks: ['Two of the vents are only four steps apart. There is a flat stone between them, polished by other people. You sit until the left side of you and the right side have stopped arguing about which of them is worse off.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'stone' }, { id: 'leftVent', after: 25, says: 'The left one breathes on you. Your shoulders come down. You had not noticed that they were up.' }, { id: 'rightVent', after: 25, says: 'The right one. A drop runs down your nose, and you let it.' }, { id: 'done', after: 30 }], spoilt: { left: 'You are standing three steps away, steaming, and an alchemist is looking at you over his spectacles. Sit down again.' } }],
    end: 'When you get up, there is a dry shape of you on the wet stone, and it is gone before you have your boots on.',
  },
  {
    id: `${VENTS}.booth4`, title: 'A year in booth four', land: L, sub: 'Hou, who collects the rent', when: { hours: [8, 20], done: [`${VENTS}.spit`] },
    asks: ['The scholar in the fourth booth took it for a week. That was a year ago. He pays on the first of each month, to the hour, and has never lit the furnace. “It is no business of mine,” says Hou, who has thought of nothing else since the spring. “Could you ask him whether he needs, I do not know, a match?”'],
    parts: [
      { is: 'marks', says: 'Look in at the fourth booth.', inOrder: true, marks: [
        at('door', 'The furnace is clean. The herbs lie next to it in order, eight little heaps, and have gone grey. He has kept the ash off them.'),
        at('wen', '“It is for my teacher’s eyes,” says Wen Huaijin. “He left me the recipe, and enough of one herb for one pill. There is no more of it anywhere. As long as I have not lit the fire, I have not spoilt it.”'),
        at('letter', 'By the door hangs a letter, much read. “Do not hurry on my account,” it says. “I have got used to the dark. I know by the sound now what sort of a bird it is.”'),
      ] },
      { is: 'choose', says: 'The vent breathes in and out under the cold furnace. What do you say to him?', options: [
        { id: 'light', label: '“Light it. I will stay with you.”', says: 'His hand shakes so much that you hold the wrist and he holds the taper. It takes until the evening. It comes out rather small, and grey, and perfectly good, and he has to sit down on the floor.' },
        { id: 'learn', label: '“Practise first, without the herb”', says: 'He stares at you. In a whole year it had not once crossed his mind that he might practise. By the time you are at the end of the row, booth four has gone off like a drum, and Hou is running. Wen Huaijin stands in the door of it, smiling all over a face with no eyebrows.' },
        { id: 'go', label: '“Your teacher would sooner have the visit”', says: 'He takes the letter down and reads it again from the beginning. He pays up to the end of the month, for he is an orderly man, and goes that same evening. The eight little heaps are still there. No one has wanted to sweep them up.' },
      ] },
    ],
  },

  // ---- Salamander's Ember Tomb
  {
    id: `${TOMB}.name`, title: 'The other half of the name', land: L, sub: 'Tang Shou, whose people came from here', keep: 'the whole name of a sect', use: { is: 'show', to: `${L}:twinBasinBaths.tian`, says: 'You say the whole of it to Lao Tian, who is in the cold pool up to his chin. “The Hall of the Ever Cool Spring,” he says after you, with his eyes shut. “And that was a school?” You say that it was. “I should have learned something there,” says Lao Tian.' }, when: { realm: 2 },
    asks: ['The top of a gate stands out of the black rock, and on it are two characters, as tall as you are: “Ever Cool”. The other two are down in the stone. “My grandfather knew them,” says Tang Shou. “He would not tell us. He said that we should laugh.” There may be something lying about that is small enough to have floated.'],
    parts: [
      { is: 'marks', says: 'Search the edge of the old flow.', marks: [
        at('tile', 'A roof tile, glazed blue. The maker has stamped the sign for water on the back.'),
        at('ladle', 'A long bronze ladle, the kind with which one drinks standing up. It is worn on one side by a great many mouths.'),
        at('step', 'One stair of white stone. Down the middle of it runs a groove that was not made by feet. Something had trickled there for a few hundred years.'),
      ] },
      { is: 'solve', says: 'A place with a ladle, in which something ran down the steps. Two characters are missing. Say them to him.', right: ['spring', 'hall'], wrong: 'He tries it on his tongue, and shakes his head. “I should have felt that,” he says.', turns: [{ id: 'fire', label: 'Fire' }, { id: 'hall', label: 'Hall' }, { id: 'spring', label: 'Spring' }, { id: 'sword', label: 'Sword' }, { id: 'gate', label: 'Gate' }] },
    ],
    end: '“The Hall of the Ever Cool Spring,” says Tang Shou. He looks at the black rock, and at the red light on the stairs, and at the heat standing over it all like glass. His face begins to go. He laughs until he has to hold on to the gate. “Oh, he was right,” he says. “He was right, the old devil. He should have told us.”',
  },
  {
    id: `${TOMB}.cup`, title: 'A cup of cold water', land: L, sub: 'Tang Shou, whose people came from here', when: { hours: [4, 10], done: [`${TOMB}.name`] },
    asks: ['Now that he knows, there is something that he would like to do. It is his knees again. The coldest water in the land is at Cooling Ford, where it comes down off Kunlun. It ought to get here while it is still worth calling cold.'],
    parts: [{ is: 'marks', inOrder: true, within: 420, holding: 'waterJar', marks: marks('falls', 'road', 'gate'), spoilt: { spilt: 'The ground drinks it before it has finished falling, and makes a sound like somebody saying “oh”. Go back to the falls.' } }],
    end: 'He pours it over the top of the gate, a little on each character. It should hiss. It runs down, and stands in the grooves, clear, for as long as it takes to look at it. “There,” says Tang Shou. Then it hisses.',
  },

  // ---- The Grotto Door
  {
    id: `${GROTTO}.line`, title: 'Who was here first', land: L, sub: 'Shao Wei, who keeps the list', when: { hours: [6, 22] },
    asks: ['The list blew into the vent. There is an hour left, five hopefuls, and five accounts of who came when. “I was asleep,” says Shao Wei. “You may as well know it. I need it in order, first to last, and I need it to be right, because Big Liang cries.”', '“I was not first,” says Big Liang, “but nobody came between me and the girl with the fan. She was in front.” “When I came there was one tent and no people,” says the boy with the drum. “I came last,” says the twin in blue. “My sister was here long before me.” “I had two people in front of me,” says the girl with the fan.'],
    parts: [{ is: 'solve', says: 'Put the five in order, from the first to the last.', right: ['drum', 'red', 'fan', 'liang', 'blue'], wrong: 'All five begin to talk. Big Liang’s lip is trembling. Shao Wei rubs it out.', turns: [{ id: 'liang', label: 'Big Liang' }, { id: 'fan', label: 'The girl with the fan' }, { id: 'blue', label: 'The twin in blue' }, { id: 'drum', label: 'The boy with the drum' }, { id: 'red', label: 'The twin in red' }] }],
    end: 'They stand in a line, in order, behind a door that is still shut, and all at once nobody has anything to complain of. It makes them very nervous. “You could sing something,” says Shao Wei.',
  },
  {
    id: `${GROTTO}.nest`, title: 'The ledge above the door', land: L, keep: 'a black feather that is warm on one side', use: { is: 'shelf', line: 'A black feather. In hard frost there is one clear patch on the window, round, at the height of this shelf. The cat has found out about it.' }, when: { realm: 2, done: [`${GROTTO}.line`] },
    asks: ['A phoenix nested here once, they say, down in the fire. But the swallows nest under the roof and not in the stove. High up over the cave there is a ledge, with a black fan burnt into the rock behind it. In all the years nobody on the list has looked up.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'crack' }, { id: 'chimney' },
      at('fan', 'You put your hand in the middle of the burnt fan. One feather, two, five, twelve. She sat with her back to the rock and her wings open. The scorching is darkest on the west side, where the wind comes from.'),
      at('small', 'Down by the edge there are little marks, all overlapping, as if somebody had been stamping. They get bigger, toward the drop.'),
    ], spoilt: { fell: 'You come down, and some of the mountain comes with you. The hopefuls clap. They took it for the opening. Begin at the crack.' } }],
    end: 'She was not guarding any treasure. She was keeping the wind off. It is a long way down, and the first time must have been terrible.',
  },

  // ---- The Ash Painter's House
  {
    id: `${PAINTER}.greys`, title: 'Four greys', land: L, sub: 'Old Hui', keep: 'a stick of Old Hui’s grey', use: { is: 'thing' }, pay: { itemId: 'pine_soot_inkstick' },
    asks: ['He paints with what comes down out of the sky, and nothing else. “There are four greys in a day,” says Old Hui, “and I have legs for one.” A bowl, a clean cloth, and the flat stone in front of the house: hold it out, and do not breathe on it.'],
    parts: [{ is: 'marks', holding: 'bowl', marks: [
      { id: 'dawn', hours: [4, 7], says: 'It comes down blue. You would not have called it blue before this.' },
      { id: 'noon', hours: [11, 14], says: 'White, dry, and very fine. It gets into the bowl and you do not see it arrive.' },
      { id: 'dusk', hours: [17, 20], says: 'Brown, with something in it that might be rose. It is the smiths in Cinderforge, he says, banking their fires.' },
      { id: 'night', hours: [22, 3], says: 'You hear this one. It is black and comes in flakes, with a tick, tick, on the rim.' },
    ] }],
    end: 'He looks from bowl to bowl as if somebody had brought him the children to say good night. “You breathed on the brown,” he says. “Leave it. It has a cloud in it now.”',
  },
  {
    id: `${PAINTER}.sit`, title: 'Sit still', land: L, sub: 'Old Hui', keep: { straight: 'a portrait in ash: somebody sitting very straight', window: 'a portrait in ash: somebody looking out of a window', talk: 'a portrait in ash: somebody in the middle of a word' }, use: { is: 'shelf', line: 'A face in seven strokes of ash. It must not be dusted. Of a morning you now and then catch it looking more like you than you do.' }, when: { hours: [8, 17], done: [`${PAINTER}.greys`] },
    asks: ['“It will not be handsome,” says Old Hui. “If you want handsome, my brother does that, for mountains. Sit down over there. Sit as you do when no one is looking. No. That is how you sit when no one is looking and you hope that they are.”'],
    parts: [
      { is: 'choose', says: 'How do you sit?', options: [
        { id: 'straight', label: 'Straight up, hands on your knees', says: 'He grunts. He seems to have expected it.' },
        { id: 'window', label: 'Turned away, to the window', says: '“Ah,” he says, and moves his stool round, and says nothing more until the light goes.' },
        { id: 'talk', label: 'However it comes, telling him something', says: 'He does not answer. But his brush stops now and then when you get to a good bit.' },
      ] },
      { is: 'marks', says: 'Stay as you are.', inOrder: true, marks: [{ id: 'stool' }, { id: 'done', after: 60 }], spoilt: { moved: 'You moved. There is now a person on the paper with two heads. He says that he has met some. He takes another sheet.' } },
    ],
    end: 'It is a face made of seven strokes, with a great deal of paper in between. You ask whether your ear is really like that. He looks at the paper, and at you. “Yes,” says Old Hui.',
  },
  {
    id: `${PAINTER}.wall`, title: 'Wash the wall', land: L, sub: 'Old Hui', keep: 'one painted stone out of forty paces of wall', use: { is: 'show', to: 'frostpeak:painterOfOneMountain.hao', says: 'Master Hao holds the stone out at the end of his arm, and then close to. “That is his hand,” he says. “He has forgotten everything that we were taught. Good.” You tell him about the bucket. “All forty paces?” he says. “All of it?” He has to put down his brush, he is laughing so much.' }, when: { every: { days: 20, on: 11 }, hours: [6, 18], done: [`${PAINTER}.greys`] },
    asks: ['Forty paces of white wall, and a year of his life on it: the shore, the ships, every single gull. On one day it is all washed off. “If I kept it, I should have to be careful,” says Old Hui. He holds out the bucket. You may choose one stone and leave it dry.'],
    parts: [{ is: 'marks', holding: 'bucket', inOrder: true, marks: [
      at('gulls', 'The gulls go first. For a moment they look as if they were flying in rain.'),
      at('ships', 'The ships. One of them has a man at the back, waving. You do him last.'),
      at('house', 'His own house, with the wall in front of it, and on that a very small wall, with something on it. You leave off peering and wash.'),
      at('stone', 'A stone with a boot on it, standing by itself on the sand. You go round it.'),
    ] }],
    end: 'It dries white from end to end. He knocks out your stone and puts a blank one in the hole. Then he sits down in front of it all, and rubs his knees, like a boy who has been told that he may.',
  },

  // ---- The Throat
  {
    id: `${THROAT}.four`, title: 'As far as the fourth post', land: L, sub: 'Warden Ni, at the chain', when: { realm: 2 },
    asks: ['She lets down the chain without a word, and holds up four fingers, and waits until you have held up four as well. Nine posts go down into the cleft. On the first is written “Listen”. On the second it says “No, listen”.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('post1', 'You hear your own feet, and your own blood.'),
      at('post2', 'You hear a wind, and there is none.'),
      { id: 'post3', after: 12, says: 'You stop walking, and it stops a little later. It was not an echo. An echo has the same number of steps.' },
      { id: 'post4', after: 15, says: 'It is breathing. In: the grit on the path creeps downhill. Out: it creeps back.' },
    ], spoilt: { ran: 'You are at the chain, and do not remember the path. Ni gives you water. “Everybody. Once,” she says, and holds up four fingers again. Go down slowly this time.' } }],
    end: 'You come up again. “Four,” says Warden Ni, and puts back the chain. Then she sits down, like somebody who has made a speech.',
  },
  {
    id: `${THROAT}.book`, title: 'Your line in the book', land: L, sub: 'The listening room', when: { realm: 2, hours: [20, 5], done: [`${THROAT}.four`] },
    asks: ['Behind the fourth post there is a room with a table and a book. For two hundred years somebody has sat here at night and made a stroke for every breath the mountain took. Nobody comes to do it now. Ni has the chain, and she cannot be at both ends of the path.'],
    parts: [
      { is: 'marks', says: 'Sit, and make a stroke for each breath.', inOrder: true, holding: 'brush', marks: [{ id: 'breath1', after: 20 }, { id: 'breath2', after: 18 }, { id: 'breath3', after: 16 }, { id: 'breath4', after: 14 }], spoilt: { left: 'You got up. The page has a gap in it now, and a gap in this book means something. She has you begin on a fresh line.' } },
      { is: 'choose', says: 'You turn back to the first page. There were twenty-three strokes in a night, two hundred years ago. You have made as many since supper. There is room at the end of the line for a remark.', options: [
        { id: 'number', label: 'Write down the number', says: 'You write it small. The one before you had written it small too. So had the one before that.' },
        { id: 'nothing', label: 'Write “Quiet night”', says: 'You leaf back. “Quiet night,” it says. “Quiet night.” “Quiet night.” They have been saying it to each other for two hundred years.' },
        { id: 'ask', label: 'Write “Does anybody read this?”', says: 'When you come again there is a word beneath it in a stiff, unpractised hand. “Yes,” it says. It must have cost her the whole evening.' },
      ] },
    ],
  },
  {
    id: `${THROAT}.nine`, title: 'The ninth post', land: L, sub: 'Warden Ni, at the chain', gives: { insight: 'fire' }, keep: 'a warden’s nod', use: { is: 'show', to: 'mirageSands:nineChainKiln.hao', says: 'You give him the nod, the short one. Warden Hao the elder has given it back before he is awake. Then he is awake. “Where did you get that?” he says. You tell him about a chain, and a seat at the end of a path. “Nine posts?” he says. “We have nine as well. Does hers talk?”' }, when: { realm: 4, done: [`${THROAT}.book`] },
    asks: ['This time she holds up nine fingers. Then she takes the key of the chain off her neck and hangs it round yours. In case, one supposes, you should want to let yourself out.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('post5', 'The writing on this one has melted.'),
      { id: 'post6', after: 10, says: 'The rock is soft to lean on. You stop leaning on it.' },
      { id: 'post7', after: 15, says: 'You breathe when it breathes. You had not decided to.' },
      { id: 'post8', after: 20, says: 'It misses a breath. In the quiet you hear the whole of the city, far up, going about its business: a dog, a hammer, somebody laughing. So that is what it can hear.' },
      { id: 'post9', after: 30, says: 'There is nothing on the last post at all. There is a seat, with a hollow worn in it. You sit, and look into the red until your eyes water.' },
    ], spoilt: { ran: 'Your feet took you. They are sorry, they say. Begin again from the fifth post.' } }],
    end: 'Warden Ni looks you in the face for a while. Then she nods, and moves along on her bench, out of the wind.',
  },

  // ---- Warm Snow Hermitage
  {
    id: `${SNOW}.sweep`, title: 'Snow to the left, ash to the right', land: L, sub: 'Mother Jiran', again: true, pay: { itemId: 'steamed_spirit_rice' }, when: { hours: [5, 9] },
    asks: ['On this ledge it snows and it ashes, both at once, out of one sky. The white goes to the left of the path and the grey to the right. “Why?” you ask. “So as not to have grey snow,” says Mother Jiran. She has had thirty years to think of a better reason.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'broom', marks: marks('white1', 'grey1', 'white2', 'grey2', 'white3', 'grey3', 'gate'), spoilt: { mixed: 'That is mud. She does not say so. She takes the broom, sweeps it over the edge, where the wind may sort it out, and gives you the broom back.' } }],
    end: 'From the gate you look round. The upper end is covered again already, white and grey, all the way down. She leans her chin on the broom and looks at it with every sign of pleasure.',
    later: {
      asks: ['It has come down in the night, white and grey, all over the path. Mother Jiran holds out the broom. The white goes to the left.'],
      ends: [
        'Sister Kong has followed you down to the gate with a cup. She looks back up the path, which is covered again, and lifts her shoulders.',
        'A line of prints goes up the clean part behind you, three toes and a tail. Whoever it was has kept to the middle.',
        '“That is straight,” says Mother Jiran. Then she takes the broom, and does the gate step over again herself.',
      ],
    },
  },
  {
    id: `${SNOW}.quiet`, title: 'A day without a word', land: L, sub: 'Mother Jiran', keep: 'a wooden tag on a string, and a day nobody can tell you about', use: { is: 'show', to: 'frostpeak:templeOfTheFallingWater.cook', says: 'Auntie Fen turns the tag over, to see what is written on it. “WHAT DOES IT DO?” she shouts. You hang it round her neck. She opens her mouth, looks down at the tag, and shuts it again. She goes about like that until the soup boils over. The four monks have never seen anything like it.' }, when: { hours: [5, 9] },
    asks: ['You hang a wooden tag round your neck, and after that nobody expects anything of you until the evening bell. It is not a punishment. People come up from Cinderforge for it, and book weeks ahead. The nuns will not try to catch you out. The world will do that by itself.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'tag' },
      { id: 'carter', after: 15, says: 'A carter on his way to Kunlun asks you the road. You point. He says, “Lovely morning.” You agree with him, with your whole face.' },
      { id: 'soup', after: 15, says: 'There is a fly in your soup. You look at it, and it looks at you. There is nothing to be said, and for once you notice that.' },
      { id: 'joke', after: 15, says: 'Sister Wuchen tells the others a story, and you know a better end to it. It goes round and round in you until the middle of the afternoon. Then it is gone, and it has left a great deal of room.' },
      { id: 'bell', hours: [17, 21] },
    ], spoilt: { spoke: '“Bless you,” said somebody. “Thank you,” said you. The tag comes off, and goes on its nail. Try it another time.' } }],
    end: 'The bell has ash in it, and goes “tock”. You take off the tag. They all look at you, politely, in case there is something. You look back at them. After a while Mother Jiran passes you the bread, and the tag with it, to take home.',
  },
  {
    id: `${SNOW}.stove`, title: 'The man who is afraid of the stove', land: L, sub: 'Sister Shaoyan, in the kitchen', when: { hours: [15, 20] },
    asks: ['Zeng Lu burnt down a street in Cinderforge when he was twenty. No one was hurt. He has never been able to say why. He came up here because it snows. “He washes up, he chops, he carries,” says Sister Shaoyan. “He has never lit the stove. I am seventy-four. I would like one day to come into a warm kitchen.”'],
    parts: [
      { is: 'marks', says: 'Stand with him in the kitchen door.', inOrder: true, marks: [
        at('kindling', 'He lays the wood himself, very well. He would, he says. He has it all in his hands still.'),
        at('taper', 'He takes the taper and holds it as one holds a snake. He asks you to talk about something. You talk about boots.'),
        { id: 'stand', after: 20, says: 'He gives you back the taper. It is not lit. “That is further than last year,” he says, and he is wet through.' },
      ] },
      { is: 'choose', nextDay: true, says: 'He is standing at the stove already when you come. How do you help him?', options: [
        { id: 'water', label: 'Set every bucket in the house round him', says: 'There are fourteen. He counts them, twice. Then he lights it, with his eyes open, and stands there in a ring of buckets like a man on an island, and looks.' },
        { id: 'hand', label: 'Put your hand over his', says: 'It is lit before either of you has thought about it. You both go on holding the taper, long after it has gone out.' },
        { id: 'leave', label: 'Go outside, and shut the door', says: 'You sit on the step in the white and the grey. It is a long time. Then there is a smell of smoke, and it does not get any stronger, and someone in there has begun to chop an onion.' },
      ] },
    ],
    end: 'Sister Shaoyan comes down in the morning. She stands in her warm kitchen and says that it is a bit close in here, and somebody might open a window. She has to say it with her back to you.',
  },

  // ---- Ash Crane Rookery
  {
    id: `${CRANES}.egg`, title: 'The ninth nest', land: L, sub: 'Lin Que, who counts', when: { hours: [6, 18] },
    asks: ['The ground hatches the eggs, so the birds need only turn them. But the ground has shifted. At the ninth nest it has grown too warm, and the cranes, who are very clever about fish, have not noticed. “You have to move it one arm’s length,” says Lin Que. “I have short arms. Also, there is a scorpion. And if you draw anything that shines, every one of them goes up, and that is forty eggs.”'],
    parts: [
      { is: 'marks', says: 'Get between the scorpion and the nest. That is all. You need only be larger than it is.', inOrder: true, marks: [{ id: 'crouch' }, { id: 'between' }, { id: 'waited', after: 25, says: 'It raises its tail at you, and you go on being there. It thinks about it. In the end it goes round by the other side of the ridge, as if it had been going to.' }], spoilt: { drew: 'Something shone. The whole ledge goes up like a slammed door, and it takes an hour for them to forgive the sky. Begin again.' } },
      { is: 'marks', says: 'Now the egg.', inOrder: true, holding: 'craneEgg', marks: [at('lift', 'It is heavier than it looks. Something in it turns over, and settles against your palm.'), { id: 'set' }] },
    ],
    end: 'The mother comes back and stands looking at the place where it was, and then at the place where it is. She walks round it, twice. She looks at you, hard, sideways, out of one round orange eye. You get the feeling that you have been counted.',
  },
  {
    id: `${CRANES}.count`, title: 'Forty nests from a hide', land: L, sub: 'Lin Que, who counts', pay: { stones: 6 }, again: true, when: { hours: [5, 10] },
    asks: ['Five holes are cut in the hide, and from each of them you can see some of the nests. What she needs is not how many there are. She knows that. “I can only look out of one hole,” says Lin Que, “and that is when somebody does something at another. You take the book. Stay at each until somebody has done something. They always do.”'],
    parts: [{ is: 'marks', says: 'Look out of all five holes, and write down who does what. Stay low.', holding: 'notebook', marks: [
      { id: 'holeLeft', after: 6, says: 'All of them are asleep on one leg. One wakes, changes legs, and goes to sleep again.' },
      { id: 'holeEdge', after: 6, says: 'Somebody has brought a stick. Somebody else does not want it. It is put down between them, where both can see it.' },
      { id: 'holeMiddle', after: 6, says: 'Two of them are quarrelling over a feather. It belongs to a third, who has not noticed yet.' },
      { id: 'holeLow', after: 6, says: 'The ash has drifted in all night, and lies on every back. One shakes herself, and then all the neighbours have to.' },
      { id: 'holeEast', after: 6, says: 'You write, and when you look up again somebody is watching you write, sideways, out of one round orange eye. You put that down as well.' },
    ], spoilt: { stood: 'You stood up. Forty heads come round. Nobody is asleep now, and nobody is quarrelling. Get down, wait until they have forgotten you, and begin a new page.' } }],
    end: 'She reads it through: nest, hour, what. She has four summers’ worth of these. When you ask her what it is for, she thinks. “So that somebody noticed,” she says.',
    later: {
      asks: ['“Five holes, one of me,” says Lin Que, without turning round. She holds out the book behind her.'],
      ends: [
        'She copies it into the big book: nest, hour, what. Then she gives you half her lunch. It is fish.',
        '“I had that one down as asleep,” says Lin Que, and is cross with herself until the next quarrel starts.',
        'She copies it out, and draws the bird next to it. It looks like an umbrella. She sees you looking, and shuts the book.',
      ],
    },
  },
  {
    id: `${CRANES}.leaving`, title: 'All of them, in one minute', land: L, sub: 'Lin Que, who counts', gives: { insight: 'wind' }, keep: 'a count book with your name in it', use: { is: 'opens', at: 'blackwindMarsh:threeChimneys.chimneys', says: 'On the middle chimney, in the old stork’s nest, stands somebody long and grey, explaining something to the neighbours. You look him up in the book. “Nest 4: he brought a stick.” He has it with him. It is the same stick.' }, when: { every: { days: 24, on: 16 }, hours: [4, 7], done: [`${CRANES}.egg`] },
    asks: ['“It is today,” says Lin Que. She could not tell you how she knows. She has on her good coat. For half the year they stand here and quarrel over fish heads, and then one morning they go to the marsh at Blackwind, and she never manages to count them, since it is over so fast. You take the left half of the sky.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'hide' }, { id: 'hush', after: 20, says: 'They stop, all of them, in the middle of whatever they were saying. Forty nests, and you can hear the ash come down.' }, { id: 'gone', after: 12 }], spoilt: { left: 'You had gone for your scarf. When you come back there is a ledge, and some straw. She lets you begin again: she says that they do it again for her, sometimes, behind her eyes.' } }],
    end: 'A wall of wind goes by, with voices in it. You counted seven. “I had nine,” says Lin Que. Her hat has gone too. The last of them makes a turn over the hide that it had no need to make. She writes: “All.”',
  },

  // ---- The Barefoot Mile
  {
    id: `${MILE}.two`, title: 'The first two flags', land: L, sub: 'Old Jiao, who has terrible feet', when: { hours: [6, 19] },
    asks: ['“Shoes on the shelf,” says Old Jiao. “Pride next to them. You put your heel down first and you put it down as if somebody were asleep in the room underneath. And you stop when I say, and not when you say.” The stones are warm here, like a loaf. Further along there is air standing over them that you can see.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'bath' },
      at('flag1', 'It is really very pleasant. You could do this all day.'),
      at('flag2', 'You notice that you are walking rather fast. “That is not you,” calls Old Jiao. “That is your feet. Who is taking whom?”'),
      { id: 'back' },
    ], spoilt: { ran: 'You ran. Everybody runs. You are given a bucket for each foot, and nobody laughs, because the last who laughed is still at the first flag.' } }],
    end: 'He has you turn up your soles, and studies them like a letter. “They will write to you tonight,” he says.',
  },
  {
    id: `${MILE}.six`, title: 'A flag further each day', land: L, sub: 'Old Jiao, who has terrible feet', gives: { body: true }, keep: 'your name on the sixth flag', use: { is: 'show', to: `${L}:barefootMile.hong`, says: 'You point it out to Hong, from the first flag. He shades his eyes. He cannot read it from here, but he can see that something is written there. “What do the letters do when it blows?” he says. You say that they hold on. He looks down at his feet, and seems to be telling them.' }, when: { realm: 2, hours: [6, 19], done: [`${MILE}.two`] },
    asks: ['There are four more flags, and you get one a day. “Tomorrow you will be able to do two,” says Old Jiao, “and you will do one.” The quickest pupil he ever had did all six on her first morning. She could not stand up again until the new year.'],
    parts: [
      { is: 'marks', says: 'To the third flag. Breathe out as the foot comes down.', inOrder: true, marks: marks('bath', 'flag3', 'back'), spoilt: { ran: 'You held your breath, and then you ran. The bucket is ready.' } },
      { is: 'marks', nextDay: true, says: 'To the fourth. Do not look at your feet. They know that you are worried.', inOrder: true, marks: [{ id: 'bath' }, at('flag4', 'You stopped counting the steps somewhere. The view from here is excellent, and you had not seen it.'), { id: 'back' }], spoilt: { ran: 'You looked down. The bucket is ready.' } },
      { is: 'marks', nextDay: true, says: 'To the fifth, and there you stand still, for as long as it takes to say your own name.', inOrder: true, marks: [{ id: 'bath' }, { id: 'flag5' }, { id: 'stood', after: 6, says: 'It is a long name when you come to say it properly.' }, { id: 'back' }], spoilt: { ran: 'You got as far as the first half of it. The bucket is ready.' } },
      { is: 'marks', nextDay: true, says: 'To the sixth. Take as long as you like. That is the whole of the lesson.', inOrder: true, marks: [{ id: 'bath' }, { id: 'flag6', after: 25 }, { id: 'bench' }], spoilt: { ran: 'So near. He looks almost pleased. “You will enjoy it tomorrow, then,” he says. Begin again at the bath.' } },
    ],
    end: 'From the bench they look very small: five pupils, and an old man with his feet in a tub, who has put up his hand. He writes your name on the flag himself, with the brush between his toes.',
  },
  {
    id: `${MILE}.stop`, title: 'When to stop', land: L, sub: 'Duan Xiaoshi, his best pupil', when: { hours: [6, 19], done: [`${MILE}.two`] },
    asks: ['She has reached the fifth flag every day for a year, and turned round there. The others say that she is afraid. Old Jiao says nothing, and says it loudly. “Walk out with me,” says Duan Xiaoshi. “I want to show you something, and I do not want to be told what it is.”'],
    parts: [
      { is: 'marks', inOrder: true, says: 'Walk with her to the fifth flag.', marks: [{ id: 'bath' }, { id: 'flag5' }, at('look', 'She looks at the bench at the end, not far off now, and at the sixth flag. “When I have sat on it,” she says, “I shall be somebody who has finished. I have been so happy, walking here.”')] },
      { is: 'choose', says: 'The stones are very hot. She is standing on them as if they were a rug.', options: [
        { id: 'sit', label: 'Go on, and sit on the bench with her', says: 'It is just a bench. There is a nail sticking out of it. She laughs, and rubs her leg, and looks past the bench, where the ash plain goes on and on with nobody’s flag in it. The next day she brings a seventh.' },
        { id: 'back', label: 'Turn round with her', says: 'You go back together, heel first. Old Jiao watches you come. “Now that,” he says to the other four, “is somebody who knows when to stop.” Then, lower, as you go by: “I never sat on it either.”' },
        { id: 'tell', label: 'Tell her that she is afraid', says: 'She thinks about it honestly, for so long that you begin to hop. “Yes,” she says at last. “I just wanted it to be something else.” She walks back on her own. You are carried.' },
      ] },
    ],
  },

  // ---- Ashen Wanderers' Fire
  {
    id: `${FIRE}.masks`, title: 'Who they were', land: L, sub: 'At the fire', gives: { insight: 'karma' }, when: { hours: [18, 5] },
    asks: ['They put the lanterns out when they saw you. They left the fire burning, because it is never let out. A row of masks hangs behind it. An old man moves along the log. “There is a rule here,” he says. “You may ask anybody who they were. You may not ask what they did.”'],
    parts: [{ is: 'marks', need: 4, marks: [
      at('gan', 'Gan was a baker. He still wakes at three. He goes and looks at the river until it is light, with his sleeves rolled up.'),
      at('mei', 'Mei was the mask at the end, with the crack. Before that she had been a bride. She says that both of them were hot and hard to see out of.'),
      at('ninth', '“I was ninth,” says a man. That is all he has to tell. There were nine of them, and he had thought himself lucky to be let in.'),
      at('cinder', 'The old man taught sums at a village school. Twelve of the masks on the string were in his class. “I went to fetch them home,” he says. “It took me rather a long time.”'),
      at('girl', 'The girl is six, and was never anybody else. She wishes to know who you were.'),
    ] }],
    end: 'You tell them. It is shorter than you had thought. Somebody has lit the lanterns again.',
  },
  {
    id: `${FIRE}.watch`, title: 'A watch for a meal', land: L, sub: 'Uncle Cinder', pay: { itemId: 'roast_beast_meat' }, again: true, when: { hours: [20, 24] },
    asks: ['“We sleep badly,” says Uncle Cinder. “It is not from fear. We used to be what one is afraid of, and nobody has taken it over.” If somebody who is not one of them walks round the camp at night, he says, it helps. There is meat in it for you.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'lantern', marks: [{ id: 'river' }, { id: 'willow', after: 10 }, { id: 'road', after: 10 }, { id: 'masks', after: 10 }, { id: 'dawn', hours: [4, 7] }], spoilt: { left: 'You went off after a noise. When you come back they are all sitting up, very straight, each being sure that the others were asleep. Begin again from the river.' } }],
    end: 'Fourteen people are snoring, and two children, and not in time. Gan comes back up from the river with his sleeves rolled down. “I overslept,” he says. He says it to everybody, all through breakfast.',
    later: {
      asks: ['It is getting dark, and they have begun to look at the edges of the camp. “If you would walk round it,” says Uncle Cinder. “There is meat.”'],
      ends: [
        'They are all snoring but Doudou, who waves to you from under her blanket, and shuts her eyes again at once.',
        'In the morning Yuan goes along the log and counts everybody. It comes out right. He sits down and eats.',
        'Your meat has been kept warm, with a plate over it, and a stone on the plate, and Gan sitting next to the stone.',
      ],
    },
  },
  {
    id: `${FIRE}.hunter`, title: 'The hunter', land: L, sub: 'Mei, who was a bride', keep: { here: 'a mask with a crack in it', gone: 'a drawing of a mask, coming apart at the folds', sit: 'two small paper masks, tied back to back' }, use: { here: { is: 'shelf', line: 'A mask with a crack in it, with its face to the wall. In the spring you turn it round for a day, to see whether the crack has got any longer. It has not.' }, gone: { is: 'opens', at: 'fallenBattlefield:orderOfTheLevelGrave.field', says: 'It wants only a very small hole, for one sheet of paper. “Whose is it?” says the bearer who has lent you a spade. You say that you were not told what she was called when she wore it. The bearer thinks about that, and lays a stone. It is exactly as large as all the others.' }, sit: { is: 'opens', at: 'fallenBattlefield:shrineOfBothArmies.altars', says: 'There is a nail at the corner, where the two altars meet, and you hang them on that. One of them looks at the hill, and the other at the river. Then the wind turns them round. You wait until they have settled, but it does not look as if they meant to.' } }, when: { hours: [17, 23], done: [`${FIRE}.masks`, `${FIRE}.watch`] },
    asks: ['A man has been asking along the river for six days. He has a sword, and a drawing. It is a good drawing. It is of the mask at the end, and there is a crack in it. He will be at the ford by dark. “He had a brother,” says Mei. She has her hands in her lap, and is not going to run.'],
    parts: [
      { is: 'marks', says: 'Meet him at the ford.', marks: [at('ford', 'He is younger than you had expected, and has a cold. He shows you the drawing. He has carried it so long that it is coming apart at the folds. “I never saw a face,” he says. “If I saw a face, I think that I should know what to do.”')] },
      { is: 'choose', says: 'Up on the bank the lanterns have gone out. The fire has not.', options: [
        { id: 'here', label: '“She is up there. Her name is Mei.”', says: 'He goes up. You hear nothing for a long while. When you come to the fire they are sitting with it between them, and she is telling him, all of it, in a flat clear voice. He asks questions. The sword is lying in the grass, and the little girl has put a flower on it. In the morning he goes. He does not forgive her. He says so. He says that he will come again in the spring.' },
        { id: 'gone', label: '“The one in that mask is dead”', says: 'You believe that it is true, and you see that he half believes it. He gives you the drawing. You hear him blow his nose for some way down the road. Mei burns the mask that night. It takes a long time to catch. In the ashes it is still looking at people, so she turns it over.' },
        { id: 'sit', label: '“Come and eat something”', says: 'He is given a bowl, and a place on the log. No one tells him, and no one hides it. He looks at the string of masks, and he counts the people. It gets late. “It is one of you,” he says. “Yes,” says Mei. He finishes his soup. He is there the next night too. There is one more mask on the string now. It is only paper, and folded, with a drawing on it. Out of what was left over the little girl has made you two small ones.' },
      ] },
    ],
  },

  // ---- Twin Basin Baths
  {
    id: `${BATHS}.bathe`, title: 'Hot, then cold, then hot', land: L, sub: 'Auntie Nuan', gives: { body: true }, again: true, when: { hours: [8, 23] },
    asks: ['“You go into the hot until you do not know where you stop,” says Auntie Nuan. “You go into the cold until you do. Then the hot again. And you do not say ‘aah’. I have a dozen people in there, and if one of them says it, they all begin.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'hot' }, { id: 'cold', after: 30 }, { id: 'hot2', after: 12 }, { id: 'towel', after: 30 }], spoilt: { aah: '“Aah,” says somebody. It was you. “Aah,” says the whole pool, one after the other, and Auntie Nuan has put down her tray and is looking for whoever it was.' } }],
    end: 'You lie on the warm stones in a towel. Thoughts come by, look at you, and go on to somebody else.',
  },
  {
    id: `${BATHS}.pipe`, title: 'The wall between the pools', land: L, sub: 'Auntie Nuan', keep: 'your own nail in the bath house', use: { is: 'show', to: `${L}:twinBasinBaths.qiang`, says: 'Qiang looks at the nail, and then at your towel. “It has got no mark on it,” he says. The whole bath turns round to look. There must be a mark, or it might be anybody’s. They talk it over for an hour, up to their chins in the water, and nobody asks you.' }, when: { hours: [6, 12] },
    asks: ['The hot has got into the cold, and the cold into the hot, and what is left is two pools of soup. The pipe in the wall has split. She has a new length of it, some pitch, and firm views. “Stop them both before you touch it. The hot one first, for the cold will wait and the hot will not. Then the old pipe comes out, and then the new one goes in. And when you let them back, let the cold in first, or you will crack it, as he did.” She means her husband.'],
    parts: [{ is: 'solve', says: 'She has rolled up her sleeves, and is standing well back. “Well?” she says.', right: ['shutHot', 'shutCold', 'pull', 'fit', 'openCold', 'openHot'], wrong: 'There is a sound like a very large man saying “well”. You are sitting in the cook house, with a bucket. Begin again.', turns: [
      { id: 'fit', label: 'Fit the new pipe' }, { id: 'openHot', label: 'Let the hot in' }, { id: 'shutCold', label: 'Stop the cold' }, { id: 'pull', label: 'Pull out the old pipe' }, { id: 'openCold', label: 'Let the cold in' }, { id: 'shutHot', label: 'Stop the hot' },
    ] }],
    end: 'She puts one hand in each pool and stands with her eyes shut. Then she goes and knocks a nail into the wall, between the miners’ nails, and hangs a towel on it. It has been washed so often that you can see through it. It must be one of the good ones.',
  },
  {
    id: `${BATHS}.talk`, title: 'What people say in baths', land: L, sub: 'The gentleman with the very good towel', when: { hours: [16, 23], done: [`${BATHS}.bathe`] },
    asks: ['Everybody at the Baths knows that the gentleman in the corner is an elder of the Hundred Pills. He is in disguise. He has on a false beard, which floats. Nobody would dream of mentioning it. “I am a dealer in turnips,” he tells you. “Tell me, stranger. What do the common people say about the great sect in the valley?”'],
    parts: [
      { is: 'marks', says: 'Listen for a while.', marks: [
        at('miner1', '“They pay late,” says a miner, looking hard at the ceiling, “but they do pay.”'),
        at('miner2', '“That new salve is no good at all,” says another, rather loudly. “It is the old one that worked. If anybody were to ask me. Nobody will.”'),
        at('miner3', '“My girl got in, in the spring,” says a third. “She writes that the elders are frightening, but one of them always leaves his supper for the apprentices. He says that he has an ulcer. He has had it for thirty years.” The turnip dealer has gone under water.'),
      ] },
      { is: 'choose', says: 'He comes up again. His beard is under his ear. “Well?” he says.', options: [
        { id: 'true', label: 'Tell him about the salve', says: '“The old one,” he says slowly. “I knew it. I told them so.” By the next month it is the old one again. There is a turnip on the label.' },
        { id: 'supper', label: 'Tell him that they know about the supper', says: 'He is silent. He is going red, from the neck up, and it is not the water. “That would be some other elder, I expect,” says the turnip dealer.' },
        { id: 'beard', label: 'Tell him about his beard', says: 'He puts up a hand and feels for it. There is a stillness in the bath house. A dozen people are studying their toes. “Thank you,” he says with great dignity, and he puts it back, upside down.' },
      ] },
    ],
  },

  // ---- Leeward
  {
    id: `${LEE}.batch`, title: 'A batch of your own', land: L, sub: 'Qu Jing, grower', keep: { early: 'a tin of your own tea, rather green', smell: 'a tin of your own tea', late: 'a tin of your own tea, rather black' }, use: { is: 'show', to: 'thousandIsles:isleWithNoName.grandmother', says: '“What is that?” she says. You say that it is tea. You have brought it for her. The Ferryman’s Grandmother holds the tin in both hands. In all these years they have brought her swords, questions and a goat. “Well,” she says. “Well. Then I had better put the kettle on.” It is on.' }, when: { hours: [4, 8] },
    asks: ['She has not raised her voice, and yet you have heard every word from the other side of the terrace. “Two leaves and a bud,” says Qu Jing. “Use the pad of the finger, not the nail. The nail bruises. By lunch everyone would taste your nail.”'],
    parts: [
      { is: 'marks', says: 'Pick a basket while the dew is on.', holding: 'teaBasket', marks: marks('row1', 'row2', 'row3', 'row4') },
      { is: 'marks', says: 'Spread it in the loft, wait until it has gone limp, and roll it.', inOrder: true, marks: [{ id: 'spread' }, { id: 'limp', after: 40, says: 'It has begun to smell of something. Fruit. An apple, in the next room.' }, { id: 'rolled' }] },
      { is: 'choose', says: 'It is in the pan. Your bare hands are in there with it, and they are the only clock you have. When does it come out?', options: [
        { id: 'early', label: 'When it stops sticking', says: 'It is very green and a little cross. “It will be good in a year,” says Qu Jing. “So will you.”' },
        { id: 'smell', label: 'When the smell goes', says: '“Goes?” she says. She bends over the pan. For the length of one breath there is no smell at all, and then the other one comes, the one that will stay. You have it out just between the two. She does not say anything. She gets down a better tin.' },
        { id: 'late', label: 'When your hands have had enough', says: 'It is black, and tastes of smoke and stubbornness. The carters from the sea road love it. They have asked whether there is any more, and she has had to say that it was an accident.' },
      ] },
    ],
  },
  {
    id: `${LEE}.pans`, title: 'Eleven pans and a sleeping village', land: L, sub: 'Bi Yun, at the tea house', again: true, pay: { stones: 5 }, when: { hours: [12, 15] },
    asks: ['After lunch Leeward sleeps, all of it, with the doors open. A pedlar has left eleven tin pans at the bottom of the lane, on a string, for the tea house at the top. There is no wind here. There has never been any wind. A child turning over in bed is heard at the spring.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'pans', marks: marks('pans', 'dogStep', 'gravel', 'loft', 'teaHouse'), spoilt: { clang: 'It is not a loud clang. It goes up one side of the valley and down the other, and every door has a face in it. No one reproaches you. That is the worst of it. They all lie down again, and so may you begin again.' } }],
    end: 'You set the last one down on the counter. Bi Yun looks at you with her finger on her lips and real admiration. Then Grandmother Mo, who is deaf, comes out of the back room and says “IS THAT THE PANS?”',
    later: {
      asks: ['The pedlar has been again. Eleven new pans lie at the bottom of the lane, on a string, and the whole village is asleep. Nobody has the heart to tell him that the old ones are still good.'],
      ends: [
        'Bi Yun has laid a folded blanket on the counter. Neither of you breathes until the last one is down.',
        'Half way up, Luoluo was sitting on a step, humming. He saw the pans, and put both hands over his mouth, and you went by.',
        'Grandmother Mo is waiting at the top with a spoon. Bi Yun gets to her in time.',
      ],
    },
  },
  {
    id: `${LEE}.side`, title: 'Which side of the hill', land: L, sub: 'Bi Yun, at the tea house', again: true, when: { hours: [8, 20], done: [`${LEE}.batch`] },
    asks: ['Four cups, and all of it is this week’s tea. “They do not talk about the weather here,” says Bi Yun. “We have none. So we talk about this.” She pushes one of the four across to you and folds her hands. At the next table two growers have left off breathing.'],
    parts: [{ is: 'guess', says: 'Where did this one grow?', tries: 2, wrong: 'At the next table somebody lets out his breath. It is the most noise that anybody has made in here all day.', among: [
      { id: 'spring', label: 'By the spring', tell: 'It is gone at once. You look into the cup, to see whether you had drunk it. A moment later you notice that you can taste the cup.' },
      { id: 'east', label: 'On the east side', tell: 'It is brisk, and thin, and gone to the front of your teeth. It has been up since five.' },
      { id: 'wall', label: 'Under the old wall', tell: 'It is warm, and there is something dusty at the back of it, like a cat that has been lying in the sun.' },
      { id: 'old', label: 'Off the oldest bushes', tell: 'For a while there is nothing. You put it down and say so. You are half way through the sentence when it arrives.' },
      { id: 'steep', label: 'From the steep end', tell: 'It pulls your cheeks in. Then it lets go of them, one after the other.' },
      { id: 'shrine', label: 'Behind the shrine', tell: 'It smells of more than it tastes of. You go back to the smell, to make sure, and get some up your nose.' },
    ] }],
    end: '“Yes,” says one of the growers. All down the lane, one after another, you can hear people telling each other.',
    later: {
      asks: ['Four cups, and this week’s tea. Bi Yun has pushed one of them across before you are properly sitting. At the next table they have stopped breathing already.'],
      ends: [
        'One of the growers takes out a coin, very slowly, so that it should not ring, and pays the other.',
        'Bi Yun turns the cup over, to show you the mark on the foot. At the next table they begin to breathe again.',
        'There is a whisper in the lane, and the same whisper further up. By the time you have found your hat they know it at the spring.',
      ],
    },
  },

  // ---- False Light Shore
  {
    id: `${LIGHT}.lamp`, title: 'Put out the light', land: L, gives: { karma: 1 }, when: { realm: 3, hours: [21, 4] },
    asks: ['It is a good lamp on a bad beach. Seen from the water, it says: harbour. They have it on wheels, so that it can be where the rocks are. Fourteen people live off what comes in, and most of them are asleep. A ship is out there tonight. You can see her turn her head.'],
    parts: [{ is: 'marks', inOrder: true, within: 150, marks: [
      { id: 'crates' }, { id: 'nets' },
      at('sleeper', 'Somebody is lying across the path. He says, “Is it my turn?” You say that it is not. He is very grateful, and turns over.'),
      { id: 'wheels' }, { id: 'wick' },
    ], spoilt: { seen: 'A shout, and boots. They are not good fighters, but there are a great many of them, and it is their beach. You have to swim for it. Come at it again.' } }],
    end: 'You wet your fingers and pinch the wick. It is astonishing how dark it is, and how far out you can suddenly see. For a while the ship stands still, like somebody who has lost the word they were about to say. Then she turns away, to sea, where nothing is waiting for her.',
  },
  {
    id: `${LIGHT}.two`, title: 'Two who want to leave', land: L, sub: 'Xu Pan, who pushes the beacon', keep: 'a ledger with sand in it', use: { is: 'show', to: 'thousandIsles:keelrest.she', says: 'Clerk She opens it, and lays her list of ships that are late beside it, and puts one finger on each. She does not look up again. “Eleven,” she says at last. “Eleven houses have been laying a place.” She counts you out your money, and does not notice that you leave it lying.' }, when: { realm: 3, hours: [21, 4], done: [`${LIGHT}.lamp`] },
    asks: ['“I only push it,” says Xu Pan. “That is what I tell myself. I push it to the left, and I push it to the right.” There are two of them, he and the boy who does the writing. They have the ledger: every ship, what she carried, and who bought it. At Keelrest somebody would give a year’s pay to read that. They need an hour’s start, and somebody walking behind them who does not mind being seen.'],
    parts: [
      { is: 'marks', says: 'Along the waterline, so that the sea takes the prints.', inOrder: true, marks: [
        { id: 'huts' },
        at('wrecks', 'A row of figureheads is stuck in the sand up to the chest. They have been using them to dry shirts on. The boy takes the shirts off as he goes by. He does all of them. You wait for him.'),
        { id: 'point' },
        at('road', 'On the road Xu Pan stops, and looks at his hands, and moves them a little to the left and a little to the right. “Keelrest is that way,” you say.'),
      ], spoilt: { seen: 'They have missed the boy. He is the only one who can count. You lead them a dance along the beach until they are tired of it, and come round again to the huts.' } },
      { is: 'choose', says: 'In the store there is still the cargo of the last ship: sixty bales, with a name on every one. There is nobody here just now to say what becomes of it.', options: [
        { id: 'return', label: 'Send it to the names on the bales', says: 'It takes three carts, and the rest of the night. For a year letters come to you in handwriting that you do not know. One of them says only, “It was for the wedding, and it was in time.”' },
        { id: 'leave', label: 'Leave it, and leave the door open', says: 'By the morning it is gone. Two of the wreckers have gone too, in the other direction, each with one bale and his good shirt on. There were names on the bales. You would like to think that they can read.' },
        { id: 'keep', label: 'Take one bale for your trouble', says: 'It is a fine blue cloth. There is something sewn into the hem: a name, a child’s, in big stitches. You carry it as far as the second milestone. In the end you knock at the first house that has small shirts on the line.' },
      ] },
    ],
  },
];
