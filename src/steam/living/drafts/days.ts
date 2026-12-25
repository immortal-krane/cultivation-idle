// DRAFTS: what the owner asked for on the days of drafts/events.ts (docs/world-plan/improve, the entries that are a day), laid beside
// what was there (living/list.ts, withDays): more to do, more people, and what a day leaves behind. He said yes to all of it on 25 December 2026,
// so nothing of the game may import this file (spots/gate.test.ts). It ships with the yes for its day (spots/list.ts, APPROVED_EVENTS).
//
// The contests of a day, and whatever a land's own writer made for one, are in spots/more/<land>.ts and not here.
import type { Mark, Task } from '../../tasks/types';
import type { MoreDay } from '../types';

const at = (id: string, says: string, more?: Partial<Mark>): Mark => ({ id, says, ...more });
/** Something for that day: it can always be done again, the next time that the day comes round. */
const task = (id: string, title: string, hours: [number, number], rest: Omit<Task, 'id' | 'title' | 'land' | 'again' | 'when'>, done?: string): Task => ({
  id, title, land: id.slice(0, id.indexOf(':')), again: true, when: { hours, ...(done && { done: [done] }) }, ...rest,
});

const REEDMOOR = 'blackwindMarsh:townReedmoor', ROPEWATER = 'venomJungle:ropewater';
const TENTS = 'southernWilds:tentsOfLongGrass';
const SCHOOL = 'thousandIsles:schoolOfNineSails', PEARLHAVEN = 'thousandIsles:townPearlhaven';
const CRANES = 'emberWastes:ashCraneRookery';
const DRIFTROW = 'leviathanCoast:driftrow', SHIP = 'leviathanCoast:shipOnTheHill', TIDEWATCH = 'leviathanCoast:townTidewatch';
const NINEWELLS = 'mirageSands:townNinewells', CELLAR = 'mirageSands:coolCellar';
const WARMWATER = 'frostpeak:townWarmwater', LANTERNS = 'soulValley:townLanternRest';
const DOU = 'kunlun:douIronWoolClan', WOOD = 'kunlun:woodThatLiesDown', RAMSTONE = 'kunlun:townRamstone';

