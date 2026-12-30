// DRAFTS: definitions for the ordinary houses (rooms/more.ts). Every `place` here is ''. Nothing of the game may import this file.
//
// The houses of learning, faith, farming and living: arena, academy, library, shrine, sect halls, homes, farms, barns, caverns and the
// rest of rooms/uses.ts that is not a trade. The books are in learningBooks.ts.
import type { ContestDef, DepthDef, EyeDef, GroundDef, LadderDef, LotDef, PoolDef, Rung, SparWay, SupplyDef } from '../../../data/steamWorks';
import type { Ask } from '../../spots/types';
import type { Defs } from '../../works/types';
import { LIBRARIES, WRITINGS } from './learningBooks';

const place = '';
const rung = (name: string, who: string, edge: number, right: SparWay, tell: string, wins: string, loses: string, gives?: Rung['gives']): Rung => ({ name, who, edge, tell, right, wins, loses, ...(gives ? { gives } : {}) });
const lot = (id: string, right: string, says: string, why: string): LotDef => ({ id, right, says, why });
const depth = (name: string, minutes: number, says: string, hint: string, when?: Ask[], topic?: string): DepthDef<Ask> => ({ name, minutes, says, hint, ...(when ? { when } : {}), ...(topic ? { topic } : {}) });
const ground = (id: string, name: string, dao: GroundDef<Ask>['dao'], kind: GroundDef<Ask>['kind'], says: string, ...depths: DepthDef<Ask>[]): GroundDef<Ask> => ({ id, place, name, dao, kind, says, depths });
const FIRST = 'Sit down. Nothing else is asked.';

// ---- Bouts among friends

const LADDERS: LadderDef[] = [
  {
    id: 'house.arenaLadder', place, name: 'The regulars of the ring',
    says: 'Eight of them are here on most days, and they have an order among themselves, from the one who comes for the exercise to the one who comes because she cannot stay away. You begin at the bottom. Everybody shakes hands afterwards, and that is a rule.',
    rungs: [
      rung('Pang, who sells dumplings', 'He has shut his stall for as long as it takes to steam a tray.', 0.6, 'patience', 'He comes out with both arms going and is red in the face before he has reached you. He keeps looking at the clock candle.', 'He runs out of breath, sits down on the sand, and tells you which dumplings to have.', 'He gets you while he still has the breath for it. “Ha,” he says, and that was the last of it.'),
      rung('Washerwoman Lu', 'She has forearms like bedposts, and does not know it.', 0.7, 'force', 'Her weight is on her heels. Each time somebody so much as leans towards her, she takes a step back and says “sorry”.', 'You walk her straight out of the ring. “Oh,” she says. “That is what they mean by my feet.”', 'You leave her time, and she uses it to notice how strong she is.'),
      rung('One of the twins', 'It is never quite clear which.', 0.8, 'guard', 'A great many blows, all of them quick, and none that would crack an egg. They stop dead whenever something blocks them, to see what it was.', 'You keep your arms up until it is over, like a shower of rain. The other twin claps.', 'You try to answer every one of them. There are more of them than there are of you.', { body: true }),
      rung('Old Qiao, the carter', 'He lifts wheels off carts to look at them.', 0.9, 'speed', 'When he wants to look to one side he turns all of himself, feet first, as a cart does. What he takes hold of stays held.', 'You are round behind him before he has finished turning. He goes on turning for a while, out of courtesy.', 'He takes hold. “There,” he says kindly, and puts you outside the line.'),
      rung('Clerk Mo', 'He has never begun anything in his life, and has finished a good deal.', 1, 'patience', 'He stands with his hands half raised and waits. Four people have rushed at him today, and he has not moved more than a sleeve.', 'You wait as well. It takes so long that somebody brings you both tea. In the end it is he who scratches his nose.', 'You begin. He has been hoping that you would.'),
      rung('Tong the Gate', 'Doors are named after him in two streets.', 1.1, 'guard', 'He puts everything into the first one: the arm, the shoulder, the shoes. After it he has to go and fetch himself back.', 'You let it land where you had meant it to, and then there is only a large, surprised man, facing the wall.', 'You were going to do something quick. The first one came first.'),
      rung('Auntie Nine Fingers', 'She will tell you a different story about the tenth each time.', 1.2, 'force', 'Her hands are everywhere, and none of it is meant. Look lower: her feet are a full stride apart, and crossed.', 'You step through all of it as through a bead curtain, and she sits down. “Somebody has told you about my feet,” she says.', 'You are still watching the left hand when it turns out to have been neither.'),
      rung('Herald Shen', 'She has called nine thousand bouts, and seen every one of them from the best place.', 1.4, 'speed', 'She knows what you are going to do. She names it under her breath, a moment before you do it. It takes her exactly that moment.', 'You have done it before she has got to the end of the word. She writes your name on the board herself, and blots it.', '“Left,” she says under her breath, and it was.', { insight: 'fist' }),
    ],
    top: '“You again,” says Herald Shen, and hands somebody her brush to hold. She has been practising a shorter word.',
  },
  {
    id: 'house.academyLadder', place, name: 'The academy’s line of pupils',
    says: 'They stand in a line by how long they have been here. A guest may try the line from the end where the short ones are. The teacher counts out loud, and always as if it were going to be a long bout.',
    rungs: [
      rung('Dou Dou, eleven years old', 'The top of her head comes up to your belt.', 0.55, 'guard', 'She has been told never to stop, so she does not stop. She shuts her eyes when she hits.', 'You keep your hands in front of you until she is tired. She asks whether she was good. She was.', 'You did not like to hit back, and she did not mind at all.'),
      rung('Wei with the new shoes', 'He is afraid of scuffing them.', 0.75, 'speed', 'He looks down before each step, picks a clean spot, and only then goes there.', 'You are always on the clean spot already. He takes the shoes off for the next one.', 'You gave him time to choose his ground, and he chose well.'),
      rung('The two years’ girl', 'She has learned nine forms, and is waiting to be asked for the fourth.', 0.95, 'force', 'It is all quite correct, and there is nobody behind it. She moves as though the floor had numbers on it.', 'You push where the drawing has no arrow. She looks at the place for some time.', 'You did what the book expects. She has read the book.'),
      rung('The assistant', 'He sweeps, he teaches the small ones, and he has not been thanked since the spring.', 1.15, 'patience', 'He goes straight at you, a little faster each time, and a little less carefully. It has nothing to do with you.', 'You let him be angry until he has done with it. “Thank you,” he says, of all things.', 'You were angry back, and he has had more practice.'),
      rung('The teacher, with one hand', 'The other one is holding a cup of tea.', 1.35, 'speed', 'He gives way to strength and waits out patience. But he will not spill, and so he cannot turn quickly to the side the cup is on.', 'Some of the tea lands on the mat. The whole line breathes in. “Good,” he says, and looks into the cup.', 'He drinks while you get up.', { body: true }),
    ],
    top: 'The teacher has put the cup down for you. The line has never seen that, and the small ones are standing on a bench.',
  },
  {
    id: 'house.sectYard', place, name: 'The morning bouts of the sect',
    says: 'Before the bell, disciples who hold the same ground stand against each other, with the edge taken off everything. An elder walks past and does not look. He does this eleven times.',
    rungs: [
      rung('A new outer disciple', 'His robe has been bought to grow into.', 0.7, 'speed', 'The sleeves come down over his hands. Each time he strikes he has to find the hand first.', 'You are done by the time he has found it. “They said I would grow,” he says.', 'He gave up on the hand and hit you with the sleeve.'),
      rung('The one who gets up at three', 'She has done all of this once already today.', 0.9, 'patience', 'She is wide awake, and quick, and a little frantic. Under her eyes it is dark. She yawns with her mouth shut.', 'It catches up with her at last, standing. You hold her by the elbow until somebody comes.', 'At this hour nobody is as awake as she is. You were not either.'),
      rung('The kitchen’s strongest', 'He was sent here to peel, and has stayed on to train.', 1.05, 'guard', 'He brings his arm down from the top each time, as with a cleaver, and grunts just before. He has only the one cut, but it is a good one.', 'Up, block, down. After the sixth he says that you would do well with cabbages.', 'You heard the grunt, and thought about it.'),
      rung('An inner disciple, reading', 'She has a finger in the page.', 1.2, 'force', 'She slips aside from everything, light as paper, and always by exactly as much as is needed. There is nothing in her stance to hold her there.', 'You do not aim at her. You simply take up all of the room. She closes the book.', 'She goes back to the same line of the page, and has not lost it.'),
      rung('The senior of your row', 'He has the mat beside the stove, and earned it.', 1.4, 'patience', 'He offers you an opening, and then a better one. They are very good openings. Nobody has that many by accident.', 'You decline them all, one after the other, until he is out of them. “Hm,” he says. In this sect that is a speech.', 'It was the third opening. It was so well made that you went in to look at it.', { body: true }),
    ],
    top: 'The senior moves his things a hand’s breadth along, so that there is room for two beside the stove. He says nothing about it, and nor should you.',
  },
];

// ---- Telling one thing from another

