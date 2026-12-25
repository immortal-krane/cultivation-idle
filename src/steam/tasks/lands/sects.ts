// What is done on the grounds of the seven sects. The owner said yes to them on 25 December 2026 (docs/world-plan/HOW-TO-WRITE-A-PLACE.md).
// Who and what stands there is spots/lands/sects.ts.
//
// `sect` and `sectRank` are for what a guest would not be let do: 1 Outer Disciple, 2 Inner, 3 Core, 4 Elder. Skies: the Marsh has
// only mist, the Wastes only ash, Frostpeak snow and clear, and the Valley no weather at all.
import type { Mark, Task } from '../types';

const AZURE = 'azureFoothills:azure';
const PILL = 'emberWastes:pill';
const BEAST = 'venomJungle:beast';
const THUNDER = 'frostpeak:thunder';
const STAR = 'soulValley:star';
const MOON = 'blackwindMarsh:moon';
const LAMP = 'soulValley:lamp';
const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));

export const SECTS_TASKS: Task[] = [
  // ==== Azure Cloud Sword Sect
  {
    id: `${AZURE}Gate.letters`, title: 'To my son, the tall one', land: 'azureFoothills', pay: { stones: 12 }, sub: 'Pu Juan, at the gate',
    asks: ['“These four are for the shelves,” says Pu Juan. “I could find them myself, but I am sixty, and it is a stair. Read the outsides. The outsides are always enough.”'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'letters', marks: [
        at('low', '“To my son, the tall one.” Four tall ones look up from their soup. One of them is already crying, so it is his.'),
        at('mid', '“To whoever has the bed by the window, who must be cold.” She has it. She is. There is a hat inside, and no letter.'),
        at('high', '“To Dormitory Nine. Stop it.” It is from Dormitory Eight. They read it aloud, and do it again.'),
      ] },
      { is: 'choose', says: 'The last says: “Fu Ming, at the Azure Cloud Sect. From your mother.” Fu Ming left in the spring. It seems that he has not mentioned it.', options: [
        { id: 'rack', label: 'Leave it in the rack at the gate', says: 'Pu Juan puts it at the front. “He may come for it,” she says. “They do come for letters, when there is nothing else that would make them walk past this gate.”' },
        { id: 'back', label: 'Send it back: “Gone, in good health”', says: 'Pu Juan reads it, takes the brush and adds “and thinner”. “Then she will have something to do,” she says.' },
        { id: 'friend', label: 'Give it to his friend on the top shelf', says: '“He made me promise to tell nobody where he is,” says the friend. He looks at the letter. “He did not say anything about letters.” It is on the noon cart to Merchant Town.' },
      ] },
    ],
  },
  {
    id: `${AZURE}Shelves.porridge`, title: 'Two thousand bowls, by ear', land: 'azureFoothills', again: true, when: { hours: [4, 7] }, pay: { itemId: 'steamed_spirit_rice' }, sub: 'The refectory kitchen',
    asks: ['There is no clock in Auntie Zong’s kitchen. There is a wall, and the dawn drill behind it. “My hands are in the dough,” she says. “You do the pots. Listen.”'],
    parts: [{
      is: 'solve', says: '“When they stamp, the fire wants wood. When they shout, the rice goes in. Then somebody falls down, and it goes quiet: that is the lid. When they laugh, because it was not them, off with it. And when you hear feet, stand away from the door.”',
      turns: [{ id: 'lid', label: 'Lids on' }, { id: 'rice', label: 'Rice in' }, { id: 'door', label: 'Stand away from the door' }, { id: 'wood', label: 'Wood on the fire' }, { id: 'off', label: 'Pots off' }],
      right: ['wood', 'rice', 'lid', 'off', 'door'], wrong: 'Something hisses. “That was the shout,” says Auntie Zong. “Or it was the pot. Start the next one.”',
    }],
    end: 'The door flies open, and two thousand people come in who have no idea that they have just made breakfast.',
    later: { asks: ['“You again. Good. Pots,” says Auntie Zong, up to the elbows in dough. Behind the wall they are falling in.'], ends: ['The door flies open. Somebody at the back has a black eye, and is telling everybody that it was the floor.', 'The door flies open. A boy stops in front of the pot with his bowl, and says that it smells just like yesterday, and sounds pleased.', 'The door flies open, and you are eating your own bowl standing up, behind a sack, because it is the only place left.'] },
  },
  {
    id: `${AZURE}Shelves.row`, title: 'The empty place in row nine', land: 'azureFoothills', again: true, when: { hours: [5, 7] }, gives: { body: true }, sub: 'Instructor Tie',
    asks: ['Somebody in row nine has a cold. A gap in a row makes the whole row lean, says Instructor Tie, and then they all want to talk about it. “Stand in it,” he says. “I do not want to see you.”'],
    parts: [{ is: 'marks', inOrder: true, within: 40, holding: 'sword', says: 'Go with the row: forward, across, round, back, and still.', marks: marks('forward', 'across', 'round', 'back', 'still'), spoilt: { ahead: 'You were first. He sees you. The whole row sighs, and everybody goes back to the line.' } }],
    end: 'It stops, all of it, two thousand at once, and you with it. On your left somebody says, without moving their lips, “Who are you?”',
    later: { asks: ['“Row nine,” says Instructor Tie. “Somebody has overslept. Stand in it, and go as they go.”'], ends: ['It stops. The one on your left has got you a bun. He holds it out behind his back, without turning his head.', 'It stops. Somebody has fallen down, but in his row. Instructor Tie nods.', 'It stops, all of it at once, except for one foot, a long way back. Two thousand people know whose it was.'] },
  },
  {
    id: `${AZURE}Shelves.blankets`, title: 'Twenty-two years in the outer sect', land: 'azureFoothills', sub: 'Old Junior', keep: 'a grey blanket, much washed', use: { is: 'shelf', line: 'A grey blanket, folded small. Whoever sleeps here has it over them by morning, and nobody remembers fetching it.' },
    asks: ['“You could hold the lamp,” says Old Junior. “I do the round at ten, and tomorrow I have my examination for the Inner Court. I have it every year. It is quite soon over.”'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'lamp', marks: [
        { id: 'bed1', hours: [21, 3], says: 'A boy of ten, asleep with his arms round his sword. Old Junior takes out the sword, and puts in the blanket.' },
        { id: 'bed2', hours: [21, 3], says: 'This one is awake, and is pretending not to be. Old Junior tells the boy’s boots that everybody cries in the first winter, and moves on.' },
        { id: 'bed4', hours: [21, 3], says: 'Two brothers back to back, not speaking, sharing. He tucks in the one that is winning.' },
      ] },
      { is: 'choose', nextDay: true, says: 'Before the examination he recites all three hundred rules to you, and does not miss a word. Then Elder Fang Yuqing asks him for the first, and he cannot remember it.', options: [
        { id: 'say', label: 'Say that he knows them all', says: '“I know,” says Elder Fang Yuqing. “I have a separate ledger for it.” He writes: failed. He blots it with some care.' },
        { id: 'quiet', label: 'Say nothing', says: '“Failed,” says Elder Fang Yuqing, as one says good morning. Old Junior bows. On the way down he wants to know whether you think bed four had both his socks on.' },
        { id: 'why', label: 'Ask him about it, on the way down', says: '“In the Inner Court everybody has a room to themselves,” says Old Junior. “With a door.” He thinks about it for a whole flight of steps. “Who would know whether they were cold?”' },
      ] },
    ],
  },
  {
    id: `${AZURE}Inner.question`, title: 'Are there any questions?', land: 'azureFoothills', when: { hours: [8, 12] }, sub: 'Lecturer Guo',
    asks: ['The lecture is on the nature of the sword, and it is sound, and sixty people have heard it before. “Are there any questions?” says Lecturer Guo, and looks at the clock. Then he sees that your hand is up.'],
    parts: [{ is: 'choose', options: [
      { id: 'roof', label: '“Why are the roofs blue?”', says: 'He shuts his eyes with happiness. “They were to be green,” he says. “The tile maker could not tell the two apart, and he was very cheap.” It takes him the whole quarter of an hour. Nobody looks at the clock.' },
      { id: 'sword', label: '“What is a sword for?”', says: '“For not needing,” he says at once. Then he stops. “That is what it says in the notes,” he says slowly. “I wrote the notes.” He sits down on the edge of the platform. Sixty people put their brushes back on the paper.' },
      { id: 'you', label: '“Do you like doing this?”', says: 'It is very quiet. “I did not this morning,” says Lecturer Guo. In the back row somebody begins to clap, and is ashamed, and is joined by somebody else.' },
    ] }],
  },
  {
    id: `${AZURE}Inner.rules`, title: 'The day after something', land: 'azureFoothills', sub: 'The Wall of Rules',
    asks: ['Nobody makes a rule against a thing that has never been done. Three of these have left a mark somewhere in the inner court. One only has to look at the right height.'],
    parts: [{ is: 'marks', marks: [
      at('bell', '“88. The bell is not to be filled.” Inside, the bronze is green up to a line. In the year of the deep snow somebody made soup in it for the whole court. Under the line is scratched: “It was good soup.”'),
      at('rail', '“112. Nobody is to be lowered.” The rail has a groove in it from a rope. Three floors straight down is the window of the kitchen store.'),
      at('lintel', '“207. Tall disciples are to be told.” There is a pad of leather over the east door, at the height of a forehead. Beside it, in chalk, in three hands: “Told.” “Told.” “Told.”'),
    ] }],
    end: 'At the foot of the wall there is a line that was not there before. It is still wet. Elder Fang Yuqing is washing a brush, and does not look round.',
  },
  {
    id: `${AZURE}Sword.round`, title: 'Round the back of the Stone', land: 'azureFoothills', gives: { insight: 'sword' }, sub: 'The Sword Stone',
    asks: ['It is as high as a house, and one goes round it with the sun. There is no hurry, says the sweeper. It has been hit by twenty-three of the best swords in the land, and it is still here.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('north', 'The oldest cut is as wide as a hand. The first head did it in a temper. He said so himself, for the rest of his life, to anybody who admired it.'),
      { id: 'east', after: 15, says: 'Here are thirty little cuts in a row, as neat as stitching. The fourth head could not decide.' },
      { id: 'south', after: 15, says: 'A deep one, straight as a door, that stops halfway. The edge of it is smooth. Everybody puts a finger in at the place where she stopped.' },
      { id: 'west', after: 25, says: 'Nothing. This side has been kept for Lu Changfeng, who has not drawn his sword yet. It is warm, and it shines at the height of a shoulder, from people leaning on it while they wait.' },
    ] }],
    end: 'You lean on it as well. After a while you could not say which of the four would worry you most.',
  },
  {
    id: `${AZURE}Sword.fetch`, title: 'Fetch', land: 'azureFoothills', when: { sect: 'azureCloud', sectRank: 1, realm: 1 }, gives: { art: 'flowingWaterSword' }, sub: 'Elder Qiu Lan’s lesson',
    asks: ['Elder Qiu Lan says nothing at all. She does something small with her wrist, and you have no sword. “It went that way,” says Duan Qi. “I would run. She does not wait.”'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'sword', marks: [at('pond', 'It is in the pond, standing up. A frog has already taken a position on it.'), at('pine', 'It is in the pine. So are two others. You bring down all three, and nobody says thank you.'), at('gutter', 'It is in the gutter of the east hall. Duan Qi holds the ladder. She has done this before. The ladder has her name on it.')] },
      { is: 'marks', nextDay: true, inOrder: true, holding: 'sword', says: 'The next morning you hold it as you would hold a bowl of something hot that is not yours.', marks: [at('pond', 'The pond. But it left your hand later.'), { id: 'hand', after: 20, says: 'Her wrist moves. The sword goes with it, goes round, and comes home into your hand like something that lives there. Duan Qi forgets to breathe.' }] },
    ],
    end: '“There,” says Elder Qiu Lan. It is the first word she has said to you. Then she takes your sword away again, so that you will not get used to it.',
  },
  {
    id: `${AZURE}Crafts.break`, title: 'Made to break', land: 'azureFoothills', when: { hours: [7, 19] }, sub: 'Ren Cuihua, smith',
    keep: { low: 'half a practice sword, broken at the guard', mid: 'half a practice sword, broken in the middle', tip: 'a practice sword without its tip' },
    use: { low: { is: 'shelf', line: 'Mostly it is a handle. Guests pick it up, look brave, and then look at the end of it.' }, mid: { is: 'shelf', line: 'Half a sword. It broke exactly where it was meant to, which is more than most things in the house can say.' }, tip: { is: 'shelf', line: 'A sword that is a finger short. It has never hurt anybody, and it has opened a great many jars.' } },
    asks: ['A practice sword has a notch filed in it, says Ren Cuihua, so that it goes before the arm does. She has always filed it a hand above the guard, because her master did. “You have fought people,” she says. “Where would you want theirs to break?”'],
    parts: [{ is: 'choose', options: [
      { id: 'low', label: 'Low, at the guard', says: '“Then all of it flies off,” she says, “and both of them duck.” She thinks about it, and draws them ducking. “It would end more quarrels.”' },
      { id: 'mid', label: 'In the middle', says: '“Fair to both,” she says. “They will stand there with half each, and feel silly. That is most of learning.” She breaks one over the anvil for you, and it goes with a sound like a nut.' },
      { id: 'tip', label: 'High, near the tip', says: '“They will not notice,” she says, “until they go to lean on it.” She laughs so much that the cat gets down from the heap.' },
    ] }],
  },
  {
    id: `${AZURE}Crafts.bridges`, title: 'Which bridge has a cold', land: 'azureFoothills', again: true, when: { hours: [19, 24] }, gives: { skill: 'forging' }, sub: 'Xu Changqiao, bridge keeper',
    asks: ['Every night he knocks once on each of the five bridges, and goes home if they agree. Tonight one of them is flat. “My ear is full of wind,” he says. “You walk them. Tell me what you find, not what you think.”'],
    parts: [
      { is: 'marks', holding: 'stick', marks: marks('span1', 'span2', 'span3', 'span4', 'span5') },
      { is: 'guess', tries: 2, says: 'One stone has a crack in it, as fine as a hair. He wants to know which bridge.', wrong: 'He walks out, knocks, and walks back. “That one is in better health than I am,” he says.', among: [
        { id: 'alchemy', label: 'The bridge from Alchemy Peak', tell: 'Your fingers came away black when you felt along the crack.' },
        { id: 'beast', label: 'The bridge from Beast Peak', tell: 'Before you could find the crack, you had to scrape something off it.' },
        { id: 'sword', label: 'The bridge from Sword Peak', tell: 'You took it for one more scratch among the hundreds, until you put your nail in it.' },
        { id: 'trial', label: 'The bridge from Trial Peak', tell: 'Something white ran out of the crack when you knocked, like an hourglass.' },
        { id: 'supreme', label: 'The Supreme bridge', tell: 'There was nothing on the stone at all, not a leaf. It was the only thing out there to see.' },
      ] },
    ],
    end: 'The smiths go out to it with an iron cramp and a lantern, and let you hold the cramp while it is still soft.',
    later: { asks: ['“One of them is flat again,” says Xu Changqiao. “I have had an onion on my ear all day, and it has not helped. Walk them, and tell me.”'], ends: ['The smiths have the cramp hot by the time that you have said which. One of them has brought his supper out with him, and lets you have the crust.', '“That one I would have missed,” says Xu Changqiao. He walks home over it, on purpose, stamping.', 'The smiths come with the lantern. While the iron cools they lean on the rail and spit, and listen for it to land. Nobody has ever heard it land.'] },
  },
  {
    id: `${AZURE}Trial.sand`, title: 'Read the sand', land: 'azureFoothills', again: true, when: { hours: [6, 18] }, pay: { itemId: 'spirit_rice' }, sub: 'Warden Kuang',
    asks: ['The last bout is over, and both of them are at the bone-setter’s, explaining. Warden Kuang stands there with the rake. “Go on,” he says. “Before I put it away. What happened?”'],
    parts: [{ is: 'guess', tries: 2, wrong: 'He looks at the sand, and at you, and at the sand. “That is what they will say,” he says.', among: [
      { id: 'thrown', label: 'One threw the other', tell: 'One pair of feet goes across, deeper at every step, and stops. A good way behind it there is a whole person, face down, with the arms out.' },
      { id: 'hem', label: 'One trod on a hem', tell: 'Two lines of steps come together, light and quick. One of them ends in two knees and a small square of blue cloth.' },
      { id: 'talk', label: 'They talked it over', tell: 'Two people came to the middle and stood there. The sand is trodden flat under each, as it is where a queue has stood. Then both went out by the same gate.' },
      { id: 'both', label: 'They both fell down at once', tell: 'There are two people in the sand, on their backs, feet to feet, like a playing card.' },
    ] }],
    end: 'He nods, and rakes. Three pulls, and it never happened.',
    later: { asks: ['It has just finished. They are both at the bone-setter’s, and they are both explaining. “Go on,” says Warden Kuang, with the rake in his hand. “What happened?”'], ends: ['He nods, and rakes. There is a button in it. He puts it on the post, where people come to look for theirs.', 'He nods. “You will hear it otherwise at supper,” he says, and rakes.', 'He nods, and gives you the rake. When you have done he does it again, the same way, only better.'] },
  },
  {
    id: `${AZURE}Trial.second`, title: 'The other half of a corner', land: 'azureFoothills', when: { hours: [8, 13] }, sub: 'Yin Ling, before her first bout',
    asks: ['Everybody in the ring has a second, who holds the towel and says something useful. Yin Ling’s has a stomach ache. It may not be a real one. The gong goes in a moment. She is looking at you.'],
    parts: [{ is: 'choose', options: [
      { id: 'lose', label: '“You are going to lose. Do it slowly.”', says: 'She stares at you. Then her shoulders come down from her ears. She loses so slowly that the wardens miss their lunch, and Iron Hou has to be helped off.' },
      { id: 'left', label: '“He leads with his left.”', says: 'You have no idea whether he does. Nor has he. She watches his left as if it owed her money, and he grows so worried about it that he forgets the right. She still loses. It is close.' },
      { id: 'after', label: '“What are you having for supper?”', says: '“Noodles,” she says. “With egg.” She goes in, she loses, she is out again in ten breaths, and she has not once been frightened. “I was thinking about whether two eggs would be greedy,” she says.' },
    ] }],
  },
  {
    id: `${AZURE}Supreme.order`, title: 'The same nose, five times', land: 'azureFoothills', when: { sect: 'azureCloud', sectRank: 3 }, sub: 'Uncle Yin of the Lamps', keep: 'a very small brush with three hairs', use: { is: 'show', to: `${AZURE}Supreme.uncle`, says: '“For the eyebrows,” he says. “You have been carrying it about? Good. It was his. The painter’s. He did the noses with his thumb.”' },
    asks: ['He took down the first five heads to dust them, and the labels are on the floor. They must hang in the order in which they led, or they will not settle. “I know what they were like,” says Uncle Yin. “I only do not know who they were.”'],
    parts: [{
      is: 'solve', says: '“The one who smiles was before anybody knew what the work was like. The left-handed one taught the one with the scar. He gave it to her, the scar, I mean. She left it to a pupil with a fan, who never fought at all. And he who looks at the door sat last, and would not sit long enough to be finished.”',
      turns: [{ id: 'fan', label: 'The one with the fan' }, { id: 'door', label: 'The one who looks at the door' }, { id: 'smile', label: 'The one who smiles' }, { id: 'scar', label: 'The one with the scar' }, { id: 'left', label: 'The left-handed one' }],
      right: ['smile', 'left', 'scar', 'fan', 'door'], wrong: 'A nail lets go. “He never could stand next to her,” says Uncle Yin, and holds the ladder again.',
    }],
    end: 'All the little flames stand up straight at once. “There,” he says. “Good night, good night, good night, good night, sit down.”',
  },
  {
    id: `${AZURE}Spur.houses`, title: 'What it was for', land: 'azureFoothills', sub: 'The abandoned spur', keep: 'a wooden sword as long as a forearm', use: { is: 'show', to: `${AZURE}Shelves.junior`, says: 'He weighs it in his palm. “Bed five’s,” he says. “Mine was the one with the bite out of it. I was bed six.” He gives it back the way one gives back somebody else’s child.' },
    asks: ['Five old roofs on a spur of the mountain, and a well at the top. The story is that a proud sect stood here and was punished. You could look.'],
    parts: [
      { is: 'marks', marks: [
        at('hearth', 'A hearth as long as a cart. Beside it hang spoons, and they are all small.'),
        at('hooks', 'Thirty-one hooks in a row, at the height of your belt. One has a mitten on it.'),
        at('trough', 'A stone trough, knee-high, with a piece of soap in it that has not been used much.'),
        at('wall', 'A wall with one word on it thirty-one times. One of them gave up, and drew a cow.'),
      ] },
      {
        is: 'solve', says: 'Four of the houses can still be told apart. From the gate up: the kitchen is by the gate, because of the carts. The school is as far from the kitchen as it would go, because of lunch. And out of the wash house one ran downhill, straight into bed.',
        turns: [{ id: 'wash', label: 'The wash house' }, { id: 'school', label: 'The school' }, { id: 'kitchen', label: 'The kitchen' }, { id: 'beds', label: 'The beds' }],
        right: ['kitchen', 'beds', 'wash', 'school'], wrong: 'You walk it as a wet child would, and it does not work. Start again from the gate.',
      },
    ],
    end: 'It was where the sect kept its orphans. The well went dry, and one night they were all carried down the hill, and that is the terrible thing that happened. In the fifth house are the toys.',
  },
  {
    id: `${AZURE}Seclusion.four`, title: 'Four that knock back', land: 'azureFoothills', when: { hours: [6, 19] }, sub: 'Rong Zhi, who carries the rice', keep: 'half a wooden tag, number seven', use: { is: 'opens', at: `${AZURE}Gate.rack`, says: 'The guard holds your half against the half on the hook. The grain runs on from one to the other. “So that one is awake,” he says, and looks up at the mountain. He wipes the sword, and hangs it where a hand would find it in the dark.' },
    asks: ['Five houses, five bowls. “Set it on the shelf, knock once, and wait until they knock back,” says Rong Zhi. “Then I know that there is still somebody in there. The fifth has never knocked. I bring it anyway. The bowl comes back washed.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'tray', marks: [
      at('house1', 'Two knocks, and the old bowl is pushed out. There is a note in it: “Less salt.”'),
      at('house2', 'Nothing. You have gone five steps when it comes: one knock, very small, as if to see whether you would turn round.'),
      at('house3', '“Thank you,” says somebody. Then there is an awful silence. There were nineteen years of a vow, and now there are none.'),
      at('house4', 'It knocks before you do.'),
      at('house5', 'No knock. The door is bricks, smoothed from the inside. But high up under the eaves there is a gap, as wide as a hand.'),
      at('sill', 'A mat, a cup, a swept floor, and nobody. On the inner sill, where one could just reach it from either side, lies half a wooden tag.'),
    ], spoilt: { spilt: 'It is on your sleeve. Rong Zhi fills the tray again without a word, which is how you know.' } }],
    end: 'There is a seven on it. You have seen the other half of that.',
  },
  // ==== Hundred Pills Valley
  {
    id: `${PILL}Gate.smoke`, title: 'What to tell the queue', land: 'emberWastes', again: true, when: { hours: [8, 17] }, pay: { stones: 8 }, sub: 'Mistress Ruan Cheng, at the scales',
    asks: ['Thirty people are waiting for one batch of fever pills, and when it is ready they all go at once. Yesterday they took the counter with them. “I cannot leave the scales,” says Mistress Ruan Cheng. “Sit by the board and watch the chimney. When it goes white, tell them, and start at the back. The back never hears anything.”'],
    parts: [
      { is: 'marks', says: 'Sit by the board, and watch the chimney until it goes white.', marks: [{ id: 'board', after: 30, says: 'They move up for you on the bench. Yellow, and thick, and in no hurry. Yellow. The cat gets up, and goes to sit against the warm wall. White.' }] },
      { is: 'marks', inOrder: true, within: 45, says: 'Tell the queue, from the back to the front, before the front has seen it.', marks: [
        at('back', '“White,” you say. “Now?” says a man with a basket. “I have only just sat down.”'),
        at('middle', 'The middle has heard that there will be soup. You put that right, and they are a little sorry.'),
        at('front', 'At the front nobody has looked up. A woman is telling them about a goose.'),
      ] },
    ],
    end: 'They go in one at a time, with their money in their hands. “So that is what it looks like,” says Mistress Ruan Cheng.',
    later: { asks: ['“Go and sit by the board,” says Mistress Ruan Cheng, with her eyes on the scales. “When the chimney goes white, tell them. From the back.”'], ends: ['They go in one at a time. The woman with the goose has got as far as the wedding, and nobody wants to be first.', 'They go in one at a time. A man near the front says that he had smelt it coming.', 'They go in one at a time, lifting their feet. By the time that it had got to the front, it was “Mind the step.” There is no step.'] },
  },
  {
    id: `${PILL}Sick.jar`, title: 'Whole ones', land: 'emberWastes', gives: { karma: 1 }, sub: 'The jar at the sick house',
    asks: ['People who are well again put into it what they have over. Mostly that is half a pill, and half a pill is good for half a fever. There is room in the jar for a whole one.'],
    parts: [{ is: 'give', gives: [[{ itemId: 'minor_healing_pill', qty: 2 }], [{ itemId: 'calm_qi_pill', qty: 1 }], [{ itemId: 'qi_gathering_pill', qty: 3 }]] }],
    end: 'They go in with a proper rattle. All along the bench people look at their hats.',
  },
  {
    id: `${PILL}Sick.night`, title: 'Somebody in the chair', land: 'emberWastes', when: { hours: [20, 24] }, sub: 'Healer Xi Rong',
    asks: ['“He will be better or worse by the morning,” says Healer Xi Rong, “and there is nothing in a jar for either. What helps is somebody in the chair. I have thirty beds, and I am one person.”'],
    parts: [
      { is: 'marks', holding: 'lamp', marks: [{ id: 'chair', says: 'You put the lamp where he can see it, and yourself next to it.' }] },
      { is: 'choose', says: 'Long after midnight he opens his eyes and looks at you, and his whole face is glad. “Ah Shun,” he says. “You came. I thought that you were still angry about the boat.”', options: [
        { id: 'brother', label: '“I was never angry about the boat.”', says: 'He holds on to your sleeve. He tells you about a river, and a hole that he should have mentioned, and he laughs, and it turns into sleep. In the morning the fever is gone, and so is the sleeve, more or less.' },
        { id: 'self', label: 'Tell him who you are', says: '“Oh,” he says. He thinks about it. “It was good of you to sit there, though, if you did not have to.” He asks you to tell him something dull. You do. By morning you are both asleep, and only one of you has a fever, and it is hardly one.' },
        { id: 'ask', label: '“What about the boat?”', says: 'It takes him until dawn. There was a hole in it, and he knew, and he did not say. When he has said it he is quite cool, and very hungry. “I shall have to tell him,” he says, to you, whoever you are.' },
      ] },
    ],
  },
  {
    id: `${PILL}Outer.pepper`, title: 'Nothing hot, nothing sour', land: 'emberWastes', when: { hours: [20, 24] }, sub: 'Zhou Dabao, whispering', keep: 'one dried pepper', use: { is: 'show', to: `${PILL}Outer.ning`, says: 'He takes it by the stalk. He smells it, and his eyes fill. “Did they fry it in the oil first,” he says, “or after?” You tell him. He nods for a long time. “It is a start,” he says.' },
    asks: ['There is a pot. It is under a cloth, behind the inn, and there are peppers in it, and garlic, and pork. It has to get to the roof of Dormitory Three. “You are not on the list of people whose tongues matter,” says Zhou Dabao. “No offence.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'pot', marks: [
      at('inn', 'The host of the inn is looking at the sky with great attention. The pot is behind him.'),
      at('yard', 'Across the kitchen yard, on the dark side. The great chef is at his window. You hear him breathe in.'),
      at('hall', 'Past the lecture hall. Someone in there is explaining that the tongue is a temple.'),
      at('roof', 'Two dozen people are sitting on the tiles in a ring, with a spoon each, not speaking.'),
    ], spoilt: { seen: 'A lantern. You explain that it is a poultice. The prefect lifts the cloth, turns red, and says that he will count to a hundred with his eyes shut. The pot goes back to the inn.' } }],
    end: 'Nobody says a word until it is empty. They are all crying. “It is horrible,” says Zhou Dabao, with great joy. “It hurts.”',
  },
  {
    id: `${PILL}Furnaces.chalk`, title: 'Between one and four', land: 'emberWastes', when: { hours: [22, 24] }, sub: 'Big Tao, stoker', keep: 'a stump of chalk, from a wall', use: { is: 'shelf', line: 'A stump of chalk. Now and then there is a word on the wall above it that you did not write. It is usually about supplies.' },
    asks: ['The boy who does the hours between is ill. “One to four,” says Big Tao. “You feed it when it growls, and leave it alone when it hums. And if you see chalk on the wall, that is private. But you may answer.”'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'shovel', marks: [at('growl', 'It growls. Three shovels, and it goes back to humming.'), { id: 'hum', after: 60, says: 'It hums. You find out how long an hour is when there is only one thing in it.' }, { id: 'gate', after: 40, says: 'There are steps in the yard, uneven ones. The other stoker is early.' }] },
      { is: 'choose', says: 'The last thing on the wall, in Big Tao’s hand, is: “SHOVEL.” There is a stump of chalk on the ledge.', options: [
        { id: 'hook', label: 'Write: “He is right, you know.”', says: 'A small man with a red scarf reads it. He looks at the shovel, on the floor. He sighs, and hangs it on the hook, and stands back from it as if from a painting.' },
        { id: 'floor', label: 'Write: “Take the hook down.”', says: 'A small man with a red scarf reads it, and laughs until he has to sit. By evening the hook is on the floor, and the shovel hangs on a nail beside where it was. Neither of them will say who did that.' },
        { id: 'noodles', label: 'Write: “You two should have supper.”', says: 'A small man with a red scarf reads it and goes redder than the scarf. “What would we talk about?” he says. But he copies the word “supper” out underneath, with a question mark.' },
      ] },
    ],
  },
  {
    id: `${PILL}Furnaces.warm`, title: 'House Six is warm', land: 'emberWastes', sub: 'Furnace House Six',
    asks: ['Nobody has lit it since the long drought. There are three stories about it, and in two of them the furnace is unhappy. The key hangs next to the door, on a red string, where anybody could take it. Nobody has.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [
        at('mouth', 'The mouth of the furnace is cold and black. There is a mouse in it, who is not worried.'),
        at('bellows', 'Dust on the bellows, thick as felt. But there is a path in the dust on the floor, and it is quite a busy one.'),
        at('back', 'Behind the furnace the bricks are too hot to lean on. The heat comes up from below, where there is nothing on the plan.'),
        at('ledge', 'On the ledge stand seven lunch boxes in a row, each with a name on it, steaming gently.'),
      ] },
      { is: 'choose', says: 'They are the ash women’s. The door opens, and there stands Auntie Hong with her spoon. Neither of you says anything for a while.', options: [
        { id: 'tell', label: '“The elders ought to know about this.”', says: '“Elder Gao Bai has the blue box,” she says. You look. There is a blue box. “He says that the heat must come from the vault, under the hill, and that he has not noticed it.”' },
        { id: 'quiet', label: '“I was looking for a mouse.”', says: '“He is called Six,” she says. She sits down, moves up, and opens a box. There is a dumpling in it that is over. Outside, a class of disciples runs past the door.' },
        { id: 'story', label: '“You should have a fourth story.”', says: 'Auntie Hong thinks about it as she eats. By evening the whole yard knows that a bride walks in House Six, and that at noon, only at noon, she is hungry. Nobody will come near the place for years.' },
      ] },
    ],
  },
  {
    id: `${PILL}Terrace.read`, title: 'What the bed would like to hear', land: 'emberWastes', again: true, when: { hours: [4, 9] }, gives: { skill: 'farming' }, sub: 'Su Heban, grower',
    asks: ['“I have got a throat,” says Su Heban, and hands you four books. “Look at them first. They cannot say what they want, but they are quite clear about it.”'],
    parts: [{ is: 'guess', tries: 2, wrong: 'You read a page. Nothing moves, in a pointed way. “They have had that,” says Su Heban.', among: [
      { id: 'almanac', label: 'The almanac: rain and frost', tell: 'All the leaves are turned up like hands, and every one of them is turned to the sky.' },
      { id: 'divorce', label: 'The divorce, second volume', tell: 'The two rows nearest the stool are leaning in, so far that the ones behind have had to climb on them.' },
      { id: 'lullaby', label: 'The book of cradle songs', tell: 'It is broad day, and they are still shut. One opens a little, looks at the light, and thinks better of it.' },
      { id: 'cook', label: 'The cookery book', tell: 'The soil is pale, and there are cracks in it. Something under there makes a very small noise, like a stomach.' },
    ] }],
    end: 'You read until the sun is over the wall. Halfway down page two there is a sort of rustle, and the entire bed has settled itself.',
    later: { asks: ['The four books are on the stool. “It is a different bed today,” says Su Heban. “Have a look at them, and then read.”'], ends: ['You read until the sun is over the wall. Somebody has stopped on the path with a barrow, and only goes on when you turn the page.', 'They settle by the third line. Su Heban reads on over your shoulder, moving his lips.', 'There is a pressed leaf between two of the pages. The bed goes very quiet, and you turn over quickly.'] },
  },
  {
    id: `${PILL}Terrace.racks`, title: 'Before the ash comes down', land: 'emberWastes', when: { sky: ['ash'] }, sub: 'Ye Caiwei, at the drying racks', keep: 'a rubbing from under a drying rack', use: { is: 'show', to: `${PILL}Elders.kong`, says: 'She knows it before it is unrolled. “I was seventeen,” she says. “I had a nail and an hour. The next day there was that leaf under it. She was only a girl from the third furnace, then. I thought: who does she think she is?” She smooths the corner flat. “It worked, you know. It worked very well.”' },
    asks: ['“ASH!” shouts Ye Caiwei. There are eight racks of leaves, three days dry, and a grey edge is coming over the hill like a blind being pulled down. She has the cloths. She has two hands.'],
    parts: [
      { is: 'marks', within: 60, holding: 'cloth', marks: marks('rack1', 'rack2', 'rack3', 'rack4', 'rack5', 'rack6', 'rack7', 'rack8') },
      { is: 'marks', inOrder: true, says: 'It comes down like flour. The nearest cover is under the fifth rack, and there is room for one, lying down.', marks: [{ id: 'under', says: 'It is dry, and it smells of hay. There is writing on the wood, a hand above your nose. Someone lay here before you, with a nail.' }] },
    ],
    end: 'You take a rubbing with a leaf and some soot. When you crawl out the valley is grey, with eight green squares in it.',
  },
  {
    id: `${PILL}Testing.unknown`, title: 'It came without a label', land: 'emberWastes', when: { sect: 'hundredPills', sectRank: 2 }, pay: { stones: 15 }, sub: 'Tester Ji An', keep: 'a green pill in a twist of paper, for hiccups', use: { is: 'shelf', line: 'One green pill in a twist of paper. Nobody in this house has had hiccups since. They have looked at it, and it has looked at them.' },
    asks: ['It is green, and it was in the pocket of a coat. There are five things to do with an unknown pill. Everybody knows all five. The brass plates by the door are of people who had them in another order.'],
    parts: [{
      is: 'solve', says: '“Use your eyes before anything: Elder Ma did not, and it was a button. A needle must go in dry, so it comes before water. Nothing goes near a flame until water has had its say. That was Elder Sun, and that was the old roof. And your tongue is the last of your friends.”',
      turns: [{ id: 'burn', label: 'Burn a crumb of it' }, { id: 'tongue', label: 'Touch it with your tongue' }, { id: 'look', label: 'Look at it' }, { id: 'water', label: 'Put a crumb in water' }, { id: 'needle', label: 'Prick it with silver' }],
      right: ['look', 'needle', 'water', 'burn', 'tongue'], wrong: 'She catches your wrist. “There is a gap on that wall,” she says, “just about your size. Again.”',
    }],
    end: 'You wait. She has a hand on the bell and her eyes on your face. Nothing happens. It goes on not happening. You had the hiccups when you came in. You have not got them now.',
  },
  {
    id: `${PILL}Testing.hour`, title: 'Until it wears off', land: 'emberWastes', when: { hours: [10, 16] }, sub: 'Tester Mu Lian',
    asks: ['The slate says: TRUTH, STRONG. DO NOT ASK HIM ABOUT YOUR HAT. He sits at the far end of the bench with his hands between his knees. “You could keep me company,” he says. “I should like that very much. That was true. You see how it is.”'],
    parts: [{ is: 'choose', options: [
      { id: 'me', label: '“What do you think of me?”', says: 'He bites his lip, and it gets out all the same. “You stopped,” he says. “Everybody else read the slate and walked faster. I think that you are nosy, and that it is the best kind of nosy.” He shuts his eyes. “And your left boot squeaks.”' },
      { id: 'work', label: '“Why do you do this work?”', says: '“Because I am afraid of nearly everything,” he says, “and here it comes one at a time, with a number on it.” He looks at that for a while. “I did not know that,” he says. “I shall have to tell my wife, while it lasts.”' },
      { id: 'none', label: 'Ask him nothing', says: 'You talk about the weather, and you do all of the talking. Late in the afternoon he sits up. “Good evening,” he says. “What a very nice hat.” And then: “I am so sorry. That one just came by itself. Oh, how lovely.”' },
    ] }],
  },
  {
    id: `${PILL}Elders.bottles`, title: 'The evening of the small bottles', land: 'emberWastes', when: { hours: [17, 22], every: { days: 10, on: 4 } }, sub: 'Mother Kong',
    asks: ['Every tenth evening the two hundred and twelve are taken down, washed, and put back, and each name is said once. There is no music. Whoever is passing may do three.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'cloth', says: 'Take down three, one at a time.', marks: [
      { id: 'first', says: '“Hai Yufen.” It was the right pill, and the wrong person. They had the same cough and the same surname.' },
      { id: 'second', after: 8, says: '“Lao Gui, porter.” It was the right pill, and he took all six, because he wanted to be back at work for the new month.' },
      { id: 'third', after: 8, says: '“A child. The mother did not say.” The pill in this one is so small that it does not rattle. Mother Kong has put cotton round it.' },
    ] }],
    end: 'You put the third one back yourself. At the end of the shelf stands the empty one. Mother Kong washes that as well. “It is the one I do most carefully,” she says.',
  },
  {
    id: `${PILL}Vault.report`, title: 'It has never gone out', land: 'emberWastes', when: { sect: 'hundredPills', sectRank: 4 }, gives: { insight: 'fire' }, sub: 'Keeper Fu, at the flame vault',
    asks: ['“It has burnt by itself since before there were people,” says Keeper Fu. “No wood, no wind. The whole valley knows that. Pull the gate to behind you, would you? You are an elder now. You had better know the other thing as well. Sit where I sit.”'],
    parts: [
      { is: 'marks', inOrder: true, marks: [{ id: 'sit', says: 'It is as tall as a person, and it hums. You are roasted on one side and cold on the other. Keeper Fu is not looking at the flame. He is looking at you, to see how you will take it.' }, { id: 'lean', after: 90, says: 'It leans. It is as high as a candle. Then it is dark. The hill breathes out. “It does that,” says his voice. “There is a flint under the seat.”' }] },
      { is: 'choose', says: 'There are two, one in a grey rag and one in a red. You strike the grey one, and it is back. “Ninety years,” says Keeper Fu. “She must never know. It would break her heart.”', options: [
        { id: 'write', label: '“There are two flints.”', says: 'He gets down on his knees and looks. He unwraps the red one. It is worn down to a stump. “She always says that it has burnt so nicely,” he says. He wraps it up again, and puts it back exactly as it lay.' },
        { id: 'leave', label: 'Say nothing about the red one', says: '“She sleeps so well,” he says. “That is because she does not know.” He puts the grey one back. Behind the wall somebody, who had been sitting up, lies down again.' },
      ] },
    ],
  },
  // ==== Myriad Beast Mountain
  {
    id: `${BEAST}Gate.look`, title: 'Be looked at', land: 'venomJungle', sub: 'Auntie, the python at the gate',
    asks: ['“She has to have a look at you,” says Shao Dagu. “Stand there. Do not smile. She has seen teeth.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'stand', says: 'Something the weight of a rowing boat comes round behind your knees.' }, { id: 'still', after: 25, says: 'It goes round once. It is cool, and dry, and it is breathing. Your left foot has gone to sleep, and nobody but you will ever know how much you mind.' }], spoilt: { moved: 'You moved. She lets go at once, as one drops a cup that has turned out to be dirty. “From the beginning,” says Shao Dagu.' } }],
    end: 'She lies down again across the gate with a sound like a sack of rice. She does not like you. But she does it in a general way now, as she does the others.',
  },
  {
    id: `${BEAST}Gate.dayoff`, title: 'Where she goes on her day off', land: 'venomJungle', when: { done: [`${BEAST}Gate.look`], hours: [11, 15] }, sub: 'Shao Dagu, at the gate',
    asks: ['Now and then, just before noon, there is no python at the gate. “I have never followed her,” says Shao Dagu. “It would be rude, and I would have to report it. You do not have to report anything.”'],
    parts: [
      { is: 'marks', inOrder: true, marks: [
        at('root', 'The trough in the dust goes over a root and behind the core market. She has taken the shady side.'),
        at('fence', 'She has gone under a fence. A plank has been taken out for her, and hung on two nails, so that it can be put back.'),
        at('kitchen', 'It is the yard behind the guards’ kitchen. There is washing, and a row of mats, and it is very quiet.'),
      ] },
      { is: 'choose', says: 'Nine small children are asleep in a heap, and she is lying round the heap, twice. One has a fist round the end of her tail. Her eye opens, and it finds you.', options: [
        { id: 'back', label: 'Walk away backwards', says: 'The eye follows you as far as the fence. You hang the plank back on its nails. Behind you somebody very small says “Auntie, you are squashing,” and there is a heavy, careful sound.' },
        { id: 'bow', label: 'Bow', says: 'She considers it. Then the tip of the tail, the end without a child on it, goes up a hand’s breadth and down again. You have been saluted, and must never mention it.' },
      ] },
    ],
  },
  {
    id: `${BEAST}Camp.under`, title: 'Supper for the ones downstairs', land: 'venomJungle', again: true, when: { hours: [17, 21] }, pay: { itemId: 'beast_feed' }, sub: 'Cook Meng Tu',
    asks: ['There are five buckets, and five huts with something living under them. “If one of them sees another one eat, there is a row,” says Cook Meng Tu, “and then the floor goes. So it is all in the order.”'],
    parts: [{
      is: 'solve', says: '“The boar goes first, or he comes up to ask. The badger will not touch his if there has been a lizard at supper before him. The otters take whatever they see, so everybody with manners has to be done by the time they come. And you do hut five in the dark, when you cannot see it, and say good night.”',
      turns: [{ id: 'otters', label: 'The otters, under three' }, { id: 'lizard', label: 'The lizard, under four' }, { id: 'five', label: 'Hut five' }, { id: 'boar', label: 'The boar, under one' }, { id: 'badger', label: 'The badger, under two' }],
      right: ['boar', 'badger', 'lizard', 'otters', 'five'], wrong: 'There is a scream, a splash, and a sort of drumming. A disciple comes down through the floor. “Take the buckets back,” says the cook.',
    }],
    end: 'You set down the last one and say good night. After a time something says it back, nearly right.',
    later: { asks: ['The buckets are standing ready. “Same five, same order,” says Cook Meng Tu. “They have been sitting there with their mouths open since noon.”'], ends: ['You say good night at hut five. “Good,” it says. It is still working on the rest.', 'The otters have taken your left glove as well. You see it go by, twice.', 'There is no row. The floor over the badger is scratched three times, from below. Cook Meng Tu says that it means thank you, or more.'] },
  },
  {
    id: `${BEAST}Camp.sorry`, title: 'How to say sorry to a boar', land: 'venomJungle', sub: 'Lei Xiaohu, in hut one',
    asks: ['“I told him that I was sorry,” says Lei Xiaohu. “I shouted it, from up here.” It has to be said in boar, says the cook, and nobody speaks that. But one can do it with one’s knees, and somebody has to show the boy.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'apple', marks: [
      at('far', 'Here he can see you. You stop. You look at a tree. It is important that you find the tree interesting.'),
      { id: 'sit', after: 10, says: 'You sit down in the mud, so as to be lower than he is. Nobody lower than a boar has ever trodden on one.' },
      { id: 'apple', after: 10, says: 'The apple goes on the ground, halfway, and you look away from it as if somebody had dropped it there years ago.' },
      { id: 'up', after: 10, says: 'There is a crunch. Now one gets up, slowly, and one goes first. It lets him think that he has won. He has, so it is only polite.' },
    ], spoilt: { ran: 'You ran. He has to run after you then, it is not personal. Lei Xiaohu pulls you up the ladder by the collar.' } }],
    end: 'Lei Xiaohu does it after you, with an apple of his own, and his eyes shut. He is down there for an hour. When he comes back up there is mud on his shoulder, in the shape of a snout.',
  },
  {
    id: `${BEAST}Kennels.plum`, title: 'On the list', land: 'venomJungle', when: { hours: [6, 18] }, sub: 'Granny Mu Sui',
    asks: ['“People laugh,” says Granny Mu Sui, “so I say that it is on the list. It is on the list. What I should like to know, before I hand it on, is who Plum was.”'],
    parts: [
      { is: 'marks', inOrder: true, says: 'The lists are in the loft of the feed store, the newest at the front.', marks: [
        at('new', 'This year’s: “End pen. Plum. Straw, water, melon.” It is copied from last year’s, down to the blot.'),
        at('old', 'Seventy years back, on brown paper: “End pen. Plum. Straw, water, melon. (Is she?)” Beside it, in another hand: “It is on the list.”'),
        at('sack', 'The oldest is on the back of a sack. “Plum. Tortoise. Has gone for a walk. Keep it nice for her. Back presently.”'),
      ] },
      { is: 'choose', says: 'It is dated. That was two hundred and six years ago. Granny Mu Sui is waiting at the foot of the ladder with her bucket.', options: [
        { id: 'read', label: 'Read it out to her', says: 'She listens to the end. “Presently,” she says. She puts down the bucket, sits on it, and does a sum on her fingers. “Then we are not even late,” she says.' },
        { id: 'list', label: '“It says to keep it nice.”', says: '“Well, then,” she says. She is pleased, and she does not ask who wrote it. The next time you pass, there are flowers on the gate, and she is teaching a girl of twelve how to choose a melon.' },
      ] },
    ],
  },
  {
    id: `${BEAST}Kennels.supper`, title: 'She will not eat it', land: 'venomJungle', again: true, when: { hours: [6, 20] }, gives: { skill: 'beastTaming' }, sub: 'Fang Lai, keeper of the hounds',
    asks: ['A young hound sits behind a full bowl with her back to it. “It is a good supper,” says Fang Lai. “I had some. She wants to tell me something, and I am only too fond of her to listen properly.” Now she has the bowl between her teeth. “Go with her,” he says. “But behind her. If anybody goes ahead, she sits down.”'],
    parts: [{ is: 'marks', inOrder: true, says: 'Go where she goes, and stay behind her.', marks: [
      at('gate', 'She waits until you have the gate open. She has not spilt any.'),
      at('lofts', 'Past the pigeons. All of them stop talking. She does not look up.'),
      at('pen', 'She goes round by the end pen, and wags her tail at it, twice. There is nobody in it.'),
      at('straw', 'Behind the last kennel lies an old hound who cannot get up so well. She puts the bowl down in front of him.'),
    ], spoilt: { ahead: 'You went first. She puts the bowl down, and sits on your foot, until you have remembered whose walk it is. Back to the gate.' } }],
    end: 'He eats half, and pushes the rest over to her. “But he has had his own,” says Fang Lai. “Two bowls!” The old hound looks at the wall.',
    later: { asks: ['She is sitting behind her full bowl again, and it is you that she is looking at. “She will not go with me,” says Fang Lai. “I talk. Stay behind her.”'], ends: ['He leaves her the half with the liver in it. She pushes it back. It takes them longer to settle it than to eat it.', 'There is a bowl beside him already, licked clean, and it is not hers. Somebody else has had the same idea.', 'They eat out of it from both ends. When they meet in the middle, neither of them looks up.'] },
  },
  {
    id: `${BEAST}Track.twice`, title: 'Something that wants its lunch', land: 'venomJungle', again: true, when: { hours: [7, 18] }, pay: { stones: 6 }, sub: 'Hu Yanzi, at the track',
    asks: ['The beasts need to run, and the riders are all at the doctor’s. “Twice round,” says Hu Yanzi, and gives you a leg up onto something with opinions. “Do not steer. She knows the way. Just stay on top of the idea.”'],
    parts: [{ is: 'marks', inOrder: true, within: 60, holding: 'reins', marks: [at('gate', 'She is off. You are nearly.'), at('bend', 'She takes the bend on two legs, and there are four of them.'), at('ditch', 'There was a ditch.'), at('straight', 'She has seen the feed cart.'), at('gate2', 'That was once.'), at('bend2', 'You lean before she does. An ear turns round to look at you.'), at('ditch2', 'There was a ditch, and you were ready.'), at('post', 'Past the post, past the stand, and as far as the cart.')], spoilt: { thrown: 'You are sitting in the sand. She comes back to see what is keeping you.' } }],
    end: 'She eats. Hu Yanzi shows you two fingers held a little apart. “That much,” she says. “That is how much daylight there was under you. Most people, one could drive a cart through.”',
    later: { asks: ['“Twice round, before she eats the post,” says Hu Yanzi, and holds out her hands for your boot.'], ends: ['She eats. You had your eyes open all the way round, says Hu Yanzi, and that is new.', 'She has eaten her lunch, and somebody else’s, before you are down. Hu Yanzi holds out a cloth. There is ditch on you.', 'She came in ahead of a rider who was really trying. He asks you what you did. You held on.'] },
  },
  {
    id: `${BEAST}Track.walk`, title: 'She must not lie down', land: 'venomJungle', when: { hours: [20, 24] }, gives: { karma: 1 }, sub: 'Doctor Kang Lian, at the beast infirmary', keep: 'a halter with teeth marks in it', use: { is: 'show', to: `${BEAST}Track.yanzi`, says: '“She bit that?” says Hu Yanzi. She holds it against her own arm, where there is a mark of the same shape. “She only does it to people she means to see again,” she says.' },
    asks: ['An old striped ox, as big as a shed, with her belly blown up like a drum. “If she lies down she will roll, and if she rolls she will die,” says Doctor Kang Lian. “So she walks until it passes. I have walked her since yesterday. I have started to see two of her.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'halter', marks: [
      at('lap1', 'Once round. She groans at every step. You find that you are groaning too.'),
      { id: 'lap2', after: 45, says: 'Round. She leans on you. You lean on her. For some time it is hard to say who is taking whom.' },
      { id: 'lap3', after: 45, says: 'Round. Her front knees begin to bend. You say something to her, you never remember what, and they straighten.' },
      { id: 'lap4', after: 45, says: 'Round. The sky is grey. There is a noise, a very long one. She looks round to see who it was.' },
    ], spoilt: { lay: 'She is down. It takes you, the doctor and a rope to get her up again. “From the door,” says the doctor. “Talk to her.”' } }],
    end: 'Doctor Kang Lian puts her ear to the belly. “Soup,” she says. “That is just what one wants.” She pats the ox, thanks the door post, and goes to bed.',
  },
  {
    id: `${BEAST}Jars.listen`, title: 'One of these is about to wake', land: 'venomJungle', when: { realm: 1, hours: [9, 19] }, gives: { insight: 'gu' }, sub: 'Yan Mo, in the first jar hall',
    asks: ['One does not lift the lid. One does not tap. One puts an ear near it, and thinks about nothing in particular, for they hear that too. “Four of them are due,” says Yan Mo, on a slate. “I have to have the right dish out. Which?”'],
    parts: [
      { is: 'marks', marks: marks('jar1', 'jar2', 'jar3', 'jar4') },
      { is: 'guess', tries: 2, says: 'You go back to the one that was different.', wrong: 'He puts out the dish. You both wait. Nothing comes for it. He wipes the slate, very quietly.', among: [
        { id: 'silk', label: 'The silk moth: a mulberry leaf', tell: 'From inside comes the sound of somebody taking off paper gloves, over and over.' },
        { id: 'stone', label: 'The stone beetle: a pinch of salt', tell: 'There is a click. You count to sixty. There is another. It is very sure of itself.' },
        { id: 'gold', label: 'The gold cricket: a drop of wine', tell: 'It is tuning up. One note, a little flat, and again, and then a small cross silence.' },
        { id: 'sleep', label: 'The sleep worm: warm milk', tell: 'You hear nothing whatever. You hear it so well that Yan Mo has to take you by the elbow and stand you up again.' },
      ] },
    ],
    end: 'He sets the dish down, one finger from the jar. You go out backwards, both of you, holding your sleeves so that they do not rustle.',
  },
  {
    id: `${BEAST}Jars.ten`, title: 'Bitten at ten', land: 'venomJungle', when: { hours: [9, 12] }, pay: { itemId: 'plain_antidote' }, sub: 'Teacher Qiu Suhua',
    asks: ['The bell has gone for the lesson. The small green snake bites Teacher Qiu Suhua in the ankle, and goes back into its basket by itself. The class has not turned up. “Oh dear,” she says. “It will have to be you. I shall just sit here and be ignorant.”'],
    parts: [{
      is: 'solve', says: '“I am very frightened and I want to run home. My ankle is swelling, and I have a ring on that toe. Everything I drink is going to come straight up until I am calm. Now, what is first? And there is one thing there that you must not do at all.”',
      turns: [{ id: 'drink', label: 'Give her the antidote' }, { id: 'cut', label: 'Cut the bite and suck it' }, { id: 'sit', label: 'Make her sit still, foot low' }, { id: 'ring', label: 'Take off the ring' }, { id: 'stay', label: 'Sit with her, and count her breath' }],
      right: ['sit', 'ring', 'stay', 'drink'], wrong: '“I am dead,” says Teacher Qiu Suhua, and moves her cushion. “What a pity. Shall we go back a little?”',
    }],
    end: '“And now I am a bit green,” she says, “and I should like a biscuit. That was very nice. The last one wanted to take my leg off.”',
  },
  {
    id: `${BEAST}Trees.window`, title: 'A window, in ten years', land: 'venomJungle', when: { hours: [6, 18] }, sub: 'Fan Shugen, who grows houses',
    keep: 'a piece of string with a green stain', use: { is: 'shelf', line: 'A bit of string that has held a branch. It is a promise, really, and there are ten years on it. Somebody has started to tie knots in it, one for each spring.' },
    asks: ['Two young branches have come out of the wall, side by side. If somebody ties them now, they will grow round and meet, and there will be a window. “I shall not see it,” says Fan Shugen. “So I like to let somebody else say where it looks.”'],
    parts: [{ is: 'choose', options: [
      { id: 'east', label: 'East, for the mornings', says: '“Good for a baby,” he says, “and bad for whoever has been up with it.” He holds the branches, and you tie the knot, and he moves it by the width of a thumb.' },
      { id: 'down', label: 'Down, to see who is on the ladder', says: '“That is what my wife would say,” he says. “She knew every foot in this court.” You tie it low. He goes and stands under it, and looks up, and tries out a face.' },
      { id: 'in', label: 'Into the next tree', says: '“There is nothing to see there but bark,” he says. You tie it anyway. He sits and thinks. “In ten years there will be somebody on the other side,” he says, “who has asked for the same.”' },
    ] }],
  },
  {
    id: `${BEAST}Head.long`, title: 'How long it was', land: 'venomJungle', when: { hours: [9, 20] }, sub: 'Steward Bo Shan',
    asks: ['Ba Tieshan once rode a dragon. Each year at the feast he paces out how long it was, and has the place painted. “It is growing,” says Steward Bo Shan. “If you go backwards, towards the door, you can watch it get younger.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('wall', 'This year’s line is on the far wall, above the gutter. A ladder was brought.'),
      at('well', 'Twenty years ago it ended at the well. Beside the line is painted: “AT LEAST.”'),
      at('pillar', 'Forty years ago it ended at the first pillar. It is a small, neat line, and there is no word next to it.'),
      at('mat', 'By the door is a mat. Under it are the two oldest marks, a stride apart: where a boy stood, and where something put down its chin. The stone has melted there, in the shape of one tooth.'),
    ] }],
    end: 'You put the mat back. “Have you heard,” says his voice, inside, “about the time that I rode a dragon?” “No,” says everybody.',
  },
  {
    id: `${BEAST}Perch.dawn`, title: 'Nothing landed', land: 'venomJungle', when: { hours: [3, 6] }, sub: 'Watcher Gong Bai',
    asks: ['It is a hundred and forty rungs. He gives you the broom to carry, and the watch until sunrise. “One looks up,” he says. “One does not have to think anything. Then one writes down what it was, even if it was not.”'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'broom', marks: [at('nest', 'The first platform. It has been swept. You sweep it.'), at('top', 'The perch itself is one beam, as thick as a horse. Under it is all of the jungle, breathing.'), { id: 'watch', after: 90, says: 'The mist goes pink. Far off, very high, something long turns over in the light, once, the way a sleeper does. It could be a cloud. It goes behind another cloud.' }] },
      { is: 'choose', says: 'He holds out the brush, and does not look at you.', options: [
        { id: 'cloud', label: '“A long cloud. It turned over.”', says: '“Yes,” says Watcher Gong Bai. “There are not many of those.” He waits until it is dry, and goes and sweeps the whole of the perch again, from one end to the other.' },
        { id: 'warm', label: '“Mist, warm the light was good.”', says: 'He reads it twice, and asks what it means. You say that you do not know. “No,” he says. “It is just like that, though.”' },
        { id: 'none', label: '“Nothing landed.”', says: '“Quite right,” he says. “It did not land.” He looks at the place for a long time. “I do like it when people are exact,” he says.' },
      ] },
    ],
  },
  // ==== Heavenly Thunder Monastery
  {
    id: `${THUNDER}Foot.run`, title: 'Nine hundred, before they have eaten', land: 'frostpeak', again: true, when: { hours: [6, 18] }, sub: 'Porter Ma Liang, with a sand glass',
    asks: ['The monks run it before breakfast, one after another, and nobody writes the times down, for that would be pride. Porter Ma Liang writes them down. “I am not a monk,” he says. He turns the glass over.'],
    parts: [{ is: 'marks', inOrder: true, within: 240, marks: [at('gate', 'He has turned it. Go.'), at('first', 'Two hundred. A monk of seventy comes past you, saying his prayers.'), at('bench', 'Four hundred. There is a bench here. It is the cruellest thing on the mountain.'), at('turn', 'Six hundred. There is a bell ringing. It is not one of theirs. It is in your ears.'), at('last', 'Eight hundred, and one can smell the soup.'), at('top', 'Nine hundred. You put both hands on the wall, and look at your boots.')] }],
    end: 'There is no prize. A bowl of water stands on the last step, and it is always full, and nobody has ever seen who fills it.',
    later: { asks: ['Porter Ma Liang has the glass in his hand already. “They have just rung for the second time,” he says. “If you go now, there will be some soup left.” He turns it over.'], ends: ['The bowl of water is on the last step. There is a leaf in it today, and you drink round it.', 'You sit down next to a novice who is being sick. He asks whether you are being sick too. It makes both of you feel better.', 'Far below, a very small Ma Liang is holding up his fingers. You cannot see how many.'] },
  },
  {
    id: `${THUNDER}Foot.brick`, title: 'One each', land: 'frostpeak', sub: 'The heap at the foot of the stair',
    asks: ['They are plain grey bricks, and each is a little heavier than one would like. One may scratch something on it. Then it is carried up, and one decides where it goes, and that is the whole of the architecture.'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'brick', marks: [at('first', 'It is a brick.'), at('bench', 'It is a good deal more of a brick than it was.'), at('top', 'You have changed hands thirty times, and you know its corners by name.')], spoilt: { dropped: 'It goes past a line of pilgrims, and each of them says “brick” to the next. There are more at the bottom.' } },
      { is: 'choose', says: 'A lay brother with a trowel is waiting. “Where?” he says.', options: [
        { id: 'bath', label: 'In the wall of the bath house', says: '“Good and warm,” he says. He butters it, sets it, and knocks it twice with the handle. It is next to one that has a fish on it.' },
        { id: 'bell', label: 'In the footing of a bell frame', says: '“Then it will hear everything,” he says. He sets it low down, and lays your palm on it until the noon bell goes. It comes up through your arm like a word.' },
        { id: 'heap', label: 'Back on the heap, for somebody weaker', says: 'He looks at you, and he does not laugh. He has a special place for those, on the last landing but one. An old man is leaning there. He picks it up, and carries it the last hundred steps, and cannot stop smiling.' },
      ] },
    ],
  },
  {
    id: `${THUNDER}Foot.down`, title: 'Down is worse', land: 'frostpeak', when: { done: [`${THUNDER}Foot.run`], hours: [8, 17] }, pay: { stones: 15 }, sub: 'Porter Ma Liang', keep: 'a knitted knee warmer, one', use: { is: 'show', to: `${THUNDER}Foot.maliang`, says: '“She gave you one?” says Ma Liang. He pulls up his trouser leg. He has the other one of the pair. “She does that,” he says. “So that we have to talk to each other.”' },
    asks: ['“She got up by herself,” says Porter Ma Liang. “Eighty-one years old, took her three days. Now she has looked down.” There is a chair with straps, and it goes on your back, and Grandma Bian goes in the chair, facing the view.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'chair', marks: [
      at('last', '“You are not breathing properly,” says a voice behind your head. “In through the nose.”'),
      at('turn', '“That is where I sat on my bread. Slower. I want to look at it from above.”'),
      at('bench', '“My husband came up here to ask for sons. We had five girls. I went to say thank you.”'),
      at('first', 'She has stopped talking. You think that she is asleep. “I am not asleep,” she says. “I am enjoying it.”'),
      at('gate', '“Set me down facing it,” she says. She looks up all nine hundred. “Huh,” she says to it.'),
    ], spoilt: { jolted: '“That was my tooth,” says the voice. You go back up to the landing, because she says so, and do that bit again.' } }],
    end: 'She pays Ma Liang, and argues about it. Then she feels about in her bag, and gives you something that is not money.',
  },
  {
    id: `${THUNDER}Cells.day`, title: 'A day kept by the bell', land: 'frostpeak', when: { hours: [4, 6] }, sub: 'Novice Dengdeng',
    asks: ['“You do what it says, all day,” whispers Novice Dengdeng. “When it goes, you stop. Even if you are in the middle. Specially if you are in the middle.” He looks at you hopefully. It is his fifth day, and he has not done a whole one yet.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'yard', hours: [4, 8], says: 'The first bell. You sweep, side by side. He is halfway along a flagstone when it goes again. He puts the broom down as if it had bitten him.' },
      { id: 'table', hours: [7, 12], says: 'Rice, and no talking. When it goes there is one spoonful left in each bowl. The whole room looks at its spoonful, and gets up.' },
      { id: 'hall', hours: [12, 17], says: 'You were both nearly asleep. You were both in the middle of being nearly asleep.' },
      { id: 'steps', hours: [17, 21], says: 'The evening bell. He had begun to say something about his sister. He shuts his mouth. After a while you see that he is not sad. It will keep until tomorrow.' },
    ] }],
    end: 'Nothing got finished today, and all of it is in its place. He falls asleep in the middle of taking off a sock.',
  },
  {
    id: `${THUNDER}Cells.quiet`, title: 'The end cell on the left', land: 'frostpeak', when: { hours: [6, 18] }, sub: 'Brother Pao, with a bowl',
    asks: ['“Set it on the sill, knock, and go,” says Brother Pao. “Or sit a while. He likes to hear somebody there. I cannot do it. I start to apologise.”'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'bowl', marks: [{ id: 'sill', says: 'You knock. The little hatch opens, the bowl goes in, and the hatch stays open.' }, { id: 'sit', after: 40, says: 'You hear him eat. You hear him stop. You hear, quite clearly, somebody consider.' }] },
      { is: 'choose', options: [
        { id: 'tell', label: 'Tell him something that happened to you', says: 'You tell him the one that you do not usually tell. When you have done, it is quiet for a long time. Then there comes a knock on the inside of the door, low down, where you are. It is a very good knock. You feel that you have been answered in full.' },
        { id: 'soup', label: '“It is good soup today.”', says: 'You hear him draw breath. All along the row the other hatches stop closing. Then he lets it out again, and one finger taps the side of the bowl: once, on the near side. By supper there are three schools of thought about it.' },
        { id: 'sit', label: 'Say nothing either', says: 'So there are two of you. On the other side of the door he shifts his feet, and so do you. When the bell goes, the bowl comes out. In the bottom he has left you one dumpling.' },
      ] },
    ],
  },
  {
    id: `${THUNDER}Iron.stones`, title: 'Good Morning, and the others', land: 'frostpeak', again: true, when: { hours: [6, 18] }, gives: { body: true }, sub: 'Brother Cangshi',
    asks: ['Five stones with handles stand along the wall, from one that a child could lift to one that only Elder Mo Gang ever has. He gave them their names. One goes down the row until one meets the one that says no, and one thanks it.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('morning', 'Good Morning. It comes up with hardly a word.'),
      { id: 'breakfast', after: 8, says: 'Breakfast. You feel it, but in a friendly way.' },
      { id: 'uncle', after: 8, says: 'My Wife’s Uncle. It is not that he is heavy. It is that he will not help.' },
      { id: 'notyet', after: 10, says: 'Not Yet. You get it as high as your knee. There is a moment in which both of you think about it. You set it down.' },
      { id: 'thanks', after: 5, says: 'The last has no name. You bow to it, and it stays where it is, which is what it is for.' },
    ], spoilt: { dropped: 'It is on the floor, and it was nearly on your foot. “Put it down,” says Brother Cangshi. “Never let it put itself down. It gets into the habit.”' } }],
    end: 'You go to pick up your coat, and it flies over your shoulder and hits the wall.',
    later: { asks: ['“They are waiting,” says Brother Cangshi. “Down the row, until one of them says no. And thank it.”'], ends: ['On your way out you shut the gate behind you, and have to go back and hang it up again.', 'Brother Cangshi gives you a cup of tea, and most of it goes over your shoulder.', 'Your arms go up by themselves for a time afterwards. Brother Cangshi says to let them, and holds his up as well.'] },
  },
  {
    id: `${THUNDER}Iron.hit`, title: 'Would you be so kind?', land: 'frostpeak', when: { sect: 'heavenlyThunder', sectRank: 1 }, gives: { art: 'bronzeSkin' }, sub: 'Brother Tieniu',
    asks: ['“Everybody thinks that it is about being hard,” says Brother Tieniu. “A pot is hard.” He takes off his shirt, in the snow, and folds it. “You do me, and then I do you. Listen for when.”'],
    parts: [
      {
        is: 'solve', says: '“Breathe in, and be a big room. When you see the fist, let half of it go, and shut the door. Then let it land. And when it has landed, say thank you, and breathe the rest out, or it stays in there all day.”',
        turns: [{ id: 'land', label: 'Let it land' }, { id: 'in', label: 'Breathe in' }, { id: 'out', label: 'Breathe out the rest' }, { id: 'half', label: 'Let half of it go, and close' }], right: ['in', 'half', 'land', 'out'], wrong: 'You sit down in the snow with a sort of hoot. “That was the air,” he says. “It was in the wrong place. May I help you up?”',
      },
      { is: 'marks', nextDay: true, inOrder: true, says: 'In the morning it is your turn. Three of them have come to be of use.', marks: [at('one', 'The first one knocks on you as on a door. Nobody is hurt, and somebody is at home.'), { id: 'two', after: 8, says: 'You see the second one coming. It arrives. It goes out through your heels, into the mountain, which has had worse.' }, { id: 'three', after: 8, says: 'The third looks at his hand.' }] },
    ],
    end: '“There,” says Brother Tieniu, and he is so pleased that he hugs you, and that hurts more than all three.',
  },
  {
    id: `${THUNDER}Bells.spoon`, title: 'What goes into a bell', land: 'frostpeak', sub: 'Mistress Jin Zhongmei, bell founder',
    asks: ['She pours tonight. “The big bell in the temple has a cooking pot in it, and a sword, and a set of false teeth,” says Mistress Jin Zhongmei. “If it is only bronze, it only sounds like bronze. Have you got something you can spare? It has to have been a thing.”'],
    parts: [{ is: 'give', gives: [[{ itemId: 'iron_knuckles', qty: 1 }], [{ itemId: 'copper_ore', qty: 6 }], [{ itemId: 'iron_parts', qty: 2 }], [{ itemId: 'iron_ore', qty: 6 }]] }],
    end: 'It goes in without a splash. For a breath there is a small green flame, and then it is all one colour. “It has to cool,” she says. “When it is out of the clay, come and listen for yourself.”',
  },
  {
    id: `${THUNDER}Bells.flat`, title: 'Fifty-nine, and Brother Ping', land: 'frostpeak', when: { hours: [6, 19] }, sub: 'Brother Yinhe, who leads the chant',
    asks: ['Brother Ping sings flat. He does it with his whole heart, and until last month he did not know. Then somebody told him. He has asked for lessons. “He has practised,” says Brother Yinhe. “This morning he was perfect. It was like a very good door. Nobody wept. What am I to say to him?”'],
    parts: [{ is: 'choose', options: [
      { id: 'truth', label: '“Tell him that he is why they come.”', says: 'Brother Ping turns white. “On purpose?” he says. “You want me to do it on purpose?” For a week he cannot sing at all. Then he forgets himself in the middle of the fourth line, and a mule driver at the back sits down and covers his face.' },
      { id: 'teach', label: '“Let him sing it right.”', says: 'He sings it right, and is so happy that it goes sharp. It is a different sort of wrong. Brother Yinhe stands there with his hand in the air. Along the row people move over, to make room for it.' },
      { id: 'cold', label: '“Put him by the draughty door.”', says: 'By evening he has a cold, and it is all the way down again. Brother Yinhe is ashamed of himself, and brings him honey, and then takes most of it back.' },
    ] }],
  },
  {
    id: `${THUNDER}Garden.rake`, title: 'While it lies still', land: 'frostpeak', when: { sky: ['snow'], hours: [7, 18] }, sub: 'Brother Mingxue',
    asks: ['It has snowed on the garden, and it is going to snow again. “So there is a little while,” says Brother Mingxue. He gives you the rake that he likes. “Walk backwards. Whatever you have done is always in front of you, then, and you can see it.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'rake', marks: [
      at('gate', 'Backwards from the gate. The first line is crooked. The second has to be crooked too, or the first will look like a mistake.'),
      { id: 'tall', after: 12, says: 'Round the tall rock. It has been a bother in every line that anybody ever drew here, and it is what they look at.' },
      { id: 'low', after: 12, says: 'Round the low one. There are two flakes on your sleeve.' },
      { id: 'step', after: 12, says: 'You step up onto the porch, and there is nothing left to stand on but wood.' },
    ], spoilt: { trod: 'That is a boot, and it is in the middle. “It is a very clear one,” says Brother Mingxue. He smooths it all flat, from the gate.' } }],
    end: 'It is finished. You both look. Then the first flake comes down on the best line of all, and the second, and Brother Mingxue takes the rake from you and hangs it up. “Now it is somebody else’s turn,” he says.',
  },
  {
    id: `${THUNDER}Abbot.soles`, title: 'Whose were these?', land: 'frostpeak', when: { hours: [6, 20] }, pay: { itemId: 'twisted_rope' }, sub: 'Novice Zhu Bingwen, who was a judge',
    asks: ['The wind has been through the porch, and five pairs of sandals are lying in the snow. They have no names in them. They have to stand in the order in which people will leave the hall, or five holy men will come out and hop.'],
    parts: [{
      is: 'solve', says: '“She who rings has to go first, and she always stands on tiptoe. Next is the cook: soup does not stir itself. Then whoever has been out in the garden since dawn. Elder Mo Gang goes fourth, and stone cracks where he walks. The abbot comes last. He is up at night, going round the cells on the sides of his feet, so as not to wake the small ones.”',
      turns: [{ id: 'edge', label: 'Worn through along the outer edge' }, { id: 'crack', label: 'Cracked right across, like a plate' }, { id: 'toe', label: 'Worn at the toe, and nowhere else' }, { id: 'wet', label: 'Wet through, with a pine needle' }, { id: 'broth', label: 'A spot of broth on the strap' }],
      right: ['toe', 'broth', 'wet', 'crack', 'edge'], wrong: 'He holds one up to the light, sole towards you. “Does the witness wish to think again?” he says.',
    }],
    end: 'The door opens, and five people walk straight into their shoes, one after another, without looking down. They never know. “That,” says Novice Zhu, “is what I always wanted a court to be.”',
  },
  {
    id: `${THUNDER}Rods.chains`, title: 'Before it has made up its mind', land: 'frostpeak', when: { sect: 'heavenlyThunder', sectRank: 3 }, gives: { insight: 'lightning' }, sub: 'Brother Chen Mo, on the rod terrace',
    asks: ['Nine rods, nine chains, nine rings in the rock. If they are all made fast, it goes into the ground. If one is loose, it goes into whoever is nearest, and that has been Brother Chen Mo. “They have started to hum,” he says. “It is deciding. You have about as long as a cup of tea.”'],
    parts: [{ is: 'marks', within: 75, marks: marks('chain1', 'chain2', 'chain3', 'chain4', 'chain5', 'chain6', 'chain7', 'chain8', 'chain9'), spoilt: { stung: 'It was only a small one, blue, from the ring to your elbow. You are sitting down, and you know the taste of a nail. “It was not cross,” says Brother Chen Mo. “It was only looking.”' } }],
    end: 'You are under the roof. Everything is white, and there is no sound, and then there is nothing but sound. And you saw it: it did not come down. For a blink, all nine went up to meet it.',
  },
  // ==== Nine Star Formation Pavilion
  {
    id: `${STAR}Gate.which`, title: 'The one with other grass', land: 'soulValley', sub: 'Four gates in a field',
    asks: ['Four gates stand in a row, and from the front they are one gate. “It is a different one every day,” says Envoy He Rulin. “I have proved that. I have proved it a thousand times.” One may put one’s head through, without going in.'],
    parts: [{ is: 'guess', tries: 2, wrong: 'You come out into the field, behind the gate. The envoy waves to you. He has brought you a cup of tea.', among: [
      { id: 'one', label: 'The first gate', tell: 'Through three of them you can see the envoy’s bean patch, from behind. You go along the row again to be sure. There are no beans in the one that you started from.' },
      { id: 'two', label: 'The second gate', tell: 'Grass has seeded itself in all four thresholds, except for the second. Somebody has been treading there.' },
      { id: 'three', label: 'The third gate', tell: 'You call hello into each. Three times your voice goes off over the field. From the third it comes back, and with it comes a smell of soup.' },
      { id: 'four', label: 'The fourth gate', tell: 'The lights in the air go by the first, the second and the third as if nothing were there. At the fourth they wait, and then go in one at a time.' },
    ] }],
    end: 'Your foot comes down on stone. There are roofs, and lamps, and someone with a pile of books who says “Mind,” and goes round you. When you look back, you see the envoy from behind, very small, watering his beans.',
  },
  {
    id: `${STAR}Gate.back`, title: 'Back soon', land: 'soulValley', when: { every: { days: 30, on: 14 }, hours: [21, 3], done: [`${STAR}Gate.which`] }, sub: 'A chair with nobody in it', keep: 'a teacup that is still warm', use: { is: 'shelf', line: 'A teacup. It has been standing here for some time, and it is still warm. One gets used to it, and then one does not.' },
    asks: ['The tea in the cup trembles. Tonight, and on no other night of the month, there is a light behind the first of the false gates. It is a lantern, on the ground, and beside it are two feet in felt slippers.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('through', 'You go through. There is the hill, and the grass, and the same field; but everything is the other way about, like a coat turned inside out.'),
      at('seat', 'There is the chair as well, from its other side, and there is somebody in it. He is just putting down a cup.'),
      { id: 'bow', after: 10, says: '“Good evening,” he says. “I am always here. People stand on the wrong side of me. Would you take the cup back round? I cannot reach.”' },
    ] }],
    end: 'You carry it back through the gate, and there he is, in the chair with nobody in it. “There,” says Gatekeeper Bu Zai. “Now we have met.”',
  },
  {
    id: `${STAR}Terraces.third`, title: 'One time in three', land: 'soulValley', when: { hours: [8, 20] }, sub: 'Tallykeeper Su Yu',
    asks: ['Elder Lin Shou foretold three things at breakfast. “I have to go and see which of them it is,” says Tallykeeper Su Yu. “I am behind with the year of the comet. If you were to look...” She has written them down for you.'],
    parts: [
      { is: 'marks', marks: [
        at('stair', '“Somebody will fall on the white stair.” You wait. A cook comes down it with a tower of bowls, on one leg, singing. Nobody falls.'),
        at('pool', '“A crab will be found in the pool.” There is a crab in the pool. It is an ordinary crab. The nearest water that has any lies nine days away.'),
        at('door', '“A letter comes for me.” The letters have come. There is a whole basket of them, and none is for him.'),
      ] },
      { is: 'choose', says: 'He is standing on the terrace with his hands behind him, looking at a cloud of motes. “Well?” says Elder Lin Shou.', options: [
        { id: 'crab', label: '“The crab.”', says: '“Ah,” he says. “The crab.” He nods several times. “You see,” he says after a while, “I only made up the crab. I was rather hoping for the letter.”' },
        { id: 'letter', label: '“The letter will be late.”', says: 'He turns round and looks at you, and he knows, and he is so grateful that he has to look at the motes again. “One time in three,” he says. “It might only be slow.”' },
        { id: 'you', label: '“Which one did you want?”', says: 'He opens his mouth to foretell something, and shuts it again. Then he tells you about her. She was a very bad correspondent. He sends the crab home, with two disciples and a bucket, and it takes them until autumn.' },
      ] },
    ],
  },
  {
    id: `${STAR}Terraces.rings`, title: 'Oil for the sky', land: 'soulValley', when: { hours: [19, 4], realm: 1 }, gives: { insight: 'star' }, sub: 'Old Guan Xing, with a can',
    asks: ['On the roof turn five bronze rings, one inside another, as big as a house, and tonight they are stuck. “They have to be let go in the right order,” says Old Guan Xing, “or we shall have the moon in the kitchen. It has happened.”'],
    parts: [{
      is: 'solve', says: '“Always from the outside in, but the sun is let go last of all, because it pulls. The outermost is the one that hardly moves. Inside it are the wanderers. The moon’s is the smallest, it sits next to us. And the year goes round between the wanderers and the moon.”',
      turns: [{ id: 'moon', label: 'The moon’s ring' }, { id: 'fixed', label: 'The fixed stars' }, { id: 'sun', label: 'The sun’s ring' }, { id: 'wander', label: 'The wanderers' }, { id: 'year', label: 'The ring of the year' }],
      right: ['fixed', 'wander', 'year', 'moon', 'sun'], wrong: 'There is a groan of bronze, and it is noon for a moment, in one corner of the roof. “Back,” he says. “Back, back, back.”',
    }],
    end: 'They let go one after another, without a sound, and all of it goes round you. For a breath it is not the rings that are turning. You have to take hold of Old Guan Xing. “Yes,” he says. “That is why I look at the grease.”',
  },
  {
    id: `${STAR}Court.washing`, title: 'Next to number forty', land: 'soulValley', again: true, when: { hours: [6, 20] }, pay: { stones: 6 }, sub: 'Laundress Chi Mei',
    asks: ['Five bundles, for five houses that are numbered after stars. “It makes no sense by streets,” says Laundress Chi Mei. “It makes sense by songs. That is the Ladle, that lot. Do the Ladle. Start at the lip, where one would drink.”'],
    parts: [{
      is: 'solve', says: '“Lip, bowl, bowl, and then up the handle. The lip is seven. From there you go down to the bottom of the bowl: forty is on the near side, three is on the far side. Then twelve, where the handle is fixed on. And the end of the handle is number one, because the person who counted began at the wrong end.”',
      turns: [{ id: 'n1', label: 'Number one' }, { id: 'n3', label: 'Number three' }, { id: 'n7', label: 'Number seven' }, { id: 'n12', label: 'Number twelve' }, { id: 'n40', label: 'Number forty' }],
      right: ['n7', 'n40', 'n3', 'n12', 'n1'], wrong: 'It is the bath house. It is full. You leave a bundle there anyway, out of politeness, and go back for another.',
    }],
    end: 'You look down from the last step, and there it is, in white bundles on five doorsteps: a ladle, as large as life.',
    later: { asks: ['There are five bundles by the door, and the houses have moved again. “It is still the Ladle,” says Laundress Chi Mei. “I will say it once more, and then I am late.”'], ends: ['Somebody in number three calls out that these are not his trousers. They are number twelve’s. Number twelve has them on already.', 'On the step of number seven there is a plate, with a cloth over it, for whoever brings the washing. You leave half of it for Chi Mei.', 'From the last step you can see the whole ladle. A cat has gone to sleep in the bowl of it.'] },
  },
  {
    id: `${STAR}Court.odd`, title: 'The eighty-second', land: 'soulValley', when: { hours: [11, 21] }, sub: 'Bei Er, in the doorway',
    asks: ['Nine at a table, and nine tables, and the lines in the floor keep every bowl hot. It has never failed. Then came Bei Er. When he sits down, all the soup goes cold at once. So he stands in the door. “It is quite all right,” he says. “One sees everybody come in.”'],
    parts: [{ is: 'choose', options: [
      { id: 'door', label: 'Take your bowl and stand in the door too', says: 'Now there are two in the doorway. A table of nine looks round, and is eight, for one has got up to join you, and there is a crash of cold soup. Somebody laughs. By the end of the meal there are eighty-one people in the doorway, and it is he who is told to sit down.' },
      { id: 'middle', label: 'Put his stool where the lines cross', says: 'It is the middle of the room, and nobody has ever sat there. The lines light up under his stool, all of them, as far as the walls. The soup boils. Elder Hua Mian puts down her spoon. “All this time,” she says, “and we had built it round a gap.”' },
      { id: 'cold', label: '“Let it be cold, then.”', says: 'It is said rather loudly. Eighty-one people look into their bowls. An old man at the third table picks his up, and drinks it cold, and wipes his beard. “It wants salt,” he says. “I have been eating it too hot to notice.” They move up.' },
    ] }],
  },
  {
    id: `${STAR}Garden.today`, title: 'Seventy gates, as they are today', land: 'soulValley', again: true, when: { hours: [6, 20] }, pay: { itemId: 'purple_bamboo' }, sub: 'Gardener Lü Ruoshui',
    asks: ['She has left her watering can in the middle. The hedge has moved since. “Nobody can tell you the way,” says Gardener Lü Ruoshui. “It tells you itself, but it will not say it twice.”'],
    parts: [
      { is: 'guess', tries: 2, says: 'The first turn.', wrong: 'A dead end. Somebody has planted snowdrops there, to be nice about it.', among: [
        { id: 'left', label: 'Left', tell: 'There is a bench on the right, with a view of a hedge. Straight on, a thread is hung with dew, from side to side.' },
        { id: 'right', label: 'Right', tell: 'The lights in the air hang about on the left, going round and round. Straight on there is a bench.' },
        { id: 'on', label: 'Straight on', tell: 'A spider sits in the middle of the left way, very much at home. On the right the lights are hanging still, like people in a waiting room.' },
      ] },
      { is: 'guess', tries: 2, says: 'The second. The first has already shut behind you.', wrong: 'The hedge is warm here, and soft, and does not go anywhere.', among: [
        { id: 'on', label: 'Straight on', tell: 'Left, one bench. Right, two benches, facing each other. It must be a good place to be wrong in.' },
        { id: 'left', label: 'Left', tell: 'The little lights come up behind you, go round you like water round a post, and slip off to one side. It is the side that your heart is on.' },
        { id: 'right', label: 'Right', tell: 'You walk into a web in front of you, and there is another on your left. You apologise to both.' },
      ] },
      { is: 'guess', tries: 2, says: 'The last. You can hear water dripping from a can.', wrong: 'You can still hear it. It is laughing, a little.', among: [
        { id: 'right', label: 'Right', tell: 'There is a bench ahead of you with a cushion on it. On the left the lights have settled on the leaves, and gone to sleep.' },
        { id: 'on', label: 'Straight on', tell: 'There is a thread across the left, and one across the right. There was one in front of you as well. Its ends are still swinging.' },
        { id: 'left', label: 'Left', tell: 'On the right somebody has given up, and has built a small wall. In front there is only a mouse, who has come from the left with a crumb.' },
      ] },
    ],
    end: 'There is the can. You pick it up, turn round, and the gate that you came in by is three steps off. It never is on the way in.',
    later: { asks: ['“I have left my can in there again,” says Gardener Lü Ruoshui, and looks at the hedge, and not at you. “In the middle. It has moved since. You know how to ask it.”'], ends: ['There is the can. It is full, and nobody has filled it. The way out is three steps long, and you spill some on each.', 'The can is standing on a bench. There was no bench in the middle yesterday. You try it, and it is comfortable.', 'There is the can, with a wren in it. You wait until the wren has done.'] },
  },
  {
    id: `${STAR}Garden.lunch`, title: 'He went in to deliver a note', land: 'soulValley', when: { done: [`${STAR}Garden.today`], hours: [10, 16] }, sub: 'Gardener Lü Ruoshui', keep: 'a packet of peas that move about', use: { is: 'show', to: `${STAR}Library.cao`, says: 'She reads the packet. “Grown by Qin Zhengxing,” she says. “He is down as lost. I shall have to file him under gardening.” She keeps one pea back, for the archive. In the morning it is on another shelf.' },
    asks: ['“There is a boy in there,” says Gardener Lü Ruoshui. “Since the spring. I leave him his lunch at a corner, and it gets to him, one way or another. I should like to know whether he wants to come out.”'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'basket', marks: [at('corner', 'You put down the basket, as she told you, and look away. When you look back, both the corner and you are somewhere else.'), at('smoke', 'There is a thread of smoke above the hedge, and a smell of onions.'), at('hut', 'A hut, a bed of peas, a line of washing. A young man with a beard is putting a second stool by the table.')] },
      { is: 'choose', says: 'He has been thinking, he says. He has had time. He has also learnt how the hedge moves, he thinks, and could be out by supper.', options: [
        { id: 'way', label: '“Then come. They miss you.”', says: 'He packs. He looks at the peas. At the last gate he stops, and says that he has left the kettle on. You wait for an hour, and then you go. He has left the note in your basket: “Every tenth day? I shall find you.”' },
        { id: 'stay', label: '“It looks to me as if you live here.”', says: 'He sits down. “I do,” he says. “I live here.” He looks round at it, at all four walls, which have changed since you came. “I must tell my mother to write to the hedge,” he says.' },
      ] },
    ],
  },
  {
    id: `${STAR}Works.disc`, title: 'What does this one do?', land: 'soulValley', when: { hours: [8, 20] }, sub: 'Founder Pan Yi', keep: 'a chip of bronze from a faulty disc', use: { is: 'shelf', line: 'A chip of bronze as long as a nail. Whoever stands next to it says “after you”. So does the other one. It can take a while to get out of the room.' },
    asks: ['It was meant to be a disc for binding tigers. It has a bubble in it. “I will not say anything,” says Founder Pan Yi. “I want to know whether it is only me.” She sets it on the ground and steps back.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [{ id: 'step', says: 'You stand on it. Nothing happens. You beg its pardon.' }, { id: 'stand', after: 20, says: 'You ask Founder Pan Yi whether she is quite comfortable there. You wonder whether you are in anybody’s light. You find that you have taken off your hat.' }] },
      { is: 'choose', says: 'It makes people polite. That is all it does. It could stop a tiger, she thinks, if the tiger were introduced. What should become of it?', options: [
        { id: 'refectory', label: 'Under the mat at the refectory door', says: 'At noon there is a queue of eighty people, inside and outside, each of whom insists. Lunch is eaten at half past three. Everybody says that it was delightful.' },
        { id: 'council', label: 'Under the elders’ table', says: 'On the first of the month the elders meet to disagree. This time it is over before the tea is cold. “I had not seen it from your side,” is said seven times. The next day nobody will admit to it.' },
        { id: 'shelf', label: 'Back on the shelf, with the others', says: '“Good,” says Founder Pan Yi, and has it out of your hands. She breaks a little off the bubble for you, and sets the disc between one that makes you left-handed and one that smells of rain.' },
      ] },
    ],
  },
  {
    id: `${STAR}Works.tea`, title: 'One cup of tea', land: 'soulValley', when: { sect: 'nineStar', sectRank: 1 }, gives: { art: 'cat_kuilei_hempThreadCommand' }, sub: 'Apprentice Mu Tou, and a puppet',
    asks: ['It is as tall as you are, and can split a post with one hand. Each finger has its own thread. “It does exactly what I do,” says Apprentice Mu Tou. “That is what is so awful about it.”'],
    parts: [
      { is: 'solve', says: '“Do not start with the hand,” he reads from Luo Jiyuan’s notes. “A person who pours tea looks first at who it is for. Then they hold the lid down. Then they tip. And they stop before it is full, and that is the only hard part.”', turns: [{ id: 'tip', label: 'The wrist: tip' }, { id: 'lid', label: 'The thumb: hold the lid' }, { id: 'look', label: 'The neck: look up' }, { id: 'stop', label: 'All of them: stop' }], right: ['look', 'lid', 'tip', 'stop'], wrong: 'The teapot goes through the wall. It leaves a neat hole, with a spout.' },
      { is: 'marks', nextDay: true, inOrder: true, holding: 'threads', says: 'Today you hold the threads as you would hold somebody’s hand in a crowd.', marks: [at('look', 'It looks at you. It is only wood, and it waits until you look back.'), { id: 'pour', after: 10, says: 'A brown thread of tea, and not a drop beside it.' }, { id: 'cup', after: 6, says: 'It has stopped. The cup is not quite full. It turns the handle towards you. You did not do that.' }] },
    ],
    end: 'Apprentice Mu Tou drinks it with both hands. “It is stewed,” he says, and has to go outside for a while.',
  },
  {
    id: `${STAR}Library.overdue`, title: 'A hundred years overdue', land: 'soulValley', when: { hours: [8, 20] }, sub: 'Librarian Cao Zhihui', keep: 'an overdue slip, receipted', use: { is: 'show', to: `${STAR}Master.yushi`, says: 'Attendant Yu Shi holds it to the light. “She has closed the circle,” he says. “You see? Mostly she loses interest before she is round. She was in a good mood.” He asks whether he may keep it until supper. When you get it back there is a fig wrapped in it.' },
    asks: ['“On Being Wrong About the Sky”, volume one. Lent for ten days, a hundred years ago. Where the name ought to be is a circle, drawn with one stroke, and not quite closed. “I have sent her a reminder every spring,” says Librarian Cao Zhihui. “I put them in my drawer. I thought perhaps that somebody who does not work for her...”'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'letter', marks: [at('door', 'It is a plain white tower with a brass slot. You knock. Nobody comes, but someone up there stops walking about.'), at('slot', 'You push it through. It does not fall. Someone has taken hold of the other end.')] },
      { is: 'marks', nextDay: true, says: 'In the morning something is lying on the step.', marks: [at('step', 'A book, wrapped in a cloth, with a fig on it. “Kept to disagree with it,” says the slip. “I have finished.” The circle is closed.')] },
    ],
    end: 'Librarian Cao Zhihui puts it into the gap. It fits. She stands there with one finger on its back, as one does with somebody who has only just got home.',
  },
  // ==== Blood Moon Palace
  {
    id: `${MOON}Gate.no`, title: 'To be refused', land: 'blackwindMarsh', when: { hours: [7, 21] }, sub: 'Clerk Mei Men', keep: 'a refusal with a red seal', use: { is: 'show', to: `${STAR}Gate.rulin`, says: 'Envoy He Rulin takes it by the edges. “They sealed it,” he says. “There is a date. There is a reason.” He reads it again. “I have waited three years for somebody to say no to me,” he says. “May I copy out the last line?”' },
    asks: ['“We do not let people in,” says Clerk Mei Men, “but I like to think that we send them away with something.” He dips his brush. “There are three kinds. Choose with care. You will have it for the rest of your life.”'],
    parts: [{ is: 'choose', options: [
      { id: 'cause', label: 'Refused, with reasons', says: 'He asks you about yourself for an hour. The reasons fill a page, and every one of them is true, and some you had not known. “Do not take it to heart,” he says. “It is from the heart, but do not take it there.”' },
      { id: 'principle', label: 'Refused, on principle', says: 'He does not even look up. It is one stroke of the brush, from the top of the page to the bottom. People have wept at it, he says. An abbot has one framed.' },
      { id: 'regret', label: 'Refused, with regret', says: 'He writes, and stops, and looks at the water. He crosses out a word. When he hands it to you, there is a spot on it that is not ink. “It is the hardest of the three,” he says. “One has to mean it.”' },
    ] }],
  },
  {
    id: `${MOON}Gate.boat`, title: 'A third of a grain store', land: 'blackwindMarsh', when: { hours: [18, 24] }, sub: 'The man in the second boat', givesBy: { word: { karma: 1 }, rope: { karma: 2 }, leave: { karma: -1 } },
    asks: ['His family has made an offer. The Palace has made another. They are eight sacks apart, and have been for a month. “I am not badly treated,” he says. “They give me fish. But my mother thinks that I am dead, and that they are bargaining over a body, and she drives a hard bargain over a body.”'],
    parts: [{ is: 'choose', says: 'The guard is at the far end of the planks, talking to a friend about his teeth.', options: [
      { id: 'word', label: 'Take a message to Eelgrass for him', says: 'He thinks it over. “Say: ‘The blue bowl was me.’” It means nothing to you. At the grain store an old woman sits down on a sack when you say it, and gets up, and sends for the other eight.' },
      { id: 'rope', label: 'Loosen the rope', says: 'You do it with your back to him, looking at the moon. “I could not possibly thank you,” he says. When you are nearly at the gate, there is a small splash. After that there is a longer, more thoughtful silence.' },
      { id: 'leave', label: 'It is not your business', says: '“No,” he says. “It is not, is it?” He moves his feet out of the wet. “Good night, then. It was nice to be asked something that was not a number.”' },
    ] }],
  },
  {
    id: `${MOON}Island.oath`, title: 'Be specific', land: 'blackwindMarsh', when: { hours: [9, 22] }, sub: 'The oath stage', keep: { kept: 'a red thread with a dot of ink on it', broke: 'a red thread, untied' }, use: { kept: { is: 'shelf', line: 'A red thread with one dot of ink. It is a small thing to have done, and it is done.' }, broke: { is: 'shelf', line: 'A red thread that has been untied. Whoever untied it did not cut it. That was the hard way.' } },
    asks: ['“It has to be something that can be looked into,” says Oath Clerk Yan Shi. She has a red thread ready. “Nobody checks on ‘always’. Say what, and say until when. We suggest a day, for a first one.”'],
    parts: [
      { is: 'choose', says: 'You kneel on the hollow board. The water is quite silent. Everybody has stopped to listen, as they always do.', options: [
        { id: 'truth', label: '“Until tomorrow night I tell no lie.”', says: '“Until tomorrow night,” she says, and ties it round your wrist. Somebody in the crowd breathes in through his teeth.' },
        { id: 'hand', label: '“Until tomorrow night I strike nobody.”', says: '“Until tomorrow night,” she says, and ties it round your wrist. Two men at the back look at each other, and at you, and grin.' },
        { id: 'ask', label: '“Until tomorrow night I say no to nobody.”', says: 'She looks up. “Are you sure?” she says. “Here?” She ties it with a double knot.' },
      ] },
      { is: 'choose', nextDay: true, says: 'It was a long day, and people would keep asking you things. Now she has the book open, and the brush in the air. She only asks: “Well?”', options: [
        { id: 'kept', label: '“I kept it.”', says: 'She looks at you for as long as it takes to say a line of verse. Then she makes one small dot. “How was it?” she says. She has never sworn one herself, she tells you.' },
        { id: 'broke', label: '“I broke it.”', says: 'The brush stays where it is. “They always say that they kept it,” she says. She unties the thread, and does not cut it, though it takes her some time with that knot, and she gives it to you.' },
      ] },
    ],
  },
  {
    id: `${MOON}Island.under`, title: 'One more below than above', land: 'blackwindMarsh', when: { hours: [19, 24] }, sub: 'Lamplighter Deng Hongzhi',
    asks: ['“It is a hundred and eight on the posts,” he says. “I carry a hundred and eight wicks up, and none down.” He is looking over your shoulder. “Would you count the ones in the water? I am not going to say what I got. I would like it to be you who says it.”'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'taper', marks: [at('steps', 'By the steps, twenty-seven above, and twenty-seven below.'), at('stage', 'Past the stage. Twenty-seven, and twenty-seven. They tremble when you walk, and the ones above do not.'), at('bend', 'At the bend of the planks there is an empty post, and its hook is bare. In the water under it, a red lamp is burning, quite steadily.')] },
      { is: 'choose', says: 'You put out your hand between the post and the water. It is dark on the hand, and it is not dark on the water. Nothing about it feels unkind.', options: [
        { id: 'light', label: 'Hang a lamp on the empty hook', says: 'You light it. Now there is one above and one below, and they match. “A hundred and nine,” says Deng Hongzhi, and sits down on his ladder. The lower one, you would swear, was a moment late.' },
        { id: 'greet', label: 'Say good evening to it', says: 'It does not go out. It does not do anything. But there is no wind, and it dips once, as a lamp does that somebody is carrying, when they nod. Then a ring spreads over the water, and there is only the post.' },
      ] },
    ],
  },
  {
    id: `${MOON}Piles.bill`, title: 'What Xiao Jie owes', land: 'blackwindMarsh', when: { hours: [8, 22] }, gives: { karma: 1 }, sub: 'Xiao Jie, with a long piece of paper',
    asks: ['He pays every month, and every month it is more. “There is a rule,” he says, “at the bottom, very small. I cannot make it out.” It says: “None shall be charged for what he has handed back, nor for what he never had, nor for one thing under two names.”'],
    parts: [{
      is: 'solve', says: '“A bed. A robe. A knife (see receipt: returned). Rice. Use of the bath house (shut for repairs since he came). A place to lie down at night. Boots.” Strike out what may not stand, from the top.',
      turns: [{ id: 'bed', label: 'A bed' }, { id: 'robe', label: 'A robe' }, { id: 'knife', label: 'A knife' }, { id: 'rice', label: 'Rice' }, { id: 'bath', label: 'Use of the bath house' }, { id: 'place', label: 'A place to lie down at night' }, { id: 'boots', label: 'Boots' }],
      right: ['knife', 'bath', 'place'], wrong: 'Xiao Jie looks at his feet, at his robe, at his bowl. “No,” he says, “I have had that.” He is very honest. Begin again at the top.',
    }],
    end: 'He adds it up three times, with his tongue between his teeth. “It goes down,” he says. He turns the paper over, to see whether there is something on the back.',
  },
  {
    id: `${MOON}Piles.pocket`, title: 'Your own pocket', land: 'blackwindMarsh', again: true, when: { hours: [14, 24] }, pay: { stones: 5 }, sub: 'Madam Tou Shi’s teahouse',
    asks: ['You have been sitting here for as long as it takes to drink half a cup, and your purse is gone. Nobody has moved. Four people are looking at the ceiling. “It is the new ones,” says Madam Tou Shi, wiping the table. “They hand it on, that is how they practise. If you can get it back without a noise, there is something in it for you.”'],
    parts: [{ is: 'marks', inOrder: true, says: 'Go after your purse, from one to the next, and do not hurry. The girl with the book had it first.', marks: [
      at('book', 'Her book is upside down. Behind it is a smaller book, and a warm place where a purse was. She looks at the man in the hat.'),
      at('hat', 'Nobody else has a hat on in here. You lift it. He thanks you. There is a bun under it, and he looks at the boy.'),
      at('cup', 'The boy has been drinking for some time out of an empty cup. It clinks. That is one of your stones. He gives it back, and looks at the stove.'),
      at('stove', 'Nobody snores as evenly as that who is asleep. You hold out your hand, and the old man, with his eyes shut, puts your purse in it.'),
    ], spoilt: { knocked: 'You hurried, and a stool went over. Everybody looks at the stool. When they have finished looking at it, the purse has gone round again. Begin with the book.' } }],
    end: 'Everybody claps, and the four of them bow. There are five stones in it for the lesson, and when you count it there is also a pressed flower.',
    later: { asks: ['You have had your purse in your hand the whole time. It is a stone, with a string round it. “They are getting better,” says Madam Tou Shi. “It is going round. You know how.”'], ends: ['There are five stones in it for the lesson. When you go out, your boots are laced to each other.', 'There is applause. The four of them bow, and your spoon falls out of a sleeve.', 'There are five stones in it for the lesson. Somebody has darned the hole in the corner, very neatly.'] },
  },
  {
    id: `${MOON}Pool.drop`, title: 'One drop, and no more', land: 'blackwindMarsh', when: { sect: 'bloodMoon', sectRank: 2 }, gives: { insight: 'blood' }, sub: 'Sister Yu Zhusha',
    asks: ['A white plate, with a groove in it as fine as a hair, that wanders about before it gets to the edge. A pin. “Anybody can spill it,” says Sister Yu Zhusha, looking at the ceiling. “It is yours. So it ought to go where you say. I shall read out the way. Tell me when I may look.”'],
    parts: [{
      is: 'solve', says: '“It is laid out like a hand. From the middle it wants to go to the thumb, everybody’s does. Then bring it back down to the wrist, as if you had changed your mind. Then across, under all four of them, to the little finger. And out by the one that you would point with. Do not point.”',
      turns: [{ id: 'point', label: 'To the first finger' }, { id: 'wrist', label: 'To the wrist' }, { id: 'little', label: 'To the little finger' }, { id: 'thumb', label: 'To the thumb' }],
      right: ['thumb', 'wrist', 'little', 'point'], wrong: 'It stops, swells, and is only a drop of blood on a plate. “Is it over?” says Sister Yu Zhusha. You put your thumb over it.',
    }],
    end: 'It hangs from the edge of the plate, very round and very dark. It does not fall. It is waiting to be told. It comes to you that all the rest of it has been listening too.',
  },
  {
    id: `${MOON}Tower.year`, title: 'Signed for ten years', land: 'blackwindMarsh', when: { hours: [18, 23] }, sub: 'Warder Ning Ande', givesBy: { open: { karma: 1 }, wait: { karma: 1 }, news: { karma: 2 } },
    asks: ['The label says: “DU QIUNIANG. Signed for ten years, for the rent.” Seven years and three months are crossed off. “It is paid out to her two girls, on the first of the month,” says Warder Ning Ande. “If she goes, it stops, and what they have had falls due.” He takes the key off its nail, lays it on the shelf, and goes to see to a lamp at the other end.'],
    parts: [
      { is: 'marks', holding: 'lantern', marks: [at('hold', 'It weighs nothing. It is as warm as a cup. When you hold it near your face, the light leans, not to you, but to the window on the Eelgrass side.')] },
      { is: 'choose', options: [
        { id: 'open', label: 'Open it', says: 'It does not fly up. It comes out onto your palm and stands there, and goes along your arm to the window, and is gone, low over the water, in a straight line. The next day someone pays what fell due. The warder has sold his boat.' },
        { id: 'wait', label: 'Put it back', says: 'You set it down on its ring. It burns evenly, like somebody who has got most of the washing done.' },
        { id: 'news', label: 'Ask it what it would like', says: 'You read it the label, and then you say other things, one after another. At “rent” it sinks. At “open” it goes small. At “the girls” it stands up straight. “She wants to know how they are,” says the warder, behind you. “Seven years. I never asked.”' },
      ] },
    ],
  },
  {
    id: `${MOON}Duel.pair`, title: 'One blunt, one sharp', land: 'blackwindMarsh', when: { hours: [9, 20] }, sub: 'Old Mo Dao, armourer',
    asks: ['Two swords lie on a cloth, exactly alike. At sunset two cousins are going to use them, over a garden wall that fell down. You run your thumb along the one, and then along the other. Old Mo Dao is looking hard at the wall. “I do sharpen them,” he says. “I must have been called away.”'],
    parts: [{ is: 'choose', options: [
      { id: 'blunt', label: 'Take the edge off the other one too', says: 'At sunset they hit each other for an hour, with all their hearts, and there is no blood to be had. They are black and blue. At last one of them begins to laugh. “I never liked that wall,” he says.' },
      { id: 'sharp', label: 'Put an edge on the blunt one', says: 'It is over in a moment. There is one scratch, on one wrist, and both of them stare at it. “That could have gone in,” says the one who did it. He is as white as the cloth. He holds the wrist until Nurse Bai Bu comes.' },
      { id: 'tell', label: 'Lay them down the other way round', says: 'It changes nothing, as neither of them knows. But Old Mo Dao does. He stands it until the gong. Then he walks onto the stage in his apron, picks up both, and says: “I have made a mistake.” They have to talk, while they wait. It takes him until midnight.' },
    ] }],
  },
  {
    id: `${MOON}Inner.last`, title: 'Seven locks a door', land: 'blackwindMarsh', when: { sect: 'bloodMoon', sectRank: 2, hours: [18, 23] }, sub: 'Locksmith Suo Jiang', keep: 'a key that is cut for nothing', use: { is: 'shelf', line: 'A key. It opens nothing. People who see it on the shelf go home and check their own doors.' },
    asks: ['All of the locks are changed once a year, in one night, and he needs somebody to hold the lamp. “You stand with your back to the door,” says Locksmith Suo Jiang. “It is so that they can see that you are not looking. They are looking.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'lamp', marks: [
      at('door1', 'Seven locks. While he works, an eye watches you through a hole that was made for it.'),
      at('door2', 'Eight. The person inside asks him, in a whisper, how many the first door has.'),
      at('door3', 'Seven, and a bell on a thread, and flour on the floor. “She has never lost anything,” says the locksmith. “She has never had anybody in, either.”'),
      at('door4', 'He has stopped. The last door has no lock on it at all. In the hole where one was there is a bunch of dried heather.'),
    ] }],
    end: '“He gave them all back to me, one spring,” says Suo Jiang. “He sleeps like a child. Nobody has ever tried it. They are sure that it is a trap.”',
  },
  {
    id: `${MOON}Court.petals`, title: 'None on the water', land: 'blackwindMarsh', when: { hours: [22, 4] }, gives: { insight: 'moon' }, sub: 'Gardener Yin Shui',
    asks: ['The white tree lets go of its flowers at night. There may not be one on the water when the sun comes up. “He likes to see the bottom,” says Gardener Yin Shui. “I have a net with a long handle, and my wrist is not what it was. Quietly. He does not sleep much.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'net', marks: [
      at('near', 'You draw the net towards you. If one is quick, the moon breaks. If one is slow, it only bends.'),
      { id: 'far', after: 20, says: 'On the far side the boards are wet. Someone has come out barefoot, and stood here, and gone in again. They are not very large feet.' },
      { id: 'last', after: 20, says: 'There is one left. It is lying exactly in the middle of the moon.' },
    ], spoilt: { rippled: 'You leaned too far. The whole of the water shivers, and up at the house a shutter opens by a finger’s breadth. You stand very still until it shuts. Then you start again.' } }],
    end: 'You hold out the net, and you look at it, and you take the net in again. At the corner of the house somebody who has been standing in the dark goes indoors, without a sound.',
  },
  // ==== The Returning Lamp Soul Sect
  {
    id: `${LAMP}Road.walk`, title: 'Without a word', land: 'soulValley', when: { hours: [22, 3] }, gives: { insight: 'soul', karma: 1 }, sub: 'Porter Hao Geng, at the gate, at night',
    asks: ['“There is one by the third bend,” says Porter Hao Geng. “A woman. She has been there since the wind changed. You take a lamp, and walk, and she comes. You do not speak, and you do not look round, and you do not hurry. That is all of it. People find it difficult.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'lamp', marks: [
      at('bend', 'You stop, as one does to shift a load, and go on. After ten steps there is a second set of steps.'),
      { id: 'wall', after: 20, says: 'They stop. She has seen something: a bit of wall, with a doorway in it. You hold the lamp so that it falls on the sill, and you look at the other side of the road, for as long as it takes.' },
      { id: 'dark', after: 20, says: 'Here it is quite dark, and it is loud, and all of it is calling somebody. Something takes hold of your sleeve, between two fingers, as a child does in a market.' },
      { id: 'gate', after: 15, says: 'The gate. The calling stops, as if a door had been shut on it. You hear her notice.' },
      { id: 'steps', after: 10, says: 'At the foot of the steps your sleeve is let go. Someone walks past you, and up, quite quickly, like a person who knows where the key is.' },
    ], spoilt: { spoke: 'You only said “Mind the step.” There is nobody behind you. The lamp has gone out. Porter Hao Geng lights it for you again, and says nothing either.', ran: 'You walked faster. Anybody would. The second set of steps stayed where it was. She is by the third bend again.' } }],
    end: 'She had known the way all the time. She had not wanted to go it alone.',
  },
  {
    id: `${LAMP}Road.face`, title: 'What she looked like', land: 'soulValley', when: { hours: [9, 23] }, sub: 'Tie Shulin, at the mourners’ inn',
    asks: ['“They tell you to think of her face, when you light it,” says Tie Shulin. He turns his cup. “Forty years I looked at that woman. I sat down here to get it ready, and it is not there. I get the ear. I get the back of the head, at the stove.”'],
    parts: [{ is: 'choose', options: [
      { id: 'said', label: '“What did she say when you were late?”', says: 'He says it. He does it in her voice, with the hands, and then he claps one of them over his mouth. Everybody in the room has looked up. They all know somebody who said it like that. “That,” says Innkeeper Ren Anhe, “will do very nicely.”' },
      { id: 'ear', label: '“Tell me about the ear.”', says: 'It was the left. She had burnt it on a pan, before he knew her. When she was thinking she took hold of it. He is holding his own, and has not noticed. “I could light it for the ear,” he says slowly. “Could I?”' },
      { id: 'go', label: 'Go up to the hall with him', says: 'You do not talk. On the steps he stops, and you stop. “She would have gone in first,” he says. “She always went in first, and told me what it was like.” So you go in first. “It is warm,” you say, over your shoulder. He comes in.' },
    ] }],
  },
  {
    id: `${LAMP}Road.four`, title: 'Four in the morning', land: 'soulValley', when: { hours: [3, 6], done: [`${LAMP}Road.walk`] }, sub: 'Porter Hao Geng', keep: 'a cup without a handle, from the gate', use: { is: 'shelf', line: 'A cup without a handle. One has to hold it in both hands. That is what the handle was taken off for.' },
    asks: ['“Twelve went out,” says Porter Hao Geng. He has set out twelve cups on the wall. “I open the gate, and I pour, and I do not ask. You can hold the kettle.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'kettle', marks: [
      { id: 'first', says: 'The first lamps, a long way down the road. They come in without a word, and each of them stands for a moment with both hands round a cup, and then is a person again, with a cold nose.' },
      { id: 'count', after: 15, says: 'Eleven. There is one cup left. Nobody goes to bed. Nobody says why. A girl begins to talk about breakfast, and stops.' },
      { id: 'last', after: 30, says: 'A lamp, low down, and very slow. It is Elder Tao Yexing, who always comes last, and on his back is somebody who was not dead at all, only lost, with a bad ankle.' },
    ] }],
    end: '“Twelve,” says the porter. “Thirteen.” He knocks the handle off a spare cup, on the wall, and fills it.',
  },
  {
    id: `${LAMP}Outer.beds`, title: 'Twenty beds', land: 'soulValley', when: { hours: [16, 22] }, sub: 'Lampbearer Gong Chang',
    asks: ['There is a note on the wall that says why, and it does not say who. Next to it hangs a list, copied so often that the paper is new and the words are old. “I have a finger in a splint,” says Gong Chang. “You could do the far side. It says how they like it.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'sheets', marks: [
      at('bed3', '“Third bed. No pillow. Says it is like sleeping on a goose.”'),
      at('bed9', '“Seventh. Tuck in hard. Falls out.” There is a mat next to it, on the floor, in case. That gets shaken out as well.'),
      at('bed14', '“Fourteenth. Window a hand’s breadth open, or complains.” You open it a hand’s breadth.'),
      at('bed20', '“Twentieth. Leave the lamp. Will say not to.”'),
    ] }],
    end: 'You stand in the door with him, and look at twenty turned-down sheets. “Good night,” says Lampbearer Gong Chang, in a perfectly ordinary voice. He waits a moment, as one would, and shuts the door softly.',
  },
  {
    id: `${LAMP}Outer.salt`, title: 'Please pass the salt', land: 'soulValley', when: { hours: [16, 20] }, pay: { itemId: 'lotus_seed_cake' }, sub: 'Lampbearer Bai Lian',
    asks: ['A hundred and ninety people eat, and all that one hears is spoons. It is done with the hands. “You have a clear face, that helps,” says Bai Lian, outside the door. “Now, listen, because in there I cannot tell you.”'],
    parts: [{
      is: 'solve', says: '“First catch their eye, or you are only waving. You thank them before you ask, because afterwards your mouth is full. Then a pinch of nothing: that is salt. And then touch your heart, so that they know that it is not urgent. If it is a flat hand, it is pickles.”',
      turns: [{ id: 'flat', label: 'Hold out a flat hand' }, { id: 'pinch', label: 'Rub two fingers together' }, { id: 'heart', label: 'Touch your heart' }, { id: 'eye', label: 'Catch somebody’s eye' }, { id: 'thank', label: 'Dip your head' }],
      right: ['eye', 'thank', 'pinch', 'heart'], wrong: 'Somebody passes you the pickles. You dip your head. Somebody else passes you the pickles.',
    }],
    end: 'The salt comes down the table, through a dozen pairs of hands, and each pair nods. It is the friendliest salt that you have ever had.',
  },
  {
    id: `${LAMP}Names.thimble`, title: 'Two halves of somebody', land: 'soulValley', when: { hours: [7, 20] }, gives: { karma: 1 }, sub: 'Copyist He Miao',
    asks: ['It was found by the road, under a hand’s breadth of leaves: a thimble. “It is nobody’s,” says Copyist He Miao, “until we have looked at it. Then it is somebody’s.” She gives you the glass.'],
    parts: [
      { is: 'marks', marks: [
        at('side', 'It is worn through on one side, the way a doorstep is. She did not only sew when there was something torn.'),
        at('rim', 'There are four small notches on the rim, in a row, and the third of them has been cut deeper. It is one of a set, for somebody who shared a sewing box.'),
        at('inside', 'Inside, where the finger goes, half a character is scratched. “Bell”, or “Tong”.'),
      ] },
      {
        is: 'solve', says: 'The halves: “Tong, tailors, four girls.” “Zhong, bell founders.” “Bei, who made rope.” “Dajie, the eldest.” “Sanniang, the third girl.” “Zhuzi, who was fat.” First the family, then who she was in it.',
        turns: [{ id: 'zhong', label: 'Zhong' }, { id: 'dajie', label: 'Dajie' }, { id: 'tong', label: 'Tong' }, { id: 'zhuzi', label: 'Zhuzi' }, { id: 'sanniang', label: 'Sanniang' }, { id: 'bei', label: 'Bei' }],
        right: ['tong', 'sanniang'], wrong: 'She writes it down, looks at it, and looks at the thimble. “No,” she says. “I do not think that she would turn round for that.”',
      },
    ],
    end: '“Tong Sanniang,” says He Miao. Then she says it again, louder, and turned to the door, as one calls somebody in to supper. Out in the galleries one of the lamps burns up a little.',
  },
  {
    id: `${LAMP}Names.light`, title: 'One more on the shelf', land: 'soulValley', when: { hours: [16, 20] }, sub: 'A shelf in the galleries, at the mourners’ hour',
    keep: 'a burnt taper', use: { is: 'shelf', line: 'The end of a taper, as long as a finger. It smells of nothing much. Now and then one stops in front of it, and then goes on with what one was doing.' },
    asks: ['At four the mourners are led up from the gate. There is a taper, and an empty shelf. The old man next to you has done it before. “It does not have to be anybody very sad,” he says. “I did one for a dog.”'],
    parts: [{ is: 'choose', says: 'Somebody holds out the light. For whom is it?', options: [
      { id: 'own', label: 'Somebody of yours', says: 'You do not say who. It takes at the second try, and burns a little to one side. You know at once that they would have done that. When you look up, some time has gone by, and the old man has gone too, and has left you his handkerchief.' },
      { id: 'other', label: 'Somebody whom nobody has asked for', says: 'You think of a person whom you never met, who had a favourite cup. The flame stands up quite straight, and rather surprised. “That one has been waiting a while,” says the old man.' },
      { id: 'living', label: 'Somebody who is still alive', says: 'The old man looks at you, and at the lamp. “There is no rule,” he says. “It is only that then you have to go and see them.” It burns very well. It burns as if it were tapping its foot.' },
    ] }],
  },
  {
    id: `${LAMP}Inner.dream`, title: 'Somebody else’s kitchen', land: 'soulValley', when: { realm: 3 }, gives: { insight: 'dream' }, sub: 'Keeper Shui An, in the dream hall',
    asks: ['Nine sleepers lie in a ring with their heads together, and there is a gap. “One of them has stayed in too long,” says Keeper Shui An. “He is not unhappy. That is what is wrong with it. Go in and sit with him, and come out by the door that you went in by. That is the only rule. The other doors are nicer.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'lie', says: 'You shut your eyes. There is a smell of ginger, and you are standing in a kitchen that you have never seen, and you know which drawer the spoons are in.' },
      { id: 'boy', after: 15, says: 'He is about six. He is sitting under the table with a bowl. Somebody is humming, just out of sight. “She is only getting the flour,” he says. “She is always just coming back.”' },
      { id: 'chair', after: 15, says: 'You pick up a chair that has fallen over, and put it by the stove. He looks at it. “That is where she sat,” he says, “when she was tired.” He gets out from under the table. He is thirty.' },
      { id: 'door', after: 10, says: 'There is a door with sunlight under it, and one with the sea. And there is the plain one, with a draught. He takes your hand. He does not look round, but he says, over his shoulder: “I am off, then.”' },
    ], spoilt: { lost: 'It was such a nice door. You are in a garden, and it is your garden, and somebody is shaking you by the foot. “Again,” says Keeper Shui An.' } }],
    end: 'He sits up, and rubs his face. “Somebody has moved my chair,” he says.',
  },
  {
    id: `${LAMP}Craft.walk`, title: 'It has to walk like somebody', land: 'soulValley', when: { hours: [8, 21] }, sub: 'Ou Muqing, puppet maker',
    asks: ['It has two legs, a lamp, and no face. “They do not mind that it has no face,” says Ou Muqing. “But it walks like a cupboard.” She has wooden soles for you, with threads in them. “Go along as you always do. It will know if you are being good at it.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'threads', marks: [
      at('yard', 'You are walking very well. It is behind you, walking very well, like two people at a funeral.'),
      { id: 'step', after: 8, says: 'You have thought of something else, and missed the kerb. Behind you there is a clack, and somebody wooden has missed the kerb.' },
      { id: 'bend', after: 8, says: 'You look back at the bend. You always look back at bends. It is looking back too.' },
      { id: 'home', after: 8, says: 'You stop at the door, and shift from one foot to the other. It shifts from one foot to the other.' },
    ] }],
    end: '“There you are,” says Ou Muqing, to it, not to you. She ties off the threads. You watch it go down the yard with its lamp, and think that you really ought to stand up straighter.',
  },
  {
    id: `${LAMP}Orchids.rain`, title: 'Three buckets and a sieve', land: 'soulValley', when: { hours: [7, 17] }, sub: 'Little Rain, the steward’s granddaughter',
    asks: ['It never rains in the valley. Luan Shuigen looks up every morning, all the same. “Grandmother says that he would only like it once,” whispers Little Rain. “I have three buckets, and six cousins, and all the sieves. I am too short.”'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'bucket', marks: marks('mill', 'ladder', 'roof'), spoilt: { spilt: 'That was a very small rain, and it was in your boot. Back to the mill.' } },
      { is: 'marks', inOrder: true, says: 'Six cousins are lying along the roof of the shade house, each with a sieve. Down in the orchids is a hat.', marks: [
        { id: 'first', says: 'One drop. It lands on the brim. The hat stops moving.' },
        { id: 'more', after: 6, says: 'It comes down with a small dry patter on all of the leaves, along the whole bed. Somebody’s cousin has got the giggles, and has a sieve held over his mouth.' },
        { id: 'stop', after: 10, says: 'He has taken the hat off. He stands with his face up and his eyes shut, and his arms a little out, as if he were being measured for a coat.' },
      ] },
    ],
    end: 'He must have seen the ladder. He must have heard them. He puts his hat on, goes to the house, and calls in at the door: “There is some weather.”',
  },
  {
    id: `${LAMP}Mirror.face`, title: 'It does what you do', land: 'soulValley', when: { realm: 3, hours: [6, 21] }, pay: { stones: 15 }, sub: 'Warden Jing Heng, at the mirror hall',
    asks: ['Your own face looks at you from the other end of a black floor. Its door is behind it, as yours is behind you. “It wants what you want, just when you want it,” says Warden Jing Heng. “So if you want to win, then so does it. That is the difficulty, and there is no other.”'],
    parts: [{
      is: 'solve', says: '“Nobody gets out while there is a sword in the room. Then it is manners, even to oneself, or above all. After that somebody has to be the first to turn their back, and it will not be the first unless you are. And then you just go home.”',
      turns: [{ id: 'strike', label: 'Strike first' }, { id: 'turn', label: 'Turn your back on it' }, { id: 'bow', label: 'Bow' }, { id: 'walk', label: 'Walk to the door' }, { id: 'down', label: 'Lay down your sword' }],
      right: ['down', 'bow', 'turn', 'walk'], wrong: 'You are both on the floor. It has your expression, the one that people have mentioned to you.',
    }],
    end: 'You do not hear it. You have your back to somebody who knows just where you are weak, and the hairs on your neck are standing up, and nothing happens. Your hand is on the door. So, you suppose, is its hand.',
  },
  {
    id: `${LAMP}Needles.word`, title: 'What the lamps say', land: 'soulValley', when: { realm: 4, hours: [22, 2] }, gives: { insight: 'light' }, sub: 'Chain-guard Lang Suo, on the great needle',
    asks: ['“From down there it is lamps,” says Chain-guard Lang Suo, with his eyes shut. “From up here it is a word. The whole valley. I have only ever looked once. It is nearly ‘Come home’. It is not quite. It has had a stroke missing for as long as anybody can say, and at that it means something else.”'],
    parts: [
      { is: 'marks', inOrder: true, marks: [at('look', 'You go to the edge. There are the galleries, and there the road, and the terraces for the long stroke below. He is right. There is a hole in it, down by the old wall, where one small light ought to be.')] },
      { is: 'marks', nextDay: true, inOrder: true, holding: 'lamp', says: 'It is an ordinary road lamp, on its side in the weeds. No path goes by it any more, so nobody has walked past it to light it.', marks: [at('post', 'You stand it up. It is quite whole. You take three steps back, and walk past it. It thinks about it. Then it burns.')] },
      { is: 'marks', nextDay: true, inOrder: true, marks: [at('again', 'It is all there. It lies in the dark from one side of the valley to the other, in warm small lights, for whoever may be above it.')] },
    ],
    end: 'You hear breathing next to you. Lang Suo has come to the edge. His eyes are open. “Oh,” he says. “It is not for us at all, is it? It is for them.”',
  },
  {
    id: `${LAMP}Ward.moves`, title: 'Black to the third line', land: 'soulValley', when: { realm: 5, hours: [6, 22] }, sub: 'Keeper Feng Kou, at the quiet ward',
    asks: ['“The first hall says a thing to me, and I say it at the second hall,” says Keeper Feng Kou. “Then back. Every day, for sixteen years. I thought that it was a prayer. ‘Three, sixteen.’ ‘Four, four.’ They each think that I am the one who answers. I have a cough today. They would know.”'],
    parts: [
      { is: 'marks', inOrder: true, marks: [at('hall1', '“Ten, nine,” says somebody behind the first door. It is an old voice, and very satisfied. “Let him chew on that.”'), at('hall2', 'You say it at the second door. After a while a voice says, warmly: “Oh, you rascal. Tell yourself: nine, nine. And do see somebody about that cough.”')] },
      { is: 'choose', says: 'It is a game of stones. For sixteen years each of them has played it with the keeper, in the dark, and has grown very fond of him.', options: [
        { id: 'tell', label: 'Tell each who the other is', says: 'You say it at both doors. Neither answers. In the morning there is no move from either. In the evening the first hall says: “Is his name Lao Jin? Did he use to hum?” And the next day the second hall sends, for the first time, something that is not a number.' },
        { id: 'keeper', label: 'Tell only the keeper', says: 'He sits down on the step. “I have been winning?” he says. “And losing?” He is quiet for a time. The next morning he says the moves as he always does. But he says them as one hands over a present.' },
        { id: 'none', label: '“Nine, nine”, and nothing else', says: 'You carry it back. “Ha,” says the first hall. “He is coming on. He was no good at all when we began.” Keeper Feng Kou gives you a pear. You look at the two doors. They are twelve steps apart.' },
      ] },
    ],
  },
  {
    id: `${LAMP}Old.round`, title: 'Round the table', land: 'soulValley', when: { hours: [6, 11] }, sub: 'The old woman of the ruins',
    asks: ['She holds out the broom, handle first. She does not say what for. There is a floor, and there is a morning’s dust on it, and there are no walls to stop you anywhere.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'broom', marks: [
      at('door', 'You begin where the door was. She nods. People always begin in the middle.'),
      at('table', 'Here the stone is darker, in a square. It has not been trodden on. You go round it. She has stopped watching your hands.'),
      at('stove', 'There is a place where the floor is warm in colour, and a place in front of it with two dents, from somebody’s stool. You sweep round the stool.'),
      at('sill', 'You take the dust out over the sill, and you mind the step.'),
    ], spoilt: { wall: 'She says “Ah,” quite softly. You have walked through the wall. You go back, and out by the door, and come in again.' } }],
    end: 'She takes back the broom and looks it all over. Then she moves the stool that is not there a little nearer to the stove that is not there, and goes in to see about the rice.',
  },
];