export const DAYS: Record<string, MoreDay> = {
  // ---- Azure Cloud Foothills
  riddleStreet: {
    asks: [{ who: 'storyteller', id: 'riddleHint', ask: 'Ask him how one gets a riddle', says: 'Do not look for the thing. Look for the word in it that has no business there. In a story one hides that word. In a riddle it is standing in the middle of the road, waving, and people go round it.' }],
  },
  weighDay: {
    asks: [{ who: 'qiao', id: 'whoPays', ask: 'What do you do with a false weight?', says: 'I give it back, with a dent in it, on the top, where one puts one’s finger. I do not say a word. There are forty people on this market with a dent, and each of them thinks that nobody knows what it is.' }],
  },
  // ---- Blackwind Marsh
  reedmoorMarket: {
    people: [{ id: 'rootWife', by: 'oath', name: 'A woman with wet bundles', who: 'She has been in the marsh since midnight, up to here.', look: 'washerwoman', hours: [5, 12], offers: [`${REEDMOOR}.bundles`], lines: [
      { says: 'It is all fresh. That one is so fresh that you had better not turn your back on it.' },
      { says: 'You had the vine from me last time. No, do not tell me what it was for. I sell it, I go home, I sleep.', when: [{ met: 'rootWife', days: 1 }] },
    ] }],
    things: [{ id: 'tubOfCatch', by: 'oath', name: 'A tub with a lid on it', use: 'Lift the lid a little', text: [{ says: ['The lid says: TODAY’S CATCH. Under it are eels, a boot, and something that shuts the lid again from the inside.'] }] }],
    tasks: [task(`${REEDMOOR}.bundles`, 'Four bundles, all alike', [5, 12], {
      asks: ['“My boy tied these,” she says, “and he has a kind heart and no nose. Three of them are bloodvine. One is a thing that grows beside it, and wishes that it were. If you find it before a customer does, I shall not have to run after the customer.”'],
      parts: [{ is: 'guess', tries: 2, wrong: '“That is vine,” she says. “Smell your fingers. Now do not touch your eyes until the evening.”', among: [
        { id: 'first', label: 'The first bundle', tell: 'The first bundle drips clear. The others drip red.' },
        { id: 'second', label: 'The second bundle', tell: 'The stalks in the second bundle are round. In the others they have three edges.' },
        { id: 'third', label: 'The third bundle', tell: 'The flies sit on all of them except the third.' },
        { id: 'fourth', label: 'The fourth bundle', tell: 'The fourth bundle has turned round to the light since you came. The others have not troubled themselves.' },
      ] }],
      end: 'She throws it over her shoulder into the water, without looking, and there is a sound out there like somebody saying thank you. “It does that,” she says.',
    })],
    asks: [{ who: 'lei', id: 'marketRule', ask: 'What may one not sell here?', says: 'Names, children, and anything with a red moon on it. It is on the plank. A man came with a boatload of dreams, in jars, and I had to look it up. There was nothing about dreams. He sold two, and gave the money back for one.' }],
  },
  // ---- Venom Jungle
  newRope: {
    things: [{ id: 'landingBoards', by: 'bellPost', name: 'New boards for the landing', use: 'Take the end of one', offers: [`${ROPEWATER}.boards`], text: [{ says: ['While she stands still one can get at what is under her. The old boards of the landing are black, and bend, and one of them has a foot-shaped hole in it.'] }] }],
    tasks: [
      task(`${ROPEWATER}.boards`, 'A dry landing', [6, 18], {
        asks: ['“She is tied up until the evening!” shouts Lei Dashou, who is standing beside you. “It is the only day that I can see the landing! Three boards! The nails are in my mouth!” They are, too.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'plank', marks: [at('boardNear', 'The old one comes up with a sigh. Something underneath says “oh”, and swims away.'), at('boardMiddle', 'Pi Xiaoyu sits on the other end, so that it does not get away. She weighs as much as a cat.'), at('boardFar', 'You jump on it. It does not mind.', { after: 5 })], spoilt: { down: 'It has gone into the river, and it floats very well. That is a good sign. There are more.' } }],
        end: 'Lei Dashou walks up and down on it. She does it again in her heavy boots. “I have been wet up to the ankle for eleven years!” she tells the whole of the opposite bank.',
      }),
    ],
    people: [{ id: 'waiting', by: 'riverShrine', name: 'Somebody who has to get over', who: 'He has been told, and he is waiting all the same.', look: 'merchant', hours: [7, 18], lines: [
      { says: 'It is quite all right. I am in no hurry. I am only going to stand here where they can see me.' },
      { says: 'I came on the right day this time, and brought gloves. If one has to wait one might as well be shouted at with the others.', when: [{ met: 'waiting', days: 1 }] },
    ] }],
    leaves: [{ id: 'dryLanding', model: 'boardwalk', by: 'bellPost', when: [{ did: `${ROPEWATER}.boards` }] }],
  },
  // ---- Southern Wilds
  lampsBelow: {
    people: [{ id: 'visitorTree', by: 'garden', name: 'A family from the fifth tree', who: 'They are out visiting, and have brought their own chairs.', look: 'townswoman', hours: [18, 23], lines: [
      { says: 'We have lived one bridge away from them for thirty years. Tonight we knock. On other days we only wave, one would not like to be a nuisance.' },
      { says: 'It is you! Sit down. No, not there, that is the grandmother’s. She is out visiting us.', when: [{ met: 'visitorTree', days: 1 }] },
    ] }],
    things: [{ id: 'moonBowl', by: 'deck', name: 'A bowl of water on the rail', use: 'Look into it', seat: 'You sit down by the rail. The moon is in the bowl, and above it, and in the wet leaves, a great many times, and it is quite still.', text: [{ says: ['They put it out on this night for whoever does not like to look up. It has the moon in it, whole, and it shakes when somebody comes over the bridge.'] }] }],
    asks: [{ who: 'xiaodeng', id: 'moonCount', ask: 'Ask how many lamps there are tonight', says: 'Three hundred and nine up here, and one down there. On other nights the one down there is for Redcord. Tonight it is for me. We arranged it. I have never seen who it is.' }],
  },
  wrestlingDay: {
    people: [{ id: 'smithsBoy', by: 'pen', name: 'The smith’s boy', who: 'He is as wide as a gate, and very polite.', look: 'youthMale', hours: [10, 19], offers: [`${TENTS}.fall`], lines: [
      { says: 'I am sorry. That is, I have not done it yet. I like to say it before, afterwards people cannot hear so well.' },
      { says: 'You fall very well now. I have told my mother. She says that anybody whom I have taught to fall will not hold it against me later.', when: [{ did: `${TENTS}.fall` }] },
    ] }],
    tasks: [
      task(`${TENTS}.fall`, 'How to fall down', [10, 19], {
        asks: ['“First you learn to fall,” says the smith’s boy. “Then nothing can happen any more, and then you wrestle quite differently. Chin first, I mean, put it away. Then make your back round. Then hit the ground before it hits you. And breathe out. Everybody forgets that, and then they lie there like fish.”'],
        parts: [{ is: 'solve', right: ['chin', 'round', 'slap', 'breathe'], wrong: 'You see the sky. It is very large here. The smith’s boy looks into it, upside down, and is sorry.', turns: [
          { id: 'slap', label: 'Slap the ground with your arm' }, { id: 'breathe', label: 'Breathe out' }, { id: 'round', label: 'Make your back round' }, { id: 'chin', label: 'Tuck in your chin' },
        ] }],
        end: 'You go down, and roll, and are standing again, and do not know how. An old woman at the edge claps twice. “That is the best throw today,” she says, “and nobody has thrown you.”',
      }),
    ],
    leaves: [{ id: 'ringPole', model: 'marketPoleOchre', by: 'pen', when: [{ did: `${TENTS}.fall` }] }],
  },
  harbourDay: {
    people: [{ id: 'cartSailor', by: 'quay', name: 'A carter with a sail', who: 'She has rigged her cart, and it goes with the wind.', look: 'staffFemale', hours: [8, 14], serves: ['trade'], goods: ['steamed_spirit_rice', 'wolf_pelt', 'rabbit_fur'], lines: [
      { says: 'I only put the sail up so that the ox could have a morning off. Then I came over the rise, and there were flags, and a whole town on a wall, screaming. What is this place?' },
      { says: 'He has written me into the book. “Vessel, four wheels, one ox, resting.” I have never been written into anything.', when: [{ met: 'cartSailor', days: 1 }] },
    ] }],
  },
  // ---- Thousand Isles
  launchDay: {
    people: [{ id: 'returned', by: 'mooring', name: 'The crew of the last one', who: 'They have sailed back in for it, and are being unbearable about her.', look: 'fisherman', hours: [8, 18], lines: [
      { says: 'That is ours, out there. She was launched from here. She pulls a little to the left, and we would not have her any other way.' },
      { says: 'You stood by when she went in. We have told people about that. It gets better every time. You had a drum, in the last one.', when: [{ met: 'returned', days: 1 }] },
    ] }],
    asks: [{ who: 'gong', id: 'howMany', ask: 'How many have you launched?', says: 'You had better ask Clerk She. I know of each of them, but I do not count them, for then I should have to count how many come in again. This one is called whatever it says on the paper. I call her Middling, until I have seen her in a swell.' }],
  },
  classRace: {
    people: [{ id: 'oldPupil', by: 'charts', name: 'A captain with grey in his beard', who: 'He was a pupil here, and lost, and comes back every year.', look: 'porter', hours: [9, 17], lines: [
      { says: 'I have rounded the outer isles in winter. I have been chased by things that I shall not describe to you. And I have never once been in front of Old Master Bo.' },
      { says: 'Last year I was in front of him! He had let me. I noticed it afterwards. He was eating a pear.', when: [{ met: 'oldPupil', days: 1 }] },
    ] }],
    things: [{ id: 'spareOar', by: 'deck', name: 'The bench behind Little Tou', use: 'Sit down and take the oar', offers: [`${SCHOOL}.current`], text: [{ says: ['The pupils’ boat has twelve benches, and eleven pupils. The twelfth has eaten something in a dare.'] }] }],
    tasks: [task(`${SCHOOL}.current`, 'Where the current is', [9, 17], {
      asks: ['“The masters know where the current is,” whispers Little Tou, over his shoulder. “They will not tell us. Xun says that they need not, it can be seen. She says that it is different every time. She will not say more, because then they would hear.”'],
      parts: [
        { is: 'guess', tries: 2, says: 'Where do you steer?', wrong: 'The masters go by. Old Master Bo lifts his hat to you. You have the feeling that you are rowing uphill.', among: [
          { id: 'rocks', label: 'Close in, by the rocks', tell: 'By the rocks all the weed is lying in one direction, like combed hair, and it is the direction that you want to go in.' },
          { id: 'middle', label: 'Down the middle', tell: 'In the middle there is a strip of water without a ripple on it, and a feather comes along it faster than anybody could row.' },
          { id: 'outside', label: 'Outside, past the last post', tell: 'Outside, the gulls are sitting on the water. They have all just gone past the post, and none of them has moved a foot.' },
        ] },
        { is: 'marks', inOrder: true, says: 'Now you are in it. Keep her in it.', holding: 'oar', within: 75, marks: [at('post', 'Tou has stopped counting aloud. He is only breathing.'), at('turn', 'Round the buoy. The oars on one side are in the air, and somebody shouts “EAT!”, and nobody knows why it helps.'), at('line', 'You do not look to the side. It is quite quiet on the side.')], spoilt: { down: 'You have caught a crab, and it was a large one. Everybody sits in everybody’s lap. Once more from the start.' } },
      ],
      end: 'Both boats touch the jetty, and it is one bump. Nobody can say whose. Cook Bing decides it by whom she serves first, and she takes her time, and then she sets down the bowl in front of Little Tou.',
    })],
    leaves: [{ id: 'noseBanner', model: 'bannerBlue', by: 'charts', when: [{ did: `${SCHOOL}.current` }] }],
  },
  pearlMorning: {
    people: [{ id: 'pearlBuyer', by: 'quay', name: 'A buyer from Deepmoor', who: 'She has nine pearls in her hand, and is counting them again.', look: 'scholar', hours: [8, 13], offers: [`${PEARLHAVEN}.cloth`], lines: [
      { says: 'The grading I leave to Fu. He has the cloth, and the face for it. I only buy, and carry it home, and that is where it goes wrong.' },
      { says: 'I went home with only one last time. I have it here. I am not selling it. That is bad business, and I am very happy.', when: [{ met: 'pearlBuyer', days: 1 }] },
    ] }],
    tasks: [
      task(`${PEARLHAVEN}.cloth`, 'It has rolled off', [8, 13], {
        asks: ['“Nobody move,” says the buyer. The whole quay stands still, just as it was, like geese in a frost. “There were ten. It is a round one, and that is the misfortune. The crooked ones stay where they are.” She looks at the planks. “It went that way. They all go that way. The quay slopes.”'],
        parts: [
          { is: 'marks', need: 3, says: 'Look where a round thing would go.', marks: [
            at('rolledPlank', 'Between two planks something shines. It is a fish scale. It has been taken for a pearl before, and looks used to it.'),
            at('rolledMat', 'Under the mat it is dry, and there are four buttons, and a child’s tooth. Those are from the last time.'),
            at('rolledBucket', 'Behind the bucket sits a crab, and it has got hold of something. It is a cherry stone. It is not going to discuss it.'),
            at('rolledRope', 'A coil of rope is a kind of nest. You put in your hand, and there is an egg in it, and somebody screams at you from the roof.'),
          ] },
          { is: 'marks', says: '“Then further down,” says the buyer. The planks slope towards the sun, and at the lowest point of the quay somebody is lying in it.', marks: [at('rolledCat', 'It is the cat. She is lying very still, and has an air of hatching something.')] },
        ],
        end: 'The cat gets up, because she had been meaning to. “Ten,” says the buyer, and the whole quay breathes out. She pays the cat, in fish. “That is the fourth time,” she says. “I believe that she waits for me.”',
      }),
    ],
    asks: [{ who: 'kids', id: 'oddShell', ask: 'What is the oddest thing you ever found?', says: 'A smaller one! And in that one there was a smaller one! And in that one there was a letter, and it was wet, and it said “no”.' }],
  },
  // ---- Ember Wastes
  contestDay: {
    people: [{ id: 'lastYear', by: 'failed', name: 'The winner of the last time', who: 'She has come to watch, and cannot.', look: 'discipleFemale', hours: [8, 18], lines: [
      { says: 'I am only watching. I am quite calm. Number seven is too hot. NUMBER SEVEN. I did not say anything.' },
      { says: 'Do you know what one wins? One is allowed to go home early. I went and stood outside for an hour, and then I came in again to see how the others were.', when: [{ met: 'lastYear', days: 1 }] },
    ] }],
    asks: [{ who: 'ku', id: 'byWhat', ask: 'What do you judge a pill by?', says: 'Whether it does what it says. Then what it says besides. A pill for the lungs that is sorry for itself, nobody wants that in their chest. The herbs are half of it, the fire is a third, and the rest is whether you were thinking of the pill or of the prize.' }],
  },
  leavingMorning: {
    people: [{ id: 'fromAway', by: 'book', name: 'A woman with a feather in her hat', who: 'She has come from Kunlun, on foot, and will be too late at the other end.', look: 'townswoman', hours: [3, 8], lines: [
      { says: 'I have seen them arrive for thirty years. They come down on our lake like a grey cloth. I thought that I should like to see for once what they look like when they are not tired.' },
      { says: 'I was at the lake for it this time. There was one with a black foot. I said to it: I know where you come from. It was not at all impressed.', when: [{ met: 'fromAway', days: 1 }] },
    ] }],
    things: [{ id: 'flatRock', by: 'hide', name: 'A flat rock with room on it', use: 'Look for somewhere to see from', offers: [`${CRANES}.standing`], seat: 'You lie down on the rock with your hands under your head. The sky is grey, and then it is a lighter grey. Nobody on the whole hill says anything.', text: [{ says: ['There are coats on it, and a pot of tea in a jacket of straw, and people who have moved together. One can see the nests, black against the ash, and in each of them somebody standing up.'] }] }],
    tasks: [task(`${CRANES}.standing`, 'From where one sees it', [3, 8], {
      asks: ['“There are three good places,” whispers Lin Que. “From the hide you see one of them. From the ridge you see all of them. And from below you see nothing, but you are under it.” She thinks. “Go and stand in each of them. Then you will know which one you want to be in when it happens.”'],
      parts: [{ is: 'marks', marks: [at('hide', 'Through the hole you see one nest, and one crane. It is shaking out its left wing, over and over, like somebody looking for their keys.'), at('ridge', 'From here it is a whole hillside of them, and they are all facing the same way. You had not noticed that they were.'), at('below', 'You look up. There is ash coming down, very fine. Over you, on the edge, forty pairs of feet.')] }],
      end: 'You go and stand where you have decided to stand. It does not take long. Afterwards there is only the sound, for about as long as you can hold your breath, and then one feather, which cannot make up its mind where to land.',
    })],
    says: [{ who: 'que', hours: [8, 19], says: 'Now I count the nests. There is nobody in them, but they are there. Then I go home, and my mother has made pancakes, and she does not ask. On the next day I clean out the hide, and find out how much I ate in there.' }],
  },
  firstLeaf: {
    people: [{ id: 'teaClerk', by: 'loft', name: 'A clerk who has come for the tribute', who: 'He is to take back one pound, and there are four ounces.', look: 'scholar', hours: [6, 16], lines: [
      { says: 'They say that it is not much. I say that it is on my paper. They say, very kindly, that it is a lovely paper.' },
      { says: 'I took back the four ounces, and a drawing of the hill. I was not beaten. I was asked where it hangs.', when: [{ met: 'teaClerk', days: 1 }] },
    ] }],
  },
  // ---- Leviathan Coast
  frameDay: {
    people: [{ id: 'newPair', by: 'boards', name: 'Two people with one bed', who: 'It is their house. They are sitting on the bed, on the beach.', look: 'youthFemale', hours: [7, 17], lines: [
      { says: 'We came in on her, you know. She went down under us. And now she is going to be the kitchen. He says that this is a bad omen. I say, she got us as far as here.' },
      { says: 'You held up our roof! Come in. That is where you stood. We have hung a hook there, nobody else may use it.', when: [{ did: `${DRIFTROW}.raise` }, { met: 'newPair', days: 1 }] },
    ] }],
    things: [{ id: 'timberHeap', by: 'boards', name: 'A ship, in a heap', use: 'Sort out what is what', offers: [`${DRIFTROW}.stages`], text: [{ says: ['Two carts have brought it up from the tide line. There are ribs, and planks, and a hatch, and half of a name. The other half was a gate already.'] }] }],
    tasks: [task(`${DRIFTROW}.stages`, 'What goes up first', [7, 12], {
      asks: ['“Everybody brings me the door,” says Zhou. “It is the easy one to carry. And then I stand there with a door. Four posts. Then the one long one on top that holds them together. Then the ribs, then the skin. The door comes last, when there is an inside for it to shut.”'],
      parts: [{ is: 'solve', right: ['posts', 'ridge', 'ribs', 'planks', 'door'], wrong: 'It leans. It thinks about it. Then it lies down again, plank by plank, quite gently, and Zhou looks at the sea.', turns: [
        { id: 'door', label: 'The door' }, { id: 'planks', label: 'The planks' }, { id: 'ridge', label: 'The long one on top' }, { id: 'posts', label: 'The four posts' }, { id: 'ribs', label: 'The ribs' },
      ] }],
      end: 'It lies there in its right order, along the beach, like a fish that has been very well eaten. “Now we could build it,” says Zhou, and looks at you, and then at the sun, and spits in his hands.',
    })],
    asks: [{ who: 'haitang', id: 'houseName', ask: 'What will the house be called?', says: 'Whatever is on the board. It says “ATIENCE”. We never found the P. They wanted to leave it off, and I have told them that one cannot go through life without the beginning of patience. Pi is painting one.' }],
    leaves: [{ id: 'houseLamp', model: 'hangLanternCream', by: 'boards', when: [{ did: `${DRIFTROW}.raise` }] }],
  },
  crewAboard: {
    people: [
      { id: 'shipsCook', by: 'beans', name: 'The one who was the cook', who: 'She has a restaurant now, and is peeling onions on the hatch.', look: 'townswoman', hours: [9, 16], lines: [
        { says: 'Nine kitchens I have had since. In none of them did the pots swing. I had to learn cooking all over again.' },
        { says: 'He has eaten his beans by himself all year, and he says that they were very good. They were not. I know those beans. Pass me that knife.', when: [{ met: 'shipsCook', days: 1 }] },
      ], asks: [
        { id: 'thatNight', ask: 'Ask her how the ship got up here', says: 'There was a wave, and there was a hill. In between it was dark. Everybody here will tell you that he was the one who shouted “hold on”. I only know who shouted “mind the soup”. That was me.' },
        { id: 'whoStayed', ask: 'Why did the others go down?', says: 'We were hungry. We asked him to come, and he said that he had the watch. We thought, he will come tomorrow. One of us has gone up every new year since, to see whether it is tomorrow. After some years we all came. One does not say so to him. One asks permission to come aboard.', when: [{ met: 'shipsCook', days: 1 }] },
      ] },
      { id: 'cabinBoy', by: 'log', name: 'The one who was the ship’s boy', who: 'He is forty, and has a beard, and has been told to wash behind his ears.', look: 'porter', hours: [9, 16], lines: [
        { says: 'I have a wife, and three boats, and eleven people who do as I tell them. I have been here for an hour, and I have been up the mast twice.' },
        { says: 'He asked me whether I had grown. I said, no, Captain. He measured me on the door all the same. Look, there I am.', when: [{ met: 'cabinBoy', days: 1 }] },
      ] },
    ],
    things: [{ id: 'watchBill', by: 'log', name: 'The watch bill, on its nail', use: 'See where you are down', offers: [`${SHIP}.allHands`], text: [
      { says: ['It is twenty-six years old, and there are twenty-two names on it. Some have been gone over with ink again and again, so that they do not fade. Behind four of them there is a small bean flower, pressed flat.'] },
      { says: ['Under the twenty-two there is a line, and under the line, in the captain’s square hand: “And one more, who knows where things are.”'], when: [{ did: `${SHIP}.allHands` }] },
    ] }],
    tasks: [task(`${SHIP}.allHands`, 'All hands', [9, 16], {
      asks: ['“ALL HANDS!” Captain Lu has put on his coat. Everybody runs, and everybody knows where to, except you. “Follow him!” he shouts, and points at a man with a stick. “He was slow then too! The lead, the pumps, the lamp! And do not run on my deck!”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'line', marks: [at('lead', 'The old bosun lets the lead down over the side, and it lands in the beans. “By the mark, nothing!” he sings out. He has a fine voice.'), at('pumps', 'Four people pump. Nothing comes. They pump until the captain is satisfied, and he takes his time about it.', { after: 8 }), at('lamp', 'The ship’s boy goes up with the lamp in his teeth. It is broad daylight. Everybody watches until he is down again.', { after: 6 }), at('rail', 'And then you all stand along the rail, in a row, and look out to where the sea is.', { after: 4 })], spoilt: { down: 'You have dropped the line on the deck. Twenty people breathe in. The captain waits until you have coiled it.' } }],
      end: '“All’s well,” says the captain. It is so quiet that one can hear the bean leaves. Then he says it again, not so loudly, along the row, to each of them. “All’s well. All’s well. You want a haircut. All’s well.”',
    })],
  },
  fishMorning: {
    people: [{ id: 'eastBoat', by: 'pier', name: 'A trader off a strange boat', who: 'Nobody here has seen his kind of knot before.', look: 'merchant', hours: [4, 11], serves: ['trade'], goods: ['stream_minnow', 'willow_perch', 'spider_silk'], lines: [
      { says: 'I sell small fish to people who catch big ones. They laugh. And then they buy them, because a cat does not want a whole shark.' },
      { says: 'They have shown me their knot, and I have shown them mine. We have now got one between us that nobody can undo. It is holding my boat.', when: [{ met: 'eastBoat', days: 1 }] },
    ] }],
    things: [{ id: 'fourBoxes', by: 'pier', name: 'Four boxes, a little apart', use: 'Look them in the eye', offers: [`${TIDEWATCH}.fresh`], text: [
      { says: ['They stand at the end of the long table, and the sellers stand behind them with folded arms. Three of the sellers look at you. The fourth looks at the sky, and says that it will stay fine.'] },
      { says: ['Next to the four boxes there is a fifth now, a small one, with a cushion in it and a saucer. In it sits the crab. There is a card: NOT FOR SALE. ASK HIM.'], when: [{ did: `${TIDEWATCH}.fresh` }] },
    ] }],
    tasks: [task(`${TIDEWATCH}.fresh`, 'Three from tonight, one from washing day', [4, 11], {
      asks: ['“They all say ‘fresh’,” says Cook Barnacle. “I have forty people for breakfast. Three of these boxes were swimming when I went to bed. The fourth had been round the harbour a good deal before that. Do not ask the seller. He has got an honest face. It is that which makes me anxious.”'],
      parts: [{ is: 'guess', tries: 2, says: 'Which is the old box?', wrong: 'It gives you a slap with its tail. That is an answer.', among: [
        { id: 'silver', label: 'The silver ones', tell: 'The eyes of the silver ones have gone flat, like buttons. The others are still surprised.' },
        { id: 'red', label: 'The red ones', tell: 'The red ones are lying in new ice, and the ice is dry.' },
        { id: 'flat', label: 'The flat ones', tell: 'You press a flat one with your finger, and take away the finger, and the dent stays to see what you will do next.' },
        { id: 'striped', label: 'The striped ones', tell: 'The gulls are sitting round three of the boxes. Not one of them is looking at the striped ones.' },
      ] }],
      end: '“HA,” says Cook Barnacle. She buys the three, and the fourth as well, for a quarter, for the crabs. “I do not want him to go home with it,” she says. “He has got children.”',
    })],
  },
  // ---- Mirage Sands
  newYearTent: {
    people: [{ id: 'saltCousin', by: 'pole', name: 'A cousin from Saltferry', who: 'He has brought a block of salt with a ribbon on it.', look: 'merchant', hours: [8, 12], lines: [
      { says: 'We bring salt, the Palmgate cousins bring dates, and the diggers bring something very old that is still wet. Nobody has ever said, let us bring something else.' },
      { says: 'I brought dates this year. You should have heard it. They passed them from hand to hand. Grandmother Whether is still considering it.', when: [{ met: 'saltCousin', days: 1 }] },
    ] }],
  },
  shadowNight: {
    people: [{ id: 'fromTheDune', by: 'sundial', name: 'A caravan’s cook, on a cushion', who: 'She has been to all the places in it.', look: 'oldWoman', hours: [18, 23], lines: [
      { says: 'He does the bell on the dune with a spoon. It is much better than the real one. The real one only rings if somebody has been running.' },
      { says: 'He has put me in it. I am the one with the ladle, in the fourth well. I have three words. I have told him that I should like a fourth.', when: [{ met: 'fromTheDune', days: 1 }] },
    ] }],
    things: [{ id: 'flatPeople', by: 'sundial', name: 'A box of flat people', use: 'Look for the next one', offers: [`${NINEWELLS}.figures`], text: [
      { says: ['Leather, scraped so thin that the lamp comes through it. They are lying one upon another: camels, wells, a king without a face, a fox with rather a lot of tail.'] },
      { says: ['Somebody has cut a new one. It has your boots. It lies next to the fox, on top, where one can find it quickly.'], when: [{ did: `${NINEWELLS}.figures` }] },
    ] }],
    tasks: [task(`${NINEWELLS}.figures`, 'Who comes on next', [18, 23], {
      asks: ['“I need another pair of eyes,” says Shadow Man Bi out of the corner of his mouth. “I say the line, and you hand me what is in it. I do not say its name, you understand, that would spoil it for the ones in front. They all know this country. If you have been about in it you will know too.”'],
      parts: [{ is: 'guess', tries: 2, says: 'What do you put into his hand?', wrong: 'He holds it up without looking. On the cloth a well is talking to a camel about its feet. The front row is delighted. It is not what he wanted.', among: [
        { id: 'bell', label: 'A bell on a post', tell: 'He says: “And she ran as the whole hill ran under her, and she could not see it, and then she hit it with her head.”' },
        { id: 'chimneys', label: 'Six stumps of brick', tell: 'He says: “And there were six of them, standing in the sand, as high as her waist, and out of one of them came a smell of lamp oil.”' },
        { id: 'kiln', label: 'A kiln with chains round it', tell: 'He says: “And three watchmen sat round it, and whatever was in there knocked, nine times, and they knocked back.”' },
        { id: 'awning', label: 'A red awning', tell: 'He says: “And under it sat three old women, and the first said, here, and the second said, not yet.”' },
        { id: 'palms', label: 'Palms, and a pool', tell: 'He says: “And it was an hour’s walk, as it had been an hour ago, and she sat down, and laughed, and turned round.”' },
      ] }],
      end: 'It goes up onto the cloth, and in the dark forty people say “ah”, since that is where they were last week. “You see?” says Bi. “It need not be good. It has only got to be where they were.”',
    })],
  },
  chessDay: {
    people: [{ id: 'girlPlayer', by: 'icewell', name: 'A girl with a slate', who: 'She is eleven, and has lost to Madam Dong forty-one times, and written it all down.', look: 'childGirl', hours: [10, 17], offers: [`${CELLAR}.greedy`], lines: [
      { says: 'He on the left takes everything. The one in the corner never takes anything. She takes what you did not know that you had. You should play them in that order.' },
      { says: 'Forty-two. But it took her longer! She had to put down her cup.', when: [{ met: 'girlPlayer', days: 1 }] },
      { says: 'You did them both, and in the right order. Now you may sit down with the six. She plays as if she were humming. Do not listen to it. I listened to it.', when: [{ did: `${CELLAR}.careful` }] },
    ] }],
    things: [
      { id: 'cornerBoard', by: 'board', name: 'The board in the corner', use: 'Sit down across from him', offers: [`${CELLAR}.careful`], after: [{ did: `${CELLAR}.greedy` }], text: [{ says: ['He has built a wall out of everything that he has, and sits behind it. He has been drinking the same tea since breakfast. “Take your time,” he says, and one can hear that he means weeks.'] }] },
    ],
    tasks: [
      task(`${CELLAR}.greedy`, 'He takes everything', [10, 17], {
        asks: ['He is a big, cheerful man, and his wagon stands in front of his general, and as long as it stands there nothing can happen to him. But he has never in his life left anything lying. “A soldier is not enough for him,” the girl breathes in your ear. “He takes it, and comes back. Give him something small, then something big, further off. And then look at what is standing open.”'],
        parts: [{ is: 'solve', right: ['soldier', 'horse', 'cannon', 'wagon'], wrong: 'His wagon is home again before you are. “Oh, is that check?” he says. “How nice.”', turns: [
          { id: 'wagon', label: 'Your wagon down the open line' }, { id: 'soldier', label: 'Leave him the soldier' }, { id: 'cannon', label: 'Your cannon across his way home' }, { id: 'horse', label: 'Leave him the horse, on the far side' },
        ] }],
        end: 'He looks at the board, and then at the heap of your pieces in front of him. “But I have got nearly everything,” he says. He really cannot understand it. He buys you a soup.',
      }),
      task(`${CELLAR}.careful`, 'He takes nothing', [10, 17], {
        asks: ['The man in the corner takes nothing. If you threaten him he moves a guard. He has two guards and two elephants, and as long as each has another behind it there is no getting in. “He only ever answers what he can see,” says the girl. “So show him something on the left. And when he has gone there, do nothing, once. He cannot bear that. He will do something. And then go in on the right.”'],
        parts: [{ is: 'solve', right: ['left', 'nothing', 'right', 'horse'], wrong: 'He moves a guard. He drinks some tea. It is all exactly as it was, but it is later.', turns: [
          { id: 'horse', label: 'The horse over his elephant' }, { id: 'right', label: 'Your cannon across to the right' }, { id: 'nothing', label: 'A soldier one step, which means nothing' }, { id: 'left', label: 'Threaten him on the left' },
        ] }],
        end: 'He studies it for so long that Old Ji takes his bowl away and brings it back warm. “I ought not to have moved,” he says at last. “I knew it. One ought never to move.” He shakes your hand, carefully.',
      }, `${CELLAR}.greedy`),
    ],
    leaves: [{ id: 'chessSlate', model: 'noticeBoard', by: 'board', when: [{ did: `${CELLAR}.careful` }] }],
  },
  // ---- Frostpeak
  scrubDay: {
    people: [{ id: 'herbSeller', by: 'pool', name: 'A woman with sacks of needles', who: 'She does the medicine pool, when the water is back.', look: 'oldWoman', hours: [10, 19], offers: [`${WARMWATER}.herbs`], lines: [
      { says: 'He does the stone, and I do the brown pool. We do not talk about whose work it is that people come for.' },
      { says: 'They stayed in until they looked like walnuts. Two of them have proposed to each other. It was the ginger.', when: [{ did: `${WARMWATER}.herbs` }] },
    ] }],
    tasks: [
      task(`${WARMWATER}.herbs`, 'The first brew', [13, 19], {
        asks: ['“All the rest of the year people throw in what they have got,” says the woman with the sacks. “Today it is done properly, once, so that the stone remembers. The roots go in first, they have to be talked into it. Then the needles, when it steams. Then the peel. And the flowers when I say, and I say it when everybody has already got one foot in.”'],
        parts: [{ is: 'solve', right: ['roots', 'needles', 'peel', 'flowers'], wrong: 'It has gone brown, and smells like a stable in which somebody has been unhappy. “That was the cheap sack,” she says. “I had been expecting it.”', turns: [
          { id: 'flowers', label: 'The snow chrysanthemums' }, { id: 'peel', label: 'The dried peel' }, { id: 'roots', label: 'The ginger roots' }, { id: 'needles', label: 'The pine needles' },
        ] }],
        end: 'You are let in first, since it was you. It comes up to your chin. It smells of a wood, and of a kitchen, and somebody a long way off is saying “ooh”, and after a while you notice that it is you.',
      }),
    ],
    leaves: [{ id: 'herbBaskets', model: 'goodsBaskets', by: 'pool', when: [{ did: `${WARMWATER}.herbs` }] }],
  },
  // ---- Soul Valley
  lanternRest: {
    people: [{ id: 'unasked', by: 'lanterns', name: 'A guest who has not been given a room', who: 'She stands just outside the light, and has a very old-fashioned umbrella.', look: 'oldWoman', hours: [19, 23], offers: [`${LANTERNS}.oldGuest`], lines: [
      { says: 'I stayed here once. The food was good. One had to share. I was only passing, and I saw that it was so bright.' },
      { says: 'It is a very good lamp. A little to the left, it was always a little to the left. You see, I can find it now from right up there.', when: [{ did: `${LANTERNS}.oldGuest` }] },
    ] }],
    tasks: [
      task(`${LANTERNS}.oldGuest`, 'Which one is hers', [19, 23], {
        asks: ['“There should be one for me,” says the guest with the umbrella. “It is all such a long time ago. I cannot read them from here, and I do not like to come any nearer. They all look so new.”'],
        parts: [{ is: 'guess', tries: 2, says: 'Under which lantern has it been waiting?', wrong: '“No,” she says, “that was a gentleman. He used to hum.”', among: [
          { id: 'umbrella', label: 'The one that drips', tell: 'It has not rained for days. Under one lantern the ground is wet, in a neat ring, as wide as an umbrella.' },
          { id: 'cold', label: 'The one with frost on it', tell: 'All the paper is warm. On one lantern there is a little frost, and in the frost is a thumb.' },
          { id: 'still', label: 'The one that hangs still', tell: 'There is a wind, and the lanterns swing in it, all but one. That one hangs quite still, as if somebody were holding it to see better.' },
          { id: 'low', label: 'The one that hangs low', tell: 'One of them hangs lower than the others, at the height at which one would hold it out to a person who is short of sight.' },
        ] }],
        end: '“Oh,” she says. “They have written it with the right mark. Nobody ever gets that right.” When you look round for her there is only the road. The lantern swings a little, like a door when somebody has just gone in.',
      }),
    ],
    asks: [{ who: 'an', id: 'uncounted', ask: 'Do you ever have one lamp too many?', says: 'Every year. I count them out of the tub, and I count them on the wall, and there are always two or three that I did not hang. I leave them. If somebody has brought their own, one does not ask for the bill.' }],
  },
  // ---- Kunlun
  firstShearing: {
    people: [{ id: 'wife', by: 'vat', name: 'Somebody who has married in', who: 'She has been here for a year, and has been given a brush.', look: 'youthFemale', hours: [6, 18], lines: [
      { says: 'The aunts have each told me what the other one likes. I have written it down. It is the same list.' },
      { says: 'They let me sort now. They sat down on either side of me and looked on. Aunt Jin said to the ram that I had good hands. Aunt Yin told the ram that she had said it first.', when: [{ met: 'wife', days: 1 }] },
    ] }],
    things: [{ id: 'nextRam', by: 'pen', name: 'The next one', use: 'Take hold of a back leg', offers: [`${DOU}.leg`], text: [{ says: ['He weighs as much as four people, and has just seen what became of the one before him. The one before him is standing outside, half the size, pretending to be somebody else.'] }] }],
    tasks: [
      task(`${DOU}.leg`, 'A back leg', [6, 18], {
        asks: ['“You have a back leg,” says Dou Tie. “It is an honour. Do not pull. You only have to be there. When both ears go back, let go, and say something nice. I never had anybody to tell me that. That is how I come by this nose.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'leg', marks: [at('hold', 'It is like holding the leg of a table that has opinions.'), at('side', 'The shears go up one side, and it falls off him in one piece, with a sound like chain.', { after: 8 }), at('ears', 'Both ears! You let go, and tell him that he has beautiful knees.', { after: 7 })], spoilt: { down: 'You let go when only one ear had gone back. You are lying in the wool. It is not soft. It is not soft at all.' } }],
        end: 'He gets up. He is grey underneath, and quite slim. He looks at you, for a long time, and then he puts his forehead against your chest and leans. “Sixty,” says Dou Tie, “and he is the first who ever did that.” He sounds a little hurt.',
      }),
    ],
    asks: [
      { who: 'jin', id: 'shearJin', ask: 'Ask her who shears better', says: 'Ram, you may tell our guest that I have nothing to say about it. You may also tell them that I hold the head. Whoever only holds the shears should think about who it is that is holding the head.' },
      { who: 'yin', id: 'shearYin', ask: 'Ask her who holds the head', says: 'Ram, say that she does. Say that she has held it since we were six, and that no one else can. You need not pass that on to the left. She knows it. She only does not know that I know.' },
    ],
  },
  trunkRun: {
    people: [{ id: 'timer', by: 'tree', name: 'An uncle with a leaking bucket', who: 'He keeps the time. It drips.', look: 'farmer', hours: [8, 17], lines: [
      { says: 'I count the drops. Sixty is good. A hundred is Mantou. Do not talk to me between the bell and the bell, or somebody gets an extra year.' },
      { says: 'I have scratched you in under the others, on the bucket. It will have to be a new bucket some day, and I do not know how I am to explain that to anybody.', when: [{ did: `${WOOD}.whole` }] },
    ] }],
    leaves: [{ id: 'ribbonAtCrown', model: 'bannerBlue', by: 'tree', when: [{ did: `${WOOD}.whole` }] }],
  },
  redPaper: {
    people: [{ id: 'sealCutter', by: 'block', name: 'A cutter of small seals', who: 'He uses what falls off, on the one day when nobody is in a hurry.', look: 'oldMan', hours: [8, 14], offers: [`${RAMSTONE}.grain`], lines: [
      { says: 'All year they make big ones out of bigger ones. I sit here and make small ones out of what they step over. I have the better stone, but do not say so.' },
      { says: 'Did it press well? The mark is a bit crooked. That is the stone. It wished to be a crooked mark, and I had already begun.', when: [{ did: `${RAMSTONE}.grain` }] },
    ] }],
    tasks: [
      task(`${RAMSTONE}.grain`, 'Which way it wants to go', [8, 14], {
        asks: ['He puts a chip into your hand, no larger than a date. “It has a way in it that it wants to go,” says the cutter. “Everything has, that was ever at the bottom of something. Put the chisel along that way, and it opens like a book. Put it across, and you have two chips.”'],
        parts: [{ is: 'guess', tries: 2, says: 'How do you set the chisel?', wrong: 'Two chips. “Now there are two of them,” he says. “They would only have been lonely.” He gives you another.', among: [
          { id: 'along', label: 'Along the white line', tell: 'There is a white line in it, as thin as a hair. When you wet it the water runs along the line, and does not cross it.' },
          { id: 'across', label: 'Across the white line', tell: 'There is a white line in it, but it is only on the skin. When you wet it the water crosses it, and runs the other way.' },
          { id: 'corner', label: 'From the blunt corner', tell: 'You tap it on the block. From three corners it says “tick”. From the blunt one it says “tack”, and you feel it in your palm.' },
        ] }],
        end: 'It opens, and inside it is quite smooth, and a colour that nobody has ever seen before, because nobody was there. He cuts a mark into it, in five strokes. “I have put ‘was here’,” he says. “It fits everybody.” He presses it in red on your sleeve, before you can say anything.',
      }),
    ],
  },
};