const WAYS = [{ id: 'force', label: 'Go straight through' }, { id: 'speed', label: 'Be quicker' }, { id: 'patience', label: 'Wait it out' }, { id: 'guard', label: 'Keep covered' }];
const EYES: EyeDef[] = [
  {
    id: 'house.matchEye', place, name: 'What gives a fighter away', answers: WAYS, ranks: ['Onlooker', 'Somebody who sees it coming', 'A judge the herald asks'],
    says: 'The bench beside the ring belongs to an instructor with a bad hip. She watches, and expects whoever sits next to her to say how they would beat the one on the left, before it is over. She does not mind a wrong answer. She minds “it depends”.',
    lots: [
      lot('drum', 'patience', 'The one on the left stamps, shouts and drives the other round the whole ring. By the second round he is doing it with his mouth open.', 'He is spending it all. In three rounds he will be poor.'),
      lot('heel', 'force', 'The one on the left has a beautiful guard, and keeps carrying it backwards. Her heels have been on the line four times.', 'A guard that walks away has nothing standing behind it.'),
      lot('ox', 'speed', 'The one on the left has been hit nine times and has not noticed. When the other man goes round him, his feet follow, and then his hips, and then his head.', 'He can take anything, but he has to be facing it.'),
      lot('hail', 'guard', 'The one on the left never stops. Left, right, left, right, all from the wrist. The other man’s arms are pink, and that is all they are.', 'There is no weight in it. Covered up, you can stand there until he goes home.'),
      lot('fisher', 'patience', 'The one on the left stands quite still with one arm a little too low. He has won twice today, both times in the moment after somebody saw the arm.', 'It is bait. Whoever does not bite makes him fish somewhere else.'),
      lot('axe', 'guard', 'The one on the left draws back so far that the front row ducks. It has only landed once. That one is sitting outside with a wet cloth.', 'It is one blow. Be behind your arms for that one, and there is no second.'),
      lot('dancer', 'force', 'The one on the left spins, and dips, and never puts both feet down at once. People are clapping. The other man is clapping too.', 'With one foot in the air, anybody at all can be walked over.'),
      lot('counter', 'speed', 'The one on the left says each move to herself. You can see her lips. Then she does it, and it is right every time, and a little late.', 'She thinks first. Do not leave her the time to.'),
      lot('limp', 'speed', 'The one on the left puts his right foot down as if the floor were hot. He has turned so that it is always the far one.', 'Round to that side, and quickly. He knows it, and it is why he turns.'),
      lot('cross', 'patience', 'The one on the left has been laughed at. He goes after the other man without once looking at the ground, and has already tripped over the sand rake.', 'Let him. Somebody that angry will do most of it for you.'),
    ],
    gives: [{ topic: 'house.tells' }, { body: true }, { insight: 'fist' }],
  },
  {
    id: 'house.rockEye', place, name: 'What the rock has in it', skill: 'mining', ranks: ['A pair of clean hands', 'Somebody with a lamp', 'A nose for the vein'],
    says: 'A miner’s bench, a lamp and a row of broken stones. Somebody has chalked over it: “Say what it is BEFORE you lick it.”',
    answers: [{ id: 'copper', label: 'Spirit copper' }, { id: 'iron', label: 'Cold iron' }, { id: 'jade', label: 'Spirit jade' }, { id: 'cinnabar', label: 'Cinnabar' }, { id: 'nothing', label: 'Nothing at all' }],
    lots: [
      lot('nail', 'copper', 'Your thumbnail leaves a mark in it. The mark is bright, and along the edge the stone has a green skin.', 'It is soft, and it goes green. Nothing else here does both.'),
      lot('breath', 'iron', 'It has lain beside the lamp all morning. When you breathe on it, your breath stays there as frost.', 'Cold iron stays cold, even in a furnace. A lamp will not trouble it.'),
      lot('ring', 'jade', 'You knock it with the hammer’s handle, and it sings one clean note, and holds it. The lamp shines a little way into it.', 'It rings and it lets the light in. Rock does neither.'),
      lot('red', 'cinnabar', 'It is as red as a cut and has come off on your fingers. The red writes: somebody has tried it on the wall.', 'Talisman masters grind it for ink. It does not wait to be ground.'),
      lot('glitter', 'nothing', 'It glitters wonderfully. It glitters on every side, falls into thin leaves, and weighs no more than bread.', 'Mica. It has made a great many people happy, for as long as the walk home.'),
      lot('rust', 'nothing', 'It is red outside, and the red comes off. Broken open it is yellow and damp, and crumbles like cake.', 'Clay with rust on it. Cinnabar is red all the way in, and heavy.'),
      lot('heavy', 'iron', 'It is small, black and much too heavy. Two of the miners’ gloves are lying beside it, and nobody has picked it up without them.', 'Weight, and cold. The gloves are for the cold.'),
      lot('dull', 'jade', 'The outside is a brown crust like old bread. Somebody has ground one corner away, and there it is green, and cool, and has no grain.', 'Jade wears a coat. A corner is all one needs to take off.'),
      lot('penny', 'copper', 'It smells of coins when you have held it a while. It has bent at one end, where it should have broken.', 'Stone breaks. What bends is a metal, and what smells of coins is copper.'),
    ],
    gives: [{ skill: 'mining' }],
  },
  {
    id: 'house.trackEye', place, name: 'Whose den it was', skill: 'beastTaming', ranks: ['Somebody who has come in', 'Somebody who has looked first', 'Somebody the beasts expect'],
    says: 'Nobody is at home, or you would not be standing here. There is time to look at the floor, the walls and what is left of supper. It is as well to know whose house one is in.',
    answers: [{ id: 'wolf', label: 'A wolf' }, { id: 'boar', label: 'A boar' }, { id: 'serpent', label: 'A serpent' }, { id: 'rabbit', label: 'Rabbits' }, { id: 'person', label: 'A person' }],
    lots: [
      lot('gnaw', 'wolf', 'Bones, cracked for the marrow and carried to the back in a heap. Grey hair lies along one wall at the height of your knee.', 'It keeps its larder at the back, and leans where the draught is not.'),
      lot('plough', 'boar', 'The floor has been turned over as if for beans. There is dried mud on the rock, up to your hip, and deep scratches in it, two by two.', 'It digs with its nose, rubs itself on the wall, and has two tusks to sign with.'),
      lot('smooth', 'serpent', 'One smooth groove winds in between the stones, as wide as your arm. There are no feet to go with it. In the warmest corner hangs something like a very long stocking.', 'No feet, a warm corner, and last year’s skin.'),
      lot('many', 'rabbit', 'Eleven little doors, all of them open, and everything smells of clover. Outside, the grass has been cut short, very evenly, as far as a frightened dash.', 'Nobody else wants eleven ways out.'),
      lot('sweep', 'person', 'The bones of a fish, on a leaf, folded over. The ash has been drawn together with a stick. There is a flat stone, warm where the sun falls.', 'No beast folds the leaf over.'),
      lot('eggs', 'serpent', 'Eggshells, soft as leather and slit from inside. A frog is sitting among them, extremely still.', 'Birds’ eggs are hard. And the frog knows.'),
      lot('call', 'wolf', 'Paw marks go out in a single line, each in the one before, as if only one had gone. By the spring they come apart, and it was five.', 'They step in one another’s tracks, and only forget to when they are thirsty.'),
      lot('acorn', 'boar', 'A bed of torn fern as large as a cart. Acorn shells all round it, and one small striped bristle.', 'Ferns, acorns and stripes: she has young ones, and it would be good to be elsewhere.'),
    ],
    gives: [{ skill: 'beastTaming' }],
  },
  {
    id: 'house.fieldEye', place, name: 'What ails the row', skill: 'farming', ranks: ['A pair of boots', 'Somebody who kneels down', 'Somebody the farmer asks'],
    says: 'From here one sees what the scarecrow sees. The farmer comes and stands on its other side. “Go on, then,” he says. “What is the matter with that one?” He knows. He would like to hear somebody else say it.',
    answers: [{ id: 'thirst', label: 'It wants water' }, { id: 'wet', label: 'It has had too much' }, { id: 'bitten', label: 'Something is eating it' }, { id: 'crowded', label: 'It wants thinning' }, { id: 'well', label: 'Nothing is the matter' }],
    lots: [
      lot('noon', 'well', 'At noon the leaves hang down like hands. By the evening they are up again, all of them, and there has been no rain and no bucket.', 'They do that at noon, to be out of the sun. In the evening is when one looks.'),
      lot('dawn', 'thirst', 'It is barely light, and cool, and the leaves are hanging already. The earth has cracked away from the stalks.', 'What hangs its leaves at dawn has not had enough in the night.'),
      lot('yellow', 'wet', 'The leaves are yellow from the bottom upwards, and when you pull, the whole plant comes up, with brown, soft roots. The ditch at the end is blocked.', 'They have drowned. More water is what most people would have given them.'),
      lot('lace', 'bitten', 'From above it is perfect. The girl lifts a leaf, and the underside is lace.', 'One has to lift the leaf. Whoever eats it is not going to do it at the top.'),
      lot('thread', 'crowded', 'All of it is tall, pale and thin as thread, and leaning the same way. Nothing has a stalk that would hold up a ladybird.', 'Each is trying to look over the next one’s head. Pull out every other one.'),
      lot('silver', 'bitten', 'There is a fine silver line over the earth, and up one stalk, and there the stalk ends.', 'It came at night, on one foot, and carries its house with it.'),
      lot('moss', 'wet', 'There is green on the earth between the rows, soft as a cat. The spring silt has not dried since it was brought. The leaves have brown tips.', 'Moss is a guest who only comes when it is too wet for the others.'),
      lot('pale', 'well', 'The youngest leaves are almost white. The older ones are as green as anybody could wish, and there is a new white one since yesterday.', 'They are born that way. Give it until tomorrow.'),
      lot('stone', 'thirst', 'One corner is half as high as the rest. The hoe rings there: it is a hand’s breadth of earth over a flat stone.', 'Thin earth is dry by the time the sun is up. That corner drinks alone.'),
    ],
    gives: [{ skill: 'farming' }],
  },
  {
    id: 'house.grainEye', place, name: 'What is wrong with the sack', skill: 'cuisine', ranks: ['Somebody in the way', 'A hand in the sack', 'The one they send for'],
    says: 'The granary keeper opens a sack, takes your wrist, and puts your hand in up to the elbow. “Do not look,” he says. “Everybody looks. Tell me.”',
    answers: [{ id: 'sound', label: 'It is sound' }, { id: 'damp', label: 'It is damp' }, { id: 'weevil', label: 'Somebody lives in it' }, { id: 'mixed', label: 'It is two harvests' }],
    lots: [
      lot('warm', 'damp', 'It is warm. Outside there is frost, and in the middle of the sack it is as warm as bread.', 'Damp grain heats. Leave it a week and the sack will smoke.'),
      lot('cool', 'sound', 'It is cool all the way down, and runs off your arm when you draw it out. A few grains stay in your sleeve.', 'Cool, and it runs. That is all one can ask of a grain.'),
      lot('tickle', 'weevil', 'It is dry and cool. After a moment something walks up your little finger, stops, and thinks.', 'That was not a grain.'),
      lot('layers', 'mixed', 'The first hand’s breadth is plump and smooth. Under it the grains are thin and rough, and there is dust.', 'This year’s on the top, and the year before last underneath. Somebody will be spoken to.'),
      lot('fist', 'damp', 'You close your hand on it and open it again, and it keeps the shape of your hand.', 'It ought to have fallen apart. What sticks will sprout.'),
      lot('flour', 'weevil', 'There is fine flour at the bottom, although nobody has ground anything. The grains are light, and each has a little round hole.', 'They have been eaten out from inside, very neatly.'),
      lot('hiss', 'sound', 'The keeper pours some from hand to hand, close to your ear. It hisses. There is a smell of nothing.', 'Dry grain hisses, and does not smell. Damp grain falls with a sigh.'),
      lot('teeth', 'mixed', 'You bite on two. One cracks. The other gives.', 'They were never dried on the same floor.'),
    ],
    gives: [{ skill: 'cuisine' }],
  },
  {
    id: 'house.sickEye', place, name: 'What the beast would say', skill: 'beastTaming', ranks: ['A pair of cold hands', 'Somebody it lets come near', 'Somebody it goes to by itself'],
    says: 'The one who treats them has a leather apron and a very low voice. “It cannot tell you,” she says. “It is telling you all the same. What do we do?”',
    answers: [{ id: 'food', label: 'Change what it eats' }, { id: 'hurt', label: 'Look for a wound' }, { id: 'company', label: 'It should not be alone' }, { id: 'leave', label: 'Leave it in peace' }],
    lots: [
      lot('paw', 'hurt', 'A grey wolf cub that eats well, plays, and always lies down on the same side. It licks one foot while it thinks that nobody is watching.', 'There is a thorn in it. It would sooner nobody knew.'),
      lot('fur', 'company', 'A jade rabbit has pulled out its own fur, all round the neck, in a neat collar. It has been the only one in the hutch since the new moon.', 'They do that for a nest, or for want of somebody to do it for them.'),
      lot('stone', 'leave', 'An iron-shell tortoise has not moved for nine days, eats nothing, and is quite cool. The leaves have come off the trees.', 'It is asleep. It would like to be asleep until the spring.'),
      lot('coat', 'food', 'A fox’s coat is dull, and it scratches, and it has grown very round. The children have been sharing their honey cake with it.', 'It says thank you for the cake. The coat says no thank you.'),
      lot('corner', 'leave', 'She has dragged all the straw into the darkest corner and growls at everybody, the one who feeds her included. Her belly nearly touches the floor.', 'By tomorrow there will be six of them. Water by the door, and shut it.'),
      lot('ear', 'hurt', 'It holds its head crooked and shakes it, and flinches when a door is shut on one side of it, but not on the other.', 'Something is in that ear. A drop of warm oil, and patience.'),
      lot('gate', 'company', 'A calf walks up and down along the fence until it has made a ditch. In the next field, somebody is mooing.', 'That is its mother. Open the gate.'),
      lot('dish', 'food', 'A salamander will not touch its dish. The dish is full of clean, cold, very fresh water greens. It is sitting in the lamp.', 'It eats what is warm. Somebody has been kind to it in the wrong direction.'),
    ],
    gives: [{ skill: 'beastTaming' }],
  },
  {
    id: 'house.examEye', place, name: 'The written paper', ranks: ['Candidate', 'Somebody who passed', 'Somebody who sets the paper'],
    says: 'Three questions a day are drawn from a jar and read out by a man with a cold. One writes a circle or a cross. There are no marks for handwriting, although he sighs at it.',
    answers: [{ id: 'yes', label: 'A circle: it is so' }, { id: 'no', label: 'A cross: it is not so' }],
    lots: [
      lot('pine', 'no', '“Cloud pine is best cut in the marshes, where it stands with its feet in the water.”', 'It grows above the clouds. Its feet are as dry as anybody’s.'),
      lot('lily', 'yes', '“The flame heart lily is found only where earth fire breaks through the soil.”', 'So it is. Alchemists look for the smoke first, and the lily second.'),
      lot('core', 'no', '“After Foundation Establishment comes Nascent Soul, and after that the core is formed.”', 'The core comes first. Nobody has yet found out what happens the other way round.'),
      lot('peach', 'yes', '“Every talisman master begins with a brush of peachwood.”', 'It wards off evil, and it is cheap. Both matter to a beginner.'),
      lot('snow', 'no', '“Thousand-year snow lotus blooms on Frostpeak each spring, and is gathered in baskets.”', 'It is in the name, says the man with the cold.'),
      lot('iron', 'yes', '“Cold iron is still cold when it is taken out of the furnace.”', 'It is why smiths talk to it.'),
      lot('coast', 'no', '“The Leviathan Coast is held by the Blood Moon Palace.”', 'Nobody holds that coast. The Palace holds the Blackwind Marsh.'),
      lot('beast', 'yes', '“The more of one kind of beast somebody has met, the better they find its weak places.”', 'Every hunter knows it, and so, by now, do the beasts.'),
      lot('moon', 'no', '“Moonshadow grass opens at noon, and should be gathered before the dew is on it.”', 'It opens under the moon, and shuts if so much as a shadow falls on it.'),
      lot('grass', 'yes', '“Spirit grass is common, and most pills would be nothing without it.”', 'It is the first thing in the jar, and nobody ever thanks it.'),
    ],
    gives: [{ topic: 'house.straightAnswers' }],
  },
  {
    id: 'house.caseEye', place, name: 'Who has broken the rule', ranks: ['Somebody on the bench', 'Somebody who is listened to', 'Somebody both sides ask for'],
    says: 'Small matters are heard with the door open, and whoever is passing may sit on the bench and say what they think. The elder decides. He has been known to change his mind, and to say so.',
    answers: [{ id: 'first', label: 'The one who complains' }, { id: 'second', label: 'The one complained of' }, { id: 'both', label: 'Both of them' }, { id: 'nobody', label: 'Nobody at all' }],
    lots: [
      lot('ink', 'first', '“He has stolen my ink,” says the first. The second shows his ink, which is black. The first shows where it was taken from. On the shelf there is a ring of red.', 'His ink was red. It is on his own cuff, where he spilt it.'),
      lot('bell', 'both', '“He rang the bell too early,” says one. “He was still asleep, or he would not have noticed,” says the other. The bell should have been rung by the first. The second should have been in bed.', 'One did not do his work, and one did it for him at the wrong time.'),
      lot('bun', 'second', '“Somebody has eaten the elder’s bun.” The one complained of says that he has not been near the kitchen, and that in any case there was no plum in it.', 'Nobody had said what was not in it.'),
      lot('broom', 'nobody', 'A broom that was lent has come back shorter. Both have brought the broom. It has been used every day for eleven years.', 'Brooms do that. The elder has offered them another.'),
      lot('window', 'second', '“She broke the paper of the window.” “The wind did,” she says. The hole is as round as a finger, and the torn edge points inwards. She was outside.', 'The wind does not wet its finger first.'),
      lot('seat', 'both', 'Each says that the other has taken his mat. There are two mats and two of them. Each is sitting on the other’s, so as not to give way.', 'They have only to stand up. It has been four days.'),
      lot('goat', 'nobody', '“His goat has eaten my homework.” The goat is brought in. It is asked. There is a corner of paper in its beard, and the gate has no latch.', 'It is a goat. The elder has ordered a latch.'),
      lot('late', 'first', '“He came after the gate was shut, and climbed over.” It was dark, he says, but he knew him by his face. He was asked where he stood. He stood outside.', 'Whoever saw it from outside the gate was outside the gate.'),
    ],
    gives: [{ topic: 'house.straightAnswers' }, { karma: 1 }],
  },
];

