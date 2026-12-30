// Willowmere, the Azure Foothills, the Red Dust and the Soul Valley: what the finish list found missing (docs/world-plan/finish/WORDS-lands-a.md).
// Everything here hangs on people, things and spots that stand already, so none of it needs a new layout.
import type { Waiting } from './lay';

const ABACUS = 'redDust:ironAbacusHall', CITY = 'redDust:townRedDustCity', TRIAL = 'azureFoothills:azureTrial', REST = 'soulValley:townLanternRest';
const ZHUO = 'redDust:zhuoFamilyVinegarCourt', ORCHARD = 'redDust:arrowOrchard';
const MILL = 'willowmere:townMillrace', PADDY = 'willowmere:townPaddyford', MARKET = 'soulValley:borrowersMarket';
const HERON = 'willowmere:heronwatch', REED = 'willowmere:townReedLanding', GOOSE = 'willowmere:townGoosewater';
const BONE = 'azureFoothills:witheredBoneGate', SHELVES = 'azureFoothills:azureShelves', SWORD = 'azureFoothills:azureSword', MOUNT = 'azureFoothills:townMountain';
const STABLE = 'redDust:townCaravanRest';
const at = (id: string, says: string) => ({ id, says });

export const WAITING: Waiting[] = [
  // ---- E058.2c. A box of one's own in the Hall's vault
  { id: 'boxInTheVault', more: [{
    id: ABACUS,
    people: { mu: { offers: [`${ABACUS}.box`] } },
    things: { vault: { text: [
      { when: [{ used: `${ABACUS}.box` }], says: ['Rows of boxes, each with two locks. Yours is in the third row, at the height of your knee. It is shut again. The guard greets the box first and then you.'] },
    ] } },
    tasks: [{
      id: `${ABACUS}.box`, title: 'Two keys', land: 'redDust', when: { hours: [7, 20], done: [`${ABACUS}.mule`] },
      asks: ['“A box? Certainly,” says Contract Clerk Mu, and takes a form from the pile. “Party A has something. Party B has a wall that is two paces thick. It costs nothing, it earns nothing, and nobody will ask you why.” She waits. “I may ask,” she says. “But only because I like to know.”'],
      parts: [
        { is: 'marks', inOrder: true, holding: 'bundle', says: 'Have it weighed, sealed and signed for.', marks: [
          at('weigh', 'It is weighed, wrapped as it is. The weigher writes down the weight, and next to it, “does not rattle”.'),
          at('seal', 'Wax on the knot, and the Hall’s stamp in the wax. You press your thumb in beside it, while it is still warm.'),
          at('sign', 'You sign. Mu signs. The guard draws a small box, because that is how he signs.'),
        ], spoilt: {} },
        { is: 'choose', says: 'On the form there is one line left. “What it is,” it says, “in the owner’s own words.”', options: [
          { id: 'home', label: 'Something from home', says: 'Mu reads it aloud, as she reads everything. Then she reads it again, without the voice.' },
          { id: 'debt', label: 'Something that I owe', says: '“To whom?” asks Mu, and has already turned the form round. Then she turns it back. “There is no line for that,” she says.' },
          { id: 'none', label: 'That is nobody’s business', says: '“Correct,” says the guard. It is the first word that anybody here has heard from him this week.' },
        ] },
      ],
      end: 'You get one key and the Hall keeps the other. The box goes into the wall, and there is a sound as if somebody had shut a very good book. “Come whenever you like,” says Mu. “Most people come the next day, to see whether it is still there.”',
      keep: { home: 'the key to a box in the vault, for something from home', debt: 'the key to a box in the vault, for something that you owe', none: 'the key to a box in the vault, for nobody’s business' },
      use: {
        home: { is: 'opens', at: `${ABACUS}.vault`, says: 'Two keys, one turn each. It is still there, and it smells of where you got it. The guard studies the ceiling for as long as you need.' },
        debt: { is: 'opens', at: `${ABACUS}.vault`, says: 'Two keys, one turn each. It is still there. You had half hoped that it would have got smaller. You put it back. At least it is in writing now.' },
        none: { is: 'opens', at: `${ABACUS}.vault`, says: 'Two keys, one turn each. You look in, and the guard looks away, so hard that one can hear it. You shut it again. Both of you nod.' },
      },
    }],
  }] },
  // ---- E066.1b, E073.2d. A strip of a map, bought at the window in the city
  { id: 'stripInTheWindow', more: [{
    id: CITY,
    things: { mapStall: { offers: [`${CITY}.strip`] } },
    tasks: [{
      id: `${CITY}.strip`, title: 'One of these is a map', land: 'redDust', when: { hours: [8, 20] },
      asks: ['Behind the three maps in the window hangs a string with three narrow strips on it. “Off-cuts,” says the card. “One sheet of Xuan paper each. Two of them are lovely.” A boy looks over the sill. “You may only have the one,” he says. “Otherwise you will know which.”'],
      parts: [
        { is: 'solve', says: 'What do you look at first, and what last?', turns: [
          { id: 'edge', label: 'Where the drawing stops' }, { id: 'shake', label: 'Whether the lines shake' }, { id: 'name', label: 'Whether there is a name on it' }, { id: 'fold', label: 'Where it has been folded' },
        ], right: ['shake', 'fold', 'edge', 'name'], wrong: '“That one?” says the boy, so kindly that you put it back. Whoever draws on foot shakes. Whoever walks by it folds it. And only then does one look at where it ends.' },
        { is: 'give', says: 'It is the plain one. It shakes, it has been folded in eight, and it stops in the middle of a path. The boy sighs. “One sheet,” he says.', gives: [[{ itemId: 'xuan_sheet', qty: 1 }]] },
      ],
      end: 'He takes it off the string and blows on it. “She sold us that herself,” he says. “The one on the roof. She said that we should hang it between two pretty ones, and see who comes.” On the back, very small, stands a well, and beside it: “cold. Do not tell everybody.”',
      keep: 'a strip of a map, folded in eight, with a well on the back',
      use: { is: 'map', place: 'redDust:lastCoolWell', name: 'The Last Cool Well' },
    }],
  }] },
  // ---- E038.1b. The walk of posts, set as one likes it
  { id: 'postsAsYouLike', more: [{
    id: TRIAL,
    things: { walk: { offers: [`${TRIAL}.slowPosts`, `${TRIAL}.oddPosts`, `${TRIAL}.quickPosts`] } },
    tasks: [
      {
        id: `${TRIAL}.slowPosts`, title: 'The posts, standing', land: 'azureFoothills', again: true, when: { hours: [6, 20] },
        asks: ['“Standing,” you tell the boy with the crank. He lets go of it, and sits on his hands. “Four breaths on each,” he says. “It is the one that nobody asks for. Everybody thinks that it is the easy one.”'],
        parts: [{ is: 'marks', inOrder: true, says: 'Seven posts. Stand still on each for four breaths before you go on.', marks: [
          { id: 'p1' }, { id: 'p2', after: 12 }, { id: 'p3', after: 12, says: 'On the short one your knee begins to talk. You let it.' }, { id: 'p4', after: 12 }, { id: 'p5', after: 12, says: 'A sack hangs in front of your nose, quite still. It is worse than when they swing.' }, { id: 'p6', after: 12 }, { id: 'p7', after: 12 },
        ], spoilt: { ground: 'You are down. “Which breath?” asks the boy. It was the third. “It is always the third,” he says.' } }],
        end: 'You get down, and the ground seems to you to be moving. The boy hands you his water. He does not say anything, and he does not turn the crank.',
        later: { asks: ['“Standing?” asks the boy, and sits on his hands.'], ends: ['This time it was the fourth post that was long. It is another one every day.', 'Warden Kuang has stopped with the rake in his hand. He goes on when you have got down.', 'The boy has breathed along with you. He has gone rather red.'] },
      },
      {
        id: `${TRIAL}.oddPosts`, title: 'The posts, every other one', land: 'azureFoothills', again: true, when: { hours: [6, 20] },
        asks: ['“Every other one,” you say. The boy with the crank looks along the posts and counts on his fingers. “One, three, five, seven,” he says. “And back on those that you left out. I have only seen it done from below.”'],
        parts: [{ is: 'marks', inOrder: true, says: 'One, three, five, seven, and home by six, four and two.', marks: [
          { id: 'p1' }, { id: 'p3', says: 'It is a long way to the short one, and then it is short.' }, { id: 'p5' }, { id: 'p7', says: 'Turn. Those that you left out are all looking at you.' }, { id: 'p6' }, { id: 'p4' }, { id: 'p2', says: 'Home. “Two,” says the boy, who has counted along.' },
        ], spoilt: { sack: 'That sack belongs to the post that you left out. It had felt passed over.', ground: 'You are down, exactly between two posts. “That is what is between them,” says the boy.' } }],
        end: 'On the way down you notice that you did not look at your feet once. You ought not to have noticed. You nearly miss the last step.',
        later: { asks: ['“Every other one?” asks the boy. He already has his fingers out.'], ends: ['He has counted wrong and you have not. He says that it was a test.', 'The post in the middle has worn a little hollow on one side. It is the side from which you come.', 'Two juniors have stood and watched. One of them is jumping over paving stones now.'] },
      },
      {
        id: `${TRIAL}.quickPosts`, title: 'The posts, before the sand is out', land: 'azureFoothills', again: true, when: { hours: [6, 20] },
        asks: ['“By the glass,” you say. The boy with the crank puts his hand into his sleeve and brings out a very small hourglass. It is for eggs. “Out and back,” he says. “I do not look at how you do it. I only look at the sand.”'],
        parts: [{ is: 'marks', inOrder: true, within: 55, says: 'Out to the last post and back again, before the glass is empty.', marks: [
          { id: 'p1' }, { id: 'p2' }, { id: 'p3' }, { id: 'p4' }, { id: 'p5' }, { id: 'p6' }, { id: 'p7', says: '“Half!” calls the boy.' }, { id: 'back1' }, { id: 'back2' }, { id: 'back3' },
        ], spoilt: { sack: 'That is what the sacks are for: for people who look at an hourglass.', ground: 'You are down. The boy turns the glass over again without being asked.' } }],
        end: '“There was some left,” says the boy. He shows it to you. It is about a pinch. He puts the glass away in his sleeve as if it had been he who ran.',
        later: { asks: ['The boy sees you coming, and turns the glass over once, to loosen the sand.'], ends: ['“A pinch and a half,” he says.', 'He has had an egg meanwhile. It was just right.', 'He holds the glass to the light. “I believe that it goes slower for you,” he says. “I shall have to ask her for another.”'] },
      },
    ],
  }] },
  // ---- E122.1c. The lamps of three guests, put right before the evening
  { id: 'lampsOfTheGuests', more: [{
    id: REST,
    people: { painter: { offers: [`${REST}.mend`] } },
    tasks: [{
      id: `${REST}.mend`, title: 'While you wait', land: 'soulValley', again: true, when: { hours: [9, 19] },
      asks: ['Three lamps stand on the painter’s table, with the names of three guests on them. “They want to go on tonight,” says Lantern painter Chu Yan, “and none of these burns as it should. Two of them I know. The third only smokes. You hold it up, and tell me why. I cannot see it, I always look at the swan.”'],
      parts: [
        { is: 'guess', tries: 2, says: 'He lights it. What is wrong with this one?', wrong: 'He tries it. It smokes. “No,” says Chu Yan, and waves the smoke away from the paper. “But now that is as good as new too.”', among: [
          { id: 'wick', label: 'The wick is too long', tell: 'The flame is as tall as a finger, and it nods. Above it the paper has already gone brown.' },
          { id: 'oil', label: 'There is water in the oil', tell: 'It spits. Between one spit and the next it burns quite well.' },
          { id: 'vent', label: 'The hole at the top is stopped up', tell: 'It burns beautifully for ten breaths, gets smaller and smaller, and then stands there and gasps. A moth has made its bed in the lid.' },
          { id: 'seam', label: 'The paper is open at the seam', tell: 'The flame leans over to the left, and always to the left, as if somebody were whispering to it from there.' },
        ] },
        { is: 'marks', inOrder: true, holding: 'lantern', says: 'Now it is put right, and all three are hung out where their owners will find them.', marks: [
          at('bench', 'You set it down on the bench and see to it. It takes as long as it takes to tell a short story, and he tells one. It is about a swan.'),
          at('eaveOne', 'The first belongs to a man who sells needles. It has a pocket for the needles.'),
          at('eaveTwo', 'The second has been mended so often that only the hook is old. The hook, says the painter, is the lamp.'),
          at('eaveThree', 'And yours. It hangs there, and burns, and does not smoke, and does not make anything of it.'),
        ], spoilt: {} },
      ],
      end: 'In the dusk the three of them come out of the inn, each unhooks a lamp, and they go off by three roads. You can see them for a long time. “There,” says Chu Yan. “That one is the swan.” From here it really is one.',
      later: {
        asks: ['There are three lamps on the table again. “Two of them I know,” says Chu Yan, and holds out the third to you.'],
        ends: ['The guest looks at his lamp, and at you, and turns the wick down by a hair himself. One does that. It only means thank you.', 'One of them is going up the Lamp Road. You see the light stop at the first bend, and go on.', 'Somebody has left an onion on the table for you, wrapped in paper. “She always pays in onions,” says Chu Yan.'],
      },
    }],
  }] },
  // ---- E021.2d. The stone of the first mill is lifted and dressed, once
  { id: 'dressTheStone', more: [{
    id: MILL,
    people: { hao: { offers: [`${MILL}.dress`] } },
    things: { mill: { text: [{ when: [{ did: `${MILL}.dress` }], says: ['The river comes down in three jumps, and the wheel takes it. The stone has another voice since it was dressed. It used to mutter. Now it says one word, over and over, and it says it clearly. Up in the beam, beside the dates of six other people, there is yours.'] }] } },
    tasks: [{
      id: `${MILL}.dress`, title: 'The stone has gone smooth', land: 'willowmere', when: { hours: [5, 19], done: [`${MILL}.start`] }, gives: { skill: 'forging' },
      asks: ['Miller Hao takes your hand, puts it on the sack, and rubs some flour between your fingers. It is warm, and it ought not to be. He points at the stone. He passes one palm over the other, quite smoothly, and shakes his head. “ONCE IN SEVEN YEARS,” he shouts. “TODAY.”'],
      parts: [
        { is: 'marks', says: 'First the wheel has to stand still, and stay like that.', marks: [
          at('firstWheel', 'You let the gate down, and the wheel goes round twice more out of habit. Then you push the beam through between the spokes. It is quiet in the first mill. You can hear Mrs Hao put down a cup in the house.'),
        ] },
        { is: 'solve', says: 'Now a stone as heavy as a buffalo has to be opened and cut. In what order?', turns: [
          { id: 'lift', label: 'Lift the stone on the screw' }, { id: 'turn', label: 'Turn it over on its back' }, { id: 'chalk', label: 'Go over it with red chalk' }, { id: 'lamp', label: 'Hold the lamp low across it' }, { id: 'strike', label: 'Strike where there is no shadow' },
        ], right: ['lift', 'turn', 'chalk', 'lamp', 'strike'], wrong: 'He has you by the collar before you have finished. He points at the stone, and at your hand, and then he counts your fingers for you, aloud. There are ten. He would like it to stay that way.' },
      ],
      end: 'The stone goes down again, and the water comes. For ten breaths there is only grit, and he throws that to the river. Then he holds your hand under the chute. It is cool, and as soft as a sleeve. He does not shout. He gives you the chisel, and points up at the beam, where the dates are.',
    }],
  }] },
  // ---- E019.1d. Lunch for the people in the field
  { id: 'fieldLunch', more: [{
    id: PADDY,
    people: { ji: { offers: [`${PADDY}.lunch`] } },
    tasks: [{
      id: `${PADDY}.lunch`, title: 'Lunch for nine, and one buffalo', land: 'willowmere', again: true, when: { hours: [9, 13], done: [`${PADDY}.pots`] }, gives: { skill: 'cuisine' },
      asks: ['“You know the pots now,” says Mother Ji, “so you can have the one that is lunch.” There are nine people in the field and one buffalo. Rice, greens, an egg for everybody, and something sour, because it is hot. “The buffalo does not get an egg,” she says. “He will tell you otherwise.”'],
      parts: [
        { is: 'solve', says: 'It all has to be ready at once, and be eaten standing up. What goes in when?', turns: [
          { id: 'rice', label: 'The rice, and the lid on' }, { id: 'eggs', label: 'The eggs, on top of the rice' }, { id: 'greens', label: 'The greens, for three breaths' }, { id: 'sour', label: 'The pickle, when the fire is out' },
        ], right: ['rice', 'eggs', 'greens', 'sour'], wrong: 'Mother Ji lifts the lid, looks, and lowers it again, as one does for the dead. “The hens can have that,” she says. “They will talk about it for years. From the beginning.”' },
        { is: 'marks', inOrder: true, holding: 'basket', says: 'Carry it out to them while it is hot. Along the bank, and not through the rice.', marks: [
          at('begin', 'They have seen you. Nobody stops working, but it all gets a little faster.'),
          at('third', 'Nine bowls on the bank, in a row. They wash their hands in the ditch and sit down with their feet still in the water.'),
          at('look', '“Who made that?” asks Ploughman Tu, with his mouth full. You say who. He looks at the bowl once more. “Hm,” he says, and holds it out to you.'),
        ], spoilt: { spilt: 'The basket has tipped over. The buffalo is there before you are. He had been standing ready.' } },
      ],
      end: 'There is one egg over. You all look at it, and nobody says anything, until the buffalo sighs.',
      later: {
        asks: ['Mother Ji already has the basket on the table. “Nine,” she says. “And him.”'],
        ends: ['“Less salt,” says one. “More,” says another. Both of them hold out their bowls.', 'They were already sitting on the bank when you came. They say that it was chance.', 'Somebody has put a flower into the empty basket. It has been slightly chewed.'],
      },
    }],
  }] },
  // ---- E102.1. What the lent things are good for elsewhere in the valley
  { id: 'lentAndUseful', more: [
    { id: 'soulValley:lampWard', people: { feng: { asks: [{ id: 'spoon', ask: 'Lend him the nun’s spoon', when: [{ lent: `${MARKET}.spoon` }], says: 'He stirs the congee for the third door with it, and tries it. He stops. “It tastes of something,” says Keeper Feng Kou. It is the same congee. He carries it in himself. When he comes back the bowl is empty, and he has washed the spoon, and is holding it as one holds a bird. “When does it have to be back?” he asks.' }] } } },
    { id: 'soulValley:lampOrchids', people: { yu: { asks: [{ id: 'umbrella', ask: 'Show her the umbrella', when: [{ lent: `${MARKET}.umbrella` }], says: 'You have to show her how it opens. She stands under it among the orchids, in the dry, and listens. “Is it doing it now?” asks Little Rain. No, you say. She waits. “It is very good at waiting,” she says. She goes along the whole of the fifth row with it, and holds it over each of them for a little.' }] } } },
    { id: 'soulValley:townGorgeHead', people: { shen: { asks: [{ id: 'whistle', ask: 'Show him the soldier’s whistle', when: [{ lent: `${MARKET}.whistle` }], says: 'Rope Father Lushan turns it over, and looks for the place where teeth have been. There is none. “Never blown,” he says. You say that nine people are alive because of it. He nods. He puts it to his lips himself, at the edge, and does not blow. He stands like that for some time. “That is how one does it,” he says, and gives it back.' }] } } },
    { id: 'soulValley:lampInner', people: { shuian: { asks: [{ id: 'key', ask: 'Ask her what the key is for', when: [{ lent: `${MARKET}.key` }], says: 'She reads all the notes on it, down to the last. “Not for here,” says Keeper Shui An. “None of mine is locked.” Then she takes a brush and writes a note of her own, and ties it on behind the others. You read it outside. “Not the plain door,” it says. “That one was open.”' }] } } },
  ] },
  // ---- E059.1c. Vinegar made to order, from one's own rice
  { id: 'vinegarToOrder', more: [{
    id: ZHUO,
    people: { mai: { works: [{ is: 'order', maker: `${ZHUO}.yard`, label: 'Bring her rice for vinegar', when: [{ did: `${ZHUO}.turn` }] }] } },
    makers: [{
      id: `${ZHUO}.yard`, place: ZHUO, who: 'mai', name: 'The yard of the Zhuo family',
      says: '“You bring the rice, and I find it a jar,” says Zhuo Xiaomai. “Not that one, that one is sulking. It takes as long as it takes, but I can tell you when to come. Do not tell the cooks that I do this for people. They all think that they are the only one.”',
      makes: [
        { what: 'wine_yeast', n: 3, uses: [['spirit_rice', 4]], hours: 12 },
        { what: 'rice_vinegar', n: 5, uses: [['spirit_rice', 6]], hours: 48 },
      ],
      done: '“Here,” says Xiaomai, and holds it to your ear first. “It has stopped talking. That means that it is ready, or that it is offended. I tasted it. It is ready.”',
    }],
  }] },
  // ---- E061.2. What the storm has broken off the red trees
  { id: 'redWindfall', more: [{
    id: ORCHARD,
    people: { ge: { offers: [`${ORCHARD}.windfall`] } },
    tasks: [{
      id: `${ORCHARD}.windfall`, title: 'What the wind has let go', land: 'redDust', again: true, when: { every: { days: 10, on: 4 }, hours: [6, 19], done: [`${ORCHARD}.bank`] }, pay: { itemId: 'ironwood' },
      asks: ['“I prune,” says Old Ge. “That is for the tree. No tree here is felled for timber. But every ten days or so the wind goes through and tries them all, and what it gets, it leaves lying.” He gives you a cord. “Only what lies on the ground. If it is still holding on by so much as a splinter, then it has not finished.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'bundle', says: 'Go along the rows, and take up what lies there.', marks: [
        at('thick', 'A branch as long as your arm. It is red all through, and so heavy that you look to see whether an arrowhead is in it. There is.'),
        at('thin', 'Here one is hanging by a strip of bark. You put your hands behind your back and go on.'),
        at('last', 'By the last tree three pieces lie side by side, very neatly. Old Ge is looking at the sky.'),
      ], spoilt: {} }],
      end: 'He takes out the smallest piece, and puts it back under its tree. “So that it knows where the rest has gone,” says Old Ge. The remainder is yours.',
      later: {
        asks: ['“It went through last night,” says Old Ge, and holds out the cord to you. “I lay there and listened to who let go.”'],
        ends: ['There was an arrowhead in this one too. He keeps them in a jar, and does not count them.', 'It is not much today. “They are holding on,” says Old Ge. He seems pleased.', 'One piece has already put out a leaf, lying there. You leave that one.'],
      },
    }],
  }] },
  // ---- E005.2b, .2c. The long rod and the hand net
  { id: 'rodAndNet', more: [{ id: HERON, people: {
    eel: { asks: [{ id: 'rod', ask: 'Show the long rod', when: [{ lent: `${HERON}.rod` }], says: '“That one,” you are told. “Not for fish. There is a ring on the bell post out there, under the water, and only that rod gets to it from the boat. You hook it, and pull once. If the bell answers, then the post is still standing straight.” You try it on your way out. It answers.' }] },
    cao: { works: [{ is: 'gift', likes: ['hand_net'], says: 'Fishwife Cao pulls at one knot, and then at the next. “A finger apart,” she says. “You made that yourself. One can tell by this one here. You were thinking of something else.” The old net goes under the table for the cats, and yours goes on the hook.' }] },
  } }] },
  // ---- E018.2a, .2b. The eel basket, the sleeve, and an eel prepared
  { id: 'eelSupper', more: [{
    id: REED,
    people: { bian: { offers: [`${REED}.supper`], asks: [{ id: 'sleeve', ask: 'Put on the long sleeve', when: [{ lent: `${REED}.sleeve` }], says: 'She ties it for you behind the neck, and pulls it straight, as one does for a child on a feast day. “With that on he will not feel who you are,” says Eel Woman Bian. “So it is for the nets, and for strangers. When you go to say good morning to him, you take it off.”' }] } },
    tasks: [{
      id: `${REED}.supper`, title: 'An eel, from the basket to the plate', land: 'willowmere', when: { hours: [15, 21], done: [`${REED}.eels`] }, gives: { skill: 'cuisine' },
      asks: ['“You have had your arm in,” says Eel Woman Bian. “Now you may do it the lazy way.” She puts a basket into your arms. It has a mouth like a funnel. “They go in because it is dark, and they stay because it is dark. Down with it this evening. And up before the herons are.”'],
      parts: [
        { is: 'marks', inOrder: true, holding: 'basket', says: 'Put the basket down by the landing, with its mouth to the wall.', marks: [
          at('basket', 'It goes down with a gulp, and then the string goes down after it, for longer than you had expected.'),
        ] },
        { is: 'marks', nextDay: true, says: 'Pull it up again.', marks: [
          at('basket', 'It is heavier than it was. Something in there turns over once, slowly, like somebody who has been woken too early.'),
        ] },
        { is: 'solve', says: 'She has put the board out, and the salt, and has lit something under the hood that smells of old trees. “So,” she says. “You say it to me.”', turns: [
          { id: 'smoke', label: 'Into the smoke, over the old wood' }, { id: 'sorry', label: 'Say sorry to it' }, { id: 'skin', label: 'Off with the skin, like a stocking' }, { id: 'salt', label: 'Rub it with salt' },
        ], right: ['sorry', 'salt', 'skin', 'smoke'], wrong: '“No,” says Eel Woman Bian, and puts everything back where it was. “It would have been out of the door by now, and you would be on the floor.”' },
      ],
      end: 'You eat it with your fingers, standing up, on the landing. She puts the head back into the water. “So that they know,” she says. She does not say what.',
    }],
  }] },
  // ---- E019.1f. The harvest cart is loaded
  { id: 'loadTheCart', more: [{
    id: PADDY,
    things: { cart: { offers: [`${PADDY}.sheaves`] } },
    tasks: [{
      id: `${PADDY}.sheaves`, title: 'The top row', land: 'willowmere', again: true, when: { season: 'autumn', hours: [7, 18], done: [`${PADDY}.furrow`] }, gives: { body: true },
      asks: ['The cart is half full. Ploughman Tu stands on top, and holds down his hands. “From the far end first,” he says, “while you still have arms.” The buffalo has already been harnessed. She is asleep.'],
      parts: [
        { is: 'marks', inOrder: true, holding: 'bundle', says: 'Carry the sheaves in from the field.', marks: [
          at('far', 'You take three at once. It is a question of pride. One of them goes down the back of your neck.'),
          at('stone', 'Two, then. They rustle when you walk, and something small in there rustles too, and gets off.'),
          at('begin', 'The last ones are lying by the edge, and are quite warm on the upper side.'),
        ], spoilt: {} },
        { is: 'solve', says: '“And how do they go on?” asks Tu. “It is a mile to Millrace, and there is a hole in every yard of it.”', turns: [
          { id: 'rope', label: 'The rope over it, and the child' }, { id: 'outer', label: 'Round the edge, ears inward' }, { id: 'middle', label: 'The middle, higher than the edge' }, { id: 'top', label: 'The top row, across the others' },
        ], right: ['outer', 'middle', 'top', 'rope'], wrong: 'It holds for as long as it takes Tu to climb down. Then it all lies on the other side of the cart. The buffalo opens one eye.' },
      ],
      end: 'Tu cuts a notch into the tally for each sheaf, and a longer one, for lunch. The cart goes off along the bank, slowly, and nothing falls down until it is out of sight.',
      later: {
        asks: ['There is another cart. “There is always another one,” says Tu. “Until there is not. Then it is winter.”'],
        ends: ['There is straw in your collar until the evening. You find out that everybody has it.', 'The child on top has fallen asleep. They drive round the holes.', 'The field is very large, now that it is empty. The frog is sitting in the middle of it.'],
      },
    }],
  }] },
  // ---- E022.1e. The lowest step at the washing place
  { id: 'lowestStep', more: [{ id: GOOSE, things: { washing: { seat: 'The stone is warm from somebody. The water goes by just under your feet, and now and again a goose goes by on it, and looks at you from the side.' } } }] },
  // ---- E026.2a. The sluice is told of as well
  { id: 'sluiceIsTold', more: [{ id: 'willowmere:tipsyHeron', people: { storyteller: { asks: [{ id: 'sluice', ask: 'Ask what lies under the long dyke', says: '“Under it?” says the storyteller. “A ladder. You go along the dyke to where the grass is short, and there is an iron lid. My uncle kept the wheels down there for a year. He said that one half of the day it is a cellar, and the other half it is a lake, and that one ought to ask first which it is.”' }] } } }] },
  // ---- E031.2b, E034.2f, E047.1e. What is lent in the Azure Foothills, and who knows what it is for
  { id: 'lentInTheHills', more: [
    { id: BONE, people: {
      que: { asks: [{ id: 'coat', ask: 'Ask her about the coat with one sleeve', when: [{ lent: `${BONE}.box.coat` }], says: '“You put the arm with the sleeve in front,” says Mrs Que, “and go round the corners with that one first. The other arm is for the lamp. They bite at what is nearest, and they do not think it over.” She buttons it up for you, wrongly, and then again.' }] },
      boots: { asks: [{ id: 'whistle', ask: 'Let him try the bone whistle', when: [{ lent: `${BONE}.box.whistle` }], says: 'Pan Yi blows it. There is nothing to be heard. Then, a long way down behind the gate, something blows back, two notes, quite politely. He gives you the whistle. “It knows where we are now,” he says. Then he thinks about it. “But we know where it is, too.”' }] },
    } },
    { id: SHELVES, people: {
      junior: { asks: [
        { id: 'coat', ask: 'Put on the quilted coat', when: [{ lent: `${SHELVES}.store.coat` }], says: '“May I?” You nod, and are hit in the chest, not hard. Then comes a harder one. Behind the third you hear yourself laugh. “It is the first time that I have ever hit anybody,” you are told. “I always stop. With the coat on I do not have to.”' },
        { id: 'weights', ask: 'Show what you have on your ankles', when: [{ lent: `${SHELVES}.store.weights` }], says: '“On the stair, or at meals too? At meals too!” You are looked at with great respect. “You must not lift your feet. You have to let them hang, and move what they are hanging from. I found that out in my ninth year. You have found it out on the first day.”' },
      ] },
    } },
    { id: SWORD, people: { heng: { asks: [{ id: 'rope', ask: 'Ask whether the rope is long enough', when: [{ lent: `${SHELVES}.store.rope` }], says: '“For what?” The rope is looked at, and then the edge. “To the first ledge. There are eleven swords lying on it that somebody let go of. You may look at them. They stay there. Everybody who comes here ought to see once what it looks like when one holds on to the wrong thing.”' }] } } },
    { id: MOUNT, people: {
      lu: { asks: [{ id: 'stick', ask: 'Ask whose the nine notches are', when: [{ lent: `${MOUNT}.sticks.stick` }], says: '“She came every autumn,” says Innkeeper Lou. “After the ninth she stayed up there. I had the stick by the door for a year, in case. Then a boy came who had a bad knee, and I gave it to him. He brought it back. They all bring it back.”' }] },
      mao: { asks: [{ id: 'hat', ask: 'Go past him in the broad hat', when: [{ lent: `${MOUNT}.sticks.hat` }], says: 'Sergeant Mao salutes. He has never done that before. You are already through the gate when he comes after you. “Excuse me, Elder,” he says, “but is that a goat?” There is no goat. He looks under the brim. “Oh,” says Sergeant Mao. “It is you. Well. It could have been.”' }] },
    } },
  ] },
  // The eighth of them, a group of its own since the owner read it a second time: the game has no months of ours.
  { id: 'ironShoes', more: [{ id: MOUNT, people: {
      qing: { asks: [{ id: 'shoes', ask: 'Ask her about the shoes with iron teeth', when: [{ lent: `${MOUNT}.sticks.shoes` }], says: '“For the rock? Take them off,” says Lou Qing. “With those you hear only the iron. You have to hear the stone. They are for the stair, in midwinter, between the bell and the landing. I went down that bit once on my back. I was very fast.”' }] },
  } }] },
  // ---- E031.3. The gate of the Withered Bone while it is open
  { id: 'gateIsOpen', more: [{ id: BONE, things: { seal: { text: [
    { when: [{ open: 'witheredBone' }], says: ['It is open. There is a light between the ribs, low down, and the stone is warm. You can read it without standing still: who may go in, and until when, and that it is sorry about the smell. The smell is really quite strong today.'] },
  ] } } }] },
  // ---- E068.1d, E079.1a. A night in the stable for a beast of one's own
  { id: 'nightInTheStable', more: [{
    id: STABLE,
    people: { gan: { offers: [`${STABLE}.boarder`] } },
    things: { board: { text: [{ when: [{ did: `${STABLE}.boarder` }, { mount: true }], says: ['There is a twelfth line now, and it stays, whether anybody is in or not. It gives the name that yours has here, and what it gets. Under what it says that it gets, somebody has drawn a second bucket.'] }] } },
    tasks: [{
      id: `${STABLE}.boarder`, title: 'One more for the night', land: 'redDust', again: true, when: { mount: true, hours: [16, 22] }, gives: { skill: 'beastTaming' },
      asks: ['“That one is yours?” says Stable Boy Gan. He is not looking at you. He has walked once all the way round, and is holding out his hand, flat, with nothing in it. “It may stay the night. It costs a bucket of water, and you carry it. And you do the feet. I do not do feet for people who have hands.”'],
      parts: [
        { is: 'marks', inOrder: true, holding: 'bucket', says: 'Bring the water, and do not run.', marks: [
          at('strong', 'The boarders look over the door, all eleven, one behind the other. Nobody makes room.'),
          at('quick', 'It gets the place by the wall. It smells the straw, and then what was there before, and then you.'),
          at('slow', 'It drinks. All along the row the others begin to drink as well. “They always do that,” says Gan.'),
        ], spoilt: { spilt: 'You ran. Half of it is in your boot. Eleven heads turn away, out of politeness.' } },
        { is: 'solve', says: '“And now?” says Gan, and sits down on the bucket. “What comes first?”', turns: [
          { id: 'feet', label: 'The feet, one by one' }, { id: 'straps', label: 'Everything off that has a strap' }, { id: 'feed', label: 'The feed' }, { id: 'back', label: 'The back, with a handful of straw' },
        ], right: ['straps', 'back', 'feet', 'feed'], wrong: '“Ask it,” says Gan. You do. It puts its foot down on yours, not hard, and leaves it there until you have thought it over.' },
      ],
      end: 'Gan writes something on the slate and wipes it out again, twice. “It has told me what it wants to be called here,” he says. “That is nobody’s business.” It is asleep already, or wants you to think so. It will be beside you again as soon as you call.',
      later: {
        asks: ['Gan has already forked over the place by the wall. “I heard you coming,” he says. “I mean, not you.”'],
        ends: ['Last year’s camel has put her head over the partition. They stand like that, and do not talk.', 'There is an apple in the straw. Gan says that he knows nothing about it.', 'When you leave nobody looks up. That is how one sees that it is at home here.'],
      },
    }],
  }] },
  // ---- E117.1. The mirror has learned what you have learned
  { id: 'mirrorKnows', more: [{ id: 'soulValley:lampMirror', people: { heng: { asks: [{ id: 'arts', ask: 'Ask whether it knows what you have learned', says: '“All of it,” says Warden Jing Heng. “Whatever you have in your arms when you go in, it has in its own. If you learn a new stroke in the morning, then it can do it in the morning. One of the elders practised for a year in secret, so as to surprise it.” She folds a blanket. “It had practised as well. In secret.”', when: [{ did: 'soulValley:lampMirror.face' }] }] } } }] },
  // ---- What somebody without a beast to ride is told. The words stand with their conditions (tasks/run.ts, spots/run.ts), so nothing is laid
  // over a place here. Whatever asks for a mount needs this yes as well (waiting.test.ts): the first is nightInTheStable.
  { id: 'riders', more: [] },
];
