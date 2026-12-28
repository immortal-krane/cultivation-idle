// DRAFTS: the second layer of the Leviathan Coast (docs/world-plan/improve/HOW.md): its twelve places and its six settlements. Nothing of
// the game may import this file.
import type { DepthDef, GroundDef, LotDef, MadeDef, Goods, Rung, SparWay } from '../../../data/steamWorks';
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';
import type { Ask } from '../types';

const L = 'leviathanCoast';
const GARDEN = `${L}:shelteredGarden`, DRIFT = `${L}:driftrow`, SHIP = `${L}:shipOnTheHill`, WOMAN = `${L}:womanWhoFishesWithoutALine`;
const WEIGH = `${L}:weighingHouse`, PINES = `${L}:houseUnderThePines`, SKINS = `${L}:shedSkins`, CAVE = `${L}:thirdTideCave`;
const STREET = `${L}:streetBehindTheGate`, WATER = `${L}:standingWater`, BLUE = `${L}:blueFireOnThePines`, BOAT = `${L}:manWhoOwesABoat`;
const TIDE = `${L}:townTidewatch`, RIB = `${L}:townRibstead`, DEW = `${L}:townDewfield`, GRASS = `${L}:townSaltgrass`, SHELF = `${L}:townStoneshelf`, GULL = `${L}:townGullwatch`;

const at = (id: string, says: string, after?: number): Mark => ({ id, says, ...(after ? { after } : {}) });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const made = (what: string, n: number, hours: number, uses: Goods, bond?: number): MadeDef => ({ what, n, hours, uses, ...(bond ? { bond } : {}) });
const lot = (id: string, right: string, says: string, why: string): LotDef => ({ id, right, says, why });
const depth = (name: string, minutes: number, says: string, hint: string, when?: Ask[], topic?: string): DepthDef<Ask> => ({ name, minutes, says, hint, ...(when ? { when } : {}), ...(topic ? { topic } : {}) });
const rung = (name: string, who: string, edge: number, right: SparWay, tell: string, wins: string, loses: string, gives?: Rung['gives']): Rung => ({ name, who, edge, tell, right, wins, loses, ...(gives ? { gives } : {}) });
const ground = (id: string, name: string, dao: GroundDef<Ask>['dao'], kind: GroundDef<Ask>['kind'], says: string, ...depths: DepthDef<Ask>[]): GroundDef<Ask> => ({ id, place: id.slice(0, id.lastIndexOf('.')), name, dao, kind, says, depths });
const FIRST = 'Sit down. Nothing else is asked.';