// ---- Grounds to sit at

const POND = 'Come back with a keener sense. There is something under this that you can nearly hear.';
const member = (sect: string, rank: number): Ask[] => [{ sect }, { sectRank: rank }];
const GROUNDS: GroundDef<Ask>[] = [
  ground('house.arenaPosts', 'The striking posts', 'fist', 'body', 'Five posts wound with straw rope, one for each height that people come in. The rope is brown where it has been hit by those who were in earnest.',
    depth('The straw', 5, 'You hit it until you stop thinking about your hand. The post does not hit back, which takes some getting used to. After a time you notice that you have been breathing out each time, and that nobody told you to.', FIRST),
    depth('The post', 10, 'With the iron on your arms everything comes late. So you begin earlier, and lower, from the hip and then from the heel, and at last the blow arrives when you do. Under the straw you feel the wood for the first time.', 'With bare arms you will not get past the straw. There are iron sleeves on the rack, to be lent.', [{ lent: 'house.ironSleeves' }]),
    depth('The ground under it', 15, 'You do not hit the post. You hit what is behind it. It hums in the sand under your feet, all the way to the wall, and somebody on the other side of the ring looks down at their shoes.', 'Two things are wanted here: an eye for how others stand, and a foundation of your own.', [{ knows: 'house.tells' }, { realm: 2 }])),
  ground('house.arenaLesson', 'The lesson on the benches', 'palm', 'sense', 'The instructor teaches from her cushion. She has not stood up for a lesson in nine years, and has not lost a pupil either.',
    depth('With your eyes', 5, '“Look at his hips,” she says. “No. That is his face.” You look at his hips. After a while the rest of him begins to look like something that the hips have thought of.', FIRST),
    depth('With a cloth over them', 10, 'It is black, and smells of soap. The sand talks. Somebody puts a foot down in front, and it crunches; and a foot down behind, and it sighs. “Now he is going to,” you say, and there is the slap. “Well,” says the instructor.', '“You look too much,” she says. “There is a cloth for that on the rack.”', [{ lent: 'house.blindCloth' }]),
    depth('With sand round your middle', 10, 'She has you stand up and sit down with the belt on, forty times. At the thirtieth you stop lifting it, and let the ground do so. “There,” she says. “Now you know where you are kept.”', '“You are all shoulders,” she says. “Fetch the belt of sand from the rack, and then come back and sit down. If you still can.”', [{ lent: 'house.sandBelt' }])),
  ground('house.yardForms', 'The forms with the edge off', 'spear', 'sword', 'Behind the rack is a yard as wide as one spear and two apologies. Whoever has taken something from the rack goes through the forms with it here.',
    depth('With empty hands', 5, 'First without. You hold nothing, and hold it properly. A disciple on the wall is eating a pear, and looks at your elbow, and shakes his head, and is right.', FIRST),
    depth('With the practice sword', 10, 'It weighs nothing at all, until the ninth cut. From then on it weighs what it weighs. You find that it wants to go home after each cut, and that you have been holding it back by the sleeve.', 'It needs a practice sword in your hand. They are on the rack, and are lent to disciples of the sect.', [{ lent: 'house.practiceSword' }]),
    depth('With the practice spear', 10, 'There is a great deal of it. The front end does what you mean, and the back end does what you are. By the evening they have been introduced.', 'It needs a practice spear. They are on the rack too, and the one in the yard who ducks is ducking for a reason.', [{ lent: 'house.practiceSpear' }])),
  ground('house.academyForm', 'The first form, slowly', 'staff', 'body', 'There is a mark on the boards for each foot. A hundred years of pupils have stood on them, and the marks are hollows by now.',
    depth('In the hollows', 5, 'You put your feet where all the others put theirs. It is not comfortable. By the tenth time you see that it is not meant to be: it is meant to be the same.', FIRST),
    depth('Between the hollows', 10, 'The marks only say where a foot ends up. Today you look at how it gets there, and find that you have been falling from one to the next, and calling it walking.', 'You are strong enough to do it, and not yet strong enough to do it slowly. Come back a realm further on.', [{ realm: 1 }]),
    depth('Without the hollows', 15, 'Half of the floor has been scrubbed, and the marks have gone. You do it all the same. When you look down, you are standing in them.', 'The teacher shuts the book on his finger and says that you should know what the six faults are before you try to do without the marks.', [{ studied: 'house.sixFaults' }])),
  // What a shrine is for goes by the land it stands in.
  ground('house.shrineWater', 'The one who minds the water', 'water', 'dao', 'A small figure with wet feet. People come here before they get into a boat, and those who come back come here afterwards, which is a shorter queue.',
    depth('The bowl', 5, 'There is a bowl of river water at its feet, changed each morning. You look at it until it has stopped moving, and then it turns out that it was you.', FIRST),
    depth('The river in the bowl', 10, 'All of the water in the bowl has been somewhere. You find that you can follow it back, past the landing, up under the bridges, as far as a place where it was only rain and had not made up its mind.', POND, [{ sense: 60 }]),
    depth('The level', 15, 'It is not deep, it is not strong, it is not even very clean. It is level. You sit there until you are as well.', 'The figure looks past you, at somebody older. Come back when your core has formed.', [{ realm: 3 }])),
  ground('house.shrineWind', 'The one who stands in the wind', 'wind', 'dao', 'It has no roof, and the figure has no nose any more. Travellers tie a thread to its wrist when they set out over a pass. The wind unties them one by one, and that is how they know that they have been heard.',
    depth('One thread', 5, 'You watch a single blue thread. It pulls to the east, and rests, and pulls. There is a moment before each pull, and after a while you can feel it on your own sleeve.', FIRST),
    depth('All the threads', 10, 'A hundred of them, and no two pull alike. The wind has a grain, like wood. Where it splits round the figure, there is a place as wide as a hand in which it is perfectly still.', POND, [{ sense: 70 }]),
    depth('The still place', 15, 'You put your hand into it. It is warm in there. You think of everybody who has walked over that pass with a thread the less, and you leave your hand where it is until the bell.', 'You are not steady enough yet to keep still in a wind like this. A core would help.', [{ realm: 3 }])),
  ground('house.shrineHearth', 'The one who keeps the fire in', 'fire', 'dao', 'In a dry land a shrine is a lamp and a wall round it. This one looks after hearths, kilns and tempers. Next to the lamp stands a bucket of sand, and people bow to that as well.',
    depth('The lamp', 5, 'It is a very small flame. It leans over when you come in, and has to be waited for. You hold your breath, and it does not need that, and you let it go again.', FIRST),
    depth('What it eats', 10, 'It does not stand on the wick at all. There is a dark gap between them, and the flame lives on what comes across. You think of several people you know.', POND, [{ sense: 60 }]),
    depth('The bucket of sand', 15, 'You had been looking at the wrong one. A fire can start by itself. It is somebody’s whole life to keep it to the size of a lamp.', 'You have fire enough and nowhere to put it. Come back with a foundation under you.', [{ realm: 2 }])),
  ground('house.shrineDead', 'The one who reads the names', 'soul', 'dao', 'It holds a book of stone, with nothing carved on it. Whoever comes here says a name aloud, once. It is supposed to be enough, and those who live here do not discuss whether it is.',
    depth('One name', 5, 'You say one. It is quiet here, and the wall says the last part of it again after you. You had not thought of them for some time.', FIRST),
    depth('Names that are not yours', 10, 'You sit still, and they come from the others, from last week and long before: worn, small, said in all sorts of voices. None of them wants anything of you. You move up a little on the bench.', POND, [{ sense: 90 }]),
    depth('The empty page', 15, 'There is nothing on the page because it has not been left out. It has been left free. You go on looking at it for quite a while, without being afraid of it.', 'It is not for somebody who still hurries past. Come back when your soul has woken.', [{ realm: 4 }])),
  ground('house.shrineWood', 'The one the forest lent', 'wood', 'dao', 'Nobody carved it. A root came up through the floor and had a face, or near enough, and they built the walls round it. Hunters leave the first bite here, and never the best one, because the forest does not like to be flattered.',
    depth('The root', 5, 'You sit with your back to it. It is not quite still. It is about as still as somebody who is pretending to be asleep.', FIRST),
    depth('What the root is attached to', 10, 'Under the floor it goes on. It forks, and meets others, and there is a slow give and take between them, like neighbours passing a bowl over a fence.', POND, [{ sense: 80 }]),
    depth('Being passed the bowl', 15, 'For the length of a breath, or of a very long afternoon, you are one of those it is passed to. You take a little, and add something, and hand it on.', 'It does not know what to make of you yet. A formed core has a smell that trees remember.', [{ realm: 3 }])),
  ground('house.shrineBell', 'The bell, after it has been struck', 'music', 'sense', 'An attendant strikes it once and goes away. The rest is up to you.',
    depth('Until it stops', 3, 'You listen until it stops. Then you see that the attendant, at the far door, has only now lifted his head. He heard it for longer than you did.', FIRST),
    depth('After it stops', 6, 'This time you follow it down, under the sparrows and the street, until there is hardly anything there but a kind of leaning in the air. You could not say when it ended. That seems to be the point.', POND, [{ sense: 50 }]),
    depth('Before it is struck', 10, 'It is there already. It was there when you came in. The beam only tells people.', 'You are listening with your ears still. A much keener sense is wanted here.', [{ sense: 140 }])),
  // The six sects: each teaches on its own mats.
  ground('house.matSword', 'The mats before the drawn sword', 'sword', 'sword', 'In the Azure Cloud halls the mats face one bare blade on a stand. It is not a famous one. It belonged to a gardener of the sect, and has been polished every morning since.',
    depth('The flat of it', 5, 'You see the window in it, and the row of you, very small. You are the one who keeps moving.', 'This row is for disciples of the sect.', member('azureCloud', 0)),
    depth('The edge', 10, 'Seen from the front an edge is nothing: a place where the blade is no more. You look for it until your eyes water, and for a moment it is looking for you.', 'The second row is for Inner Disciples. One is moved up, one does not move.', member('azureCloud', 2)),
    depth('One heart', 15, '“One sword, one heart,” it says over the door, and you had thought that it was about swords. The gardener cut roses with this one.', 'The front row is for Core Disciples, and for whoever can say how others give themselves away.', [...member('azureCloud', 3), { knows: 'house.tells' }])),
  ground('house.matFurnace', 'The bench by the resting furnace', 'alchemy', 'element', 'In the Hundred Pills halls no furnace ever goes quite cold. This one is resting, and disciples sit along its warm side and learn to tell its breathing.',
    depth('The warm side', 5, 'It ticks as it cools. You count, and lose count, and begin to hear that it does not tick evenly, but like somebody telling a story and leaving gaps.', 'The warm side is for the valley’s own disciples. Guests may have the other.', member('hundredPills', 0)),
    depth('The heat behind the heat', 10, 'There is a heat that burns and one that ripens. They come through the same wall. You hold your palm there until you can tell which is which with your eyes shut.', 'Inner Disciples sit nearest to the fire door. You are not sitting there yet.', member('hundredPills', 2)),
    depth('A recipe', 15, 'You go back through your own day as if it had been written out: this much sleep, that much temper, stirred in the wrong order. “Every life is a recipe,” they say. Yours could do with less salt.', 'The master’s stool is for Core Disciples, and for whoever has studied what is written about herbs.', [...member('hundredPills', 3), { studied: 'house.poorHerbs' }])),
  ground('house.matBeast', 'The straw in the beast hall', 'beastTaming', 'sense', 'On Myriad Beast Mountain there are no mats. One sits down in the straw, and waits to see who comes.',
    depth('Nobody comes', 5, 'Nobody comes. You are being looked at from four sides. You find out how loud you are: your sleeves, your stomach, your opinions.', 'The beasts are used to the mountain’s own disciples. Others make them nervous, and then they make others nervous.', member('myriadBeast', 0)),
    depth('Somebody comes', 10, 'It breathes on your neck, and it takes all you have learned not to turn round. It goes away again. It leaves you with the feeling that you have passed something.', 'The inner pens are for Inner Disciples. It has to do with fingers.', member('myriadBeast', 2)),
    depth('The beast does not lie', 15, 'It lies down against your back, with a sigh, and falls asleep. Nobody has ever paid you a compliment that you could be so sure of.', 'Core Disciples may stay the night. It helps to have looked after one of them for longer than an afternoon.', member('myriadBeast', 3))),
  ground('house.matThunder', 'The iron floor', 'lightning', 'body', 'The monks of the Heavenly Thunder sit on an iron floor with a rod going up through the roof. When there is a storm the hall is full. When there is none, they sit there and miss it.',
    depth('The cold', 5, 'It is very cold iron. You are told not to do anything about that. After a while you see that you were doing something about it the whole time.', 'The iron floor is for the monastery’s own. It is a matter of who sweeps up afterwards.', member('heavenlyThunder', 0)),
    depth('The hair on your arms', 10, 'It lifts, all at once, and lies down again. A long way off, much later, there is thunder. You knew before the mountain did.', 'Inner Disciples sit where the rod comes down. You have not been asked to yet.', member('heavenlyThunder', 2)),
    depth('What yields', 15, '“Endure heaven, and heaven yields.” It goes through you and into the floor. You did not hold it, and you did not let go of it either. One of the monks gives you his blanket.', 'The place under the rod is for Core Disciples, and it has had a good many applicants.', member('heavenlyThunder', 3))),
  ground('house.matArray', 'The floor of nine stars', 'formation', 'formation', 'The floor of the Nine Star Pavilion’s hall is set with nine brass studs. Disciples sit among them, never on them, and are asked at the end where they have been.',
    depth('Among the studs', 5, 'You could swear that the door was behind you. It is behind you again when you turn round. You sit still, and the hall settles, like a cat.', 'The floor lets in the Pavilion’s own disciples. Others find themselves in the corridor.', member('nineStar', 0)),
    depth('Eight of them', 10, 'Eight of them hold. You feel it in your knees, eight even pulls. You look for the ninth, and there is only a draught.', 'Inner Disciples are shown which stud to begin at. It is not the nearest.', member('nineStar', 2)),
    depth('The ninth', 15, 'You sit down where nothing is pulling, and the whole floor opens like a hand. You have been in one room the entire time. It was only rather large.', 'Core Disciples only, and they should know already what the ninth stone in an array is for.', [...member('nineStar', 3), { knows: 'soulValley:ninefoldArrayField.ninefold' }])),
  ground('house.matBlood', 'The basin in the red hall', 'blood', 'soul', 'In the Blood Moon halls they sit round a basin of dark water, and everybody pretends that it is only water. It is only water. What it is for is finding out who would like it to be something else.',
    depth('Your own face', 5, 'It is a good likeness. It smiles a little sooner than you do.', 'The basin is for the Palace’s own. Everybody else is a guest here, and guests are watched.', member('bloodMoon', 0)),
    depth('What it asks', 10, '“Take, or be taken,” says the wall. The face in the water agrees with it. You notice that it never says what for.', 'The inner circle round the basin is for Inner Disciples, and the places in it do not come free often.', member('bloodMoon', 2)),
    depth('What you answer', 15, 'You put a finger in, and the face goes to pieces. It takes a long time to come back, and is politer. The one across from you has seen it, and will not say so to anybody.', 'It is dangerous for anybody whose core has only just been formed. Core Disciples may, and it is their own affair.', [...member('bloodMoon', 3), { realm: 3 }])),
  // Under the ground
  ground('house.caveStone', 'The stone behind the mat', 'stone', 'sense', 'Whoever lived here sat with their back to the rock. It has a dip in it at the height of the shoulders.',
    depth('The cold', 5, 'It takes an hour for the stone to stop being cold, or for you to. It goes both ways. When you stand up, it keeps the warmth a little longer than you would have thought.', FIRST),
    depth('The weight', 10, 'All of the mountain is standing on something, and some of it is standing here. It does not mind you. You put a small part of yourself down beside it, and it is astonishing how heavy that was.', POND, [{ sense: 60 }]),
    depth('The crack', 15, 'Far in, there is a line where two parts of the hill have never agreed. It has been so for longer than there have been people. They lean on each other all the same, and that is what holds the roof up.', 'Two things are asked for here: a foundation of your own, and an ear for the water behind the water. The spring in there is where one learns that.', [{ realm: 2 }, { knows: 'house.undergroundWater' }])),
  ground('house.caveSpring', 'The second spring', 'yin', 'element', 'There is the spring that one sees, and another that one only hears, somewhere behind it.',
    depth('The one you see', 5, 'It comes out of the dark, and goes back into the dark, and in between it is good enough to give you something to drink.', FIRST),
    depth('The one you hear', 10, 'You shut out the near one. That is harder than it sounds. Behind it is the other, deeper and slower, and it has a beat in it. You could walk to it, if you were water.', POND, [{ sense: 80 }], 'house.undergroundWater')),
  ground('house.caveArray', 'The scratches round the door', 'formation', 'formation', 'All round the opening at the back somebody has cut fine lines, much too even for a pick. Most of them have been broken by a crack in the rock. A little cold air comes out between them.',
    depth('Counting them', 5, 'There were eight. You find the places by the way your lamp leans. Whoever cut them was left-handed and in a hurry, and wrote nothing down.', FIRST, undefined),
    depth('Which way it faces', 10, 'It was not made to keep people out. The lines run the other way. Somebody sat in here, and shut the rest of the world outside, and was quite safe, and then came out again: the last cut goes through all the others, from within.', 'You can see the lines, and not how they were meant. There is a field of stones in the Valley of Wailing Souls where one learns that, and there are books.', [{ knows: 'soulValley:ninefoldArrayField.ninefold' }]),
    depth('The room behind', 15, 'You set your own breath where the ninth line was. The cold air stops, and what you took for the back wall is a step to the side. There is a small dry room, with a shelf, a stone pillow and the print of a hand. It is a good room for thinking. You come out when the lamp does.', 'There is a room behind it, or there is not. One would have to feel the draught as well as a formation master does.', [{ sense: 135 }])),
  ground('house.caveWords', 'The old writing on the wall', 'time', 'sense', 'It was written with a burnt stick and has gone over into the rock. Most of it is about the weather. All the same, somebody has kept a lamp from smoking on it, for a very long time.',
    depth('What it says', 5, '“Rain. Rain. A deer looked in. Rain. Today I did not think of it until noon.” It goes on like that all along the wall, at the height of somebody sitting down.', FIRST),
    depth('Who wrote it', 10, 'It is one hand, and it changes. At the door it is stiff and tall. By the end of the wall it is small and round, and quite at home. You see that you have been reading somebody get well.', 'You can read the words. To read the hand, one has to have looked closely at an old book, and at what is wrong with it.', [{ knows: 'house.olderHand' }])),
  ground('house.chamber', 'The chamber with the shut door', 'yang', 'pressure', 'It is a round room with one mat, one lamp and one very thick door. The qi in here is let in through a grille in the floor, and there are four notches on the lever. An attendant looks at you, and then sets it.',
    depth('The first notch', 5, 'It is like getting into a bath. Everything you carry about with you comes to the surface, floats a little, and can be looked at.', FIRST),
    depth('The second notch', 10, 'It presses on you evenly, from all sides, like a crowd that means well. You hold your shape. You had never noticed before that you had one.', 'The attendant shakes his head. The second notch is for those who refine their qi.', [{ realm: 1 }]),
    depth('The third notch', 15, 'There is a moment when you want to get up and hammer on the door. It passes. The next one passes as well. You begin to see them coming, like carts on a long road.', 'The attendant looks at your feet, for a foundation, and then sets it to the second notch.', [{ realm: 2 }]),
    depth('The fourth notch', 25, 'It is quite silent. Nothing presses. You are exactly as heavy as the room. When the attendant opens the door it is evening, and he says that he has knocked three times.', '“It has a fourth,” says the attendant. “It is for a formed core. Under that, one comes out rather flat.”', [{ realm: 3 }])),
  ground('house.pavilionQuestion', 'The question for the day', 'wisdom', 'dao', 'Somebody has hung a question on the post. People sit down under it, disagree, and are given tea. Nobody has ever been known to win.',
    depth('“What is it that you want?”', 5, 'You have an answer at once. The old man beside you says “And after that?” and goes on saying it, quite kindly, until the tea is cold.', FIRST),
    depth('“Who is asking?”', 10, 'Everybody laughs, because everybody has a joke for this one. Then it goes quiet. A child says “Me,” and for the rest of the afternoon nobody gets any further than that.', 'It is a question for people who have felt their own qi go round. You have all your life for it.', [{ realm: 1 }]),
    depth('“What would you leave out?”', 15, 'You begin with other people’s mistakes. Then with your own. Then you come to something that you had been keeping for the end, and somebody fills your cup without looking at you.', 'They ask whether you have studied the seven answers. One should know what has been said already, so as not to say it again.', [{ studied: 'house.sevenAnswers' }]),
    depth('No question', 20, 'The post is empty today. People sit down under it all the same. It is the best conversation you have ever had, and not a word of it could be written on a card.', 'There are days on which the post is empty. Most people walk past. One would need a soul that is awake.', [{ realm: 4 }])),
  ground('house.gardenBench', 'The bench among the beds', 'life', 'element', 'There is a bench in the middle of the garden, put where the old gardener’s back used to hurt. From here all of the beds can be seen, and nothing can be done about any of them.',
    depth('What is growing', 5, 'Nothing moves, and it is not the same as it was. A bud has turned its head. You would swear that nobody touched it.', FIRST),
    depth('Under the umbrella', 10, 'You have moved it round with the sun all day, a hand’s breadth each time. The seedlings have not thanked you. But you know now how fast the day goes, and it is about as fast as a snail that has made up its mind.', 'The seedlings by the bench are getting too much sun. In the shed there is an umbrella for them, and somebody would have to hold it.', [{ lent: 'house.shadeUmbrella' }]),
    depth('What is not', 10, 'One bed is bare. You had taken it for a gap. It is the one that gives all the others their turn, and it is resting harder than you ever have.', 'You would see it if you knew which herbs like the shade. That has been written down somewhere.', [{ studied: 'house.poorHerbs' }]),
    depth('Before the sun', 10, 'The cloth goes over the grass like a hand over a sleeping back. What comes out when you wring it is one bowl, and it holds the whole of the night. You drink it standing up. It tastes of nothing, and of everything that has been standing there.', 'It is a lesson for before breakfast, and one needs the cloth for the dew. It hangs in the shed.', [{ lent: 'house.dewCloth' }]),
    depth('What you would call a weed', 15, 'It has come up between the stones with no help from anybody, and it is flowering. The gardener steps over it. You look up, and find that she has been stepping over it for years.', POND, [{ sense: 100 }])),
  ground('house.trialStone', 'The stone of plain answers', 'truth', 'pressure', 'A tall, dark stone, smooth at the height of a hand. Each candidate puts a palm on it and is asked nothing. It grows heavier, the hand does, and most people begin to talk.',
    depth('The hand', 5, 'It is only a stone. You think about how it would look if you took your hand away now. The stone has heard that one before.', FIRST),
    depth('The excuse', 10, 'You have a very good reason for something, and have had it for years. Under your hand it weighs about as much as a door. You do not put it down yet. But you know now what it weighs.', 'The examiner asks whether you have passed the written paper. The stone is easier for people who are used to a circle or a cross.', [{ knows: 'house.straightAnswers' }]),
    depth('The plain answer', 15, 'It is a short one. You say it out loud, to a stone, and your hand comes away as if it had never been held. The examiner has been looking out of the window. He writes something down, and does not say what.', 'It asks more than most people have to give. Come back when your core has formed.', [{ realm: 3 }])),
  ground('house.silentCell', 'The cell with the open door', 'order', 'dao', 'Nobody is locked up here. The door is open, and there is a line on the floor. Those who have been told to stay behind it stay behind it, or it would be of no use to them. Others come of their own accord.',
    depth('The line', 5, 'You step over it and sit down. It is a chalk line. It is remarkable how much stays on the other side.', FIRST),
    depth('The rule', 10, 'There are forty-one rules on the wall. You find the one that you would have broken, and look for the reason it was made. There is always somebody’s name in it, if one goes back far enough.', 'You read them as somebody who is looking for a gap. Come back when you have heard a few cases, and have got used to giving a straight answer.', [{ knows: 'house.straightAnswers' }]),
    depth('The rubbed place', 15, 'In one place the chalk has been rubbed away and drawn again so often that the board is hollow. You draw it again yourself. Your hand is quite steady.', 'It is for somebody who no longer needs the line. A foundation is the least that would take.', [{ realm: 2 }])),
];

