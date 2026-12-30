// DRAFTS: the second layer of the six villages of Willowmere Plains (docs/world-plan/improve/HOW.md); the rest of the land is
// willowmere.ts. Nothing of the game may import this file. Nothing here pays stones or goods but for `supply`.
import type { Ask } from '../types';
import type { More } from '../../works/types';

const L = 'willowmere';
const TOWN = `${L}:townWillowmere`, REED = `${L}:townReedLanding`, PADDY = `${L}:townPaddyford`, DYKE = `${L}:townDykeEnd`, MILL = `${L}:townMillrace`, GOOSE = `${L}:townGoosewater`;
const HERON = `${L}:heronwatch`, ROOFS = `${L}:roofsBelow`, LOW = `${L}:lowWater`, SPRING = `${L}:rainCupSpring`, SLUICE = `${L}:sluiceUnderTheDyke`;
const DROVER = `${L}:gooseDroverAtNight`, PITS = `${L}:gooseBlueClayPits`, CAMPHOR = `${L}:camphorThatRemembers`, THORN = `${L}:thornappleHideout`, STAFF = `${L}:willowStaffHall`;
const did = (task: string): Ask => ({ did: task });
const chose = (task: string, as: string): Ask => ({ chose: task, as });
const days = (met: string, n: number): Ask => ({ met, days: n });
const knows = (topic: string): Ask => ({ knows: topic });
const tier = (course: string, n: number): Ask => ({ course, tier: n });
const bond = (who: string, of: number): Ask => ({ bond: who, of });

