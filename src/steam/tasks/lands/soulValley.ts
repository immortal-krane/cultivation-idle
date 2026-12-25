// What is done at the new places of the Valley of Wailing Souls. The owner said yes to them on 25 December 2026 (docs/world-plan/HOW-TO-WRITE-A-PLACE.md).
// Who and what stands there is spots/lands/soulValley.ts.
//
// There is no rain in this valley and no weather, and nobody here knows, guesses or hints who came on the night the old sect died.
import type { Mark, Task } from '../types';

const L = 'soulValley';
const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));

export const SOUL_VALLEY_TASKS: Task[] = [
  // ---- Lantern Vixen Wood
  {
    id: `${L}:lanternVixenWood.follow`, title: 'Lanterns that back away', land: L, when: { hours: [18, 5] },
    asks: ['A ring of paper lanterns hangs between the trees. You take ten steps towards it, and it is ten steps further off.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('nearest', 'They have moved. You did not see them do it, but one is still swinging.'),
      { id: 'still', after: 40, says: 'You sit down on a root and look at your boots. The lanterns stop. After a while one comes back to see what is the matter with you.' },
      at('shrine', 'The ring closes round you without a sound.'),
    ], spoilt: { chased: 'You ran. There were a hundred lanterns in front of you, and now there are a hundred trees. Begin again, slower.' } }],
    end: 'In the middle stands a shrine no higher than your knee, with an empty bowl before it. The bowl has been licked so clean that you can see your face in it. Behind your face, somebody yawns.',
  },
  {
    id: `${L}:lanternVixenWood.bowl`, title: 'Something in the bowl', land: L, when: { hours: [17, 21], done: [`${L}:lanternVixenWood.follow`] },
    asks: ['An empty bowl at a shrine is a question. Put something warm in it, and go away without looking back.'],
    parts: [
      { is: 'give', gives: [[{ itemId: 'steamed_spirit_rice', qty: 1 }], [{ itemId: 'roast_beast_meat', qty: 1 }], [{ itemId: 'lotus_root_congee', qty: 1 }]] },
      { is: 'marks', nextDay: true, says: 'It is the second evening. See to the bowl.', marks: [at('shrine', 'It is upside down on the step. There are four chestnuts under it, shelled. You leave half of your own supper, and eat the chestnuts on the way home.')] },
      { is: 'marks', nextDay: true, says: 'It is the third evening. See to the bowl.', inOrder: true, marks: [at('shrine', 'The bowl is not there.'), { id: 'listen', after: 20, says: 'Behind the shrine a kettle begins to boil.' }, { id: 'door' }] },
    ],
    end: 'A house stands in the clearing with its door open. You walked across that clearing on the last two evenings. You are nearly certain that you walked through the kettle.',
  },
  {
    id: `${L}:lanternVixenWood.guests`, title: 'Which guest is real?', land: L, again: true, gives: { insight: 'illusion' }, keep: 'a fox lantern', use: { is: 'map', place: 'mirageSands:courtOfSmallFoxes', name: 'The Court of Small Foxes' }, when: { hours: [18, 24], done: [`${L}:lanternVixenWood.bowl`] },
    asks: ['“I have five to tea,” says Madam Xun. “Four of them I made up this afternoon, and I am rather pleased with them. You may be wrong once. Twice is rude.”'],
    parts: [{ is: 'guess', tries: 2, says: 'Five guests sit round the table and praise the tea. Which one is real?', wrong: 'The guest you named looks at you sadly, and can be seen through. “He took me an hour,” says Madam Xun.', among: [
      { id: 'merchant', label: 'The salt merchant', tell: 'The merchant praises it last, because he has burnt his tongue.' },
      { id: 'nun', label: 'The travelling nun', tell: 'In the pause after a joke, the nun’s stomach rumbles. She looks down at it sternly.' },
      { id: 'student', label: 'The student', tell: 'The student has put his sleeve in the plum jam. He spends the evening hiding it, and misses the best of the talk.' },
      { id: 'widow', label: 'The widow from Plumbank', tell: 'Everybody admires the tea set. The widow asks what it cost.' },
      { id: 'carter', label: 'The carter', tell: 'There is mud on the clean floor, and a carter is sitting so that nobody will see it.' },
    ] }],
    end: 'The other four bow, and go out like candles. “I gave one of them a cough,” says Madam Xun. “Was that too much?”',
    later: { asks: ['“Five to tea again,” says Madam Xun, “and one of them is a person. You know the rule. Wrong once, not twice.”'], ends: [
      'The other four go out like candles, in the middle of a compliment. “They always want to finish the sentence,” says Madam Xun, and pours you another cup.',
      'Four of them bow, and are gone. One has left his hat behind. Madam Xun looks at it crossly until it goes too.',
      'The other four go out. The real one has noticed nothing, and asks for the jam.',
    ] },
  },

  // ---- The Hall of Small Names
  {
    id: `${L}:hallOfSmallNames.wash`, title: 'Wash four of them', land: L, again: true, when: { hours: [6, 18] },
    asks: ['Two hundred names on narrow boards, and dust on all of them by the end of a week. “Four a day,” says the keeper. “Read what you wash. That is the part that keeps them clean.”'],
    parts: [{ is: 'marks', need: 4, holding: 'cloth', marks: [
      at('hao', 'Hao Da, thirteen years in the outer court. He never could do the third stance, and taught it to everybody who can.'),
      at('lian', 'Lian Qiaozhen. She failed the examination six times. The seventh year she was asked to set it.'),
      at('bo', 'Bo Er, who fell off his sword. Not from high up. He would like that known.'),
      at('twins', 'Two names on one board. They had shared a bunk, a coat and a cold, and asked for this.'),
      at('sima', 'Sima Rong. He left, came back, left, and came back. All four dates are here.'),
      at('tan', 'Tan Xiu. She was homesick for four years. Then she went home, and was homesick for here.'),
      at('gate', 'A guard of the lower gate. In twenty years he let in one person he should not have, and married her.'),
      at('blank', 'A board with a name and nothing else. Somebody has polished it more often than the rest.'),
    ] }],
    end: 'You put them back facing the door. The keeper moves the top row to the bottom and the bottom row to the top. “People only ever look at one shelf,” he says.',
    later: { asks: ['“Four more, if you have the time,” says the keeper. He has wrung out a cloth for you already.'], ends: [
      'The cloth has gone grey. The keeper wrings it out, and hangs it on the nail next to his own.',
      'You put them back facing the door. The keeper moves one of them a finger to the left, and then back again.',
      'A boy from the road puts his head in, and asks whether this is the big hall. “No,” says the keeper. “Come in.”',
    ] },
  },
  {
    id: `${L}:hallOfSmallNames.letters`, title: 'Three that stand forward', land: L, when: { done: [`${L}:hallOfSmallNames.wash`] },
    asks: ['With the dust off, you can see that three of the boards do not stand flush with the wall. Each is a finger’s breadth too far forward.'],
    parts: [{ is: 'marks', marks: [
      at('letter1', '“Dear Master,” says the first. “I have now failed five times. I believe I am getting better at it.” It was never sent.'),
      at('letter2', 'The second is four pages about the food. At the very end it says: “Do not come and fetch me.”'),
      at('letter3', 'The third is still sealed. “For my sister, if I pass,” it says on the outside, and a street in Riverside.'),
    ] }],
    end: '“All these years I have known about that one,” says the keeper. “I had it in my hand as far as the gate, once. I was first in my year. I would have had to stand on her step and say so.”',
  },
  {
    id: `${L}:hallOfSmallNames.home`, title: 'A street in Riverside', land: L, when: { done: [`${L}:hallOfSmallNames.letters`] },
    asks: ['One board, wrapped in a clean cloth, and one letter that is still sealed. Carry them both to the sister in Riverside.'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'tablet', marks: [at('shelf', 'It weighs no more than a slice of bread.'), at('riverside', 'She is seventy, and has flour up to the elbows. She looks at the cloth, and knows how long a thing is that is wrapped like that.')], spoilt: { down: 'You set it down by the road. That is what everybody always did with him. Go back to the shelf and begin again.' } },
      { is: 'choose', says: '“Did he pass?” she says.', options: [
        { id: 'no', label: '“No”', says: '“No,” she says. “He would have come home and been unbearable.” She laughs until she has to hold on to the door.' },
        { id: 'nearly', label: '“Nearly”', says: '“Nearly,” she says. “He was nearly everything, that boy.” She stands him next to the rice jar, where she will see him ten times a day.' },
        { id: 'open', label: 'Give her the letter first', says: 'She cuts the wax with a kitchen knife. There are two words in it. “TOLD YOU,” she reads, and then again, louder, for the whole street.' },
      ] },
    ],
  },
  {
    id: `${L}:hallOfSmallNames.backs`, title: 'What is scratched on the backs', land: L, gives: { art: 'cat_jian_willowLeafSwordForms' }, when: { done: [`${L}:hallOfSmallNames.wash`] },
    asks: ['Five of the boards have something scratched on the back, each in another hand: one movement of the sword, and a word about when it comes.'],
    parts: [{ is: 'solve', says: 'The twins: “We come in after Lian.” Tan Xiu: “Mine is for going home.” Bo Er: “It begins with falling back. I am good at that.” Sima: “I step in once the twins have turned it.” Lian: “From where Bo Er has landed, look up.”', right: ['bo', 'lian', 'twins', 'sima', 'tan'], wrong: 'You end with your feet crossed and your back to the door. Somebody, a long time ago, will have found this very funny. Begin again.', turns: [
      { id: 'sima', label: 'Sima: step in' }, { id: 'lian', label: 'Lian: look up' }, { id: 'tan', label: 'Tan Xiu: turn away and sheathe' }, { id: 'bo', label: 'Bo Er: fall back' }, { id: 'twins', label: 'The twins: turn it, left and right' },
    ] }],
    end: 'It is a small, light, sidelong thing, and no examiner would have cared for it. Not one of the five could do the whole of it. You are the first person who has.',
  },

  // ---- The Field of Stopped Arrows
  {
    id: `${L}:fieldOfStoppedArrows.point`, title: 'Where they are all going', land: L, when: { realm: 2 },
    asks: ['Hundreds of arrows stand on the air above the grass, all leaning the same way. None is falling. Walk along with them, touch none, and see what they were loosed at.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('row1', 'They are at the height of your knee here. The grass has grown up round them and does not touch them either.'),
      at('row2', 'Now they are as high as your belt. No two are the same length. Whoever loosed them had borrowed.'),
      at('row3', 'You have to stoop under these. A spider has gone from feather to feather for forty metres, and has done very well out of it.'),
      at('point', 'All of them end here, within a circle you could cover with a blanket.'),
    ], spoilt: { touched: 'The arrow you brushed turns on the air and looks at you. Then it goes back to what it was doing. Begin again from the edge.' } }],
    end: 'In the grass lies a carrying pole with a bucket at each end. Both buckets are standing upright. Somebody took the time to set them down. From there a thin path goes on towards the lake for thirty steps, and then it is only grass.',
  },
  {
    id: `${L}:fieldOfStoppedArrows.bow`, title: 'Ask him to lower it', land: L, when: { realm: 2, done: [`${L}:fieldOfStoppedArrows.point`] },
    asks: ['The last archer has held the same bow at the same stretch for longer than anybody has kept count. “I was told to hold,” he says. “Nobody has said anything else.” He does not remember who it was.'],
    parts: [
      { is: 'choose', says: 'He does not take his eyes off the place where the buckets are. What do you tell him?', options: [
        { id: 'gone', label: 'There is nobody there', says: '“There was,” he says. Then: “Was there a dent in the grass?” You say that there was not. He breathes out, though he has no need to.' },
        { id: 'arm', label: 'Your arm must be tired', says: '“Nobody has asked about the arm,” he says. It turns out that there is a great deal to say about the arm.' },
        { id: 'name', label: 'What are you called?', says: 'He opens his mouth, and stops. He looks more frightened than he has all day. “It will be on my lunch,” he says. “My wife writes it on my lunch.”' },
      ] },
      { is: 'choose', says: 'The bow has begun to shake.', options: [
        { id: 'hand', label: 'Put your hand under it', says: 'It weighs what a bow weighs. Between the two of you it comes down a finger’s breadth, and then another.' },
        { id: 'wait', label: 'Stand beside him, and wait', says: 'You look where he looks. It is a nice piece of country, once you stop thinking of it as a target. He seems to notice that at about the same time.' },
        { id: 'pull', label: 'Pull an arrow out of the air', says: 'It comes loose with a small tearing sound, and the whole field turns round and points at you. So does he. You put it back, very slowly. He finds himself telling you how: “Left. Up a little. There.”' },
      ] },
    ],
    end: 'Towards evening his arm hangs at his side. The arrows stay where they are. “They are nobody’s now,” he says. He opens and shuts his hand several times, like somebody trying on a glove.',
  },

  // ---- The Homestead That Stayed
  {
    id: `${L}:homesteadThatStayed.goats`, title: 'How did they get out?', land: L, pay: { itemId: 'spirit_rice' }, again: true, when: { hours: [6, 18] },
    asks: ['Both goats are on the wrong side of the wall, eating washing. “Bring them in, and then find the hole,” says Shulan. “They have a new one every day. I think they take turns.” She gives you what is left of a shirt.'],
    parts: [
      { is: 'marks', says: 'Walk in front of them with the shirt, from the beans to the pen. Do not stand still: they are right behind you.', inOrder: true, holding: 'cloth', marks: marks('beans', 'goatPen'), spoilt: { slow: 'You stood still for a moment, and they caught up with the shirt. There is less of it now. Begin again at the beans.' } },
      { is: 'marks', says: 'There are three places where a goat might think of something. Take the mallet, and see to all three.', holding: 'mallet', marks: [
        at('wallGap', 'There is a stone lying in the beans, and white hair on the ones round the gap. You put it back, and knock a wedge in behind it.'),
        at('shedDoor', 'There are muddy hoof marks on the shed door, at about the height of your chest. You knock the loose board tight.'),
        at('ditchStakes', 'The stakes in the ditch have been chewed, by somebody who had all night. You drive them in again.'),
      ] },
    ],
    end: 'It is all shut. The goats stand and watch you do it with the close attention of builders.',
    later: { asks: ['“They are out again,” says Shulan. She has a wet shirt in one hand, and most of another in the other. “You take the shirt. They will follow a shirt.”'], ends: [
      'One of the goats comes and leans on the new stake, to see.',
      'It is all shut. A goat coughs up a button. Shulan washes it, and puts it in her pocket.',
      'By the time you have washed your hands, both of them are standing at another corner, looking at nothing.',
    ] },
  },
  {
    id: `${L}:homesteadThatStayed.field`, title: 'The fourth field', land: L, when: { hours: [6, 18] },
    asks: ['Three fields feed two people and two goats. The fourth has been lying under its stones since the neighbours went. “It wants a week,” says Grandfather Qu. “It wanted a week last year as well.”'],
    parts: [
      { is: 'marks', says: 'Carry off the loose ones first.', holding: 'stone', marks: marks('stone1', 'stone2', 'stone3', 'stone4', 'stone5') },
      { is: 'marks', nextDay: true, says: 'Now the ones that are deeper than they look.', holding: 'crowbar', marks: [at('deep1', 'It comes up with a noise like a boot out of mud.'), at('deep2', 'There is a plough scratch across it. Somebody met this one before you did, and went home.'), at('deep3', 'You think that you have it. It has you. After a time it gives in.')] },
      { is: 'marks', nextDay: true, says: 'There is one left, in the middle.', inOrder: true, marks: [at('last', 'You dig round it. It goes down. You dig further. It goes on going down.'), { id: 'dug', after: 30, says: 'It is not a stone at all. It is the hill.' }] },
      { is: 'choose', says: 'So the fourth field will always have a hill in the middle of it. What about the heap you have carried to the edge?', options: [
        { id: 'wall', label: 'Build a goat wall', says: 'It is as high as your chest, and straight. The goats are on the other side of it before you have put down the last stone.' },
        { id: 'seat', label: 'Build a seat by the road', says: '“For whom?” says Shulan. Nobody has come along that road since the spring. The next time you pass, somebody is sitting on it with his shoes off.' },
        { id: 'grave', label: 'Give each neighbour one', says: 'Grandfather Qu knows which house stood where. By evening there are fourteen stones on the empty plain, and he has said good night to each of them by name.' },
      ] },
    ],
    end: 'He ploughs round the hill the next morning, whistling. The furrows look like rings in water.',
  },
  {
    id: `${L}:homesteadThatStayed.song`, title: 'The planting song', land: L, gives: { insight: 'earth' }, keep: 'Grandfather Qu’s planting song', use: { is: 'show', to: `${L}:houseOfDou.tenant`, says: 'You sing it to him, as far as the stones. Old Mao goes on hoeing, and after a line or two the hoe goes in time. “That is not ours,” he says at the end. “Ours has the radish second. But the stones are the same.” He thinks about it. “I had supposed that we were the only ones who needed a song for the stones.”' }, when: { done: [`${L}:homesteadThatStayed.field`] },
    asks: ['“You have the hands now,” says Grandfather Qu. “You may as well have the song. It is not a good song. It is a list.”'],
    parts: [{ is: 'solve', says: '“The plum is white, so the rice goes in. The rice can stand, so the beans go under its feet. When everything is up, the radish: it likes to be looked for. And before the plum, before anything, bend your back and clear the stones.”', right: ['stones', 'rice', 'beans', 'radish'], wrong: '“And then we starved,” sings Grandfather Qu, to the same tune, and starts again.', turns: [
      { id: 'radish', label: 'Sow the radish' }, { id: 'rice', label: 'Plant the rice' }, { id: 'rain', label: 'Wait for rain' }, { id: 'beans', label: 'Sow the beans' }, { id: 'stones', label: 'Clear the stones' },
    ] }],
    end: 'There is a verse about rain as well. In this valley there is none. He sings it all the same, rather fast, with his hat off.',
  },
  {
    id: `${L}:homesteadThatStayed.bowl`, title: 'One bowl too many', land: L, when: { hours: [17, 21] },
    asks: ['“Stay for supper,” says Shulan. “Mind where you sit.” Two people live here, and there are three bowls on the table. She goes to fetch a fourth.'],
    parts: [
      { is: 'marks', says: 'Sit down and eat with them.', inOrder: true, marks: [{ id: 'table' }, { id: 'eaten', after: 25, says: 'The third bowl is filled first, and to the brim. It stands nearest the door. Nobody mentions it.' }] },
      { is: 'marks', nextDay: true, says: 'Come back at supper time, and stay to help with the bowls.', inOrder: true, marks: [{ id: 'table' }, { id: 'washed', after: 25, says: 'Two of the bowls are chipped. The third is as good as new, and older than the others. The goats have had what was in it.' }] },
      { is: 'choose', nextDay: true, says: 'This evening Grandfather Qu is talking about beans, and puts the third bowl down in front of you. Then he sees what he has done.', options: [
        { id: 'eat', label: 'Eat it', says: 'He watches until you have scraped the bottom. “There was enough,” he says to his daughter. “You see? There was enough all the time.”' },
        { id: 'back', label: 'Put it back by the door', says: 'You move it to where it always stands. He puts his hand on yours for a moment. It is like being touched by a spade.' },
        { id: 'ask', label: 'Ask whose it is', says: '“Thin,” he says. “A coat with one sleeve. I never asked what he was called.” And then he does talk about beans.' },
      ] },
    ],
    end: 'Shulan tells you at the well. In the first winter a man knocked, and her father said that there was not enough. An hour later he went after him with a bowl, and there was only the road. He has asked at every door from here to the lake whether somebody else said yes.',
  },

  // ---- The Spade Camp
  {
    id: `${L}:spadeCamp.tray`, title: 'Buy back a tray', land: L, when: { realm: 2 },
    asks: ['Everything on the sorting table has been brushed, numbered and laid out on a clean cloth. “Do look,” says Gao Wenli. “Looking is free. We are not animals.”'],
    parts: [
      { is: 'marks', says: 'Look at what is on the table.', marks: [
        at('comb', 'Number six: a comb with three teeth gone, and a red thread tied round it, as one does to remember something.'),
        at('duck', 'Number nine: a child’s bowl with a duck on it, painted by somebody who had only been told about ducks.'),
        at('slip', 'Number twelve: a slip of jade. You hold it to your forehead. It is a recipe for pickled plums, and it is very firm about the salt.'),
      ] },
      { is: 'give', says: '“We are not received in Plumbank,” says Gao. “They throw things. So we have silver, and no supper. Something hot for ten, and you may take the whole tray.”', gives: [[{ itemId: 'roast_beast_meat', qty: 3 }], [{ itemId: 'steamed_spirit_rice', qty: 4 }], [{ itemId: 'herb_braised_meat', qty: 1 }]] },
      { is: 'marks', says: 'Three graves above Plumbank have been opened, and shut again so neatly that you have to look for the seam in the turf. Take the things home.', holding: 'tray', marks: [
        at('graveComb', 'The stone says: “Beloved. Always late.” You put the comb where she can find it.'),
        at('graveDuck', 'It is a very short grave. The duck goes in facing up.'),
        at('gravePlums', 'There are plum stones all over this one, and a small tree. You press the slip in among the roots.'),
      ] },
    ],
    end: 'An old woman is weeding two rows off. She does not turn round. “They swept the path when they had finished,” she says. “My own sons would not have swept the path.”',
  },
  {
    id: `${L}:spadeCamp.cup`, title: 'The one who does not sleep', land: L, when: { realm: 2, hours: [21, 4] },
    asks: ['Nine of them are snoring. Old Kuang sits by the fire with his sleeves buttoned over his hands. “Do not mind me,” he says. “I am waiting for it to be over.”'],
    parts: [
      { is: 'marks', says: 'Sit down by the fire.', inOrder: true, marks: [{ id: 'fire' }, { id: 'heard', after: 30, says: 'Somebody says “Excuse me” just behind you. There is nobody there. “Every night,” says Kuang. “It never raises its voice. If it would only shout.”' }] },
      { is: 'choose', says: 'In his sleeve is a small cup, out of a grave without a name. “It would like it back,” he says, “and I cannot find the place. I was always good at finding them.”', options: [
        { id: 'with', label: 'Go and look with him', says: 'You walk up through the needles behind his lantern. At the last hole but one he stops, and stands with his head on one side. “You are welcome,” he says to nobody. He is asleep before you have got him back to his blanket.' },
        { id: 'for', label: 'Take it for him', says: 'You carry it up the slope and say “Excuse me” now and then, for want of a better idea. Somewhere above Plumbank something says “Thank you”. It is a great deal more frightening than the other.' },
        { id: 'camp', label: 'Wake the others, and tell them to leave', says: 'Gao listens with his hat in his hand. “Quite right,” he says. “We shall go at once. At the end of the month. Kuang, show me the cup.” He looks at it, and puts on his boots, and is gone until morning. Kuang sleeps for two days.' },
      ] },
    ],
  },

  // ---- The Moon Orchid Court
  {
    id: `${L}:moonOrchidCourt.petals`, title: 'A stranger in the tray', land: L, pay: { stones: 7 }, again: true, when: { realm: 1, hours: [6, 20] },
    asks: ['The brothers pick at night, by lantern, and they pick what looks right. “There is something in this tray that was never an orchid,” says Grandmother Gan. “Shut your eyes. No, properly.”'],
    parts: [{ is: 'guess', tries: 2, says: 'What has got in among the petals?', wrong: '“You smelled what you were expecting,” she says, and holds the tray under your nose again.', among: [
      { id: 'grass', label: 'Moonshadow grass', tell: 'Orchid smells of a cool room. This is that room with a window open, and wet stones outside.' },
      { id: 'plum', label: 'Plum petals', tell: 'It is sweeter than it was yesterday. It is trying to please somebody.' },
      { id: 'wing', label: 'Moth wings', tell: 'You breathe in, and nothing smells wrong. Then you sneeze, and your sneeze is silver.' },
      { id: 'old', label: 'Last year’s orchid', tell: 'It is the right smell, but it is telling you about something that happened to it once.' },
      { id: 'ash', label: 'Lamp ash', tell: 'It is orchid, and behind the orchid, very small, somebody has been up late.' },
    ] }],
    end: 'She runs her hand over the tray, and it stops of its own accord. “There,” she says. “Boheng picked this one. He was thinking about his supper.”',
    later: { asks: ['“There is something in here again,” says Grandmother Gan, and pushes the tray across to you. “Eyes shut. I can tell.”'], ends: [
      'She drops it out of the window without turning her head. “Zhongli’s tray,” she says. “He had one ear on the gate.”',
      'She sniffs at what you have taken out, and then at you. “You had leeks,” she says. “It did not hurt.”',
      '“Shuyi put that in, to see whether I would notice,” she says. From behind the door somebody says that he did not.',
    ] },
  },
  {
    id: `${L}:moonOrchidCourt.seedling`, title: 'A seedling for Lantern Rest', land: L, when: { realm: 1, hours: [19, 2] },
    asks: ['One seedling in a clay cup, promised to a herb seller in Lantern Rest. It has never seen the sun, and must not be introduced. It must not be set down either. The road takes most of a night.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'seedling', marks: [
      at('gate', 'Zhongli walks with you as far as the gate, and gives you seven pieces of advice. The seedling leans away from him.'),
      at('halt', 'You rest at the lamp halt with your back to the lamp and your coat round the cup.'),
      at('bridge', 'There is a moon on the water. The seedling turns its two leaves towards it, very slightly. That is allowed.'),
      at('tray', 'The herb seller takes it out of your hands behind a curtain.'),
    ], spoilt: { sun: 'It is morning, and there it is: two brown leaves, and a cup. Zhongli gives you another one, and this time only four pieces of advice. Begin again after dark.', dropped: 'You set it down on the open road. When you pick it up again it has gone stiff with fright. Begin again from the gate.' } }],
    end: '“It grew on the way,” she says. She measures it against her thumb. “They do that when they are carried by somebody who talks.”',
  },
  {
    id: `${L}:moonOrchidCourt.bed`, title: 'A bed of your own', land: L, keep: { cut: 'a pinch of incense from your own bed', seed: 'a paper twist of orchid seed', give: 'a letter from an incense master' }, use: {
      cut: { is: 'opens', at: `${L}:hallOfSmallNames.shelves`, says: 'You burn it on the middle shelf, a grain at a time, in front of all those who left early. It smells of a bed in the wrong corner that came up in the end. The keeper stands at the far side of the hall. He does not say anything. He breathes in.' },
      seed: { is: 'opens', at: `${L}:nettleGlen.seedlings`, says: 'You press them in round the edge of the dip, and leave the dip itself alone. It is cool here at night, and damp, and out of the wind. In three generations nobody at the Court has had a corner like it. The birds stop, to look at what you have done, and go on.' },
      give: { is: 'show', to: 'redDust:bittersweetVale.geng', says: 'Healer Geng reads it standing, and then she sits down and reads it again. “She cannot smell,” she says, “and she makes incense. So she asks people what it is like, and goes on asking until they have told her.” She looks across at her pupil. “I have only ever let Yan make faces.” She would like the address, if you could spare it.' },
    }, when: { realm: 1, done: [`${L}:moonOrchidCourt.petals`] },
    asks: ['The sixth bed has done badly for three generations. “So you cannot make it worse,” says Shuyi, the youngest. “That is why I was given it.”'],
    parts: [
      { is: 'marks', says: 'The cold air runs down off the plateau at night and lies in the hollows. Hold up a thread in each corner, and see where it hangs aslant.', holding: 'thread', marks: [at('corner1', 'The thread hangs straight.'), at('corner2', 'It hangs straight here as well.'), at('corner3', 'It leans in, as if somebody had breathed on it. Shuyi puts a stick in the ground.'), at('corner4', 'It hangs straight. “Three generations,” says Shuyi. “They planted it in the wrong corner.”')] },
      { is: 'marks', nextDay: true, says: 'Put up the shade cloth before the sun is over the wall.', within: 90, holding: 'shadeCloth', marks: marks('pole1', 'pole2', 'pole3', 'pole4') },
      { is: 'marks', nextDay: true, says: 'There are nine shoots, and food in the bed for four. Take out the ones that lean on the others.', marks: marks('lean1', 'lean2', 'lean3', 'lean4', 'lean5'), spoilt: { upright: 'That one was standing on its own feet. Shuyi puts it back, and pats the earth round it, and apologises on your behalf. Begin again.' } },
      { is: 'choose', nextDay: true, says: 'One flower has opened. The whole family has come to stand round the sixth bed. What is to be done with it?', options: [
        { id: 'cut', label: 'Cut it for incense', says: 'It dries to almost nothing. Shuyi burns a grain of it in the scent room that night, and his brothers, who have not agreed for a month, both say that it is not bad.' },
        { id: 'seed', label: 'Leave it to go to seed', says: 'By the time the pod splits, everybody has stopped looking. There are more seeds in it than there have ever been flowers in the bed.' },
        { id: 'give', label: 'Send it to the incense master', says: 'She cannot smell, so she writes back to ask what it is like. Grandmother Gan cannot see, so she asks you what it looks like. It takes all evening to get the answer right.' },
      ] },
    ],
  },
  {
    id: `${L}:moonOrchidCourt.open`, title: 'Watch one open', land: L, gives: { insight: 'wood' }, when: { realm: 1, hours: [22, 2] },
    asks: ['“It happens once for each flower, and it takes as long as it takes,” says Grandmother Gan. “I used to watch them. Now I listen. Put the lantern outside, sit down by the bud, and do not get up.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'bud', says: 'You sit in the dark of the shade house. The bud is shut.' }, { id: 'later', after: 45, says: 'The bud is shut. You have a very good look at how it is shut.' }, { id: 'open', after: 45 }], spoilt: { light: 'The bud was turning, and it has stopped. It will not go on while that lamp is there. Take it out and sit down again.', left: 'You went out for a moment. She says that it was that moment.' } }],
    end: 'You never see it move. You only see that it has. There is a sound, like a very small person letting go of a very small breath. “That one was early,” says the old woman behind you.',
  },

  // ---- Wickhouse
  {
    id: `${L}:wickhouse.lamp`, title: 'A lamp of your own', land: L, keep: 'a lamp on the valley road', use: { is: 'show', to: `${L}:lastWarmRoom.fei`, says: '“The one that leans?” says Quick Fei. “That is YOURS?” He puts his cup down. Nobody has ever seen him do that. “I run by that lamp! When I can see it I have eleven hundred steps to go, and when I am past it I need not count. I took it for a very old one.”' },
    asks: ['“You may buy one in Lantern Rest,” says Deng Suyun. “It will be ours, and very good. Or you may make one here, and it will be yours, and it will lean.”'],
    parts: [
      { is: 'marks', says: 'Supei has the wick loft. Draw the thread the whole length of it, walking backwards.', inOrder: true, holding: 'thread', marks: [at('hook', 'You hang the end on the hook.'), at('stairs', 'Halfway. Supei says nothing. She has a hand out, where the stairs are.'), at('wall', 'There. It hums when she plucks it.')], spoilt: { slack: 'It went slack, and now there is a knot in it. “A lamp with a knot winks,” says Supei. “Begin again at the hook.”' } },
      { is: 'marks', says: 'Suyun has the wax. It goes on in three coats, each thinner than you would like.', inOrder: true, marks: [at('coat1', 'It looks like nothing at all.'), { id: 'coat2', after: 25, says: 'It looks like a wick that has had a cold.' }, { id: 'coat3', after: 25, says: 'It is as smooth as a finger.' }] },
      { is: 'marks', nextDay: true, says: 'Sujuan has the paper, wet from the bowl. All four sides must be on before it dries, and it dries while you are looking at it.', within: 40, holding: 'paper', marks: [{ id: 'side1' }, { id: 'side2' }, at('side3', 'Sujuan has begun to hum. It is meant to help.'), { id: 'side4' }] },
      { is: 'choose', says: 'It leans. They are all three too kind to mention it. Where on the valley road is it to hang?', options: [
        { id: 'bend', label: 'At the bend, where people lose the road', says: 'It hangs a little to the left. So does the road, there.' },
        { id: 'bridge', label: 'At the bridge, over the water', says: 'There are two lamps there at once, one the right way up. They lean towards each other.' },
        { id: 'halt', label: 'At the halt, where people stop to rest', says: 'Somebody has scratched a line of names on that post, one under the other. There is room left at the bottom, and you know what it is for.' },
      ] },
    ],
  },
  {
    id: `${L}:wickhouse.lit`, title: 'Who lights it?', land: L, when: { hours: [17, 19], done: [`${L}:wickhouse.lamp`] },
    asks: ['Each evening your lamp is burning before you get to it. You have asked all three sisters. Suyun says that it is Supei, and Supei says that it is Sujuan, and Sujuan has it in the book as “breakage”. Get there first tonight, stand behind the post, and keep still.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'hide', says: 'You stand behind the post and make yourself thin.' }, { id: 'seen', after: 40 }], spoilt: { cough: 'You coughed. Whoever was on the road has turned round, and is walking away in a very natural manner. Hide again.' } }],
    end: 'It is Bao Xing, who has burnt down the kiln shed twice and is not to be trusted with so much as a spark. He has a taper cupped in both hands, and does every lamp whose owner is somewhere else, and holds his breath for each. “Please do not tell them,” he says. “I have not dropped it once.”',
  },
  {
    id: `${L}:wickhouse.kiln`, title: 'What ails the kiln', land: L, pay: { stones: 6 }, again: true, when: { hours: [6, 20] },
    asks: ['Glass for lamps wants a steady fire, and Bao Xing’s is never steady. “Do not touch it,” Suyun tells him. “Tell our guest what it is doing. Then our guest will touch it.”'],
    parts: [{ is: 'marks', says: 'He stands well back and describes it, and you see to it. Stay by the fire door until it burns evenly. It does not like to be left.', inOrder: true, holding: 'firewood', marks: [
      at('kilnDoor', '“It is red and sulky,” says Bao Xing, “as if somebody had sat on it.” You open the vent, and give it two splits, and no more.'),
      { id: 'roars', after: 15, says: '“Now it is roaring,” he says. “I did not do anything.” You shut the vent again by the width of a finger.' },
      { id: 'hisses', after: 15, says: '“It hisses at me. I thought it was personal.” One of the splits is wet. You rake it out, and put in a dry one.' },
      { id: 'even', after: 15, says: '“It has stopped,” he says. “Why has it stopped? Is that good?”' },
    ], spoilt: { left: 'There is a thump, and everybody in the yard is looking at the roof. It holds. Bao Xing has gone behind the water butt. Begin again at the fire door.' } }],
    end: 'It settles down to a clear, even orange. Bao Xing watches it the way other people watch a horse they have been thrown by.',
    later: { asks: ['“It is doing something again,” says Bao Xing, from behind the water butt. Suyun folds her arms, and nods at you.'], ends: [
      'It burns evenly again. Bao Xing comes forward one step, looks at Suyun, and goes back.',
      'Sujuan comes out with the book under her arm, sees that the roof is still on, and goes in again.',
      'It goes quiet, and orange. “That is what I was going to say,” says Bao Xing.',
    ] },
  },

  // ---- Nettle Glen
  {
    id: `${L}:nettleGlen.birds`, title: 'Where birds sing', land: L, when: { realm: 1, hours: [5, 12] },
    asks: ['You have been in this valley for days before you notice what is wrong with the morning. There is a bird in it.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('alder', 'It is in the old alder. It sees you, sings four notes, and is in the next tree.'),
      at('bank', 'There are two of them now, and they are discussing you.'),
      at('nettles', 'A bank of nettles as high as your shoulder. They went straight through it, and they were not stung.'),
      at('hedge', 'Behind the nettles is a hedge, clipped once, a long time ago, by somebody who knew how.'),
    ], spoilt: { quiet: 'You trod on a branch. They have stopped, both together. The valley sounds as it always does. Wait by the river until they forget you.' } }],
    end: 'There is a gap in the hedge as wide as one thin woman with a basket. Inside, it is green, and wet, and so loud with birds that you put your hands over your ears and laugh.',
  },
  {
    id: `${L}:nettleGlen.sort`, title: 'The real one', land: L, pay: { itemId: 'spirit_grass' }, again: true, when: { realm: 1, done: [`${L}:nettleGlen.birds`] },
    asks: ['She planted each herb in a row with four weeds that look just like it, to keep out people like you. Her notes are under the third roof tile. They were written for herself, and she knew what she meant.'],
    parts: [
      { is: 'guess', tries: 2, says: 'Five plants in a row, all alike, and only one of them is worth anything. There is a note of hers for this row.', wrong: 'It comes up without a struggle. A real one would have struggled. You plant it again.', among: [
        { id: 'hairy', label: 'The one with down on its leaves', tell: '“Dresses warmly, even in summer,” says the note.' },
        { id: 'spotted', label: 'The one with a freckled stalk', tell: '“Has been standing under somebody who shook out a brush,” says the note.' },
        { id: 'bent', label: 'The one that droops', tell: '“The others are proud,” says the note.' },
        { id: 'smell', label: 'The one that smells of pepper', tell: '“You will have to kneel down for this,” says the note, “and then you will be sorry, and then you will be sure.”' },
        { id: 'shut', label: 'The one with its leaves folded', tell: '“Not at home to anybody before noon,” says the note.' },
      ] },
      { is: 'marks', says: 'For each one that is taken, she put one back. Set a seedling in the hole.', holding: 'seedling', marks: marks('hole') },
    ],
    end: 'A wren sits down on the handle of the trowel before you have let go of it.',
    later: { asks: ['There is another row ready: five alike, and one of them real. Her notes for the rows are in your own book by now, in your own hand.'], ends: [
      'You press the earth down with your thumb. In the next row two blackbirds are pulling at one worm.',
      'Something small and brown takes a bath in the stone basin, and leaves half of it on the ground.',
      'The seedling stands a little crooked. A robin sits down beside it, and looks at your bootlace.',
    ] },
  },
  {
    id: `${L}:nettleGlen.notes`, title: 'Whose notes they are', land: L, keep: 'a copy of a page about fevers', use: { is: 'show', to: 'venomJungle:leechDoctorsOfTanglehouse.lian', says: 'Ban Lian reads it by the bed of somebody who has only just dropped off. When she comes to “It is mostly the sitting” she stops, and looks at the chair that she is in. “We write down what it is, and what it is for,” she says very quietly. “Nobody ever wrote down that.” She copies it at once, without getting up.' }, when: { realm: 1, done: [`${L}:nettleGlen.sort`] },
    asks: ['There are thirty pages under the roof tile. Two families in this valley would give a year’s harvest for them, and neither has ever seen the inside of the hedge.'],
    parts: [
      { is: 'marks', says: 'Read a few of them first.', marks: [
        at('page1', '“The Moon Orchid Court asked again. They are good people. There are nine of them, and they have a cart.”'),
        at('page2', '“The boy from Lampfold can smell this place from the ford. He stands there with his nose up like a hound. I have told him that it is my soup.”'),
        at('page3', '“Fevers. Willow bark, not too much, and sit with them. It is mostly the sitting. I would put that first, if anybody asked me to make a book of it.”'),
      ] },
      { is: 'choose', says: 'You copy out the page about fevers. And the rest?', options: [
        { id: 'court', label: 'To the Moon Orchid Court', says: 'Grandmother Gan has them read to her twice. “We shall not go there,” she says. “Boheng, sell the cart.” He thinks that she is joking. You are not sure.' },
        { id: 'lampfold', label: 'To Lampfold', says: 'The boy who stood at the ford is sixty now. He holds the pages to his nose before he looks at them. “Soup,” he says.' },
        { id: 'tile', label: 'Back under the tile', says: 'You put them back as they were, the driest side up. The birds have gone on singing the whole time.' },
      ] },
    ],
  },

  // ---- Mothfall
  {
    id: `${L}:mothfall.still`, title: 'Something to settle on', land: L, gives: { insight: 'soul' }, when: { realm: 1, hours: [18, 4] },
    asks: ['The trees on this shelf are white, and the white moves. Put out your lamp before you go in. There is a flat stone in the middle for sitting on. Sit, and do not move.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('stone', 'It is not as dark as it was. They have a little light of their own.'),
      { id: 'first', after: 30, says: 'One has come down on your knee. It opens and shuts, opens and shuts, like somebody deciding about a book.' },
      { id: 'many', after: 40, says: 'You cannot see your knees. There is a weight on you, all over, that would be nothing on a scale.' },
      { id: 'all', after: 40 },
    ], spoilt: { moved: 'You scratched your ear. The whole of you goes up into the trees in one breath, and you are only somebody on a stone. Begin again.', flame: 'They come to the flame at once, all of them, and you have never put out a light so fast. Go out, and come in without it.' } }],
    end: 'For some time there is nobody on the stone. There is a white shape in the dark, breathing, and all of it is breathing together. When they lift, they take you a hand’s breadth with them. Then they think better of it, and put you back.',
  },
  {
    id: `${L}:mothfall.fall`, title: 'When they all let go', land: L, when: { realm: 1, hours: [4, 7], done: [`${L}:mothfall.still`] },
    asks: ['By day they hang asleep. In the evening they feed. In between there must be a moment when they go home. You have never met anybody who has seen it. Lie down at the edge of the shelf before it gets light, and stay down.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'edge', says: 'You lie down on your stomach, with your chin over the edge of the shelf. Every tree behind you is full.' }, { id: 'dawn', hours: [5, 7] }], spoilt: { left: 'You got up to stretch your legs. It is a pity about your legs. Lie down again.' } }],
    end: 'The first light touches the top branch, and every one of them lets go. They do not fly. They fall, thousands, past your face, without a sound, a long white river of them going down into the orchid beds. Then the trees are green.',
  },
  {
    id: `${L}:mothfall.silk`, title: 'Shed silk for Wickhouse', land: L, pay: { itemId: 'spirit_thread' }, again: true, when: { realm: 1, hours: [7, 18] },
    asks: ['They leave their old silk hanging in the bark, and the sisters at Wickhouse draw wicks from it. An empty one weighs nothing. One with somebody still in it weighs nothing and a little more.'],
    parts: [
      { is: 'marks', need: 5, says: 'Take five that are empty.', holding: 'silkBasket', marks: marks('husk1', 'husk2', 'husk3', 'husk4', 'husk5', 'husk6', 'husk7'), spoilt: { asleep: 'It turned over in your fingers. You hang it back where it was, and tip the whole basket out after it, to be sure. Begin again.' } },
      { is: 'marks', says: 'Take them down to Wickhouse.', holding: 'silkBasket', marks: marks('wickhouse') },
    ],
    end: 'Supei puts her whole arm into the basket and stands like that for a while. “It is always still a bit warm,” she says.',
    later: { asks: ['There is new silk in the bark, and Supei is down to her last hank. Take five that are empty. Leave the ones with somebody in them.'], ends: [
      'Supei holds one up to the window, and looks at the yard through it. “Good,” she says.',
      'Sujuan puts the basket on the scales, looks at the needle, and takes it off again. She writes down “five”.',
      'A moth has come along in the basket after all. Supei carries it back up the path herself, on one finger.',
    ] },
  },

  // ---- The Door of the Ghost King
  {
    id: `${L}:doorOfTheGhostKing.rank`, title: 'The order they knelt in', land: L, when: { realm: 2 },
    asks: ['Twelve stone officials kneel before the door, and one plinth is empty. Some great-grandfather of the warden’s moved six of them to sweep underneath, and put them back anyhow. The door has been in a mood ever since.'],
    parts: [
      { is: 'marks', says: 'Read what is cut on the ones that were moved.', marks: [
        at('chancellor', 'The Chancellor. “Nobody kneels nearer the door than I do. I have it in writing.”'),
        at('treasurer', 'The Treasurer. “Second. I will not kneel beside the General. He owes me for the horses.”'),
        at('general', 'The General. “I have the Physician just behind me, on his own advice.”'),
        at('physician', 'The Physician. “He will not live to be sixty.” Under it, in another hand: “Fifty-nine.”'),
        at('groom', 'The Groom. “Last, on account of the boots.”'),
        at('plinth', 'The empty plinth has a tablet too, but somebody has always sat on it, and it is worn smooth.'),
      ] },
      { is: 'solve', says: 'The Chancellor is nearest the door. The Treasurer comes second, and not beside the General. The Physician is just behind the General, and the Groom is last. Begin at the door.', right: ['chancellor', 'treasurer', 'plinth', 'general', 'physician', 'groom'], wrong: 'Something behind the door clears its throat. You put them all back in a heap and begin again.', turns: [
        { id: 'groom', label: 'The Groom' }, { id: 'general', label: 'The General' }, { id: 'plinth', label: 'The empty plinth' }, { id: 'chancellor', label: 'The Chancellor' }, { id: 'physician', label: 'The Physician' }, { id: 'treasurer', label: 'The Treasurer' },
      ] },
    ],
    end: 'With the light from the side you can just read the smooth one: “Keeper of the Door. He got up to see who it was.” The warden looks at the plinth, and at his lunch, which is on it. Behind him, the door has come open by the width of a hand.',
  },
  {
    id: `${L}:doorOfTheGhostKing.word`, title: 'A new password', land: L, when: { realm: 2, done: [`${L}:doorOfTheGhostKing.rank`] },
    asks: ['“It was never the word that opened it, then,” says the warden. “Forty-one of us. We have tried ‘mercy’, and ‘horse’.” He thinks. “It ought to have one, all the same. I should not know what to say to people.”'],
    parts: [{ is: 'choose', says: 'He has cut a fresh board and wetted the brush. What is it to be?', options: [
      { id: 'please', label: 'Please', says: '“Oh, that is good,” he says. “Nobody will ever guess that.”' },
      { id: 'who', label: 'Who is it?', says: '“That is what I say,” he says. He tries it both ways round. “So I ask them, and they ask me, and then we both know where we are.”' },
      { id: 'lunch', label: 'Lunch', says: '“At any time of the day?” he says. He writes it down very quickly, before you can change your mind.' },
      { id: 'same', label: 'The same as before', says: '“But nobody knows what that was,” he says. A slow smile goes over his face. He leaves the board empty, and hangs it up.' },
    ] }],
  },

  // ---- The Ninefold Array Field
  {
    id: `${L}:ninefoldArrayField.walk`, title: 'Nine by nine', land: L, when: { realm: 3 },
    asks: ['Eighty-one stones, waist high, nine rows of nine. You walk in between the first two, straight ahead, and walk out again between the first two. You did not turn round. There is chalk at the foot of some of the stones.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('stone1', '“Begin here. I did not, for a year.” The chalk goes on: “Two along, and one to the left.”'),
      at('stone2', '“One along, two to the left.” Beside it is the mark of two knees.'),
      at('stone3', '“Two along, one to the right. Do not look at the hill. It is not where it was.”'),
      at('stone4', '“One back. Yes, back.” This has been underlined, rubbed out, and written again.'),
      at('stone5', '“Now anywhere you like. It has stopped minding.”'),
      { id: 'heart' },
    ], spoilt: { turned: 'You are standing outside, facing out, with your hands behind your back, as though you had been thinking of something. Begin again from the first stone.' } }],
    end: 'The middle of the field is warm underfoot, like a stone wall in the evening. All round you eighty stones are leaning in by the breadth of a hair. One place in the outer row is empty. Its stone lies on its face in the grass.',
  },
  {
    id: `${L}:ninefoldArrayField.fallen`, title: 'The one that is lying down', land: L, gives: { insight: 'formation' }, when: { realm: 3, done: [`${L}:ninefoldArrayField.walk`] },
    asks: ['Eighty stones do the work of eighty-one, and have done it since before there were sects. The last one fell outwards. It takes two people to lift it, or one who is stubborn.'],
    parts: [
      { is: 'marks', says: 'Raise it by degrees.', inOrder: true, holding: 'pole', marks: [at('lever', 'It lifts by a finger. Something under it hurries away.'), { id: 'wedge', after: 20, says: 'You kick a stone in beneath. Now it cannot go down again, and neither can you.' }, { id: 'upright', after: 20, says: 'It goes over the top of its own weight and stands there, rocking, with grass in its face.' }], spoilt: { slipped: 'It lies down again. Mind your toes, and begin again.' } },
      { is: 'choose', says: 'Every other stone has a worn side and a sharp side. The worn sides all face the middle. How do you turn this one?', options: [
        { id: 'in', label: 'Worn side in, like the rest', says: 'You feel it go home, like a drawer. A crow that has been trying to get out of the field since the morning flies straight over your head, swearing.' },
        { id: 'out', label: 'Worn side out, as it fell', says: 'It fits badly, and it holds. After a while you see that it is the only stone in the field that would notice if somebody came. Perhaps that is why it fell over.' },
        { id: 'ask', label: 'Let go, and see how it settles', says: 'It thinks about it. Then it turns a quarter of the way round, with a groan, to a side that nobody had noticed.' },
      ] },
    ],
    end: 'The heat under your feet begins to go round, slowly, one row at a time. You count it past you nine times. Nobody has to tend this formation. It makes itself, every morning, like a bed.',
  },

  // ---- The Soul Kilns
  {
    id: `${L}:soulKilns.fires`, title: 'Five fires', land: L, when: { realm: 3 },
    asks: ['Five kiln mouths stand round a yard, and there is a cold fire in each of them. Hollow things with baskets go from one to the next, and feed them. Put one out, and its neighbour lights it again.'],
    parts: [{ is: 'solve', says: 'You follow the flues along the rock. The fourth breathes into the third. The third breathes into the first. The first breathes into the fifth. The second breathes into nothing, and is so slow that it can wait. Put out each one before the one it lights.', right: ['fourth', 'third', 'first', 'fifth', 'second'], wrong: 'There is a soft thud in the rock, and it is burning again, and so are the others. A hollow thing puts fresh fuel in front of you, as one would for a new hand.', turns: [
      { id: 'first', label: 'The first kiln' }, { id: 'second', label: 'The second kiln' }, { id: 'third', label: 'The third kiln' }, { id: 'fourth', label: 'The fourth kiln' }, { id: 'fifth', label: 'The fifth kiln' },
    ] }],
    end: 'The last of them goes out like a held breath. The hollow things walk up to the dark mouths with their full baskets, and stand there. Nobody has ever told them what comes next.',
  },
  {
    id: `${L}:soulKilns.doors`, title: 'Let it out', land: L, pay: { itemId: 'soul_essence' }, when: { realm: 3, done: [`${L}:soulKilns.fires`] },
    asks: ['There is something in each of the five, and it is not ash. Take the stone away from each mouth, stand aside, and do not say anything. They have been spoken to enough.'],
    parts: [{ is: 'marks', marks: [
      at('mouth1', 'A warm air goes by your face, and is gone. It smelled of soap.'),
      at('mouth2', 'Nothing comes out. Then you see that the grass is bending, in a line, away from you.'),
      at('mouth3', 'This one stops in front of you. You look at the ground. After a time it goes on.'),
      at('mouth4', 'A great many, all at once, and small. They run.'),
      at('mouth5', 'This one is waiting to be told that it may go. You may not tell it. So you step a little further to the side.'),
    ], spoilt: { spoke: 'You said something kind. It has gone back in. Put the stone down, and wait, and begin again.' } }],
    end: 'One after another the hollow things set down their baskets, in a row, with the handles all the same way. Then there is only a yard, with five holes in a rock.',
  },

  // ---- The Tomb of Eleven Swords
  {
    id: `${L}:tombOfElevenSwords.hold`, title: 'Eleven handshakes', land: L, when: { realm: 2 },
    asks: ['Eleven swords stand in the stone, and there is a slot for a twelfth. “You may hold them,” says the keeper. “You may not lift them. Take each one as you would take somebody’s hand.”'],
    parts: [{ is: 'marks', marks: [
      at('sword1', 'A dry, quick grip. This one was a duellist, and bored by the second pass.'),
      at('sword2', 'It is heavier than it need be. He had it made so. He wanted to be asked about it.'),
      at('sword3', 'Left-handed. Every one of its teachers has tried to put that right.'),
      at('sword4', 'This one is dull with old rust. There is a notch for every finger’s breadth of it, and all of them are on the front.'),
      at('sword5', 'A child’s sword. The hand was not a child’s. It had been kept.'),
      at('sword6', 'You feel at once that you have interrupted something. He was singing.'),
      at('sword7', 'It shines like water. The cord of the grip is worn through to the steel, and there is not a notch on the blade.'),
      at('sword8', 'The point is broken off. Whoever it was went on for years without it, and only changed how close they stood.'),
      at('sword9', 'Two hands, of two different people. They must have come to some arrangement.'),
      at('sword10', 'Nothing. Then, very faintly, good manners.'),
      at('sword11', 'It leans into your hand like a dog. It was never angry in its life.'),
    ] }],
    end: '“Ten of them I polish,” says the keeper. “One of the eleven was carried by a coward. The visitors always want to know which. I tell them that they have shaken hands with him.”',
  },
  {
    id: `${L}:tombOfElevenSwords.coward`, title: 'The one the coward carried', land: L, when: { realm: 2, done: [`${L}:tombOfElevenSwords.hold`] },
    asks: ['“If you say a name, say why,” says the keeper. “I have heard it guessed. I should like to hear it known.”'],
    parts: [{ is: 'solve', says: 'Name the sword, and then say how you know.', right: ['shining', 'clean'], wrong: 'He considers it, politely. “No,” he says. “But you would be surprised how many people say so.” Begin again.', turns: [
      { id: 'rusty', label: 'The one with the rust' }, { id: 'child', label: 'The child’s sword' }, { id: 'broken', label: 'The one without a point' }, { id: 'shining', label: 'The one that shines' },
      { id: 'rust', label: 'Because nobody will polish it' }, { id: 'clean', label: 'Because it was gripped, and never struck' }, { id: 'near', label: 'Because it stood too far away' },
    ] }],
    end: '“Nine battles,” says the keeper. “I held it so hard that I wore through three cords.” He wipes the bright blade once, down and back. “This is the only one of them that I can still do anything for. The rusty one is hers. She was standing in front of me. I have picked up the cloth a good many times.”',
  },
  {
    id: `${L}:tombOfElevenSwords.stroke`, title: 'One stroke', land: L, gives: { insight: 'sword' }, when: { realm: 2, done: [`${L}:tombOfElevenSwords.coward`] },
    asks: ['“I have had a long time to think about the one that I did not make,” says the keeper. “I have it quite right now. Somebody ought to have the use of it.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'sword', marks: [
      at('stand', 'You stand where he puts you. It is one step further forward than you would have chosen.'),
      { id: 'breath', after: 15, says: '“Now you would like to go back,” he says. “Yes. So would I. Take that with you.”' },
      { id: 'cut', after: 5 },
    ], spoilt: { back: '“That is how I did it,” he says. He does not say it unkindly. Begin again from where he put you.' } }],
    end: 'It is a plain cut, downward, to the front. There is nothing to it at all but the step before. The rusty sword has a clean place on it that evening, the width of a thumb.',
  },

  // ---- The Last Warm Room
  {
    id: `${L}:lastWarmRoom.stranger`, title: 'The other half of a room', land: L, when: { hours: [20, 24] },
    asks: ['Six rooms, and eleven people came in off the Frostpeak road before you. “You can have half of number four,” says Innkeeper Bao. “The other half is very quiet. I think that it is a scholar.”'],
    parts: [
      { is: 'marks', says: 'Go up.', marks: [at('room', 'There is a rolled blanket, a pair of boots with the snow still on them, and somebody sitting on the floor, who looks up as if you were late.')] },
      { is: 'choose', says: '“One of us has to have the side by the door,” says the stranger. “I have had it for six nights. I do not mind, but it is only fair to ask.”', options: [
        { id: 'door', label: 'Take the side by the door', says: 'In the small hours the latch lifts, and falls again. You lie and look at it. When you turn over, the stranger is asleep for the first time, by the sound of it, in six nights.' },
        { id: 'wall', label: 'Take the side by the wall', says: 'You sleep like a stone. Once you half wake, and somebody is saying, very low, to the door: “Not tonight either. There is a guest.”' },
        { id: 'both', label: 'Push both beds against the door', says: 'It takes some time, and wakes numbers three and five. The stranger thinks that it is the best idea anybody has had since the pass. You talk until the lamp gives out, mostly about dogs.' },
      ] },
      { is: 'marks', says: 'Stay until it is light.', marks: [{ id: 'morning', hours: [5, 10] }], spoilt: { left: 'You went down for some water and stayed by the fire. That is not half a room. Go back up.' } },
    ],
    end: 'The boots are gone, and so is the blanket. On your side of the floor there is a pair of dry socks, folded. Bao has eleven for breakfast, and counts again, and has eleven.',
  },
  {
    id: `${L}:lastWarmRoom.shoes`, title: 'Count the shoes', land: L, pay: { itemId: 'lotus_root_congee' }, again: true, when: { hours: [19, 24] },
    asks: ['Bao counts his guests when they go up, and an hour later he counts the shoes by the door. “Twelve heads, thirteen pairs,” he says. “It is the thirteenth that I charge for the other way round. Would you see it out? It knows me by now.”'],
    parts: [{ is: 'marks', says: 'Take the thirteenth pair off the shelf, and carry it out past the last lamp to the road. Go straight there. Nobody likes to be shown out the long way round.', inOrder: true, holding: 'shoes', marks: [
      at('shoeShelf', 'Twelve of the pairs have a puddle under them. The thirteenth is dry, and is still tied. The inn’s cat gets out of your way before you have picked it up.'),
      at('lampPost', 'The dog under the lamp lifts its head and looks at you, and then beside you, and wags its tail.'),
      at('snowRoad', 'You set them down side by side, pointing up the road, with Bao’s coin in the left one.'),
    ], spoilt: { turned: 'You turned off to one side. When you look down your hands are empty. The pair is back on the shelf, with its toes to the stairs. Begin again there.' } }],
    end: 'In the morning they are gone, and so is the coin. “It has never cost me more than that,” says Bao.',
    later: { asks: ['“One too many again,” says Bao. He has the coin ready.'], ends: [
      'Up the road a dog barks, and leaves off in the middle. Bao shuts the door. “Twelve,” he says.',
      'When you come in Bao has found a pair of socks. He stands there a moment, and then takes them out to the road himself.',
      '“I think that one only comes for the stove,” says Bao.',
    ] },
  },
  {
    id: `${L}:lastWarmRoom.courier`, title: 'Always about to leave', land: L, when: { hours: [5, 11] },
    asks: ['Quick Fei is the fastest courier between Lantern Rest and Frostmarch Hold. He has his bag on. He had it on yesterday. “Any moment now,” he says. “Would you hold the door?”'],
    parts: [
      { is: 'marks', says: 'See him off.', inOrder: true, marks: [at('door', 'You hold the door. He gets as far as the step, and says that his left lace feels wrong.'), at('yard', 'You go ahead as far as the yard. When you look round he is back at the fire, and is telling the cook about the lace.')] },
      { is: 'marks', nextDay: true, says: 'He is going today. See him off.', marks: [at('gate', 'He gets to the gate. He looks up the road at the snow, and pats his bag, once, on the side where the letters are. Then he remembers that he has not paid. He pays. By then it is noon.')] },
      { is: 'choose', nextDay: true, says: '“There is a letter in here for a woman in the Hold,” says Quick Fei. “It is the only one I have never delivered. I know what is in it. It is in my handwriting.”', options: [
        { id: 'take', label: 'Offer to take it for him', says: 'He holds it out to you, and his hand does not open. You both look at the hand. “No,” he says, “it seems that I am going myself.” He is out of sight before the door has shut.' },
        { id: 'walk', label: 'Walk with him to the last lamp', says: 'He talks the whole way. Under the last lamp he stops talking. “From here I usually run,” he says. And then he does, and you see why they call him that.' },
        { id: 'tell', label: 'Tell him that it can wait', says: '“That is what I tell it,” he says. He sits down and takes off his bag, for the first time in a week. In the night you hear the door. His bag is gone. He has left a very bad drawing of a shoelace.' },
      ] },
    ],
  },

  // ---- The Needle Ladder
  {
    id: `${L}:needleLadder.climb`, title: 'Up, with everything', land: L, gives: { body: true }, again: true, when: { hours: [6, 19] },
    asks: ['Sixty metres of bronze rungs, three ledges to breathe on, and a bell at the top. There is straw at the bottom. “It is good straw,” says Cao Meng. “I have tried all of it.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('ledge1', 'The first ledge. You can see over Lampfold. You can see what everybody has hung out to dry.'),
      at('ledge2', 'The second ledge. The wind gets into your sleeves.'),
      at('ledge3', 'The third ledge. Somebody has scratched “DO NOT SIT DOWN” in the rock, and somebody has worn a seat under it.'),
      at('bell', 'It has a flat, cheerful voice. Far down, four small people lift their hats.'),
    ], spoilt: { fell: 'It is good straw. Begin again from the bottom.' } }],
    end: 'Going down is worse. Nobody had told you, and they were all waiting to see your face.',
    later: { asks: ['“The straw is fresh,” says Cao Meng. “Up you go. Ring it hard, Shi San has money on it.”'], ends: [
      'Halfway down your left leg begins to shake by itself. “Everybody’s does that!” Cao Meng shouts up.',
      'Shi San asks whether you sat down on the third ledge. You tell him. He pays somebody.',
      'When you get down Old Lei has been up and back in the meantime, and is putting on his coat.',
    ] },
  },
  {
    id: `${L}:needleLadder.half`, title: 'Up, with less', land: L, keep: 'your name in the hunters’ book at Lampfold', use: { is: 'show', to: `${L}:needleLadder.cao`, says: '“You need not tell me,” says Cao Meng. “I have read it. Everybody has read it.” He holds out the fork. You look at the fork. “Whoever is in the book does a week of the straw,” he says. “It is not a rule. It is only that nobody has ever said no.”' }, when: { realm: 1, hours: [6, 19], done: [`${L}:needleLadder.climb`] },
    asks: ['The old man, Lei, goes up without the rungs. He uses the rock on either side of them. “The rungs are for carrying things,” he says. “What are you carrying?”'],
    parts: [
      { is: 'marks', says: 'To the second ledge, and touch nothing that is bronze.', inOrder: true, marks: [{ id: 'hold1' }, at('hold2', 'There is a hollow in the rock here, worn by four fingers. They were longer than yours, and there are fifty years in it.'), at('ledge1', '“You are thinking,” says Lei from above you. He had been standing below you.'), { id: 'hold3' }, at('ledge2', 'He is eating a pear. He has brought you half of it, and there is no telling how, since he had no hands free.')], spoilt: { rung: 'It rang. Down in Lampfold somebody looks at the sky, and then at the time. Begin again from the bottom.', fell: 'The straw says “oof”, or you do. Begin again.' } },
      { is: 'marks', nextDay: true, says: 'All the way up, by the rock, and faster than you can think about it.', inOrder: true, within: 110, marks: marks('hold1', 'ledge1', 'hold3', 'ledge2', 'hold4', 'ledge3', 'bell'), spoilt: { rung: 'It rang. Begin again from the bottom.', fell: 'You had time to think about it. That was the trouble. Begin again.' } },
    ],
    end: 'They write you down in the book, under Lei, and Lei, and Lei. He reads the number, and hands back the pencil, and is seen to take his coat off. “Seventy this winter,” he says. “I had begun to think that nobody was coming.”',
  },
  {
    id: `${L}:needleLadder.across`, title: 'The next one along', land: L, when: { realm: 2, done: [`${L}:needleLadder.half`] },
    asks: ['From the top there is another needle, a long throw off and a little higher. Nobody has rung anything on that one. The hunters have carried a second bell up for you, and are being very casual about it.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'bell', marks: [at('bell', 'You step onto your sword, with a bell under one arm. It is not how it is drawn in the manuals.'), at('middle', 'Halfway over, the wind comes up out of the valley to see what you are carrying.'), at('second', 'There is just room to stand. You hang it up and hit it.')], spoilt: { fell: 'A very long way down, somebody has moved the straw. They had thought of that. Begin again.' } }],
    end: 'The two notes are not quite the same. When the wind is right they go on for a time without anybody. In Lampfold the dogs have learned to sit down for it.',
  },

  // ---- The Listener on the North Lip
  {
    id: `${L}:listenerOnTheNorthLip.wood`, title: 'Wood for Old Tan', land: L, when: { realm: 3 },
    asks: ['It is a long way from any tree. He has burned the bench, and is looking at the table. “I am not cold,” says Old Tan, much too loudly.'],
    parts: [
      { is: 'give', says: 'Bring him something that burns.', gives: [[{ itemId: 'spirit_wood', qty: 8 }], [{ itemId: 'ironwood', qty: 4 }], [{ itemId: 'cloud_pine', qty: 2 }]] },
      { is: 'marks', says: 'Stack it where he can find it in the dark.', holding: 'firewood', marks: marks('stack1', 'stack2', 'stack3') },
    ],
    end: 'He moves one piece from the left side to the right. Then he brings out a second stool. It has been hanging on the wall, out of reach, where he would not have to burn it.',
  },
  {
    id: `${L}:listenerOnTheNorthLip.cups`, title: 'A voice or a wind', land: L, again: true, gives: { insight: 'music' }, when: { realm: 3, done: [`${L}:listenerOnTheNorthLip.wood`] },
    asks: ['Three hundred clay cups are set in the wall with their mouths outward. “They hear for me,” says Old Tan. “All but one have wind in them. I cannot tell any more. I have you.”'],
    parts: [{ is: 'guess', tries: 2, says: 'You put your ear to five of them. In which is there a voice?', wrong: '“That is a wind,” he shouts, when you have written it on the slate. “A sad one. They are often sad. It does not make it a person.”', among: [
      { id: 'low', label: 'The low one', tell: 'All five of them rise and fall. One of them stops, now and then, as though for an answer.' },
      { id: 'cracked', label: 'The one with a crack', tell: 'When you lean closer four of them go on as they were. One is suddenly more careful.' },
      { id: 'high', label: 'The high one', tell: 'You hum. In four of the cups nothing changes. In one of them there is, very faintly, the next note.' },
      { id: 'dry', label: 'The one with a dead fly in it', tell: 'Four of them are different each time that you listen. One says the same thing over again, and gets it a little more right.' },
      { id: 'chipped', label: 'The one with a chipped lip', tell: 'You take your ear away from each of them, and put it back. Four have gone on without you. One has waited.' },
    ] }],
    end: 'He takes the cup down and holds it in both hands until it is warm. Then he turns it to face the edge, where there is nothing for a thousand li, and gives it a small push from behind, as one would a child at a school gate.',
    later: { asks: ['He has five cups waiting for you in a row. “WELL?” says Old Tan.'], ends: [
      'He turns the cup to face the edge, and waits. “Has it gone?” he says. You nod. “Good,” says Old Tan, and fills it with tea.',
      'He holds the cup until it is warm, and turns it to the edge. This one is slow to leave. He has finished his soup before you can tell him that it has.',
      'He turns it to the edge, and gives it a small push. “Mind the step,” he says.',
    ] },
  },
  {
    id: `${L}:listenerOnTheNorthLip.inward`, title: 'The cup that faces in', land: L, keep: 'a clay cup from Old Tan’s wall', use: { is: 'opens', at: `${L}:lipWhereNamesComeBack.edge`, says: 'You set it down at the very edge, with its mouth to the wind, and say nothing into it. It takes a while. Then it makes one note, low and friendly, like somebody humming in the next room so that you shall know that they are in.' }, when: { realm: 3, done: [`${L}:listenerOnTheNorthLip.cups`] },
    asks: ['In the bottom row, behind the woodpile, one cup has been set the wrong way round. Its mouth faces into the room. “I know about that one,” says Old Tan, before you have written anything.'],
    parts: [{ is: 'choose', says: 'He has gone back to looking at the fire.', options: [
      { id: 'turn', label: 'Turn it outward', says: 'He does not stop you. The wind finds it, and it makes one note, and then a better one. “It was the last thing I did before my ears went,” he says, almost quietly. “I did not want it to hear what the others were hearing.”' },
      { id: 'leave', label: 'Leave it as it is', says: '“It listens to me,” he says. “I snore, and I talk to the kettle. I thought that one of them should have an ordinary life.”' },
      { id: 'speak', label: 'Say something into it', says: 'You kneel down behind the woodpile and tell it what sort of day it is. He watches your back. “I heard that,” he says after a time. You had been whispering.' },
    ] }],
    end: 'When you go he gives you a cup with a chip in it. “It is only a cup,” he says. “I drink out of them as well.”',
  },

  // ---- The Lip Where Names Come Back
  {
    id: `${L}:lipWhereNamesComeBack.call`, title: 'Call a name', land: L, when: { realm: 3 },
    asks: ['The rock ends, and there is air on two sides of you and a long way of it below. They say in Lantern Rest that if you call somebody here who is at rest, nothing comes back. If they are not, something does.'],
    parts: [
      { is: 'choose', says: 'You have read a good many names in this valley. Whose do you call?', options: [
        { id: 'zong', label: 'Zong Yuli, who could count to ten thousand', says: 'You wait for as long as it would take to count to a hundred. There is only the wind. You are very glad.' },
        { id: 'qi', label: 'Qi Manman, who would not stop singing', says: 'Your voice goes out and comes back, and it is in tune. You were not.' },
        { id: 'boy', label: 'The boy who carried the water', says: 'You have no name to call, so you call that. What comes back, late, and from the side where the lake is, is the sound of somebody setting down a bucket.' },
      ] },
      { is: 'marks', says: 'The echo has a side to it. Turn your head until you have it in both ears.', inOrder: true, marks: [at('north', 'To the north there is nothing at all, and it goes on for ever.'), at('east', 'To the east, along the lip, somebody very old is talking to his kettle.'), at('south', 'There. From across the whole width of the valley, something small and hard is ringing back at you.')] },
    ],
    end: 'It is stone answering, not a person. It comes from where twelve stones stand in a ring, and look inward. You count what comes back. You count it again. Thirteen.',
  },
  {
    id: `${L}:lipWhereNamesComeBack.own`, title: 'Call your own', land: L, when: { realm: 3, hours: [22, 4], done: [`${L}:lipWhereNamesComeBack.call`] },
    asks: ['It is only sensible to try it once. It is also the sort of thing that nobody admits to having done.'],
    parts: [{ is: 'marks', inOrder: true, marks: [at('edge', 'You stand at the very end, and look round to see that you are alone, and call.'), { id: 'wait', after: 25, says: 'Nothing. You wait a little longer, to be polite. Still nothing.' }, { id: 'turn', after: 10 }], spoilt: { left: 'You walked off before it could answer. Or because it might have. Begin again.' } }],
    end: 'You are at rest, then, as far as the rock can tell. You turn to go, and have taken six steps when somebody behind you says it, quite clearly, and as a question. The walkers of the Returning Lamp have a rule about that. You keep walking.',
  },

  // ---- Palewater
  {
    id: `${L}:palewater.sheet`, title: 'One sheet, from the reed', land: L, gives: { item: 'talisman_paper' }, keep: 'a second pale sheet, with your thumb in it too', use: { is: 'show', to: 'ghostlightFens:conventOfWrittenNames.mo', says: 'Sister Mo holds it up to the window, and looks for a long time at the corner. “There is somebody in it,” she says. You offer to cut the corner off. She takes the sheet out of your reach. “It is made for mourning,” she says, “and every other piece that I have is perfectly clean.”' }, when: { hours: [6, 18] },
    asks: ['“People see a sheet of paper and think that it is a thing,” says Shan Yulan of the press house. “It is a week, beaten flat. You may have one of ours. Or you may have the week.”'],
    parts: [
      { is: 'marks', says: 'Cut reed with Big Jiang, below the second joint.', holding: 'sickle', marks: marks('reed1', 'reed2', 'reed3', 'reed4'), spoilt: { high: '“That is a very good piece of thatch,” says Big Jiang. Below the second joint. Begin again.' } },
      { is: 'marks', nextDay: true, says: 'It has soaked overnight. Beat it until there is no reed left in it.', inOrder: true, holding: 'mallet', marks: [at('beat1', 'It is reed, and very angry.'), { id: 'beat2', after: 20, says: 'It is porridge.' }, { id: 'beat3', after: 20, says: 'It is cloud. Yulan puts in one finger and nods.' }] },
      { is: 'marks', nextDay: true, says: 'Lift it on the screen in one movement, press it, and lay it on the wall.', inOrder: true, within: 60, holding: 'screen', marks: marks('vat', 'press', 'wall') },
    ],
    end: 'It dries on the long wall between two hundred others. Yours is the one with a thumb in the corner. “Leave it,” says Yulan. “Whoever it is for will like to know that there was somebody.”',
  },
  {
    id: `${L}:palewater.frames`, title: 'In before the dew', land: L, pay: { itemId: 'talisman_paper' }, again: true, when: { hours: [16, 19] },
    asks: ['Sixty metres of wall, hung with wet paper, and the dew comes up off the lake like somebody walking. When the first frog calls, everyone in Palewater puts down their supper and runs. Every frame has to be in the shed before it is damp.'],
    parts: [{ is: 'marks', within: 100, holding: 'frame', marks: [{ id: 'frame1' }, at('frame2', 'A grandmother overtakes you with two frames and a baby.'), { id: 'frame3' }, at('frame4', 'Somebody has left the soup on. Everybody can smell it. Nobody can go.'), { id: 'frame5' }, at('frame6', 'The bottom edge is already beginning to curl, like a lip.'), { id: 'frame7' }] }],
    end: 'The last frame goes in, and the whole of Palewater stands in the dark of the shed with its hands on its knees. The frog has another go. Nobody pays it any attention now.',
    later: { asks: ['The wall is full of wet paper, and the sun is going. The frog has not called yet. Everybody in Palewater is eating very fast.'], ends: [
      'The last frame goes in. Big Jiang has carried four, and a child who was standing in the way.',
      'The shed door is shut. Somebody has brought her bowl along, and finishes her supper in the dark.',
      'One sheet has had a corner in the dew. Shan Yulan pulls it off its frame, and wipes her neck with it.',
    ] },
  },
  {
    id: `${L}:palewater.folded`, title: 'What has Pearl folded?', land: L, again: true, when: { hours: [8, 20] },
    asks: ['The children fold what the dead might like to have: horses, houses, shoes. Little Pearl has her own ideas. Her brother is not allowed to help you. He is allowed to make a noise.'],
    parts: [{ is: 'guess', tries: 2, says: 'She holds it up on the flat of her hand. It has a great many corners. What is it?', wrong: 'Pearl looks at it, and then at you, and turns it the other way up. It does not help.', among: [
      { id: 'dog', label: 'A dog', tell: '“It is for somebody who was away a lot,” she says. “So that there is something at the door.” Her brother scratches himself behind the ear.' },
      { id: 'umbrella', label: 'An umbrella', tell: '“She has never seen one either,” says her brother. “A man in Lantern Rest described it to us. He said you will know when you need it.”' },
      { id: 'chair', label: 'A chair', tell: '“He was a porter,” she says. Her brother blows out his cheeks, and lets himself down very slowly onto nothing.' },
      { id: 'tooth', label: 'A set of teeth', tell: '“For Grandfather,” she says. “They are giving a dinner for him there, I expect.” Her brother makes a click.' },
      { id: 'letter', label: 'A letter', tell: '“There is nothing on it,” she says. “They can write it themselves. They have more to tell than we do.”' },
    ] }],
    end: 'She puts it on the pile with the horses. Tomorrow a boat takes them up the shore. Pearl has never asked whether anybody has written to say thank you, because it stands to reason that they are busy.',
    later: { asks: ['Little Pearl has something new under her hand. Her brother is already biting his lip.'], ends: [
      'She puts it on the pile. Then she goes back, and turns it round so that it can see out.',
      '“Now you fold one,” she says. You do. She looks at it kindly, and puts it at the bottom.',
      'It goes on the pile between two horses. Ah Zhi moves the horses up.',
    ] },
  },
  {
    id: `${L}:palewater.line`, title: 'A line for somebody else’s letter', land: L, when: { hours: [8, 18] },
    asks: ['A mason from Gorgehead has bought one sheet and has been sitting in the teahouse with it since noon. “I have done the outside,” he says. On the outside it says “Mother”.'],
    parts: [
      { is: 'marks', says: 'Ask him about her. He will not start by himself.', inOrder: true, marks: [at('tea', '“She was not anybody,” he says. He turns the cup round. “She was four foot ten.”'), { id: 'more', after: 15, says: '“She had a stool,” he says. “She stood on it to shout at us. When I had grown she still got it out. I used to go and fetch it for her.”' }] },
      { is: 'choose', says: '“It has to be in before dark,” he says. “They do not write here after dark. What do I put?”', options: [
        { id: 'stool', label: '“I have kept the stool”', says: 'He writes it in four strokes that nearly go through the paper. Then he sits up straight, and orders something to eat.' },
        { id: 'tall', label: '“You were not short”', says: 'He laughs, and then he puts his sleeve over his eyes, and then he writes it. He has to buy a second sheet.' },
        { id: 'none', label: 'Leave it empty, and fold it', says: '“She could not read,” he says slowly. “She used to have me tell her what it said.” He folds it up. All the way to the shore you can hear him telling it.' },
      ] },
    ],
    end: 'Madam Qiao has already taken both cups away. In her teahouse nobody who is writing a letter is given a bill.',
  },
  {
    id: `${L}:palewater.dark`, title: 'After dark', land: L, when: { hours: [20, 24], done: [`${L}:palewater.sheet`, `${L}:palewater.line`] },
    asks: ['Nobody writes on a sheet in Palewater once the sun is down. Ask why, and each of them says that it is bad for the eyes. Grandfather Mi, who has painted here for fifty years, says: “Come and look, then. Bring your own sheet, and nothing to write with.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [at('lay', 'You lay it on his table by the window. He puts out the lamp.'), { id: 'sit', after: 40, says: 'He offers you a plum. You can hear the lake, and forty people not looking out of their windows.' }, { id: 'light', hours: [5, 8] }], spoilt: { left: 'You went home to bed. In the morning it is a sheet of paper. Try another night.', lamp: 'He has his hand over the wick before it has caught. “No,” he says. “They are shy.” Begin again.' } }],
    end: 'There is writing on it from edge to edge, small and grey, and it fades as the sun comes over the sill. You only catch the end: “...and the children are well, and we have a dog.” Grandfather Mi hands you back a clean sheet. “They have to have some time to use it too,” he says.',
  },

  // ---- The Borrowers’ Market
  {
    id: `${L}:borrowersMarket.loan`, title: 'Borrow a lamp', land: L, when: { realm: 2, hours: [18, 23] },
    asks: ['“Nothing here is sold,” says the old woman with the ledger. “It belonged to somebody. You may have it until the next market, and you leave me something you would come back for.”'],
    parts: [
      { is: 'choose', says: 'She looks at your ring and your sword, and shakes her head. “Something that I could not sell,” she says.', options: [
        { id: 'name', label: 'Your name', says: 'She writes it down and shuts the book on it. For the rest of the evening people say “you there” to you, quite kindly.' },
        { id: 'song', label: 'The song you hum when you walk', says: '“Go on,” she says. You hum it. She nods, and it is gone, and there is a hole in your head in the shape of it.' },
        { id: 'sleep', label: 'A good night’s sleep', says: '“You are young,” she says, and takes it. You are more awake than you have ever been, and it is not as pleasant as it sounds.' },
      ] },
      { is: 'marks', says: 'It is a walker’s lamp, with a dent in it. Carry it to three places where nobody has carried a light for a long time.', holding: 'borrowedLamp', marks: [
        at('gully', 'In the gully the flame leans to one side, as if to let somebody by.'),
        at('needles', 'Among the needles it burns higher. There is a set of steps there. You have passed them twice, and never seen them.'),
        at('well', 'By the dry well it goes down to a blue bead, and stays like that until you have said good evening.'),
      ] },
      { is: 'marks', nextDay: true, says: 'Bring it back while the mats are out.', marks: [{ id: 'ledger', hours: [18, 23] }] },
    ],
    end: 'She holds the lamp to her ear and seems to be satisfied. Then she opens the book, and you have your pledge again. It is a little the worse for wear. “I was careful,” she says. “But you know how it is, with other people’s things.”',
  },
  {
    id: `${L}:borrowersMarket.soil`, title: 'Fresh earth on it', land: L, again: true, pay: { stones: 8 }, when: { realm: 2, hours: [18, 23] },
    asks: ['Everything on the twelve mats was handed on by somebody, and has a name to it. Now and then the Spade Camp slips something in among the rest, and it has none. “Walk round,” says the old woman. “You have young eyes, and no manners yet.”'],
    parts: [
      { is: 'marks', says: 'Go round by the mats, at a stroll, and look at each of them as long as it takes to be told whose it was.', marks: [{ id: 'mat1' }, { id: 'mat2' }, at('mat', 'There is nobody behind this one. You go round it, as everybody does.'), { id: 'mat3' }, { id: 'mat4' }], spoilt: { hurried: 'You hurried, and everybody looked up. Somewhere a thing has gone under a coat. Go back to the rope, and come in again like somebody with a whole evening.' } },
      { is: 'guess', tries: 2, says: 'You have seen them all. Which of these was dug up?', wrong: 'The man behind the mat tells you whose it was, and her mother’s name, and what she died of. He is not angry. You wish that he were.', among: [
        { id: 'mirror', label: 'The bronze mirror', tell: 'Everybody on the mats can tell you a story. One man is telling his for the second time, and it was a grandmother before.' },
        { id: 'flute', label: 'The bone flute', tell: 'All of it has been wiped. One thing has been washed, and it is still damp in the holes.' },
        { id: 'shoe', label: 'The bride’s shoe', tell: 'People here put a thing down with both hands. One has been put down with one.' },
        { id: 'jar', label: 'The green jar', tell: 'A small spider walks out of something, looks at the evening, and walks back in.' },
        { id: 'pin', label: 'The silver hairpin', tell: 'You ask about each of them, and are told a name. Once you are told a price.' },
      ] },
    ],
    end: 'Nobody raises a voice. The mats on either side are simply moved a little further off, until there is one alone in the middle of the gully with a great deal of room. By the next time you look, he has gone, and left it. The old woman begins a new page. “Somebody’s,” she writes.',
    later: { asks: ['“There is another one on the mats tonight,” says the old woman with the ledger. “Walk round. Do not point.”'], ends: [
      'He says that he found it by the road. Nobody asks which road. He leaves it in front of the old woman, and forgets his lantern.',
      'The girl behind it had not known. She was given it in Plumbank, she says, and takes her hands away as if it were hot. The old woman writes that down too.',
      'It goes into the old woman’s basket with a cloth over it. In the morning she will walk up to Plumbank, and ask who is missing one.',
    ] },
  },
  {
    id: `${L}:borrowersMarket.comb`, title: 'The same comb', land: L, when: { realm: 2, hours: [18, 23], done: [`${L}:borrowersMarket.loan`] },
    asks: ['Meng Suyin has one thing on her mat, a horn comb, and she has lent it out for thirty years. It is always to the same person. Tonight it has not come back. “He is never late,” she says. “I have to mind the mat. Would you?”'],
    parts: [
      { is: 'marks', says: 'She says that he goes down by the dry stream, to where there is a flat stone.', inOrder: true, marks: [at('stream', 'There are footprints in the sand, one pair, very light. They only go one way.'), at('stone', 'The comb lies in the middle of the stone, on a folded cloth. There is one long white hair in it. There is no one there.')] },
      { is: 'choose', says: 'You bring it back up. “Was he there?” she says.', options: [
        { id: 'yes', label: 'Say that he was, and sent his thanks', says: '“That is kind,” she says, “and it is not so. He has never thanked me in his life. Nor I him. Oh, he was good at that.” She laughs, and wipes her eyes, and is better for it.' },
        { id: 'no', label: 'Say that there was only the comb', says: '“Then he has finished,” she says. She holds the white hair up to the lantern. “It was black when we began,” she says. “I cut it for him, the day before.”' },
        { id: 'ask', label: 'Ask her who he is', says: '“My husband,” she says. “He never could find his own comb. I said, you will be late for your own funeral.” She folds up the cloth. “And he was. We all stood there.”' },
      ] },
    ],
    end: 'At the next market she has nothing on her mat at all, and sits there just the same. Towards the end of the evening a girl asks what she lends. Meng Suyin thinks about it, and takes the comb out of her own hair.',
  },

  // ---- House of Dou
  {
    id: `${L}:houseOfDou.water`, title: 'Measure it yourself', land: L, when: { hours: [6, 18] },
    asks: ['The House of Dou says that Dyke End takes too much from the canal. Dyke End says that the House of Dou does. They have said so for three generations, and each has a grandfather who measured it. “Here is a stick,” says Old Madam Dou. “You are nobody’s grandfather.”'],
    parts: [
      { is: 'marks', says: 'Hold the stick in the water at the four gates, and write down what it says.', inOrder: true, holding: 'measuringStick', marks: [
        at('dykeEnd', 'Where it leaves Dyke End, the water is nine hands deep. A man there watches you do it, and does it again himself.'),
        at('upper', 'At the upper gate it is nine hands.'),
        at('middle', 'At the middle gate it is six. You try it three times. The bank is very green here, and there is no field near it.'),
        at('dou', 'Where it comes in to the House of Dou it is six hands. The third son holds up six fingers to somebody in a window.'),
      ] },
      { is: 'choose', says: 'Both families have come out to hear, and are standing on either side of the water. What do you tell them?', options: [
        { id: 'leak', label: 'Neither of you has it', says: 'You walk them to the middle gate. Under the green bank there is a hole you could put a calf in, and it has been drinking their water since before anybody was born. Nobody says a word. Then somebody goes to fetch a spade, and somebody from the other side does too.' },
        { id: 'dyke', label: 'Dyke End lets nine hands go', says: 'It is true, and Dyke End cheers. Old Madam Dou has not taken her eyes off you. “And six arrive,” she says. “So where do you suppose I keep the other three?” She sends for her boots. By evening she has found the hole herself.' },
        { id: 'dou', label: 'The House of Dou gets six hands', says: 'It is true, and there is a satisfied noise from the third son. Then the man from Dyke End holds up his own stick with the nine on it. They look from one stick to the other, and for the first time in three generations they all look at the water.' },
      ] },
    ],
    end: 'The hole takes two days and thirty cartloads. The digging is shared, and so is the lunch. There is talk of a wedding, or at any rate of a new thing to quarrel about.',
  },
  {
    id: `${L}:houseOfDou.lesson`, title: 'Take the small ones', land: L, when: { hours: [8, 12] },
    asks: ['Teacher Pang has lost his voice. He has written on the board: OUR GUEST WILL ANSWER YOUR QUESTIONS. He underlines it, sits down at the back, and folds his hands.'],
    parts: [
      { is: 'choose', says: '“If I am the younger son of a younger son,” says the first, “am I still a Dou?”', options: [
        { id: 'yes', label: 'Yes', says: '“Then why do I get the short bench?” he says. You had walked straight into it.' },
        { id: 'bench', label: 'Who has the short bench?', says: 'He puts up his hand, and so do five more. They look round at each other. It has never struck them that they were six.' },
        { id: 'grandmother', label: 'Ask your great-grandmother', says: 'There is an awed silence. “Has anybody ever done that?” whispers somebody.' },
      ] },
      { is: 'choose', says: '“You cultivate,” says the second. “Teacher says that you will live for two hundred years. What do you do on all the afternoons?”', options: [
        { id: 'sit', label: 'I sit still', says: '“We do that,” she says, disappointed. “We do it from eight until twelve.”' },
        { id: 'chores', label: 'Other people’s chores', says: 'Teacher Pang makes a noise at the back that is not part of having lost his voice.' },
        { id: 'know', label: 'I have not found out yet', says: 'She writes it down. You see her look at it, and draw a neat box round it, as one does with something that will be in the examination.' },
      ] },
      { is: 'choose', says: 'The third is the smallest. “Where does the canal go,” he says, “when it has gone past us?”', options: [
        { id: 'lake', label: 'To the lake', says: '“And then?” he says. When the bell rings you have got as far as the Leviathan Coast, and nobody moves.' },
        { id: 'see', label: 'Come and see', says: 'You are fetched back after an hour, all twelve of you, wet to the thigh. The canal goes under a hedge. After that it is anybody’s guess, and they are still guessing at supper.' },
        { id: 'you', label: 'Where do you think it goes?', says: '“Home,” he says at once.' },
      ] },
    ],
    end: 'On the board it now says THANK YOU, in chalk, and under that, in a much smaller hand, that nobody has ever answered the second question, and that Teacher Pang would also like to know.',
  },
  {
    id: `${L}:houseOfDou.watch`, title: 'Sit up with Uncle Seven', land: L, gives: { insight: 'yin' }, when: { hours: [19, 23] },
    asks: ['Uncle Seven died on the day before yesterday. Somebody has to sit with him in the ancestral hall for the last night. There are forty-five people in this house, and each of them has just remembered something. “He was not liked,” says Old Madam Dou. “That is no reason.”'],
    parts: [
      { is: 'marks', says: 'Sit down by the lamp, and see that it does not go out.', inOrder: true, marks: [{ id: 'sit' }, { id: 'hour', after: 40, says: 'He has been laid out in his good coat. There is a patch inside the cuff, very neat, where nobody was meant to see it. He sewed it himself.' }] },
      { is: 'choose', says: 'Around midnight the lamp burns low, and the hall is full of ancestors. It feels wrong to say nothing at all to him.', options: [
        { id: 'truth', label: 'Tell him that they are all in bed', says: 'You do not dress it up. The lamp gives a hop. You could swear that he had been expecting it, and was pleased to have been right.' },
        { id: 'work', label: 'Tell him about your day', says: 'You leave out the parts where you did well. You are still at breakfast when the lamp comes up again.' },
        { id: 'coat', label: 'Tell him that it is good sewing', says: 'It is very quiet. Outside, a dog that has been barking for two days lies down.' },
      ] },
      { is: 'marks', says: 'Stay until somebody comes.', marks: [{ id: 'morning', hours: [5, 9] }], spoilt: { left: 'You went out for some air. When you come back the lamp is out, and you have to begin the night again.' } },
    ],
    end: 'The first to come is a boy of six with a bun for you. He offers it to Uncle Seven first, and waits, to be polite. “He mended my kite,” he says. “I was not to tell.” By full daylight there are a dozen people in the hall, and each of them has something that they were not to tell.',
  },
  {
    id: `${L}:houseOfDou.firstBowl`, title: 'The first bowl', land: L, pay: { itemId: 'peach_wood' }, again: true, when: { hours: [16, 19] },
    asks: ['The first bowl out of the pot is not for the House of Dou. It goes to the edge of Lantern Vixen Wood, still steaming. Nobody has written down why. The one year that they forgot, says the cook, every hat in the house was found on the roof. “Put it on the root by the path,” she says. “Say whose it is. Come away, and do not turn round.”'],
    parts: [{ is: 'marks', inOrder: true, within: 170, holding: 'steamingBowl', marks: [at('kitchen', 'It is hot, so you walk quickly.'), at('graves', 'You take the short way, past the graves on the rise. That is allowed. The graves like to see it go by.'), at('wood', 'You put it down on the root and say whose it is.')], spoilt: { spilt: 'It is on your sleeve, and it is rice, and it sticks. The cook fills another, and looks at the hats.' } }],
    end: 'You walk away without turning round, as you were told. Behind you there is the small sound of somebody blowing on a spoon.',
    later: { asks: ['The cook puts the bowl into your hands before you have said good evening. “The root,” she says, “whose it is, and no turning round.”'], ends: [
      'You walk away. Behind you somebody sneezes. The cook has been generous with the pepper.',
      'The last bowl is standing on the root, licked clean, with one walnut in it. You take it back to the cook. “One?” she says, and tastes what is in her pot.',
      'You walk away without turning round. Something goes along beside the path with you as far as the graves, and stops there.',
    ] },
  },
];
