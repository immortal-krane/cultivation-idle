// DRAFTS: what is done at the new places of the Blackwind Marsh. The owner said yes to them on 25 December 2026, and what ships is written from here, so nothing the players have
// may show it. Who offers what, and what they say, is spots/lands/blackwindMarsh.ts.
//
// The air of this land never moves and the mist never lifts, so no activity here waits for a sky (world3d/sky.ts). It waits for
// an hour. A task's id is its place's (shared/world/places.json) and a word of its own after a point.
import type { Hours, Mark, Task } from '../types';

const L = 'blackwindMarsh';
const at = (id: string, says: string, hours?: Hours): Mark => ({ id, says, ...(hours ? { hours } : {}) });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));

export const BLACKWIND_MARSH_TASKS: Task[] = [
  // ---- Nine Shade Lotus Water
  {
    id: `${L}:nineShadeLotusWater.chart`, title: 'Three looks at one lotus', land: L, keep: 'the picker’s chart of nine shades', use: { is: 'show', to: `${L}:poisonEatersRaft.mei`, says: 'Mei Kushen reads it three times, once for each hour of the day, and is quiet. “So it was the water that knew,” she says. “Forty years I have been asking my tongue.” She copies out the part about the reflection, very small, and gives you back your chart.' },
    asks: ['There are nine shades of lotus on this water, and eight of them are poison. The picker has a chart, and will not lend it. “It was right when I drew it,” she says. “That was at noon. Go and look for yourself: early, at noon, and late.”'],
    parts: [{ is: 'marks', marks: [
      at('early', 'At first light every one of them is white. You write down nine whites. Then you cross it out.', [4, 8]),
      at('noon', 'At noon there are nine colours. In the brown water underneath, eight of the flowers have no reflection to speak of. The ninth has one, and it is the right colour.', [11, 14]),
      at('late', 'They shut one after another and go green at the edges. Had you only come now, you would have sworn that they were cabbages.', [17, 21]),
    ] }],
    end: '“So which is safe?” says the picker. You say that it depends. She takes off a glove to shake your hand, looks at the hand, and puts the glove on again.',
  },
  {
    id: `${L}:nineShadeLotusWater.pick`, title: 'The safe one, today', land: L, pay: { itemId: 'bloodvine' }, again: true, when: { hours: [10, 15], done: [`${L}:nineShadeLotusWater.chart`] },
    asks: ['“It will not be the one that was safe yesterday,” says the picker. “They take turns, I think. Never mind the flowers. Look at the water under them, and tell me which.”'],
    parts: [{ is: 'guess', says: 'Which is safe?', tries: 2, wrong: 'She has you by the wrist before you have touched it. “Not with that hand,” she says. “You may want it.”', among: [
      { id: 'yellow', label: 'The yellow one', tell: 'Beside the third stake somebody has dropped butter in the water. Everything round it is brown.' },
      { id: 'pink', label: 'The pink one', tell: 'There is the inside of a shell down there, as big as a plate. It opens and shuts a little when the punt moves.' },
      { id: 'violet', label: 'The violet one', tell: 'It is broad noon, and there is a small piece of evening on the water.' },
      { id: 'grey', label: 'The grey one', tell: 'A heron is standing on its head under the lilies. You look up for the rest of the heron.' },
      { id: 'green', label: 'The green one', tell: 'The leaves are reflected, and none of the flowers. Then you count the leaves, and there is one too many.' },
    ] }],
    end: 'You cut it below the water and lay it face down in the basket. She gives you an armful of bloodvine from the rim. “Nobody ever paints that,” she says, “and it has never pretended to be anything.”',
    later: { asks: ['“Not yesterday’s,” says the picker. “Look at the water, not at the flowers. Which?”'], ends: ['She lays it in the basket with a wet cloth over it, and washes her gloves with the gloves on.', 'She makes a mark on the side of the punt. There are a great many marks there, and no two days are alike.', '“Reedmoor will ask for one of the others,” says the picker. “They always do.” She gives you your bloodvine.'] },
  },
  {
    id: `${L}:nineShadeLotusWater.inner`, title: 'Inside the stakes', land: L, gives: { insight: 'water' }, when: { done: [`${L}:nineShadeLotusWater.chart`, `${L}:poisonEatersRaft.antidote`] },
    asks: ['White stakes stand in a ring, and nobody poles inside them who has not first been to the raft in the south-west. You have the gourd with you. “Drink it out here,” says the picker. “People go in first, to see whether they are going to need it.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'pole', marks: [
      at('gap', 'It tastes of pond, then of nothing, and then you have no tongue. That is how you know that it has begun.'),
      at('thick', 'They stand so close together here that the punt has to push each of them aside. Each of them comes back and looks in over the edge.'),
      at('middle', 'The bow comes out into the open, and there is nothing to push against.'),
    ], spoilt: { leaned: 'You leaned out to smell one. The punt has done this for longer than you have. It takes you back to the stakes. Begin again.' } }],
    end: 'In the middle there are no flowers. There is plain black water, and nine shades of lotus stand round it, all facing in. You wait a while, since they seem to be waiting. Nothing comes but a dragonfly.',
  },
  // ---- The Basking Banks
  {
    id: `${L}:baskingBanks.day`, title: 'What crocodiles do all day', land: L, gives: { skill: 'beastTaming' },
    asks: ['Four hundred metres of mud lie in front of you, and most of it has teeth. In the reeds on the east side is a hide, with two hollows in the sill from somebody’s elbows. Whoever that was wished to know when these banks are safe. So do you.'],
    parts: [{ is: 'marks', marks: [
      at('dawn', 'They come up at first light, one at a time, the smallest last. Each waits until the one in front has finished lying down. You have seen worse manners at inns.', [4, 8]),
      at('noon', 'Every mouth is open. Small brown birds walk in and out of them, looking for what is left. You count fourteen birds going in, and then you do not breathe until you have counted fourteen coming out.', [11, 14]),
      at('dusk', 'There is no splash. You are watching one of them, and then it turns out that you are watching mud.', [17, 21]),
    ] }],
    end: 'You cut it into the post of the hide, for the next pair of elbows: a sun straight up, and beside it a shut eye.',
  },
  {
    id: `${L}:baskingBanks.barge`, title: 'As long as a crocodile sleeps', land: L, gives: { item: 'marsh_venom_talisman' }, when: { hours: [11, 14], done: [`${L}:baskingBanks.day`] },
    asks: ['A Blood Moon barge lies upside down behind the king’s own bank. Nobody has been to fetch it, though the Palace is not known for leaving things. It is noon. The birds have started work.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('tail', 'You step over a tail. The next tail moves aside for you, which is worse.'),
      at('hull', 'There is a hole in her side as large as a door. The planks are bent outwards. Whatever was being taken to the Palace had thought about it, and got off.'),
      { id: 'chest', after: 15, says: 'The chest is nailed, and roped over the nails, and there is a cushion on the lid. They sat on it as well.' },
      at('reeds', 'You are in the reeds again. You have no memory at all of the way back.'),
    ], spoilt: { woke: 'An eye opens. It is yellow, and only a little interested, and you find that you are standing in the hide. Begin again.' } }],
    end: 'Four red robes, folded. A list of nine houses, with what each of them owed. And one talisman, which somebody had been keeping for an emergency.',
  },
  // ---- Three Chimneys
  {
    id: `${L}:threeChimneys.smoke`, title: 'Smoke from the middle one', land: L, when: { hours: [20, 4] },
    asks: ['Three chimneys stand in the water, with no houses round them. Tonight one of them is smoking.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('door', 'The boardwalk ends at a door. You go through it. You could have gone round, since there is no wall, but it did not seem right.'),
      at('plank', 'There is a plank a hand’s breadth under the water, where nobody would put a foot who had not grown up here.'),
      at('ladder', 'Nine rungs, and the fourth is missing. Somebody has tied a rag to the third, to say so.'),
      at('attic', 'A pot on a brick, a row of socks along the beam, and a blanket with somebody under it. “I am not here,” says the blanket.'),
    ] }],
    end: 'He is called Tan Diandian, and he is nine. He does not live here, he says, he is only looking for something. He has been looking for twelve days. He gives you the good half of a turnip.',
  },
  {
    id: `${L}:threeChimneys.book`, title: 'Due on the ninth', land: L, when: { done: [`${L}:threeChimneys.smoke`] },
    keep: { home: 'a duck, copied out of a school book', stay: 'the duck’s voice, which you can still do' }, use: { home: { is: 'shelf', line: 'A duck, in pencil. It is looking at the next page, which you have not got. Everybody who sees it asks what became of the farmer.' }, stay: { is: 'show', to: `${L}:stakeField.sprat`, says: 'You do the duck’s voice. Sprat falls off the post. He climbs back up, wet to the neck, and sits down with great care, and holds on with both hands. “Again,” he says.' } },
    asks: ['“It is a book,” says Tan Diandian. “It is not mine, it is the school’s. I took it out, and then the water came, and I ran back and put it on the shelf, because it was due.” The school is the house with the benches floating in it.'],
    parts: [
      { is: 'marks', marks: [
        at('bench', 'Somebody has cut his name in this bench, and somebody else has cut an opinion of him.'),
        at('beam', 'A sheet with a hundred characters hangs over the beam, where it was put to dry. It is dry. It has been dry for four years.'),
        at('shelf', 'On the top shelf three books have become one. You peel them apart. Sums, more sums, and a reader with a duck on the front.'),
      ] },
      { is: 'choose', says: 'Inside the cover is a stamp: “To be returned on the ninth.” His aunt lives at Rushlight, and has a lamp in her window that is not usually there. What do you do?', options: [
        { id: 'home', label: 'Take him home, and the book with him', says: 'His aunt does not say one word. She puts a second bowl on the table. Then she moves the first one over a little, to make room for the book.' },
        { id: 'stay', label: 'Bring him the book', says: 'He reads it to you, all ten pages, and does the duck’s voice. “I shall go home when I have finished it,” he says. You point out that he has. He turns back to page one. “I was only getting used to it,” he says.' },
      ] },
    ],
  },
  {
    id: `${L}:threeChimneys.register`, title: 'Behind the damper', land: L, when: { done: [`${L}:threeChimneys.book`] },
    asks: ['When people hide a thing from a tax collector they put it up the chimney, and collectors know it. So this one is up the chimney of the house next door. It is a register, burnt along one side.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [
        at('page1', 'Nine houses, a jar of blood salt from each. “Received, Gou Sanqian, for the Blood Moon Palace.” He has beautiful handwriting.'),
        at('page2', 'Nine houses, two jars from each. Three of the names have a small circle after them, and nothing says what a circle means.'),
        at('page3', 'Eight houses.'),
        at('page4', '“For the keeping of the dyke: not received. They were told.” Below that the page is only water stains, as high as your thumb.'),
      ] },
      { is: 'choose', says: 'You have it under your arm. Where does it go?', options: [
        { id: 'rushlight', label: 'To those who used to live here', says: 'They read it at Rushlight, standing up, and hand it along. When it comes to Diandian’s aunt she looks for one line, finds it, and shuts the book with her hand still inside.' },
        { id: 'reedmoor', label: 'On the jetty at Reedmoor, nailed up', says: 'By morning somebody has torn it down. By evening somebody has written it all out again in chalk, along the whole jetty, in letters as high as your knee.' },
        { id: 'back', label: 'Up the chimney again', says: 'Nobody has found it here in four years. You put the brick back. Then you say the name over once, so that there are two copies.' },
      ] },
    ],
  },
  // ---- Stubborn Hollow
  {
    id: `${L}:stubbornHollow.dyke`, title: 'Three leaks and one hat', land: L, pay: { stones: 15 }, when: { hours: [6, 19] },
    asks: ['“It leaks in three places,” says Old Geng, “and I have two feet.” He has been standing in the second leak since breakfast. His hat is in the third. The clay is in a heap beside the road.'],
    parts: [
      { is: 'marks', holding: 'clay', marks: [
        at('leak1', 'It takes a load of clay, and then your heel, and then it thinks it over and stops.'),
        at('leak2', 'Old Geng steps out of it. He stands beside you on the dry side and looks down at his feet as if they had come home from somewhere.'),
        at('leak3', 'You give him back his hat. He wrings it out and puts it on.'),
      ], spoilt: { down: 'You put the clay down in the wet, and now it is only more wet. Fetch another load.' } },
      { is: 'marks', nextDay: true, says: 'The clay has set in the night. It wants stakes before it changes its mind.', holding: 'mallet', marks: marks('stake1', 'stake2', 'stake3') },
    ],
    end: 'Toward evening a woman of forty comes down the marsh road with a bundle. She tells Old Geng that she has only come to look at the dyke. He shows her all of it. It takes until supper, and she has not finished in the morning either.',
  },
  {
    id: `${L}:stubbornHollow.roof`, title: 'The roof that talks', land: L, pay: { stones: 12 }, when: { hours: [6, 19], done: [`${L}:stubbornHollow.dyke`] },
    asks: ['Uncle Bing is deaf, so it was years before he learned that his roof lets in the wet. He had thought that it was the cat. He holds up his fingers for what is needed: two bundles of reed, one ladder, and nobody standing underneath.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'reedBundle', marks: [
      { id: 'ladder' },
      at('ridge', 'From up here you see all twelve roofs. Five of them have smoke. You had not thought to count before.'),
      at('hole', 'There is a nest in the hole, and somebody at home in it. You thatch round them, and leave a door.'),
      { id: 'eaves' },
    ], spoilt: { fell: 'The bundle goes, and then the ladder goes after it. Uncle Bing waves back. Begin again when he has understood.' } }],
    end: 'A cart comes in from Paddyford at dusk, with two beds, a cat, and a man who was born in the house next door. He heard that there was somebody here who does roofs. It takes you a moment to see that he means you.',
  },
  {
    id: `${L}:stubbornHollow.well`, title: 'What is in the well', land: L, pay: { stones: 10 }, when: { hours: [6, 19], done: [`${L}:stubbornHollow.dyke`] },
    asks: ['Nobody has drunk from the well for three years. “There is something in it,” says Grandfather Nian. “I know what. I am not going to tell you, because then you will laugh, and then you will not do it.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'bucket', marks: [
      at('first', 'A boot.'),
      at('second', 'The other boot.'),
      at('third', 'A wooden board, with writing on it: “Please do not throw things into the well.”'),
      { id: 'fourth', after: 25, says: 'Mud. Then thinner mud. Then, all at once, your own face, looking down with a good deal of interest.' },
    ] }],
    end: '“Those are mine,” says Grandfather Nian. The day his last son left he threw them in, so that he could not go after him. He tries on the left one. It fits. He wears it all day, and goes nowhere.',
  },
  {
    id: `${L}:stubbornHollow.letter`, title: 'The twelfth letter', land: L, when: { done: [`${L}:stubbornHollow.roof`, `${L}:stubbornHollow.well`] },
    asks: ['“I have written to my son eleven times,” says Granny Xi, “to tell him that all is well. I should like him to come now. I cannot see the paper any longer, so it will have to be in your words. Make it short. He is in Cloudrest. They are busy there.”'],
    parts: [{ is: 'choose', options: [
      { id: 'come', label: '“Come home.”', says: '“Is that all?” says Granny Xi. She has you read it to her four times. He arrives in the middle of a night, out of breath, with a wife and a wheelbarrow, and it is some time before anybody can persuade him that nobody has died.' },
      { id: 'well', label: '“The well is sweet again.”', says: '“He will not know what that means,” says Granny Xi. When he comes, he walks past all of them without a word, lets down the bucket, and drinks for so long that his wife has to hold him by the belt.' },
      { id: 'soup', label: '“There is too much soup.”', says: '“There is never too much,” says Granny Qiu, who has heard this from the kitchen and is not pleased. He brings his wife, two children and his wife’s mother. By nightfall Granny Qiu has been proved right.' },
    ] }],
  },
  {
    id: `${L}:stubbornHollow.table`, title: 'Where you sit', land: L, when: { hours: [17, 21], done: [`${L}:stubbornHollow.letter`] },
    keep: { stove: 'a spoon with a burnt handle, from the warm place in Stubborn Hollow', door: 'a key on a string, from the place by the door in Stubborn Hollow', dog: 'brown dog hairs, from the place next to the dog in Stubborn Hollow' }, use: { stove: { is: 'show', to: `${L}:stubbornHollow.nian`, says: 'You hold up the spoon. “I burnt that when I was seven,” says Grandfather Nian, “to see. My mother said that I was to look at it every day until I had learned something.” He looks at it. “No,” he says. “Nothing yet. You try.”' }, door: { is: 'opens', at: `${L}:stubbornHollow.empty`, says: 'The key fits. Inside it is dry, and swept, and there is one chair, by the window. “It is not for anybody,” says Granny Qiu, behind you. She has brought a second one.' }, dog: { is: 'opens', at: 'fallenBattlefield:dogsOfTheLeftWing.mouth', says: 'A grey head comes up out of the rocks, and smells at your knee for a long time. What she smells there is a brown dog, who is a headman, and has never been given an order in his life. She smells it all over again. Then she goes to tell the others.' } },
    asks: ['When you first came there were five at supper, and a dog. This evening they have had to bring in the bench from the road. Granny Qiu has put out one bowl more than there are people, and now all of them have stopped talking. In this village nobody is asked to sit just anywhere.'],
    parts: [{ is: 'choose', says: 'There are three gaps on the benches.', options: [
      { id: 'stove', label: 'By the stove', says: 'That was Grandfather Nian’s place. He got up from it while you were still in the doorway. Now he looks at the wall until you have sat down, and then he tells you that you are sitting on his hat. The spoon at that place has a burn on the handle.' },
      { id: 'door', label: 'By the door', says: '“That is for people who will have to get up in the night, when something leaks,” says Old Geng. He is on the other side of it. He pushes over the salt, and after it a key on a string.' },
      { id: 'dog', label: 'Next to the dog', says: 'The dog looks at you, and looks at your bowl, and moves over. Granny Xi, who cannot see it, says, “He has moved over,” and everybody starts to eat. When you get up you are brown to the knee.' },
    ] }],
  },
  // ---- The Novices' Stilts
  {
    id: `${L}:novicesStilts.bunk`, title: 'One bed', land: L, when: { hours: [16, 22] },
    asks: ['“There is a bed for guests in the third hall,” says the cook. “Do not let Leng Jiu see you looking for it. He will want to know whether you can scrub.” Behind her somebody asks, quite pleasantly, whether you can scrub.'],
    parts: [
      { is: 'marks', holding: 'brush', marks: marks('plank1', 'plank2', 'plank3', 'plank4'), spoilt: { down: '“Are we finished?” says Leng Jiu. You are not. He has a way of tilting a bucket with one toe. Begin again with the first plank.' } },
      { is: 'choose', says: 'It is dark when you find the bed. A novice of about eleven is standing beside it with a blanket. She was told that it was hers. So were you. “It is all right,” she says, and does not go away.', options: [
        { id: 'give', label: 'Let her have it', says: 'You lie down on the deck. It is, at least, clean. In the morning there is a second blanket on you, and nobody in the hall will look you in the eye.' },
        { id: 'share', label: 'Half each', says: 'She sleeps like something thrown down a stair. By midnight you own a strip as wide as your arm. By morning you are scrubbing again, for having been found on the floor.' },
        { id: 'take', label: 'Take it', says: 'She nods, and says good night, and goes. It is a good bed. By the time it gets light you know every plank in the ceiling over it.' },
      ] },
    ],
  },
  {
    id: `${L}:novicesStilts.hatchlings`, title: 'Nine, and they are all starving', land: L, pay: { itemId: 'mud_eel' }, gives: { skill: 'beastTaming' }, again: true, when: { hours: [6, 19] },
    asks: ['“Every one of them will tell you that it has not been fed,” says Bu Gao. “Go along the pen from left to right. Except for Sister. She is at the far right, and she goes first. We tried it the other way.” He holds up a hand, to show you. It has four fingers.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'eelBucket', marks: marks('right', 'left', 'second', 'third', 'gate'), spoilt: { bitten: 'It has you by the boot. It is as long as your hand, and will not be talked out of it. Bu Gao tickles it under the chin until it sneezes. Begin again, with Sister.' } }],
    end: 'Bu Gao counts them, and then he counts you. “Nine,” he says, “and ten. That is how it ought to come out.” There is an eel left over. Sister watches you put it in your bag, and you can see that she will remember it.',
    later: { asks: ['“None of them has ever been fed in its life,” says Bu Gao. “Sister first, at the far right. Then from the left.”'], ends: ['Bu Gao counts them, and then his fingers. Nothing is missing that was not missing before.', 'The smallest has gone to sleep with the eel half out of its mouth. Nobody likes to take it away.', 'Sister follows you along the fence for as far as it goes, and then has a look at how it is fastened.'] },
  },
  {
    id: `${L}:novicesStilts.friend`, title: 'Not me, my friend', land: L, when: { hours: [20, 4], done: [`${L}:novicesStilts.bunk`] },
    asks: ['“It is not me,” says Ning Que. “It is Little Sang. She has had a bundle under her mattress for two months, and tonight she will do it. There is one boardwalk, and one lamp on it, and Leng Jiu under the lamp. He never sleeps. Think of something.”'],
    parts: [{ is: 'choose', options: [
      { id: 'talk', label: 'Sit down next to Leng Jiu', says: 'You ask him why he never sleeps. Nobody has ever asked him. It takes until the lamp has burnt down, and he does not turn his head once, though a plank creaks behind him that he must have scrubbed a hundred times.' },
      { id: 'lamp', label: 'Blow out the lamp', says: 'It goes dark, and Leng Jiu screams. It is not loud. Somebody runs past you on bare feet, and stops, and comes back, and lights the lamp for him. Then she runs.' },
      { id: 'cook', label: 'Ask the cook', says: 'The cook goes on peeling. “The rubbish boat left after supper,” she says. “I thought that it was low in the water. I put in a loaf, in case it was hungry.” You go and tell Ning Que that you have thought of something.' },
    ] }],
  },
  {
    id: `${L}:novicesStilts.night`, title: 'In under the cells', land: L, when: { hours: [21, 4], done: [`${L}:stakeField.night`, `${L}:novicesStilts.bunk`] },
    asks: ['The boardwalk is watched. The old piles under the cells are not, for nobody can walk on those. They stand about as far apart as the stakes in the Stake Field, and you have learned to knock.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'pile1' }, { id: 'pile4' },
      at('pile7', 'Over your head somebody walks up and down. You count with him. He turns after nine.'),
      at('grille', 'Behind the third grille sits a man with his hat on. His term was up two years ago. Nobody has come with the key.'),
    ], spoilt: { wet: 'You are in the water, up to your ears. “Frog,” says the man overhead to himself. Begin again at the first pile.' } }],
    end: 'You try the door. It is not locked. Both of you look at it. “Well,” he says, “nobody told me.” He goes off over the piles in the dark, and does not knock on one of them. He has had two years to look at them.',
  },
  // ---- The Blood Pool
  {
    id: `${L}:bloodPool.stair`, title: 'Down the seven steps', land: L, gives: { insight: 'blood', karma: -2 }, when: { realm: 2 },
    asks: ['Seven steps go down into water that is red to the bottom. “Everybody is brought here once,” says Kang Shi. “Nobody is pushed. You may go in, and it will weigh on you afterwards. Or you may go home. I have to tell you that. Hardly anybody notices that I have said it.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('step2', 'It is warm. You had not been ready for it to be kind.'),
      at('step4', 'It is up to your waist. Things that you have done come up round you like silt, the small ones first.'),
      at('step6', 'It is up to your chin. They are not small any more.'),
      { id: 'under', after: 20, says: 'Under. You hear your own blood. For as long as your breath lasts there is nobody whom you could not beat.' },
    ], spoilt: { out: 'You are standing on the wall. You do not remember turning round. “That counts as going home,” says Kang Shi. “It is a good sign, if you ask me.” The steps are still there.' } }],
    end: 'Two attendants hold out a red towel, and do not look at your face. By evening it has washed off your hands. You go on washing them.',
  },
  {
    id: `${L}:bloodPool.spring`, title: 'Where the red comes from', land: L,
    asks: ['Seven hundred years of blood, says the Palace, and it has never been known to dry. You have cut yourself often enough to know that blood does not do that. Nobody has told you not to walk round the wall and look.'],
    parts: [
      { is: 'marks', marks: [
        at('rim', 'The crust at the waterline is hard, and orange where it has broken. You scratch some off. It would take the edge off a knife.'),
        at('kettle', 'In the attendants’ hut is a kettle, furred with red on the inside, as thick as a finger. They make their tea in it. They look very well.'),
        at('spring', 'At the back, under the wall, a spring comes out of the hill as clear as glass. An arm’s length from there, once it has met the air, it is red.'),
      ] },
      { is: 'choose', says: 'It is iron. It always was. Whom do you tell?', options: [
        { id: 'guard', label: 'Kang Shi', says: '“Iron,” says Kang Shi. He looks at the water. It is his eleventh year here. “I went in too, you know,” he says after a while. “If that is only iron, what was it that I gave it?”' },
        { id: 'novice', label: 'The next novice on the stair', says: 'She laughs so much that she has to sit down. Then she stops. “But something happened,” she says. “I was there.” You think about that for most of the way home.' },
        { id: 'nobody', label: 'Nobody', says: 'One of the attendants has been watching you. She lays a finger on her lips, and smiles, and pours you some tea. She has not spoken for nine years. Now you know what it is that she is not saying.' },
      ] },
    ],
  },
  // ---- Blood Moon Outpost
  {
    id: `${L}:bloodMoonOutpost.channel`, title: 'One to begin', land: L,
    asks: ['The water north of the hall is full of stakes. Some of them have notches. On the outermost one somebody has scratched a rhyme with a knife, and below it a small drawing of a boat that did not know the rhyme.'],
    parts: [{ is: 'solve', says: '“One to begin. Three for company. None, and hold your breath. Two, and you are home.” Which stake do you steer for?', right: ['one', 'three', 'none', 'two'], wrong: 'The bottom of the boat says something, and then the mud does. You push off backwards. What you had taken for a log comes along, to see you out.', turns: [
      { id: 'none', label: 'The one with no notch' }, { id: 'one', label: 'The one with one notch' }, { id: 'two', label: 'The one with two' }, { id: 'three', label: 'The one with three' }, { id: 'four', label: 'The one with four' },
    ] }],
    end: 'Behind the last stake stands a black fence, with no light showing anywhere. Nobody would ever have found it, if they did not boil cabbage.',
  },
  {
    id: `${L}:bloodMoonOutpost.guard`, title: 'The fifth man', land: L, when: { done: [`${L}:bloodMoonOutpost.channel`] },
    asks: ['A fort is as strong as its dullest hour. You lie in the reeds with a view of the gate and see for yourself when that is. They change the guard at dusk, at midnight, and before it gets light.'],
    parts: [{ is: 'marks', marks: [
      at('dusk', 'Five go in and five come out. They count each other aloud, and shut the gate, and one of them tries it with his shoulder.', [17, 21]),
      at('midnight', 'Five go in and five come out. Nobody counts. One of them says “Five” as he goes past, to be on the safe side.', [23, 2]),
      at('early', 'Five go in, and four come out. The gate stands open. A long way behind them comes the fifth, round the corner of the crocodile pool, doing up his belt.', [3, 7]),
    ] }],
    end: 'So that is how long it is open: one man’s belt. You could have gone long ago, and you find that you are still lying there, waiting to see whether he manages the buckle.',
  },
  // ---- The Eel Lantern Market
  {
    id: `${L}:eelLanternMarket.fingers`, title: 'Watch my hands', land: L, when: { hours: [20, 5] },
    asks: ['Nobody says a price aloud here. Sound carries over water, and so does whoever hears it. “I teach it to everybody once,” says the judge. “It is less work than the other thing.” She sells you her own lamp, for practice.'],
    parts: [{ is: 'solve', says: '“Flat hand: good evening. Then the fingers, as many as you will pay, and for this lamp you will pay two. The little finger means that you are sorry, it is your last word. Then the flat hand again, so that we are still friends.”', right: ['flat', 'two', 'little', 'flat'], wrong: 'On nine boats people stop what they are doing. “That,” says the judge, “was about his mother.”', turns: [
      { id: 'one', label: 'One finger' }, { id: 'two', label: 'Two fingers' }, { id: 'little', label: 'The little finger' }, { id: 'fist', label: 'A fist' }, { id: 'flat', label: 'A flat hand' },
    ] }],
    end: 'You have bought a lamp. Then she makes you sell it back to her, and you lose a stone by it. “Now you have learned both,” says the judge.',
  },
  {
    id: `${L}:eelLanternMarket.sell`, title: 'Everybody sells something', land: L, pay: { stones: 20 }, when: { hours: [20, 5], done: [`${L}:eelLanternMarket.fingers`] },
    asks: ['It is the only rule that is written down, on the side of the judge’s boat: whoever buys must also sell. “Otherwise,” she says, “they are only somebody who has seen our faces.” She has a cloth round hers.'],
    parts: [{ is: 'give', says: 'What do you put on the plank?', gives: [[{ itemId: 'toad_venom', qty: 1 }], [{ itemId: 'serpent_gall', qty: 1 }], [{ itemId: 'mud_eel', qty: 1 }], [{ itemId: 'ironwood', qty: 2 }]] }],
    end: 'A hand comes out from under an awning, and then a flat hand, and then rather more fingers than you had hoped for. It goes away from boat to boat under the green lamps. The last you see of it, somebody is selling it to the person who bought it from you.',
  },
  {
    id: `${L}:eelLanternMarket.calf`, title: 'A dog, two fingers', land: L, when: { hours: [20, 5], done: [`${L}:eelLanternMarket.fingers`] },
    asks: ['In the last boat stands a calf with a scarf tied over its ears. “Dog,” says the man beside it. He says it aloud, so he must be desperate.'],
    parts: [
      { is: 'marks', marks: [
        at('ear', 'Under the scarf is an ear, and in the ear is a notch like a willow leaf. They cut them that way in Willowmere.'),
        at('hoof', 'It is wearing socks. Somebody has gone to a good deal of trouble.'),
      ] },
      { is: 'choose', says: '“Woof,” says the man, without much hope. The calf leans on you.', options: [
        { id: 'judge', label: 'Lift a hand for the judge', says: 'She comes over four boats, in no hurry, and looks under the scarf. She unties the calf. Then she ties the man to the same post with the same rope, tells him to stay, and goes back to her tea.' },
        { id: 'price', label: 'Ask what he wants for it', says: 'He holds up five fingers. The calf eats his sleeve. He holds up two, and then he puts his face in both hands. He has had it on board for nine days, and there used to be a bed.' },
        { id: 'rope', label: 'Slip the rope, and walk', says: 'It follows you over a dozen boats. On none of them does anybody see a thing. They are very good at it here. One old woman, not seeing you, holds out a cabbage for it as you go by.' },
      ] },
    ],
    end: 'Somebody is going up to Willowmere before it gets light, and does not mind company.',
  },
  // ---- Tomb of the Ninth Serpent
  {
    id: `${L}:tombOfTheNinthSerpent.rooms`, title: 'What each of them lacks', land: L, when: { realm: 1 },
    asks: ['There are four small rooms, and in each lies a serpent of stone. Over the doors stand four words: “Cold.” “Dazzled.” “Disturbed.” The fourth has been left blank. It does not seem to be a warning. It reads more like a list left for a housekeeper.'],
    parts: [
      { is: 'marks', says: 'The first is cold. Somewhere up the stair there must be something to burn.', inOrder: true, holding: 'embers', marks: [{ id: 'brazier' }, at('jaw', 'You set down the pan by its jaw. The frost goes off it from the nose backwards. That takes a while. It is a long serpent.')], spoilt: { cold: 'They have gone out on the stair. Blow on the rest, and carry them lower.' } },
      { is: 'marks', says: 'In the second room burn three lamps that nobody has filled for a thousand years. The serpent has its tail over its eyes. Put the lamps out.', marks: marks('lamp1', 'lamp2', 'lamp3') },
      { is: 'marks', says: 'In the third every step that you take goes round the walls and comes back larger.', inOrder: true, marks: [{ id: 'sit' }, { id: 'still', after: 40, says: 'The echo of your coming in goes round twice more. Then it gets tired, and lies down.' }], spoilt: { stirred: 'You moved your foot. It sounds like the arrival of an army. Sit down again.' } },
      { is: 'solve', says: 'The fourth has no name. The other eight were given theirs when they went up to be dragons. This one was asked as well. Its answer lies on the floor in pieces.', right: ['would', 'rather', 'not'], wrong: 'The pieces slide back to where they were lying. They have plenty of time.', turns: [
        { id: 'not', label: '“Not”' }, { id: 'heaven', label: '“Heaven”' }, { id: 'rather', label: '“Rather”' }, { id: 'gladly', label: '“Gladly”' }, { id: 'would', label: '“Would”' },
      ] },
    ],
    end: '“Would Rather Not.” It goes in over the door as if it had been cut to fit, and it had. Behind you there is a sound of stone, and four heads are lying the other way round. Below the floor, water begins to run out of a room.',
  },
  {
    id: `${L}:tombOfTheNinthSerpent.refusal`, title: 'Why it said no', land: L, gives: { art: 'tidalWave' }, when: { done: [`${L}:tombOfTheNinthSerpent.rooms`] },
    asks: ['The last room is a pool, so clear that you put your hand in to find out where it starts. Writing goes round the bottom in one long coil. To read it you have to walk round, and it begins at the outside.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('turn1', '“They were very civil. They said that I should have the rain to look after, and a palace to do it from.”'),
      at('turn2', '“I asked who would see to the eels. They said that a dragon does not trouble himself with eels.”'),
      at('turn3', '“I said that this was what I had been afraid of.”'),
      at('turn4', '“My brothers come over every spring, very high up. I wave. I do not think that they can see a thing as small as a marsh.”'),
    ] }],
    end: 'In the middle is the print of something that lay there coiled, for longer than there have been words. The water still goes round as it did. You stand and watch how.',
  },
  // ---- The Bog-iron Diggings
  {
    id: `${L}:bogIronDiggings.dig`, title: 'Leave the small ones', land: L, pay: { itemId: 'iron_ore' }, gives: { skill: 'mining' }, again: true, when: { hours: [6, 18] },
    asks: ['“Bog iron grows,” says Hong Laoda. “Take the big lumps and leave the small ones, and in thirty years they are the big ones. My father left me these. He mentioned it every day.” There are five pits. One of them is ripe.'],
    parts: [{ is: 'guess', says: 'Which one do you go down?', tries: 2, wrong: '“Too small,” says Hong Laoda. He has you put it back. Then he has you put the peat back on top of it, and pat it.', among: [
      { id: 'long', label: 'The long pit', tell: 'A line of rust runs through the grass for twelve paces, straight, like a red thread that somebody has pulled.' },
      { id: 'alder', label: 'The pit under the alder', tell: 'A tree is bending over to look, and it is red to the knee.' },
      { id: 'deep', label: 'The deep pit', tell: 'You drop in a pebble. You have time to wonder whether it will answer, and then it rings.' },
      { id: 'fresh', label: 'The new pit', tell: 'There is a skin on the water in all the colours of a starling, and the spade marks at the edge are still sharp.' },
      { id: 'grown', label: 'The pit that grew over', tell: 'You can find no hole at all, only grass that is a little too red at the bottom, and gives when you stand on it.' },
    ] }],
    end: 'It comes up as big as a loaf, and it takes both of your arms and one knee. Under it lie three the size of plums. You cover them up. “See you in thirty years,” says Hong Laoda. He says it to the plums.',
    later: { asks: ['“One is ripe,” says Hong Laoda. “Four are not. Look first, the bucket is heavy.”'], ends: ['You pat the peat down over the small ones. Hong Laoda comes and pats it again after you.', 'There is a frog sitting on it, as red as the iron. You put the frog back as well.', 'He weighs it in his arms. “My father would have said that it was small,” he says. He says so of all of them.'] },
  },
  {
    id: `${L}:bogIronDiggings.nail`, title: 'One nail', land: L, gives: { skill: 'forging' }, keep: 'a crooked nail of your own iron', use: { is: 'opens', at: `${L}:dryBoot.chapel`, says: 'There is a bare wall over the altar, and you put your nail in it. It bends once more on the way, and then it stays. You have nothing to hang on it. You leave it as it is, and it looks a good deal better there than you had expected.' }, when: { hours: [6, 19] },
    asks: ['“Everybody wants to make a sword,” says Tie Sanniang. “I have never seen a roof fall in for want of a sword. You may make a nail. It takes two days, and most of the work is not hitting it.”'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'ore', marks: [
        at('roast', 'You roast it on a wood fire until it stops smelling of pond.'),
        at('charge', 'One basket of ore, one basket of charcoal, one of ore. She counts them in under her breath, and so, after the third, do you.'),
        { id: 'bellows', after: 40, says: '“Slower,” says Tie Sanniang. “It is a furnace. You are not trying to bring it round.”' },
      ] },
      { is: 'marks', nextDay: true, says: 'It has cooled overnight. Break it open.', inOrder: true, marks: [
        at('bloom', 'There is a grey lump in the ash like a burnt bun. She is delighted with it.'),
        at('hammer', 'It is longer than it was. It is also bent. You hit the bend, and then there are two.'),
        at('trough', 'It goes into the water with a very small scream, and is a nail.'),
      ] },
    ],
    end: '“That will never hold anything,” says Tie Sanniang. “Good, for a first. Mine is up there.” It is in the beam over the door, with nothing hanging from it.',
  },
  {
    id: `${L}:bogIronDiggings.offerings`, title: 'Under the second spit', land: L, gives: { karma: 1 }, when: { hours: [6, 18], done: [`${L}:bogIronDiggings.dig`] },
    asks: ['“You find them under the second spit,” says Little Zhu. “Somebody laid them there, they were not dropped. The foreman says that it is for whoever has the spade to decide.” He is very careful to say this after he has given you the spade.'],
    parts: [
      { is: 'marks', marks: [
        at('bowl', 'A wooden bowl of butter, six hundred years old. You smell it. It is still butter.'),
        at('plait', 'A plait of brown hair as long as your arm, tied at both ends with red wool. It was tied by somebody who was in no hurry.'),
        at('toy', 'A wooden sword the length of your forearm. It has been broken, and mended, and broken again in the same place.'),
      ] },
      { is: 'choose', says: 'Little Zhu is looking the other way with all his might.', options: [
        { id: 'back', label: 'Lay them back as they were', says: 'You do it in the order in which they came up. The peat closes over by itself. Little Zhu goes and moves the string, so that the pit will go round.' },
        { id: 'shelf', label: 'Put them on the shelf in the hut', says: 'The diggers have their supper in front of them, and nobody remembers when they last took off their hats for it. In the morning somebody has turned the sword, so that the mend is to the front.' },
        { id: 'add', label: 'Lay them back, with something of yours', says: 'All that you can find is a button. It seems very little. You suppose that they thought so too. Little Zhu asks whether he may put in his good pencil.' },
      ] },
    ],
  },
  // ---- The Dry Boot
  {
    id: `${L}:dryBoot.loft`, title: 'Thirty-one over the stove', land: L, keep: 'warm boots, and somebody expecting them back', use: { is: 'show', to: `${L}:dryBoot.guard`, says: 'Corporal Lu looks at your boots first, as he does with everybody, and sees the grease. “Ke did those,” he says. “Then he is expecting them back.” He opens the other book, the one for the way home, and writes your name in it already.' }, when: { hours: [18, 23] },
    asks: ['“They want turning before midnight,” says Landlord Ke. “Heel to the heat. You will see things in them. You will not have seen them.” There are thirty-one in the loft. That is fifteen pairs, and Landlord Ke’s.'],
    parts: [{ is: 'marks', marks: [
      at('row1', 'Straw, straw, half a sausage, straw, and a love letter that has been used as a sock. You put it back the way it was, except that now it is dry.'),
      at('row2', 'A small pair, very old, and greased this week. In the left one is a note: “Back by the seventh.” It does not say of what.'),
      at('row3', 'One boot by itself. It is a left one, and it shines. Landlord Ke has only a right leg. You turn it too.'),
    ] }],
    end: '“All of them?” says Landlord Ke. All of them. He goes on wiping the same cup. In the morning yours stand by your door, warm, and somebody has seen to the hole.',
  },
  {
    id: `${L}:dryBoot.bones`, title: 'Whose was it?', land: L, again: true, when: { hours: [18, 23] },
    asks: ['Three scholars have a bag of bones. You put in your hand, take hold of one, and say whose it was, without looking. “We used to play for stones,” says Scholar Dou. “But one has to go on meeting people at breakfast. Whoever is wrong must answer a question.”'],
    parts: [{ is: 'guess', says: 'Whose is it?', tries: 1, wrong: '“No!” says Scholar Dou, delighted. “Now tell us: who was the last person you were rude to?” You tell them. They want to know what you ought to have said instead, and it turns out that one of them has a very good idea.', among: [
      { id: 'hare', label: 'A hare’s', tell: 'It is long and light, and bent like something that was just going to jump.' },
      { id: 'heron', label: 'A heron’s', tell: 'It weighs nothing. You think that you have hold of a straw, until you come to the knuckle.' },
      { id: 'pig', label: 'A pig’s', tell: 'There are knife marks on it, and it smells of yesterday’s supper.' },
      { id: 'ox', label: 'An ox’s', tell: 'You cannot get your hand round it, and you cannot get it out of the bag either.' },
      { id: 'pike', label: 'A pike’s', tell: 'It is flat and thin, and there are teeth along it, and one of them has found your thumb.' },
    ] }],
    end: 'So now the question is yours. You ask what they are really looking for out there. They have never yet given the same answer twice, and they always look at one another first.',
    later: { asks: ['The bag goes round the table. “Without looking,” says Scholar Dou. “And whoever is wrong has to answer.”'], ends: ['Your question. You ask what is the worst soup that they have ever had. Widow Ding is standing in the kitchen door.', 'Your question. You ask which of them snores. You get three different names, and nobody has given his own.', 'Your question. You ask Scholar Gan what he had wanted to be. “Taller,” he says.'] },
  },
  {
    id: `${L}:dryBoot.notebook`, title: 'Three spades and a notebook', land: L, when: { done: [`${L}:dryBoot.loft`, `${L}:dryBoot.bones`] },
    asks: ['The scholars have gone in to supper and left their long parcels in the passage. One has come undone. Nobody takes that much string to wrap up a scroll.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [
        at('spade', 'Three spades. They are very clean. You had not expected that of grave robbers.'),
        at('book', 'A notebook. It is all names. Where each of them lay, what was in his pockets, and then, in another hand: “Who ought to be told.” There are a hundred and sixty.'),
        at('page9', 'On the ninth page: “Ding San, third company. A small man. Barefoot.” Where it says who ought to be told there is only a question mark.'),
      ] },
      { is: 'choose', says: 'In the kitchen Widow Ding is asking who wants more. She is a tall woman. The small boots in the loft were greased this week.', options: [
        { id: 'widow', label: 'Take her the notebook', says: 'She reads the page standing at the stove. “He never would wear them,” she says. “He said that they were too good for where he was going.” Then she goes up to the loft, and you hear her turning the boots, as on any other night.' },
        { id: 'scholars', label: 'Tell the scholars who she is', says: 'They have eaten her dumplings for the whole of a fortnight. All three get up and wash, and put on their other shirts, and go and knock at the kitchen door. One of them has forgotten to put down his spade.' },
        { id: 'string', label: 'Tie up the parcel again', says: 'You make a better knot than theirs. At supper Widow Ding gives you the end piece, with the crust. It takes you a long time to eat it.' },
      ] },
    ],
  },
  // ---- Clearwater Eye
  {
    id: `${L}:clearwaterEye.frogs`, title: 'Where nobody is singing', land: L,
    asks: ['All round you, as far as the marsh goes, there are frogs, and every one of them has something to say. Only straight ahead there is a gap in it, as wide as a path. You cannot see anything there at all.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'islet1' },
      at('islet2', 'They stop just before you get there. They are not afraid of you. It is more what people do when a door opens in a library.'),
      { id: 'islet3' },
      at('islet4', 'Behind you they have begun again. The gap is only as long as you are.'),
    ], spoilt: { loud: 'You have gone where they were singing. It was not a path. You get your leg back, and later your boot. Begin again from the first islet.' } }],
    end: 'Then there is white sand under the water, and you can count it. You had forgotten that you could see your own feet in this land. You move your toes, to make sure whose they are.',
  },
  {
    id: `${L}:clearwaterEye.sky`, title: 'The sky of some other day', land: L, gives: { insight: 'water' }, when: { done: [`${L}:clearwaterEye.frogs`] },
    asks: ['Over the marsh there is mist, as there always is. In the pool there is blue. You look up, and down, and up. Then you sit on one of the nine stones, because this is going to take some time.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'stone' },
      { id: 'first', after: 25, says: 'A small white cloud comes in on the left. It is in no hurry. It has the whole pool.' },
      { id: 'second', after: 25, says: 'Two kites, a red one and a patched one. A head goes by along the edge, running, and a hand with a string.' },
      { id: 'third', after: 25, says: 'The string has gone. The patched one gets smaller and smaller, and the head stands still, and looks up. For a moment it is looking at you.' },
    ], spoilt: { stood: 'You stood up, and the water shook. When it is flat again it shows you mist. Sit down.' } }],
    end: 'Whose day that was, you do not find out, or when. When you stand up the back of your neck is warm, as it is after a day in the sun.',
  },
  {
    id: `${L}:clearwaterEye.flask`, title: 'One flask, before it is light', land: L, keep: 'a flask of clear water, for the healer of Bittersweet Vale', use: { is: 'show', to: 'redDust:bittersweetVale.geng', says: 'She holds it up, and looks through it at the goat, and then at you. She drinks one mouthful, and stands still. “Nothing,” says Healer Geng. “It is the only thing since the spring that has tasted as it ought to.” She puts the rest away, to measure other things by.' }, when: { hours: [2, 5], done: [`${L}:clearwaterEye.sky`] },
    asks: ['There is a healer in Bittersweet Vale who asks every traveller for one flask of water with nothing in it. It has to be filled while the pool is dark. Afterwards there is already a sky in it.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'flask', marks: [
      { id: 'ninth' },
      { id: 'fill', after: 20, says: 'You hold it under and let the water come in by itself. It makes one sound, right at the end, like somebody agreeing.' },
      { id: 'cork' },
    ], spoilt: { stirred: 'You have woken the sand. It goes up, and comes down one grain at a time, and you wait for the last of them. Begin again.' } }],
    end: 'You hold it against the first light. You can see that you are holding something only by how carefully you are doing it.',
  },
  // ---- The Poison Eater's Raft
  {
    id: `${L}:poisonEatersRaft.taster`, title: 'The taster’s taster', land: L, pay: { itemId: 'serpent_gall' }, again: true, when: { hours: [6, 20] },
    asks: ['“I take it, and you watch me,” says Mei Kushen. “When I can no longer say what I need, you bring it. The last one brought me a chair.” She swallows, folds her hands, and waits with every sign of enjoyment.'],
    parts: [{ is: 'guess', says: 'What does she need?', tries: 2, wrong: 'She shakes her head. The next thing that you know, you are lying among the beans, and she is looking after you.', among: [
      { id: 'blanket', label: 'A blanket', tell: 'There are small rings in her tea, one after another, and she has not touched the table.' },
      { id: 'water', label: 'Water, all of it', tell: 'She is looking at the marsh as you have seen people look at a roast duck.' },
      { id: 'ginger', label: 'Ginger', tell: 'She has turned the colour of the bottom shelf, and is holding on to the raft, which is not moving.' },
      { id: 'lie', label: 'To lie down', tell: 'She is explaining something to the stove, and the stove appears to be winning.' },
      { id: 'nothing', label: 'Nothing. That was her soup', tell: 'She frowns. She tastes it again. She gets up by herself and fetches the salt.' },
    ] }],
    end: '“Good,” she says, when she has her face back. She writes it down: the day, the dose, what it was like, and under “Present” your name. There are forty years of it, and the handwriting never gets any worse.',
    later: { asks: ['“Are you watching?” says Mei Kushen, and has swallowed it before you can say yes.'], ends: ['She writes it down, crosses out “unpleasant”, and puts “brisk”.', '“And what did I say?” she asks. You tell her. She goes and apologises to the stove.', 'She reads you yesterday’s line, and then today’s, and would like to know which is better written.'] },
  },
  {
    id: `${L}:poisonEatersRaft.antidote`, title: 'A guest in the wrong chair', land: L, gives: { recipe: 'remedy.antidote' }, keep: 'a small gourd that tastes of pond', use: { is: 'show', to: `${L}:nineShadeLotusWater.picker`, says: 'Shuang Er smells at the gourd through her mask, and then without it. “Pond,” she says. “She puts that in on purpose. Otherwise people would take it for pleasure.” She nods over at the stakes. “It is good for getting in. It is no good at all for staying there.”' },
    asks: ['“You do not fight a poison,” says Mei Kushen. “It is a guest who has sat down in the wrong chair. You offer it a better one.” The better one is made of toad’s venom, or serpent’s gall, and enough common grass to hide it in.'],
    parts: [
      { is: 'give', says: 'She holds out a pan.', gives: [[{ itemId: 'toad_venom', qty: 1 }, { itemId: 'spirit_grass', qty: 2 }], [{ itemId: 'serpent_gall', qty: 1 }, { itemId: 'spirit_grass', qty: 2 }]] },
      { is: 'marks', says: 'Now to the still.', inOrder: true, marks: [
        at('mortar', '“Smaller,” she says. You make it smaller. “It has to be so small that it forgets what it was.”'),
        { id: 'still', after: 30, says: '“Do not look at it,” she says. “Would you like that?” The two of you look at the beans, until something behind you goes plop.' },
        at('cup', '“After me,” she says, and drinks. In forty years she has never let a visitor go first.'),
      ] },
    ],
    end: 'She fills a gourd for you. “With that you can go into the lotus as far as the middle. Do not thank me now. Come and thank me the day after.”',
  },
  {
    id: `${L}:poisonEatersRaft.turn`, title: 'The beans are in the shade', land: L, pay: { itemId: 'toad_venom' }, again: true, when: { hours: [5, 11], every: { days: 4, on: 1 } },
    asks: ['The water has turned in the night, and has taken the raft round with it. “The whole garden is facing backwards,” says Mei Kushen. “It weighs as much as a temple, so there is no point in shoving. Go round the corners, and be a nuisance to each of them.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'pole', marks: [
      { id: 'corner1' }, at('corner2', 'It has moved by the width of a bean. “There!” says Mei Kushen.'), { id: 'corner3' }, { id: 'corner4' }, { id: 'corner1b' },
    ], spoilt: { stuck: 'You pushed too hard, and the pole has stayed where it was while the raft went on. You wade after it. Begin again at the first corner.' } }],
    end: 'The still room swings out into what there is of the sun. All along the edge the ugly plants turn their heads, one after another, like a row of people in a theatre when somebody has come in late.',
    later: { asks: ['The water has turned again in the night, and the garden is facing backwards. Mei Kushen holds out the pole. “Every corner,” she says, “and gently.”'], ends: ['The beans are in the sun. Mei Kushen moves her chair into the shade that they have left.', 'Something under the raft comes loose with a belch. She writes down the smell.', 'It stops a little crooked. “Leave it,” says Mei Kushen. “It is good for the ones that sulk.”'] },
  },
  {
    id: `${L}:poisonEatersRaft.year`, title: 'This year’s', land: L, gives: { insight: 'poison' }, when: { done: [`${L}:poisonEatersRaft.taster`, `${L}:poisonEatersRaft.antidote`] },
    asks: ['One new one every year, for forty years. “My pupil used to choose it,” says Mei Kushen. “Now I stand in front of that shelf as other women do in front of a wardrobe. You choose.”'],
    parts: [{ is: 'choose', options: [
      { id: 'lotus', label: 'The ninth shade of lotus', says: 'She goes blind until supper, and describes it to you, very pleased. It is not dark at all, she says. It is every colour, with no edges.' },
      { id: 'pool', label: 'Water from the Blood Pool', says: 'She rolls it round her mouth. “This is rust,” she says. Only an expert can be as disappointed as that. “Who has been telling people that it was anything else?”' },
      { id: 'rest', label: 'None. Take a year off', says: 'She is quiet for a while. “Is that allowed?” she says. She makes tea, plain tea, and drinks all of it, and keeps looking at you over the cup.' },
    ] }],
  },
  // ---- The Stake Field
  {
    id: `${L}:stakeField.slow`, title: 'Slow is harder', land: L,
    asks: ['Two hundred stakes stand in eighty metres of water. “Slow first,” says Old Huang. “When you are quick you are only afraid once.” Four children have stopped what they were doing and are finding themselves somewhere to sit.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'stake1' }, { id: 'stake40' }, at('stake90', 'You are in the middle. This is where it is a mistake to think about being in the middle.'), { id: 'stake150' }, { id: 'far' }], spoilt: { wet: 'You are in the water. It is up to your chest, and rather warm, and somebody on the bank has fallen off a barrel laughing. Begin again at the first stake.' } }],
    end: 'You are over. While you were doing it a girl called Tadpole has been across three times, once with a kitten.',
  },
  {
    id: `${L}:stakeField.fast`, title: 'Do not think', land: L, again: true, gives: { body: true }, when: { done: [`${L}:stakeField.slow`] },
    asks: ['“You are thinking,” says Tadpole. “I can see it from here. Your forehead goes like that.” She shows you. “Your feet have been walking for years. Let them.”'],
    parts: [{ is: 'marks', inOrder: true, within: 60, marks: marks('stake1', 'stake40', 'stake90', 'stake150', 'far'), spoilt: { wet: 'Splash. “What were you thinking about?” says Tadpole. You were thinking about not thinking. She has seen that before. Begin again.' } }],
    end: '“Better,” says Tadpole. She is on the far bank already, eating something. “You only thought once, in the middle. It was about lunch.” It was.',
    later: { asks: ['“Again,” says Tadpole. “And do not do that thing with your forehead.”'], ends: ['“You thought twice,” says Tadpole. “But you were quick about it.”', 'Sprat has fallen off something, to see you better.', 'Tadpole has gone home for her tea. On the last stake lies half a radish, with a bite in it, and you think that it is for you.'] },
  },
  {
    id: `${L}:stakeField.night`, title: 'Tock', land: L, when: { hours: [20, 5], done: [`${L}:stakeField.fast`] },
    asks: ['“In the dark you knock,” says Old Huang. He gives you a stick. “A good one says tock. A rotten one says tuck. And if it says nothing at all, you wait politely, because that is not a stake.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'stick', marks: [
      at('knock1', 'Tock.'), at('knock2', 'Tock.'), at('knock3', 'Tuck. You take the long step.'), at('knock4', 'Nothing. You wait politely. After a while it opens an eye, sees that you have manners, and sinks.'), at('knock5', 'Tock.'),
    ], spoilt: { wet: 'You did not knock. It is much colder at night, and there is something else in here that is also standing still. Begin again.' } }],
    end: 'He is sitting on the far bank, dry, and you never heard him pass. “That was how I went to work, for forty years,” says Old Huang. “An eel sleeps lightly. The man who owns it sleeps even lighter.”',
  },
  {
    id: `${L}:stakeField.jar`, title: 'With a jar on your head', land: L, keep: 'a name that children gave you: Not Too Bad', use: { is: 'opens', at: `${L}:stakeField.hut`, says: 'There is chalk on the sill. You look at the wall, and put the chalk down again. You have not won anything. “You can put it on the side,” says somebody, behind you, with a mouth full of ribbon. “That is for names that were not for winning.” There has never been anybody on the side before.' }, when: { hours: [7, 19], done: [`${L}:stakeField.night`] },
    asks: ['The jar is full. It has to be full on the other side as well. Big Tooth holds the record, with half a cup lost, and he has a ribbon for it, and he is standing where you will be able to see it the whole way.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'jar', marks: marks('stake1', 'stake40', 'stake90', 'stake150', 'far'), spoilt: { wet: 'You, and the water, and then the jar, which floats. All four of them know a song about it. Begin again.', spilt: 'It has gone down the back of your neck. You would not think that one jar held so much. Fill it, and begin again.' } }],
    end: 'Nobody laughs. Tadpole takes the jar down, looks into it, and shows it to the others. They walk a little way off and talk about it. Then Big Tooth comes back with a face like a judge and tells you what they have decided to call you.',
  },
  {
    id: `${L}:stakeField.race`, title: 'The race on the ninth', land: L, pay: { stones: 9 }, again: true, when: { hours: [8, 18], every: { days: 9, on: 8 }, done: [`${L}:stakeField.fast`] },
    asks: ['On the ninth everybody races, Rushlight against Reedmoor, and whoever falls in swims the rest. The prize is a bun. “You are neither,” says Old Huang, looking you over, “so you will have to run for yourself. It is a lonely way to win a bun.”'],
    parts: [{ is: 'marks', inOrder: true, within: 50, marks: [{ id: 'stake1' }, at('stake40', 'Somebody goes by between your legs.'), { id: 'stake90' }, at('stake150', 'You pass Big Tooth. He is swimming, with dignity.'), { id: 'far' }], spoilt: { wet: 'You are swimming. So are most of the others. A grandmother on the bank is shouting something about elbows. Begin again.' } }],
    end: 'You are fourth, behind three people who come up to your belt. The bun is cut into as many pieces as there are runners, as it is every time, and is stale, as it is every time.',
    later: { asks: ['It is the ninth. Both banks are full, and the bun is on its plate. “You are still neither,” says Old Huang.'], ends: ['You are sixth. The grandmother who was shouting about elbows is second, and shows you hers.', 'Admiral, who is a kitten, gets there first. There is a long argument about it, and he is given the end piece.'] },
  },
  // ---- The Ferrymen's Rope Shrine
  {
    id: `${L}:ferrymensRopeShrine.pull`, title: 'Count who gets out', land: L, pay: { stones: 10 }, again: true, when: { hours: [6, 20] },
    asks: ['“You will want to talk,” says Big He. “People do. The rope tells you when to pull, so be quiet and let it. And when we are over, count who gets out.” Six people get in, and a duck.'],
    parts: [
      { is: 'marks', inOrder: true, within: 180, holding: 'ferryRope', marks: marks('near', 'buoy', 'far'), spoilt: { slack: 'You pulled when you felt like it. The river felt like something else. Big He gets the rope back, and says nothing, for much longer than he usually does. Begin again.' } },
      { is: 'guess', says: 'How many got out?', tries: 2, wrong: '“Count the ones who were here,” says Big He, “and not the ones whom you were expecting.”', among: [
        { id: 'six', label: 'Six, and a duck', tell: 'They get out in the order in which they got in. The duck goes last, and is the only one to say thank you.' },
        { id: 'five', label: 'Five, and a duck', tell: 'They have all gone up the bank. Under the bench there is still a pair of feet, asleep.' },
        { id: 'seven', label: 'Seven, and a duck', tell: 'The last of them gets out slowly, and nobody gives him a hand. Six people have left wet prints on the stage.' },
        { id: 'no', label: 'Six, and no duck', tell: 'A small boy goes by you with his coat buttoned up to the chin, walking very straight. The coat says something.' },
      ] },
    ],
    end: '“Then that is what it was,” says Big He. He cuts it into the post as you said it. The post goes back a long way, and here and there a number is higher than it ought to be, and nobody has corrected it.',
    later: { asks: ['Six get in, and the duck. Big He gives you the rope, and lays a finger on his lips.'], ends: ['Big He cuts it into the post. The knife has got quite thin.', 'He cuts it in, and nods, and gives you half an onion.', 'He cuts it in. A woman on the bank asks him whether that was right. He looks at her until she picks up her basket.'] },
  },
  {
    id: `${L}:ferrymensRopeShrine.splice`, title: 'Married, not tied', land: L, pay: { stones: 10 }, gives: { skill: 'fishing' }, when: { hours: [6, 20] },
    asks: ['“A knot is an argument,” says Hu Jie. “It holds as long as both sides keep pulling. A splice is a marriage. You open both of them up, put them together, and after that each strand goes over one of the others and under the next, twice, and then it says where it lives now.”'],
    parts: [{ is: 'solve', says: 'Two ends of rope, three strands in each. What do you do?', right: ['open', 'marry', 'over', 'under', 'over', 'under', 'bury'], wrong: 'He gives it one pull, and it is two ropes. “They were only visiting,” says Hu Jie.', turns: [
      { id: 'over', label: 'Over one' }, { id: 'bury', label: 'Bury the tails' }, { id: 'marry', label: 'Push the ends together' }, { id: 'knot', label: 'Tie a knot, for safety' }, { id: 'under', label: 'Under the next' }, { id: 'open', label: 'Open the strands' },
    ] }],
    end: 'He hangs on it. Then he calls Big He, who hangs on him. Then somebody fetches the duck. It holds. “I shall put that one over the middle,” says Hu Jie, which is where the river is deepest.',
  },
  {
    id: `${L}:ferrymensRopeShrine.night`, title: 'The turn after midnight', land: L, when: { hours: [22, 4], done: [`${L}:ferrymensRopeShrine.pull`] },
    asks: ['At night the ferry goes over once in each hour, whether anybody has called or not. “It is only a rule,” says Little Shen, who has the turn. He has put out seven cups, and there are two of you.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('bell', 'You ring once. Nobody answers. “Good,” says Little Shen. “Mind the step,” he adds, and not to you.'),
      { id: 'buoy', after: 25, says: 'Half way over, the boat lies a hand’s breadth lower than it did.' },
      { id: 'stage', after: 15, says: 'He takes off the chain on the far side, and waits for as long as it takes to say good night to five people.' },
      { id: 'home', after: 25, says: 'Going back it hardly touches the water.' },
    ] }],
    end: '“My grandfather did not call,” says Little Shen. “He stood here for three nights. He told my mother so in a dream. He had not liked to wake anybody.” He washes up the cups, all seven.',
  },
  {
    id: `${L}:ferrymensRopeShrine.knot`, title: 'A knot for somebody', land: L, gives: { insight: 'karma' }, when: { done: [`${L}:ferrymensRopeShrine.splice`, `${L}:ferrymensRopeShrine.night`] },
    asks: ['Each dead ferryman has a rope here, and each rope has knots in it that were tied by other people. “You do not tie yourself to them,” says Shu Kuan. “You only let them know which end you are holding.” He has given you an arm’s length of new rope.'],
    parts: [{ is: 'choose', says: 'For whom?', options: [
      { id: 'lost', label: 'Somebody you have lost', says: 'You make it slowly. When you hang it up it is not heavy at all, and you stand with your hands out for a little longer than you need to.' },
      { id: 'owe', label: 'Somebody you owe', says: 'You pull it tight. It comes loose. You pull it tight again. “It does that,” says Shu Kuan, “until you have been to see them.”' },
      { id: 'yet', label: 'Somebody you have not met yet', says: '“Nobody has ever asked for that,” says Shu Kuan. He finds you a hook nearer to the door, so that they will not have to look for it.' },
    ] }],
  },
  // ---- Where the Wind Is Black
  {
    id: `${L}:whereTheWindIsBlack.gust`, title: 'Today’s wind', land: L, gives: { insight: 'wind' }, when: { hours: [17, 20] },
    asks: ['In this whole marsh the air has not moved for as long as anybody can say. On this one hill all the reeds are combed flat, and all to the north. You stand on it as the light goes, and for quite some time you are only somebody standing on a hill.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'top' }, { id: 'gust', after: 45 }], spoilt: { left: 'You had gone a few steps down when your hat went past you. You have missed the front of it. Go up again.' } }],
    end: 'It comes out of the south, black with ash: all the wind that everybody else has not had today. It goes through you, and smells of iron and of old fires. Then the reeds get up again, as far as they still can.',
  },
  {
    id: `${L}:whereTheWindIsBlack.kites`, title: 'Glue on the tail', land: L, when: { hours: [17, 20], done: [`${L}:whereTheWindIsBlack.gust`] },
    asks: ['“It always brings something,” says Hua Yuan. “Ash, for the most part. Once a very surprised owl. So I put glue on the tails.” He has three kites, and has been waiting for somebody with a second pair of hands.'],
    parts: [
      { is: 'marks', holding: 'kite', marks: [at('red', 'The red kite comes down with a scrap of paper on its tail. “…quieter here than they told us, and the soup is not as good as yours, and”', [17, 20])] },
      { is: 'marks', nextDay: true, holding: 'kite', says: 'The blue one, this evening.', marks: [at('blue', '“…both pairs of socks, before you ask. Everybody says that it will be over by the seventh, so”', [17, 20])] },
      { is: 'marks', nextDay: true, holding: 'kite', says: 'And the patched one.', marks: [at('patched', '“…keep my boots dry. I shall want them. San.”', [17, 20])] },
      { is: 'choose', says: 'It was written on the Battlefield of Fallen Gods. That is a hundred years of ash to come through, or ten. Hua Yuan cannot tell. Where should it go?', options: [
        { id: 'boots', label: 'Down to the Dry Boot', says: 'Widow Ding lays the three scraps on the table in the wrong order, and then in the right one. “I did,” she says to the last of them. “I have.”' },
        { id: 'kite', label: 'On to where it was going', says: 'You tie all three to the patched kite, and Hua Yuan cuts the string. It goes up over the mountains, still climbing. He goes on looking when there is nothing left to look at.' },
        { id: 'rider', label: 'To Luo Qingtian, in Frostpeak', says: 'Nine days later something very large comes down on the hill, badly, and then again. “The south wind of the wet year!” says Luo Qingtian. He takes the scrap in both hands. “I have had the envelope all this time.”' },
      ] },
    ],
  },
  // ---- The Quiet Loom House
  {
    id: `${L}:quietLoomHouse.signs`, title: 'Not a word', land: L, when: { hours: [7, 20] },
    asks: ['Eleven looms are running, and thirty women do not say a word, because a voice makes the thread jump. They are not silent. Their hands never stop. You stand by the door and watch until some of it begins to mean something.'],
    parts: [
      { is: 'marks', marks: [
        at('thumb', 'One of them holds up a thumb, and the woman across from her looks round at once. So a thumb is “you”.'),
        at('walk', 'Two fingers walk along a sleeve. Somebody gets up and leaves the room.'),
        at('cheek', 'A flat hand, laid against a cheek. The lamp at the end loom is put out, and nobody goes near it.'),
        at('fist', 'A fist, which opens. Everybody comes to look.'),
      ] },
      { is: 'solve', says: 'The youngest has fallen asleep sitting up, with the shuttle in her hand. The eldest looks at you, and then at her. You are being asked to deal with it. You. Go. Sleep.', right: ['thumb', 'walk', 'cheek'], wrong: 'Eleven women get up and bring you tea. You will never know what you said.', turns: [
        { id: 'fist', label: 'Open a fist' }, { id: 'cheek', label: 'A hand against your cheek' }, { id: 'thumb', label: 'Hold up a thumb' }, { id: 'walk', label: 'Walk two fingers' },
      ] },
    ],
    end: 'The girl opens one eye, reads your hands, and goes. The eldest says nothing. But she says it to you, now, and not to the wall behind you.',
  },
  {
    id: `${L}:quietLoomHouse.spiders`, title: 'One pluck is good news', land: L, pay: { itemId: 'spirit_thread' }, again: true, when: { done: [`${L}:quietLoomHouse.signs`] },
    asks: ['“You feed them at the edge,” says Yin Lan, who may talk up here, and does so all day. “Pluck the web once, and she comes to see what you have brought. Twice is a fly. Three times is another spider, and I would rather that you did not.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'moths', marks: marks('north', 'gable', 'chimneySide', 'oldLady'), spoilt: { plucked: 'You plucked twice. She has come all the way down to look at so large a fly. Yin Lan hums at her until she loses interest. Begin again at the north beam.' } }],
    end: 'The last of them is called the Old Lady, and weighs as much as a cat. She takes the moth from you, wraps it, thinks about it, and hands it back. “That is for your supper,” says Yin Lan, and has to sit down. “She only does that with family.”',
    later: { asks: ['“They have been asking for you,” says Yin Lan. “Once, at the edge, not twice, you know what comes of twice, she sulks, and then who has to sing to her? North beam first.”'], ends: ['The Old Lady takes the moth, and lets one leg rest on your sleeve while she eats.', 'The one in the gable has moved house, by about a yard. Yin Lan tells you why, all the way down the ladder.', 'The Old Lady wraps the moth and hangs it up next to three others. “Those are for guests,” says Yin Lan.'] },
  },
  {
    id: `${L}:quietLoomHouse.weave`, title: 'One hand’s breadth', land: L, keep: 'a hand’s breadth of grey silk, with one mistake in it', use: { is: 'show', to: 'cloudpiercer:quSilkCourt.min', says: 'Qu Min turns it over and looks at the back, as they all do. Her finger stops at the one thread. “They saw that,” she says. “They saw it, and they left it in, and it has held.” It is some time before she gives it back to you.' }, when: { hours: [7, 20], done: [`${L}:quietLoomHouse.signs`] },
    asks: ['The eldest points to the empty loom, and then to you, and then she shows you with her hand how much: as far as from her thumb to her little finger. She seems to think that it will take three days. You had thought an afternoon.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [{ id: 'bench' }, { id: 'shuttle', after: 40, says: 'You have done two fingers’ breadth. You look round, to see whether anybody has noticed. All of them have.' }] },
      { is: 'marks', nextDay: true, says: 'It has been unpicked in the night, back to your first mistake.', inOrder: true, marks: [at('bench', 'There is one row left. It is a very good row.'), { id: 'shuttle', after: 40, says: 'You go more slowly. The loom has been trying to tell you about that. It has a kind of limp, and you had been hurrying it.' }] },
      { is: 'marks', nextDay: true, says: 'Go and see how much there is this morning.', inOrder: true, marks: [at('bench', 'All of it is still there. You count the rows twice.'), { id: 'shuttle', after: 40 }] },
    ],
    end: 'The eldest turns it over and looks at the back, where people cheat. She lays her finger on one thread. She has known about it since yesterday, it seems, and has left it in for you. Then she cuts it from the loom herself.',
  },
  {
    id: `${L}:quietLoomHouse.cousin`, title: 'The three-legged heron', land: L, when: { done: [`${L}:quietLoomHouse.weave`, `${L}:quietLoomHouse.spiders`] },
    asks: ['“The Blood Moon has our heron,” says Yin Baosi. She has come out to the gate to say it. “I do not mean the silk, I mean the pattern. There are three girls who could draw it with their eyes shut. I do not wish to know which. Find out.”'],
    parts: [
      { is: 'marks', marks: [
        at('dye', 'Yin Qiao was at the dye vat for the whole of that week. She is blue to the elbows, and will be until the spring. There is no blue on the gate.'),
        at('loft', 'Yin Lan has not been past the gate this year. The spiders fret. She fell out with a goose over it.'),
        at('mat', 'Under Yin Ruo’s mat are six bottles of lung medicine from a shop in Reedmoor where nothing is cheap. In the last room of the house her mother is coughing.'),
        at('copy', 'This is what the Palace was sold. It is a fine drawing. The heron has three legs. No Yin has ever drawn a heron with three legs, not by mistake.'),
      ] },
      { is: 'choose', says: 'Yin Baosi is waiting by the gate, looking at the road. What do you tell her?', options: [
        { id: 'ruo', label: 'That it was Yin Ruo', says: '“With three legs,” says Yin Baosi. She laughs, and behind her eleven looms stop dead. Then she asks what a bottle costs, and when you tell her she is not laughing.' },
        { id: 'cough', label: 'That somebody in the last room coughs', says: '“We have all heard her,” says Yin Baosi. She turns that over, as she does with cloth, and looks at the back. From that evening on the medicine stands on the kitchen shelf, next to the salt.' },
        { id: 'nobody', label: 'That you could not find out', says: '“Nor could I,” says Yin Baosi. “I have not been able to find out since the spring.” Behind the lattice somebody drops a bobbin, and it rolls for a long way.' },
      ] },
    ],
  },
  // ---- The Boat With No Oars
  {
    id: `${L}:boatWithNoOars.first`, title: 'Step in', land: L, when: { hours: [3, 6] },
    asks: ['There is a boat where there was none yesterday. A man lies asleep in it with a hat over his face. It has no oars and no rope. On the bow, where one would write a name, somebody has written “Yes?”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('bow', 'It dips. “Mind the cat,” says the man, quite clearly, and goes on sleeping. There is no cat.'),
      { id: 'quiet', after: 30, says: 'It is moving. You did not see it begin.' },
      { id: 'gap', after: 30, says: 'Frogs, on every side. Then on one side there are none, and the boat turns its nose that way and stands still, like a dog at a door that it is not allowed to open for you.' },
    ], spoilt: { woke: 'He sits up. “Are we there?” he says. You both look round, and there is the bank, an arm’s length away. He lies down again. You will have to wait until he means it. Begin again at the bow.' } }],
    end: 'It gets light. You are where you got in. Both of your boots are wet, and there is a small green frog on the seat, which was not asked either.',
  },
  {
    id: `${L}:boatWithNoOars.second`, title: 'Move over', land: L, when: { hours: [3, 6], done: [`${L}:boatWithNoOars.first`] },
    asks: ['He has turned over in the night. Now he lies along the side where you sat, with one arm out, and a boat with everybody on one side of it goes round in a circle. You will have to sit somewhere else, and to find out where.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('stern', 'No. The bow goes up, and he slides a little towards you, and sighs.'),
      at('bow', 'No. That is his feet.'),
      { id: 'middle', after: 20, says: 'There. It goes off straight, as if it had only been waiting for you to be sensible.' },
      { id: 'lamp', after: 30, says: 'A light passes, low on the water, with a smell of vinegar. On a raft sits an old woman with a cup in her hand. She lifts it to you, and drinks, and pulls a dreadful face, and is gone.' },
    ], spoilt: { woke: '“I was just resting my eyes,” he says, and rests them. The boat has not gone anywhere. Begin again at the stern.' } }],
    end: 'When it is light his coat is over both of you. He is asleep. You look at him rather closely, to be certain.',
  },
  {
    id: `${L}:boatWithNoOars.third`, title: 'Left or right?', land: L, gives: { insight: 'dream' }, when: { hours: [3, 6], done: [`${L}:boatWithNoOars.second`] },
    asks: ['This time the boat has come right up on to the grass. You get in. It is a good way out before he speaks. “Left or right?” he says from under the hat. He is breathing like somebody asleep.'],
    parts: [{ is: 'choose', options: [
      { id: 'left', label: '“Left.”', says: 'A bank goes by, and along it a row of yellow eyes, all of them on their way home. The last and largest pair stops to let you pass.' },
      { id: 'right', label: '“Right.”', says: 'A town goes by, upside down, with all of its lamps lit, and no town on top of it. You count the windows until the mist shuts.' },
      { id: 'none', label: 'Do not answer', says: '“Very wise,” he mumbles. “I never know either.” The boat stands still in the middle of the water until it is day. You have not slept so well for a month.' },
    ] }],
  },
  // ---- The Cold Row
  {
    id: `${L}:coldRow.contracts`, title: 'Read any three', land: L, when: { realm: 3, hours: [7, 20] },
    asks: ['“They sign while they are alive,” says Qi Wen. “Seven years’ service with us, and after that a grave of their own, with a stone, and somebody to weed it. Read any three. You will want to say something after the first. Kindly wait.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('porter', 'A porter. “I should like to be put to carrying,” he has added at the bottom, “as I am used to it.”'),
      at('mother', 'A mother of four. “My face is to be covered, in case one of the children should come by.” One did. Somebody has noted in the margin that she stopped to ask the way, and was shown it.'),
      at('young', 'A man of twenty. Under “Reason” he has written: “I want to have had a stone.”'),
      at('fourth', 'The fourth lies face down. Qi Wen slides it out of your reach, quite gently. You have seen it all the same. Where the years should stand there is nothing.'),
    ] }],
    end: '“Well?” says Qi Wen. You find that you have nothing to say. “No,” he says. “It is much easier from outside.”',
  },
  {
    id: `${L}:coldRow.wash`, title: 'Warm water', land: L, pay: { stones: 15 }, gives: { skill: 'puppetry' }, again: true, when: { realm: 3, hours: [6, 12] },
    asks: ['“Once a week, each of them,” says Auntie Mi, “and the water is to be warm.” You say that surely they cannot feel it. “No,” says Auntie Mi. “I can.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'basin', marks: [
      { id: 'kettle' }, at('hands', 'The hands first. They tell you what each of them did. The baker’s have burns on them, and everybody is careful of the burns.'), at('face', 'Then the face, from the forehead down, and you say good morning. Everybody does. It was never decided.'), { id: 'cloth' },
    ], spoilt: { cold: 'It has gone cold while you were getting up your courage. Auntie Mi has already put the kettle on again. Begin again.' } }],
    end: 'He gets up and goes to his work, and holds the door for somebody on his way out. “It is only a habit,” says Auntie Mi. You ask whether she means his or hers. She has never been able to find out.',
    later: { asks: ['“It is warm,” says Auntie Mi, with her elbow in it. “Yours is the one by the window today.”'], ends: ['She looks behind the ears, where people forget. You had not forgotten.', 'He gets up, and does up his own top button. Auntie Mi waits until he has gone out before she says anything, and then she does not.', 'There is some warm water over. Auntie Mi washes her own hands in it, and then holds the basin for you.'] },
  },
  {
    id: `${L}:coldRow.ending`, title: 'You may stop', land: L, gives: { insight: 'death' }, when: { realm: 3, hours: [16, 20], done: [`${L}:coldRow.contracts`] },
    asks: ['Qiu Da’s seven years are up this evening. “It wants a witness who never knew him,” says Old Ji, “so that it is not only friends who say that it was done properly. You need not feel anything. Most do.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('hall', 'Qi Wen reads him the contract, all of it, and asks him whether it has been kept. He waits for an answer for exactly as long as he would for anybody.'),
      at('stone', 'The stone has his name on it, and what he did: “He mended the road to Lampwick.” You came by that road.'),
      { id: 'grave', after: 20, says: '“You may stop,” says Old Ji. Qiu Da puts down the spade. Then he picks it up again, and leans it on the wall, where it will not be in anyone’s way.' },
    ] }],
    end: 'They fill it in by hand, all twenty-five of them. You ask why none of the others is set to do it. They are quite shocked.',
  },
  {
    id: `${L}:coldRow.ninth`, title: 'Supper in the ninth cave', land: L, when: { realm: 3, hours: [17, 22], done: [`${L}:coldRow.ending`] },
    asks: ['Every contract on the shelf has a number of years in it but one. It belongs to the ninth cave. Master Hai lives there, who has been with the Row longest of them all, and the light in it goes on at suppertime.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [
        at('curtain', 'A table is laid for two. She sits very straight. Her hair has been combed by somebody who is not good at it.'),
        at('stone', 'Behind the door stands a gravestone with its face to the wall. It has a wife’s name on it, and a date. She should have been let go twelve years ago.'),
        at('cup', 'He fills her cup. When it has gone cold he drinks it himself, so that it is empty, and fills it again.'),
      ] },
      { is: 'choose', says: 'He has not seen you. What do you do?', options: [
        { id: 'tell', label: 'Tell Qi Wen', says: 'Qi Wen shuts his ledger. “I moved it out of your reach,” he says, “so that somebody would finally ask.” All of them go down that evening, and sit on the ground outside the cave, and wait until he comes to the curtain himself.' },
        { id: 'him', label: 'Go in, and speak to him', says: '“I meant to,” says Master Hai. “Every autumn.” You carry the stone out between you. The three words have to come from him. He does not manage it until it is getting light.' },
        { id: 'leave', label: 'Let the curtain fall', says: 'Going away, you can hear him. He tells her about his day, and leaves a gap, and laughs at what she would have said.' },
      ] },
    ],
  },
  // ---- The Other Lampwick
  {
    id: `${L}:otherLampwick.count`, title: 'One window short', land: L, when: { realm: 3, hours: [20, 4] },
    asks: ['Across the water stands Lampwick with all its lamps lit. Lampwick is also behind you, where you left it. “Count the windows,” says the old man on the bench. “Do not tell me how many. Tell me whose.”'],
    parts: [
      { is: 'marks', inOrder: true, marks: [
        at('there', 'Over there: nine in the top row, seven in the middle, and five along the quay.'),
        at('here', 'You turn round. Nine, seven, and six along the quay.'),
        at('again', 'You turn back and take the quay again, slowly. Five, and a gap, like a tooth.'),
      ] },
      { is: 'solve', says: 'The real quay, from the bridge: toll house, mill, blue door, baker, net loft, tavern. The other one, from the bridge: light, light, dark, light, light, light. How do you come to the right door?', right: ['bridge', 'three', 'blue'], wrong: 'You have lost your place. The lamps over there wait until you have gone back to the beginning. They seem to be used to it.', turns: [
        { id: 'tavern', label: 'Start at the tavern' }, { id: 'bridge', label: 'Start at the bridge' }, { id: 'three', label: 'Count to three' }, { id: 'four', label: 'Count to four' }, { id: 'baker', label: 'The baker’s' }, { id: 'blue', label: 'The blue door' },
      ] },
    ],
    end: '“Third from the bridge,” says Grandfather Wei. “That is what I make it, too.” He gets out a key, and looks at it, and it has a dab of blue paint on it.',
  },
  {
    id: `${L}:otherLampwick.window`, title: 'Third from the bridge', land: L, gives: { insight: 'illusion' }, when: { realm: 3, hours: [20, 4], done: [`${L}:otherLampwick.count`] },
    asks: ['“My mother rowed out to look at it, when I was eight,” says Wei Huilan. “Every night since then he has left a lamp in our window, so that she can find the house. And over there it is always dark. He thinks that it means something. So do I. We do not think the same thing.”'],
    parts: [{ is: 'choose', says: 'Neither of them has ever dared to try anything. You are not family.', options: [
      { id: 'out', label: 'Put out the lamp at home', says: 'Huilan goes back and does it. Now both towns have a dark window, third from the bridge. “So,” says the old man. “She has not lost her way. She has only moved.” They walk home, arguing about soup.' },
      { id: 'light', label: 'Light a lamp here', says: 'You set it on the bench, and third from the bridge a light comes up. It is only your own lamp in the water. You all know that. The old man lifts his hand to it, and Huilan lets him.' },
      { id: 'row', label: 'Row over and knock', says: 'There is no town there. You turn the boat, and the lamps are on the side that you came from. Third from the bridge somebody stands at the window, and holds up a light, and waves you home.' },
    ] }],
  },
];
