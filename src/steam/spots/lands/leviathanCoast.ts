// The people and things of the new places of the Leviathan Coast. What is done there is tasks/lands/leviathanCoast.ts. DRAFTS:
// the owner has read none of it yet (docs/world-plan/HOW-TO-WRITE-A-PLACE.md).
import type { Spot } from '../types';

const L = 'leviathanCoast';
const GARDEN = `${L}:shelteredGarden`, DRIFT = `${L}:driftrow`, SHIP = `${L}:shipOnTheHill`, WOMAN = `${L}:womanWhoFishesWithoutALine`;
const WEIGH = `${L}:weighingHouse`, PINES = `${L}:houseUnderThePines`, SKINS = `${L}:shedSkins`, CAVE = `${L}:thirdTideCave`;
const STREET = `${L}:streetBehindTheGate`, WATER = `${L}:standingWater`, BLUE = `${L}:blueFireOnThePines`, BOAT = `${L}:manWhoOwesABoat`;

export const LEVIATHAN_COAST_SPOTS: Spot[] = [
  {
    id: GARDEN,
    people: [],
    things: [
      { id: 'gardener', name: 'A wooden gardener', use: 'Stand in its way', offers: [`${GARDEN}.round`, `${GARDEN}.key`], text: [
        { says: ['It stops, one step short of you, and waits, as one does for a cow. After a while it goes round.', 'Its hat is real, and has been mended with grass. Its hands are worn thin at the finger ends.'] },
        { says: ['It stops one step short of you. It tips its hat. You are almost sure that that was the wind.'], when: [{ did: `${GARDEN}.round` }] },
        { says: ['The path is raked. A stone of the wall has been put back, the wrong way round. The gardener is looking at the next one.'], when: [{ chose: `${GARDEN}.key`, as: 'full' }] },
        { says: ['It goes to the sixth bed and home, day after day, and ticks no faster and no slower.'], when: [{ chose: `${GARDEN}.key`, as: 'four' }] },
        { says: ['It is sitting on the tank with the can on its knees. The bees have taken the hat. When you water the second bed its head turns a very little, to see that you wait the proper time.'], when: [{ chose: `${GARDEN}.key`, as: 'rest' }] },
        { says: ['The gardener is at the broken wall, with a stone in its arms. When it sees you it puts the stone down and turns its back, so that you can get at the key.', 'It is wearing the hat again. It was on the edge of the tank one morning when you came, and by noon it was not.'], when: [{ used: `${L}:shelteredGarden.key` }, { chose: `${L}:shelteredGarden.key`, as: 'full' }] },
      ] },
      { id: 'tank', name: 'The stone tank', use: 'Sit down on the edge', seat: 'You can hear it running off under the grass, a thin thread of water to each bed. A bee is drinking at the overflow.', text: [{ says: ['There is a list cut in the stone, for somebody who might forget. “Second: for the cough. Fourth: for the eyes. Sixth: for her.”', 'It does not say who she was.'] }] },
      { id: 'sixth', name: 'The sixth bed', use: 'Look into it', offers: [`${GARDEN}.weed`], text: [
        { says: ['Bindweed, as thick as a quilt. The earth round the edge of it is dark and wet, though.'], },
        { says: ['One pale stalk stands in the middle of the bare earth. It has a third leaf now.', 'In Kunlun there is a house where nobody was ever asked to swear to anything, and on its kitchen wall hangs an old planting list. The sixth line, they say, is only a drawing. It has three leaves.'], when: [{ did: `${GARDEN}.weed` }] },
      ] },
    ],
    changed: [{ id: 'clearedBed', when: [{ did: `${GARDEN}.weed` }] }, { id: 'raked', when: [{ chose: `${GARDEN}.key`, as: 'full' }] }, { id: 'puppetAtRest', when: [{ chose: `${GARDEN}.key`, as: 'rest' }] }],
  },
  {
    id: DRIFT,
    people: [
      {
        id: 'zhou', name: 'Zhou the carpenter', who: 'He has built every house here out of something else.', look: 'porter', offers: [`${DRIFT}.tide`, `${DRIFT}.frame`],
        lines: [
          { says: 'Mind the step. It was a rudder. It still pulls to one side.' },
          { says: 'Bad night, out there. I lie in bed and think, there goes somebody’s mast. And then I think, I could do with a mast. Then I get up and light the lamp in the window.', sky: ['storm'] },
          { says: 'That is your thumb, up there. Lintel, left-hand side. It has not come down, so you must have done it right.', when: [{ did: `${DRIFT}.frame` }] },
          { says: 'Tell Ruan that a door is a door. I am not angry. I am in a draught.', when: [{ did: `${BOAT}.ribs` }] },
        ],
        asks: [{ id: 'sad', ask: 'Is it not sad, living in wrecks?', says: 'Somebody planed that beam. He took a week over it. Then it went down. Now there is a cradle hanging on it. I think that he would sooner have that than fish.' }],
      },
      {
        id: 'haitang', name: 'Haitang', who: 'She collects the names of ships. She is on her second book.', look: 'childGirl', offers: [`${DRIFT}.names`], hours: [7, 20],
        lines: [
          { says: 'You live in a house with no name on it? How does anybody know when it is late?' },
          { says: 'I have two hundred and six. There are four called Good Fortune. All four of them are here.', when: [{ met: 'haitang', days: 2 }] },
          { says: 'I have started a page at the back. It says ‘Still going’. There is one on it. I have left room.', when: [{ did: `${DRIFT}.names` }] },
          { says: 'I have put The Civil Whale under ‘Still going’. I put it in pencil.', when: [{ did: `${BOAT}.float` }, { chose: `${BOAT}.name`, as: 'whale' }] },
          { says: 'When it is foggy I read them out from the top of the beach, so that they know which way it is. I do yours last. ‘SORRY!’ I shout. Twice now somebody has shouted back that it was quite all right.', when: [{ used: `${L}:manWhoOwesABoat.name` }, { chose: `${L}:manWhoOwesABoat.name`, as: 'sorry' }] },
        ],
      },
      {
        id: 'sao', name: 'Sao Mei', who: 'She walks backwards all day, making rope.', look: 'townswoman',
        lines: [
          { says: 'Behind me! Is there anybody behind me? There never is. But once there was a goat.' },
          { says: 'All day, and all of it backwards! I know this place extremely well from the other side. I know the backs of everybody. You have a thread hanging down, there. No, there. Do not stop, I cannot stop.', when: [{ met: 'sao', days: 2 }] },
          { says: 'He walks the rope with me now, Ruan, on market days. I go backwards and he goes forwards, and he tells me what is behind me. Most of it is made up.', when: [{ used: `${L}:manWhoOwesABoat.name` }, { chose: `${L}:manWhoOwesABoat.name`, as: 'knot' }] },
        ],
      },
      {
        id: 'jin', name: 'Granny Seven', who: 'The teahouse is one room, and she sits next to the stove.', look: 'oldWoman',
        lines: [
          { says: 'I have the door with the seven on it. It was a captain’s. He was number seven, so I am. I used to be Li.' },
          { says: 'They come from Tidewatch and stand in front of the houses, and read them. I take them out a cup. I do not say anything. I just stand there too, with the other cup.', when: [{ met: 'jin', days: 2 }] },
          { says: 'They have bought their table back. Haitang told me. She told the whole village. She told the goat.', when: [{ did: `${DRIFT}.names` }] },
        ],
      },
      {
        id: 'pi', name: 'Little Pi', who: 'He has found something.', look: 'childBoy',
        lines: [
          { says: 'I found a cork! It is my nineteenth. No. You can look at it.' },
          { says: 'I found a bottle with a letter in it! It said ‘Returned, address unknown’.', when: [{ met: 'pi', days: 2 }] },
          { says: 'Is number seven all right? He is not used to a pocket with so much room in it. You need not give him back yet. I have thirty now, and they were beginning to talk.', when: [{ used: 'southernWilds:drumHoles.hoard' }, { chose: 'southernWilds:drumHoles.hoard', as: 'give' }] },
        ],
      },
    ],
    things: [
      { id: 'boards', name: 'The names over the doors', use: 'Read them along the row', text: [{ says: ['Second Patience. The Plum Rain. Good Fortune. Uncle’s Loan. Good Fortune. Contrary Goose.', 'Under the last one somebody has written, in chalk, “They are nice people really.”'] }] },
      { id: 'shrine', name: 'The small shrine', use: 'Look inside', text: [
        { says: ['There is no god in it. There is a coil of rope, a pair of dry socks, and a bun, for anybody who should come up the beach at night.', 'It is a fresh bun.'] },
        { says: ['The coil of rope and the socks are gone. Someone has left a wet pair, folded, and a silver button.'], when: [{ met: 'jin', days: 4 }] },
      ] },
    ],
    changed: [{ id: 'newHouse', when: [{ did: `${DRIFT}.frame` }] }],
  },
  {
    id: SHIP,
    people: [{
      id: 'lu', name: 'Captain Lu', who: 'He has not left his ship. The ship is on a hill.', look: 'oldMan', offers: [`${SHIP}.bells`, `${SHIP}.wheel`, `${SHIP}.cargo`],
      lines: [
        { says: 'Permission granted. Wipe your feet. Mind the beans.' },
        { says: 'You feel that? She wants to go! TWENTY-SIX YEARS and she wants to GO!', sky: ['storm'] },
        { says: 'It was one wave. I looked up, and there was a fish level with me. Then I looked down, and there was a goat.', when: [{ met: 'lu', days: 2 }] },
        { says: 'The crew all stayed on for a year. Then they said, well, Captain. They come at the new year. They still ask if they may come aboard.', when: [{ did: `${SHIP}.bells` }] },
        { says: 'I dreamed that we were at sea. You had the wheel. I went back to bed.', when: [{ did: `${SHIP}.wheel` }] },
        { says: 'I have put it in the log, who it was. ‘Met the other party. Civil. No claim.’', when: [{ used: `${PINES}.harpoon` }] },
      ],
      asks: [
        { id: 'leave', ask: 'Why do you not go down?', says: 'A captain leaves last. The cook’s cat is on board somewhere. I have not seen it since the second winter. But I have not seen it leave.' },
        { id: 'king', ask: 'Did you see what made the wave?', says: 'It turned over. Out in the Reach. The way you do in bed when the blanket has slipped off. I do not think that it knew we were there. I have tried to be angry about it, and it is like being angry with a hill.', when: [{ met: 'lu', days: 2 }] },
        { id: 'board', ask: 'What is that board under your bunk?', says: 'It is only her name. I have planed it and painted it. If ever I should have to get off, I mean. Zhou has sent word that he would keep a place for it over a door, and that there is no hurry. I look at it of an evening. Then I put it back.', when: [{ used: `${L}:driftrow.frame` }] },
      ],
    }],
    things: [
      { id: 'log', name: 'The ship’s log', use: 'Read the last pages', text: [
        { says: ['“Wind east, freshening. Cook has made the thing with the onions.”', '“Wind gone. Sea gone very flat. All hands looking at it.”', '“We appear to be on a hill.”', 'After that there are nine thousand entries. They say: “All well. Position unchanged.”'] },
        { says: ['Nine thousand entries: “All well. Position unchanged.”', 'Then comes one in a slightly different ink. “Heavy weather. Took her out by the usual way. New hand at the wheel. Position unchanged.” He has underlined “new hand”.'], when: [{ did: `${SHIP}.wheel` }] },
      ] },
      { id: 'wheel', name: 'The wheel', use: 'Take hold of it', seat: 'You stand with your hands on the spokes. When it blows, the sea comes up through the wood, all the way from where she left it.', text: [{ says: ['It still answers. A long way below you something large and wooden turns to the left, in the dark, in the earth.'] }] },
      { id: 'beans', name: 'Beans on the foredeck', use: 'Look at the beans', text: [{ says: ['They are in rows, very straight, and named after the watches. The dog watch is not doing well.'] }] },
    ],
  },
  {
    id: WOMAN,
    people: [{
      id: 'woman', name: 'The Woman Who Fishes', who: 'There is no line on her rod.', look: 'oldWoman', serves: ['master'], opens: 'leviathanCoast', offers: [`${WOMAN}.sit`, `${WOMAN}.tea`],
      lines: [
        { says: 'You may sit. Do not talk. The sea is talking.' },
        { says: 'She moves over. The rock is still warm there.', when: [{ did: `${WOMAN}.sit` }] },
        { says: 'Rain runs down the rod and drips off the end of it, where the line would be. She watches each drop go in.', when: [{ did: `${WOMAN}.sit` }], sky: ['rain'] },
        { says: 'She lifts an empty cup, and looks into it, and looks at you. It is a very small joke, and it has taken her until now to get it right.', when: [{ did: `${WOMAN}.tea` }], hours: [4, 10] },
      ],
    }],
    things: [
      { id: 'rock', name: 'The rock', use: 'Sit down on it', seat: 'The rock is wet, and now so are you. She looks at the water, so you look at the water. A crab goes by.', text: [
        { says: ['The tide has never covered it. All round it, at the height of the highest wave, there is a white line. Inside the line lie two dry places, one of them worn deep.'] },
        { says: ['There are two dry places on the rock. The second of them has begun to wear.'], when: [{ did: `${WOMAN}.tea` }] },
      ] },
    ],
  },
  {
    id: WEIGH,
    people: [
      {
        id: 'tan', name: 'Madam Tan', who: 'She has three sets of weights, and tells you which.', look: 'stallholder', serves: ['merchant', 'market', 'board'], offers: [`${WEIGH}.fish`, `${WEIGH}.anchor`],
        lines: [
          { says: 'Black is the coast’s, brass is the capital’s, white is my own. I am using the black. If I change over I shall say so, and you can go home.' },
          { says: 'In thirty years nobody has asked for the white. They think that it must be a trick. It is the only one that is not.', when: [{ met: 'tan', days: 2 }] },
          { says: 'I have been thinking about that nine and that three and that one. There is no fish up to thirteen that I could not do with those. I was up all night. I did not tell the staff.', when: [{ did: `${WEIGH}.fish` }] },
          { says: 'She comes in on market days, the elder girl. She sits by Fourth Aunt and shuts her eyes and picks things up. She is right rather often.', when: [{ chose: `${WEIGH}.anchor`, as: 'white' }] },
        ],
        asks: [{ id: 'ledger', ask: 'Do you know the Harbour Ledger?', says: 'Shang Yinniang sends me anything that people have shouted about. By the time they have walked here from the harbour they have mostly shouted it out.' }],
      },
      {
        id: 'aunt', name: 'Fourth Aunt', who: 'She cut stones for fifty years. Now she listens to weights.', look: 'oldWoman', offers: [`${WEIGH}.false`],
        lines: [
          { says: 'Give me your hand. No, the other way up. Hm. You have been carrying something heavy, and holding it wrong.' },
          { says: 'They are all in a hurry for the inside of a stone. I used to spend a day on the outside. It is where the stone has been.', when: [{ met: 'aunt', days: 2 }] },
          { says: 'Six weights. One of them is a liar. I have forgotten which! Is it not lovely? Every day!', when: [{ did: `${WEIGH}.false` }] },
          { says: 'I wound the hall clock last night, and stopped four turns short. This morning it was right. They are all very much surprised. It has been overwound for as long as I have known it, poor thing.', when: [{ used: `${L}:shelteredGarden.key` }, { chose: `${L}:shelteredGarden.key`, as: 'four' }] },
        ],
      },
      {
        id: 'mo', name: 'Mo Lian', who: 'She has the tea room. She weighs the leaves by eye.', look: 'teaMaster',
        lines: [
          { says: 'People come out of there either very pleased or very quiet. I have two teas. I do not ask.' },
          { says: 'She drinks the quiet kind, Madam Tan. Every evening. Do not say that I told you, it weighs on her.', when: [{ met: 'mo', days: 2 }] },
        ],
      },
      {
        id: 'du', name: 'Big Shun', who: 'He guards the strongroom, sitting down.', look: 'guard',
        lines: [
          { says: 'Nobody has ever tried it. It is my face. I have a very gentle nature, but nobody waits to find out.' },
          { says: 'You came and said good day twice now. I told my mother.', when: [{ met: 'du', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'scale', name: 'The great scale', use: 'Step on to it', text: [
        { says: ['The beam goes down, and swings, and stops. Someone calls out a number across the hall. It is a loud voice, and it is a true number.'] },
        { says: ['“The same!” calls Madam Tan, without looking up. “Less the worry!”'], when: [{ did: `${WEIGH}.anchor` }] },
      ] },
      { id: 'halves', name: 'A shelf of stones, cut in half', use: 'Look along the shelf', text: [{ says: ['These are the ones that were nothing: grey outside, grey inside. Each has a label with a name, a date, and what was said.', '“Oh well.” “I knew it.” “He sat down on the floor.” “She laughed, and bought everybody noodles.”'] }] },
    ],
  },
  {
    id: PINES,
    people: [
      {
        id: 'qing', name: 'Bao Qing', who: 'The youngest of the five. He is fifty.', look: 'townsman', offers: [`${PINES}.throw`, `${PINES}.eye`],
        lines: [
          { says: 'You came with somebody from Ribstead, or you would not have got past the dogs. Sit down. Have you been at sea? You need not tell us about it.' },
          { says: 'We teach it to the children with a barrel. Somebody has to know how. And after that we teach them not to.', when: [{ did: `${PINES}.throw` }] },
          { says: 'Su has cut a window. In the west wall. You can see a bit of grey in it, if you know where to look. We all go by and do not mention it.', when: [{ did: `${PINES}.eye` }] },
        ],
      },
      {
        id: 'tieshan', name: 'Bao Tieshan', who: 'The eldest. He sits with his back to the door.', look: 'oldMan', offers: [`${PINES}.harpoon`],
        lines: [
          { says: 'I made a good throw once. If you have come to ask me about it, that is all there is.' },
          { says: 'I go out some nights. They think it is my bladder.', when: [{ met: 'tieshan', days: 3 }] },
          { says: 'So big, was it? Yes. I had thought that I might have made it bigger.', when: [{ did: `${PINES}.harpoon` }] },
          { says: 'You put nothing over the eyes? Good. Good. I do not know why I mind so much about that.', when: [{ did: `${CAVE}.bring` }] },
        ],
        asks: [{ id: 'word', ask: 'Ask him about the other words', says: 'They were reasons. It was dark. I was young. Everybody said what a good throw it was. I took one out every night, and what was left over was that. You keep it. I should only start putting them back.', when: [{ used: `${L}:thirdTideCave.flowers` }] }],
      },
      {
        id: 'su', name: 'Bao Su', who: 'She had an oar. She keeps the harpoon shed locked.', look: 'townswoman',
        lines: [
          { says: 'They are all in there, oiled. I do it every spring. No, you may not see. What would you want with a harpoon?' },
          { says: 'Thirty years I believed that my brothers had seen a monster. I did not like to spoil it for them.', when: [{ did: `${PINES}.eye` }] },
        ],
      },
      {
        id: 'yu', name: 'Old Yu', who: 'He married in. He was never told why there is no window.', look: 'oldMan',
        lines: [
          { says: 'I asked my wife, on the first day. ‘It is the draught,’ she said. A very nice house. A bit dark.' },
          { says: 'All of them were up till the morning, talking! I came down in my nightshirt. I have been in this family for twenty-eight years. I made the tea.', when: [{ did: `${PINES}.eye` }] },
        ],
      },
    ],
    things: [
      { id: 'hearth', name: 'The hearth', use: 'Look over it', text: [
        { says: ['A harpoon hangs over the hearth, black, longer than two men. Nobody in the room looks at it. They have all got very good at going round.'] },
        { says: ['There are two pegs over the hearth, and nothing on them. Somebody has hung up a string of onions, to begin with.'], when: [{ did: `${PINES}.harpoon` }] },
      ] },
      { id: 'roof', name: 'A roof of turf', use: 'Look up at the roof', text: [{ says: ['From the sea you would take it for a hill. There is a sheep on it. From the sea you would take it for a sheep.'] }] },
    ],
    changed: [{ id: 'westWindow', when: [{ did: `${PINES}.eye` }] }, { id: 'emptyPegs', when: [{ did: `${PINES}.harpoon` }] }],
  },
  {
    id: SKINS,
    people: [],
    things: [
      { id: 'skins', name: 'Skins on the rocks', use: 'Watch the guard', offers: [`${SKINS}.skin`], text: [
        { says: ['Three heads stand up out of the steam, turning. They keep a very good watch. When one of them yawns, all of them do, one after the other. It takes about as long as it takes to cross a plank.'] },
        { says: ['One of the three has seen you. It looks at you, then at the best of the dry skins, and then for rather a long time at the sky.'], when: [{ did: `${SKINS}.guard` }] },
        { says: ['Three heads stand up out of the steam, turning. When they come to you they go on, as they do at a rock that has always been there.', 'On the middle one sits a duck. The duck looks.'], when: [{ used: `${L}:shedSkins.ducks` }, { chose: `${L}:shedSkins.ducks`, as: 'quiet' }] },
      ] },
      { id: 'outer', name: 'The outermost pool', use: 'Look into the pool', offers: [`${SKINS}.guard`], text: [
        { says: ['It is hardly warm. Something small in it looks at you with one eye. The other is still under the old skin.'] },
        { says: ['The pool is empty. Crabs are sitting round it, with the air of having planned that.', 'On the Tide Flats there is one serpent that you do not have to walk round any more. It goes round you.'], when: [{ did: `${SKINS}.guard` }] },
      ] },
      { id: 'plank', name: 'A half-sunk plank path', use: 'Sit down at the end of it', offers: [`${SKINS}.ducks`], seat: 'It is asleep an arm’s length away, and the water goes in and out with it, warm. After a while you do the same.', text: [{ says: ['Someone laid this path so as to come here quietly. It ends in the middle, at a dry place just big enough to sit on. Whoever it was had come only to look.'] }] },
    ],
    changed: [{ id: 'outerEmpty', when: [{ did: `${SKINS}.guard` }] }],
  },
  {
    id: CAVE,
    people: [],
    things: [
      { id: 'cliff', name: 'The foot of the cliff', use: 'Look at the tide mark', offers: [`${CAVE}.flowers`, `${CAVE}.bring`], text: [
        { says: ['There are two lines along the rock, where the tide turns on two days in three. Below them is a third one, cut by hand, with a small fish next to it.'] },
        { says: ['Two lines, and a third, with a small fish. It is not a fish. You can see now what it is.'], when: [{ did: `${CAVE}.flowers` }] },
      ] },
      { id: 'cradle', name: 'A cradle of whalebone', use: 'Sit beside it a while', hidden: { until: [{ did: `${CAVE}.flowers` }], hint: 'The cliff has a hollow sound here, low down, under the water.' }, seat: 'A drop falls, somewhere at the back, and then for a long time no other. The flowers smell of pine.', text: [
        { says: ['You could count the ribs. The lashings on the cradle are a harpooner’s: the knot that holds a line to the iron. It does not slip.'] },
        { says: ['The flowers are the ones that you brought. They have kept well. It is cold in here, and it may be that somebody very large has been breathing on them.'], when: [{ did: `${CAVE}.bring` }] },
      ] },
    ],
  },
  {
    id: STREET,
    people: [],
    things: [
      { id: 'gate', name: 'The street behind the gate', use: 'Look down the street', offers: [`${STREET}.swim`], text: [
        { says: ['Nine lamps go down into the dark, evenly, like the lamps of any street in the evening. A shoal of small fish turns the corner by the third house. They keep to the left.'] },
        { says: ['Eight lamps burn as they did. The ninth, at the far end, is a little brighter, as one leaves a lamp for somebody who is out.'], when: [{ did: `${STREET}.table` }] },
      ] },
      { id: 'lamp9', name: 'The last lamp', use: 'Wait under it', seat: 'Nothing falls here, and nothing drifts. It is still that evening. You sit in it as in a room.', text: [{ says: ['There is a shadow on the wall under the lamp. It is yours, but it has its hand up already.'] }] },
      { id: 'house3', name: 'The third house', use: 'Look at the door', offers: [`${STREET}.table`], hidden: { until: [{ did: `${STREET}.swim` }], hint: 'All the doors are shut. Under one of them there is a line of light.' }, text: [{ says: ['Beside the door is a mark at the height of your hip, and one a bit higher, and one higher still. There is a name at each of them, and an age. The highest is seven.'] }] },
      { id: 'cupboard', name: 'A cupboard in the seventh kitchen', use: 'Try the door', hidden: { until: [{ did: `${STREET}.swim` }] }, text: [
        { says: ['It is locked. There is a dab of old wax beside the keyhole, where somebody had tried the seal first, to see whether it would hold.'] },
        { says: ['On the shelf lies a parcel in red paper. “For Aunt,” it says. “Not to be opened before the day.”', 'By the calendar on the wall the day was the one before the last. They must have had such a lot to do. You leave the string as it is, and the door a hand’s breadth open.'], when: [{ used: `${STREET}.swim` }] },
      ] },
    ],
  },
  {
    id: WATER,
    people: [
      {
        id: 'kang', name: 'Kang', who: 'He teaches standing. He has a cough.', look: 'townsman', offers: [`${WATER}.first`, `${WATER}.far`, `${WATER}.twelfth`], hours: [5, 21],
        lines: [
          { says: 'It is a dry cough. Who sent you? Then go and stand in the sea. First post. It is free.' },
          { says: 'You see that one? He holds out at the seventh and pretends to be tired. They all three do. Watch how he pretends. He does it with the wrong leg.', when: [{ did: `${WATER}.first` }] },
          { says: 'A storm day is no day for standing. A storm day is for watching. Come under the blanket.', sky: ['storm'], when: [{ met: 'kang', days: 2 }] },
          { says: 'They went out to the eleventh. They left the twelfth to me. I was very rude to them about it, and then I went indoors for a bit.', when: [{ chose: `${WATER}.twelfth`, as: 'finish' }] },
          { says: 'Honey came. She writes that her second one has married. She asks whether I still stand in the sea. I wrote back, ‘Now and then.’', when: [{ chose: `${WATER}.twelfth`, as: 'ask' }] },
        ],
        asks: [{ id: 'oar', ask: 'Who are the crews who train here?', says: 'The Broken Oar Covenant. Each of them has lost something out there, and they come and stand where it can get at them. They are good company. They bring fish.' }],
      },
      {
        id: 'sun', name: 'Sun', who: 'The eldest pupil. He is better than he says.', look: 'youthMale', offers: [`${WATER}.hot`],
        lines: [
          { says: 'I nearly had the eighth. Nearly! It was my left leg. I mean my right.' },
          { says: 'He ate all of it. He said that it wanted salt. We have been putting salt in things ever since.', when: [{ did: `${WATER}.hot` }] },
        ],
      },
      {
        id: 'pang', name: 'Pang', who: 'The second pupil. He floats.', look: 'youthMale',
        lines: [
          { says: 'I have a problem that nobody else here has got. I come up again.' },
          { says: 'Kang says that I should think of something heavy. I think about my sister’s wedding. It works as far as the fifth.', when: [{ met: 'pang', days: 2 }] },
        ],
      },
      {
        id: 'ting', name: 'Little Ting', who: 'The youngest. He swims with a file in his teeth.', look: 'youthMale',
        lines: [
          { says: 'Mmf. Sorry. I do the marks.' },
          { says: 'Yours is a good one. You did not hurry it. The one over yours is a man who drew a moustache on it.', when: [{ did: `${WATER}.far` }] },
        ],
      },
    ],
    things: [
      { id: 'posts', name: 'Twelve iron posts', use: 'Read the marks on the first', seat: 'The iron is rough with rust. The sea goes out from under your heels, and a child on the bench holds up five fingers.', text: [
        { says: ['The first post has so many marks that it is thinner in the middle. After that there are fewer at each. You cannot see from here whether there is anything on the twelfth.'] },
        { says: ['There is one name on the twelfth, and it is clean, and it has both its halves.'], when: [{ chose: `${WATER}.twelfth`, as: 'finish' }] },
      ] },
      { id: 'bench', name: 'The bench', use: 'Sit down beside the children', text: [{ says: ['The children of Saltgrass come here with their lunch. They give points. “Six,” says one of them, watching the sea roll over somebody. “He waved.”'] }] },
    ],
    changed: [{ id: 'twelfthClean', when: [{ did: `${WATER}.twelfth` }] }],
  },
  {
    id: BLUE,
    people: [{
      id: 'shan', name: 'Old Shan', who: 'Gullwatch’s lookout. He used to have knees.', look: 'townsman', offers: [`${BLUE}.run`, `${BLUE}.sit`],
      lines: [
        { says: 'Nothing to see today, only trees. I come up all the same. Somebody ought to be here when there is nothing, or how would one know?' },
        { says: 'There! On the tips! Do not stand there with your mouth open, that is how my cousin lost a tooth!', sky: ['storm'] },
        { says: 'Five boats, that night. One of them was my daughter’s. She said, ‘You were quick, Father.’ I did not say anything. I took the compliment.', when: [{ did: `${BLUE}.run` }] },
        { says: 'You are one of the two people now to whom I can say ‘you know how it goes all quiet’. My wife is the other. She was sick on my shoes.', when: [{ did: `${BLUE}.sit` }] },
      ],
      asks: [{ id: 'burn', ask: 'Does it never burn the trees?', says: 'Not the blue. The blue just sits on them, like a bird. It is what the blue is waiting for that burns them.' }, { id: 'colleague', ask: 'Ask whom he was talking to', says: 'I say it in the evening now, before I go down. ‘Nothing to see. Looked anyway.’ I say it that way, across the water. My wife asks me who is out there. I tell her, a colleague.', when: [{ used: 'thousandIsles:lampNobodyLit.keeper' }] }],
    }],
    things: [
      { id: 'tree', name: 'The third tree, not the tallest', use: 'Sit down under it', seat: 'The bark hums against your back, and your fingers smell of pitch.', text: [
        { says: ['It has a seat worn in between the roots, the shape of one particular old man. He has scratched a line on the trunk for every time. There are thirty-one.'] },
        { says: ['The tallest tree is black down one side now, and has already put out green at the bottom. The third has thirty-two lines on it. The last is at the height of your own shoulder.'], when: [{ did: `${BLUE}.sit` }] },
      ] },
    ],
  },
  {
    id: BOAT,
    people: [{
      id: 'ruan', name: 'Ruan', who: 'He borrowed a boat for an afternoon.', look: 'townsman', offers: [`${BOAT}.plank`, `${BOAT}.ribs`, `${BOAT}.owner`, `${BOAT}.name`, `${BOAT}.float`],
      lines: [
        { says: 'Good day! You do not happen to be anybody whom I owe something? No? Then sit down, sit down!' },
        { says: 'It was a whale. It said “pardon me”. Not in words. But one knows.', when: [{ met: 'ruan', days: 2 }] },
        { says: 'Have I told you about the waterspout? Then it must have been the giant squid that I told you about. It is easy to mix them up. They are both wet.', when: [{ did: `${BOAT}.plank` }] },
        { says: 'Pirates! Did I say pirates? One. He was quite old.', when: [{ did: `${BOAT}.ribs` }] },
        { says: 'It is a very odd thing. I woke up this morning and I had nothing to make up. I just lay there.', when: [{ did: `${BOAT}.owner` }] },
        { says: 'I take it out on fine days. I go round to the left, and in the evening I am home. Ning comes too. She steers. That is to say, she leans.', when: [{ did: `${BOAT}.float` }] },
      ],
      asks: [
        { id: 'du', ask: 'Is the Debt Collector after you?', says: 'Du Zhanhun? He came. He sat down on that stone and listened to the whale, the whole of it. Then he said, ‘I collect what is owed. I should not know how to carry this.’ He held the end of a plank for me. He has a very steady hand.' },
        { id: 'door', ask: 'What about the door you owe Driftrow?', says: 'It is in the boat. It is the bottom.', when: [{ did: `${BOAT}.ribs` }] },
      ],
    }],
    things: [
      { id: 'boat', name: 'Something like a boat', use: 'Walk round it', text: [
        { says: ['It is a beam, on two stones. In the sand he has drawn the rest.'] },
        { says: ['It is a beam with a plank on it. The plank has been polished.'], when: [{ did: `${BOAT}.plank` }] },
        { says: ['It has ribs now, and is very wide. It looks like a boat that has eaten a boat.'], when: [{ did: `${BOAT}.ribs` }] },
        { says: ['It has two sides and they nearly meet. He has put in a bench for two. He says that it is for the balance.'], when: [{ did: `${BOAT}.owner` }] },
        { says: ['It has a name now. He walks round it and reads it from time to time, to see whether it still says so.'], when: [{ did: `${BOAT}.name` }] },
        { says: ['It is lying on its side at the top of the tide, tied up with three different knots. All of them would hold.'], when: [{ did: `${BOAT}.float` }] },
      ] },
    ],
    changed: [{ id: 'boat1', when: [{ did: `${BOAT}.plank` }] }, { id: 'boat2', when: [{ did: `${BOAT}.ribs` }] }, { id: 'boat3', when: [{ did: `${BOAT}.owner` }] }, { id: 'boat4', when: [{ did: `${BOAT}.name` }] }, { id: 'boat5', when: [{ did: `${BOAT}.float` }] }],
  },
];