// ---- Days on which something is decided

const CONTESTS: ContestDef[] = [
  {
    id: 'house.arenaDay', place, name: 'The day of the open ring', on: { every: 10, day: 4 }, by: { ladder: 'house.arenaLadder' },
    says: 'On one day in ten the ring is open to the whole town. The benches are full by breakfast. How you have done against the regulars counts for most of it. The rest is what you do today.',
    turns: [
      { says: 'The herald lets you choose when you go in.', options: [{ id: 'first', label: 'First, while the sand is raked', by: 4, says: 'Nobody has seen you yet, and you have not seen them. It is even.' }, { id: 'mid', label: 'After you have watched three', by: 12, says: 'By the third you know who limps. It is not cheating. It is what benches are for.' }, { id: 'last', label: 'Last, when they are tired', by: 2, says: 'They are tired. But you have been sitting on a cold bench since breakfast, and so are your knees.' }] },
      { says: 'The other one salutes you, and his sleeve rides up. The left wrist has been bandaged under the cloth. He pulls the sleeve down again.', options: [{ id: 'wrist', label: 'Go for the wrist', by: -8, says: 'It works, and it is quite quiet afterwards. The herald writes it down with very small letters.' }, { id: 'away', label: 'Stay off that side', by: 14, says: 'He sees it by the second exchange. He fights better for it, and you do too, and the benches stand up.' }, { id: 'say', label: 'Tell the herald', by: 6, says: 'He is sent to have it looked at, and is cross with you, and will be here again in ten days. You get the next one.' }] },
      { says: 'You are ahead, and there is a quarter of the candle left.', options: [{ id: 'run', label: 'Keep out of reach', by: 3, says: 'You win nothing by it, and lose nothing. Somebody on the benches begins to eat.' }, { id: 'on', label: 'Go on as before', by: 12, says: 'It is the best quarter of a candle that you have had in here.' }, { id: 'show', label: 'Give them something to see', by: -4, says: 'It has a turn in it. He is waiting for you at the end of the turn.' }] },
    ],
    rivals: [{ name: 'Tong the Gate', strength: 48, says: 'He has brought his mother. She has brought a drum.' }, { name: 'A woman from two valleys over', strength: 62, says: 'She has walked all night, and has asked where one can wash her hands.' }, { name: 'Auntie Nine Fingers', strength: 74, says: '“A bear,” she says, about the finger. It was a well last time.' }, { name: 'Last time’s winner', strength: 88, says: 'He has not slept. It was easier, he says, before he had won.' }],
    gives: { insight: 'fist' },
    won: 'The herald lifts your arm, and is rather too tall for you, or too short. Your name is hung at the very top, wet, and the drum goes on long after Tong’s mother has been asked to stop.',
    placed: 'You are among the first three, and are given a bun with a red dot on it. People whom you do not know explain to you what you should have done.',
    last: 'You sit on the sand for a while and look up. Somebody small gives you a hand. “I always lose too,” she says. “It is every ten days. You get used to it.”',
  },
  {
    id: 'house.sectBout', place, name: 'The bouts of the hall', on: { every: 12, day: 7 }, by: { body: true },
    says: 'One day in twelve the mats are rolled up and the whole hall stands along the walls. There is no prize. There is a list, and it hangs in the kitchen, where everybody sees it twice a day.',
    turns: [
      { says: 'The elder asks who wants to stand against somebody one rank higher.', options: [{ id: 'up', label: 'Put up your hand', by: 14, says: 'There is a silence, and a scraping of feet, and then there is a great deal of room round you.' }, { id: 'look', label: 'Look at the floor', by: 0, says: 'Eleven people are looking at the floor. It is a good floor.' }, { id: 'push', label: 'Push your neighbour forward', by: -6, says: 'He has been meaning to do that to you for a year. The elder has seen both.' }] },
      { says: 'You are winning, and your senior’s belt has come undone. He has not noticed. Everybody else has.', options: [{ id: 'step', label: 'Step back and point', by: 12, says: 'He ties it. He nods to you. Then he comes at you as if you were somebody.' }, { id: 'go', label: 'Go on: it is a bout', by: 5, says: 'You take the round. It will be told in the dormitory for years, and it will not be about you.' }, { id: 'pull', label: 'Pull it', by: -8, says: 'The hall laughs. The elder does not.' }] },
    ],
    rivals: [{ name: 'The kitchen’s strongest', strength: 45, says: 'He has flour in his hair, and is standing beside the list already.' }, { name: 'The one who gets up at three', strength: 60, says: 'She has been warm since four.' }, { name: 'An inner disciple, reading', strength: 76, says: 'She turns a page, and puts in a straw.' }],
    won: 'Your name is written first. At supper somebody pushes the good bowl over to you and then looks elsewhere.',
    placed: 'You are in the upper half, and next to a grease spot. It could be worse. It could be under the grease spot.',
    last: 'You are at the bottom of the list. The cook has read it. She gives you more than the others. “Eat,” she says. “It is only twelve days.”',
  },
  {
    id: 'house.examDay', place, name: 'The day of the examination', on: { every: 15, day: 9 }, by: { eye: 'house.examEye' },
    says: 'One day in fifteen it is done in earnest. Everybody has their own table and their own candle, and nobody may turn round. What you have learned from the written papers is most of it.',
    turns: [
      { says: 'The paper is turned over. There are nine questions, and the candle is short.', options: [{ id: 'top', label: 'Begin at the first', by: 4, says: 'The first is the hardest. The man with the cold puts it there on purpose.' }, { id: 'read', label: 'Read them all through', by: 14, says: 'The seventh answers the second, if one reads them both. Hardly anybody does.' }, { id: 'quick', label: 'Write down whatever comes', by: -4, says: 'A good deal comes.' }] },
      { says: 'There is one that you do not know. Your neighbour’s sleeve has slipped from his paper.', options: [{ id: 'peep', label: 'Look', by: -10, says: 'He has written: “I do not know this one either.” The examiner is standing behind you both.' }, { id: 'empty', label: 'Leave it empty', by: 6, says: 'It looks very white. You go on to the next.' }, { id: 'say', label: 'Write what you do know of it', by: 12, says: 'It is not an answer, but it is true, and there are marks for that. It is the only thing the examiner ever smiles at.' }] },
    ],
    rivals: [{ name: 'A boy with three lucky brushes', strength: 40, says: 'He has forgotten the ink.' }, { name: 'A widow of sixty', strength: 66, says: 'She has always wanted to know whether she could.' }, { name: 'The clerk’s daughter', strength: 82, says: 'She has corrected the question.' }],
    gives: { insight: 'truth' },
    won: 'Your paper is hung up beside the door, with a red circle round all of it. For fifteen days people will stop there and look for the mistake.',
    placed: 'You have passed, says the list. It does not say how nearly. The widow has bought plums for everybody.',
    last: 'You have not passed. The man with the cold says that he took it four times. He says it in front of the others, on purpose.',
  },
  {
    id: 'house.gourdDay', place, name: 'The weighing of the gourds', on: { every: 30, day: 21 }, by: { skill: 'farming' },
    says: 'Once in thirty days the farms bring their largest, of whatever is in season, and call all of it gourds. There is a beam, a stone for a weight, and a committee of three who have not spoken to each other since the last time.',
    turns: [
      { says: 'You may show one. Which do you lift on to the beam?', options: [{ id: 'big', label: 'The largest', by: 4, says: 'It is hollow. One of the committee knocks on it, and lets everybody listen.' }, { id: 'heavy', label: 'The one that is hard to lift', by: 14, says: 'It is not much to look at. The beam goes down with a bump, and the stone goes up.' }, { id: 'fair', label: 'The prettiest', by: 0, says: 'It is much admired. It is a weighing.' }] },
      { says: 'Your neighbour asks you, behind his hand, what you gave it.', options: [{ id: 'tell', label: 'Tell him', by: 10, says: '“Manure,” you say. “Ah,” he says, disappointed. The committee has heard, and thinks well of you.' }, { id: 'secret', label: 'Say it is a secret', by: 2, says: 'By the evening there are four stories about it, and one has a dragon in it.' }, { id: 'lie', label: 'Say honey and music', by: -4, says: 'He writes it down. You will hear that music for a long time.' }] },
    ],
    rivals: [{ name: 'The farmer’s mother-in-law', strength: 44, says: 'She has polished hers with a stocking.' }, { name: 'Two brothers with one gourd', strength: 58, says: 'Each is carrying it.' }, { name: 'The man who wins', strength: 80, says: 'He has a shelf at home for it already.' }],
    gives: { skill: 'farming' },
    won: 'The stone goes up and stays up. The man who wins shakes your hand, and does not know where to look. You are given a ribbon, and the gourd is given to the children.',
    placed: 'Yours is the third heaviest, and by a long way the best to eat, says the mother-in-law, who has already begun.',
    last: 'It is a very small one. “It is early,” says somebody kindly. It is the twenty-first.',
  },
];

