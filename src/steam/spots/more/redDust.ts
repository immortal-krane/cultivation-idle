// DRAFTS: the second layer of the new places of the Red Dust Crossroads (docs/world-plan/improve/HOW.md). What was there first is
// spots/lands/redDust.ts and tasks/lands/redDust.ts. Nothing of the game may import this file.
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';

const at = (id: string, says: string, after?: number): Mark => (after ? { id, says, after } : { id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const L = 'redDust';
const VALE = `${L}:bittersweetVale`, COMPASS = `${L}:compassThatWillNotSettle`, REED = `${L}:hollowReedCamp`, WELL = `${L}:lastCoolWell`;
const ROPES = `${L}:twinRopes`, ABACUS = `${L}:ironAbacusHall`, ZHUO = `${L}:zhuoFamilyVinegarCourt`, FURS = `${L}:winterFursCamp`;
const ARROW = `${L}:arrowOrchard`, ORGAN = `${L}:redOrgan`, THIEVES = `${L}:honestThieves`, DRY = `${L}:dryAqueduct`;
const LETTERS = `${L}:templeOfUndeliveredLetters`, ROOF = `${L}:mapMendersRoof`, TOLL = `${L}:tombOfTheTollSaint`, WHEEL = `${L}:dustwheelCircle`;
const GOURD = `${L}:widowGourdsMelonField`, DEVILS = `${L}:dustDevilsParliament`, FORD = `${L}:fordkeepersRest`, ARCH = `${L}:underArchMarket`;
/** The Long Caravan (redDustTowns.ts, Caravan Rest): it stands three days at each of its stops. */
const CARAVAN = `${L}:townCaravanRest.longCaravan`;
const PULL = `${COMPASS}.pull`, GRID = `${ROOF}.grid`, COUNT = `${ABACUS}.count`, TONGUE = `${VALE}.tongue`, FALL = `${DRY}.fall`;

export const MORE: More[] = [
  // ---- 53 Bittersweet Vale: telling leaves apart, two beds, drying to order, the pharmacy, and what Geng can taste
  {
    id: VALE,
    people: {
      yan: {
        offers: [`${VALE}.tastes`],
        works: [{ is: 'judge', eye: `${VALE}.leaves`, label: 'Tell her leaves apart' }],
        lines: [
          { says: 'You have a better eye than the last three pupils, and two of them are doctors now. I do the easy ones with my back to them. It is a way of showing off that nobody sees.', when: [{ eye: `${VALE}.leaves`, of: 2 }] },
          { says: 'She salted it herself this morning! She shut her eyes, and put it in, and stopped by herself. I had a face ready, and I did not need it.', when: [{ did: `${VALE}.tastes` }] },
        ],
      },
      geng: {
        works: [{ is: 'supply', house: `${VALE}.pharmacy`, label: 'See what the pharmacy is short of' }],
        lines: [{ says: 'Sour in front, salt at the sides, bitter at the back. I have them all but sweet. I am not in a hurry for sweet. One should have something left to look forward to.', when: [{ did: `${VALE}.tastes` }] }],
        asks: [{ id: 'tongue', ask: 'Ask how one tastes without tasting', says: '“You listen to what the rest of the mouth does. Sour pulls the cheeks in. Salt makes water come. Bitter shuts the throat like a door. I had been a healer for thirty years, and I had only ever asked the tongue.”', when: [{ knows: TONGUE }] }],
      },
    },
    things: {
      trays: { works: [{ is: 'order', maker: `${VALE}.drying`, label: 'Have something dried or drawn' }] },
    },
    newThings: [{
      id: 'beds', by: 'plum', name: 'Two beds on the ninth terrace', use: 'Look at the earth',
      text: [
        { says: ['They have been dug and left. A stick in the first says “For whoever turns up”. The stick in the second says “For whoever turns up and knows what it is”.'] },
        { says: ['Both sticks have your name on them now, in Yan’s hand. The goat has been told. You can see where it was told: it has gone round, and is looking over the wall.'], when: [{ eye: `${VALE}.leaves`, of: 1 }] },
      ],
      works: [
        { is: 'grow', as: 'first', crops: ['spiritGrass', 'dewLotus'], label: 'The first bed' },
        { is: 'grow', as: 'second', crops: ['bloodvine', 'jadeGinseng'], label: 'The second bed', when: [{ eye: `${VALE}.leaves`, of: 1 }] },
      ],
    }],
    changed: [{ id: 'gengSpice', when: [{ did: `${VALE}.tastes` }], model: 'potRack', by: 'geng' }],
    topics: [{ id: TONGUE, place: VALE, name: 'Tasting without a tongue', says: 'Sour pulls the cheeks in, salt brings water, bitter shuts the throat. The tongue only puts a name to it.' }],
    eyes: [{
      id: `${VALE}.leaves`, place: VALE, name: 'Leaves on a cloth', skill: 'herbGathering',
      says: 'Yan lays one plant on a white cloth and turns it so that you have the light. “Do not tell me what it is called,” she says. “Tell me what we do with it. Nobody was ever saved by a name.”',
      answers: [{ id: 'fresh', label: 'Use it fresh, today' }, { id: 'dry', label: 'Dry it first' }, { id: 'cook', label: 'It is only for the pot' }, { id: 'burn', label: 'Burn it, and wash your hands' }],
      lots: [
        { id: 'dew', right: 'fresh', says: 'A bud, still shut, with the wet of the morning in it. Where she has laid it down the petals have begun to go brown at the edge already, while you were looking.', why: 'It spoils as you look at it. By noon there is nothing in it but lotus.' },
        { id: 'root', right: 'dry', says: 'A fat root, cut across. The cut is running with sap, so much that the cloth is wet through. It smells of almost nothing, as if it were too full to say anything.', why: 'What it has is drowned in water. Dried, the same root is worth four.' },
        { id: 'parsnip', right: 'cook', says: 'A pale root, thick at the top, and a ring where the leaves were. It is sweet when you scratch it. It has the look of something that is hoping to be taken for something else.', why: 'It is a parsnip. Deng has asked us not to laugh.' },
        { id: 'hemlock', right: 'burn', says: 'A stalk, hollow, quite smooth, with small purple spots on it, as if somebody had flicked a brush. The leaf is like a carrot’s. It smells of mice.', why: 'Carrots have hair on their legs, and do not smell of mice.' },
        { id: 'vine', right: 'dry', says: 'A red vine, coiled. It is so fresh that it has taken hold of a corner of the cloth and is drawing it in, very slowly.', why: 'Nobody can swallow what is still holding on. A week on the tray, and it lets go.' },
        { id: 'mint', right: 'fresh', says: 'A square stem and a soft leaf. You have only brushed it with your sleeve, and the whole room smells of it. There was more of that smell when you began than there is now.', why: 'All its good is in the smell, and it was leaving while we talked.' },
        { id: 'berry', right: 'burn', says: 'Black berries, very shiny, one by one, each sitting in a green star. No bird has touched them, though the bush stood open in the middle of the lane.', why: 'When the birds have left you all of it, ask yourself why.' },
        { id: 'leek', right: 'cook', says: 'Flat leaves out of a white foot. You bend one and it squeaks. Yan’s eyes have begun to run, and she says that it is nothing to do with her.', why: 'It is a leek. She likes to put one in, for the ones who look too long.' },
        { id: 'bark', right: 'dry', says: 'Strips of bark, green on the inside and slippery as a fish. Your fingers have gone numb where you held it.', why: 'Fresh, it numbs you and turns the stomach. After a winter on the beam it only numbs.' },
        { id: 'moss', right: 'fresh', says: 'A pad of moss as thick as a thumb. You press it, and it gives back a cupful of water, and is a pad again.', why: 'It goes on the wound wet. Dried, it is a very small cushion.' },
      ],
      ranks: ['Can hold the basket', 'Can sort the basket', 'Can be left alone with it'],
      gives: [{ skill: 'herbGathering' }, undefined, { item: 'jade_ginseng' }],
    }],
    makers: [{
      id: `${VALE}.drying`, place: VALE, name: 'The drying hall',
      says: 'You bring it, they turn it. A grower with straw in her hair takes your bundle, smells it, and hangs it to the left or to the right without telling you why. “It is ready when it stops talking,” she says.',
      makes: [
        { what: 'spirit_grass_extract', n: 1, uses: [['spirit_grass', 8]], hours: 6 },
        { what: 'plain_antidote', n: 1, uses: [['spirit_grass', 2], ['dew_lotus', 1], ['rice_vinegar', 1]], hours: 4 },
        { what: 'honey_salve', n: 1, uses: [['pale_honey', 1], ['beeswax', 1], ['spirit_grass', 2]], hours: 3 },
        { what: 'ginseng_extract', n: 1, uses: [['jade_ginseng', 5], ['spirit_grass', 6]], hours: 24 },
      ],
      done: 'It has stopped talking. She has written your name on the paper, and under it what you are to do if you have been foolish with it.',
    }],
    supplies: [{
      id: `${VALE}.pharmacy`, place: VALE, name: 'The Vale’s pharmacy',
      says: 'Nine drawers have a red thread on the handle, which means that they are empty, and one has two threads, which means that Healer Geng has shouted. What comes in here goes out by the same evening, to people who did not ask what it cost.',
      wants: [
        { goods: [['spirit_grass', 20]], says: 'Common grass, twenty bundles. Everything else in the cupboard is stirred into it.' },
        { goods: [['dew_lotus', 8]], says: 'Eight buds, picked before anybody was up. There is a fever in the upper houses.' },
        { goods: [['jade_ginseng', 3]], says: 'Three roots. Real ones. She has written “real” and gone over it twice.' },
        { goods: [['bloodvine', 6]], says: 'Six coils of the vine, for a carter who met his own wheel.' },
        { goods: [['pale_honey', 6], ['beeswax', 6]], says: 'Honey and wax, for salve. Every child in the Vale has discovered the same wall.' },
      ],
      ranks: ['One who brings something', 'One they leave the door open for', 'The other hand of the Vale'],
      thanks: ['“Put it there. No, there. Have you eaten?” says Healer Geng. It seems to be all one sentence.', 'There is a hook by the door with nothing on it. It is for your basket, says Yan. It has been there since your last visit, and nobody else has been allowed to use it.', 'Healer Geng writes you into the book of the house, between a doctor who died and the goat. “Those are the ones who have kept us going,” she says.'],
    }],
    tasks: [{
      id: `${VALE}.tastes`, title: 'The other four', land: L, sub: 'Qiao Yan, the elder pupil', gives: { topic: TONGUE }, when: { done: [`${VALE}.plum`] },
      asks: ['“She had sour, for one day,” says Yan. “It was a plum of ours, off a tree that she has known all her life. I think that it has to be a thing that somebody has waited for. The strongest of each, from the people who make it. And do not tell her what is in the cup.”'],
      parts: [
        { is: 'marks', says: 'Fetch three things in this land that somebody has waited for.', marks: [
          at('vinegar', 'The Zhuo family’s oldest, out of the jar by the shrine. Aunt Yao fills your flask to the top. “Ten years,” she says, “and two of them were good.”'),
          at('salt', 'The kitchen salt of the Last Cool Well, out of the blue pot. Shi Man blushes, and asks what it is for.'),
          at('syrup', 'The last boiling of the year from Mapleford, nearly black. The spoon stands up in it and looks about.'),
        ] },
        { is: 'solve', nextDay: true, says: 'Yan has read an old book: begin at the tip of what is asleep and end where it wakes. First what waters the mouth, then what pulls the cheeks in, then what shuts the throat, which is the Vale’s own gentian. And the sweet at the very last, for hope.', right: ['salt', 'vinegar', 'gentian', 'syrup'], wrong: 'Healer Geng swallows, and thinks. “Cardboard,” she says kindly. “But wet.” You rinse the cups.', turns: [{ id: 'syrup', label: 'The syrup' }, { id: 'gentian', label: 'The gentian' }, { id: 'salt', label: 'The salt water' }, { id: 'vinegar', label: 'The vinegar' }] },
      ],
      end: 'At the third cup she shuts the door, comes back, and says a word that you had not thought she knew. She has three of the four. At the last she only shakes her head. Then she asks whether there is some more of the bitter one.',
    }],
  },

  // ---- 54 The Compass That Will Not Settle: three readings, what they have in common, and the floor itself
  {
    id: COMPASS,
    people: {
      pang: {
        offers: [`${COMPASS}.readings`],
        lines: [{ says: 'I have pinned your three readings up over my bed. I wake up, and there they are, all three wrong in the same direction. It is the most beautiful thing I own.', when: [{ did: `${COMPASS}.readings` }] }],
        asks: [{ id: 'under', ask: 'What do you think is under it?', says: '“Copper,” he says. “Threads of it, let into the rock, all running one way, and somewhere they meet. The needle feels them, and does not know which to believe.” He looks at his feet. “When the shadows met, I expect that it could feel the lot. I should so like to have been looking.”', when: [{ knows: PULL }] }],
      },
    },
    things: {
      platform: { works: [{ is: 'bench', craft: 'formations', label: 'Lay out an array on it' }] },
      middle: { works: [{ is: 'dwell', ground: `${COMPASS}.floor`, label: 'Sit, and learn the floor' }] },
      inlay: { text: [{ says: ['The green lines run in under the grass, and now that you know which way they lean you can follow one with your eyes shut. It goes toward the dent in the middle. They all do.', 'The children’s sum has a third answer to it now. It is the scholar’s hand. It is wrong as well.'], when: [{ knows: PULL }] }] },
    },
    changed: [{ id: 'needlePegs', when: [{ did: `${COMPASS}.readings` }], model: 'sightingRingStand', by: 'platform' }],
    topics: [{ id: PULL, place: COMPASS, name: 'What pulls a compass aside', says: 'A needle that will not settle is telling the truth about something under it. Read it three times, and see which way it is always wrong.' }],
    grounds: [{
      id: `${COMPASS}.floor`, place: COMPASS, name: 'The teaching floor', dao: 'earth', kind: 'formation',
      says: 'Somebody sat a class of children down here and asked them where they were. They all pointed at the ground. That was the first lesson, and most of them never needed another.',
      depths: [
        { name: 'Where you are', minutes: 3, hint: 'It asks for nothing but sitting down.', says: 'You feel twenty-four weights, each at its own distance, as one feels people in a dark room. You could not count them. You could not lose one, either.' },
        { name: 'Which way it leans', minutes: 6, when: [{ knows: PULL }], hint: 'Something here leans to one side, and you do not know yet what a compass would say to it. The scholar has a needle.', says: 'The threads of copper lie in the rock like roots, all with their heads together. Between two of them there is less of everything. An array is that, and nothing more: a place that has been told to be thinner.' },
        { name: 'Where you are not', minutes: 12, when: [{ realm: 2 }, { did: `${COMPASS}.noon` }], hint: 'The floor waits for somebody of a higher realm who has seen the shadows meet.', says: 'You leave the middle without getting up. From the hare, from the well, from the gate, you look back at whoever is sitting there, and they look quite comfortable. When you return they have kept your place.' },
        { name: 'What was walked here', minutes: 20, when: [{ realm: 4 }, { sense: 90 }], hint: 'There is a great deal more in it. Come back with a stronger cultivation and a keener sense.', says: 'It was not laid with a rule. It was laid by a class running, year after year, from stone to stone, until the ground had it by heart. The masters came afterwards and put copper where the feet had been.' },
      ],
    }],
    tasks: [{
      id: `${COMPASS}.readings`, title: 'Three readings of one needle', land: L, sub: 'Pang Ziqi, of Cloudrest', gives: { topic: PULL }, when: { done: [`${COMPASS}.count`] },
      asks: ['“It swings,” says Pang Ziqi, and holds out a compass as if it were ill. “Everybody writes down that it swings, and goes home. I should like to know what it swings toward. Stand by the hare, by the ladder and by the well, let it make up its mind, and write down where.”'],
      parts: [
        { is: 'marks', says: 'Hold it level, and do not help it.', holding: 'compass', inOrder: true, marks: [
          { id: 'hare', after: 8, says: 'By the hare it points a hand’s breadth to the left of north. It trembles, like a dog that has been told to stay.' },
          { id: 'ladder', after: 8, says: 'By the ladder, on the other side of the floor, it is a hand’s breadth to the right of north.' },
          { id: 'well', after: 8, says: 'By the well it points due south, and seems relieved.' },
        ], spoilt: { shaken: 'You moved your feet, and the needle has to begin again from the beginning. So do you, at the hare.' } },
        { is: 'choose', says: 'The hare stands to the east, the ladder to the west, and the well to the north. He has drawn the three lines on his cuff. “Well?” he says. “What does it want?”', options: [
          { id: 'middle', label: 'The middle of the floor', says: 'He draws the lines a little longer. They cross in the dent, all three, so exactly that he goes over to look whether somebody has put a peg there. “It has been pointing at the lesson,” he says.' },
          { id: 'iron', label: 'There is iron in the stones', says: '“Then it would point at the nearest,” he says, “and each time it has turned its back on it.” He draws the lines longer to show you. They cross, and he stops talking. They cross in the dent.' },
          { id: 'you', label: 'It wants to be left alone', says: '“That is what I thought,” he says, “for eleven years.” But he has gone on drawing, out of habit, and the three lines run together on his elbow, in the one place where the needle has never been: the dent in the middle.' },
        ] },
      ],
      end: 'You take the compass to the dent and set it down. It stops. It is the first time that he has seen it do so, and he takes off his hat to it.',
    }],
  },

  // ---- 55 Hollow Reed Camp: who decides, whoever comes asking, a debt, and the back of the boat
  {
    id: REED,
    people: {
      shu: {
        offers: [`${REED}.council`, `${REED}.asking`],
        works: [{ is: 'gift', likes: ['spirit_rice', 'willow_perch', 'lotus_root_congee', 'pale_honey'], says: 'She smells it, and goes red, and says that it will have to be divided by everybody. Then she divides it. You notice that she has given herself the smallest, as she always does, and you give her yours.' }],
        lines: [
          { says: 'We have written up who does what, and nobody has torn it down yet. Up at the sect there was a list as well. I think that the difference is that we can all reach it.', when: [{ did: `${REED}.council` }] },
          { says: 'I looked for a reason, you know, for that day with the buckets. There is not one. I had been walking uphill for three years, and I wanted to see what was at the bottom. There is this.', when: [{ bond: 'shu', of: 3 }] },
        ],
      },
      bo: { asks: [{ id: 'learn', ask: 'Ask how he learned it', says: '“I was the clerk’s boy,” he says. “I sealed two hundred of the real ones a week. Nobody ever looked at them, and nobody looked at me. Then I drew a goat on one, very small, to see. It went through the gate every day for a month.”', when: [{ did: `${REED}.asking` }] }] },
      jin: {
        offers: [`${REED}.furnace`],
        lines: [{ says: 'They have sent the receipt! “One furnace, third from the left, crack in, seen to.” It has two seals on it. I had it wrong, all the numbers. I was going to be forty-one, and it was a morning’s work with a trowel.', when: [{ did: `${REED}.furnace` }] }],
      },
    },
    things: {
      rack: { works: [{ is: 'bench', craft: 'talismans', label: 'Borrow a brush and a flat board' }] },
      hall: { text: [
        { says: ['They sleep in here now, all of them, in two rows, with their feet downhill. A list hangs from the beam: who cooks, who watches, who is not to be asked before noon.', 'At the bottom it says “Agreed”, eleven times, and once, in very poor characters, “Seen”. That was the porter.'], when: [{ chose: `${REED}.council`, as: 'boat' }] },
        { says: ['Half of the bunks are bare. On the beam there are six names with “back on the ninth” beside them, and on the ninth, says Shu Ran, they are back, with flour, and with opinions about ferrymen.'], when: [{ chose: `${REED}.council`, as: 'work' }] },
        { says: ['A letter hangs from the beam in a frame of reed. It has one line on it, from the sect’s office: “Leave of absence, one year, reason not given.”', 'Everybody touches the frame when they go out. There is a groove in it already.'], when: [{ chose: `${REED}.council`, as: 'leave' }] },
      ] },
    },
    newThings: [{
      id: 'stern', by: 'hall', name: 'The back of the sunken boat', use: 'Go through the curtain',
      hidden: { until: [{ bond: 'shu', of: 3 }], hint: 'A curtain made of grey sashes hangs across the back of the boat. Whoever cooks has the say about who goes through it.' },
      seat: 'The river goes by on the other side of the plank, at the height of your ear. It does not know that you are here either.',
      text: [{ says: ['A lamp, a cushion, and a shelf with eleven things on it: a prize for handwriting, a tooth, half of a letter that begins “My dear parents”. It is what each of them brought away.', 'There is a twelfth place, with nothing in it. “In case,” says Shu Ran.'] }],
    }],
    changed: [
      { id: 'boatBunks', when: [{ chose: `${REED}.council`, as: 'boat' }], model: 'strawMat', by: 'hall' },
      { id: 'boatSacks', when: [{ chose: `${REED}.council`, as: 'work' }], model: 'goodsCartSacks', by: 'hall' },
      { id: 'boatLetter', when: [{ chose: `${REED}.council`, as: 'leave' }], model: 'framedLetter', by: 'hall' },
    ],
    tasks: [
      {
        id: `${REED}.council`, title: 'Who gets to say', land: L, sub: 'Shu Ran', when: { done: [`${REED}.smoke`], hours: [6, 22] },
        asks: ['The tents will not last another winter. There are twelve people here, and fourteen opinions about it. “I only have the ladle,” says Shu Ran. “I never said that I had anything else. Hear them, will you? You are the only one here that nobody is angry with.”'],
        parts: [
          { is: 'marks', says: 'Hear the three who are loudest.', marks: [
            at('boat', '“All of us in the boat,” says the tall one. “It is dry, it is warm, and I know what it smells like.” He has measured it. There would be room for one elbow each.'),
            at('work', '“There is work at Twin Ropes,” says one of the cousins. “They would never look at our sashes. They only look at which bank we got off on.”'),
            at('porter', '“Write to them,” says the porter. “Ask for leave. I have picked the pockets of four elders, and every one of them had a letter in there that he had been meaning to answer.”'),
          ] },
          { is: 'choose', says: 'They have all sat down round the pot and are looking at you. What do you put to them?', options: [
            { id: 'boat', label: 'Into the boat, all of them', says: 'It takes one evening to move and three to settle who sleeps next to the porter. In the end he sleeps in the middle, where he can be reached from all sides, and everybody’s things are in the morning where they were at night.' },
            { id: 'work', label: 'Six go to work, six stay', says: 'Six go up the river at dawn with their sashes turned inside out. They are back on the ninth, with flour, a ham and blisters, and they are unbearable for a week.' },
            { id: 'leave', label: 'Write to the sect, and ask for leave', says: 'It takes all night. Bo Ke writes it in his own hand, which nobody had ever seen. The answer comes in ten days, one line long. They read it aloud to each other until the lamp gives out.' },
          ] },
        ],
      },
      {
        id: `${REED}.asking`, title: 'Somebody is asking questions', land: L, sub: 'Shu Ran', again: true, when: { done: [`${REED}.smoke`], hours: [7, 20] },
        asks: ['Four people have stopped at the edge of the reeds today, and all of them say that they are lost. “One of them has been sent,” says Shu Ran. “From up there. They are not wicked. But I should like to know, before I offer soup.”'],
        parts: [{ is: 'guess', says: 'Which of them has come from the sect?', tries: 2, wrong: '“He really is lost,” Shu Ran reports. “He cried a little. I gave him soup, and showed him the road.”', among: [
          { id: 'pedlar', label: 'The pedlar', tell: 'He has pins to sell. You ask the price, and he looks it up.' },
          { id: 'monk', label: 'The begging monk', tell: 'He sits down to rest with his back quite straight and his hands in his lap, one in the other, thumbs touching. Then he remembers, and slumps.' },
          { id: 'fisher', label: 'The man with the rod', tell: 'His boots have been greased, both of them, to the same height, and there is no hook on his line.' },
          { id: 'girl', label: 'The girl with the goat', tell: 'The goat is pulling her wherever it likes, and she says “I beg your pardon” to it, as one does to an elder brother.' },
        ] }],
        end: 'Shu Ran takes out a bowl herself. They talk for a while about the weather up there. “An aunt had asked,” she says when she is back. “Only whether he is eating.” She does not say which of them has the aunt. He has gone to stand behind the boat.',
        later: { asks: ['“Four more who are lost,” says Shu Ran. “For a place that nobody has heard of we are on the way to a great many others. Which of them is it this time?”'], ends: [
          'This one had brought a jar of pickles, and orders to say that he had found it on the road. They have kept the jar.',
          'She stays for supper. In the morning she reports that there is nothing in the reeds but herons. She has written it down in front of everybody, so that they could correct the spelling.',
          'He asks whether there is a bunk free. Shu Ran tells him to go home and ask again in a year. He thanks her, and does not look it.',
        ] },
      },
      {
        id: `${REED}.furnace`, title: 'What a furnace costs', land: L, sub: 'Xiao Jin, who is fifteen', gives: { karma: 1 }, when: { done: [`${REED}.home`] },
        asks: ['Xiao Jin has the sum with him, wherever he sleeps now, and has come over to show you. It is four pages long. “If I had the copper,” he says, “and the clay, I could at least send that. Then it would only be the shame, and that weighs nothing. I could post that.”'],
        parts: [
          { is: 'give', says: 'He has worked out what goes into the wall of one furnace.', gives: [[{ itemId: 'copper_ore', qty: 6 }, { itemId: 'blue_clay', qty: 6 }], [{ itemId: 'iron_ore', qty: 4 }]] },
          { is: 'marks', says: 'Pack it, and see it on to the cart for the Foothills.', inOrder: true, holding: 'crate', marks: [{ id: 'pack' }, at('note', 'He puts a note in on top. It says “Sorry”, and then, as there was room, how the draught ought to be set.'), { id: 'cart' }] },
        ],
        end: 'He stands there until the cart is quite small. “It is thirty-nine years,” he says, “less a morning.” Then he runs after it, to tell the driver which side is up.',
      },
    ],
  },

  // ---- 56 and 82 The Last Cool Well: the inn, what the road needs, the falling water, and the moon
  {
    id: WELL,
    people: {
      qing: {
        works: [{ is: 'rooms', inn: `${WELL}.inn`, label: 'Ask what rooms there are' }, { is: 'supply', house: `${WELL}.road`, label: 'Ask what the road is short of' }],
        lines: [{ says: 'Sixty, this morning. My brother told me the number himself. He came all the way into the kitchen for it. I said “good”, and we both had to look at the lentils.', when: [{ did: `${WELL}.arms` }] }],
      },
      da: {
        offers: [`${WELL}.arms`],
        lines: [{ says: 'Sixty. It was sixty-one. You can see it on the rope: that knot was wet yesterday, and today it is the one above. I have told my sister. She was quicker about it than I was.', when: [{ did: `${WELL}.arms` }] }],
        asks: [{ id: 'second', ask: 'Tell him where a well will be', says: 'You tell him what they say in the mountains: where the frost goes first, and the goats lie down last. He puts down the rope. “Behind the stable,” he says slowly. “They will not lie there. I have been hitting them for it since I was nine.” He goes and begs a goat’s pardon. In the spring, he says, he will dig.', when: [{ knows: 'kunlun:wellDiggersHouse.wells' }] }],
      },
      niu: { asks: [{ id: 'suo', ask: 'Ask about the tents behind the stable', says: '“That is the Long Caravan,” says Niu. “Three days here, and then three somewhere else. Whatever I have not got she has, and she lets me know it. When she has gone I sell twice as many hats, out of sheer relief.”', when: [{ stop: CARAVAN, at: 'well' }] }] },
    },
    things: {
      well: {
        works: [{ is: 'water' }],
        text: [
          { says: ['There is a white line on the stones down there, a hand above the water. The water used to reach it. Under the line somebody has begun another, in chalk, and there is a date to it, and it is dry chalk: the well has not gone below it since.'], when: [{ did: `${WELL}.arms` }] },
          { says: ['You lean over, and shut your eyes, and the cold comes up to meet you. It is not one water. There are two of them down there, an old one that hardly moves, and one as thin as a thread that has come a long way, and is talking.'], when: [{ did: `${WELL}.arms` }, { sense: 90 }] },
        ],
      },
    },
    newPeople: [{
      id: 'suo', by: 'niu', name: 'Caravan Mistress Suo', who: 'She leads the Long Caravan. She is only here when it is.', look: 'stallholder', seen: [{ stop: CARAVAN, at: 'well' }], serves: ['trade'], goods: ['beast_feed', 'spirit_beast_feed', 'bone_broth', 'calm_qi_pill', 'minor_healing_pill', 'hemp_robe', 'bloodvine_jerky'],
      lines: [
        { says: 'What one wants before the ash, and what one wishes that one had bought when one is in the middle of it. The second lot is dearer. It is the same lot.' },
        { says: 'You were at the last place, and now you are here. Either you are following me or I am becoming a road.', when: [{ met: 'suo', days: 2 }] },
      ],
      asks: [{ id: 'next', ask: 'Where does it go from here?', says: '“To Saltgate, and be weighed. Then the city, and be looked at. Then the races, and be robbed, in a friendly way, by a woman with noodles. Then home to the Rest, and I sleep for three days, and people come and look at me doing it.”' }],
    }],
    newThings: [{
      id: 'moonBasin', by: 'well', name: 'A row of cups on the kerb', use: 'Take the last place in the row',
      hidden: { until: [{ event: 'moonInTheWell' }] }, offers: [`${WELL}.cups`],
      text: [
        { says: ['Carriers, cooks, a child on somebody’s shoulders. Each has a cup, and each cup has a moon in it. Nobody has begun. They are waiting for you to find a place to stand.'] },
        { says: ['Every cup has a moon in it. In the well there is one more, and it does not shake when the others do. You look up, to compare. The one in the well has been there longer.'], when: [{ sense: 90 }] },
      ],
    }],
    changed: [{ id: 'wellChalk', when: [{ did: `${WELL}.arms` }], model: 'ropeDrum', by: 'well' }],
    inns: [{
      id: `${WELL}.inn`, place: WELL, name: 'The Shi family’s inn',
      rooms: [
        { id: 'wall', name: 'The short bed by the wall', price: 1, says: 'It is the coolest in the house. Your feet stick out at the end, and somebody has put a stool there for them, with a cushion on it.' },
        { id: 'cellar', name: 'A cot in the cool cellar', price: 3, quiet: true, says: 'Earth walls as thick as an arm is long. It is so quiet that you can hear the lentils. Shi Man looks in once, sees that you are not asleep but sitting up straight, and shuts the door by the latch.' },
        { id: 'well', name: 'The room over the well house', price: 8, quiet: true, when: [{ did: `${WELL}.arms` }], says: 'Nobody has slept here since their grandfather, who said that one could hear the water think. The cold comes up through the boards. You lie there, and so does it.' },
      ],
      book: [
        'I have drunk better wine. I have not drunk better water, and I have had both today, in that order, and advise the other.',
        'The bed was short. I am tall. We have come to an arrangement.',
        'Paid with the coin from the bowl. It went back in the bowl. Did I pay?',
        'To whoever has my left boot: the shop will not give it back.',
        'Third time here. The rope has a new knot. Nobody will say why, and everybody looked at the brother.',
        'We are eleven, going over the ash tonight. I am writing this so that there is something of ours on this side.',
        'Eleven. All eleven. Same bed, please.',
      ],
    }],
    supplies: [{
      id: `${WELL}.road`, place: WELL, name: 'The shelf for the ash road',
      says: 'Behind the counter is a shelf that is not for sale. Whoever comes in off the ash with nothing may take from it, and whoever goes out may put something there. It is empty rather more often than it is full.',
      wants: [
        { goods: [['steamed_spirit_rice', 5]], says: 'Five bowls of rice, tied up in leaf. It is what people ask for first, and they always say that they are not hungry.' },
        { goods: [['beast_feed', 10]], says: 'Ten bags of feed. The animals come in worse off than the men, says Shi Da, and complain less.' },
        { goods: [['minor_healing_pill', 5]], says: 'Five small pills, for feet, mostly.' },
        { goods: [['twisted_rope', 6]], says: 'Six lengths of rope. Two are for the well.' },
        { goods: [['bloodvine_jerky', 3]], says: 'Three strips of the dark meat, for whoever has to go straight back out again.' },
      ],
      ranks: ['Has put something on the shelf', 'Has kept the shelf from being bare', 'Of the well'],
      thanks: ['Shi Qing puts it up, and turns it so that the label is to the front. She does not write down who brought it. Nobody is written down. It is that sort of shelf.', 'A man has left a coin on the shelf, for whoever it was. Shi Qing gives you the coin, and you put it in the bowl, and she nods as if that had been a test.', '“Six generations,” says Shi Qing, “and there has always been one who was not a Shi.” She has set out a cup for you, upside down, on the family’s side of the counter.'],
    }],
    tasks: [
      {
        id: `${WELL}.arms`, title: 'Sixty-one arms', land: L, sub: 'Shi Da, at the rope', when: { done: [`${WELL}.salt`] },
        asks: ['“It was fifty-eight when I was a boy,” says Shi Da to the rope. “It has gone down a hand since the spring. It is not that we draw more. I have counted.” He looks round, to see where his sister is. “Something that used to come in does not come in.”'],
        parts: [
          { is: 'marks', says: 'Measure it three times in one day. He ties the knots.', inOrder: true, marks: [
            { id: 'dawn', hours: [4, 7], says: 'Dawn, before the skins: sixty-one arms, and the rope is dry to the last knot.' },
            { id: 'noon', hours: [11, 14], says: 'Noon, after forty skins: sixty-two. So it is not filling behind them.' },
            { id: 'night', hours: [20, 24], says: 'Night: sixty-one and a half. It has come back, but slowly, like somebody carrying it in a spoon.' },
          ] },
          { is: 'marks', nextDay: true, says: 'It comes in from the hill side. Follow the wall of the cellar.', inOrder: true, holding: 'lamp', marks: [
            at('damp', 'The cellar wall is damp at the height of your knee. A hand further on it is dry, and there is white on it, like flour.'),
            at('crack', 'Behind the last jar there is a gap in the stones that you could put a finger in. It is stopped with salt, hard as a tooth. Thirty years of kitchen steam have built it.'),
            at('clear', 'You chip it out with a spoon. Nothing happens. Then there is one drop, and it takes a good look at you, and falls. Then another.'),
          ] },
        ],
        end: '“Salt,” says Shi Da. He begins to laugh, and has to hold on to the jar. “All that time! And she only put in a spoonful!”',
      },
      {
        id: `${WELL}.cups`, title: 'The last cup in the row', land: L, sub: 'The moon in the well', keep: 'a clay cup that has had the moon in it', use: { is: 'shelf', line: 'A small clay cup, without a handle. On clear nights there is a spot of light at the bottom of it, whichever way you turn it, and also when it is in the cupboard.' }, when: { hours: [19, 24] },
        asks: ['The bucket goes round, and each fills the cup of the next, never their own. That is all there is to it. Shi Qing’s great-grandmother is said to have thought of it because of an uncle.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'bowl', marks: [
          at('filled', 'A carrier fills yours. He does it with his tongue between his teeth. There is a moon in it at once.'),
          at('fill', 'You fill the next one’s. She is about six. She looks to see whether you have given her less, and you have not.'),
          { id: 'wait', after: 10, says: 'Nobody drinks until the last cup is full. It is the longest that this road is ever quiet.' },
          at('drink', 'It is only water. It is extremely good water.'),
        ], spoilt: { spilt: 'The moon goes over the kerb and on to somebody’s boots. “Again,” says Shi Man, and the bucket goes back to the beginning of the row. Nobody minds.' } }],
        end: 'The cups are not given back. They are made for the one night, and cost nothing, and there are houses all along this road that have eleven of them.',
      },
    ],
  },

  // ---- 57 and 81 Twin Ropes: a trade for each bank, one pair of scales, a wedding, and the pull itself
  {
    id: ROPES,
    people: {
      qian: {
        offers: [`${ROPES}.scales`],
        lines: [{ says: 'One pan for both of us. I come at seven, and he is there already, that man from the beach. We do not speak. This morning he had wiped my side as well.', when: [{ did: `${ROPES}.scales` }] }],
      },
      heng: {
        offers: [`${ROPES}.cups`],
        lines: [{ says: 'Thirty-eight years in a cupboard, and not one of them broken. And then in the evening they broke four! I have never been so happy about a cup.', when: [{ did: `${ROPES}.cups` }] }],
      },
      shun: { works: [{ is: 'ride', line: `${ROPES}.down`, label: 'Go down the river with the freight' }] },
      zhu: { lines: [{ says: 'She sat on his raft, with the quilts, and I held the rope. He held it as well. Somebody had to say “now”. … I said it. He says that it was he who said it.', when: [{ did: `${ROPES}.cups` }] }] },
    },
    things: {
      post: {
        works: [{ is: 'contest', contest: `${ROPES}.tug`, label: 'Take a place on the rope' }],
        text: [
          { says: ['East, 115. West, 115. Somebody won, and then somebody else went over in the night with a chisel.', 'Under “If it is ever 115, what then?” there is an answer: “116.”'], when: [{ won: `${ROPES}.tug` }] },
        ],
      },
      rock: { text: [{ says: ['There is room for two now. Somebody has set a second flat stone beside the first, and it has a dip in it already. The ferrymen say that they do not know how it got there, one after the other, in the same words.'], when: [{ did: `${ROPES}.cups` }] }] },
    },
    newPeople: [
      {
        id: 'gong', by: 'qian', name: 'Smith Gong', who: 'She has the forge on the east bank, and makes nails for the west one, through a cousin.', look: 'townswoman', hours: [6, 19], works: [{ is: 'bench', craft: 'forging', label: 'Work at her anvil' }],
        lines: [
          { says: 'Blue heads for this side, brown for that. It is the same nail. I dip them. If you tell anyone I shall say that you are from Mapleford.' },
          { says: 'They needed forty hooks for the wedding, and nobody would say in which colour. I left them plain. You would have thought that I had gone out without my clothes.', when: [{ did: `${ROPES}.cups` }] },
        ],
      },
      {
        id: 'maker', by: 'ye', name: 'Rope Maker Tao', who: 'His father made the wedding rope. He walks backwards all day, on the west bank.', look: 'porter', hours: [6, 20], works: [{ is: 'order', maker: `${ROPES}.walk`, label: 'Have something twisted or planked' }],
        lines: [
          { says: 'Mind out. I cannot see where I am going. I have not seen where I was going since I was fourteen.' },
          { says: 'My father kept the end of it, you know. The wedding rope. I have shown it to people. It is worn, I said, it is not cut! They were very kind. Now they come and ask to see it.', when: [{ did: `${ROPES}.wedding` }] },
          { says: 'They wanted a rope for the wedding raft. I said, I will make it out of both hemps, theirs and ours. It is a horror to look at. I have hung on it myself, with my wife and the anvil.', when: [{ did: `${ROPES}.cups` }] },
        ],
      },
      {
        id: 'bride', by: 'rock', name: 'A-Xiu and her husband', who: 'She is of the west bank, and he is of the east. They live on both, by turns.', look: 'youthFemale', seen: [{ did: `${ROPES}.cups` }],
        lines: [
          { says: 'One week over there and one over here. His mother says carp, and mine says fish. We have bought a duck.' },
          { says: 'They have begun to ask which bank it will be born on. We have told them, the raft. You should have seen their faces! Granny Fei has started on a quilt with two sides.', when: [{ met: 'bride', days: 3 }] },
        ],
      },
    ],
    changed: [
      { id: 'commonScale', when: [{ did: `${ROPES}.scales` }], model: 'greatScales', by: 'post' },
      { id: 'weddingLampEast', when: [{ did: `${ROPES}.cups` }], model: 'postLanternRed', by: 'jin' },
      { id: 'weddingLampWest', when: [{ did: `${ROPES}.cups` }], model: 'postLanternRed', by: 'ye' },
      { id: 'secondSeat', when: [{ did: `${ROPES}.cups` }], model: 'seatStone', by: 'rock' },
    ],
    makers: [{
      id: `${ROPES}.walk`, place: ROPES, who: 'maker', name: 'The rope walk and boatyard',
      says: 'A shed as long as a street, with a hook at each end. Tao walks away from you with a bundle of cane on his hip, and a rope grows out of it. “You bring the stuff,” he calls, getting smaller. “I bring the walk.”',
      makes: [
        { what: 'twisted_rope', n: 2, uses: [['thin_cane', 3], ['lake_reed', 1]], hours: 3 },
        { what: 'boat_plank', n: 2, uses: [['ironwood', 1], ['pine_resin', 1]], hours: 8 },
        { what: 'hand_net', n: 1, uses: [['twisted_rope', 2], ['thin_cane', 2]], hours: 5 },
        { what: 'hardwood_staff', n: 1, uses: [['ironwood', 3], ['beeswax', 1]], hours: 12, bond: 1 },
      ],
      done: 'He has hung it on the hook by the door with your thread tied to it. He has pulled on it. He pulls on everything, once, as hard as he can, before he lets it out of the house.',
    }],
    rides: [{
      id: `${ROPES}.down`, place: ROPES, name: 'The freight raft', by: 'raft', fare: 2, hours: [6, 18],
      says: '“It goes by itself,” says Luo Shun. “One only has to hold a pole, and look as if one meant it. The other one goes on market days. I do not say that his is slower.”',
      stops: [{ place: FORD, name: 'Fordkeeper’s Rest' }],
      talk: [
        'A quilt goes by, far out. It is not one of the eight. You both take your hats off to it all the same.',
        '“There,” says Luo Shun, “is where he ran aground in the dry year.” He slows down for it. He always slows down for it.',
        'You pass a heron. It is standing on the pole that was moved this morning, and looks put out.',
        'Four sacks, two goats and a man who is asleep. At every bend the goats change sides, and he says “thank you” without waking up.',
      ],
    }],
    contests: [{
      id: `${ROPES}.tug`, place: ROPES, name: 'The pull over the river', on: { event: 'pullDay' }, by: { body: true },
      says: 'Sixty on each side, and the river between. The rope is as thick as a leg, and wet, and there is a gap in it on both banks for whoever has come from outside. It is thought unlucky to pull without one. It is also a way of having somebody to blame.',
      turns: [
        { says: 'Which bank do you go to? Both have seen you coming, and both are waving.', options: [
          { id: 'east', label: 'The east bank', by: 6, says: 'You are given gloves. They all have gloves. They have a plan as well, and it has been written down, and everybody has a different page of it.' },
          { id: 'west', label: 'The west bank', by: 6, says: 'You are given somebody’s place, and he goes and stands behind you and pulls on your belt. No one here has a plan. They have a song.' },
          { id: 'behind', label: 'Whichever one lost the last time', by: 12, says: 'There is a surprised silence, and then they make room for you in the middle, where the big ones stand. They would have pulled well today in any case. Now they will pull like people who have been asked nicely.' },
        ] },
        { says: 'The bank is mud down to the knee, and the rope is coming up out of the water. Where do you put your feet?', options: [
          { id: 'stone', label: 'Against the old post', by: 2, says: 'It holds. It has held since the last two were pulled out. It comes out as well, but slowly.' },
          { id: 'heels', label: 'Sideways, heels in', by: 12, says: 'You go in as far as the ankle, and there you stay. The child behind you puts her feet in the holes that yours have made.' },
          { id: 'toes', label: 'On your toes, leaning', by: -6, says: 'It looks splendid. Then you are lying on your face, and three people are standing on you, and pulling very well.' },
        ] },
        { says: 'They are holding, over there. Nobody has moved for as long as one can hold one’s breath. The caller has raised her fan. When do you pull?', options: [
          { id: 'now', label: 'At once', by: 0, says: 'You pull, all alone, against sixty. It is noticed on both banks. Somebody claps.' },
          { id: 'fan', label: 'When the fan goes up', by: 8, says: 'You pull with the sixty. You could not say any more which of the arms were yours.' },
          { id: 'breath', label: 'When the other side breathes in', by: 16, says: 'You had been watching their shoulders, and not the fan. They go up, all sixty, for a moment. You shout. The rope comes over the water like something that has changed its mind.' },
        ] },
      ],
      rivals: [
        { name: 'The Ma brothers', strength: 82, says: 'There are four of them, and they count as one, as they have only the one opinion.' },
        { name: 'Madam Jin’s cook', strength: 66, says: 'He lifts the big kettle with his little finger. He has told everybody. He has not shown anybody.' },
        { name: 'Smith Gong', strength: 74, says: 'She has spat on her hands. She has a hammer in her belt, only to feel right.' },
        { name: 'The ferrymen, both', strength: 58, says: 'They have been put on the same side by mistake. They are pulling against each other.' },
        { name: 'Granny Zou', strength: 24, says: 'She holds on to the last end of the rope, and says that it is she who is doing it.' },
      ],
      won: 'The whole rope comes over, with the first four of the other side still on it. They are given towels and a drink. You are lifted up, and then they do not know what to do with you, so they set you on the post. From there you can see that both banks are cheering.',
      placed: 'It goes to and fro until the sun is low, and it is settled by a hand’s breadth, and nobody can agree in which direction. You have done well. People you do not know are telling you how, with gestures.',
      last: 'You are found in the river. They fish you out on the wrong side, and dry you, and feed you, and explain to you at length that it was the shoes.',
    }],
    tasks: [
      {
        id: `${ROPES}.scales`, title: 'One pan for two banks', land: L, sub: 'Qian, who weighs for the east bank', when: { done: [`${ROPES}.freight`], hours: [6, 19] },
        asks: ['“Suppose that somebody took both sets of stones up to the Iron Abacus,” says Qian, to the river, without moving his lips. “Ours and theirs, in one bag. I could not have asked them to. And he could not. But if a stranger did it, by mistake, I should be very cross. I should be cross for days.”'],
        parts: [
          { is: 'marks', says: 'Take both sets, by mistake, and have them weighed.', inOrder: true, holding: 'sack', marks: [
            at('eastStones', 'Qian has left them on the sill, in their velvet. He is looking at a bird.'),
            at('westStones', 'The west bank’s are in an old sock on a nail. The weigher holds the door open for you with his foot, and is telling somebody that he never lets them out of his sight.'),
            at('hall', 'At the Iron Abacus they are put in the big scales against the Hall’s own. The clerk writes for a long time. “The sock is right,” he says. “The velvet has been eaten by something with a file.”'),
          ] },
          { is: 'choose', nextDay: true, says: 'The Hall has sent back one set for both, sealed. Everybody has come down to the water to see where it will hang.', options: [
            { id: 'post', label: 'On the pulling post', says: 'Neither bank can say that it is theirs, for the post was pulled out of both of them. A sack is weighed once now. The carriers do not know what to do with the time.' },
            { id: 'temple', label: 'In the temple, under the lamp', says: 'Brother Heng clears a shelf. People weigh their sacks and then, since they are there, stand about for a while. He has begun to put out a bowl of nuts.' },
            { id: 'raft', label: 'On the raft, in the middle', says: 'It swings a little with the water, so that no weight is ever quite one thing or the other. That has turned out to be what everybody wanted.' },
          ] },
        ],
        end: 'The children with the files have been given a job: they polish it. It was the one thing that anybody could think of that would stop them.',
      },
      {
        id: `${ROPES}.cups`, title: 'The first in thirty-eight years', land: L, sub: 'Brother Heng, at the river temple', when: { done: [`${ROPES}.wedding`, `${ROPES}.scales`], hours: [8, 20] },
        asks: ['“There are two of them!” says Brother Heng. He has run. “A weaver’s girl from the west, and Madam Jin’s youngest! They have been meeting on the rock, by night, for a year. Did you think that was a heron? I thought that it was a heron!”'],
        parts: [
          { is: 'marks', says: 'Nobody has done this for thirty-eight years. See to what they have forgotten.', marks: [
            at('rope', 'The rope maker has made a new one out of the hemp of both banks. You look along it for the thin place, all of it, twice. There is none.'),
            at('leather', 'You put fresh leather on the rock, over the groove. Both ferrymen pass you nails.'),
            at('grannies', 'Granny Zou and Granny Fei are in the one kitchen, about the ginger. You take away the knife, and leave them the spoons.'),
          ] },
          { is: 'marks', says: 'And now the raft. The bride, the quilts, and you at the rail with a tray of cups.', inOrder: true, holding: 'tray', marks: [{ id: 'west' }, at('rock', 'The raft comes to the rock. The rope lies down on the leather. Not a soul on either bank is breathing. It slides over.'), { id: 'east' }], spoilt: { dropped: 'A cup rolls, and one hundred and twenty people breathe in. It was only a cup. But they would all rather that you did it again, from the beginning, slowly.' } },
        ],
        end: 'They drink from the cups, and nobody lets go of anything. Late in the evening the two ferrymen are seen to nod to one another. It is put down to the wine.',
      },
    ],
  },

  // ---- 58 Iron Abacus Hall: the archive, the drill yard, work that goes to other lands, disputes and the Hall's seal
  {
    id: ABACUS,
    people: {
      xie: {
        offers: [`${ABACUS}.disputes`],
        works: [{ is: 'library', library: `${ABACUS}.archive`, label: 'Go into the archive' }],
        asks: [{ id: 'knots', ask: 'Ask about the tally over the door', says: '“That is what the toll took on the day the old customs house closed,” he says, when you have read it out to him. “It has hung there for two hundred years. We thought that it was for luck.” He gets up and dusts it. “Four hundred and nine coins,” he says, “and a goose.”', when: [{ knows: COUNT }] }],
      },
      sheng: {
        works: [{ is: 'spar', ladder: `${ABACUS}.yard`, label: 'Stand in the drill yard' }],
        lines: [{ says: 'You have been through the whole yard, and me. I shall tell you what I tell them all when they have got so far. The best escort is the one the driver cannot remember afterwards.', when: [{ rung: `${ABACUS}.yard`, of: 5 }] }],
      },
      wan: { lines: [{ says: 'I have read your judgments, all of them. I went to look for the mistake. I was up until late, and I did not find it, and I should like to tell you that it was a very pleasant evening.', when: [{ did: `${ABACUS}.lunch` }, { studied: `${ABACUS}.knots` }] }] },
    },
    newPeople: [{
      id: 'mu', by: 'xie', name: 'Contract Clerk Mu', who: 'She writes the trade contracts, and reads them aloud to whoever signs.', look: 'discipleFemale', hours: [7, 20],
      offers: [`${ABACUS}.kang`, `${ABACUS}.mirrors`, `${ABACUS}.booth`],
      works: [{ is: 'borrow', lender: `${ABACUS}.seals`, label: 'Ask for the Hall’s word', when: [{ did: `${ABACUS}.mule` }] }],
      lines: [
        { says: 'Party A is the one who has it, Party B is the one who wants it, and Party C is you, and walks. Most people sign without listening. I read it to them anyway. I do the voices.' },
        { says: 'Forty-one horses and one more. She has written it on the receipt, look, and has underlined the “one more”. That is not a number that we have a column for.', when: [{ used: `${ABACUS}.kang` }] },
        { says: 'Three contracts, three lands, and nobody has sued. I have had to put you into a drawer of your own. It is a small drawer. It sticks.', when: [{ used: `${ABACUS}.kang` }, { used: `${ABACUS}.mirrors` }, { used: `${ABACUS}.booth` }] },
      ],
    }],
    newThings: [{
      id: 'vault', by: 'scales', name: 'The vault', use: 'Look through the grating',
      text: [
        { says: ['Rows of boxes, each with two locks. The Hall has one key and the owner has the other, and neither can open it alone. It costs nothing. “They come back for the box,” says the guard, “and then they stay and sue somebody.”'] },
        { says: ['One box stands open and empty, with a card in it. “Tie Suanpan. What I was owed.” Now that you can read the notches on the card you see that he had worked it out after all. It came to nine coins. He had not liked to say.'], when: [{ knows: COUNT }] },
      ],
    }],
    changed: [{ id: 'contractShelf', when: [{ used: `${ABACUS}.kang` }, { used: `${ABACUS}.mirrors` }, { used: `${ABACUS}.booth` }], model: 'cutStoneShelf', by: 'xie' }],
    topics: [{ id: COUNT, place: ABACUS, name: 'The old merchants’ counting', says: 'A tally in knots and notches that went out of use with the toll. A long notch is what was owed, a short one is what was paid, and a knot is what was said about it.' }],
    libraries: [{
      id: `${ABACUS}.archive`, place: ABACUS, name: 'The archive of settled quarrels', keeper: 'xie', lends: true,
      says: 'The shelves go up into the drum tower, by years. It smells of dust, wax and other people’s being right. Xie Wen gives you felt slippers. They are for the sake of the papers, he says. The papers have been through enough.',
      floors: [
        { name: 'The open shelves', books: [`${ABACUS}.nineCoins`, `${ABACUS}.roads`], shelves: ['travel', 'customs'] },
        { name: 'The gallery of cargoes', books: [`${ABACUS}.cargo`, `${ABACUS}.founder`], when: [{ standing: 1 }], shut: 'A rope hangs across the stair. “When you have settled something,” says Xie Wen. “Up there they are not all finished with each other.”' },
        { name: 'The room of knots', books: [`${ABACUS}.knots`], when: [{ standing: 2 }], shut: 'The door has a lock in the shape of an abacus. “That is the old counting,” says Xie Wen. “We keep it for people who have walked behind a wagon and read the well contract, because by then they do not want to be amused.”' },
      ],
    }],
    writings: [
      {
        id: `${ABACUS}.nineCoins`, place: ABACUS, title: 'On Quarrels About Nine Coins', by: 'the clerks of the Hall', kind: 'records',
        pages: [
          'A man will swallow eight. We have tried, over two hundred years, to find out why. Eight coins is a supper, and one can go without a supper and be admired for it. Nine is a supper and something over, and it is the something over that he lies awake about. Of four thousand quarrels entered in this book, three thousand one hundred were about nine.',
          'Case of the two pots. A sold B a pot. It leaked. B sold it back to A, who did not know it again, and paid more. Both came to us for the difference. The arbiter filled the pot and set it on the table between them, and went out for his lunch. When he came back they were mopping, together, and wished to know what they had been talking about.',
          'Advice to young clerks. Let the angry one speak first, and the quiet one for longer. Write down what they say the thing is worth, and beside it what they say first when they come in at the door. It is never the same, and the second is the quarrel. If either of them mentions a brother, send out for tea.',
          'Case of the last coin. After judgment one coin was over, and neither would take it. It lay on the sill for eleven years. In the twelfth it was gone, and there was an egg there. We have not opened proceedings.',
        ],
      },
      {
        id: `${ABACUS}.roads`, place: ABACUS, title: 'What the Roads Charge', by: 'an escort, retired', kind: 'travel',
        pages: [
          'From the city to Saltgate: a day, and one tenth of what you have. From Saltgate to the ash: a day, and a hat. From the city to Mapleford: half a day, and you will stop to look at something. All drivers do. Put it down under expenses, as “flower”.',
          'Bandits. They ask what you have, and you should say it quickly and a little too low, as you would to an aunt. The ones in the side gully will give you a receipt. Keep it. We have had it accepted as evidence.',
          'Water. Count the animals, not the men. A man will tell you that he is thirsty when he has been thirsty for an hour. A mule tells you before, but in her own way, and you will find it on your sleeve. Read what is written on the straps of the saddles. It was written by people who had found out.',
        ],
      },
      {
        id: `${ABACUS}.cargo`, place: ABACUS, title: 'Cargoes That Arrived as Something Else', by: 'several hands', kind: 'records',
        pages: [
          'Sent: forty jars of plum wine. Received: forty jars of plum wine, and very cheerful drivers. The arbiter had one jar opened, and it was water, and the next, and it was wine. They had drunk every second one, and filled it at the river, and had been so honest as to mark which.',
          'Sent: one bear, small. Received: one bear, large. The buyer refused to pay for the difference. The seller wished to be paid for the honey. It was held that a road is a kind of time, and that whatever grows upon it belongs to whoever fed it. The bear stayed with the driver.',
          'Sent: a bell. Received: a bell, with a crack. The driver swore that it had cracked by itself, at night, on the ridge, with nobody near. He was laughed at. The Hall sent a clerk to sleep on the ridge. It is very cold there at night, after a very hot day. He heard his own kettle go.',
        ],
        study: { hours: 6, gives: { skill: 'forging' }, says: 'You had thought that these were stories. By the end you find that you look at every crate from underneath first, and at every driver’s hands.' },
      },
      {
        id: `${ABACUS}.founder`, place: ABACUS, title: 'The Founder’s Day-Book', by: 'Tie Suanpan', kind: 'history', chained: true,
        pages: [
          'First day. I have rented a table. I have put a sign on it: “Quarrels”. Nobody came. Toward evening two men stopped to argue about what it meant, and I settled that, and they paid me with a radish.',
          'Ninetieth day. They ask me which side I am on. I say, the table’s. It is a joke, and yet I notice that I have begun to sit exactly in the middle of the bench.',
          'I am asked who robbed me. I know quite well who it was. He came to the table in the second year, about a mule. I heard him to the end, and he was in the right, so I found for him. I was never so angry in my life. Afterwards I slept as I had not slept since the day of it.',
        ],
        damaged: { pages: [2], mend: [['pressed_paper', 2], ['pine_resin', 1]], says: 'The last leaf has been torn across and folded very small, by somebody who could not throw it away. It wants paper behind it, and paste, and a dry hand.' },
      },
      {
        id: `${ABACUS}.knots`, place: ABACUS, title: 'Knots and Notches', by: 'the Toll House, before it closed', kind: 'craft', chained: true,
        pages: [
          'For those who cannot write, and those who would rather not. Take a stick as long as your hand. A long notch is what is owed. A short notch is what has been paid. Split it down the middle, and give away the half that you trust less.',
          'On cords. One knot is a promise. Two knots, close together, are a promise that somebody heard. A knot with the end tucked in means: he paid, but look at the coin. A loop means that there was a child with him, and that you let it go by.',
          'Do not count aloud. Do not count the poor twice. If the sum comes out right at the end of the day, look again. There were four hundred carts, and it was raining. It ought to be wrong by a little, and it ought to be wrong in their favour.',
        ],
        study: { hours: 8, topic: COUNT, says: 'By the evening your fingers have it, and your head comes after. You go down the stairs, and there is a cord hanging over the door that has always been there, and it says four hundred and nine.' },
      },
    ],
    ladders: [{
      id: `${ABACUS}.yard`, place: ABACUS, name: 'The escorts’ drill yard',
      says: 'A square of beaten earth behind the stables, with a line of straw customers along the wall. Nobody here fights to win. They fight so as to be standing beside the wagon when it is over, and they are quite unpleasantly good at it.',
      rungs: [
        { name: 'Ling, of the last wagon', who: 'He joined in the spring, and holds the staff as if it might be taken off him.', edge: 0.7, right: 'force', tell: 'He has his weight on the back foot, and his eyes on yours. He is already sorry.', wins: '“I knew that you would do that,” he says from the ground. “I just did not know what to do about it.”', loses: 'He is so astonished that he comes over to ask whether you are ill.' },
        { name: 'The Fan twins', who: 'They take turns. They do not tell you when.', edge: 0.85, right: 'guard', tell: 'One of them is yawning. The other is breathing in. They are waiting for you to go for the one who yawns.', wins: 'You had stood quite still, and they have run into each other. It has happened before. They have the bump in the same place.', loses: 'You went for the one who was yawning. Everybody goes for the one who is yawning.' },
        { name: 'Old Peng, who drives', who: 'He has driven for forty years. He has one trick, and it is a whip handle.', edge: 0.95, right: 'patience', tell: 'He puffs already, and has undone his belt. He is hoping that you will be quick about it, one way or the other.', wins: 'After a while he holds up one hand, and sits down on the shaft of a wagon. “You let a man get his breath,” he says. “That is a dirty way to fight.”', loses: 'You hurried. Something taps you on the ear, not hard. “They are always in a hurry,” says Old Peng.' },
        { name: 'Second Captain Wei', who: 'She reads the bills of lading for pleasure, and fights like that.', edge: 1.1, right: 'speed', tell: 'She has settled into her stance, and corrects it by a finger’s breadth, and looks down to see whether that is better.', wins: 'You were there before she had finished being right. She writes down the time.', loses: 'She had finished being right. There is nothing whatever to be done against her once she has.' },
        { name: 'Captain Sheng', who: 'She has drawn on somebody four times. She has not drawn on you.', edge: 1.25, right: 'patience', tell: 'She walks round you, slowly, and stops wherever the sun is in your eyes. She has all day. She has said so.', wins: '“There,” says Captain Sheng. “You waited for the wagon. Most of them wait for me.” She holds out her hand, and it is a real handshake, and quite a painful one.', loses: 'You went to meet her. When you turn round she is leaning on the wagon that you were guarding, eating a pear.', gives: { body: true } },
      ],
      top: '“Again?” says Captain Sheng. “Good. I have a cold, a bad knee and nothing to prove. Do not let that comfort you.”',
    }],
    lenders: [{
      id: `${ABACUS}.seals`, place: ABACUS, who: 'mu', name: 'The Hall’s word',
      says: '“It is a seal on a string,” says Clerk Mu. “While you wear it the Hall stands behind what you say. So say little. There are nine, and I have never lost one, and the one that I did lose came back by itself, with an apology.”',
      things: [{ id: `${ABACUS}.word`, name: 'The Hall’s seal, on a string', days: 9, says: 'Iron, square, and heavier than it looks. At the customs in the city and at Saltgate they will show you what they show to nobody. Under the arch it will clear a table faster than a wet dog.', back: 'She breathes on it, wipes it, and holds it up to the light. “And did you say much?” You say that you did not. She hangs it with the other eight.' }],
      late: '“It is the tenth day,” says Clerk Mu. She does not hold out her hand. She just waits. It is the way they all learn it here, from an old man at a table by the window.',
    }],
    tasks: [
      {
        id: `${ABACUS}.kang`, title: 'A saddle for the forty-second horse', land: L, sub: 'Contract Clerk Mu', pay: { stones: 12 }, keep: 'a small saddle, under the Hall’s seal', use: { is: 'show', to: 'frostpeak:courtOfTheKangFamily.yi', says: 'Kang Yi breaks the seal and turns the saddle over. “Forty-one horses,” she says. “Who has ordered one for a foal?” Then she counts under her breath, and stops, and goes to the rail. The bay mare has been standing by herself since the autumn. “I had her down as a heavy eater,” says Kang Yi. She signs for it. She does not go to bed at all that night, and is delighted.' }, when: { done: [`${ABACUS}.mule`], hours: [7, 20] },
        asks: ['“Party A, a saddler of the city. Party B, the Kang family, below Frostpeak,” reads Clerk Mu, in two voices. “One saddle, very small. They have forty-one horses, and forty-one saddles. The saddler says that there is a note with it. He says that they will see.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'bundle', marks: [at('weigh', 'It is weighed, and written down. The clerk weighs it again without the note, and writes that down too.'), at('seal', 'Wax, string, wax. She presses with her whole weight, and her feet leave the floor.'), at('sign', '“And here Party C, who walks,” says Clerk Mu. She does the voice. It is not a bad likeness.')] }],
        end: 'It is paid beforehand. The Hall has found that people walk better if they have already been trusted.',
      },
      {
        id: `${ABACUS}.mirrors`, title: 'Nine mirrors, one of them blind', land: L, sub: 'Contract Clerk Mu', pay: { stones: 12 }, keep: 'a case of nine mirrors, one of them blind', use: { is: 'show', to: 'mirageSands:redAwningPeople.cousin', says: 'Cousin Tie opens it in the shade of the awning, and nine suns run over the tents. He counts eight. He turns the ninth over, and over again. “It is quite black,” he says. “We ordered it. Grandmother Where wants it. She says that the others only show her what is behind her.” He tells you what they paid for it. Then he claps his hand over his mouth.' }, when: { done: [`${ABACUS}.kang`], hours: [7, 20] },
        asks: ['A case for the red awnings, far out on the sands. “Nine mirrors,” reads Clerk Mu. “One of them is blind. It says so in the contract, and it says that this is not a fault. I have asked both parties, and both have told me not to be silly.”'],
        parts: [{ is: 'marks', holding: 'crate', marks: marks('straw', 'mirrors', 'cord'), spoilt: { rattled: 'Something in there has said “clink”. You unpack all of it. It was the box. Pack it again, with more straw, and with your ear to the lid.' } }],
        end: 'She ties a feather to the handle. If it is upright when it comes, she says, then so was the bearer.',
      },
      {
        id: `${ABACUS}.booth`, title: 'Forty jars, and a contract with a hole', land: L, sub: 'Contract Clerk Mu', pay: { stones: 12 }, keep: 'the receipt for forty salve jars, with a hole burnt in it', use: { is: 'show', to: 'emberWastes:emberVents.luo', says: '“FORTY?” says Mistress Yan Suhua, and all along the vents the booths fall silent. She holds the receipt up, and looks at you through the hole. “This was burnt here! At my own fire! I had only put it down for a moment!” She has been waiting for her jars since the spring, and the potter for his money, and between them there was a hole. She signs all round the edge of it, in very large characters.' }, when: { done: [`${ABACUS}.mirrors`], hours: [7, 20] },
        asks: ['“Here is one from the Ember Wastes,” says Clerk Mu, and holds it by a corner. A hole has been burnt in the middle, exactly where the number was. “The potter says forty jars, and that he has not been paid. She says that she has never seen a jar. Find out what it said.”'],
        parts: [{ is: 'solve', says: 'What is left says: more than thirty; a load for two mules, and each mule carries two baskets; and no basket was fuller than another. “She cannot have ordered thirty-six,” says Clerk Mu, “for the potter packs by tens, he has only the one size of basket.” Count it out for her: mules, baskets, jars in each, and the sum.', right: ['two', 'four', 'ten', 'forty'], wrong: '“Then one mule would go in circles,” says Clerk Mu, and slides the beads back.', turns: [{ id: 'ten', label: 'Ten jars in a basket' }, { id: 'nine', label: 'Nine jars in a basket' }, { id: 'forty', label: 'Forty jars' }, { id: 'two', label: 'Two mules' }, { id: 'four', label: 'Four baskets' }] }],
        end: 'She writes a new one, and folds the burnt one into it, as evidence. “Take her both,” says Clerk Mu. “And stand a little way off while she reads it.”',
      },
      {
        id: `${ABACUS}.disputes`, title: 'Whose fault is this crate', land: L, sub: 'Xie Wen, clerk of quarrels', again: true, pay: { stones: 6 }, when: { done: [`${ABACUS}.mule`], hours: [8, 18] },
        asks: ['A crate has come in broken. The packer says that it was the driver, the driver says the road, the merchant says both, and all three are standing in the corridor breathing. “They have an hour each,” says Xie Wen. “You could look at the crate. I find that hardly anybody looks at the crate.”'],
        parts: [{ is: 'guess', says: 'Whose fault was it?', tries: 1, wrong: 'Xie Wen looks at the crate, and then at you. He turns it round, so that you can see the other side. “Tomorrow,” he says kindly.', among: [
          { id: 'packer', label: 'The packer’s', tell: 'The straw lies all on top, as clean and dry as if it had been put in last. It had been put in last. Under it the pots stood lip to lip.' },
          { id: 'driver', label: 'The driver’s', tell: 'One corner is stove in from above, in the shape of a heel. It is a good boot, with four nails, and you have just seen three of them go by in the corridor.' },
          { id: 'road', label: 'Nobody’s: it was the road', tell: 'Every nail in it has worked out by the same half a finger, evenly, all round. That takes three days of small stones, and nobody’s hand.' },
          { id: 'merchant', label: 'The merchant’s', tell: 'The break is fresh and white, and the dust lies over all of the crate but there. It was whole when it was set down in his yard.' },
        ] }],
        end: 'It is written down, read out, and paid. The three of them go off to eat together, since they are all going the same way. “They nearly always do,” says Xie Wen. “We might open a kitchen.”',
        later: { ends: [
          'It is written down. The one who has lost asks for a copy, to show to his wife. She had said so.',
          '“I shall appeal!” says the one who has lost. He is told that this is Wan Ping, at the table by the window. He looks through the door, and says that it was only a crate.',
          'They shake hands on it. Xie Wen rules a line under it, and blows on the ink. He is humming.',
        ] },
      },
    ],
  },

  // ---- 59 Zhuo Family Vinegar Court: a jar of one's own from grain to shelf, and vinegar pressed to order
  {
    id: ZHUO,
    people: {
      yao: {
        works: [{ is: 'gift', likes: ['pale_honey', 'wine_yeast', 'steamed_spirit_rice', 'mountain_plum'], says: 'She smells it from a long way off, and then from close by. “East wall,” says Aunt Yao, “and three weeks.” You had thought that one ate it as it was. She has already gone to look for a jar.' }],
        lines: [{ says: 'My husband has explained barley to you. I saw it from the window. I would have come, but I had it explained to me in the spring. Here, take this along. It is for the ears.', when: [{ bond: 'yao', of: 2 }] }],
        asks: [{ id: 'cheeks', ask: 'Tell her how Healer Geng tastes', says: '“With the cheeks?” says Aunt Yao. She takes a spoonful, and holds her nose, and waits. Her cheeks go in. “Stable wall,” she says. Then she looks at the spoon for some time. “Forty years,” she says, “I have been doing it with the wrong end of my face.”', when: [{ knows: TONGUE }] }],
      },
      mai: {
        offers: [`${ZHUO}.jar`],
        lines: [{ says: 'Yours is the four hundred and first. It is a good place, between the one that sulks and my favourite. It has been listening to both of them. I would open it on a dry day.', when: [{ did: `${ZHUO}.jar` }] }],
      },
    },
    things: {
      yard: { works: [{ is: 'bench', craft: 'cuisine', label: 'Use the kitchen by the yard' }] },
    },
    newThings: [{
      id: 'ownJar', by: 'yard', name: 'The four hundred and first jar', use: 'Put your ear to it',
      hidden: { until: [{ did: `${ZHUO}.jar` }] },
      text: [
        { says: ['Your name is on the shoulder of it, in Xiaomai’s chalk. It ticks. It is somewhat faster than the ones on either side, as a young thing’s heart is.'] },
        { says: ['It is summer, and the lid is lifting by itself, a hair, and settling. Xiaomai has put a stone on it. “They all think that they are going somewhere, at that age,” she says.'], when: [{ season: 'summer' }] },
        { says: ['It has gone quiet. You think for a moment that it is dead. Then it ticks, once, low down, like somebody turning over in bed. That is how it should be in the winter, says Xiaomai. That is when it gets its character.'], when: [{ season: 'winter' }] },
      ],
    }],
    changed: [{ id: 'jar401', when: [{ did: `${ZHUO}.jar` }], model: 'goodsJars', by: 'yard' }],
    makers: [],
    tasks: [{
      id: `${ZHUO}.jar`, title: 'The four hundred and first', land: L, sub: 'Zhuo Xiaomai, in the yard', keep: { maple: 'a flask of your own vinegar, from under the maples', stable: 'a flask of your own vinegar, from the stable wall', north: 'a flask of your own vinegar, from the north wall' }, use: {
        maple: { is: 'show', to: `${WHEEL}.shao`, says: 'Auntie Shao puts three drops into the pot without asking you. She stirs. The whole of the second bend turns its head, two riders among them. One comes off. “That is maple,” says Auntie Shao. “You had better leave it here. It is dangerous to carry about.”' },
        stable: { is: 'show', to: 'frostpeak:politeToll.cook', says: 'Fan Dou takes out the stopper, and all at once he looks like a man who has come home and found the lamp lit. “There is hay in it,” he says. He browns the bones. He puts it in at the very end. Upstairs at the barrier somebody has stopped in the middle of a sentence. They will not collect any more toll today.' },
        north: { is: 'show', to: 'mirageSands:houseOfUnpouredGlass.cook', says: 'Brother Man pours a little on a white plate, and it is so clear that he has to tilt it to find it. He sets it before the brothers with one dumpling. They contemplate it. Then, one after another, they pick up the dumpling, and dip it, and EAT it. Brother Man goes into the pantry, and shuts the door, and can be heard walking up and down.' },
      }, when: { done: [`${ZHUO}.turn`] },
      asks: ['“There is a gap in the ninth row,” says Xiaomai. “It has been there since my cousin. Do you want it? You would have to do all of it. Grain, mother, wall. And then you must go away and leave it alone. That is the part that nobody can do.”'],
      parts: [
        { is: 'solve', says: 'Zhuo Bing has come out to watch, and says nothing, loudly. The grain is steamed until it forgives the thumb. It has to be as cool as a cheek before the yeast goes in, or the yeast will die. Then water. And the mother last of all, laid on the top, never stirred.', right: ['steam', 'cool', 'yeast', 'water', 'mother'], wrong: '“Hm,” says Zhuo Bing. It is a whole speech. He tips it out for the hens, and they have an excellent afternoon.', turns: [{ id: 'mother', label: 'Lay the mother on the top' }, { id: 'yeast', label: 'Crumble in the yeast' }, { id: 'cool', label: 'Fan it until it is cool' }, { id: 'steam', label: 'Steam the grain' }, { id: 'water', label: 'Pour on the water' }] },
        { is: 'marks', nextDay: true, says: 'Skim it, turn it, and listen.', inOrder: true, marks: [at('skim', 'There is a grey skin on it. It looks dreadful. “That is a good one,” says Xiaomai.'), { id: 'turnLeft' }, { id: 'listen', after: 10, says: 'Nothing. Then a small tick, as if somebody in there had put down a cup.' }] },
        { is: 'choose', nextDay: true, says: 'Now it only wants somewhere to stand. Xiaomai has her chalk ready. Which wall?', options: [
          { id: 'maple', label: 'Under the maples', says: '“Sweet,” she writes on her list. “And proud of it.” A leaf has come down on the lid already.' },
          { id: 'stable', label: 'Against the stable', says: 'The mule on the other side leans on the wall to see who it is. It will be warm all winter there, and never lonely.' },
          { id: 'north', label: 'Along the north wall', says: '“You will have to wait for that,” says Xiaomai, rather respectfully. “That one does not say anything until it is sure.”' },
        ] },
      ],
      end: 'She draws you a flask from it, so that you should know what it was like when it was small.',
    }],
  },

  // ---- 60 The Winter Furs Camp: tracks, hides, warm things lent, what the camp hunts for, and one leopard
  {
    id: FURS,
    people: {
      chai: {
        works: [{ is: 'judge', eye: `${FURS}.tracks`, label: 'Read tracks with him' }, { is: 'borrow', lender: `${FURS}.pegs`, label: 'Ask to borrow warm things' }],
        lines: [{ says: 'You went up there, and she let you see her, and you sat down. Good. I have known men go up with a spear, and come back, and say that there was nothing there. She had been behind them all the way.', when: [{ did: `${FURS}.leopard` }] }],
      },
      hu: { works: [{ is: 'supply', house: `${FURS}.hunt`, label: 'Ask what the camp is hunting for' }] },
    },
    newPeople: [{
      id: 'tan', by: 'chai', name: 'Tanner Jiu', who: 'She scrapes, soaks and stretches. People stand to windward of her.', look: 'washerwoman', hours: [7, 19], works: [{ is: 'order', maker: `${FURS}.hides`, label: 'Have a hide made up' }],
      lines: [
        { says: 'It is the brains that make it soft. Each beast has just enough to do its own hide. People laugh, and then they think about it, and then they put their hats on.' },
        { says: 'You can come round to this side. No? Nobody does. I had a suitor once who did. He had a cold.', when: [{ met: 'tan', days: 2 }] },
      ],
    }],
    newThings: [{
      id: 'highTrack', by: 'lodge', name: 'The track above the camp', use: 'Go up it',
      hidden: { until: [{ lent: `${FURS}.coat` }], hint: 'The track goes up into the wind. You take ten steps, and your ears tell you to go back. Long Chai has a coat on a peg that has been up there before.' },
      offers: [`${FURS}.leopard`],
      text: [{ says: ['The coat knows the way. It is heavier on the side of the wind. High up there is a line of round prints, very even, along the edge of a drop that you would not care to walk along yourself.'] }],
    }, {
      id: 'icefall', by: 'lodge', name: 'The stream that stopped', use: 'Try it with one foot',
      hidden: { until: [{ lent: `${FURS}.irons` }], hint: 'Behind the big tent a stream comes down over a step in the rock. That is to say, it was coming down. It stopped in the middle of it. It is as smooth as a plate, and as high as a house, and something is stuck in it near the top.' },
      offers: [`${FURS}.icefall`],
      text: [
        { says: ['The eight teeth take hold. It creaks. You are standing on a stream, on the front of it, like a fly on a window. One can hear it going about its business on the inside.'] },
        { says: ['There are steps in it, a line of small white stars, going up. Hu Daniang’s bucket hangs on a peg at the bottom, for anybody who wants water. She has written “MINE” on it, and has not said a word about it.'], when: [{ did: `${FURS}.icefall` }] },
      ],
    }],
    changed: [{ id: 'fallBucket', when: [{ did: `${FURS}.icefall` }], model: 'washHooks', by: 'icefall' }, { id: 'leopardRind', when: [{ did: `${FURS}.leopard` }], model: 'secretStone', by: 'highTrack' }],
    eyes: [{
      id: `${FURS}.tracks`, place: FURS, name: 'Who went by here', skill: 'beastTaming',
      says: 'Long Chai keeps a tray of wet sand by the door. In the morning he goes out, looks at what is on the ground, comes back, and does it in the sand with his fingers, so that it can be talked about in the warm. “Who was it?” he says.',
      answers: [{ id: 'hare', label: 'A hare' }, { id: 'marten', label: 'A marten' }, { id: 'wolf', label: 'A wolf' }, { id: 'dog', label: 'One of Kuo’s dogs' }, { id: 'leopard', label: 'The snow leopard' }],
      lots: [
        { id: 'hop', right: 'hare', says: 'Two long marks side by side, and behind them two small round ones, one after the other. Then nothing for the length of a man. Then the same again.', why: 'The big ones are the hind feet, and they land in front. It was going the other way from the way you thought.' },
        { id: 'log', right: 'marten', says: 'Small prints in pairs, slantwise, up to a tree. They do not come down again. On the next tree but one, at the foot, there they are.', why: 'He went across by the branches. A hare would have had to ask.' },
        { id: 'line', right: 'wolf', says: 'One line of prints, as straight as a string, each exactly in front of the other. You would say that it had only the one leg. But the edges are doubled.', why: 'There were four of them, and each trod in the steps of the first.' },
        { id: 'soup', right: 'dog', says: 'Large prints with claws, in a wide wandering loop, to a post, round it, back, to another post. In the middle of it he has sat down.', why: 'A wolf has somewhere to be. That is Soup.' },
        { id: 'round', right: 'leopard', says: 'Round prints as broad as your hand, and no claws. Between them there is a light brushing, as if somebody had come behind with a broom.', why: 'No claws, so a cat. And that is the tail. She wears it low when she is thinking.' },
        { id: 'gnaw', right: 'hare', says: 'No prints, it has blown. But the willow shoots are bitten off, slantwise and clean, at the height of your knee, and the snow is only as high as your ankle.', why: 'She stood up for it. A clean slant is a hare. Goats tear.' },
        { id: 'egg', right: 'marten', says: 'An eggshell, quite whole, but for one neat hole at the end. It has been set down on a flat stone like a cup.', why: 'He drinks them. He is the only one up here with table manners.' },
        { id: 'sat', right: 'leopard', says: 'A hollow in the snow on a ledge, longer than a man, with a view of the camp. The snow in it has melted and frozen again. Whoever it was had lain there half of the night.', why: 'She likes to watch us eat. I have told Hu Daniang, and she has moved the lamp, so that it is not in her eyes.' },
        { id: 'scat', right: 'wolf', says: 'A dropping on a stone, in the very middle of the track, where nobody could miss it. It is all hair and splinters of bone.', why: 'That is not a dropping, that is a letter. It says “ours”.' },
        { id: 'limp', right: 'dog', says: 'Claws, broad, one hind foot only lightly set down. Every few steps there is a drop of broth.', why: 'That is Soup’s mother. She has stolen the bone out of the pot again, and it was hot.' },
      ],
      ranks: ['Looks down', 'Reads the ground', 'Can be sent out alone'],
      gives: [undefined, { skill: 'beastTaming' }, { item: 'boar_tusk' }],
    }],
    makers: [{
      id: `${FURS}.hides`, place: FURS, who: 'tan', name: 'Tanner Jiu’s frames',
      says: '“Raw comes in on the left, and goes out on the right as something that you can bend,” says Tanner Jiu. “In between you do not want to look. It takes as long as it takes. I have had people ask me to hurry a hide. I ask them how long they would like to be when they are wet.”',
      makes: [
        { what: 'beast_hide_robe', n: 1, uses: [['wolf_pelt', 6], ['rabbit_fur', 4], ['beeswax', 2]], hours: 24 },
        { what: 'furn_rug', n: 1, uses: [['wolf_pelt', 12], ['rabbit_fur', 12], ['spirit_thread', 1]], hours: 24 },
        { what: 'furn_cushion', n: 1, uses: [['rabbit_fur', 8], ['wolf_pelt', 1]], hours: 10 },
        { what: 'iron_knuckles', n: 1, uses: [['wolf_pelt', 1], ['iron_ore', 3]], hours: 12, bond: 1 },
      ],
      done: 'She holds it out to you at arm’s length, for your sake, not for hers. It is as soft as an ear, and it smells of smoke, and of nothing else at all. She is prouder of the second thing.',
    }],
    supplies: [{
      id: `${FURS}.hunt`, place: FURS, name: 'What the camp is hunting for',
      says: 'By the hearth there is a board with pegs, and on each peg hangs what somebody needs: a mitten with no thumb, an empty pot, a very small boot. Whoever is going out takes one down. Nobody asks who took it. They look at who comes back.',
      wants: [
        { goods: [['wolf_pelt', 6]], says: 'Six wolf pelts, for the new sledge. It is the grey pack from the east side, they have been at the dogs.' },
        { goods: [['rabbit_fur', 15]], says: 'Fifteen rabbit skins. There is a boot here that would fit your thumb, and it needs a brother and a lining.' },
        { goods: [['beast_meat', 12]], says: 'Meat, twelve cuts. Hu Daniang says that a pot with sixty round it is not a pot, it is an argument.' },
        { goods: [['boar_tusk', 2]], says: 'Two tusks, for sledge pins. Wood splits, and iron sticks to the fingers.' },
      ],
      ranks: ['Has taken a peg', 'Has a peg', 'Has the peg by the hearth'],
      thanks: ['Hu Daniang hangs the peg back up, empty, and pushes a bowl over to you. She has not said anything, but it is the bowl with the lid.', 'There is a peg on the board now that is not for wanting. Your name is burnt into it. You may hang your coat there, and nobody will wear it to feed the dogs.', 'They shift up. The place that they have made is by the chimney stones, where the wall is warm right through. “That was my husband’s,” says Hu Daniang. “He would have liked you. He would not have said so.”'],
    }],
    lenders: [{
      id: `${FURS}.pegs`, place: FURS, who: 'chai', name: 'Long Chai’s pegs',
      says: '“I do not sell it,” says Long Chai. “If I sold it I should be cold. You can have it as far as the top, and back.” There are two pegs by the door of his tent. On one is a coat, and under the other stands a pair of iron teeth for the boots.',
      things: [
        { id: `${FURS}.coat`, name: 'Long Chai’s other coat', days: 6, says: 'It is made of four different animals, and they have learned to get on. With the hood up you can hear your own heart, and the wind has to ask to be let in. With that on, one could go up the high track.', back: '“You have been up,” he says. He has smelled the collar. He hangs it on the peg with the hood to the wall, so that it can rest.' },
        { id: `${FURS}.irons`, name: 'A pair of ice irons', days: 6, says: 'Four teeth to a foot, and a strap. They are said to have come from the bottom of the ice in Frostpeak, and before that from somebody who had been careless. Do not wear them in the tent. Look at the floor.', back: 'He counts the teeth. Eight. “You would be surprised,” says Long Chai.' },
      ],
      late: '“I have been out in my shirt,” says Long Chai. “I did not say anything about it to anybody. I am mentioning it now.”',
    }],
    tasks: [{
      id: `${FURS}.icefall`, title: 'The bucket in the ice', land: L, sub: 'Behind the big tent', gives: { body: true }, when: { hours: [6, 17] },
      asks: ['The thing in the ice is a bucket. It is Hu Daniang’s good one. It went over in the autumn, when somebody let go of the rope, and got halfway down, and then it froze. All winter nobody has told her. They all go past the big tent on the other side.'],
      parts: [
        { is: 'marks', inOrder: true, holding: 'pickHammer', marks: [
          at('foot', 'You kick, and it holds. You kick with the other one, and it holds. Now you have no foot left to stand on the ground with.'),
          at('bulge', 'Here it leans out. You lie against it with your cheek. Something goes by inside, close to your ear. It is a leaf, in a great hurry.', 6),
          at('bucket', 'There it is, up to its handle. You chip round it as one eats round a stone. It comes out with a sigh, and it is full.', 8),
        ], spoilt: { slid: 'You leaned back to look how far it was. It was as far as you had come. You are at the bottom, and so are three hunters, who had only happened to be passing.' } },
        { is: 'choose', says: 'You have climbed down with it. The three hunters are standing in a row, with their hats in their hands. They look at the bucket, and at you, and at the big tent.', options: [
          { id: 'found', label: '“I found it”', says: '“Found it,” says Hu Daniang. She looks past you, at the three. “In the stream,” you say. “In the stream,” says Hu Daniang. That evening the three of them get the thin end of the soup. They are radiant.' },
          { id: 'hang', label: 'Hang it up where it always hung', says: 'It hangs there at supper time as if nothing had been the matter. She fills it, and empties it, and stops. “It is clean,” she says to the whole tent. Nobody has ever eaten so quietly.' },
          { id: 'they', label: '“They have fetched it for you”', says: 'The three of them open their mouths. Hu Daniang looks at their knees, which are dry. “Have they,” she says. For the rest of the week they carry her water, all three, without having been asked, and are given the crust.' },
        ] },
      ],
      end: 'Long Chai has watched it from his tent the whole time. “That was Kuo,” he says. “With the rope. I was to tell nobody.” He looks at the irons on your feet. “They have never been up anything so tall as that,” he says, and he is quite proud of them.',
    }, {
      id: `${FURS}.leopard`, title: 'The one with the torn ear', land: L, sub: 'The high track', keep: 'three pale hairs, long and soft', use: { is: 'show', to: `${FURS}.kuo`, says: 'Kuo holds the hairs out to the dogs, one after another. Ten of them go under the bench. Soup smells for a long time. Then he lies down on his back with all four feet in the air, very slowly and correctly. “He has manners,” says Kuo, moved. “I had not known that he had manners.”' }, when: { done: [`${FURS}.snare`], hours: [6, 17] },
      asks: ['There is a line of round prints along the ridge, and now and then a place where she has sat and looked back. She is not running away. She is seeing how far you will come.'],
      parts: [
        { is: 'marks', says: 'Follow her, and be polite about it.', inOrder: true, marks: [
          at('ridge', 'Here she has walked on the very edge. You walk a little further in. That is quite all right, the prints seem to say.'),
          at('ledge', 'A ledge with a hollow in it, still warm. There is one goat’s hoof, very tidy. You can see the smoke of the camp from here, and hear somebody shouting at Soup.'),
          at('turn', 'The prints go round a rock. You go round the rock. There are your own footprints, and hers on top of them.'),
        ], spoilt: { ran: 'You ran. There is not a print to be seen anywhere, not even the ones that were there before. Go back to the ridge, and begin again like somebody with time.' } },
        { is: 'choose', says: 'She is sitting ten steps behind you, with one torn ear. She has had you there for a good while. What do you do?', options: [
          { id: 'sit', label: 'Sit down', says: 'You sit. After a time she lies down. She puts her tail over her nose. You look at the mountains, both of you, as people do who are waiting for the same ferry.' },
          { id: 'food', label: 'Eat your lunch, and leave some', says: 'You eat, and she watches every bite with the greatest interest. You leave the rind on a stone. When you look back from the bend the stone is quite clean, and so is she.' },
          { id: 'bow', label: 'Bow', says: 'You bow. She blinks, once, slowly. It is a good deal more than she has ever done for Long Chai, and you decide not to tell him.' },
        ] },
      ],
      end: 'Going down you find three long pale hairs on the shoulder of the coat, on the side where nobody was.',
    }],
  },

  // ---- 61 Arrow Orchard: how long one can go on hitting, arrows made of these trees, and the arrow that was not shot
  {
    id: ARROW,
    people: {
      ge: {
        offers: [`${ARROW}.first`],
        works: [{ is: 'order', maker: `${ARROW}.fletching`, label: 'Have arrows made', when: [{ did: `${ARROW}.bank` }] }],
        lines: [
          { says: 'You have got to the leaf, and gone on. I heard ten. I did not breathe at the last one, so as not to be in your way. That is as far as I ever got myself, with eyes.', when: [{ course: `${ARROW}.run`, tier: 3 }] },
          { says: 'It has taken. I put my hand on it this morning, and it is warm on the south side. A thousand years late. That is nothing, for a tree.', when: [{ did: `${ARROW}.first` }] },
        ],
      },
    },
    newThings: [
      { id: 'butts', by: 'ge', name: 'Ten marks between the trees', use: 'Shoot until you miss', offers: [`${ARROW}.run`], text: [
        { says: ['Straw, a pot, a ribbon, a shoe, and so on, each further off than the last and each a little more behind something. The tenth is a bell no larger than a walnut. It has rust on it, and three bright spots.'] },
        { says: ['There is a fourth bright spot on the little bell. Old Ge has hung a bit of red wool beside it, so that he can find it in the wind.'], when: [{ course: `${ARROW}.run`, tier: 3 }] },
      ], works: [{ is: 'records', courses: [`${ARROW}.run`], label: 'Read the tally on the post' }] },
      { id: 'last', by: 'oldest', name: 'The tree behind the bank', use: 'Look at the root', text: [
        { says: ['It stands by itself on the wrong side, where nobody was shooting. It never grew as the others did. The bark is split, and inside it one can see the shaft still, grey, and quite straight.'] },
        { says: ['The old shaft has been let in to the ground again, a hand further to the south, and there are two leaves on it. They are red, and very small, and somebody has put a stone on each side, against carts.'], when: [{ did: `${ARROW}.first` }] },
      ] },
    ],
    changed: [{ id: 'lateTree', when: [{ did: `${ARROW}.first` }], model: 'upperTreeGarden', by: 'last' }],
    makers: [{
      id: `${ARROW}.fletching`, place: ARROW, who: 'ge', name: 'Old Ge’s bench',
      says: '“I take what comes down by itself,” says Old Ge. “In a good year that is two branches. The rest of the wood you bring me. And no more than will go in one quiver. They have been arrows here already, and it did not agree with them.”',
      makes: [
        { what: 'bamboo_arrow', n: 6, uses: [['thin_cane', 4], ['goose_feather', 2]], hours: 4 },
        { what: 'ironwood_arrow', n: 4, uses: [['ironwood', 1], ['iron_ore', 1], ['goose_feather', 2]], hours: 10 },
        { what: 'ember_arrow', n: 1, uses: [['ironwood', 1], ['iron_ore', 1]], hours: 24, bond: 2 },
        { what: 'bamboo_shortbow', n: 1, uses: [['purple_bamboo', 2], ['spirit_thread', 1]], hours: 24, bond: 2 },
      ],
      done: 'He rolls each of them along the table with one finger, with his ear beside it. One he puts back. The others he gives you, feathers first.',
    }],
    tasks: [
      {
        id: `${ARROW}.run`, title: 'Until you miss', land: L, sub: 'Old Ge’s ten marks', again: true, when: { done: [`${ARROW}.shoot`], hours: [7, 19] },
        asks: ['“Three marks is a lesson,” says Old Ge. “Ten is a conversation. You go on until you miss, and then you stop, and you do not say that it was the wind. We all know the wind. It was here before you came.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'bow', marks: marks('straw', 'pot', 'ribbon', 'shoe', 'gourd', 'fork', 'coin', 'reed', 'leaf', 'bell'), spoilt: { missed: 'It goes by. You hear it go on for a while, on its own account. “Well,” says Old Ge, “that is one more tree.”' } }],
        course: { by: 'marks', hand: 'aim', tiers: [{ name: 'A quiver’s worth', marks: 4 }, { name: 'A steady hand', marks: 7 }, { name: 'The bell', marks: 10, gives: { item: 'ironwood_arrow' } }] },
      },
      {
        id: `${ARROW}.first`, title: 'The arrow that was not shot', land: L, sub: 'Old Ge', when: { done: [`${ARROW}.volley`] },
        asks: ['“There is one thing that I never understood,” says Old Ge. “There were four hundred of them. You heard four hundred strings, and then one. And there is one arrow behind the bank that was put down and not shot. So who shot the last? I cannot see to look any more. But I have thought where I would.”'],
        parts: [
          { is: 'marks', says: 'Look where the feet were.', marks: [
            at('hollow', 'At the end of the row there is one pair of hollows set apart from the others, turned the other way. Whoever stood there had their back to the enemy.'),
            at('small', 'The hollows are small. They would fit Rivet, or a girl of twelve. Beside them there is a round dent, worn deep: a drum has stood there, or a bucket.'),
            at('shaft', 'You scrape the split bark of the lonely tree. Below the thread there is a mark cut in the shaft, a child’s drawing of a cup.'),
          ] },
          { is: 'choose', says: '“The water carrier,” says Old Ge after a while. “They gave her the last one to hold. So that there should be one.” He turns his face to the tree. “And she never had to.” What becomes of it?', options: [
            { id: 'leave', label: 'Leave it as she left it', says: '“Yes,” he says. “She put it down there. She will have had her reasons.” He only clears the grass away, so that it can have some light, and moves one stone.' },
            { id: 'plant', label: 'Set it right, so that it can grow', says: 'It takes the two of you all afternoon, on your knees, to free it from its own bark. He holds it upright with one hand while you fill in the earth. He has shut his eyes, although he need not.' },
          ] },
          { is: 'marks', nextDay: true, says: 'Bring it some water.', holding: 'bucket', inOrder: true, marks: [{ id: 'fill' }, at('pour', 'It goes in at once. Beside the root there is a thing like a green nail.')] },
        ],
        end: '“Then it was the general’s,” says Old Ge. “The string that comes at the very end. He shot his own, into the air, and then he cleared his throat. I should have, too.”',
      },
    ],
  },

  // ---- 62 The Red Organ: ribbons at the mouths, where the air goes, and the ox pipe understood
  {
    id: ORGAN,
    things: {
      ox: { works: [{ is: 'dwell', ground: `${ORGAN}.ox`, label: 'Sit in the note' }] },
      pipes: { offers: [`${ORGAN}.smoke`] },
    },
    newThings: [
      { id: 'ribbons', by: 'pipes', name: 'Strips of red cloth at the mouths', use: 'Watch them', hidden: { until: [{ did: `${ORGAN}.smoke` }] }, text: [
        { says: ['You tied one before each of the mouths. Those that breathe out lift. Those that breathe in lie flat against the rock, like the ears of a cat. You can read the whole chord from down here with your fingers in your ears.'] },
        { says: ['When the wind is right they go up one after another, from the ox to the smallest, and down again, and the swifts sit in a row above and follow it with their heads.'], when: [{ did: `${ORGAN}.chord` }] },
      ] },
      { id: 'throat', by: 'ox', name: 'A cleft behind the largest pipe', use: 'Go in sideways', hidden: { until: [{ depth: `${ORGAN}.ox`, of: 2 }], hint: 'Behind the ox the rock hums differently. There may be room there. You would have to know the note rather better.' }, seat: 'All forty of them come together here, before they are notes. It is only breath.', text: [
        { says: ['One hollow, about as large as a barn, and every pipe in the cliff opens into the roof of it. The wind comes in here whole, and goes out in forty pieces.', 'On the floor stands a stool with three legs. On the stool there is a swift’s feather, laid across, as one leaves a pen.'] },
        { says: ['You hum, not loudly. It goes round the roof, and into all the pipes, and a moment later the whole cliff says it back to the plain, very low. Far off on the road a cart has stopped.'], when: [{ depth: `${ORGAN}.ox`, of: 3 }] },
      ] },
    ],
    changed: [
      { id: 'pipeRibbons', when: [{ did: `${ORGAN}.smoke` }], model: 'racePennantRed', by: 'pipes' },
      { id: 'plugsOnGround', when: [{ did: `${ORGAN}.plugs` }], model: 'organPlug', by: 'pipes' },
    ],
    grounds: [{
      id: `${ORGAN}.ox`, place: ORGAN, name: 'The ox', dao: 'wind', kind: 'sense',
      says: 'It is the deepest of the forty. One does not hear it so much as stop hearing everything else. Sitting inside you notice after a while that it is not one note. It is a great many, holding on to each other.',
      depths: [
        { name: 'The note', minutes: 4, hint: 'It asks for nothing but that you should sit still in it.', says: 'It comes in at the soles of your feet and goes out at the top of your head, and does not mind what is in between. For a while neither do you.' },
        { name: 'The breath under the note', minutes: 8, when: [{ did: `${ORGAN}.smoke` }], hint: 'You hear that it breathes, and cannot tell in which direction. A little smoke would show it.', says: 'Now that you know which mouths breathe in you can hear them do it: a small dry sound before each note, like somebody about to speak. The music is in that. The note is only what comes of it.' },
        { name: 'The rest', minutes: 12, when: [{ realm: 2 }, { did: `${ORGAN}.chord` }], hint: 'There is a silence in it that you cannot get hold of. Come back stronger, and after you have heard the chord.', says: 'Between one gust and the next there is nothing. You had always waited for it to be over. This time you go in. It is large, and quite clean, and has the shape of the whole cliff.' },
        { name: 'Your own', minutes: 20, when: [{ realm: 4 }, { did: `${ORGAN}.swifts` }], hint: 'It has one more thing to say, and only to somebody of a higher realm who knows what the nine scratches are for.', says: 'You breathe out, and the ox takes it up. It is not louder than the others. But a swift, going by, turns its head and looks into the pipe to see who is there.' },
      ],
    }],
    tasks: [{
      id: `${ORGAN}.smoke`, title: 'Where the wind goes in', land: L, when: { done: [`${ORGAN}.plugs`], hours: [6, 20] },
      asks: ['Forty mouths, and a sound comes out of all of them. But what comes out has to have gone in somewhere. A handful of damp grass, a spark, and the cliff will tell you itself.'],
      parts: [
        { is: 'marks', says: 'Hold the smoke up to them, one after another.', holding: 'taper', inOrder: true, marks: [
          at('ox', 'The ox blows the smoke straight into your face. So that one breathes out.'),
          at('goose', 'At the goose it leans in, and is gone, like a noodle. That one breathes in.'),
          at('small', 'At the small ones it cannot decide. In, out, in. They are the ones that whistle.'),
          at('high', 'High on the left there is a mouth that makes no sound at all. The smoke goes in there as if it were being called.'),
        ], spoilt: { out: 'It has blown out. A swift sneezes. Begin again at the ox, and keep your back to the wind.' } },
        { is: 'solve', says: 'You have a bundle of red strips, and tie them up in the order in which the wind goes: in at the silent one and at the goose, through the small ones, and out at the ox.', right: ['high', 'goose', 'small', 'ox'], wrong: 'One of the strips stands out the wrong way, and points at you.', turns: [{ id: 'ox', label: 'The ox' }, { id: 'small', label: 'The small ones' }, { id: 'goose', label: 'The goose' }, { id: 'high', label: 'The silent one' }] },
      ],
      end: 'They go up and lie down, up and down, all along the cliff. It is one breath. You find that you have been breathing with it for some time.',
    }],
  },

  // ---- 63 The Honest Thieves: whose it was, who gets what, and a trial that is none
  {
    id: THIEVES,
    people: {
      elder: {
        offers: [`${THIEVES}.back`, `${THIEVES}.trial`, `${THIEVES}.bench`],
        lines: [
          { says: 'He wore a hat, that old man from the Abacus. He thought that we would not know him. He asked if he might sit on the stool. I have never seen anybody enjoy being accused so much.', when: [{ did: `${THIEVES}.trial` }] },
        ],
      },
      cook: {
        offers: [`${THIEVES}.sacks`],
        lines: [{ says: 'People say that I feed three villages. I wish that they would not. It is three doors. But the blue one has a cousin with a can, and the low one has a yard, and I do not ask any more where the green one’s dog goes with it. So it is three doors, and I cook for more.', when: [{ did: `${THIEVES}.sacks` }] }],
        asks: [{ id: 'villages', ask: 'Is it three villages, or three doors?', says: '“Doors!” says the cook. “Three doors, in Saltgate. It was my nephew who said villages. He was asked what we do, and he wanted it to sound like something. I have three pots. How would I feed a village with a pot? I am a cook, I am not a miracle.”', when: [{ did: `${THIEVES}.pots` }] }],
      },
      younger: { lines: [{ says: 'I spoke for us. I had a knife in my boot, and a speech. I left out the knife, and most of the speech. He wrote down what was left. It looked quite well, on paper.', when: [{ did: `${THIEVES}.trial` }] }] },
    },
    things: {
      court: { text: [
        { says: ['The bell without a clapper has been polished. Beside it lies a paper with the seal of the Iron Abacus on it: “Heard. Half a year, on their word. They are to keep a list.”', 'They have kept a list. It is headed “What we took, and whether we were right”. In the second column there are a great many question marks, in two hands.'], when: [{ chose: `${THIEVES}.trial`, as: 'word' }] },
        { says: ['Over the rock hangs a sign now: “Escort, by the hour. We know all the robbers.” Under it in smaller writing: “There are fewer than there were.”'], when: [{ chose: `${THIEVES}.trial`, as: 'work' }] },
        { says: ['The list of people to apologise to has only the one page left. Beside each name there is a tick, and what was given back, and in one case what was said, which was “No, keep the hat”.'], when: [{ chose: `${THIEVES}.trial`, as: 'return' }] },
      ] },
    },
    newPeople: [{
      id: 'collector', by: 'cook', name: 'The new man for the onions', who: 'He used to collect. Now he counts bowls, and they come out.', look: 'scholar', hours: [6, 21], seen: [{ chose: `${THIEVES}.bench`, as: 'stay' }], lines: [
        { says: 'Fifteen bowls, fifteen people. Nobody owes anybody. I go over it in the evening, for the pleasure of it.' },
        { says: 'I have asked the cook what it all costs. He says that he has never dared to look. I have looked. We can do four doors.', when: [{ met: 'collector', days: 3 }] },
      ],
    }],
    changed: [
      { id: 'abacusPaper', when: [{ did: `${THIEVES}.trial` }], model: 'framedLetter', by: 'court' },
      { id: 'sharedSacks', when: [{ did: `${THIEVES}.sacks` }], model: 'goodsCartSacks', by: 'cook' },
    ],
    tasks: [
      {
        id: `${THIEVES}.bench`, title: 'The court is sitting', land: L, sub: 'Hei Lian, who keeps the court', gives: { karma: 1 }, when: { realm: 3, done: [`${THIEVES}.trial`], hours: [8, 20] },
        asks: ['Down in the gully stands a thin man with a satchel, alone, and calls up that he has come about a page. It is missing from his master’s book. “That is Red Ledger’s collector,” says Hei Mei, and has got two knives in her hand, and an onion in neither. Hei Lian puts on the wig. “Then he shall have it,” she says. “After the hearing.” They all look at you. It is your turn to be the bench.'],
        parts: [
          { is: 'choose', says: 'He sits on the stool, with his satchel on his knees. He has very clean hands. “I only collect,” he says. “I have never written a line of it.” What does the court want to know?', options: [
            { id: 'read', label: 'Have him read the page aloud', says: 'He has a good voice for it. “Salt, six carts. Would not pay. Can.” At “Widow, two goats” he slows down. “Goat returned,” he reads. “Error.” He turns the page over, in case there should be something more. “I took that goat back,” he says. “She gave me milk.”' },
            { id: 'name', label: 'Ask whether he is in the book himself', says: 'He laughs. Then he stops. He opens the satchel. He looks under his own letter for a long time, and nobody in the gully makes any noise. “Collector, one,” he reads. “Can be replaced.” He reads it as one reads a price.' },
            { id: 'soup', label: 'Ask when he last ate', says: '“That is not evidence,” says the collector. The cook has already put a bowl on the rock. There is a silence with a spoon in it. “It was yesterday,” he says. “No. It was not yesterday.”' },
          ] },
          { is: 'choose', says: '“If I go back without it he will send three,” says the collector. “If I go back with it he will send me to you again. I should only like to know which.” The sisters have turned round to you, both of them. For once they have no opinion.', options: [
            { id: 'copy', label: 'He gets a copy, with one thing put right', says: 'Hei Lian writes it out, blot and all. Under “Honest Thieves” there is now a line that says: “Paid. Could not. Error.” He reads it through. He could say something. He blows on it until it is dry, and puts it away.' },
            { id: 'stay', label: 'He need not go back at all', says: 'He sits there with the bowl in his lap. “I can do sums,” he says at last. “I have never been anywhere where they came out.” Hei Mei puts one of the knives in front of him, and then an onion. It is how one is asked here.' },
            { id: 'gate', label: 'He goes back, by way of the Iron Abacus', says: 'You tell him whom to ask for: an old man who may be wearing a straw hat. “And what do I say?” says the collector. “What you have just read to us,” you say. He goes off up the hill the other way. He holds the satchel in front of him, like something that is alive.' },
          ] },
        ],
        end: '“Adjourned,” says Hei Lian, and takes off the wig, and is quite hot under it. “That was nicer than taking his boots,” says her sister. “His boots were no good,” says Hei Lian.',
      }, {
        id: `${THIEVES}.back`, title: 'It turned out that he was poor', land: L, sub: 'Hei Lian, who keeps the court', again: true, when: { done: [`${THIEVES}.court`], hours: [19, 5] },
        asks: ['On the rock lies a bundle with a label: “Taken by mistake”. “The book said that he was rich,” says Hei Lian, “and the book was a year old. So it has to go back.” The cart is standing down by the road for the night, with its lamp out. “He must not notice,” she says. “He has been frightened by us once already. One can hardly rob a man and then ask him to be pleased.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'bundle', marks: [
          at('rock', 'You take it off the rock. It is a coat, turned at the collar, and turned again. Nobody looks at anybody.'),
          at('ditch', 'Along the ditch, bent double. It is exactly what they did yesterday, says the younger sister behind you, only that then it was easier to carry.'),
          at('mule', 'The mule is awake. It looks at the bundle, and at you. You put your finger to your lips. It thinks it over.', 6),
          at('cart', 'Under the seat, a little to the left, where one always looks last.', 4),
        ], spoilt: { woke: '“Who is there?” says the carter. “Nobody!” says the younger sister. There is a silence. “Good night, then,” says the carter. You go back to the rock, and wait until he has begun to snore again.' } }],
        end: 'In the morning he finds it. One can see it from up here. He looks under the seat, and scratches his head, and scolds the mule. “Did you put the note in?” asks Hei Lian. There is a note. It says “We regret”. She has forty of them printed.',
        later: { asks: ['There is another bundle on the rock. “Again,” says Hei Lian. “If we go on like this we shall be the poorest robbers in Red Dust. I believe that we are.”'], ends: [
          'In the morning there is a pie on the rock. So he did notice. They convene a court about the pie.',
          'He had not noticed that he had been robbed. So he now has a coat too many, and is a good deal worried about it.',
          'The younger sister takes this one in to him herself, in the end. She stays rather long. She says that they had insisted on tea.',
        ] },
      },
      {
        id: `${THIEVES}.sacks`, title: 'Nine sacks and three doors', land: L, sub: 'The cook', gives: { karma: 1 }, when: { done: [`${THIEVES}.pots`] },
        asks: ['Nine sacks of flour have turned up. Nobody says how. “I do pots,” says the cook. “A pot is easy, it is supper and then it is over. But a sack is a decision. I am not a man for decisions. Go and see what is behind those doors, if you can do it without being thanked.”'],
        parts: [
          { is: 'marks', says: 'Look in at the three, by daylight, as somebody who is only passing.', marks: [
            at('blue', 'The blue door. An old man with four grandchildren, and a ledger of who owes whom an egg. He would share it out to the spoonful, and lie awake.'),
            at('low', 'The low door opens on a yard, and round the yard are seven more. When one of them has bread, the others can smell it.'),
            at('green', 'The green door. A woman, a dog, an oven as large as a cart, and cold. She used to bake for the whole street, before the toll went up.'),
          ] },
          { is: 'choose', says: 'You come back. The cook has lined up the sacks in threes, and put one back, and taken it out again. How are they to go?', options: [
            { id: 'even', label: 'Three to each door', says: 'Nobody can say that it was not fair. The old man has a bad week with his ledger. In the yard they have made it last until the new moon. The woman with the oven has baked hers all at once, and given it away.' },
            { id: 'oven', label: 'All nine to the oven', says: 'The oven is lit for the first time in two years. She does not ask where it comes from. She sells half, for next to nothing, and the other half she burns a little, on purpose, and has to give away. The whole street buys nothing but burnt bread.' },
            { id: 'yard', label: 'All nine to the yard with eight doors', says: 'There is a noise like a wedding. Then there is somebody at every door in Saltgate that you had not thought of, with a bowl, and a cloth over it. You had not known how far eight kitchens can reach.' },
          ] },
        ],
        end: 'The cook asks if they were hungry. You say that they were. He asks if they saw you. You say no. “Good,” he says. He goes off behind the tents to blow his nose.',
      },
      {
        id: `${THIEVES}.trial`, title: 'Tried properly, with a bench', land: L, sub: 'Hei Lian, and Wan Ping in a hat', when: { done: [`${THIEVES}.raid`, `${ABACUS}.lunch`], hours: [7, 20] },
        asks: ['“They would like to try us,” says Hei Lian. “At the Abacus. Fairly.” She says it like somebody who has been asked to dance. “My sister says that it is a trap. I say that it is a compliment. We should want it held here, on our own rock. And you would have to bring him, for he does not know the way. Nobody does. That is the point of us.”'],
        parts: [
          { is: 'marks', says: 'Bring the head arbiter up the gully.', inOrder: true, marks: [
            at('hat', 'Wan Ping is waiting at the milestone in a straw hat. He has practised with it. “I am a melon merchant,” he tells you.'),
            at('pot', 'He stops to look at the pots, and asks the cook what he puts in. It takes a quarter of an hour. The cook has never been asked before by anybody who wrote it down.'),
            at('stool', 'He is offered the bench, and asks for the stool. He sits down on it. “I have often wondered,” he says.'),
          ] },
          { is: 'choose', says: 'By their own list they have robbed sixty-one people, and given back to nineteen. The merchants want irons. Saltgate wants its soup. Wan Ping takes off the hat. “What would you do?” he says.', options: [
            { id: 'word', label: 'Let them go, on their word', says: '“Half a year,” says Wan Ping. “On your word. And you will write down every one, and whether you were right.” The younger sister says that this is worse than irons. He says that he knows.' },
            { id: 'work', label: 'Let them guard what they robbed', says: 'Captain Sheng has to go for a walk when she hears it. But no one has ever known the bends of that road so well. In the first month they lose one crate. It was cheese. They send a receipt.' },
            { id: 'return', label: 'Let them give back what they can', says: 'It takes them until the next moon, on foot. Some of the people do not want it back. One gives them a goat. Hei Lian has to find a heading for that in the list.' },
          ] },
        ],
        end: 'Wan Ping stays for soup. He asks the cook for a receipt. At the bend he turns round and raises the straw hat to all of them. He has forgotten that he is a melon merchant.',
      },
    ],
  },

  // ---- 64 The Dry Aqueduct: water on the fields, and what lies behind the bats
  {
    id: DRY,
    people: {
      pu: {
        works: [{ is: 'borrow', lender: `${DRY}.lamps`, label: 'Ask to borrow a lamp', when: [{ did: `${DRY}.lamp` }] }],
        lines: [{ says: 'So they had a finger’s breadth to every forty paces. A finger’s breadth! And nobody shouted. I have to shout at my own kettle to get it to pour straight.', when: [{ knows: FALL }] }],
      },
      rivet: { lines: [{ says: 'There were boys who worked down there? As old as me? What did they do? Did they get to hold the lamp?', when: [{ did: `${DRY}.under` }] }] },
    },
    newPeople: [{
      id: 'cai', by: 'tank', name: 'Farmer Cai', who: 'She has moved her fence twice since the water came, both times toward it.', look: 'farmer', hours: [5, 20], seen: [{ did: `${DRY}.water` }],
      lines: [
        { says: 'It weeps, that old wall, all along the foot of it, now that there is something in it. The tinker wants to mend it. I have told him that if he comes near it with his trowel I shall bite him.' },
        { says: 'Beans. In Red Dust! I sat in front of them until it was dark. My husband brought me my supper out. Then he sat down as well.', when: [{ met: 'cai', days: 2 }] },
        { says: 'The cranes used to come down as far as the third arch and turn round. A crane will not cross ground that is hollow underneath, my grandmother said. Now you say that there are three rooms down there. I have moved the hens.', when: [{ did: `${DRY}.under` }] },
      ],
      works: [{ is: 'gift', likes: ['spring_silt', 'beast_manure', 'spirit_rice'], says: 'She puts her hand in, up to the wrist, and shuts her eyes. “Oh, that is good,” says Farmer Cai. “That is very good dirt.” Nobody has ever given her anything better, she says, and she has been given a ring.' }],
    }],
    newThings: [
      { id: 'strip', by: 'cai', name: 'A strip of wet red earth', use: 'Look at the furrows', hidden: { until: [{ did: `${DRY}.water` }], hint: 'Along the foot of the arches the ground is as hard as a plate. There are old furrows in it. Somebody once thought it worth while.' }, works: [{ is: 'grow', as: 'strip', crops: ['spiritRice', 'spiritGrass', 'bloodvine'], label: 'The strip by the arches' }], text: [{ says: ['The arches sweat, and the earth below them has gone dark and soft, as far as one can throw a stone. Farmer Cai has a row, the tinkers have a row, and there is a row with a stick in it and no name.'] }] },
      { id: 'lowDoor', by: 'board', name: 'A low door behind the coat hook', use: 'Go in with the long lamp', hidden: { until: [{ did: `${DRY}.lamp` }, { lent: `${DRY}.longLamp` }], hint: 'Behind the coat hook there is a crack in the wall, as straight as a door. The light of a small lamp only gets as far as the hinge.' }, offers: [`${DRY}.under`], text: [
        { says: ['The wick of the long lamp burns low and blue and gives no smoke. Behind the door steps go down, worn in the middle. They are shallow steps. They were made for short legs.'] },
        { says: ['The steps go down to the three rooms. Somebody has stood a small paper boat on the lowest one. It was not there the last time, and Rivet says that he knows nothing about it, before you have asked.'], when: [{ did: `${DRY}.under` }] },
      ] },
      { id: 'tally', by: 'lowDoor', name: 'The wall of hands', use: 'Read it by the long lamp', hidden: { until: [{ did: `${DRY}.under` }] }, text: [
        { says: ['Two hundred hands, in red clay, on the wet wall, from the time when it was wet. Under each is a stroke for every day. Most of them are small. The overseer’s is among them. It is no higher up.', 'Over the last row somebody has written: “It is running. We stood in it up to the knees, all of us, and then it was dinner.”'] },
        { says: ['There are notches along the edge, long and short, and you can read them now. What was owed to each, and what was paid. The long and the short ones come out even, all the way along. You go over it twice, since one hardly believes it.'], when: [{ knows: COUNT }] },
      ] },
    ],
    changed: [
      { id: 'ditchWater', when: [{ did: `${DRY}.water` }], model: 'plantingBed', by: 'cai' },
      { id: 'beanRows', when: [{ did: `${DRY}.water` }], model: 'vegBed', by: 'cai' },
      { id: 'paperBoatStep', when: [{ did: `${DRY}.under` }], model: 'paperBoat', by: 'lowDoor' },
    ],
    topics: [{ id: FALL, place: DRY, name: 'A finger’s breadth to forty paces', says: 'How the old builders ran water over a plain: so gently downhill that nobody noticed, the water least of all.' }],
    lenders: [{
      id: `${DRY}.lamps`, place: DRY, who: 'pu', name: 'Pu’s hook of lamps',
      says: '“These are for selling,” says Pu, “and that one is not. I made it for the bats. It burns so low that they think it is a star, and turn over.” He takes it down, and looks at you, and gives the handle an extra rivet.',
      things: [{ id: `${DRY}.longLamp`, name: 'The lamp that bats do not mind', days: 7, says: 'It has a hood like a widow’s, and holds oil for a whole day. It does not light up much. What it does light up it does very thoroughly.', back: 'Pu smells the wick, and shakes it beside his ear. “You have been past the second break,” he says. “It has got that sound.” He hangs it up again, a little to the left of the others.' }],
      late: '“It is not the lamp,” says Pu. “I can make a lamp. But they have been awake for two nights, the bats, and so has my wife.”',
    }],
    tasks: [{
      id: `${DRY}.under`, title: 'Three rooms below the water', land: L, sub: 'The low door', gives: { topic: FALL }, when: { done: [`${DRY}.lamp`] },
      asks: ['A stair, not much wider than you are, going down under the channel. The air that comes up is cold and dry and has not been breathed for a while. Put your hand on the wall, and do not hurry. Whoever built it had time.'],
      parts: [
        { is: 'marks', says: 'Down, and to the left.', inOrder: true, holding: 'lamp', marks: [
          at('mess', 'A long room with benches. Forty bowls stand in a row, upside down, as one leaves them when one means to come back. The last is quite small.'),
          at('model', 'A round room. On the floor lies the whole of the aqueduct, as long as a man, made of clay: arches, tunnel, tank. Somebody has set a marble in the channel, at the top.'),
          at('hands', 'A wall covered with hands. You hold up your own. Most of them are smaller.'),
        ], spoilt: { fell: 'A stair is missing, and you find out which. Nothing is broken but the dark. Climb back up to the door, and count them this time.' } },
        { is: 'solve', says: 'You let the marble in the clay one go. It stops at once. Four wedges lie beside it, from thick to thin. The board upstairs said it: “Highest at the hill. Then the tunnel, then the tank, and the city lowest, for they are thirsty and will come to meet it.”', right: ['hill', 'tunnel', 'tank', 'city'], wrong: 'The marble rolls as far as the second arch, thinks better of it, and comes back to you.', turns: [{ id: 'tank', label: 'A wedge under the tank' }, { id: 'city', label: 'A wedge under the city end' }, { id: 'hill', label: 'A wedge under the hill end' }, { id: 'tunnel', label: 'A wedge under the tunnel' }] },
      ],
      end: 'It rolls. It goes so slowly that you walk beside it, and it does not stop once. You do it again, and then you do it once more, and that is what you will tell Rivet about.',
    }],
  },

  // ---- 65 Temple of Undelivered Letters: three letters for other lands, a purse, and an old register
  {
    id: LETTERS,
    people: {
      cha: {
        offers: [`${LETTERS}.wool`, `${LETTERS}.dumpling`, `${LETTERS}.post`],
        lines: [{ says: 'Three lands, three letters, and all of them into the right hand. When I was young they gave one a blue cap for that. I have looked. I have only the peak of it. Here.', when: [{ used: `${LETTERS}.wool` }, { used: `${LETTERS}.dumpling` }, { used: `${LETTERS}.post` }] }],
      },
      shou: {
        offers: [`${LETTERS}.purse`, `${LETTERS}.register`],
        lines: [{ says: 'Somebody came and asked for a letter from the year of the frogs, and I went straight to it. Straight to it! I had to go round once more by the ladder, so as not to seem proud.', when: [{ did: `${LETTERS}.register` }] }],
      },
    },
    newThings: [{
      id: 'register', by: 'shou', name: 'The register of the lost', use: 'Turn the pages',
      text: [
        { says: ['One line to each letter: when it came, from which cart, what the outside says. On some pages the ink has run. On some it has been wept on, which is not the same, says Brother Shouxin, it runs in rounds.'] },
        { says: ['The pages of the wet year are in their order again. Beside nineteen of the lines there stands a small new mark: “Gone home.”'], when: [{ did: `${LETTERS}.register` }] },
      ],
    }],
    changed: [{ id: 'courierCap', when: [{ used: `${LETTERS}.wool` }, { used: `${LETTERS}.dumpling` }, { used: `${LETTERS}.post` }], model: 'courierBag', by: 'cha' }],
    tasks: [
      {
        id: `${LETTERS}.wool`, title: 'A letter that smells of sheep', land: L, sub: 'Old Cha, who was a courier', pay: { stones: 5 }, keep: 'a letter for the dye house of the Dou clan', use: { is: 'show', to: 'kunlun:douIronWoolClan.hong', says: 'Dou Hong wipes her hands, and it is no use, there is a red thumb on it at once. “That is from my brother-in-law,” she says. “He went down to sell a ram nine years ago.” She reads. “He has sold it,” says Dou Hong. She reads on, and sits down on the edge of the vat. “He says that he was ashamed of the price.” That evening somebody hangs a lamp out on the lower road, on the side from which one comes home.' }, when: { hours: [6, 20] },
        asks: ['“Smell that,” says Old Cha. It is a letter, folded small, and it has been to a great many places. The name has worn off. “Every postmaster from here to the coast has written ‘not known here’ on it. They might have smelled it.”'],
        parts: [
          { is: 'solve', says: 'He lays it under the lamp, and tells you to begin with the oldest stamp and follow it: the ink of the first is brown, of the next grey, then blue, and the last is still black.', right: ['brown', 'grey', 'blue', 'black'], wrong: '“Then it would have gone home before it set out,” says Old Cha. “I have known those, too.”', turns: [{ id: 'blue', label: 'Blue: the coast. “Not known here”' }, { id: 'black', label: 'Black: the city. “Try the temple”' }, { id: 'brown', label: 'Brown: a mountain, and a ram’s head' }, { id: 'grey', label: 'Grey: Saltgate. “Not known here”' }] },
        ],
        end: '“Kunlun,” says Old Cha. “It never got to anybody, so they sent it on, and nobody thought of sending it back. A ram’s head: that is the Dou. You need not hurry. It has forgotten how.”',
      },
      {
        id: `${LETTERS}.dumpling`, title: 'To the one who cooks', land: L, sub: 'Old Cha, who was a courier', pay: { stones: 5 }, keep: 'a letter “to the one who cooks”', use: { is: 'show', to: 'mirageSands:houseOfUnpouredGlass.cook', says: '“To the one who cooks,” reads Brother Man. He looks behind him. There is nobody there. “It is from a pilgrim,” he says. “He was here for one night. He says that he does not remember anything about the windows, he is sorry. But there was a dumpling, with ginger. He has been trying to make it for four years.” He reads it once more. Then he gets a brush, and begins: “You are using too much water.”' }, when: { done: [`${LETTERS}.wool`], hours: [6, 20] },
        asks: ['On this one it says only: “To the one who cooks, at the house with the windows, in the sand.” Old Cha has had it on his own shelf. “I liked it,” he says. “I ought to have sent it on last year. I used to take it down when it rained.”'],
        parts: [{ is: 'marks', says: 'It has come open. See to it, as the temple does.', marks: [at('notRead', 'You look at the wall while you fold it. One word has got into your eye all the same. It is “ginger”.'), at('wax', 'New wax, and the temple’s stamp: a door, half open.'), at('book', 'Brother Shouxin writes it out of the book. He blows on the line, and wishes it a good journey.')] }],
        end: 'You ask what happens to those who read them. “Nothing,” says Old Cha. “Then they have read it. That is what happens.”',
      },
      {
        id: `${LETTERS}.post`, title: 'Reply to a notice', land: L, sub: 'Old Cha, who was a courier', pay: { stones: 5 }, keep: 'a reply to a very old notice', use: { is: 'show', to: 'blackwindMarsh:dryBoot.guard', says: 'Corporal Lu holds it against the board. It belongs to the topmost notice, which has gone quite white. “Sought: a sensible person, for company, over the winter.” He had written that himself, in his first year. “She says that she would have come,” says Corporal Lu, “but was not sure that she was sensible.” He puts his helmet straight. He asks you, as if about the weather, how long it takes to get to Kilnrow.' }, when: { done: [`${LETTERS}.dumpling`], hours: [6, 20] },
        asks: ['The last of the three is a reply. It says so on the outside. “In reply to yours, on the board, at the end of the marsh.” There is a date to it. “That is six years ago,” says Old Cha. “It went by way of a drowned mule. Somebody has been drying it on a stove, and forgot.”'],
        parts: [{ is: 'choose', says: 'He weighs it in his hand. “It is six years,” says Old Cha. “He may have got married. He may have got over it. One could also let it be. What do you say?”', options: [
          { id: 'take', label: 'It is his, take it to him', says: '“That is the law of the house,” he says, and he is glad of it. “And if he laughs, then he has had a laugh.”' },
          { id: 'ask', label: 'Ask her first whether she still means it', says: 'You write a line to Kilnrow, and the answer comes with the evening cart. “Tell him that I have not become any more sensible.” Old Cha folds the one into the other.' },
          { id: 'warn', label: 'Take it, but say how old it is', says: 'He writes the year on the outside, quite large, and underlines it. “So that he may sit down first,” says Old Cha.' },
        ] }],
        end: 'He ties it up with his own string, the good one. It was the string from his last round. He had been keeping it for something.',
      },
      {
        id: `${LETTERS}.purse`, title: 'There was something in it', land: L, sub: 'Brother Shouxin', gives: { karma: 1 }, when: { done: [`${LETTERS}.address`], hours: [6, 20] },
        asks: ['One of the letters clinks. It has been lying here for three years, and in the dark it has worn through at the corner. A silver hairpin has come out, and half of a line: “…so that you can come home with your head up.” There is no name on it. “The rest we would have to read,” says Brother Shouxin unhappily.'],
        parts: [
          { is: 'choose', says: 'He has turned his back to it. What do you do?', options: [
            { id: 'read', label: 'Read only as far as a name', says: 'You read with your thumb over the lines, and move it down, one at a time. In the fourth there is a name, and you stop. You know nothing else about her now, but that somebody called her “little owl”. You will have to forget that, and cannot.' },
            { id: 'pin', label: 'Leave it shut, and follow the pin', says: 'On the back of the pin there is a maker’s mark, a leaf. That is Mapleford. The silversmith knows it at once. He had made it to be sold again, if need be. “I put the good silver on the inside,” he says.' },
            { id: 'call', label: 'Have it called out by the carts', says: 'For three evenings Brother Quting stands at the gate and says to every cart, “A pin. … For somebody who did not come home.” It is the longest speech that he has made for years. On the third a driver takes off his cap.' },
          ] },
          { is: 'marks', nextDay: true, says: 'She works in Kilnrow, at the clay, and has short hair.', holding: 'letter', inOrder: true, marks: [{ id: 'hall' }, at('kilnrow', 'She looks at the pin, and then she puts up her hand to where it would go. There is not enough there to hold it. “It grows,” she says, and asks when the next cart goes.')] },
        ],
        end: 'Brother Shouxin has wrapped every letter that clinks. There were forty. He had thought that it was the shelves.',
      },
      {
        id: `${LETTERS}.register`, title: 'The year the roof leaked', land: L, sub: 'Brother Shouxin', when: { done: [`${LETTERS}.late`], hours: [6, 20] },
        asks: ['“There was a wet year,” says Brother Shouxin. “My teacher’s teacher took the register apart, to dry it, and then somebody opened the door.” The leaves of that year lie in a box, all anyhow. Nobody has been able to find a letter from it since. There are nineteen people who come and ask. They come each spring.'],
        parts: [
          { is: 'marks', says: 'Lay the leaves out on the floor of the hall.', holding: 'letter', marks: [
            at('snow', 'A leaf with four carts on it, all late. “Snow on the pass,” somebody has written in the margin, and drawn a very small man falling over.'),
            at('frogs', 'A leaf that is all ripples. “Frogs in the pigeonholes. Brother Cook delighted.”'),
            at('dust', 'A leaf with red in the fold. The letters on it are all from the south, about whether the well will last.'),
            at('figs', 'A leaf with a brown ring. Somebody has set down a fig on it. The figs come to Ochre Wells at the end of everything.'),
          ] },
          { is: 'solve', says: 'The year here begins when the pass opens. Put them in their order: snow still on the pass, then rain and frogs, then the dry months, and the figs.', right: ['snow', 'frogs', 'dust', 'figs'], wrong: 'The numbers do not run on. Brother Shouxin says nothing. He takes hold of the ladder.', turns: [{ id: 'figs', label: 'The leaf with the brown ring' }, { id: 'dust', label: 'The leaf with red in the fold' }, { id: 'snow', label: 'The leaf with the falling man' }, { id: 'frogs', label: 'The leaf that is all ripples' }] },
        ],
        end: 'He goes along the shelves with the first leaf in his hand, slowly, then faster. By the evening there are nineteen letters on the table. He will not have to wait for the spring, he says. He knows where they all live. They have told him so often.',
      },
    ],
  },

  // ---- 66 The Map Mender's Roof: how it is read, three things that are wrong on it, and lines that nobody drew
  {
    id: ROOF,
    people: {
      tu: {
        offers: [`${ROOF}.browner`, `${ROOF}.stain`, `${ROOF}.blank`, `${ROOF}.hat`],
        works: [{ is: 'borrow', lender: `${ROOF}.chain`, label: 'Ask to borrow her chain' }],
        lines: [{ says: 'You look at it the right way now, first at the browns. Most people look for their own house. Then they say that it is very like.', when: [{ knows: GRID }] }],
        asks: [{ id: 'buy', ask: 'Ask what a map of a land costs', says: '“Nothing,” says Tu Yiyi. “Then I should have to be nice about it. I give you one line at a time, and you go and look whether it is so. When you have been everywhere on it, it is yours. It has always been like that. People buy a map so as not to have to go.”', when: [{ did: `${ROOF}.pieces` }] }],
      },
    },
    things: {
      line: { text: [{ says: ['Nine maps on the line, and you go along it from peg to peg. Where she has measured, the ink is black. Where she has asked somebody, it is brown. And where she has guessed it is a shade browner still, and there is always a very small question mark, disguised as a sheep.'], when: [{ knows: GRID }] }] },
    },
    newThings: [
      { id: 'roofNorth', by: 'roof', name: 'The roof, the northern side', use: 'Read the northern lands', text: [
        { says: ['White tiles under the chimney: Frostpeak. A soot mark, that is Kunlun, and she has left it, for it is about the right shape. Then green, the Foothills, with one duke’s lake as large as it really is. Down to the left a yellow tile has a crack: “Willowmere. The crack is mine. The lake is theirs.”'] },
        { says: ['North of the city the tiles change from red to rust. You can read it: black ink as far as the river, for she has walked that; brown to the pass, that was the trappers; and beyond the pass a sheep.', 'By the river there are two very small dots with a line between them. The line has been mended.'], when: [{ knows: GRID }] },
      ] },
      { id: 'roofSouth', by: 'roof', name: 'The roof, the southern side', use: 'Read the southern lands', text: [
        { says: ['Below the ridge it gets hot. Orange for the Ember Wastes, and beside it yellow, with nothing on it, for the sands: “It moves. I have given up.” Grey for the Battlefield. She has turned those tiles upside down. They were too smooth.'] },
        { says: ['To the south-west, between the marsh and the cinnabar hills, there is a place where all the cart tracks stop. She has painted them quite faithfully, forty of them, and then nothing, and has written nothing beside it. When you ask she looks at the chimney.'], when: [{ knows: GRID }] },
      ] },
      { id: 'roofSea', by: 'roof', name: 'The roof, down by the gutter', use: 'Read the coast and the isles', text: [
        { says: ['Blue tiles all along the gutter, and on them islands, as many as there were splashes. She had counted a thousand, she says, and then a pigeon came. When it rains the whole sea runs off into a barrel. She waters the beans with it.'] },
      ] },
    ],
    changed: [{ id: 'roofNewTile', when: [{ did: `${ROOF}.blank` }], model: 'racePennantGreen', by: 'roof' }],
    topics: [{ id: GRID, place: ROOF, name: 'How a mended map is read', says: 'Black is measured, brown is hearsay. Where the mender has guessed, the line is a shade browner. Read the browns first: that is where there is something to find.' }],
    lenders: [{
      id: `${ROOF}.chain`, place: ROOF, who: 'tu', name: 'Tu Yiyi’s measuring chain',
      says: '“A hundred links, and each is as long as my grandmother’s foot,” she says. “She was very exact about her foot. With that one can measure anything that keeps still. There is a place in the south where the wind goes round in rings. I have always wanted to know how far apart they are.”',
      things: [{ id: `${ROOF}.links`, name: 'A chain of a hundred links', days: 9, says: 'It rattles like a small prisoner. Every tenth link is brass, and the fiftieth has a bell on it, so that you know when you are half way and can sit down.', back: 'She runs it through her fingers, all hundred of them, with her eyes on your face. “Not stretched,” she says. “You did not pull. People pull. They always want it to be nearer.”' }],
      late: '“I have had to measure the garden with my arms,” says Tu Yiyi. “It is four cabbages wrong.”',
    }],
    tasks: [
      {
        id: `${ROOF}.hat`, title: 'The figure in the corner', land: L, sub: 'Tu Yiyi', when: { realm: 4, done: [`${ROOF}.blank`], hours: [7, 19] },
        asks: ['In the corner of every one of her maps a small person with a hat is walking out of the picture. “That is so one can see how large everything is,” says Tu Yiyi. “It used to be my uncle. But he has not been anywhere for years. You have been in more corners of it than anybody I know.” She looks at your feet, and then up at the roof. “Mind the gutter,” she says.'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'brush', says: 'Go up with her, and hold the pot.', marks: [
            at('gutterTiles', 'Blue all along the bottom. “You are standing on forty islands,” she says. You take your foot away. “Now it is thirty-nine.”'),
            at('ridge', 'From the ridge one sees it all at once. There is a good deal of it where you have been. You can tell by looking for the places where the tiles look back at you.'),
            at('chimney', 'The white ones, round the chimney. It is warm here. She says that in Frostpeak nobody believes her about that.'),
          ], spoilt: { slid: 'You slid, all the way from Kunlun to the sea, and stopped with both feet in the gutter. “That took my uncle eleven years,” says Tu Yiyi. Up again.' } },
          { is: 'choose', says: 'She has the brush in her hand, with a drop of black on it, no bigger than a lentil. “One can only be in one place on it,” she says. “Where are you?”', options: [
            { id: 'home', label: 'By the lake, where I began', says: 'She paints it with three strokes: a hat, a back, a foot that is just leaving the ground. It is walking north, away from the water. “You have forgotten something,” she says, and gives it a very small bun.' },
            { id: 'road', label: 'On the road, between two lands', says: 'On the join between two tiles, with one foot on each. “Now it can never be right,” she says, “because they expand differently.” She is delighted. All day long you will be a hair further along than in the morning.' },
            { id: 'edge', label: 'Just going off the edge', says: 'At the last tile she stops. Only the back foot is still on the roof. The rest of you has to be thought of. “That is the first one who is really leaving,” she says, and looks over at the hill where the washing is.' },
          ] },
        ],
        end: 'When it rains it does not wash off. She has gone over it with egg. People who come for a map look up at the roof, and look for the figure first, and then they look for their own house. “Now they know how large they are,” says Tu Yiyi.',
      }, {
        id: `${ROOF}.browner`, title: 'A shade browner', land: L, sub: 'Tu Yiyi', gives: { topic: GRID }, when: { done: [`${ROOF}.pieces`], hours: [7, 19] },
        asks: ['“Can you read?” says Tu Yiyi. She does not mean letters. She has unpegged a map from the line and lays it on the grass. “Three hands have worked on this. One was there. One knew somebody who was there. And one was me, at night, with a headache. Show me which is which.”'],
        parts: [{ is: 'marks', says: 'Look at the line itself, and not at where it goes.', inOrder: true, marks: [
          at('black', 'Here it is black, and shakes a little. It was drawn standing up, in a wind, by somebody who was looking at the thing. That is the one who was there.'),
          at('brown', 'Here it is brown, and very sure of itself. It has not a bend too many. Nobody has ever walked on so handsome a road. That is hearsay.'),
          at('browner', 'And here it is a shade browner, thin, and it goes round a hill instead of over it, to be on the safe side. That is a guess. It is rather a modest one.'),
        ] }],
        end: '“Now you will never enjoy a map again,” she says with satisfaction. “But you will get home.”',
      },
      {
        id: `${ROOF}.stain`, title: 'What is under the stain', land: L, sub: 'Tu Yiyi', again: true, pay: { stones: 6 }, when: { done: [`${ROOF}.pieces`], hours: [7, 19] },
        asks: ['People send her their maps when something has happened to them. Today there is one on the table that has been through a good deal. A whole valley is missing under a stain. “I can wash it,” says Tu Yiyi, “but only if I know what with. So what was it?”'],
        parts: [{ is: 'guess', says: 'What has been spilt on it?', tries: 2, wrong: 'She tries it on a corner. The corner goes purple. “I shall say that it was like that,” she says.', among: [
          { id: 'tea', label: 'Tea', tell: 'The edge of the stain is darker than the middle, a fine sharp line, as on a beach. Next to it there is half a round, where something hot has stood.' },
          { id: 'wax', label: 'Candle wax', tell: 'You hold it against the window, and there the light comes through as through a leaf. When you bend it, it cracks.' },
          { id: 'sweat', label: 'Sweat', tell: 'It is worn thin and grey along the fold, and there is a white bloom on it like that on a plum. It has been carried inside somebody’s shirt, for a long way, uphill.' },
          { id: 'soup', label: 'Soup', tell: 'It has drawn an ant. The ant is walking along what was once a river, and has stopped to eat at a village.' },
          { id: 'river', label: 'River water', tell: 'All the ink has run in the one direction, as if the whole land had been leaning. There is fine sand in the creases.' },
        ] }],
        end: 'She dabs and blows, and dabs, and up comes a valley, with a road, and a house, and a man with a hat who is leaving. “There you are,” she says to him.',
        later: { asks: ['“Here is another who read his map at supper,” says Tu Yiyi, “or on horseback, or in tears. I can tell those by the salt, but I do not say so on the bill. What was it?”'], ends: [
          'It comes up quite clean. There is a village under it that is on no other map. She looks at it for a long time, and then goes and looks at the roof.',
          'Half of it was a stain, and half of it was a lake. She has to wash it back in.',
          'She pegs it up beside the others to dry. “He will spill something on it on the way home,” she says. “They always want to look at once.”',
        ] },
      },
      {
        id: `${ROOF}.blank`, title: 'Where the tracks stop', land: L, sub: 'Tu Yiyi', keep: { reeds: 'a strip of map, with smoke on it', field: 'a strip of map, with a gate and no wall', gully: 'a strip of map, with a stool on it' }, use: {
          reeds: { is: 'map', place: REED, name: 'Hollow Reed Camp' }, field: { is: 'map', place: TOLL, name: 'Tomb of the Toll Saint' }, gully: { is: 'map', place: THIEVES, name: 'The Honest Thieves' },
        }, when: { done: [`${ROOF}.browner`, `${ROOF}.roof`], hours: [7, 19] },
        asks: ['“There are three lines on that roof that I did not draw,” says Tu Yiyi. “I left the place out, and one can see it, because everything goes round it. A path that goes round nothing is going round something. I have promised three people that I would not put them in. I did not promise not to be seen looking.”'],
        parts: [
          { is: 'marks', says: 'Go up, and follow the lines that bend for no reason.', inOrder: true, holding: 'brush', marks: [
            at('south', 'In the south the fishermen’s path swings wide round a bed of reeds. There is nothing there. It is a very carefully painted nothing.'),
            at('north', 'Between the river and the hills a cart track goes straight across a field, and in the middle it has a small step in it, as if one had to wait there.'),
            at('east', 'On the road to the ash all the carriers stop at the same bend, and bow. She has painted them. They are as large as fleas, and have their hats off.'),
          ] },
          { is: 'choose', says: '“One,” says Tu Yiyi. “I will trace you one, and then I shall have to go in, for I can hear my beans.” Which?', options: [
            { id: 'reeds', label: 'The reeds in the south', says: 'She draws it, and then at the edge a thread of smoke, thinner than a hair. “They think that wet leaves hide it,” she says.' },
            { id: 'field', label: 'The field with the step', says: 'She draws a gate. She does not draw a wall. You wait for her to draw the wall. “No,” says Tu Yiyi.' },
            { id: 'gully', label: 'The bend where they bow', says: 'She puts in a side gully, a cook fire and a stool. “I was there for an afternoon,” she says. “I was fined a button. It was fair.”' },
          ] },
        ],
      },
    ],
  },

  // ---- 67 Tomb of the Toll Saint: a fifth door for whoever can count as he did, a sixth room, and what he left
  {
    id: TOLL,
    things: {
      last: { works: [{ is: 'dwell', ground: `${TOLL}.floor`, label: 'Sit where it is swept' }] },
      saints: { text: [{ says: ['The fat one, the thin one and the woman. Their hands lie in their laps now, palms down. There is a cobweb from the thin one’s ear to the wall, and it was not there before. They seem to have gone off duty.'], when: [{ did: `${TOLL}.fifth` }] }] },
    },
    newThings: [
      { id: 'fifthDoor', by: 'saints', name: 'A fifth door, in the side wall', use: 'Read the notches', offers: [`${TOLL}.fifth`],
        hidden: { until: [{ did: `${TOLL}.doors` }, { knows: COUNT }], hint: 'Behind the saints the wall is covered with cuts, long ones and short ones. It might be a sum. Somebody at the Iron Abacus used to know how that was read.' },
        text: [
          { says: ['Long notches for what was owed, short for what was paid. It is a whole wall of other people’s debts, and at the end of each line, instead of a sum, there is a small round hole, worn by a thumb.', 'There is no slot in this door, and no writing. It is not asking you for anything. It would like to know whether you can add.'] },
          { says: ['The door stands open. It could always be opened from the inside, you see now. There is a handle, and it has been polished by somebody’s hand.'], when: [{ did: `${TOLL}.fifth` }] },
        ] },
      { id: 'counting', by: 'fifthDoor', name: 'The sixth room', use: 'Look into the bowls', hidden: { until: [{ did: `${TOLL}.fifth` }], hint: 'Beyond the fifth door there is a draught, and a smell of copper.' }, text: [
        { says: ['Two bowls stand on a shelf. In the left-hand one there are coins, one from each. The right-hand one is for giving. A groove runs from the one to the other, and it slopes.', 'It was never his. He was sitting at a gate between two bowls, and he let it run. “Nobody ever asked,” it says over the shelf. “They only ever asked how.”'] },
        { says: ['You put a coin into the left-hand bowl. It rolls down the groove, slowly, and lies in the other. You take it out again, and there is one more in your sleeve. You could stand here all day. He did.'], when: [{ depth: `${TOLL}.floor`, of: 2 }] },
      ] },
    ],
    changed: [{ id: 'fifthDoorOpen', when: [{ did: `${TOLL}.fifth` }], model: 'tombDoorAjar', by: 'fifthDoor' }, { id: 'saintsBowl', when: [{ did: `${TOLL}.fifth` }], model: 'oldCoinBowl', by: 'counting' }],
    grounds: [{
      id: `${TOLL}.floor`, place: TOLL, name: 'The swept floor', dao: 'karma', kind: 'dao',
      says: 'It is the emptiest room you have ever been in. After a while you notice that you are going through your pockets. It is not the room that asks. It has merely left enough space for you to hear.',
      depths: [
        { name: 'What you carry', minutes: 5, hint: 'It asks for nothing but that you should come in.', says: 'You go through it all, one thing after another, and lay it on the floor in front of you. There is more than you had thought. None of it was heavy by itself.' },
        { name: 'What you were given', minutes: 10, when: [{ did: `${TOLL}.fifth` }], hint: 'There is another half to this sum, and it lies behind another door.', says: 'You had only ever counted the one bowl. Now you count the other: a bed, a bowl of soup, a man who waited with the ferry. It takes much longer. You keep on finding more in the corners.' },
        { name: 'The gate', minutes: 18, when: [{ realm: 3 }, { did: `${TOLL}.sweep` }], hint: 'Come back when you stand in a higher realm, and when you know who sweeps here.', says: 'You are sitting at a gate in a field. They come by, and go on, and something of each of them passes through your hands to the next one. You are not a wall, and you are not a road. Somebody has got to sit here. It turns out to be quite a good view.' },
      ],
    }],
    tasks: [{
      id: `${TOLL}.fifth`, title: 'The door that wants a sum', land: L, sub: 'A wall full of notches', keep: 'a tally stick, split down the middle', use: { is: 'show', to: `${ABACUS}.xie`, says: 'Xie Wen reads it off with his thumb, and then he reads it again. “This is ours,” he says. “This is the other half of ours!” He takes a stick out of a glass case by the stair, and lays the two together, and there is no line between them at all. “It is what the founder was owed,” says Xie Wen very quietly. “He had given him two.”' }, when: { realm: 1, done: [`${TOLL}.doors`] },
      asks: ['One line of notches goes on past the others, as far as the door. A cart came through, and it had nothing. By the old counting: one coin is owed at the gate. It is not paid. He gives two to whoever has none. And then the cart pays its one, out of the two, and goes on.'],
      parts: [
        { is: 'solve', says: 'There are four round holes, for a thumb. Press them as it happened: owed, given, paid, and what the carter still had in his hand.', right: ['owed', 'given', 'paid', 'left'], wrong: 'Behind you there is a noise of clay on stone. One of the saints has moved up a little, to see better. It shakes its head.', turns: [
          { id: 'paid', label: 'One short notch: paid' }, { id: 'left', label: 'One, in the carter’s hand' }, { id: 'none', label: 'Nothing, in the carter’s hand' }, { id: 'owed', label: 'One long notch: owed' }, { id: 'given', label: 'Two dots: given' },
        ] },
        { is: 'choose', says: 'The door is open by a hand’s breadth. Behind it there is a draught, and somebody has written on the inside, where one only sees it now: “And what do you keep?”', options: [
          { id: 'nothing', label: '“Nothing”', says: 'The door does not move. It is a good answer, and nobody has ever lived by it. Then it sighs, as doors do, and lets you by for having meant it.' },
          { id: 'one', label: '“One, to begin again with”', says: 'The door swings wide, so easily that you nearly fall. You have the feeling that that is word for word what he used to say.' },
          { id: 'count', label: '“The count”', says: 'There is a dry little click, like a bead. Far off in the first room one of the clay saints can be heard sitting down.' },
        ] },
      ],
      end: 'On the floor lies half of a tally stick, split down the middle. Whoever trusted him has the other.',
    }],
  },

  // ---- 68 and 80 Dustwheel Circle: once round on a horse, how far a wheel will go, the mare, and the heats
  {
    id: WHEEL,
    people: {
      feng: {
        offers: [`${WHEEL}.seat`],
        works: [{ is: 'care', beast: `${WHEEL}.tomorrow`, label: 'Go in to Tomorrow' }],
        lines: [{ says: 'They have put your name in red. That is only for riders who have won the last heat. Mine is up there four times, and each has cost me a bone. You will find that it is worth about that.', when: [{ won: `${WHEEL}.cup` }] }],
        asks: [{ id: 'tired', ask: 'Tell her how a horse says it is tired', says: '“The ears,” says Feng Hong slowly. “Before the legs.” She goes to the rail and looks at the seven that are walking off. She points. “That one,” she says, “and that one, and they have him down for the afternoon.” She has gone before you can answer. The third heat is run with five, and it is the first in a month from which everybody walks home.', when: [{ knows: 'willowmere:hoofmarshStud.gaits' }] }],
      },
      lu: {
        asks: [{ id: 'steep', ask: 'Tell him how a dune is read', says: '“The steep side is tomorrow,” says Xiao Lu after you. He looks at the second bend, where the dust has drifted. He kicks at the soft side, and then at the steep one. “So by this evening it will be over there,” he says. “And they are all going to ride where it was!” He draws something in the dust with his toe, and rubs it out when he sees the baker looking.', when: [{ knows: 'mirageSands:sandReadersTower.dunes' }] }],
      },
    },
    things: {
      line: {
        offers: [`${WHEEL}.round`, `${WHEEL}.hoop`],
        works: [{ is: 'contest', contest: `${WHEEL}.cup`, label: 'Put your name down for the heats' }, { is: 'records', courses: [`${WHEEL}.round`, `${WHEEL}.hoop`], label: 'Read the times on the board' }],
        text: [{ says: ['“Horses every third day. People in between. Geese by arrangement.”', 'Your name is on the list of winners, in red. The one above it has been dead for forty years, and the one below is a goose.'], when: [{ won: `${WHEEL}.cup` }] }],
      },
    },
    newPeople: [{
      id: 'suo', by: 'jar', name: 'Caravan Mistress Suo', who: 'She leads the Long Caravan. She is only here when it is.', look: 'stallholder', seen: [{ stop: CARAVAN, at: 'wheel' }], serves: ['trade'], goods: ['beast_feed', 'leather_nine_whip', 'ironwood', 'goat_hair_painting_brush', 'lotus_seed_cake', 'herb_braised_meat', 'furn_rug'],
      lines: [
        { says: 'Whips, rugs, and something to eat while you are watching. I do not go up to the rail. I have seen what comes over it.' },
        { says: 'My camels do not care for it here. All that running, they say, and they come back to the same place. I tell them, look at us.', when: [{ met: 'suo', days: 2 }] },
      ],
    }],
    newThings: [{
      id: 'wheels', by: 'line', name: 'A row of old cart wheels', use: 'Stand one up', text: [
        { says: ['They were here before the horses. Somebody’s cart had come apart on the hill, the one wheel ran on by itself, and everybody ran after it to see. That is how it began, says the board, and gives the year, and the name of the wheel.'] },
        { says: ['The wheel that you ran with has been put at the front, and has a dab of green on the hub. It has a slight list to the left. You know that. You have an understanding.'], when: [{ course: `${WHEEL}.hoop`, tier: 2 }] },
      ],
    }],
    changed: [{ id: 'winnersPennant', when: [{ won: `${WHEEL}.cup` }], model: 'racePennantGreen', by: 'line' }],
    beasts: [{
      id: `${WHEEL}.tomorrow`, place: WHEEL, name: 'Tomorrow', kind: 'a mare, brown, with one white sock',
      eats: ['spirit_grass', 'beast_feed', 'honey_cake', 'spirit_rice'], likes: 'honey_cake',
      says: [
        { of: 0, says: 'She looks at your hands, then behind you, to see whether somebody more interesting is coming. Nobody is. She sighs through her nose.' },
        { of: 1, says: 'She knows your step. She does not turn round for it. But one ear does.' },
        { of: 2, says: 'She has put her chin on your shoulder and is watching the yard from there. It is a better height for it, she seems to think. It is quite a heavy chin.' },
        { of: 3, says: 'She walks along the rail beside you, on the inside, at your pace. When you stop she stops. Feng Hong says that she has been trying to get her to do that for six years, for money.' },
        { of: 4, says: 'There is a new ribbon in the door of the box, only a little chewed. Xiao Lu says that she pulled it out of a winner’s mane and carried it in here. She has laid it where you usually stand.' },
      ],
      does: { feed: 'She takes it with her lips, politely, and then she goes through your sleeves, less politely.', groom: 'She leans into the brush until you are leaning as well. If either of you stopped the other would fall over.', sit: 'You sit in the straw. She stands over you with her eyes half shut, and now and then a warm breath comes down the back of your neck.' },
      gives: [{ of: 2, gain: { skill: 'beastTaming' } }],
    }],
    contests: [{
      id: `${WHEEL}.cup`, place: WHEEL, name: 'The three heats', on: { event: 'wheelDay' }, by: { course: `${WHEEL}.round` },
      says: 'Seven to a heat, and the first three go on. The starter has a flag and a cold. Whatever you have ridden here before, somebody has chalked it up, and they all know it. What counts is what you do with it when there are six others in the bend.',
      turns: [
        { says: 'The first heat. The flag is up. The field is bunched on the inside, where it is shortest, and one of them is biting.', options: [
          { id: 'inside', label: 'In there with them', by: 0, says: 'It is the shortest way, and you spend all of it with your knee in somebody’s ribs.' },
          { id: 'outside', label: 'Outside, where there is room', by: 8, says: 'It is longer by four lengths, and you gain six. In the bend you hear them all come together behind you, like a cupboard.' },
          { id: 'back', label: 'Hold back, and look', by: 12, says: 'You let them go, and see what each of them does at the noodle stand. You come in third, and that is enough. You know more than the two in front.' },
        ] },
        { says: 'The second heat. The rail is wet: Ochre Wells has been selling, and somebody has spilt. The red pennant on the far side has gone slack.', options: [
          { id: 'rail', label: 'Keep to the rail all the same', by: -8, says: 'You keep to it for as far as the puddle. Setter Bai has already picked up his bag, and sits down again, disappointed: you are only muddy.' },
          { id: 'dry', label: 'Take the dry line, a length out', by: 12, says: 'You go by on the dry, and beside you three of them go by on their sides.' },
          { id: 'jump', label: 'Jump it', by: 4, says: 'It was not a jump that anybody had been asking for. They applaud from the stand. You land a good deal further on, facing nearly the right way.' },
        ] },
        { says: 'The last heat. There is the straight, and one in front of you, and the man in the red shoes is hanging over the rail and shouting something. It is your name.', options: [
          { id: 'whip', label: 'Drive on with everything', by: 2, says: 'Your horse gives you what there is. There was not much more, and it had meant to tell you so.' },
          { id: 'breath', label: 'Give the reins, and breathe', by: 14, says: 'You let go. The neck in front of you goes long and low, and there is no noise at all for a moment, only the ground going by.' },
          { id: 'look', label: 'Look round at who is behind', by: -4, says: 'There is somebody behind. You could have known that. Now there is somebody in front.' },
        ] },
      ],
      rivals: [
        { name: 'The boy with the donkey', strength: 22, says: 'He says that it is not a race. He has said so at every start.' },
        { name: 'Two sisters on one horse', strength: 45, says: 'One of them steers, and the other looks. They do not always tell each other.' },
        { name: 'A clerk from the city', strength: 58, says: 'He took his spectacles off for the start, and has put them in his mouth.' },
        { name: 'Third Cousin Kang', strength: 74, says: 'The family sent him down along with the horses that bite. Nobody has said which of them is to break in the other.' },
        { name: 'Feng Hong, with her rib strapped', strength: 88, says: '“I am only making up the number,” says Feng Hong. She has oiled her boots.' },
      ],
      gives: { item: 'furn_cushion' },
      won: 'You are past before you have understood what it was that you were passing. They hang something round your horse’s neck, and it eats it. Over by the rail an old man in red shoes is telling everyone that he knows you.',
      placed: 'You are in the last three, with dust in your teeth. Somebody pushes a bowl of noodles up to you. “On the left,” says Auntie Shao. “You are still one of those on the left.”',
      last: 'You come in when they have already begun to rake. Setter Bai has walked along the last stretch with you, in a hopeful sort of way. “Nothing at all?” he says. “Not even a finger?”',
    }],
    tasks: [
      {
        id: `${WHEEL}.seat`, title: 'Sit as if you were soup', land: L, sub: 'Feng Hong, rider', gives: { skill: 'beastTaming' }, when: { done: [`${WHEEL}.turn`], hours: [6, 19] },
        asks: ['“You run very well,” says Feng Hong. “Now do it on somebody else’s legs.” She has led out an old grey who has taught four children, two monks and a bride. “He knows it all. You need not tell him anything. Only do not spill.”'],
        parts: [
          { is: 'solve', says: '“Up on the left, with one breath. Then nothing, until he has got used to you. Look where you want to go, he can feel it through your seat. And then only ask. You ask with your knee, and not with your heel. The heel is for people who have run out of things to say.”', right: ['up', 'wait', 'look', 'knee'], wrong: 'The grey walks to the noodle stand and puts his head in at the window. That is what he does when he has not understood.', turns: [{ id: 'knee', label: 'Ask with the knee' }, { id: 'heel', label: 'Ask with the heel' }, { id: 'look', label: 'Look at the far bend' }, { id: 'wait', label: 'Wait until he has settled' }, { id: 'up', label: 'Up from the left' }] },
          { is: 'marks', says: 'Once round at a walk. She has put a full bowl in your hand.', inOrder: true, holding: 'bowl', marks: marks('gate', 'bendA', 'railB', 'bendB', 'home'), spoilt: { spilt: 'It has gone down the grey’s neck. He stops so that you can be ashamed in peace. She fills the bowl again. Back to the gate.' } },
        ],
        end: '“There is still half of it left,” says Feng Hong. She drinks it. It really was soup. “You can take him round by yourself now. Any time. He likes to be asked in the mornings.”',
      },
      {
        id: `${WHEEL}.round`, title: 'Once round, mounted', land: L, sub: 'The board at the starting line', again: true, when: { done: [`${WHEEL}.seat`], hours: [6, 20] },
        asks: ['The grey is in his box, or you have brought a mount of your own. Xiao Lu has got the hourglass. He looks at it, and not at you, which is quite right. The clock runs from the gate to the line.'],
        parts: [{ is: 'marks', inOrder: true, marks: marks('gate', 'post1', 'bend1', 'waterRail', 'bend2', 'noodles', 'straight', 'line'), spoilt: { thrown: 'You are sitting in the dust, and your mount is standing by, looking elsewhere. Setter Bai has got up. Wave to him, and go back to the gate.' } }],
        course: { by: 'time', tiers: [{ name: 'You got round', within: 75 }, { name: 'Ribbon, yellow', within: 56 }, { name: 'Ribbon, green', within: 46 }, { name: 'Ribbon, red', within: 38 }] },
      },
      {
        id: `${WHEEL}.hoop`, title: 'How far a wheel will go', land: L, sub: 'A row of old cart wheels', again: true, when: { hours: [6, 20] },
        asks: ['You stand it up, you give it a push, and you run beside it with one hand out. You may touch it. You may not hold it. “It wants to lie down,” says Xiao Lu. “All wheels do. You have to go on giving it reasons not to.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'wheel', marks: marks('push', 'rut', 'post1', 'bend1', 'trough', 'bend2', 'noodles', 'line'), spoilt: { fell: 'It leans, thinks about it, goes round twice on its rim with a noise like a dropped lid, and lies down. That is how far it was today.' } }],
        course: { by: 'marks', tiers: [{ name: 'Past the first post', marks: 3 }, { name: 'As far as the trough', marks: 5 }, { name: 'Once round, and still standing', marks: 8 }] },
      },
    ],
  },

  // ---- 69 Widow Gourd's Melon Field: a row of one's own, what is eating them, who comes by night, and a melon for the races
  {
    id: GOURD,
    people: {
      gourd: {
        offers: [`${GOURD}.eaten`, `${GOURD}.fourth`, `${GOURD}.square`],
        lines: [{ says: 'It is only a badger. I was quite put out. I had got used to being haunted. He has the end row now, and he has stopped going through the others, and now and then he brings his wife.', when: [{ did: `${GOURD}.fourth` }] }],
        asks: [{ id: 'cellar', ask: 'What is in the cold cellar?', says: '“Melons,” she says. “And one shelf of things that grew wrong. There is one that looks like the magistrate. I do not sell it. I go down there when I have had a bad day, and say good morning to him.”', when: [{ did: `${GOURD}.knock` }] }],
      },
    },
    things: {
      scarecrow: { text: [{ says: ['It has a badger’s hair on its left boot, and somebody has given it a cup. The cup is empty in the mornings. She says that it is the dew.'], when: [{ did: `${GOURD}.fourth` }] }] },
    },
    newThings: [{
      id: 'melonCart', by: 'ladder', name: 'A cart, and nobody to load it', use: 'Take your place in the row', hidden: { until: [{ did: `${GOURD}.guard` }, { season: 'summer' }], hint: 'A long low cart, tipped up on its shafts. Hens live under it. “That has its week,” says Widow Gourd. “In the summer. You will hear about it.”' }, offers: [`${GOURD}.harvest`],
      text: [
        { says: ['It has been washed, and there is straw in it as deep as your elbow. Forty melons are lying in the field with their stalks cut, and they are getting heavier by the hour. Two boys are standing there. You know them. They have been lying on their stomachs in these rows since the spring.'] },
        { says: ['It has gone, to the races and the city, and come back with an umbrella that somebody has paid with. There is one melon left in the straw. A string is tied round it, and a label, and on the label it says “the one that was dropped”.'], when: [{ did: `${GOURD}.harvest` }] },
      ],
    }, {
      id: 'row', by: 'scarecrow', name: 'The end row', use: 'Look at the earth', hidden: { until: [{ did: `${GOURD}.eaten` }], hint: 'The last row lies bare. “That is where I put people whom I trust,” says Widow Gourd. “There is nobody in it.”' }, works: [{ is: 'grow', as: 'row', crops: ['spiritRice', 'dewLotus'], label: 'The end row' }],
      text: [{ says: ['She has dug it over for you and denies it. The scarecrow has been turned by a hand’s breadth, so that it has an eye on this one too.'] }],
    }],
    changed: [{ id: 'badgerRow', when: [{ did: `${GOURD}.fourth` }], model: 'turnedEarth', by: 'scarecrow' }],
    tasks: [
      {
        id: `${GOURD}.harvest`, title: 'Four pairs of hands', land: L, sub: 'Widow Gourd', gives: { body: true }, when: { hours: [5, 11] },
        asks: ['“One does not carry a melon,” says Widow Gourd. “One hands it on.” From the row to the cart there are four people: herself, two boys, and you. She throws the first to the bigger boy without looking. He throws it to the small one, and the small one shuts his eyes. “If you see it,” she says to you, “it is too late. You have to hear it.”'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'melon', marks: [
            at('rowEnd', 'The first is lighter than you had thought, and the second is not. There is a sort of “hup” before each of them. It is the small one who says it. Take it when he has said it, and not before.'),
            at('middle', 'Twenty. Nobody says anything any more but “hup”. You are not catching them now. They come by, and you go along with them for a bit.', 8),
            at('thrown', 'Somewhere in the thirties you notice that Widow Gourd has begun to hum.', 8),
            at('cartEdge', 'Forty. You are still standing there with your hands out.', 5),
          ], spoilt: { dropped: 'It says a very short word, and then it is all over your boots. Everybody is silent. Then the small boy sits down where he is, and eats what is in front of him, and there is nothing for it but to sit down as well. Afterwards you begin a new row.' } },
          { is: 'choose', says: 'There is one left in the field, a very large one. It has grown round a stone. She will not sell that one. “Whose is it?” she says to you.', options: [
            { id: 'boys', label: 'The boys’. They were here every night', says: '“Every night,” says Widow Gourd. The boys have both gone red to the ears. “I know,” she says. “I was in the hut. Who do you think kept the jackals off you?” She cuts it for them herself, and gives them the stone too.' },
            { id: 'badger', label: 'Leave it for whoever comes last', says: 'It stays lying there. In the morning it has been turned round, once, quite carefully, with the pale side up. Nobody has eaten any. One does not, says Widow Gourd, if one has any manners, on the first evening.' },
            { id: 'step', label: 'Put it on the step, and cut it now', says: 'All four of you sit there in a row, with juice down to the elbows. “It wanted eating here,” she says after a time. There are five spoons. She looks at the fifth, and leaves it lying where it is.' },
          ] },
        ],
        end: 'The cart goes off down the hill with its brake on, singing. The field looks as if somebody had taken down all the pictures. “Now it can rain,” says Widow Gourd.',
      }, {
        id: `${GOURD}.eaten`, title: 'Something has been at the leaves', land: L, sub: 'Widow Gourd, who is not a widow', again: true, when: { done: [`${GOURD}.knock`], hours: [5, 19] },
        asks: ['“Look at that,” says Widow Gourd. She holds up a leaf. “Do not say ‘oh dear’. Every person who comes here says ‘oh dear’. Tell me who it was. Then I shall know whom to be rude to.”'],
        parts: [{ is: 'guess', says: 'Who has been at the leaves?', tries: 2, wrong: '“No,” says Widow Gourd. “Him I know. He sends his regards.” She holds up the leaf again, nearer.', among: [
          { id: 'snails', label: 'Snails', tell: 'There are holes in the middle with smooth edges, and across the leaf, when you tilt it, goes something like a line of silver writing.' },
          { id: 'beetles', label: 'Beetles', tell: 'It is a net. Everything soft has gone, and the veins are left, as clean as a fish.' },
          { id: 'boys', label: 'The boys', tell: 'The leaves are whole. But they are all bent the one way, in a path as wide as a boy on his stomach.' },
          { id: 'thirst', label: 'Nobody: it is thirsty', tell: 'They have curled up from the edges like hands, and the ground beside them has cracked. It is noon. By the well the leaves are flat.' },
          { id: 'mole', label: 'A mole', tell: 'Nothing has been bitten, above. The plant wobbles when you touch it, and comes out of the ground with a small sigh. There is nothing on the end of it.' },
        ] }],
        end: 'She goes along the row and says something to it. She does not raise her voice. You are standing too far away to hear. It is as well.',
        later: { ends: [
          'She puts down a saucer. It is for them, she says. If one gives them something of their own, they have to sit at a table like everybody else.',
          '“At my age,” says Widow Gourd to the ground, “I should have thought that I might have one leaf.” She leaves them the outside row.',
          'You see to it together, on your knees, she from the one end and you from the other. When you meet she says that you missed one. She is looking pleased.',
        ] },
      },
      {
        id: `${GOURD}.fourth`, title: 'The one who does not knock', land: L, sub: 'Widow Gourd', when: { done: [`${GOURD}.guard`], hours: [18, 23] },
        asks: ['“Boys, jackals, and a polite one,” says Widow Gourd. “That makes three. There is a fourth. It comes after them all. It does not take a melon. It goes along the rows and turns every one of them round, a little, and in the morning they are all looking at the house.” She pulls her shawl tighter. “I am not afraid of it,” she says. “I only mention it.”'],
        parts: [
          { is: 'marks', says: 'Sit up in the hut without a light.', inOrder: true, marks: [
            { id: 'dark', hours: [21, 3], says: 'The boys have been, and the jackals. It gets so quiet that you can hear the melons growing. It is a sort of creak.' },
            { id: 'rolling', hours: [0, 4], after: 15, says: 'In the third row something rolls, by itself, half a turn, and stops. Then the next one. There is a snuffling, like an old man looking for his spectacles.' },
            { id: 'track', hours: [4, 7], says: 'At first light you go along the row. Under every melon there is a small hole, as neat as a thimble. The pale side, where it lay on the ground, is up, and there is not a grub left on it.' },
          ], spoilt: { light: 'You lit a lamp. Somewhere in the dark something stands on its hind legs, looks at you, and goes away with great dignity. Begin again, without.' } },
          { is: 'choose', says: '“Well?” she says. “Is it him from the graves?” She has got out her good cups, in case.', options: [
            { id: 'badger', label: 'Tell her that it is a badger', says: 'She is silent for a bit. “A badger,” she says. “With cold feet and a belly. Turning over everything I own, to see whether there is something under it.” She puts one of the good cups back, and then she takes it out again. “Well,” she says. “I have been married.”' },
            { id: 'guest', label: 'Say that it means well', says: '“I could have told you that,” says Widow Gourd. “They have not had a grub in them all summer.” That evening there is a saucer at the end of the row, and she explains to you that it is for the cat. She has no cat.' },
          ] },
        ],
        end: 'That night she sits on the step without a lamp. Toward morning you hear her say, “Not that one, I have just turned it.”',
      },
      {
        id: `${GOURD}.square`, title: 'A melon with corners', land: L, sub: 'Widow Gourd', pay: { stones: 8 }, when: { done: [`${GOURD}.eaten`], hours: [6, 16] },
        asks: ['One of them has grown up inside a crate, and has corners. “People will pay for that,” says Widow Gourd. “Not to eat. To have. Take it to the races. They have money there, and nothing to look at between the heats. But you must not let it go for less than a hen. And do not say where it is from. They would all come and be sympathetic.”'],
        parts: [
          { is: 'marks', says: 'Carry it to Dustwheel, and do not let it get ideas.', holding: 'melon', inOrder: true, marks: [{ id: 'field' }, at('stand', 'At the noodle stand it is set down on the counter. Auntie Shao walks round it. A line forms.')], spoilt: { rolled: 'It does not roll. That is the point of it. You had stopped holding on to it, though, on a slope, and it has slid. Fetch it back, from the field.' } },
          { is: 'choose', says: 'A man in a fine coat offers a hen and a duck. The man in the red shoes says that he has nothing, but that he would like to put his foot on it, once. A child asks what it did to be shut up in a box.', options: [
            { id: 'coat', label: 'To the man in the fine coat', says: 'He carries it off in both arms, very upright, with an expression as if it were he who had grown it. The duck goes to Auntie Shao, for the use of the counter.' },
            { id: 'shoes', label: 'Let him put his foot on it', says: 'He does it with great care, in the red shoe, and looks out over the whole track with his chin up. Everybody claps. For that evening he was first. The man in the coat pays double.' },
            { id: 'child', label: 'Cut it up, for the children', says: 'It is as red and as sweet as any other. The pieces have corners. They are talked about for weeks. The man in the coat eats one as well, and pays for the whole, and asks whether it might be done with pears.' },
          ] },
        ],
        end: '“And the hen?” says Widow Gourd. You have the hen. She looks it in the eye for a while. “Soup Day,” she says. That is its name.',
      },
    ],
  },

  // ---- 70 The Dust Devils' Parliament: which of them speaks, how long one can keep step, and the still place itself
  {
    id: DEVILS,
    things: {
      pan: {
        offers: [`${DEVILS}.pace`],
        works: [{ is: 'records', courses: [`${DEVILS}.pace`], label: 'See how far your own tracks go' }],
      },
      middle: { works: [{ is: 'dwell', ground: `${DEVILS}.still`, label: 'Sit, and let them go round' }] },
    },
    newThings: [
      { id: 'stone', by: 'pan', name: 'The stone on the south side', use: 'Sit in its shadow and watch', offers: [`${DEVILS}.speaker`], text: [
        { says: ['Somebody has sat here before you, and worn a place. There are strokes on the stone, in twelves, and beside some of them is a small spiral. It is a sort of attendance list.'] },
        { says: ['You can tell them apart now. The broad one that comes from the river, with straw in it. The one that hops. The one that is always late. You find that you have been nodding to them.'], when: [{ did: `${DEVILS}.speaker` }] },
      ] },
      { id: 'rings', by: 'pan', name: 'The twelve rings in the clay', use: 'Lay the chain across them', offers: [`${DEVILS}.rings`], hidden: { until: [{ did: `${DEVILS}.middle` }, { lent: `${ROOF}.links` }], hint: 'The rings lie one inside the other, and are not evenly spaced. By eye you cannot say how. Somebody who makes maps would have a chain for that.' }, text: [
        { says: ['From rim to rim it is two hundred paces, and there is not a mark on the clay that a hand has made. And yet the rings are not where the wind would have put them. They get closer toward the middle, and always by the same.'] },
      ] },
    ],
    grounds: [{
      id: `${DEVILS}.still`, place: DEVILS, name: 'The empty middle', dao: 'wind', kind: 'pressure',
      says: 'Outside it is noon, and twelve winds are going round. In here a hair on your sleeve does not stir. It is not that there is nothing here. All of it is here, and leans inward, and holds.',
      depths: [
        { name: 'The quiet', minutes: 4, hint: 'Sit down. That is all.', says: 'You had thought that quiet was when the noise stops. Here the noise goes on, all round you, and has its back to you.' },
        { name: 'Which way it leans', minutes: 8, when: [{ did: `${DEVILS}.speaker` }], hint: 'You feel them all lean on you, and cannot tell them apart. Watch them for a while from the stone.', says: 'Twelve shoulders. You know each of them by now. When the hopping one lets go for a moment the late one is there before it, so that you should not notice. They have been doing that for each other for a very long time.' },
        { name: 'The one that is missing', minutes: 14, when: [{ realm: 2 }, { did: `${DEVILS}.rings` }], hint: 'There is a gap in it that you have not measured. And it would want a higher realm.', says: 'There is a thirteenth place, and it is this one. They do not go round nothing. They go round where somebody used to stand, and keep it free. You make yourself no larger than you are. For a little while the circle is whole.' },
        { name: 'Going round', minutes: 20, when: [{ realm: 4 }, { course: `${DEVILS}.pace`, tier: 3 }], hint: 'They would have to know your step better, and you would have to be a good deal stronger.', says: 'You get up, and do not notice it. Then there is clay going by under you, and on your left somebody with straw in him, and in the middle there is an empty place, quite still, and you lean toward it, and hold.' },
      ],
    }],
    tasks: [
      {
        id: `${DEVILS}.speaker`, title: 'Who has the floor', land: L, sub: 'The stone on the south side', again: true, when: { hours: [11.5, 13], sky: ['clear'] },
        asks: ['They have come in from all sides, and before they begin to go round there is always one that stands up straight, and the others sway toward it. The carriers argue about it over their pipes. It is another one each day. Nobody has found out what it says.'],
        parts: [{ is: 'guess', says: 'Which of them has the floor today?', tries: 1, wrong: 'That one only had something in its throat. By the time you have looked again the session has begun.', among: [
          { id: 'straw', label: 'The broad one with straw in it', tell: 'It has set down its straw, in a neat heap, as one takes off a hat. It does that only if it is going to be a while.' },
          { id: 'hopper', label: 'The one that hops', tell: 'It is not hopping. It is standing on one spot, on its point, and hums a little.' },
          { id: 'late', label: 'The one that is always late', tell: 'It was there first. The others have come up one by one, and leave a respectful gap.' },
          { id: 'thin', label: 'The thin one, as tall as a pagoda', tell: 'It has drawn itself in until it is no taller than you are. The rest have come closer, to hear.' },
        ] }],
        end: 'They sway to the left, and to the right, and then they all go down by a hand, as people do who sit. It seems to have been carried.',
        later: { asks: ['A clear noon, and they are coming in over the clay. You sit down in the shadow of the stone. One of them will stand up in a moment.'], ends: [
          'There is an objection, from the south. It is a small one. It is blown out.',
          'It speaks for a long time. The one that hops has fallen asleep, and has to be nudged.',
          'It says something, quite short, and the whole parliament shakes. You would swear that it was a joke.',
        ] },
      },
      {
        id: `${DEVILS}.pace`, title: 'As long as you can keep step', land: L, sub: 'The outer ring', again: true, when: { hours: [10, 16], done: [`${DEVILS}.middle`] },
        asks: ['Every ring is walked faster than the one outside it. You begin at the rim, where a child could do it. How far in one gets is no question of strength. It goes wrong when one thinks about one’s feet.'],
        parts: [{ is: 'marks', inOrder: true, marks: marks('ring1', 'ring2', 'ring3', 'ring4', 'ring5', 'ring6', 'ring7', 'ring8', 'ring9', 'ring10', 'ring11', 'ring12'), spoilt: { stumbled: 'Something takes you by the collar, quite gently, turns you twice, and sets you down outside the rim, facing home. So that is how far.' } }],
        course: { by: 'marks', hand: 'tap', tiers: [{ name: 'Four rings: a visitor', marks: 4 }, { name: 'Eight rings: known by sight', marks: 8 }, { name: 'All twelve: seconded', marks: 12 }] },
      },
      {
        id: `${DEVILS}.rings`, title: 'A chain across the rings', land: L, when: { done: [`${DEVILS}.middle`], hours: [6, 11] },
        asks: ['In the morning the pan is empty, and only a pan. You peg the chain down at the rim, and walk toward the middle with the other end, and write down at which link each ring lies.'],
        parts: [
          { is: 'marks', says: 'From the rim to the middle.', inOrder: true, holding: 'chain', marks: [
            at('rim', 'The first ring is at the rim, and the second is twelve links further in.'),
            at('half', 'Then eleven. Then ten. At the bell you are half way, and sit down, as it is intended. You can see nothing from here but how large it is.'),
            at('near', 'Three. Two. The last ring is one link away from the middle, and there it ends.'),
          ] },
          { is: 'choose', says: 'Twelve, eleven, ten, and so on down to one. Twelve rings, and something left over. What have you measured?', options: [
            { id: 'floor', label: 'Somebody has laid this out', says: 'You look for a stone, a peg, a line of copper. There is nothing here at all. If somebody laid it out then it was with nothing but the wind, and by asking.' },
            { id: 'walk', label: 'Somebody has walked it', says: 'One pace less each time round. It is how one comes in from a long way off, toward a place where somebody is sleeping. You find that you have taken off your boots.' },
            { id: 'count', label: 'They are counting down', says: 'Twelve down to one. And then? You stand in the middle, where the next number would be. It is very quiet. Nothing happens, and you have the feeling that it is happening to you.' },
          ] },
        ],
        end: 'You roll up the chain. When you look round, at the edge, your own tracks have gone from the clay already, but for one, in the very middle. That one they have left.',
      },
    ],
  },

  // ---- 71 Fordkeeper's Rest: the ferry in one's own hands, who wants to cross, and when the water will come
  {
    id: FORD,
    people: {
      zhai: {
        offers: [`${FORD}.across`, `${FORD}.waiting`],
        works: [{ is: 'ride', line: `${FORD}.up`, label: 'Go up the river with him' }],
        lines: [{ says: 'I looked at the string this morning, went up, and moved the hens. At noon she came, as high as my knee. Nobody got wet but a man who had said that it was nonsense.', when: [{ did: `${FORD}.flood` }] }],
        asks: [{ id: 'level', ask: 'Tell him how a sluice holds', says: '“Level on both sides,” says Zhai Wu, “and then it lifts.” He thinks about it for the length of a pipe. “That is the back channel. The gate that nobody can shift. We have always pulled at it when it was high on this side.” He gets up and looks at the river, first here and then there. “The tenth,” he says. On the tenth it goes up with two fingers.', when: [{ knows: 'willowmere:sluiceUnderTheDyke.locks' }] }],
      },
      jing: { offers: [`${FORD}.flood`] },
    },
    newPeople: [
      { id: 'surveyor', by: 'jing', name: 'Surveyor Wen', who: 'He has come to measure the river. It will not be measured.', look: 'scholar', comes: { oneIn: 3 }, hours: [8, 18], lines: [
        { says: 'It was forty-one paces wide on the ninth. I have it here. Now I should have to write forty-four, and I do not see how I can explain that to the office.' },
        { says: 'I have written “about”. It took me all night. “About forty.” I feel quite light.', when: [{ met: 'surveyor', days: 2 }] },
      ] },
      { id: 'pilgrims', by: 'wall', name: 'A widow with nine geese', who: 'She crosses once a week, and once back.', look: 'oldWoman', comes: { oneIn: 4 }, hours: [7, 17], lines: [
        { says: 'They can swim. Naturally they can swim! But then they arrive before me, and give themselves airs.' },
        { says: 'He counts them as one passenger. I told him that there are nine. He said that he only heard the one opinion.', when: [{ met: 'pilgrims', days: 2 }] },
      ] },
    ],
    newThings: [{
      id: 'gauge', by: 'wall', name: 'The river string', use: 'Read the water', text: [
        { says: ['A string with knots in it hangs from the landing into the river. The third knot is wet. Beside it Zhai Wu has nailed up three pictures: a duck, a cow, and a house. The water is at the duck.'] },
        { says: ['There are two strings now, the one here and the one at the willow upstream, and a small bell between them. If the upper one lifts, it rings, and there are six hours left. Under the picture of the house somebody has written, “Not without knocking.”'], when: [{ did: `${FORD}.flood` }] },
        { says: ['It is spring, and the water stands between the duck and the cow. The poles are humming. No carts today, says a board, and under it: “No, not yours either.”'], when: [{ season: 'spring' }] },
      ],
      works: [{ is: 'records', courses: [`${FORD}.across`], label: 'See how quickly you have crossed' }],
    }],
    changed: [{ id: 'floodBell', when: [{ did: `${FORD}.flood` }], model: 'ferryBellPost', by: 'gauge' }],
    rides: [{
      id: `${FORD}.up`, place: FORD, name: 'Zhai Wu’s boat, upstream', by: 'boat', fare: 2, hours: [6, 17],
      says: '“Up is work,” says Zhai Wu. “So I do it only when there is somebody to talk to. You need not say anything. It is enough if you are there.”',
      stops: [{ place: ROPES, name: 'Twin Ropes' }],
      talk: [
        'He poles without a word for as long as it takes to pass one willow. “That is where she was sitting,” he says. You do not ask. It will have been the day with the heart on the pole.',
        'He shows you how one reads it: smooth is deep, wrinkled is shallow, and where it smiles there is a tree lying under it.',
        'Halfway up you meet the freight raft from Twin Ropes. Luo Shun shouts something. Zhai Wu raises one finger off the pole. It has all been said.',
        'It rains a little. He says that she likes that. You look round for whom he means, and he means the river.',
      ],
    }],
    tasks: [
      {
        id: `${FORD}.across`, title: 'The boat in your own hands', land: L, sub: 'Zhai Wu, the fordkeeper', again: true, when: { done: [`${FORD}.poles`], hours: [6, 19] },
        asks: ['“There are eleven waiting on the other side, and I have a splinter,” says Zhai Wu. He shows you the splinter. “Pole on the upper side. Go for the willow, and you will arrive at the landing. If you go for the landing, you will arrive in the sands.” The clock runs from bank to bank.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'pole', marks: marks('push', 'redPole', 'midPole', 'farPole', 'landing'), spoilt: { grounded: 'You are sitting on a bank of gravel in the middle of the river, with a very good view. Zhai Wu fetches you. He does not say anything about it. He tells it to the pole.' } }],
        course: { by: 'time', tiers: [{ name: 'Over, and dry', within: 110 }, { name: 'Without a zigzag', within: 80 }, { name: 'Like a fordkeeper', within: 60 }] },
      },
      {
        id: `${FORD}.waiting`, title: 'Who has to go first', land: L, sub: 'Zhai Wu, the fordkeeper', gives: { karma: 1 }, when: { hours: [6, 18] },
        asks: ['There is room for one more in the boat, and three are standing there, and all of them say that it cannot wait. “It is always the one who does not say it,” says Zhai Wu. “But today they are all saying it.” The river is rising. There will be this boat, and then there will be the next one, and that is in the evening. “You look,” he says. “I am busy with the rope.”'],
        parts: [
          { is: 'marks', says: 'Go along the row, and look at them.', marks: [
            at('smith', 'A man with a hammer. He has no coat, and there is soot on only one side of his face. Somebody has fetched him out in the middle of something, and he has run.'),
            at('bride', 'A girl in her good shoes. She is standing in the mud in them, and has not noticed. She is counting something on her fingers, and starts from the beginning.'),
            at('old', 'An old man with nothing, not even a stick. He has shaved, and cut himself in three places, and he is looking at the other bank as if somebody might leave.'),
          ] },
          { is: 'choose', says: 'They are all three telling the truth. Who gets in?', options: [
            { id: 'smith', label: 'The man with the hammer', says: 'He jumps, and the boat dips. That evening the bell on the other side is ringing again. It had been down in its frame, on somebody’s foot. The girl has sat down on her bundle. “It was only a wedding,” she says. The old man does not say anything.' },
            { id: 'bride', label: 'The girl in her good shoes', says: 'She kisses you on the ear, by mistake. In the evening one hears music from over there. The smith goes round by the bridge, running, and that is four hours. The old man has lent him his hat.' },
            { id: 'old', label: 'The old man', says: 'He gets in as if it were a house. On the far bank a very old woman is standing with a bag in her hand, and she puts the bag down. The other two have both seen it. Neither of them says that it could have been they.' },
          ] },
        ],
        end: 'Zhai Wu takes the last two over by lantern, at the wrong price, which is nothing. “There was no right one,” he says. “I only did not want to have done it.” He puts a bowl down in front of you, and looks at the river for as long as you are eating.',
      },
      {
        id: `${FORD}.flood`, title: 'Six hours before it comes', land: L, sub: 'Brother Jing', when: { done: [`${FORD}.gauge`], hours: [6, 20] },
        asks: ['“They asked me how high it was,” says Brother Jing. “Nobody asked me how soon. I have been thinking about it at night, since I cannot swim. If we knew when it was coming, then it would not matter so much how high it was.” In the temple there is a book of fourteen floods. It gives the hour for each, for the bell had to be rung.'],
        parts: [
          { is: 'marks', says: 'Go up the river, and look for who knows it first.', inOrder: true, marks: [
            at('book', 'In the book it always says the same: “In the morning Twin Ropes had wet feet. Rang the bell at noon.” Fourteen times, in four different hands.'),
            at('upWillow', 'At the willow, an hour’s walk upstream, the bank is lower than at home. The mud on it has rings like a cup’s. Here the river always calls in first.'),
            at('heron', 'A heron’s old nest, half way up the trunk. The one from this year is a whole arm higher. She has looked at the snow on the mountains, or somebody has told her.'),
          ] },
          { is: 'marks', nextDay: true, says: 'A string at the willow, a string at the landing, and a bell.', holding: 'rope', inOrder: true, marks: [{ id: 'tieWillow' }, at('stretch', 'Bao San carries the drum of string along the bank, for two coins. He has never carried anything so light so far. It worries him.'), { id: 'hang' }], spoilt: { slipped: 'It has gone into the river, and rings all the way down. Zhai Wu fishes it out at the third pole. From the willow, once more.' } },
        ],
        end: 'Brother Jing pulls on it once, to try. All eight doors open, and there they stand, each of them with the one thing in their arms that they would save. It is very instructive. Mrs Yin’s father has the door.',
      },
    ],
  },

  // ---- 72 The Under-Arch Market: true and false, things that nobody knows, and what is kept under the table
  {
    id: ARCH,
    people: {
      fu: {
        works: [{ is: 'judge', eye: `${ARCH}.false`, label: 'Look over what is on the cloth' }],
        lines: [{ says: 'You have cost me eleven honest swindles. I have had to put a real thing in with the others, so as to have one that you would get wrong. You got it right. I am thinking of becoming a monk.', when: [{ eye: `${ARCH}.false`, of: 2 }] }],
      },
      quiet: {
        works: [{ is: 'gift', likes: ['lotus_seed_cake', 'wine_plum_ten', 'spirit_ink', 'dark_honey'], says: 'Madam Rou looks at it, and then at you, and you can see her working out what it is that you want. It takes her some time. “Nothing?” she says. She puts it away under the counter with an uneasy expression, and gives you the good stool.' }],
        lines: [
          { says: 'Come round. Not to the front, that is for people. I have known you for some time now, and you have never once asked me where it comes from. That is what I call an education.', when: [{ bond: 'quiet', of: 2 }] },
        ],
        asks: [{ id: 'rent', ask: 'How does one come to sell here?', says: '“One is a cousin,” says Madam Rou. “I had to be one for six years. The one with the baskets has only been a cousin since the spring. He still says ‘stall’. We say ‘table’. If somebody comes, it is a table, and we are having supper.”', when: [{ did: `${ARCH}.tracks` }] }],
      },
      ou: { offers: [`${ARCH}.box`] },
    },
    newPeople: [{
      id: 'cousin', by: 'quiet', name: 'The cousin behind the cloth', who: 'He sells what Madam Rou does not have.', look: 'youthMale', hours: [18, 6], seen: [{ bond: 'quiet', of: 2 }], serves: ['trade'], goods: ['cinnabar_inkstick', 'spirit_inkstick', 'calm_qi_pill', 'refining_stone', 'iron_ingot', 'jade_parts', 'lotus_ink'],
      lines: [
        { says: 'There is nothing here. It has all been paid for. It is only that there is no paper about it. Would you like to see the nothing?' },
        { says: 'She says that I am to call you cousin. I have forty of them by now. At New Year we have to hire a hall.', when: [{ met: 'cousin', days: 2 }] },
      ],
    }],
    newThings: [
      { id: 'handsign', by: 'arch', name: 'Scratches on the inside of the arch', use: 'Run your thumb along them', text: [
        { says: ['Long, short, short, and here and there something like a loop. The stall keepers say that it was the masons. They do not say it as if they had thought about it.'] },
        { says: ['It is the old counting, the toll keepers’ own. “Eleven carts. Nine paid. Two had children with them.” So the arch was a gate once. And they let people by even then.'], when: [{ knows: COUNT }] },
      ] },
    ],
    changed: [{ id: 'cousinStool', when: [{ bond: 'quiet', of: 2 }], model: 'seatCushion', by: 'quiet' }],
    eyes: [{
      id: `${ARCH}.false`, place: ARCH, name: 'What is on the cloth',
      says: 'Fu spreads out a cloth, and puts one thing on it, and takes his hands away, to show that they are empty. “I say nothing,” says Fu. “If you ask, I shall lie, and that would spoil it for both of us. Look at it. What is it really?”',
      answers: [{ id: 'true', label: 'It is what he says it is' }, { id: 'new', label: 'It is new, and made to look old' }, { id: 'patched', label: 'Two halves of two different things' }, { id: 'worthless', label: 'It is something else altogether' }],
      lots: [
        { id: 'sword', right: 'patched', says: 'An old sword. The blade is black with age, and has seen something. The hilt is bound with cord, worn bright by a hand. But the cord is worn on the left, and the blade has been ground by somebody right-handed.', why: 'Two swords, and two people. They were probably on different sides.' },
        { id: 'bronze', right: 'new', says: 'A bronze bowl, green all over. You scratch it with a nail, and the green comes off like flour. Underneath it is as bright as a new coin, and smells of vinegar.', why: 'Real green goes down into the metal like roots. This was three weeks, in a jar, at the Zhuo family’s back door.' },
        { id: 'letter', right: 'true', says: 'A general’s letter, says Fu. The paper is brown at the folds and paler between. The ink has bitten through, and one can read it from the back. It is about socks.', why: 'Nobody who forges a general has him write about socks.' },
        { id: 'horn', right: 'worthless', says: 'The horn of a dragon, says Fu, a small one. It is ribbed, black, and slightly bent, and hollow at the lower end. When you rub it, it smells of singed hair, and of a meadow.', why: 'It is a goat. It was quite a distinguished goat.' },
        { id: 'jade', right: 'worthless', says: 'A jade fish. It is a lovely green, and quite clear. You hold it against your cheek, and it gets warm at once. In the tail there is a very small round bubble.', why: 'Jade stays cold for a while, out of pride. And no stone has ever breathed. It is glass.' },
        { id: 'scroll', right: 'new', says: 'A sutra, eight hundred years old, and full of worm holes. The worms have been careful. There is not one hole in a character.', why: 'Worms cannot read. Those were made with a hot needle.' },
        { id: 'teapot', right: 'patched', says: 'A teapot of the old red clay. It pours as if it had never done anything else. The lid sits a hair loose. When you turn it, it scrapes for one half of the way, and for the other it sings.', why: 'The lid is from another pot. A lid and its pot are fired together, and fit like an eyelid.' },
        { id: 'coin', right: 'true', says: 'A coin with a square hole, thin and black. The rim has been worn away on the one side only, as if it had been taken out of the same bowl by the same people and put back for a hundred years.', why: 'You know where that is from. It is no use to anybody. He is to take it back.' },
        { id: 'mirror', right: 'patched', says: 'A mirror, silver at the front. On the back are cranes, very fine. All the cranes fly to the left but one, and that one has been put in upside down, and there is a thin line round it.', why: 'It was mended out of a second mirror, by somebody who had never seen a crane.' },
        { id: 'root', right: 'new', says: 'A ginseng in the shape of a man, three hundred years old, with a beard. You count the rings on the neck. There are three hundred. They are all exactly the same distance apart.', why: 'It has not had one bad year in three hundred. I should like to meet it. They were cut with a thread.' },
      ],
      ranks: ['Asks to touch it', 'Turns it over first', 'Is no longer shown anything'],
      gives: [undefined, { item: 'spirit_ink' }, { item: 'spirit_jade' }],
    }],
    tasks: [{
      id: `${ARCH}.box`, title: 'Nobody knows what it is', land: L, sub: 'Cutter Ou', keep: { keep: 'a small thing that nobody knows', ask: 'a small thing, and a letter about it', back: 'a button off somebody’s coat' }, use: {
        keep: { is: 'shelf', line: 'It is as long as a finger and has a hinge. In the evening it is open. In the morning it is shut. You have never seen it do either.' },
        ask: { is: 'show', to: `${ROOF}.tu`, says: 'Tu Yiyi looks at it through her telescope, from the wrong end. “It is the foot of a pair of dividers,” she says. “For drawing circles. It is the foot that stands still.” She stands it up on the table, and it stays there. “I have the other half,” says Tu Yiyi. “I have had it since I was a girl. I always thought that it was broken.”' },
        back: { is: 'shelf', line: 'A horn button with four holes and a bit of grey thread. The coat has gone on a journey, and has somebody in it who holds it shut with one hand.' },
      }, when: { hours: [18, 6], done: [`${ARCH}.pill`] },
      asks: ['“I cut stones,” says Cutter Ou. “I do not cut that.” It lies on the wet slate, small, dark, and as long as a finger. A man had it in a rough stone, and when he saw it he went away and left it there. The whole market has had a look at it, and each of them has said something else, and none of them would take it home.'],
      parts: [
        { is: 'marks', says: 'Ask the ones who ought to know.', marks: [
          at('fu', '“A key,” says Fu. “A tooth. A flute for a very sad mouse.” He pushes it back to you with one finger. “I would sell it as any of them. I would not like to say which.”'),
          at('rou', 'Madam Rou does not touch it. “It was made,” she says. “By somebody who took trouble. And there is no wear on it. So it was never used, or it is used by something that does not wear things out.”'),
          at('lamp', 'You hold it beside the lamp. There is a hinge in it as fine as a hair. And on the one side somebody has engraved: “the other half”.'),
        ] },
        { is: 'choose', says: '“You have it in your hand,” says Cutter Ou. “It seems to have stopped being mine.” What do you do with it?', options: [
          { id: 'keep', label: 'Keep it', says: '“Good,” she says. She wipes the slate. It is the first time that you have seen her hurry.' },
          { id: 'ask', label: 'Find somebody who knows instruments', says: 'She has the chess player write it down for you, what it weighs, and how it fell out of the stone. “Somebody who draws,” says Cutter Ou. “I would begin with somebody who draws.”' },
          { id: 'back', label: 'Find the man who left it', says: 'He is not far off. He has been sitting behind the thorn since midnight, with his back to the market. He takes it, looks at it, and shuts his hand. “Thank you,” he says. “I had just made up my mind to be sorry.” He has nothing to give you, so he twists a button off his coat.' },
        ] },
      ],
    }],
  },
];
