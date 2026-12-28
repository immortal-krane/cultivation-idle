// What is done at the new places of the Frostpeak Range. The owner said yes to them on 25 December 2026 (docs/world-plan/HOW-TO-WRITE-A-PLACE.md).
// Who and what stands there is spots/lands/frostpeak.ts.
//
// The sky of this land knows only snow and clear weather, and in winter only snow: whatever wants a clear day waits for spring.
// The red snow is the exception: in winter Herbalist Sang sweeps it free, so its three tasks go in snow as well (E143.3).
import type { Mark, Task } from '../types';

const L = 'frostpeak';
const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));

export const FROSTPEAK_TASKS: Task[] = [
  // ---- The Nine Hundredth Step
  {
    id: `${L}:nineHundredthStep.three`, title: 'As far as three hundred', land: L, gives: { body: true }, again: true,
    asks: ['Somebody meant to build a stair to heaven, and began here, in the nettles. The steps are good ones. At each hundred the air lays a hand on your shoulder, and at each hundred it is a heavier hand.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('step100', 'There is a line cut in the riser. “One hundred. This is easy. I shall be there by spring.”'),
      at('step200', '“Two hundred. I have sent the apprentice down. He counted aloud.”'),
      at('step300', '“Three hundred. There is a sort of weight. I put it down to the soup.”'),
    ], spoilt: { knelt: 'You put one knee down, only for a moment. The stair takes that as an answer. Begin again from the grass.' } }],
    end: 'You stand up straight under it and look out. It is a hill. You have climbed a hill with somebody sitting on your neck. Going down, you nearly float.',
    later: { asks: ['The stair again, from the nettles up. Three hundred steps, and no knee to the stone.'], ends: ['A goat is standing on the three hundredth step when you get there. It does not look as if it had noticed any weight.', 'Your legs shake all the way down. At the bottom Uncle Zuo moves his dust to one side to let you by.', 'Somebody has left half a bun on the three hundredth step, with a stone on it for the wind. Two different people have bitten it.'] },
  },
  {
    id: `${L}:nineHundredthStep.nine`, title: 'As far as he got', land: L, pay: { stones: 20 }, when: { realm: 1, done: [`${L}:nineHundredthStep.three`] },
    asks: ['There are six hundred steps left, and he cut a line at every hundredth. The hand on your shoulder gets heavier at each of them. Keep on your feet.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('step400', '“Four hundred. It was not the soup.”'),
      at('step500', '“Five hundred. I have settled on a thousand. It helps, to have settled.”'),
      at('step600', '“Six hundred. The apprentice came up with a blanket. I did not thank him. I am cutting it here, so that it is written down somewhere.”'),
      at('step700', '“Seven hundred. Nobody has asked me why. It has begun to trouble me that nobody has asked.”'),
      at('step800', '“Eight hundred. You can see my mother’s house from here. You could all the way up. I was looking at the steps.”'),
      at('step900', '“Nine hundred. I think that heaven”'),
    ], spoilt: { knelt: 'You are on your knees, and the stair is quite sure about you now. Go down to three hundred, and breathe, and begin again.' } }],
    end: 'The chisel has gone on a little after the last word, and grown shallow, as it does when somebody looks up. There is nothing above it but sky, and nothing below it but one thin smoke, from a chimney.',
  },
  {
    id: `${L}:nineHundredthStep.last`, title: 'The rest of the line', land: L, when: { realm: 1, done: [`${L}:nineHundredthStep.nine`] },
    asks: ['“I have the chisel he used,” says Uncle Zuo. “I sweep his stair. I have never liked to finish his sentence. You have been up there. You might have an idea.”'],
    parts: [{ is: 'choose', says: 'It says: “Nine hundred. I think that heaven”. There is room for a few words more.', options: [
      { id: 'supper', label: '“...can wait until after supper”', says: 'You cut it small. Uncle Zuo reads it with his finger. “Yes,” he says. “That is his mother’s chimney down there. My great-great-grandmother’s. He did go home, you know. He was the best cook this family has had.”' },
      { id: 'one', label: '“...is one more step”', says: 'He does not say anything. The next morning there is a new step on top, a little crooked, with chips lying round it. “Only the one,” says Uncle Zuo. “I wanted to see what he meant.”' },
      { id: 'leave', label: 'Leave it as it is', says: 'He puts the chisel back in its cloth, and seems relieved. “People stand here with their mouths open, trying to finish it,” he says. “It has kept a great many of them up here until sunset.”' },
    ] }],
  },

  // ---- The Field of Unreturned Swords
  {
    id: `${L}:fieldOfUnreturnedSwords.tags`, title: 'Three tags', land: L, keep: 'a charm for a flying sword', use: { is: 'show', to: `${L}:kiteJump.sparrow`, says: 'Little Sparrow puts her hand through the loop, and pulls, and then pulls harder. “Does it hold on to you, or do you hold on to it?” she says. You say that it is both. She looks at the end of the ramp, and takes it off again. “I was only asking,” she says.' }, when: { hours: [6, 18] },
    asks: ['When somebody falls off a flying sword, the sword comes down here, and the sect sends a tag to tie to it. The wind had three of them off last night. “Do it in the order I read them,” says Keeper Hong. “I lose my place.”'],
    parts: [{ is: 'solve', says: '“Lu Ning. Would not stop biting things when he was nervous.” Then: “He Yao. Left-handed, and threw it at people.” Then: “Small Song. Her brother made her promise to hold on.”', right: ['teeth', 'left', 'strap'], wrong: '“No, no,” says Keeper Hong. “He would be mortified.” You take all three tags off and begin again.', turns: [
      { id: 'gold', label: 'A hilt bound in gold wire' }, { id: 'left', label: 'A hilt worn on the wrong side, and dented' }, { id: 'strap', label: 'A hilt with a loop for the wrist' }, { id: 'plain', label: 'A hilt with nothing special about it' }, { id: 'teeth', label: 'A hilt with small marks in the leather' },
    ] }],
    end: 'The loop on the third one is still knotted. “She did hold on,” he says. “They found her in a pine tree, very cross. She is an elder now. She comes on the first of the month and shouts at it.”',
  },
  {
    id: `${L}:fieldOfUnreturnedSwords.hum`, title: 'The one that hums', land: L, gives: { insight: 'sword' }, again: true, when: { hours: [17, 20], done: [`${L}:fieldOfUnreturnedSwords.tags`] },
    asks: ['At dusk one of the three hundred begins to hum. It is never the same one two evenings running. “I should like to go and sit with it,” says Keeper Hong, “and by the time I have found it, it has stopped.”'],
    parts: [{ is: 'guess', tries: 2, says: 'Stand still in the middle of the hollow. Where is it coming from?', wrong: 'You lay your hand on the hilt. It is cold, and nothing in it moves. Behind you the humming goes on, and sounds a little hurt.', among: [
      { id: 'thorn', label: 'From the thorn bush', tell: 'There is a rustle in it, very fast and small, like a cat in dry leaves.' },
      { id: 'wall', label: 'From under the cliff', tell: 'You hear it twice, once from in front of you and once, a little late, from behind.' },
      { id: 'pool', label: 'From the wet end', tell: 'There is no wind. All the same, somewhere there are rings going out over water.' },
      { id: 'bent', label: 'From the bent one', tell: 'It is nearly one note. It has a wobble in it, like a plate on a table.' },
    ] }],
    end: 'You sit down by it. After a while you notice that it only hums while somebody is flying over, up on Sword Peak, too far off to see. It stops when they have landed.',
    later: { asks: ['“It has begun,” says Keeper Hong. “Down there somewhere. You go, your ears are younger.”'], ends: ['The tag says “Sneezed”. You sit by it until it has stopped, and then Keeper Hong comes with the rust oil.', 'It hums until it is nearly dark. Somebody up there is taking the long way home.', 'It stops in the middle of a note. Far up on the peak somebody shouts “Sorry!”'] },
  },

  // ---- Listening Blade Retreat
  {
    id: `${L}:listeningBladeRetreat.tea`, title: 'Tea, and not a word', land: L, when: { hours: [6, 18] },
    asks: ['“Tea from the store on Alchemy Peak, and lamp oil,” says the slate that Pei Song holds up. Then he turns it over: “Past the second bend, do not speak. Do not hum. He can hear a person decide to cough.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'teaTin', marks: [
      at('store', 'A tin of tea and a jar of oil. The oil says “glug” with every step. You have not noticed that about oil before.'),
      at('bend', 'The second bend. You tie your sleeve round the jar.'),
      at('kitchen', 'Pei Song takes them out of your hands and lets out his breath.'),
    ], spoilt: { spoke: 'You said “ow”. From behind the paper door comes a very patient silence. Go back to the store, and begin again.' } }],
    end: '“Somebody has a stone in the left boot,” says a voice through the paper. “Since the second bend. It was good of you not to mention it.”',
  },
  {
    id: `${L}:listeningBladeRetreat.bout`, title: 'Which way will he come?', land: L, gives: { insight: 'sword' }, again: true, when: { hours: [6, 18], done: [`${L}:listeningBladeRetreat.tea`] },
    asks: ['The practice floor has a roof, and no wall on the side where the drop is. Pei Song bows, and raises a wooden sword. Behind the paper door somebody has put down a cup, so as to hear better.'],
    parts: [{ is: 'guess', tries: 2, says: 'Do not look at the sword. It is there to be looked at. Which way will he come?', wrong: 'Something taps you on the hat. “Hat,” says the voice behind the door. Pei Song steps back and bows again.', among: [
      { id: 'high', label: 'From above', tell: 'He has breathed in, and he is holding it, high up under the collar.' },
      { id: 'low', label: 'From below', tell: 'The board under his back foot has stopped creaking.' },
      { id: 'side', label: 'Round the side', tell: 'He has glanced, just once, at the drop.' },
      { id: 'not', label: 'He will not', tell: 'He is waiting for you to be clever. He looks quite comfortable.' },
    ] }],
    end: '“Better,” says the voice. “That time I heard one of you, and not two.” You both look at the door, each of you wondering which.',
    later: { asks: ['Pei Song bows, and raises the wooden sword. Behind the paper door a cup is put down.'], ends: ['“Left foot,” says the voice. You both look down at your left feet.', '“Good,” says the voice. “And one of you has a button loose.”', 'There is one knock on the floor behind the door. Pei Song holds up the slate. “That is a good one,” it says.'] },
  },
  {
    id: `${L}:listeningBladeRetreat.cell`, title: 'A night with the door shut', land: L, when: { realm: 1, hours: [19, 24], done: [`${L}:listeningBladeRetreat.tea`] },
    asks: ['There is a second cell, next to his. A mat, a jug, a paper door. “You may have it until morning,” says the slate. “People think that nothing will happen. That is what happens.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('mat', 'You sit down. It is very quiet. You think of everything that you ought to have done.'),
      { id: 'late', after: 40, says: 'It is not quiet at all. There is your own blood, going round like somebody sweeping stairs.' },
      { id: 'later', after: 40, says: 'You have run out of things that you ought to have done.' },
      { id: 'morning', hours: [5, 9] },
    ], spoilt: { opened: 'You opened the door by the width of an eye, to see whether it was still night. It was. Now it is only a room. Begin again another evening.' } }],
    end: 'In the grey light somebody knocks on the wall between the cells, twice. It takes you some time to understand that it is a greeting. You knock back.',
  },
  {
    id: `${L}:listeningBladeRetreat.question`, title: 'Asked through the paper', land: L, when: { realm: 1, done: [`${L}:listeningBladeRetreat.cell`] },
    asks: ['“You, with the boot,” says the voice behind the paper. “I came in here to find something out. That was nine years ago. I found it out in the second week, after lunch.”'],
    parts: [{ is: 'choose', says: '“What I want to know now,” it says, “is how one comes out. They will all be standing there.”', options: [
      { id: 'night', label: 'At night, by the back', says: '“There is no back,” says the voice. Then: “There is a window over the wood store.” There is a thoughtful pause. In the morning Pei Song finds a very old pair of footprints in the snow, going round the hut once and in again.' },
      { id: 'hungry', label: 'Say that you are hungry', says: '“Is that enough?” says the voice. “They have built a pavilion.” Something is being turned over in there. “I am, as it happens,” it says.' },
      { id: 'stay', label: 'You need not, if it suits you', says: 'There is such a long silence that Pei Song puts down his broom. “Nobody has said that,” says the voice. It sounds younger. “They send up letters. They all begin with ‘when’.”' },
    ] }],
    end: 'The paper door has moved by the breadth of a finger. Neither of you says anything about it.',
  },

  // ---- Court of the Kang Family
  {
    id: `${L}:courtOfTheKangFamily.letter`, title: 'A letter of introduction', land: L, when: { hours: [7, 19] },
    asks: ['“Anybody may stand at the gate,” says Steward Lin. “It is a good gate. To come through it one has a letter.” He leans forward. “The fur camp down in Red Dust writes them. They cannot spell. It has never mattered.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'letter', marks: [
      at('furCamp', 'A trapper writes it on the back of a price list, with his tongue between his teeth. He reads it to you. It says that you are tall.'),
      at('gate', 'Steward Lin puts on his spectacles, reads both sides, and laughs at something in the price of otter.'),
    ], spoilt: { wet: 'You fell in a drift, and it is now a letter from nobody about nothing. The trapper is happy to write you another. This time you are also handsome.' } }],
    end: '“The family has been introduced to a great many people this year as tall,” he says, and stands aside. “We have only ever wanted to know whether somebody would go and ask.”',
  },
  {
    id: `${L}:courtOfTheKangFamily.table`, title: 'Where everybody sits', land: L, when: { hours: [16, 20], done: [`${L}:courtOfTheKangFamily.letter`] },
    asks: ['Four generations eat at one long table, and tonight you have been asked to put out the name sticks. “It has only gone wrong once,” says Steward Lin. “That is why there is a Kang family in Kunlun.”'],
    parts: [{ is: 'solve', says: '“Old Master Kang at the head. The horse doctor at the foot, because of his boots. Aunt Rong must be able to kick Uncle Wu, so she is next to him. The baby goes next to Old Master Kang, who says that he does not want it there. Uncle Wu is not to be next to the horse doctor. They would talk.” Begin at the head.', right: ['master', 'baby', 'wu', 'rong', 'doctor'], wrong: 'Steward Lin shuts his eyes. “I can hear the shouting from here,” he says, and hands you back the sticks.', turns: [
      { id: 'wu', label: 'Uncle Wu' }, { id: 'doctor', label: 'The horse doctor' }, { id: 'baby', label: 'The baby' }, { id: 'rong', label: 'Aunt Rong' }, { id: 'master', label: 'Old Master Kang' },
    ] }],
    end: 'There is no shouting. Halfway through the fish Old Master Kang is seen to put a dumpling into the baby. Your own stick turns out to have been there all along, next to Aunt Rong. She has a kick like a pony.',
  },
  {
    id: `${L}:courtOfTheKangFamily.yard`, title: 'Three targets from the saddle', land: L, gives: { art: 'cat_gong_willowLeafArrow' }, when: { hours: [7, 18], done: [`${L}:courtOfTheKangFamily.letter`] },
    asks: ['“You do not shoot from a horse,” says Master Rao, who teaches the children. “You shoot from the one moment when all four feet are off the ground. It comes round quite often. Do not go looking for it.”'],
    parts: [
      { is: 'marks', says: 'First without a bow. Once round the yard, and say “now” each time.', inOrder: true, marks: [at('now1', '“Late,” says Master Rao.'), at('now2', '“Late.”'), at('now3', '“Early! Good. Now you have been on both sides of it.”')], spoilt: { fell: 'The horse stops and waits for you with its head turned. It is used to children. Begin again.' } },
      { is: 'marks', nextDay: true, says: 'Now with the bow. Three straw men, one after the other, at a canter.', inOrder: true, within: 45, holding: 'bow', marks: [{ id: 'mount' }, at('target1', '“Do not look back at it!” shouts Master Rao. “It was good! Do not look back!”'), { id: 'target2' }, { id: 'target3' }], spoilt: { fell: 'A very small Kang rides over to ask whether you are all right. She does not get off to do it. Begin again.' } },
    ],
    end: 'The third arrow is in the straw before you have thought about it. “That one,” says Master Rao. “Whoever shot that one, bring them back tomorrow.”',
  },
  {
    id: `${L}:courtOfTheKangFamily.cousins`, title: 'Two cousins and a chair', land: L, keep: { yi: 'a horseshoe from Kang Yi', shuo: 'a horseshoe from Kang Shuo', both: 'half a horseshoe, with the other half promised' }, use: { yi: { is: 'map', place: 'southernWilds:tentsOfLongGrass', name: 'The Tents of Long Grass' }, shuo: { is: 'show', to: `${L}:courtOfTheKangFamily.hai`, says: 'Groom Hai turns it over. “That is off the one that he gave to the man who was sad,” he says. “It came back last week, with the man on it. He was better, and he wished to return the horse.” He hands you the shoe. “In all my time nobody has ever returned a horse,” he says.' }, both: { is: 'show', to: `${L}:courtOfTheKangFamily.grandmother`, says: 'Grandmother Kang puts down her bowl, feels about in her sleeve, and lays the other half next to yours. They fit. “I have had that by me for more than fifty years,” she says, “in case anybody should ask.” She puts hers away again. “Eat something,” she says.' } }, when: { done: [`${L}:courtOfTheKangFamily.table`] },
    asks: ['Old Master Kang means to give up the big chair in the spring. He has two grandchildren who could have it, born in the same week. They have stopped speaking, and have both begun to be very polite to the grooms.'],
    parts: [
      { is: 'marks', says: 'Go round, and listen.', marks: [
        at('yi', '“Shuo would give it all away,” says Kang Yi. She is mending a bridle that a groom should be mending. “He gave a man a horse because the man was sad.”'),
        at('shuo', '“Yi would run it like a sum,” says Kang Shuo. “She would be right every time. Have you ever lived with that?”'),
        at('groom', '“She buys them, and he gets them to eat,” says Groom Hai. “I have said so for years, to the horses.”'),
      ] },
      { is: 'choose', says: 'Old Master Kang has had your chair put next to his. “You are not family,” he says, “so you cannot be cut off. Who?”', options: [
        { id: 'yi', label: 'Kang Yi', says: 'She goes red, and then she sends for the accounts. The first thing that she puts her name to is a line for “horses, given away, one a year”. She has written her cousin’s name beside it. The horseshoe that she gives you has a tent stamped on the inside, for wherever it is that she buys.' },
        { id: 'shuo', label: 'Kang Shuo', says: 'He sits down in the chair and gets up again at once. “There is something under the cushion,” he says. It is thirty years of unpaid bills. By the evening he has gone to find Yi. He took her a horse.' },
        { id: 'both', label: 'Buy a longer chair', says: 'There is a dreadful silence, and then Old Master Kang’s wife, who has not said anything since the soup, says that she has been sitting on half of his for fifty-one years, and that nobody noticed.' },
      ] },
    ],
  },

  // ---- The Man With the Paper Umbrella
  {
    id: `${L}:manWithThePaperUmbrella.rains`, title: 'Three rains', land: L, keep: 'a paper umbrella', use: { is: 'map', place: 'willowmere:rainCupSpring', name: 'Rain Cup Spring' }, gives: { insight: 'rain' }, when: { sky: ['snow'] },
    asks: ['On the range it is snow, and in Willowmere it is rain, and over this field it has not made up its mind. In the middle of the field is a man with a paper umbrella, and round him a dry circle. He moves over. There is just room for two.'],
    parts: [
      { is: 'choose', says: '“Is it far,” he says, “where you are going?”', options: [
        { id: 'far', label: 'Yes', says: '“Good,” he says. “Then there is no hurry.”' },
        { id: 'near', label: 'No', says: '“Then you can stay until it eases,” he says. It does not ease, and you stay all the same.' },
        { id: 'unsure', label: 'I am not sure where it is', says: 'He tips the umbrella a little to your side.' },
      ] },
      { is: 'choose', says: '“Did you leave a window open?” he says.', options: [
        { id: 'yes', label: 'I think so', says: '“Somebody will have shut it,” he says. “Somebody nearly always does. One ought to thank them.”' },
        { id: 'no', label: 'No', says: '“I always wonder,” he says. “I have not had a window for thirty years, and I still wonder.”' },
      ] },
      { is: 'choose', nextDay: true, says: 'It is the second time. He has been watching you come over the field. “Who taught you to walk?” he says.', options: [
        { id: 'mother', label: 'My mother, I suppose', says: '“She will have been bent double,” he says. “Holding both your hands. Every step you take has that in it somewhere.”' },
        { id: 'self', label: 'Nobody. I got up', says: '“And they all clapped,” he says. “Somebody always claps. You were too busy to see who.”' },
      ] },
      { is: 'choose', says: '“What do your hands do,” he says, “when there is nobody to fight?”', options: [
        { id: 'work', label: 'They find something to mend', says: 'He lets you hold the umbrella. There is a rib loose. You have put it right before you see him smiling.' },
        { id: 'nothing', label: 'Nothing. They hang there', says: '“That is rare,” he says, and looks at his own, which has been holding up an umbrella for longer than he will say.' },
      ] },
      { is: 'choose', says: '“What was the last thing that you gave back?” he says.', options: [
        { id: 'thing', label: 'Something that I had borrowed', says: '“And was it lighter afterwards?” he says. “I do not mean the thing.”' },
        { id: 'never', label: 'I cannot remember', says: '“No,” he says, “nor can I.” You both stand and think about it. A great deal of weather goes by.' },
      ] },
      { is: 'choose', nextDay: true, says: 'It is the third time. He nods at the wet field. “If you had been born here,” he says, “what would you have grown?”', options: [
        { id: 'rice', label: 'Rice, like everybody', says: '“You would have been good at it,” he says. “You come back.”' },
        { id: 'tree', label: 'One tree', says: '“Then I could have stood under that,” he says.' },
        { id: 'restless', label: 'Restless', says: 'He laughs so much that you both get wet.' },
      ] },
      { is: 'choose', says: '“There is a stone in Willowmere that asks this better,” he says. “If it stopped now, would you stay?”', options: [
        { id: 'stay', label: 'Yes', says: 'It stops. You had both forgotten that it could. You stand there side by side under a paper umbrella in the sun, like two people who have been told a joke and are waiting for the other to laugh first.' },
        { id: 'go', label: 'No, I should have to get on', says: '“So should I,” he says. He sounds surprised. “Do you know, I believe that I have been waiting for somebody to say so.”' },
        { id: 'ask', label: 'Would you?', says: 'He opens his mouth, and shuts it. In all these rains, nobody has ever asked him anything. He thinks about it with his whole face.' },
      ] },
    ],
    end: 'He puts the handle in your hand and walks away over the field, bareheaded, not fast. He is getting wet, and he holds his face up to it. On the inside of the paper, small and in good ink, somebody has drawn a spring under a leaning roof, and a cup on a chain.',
  },

  // ---- Lowthaw
  {
    id: `${L}:lowthaw.block`, title: 'A block for the south', land: L, pay: { stones: 8 }, again: true, when: { hours: [5, 12] },
    asks: ['Ice is cut in the morning, while it still thinks that it is stone. “Saw it straight, and get it into the straw before it finds out,” says Clerk Pu. She has a pencil behind each ear.'],
    parts: [
      { is: 'marks', says: 'Saw along the four lines.', inOrder: true, holding: 'iceSaw', marks: [{ id: 'line1' }, at('line2', 'The whole pond groans. “That is only the rest of it,” says a cutter. “It is asking where that bit is going.”'), { id: 'line3' }, { id: 'line4' }], spoilt: { cracked: 'It has cracked from side to side with a sound like a door. That one is for the children. Begin a new one.' } },
      { is: 'marks', says: 'Now run.', inOrder: true, within: 60, holding: 'iceBlock', marks: [{ id: 'pond' }, at('ramp', 'It has begun to sweat, and so have you.'), { id: 'straw' }] },
    ],
    end: 'She lays her cheek against it and writes down a number. It will be a cold drink in Red Dust in the seventh month, for somebody who will say that it is not as cold as last year’s.',
    later: { asks: ['“One for the south,” says Clerk Pu. “Straight, and then quick. The saw is where you left it.”'], ends: ['Clerk Pu counts it in. Then she counts the whole row again, because you spoke to her.', 'This one has a small fish in it, near the bottom. She writes it down as ice.', 'It goes in at the end of the row. A cutter gives you half of his hot turnip, and you eat it with your gloves on.'] },
  },
  {
    id: `${L}:lowthaw.thaw`, title: 'When will the pond go?', land: L, pay: { itemId: 'lotus_root_congee' }, again: true, when: { hours: [11, 21] },
    asks: ['Everybody in Lowthaw has a bowl of soup on it, and the whole village has stopped speaking to Old Ba, who won last year. He says that anybody could have known. You only have to look.'],
    parts: [{ is: 'guess', tries: 2, says: 'Four days are chalked up on the inn’s wall. Which would you put a bowl on?', wrong: 'Auntie Bo chalks your name under it. Behind her somebody very quietly pushes his own bowl towards himself.', among: [
      { id: 'soon', label: 'Before the week is out', tell: 'The children have been told that they may still slide on it. Not one of their mothers has gone indoors.' },
      { id: 'moon', label: 'At the full moon', tell: 'Clerk Pu has ordered straw for eleven more days. She has never in her life ordered too much.' },
      { id: 'swallows', label: 'When the swallows are back', tell: 'Old Ba has mended the nest over his door. He has not said anything to anybody. He has just mended it.' },
      { id: 'late', label: 'Not for a long time yet', tell: 'The ducks have gone back to sleeping in the stable. They have moved the ox over.' },
    ] }],
    end: '“Well, he is no better than he was,” says Auntie Bo, of nobody in particular, and fills your bowl. There is a certain amount of meat in it that the losers will not have had.',
    later: { asks: ['The four days have been wiped off the inn’s wall and chalked up again. Somebody has seen something, and is not saying what.'], ends: ['Auntie Bo gives you your soup, and tells you to eat it before it is as cold as the pond.', 'Old Ba looks at what you have chosen, and groans, and moves his bowl next to yours.', '“That is what the carter says,” says Auntie Bo. “And he is never awake to see it.” She fills your bowl all the same.'] },
  },
  {
    id: `${L}:lowthaw.ride`, title: 'South with the cart', land: L, when: { hours: [18, 23] },
    asks: ['Carter Long goes down to Twin Ropes by night, when it is cold. He has twelve blocks, one ox, and a place on the box. “You can keep me awake,” he says. “The last one sang.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('box', 'He gives you half of the blanket. The ox looks round to see who it is.'),
      at('hill', 'You get down and hold the wheel on the slope. The ice leans on you like a drunk.'),
      at('ford', '“I had a load go at this ford, in my father’s time,” he says. “All twelve. They went off down the river in the moonlight, one behind the other, and I said that it was pretty. He hit me with his hat.”'),
      at('twinRopes', 'The ice house at Twin Ropes. Twelve blocks go in, and are counted, and are twelve.'),
    ], spoilt: { fell: 'You went to sleep and fell off the box. The ox noticed. Begin again another night.', slid: 'You let go of the wheel, and the load has gone through the hedge. You spend the rest of the night in the hedge.' } }],
    end: 'It is getting light. On the way home there is nothing to keep cold, so he lets the ox choose the pace, and it turns out that the ox has been in no hurry for years.',
  },
  {
    id: `${L}:lowthaw.oldest`, title: 'The oldest ice in Lowthaw', land: L, gives: { insight: 'ice' }, when: { hours: [8, 20], done: [`${L}:lowthaw.block`] },
    asks: ['In the third ice house, behind the rest, stands one block that is in the book every year and has never been sold. “You may sit with it,” says Clerk Pu. “Shut the door after you. No, from the inside.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('block', 'It is dark, and it smells of hay. You sit down in the straw with your back against it.'),
      { id: 'cold', after: 35, says: 'It is cold in the way that a bell is loud: there does not seem to be any edge to it.' },
      { id: 'hand', after: 35 },
    ], spoilt: { light: 'Somebody opened the door to ask whether you were cold. You were just getting somewhere. Begin again.' } }],
    end: 'Your eyes have got used to it. Deep in the block, as clear as on the day, is the print of a hand, pressed there when it was still water. It is a man’s hand. Beside it there is a very small one. “I was two,” says Clerk Pu, through the door.',
  },

  // ---- The Three Blanket House
  {
    id: `${L}:threeBlanketHouse.blanket`, title: 'As far as you mean to go', land: L, when: { hours: [6, 22] },
    asks: ['“One blanket for the next lamp, two for the pass,” says Landlady Nie. “Three if you do not know. I do not charge for them. I want them back.”'],
    parts: [
      { is: 'choose', says: 'She has her hand on the pile. How far do you mean to go?', options: [
        { id: 'one', label: 'To the next lamp', says: 'She gives you one, and looks at you, and then gives you a second. “I have heard that before,” she says.' },
        { id: 'two', label: 'Over the pass', says: 'She gives you two, and does up the top button of your coat, which you had been meaning to leave open.' },
        { id: 'three', label: 'I do not know', says: '“Then you are the only one today who has thought about it,” she says. The third one is red, and has been darned so often that it is mostly darning.' },
      ] },
      { is: 'marks', says: 'Spend a night with it, out at the high halt.', inOrder: true, holding: 'blanket', marks: [{ id: 'halt', hours: [19, 4], says: 'You are not cold. It smells of soup and mules, and of whoever had it last.' }, { id: 'dawn', hours: [5, 9], says: 'In the first light you see that somebody has sewn a word into the hem. It says “Back”.' }], spoilt: { left: 'You came down in the middle of the night, telling yourself that it was for the blanket’s sake. Go up again.' } },
      { is: 'marks', nextDay: true, says: 'Take it back to her.', holding: 'blanket', marks: marks('counter') },
    ],
    end: 'She shakes it out at the door, folds it, and puts it on the pile. Then she turns to a wall of small nails, and takes down a tag, and drops it into a jar. There are some tags on the wall that are quite brown.',
  },
  {
    id: `${L}:threeBlanketHouse.passes`, title: 'Which way is open?', land: L, pay: { stones: 5 }, again: true, when: { hours: [6, 20] },
    asks: ['Hu Da and Hu Er carry over the passes for a living, and have come in by one of them. They will not say by which: a porter’s road is his own business. There is a party of nuns at the door who would dearly like to know.'],
    parts: [{ is: 'guess', tries: 2, says: 'Four ways up, and three of them are shut today. Look at the brothers. Which one is open?', wrong: 'They are back within the hour, white to the waist. They are very forgiving about it. You would prefer them not to be.', among: [
      { id: 'east', label: 'The Hold road', tell: 'There is pepper in Hu Er’s beard. There is only one place on this side of the range where they put pepper in the soup.' },
      { id: 'wood', label: 'The way through Pinewatch', tell: 'Hu Da is picking his teeth with something. It is long, and green, and has a bit of bark on it.' },
      { id: 'steam', label: 'The path by Warmwater', tell: 'Both of them are pink, and their fingernails are clean.' },
      { id: 'high', label: 'The high track', tell: 'They are talking much too loudly, like people who have had the wind in their ears since yesterday.' },
    ] }],
    end: 'You tell the nuns. They bless you, and then, after a look at each other, they bless the two Hus as well. Hu Er asks whether it washes off.',
    later: { asks: ['The two Hus have just come in, and are saying nothing about it. There is somebody at the door who would like to know which way.'], ends: ['It is a man with a cage of hens. An hour later you can still hear them, a long way up, so it must be open.', 'It is a wedding party, and it is late. The bride goes in front with a shovel.', 'It is an old man by himself. Hu Da looks at him, and sighs, and picks up his bag, and goes back the way that he came.'] },
  },
  {
    id: `${L}:threeBlanketHouse.mule`, title: 'Four shoes for Duchess', land: L, pay: { itemId: 'iron_ore' }, again: true, when: { hours: [7, 18] },
    asks: ['“She does not kick,” says Smith Guo, who has a dent in him. “She only objects to being noticed. Hold up her feet for me, and talk about something else. And whatever you do, do not look her in the eye.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'hoof', marks: [
      { id: 'front1', says: 'You ask Smith Guo how his mother is. Two nails are in before anybody has noticed.' },
      { id: 'front2', after: 8, says: 'His mother is very well. She has been at the plum wine. Duchess has one ear back, and is listening.' },
      { id: 'back1', after: 8, says: 'You have run out of mother. You tell them both about the price of rice.' },
      { id: 'back2', after: 8 },
    ], spoilt: { looked: 'You looked. There is a short and very busy time, and then you are both sitting in the snow with a shoe each. Begin again.' } }],
    end: 'Duchess walks up and down the yard and listens to herself. Then she comes and stands next to you with her face turned away. It is a great honour, says Smith Guo, and it will be your hat that she is after.',
    later: { asks: ['It is Duchess again, all four feet. “Talk about something else,” says Smith Guo, “and do not look her in the eye.”'], ends: ['She has your hat before you have straightened your back. Smith Guo says not to pull.', 'She leaned on you for the whole of the last foot. Smith Guo says that she has put on weight, and then says very quickly that she has not.', 'She walks out into the yard, finds the one patch of ice, and goes round it.'] },
  },

  // ---- The Hollow of the Xiong
  {
    id: `${L}:hollowOfTheXiong.smoke`, title: 'Smoke where there is no house', land: L, when: { realm: 2, sky: ['clear'], hours: [7, 18] },
    asks: ['On a still day fourteen thin threads of smoke stand up out of the rocks east of the kite jump. The maps have nothing there. The rock goes all the way round.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('rim', 'From the rim you see roofs, and a pond with a bridge, and somebody hanging out sheets. You lie flat. The somebody waves.'),
      at('crack', 'There is a crack in the rock. It has been swept.'),
      at('snare', 'A string across the path, at the height of an ankle, with a small bell on it. Next to it, for people who can read, is a sign: “Bell.”'),
      at('watch', 'A girl is sitting on the watch hut with her legs hanging down. “I had you at the rim,” she says.'),
    ], spoilt: { rang: 'You stepped over the string, and there was a second string. Everybody in the hollow goes quietly indoors. Come round by the rim again.' } }],
    end: '“You are the first since the pedlar,” she says. “I was not born for the pedlar. Would you mind if I shouted? I have been practising.” She shouts. Thirty people come out to look at you, and somebody drops a plate.',
  },
  {
    id: `${L}:hollowOfTheXiong.carve`, title: 'Ice that does not melt', land: L, keep: { hare: 'a hare of ice that does not melt', cup: 'a cup of ice that does not melt', door: 'a very small door of ice that does not melt' }, use: { hare: { is: 'shelf', line: 'A hare of ice, sitting up, with one ear bent. You have put a cloth under it, and the cloth has never been wet. On hot days people come in to stand near it, and talk about something else.' }, cup: { is: 'show', to: 'mirageSands:duneThatRuns.kuai', says: 'Old Kuai pours three stones’ worth of water into it, and waits, and drinks it. He holds it in his mouth for a long time before he lets it go down. “All these years I have been robbing people,” he says, “and that is what they thought they were paying for.”' }, door: { is: 'opens', at: `${L}:lastchimney.thresholds`, says: 'You set it on the last threshold, the one by the chimney. It is as high as your thumb, and it opens and shuts. The wind comes up through the orchard as far as the little door, stops there, and goes round.' } }, when: { realm: 2, done: [`${L}:hollowOfTheXiong.smoke`] },
    asks: ['“It is only ice,” says Xiong Heng. “It does not melt because nobody has frightened it. You carve it as though you had all day. If you have not got all day, come back when you have.”'],
    parts: [
      { is: 'marks', says: 'Choose your block by laying your bare hand on it. Do not press.', inOrder: true, marks: [at('hand1', 'It sticks to you. That one is still angry about something.'), at('hand2', 'It is wet at once. That one gives in too soon.'), { id: 'hand3', after: 15, says: 'Nothing happens. You and the ice are both waiting to see what the other will do. Xiong Heng nods.' }] },
      { is: 'marks', nextDay: true, says: 'Take off what is not wanted, a shaving at a time.', inOrder: true, holding: 'chisel', marks: [{ id: 'cut1', after: 12 }, { id: 'cut2', after: 12, says: 'You stop to blow on your fingers. He shakes his head. Not on the ice’s side.' }, { id: 'cut3', after: 12 }], spoilt: { hurried: 'It has cracked, and there is water running out of the crack, as if it had begun to cry. He gives you a new block, and sits down between you and the window, so that you cannot see how late it is. Begin again.' } },
      { is: 'choose', says: 'There is something in it now. It could still become one of several things. What do you make of it?', options: [
        { id: 'hare', label: 'A hare', says: 'It sits up, with one ear bent. You did not mean the ear. The whole carving hall agrees that it is the ear that does it.' },
        { id: 'cup', label: 'A cup', says: 'Xiong Heng fills it with hot tea and gives it to you. The tea steams, and your lips stick to the rim. It takes the two of you a moment to get you off it.' },
        { id: 'door', label: 'A door, as big as your thumb', says: 'It opens and shuts. Nobody in the hall says anything. Somebody’s grandmother holds it up to the light, and looks through it for a long time, first one way and then the other.' },
      ] },
    ],
  },
  {
    id: `${L}:hollowOfTheXiong.letter`, title: 'One letter, out', land: L, when: { realm: 2, done: [`${L}:hollowOfTheXiong.smoke`] },
    asks: ['Coldforge has bought carvings for sixty years from a crate that is left under a certain rock. Nobody there has ever asked. Xiong Lan has written them a letter. “It has taken me since the spring,” she says. “It is four words.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'letter', marks: [
      at('bridge', 'Old Xiong Bai is standing on the bridge. He thinks that nothing should ever leave the hollow but the crate. He looks at the letter, and at the pond, and says that it is a pity he saw nothing.'),
      at('rock', 'This is the rock. There is a coin under it that has been there for years, and a note: “Whose are these? They are so good.” It was never collected.'),
      at('coldforge', 'The forewoman at Coldforge opens it with a black thumb. “We are the Xiong,” she reads.'),
    ], spoilt: { opened: 'It was not sealed, and you read it. She knows at once, by the way that you hold it. “Then I shall write another,” she says. That will be the autumn. She sighs, and gives it back to you. Begin again.' } }],
    end: 'She turns it over, to see whether there is more. Then she goes to the bench where the last carving stands, with her whole shift looking on, and says to it, rather loudly: “How do you do?”',
  },
  {
    id: `${L}:hollowOfTheXiong.outside`, title: 'What is it like out there?', land: L, when: { realm: 2, done: [`${L}:hollowOfTheXiong.letter`] },
    asks: ['Fifteen of them would like to go out, and fifteen would not, and it has been so for sixty years, though they are not the same fifteen. Tonight both sides have asked you to supper. They have pushed two tables together. There is still a gap.'],
    parts: [{ is: 'choose', says: '“Do not tell us that it is good, or that it is bad,” says Xiong Lan. “Everybody who comes tells us one of those. Tell us one thing about it.”', options: [
      { id: 'soup', label: 'Every inn puts something else in soup', says: 'It is very quiet. “What sort of something?” says Old Xiong Bai. By midnight you have got as far as Red Dust, and he has written down the word “pepper”.' },
      { id: 'lost', label: 'You are lost a good deal of the time', says: 'Those who wanted to stay nod. Then one of those who wanted to go says, “How do you stop?” You say that you ask somebody. They all look at each other. In thirty lives, none of them has ever once been able to.' },
      { id: 'nobody', label: 'Most people there do not know you', says: '“Nobody?” says the girl from the watch. She has gone pink with longing. Beside her an old man has gone white. They are both looking at you as if you had said the same thing.' },
    ] }],
    end: 'Nothing is decided. It is only that the next morning somebody has taken down the string with the bell on it, and somebody has put it up again, and tied it in a bow.',
  },

  // ---- The Painter of One Mountain
  {
    id: `${L}:painterOfOneMountain.ink`, title: 'Grind the ink and hold the paper', land: L, when: { realm: 1, hours: [6, 17] },
    asks: ['Master Hao does not turn round. “You are standing in the lower left,” he says. “If you must be here, be useful. The stone is by your foot. Slowly. I paint with whatever temper it was ground in.”'],
    parts: [
      { is: 'marks', says: 'Grind until he tells you to stop.', inOrder: true, holding: 'inkstick', marks: [{ id: 'ink1', after: 15, says: '“Impatient,” he says, looking at it. He tips it out into the snow.' }, { id: 'ink2', after: 25, says: '“Trying to please,” he says, and tips it out.' }, { id: 'ink3', after: 25, says: 'You had begun to think about something else. “There,” he says. “Who is that? That is somebody.”' }] },
      { is: 'marks', says: 'Hold down the paper. The wind would like it too.', inOrder: true, marks: [{ id: 'corners' }, { id: 'done', after: 45 }], spoilt: { flew: 'It has gone. It goes up over the ridge, quite white, turning over, and he watches it out of sight. “That is the best one this year,” he says. Begin again with a new sheet.' } },
    ],
    end: 'He has painted the mountain in the time that it takes to say so. He looks at it, and at the mountain, and folds it up small, and puts it under the short leg of the table.',
  },
  {
    id: `${L}:painterOfOneMountain.four`, title: 'What changed?', land: L, when: { realm: 1, done: [`${L}:painterOfOneMountain.ink`] },
    asks: ['In ninety years he has kept four. They hang in a row, oldest first, all from the same stool. “People say that it is the same picture,” says Master Hao. “My brother says so. He paints with ash. I ask you.”'],
    parts: [{ is: 'solve', says: 'From the first to the second, it is something that fell. From the second to the third, it is something that people did. From the third to the fourth, it is something that was always there, and had never been lit. Name the three, in that order.', right: ['pine', 'smoke', 'mouth'], wrong: '“You are looking at my brush,” he says. “Look at the hill.” Begin again from the first picture.', turns: [
      { id: 'snowline', label: 'The snow, which comes lower' }, { id: 'smoke', label: 'A thread of smoke in the pass' }, { id: 'moon', label: 'The moon, on the other side' }, { id: 'pine', label: 'A pine on the left ridge' }, { id: 'mouth', label: 'A blue spot at the foot of the ice' }, { id: 'bird', label: 'A bird' },
    ] }],
    end: '“I took that for a slip of the brush,” he says of the blue spot. “I nearly threw it out. Then I saw it again: late in the day, with the sun low and in under the ice. It is a mouth. I am too old to go and look down its throat. You are not.”',
  },
  {
    id: `${L}:painterOfOneMountain.light`, title: 'Until the light goes', land: L, gives: { insight: 'painting' }, when: { realm: 1, hours: [14, 18], sky: ['clear'], done: [`${L}:painterOfOneMountain.four`] },
    asks: ['“Today I am not painting,” says Master Hao. “I do that as well. There is a second stool. If you say that it is beautiful you will have to go.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('stool', 'It is white, and quite flat, like something cut out.'),
      { id: 'gold', after: 40, says: 'Now it has a side to it. He grunts. You had both been about to say something.' },
      { id: 'blue', after: 40, says: 'The blue comes up from below, like water in a jug. It has got to the shoulder.' },
      { id: 'dark', hours: [18, 21] },
    ], spoilt: { left: 'You went in for your gloves, and the mountain went on without you. Another day.', spoke: '“Yes,” says Master Hao, “I know. Good night.”' } }],
    end: 'It is not there. You can feel where it is. “Ninety years,” he says, getting up in three stages, “and I have never caught it going.”',
  },

  // ---- The Monkeys’ Bath
  {
    id: `${L}:monkeysBath.rank`, title: 'Who gets in first', land: L, when: { hours: [6, 20] },
    asks: ['Three pools, one above the other, and a queue. It is a very well-behaved queue. Nobody has sat down on the step that is left for you, and all of them are pretending not to have seen you look at the top pool.'],
    parts: [{ is: 'solve', says: 'The one with the torn ear gives way only to the old grey one. The mother gives way to the torn ear, and to nobody else but the grey. The twins always give way to the mother. The fat one gives way to everybody, and sighs. Who goes in after whom?', right: ['grey', 'torn', 'mother', 'twins', 'fat'], wrong: 'There is a scream, a splash, and a silence in which seven red faces look at you. They all get out, shake themselves, and queue up again from the beginning.', turns: [
      { id: 'mother', label: 'The mother, with the baby' }, { id: 'fat', label: 'The fat one' }, { id: 'grey', label: 'The old grey one' }, { id: 'twins', label: 'The twins' }, { id: 'torn', label: 'The one with the torn ear' },
    ] }],
    end: 'And after the fat one, with a yard of clear water round you, comes you. The fat one looks back over his shoulder. For the first time in his life there is somebody behind him.',
  },
  {
    id: `${L}:monkeysBath.place`, title: 'Moved up a place', land: L, when: { hours: [6, 20], done: [`${L}:monkeysBath.rank`] },
    asks: ['The lowest pool is about as warm as tea that somebody has forgotten. It has a good deal of hair in it. This is where one begins.'],
    parts: [
      { is: 'marks', says: 'Get in at the bottom, and do not look as if you minded.', inOrder: true, marks: [{ id: 'low' }, { id: 'waited', after: 30, says: 'The fat one moves over. It is a matter of an inch.' }], spoilt: { stole: 'You only wanted to see how warm the middle one was. Nobody screams. When you get out, your boots are gone, and seven monkeys are looking at seven different things. You find them in a tree. Begin again tomorrow, or now, if you have the face for it.' } },
      { is: 'give', nextDay: true, says: 'Today you bring something. The old grey one will not look at it. That does not mean that he has not seen it.', gives: [[{ itemId: 'lotus_seed_cake', qty: 1 }], [{ itemId: 'steamed_spirit_rice', qty: 2 }], [{ itemId: 'spirit_rice', qty: 7 }]] },
      { is: 'marks', nextDay: true, says: 'It is the third morning. Get in, and see.', inOrder: true, marks: [{ id: 'low', says: 'You have one foot in when somebody takes hold of your ear.' }, { id: 'top' }] },
    ],
    end: 'You are led up past the middle pool, past the torn ear, who looks the other way, and put down in the hottest water you have ever sat in. Then the old grey one turns his back to you and waits. It takes you a moment. You begin to look for fleas.',
  },
  {
    id: `${L}:monkeysBath.soak`, title: 'A morning in the top pool', land: L, gives: { body: true }, again: true, when: { hours: [6, 20], done: [`${L}:monkeysBath.place`] },
    asks: ['There is a place for you between the grey one and the torn ear. The rule is that nobody gets out before somebody else does.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'in', says: 'Every bone that you own says “ah”.' }, { id: 'hot', after: 30, says: 'Your face has gone the same colour as everybody else’s.' }, { id: 'out', after: 30 }], spoilt: { early: 'You got out first. There is a rattle of teeth, which is laughter. Get back in and begin again.' } }],
    end: 'It is one of the twins who gives in. You all watch him go. Then there is a general rush for the towel rail, and you get a corner of something that was once a flag.',
    later: { asks: ['They move up for you, between the grey one and the torn ear. Nobody gets out before somebody else does.'], ends: ['It is the fat one who gives in, down in the lowest pool. After some looking at each other everybody agrees that it counts.', 'It is the torn ear. He gets out slowly, as if he had meant to, and falls over the towel rail.', 'It is the mother, because the baby has gone off with the towel. The grey one has a look through your hair while you wait.'] },
  },

  // ---- The Elder’s Larder
  {
    id: `${L}:eldersLarder.swap`, title: 'Food for food', land: L, pay: { itemId: 'wolf_pelt' }, when: { realm: 2 },
    asks: ['Meat hangs under the cliff in rows, sorted by size. Something the shape of a haystack is sitting in front of it, and has seen you, and is waiting to find out what sort of person you are.'],
    parts: [
      { is: 'give', says: 'Hold it out where it can be seen, and put it down on the flat stone.', gives: [[{ itemId: 'roast_beast_meat', qty: 2 }], [{ itemId: 'beast_meat', qty: 5 }], [{ itemId: 'frost_dumplings', qty: 1 }]] },
      { is: 'marks', says: 'Now go back ten steps, and sit down in the snow, and be a haystack too.', inOrder: true, marks: [{ id: 'back' }, { id: 'taken', after: 25, says: 'It eats everything, and then, very thoughtfully, the string.' }], spoilt: { stood: 'You stood up. All three of them stand up. They have a great deal more to stand up with. Sit down again, slowly.' } },
    ],
    end: 'It lumbers off along the row, thinks better of a haunch, and takes down something from the very back. You are given it in both hands. It is a wolf skin, with the wolf very neatly eaten out of it.',
  },
  {
    id: `${L}:eldersLarder.coat`, title: 'A nest of coats', land: L, when: { realm: 2, done: [`${L}:eldersLarder.swap`] },
    asks: ['The cub sleeps in a nest, and the nest is made of coats. In Frostmarch Hold they speak bitterly about those coats. From where you sit you can see one with a blue collar, and a name sewn into it.'],
    parts: [
      { is: 'marks', says: 'It is a matter of putting something else there first. Your own will do.', inOrder: true, marks: [at('own', 'You take off your coat. The wind has a good look at you.'), { id: 'tuck', after: 15, says: 'You tuck it in on one side and draw the other out, a sleeve at a time. The cub holds on to the last button in its sleep. You wait. It lets go.' }], spoilt: { woke: 'It opened one eye and wailed, and there were three of them round you before you could think of an excuse. They were only worried. Creep back and begin again.' } },
      { is: 'marks', says: 'Take it to the Hold. The name in it is Shen Kai.', holding: 'coat', marks: marks('hold') },
    ],
    end: 'Shen Kai puts his face into it. “Wet dog,” he says with great happiness, “and, what is that, honey?” Then he looks at you, in your shirt, and at the weather, and slowly begins to take it off again. You will not hear of it. He goes indoors and comes out with his father’s.',
  },
  {
    id: `${L}:eldersLarder.raid`, title: 'The back row', land: L, when: { realm: 2, hours: [22, 4] },
    asks: ['At the back of the larder, behind the meat, there is a jar. It has a lid tied down with cloth. No yeti ever tied that knot. They are asleep, all three, in a heap, and the heap is snoring in turns.'],
    parts: [
      { is: 'marks', says: 'When the heap breathes out, move. When it breathes in, do not.', inOrder: true, marks: [at('wall', 'Along the wall. The stones have been stacked by somebody with very large hands and very high standards.'), at('row1', 'Under the first row. Something drips on your neck.'), at('jar', 'It is sealed with the stamp of the monastery kitchen. “Honey. Hands off, Brother Dan.”')], spoilt: { woke: 'The snoring stopped. You run, in snow up to your thighs, with something very large behind you that is not really trying. It throws your hat after you. They will remember this. Begin again, if you dare.' } },
      { is: 'choose', says: 'You have it under your arm. One of the three has rolled over. It is the smallest of the old ones, and its eyes are open. It does not make a sound. It is only looking at the jar.', options: [
        { id: 'put', label: 'Put it back', says: 'It watches you tie the knot again. Then it shuts its eyes. In the morning, the length of a stone’s throw from where you slept, there is a hat full of frozen berries. It is your hat.' },
        { id: 'share', label: 'Open it, and hold it out', says: 'Its hand is as big as the jar. It puts in one finger, and you put in one finger, and you both sit there in the middle of the night, not looking at the other two.' },
        { id: 'take', label: 'Go', says: 'It lets you. The monastery is delighted. But on the next clear day, as you cross the pass, a snowball the size of a calf comes down exactly where you would have been. You look up. There are three of them on the ridge, and one small one, clapping.' },
      ] },
    ],
  },

  // ---- The Lotus Steps
  {
    id: `${L}:lotusSteps.bed`, title: 'Bed nine', land: L, keep: 'a snow lotus of your own growing, dried', use: { is: 'show', to: 'cloudpiercer:stillrainMonastery.sheng', says: 'Brother Ansheng does not reach for it at once. “You grew this,” he says. “One can tell. The picked ones look surprised.” He lays it in the drawer with the jade for as long as it takes to drink a cup of tea, so that it may hear how quiet it is in there, and gives it back to you.' }, when: { realm: 2, hours: [6, 19] },
    asks: ['“Everybody who comes would like to pick one,” says Brother An. “Would you like to grow one? It is the same flower, but you will not enjoy it so much. You will be worrying.”'],
    parts: [
      { is: 'marks', says: 'Take the snow off the leaves with the feather. Do not blow. They think that it is spring.', holding: 'feather', marks: [{ id: 'leaf1' }, { id: 'leaf2' }, at('leaf3', 'There is a beetle asleep on this one, with snow on it. You do the leaf, and then you do the beetle.'), { id: 'leaf4' }, { id: 'leaf5' }, at('leaf6', '“You were talking to it,” says Brother An. You had thought that you were breathing.')], spoilt: { pressed: 'You leaned on it. A leaf that thick should not snap like a biscuit, and it does. Brother An takes it indoors to put a splint on it. Begin again.' } },
      { is: 'guess', nextDay: true, tries: 2, says: 'There are four buds, and the root can feed one. Three must come off today. Which one stays?', wrong: 'Brother An has put his hand over yours before the knife moves. “Ask it again,” he says.', among: [
        { id: 'tall', label: 'The tall one', tell: 'The tall one has its back to the wind and has let the others stand in it.' },
        { id: 'small', label: 'The small one at the back', tell: 'The small one is warm. You had to take your glove off to find that out.' },
        { id: 'red', label: 'The one with a red edge', tell: 'An ant has walked over three of them without stopping. It is sitting on the red one now, washing its face.' },
        { id: 'low', label: 'The one that touches the stone', tell: 'The snow has melted round the low one in a ring about as wide as a coin.' },
      ] },
      { is: 'marks', nextDay: true, says: 'It ought to be today. Sit with it.', inOrder: true, marks: [{ id: 'sit' }, { id: 'open', after: 40 }] },
    ],
    end: 'It does not open while you are looking. You look round, because Brother An has said something about tea, and when you turn back it is open. “They all do that,” he says. “I say it on purpose.”',
  },
  {
    id: `${L}:lotusSteps.novice`, title: 'Somebody is talking in the drying loft', land: L, when: { realm: 2, hours: [17, 21] },
    asks: ['The voice is low and quick. “I am not saying that I hate it,” it says. “I am only saying that it is four in the morning, every morning, and the gong is next to my head.” There is nobody up there with him but the flowers.'],
    parts: [{ is: 'choose', says: 'He has stopped. He has heard the ladder creak. What do you do?', options: [
      { id: 'cough', label: 'Cough, and come up slowly', says: 'When your head comes through the hatch, Novice Xin is counting stalks, scarlet to the ears. He counts forty twice. “They do not mind,” you tell him. He thinks about it. “No,” he says. “They never have.”' },
      { id: 'answer', label: 'Answer, in a flower’s voice', says: '“Then move the gong,” you say, very small and dry. Nothing moves. Then somebody laughs until he has to sit down among the orchids. The next day the gong is hanging outside Brother An’s door, and nobody can say how it came there.' },
      { id: 'go', label: 'Go down again, without a sound', says: 'You tread on every rung at the side, where it does not speak. Halfway across the yard you hear him begin again. “Now,” he says, “where was I?”' },
    ] }],
  },
  {
    id: `${L}:lotusSteps.soup`, title: 'Soup for a man who is counting', land: L, when: { realm: 2, hours: [10, 16] },
    asks: ['“There is a brother on the terrace over the monastery who will not come down to eat, in case he misses one,” says Brother Mu. He ties the lid on. “It takes the fast ones two minutes. Do not tell him what is in it. He will want to know how many.”'],
    parts: [{ is: 'marks', inOrder: true, within: 120, holding: 'soupPot', marks: [{ id: 'falls' }, { id: 'steps', says: 'It is slopping. You have begun to walk with your knees bent, like a thief.' }, { id: 'terrace' }] }],
    end: 'The monk on the terrace takes the pot without taking his eyes off the sky. “Eleven thousand and six,” he says, which may be thank you. He drinks it standing. There were nineteen lotus seeds in it. He mentions that as you go.',
  },

  // ---- The Temple of the Falling Water
  {
    id: `${L}:templeOfTheFallingWater.signs`, title: 'What was that?', land: L, again: true, when: { hours: [6, 20] },
    asks: ['The river is too loud for talking, and so the four monks have talked with their hands for two hundred years. The oldest of them comes out of the water hall, looks straight at you, and says something with both arms.'],
    parts: [{ is: 'guess', tries: 2, says: 'He says it again, slower, as people do to strangers. What does he mean?', wrong: 'You nod, and do it. All four of them stop what they are doing to look. One has to go and lean on the bell frame.', among: [
      { id: 'tea', label: 'The tea is ready', tell: 'He holds one hand flat, walks two fingers over it, and lets them sit down.' },
      { id: 'head', label: 'Mind your head', tell: 'He draws a line in the air a little lower than your hat, and winces.' },
      { id: 'sweep', label: 'It is your turn to sweep', tell: 'He points to himself, then to yesterday, over his shoulder, and then to you.' },
      { id: 'fell', label: 'Somebody has dropped a sandal in', tell: 'He lifts one foot, and looks downstream with real grief.' },
    ] }],
    end: 'You have it. He puts his palms together, and then with one finger he adds something small on the end. You ask the pilgrims’ cook about it afterwards. It is a comment on your accent.',
    later: { asks: ['The oldest of the four comes out of the water hall, sees you, and says something with both arms.'], ends: ['You do as you are told. He bows, and gives you a bun that has been in his sleeve.', 'You answer him with your own hands. He looks shocked, and then delighted. You will have to ask the cook what you said.', '“THAT IS RIGHT!” shouts Auntie Fen from the other side of the yard.'] },
  },
  {
    id: `${L}:templeOfTheFallingWater.boat`, title: 'A boat over the falls', land: L, keep: 'a paper boat with most of the words gone', use: { is: 'shelf', line: 'A paper boat with three words left on it. On a wet day they say something different. You have never held it up to the light to look for the others.' },
    asks: ['On the altar, which is a boat, is a pile of paper to make boats with. A board says, in four languages and one drawing: “Write it. Fold it. Let go of it. At Snowmelt they keep the ones that arrive.”'],
    parts: [
      { is: 'choose', says: 'You have the brush. What do you write?', options: [
        { id: 'sorry', label: 'Something that you are sorry for', says: 'It takes three lines, and the boat sits a little low. It goes over the lip as though it had been called.' },
        { id: 'want', label: 'Something that you want', says: 'You fold it very small, so that the monks will not see. All four of them are looking politely at the sky. It goes over.' },
        { id: 'joke', label: 'The best joke that you know', says: 'The oldest monk reads it over your shoulder. His face does not change. When the boat goes over, he puts his hand on his heart.' },
      ] },
      { is: 'marks', says: 'It is a long way down to Snowmelt. Look among the stones there, where the boats come in.', inOrder: true, marks: [at('shoal', 'There are dozens of them, washed up in the shallows like a very small defeated navy.'), at('yours', 'That is yours. It is the one that is not as well folded as you remember.')] },
    ],
    end: 'You open it out. Three words are left. They are not the three that you would have kept, and by themselves they say something quite different. You stand there in the shallows and read it again.',
  },
  {
    id: `${L}:templeOfTheFallingWater.bell`, title: 'The bell that nobody has heard', land: L, gives: { insight: 'water' }, when: { hours: [17, 21], done: [`${L}:templeOfTheFallingWater.signs`] },
    asks: ['Every evening they ring the bell, and every evening the river is louder. The ringer does not listen. He watches a bowl of water that stands on the ground, and strikes when it is flat again. Tonight he puts the beam in your hands.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'beam', marks: [
      at('strike1', 'You feel it in your teeth. In the bowl the rings run out to the rim, and come back.'),
      { id: 'strike2', after: 18, says: 'It is not a flat silence that you are waiting for. It is a flat sort of light.' },
      { id: 'strike3', after: 18, says: 'You have stopped hearing the river. You could not say when.' },
      { id: 'strike4', after: 18 },
    ], spoilt: { early: 'The water was still moving. The rings meet one another and make a mess. He wipes the bowl, fills it again, and holds up one finger: begin.' } }],
    end: 'He puts the beam back on its hook. Down in Snowmelt, a girl who is carrying water stops at the same moment, as she does every evening, and watches the top of her bucket shiver.',
  },

  // ---- The Red Snow
  {
    id: `${L}:redSnow.deep`, title: 'To where it is reddest', land: L, when: { realm: 1, hours: [5, 9], sky: ['clear', 'snow'] },
    asks: ['“Good morning,” says Herbalist Sang. “It is not blood.” It lies all over the hollow, the colour of plum wine, and up to her ankles. “I say so at once now. I used to let people ask.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('pink', 'Here it is the pink of a washed shirt. Your footprints are darker than the rest.'),
      at('rose', 'It smells of melon. You smell it again, to be sure.'),
      at('wine', 'It has a warmth to it. Snow should not have.'),
      at('deepest', 'Here. You put your hand in up to the wrist. It comes out clean.'),
    ], spoilt: { late: 'The sun is over the edge. The whole hollow goes white in the time that it takes to say so, and there you are, up to the knees in ordinary snow. Another morning.' } }],
    end: '“There,” says Herbalist Sang. “You see? And I have had it looked at. It is definitely not blood.” After a moment she says: “I only had it looked at the once.”',
  },
  {
    id: `${L}:redSnow.jar`, title: 'A jar that must not melt', land: L, pay: { stones: 14 }, again: true, when: { realm: 1, hours: [5, 9], sky: ['clear', 'snow'], done: [`${L}:redSnow.deep`] },
    asks: ['The alchemist who buys it is waiting at Pinewatch, and he only wants it red. “Pack snow round it, keep it under the trees, and run,” says Herbalist Sang. “And if anybody asks what is in the jar, do not begin with what it is not.”'],
    parts: [{ is: 'marks', inOrder: true, within: 340, holding: 'jar', marks: [{ id: 'fill' }, { id: 'shade1', says: 'A woodcutter looks at the jar, and at your hands, and takes a step back.' }, { id: 'shade2' }, { id: 'pinewatch' }], spoilt: { sun: 'You cut the corner, over the open field. By the far side you are carrying a jar of water that is the colour of nothing at all.' } }],
    end: 'The alchemist holds it to the light. “Lovely,” he says, and seals it, and writes on the label in a clear round hand: “NOT BLOOD.”',
    later: { asks: ['“The same again,” says Herbalist Sang. “Snow round it, keep to the trees, and run.”'], ends: ['The alchemist has a whole shelf of them by now, all with the same label. “People ask,” he says.', 'He puts his nose to it before he seals it. “Melon,” he says, and looks at you, and smells it again.', 'His boy writes the label today. It says “PROBABLY NOT BLOOD”. The alchemist writes another.'] },
  },
  {
    id: `${L}:redSnow.lens`, title: 'What it is, then', land: L, when: { realm: 1, hours: [5, 9], sky: ['clear', 'snow'], done: [`${L}:redSnow.jar`] },
    asks: ['“I have told four hundred people what it is not,” says Herbalist Sang. “Last night I lay awake.” She has a piece of clear ice, as round as an eye. “If you rub it with your thumb until it is smooth, it makes things larger. My hands shake.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'iceLens', marks: [{ id: 'rub' }, { id: 'smooth', after: 25, says: 'You can see the lines on your own thumb through it, like a ploughed field.' }, { id: 'look', says: 'You lie down on your front and hold it over the snow.' }], spoilt: { dropped: 'It has slid out of your fingers and gone, as ice does among snow. She has another one. She has brought six.' } }],
    end: 'It is alive. It is thousands upon thousands of small round things, red as lanterns, every one of them turned to the sun. You give her the lens. She does not say a word for so long that you look round. “It is a meadow,” she says. “I have been walking on it in boots.”',
  },

  // ---- Lastchimney
  {
    id: `${L}:lastchimney.thresholds`, title: 'Six thresholds', land: L,
    asks: ['Eleven houses, and not a roof among them. There was no fire, and no flood. They had a custom here: whoever leaves cuts the reason into the threshold, so that nobody need ask the neighbours. Six can still be read.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('door1', '“The Pans. Our daughter married down in Snowmelt. We shall be back for the harvest.”'),
      at('door2', '“Old Pan has gone, and there is nobody to share the ox with.”'),
      at('door3', '“No ox.”'),
      at('door4', '“It is very quiet since the ones with the ox went.”'),
      at('door5', '“Somebody has to live next to somebody.”'),
      at('door6', 'This is the house with the chimney. There is nothing on the threshold. They had cut the first line of a letter, and changed their minds.'),
    ] }],
    end: 'So that is all it was. One wedding. You put your hand against the last chimney as you pass, as one pats a horse. It is warm.',
  },
  {
    id: `${L}:lastchimney.night`, title: 'Who lights the fire?', land: L, when: { hours: [18, 24], done: [`${L}:lastchimney.thresholds`] },
    asks: ['There is fresh ash in the hearth, and a pile of split pine, and nobody. The nearest lit window is down in Snowmelt. You could sit behind the wall of the third house, out of the wind, and wait.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'wall' }, { id: 'steps', after: 30, says: 'A light is coming up through the dead orchard. It is a young woman with a basket on her back, out of breath, talking to herself about her knees.' }, { id: 'hearth' }], spoilt: { seen: 'She saw you, screamed, and threw the basket. By the time you have picked up the wood she is halfway to Snowmelt. Try again another night, and further back.' } }],
    end: '“Oh, you are only a person,” she says. She is called Pan Ruolan. She points down the valley, to one yellow window. “My great-grandmother sits there. She was the last to leave. Every night she looks up here and says, ‘Good, there is somebody in.’ So there has to be.”',
  },
  {
    id: `${L}:lastchimney.tell`, title: 'What the family thinks', land: L, keep: { mother: 'the key of a house without a door', quiet: 'the key of a house without a door', carry: 'the key of a house without a door' }, use: { mother: { is: 'opens', at: `${L}:lastchimney.hearth`, says: 'You hang the key on a nail in the chimney, where the door would be if there were a wall for it to be in. By evening there is a cloth over it, against the soot. That is not Ruolan’s work. She would not have thought of the soot.' }, quiet: { is: 'show', to: `${L}:lastchimney.ruolan`, says: 'Ruolan knows that key. It has hung by the window for as long as she can remember, and she was always told that it was for the clock. “We have never had a clock,” she says slowly. She turns it over, and puts one more piece of wood on the fire.' }, carry: { is: 'shelf', line: 'The key of a house without a door. You have it from an old, old woman that it sticks a little, and that one has to lift. Now and then you take it down and lift it, to keep in practice.' } }, when: { done: [`${L}:lastchimney.night`] },
    asks: ['In Snowmelt they know only that Ruolan goes out at dusk and comes home at midnight smelling of smoke. Her mother has worked out that it is a charcoal burner. She has got as far as wondering what to wear to the wedding. She asks you, straight out, whether you have seen him.'],
    parts: [{ is: 'choose', says: 'Ruolan has gone white over her soup. The old, old woman by the window has not turned round.', options: [
      { id: 'mother', label: 'Tell her what the fire is for', says: 'Her mother sits down with her apron over her face. Then she gets up and begins to be angry about the wood: the girl has been burning pine, it spits, the good ash is behind the shed. The next evening two lights go up through the orchard.' },
      { id: 'quiet', label: 'Say that he seems a warm sort of person', says: '“Warm!” says her mother, enchanted. Ruolan chokes. As you go, a very small hand like a bundle of twigs takes hold of your sleeve. “He lights it too early,” says the old woman, without turning from the window. “Tell her that I go to bed at nine.”' },
      { id: 'carry', label: 'Offer to carry the old woman up to it', says: 'You carry her up on your back. She weighs about what a coat does. She looks at the fire, and at the girl. “I know that it is you,” she says. “I have known for three years. Our chimney never drew as well as that.” Then she asks for the wood, and puts on the next piece herself.' },
    ] }],
  },

  // ---- The Fourth Wall
  {
    id: `${L}:fourthWall.boots`, title: 'Boot inspection', land: L, again: true, when: { realm: 2 },
    asks: ['“You there! Feet!” A man in old armour is coming along the wall. The snow falls through him, and he is annoyed with it. He stops in front of you, and his eyes go slowly down.'],
    parts: [{ is: 'guess', tries: 2, says: '“One thing is wrong with those boots,” says the sergeant. “You tell me.”', wrong: '“That,” says the sergeant, with terrible patience, “is the only part of them that is right.”', among: [
      { id: 'lace', label: 'The left lace', tell: 'He is looking at you like a man who can already hear you fall down a ladder.' },
      { id: 'heel', label: 'The heels', tell: 'He walks round behind you, and stays there.' },
      { id: 'mud', label: 'The mud', tell: '“Which field was it?” he says. “I should like to write to the farmer.”' },
      { id: 'feet', label: 'They are on the wrong feet', tell: 'He looks from one to the other, and back again, and does not know how to begin.' },
    ] }],
    end: '“Better,” he says when you have seen to it. “An army is a great many people with dry feet. The rest is noise.” And he goes on down the wall and shouts at somebody who is not there.',
    later: { asks: ['“You there! Feet!” The sergeant has seen you from the far end of the wall.'], ends: ['“Dismissed,” he says. After three steps he turns round, to see whether you have undone it again.', '“Little Ruan had a pair like those,” he says. Then he tells you to stand up straight.', 'He looks for a second fault, and does not find one, and goes away in a bad temper.'] },
  },
  {
    id: `${L}:fourthWall.pace`, title: 'End to end, at his pace', land: L, when: { realm: 2, done: [`${L}:fourthWall.boots`] },
    asks: ['“From this tower to that one,” he says. “Not a stroll, not a run. Heel, and heel, and you look out, not down. I shall tell you who is standing where.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('tower1', '“Old Fan, on the north tower. Asleep. He can do it with his eyes open, and he thinks that I do not know.”'),
      { id: 'post2', after: 9, says: '“The two Qins. They are not speaking. They have divided their stretch with a piece of chalk.”' },
      { id: 'post3', after: 9, says: '“Little Ruan. He sings. I have forbidden it. I should not like him to stop.”' },
      { id: 'post4', after: 9, says: 'He says nothing here, and walks a little faster. The stones are of another colour, and have been put in by somebody in a hurry.' },
      { id: 'tower5', after: 9 },
    ], spoilt: { ran: '“This is not a race!” he shouts. “If I see you run, then they see you run!” Back to the north tower.' } }],
    end: 'From the far tower he looks back over the whole length of it. There is only snow on it, and one line of footprints, yours. “All present,” he says.',
  },
  {
    id: `${L}:fourthWall.stone`, title: 'The stones of another colour', land: L, when: { realm: 2, done: [`${L}:fourthWall.pace`] },
    asks: ['Three walls were lost in this pass, and this one was not. But here, for the width of two men, it was. Somebody got over. Somebody closed it again. You could look at it more closely, when he is at the other end.'],
    parts: [
      { is: 'marks', says: 'Look at the gap, and at the long grave behind it.', inOrder: true, marks: [
        at('mortar', 'There is a boot mark set in the mortar. Whoever it was stood here while it dried, facing out. The heel is worn right down on one side. There is mud on it, four hundred years old.'),
        at('grave', 'One long mound for all of them, and one stone, and on the stone one name. “Ke Shi.” There was only time to cut one.'),
      ] },
      { is: 'choose', says: 'The sergeant has come up without a sound. “I told him that morning that he would never come to anything in those boots,” he says.', options: [
        { id: 'stood', label: '“They stood well enough”', says: '“They did,” says the sergeant. “Until noon.” He looks at the print. “I had him down for a week of kitchens. I never took it off the sheet.” He takes something out of his breastplate that is not there, and crosses out a line.' },
        { id: 'salute', label: 'Salute the boot mark', says: 'You do it badly. He puts your elbow right without touching it. Then he does it himself, and he does it so well that for a moment there are forty people along that wall.' },
        { id: 'feet', label: 'Show him your boots', says: 'He looks. They are clean, both of them, and laced, and there is nothing at all to be said. “Get them dirty,” he says, in a voice that you have not heard before. “Go on. Off with you.”' },
      ] },
    ],
  },
  {
    id: `${L}:fourthWall.gate`, title: 'How a wall is held', land: L, gives: { art: 'cat_qiang_gatekeepersSixThrusts' }, when: { realm: 2, done: [`${L}:fourthWall.stone`] },
    asks: ['“You will have been taught to win,” says the sergeant. “Forget it. I am going to teach you to be still there at supper. It is six thrusts. The first two you do every time. The others depend on what they do about it.”'],
    parts: [{ is: 'solve', says: '“They come with a ladder. First the ladder, never the man. Then the hand that comes over the top. Then he will jump, so where he lands. Then look left, because your friend has not. And when it goes quiet, you do not thrust at all.”', right: ['ladder', 'hand', 'ground', 'left', 'stand'], wrong: '“Dead,” says the sergeant, without any ill feeling. “And your friend as well. From the ladder.”', turns: [
      { id: 'man', label: 'At the man' }, { id: 'left', label: 'To the left' }, { id: 'ladder', label: 'At the ladder' }, { id: 'stand', label: 'Stand still' }, { id: 'hand', label: 'At the hand' }, { id: 'chase', label: 'Go after them' }, { id: 'ground', label: 'At the ground' },
    ] }],
    end: '“There were five of those,” you tell him. “You said six.” “The sixth,” says the sergeant, “is that you come back tomorrow.”',
  },

  // ---- The Blue Throat
  {
    id: `${L}:blueThroat.slide`, title: 'Down the throat', land: L, when: { realm: 2, hours: [15, 19] },
    asks: ['It is ninety metres of blue ice, polished, and going down. Low in the wall, as clear as a fish in a pond, is one glove. Somebody else has thought of this before you.'],
    parts: [{ is: 'marks', inOrder: true, within: 40, marks: [{ id: 'mouth' }, { id: 'bend', says: 'You are going faster than you had arranged to.' }, { id: 'ledge' }], spoilt: { over: 'You did not stop. There is a second drop after the ledge, and a deep pile of old snow under it. It takes you half an hour to climb out, and you think about friction all the way up.' } }],
    end: 'You lie on the ledge with your heart going. A foot from your nose there is a scratch in the ice, where somebody else’s fingers went by.',
  },
  {
    id: `${L}:blueThroat.glove`, title: 'The other glove', land: L, keep: 'a jade slip that was inside a glove', use: { is: 'show', to: `${L}:threeBlanketHouse.guo`, says: 'Smith Guo reads it standing up, with the hammer still in his hand. “I had forgotten that I was so polite,” he says. He counts something over on eight fingers, and has to go round a good many times. “A hundred and twelve,” he says. “I did the last ten with a belt buckle.”' }, when: { realm: 2, done: [`${L}:blueThroat.slide`] },
    asks: ['If the one is up there, the other ought to be further in. Below the ledge the tunnel goes on, narrower, and there is grit on the floor.'],
    parts: [
      { is: 'marks', says: 'Go in along the wall, below the ledge.', inOrder: true, marks: [
        at('pair', 'There it is, laid on a stone, palm up. It was not dropped. It was left. There is a slip of jade in the fingers of it.'),
        at('slip', '“If you are reading this, you stopped at the ledge, which is more than I did. The steps are behind you. I have cut them with what I had. My hands are too swollen for gloves now. You have them.”'),
        at('steps', 'You count them on the way up. There are a hundred and twelve, and each is a little smaller than the last.'),
      ] },
      { is: 'marks', nextDay: true, says: 'Somebody on the west road may remember a person who came down out of the snow without gloves. Ask Landlady Nie.', holding: 'gloves', marks: marks('nie') },
    ],
    end: '“He came in that spring and said that he had lost my blanket,” she says. “I have been cross about it for thirty years.” Out in the lean-to Smith Guo looks up, sees what she is holding, and sits down on his anvil. He has eight fingers. You had thought that it was the mule.',
  },

  // ---- The Roc's Sill
  {
    id: `${L}:rocsSill.feather`, title: 'Before it goes over the edge', land: L, keep: 'a pin feather of a thunder roc', use: { is: 'show', to: `${L}:thunderTerrace.ji`, says: 'Brother Ji holds the back of his hand to it, and every hair stands up. He counts under his breath. The feather gives a very small crack, like a knuckle. “One,” says Brother Ji, and writes it down. He looks a good deal happier than the weather allows.' }, when: { realm: 3 },
    asks: ['The nest is made of whole pine trees, and the two that made it are asleep in it. When one of them breathes, your hat moves. A feather as long as a boat has come loose, and is sliding down the wind towards you, and past you.'],
    parts: [{ is: 'marks', inOrder: true, within: 45, marks: [{ id: 'drift1', says: 'It lifts just as you get there, as if somebody had pulled a string.' }, { id: 'drift2' }, { id: 'drift3', says: 'Your hair is standing on end. The feather crackles.' }, { id: 'edge' }], spoilt: { upwind: 'You crossed in front of the nest, and the wind took the smell of you along. One eye has opened. It is about the size of a door. You lie down flat and are a stone until it shuts.' } }],
    end: 'You have it by the last hand’s breadth. It pulls. For a moment there is some doubt about which of you is holding the other. Then a small one shakes loose from the quill, no longer than your arm, and you let the big one go.',
  },
  {
    id: `${L}:rocsSill.chick`, title: 'It has fallen out again', land: L, when: { realm: 3 },
    asks: ['There is a chick. It is the size of a cart. It leans out of the nest to look at you, further, and further still, and then it is lying at your feet, looking as if you had done it.'],
    parts: [
      { is: 'marks', says: 'Get it back up before they wake. Go from trunk to trunk, and push.', inOrder: true, holding: 'chick', marks: [at('trunk1', 'It helps, by flapping. It would be better if it did not help.'), at('trunk2', 'It has your sleeve in its beak. It has been told not to let go of things.'), at('nest', 'Up. It turns round three times, sits down, and nearly goes over the other side.')], spoilt: { dropped: 'It rolled all the way down again. It seems to have enjoyed that, and is waiting at the bottom with its wings out.' } },
      { is: 'guess', nextDay: true, tries: 2, says: 'It is standing on the rim. There is no question whether it will fall. On which side do you put yourself?', wrong: 'There is a thump from the other side, and then an indignant sort of silence.', among: [
        { id: 'wind', label: 'On the side of the wind', tell: 'It has opened both its wings, for balance, and has not understood what wind does to wings.' },
        { id: 'sun', label: 'On the side of the sun', tell: 'It has seen its own shadow, and is trying to get round behind it.' },
        { id: 'you', label: 'Just where you are standing', tell: 'It has seen you. It is so glad.' },
      ] },
      { is: 'marks', nextDay: true, says: 'It is out on the end of the longest trunk. This time do not help. Only be there.', inOrder: true, marks: [{ id: 'below' }, { id: 'jump', after: 30 }] },
    ],
    end: 'It leans out, and further out, and falls, and does not arrive. Something goes by overhead, screaming with joy, and hits the mountain. When you look round, both the old ones are awake, and have been for some time. They look at you, and then they put their heads back under their wings.',
  },

  // ---- The Polite Toll
  {
    id: `${L}:politeToll.list`, title: 'The price list', land: L, when: { realm: 2 },
    asks: ['A pole lies across the road, freshly painted. “Good day,” says Gu Baoshan, and hands you a card. “Please do take your time. If there is anything there that you feel is unfair, we should want to know.”'],
    parts: [{ is: 'solve', says: '“To use of road, three stones. To snow, removal of, two. To waiting, one. To being let off with a warning, two.” Nobody has touched the snow. You have not been warned of anything. It is you who have been waiting, for them. And whose road is it? Begin with what they have not done, then what they have not said, then what they owe you, and keep the big one until last.', right: ['snow', 'warning', 'waiting', 'road'], wrong: '“Ah,” says Gu Baoshan, very sorry about it. “But if you put it like that, we should have to add one for argument.” He licks his pencil. Begin again from the top.', turns: [
      { id: 'road', label: 'Use of road' }, { id: 'snow', label: 'Snow, removal of' }, { id: 'warning', label: 'Being let off with a warning' }, { id: 'waiting', label: 'Waiting' },
    ] }],
    end: 'He adds it up. It comes to nothing. He adds it up again, and then he raises the pole for you with his own hand. “We used to do the escort on this road,” he says. “We were very good. After six years there were no robbers left, and so they let us go.”',
  },
  {
    id: `${L}:politeToll.work`, title: 'Seven men, honest, with own pole', land: L, when: { realm: 2, done: [`${L}:politeToll.list`] },
    asks: ['“We have applied for things,” says Gu Baoshan. “They ask what we have been doing since. We have been truthful.” You could ask on their behalf. You would not have to be quite so truthful.'],
    parts: [
      { is: 'marks', says: 'Ask round.', marks: [
        at('frostmarch', 'The caravan master at Frostmarch Hold goes red. “We cannot afford guards,” he says. “There is a toll.”'),
        at('shrine', 'The keeper of the road shrine has six miles of road to keep clear, and one shovel.'),
        at('camp', 'And back at the camp somebody has taken the lid off the pot. Two carters who have paid already have come back, and are asking whether there is any more.'),
      ] },
      { is: 'choose', says: '“Well?” says Gu Baoshan. All seven of them have put on clean collars. What do you tell them?', options: [
        { id: 'escort', label: 'The caravans will have them back', says: '“For how much?” says Gu Baoshan. “For what the toll was,” you say. He thinks about it. “So they will pay us not to be here,” he says, “and we shall make sure of it.” He is deeply impressed. He frames the price list.' },
        { id: 'road', label: 'The road needs seven people', says: '“To snow, removal of,” says Gu Baoshan slowly, and looks at his own card. The next time you come by, it has been cleared as far as the bend, down to the stone, with straight edges. They have painted the shovels to match the pole.' },
        { id: 'pot', label: 'Leave the pole up, and sell the soup', says: 'There is a silence. Then the cook, who has never been asked anything, bursts into tears. The pole is still there. It is let down when a cart comes, and a man says, “Good day. Leek, or dumpling?”' },
      ] },
    ],
  },

  // ---- The Kite Jump
  {
    id: `${L}:kiteJump.three`, title: 'Three marks in the snow', land: L, gives: { insight: 'wind' }, again: true, when: { realm: 1, hours: [7, 18] },
    asks: ['A wooden ramp goes out over nothing, and stops. On the slopes below somebody has stamped three rings in the snow. The kite in the hut is patched, with somebody’s old quilt, and a note on it says: “Lean. It is not a horse.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'kite', marks: [{ id: 'ramp', says: 'There is a moment when the ramp has stopped and nothing has begun yet.' }, { id: 'near' }, { id: 'middle', says: 'The wind has got under you, and is holding you up from below, like a hand under a child who is learning to swim.' }, { id: 'far' }], spoilt: { landed: 'You are in a drift, up to the arms, with the kite on top of you. From the hut two small voices call out a number. It is a mark, out of ten.' } }],
    end: 'You come down inside the last ring, on your feet, run six steps, and sit down. It is a long walk back up to the ramp. Halfway there you notice that you are not walking.',
    later: { asks: ['Somebody has stamped the three rings out again. The kite is in the hut, and the wind is coming up the slope.'], ends: ['From the hut two small voices call out “Eight!” and then there is an argument about it.', 'You come down in the last ring, sitting. Nobody is looking. You stamp the ring out again where you have sat on it.', 'You land on your feet, with your mouth full of snow, because you were shouting.'] },
  },
  {
    id: `${L}:kiteJump.line`, title: 'Luo Qingtian’s line', land: L, keep: 'a ribbon off Luo Qingtian’s kite', use: { is: 'show', to: 'cloudpiercer:nineGaps.shuo', says: 'Instructor Shuo winds the ribbon round his finger. “He leans too early,” he says. “It is all in the creases.” You say that he did it for nine years, and tells everybody so. Shuo looks across at the seventh gap. “Does he teach?” he says, as if it did not matter to him.' }, when: { realm: 1, sky: ['clear'], hours: [7, 18], done: [`${L}:kiteJump.three`] },
    asks: ['On clear days there is one more mark: a long scratch, far out, where the slope falls away for good. “That is mine,” says Luo Qingtian. “I did it three winters ago, showing off. I have not got that far since. I should like somebody else to have the trouble of it.”'],
    parts: [{ is: 'marks', inOrder: true, within: 50, holding: 'kite', marks: [{ id: 'ramp' }, { id: 'lift', says: '“Wait for it!” he is shouting. “Wait for it! NOW!”' }, { id: 'turn' }, { id: 'line' }], spoilt: { landed: 'You are short of it by a house. He has come down beside you before you have your head out of the snow. “Everybody leans too early,” he says. “I did it for nine years.”' } }],
    end: 'You are over it by the length of a boot. He lies down on his face to measure. Then he gets up, and takes the ribbon off his kite, and scratches out his own line with his heel, and you have never seen anybody so pleased.',
  },
  {
    id: `${L}:kiteJump.plan`, title: 'Dong and Little Sparrow have a plan', land: L, when: { realm: 1, done: [`${L}:kiteJump.three`] },
    asks: ['They are not allowed to jump. It is a sheet, two broom handles and the washing line. “We have thought of everything,” says Dong. “But we wrote it on separate bits of paper,” says Little Sparrow, “and there was a wind.”'],
    parts: [
      { is: 'solve', says: 'You put the bits in a row. Something is tied to the line first, or nobody comes back. Then they try it with something that does not mind. Then they ask, because by then it is too late to say no. And then only do they jump. Which is first?', right: ['rope', 'pumpkin', 'ask', 'jump'], wrong: 'You all look at it. “Then the pumpkin would be asking Mother,” says Little Sparrow. You begin again.', turns: [
        { id: 'jump', label: '“Jump”' }, { id: 'ask', label: '“Ask Mother”' }, { id: 'pumpkin', label: '“Do it with the pumpkin”' }, { id: 'rope', label: '“Tie the washing line on”' },
      ] },
      { is: 'choose', says: 'The pumpkin has come back in one piece. They both look at you. They have not asked Mother. They had thought that you might be a sort of Mother.', options: [
        { id: 'hold', label: 'Hold the end of the line yourself', says: 'You are pulled over at once, and dragged for some way through the snow on your front, holding on. Above you there are two voices, screaming. When you have got them down they lie on their backs. “Now you,” says Little Sparrow. “We shall hold it.”' },
        { id: 'luo', label: 'Fetch somebody who flies', says: 'Luo Qingtian looks at the knots for a long time. “Who tied these?” he says. Dong puts up his hand. “You tie mine from now on,” says Luo Qingtian. It is not at all what they had asked for. They walk about for the rest of the day without their feet quite touching the ground.' },
        { id: 'no', label: 'Say no', says: 'They take it very well. They take it so well that you go back an hour later. The pumpkin is wearing a hat, and is being told that it has been chosen from a great many.' },
      ] },
    ],
  },

  // ---- The Thunder Terrace
  {
    id: `${L}:thunderTerrace.seats`, title: 'One seat nearer', land: L, gives: { insight: 'lightning' }, when: { realm: 2, sky: ['snow'] },
    asks: ['Nine hollows are worn into the terrace, one behind the other, and at the end is a black stone. When it snows up here, it thunders. Brother Ji points to the last seat, the one with grass in it. He does not take his eyes off the sky.'],
    parts: [
      { is: 'marks', says: 'The ninth seat. Sit through one of them.', inOrder: true, marks: [{ id: 'seat9' }, { id: 'struck', after: 20, says: 'You were going to keep your eyes open. You had decided.' }], spoilt: { stood: 'You got up. Everybody gets up. “That was not even one of ours,” says Brother Ji. “That was over Kunlun.”' } },
      { is: 'marks', nextDay: true, says: 'The fifth seat. It has less grass in it.', inOrder: true, marks: [{ id: 'seat5' }, { id: 'struck', after: 30, says: 'This time you see it. It does not come down. It goes up, out of the ground, and stands there for about as long as it takes to say your name.' }], spoilt: { stood: 'Your legs did that by themselves. Sit down again and have a word with them.' } },
      { is: 'marks', nextDay: true, says: 'The second seat. Nothing grows in it.', inOrder: true, marks: [{ id: 'seat2' }, { id: 'hum', after: 20, says: 'The stone has begun to hum. So have your teeth, and the buckle of your belt.' }, { id: 'struck', after: 20 }], spoilt: { stood: 'You are standing on the far side of the terrace, with your hands over your ears, and no memory of going there.' } },
    ],
    end: 'White. Then the terrace comes back, a bit at a time: the stone, the snow, a monk. You find that you did not hold your breath, or shut your eyes, or pray. You had been wondering what was for supper. “Yes,” says Brother Ji. “That is how it is done.”',
  },
  {
    id: `${L}:thunderTerrace.count`, title: 'What is he counting to?', land: L, when: { realm: 2, done: [`${L}:lotusSteps.soup`] },
    asks: ['He has a string of knots that goes three times round the terrace. He will tell anybody the number. He has never told anybody what it is for. In the monastery there is a bowl of dried plums on it.'],
    parts: [{ is: 'choose', says: '“You brought the soup,” says Brother Ji. “You may have one guess.”', options: [
      { id: 'number', label: 'To a very large number', says: '“They all say that,” he says, disappointed. A flash. He ties a knot. “I was sent up here for shouting,” he says. “I was a boy. The abbot told me to count until I was calm.” You ask when that was. “Oh,” says Brother Ji, “at about four hundred.”' },
      { id: 'nothing', label: 'To nothing. You like it', says: 'He misses one. You both look at the stone, which is smoking. “Eleven thousand and forty,” he says at last, “or forty-one.” He holds the string in his hands. Then he begins, very slowly, to smile. “I wonder which,” he says.' },
      { id: 'last', label: 'To the one that misses', says: 'He turns round. You had not seen his face from the front before. “It has struck that stone each time,” he says, “for as long as there has been anybody to look. I should be so interested,” says Brother Ji, “to know what it is thinking of, when it does not.”' },
    ] }],
  },

  // ---- The Door of the Frozen Sky
  {
    id: `${L}:doorOfTheFrozenSky.guards`, title: 'Two guards in mid-stride', land: L, when: { realm: 2 },
    asks: ['Half a bridge, and a gate of ice, and in front of it two guards, stopped. Nothing about them moves but their eyes. The bar of the gate is half out of its hooks. One of them was opening it.'],
    parts: [
      { is: 'marks', says: 'Look at how they stand.', marks: [
        at('bar', 'The bar has been lifted at the left end only. There is frost on it, and in the frost the marks of four fingers and no thumb. It was somebody who pushed up from below.'),
        at('left', 'The left one has bare hands. His gloves are in his belt. He is looking back over his shoulder, past you, out over the bridge.'),
        at('right', 'The right one has a hand on the other’s sleeve. You would think that he was pulling. But his weight is on the front foot.'),
        at('snow', 'Under the ice of the bridge there are footprints, a great many of them, running. They all run this way. None of them gets here.'),
      ] },
      { is: 'solve', says: 'So put it in order, from the first thing to the last.', right: ['ran', 'bar', 'help', 'ice'], wrong: 'You look from the one to the other. Two pairs of eyes look back. You have a clear feeling that they would like to help.', turns: [
        { id: 'help', label: 'The right one went to help him' }, { id: 'stop', label: 'The right one tried to stop him' }, { id: 'ice', label: 'The ice came' }, { id: 'ran', label: 'Somebody was running for the gate' }, { id: 'bar', label: 'The left one took off his gloves' },
      ] },
    ],
    end: 'It was both of them. Their own people were outside. You take your hand off the bar. Behind you, very faintly, something that has been held for a long time lets go, and the gate stands open by the width of one person.',
  },
  {
    id: `${L}:doorOfTheFrozenSky.word`, title: 'Late for the watch', land: L, when: { realm: 2, done: [`${L}:doorOfTheFrozenSky.guards`, `${L}:fourthWall.stone`] },
    asks: ['On the left guard’s collar is a badge: a square with a notch in it. You have seen that before, on a long grave in a pass, far below. There is a loose one in the snow at his feet.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'badge', marks: [
      at('grave', 'It is the same: a square, with a notch.'),
      at('sergeant', 'The sergeant takes it. That is to say, he holds his hand under it. “I sent two of them up the mountain for help,” he says. “On the third day. I have had them down as late.” For a time he looks at his boots. “Tell them that it held.”'),
      at('guards', 'You stand on half a bridge at the top of the world, and tell two men of ice that it held.'),
    ] }],
    end: 'Nothing moves. But when you have gone a little way, you look back, and they are not looking at you. They have shut their eyes. They look about twenty.',
  },

  // ---- The Sled of Little Bells
  {
    id: `${L}:sledOfLittleBells.gloves`, title: 'Three odd gloves', land: L, pay: { itemId: 'rabbit_fur' },
    asks: ['“I pick them up,” says Granny Mo. “All winter. You can see from a glove who is cold.” She lays out three. One is scorched on the palm. One has pine gum on it, and a tooth mark. One is as long as your thumb, on a string, and the string is broken.'],
    parts: [{ is: 'marks', holding: 'gloves', marks: [
      at('smith', 'In Coldforge a woman holds up her right hand, which is wearing a sock. She says nothing about the sock, and neither do you.'),
      at('woodcutter', 'At Pinewatch the woodcutter puts it on, and then he shows it to his dog. “You see?” he tells it. “It was not lost. You did not have to look so sorry.”'),
      at('child', 'In Snowmelt a baby is shown its own glove, and drops it over the side of the bridge. Its mother is already holding out the string.'),
    ], spoilt: { wrong: 'It does not go over the knuckles. “It would have been nice,” says the stranger, and gives it back to you, and puts both hands into one sleeve.' } }],
    end: '“Did they thank you?” says Granny Mo. “They put them on,” you say. She nods. She is already looking at the side of the road.',
  },
  {
    id: `${L}:sledOfLittleBells.bells`, title: 'Walk with the bells', land: L, pay: { stones: 6 }, again: true, when: { hours: [18, 23] },
    asks: ['After dark she drives slowly, and lets the deer shake their heads. On this road there are always a few people who have been too proud to turn back. They will not call out. But they come towards a bell.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'bell', marks: [
      { id: 'bend1', says: 'A lantern, a long way off to the left. It stops. It comes nearer.' },
      { id: 'bend2', after: 10, says: 'It is a man with ice in his beard. “I was not lost,” he says. “Of course not,” says Granny Mo. “Get on.”' },
      { id: 'bend3', after: 10, says: 'Now the sled is full. They sit very close, and all of them were just out for the air.' },
      { id: 'inn' },
    ], spoilt: { quiet: 'You let the bell hang still for a moment, to listen. Somewhere out there somebody has stopped walking. Go back to the last bend and begin again.' } }],
    end: 'At the Three Blanket House they climb down, stiffly, and remark on the mildness of the evening. Not one of them says thank you. But each of them, on his way in, puts out a hand and stops one of the bells, very gently, as one takes leave of a person.',
    later: { asks: ['After dark Granny Mo lets the deer shake their heads. “Keep it ringing,” she says. “They will not call out.”'], ends: ['Two of them get down at the inn holding hands in one glove. It turns out that they have never met.', 'They go in one by one. Landlady Nie looks at the back of each neck, and has the blankets ready.', 'The last one down goes round to the front, when he thinks that nobody is looking, and thanks the deer.'] },
  },
  {
    id: `${L}:sledOfLittleBells.hand`, title: 'Whose hand is this?', land: L, keep: 'a pair of gloves that fits', use: { is: 'show', to: `${L}:hollowOfTheXiong.watch`, says: 'Xiong Que has only read about this part. You take off the green one, and hold out your hand. She thinks, and takes hold of it, and shakes it once, hard, like a mat. “And then?” she says. You say that that is all. “It is very good,” says Xiong Que. “One would not think of it by oneself.”' }, when: { done: [`${L}:sledOfLittleBells.gloves`] },
    asks: ['Under the seat of the sled is a sack with two hundred gloves in it, all of them odd. “Now you,” says Granny Mo. “Do not tell me anything. Give me a hand, and look at the deer.”'],
    parts: [{ is: 'choose', says: 'Her own hands are bare. She has given everything away that was her size. Which do you hold out?', options: [
      { id: 'sword', label: 'The one that does the work', says: 'She presses the hard places with her thumb, one after another, like somebody reading. “This one has not been told that it is good,” she says. Her arm goes into the sack to the shoulder, and stays there for some time.' },
      { id: 'other', label: 'The one that never gets asked', says: '“Ah,” says Granny Mo, and holds it in both of hers. “This one opens the doors, and carries the bag, and holds the nail.” She gives it a pat, as one would a good dog. Then she begins to dig.' },
      { id: 'both', label: 'Both, and let her choose', says: '“They are not the same size,” she says. “Did you know? Nobody’s are.” She puts them together, palm to palm, and looks at you over the tops of the fingers. Then she pulls the sack on to her knees.' },
    ] }],
    end: 'One is green, and one is grey. They were not made by the same person, or in the same century. They fit. “I have had those two since before the bridge went,” says Granny Mo, “waiting for you to be cold.”',
  },
];
