// What is done at the new places of Willowmere beyond the first drafts (../drafts.ts, which count as this land's own). The owner said yes to them on 25 December 2026 (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). Who and what stands there is spots/lands/willowmere.ts.
import type { Mark, Task } from '../types';

const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const W = 'willowmere';
const JOIN = `${W}:shrineOfTheJoiningWaters`, CROSS = `${W}:twoLanternCrossing`, HERON = `${W}:heronwatch`, WHISKER = `${W}:shrineOfTheWhisker`, ROOFS = `${W}:roofsBelow`, PADDLE = `${W}:ninePaddleLanding`;
const CANES = `${W}:whistlingCanes`, CAMPHOR = `${W}:camphorThatRemembers`, STUD = `${W}:hoofmarshStud`, THORN = `${W}:thornappleHideout`, INN = `${W}:tipsyHeron`, LOW = `${W}:lowWater`;
const SPRING = `${W}:rainCupSpring`, SLUICE = `${W}:sluiceUnderTheDyke`, DROVER = `${W}:gooseDroverAtNight`, PITS = `${W}:gooseBlueClayPits`;

export const WILLOWMERE_TASKS: Task[] = [
  // ---- Shrine of the Joining Waters
  {
    id: `${JOIN}.knots`, title: 'Three knots and no more', land: W, gives: { item: 'blessing_cord' }, when: { done: [`${JOIN}.bell`] },
    asks: ['“You may as well tie your own,” says the eldest monk, and gives you a length of blue cord. “Everybody begins with the knot for where they are going. And then they wonder that they never quite left.”'],
    parts: [{ is: 'solve', says: '“You are not on the road yet, so tie down what you have. Then the road. The last is for whoever is waiting at the other end, and leave that one loose: it is they who will have to undo it. There is no knot for luck. People ask.”', right: ['here', 'road', 'waiting'], wrong: 'It comes undone in your hands, all of it, at once. The monk says that this does happen, and nearly always there.', turns: [
      { id: 'road', label: 'A knot for the road' }, { id: 'luck', label: 'A knot for luck' }, { id: 'waiting', label: 'A loose knot for whoever is waiting' }, { id: 'here', label: 'A knot for where you are' },
    ] }],
    end: '“And if nobody is waiting?” you ask. “Then it is the easiest of the three to undo,” he says.',
  },
  {
    id: `${JOIN}.washing`, title: 'The ninth day’s washing', land: W, again: true, gives: { body: true }, when: { every: { days: 9, on: 4 }, hours: [6, 12] },
    asks: ['Every ninth morning they fill two jugs, one from the brown river and one from the clear, and wait on the steps to see who comes. It is for the hands. You hold them out over the basin, and one of the monks pours.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'steps' }, { id: 'poured', after: 15, says: 'Brown over the left, clear over the right. They are not the same cold. You could tell them apart with your eyes shut, and then you notice that you have.' }, { id: 'dry', after: 20 }], spoilt: { shook: 'You shook them dry. The youngest monk has it all down his front. He fills the jugs again, without a word, for the third time this morning. Begin again.' } }],
    end: 'They let the wind dry them. For an hour or so you are careful what you touch. Then somebody hands you a fish.',
    later: { asks: ['It is the ninth morning again. Brown from the one jug, clear from the other, and hold still.'], ends: [
      'They let the wind dry them. For an hour or so you are careful what you touch.',
      'A carter comes up the steps after you and holds out two black hands. The monks look at the jugs, and go and fetch more water.',
      'Little Fan would like to know whether it washes off if you eat a bun straight after. Nobody has ever asked. They are discussing it.',
      'Your left hand is still cold at noon. The right one has forgotten.',
    ] },
  },
  {
    id: `${JOIN}.letter`, title: 'A letter for one of three', land: W, gives: { karma: 1 }, when: { hours: [6, 18], done: [`${JOIN}.pool`] },
    asks: ['The letter in oiled cloth is dry at last. The river has read most of it. What is left says, “…do not keep supper…”, and further down, “…the green one…”, and at the bottom, “…yours”. Three people have come for it.'],
    parts: [
      { is: 'marks', says: 'Hear each of them, by the gate.', marks: [
        at('fisher', 'A fisherman. “My brother went down to the coast,” he says. “He had a green boat. He never kept a supper in his life.”'),
        at('wife', 'A woman in a good coat. “I wrote it,” she says. “I threw it in myself, ten years ago. I should like to know whether I was right.”'),
        at('grandmother', 'A very old woman. “It is not mine,” she says. “But nobody has written to me since the locusts, and these two do not even agree on the hand.”'),
      ] },
      { is: 'choose', says: 'The monks are looking at the river. It is up to you, apparently.', options: [
        { id: 'fisher', label: 'Give it to the fisherman', says: 'He reads it standing in the water. Then he goes home and sets out two bowls. He has done so every evening since, and says that it is only habit.' },
        { id: 'wife', label: 'Give it to the woman who wrote it', says: 'She reads it through twice. “No,” she says, “I was not,” and she asks how one gets to the coast from here.' },
        { id: 'old', label: 'Give it to the very old woman', says: 'She has the monk read it to her, and puts in what is missing, and it is a much better letter. She comes back for it on market days.' },
      ] },
    ],
  },
  {
    id: `${JOIN}.shoes`, title: 'Eleven left shoes', land: W, gives: { karma: 1 }, when: { done: [`${JOIN}.pool`, `${W}:lowWater.marks`] },
    asks: ['Eleven children’s shoes, all left. The youngest monk has worked it out in the night, and is standing outside your door with a basket. “How many doors did you say there are,” he says, “at Low Water?”'],
    parts: [{ is: 'marks', says: 'Take them home.', holding: 'basket', marks: [
      at('smallDoor', 'You hold a shoe against the lowest line on the first door. It is the right size for that line and for no other.'),
      at('twinDoor', 'Two of the same, with the same patch. On this door the lines go up in pairs.'),
      at('redDoor', 'One has a bell sewn on it. You had forgotten that people do that, so that they can hear where somebody has got to.'),
      at('lastDoor', 'The last shoe fits nobody. You look again. There is a line cut lower than the lowest, almost on the ground, and no name.'),
    ] }],
    end: 'They stand on eleven doorsteps in a hand of water, toes inward, as if everybody had just gone in.',
  },
  {
    id: `${JOIN}.copy`, title: 'The river book, page seven', land: W, gives: { insight: 'water' }, when: { hours: [6, 18] },
    keep: 'your own copy of three pages of the river book', use: { is: 'shelf', line: 'Page nine has one word in it which is in your hand. The book does not seem to mind.' },
    asks: ['The eldest monk has been copying the river book, nine pages, stroke by stroke. He has got as far as six. “Then my eyes went on without me,” he says. He moves over on the bench.'],
    parts: [
      { is: 'marks', says: 'Page seven. It is one sentence, and it goes on for the whole page.', inOrder: true, holding: 'brush', marks: [{ id: 'desk' }, { id: 'seven', after: 30, says: '“It takes the way that is offered,” you write, “and has never been heard to ask who offered it.”' }] },
      { is: 'marks', nextDay: true, says: 'Page eight.', inOrder: true, holding: 'brush', marks: [{ id: 'desk' }, { id: 'eight', after: 30, says: '“Two rivers do not mix at once. For half a day they lie side by side and are polite.” Somebody has drawn a very small duck between the lines. You copy the duck.' }] },
      { is: 'choose', nextDay: true, says: 'On page nine there is a hole, and worms have had the word. “A river is never lost,” it says, “it is only”. The monk is waiting with his hands folded.', options: [
        { id: 'elsewhere', label: 'elsewhere', says: '“Yes,” he says. “That is rather comforting.” He has you read it to him again.' },
        { id: 'late', label: 'late', says: 'He laughs until he has to hold on to the desk. The other two come to see what it is.' },
        { id: 'blank', label: 'Leave the gap', says: '“Six other people have copied this,” he says, “and all six filled it in.” He looks at the gap with great satisfaction.' },
      ] },
    ],
  },
  {
    id: `${JOIN}.firstBell`, title: 'What the river will not let go of', land: W, when: { realm: 3, done: [`${JOIN}.bell`] },
    asks: ['The river gives back what it takes, at the shrine, sooner or later. All but one thing. You can feel it down there at the bottom of the pool, round and patient, like a word on the tip of somebody’s tongue.'],
    parts: [
      { is: 'marks', says: 'Go down and look.', inOrder: true, within: 75, marks: [{ id: 'pool' }, { id: 'silt', says: 'Brown on this side of you and clear on that, all the way down, and you between them.' }, at('oldBell', 'It is a bell, larger than the one above. When the bell up there is rung, this one moves. It has never once been late.')], spoilt: { breath: 'You came up for air, and Brother Yun has caught you in his net. He is delighted, and then he is not. Begin again.' } },
      { is: 'choose', says: '“That is our first one,” says the eldest monk. “It fell in on the day it was hung. We should be grateful if you left it.” You could lift it. You could also not.', options: [
        { id: 'leave', label: 'Leave it', says: 'He bows, rather lower than he needs to. That evening the bell is rung once for somebody travelling, and you hear both.' },
        { id: 'ask', label: 'Ask why', says: '“It is the one that answers,” he says. “If it were up here we should only have two bells.” You leave it.' },
      ] },
    ],
  },
  {
    id: `${JOIN}.leaf`, title: 'A leaf on the shelf by the gate', land: W, keep: 'a leaf about water: on being carried', use: { is: 'set', set: 'waterLeaves' }, when: { done: [`${ROOFS}.notes`] },
    asks: ['It lies between a comb and a wooden spoon: one page, written small, by somebody whose hand you know. You have seen a whole wall of it. The youngest monk says that you may have it if you leave something in its place. The shelf does not like gaps.'],
    parts: [{ is: 'choose', says: 'What do you leave?', options: [
      { id: 'button', label: 'A button off your coat', says: 'It has a place of its own by evening, and a label: “Button. Owner known.”' },
      { id: 'stone', label: 'A pebble from the road', says: '“That is not lost,” he says. You ask how he knows. He thinks about it, and writes the label.' },
      { id: 'name', label: 'Your name, on a slip', says: '“In case somebody comes for me,” you say. He puts it at the front.' },
    ] }],
    end: '“It is no use holding on to water,” says the leaf. “But it will hold on to you, if you lie flat and stop arguing.”',
  },

  // ---- The Two Lantern Crossing
  {
    // Whoever has done this knows the second tune for the flute (../../tunes.ts, "crossing"): the same five notes.
    id: `${W}:twoLanternCrossing.song`, title: 'The line that is missing', land: W, when: { done: [`${W}:whistlingCanes.sound`] },
    asks: ['“I shall cross when it is finished,” says the singer. She has been at the crossing since the last market but one. The ferryman has begun to hum it, and is not pleased about that.'],
    parts: [
      { is: 'marks', says: 'Stand by her and hear it through.', marks: [{ id: 'heard', after: 20, says: 'It goes out over the water, up, and up, and stops like a foot over a missing stair. “There,” she says. “I had that line from a woman with baskets.”' }], spoilt: { left: 'She breaks off. “It is short,” she says, “but it is not that short.” Begin again.' } },
      { is: 'marks', nextDay: true, says: 'Find the line in the bamboo wood, where the baskets come over the wall.', inOrder: true, marks: [
        { id: 'wall', says: 'A basket comes over the wall, and nearly has you. Somebody on the other side is singing while she throws.' },
        { id: 'listen', after: 15, says: '“That old thing?” says a voice behind the wall. “It is what we sing for the last one of the day. Is there more of it?”' },
      ] },
      { is: 'solve', nextDay: true, says: 'Bring it back to her. The line starts in the middle, climbs by halves to the top, and comes down the way it went.', right: ['middle', 'halfHigh', 'high', 'halfHigh', 'middle'], wrong: 'She listens with her head on one side. “No,” she says, “that one is somebody else’s.” Begin the line again.', turns: [
        { id: 'low', label: 'Low' }, { id: 'halfLow', label: 'Half low' }, { id: 'middle', label: 'Middle' }, { id: 'halfHigh', label: 'Half high' }, { id: 'high', label: 'High' },
      ] },
    ],
    end: 'She sings it from the beginning, and this time it lands. Then she picks up her bundle and looks at the boat for a while. “Now I shall have to go to the wedding,” she says.',
  },
  {
    id: `${CROSS}.passenger`, title: 'Who else is in the boat', land: W, again: true, when: { hours: [21, 4] },
    asks: ['At night there is generally somebody in the boat before you. They sit in the bow with their backs to the lantern. The ferryman’s sister does not talk, but she has raised one eyebrow, and that means: go on, then.'],
    parts: [{ is: 'guess', says: 'Who is it tonight?', tries: 2, wrong: 'You ask, politely. The back in front of you becomes a little straighter. The eyebrow goes down.', among: [
      { id: 'cook', label: 'A cook, after a wedding', tell: 'They smell of ginger and other people’s happiness, and they have taken off their shoes.' },
      { id: 'doctor', label: 'A doctor, being fetched', tell: 'There is a bag on their knees. They look at the far bank, and then at the water, as if one might be hurried by way of the other.' },
      { id: 'thief', label: 'A thief, going home', tell: 'They have sat down so that nothing they are wearing touches anything else that they are wearing.' },
      { id: 'groom', label: 'Somebody on the way to propose', tell: 'Their lips are moving. They get as far as the third word, stop, and begin again.' },
      { id: 'child', label: 'A child who has run away', tell: 'The feet do not reach the floor. There is a bundle, and out of the bundle looks a cat.' },
    ] }],
    end: 'On the bank they turn round, since you know already, and tell you the rest of it. It takes as long as it takes her to tie up the boat, and she ties it up rather slowly.',
  },
  {
    id: `${CROSS}.rope`, title: 'The one thing they agree on', land: W, when: { hours: [17, 21], done: [`${CROSS}.lanterns`] },
    asks: ['“The rope will hold,” says the ferryman, going in. “The rope will hold,” says his sister, coming out. It is the only thing that they have ever both said. You have had your hand on it. It will not hold.'],
    parts: [
      { is: 'give', says: 'Bring three lengths of good rope. They have not asked for any. They are watching you not mention it.', gives: [[{ itemId: 'twisted_rope', qty: 3 }]] },
      { is: 'solve', nextDay: true, says: 'It takes three to splice it. “Open the old one first,” he says. “Then lay the new across,” she says. “Under,” he says. “Over,” she says, “and then under.” “That is what I said,” he says, “and then you pull.”', right: ['open', 'lay', 'over', 'under', 'pull'], wrong: '“She did it her way,” he says. “He did it his,” she says. It is lying on the ground in three pieces. Begin again.', turns: [
        { id: 'under', label: 'Under' }, { id: 'pull', label: 'Pull' }, { id: 'open', label: 'Open the old strands' }, { id: 'over', label: 'Over' }, { id: 'lay', label: 'Lay the new across' },
      ] },
    ],
    end: 'It is dark, and neither lantern has been lit, and all three of you are standing in the river holding on to it. “The rope will hold,” they both say. Then nobody says anything for a while. Nobody has let go.',
  },
  {
    id: `${CROSS}.pole`, title: 'Take her over in the dark', land: W, gives: { insight: 'water' }, when: { hours: [22, 3], done: [`${CROSS}.rope`] },
    asks: ['She puts the pole in your hands and the lantern out, and sits down in the bow, where the passengers sit. She has never sat there. She seems to be thinking about the view.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'pole', marks: [
      { id: 'push' }, { id: 'deep', after: 12, says: 'The pole finds no bottom. You are not to look for it. You are to wait until it comes back up by itself, and it does.' }, { id: 'current', after: 12, says: 'Here the river leans on you. If you lean back it stops, like anybody.' }, { id: 'bank', after: 10 },
    ], spoilt: { lamp: 'You lit the lantern to see where you were. Now you can see the lantern. She blows it out, and points back to the bank you came from.' } }],
    end: '“Again,” she says. It is the only word that you have ever heard her say on the water. At first you think that you did it badly.',
  },
  {
    id: `${CROSS}.seventh`, title: 'Where she wants to go', land: W, when: { realm: 4, hours: [21, 4], done: [`${W}:gooseDroverAtNight.walk`] },
    asks: ['The seventh passenger always gets off before the bank. She stands up in the middle of the river, steps over the side as one steps over a sill, and is gone. Tonight the feather is pointing at her like a finger. She turns round. She is about sixteen.'],
    parts: [
      { is: 'choose', says: '“You can see me,” she says. “Then you might as well say something.”', options: [
        { id: 'where', label: 'Ask where she wants to go', says: '“Across,” she says, as if it were obvious. “I have never been across. I always remember that I left the stove on.”' },
        { id: 'stove', label: 'Tell her that the stove is out', says: 'She stares at you. “Are you sure?” she says. You are quite sure. It has been out for ninety years. “Oh,” she says. “Oh, good.”' },
      ] },
      { is: 'marks', says: 'Take her over. Hold the lantern so that she can see the edge.', inOrder: true, holding: 'lantern', marks: [{ id: 'middle', says: 'The middle of the river. She half stands up. You keep on talking. She sits down again.' }, { id: 'farBank' }], spoilt: { stopped: 'You stopped talking, in the middle, and she remembered something. There is nobody in the bow. Come again another night.' } },
    ],
    end: 'She gets out on the far side, and stamps on it. Then she walks up the road, looking at everything. The ferryman’s sister lifts the pole out of the water and holds it upright until she is out of sight.',
  },

  // ---- Heronwatch
  {
    id: `${HERON}.water`, title: 'Six places on the water', land: W, gives: { skill: 'fishing' }, when: { done: [`${HERON}.hull`] },
    asks: ['Now that you have a boat, everybody at Heronwatch tells you about somewhere. They tell you behind each other’s backs. There are six of them, and not one can be seen from the jetty.'],
    parts: [{ is: 'marks', marks: [
      at('reedIsland', 'An island made of last year’s reeds. It was further east yesterday. On it a heron sits on eggs and looks at you as if you had come about the rent.'),
      at('drownedRoad', 'A road, two hands under your keel, with ruts in it. You follow it for a while. It is going to the middle.'),
      at('bellPost', 'A post with a bell. When the wind is from the west it rings for dinner in a village that has moved.'),
      at('stillCircle', 'A round place without a ripple. You row across it, and nobody says anything until you are out.'),
      at('garden', 'A raft with cabbages. An old man leans on a hoe. He asks whether the war is over. You say that it is. He says that he will give it another year.'),
      at('emptyBoat', 'A boat with nobody in it, a rod out, and the tea still hot. You go away again, quietly. Somebody has gone to a great deal of trouble.'),
    ] }],
    end: '“Which of them is best?” they ask you on the jetty. You say that you could not say. Somebody gives you an eel.',
  },
  {
    id: `${HERON}.breath`, title: 'Taught by the children', land: W, gives: { body: true }, when: { hours: [9, 18] },
    asks: ['“You breathe like a grown-up,” says Little Eel. She is eight. She says it as a doctor would. Four others look at you from the water, with only their eyes showing.'],
    parts: [
      { is: 'marks', says: 'First lesson. Sit on the bottom, by the ladder, and count the legs of the jetty.', inOrder: true, marks: [{ id: 'ladder' }, { id: 'count', after: 15, says: 'You got to seven. “There are twenty,” says Little Eel. “It is not a race. That is why you lost.”' }] },
      { is: 'marks', nextDay: true, says: 'Second lesson. Let some of it out first. Nobody likes this one.', inOrder: true, marks: [{ id: 'ladder' }, { id: 'count', after: 25, says: 'Fourteen. Somewhere near the tenth you stopped wanting anything. A small hand has been holding your collar all along, in case.' }] },
      { is: 'marks', nextDay: true, says: 'Third lesson. Go down as if you lived there.', inOrder: true, marks: [{ id: 'ladder' }, { id: 'count', after: 40, says: 'Twenty. You looked at a snail on the way.' }] },
    ],
    end: '“You can stop now,” says Little Eel. You have come up, and are breathing like a bellows. “You still make a face,” she says. “But it is a different one.”',
  },
  {
    id: `${HERON}.supper`, title: 'A place at the table', land: W, when: { hours: [17, 21], done: [`${HERON}.nets`, `${HERON}.boat`] },
    asks: ['Three families have asked you to supper on the same evening. All three doors are open. Nobody has called out. They are only cooking rather loudly.'],
    parts: [
      { is: 'give', says: 'Nobody comes with empty hands. Bring something out of the lake.', gives: [[{ itemId: 'willow_perch', qty: 1 }], [{ itemId: 'smoked_perch', qty: 1 }], [{ itemId: 'lake_crab', qty: 2 }]] },
      { is: 'choose', says: 'You can only eat at one of them first.', options: [
        { id: 'long', label: 'The house with fourteen at the table', says: 'You are given a child to hold and a bowl to eat from, and later a different child. Nobody asks you a question that they stay to hear the answer to. You have not been so comfortable in months.' },
        { id: 'quiet', label: 'The house with two', says: 'They do not speak. Half way through he moves the ginger to her side, and she moves the soy to his. “We are quarrelling,” she explains to you.' },
        { id: 'uncle', label: 'The house with the uncle', says: 'He begins on the pike. By the second bowl it was as long as a boat. By the third it could talk. The rest of them say his last sentence along with him.' },
      ] },
    ],
    end: 'The other two have each kept something warm. You go home along the jetty very slowly, and rather upright.',
  },
  {
    id: `${HERON}.circle`, title: 'The still circle', land: W, when: { realm: 2, done: [`${HERON}.water`] },
    keep: 'a fishing line that came up dry', use: { is: 'show', to: `${WHISKER}.liang`, says: 'He runs it through his fingers from one end to the other. “Carp,” he says, but he says it very quietly, and he winds it up again far more neatly than you had it.' },
    asks: ['There is one place on the lake where nobody lets down a net. “It is only deep,” says the head of the boats. You ask how deep. He begins to talk about the weather.'],
    parts: [{ is: 'marks', says: 'Row out, and let a line down in the middle of it.', inOrder: true, holding: 'line', marks: [
      { id: 'stillCircle' }, { id: 'forty', after: 15, says: 'Forty fathoms. The lake is not forty fathoms deep.' }, { id: 'ninety', after: 20, says: 'Ninety. That was all the line there was in Heronwatch. It is hanging straight. Then it is not.' }, { id: 'up', after: 15, says: 'Something has taken the end of it and is considering. It lets go, gently. You wind it in.' },
    ], spoilt: { drifted: 'You drifted out over the edge, and there is a wind again, and gulls. The line has touched the bottom, in mud, at six. Begin again.' } }],
    end: 'The last fathom comes up quite dry, and warm, and there is a knot in the end of it that you did not tie.',
  },
  {
    id: `${HERON}.street`, title: 'It goes on under the mud', land: W, when: { realm: 3, done: [`${ROOFS}.roofs`, `${HERON}.water`] },
    asks: ['Everybody knows the six roofs. From your own boat, on a still evening, you let your mind go down past the weed, as you have learned to. There are not six.'],
    parts: [{ is: 'marks', says: 'Follow the street with the boat.', inOrder: true, marks: [
      at('sixthRoof', 'The seventh is next to the sixth, where it ought to be. It has been waiting to be counted for a very long time.'),
      at('square', 'Here it opens out. There is a well, and round it benches. People sat there in the evening.'),
      at('gate', 'A gate, with the bar still across it, on the inside. Beyond it there is only plain, and grass that has turned into mud.'),
      at('wall', 'You have come round to where you began. A hundred and forty houses. Nobody was in them: every door is shut, and not one has been forced.'),
    ] }],
    end: 'You tell the old man on the bench. “A hundred and forty,” he says after a time. “My grandmother always said that it was a village. I told her that she was exaggerating.”',
  },

  // ---- Shrine of the Whisker
  {
    id: `${WHISKER}.offering`, title: 'Will it come back?', land: W, again: true, gives: { blessing: 'fishing' }, when: { hours: [5, 20] },
    asks: ['You set a paper boat on the lake with a spoon of rice in it. If it goes out, the lake has said yes, and the next hour’s fishing is blessed. If it comes back you may eat the rice. It depends on where you let it go, and that is never where it was yesterday.'],
    parts: [{ is: 'guess', says: 'From which step?', tries: 2, wrong: 'It goes out as far as a stone’s throw, turns round, and comes back to you with great dignity. You eat the rice.', among: [
      { id: 'top', label: 'The top step', tell: 'The water is high today, and flat. The weed on the lower steps is all lying down.' },
      { id: 'second', label: 'The second step', tell: 'There is a thread of foam a little below the top. It is going somewhere, and not fast.' },
      { id: 'low', label: 'The lowest step', tell: 'All the little fish are at the foot of the stairs, with their noses pointing out.' },
      { id: 'side', label: 'Beside the steps, off the rock', tell: 'On the steps the water goes in and out like somebody breathing in their sleep. Beside them a feather is floating past, and does not turn round.' },
    ] }],
    end: 'It goes out, small and white, and past the point, and it does not hurry. You watch until you are no longer sure that it is what you are watching.',
  },
  {
    id: `${WHISKER}.proofs`, title: 'The twelfth proof', land: W, when: { done: [`${WHISKER}.beacon`] },
    asks: ['Priest Liang has eleven proofs that the whisker is a carp’s, and would like twelve. It is as long as a boat, black, and thicker at one end than your thumb. “A large carp,” he says.'],
    parts: [
      { is: 'marks', says: 'Go through the first three with him, to be sure of the ground.', marks: [
        at('float', '“One: it floats.” You put it in the basin. It lies on the bottom, and the water stands up a little round the edges to get away from it.'),
        at('smell', '“Two: it smells of carp.” You smell it. You both think of rain, at the same moment, and look up.'),
        at('drawing', '“Three: it is in the book.” There is a carp in the book. Somebody has made its whiskers longer, with a different ink, up to the edge of the page.'),
      ] },
      { is: 'choose', nextDay: true, says: 'By evening he has eight fewer than he had at breakfast. He is quite cheerful. “And the twelfth?” he says.', options: [
        { id: 'priest', label: 'A carp has never minded your saying so', says: 'He writes it down at once. “That is much the best of them,” he says. “It has manners on both sides.”' },
        { id: 'none', label: 'Say that there is no twelfth', says: '“No,” he says. He strokes the case. “Do you know, I think that I should have been rather sad if there had been.”' },
        { id: 'ask', label: 'Ask whose he thinks it is, at night', says: 'He goes and looks out at the lake, and shuts the shutter. “At night,” he says, “I think that it is a carp very much indeed.”' },
      ] },
    ],
  },
  {
    id: `${WHISKER}.landed`, title: 'The one that nobody has landed', land: W, when: { hours: [20, 4], sky: ['clear'], done: [`${WHISKER}.offering`, `${HERON}.hull`] },
    keep: 'a scale as big as a plate', use: { is: 'shelf', line: 'Some mornings it is wet. On those days you take a hat, and you have not been wrong yet.' },
    asks: ['A clear night and a blessed line, off the point. You have hardly let it down when something takes it. It does not pull. It takes it as somebody takes your arm, and the boat begins to move.'],
    parts: [
      { is: 'marks', says: 'You are not going to land it. Hold on, and see where it is going.', inOrder: true, holding: 'line', marks: [{ id: 'point' }, at('coldBay', 'It lets go in a bay without a name. There is a landing stage here, and a lamp hook, and no path.')], spoilt: { cut: 'You cut the line. A moment later you hear it sigh, or else the lake did. Another night.' } },
      { is: 'marks', nextDay: true, says: 'It has taken the line before you have baited it.', inOrder: true, holding: 'line', marks: [{ id: 'point' }, at('stoneHead', 'It lets go above a stone face as large as a house, lying on its back, looking up at the stars through two fathoms. It looks as if it had been told that it might.')], spoilt: { cut: 'You cut the line. The boat turns slowly round, by itself, to face home. Another night.' } },
      { is: 'marks', nextDay: true, says: 'This time you have brought a coat, and something to eat.', inOrder: true, holding: 'line', marks: [{ id: 'point' }, at('middle', 'Out in the very middle it stops, and lets you drift. All round the boat the stars are in the water, and one after another, in a long line, they go out and come on again.')], spoilt: { cut: 'You cut the line. You could not say why. You row home, feeling that you have left in the middle of a sentence. Another night.' } },
    ],
    end: 'The line goes slack. Something the size of a plate is lying in the boat, and you did not hear it put there.',
  },
  {
    id: `${WHISKER}.rain`, title: 'Sit it out', land: W, gives: { insight: 'rain' }, when: { hours: [18, 6], sky: ['rain'] },
    asks: ['The rain has come up the lake like a wall with a noise in it. The boats are all in. Priest Liang is holding the beacon’s lid on with both arms. “You might go home,” he shouts. “I generally wish that I had.”'],
    parts: [{ is: 'marks', says: 'Stay with the beacon until it is over.', inOrder: true, marks: [
      { id: 'beacon' }, { id: 'worst', after: 30, says: 'It stops being drops. There is only one of it, and you are in it. You try to hear the lake and cannot. They have become the same thing.' }, { id: 'under', after: 30, says: 'Then you hear that it was never one noise. It is falling on stone, on water, on leaves, on a hat. You could draw the whole point with your eyes shut.' },
    ], spoilt: { left: 'You ran for the porch. From there it is only bad weather. Go back, if you want the rest of it.' } }],
    end: 'It goes over the hills and leaves you dripping. The beacon is still lit. So, a little, is the priest’s sleeve.',
  },
  {
    id: `${WHISKER}.groove`, title: 'The stone that is worn', land: W, gives: { karma: 1 }, when: { realm: 3, done: [`${WHISKER}.still`] },
    asks: ['Below the point, where the light stops, there is a ring of standing stones. Eleven are green and soft with weed. You can feel from up here that the twelfth is bare.'],
    parts: [
      { is: 'marks', says: 'Go down to it.', inOrder: true, within: 80, marks: [{ id: 'step' }, { id: 'ring' }, at('groove', 'A groove, as wide as your two arms, polished like a banister. Something comes here and leans on this stone, and rubs, and has done so since before there was a shrine.')], spoilt: { breath: 'You have to go up. Something moves aside to let you by. Begin again when your heart has slowed down.' } },
      { is: 'choose', says: 'A fishing spear is stuck in the groove, broken off, with its barbs outward. It must be the first thing it meets, every time.', options: [
        { id: 'pull', label: 'Pull it out', says: 'It takes both feet against the stone. Afterwards you sit on the steps with it across your knees. All evening long, fish jump, right up to the shore, for no reason.' },
        { id: 'bend', label: 'Knock the barbs flat', says: 'You do it with a stone, as softly as you can. When you look back from the steps the ring of water above it has begun to turn. It goes round once, and then the other way, to make sure.' },
      ] },
    ],
  },
  {
    id: `${WHISKER}.leaf`, title: 'The priest’s bookmark', land: W, keep: 'a leaf about water: on being deep', use: { is: 'set', set: 'waterLeaves' }, when: { done: [`${ROOFS}.notes`, `${WHISKER}.proofs`] },
    asks: ['It has been in the book of carp all the time, at the page of the long whiskers. He uses it to keep his place. You know the hand. “It came in on the steps,” says Priest Liang. “I took it for an answer, but I had not asked anything.”'],
    parts: [{ is: 'marks', says: 'He will part with it, once you have found him something else that will lie flat.', inOrder: true, marks: [at('feather', 'A heron’s feather. He tries it. It tickles the carp.'), at('reed', 'A reed. It falls out.'), at('string', 'A bit of red string off a paper boat that came back. He shuts the book on it, and opens it again at the right place, and is quite overcome.')] }],
    end: '“Shallow water talks,” says the leaf. “If you want to know how deep it is, wait until it has nothing more to say.”',
  },

  // ---- The Roofs Below
  {
    id: `${ROOFS}.dryLeaf`, title: 'Under the kettle', land: W, keep: 'a leaf about water: on boiling', use: { is: 'set', set: 'waterLeaves' }, when: { done: [`${ROOFS}.notes`] },
    asks: ['In the dry room the kettle stands on a folded sheet, to spare the table. You have seen it every time that you were here. Now you have read the wall, and it occurs to you to look at what is under the kettle.'],
    parts: [{ is: 'marks', inOrder: true, marks: [at('kettle', 'You lift it. It is full. You put it down on your own sleeve, so as not to make a mark.'), { id: 'unfold', after: 8, says: 'There is a ring on the page, from the kettle, and the writing goes round the ring.' }] }],
    end: '“It sits quite still until it cannot,” says the leaf, “and then it is all over the ceiling. I should not like to have been blamed for that when I was young. I was.”',
  },
  {
    id: `${ROOFS}.rhythm`, title: 'A hand up, a hand down', land: W, again: true, gives: { insight: 'water' }, when: { done: [`${ROOFS}.roofs`], unless: { chose: `${SLUICE}.mend`, as: 'mend', says: 'The water stands in the window and does not move any more. You drew that line yourself.' } },
    asks: ['One window of the dry room looks out under the lake, and there is no glass in it. The water stands in the frame and does not come in. It moves a hand up and a hand down. You sit down in front of it with your legs crossed.'],
    parts: [{ is: 'marks', says: 'Breathe with it. Do not count.', inOrder: true, marks: [{ id: 'window' }, { id: 'level', after: 30, says: 'You have it. In as it rises, out as it falls. A perch has stopped to watch the two of you.' }, { id: 'changed', after: 35, says: 'It has changed. It waited, at the top, for about as long as a thought. You waited too, and you had not been told to.' }], spoilt: { counted: 'You counted. You were at seven, and the lake was not. Shake out your legs, and begin again.' } }],
    end: 'When you get up, the perch does not. It had only wanted to see whether you would get the hang of it.',
    later: { asks: ['You sit down in front of the window again, with your legs crossed. The water moves a hand up and a hand down.'], ends: [
      'A small eel looks in, breathes with you twice, and has to go.',
      'When you get up your knees crack, and everything outside the window leaves at once.',
      'It is darker out there than when you sat down. You could not say when that happened.',
    ] },
  },
  {
    id: `${ROOFS}.lamp`, title: 'Who lights the lamp', land: W, when: { done: [`${ROOFS}.roofs`] },
    asks: ['It is always lit. The oil is always fresh. There is no footprint in the dust, except yours, and there is no dust, except on the door. You have four ideas about it.'],
    parts: [
      { is: 'marks', says: 'The first idea is to blow it out and wait.', inOrder: true, marks: [{ id: 'blown', hours: [18, 24] }, { id: 'waited', hours: [2, 6], says: 'You sat up. It stayed dark. At first light you nodded, for the space of one breath. Then you saw your own shadow on the wall.' }] },
      { is: 'marks', nextDay: true, says: 'The second is to put flour on the floor.', marks: [at('flour', 'In the morning there is a line of writing in it, done with one finger. “You might have swept up after yourself.”')] },
      { is: 'marks', nextDay: true, says: 'The third is to bring oil, since somebody must be paying for it.', holding: 'oilJar', marks: [at('oil', 'The jar has been moved from where you put it to where it belongs. Beside it are two boiled eggs, in a cloth.')] },
      { is: 'marks', nextDay: true, says: 'The fourth is to knock.', marks: [at('knock', '“It is open,” says somebody on the outside of the window, up to her elbows in a boat. “It has always been open. Nobody ever knocks.”')] },
    ],
    end: 'She is from Reed Landing, and her arms are strong. “He asked my mother to keep it lit until he was finished,” she says. “Then she asked me. Nobody told me that he was finished. Did they tell you?”',
  },
  {
    id: `${ROOFS}.chair`, title: 'The second chair', land: W, again: true, when: { realm: 2, done: [`${ROOFS}.stair`] },
    asks: ['Behind the lower door the table is still laid for one, with the other chair pulled out. You sit down on it. Nothing happens, in a pleasant way. But when you come back, something on the table is not where it was.'],
    parts: [{ is: 'guess', says: 'What has been moved?', tries: 2, wrong: 'There is dust on it, and under the dust there is no mark. You have touched it now, though, so that tomorrow will be difficult for both of you.', among: [
      { id: 'bowl', label: 'The bowl', tell: 'There is a clean ring on the wood, and beside it a clean ring with something standing in it.' },
      { id: 'sticks', label: 'The chopsticks', tell: 'Whoever sat here was left-handed. Yesterday they were not.' },
      { id: 'cup', label: 'The cup', tell: 'There is a drop running down the leg of the table. It has only got half way.' },
      { id: 'lid', label: 'The lid of the pot', tell: 'Nothing has been moved on this side. But it smells of dinner.' },
      { id: 'chair', label: 'Your chair', tell: 'You sat down without having to pull anything out. It takes you some time to see what is odd about that.' },
    ] }],
    end: 'You put it back where it was. When you come again the other chair has been pushed in a little, so that you can get by.',
    later: { asks: ['The table is laid for one, and the other chair is pulled out for you. Something has been moved again.'], ends: [
      'You put it back. The next time you look at the chair opposite, there is a cushion on it.',
      'You put it back. There is a fish at the crack of the door, and it seems to have been watching the game.',
      'You put it back a little crooked, to see what happens. From behind you comes the smallest possible scrape.',
    ] },
  },
  {
    id: `${ROOFS}.door`, title: 'Four rooms under the lake', land: W, pay: { stones: 20 }, when: { realm: 2, done: [`${ROOFS}.stair`, `${HERON}.breath`] },
    keep: 'a leaf about water: on finding a way', use: { is: 'set', set: 'waterLeaves' },
    asks: ['Past the table there is another door, and the street goes on behind it, in green light. In each house the air has kept to one room, up under the beams. You can go from one breath to the next, if you know where the next one is.'],
    parts: [
      { is: 'marks', says: 'From air to air: the shop, the school, the kitchen.', inOrder: true, within: 120, marks: [at('shop', 'A shop. The scales are level. There is an iron box, with four wheels on it instead of a lock.'), at('school', 'A school. Nineteen small benches. On the wall there is a sum in chalk that nobody has rubbed out.'), at('kitchen', 'A kitchen. A row of hooks, and a very old smell of onions.')], spoilt: { breath: 'You turned the wrong way, towards the light, and came up in the lake under a surprised duck. Begin again at the lower door.' } },
      { is: 'solve', nextDay: true, says: 'The teacher’s sum: “If the lake is as deep as six roofs, and a roof is as high as three men, and we begin from the bottom, how many men must stand on each other before one of them gets his hair dry? Do not forget him.” The shopkeeper has set the box by it. It opens to one number, and then a word.', right: ['eighteen', 'and', 'one'], wrong: 'The wheels go round to the beginning, one after the other, like a sigh in a classroom.', turns: [
        { id: 'nine', label: 'Nine' }, { id: 'eighteen', label: 'Eighteen' }, { id: 'and', label: 'And' }, { id: 'one', label: 'One' }, { id: 'less', label: 'Less' },
      ] },
    ],
    end: 'In the box lie the takings of a last quiet afternoon, and a leaf. “It has never found a way,” says the leaf. “It tries all of them. Afterwards we say that it found one.”',
  },
  {
    id: `${ROOFS}.wall`, title: 'What is breathing in the wall', land: W, gives: { art: 'cat_formation_threeStakesGuardingArray' }, when: { realm: 3, done: [`${ROOFS}.door`, `${ROOFS}.rhythm`] },
    asks: ['There is a fourth room, and it is dry, and it ought not to be. Every wall in it leans outward by a hair, and back again. You know that breath. You have sat in front of it upstairs. This is where it comes from.'],
    parts: [
      { is: 'marks', says: 'Go over the wall with your palms, and find what is doing it.', inOrder: true, marks: [at('stake1', 'A peg of black wood, driven in at the height of a child. It is warm.'), at('stake2', 'A second. The line that joins them has been drawn with a finger, in soot. It is still wet.'), at('stake3', 'A third, behind the stove. Three pegs and some soot have been holding up a lake.')] },
      { is: 'solve', nextDay: true, says: 'Draw it yourself, on the floor, as they did. They did it by the breath: a peg on the way up, the line while it waits at the top, a peg on the way down. And then the third peg, because two will always fall out.', right: ['peg', 'line', 'pegDown', 'third'], wrong: 'The chalk is suddenly wet. It was only a small mistake, and it is only a small puddle. Begin again.', turns: [
        { id: 'line', label: 'Draw the line' }, { id: 'third', label: 'Set the third peg' }, { id: 'pegDown', label: 'A peg, as it falls' }, { id: 'peg', label: 'A peg, as it rises' },
      ] },
    ],
    end: 'A dry place, the size of a tray, stands on the floor. You pour your flask over it, and it runs off on all sides, like people round a quarrel.',
  },
  {
    id: `${ROOFS}.sutra`, title: 'All seven leaves', land: W, gives: { item: 'manual_flowing_river' },
    asks: ['You lay them out on the dry floor, all seven. They do not go in any order. Then the lamp moves in a draught, and you see that they are not seven pages. They are one page, and the river goes through it from side to side.'],
    parts: [{ is: 'marks', says: 'Turn them until the river runs.', inOrder: true, marks: [{ id: 'first' }, at('bend', 'The ring of the kettle goes over the hole that worms have made. It was never a hole. It is a pool.'), { id: 'mouth', after: 10, says: 'The last leaf goes down, and all the lines join up. It says something else now. It says how to do it.' }] }],
    end: 'It is the Flowing River Sutra, from the beginning to the end. In the corner, very small: “I had it from the lake. Kindly do not thank me. I was only the one with the pen.”',
  },

  // ---- Nine Paddle Landing
  {
    id: `${PADDLE}.week`, title: 'A crate, and somebody to sign for it', land: W, again: true, order: {}, when: { hours: [6, 18], done: [`${PADDLE}.cargo`] },
    asks: ['“To Heronwatch,” says the slip, “and get it signed.” It is the second half that takes the time. Nobody at Heronwatch will own to being able to write until they know what it is about.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'crate', marks: [{ id: 'quay' }, { id: 'heronwatch' }, at('signed', 'They hold a short meeting. In the end it is signed by a child of six, very large, with a drawing.')], spoilt: { wet: 'You put it down in the wet. It was salt. There is rather less of it. Tong Dali gives you another, and a look. Begin again.' } }],
    end: 'Clerk Ning files the drawing. He has a great many of them, and takes them out on slow days.',
    later: { asks: ['Another crate for Heronwatch, and another slip to be signed. They can see you coming from the jetty, and are all suddenly busy.'], ends: [
      '“That is a horse,” says Clerk Ning, holding the slip at arm’s length. He files it under horses.',
      'This one has the whole family in it, and you, at the edge, with very long arms.',
      'The clerk stamps it. Then he takes out a pencil and puts in a sun.',
    ] },
  },
  {
    id: `${PADDLE}.passengers`, title: 'Across, for a friend of a friend', land: W, again: true, when: { hours: [6, 20], done: [`${HERON}.hull`] },
    asks: ['It has got about that you have a boat. There is somebody on the quay with a bundle, who would not dream of asking. “Only across,” they say. They do not say to where. They think that they have.'],
    parts: [{ is: 'guess', says: 'Where do they want to go?', tries: 2, wrong: '“Oh,” they say as you turn the bow, “no, no, this is lovely too.”', among: [
      { id: 'heronwatch', label: 'Heronwatch', tell: '“My brother will be asleep,” they say. “He gets up when decent people go to bed. You can smell which house.”' },
      { id: 'whisker', label: 'The Shrine of the Whisker', tell: 'They have brought a paper boat, and are holding it as if it might hear them.' },
      { id: 'joining', label: 'The Joining Waters', tell: '“I only want to see whether they have it,” they say. “I know that they will not have it. It was a very ordinary shoe.”' },
      { id: 'roofs', label: 'The Roofs Below', tell: 'There is oil in the bundle, and two eggs, and they look away when you look at it.' },
      { id: 'home', label: 'Nowhere. Only out, and back.', tell: 'There is nothing in the bundle. They have done their hair.' },
    ] }],
    end: 'They tell you why, about half way over, as people do in boats, looking at the water. You will not repeat it. It was mostly about soup.',
    later: { asks: ['Somebody is standing on the quay beside your boat, admiring the weather. They have a bundle. They would not dream of asking.'], ends: [
      'They tell you why, about half way over. It is about a brother-in-law. You had wondered when it would be.',
      'They say nothing until the bow touches. Then they press something into your hand, and it is half a pancake.',
      '“I shall find my own way back,” they say. They always say that. You wait behind the reeds, and row up as if by chance.',
    ] },
  },
  {
    id: `${PADDLE}.seat`, title: 'The ninth paddle', land: W, when: { every: { days: 7, on: 6 }, hours: [9, 18], done: [`${PADDLE}.race`] },
    keep: 'a pennant with a duck on it', use: { is: 'shelf', line: 'It was meant to be a heron. The boat has won once in twelve years, and that was the year the painter’s wife left him.' },
    asks: ['The long boat of the porters has eight people in it and nine seats. It has come last for eleven years. “It is not that we are bad,” says Tong Dali. “It is that we go round.”'],
    parts: [
      { is: 'marks', says: 'Take the ninth seat, and keep the stroke.', inOrder: true, within: 110, holding: 'paddle', marks: [{ id: 'start' }, { id: 'buoy1' }, { id: 'farBuoy', says: 'For the first time in eleven years the bow is pointing the same way as everybody’s face. Somebody behind you has begun to laugh and cannot stop.' }, { id: 'buoy3' }, { id: 'finish', says: 'Fourth. Fourth! They carry you round the landing as far as the fish market, and there they have to put you down, because of the fish.' }] },
      { is: 'choose', nextDay: true, says: 'The next race day there is somebody in the ninth seat, and the steering paddle is lying across yours. Which way round the far buoy?', options: [
        { id: 'close', label: 'Close, so that it scrapes', says: 'It scrapes. You lose a paddle, some paint and the man at the back, and you come in first by a hand. He swims in after you and is fourth.' },
        { id: 'wide', label: 'Wide, where the current is', says: 'Everybody shouts at you. Then the current takes hold, and they stop shouting, and you go past four boats that are all looking the other way.' },
        { id: 'follow', label: 'Behind the leader, until the end', says: 'The leader looks round to see who is there. Nobody has ever been there. He goes on looking, and into a jetty.' },
      ] },
    ],
  },
  {
    id: `${PADDLE}.backroom`, title: 'What is in the back room', land: W, givesBy: { clerk: { karma: 1 }, breeder: { karma: 2 }, traders: { karma: -1 } }, when: { hours: [18, 24], done: [`${PADDLE}.papers`] },
    asks: ['Clerk Ning puts the crates with lying papers into the back room, and there he stops being sure. “I write down that they are in there,” he says. “I have not written down what they are.” He holds out a lamp to you. He holds it out quite far.'],
    parts: [
      { is: 'marks', says: 'Open them.', marks: [
        at('thornapple', 'Thornapple, dried, tied up in bundles for tea. It would be a very short tea.'),
        at('tags', 'Ear tags, brass, a whole bag, with a buffalo stamped on them. Each has been cut out of something.'),
        at('list', 'A list of prices, without a name. “Calves, quiet: 40. Calves, not quiet: 15.” At the bottom, “The tall one says next week.”'),
      ] },
      { is: 'choose', says: 'There is a cough behind you. A marsh trader is standing in the door, with the scarf up to the eyes. Who is going to hear about this?', options: [
        { id: 'clerk', label: 'The clerk. It is his room.', says: 'He writes for a long time, and signs it, and then signs it again. “They will not like me,” he says. He sounds as if he had just put down something heavy.' },
        { id: 'breeder', label: 'The breeder at the stud', says: 'She lays the tags out on her table and says a name over each of them. There are twenty-three. At the last she gets up and takes her stick from behind the door.' },
        { id: 'traders', label: 'Nobody. You have seen crates.', says: 'The scarf nods. In the morning the back room is empty and swept, and there is a packet of tea on your windowsill. You do not drink it.' },
      ] },
    ],
  },
  {
    id: `${PADDLE}.ropewalk`, title: 'A hundred paces backwards', land: W, gives: { item: 'twisted_rope' }, when: { hours: [6, 18] },
    asks: ['The rope walk is one room, a hundred paces long and three wide. “You go backwards,” says Qian Shan, “and you give it a turn at every step. If you look where you are going, it is string.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'hemp', marks: [{ id: 'post' }, { id: 'thirty', after: 12, says: 'Thirty paces. The rope is humming between your hands. You would very much like to know what is behind you.' }, { id: 'seventy', after: 12, says: 'Seventy. There was a bucket somewhere, when you came in.' }, { id: 'end', after: 10, says: 'It was not in the way at all. She had moved it at forty, and has been walking beside you since, to see your face.' }], spoilt: { looked: 'You looked round. It is string. She adds it to the ball. It is a very large ball. Begin again at the post.' } }],
    end: '“Most people look round at the bucket,” she says. She cuts you a length. “Boats, nets, and once a man who wanted to get out of a window. They all come to me sooner or later.”',
  },
  {
    id: `${PADDLE}.signfor`, title: 'A crate for somebody like you', land: W, when: { realm: 2, done: [`${PADDLE}.papers`] },
    keep: { sign: 'a receipt for something you never saw', open: 'a lid with a chart scratched inside it', back: 'a carter’s thanks, and where he was going' },
    use: { sign: { is: 'map', place: 'thousandIsles:isleWithNoName', name: 'The Isle with No Name' }, open: { is: 'map', place: 'redDust:bittersweetVale', name: 'Bittersweet Vale' }, back: { is: 'map', place: 'redDust:tombOfTheTollSaint', name: 'Tomb of the Toll Saint' } },
    asks: ['It comes once a year. It has no sender, and on the lid it says, “For a cultivator. Any.” It makes the cats leave the building. Clerk Ning has got the paper ready, and has put his own chair on the far side of the room. “I would so much rather that it was you,” he says.'],
    parts: [{ is: 'choose', says: 'There is a line to sign on.', options: [
      { id: 'sign', label: 'Sign, and leave it shut', says: 'The ink dries at once. The crate is empty now. You can tell by the sound. On the receipt a small island has come up, in the place where the stamp would be.' },
      { id: 'open', label: 'Open it first', says: 'There is another crate inside, and in that another, and in the last one there is nothing but a smell of apricots. Somebody has scratched a chart on the inside of the lid.' },
      { id: 'back', label: 'Send it back', says: 'The carter who brought it looks at you as if you had taken a stone off his chest. “Nobody has ever,” he says. He tells you where he will leave it, and draws you the way.' },
    ] }],
  },
  {
    id: `${PADDLE}.leaf`, title: 'Filed under complaints', land: W, keep: 'a leaf about water: on being in the way', use: { is: 'set', set: 'waterLeaves' }, when: { hours: [7, 18], done: [`${ROOFS}.notes`] },
    asks: ['“A page about water?” says Clerk Ning. “Handwritten? That will have been handed in. Everything is handed in. And it will have been filed. The question is only what I thought it was.”'],
    parts: [{ is: 'solve', says: '“My father did the filing in those days. First by who brought it: a fisherman, so, Boats. Then by what is wrong with it: it was wet. And last by what it wanted from us. It wanted nothing. That goes under Complaints. He thought it the worst kind.”', right: ['boats', 'wet', 'complaints'], wrong: 'A drawer full of bills for a bridge. There has never been a bridge. Clerk Ning shuts it very gently, and you begin again.', turns: [
      { id: 'lost', label: 'The drawer marked Lost' }, { id: 'wet', label: 'The drawer marked Wet' }, { id: 'complaints', label: 'The drawer marked Complaints' }, { id: 'boats', label: 'The cupboard marked Boats' }, { id: 'taxes', label: 'The cupboard marked Taxes' },
    ] }],
    end: '“Put a stone in its way,” says the leaf, “and it will thank you for the company, and go round. It is the stone that remembers it as a quarrel.” Someone has stamped it: RECEIVED.',
  },
  {
    id: `${PADDLE}.bun`, title: 'A bun for nothing', land: W, when: { hours: [10, 16], done: [`${W}:gooseDroverAtNight.walk`] },
    asks: ['She has a tray round her neck and calls out her buns in the middle of the quay, at noon, and nobody turns round. The feather in your sleeve does. “Fresh,” she says to you. “They are always fresh. That is what I cannot understand.”'],
    parts: [
      { is: 'choose', says: 'The bun is warm. It weighs nothing at all. She is watching you with her head on one side.', options: [
        { id: 'eat', label: 'Eat it', says: 'It tastes of a kitchen where you have never been, very early, with snow outside. “Well?” she says. You tell her. She puts both hands over her mouth.' },
        { id: 'pay', label: 'Pay for it', says: 'She looks at the coin for a long time. “That is the first today,” she says. She is wearing a summer jacket, and it has been out of fashion for sixty years.' },
      ] },
      { is: 'marks', says: 'She asks you for one thing: would you call out for her, once? She thinks that she may have lost her voice.', marks: marks('called') },
    ],
    end: '“Buns!” you shout. The whole quay turns round and looks at you, and at the empty place beside you. For a moment some of them sniff the air. She curtsies.',
  },

  // ---- Whistling Canes
  {
    id: `${CANES}.pattern`, title: 'Over, under, over', land: W, gives: { craft: 'bamboo', piece: 'bamboo.splints' }, when: { done: [`${CANES}.flute`] },
    keep: 'a strip woven in a pattern of your own', use: { is: 'shelf', line: 'Anybody at Whistling Canes could pick it out from a hundred others, and they will tell you what you were thinking at the time.' },
    asks: ['“Everybody here has a pattern,” says Zhu Lan. “My aunt’s is four over and one under, because she had four sons and then stopped.” She pushes a cane across to you, and a knife. “You had better split it first.”'],
    parts: [
      { is: 'marks', says: 'Split it from the top. The knife only begins it. The cane does the rest, if you do not interfere.', inOrder: true, holding: 'cane', marks: [{ id: 'block' }, { id: 'split', after: 15, says: 'Eight strips, all of a width, with a noise like somebody running down stairs.' }], spoilt: { forced: 'You leaned on the knife, and the cane went where the knife was going. Zhu Lan puts it on the fire, and it whistles. Begin again.' } },
      { is: 'choose', nextDay: true, says: 'The strips are soft, and you have the first of them across the others. How does it go?', options: [
        { id: 'plain', label: 'One over, one under', says: '“That is not a pattern,” says a weaver. Zhu Lan looks at it. “It is,” she says. “It is the one that nobody has dared to ask for.”' },
        { id: 'skip', label: 'Three over, and then miss one', says: 'It leaves a row of small holes. She holds it up to the window. On the opposite wall there is a line of lights, going uphill.' },
        { id: 'wander', label: 'As it comes', says: 'You have to stop when you run out of strip. They turn it round and round. “It never does the same twice,” one of them says, “and it never does anything surprising, either. Are you happy, dear?”' },
      ] },
    ],
  },
  {
    id: `${CANES}.fence`, title: 'What the fence is for', land: W, gives: { piece: 'bamboo.fence' }, when: { hours: [7, 18], done: [`${CANES}.flute`] },
    asks: ['There is a gap in the garden fence, and Sprout’s job is to stand in it. She has stood in it since the spring. She is six. She would like to learn to read as well.'],
    parts: [
      { is: 'marks', says: 'Tie a panel for it: four uprights, and the ties wet, so that they shrink.', holding: 'cane', marks: marks('upright1', 'upright2', 'upright3', 'upright4') },
      { is: 'choose', nextDay: true, says: 'It fits. Sprout is standing on the inside, and the cabbages are standing on the inside, and she is looking at the panel. “Where do I go now?” she says.', options: [
        { id: 'gate', label: 'Make it a gate', says: 'She opens it for you. She opens it for everybody. Nobody has walked round by the path since.' },
        { id: 'school', label: 'Send her to the elder for letters', says: 'She is back within the hour. She has learned “fence”. She writes it on the fence.' },
      ] },
    ],
  },
  {
    id: `${CANES}.wall`, title: 'The hole the baskets come through', land: W, gives: { piece: 'bamboo.wall' }, when: { hours: [7, 18], done: [`${CANES}.road`, `${CANES}.fence`], craft: { is: 'bamboo', rank: 2 } },
    asks: ['The wall has come down on the side where the baskets go over. It was not a storm. Too many people had leaned on it, to hear whether anybody would say thank you.'],
    parts: [
      { is: 'marks', says: 'Lash it from the bottom up.', inOrder: true, holding: 'cane', marks: marks('footing', 'middle', 'top') },
      { is: 'marks', nextDay: true, says: 'It has been done a little too well. The weavers stand before it. Nobody says anything. You can no longer hear the road.', marks: [at('chink', 'You take out one cane, at the height of an ear. A cart goes by, on the other side, and somebody in it is whistling.')] },
    ],
    end: 'They have put a stool there. In the evening there is a queue for it.',
  },
  {
    id: `${CANES}.street`, title: 'One street would be enough', land: W, when: { hours: [6, 18], done: [`${CANES}.road`] },
    asks: ['“I was carried in here as a baby,” says Grandfather Zhu, “and I am ninety-one, and I should like to see one street.” He has his hat on. It appears that he has had it on for some days.'],
    parts: [
      { is: 'marks', says: 'Take him to Willowmere town. Do not walk faster than he talks.', inOrder: true, marks: [
        at('road', '“Is this it?” he says on the cart track. You tell him no. “It is very good, though,” he says.'),
        at('bridge', 'He stands on the bridge and drops a stick in on the one side, and gets across to the other in time. He has read about that.'),
        at('willowmereTown', 'A street. He stands at the end of it with both hands on his stick. Somebody is shouting about radishes. A child runs into him, and says sorry, and runs on. “Nobody knows who I am,” he says. He is delighted.'),
      ], spoilt: { lost: 'You were ahead of him, and you turned round, and there was only the track. You find him with a farmer, admiring a gate. Begin again from the wood.' } },
      { is: 'marks', nextDay: true, says: 'He has slept at an inn. He wants to tell you about the stairs. Take him home.', inOrder: true, marks: [{ id: 'bridge' }, at('gate', 'Everybody is at the gate. They want to know what it was like.')] },
    ],
    end: '“Loud,” says Grandfather Zhu. He takes his hat off and hangs it on its nail. “I shall tell you all about it,” he says. “There was a radish.”',
  },
  {
    id: `${CANES}.stay`, title: 'Ask whether you may stay', land: W, owns: 'house', when: { done: [`${CANES}.road`, `${CANES}.street`, `${CANES}.fence`] },
    keep: 'a small house at Whistling Canes', use: { is: 'thing' },
    asks: ['There is a house at the end of the row with nobody in it. It has one room, and a door, and a bed of earth in front with somebody’s onions still in it. You have to ask. Then you have to go outside, while forty people think about it.'],
    parts: [
      { is: 'marks', says: 'Ask, and then wait in the grove, out of hearing.', inOrder: true, marks: [{ id: 'asked' }, { id: 'grove', after: 25, says: 'They have been told not to shout. You can hear them not shouting.' }] },
      { is: 'marks', says: 'Sprout has been sent to fetch you. She has been told not to say, and has her hand over her mouth.', marks: [at('beans', 'They tip the jar out on the table. Thirty-eight white beans, one black one, and a button.')] },
    ],
    end: '“The button is mine,” says Grandfather Zhu, “I could not find my beans.” Nobody will say whose the black one was. That evening there is soup outside your new door.',
  },
  {
    id: `${CANES}.marshside`, title: 'The way out at the back', land: W, when: { done: [`${CANES}.flute`] },
    keep: 'a cane with five notches', use: { is: 'map', place: 'blackwindMarsh:quietLoomHouse', name: 'The Quiet Loom House' },
    asks: ['The frames that they make here go to a house in the marsh, and nobody has ever seen them go out by the gate. Behind the last house the canes whistle too. It sounds familiar. It sounds like somebody whom you know, walking away.'],
    parts: [{ is: 'solve', says: 'You came in on low, high, high, middle, low. Whoever leaves goes over the same ground, only they meet it from the other end.', right: ['low', 'middle', 'high', 'highAgain', 'low2'], wrong: 'You are standing outside the last house again. A woman at the window waves to you. She waved the last time, too.', turns: [
      { id: 'high', label: 'High' }, { id: 'low', label: 'Low' }, { id: 'highAgain', label: 'High, once more' }, { id: 'middle', label: 'Middle' }, { id: 'low2', label: 'Low, and out' },
    ] }],
    end: 'The whistling stops. In front of you there is black water, and a plank, and on the plank a stack of loom frames with a cloth over them, waiting for somebody.',
  },
  {
    id: `${CANES}.grove`, title: 'One cane out of the wood', land: W, again: true, gives: { insight: 'wind' },
    asks: ['There are nine thousand canes in the grove, says Elder Zhu Ming, and they all talk at once, like a family. Sit down among them, and listen until you can tell one from the rest.'],
    parts: [{ is: 'guess', says: 'One of them is doing something else today. Which?', tries: 2, wrong: 'You lay a hand on it, and it goes quite still, like somebody who has been picked out of a row by mistake.', among: [
      { id: 'old', label: 'The old yellow one', tell: 'There is a creak in it, down low, a little after every gust, like somebody who says “yes, yes” when the others have finished.' },
      { id: 'young', label: 'The one that came up this spring', tell: 'It is the only one that begins before the wind does.' },
      { id: 'split', label: 'The one that is split', tell: 'You hear two notes, very near to each other, and they do not get on.' },
      { id: 'cut', label: 'The one that was cut for a flute', tell: 'In the middle of all that noise there is a gap, about as wide as an arm. The rest of them are singing round it.' },
      { id: 'nest', label: 'The one with a nest in it', tell: 'It is trying not to move at all.' },
    ] }],
    end: 'You put your ear against it. For a moment the wood is quiet, and it is only the two of you, and it goes on with what it was saying.',
  },

  // ---- The Camphor That Remembers
  {
    id: `${CAMPHOR}.found`, title: 'Where it happened', land: W, when: { done: [`${CAMPHOR}.seventh`] },
    asks: ['It showed you seven things, and all seven were somewhere. You have a good idea of where, by now. It is only a matter of going there and looking at the ground.'],
    parts: [{ is: 'marks', marks: [
      at('belt', 'Under the roots there is a buckle, green, with a bit of leather in it. He never did come back for his belt.'),
      at('pot', 'In a field at Paddyford somebody has planted a rose in an army’s cooking pot. It holds enough for two hundred. It is a small rose.'),
      at('branch', 'Quite high up, where nobody looks, a branch has grown round a heel.'),
      at('chimney', 'On a still day, from a boat, you can see down a chimney. A fish looks up.'),
      at('ring', 'On the hills to the east runs a line of white sand, dead level, with shells in it. The moon stopped there.'),
      at('wheel', 'There is a wheel on the dyke, painted over so often that it is round again. Under the paint are the marks of four pairs of hands.'),
      at('bark', 'And here, at the height of your own hand, the bark is a little warmer than it was.'),
    ] }],
    end: 'You have been carrying it round as if it were a story. All of it is still lying about.',
  },
  {
    id: `${CAMPHOR}.shoe`, title: 'The other shoe', land: W, when: { done: [`${CAMPHOR}.third`] },
    asks: ['Nobody ever came back for the bride’s shoes. You look up. It takes a while. There is one of them, red once, high up, with a very small bird’s nest in the toe.'],
    parts: [
      { is: 'marks', says: 'Climb up. The bird is out.', inOrder: true, marks: [{ id: 'lowBranch' }, { id: 'fork' }, at('shoe', 'It is a small shoe, for a small foot, and the sole has been danced through. You leave the nest where it is, and put it into your own hat.')], spoilt: { fell: 'You were on the grass sooner than you had expected. The bird has come back, and has opinions. Wait until she has finished.' } },
      { is: 'marks', nextDay: true, says: 'They say that the family lives in Dyke End.', inOrder: true, marks: [at('dykeEnd', 'The house has a shoe over the door. It has always been there, for luck. They have never asked themselves whose luck.'), at('door', 'You hold up the other. The whole family has come out. Somebody fetches a chair, and somebody else a grandmother.')] },
    ],
    end: 'They are both over the door now, side by side, with their toes turned out. “She danced until morning,” says the grandmother. “Then she walked home barefoot, and he carried the cake.”',
  },
  {
    id: `${CAMPHOR}.wood`, title: 'What it has let fall', land: W, again: true, gives: { skill: 'woodcutting' }, when: { sky: ['rain'] },
    asks: ['Nobody has ever cut the camphor. When it rains hard it drops what it can spare. The people of three villages come out with sacks over their heads, and stand, and wait to see for whom it is meant.'],
    parts: [{ is: 'marks', says: 'Take up what has fallen, and carry it in under the crown before it is wet through.', within: 90, holding: 'branch', marks: marks('branch1', 'branch2', 'branch3', 'branch4') }],
    end: 'You all sit round the trunk with your backs to it and steam. It smells of clean cupboards. Somebody always says that it is easing off, and it is always too early.',
  },
  {
    id: `${CAMPHOR}.painter`, title: 'Stand over there', land: W, when: { hours: [6, 18] },
    keep: 'a picture of a tree, with you in it', use: { is: 'shelf', line: 'You are the height of a grain of rice. It took her all summer to get your left arm.' },
    asks: ['“You,” says the painter. “Are you busy? Stand over there. No. Where you were going to stand before I spoke.”'],
    parts: [
      { is: 'marks', says: 'Stand.', inOrder: true, marks: [{ id: 'grass' }, { id: 'stood', after: 25, says: '“Thank you,” she says. She has not drawn anything. She was looking at the grass next to you.' }] },
      { is: 'marks', nextDay: true, says: 'She has it now, she says. She only needs you to stand a little further back.', inOrder: true, marks: [{ id: 'grass' }, { id: 'further', after: 25, says: '“Further,” she says. You are in the next field. There is a cow here, and it is looking at you as though you had been sent for.' }] },
      { is: 'choose', nextDay: true, says: 'She has turned the easel round. There is a great deal of tree. “It is finished,” she says, “but for one thing, and I cannot see what. You have been looking at it from the outside. What is it?”', options: [
        { id: 'wind', label: 'It ought to be moving', says: 'She takes a dry brush and draws it once across the whole thing. You both hold on to your hats.' },
        { id: 'smaller', label: 'You are too large', says: 'She makes you smaller. She makes you smaller again. The tree stands up. “Yes,” she says. “It was you all the time. I am so sorry.”' },
        { id: 'nothing', label: 'Nothing', says: '“People do not usually say that,” she says. She looks at the picture for a time, and washes her brushes, all of them, slowly.' },
      ] },
    ],
  },
  {
    id: `${CAMPHOR}.tell`, title: 'Something for it to keep', land: W, when: { done: [`${CAMPHOR}.seventh`] },
    asks: ['Your hand fits the worn place now. It has shown you what it has. It seems to you that there is a silence, of the kind that somebody leaves so that the other one can say something.'],
    parts: [{ is: 'choose', says: 'What do you give it to remember?', options: [
      { id: 'kind', label: 'Something that you did for somebody', says: 'You had not known that it was that one until you thought of it. The bark takes it in, as wood takes oil.' },
      { id: 'sorry', label: 'Something that you are sorry for', says: 'It is quiet for a moment, all the way up. Then a leaf comes down and settles on your sleeve. It is only a leaf. They do come down.' },
      { id: 'ordinary', label: 'A morning on which nothing happened', says: 'Rain on a roof, a bowl, somebody else’s steps in the next room. It has armies in there, and a flood. It puts this one at the front.' },
    ] }],
    end: 'It will still be here. If ever you come back, and are somebody else, lay a hand on it.',
  },
  {
    id: `${CAMPHOR}.planter`, title: 'Whom he was looking back at', land: W, when: { realm: 2, hours: [5, 7], done: [`${CAMPHOR}.first`] },
    asks: ['A man plants a stick, ties it up with his belt, and walks away holding up his trousers. You have seen it. But he turned round once, and he was not looking at the stick. You see further now than you did.'],
    parts: [{ is: 'marks', says: 'Lay your hand on it, and this time do not look at the man.', inOrder: true, marks: [{ id: 'hand' }, { id: 'turned', after: 12, says: 'He turns round. You turn round too, inside the picture. It is like turning your head in a jar of honey.' }, { id: 'seen', after: 12 }], spoilt: { left: 'You took your hand away, and they are gone, the man and the trousers and whoever it was. Begin again.' } }],
    end: 'A woman is standing in the grass a good way off, with a loaded donkey, tapping her foot. She has been telling him to hurry since the hills. She is trying very hard not to smile at the trousers.',
  },
  {
    id: `${CAMPHOR}.time`, title: 'It has been expecting you', land: W, gives: { insight: 'time' }, when: { realm: 9, done: [`${CAMPHOR}.seventh`] },
    asks: ['You have been away for longer than there have been houses here, or it feels like it. The worn place in the bark is a little higher. No, it is where it was. You lay your hand on it.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'hand' }, { id: 'all', after: 20, says: 'The belt, the breakfast, the shoes, the street, the moon on the ground, the lanterns, and you. They are not one after the other. It was only you who looked at them so.' }], spoilt: { left: 'You took your hand away. That is in there now as well.' } }],
    end: 'When you look up, the light has not moved. A leaf is coming down that began to fall when you were a beginner.',
  },

  // ---- Hoofmarsh Stud
  {
    id: `${STUD}.brush`, title: 'Where it itches', land: W, again: true, gives: { craft: 'beasts', piece: 'beasts.brush' }, when: { hours: [6, 18] },
    asks: ['A buffalo is as large as a cart, and today there is one place on this one, the size of a hand, that is not right. She cannot tell you. She is telling you as hard as she can.'],
    parts: [{ is: 'guess', says: 'Where?', tries: 3, wrong: 'She bears it. She looks at you as an aunt looks at a present.', among: [
      { id: 'ears', label: 'Behind the ears', tell: 'She has put her head down and is walking slowly into the gatepost.' },
      { id: 'back', label: 'The middle of the back', tell: 'There is a goose standing on her. She has not shaken it off. She is hoping.' },
      { id: 'tail', label: 'At the root of the tail', tell: 'She has turned her other end to you, three times now, and each time you have politely gone round.' },
      { id: 'chin', label: 'Under the chin', tell: 'She has laid her whole head on the rail, and it is a heavy head, and she is looking at the sky.' },
      { id: 'knee', label: 'Inside the left knee', tell: 'She lifts the one foot, and looks at you, and puts it down again.' },
    ] }],
    end: 'She leans on you. You are leaned on, by degrees, until you are sitting in the trough. Both of you stay there for some time.',
    later: { asks: ['One of the buffalo has a place that itches, the size of a hand. It is not where it was yesterday.'], ends: [
      'She shuts her eyes. A string of spit comes down, very slowly, on to your boot.',
      'The next one has come up behind you, and the one after that. They have made a line.',
      'She leans on you until you are standing in the next stall. Ma Tong says that you are doing it right.',
    ] },
  },
  {
    id: `${STUD}.fence`, title: 'Eleven posts and a goose', land: W, gives: { piece: 'beasts.fence' }, when: { hours: [6, 18], done: [`${STUD}.morning`] },
    asks: ['“A fence does not keep them in,” says Niu Hua. “They could walk through any fence there is. A fence is a thing that you and they have agreed on.” There are eleven posts down, so somebody has reopened the discussion.'],
    parts: [{ is: 'marks', says: 'Put up the ones that you find.', holding: 'post', need: 5, marks: [{ id: 'fencePost1' }, { id: 'fencePost2' }, { id: 'fencePost3' }, at('fencePost4', 'While you were bending down, somebody has pulled up the third. It is not a buffalo. It is standing on one leg.'), { id: 'fencePost5' }, { id: 'fencePost6' }] }],
    end: 'You hang the last rail. On the far side they come up, all of them, in a row, and look at it. The oldest puts her chin on it to see whether it will do. Then they go back to eating, on the inside, as agreed.',
  },
  {
    id: `${STUD}.twins`, title: 'The wrong way round', land: W, gives: { piece: 'beasts.night' }, when: { hours: [20, 24], done: [`${STUD}.birth`, `${STUD}.morning`] },
    asks: ['It is the young one this time, and she has never done it before. Niu Hua has rolled up her sleeve, and her face has gone quite calm. “Backwards,” she says. “Sit at her head. Talk to her. I do not care what about.”'],
    parts: [
      { is: 'marks', says: 'Talk.', inOrder: true, marks: [{ id: 'sit' }, { id: 'talked', after: 30, says: 'You have told her about the weather, and the road, and what you had for dinner. She has one eye on you. She would like to know what was in it.' }], spoilt: { left: 'You stopped, and she tried to get up. Niu Hua says something into the straw that you have never heard before. Sit down again. You were at the noodles.' } },
      { is: 'marks', says: 'Now pull, when she pulls, and not when you want to.', inOrder: true, marks: [{ id: 'pulled', after: 20 }, { id: 'second', after: 15, says: '“Well,” says Niu Hua. She holds up the lantern. “There is another one in here.”' }] },
    ],
    end: 'They have the same face, and are already standing on each other. Niu Hua sits against the wall with her sleeve still up. “I had only thought of one name,” she says.',
  },
  {
    id: `${STUD}.grown`, title: 'It has got horns', land: W, when: { done: [`${STUD}.calf`, `${STUD}.morning`] },
    keep: 'a buffalo at Hoofmarsh Stud who comes when you whistle', use: { is: 'shelf', line: 'It is a tuft of hair on a string. The rest of the buffalo is at the stud, and did not fit on the shelf.' },
    asks: ['The calf that knows you is as high as your chest. It still tries to hide behind its mother, and it still forgets why. Niu Hua has the stud book open, with a brush across the page. “There is a line here for the owner,” she says.'],
    parts: [
      { is: 'marks', says: 'It has to learn three things from somebody, and she thinks that it had better be you. The first is to stop.', inOrder: true, marks: [{ id: 'walked' }, { id: 'stopped', after: 12, says: 'You stop. It walks into you. You stop again. In the end it stops first, and looks round to see whether you noticed.' }] },
      { is: 'marks', nextDay: true, says: 'The second is to stand in water up to the eyes, and think nothing of it.', inOrder: true, marks: [{ id: 'wallow' }, { id: 'eyes', after: 15, says: 'It is quite happy. It was you who had to be taught that one.' }] },
      { is: 'choose', nextDay: true, says: 'The third is its name. She has the brush ready.', options: [
        { id: 'door', label: 'Door', says: '“Because it stands in them,” you say. She writes it down. In the evening you hear her calling across the pasture for Door, and people coming out to see.' },
        { id: 'yesterday', label: 'Yesterday', says: '“Born when?” says Niu Hua, with the brush in the air. You see that you have made her a great deal of trouble. She writes it all the same.' },
        { id: 'small', label: 'Small', says: 'It will be as heavy as a boat. It lifts its head at once. It has been waiting for somebody to say so.' },
      ] },
    ],
  },
  {
    id: `${STUD}.ride`, title: 'Slowly, through deep water', land: W, again: true, gives: { piece: 'beasts.ride' }, when: { hours: [6, 19], done: [`${STUD}.grown`, `${STUD}.rider`] },
    asks: ['It is not fast. It has never seen the point of fast. But it goes through what horses go round, and from up there you can see over the reeds, and it hums a little in the deep places.'],
    parts: [{ is: 'marks', says: 'Once round the wet pastures. It knows the way. You are only coming.', inOrder: true, marks: [{ id: 'mount' }, { id: 'ford' }, at('deep', 'The water is up to your knees, and its nose is a small island in front of you. Everything else has gone quiet to let you pass.'), { id: 'yard' }], spoilt: { kicked: 'You kicked it, as one does with a horse. It stopped to think about that. It is still thinking. Get down, and begin again.' } }],
    end: 'It stands still for you to slide off, and then waits a little longer, in case you have forgotten something up there.',
  },
  {
    id: `${STUD}.stray`, title: 'One of the lost ones', land: W, again: true, gives: { piece: 'beasts.stray' }, when: { hours: [6, 18], done: [`${STUD}.brush`, `${STUD}.morning`] },
    asks: ['The wild buffalo in the flooded paddies are only this stud’s own, three generations late for supper. People go out and fight them. Niu Hua would sooner have them back. “You need not say anything,” she says. “Just be going home yourself.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [at('paddies', 'It has seen you. You look at a cloud.'), { id: 'turned', after: 15, says: 'You walk off. You do not look round. Behind you there is a splash, and then nothing, and then a splash.' }, { id: 'dykePath', after: 10 }, { id: 'yard', after: 10 }], spoilt: { looked: 'You looked round, and it remembered that it was wild. It is a long way off, and pretending to be a bush. Begin again.' } }],
    end: 'It stops at the gate and smells the post. It smells it for a long time, all the way down. Then it walks in and goes straight to the third stall, where its grandmother used to stand.',
    later: { asks: ['There is another of the lost ones standing out in the paddies. You need not say anything. Just be going home yourself.'], ends: [
      'It stops at the gate and smells the post, all the way down. Then it walks in, and one of the old ones moves over.',
      'It comes as far as the gate and will not come in. In the evening it is still there. In the morning it is in, and the gate is shut, and nobody did it.',
      'This one runs the last bit, and then stands in the yard and pretends that it did not.',
      'There is a calf behind it that you had not seen. Niu Hua counts two, and goes to find another bucket.',
    ] },
  },
  {
    id: `${STUD}.pair`, title: 'Which two', land: W, gives: { piece: 'beasts.pair' }, when: { hours: [6, 18], done: [`${STUD}.grown`] },
    asks: ['Niu Hua has an old page of the stud book open, with her hand flat on the lower half of it. “I know what I did,” she says, “and what came of it. Now you do it, on paper, and I shall tell you what you would have got.” In a field you wait four years to hear.'],
    parts: [
      { is: 'choose', says: 'The old cow is steady, and afraid of nothing. Who for her?', options: [
        { id: 'strong', label: 'The strong one, who breaks things', says: 'Four years on, a daughter: strong, and she only breaks what she means to.' },
        { id: 'gentle', label: 'The gentle one, who is always last', says: 'Four years on, a daughter: so calm that swallows have tried to nest on her.' },
      ] },
      { is: 'choose', nextDay: true, says: 'And who for the daughter? On paper she is grown already, and you know what she has from whom.', options: [
        { id: 'quick', label: 'The quick one from Paddyford', says: 'A son. He is at the gate before you have thought of opening it.' },
        { id: 'swimmer', label: 'The one who sleeps in the river', says: 'A son. They found him on the other side of the lake, twice, looking pleased.' },
      ] },
      { is: 'choose', nextDay: true, says: 'The son is the best that they have had here in thirty years, on paper. He has one fault: he cannot bear to be alone. Does he go into the book?', options: [
        { id: 'in', label: 'Put him in', says: 'His children cannot bear it, either. In the end they put the whole lot into one pasture, and that was the famous herd.' },
        { id: 'out', label: 'Leave him out', says: 'He has a donkey. He has never looked so well. The line goes on through his sister, who bites.' },
      ] },
    ],
    end: 'She shows you what she did herself, forty years ago. It is not the same. “Yours is no worse,” she says, and turns the page quickly.',
  },
  {
    id: `${STUD}.grey`, title: 'Why the grey one shakes', land: W, gives: { piece: 'beasts.calm', insight: 'beastTaming' }, when: { done: [`${STUD}.morning`, `${SLUICE}.gates`] },
    asks: ['Every morning at the same hour the grey one shakes. “Nobody knows what she dreams,” says Niu Hua. You have been down in the tunnels under the dyke. At that hour the lake gate lets a little through, a long way off, and it makes a sound.'],
    parts: [
      { is: 'marks', says: 'Take her there. It is a long walk, and she will know where you are going before you are half way.', inOrder: true, marks: [{ id: 'yard' }, { id: 'dyke', after: 10, says: 'She stops. All four feet. You stand beside her and breathe, slowly and rather loudly, until she is doing it too.' }, at('sluiceMouth', 'There it is, coming up out of the ground: one long low note. Her ears go flat.')], spoilt: { pulled: 'You pulled on the rope. It was a poor idea, and both of you know it. Go home, and begin again.' } },
      { is: 'marks', nextDay: true, says: 'Again. This time she walks beside you, and not behind.', inOrder: true, marks: [{ id: 'yard' }, { id: 'dyke' }, { id: 'sluiceMouth', after: 15, says: 'She puts her head right into the hole. Then she lets out one note, long and low, exactly the same.' }] },
    ],
    end: 'It answers her. In the morning, at that hour, she stands with her ears up, and is still.',
  },
  {
    id: `${STUD}.buyer`, title: 'The buyer from the south', land: W, when: { hours: [8, 18], every: { days: 15, on: 7 }, done: [`${STUD}.morning`, `${STUD}.rider`] },
    asks: ['He comes for the Myriad Beast sect, whenever their list has got long enough, in white gloves. He is polite and pays at once, and he is never wrong about an animal. Niu Hua has not slept. “One,” she says. “He may have one. You tell him.”'],
    parts: [
      { is: 'marks', says: 'Walk down the row with him.', marks: [
        at('shy', 'The shy one. “Excellent,” says the buyer, and writes. On the shy one’s back a small girl is holding on with both hands and looking at him.'),
        at('grey', 'The grey one. “She hears something,” he says. “We should very much like to know what.”'),
        at('biter', 'The one that bites. He has taken off his glove to see how badly. He seems impressed.'),
      ] },
      { is: 'choose', says: 'He has shut his notebook over one finger. “Well?” he says.', options: [
        { id: 'biter', label: 'The one that bites', says: 'It bites him again as it goes up the ramp. A letter comes in the winter. It has been made head of something.' },
        { id: 'gate', label: 'Stand in the gate', says: 'He looks at you, and at the row of heads behind you, all looking over the rail. “I see,” he says. “Another time, then.” He leaves the money, for oats.' },
        { id: 'ask', label: 'Ask them who wants to go', says: 'You open the gate. For a while nothing moves. Then a young one whom nobody had noticed walks out, past all of you, and up the ramp, and turns round to see what is keeping him.' },
      ] },
    ],
  },
  {
    id: `${STUD}.rider2`, title: 'Somebody waiting for his horse', land: W, when: { hours: [19, 6], done: [`${W}:gooseDroverAtNight.walk`] },
    asks: ['He is by the far fence with a bridle over his arm. He is dressed for a wet day, and it has not rained. The feather turns towards him, and so do the two young horses. “They said they would bring her round at once,” he tells you. “I do not like to complain.”'],
    parts: [
      { is: 'marks', says: 'Look for the horse.', marks: [at('oldStall', 'Under a great many coats of paint, on the door of the last stall, there is a name: “Plum”. In the stud book she comes on the second page. “Sent for in the rain. Rider not found.”')] },
      { is: 'choose', says: 'He looks up when he hears you. “Is she ready?” he says.', options: [
        { id: 'saddled', label: 'She is ready', says: 'You hold the gate. He puts his foot into nothing, and swings up, and sits there, as high up as a man on a horse. “There, girl,” he says.' },
        { id: 'gone', label: 'She went on without you', says: '“Did she?” he says. He begins to laugh. “She always knew the way. Then I had better walk.” He gives you the bridle to hang up, and there is no bridle.' },
      ] },
    ],
    end: 'The two young horses run along beside him, on their side of the fence, as far as the corner.',
  },

  // ---- Thornapple Hideout
  {
    id: `${THORN}.drain`, title: 'Another way in', land: W, when: { realm: 1, hours: [18, 24], done: [`${THORN}.prints`] },
    asks: ['A drain runs out under the thorns, and it is as wide as your shoulders if you are not proud. At low water you could lie in it and hear everything that is said in the camp. It would be useful to know what is said in the camp.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'drain' },
      { id: 'grating', after: 10, says: '“Eight of us,” says somebody above you, “and who does the washing-up? Me.”' },
      { id: 'voices', after: 15, says: '“He said that he would not eat until the old man had,” says another. “With that fever!” “You are too soft for this,” says the first. “We are all too soft for this,” says somebody else, very low.' },
    ], spoilt: { sneezed: 'You sneezed. There is a long silence. “Rats,” says somebody. “With colds,” says somebody else. Come back when they have stopped looking down.' } }],
    end: 'You wriggle out backwards. Somebody has taken the lookout his dinner, with a second plate over it.',
  },
  {
    id: `${THORN}.tall`, title: 'The tall one', land: W, when: { done: [`${THORN}.herbalist`] },
    asks: ['Seven of them have gone, or are pretending to. The tall one is in the last hut, on a door laid over two barrels, with a knife under the blanket. His fever has not broken. He has pulled the knife out to threaten you with, and has forgotten what comes next.'],
    parts: [
      { is: 'choose', says: 'He is a good deal younger than you had thought.', options: [
        { id: 'nurse', label: 'Sit down and wring out the cloth', says: 'He watches you do it. He holds the knife for another hour, to be on the safe side, and then he asks you to put it somewhere, since his arm is tired.' },
        { id: 'wait', label: 'Wait outside until he is well', says: 'You sit against the hut. Towards morning a voice says through the boards, “Are you still there?” You say that you are. “Good,” it says. “I mean: good. Then I know where you are.”' },
        { id: 'warden', label: 'Send for the dyke warden', says: 'Warden Duo comes with a cart, and a blanket, and looks at him. “That is my sister’s boy,” he says. It takes him some time to say it.' },
      ] },
      { is: 'marks', nextDay: true, says: 'See how he is.', marks: [at('hut', 'The fever has broken. He is sitting up, and he is not especially tall. “It was going to be only the one calf,” he says to you. “It is always only the one.”')] },
    ],
    end: 'He looks at the three empty pens for a while. Then he gets up, holding on to things, and shuts the gates behind them, as you do when you have finished with something.',
  },
  {
    id: `${THORN}.floor`, title: 'Under the second hut', land: W, when: { hours: [6, 20], done: [`${THORN}.herbalist`] },
    keep: 'a ledger with one buyer in it', use: { is: 'map', place: 'blackwindMarsh:eelLanternMarket', name: 'The Eel Lantern Market' },
    asks: ['One board in the floor has been walked round so often that it is the only clean one. Below it are four jars and a ledger. On the lid of the first is written, in the herbalist’s hand: “Not with the others. I mean this kindly.”'],
    parts: [{ is: 'solve', says: 'The labels: “Red: may be moved when nothing is wet.” “Brown: wet. Take away from Green before anything.” “Green: quite harmless, once Brown has gone. Then put it between the other two.” “White: do not lift until Green is where it ought to be, and never look into it.”', right: ['brown', 'green', 'white', 'red'], wrong: 'There is a small hiss, and a smell of pears. You are outside on the grass before you know it. You have brought the board with you. Begin again.', turns: [
      { id: 'red', label: 'Lift out the red jar' }, { id: 'white', label: 'Lift out the white jar' }, { id: 'brown', label: 'Lift out the brown jar' }, { id: 'green', label: 'Move the green jar across' },
    ] }],
    end: 'The ledger is short. Calves, calves, a goose, “sorry”, calves. All of it was sold to one buyer, who has no name, only a drawing of an eel with a lamp in its mouth.',
  },
  {
    id: `${THORN}.eight`, title: 'One of the eight', land: W, when: { hours: [6, 18], done: [`${THORN}.tall`, `${STUD}.morning`] },
    asks: ['There is a man at the stud’s gate with his cap in his hands. He used to do the washing-up. “He says that he has experience with cattle,” says Niu Hua. She has not raised her voice. “I said that I would ask you. You have seen how he shuts a gate.”'],
    parts: [{ is: 'choose', says: 'All the animals have come to the rail to see who it is. They know him.', options: [
      { id: 'take', label: 'Take him on', says: 'He starts with the trough, and scrubs it until you can see the bottom, and then goes on. Nobody has the heart to tell him that it had none.' },
      { id: 'week', label: 'One week, with the geese', says: 'It is a hard thing to say to anybody. On the eighth day he is still there. He is bitten all over. He has the look of a man who has been forgiven by nothing, repeatedly, and has got to like it.' },
      { id: 'no', label: 'No', says: 'He nods. He puts his cap on. He has got as far as the road when the calf goes after him, and takes hold of his sleeve. Niu Hua says a word. Then she says, “Oh, bring them both back.”' },
    ] }],
    end: '“What did you do with the money?” she asks him, much later. He turns red. It turns out that they had spent it on oats.',
  },
  {
    id: `${THORN}.leaf`, title: 'Two of these would kill you', land: W, again: true, gives: { skill: 'alchemy' }, when: { hours: [8, 18], done: [`${THORN}.herbalist`] },
    asks: ['Doctor Kuo has laid out five leaves on a cloth, and has turned them over, so that you see only the pale side. “I tell you about one of them,” he says. “You show it to me. You need not touch it. I would, in fact, not touch it.”'],
    parts: [{ is: 'guess', says: 'Which one is he talking about?', tries: 2, wrong: '“You have just died,” says Doctor Kuo. “Never mind. Have a biscuit. Not that one.”', among: [
      { id: 'apple', label: 'The one with a torn edge', tell: '“Everybody knows this one, so nobody looks at it. A handsome flower, a fruit with spines, and leaves as if somebody had cut them out in a temper.”' },
      { id: 'vine', label: 'The one with a red vein', tell: '“You have picked this. Everybody has. The juice will not come out of a shirt, and for three days people ask who hit you.”' },
      { id: 'mint', label: 'The one that is furry', tell: '“It feels like a mouse, and it is good for a cough. Those two have nothing to do with each other.”' },
      { id: 'hemlock', label: 'The one that is spotless', tell: '“Never trust a leaf that nothing has eaten.”' },
      { id: 'dock', label: 'The one with holes in it', tell: '“The caterpillars got here first. They are always right, and they have never written a book.”' },
    ] }],
    end: '“And how did you know?” he says. You tell him. He nods at each thing. Then he lifts the cloth, and there was a sixth one under it, and you have had your elbow on it all this time.',
    later: { asks: ['Five leaves on the cloth, pale side up. “Different ones,” says Doctor Kuo. “I would not insult you.”'], ends: [
      '“And how did you know?” he says. You tell him, and he writes one of the things down. He does not say which.',
      'He makes tea out of it. You look at the cup. “Not out of that one,” he says.',
      '“My last pupil got that right as well,” he says. “Then he scratched his nose.”',
    ] },
  },

  // ---- The Tipsy Heron
  {
    id: `${INN}.evening`, title: 'Whose is the last jug?', land: W, again: true, when: { hours: [17, 23] },
    asks: ['“You have two arms,” says Ying Xia. She puts eleven jugs on them. You are to take them round. You are to remember who asked for what, and by the time you have set down ten, somebody has always changed tables.'],
    parts: [{ is: 'guess', says: 'One jug is left. It is plum, warm, with a lid on it. Who is it for?', tries: 2, wrong: 'They say that it is not theirs. They say so with their hands already round it.', among: [
      { id: 'carter', label: 'The carter by the door', tell: 'Somebody has moved a chair to the left, so as to go on seeing the mule.' },
      { id: 'couple', label: 'The two in the corner', tell: 'The lid is so that it will keep. They have not looked at anything on the table since they sat down.' },
      { id: 'storyteller', label: 'The storyteller', tell: 'He has said “and then” twice, and looked into an empty cup, and not gone on.' },
      { id: 'monk', label: 'The monk, who does not drink', tell: 'Somebody has asked for it warm in both hands, because it is a cold night and warm hands are allowed.' },
      { id: 'mother', label: 'The brewer, in the kitchen', tell: 'Nobody ordered it. All three daughters have asked you, each by herself, whether it has gone out yet.' },
    ] }],
    end: 'You sit down on the stairs. It is only now that you go through what you heard on your way round. A cousin is not a cousin. The ferryman can swim. Somebody is thinking of selling a boat, and has not told the boat.',
    later: { asks: ['Ying Xia puts the jugs on your arms, one after another, until she cannot see your face. There will be one left over. There always is.'], ends: [
      'You sit down on the stairs and go through what you heard. The two in the corner are not quarrelling. They are choosing a name.',
      'You sit down on the stairs. Tonight it was mostly knees, and the price of rope.',
      'Somebody has put a coin in your sleeve, and somebody else a riddle. You get the coin.',
      'You sit down on the stairs. The man who said that he was never coming back is back. Nobody has mentioned it.',
    ] },
  },
  {
    id: `${INN}.barrel`, title: 'Eight words on eight jars', land: W, gives: { item: 'wine_plum_ten' }, when: { done: [`${INN}.wine`] },
    asks: ['The brewer’s mother once made a wine that nobody has managed since. “She wrote down how,” says Ying Chun. “It is on the jars. She was not speaking to my mother at the time, so she put one word on each, and stacked them wrong.”'],
    parts: [{ is: 'solve', says: 'Eight jars, one word on each. The three daughters have tried it for years, and each has a different wine to show for it.', right: ['put', 'it', 'by', 'the', 'door', 'and', 'go', 'away'], wrong: '“We tried that one,” says Ying Qiu. “It exploded.”', turns: [
      { id: 'go', label: 'GO' }, { id: 'door', label: 'DOOR' }, { id: 'it', label: 'IT' }, { id: 'away', label: 'AWAY' }, { id: 'by', label: 'BY' }, { id: 'put', label: 'PUT' }, { id: 'and', label: 'AND' }, { id: 'the', label: 'THE' },
    ] }],
    end: 'Nobody says anything. The brewer has come down the stairs. She reads it along the row, and then she sits on the bottom step. “I thought that she meant me,” she says.',
  },
  {
    id: `${INN}.wall`, title: 'Cool on the wrong side', land: W, when: { realm: 3, done: [`${INN}.wine`] },
    asks: ['At the very back of the cellar, behind your jar, the wall is cool. All walls are cool down here. But this one is cool as a hand is that has just been taken out of water, and there is a room behind it, and there is nobody in the room. You are sure of that. You notice how sure you are.'],
    parts: [
      { is: 'marks', says: 'Four stones come out as if they had been waiting to.', inOrder: true, marks: [{ id: 'stones' }, at('room', 'A cellar, much older than this one, with a vaulted roof. There is a mud line all the way round, at the height of your eyes.'), at('jars', 'Three jars on a shelf above the line. They have been sealed with wax, and in each seal somebody has pressed a thumb.')] },
      { is: 'choose', says: 'You put your ear against them. It is faint. In each of them an evening is going on.', options: [
        { id: 'first', label: 'Drink from the first', says: 'A dinner. Somebody is late, and they have started without him, and somebody has just said that it will not rain. You are all laughing at something. You will never know what it was.' },
        { id: 'second', label: 'Drink from the second', says: 'One person, alone, mending a boot by a lamp. It is a very good boot. He is humming. There is all the time in the world.' },
        { id: 'leave', label: 'Leave all three', says: 'You take your ear away, and the evening goes on without you. You put the stones back. You are careful to put the last one in quietly.' },
      ] },
    ],
    end: 'The brewer asks you what there is behind the wall. “Regulars,” you say. She thinks about that, and nods. Since then she sends a cup down, on cold nights, and has it set on the floor.',
  },
  {
    id: `${INN}.jar`, title: 'Has it been long enough?', land: W, givesBy: { open: { item: 'wine_plum_three' } , half: { item: 'wine_plum_year' }, leave: { skill: 'cuisine' } }, when: { done: [`${INN}.wine`] },
    asks: ['Your jar is at the back, forty paces in. The wax has gone yellow. You had been told to forget about it, and you did, for nearly the whole of yesterday.'],
    parts: [{ is: 'choose', says: 'The brewer has come down with you. She holds the lamp, and looks at the ceiling.', options: [
      { id: 'open', label: 'Open it', says: 'It is dark, and quiet, and it knows its own mind. “Well,” says the brewer. She has another. “Well,” she says.' },
      { id: 'half', label: 'One cup, and shut it again', says: '“That is not how it works,” she says. You have the cup, and she melts the wax for you. You have both agreed that it did not happen.' },
      { id: 'leave', label: 'Leave it where it is', says: 'She lets out her breath. “Thirty-one years I have been doing this,” she says on the stairs, “and I have never once managed that.”' },
    ] }],
  },
  {
    id: `${INN}.leaf`, title: 'What the smallest jar was shut with', land: W, keep: 'a leaf about water: on what it was before', use: { is: 'set', set: 'waterLeaves' }, when: { done: [`${ROOFS}.notes`, `${INN}.year`] },
    asks: ['The smallest jar in the cellar is the one from the year of the locusts. There was no wax that year, and no cloth. They shut it with a page, folded in eight. You have been looking at a wall of that handwriting, and now you see it on a jar.'],
    parts: [{ is: 'marks', says: 'You may have it, says Ying Qiu, if nothing is lost by it. She is holding a bowl.', inOrder: true, marks: [{ id: 'jar' }, { id: 'steam', after: 10, says: 'You hold it over the kettle, and it opens by itself, fold by fold, like something that has been asleep.' }, at('bowl', 'She has caught it all: four spoons. You have two each. It tastes like a year in which there was nothing else.')], spoilt: { tore: 'You pulled. It has begun to tear. Ying Qiu puts her thumb on it, and her other hand on your wrist. Begin again, and slower.' } }],
    end: '“All of it was something else yesterday,” says the leaf. “Snow, soup, somebody crying. It is why one feels better for washing one’s face.”',
  },

  // ---- Low Water
  {
    id: `${LOW}.roof`, title: 'Raise one roof', land: W, gives: { karma: 3 }, when: { every: { days: 9, on: 8 }, done: [`${LOW}.marks`] },
    asks: ['The three families have come, each by itself, and each has brought one beam. They did not tell each other. They stand in the water in front of eleven houses with three beams, and somebody says that three would do for one.'],
    parts: [
      { is: 'marks', says: 'Clear the mud out of the first house.', holding: 'spade', marks: [{ id: 'threshold' }, { id: 'room' }, at('hearth', 'Under the mud there is a hearth, and in it are sticks, laid and never lit.')] },
      { is: 'marks', nextDay: true, says: 'It is the ninth day again. Set the posts.', holding: 'post', marks: marks('post1', 'post2', 'post3', 'post4') },
      { is: 'marks', nextDay: true, says: 'Now the beam. Everybody pulls. Somebody has to say when.', inOrder: true, marks: [{ id: 'rope' }, { id: 'when', after: 10, says: 'You say when. There are thirty people on the rope, up to their shins, and one of them is a baby, tied on.' }, { id: 'up', after: 8 }] },
      { is: 'marks', nextDay: true, says: 'And the door.', inOrder: true, holding: 'door', marks: [{ id: 'hinge' }, at('fire', 'The widow gets down on her knees and lights the sticks. They were laid sixty years ago. They catch at once.')] },
    ],
    end: 'You walk home along the dyke in the dark. You look round once. There is a light in a window, down there, and under it another, in the water.',
  },
  {
    id: `${LOW}.ninth`, title: 'The ninth day', land: W, again: true, when: { every: { days: 9, on: 8 }, done: [`${LOW}.roof`] },
    asks: ['There are more of them every time. They have put a long table in the street, up to its knees in the water, and people sit with their trousers rolled up. There is a place for you. There is also a dish that needs carrying, and it is a wide dish, and the bottom is slippery.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'dish', marks: marks('stove', 'step', 'table'), spoilt: { fell: 'You went in, all of you. The dish floats. It goes down the street with some dignity, and is stopped by a dog. They fill it again.' } }],
    end: 'You eat. The little fish come and look at everybody’s toes. When it gets dark nobody lights anything for a while, and people say who used to live where, not sadly, only to have said it.',
  },
  {
    id: `${LOW}.count`, title: 'He counted them on the bank', land: W, when: { every: { days: 9, on: 8 }, done: [`${LOW}.marks`, `${SLUICE}.gates`] },
    asks: ['You have read the clerk’s log. It was opened, and not broken. He had sent to the eleven houses first, and they were all out by the second bell, and he counted them. The man who would not take his paper is standing by his door. “Somebody might come home to it,” he says, as he always does.'],
    parts: [{ is: 'choose', says: 'He had a brother. You know that from the lines.', options: [
      { id: 'say', label: 'Tell him that they were all counted', says: '“All?” he says. He has you say it again. “Then he did get out,” he says. “Then he is only late.” He pulls the door to behind him, for the first time, and goes to see whether there is anything to eat.' },
      { id: 'quiet', label: 'Say nothing, and hold the door for him', says: 'He goes through, and you go after him. You stand on the other side, in the same water. “It is a good door,” he says. Then he shows you how the latch goes, twice, in case you are ever the first one in.' },
      { id: 'widow', label: 'Ask the widow whether he ought to know', says: '“He knows,” she says. “He was next to me. He has been keeping it open for the clerk.” She looks out at the dyke. “That man never came in to get dry.”' },
    ] }],
  },
  {
    id: `${LOW}.well`, title: 'The well with a lid on it', land: W,
    asks: ['Behind the seventh house there is a well, and on it a lid, and on the lid four stones. Somebody wanted it to stay shut. In your experience there are not many reasons for that, and none of them is pleasant.'],
    parts: [{ is: 'marks', inOrder: true, marks: [at('lid', 'You lift the stones off, one after another, and stand well back.'), at('well', 'It is a well.'), at('water', 'You let down a bucket. It comes up full, and you smell it, and wait. You drink. It is water, cold, and rather good.')] }],
    end: 'The widow has some too, and has to turn away. “We put the lid on so that the flood would not spoil it,” she says. “We were only going to be gone for a week.”',
  },

  // ---- Rain Cup Spring
  {
    id: `${SPRING}.jars`, title: 'Two jars out of six', land: W, again: true, order: {}, when: { every: { days: 3, on: 1 }, hours: [6, 12] },
    asks: ['Every third day Ning Sao fills six jars for the pagoda on the lake. She has two hands, and a boat, and has never asked anybody. “You may take two,” she says. “Not those two. Those two do not like strangers.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'jars', marks: [{ id: 'spring' }, at('path', '“The brown one sweats,” she says behind you. “That is how you know that it is honest. I had a jar once that never sweated. It came to nothing.”'), { id: 'lakePagoda' }], spoilt: { spilt: 'You have wet feet and a light jar. “She did that on purpose,” says Ning Sao. She means the jar. Begin again.' } }],
    end: 'She sets them down in a row, tells each of them that it did well, and gets back into the boat. You are not certain whether you were one of those she meant.',
    later: { asks: ['Six jars by the spring, and Ning Sao has already decided which two will put up with you.'], ends: [
      'She sets them down in a row, and moves one of them to the end, where it can see.',
      '“Heavier than on the last trip,” she says. You say that it is the same jar. “It has been thinking,” she says.',
      'She gets into the boat, and sings something to them on the way over. You can hear it for a long time.',
      'One of them is a cup short. Ning Sao looks at your sleeve, and at the jar, and says that it was probably both of you.',
    ] },
  },
  {
    id: `${SPRING}.springs`, title: 'Four springs worth the walk', land: W, gives: { skill: 'cuisine' }, when: { done: [`${SPRING}.cup`] },
    asks: ['“Water is water,” says Ning Sao. Then she tells you which four are not. She has never been to the other three. She has only carried people’s jars, and smelled what was in them before.'],
    parts: [
      { is: 'marks', says: 'Go and drink from all of them, on an empty mouth.', marks: [
        at('spring', 'Here, first. It is soft, and it tastes a little of yesterday.'),
        at('frozenWell', 'The frozen well on the road to the hills. It is so cold that it has no taste, only edges.'),
        at('lowWell', 'The well at Low Water. It tastes of somebody’s kitchen, in a good way.'),
        at('camphorRoot', 'A trickle between the camphor’s roots. It is like drinking out of a clean cupboard.'),
      ] },
      { is: 'guess', nextDay: true, says: 'Ying Chun from the Heron has come with four cups and a cloth for your eyes. “If you can tell them, my mother will want to talk to you.” Which is this?', tries: 2, wrong: '“Drink some more of it,” she says. “It is only water. You cannot run out of a mistake.”', among: [
        { id: 'spring', label: 'Rain Cup Spring', tell: 'You are suddenly thinking of what you did yesterday, all of it, in order.' },
        { id: 'frozen', label: 'The frozen well', tell: 'It is gone before you can say anything about it. Your teeth go on talking.' },
        { id: 'low', label: 'The well at Low Water', tell: 'For no reason you would like to ask somebody whether they have eaten.' },
        { id: 'camphor', label: 'The camphor’s roots', tell: 'You breathe in afterwards, and it is as if you had opened a window.' },
      ] },
    ],
    end: '“The one from the spring is for the rice,” she says, folding up the cloth. “The one from Low Water is for guests. We have always done it so, and I never knew that there was a reason.”',
  },
  {
    id: `${SPRING}.rain`, title: 'The order in it', land: W, again: true, gives: { insight: 'rain' }, when: { sky: ['rain'], done: [`${SPRING}.outlet`] },
    asks: ['When it rains the pool rings. At first it is only a great many rings. Sit under the leaning roof, and let it go on for a while. Somewhere in there one drop is waiting for another.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'roof' }, { id: 'one', after: 25, says: 'There is a drop that always falls on the cup. It is a little late every time. You begin to worry about it.' }, { id: 'order', after: 30, says: 'High, and low after it, and high, and low, and then one so low that it is only a ring. There. It has gone. It will be round again.' }], spoilt: { left: 'You got up to see how wet the path was. It was wet. Sit down again.' } }],
    end: 'When it is over the pool goes on for a few drops by itself, as people do who have been singing on the way home.',
  },
  {
    id: `${SPRING}.thread`, title: 'As thin as a thread', land: W, when: { realm: 3, done: [`${SPRING}.outlet`] },
    asks: ['There is a spirit vein under the pool. It is no thicker than a thread, and for that reason nobody has ever fought about it. Ning Sao has carried water across it for thirty years without so much as a cough. She is putting down her jars. “You have gone a funny colour,” she says.'],
    parts: [
      { is: 'marks', says: 'Follow it, by feel.', inOrder: true, marks: [{ id: 'poolEdge' }, at('reeds', 'It runs under the reeds here. They are no greener than the others. They are only a little better at being reeds.'), at('stone', 'And here it goes under a flat stone, and stays. Under the stone it is as if somebody had tied a knot, so as not to forget something.')] },
      { is: 'choose', nextDay: true, says: 'You are the only one alive who knows. Who should?', options: [
        { id: 'nobody', label: 'Nobody', says: 'You put the stone back, and your bottom on the stone. It is a very good stone. A frog moves over for you.' },
        { id: 'sect', label: 'The Azure Cloud Sect', says: 'They send two disciples and a small table. They stand one on each side of the pool, and say good morning to the frogs. They have been told to be polite, and they are, dreadfully.' },
        { id: 'pagoda', label: 'The pagoda on the lake', says: 'An old man rows across, by himself, and tastes the water. “We had wondered,” he says, “why ours was never quite as good when she had a cold.”' },
        { id: 'ning', label: 'Ning Sao', says: '“A what?” she says. You explain it. She looks at the pool. “Is it in the way?” she says. It is not. “Then I should leave it,” she says, and takes up her jars.' },
      ] },
    ],
  },

  // ---- The Sluice Under the Dyke
  {
    id: `${SLUICE}.tunnels`, title: 'Which way is dry today', land: W, again: true, when: { done: [`${SLUICE}.gates`] },
    asks: ['There are four ways through, down there, and by how the gates stand one of them is dry. The gates never stand as you left them. “I only touch one of them,” says Warden Duo, “and it is always the wrong one.”'],
    parts: [
      { is: 'guess', says: 'Hold up the lamp at the fork. Which way?', tries: 2, wrong: 'It is dry as far as the corner. After the corner it is up to your chest, and something the size of a table moves politely aside.', among: [
        { id: 'left', label: 'The left, past the office', tell: 'There are crabs on all the other walls, high up, looking at the floor.' },
        { id: 'low', label: 'The low one, bent double', tell: 'A draught is coming along the ground. It smells of grass, and it can only have come the whole way.' },
        { id: 'stairs', label: 'The one with the steps', tell: 'It drips, everywhere, but from one side you can hear that it is dripping on to stone.' },
        { id: 'right', label: 'The right, under the lake', tell: 'It is louder there than it ought to be. The other three have gone quiet, as a jug does when it is nearly full.' },
      ] },
      { is: 'marks', says: 'Go through, before it changes its mind.', inOrder: true, within: 90, holding: 'lamp', marks: marks('fork', 'crabs', 'ladder') },
    ],
    end: 'You come up through a lid in the middle of somebody’s radishes. They have stopped being surprised, and have left a towel.',
    later: { asks: ['The gates have moved in the night, and one of the four ways is dry. Warden Duo says that it is not the one he said yesterday.'], ends: [
      'You come up among the radishes. There is a towel, and today there is a plate as well.',
      'You come up through the lid, and somebody is sitting on it. You both apologise.',
      'They have planted beans round the lid, to mark it. You come up through the beans.',
    ] },
  },
  {
    id: `${SLUICE}.bronze`, title: 'What the crabs keep', land: W, again: true, pay: { itemId: 'copper_ore' }, when: { done: [`${SLUICE}.gates`] },
    asks: ['A Paddy Crab that has got as large as a table begins to want nice things. They carry off whatever shines, and arrange it. If you take a piece they fetch their aunts, and those are larger.'],
    parts: [{ is: 'marks', says: 'Leave something bright, and take the copper while they are looking at it.', inOrder: true, marks: [at('nest', 'A hinge, some nails, a spoon, half of a bell. It has all been laid out by size, and it is spotless.'), { id: 'button', says: 'You put down a button. There is a stillness. Then forty eyes, on stalks, lean forward.' }, { id: 'copper', after: 5 }], spoilt: { greedy: 'You took the spoon. One does not take the spoon. You are up the ladder without having touched the steps. Begin again, and bring a better button.' } }],
    end: 'They have put your button in the middle. From the ladder you can see them moving everything else round it, a little to the left, and back.',
    later: { asks: ['The crabs have been collecting again. Leave something bright, and take the copper while they look at it. Do not take the spoon.'], ends: [
      'They have put your button next to the last one, to compare.',
      'One of the small ones has followed you to the foot of the ladder. It has brought your button back. It would like the other kind.',
      'From the ladder you count your buttons. They are all there, in a ring, with the spoon in the middle.',
    ] },
  },
  {
    id: `${SLUICE}.highwater`, title: 'The night of the high water', land: W, again: true, gives: { karma: 1 }, when: { hours: [19, 24], every: { days: 30, on: 12 }, done: [`${SLUICE}.gates`] },
    asks: ['Two gates, two wheels, and one of Warden Duo. The lake has been coming up since noon. He has taken off his coat, folded it, and put it in a tree. “When I shout, turn,” he says. “When I stop shouting, turn faster.”'],
    parts: [{ is: 'marks', inOrder: true, within: 100, marks: [{ id: 'lakeWheel' }, at('marshWheel', 'He is shouting. You cannot hear the words. You know which word it is.'), { id: 'middleGate' }, { id: 'lakeWheel2' }, at('lip', 'It stands a finger below the edge of the dyke, quite flat, with the moon on it. It thinks about it. Then there are two fingers.')], spoilt: { over: 'It goes over, very quietly, into the paddies. Nobody is hurt. Dyke End will mention it until the summer. Wind them back, and begin again.' } }],
    end: 'You sit on the dyke with your backs together. On the one side there is a lake, and on the other side people are asleep.',
  },
  {
    id: `${SLUICE}.second`, title: 'The clerk kept two books', land: W, when: { done: [`${SLUICE}.gates`] },
    asks: ['The desk in the drowned office is a hand deeper on the outside than on the inside. You had noticed that, and had thought, what a badly made desk. In the night you sit up in bed.'],
    parts: [
      { is: 'marks', says: 'Find the second book.', inOrder: true, marks: [at('desk', 'A false back. It opens if you put your elbow on it and your head in your hand.'), at('book', '“It was I who opened the gate. But no one man can turn that wheel. I say that I did. Here are the four who turned it, in case it is ever a thing to be proud of.” There are four names.')] },
      { is: 'marks', nextDay: true, says: 'Two of the four have grandchildren in Willowmere town.', marks: [at('baker', 'A baker. “My grandfather never went near the dyke,” she says. “He used to go a very long way round. We thought that he was afraid of water.”'), at('teacher', 'A schoolmaster. He has a class in front of him. He reads the page twice, and takes off his spectacles, and the class goes extremely quiet.')] },
      { is: 'choose', nextDay: true, says: 'They have come out to the dyke together. They would like to know what one does with such a thing.', options: [
        { id: 'wheel', label: 'Cut the names into the wheel', says: 'They do it themselves, with a bread knife. Warden Duo stands by with his hat in his hand and a pot of paint, and does not paint over it.' },
        { id: 'school', label: 'Read it to the class', says: 'He does. One child puts a hand up. “Were they frightened?” The schoolmaster looks at the page. “It does not say,” he says. “They have all pressed very hard with the pen.”' },
        { id: 'fold', label: 'Fold it up again', says: '“He went a long way round,” says the baker. “Every day, until he died. I think that he had made up his mind.” She has brought buns. You eat them on the dyke, all of you.' },
      ] },
    ],
  },
  {
    id: `${SLUICE}.lines`, title: 'Under the slime', land: W, when: { realm: 2, done: [`${SLUICE}.gates`] },
    asks: ['The lake gate is oak, and four hundred years old, and oak does not last for four hundred years. You lay your hand on it. There is something under the slime, and it is not asleep.'],
    parts: [{ is: 'marks', says: 'Scrub. Begin at the bottom, where it is worst.', inOrder: true, holding: 'brush', marks: [
      at('low', 'A line, as thin as a hair, burnt into the wood. It goes round the whole gate and comes back to where it began.'),
      at('middle', 'A second runs across the first, and a third across them both. Somebody drew this in one evening, without lifting the hand. You can see where the ink ran short.'),
      at('high', 'Up here one has been cut through. It is a small cut, and an old one. A boat hook, perhaps. Every time the lake presses, there is a gleam on either side of it, and it does not get across.'),
    ] }],
    end: 'So that is why the lake goes up a hand and down a hand, twice a day. It is a door trying to shut.',
  },
  {
    id: `${SLUICE}.mend`, title: 'Mend it, or leave it', land: W, givesBy: { mend: { insight: 'formation' }, leave: { skill: 'formations' } }, when: { realm: 3, done: [`${SLUICE}.lines`, `${ROOFS}.stair`] },
    asks: ['You could mend it now. It wants one line as long as a finger. Then the lake would keep still. The dyke would be safe for another four hundred years. And at the Roofs Below the water would stop going down on every sixth day before light, and the street would stay where it is, for good.'],
    parts: [{ is: 'choose', says: 'Warden Duo is holding the lamp for you. He does not know what it is that you are looking at. “Take your time,” he says.', options: [
      { id: 'mend', label: 'Draw the line', says: 'It takes one breath. The gate stands up a little straighter, and something that you have been hearing for months stops. “That is odd,” says the warden. “Has it got quiet?” Out on the lake a lamp is burning in a window, at the level of the water.' },
      { id: 'leave', label: 'Leave it as it is', says: 'You put the brush away. Up a hand, down a hand. “Is it all right?” says the warden. You tell him that it wants looking at, every spring, by two people. “I can do one of them,” he says.' },
    ] }],
  },
  {
    id: `${SLUICE}.counting`, title: 'He is still counting', land: W, when: { hours: [19, 6], done: [`${W}:gooseDroverAtNight.walk`, `${SLUICE}.gates`] },
    asks: ['A man is walking up and down on the old dyke in a wet coat with a lantern that gives no light. The feather goes with him, there and back. “Forty-one,” he says. “Forty-two.” He looks down at the eleven houses, and begins again.'],
    parts: [{ is: 'choose', says: '“Forty-three,” he says. “There ought to be forty-three. I have it in the book. Would you be so good? I do not trust my eyes, at this hour.”', options: [
      { id: 'count', label: 'Count them with him', says: 'You count, aloud, everybody whom you have met with a line on a door, and the ones they told you about. He ticks them off. It comes to forty-two. Then you count him.' },
      { id: 'book', label: 'Tell him that you have read the book', says: '“Oh,” he says. “Then it was found?” He pats all his pockets. “And did they mind very much?”' },
    ] }],
    end: '“Well, then,” he says. He shuts the lantern. He has not been in to get dry for sixty years, and now he goes down the steps on the side of the town, two at a time, like a man who smells supper.',
  },

  // ---- The Goose Drover at Night
  {
    id: `${DROVER}.nights`, title: 'Four more nights', land: W, when: { hours: [20, 24], sky: ['clear'], done: [`${DROVER}.walk`] },
    asks: ['“You again,” says the drover, very glad. “Not Goosewater tonight. They have had enough of me there.” The geese divide round you, as if you had been a post on this road for years.'],
    parts: [
      { is: 'marks', says: 'To Paddyford.', inOrder: true, marks: [{ id: 'meadow' }, at('paddyford', '“My daughter married here,” he says, looking at a window. “There was a great deal of cake. I must have been standing at the back.”')], spoilt: { road: 'They are on the road, and singing. Begin again from the meadow.' } },
      { is: 'marks', nextDay: true, says: 'To Millrace.', inOrder: true, marks: [{ id: 'meadow' }, at('millrace', '“It is an odd thing,” he says. “I had a bad knee.” He bends it. He stands on that leg for a while, among the geese, who are doing it too.')], spoilt: { road: 'They are on the road, and somebody has been bitten. Begin again from the meadow.' } },
      { is: 'marks', nextDay: true, says: 'To Dyke End.', inOrder: true, marks: [{ id: 'meadow' }, at('dykeEnd', 'He says nothing the whole way. A dog comes out to bark, and sits down instead. “They used to bark,” he says.')], spoilt: { road: 'They are on the road. He has not noticed. Begin again from the meadow.' } },
      { is: 'marks', nextDay: true, says: 'He does not say where to.', inOrder: true, marks: [{ id: 'meadow' }, { id: 'hill', after: 15, says: 'He has stopped on top of the rise. “You can see all of it from here,” he says. “I never used to stop. There was always the count.”' }], spoilt: { road: 'They are on the road, and going the right way, for once, and you have lost him. Begin again from the meadow.' } },
    ],
    end: 'You sit there until the stars have moved. He has not counted them once tonight. You do not mention it.',
  },
  {
    id: `${DROVER}.sixtieth`, title: 'The sixtieth goose', land: W, when: { hours: [7, 18], done: [`${DROVER}.walk`] },
    asks: ['There really was a sixtieth. In Goosewater they say that she stayed behind on the night when he did not come in, and that she has bitten everybody since. She lives behind the inn. There is a sign. It only says NO.'],
    parts: [
      { is: 'marks', says: 'Go and see her.', inOrder: true, marks: [at('goosewater', 'She is very old and very white, and she comes at you with her neck out like a poker.'), { id: 'feather', says: 'You hold out the feather. She stops so short that she sits down.' }, { id: 'smelled', after: 10, says: 'She goes over it from one end to the other. Then she tucks it under her own wing, looks at you, and bites you, but only as one signs for a parcel.' }] },
      { is: 'marks', nextDay: true, says: 'In the evening she is standing at the gate, facing the meadow road. She would like it opened.', inOrder: true, marks: [{ id: 'gate', hours: [18, 24] }] },
    ],
    end: 'She walks out without looking at you. In the morning she is back behind the inn, asleep in the sun. She has mud on both feet. She has not bitten anybody today, and they are all rather worried.',
  },
  {
    id: `${DROVER}.gate`, title: 'At the last gate', land: W, when: { hours: [20, 24], sky: ['clear'], done: [`${DROVER}.nights`, `${DROVER}.sixtieth`] },
    asks: ['Goosewater, and the gate, and the light over the inn door. The geese are going in past him, white, one by one. “Sixty,” he says. He does not look surprised. There is an old one at the end, and she has stopped next to his boot. “I have been thinking,” he says.'],
    parts: [{ is: 'choose', says: 'He is looking at the light. He has his hand on the gate. You could say it now. You could also not.', options: [
      { id: 'tell', label: 'Tell him', says: '“Yes,” he says. “I thought that it would be something of the kind.” He takes off his hat to you. “It was kind of you all to go on answering.” Then he goes in, with his hand on her neck, and you hear somebody inside push back a chair.' },
      { id: 'walk', label: 'Say that it is a fine night for a walk', says: '“It is, isn’t it?” he says. He looks at you sideways, for quite some time. He shuts the gate again, from the outside. “Paddyford?” he says.' },
    ] }],
  },

  // ---- The Goose-Blue Clay Pits
  {
    id: `${PITS}.wall`, title: 'From the top down', land: W, gives: { insight: 'earth' }, when: { done: [`${PITS}.dig`] },
    asks: ['The old pit goes down as far as four houses, and one side of it has been left standing. “We read it when it rains,” says Digger Mo. “You begin at the top. That is today. My boot is in it.”'],
    parts: [
      { is: 'marks', says: 'Go down the first ladder.', inOrder: true, marks: [at('mud', 'This year’s mud, and last year’s. A pipe, a button, a cherry stone.'), at('silt', 'A band of grey silt, one finger thick, with not one thing in it. That is a single night. It is the night of the dyke.'), at('black', 'A black line. Everything here burned, once, from this wall to that. On top of it the grass came up at once, thicker than before.')] },
      { is: 'marks', nextDay: true, says: 'And the second.', inOrder: true, marks: [at('shells', 'River sand, white, with shells as small as a fingernail. This is where the moon came up over the ground, and stopped.'), at('road', 'A road, seen from the side: ruts, gravel, ruts, gravel. Somebody has dropped a coin and gone back to look for it. You can see where they went down on one knee.'), at('blue', 'Then the blue. It is as high as you are, and there is nothing in it at all. Whatever happened here before there was anybody, it happened very slowly.')] },
    ],
    end: 'You climb back up. At the top you are careful where you put your feet, since somebody will be reading it.',
  },
  {
    id: `${PITS}.lost`, title: 'Whose is this?', land: W, again: true, when: { hours: [6, 18], done: [`${PITS}.dig`] },
    asks: ['Now and then the spade says “clink”. It goes on a shelf in the shed. There were twelve of them when you first came, and there are always twelve. Somebody in the two lands is missing each of them, says Digger Shi, and has told everybody except the person who has it.'],
    parts: [{ is: 'guess', says: 'Whose is the one that came up today?', tries: 2, wrong: 'They look at it with great interest. They have one just like it, they say, only quite different.', among: [
      { id: 'ferry', label: 'The ferryman at the crossing', tell: 'A mug. It smells of tar and river, and somebody has tied its handle on again, with a knot that you have been shown.' },
      { id: 'monk', label: 'The monks at the Joining Waters', tell: 'A comb. It is as good as new. Nobody can have used it for years.' },
      { id: 'widow', label: 'The widow of Low Water', tell: 'A walking stick. There are lines cut along it, one above the other, with very small names.' },
      { id: 'breeder', label: 'The breeder at the stud', tell: 'A brush. The hair in it is grey and as thick as wire, and grew on nobody who walks on two legs.' },
      { id: 'brewer', label: 'The brewer at the Heron', tell: 'A spoon with a very long handle. There is one word on it, in capitals, and the word is MINE.' },
    ] }],
    end: '“I never lost that,” they say. They have already put it in their pocket. “I always knew where it was. It was in a clay pit.”',
    later: { asks: ['The spade has said “clink” again, and there are twelve things on the shelf. Digger Shi holds up the newest.'], ends: [
      '“Oh, that,” they say. They have gone red. They ask you not to tell anybody where it was found.',
      'They say thank you, and then come after you down the road, to say it was not worth anything. Then they come after you again, to say thank you.',
      '“I bought a new one last week,” they say, and look at the two of them, side by side. “Well. One for guests.”',
    ] },
  },
  {
    id: `${PITS}.five`, title: 'The potter’s five', land: W, when: { done: [`${PITS}.toy`, `${PITS}.wall`] },
    keep: 'an ox, a dog, a carp and a boat, in clay', use: { is: 'shelf', line: 'They stand in a row, facing the same way. You did not put them so. In the evening it looks as if they were waiting for the goose.' },
    asks: ['The goose was not made by itself. Nobody makes one goose. You lie on your stomach at the edge of the hole that it came out of, with your arm in up to the shoulder. There is something else in there, with horns.'],
    parts: [
      { is: 'marks', says: 'Take them out, one by one. Whoever made them had a child, and a good thumb.', holding: 'brush', marks: [
        at('ox', 'An ox. One horn has been broken off, and stuck on again, while the clay was wet. It is the wrong way round.'),
        at('dog', 'A dog. It has five legs. The fifth may be a tail that was not explained in time.'),
        at('carp', 'A carp. Somebody has pressed scales into it with the end of a reed, two hundred of them, and then on the other side has given up.'),
      ] },
      { is: 'marks', nextDay: true, says: 'There is one more, lower down.', holding: 'brush', marks: [at('boat', 'A boat, no longer than your thumb, with a seat in it. There is a thumbprint in the seat, and it is a very small one. This one the child made.')] },
    ],
    end: 'The diggers have stopped work. “That is the best thing that ever came out of here,” says Digger Mo, about the one with five legs.',
  },
  {
    id: `${PITS}.cart`, title: 'Clay to the kiln', land: W, again: true, order: {}, when: { hours: [6, 16] },
    asks: ['Carter Nie takes the clay up to the Blue Bowl Kiln, two hours there and two back. His daughter has a cold, and he would like to be asked to stay at home. “It is mostly the hill,” he says. “And the other thing is the hill.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'cart', marks: [{ id: 'pits' }, at('hill', 'Half way up you see why there is a stone beside the road, worn round at one end. You put it behind the wheel and sit down on the other.'), { id: 'blueBowlKiln' }], spoilt: { rolled: 'You let go to scratch your nose. It is a very long hill, and you meet everybody on it again. Begin at the pits.' } }],
    end: 'Sun Guang puts his hand into the load before you have stopped. “From the left side of the pit,” he says. “After rain. And somebody has been sitting on it.”',
    later: { asks: ['The cart is loaded. Carter Nie is standing beside it with his coat off, looking at the hill, and hoping that you will say something.'], ends: [
      'Sun Guang puts his hand into the load. “You stopped twice,” he says.',
      'The potter pinches off a bit and tastes it. She gives you the rest of the lump to taste. You both nod. You have no idea.',
      'Lai Xi has the cart empty before you have found the brake. He is glad of anything that is not near the door.',
    ] },
  },
  {
    id: `${PITS}.hum`, title: 'Bad clay', land: W, gives: { item: 'spirit_clay' }, when: { realm: 3, done: [`${PITS}.wall`] },
    asks: ['“There is bad clay at the bottom,” says Digger Mo. “It is cold in summer. It will not dry, and it makes your back teeth itch. We throw it back.” You are standing on it. It is humming, very quietly. It must have thought that you were a digger.'],
    parts: [{ is: 'marks', says: 'Go down past the last ladder.', inOrder: true, marks: [{ id: 'bottom' }, { id: 'quiet', after: 15, says: 'It has stopped. It knows that somebody is there. You stand still, and think of nothing much.' }, { id: 'lifted', after: 15, says: 'It begins again. You put both hands under it, and lift, and it goes on, a little higher, like somebody being carried to bed.' }], spoilt: { spade: 'You put the spade in. All of it, right across the pit, holds its breath. You take the spade out again, and say that you are sorry. Begin again.' } }],
    end: 'It is blue all through. Digger Mo has seen that blue once, at the kiln in the hills, on a shelf at the back, next to a teapot with two spouts.',
  },
];