export const MORE: More[] = [
  // ---- 17. Willowmere
  {
    id: TOWN,
    people: {
      wen: {
        offers: [`${TOWN}.box`],
        lines: [{ when: [did(`${TOWN}.box`), days('wen', 3)], hours: [8, 12], says: 'You have voted here. That makes you a precedent. I am for precedents. My colleague is looking up whether one can be against one.' }],
      },
      su: { asks: [
        { id: 'town', when: [chose(`${SLUICE}.gates`, 'town')], ask: 'Ask what has changed since the log', says: '“There is a paper on the wall of the hall,” says Elder Su. “It says what we did, and to whom. It hangs where one waits, so that everybody reads it. I was against putting it by the door. I was for putting it over my own chair.”' },
        { id: 'widow', when: [chose(`${SLUICE}.gates`, 'widow')], ask: 'Tell her where the log is now', says: '“With her?” says Elder Su. She sits down. “Then we shall have to wait until she says something.” Outside a barge is going up, very slowly. “It will be like the last sixty years,” she says, “except that now it is she who is being polite.”' },
        { id: 'keep', when: [chose(`${SLUICE}.gates`, 'keep')], ask: 'Say that the drawer has been oiled', says: 'She does not ask which drawer. “I should be against opening it,” says Elder Su. She turns the key round on its string. “You will have noticed that I am generally outvoted.”' },
      ] },
      pei: {
        lines: [
          { when: [chose(`${TOWN}.box`, 'gate'), days('pei', 5)], says: 'She swings. Listen. Nothing. Thirty years I have leaned on that gate, and yesterday I leaned on it and went in. Look at my shoulder. It has got nothing to do. It is going to be a perfectly ordinary shoulder.' },
        ],
        asks: [{ id: 'level', when: [knows(`${SLUICE}.locks`)], ask: 'Ask about level water', says: '“With one finger,” says Lock Keeper Pei. He is astonished. “He told you that? Duo? I told him that! He had been pulling at it like a cow at a hedge.” He opens the little door, waits, and holds up his finger, so that you can see that there is only one.' }],
      },
      liao: { asks: [{ id: 'waters', when: [knows(`${SPRING}.waters`)], ask: 'Tell her which water is for what', says: '“The slow one for the blood,” Granny Liao repeats. She looks for something to write it down on that is not damp. In the end she writes it on the mushroom. “And the warm one,” she says, “I shall tell people that it is for the damp. Then for once it will be true that I have something.”' }] },
      dai: { asks: [{ id: 'seam', when: [knows(`${PITS}.seam`)], ask: 'Talk about clay with him', says: 'He throws you a broken tile, and you break it again and look at the edge. “Too much blue in it,” you say. Tiler Dai sits down on his ladder. “It was,” he says. “They had run out of brown. It is the row over the school. I have never told anybody that. It lets in the light.”' }] },
      teacher: { offers: [`${TOWN}.lesson`], lines: [
        { when: [chose(`${TOWN}.lesson`, 'thieves')], says: 'I have had a pear in my pocket since the day before yesterday. I am not saying anything. I am going to put it into Elder Wen’s.' },
        { when: [chose(`${TOWN}.lesson`, 'lights')], says: 'They still do it. I go home along it. I live in the last house.' },
        { when: [chose(`${TOWN}.box`, 'chairs'), days('teacher', 3)], says: 'Thirty-one. All of them sat down at once, and it was as quiet as in a temple, and then nobody could remember what we had been taking turns for. I have had to begin subtraction all over again.' },
      ] },
      hua: { lines: [{ when: [did(`${TOWN}.box`), days('hua', 7)], hours: [4, 8], says: 'Sit on your wall. The first ones are for the lock, the second for the school, and these are the ones that did not come out round. I always save you the ones that did not come out round. They have more edge.' }] },
    },
    things: {
      hall: { works: [{ is: 'library', library: `${TOWN}.papers`, label: 'Ask for the shelves' }] },
      bridge: { text: [{ when: [chose(`${TOWN}.box`, 'plank')], says: ['There is a new plank in it, pale, with eight good nails. You step on it, and it says nothing. You wait. A window opens. “Is there somebody?” calls a voice.', 'The next morning somebody has pulled out two of the nails. Now it says its word again, only a little lower. There has been no vote about it.'] }] },
    },
    newThings: [{
      id: 'wetBeam', by: 'hall', name: 'The beam in the hall with a line on it', use: 'Lay your hand on the line', hidden: { until: [did(`${TOWN}.papers`)] },
      text: [
        { says: ['It is a dry, clean line, at the height of your chest, drawn with a ruler. “It would have stood here,” it says. Somebody has worked it out from the clerk’s figures, for the whole town, house by house. From here to the end of the street everybody has gone and looked where it is on their own wall.'] },
        { when: [chose(`${SLUICE}.gates`, 'town')], says: ['“It would have stood here,” says the line. Under it hang eleven small wooden doors, each as large as a hand, with a name on it. They were made in the school. One of them opens.'] },
      ],
    }],
    changed: [
      { id: 'schoolBenches', when: [chose(`${TOWN}.box`, 'chairs')], model: 'stoneBench', by: 'teacher' },
      { id: 'leafLamps', when: [chose(`${TOWN}.lesson`, 'lights')], model: 'handBoulder', by: 'teacher' },
      { id: 'newGateBeam', when: [chose(`${TOWN}.box`, 'gate')], model: 'lockGateBeam', by: 'pei' },
      { id: 'palePlank', when: [chose(`${TOWN}.box`, 'plank')], model: 'marshPlank', by: 'bridge' },
      { id: 'elevenDoors', when: [chose(`${SLUICE}.gates`, 'town'), did(`${TOWN}.papers`)], model: 'framedLetter', by: 'wetBeam' },
    ],
    tasks: [{
      id: `${TOWN}.lesson`, title: 'A question from the back row', land: L, when: { realm: 3, hours: [8, 14], done: [`${TOWN}.box`] },
      asks: ['Teacher Meng is standing in the door of the school with chalk on her nose. “They have heard that you have been somewhere,” she says. “I have been nowhere, and I have told them all of it. You need not teach them anything. They will ask, and you are to say what is so. That is much harder.” Behind her it is as quiet as before thunder.'],
      parts: [
        { is: 'choose', says: 'Thirty-one hands are up. She points to a very small one. “Can you fly?” it says.', options: [
          { id: 'yes', label: 'Say how it is', says: '“Mostly one is cold,” you say, “and has got something in one’s eye.” There is a great sigh. Somebody writes down “goggles”.' },
          { id: 'fall', label: 'Tell them how one learns to fall', says: 'You show them. They all try it, from the bench. Downstairs plaster comes off the ceiling, and Elder Su looks up from her papers, and says, “Against.”' },
          { id: 'you', label: 'Ask what they would do with it', says: 'They have all of them thought about it already. One would visit her grandmother. One would sit on the roof of the hall. One would like to look into the baker’s chimney, and see whether it is true.' },
        ] },
        { is: 'choose', says: 'The next one has had her hand up from the beginning, and is holding it up with the other. “Were you ever frightened?” she says.', options: [
          { id: 'often', label: 'Yes. Quite often', says: 'Nobody laughs. A boy by the window, who hits people, looks at you for the first time.' },
          { id: 'when', label: 'Tell them of the last time', says: 'You tell it as it was, and leave out nothing but the smell. “And then?” they say. “Then I was hungry,” you say. They nod. It seems to be just what they had thought.' },
        ] },
        { is: 'choose', says: 'And then, from the back row, where they stand: “What ought we to play?” Teacher Meng opens her mouth, and shuts it.', options: [
          { id: 'ferry', label: 'Getting a goose over a river', says: 'It wants a goose, a dog, a sack, and a good deal of shouting. By noon the whole yard is a river, and nobody may step in it. The goose is played by the boy by the window. He is a very good goose.' },
          { id: 'lights', label: 'Lighting lamps for people who are late', says: 'It has no winner. She says that they will be bored with it by tomorrow. They are not. In the evening there is a row of stones along the canal, each with a leaf on it for a flame, as far as the last house.' },
          { id: 'thieves', label: 'Thieves who take things back', says: 'One has to put something into somebody’s pocket, and not be caught at it. For a week everyone in the town finds chestnuts in his coat. Elder Su has found two. She has not told anybody.' },
        ] },
      ],
      end: 'You stand in the street afterwards, and your knees are shaking a little. “I have thirty-one of those,” says Teacher Meng, “every day.” She gives you the chalk that you had in your hand. You had not noticed. She says that this is how it begins.',
    }, {
      id: `${TOWN}.box`, title: 'What the box is for', land: L, when: { hours: [8, 18], done: [`${TOWN}.squeak`, `${TOWN}.lock`] },
      asks: ['There is a box in the elders’ hall, and for once there is something in it. It is enough for one thing. “I am for all three,” says Elder Wen. “I am against all three,” says Elder Su. They have both turned round and are looking at you. “You have no roof here,” she says. “So nobody can say that it is yours that leaks.”'],
      parts: [
        { is: 'marks', says: 'Go and look at them, before you say anything.', marks: [
          { id: 'school', says: 'Twelve children are standing. When you come in they all sit down, to be polite, and it turns out that they are sitting on nothing. They can do it for quite a long time.' },
          { id: 'gate', says: 'The big gate sticks. Lock Keeper Pei leans on it for you. You hear the gate, and then you hear the shoulder.' },
          { id: 'plank', says: 'It says its word. There is a hole beside it now, and through the hole you can see a duck.' },
        ] },
        { is: 'choose', nextDay: true, says: 'They have waited for you with the lid open. It smells of old coins and mice.', options: [
          { id: 'chairs', label: 'Twelve chairs for the school', says: '“For,” says Elder Wen. Elder Su looks at you, and then for some time at the box. “I stood too,” she says. “In that school. Four years.” She shuts the lid. “Against,” she says, “but do it.”' },
          { id: 'gate', label: 'The lock gate', says: '“For,” says Elder Wen. “He will miss it,” says Elder Su. “Somebody ought to tell him beforehand.” They both of them look out of the window, at the lock, where somebody is leaning.' },
          { id: 'plank', label: 'The plank in the bridge', says: '“For,” says Elder Wen. “How will one know who is coming?” says Elder Su. Nobody has thought of that. It is written down. It is the first time that both of them have signed the same page.' },
        ] },
      ],
      end: 'It is done within the week, by whoever happened to come by with a hammer. The box is empty again. They have put a mouse trap in it, and are both for it.',
    }],
    libraries: [{
      id: `${TOWN}.papers`, place: TOWN, name: 'The papers of Willowmere', lends: true,
      says: 'One table, one lamp, and strings across the whole room with paper on them. You read standing up, and turn your head as one does under washing. What is dry goes on the shelf. What is on the shelf gets wet again by and by. “It keeps them moving,” says Elder Wen.',
      floors: [
        { name: 'What is dry at present', books: [`${TOWN}.votes`, `${TOWN}.bridges`], shelves: ['customs', 'travel'] },
        { name: 'What hangs on the back string', books: [`${TOWN}.dykeBook`], when: [did(`${TOWN}.papers`)], shut: 'There is a string at the back with a cloth over it. “That one is not dry yet,” says Elder Su. She has the key round her neck, and a string does not need a key.' },
      ],
    }],
    writings: [
      {
        id: `${TOWN}.votes`, place: TOWN, title: 'Thirty Years of For and Against', by: 'the clerk of the hall', kind: 'records',
        pages: [
          '“Whether there should be a second lamp on the long bridge. One for, one against. It was agreed to light the one that there is at both ends.” “Whether geese may use the bridge. One for, one against. The geese were already on it.”',
          '“Whether the town should have an inn. One for, one against. A guest who was present asked where he was to sleep. It was agreed that this was a very good question, and he was thanked for it, and it is not known what became of him.”',
          '“Whether the two elders should be three. One for, one against. It was pointed out that with a third, something would be decided. There was a silence. It was agreed to have tea.” In another ink: “This was the best meeting that we have had.”',
        ],
      },
      {
        id: `${TOWN}.bridges`, place: TOWN, title: 'The Nine Bridges, and What They Say', by: 'the first class of the school', kind: 'travel',
        pages: [
          '“The Long Bridge says nothing. It is proud. If you lie down on it you can hear the fish. The Bun Bridge smells. The Wet Bridge is lower than the water, on some days, and one takes off one’s shoes, and Granny Liao says that it serves one right.”',
          '“The Crooked Bridge was built from both sides. They did not meet. My great-grandfather was on the left side, and he always said that it was the right side. They put a step in. Everybody falls over it once, and then you are from here.”',
          '“The Haunted Bridge is not haunted. It is a plank. But if you go over it alone, at night, and it says its word, and you know that it is only a plank: then who said the other word?” Beside it is written, in a teacher’s hand: “Very good. Please go home by daylight.”',
        ],
      },
      {
        id: `${TOWN}.dykeBook`, place: TOWN, title: 'The Dyke Book', by: 'four wardens, one after another', kind: 'craft',
        pages: [
          '“A dyke is not a wall. A wall stands against. A dyke lies down and lets itself be leaned on, for four hundred years, and it is earth, and gets tired, as anybody would. So one goes and sees how it is. That is the whole of the work. The rest is spades.”',
          '“When it sweats and the water is clear, bring a chair. When the water is brown, bring the village. Do not stop up the hole. It will find another, and you will not be standing at that one. Build a ring round it, and let the water rise in the ring until it is as high as the water outside. Then it has nothing left to push for.”',
          '“Willows on the land side, never on the lake side. Sheep, but not cows. A mole is worse than a flood. A flood goes home.” Below, in the next hand: “I have made friends with the mole. He is now on the other side of the road.”',
          '“In my third year I had to choose where it should break. I do not wish to write about it. I write only this, for whoever comes after me: go and look at the houses first, while it is dry. Learn who lives in them. It does not make it easier. It ought not to.” The rest of the page has run.',
        ],
        damaged: { pages: [3], mend: [['talisman_paper', 2], ['spirit_ink', 1]], says: 'The last leaf has been wet more often than the others. It is stuck to the one behind it, and the ink has gone through. With good paper to back it, and a little ink for the strokes that are half there, one could have it off the string by evening.' },
        study: { hours: 10, gives: { topic: `${DYKE}.dyke` }, says: 'You read it to the end, and walk home along the canal, and look at every bank as if it might be about to say something. By the lock there is one that sweats. It is clear. You go and fetch a chair.' },
      },
    ],
  },

  // ---- 18. Reed Landing
  {
    id: REED,
    people: {
      bian: {
        offers: [`${REED}.oldOne`],
        works: [{ is: 'borrow', lender: `${REED}.hook`, label: 'Ask what she can lend you', when: [did(`${REED}.eels`)] }, { is: 'bench', craft: 'cuisine', label: 'Use the eel kitchen', when: [days('bian', 3)] }],
        asks: [
          { id: 'cook', when: [did(`${REED}.eels`)], ask: 'Ask how one prepares an eel', says: '“First you say sorry,” says Eel Woman Bian. “Then salt, because of the slime, and off with it, all the way down, like a stocking. Then smoke, a whole day, over something that has been a tree for a long time. And whoever says afterwards that it tastes of mud has never cleaned the pan.”' },
          { id: 'water', when: [knows(`${HERON}.water`)], ask: 'Tell her what the herons look at', says: '“From the top?” she says. “Rings, and smooth places?” She thinks about that. “I have never looked,” says Eel Woman Bian. “I have only ever felt.” She takes you by the wrist, puts your hand into the water up to there, and says: “And now with your eyes shut. There. Is he at home?” He is.' },
        ],
      },
      peng: { lines: [{ when: [did(`${LOW}.table`), days('peng', 3)], says: 'You know the street now. If I should forget one, you will say it, will you not? I thought that between us we might get to the end of it for some time yet.' }] },
      yinMother: { offers: [`${REED}.sill`], works: [{ is: 'ride', line: `${REED}.oilBoat`, label: 'Ask whether there is room in the boat' }] },
    },
    newPeople: [{
      id: 'watchman', by: 'windows', name: 'The new night watchman', who: 'He used to sit in an alder for some people. This is steadier.', look: 'porter', hours: [19, 5], seen: [did(`${THORN}.tall`)],
      lines: [
        { says: 'All is well! That was for the third quarter. I call it a little early, so that they know that I am awake. They have asked me to call it a little more softly.' },
        { when: [days('watchman', 3)], says: 'You never told them where you knew me from. I had it all ready, what I was going to say. Now I say it to the dog. He has let me off.' },
        { when: [did(`${REED}.lamp`)], says: 'Yours is burning. The seventh. I look at that one first, and then I go along and count the rest. It is the only thing that I have ever counted that was all there in the morning.' },
      ],
    }],
    things: { reeds: { text: [{ when: [{ season: 'autumn' }], says: ['They rattle, all of them. The whole village is in there up to the hips, with sickles, and nobody can see anybody. They sing, so as not to cut each other. The left side is a verse behind.'] }] } },
    newThings: [{
      id: 'netHouse', by: 'yours', name: 'The house behind the seventh window', use: 'Go in between the nets', hidden: { until: [did(`${REED}.lamp`)] },
      text: [
        { says: ['It is full of nets up to the ceiling, and under the nets it is a house. There is a hearth, and a shelf for one cup. The floor slopes towards the lake, very slightly, as if it wanted to go on.'] },
        { when: [did(`${REED}.sill`)], says: ['You know now why the floor slopes. They built it on the old paving, as far as it went, and it goes down into the water like a ramp. At the lowest place somebody has set a cup. It is the pair to one that you have seen before, or it might be.'] },
      ],
    }],
    changed: [{ id: 'seventhLamp', when: [did(`${REED}.lamp`)], model: 'postLanternCream', by: 'yours' }],
    tasks: [
      {
        id: `${REED}.oldOne`, title: 'The one under the landing', land: L, again: true, when: { hours: [4, 10], done: [`${REED}.eels`] },
        asks: ['“There is one under the landing,” says Eel Woman Bian, “that my mother knew. We do not take him. We only go and say good morning, and see how far he lets one.” She rolls up your sleeve for you, and then the shoulder of your shirt, and looks at your collar.'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'fingers' }, { id: 'wrist' }, { id: 'elbow', says: 'Here the wall stops being stone.' }, { id: 'shoulder' }, { id: 'ear', says: 'You have one ear in the lake. It sounds like a large house in which somebody is moving the furniture.' }, { id: 'chin', says: 'Something lays itself over your hand. It is as broad as your hand, and it is not in the least afraid.' }], spoilt: { flinched: 'You flinched. He has shut the door. You can positively feel him sigh.' } }],
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'Knocked', marks: 2 }, { name: 'Was let in', marks: 4 }, { name: 'Has shaken hands', marks: 6, gives: { skill: 'fishing' } }] },
        end: '“And?” says Eel Woman Bian. You hold your hands apart to show her. She moves them further apart. Then she moves them further apart again.',
      },
      {
        id: `${REED}.sill`, title: 'Whose window it was', land: L, when: { done: [`${REED}.lamp`, `${ROOFS}.roofs`] }, gives: { topic: `${REED}.lamps` },
        asks: ['“Twenty-three names, and one has always been a dash,” says Shu Yin’s mother. “My mother did not know, and hers did not say. But there are things in there under the nets. I have never liked to look by myself.” She has brought the good lamp.'],
        parts: [
          { is: 'marks', says: 'Move the nets, and look at what is under them.', marks: [
            { id: 'sill', says: 'The round mark is a finger deep. That is not from one lamp. It is from one lamp every evening, for longer than this house has been standing. The sill is older than the wall.' },
            { id: 'doorpost', says: 'There is a small clay dog on the end of the roof beam, indoors, where nobody can see it. You know that dog. You have seen it sitting up to its neck in a lake.' },
            { id: 'floor', says: 'Under the boards are paving stones. They run straight out under the lake wall, and there are ruts in them, and the ruts go on.' },
          ] },
          { is: 'solve', nextDay: true, says: 'You have rowed out with a string and a stone. If you lay it from sill to sill, which comes after which?', right: ['eighth', 'seventh', 'wall', 'firstRoof'], wrong: 'The string goes slack. There is a house too many in between, or one too few.', turns: [{ id: 'firstRoof', label: 'The first roof in the lake' }, { id: 'seventh', label: 'The seventh window' }, { id: 'eighth', label: 'The eighth window' }, { id: 'wall', label: 'The lake wall' }] },
        ],
        end: '“So they carried the sill up,” says Shu Yin’s mother, “before anything else, and built a house on to it.” She writes something in place of the dash. She writes: “the next one along”.',
      },
    ],
    topics: [{ id: `${REED}.lamps`, place: REED, name: 'Why the lamps stand at one height', says: 'It was one street. When the lake came, they brought up the window sills and set them at the height of those below, so that nobody down there should miss a house.' }],
    lenders: [{
      id: `${REED}.hook`, place: REED, who: 'bian', name: 'From behind Bian’s door', says: '“I do not lend my arm,” says Eel Woman Bian. “Everything else hangs behind the door. Bring it back wet. If it is dry I shall know that you have only been carrying it about.”',
      late: '“There is a gap behind my door,” she says. “It whistles.” She does not seem to be angry. She holds out her hand, and she has a very long arm.',
      things: [
        { id: `${REED}.basket`, name: 'An eel basket', days: 5, says: 'It has a mouth like a funnel, and is lined with something that you would rather not ask about. Put down in the evening. Fetched before the herons are up.', back: 'She turns it over, and a very small eel falls out, and looks at you both. “You did not look inside,” says Eel Woman Bian. She is delighted.' },
        { id: `${REED}.sleeve`, name: 'The long leather sleeve', days: 5, says: 'It goes up to the shoulder, and is tied behind the neck. It has been bitten in four places. She has drawn a ring round each, with a date.', back: 'She looks for a new ring to draw, and does not find one. “Well,” she says, “you have not been very far in, then.”' },
      ],
    }],
    rides: [{
      id: `${REED}.oilBoat`, place: REED, name: 'A place in Shu Yin’s boat', by: 'boat', fare: 0, hours: [14, 18], sky: ['clear', 'mist'],
      says: 'She is just setting out, with a can between her feet. “I am going to visit a friend,” says Shu Yin. Then she sees who it is. She moves the can. “You may as well row,” she says. “It is four hours with one, and two with two.”',
      stops: [{ place: ROOFS, name: 'Out to the lamp', when: [did(`${ROOFS}.lamp`)], shut: '“To a friend,” she says. She waits until you have turned round before she pushes off. Whoever it is, you have not met them yet.' }, { place: HERON, name: 'As far as Heronwatch' }],
      talk: [
        'You row, and she holds the can. There is a knack to the can, she says, and she will not be hurried about telling you what it is.',
        '“He used to count the strokes,” she says. “There are eleven hundred, if one does not stop to think.” You get to three hundred and stop to think.',
        'She has brought two eggs. It used to be one.',
        'The village gets smaller behind you, and you see the lamps being lit. She turns away from them, and then looks back once, over her shoulder.',
      ],
    }],
  },

  // ---- 19. Paddyford
  {
    id: PADDY,
    people: {
      tu: {
        offers: [`${PADDY}.water`],
        works: [{ is: 'contest', contest: `${PADDY}.ploughDay`, label: 'Ask about the ploughing', when: [did(`${PADDY}.furrow`)] }],
        lines: [
          { when: [{ season: 'spring' }, days('tu', 2)], hours: [5, 12], says: 'We are planting. Backwards, in a row, and everybody has an opinion on somebody else’s line. If you fall over, fall to the left. The right-hand side has already been done.' },
          { when: [{ season: 'autumn' }, days('tu', 2)], hours: [5, 18], says: 'It is coming in. You hear it, before you see it, it rustles all the way across. Take a sickle. Leave the last bunch standing. It is for the sparrows, or whoever it is.' },
        ],
      },
      ji: { asks: [{ id: 'waters', when: [knows(`${SPRING}.waters`)], ask: 'Ask which water she takes for a birth', says: '“The warm one,” says Mother Ji at once. “My teacher sent me all the way to that spring with a jar on my back, and never said why. I had thought that it was to get me out of the house.” She is stirring. “It was that as well,” she says.' }] },
      luo: { lines: [{ when: [did(`${LOW}.table`), days('luo', 2)], says: 'We have settled about the pear tree. It was at the back. My brother has given in, and my sister says that he only did it to be the bigger one. Come and sit down. There is a corner of the quilt that is yours.' }] },
    },
    newPeople: [{
      id: 'pupil', by: 'ford', name: 'A pupil on the night watch', who: 'He has a staff, a lantern, and a list of dogs.', look: 'youthMale', hours: [19, 6],
      lines: [
        { says: 'Who is there? That is what I have to say first. You may go on. I have to walk to the ford and back until somebody at the hall gets up. It is mostly dogs.' },
        { when: [did(`${STAFF}.week`)], says: 'You have swept that yard, too! Did you do the corners? We are the only two people awake in the whole of Paddyford, and we have both swept that yard.' },
        { when: [did(`${STAFF}.watch`)], says: 'The boy with the bad foot, that was my cousin. He says that you were the one at the gate that night. He walks quite straight now. He limps for his mother.' },
      ],
      asks: [{ id: 'hall', ask: 'Ask why farmers go to a school of staves', says: '“Because nobody else comes,” he says. “If there is trouble, the big sects each think that it is the other one’s field. So there are twenty-five of us, and we know the dogs.” He shows you his list. Behind one of the names it says: “Bites. Means well.”' }],
    }],
    things: { yourFurrow: { offers: [`${PADDY}.strip`], text: [{ when: [did(`${PADDY}.water`)], says: ['Your strip lies along the furrow, as wide as a bed, with a little gate of its own at the end, no larger than a hand. The frog has moved in. He sits exactly in the bend, and looks as if he had had it made for him.'] }] } },
    newThings: [{
      id: 'cart', by: 'tu', name: 'The harvest cart', use: 'Help to load it', hidden: { until: [{ season: 'autumn' }] },
      text: [{ says: ['It is so high that the buffalo cannot be seen from behind. A child is sitting on top, to hold it down. Next to the wheel hangs a tally: one notch for each sheaf. There is one longer notch, for lunch.'] }, { when: [did(`${PADDY}.furrow`)], says: ['The top row is yours. One can tell it by the bend in it, where the frog was. They have laid it so that it shows. They will take it to Millrace like that, through the middle of the village, slowly.'] }],
    }],
    changed: [{ id: 'harvestCart', when: [{ season: 'autumn' }], model: 'goodsCartSacks', by: 'cart' }],
    tasks: [{
      id: `${PADDY}.water`, title: 'When rice has had enough', land: L, when: { hours: [5, 19], done: [`${PADDY}.furrow`] }, gives: { topic: `${PADDY}.rice` },
      asks: ['“She does the ploughing,” says Ploughman Tu, and scratches the buffalo between the horns. “The water I have to do myself.” He gives you a board as wide as two hands. It is the gate. It is the only one, and one goes round with it from field to field.'],
      parts: [
        { is: 'solve', says: '“From the ditch into the top field, and wait until it stands over your ankle. Then let it on into the second. And at the very bottom you have to open first, or old Fang will have it in his kitchen.”', right: ['bottom', 'top', 'ankle', 'second'], wrong: 'Somebody is shouting, a long way down. It is old Fang. He is standing on a chair.', turns: [{ id: 'top', label: 'Open the top field' }, { id: 'second', label: 'Open into the second' }, { id: 'ankle', label: 'Wait until it covers your ankle' }, { id: 'bottom', label: 'Open the ditch at the bottom' }] },
        { is: 'marks', nextDay: true, inOrder: true, says: '“Today you do not do anything,” says Tu. “Today you look.”', marks: [{ id: 'leaves', says: 'In the morning there is a drop at the tip of every leaf. “So it is drinking,” he says.' }, { id: 'mud', after: 20, says: 'At noon you put your hand in. It is as warm as soup on top, and cool at the wrist. “So it is comfortable.”' }, { id: 'crack', says: 'In the last field he has let the water off. It has cracks as fine as hair. You reach for the board. He holds you by the sleeve.' }] },
        { is: 'choose', nextDay: true, says: 'It is nine days to the harvest, and the ground is cracking. The buffalo looks at you. So does he.', options: [
          { id: 'dry', label: 'Leave it dry', says: '“And it hurts one,” says Ploughman Tu. “Every year.” He puts the board away under his arm. “It has to think that there is not going to be any more. Then it puts everything that it has into the grain.”' },
          { id: 'wet', label: 'Give it one more drink', says: 'He lets you. The next day the stalks are lying down, all together, like people after a feast. “It was kindly meant,” says Ploughman Tu. He props up the first one with a twig. “My father let me do it as well. One only does it once.”' },
        ] },
      ],
      end: '“Now you know as much as I do,” he says. “She has known it all along.” The buffalo breathes out. It moves your hat.',
    }, {
      id: `${PADDY}.strip`, title: 'Your strip of rice', land: L, again: true, when: { hours: [5, 19], done: [`${PADDY}.water`], every: { days: 3, on: 1 } }, gives: { skill: 'farming' },
      asks: ['A strip as wide as a bed runs along the furrow, and it is yours to see to. What grows on it goes to Millrace with the rest, and comes back to the village as supper. You have often had some of it.'],
      parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'weeds', says: 'Weeds look exactly like rice until you pull one out. Then it is quite obvious which it was.' }, { id: 'gate', says: 'You lift the little gate, and let it run until it stands over your ankle.' }, { id: 'frog', says: 'He is at home. He moves over by the breadth of one frog.' }], spoilt: { trodden: 'You have trodden in the row. It gets up again by itself, but it looks at you. Begin at the edge.' } }],
      end: 'It stands a little higher than Tu’s. He has seen it as well. He says that it is the light.',
      later: { ends: ['It has got to your knee. You had only turned your back.', 'There is a second frog. Nobody has asked you.', 'It rustles today, when you go along it. It did not do that last time.'] },
    }],
    topics: [{ id: `${PADDY}.rice`, place: PADDY, name: 'When rice has had enough water', says: 'Over the ankle while it grows, and none for the last nine days. It hurts to watch, and is right.' }],
    contests: [{
      id: `${PADDY}.ploughDay`, place: PADDY, name: 'The day of the straight furrow', on: { every: 15, day: 9 }, by: { skill: 'farming' },
      says: 'Every fifteenth day two villages meet at the long field, and draw one furrow each, and then everybody walks along them with their hands behind their backs. The stud lends buffalo to whoever has none. Nobody wins anything but the right to be asked about it.',
      turns: [
        { says: 'There are three to choose from at the rail. The black one is pawing the ground. The old cow is asleep. The third has seen a butterfly.', options: [{ id: 'black', label: 'The black one', by: 2, says: 'It is the quickest furrow of the day. It goes to Millrace.' }, { id: 'cow', label: 'The old cow', by: 14, says: 'She opens one eye, looks at the far bank, and shuts it again. She has got it.' }, { id: 'butterfly', label: 'The one with the butterfly', by: 4, says: 'She is charming. So is the furrow. It has a little of everything in it.' }] },
        { says: 'Half way over there is a wet place, as wide as a cart. Everybody before you has gone in up to the axle.', options: [{ id: 'fast', label: 'Go through it quickly', by: 0, says: 'You are through, and the plough is still in there.' }, { id: 'lift', label: 'Lift the share by a finger', by: 12, says: 'You carry it over, as one carries a sleeping child past a door. The line does not show it.' }, { id: 'round', label: 'Go round it', by: -4, says: 'It is a sensible decision. One can see it from the road.' }] },
        { says: 'The last yards. Somebody in the crowd calls out your name.', options: [{ id: 'look', label: 'Look up', by: -8, says: 'It was only Douzi. He is very sorry.' }, { id: 'stone', label: 'Look at the white stone', by: 14, says: 'You hear it, and like it, and go on looking at the stone until you are standing on it.' }] },
      ],
      rivals: [
        { name: 'Young Fang', strength: 15, says: 'It is his first time. His mother has ironed his shirt.' },
        { name: 'The baker of Millrace', strength: 35, says: 'He walks as if there were a tray on his head.' },
        { name: 'Two sisters from Dyke End', strength: 55, says: 'One leads and one steers, and they have not spoken to each other since the wet place.' },
        { name: 'Ploughman Tu', strength: 80, says: 'He says that he is only doing it to give her some exercise.' },
      ],
      gives: { skill: 'farming' },
      won: 'They walk along it, all of them, there and back. At the end stands old Fang, who has not said anything good since the kitchen. He puts his hat on the ground beside it, and looks along the brim. “Hm,” he says. People turn round.',
      placed: 'It is a good furrow. Next to it lies a better one. You stand between the two with your hands behind your back, and for the first time you can see what it is that they all look at.',
      last: 'It has a certain swing. The children run along it with their arms out. Tu says that it will give just as much rice as the others, only one will have to look for it.',
    }],
  },

  // ---- 20. Dyke End
  {
    id: DYKE,
    people: {
      duo: {
        works: [{ is: 'judge', eye: `${DYKE}.walk`, label: 'Walk the dyke with her', when: [did(`${DYKE}.height`)] }, { is: 'supply', house: `${DYKE}.shed`, label: 'Ask what the shed is short of', when: [did(`${DYKE}.patch`)] }],
        asks: [
          { id: 'locks', when: [knows(`${SLUICE}.locks`)], ask: 'Tell her that the gates lift with a finger', says: '“He has let you do the round,” says Aunt Duo. She has put down her keys, all of them. “He has never let me do the round. He says that it is slippery.” She takes up the keys again, and looks for one, and finds it. “We shall see,” she says, “who cooks the rice on the ninth.”' },
          { id: 'town', when: [chose(`${SLUICE}.gates`, 'town')], ask: 'Ask what the village says to the log', says: '“They have sent us boards,” she says. “The town. Good ones, for the shed. With no letter. We have put them up with the clean side in, so that they can see, if they come by, that we noticed.”' },
          { id: 'keep', when: [chose(`${SLUICE}.gates`, 'keep')], ask: 'Say nothing about a certain drawer', says: '“I have not asked,” says Aunt Duo. “My brother has not told me anything, and I have told him that I shall not mention it. There are twenty-two houses here that do not know it. We talk of nothing else.”' },
        ],
      },
      kang: {
        lines: [{ when: [chose(`${SLUICE}.second`, 'wheel'), did(`${DYKE}.kang`)], hours: [6, 12], says: 'I went over there. I put my finger in the names. The third one is deeper than the others. He always did press too hard.' }],
        asks: [{ id: 'names', when: [knows(`${LOW}.names`)], ask: 'Tell him the names of the eleven houses', says: 'You begin at the top of the street. At the fourth he says it with you, without a sound. At the ninth he is ahead of you. “His lips used to move,” says Old Kang. “In the evenings, when we sat here. I thought that he was praying.”' }],
      },
      bride: { asks: [{ id: 'sheets', when: [{ studied: `${CAMPHOR}.sketches` }], ask: 'Tell her where the wedding path went', says: '“To the street in the lake?” she says. “She walked home barefoot, that is all that we ever knew. Nobody said where home was.” She looks at her own feet. “All that way over grass,” says the grandmother. She is very much relieved. “I had always thought that it was gravel.”' }] },
    },
    things: {
      marks: { text: [{ when: [{ studied: `${L}:townWillowmere.dykeBook` }], says: ['A post, with a line for every year. You have read the book of the four wardens, and now you can see whose lines they are. One cut straight, one cut deep, and one always waited until the next day, to be fair to it.', 'Beside the high one there is only the bird. That was the third of them. He did not wish to write about it here either.'] }] },
    },
    newThings: [{
      id: 'newShelf', by: 'spade', name: 'What the shed is stocked with', use: 'Count what is there', hidden: { until: [{ supplied: `${DYKE}.shed`, of: 1 }] },
      text: [
        { says: ['Rope, reeds, boards, and a box with a lid. On the lid it says: “For the night.” They do not say which. It is stacked so that a child could find everything in the dark, and there is a child who has practised it.'] },
        { when: [{ supplied: `${DYKE}.shed`, of: 3 }], says: ['It is full up to the roof beam. On the wall there is a list of everything that is here, and at the bottom stands: “and whoever brings it”. The village has slept through three wet nights in a row. They tell each other so, rather uneasily.'] },
      ],
    }],
    changed: [{ id: 'fullShed', when: [{ supplied: `${DYKE}.shed`, of: 1 }], model: 'woodPile', by: 'newShelf' }],
    eyes: [{
      id: `${DYKE}.walk`, place: DYKE, name: 'What the dyke is telling you',
      says: 'You walk along the top and she walks along the foot, and wherever one of you stops the other one looks. “It does not break all at once,” says Aunt Duo. “It mentions it first. It is only that nobody likes to be the one who heard.”',
      answers: [{ id: 'leave', label: 'It is well. Go on.' }, { id: 'watch', label: 'Bring a chair, and watch it' }, { id: 'ring', label: 'Call the village: a ring of sods' }, { id: 'mole', label: 'A mole. Speak to him.' }],
      lots: [
        { id: 'clear', right: 'watch', says: 'At the foot there is a wet place, no larger than a plate. The water that stands in it is so clear that you can see each blade of grass.', why: 'Clear water has only passed through. It has taken nothing with it. But one stays, and sees that it does not change its mind.' },
        { id: 'brown', right: 'ring', says: 'A small spring is bubbling at the foot, as thick as a finger. It is building itself a little hill, all round, out of fine brown sand.', why: 'The hill is the dyke. It is coming out grain by grain.' },
        { id: 'dew', right: 'leave', says: 'The whole slope is wet, from top to bottom, and it glitters. So is the field. So are your shoes, and the dog.', why: 'That is dew. The dyke has not a monopoly of being wet in the morning.' },
        { id: 'heaps', right: 'mole', says: 'Three little heaps of loose earth in a row, quite fresh, and each a yard from the last. They go up the slope in a straight line, towards the lake.', why: 'He does not know what is on the other side. One has to tell him, and quickly.' },
        { id: 'crack', right: 'ring', says: 'Along the top runs a crack, as long as three people. On the land side the turf has sunk by a hand, and the grass on it is leaning outward.', why: 'It has begun to slide. When the top lets go of itself there is no time for a chair.' },
        { id: 'sheep', right: 'leave', says: 'A path has been trodden along the slope, bare and shining and as narrow as a hand. There are small black beans on it. The turf on both sides is as short as a carpet.', why: 'Sheep. They tread it firm. It is the best repair there is, and it says “baa”.' },
        { id: 'soft', right: 'watch', says: 'You put your heel down, and the ground gives a little, like bread. There is no water to be seen. When you take your foot away the print fills up slowly, and one can see to the bottom of it.', why: 'It is full, but it is holding what it has. The print was clear. Bring a chair, and something to eat.' },
        { id: 'swallow', right: 'mole', says: 'There is a hole near the top, as wide as two fingers, round, and with nothing in front of it. Your stick goes in up to the handle. It smells of worms.', why: 'Empty and dry, for now. When the lake gets up as far as that, it will have a door.' },
        { id: 'cloudy', right: 'ring', says: 'Yesterday it was clear, and somebody left a chair there. Today there is a milky thread in the water. On the chair lies a boy’s cap.', why: 'He has run to tell them. He was right. Clear that turns cloudy does not turn back.' },
      ],
      ranks: ['May walk along the top', 'Is asked which alder', 'Is given a key'],
      gives: [undefined, { topic: `${DYKE}.dyke` }],
    }],
    topics: [{ id: `${DYKE}.dyke`, place: DYKE, name: 'How a dyke says that it is tired', says: 'Clear water, bring a chair. Brown water, bring the village. And one does not stop the hole, one builds a ring round it.' }],
    supplies: [{
      id: `${DYKE}.shed`, place: DYKE, name: 'The shed for the night',
      says: '“It is always dry when one fills it,” says Aunt Duo, “and everybody has something better to do. That is how one knows that it is the right time.” She has got a list. It is the same one as her grandmother’s, with the prices crossed out.',
      wants: [
        { goods: [['twisted_rope', 5]], says: '“Rope. Five lengths. One for each of those who will not hold on to anything when I tell them to.”' },
        { goods: [['boat_plank', 4]], says: '“Four planks. One lays them down on the mud, and then one can run. Without them one can only mean to.”' },
        { goods: [['lake_reed', 14]], says: '“Reeds, fourteen bundles. They go under the sods. It has to have something to hold on to until the grass has grown.”' },
        { goods: [['spirit_wood', 8]], says: '“Stakes. You bring the wood, and Kang does the points. He has not said a word about it. He has just begun to sharpen things.”' },
        { goods: [['honey_cake', 5]], says: '“Something sweet, that keeps. At four in the morning nobody needs a plank. At four in the morning they need a cake.”' },
      ],
      ranks: ['Has been in the shed by day', 'Knows it in the dark', 'Is on the list'],
      thanks: ['She puts it where it belongs without looking. “There,” says Aunt Duo. “Now it need not rain.”', 'She lets you put it away yourself. She has shut the door behind you, and stands outside, listening. “Good,” she says through the wood. “You did not fall over the barrow.”', '“That was the last thing on the list,” she says. She reads it through again. She looks as if somebody had taken away the railing. “Well,” she says. “Then we begin at the top.”'],
    }],
  },

  // ---- 21. Millrace
  {
    id: MILL,
    people: {
      hao: {
        offers: [`${MILL}.hair`],
        works: [{ is: 'order', maker: `${MILL}.stones`, label: 'Bring him something to grind', when: [did(`${MILL}.start`)] }],
        lines: [{ when: [tier(`${MILL}.hair`, 3)], hours: [5, 20], says: 'He holds up two fingers. He looks at them. He puts up a third, by a hair. “THREE!” calls his wife from the house. She cannot have seen it. She says that she heard him smile.' }],
      },
      mrsHao: {
        offers: [`${MILL}.count`],
        asks: [{ id: 'sixth', when: [knows(`${MILL}.sixth`)], ask: 'Tell her why the silent wheel turns', says: '“The lake?” says Mrs Hao. And then, for as long as it takes to boil an egg, she says nothing at all. Miller Hao has looked up from his work. He has noticed that something has stopped. “Then his uncle was not mad,” she says. “He was only up early.”' }],
      },
    },
    things: {
      mill: { text: [{ when: [tier(`${MILL}.hair`, 1)], says: ['The river comes down in three jumps, and the wheel takes it: green, dripping, over, and under again. The water does it all. Inside you can hear the stones, and by now you can hear what they are saying. They would like a little more corn.'] }] },
      third: { text: [{ when: [did(`${MILL}.count`)], says: ['The whole mill hums. You lay your forehead against the beam and count, and it is what you thought: they go up by half a tone each time that the first mill’s wheel comes round. They have been keeping time with it for twelve years.', 'It is not that the third mill stands still. It has only been handed over.'] }] },
    },
    newThings: [{
      id: 'queue', by: 'mill', name: 'Carts, all the way up the hill', use: 'Find the end of it', hidden: { until: [did(`${MILL}.start`), { season: 'autumn' }], hint: 'The road down to the mill is as wide as four carts. One wonders what for. “You wait until the autumn,” says Mrs Hao.' }, offers: [`${MILL}.queue`],
      text: [
        { says: ['Horses, oxen, two men who are pulling theirs themselves, and a goat. They have hung lanterns on the shafts already. By the look of it they were here last year too, in the same order, and have not finished talking.'] },
        { when: [did(`${MILL}.queue`)], says: ['White ones in front, brown ones after them, the grey, and at the very end the pigs’ beans. Nobody has had to say anything. They have sorted themselves on the road. The man with the beans has a chair on his cart, and offers it to people.'] },
      ],
    }, {
      id: 'sacks', by: 'mill', name: 'The sacks by the chute', use: 'Look at the labels', hidden: { until: [did(`${MILL}.start`)] },
      text: [
        { says: ['One sack for each house that has brought something. There are no names on them. Each has been tied with that house’s knot, and Miller Hao can tell them by feeling. There is one with a bow. “That one is the baker’s,” says Mrs Hao. “He would.”'] },
        { when: [tier(`${MILL}.hair`, 2)], says: ['There is a small sack at the end, tied with a knot that you know, because it is the only one that you can do. He has weighed it, and has put a pinch in from his own. He has not told you. His wife has told you.'] },
      ],
    }],
    changed: [{ id: 'fullSacks', when: [did(`${MILL}.start`)], model: 'goodsCartSacks', by: 'sacks' }],
    tasks: [
      {
        id: `${MILL}.queue`, title: 'Everybody’s harvest at once', land: L, gives: { skill: 'cuisine' }, when: { hours: [5, 19], done: [`${MILL}.start`] },
        asks: ['The carts are standing up the hill and round the corner. Each of them was here first. “He has only the one stone for it,” says Mrs Hao, “and what goes through leaves something behind for the next one, and last year the baker had buckwheat in his wedding cake, and he said nothing, he only brought it round and stood there with it. You have got no cousin in the queue. You say who goes when.”'],
        parts: [
          { is: 'marks', says: 'Go along the carts, and put your hand in the sacks.', marks: [
            { id: 'cartRice', says: 'Rice, for cakes. It is so white that it makes your hand look dirty. The woman on the cart says that a speck in it is a speck in a marriage.' },
            { id: 'cartBarley', says: 'Barley. It is pale brown, and does not mind anything. The farmer does not, either. He has brought a chair.' },
            { id: 'cartBuckwheat', says: 'Buckwheat. It is grey, with black in it. It gets into everything, and stays there for a day.' },
            { id: 'cartBeans', says: 'Beans, for the pigs. They are damp. One smells them before one sees them. “My pigs are not particular,” he says, and he is quite hurt that nobody contradicts him.' },
          ] },
          { is: 'solve', says: 'Each leaves something of itself on the stone for the one after. So who goes first, and who goes last?', right: ['rice', 'barley', 'buckwheat', 'beans'], wrong: 'Miller Hao holds his hand under the chute, and holds it out to the next customer. They both look at it. “NO,” says Miller Hao, very kindly.', turns: [
            { id: 'beans', label: 'The beans' }, { id: 'rice', label: 'The rice' }, { id: 'buckwheat', label: 'The buckwheat' }, { id: 'barley', label: 'The barley' },
          ] },
        ],
        end: 'It is dark before the last one rolls away. The man with the beans has waited since morning. “It is quite right,” he says. “I should not like to be before anybody.” The other three have left him something on the cart: a cake, a chair, and a bag of buckwheat. He sits down on the chair, and eats the cake.',
      }, {
        id: `${MILL}.hair`, title: 'By a hair, and by another hair', land: L, again: true, when: { hours: [5, 19], done: [`${MILL}.start`] },
        asks: ['He has had the top stone off, and has gone over all the grooves with a small hammer. Now she runs again, and the stone has to come down. He holds up a hair. It is one of his own, and he has not got many. “As near as that,” says Mrs Hao, “and if they touch, get your head out of the way.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'hair1' }, { id: 'hair2', says: 'Out of the chute comes something that a horse would eat.' }, { id: 'hair3' }, { id: 'hair4', says: 'Now it is flour. It is honest, and rather brown.' }, { id: 'hair5' }, { id: 'hair6', says: 'It has gone quiet. It runs over your hand like water, and is warm.' }, { id: 'hair7', says: 'You blow on it, and there is none. It is in the air. It is on his eyebrows.' }], spoilt: { spark: 'A spark, and a smell like a struck match. He has pulled up the stone before you knew that he was standing there. He is not angry. He holds up the hair, and then two.' } }],
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'Feed for a horse', marks: 2 }, { name: 'Bread', marks: 4 }, { name: 'Noodles', marks: 6 }, { name: 'One and a half fingers', marks: 7, gives: { skill: 'cuisine' } }] },
        end: 'He takes some between finger and thumb, and shuts his eyes. Then he goes and fetches his wife, and holds out his hand to her, and she shuts hers. Nobody in that house has been so quiet since the wedding.',
      },
      {
        id: `${MILL}.count`, title: 'What the third mill keeps time to', land: L, when: { hours: [3, 8], done: [`${MILL}.bees`], unless: { chose: `${SLUICE}.mend`, as: 'mend', says: '“It has stopped,” says Mrs Hao. “The stopping. They hum straight through the sixth morning now, and that wheel on the shore has not gone round since. He goes and listens all the same.”' } }, gives: { topic: `${MILL}.sixth` },
        asks: ['“They get louder,” says Mrs Hao. “He does not hear it, he feels it, and he says that it is like a clock, and I said, what does a bee want with a clock? And every sixth day, before it is light, they stop altogether. He stood there with his forehead on the door and wept. I thought that somebody had died.”'],
        parts: [
          { is: 'marks', inOrder: true, says: 'Lay your hand on the beam, and count.', marks: [{ id: 'beam', says: 'Up by half a tone, and down again. Up, and down. It takes as long as a breath.' }, { id: 'firstWheel', says: 'You go down to the first mill. Its wheel comes round. Up in the third the humming goes up. So it is the wheel that they listen to, all day long, through the bank.' }, { id: 'race', says: 'Today it is the sixth day. You stand at the race, in the dark, and it gets lower. The whole river leans towards the lake, as if somebody had drawn a breath down there. The wheel slows down.' }] },
          { is: 'marks', nextDay: true, says: 'If the river runs out so fast on that one morning, it must go past somewhere. Follow it down to the shore.', marks: [{ id: 'silentWheel', says: 'The Miller’s Silent Wheel stands in the reeds, where there has never been any stream to turn it. It is wet up to the axle. Behind it a ditch, choked with leaves, runs straight down into the lake.' }, { id: 'ditch', says: 'It does not wait for water to come down. It waits for the lake to go away. Then the whole ditch runs out after it, and the wheel goes round. Backwards.' }] },
        ],
        end: '“So it does have water,” says Mrs Hao, “only when no decent person is looking.”',
      },
    ],
    topics: [{ id: `${MILL}.sixth`, place: MILL, name: 'What turns on the sixth morning', says: 'Once in six days, before light, the lake draws in a breath. The river runs out after it, the bees stop, and a wheel that has no stream goes round, backwards.' }],
    makers: [{
      id: `${MILL}.stones`, place: MILL, who: 'hao', name: 'Ground by Miller Hao',
      says: 'He puts his arm into your sack up to the elbow, and looks at the ceiling. “He says that it is good,” says Mrs Hao, “and he says, what is it to be? You must show him. No, larger. He cannot see it if you are shy.”',
      done: 'It is warm. He has tied it with your own knot. He lays his hand on it before he gives it to you, as one lays a hand on a child that is going out.',
      makes: [{ what: 'bait_dough', n: 1, uses: [['spirit_rice', 2], ['spirit_grass', 1]], hours: 3 }, { what: 'beast_feed', n: 1, uses: [['spirit_rice', 1], ['spirit_grass', 1]], hours: 3 }, { what: 'wine_yeast', n: 1, uses: [['spirit_rice', 1]], hours: 6 }, { what: 'flour', n: 4, uses: [['spirit_rice', 6]], hours: 3 }],
    }],
  },

  // ---- 22. Goosewater
  {
    id: GOOSE,
    people: {
      daughter: {
        works: [{ is: 'gift', likes: ['furn_waxCandle', 'beeswax', 'pale_honey'], says: 'She holds it up against the lamp over the door. “That is kind,” she says. She does not say of whom. It stands in the window the same evening.' }],
        lines: [
          { when: [chose(`${DROVER}.gate`, 'tell'), days('daughter', 2)], hours: [18, 24], says: 'I put a bowl out. In the morning it is clean, and it is standing upside down on the step, as he always put it. My husband says that it is the cat. We have not got a cat.' },
          { when: [chose(`${DROVER}.gate`, 'walk'), days('daughter', 2)], hours: [18, 24], says: 'He is out there still, isn’t he? On fine nights I hear the geese go by, and I think, well, he always did like it better out of doors. If you should walk that way, say that his soup is on the back of the stove.' },
        ],
        asks: [
          { id: 'stick', when: [bond('daughter', 2)], ask: 'Ask about the stick by the gate', says: '“He cut it on the day that I was born,” she says. “He notched it whenever I had grown. He leaned on it, so it got shorter, and I got taller, and one day we were the same. He was so proud. He said, now we need not measure any more.”' },
          { id: 'cart', when: [did(`${DROVER}.nights`)], ask: 'Tell her that he has a cart now', says: '“He rides?” she says. “My father?” She sits down on the wall. “I begged him,” she says. “For years. I told him, you have got the cart, it is standing in the barn.” She gets up, and goes to look in the barn, and comes back, and does not say anything about it.' },
        ],
      },
      quan: { serves: ['restaurant'], asks: [{ id: 'supper', ask: 'Ask what there is to eat', says: '“Goose eggs,” says Innkeeper Quan. “Goose egg with leek. Goose egg on rice. We do not do goose. We did it once, and nobody would come out of the kitchen.” He lowers his voice. “She was looking in at the window.”' }] },
      douzi: {
        offers: [`${GOOSE}.feathers`],
        lines: [{ when: [did(`${GOOSE}.feathers`), days('douzi', 3)], says: 'I have got a hundred and four of them now. They are in a pillow. The General sleeps on it. I had thought that it would be for me.' }],
      },
    },
    things: {
      white: { works: [{ is: 'care', beast: `${GOOSE}.white`, label: 'Go and sit with her', when: [did(`${DROVER}.sixtieth`)] }] },
      gate: { text: [
        { when: [chose(`${DROVER}.gate`, 'tell')], says: ['It falls shut behind you with a click. On the inside, at the height of an elbow, the worn place has been oiled. A stick is leaning there. It has notches all down one side, and after the last there is a good deal of stick with none.'] },
        { when: [chose(`${DROVER}.gate`, 'walk')], says: ['It falls shut behind you with a click. In the mud on the meadow side are the prints of geese, sixty of them, and one pair of boots, quite shallow. They come as far as the gate, and stop, and turn round. He has scraped his feet all the same.'] },
      ] },
    },
    newThings: [{
      id: 'cheeping', by: 'wall', name: 'A basket that cheeps', use: 'Lift the cloth', hidden: { until: [did(`${GOOSE}.feathers`), { season: 'spring' }], hint: 'A flat basket, with hay in it, and nobody at home. “That is for the spring,” says Douzi. “You will see. No. You had better not see.”' }, offers: [`${GOOSE}.goslings`],
      text: [
        { says: ['Six of them, yellow, and drying. They have only been out of the egg since breakfast. All six are looking up at you, and one can see that something has been decided.'] },
        { when: [did(`${GOOSE}.goslings`)], says: ['Six new ones. Douzi has hung a picture of the General over them, on the inside of the cloth. “So that it does not happen again,” he says. They look at it. Then they look at your boots.'] },
      ],
    }, {
      id: 'washing', by: 'wall', name: 'The washing place', use: 'Sit on the lowest step',
      text: [
        { says: ['Four flat stones in the river, and each family has had the same one for ever. The geese go through between them, in the middle, like people who have a right to be there. Everybody here knows everything by noon.'] },
        { when: [did(`${GOOSE}.evening`)], says: ['Four flat stones, and at the end a fifth, that was not there in the spring. It is a little wobbly. “We thought, if you are going to be here all the time,” says somebody with her sleeves up, and does not finish it.'] },
      ],
    }],
    changed: [
      { id: 'stickByGate', when: [chose(`${DROVER}.gate`, 'tell')], model: 'walkingSticks', by: 'gate' },
      { id: 'bowlOnStep', when: [chose(`${DROVER}.gate`, 'tell')], model: 'supperBowl', by: 'daughter' },
      { id: 'candleInWindow', when: [bond('daughter', 1)], model: 'lampStand', by: 'daughter' },
    ],
    tasks: [{
      id: `${GOOSE}.goslings`, title: 'They think that it is you', land: L, gives: { skill: 'beastTaming' }, when: { hours: [6, 18] },
      asks: ['There is a basket on the wall, with a cloth over it, and it cheeps. “Do not look in,” says Douzi. “Whoever they see first, that is their mother. My uncle looked in. He was a soldier. He could not go home until the autumn.” You have looked in. Six of them are looking back.'],
      parts: [
        { is: 'marks', inOrder: true, says: 'They have to learn the way to the water, and there is only one person who can show them.', marks: [
          { id: 'wall', says: 'You lift them down. You take a step. Behind you there are twelve feet. You stop, and there are still ten.' },
          { id: 'gate', says: 'One of them has seen a beetle, and it is the most important beetle in the world. You all wait.', after: 6 },
          { id: 'whiteOne', says: 'The General has come out to look at this. She looks at them. She looks at you. She walks along behind the last one, and says nothing, and nobody else is going to say anything either.', after: 5 },
          { id: 'lowestStep', says: 'The water. They stop. They look at it, and then at you. You see what they mean.' },
        ], spoilt: { lost: 'You were too quick. There are five. The sixth is standing in the middle of the road, and is telling everybody. You go back for her, and they all go back with you.' } },
        { is: 'choose', says: 'So somebody has to go in first.', options: [
          { id: 'in', label: 'Go in, with your boots on', says: 'It is as cold as you had thought. Behind you there are six small splashes. They swim round you in a ring, and go up and down, and think that you are doing it very well.' },
          { id: 'sit', label: 'Sit down on the step, and put a hand in', says: 'They walk down your arm. From the hand it is only a very little way, and then they are all in, and look surprised that it was so easy. One stays on your hand a little longer. She is the one with the beetle.' },
          { id: 'general', label: 'Look at the General', says: 'She goes past you into the water, as one goes past somebody who is holding a door. Six follow her. Then they turn round, in the middle, and look for you. You wave. It is only a very small pain.' },
        ] },
      ],
      end: '“I told you,” says Douzi. He gives you half his bread for them. “You must come by now and then. They forget one’s face, but they do not forget one’s boots.” All summer long, when you go through Goosewater, there are six geese walking behind you, and people make room.',
    }, {
      id: `${GOOSE}.feathers`, title: 'What they have dropped', land: L, again: true, when: { hours: [6, 18] }, gives: { skill: 'beastTaming' },
      asks: ['“One must not pull them out,” says Douzi. “One goes behind, and waits until they do not want them any more.” He has got a basket. “And if one of them looks round, then you were not picking anything up. You were tying your shoe.”'],
      parts: [{ is: 'marks', need: 5, holding: 'basket', marks: [{ id: 'bank' }, { id: 'willow', says: 'There is one in the willow, quite high up. Neither of you can explain that.' }, { id: 'step' }, { id: 'trough', says: 'The General has looked round. You tie your shoe.' }, { id: 'nettles', says: 'It is right in the middle of the nettles. They do that on purpose.' }, { id: 'gate' }, { id: 'puddle' }], spoilt: { hissed: 'Other Cloud has seen the basket. She has told the rest. You are both sitting on the wall with your feet up. When they have finished, begin again.' } }],
      end: 'He sorts them on the wall: for quills, for pillows, for no reason. The largest he holds up to his own arm, and looks along it, and flaps. “Not yet,” says Douzi.',
      later: { ends: ['There is a grey one among them. There is no grey goose. Douzi puts it with those for no reason, and looks up at the sky.', 'He lets you keep hold of the basket today. It is a promotion.', 'A good morning: nine, and one of them warm. Aunt had let him have it herself, he says. She had put it down in front of him, and gone away without looking.'] },
    }],
    beasts: [{
      id: `${GOOSE}.white`, place: GOOSE, name: 'The white goose', kind: 'goose', eats: ['spirit_rice', 'spirit_grass'], likes: 'spirit_rice',
      says: [
        { of: 0, says: 'She has got her neck out. She has not decided which hand.' },
        { of: 1, says: 'She bites you, but only by the sleeve, and holds on to it for a while, as one holds a place in a queue.' },
        { of: 2, says: 'She walks behind you as far as the corner. If you turn round she is looking at a wall.' },
        { of: 3, says: 'She has bitten a man who spoke to you too loudly. Innkeeper Quan says that he has never been so jealous in his life.' },
        { of: 4, says: 'On clear evenings she goes to the gate and stands there, and looks round for you. Then you both stand there. After an hour or so she says one word, over the meadow, and goes to bed.' },
      ],
      does: { feed: 'She takes it grain by grain, and looks at you after each, to let you know that she is counting.', groom: 'She does not need any help with that. You are permitted to hold the bowl of water.', sit: 'You sit down in the straw at a proper distance. The distance gets smaller. It was not you who moved.' },
    }],
  },
];