// ---- Goods for a house. What one of the land's three weekly requests may be worth is orders.ts' affair.
const supply = (id: string, name: string, says: string, ranks: SupplyDef['ranks'], thanks: SupplyDef['thanks'], ...wants: [SupplyDef['wants'][number]['goods'], string][]): SupplyDef => ({ id, place, name, says, ranks, thanks, wants: wants.map(([goods, x]) => ({ goods, says: x })) });
const SUPPLIES: SupplyDef[] = [
  supply('house.shrineKitchen', 'The shrine’s kitchen', 'Whoever comes to pray and has not eaten is fed here, and nobody asks which of the two they came for. The kitchen always wants something, and says so on a slate.',
    ['Somebody with a sack', 'A friend of the kitchen', 'One of the household'], ['The attendant bows to you and then, a little lower, to the sack.', 'They have learned how you like your tea. You had not noticed anybody watching.', 'You are given an apron. It has been washed so often that nobody knows whose it was.'],
    [[['spirit_rice', 12]], 'The big jar is empty, and there are pilgrims on the road. Rice, whatever sort there is.'], [[['spirit_grass', 10], ['spirit_rice', 4]], 'Green soup for the ones who walked. It wants grass by the armful.'], [[['beeswax', 8]], 'They have been burning the ends of candles, and now they are burning the ends of the ends.'], [[['dew_lotus', 5]], 'For the steps, and afterwards for the soup. It is not wasted.']),
  supply('house.sectStores', 'The stores of the hall', 'Behind the counter are shelves to the ceiling, and a disciple on a ladder who has been counting since the morning. What the hall has not made itself it takes in from anybody, sect or no sect, against a receipt.',
    ['A name on a receipt', 'Known at the counter', 'Asked after when late'], ['You are given a receipt. It has two stamps on it, and one of them is upside down.', 'The one on the ladder says your name without looking down. He has written it often enough.', 'They have put your name on a shelf. It is the shelf for what will certainly come.'],
    [[['iron_ore', 6]], 'Somebody has practised on the practice blades. They want iron.'], [[['talisman_paper', 12], ['spirit_ink', 4]], 'The pupils have got as far as the third stroke, and it has cost a great deal of paper.'], [[['spirit_grass', 15], ['bloodvine', 2]], 'For bandages, and what goes under them. There were bouts.'], [[['spirit_wood', 12]], 'The dormitory’s stove eats more than the dormitory.']),
  supply('house.farmWants', 'What the farm is short of', 'It hangs on a nail beside the kitchen table: a piece of bark with three things scratched on it, and the first two crossed out.',
    ['Somebody who came by', 'Somebody they wave to', 'As good as a cousin'], ['The farmer weighs it in his hand and says nothing, which is what he says when he is pleased.', 'They have set aside a cabbage for you. It has your name on it, cut in when it was small.', 'You are told to come in by the back. The front is for people.'],
    [[['beast_manure', 10]], 'The far field is tired. It wants manure, and the ox is doing what he can.'], [[['forge_ash', 8]], 'Ash from a smithy. It goes on the beds before the rain, and it has to be before.'], [[['spring_silt', 6]], 'Silt from a good spring, if you know one. The farmer’s wife will not say what for. It is for her flowers.'], [[['beast_feed', 8]], 'The calves have found out how to open the feed bin.']),
  supply('house.granary', 'The village granary', 'The door has three locks, and three families have a key each, so that it is only ever opened when they are all on speaking terms. What goes in is written on the wall.',
    ['A line on the wall', 'A line in good chalk', 'Somebody who may hold a key'], ['They write it on the wall, and let you check it.', 'The three of them agree about you. It was remarked upon in the village.', 'One of the keys is put into your hand while its owner blows his nose. He takes his time over it.'],
    [[['spirit_rice', 15]], 'Against a bad year. There has not been one lately, and that is what worries them.'], [[['thin_cane', 12], ['lake_reed', 8]], 'The bins want new baskets. The mice have been through the old ones, and on out the other side.'], [[['pine_resin', 10]], 'For the seams of the roof, on the side where the rain comes from.']),
  supply('house.nurseryStore', 'The nursery’s larder', 'Nine bowls stand in a row, each with a different thing in it, and at the end is one with nothing in it and a note.',
    ['Two hands and a bag', 'Somebody the small ones smell', 'Somebody they run to'], ['Something under the table has taken hold of your shoelace. It is a thank you.', 'They know your step. There is a thumping behind all of the doors.', 'You can hardly get in for them. Somebody has to hold the door, and somebody has to hold the wolf.'],
    [[['beast_feed', 10]], 'The ordinary mash, for the ones who will eat anything.'], [[['beast_meat', 8]], 'For the ones with the teeth. They are only small teeth, so far.'], [[['rabbit_fur', 10]], 'For the nests of those who came without a mother. It must smell of somebody.'], [[['stream_minnow', 8]], 'For whoever it is in the tub.']),
  supply('house.neighbours', 'The pot that goes round', 'When somebody in the street is ill, or has a baby, or has only had enough, a pot goes round, and each door puts something in it. It has been standing here since this morning, and it is not full.',
    ['A door they had not thought of', 'One of the doors', 'The door they try first'], ['“You did not have to,” says the woman, and has already taken it.', 'The pot comes to you now as it does to the others, and nobody explains it to you any more.', 'When it is your turn to be ill, they say, you are to be ill properly.'],
    [[['spirit_rice', 8], ['dew_lotus', 2]], 'There is a baby at the end of the street. The mother wants congee, and to sleep.'], [[['beast_meat', 5], ['spirit_grass', 5]], 'The roofer has come off a roof. He wants broth, and not to be laughed at.'], [[['pale_honey', 4]], 'The grandmother has a cough. It is not a bad one, but she does it very well.']),
  supply('house.clanTable', 'The clan’s long table', 'Four times a year everybody of the name sits down at one table. It takes the time between to get it all together, and the steward has not sat down since the last one.',
    ['Somebody not of the name', 'A guest with a chair', 'A guest with the same chair'], ['The steward writes you into the book of guests, under “others”.', 'You have a chair now. It is between two uncles who do not speak, and that is a position of trust.', 'The oldest aunt has asked whose child you are. When she was told, she said that it did not matter.'],
    [[['spirit_rice', 14]], 'For the first course, and to throw at anybody who marries.'], [[['wine_yeast', 6], ['spirit_rice', 6]], 'The wine has to be started now, or the uncles will notice.'], [[['peach_wood', 10]], 'New name boards. There have been births, and the other thing.']),
  supply('house.stableStores', 'The stable’s loft', 'There is always one more mouth here than there was yesterday, and always one that belongs to somebody who has not paid.',
    ['Somebody with straw on them', 'Known to the ostler', 'Known to the horses'], ['The ostler nods. Behind him eleven heads look over eleven doors.', 'They have shown you which of them bites. It is not the one that looks like it.', 'The whole row whinnies when you come in. The ostler says that it is the bag.'],
    [[['lake_reed', 20]], 'Bedding. Reed does, if it is dry. If it is not dry, they will tell you so all night.'], [[['spirit_grass', 14]], 'Somebody has left four tired horses here and gone to have a drink.'], [[['iron_ore', 5]], 'For shoes. The grey one goes through them like a dancer.']),
];