export const MORE: More[] = [
  // ---- 392. The Sheltered Garden: its wall, its bees, its beds, and whose hands the gardener has
  {
    id: GARDEN,
    things: { gardener: { offers: [`${GARDEN}.hands`] } },
    newThings: [
      { id: 'gap', by: 'tank', name: 'Slats in the broken wall', use: 'Look how they turn', offers: [`${GARDEN}.slats`], text: [
        { says: ['There is a gap in the wall, and in the gap hang eleven slats of black wood, on pins. When the wind comes off the snow they ought to close. Four of them do. Behind the other seven the grass lies flat.'] },
        { says: ['A gust comes down off the snow. Eleven slats turn over, one after another, like somebody riffling a book, and shut. Not a leaf moves in the beds. Then they open again, to see whether it has gone.'], when: [{ did: `${GARDEN}.slats` }] },
      ] },
      { id: 'log', by: 'sixth', name: 'A hollow log, humming', use: 'Listen to it', offers: [`${GARDEN}.feather`], works: [{ is: 'leave', kind: 'hive', as: 'log', label: 'See to the log' }], text: [
        { says: ['They are the only bees in a hundred miles of snow. They are small and dark, and fly in short stages, with a rest on every stone.'] },
        { says: ['They have found the third bed. One of them comes out of a flower backwards, quite white with it, and has to sit down.'], when: [{ did: `${GARDEN}.feather` }] },
      ] },
      { id: 'spare', by: 'sixth', name: 'The first bed, cleared', use: 'Kneel down', hidden: { until: [{ did: `${GARDEN}.slats` }], hint: 'The first bed is a tangle, and the wind lies on it. Nothing would stand up in there.' }, works: [{ is: 'grow', as: 'spare', label: 'See to the bed', crops: ['spiritGrass', 'jadeGinseng', 'frostOrchid', 'earthMarrow'] }], text: [{ says: ['When you had mended the wall the gardener came past this bed with the can. It stopped. It had never stopped here before. The bindweed was gone in the morning, and a small flat stone lay at the end, as one puts out a cushion for a guest.'] }] },
    ],
    changed: [{ id: 'slatsWhole', when: [{ did: `${GARDEN}.slats` }], by: 'tank' }],
    tasks: [
      {
        id: `${GARDEN}.slats`, title: 'Eleven slats against the wind', land: L, gives: { skill: 'farming' }, when: { realm: 2, done: [`${GARDEN}.round`] },
        asks: ['Every slat has a pin, a cord and a small weight, and each pulls the next one over. So the wind itself shuts the gate against the wind. Seven of them hang loose. The weights lie in the grass underneath, green with moss. The gardener has stopped beside you with its can. It is as near to asking as it can get.'],
        parts: [
          { is: 'marks', says: 'Look at one that still works, from the wall side.', inOrder: true, marks: [at('pin', 'First the pin. Everything else hangs from it.'), at('cord', 'Then the cord goes through the eye of the slat, and out to its neighbour.'), at('weight', 'The weight comes last. It pulls all of it tight. Without the neighbour it would only pull the slat off its pin.')] },
          { is: 'solve', says: 'Now one that does not.', right: ['clean', 'pin', 'cord', 'tie', 'weight'], wrong: 'It flaps, and comes off, and the wind has it. The gardener goes after it over the beds, on tiptoe, and brings it back to you.', turns: [{ id: 'weight', label: 'Hang on the weight' }, { id: 'tie', label: 'Tie it to the next slat' }, { id: 'pin', label: 'Put in the pin' }, { id: 'clean', label: 'Clean out the hole' }, { id: 'cord', label: 'Thread the cord' }] },
        ],
        end: 'You do all seven. Then you wait for a wind, the two of you, with your heads on one side. It comes. The slats go over, tock, tock, tock, and it is quite still. The gardener looks up. For the first time in goodness knows how long its hat has not moved.',
      },
      {
        id: `${GARDEN}.feather`, title: 'What the bees leave out', land: L, again: true, gives: { skill: 'farming' }, when: { realm: 2, hours: [8, 17], done: [`${GARDEN}.weed`] },
        asks: ['The bees do the second bed and the fourth. They will not go to the third, since something sleeps in it, and the sixth has got one flower in ten years, and they have not been told. Someone used to do it by hand. There is a feather in a crack of the tank, with yellow on the tip.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'feather', marks: [at('fourth', 'You go round in the open flower, once, gently, as one stirs tea for somebody who is ill.'), at('third', 'You lean over. It is a hedgehog. It is snoring. You do the flowers above it.', 4), at('third2', 'And from this one to its neighbour. They have stood next to each other for years, and never met.', 4), at('sixth', 'The pale one has nothing to take, and nothing to give yet. You touch it all the same. The gardener has taken off its hat.', 4)], spoilt: { shook: 'You shook it. It is a small yellow cloud, and goes over the wall. The gardener hands you another feather. It has several.' } }],
        end: 'You put the feather back in its crack. A bee has followed you all the way round, to see how it is done.',
        later: { asks: ['The feather is in its crack. Somebody has washed it, and set it to dry with the point up.'], ends: ['The hedgehog has turned over. That is all that has happened, and both of you noticed.', 'There are pods on the third bed. The gardener counts them with one finger, and then it counts them for you.'] },
      },
      {
        id: `${GARDEN}.hands`, title: 'Whose hands it has', land: L, when: { realm: 2, done: [`${GARDEN}.key`] },
        asks: ['It walks like somebody. You have watched it for a good while now: it favours the left knee, and before it bends down it puts a hand on its back. Wood has no back. So it was shown how, by a person who had one. It stands still for you, and lets you look.'],
        parts: [
          { is: 'marks', says: 'Look at it as one looks at a letter.', marks: [
            at('hat', 'Inside the hat, in the band, there are three grey hairs. The hat was not made for it.'),
            at('fingers', 'Two of the fingers have been replaced. The new ones are of a different wood, and better made. Somebody had learned more in between.'),
            at('back', 'Between the shoulders, beside the key, it says in small letters: “So that you need not bend.”'),
          ] },
          { is: 'choose', says: 'So she had a bad back, and a garden. Somebody who loved her made her a pair of hands. It learned her round by walking behind her. Then one day it walked in front. What do you do for it?', options: [
            { id: 'tell', label: 'Tell it that you have understood', says: 'You say it out loud, feeling foolish. It ticks. Then it takes your elbow, and walks you to the sixth bed at her pace, with her knee, and the two of you stand there for as long as she used to.' },
            { id: 'knee', label: 'Oil the knee', says: 'It bends it, and straightens it. It goes off without a limp. At the second bed it stops, and turns round, and begins to favour the left again, on purpose. You ought to have known.' },
            { id: 'hat', label: 'Put the hairs back in the band', says: 'You put them back just as they were. It has held its breath, or it has stopped, for it comes to the same. Then it puts on the hat with both hands, the way one does with somebody else’s.' },
          ] },
        ],
        end: 'It picks up the can. It has the second bed to do. There is no more in its spring than there was, and still it seems to you to be going a little faster, like somebody who has been talked about kindly.',
      },
    ],
  },
  // ---- 393 and 410. Driftrow, and the day a house goes up
  {
    id: DRIFT,
    people: {
      zhou: {
        lines: [
          { says: 'You said “rudder” before I had got my hand on it. I always have to turn it over. Now I shall have to be right about the shelves.', when: [{ eye: `${DRIFT}.timber`, of: 2 }] },
          { says: 'Today! Today, today. Do not talk to me, talk to the ropes. Have you eaten? Then take that corner.', when: [{ event: 'frameDay' }] },
        ],
        asks: [{ id: 'keel', ask: 'Tell him how the hill ship is joined', says: '“Not ONE nail?” says Zhou. He sits down on the step that was a rudder. “So they had meant to take her apart again. And carry her. Over something.” He looks up at his own village, all fourteen of it, nailed together out of the hurry of other people. “From now on we shall use pegs,” says Zhou.', when: [{ knows: `${SHIP}.keels` }] }],
        offers: [`${DRIFT}.roof`],
        works: [{ is: 'judge', eye: `${DRIFT}.timber`, label: 'Sort timber with him' }, { is: 'order', maker: `${DRIFT}.yard`, label: 'Have something made of it' }],
      },
      haitang: { works: [{ is: 'supply', house: `${DRIFT}.street`, label: 'Ask what the village is short of' }] },
      jin: { works: [{ is: 'bench', craft: 'cuisine', label: 'Cook on her stove' }] },
    },
    newThings: [
      { id: 'yard', by: 'boards', name: 'The timber yard', use: 'Clear a space on the bench', works: [{ is: 'craft', craft: 'boats', label: 'Work wood for boats' }, { is: 'bench', craft: 'woodcutting', label: 'Take up the saw' }], text: [{ says: ['There are four heaps: Houses, Boats, Shelves, and Sorry. The last is for the stove. A dog lies on Shelves.'] }] },
      { id: 'newLane', by: 'shrine', name: 'A lane that was not there', use: 'Walk along it', hidden: { until: [{ supplied: `${DRIFT}.street`, of: 1 }], hint: 'There is mud from door to door, with a plank across the worst of it.' }, text: [
        { says: ['It is made of deck planks, laid side by side, and it goes from door to door. One can still see where the hatches were. The children play that they fall in.'] },
        { says: ['There is a lamp now at each end of the lane, and a rail on the sea side, with a rope through it. Granny Seven goes along it every evening, there and back. She says that it is the promenade.'], when: [{ supplied: `${DRIFT}.street`, of: 2 }] },
        { says: ['At the end of the lane is a door. There is no house to it yet. Over it hangs a board without a name, and under it, in Haitang’s writing: “For whoever comes next.”'], when: [{ supplied: `${DRIFT}.street`, of: 3 }] },
      ] },
      { id: 'coals', by: 'boards', name: 'A cold hearth', use: 'Look at the four stones', hidden: { until: [{ event: 'frameDay' }], hint: 'There is an empty plot at the end of the row, and four stones laid out on it.' }, offers: [`${DRIFT}.coal`], text: [{ says: ['It is only four stones and a hook, and the house round it is still lying on the beach. But they have swept it.'] }] },
    ],
    changed: [
      { id: 'laneLaid', when: [{ supplied: `${DRIFT}.street`, of: 1 }], model: 'boardwalk', by: 'shrine' },
      { id: 'laneLamps', when: [{ supplied: `${DRIFT}.street`, of: 2 }], model: 'postLanternCream', by: 'shrine' },
    ],
    eyes: [{
      id: `${DRIFT}.timber`, place: DRIFT, name: 'What it is going to be', skill: 'woodcutting', ranks: ['Carries the other end', 'May knock on it', 'Is asked before the saw'],
      says: 'It comes up the beach wet and black, and it has been something. In Driftrow they do not ask what it was. Zhou knocks on it, and holds his ear to it, and looks at you. “Well?” he says. “What does it want to be?”',
      answers: [{ id: 'house', label: 'A house' }, { id: 'boat', label: 'A boat again' }, { id: 'shelf', label: 'A shelf' }, { id: 'fire', label: 'The stove, and sorry' }],
      lots: [
        lot('mast', 'house', 'It is as long as four men and as straight as a rule. There is a crack in it at the foot. When you knock at the one end it rings at the other.', 'It is a ridge beam. The crack was from standing up in the wind. Lying down, it will never think of it again.'),
        lot('worm', 'fire', 'It looks sound. You press it with your thumb, and it goes in as into cake. There are holes in it as round as peas.', 'The worm has had it, and has left the paint. Mind your thumb. Sorry.'),
        lot('knee', 'boat', 'It grew like that, in one piece, bent like an arm that is leaning on a table. The grain goes round the corner with it.', 'Nobody can saw that. It took a tree sixty years. It has to hold up a deck, it knows nothing else.'),
        lot('hatch', 'shelf', 'It is thin, and dry, and flat, with a ring in it. There are marks of knives all over it, and one of an onion.', 'It has had a table life already. It is too thin to hold anybody up, but it will hold up cups.'),
        lot('plank', 'boat', 'A long plank, with a slight bend, and pitch in the seam. You try to straighten it across your knee. It does so, and then goes back.', 'It has been steamed, and still remembers what for. Do not make a wall of that. It would sulk, and let in the rain.'),
        lot('beam', 'house', 'It is squared, black and so heavy that two carry it badly. The nail holes are all at one end.', 'It is oak off a gun deck. It has only been hurt in one place. That end goes into the ground.'),
        lot('salt', 'fire', 'It is a fine, thick board, as white as bone. It has split all the way down, in twenty places, and each split goes right through.', 'The sun had it after the sea did. There are twenty boards in it now, and none of them any use. It burns green, though. The children like that.'),
        lot('drawer', 'shelf', 'It is part of a drawer. Somebody has written on the underside, “Not yours, Min.”', 'Cabin wood, planed on both sides. We shall leave the writing where it is, and put it where one sees it from below.'),
        lot('rib', 'house', 'A pair of ribs, still bolted at the top. They stand up by themselves, if one spreads them.', 'That is a gable. It has been going about upside down until now, that is all.'),
      ],
      gives: [{ skill: 'woodcutting' }],
    }],
    makers: [{ id: `${DRIFT}.yard`, place: DRIFT, who: 'zhou', name: 'Out of something else', says: '“New wood?” says Zhou. “I do not know how to talk to it.” He will take yours, all the same, and put it with some of his, so that it has company.', done: 'He has left one old nail hole in it. “So that it can breathe,” says Zhou. He means that he likes to be able to see it.', makes: [made('boat_plank', 2, 2, [['spirit_wood', 5]]), made('wooden_parts', 3, 1, [['spirit_wood', 7], ['copper_ore', 3]]), made('ironwood_arrow', 5, 2, [['ironwood', 2], ['spirit_wood', 1]]), made('boat_tank', 1, 4, [['boat_plank', 2], ['boat_pitch', 2]])] }],
    supplies: [{ id: `${DRIFT}.street`, place: DRIFT, name: 'Haitang’s other book', says: 'The first book is for ships. In the second she writes down what is missing: “A step. A gutter. Something to walk on that is not mud.” She goes from door to door with it. The sea brings most of it in the end, she says, but it does not bring it in order.', wants: [
      { goods: [['spirit_wood', 25]], says: 'Wood, simply. “It has stopped being stormy,” says Haitang. She sounds as if it had stopped raining on a farm.' },
      { goods: [['ironwood', 6]], says: 'Ironwood, for posts. It goes down a hand every year, whatever one stands on this beach.' },
      { goods: [['boat_pitch', 10], ['pine_resin', 10]], says: 'Pitch, for eleven roofs. They were all bottoms once, and were tight from the other side.' },
      { goods: [['twisted_rope', 10]], says: 'Rope for the rail. Sao Mei is walking as fast as she can.' },
    ], ranks: ['There is something to walk on', 'There is a promenade', 'There is a door for the next one'], thanks: ['They have laid the first plank of a lane. It begins in front of the teahouse. You are to be the first to walk on it, and there is a goat behind you.', 'There are two lamps, and a rail. Haitang has crossed out half a page. She has done it with a ruler.', 'She shows you the page. There is nothing left on it. She does not know what to do with her pencil. Then she writes at the top, “Things that we have,” and begins with the doors.'] }],
    tasks: [
      {
        id: `${DRIFT}.roof`, title: 'It let in the sea', land: L, sub: 'Zhou the carpenter', again: true, pay: { itemId: 'boat_plank' }, when: { hours: [6, 19] },
        asks: ['It blew last night, as it does, and one of the roofs has remembered that it was a ship, and tried to go. “They always lift at the same corner,” says Zhou. “The one that was the bow.” He gives you the hammer, and the pegs to put between your teeth. The people underneath have moved the bed, and are cooking under an umbrella.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'hammerAndPegs', marks: [at('ladder', 'It is a ship’s ladder. It is made for going the other way.'), at('bow', 'You lie down flat on the corner. It is like holding a large animal that is dreaming.'), at('seam', 'Pitch in the seam, with your thumb. It is the best tool there is, and you have two.', 6), at('peg', 'Three pegs. At the third it gives a sigh, and is a roof.', 6)], spoilt: { slipped: 'You have slid down, and off, and into the rain barrel. They hand you up a towel, out of the window, and then a bun. Up again.' } }],
        end: 'You look out over the ridge. From here one can see it: fourteen hulls, side by side, with their bows to the weather. It is quite a fleet.',
        later: { asks: ['“She has been trying again,” says Zhou. He says it with some pride. This time it is the Good Fortune. He does not say which.'], ends: ['Underneath somebody knocks on the ceiling with a spoon, to say that it is dry now, and thank you, and soup.', 'Under the old pitch you find another thumb. It is a small one. You put yours beside it.'] },
      },
      {
        id: `${DRIFT}.coal`, title: 'A coal from every house', land: L, sub: 'The people of the row', when: { hours: [7, 18] },
        asks: ['A house has to have a fire before it has a roof, they say here, or it does not know what it is for. So somebody goes along the row with a pot, and every hearth gives a coal. It is never anybody from the new house. It is whoever has come the furthest. They have all looked round, and they are all looking at you.'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'firePot', marks: [at('seven', 'Granny Seven picks hers out with her fingers. “A small one,” she says. “It is a good eater.”'), at('patience', 'At Second Patience they cannot agree which one, and give you two.'), at('goose', 'At the Contrary Goose nobody is at home. There is a coal on the step, on a saucer.'), at('hearth', 'They are all in the pot, and one cannot tell them apart any more.')], spoilt: { out: 'You stood still to talk. They have gone grey. Granny Seven blows on her hearth without a word, and you begin again.' } },
          { is: 'choose', says: 'You tip them out between the four stones. It smokes. Then it burns, in the middle of an empty beach, with no house round it. They ask you to say something.', options: [
            { id: 'warm', label: '“Be warm.”', says: 'They nod. It is thought to be quite long enough. Somebody has brought a pan.' },
            { id: 'late', label: '“Leave a light on for whoever is late.”', says: 'It is so quiet that you can hear the ropes. Then Zhou turns to the two whose house it is. “That one is for you to do,” he says. There has been a lamp in that window every night since.' },
            { id: 'names', label: 'Say the names of the houses it came from', says: 'You say them, all the ones that you can remember. When you stick, forty people help. It takes as long as a coal takes to catch. Haitang has written it down, with the date.' },
          ] },
        ],
        end: 'By evening there is a house round it. They have built it so that one step inside the door there is a place to stand with a pot. It is known as yours.',
      },
    ],
  },
  // ---- 394 and 411. The Ship on the Hill, and its crew
  {
    id: SHIP,
    people: { lu: {
      lines: [
        { says: 'You have been under her. I heard you knocking. I have not been down there in twenty-six years, a captain does not look at his ship from below. Is it all right? No. Do not tell me. Is it?', when: [{ did: `${SHIP}.keel` }] },
        { says: 'Permission granted! Permission granted! PERMISSION GRANTED! I have to say it for each of them. Hold my hat.', when: [{ event: 'crewAboard' }] },
      ],
      asks: [
        { id: 'badges', ask: 'Tell him whose the badge in the hold is', says: '“The side that was in a hurry,” says Captain Lu. “So he had cut it off. He came aboard at night, with no luggage, and paid in advance. He was a very good hand with an onion.” He thinks. “He comes at the new year. He is the one who always asks whether anybody else has been asking.” He shuts the chest. “Nobody has,” says Captain Lu.', when: [{ knows: 'fallenBattlefield:orderOfTheLevelGrave.badges' }, { did: `${SHIP}.dent` }] },
        { id: 'cat', ask: 'Tell him that you have found the cat', says: '“Grey?” he says. “With a white foot?” You tell him that there are five of them, in the sail locker, and four have a white foot. He has to hold on to something. “So the cook’s cat was a lady,” says Captain Lu. “That is why she did not come when I called her Admiral.” It goes into the log.', when: [{ depth: `${SHIP}.hold`, of: 2 }] },
      ],
      offers: [`${SHIP}.dent`], works: [{ is: 'rooms', inn: `${SHIP}.hammocks`, label: 'Ask for a hammock' }, { is: 'gift', likes: ['beast_feed', 'lotus_root_congee', 'boat_lantern'], says: '“For the ship,” says Captain Lu. He turns it over. “Received, one,” he says, and enters it in the log, and then he goes and stands at the rail for a time with his back to you.' }],
    } },
    newThings: [
      { id: 'mess', by: 'log', name: 'Where the crew slept', use: 'Duck under the beam', works: [{ is: 'library', library: `${SHIP}.shelf`, label: 'Look along the shelf' }], text: [{ says: ['There are twenty-two hooks, and on each a number and a scratch. The hammocks hang out of true, all of them the same way. It is not they that are crooked. It is the hill.'] }] },
      { id: 'holdBelow', by: 'beans', name: 'The hold', use: 'Climb down', works: [{ is: 'dwell', ground: `${SHIP}.hold`, label: 'Sit down in the dark' }], text: [{ says: ['The stones lie here in their straw, all named after winters. There is a door in the side of it, sawn quite neatly. A goat looks in. Further aft it is dark, and something ticks. It is only a pan on a nail.'] }] },
      { id: 'belowKeel', by: 'wheel', name: 'Under the ship', use: 'Crawl in between the props', offers: [`${SHIP}.keel`], hidden: { until: [{ did: `${SHIP}.dent` }], hint: 'She is propped up on nine timbers. It is dark in between, and one would have to know what to look for.' }, text: [{ says: ['The keel is one tree. It has lain here for so long that primroses grow along the one side of it. On the other side it is still wet, for no reason.'] }] },
      { id: 'accounts', by: 'beans', name: 'Four people at the rail', use: 'Join them', hidden: { until: [{ event: 'crewAboard' }], hint: 'There is a long rail on the sea side, polished by elbows. Only one pair uses it now.' }, offers: [`${SHIP}.night`], text: [{ says: ['They are leaning there in the order in which they always used to lean. There is a gap between the second and the third. They have left it without noticing.'] }] },
    ],
    topics: [{ id: `${SHIP}.keels`, place: SHIP, name: 'How an old keel was laid', says: 'Mortised, not nailed, by people who meant to take it apart again.' }],
    inns: [{ id: `${SHIP}.hammocks`, place: SHIP, name: 'Hammocks on the hill', rooms: [
      { id: 'hammock', name: 'Hammock number nine', price: 1, says: 'You get in, and out at the other side. You get in. In the night she creaks, and leans, and one could swear to it.' },
      { id: 'mate', name: 'The mate’s cabin', price: 3, quiet: true, says: 'It has a bunk with a board, so as not to fall out. There is a small round window. In it there is a field, with a cow, tilted.', when: [{ did: `${SHIP}.bells` }] },
    ], book: ['“Slept well. Was seasick. It is a hill.”', '“Permission to come aboard was granted. Permission to go ashore was granted as well, but he looked so sad.”', '“To the next in number nine: it is the left foot first.” Under it: “It is not.”', '“I was woken for the dog watch, and stood it. I sell umbrellas.”'] }],
    libraries: [{ id: `${SHIP}.shelf`, place: SHIP, name: 'The ship’s shelf', keeper: 'lu', says: 'There is a bar across it, to keep the books in when she rolls. He takes it off for you, and puts it back after every one.', floors: [{ name: 'Behind the bar', books: [`${SHIP}.pilotBook`, `${SHIP}.messBook`] }] }],
    writings: [
      { id: `${SHIP}.pilotBook`, place: SHIP, title: 'The Coast, for Those Who Would Keep Off It', by: 'Several captains, one of them drowned', kind: 'travel', pages: [
        '“From Tidewatch north, keep the pagoda open of the black head. If you have lost the pagoda, you have the black head. If you have lost the black head, say something to your crew that they would like to remember.”',
        '“Saltgrass: do not go in for the smell of cooking. Everybody does. It comes over four miles of mud.” In the margin, another hand: “It was worth it.”',
        '“The Reach: here the chart stops. It does not stop because nobody has been there. When it goes flat, take in everything, tie down the cook, and be civil. It has the right of way.”',
      ], study: { hours: 3, gives: { skill: 'fishing' }, says: 'You could find your way in from the pagoda now, in the dark. You could also find your way out, and that is on the last page, and has been read more often.' } },
      { id: `${SHIP}.messBook`, place: SHIP, title: 'Mess Book of the Cook', by: 'The cook', kind: 'craft', pages: [
        '“The ninth, the thing with the onions. The tenth, the thing without. The boy has asked what the difference is, and has been told.”',
        '“When she rolls, a pot must be filled to a third. When she pitches, to a half. When she does both, bread.” There is a drawing of a pot, with a face, holding on.',
        'On the last page there is a circle, brown, as large as a bowl, and the page is crinkled. “Soup,” it says beside it, and the date of the wave.',
      ], study: { hours: 2, gives: { skill: 'cuisine' }, says: 'It has not made you a better cook on dry land. But you have begun to put your hand on the lid without being asked.' }, damaged: { pages: [2], mend: [['pressed_paper', 1]], says: 'The page with the soup on it has stuck to the cover. It wants a strip of paper behind it, and somebody patient.' } },
    ],
    grounds: [ground(`${SHIP}.hold`, 'The hold, at night or by day', 'water', 'sense', 'There is no water here. There has been none for twenty-six years. But she was at sea for forty before that, and wood has a longer memory than a hill.',
      depth('The pan on its nail', 6, 'Tick. Tick. It is swinging. The nail is fast in the beam, and the beam in the ship, and the ship lies on a hill. You look at the pan, and the pan does not look at you.', FIRST),
      depth('The sail locker', 10, 'Your ears have got used to it. There is a second sound, further aft, a sort of small engine. You go toward it on your knees. It is a cat, and four more cats, on a folded topsail. She was never lost. She had moved.', 'You hear nothing but yourself. Stand a watch or two first, and it will be quieter.', [{ did: `${SHIP}.bells` }]),
      depth('What she leans on', 16, 'She leans, and you lean. Under her there is a hill, and under that, a long way down, there is something that comes and goes. The tide goes in under the land. She has known it all along. She has never been out of the water, only rather high up in it.', 'One would have to have had her in one’s hands, with a sea on.', [{ did: `${SHIP}.wheel` }, { knows: `${WATER}.tides` }]))],
    tasks: [
      {
        id: `${SHIP}.dent`, title: 'Something threw her', land: L, sub: 'Captain Lu, retired', when: { done: [`${SHIP}.bells`] },
        asks: ['“They come up from Tidewatch and say that it was a wizard,” says Captain Lu. “Or that I built her up here. I ask you! With what?” He would like it written down properly, by somebody who can still get down on their knees. “There is a side of her that I do not go round to,” he says. “You will see.”'],
        parts: [
          { is: 'marks', says: 'Go round her, and in her, and write down what is there.', marks: [
            at('weed', 'There is dry weed in the rigging, at the very top. So the water was over the masts. She did not fly here. She floated.'),
            at('side', 'On the port side eleven planks are pushed in, in one smooth curve, as long as a house. No rock is so smooth. No rock lets go again.'),
            at('gouge', 'Behind her there is a groove in the hill, grown over, and it goes down toward the sea. It is quite straight. She came up it stern first.'),
            at('chest', 'In the hold a sea chest has burst open. In it is a badge, off somebody’s sleeve, with the threads cut. It has nothing to do with the wave. But you write it down.'),
          ] },
          { is: 'guess', says: 'What do you put under “cause”?', tries: 2, wrong: 'He reads it over your shoulder. “And the dent?” he says. “And the weed? You are leaving out the bits that do not fit. That is what the owners did.”', among: [
            { id: 'wave', label: 'A wave, and what was in it', tell: 'The weed says that there was water, over the masts. The smooth side says that there was something in the water, and it was not in a temper: it had touched her once, and no more.' },
            { id: 'wind', label: 'A storm', tell: 'The log says that the wind had gone. It had gone very flat. No storm is in it.' },
            { id: 'attack', label: 'She was attacked', tell: 'There is no tooth in her, and no claw. Whatever it was had no idea that she was there.' },
          ] },
        ],
        end: '“ ‘Turned over in its sleep,’ ” reads Captain Lu. “ ‘No ill will.’ ” He signs it. Then he does something that he has not done for twenty-six years. He walks round to the port side, and lays his hand in the dent. It is much too small for it.',
      },
      {
        id: `${SHIP}.keel`, title: 'From underneath', land: L, gives: { topic: `${SHIP}.keels` }, when: { done: [`${SHIP}.dent`] },
        asks: ['She came up a hill backwards, and she did not break. That ought to have broken any ship. So it is a question of how she was made. One has to lie on one’s back for that, with a lamp, between nine props and a good many primroses, and not think about how much she weighs.'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'lamp', marks: [at('nails', 'You look for nails. There are some, in the patches. In the keel there are none.'), at('joint', 'Two timbers go into each other like two hands. There is a wooden peg through both. You could not get a hair in between.'), at('numbers', 'On each piece there is a small sign, cut before it was put together. The same sign is on its neighbour. It is so that somebody should know, later, what belongs to what.')] },
          { is: 'solve', says: 'So one could take her apart. How would you begin, so that she lies down gently and does not fall on you?', right: ['props', 'pegs', 'planks', 'ribs', 'keel'], wrong: 'Overhead she says something, long and low, all the way from the bow to the stern. You lie very still. That would not be the right way.', turns: [{ id: 'keel', label: 'Part the keel' }, { id: 'planks', label: 'Take off the planks' }, { id: 'pegs', label: 'Knock out the pegs of the planks' }, { id: 'ribs', label: 'Lift out the ribs' }, { id: 'props', label: 'See to the props' }] },
        ],
        end: 'You crawl out with earth in your hair. She was built by people who meant to take her to pieces one day, and carry her over something, and put her together again on the other side. She has been carried now. The rest of it could be done at any time. You do not mention this to Captain Lu. Or not today.',
      },
      {
        id: `${SHIP}.night`, title: 'Four accounts of one night', land: L, sub: 'The crew, at the rail', when: { hours: [9, 16] },
        asks: ['Every year they come aboard, and every year they tell it, and every year it is different. “There was the noise first,” says the one with the wooden leg. “The FLAT was first,” says his neighbour. “And the soup?” says the third. They have never got it into one piece. They ask you, since you were not there, and so cannot be mistaken.', '“When the soup went we were already going up.” “I saw stars, when it had set us down, and before that I saw none.” “It was flat, and then it was dark, and the dark had an eye in it.”'],
        parts: [{ is: 'solve', says: 'Tell it to them once, from the beginning.', right: ['flat', 'eye', 'up', 'soup', 'stars'], wrong: '“NO,” say all four, and for the first time in twenty-six years they are of one mind. They begin again.', turns: [{ id: 'soup', label: 'The soup went' }, { id: 'stars', label: 'There were stars again' }, { id: 'up', label: 'We were going up' }, { id: 'flat', label: 'The sea went flat' }, { id: 'eye', label: 'There was an eye in the dark' }] }],
        end: 'It is quite still at the rail. “So that is how it was,” says the one with the wooden leg. “An eye,” says the third. “I had thought that I was the only one who saw that.” Behind you Captain Lu has come up without a sound. “It looked sorry,” he says. “I put that in the log, and then I crossed it out.”',
      },
    ],
  },
  // ---- 395. The Woman Who Fishes Without a Line
  {
    id: WOMAN,
    people: { woman: { lines: [
      { says: 'She looks at your hands. She looks at the rod. She puts it down on the rock between you, with the handle to your side.', when: [{ depth: `${WOMAN}.beside`, of: 2 }] },
      { says: 'She holds up her hands, a little way apart. It is how big yours was. It was not very big. She is delighted with it.', when: [{ did: `${WOMAN}.rod` }] },
    ], works: [{ is: 'dwell', ground: `${WOMAN}.beside`, label: 'Look at the water with her' }], offers: [`${WOMAN}.rod`] } },
    changed: [{ id: 'secondCup', when: [{ did: `${WOMAN}.rod` }], model: 'cupShelf', by: 'rock' }],
    grounds: [ground(`${WOMAN}.beside`, 'The dry place beside her', 'water', 'sense', 'She does not teach. She has never said that she does. She only sits there, and there is a dry place next to her that is as wide as one person.',
      depth('Where she is looking', 8, 'You look where she looks. It is water. You look for something in it. After a good while you notice that she is not looking for anything.', FIRST),
      depth('Before the tip goes down', 15, 'There is a moment before. The water does nothing, and does it in one place a little more than elsewhere. You feel it in your wrist, and you are not even holding anything. Then the tip of the rod goes down. She has not looked at you. But she has seen it.', 'You are still waiting for something to happen. Sit through a whole tide with her first, and do not say anything clever.', [{ did: `${WOMAN}.sit` }]),
      depth('No line', 20, 'A line is for those who want to have it. There is a fish down there, and there is a woman up here, and each of them knows of the other. That is the whole of it. All the rest is lunch.', 'You keep looking at the place where the line is not. She has something to give you. It wants an empty cup, or a full one, brought by somebody who asked.', [{ did: `${WOMAN}.tea` }]),
      depth('What is at the other end', 30, 'You are at the other end. You feel somebody sitting up there, in the dry, a long way off, and she is holding very still so as not to frighten you. How kind of her, you think. Then you are on the rock again, and it has begun to rain, and she has put her hat on your head.', 'One would have to have held the rod oneself.', [{ did: `${WOMAN}.rod` }, { realm: 4 }]))],
    tasks: [{
      id: `${WOMAN}.rod`, title: 'The handle toward you', land: L, gives: { blessing: 'fishing' }, when: { realm: 3, hours: [4, 11], done: [`${WOMAN}.tea`] },
      asks: ['The rod is lying on the rock, and the handle is on your side. She has folded her hands in her lap, and looks straight ahead. It is an old rod. The place where one holds it is as thin as a wrist. There is still no line on it.'],
      parts: [{ is: 'marks', inOrder: true, holding: 'bareRod', marks: [at('take', 'You take it. It weighs nothing, and then it weighs exactly as much as it ought to.'), at('still', 'You hold it still. That is not the same as not moving it.', 20), at('before', 'Now. No. That was you wanting to. You let that go by, and it swims off.', 25), at('tip', 'The tip goes down. You do not pull. You let it look at you, and go.', 25)], spoilt: { pulled: 'You pulled. Everybody does. She lifts your hand, finger by finger, off the rod, and lays it on again, a little more loosely.' } }],
      end: 'She holds out her hand for the rod. Your wrist goes on listening. On the way home you hold it over the side of the boat, just to see, and every fish in the bay has turned its head.',
    }],
  },
  // ---- 396. The Weighing House
  {
    id: WEIGH,
    people: {
      tan: {
        lines: [{ says: 'You told him that it was a mooring stone, and he looked at it, and laughed, and took it home again for his boat. That is what I am for. I had begun to forget. One gets so many crowns.', when: [{ eye: `${WEIGH}.salvage`, of: 2 }] }],
        offers: [`${WEIGH}.quarrel`], works: [{ is: 'judge', eye: `${WEIGH}.salvage`, label: 'Look at what has been brought in' }, { is: 'borrow', lender: `${WEIGH}.boxes`, label: 'Ask what she lends' }],
      },
      aunt: { asks: [{ id: 'crumbs', ask: 'Tell her what the lines in jade are', says: '“Days,” says Fourth Aunt. “Yes. Mrs Yan would say so. She was my pupil. She always held them up to the light.” She shuts her hand round the one that you have brought. “I say that they are breaths. It is slower, down there. We have been arguing about it by letter for nineteen years. Do not take sides. I should hate it to end.”', when: [{ eye: `${SHELF}.wet`, of: 1 }] }] },
      mo: { works: [{ is: 'bench', craft: 'cuisine', label: 'Use her stove' }] },
      du: { works: [{ is: 'gift', likes: ['steamed_spirit_rice', 'lotus_seed_cake', 'honeyed_rice'], says: '“For ME?” says Big Shun. He looks behind him. He breaks it in two, and gives you the larger half. It takes him some time to decide which that is, and in the end he goes and has them weighed.' }], lines: [{ says: 'I have learned to smile. Mo Lian has shown me, with a mirror. A man came in yesterday and gave me his purse. I had to run after him.', when: [{ bond: 'du', of: 2 }] }] },
    },
    eyes: [{
      id: `${WEIGH}.salvage`, place: WEIGH, name: 'What the sea has given back', ranks: ['May hold the lamp', 'May turn it over', 'Is asked before the black weights'],
      says: 'People bring in what they have found, wrapped in a shirt. They put it on the table, and look at Madam Tan as one looks at a doctor. She never says anything until she has turned it over. “It is treasure,” she says, “or it is of use, or it is somebody’s, or it is a story. What is this?”',
      answers: [{ id: 'worth', label: 'It is worth something' }, { id: 'use', label: 'It is of use, no more' }, { id: 'owned', label: 'It is somebody’s: find them' }, { id: 'fake', label: 'It was never in the sea' }],
      lots: [
        lot('ring', 'use', 'It is a ring of green bronze, as large as a plate, and heavy. He says that it is a bracelet, for a giant. On the inside it is worn quite bright, but only at the bottom.', 'It is a mooring ring. It is worn where the rope went. It will do for another hundred years of ropes.'),
        lot('cup', 'worth', 'It is a cup, thin as a shell, grey-green, without a chip. Barnacles sit on one side of it. Where they have come off, the glaze is as good as new.', 'It has lain in mud on the one side, and nobody has touched it. There are perhaps four of those. Do not scrape.'),
        lot('coins', 'fake', 'Forty old coins, stuck together in a lump, green all over. The green comes off on your thumb. There is no sand in the lump, and it smells of vinegar.', 'They were in a jar, for a week. The sea takes longer, and does not smell of pickles.'),
        lot('doll', 'owned', 'It is a wooden doll without a face. It had one. There is a name on the foot, burnt in with a needle, and “Third Lane”.', 'There is a Third Lane in Tidewatch. That is not weighed. Big Shun will take it, and I shall put up a sign that he is harmless.'),
        lot('jade', 'worth', 'A lump of stone, brown and ugly. He used it as a doorstop. There is a chip on one corner, and behind the chip it is as white as fat, and it has a day in it.', 'That is river jade, in its coat. He has shut the door with it for thirty years. We shall be very gentle in telling him.'),
        lot('glassball', 'use', 'It is a ball of green glass, with a pearl in it, she says. One can hear it rolling. It has a net round it still, half rotten.', 'It is a float, and a drop of glass that fell inside. It floats, though. That is what one wants of it.'),
        lot('letter', 'owned', 'A bottle, sealed with wax. There is a paper in it. It is dry. One can read the first line through the glass: “Dear Min, if this”.', 'We do not open that, and we do not weigh it. We ask who has a Min.'),
        lot('crown', 'fake', 'It is a crown, all over barnacles. It is beautiful. The barnacles sit on the points, and between the points, and there is glue under two of them.', 'I have seen that crown four times. It is always his grandfather who found it. They are nice barnacles.'),
        lot('chain', 'use', 'Eleven links of iron, eaten thin, but the twelfth is as good as the day it was made, and has a mark on it.', 'Slagfoot, by the leek. That link will go into another chain. We throw away the rest, politely.'),
      ],
      gives: [{ topic: `${WEIGH}.sea` }],
    }],
    topics: [{ id: `${WEIGH}.sea`, place: WEIGH, name: 'How the sea ages a thing', says: 'It is worn on one side only. Whatever is old all round was made so on a table.' }],
    lenders: [{ id: `${WEIGH}.boxes`, place: WEIGH, who: 'tan', name: 'What Madam Tan lends', says: 'She does not lend the weights. Nobody has ever asked her a second time. But she has two or three things in the cupboard that are good for looking at something with, and she writes it down on a slip, and has you weigh the slip.', things: [
      { id: `${WEIGH}.glass`, name: 'A glass that makes things larger', says: 'It is a drop of clear stone, set in horn. Through it one sees that everything is made of smaller things, and that nobody has dusted those either.', days: 7, back: 'She breathes on it and wipes it, and looks at you through it. One eye is as large as a plate. “Honest,” says Madam Tan. “But short of sleep.”' },
      { id: `${WEIGH}.pocket`, name: 'A balance for the pocket', says: 'It has two pans no larger than thumbnails. One can weigh a feather, or a doubt.', days: 7, back: 'She puts a hair in the one pan, and nothing in the other, and waits until it has gone down. “Not a hair out,” she says.' },
    ], late: '“The slip has got heavier,” says Madam Tan. “I weigh it every evening. It is a thing that slips do.”' }],
    tasks: [{
      id: `${WEIGH}.quarrel`, title: 'Two men and one fish', land: L, sub: 'Madam Tan', again: true, pay: { stones: 9 }, when: { hours: [8, 19] },
      asks: ['There is shouting in the hall. A buyer says that the fish was twelve catties, and now it is eleven. The seller says that it was twelve when it left him, and what has the buyer done with the rest? They have both got hold of the tail. “It weighs eleven,” says Madam Tan. “I have done my part. Now somebody has got to say why.”'],
      parts: [{ is: 'guess', says: 'Where has the twelfth catty gone?', tries: 2, wrong: 'Now they are both shouting at you. Madam Tan strikes the table with the smallest of the white weights. “Look at it again,” she says. “Not at them.”', among: [
        { id: 'ice', label: 'It was ice, and it has melted', tell: 'The basket is dripping, and has left a line of drops all the way from the harbour. In the fish’s mouth something is still rattling.' },
        { id: 'stone', label: 'There was a stone in it', tell: 'The belly has been sewn up, and unpicked, by somebody in a hurry. The buyer keeps one hand in his pocket, and the pocket hangs down. He had not wished to say so in front of people.' },
        { id: 'cat', label: 'A cat has been at it', tell: 'On the side that nobody is showing you there is a piece out. It is a neat one, in the shape of a small smile. The seller looks at the ceiling. On the beam there is a tail.' },
        { id: 'scale', label: 'The scale at the harbour is wrong', tell: 'Everything that he has bought today is short by one part in twelve: the fish, the rice, the rope. He had not tried the rope.' },
        { id: 'wet', label: 'It was weighed wet, with the basket', tell: 'The basket is of reed, and dry now. You put it on the pan, as it is, and it weighs as much as one thinks. You dip it into the bucket and put it on again.' },
      ] }],
      end: 'They look at each other. They have both still got hold of the tail. “Oh,” says one of them. They go through to the tea room, with the fish between them, and Mo Lian sets out the pleased kind.',
      later: { asks: ['“Twelve!” somebody shouts in the hall. “Eleven!” shouts somebody else. Madam Tan has already put a chair out for you.'], ends: ['They had been right, both of them. It is the worst that can happen to people. They are given soup.', 'The buyer says that he is sorry. The seller says that he is sorry. Neither of them will let the other pay for the tea, and it begins again.'] },
    }],
  },
  // ---- 397. The House Under the Pines
  {
    id: PINES,
    people: {
      qing: {
        lines: [{ says: 'We go out on calm days, all five. We have a line, and a loaf. We have not caught anything yet. Nobody has said so.', when: [{ did: `${PINES}.launch` }] }],
        offers: [`${PINES}.launch`],
        works: [{ is: 'library', library: `${PINES}.chest`, label: 'Ask to see the family’s papers' }],
      },
      su: { asks: [{ id: 'oar', ask: 'What did you do with your oar?', says: 'It is the bar on the shed door. I thought, then it is good for something, and nobody can get at it without my knowing. I take it down in the spring, to do the oiling. I stand there with it for a bit. One does not forget how it goes.', when: [{ did: `${PINES}.eye` }] }] },
      yu: {
        lines: [{ says: 'They have all gone down to the sea. I have been left with the soup, the dogs and the window. I have it open. You can hear them from here, arguing about who steers.', when: [{ did: `${PINES}.launch` }] }],
        works: [{ is: 'gift', likes: ['silver_mackerel', 'willow_perch', 'lake_crab'], says: '“A FISH,” says Old Yu, and looks over his shoulder. “We have never had one in the house. Not in twenty-eight years. I was told that they did not care for it.” He carries it into the kitchen under his coat. By the evening the whole house smells of it, and nobody has said anything, and there is none left.' }],
        asks: [{ id: 'who', ask: 'Who is who, in this house?', says: 'Tieshan is the eldest. Then Bao Su, that is my wife. Then the smoke house, then the well, and Qing is the baby. He is fifty. If they are all silent at once, somebody has said “boat”. If only my wife is silent, it was me.' }],
      },
    },
    newPeople: [{ id: 'xia', by: 'roof', name: 'Little Bao Xia', who: 'Qing’s granddaughter. She has found out that there is a sea.', look: 'childGirl', hours: [7, 20], seen: [{ did: `${PINES}.harpoon` }], lines: [
      { says: 'It is BLUE. Nobody told me. Did you know? It is just over there! It goes on and on, and nobody has ever told me!' },
      { says: 'Uncle Tieshan has shown me the big one. We were on the last pine, right up in it. It breathed. I breathed back. He says that is manners.', when: [{ met: 'xia', days: 2 }] },
    ] }],
    libraries: [{ id: `${PINES}.chest`, place: PINES, name: 'The chest behind the hearth', keeper: 'qing', says: 'It is a sailor’s chest, and has “Flour” on it, so that nobody should ask. The papers are in order. They were good at the sea, and people who are good at the sea keep books.', floors: [
      { name: 'On top', books: [`${PINES}.houseBook`, `${PINES}.throwBook`] },
      { name: 'Under the false bottom', books: [`${PINES}.lastPage`], when: [{ did: `${PINES}.eye` }], shut: '“That is all there is,” says Bao Qing. He puts his hand flat on the bottom of the chest, and it gives a little, and he takes his hand away.' },
    ] }],
    writings: [
      { id: `${PINES}.houseBook`, place: PINES, title: 'The House Book of the Bao', by: 'Whoever could write', kind: 'records', pages: [
        '“Bao, seven boats. Bao, nine boats. In this year we have struck eleven, and lost Uncle.” So it goes on, for a hundred and forty years, always first the boats, and then what they have struck, and then who is missing.',
        'Then there is a page with no boats. “Moved,” it says. “Wood enough. Water good. No view.” After that it is a different book. “Turnips. The smoke house draws. Su has married a man from inland, and has told him it is the draught.”',
        'At the end are the births. Beside each of them somebody has written, very small, how far it is to the sea. It is always the same number. They had gone on measuring.',
      ] },
      { id: `${PINES}.throwBook`, place: PINES, title: 'Of the Throw', by: 'Great-grandfather Bao', kind: 'craft', pages: [
        '“The arm is the least of it. A boy of ten has arm enough. You stand in a thing that moves, and you throw at a thing that moves, and between them is a third thing, that moves as it likes. You will never have all three. Have your own feet, and wait until the others come to you.”',
        '“When you see it you are already too late or much too early. So do not go by seeing. Go by where the birds are not.”',
        '“I have done it four hundred times. Afterwards one is hungry, and very cheerful, and one does not look at anybody. I put this down because nobody had told me.”',
      ], study: { hours: 5, gives: { skill: 'fishing' }, says: 'You try it in the yard with a broom. You stand there, and wait for the yard to come to you. At the third time it does.' } },
      { id: `${PINES}.lastPage`, place: PINES, title: 'The Page That Was Cut Out', by: 'Five people, none of whom knew of the others', kind: 'letters', chained: true, pages: [
        'It is one page, cut out of the house book with a knife. All five of them have been at it, in secret, at different times. “It looked past us,” somebody has written. “I had an oar.” The others cannot have seen it. The ink of each lies over the ink of the last.',
        '“There were two.” “There were TWO.” “I have told nobody, and shall not. There was a little one.” “If he finds this he is to know that I do not hold it against him.”',
        'The last of them is in the hand of the eldest. It is a drawing, and very small. There is a boat, and a large shape, and a small one. He has drawn a line round the two of them, a good way off from the boat, and has gone over it again and again until it nearly went through the paper.',
      ] },
    ],
    changed: [{ id: 'boatOfFive', when: [{ did: `${PINES}.harpoon` }], model: 'lakeBoat', by: 'hearth' }],
    tasks: [{
      id: `${PINES}.launch`, title: 'Five in a boat', land: L, sub: 'Bao Qing', when: { realm: 3, hours: [5, 11], done: [`${PINES}.harpoon`] },
      asks: ['“We thought that we might go and look at it,” says Bao Qing. “Only from the beach.” There is a boat on the beach. Nobody seems to know how it comes to be there. There is no iron in it. Bao Su has an oar over her shoulder, and it has the marks of a door on it. All five of them are looking at you. “There are six places,” says Bao Qing.'],
      parts: [
        { is: 'marks', inOrder: true, marks: [at('beach', 'They have taken off their boots. They stand in a row, and none of them wants to be first. So you are.'), at('oars', 'They have not rowed for thirty years. At the first stroke all four oars go in like one.', 8), at('out', 'Nobody speaks. The wood is behind you, then the beach, and then it is only water. Bao Su’s lips are moving. She is counting the stroke.', 10), at('still', '“Here,” says Tieshan. They ship the oars.', 8)] },
        { is: 'choose', says: 'It has gone very quiet. Then the sea on the left side is no longer sea. It is grey, and it goes on for a long time. It does not touch the boat. There is an eye in it, and the eye is as large as a door. Five people have stopped breathing.', options: [
          { id: 'hands', label: 'Show it your empty hands', says: 'You hold them up. Beside you, one after another, ten other hands go up. It looks at each of them. It takes its time. It has a great deal of it.' },
          { id: 'look', label: 'Do nothing, and look back', says: 'You look at it, and it looks at you, and past you, at the old man in the stern. He does not look away. He has done that for thirty years. “I know,” says Tieshan, to it, not loudly. “I know.”' },
          { id: 'bow', label: 'Take off your hat', says: 'You take it off. They have none on. Bao Qing puts up his hand to his head all the same, and finds that he is crying, and leaves the hand where it is.' },
        ] },
      ],
      end: 'It goes under, and there is not so much as a ripple. It must have been very careful. A long way off it breathes. Nobody says anything until the keel is on the sand. “Who wants fish?” says Bao Su. Her voice is quite hoarse.',
    }],
  },
  // ---- 398. The Shed Skins
  {
    id: SKINS,
    things: { plank: { works: [{ is: 'dwell', ground: `${SKINS}.asleep`, label: 'Sit, and breathe with it' }] }, skins: { offers: [`${SKINS}.read`], text: [
      { says: ['One of the three has put its head a little on one side, and moved over, and made room for you on the warm rock. It is most attentive. You remember what the monks in the jungle say of that. You thank it very much, and stay where you are, and after a while it is rude again.'], when: [{ knows: 'venomJungle:templeOfTheKindSerpent.serpents' }] },
    ] } },
    newThings: [{ id: 'little', by: 'outer', name: 'The small one, visiting', use: 'Crouch down by the edge', hidden: { until: [{ did: `${SKINS}.guard` }], hint: 'Something quite small has pushed the weed aside, here, and gone in and out.' }, works: [{ is: 'care', beast: `${SKINS}.lanyard`, label: 'Hold out your hand' }], text: [{ says: ['It lives out on the Flats now. But it comes back in the mornings, to see whether the pool is still there, and whether you are.'] }] }, {
      id: 'smallSkin', by: 'outer', name: 'A very small skin', use: 'Hold it up to the light', hidden: { until: [{ did: 'leviathanCoast:shedSkins.guard' }] },
      text: [
        { says: ['It is as long as a rowing boat, and weighs as much as a letter. It has come off in one piece, all but the tip of the tail, where one can see that somebody lost patience. The crabs have not touched it. They go round it in a wide curve.'] },
      ],
    }],
    beasts: [{
      id: `${SKINS}.lanyard`, place: SKINS, name: 'The small one', kind: 'Tide serpent', eats: ['lake_crab', 'mud_eel', 'silver_mackerel'], likes: 'lake_crab',
      says: [
        { of: 0, says: 'Two eyes are looking at you over the edge of the pool. When you move they go down, and leave two rings.' },
        { of: 1, says: 'It comes as far as your boot, and lays its chin on it. It is much heavier than one would think. Then it remembers that it is dangerous, and goes away again backwards.' },
        { of: 2, says: 'It has brought you a crab. The crab is alive, and is as surprised as you. It is a tremendous present, considering what they did.' },
        { of: 4, says: 'It has grown out of the pool. Its tail hangs over the side, and it pretends that this is on purpose. When one of the great ones turns its head toward you, it gets in between. It is as long as a boat, and is doing its very best to look like three.' },
      ],
      does: { feed: 'It takes it out of your hand so carefully that you count your fingers only out of habit.', groom: 'There is a last bit of old skin behind the jaw. You draw it off, like a glove. It holds quite still, and then shakes itself, and you are wet through.', sit: 'It winds itself once round your ankles, as it did on the first day. It knows by now how one does that.' },
      gives: [{ of: 2, gain: { skill: 'beastTaming' } }],
    }],
    grounds: [ground(`${SKINS}.asleep`, 'An arm’s length from a sleeper', 'water', 'element', 'Whoever laid the planks sat here before you. The water comes in warm round your knees, and goes out, and it is not the tide. It is somebody asleep.',
      depth('In, and out', 8, 'You are frightened for as long as four breaths. By the tenth you have noticed that you are breathing in time. By the twentieth you have forgotten which of you began.', FIRST),
      depth('A size too small', 12, 'It stirs, and there is a sound like paper. It has been getting tighter for a year, and it has said nothing. You think of something of your own that has pinched for a long time. You had taken it for your skin.', 'You are here as a thief still. Do somebody a good turn in the outermost pool.', [{ did: `${SKINS}.guard` }]),
      depth('The soft hour', 18, 'When it has come off there is an hour in which anything could hurt it, a crab, a thorn, a bit of sand. It lies there, quite new, and lets the water hold it. It is the strongest thing on this coast, and it is so because, once in a year, it can bear that.', 'It would have to trust you to be so near. Something smaller could put in a word for you.', [{ bond: `${SKINS}.lanyard`, of: 2 }]))],
    tasks: [{
      id: `${SKINS}.read`, title: 'What is written in a skin', land: L, again: true, gives: { skill: 'beastTaming' }, when: { realm: 3, done: [`${SKINS}.skin`] },
      asks: ['There is another skin on the rocks, and it is quite dry. You need not take it. You only hold it up against the sky, and the guard has got used to that. Everything that happened to it in a year is in it, like the stamps in a sailor’s book.'],
      parts: [{ is: 'guess', says: 'What sort of a year was it?', tries: 2, wrong: 'You turn it over, and it does not fit on the other side. Behind you somebody large breathes out through the nose.', among: [
        { id: 'fight', label: 'It has been in a fight', tell: 'There are four round windows in a row that have no scales in them. Something held on there, and was talked out of it.' },
        { id: 'hungry', label: 'It went hungry', tell: 'It is narrow in the middle, and lies in folds, and the scales there are small and close, like the writing of somebody who is saving paper.' },
        { id: 'mother', label: 'It has laid eggs', tell: 'The belly is worn quite smooth in one place, as large as a tub. It has lain there, and has turned round, and lain there, and not left it for weeks.' },
        { id: 'far', label: 'It has been a long way off', tell: 'In the creases there is a white grit that is no grit of this coast. And between two scales sits a tiny red shell. They have those in the Thousand Isles.' },
        { id: 'net', label: 'It was in a net', tell: 'There is a pattern on it of squares, quite even, from the neck to the middle. Nature does not make squares. At one place they have been bitten through.' },
      ] }],
      end: 'You hang it back over its rock, as you found it. On the middle head the duck has watched the whole time. It seems to think that you will do.',
      later: { asks: ['There is a new one on the rocks, and still a little damp. The sky is grey behind it, and that is the best light for reading.'], ends: ['This one is a size larger than the last, and has the same nick by the tail. You have now known somebody for a year.', 'You had it wrong at first, and said so aloud, and one of the heads nodded. It may have been a yawn.'] },
    }],
    changed: [{ id: 'smallestSkin', when: [{ did: 'leviathanCoast:shedSkins.guard' }], model: 'serpentSkinSmall', by: 'outer' }],
  },
  // ---- 399. The Third-Tide Cave
  {
    id: CAVE,
    things: { cliff: { offers: [`${CAVE}.further`], text: [
      { says: ['Two lines, and a third, with what is not a fish. You can work it out now: on two days in three it stops at the lines. On the third the moon has hold of the other end as well. And if there is wind behind it, then take off a quarter of an hour, and do not stop to look at anything.'], when: [{ knows: `${WATER}.tides` }] },
      { says: ['You look at the lines, and then at the sky, where it is, behind the cloud. “More than anybody ashore will admit,” they say in the Isles. On the third day it is right over the mouth of the cave. Somebody has cut a very small round above the third line. You had taken it for a limpet.'], when: [{ knows: 'thousandIsles:ninePosts.moon' }] },
    ] }, cradle: { works: [{ is: 'dwell', ground: `${CAVE}.cradleside`, label: 'Stay with it' }] } },
    newThings: [
      { id: 'board', by: 'cliff', name: 'Notches at the height of a hand', use: 'Read when the water comes', text: [{ says: ['They are cut by somebody with a stick, and a bad knee, who had to know. “Third day: open from low water until the wet reaches the second notch. Then go. If you hear it behind you, do not go. Up on the left is a ledge. It is dry, and it is only six hours.”'] }] },
      { id: 'dry', by: 'cradle', name: 'The dry ledge', use: 'Climb up', hidden: { until: [{ did: `${CAVE}.further` }], hint: 'High on the left, over the last wet line, there is a shelf in the rock.' }, seat: 'The sea comes in underneath you, black, without any hurry, and fills the cave up to your feet. It rocks the cradle a little. It goes out again.', text: [{ says: ['There is a blanket, a candle and a tin with four biscuits. He has thought of whoever comes after him. The biscuits are not very old.'] }] },
    ],
    grounds: [ground(`${CAVE}.cradleside`, 'Beside the cradle', 'life', 'dao', 'There is not much to do here. One is only not anywhere else. That was all that could be done at the time, too, and somebody has done it for twenty-nine years.',
      depth('The drop', 8, 'A drop falls. You wait for the next. It is so long in coming that you have thought of a good many people in between. Then it falls.', FIRST),
      depth('Every small one in its place', 12, 'He carried them up one by one, and he did not know how they went. No one does. He must have laid them out, and looked, and taken them up again. You can see it in how right it is. It takes a very long time to get a thing as right as that, if one has never been told.', 'You do not know yet who comes here. Bring what he brings, once, in his place.', [{ did: `${CAVE}.bring` }]),
      depth('What goes out', 18, 'The water comes in and lifts the flowers, and carries the old ones away. A little way out something is waiting for them. You hear it breathe. It has never come any nearer. It does not want him to know that it has known all this time who it is.', 'There is somebody else in this. Five people would have to have been out on the water, first, with nothing in their hands.', [{ did: `${PINES}.launch` }]))],
    tasks: [{
      id: `${CAVE}.further`, title: 'Six hours, if it comes to that', land: L, gives: { insight: 'water' }, when: { realm: 3, every: { days: 3, on: 2 }, done: [`${CAVE}.flowers`] },
      asks: ['Behind the cradle the cave goes on. It is low, and wet, and there is a draught out of it, so it leads somewhere. The second notch is still dry. You have as long as it takes for it to be wet. And if you should be too late, there is a ledge up on the left, and nobody has ever been any the worse for a night with four biscuits.'],
      parts: [
        { is: 'marks', inOrder: true, within: 260, marks: [
          at('notch', 'You look at the notches once more, and put your hand on them. It is a thing that one does.'), at('low', 'On your stomach. The roof is worn smooth. It was not water that did that. Something has gone in and out here, a long time ago, and often.'),
          at('chamber', 'It opens. You hold up the light, and it does not reach the roof. All round, as high as a house, the rock is polished in one great curve, like the inside of a shell. It is a nest.'),
          at('song', 'You say something, quite softly. It goes round the wall and comes back to you, much lower, and very kind. So that is what they hear, when they are small.'), { id: 'out' },
        ], spoilt: { water: 'You hear it behind you. So you do not go. You climb up on the left, and wrap yourself in his blanket, and it is six hours. In the morning the way is free. The chamber will still be there on another third day.' } },
      ],
      end: 'You stand outside with wet knees. The sea closes the door behind you. You have told nobody anything. But that night, in Tidewatch, you catch yourself humming, and at the next table an old man puts down his cup and asks you where you have that from.',
    }],
  },
  // ---- 400. The Street Behind the Gate
  {
    id: STREET,
    things: {
      gate: { offers: [`${STREET}.breath`], works: [{ is: 'records', courses: [`${STREET}.breath`], label: 'See how far you have been' }] },
      lamp9: { offers: [`${STREET}.wipe`], text: [{ says: ['You knock on the glass with one knuckle. It rings once, under water, and does not rattle. So it is not glass. It is jade, cut as thin as a petal, and it is the best that you have ever seen, and they had it in the street, for people to find their way home by.'], when: [{ knows: 'azureFoothills:coldPineHollow.jade' }] }] },
    },
    newThings: [
      { id: 'school', by: 'gate', name: 'The fifth house', use: 'Swim in at the window', hidden: { until: [{ course: `${STREET}.breath`, tier: 2 }], hint: 'The fifth house has large windows, low down. You had not the breath to stop there.' }, works: [{ is: 'library', library: `${STREET}.desks`, label: 'Look into the desks' }], text: [{ says: ['There are eleven small desks, in rows, and one large one. A fish is sitting in front. It has an air of waiting for silence.'] }] },
      { id: 'nobody', by: 'house3', name: 'A bench across from the third house', use: 'Sit down on it', hidden: { until: [{ did: `${STREET}.table` }], hint: 'There is a dark place across the way, where one of the lamps does not quite reach.' }, seat: 'You ought to need air. From here one sees all nine doors. It is the hour before supper. It has been for some time.', offers: [`${STREET}.day`], text: [{ says: ['It is a bench for waiting on. The arm of it is worn. When somebody came round the corner by the third lamp, one would have seen them from here before anybody else did.'] }] },
    ],
    libraries: [{ id: `${STREET}.desks`, place: STREET, name: 'Eleven desks', says: 'The paper is dry. You are under forty metres of sea, and the paper is dry, and one of them has a jam stain on it.', floors: [{ name: 'In the desks', books: [`${STREET}.copybook`, `${STREET}.register`] }] }],
    writings: [
      { id: `${STREET}.copybook`, place: STREET, title: 'My Street', by: 'Somebody of seven', kind: 'letters', chained: true, pages: [
        '“My street has nine houses. We live in the third. There is Father, and Mother, and Big Brother, and Grandfather, and me. Grandfather lights the lamps. I am allowed to hold the ladder. When I am big I shall do the lamps, and he will hold it.”',
        '“Brother is always late for supper. We keep it warm. Mother says that he would be late for the end of the world. Then we all laugh, and he comes in, and asks what is so funny.”',
        '“I have drawn it.” It is all there: nine doors and nine lamps, and on a ladder a very small person with a very large flame. In red ink underneath, neatly: “Very nice. But do not forget the sea.” There is no sea in the drawing.',
      ] },
      { id: `${STREET}.register`, place: STREET, title: 'Register of the Fifth House', by: 'The teacher', kind: 'records', chained: true, pages: [
        '“Present, eleven.” It says so on every line, for half of a year. On one it is ten, and beside it, “Tooth.”',
        'Toward the end there is something else. “The tide went out today further than it ought to. The children wanted to go and look, and I let them. They have come back with their aprons full of shells.” The next day: “Further.” The next: “One can see the old wreck. It is very lovely, and the bell does not stop ringing.”',
        'The last line is written in the morning. “Present, eleven. We have shut the windows. We are doing sums.”',
      ], study: { hours: 2, topic: `${STREET}.out`, says: 'It goes out before it comes. You knew it. But you had never before thought of it as something that one goes to look at, with one’s apron held up.' } },
    ],
    topics: [{ id: `${STREET}.out`, place: STREET, name: 'When the sea goes out too far', says: 'It is lovely, and there are shells. One does not go to look. One goes uphill.' }],
    tasks: [
      {
        id: `${STREET}.breath`, title: 'On one breath', land: L, again: true, when: { realm: 3, done: [`${STREET}.swim`] },
        asks: ['One can do it in stages, and rest under the ninth lamp, where one oddly does not need air. But between the first and the ninth one does. So it is a question of how far. The lamps are evenly spaced. You take a breath at the gate, and it has to do for there and for back. When it is half gone you turn round. Nobody has to tell you which half.'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'lamp1' }, at('lamp2', 'It is colder by the width of a coat.', 3), at('lamp3', 'The third door. Somebody has put the shoes straight.', 4), at('lamp4', 'You let out one bubble. It goes up past the eaves, and knocks at a gutter.', 5), at('lamp5', 'Your heart is quite loud. It is the only one in the street.', 6), at('lamp6', 'You swim more slowly, and it goes further.', 7), at('lamp7', 'A calendar goes by, behind glass.', 8), at('lamp8', 'It would be easy to believe that one lived here.', 9), at('lamp9', 'The last lamp. It is still that evening. You hang there, and want for nothing.', 10)], spoilt: { air: 'You turn round while you still have the half of it. Up at the gate you lie on your back in the rain, and breathe, and breathe. It is a very good sort of rain.' } }],
        end: 'You swim home past all nine of them. Each of the lamps is a little brighter while you are under it. They cannot help it.',
        course: { by: 'marks', hand: 'breath', tiers: [{ name: 'The third lamp', marks: 3 }, { name: 'The fifth lamp', marks: 5, gives: { body: true } }, { name: 'The seventh lamp', marks: 7 }, { name: 'The ninth lamp', marks: 9, gives: { insight: 'water' } }] },
      },
      {
        id: `${STREET}.wipe`, title: 'Somebody does the lamps', land: L, again: true, gives: { karma: 1 }, when: { realm: 3, done: [`${STREET}.swim`] },
        asks: ['There is weed on everything down here, but there is none on the lamps. So somebody wipes them. You have never seen who. Under the last lamp there is a cloth over the rail, folded in four, and today it is still dry, or as dry as a thing can be. It may be that somebody is late. You could begin.'],
        parts: [{ is: 'marks', holding: 'lampCloth', inOrder: true, marks: [at('nine', 'From the inside of the glass a small shadow does the same as you, the other way round.'), at('six', 'At the sixth there is a snail. You set it down on the pavement. It is quite a nice pavement.'), at('three', 'At the third the lamp is already clean. The cloth in your hand is wet. You had not wetted it.'), at('one', 'The first is only a rub with your sleeve.')] }],
        end: 'You fold it in four and hang it back. When you look round from the gate it is hanging the other way round, and somebody has straightened the corners.',
        later: { asks: ['The cloth hangs over the rail. It has been folded in eight, this time, to see whether you would notice.'], ends: ['At the seventh somebody had been before you. You do the eighth, and you hear, quite clearly, the seventh being done again.', 'Beside the cloth there is a very small ladder. It would just do for somebody of seven, if somebody else were to hold it.'] },
      },
      {
        id: `${STREET}.day`, title: 'The day it stops', land: L, keep: 'a red hair ribbon, tied in a bow', use: { is: 'shelf', line: 'A red ribbon in a bow. It is always a little damp, and in the evening, about supper time, somebody has always just straightened it.' }, when: { realm: 3, done: [`${STREET}.table`] },
        asks: ['A calendar with a leaf half torn off. A parcel that was not to be opened yet. Four bowls that have been used, and one that has not. Shoes in a row, with a gap. You have been in and out of here often enough, and you have never asked. One can sit on a bench, and put it together.'],
        parts: [
          { is: 'marks', says: 'Look at the ends of things.', marks: [
            at('shoes', 'The gap in the row is for a large pair. He had gone out again. He would have been a grown boy, or nearly.'),
            at('supper', 'The four had eaten. They had put a plate over the fifth bowl, to keep it warm, and gone on sitting there.'),
            at('ladder', 'By the ninth lamp there lies a ladder, and a lighter on a pole. All nine are lit. He had just done the last one.'),
          ] },
          { is: 'choose', says: 'They knew. They had known since the morning, and shut the windows, and lit the lamps all the same, so that he should find his way. Then they sat down to wait for him. They are very good at it. What do you do?', options: [
            { id: 'call', label: 'Call out that supper is ready', says: 'It makes no sound, under water. It is only a few bubbles. But at the end of the street a door opens that has never opened before, and shuts, and there are steps, in no hurry. They turn in at the third house. Somebody in there laughs. You have not heard it. You have seen the lamp shake.' },
            { id: 'shoes', label: 'Set your own shoes in the gap', says: 'They are the wrong size. You leave them there, as one leaves a light on. When you come back they are at the gate, side by side, and quite dry. In the hall there is no gap any more. There is a large pair, with mud on, and nobody has scolded him.' },
            { id: 'wait', label: 'Wait with them', says: 'You sit down on the bench across the way. You do not know how long it is. It is that evening. At some time somebody sits down on the other end. He is out of breath. You look straight ahead, since one does. Then he gets up, and crosses over, and the door opens before he has touched it.' },
          ] },
        ],
        end: 'On the bench beside you there is a ribbon, tied in a bow, as one ties it for somebody else. It must have been a birthday present. It is quite usual, you think, for there to be a few things left over at the end of a day.',
      },
    ],
  },
  // ---- 401. Standing Water
  {
    id: WATER,
    people: {
      kang: {
        lines: [
          { says: 'You see that one? No, not that. The one behind it, that is hardly there. That is the one. Good. Now you know as much as I do, and you have no cough.', when: [{ eye: `${WATER}.sets`, of: 2 }] },
          { says: 'All twelve, and ten waves at the last. Hm. I have only this to say to you, and I shall say it once. Go indoors, and get dry.', when: [{ course: `${WATER}.posts`, tier: 5 }] },
        ],
        offers: [`${WATER}.tell`],
        works: [{ is: 'judge', eye: `${WATER}.sets`, label: 'Watch the waves with him' }, { is: 'spar', ladder: `${WATER}.pupils`, label: 'Practise in the shallows' }],
      },
    },
    things: { posts: { offers: [`${WATER}.posts`], works: [{ is: 'records', courses: [`${WATER}.posts`], label: 'Look for your own marks' }, { is: 'dwell', ground: `${WATER}.furthest`, label: 'Stand, and do nothing else' }] } },
    topics: [{ id: `${WATER}.tides`, place: WATER, name: 'How a tide is told beforehand', says: 'By the moon, less what the wind has to say about it.' }],
    eyes: [{
      id: `${WATER}.sets`, place: WATER, name: 'Which one is coming', ranks: ['Has been washed up', 'Turns their feet in time', 'Knows the one behind it'],
      says: 'They come in sets, says Kang. Nobody knows who counts them. The thing is to see what is coming while there is still time to do something about your feet. He sits on the bench in his blanket, with his eyes half shut. “That one,” he says. “What do you do?”',
      answers: [{ id: 'stand', label: 'Stand, it is nothing' }, { id: 'low', label: 'Go down low' }, { id: 'let', label: 'Let it lift you' }, { id: 'out', label: 'Get out' }],
      lots: [
        lot('white', 'low', 'It has broken already, a long way out, and comes in as a wall of white, roaring, as high as your chest.', 'It is all noise and no feet. It wants you by the top half. Do not have one.'),
        lot('green', 'let', 'It is tall and green, and as smooth as a bottle. It has not broken. You can see a fish in it, going along with it.', 'It is only going by. If you let it, it puts you down again where you were. The fish knows that.'),
        lot('small', 'stand', 'It comes up to your knee. It is all foam and fuss, and there is a dog in it.', 'Think about lunch.'),
        lot('suck', 'out', 'There is no wave. The water runs out, past your ankles, past the third post, and it does not stop. There are crabs lying there, looking embarrassed.', 'When it takes that much, it means to bring it back. We are leaving. Do not run, walk quickly, and take the child with you.'),
        lot('cross', 'low', 'One comes from the front, and one, smaller, from the left. They are going to meet just where you are.', 'It is not the big one. It is that they do not agree. Get down, and have them settle it over your head.'),
        lot('behind', 'let', 'It is a small one. But behind it the horizon has got a little thicker.', 'It is not that one. It is the one behind. You have the time of one breath, so take it.'),
        lot('flat', 'out', 'It has gone quite flat. There is not a sound. All the gulls have got up at once, and are flying inland.', 'They have not forgotten something at home. Out.'),
        lot('ripple', 'stand', 'There is a dark patch coming over the water, quickly, with small sharp ripples.', 'That is only wind. It feels like more. Shut your mouth, it is salt.'),
      ],
      gives: [{ body: true }],
    }],
    ladders: [{
      id: `${WATER}.pupils`, place: WATER, name: 'Up to the knees, and pushing', says: 'It is not fighting, says Kang. It is standing, only with somebody who would sooner that you did not. It is done up to the knees, between the first post and the third, and whoever is sitting down has lost. The children on the bench give points for how.',
      rungs: [
        rung('Pang, who floats', 'He has eaten well.', 0.75, 'patience', 'He comes at you with his whole weight. Then a wave comes, and he has none. He goes up like a cork, looking worried, and waits to be let down again.', 'You wait for the next wave, and then you have only to steer him. “Eight,” say the children. “He waved.”', 'He has sat down on you. It is quite warm under there.'),
        rung('Little Ting, with the file', 'He has taken it out of his teeth for this.', 0.9, 'force', 'He is everywhere. He dives, and comes up behind you, and dives. But he weighs as much as a wet dog, and each time that he comes up he has to breathe.', 'You take hold of him by the belt, and hold him up. He goes on swimming in the air for a while.', 'Somebody has tied your ankles together with weed.'),
        rung('Sun, the eldest', 'He says that it is his left leg. Or his right.', 1.05, 'speed', 'He stands very well. He stands so well that he likes it. And before he does anything he has a look at Kang, to see whether Kang is watching.', 'You go while he is looking. He sits down in the sea with great dignity. “I nearly had that,” he says.', 'You lean, and there he is. He has not moved. You have.'),
        rung('Kang', 'He has given somebody his blanket to hold.', 1.25, 'guard', 'He does nothing at all. He coughs. You feel that you ought to do something, and it is that, exactly that, which he is waiting for.', 'You do nothing either. The two of you stand there. The tide goes out. After a good while he sits down, on purpose, with a splash. “I have a cough,” he says. “And I am hungry.”', 'He has coughed, and you have asked him whether he is all right, and then you were lying on your back.', { body: true }),
      ],
      top: 'The children hold up all their fingers. One of them has taken off his shoes as well.',
    }],
    grounds: [ground(`${WATER}.furthest`, 'Your furthest post', 'water', 'body', 'You are not here to hold out. That was the other thing. You go to the furthest post at which you are at home, and stand there, and see what it is like.',
      depth('The first post', 8, 'It takes the sand from under your heels. You let it have the sand. It seems that you can stand on what is left.', FIRST),
      depth('The sixth post', 12, 'Up, and down. You are lighter, and heavier. There is something in the middle of you that is always the same, about as large as a fist. You had not met before.', 'You are too near to the shore yet. You can still hear the children.', [{ course: `${WATER}.posts`, tier: 2 }]),
      depth('The ninth post', 18, 'There is only your head, and now and then not even that. It is quiet when you are under, and loud when you are up, and after a while it is all one. You do not hold your breath. You leave it somewhere, and come back for it.', 'It is only your head that is still out. That is what bothers it. Go further, by days, and not all at once.', [{ course: `${WATER}.posts`, tier: 3 }]),
      depth('The twelfth post', 25, 'Nobody is holding out here. There is a post, and there is a sea, and there is a place where the sea goes round. You have been standing next to him the whole time, whoever he was, twenty years old, in the coldest month. He is still holding out for her. You could tell him that it was well done.', 'It is the last one. There is a name on it. You would have to have been there, and have held.', [{ course: `${WATER}.posts`, tier: 5 }, { did: `${WATER}.twelfth` }]))],
    tasks: [
      {
        id: `${WATER}.posts`, title: 'As many as will have you', land: L, sub: 'The twelve posts', again: true, when: { realm: 1, hours: [5, 21], done: [`${WATER}.first`] },
        asks: ['You go out by yourself, post by post, and stand at each for as long as a wave needs. Nobody counts aloud. When it has you, it has you, and you go in with it, feet first, and that is how far you got today. The furthest one is scratched on the bench. Under yours there is a good deal of room, and over it there is some too.'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'post1' }, { id: 'post2', after: 3 }, at('post3', 'To the knee. It pulls at you like a child.', 4), { id: 'post4', after: 5 }, at('post5', 'To the waist. You have stopped looking at your feet. They are not there.', 6), at('post6', 'It lifts you, and puts you back.', 7), { id: 'post7', after: 8 }, at('post8', 'You go under, and come up, and are not surprised.', 9), at('post9', 'Here is your mark. You put a thumb on it.', 10), at('post10', 'The bench is very small. Somebody on it has stood up.', 12), at('post11', 'That is where the other three stop.', 14), at('post12', 'It goes over you, and you stand there, and it goes on.', 16)], spoilt: { fell: 'It has you. You go in on your back, with your toes out of the water. “Nine,” say the children. “He did not wave.”' } }],
        end: 'You let the next one take you in, all the way, like somebody being seen home. Kang has got up. He has the blanket off, and holds it out.',
        course: { by: 'marks', tiers: [{ name: 'To the third post', marks: 3 }, { name: 'To the sixth post', marks: 6, gives: { body: true } }, { name: 'To the ninth post', marks: 9 }, { name: 'To the eleventh post', marks: 11 }, { name: 'To the twelfth post', marks: 12, gives: { insight: 'water' } }] },
      },
      {
        id: `${WATER}.tell`, title: 'When it will be where', land: L, sub: 'Kang, who has a cough', gives: { topic: `${WATER}.tides` }, when: { hours: [5, 20], done: [`${WATER}.first`] },
        asks: ['“They say in the villages that one cannot know,” says Kang. “One can know. One has to look at three things, and not leave out the third.” He has a stick, and wet sand. “The moon pulls. When it is round, or when it is not there at all, it pulls hardest. In between it is lazy. That is the first. Every day it is later by most of an hour. That is the second.” Then he stops, and coughs, and looks at you. “And the third is standing behind you, blowing down your neck,” he says.'],
        parts: [
          { is: 'marks', says: 'Go and see what each of them has written on the beach.', marks: [at('weedline', 'There is an old line of weed, high up, quite dry. That was the full moon, half a month ago.'), at('stick', 'He put in a stick at yesterday’s high water, and wrote the hour on it. Now is that hour, and the water has still a good way to go.'), at('foam', 'The wind is off the sea. There is foam lying beyond the stick already, in heaps, shaking.')] },
          { is: 'solve', says: '“So tell me tonight’s,” says Kang. “In the right order, or you will get your feet wet.”', right: ['moon', 'later', 'wind'], wrong: 'He draws your line in the sand, and the two of you stand behind it. It comes over your boots. “The moon first,” says Kang. “It was there first.”', turns: [{ id: 'wind', label: 'Add what the wind brings' }, { id: 'moon', label: 'See how round the moon is' }, { id: 'later', label: 'Make it later by most of an hour' }] },
        ],
        end: 'You draw your line. You stand behind it. It is dark by now, and cold, and the sea comes up the beach, foaming, and runs out flat, and stops a hand’s breadth from your toes. It lies there and glitters. Kang says nothing. He has let you have the blanket.',
      },
    ],
  },
  // ---- 402. Blue Fire on the Pines
  {
    id: BLUE,
    people: { shan: {
      lines: [
        { says: 'I put it up last market for a smell, and nothing came. That is twenty. My daughter took in her nets, and shouted up, “Never mind, Father, I had to wash the boat!” So now I have been wrong twenty times, and I have never slept so well.', when: [{ chose: `${BLUE}.twentieth`, as: 'up' }] },
        { says: 'They have made a rule of it, down there. When the flag goes up they come in, and nobody asks. And when it was nothing, each of them owes me one fish, for the fright. I have told them that it ought to be the other way about. They will not have it.', when: [{ chose: `${BLUE}.twentieth`, as: 'ask' }] },
        { says: 'I put it up myself, did you see? You only stood there. I have gone over it, and you did not do anything at all. I should like you to come and do that again some time.', when: [{ chose: `${BLUE}.twentieth`, as: 'wait' }] },
      ],
      asks: [{ id: 'danger', ask: 'What does one do up here in a storm?', says: 'Not the tallest tree. Not the lone one. Not the ridge. Iron out of your sleeves. If your hair stands up, sit on your heels and make yourself small. And if somebody is on the ridge with a basket, then never mind all that, and go and get them.' }],
      offers: [`${BLUE}.twentieth`, `${BLUE}.ridge`],
    } },
    things: { tree: { works: [{ is: 'dwell', ground: `${BLUE}.between`, label: 'Sit where he sits' }] } },
    changed: [{ id: 'stormFlag', when: [{ did: `${BLUE}.twentieth` }], model: 'bannerRed', by: 'tree' }],
    topics: [{ id: `${BLUE}.calm`, place: BLUE, name: 'The quarter of an hour before', says: 'It does not get louder. It gets quiet, and everything light leans the same way.' }],
    grounds: [ground(`${BLUE}.between`, 'Between the light and the thunder', 'lightning', 'element', 'It need not be storming. The tree has had it so often that something of it has stayed. One sits in the seat of an old man, with one’s back to the bark, and waits for what is not coming today.',
      depth('Pitch', 6, 'Your fingers smell of pitch, and it hums at your back, as a jar hums when somebody has just gone out of the room and shut the door.', FIRST),
      depth('Small', 12, 'You had thought that courage would be large. It is about the size of somebody sitting on their heels. In there it is quite roomy.', 'You have not been here when it mattered. Sit through one, with him, up to the end.', [{ did: `${BLUE}.sit` }]),
      depth('What it was looking for', 18, 'It does not come down. You had that wrong. Something goes up first, thin as a thread, out of the grass, out of the tree, out of you, and says: here. Every blade of grass on the ridge says it. It takes the one that has said it as though it meant it.', 'You know what goes before it only by hearsay. Learn to see it coming on a fine day.', [{ knows: `${BLUE}.calm` }, { realm: 4 }]))],
    tasks: [{
      id: `${BLUE}.twentieth`, title: 'The twentieth time', land: L, sub: 'Old Shan, the lookout', gives: { topic: `${BLUE}.calm` }, when: { hours: [6, 17] },
      asks: ['There is a red flag. If it goes up in time they see it from the water, and nobody need run. Old Shan has it under his arm, rolled up, and tied. “I have been wrong nineteen times,” he says. “Each time it was five boats, and a day’s fish. They have never said anything. That is the worst of it.” It is a fine warm morning. “I thought that I had smelt something,” he says. “And then I thought: twenty.”'],
      parts: [
        { is: 'marks', says: 'Go and look at it for him. You have not been wrong yet.', marks: [
          at('ants', 'The ants are shutting their doors. They do it from inside, with a grain of sand each. They have no fish to lose, and can say what they think.'),
          at('anvil', 'Far out there is one cloud, white, with a flat top like a smith’s block. The wind at your back is blowing toward it. It is breathing in.'),
          at('tarPot', 'So that is the smell. Down on the slope somebody is tarring a boat. That is Uncle Fu, and his pot. He was number eleven of the nineteen, as well.'),
          at('knee', 'Old Shan is sitting under the third tree and rubbing his left knee. He has not noticed that he is.'),
        ] },
        { is: 'choose', says: 'That is three for it, and one pot of tar. “Well?” says Old Shan. He does not untie the flag. One can see the five boats from here, quite small, and one can see that they are getting something.', options: [
          { id: 'up', label: 'Take one end of the flag, and pull', says: 'He holds the other end. He could have let go. It goes up with a crack, and down on the water five sails come round, one after another. Nobody shakes a fist. It takes you both a while to see that they are not going to.' },
          { id: 'ask', label: 'Go down, and let them say', says: 'You wade out to the first of them. “He has not put it up,” she says, “since the spring. We look every hour. We thought that he was ill.” It is his daughter. She has the anchor in already. “Nineteen?” she says. “Who has been counting?”' },
          { id: 'wait', label: 'Stand beside him, and say nothing', says: 'It is a long hour. He looks at the cloud, and at the boats, and at you, and you look at the flag. Then he says a word that you had not expected of him, and unties it with his teeth.' },
        ] },
        { is: 'marks', nextDay: true, says: 'In the night a wind goes over the ridge, and is gone again. Whether that was it, or was only a wind, one cannot tell. Come up in the morning.', marks: marks('flagpole') },
      ],
      end: 'On the pole, under the flag, somebody has hung up five fish by the gills, one from each. There is no message. Old Shan has walked round it several times. “They have not even been gutted,” he says, quite hoarse, and sits down.',
    }, {
      id: `${BLUE}.ridge`, title: 'Somebody with a basket', land: L, sub: 'Old Shan, the lookout', again: true, pay: { itemId: 'spirit_wood' }, when: { realm: 3, sky: ['storm'] },
      asks: ['“There is somebody on the RIDGE,” says Old Shan. There is. It is a woman from Gullwatch, with a basket. The best bark is up there after a storm, and she has thought that she would be first. The blue is on all the trees. “She is deaf on the one side,” says Old Shan. “She has it turned to us.”'],
      parts: [{ is: 'marks', inOrder: true, within: 140, marks: [{ id: 'lastTree' }, at('hollow', 'You go by the hollow, and not by the top. It is further, and that is why there are still people who can tell you so.'), at('woman', 'You touch her on the arm. She turns round, and sees your hair, which is standing up. She drops the basket.'), at('down', 'You are both sitting on your heels, in the hollow, very small. Then it is white.')], spoilt: { ridge: 'You took the short way, along the top. Every hair you have got up and pulled you down again by your own collar. Back, and round by the hollow.' } }],
      end: 'When you can hear again, she is talking. Where she had stood it is smoking. A branch has come down by your boots, with the finest bark on it that either of you has ever seen. She takes the bark. You may have the wood.',
      later: { asks: ['“Not AGAIN,” says Old Shan. This time there are two on the ridge. They have come up from inland, he says, to look at the pretty lights.'], ends: ['They are very pale, and very polite, and hold hands all the way down. They have had a look at the pretty lights.', 'It is a goat. You sit on your heels in the hollow, the two of you. It is the first time that anyone has explained it to her.'] },
    }],
  },
  // ---- 403. The Man Who Owes a Boat
  {
    id: BOAT,
    people: { ruan: {
      lines: [{ says: 'Get in, get in! To the left? Everything is to the left! I have found that out. If you go on to the left for long enough you get to the right.', when: [{ met: 'ruan', days: 3 }, { did: `${BOAT}.float` }] }],
      asks: [{ id: 'eel', ask: 'Tell him how the hill ship is joined', says: '“Pegs,” says Ruan. “So that is what they are for! I had one over. I have been using it as a spoon.” He goes round the boat, and finds a hole, and puts it in. It fits. Something that had been rattling since the ribs stops rattling. He sits down. “It was very good as a spoon,” he says.', when: [{ knows: `${SHIP}.keels` }] }],
      offers: [`${BOAT}.leak`],
      works: [{ is: 'gift', likes: ['boat_pitch', 'pine_resin', 'twisted_rope'], says: '“Do I owe you for that?” asks Ruan. You say no. He looks at it from all sides. “I am not used to it,” he says. “Let me at least tell you about the whale.”' }],
    } },
    things: { boat: { works: [{ is: 'craft', craft: 'boats', label: 'Borrow his tools', when: [{ did: `${BOAT}.plank` }] }, { is: 'ride', line: `${BOAT}.left`, label: 'Climb in', when: [{ did: `${BOAT}.float` }] }] } },
    rides: [{ id: `${BOAT}.left`, place: BOAT, name: 'Round by the left', by: 'boat', fare: 0, hours: [7, 19], sky: ['rain', 'clear', 'cloud', 'fog'], says: 'It only goes to the left. If one knows that, one can get to nearly everywhere, says Ruan, it is a matter of when to begin. He takes no money. He has reckoned it up, and he owes the world some four hundred trips.', stops: [
      { place: DRIFT, name: 'Driftrow' }, { place: GRASS, name: 'Saltgrass, at Widow Ning’s door' }, { place: WATER, name: 'Standing Water', when: [{ did: `${WATER}.first` }], shut: '“They throw things,” says Ruan. “No, it is only points. But I got a two.”' }, { place: TIDE, name: 'Tidewatch, behind the fish market' },
    ], talk: [
      '“You bail,” says Ruan. “I row. It is quite even. I had it reckoned out.”', '“That is where it was. The whale. Well. That is where I said that it was. I have grown fond of the place.”', '“Listen! It has stopped creaking. Now it is creaking again. I always like it when it begins again.”',
      '“She said that it is not the same one. I said no. She said, it pulls to the left. I said yes. She said, so did the other.”', '“I had a letter from Du Zhanhun. He writes, ‘Nothing outstanding.’ I have hung it up.”', '“There is a fish in the boat. That is quite usual. He gets off at Saltgrass.”',
    ] }],
    tasks: [{
      id: `${BOAT}.leak`, title: 'It lets in only a little', land: L, sub: 'Ruan, who borrowed a boat', again: true, pay: { itemId: 'boat_pitch' }, when: { hours: [7, 19], done: [`${BOAT}.float`] },
      asks: ['“It is not a leak,” says Ruan. “It is where it breathes.” It breathes in rather a lot. She lies on her side on the sand, with a fire under the pot, and every seam wants looking at. He has marked the places with chalk. Then it rained. “It was somewhere there,” he says, and shows you the boat.'],
      parts: [{ is: 'guess', says: 'Where does it come in?', tries: 2, wrong: 'You pitch it, and it is very well pitched. You push her out, and Ruan sits down in the water that is already there. “Not there, then,” he says.', among: [
        { id: 'door', label: 'Round the door in the bottom', tell: 'It drips from the bottom, slowly, in the shape of a rectangle. It has a keyhole.' },
        { id: 'peg', label: 'By the third rib', tell: 'There is a round hole by one of the ribs that is as clean as a whistle. Something has fallen out. There is a spoon in his pocket.' },
        { id: 'name', label: 'Under the name', tell: 'It runs out from behind the paint. He had put in a nail to hold the board while the letters dried, and had pulled it out again, being tidy.' },
        { id: 'knot', label: 'At the knot in the plank', tell: 'One of the planks has an eye in it. You press, and the eye falls out, and something looks in at you. It is a crab.' },
      ] }],
      end: 'You push her out, and she sits on the water like a hen. Both of you look at the bottom. It is dry. It is dry for as long as it takes to say so. “A LITTLE,” says Ruan with satisfaction.',
      later: { asks: ['She is on her side again. “She missed you,” says Ruan. The pitch is bubbling.'], ends: ['The fish has been put back into the sea. It is waiting beside the boat, to be let in.', 'Widow Ning has come along with a rag. She does the last seam. She has done that before, on another one, and she does it without looking.'] },
    }],
  },
  // ---- 404 and 412. Tidewatch Harbour, and the market on the pier
  {
    id: TIDE,
    people: {
      hai: { works: [{ is: 'bench', craft: 'cuisine', label: 'Take the second stove' }, { is: 'order', maker: `${TIDE}.kitchen`, label: 'Ask what else she cooks' }], lines: [{ says: 'Four in the morning, and all of them hungry, and all of them have caught the largest. Hold this ladle. No, hold it like a weapon.', when: [{ event: 'fishMorning' }] }] },
    },
    things: { pier: { works: [{ is: 'bench', craft: 'fishing', label: 'Fish from the end of the pier' }, { is: 'contest', contest: `${TIDE}.table`, label: 'Read the slate for the long table' }] } },
    newPeople: [
      { id: 'pilot', by: 'pier', name: 'Harbour Pilot Mei Po', who: 'She brings in whatever is out there, at any hour, in slippers.', look: 'oldWoman', works: [{ is: 'ride', line: `${TIDE}.coaster`, label: 'Ask who is sailing where' }], offers: [`${TIDE}.bring`], lines: [
        { says: 'I do not ask what they have got in the hold. I ask how deep she sits. That tells me what they have got in the hold.' },
        { says: 'You brought her in between the two of them with a hand on each side! I have told it on the quay as if I had done it, and then I felt bad, and told it again.', when: [{ did: `${TIDE}.bring` }] },
      ], asks: [{ id: 'nine', ask: 'Ask her the pilot’s nine questions', says: 'She answers them like somebody eating peas. Depth. Wind. Tide. Light. Who is at the wheel, is he sober, has he quarrelled, has he slept. At the ninth she stops. “Whether to go at all,” says Mei Po. “My brother never got as far as nine. He was so quick with the first eight.” She takes off a slipper and shakes out the sand. “I ask that one first now,” she says.', when: [{ knows: 'thousandIsles:schoolOfNineSails.pilot' }] }] },
      { id: 'chandler', by: 'menders', name: 'Chandler Old Pu', who: 'Everything that a boat has ever wanted hangs from his ceiling.', look: 'merchant', hours: [6, 20], serves: ['trade'], goods: ['spirit_spring_water', 'willow_perch', 'spirit_jade'], works: [{ is: 'order', maker: `${TIDE}.loft`, label: 'Have something made for a boat' }, { is: 'supply', house: `${TIDE}.quay`, label: 'Ask what the ships are short of' }], lines: [
        { says: 'Mind your head. That is an anchor. Mind your head. That is another.' },
        { says: 'You ducked! Before I said it! There are people who have sailed for forty years and have a dent from my shop.', when: [{ met: 'chandler', days: 2 }] },
        { says: 'You are on the shelf. No, up there. I have put a ticket on it with your name. It is for whatever comes in that I think you would like.', when: [{ supplied: `${TIDE}.quay`, of: 2 }] },
      ] },
      { id: 'innwife', by: 'hai', name: 'Innwife Song of the Dry Bed', who: 'It is called that because it is the only one that is.', look: 'stallholder', works: [{ is: 'rooms', inn: `${TIDE}.dryBed`, label: 'Ask for a room' }], lines: [
        { says: 'With a view of the sea, or without? With is cheaper. They have all seen it.' },
        { says: 'You slept through the bell. Now you are from here.', when: [{ met: 'innwife', days: 3 }] },
      ] },
      { id: 'waiting', by: 'pier', name: 'A man with a travelling chest', who: 'He is going to the Isles. He has been going for some time.', look: 'scholar', hours: [7, 19], lines: [
        { says: 'It is the tide after next. I have asked. I should not like to be in anybody’s way, going too early.' },
        { says: 'It was a fine boat. It had just gone, or it was just going. My sister writes that there is no hurry. She has written that since the spring before last.', when: [{ met: 'waiting', days: 2 }] },
        { says: 'I carried the lamp for the pilot last night. Her regular boy was ill. I was out there until it got light, and I was not sick at all! So I may stay a little. She says that I have a good arm. And one can see the Isles from out there, you know. They are very pretty.', when: [{ did: `${TIDE}.bring` }] },
      ] },
      { id: 'elephant', by: 'pier', name: 'A merchant with something under a cloth', who: 'He comes with the market, and is gone by breakfast.', look: 'merchant', hours: [4, 11], seen: [{ event: 'fishMorning' }], serves: ['trade'], goods: ['spirit_jade', 'spirit_spring_water', 'dragon_blood_grass'], lines: [
        { says: 'I do not say what it is. I only say that it is alive, and has eaten my hat. If you wish to look, look quickly. It does not care to be looked at slowly.' },
        { says: 'It was a goose. I should not tell you that. But you came back, and one gets tired of the cloth. So does she.', when: [{ met: 'elephant', days: 2 }] },
      ] },
    ],
    newThings: [{ id: 'nightCatch', by: 'pier', name: 'What lies on the long table', use: 'Walk along it', hidden: { until: [{ event: 'fishMorning' }] }, text: [
      { says: ['It is forty steps long. There are red ones, and blue ones, and one that is flat and has both its eyes on the same side, and seems to be holding it against you. Nobody has a scale. People say “hm”, and walk on.'] },
      { says: ['It is spring, and everything on the table is thin, and has roe. Every third fish has a leaf laid over it. Those go back in the water at noon, all of them together, and the whole pier watches them go.'], when: [{ season: 'spring' }] },
      { says: ['It is summer. They have laid the fish on wet weed, and a boy walks up and down with a can. At the end by the land stands a tub with one very old turtle in it. She is not for sale. She has come to look.'], when: [{ season: 'summer' }] },
      { says: ['It is autumn, and one cannot see the wood of the table. The herring has come. There is so much of it that the four net menders are laying it in rows, singing, to have done with it.'], when: [{ season: 'autumn' }] },
      { says: ['It is winter. There are eleven fish on forty steps of table, with a good deal of room between them. Each has a name lying by it, and people take off their caps, to the fish or to whoever was out there for it.'], when: [{ season: 'winter' }] },
    ] }],
    inns: [{ id: `${TIDE}.dryBed`, place: TIDE, name: 'The Dry Bed', rooms: [
      { id: 'bunk', name: 'A bunk among the crews', price: 1, says: 'There are eight bunks, and nine kinds of snoring. In the night they all turn over at once, when the tide does.' },
      { id: 'view', name: 'The room with the view', price: 3, says: 'You see masts, and between the masts the Reach, and a lamp going out to it. You lie there, and wait until it has come back.' },
      { id: 'captain', name: 'The captain’s room', price: 8, quiet: true, says: 'It is in the middle of the house. It has no window, and four thick walls, and one cannot hear the sea. Captains cry when they see it.' },
    ], book: ['“I heard the sea all night. I asked for a room on the other side. I heard it there. I am told that it is my own ear.”', '“Bed dry. Boots not.”', '“To the gentleman in the next bunk: it was not the horn of a ship, and I am sorry that I called out ‘ahoy’.”', '“We came in on the last of the tide, with four hands on the pump. She had soup on the table, and had set one place for each of us. She had counted us from the window.”', '“Left a key here in the year of the big herring. Is it still here?” Below it, in Innwife Song’s hand: “It is on the hook.”'] }],
    makers: [
      { id: `${TIDE}.kitchen`, place: TIDE, who: 'hai', name: 'Not out of the pot', says: '“The pot is for everybody,” says Cook Barnacle. “If you want something for yourself, you bring it yourself, and I do it, and you do not tell the others.” She does it at the back, with the door shut. The smell goes out by the front.', done: 'She has wrapped it in a leaf, and tied it with a bit of net. It is still so hot that you pass it from one hand to the other all along the quay.', makes: [made('herb_braised_meat', 1, 1, [['beast_meat', 3], ['spirit_grass', 2]]), made('lotus_root_congee', 1, 1, [['dew_lotus', 2], ['spirit_rice', 1]]), made('smoked_perch', 2, 2, [['willow_perch', 2], ['spirit_wood', 1]]), made('serpent_soup', 1, 2, [['serpent_gall', 1], ['spirit_rice', 2]])] },
      { id: `${TIDE}.loft`, place: TIDE, who: 'chandler', name: 'Old Pu’s loft', says: 'What does not hang from the ceiling is made upstairs, by two nephews, who have never been seen. One hears them walking. Old Pu shouts up what is wanted, and in due time it is let down on a string.', done: 'It comes down on the string, and turns, and stops in front of your nose. “Thank you!” you call up. The walking stops. Then somebody up there blows his nose.', makes: [made('boat_sail', 1, 6, [['twisted_rope', 1], ['spirit_thread', 2]]), made('hand_net', 1, 3, [['twisted_rope', 1], ['spirit_thread', 1]]), made('boat_plank', 1, 1, [['spirit_wood', 2]]), made('crab_pot', 2, 2, [['thin_cane', 4], ['twisted_rope', 1]])] },
    ],
    supplies: [{ id: `${TIDE}.quay`, place: TIDE, name: 'What goes aboard', says: 'A ship that has been out for a month wants everything, and wants it by the next tide. Old Pu has it on a slate, ship by ship. No names, only a drawing of each. “They come in at night,” he says, “but they eat like anybody else.”', wants: [
      { goods: [['spirit_rice', 28]], says: 'Rice for a two-master. He has drawn her with a hungry face.' },
      { goods: [['dew_lotus', 10], ['spirit_grass', 15]], says: 'Something green, for people whose teeth have begun to be loose.' },
      { goods: [['boat_plank', 8], ['boat_pitch', 10]], says: 'Planks and pitch. One of them has met a rock, or a rock has met her.' },
      { goods: [['bait_worms', 18]], says: 'Worms, for the deep lines. Old Pu holds the slate at arm’s length for that one.' },
      { goods: [['medicine_jar', 5], ['minor_healing_pill', 5]], says: 'Something for the ship’s chest. The last one had only got a bottle in it, and that was empty.' },
    ], ranks: ['Is let in by the back', 'Has a ticket on the shelf', 'Is drawn on the slate'], thanks: ['He has shown you where the back door is, and which of the anchors one ducks under there.', 'There is a shelf over the window for things that have been put by. One of the tickets has your name on it. It is spelt as it sounds.', 'On the slate, between two ships, there is a small figure with a sack on its shoulder. The crews have begun to touch their caps to it.'] }],
    rides: [{ id: `${TIDE}.coaster`, place: TIDE, name: 'The coaster, when there is water', by: 'ship', fare: 3, hours: [5, 20], says: 'She is broad, brown, and never in a hurry, and she stops wherever somebody waves a shirt. It is Mei Po who says when. It is always when you have just sat down.', stops: [
      { place: GULL, name: 'Gullwatch, below the steps' }, { place: SHELF, name: 'Stoneshelf, by the basket' }, { place: GRASS, name: 'Saltgrass, if the birds are up' }, { place: DEW, name: 'Dewfield' }, { place: RIB, name: 'Ribstead' }, { place: DRIFT, name: 'Driftrow' },
    ], talk: [
      '“That is the Bell,” says Mei Po. “It rings when it is coming back. You have the time of one cup.”', '“There! No. That was a rock. It has been a rock every time so far. But one says ‘there’.”', 'A man has a hen on his lap. The hen has a ticket of her own.',
      '“You are sitting on the rope,” says somebody. Everybody stands up. It is always somebody else.', 'Someone passes round dried squid. It goes along the whole bench, and comes back, and is longer than it was.', '“On a day like this,” says Mei Po, “my mother used to say that one could see tomorrow from here.” You look. It is raining there too.',
    ] }],
    contests: [{
      id: `${TIDE}.table`, place: TIDE, name: 'The long table on the pier', on: { event: 'fishMorning' }, by: { skill: 'fishing' }, gives: { skill: 'fishing' },
      says: 'On the morning of the market the night’s catch is laid out on one table, forty steps long, and people walk along it with their hands behind their backs. Whoever has the best fish has the end by the sea, and a chair. It is not the largest that wins. Nobody can say what it is. What you know of fishing decides most of it, and the rest is what you do in the night.',
      turns: [
        { says: 'It is midnight. The boats go out with one lamp each. Mei Po asks you where you want to be put down.', options: [
          { id: 'crowd', label: 'Where the other lamps are', by: 0, says: 'It is very sociable. By two o’clock somebody has your line, and you have somebody else’s.' }, { id: 'edge', label: 'Where the water changes colour', by: 12, says: 'There is a line in the sea, like the edge of a carpet. You let down along it. It is quite dark on the far side.' }, { id: 'reach', label: 'Out by the Reach', by: -6, says: 'It goes flat there after an hour. You row home without having been told to.' },
        ] },
        { says: 'It bites, and it is heavy. It goes down, and down, and it is not in any hurry at all.', options: [
          { id: 'pull', label: 'Pull, before it thinks', by: -4, says: 'It thinks. You have the line, and the hook, and it has the rest.' }, { id: 'give', label: 'Give it line', by: 8, says: 'You sit there for an hour, the two of you, one at each end. Toward the end you are almost fond of it.' }, { id: 'feel', label: 'Hold it as if there were no line', by: 14, says: 'You think of a rod with nothing on it. You let it look at you. It comes up by itself, to see who you are.' },
        ] },
        { says: 'It lies on the table. The others have oiled theirs, so that they shine. An old man is coming along with his hands behind his back.', options: [
          { id: 'oil', label: 'Oil it as well', by: -4, says: 'He sniffs. “Sesame,” he says, and walks on.' }, { id: 'weed', label: 'Lay it on wet weed', by: 10, says: 'It lies there as if it had only stopped for a moment. He stops too.' }, { id: 'big', label: 'Tell him how big it was', by: 2, says: 'He holds up his hands and shows you how big his was. They are all like that.' },
        ] },
      ],
      rivals: [
        { name: 'Cook Barnacle’s nephew', strength: 24, says: 'He has caught a boot, and has laid it out beautifully.' }, { name: 'The four net menders, as one', strength: 44, says: 'They sing to it. You cannot make out whether it helps.' }, { name: 'A boy of nine, with a pin', strength: 58, says: 'He does not know that it cannot be done with a pin.' }, { name: 'Uncle Wu, eleven chairs', strength: 76, says: 'He has brought the cushion with him.' }, { name: 'A crew that does not give its name', strength: 90, says: 'What they have there has no name either. It winks.' },
      ],
      won: 'You are given the chair. It stands at the very end of the pier, and wobbles. You sit there with the sea on three sides, and everybody who goes by says good morning to the fish.', placed: 'You have a place in the upper third, between two aunts. They tell you what you ought to have done, one in each ear.', last: 'You are at the end by the land, next to the boot. A cat has sat down in front of you. She, at any rate, has made up her mind.',
    }],
    tasks: [{
      id: `${TIDE}.bring`, title: 'No papers and no light', land: L, sub: 'Harbour Pilot Mei Po', again: true, pay: { stones: 12 }, when: { hours: [18, 5] },
      asks: ['“There is one out there,” says Mei Po. “She has shown me no light, so I am not to know that she is there. But she does not know about the second bar.” She has her slippers on already. You are to stand in the bow with the pole, and call out how deep it is. “Not what you think,” she says. “What it is.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'soundingPole', marks: [{ id: 'cast' }, at('ship', 'She is a large black shape that smells of cinnamon. A voice says “good evening” very quietly, as if in a library.'), at('bar1', '“Three,” you call. “Three. Two and a half.” Nobody breathes. “Four.”', 5), at('bar2', '“Two.” She touches. You hear it all along her, like a seam giving. And she is over.', 6), at('berth', 'She lies at the quay as if she had always been there. By morning nobody will know since when.', 4)], spoilt: { aground: 'You called what you thought. She sits on the bar, leaning. It is an hour until the water lifts her off, and they give you tea, and do not say a word about it. Once more, from the boat.' } }],
      end: 'A hand comes over the rail and gives you something in a twist of paper. It is payment, and a piece of cinnamon. “I have not seen you,” says the voice. “It was very well done.”',
      later: { asks: ['“She has shown a light, this one,” says Mei Po. “It is the wrong colour. I do not know which is worse. Get the pole.”'], ends: ['There was a baby aboard, one day old. She has no papers either.', 'You had called “four”, and it was four. That is all there is to tell, says Mei Po, on a good night.', 'The voice says “good evening” before you have knocked. They are beginning to know your pole.'] },
    }],
  },
  // ---- 405. Ribstead
  {
    id: RIB,
    people: { gu: {
      lines: [
        { says: 'Twenty-two, and the one that had been broken. I have walked under it for sixty years. I thought that the builder had done that. There was no builder. It is a whale, I said so myself.', when: [{ did: `${RIB}.healed` }] },
        { says: 'You go with the grain now. You used to go with the clock. I can hear it from the street. Take the good stool.', when: [{ craft: 'bone', rank: 3 }] },
      ],
      asks: [{ id: 'pines', ask: 'Do you know the people under the pines?', says: 'He goes on sawing. “There used to be boats called Bao,” he says. “They brought us this.” He means the street. “That was the grandfathers. Nobody has brought one since, and I have never been sorry. One is enough, if one is careful.”' }],
      offers: [`${RIB}.healed`, `${RIB}.buttons`],
      works: [{ is: 'craft', craft: 'bone', teaches: true, when: [{ did: `${RIB}.comb` }] }, { is: 'order', maker: `${RIB}.bench`, label: 'Have something carved' }],
    } },
    things: { arch: { works: [{ is: 'dwell', ground: `${RIB}.hum`, label: 'Stand under the ninth pair' }] } },
    newThings: [
      { id: 'heap', by: 'gu', name: 'What is over', use: 'Look through the heap', works: [{ is: 'raw', raw: 'whaleBone' }], text: [{ says: ['It is the end of the tail, says Gui Ya, and it has lasted for a hundred and forty years. They take from it what they need. There is a rule: one says thank you. It is quite a small heap by now, and so is the rule, but nobody has ever left it out.'] }] },
      { id: 'openBench', by: 'heap', name: 'The long bench in the ninth rib', use: 'Sit down at it', works: [{ is: 'craft', craft: 'bone', label: 'Carve something' }], text: [{ says: ['Anybody may sit here. There are saws, and a bowl of water, and a cat who is asleep in the shavings. On the wall hangs everything that has ever broken at the seventh tooth.'] }] },
    ],
    makers: [{ id: `${RIB}.bench`, place: RIB, who: 'gu', name: 'To order, out of what is over', says: '“For the house, or for you?” says Gui Ya. “For the house it has to be quiet. For you it may squeak a little.” He asks what the room is like, and who sits where. Then he looks for a piece that has the same bend.', done: 'He has left one place rough, underneath, where nobody sees it but whoever dusts. “So that it knows what it was,” he says.', makes: [made('furn_clayCups', 1, 2, [['blue_clay', 5], ['forge_ash', 1]]), made('ironwood_arrow', 5, 2, [['ironwood', 2], ['whale_bone', 1]]), made('bone_knife', 1, 3, [['whale_bone', 3]]), made('thread_comb', 1, 4, [['whale_bone', 4]], 1)] }],
    grounds: [ground(`${RIB}.hum`, 'The street, when it hums', 'strength', 'sense', 'In a storm one hears it everywhere. On a quiet day one has to stand under the ninth pair and wait. It is so low that you hear it first with your teeth.',
      depth('One note', 6, 'You had thought that it was the wind in the washing. It is under that. Somebody has begun a word, and is taking a very long time over it.', FIRST),
      depth('Where the breath was', 12, 'It goes in at the first pair and out at the last. The street is as long as one breath of it was. You walk along inside, between the houses, and it is as if you were being drawn in, and held, and thought about.', 'It is only a street to you yet, with bones in it. Look at it as Gui Ya looks at his sack: what has it got?', [{ did: `${RIB}.healed` }]),
      depth('What it carried', 18, 'It had all this on its back, the whole sea, and it swam. It was not strong as a wall is strong. It was strong as somebody is who is going somewhere. The village has it still. You can see it in how they carry water.', 'It hums at you, and you listen with your ears. One of its kind is alive. Go out and have it look at you.', [{ did: `${PINES}.launch` }]))],
    tasks: [
      {
        id: `${RIB}.healed`, title: 'Who the street was', land: L, sub: 'Bone Carver Gui Ya', gives: { skill: 'enchanting' }, when: { hours: [8, 19], done: [`${RIB}.comb`] },
        asks: ['“My granddaughter has asked me what its name was,” says Bone Carver Gui Ya. “I said, whose? She said, the street’s.” He has put down his saw. “I know every piece of it by the grain. I have never asked it anything. You have younger knees. Go along it, and look up.”'],
        parts: [
          { is: 'marks', says: 'From the head to the tail, and look at what it has got.', marks: [
            at('jaw', 'At the well end lies the jaw. There are no teeth in it, and there never were. It lived on soup.'),
            at('rib11', 'The eleventh on the left is thicker in the middle, in a ring, like a bamboo. It had been broken, and it had healed. That takes a year. Somebody had to bring it soup.'),
            at('small', 'Under the smithy, where the belly was, the smith keeps a stool. It is one bone of a back, and it is much too small. It is from another.'),
            at('iron', 'In the shoulder there is a piece of iron as long as a hand. The bone has grown over it. It was there for thirty years before the end, and it was not the end.'),
          ] },
          { is: 'guess', says: 'What do you tell the granddaughter?', tries: 2, wrong: 'He thinks it over. “Then why the small one?” he says.', among: [
            { id: 'mother', label: '“She was a mother.”', tell: 'There is the small bone, where the belly was. It cannot have eaten it: it had no teeth, and lived on soup.' },
            { id: 'fighter', label: '“He was a great fighter.”', tell: 'The iron is in the shoulder from behind. It had been swimming away.' },
            { id: 'old', label: '“It was only old.”', tell: 'It was old, yes. But it had been old for a long time, and there was the small one, that was not.' },
          ] },
        ],
        end: 'She is four. She listens to all of it, with her comb in her mouth. Then she goes along the street, and pats every single rib, on both sides, as high up as she can reach. “Hello,” she says to each of them. By the next week there is a board at the well end. “Grandmother Street,” it says.',
      },
      {
        id: `${RIB}.buttons`, title: 'Eleven buttons for a coat', land: L, sub: 'Bone Carver Gui Ya', again: true, order: {}, when: { hours: [8, 17], done: [`${RIB}.comb`] },
        asks: ['Somebody has ordered buttons. They are done, all but the holes, and the holes are for you. “In the middle,” says Gui Ya. “If it is not in the middle, the coat will always look surprised.” Then they are to go down to Captain Lu, on his hill. He has a coat that he wears one day in the year, and the old ones have gone green.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'buttonBox', marks: [at('drill', 'You turn the drill with your palm, and blow. Eleven times. The dust smells of the sea, and a little of soup.', 8), at('thread', 'He runs a thread through them all, to see whether they hang straight. Ten do. “That is the one for the collar,” he says.', 4), { id: 'hill' }, { id: 'lu', says: 'Captain Lu holds one up to the light, and then to his coat. “Permission granted,” he says to it.' }], spoilt: { cracked: 'You leaned on it, and it has gone in two. He puts the halves back on the heap. “They will be something smaller,” he says. He gives you another.' } }],
        end: 'He sews them on himself, on the hatch, with his tongue between his teeth, as sailors do. When he does up the last there is one button left over. He looks at it. “For the cat,” says Captain Lu.',
        later: { asks: ['“Eleven more,” says Gui Ya. “It is for one of the crew this time. They all want them now.”'], ends: ['He puts them away in the drawer with his buttons, his whistle and his good cork. They are for the new year.', 'One of them hums when you hold it to your ear. He has that one sewn on nearest to the heart, and then denies it.'] },
      },
    ],
  },
  // ---- 406. Dewfield
  {
    id: DEW,
    people: { lian: {
      lines: [{ says: 'They are standing where they ought to! Feet in the cold, heads in the sweet. You did that so slowly that I fell asleep, and I have never fallen asleep beside that pond in my life.', when: [{ did: `${DEW}.gate` }] }],
      asks: [{ id: 'ducks', ask: 'What about the ducks?', says: 'We used to have seven ducks. They ate the snails, and the snails did not eat the lotus. Now I pick off the snails by hand, at night, with a lantern. If you should meet a fox, then tell it from me that I am not angry, only tired.' }],
      offers: [`${DEW}.gate`, `${DEW}.snails`, `${DEW}.leaves`], works: [{ is: 'order', maker: `${DEW}.kitchen`, label: 'Ask what the lotus is good for' }],
    } },
    newThings: [{ id: 'ducks', by: 'pond', name: 'Three ducks, on trial', use: 'Look at the slip on the gate', hidden: { until: [{ did: `${DEW}.gate` }, { did: `${DEW}.snails` }, { met: 'lian', days: 3 }] }, text: [
      { says: ['“They are here on trial,” it says on a slip. “They are not to run.” They do not know that it is about them. They go along the bank in a row, very quickly, with their heads down, and you can hear snails. Behind them stands a man who has slept.'] },
      { says: ['There are eleven. The slip has been changed. “They are here,” it says. The small ones cannot walk yet without falling over, and get up, and have a snail in their beak each time, as though they had only gone down for that.'], when: [{ season: 'summer' }] },
      { says: ['The pond is bare, and shines. The ducks stand on the bank with one foot up, and look at where the lotus was. On the slip somebody has added: “It comes back. We have told them.”'], when: [{ season: 'winter' }] },
    ] }, { id: 'sidePond', by: 'pond', name: 'A small pond of your own', use: 'Kneel down on the bank', hidden: { until: [{ did: `${DEW}.gate` }], hint: 'Beside the big pond there is a small one, with nothing in it but sky. It has salt on its edges.' }, works: [{ is: 'grow', as: 'sidePond', label: 'See to your pond', crops: ['dewLotus', 'spiritRice'] }], text: [{ says: ['It is three steps across. The sweet water comes in on top, by a reed, a finger’s breadth of it at a time. “You must not lean over it,” says a slip on a stick. Under it, in smaller letters: “You may. A little.”'] }] }],
    topics: [{ id: `${DEW}.sweet`, place: DEW, name: 'Sweet water on salt', says: 'It lies on top, if nobody stirs. One lets it in slowly, and takes it from the bottom.' }],
    makers: [{ id: `${DEW}.kitchen`, place: DEW, who: 'lian', name: 'All of it is good for something', says: 'The seed is for the heart, he says, and the root for the stomach, and the leaf to wrap it in, and the flower is for looking at, and that is for the heart as well. His wife does the boiling. She is the only one who may run in this village, and she does it on the landward side.', done: 'It is wrapped in a leaf, and the leaf is tied with a stem. There is dew on it still. It runs about on the leaf like a small animal that has lost its way.', makes: [made('lotus_seed_cake', 1, 1, [['dew_lotus', 3], ['spirit_rice', 1]]), made('lotus_root_congee', 1, 1, [['dew_lotus', 2], ['spirit_rice', 1]]), made('calm_qi_pill', 1, 3, [['spirit_grass', 2], ['dew_lotus', 2]]), made('minor_healing_pill', 2, 1, [['spirit_grass', 2], ['dew_lotus', 1]])] }],
    tasks: [
      {
        id: `${DEW}.gate`, title: 'Sweet over salt', land: L, sub: 'Lotus Uncle Zhen', gives: { topic: `${DEW}.sweet` }, when: { hours: [5, 16], done: [`${DEW}.bank`] },
        asks: ['The lotus stand badly. The salt has risen in the dry weeks, and they have pulled up their feet. “One has to let some out,” says Lotus Uncle Zhen, “and some in. Only the one lies on top of the other, and they must not notice that they are being moved.” There is a plug at the bottom of the bank, and a gate at the top, to the stream. He cannot bear to look. He is going to stand behind the shed.'],
        parts: [{ is: 'solve', says: 'What do you do first, so that they do not mix?', right: ['calm', 'plug', 'wait', 'shut', 'gate'], wrong: 'It goes round, brown, right down to the bottom. From behind the shed there comes a groan. He had said that he would not look. You both sit still until it is clear again.', turns: [{ id: 'gate', label: 'Let in the stream, by a finger’s breadth' }, { id: 'shut', label: 'Put the plug back' }, { id: 'wait', label: 'Let the salt run out below' }, { id: 'calm', label: 'Wait for the wind to drop' }, { id: 'plug', label: 'Draw the plug at the bottom' }] }],
        end: 'It runs in over a flat stone, without a sound, as one slides a letter under a door. In the evening the stems have let themselves down again. One after another they put a foot into the cold, and leave it there. He has come out from behind the shed.',
      },
      {
        id: `${DEW}.snails`, title: 'In place of seven ducks', land: L, sub: 'Lotus Uncle Zhen', again: true, pay: { itemId: 'dew_lotus' }, when: { hours: [19, 5] },
        asks: ['They come up the stems after dark. One goes round with a lantern and a pail and picks them off, lying on one’s stomach on a plank, for one must not wade. “They are quite nice snails,” says Lotus Uncle Zhen. “I carry them over the dune in the morning. They come back. I have marked one. It takes him nine days.”'],
        parts: [{ is: 'marks', holding: 'snailPail', inOrder: true, marks: [{ id: 'plank' }, at('near', 'Plip, in the pail. They draw in their horns, as if you had said something personal.'), at('middle', 'You have to hold your breath here, or the water shivers.', 5), at('far', 'This one has a blue dot on his back. Nine days. You put him in rather respectfully.', 5)], spoilt: { stirred: 'You put your hand in, up to the elbow, to save yourself. It goes round. On the bank somebody says “oh”, very quietly. You wait until it is clear.' } }],
        end: 'You carry the pail over the dune together. They sit in the wet grass and begin, one after another, to turn round.',
        later: { asks: ['The lantern is lit, and he has laid a sack on the plank for your elbows.'], ends: ['Blue Dot has done it in eight. He is given a leaf for it.', 'There is one with a red dot too, now. That is Little Lian’s. They have a bet on, about a bun.'] },
      },
      {
        id: `${DEW}.leaves`, title: 'Before they curl', land: L, sub: 'Lotus Uncle Zhen', again: true, order: {}, when: { hours: [5, 12] },
        asks: ['Cook Barnacle in Tidewatch wraps her fish in lotus leaves, and will not have any others. They are cut before the sun is on them. By noon they have curled up, and then they are no good, except for hats. “It is quite easy,” says Lotus Uncle Zhen. “One cuts them, and thinks of nothing, and walks quickly without shaking.”'],
        parts: [{ is: 'marks', inOrder: true, within: 420, holding: 'leafBundle', marks: [at('cut', 'You cut them under water, so that they do not notice until later.'), at('wrap', 'Wet cloth, and a wet leaf round the cloth.'), { id: 'road' }, { id: 'kitchen' }], spoilt: { curled: 'You sat down in the sun for a moment. Now you have eleven hats. A family on the road is very pleased with them. Go and cut some more.' } }],
        end: 'Cook Barnacle holds one up and looks at the light through it. “He sings to them, you know,” she says. “He thinks that nobody knows.” She slaps a mackerel on it, folds it twice, and it is a parcel.',
        later: { asks: ['They are standing in a tub in the shade, forty of them, face to face, like people on a ferry.'], ends: ['There was a frog in the bundle. He has been given a job, near the window.', 'She has sent something back for his wife, wrapped in one of his leaves. It is a circle, she says, and that is trade.'] },
      },
    ],
  },
  // ---- 407. Saltgrass
  {
    id: GRASS,
    people: { twig: {
      lines: [{ says: 'Five, and not one of them broken! My mother did it with her eyes shut. She said that one had only to be a little sorry for them, and then a little quicker than that.', when: [{ course: `${GRASS}.razors`, tier: 2 }] }],
      asks: [{ id: 'out', ask: 'Tell her about the drowned register', says: 'She does not take her eyes off the birds. “With their aprons full of shells,” says Auntie Samphire. She says nothing for a time. “When it goes further than the last stake,” she says then, “I ring the pot. Everybody goes up the dune, with the children, and sits there and feels foolish. We have felt foolish eleven times. I shall ring it a bit louder.”', when: [{ knows: `${STREET}.out` }] }, { id: 'crab', ask: 'And what does one do with the crab?', says: 'With HIM? He is all shell and bad temper. I give him to the hens, and he plays with them for a morning, and generally wins, and then he walks home. I have had him in the basket eleven times. I know him by the claw. The other one he left in my thumb.' }],
      offers: [`${GRASS}.razors`], works: [{ is: 'bench', craft: 'cuisine', label: 'Cook what is in it' }, { is: 'order', maker: `${GRASS}.pans`, label: 'Ask what she makes of it' }],
    } },
    things: { stakes: { offers: [`${GRASS}.stakes`], works: [{ is: 'records', courses: [`${GRASS}.stakes`], label: 'Read the board by the first stake' }], text: [{ says: ['They go out over the flats in a line, and stop. You look at yesterday’s wet, and at where the moon was, and at the grass, which is leaning inland. You have until the shadow of the first stake touches the bucket. It does not say so anywhere. You have worked it out.'], when: [{ knows: `${WATER}.tides` }] }] } },
    newPeople: [{ id: 'ning', by: 'twig', name: 'Widow Ning', who: 'She lent somebody a boat for an afternoon.', look: 'townswoman', hours: [6, 20], seen: [{ did: `${BOAT}.owner` }], offers: [`${GRASS}.rope`], lines: [
      { says: 'He had such a hat on. A straw one. I saw it for a long time, getting smaller. And then I thought, I ought to have told him about that rope.' },
      { says: 'He comes by on fine days, and knocks, and asks whether he may borrow it. It lies in front of my door. He built it. He asks every time.', when: [{ did: `${BOAT}.float` }] },
    ] }],
    makers: [{ id: `${GRASS}.pans`, place: GRASS, who: 'twig', name: 'Auntie Samphire’s step', says: 'She cooks on the step, with the door open, facing the flats, so that she can see the birds. If they fly up she leaves everything as it is. It has only burnt twice, she says, and neither time was she sorry.', done: 'It tastes green, and of salt, and of something behind it that you know, and cannot place. It is the wind, says Auntie Samphire. One cannot leave it out.', makes: [made('smoked_perch', 1, 1, [['willow_perch', 1], ['spirit_wood', 1]]), made('steamed_spirit_rice', 1, 1, [['spirit_rice', 3]]), made('beast_feed', 2, 1, [['spirit_rice', 2], ['lake_crab', 1]]), made('plain_antidote', 1, 2, [['spirit_grass', 2], ['rice_vinegar', 1], ['medicine_jar', 1]])] }],
    tasks: [
      {
        id: `${GRASS}.razors`, title: 'A pinch of salt', land: L, sub: 'Auntie Samphire', again: true, when: { hours: [6, 18], done: [`${GRASS}.tide`] },
        asks: ['There are holes in the wet sand, shaped like a key. “Somebody lives there,” says Auntie Samphire. She gives you the salt box. A pinch goes down the hole. “Then he thinks that the sea has come back, and puts his head out to see. He is a hand long, and as sharp as a razor, and you have hold of him. Not too soon, or he has gone down for good. And not too late, for the same reason.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'basket', marks: marks('hole1', 'hole2', 'hole3', 'hole4', 'hole5', 'hole6', 'hole7'), spoilt: { gone: 'You have a pinch of wet sand, and he has gone to tell the others. All over the flats, one after another, the holes close with a small sound, like people who have seen a visitor from the window. In the basket is what you had.' } }],
        course: { by: 'marks', hand: 'tap', tiers: [{ name: 'Supper for one', marks: 3 }, { name: 'Supper for two', marks: 5 }, { name: 'The neighbours may come', marks: 7, gives: { skill: 'cuisine' } }] },
        end: 'They lie in the basket, side by side, like something out of a drawer. “Butter,” says Auntie Samphire. “And do not count them. He at the bottom is only a stick.”',
      },
      {
        id: `${GRASS}.stakes`, title: 'Out to the bucket and back', land: L, sub: 'The white stakes', again: true, when: { hours: [6, 18], done: [`${GRASS}.tide`] },
        asks: ['Every child in Saltgrass has done it, and has been smacked for it, and has a time. Out along the stakes to the bucket, touch the lid, and home. The mud is soft on the left and softer on the right. “I have not seen you,” says Auntie Samphire. She has turned her chair round to have a better view. “If the birds go up, you turn, and never mind the bucket.”'],
        parts: [{ is: 'marks', inOrder: true, marks: marks('stake1', 'stake3', 'stake5', 'bucket', 'stake3back', 'home'), spoilt: { stuck: 'You are in up to the knee, and one of your boots means to stay. Four children come out with a plank. They do it very quickly, and without laughing until they have got you home.' } }],
        end: 'You touch the first stake. The water is at the fourth. It has not hurried at all. “Mud to the hips,” says Auntie Samphire. “That is a good sign. The slow ones are clean.”',
        course: { by: 'time', tiers: [{ name: 'As fast as an aunt', within: 150 }, { name: 'As fast as a child', within: 105 }, { name: 'As fast as a child who has been seen', within: 75, gives: { body: true } }] },
      },
      {
        id: `${GRASS}.rope`, title: 'A rope that is not rotten', land: L, sub: 'Widow Ning', keep: 'an arm’s length of rotten rope', use: { is: 'show', to: `${BOAT}.ruan`, says: 'Ruan takes it in both hands. It comes apart in the middle, all by itself, with a puff of dust. He looks at the one end, and at the other. “I tied it very well,” he says slowly. “Look. The knot has held.” It has. It is a beautiful knot. He asks whether he may keep that half.' }, when: { hours: [7, 19] },
        asks: ['She has still got the other end of it. It hangs on the nail by the door, an arm’s length of rope, with nothing on it. “I took it in that same evening,” says Widow Ning. “I have never liked to use that nail since.” She would like a new one, from Driftrow. And she would like it if you were to take the old one away with you.'],
        parts: [
          { is: 'marks', says: 'Go to Sao Mei. Tell her what it is for, and come back.', inOrder: true, marks: [at('sao', 'Sao Mei comes toward you backwards. “For NING?” she says. She lets go of the one that she has been making, and begins another, thicker. “Hold that end,” she says. “And do not let me fall over the goat.”'), at('door', 'You hang it on the nail. It is yellow, and smells of hay. The nail looks quite different.')] },
          { is: 'choose', says: 'Widow Ning has her hand on the new rope. “I knew that it was rotten,” she says. “I stood there. I thought, he is only going to be an hour. One thinks that.” What do you say?', options: [
            { id: 'both', label: '“You both tied it up.”', says: 'She laughs. It takes her by surprise, and she has to hold on to the door. “Yes,” she says. “And the pair of us have lain awake for it. In different villages.”' },
            { id: 'teach', label: '“Show me how one tells.”', says: 'She shows you: one twists it open and looks at the heart. If it is grey, it is no good, however well it looks outside. She shows you three times. Then she goes and does it to every rope in the village, and by evening there is a heap in front of her door, and nobody has drowned that year.' },
            { id: 'nothing', label: 'Tie the first knot with her', says: 'She puts her hands over yours. Round, and under, and back through. “I showed him the same,” she says. “He had such cold fingers.” It is a good knot. It would hold a ship, or an afternoon.' },
          ] },
        ],
        end: 'You carry the old end home in your sleeve. It weighs hardly anything. She has sat down on her step, with the new one in her lap, and is looking out over the flats at a very small hat.',
      },
    ],
  },
  // ---- 408. Stoneshelf
  {
    id: SHELF,
    people: { yu: {
      lines: [
        { says: 'You put it down before it was dry, and said, “No.” Do you know how rare that is? People wait. They hope. You can see it on them, they breathe on it.', when: [{ eye: `${SHELF}.wet`, of: 2 }] },
        { says: 'I found one of yours on the path yesterday. I picked it up. I thought that it was one of mine. I have told nobody, and I am telling you once.', when: [{ craft: 'stone', rank: 3 }] },
      ],
      asks: [
        { id: 'sound', ask: 'Tell her what good jade sounds like', says: '“Once, and it does not rattle,” says Mrs Yan. She hangs one from a thread and knocks on it with a nail. It rings. She knocks on the next. It rattles, very politely. She does that with the entire tray, and it takes her until it is dark. “All these years I have only LOOKED at them,” she says.', when: [{ knows: 'azureFoothills:coldPineHollow.jade' }] },
        { id: 'aunt', ask: 'Did you learn it from Fourth Aunt?', says: 'She had me sit with my eyes shut for a year. “What does it weigh?” she would say. “And what does it weigh now?” It was the same stone. I went away in the end, to where there is more light. We write. She is wrong about the lines.' },
      ],
      offers: [`${SHELF}.sorting`],
      works: [{ is: 'craft', craft: 'stone', teaches: true, when: [{ did: `${SHELF}.crumbs` }] }, { is: 'judge', eye: `${SHELF}.wet`, label: 'Look at them wet, and then dry' }, { is: 'supply', house: `${SHELF}.trade`, label: 'Ask what the cutters need' }],
    } },
    things: { ledge: { offers: [`${SHELF}.under`] } },
    newThings: [
      { id: 'quarry', by: 'ledge', name: 'Where the shelf comes loose', use: 'Look along the crack', works: [{ is: 'raw', raw: 'shelfStone' }], text: [{ says: ['Every winter a hand’s breadth of it splits off, in flat pieces, like the pages of something. One takes what lies there. One does not help. There is a sign about that too, and it has only got one word on it, and that is “PLEASE”.'] }] },
      { id: 'wheel', by: 'yu', name: 'A cutter’s wheel, by the window', use: 'Sit down at it', works: [{ is: 'craft', craft: 'stone', label: 'Cut something' }], text: [{ says: ['One treads it with the foot, and wet sand does the cutting. The stone only has to be held to it. It is the holding that takes nine years.'] }] },
    ],
    eyes: [{
      id: `${SHELF}.wet`, place: SHELF, name: 'Wet and dry', skill: 'mining', ranks: ['Likes them all', 'Waits for the wind', 'Need not wait'],
      says: 'Mrs Yan takes one out of the bowl, dripping, and lays it in your palm. It is lovely. They are all lovely. She counts to twenty while it dries, and looks out of the window meanwhile, so as not to help. Nobody pays anything, and nobody wins anything. “So?” she says. “What have you got there?”',
      answers: [{ id: 'jade', label: 'It is jade' }, { id: 'poor', label: 'Jade, but it will crack' }, { id: 'pebble', label: 'It is a pebble' }, { id: 'glass', label: 'Somebody made it' }],
      lots: [
        lot('stays', 'jade', 'Wet, it is a dark green, quite plain. Dry, it is the same dark green. It is colder than your hand, and goes on being so.', 'It does not dress up. That is how one knows them, and other people as well.'),
        lot('fades', 'pebble', 'Wet, it is as green as a spring leaf, with a white cloud in it. At fifteen it is getting cloudy. At twenty it is grey.', 'It was the water that was green. On to the path with it.'),
        lot('line', 'poor', 'It keeps its colour. You hold it up, and there is a line through it, as fine as a hair, and when it was wet the line was not there.', 'The water had got into it, and hid it. It is jade, and one day it will be two pieces of jade.'),
        lot('bubble', 'glass', 'It is the most beautiful of all, wet or dry. It is already as warm as your hand. Against the light there is a very small round bubble in it.', 'That is somebody’s breath. It comes from Kilnrow, and is good work. But it is not as old as the hills. It is from last spring.'),
        lot('skin', 'jade', 'It has a brown skin all over, like a potato. When it dries, the skin goes dull. In one place it has been rubbed, and there it shines without having been asked.', 'That is its coat. It has had it on in the river. One leaves a bit of that, when one cuts it, so that people know it is not in disguise.'),
        lot('soft', 'pebble', 'It is green, and stays green. It feels like soap. You try it with your fingernail, and there is a mark.', 'It is soapstone. It is a dear, and makes good seals. But one does not have to tell it that it is jade.'),
        lot('patch', 'poor', 'One half is green, and the other milk. As it dries you hear something: tk. There is a tiny white star, just where the two meet.', 'They have not got on for a very long time. If one cut along the seam, one could have two happy small ones.'),
        lot('heavy', 'jade', 'It is grey. It looks like nothing, wet or dry. But your hand goes down with it further than it had meant to, and when it knocks against the bowl it rings.', 'Nobody ever takes that one. It is the best in the bowl. I leave it in there, to see who does.'),
        lot('dyed', 'glass', 'Apple green, very even. You rub it with a wet thumb. There is a little apple green on your thumb, and in the cracks it is darker.', 'It is stone, but the colour is from a pot. Somebody sat there with a brush. I should like to have his patience, and give him something better to do.'),
      ],
      gives: [{ topic: `${SHELF}.dry` }, { skill: 'mining' }],
    }],
    topics: [{ id: `${SHELF}.dry`, place: SHELF, name: 'What a stone is when it is dry', says: 'Wet, everything is jade. One waits until the wind has had it.' }],
    supplies: [{ id: `${SHELF}.trade`, place: SHELF, name: 'What eats up a cutter', says: 'A wheel wants sand, a lamp wants oil, and a cutter wants tea. The village has one basket on a rope, that goes down to the boats, and what comes up in it is what there is.', wants: [
      { goods: [['copper_ore', 25]], says: 'Copper, for the wheels. They wear out from the middle, like everybody.' }, { goods: [['spirit_jade', 3]], says: 'Three pieces of plain jade, to practise on. “Not good ones,” says Mrs Yan. “The children feel so bad about good ones.”' }, { goods: [['beeswax', 15]], says: 'Wax, for the last polish. After that it is only thumbs.' }, { goods: [['xuan_sheet', 20], ['pine_soot_inkstick', 5]], says: 'Paper and ink. They draw every stone before they cut it. Then they look at the drawing, and very often they leave the stone as it is.' },
    ], ranks: ['Is pulled up in the basket', 'May use the good light', 'Is shown the left-hand tray'], thanks: ['You need not take the steps. Four of them pull, and you come up over the edge, turning slowly, with the sea underneath. There may be something to be said for the steps.', 'There is a place by the window, between nine and ten in the morning. It belongs to you for that hour. The cat has been told.', 'She pulls out the tray from under the counter. They are all small, and none of them shines. She lets you look at it for as long as you like, and shuts the shop.'] }],
    tasks: [
      {
        id: `${SHELF}.sorting`, title: 'Do not argue with the line', land: L, sub: 'Jade Cutter Mrs Yan', again: true, gives: { skill: 'mining' }, when: { hours: [8, 17], done: [`${SHELF}.crumbs`] },
        asks: ['There is a stone clamped in the block, and it has a line in it. “You can cut along it, or across it, or leave it in,” says Mrs Yan. “Most people see what they would like to have. A bracelet. They cut the bracelet, and then they have two halves of one.” You are to draw it on, with ink. She does the cutting. It is a small stone, she says, and will forgive you.'],
        parts: [{ is: 'guess', says: 'What is it, then?', tries: 2, wrong: 'She lays the knife to your line, and stops. “Listen,” she says. It creaks. She wipes off the ink with her thumb.', among: [
          { id: 'beads', label: 'Beads, from between the lines', tell: 'There are a great many lines, going every way, like a dry pond. Between them there are small sound places, none larger than a pea.' },
          { id: 'seal', label: 'A seal, with the line as its edge', tell: 'It has one line, quite straight, close to the side. If one goes along with it, it falls off by itself, and leaves a face as flat as a table.' },
          { id: 'fish', label: 'A fish, with the line for its back', tell: 'It has one line, and it is curved, and darker than the rest. It goes from end to end and turns up a little at the tail.' },
          { id: 'leave', label: 'Nothing: leave it whole', tell: 'The line goes in at the top, and wanders about, and does not come out again. You turn it round and round. Wherever one began, one would lose the best of it.' },
        ] }],
        end: '“Yes,” says Mrs Yan. “That is what it was.” She says “was”, as though it had only been waiting for somebody to stop talking.',
        later: { asks: ['There is another one in the block. She has washed it, and it is still wet. “Wait,” says Mrs Yan. “Then look.”'], ends: ['It has come out with a small day in it, right in the middle. She holds it up, and says which: a washing day, she thinks, with rain.', 'You had drawn it too large. She cuts it a hair inside your line, all the way round, and says nothing. It is just right.'] },
      },
      {
        id: `${SHELF}.under`, title: 'Who has been underneath', land: L, sub: 'The stone shelf', keep: 'a rubbing of the underside of a village', use: { is: 'show', to: `${WEIGH}.aunt`, says: 'Fourth Aunt lays her palm on the paper and moves it, very slowly, from one edge to the other. “It is holding,” she says. “But it is tired just here.” She finds the place that you had marked, without being told. “Write to Yan,” she says. “Tell her to put the smithy somewhere else. And tell her that these are breaths.”' }, when: { realm: 1, hours: [7, 18] },
        asks: ['A whole village stands on the shelf, and a sign says that it is as sound as a bell. “Who has been underneath?” somebody has added. It has hung there for eleven years. Nobody has an answer, and nobody likes to look at it. There is a basket on a rope, there are four people who would hold the rope, and there is you.'],
        parts: [
          { is: 'marks', says: 'Let yourself be lowered, and knock.', inOrder: true, holding: 'smallHammer', marks: [at('edge', 'Over the edge. It is a long way down, and there are gulls in between. You look at the rock.'), at('first', 'Tock. It is a good dry sound, like a door in a good house.'), at('middle', 'Tock. Tock. Under the shop it rings. That is why she lives there, probably, and has never known.', 5), at('smithy', 'Tup. You knock again. Tup. Here there is a crack as long as your arm, with a fern in it. Above you somebody is hammering.', 5)] },
          { is: 'choose', says: 'They have pulled you up, and the whole village is standing there, and everybody has taken care to stand near the landward side. “Well?” says Mrs Yan. What do you tell them?', options: [
            { id: 'all', label: 'What you heard, and where', says: 'It is quiet for a bit. Then they all begin to carry. By evening the smithy stands inland, beside the path of crumbs, and there is a bench where it was, for not more than two at a time. The smith says that he had always wanted a garden.' },
            { id: 'smith', label: 'Tell the smith, by himself', says: 'He goes white, and then he goes red. “I had been wondering about the fern,” he says. He moves the anvil that same night, a hand’s breadth at a time, so as to wake nobody. In the morning everybody praises the new position of the smithy. It has more light.' },
            { id: 'sign', label: 'Write it on the sign', says: '“Sound as a bell,” it says now, “but for one place. Kindly do not hammer there.” Under it are the date, and your name, and “has been underneath”. They have put a small roof over it. People come up the coast to read it.' },
          ] },
        ],
        end: 'That night they all sleep well for the first time in eleven years. One can hear it, all over the village. It is a good thing that it is only snoring.',
      },
    ],
  },
  // ---- 409. Gullwatch
  {
    id: GULL,
    people: { jin: {
      lines: [
        { says: 'I put down the gulls with a number now, and what they are doing. My father came up and read it, a whole page, standing. “Forty, sitting,” he read. “On what?” Then he asked for a pen of his own.', when: [{ did: `${GULL}.seen` }] },
        { says: 'It was HIM. All those nights. I had put it down as “I do not know” forty-one times. He has got a glass as well. We wave at eight now, and at nine if there is fog.', when: [{ did: `${GULL}.light` }] },
      ],
      asks: [
        { id: 'chart', ask: 'Tell him how a mended map is read', says: 'He gets the chart down off the wall, and takes it to the window. “A shade browner,” says Look-out Jin. There is a rock off the point, very neatly drawn. It is a shade browner. “My father has steered round that rock for thirty years,” he says. He looks through the glass. There is water. “I shall tell him,” he says. “Not at supper.”', when: [{ knows: 'redDust:mapMendersRoof.grid' }] },
        { id: 'book', ask: 'What is in the book?', says: 'Everything that went by. When somebody does not come home, they come up here and ask when I saw them last. So one has to write it down properly, even the gulls. One does not know beforehand who is going to be the last one.' },
      ],
      offers: [`${GULL}.seen`, `${GULL}.light`, `${GULL}.boat`],
    } },
    newThings: [{ id: 'nightBook', by: 'glass', name: 'The night book', use: 'Turn the pages', text: [
      { says: ['It lies under the day book, and is thinner. “Quiet.” “Quiet.” “Light in the south, low. I do not know.” “Quiet.” “Light in the south. I do not know.” There are forty-one of those.'] },
      { says: ['After the forty-one there is a line in a different ink. “Light in the south. It is Old Wen, on the far point. He says good evening.” Below that, every night: “Wen. Good evening.” Once it says, “Wen has a cold.”'], when: [{ did: `${GULL}.light` }] },
    ] }],
    changed: [{ id: 'answerLamp', when: [{ did: `${GULL}.light` }], model: 'postLanternCream', by: 'glass' }],
    topics: [{ id: `${GULL}.last`, place: GULL, name: 'Why a look-out writes down the gulls', says: 'One does not know beforehand which of them will have been the last.' }],
    tasks: [
      {
        id: `${GULL}.seen`, title: 'When did you see him last?', land: L, sub: 'Look-out Jin the Younger', gives: { topic: `${GULL}.last` }, when: { hours: [6, 20], done: [`${GULL}.watch`] },
        asks: ['There is a woman in the lookout, with her shawl on inside out. Bo went out for crabs yesterday, by himself, in the small boat. He takes his supper with him, so she had not thought anything of it. “When did you see him last?” she says. Look-out Jin has opened the book, and cannot find the place, because his hands are shaking. He holds it out to you.'],
        parts: [
          { is: 'marks', says: 'It is all in there. It is only that there is so much sea in between.', marks: [
            at('dayPage', '“Small boat, one hat, going south along the edge.” “Gull.” “Gull.” “Big sail, far out, did not turn.” “Noon. Forty gulls. Sitting.” He has put a small mark after that, as one does when something itches.'),
            at('nightPage', '“Quiet.” “High water. Gulls up, all at once, screaming. One can hear it from here.” “Low light in the south.” “Low water. Forty gulls, sitting again. Same place.”'),
          ] },
          { is: 'solve', says: 'Three lines out of the seven are about Bo, though only one of them says so. Read them out to her, in the order in which they happened.', right: ['hat', 'sitting', 'up'], wrong: 'She shakes her head. “That is not Bo,” she says. “Bo does not do anything that one could see from far off.” Begin again, with the hat.', turns: [
            { id: 'sail', label: 'The big sail that did not turn' }, { id: 'up', label: 'Gulls up, screaming, at high water' }, { id: 'hat', label: 'One hat, going south' }, { id: 'light', label: 'The low light in the south' }, { id: 'sitting', label: 'Forty gulls, sitting, at noon' },
          ] },
          { is: 'marks', inOrder: true, says: '“But there is nothing there to sit ON,” says Look-out Jin. Then he shuts his mouth. There is, for as long as the tide is out. A bank. And at high water there is a hand’s breadth left of it, with forty gulls, and with whoever else is there. The boat!', marks: marks('slip', 'bar') },
        ],
        end: 'He is standing on his crab pot, with his hat on. The boat has drifted off, he says. The gulls were quite nice about it, until it got crowded. His wife puts her shawl round him, the right way out, and hits him with the end of it.',
      },
      {
        id: `${GULL}.light`, title: 'I do not know, forty-one times', land: L, sub: 'Look-out Jin the Younger', when: { hours: [19, 4], done: [`${GULL}.watch`] },
        asks: ['There is a light in the south at night, low, and it goes on and off. “It is not a ship,” says Look-out Jin. “It does not move. It is not a harbour, there is none there. My father says that it is the blue fire. Old Shan says that it is not, and he would know.” He would like somebody to go along the cliffs and look, while he stays here and keeps his eye on it. He would like that very much, he says, and does not move.'],
        parts: [
          { is: 'marks', says: 'Go toward it, along the edge, and do not take your eyes off it.', inOrder: true, marks: [at('head', 'It is yellow, and not blue. It is on for one breath, and off for two. A storm does not count.'), at('gully', 'Here one loses it, behind a rock. There is a path. Somebody has cut steps in it, for bad knees.', 6), at('point', 'In front of a hut an old man holds a hat before a lamp, and takes it away.', 6)] },
          { is: 'choose', says: 'He is called Wen. “There is somebody over there who looks, every night,” he says. “I have seen the glass flash. So I say good evening. He has never answered. I expect he is busy.” What do you do?', options: [
            { id: 'answer', label: 'Take the hat, and signal to Jin', says: 'You do it as he does, on, and off. Across the bay there is nothing for a long time. Then a very small light goes on. It goes off. It falls over, and somebody picks it up, and it goes on again. Old Wen has got to his feet. “Oh,” he says. “Oh, good EVENING.”' },
            { id: 'tell', label: 'Go back, and tell Jin who it is', says: 'Jin says nothing. He opens the night book, and goes through it with his finger, forty-one times. Then he takes the lamp off its hook, and his hat, and goes out on the boards. You can hear him from inside. “Good evening,” he is saying at each one, under his breath.' },
            { id: 'soup', label: 'Bring the two of them together', says: 'It takes an hour, on account of the knees. They stand opposite each other in the lookout, two people who have been looking at one another for three years. “You are taller than I had thought,” says Old Wen. There is soup. At eight o’clock they both look out of the window, from habit, and there is nobody there.' },
          ] },
        ],
        end: 'You go home along the cliff. Behind you it goes on, and off, and is answered. It does not say anything in particular. It is what people say to each other over a hedge.',
      },
      {
        id: `${GULL}.boat`, title: 'Count them when you come back', land: L, sub: 'Look-out Jin the Younger', again: true, gives: { karma: 1 }, when: { realm: 1, sky: ['storm'], done: [`${GULL}.watch`] },
        asks: ['“Boat!” shouts Look-out Jin. It is the first time today, and it is not a gull. There are three of them out there on something, and it is getting smaller. The Gullwatch boat takes four at the oars, and there are three. They look at you. The old man at the slip puts his hand on your head as you go by, and says a number. It is “four”.'],
        parts: [{ is: 'marks', inOrder: true, within: 190, marks: [{ id: 'slip' }, at('bar', 'She stands on end. Then she stands on the other end. “PULL,” says somebody, and it is you.'), at('wreck', 'One. Two. The third does not want to let go of his basket. You take him with the basket.'), at('back', 'You have the lamp behind you, then you have it in front of you. You have never been so fond of anything.'), at('count', 'The old man touches each of your heads. “Seven,” he says. Then he says it again.')], spoilt: { swamped: 'She has filled. You are all of you back on the shingle, coughing, and the old man counts. Four. “Again?” he says. Nobody has sat down.' } }],
        end: 'In the lookout seven people sit round one stove, steaming. In the basket there is a cat. Look-out Jin has written “three” in the book, and draws a line under it, right across the page.',
        later: { asks: ['“BOAT!” shouts Look-out Jin. You have the oar in your hand before he has said where.'], ends: ['There was only one, and he had been singing. He was still singing when you got hold of him. He would be glad to stop now, he says, if somebody would tell him how it ends.', 'You meet them half way. They have righted her by themselves, and are rowing home, and throw you a rope, because you look tired.', 'The old man counts. He counts again. “Eight,” he says. It is a baby. Nobody had liked to mention it, out there.'] },
      },
    ],
  },
];
