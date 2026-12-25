// DRAFTS: what is done at the new places of the Southern Wilds (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). Who stands there is
// spots/lands/southernWilds.ts. The owner said yes to them on 25 December 2026, and what ships is written from here.
import type { Mark, Task } from '../types';

const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const L = 'southernWilds';

export const SOUTHERN_WILDS_TASKS: Task[] = [
  // ---- The Tents of Long Grass
  {
    id: `${L}:tentsOfLongGrass.guest`, title: 'How to come in', land: L,
    asks: ['Outside the great tent a very small boy has hold of your sleeve. He has been told to see to it that you do nothing dreadful. “Iron stays outside,” he whispers. “Then the fire. The fire is older than the chief, so you bow to it first. Then you drink. If you talk before you drink, it is just noise. Then you tell your news. And your name comes last, so that we know by then whether to remember it.”'],
    parts: [{ is: 'solve', right: ['iron', 'fire', 'milk', 'news', 'name'], wrong: 'Eighty people look politely at the roof. The boy leads you out by the sleeve, and in again.', turns: [
      { id: 'name', label: 'Give your name' }, { id: 'milk', label: 'Drink what you are handed' }, { id: 'iron', label: 'Leave your blade at the post' }, { id: 'news', label: 'Tell your news' }, { id: 'fire', label: 'Bow to the fire' },
    ] }],
    end: 'It is mare’s milk, and it bites. “We knew your name,” says the chief. “It was the news that we wanted. Give our guest the good cushion. No, the other good cushion. The dog has had that one.”',
  },
  {
    id: `${L}:tentsOfLongGrass.wrestle`, title: 'Belts', land: L, again: true, gives: { body: true }, when: { hours: [8, 20], done: [`${L}:tentsOfLongGrass.guest`] },
    asks: ['You take hold of Muren’s belt, and Muren takes hold of yours. After that nothing happens at all. “They are talking,” somebody explains to a child.'],
    parts: [{ is: 'guess', says: 'He is going to try something. What?', tries: 2, wrong: 'Sky. Grass. Muren’s face, upside down and full of concern.', among: [
      { id: 'push', label: 'He will push', tell: 'His back heel has found itself a tuft of grass, and is settling in.' },
      { id: 'pull', label: 'He will pull', tell: 'He has let his weight sink over his heels, like somebody about to sit down.' },
      { id: 'lift', label: 'He will lift', tell: 'His knees have bent, and he has stopped breathing out.' },
      { id: 'hip', label: 'He will turn and throw', tell: 'He is not looking at you at all. He is looking past your left ear, at where you will be.' },
    ] }],
    end: 'You are the one who is still standing. The winner has to dance like an eagle, and it turns out that nobody has told you. Muren does it behind you, lying down, with his arms, so that you can copy.',
    later: { asks: ['Muren is standing in the grass with his arms out, knitting put by. “Belt,” he says happily, and takes hold of yours.'], ends: [
      'You are the one who is still standing, so you dance the eagle. The small boy from the tent door shows you what to do with your elbows.',
      'Muren lies on his back and laughs. Then he wants to know how you did it, and makes you do it to him again, slowly.',
      'You dance like an eagle. Two old women talk it over, and settle on a hen, but a good one.',
    ] },
  },
  {
    id: `${L}:tentsOfLongGrass.song`, title: 'The verse that is yours', land: L, when: { hours: [18, 24], done: [`${L}:tentsOfLongGrass.guest`] },
    asks: ['There is one song, and it takes from supper until the fire is low. Everybody who has ever eaten here has a verse in it. There is one about a tax collector. It is rather kind. “Now you,” says the chief, and the fiddle goes round and round on one note, waiting.'],
    parts: [{ is: 'choose', says: 'What do you give them?', options: [
      { id: 'road', label: 'The road that brought you here', says: 'You put in the river, and the bad bridge, and the man who sold you a hat. They sing it back to you and it has got longer: they have added what the hat was thinking.' },
      { id: 'gone', label: 'Somebody you will not see again', says: 'Nobody looks at you while you sing it. When it comes round to them they take it lower, and slower, and all eighty of them say the name correctly. It will be sung every year from now on by people who were not told anything else.' },
      { id: 'hum', label: 'You only know the tune, so hum it', says: 'They are delighted. In four hundred verses nobody has ever thought of a rest. From now on that is where they put wood on the fire.' },
    ] }],
  },
  {
    id: `${L}:tentsOfLongGrass.move`, title: 'The oldest thing in the camp', land: L, when: { done: [`${L}:tentsOfLongGrass.song`] },
    asks: ['By the time you have found your boots, twenty-nine tents are down and on horses. There is one thing left on the ground, a clay pot full of embers. “That is the fire,” says Granny Eji. “My grandmother’s grandmother lit it. It goes with whoever walks steadiest, and this year I say that it is you. Do not look so pleased. You look like a person about to run.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'firePot', marks: [
      { id: 'camp' }, at('wind', 'The wind gets up. Without being asked, a horse walks round to that side of you, and stays there.'), at('stream', 'You feed it a twist of dry grass. It thinks about it, and glows.'), { id: 'newCamp' },
    ], spoilt: { ran: 'You ran. There are sparks in the grass, and half the camp stamping, and a goat going the other way at great speed. The fire goes back to the old hearth, and so do you.' } }],
    end: 'It goes in under the first pot of milk, and nobody makes a speech. But Granny Eji moves up on her side of it, and there is a space, and it is the size of you.',
  },

  // ---- The Herder's Count
  {
    id: `${L}:herdersCount.missing`, title: 'A hundred and forty-one', land: L,
    asks: ['A hundred and forty stones stand in seven rings, one stone for each year of the herd. A big stone was a good year. You have walked all seven, twice, and between two of the stones there is a space.'],
    parts: [
      { is: 'marks', says: 'Look at what stands on either side of it.', marks: [at('before', 'The stone before the space is the biggest of them all. Four men could not have moved it.'), at('after', 'The stone after it is no larger than a loaf. It has been set very straight.'), at('space', 'There is nothing in the space. The grass has been kept short.')] },
      { is: 'marks', says: 'Somebody at the tents will know.', marks: [at('eji', '“That was the white winter,” says Granny Eji. “In the spring they had one mare. You cannot count one. My grandmother stood there with the stone, and nobody could tell her how big it ought to be.”')] },
    ],
    end: '“So they left a gap,” she says, “wide enough for her to walk through. She did. She brought the next hundred years in behind her.”',
  },
  {
    id: `${L}:herdersCount.stone`, title: 'How big was yours', land: L, when: { done: [`${L}:herdersCount.missing`, `${L}:tentsOfLongGrass.guest`] },
    asks: ['The tents have voted, by coughing. You may set a stone for your own year, on the outside of the seventh ring. “Only it has to be the right size,” says the chief. “It is not for us. We shall believe whatever you put.”'],
    parts: [{ is: 'choose', says: 'You walk up and down the stream bed, looking.', options: [
      { id: 'big', label: 'One that you can barely lift', says: 'It takes you all afternoon. You put it down four times on the way, and each time you think of something else that happened in the spring. By the time that it stands you agree with it.' },
      { id: 'small', label: 'One that fits in a palm', says: 'You set it, and stand back, and have to look for it. A foal comes and blows on it. “Small years are the ones you learn the most in,” says the chief, “and I would not wish one on anybody.”' },
      { id: 'cracked', label: 'One with a crack right across', says: 'It holds. You had not been sure that it would. After a week there is grass in the crack, and by the look of it, it is the best grass in the ring.' },
    ] }],
  },
  {
    id: `${L}:herdersCount.turn`, title: 'The day that it is for', land: L, gives: { insight: 'celestialCycle' }, when: { hours: [4, 7], every: { days: 7, on: 0 }, done: [`${L}:herdersCount.missing`] },
    asks: ['On most mornings the sun comes up behind some stone or other. Today there are hoofprints in the dew, going in, and none coming out. Sit down in the middle.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'middle' }, { id: 'grey', after: 20, says: 'The rings go grey, and then they have edges. A hundred and forty shadows are lying down flat, all pointing at you.' }, { id: 'sunrise', after: 20, says: 'It comes up in the gap.' },
    ], spoilt: { left: 'You got up to see better. It is only morning now, all over the place. It will come round again.' } }],
    end: 'It stands exactly where the mare stood. For about as long as it takes to say so, one strip of light runs through all seven rings, and it is the width of a horse.',
  },

  // ---- Broken Oath Cove
  {
    id: `${L}:brokenOathCove.dice`, title: 'Nobody is lying', land: L, pay: { stones: 6 }, again: true, when: { hours: [18, 3] },
    asks: ['They play for trouser buttons, since the matter of the ship. Captain Lou drums on the table. Captain Ban chews a stick of liquorice. Captain Mei spins a knife. Everybody looks under a cup, and says what is there, and one of the three is making it up.'],
    parts: [{ is: 'guess', says: 'Something has just stopped. Who is lying?', tries: 1, wrong: 'The cup is turned over, and it is all just as the captain said. You are out one button. It was an important one.', among: [
      { id: 'lou', label: 'Captain Lou', tell: 'It has gone quieter. You can hear the sea under the floor. You could not hear it before, for the drumming.' },
      { id: 'ban', label: 'Captain Ban', tell: 'There is no more smell of liquorice. Somebody has shut a mouth on it.' },
      { id: 'mei', label: 'Captain Mei', tell: 'A small bright spot was going round and round on the ceiling. It is standing still.' },
    ] }],
    end: 'You win seven buttons and the respect of a parrot. Fat Quan behind the bar will change buttons into money, at a rate that he calls friendly.',
    later: { ends: [
      'You win four buttons, and one of them is Captain Mei’s. She does up her coat with a fork.',
      '“BLESS YOU, MY CHILD,” says the parrot, as you sweep up the buttons. Captain Lou looks at the floor.',
      'You win a button that you lost here yourself. Fat Quan gives you the friendly rate on it.',
    ] },
  },
  {
    id: `${L}:brokenOathCove.oath`, title: 'What they swore', land: L, keep: { quarrel: 'one captain’s second-best hat', truth: 'three captains’ thumbprints on a napkin', leave: 'a trouser button, brass' }, use: {
      quarrel: { is: 'shelf', line: 'A captain’s hat, the second best. Inside the band it says LOU. Under that, in another hand: HANDS OFF, BAN. And in a third: IT SUITS NEITHER OF YOU.' },
      truth: { is: 'opens', at: `${L}:brokenOathCove.oath`, says: 'You nail the napkin up under the plank. All three of them happen to be looking at something else. When you turn round again Captain Mei is holding out a knife to you, handle first. “The fourth line,” she says. “Go over it, would you? It has got faint.”' },
      leave: { is: 'show', to: `${L}:brokenOathCove.quan`, says: 'Fat Quan looks at the button, and then down at himself. With one hand he is wiping the bar. With the other he is holding up his trousers, and now that you think of it he always has been. “Which of them had it?” he asks. You say that you were not listening. “No,” says Fat Quan. “Quite right.”' },
    }, when: { done: [`${L}:brokenOathCove.dice`] },
    asks: ['Once they had one ship between them, and swore an oath on it. Nobody can agree which of them broke it. Since then there have been three ships, three tables and three lists of what is wrong with the other two. Each captain has now taken you aside.'],
    parts: [
      { is: 'marks', says: 'Let yourself be taken aside.', marks: [
        at('lou', '“Ban sold the anchor,” says Captain Lou. “I was asleep on it at the time.”'),
        at('ban', '“Mei changed the course in the night,” says Captain Ban. “She said that there was a rock. I never saw a rock.”'),
        at('mei', '“Lou wept,” says Captain Mei. “We had sworn not to. It was the first line. Then I saw that he was right to, and there we all were.”'),
      ] },
      { is: 'choose', says: 'All three of them are now looking at you over the tops of their mugs.', options: [
        { id: 'quarrel', label: 'Tell Lou that Ban has the anchor yet', says: 'It is magnificent. It goes from the bar to the slip and out along the rigging, and nobody is hurt, except a window. By midnight they are too tired to raid anybody. Reedmere sleeps through.' },
        { id: 'truth', label: 'Tell them all what each has said', says: 'There is a dreadful pause. “There was a rock,” says Captain Ban at last, to her boots. “I have always known that there was a rock.” Captain Lou has begun to cry again. This time they let him get on with it.' },
        { id: 'leave', label: 'Say that you were not listening', says: 'They nod. They have the highest opinion of you from then on. In twenty years you are the first person in the cove to be told a secret and not to sell it to anybody by supper.' },
      ] },
    ],
  },
  {
    id: `${L}:brokenOathCove.cells`, title: 'Three locks', land: L, pay: { itemId: 'pine_soot_inkstick' }, when: { hours: [21, 4] },
    asks: ['Fat Quan wipes the same mug for a long time. “If anybody were to ask me,” he says, “there are three people in the cells. They took them out of Reedmere for the ransom, and Reedmere has written back to say that it has reeds. Nobody knows what to do with them now. If they were to be gone in the morning, there are captains who would sleep better. The guard walks with a lantern. I did not say any of this.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('keys', 'The keys hang on a nail, over a man who is asleep with his mouth open. He is smiling at something.'),
      at('cell1', 'It is a father and a daughter, reed cutters. They have put their shoes on already. They have had them on every night.'),
      at('cell2', 'The third cell is locked from the inside. “Go away,” says a voice. “I am their cook. This is my day off.”'),
      { id: 'pathOut' },
    ], spoilt: { seen: 'A lantern swings round. You say that you are looking for the privy, all three of you, and are shown to the privy. The keys go back on the nail. Begin again.' } }],
    end: 'At the top of the path the daughter wants to know what the ransom was. You tell her. She goes quite stiff. “For both of us?” she says. She is still talking about it when the lamps of Reedmere come in sight.',
  },

  // ---- The Drum Holes
  {
    id: `${L}:drumHoles.beat`, title: 'Six that beat, and one that breathes', land: L, gives: { body: true },
    asks: ['The sea comes in at five holes and hits the back of the rock like a fist on a door. You stand with your hand against the wall and count. Six of them you can feel in your teeth. The seventh only comes in, looks round, and goes out again.'],
    parts: [{ is: 'marks', says: 'Go on the seventh.', inOrder: true, marks: [
      { id: 'hole1', after: 7 }, { id: 'hole2', after: 7, says: 'You had begun to think that you were good at this. The sixth takes you round the knees.' }, { id: 'hole3', after: 7 }, { id: 'hole4', after: 7, says: 'You notice that you have stopped counting. Your heart has been doing it for you.' }, { id: 'hole5', after: 7 },
    ], spoilt: { sank: 'You went on the sixth. The sea picks you up, turns you over, and puts you back outside with some weed on your head.' } }],
    end: 'You are out on the dry ledge, and every bone that you have is humming one note. It is quite a low one. It goes on until the evening.',
  },
  {
    id: `${L}:drumHoles.hoard`, title: 'What was worth hiding', land: L, keep: { shell: 'a shell with a hole in it', give: 'an empty pocket', count: 'the number thirty-one, and nothing to do with it' }, use: {
      shell: { is: 'opens', at: `${L}:galleryOfHands.floor`, says: 'You lay it down where the small one landed who jumped. There is a little red in the hole, now that you look, and it is the red of these walls. So there was a string through it, and the string was round somebody’s neck, and they were running.' },
      give: { is: 'show', to: 'leviathanCoast:driftrow.pi', says: 'You turn it out to show him. Little Pi looks into it for longer than you would have thought possible. “That is a very good one,” he says. “Mine is always full.” He takes out a cork, and breathes on it, and puts it in. “That is number seven,” he says. “He is only lent.”' },
      count: { is: 'show', to: 'venomJungle:thornfold.miao', says: '“Thirty-one,” says Miao Shu. She has stopped counting. “Is that a real one?” You say that you got to it yourself, twice. “Thirty-one of what?” You say that you are not going to tell her. She writes it down, very small, at the top of the gatepost, where the goats cannot reach it. “I shall work up to it,” she says.' },
    }, when: { done: [`${L}:drumHoles.beat`] },
    asks: ['High up in the dry gallery is a hole with a flat stone set in front of it. The stone has been put there with care. You think of all the pirates on this coast, and move it aside.', 'There are thirty-one shells, a crab’s claw, a blue feather and a piece of glass that the sea has made round. On the wall above are painted hands, a row of them. They come up to about your hip.'],
    parts: [{ is: 'choose', says: 'It is the best hoard that you have ever found. What do you do?', options: [
      { id: 'shell', label: 'Take one shell', says: 'It has a hole in it, as if for a string. You are half way down the ledge when you go back, and move the others up a little, so that it does not leave a gap.' },
      { id: 'give', label: 'Put something of yours in', says: 'You turn out your pockets, and are ashamed of what you have in them. In the end you find something that shines. It looks well next to the claw.' },
      { id: 'count', label: 'Count it once more and shut the stone', says: 'Thirty-one. You would have known what to do with gold. You go down on the seventh wave with your hands empty, and for no reason that you can give anybody you are in a very good mood.' },
    ] }],
  },

  // ---- Shellback Strand
  {
    id: `${L}:shellbackStrand.watch`, title: 'No light', land: L, when: { hours: [20, 3] },
    asks: ['No path comes down here, and that is why they do. You are on the ledge under the cliff. Put your lantern out. If you smell wet stone, and there is no stone there, you are to sit still.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'ledge' }, { id: 'first', after: 25, says: 'One of the rocks has moved further up the beach.' }, { id: 'many', after: 25, says: 'They are all moving. There are fifty or sixty, each as big as a cart, and the only sound is sand.' }, { id: 'eggs', after: 25, says: 'The nearest has stopped an arm’s length from your feet. She digs, and sighs, and sighs again. Her eyes are running. They do that. It is only salt.' },
    ], spoilt: { lit: 'You had a light. Sixty heads go in. It is an hour before the first of them believes in the dark again.' } }],
    end: 'Toward morning she covers it all over, and pats it, and goes down to the water without once looking back, like somebody who has left a child at school.',
  },
  {
    id: `${L}:shellbackStrand.hatch`, title: 'Before the gulls', land: L, again: true, when: { hours: [4, 7], done: [`${L}:shellbackStrand.watch`] },
    asks: ['The sand is boiling, and it is turtles. Each is the size of a walnut and has been alive for one minute. The gulls are still asleep on the cliff, with their heads turned round backwards. The first of them will wake in about a minute.'],
    parts: [{ is: 'marks', within: 60, marks: [
      { id: 'nest1' }, at('nest2', 'This one is going inland, at full speed, with great courage. You turn it round.'), at('nest3', 'This one is on its back, rowing. You set it right way up, and it goes on rowing, now with some result.'), at('nest4', 'A crab has got one by the flipper. You look at each other, all three. The crab lets go, as if it had only been helping.'), at('nest5', 'It has stopped to rest in the shade of your shoe.'), { id: 'water' },
    ] }],
    end: 'The last wave takes the last walnut. High up on the cliff the first gull unfolds its head and looks down. There is an empty beach, and you, whistling.',
    later: { asks: ['Another patch of sand has begun to boil. The gulls are asleep, with their heads on backwards. You have about a minute.'], ends: [
      'The last one stops where the water begins, as if it had been told about this and did not believe it. Then it is gone.',
      'One gull is awake already. It looks at you, and you look at it. When it looks back at the beach there is nothing there.',
    ] },
  },

  // ---- The Hall of Shared Breath
  {
    id: `${L}:hallOfSharedBreath.chosen`, title: 'Being chosen', land: L, keep: 'a scale, dropped on purpose', use: { is: 'show', to: `${L}:cordsEnd.pi`, says: '“Magnificent,” says Old Pi, out of habit. “And what did you shoot it with?” You say that he dropped it. “In the struggle?” In the straw, you say, next to your foot, and then he looked to see whether you had noticed. Old Pi turns it over several times. He does not ask what you want for it. “On purpose,” he says.' },
    asks: ['“You do not choose,” says Bo Lin at the nursery gate. “I shall say it now, because everybody goes straight to the tiger.” Beyond her there are straw, and warm dusty light, and thirty or so small animals pretending that nobody has come in. “Sit down somewhere. Come back tomorrow, and sit down there again.”'],
    parts: [
      { is: 'choose', says: 'Where do you sit?', options: [
        { id: 'tiger', label: 'Near the shadow tiger cub', says: 'It washes one paw at you for an hour. Everybody goes straight to the tiger, and it has got used to that.' },
        { id: 'tusker', label: 'Near the tusker calf', says: 'It leans on the wall, and the wall gives a little. It would like to lean on you. You can see it working out what that would do.' },
        { id: 'door', label: 'By the door, on the bucket', says: 'Something behind you was asleep in the bucket. It has not come out. It has only turned over.' },
      ] },
      { is: 'marks', nextDay: true, says: 'The same place again. Bring nothing, and want nothing.', inOrder: true, marks: [{ id: 'sit' }, { id: 'still', after: 40, says: 'Nobody has come. But a thing which was under the straw on the far side of the room is now under the straw on this side.' }] },
      { is: 'marks', nextDay: true, says: 'And once more.', inOrder: true, marks: [{ id: 'sit' }, { id: 'still', after: 40, says: 'Your foot has gone to sleep. No. There is something asleep on your foot.' }] },
    ],
    end: 'It is a pangolin with half an ear. “Him?” says Bo Lin. “He has been here for six years. We had put him down as furniture.” She fetches another cushion, for him, and after some thought a second one for you.',
  },
  {
    id: `${L}:hallOfSharedBreath.breath`, title: 'Out first', land: L, gives: { insight: 'beastTaming' }, when: { done: [`${L}:hallOfSharedBreath.chosen`] },
    asks: ['In the breath hall an old tusker lies on her side like a hill that has had enough. Speaker Yuan Qi puts your forehead against hers. “Everybody begins by taking a breath,” she says. “Why? You have only just met. Give her one first. Then leave a space, in case she should wish to use it. Then take what she gives you. Leave a space again, so that she sees you are not greedy. And give it back.”'],
    parts: [{ is: 'solve', right: ['out', 'space', 'in', 'space', 'out'], wrong: 'One small eye opens, regards you from very near, and closes. Begin again.', turns: [{ id: 'in', label: 'Breathe in' }, { id: 'space', label: 'Leave a space' }, { id: 'out', label: 'Breathe out' }] }],
    end: 'She smells of hay and rain. At some point there is only one breath going in and out in the hall, and it is much too large to be yours, and you do not have to do anything about it.',
  },
  {
    id: `${L}:hallOfSharedBreath.tracks`, title: 'The library', land: L, pay: { itemId: 'talisman_paper' }, again: true, when: { hours: [8, 19] },
    asks: ['There is not a book in it. There are nine thousand trays of clay, and in each is a footprint. The students keep putting them back in the wrong places, says Hai Tong, who is the librarian, and he says it with a tray under either arm.'],
    parts: [{ is: 'guess', says: 'Whose is this one?', tries: 2, wrong: '“That is what the last one said, and it was in with the ducks for a month,” says Hai Tong.', among: [
      { id: 'tiger', label: 'A shadow tiger', tell: 'Four toes and a pad, as big as a plate. There are no claws to be seen, and hardly any depth. It weighed as much as you do, and it did not wish that to be known.' },
      { id: 'tusker', label: 'An old tusker', tell: 'It is as round as a washtub and full of fine cracks, like an old glaze. In the middle a beetle has been trodden flat, in passing.' },
      { id: 'stag', label: 'A white stag', tell: 'Two halves of a split almond, deep at the points. Where the heel ought to be there is nothing at all.' },
      { id: 'weaver', label: 'A canopy weaver', tell: 'You count eight pricks with a needle, in two rows. That is one step.' },
      { id: 'hunter', label: 'A hunter from Redcord', tell: 'A left foot, long and narrow, in soft leather. The big toe is pointing at something.' },
    ] }],
    end: 'It goes back on its shelf. Hai Tong blows the dust off it and then, quite naturally, says good night to it.',
  },
  {
    id: `${L}:hallOfSharedBreath.heal`, title: 'The healing pens', land: L, pay: { itemId: 'spirit_grass' }, again: true, when: { hours: [7, 18], done: [`${L}:hallOfSharedBreath.chosen`] },
    asks: ['“Three to see to,” says Bo Lin. “Speak to them before you touch them. It does not matter what you say. I usually tell them what I had for supper.”'],
    parts: [{ is: 'marks', holding: 'salve', marks: [
      at('stag', 'A young stag with a cord burn round his leg, a red one. You say that you had rice. He puts the leg in your hand.'),
      at('tiger', 'A tiger with something in his paw. You tell him about the soup as well. He would like you to know that he could have done this himself.'),
      at('tusker', 'A tusker with a cold. There is no salve for that. You stand there and are sneezed on.'),
    ] }],
    end: '“I ought to have said,” says Bo Lin, holding out a bucket and a towel. “For that one we wear the hat.” It is hanging behind her on the wall. It has a very wide brim.',
    later: { asks: ['“The same three,” says Bo Lin. “And do take the hat.”'], ends: [
      'You have worn the hat, and it was the towel that you needed. The tusker looks much better for it.',
      'The stag has put his leg in your lap before you had said a word. “Now he thinks that you have supper on purpose for him,” says Bo Lin.',
      'The pangolin has come along in the bucket and has watched all of it with one eye. Bo Lin has given him a very small towel.',
    ] },
  },

  // ---- The Root Sage's Tree
  {
    id: `${L}:rootSagesTree.birds`, title: 'Where nobody sings', land: L,
    asks: ['Up here on the shelf every tree is shouting. There are bulbuls, barbets, and something which has only the one note and is proud of it. The honey hunters say that one tree has no birds in it. They say that you cannot look for it. You have to listen until something is missing.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'edge', after: 8, says: 'There is noise on every side. Then you notice that on your left there is slightly less of it.' }, { id: 'nearer', after: 8, says: 'A finch flies straight at a great grey trunk, thinks better of it, and goes round.' }, at('tree', 'It is quiet, as a room is when somebody in it is reading.'),
    ] }],
    end: 'There is a fold in the bark, and a honeycomb on a leaf at the foot of it. The fold is a door. Nobody made it.',
  },
  {
    id: `${L}:rootSagesTree.lesson`, title: 'One lesson', land: L, when: { done: [`${L}:rootSagesTree.birds`] },
    asks: ['He sits where the roots come together, and they have grown round him, and by now it would be hard to say who is holding up whom. His eyes are open. He opens his mouth to speak. That was a little while ago.'],
    parts: [
      { is: 'marks', says: 'Sit down. It is clearly going to be a lesson.', inOrder: true, marks: [{ id: 'sit' }, { id: 'word1', after: 40, says: '“Trees,” says the Root Sage.' }] },
      { is: 'marks', nextDay: true, says: 'He is still breathing in from yesterday.', inOrder: true, marks: [{ id: 'sit' }, { id: 'word2', after: 40, says: '“Teach,” says the Root Sage. You have been thinking about “trees” since yesterday, and it is astonishing how much there was in it.' }] },
      { is: 'marks', nextDay: true, says: 'There is a cobweb between his thumb and his knee. It was not there yesterday.', inOrder: true, marks: [{ id: 'sit' }, { id: 'word3', after: 40, says: 'You know what the word is going to be. You wait for it all the same.' }] },
    ],
    end: '“Slowly,” says the Root Sage. And then, quite fast, and with a look at your boots: “You are not a tree, but you can try.”',
  },

  // ---- The Silent Sawyard
  {
    id: `${L}:silentSawyard.day`, title: 'The last day', land: L,
    asks: ['Nobody took anything with them. Twelve axes hang on twelve nails. The last page of the tally book has a heading, and under it the ink has run off to one side in a long line, as if the pen had been knocked. The yard will have to tell you itself.'],
    parts: [
      { is: 'marks', says: 'Look at what they left.', marks: [
        at('cart', 'The cart is loaded and roped: twelve logs. They had already done a good morning’s work.'),
        at('table', 'The table is laid for twelve, and there is stew in the bowls, dried hard. Nobody has pulled out a stool.'),
        at('saw', 'The big saw is three hands deep in a thirteenth trunk. It is a much older one. The cut has closed on it like a mouth.'),
      ] },
      { is: 'solve', says: 'Tell it in the order in which it happened.', right: ['twelve', 'load', 'stew', 'thirteenth', 'run'], wrong: 'It does not fit. The yard goes on being quiet at you.', turns: [
        { id: 'run', label: 'They ran' }, { id: 'stew', label: 'Somebody called them to dinner' }, { id: 'twelve', label: 'They felled twelve' }, { id: 'thirteenth', label: '“Just this one first,” they said' }, { id: 'load', label: 'They loaded the cart' },
      ] },
    ],
    end: 'The cart never left. A tree has come up through the middle of it. It is quite a young tree, and as straight as a rule, and where it goes through the boards it has moved them aside and broken none.',
  },
  {
    id: `${L}:silentSawyard.plant`, title: 'One back', land: L, when: { done: [`${L}:silentSawyard.day`] },
    asks: ['There is a seedling in the gutter of the saw house. It has two leaves and no prospects. The yard is full of stumps, and you have a bowl which nobody will be wanting for their stew.'],
    parts: [
      { is: 'choose', says: 'Where does it go?', options: [
        { id: 'stump', label: 'Beside the thirteenth trunk', says: 'You dig in the shade of the big one, with its saw. There is a knock overhead, wood on wood, though there is no wind.' },
        { id: 'door', label: 'In the doorway of the saw house', says: 'If it takes, nobody will ever get a log in here again. You press the earth down with some satisfaction.' },
        { id: 'light', label: 'Out where there is most light', says: 'It is a thing they never once thought of here, what a tree might like. You walk about with a bowl in your hands, looking at the sky.' },
      ] },
      { is: 'marks', nextDay: true, says: 'Go back and see.', marks: [at('seedling', 'It has a third leaf. Round it, in the soft earth, are the prints of a very large deer, which has stood here for a long time and eaten nothing.')] },
    ],
  },

  // ---- Upperleaf
  {
    id: `${L}:upperleaf.lift`, title: 'What goes down', land: L, pay: { itemId: 'lotus_seed_cake' }, when: { hours: [7, 19] },
    asks: ['Upperleaf is so high up that birds go by underneath it, and there is a lift. It has two baskets on one rope. When something goes down, something of the same weight comes up. “I have a midwife at the bottom, in a hurry,” says Cheng Zhong, and looks at you with professional interest. “Would you say that you were more of a midwife, or more of a midwife and a bag?”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('scale', 'He calls it out. He has a carrying voice. Along the bridges people turn round and nod, and somebody writes it down.'),
      at('basket', 'The basket drops, and stops. Half way, another basket goes by the other way with a woman in it, very upright. “Much obliged,” she says.'),
      at('stairs', 'You are at the bottom. It is now explained to you about the stairs.'),
    ] }],
    end: 'Two hundred and twelve steps later you can hear a baby on the fourth tree, giving its opinion of everything. They have called it after you, says Cheng Zhong, or anyway after your weight.',
  },
  {
    id: `${L}:upperleaf.post`, title: 'A post of your own', land: L, when: { hours: [8, 19] },
    asks: ['Nobody falls off Upperleaf. The handrail has four thousand posts, and everyone who lives here has carved one. You learn on offcuts. “Along the grain it wants to help you,” says Luo Diao, putting the knife into your hand. “Against the grain it wants to know who your parents are.”'],
    parts: [
      { is: 'marks', says: 'Three offcuts, each a little less bad than the one before.', inOrder: true, holding: 'carvingKnife', marks: marks('offcut1', 'offcut2', 'offcut3') },
      { is: 'choose', nextDay: true, says: 'She has looked at the third one and has not said anything, which from her is a diploma. On the bridge to the ninth tree there is a plain post, and what goes on it is for you to say.', options: [
        { id: 'beast', label: 'A pangolin, asleep', says: 'It is meant to be a pangolin. People put a hand on it as they go by. By the spring its back has a shine, and a child has told you that it is a very good pinecone.' },
        { id: 'grip', label: 'A grip that fits a hand', says: 'It looks like nothing at all. Luo Diao shuts her eyes, takes hold of it, and leans out over nothing at all. “Yes,” she says. “That is the one that I would want.”' },
        { id: 'knot', label: 'Leave the knot, and carve round it', says: 'The knot was the hard part. You go all round it like a river round a stone. “I should have planed that off,” says Luo Diao, and goes home, and next day there is a post in the market with a knot in it.' },
      ] },
    ],
  },
  {
    id: `${L}:upperleaf.mayor`, title: 'Eight bridges', land: L, when: { hours: [8, 17] },
    asks: ['Mayor Shu Gaoming has run this town for sixteen years and has never been further than his own tree. Today the school on the ninth tree has its opening. “It is only the edges,” he says. “In the middle of a thing I am as brave as anybody.” He has a speech in one hand. With the other he has already taken hold of you.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'mayor', marks: [
      at('bridge1', '“Tell me about something flat,” says the mayor. You tell him about the salt lakes. He would like to know how flat.'),
      at('bridge4', 'A squirrel runs along the rail, and stops, and runs back. The mayor says a word that is not in the speech.'),
      at('bridge7', 'In the middle of the longest bridge he opens his eyes. He says nothing. He looks for about as long as it takes to breathe in. “So that is what they mean,” he says, and shuts them again.'),
      { id: 'school' },
    ], spoilt: { ran: 'You went ahead, and the bridge bounced. The mayor is lying flat on the boards, explaining to them in a low voice that he has a family. Take him back to the first bridge.' } }],
    end: 'He gives the speech with his back against the trunk. It is about the importance of looking down. Nobody laughs until he does.',
  },
  {
    id: `${L}:upperleaf.lamps`, title: 'The last lamp', land: L, when: { hours: [18, 21] },
    asks: ['On the watch deck a girl of eight or so is counting under her breath. Far down in the dark wood the lamps are coming on at Redcord Watch, one for every house. “Forty-seven,” says Xiaodeng. “But they do not all come at once. You can stay if you do not talk.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'deck' }, { id: 'thirty', after: 15, says: '“Thirty-nine,” she says. “Forty. That one is the cook, he is always late.”' }, { id: 'fortysix', after: 25, says: '“Forty-six.” She has stopped swinging her feet.' }, { id: 'last', after: 30, says: 'Nothing. The wood is all one colour. Then there is a small light where there was none, on the edge, by the gate. “Forty-seven,” she says.' },
    ], spoilt: { left: 'You went in for supper. When you look out again she is still there, and has had to begin again from one.' } }],
    end: 'She jumps down. “That is Father,” she says. “Now I can brush my teeth.”',
  },

  // ---- Cord's End
  {
    id: `${L}:cordsEnd.cord`, title: 'The first red cord', land: L, keep: 'an end of red cord, tied by somebody who meant it', use: { is: 'opens', at: 'venomJungle:stillWood.post', says: 'You tie it round the post, under the numbers, as Mrs Jie ties them: low, where somebody could reach it who came out on their knees. It is the only colour for a long way. The wood has nothing to say about it. It never has.' },
    asks: ['Nobody goes into the trees without one. You tie it to a branch here, where the road is still a road, and on your way back you untie it. Beside the yard is a tree that is almost entirely red. “Those are not all dead,” says Mrs Jie, the cord maker. “A lot of them are only forgetful. Now, whom is yours for?”'],
    parts: [{ is: 'choose', says: 'The cord is as long as your arm, and still damp from the dye.', options: [
      { id: 'self', label: 'For yourself', says: '“Good,” she says. “The ones who say that they do not need it are the ones that I have to go and take down.” She ties it low, where you will be able to reach it if you come back on your knees.' },
      { id: 'other', label: 'For somebody still in there', says: 'She does not ask who. She takes you round to the far side of the tree, the side toward the wood, where the cords hang close together. “These we do up in a bow,” she says. “So that it is easy for them, if their hands are cold.”' },
      { id: 'untie', label: 'Untie one that has hung too long', says: 'You choose one that is nearly white. It comes undone at a touch. Mrs Jie holds it up to the light. “I know that knot,” she says. “He has the melon stall at Reedmere. He has been back for thirty years. Wait until I see him.”' },
    ] }],
  },
  {
    id: `${L}:cordsEnd.tracker`, title: 'A day with Nan Ju', land: L, pay: { itemId: 'wolf_pelt' }, again: true, when: { hours: [6, 15], done: [`${L}:cordsEnd.cord`] },
    asks: ['“I do not talk,” says Nan Ju. That is the terms and conditions. She goes off into the trees at an ordinary walk, and by the time that you have picked up your bag there is only a fern moving.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('fern', 'A bent fern, bending back. She came by just before you. So did something else.'), at('bark', 'There is hair in the bark, grey, at the height of your chin. You look up at how high your chin is.'), at('mud', 'She is squatting beside a puddle. It is still filling up, from the edges, in the shape of a foot.'), at('ridge', 'She points with one finger, and lies down.'),
    ], spoilt: { strayed: 'You followed a very interesting trail. It was yours. Go back to the fern.' } }],
    end: 'Below you the whole herd goes by, calves on the inside, and one very old cow at the back whom all the rest are waiting for without letting her see it. “Thirty-four,” says Nan Ju. After supper, since it has been a good day, she adds: “And one on the way.”',
    later: { asks: ['Nan Ju looks at your boots, and nods, and goes. There is a fern moving.'], ends: [
      'The herd goes by below you. Nan Ju counts on her fingers, runs out of them, and borrows yours.',
      'No herd today. A tiger crosses the stream, stops in the middle to drink, and goes on. Nan Ju does not breathe until it has gone. Then she says, “Well.”',
      'The old cow comes last again. This time she stands and looks straight up at the two of you. Nan Ju lifts one hand, about as high as her belt.',
    ] },
  },
  {
    id: `${L}:cordsEnd.trophy`, title: 'You were there', land: L,
    asks: ['Shi Daniu has bought a tusker’s skull in the trophy shop. It is an extremely big one. He is standing in the yard with both arms round it, and sweating. “My wife’s father is coming to dinner,” he says. “I wrote to him that I was a hunter. I cut hay. You only have to say that you were there.”'],
    parts: [
      { is: 'marks', says: 'The old man has come early.', marks: [at('table', 'He sits down opposite the skull. He looks at it. He looks at Daniu. “Tell me,” he says to you.')] },
      { is: 'choose', says: 'Daniu is looking at you like a calf.', options: [
        { id: 'swear', label: 'You were there. It was terrible', says: 'You do it well. There is a thunderstorm in it. The old man hears you out. “That is very much how it was,” he says. “Only it was raining less. I sold them that skull in the spring.”' },
        { id: 'truth', label: 'He bought it this morning', says: '“I know,” says the old man. “It is mine. I sold it to them in the spring, because I was tired of having to tell people how I shot it.” He looks at the table for a bit. “I bought it as well,” he says. “From a man in Reedmere.”' },
        { id: 'hay', label: 'Say how well he cuts hay', says: 'You have seen the stacks beside the road, as it happens, and you say what you thought: that somebody had made them who minded. The old man puts down his cup. “Those are you?” he says to Daniu. “I made the driver stop.”' },
      ] },
    ],
    end: 'After dinner the two of them carry the skull back to the shop together, one at each tusk. It is the fourth time that Old Pi has sold it. He has a place on the wall for it.',
  },

  // ---- The Gallery of Hands
  {
    id: `${L}:galleryOfHands.light`, title: 'From the side', land: L, gives: { insight: 'painting' },
    asks: ['By the trail is a boulder with a hand on it, in red. It is pointing, if a hand can be said to point, at a bank of ferns. Behind the ferns the air is cold. You hold up a light and see some brown stains and a lot of rock. Then your arm gets tired, and you let the lantern down.'],
    parts: [{ is: 'marks', says: 'Hold it low, and from the side.', inOrder: true, holding: 'lantern', marks: [
      at('room1', 'The rock has a belly, and the belly is a tusker’s. You move the light. She lowers her head. You move it on, and she charges, and you see which foot she leads with.'),
      at('room2', 'A tiger is lying along a crack. There is one place where he can be seen and one where he cannot, and they are a hand’s width apart. Whoever painted this had been the hand’s width away.'),
      at('room3', 'Here there are eleven people, thin as twigs, and they have no weapons. They are all lying on their stomachs in a row, watching. That is how it was done.'),
    ] }],
    end: 'You breathe out, and the flame leans over, and for a moment every beast in the mountain gets up.',
  },
  {
    id: `${L}:galleryOfHands.fawn`, title: 'The white one', land: L, when: { done: [`${L}:galleryOfHands.light`] },
    asks: ['Low down in the last room is a fawn in white clay. It is the only white thing in the cave. On its head are two small buds, and from each comes a lick of red. There is a stump in this wood now, and something stands by it at which nobody would dare to throw a stone. It has the same ears.', 'In front of the fawn the painter has put a hand. It is not a print this time. It is drawn, palm up, with something in it to eat.'],
    parts: [{ is: 'choose', says: 'There is some of the red left, in a hollow of the rock.', options: [
      { id: 'hand', label: 'Put your own hand beside it', says: 'It is cold, and then it is there. Yours has a scar that shows. You wonder who will hold a lamp to it, and from which side.' },
      { id: 'grass', label: 'Paint in some grass, where it stands', says: 'You are no painter. It is seven strokes, and two of them are too long. But it had been standing on nothing for four thousand years, and now it is standing somewhere.' },
      { id: 'dark', label: 'Put out the light, and sit a while', says: 'It is not all black. There is a very little light in the white clay, or in your eyes. You could not swear that it stays in the same place.' },
    ] }],
  },

  // ---- The Swallowing Green
  {
    id: `${L}:swallowingGreen.seed`, title: 'Ask the birds', land: L,
    asks: ['It is the best lawn that you have ever seen. There is not a stone on it, or a tree, or a sheep, and it is this last which makes you think. A bag of seed is hanging on the first pole. When you throw a handful, birds come down. Where they stay, there is something to stand on. Where they only touch it and go up again, there is not.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'seed', marks: [
      { id: 'step1' }, { id: 'step2' }, at('step3', 'You bounce. All round you, as far as the poles, the lawn goes slowly up and down.'), { id: 'step4' }, at('step5', 'A sparrow is standing exactly where you wanted to put your foot. It takes you some time to come to an agreement.'), { id: 'far' },
    ], spoilt: { sank: 'The grass shuts over your head without a sound, and there is brown water, and your own hand going past. You come up by the first pole. A sparrow has watched it all.' } }],
    end: 'You are across. Behind you the green has closed up again, and it looks as if a person could play ball on it.',
  },
  {
    id: `${L}:swallowingGreen.poles`, title: 'Two poles short', land: L, when: { done: [`${L}:swallowingGreen.seed`] },
    asks: ['There used to be eight poles across the Green. Now there are six, and a space of just the kind in which one goes wrong. The Hall of Shared Breath has not mended it. “It is our moat,” they say, if you ask them. Then they look at their feet. There are two new poles behind their gate. They have been there for four years, waiting for somebody to be brave.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'pole', marks: [
      { id: 'gate' }, at('gap1', 'It goes in, and in, and in, and then it touches something and stands. You hang a rag on it.'), { id: 'gateAgain' }, at('gap2', 'When this one goes down, there is a tug from underneath, as if somebody had taken the other end and were being helpful.'),
    ], spoilt: { sank: 'A long pole is a great comfort to a person who is up to the chin. You haul yourself out along it. Back to the gate.' } }],
    end: 'There are eight again. A tusker comes down from the Hall in the evening, looks along the row for a while, and walks over, putting each foot beside a pole, like an old lady using a banister.',
  },

  // ---- Honeyglass Bank
  {
    id: `${L}:honeyglassBank.pan`, title: 'Hold it to the light', land: L, pay: { stones: 4 }, again: true, when: { hours: [7, 19] },
    asks: ['Grandmother Po pans, and four children stand in a row and hold each piece up to the sun. Empty ones go into the tin. If there is something in it, one shouts. “We have had an ant, a gnat, a gnat and half a gnat,” says the second eldest. They have left you a place at the end of the row.'],
    parts: [{ is: 'guess', says: 'There is something in this one. What is it?', tries: 2, wrong: 'Four small faces look at you, and then at it, and then with great kindness at you.', among: [
      { id: 'ant', label: 'An ant', tell: 'It has a waist. It was in the middle of going somewhere, and it was carrying something.' },
      { id: 'feather', label: 'A feather', tell: 'It is hardly there. There is one line, and a great many finer ones, all leaning the same way.' },
      { id: 'bubble', label: 'A bubble', tell: 'You tilt it, and it runs to the top. It has been trying to get out for longer than there have been people.' },
      { id: 'leaf', label: 'A leaf', tell: 'It is brown and flat, and somebody has taken one bite out of the edge.' },
      { id: 'web', label: 'A spider’s web', tell: 'It is all corners. In one of them hangs a drop of water, which has not fallen yet.' },
    ] }],
    end: 'It goes into the good tin, wrapped in a bean leaf. The tin rattles as the smallest one carries it off. He has to be stopped from telling the road about it.',
    later: { asks: ['There is a place kept at the end of the row, and somebody has drawn round your feet there with a stick. “We have not looked at any without you,” says the second eldest. “Only at some.”'], ends: [
      'It goes into the good tin. The smallest one asks to have it out again, to say good night to it.',
      '“I said so,” says the eldest, who had said something else.',
      'Grandmother Po holds it to the sun herself, for a long time, and gives it back without a word. Then she counts the children.',
    ] },
  },
  {
    id: `${L}:honeyglassBank.seed`, title: 'It might still grow', land: L, keep: { plant: 'two halves of an amber drop', whole: 'an amber drop with a seed in it', youngest: 'a gnat, half, in amber' }, use: {
      plant: { is: 'map', place: `${L}:upperleaf`, name: 'Upperleaf' },
      whole: { is: 'show', to: 'soulValley:homesteadThatStayed.qu', says: 'He holds it against the lamp. “How long has that been waiting?” asks Grandfather Qu. Since before there were people, you tell him. He breathes on it, and rubs it on his sleeve, and does not say that it ought to be planted. “You keep a bit of ground ready,” he says. “That is all that one can do about it.”' },
      youngest: { is: 'shelf', line: 'Half a gnat, in amber. It is the front half. You have promised to keep an eye open for the rest.' },
    }, when: { done: [`${L}:honeyglassBank.pan`] },
    asks: ['It is as big as a hen’s egg and as clear as tea, and in the middle is a seed. Grandmother Po has sent the children to wash, which they did yesterday. “In the hanging gardens at Upperleaf they can make such a one grow,” she says. “Sometimes. But first you would have to break it.” She lays it in your hand, and her own hand stays there a moment too long.'],
    parts: [{ is: 'choose', says: 'It is warm, like everything out of that bank.', options: [
      { id: 'plant', label: 'Break it, and send the seed up', says: 'It goes with a small click. The seed lies on your palm and weighs nothing. For the first time in all those years there is air on it. The gardener at Upperleaf has it under a glass by nightfall, and has stopped going to bed.' },
      { id: 'whole', label: 'Keep it whole', says: '“I should have done the same,” says Grandmother Po, “and I would have thought about it ever after.” When you hold it up at noon, there is a spot of gold on your sleeve with something asleep in the middle of it.' },
      { id: 'youngest', label: 'Give it to the smallest one', says: 'He has never owned anything that was not somebody’s first. He considers. He goes off, and comes back, and puts his half a gnat into your hand and folds your fingers over it. It is an exchange. You are to understand that it was a fair one.' },
    ] }],
  },

  // ---- The Walking Grove
  {
    id: `${L}:walkingGrove.ribbon`, title: 'Fourteen trees', land: L,
    asks: ['There is a wood in the middle of the grass, and it is a small one. You count fourteen trees. It is a very ordinary sort of wood, and there is something about the ground on this side of it: a long strip, all fresh and dug over, and leading up to the roots.'],
    parts: [
      { is: 'marks', says: 'Tie something to one of them, and notice where it stands.', inOrder: true, holding: 'ribbon', marks: [at('tree', 'You do it up in a double knot. You feel that you ought to say something. You say “There.”')] },
      { is: 'marks', nextDay: true, says: 'Go and look where it was, and then go and look for it.', inOrder: true, marks: [
        at('empty', 'Grass. There are fourteen patches of soft black earth, and a rabbit in the last one, who has also only just found out.'), at('found', 'There they stand, in quite another place, with the wind in them, looking as if they had always lived here.'),
      ] },
    ],
    end: 'There are still fourteen, and one has your ribbon on. It is on a different branch. It has been retied, in a bow.',
  },
  {
    id: `${L}:walkingGrove.sleep`, title: 'Going along', land: L, gives: { insight: 'dream' }, when: { hours: [20, 3], done: [`${L}:walkingGrove.ribbon`] },
    asks: ['The people of the tents say that nobody has seen it walk. Anyone who sits up to watch sees fourteen trees standing still all night. “You will have to do it the way that they do,” Granny Eji has told you. “They are asleep.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'lie' }, { id: 'drift', after: 30, says: 'You dream that you are being carried in from a cart, a long time ago, and that you are not going to let on that you are awake.' }, { id: 'morning', hours: [5, 9], says: 'It is light. There is a hill on the left. Yesterday there was a hill on the right.' },
    ], spoilt: { left: 'You sat up to look. Fourteen trees are standing very still, in the manner of people who have been talking about you. Lie down again.' } }],
    end: 'You are at the other end of the flats. Your boots are standing beside you, and there is black earth on the soles, and you had taken them off.',
  },

  // ---- The Barrow of the Wood's Bride
  {
    id: `${L}:barrowOfTheWoodsBride.threads`, title: 'Four threads', land: L,
    asks: ['She married the oldest tree in the wood. She was a weaver, from down by the river. By his clock they had an afternoon together, and by hers it was nine hundred years. In the first room of the mound stands her loom, and it is moving, very gently, like somebody rocking a cradle with one foot. There is one row to go. It wants four threads, and four pegs beside it are empty.'],
    parts: [
      { is: 'marks', says: 'Each peg has a scrap of its own colour left on it. The gold is bark fibre, as in the old trunk at the Silent Sawyard. The white is from a horse, and there are horses at the tents. The red can only be Mrs Jie’s, at Cord’s End. The green is moss, and wet: the Swallowing Green.', holding: 'threads', marks: [
        at('gold', 'The silent sawyard. In the bark of the thirteenth trunk is a fibre like gold wire. It lets go when you ask.'),
        at('white', 'The tents. A white mare has been rubbing her neck on the hitching rail, and has left you more than enough.'),
        at('red', 'Cord’s End. Mrs Jie cuts it without asking what it is for, and then asks what it is for, and then cuts it again, longer.'),
        at('green', 'The Swallowing Green. You draw out one strand of moss, and it goes on coming.'),
      ] },
      { is: 'marks', says: 'Hang them on the pegs.', marks: [at('pegs', 'The loom has stopped rocking. The bench in front of it stands a little further out than it did.')] },
    ],
  },
  {
    id: `${L}:barrowOfTheWoodsBride.weave`, title: 'The missing row', land: L, keep: 'the pattern of a robe, green over gold', use: { is: 'map', place: 'cloudpiercer:quSilkCourt', name: 'The Qu Silk Court' }, when: { done: [`${L}:barrowOfTheWoodsBride.threads`] },
    asks: ['She wove it all in, row on row. The gold is him, and he comes first, because he was there first. Then the white: that is winter. Red is herself, coming up through the snow in her red shoes. Green is everything afterwards. And every row that she made ends as it began.'],
    parts: [{ is: 'solve', says: 'You sit down on her bench. Your feet find the pedals by themselves.', right: ['gold', 'white', 'red', 'green', 'gold'], wrong: 'The shuttle comes back, and the thread with it, wound up again. Begin with him.', turns: [{ id: 'white', label: 'White' }, { id: 'green', label: 'Green' }, { id: 'gold', label: 'Gold' }, { id: 'red', label: 'Red' }] }],
    end: 'The loom beats once, and does not beat again. In the quiet you hear a creak at the back of the room, where a root as thick as you are is drawing in its knees.',
  },
  {
    id: `${L}:barrowOfTheWoodsBride.window`, title: 'Her window', land: L, gives: { art: 'verdantStorm' }, when: { done: [`${L}:barrowOfTheWoodsBride.weave`] },
    asks: ['The inner room has a bed of leaves, two cups, and a window. A window, down here! It gives on to roots. There is one stool, and it stands where somebody would sit who liked to watch a person at work.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'stool' }, { id: 'roots', after: 30, says: 'At first they are only roots. Then one of them has moved, by a hair. It has gone round a stone, not through it.' }, { id: 'learn', after: 40, says: 'It took him all that time to say it, and she sat here with her sewing and understood every word.' },
    ] }],
    end: 'By the evening you can feel in your own hands how he does it: the whole storm is in there, and he has never been in a hurry to let it out.',
  },

  // ---- The Honey Hunters
  {
    id: `${L}:honeyHunters.rope`, title: 'The other end', land: L, pay: { itemId: 'roast_beast_meat' }, when: { hours: [6, 12] },
    asks: ['Half way up the gorge hangs a comb as big as a door, and it hums. Over the edge goes a rope. “One goes down, one holds, and one prays,” says Yan Shan. “My younger boy has hurt his hand, so he is going to pray. You have good feet. Stand there, and lean back. And if I pull twice, for the love of heaven do not wave.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'rope', marks: [
      { id: 'brace' }, { id: 'lower', after: 15, says: 'She goes over backwards, with a basket on her arm, as another person might go down to the shop.' }, { id: 'hold', after: 30, says: 'The rope sings a little. Something small and furious has found your ear. You do not wave.' }, { id: 'haul', after: 10 },
    ], spoilt: { lost: 'The rope ran, and stopped: the elder boy had put his foot on it. He has done that before. “Again,” says a voice from below, in no very good temper.' } }],
    end: 'First comes the basket, and then she does. She has fourteen stings and she counts them like change. “Nobody has held it that still since their father,” she says, and gives you the end piece.',
  },
  {
    id: `${L}:honeyHunters.smoke`, title: 'Down with the smoke', land: L, pay: { itemId: 'fate_thread' }, again: true, when: { hours: [6, 12], done: [`${L}:honeyHunters.rope`] },
    asks: ['Today it is you who goes over. They tie you in with a knot that has no name, and hang a pot of wet leaves on your belt, smoking. “Smoke them, and wait, and say thank you, and cut,” says Yan Shan. “Not more than half. They have a winter as well.”'],
    parts: [{ is: 'marks', inOrder: true, within: 90, holding: 'smokePot', marks: [{ id: 'over' }, { id: 'smoke' }, at('thank', 'You say thank you. It feels foolish, and then the whole black curtain of them shifts to one side, all together, and there is the gold.'), { id: 'cut' }, { id: 'up' }] }],
    end: 'You are up, and you find that you cannot let go of the rope. The younger boy undoes your fingers for you, one after another, and tells you the name of each finger, which he has only just learned.',
    later: { asks: ['“You,” says Yan Shan, and holds out the knot. It is another comb, a little further along. “Smoke, wait, say thank you, cut. And half!”'], ends: [
      'You are up. The elder boy takes his foot off the rope and looks at the view.',
      'Four stings. Yan Shan takes them out with her thumbnail and tells you what each was for.',
      'The basket comes up, and you after it. The younger boy has prayed for both, he says, and the basket was easier.',
    ] },
  },
  {
    id: `${L}:honeyHunters.comb`, title: 'His share', land: L, when: { done: [`${L}:honeyHunters.rope`, `${L}:rootSagesTree.birds`] },
    asks: ['“One comb out of nine we leave under the quiet tree,” says Yan Shan. “My mother did, and hers did. We have never seen anybody. But it is always gone, and the leaf has been folded up.” She has it ready, in a dock leaf. “You know where it is. We only ever know where it is not.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'comb', marks: [at('tree', 'You set it down at the foot of the door. The bark there is as warm as a cat.'), { id: 'wait', after: 30, says: 'An arm comes out, slowly. It has moss on it as far as the elbow, and one finger is held out in front, and has honey on it already.' }] }],
    end: '“Tell,” says the Root Sage. You wait. You have become good at that. “Her,” he says. And when the sun has gone round to the other side of the trunk: “More.”',
  },

  // ---- The Oyster Racks
  {
    id: `${L}:oysterRacks.shuck`, title: 'Against the youngest', land: L, pay: { itemId: 'steamed_spirit_rice' }, again: true, when: { hours: [7, 19] },
    asks: ['Hao San is nineteen. She has beaten both her sisters, two uncles and a naval captain. She turns the bucket over, sits down on it, and pushes a knife across the table to you, handle first. “Twist,” she says, “do not stab. Everyone stabs. We have a bandage drawer.”'],
    parts: [{ is: 'marks', inOrder: true, within: 25, holding: 'oysterKnife', marks: marks('oyster1', 'oyster2', 'oyster3', 'oyster4', 'oyster5', 'oyster6', 'oyster7', 'oyster8') }],
    end: 'You lay down the knife, and so does she, and the eldest sister leans over and counts the shells aloud. “Eight,” she says, “and eight.” It is quiet in the shed. A gull stops. Hao San takes the ribbon out of her hair, ties her sleeves back with it, and turns over a second bucket.',
    later: { asks: ['There are two buckets out. Hao San has tied her sleeves back already. “Best of today,” she says, and pushes the knife across.'], ends: [
      '“Nine,” says the eldest sister, “and nine.” Hao San counts them again herself. She counts yours twice.',
      'She has you by half an oyster. There is a long argument about whether there can be half an oyster. Hao Er eats it.',
      'You put down the knife first. “Hm!” says Hao San. It is the nicest thing that she has said to anyone since the captain.',
    ] },
  },
  {
    id: `${L}:oysterRacks.pearl`, title: 'Something to be getting on with', land: L, keep: { sand: 'a white pearl, round as a full stop', shell: 'a pearl with a grey side and a pink side', word: 'a crooked pearl that you will not explain' }, use: {
      sand: { is: 'show', to: 'soulValley:houseOfDou.pang', says: 'Teacher Pang sets it down on the first sheet of his book, after the title. It is still the only line there is. “‘It Is Eight O’Clock, Sit Down.’” he reads. He looks at it with his head on one side. “It does look more finished,” he says. Twelve small ones have stood up to see, and for once he does not tell them the time.' },
      shell: { is: 'show', to: 'redDust:twinRopes.heng', says: 'He sets it on the altar and goes round it, first to the one side and then to the other. “From there it is grey,” says Brother Heng, “and from here it is pink.” You say that it is one pearl. “I know that it is one pearl,” he says. “I have been telling them so for years.” He asks whether he may borrow it for an evening.' },
      word: { is: 'shelf', line: 'A crooked pearl. People pick it up, and look at you, and put it down again. Nobody has ever asked. It has got a little rounder.' },
    }, when: { done: [`${L}:oysterRacks.shuck`] },
    asks: ['“An oyster is a peaceful animal,” says Hao Yi, the eldest. “You give it one small thing that it cannot get rid of, and it goes round and round it, and in the end it is prettier than anything the rest of us have to show for it.” She has wedged one open for you with a sliver of bamboo.'],
    parts: [
      { is: 'choose', says: 'What do you put in?', options: [
        { id: 'sand', label: 'One grain of sand', says: 'It is the old way. “Then it will be round,” says Hao Yi. “Not interesting, but round.”' },
        { id: 'shell', label: 'A chip of its mother’s shell', says: '“Then it has company,” says Hao Yi. She ties a blue thread to that one. You see that hers has one as well.' },
        { id: 'word', label: 'Something that has been bothering you', says: 'You hold it over the shell, and say it quietly. Hao Yi is looking hard at the horizon. The oyster shuts. “It is in good hands,” she says.' },
      ] },
      { is: 'marks', nextDay: true, says: 'Go and turn the rack, so that the weed does not have it.', marks: [at('rack', 'You turn it. There is nothing to see. That is generally how it looks, says Hao Er, from the inside as well.')] },
      { is: 'marks', nextDay: true, says: 'Hao Yi is standing on the landing with your oyster in her hand, and is not saying anything.', marks: [at('open', 'It comes open like an eye.')] },
    ],
    end: '“They usually take two years,” says Hao Yi. “What on earth did you put in there?”',
  },
];
