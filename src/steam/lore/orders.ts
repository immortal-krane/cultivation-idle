// The eighteen smaller sects, clans and orders (docs/world-plan/LORE-TO-READ.md, section 2; the owner said yes to every entry
// on 2026-12-24). Every word is the document's: doorLore.test.ts holds the two together, so change it there first.
//
// `wish` is only the part of what they ask that is an item handed over. The rest wants something the game cannot do yet (a
// written paper, a load carried, a night's watch, a place at the oars), and is left out until it can.
import type { LorePerson } from './types';

export const ORDERS: LorePerson[] = [
  {
    id: 'order.straw', name: 'Weng Banri', who: 'who keeps the nails', land: 'azureFoothills',
    lines: [
      'Did you see it, or did you hear it? They go on different nails.',
      'A sect will feed you. We only tell you where the food is.',
    ],
    order: {
      name: 'Straw Raft Society', kind: 'Wanderers’ association, in Cloudrest, Azure Foothills.',
      history: 'A ferry went down in flood water, and seven strangers spent two days on a piece of somebody’s thatched roof. None of them belonged to a sect. They had nothing to trade but news, so they traded that, and when they were pulled out each of them knew more of the world than anybody in the town. They rented a room above a candle shop and agreed to meet again. There are about two hundred members now, and still one room.',
      custom: 'a rumour hangs on the left-hand nail until somebody who has been there moves it to the right, or takes it down.',
    },
  },
  {
    id: 'order.bench', name: 'Cui Zhengyan', who: 'chief examiner', land: 'azureFoothills',
    lines: [
      'I came ninth this spring. The fourth question was unfair, and I wrote it.',
      'You can lift a boulder. Splendid. Can you tell me what it cost to move the last one?',
    ],
    order: {
      name: 'Long Bench Academy', kind: 'School for clerks, east of the road, Azure Foothills.',
      history: 'A county clerk with no spirit root left his savings to found a school for people like himself. The money bought a field, a roof and one very long bench, on which rich and poor had to sit in the order they arrived. The bench has been mended so often that a single plank of it is his. The academy teaches law, letters, sums and measures. Its pupils keep the ledgers of half the towns in the land, and take pride in never being noticed.',
      custom: 'the examiner sits the paper too, and her mark is posted with the others.',
    },
    wish: { id: 'order.bench.gift', does: 'bring 5 Talisman Paper for the pupils who cannot buy any.', gives: [[{ itemId: 'talisman_paper', qty: 5 }]] },
  },
  {
    id: 'order.reed', name: 'Fu Caiping', who: 'who has the night beds', land: 'willowmere', offers: ['order.reed.night'],
    lines: [
      'I do not ask how. I ask when, and whether it itches.',
      'You again. It was the other arm in the spring.',
    ],
    order: {
      name: 'White Reed Healers', kind: 'Medicine, north-west Willowmere.',
      history: 'Two sisters set up a sickroom in a boat shed: one was a midwife, the other a surgeon who had walked away from an army without asking leave. Soldiers came looking for the surgeon and found nine of their own men in the beds, so they went home and said the place was empty. Since then the healers have asked nobody’s name, side or reason. They do remember faces, and wounds, and which leg it was the last time.',
      custom: 'whoever walks out well plants one reed by the path. The hedge is taller than a man, and runs to the river.',
    },
    wish: { id: 'order.reed.gift', does: '5 Morning Dew Lotus, 2 Minor Healing Pills', gives: [[{ itemId: 'dew_lotus', qty: 5 }], [{ itemId: 'minor_healing_pill', qty: 2 }]] },
  },
  {
    id: 'order.barley', name: 'Kuanren', who: 'the monk in charge of the fields', land: 'willowmere', offers: ['order.barley.field'],
    lines: [
      'You would like to be rid of a bad deed. Good. That corner wants weeding.',
      'I have prayed for rain, and I have dug a ditch. I recommend both, and the ditch first.',
    ],
    order: {
      name: 'Barley Bell Temple', kind: 'Buddhist farmers, between Millrace and Paddyford, Willowmere.',
      history: 'After a bad year, five villages gave their worn ploughshares to be melted, meaning to sell the iron. No buyer came. A travelling monk who was good with his hands cast a bell from it instead and stayed to ring it, and then stayed to help with the planting, because the bell was finished and the planting was not. The temple has never owned a gold image. It owns nine fields, two buffalo, and a bell with a crack that gives it a voice like a goose.',
      custom: 'nobody who comes with something on their conscience is asked what it is. They are given a hoe and shown a row.',
    },
    wish: { id: 'order.barley.gift', does: '10 Spirit Rice for the seed store.', gives: [[{ itemId: 'spirit_rice', qty: 10 }]] },
  },
  {
    id: 'order.kiln', name: 'Qin Erniang', who: 'first among the brothers', land: 'redDust',
    lines: [
      'There were no women when they painted the sign, and paint is dear.',
      'Everyone wants to put it back in the fire. The fire is what went wrong.',
    ],
    order: {
      name: 'Cold Kiln Brotherhood', kind: 'Refiners, south of Kilnrow, Red Dust.',
      history: 'A young refiner cracked his master’s sword by heating it a second time, and was put out of the workshop with the two halves. He sat down in a kiln that nobody used and set about mending it without fire. It took him four years, with pins, scrapers and river sand. The master would not take the sword back. A caravan guard did, and carried it all her life. Others who had been put out of other workshops heard about it and came to ask how.',
      custom: 'before they mend a thing, its owner must say how it was broken. A false answer comes back with the pieces.',
    },
    wish: { id: 'order.kiln.gift', does: '4 Black Meteoric Iron for pins', gives: [[{ itemId: 'black_iron', qty: 4 }]] },
  },
  {
    id: 'order.scales', name: 'Tong Baishi', who: 'grandmother of the house', land: 'redDust', offers: ['order.scales.parcel'],
    lines: [
      'Goods on the left, promises on the right. You would be surprised which is heavier.',
      'My grandson says you are honest. He is ten, but he has been right before.',
    ],
    order: {
      name: 'Two Scales Trading House', kind: 'Merchant family, Caravan Rest, Red Dust, with a desk in Cloudrest.',
      history: 'Two Tong brothers fell out over whether a promise weighed anything. Their father hung a second scale beside the first. On one pan he laid a written promise, and on the other the silver that would be paid if it was broken, and he asked his sons to look at it until supper. They have traded that way since. The house has never been the richest on the road, but its paper is taken as coin in places where the coin itself is bitten first.',
      custom: 'a contract is read aloud by the person who would lose by it.',
    },
  },
  {
    id: 'order.winter', name: 'Huo Mian', who: 'awake until the thaw', land: 'frostpeak', offers: ['order.winter.watch'],
    lines: [
      'We have been friends for forty years. Counting it up, that makes about eighty days.',
      'I have been awake nine days. Is the bridge at Pinewatch still down, or is it down again?',
    ],
    order: {
      name: 'Winter Seal Hermitage', kind: 'Ice cultivators, far west of Frostpeak.',
      history: 'A woman went into the ice to sit for one winter. When she opened her eyes the flowers were over, and a stranger was sitting at the cave mouth with a stick across his knees. He had been passing, had seen her there, and had not liked to leave the door unwatched. She asked what he would like in return. He said that he was tired. So she took the stick. The hermitage has gone by pairs ever since: one asleep in the ice, one at the door.',
      custom: 'a pair meets for two days each year, when they change places. They eat one meal together, and the one who was awake tells all the news, in order.',
    },
    wish: { id: 'order.winter.gift', does: '6 Frost Pine for the door fire', gives: [[{ itemId: 'frost_pine', qty: 6 }]] },
  },
  {
    id: 'order.pine', name: 'Cen Bufu', who: 'of the lowest hut', land: 'kunlun', offers: ['order.pine.message'],
    lines: [
      'There are seven of us, and I am on good terms with the pine.',
      'Whatever she told you in the upper hut, the opposite is wrong as well.',
    ],
    order: {
      name: 'Crooked Pine Hermits', kind: 'Seven hermits in five huts, on Kunlun’s high south slope.',
      history: 'Seven people came to the same slope in the same ten years, each of them to be alone. Nobody would leave, since each could prove that they had been there first. They built as far apart as the ground allowed, which was not far. In time they had to agree on who drew water when, then on the path, then on the goat. They are the most regular council in the highlands, and any one of them will tell you that it is a coincidence.',
      custom: 'once a year they meet under the pine and vote on who has to go. Each has a different candidate, so nobody has ever gone.',
    },
    wish: { id: 'order.pine.gift', does: 'bring one Bodhi Leaf Tea and drink it with whoever is at home.', gives: [[{ itemId: 'bodhi_tea', qty: 1 }]] },
  },
  {
    id: 'order.ox', name: 'Bian Daniang', who: 'who leads the morning climb', land: 'kunlun', offers: ['order.ox.stone', 'order.ox.load'],
    lines: [
      'Straight back. The mountain is not going to admire you.',
      'I never learned to fight. I learned to carry, and then somebody stood in my way.',
    ],
    order: {
      name: 'Stone Ox Hall', kind: 'Body cultivators, near Hornfold, Kunlun.',
      history: 'They were porters, who carried millstones and roof beams to the high farms. One autumn the road slid away with nineteen families above it. The porters went up by the goat track and brought everybody down on their backs, and then went up again for the grandmother who had refused, and her loom. A body cultivator who saw them pass asked who their master was. They did not know. He stayed a year to find out, and wrote down what they did as if it were an art.',
      custom: 'a newcomer carries the little stone ox from the gate to the hall, and gives it a drink before taking one.',
    },
    wish: { id: 'order.ox.gift', does: 'bring 3 Roast Beast Meat, because everybody will be hungry.', gives: [[{ itemId: 'roast_beast_meat', qty: 3 }]] },
  },
  {
    id: 'order.kite', name: 'Yao Zhiyuan', who: 'nineteen, on his second pair of eyebrows', land: 'cloudpiercer', offers: ['order.kite.reel'],
    lines: [
      'Let the line run. If you pull, it knows where you are.',
      'My aunt can tell a storm by its first growl. I can tell it by where it hits me.',
    ],
    order: {
      name: 'Storm Kite Lineage', kind: 'Lightning cultivators, north-east Cloudpiercer.',
      history: 'A kite seller’s daughter lost three good kites to the same cloud and climbed up to have words with it. She came down with her hair on end and one kite, burnt to the ribs, that hummed when she touched the string. She spent the rest of her life trying to hear the rest of the tune. Her pupils are her grandchildren and theirs. They are a noisy, scorched, cheerful family, and they know the hour of tomorrow’s storm better than the monks who pray about it.',
      custom: 'a kite that comes back burnt is hung indoors with honour. One that comes back whole is taken apart, because it learned nothing.',
    },
    wish: { id: 'order.kite.gift', does: '4 Spirit Thread and 2 Purple Bamboo for a new kite', gives: [[{ itemId: 'spirit_thread', qty: 4 }, { itemId: 'purple_bamboo', qty: 2 }]] },
  },
  {
    id: 'order.cloud', name: 'Zhan Buji', who: 'the oldest, who has the broom', land: 'cloudpiercer', offers: ['order.cloud.string', 'order.cloud.cup'],
    lines: [
      'You have been pushing at it for a long time. Has it ever pushed back?',
      'I swept this yard yesterday. Today I am enjoying it.',
    ],
    order: {
      name: 'Plain Cloud Hall', kind: 'Daoists, above Pinegate, Cloudpiercer.',
      history: 'The founder drew plans for nine courts, a tower and a gate with lions. When the first room was finished it rained, and he went in and sat down. The room kept him as dry as nine would have. He thought about this until spring. The other eight courts are marked out on the grass with string, and the string is renewed each year, so that nobody can say the plan was given up. The hall has thirty members and one broom, and is usually clean.',
      custom: 'a guest with a question is given tea, and is asked the question again when the cup is empty. Many find they no longer have it.',
    },
  },
  {
    id: 'order.oar', name: 'Mai Jiu', who: 'who steers', land: 'leviathanCoast', offers: ['order.oar.seat'],
    lines: [
      'I am not angry with it. It was hungry and we were there. I should still like my boat back.',
      'Can you row? Can you row tired? Those are two questions.',
    ],
    order: {
      name: 'Broken Oar Covenant', kind: 'Crews without ships, the north point of the Leviathan Coast.',
      history: 'Four crews lost their ships to the same beast in one season. They met at the same inn, since it was the only one that still gave them credit. Nobody made a speech. Somebody had carried half an oar ashore without noticing, and it was laid on the table, and each of them put a hand on it. They have one ship between them now, built from what washed in. Every plank in it has been to the bottom once and knows the way back.',
      custom: 'before sailing, each hand says aloud what they would miss. Whoever comes home has to go and do it that same day.',
    },
  },
  {
    id: 'order.ladle', name: 'Jiang Dashao', who: 'who stirs', land: 'emberWastes', offers: ['order.ladle.dish'],
    lines: [
      'Your pill tastes of hurry. So did your lunch.',
      'Fire does not know which kitchen it is in.',
    ],
    order: {
      name: 'Red Ladle School', kind: 'Cooks and fire cultivators, a high shelf in the Ember Wastes.',
      history: 'A cook and a pill maker shared one chimney, and each blamed the other for the smoke. To settle it they changed places for a month. Her soup had always caught at the bottom, and his pills had always come out bitter. At the end of the month the pills were sweet and the soup was clear, and neither of them wanted to change back. They took pupils together. The school’s only rule book is a cookery book with scorched corners, and it has two titles, one at each end.',
      custom: 'a new pupil cooks for the whole school for a year. A pupil who ruins a batch of pills goes back to onions.',
    },
  },
  {
    id: 'order.rope', name: 'Teng Gaogao', who: 'thirteen, who tests the new ropes', land: 'southernWilds', offers: ['order.rope.line'],
    lines: [
      'I go first because I weigh the least. When I weigh more, I shall have to be sensible.',
      'You are looking down. Everybody does. The rope does not mind.',
    ],
    order: {
      name: 'Long Rope Clans', kind: 'Tree dwellers, round Cordhaven, Southern Wilds.',
      history: 'The river rose for forty days, and nine families tied their floors to the trunks and went up with the water. When it fell again they found their houses hanging in the branches, dry, with the kettle still on its hook. One grandmother looked down at the mud and said that she could see her sister’s house from here. That was the whole of the discussion. Their paths are rope and their bridges are rope, and a child who drops a cup is expected to be sorry for the cup.',
      custom: 'a child’s first steps are taken along a rope laid on the floor. The dead are carried down to the ground, which for many is their first visit.',
    },
    wish: { id: 'order.rope.gift', does: '8 Ironwood for pegs', gives: [[{ itemId: 'ironwood', qty: 8 }]] },
  },
  {
    id: 'order.ink', name: 'Miao Yizi', who: 'who has the north wall', land: 'ghostlightFens', offers: ['order.ink.talisman'],
    lines: [
      'I have written the same character for six years. Last week I got it right, by accident.',
      'Write by the fen lights, not by a candle. A candle flatters you.',
    ],
    order: {
      name: 'Vermilion Ink Shrine', kind: 'Talisman writers, near Paleford, Ghostlight Fens.',
      history: 'A letter writer kept a stall at the ford. One foggy night a man dictated a letter to his mother, paid with wet coins, and went back into the water. The writer sent it. The next night four people were waiting. When he grew old, those he had written for would not let the damp into his house, and the reeds kept off his path, and so his pupils began to write on the walls: thank-you letters at first, and then the other kind, which hold a door.',
      custom: 'every night one character on the walls is written again, fresh. To go all the way round takes three years, and then they begin again.',
    },
    wish: { id: 'order.ink.gift', does: '2 Cinnabar Spirit Ink', gives: [[{ itemId: 'cinnabar_ink', qty: 2 }]] },
  },
  {
    id: 'order.drum', name: 'Yu Chenshui', who: 'who speaks to guests', land: 'ghostlightFens',
    lines: [
      'You need not come in. The water can come up, if you would rather.',
      'We always say the price first. That is why we are disliked. People prefer to find out.',
    ],
    order: {
      name: 'Sunken Drum Cult', kind: 'A small demonic order, far south-west Ghostlight Fens.',
      history: 'A village lost all its boats in one fog. A widow took the harvest drum to the edge of the water and beat it until something knocked back. She asked for her husband. The answer came from somebody else’s, who knew where hers was lying, and who wanted something for telling. She paid. Then her neighbours came. The drum was moved into the water to be nearer. They are courteous people with wet sleeves, and they have never cheated anybody, which is the worst that can be said of them.',
      custom: 'you pay before you ask. The answer is always true, and it is not always about what you asked.',
    },
    wish: { id: 'order.drum.gift', does: 'He wants 3 Blood Essence for the drum skin, and waits quite pleasantly while you think it over.', gives: [[{ itemId: 'blood_essence', qty: 3 }]] },
  },
  {
    id: 'order.nightwater', name: 'Shui Jingming', who: 'ninth of the line, who answers the door', land: 'soulValley', offers: ['order.nightwater.lent'],
    lines: [
      'You are returning the ladle? Then you may come in as far as the shelf.',
      'We lent an umbrella to a tailor in my grandfather’s time. There is no rain here. We thought he would notice.',
    ],
    order: {
      name: 'Nightwater Family', kind: 'Hidden clan, in the violet gorge below Gorgehead, Valley of Wailing Souls.',
      history: 'The first of them owed money in two lands and cut a house into the rock with a single door, which he did not open. His grandson paid the debts. By then they had come to like the quiet. That was nine generations ago. They are not proud and they are not frightened. They have only got out of the way of visitors. Every few years somebody says that it might be nice, and everyone looks at the door.',
      custom: 'only a relation or a debtor may come in. So they lend things to people on the road, small ones, and hope that somebody will bring one back.',
    },
  },
  {
    id: 'order.knife', name: 'Xing Zhi', who: 'who keeps the shop downstairs', land: 'blackwindMarsh',
    lines: [
      'I sell paper. White, red, and folded.',
      'You will not meet that gentleman again. He is very good, and he is shy.',
    ],
    order: {
      name: 'Paper Knife House', kind: 'Assassins, above a paper shop in Eelgrass, Blackwind Marsh.',
      history: 'It began with a debt collector who disliked shouting. He cut a knife out of paper and left it on the pillow of a man who would not pay. The man paid. For twenty years nobody was hurt, and the house was thought very good value. Then somebody else copied the paper and left out the patience, and people stopped being afraid of it. The house had to learn the other half of the trade. It learned well. It still likes the first half better.',
      custom: 'the paper always comes first. Whoever finds it has until the paper turns yellow to put the matter right.',
    },
  },
];
