// DRAFTS: what is done at the new places of the Azure Cloud Foothills and Willowmere. The owner said yes to them on 25 December 2026; still,
// nothing of the game may import this file (drafts.test.ts). Willow Staff Hall's have their yes and moved to schools/willowStaffHall.ts. A task moves to list.ts when its place has the owner's yes in
// docs/world-plan/TWO-LANDS-TO-READ.md, which `node scripts/tasks-to-read.mjs` writes from here.
//
// A task's id is its place's (shared/world/places.json) and a word of its own after a point.
import type { Mark, Task } from './types';

const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const A = 'azureFoothills', W = 'willowmere';
const SLEPT = { left: 'You left before the morning. Begin again another night.' };

export const DRAFTS: Task[] = [
  // ---- Azure Cloud Foothills
  {
    id: `${A}:eighthPeaksFooting.stories`, title: 'Three stories of the eighth peak', land: A, when: { realm: 1 },
    givesBy: { sank: { insight: 'earth' }, given: { insight: 'cloud' }, moved: { insight: 'earth' } },
    asks: ['The guard will not say what he guards. In the sect, three people each know a story about it, and no two agree.'],
    parts: [
      { is: 'marks', says: 'Hear the three stories.', marks: [
        at('sweeper', '“It sank,” says the old sweeper. “One morning there was a flat place, and one flight of stairs fewer to sweep. Nobody complained.”'),
        at('librarian', '“It was given away,” says the librarian. “The roll says to whom. Somebody has cut that line out, very neatly.”'),
        at('cook', '“It is where it always was,” says the cook. “We are what moved.”'),
      ] },
      { is: 'choose', says: 'The guard asks what you have heard. Which story do you tell him?', options: [
        { id: 'sank', label: 'It sank', says: 'He stamps twice on the ground and listens. “That is the one for daytime,” he says.' },
        { id: 'given', label: 'It was given away', says: 'He takes a moment too long to laugh.' },
        { id: 'moved', label: 'We are what moved', says: '“Who told you that one?” he says. Then: “No. Do not tell me.”' },
      ] },
    ],
  },
  {
    id: `${A}:eighthPeaksFooting.stairs`, title: 'The stairs that are not there', land: A, when: { realm: 1, hours: [22, 4] },
    asks: ['At night there are wet footprints on the air above the broken stairs. They go up.'],
    parts: [{ is: 'marks', says: 'Step only where somebody has stepped.', inOrder: true, marks: marks('print1', 'print2', 'print3', 'print4', 'print5', 'print6', 'print7'), spoilt: { strayed: 'There was no stair there. You are in the grass again. Begin from the first print.' } }],
    end: 'The last print is beside a doorstep, and there is no door. You stand a while where a mountain was. On the way down there are two sets of prints.',
  },
  {
    id: `${A}:coldPineHollow.needles`, title: 'Clear the cold pool', land: A, pay: { itemId: 'spirit_jade' }, again: true, when: { hours: [6, 18] },
    asks: ['The pines drop their needles in the cold pool. Rake them in from the edge. The water is too cold for hands.'],
    parts: [{ is: 'marks', holding: 'rake', marks: marks('north', 'east', 'south', 'west', 'middle') }],
    end: 'The water goes black and still, and the vein shows on the bottom, a thin green line. The jade sorter looks in. “It will be full again by tomorrow,” she says, quite happily.',
    later: { asks: ['The pool is full of needles again. The rake is where you left it.'], ends: [
      'The water goes black and still, with the thin green line along the bottom. One needle comes down and lies in the middle.',
      '“You have missed one,” says Fei Yao. She has gone to some trouble to throw it in.',
      'Tang Suhe holds a piece of jade against the water, and then the next piece, and sends you off with the third.',
    ] },
  },
  {
    id: `${A}:halfwayKettle.parcel`, title: 'A parcel for the road', land: A, pay: { stones: 8 }, again: true,
    asks: ['The innkeeper has a parcel for the first arch of Red Dust, and no son to spare. Do not set it down: the road is wet and she will hear about it.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'parcel', marks: marks('parcel', 'arch'), spoilt: { down: 'You set it down in the wet. She ties up another one and says nothing, slowly.' } }],
    end: 'A carter signs for it with a thumb, and asks whether she is still angry about the kettle.',
    later: { asks: ['There is a parcel for the first arch of Red Dust on the counter, with a double knot in the string. It is not to be set down.'], ends: [
      'A carter signs for it with a thumb. It is not the same thumb as yesterday.',
      'It is still warm underneath. The carter smells it, and looks along the arches, and hurries.',
      '“She has put a note in,” says the carter. “She has put on the outside that it is not a note.”',
    ] },
  },
  {
    id: `${A}:halfwayKettle.bed`, title: 'A bed at the Kettle', land: A, again: true, when: { hours: [20, 24] },
    asks: ['There is one bed left, under the stairs. It is warm, because the kitchen is behind it.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'bed' }, { id: 'morning', hours: [5, 10] }], spoilt: SLEPT }],
    end: 'You wake to the porters arguing about whose snoring it was. They have agreed on you.',
    later: { asks: ['The bed under the stairs is free. The innkeeper has put in another blanket, and says that it was in the way.'], ends: [
      'You wake to the smell of rice, and somebody going up the stairs over your head with one boot on.',
      'You wake because it is quiet. All the porters have gone, and somebody has put your shoes by the stove.',
      'A mule put its head in at the window at about four. You have both agreed to leave it at that.',
    ] },
  },
  {
    id: `${A}:blueBowlKiln.bowl`, title: 'A bowl of your own', land: A, keep: { now: 'a blue bowl with a crack in it', noon: 'a blue bowl with somebody’s thumbprint', hand: 'a blue bowl' }, use: { is: 'thing' },
    givesBy: { now: { item: 'furn_clayBowlCracked', craft: 'clay', insight: 'fire' }, noon: { item: 'furn_clayBowlThumb', craft: 'clay', insight: 'fire' }, hand: { item: 'furn_clayBowlWhole', craft: 'clay', insight: 'fire' } },
    asks: ['“You can buy one,” says the potter, “or you can find out why they cost what they cost.”'],
    parts: [
      { is: 'marks', says: 'Dig a basket of clay and tread it until it stops squeaking.', inOrder: true, marks: [{ id: 'clay' }, { id: 'trodden', after: 40 }] },
      { is: 'marks', nextDay: true, says: 'Stack the kiln. No two bowls may touch: her husband cannot see them, but he will hear it.', holding: 'bowls', marks: marks('shelf1', 'shelf2', 'shelf3', 'shelf4', 'shelf5'), spoilt: { touched: '“Those two,” says her husband from across the yard. Begin the stack again.' } },
      { is: 'marks', says: 'Sit up with the fire from the evening until the light comes.', inOrder: true, marks: [{ id: 'fire', hours: [18, 24] }, { id: 'light', hours: [4, 9] }], spoilt: { left: 'The fire went down while you were gone. The apprentice says it was not him. Light it again in the evening.' } },
      { is: 'choose', nextDay: true, says: 'The kiln has been cooling since yesterday. When do you open it?', options: [
        { id: 'now', label: 'Now', says: 'There is a small clear sound as the air goes in. Your bowl has a crack from the lip to the foot. “Good,” says the potter. “Nobody will ever ask to borrow it.”' },
        { id: 'noon', label: 'At noon', says: 'It is blue all the way round except for one thumbprint. Her husband finds it before you do. “Leave it,” he says. “That is how you will know it.”' },
        { id: 'hand', label: 'When he can hold his hand to the door', says: 'He holds his hand there until the evening, talking about something else. It comes out whole, and a blue she has not had before. She turns it over twice and asks what you did.' },
      ] },
    ],
  },
  {
    id: `${A}:yusBeeCliff.smoke`, title: 'Smoke the hives', land: A, when: { hours: [8, 18] },
    asks: ['“Oldest first,” says Old Yu, “it has moss on it. Then the angry one, while the first is still humming: that is why it has stones on the lid. The new lid can wait. The one by my door goes last, or we shall not get back in.”'],
    parts: [{ is: 'solve', says: 'Oldest first, then the angry one. The new lid can wait. The one by the door goes last.', right: ['moss', 'stones', 'newLid', 'door'], wrong: 'They are all awake now, and they know your face. Wait at the wall, then begin again.', turns: [
      { id: 'door', label: 'The hive by the door' }, { id: 'newLid', label: 'The hive with a new lid' }, { id: 'stones', label: 'The hive with stones on the lid' }, { id: 'moss', label: 'The hive with moss on it' },
    ] }],
    end: 'It is quiet enough to hear his grandson breathing in the shed, where he has been hiding since you began.',
  },
  {
    id: `${A}:yusBeeCliff.swarm`, title: 'Follow the scout', land: A, keep: 'a pot of Old Yu’s honey', use: { is: 'thing' }, gives: { item: 'pale_honey', craft: 'bees' }, when: { hours: [8, 18], done: [`${A}:yusBeeCliff.smoke`] },
    asks: ['One bee is not working. Old Yu says she is looking for a house. Follow her, and see whose.'],
    parts: [
      { is: 'marks', says: 'Follow the scout from flower to flower.', inOrder: true, marks: marks('flower1', 'flower2', 'flower3', 'flower4', 'swarm'), spoilt: { lost: 'You have lost her against the sky. She starts again from the first flower. So do you.' } },
      { is: 'marks', says: 'The swarm hangs from a pine like a coat. Carry the queen home in the box, and do not run.', inOrder: true, holding: 'queenBox', marks: marks('queen', 'hive'), spoilt: { ran: 'You ran. The box is humming a note you do not like. Go back to the pine and begin again.' } },
    ],
    end: 'Old Yu puts his ear to the box. “Forty years I have carried queens,” he says, “and not one has ever said thank you.” He listens a little longer, in case.',
  },

  // ---- Willowmere
  {
    id: `${W}:shrineOfTheJoiningWaters.pool`, title: 'Lost things in the pool', land: W, pay: { stones: 5 }, again: true, when: { hours: [6, 18] },
    asks: ['Where the two waters meet, the river lets go of what it carries. The monks fish it out and keep it for whoever comes.'],
    parts: [{ is: 'marks', marks: [
      at('shoe', 'A child’s shoe. The monks have eleven of them, all for the left foot.'),
      at('ring', 'A ring. It has been too big for everybody who came to ask for it.'),
      at('letter', 'A letter in oiled cloth. They dry it, and do not read it, and tell you so twice.'),
      at('ladle', 'A ladle from their own kitchen. The eldest monk looks at the youngest.'),
    ] }],
    end: 'It all goes on the shelf by the gate, in the order it was found.',
    later: { asks: ['The river has been at it again: shoes, rings, something in oiled cloth. The monks will tell you that no two are the same. They tell you about each.'], ends: [
      'Little Fan writes the labels. He asks you how one spells “other”.',
      'Somebody has come for a hat. It is not here. They stay for tea, and go through the hats.',
      'You put them on the shelf by the gate. It has got so full that the combs are lying two deep.',
    ] },
  },
  {
    id: `${W}:shrineOfTheJoiningWaters.bell`, title: 'Ring for somebody on the road', land: W, keep: 'a blessing cord', use: { is: 'thing' }, pay: { itemId: 'blessing_cord' }, again: true,
    asks: ['“Think of somebody who is travelling,” says the monk. “Then once, and not hard. They are not deaf, only far away.”'],
    parts: [{ is: 'marks', marks: marks('rang') }],
    end: 'It goes out over the clear water and the brown water. You cannot tell which carries it further.',
    later: { asks: ['Think of somebody who is travelling. Then once, and not hard.'], ends: [
      'A boatman going by takes his hat off, in case it was for him.',
      'It goes on for eleven breaths. Little Fan has counted. He says that the best it has ever done is fourteen.',
      '“Far?” says the monk. You say that you do not know. “Then once more would not hurt,” he says, and does it himself.',
    ] },
  },
  {
    id: `${W}:twoLanternCrossing.lanterns`, title: 'Light both lanterns', land: W, pay: { itemId: 'steamed_spirit_rice' }, again: true, when: { hours: [17, 20] },
    asks: ['One lantern on each bank, both lit before it is dark. A boat that sees only one does not know which side it is on.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'taper', within: 240, marks: marks('nearBank', 'farBank') }],
    end: 'The ferryman gives his sister the pole and goes in to sleep. He has the day and she has the night. The porters say this is the only time they meet, and that they have used it so far to argue about the rope.',
    later: { asks: ['It is getting dark, and neither lantern is lit. The ferryman says that it is her turn. She points at him.'], ends: [
      'The ferryman gives his sister the pole. He has left the rope wet. She holds it up for you to see.',
      'Both of them are lit before the first star. A boat out in the middle straightens itself.',
      'She takes the pole and he goes in. There is a light in the kitchen for a while, and then the sound of one bowl being washed.',
    ] },
  },
  {
    id: `${W}:heronwatch.boat`, title: 'Out before dawn', land: W, pay: { itemId: 'willow_perch' }, again: true, when: { hours: [3, 6] },
    asks: ['The boats go out while the lake is still black. There is a place in the last one, if you can keep quiet.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'net', marks: marks('aboard', 'net1', 'net2', 'net3', 'jetty'), spoilt: { left: 'The boat cannot wait for one who is not in it. Begin again from the jetty.' } }],
    end: 'The herons stand along the jetty in a row, as they do every morning, to see what you have brought them.',
    later: { asks: ['The last boat has left your place free. Nobody says good morning. It is not morning.'], ends: [
      'The herons are standing along the jetty. The third one from the left always gets the first fish, and nobody can tell you who decided it.',
      'It comes up red behind the reeds while you are hauling. Somebody says “Wind,” and they all row a little faster.',
      'You come in with wet sleeves and one good perch. Chai Rong looks into the basket and says a number. It seems to be a good number.',
    ] },
  },
  {
    id: `${W}:heronwatch.nets`, title: 'Mend the nets', land: W, pay: { stones: 4 }, gives: { craft: 'boats', piece: 'boats.mend' }, again: true, when: { hours: [6, 18] },
    asks: ['“Mend the holes the fish made,” says the net mender. “The round ones are the otter’s. Leave those, or she makes new ones, and she has no sense of where.”'],
    parts: [{ is: 'marks', holding: 'needle', marks: marks('tear1', 'tear2', 'tear3', 'tear4', 'tear5'), spoilt: { round: 'That was the otter’s. The net mender cuts it open again and hands you the needle. Begin again.' } }],
    end: 'She pulls the net through her hands without looking at it, and does not stop anywhere. From her that is praise.',
    later: { asks: ['A fresh pile of nets, and a needle already threaded. The round holes are the otter’s.'], ends: [
      'Yan Popo pulls the net through her hands, stops once, looks at you, and goes on.',
      '“My sister ties them like that,” she says. You cannot tell whether she likes her sister.',
      'The otter has been sitting under the jetty the whole time. When you hang the net up she goes over to have a look at her hole.',
    ] },
  },
  {
    id: `${W}:heronwatch.hull`, title: 'Help to build a boat', land: W, keep: 'a boat at Heronwatch with your name on it', use: { is: 'thing' }, owns: 'boat', gives: { craft: 'boats' },
    asks: ['The boat builder works alone, because he talks to the wood and people answer. He will have you if you do not.'],
    parts: [
      { is: 'marks', says: 'Set the ribs along the keel.', holding: 'rib', marks: marks('rib1', 'rib2', 'rib3', 'rib4') },
      { is: 'marks', nextDay: true, says: 'Bend the planks on while they are hot.', inOrder: true, within: 120, holding: 'plank', marks: marks('plank1', 'plank2', 'plank3', 'plank4') },
      { is: 'marks', nextDay: true, says: 'Fill the seams. Every one: the lake will find the one you leave.', marks: marks('seam1', 'seam2', 'seam3', 'seam4', 'seam5', 'seam6') },
      { is: 'marks', nextDay: true, says: 'Push her in.', marks: marks('launch') },
    ],
    end: 'He paints an eye on each side of the bow, so that she can see where she is taken. Then he says one word to her, and this time you hear it. It is your name.',
  },
  {
    id: `${W}:shrineOfTheWhisker.beacon`, title: 'Light the beacon', land: W, pay: { itemId: 'bait_worms' }, again: true, when: { hours: [17, 20] },
    asks: ['The priest is certain the whisker in the case is a carp’s. He lights the beacon every evening all the same, in case the carp is out.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'oilJar', marks: marks('oil', 'beacon') }],
    end: 'Far out, three boats turn their heads for home, all at the same moment.',
    later: { asks: ['It is getting dark on the point, and Priest Liang has the tinder ready. “In case the carp is out,” he says.'], ends: [
      'Two boats turn for home, and a third, a long way behind them, that you had not seen at all.',
      'It takes at the second try. Priest Liang says good night to it, and to you, and to the case.',
      'Moths come. By the time you leave there is a fish jumping at the light on the water.',
    ] },
  },
  {
    id: `${W}:shrineOfTheWhisker.still`, title: 'A still night on the point', land: W, when: { hours: [20, 24], sky: ['clear'] },
    asks: ['On a clear night the lake is so still that the point seems to hang over a second sky. Sit at the end of it and wait.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'sit' }, { id: 'passed', after: 60 }], spoilt: { left: 'You got up. The lake was only a lake.' } }],
    end: 'The water rises by a hand, all at once and without a sound, and goes down again. Behind you in its case, the whisker has turned round to face the lake. “Draughts,” says the priest.',
  },
  {
    id: `${W}:roofsBelow.roofs`, title: 'From roof to roof', land: W,
    asks: ['Six roof ridges stand out of the middle of the lake. On the last one is a window with a lamp in it.'],
    parts: [{ is: 'marks', inOrder: true, marks: marks('ridge1', 'ridge2', 'ridge3', 'ridge4', 'ridge5', 'lampWindow'), spoilt: { fell: 'The lake is warmer than it should be. Climb out, and begin again from the boat.' } }],
    end: 'A dry room, a bed that has been made, a kettle. The lamp is lit. There is no dust on anything but the door.',
  },
  {
    id: `${W}:roofsBelow.notes`, title: 'The writing on the second floor', land: W, keep: 'one page about water', use: { is: 'set', set: 'waterLeaves' }, when: { hours: [3, 8], every: { days: 6, on: 5 }, done: [`${W}:roofsBelow.roofs`] },
    asks: ['Before light on every sixth day the lake drops, and the second floor stands clear. One wall of it is covered in writing, from the ceiling down.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('line1', '“First morning. I can see six roofs. One is mine and I am on it.”'),
      at('line2', '“It goes up a hand and down a hand, twice a day. Lakes do not do that.”'),
      at('line3', '“Lowest every sixth day, before light. Went down for the kettle.”'),
      at('line4', '“A boat came to fetch me. I asked them to come back when I had finished the wall.”'),
    ] }],
    end: 'The last line is at the height of your knee. The ink is not old.',
  },
  {
    id: `${W}:roofsBelow.stair`, title: 'The stair into green water', land: W, when: { realm: 2, done: [`${W}:roofsBelow.notes`] },
    asks: ['From the second floor a stair goes down into green water. Somebody with a Foundation could hold a breath as far as the door.'],
    parts: [{ is: 'marks', inOrder: true, within: 60, marks: marks('stair', 'landing', 'street', 'lowerDoor'), spoilt: { breath: 'You come up under the ceiling, coughing. Begin again from the stair.' } }],
    end: 'The door opens inward, and the water does not follow you in. Inside there is a table set for one, and a second chair, pulled out.',
  },
  {
    id: `${W}:ninePaddleLanding.cargo`, title: 'Load before the bell', land: W, pay: { stones: 6 }, again: true, when: { hours: [6, 18] },
    asks: ['Six crates, one boat, and a toll clerk who rings the bell when he likes. He likes it soon.'],
    parts: [{ is: 'marks', within: 150, holding: 'crate', marks: marks('crate1', 'crate2', 'crate3', 'crate4', 'crate5', 'crate6') }],
    end: 'The bell goes with the last crate still in your arms. The boatmen argue that it counts, and win.',
    later: { asks: ['Six crates, one boat, and the clerk is already looking at the bell.'], ends: [
      'The last crate is on, and the bell has not gone. The clerk is asleep. Nobody wakes him until the boat is round the point.',
      '“Knees!” shouts Tong Dali, all the way through. You were using your knees. He was talking to the man behind you.',
      'The bell goes, and the boat goes, and a porter goes with it. He waves. They will bring him back this evening.',
    ] },
  },
  {
    id: `${W}:ninePaddleLanding.papers`, title: 'One paper is lying', land: W, pay: { stones: 5 }, again: true, when: { hours: [6, 18] },
    asks: ['Five crates for the marsh and five papers. The clerk is sure that one of them is not what it says. He is not sure enough to open any.'],
    parts: [{ is: 'guess', says: 'Which crate is not what its paper says?', tries: 2, wrong: 'He has it opened. It is what it says. The marsh traders laugh behind their scarves.', among: [
      { id: 'tea', label: 'The crate marked tea', tell: 'You walk along the row. One of them has no smell at all, and it should.' },
      { id: 'feathers', label: 'The crate marked feathers', tell: 'You watch them unloaded. Two men are carrying one that a child could lift.' },
      { id: 'rope', label: 'The crate marked rope', tell: 'A porter sets one down hard, and it rings.' },
      { id: 'fish', label: 'The crate marked salt fish', tell: 'The landing’s cats walk along the row, and past every one of them.' },
      { id: 'bowls', label: 'The crate marked bowls', tell: 'A porter drops one from his shoulder. He does not even look round.' },
    ] }],
    end: '“Ah,” says the clerk, and writes for some time. The crate goes into a back room. So does the man who brought it.',
    later: { asks: ['Five more crates for the marsh, and five more papers. The clerk has slept badly over one of them, and cannot say which.'], ends: [
      '“I knew it,” says the clerk. He goes round the other four again, all the same.',
      'The man who brought it is very much surprised. He is surprised for so long that somebody has to bring him a chair.',
      'The clerk writes it down, and blots it, and reads it to you. He has put “alleged” in front of the crate.',
    ] },
  },
  {
    id: `${W}:ninePaddleLanding.race`, title: 'The nine-paddle race', land: W, again: true, when: { every: { days: 7, on: 6 }, hours: [9, 18] },
    asks: ['On market day the long boats race to the far buoy and back. One boat is a paddle short. It is always the same boat.'],
    parts: [{ is: 'marks', inOrder: true, within: 100, holding: 'paddle', marks: marks('start', 'buoy1', 'buoy2', 'farBuoy', 'buoy3', 'finish') }],
    end: 'Nobody saw who won. They will have settled it by next market day, and then it will be time to do it again.',
    later: { asks: ['It is market day. The long boats are lined up, and one of them is a paddle short.'], ends: [
      'There are three winners. Each has a witness, and it is the same witness.',
      'A duck got in front, and nobody liked to go past her.',
      'Somebody has lost a shoe, somebody has lost his voice, and there is dumpling soup for everybody who is wet.',
    ] },
  },
  {
    id: `${W}:whistlingCanes.sound`, title: 'The way in by sound', land: W,
    asks: ['The wind makes every cane here whistle, and nearly all of them are flat. Walk only where the note is true.'],
    parts: [{ is: 'marks', inOrder: true, marks: marks('note1', 'note2', 'note3', 'note4', 'note5', 'gate'), spoilt: { strayed: 'You are back at the edge of the wood. You did not turn round. Begin again from the first true note.' } }],
    end: 'An old man is holding a gate open. “We heard you at the second bend,” he says. “We had time to make tea.”',
  },
  {
    id: `${W}:whistlingCanes.flute`, title: 'Make a flute', land: W, keep: 'a bamboo flute you made yourself', use: { is: 'thing' }, gives: { item: 'bamboo_flute', craft: 'bamboo' }, when: { done: [`${W}:whistlingCanes.sound`] },
    asks: ['“Any cane is a flute,” says the flute maker. “It only has too much bamboo in it.”'],
    parts: [
      { is: 'marks', says: 'Cut a cane, dry it over the fire, and burn the holes.', inOrder: true, holding: 'cane', marks: [{ id: 'cut' }, { id: 'dried', after: 20 }, { id: 'holes' }] },
      { is: 'solve', says: 'She plays the notes that led you in: low, high, high, middle, low. Play them back.', right: ['low', 'high', 'high', 'middle', 'low'], wrong: 'Somewhere in the wood a cane answers you, unkindly. Begin again.', turns: [{ id: 'low', label: 'Low' }, { id: 'middle', label: 'Middle' }, { id: 'high', label: 'High' }] },
    ],
    end: 'The whole wood plays it back to you. “Now you can come and go,” she says. “Mostly people come.”',
  },
  {
    id: `${W}:whistlingCanes.road`, title: 'Whether to build a road', land: W, keep: 'a basket that came over the wall', use: { is: 'thing' }, gives: { item: 'furn_caneBasket' }, when: { done: [`${W}:whistlingCanes.sound`] },
    asks: ['Forty people have one question between them, and have had it for thirty years. A guest gets a bean like everybody else, but has to listen first.'],
    parts: [
      { is: 'marks', says: 'Hear what they have to say.', marks: [
        at('weaver', '“I sell my baskets by throwing them over the wall,” says a weaver. “Then I hope.”'),
        at('oldMan', '“I was carried in here as a baby,” says an old man. “I should like to see a street. One would be enough.”'),
        at('child', '“What is a street?” says a child.'),
        at('elder', '“It would come from Nine Paddle Landing,” says the elder. “A road does not stay the size you make it.”'),
      ] },
      { is: 'choose', says: 'The jar is in front of you. White is for a road, black is against.', options: [
        { id: 'white', label: 'The white bean', says: 'They count twice. It is closer than it has ever been, and nobody looks at you, very politely.' },
        { id: 'black', label: 'The black bean', says: '“No road, then,” says the elder, “this year.” She does not sound like somebody who has won.' },
        { id: 'both', label: 'Both beans', says: 'They argue until dark about whether that is allowed. It is the best evening they have had in years.' },
      ] },
    ],
    end: 'The jar goes back on its shelf until next autumn. The handle is worn quite thin.',
  },
  ...([
    ['first', 'at first light', { hours: [5, 7] }, 'A plain of grass, with no lake in it. A man is planting a stick. He ties it upright with his belt, and walks away holding up his trousers.'],
    ['second', 'in the middle of the morning', { hours: [8, 11] }, 'Tents as far as the hills, and an army eating breakfast. Nobody looks angry yet. The tree is as tall as a spear, and somebody has hung a pot on it.'],
    ['third', 'at noon', { hours: [11, 14] }, 'A wedding in the shade. The bride has hung her shoes in the branches, to dance. Nobody ever comes back for them.'],
    ['fourth', 'at any hour, in the rain', { sky: ['rain'] }, 'Six roofs and a street between them, out where the lake is now. One chimney is smoking. It is raining there too.'],
    ['fifth', 'in the dead of night', { hours: [23, 3] }, 'There is no moon. Then the moon is lying on the ground, all across the plain, and it is moving, and it comes up to the roots and stops.'],
    ['sixth', 'at dusk', { hours: [18, 20] }, 'Lanterns along a dyke, and men leaning on a wheel. A cheer goes up from the side of the town. On the other side eleven doors stand open, and people are carrying things out of them.'],
  ] as const).map(([n, when, w, says]): Task => ({
    id: `${W}:camphorThatRemembers.${n}`, title: `The ${n} scene`, land: W, when: { ...w, ...('hours' in w ? { hours: [...w.hours] } : { sky: [...w.sky] }) } as Task['when'],
    asks: [`The bark is worn smooth at the height of a hand. Lay yours on it ${when}.`],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'hand' }, { id: 'seen', after: 8 }], spoilt: { left: 'You took your hand away too soon.' } }],
    end: says,
  })),
  {
    id: `${W}:camphorThatRemembers.seventh`, title: 'The seventh scene', land: W, keep: 'a camphor chest', use: { is: 'thing' }, gives: { item: 'furn_camphorChest', insight: 'wood' }, when: { done: ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'].map((n) => `${W}:camphorThatRemembers.${n}`) },
    asks: ['It has shown you six. Lay your hand on it once more, at any hour you like.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'hand' }, { id: 'seen', after: 8 }], spoilt: { left: 'You took your hand away too soon.' } }],
    end: 'The plain as it is, with the lake on it. Somebody is standing under the tree with a hand on the bark. You lift your hand to wave. So do they.',
  },
  {
    id: `${W}:hoofmarshStud.morning`, title: 'The morning’s work', land: W, gives: { craft: 'beasts', piece: 'beasts.wash' }, pay: { itemId: 'beast_feed' }, again: true, when: { hours: [5, 11] },
    asks: ['Feed them, wash them, and stand with the grey one until she stops shaking. She does it every morning. Nobody knows what she dreams.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'fed' }, { id: 'washed' }, { id: 'calm', after: 15 }], spoilt: { startled: 'You moved too fast. All of them are at the far fence now. Begin again.' } }],
    end: 'The geese, who were not asked, have been following you the whole time.',
    later: { asks: ['Feed them, wash them, and stand with the grey one for as long as she likes to be stood with.'], ends: [
      'The geese have eaten your breakfast. They have left you the cloth.',
      'Ma Jin goes down the row after you with his hand in every trough. He says nothing, and hands you the next bucket.',
      'The black one has sneezed on you. Niu Hua says that it is a compliment. She is standing quite far away when she says it.',
    ] },
  },
  {
    id: `${W}:hoofmarshStud.birth`, title: 'Sit up with the mother', land: W, gives: { skill: 'beastTaming' }, when: { hours: [20, 24] },
    asks: ['“Tonight,” says the breeder. She has said so for four nights. She has the lantern ready again.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'sit' }, { id: 'born', after: 90 }], spoilt: { left: 'You went out for some air. She waited for you to come back. Sit down again.' } }],
    end: 'It gets up on the fourth try, looks at all of you, and falls over on your feet. “That is yours, then,” says the breeder. “Do not tell it so. They get proud.”',
  },
  {
    id: `${W}:hoofmarshStud.calf`, title: 'The calf that knows you', land: W, when: { done: [`${W}:hoofmarshStud.birth`] },
    asks: ['Go and see how the calf is.'],
    parts: [
      { is: 'marks', marks: [at('calf', 'It hides behind its mother. Then it forgets that it is hiding.')] },
      { is: 'marks', nextDay: true, says: 'Go and see how the calf is.', marks: [at('calf', 'It has hold of your sleeve, and does not know what to do next.')] },
      { is: 'marks', nextDay: true, says: 'Go and see how the calf is.', marks: [at('calf', 'It is at the fence before you are.')] },
    ],
    end: '“Since first light,” says the breeder. “Yesterday as well. You were not here yesterday, were you?”',
  },
  {
    id: `${W}:hoofmarshStud.rider`, title: 'A rider for the shy one', land: W, when: { hours: [6, 18] },
    asks: ['One buffalo lets nobody near him. Three children from Paddyford want to ride. The breeder has stopped guessing and asks you to watch them.'],
    parts: [
      { is: 'marks', says: 'Watch each of the three.', marks: [
        at('loud', 'The first runs at him, shouting his name. He has never been told his name.'),
        at('quiet', 'The second sits down in the mud with her back to him, and eats her lunch.'),
        at('careful', 'The third has brought a list of what buffalo like. He holds it up for him to see.'),
      ] },
      { is: 'choose', says: 'Which of them should try?', options: [
        { id: 'loud', label: 'The one who shouts', says: 'He throws the boy into the wallow and stands over him until he has finished laughing. The next day he comes when he is shouted for.' },
        { id: 'quiet', label: 'The one who sat down', says: 'He eats the rest of her lunch. By evening she is asleep on his back, and he is standing very still so as not to spill her.' },
        { id: 'careful', label: 'The one with the list', says: 'He eats the list. The boy writes a new one, starting with paper.' },
      ] },
    ],
  },
  {
    id: `${W}:thornappleHideout.prints`, title: 'Where the calves went', land: W,
    asks: ['The stud’s fence has been cut, not broken. There are small hoof prints on the far side, and large boots on both sides of them.'],
    parts: [{ is: 'marks', inOrder: true, marks: marks('fence', 'print1', 'print2', 'ditch', 'print3', 'thorns'), spoilt: { lost: 'They walked them through the stream here. You have lost the trail. Begin again at the fence.' } }],
    end: 'A wall of thorn, an old lime kiln, five huts. Somebody inside is trying to teach a calf to be quiet.',
  },
  {
    id: `${W}:thornappleHideout.pens`, title: 'Open the pens', land: W, when: { hours: [22, 4], done: [`${W}:thornappleHideout.prints`] },
    asks: ['Three pens, eight poachers, one lookout in the alder. He is awake, but he is watching the road.'],
    parts: [{ is: 'marks', marks: marks('pen1', 'pen2', 'pen3'), spoilt: { seen: 'A dog, then a lantern, then a great deal of shouting. You are out past the thorn before they have their boots on. Begin again when they are asleep.' } }],
    end: 'They walk out one behind the other, as if they had been waiting for somebody to ask. The last one stops to eat a hat.',
  },
  {
    id: `${W}:thornappleHideout.herbalist`, title: 'The man in the kiln', land: W, keep: 'the herbalist’s note on antidotes', use: { is: 'thing' }, gives: { recipe: 'remedy.antidote' }, when: { hours: [22, 4], done: [`${W}:thornappleHideout.pens`] },
    asks: ['There is one more lock, on the kiln. Behind it an old man is grinding something by candlelight. “Shut the door,” he says, “there is a draught.”'],
    parts: [{ is: 'choose', says: 'They took him because he is good with fevers. What do you do?', options: [
      { id: 'out', label: 'Take him out with you', says: 'He walks out beside you carrying a pot. He has not finished with it. He gives you the ladle.' },
      { id: 'key', label: 'Leave him the key', says: '“Better,” he says. In the morning he is gone and all eight are asleep, and their soup tastes of something.' },
      { id: 'ask', label: 'Ask him whether he wants to go', says: '“Not until the tall one’s fever breaks,” he says. A week later he comes to the stud on foot, alone, and asks whether there is any breakfast.' },
    ] }],
  },
  {
    id: `${W}:tipsyHeron.wine`, title: 'Your name on a jar', land: W, keep: 'a jar in the Heron’s cellar with your name on it', use: { is: 'opens', at: `${W}:tipsyHeron.cellar`, says: 'It stands at the very back, forty paces in, with your name on it and the wax still white. It is not ready. There is room beside it for six more, and the brewer has chalked your name on the wall there as well.' }, gives: { craft: 'brewing', piece: 'brewing.mash' },
    asks: ['“Wash your feet,” says the brewer. “No. Properly.”'],
    parts: [
      { is: 'marks', says: 'Wash, and tread the rice until it stops fighting you.', inOrder: true, marks: [{ id: 'washed' }, { id: 'trodden', after: 40 }] },
      { is: 'choose', nextDay: true, says: 'The vat has begun to sing. When do you strain it?', options: [
        { id: 'singing', label: 'While it sings', says: 'It is sweet and thin, and very cheerful. The youngest daughter says it takes after you.' },
        { id: 'quiet', label: 'When it goes quiet', says: '“Who told you that?” says the brewer. Nobody did. She looks at her daughters, one after the other.' },
        { id: 'late', label: 'A day after that', says: 'It is vinegar. “My mother did this once by mistake,” says the brewer. “We have sold it for fish ever since.”' },
      ] },
    ],
    end: 'She writes your name on the jar and puts it at the back of the cellar, forty paces in. “Forget about it,” she says. “That is the last thing that goes in.”',
  },
  {
    id: `${W}:tipsyHeron.year`, title: 'Guess the year', land: W, again: true,
    asks: ['The middle daughter brings a jar with its label turned away. Strangers have two guesses. Regulars have one, and lose it.'],
    parts: [{ is: 'guess', says: 'Which year is it?', tries: 2, wrong: '“No,” she says, and drinks to it.', among: [
      { id: 'last', label: 'Last year', tell: 'The wax on the lid still takes a fingernail.' },
      { id: 'flood', label: 'The wet year', tell: 'The label has run, and somebody has written over it in another hand.' },
      { id: 'locusts', label: 'The year of the locusts', tell: 'It is the smallest jar you have ever seen.' },
      { id: 'summers', label: 'The year with two summers', tell: 'You can smell it before she has the lid off.' },
      { id: 'wedding', label: 'The year the brewer married', tell: 'There is a heart scratched on the bottom. Somebody has tried to scratch it off again.' },
    ] }],
    end: 'She turns the label round. The whole room is a little disappointed in you: now they have to pour you one.',
    later: { asks: ['Ying Xia has a jar behind her back, and half the room has stopped talking.'], ends: [
      'You drink it with your eyes shut, because Ying Xia says that everybody does. When you open them they are all looking at you.',
      'A carter has lost four coins on you. He pays up, and would like to know how you did it.',
      'She turns the label round and reads it aloud, and then reads it again, with more of a voice, for the back.',
    ] },
  },
  {
    id: `${W}:tipsyHeron.bed`, title: 'A bed at the Heron', land: W, again: true, when: { hours: [20, 24] },
    asks: ['A room over the cellars. The storyteller is still going downstairs. He says that he is nearly at the end.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'bed' }, { id: 'morning', hours: [5, 10] }], spoilt: SLEPT }],
    end: 'Under the floor a vat was singing all night. In the morning the storyteller is asleep at his table, and nobody can tell you how it ended.',
    later: { asks: ['The room over the cellars is free. Downstairs the storyteller has asked for one more cup, so it will be a while.'], ends: [
      'You hear a great shout of laughter through the floor, very late. In the morning they all tell you that you had to be there.',
      'The vat hums, and somebody else hums, a little lower. By the time you have made out that there are two of them, it is light.',
      'You went down for a glass of water, and stayed on the stairs for an hour. He had got as far as the river.',
    ] },
  },
  {
    id: `${W}:lowWater.marks`, title: 'The marks on the doors', land: W, gives: { karma: 2 }, when: { every: { days: 9, on: 8 } },
    asks: ['The widow comes on every ninth day. Each door here has lines cut in it, one above the other, with names: how tall the children were. She has rubbed them off on paper. “My legs will not do Reed Landing,” she says.'],
    parts: [
      { is: 'marks', says: 'Take the papers to the three families.', holding: 'papers', marks: [
        at('goosewater', 'In Goosewater a man finds his own line and stands beside it. He comes up to it with his belt.'),
        at('paddyford', '“That one is my brother,” says a woman in Paddyford. “It stops there.” She folds it so that the line is on the inside.'),
        at('reedLanding', 'In Reed Landing they pin it up by the stove, and stand the baby against it.'),
      ] },
      { is: 'choose', says: 'A fourth man will not take his paper. “Leave the door where it is,” he says. “Somebody might come home to it.”', options: [
        { id: 'leave', label: 'Leave the door where it is', says: 'You prop it a little straighter against its tree.' },
        { id: 'bring', label: 'Bring him the door', says: 'He looks at it for a long time. Then he moves a cupboard, and there is just room.' },
        { id: 'open', label: 'Put it back in its frame', says: 'It stands alone in the water, in its own wall, and it opens and shuts. The widow goes through it once each way.' },
      ] },
    ],
    end: 'There is a place for you now at three tables. They have each told the others that theirs is the best cook.',
  },
  {
    id: `${W}:rainCupSpring.cup`, title: 'One cup a day', land: W, again: true,
    asks: ['A stone cup on a chain. One cup a day, says the woman who fills the pagoda’s jars. It tastes of what you did most yesterday.'],
    parts: [{ is: 'marks', marks: marks('drunk') }],
    end: 'You had hoped for something better. Still, it is cold and clean, and it knows you.',
    later: { asks: ['The stone cup, on its chain. One a day.'], ends: [
      'It tastes of the road. There is a bit of grit in it that you could name the village of.',
      'Yesterday you sat about, and it tastes of very little. It is the best yet.',
      'It tastes of somebody you spoke to, and did not say all of it to.',
      'Onions. It is quite fair. There were a great many onions.',
    ] },
  },
  {
    id: `${W}:rainCupSpring.outlet`, title: 'Clear the outlet', land: W, keep: 'a stone cup with no chain', use: { is: 'thing' }, gives: { item: 'stone_cup' },
    asks: ['The pool is quiet because its throat is full. Reeds first, then the silt, and then whatever it was that began it.'],
    parts: [{ is: 'marks', inOrder: true, marks: marks('reeds', 'silt', 'stone') }],
    end: 'It was a stone cup, the same as the one on the chain. The water goes out past it, and the pool begins to sing, rather low.',
  },
  {
    id: `${W}:sluiceUnderTheDyke.gates`, title: 'Three gates', land: W, pay: { stones: 12 },
    asks: ['“Shut out the lake before you do anything,” says the dyke warden. “Give the water somewhere to go before you let it out of the middle. My grandfather did it the other way round. Once.”'],
    parts: [
      { is: 'solve', says: 'Shut out the lake first. Give the water somewhere to go. Then the middle.', right: ['shutLake', 'openMarsh', 'openMiddle'], wrong: 'There is a roar somewhere below, and your feet are wet. The warden winds everything back and says nothing about his grandfather.', turns: [
        { id: 'openMiddle', label: 'Open the middle gate' }, { id: 'openMarsh', label: 'Open the marsh gate' }, { id: 'shutLake', label: 'Shut the lake gate' }, { id: 'shutMarsh', label: 'Shut the marsh gate' },
      ] },
      { is: 'marks', says: 'The clerk’s office has not been dry for sixty years. His log is in the drawer.', inOrder: true, marks: [
        at('page1', '“Water a hand below the lip, and still raining. If it goes over, it goes through the town.”'),
        at('page2', '“Sent to the eleven houses. They were all out by the second bell. I counted them on the bank.”'),
        at('page3', '“Opened the east gate myself. If anybody asks, it broke.”'),
      ] },
      { is: 'choose', says: 'For sixty years everybody has said that the dyke broke. What do you do with the log?', options: [
        { id: 'town', label: 'Give it to the elders of the town', says: 'They read it standing up. The next ninth day there are three carts on the road to Low Water, with roof beams on them, and nobody will say who sent them.' },
        { id: 'widow', label: 'Give it to the widow of Low Water', says: '“I know,” she says. “I was on the bank. He counted me twice, to be sure.” She keeps it all the same.' },
        { id: 'keep', label: 'Put it back in the drawer', says: 'The warden looks at the drawer and then at you. “It broke,” he says. “That is what I was told as well.”' },
      ] },
    ],
  },
  {
    id: `${W}:gooseDroverAtNight.walk`, title: 'One goose short', land: W, keep: 'a goose feather', use: { is: 'thing' }, gives: { item: 'goose_feather' }, when: { hours: [20, 24], sky: ['clear'] },
    asks: ['“Sixty I left with,” says the drover, “and fifty-nine I have. It is the same every night. Walk with me as far as Goosewater, and keep them off the road.”'],
    parts: [
      { is: 'marks', says: 'Keep the geese on the grass as far as Goosewater.', inOrder: true, marks: marks('meadow', 'willows', 'bridge', 'stone', 'goosewater'), spoilt: { road: 'They are on the road, all of them, and very pleased about it. Begin again from the meadow.' } },
      { is: 'choose', says: 'He counts them in at the gate, and himself with them, and is still one short. What do you count?', options: [
        { id: 'sixty', label: 'Sixty', says: '“Sixty,” you say. He counts again with his finger, slowly, and stops at himself. He laughs so hard that the geese join in.' },
        { id: 'fiftyNine', label: 'Fifty-nine', says: '“You see it too,” he says, and is much comforted. You both look back along the road for a while.' },
        { id: 'sixtyOne', label: 'Sixty-one', says: 'He goes quite still. “Then who did you count?” he says.' },
      ] },
    ],
    end: 'He gives you a feather. In Goosewater they say that he died the winter before last. He has heard that too, and does not agree.',
  },
  {
    id: `${W}:gooseBlueClayPits.dig`, title: 'Dig and wash clay', land: W, pay: { stones: 5 }, again: true, when: { hours: [6, 18] },
    asks: ['Four baskets from the blue seam, not the brown, and wash them until the water stops changing its mind.'],
    parts: [{ is: 'marks', holding: 'basket', marks: marks('basket1', 'basket2', 'basket3', 'basket4'), spoilt: { brown: 'That was the brown. It goes into the path with all the other brown. Begin again.' } }, { is: 'marks', says: 'Wash it in the trough.', inOrder: true, marks: [{ id: 'trough' }, { id: 'clean', after: 20 }] }],
    end: 'It dries on your hands, the colour of a goose’s wing in the shade. You will find it behind your ears for days.',
    later: { asks: ['Four more baskets of the blue. Digger Mo has cut you a step to stand on.'], ends: [
      'There is a thumbprint in the last lump. It is yours, from the first.',
      'The water in the trough settles. A sparrow drinks from it, and flies off with a blue beak.',
      'It has got into your left ear. Digger Mo says that his has been in there since he was a boy.',
    ] },
  },
  {
    id: `${W}:gooseBlueClayPits.toy`, title: 'Something small in the clay', land: W, when: { done: [`${W}:gooseBlueClayPits.dig`] },
    asks: ['There is something in the wall of the old pit, deeper than anybody has dug before. The diggers have left it for you to take out.'],
    parts: [
      { is: 'marks', says: 'Free it, carefully.', marks: [at('toy', 'A clay goose the size of your thumb, with a hole in its tail. There are teeth marks on its head. Very small ones.')] },
      { is: 'choose', says: 'It has been here longer than the river. What should become of it?', options: [
        { id: 'child', label: 'Give it to the cart man’s daughter', says: 'She blows into the tail at once. It still works. By evening the diggers are sorry.' },
        { id: 'shrine', label: 'Take it to the Joining Waters', says: 'The monks put it on the shelf by the gate, between the shoes and the ring. Somebody may come.' },
        { id: 'back', label: 'Put it back', says: 'You press the clay shut with your thumb. The diggers begin another wall, without being asked.' },
      ] },
    ],
  },
];