// ---- A bath, by the land's own water
const POOLS: PoolDef<Ask>[] = [
  {
    id: 'house.bath', place, name: 'The bathhouse', says: 'Four pools in a row, each with a board over it, and a woman at the door with a stack of small towels. One washes first. She will ask whether one has washed first.',
    pools: [
      { id: 'warm', name: 'The warm one', heat: 2, says: 'It is full of people who are only going to stay for a moment. One of them has a book. Another is asleep, held up by his ears.' },
      { id: 'herbs', name: 'The green one', heat: 3, says: 'You put your own bundle in, and the water goes the colour of a pond. It gets into your knees, and has a look round.', herbs: [['spirit_grass', 4], ['bloodvine', 1]] },
      { id: 'hot', name: 'The hot one', heat: 4, says: 'Nobody talks in here. Somebody says “ah”, about once in a while, and everybody knows what he means.', when: [{ realm: 1 }], shut: 'The woman with the towels puts out an arm. “Not before your qi goes round by itself,” she says. “I had to carry the last one.”' },
      { id: 'cold', name: 'The one with ice in it', heat: 1, says: 'You get in, and there is no thought in your head at all. People have sat for years on mountains for that.', when: [{ realm: 2 }], shut: '“You have no foundation under you,” says the woman with the towels. “You would go in, and I would never hear the end of it.”' },
    ],
  },
];

