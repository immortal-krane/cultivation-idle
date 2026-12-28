// DRAFTS: the second layer of the Azure Cloud Foothills (docs/world-plan/improve/HOW.md): what can be done at its six new places
// beyond their first writing. The sect and the towns are azureFoothillsSect.ts. Nothing of the game may import this file.
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';
import type { Ask } from '../types';

const L = 'azureFoothills';
const PEAK = `${L}:eighthPeaksFooting`, PINE = `${L}:coldPineHollow`, KETTLE = `${L}:halfwayKettle`, KILN = `${L}:blueBowlKiln`, BONE = `${L}:witheredBoneGate`, BEES = `${L}:yusBeeCliff`;
const at = (id: string, says: string, after?: number): Mark => ({ id, says, ...(after ? { after } : {}) });
const did = (task: string): Ask => ({ did: task });
const knows = (topic: string): Ask => ({ knows: topic });
const stop = (of: string): Ask => ({ stop: `${KETTLE}.ring`, at: of });

export const MORE: More[] = [
  // ==== The Eighth Peak's Footing. Three accounts of it, and none of them is ever shown to be the right one.
  {
    id: PEAK,
    people: {
      ruan: { asks: [
        { id: 'count', ask: 'Ask how many peaks he was taught', says: '“Seven,” he says at once. You tell him that there is a book on the sect’s shelves that counts them twice. He thinks. “Did it get the same number?” he asks. You say no. “Then I was taught by the second half,” says Ruan Xiu.', when: [{ studied: `${L}:azureShelves.peaks` }] },
      ] },
      tao: {
        works: [{ is: 'gift', likes: ['honey_cake', 'steamed_spirit_rice', 'wine_plum_season', 'smoked_perch'], says: 'He breaks it in two, eats the one half, and puts the other on the lid of the stove. “For the day guards,” he says. By morning he will have eaten that as well. He always writes them an apology.' }],
        lines: [{ says: 'I have put out a fourth stool. The other two asked me who it was for, and I said it was for the look of the thing. Sit. It is the one that does not wobble.', when: [{ bond: 'tao', of: 3 }] }],
      },
    },
    things: { posts: { offers: [`${PEAK}.twelve`] } },
    newThings: [{
      id: 'middle', by: 'stair', name: 'The middle of the ring', use: 'Sit down on the grass',
      text: [
        { says: ['The grass is flat here, in a round, as if a tent had been taken up yesterday. Jiang Tao is looking the other way with all his strength.'] },
        { says: ['You know the place by now. You take your shoes off before you sit down, and only afterwards ask yourself why.'], when: [{ depth: `${PEAK}.within`, of: 3 }] },
      ],
      works: [{ is: 'dwell', ground: `${PEAK}.within`, label: 'Sit, and feel for what is not here' }],
    }],
    changed: [{ id: 'fourthStool', when: [{ bond: 'tao', of: 3 }], model: 'stoneBench', by: 'stove' }],
    tasks: [{
      id: `${PEAK}.twelve`, title: 'What was cut into the twelve', land: L, when: { done: [`${PEAK}.awake`] }, gives: { skill: 'formations', topic: `${PEAK}.ring` },
      asks: ['Everybody walks round the posts. Nobody reads them, because there is nothing left to read. But if you put your fingers where the sun does not come, there is a little.'],
      parts: [{ is: 'marks', says: 'Read each of the twelve with your fingers.', marks: [
        at('post1', 'Steps, going down. Or going up. It depends on which side the mason was standing.'),
        at('post2', 'A bowl with steam above it. The stone is a little warm there, and it hums.'),
        at('post3', 'A wavy line, with a roof underneath it. The sweeper would be pleased with this one.'),
        at('post4', 'Two hands, one of them open. It has just given something away, or it is waiting for something.'),
        at('post5', 'A deed, with a seal on a ribbon. The librarian would ask to borrow it.'),
        at('post6', 'A broom. It is the best carved of them all.'),
        at('post7', 'A row of peaks, and all of them have feet. It is just as the cook said. It hums as well.'),
        at('post8', 'Nothing. Somebody has scratched next to it, “Nothing here either,” and a date.'),
        at('post9', 'A roll of names, with the thread hanging out of it.'),
        at('post10', 'The same broom, seen from behind.'),
        at('post11', 'A broom, a ladle and a roll, side by side on one shelf. It stops humming while you read.'),
        at('post12', 'The end of a sentence. What is left of it says “until”.'),
      ] }],
      end: 'Four of them say that it sank, four that it was given away, and four that everything else moved.',
    }],
    topics: [{ id: `${PEAK}.ring`, place: PEAK, name: 'What a ring of posts is for', says: 'Three of them hold it. The others stand there so that nobody can tell which three.' }],
    grounds: [{
      id: `${PEAK}.within`, place: PEAK, name: 'The grass within the ring', dao: 'illusion', kind: 'formation',
      says: 'The wind goes round the ring and does not cross it. In the middle it is as quiet as a room, and you have to remind yourself that you are sitting in a field.',
      depths: [
        { name: 'Grass', hint: 'Sit down. It is only grass.', minutes: 3, says: 'You sit. After a while you find that your back is very straight, and your hands are in your lap. That is how one sits in other people’s houses.' },
        { name: 'A draught', when: [{ sense: 90 }], hint: 'Something here is too quick for you. Come back when your senses are keener.', minutes: 6, says: 'One blade of grass is moving, and none of the others. It goes to and fro, a finger’s breadth, as grass does that has grown up beside a door.' },
        { name: 'Which three', when: [knows(`${PEAK}.ring`), did(`${PEAK}.ring`)], hint: 'You would have to know the posts one from another first, and to have turned them once.', minutes: 10, says: 'You let go of nine of them in your mind. Nothing happens. You let go of one of the three, only a little, and the sky comes closer by the height of a ceiling. You take hold of it again quite quickly.' },
        { name: 'Somebody’s evening', when: [{ realm: 4 }, did(`${PEAK}.inside`)], hint: 'You have been inside, or you have not. And you would have to be able to sit as long as a stone does.', minutes: 15, says: 'Three people are sitting somewhere near you, and are not talking. One of them thinks that they have sunk. One thinks that they were given away. One thinks that it is the others who have gone. They have stopped arguing about it. Somebody passes the salt.' },
        { name: 'The weight of it', when: [{ realm: 6 }], hint: 'You could look for the weight of a mountain here, if you were a good deal heavier yourself.', minutes: 25, says: 'A mountain weighs something, and you feel for it. You had thought that you would find a hole. There is none. The land lies on that place as it does everywhere, not lighter and not heavier, and it does not know the answer either. You go home oddly comforted.' },
      ],
    }],
  },

  // ==== Cold Pine Hollow: jade, from the rock to the tray, and water that is too cold.
  {
    id: PINE,
    people: {
      ai: {
        lines: [{ says: 'You are on the list. Not that one. There is one for people who have been in the pool, with a column for the colour. I should like to say that I did not enjoy ruling it.', when: [{ course: `${PINE}.breaths`, tier: 1 }] }],
        works: [{ is: 'records', courses: [`${PINE}.breaths`], label: 'See the list for the pool' }],
      },
      zhong: { asks: [{ id: 'prints', ask: 'Show him the prints below his platform', says: 'You show him: a boar, two hares, and somebody with a stick. “All last night?” says Zhong Li. He looks down at them for a long time. “I was up there,” he says. “I was looking at the bridge.”', when: [knows(`${L}:townHunter.tracks`)] }] },
      fei: { offers: [`${PINE}.breaths`] },
      suhe: {
        works: [
          { is: 'judge', eye: `${PINE}.lamp`, label: 'Sit down at the sorting tray' },
          { is: 'order', maker: `${PINE}.wheel`, label: 'Have something cut from your jade' },
          { is: 'gift', likes: ['honey_cake', 'dark_honey', 'furn_clayCups', 'wine_pine_season'], says: 'She holds it up with the light behind it before she knows what she is doing. “Nothing wrong with it,” she says. She sounds a little surprised.' },
        ],
        lines: [
          { says: 'You do not squint any more. I have put a second stool at the tray. It is lower than mine, so that nobody makes a mistake about it.', when: [{ eye: `${PINE}.lamp`, of: 2 }] },
        ],
        asks: [{ id: 'sound', ask: 'Tap a piece, and tell her what you hear', says: 'It rings once and is quiet. “Well?” she says. You say that it has stopped because it had finished, and not because something stopped it. She takes the piece out of the tray and writes a higher price on it.', when: [knows(`${PINE}.jade`)] }],
      },
    },
    things: { pool: { works: [{ is: 'dwell', ground: `${PINE}.vein`, label: 'Sit by it, and feel for the vein' }] } },
    newThings: [
      { id: 'face', by: 'path', name: 'The jade face', use: 'Take up a pick', works: [{ is: 'bench', craft: 'mining', label: 'Work at the rock' }], text: [
        { says: ['A wall of grey rock behind the shed, with a tarpaulin over the best of it. The green shows only where it is wet. Somebody has written on the tarpaulin: “Along it, NOT into it.”'] },
        { says: ['You see it now without wetting it: the grain goes down from left to right, and one works along it, as one strokes a cat.'], when: [knows(`${PINE}.jade`)] },
      ] },
      { id: 'cutter', by: 'suhe', name: 'The cutting wheel', use: 'Put your foot on the treadle', works: [{ is: 'bench', craft: 'forging', label: 'Cut and polish' }, { is: 'bench', craft: 'enchanting', label: 'Cut a glyph into something' }], text: [
        { says: ['A wheel, a treadle, a bowl of wet sand. Jade is not cut. It is worn away by something patient, says Tang Suhe, and in this case that is you.'] },
      ] },
    ],
    changed: [{ id: 'greenWakes', when: [{ depth: `${PINE}.vein`, of: 2 }], model: 'greenVein', by: 'pool' }],
    tasks: [{
      id: `${PINE}.breaths`, title: 'How long, and what colour', land: L, again: true, when: { done: [`${PINE}.cold`] },
      asks: ['Fei Yao has a slate, and a stick of incense with rings scratched into it. “In to the neck,” she says, “and one ring at a time. You come out when you like. Nobody has ever got to the end of it, and I have money on you. I shall not say which way.”'],
      parts: [{ is: 'marks', inOrder: true, says: 'Stand in the pool. Come out before your hands shut.', marks: [
        { id: 'ring1' }, { id: 'ring2', after: 12 }, { id: 'ring3', after: 12, says: 'Your feet have gone. You assume that they are still down there.' }, { id: 'ring4', after: 14 }, { id: 'ring5', after: 14, says: 'A pine needle floats up to your chin, looks at you, and goes round.' },
        { id: 'ring6', after: 16 }, { id: 'ring7', after: 16, says: 'It is not cold any more. That is the moment to be careful.' }, { id: 'ring8', after: 18, says: 'The incense goes out. Nobody has thought of what comes after that.' },
      ], spoilt: { hands: 'Your hands have shut. They pull you out by the collar, and Ai Jun looks at you, and then at his column, and writes down a colour.', out: 'You are out, and into the blanket. Fei Yao rubs a ring off the slate, and will not say whether she is richer.' } }],
      course: { by: 'marks', hand: 'breath', tiers: [{ name: 'Pink', marks: 3 }, { name: 'Blue', marks: 5 }, { name: 'As blue as the potter would like', marks: 8, gives: { body: true } }] },
    }],
    topics: [{ id: `${PINE}.jade`, place: PINE, name: 'What good jade sounds like', says: 'It rings once, and does not rattle.' }],
    eyes: [{
      id: `${PINE}.lamp`, place: PINE, name: 'Tang Suhe’s tray', skill: 'mining',
      says: 'She lays one piece at a time under the lamp and folds her arms. “Say what it is,” she says. “Not what you would like it to be. That is a different trade, and it pays better.”',
      answers: [{ id: 'good', label: 'Good jade' }, { id: 'dyed', label: 'Jade, but dyed' }, { id: 'glued', label: 'Two pieces, glued' }, { id: 'glass', label: 'Glass' }],
      lots: [
        { id: 'cold', right: 'good', says: 'A plain grey-green disc. You have had it in your hand for as long as it takes to drink a cup of tea, and it is still cold.', why: 'Good jade takes its time over everything, getting warm as well.' },
        { id: 'warm', right: 'glass', says: 'A bright green ring. It was cold when you picked it up, and it is as warm as you are before you have turned it round.', why: 'Glass agrees with whoever is holding it.' },
        { id: 'holes', right: 'dyed', says: 'A bead, a fine even green. Only round the hole, where the string goes, the green is as dark as spinach.', why: 'The dye runs to wherever there is an edge, and stays there.' },
        { id: 'tock', right: 'glued', says: 'A bangle. You hang it on a finger and tap it. It says “ting”, and then something like “tk”.', why: 'It rang as far as the glue.' },
        { id: 'bubble', right: 'glass', says: 'A drop for an ear, very clear. Deep down in it is one round bubble, like a fish’s eye.', why: 'Nobody has ever breathed in a mountain. Somebody breathed in this.' },
        { id: 'cloud', right: 'good', says: 'A buckle with a cloud in it. When you hold it to the lamp the cloud has no edge anywhere. It taps like a small bell, once.', why: 'A flaw has an edge. A cloud is only weather, and it is allowed.' },
        { id: 'spirit', right: 'dyed', says: 'A toggle. She rubs it with a cloth dipped in rice spirit and shows you the cloth. The cloth is prettier than it was.', why: 'It ought not to be possible to wash the green off a stone.' },
        { id: 'streak', right: 'glued', says: 'A seal with a dark vein. You follow the vein round. On three sides it goes into the stone, and on the fourth it stops, very straight, and goes on a hair further up.', why: 'Two stones that had never met. The vein gives them away.' },
        { id: 'scratch', right: 'good', says: 'An ugly brown lump, cut open at one corner. There it is white, like fat on cold soup. A knife leaves no mark on it, only some of the knife.', why: 'White as fat and harder than the knife. The brown is only its coat.' },
        { id: 'fish', right: 'glass', says: 'A carp with every scale on it, sharp and all exactly alike. Along the belly runs a thin raised line.', why: 'It was poured. The line is where the mould shut.' },
      ],
      ranks: ['Squinter', 'Second lamp', 'Keeper of the path'], gives: [{ topic: `${PINE}.jade` }],
    }],
    makers: [{
      id: `${PINE}.wheel`, place: PINE, who: 'suhe', name: 'Tang Suhe’s wheel',
      says: '“Your own stones,” she says, “and I choose which side is up. If you want a dragon, go to the city. They have a man there who does nothing else, and you can see it in his face.”',
      makes: [
        { what: 'jade_parts', n: 2, uses: [['spirit_jade', 1], ['ironwood', 1]], hours: 4 },
        { what: 'refining_stone', n: 1, uses: [['spirit_jade', 1]], hours: 6 },
        { what: 'jade_array_flag', n: 1, uses: [['spirit_jade', 1], ['array_flag', 1]], hours: 12, bond: 1 },
        { what: 'jade_pendant', n: 1, uses: [['spirit_jade', 3], ['spirit_thread', 1]], hours: 24, bond: 2 },
      ],
      done: 'It is wrapped in a rag, and the rag is tied with a very good knot. “Do not put it in a drawer,” she says.',
    }],
    grounds: [{
      id: `${PINE}.vein`, place: PINE, name: 'The vein under the pool', dao: 'water', kind: 'element',
      says: 'You sit on the last dry step with your sleeves over your hands. Under the black water the green line lies along the stone, no wider than a finger. It does nothing at all, like somebody pretending to be asleep.',
      depths: [
        { name: 'Cold', hint: 'Sit down and look at it.', minutes: 3, says: 'It is colder on the left. You move to the right, and it is colder on the right. The cold is not in the water. It is walking about underneath.' },
        { name: 'The pull', when: [did(`${PINE}.cold`)], hint: 'You have only looked at the water. Somebody who had stood in it would know what to feel for.', minutes: 6, says: 'Your knees remember. Under the cold there is a slow pull, always the one way. While you attend to it the line grows brighter, and Zhong Li calls down from his platform to ask whether you did that.' },
        { name: 'Downhill', when: [did(`${PINE}.green`), { realm: 3 }], hint: 'You feel it as far as the wall. You would have to have gone after it once, on foot.', minutes: 12, says: 'You go along with it, sitting still: the pine, the road, the frozen well. After that it is not a line any more. It is a great many people each carrying one cup of water the same way.' },
        { name: 'Uphill', when: [{ sense: 225 }], hint: 'It must come from somewhere, too. That is a long way in, and very faint.', minutes: 20, says: 'You turn round, and go up it instead. It is dark, and then it is very dark. Somewhere under all the seven peaks it is one drop, hanging from a stone, and in no hurry. You wait until it falls. Then you may as well go home.' },
      ],
    }],
  },

  // ==== The Halfway Kettle: an inn that is really run, and tents that are never the same for long.
  {
    id: KETTLE,
    people: {
      rong: {
        works: [
          { is: 'rooms', inn: `${KETTLE}.rooms`, label: 'Ask what is free upstairs' },
          { is: 'supply', house: `${KETTLE}.pantry`, label: 'Ask what the pantry is short of' },
          { is: 'gift', likes: ['honeyed_rice', 'dark_honey', 'smoked_perch', 'furn_clayBowlThumb'], says: '“What is this? What have you done?” says Innkeeper Rong. You have not done anything. She looks at it, and at you. “Boots,” she says, and goes into the pantry, and is there for a little while.' },
        ],
      },
      gui: { asks: [
        { id: 'talk', ask: 'Ask how he comes by his news', says: 'You sit still where people are eating, and you do not ask. Whoever has seen something will tell the soup. What I hear I pass on, and then it is on your map as a guess. Only a guess, mind: I carry sacks. Whether it is true you have to go and see.' },
        { id: 'hidden', ask: 'Ask how one finds what is hidden', says: 'Three ways. Somebody tells you. Or you do a person a good turn, and there turns out to be a door behind them. Or you grow into it: you go past a wall for a year, and one day your teeth itch. So walk your old roads again now and then. They stay the same, and you do not.', when: [did(`${KETTLE}.parcel`)] },
        { id: 'teeth', ask: 'Tell him that your teeth itch', says: '“Where?” he says at once. You tell him. He counts on his fingers. “The posts at the flat place. An arch in Cloudrest. The back wall of the cold pool. Everybody who gets strong comes in here and tells me the same three, and holds their jaw. You had better go and see what they want.”', when: [{ sense: 90 }] },
        { id: 'sect', ask: 'Ask what the sect wants of people', says: 'Legs, first. They have one stair, and they look at how you come up it. After that it is like any house: carry something, be on time, and do not explain to the cook. At the foot there is a woman with a book who will tell you whether it is worth your while to climb.' },
      ] },
      humming: { lines: [{ says: 'You did not wave your arms. You breathed out through your nose. Who told you that? She has gone and sat on the side that is nearer to you, and I have had her for six years.', when: [knows(`${BEES}.bees`)] }] },
    },
    things: {
      stove: { works: [{ is: 'bench', craft: 'cuisine', label: 'Cook at the left-hand stove' }] },
      tents: { text: [
        { says: ['Pepper this time. You smell it from the road. The dentist is working with his eyes shut, and says that it makes no difference.'], when: [stop('pepper')] },
        { says: ['The seed people are here, and nobody else can hear himself, for they have brought their hens.'], when: [stop('seeds')] },
        { says: ['Hides are hanging between the tents, and the dogs of the whole road are sitting in a half circle in front of them, very well behaved.'], when: [stop('furs')] },
        { says: ['Paper, in bales, under two layers of canvas. The paper seller goes round every quarter of an hour and looks at the sky as if it owed him something.'], when: [stop('paper')] },
      ] },
    },
    newPeople: [
      { id: 'pepper', by: 'tents', name: 'The pepper woman', who: 'Everybody in front of her is crying.', look: 'townswoman', hours: [8, 19], seen: [stop('pepper')], serves: ['trade'], goods: ['bloodvine', 'serpent_gall', 'toad_venom'], lines: [
        { says: 'Do not breathe in. Now you may. No, I said now, and you did it before.' },
        { says: 'You held your breath from the gate on! I saw you. That is an old customer, I said to my mule, that one has been burnt before.', when: [{ met: 'pepper', days: 2 }] },
      ] },
      { id: 'seeds', by: 'tents', name: 'A seedsman with hens', who: 'He sells seed, and keeps an eye on the hens, who would like some.', look: 'townsman', hours: [8, 19], seen: [stop('seeds')], serves: ['trade'], goods: ['spirit_rice', 'spirit_grass', 'dew_lotus', 'spring_silt'], lines: [
        { says: 'All of it comes up. What comes up is another matter. I only promise that you will not be bored.' },
        { says: 'You know what a seed is waiting for? Then why do you buy from me? You could talk to a stone until it had leaves.', when: [knows(`${L}:townFarming.sprout`)] },
      ] },
      { id: 'furs', by: 'tents', name: 'A fur trader from the north', who: 'He is too hot, and has been since he came down from Frostpeak.', look: 'merchant', hours: [8, 19], seen: [stop('furs')], serves: ['trade'], goods: ['rabbit_fur', 'wolf_pelt', 'beast_hide_robe'], lines: [
        { says: 'You call this a winter? I am not saying anything against it. I am only asking what you call it.' },
        { says: 'You again, and in the same coat. I respect it. I should like to sell you another, but I respect it.', when: [{ met: 'furs', days: 2 }] },
      ] },
      { id: 'paper', by: 'tents', name: 'A paper seller', who: 'He looks at the sky every quarter of an hour.', look: 'scholar', hours: [8, 19], seen: [stop('paper')], serves: ['trade'], goods: ['talisman_paper', 'xuan_sheet', 'cloud_silk_sheet', 'pine_soot_inkstick'], lines: [
        { says: 'Is that a cloud? No, there, over the barn. You have younger eyes. Say that it is a bird.' },
        { says: 'A boy up at the bee cliff has bought half the bale. He put his hand out through a hole in a door, with the money in it. It was the best conversation I have had this month.', when: [did(`${BEES}.drawings`)] },
      ] },
      { id: 'meng', by: 'rong', name: 'Carter Meng', who: 'He has room for one more, and says so to the horse.', look: 'porter', hours: [6, 19], works: [{ is: 'ride', line: `${KETTLE}.cart`, label: 'Ask for a place on the cart' }], lines: [
        { says: 'There is a place next to me, and there is a place on the turnips. The turnips are softer. I have tried both.' },
        { says: 'You can have the reins as far as the bend, if you like. She knows the way. It is only so that somebody is holding them.', when: [{ met: 'meng', days: 3 }] },
      ] },
    ],
    changed: [
      { id: 'pepperStall', when: [stop('pepper')], model: 'stallD', by: 'tents' }, { id: 'seedBaskets', when: [stop('seeds')], model: 'goodsBaskets', by: 'tents' },
      { id: 'furRack', when: [stop('furs')], model: 'hideRack', by: 'tents' }, { id: 'paperCrates', when: [stop('paper')], model: 'goodsCrates', by: 'tents' },
      { id: 'pantryJars', when: [{ supplied: `${KETTLE}.pantry`, of: 2 }], model: 'goodsJars', by: 'stove' },
    ],
    roams: [{ id: `${KETTLE}.ring`, place: KETTLE, name: 'The ring of tents', days: 3, stops: [
      { id: 'pepper', near: 'The pepper woman is at the Kettle.', says: 'Whoever comes from the east has red eyes, and swears that it was the dust.' },
      { id: 'seeds', near: 'The seed people are at the Kettle.', says: 'You will hear the hens from the bend.' },
      { id: 'furs', near: 'The fur trader is at the Kettle.', says: 'He has come down with the snow and gone on past it.' },
      { id: 'paper', near: 'The paper seller is at the Kettle.', says: 'If it rains he will be gone by noon.' },
    ] }],
    rides: [{
      id: `${KETTLE}.cart`, place: KETTLE, name: 'Carter Meng’s cart', by: 'cart', fare: 2, hours: [6, 19],
      says: 'Two horses’ worth of cart, and one horse. He goes when the turnips are on, and he goes where the horse is used to going. “I could turn left at the bend,” says Carter Meng. “We should have to talk to her about it first.”',
      stops: [{ place: `${L}:townCloudrest`, name: 'Cloudrest City, by the east gate' }, { place: `${L}:townMerchant`, name: 'Merchant town, the caravan yard' }, { place: BEES, name: 'The big stone below the bee cliff' }],
      talk: [
        '“She was a race horse,” he says. You look at the horse. “For one day,” says Carter Meng.', 'He sings. It is a song with forty verses. The horse walks faster from the ninth on.', 'You pass a man going the other way. “Good load,” says the man. “Good load,” says Carter Meng. They have said it every day for eleven years.',
        'He tells you what is wrong with every gatepost on this road. He is right about all of them.', '“People ask me whether I am not lonely,” he says. He thinks about it as far as the milestone. “They always ask when I have somebody with me.”', 'There is a hole in the road that he goes round without looking. “It was mended last year,” he says. “She does not believe it.”',
      ],
    }],
    inns: [{
      id: `${KETTLE}.rooms`, place: KETTLE, name: 'The rooms at the Kettle',
      rooms: [
        { id: 'stairs', name: 'The room under the stairs', price: 1, says: 'It is as long as you are, if you are not very long. All night people go up over your head, and by midnight you can tell them by their feet.' },
        { id: 'yard', name: 'The corner room over the yard', price: 3, says: 'Two windows. From the one you see who is coming, and from the other, who is leaving without having paid. She likes to put people here whom she trusts to shout.' },
        { id: 'back', name: 'The room at the end of the passage', price: 8, quiet: true, says: 'It has a door that shuts, and a second door before it, which was the first son’s idea. You do not hear the kitchen. She says that this is what it costs so much for.' },
        { id: 'own', name: 'Your room', price: 1, when: [{ standing: 4 }], quiet: true, says: 'It is not on the board. There is a hook with nothing on it, a blanket that was not bought, and on the sill a row of things that you have left behind, one from every time.' },
      ],
      book: [
        '“Came for one night. The bed was honest. Stayed for three because of a card game that I was not in.”', '“The mistress was right about my boots.” Below it: “OF COURSE SHE WAS.”', '“A goat looked at me until morning. I have decided to go home and apologise to my brother.”', '“To whoever has the room over mine: she will not marry you. You have practised it a hundred times. Ask her differently.” And beneath: “I did. She will.”',
        '“Nothing happened here, and I should like to thank everybody for it.” It is signed by a captain of the border guard.', '“I counted the stairs. There are thirty-one.” In a child’s hand, further down: “I KNOW.”', '“Do not eat what is on the stove for the man who left in a temper. He came back.”', '“I have slept in palaces.” The rest of the page is empty. Somebody has drawn a very small bowl of noodles on it.',
      ],
    }],
    supplies: [{
      id: `${KETTLE}.pantry`, place: KETTLE, name: 'The pantry of the Kettle',
      says: '“I do not need anything,” says Innkeeper Rong. Behind her the pantry door is open, and one can see right through to the wall.',
      wants: [
        { goods: [['spirit_rice', 12], ['beast_meat', 4]], says: 'There are twenty coming from Red Dust, and eleven of them are porters. That is not twenty, that is forty.' },
        { goods: [['pale_honey', 3], ['spirit_rice', 6]], says: 'Somebody has asked for something sweet. I said that this was an inn. But now I have been thinking about it.' },
        { goods: [['willow_perch', 4], ['rice_vinegar', 2]], says: 'Fish. They get tired of noodles. They have not said so, but they look at them.' },
        { goods: [['furn_clayCups', 3], ['medicine_jar', 2]], says: 'Cups. Do not ask me where they go. I believe that people take them for company.' },
        { goods: [['spirit_wood', 10], ['pine_resin', 3]], says: 'Wood, and something to light it with. Second Rong says that there is enough. Second Rong is cold every morning and does not know why.' },
        { goods: [['herb_braised_meat', 1], ['smoked_perch', 3]], says: 'Something that I have not cooked myself. Only once. I want to sit down and find fault with it.' },
      ],
      ranks: ['Somebody who brings things', 'A friend of the pantry', 'Goes in without knocking'],
      thanks: ['She counts it, and counts it again, and finds nothing wrong. It puts her out for the whole evening.', '“Put it where it goes,” she says. You know where it goes. Behind you Third Rong tells somebody that you are allowed to.', 'She does not look at what you have brought. She has moved the good knife to where you can reach it. Nobody has been told of it, but the whole house has seen.'],
    }],
  },

  // ==== The Blue Bowl Kiln: which clay, what fire, and who has to live with the pot.
  {
    id: KILN,
    people: {
      sun: {
        offers: [`${KILN}.heaps`],
        works: [{ is: 'supply', house: `${KILN}.houses`, label: 'Ask what people have ordered' }, { is: 'order', maker: `${KILN}.bench`, label: 'Have her make you something' }],
        lines: [{ says: 'You looked through the hole and said “not yet”. Do you know how long I was married before he said “not yet”, and was right?', when: [{ eye: `${KILN}.watch`, of: 2 }] }],
        asks: [{ id: 'terraces', ask: 'Tell her of the nine heats of the terraces', says: '“And nobody uses the fourth,” you say. She puts down the bowl. “We do not either,” she says. “The fourth door. My mother said that it sulks. I thought that it was only ours.” She wipes her hands, and looks up the hill.', when: [knows('emberWastes:pillTerraces.terraceFire')] }],
      },
      guang: { asks: [{ id: 'quality', ask: 'Ask how he tells a good pot', says: 'Hold it by the foot and flick the lip. If it sings, it is whole. If it says “tock”, there is a crack that has not told anybody yet. Then drink out of it. If you do not notice the lip, it is a good lip. She says that they are blue as well.' }] },
      lai: {
        works: [{ is: 'gift', likes: ['honey_cake', 'steamed_spirit_rice', 'goose_feather', 'bamboo_flute'], says: '“For me?” says Lai Xi. He looks round for whoever else might be meant. Then he puts it inside his shirt, on the side away from the kiln.' }],
        lines: [{ says: 'They have put three of mine on the table by the road. With a sign. It says “apprentice”, and it says it quite large, but somebody bought one, and he had read the sign.', when: [{ won: `${KILN}.table` }] }],
      },
    },
    newThings: [
      { id: 'spyhole', by: 'kiln', name: 'The spy hole', use: 'Look at the fire', works: [{ is: 'judge', eye: `${KILN}.watch`, label: 'Say what the fire wants' }], text: [
        { says: ['A hole as wide as a plum, with a plug of clay in it on a wire. She has let you take out the plug. You are to look, say what you see, and put it back, and all of that in one breath.'] },
        { says: ['Straw, then cherry, then the white that ruins everything. You no longer need the breath. Lai Xi asks you what colour it is, from five steps away, with his back to it.'], when: [knows(`${KILN}.fire`)] },
      ] },
      { id: 'fourth', by: 'kiln', name: 'The fourth door of the kiln', use: 'Put a hand on it', hidden: { until: [knows('emberWastes:pillTerraces.terraceFire'), { craft: 'clay', rank: 2 }] }, offers: [`${KILN}.fourth`], text: [
        { says: ['It is the only door on the hill without soot over it. Inside stands a broom, and a jar of pickles that nobody has owned up to.'] },
        { says: ['There is soot over it now, a little, like a first moustache. The pickles have been moved to the fifth.'], when: [did(`${KILN}.fourth`)] },
      ] },
      { id: 'trestle', by: 'cart', name: 'The long table by the road', use: 'See what has come out', hidden: { until: [{ event: 'kilnDay' }] }, works: [{ is: 'contest', contest: `${KILN}.table`, label: 'Set out something of your own' }], text: [
        { says: ['Planks on trestles, and on them whatever came out this morning, still warm underneath. At the left end stand the potter’s, and nobody dares to touch those. At the right end is a card: “Others.”', 'Sun Guang goes along behind it with one fingernail. He flicks each of them once and says “yes”, or says nothing.'] },
      ] },
    ],
    newPeople: [{ id: 'wife', by: 'cart', name: 'The buyer’s wife', who: 'She only takes the ones that leaned.', look: 'townswoman', hours: [8, 17], seen: [{ event: 'kilnDay' }], works: [{ is: 'order', maker: `${KILN}.leaners`, label: 'Swap something straight for one of hers' }], lines: [
      { says: 'He buys what is right, and it goes to the city, and one never hears of it again. Mine I get letters about.' },
      { says: 'Somebody wrote to me about the vase that listens. They have put it next to the bed. They say that they sleep better, and that they have begun to say good night to it.', when: [{ met: 'wife', days: 2 }] },
    ] }],
    changed: [
      { id: 'fourthSoot', when: [did(`${KILN}.fourth`)], model: 'kilnChimney', by: 'fourth' },
      { id: 'laiShelf', when: [{ won: `${KILN}.table` }], model: 'goodsRackWarm', by: 'lai' },
    ],
    tasks: [
      {
        id: `${KILN}.heaps`, title: 'Which heap for this one', land: L, again: true, pay: { itemId: 'blue_clay' }, when: { hours: [6, 18] },
        asks: ['There are four heaps of clay under the lean-to, each under its own wet sack. To you they are all mud. “I have only the one pair of hands today,” says the potter. “I shall tell you what it has to do, and you bring me what it is made of.”'],
        parts: [{ is: 'guess', says: 'Which heap do you take it from?', tries: 2, wrong: 'She pinches it, and puts it back into your hand, and closes your fingers over it. “That would make a very good something else,” she says.', among: [
          { id: 'blue', label: 'The smooth blue', tell: '“It is for a bowl. She is getting married, and wants to be able to see the lamp through it.” Something that takes the wheel thin, then, and does not tear.' },
          { id: 'gritty', label: 'The one with grit in it', tell: '“It is a pot for the fire. Over the flame every day, and then somebody will put it down on wet stone.” Something with bones in it, that does not mind being startled.' },
          { id: 'red', label: 'The red from the road', tell: '“Forty roof tiles. He will never look at them again in his life, and nor will you.” Something that there is plenty of.' },
          { id: 'black', label: 'The black, that smells of the marsh', tell: '“A jar for wine, to stand in a cellar for ten years and be left in peace.” Something so tight that not even a smell gets out.' },
        ] }],
        end: 'She throws it on the wheel with a slap, and it stands up between her hands like somebody who has heard their name. “Take a lump for yourself,” she says. “You carried it.”',
        later: { asks: ['“Wet hands? Good,” says the potter. “I have something else today. Listen what it has to do, and then bring me the right one.”'], ends: ['It goes up between her hands without a wobble. She gives you a lump to take along.', '“He would have brought the red,” she says, with a look across the yard. “He says they all feel alike when they are happy.”', 'She has started before you have put the sack back on the heap.'] },
      },
      {
        id: `${KILN}.fourth`, title: 'The heat that nobody uses', land: L, when: { craft: { is: 'clay', rank: 2 } },
        keep: 'a small black cup that will not get cold', use: { is: 'shelf', line: 'A small black cup. Tea stays warm in it until you have finished what you were saying.' },
        asks: ['Nine heats on the terraces, and the fourth is empty there. Ten doors on this hill, and the fourth has a broom in it. It is too hot for biscuit and too cool for glaze. “It is good for nothing,” says the potter. “Unless there is something that nobody has thought of. I have had forty years, and I have not thought of it.”'],
        parts: [
          { is: 'marks', inOrder: true, says: 'Take out the broom, and put in one cup with nothing on it.', marks: [{ id: 'fourthDoor' }, at('stack', 'You set it in the middle. It looks as if it were waiting to be called in.'), { id: 'hold', after: 30, says: 'Neither straw nor cherry. It is the colour of the inside of an eyelid. You keep it there. It wants to go either way.' }] },
          { is: 'choose', nextDay: true, says: 'It is black all through, and you can hold it with tea in it that is boiling. The potter turns it over six times. “And what do we call that?” she says.', options: [
            { id: 'sulk', label: 'The sulker', says: '“It was not sulking,” says the potter. “It was thinking.” She writes it over the door all the same. Now nobody will use it for pickles.' },
            { id: 'mother', label: 'Her mother’s heat', says: 'She does not say anything. She goes up the hill and stands in front of the fourth door with her arms hanging. Then she comes back and wants to know how long you held it, exactly.' },
            { id: 'nothing', label: 'It need not be called anything', says: '“You sound like him,” she says. Her husband has the cup at his ear. “It does not sing,” he says. “It hums, with its mouth shut.”' },
          ] },
        ],
      },
    ],
    topics: [{ id: `${KILN}.fire`, place: KILN, name: 'The colour of a kiln', says: 'Straw, then cherry, then the white that ruins everything.' }],
    eyes: [{
      id: `${KILN}.watch`, place: KILN, name: 'What the fire wants', skill: 'forging',
      says: 'You take out the plug and look. The potter stands beside you with her arms folded, and does not look. She is watching your ear, to see whether it gets red.',
      answers: [{ id: 'feed', label: 'Feed it' }, { id: 'wait', label: 'Leave it alone' }, { id: 'less', label: 'Shut the damper, quickly' }, { id: 'done', label: 'Stop. It is done.' }],
      lots: [
        { id: 'brown', right: 'feed', says: 'A dull red, like a brick in the evening. You can see the pots, because they are darker than what is round them.', why: 'As long as the pots are darker than the fire they are still cold inside.' },
        { id: 'straw', right: 'feed', says: 'It is the yellow of old straw, down at the bottom. Further up it is only red. Smoke is coming out of the seventh door and going nowhere in particular.', why: 'Straw at the foot and red at the head: the hill is only half awake.' },
        { id: 'cherry', right: 'wait', says: 'Cherry, everywhere, from the first door to the last. The pots have the same colour as the air. You see them only because they do not move.', why: 'When you cannot tell pot from fire, both are where they should be. Now it needs time and not wood.' },
        { id: 'white', right: 'less', says: 'There is a white place on the left, as small as a coin, and it hurts to look at. The bowl beside it has begun to lean.', why: 'White is the one that ruins everything. A bowl that leans has heard it already.' },
        { id: 'ring', right: 'done', says: 'She has hooked out a small ring of clay on a wire. It is as shiny as a wet plum, and when it drops into the bucket it says “ping”.', why: 'The ring went through what the bowls went through. When it shines, so do they.' },
        { id: 'dull', right: 'wait', says: 'The ring on the wire is grey, and as dull as a stone. The fire is cherry, and steady, and purring a little.', why: 'The colour is right and the glaze has not run yet. There is nothing to do but to go on being right.' },
        { id: 'roar', right: 'less', says: 'It roars. A flame as long as an arm is standing out of the top of the chimney, and Lai Xi has gone to look for something behind the house.', why: 'A flame out of the top is wood that you are burning for the birds, and in a moment the white comes.' },
        { id: 'black', right: 'feed', says: 'Black smoke, thick as wool, and then all at once none. Through the hole it is a sleepy red. Somebody has been telling a story and forgotten the wood.', why: 'First it choked, and then it went hungry. Give it a little, and dry.' },
        { id: 'tears', right: 'done', says: 'On the lip of the nearest bowl hangs a drop, fat and blue, and it has just stopped moving.', why: 'When it has run as far as a drop and no further, you stop. One stick more and it drips.' },
        { id: 'cough', right: 'wait', says: 'Yellow and cherry, going over into one another. There is a crack from inside, like a knuckle. Everybody has jumped. The colour has not changed.', why: 'It was one pot, and it would have cracked on somebody’s table. A fire that keeps its colour is all right.' },
      ],
      ranks: ['Red ear', 'Fire watcher', 'May open the door'], gives: [{ topic: `${KILN}.fire` }],
    }],
    makers: [
      {
        id: `${KILN}.bench`, place: KILN, who: 'sun', name: 'From the potter’s own wheel',
        says: '“I can do it for you,” says Sun Meizhen, “or I can show you how, and you do it badly. The first costs money. I only mention it.”',
        makes: [
          { what: 'medicine_jar', n: 2, uses: [['blue_clay', 4]], hours: 4 }, { what: 'roof_tile', n: 6, uses: [['blue_clay', 3]], hours: 4 },
          { what: 'wine_jar', n: 1, uses: [['blue_clay', 3]], hours: 8 }, { what: 'furn_clayVase', n: 1, uses: [['blue_clay', 2]], hours: 8 }, { what: 'furn_clayBowlWhole', n: 1, uses: [['blue_clay', 2]], hours: 12, bond: 2 },
        ],
        done: 'It is on the end of the rack, with your foot chalked beside it. “Mind the one next to it,” she says. “That one is somebody’s mother’s.”',
      },
      {
        id: `${KILN}.leaners`, place: KILN, name: 'One straight for one that leaned',
        says: 'She has a basket of her own under the table. “I do not buy, I swap,” says the buyer’s wife. “Something of yours that is as it should be, for something of mine that is not. A little for the straw. You will find that you have the better of it.”',
        makes: [
          { what: 'furn_clayVase', n: 1, uses: [['furn_clayCups', 1]], hours: 1 }, { what: 'furn_clayBowlThumb', n: 1, uses: [['furn_clayBowlWhole', 1]], hours: 1 }, { what: 'furn_clayLamp', n: 1, uses: [['medicine_jar', 1], ['beeswax', 1]], hours: 1 },
        ],
        done: 'It is wrapped in so much straw that it might be a hen. “It leans to the left,” she says. “Put it where there is something on the left worth leaning to.”',
      },
    ],
    contests: [{
      id: `${KILN}.table`, place: KILN, name: 'The end of the table marked “Others”', on: { event: 'kilnDay' }, by: { craft: 'clay' },
      says: 'Whoever has fired here in the last ten days may put one pot on the table. People go along, pick up, put down. When the carts are loaded the potter looks to see which has been picked up most often, and that is all there is to it.',
      turns: [
        { says: 'You have three that would do. Sun Guang flicks each of them and does not say what he thinks. The first said “ting”. The second said “ting” and went on saying it. The third said “tock”.', options: [
          { id: 'first', label: 'The first', by: 4, says: '“A good plain pot,” he says. “Nobody will be cross with it.”' },
          { id: 'second', label: 'The one that went on', by: 15, says: 'He listens until it is quite finished. “That one is not in a hurry to be anything else,” he says.' },
          { id: 'third', label: 'The third, which is the prettiest', by: -8, says: '“As you like,” says Sun Guang. He moves a little further down the table.' },
        ] },
        { says: 'Where does it stand? The sun comes from the left. On the right is a very large jug.', options: [
          { id: 'jug', label: 'Beside the jug, for company', by: -3, says: 'It is a splendid jug. Two people have admired it already, and have leant over yours to do so.' },
          { id: 'edge', label: 'At the edge, where a hand comes past', by: 12, says: 'The first one picks it up while she is talking to somebody else. She goes on talking. She does not put it down.' },
          { id: 'box', label: 'On a box, higher than the others', by: 2, says: 'Everybody looks up at it. Nobody likes to touch it.' },
        ] },
        { says: 'A man has found the place where your thumb slipped. “What is that?” he asks.', options: [
          { id: 'thumb', label: '“My thumb.”', by: 12, says: 'He puts his own into it. It fits. He stands there for a while with his thumb in your pot, and his face changes.' },
          { id: 'meant', label: '“It is meant to be like that.”', by: 3, says: '“Ah,” he says, as one does in front of paintings, and goes on to the jug.' },
          { id: 'sorry', label: 'Take it back, and say that you are sorry', by: -6, says: 'He had been about to ask what it cost.' },
        ] },
      ],
      rivals: [
        { name: 'Lai Xi', strength: 34, says: 'He has put his at the very back and turned the sign to the wall.' },
        { name: 'A niece of the buyer', strength: 46, says: 'She makes only frogs. They are very good frogs.' },
        { name: 'A brickmaker from Kilnrow', strength: 62, says: 'He says that he has only come to look. He has brought it in his coat.' },
        { name: 'Sun Meizhen’s old master', strength: 84, says: 'Eighty-one, and came on foot. He sends one pot a year. It is always the same pot, and always a little better.' },
      ],
      gives: { item: 'furn_clayVase' },
      won: 'Yours has been picked up forty-one times. The potter tells it to you like a doctor. “It is only a table,” she says. Then she takes the card that says “Others”, and moves it one pot to the right.',
      placed: 'It was picked up a good many times, and put down again with care. “That is most of it,” says Sun Guang. “The putting down.”',
      last: 'Three people have picked it up, and one of them was looking for the price of the jug. “They were all of them mine, once,” says the potter, and gives it back to you wrapped.',
    }],
    supplies: [{
      id: `${KILN}.houses`, place: KILN, name: 'What people have ordered',
      says: 'A slate hangs by the door, with the names of households from here to Cloudrest and what each has broken. “I cannot do them all,” says the potter. “If you have something of your own that would do, put your foot under it and take it off my slate.”',
      wants: [
        { goods: [['medicine_jar', 4]], says: 'Qin Ruomei in Cloudrest. Four small jars that shut. She writes that the last ones shut as well, but only from the inside.' },
        { goods: [['roof_tile', 10]], says: 'The joiner’s roof. He made it himself, out of wood, and it is very beautiful, and it rains in.' },
        { goods: [['furn_clayCups', 3]], says: 'The Halfway Kettle. “Cups,” it says, and the brush has gone through the paper.' },
        { goods: [['wine_jar', 2], ['jar_seal', 2]], says: 'For the mother in the farming village. Her son has come home, and it turns out that he can make wine.' },
        { goods: [['furn_clayLamp', 2]], says: 'Two lamps for the watch in Cloudrest. They want them to stand still when somebody jumps up.' },
        { goods: [['furn_clayBowlThumb', 1], ['furn_clayBowlCracked', 1]], says: 'Somebody has written: “Not a good one, please. A good one makes me nervous.”' },
      ],
      ranks: ['A foot on the slate', 'Asked for by name', 'Half of the slate'],
      thanks: ['She wipes a line off the slate with her sleeve, and looks at the gap as if a window had been opened there.', '“They have asked who the foot is,” she says. “I said that it was attached to somebody.”', 'She has drawn a line down the middle of the slate. On the left it says “Sun”. On the right there is only a foot.'],
    }],
  },

  // ==== The Withered Bone Gate: getting ready, and those who were here before.
  {
    id: BONE,
    people: {
      luKe: {
        works: [{ is: 'borrow', lender: `${BONE}.box`, label: 'Ask what he has in the box' }],
        lines: [
          { says: 'I have copied it out, all of it. It goes in front of mine. So the list is a hundred and forty years longer than it was last market, and I shall need a bigger tent.', when: [{ chose: `${BONE}.before`, as: 'tell' }] },
          { says: 'Fang Ren says that there is a warm draught out of the rib some evenings, and that it smells of ink. I told him that it was me. It was not me. I should like you to know that I have not asked.', when: [{ chose: `${BONE}.before`, as: 'add' }] },
        ],
        asks: [{ id: 'open', ask: 'Ask when it opens', says: 'Every six hours by the clock, for an hour and a half. The seal says it better than I can. When the lines on the stone stand apart, one goes in. When they close up, one ought to have come out.' }],
      },
      fang: { offers: [`${BONE}.kit`], lines: [{ says: 'They have begun to come to me with their packs open. They hold them out, like children with their hands before supper. I have not asked for that. Somebody has been talking.', when: [{ did: `${BONE}.kit` }] }] },
      que: { asks: [{ id: 'need', ask: 'Ask what one really needs', says: 'Something for a cut. Something for when your head goes round. A light, dear, because it is a bone, and a bone is dark. And you eat before, not in there. People sit down to eat in there. It is very quiet, and they feel that they are being watched, and they are.' }] },
    },
    newPeople: [
      { id: 'boots', by: 'bench', name: 'Pan Yi, in new boots', who: 'He has three swords and is waiting to be let in. He has written a poem, in case.', look: 'swordMale', hours: [6, 20], lines: [
        { says: 'Third from the front, today! I have been third from the front since the day before yesterday. I keep letting people past. One ought to be polite.' },
        { says: 'It was darker than it is. I mean that it was darker than dark. And I had a light! There were four from Reedmoor sitting on a stair in there, holding hands. They had had one too, and dropped it. I came out with four people on my belt. I have not drawn one of the swords.', when: [{ chose: `${BONE}.kit`, as: 'light' }] },
        { says: 'Look, that is where it was, from there to there. “Clean cloth,” I said, quite loudly, and wound it round, and was so pleased with myself that I forgot to faint. Que says that it will leave a line. I hope so. I have only the one.', when: [{ chose: `${BONE}.kit`, as: 'cloth' }] },
        { says: 'I got as far as the first stair, and something growled, and it was not me. For the first time in three days it was not me! So I turned round and came out. I should never have heard it. I am going in again on the eighth, after breakfast.', when: [{ chose: `${BONE}.kit`, as: 'rice' }] },
        { says: 'I did not go in. I held the string. An old woman showed me how. Do you know that one can feel them through it? One was frightened, at about noon, and I gave it a small pull, and he pulled back. He came and shook my hand afterwards. I am holding it tomorrow as well.', when: [{ chose: `${BONE}.kit`, as: 'string' }] },
      ], asks: [
        { id: 'poem', ask: 'Ask about the poem', says: '“O mother, when the” is how it begins. In the third verse I am lying in my blood, and thinking of her. She has read it. She says that the metre limps, and have I got a clean shirt.' },
        { id: 'poemAfter', ask: 'Ask whether there is a fifth verse', says: 'There is. It has soup in it. My mother says that it is the first one that she believes.', when: [{ did: `${BONE}.kit` }] },
      ] },
      { id: 'soup', by: 'bench', name: 'A man with a soup barrow', who: 'He follows whatever opens at regular hours.', look: 'townsman', hours: [6, 20], comes: { oneIn: 3 }, serves: ['trade'], goods: ['steamed_spirit_rice', 'roast_beast_meat', 'bone_broth', 'vitality_pill'], lines: [
        { says: 'Before or after? Before is rice. After is broth. If you do not know yet which of the two you are, sit down.' },
        { says: 'I do two gates, a tide and an execution of a tax. This is the friendliest. They come out so hungry, and so pleased to see a barrow.', when: [{ met: 'soup', days: 2 }] },
      ] },
      { id: 'grandmother', by: 'greatRib', name: 'An old woman with a stick', who: 'She went in when she was fourteen. She has come to look at her name.', look: 'oldWoman', hours: [8, 17], comes: { oneIn: 4 }, lines: [
        { says: 'It was up there. No, higher. I must have been taller, or else they have put the ground up.' },
        { says: 'You have found the old list? Then read it to me. Not all of it. I am in the last part, where the writing gets better.', when: [did(`${BONE}.before`)] },
      ], asks: [
        { id: 'then', ask: 'Ask what it was like in her day', says: 'There was no list and no tent. One of us held a string, and the others went in with the end of it. I held the string. People say, ah, so you did not go in. I went in on the last day. When you have held the string for a week you know very well what is on the other end.' },
        { id: 'kneel', ask: 'Ask about the little figures', says: 'Those! We used to do them on our knees, for a joke, in a row, before we went in. Then one of us did it inside, when something large went over his head. After that it was not a joke, and we did it every morning.', when: [knows(`${BONE}.stances`)] },
      ] },
    ],
    newThings: [
      { id: 'figures', by: 'seal', name: 'Little figures, low on the bone', use: 'Kneel down and look', works: [{ is: 'dwell', ground: `${BONE}.kneeling`, label: 'Do as they do' }], text: [
        { says: ['A row of people no longer than your finger, scratched into the foot of the gate. Everybody takes them for children’s work, because they are where a child would put them.', 'All of them are kneeling. None of them is praying.'] },
        { says: ['You know them by now: the one who ducks, the one who turns, the one who has got hold of something’s leg. Whoever cut them was on their knees as well. You can tell by the height.'], when: [knows(`${BONE}.stances`)] },
      ] },
      { id: 'hollow', by: 'greatRib', name: 'The inside of the rib', use: 'Hold up the lamp', hidden: { until: [{ lent: `${BONE}.box.lamp` }], hint: 'The rib is hollow, and as dark as a boot. Lu Ke keeps a lamp in his box.' }, offers: [`${BONE}.before`], text: [
        { says: ['The lamp goes in a good deal further than your arm would. There is writing all the way up, in columns, as neat as a shop’s.'] },
      ] },
    ],
    tasks: [{
      id: `${BONE}.kit`, title: 'One thing more, and then he goes in', land: L, sub: 'Fang Ren', gives: { item: 'minor_healing_pill' }, when: { hours: [6, 20], done: [`${BONE}.list`] },
      asks: ['“They all have everything,” says Fang Ren. “Ask them. So I do not ask them any more, I look.” He nods toward a tall one in new boots, who has let everybody past him since the day before yesterday. “He will go in tomorrow, because by then it will embarrass him not to. There is room for one more thing in that pack. I should like somebody else to say which, for once. I have been right for thirty years, and it is lonely.”'],
      parts: [
        { is: 'marks', says: 'Have a good look at him first.', marks: [
          at('packOpen', 'Three swords, a sack for the bones, and a poem to his mother in four verses. He holds the pack open for you, and looks away, as one does at the doctor’s.'),
          at('packFace', 'There is a growl. His hand goes to one of the swords. It was his own stomach. He was too excited for breakfast, he says, and for the supper before it.'),
          at('packSeam', 'He shows you how he will go in: three steps, very straight, chin up. He walks into the bench. It is standing in full sunshine.'),
        ] },
        { is: 'choose', says: 'There is room for one thing. Which?', options: [
          { id: 'light', label: 'A lamp, with the wick trimmed', says: '“I can see in the dark,” says Pan Yi. Fang Ren only looks at the bench. Pan Yi takes the lamp.' },
          { id: 'cloth', label: 'Clean cloth, as long as his arm', says: '“I do not intend to be hit,” says Pan Yi. “Nobody intends it,” says Fang Ren, and lays it on the very top, over the poem.' },
          { id: 'rice', label: 'Rice, and he eats it here', says: 'He eats it standing. Then he eats it sitting down. By the second bowl his hands have stopped shaking, and he looks at them. “I thought that I was a coward,” he says.' },
          { id: 'string', label: 'Nothing. Let him hold the string', says: 'It is quite still. Pan Yi goes red, and then he goes white. Then, very slowly, his shoulders come down from beside his ears. “Is that allowed?” he asks.' },
        ] },
        { is: 'marks', nextDay: true, says: 'The lines on the stone stand apart. Wait with the others.', inOrder: true, marks: [
          at('waitSeal', 'One goes in, and another. Lu Ke writes. After that there is only the stone, and everybody looks at it.'),
          at('waitBench', 'Fang Ren is counting under his breath. He does not count the time. He counts people.', 10),
          at('waitOut', 'The lines draw together. “All,” says Fang Ren, and sits down.', 6),
        ] },
      ],
      end: 'He gives you the pill that he carries for the last one out. Nobody needed it. “He is sitting over there,” he says. “Go and ask him.”',
    }, {
      id: `${BONE}.before`, title: 'The list before the list', land: L, when: { done: [`${BONE}.rib`] },
      asks: ['Lu Ke’s list begins eighty years ago, with a blot. He has always wondered what people did before that. You have crawled into the rib with his lamp, as far as your belt, and it seems that they did exactly the same.'],
      parts: [
        { is: 'marks', inOrder: true, holding: 'lamp', says: 'Read it from the bottom to the top.', marks: [
          at('lowest', '“Six went in. Six came out. One of them says that he left his courage in there and will fetch it tomorrow.” Below: “Fetched.”'),
          at('middle', 'Here for some years there are no words, only strings with knots, pressed into wet clay. One knot for in, one for out. In one string there is a knot too few. The clay has been smoothed there, by a good many different thumbs.'),
          at('upper', '“Nobody today. It snowed. I sat here all the same, in case.” It says so fourteen times, and each time in another hand.'),
          { id: 'last', after: 6, says: 'The last line is as fresh as if it had been cut this morning. “The rib is full. Somebody ought to begin a book.”' },
        ] },
        { is: 'choose', says: 'Outside, Lu Ke is sharpening his brush. What do you do about it?', options: [
          { id: 'tell', label: 'Tell him that he has begun the book', says: 'He takes the lamp out of your hand and is gone up to the boots. After an hour a voice says, out of the bone, “They had a column for the weather. Why have I not got a column for the weather?”' },
          { id: 'add', label: 'Cut one more line beneath it', says: '“Somebody has,” you write. It takes you until the oil is nearly out. As you crawl back, you have the feeling that a whole row of people is reading it over your shoulder, and nodding.' },
        ] },
      ],
    }],
    topics: [{ id: `${BONE}.stances`, place: BONE, name: 'The stances on the bone gate', says: 'Old figures carved low on a gate, for people who trained kneeling.' }],
    grounds: [{
      id: `${BONE}.kneeling`, place: BONE, name: 'The kneeling stances', dao: 'bow', kind: 'body',
      says: 'You go down on both knees in front of the row, and do what the first one does. It looks foolish. Somebody on the bench has begun to laugh, and then stops, and is looking at your shoulders.',
      depths: [
        { name: 'The one who ducks', hint: 'Kneel down and copy the first of them.', minutes: 3, says: 'Head down, one hand flat, weight on the left. It is no stance at all. Then you notice that anything that came at a standing person has by now gone over you.', topic: `${BONE}.stances` },
        { name: 'The one who turns', when: [{ realm: 1 }], hint: 'The second one wants a waist that does as it is told. Come back when your qi reaches it.', minutes: 6, says: 'You turn on one knee, and the turning comes up out of the ground and not out of the arm. Standing, you had always lost it at the hip. Down here there is no hip in the way.' },
        { name: 'The one who draws', when: [{ sense: 90 }], hint: 'The third has something in its hands that you cannot make out. Keener eyes might.', minutes: 10, says: 'It is a bow. The string has been worn away. So they shot kneeling, from the threshold, over the backs of those who were coming out. All the others in the row have their heads down, and now you know for whom.' },
        { name: 'The one who waits', when: [{ realm: 3 }, did(`${BONE}.list`)], hint: 'The last one does nothing. That is the hard one, and it is for somebody who has stood on this side with the list.', minutes: 15, says: 'It kneels and looks at the gate, and that is all. You do it until your legs are asleep. It is not for fighting. It is for the ones who are not let in any more, and it is how they get through the hour.' },
      ],
    }],
    changed: [{ id: 'ribsAlight', when: [{ open: 'witheredBone' }], model: 'oilLampLit', by: 'greatRib' }],
    lenders: [{
      id: `${BONE}.box`, place: BONE, who: 'luKe', name: 'Lu Ke’s box',
      says: '“People leave things here for the next ones,” says Lu Ke. “I write down who has what. I have never had to write that something did not come back, and I should not like to begin with you.”',
      things: [
        { id: `${BONE}.box.lamp`, name: 'A lamp on a long hook', days: 2, says: 'It is for looking round corners before one goes round them. The handle has been mended by at least four people, and each of them thought it was for good.', back: 'He shakes it, hears how much oil is left, and writes that down too.' },
        { id: `${BONE}.box.coat`, name: 'A coat with one sleeve', days: 3, says: 'Something has the other sleeve. It is a very thick coat, and everybody who has worn it has come out again, the sleeve apart.', back: 'He counts the sleeves. “One,” he says, content.' },
        { id: `${BONE}.box.whistle`, name: 'A whistle made of bone', days: 3, says: 'You blow it if you are lost. The disciples say that something always answers. They have not all said it in the same tone of voice.', back: 'He wipes it, and hangs it with the mouth away from the gate.' },
      ],
      late: '“I had put a small cross next to your name,” says Lu Ke. “Only in pencil.” He rubs it out, and blows on the place for longer than it needs.',
    }],
  },

  // ==== Yu's Bee Cliff: what they make of somebody, and those that are up at night.
  {
    id: BEES,
    people: {
      yu: {
        offers: [`${BEES}.bare`],
        lines: [{ says: 'She let you lift the lid? The mossy one? I have been stung by her every spring for forty years. I had taken it for affection.', when: [{ bond: `${BEES}.moss`, of: 3 }] }],
        asks: [
          { id: 'winter', ask: 'Ask what they do in the winter', says: 'They make a ball, and she is in the middle of it. Those on the outside are cold, and after a while they go in, and others come out, and nobody has ever had to tell them that it was their turn. I think of it a good deal in winter. I have only got the boy.', when: [{ season: 'winter' }] },
          { id: 'spring', ask: 'Ask why they are so loud', says: 'There is a queen too many. They have been discussing it since the pear came out. Half of them will go, and take the old one along, and leave the house to the young one. I have never seen it done so decently anywhere else.', when: [{ season: 'spring' }] },
          { id: 'cloth', ask: 'Ask what clear honey is good for', says: 'Cuts. You put it on, and a cloth over it, and then you leave it alone, and that is the part that people cannot do. If you have a jar and some spirit grass I will let you use the pan. The herbalist in Cloudrest pays nothing for it, but she nods.' },
        ],
      },
      xiaoman: { works: [{ is: 'gift', likes: ['xuan_sheet', 'cloud_silk_sheet', 'pine_soot_inkstick', 'goose_feather'], says: 'The gap under the door gets a little wider. A hand comes out, takes it by the edges, and goes in. Then the hand comes out again, by itself, and waves.' }] },
    },
    things: {
      press: { works: [{ is: 'bench', craft: 'cuisine', label: 'Cook with the honey' }, { is: 'bench', craft: 'alchemy', label: 'Use the pan for medicine' }] },
      dark: { works: [{ is: 'dwell', ground: `${BEES}.rock`, label: 'Sit down below the crack', when: [did(`${BEES}.night`)] }] },
    },
    newThings: [{ id: 'mossHive', by: 'hives', name: 'The old hive, with moss on it', use: 'Stand beside it', works: [{ is: 'care', beast: `${BEES}.moss` }], text: [
      { says: ['It is the oldest of the sixty, and nobody goes near it without a reason. It stands a little apart. The others have been moved, over the years, and it has not.'] },
      { says: ['There is a flat stone in front of it that was not there before. It is just where you always stand. Old Yu says that he knows nothing about it.'], when: [{ bond: `${BEES}.moss`, of: 2 }] },
    ] }],
    changed: [{ id: 'mossStone', when: [{ bond: `${BEES}.moss`, of: 2 }], model: 'seatStone', by: 'mossHive' }],
    tasks: [{
      id: `${BEES}.bare`, title: 'Without the smoke', land: L, again: true, when: { hours: [8, 18], craft: { is: 'bees', rank: 2 } }, gives: { skill: 'cuisine' }, pay: { itemId: 'pale_honey' },
      asks: ['“Leave the smoker,” says Old Yu. “That is for people they do not know.” So you go along the third row with your sleeves rolled up and a feather. Nobody comes out to ask who you are.'],
      parts: [{ is: 'marks', inOrder: true, says: 'Lift the lid, brush them aside with the feather, and take one comb in three.', holding: 'feather', marks: [
        at('row3a', 'They move over for the feather, like people on a bench.'), at('row3b', 'One of them walks up your arm as far as the elbow, finds that it is an arm, and walks down again.'), at('row3c', 'This one is short of stores. You put the comb back. The note goes up by a hair, and settles.'), { id: 'press3' },
      ] }],
      end: '“Not once?” says Old Yu. You show him both hands. He looks at them as he looks at a full jar. “They have stopped counting you,” he says. “That is as far as one gets.”',
      later: { asks: ['“They are waiting,” says Old Yu, and holds out the feather. He has not even brought the smoker down.'], ends: ['Two combs, no hurry, and one bee in your hair, who had only wanted a lift.', 'You put back more than you take today. Old Yu weighs the jar in his hand, and does not ask. He knows which row it was.', 'Halfway along you notice that you have been humming. So had they. You could not say who began it.'] },
    }],
    topics: [{ id: `${BEES}.bees`, place: BEES, name: 'What bees make of somebody', says: 'They do not mind your hands. They mind your breath. Let it out slowly, and downwards.' }],
    beasts: [{
      id: `${BEES}.moss`, place: BEES, name: 'The hive with the moss', kind: 'a hive of bees', eats: ['pale_honey', 'clear_honey', 'dew_lotus'], likes: 'dew_lotus',
      says: [
        { of: 0, says: 'There is a guard at the door, an old one, with frayed wings. She has seen you. She has not told the others yet. She is making up her mind how to put it.' },
        { of: 1, says: 'The old guard walks up and down in front of the door and lets you stand there. If you breathe out hard, she stops.' },
        { of: 2, says: 'Nobody stops for you any more. They fly round your head as they would round a post. You have found out how to breathe here, and you do it before you are through the gate.' },
        { of: 3, says: 'You may lift the lid. It is dark and warm in there, and smells of every summer since Old Yu had hair. They go on with what they were doing.' },
        { of: 4, says: 'When it is cool they come and sit on your sleeve, a dozen of them, and warm their feet. Then they go back to work. You have learned to keep that arm still, whatever the other one is doing.' },
      ],
      does: { feed: 'You put it on the flat stone. The old guard tastes it first, by herself, and goes in. There is a pause. Then they all come.', groom: 'You brush the leaves off the roof, and leave the moss. It is what holds it together.', sit: 'You sit beside it until you can no longer hear the hum. Then you get up, and there it is again.' },
      gives: [{ of: 2, gain: { topic: `${BEES}.bees` } }, { of: 4, gain: { item: 'furn_waxCandle' } }],
    }],
    grounds: [{
      id: `${BEES}.rock`, place: BEES, name: 'Below the lit crack', dao: 'moon', kind: 'sense',
      says: 'You sit in the grass with your back to the rock. Over your head it is a little bright, as under a door. They go out over you, empty, and make no sound until they come home.',
      depths: [
        { name: 'Going out', hint: 'Sit down where they fly over you.', minutes: 5, says: 'They do not go to the moon, as moths would. They go to where it has been lying: a step, a trough, a sheet that somebody has left on the line. They walk about on it, and come away heavier.' },
        { name: 'Coming home', when: [{ craft: 'bees', rank: 3 }], hint: 'Somebody who knew bees by day as well as their own hands would see what is different about these.', minutes: 10, says: 'A bee who has found something dances it for the others. These dance as well, but all of them dance the same thing. You are half asleep before you understand it. It is not a place that they are describing. It is an hour.' },
        { name: 'The one in the middle', when: [{ realm: 4 }], hint: 'She is far back in the rock. You feel only that there is somebody. You would have to be able to sit out a whole night without a thought.', minutes: 20, says: 'She is very old, and she does not lay eggs, she keeps count. Every light that has gone out in these hills since the rock cracked: she has them all in there, in rows, one drop each. She goes along them and touches every one. You think of yours, and that it is not here yet. You walk home slowly, looking into the windows.' },
      ],
    }],
  },
];