export const DEFS: Partial<Defs> = {
  ladders: LADDERS, eyes: EYES, grounds: GROUNDS, contests: CONTESTS, supplies: SUPPLIES, pools: POOLS, libraries: LIBRARIES, writings: WRITINGS,
  topics: [
    { id: 'house.tells', place, name: 'What gives a fighter away', says: 'It is in the feet, and it is there before the blow is.' },
    { id: 'house.straightAnswers', place, name: 'How to give a straight answer', says: 'A circle or a cross. The reasons can wait outside.' },
    { id: 'house.undergroundWater', place, name: 'The water behind the water', says: 'Shut out the near one, and there is another. It has a beat in it.' },
    { id: 'house.olderHand', place, name: 'How to read an old hand', says: 'First what it says, then how fast it was written, and then what the writer was afraid of.' },
  ],
  beasts: [
    {
      id: 'house.yardOx', place, name: 'The farm’s ox', kind: 'ox', eats: ['spirit_grass', 'spirit_rice', 'beast_feed', 'lake_reed'], likes: 'spirit_rice',
      says: [
        { of: 0, says: 'He is very large, and is chewing. He looks at you as he would at a gate: something that may be open, or may not.' },
        { of: 1, says: 'He stops chewing when you come. From him that is a great deal.' },
        { of: 2, says: 'He puts his chin on the top bar, where you can reach the place behind his ear. The bar is bent in the middle.' },
        { of: 3, says: 'The farmer says that he will not start in the mornings until he has looked down the lane. “I have told him that you have your own work,” says the farmer.' },
        { of: 4, says: 'He follows you along the fence as far as the fence goes, and stands at the end of it, and breathes.' },
      ],
      does: { feed: 'He takes it off your hand with a tongue like a wet broom, and looks to see whether the hand comes off as well.', groom: 'You brush off the dried mud, and there is a good deal of ox under it. He leans on you. You lean back, for your life.', sit: 'You sit on the trough beside him. He sighs, and it blows your hat off.' },
      gives: [{ of: 3, gain: { skill: 'beastTaming' } }],
    },
    {
      id: 'house.yardGoat', place, name: 'The goat on the roof', kind: 'goat', eats: ['spirit_grass', 'beast_feed', 'talisman_paper', 'thin_cane'], likes: 'talisman_paper',
      says: [
        { of: 0, says: 'She is standing on the roof of the shed. Nobody has seen her go up, and she is looking at your sleeve.' },
        { of: 1, says: 'She has come down as far as the wall. She has yellow eyes, and an idea.' },
        { of: 2, says: 'She meets you at the gate, which was shut. The family has stopped asking.' },
        { of: 3, says: 'She walks beside you with her shoulder against your knee, and steers.' },
        { of: 4, says: 'She has a kid with her today, and pushes it towards you with her nose. It eats your sleeve. She looks proud.' },
      ],
      does: { feed: 'She eats it, and then the string it was tied with, and then considers the bag.', groom: 'She lets you comb out the burrs, and eats them out of the comb.', sit: 'You sit down on the wall. She climbs on your back, to see further.' },
      gives: [{ of: 3, gain: { skill: 'beastTaming' } }],
    },
    {
      id: 'house.yardDucks', place, name: 'Eleven ducks', kind: 'ducks', eats: ['spirit_rice', 'stream_minnow', 'bait_worms', 'beast_feed'], likes: 'bait_worms',
      says: [
        { of: 0, says: 'There are eleven of them. They leave the water all together, look at you all together, and go in again.' },
        { of: 1, says: 'Ten of them have come out. The eleventh stays in the reeds and tells them that they will be sorry.' },
        { of: 2, says: 'They walk behind you in a line. When you stop, the last one walks into the others.' },
        { of: 3, says: 'They are at the gate before you are, and all of them are talking. It seems to be about yesterday.' },
        { of: 4, says: 'The eleventh one has laid an egg in your hat. The others stand round it and say nothing. It is clearly an honour.' },
      ],
      does: { feed: 'It is gone before it has reached the ground. One of them has got none, and it is always that one, and you begin to keep a little back for her.', sit: 'You sit on the bank. After a while they go to sleep round you, each with one eye open, and then with none.' },
      gives: [{ of: 3, gain: { skill: 'beastTaming' } }],
    },
    {
      id: 'house.yardCamel', place, name: 'The camel who disapproves', kind: 'camel', eats: ['spirit_grass', 'thin_cane', 'beast_feed'], likes: 'thin_cane',
      says: [
        { of: 0, says: 'He looks at you down the whole length of his nose, and it is a long one. Something is moving in his cheek. You take a step to the side, and it was wise.' },
        { of: 1, says: 'He has turned his head away, so as not to have to know you. One ear has stayed.' },
        { of: 2, says: 'He groans when you come, as he does for the family. For strangers he does not take the trouble.' },
        { of: 3, says: 'He kneels down for you without being told, and then looks round, in case one of the others has seen.' },
        { of: 4, says: 'He puts his great split lip against your ear and hums. The family stands in the door. Nobody has ever heard him hum.' },
      ],
      does: { feed: 'He eats the thorny part first, with his eyes shut. It is the only time that he looks happy.', groom: 'The wool comes off in handfuls, and under it is another camel, somewhat smaller, and just as cross.', sit: 'You sit in his shadow. He moves, so that you are not, and then after a time he moves back.' },
      gives: [{ of: 3, gain: { skill: 'beastTaming' } }],
    },
    {
      id: 'house.loftCat', place, name: 'The cat of the barn', kind: 'cat', eats: ['stream_minnow', 'beast_meat', 'smoked_perch'], likes: 'stream_minnow',
      says: [
        { of: 0, says: 'Two green eyes behind the hay. There is a rustling of kittens, and then no rustling whatever.' },
        { of: 1, says: 'She sits at the top of the ladder with her back to you. It is a polite back.' },
        { of: 2, says: 'She has left a mouse on the third rung. She looks at it, and at you, and at how thin you are.' },
        { of: 3, says: 'The kittens fall over your feet. She has gone out, and has apparently left you in charge.' },
      ],
      does: { feed: 'She takes it from your hand as one takes back something that one had lent.', sit: 'You lie in the hay. Something small goes to sleep in your collar.' },
    },
    {
      id: 'house.stableHorse', place, name: 'The grey in the last box', kind: 'horse', eats: ['spirit_grass', 'spirit_rice', 'beast_feed', 'honey_cake'], likes: 'honey_cake',
      says: [
        { of: 0, says: 'She is standing with her face to the wall. Somebody left her here in the spring and paid until the summer, says the ostler, and it was a long time ago.' },
        { of: 1, says: 'She turns one ear to the door when it is you. The rest of her has not decided.' },
        { of: 2, says: 'She has turned round. She has a white mark on her forehead that looks like a spill of milk.' },
        { of: 3, says: 'She puts her head over the door and blows into your face, and waits for you to blow back. It is how they say it, says the ostler.' },
        { of: 4, says: 'The ostler has crossed out the name on her box. He has not written another. He gives you the chalk, and goes to see about something at the other end.' },
      ],
      does: { feed: 'She takes it very carefully, with her lips only, and afterwards looks for your hand again, although it is empty.', groom: 'You begin at the neck. By the time you have got to the tail she has let one hind foot go slack, and is leaving most of herself to you.', sit: 'You sit down in the straw of the empty box beside hers. She eats a little more slowly than she needs to.' },
      gives: [{ of: 3, gain: { skill: 'beastTaming' } }],
    },
    {
      id: 'house.foundling', place, name: 'The foundling', kind: 'wolf cub', eats: ['beast_meat', 'stream_minnow', 'beast_feed'], likes: 'beast_meat',
      says: [
        { of: 0, says: 'A grey foothill wolf, about as long as your forearm. It has got itself behind the stove, and is growling as well as it can. It sounds like a small lid on a pot.' },
        { of: 1, says: 'It comes out as far as its ears. It has very large feet, and has not found out yet what they are for.' },
        { of: 2, says: 'It has stolen your glove and is lying on it. It does not want the glove. It wants you to come and look for it.' },
        { of: 3, says: 'It howls when you go. The first time everybody in the nursery came running, and it was so surprised that it sat down.' },
        { of: 4, says: 'It is nearly grown. They will take it up to the edge of the hills when it is time, they say. “You had better be there,” says the one with the apron. “Or it will only walk back.”' },
      ],
      does: { feed: 'It carries the piece into a corner, turns its back, and eats it with a good deal of noise, so that nobody else should want it.', groom: 'It bites the brush. It bites the brush again. After that it lies down on its side and looks at the wall, and lets it happen.', sit: 'You sit on the floor and look at something else. In a while there is a weight on your foot. It is asleep.' },
      gives: [{ of: 2, gain: { skill: 'beastTaming' } }],
    },
  ],
  lenders: [
    {
      id: 'house.arenaRack', place, name: 'The rack beside the ring', says: 'What hangs here belongs to the ring. It is heavy, ugly, and has done a great many people good. One signs for it, and brings it back.', late: '“There is something of ours still under your bed,” says the herald. “First that, and then the next.”',
      things: [
        { id: 'house.ironSleeves', name: 'Iron sleeves', says: 'Two leather sleeves with iron sewn into them, each about as heavy as a hen. With them on, the posts have more to say.', days: 5, back: 'You take them off, and your arms float up by themselves. The herald has seen it a thousand times, and still looks.' },
        { id: 'house.sandBelt', name: 'A belt of sand', says: 'It goes round twice. For the first day one hates it, and by the third one has forgotten that it is there, and that is what it is for.', days: 5, back: 'You give it back, and go up the step as though somebody had taken hold of your collar.' },
        { id: 'house.blindCloth', name: 'A cloth for the eyes', says: 'It is only a strip of black cloth. They give it to people who look too much.', days: 3, back: '“Well?” says the herald. You tell her that it is louder than you had thought.' },
      ],
    },
    {
      id: 'house.sectRack', place, name: 'The sect’s weapon rack', says: 'A disciple may take one from the rack for some days, with the edge off. It is entered in a book, and so is every notch.', late: '“Page nineteen,” says whoever keeps the book, and turns it round so that you can read your own name.',
      things: [
        { id: 'house.practiceSword', name: 'A practice sword', says: 'It has a red thread round the grip. So have four others.', days: 7, back: 'They hold it to the light and count. “Two new ones,” they say, and write them down, and seem satisfied.' },
        { id: 'house.practiceSpear', name: 'A practice spear', says: 'It is a hand longer than the doors of the dormitory are high. Everybody finds that out.', days: 7, back: 'There is plaster on the tip. Nothing is said about it.' },
        
      ],
    },
    {
      id: 'house.gardenShed', place, name: 'The gardener’s shed', says: 'She lends what she can spare, and only to people who hang things up again. Every tool has its outline drawn on the wall behind it.', late: 'She says nothing. She looks at the outline on the wall, where nothing is hanging.',
      things: [
        { id: 'house.shadeUmbrella', name: 'An umbrella for seedlings', says: 'It is as wide as a plate, on a stick. One moves it round with the sun, and has a very quiet day.', days: 6, back: 'She opens it, looks at the light through it, and hangs it on its outline.' },
        { id: 'house.dewCloth', name: 'A cloth for the dew', says: 'It is drawn over the grass before the sun is up, and wrung out over a bowl. It smells of all the mornings it has been used on.', days: 4, back: 'It is still damp. She approves of that.' },
      ],
    },
  ],
  makers: [
    {
      id: 'house.miller', place, name: 'The miller', says: 'He grinds what is brought to him, and is paid for it. What he hears over the stone he answers with a nod, so it is as well to show him.', done: 'It is still warm from the stone. He has tied the sack with a knot that you will have to cut.',
      makes: [{ what: 'beast_feed', n: 6, uses: [['spirit_rice', 6], ['spirit_grass', 6]], hours: 3 }, { what: 'bait_dough', n: 2, uses: [['spirit_rice', 6], ['spirit_grass', 4]], hours: 4 }, { what: 'wine_yeast', n: 3, uses: [['spirit_rice', 4]], hours: 12 }, { what: 'steamed_spirit_rice', n: 3, uses: [['spirit_rice', 9]], hours: 5 }, { what: 'flour', n: 4, uses: [['spirit_rice', 6]], hours: 3 }],
    },
    {
      id: 'house.loom', place, name: 'The loom of the house', says: 'She does not weave to sell, but she will do it for people who know where the cups are. Bring what it is made of, and do not stand in the light.', done: 'It lies folded on the bench, with a dried flower in it. You are not to say anything about the third row.',
      makes: [{ what: 'spirit_thread', n: 2, uses: [['rabbit_fur', 6]], hours: 6 }, { what: 'furn_caneMat', n: 1, uses: [['lake_reed', 3], ['thin_cane', 1]], hours: 8 }, { what: 'furn_cushion', n: 1, uses: [['rabbit_fur', 5], ['spirit_thread', 1]], hours: 18 }, { what: 'woven_silk', n: 1, uses: [['spider_silk', 2], ['spirit_thread', 1]], hours: 36 }],
    },
  ],
  inns: [
    {
      id: 'house.spareBed', place, name: 'The bed by the stove', rooms: [{ id: 'bed', name: 'The bed by the stove', price: 1, says: 'The grandfather sleeps in the chair in any case, he says. They will not take anything for it. You leave it under the cup, and in the morning nobody mentions it.' }],
      book: ['On the doorpost, at the height of a child: “Uncle Bo slept here and SNORED.”', 'Beside it, in a grown-up hand: “He did not.”', 'And under that: “He did. Aunt Bo.”', 'A new notch, about as high as you are. Somebody has written a question mark next to it.'],
    },
    {
      id: 'house.guestHouse', place, name: 'The guest beds of the sect', book: ['“The bell is at four. Nobody had told me. A merchant.”', '“I came to complain, and stayed for a week. The rice is good.”', '“My son has made his bed! I have never seen it before. His mother.”', '“To whoever sleeps here next: the third board. Step over it.”'],
      rooms: [
        { id: 'row', name: 'A mat in the long row', price: 1, says: 'Fourteen mats, and the one in the draught is yours. Everybody lies down at the same moment, as if somebody had cut a string.' },
        { id: 'cell', name: 'A cell of your own', price: 3, says: 'A bed, a hook and a window as large as a book. It is so quiet that you hear your own ears.', quiet: true, when: [{ realm: 1 }] },
        { id: 'inner', name: 'A room in the inner court', price: 8, says: 'It has a lamp, and a cushion, and qi comes up through the floor like warmth from a stove. The last one to live here has left the cushion exactly in the middle.', quiet: true, when: [{ sectRank: 2 }] },
      ],
    },
    {
      id: 'house.quietRooms', place, name: 'The rooms for the shut door', book: ['“Nine days. It felt like an afternoon. It felt like a very long afternoon.”', '“There is a spider in the second room. We have come to an arrangement.”', '“I went in to forget her, and came out with her whole family tree.”', '“The door is not locked. I tell this to everybody. It is not locked.”'],
      rooms: [
        { id: 'plain', name: 'A plain room', price: 1, says: 'Four walls, a mat, and a jug. It is as much as anybody has ever needed, says the attendant, and most of them ask for a second pillow.', quiet: true },
        { id: 'deep', name: 'The room under the stairs', price: 3, says: 'It has been cut into the rock, and sound does not come in. Food is pushed through a flap by somebody in felt shoes.', quiet: true, when: [{ realm: 1 }] },
        { id: 'vein', name: 'The room over the vein', price: 8, says: 'The floor is faintly warm, and hums, if one lies with an ear to it. The attendant says that one should not do that on the first night.', quiet: true, when: [{ realm: 3 }] },
      ],
    },
  ],
};
