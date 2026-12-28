// DRAFTS: the second layer of the Valley of Wailing Souls (docs/world-plan/improve/HOW.md), its two sects and its settlements. The
// twenty places outside them are soulValley.ts. Nothing of the game may import this file.
//
// There is no rain in this valley and no weather. The old sect has no name here, and nobody knows, guesses or hints who came on that
// night: what is left of it is found in traces, and nobody explains them. The dead are people, and nothing of theirs is taken.
// The Returning Lamp cannot be joined yet, so nobody here offers it.
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';

const L = 'soulValley';
const S = `${L}:star`, P = `${L}:lamp`, T = `${L}:town`;
const at = (id: string, says: string, after?: number): Mark => ({ id, says, ...(after ? { after } : {}) });

export const MORE: More[] = [
  // ==== The Nine Star Pavilion
  // ---- 104. The Four Gates
  {
    id: `${S}Gate`,
    people: {
      rulin: {
        asks: [
          { id: 'say', ask: 'What does the declaration say?', says: 'It is very well put. “Whereas,” it begins, and it goes on like that for a page. I know it by heart. I practise it on the beans. It has gone out of fashion, I am told, to say “whereas” to a person.', when: [{ met: 'rulin', days: 1 }] },
          { id: 'inside', ask: 'Tell him what it is like inside', says: '“No,” says Envoy He Rulin, and puts up his hand. “I must not know. If I know what they are like, I shall have to put it in the report.” He weeds a little. “Is there soup?” he asks, without looking up.', when: [{ did: `${S}Gate.back` }] },
        ],
        works: [{ is: 'gift', likes: ['spirit_rice', 'steamed_spirit_rice', 'xuan_sheet', 'pine_soot_inkstick', 'herb_braised_meat'], says: 'He asks whether it is a bribe. You say that it is not. He is a little disappointed, and very pleased.' }],
        lines: [
          { says: 'I have had my first supper indoors for four years. I left the letter on the chair, so that it could not hear. It was still there when I came out. Nobody had opened it. They had put a cup on it, to stop it from blowing about.', when: [{ chose: `${S}Gate.tea`, as: 'leave' }] },
          { says: 'I read it aloud to them, over the wall. The whole of it, with every “whereas”. When I had done somebody clapped. I cannot tell you what a weight that is off me. I have planted a second row.', when: [{ chose: `${S}Gate.tea`, as: 'read' }] },
        ],
      },
      zai: {
        offers: [`${S}Gate.tea`, `${S}Gate.fifth`],
        lines: [
          { says: 'One of ours! Then you have come in by the front. No, I do not know how, either. Your mother can still use the third, if she brings a dish.', when: [{ sect: 'nineStar' }, { sectRank: 1 }] },
          { says: 'Elder. All four of them have stood up straighter since you came round the corner. They never do that for me.', when: [{ sect: 'nineStar' }, { sectRank: 4 }] },
        ],
        asks: [
          { id: 'four', ask: 'What are the four gates for?', says: 'The first is for people with swords. They go through it, and home. The second is for those who sell brushes. The third is for the mothers of disciples, and leads straight to the kitchen. And the fourth is for whoever is left. That is mostly us.', when: [{ did: `${S}Gate.back` }] },
          { id: 'wife', ask: 'Did your wife understand it, in the end?', says: 'She comes in by the third gate. I said, but that is for mothers. She said, whose do you think I am? We have four. I had never counted them as visitors.', when: [{ met: 'zai', days: 3 }] },
        ],
        works: [{ is: 'gift', likes: ['lotus_seed_cake', 'honey_cake', 'cloud_pine', 'pale_honey'], says: 'He turns it over, to see it from the back. “Very nice,” he says. “And on the other side as well.”' }],
      },
    },
    things: {
      gates: { text: [{ says: ['Four gates, and the same chip in all four lintels. You know now where to look: low down, by the left hinge, where a person bends to pick up what he has dropped. “SWORDS”, it says on the first. “BRUSHES”, on the second. “MOTHERS”, on the third. On the fourth it says: “Oh, come in.”'], when: [{ did: `${S}Gate.back` }] }] },
    },
    newThings: [
      {
        id: 'post', by: 'gates', name: 'A post with a drawer in it', use: 'Read the notice', text: [
          { says: ['“VISITORS. This is the Nine Star Pavilion. It is not lost, and neither are you.”', '“Those who wish to see somebody: find the gate. Those who wish to join: find the gate, and then say so, and an elder will come down. It costs nothing to be told no.”', '“Those who wish to fight: likewise.”', 'In the drawer is a stub of chalk, on a string, for people who would like to try something first.'] },
        ],
      },
      {
        id: 'fifthGate', by: 'gates', name: 'A fifth gate', use: 'See who it is for', hidden: { until: [{ did: `${S}Gate.fifth` }] }, text: [
          { says: ['It is the same gate for the fifth time, chip and all. There is nothing written on it yet. Behind it is grass, and the grass is considering.'] },
          { says: ['“LOST”, it says, low down by the hinge. It leads to a bench and a jug of water and a map with a cross on it: “You are here. That is a start.” They sit for a while, and get up, and nearly always go on in another direction.'], when: [{ chose: `${S}Gate.fifth`, as: 'lost' }] },
          { says: ['“UNDER TWELVE”, it says, low down by the hinge. It leads to the second gate, which leads to the third, which leads to the first. They have been at it since breakfast. A gatekeeper is among them. He says that he is testing it.'], when: [{ chose: `${S}Gate.fifth`, as: 'small' }] },
          { says: ['“OUT”, it says, low down by the hinge. It opens only from within. On the inside hangs a slate where whoever leaves for good may write why, and nobody is asked to. “The soup,” it says there. “I miss the sea.” “I am coming back tomorrow, my hat is still here.”'], when: [{ chose: `${S}Gate.fifth`, as: 'out' }] },
        ],
      },
      {
        id: 'stakes', by: 'post', name: 'Three stakes and some string', use: 'Look at them', offers: [`${S}Gate.lesson`], text: [
          { says: ['Somebody has set up a small table under the wall for whoever has to wait. There are three stakes on it, a length of string, and a snail. “Shut the snail in,” says a card. “Without touching it.”'] },
          { says: ['Three stakes, a length of string, and the snail. It has a very small gate painted on its shell now. It is the same gate as the others, down to the chip.'], when: [{ did: `${S}Gate.lesson` }] },
        ],
      },
    ],
    tasks: [
      {
        id: `${S}Gate.fifth`, title: 'Who the fifth is for', land: L, sub: 'For inner disciples of the Pavilion', when: { sect: 'nineStar', sectRank: 2, done: [`${S}Gate.lesson`] },
        asks: ['“When somebody comes into the Inner Court,” says Gatekeeper Bu Zai, “he may put up a gate. It is a custom. Most of them put up one that leads to their own bed.” He has the lintel under his arm already, with the chip in it. “You need three stakes for it, and somebody whom it is for. The stakes are easy.”'],
        parts: [
          { is: 'marks', says: 'Set it up in the row. It must have the same grass in front as the others, and other grass behind.', inOrder: true, marks: [
            at('stakeLeft', 'The left stake. The first gate moves over, to make room.'), at('stakeRight', 'The right one. If you look past it there is a hill. If you look through, there is the back of a hill.'), at('stakeFar', 'The third goes where nobody would put it. The string hums, and the grass behind lies down the other way.'),
          ] },
          { is: 'choose', says: '“And whom is it for?” asks Bu Zai. He has a small chisel ready.', options: [
            { id: 'lost', label: 'For those who have lost their way', says: '“They all say that they have not,” says Bu Zai. “It will have to be very low down, where they can find it by accident.”' },
            { id: 'small', label: 'For children', says: '“And where does it lead?” “Round,” you say. He has to put down the chisel for a moment. “Forty years,” he says. “Forty years I have had these four, and I have never once gone round.”' },
            { id: 'out', label: 'For those who want to leave', says: 'He is quiet for a time. “They go at night,” he says, “over the wall, and take cold.” He cuts the letters deeper than the others. “They should at least have a gate.”' },
          ] },
        ],
        end: 'He writes it in the gate book, under your name. Four gates in four hundred years, it says there, and then all the ones to people’s beds, and then yours.',
      },
      {
        id: `${S}Gate.lesson`, title: 'Shut the snail in', land: L, again: true, gives: { skill: 'formations' }, when: { hours: [6, 21] },
        asks: ['“A formation,” says the card, “is a way of asking. Push a snail, and it goes into its house. Put a stake in front of it, and it goes round. You want it to think that it would like to stay.” The snail has a head start.'],
        parts: [{
          is: 'solve', says: 'Under the card somebody has added, in three different hands: “First see where it is going, or you are only gardening.” “The far stake goes in before the near ones. It must not see you do it.” “Then left and right, and the left one first. It is a left-handed snail.” “String LAST.”',
          turns: [{ id: 'right', label: 'The stake on the right' }, { id: 'string', label: 'The string, all the way round' }, { id: 'look', label: 'Watch the snail' }, { id: 'far', label: 'The stake in front, a good way off' }, { id: 'left', label: 'The stake on the left' }],
          right: ['look', 'far', 'left', 'right', 'string'], wrong: 'It walks out between two of the stakes, not fast, and with its horns up. You put it back in the middle. It has done this before.',
        }],
        end: 'It goes as far as the string, and stops, and thinks. Then it turns round, and settles down in the middle, and shuts its door. So that is an array. It is mostly being polite in a circle.',
        later: { asks: ['The stakes have been pulled out and laid in a row, the string has been wound up again, and the snail is on its way to the edge of the table.'], ends: ['It has gone to sleep in the middle. You take the string off again, and it stays.', 'Somebody has put a lettuce leaf outside the ring, to make it more difficult. The snail looks at it. The snail stays.', 'There are two snails today. You are done before the second one has noticed.'] },
      },
      {
        id: `${S}Gate.tea`, title: 'An envoy without a letter', land: L, when: { hours: [18, 24], done: [`${S}Gate.back`] },
        asks: ['“I should like to have him in to supper,” says Gatekeeper Bu Zai. “I have looked at him from this side for four years. But the moment that he comes through here with that letter in his coat, it is delivered, and there is a war, and it would be on soup day.” He looks at his cup. “Could you say something to him?”'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('beanPatch', 'Envoy He Rulin is tying up his beans. He listens to the whole of it with the string in his mouth. “Without the letter,” he says. “But then who should I be?”')] },
          { is: 'choose', says: 'He has washed his hands. He has the letter in one of them.', options: [
            { id: 'leave', label: '“Leave it out here. On the chair.”', says: 'He puts it down on the chair with nobody in it, and smooths it, and tells it that he will not be long. Then he shuts his eyes and walks, and you hear Bu Zai say, on the other side: “Mind your head. We have had bean soup. I thought that you would like to feel at home.”' },
            { id: 'read', label: '“Read it to them. Then it is over.”', says: 'He goes as white as the paper. Then he stands up in front of the fourth gate, very straight, and reads it, all of it, to four empty arches. It takes some time. At the end there is a silence, and then Bu Zai’s voice: “Thank you. That was very clear. Would you like it with or without onions?”' },
            { id: 'beans', label: '“Take them some beans.”', says: '“An envoy brings a gift,” he says slowly. “Before he hands anything over. That is quite correct. And until the gift has been answered...” He fills his hat. The Pavilion sends out a cabbage the next day. He is now looking for something to send in return. He thinks that it could take years.' },
          ] },
        ],
      },
    ],
  },
  // ---- 105. The Pavilion Terraces
  {
    id: `${S}Terraces`,
    people: {
      suyu: {
        offers: [`${S}Terraces.forecast`],
        asks: [
          { id: 'third', ask: 'Which third is it, mostly?', says: '“The dull third,” says Su Yu. “If he says that a cook will drop a ladle, it is nonsense. If he says that it will be cooler towards evening, one ought to fetch a coat.” She looks over her shoulder. “I have not told him. He would so like it to be the ladle.”', when: [{ did: `${S}Terraces.third` }] },
          { id: 'comet', ask: 'What was the year of the comet?', says: 'He foretold it, every night, for a year. It was the only time that he was ever asked to stop. Then he was ill in bed, and it came. I have it in the book as “right, but not at home”.', when: [{ met: 'suyu', days: 2 }] },
        ],
        works: [
          { is: 'contest', contest: `${S}Terraces.reading`, label: 'Hand in a foretelling' },
          { is: 'gift', likes: ['pine_soot_inkstick', 'xuan_sheet', 'honey_cake', 'bamboo_writing_brush'], says: '“He said that you would,” says Tallykeeper Su Yu. She looks it up. “No, he said a duck.” She writes something down all the same.' },
        ],
        lines: [{ says: 'I have ruled a column for you. It is a narrow one, but it has a name at the top. The elders have asked me whether that is usual. I said that it was foretold, and they went away to look for where.', when: [{ won: `${S}Terraces.reading` }] }],
      },
      guan: {
        offers: [`${S}Terraces.grease`],
        asks: [{ id: 'up', ask: 'What did you see, that once?', says: '“I was holding the can,” says Old Guan Xing. “And I looked, and it was all going somewhere. All of it, together, and not a sound. I thought: well, it has been oiled.” He wipes his hands. “So I knew that I had the right job.”', when: [{ met: 'guan', days: 3 }] }],
        works: [{ is: 'gift', likes: ['pine_resin', 'beeswax', 'wine_jar', 'roast_beast_meat'], says: 'He smells it, to see whether it would do for the bearings. If it would not, he eats it.' }],
      },
    },
    newThings: [
      {
        id: 'ringSeat', by: 'guan', name: 'A tin lid nailed to the roof', use: 'Sit down inside the rings', hidden: { until: [{ did: `${S}Terraces.rings` }], hint: 'The rings have stopped again. As long as they are stuck there is nothing to be seen from here but bronze.' },
        works: [{ is: 'dwell', ground: `${S}Terraces.sky`, label: 'Sit, and look up' }], text: [{ says: ['The old man has nailed the lid of a grease tin to the boards, just where all five of the rings go round one. It is the only place on the roof that does not turn. There is a cushion for it, in a bag, against the damp.'] }],
      },
      {
        id: 'readingTable', by: 'suyu', name: 'The tallying table', use: 'Look at the ledgers', works: [{ is: 'bench', craft: 'divination', label: 'Read something for yourself' }],
        text: [{ says: ['Forty volumes of what was going to happen, and beside each of them a thin one, of what did. A jar of sticks stands on the table, some coins, and a tortoise. The tortoise is alive. It is there for the company, and has an opinion about lettuce.'] }],
      },
    ],
    grounds: [{
      id: `${S}Terraces.sky`, place: `${S}Terraces`, name: 'Where the rings do not turn', dao: 'star', kind: 'stars',
      says: 'Five rings as big as a house go round you, one inside another, and none of them makes a sound. They read the sky down there, and argue. Up here one can only sit in it.',
      depths: [
        { name: 'The year', hint: 'Anybody may sit on the lid who has once looked up.', minutes: 5, says: 'You pick out one ring, the slowest that still moves, and stay with it. It goes as an ox goes. After some time you notice that you have not been waiting for anything. A whole year has gone by you, and it did not mind at all.' },
        { name: 'The wanderers', when: [{ realm: 4 }], hint: 'They cross each other all the time, and one gets dizzy. A Nascent Soul has something to hold on with.', minutes: 10, says: 'One of them is always going back. It goes on, and stops, and goes back for a while, as if it had forgotten its hat, and then it goes on. It is no mistake. It is only that you are moving as well. You think of several people whom you had thought were going backwards.' },
        { name: 'The fixed ones', when: [{ realm: 6 }, { won: `${S}Terraces.reading` }], hint: 'You still think that it is about what will happen. Su Yu could cure you of that, on the day when she reads out the tally, if yours were the best slip. After that it wants Void Refinement.', minutes: 20, says: 'It hardly moves, the outermost. It takes longer to go round than anybody has ever been able to write down. It is not foretelling anything. It is not even looking this way. All that relief comes down on you at once, and you sit there and are not meant.' },
        { name: 'The can of grease', when: [{ realm: 8 }], hint: 'There is something between the rings, and it is not bronze. You will not hold still enough for it before the Great Ascension.', minutes: 30, says: 'It goes round. Something lets it. There is a thin dark place between each ring and the next, where nothing is, and without that it would all stand still. Very far down a door is opened, and somebody comes up the ladder with a can. You had been wondering what it was that held up the sky. He says good evening.' },
      ],
    }],
    changed: [{ id: 'nameColumn', when: [{ won: `${S}Terraces.reading` }], model: 'openBook', by: 'suyu' }],
    contests: [{
      id: `${S}Terraces.reading`, place: `${S}Terraces`, name: 'The reading of the tally', on: { every: 13, day: 6 }, by: { skill: 'divination' }, gives: { insight: 'truth' },
      says: 'Every thirteenth day Tallykeeper Su Yu reads out what was foretold, and then she reads out what happened. Anybody may hand in a slip. Your divination is what it stands on. But she marks it by a rule of her own: “If it was wrong, it was wrong. And if it could never have been wrong, then nobody has said anything.”',
      turns: [
        { says: 'You have the slip in front of you, and the brush is wet. What is it to be about?', options: [
          { id: 'great', label: 'A great man', by: -8, says: '“A great man is unhappy.” It is hard to think of a day on which that would have to be crossed out, and she says so.' },
          { id: 'jug', label: 'The blue jug', by: 12, says: 'There is one blue jug, and everybody knows it, and it will be whole tomorrow, or it will not. Somebody behind you draws in his breath.' },
          { id: 'comet', label: 'The comet', by: -4, says: 'Every head on the terrace goes up. “Not again,” says Su Yu, quite quietly.' },
        ] },
        { says: 'It wants a time to it. She has the ruler ready.', options: [
          { id: 'soon', label: '“Soon”', by: -6, says: 'She does not even write it down. She looks at you until you take the slip back.' },
          { id: 'noon', label: '“Before noon”', by: 14, says: '“Before noon,” she repeats, and looks at the sundial, and there is a certain respect in it.' },
          { id: 'day', label: '“Tomorrow”', by: 6, says: 'She nods. Tomorrow is at any rate a day. It has a line of its own.' },
        ] },
        { says: 'You have a feeling about it. It is a very small one, and it says the opposite of what you have written.', options: [
          { id: 'both', label: 'Write down both', by: -10, says: '“The jug will be broken, or it will not.” She reads it out in the same voice as all the others. It is a long time before anybody can go on.' },
          { id: 'stay', label: 'Leave it as it is', by: 2, says: 'You fold the slip. It has been a perfectly good slip up to now.' },
          { id: 'cross', label: 'Cross it out, and go by the feeling', by: 15, says: 'You put in one word, “not”. In the morning the jug falls off the shelf, on to the cat, and is whole. The cat is in the book as well.' },
        ] },
      ],
      rivals: [
        { name: 'The tortoise', strength: 14, says: 'It is shown two lettuces, and goes to one of them. What that means is settled afterwards.' },
        { name: 'Elder Lin Shou', strength: 36, says: 'He has handed in eighty. A third of them are right. He would like to know which.' },
        { name: 'Elder Hua Mian', strength: 50, says: 'He has foretold that Elder Lin Shou will not win.' },
        { name: 'The refectory cook', strength: 72, says: '“There will be no salt by the fourth.” She has the key to the larder. It has been discussed, and there is no rule against it.' },
      ],
      won: '“Right,” reads Su Yu. “And it might have been wrong.” She puts down the ruler to clap. Nobody had ever seen her put down the ruler.',
      placed: 'You are read out with the ones that had something in them. That is rarer up here than being right.',
      last: '“Noted,” reads Su Yu, and goes on to the next. It is the worst that she ever says.',
    }],
    tasks: [{
      id: `${S}Terraces.grease`, title: 'Between two turnings', land: L, sub: 'A duty of the outer court', again: true, pay: { itemId: 'forge_ash' }, when: { sect: 'nineStar', sectRank: 1, hours: [18, 4], done: [`${S}Terraces.rings`] },
      asks: ['The outer court has the grease, a week for everybody, and nobody has ever volunteered. Five bearings, one to a ring. The rings stand still while the great one changes its mind. “After that they do not know you,” says Old Guan Xing. He gives you the pot, and stands well back.'],
      parts: [{ is: 'marks', inOrder: true, within: 55, holding: 'greasePot', marks: [{ id: 'bearingMoon' }, { id: 'bearingSun' }, at('bearingLadle', 'The third is overhead. It drips. It always has dripped, on everybody, since the founding.'), { id: 'bearingYear' }, { id: 'bearingGreat' }] }],
      end: 'It goes off over your head with a sound like a very large cat. Old Guan Xing looks at the grease that you have brought back on your sleeve. “Clear,” he says. “We shall have a good month.” It is the only foretelling that he does.',
      later: { asks: ['The pot is full, and your name is on the roster again. The great ring has slowed down, and seems to be thinking.'], ends: ['The grease is a little grey today. Old Guan Xing goes and looks for his thick coat.', 'You have got it in your hair. It is held to bring luck, by those who have it in their hair.'] },
    }, {
      id: `${S}Terraces.forecast`, title: 'Something about you', land: L, when: { hours: [8, 20], done: [`${S}Terraces.third`] },
      asks: ['“He would like to do one for you,” says Tallykeeper Su Yu. “He has been up since four about it.” There are three slips of paper, folded. “You may have one. If I were you, I should come back tomorrow and tell me how it went. Hardly anybody ever does, and then I have to put a dash.”'],
      parts: [
        { is: 'marks', says: 'Elder Lin Shou has found three things in the lines on the floor.', marks: [at('lines', 'You look where he points. There is a lamp on one crossing, and the cat on another, and on the third is somebody’s bun.')] },
        { is: 'choose', nextDay: true, says: '“Well?” says Su Yu the next morning. She has the ruler ready. It had said: “You will find what you were not looking for.”', options: [
          { id: 'yes', label: 'You found a button', says: '“Whose?” she says. You had not asked. She takes it from you, and goes along the terrace, and holds it against people, until she comes to Elder Lin Shou. He looks down at himself. “There,” he says after a while. “You see? THAT is the third.”' },
          { id: 'no', label: 'You found nothing at all', says: 'She writes “no”, and rules a line under it. Then she looks at you, to see whether you mind. “I find it restful,” says Tallykeeper Su Yu. “Think of all that you have been spared.”' },
          { id: 'both', label: 'You were not looking for anything', says: 'She begins to write, and stops. She holds the pen in the air for so long that it drips. “Then it cannot be wrong,” she says. “He has got one past me.” From the other end of the terrace somebody has started to hum.' },
        ] },
      ],
    }],
  },
  // ---- 106. The Disciples' Court
  {
    id: `${S}Court`,
    people: {
      chimei: {
        asks: [
          { id: 'verse', ask: 'How does the second verse go?', says: '“‘Handle, handle, end of the spoon, somebody’s socks came home by noon.’” She says it quite without expression. “They are twelve years old. They think that it is very funny.” She has it written on the inside of the basket.', when: [{ did: `${S}Court.washing` }] },
          { id: 'mark', ask: 'How do you know whose is whose?', says: 'By the holes. A clever person has a hole at the elbow, from thinking. A very clever one has it at the knee. There is one with a hole in the middle of the back, and I have never got to the bottom of that.', when: [{ met: 'chimei', days: 2 }] },
        ],
        works: [{ is: 'gift', likes: ['forge_ash', 'honey_cake', 'roast_beast_meat', 'lotus_seed_cake'], says: 'She wipes her hands before she takes it. Then she wipes it.' }],
      },
      beier: {
        offers: [`${S}Court.soup`],
        asks: [{ id: 'home', ask: 'Do you miss home?', says: 'We were eleven at table. When I left, my mother said, now we are ten, that is much easier to divide. She was crying at the time. I think that I have always been the one too many. It is only that here somebody has built something out of it.', when: [{ bond: 'beier', of: 2 }] }],
        works: [{ is: 'gift', likes: ['steamed_spirit_rice', 'honeyed_rice', 'lotus_seed_cake', 'roast_beast_meat', 'xuan_sheet'], says: 'He counts how many people are in the room, and starts to divide it. You have to explain to him that it is for him.' }],
      },
    },
    newPeople: [{
      id: 'pupil', by: 'hatch', name: 'Tu Dou, ten', who: 'He is the smallest of the nine beginners, and asks what the others were going to.', look: 'childBoy', hours: [8, 19], seen: [{ did: `${S}Court.class` }], lines: [
        { says: 'You were our teacher! It was only the once. The others have a new one now, and he uses words.' },
        { says: 'I did it with peas! One in each corner of the plate, and one in the middle, and then nobody could get at my dumpling. My brother cried. I let him out afterwards.', when: [{ chose: `${S}Court.class`, as: 'soup' }] },
        { says: 'We are all still tied together, in a way. If Mei pulls, I know it. We have not got a string any more. It just goes on.', when: [{ chose: `${S}Court.class`, as: 'string' }] },
        { says: 'I was wrong fourteen times today! It is the most of anybody. The cook gave me a potato for it. She did not know what it was for. Neither did I, until I had eaten it.', when: [{ chose: `${S}Court.class`, as: 'wrong' }] },
      ],
    }, {
      id: 'mowen', by: 'sign', name: 'Storekeeper Mo Wen', who: 'He gives out compasses, and gets back excuses.', look: 'staffMale', hours: [8, 18], serves: ['trade'], goods: ['bronze_compass', 'xuan_sheet', 'pressed_paper', 'pine_soot_inkstick', 'jade_parts', 'furn_cushion'],
      lines: [
        { says: 'It is all paid for, or signed for, or on the third shelf, where we keep the things that nobody admits to.' },
        { says: 'A compass that has been dropped always points at whoever dropped it. For about a week. They bring it back in a mitten and look at the ceiling.', when: [{ met: 'mowen', days: 2 }] },
      ],
      asks: [{ id: 'none', ask: 'What is on the third shelf?', says: 'Seven compasses, a ladder, and a door. The door is in very good order. It has a note on it, “sorry”. It has been here for six years, and nobody has ever come to say that he has a hole in his wall.', when: [{ met: 'mowen', days: 1 }] }],
    }],
    newThings: [
      {
        id: 'roster', by: 'hatch', name: 'The roster', use: 'Look for your name', offers: [`${S}Court.class`],
        text: [
          { says: ['It is a round board, and turns. Outside are the names, and inside are the duties: soup, socks, grease, hedges, bell. Whoever stands opposite soup has soup. At night somebody goes by, and gives it a small push, and nobody will say who.'] },
          { says: ['Your name is on it, on a slip of wood, between “Bei Er” and “cat”. This week you stand opposite the grease. Old Guan Xing has the pot, on the roof, after six.'], when: [{ sect: 'nineStar' }, { sectRank: 1 }] },
          { says: ['Your name has moved in by one ring. The inner court has the beginners, the maze after dark, and one gate each. Opposite you it says “beginners”. Somebody has drawn nine small faces beside it, and one of them is yawning.'], when: [{ sect: 'nineStar' }, { sectRank: 2 }] },
          { says: ['You are in the third ring from the outside. “Core: does what is folded in four,” it says, “and does not say what it was.” There is a slot under the stairs of the Star Master’s house, and it is nearly noon there, always.'], when: [{ sect: 'nineStar' }, { sectRank: 3 }] },
          { says: ['Elders are not on the roster. Yours is the one name in the middle, where the nail goes through. You try it with a finger. Everything goes round, and soup comes to a stop in front of you all the same.'], when: [{ sect: 'nineStar' }, { sectRank: 4 }] },
        ],
      },
      {
        id: 'hatch', by: 'beier', name: 'The refectory hatch', use: 'Look in', works: [{ is: 'bench', craft: 'cuisine', label: 'Use the end of the stove' }],
        text: [
          { says: ['A cook with a paddle stands in steam up to her chin. “Eighty-one,” she says to the pot, “eighty-one,” and then sees Bei Er through the hatch, and sighs, and throws in another potato.'] },
          { says: ['“Eighty-two,” says the cook, and stirs. It has got into the rhythm of it. The end of the stove is free for guests, she says, if they wash up, and if they do not sing.'], when: [{ did: `${S}Court.odd` }] },
        ],
      },
      {
        id: 'nought', by: 'sign', name: 'House number nought', use: 'Ask about a bed', works: [{ is: 'rooms', inn: `${S}Court.nought` }],
        text: [{ says: ['Every star has a house here. This one is for the bit of sky that has no star in it, and that is where they put visitors. It is not in the same place every evening. One is asked to keep hold of the door handle until one is inside.'] }],
      },
    ],
    inns: [{
      id: `${S}Court.nought`, place: `${S}Court`, name: 'House number nought',
      rooms: [
        { id: 'bunk', name: 'A bunk in the long room', says: 'Six bunks and one guest, or six guests and one bunk: it depends on the night. The blankets have star numbers sewn on them. Yours says “0, probably”.', price: 1 },
        { id: 'window', name: 'The room with the window', says: 'You go to bed with the maze outside your window, and get up with the library there. Somebody in the library waves. It appears to happen a good deal.', price: 3 },
        { id: 'still', name: 'The room that stays where it is', says: 'There is one. They built it by mistake. Nothing goes round in it, and no line runs beneath the floor, and the elders fight over who may sit there and do nothing.', price: 8, quiet: true, when: [{ did: `${S}Court.odd` }] },
      ],
      book: [
        '“Slept well. Went out for a breath of air. Slept well in the hen house.”',
        '“I had been told that there would be a bath. There was one. I came out of it on the roof.”',
        '“To the person in the bunk over mine: you were right about the ladle.”',
        '“My room had number three on one side and number forty on the other. In the morning it was the other way about, and both of them knocked.”',
        '“A very clever house. I should have liked a chair.” And under it: “There is one. You have to turn round first.”',
        '“I came to sell brushes.” There is nothing after that. It is written with a very good brush.',
      ],
    }],
    tasks: [{
      id: `${S}Court.class`, title: 'Nine who would rather be at lunch', land: L, sub: 'A duty of the inner court', gives: { skill: 'formations' }, when: { sect: 'nineStar', sectRank: 2, hours: [9, 12] },
      asks: ['The beginners’ first lesson is always given by somebody from the inner court. It has to be, says the rule, somebody who can still remember not knowing it. Nine of them are sitting on the floor of the refectory, between ten and thirteen years old, and look at you as one looks at weather. It is an hour until lunch.'],
      parts: [
        { is: 'marks', says: 'First one has to know whom one has.', marks: [
          at('rowClever', 'In the front sit three who know it already. They have it from a book. They tell you which page.'),
          at('rowCold', 'In the middle are five who are cold. The lines in the floor run to the left and to the right of them, and not one has noticed that he could move over.'),
          at('rowSmall', 'At the back is a small one, on his own. “What is it FOR?” he asks. The three in front turn round. You had asked that yourself, on the first day, and somebody had laughed.'),
        ] },
        { is: 'choose', says: 'What is an array, then?', options: [
          { id: 'soup', label: 'Do it with soup bowls', says: 'You put nine bowls where the lines cross. You take one away, and all the steam goes out at that side. They do it again and again. The three in front have not got that in the book. By noon all nine of them have soup on them, and it is hot.' },
          { id: 'string', label: 'Tie them together with string', says: 'Nine children, one string. If one of them moves, all of them feel it. You ask the smallest to sneeze. It goes round. “So it is only paying attention,” says one of the three at the front, rather let down. “Yes,” you say.' },
          { id: 'wrong', label: 'Take them into the maze and get lost', says: 'You go left when it is right, and say so. After the third dead end they have stopped being afraid of it. After the fifth it is they who are leading. Gardener Lü finds you at lunch time. “Fourteen,” she says, with respect. “I have never had one wrong fourteen times.”' },
        ] },
      ],
      end: 'They run. The last of them stops in the door, and comes back, and bows. He has forgotten what one says. “You are welcome,” you say.',
    }, {
      id: `${S}Court.soup`, title: 'Eighty-two bowls', land: L, again: true, gives: { skill: 'cuisine' }, when: { hours: [11, 14], done: [`${S}Court.odd`] },
      asks: ['“It is my turn to carry,” says Bei Er. “Everybody has a week. It would be quite simple, if the tables were where they were yesterday.” The bowls stand on a board as long as a person, and are full to the brim. He takes the front end.'],
      parts: [{ is: 'marks', inOrder: true, holding: 'soupBoard', marks: [
        at('pass', 'Through the hatch, low, with your knees bent. The cook shuts her eyes.'),
        at('elders', 'You pass behind the elders. Two of them are arguing about whether there is a table here. You set a bowl down on it, and that settles the matter.'),
        at('crossing', 'At the crossing of the lines the soup stops slopping of its own accord. For three steps it is like carrying a tray of glass.'),
        at('door', 'The last is for whoever is standing in the doorway. Today it is an old man, who says that one sees everybody come in.'),
      ], spoilt: { spilt: 'It has gone down the back of somebody who was just about to say something. He says it. Back to the hatch.' } }],
      end: 'Eighty-two people blow on their spoons. For a moment it is the only wind that there has ever been in this valley.',
      later: { asks: ['It is noon, and the board is full, and Bei Er has the front end up already. “The tables are on the left today,” he says. “I think.”'], ends: ['The cook has counted along. “Eighty-two,” she says. “And you.” There is a bowl on the end of the stove.', 'One is left over. You all look round for who is missing. It is Chi Mei, who is looking for number seven.', 'Bei Er sits down in the middle, where the lines cross, and does not notice any more that he does.'] },
    }],
  },
  // ---- 107. The Garden of Seventy Gates
  {
    id: `${S}Garden`,
    people: {
      lu: {
        offers: [`${S}Garden.deep`],
        asks: [
          { id: 'nine', ask: 'Tell her that the ninth lets go', says: '“Does it?” says Gardener Lü Ruoshui. She looks along the hedge. She counts under her breath, and puts out her shears, and prods the ninth bush. It is not there. “Forty years,” she says, “and I thought that one was shy.”', when: [{ knows: `${L}:ninefoldArrayField.ninefold` }] },
          { id: 'cut', ask: 'Does it hurt them, to be clipped?', says: 'They bring themselves round so that I can get at the bit behind the ear. If I am late in the morning they are all standing at the gate. It is not I who keep a hedge, if you ask me. I am kept.', when: [{ met: 'lu', days: 3 }] },
        ],
        works: [{ is: 'gift', likes: ['forge_ash', 'honey_cake', 'lotus_seed_cake', 'rice_vinegar', 'pale_honey'], says: 'She puts it into her apron with the clippings. Later on you see a bush that is holding it for her.' }],
      },
      qin: {
        asks: [{ id: 'learn', ask: 'What have you worked out?', says: 'It is shy, and it is curious, and those two take turns. If you stand still, it comes to have a look at you. That is when there is a way through. I used to run at it. I was in the same corner for the whole of one spring.', when: [{ met: 'qin', days: 1 }] }],
        works: [{ is: 'gift', likes: ['spirit_rice', 'steamed_spirit_rice', 'bamboo_writing_brush', 'xuan_sheet', 'roast_beast_meat'], says: '“Oh, from OUTSIDE,” says Qin Zhengxing. He asks whether it is still there.' }],
      },
    },
    newThings: [
      {
        id: 'benches', by: 'heart', name: 'A bench for those who were wrong', use: 'Sit down', hidden: { until: [{ did: `${S}Garden.today` }] }, works: [{ is: 'dwell', ground: `${S}Garden.wrong`, label: 'Sit, and be wrong for a while' }],
        text: [{ says: ['There is a small plate on the back of it. “Presented by Elder Hua Mian, who sat here first.” The hedge in front of it is no different from any other hedge. You have looked at it for some time before you see that it is looking as well.'] }],
        seat: 'It is extremely comfortable. Nobody has ever said that about being right.',
      },
      {
        id: 'peaBed', by: 'qin', name: 'A bed beside the peas', use: 'Look at the earth', hidden: { until: [{ did: `${S}Garden.lunch` }] }, works: [{ is: 'grow', as: 'hedgeBed', crops: ['spiritGrass', 'moonshadowGrass', 'dewLotus', 'jadeGinseng'] }],
        text: [{ says: ['Qin Zhengxing has dug over a second bed, and put a stick at one end with nothing on it. He does not say whom it is for. He walks round it a good deal. The bed is always in the same place, and he says that this is the only thing in the whole maze that he has taught it.'] }],
      },
      {
        id: 'ribbons', by: 'lu', name: 'Ribbons on the gatepost', use: 'Read them', works: [{ is: 'records', courses: [`${S}Garden.deep`] }],
        text: [
          { says: ['Everybody who goes in ties one on, with how far he thinks that he will get. When he comes out again, he writes underneath how far it was. There is one at the bottom, quite faded, that says only: “All seventy.” Nothing is written under it. The ribbon next to it is tied in a bow: “See above.”'] },
        ],
      },
    ],
    grounds: [{
      id: `${S}Garden.wrong`, place: `${S}Garden`, name: 'A dead end', dao: 'formation', kind: 'formation',
      says: 'You could get up and try the other way. You could also stay where you are, and find out what a wall does all day, when nobody is trying to get past it.',
      depths: [
        { name: 'A hedge', hint: 'One only has to have been lost in here once.', minutes: 5, says: 'It is leaves. It is a great many leaves, and each of them has picked its place so that it is in nobody’s light. You had taken it for a thing that is in the way. It had only been getting on with it.' },
        { name: 'A question', when: [{ course: `${S}Garden.deep`, tier: 1 }], hint: 'You have not been far enough in. It has shown you only the front of itself. Go and take a few more wrong turnings.', minutes: 10, says: 'It leans in, by about a finger’s breadth. It would like to know what you want. You say that you want to get through. It leans back. You say that you were only wondering how it is done. There is a rustle, all the way along, as when people move up on a bench.' },
        { name: 'A gate that is shut', when: [{ realm: 5 }, { knows: `${L}:ninefoldArrayField.ninefold` }], hint: 'Something in it holds, and something in it lets go, and you cannot tell which is which. They know about that at the Ninefold Array Field, on their knees. And it wants Spirit Severing.', minutes: 20, says: 'You had been thinking of seventy gates in a wall. There is no wall. There are seventy gates, and at any time sixty-nine of them are shut, and that is what it looks like. You sit there and laugh. Something is taken off your head: it is your hat, and it is given back to you.' },
      ],
    }],
    tasks: [{
      id: `${S}Garden.deep`, title: 'Nine turnings further in', land: L, again: true, when: { hours: [6, 20], done: [`${S}Garden.today`] },
      asks: ['“As far as the can is for guests,” says Gardener Lü Ruoshui. “After that it begins to play. It will change behind you, and then beside you, and in the end while you are looking. If you go wrong, sit down for a bit. It likes that. It will let you begin again.”'],
      parts: [{ is: 'marks', inOrder: true, marks: [
        at('gateOne', 'Left. There was dew on the other one.'), at('gateTwo', 'Straight on. The gate shuts itself behind you, with great tact.'), at('gateThree', 'There are three ways, and a spider in every one. The third is only pretending. It is a knot of string.'),
        at('gateFour', 'The hedge on your right is walking along with you. You nod to it.'), at('gateFive', 'You have been here before. The bench has not. So it is not here.'), at('gateSix', 'All of the lights go left. One stays behind, and looks at you, and you go with that one.'),
        at('gateSeven', 'It changes as you look. You shut your eyes, and put your hand out, and somebody takes it. They are leaves.'), at('gateEight', 'There are two gates, and through both of them you can see yourself, from behind. You choose the one who is not in a hurry.'), at('gateNine', 'A small tree stands in a pot, and beside it a chair that is still warm. A pair of scissors has been laid down so that you should see it.'),
      ], spoilt: { lost: 'It is a dead end, and a good one, with a view. You sit for a bit. When you stand up you are at the gate, and there is a leaf in your collar.' } }],
      course: { by: 'marks', tiers: [{ name: 'Past the can', marks: 3 }, { name: 'As far as the peas', marks: 6, gives: { skill: 'formations' } }, { name: 'To the warm chair', marks: 9, gives: { insight: 'formation' } }] },
      later: { asks: ['The hedge has opened by itself, just wide enough. “It has been asking after you,” says Gardener Lü Ruoshui, and goes on clipping.'], ends: ['On the way out all of the gates are open, one behind the other, and you can see the whole way to the gatepost. They shut after you one at a time, like fans.', 'There is a cabbage on the path. It has a ribbon round it.', '“Did you see her?” asks Lü Ruoshui. You say that you saw the chair. “That is more than most,” she says. “She must have wanted you to know that she had been sitting down.”'] },
    }],
  },
  // ---- 108. The Array Works
  {
    id: `${S}Works`,
    people: {
      panyi: {
        works: [
          { is: 'order', maker: `${S}Works.foundry`, label: 'Order a disc or some flags' },
          { is: 'judge', eye: `${S}Works.faults`, label: 'Look over what has come back' },
          { is: 'supply', house: `${S}Works.melt`, label: 'What is the foundry short of?' },
          { is: 'gift', likes: ['copper_ingot', 'wine_jar', 'bone_broth', 'herb_braised_meat', 'spirit_jade'], says: 'She taps it, listens to it, and says that it is quite sound. She seems a shade let down.' },
        ],
        asks: [
          { id: 'first', ask: 'Which was the first that came out wrong?', says: 'It was for keeping a cellar cool. It keeps a cellar sad. One goes down for a cabbage and thinks of one’s aunt. I ought to have melted it. But she was a very good aunt.', when: [{ met: 'panyi', days: 2 }] },
          { id: 'best', ask: 'Have you ever made a perfect one?', says: 'Once. I looked at it all day. There was nothing to look at. I gave it to a man who wanted to keep out mice, and I am sure that it does.', when: [{ bond: 'panyi', of: 2 }] },
        ],
      },
      mutou: {
        offers: [`${S}Works.knee`],
        asks: [{ id: 'name', ask: 'Has it got a name?', says: '“Luo Jiyuan says that one must not,” says Apprentice Mu Tou. “Because then one is sorry when it breaks.” The puppet has turned its head. “It has not got a name,” he says, rather loudly, and winks at it.', when: [{ did: `${S}Works.tea` }] }],
        works: [{ is: 'gift', likes: ['wooden_parts', 'maple_joint', 'honey_cake', 'lotus_seed_cake', 'minor_healing_pill'], says: 'He thanks you, and hands it to the puppet to hold, and then you both have to wait until it lets go.' }],
      },
    },
    newThings: [
      {
        id: 'drawing', by: 'panyi', name: 'A drawing bench under the window', use: 'Look at it', works: [{ is: 'bench', craft: 'formations', label: 'Cut a pattern' }, { is: 'bench', craft: 'puppetry', label: 'Work at the vice' }],
        text: [{ says: ['On one half of it are compasses, files and a tray of sand. On the other are a vice, a pot of glue, and a wooden hand that is holding a pencil. If you put down your work and go out for a minute, the hand corrects it.'] }],
      },
      {
        id: 'wrongShelf', by: 'panyi', name: 'The shelf of those that came out wrong', use: 'Read the labels', hidden: { until: [{ did: `${S}Works.disc` }], hint: 'A cloth hangs over that shelf. Founder Pan Yi stands in front of it whenever you look that way.' },
        text: [{ says: ['“Makes one left-handed.” “Smells of rain. (Nobody here knows what that is. We asked a carter.)” “Keeps soup in the bowl even when the bowl is taken away.” “Only works on market days.” “Nothing. But very firmly.”', 'At the end stands one with no label. If you put your ear to it, you can hear a disc a long way off that is wondering whether anybody is there.'] }],
      },
    ],
    makers: [{
      id: `${S}Works.foundry`, place: `${S}Works`, who: 'panyi', name: 'The disc foundry',
      says: '“You bring the metal, and I bring the fire,” says Founder Pan Yi. “You will get a good one. I am sorry. They nearly always are.” She writes down what it is for, and then asks you what it is REALLY for, and writes that down too.',
      makes: [
        { what: 'array_flag', n: 6, uses: [['spirit_wood', 4], ['spirit_thread', 4]], hours: 6 },
        { what: 'jade_array_flag', n: 1, uses: [['array_flag', 2], ['spirit_jade', 2]], hours: 12 },
        { what: 'iron_parts', n: 6, uses: [['iron_ore', 6], ['forge_ash', 4]], hours: 8 },
        { what: 'disc_lesserGathering', n: 1, uses: [['copper_ingot', 2], ['spirit_jade', 2], ['array_flag', 2]], hours: 24, bond: 1 },
        { what: 'disc_herbNurturing', n: 1, uses: [['copper_ingot', 4], ['spirit_jade', 4], ['jade_ginseng', 1]], hours: 36, bond: 2 },
      ],
      done: '“It has come out perfectly,” says Founder Pan Yi. She gives it to you with her head turned away. “You would not like to drop it, I suppose? Only once?”',
    }],
    supplies: [{
      id: `${S}Works.melt`, place: `${S}Works`, name: 'The melting pot',
      says: 'Nobody has ever found the Nine Star Pavilion, and that includes the ore merchants. So there is always something that they are out of. The list hangs beside the furnace, and the bottom of it is burnt off, so that nobody knows how long it is.',
      wants: [
        { goods: [['copper_ore', 20]], says: 'Twenty of copper. “A disc is mostly copper,” says Pan Yi. “The rest is having had enough sleep.”' },
        { goods: [['copper_ingot', 3]], says: 'Three ingots, clean ones. She can hear if they are not.' },
        { goods: [['iron_ore', 10]], says: 'Ten of iron, for the rims. A rim is what keeps a formation from getting ideas.' },
        { goods: [['spirit_jade', 3]], says: 'Three pieces of jade, for the middle. One can do it without. One would not like what looks out.' },
        { goods: [['spirit_wood', 15], ['spirit_thread', 3]], says: 'Sticks and thread, for flags. Apprentice Mu Tou has sat down on the last lot.' },
        { goods: [['forge_ash', 20]], says: 'Ash, to bed them in while they cool. “They like to be tucked up,” says Pan Yi, and then looks at you as if you had said it.' },
      ],
      ranks: ['Knows the way in', 'Expected on soup days', 'Has a key to the coal'],
      thanks: [
        '“You found us,” says Founder Pan Yi. “With a sack.” She shows it to everybody in the foundry, one after another.',
        'There is a nail for your coat, close by the furnace. Somebody has bent it a little, so that the coat does not scorch.',
        'She has cast a small disc with your name on the rim. What it does she cannot say. But people have begun to hold the door open for it.',
      ],
    }],
    eyes: [{
      id: `${S}Works.faults`, place: `${S}Works`, name: 'What has come back', skill: 'formations',
      says: 'A crate of discs stands by the door, sent back by people who were not satisfied. To each a complaint is tied. Founder Pan Yi wants to know from you what is to be done. “File it, or melt it,” she says. “Or put it on my shelf. But not all of them. I have promised.”',
      answers: [{ id: 'file', label: 'File it' }, { id: 'melt', label: 'Melt it down' }, { id: 'owner', label: 'There is nothing wrong with it' }, { id: 'shelf', label: 'On her shelf' }],
      lots: [
        { id: 'burr', says: '“It hums.” There is a thin lip of bronze along the rim, as sharp as a fingernail, and it trembles when you breathe on it.', right: 'file', why: 'A burr. One stroke with the file, and it will never say another word.' },
        { id: 'crack', says: '“It worked until the frost.” A hair runs from the rim to the middle, and out again on the other side.', right: 'melt', why: 'Right through. It would hold today, and let go on the one day that it is needed.' },
        { id: 'upside', says: '“It lets everybody in and nobody out.” It is a very good disc, for keeping sheep. There is moss on the side with the writing.', right: 'owner', why: 'It has been lying on its face. Send it back, with an arrow.' },
        { id: 'geese', says: '“Meant to keep off geese. The geese now come from three villages, and sit round it in a ring, and are quiet.”', right: 'shelf', why: 'Nobody knows how she did that. Neither does she.' },
        { id: 'bubble', says: '“Weak on the left.” You tap round it with your nail. On the left it does not say “ting”. It says “tock”.', right: 'melt', why: 'There is a hole inside, where nobody can get at it with a file.' },
        { id: 'groove', says: '“The wind goes through it now.” One of the lines is full of something grey, packed hard.', right: 'file', why: 'Candle wax. Somebody has been using it as a saucer. Clean out the line, and it runs again.' },
        { id: 'quiet', says: '“It does nothing.” It is a disc against burglars. He writes that in nineteen years nobody has ever broken in.', right: 'owner', why: 'One would like to know what he had been hoping for.' },
        { id: 'whistle', says: '“For warming a room. It does not. But whoever is in the room begins to whistle, and it is always the same tune.”', right: 'shelf', why: 'She has shut the door, and is trying it out. It is a rather good tune.' },
        { id: 'edge', says: '“It rocks.” You put it on the flat stone, and it does, on one small lump, about as big as a lentil.', right: 'file', why: 'A lentil. Off it comes.' },
        { id: 'warped', says: '“Fell in the fire. Fished it out. It is still good, is it not?” It has the shape of a leaf in autumn.', right: 'melt', why: 'Every line in it now says something slightly different. One does not care to think what about.' },
      ],
      ranks: ['Can hear a burr', 'Reads the complaints', 'Has a say about the shelf'], gives: [{ skill: 'formations' }, { insight: 'order' }],
    }],
    tasks: [{
      id: `${S}Works.knee`, title: 'It will not sit down', land: L, again: true, gives: { skill: 'puppetry' }, when: { hours: [8, 21], done: [`${S}Works.disc`] },
      asks: ['“It stands there,” says Apprentice Mu Tou. “All night. I said that it might sit, and it bends as far as this, and then it stays like that, with its behind in the air. I did not sleep.” The puppet is looking straight in front of it, with dignity.'],
      parts: [{
        is: 'solve', says: 'The page is stained with tea. “A knee is a door,” writes Luo Jiyuan. “Take the weight off it first, or it will shut on you. Then the pin. Then clean the cup, since it is always the cup. Then oil. And pin it again BEFORE you ask it to stand, you oaf.”',
        turns: [{ id: 'oil', label: 'A drop of oil' }, { id: 'pinIn', label: 'Put the pin back' }, { id: 'prop', label: 'Prop it on a stool' }, { id: 'cup', label: 'Scrape out the cup' }, { id: 'pinOut', label: 'Draw the pin' }],
        right: ['prop', 'pinOut', 'cup', 'oil', 'pinIn'], wrong: 'It sits down. It sits down on Apprentice Mu Tou. When you have got it off him, he says that this was at least a beginning.',
      }],
      end: 'In the cup of the knee was a biscuit crumb. Mu Tou looks at the puppet, and the puppet looks at the wall. Then it bends, and sits, and lays its hands on its knees, like somebody who has been on his feet all day.',
      later: { asks: ['“It is the other one,” says Apprentice Mu Tou. The puppet is standing on one leg. It does not seem to mind. It is he who minds.'], ends: ['Another crumb. It is a different kind of biscuit. Mu Tou has begun to leave the tin open, to see what happens.', 'It sits down beside you on the bench, and after a little while it crosses its legs. Neither of you had shown it that.', 'Luo Jiyuan has come in to look. He says “Hm”, and moves the stool a little nearer to the stove.'] },
    }],
  },
  // ---- 109. The Library Court
  {
    id: `${S}Library`,
    people: {
      cao: {
        offers: [`${S}Library.cards`],
        works: [
          { is: 'library', library: `${S}Library.stacks`, label: 'Ask for a book' },
          { is: 'gift', likes: ['pressed_paper', 'xuan_sheet', 'pine_soot_inkstick', 'honey_cake', 'spirit_thread', 'bamboo_writing_brush'], says: '“Not near the books,” says Librarian Cao Zhihui. She takes it out into the passage with you. There is a bench there, and two cups. It has plainly been worked out.' },
        ],
        asks: [
          { id: 'margin', ask: 'Tell her of the three hands in one margin', says: '“And the third was the AUTHOR?” She has sat down. “For forty years they went at each other, and he never said who he was?” She gets up, and goes along the shelf with one finger, and takes out nine books. “I have always thought that this small round one was a crank,” says Librarian Cao Zhihui.', when: [{ knows: 'kunlun:ropeBasketLibrary.notes' }] },
          { id: 'thin', ask: 'What do people ask for, at the archive?', says: 'Most of them say, “the secret ones”. I tell them that it is under S. They look, too. One old man asked for something that would tell him why he had always been unhappy at half past three. I found it for him. It was the list of his lessons, from school.', when: [{ met: 'cao', days: 2 }] },
        ],
      },
    },
    newThings: [
      {
        id: 'readingDesk', by: 'gap', name: 'The long desk', use: 'Sit down and read', works: [{ is: 'library', library: `${S}Library.stacks`, label: 'Read at the desk' }],
        text: [{ says: ['Nine lamps, nine chairs, and at each of them a small bronze weight in the shape of a cat, to keep the page down. The tenth cat is lying on “Eclipses, A to D”. It is not bronze. It is moved once a day, at closing time.'] }],
        seat: 'It is so quiet that you can hear somebody three desks away being of another opinion.',
      },
      {
        id: 'slips', by: 'cao', name: 'A box of borrowers’ slips', use: 'Look through it', hidden: { until: [{ did: `${S}Library.overdue` }], hint: 'The box is locked. “Who has read what is nobody’s business,” says the librarian, “until it is late.”' },
        text: [
          { says: ['Every book has a slip, and on every slip are the names of all who have had it out. One learns a great deal about a place like that. In the whole of last winter nobody read anything but “Soups”.'] },
          { says: ['The slip of the first volume lies on top. It has four names on it now, a circle, and at the bottom, in the librarian’s hand, a fifth: yours. “You carried it,” she says. “That is as good as reading, for some of them.”'], when: [{ did: `${S}Library.cards` }] },
        ],
      },
    ],
    topics: [
      { id: `${S}Library.backward`, place: `${S}Library`, name: 'How the qi runs in this valley', says: 'Everywhere else it goes from the hill to the hollow, as water does. Here it comes in at the bottom, and goes up, and out over the edge. It has been measured for nine years. Nobody has found out why, and those who measured it have said so.' },
      { id: `${S}Library.threeLamps`, place: `${S}Library`, name: 'The three lamps of the soul', says: 'One burns at the crown, and one on each shoulder. The first is what you know, the second what you want, and the third is only there. Most of what people call sitting still is keeping the first two from blowing out the third.' },
    ],
    libraries: [{
      id: `${S}Library.stacks`, place: `${S}Library`, name: 'The Library Court', keeper: 'Librarian Cao Zhihui', lends: true,
      says: 'Four storeys round a yard with one tree in it. The shelves stand where they are, and it is the only building in the Pavilion that does. “They tried it with moving ones,” says Librarian Cao Zhihui. “I moved as well. I moved to my sister’s, until they put them back.”',
      floors: [
        { name: 'The desk, for anybody', books: [`${S}Library.doors`, `${S}Library.lampmakers`, `${S}Library.hedges`], shelves: ['teaching', 'customs'] },
        { name: 'The first shelves: lines and stones', books: [`${S}Library.eight`, `${S}Library.wrongSky`], shelves: ['crafts'], when: [{ did: `${S}Library.overdue` }], shut: '“Inner disciples,” says the librarian. “Or somebody who has done something for the house.” She looks at the gap on the shelf, and away again.' },
        { name: 'The second shelves: the sky', books: [`${S}Library.comet`, `${S}Library.oneInThree`], when: [{ did: `${S}Terraces.forecast` }], shut: 'A chain hangs across the stair, and a card on it. “CELESTIAL RECORDS. Please do not ask us to look up your birthday. If you are here to work, bring a note from the tallykeeper on the terraces.”' },
        { name: 'The third shelves: what is not solid', books: [`${S}Library.threeLampsBook`, `${S}Library.openDoor`], when: [{ realm: 3 }], shut: '“It is not a secret,” says Librarian Cao Zhihui. “It is only that one reads it with something, and that something has to be there. Come back at Core Formation. The pages will look blank to you until then, and you would write to me about it.”' },
        { name: 'The archive', books: [`${S}Library.runs`, `${S}Library.account`], when: [{ did: `${S}Library.cards` }, { realm: 4 }], shut: '“What are you looking for?” she asks. You say that you would like to see what there is. “No,” says the librarian, very kindly. “You see, that is what everybody says.” One would have to be on the track of something. And one would want a Nascent Soul, for the stairs.' },
      ],
    }],
    writings: [
      { id: `${S}Library.doors`, place: `${S}Library`, title: 'How to Find a Door', by: 'Gatekeeper Bu Zai', kind: 'travel', pages: [
        'People walk about in our field for a week and say that there is no door in it. I have watched them. They look for a door. That is the mistake. Nobody has ever seen a door. One sees a wall, and there is a piece of it that somebody is fond of: it is worn, it has a mat, it is lower than it need be on account of the children. That piece is the door.',
        'It follows that one can make a door by being fond of a piece of wall, and I have done it. It took nine years, and I leaned there every evening with a cup of tea. In the tenth year I fell through. My wife said that she could have told me so. She was on the other side, with a mop.',
        'So if you are lost, do not look for the way out. Look for where somebody has stood about. There will be plum stones. Stand there yourself for a while, and think of something else. If nothing has happened by evening, then you are at any rate somewhere where another person has been happy, and that is not nothing.',
      ] },
      { id: `${S}Library.lampmakers`, place: `${S}Library`, title: 'What Is Asked of a Lamp Maker', by: 'the lampwrights of the valley', kind: 'craft', pages: [
        'There are three sorts of lamp, and whoever makes them ought to know which he is making. The first is to see by. It should be bright, and cheap, and it does not matter who made it. The second is to be seen by. It stands in a window, or goes along a road. It need not be bright at all, but it has to be there every night, since somebody is counting on it whom you will never meet.',
        'The third is for those who no longer need to see. It gives hardly any light. The wick is three threads, laid and not twisted. The oil is pale, and is pressed on a night without wind. If you can read by it you have done it wrong. We have been asked what it is for, then. Hold it up in the galleries at eight in the evening, and you will notice that you are the only one who is asking.',
        'The hands. You will burn them. It is the same finger each time, and in the end it does not mind, and that is the finger with which you test the wax. Do not sing while you pour: it gets in. If you are angry, make the first sort. If you are sad, make the second. The third sort you make on a day when there is nothing at all the matter with you. There are fewer of these than one would think, so be quick.',
        'The walk. A lamp that is to be carried ought to be hung from the hand that made it, once, for a hundred paces. Then you know where it knocks against the knee. All of our walkers, of wood and otherwise, limp a little to the left. It is not a fault. It is so that the lamp has room.',
      ], study: { hours: 6, gives: { skill: 'enchanting' }, says: 'You read with one finger on the line, and find that it is the finger. You had burnt it on somebody’s stove, years ago, and had forgotten. You try to think which sort of lamp you have been making.' } },
      { id: `${S}Library.hedges`, place: `${S}Library`, title: 'The Habits of Hedges', by: 'Lü Ruoshui, gardener', kind: 'herbs', pages: [
        'In the spring they are silly. They put out more than they can hold, and lean on one another, and one of them always grows straight up to see what is there. I leave that one until the first hot week. By then it has seen.',
        'In the summer they sleep at midday. If you have to go through, go then, but take off your boots. In the autumn they are at their cleverest, and nobody should go in who is in love, or has had bad news, because they will want to know all about it and you will be there until the tenth.',
        'In the winter they stand quite still. People think that it is the cold. I think that they are remembering where they have been. I go in with a flask and sit with them. Nobody has ever asked me what I do in there in winter, and I am putting it down here so that it is known: nothing. It is very nice.',
      ] },
      { id: `${S}Library.eight`, place: `${S}Library`, title: 'Eight Stones and a Ninth', by: 'Geng Wuyou, called the Ninefold Gate', kind: 'formation', pages: [
        'One stone is a stone. Two are a line, and you can stand on this side of it or on that. Three shut something in. With four you have a room, and people begin to bring furniture. Everything that is taught about formations up to the eighth stone is only about how to make the room more solid, and one can live very well like that. I did, for thirty years.',
        'Then lay a ninth. Lay it where it is of no use. It holds up nothing, and nothing leans on it. Your teacher will tell you to take it away. But put your hand on the others now. They were cold, and they are not any more. Something has begun to go round. It could not before, because there was nowhere for it to go.',
        'I have worked it out in every way that I know, and it comes to this, that a thing which is quite finished has stopped. I wrote it down, and went home to tell my landlady. She was looking for a place to put the ladle. All the hooks were full. “There,” she said. “That is why I always leave one empty.” I moved out to the field the same week. I could not look her in the face.',
      ], study: { hours: 12, gives: { skill: 'formations' }, says: 'You put down nine beans on the desk, and look at them. The cat takes one. You look at the eight. The cat looks at you. “Yes,” you say to the cat after some time. “I see.”' } },
      { id: `${S}Library.wrongSky`, place: `${S}Library`, title: 'On Being Wrong About the Sky, Volume One', by: 'an elder who had been', kind: 'dao', pages: [
        'For forty years I taught that the sky goes round us. I had good reasons, and drew them on the board. One evening a boy in the back row asked whether it would look any different if it were we who went round. I told him to sit up straight. Then I went home, and did not go to bed. (In the margin, small and upright: “No.”)',
        'It would look the same. That is the dreadful thing. One can be wrong for forty years, and the stars come up on time. Nothing falls down. Nobody writes to complain. I had thought that a mistake makes a noise. (In the margin: “No.” It has been gone over with the brush a second time, harder.)',
        'I looked for the boy, to tell him. He had left us, and was keeping pigs. He had to think for a while before he remembered. “Oh, that,” he said. “I only asked because my neck was stiff.” I have now begun again from the beginning. It is a good deal more beautiful than it was, and I understand none of it. (In the margin, at the very bottom, another day, another ink: “Oh.”)',
      ], study: { hours: 10, gives: { insight: 'truth' }, says: 'You go through all the noes in turn, and find that you had been nodding at each. Then you come to the “Oh”. It is a very small word, and took somebody a hundred years. You shut the book as one shuts a door behind which somebody is asleep.' } },
      { id: `${S}Library.comet`, place: `${S}Library`, title: 'The Year of the Comet, Fair Copy', by: 'Tallykeeper Su Yu', kind: 'records', pages: [
        '“First night. E. Lin Shou: tonight. Not seen.” “Second night. E. Lin Shou: tonight, certainly. Not seen. He has asked for a warmer coat.” “Ninth night. Tonight. Not seen. The kitchen has asked whether it must go on sending up soup.” “Fortieth night. Not seen. We have all got rather fond of the soup.”',
        '“Two hundredth night. He did not say ‘tonight’. He said: ‘I do so want them to see it.’ I did not know in which column to put that.” “Three hundredth night. I have learnt all the others by now, the ordinary ones. If one is up there every night, waiting for one particular star, one cannot help it.”',
        '“Three hundred and forty-first night. E. Lin Shou in bed, with a fever. I went up alone, to enter it. It was there. It took up half the sky, and it was green. I ran down, and up again, and down. He was asleep. I sat by him until it was light, and then I told him. He asked what colour. I said, green. ‘Yes,’ he said, ‘I had thought that it might be.’ I have put a small star here. It is the only one in the book that I drew without a ruler.”',
      ] },
      { id: `${S}Library.oneInThree`, place: `${S}Library`, title: 'One Time in Three', by: 'the terraces', kind: 'craft', pages: [
        'For those who throw sticks, coins or bones. First rule: write it down BEFORE. You will be astonished how clever you were not. Second rule: ask one thing. If you ask whether he will come and whether he loves you, and the answer is yes, then you do not know to which. Third rule: ask only what you do not know. The sticks can tell when they are being tested, and they sulk.',
        'What the thing says is nearly always true. It is what you hear that is wrong. A woman threw for her son at sea. It said: “Water, and a light.” She put on black. He was a cook, on a ferry, and was very well. He had always been a cook on a ferry. So before you interpret anything, put on the kettle, and ask yourself what it would mean if nobody were frightened.',
        'And if it tells you something bad, and it is about somebody else, then you go to them, and take a cake. You do not say why. If it happens, they will have had cake. If it does not, likewise. In all the years for which we have kept a tally, this is the only procedure with no failures.',
      ], study: { hours: 8, gives: { skill: 'divination' }, says: 'You throw three coins on the desk, and are about to read them. Then you go and look for a kettle. When you come back you see that it says exactly what it said before, and that it is quite friendly.' } },
      { id: `${S}Library.threeLampsBook`, place: `${S}Library`, title: 'The Three Lamps', by: 'a copy, from a copy', kind: 'soul', pages: [
        'Shut your eyes, and count them. There is one above your forehead, about where a hat would begin. It flickers, since it is always reading something. The second is on the left shoulder. It leans. Look which way it leans, and you will know what you want, whatever you have been telling people. The third is on the right shoulder. You will say that there is none there. There is. It is only that it does not do anything.',
        'Beginners try to blow out the first one. They call it emptying the mind, and it makes them cross, and people do not like to sit next to them. Leave it. Trim it. A wick that is too long smokes: so think shorter thoughts. Then the second. It leans, and you cannot make it stop. But you can turn a little, on your cushion, until it is leaning forwards. This is called having a direction. Some people never get further, and do a great deal of good.',
        'And then sit, for as long as it takes, until you are bored with both of them. You will notice that you can still see. Something else has been burning all the time, low and pale and without any smoke, and it was never you who had lit it. It does not flicker when you are frightened. It does not lean. When you die, it is said here, the first goes out, and the second goes out, and with the third somebody will find the way to your door.',
      ], study: { hours: 16, topic: `${S}Library.threeLamps`, says: 'You count them. One, reading over your own shoulder. Two, leaning towards supper. For a long time you look to the right, where there is nothing. You go on looking. The librarian has gone round, and put out eight of the nine lamps, and has left yours. You had not noticed that it was getting dark.' } },
      { id: `${S}Library.openDoor`, place: `${S}Library`, title: 'Sitting With the Door Open', by: 'a night walker of the Lamp', kind: 'soul', pages: [
        'I am asked how one keeps one’s soul in while walking among so many that are out. They think that I shut something. At first I did. I shut everything, and walked like a chest of drawers, and nobody came along with me. Who would follow that? In my third year I was so tired that I forgot to. I had eleven behind me when I got to the gate.',
        'So now I leave it open. They look in, and that is all. They have been out in the dark for a long time, and there is a room with a light on, and somebody is at home. None of them has ever come in without being asked. I have only once had one who sat down. She said that it was very nice, and that I ought to dust.',
        'To practise. Sit where people pass, and not on a mountain. A kitchen will do. Let it all go through: the noise, the onions, what he said to her. You are not a wall, and you are not a road either. You are a doorway. A doorway does not hold on to anybody, and still one says of it that this is where they came in. If you find that you have kept something, put it out on the step. Its owner will be looking for it.',
      ], study: { hours: 20, gives: { insight: 'soul' }, says: 'You read it where people pass. Somebody returns “Soups”. Somebody sneezes. A disciple is telling another one, in a whisper, about a third. It all goes in and out by you. Then you look up, and an hour has gone by, and nothing at all is left of it on your floor.' } },
      { id: `${S}Library.runs`, place: `${S}Library`, title: 'Where It Runs, Nine Years’ Measurements', by: 'a woman of the Pavilion', kind: 'records', chained: true, pages: [
        '“First year. I had been told that the qi in this valley runs the wrong way. I did not believe it. I set out forty threads on forty sticks from the river to the edge. By the evening all forty were pointing uphill. I supposed that I had made a mistake, and turned the sticks round. The threads turned back.”',
        '“Fourth year. It comes in at the bottom. I have found five places where it does. It goes up over the fields as slowly as an old man, and out over the lip, and I have hung over the lip on a rope to see where it goes then. It goes up. It is not driven. It is not sucked, either. I have used the word ‘drawn’, and crossed it out again. It goes as somebody goes who has been told that supper is ready.”',
        '“Ninth year. I can now tell you how strong, and how wide, and at what hour. I cannot tell you why. I have been asked to put down a supposition. I have four, and they are all pretty. So I shall not. HOW IT RUNS IS KNOWN: see tables. WHY IT RUNS SO IS NOT KNOWN. Whoever comes after me, please leave that sentence as it is until it is no longer true. I have worn out two pairs of knees on it, and it is the best thing in the book.”',
      ], study: { hours: 24, topic: `${S}Library.backward`, says: 'You copy out the tables, because one only understands them with one’s hand. Somewhere in the seventh year your own breath has begun to go with it, in at the bottom, and up. You get to the last sentence. You leave it as it is.' } },
      { id: `${S}Library.account`, place: `${S}Library`, title: 'An Account Book, Without a Name', by: 'several people, one after another', kind: 'history', chained: true, damaged: { pages: [2], mend: [['pressed_paper', 2], ['spirit_thread', 1]], says: 'Two leaves have stuck together, and are coming away from the spine. “I have never dared,” says Librarian Cao Zhihui. “If you have a steady hand, and proper paper, and thread, I shall hold the lamp.”' }, pages: [
        'It was found under a hearthstone in the valley, by somebody who was looking for his spade. The cover is gone. It begins in the middle of a month. “Lamp oil, forty jars. Paid.” “Two hundred pairs of soles, for the ones who walk at night. Paid.” “A swing. Rope only; there is a tree.” “Peas.” “Peas.” “To the boy who holds the ladder: a coat, his own is a disgrace.”',
        'Four people have kept it, in turn. One can tell them by their sevens. The second always added the total up twice, and the third drew a cat beside whatever had been too dear. Nowhere do they say what the house was called. Why should they? They lived there. On one page it says: “To the family at the ford, whose lamp we found out. They will not take money. Sent plums.”',
        'The last leaf. “Lamp oil, forty jars.” “Thread.” “The cook wants a bigger pot, and is right.” “To be paid on the first: soles, two hundred pairs.” There is a line ruled under it, ready, as somebody does who is coming back after supper to add it up. Below the line there is nothing. The shoemaker’s receipt lies in the fold. He had written across it later, and the ink is much paler: “Paid. Paid. Paid.”',
      ], study: { hours: 12, gives: { karma: 1 }, says: 'You add up the last page, since nobody else has. It takes you a while: there is the pot, and the thread, and the soles. It comes out exactly. You write nothing down. You lay the ruler where it was lying, under the line.' } },
    ],
    tasks: [{
      id: `${S}Library.cards`, title: 'Who had it before her', land: L, when: { hours: [8, 20], done: [`${S}Library.overdue`] },
      asks: ['“On the last page,” says Librarian Cao Zhihui, “there is an ‘Oh’. In a hundred years she never wrote anything there but ‘No’. I have not slept. Something must have changed her mind, and it was not in this book.” She puts a box on the desk. “I am not supposed to do this. Hold the lamp.”'],
      parts: [
        { is: 'marks', says: 'There are four names above the circle, and you look for what else those four had out.', marks: [
          at('slipPig', 'The first had this book out, and a week later “Pigs, Their Care”. He never brought back “Pigs”.'),
          at('slipSoup', 'The second had nothing but this book and “Soups”. There is soup on both.'),
          at('slipShoes', 'The third took it out with “Knots for Climbers”, and a map of the valley’s edge. She had it for nine years. There is earth on her slip, and the print of a knee.'),
          at('slipBack', 'The fourth had it for one evening. He has written on the back of the slip: “Too sad.”'),
        ] },
        { is: 'solve', says: 'The Master’s circle stands beside three more books, each a little later. Put down how she got there.', right: ['sky', 'knee', 'tables', 'oh'], wrong: 'The librarian shakes her head. “She would not have asked for the tables,” she says, “before she had seen the knee.”', turns: [
          { id: 'tables', label: 'She sent for the tables of nine years' }, { id: 'oh', label: 'She wrote “Oh”' }, { id: 'sky', label: 'She read it, and disagreed' }, { id: 'knee', label: 'She found the print of a knee' },
        ] },
      ],
      end: '“She got it from somebody who knelt,” says the librarian. She takes a small key from her neck, one that you had thought was an ornament. “You can say what you are looking for now,” she says. “That is all I ask.”',
    }],
  },
  // ---- 110. The Master's Tower: nobody has seen her, and nobody does
  {
    id: `${S}Master`,
    people: {
      yushi: {
        offers: [`${S}Master.tray`, `${S}Master.weather`],
        asks: [
          { id: 'figs', ask: 'What does she write about figs?', says: '“‘Riper.’ ‘Less ripe.’ ‘Who chose this one? He may stay.’” Attendant Yu Shi has them all in a tin. “I was going to give notice, that week,” he says. “It was the one about ‘he may stay’.”', when: [{ met: 'yushi', days: 2 }] },
          { id: 'afraid', ask: 'Would you like to see her?', says: 'I used to lie awake over it. One could turn round a little early. One could polish the tray. Then I thought: she has asked one thing of me in nine years, and it is my back. It would be a pity to be bad at it.', when: [{ bond: 'yushi', of: 2 }] },
        ],
        works: [{ is: 'gift', likes: ['lotus_seed_cake', 'honey_cake', 'pale_honey', 'steamed_spirit_rice'], says: 'He thanks you, turns round, waits, and turns back. It is still there. He laughs, and goes red. “Habit,” says Attendant Yu Shi.' }],
      },
    },
    things: { slot: { offers: [`${S}Master.question`, `${S}Master.folded`] } },
    newThings: [{
      id: 'stair', by: 'slot', name: 'The bottom step, inside', use: 'Sit down', hidden: { until: [{ did: `${S}Master.question` }], hint: 'The door is shut. It is not locked. It has never been locked, says the attendant. It is only that nobody has been asked.' },
      works: [{ is: 'dwell', ground: `${S}Master.audience`, label: 'Sit, with your back to the stairs' }],
      text: [{ says: ['The door was open this morning by the width of a hand. Inside there is a stair that goes round and up, and on the bottom step lies a cushion. A note is pinned to it. “Audience,” it says. “Face the door. One may ask. I may be asleep.”'] }],
      seat: 'You face the door. Behind you the stair goes up nine storeys. At the top somebody turns over a page.',
    }],
    grounds: [{
      id: `${S}Master.audience`, place: `${S}Master`, name: 'An audience', dao: 'star', kind: 'stars',
      says: 'You sit on the bottom step, and look at the door. You will not see her. That is understood. But there is the length of the stair, and at the other end of it somebody who has not moved for a hundred years, except to get further.',
      depths: [
        { name: 'The foot of the stairs', hint: 'You have been asked to sit. It is rather a lot, for her.', minutes: 10, says: 'It is only a stair. Somebody is awake at the top of it. You had thought that she would be like a mountain, and it is more as when there is a light on in the kitchen, and you are in bed.' },
        { name: 'The first landing', when: [{ realm: 5 }, { depth: `${S}Terraces.sky`, of: 2 }], hint: 'A slip comes down, step by step, like a leaf. “Go and look at the wanderers first.” And below it: “Spirit Severing. I am sorry. It is not my rule.”', minutes: 15, says: 'You have not moved, and the bottom step is not at the bottom any more. There is a window. Everything that they argue about on the terraces lies down there quite small, with a lamp on it, and a cat goes from crossing to crossing. “They are nearly right,” says the stair. “I have not the heart to tell them.”' },
        { name: 'The fifth landing', when: [{ realm: 7 }, { knows: `${S}Library.backward` }], hint: '“It would only make you giddy. Do you know which way it runs? Read her tables. She was better than I am.” And: “Body Integration.”', minutes: 25, says: 'Now you feel it. It comes in low under the door, and goes up past you, up the stair, round and round, as slow as an old man. She has been sitting in it. She has not been keeping it out, and she has not been holding it. She only put her chair where it goes by, and stayed until it was used to her.' },
        { name: 'The top but one', when: [{ realm: 9 }, { sect: 'nineStar' }, { sectRank: 5 }], hint: '“There is one more, and it is for my own people, when they have been very patient. Earth Immortal. Bring a fig.”', minutes: 30, says: 'There is one door left. You could turn round. Nobody has said so, but it would be allowed now. You think of the attendant, and of his back. You go on looking at the way out.\n\nBehind you somebody breathes in, as one does who has been about to say something for a hundred years. “Thank you,” she says. “Is it still not raining?”' },
      ],
    }],
    tasks: [
      {
        id: `${S}Master.question`, title: 'Folded in four', land: L, gives: { insight: 'star' }, when: { realm: 2, hours: [6, 21], done: [`${S}Library.overdue`] },
        asks: ['“Small notes go in,” says Attendant Yu Shi. “Anybody may. Hardly anybody does. They stand there with the brush, and it turns out that they had only wanted to be let in.” There is a little pile of paper on the ledge, and a stone on it.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('ledge', 'You write it, and cross it out, and write something shorter. You fold it in four. When it is half way through somebody takes hold of the other end, and waits until you have let go.')] },
          { is: 'choose', nextDay: true, says: 'In the morning a small note is lying on the step. What had you asked?', options: [
            { id: 'when', label: '“When will I be ready?”', says: 'She has drawn a line across the paper, and on the line a dot. That is all there is on that side. On the other is written: “You are asking the dot.”' },
            { id: 'see', label: '“What can you see from up there?”', says: '“Less every year. It is wonderful. When I was young I could see everything, and it got in the way so.” And then, smaller: “A person in the field with a hoe. He has stopped, and is looking up. I waved. He cannot have seen.”' },
            { id: 'fig', label: '“Was the fig all right?”', says: 'It is the longest note that anybody can remember. It has two sides, and it is all about the fig. At the bottom, where one would sign, there is a circle in one stroke, and it is closed.' },
          ] },
        ],
      },
      {
        id: `${S}Master.tray`, title: 'Two knocks, and turn round', land: L, again: true, when: { hours: [11, 14], done: [`${S}Library.overdue`] },
        asks: ['“I have a cold,” says Attendant Yu Shi. “If I sneeze with my back turned, she will think that I am laughing.” He puts the tray into your hands: rice, broth, a folded napkin, a fig. “You choose the fig,” he says. “She can tell.”'],
        parts: [
          { is: 'guess', tries: 2, says: 'There are four figs in the bowl.', wrong: 'You reach for the tray, and Yu Shi coughs. “She had one like that in the spring,” he says. “It came down again with a drawing.”', among: [
            { id: 'soft', label: 'The one that has split', tell: 'Half of the bowl is for today, and half for the birds. A wasp has already asked about this one.' },
            { id: 'green', label: 'The hard green one', tell: 'It might be very good on the tenth.' },
            { id: 'bent', label: 'The one that hangs its head', tell: 'The neck gives a little. There is one clear drop at the bottom, like something that it had been about to say.' },
            { id: 'big', label: 'The big shining one', tell: 'It is quite beautiful, and weighs nothing. It has been putting all of it into the skin.' },
          ] },
          { is: 'marks', inOrder: true, holding: 'tray', marks: [{ id: 'knock', says: 'Two knocks. You put it down, and turn round.' }, { id: 'turned', after: 10, says: 'You look at the field. There is no sound at all. Then there is one: somebody has put a spoon down, very gently, on wood.' }], spoilt: { looked: 'You looked over your shoulder. The door is shut, and the tray has not been touched. “Oh dear,” says Yu Shi. “Well. Again. She knows that it is difficult.”' } },
        ],
        end: 'You turn back. The bowl is empty, the napkin has been folded in four, and the stalk of the fig lies in the middle of the plate, pointing at you.',
        later: { asks: ['“You turn round so well,” says Attendant Yu Shi. “She has mentioned it.” The tray is ready. There are four figs in the bowl.'], ends: ['There is a slip under the bowl. “Riper.”', 'There is a slip under the bowl. It says “Good”, and that is all, and Yu Shi asks you whether you know what that is worth in this house.', 'She has left you half of the fig.'] },
      },
      {
        id: `${S}Master.weather`, title: 'What it is like out', land: L, when: { hours: [6, 21], done: [`${S}Master.question`] },
        asks: ['A slip for you has come down. “Somebody ought to go out and look,” it says. “I have the numbers. I should like to know what it is LIKE. Three places will do. Kindly do not round it off.”'],
        parts: [
          { is: 'marks', marks: [
            at('wall', 'The wall is warm on this side, from the morning. A lizard has the best place. It has shut one eye, on your account, and not both.'),
            at('tree', 'There is a leaf on the path. You stand there until another one comes down. It does it in four goes, and rests in between.'),
            at('field', 'Far out somebody is tying up beans. Every now and then he straightens his back, and looks at a gate.'),
          ] },
          { is: 'choose', says: 'You sit on the step with the brush. How do you put it?', options: [
            { id: 'plain', label: 'Only what you saw', says: 'You write “lizard”, and “leaf”, and “beans”. It goes in. There is quiet for so long that you get up to go. Then above you a window is opened, that has not been opened for a very long time. One can tell by the noise that it makes.' },
            { id: 'come', label: '“You could come and look.”', says: 'It goes in, and stays in. Next day Yu Shi shows you the tray. On the napkin is a drawing of a stair, with nine landings, and on the eighth stands a pair of slippers with their toes pointing down.' },
          ] },
        ],
      },
      {
        id: `${S}Master.folded`, title: 'One more fold', land: L, gives: { art: 'cat_formation_threeStakesGuardingArray' }, when: { sect: 'nineStar', sectRank: 3, done: [`${S}Master.weather`] },
        asks: ['It is one sheet, folded very small. “This is a formation,” is written on the outside. “I am leaving it to somebody. It has been folded in the right order. If you unfold it in the wrong one, it is a hat.”'],
        parts: [{
          is: 'solve', says: 'There is a little on every fold, and you can read only the uppermost. “First open what keeps the wind off.” “When the wind is off, see to the back, for one is always hit from there.” “Then the front, and that is only for show.” “Then stand in it. If you do not stand in it, it is stationery.”',
          turns: [{ id: 'front', label: 'The fold in front' }, { id: 'stand', label: 'Step on to the paper' }, { id: 'wind', label: 'The fold on the windward side' }, { id: 'back', label: 'The fold behind you' }], right: ['wind', 'back', 'front', 'stand'], wrong: 'It is a hat. It is quite a good one. You fold it up again along the old creases, and behind the door somebody is not laughing.',
        }],
        end: 'Three stakes, and you in the middle, and round you a quiet as wide as a table. In one corner of the paper is a circle, drawn with one stroke. She has left it a little open, on the side where you are.',
      },
    ],
  },
  // ==== The Returning Lamp
  // ---- 111. The Lamp Road
  {
    id: `${P}Road`,
    people: {
      renan: {
        offers: [`${P}Road.middle`],
        works: [
          { is: 'rooms', inn: `${P}Road.house`, label: 'Which room?' },
          { is: 'gift', likes: ['bone_broth', 'spirit_rice', 'beeswax', 'lotus_seed_cake', 'steamed_spirit_rice'], says: 'She says that it will do for the soup, and thanks you. It is a cushion, or whatever it is. It is all for the soup.' },
        ],
        asks: [
          { id: 'say', ask: 'What do you say to them?', says: '“Mind the step,” says Innkeeper Ren Anhe. “And there is a hook for your coat. And whether they take salt.” She wipes the hatch. “When I began I had a sentence ready. It was beautiful. A man looked at me, and said, ‘Is there a hook?’”', when: [{ met: 'renan', days: 1 }] },
          { id: 'oil', ask: 'Tell her about the pale oil', says: '“For the back stair,” says Ren Anhe at once. “There are some who only come up after everybody is in bed. The board creaks, and I put out a bowl. They never complain. But I have thought that they must find it dreadfully bright.”', when: [{ knows: `${L}:palewater.lampOil` }] },
        ],
      },
      shulin: { asks: [{ id: 'next', ask: 'What will you do when you get home?', says: 'Beans, I expect. She did the beans. I have been standing in front of them since the spring. I thought that there was a trick to it. The innkeeper says that one puts them in the ground.', when: [{ did: `${P}Road.face` }] }] },
      geng: {
        asks: [{ id: 'wood', ask: 'Do you count the wooden ones?', says: '“I have been told that I need not,” says Porter Hao Geng. He looks along the wall. There is one cup more than there are walkers. “It does not drink it,” he says. “It holds it. One can see that it likes to be asked.”', when: [{ did: `${P}Craft.walk` }] }],
        works: [{ is: 'gift', likes: ['wine_jar', 'roast_beast_meat', 'dark_honey', 'bone_broth'], says: 'He puts it on the wall beside the cups. In the morning it will have been divided by twelve.' }],
      },
    },
    newPeople: [{
      id: 'pilgrim', by: 'lamps', name: 'A pilgrim with two lamps', who: 'One is his. He has been asked to bring the other one, and does not know by whom.', look: 'monk', comes: { oneIn: 3 }, hours: [14, 22],
      lines: [
        { says: 'A woman gave it to me at the ford. She said, “You are going that way,” and she was gone. So I am going that way. I had been on my way to the seaside.' },
        { says: 'I was at the seaside. It was very big. A boy there gave me a lamp, and said, “You are going that way.” I must have the kind of face.', when: [{ met: 'pilgrim', days: 2 }] },
      ],
      asks: [{ id: 'heavy', ask: 'Is it heavy?', says: 'The first day it was. Then I changed hands. I do not think that it is about how much it weighs. When I put it down, I feel that I have left somebody standing.', when: [{ met: 'pilgrim', days: 1 }] }],
    }],
    newThings: [
      {
        id: 'offerings', by: 'lamps', name: 'A long shelf by the gate', use: 'Look at what has been left', offers: [`${P}Road.shelf`],
        text: [
          { says: ['“WHAT YOU HAVE BROUGHT, AND CANNOT CARRY FURTHER,” it says over it. There is a cake tin there. A left glove. A cradle, very clean. A key, with a label: “It was never locked, she only said so.” Nobody takes any of it away. They dust round it.'] },
        ],
      },
      {
        id: 'oddLamp', by: 'geng', name: 'A lamp between two lamps', use: 'Look at it', text: [
          { says: ['The road lamps stand twelve paces apart. Between the fourth and the fifth is another one, not quite the same colour, and not quite on a post. When you look back it is between the fifth and the sixth.'] },
          { says: ['There it is again, between two lamps, not quite on its post. You know who that is. She is counting. You put your hand over the light of the lamp next to you, and take it away, and the odd one goes out and comes on again: one more. Then it runs off across the field on four legs.'], when: [{ knows: `${L}:lanternVixenWood.vixen` }] },
        ],
      },
    ],
    inns: [{
      id: `${P}Road.house`, place: `${P}Road`, name: 'The mourners’ inn',
      rooms: [
        { id: 'warm', name: 'The room beside the kitchen', says: 'One hears the ladle through the wall all night. People ask for this one the second time that they come.', price: 1 },
        { id: 'two', name: 'A room with two beds', says: 'She gives it to people who come by themselves. The other bed has been turned down as well. Nobody has ever complained about it, and some have slept in it.', price: 3 },
        { id: 'thick', name: 'The room with the thick walls', says: 'It is for shouting in. There is a mat, a candle, and a stack of old plates that nobody would miss. Most people find that they want to be quiet instead, and it is very good for that too.', price: 8, quiet: true },
      ],
      book: [
        '“I was passing.”',
        '“I was passing.” It is another hand. There are nine of these on the first page.',
        '“I had meant to be brave, and was asked whether I take salt. Thank you for the handkerchief. I have washed it. It is behind the clock.”',
        '“He would have said that the soup wanted pepper. It did want pepper. I cannot tell you how glad I am.”',
        '“We are eleven. We have not all been in one room since the wedding. We have been laughing until three. We hope that nobody minded.” Under it, in a different ink: “Next door. Please do it again.”',
        '“I did not go up. I shall next year. She says that it keeps.” There are six entries below, one a year, in the same hand. The last one is: “Went up.”',
      ],
    }],
    tasks: [
      {
        id: `${P}Road.middle`, title: 'Carry the middle', land: L, again: true, when: { hours: [15, 19] },
        asks: ['“At four they go up,” says Innkeeper Ren Anhe. “There is one of us in front, and one behind. In the middle it goes to pieces. Somebody stops, and then all of them behind stop as well. It wants somebody with a lamp in the middle, who goes on walking.” He looks at your boots.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'lamp', marks: [
          at('gate', 'About twenty people. They have dressed as one does to have one’s picture painted. You lift up the lamp, and they begin to walk, since somebody has.'),
          at('bendTwo', 'A woman has stopped. She is looking for something in her bag. You walk more slowly, and hold the lamp so that she can see into it. It was not in the bag. She comes along.'),
          at('bridge', 'A child wants to know whether he is up there. “No,” says his father. “His name is.” The child thinks about it. “Then who has got the rest?” he asks. Nobody minds. Several of them nod.'),
          at('stepsTop', 'The one in front has reached the door, and the one behind has reached the steps.'),
        ], spoilt: { hurried: 'You were going at your own pace. There is a gap behind you as long as a field. You go back and fetch them.' } }],
        end: 'They go in past you. An old man takes the lamp out of your hand and gives it back again. He had only wanted to hold it for a moment.',
        later: { asks: ['They are standing about at the gate with their hats in their hands. “In the middle,” says Innkeeper Ren Anhe, and gives you the lamp.'], ends: ['On the way down again they talk. One of them has found out that he knew the same dog.', 'Nobody stopped today. At the top somebody says: “Is that all?” And somebody else says: “Yes. That is what is so good about it.”', 'A girl asks whether she may carry the lamp on the last stretch. She does it very well.'] },
      },
      {
        id: `${P}Road.shelf`, title: 'As far as here', land: L, when: { hours: [6, 22] },
        asks: ['A man has been standing in front of the shelf for some time. He has got a lute case under his arm, and it is not a lute that is in it. “It says, ‘cannot carry further’,” he says to you. “How does one know? I could carry it further. I have carried it for eight years.”'],
        parts: [{ is: 'choose', options: [
          { id: 'put', label: '“You could put it down and see.”', says: 'He puts it down. He walks to the third lamp, and stands there. He swings his arms. Then he comes back, and gives the case a pat, as one does to a horse that is staying the night with friends. “I shall look in on the way back,” he says.' },
          { id: 'show', label: '“What is it?”', says: 'It is a pair of ice skates. There has never been any ice in this valley. “She had read about it,” he says. He holds one up, and the lamps run along the blade. By now there are five people looking. One of them comes from Frostpeak, and tells them all what it sounds like.' },
          { id: 'keep', label: '“Then carry it.”', says: 'He looks at you as if you had taken a stone off his foot. “May one?” he says. “It says, on the notice...” He reads it over again. “No,” he says. “It does not say that one has to.” He goes up the road with the case under his arm. He goes quite differently.' },
        ] }],
      },
    ],
  },
  // ---- 112. The Outer Court of the Lamp
  {
    id: `${P}Outer`,
    people: {
      chang: {
        offers: [`${P}Outer.twelve`],
        asks: [{ id: 'sleep', ask: 'Do the beds stay made?', says: '“Eighteen of them do,” says Gong Chang. He smooths a sheet that does not need it. “The seventh I find on the mat. The quilt, I mean. It is a slippery quilt.” He thinks. “And somebody has shut the window at the fourteenth, now and then. About as far as a hand.”', when: [{ did: `${P}Outer.beds` }] }],
        works: [{ is: 'gift', likes: ['furn_cushion', 'woven_silk', 'honey_cake', 'beeswax', 'steamed_spirit_rice'], says: '“For the twentieth?” he asks. You say that it is for him. He has to sit down on the ninth bed for a moment.' }],
      },
      lian: {
        asks: [{ id: 'join', ask: 'Ask how one comes to live here', says: 'One day you do not go home. That is how it was with all of us. Then there is a talk, and a gate book, and somebody asks you your name twice. But I have never known it to begin with the gate book.', when: [{ met: 'lian', days: 2 }] }],
        works: [{ is: 'gift', likes: ['rice_vinegar', 'steamed_spirit_rice', 'lotus_seed_cake', 'medicine_jar'], says: 'She touches her heart. You touch yours. Somebody at the next table passes you both the pickles.' }],
      },
    },
    newThings: [
      {
        id: 'guestLoft', by: 'well', name: 'The visitors’ loft', use: 'Ask about a bed', serves: ['bed'],
        text: [{ says: ['Four beds over the wash house, warm from below. Over the door it says: “GUESTS. You need not be sad to stay here.” Somebody has added: “But if it comes on in the night, there is a bell.”'] }],
      },
      {
        id: 'supperStove', by: 'lian', name: 'The end of the big stove', use: 'See what is cooking', works: [{ is: 'bench', craft: 'cuisine', label: 'Take a pan' }],
        text: [{ says: ['A hundred and ninety people eat at six, and all of the pots are stirred by a cook who talks without stopping from two until half past five. At half past five she shuts her mouth like a drawer. She leaves the end of the stove to anybody who can chop and listen at once.'] }],
      },
      {
        id: 'wellBench', by: 'well', name: 'The bench by the well house', use: 'Sit down', works: [{ is: 'dwell', ground: `${P}Outer.first`, label: 'Sit as the new ones do' }],
        text: [{ says: ['Everybody who comes here new is sent out to sit on this for the first week. There is no teaching. After a while somebody comes by with two buckets, and says, “How is it going?”, and goes on. It is thought to be the hardest week.'] }],
        seat: 'The small lamp over the third bucket is swinging a little. Nothing has touched it.',
      },
      {
        id: 'lampRack', by: 'chang', name: 'A rack with twelve lamps', use: 'Look at the slate', works: [{ is: 'records', courses: [`${P}Outer.twelve`] }],
        text: [
          { says: ['Trim, fill, light, twelve times over. The new ones learn it on this rack, and the slate beside it has their times on it. The bottom line says “Gong Chang, first day: put out the thirteenth.” There are twelve lamps.'] },
          { says: ['Your name has been written on the slate, and somebody has already corrected the time by one breath, in your favour.'], when: [{ course: `${P}Outer.twelve`, tier: 2 }] },
        ],
      },
    ],
    grounds: [{
      id: `${P}Outer.first`, place: `${P}Outer`, name: 'The first week', dao: 'soul', kind: 'soul',
      says: 'You sit on a bench, by a well, and people go past. That is all that anybody will say about it. You had expected incense.',
      depths: [
        { name: 'Is anything happening?', hint: 'Sit down. It is a bench.', minutes: 3, says: 'You wait for it to begin. A person goes by with a ladder. You wait. A person goes by without the ladder. You notice that you have been holding your breath since the ladder, and that nobody had asked you to.' },
        { name: 'Whose is that?', when: [{ realm: 2 }], hint: 'They say that there is a second part, after the boredom. For that you need a foundation under you.', minutes: 5, says: 'It has made you sad, and you do not know what about. Then the girl with the buckets has gone round the corner, and you are not sad any more. So it was hers. You sit there and are quite shaken. How many of your moods, you wonder, have been somebody else’s, going past?' },
        { name: 'How is it going?', when: [{ realm: 4 }, { knows: `${S}Library.threeLamps` }], hint: 'What is it here that sits? They will not tell you. They think that it is very funny. It is written down in the Library Court, over at the Pavilion, for whoever can count to three. And bring a Nascent Soul.', minutes: 10, says: 'The first is counting ladders. The second leans towards supper. On the right shoulder there is one that does not do anything, and it has been sitting here since the first day, perfectly content, and waiting for the other two to be done. “How is it going?” says somebody with two buckets. You find that you are laughing. “Yes,” he says, “that is about when it does.”' },
      ],
    }],
    tasks: [{
      id: `${P}Outer.twelve`, title: 'Twelve before the bell', land: L, again: true, when: { hours: [15, 20] },
      asks: ['“Trim it, fill it, light it, and go on to the next,” says Gong Chang. “One would think that it was the same each time.” There are twelve in a rack. The supper bell goes when it goes. “And do not run. They see you coming, and it makes them nervous.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'oilCan', marks: [
        { id: 'one', says: 'Trim, fill, light.' }, { id: 'two' }, { id: 'three', says: 'This one has been hung too low, for somebody short.' }, { id: 'four' }, { id: 'five' }, { id: 'six', says: 'Half. The sixth is always sulky. You wait for it for one breath.' },
        { id: 'seven' }, { id: 'eight' }, { id: 'nine' }, { id: 'ten' }, { id: 'eleven' }, { id: 'twelve', says: 'The bell.' },
      ], spoilt: { ran: 'All of them have ducked. Three have gone out. “Yes,” says Gong Chang. “I did that for a month.”' } }],
      course: { by: 'time', tiers: [{ name: 'Before the soup is cold', within: 130 }, { name: 'Before the bell', within: 95, gives: { skill: 'enchanting' } }, { name: 'Before Gong Chang', within: 70, gives: { insight: 'light' } }] },
      later: { asks: ['Twelve lamps, unlit. Gong Chang has turned over the sandglass, and is looking the other way so as not to hurry you.'], ends: ['They burn in a row, all at the same height. The sixth is a little taller than the rest, out of spite.', 'Somebody short has come, and stands under the third, and reads a letter.', '“Would you do the thirteenth as well?” says Gong Chang. You look at him. “It was worth trying,” he says.'] },
    }],
  },
  // ---- 113. The Court of Names
  {
    id: `${P}Names`,
    people: {
      miao: {
        offers: [`${P}Names.read`, `${P}Names.pipe`],
        works: [
          { is: 'judge', eye: `${P}Names.tray`, label: 'Go through the tray with her' },
          { is: 'gift', likes: ['pine_soot_inkstick', 'bamboo_writing_brush', 'xuan_sheet', 'cloud_silk_sheet', 'honey_cake'], says: 'She writes on the wrapping where it was found, and when, and by whom. Then she catches herself, and unwraps it.' },
        ],
        asks: [
          { id: 'small', ask: 'Tell her how a small name is asked for', says: '“You go round and ASK,” says He Miao. She has put down the glass. “I have been trying to work it out from the buttons.” She pulls the long list to her, and beside the half that says “Zhuzi, who was fat” she writes: “Who says? Go and ask them what they shouted.”', when: [{ knows: `${L}:hallOfSmallNames.names` }] },
          { id: 'end', ask: 'What if one never finds the other half?', says: 'Then it stays on the tray, and I say good night to it. There is a shoe that has been here since before me. I have never known anything about it but that he walked on the outside of his foot. I should know him in a crowd.', when: [{ bond: 'miao', of: 1 }] },
        ],
        lines: [{ says: 'You are quicker than I am, now. I still look at what it is. You look at what was done with it.', when: [{ eye: `${P}Names.tray`, of: 2 }] }],
      },
    },
    newThings: [{
      id: 'tray', by: 'miao', name: 'The tray', use: 'Look at it', text: [
        { says: ['It has a cloth on it, and each thing has a small hollow of its own in the cloth. A buckle, a pipe, a child’s shoe, half a comb, a door handle. Beside each lies a slip that says where it lay, and which way it was pointing.'] },
        { says: ['The pipe has gone from the tray. Its hollow has been left in the cloth. He Miao says that one does not shake it out at once. One waits until somebody else needs the room.'], when: [{ did: `${P}Names.pipe` }] },
      ],
    }],
    eyes: [{
      id: `${P}Names.tray`, place: `${P}Names`, name: 'Whose hand was it?',
      says: 'The walkers find them along the road, under the leaves. They say nothing about who it was. But a thing that has been used for thirty years has been worn by somebody, and always in the same place. “Do not ask what it is,” says Copyist He Miao. “Ask what it has been doing.”',
      answers: [{ id: 'house', label: 'Somebody who kept a house' }, { id: 'road', label: 'Somebody who was on the road' }, { id: 'trade', label: 'Somebody with a trade' }, { id: 'child', label: 'Somebody small' }],
      lots: [
        { id: 'handle', says: 'A door handle. The brass has been polished through on top. On one side is a dent at the height of a hip, such as one makes when both hands are full.', right: 'house', why: 'She shut it with her hip, every day, with a basket on her arm. It was her own door.' },
        { id: 'sole', says: 'A sole with four layers of leather, each of a different colour, and sewn on with four kinds of thread.', right: 'road', why: 'Four towns, and four cobblers. Nobody who stays at home has his boots mended by strangers.' },
        { id: 'knife', says: 'A small blade, ground down to half its width. It is worn hollow on the left side and is quite new on the right.', right: 'trade', why: 'It always cut in the same direction. That is leather, or reed. He Miao writes down both.' },
        { id: 'spoon', says: 'A wooden spoon. There are tooth marks on the handle. They are all at the same height, and very close together.', right: 'child', why: 'And then somebody has sanded it down once, and there are new ones on top.' },
        { id: 'cup', says: 'A tin cup with a ring on it. The bottom is black, and the ring is bright where a strap has rubbed.', right: 'road', why: 'It was cooked in, and then it was hung on something that walked.' },
        { id: 'keys', says: 'Eleven keys on a loop. Ten are rusty. The eleventh has a bit of red wool on it, so that one can find it in the dark.', right: 'house', why: 'The larder, the linen, the shed, and so on. The red one is for whoever came home late.' },
        { id: 'thimble', says: 'Half a pair of scissors, with a rag wound round the grip, and under the rag another rag.', right: 'trade', why: 'If you cut cloth from morning to night, it is not the cloth that wears out first.' },
        { id: 'top', says: 'A round piece of wood with a nail in it. The point of the nail is as blunt as a thumb.', right: 'child', why: 'A top. It must have been spun a very great deal. Somebody was the champion of some yard.' },
        { id: 'needle', says: 'A darning egg, with a crack in it. On the crack is glue, and over the glue somebody has painted a small chick.', right: 'house', why: 'It was dropped, and there were tears. Then there was a chick.' },
        { id: 'chalk', says: 'A brass weight with nine notches down the side, and a tenth begun. It fits into a palm and nowhere else.', right: 'trade', why: 'Notches for the years, or for apprentices. A plumb bob. All of the walls stood straight.' },
        { id: 'staff', says: 'The iron tip of a staff, worn slantwise. There is red dust in the socket, and under that grey, and under that white.', right: 'road', why: 'White is Mirage, grey is here. He was on his way home, then.' },
      ],
      ranks: ['May hold the glass', 'Asks what it was doing', 'Turns to the door and calls'], gives: [{ skill: 'divination' }, { insight: 'emotion' }],
    }],
    tasks: [
      {
        id: `${P}Names.read`, title: 'Page two hundred and six', land: L, again: true, when: { hours: [5, 8] },
        asks: ['The small bell has gone. “It is Chai Dou’s turn, and he has no voice,” says He Miao. “It is not hard. One reads what is there. One does not do it beautifully. If you do it beautifully, they listen to you.” She gives you the page. It is still a little damp.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'page', marks: [
          at('stepTop', 'You stand on the top step. There is nobody in the yard. You begin all the same, as one goes into a dark room and says hello.'),
          { id: 'names', after: 10, says: '“An Shuo. An Shuo the younger. An, the wife of the ferryman.” You had thought that it would be sad. It is more like the calling of a register.' },
          { id: 'stumble', after: 10, says: 'There is one that you cannot make out. You stop. You say what you can see of it: “Somebody Lan, with an ear-ring.” From behind you He Miao says, quietly: “She will know.”' },
          { id: 'last', after: 10, says: '“And whoever comes next.” That is on every page.' },
        ], spoilt: { hurried: 'You have left one out. You can feel it, as when one has gone up a stair that is not there. You go back to the top of the page.' } }],
        end: 'You look up. All along the galleries people are standing with their brooms and buckets, quite still. Then somebody puts a bucket down, and it is morning.',
        later: { asks: ['“It is a short page today,” says He Miao. “Forty Bais, one after another. They were never all in one room before.”'], ends: ['The last of them had only half a name. You say the half as if it were a whole one.', 'A woman has come in at the gate, and stands there with her hat in her hand. She says that she had only wanted to hear whether you would say it right.', 'By now you know some of them. You are pleased when it is their turn.'] },
      },
      {
        id: `${P}Names.pipe`, title: 'A pipe that was never lit', land: L, when: { hours: [7, 20], done: [`${P}Names.thimble`] },
        asks: ['“It has been on the tray for nine years,” says Copyist He Miao. “I cannot do it. There is not a trace of smoke in it. Who carries a pipe for thirty years, and never lights it?” She pushes it over to you. The stem has been chewed flat.'],
        parts: [
          { is: 'marks', marks: [
            at('bowl', 'The bowl is as clean as on the day when it was bought. But there is a dent in the rim, where it has been knocked out, again and again, on something hard. He knocked it out, and there was nothing in it.'),
            at('stem', 'He only ever held it in the left corner. So the right one was free. You try it. One can talk very well like that. One can talk to sheep.'),
            at('mark', 'Under the bowl somebody has scratched a small lamp, standing in straw. You have seen that before: a low wall, and all the lamps of a village inside.'),
          ] },
          { is: 'solve', says: 'Say who he was. Begin with where.', right: ['lampfold', 'shepherd', 'promised'], wrong: 'She holds the slip against the light. “Would he turn round for that?” she says. You both look at the pipe. He would not.', turns: [
            { id: 'shepherd', label: 'He kept sheep there, once' }, { id: 'lampfold', label: 'He came from Lampfold' }, { id: 'smoker', label: 'He was a great smoker' }, { id: 'promised', label: 'He had promised somebody to give it up' }, { id: 'plumbank', label: 'He came from Plumbank' },
          ] },
        ],
        end: '“Old Wei!” says a walker who is going by with a ladder. “He kept the fold, when it was still for sheep. She said, it is me or the pipe. He told everybody that he had got both.” He Miao is writing already.',
      },
    ],
  },
  // ---- 114. The Inner Court of the Lamp: the deepest ground in the game
  {
    id: `${P}Inner`,
    people: {
      shuian: {
        offers: [`${P}Inner.doors`, `${P}Inner.whose`],
        works: [
          { is: 'gift', likes: ['furn_cushion', 'soul_calming_incense', 'honey_cake', 'pale_honey', 'steamed_spirit_rice'], says: 'She yawns, on purpose. You yawn. “Thank you,” says Keeper Shui An. “That is the nicest thing about you.”' },
        ],
        asks: [
          { id: 'stay', ask: 'What happens to those who stay in?', says: 'They wake up. In the end everybody does: one gets hungry. But they wake up cross, and for some weeks they think that this is the wrong one. We give them carrots to peel. It is hard to believe that a thing is a dream when you have peeled forty of it.', when: [{ did: `${P}Inner.dream` }] },
          { id: 'yours', ask: 'Do you dream yourself?', says: '“I keep a hall,” says Shui An. “In my dream. I walk round and make sure that everybody is covered.” She thinks about it. “I have been told that I ought to take a holiday.”', when: [{ met: 'shuian', days: 3 }] },
        ],
      },
    },
    things: { cell: { works: [{ is: 'dwell', ground: `${P}Inner.mat`, label: 'Shut the door, and sit' }] } },
    newPeople: [{
      id: 'hushan', by: 'shuian', name: 'Hu Shan', who: 'He was in his grandmother’s kitchen for nine days. Now he peels carrots.', look: 'townsman', hours: [8, 19], seen: [{ did: `${P}Inner.dream` }],
      lines: [
        { says: 'It was you with the chair. I thought so. You have the hands for it. I have had carrots for a week now, and I must say that they are extremely real.' },
        { says: 'I went home on the ninth. Somebody else lives in the house. They let me look into the kitchen. The chair was by the stove. I said, who put that there? They said that it had always stood there.', when: [{ met: 'hushan', days: 2 }] },
      ],
      asks: [{ id: 'miss', ask: 'Would you go back in?', says: 'Every night, for about a minute. Then I think of her coming back with the flour, and finding a grown man under the table.', when: [{ met: 'hushan', days: 1 }] }],
    }],
    newThings: [{
      id: 'doorSlate', by: 'shuian', name: 'A slate beside the ring', use: 'Read it', works: [{ is: 'records', courses: [`${P}Inner.doors`] }],
      text: [{ says: ['“DOORS WALKED PAST,” it says at the top, and beneath it are names, and strokes. Somebody has eight. Against one name there is a single stroke, and next to it in another hand: “It was my own front door, and there was a smell of cake. I am not sorry.”'] }],
    }],
    topics: [{ id: `${P}Inner.dreaming`, place: `${P}Inner`, name: 'How to know a dream from inside', says: 'Look for the draught. A dream has every door that you could wish for, and none of them lets in the cold. The plain one with a draught under it is the way that you came.' }],
    grounds: [{
      id: `${P}Inner.mat`, place: `${P}Inner`, name: 'The one mat', dao: 'soul', kind: 'soul',
      says: 'A mat, a lamp, a door that shuts. People have sat in here for longer than the walls have stood, and what they found out goes down like a well, one ring below another. Nobody will tell you how deep it is. “It depends on who is sitting,” says Keeper Shui An. “Knock on the floor if you want soup.”',
      depths: [
        { name: 'Yes, that too', hint: 'The door is open. It is only a room.', minutes: 5, says: 'They come in one after another. The one about the money. The one about what you ought to have said. You have been standing at the door for years with your arms out. You step aside. They come in, and look round, and there is only the one mat, and you are on it. “Yes,” you say to each of them. “That too.” They go and stand along the wall.' },
        { name: 'Three lamps', when: [{ realm: 3 }, { knows: `${S}Library.threeLamps` }], hint: 'You see one lamp in here. There ought to be more, and you do not know where to look for them. It is in a book, in the Library Court of the Nine Star, on the third shelves. And it wants Core Formation.', minutes: 10, says: 'Somebody has carried off the lamp, and it is not dark. Above your forehead somebody is reading. On the left there is a leaning. You wait until you are bored with them both. On the right it is as quiet as a cat on a step. So that is who has been letting you see.' },
        { name: 'The plain door', when: [{ realm: 4 }, { did: `${P}Inner.dream` }], hint: 'The walls have begun to be somebody’s kitchen. One ought to have gone into another person’s dream and come out again, before one goes into one’s own. Nascent Soul.', minutes: 15, says: 'It is all there: the garden, the sea, the people as they were on their best day. They are holding places for you. You go along past them and nod, and you do not hurry. At the end is a plain door. There is a draught under it. You have never in your life been so fond of a draught.', topic: `${P}Inner.dreaming` },
        { name: 'Nobody on the mat', when: [{ realm: 5 }, { knows: `${L}:mothfall.stillness` }], hint: 'You are holding still, and that makes a noise. There is a wood, not far from here, where they can tell that at once. They have wings. Go and find out from them how one stops being about to move. Spirit Severing.', minutes: 20, says: 'There had always been somebody who was sitting. He sat rather well. He had been watching himself do it. You are no longer about to do anything, and he looks round for his audience, and there is none. He gets up and goes out on tiptoe. The mat is warm. The lamp is burning. It is being sat.' },
        { name: 'All who are quiet', when: [{ realm: 6 }, { knows: `${L}:lipWhereNamesComeBack.quiet` }], hint: 'It is so quiet, and you do not know what sort of quiet it is. Is there nobody there, or are they all at rest? One learns to tell those two apart up on the lip, where names come back. Void Refinement.', minutes: 25, says: 'It goes down further than you do. There are others below you, a great many, row under row, and each of them sat here once with a draught at his back. None of them says anything. You had always thought that silence was where something is missing. This one is full. Somebody moves up a little.' },
        { name: 'What they turned round for', when: [{ realm: 7 }, { knows: `${L}:hallOfSmallNames.names` }, { depth: `${L}:lipWhereNamesComeBack.echo`, of: 4 }], hint: 'They are here, and you would like to greet them, and you do not know how. A name for somebody who has none is asked for. You have to have heard your own names, too, all of them, on the edge of the valley. Body Integration.', minutes: 30, says: 'You do not call them anything. You ask. It goes down through the rows like a lamp being handed along, and out of the dark it comes back up, one after another, small and rather shy: Bucket. Little Seven. Sanniang. Oi. What each of them turned round for. It is not a great secret. It is only that somebody, once, was glad to see them coming.' },
        { name: 'The bottom step', when: [{ realm: 9 }, { depth: `${L}:mothfall.white`, of: 4 }, { did: `${P}Head.wick` }], hint: 'There is one more below that. You can feel it with your foot, as one does in the dark. You would have to have been nobody, on the white stone at Mothfall. You would have to have trimmed the great lamp. And be an Earth Immortal, and even then not in a hurry.', minutes: 30, says: 'It is a step. It is worn in the middle, and a little to one side. There is no hall below it, and no light, and no voice. There is only somebody sitting there who has been waiting up, and it is so late that they have nearly nodded off.\n\nYou had thought that you were going down to find something out. You sit down beside them. “There you are,” they say, in your own voice, and move the lamp over so that it falls on the both of you. “How was it?”\n\nAfter a while you begin to tell them.' },
      ],
    }],
    tasks: [
      {
        id: `${P}Inner.doors`, title: 'The other doors are nicer', land: L, again: true, when: { realm: 3, done: [`${P}Inner.dream`] },
        asks: ['“You know which one is yours,” says Keeper Shui An. “So now you can practise not going in at the rest. It is a passage, with doors on both sides. They have been told what you like.” She covers you up. “I would eat something first.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          at('doorCake', 'Cake. It is your own front door, and somebody is humming. You walk past.'), at('doorSea', 'The sea. It is going out, and has left something shining.'), at('doorRight', 'Everybody is in there with whom you ever argued. They are all saying that you were right. You walk faster.'),
          at('doorSword', 'A ring, and a crowd, and a sword that fits your hand. They are calling out your name, and pronouncing it properly.'), at('doorLate', 'Somebody is sitting in there with their back to you, and has kept your place. You know the back.'), at('doorSorry', 'It is a small room. Somebody would like to say that he is sorry. You had stopped waiting for that. You stand there for a while with your hand on the frame.'),
          at('doorEmpty', 'There is nothing in it. No one wants you for anything. It has a window. It is much the hardest.'), at('doorPlain', 'It is plain, and it sticks a little at the bottom. A draught comes out from under it, and there is a smell of carrots.'),
        ], spoilt: { stayed: 'It was only going to be for a moment. Somebody is shaking you by the foot. “Which was it?” asks Shui An, with her chalk ready. You tell her. “That is a good one,” she says.' } }],
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'Past the cake', marks: 3 }, { name: 'Past the one who waited', marks: 5, gives: { skill: 'divination' } }, { name: 'Out by the plain one', marks: 8, gives: { insight: 'dream' } }] },
        later: { asks: ['“They have rearranged themselves,” says Keeper Shui An. She yawns, and you are half way there already.'], ends: ['You wake up with your hand round a door handle. There is none. You open your hand.', 'Hu Shan hands you a carrot, without being asked, and a knife.', '“You were smiling at the seventh,” says Shui An. “But your feet went on. That is all that I look at.”'] },
      },
      {
        id: `${P}Inner.whose`, title: 'Not mine', land: L, again: true, when: { realm: 3, done: [`${P}Inner.dream`] },
        asks: ['Nine people lie with their heads together, and it runs from one to the next. “I shall leave you in there for as long as it takes to boil an egg,” says Keeper Shui An. “When you come out you tell me which one was yours. It is always the one that you would rather not have.”'],
        parts: [{ is: 'guess', tries: 2, says: 'Four of them come by. Which one is yours?', wrong: '“That is the baker’s,” says Shui An. A man in the ring says, without opening his eyes: “It is, too. Give it here.”', among: [
          { id: 'fall', label: 'The one about falling', tell: 'One falls and falls, and there is a smell of flour. You have never owned an apron.' },
          { id: 'exam', label: 'The one about the examination', tell: 'You have not learnt for it. The questions are all about bees. You look down, and the hand that holds the brush has six rings on it.' },
          { id: 'train', label: 'The one about the ferry', tell: 'It is leaving, and you are running. On the deck stands a woman with four children, and they shout: “Mother!” They mean you. That is kind of them.' },
          { id: 'said', label: 'The one about what you said', tell: 'It is only a room, and somebody’s face, a moment after you had said it. It is quite small. You look for the thing in it that is not yours, and you cannot find it.' },
        ] }],
        end: '“Good,” says Keeper Shui An. “It goes away as soon as one says ‘mine’ to it. Well. It does not go away. But it sits down.”',
        later: { asks: ['There is a gap in the ring, and it is as wide as you. “An egg,” says Shui An, and turns the glass over.'], ends: ['The baker opens one eye. “Yours is worse than mine,” he says, with respect.', 'It has sat down before you have finished saying it.', 'She has really boiled an egg. You halve it.'] },
      },
    ],
  },
  // ---- 115. The Lampwrights' Quarter
  {
    id: `${P}Craft`,
    people: {
      muqing: {
        offers: [`${P}Craft.mend`, `${P}Craft.dark`],
        works: [
          { is: 'order', maker: `${P}Craft.walkers`, label: 'Have something made' },
          { is: 'gift', likes: ['maple_joint', 'cloud_pine', 'ironwood', 'honey_cake', 'spider_silk'], says: 'She bends it to see which way it would like to go, and nods. She does that with cakes as well.' },
        ],
        asks: [
          { id: 'feet', ask: 'Whose walks have you got?', says: 'My mother’s, for the lower road. An old letter carrier, who has gone since. Porter Hao Geng, but we had to take that one off again: it stopped at every wall to put down a cup. And yours. People have asked whether there might be a second of yours.', when: [{ did: `${P}Craft.walk` }] },
          { id: 'hollow', ask: 'What do you put inside them?', says: 'Nothing. It is only wood. I tell them where the bad stretch is, and that somebody might be out there. Then I shut the lid. If anything has got in by then, it is not from me.', when: [{ bond: 'muqing', of: 2 }] },
        ],
      },
    },
    newPeople: [{
      id: 'xiaoman', by: 'sheds', name: 'Kou Xiaoman', who: 'She makes the great lamps, and breaks two out of three. The third is worth it.', look: 'discipleFemale', hours: [8, 21],
      lines: [
        { says: 'Do not come any closer! Now you can. No. Now.' },
        { says: 'Did you hear that? That was the crack before it cracks. If one is quick, one can say sorry to it.', when: [{ met: 'xiaoman', days: 1 }] },
        { says: 'You can have the end of my bench. The end that is burnt is mine. You may burn the other one.', when: [{ craft: 'lamps', rank: 1 }] },
      ],
      asks: [
        { id: 'laugh', ask: 'Why do you laugh when they break?', says: 'Because then it was not that one! If it breaks, I know something. If it holds, then I have to give it away, and I never find out how much more it would have taken.', when: [{ met: 'xiaoman', days: 1 }] },
        { id: 'fire', ask: 'Tell her which wick wants which fuel', says: '“In a HURRY,” says Kou Xiaoman. “Resin is in a hurry. Of course it is! I have been shouting at it to slow down.” She runs back inside. There is a crash. Then there is quite a long silence, and then something yellow and very steady comes on in the window.', when: [{ knows: `${L}:wickhouse.wicks` }] },
      ],
      works: [{ is: 'gift', likes: ['pine_resin', 'beeswax', 'roast_beast_meat', 'minor_healing_pill', 'dark_honey'], says: '“Is it hot?” she asks, and takes it with the tongs in any case.' }],
    }],
    newThings: [
      {
        id: 'secondBench', by: 'xiaoman', name: 'The end of the lamp bench', use: 'Sit down to a lamp', works: [{ is: 'craft', craft: 'lamps', label: 'Make a lamp' }, { is: 'bench', craft: 'enchanting', label: 'Put a light into something' }],
        text: [
          { says: ['There are moulds, a pot of wax, a rack of wicks from Wickhouse, and a bucket of sand with a hand print in it. All of the lamps for the galleries were made at this table. If you have never drawn a wick, say the lampwrights, go to the second sister at Wickhouse and let her not talk to you about it.'] },
          { says: ['Moulds, wax, wicks, the bucket of sand. Two hand prints are in it now. The second is not so deep, and rather more careful.'], when: [{ craft: 'lamps', rank: 2 }] },
        ],
      },
      {
        id: 'walkerBench', by: 'muqing', name: 'A trestle with a pair of legs on it', use: 'Look at the legs', works: [{ is: 'bench', craft: 'puppetry', label: 'Work on a walker' }],
        text: [{ says: ['They are only legs, as far as the hip, and stand there with their toes a little in. On the wall behind them is a row of wooden soles, and on every sole a name. When somebody goes past outside, the legs shift from one foot to the other.'] }],
      },
    ],
    topics: [{ id: `${P}Craft.walker`, place: `${P}Craft`, name: 'How not to frighten somebody in the dark', says: 'Walk as you always do, and let them hear it. Carry the lamp low, so that it shows your feet and not your face. And stop a little way off, and let it be they who come nearer.' }],
    makers: [{
      id: `${P}Craft.walkers`, place: `${P}Craft`, who: 'muqing', name: 'Ou Muqing’s yard',
      says: '“Joints I can do while you wait, if you have a long wait,” says Ou Muqing. “The rest takes as long as it takes. I only ask that you bring good wood, and that you do not tell me it is for a joke.”',
      makes: [
        { what: 'puppet_joint', n: 6, uses: [['spirit_wood', 5], ['beeswax', 2]], hours: 4 },
        { what: 'maple_joint', n: 2, uses: [['ironwood', 5], ['pine_resin', 4], ['spirit_thread', 2]], hours: 12 },
        { what: 'furn_lantern', n: 1, uses: [['ironwood', 2], ['xuan_sheet', 6], ['beeswax', 4]], hours: 10 },
        { what: 'hemp_puppet_threads', n: 1, uses: [['spirit_thread', 4]], hours: 8, bond: 1 },
        { what: 'puppet_woodenGatherer', n: 1, uses: [['ironwood', 6], ['puppet_joint', 6], ['spirit_thread', 4]], hours: 36, bond: 2 },
      ],
      done: '“It has been up and down the yard,” says Ou Muqing. “It is a little shy on the left. You could walk in front of it, on the way home. They like that.”',
    }],
    tasks: [
      {
        id: `${P}Craft.mend`, title: 'Home on one leg', land: L, again: true, gives: { skill: 'puppetry' }, when: { hours: [8, 21], done: [`${P}Craft.walk`] },
        asks: ['One of the walkers has come home on one leg, with the other under its arm. It had gone on carrying the lamp. “Third bend,” says Ou Muqing. “There is a root there. I have told them about the root.” She clears the trestle. “You hold it. It is less upset if there are two.”'],
        parts: [{
          is: 'solve', says: '“Take its lamp first, or it will not lie down. It thinks that it is on duty. Then the old peg, out. Then set the leg to the hip DRY, and see whether it stands. If it stands, glue it. And the new peg goes in last, while it is thinking about something else.”',
          turns: [{ id: 'peg', label: 'Drive in the new peg' }, { id: 'dry', label: 'Try the leg without glue' }, { id: 'lamp', label: 'Take its lamp from it' }, { id: 'glue', label: 'Glue it' }, { id: 'old', label: 'Draw the old peg' }],
          right: ['lamp', 'old', 'dry', 'glue', 'peg'], wrong: 'It sits up. It looks for its lamp. It gets off the trestle, and falls over, and gets up again on what it has. “Lie DOWN,” says Ou Muqing, with a catch in her voice.',
        }],
        end: 'It stands up. It puts the foot down, once, twice. You give it back the lamp, and it holds it a little higher than before, as people do who have been ill, and are being asked about it.',
        later: { asks: ['“The root,” says Ou Muqing. There is a walker on the trestle already, and it has its lamp clasped in both arms.'], ends: ['It goes off down the yard. At the bend it looks round, and lifts its lamp.', 'She has written “ROOT” on the inside of its foot, so that it stands on the word.', 'You ask why nobody digs up the root. “It is somebody’s tree,” says Ou Muqing.'] },
      },
      {
        id: `${P}Craft.dark`, title: 'It came home without its lamp', land: L, gives: { topic: `${P}Craft.walker` }, when: { hours: [8, 21], done: [`${P}Craft.mend`] },
        asks: ['“Nothing is broken,” says Ou Muqing. She has looked it all over. “It went out with a lamp, and it has come home without. They do not DROP them. They cannot.” The walker stands there, holding up an empty hand, a little out from its side. “Would you go back along its way?”'],
        parts: [
          { is: 'marks', inOrder: true, marks: [
            at('prints', 'Its feet are easy to follow: they are yours. At the third bend they go round the root. She will be pleased.'),
            at('stopped', 'Here it stopped, and stood for a long time. The toes have sunk in. There are other prints in front of them, very small, and with no shoes on.'),
            at('low', 'It went down on its knees, then. There are two round dents. It was holding the lamp low, so that it shone on the ground, and not on itself.'),
          ] },
          { is: 'marks', nextDay: true, says: 'The small prints go off to the left, to where the houses are. They are not running.', marks: [at('sill', 'On the window sill of the last house stands a lamp from the Lampwrights’ Quarter, turned down. Behind the glass somebody of about four is asleep, with black feet.')] },
        ],
        end: '“Leave it there,” says Ou Muqing. She has begun to cut a new hook. She makes it so that the hand can open.',
      },
    ],
  },
  // ---- 116. The Orchid Terraces
  {
    id: `${P}Orchids`,
    people: {
      yu: {
        offers: [`${P}Orchids.snow`, `${P}Orchids.eighty`],
        lines: [
          { says: 'He stood there with the slip in his hand, and he read it out, and then he laughed! He has never laughed. Grandmother says that he has, but it was before my time.', when: [{ chose: `${P}Orchids.eighty`, as: 'true' }] },
          { says: 'It has not come yet. He has moved his chair out. He says that three weeks is no time at all. I said, and if it does not come? He said, then it was two in three, and those are very good odds as well.', when: [{ chose: `${P}Orchids.eighty`, as: 'slip' }] },
        ],
        asks: [{ id: 'name', ask: 'Do you like your name?', says: 'Everybody here says “bless her”. A lady from Azure said, “Oh, like the weather!”, and I asked her what it does. She said that it makes things grow, and that one stays in and has soup. So yes.', when: [{ met: 'yu', days: 1 }] }],
        works: [{ is: 'gift', likes: ['honey_cake', 'honeyed_rice', 'pale_honey', 'lotus_seed_cake'], says: 'She takes it in both hands, and runs off to show it to the bucket.' }],
      },
      wife: {
        offers: [`${P}Orchids.tray`],
        asks: [
          { id: 'thirty', ask: 'Did you never tell him?', says: 'Tell him what, dear? He knows. He has been here for sixty years. He looks up as other people say grace. If I told him that there was nothing there, he would only say, “Not yet.”', when: [{ met: 'wife', days: 2 }] },
          { id: 'flower', ask: 'What are they good for, the orchids?', says: 'For people who have been frightened out of themselves. It brings them back as far as the door. The rest they do on their own. It does not work on people who are only cross, though they ask for it more.', when: [{ met: 'wife', days: 1 }] },
        ],
        works: [{ is: 'gift', likes: ['spirit_rice', 'rice_vinegar', 'wine_jar', 'furn_cushion', 'dark_honey'], says: '“Put it in the sieve,” says Grandmother Luan. There is nowhere else to put anything.' }],
      },
    },
    newThings: [
      {
        id: 'ownRow', by: 'bucket', name: 'The end of the fifth row', use: 'Look at the bed', hidden: { until: [{ did: `${P}Orchids.rain` }], hint: 'The rows are counted, and every one is spoken for. The steward does not know you. He has asked who you are twice, and written it on his cuff.' },
        works: [{ is: 'grow', as: 'fifthRow', crops: ['soulOrchid', 'dewLotus', 'moonshadowGrass'] }],
        text: [{ says: ['Steward Luan Shuigen has given you the last two paces of the fifth row. He has put a stone there, so that you know where you end. “They want shade,” he says. “They want quiet. And they like to be told what the weather is doing.” He looks up. “Nothing, today,” he tells them.'] }],
      },
      {
        id: 'stillHouse', by: 'wife', name: 'The drying house', use: 'Smell it', works: [{ is: 'bench', craft: 'alchemy', label: 'Use the small still' }],
        text: [{ says: ['The petals lie on frames, and on each frame a slip says for whom they are. “Ward, second door.” “Dream hall.” “Oil for the galleries, a pinch.” In the corner a small still ticks away. All who come in here begin to speak more slowly, and go out again having forgotten what they were cross about.'] }],
      },
    ],
    tasks: [
      {
        id: `${P}Orchids.tray`, title: 'Six cups for the ward', land: L, again: true, order: {}, when: { hours: [6, 19] },
        asks: ['Six cups are standing on a tray, with saucers on top of them. “For the quiet ward,” says Grandmother Luan. “It has to be warm when it gets there, and it must not have been shaken. If it is shaken it makes them remember things out of order.” She lays a cloth over it. “Do not run. And do not dawdle.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'tray', marks: [
          at('terraceStep', 'Down along the terraces. You walk as if there were a cat asleep on the tray.'),
          at('wall', 'By the wall somebody opens the gate for you, sees the cloth, and shuts it again without a click.'),
          at('wardDoor', 'Keeper Feng Kou lifts the saucers one at a time, and holds his hand over each. “Warm,” he says. “All six.”'),
        ], spoilt: { shaken: 'It has slopped over into the saucers. You smell it, and think, very clearly, of a hat that you had when you were five. You go back for fresh ones.' } }],
        end: 'Behind one of the doors somebody says, “Ah.” It is not a large “Ah”. Feng Kou goes to write it down.',
        later: { asks: ['“Six again,” says Grandmother Luan. “They have sent back the cups washed. That is new.”'], ends: ['There are five cups today. “The fourth has gone home,” says Feng Kou. He has drunk the sixth himself, so that the tray should not look sad.', 'One of the saucers comes back out with a biscuit on it.', '“She says that it is too sweet,” says Feng Kou, beaming. “It is the first thing that she has said since the spring.”'] },
      },
      {
        id: `${P}Orchids.eighty`, title: 'Rain, by appointment', land: L, sub: 'Little Rain', when: { realm: 4, hours: [7, 19], done: [`${P}Orchids.snow`, `${S}Terraces.third`] },
        asks: ['“He is eighty next month,” says Little Rain, “and he has got a hat.” She has saved up a honey cake, in paper. “There are people who know what it is going to do. On the other side, with the rings. You have been there. Could you ask them when it is going to rain on Grandfather? You can give them this. I have only licked it on the one side.”'],
        parts: [
          { is: 'marks', says: 'Take the cake to the Star Terraces, and bring back whatever they say.', inOrder: true, holding: 'honeyCake', marks: [
            at('askSuyu', 'Tallykeeper Su Yu reads the question twice. She looks at the cake, and at the one side. She does not go to Elder Lin Shou with it. She brings him.'),
            at('askLin', 'Elder Lin Shou turns the rings himself, right through supper. “Within three weeks,” he says, and does not let go of the slip at once. “You know how it is with what I see.” It is one time in three.'),
          ] },
          { is: 'choose', says: 'Little Rain is waiting at the end of the fifth row. It has never rained here. What do you give her?', options: [
            { id: 'true', label: 'The slip, and what he is like', says: 'You explain it to her with three buckets. In one there is water. She thinks. “So two of them are dry,” she says, “and he likes looking anyway.” She takes the slip to her grandfather, with all three buckets.' },
            { id: 'slip', label: 'Only the slip', says: 'She runs. You see her grandfather read it, and go in, and come out with the good hat on. He looks up. It is exactly what he has done every morning for thirty years, but he has a date now.' },
          ] },
        ],
        end: 'In the evening the two of them sit on the wall with their faces up. The sky over the valley is quite clear. Neither of them seems to be in any hurry.',
      },
      {
        id: `${P}Orchids.snow`, title: 'What else is there?', land: L, when: { hours: [7, 19], done: [`${P}Orchids.rain`] },
        asks: ['Little Rain has been thinking. “That was only one,” she says. “Grandfather says that there are others. There is one that is white, and one that shouts. You have been outside. Which is the best? Because he is going to be eighty.”'],
        parts: [{ is: 'choose', says: 'She has her sleeves rolled up, and there are six cousins behind her.', options: [
          { id: 'snow', label: 'Tell her about snow', says: 'She makes you say it twice. “And it makes no NOISE?” she says. They go and look at the drying house for a long time. All of last year’s petals are lying in there, white, and as light as nothing. “The sieves,” says Little Rain. “They are too small.” Somebody’s cousin is sent for the big ones.' },
          { id: 'fog', label: 'Tell her about fog', says: '“One cannot see ANYTHING?” That appeals to all seven of them. “And then somebody comes out of it?” By evening every kettle in the quarter is missing. You find a hat, going slowly along the fifth row, up to its brim in steam. “Lovely,” it is saying. “You can hardly see your hand.”' },
          { id: 'sun', label: 'Tell her about an ordinary fine day', says: 'She waits. “That is all? It is just nice?” You say, yes, and people go outside, and say to each other how nice it is. She looks along the terrace. Her grandfather is standing there with his face up. “We have got that one,” says Little Rain slowly. She goes to tell him.' },
        ] }],
      },
    ],
  },
  // ---- 117. The Trial Ground: the second ladder of the land, and it is against oneself
  {
    id: `${P}Mirror`,
    people: {
      heng: {
        works: [
          { is: 'spar', ladder: `${P}Mirror.floor`, label: 'Go in to it again', when: [{ did: `${P}Mirror.face` }] },
          { is: 'gift', likes: ['furn_cushion', 'bone_broth', 'honeyed_rice', 'rabbit_fur', 'wine_jar'], says: 'She puts it with the blankets. “Somebody will come out who wants that,” says Warden Jing Heng.' },
        ],
        asks: [
          { id: 'who', ask: 'What did the baker do in there?', says: '“He asked it whether it had had any breakfast,” says Warden Jing Heng. “They stood there. I do not know what it said. He came out, and said that he had thought as much, and that he must be off, the oven was on.”', when: [{ met: 'heng', days: 1 }] },
          { id: 'you', ask: 'Have you been in yourself?', says: 'Once a year. She has got grey, too. The first years we went at each other until they had to mop. Now we mostly walk up and down. Last time she had my blanket.', when: [{ rung: `${P}Mirror.floor`, of: 4 }] },
          { id: 'foxes', ask: 'Tell her how one tells two foxes apart', says: '“Offer something to the one that is not,” says Warden Jing Heng, “and see who swallows.” She thinks it over. Then she goes in, with a bun. She is not gone for long. “I held it out to her,” she says, “and I swallowed.” She sits down on the bench among the blankets, and eats it. “I had always wondered,” she says, “which of us it was that came out.”', when: [{ knows: 'mirageSands:courtOfSmallFoxes.two' }] },
        ],
        lines: [{ says: 'There were only two of you in there, and I counted four at one point. You come out better than you go in, though. I do not say that to many people.', when: [{ rung: `${P}Mirror.floor`, of: 5 }] }],
      },
    },
    newThings: [{
      id: 'waitBench', by: 'heng', name: 'The bench outside the mirror hall', use: 'Sit down', text: [
        { says: ['There are always two or three people here with a blanket round their shoulders, looking in front of them. They nod to you. “It has my mother’s temper,” one of them says after a time. “I had always thought that it was hers.”'] },
        { says: ['They move up for you without a word. Somebody passes you the end of a blanket. “Which one did you have?” asks a man with a split lip. You tell him. All of them nod. “That is a bad one,” says the nun.'], when: [{ rung: `${P}Mirror.floor`, of: 3 }] },
      ],
      seat: 'You sit in a row, and are all rather quiet. It is the friendliest bench in the sect.',
    }],
    ladders: [{
      id: `${P}Mirror.floor`, place: `${P}Mirror`, name: 'The black floor',
      says: '“It is always you,” says Warden Jing Heng. “But it is not always the same you. It sends them in one after another, and I think that it begins with those who are easiest to look at. If it gets too much, sit down. It will sit down as well. That is the one good thing about it.”',
      top: '“It only bows now,” says Warden Jing Heng. “It comes in, and looks who it is, and bows. You may still practise with it, if you ask nicely. It has nothing on this afternoon, either.”',
      rungs: [
        { name: 'You, showing off', who: 'It has on your good coat, and has seen that there is a hatch, with a face behind it.', edge: 0.6, tell: 'Everything that it does is a hand’s breadth larger than it has to be.', right: 'speed', wins: 'You go in underneath while it is still turning. It lands on the good coat. The face has gone from the hatch, out of tact.', loses: 'You wanted to do it beautifully too. There was a lot of sleeve, and then the floor.' },
        { name: 'You, in a hurry', who: 'It has to be somewhere. It would be so kind of you to fall down.', edge: 0.7, tell: 'It is already looking at the next thing. It strikes, and is gone, and has not seen where that went.', right: 'patience', wins: 'You let it be busy. After a while it has run past you nine times, and it stands there with its hands on its knees. “What was it that I wanted?” its face says.', loses: 'You caught it. It is catching. There were two of you in a hurry, and one of you was late.' },
        { name: 'You, being polite', who: 'It would not dream of going first. It has left you an opening. So have you.', edge: 0.8, tell: 'It is waiting to be hit. It has been waiting for years, and holds it rather against you.', right: 'force', wins: 'You go straight in, and through. It sits there and looks astonished, and then relieved. Nobody had ever taken it at its word.', loses: 'After you. No, after you. It lasts until supper, and then, from sheer embarrassment, it knocks you over.' },
        { name: 'You, when you were beaten', who: 'It was that day, and you know which. It has the same tear in the sleeve.', edge: 0.92, tell: 'It is defending the side on which it was hit, and nothing else. It cannot look away from there.', right: 'patience', wins: 'You do not go for that side. You do not go for the other one either. You stand there until it has noticed that nobody is hitting it. It lowers its arm, a little at a time. It has gone very stiff.', loses: 'You went for the sleeve. You of all people. Then you both remembered it at once.' },
        { name: 'You, and it is their fault', who: 'It is in the right. It has gone through it all again in the night, and it is still in the right.', edge: 1.02, tell: 'It hits as hard as it can. It is not even aimed at you.', right: 'guard', wins: 'You take it, on the arm and on the shoulder, and you do not give any of it back. It gets slower. It was such a good argument, and now it cannot remember who was meant to hear it.', loses: 'You hit back. That was what it had needed. Now it is in the right about that as well.' },
        { name: 'You, who are good at this', who: 'It knows every stroke that you like. It likes them too.', edge: 1.12, tell: 'It does what has always worked. Its foot is already in the right place for it.', right: 'speed', wins: 'You do it differently, badly, and at once, and the foot was in the wrong place after all. It looks down at it. You see it thinking: “I must remember that.” So must you.', loses: 'You did what has always worked. So did it. It had been practising.' },
        { name: 'You, tired', who: 'It does not want to. It has not wanted to for a long time. But it always turns up.', edge: 1.2, tell: 'It has nothing left but its weight, and it is leaning all of that on you.', right: 'guard', wins: 'You hold it up. That is all. You stand there with your arms round each other in the middle of a black floor, like two people at the end of a dance. By and by it is standing by itself.', loses: 'You were tired as well. You both went down, and it was a while before anybody saw the point of getting up.' },
        { name: 'You, as you are', who: 'It comes in, and puts down its sword, and waits to see what you will do.', edge: 1.3, tell: 'There is nothing. There is no trick in it anywhere. It is simply just as good as you.', right: 'force', wins: 'Then there is only one thing that it cannot know, and that is which of you will begin. You begin. You put all of it into the one step, and nothing into what comes after. It is already smiling when it falls. “At last,” says your own voice.', loses: 'You waited for it to make a mistake. It waited for you to make one. You have always been the more obliging of the two.', gives: { insight: 'balance' } },
      ],
    }],
  },
  // ---- 118. The Needle Court
  {
    id: `${P}Needles`,
    people: {
      tiesuo: {
        offers: [`${P}Needles.bridge`],
        works: [{ is: 'gift', likes: ['bone_broth', 'wine_jar', 'iron_ingot', 'roast_beast_meat', 'honey_cake'], says: 'He takes it without looking down, and without looking at you either, since you are lower than he is.' }],
        asks: [{ id: 'why', ask: 'Why did you become a chain-guard?', says: 'They asked who was afraid of heights. I put up my hand. They said, good, you will hold on. I have thought about it since, and it is quite true. The ones who were not afraid are all down there, doing something else.', when: [{ met: 'tiesuo', days: 1 }] }],
      },
    },
    newPeople: [{
      id: 'suzhen', by: 'view', name: 'Needle-mender Yan Suzhen', who: 'She sews souls back on where they have come loose. She wears two pairs of spectacles, and looks through neither.', look: 'oldWoman', hours: [8, 20], offers: [`${P}Needles.ear`, `${P}Needles.stitch`],
      lines: [
        { says: 'It is not pain that you see to, dear, with a needle. It is where the pain has let go of the cloth. Sit in the light.' },
        { says: 'You have a loose end there yourself. Behind the left ear. No, it is nothing. Everybody has one. It is where one was nearly somebody else.', when: [{ met: 'suzhen', days: 2 }] },
        { says: 'You did that well. You put in one, and took your hand away. It is the taking away that I cannot teach.', when: [{ did: `${P}Needles.stitch` }] },
      ],
      asks: [
        { id: 'enough', ask: 'How many needles does it take?', says: 'One, if you know. Seven, if you do not. When I was young I used forty, and people were very impressed, and had to be carried home.', when: [{ met: 'suzhen', days: 1 }] },
        { id: 'sit', ask: 'Tell her how the bird woman sits', says: '“She waits until they have forgotten that she is there,” says Yan Suzhen. “Yes. That is the whole of the examination. My young people look so HARD at a patient. There is not a soul that would come out to that.” She writes “BIRDS” on her cuff.', when: [{ knows: `${L}:nettleGlen.sitting` }] },
      ],
      works: [
        { is: 'gift', likes: ['spirit_thread', 'fate_thread', 'spider_silk', 'calm_qi_pill', 'honeyed_rice'], says: 'She threads it, out of habit, whatever it is.' },
      ],
    }, {
      id: 'lampwright', by: 'view', name: 'Lampwright Shi Tong', who: 'She was standing next to the big lamp when it broke. Since then she turns her head when one speaks to her.', look: 'townswoman', hours: [8, 20],
      lines: [
        { says: 'On this side, please. That one is out. It is quite healthy, they have looked. It went with the bang, and it has not come back.' },
        { says: 'They dropped a tray in the kitchen, and I heard it on both sides! I went and asked them to do it again. They thought that I was being sarcastic.', when: [{ did: `${P}Needles.ear` }] },
        { says: 'I am blowing the new one next week. As large as the old one was. I have told everybody that it will go bang, and when, and that I shall say “bang” first. It is a great help to have somebody say it first.', when: [{ did: `${P}Needles.ear` }, { met: 'lampwright', days: 3 }] },
      ],
    }],
    newThings: [{
      id: 'chainPost', by: 'tiesuo', name: 'The first post of the chain bridge', use: 'Look at the scratches', works: [{ is: 'records', courses: [`${P}Needles.bridge`] }],
      text: [{ says: ['It is smooth on one side, from backs. Those who have been across have scratched in how many planks they managed before they looked down. “Two.” “Eleven.” “All of them, but I was being carried.” There is one that says: “It is much shorter at night. L. S.”'] }],
    }],
    topics: [{ id: `${P}Needles.thread`, place: `${P}Needles`, name: 'Where a soul comes loose', says: 'It comes loose where it was pulled, and never where it hurts. Ask what they were holding on to. One stitch, a little slack, and take your hand away. If you pull it tight they will limp there for the rest of their lives.' }],
    tasks: [
      {
        id: `${P}Needles.ear`, title: 'It went out with the bang', land: L, gives: { topic: `${P}Needles.thread` }, when: { realm: 3, hours: [8, 20], done: [`${P}Needles.word`] },
        asks: ['“You listen to this one,” says Yan Suzhen. “I have a thread in my mouth.” On the stool sits a lampwright, who cannot hear on the left. “Do not ask her what is wrong. She will tell you, and it will be about the ear. Ask her about the day. Somewhere it catches, and then you will know as much as I do.”'],
        parts: [
          { is: 'marks', says: 'Sit down on the side where she can hear you.', inOrder: true, marks: [
            at('morning', 'She had porridge. She tells you about the porridge. She tells you who was in the shed, and what the glass looked like, and that it was a good colour.'),
            at('door', 'Then she had gone to shut the door. She says that twice. She says it a third time, and stops, and begins again at the porridge.', 8),
            at('left', 'The door was on her left.', 8),
          ] },
          { is: 'choose', says: 'Yan Suzhen has looked up. “Well?” she says round the thread. “What does it want?”', options: [
            { id: 'needle', label: 'One stitch', says: '“To what?” says Yan Suzhen. “It is not here. One cannot sew on what has not come in.” She puts the needle back in the cork. “But it is quite right that you would like to do something. So does everybody. Think of the door.”' },
            { id: 'sleep', label: 'Sleep, and something warm', says: '“That never did harm,” says Yan Suzhen, and the lampwright gets soup. She drinks it with her head turned, so as to hear the door. The three of you notice it at the same time.' },
            { id: 'wait', label: 'It is still standing at the door', says: 'Nobody says anything. “It is waiting for the next one,” says the lampwright slowly. “I shut it out. I heard it coming, and I shut the door.” Yan Suzhen bites off the thread. She has nothing more to add.' },
          ] },
          { is: 'marks', nextDay: true, says: 'Go down to the lamp yard with her, to the shed. It has a new door.', inOrder: true, marks: [
            at('shed', 'She will not go in first. She will not go in second either. You prop the door open with a brick.'),
            at('lid', 'Kou Xiaoman has a pan lid. “I am going to drop this,” she says. “Now.” She drops it. Four people jump, and a walker sits down.', 6),
            at('quietAfter', 'It rings, and goes round on its edge, and lies still. She has not moved. Then she turns her head, to the left, to see who has just come in.', 6),
          ], spoilt: { hurried: 'You took her by the arm. She has gone as white as chalk, and is outside again. Yan Suzhen’s rule hangs over the door by now, somebody has written it up: “It comes by itself, or it does not come.”' } },
        ],
        end: '“And no needle,” you say to Yan Suzhen. “There hardly ever is,” she says. “If I told them so, they would not climb the stairs.”',
      },
      {
        id: `${P}Needles.stitch`, title: 'One, and take your hand away', land: L, gives: { art: 'soulNeedle' }, when: { realm: 4, hours: [8, 20], done: [`${P}Needles.word`] },
        asks: ['“It is a night walker,” says Yan Suzhen. “Something took hold of his sleeve, and he pulled. That was three weeks ago, and the sleeve is still being held.” He is sitting on the stool with one arm a little out to the side, as if somebody small were hanging on to it. “My eyes are tired. You do it.”'],
        parts: [
          { is: 'solve', says: '“First you look where he is NOT looking. Then ask it to let go. Ask, do not tell. Then the needle, in at the cuff, where the hem would be. Leave it slack. And then your hand comes away, and that is the treatment. All that goes before is only so that you have something to take away.”', turns: [
            { id: 'slack', label: 'Leave the thread slack' }, { id: 'look', label: 'Look at the empty sleeve' }, { id: 'away', label: 'Take your hand away' }, { id: 'needle', label: 'One needle, at the cuff' }, { id: 'ask', label: 'Ask it to let go' },
          ], right: ['look', 'ask', 'needle', 'slack', 'away'], wrong: 'He says “Ow”, and so does somebody else. Yan Suzhen draws it out again. “You were thinking of the needle,” she says. “Think of the sleeve.”' },
          { is: 'marks', nextDay: true, says: 'He is out by the chains the next day, coiling rope.', marks: [at('rope', 'He uses both arms. Only at the end does he hold one hand out a little, and close it, as one does to a child across a road.')] },
        ],
        end: '“It was only lost,” he says. “I ought to have walked more slowly.” Yan Suzhen gives you the needle, stuck in a bit of cork.',
      },
      {
        id: `${P}Needles.bridge`, title: 'Look at your feet', land: L, again: true, when: { realm: 3, done: [`${P}Needles.word`] },
        asks: ['“There are ninety planks,” says Chain-guard Lang Suo. “I know them all. I have never seen anything else on the way across. The third is new, and eleven to fourteen are only friends of planks.” He ties his own rope round your middle. “I shall be behind you. I shall have my eyes shut.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          at('plankThree', 'The third. It is yellow, and quite proud of itself.'), at('plankFourteen', 'Eleven, twelve, thirteen, fourteen. You did them all in one. “Yes,” says somebody behind you, in a high voice.'), at('sway', 'It has begun to swing. You swing too, and then it is no longer swinging.'),
          at('middle', 'The middle is lower than the ends. From here it is uphill, whichever way one goes, so one might as well go on.'), at('gap', 'There is one missing. You had been told. There is a roof in the gap, and on the roof a man, no bigger than a tick, is hanging out his socks.'), at('far', 'Stone. Neither of you says anything. Then Lang Suo pats it.'),
        ], spoilt: { looked: 'You looked down. Everybody does it once. You are sitting on the first plank with your arms round the post, and Lang Suo has his arms round you.' } }],
        course: { by: 'marks', tiers: [{ name: 'The friends of planks', marks: 2 }, { name: 'The middle', marks: 4 }, { name: 'The great needle', marks: 6, gives: { insight: 'space' } }] },
        later: { asks: ['Lang Suo has his rope ready, and has tied one end round you before you have said anything. “It is quite short, really,” he says, to himself.'], ends: ['The man on the roof has seen you, and is waving with a sock.', '“I looked,” says Lang Suo. “At the gap. For about as long as a sneeze.” He is as white as chalk, and could not be prouder.', 'On the far side is a bench. You both sit on it, facing the rock.'] },
      },
    ],
  },
  // ---- 119. The Court of the Great Lamp
  {
    id: `${P}Head`,
    people: {
      yunfu: {
        offers: [`${P}Head.landing`],
        works: [{ is: 'gift', likes: ['bone_broth', 'honey_salve', 'dark_honey', 'roast_beast_meat', 'minor_healing_pill'], says: 'She has to put down the jar to take it. That has not happened before, on these stairs, she says, and she gives you a long look.' }],
        asks: [
          { id: 'whom', ask: 'Whom would you let carry it?', says: '“Somebody who does not say, ‘let me’,” says Yun Fu. She goes on up. From the next turn of the stair she says: “You have not said it for some days now. I had noticed.”', when: [{ met: 'yunfu', days: 4 }] },
          { id: 'oil', ask: 'Is this the pale oil?', says: 'A tenth of it is. The rest is ordinary, so that the living can see it as well. He would not have it all of the one or all of the other. “It is one road,” he said.', when: [{ knows: `${L}:palewater.lampOil` }] },
        ],
      },
    },
    things: { shrine: { offers: [`${P}Head.coats`], text: [{ says: ['Fourteen coats, and fourteen pairs of boots. You have been allowed to take them down, and brush them, and hang them up again. You know now which of them had a child on the shoulder. The one with the fever in it hangs by the door, where there is more air.'], when: [{ did: `${P}Head.coats` }] }] } },
    newPeople: [{
      id: 'gui', by: 'shrine', name: 'Shen Gui', who: 'The head of the sect. They call him the Last Lamp. He turns the great one at eight, and trims all the others with his thumbnail.', look: 'sectElder', hours: [20, 22], seen: [{ did: `${P}Head.landing` }], offers: [`${P}Head.wick`],
      lines: [
        { says: 'You are the one who got as far as the landing. She told me. She has never told me about anybody. How was your journey?' },
        { says: 'You do not have to have a question. Most people come up with one, and then they see the lamp, and sit down, and it turns out that it was the stairs.', when: [{ met: 'gui', days: 1 }] },
        { says: 'It burns well. You have left it a little long on one side. No, leave it. That is how I shall know that it was you.', when: [{ did: `${P}Head.wick` }] },
      ],
      asks: [
        { id: 'who', ask: 'Ask him about the old ground', says: 'He looks out over it for some time. The old woman’s broom is leaning there. “We have not finished asking,” says Shen Gui. Then he sees that your cup is empty, and gets up.', when: [{ did: `${P}Old.round` }] },
        { id: 'turn', ask: 'Why does it turn only once?', says: 'Once is so that whoever is out there on the far side gets some of it as well. I tried it with twice. They all stood in their doorways and waited for the third.', when: [{ met: 'gui', days: 1 }] },
      ],
      works: [{ is: 'gift', likes: ['steamed_spirit_rice', 'lotus_seed_cake', 'wine_jar', 'beeswax', 'pale_honey'], says: 'He thanks you, and asks whether you have eaten, and halves it.' }],
    }],
    changed: [{ id: 'lampBrighter', when: [{ did: `${P}Head.wick` }], model: 'oilLampLit', by: 'gallery' }],
    newThings: [{
      id: 'gallery', by: 'yunfu', name: 'The gallery round the great lamp', use: 'Go out on it', hidden: { until: [{ did: `${P}Head.wick` }], hint: 'The last eleven steps are roped off. “It is not forbidden,” says a card on the rope. “It is hot.”' },
      works: [{ is: 'dwell', ground: `${P}Head.flame`, label: 'Sit with your back to the light' }],
      text: [{ says: ['An iron rail goes round it, and one can see the entire valley, with your own shadow lying across it, about two miles long. Somebody has put up a stool. There is a mending basket beside it, and a sock in the basket, half done.'] }],
      seat: 'You move your hand. Two miles away a hill goes dark, and is lit up again.',
    }],
    grounds: [{
      id: `${P}Head.flame`, place: `${P}Head`, name: 'Your back to the light', dao: 'light', kind: 'soul',
      says: 'You are told to face outwards. “One does not look into it,” says Shen Gui. “It is not for us to look at. Look where it goes.”',
      depths: [
        { name: 'As far as it reaches', hint: 'One must have trimmed it once, or one does not know what one is sitting in front of.', minutes: 10, says: 'You follow it out. The roofs, the wall, the road. A gate. A fence that wants mending. It is quite strong as far as there. After that it is only a little less dark, and then you cannot say any more. You had thought that it would have an edge.' },
        { name: 'Whom it finds', when: [{ realm: 6 }, { did: `${P}Road.walk` }], hint: 'There are people out there whom you cannot see from here. You would have to have walked with one of them. And it wants Void Refinement.', minutes: 20, says: 'It does not look for anybody. You had supposed that it was looking. It only stays where it is. And out there, by the third bend, by the ford, under the lip, one after another somebody has stopped, and lifted their head, and knows where that is. That is all it does. It is always in the same place.' },
        { name: 'Who is holding it', when: [{ realm: 8 }, { knows: `${S}Library.threeLamps` }], hint: 'You see your shadow on the valley. You have not seen yet what is throwing it. How many lamps has a person? It says so, in the Library Court. Great Ascension.', minutes: 30, says: 'It is behind you, and it is on your right shoulder, and you cannot tell any more where the one leaves off. You had carried it about all this time, and thought that it was no use, since it did not do anything. It is always in the same place. Very far down, somebody lifts up their head.\n\nAt eight the whole of it turns, once, and you with it. Then you are facing the road again.' },
      ],
    }],
    tasks: [
      {
        id: `${P}Head.landing`, title: 'As far as the landing', land: L, gives: { body: true }, when: { realm: 2, hours: [17, 21] },
        asks: ['Yun Fu has put the jar down on the fourth step. She has never put it down on the fourth step. She looks at it, and at her knee, and then up at two hundred steps. “I am only looking at it,” she says. You do not say “let me”. You do not say anything. After a while she says: “As far as the first landing. As far as the LANDING, mind.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'oilJar', marks: [
          { id: 'lift', says: 'It is as heavy as a child, and slops like one that does not want to go to bed.' },
          at('turnOne', 'At the first turn you find out why she leans to the left. The wall has been worn hollow there, just at the height of a shoulder. It fits.'),
          at('turnTwo', 'You are breathing like a saw. She is behind you, and is not saying anything. It is a very loud kind of not saying anything.'),
          at('landing', 'The landing. You put it down without a sound.'),
        ], spoilt: { slopped: 'A cupful has gone down the steps. She fetches a cloth, without a word, and wipes, and you wipe. Then she looks at you, and points at the jar.' } }],
        end: '“Hm,” says Yun Fu, and takes it up, and goes on. From high above you hear her say to somebody: “There is a person on the landing. No. They did not ask.”',
      },
      {
        id: `${P}Head.coats`, title: 'Fourteen coats', land: L, gives: { insight: 'time' }, when: { hours: [8, 21], done: [`${P}Head.landing`] },
        asks: ['Once a year they are taken down and brushed, all fourteen. “They were the ones who were away,” says Yun Fu. “When they came back, there was nobody to hang them up for. So they did it themselves.” She gives you the soft brush. “Do not empty the pockets. You may look.”'],
        parts: [
          { is: 'marks', says: 'Most of them have only road on them. Four of them say more than that.', marks: [
            at('coatSalt', 'There is salt in the seams of this one, and of the two beside it. It has dried in lines. It went into the sea up to the chest, all three of them did, and somebody has wrung out the sleeves.'),
            at('coatFever', 'This one smells of willow bark, and of a sickroom. A spoon is in the pocket. The left shoulder is stained, at the height where one holds a child.'),
            at('coatBride', 'There is rice in the turn-ups here. Somebody had been to a wedding, and danced. The heels of the boots are worn quite round.'),
            at('coatNew', 'The last one is new, and has been worn once. The sleeves are too long: he was meant to grow into it.'),
          ] },
          { is: 'solve', says: 'Hang them in the order in which they came home. The salt had time to dry. The fever lasted nine days. The wedding was three days off, by cart. The new one had only gone to Lantern Rest, for thread.', right: ['new', 'bride', 'fever', 'salt'], wrong: 'Yun Fu shakes her head, and takes one off its peg again. “How far had he been?” she says. “Think of the boots.”', turns: [
            { id: 'salt', label: 'The three from the sea' }, { id: 'new', label: 'The new one' }, { id: 'fever', label: 'The one with the spoon' }, { id: 'bride', label: 'The one from the wedding' },
          ] },
        ],
        end: 'The youngest was there first, then, and by himself. The thread is in the pocket of the coat, a whole reel, white. You put it back. Yun Fu has moved the second peg a little nearer to the first.',
      },
      {
        id: `${P}Head.wick`, title: 'The great lamp smokes', land: L, when: { realm: 4, hours: [20, 22], done: [`${P}Head.landing`, `${P}Outer.twelve`] },
        asks: ['“It has been given the wrong supper,” says Shen Gui. A thread of black goes up from the great lamp, no thicker than a hair. He holds up his thumb. It is wrapped in a rag. “I burnt it, on somebody’s bedside lamp. I had only wanted to be helpful. It would have to be you.”'],
        parts: [{
          is: 'solve', says: 'It is as tall as you are. He tells you what to do in the voice in which one talks to a horse. “Turn it down first, but never out. It has not been out. Then the crust, off, all round. Then cut it, straight, and a hair shorter than you think. Pour in the pale before the yellow: the pale one is shy, and will not go in afterwards. Then turn it up, and stand back, and say good evening.”',
          turns: [{ id: 'yellow', label: 'The yellow oil' }, { id: 'crust', label: 'Take off the crust' }, { id: 'up', label: 'Turn it up' }, { id: 'low', label: 'Turn it low' }, { id: 'pale', label: 'The pale oil' }, { id: 'cut', label: 'Cut the wick' }],
          right: ['low', 'crust', 'cut', 'pale', 'yellow', 'up'], wrong: 'The flame leans over, and looks at you. All over the court people have come out into their doorways. “It is quite all right,” calls Shen Gui. “We are only learning.” And to you, softly: “From the beginning.”',
        }],
        end: 'It stands up, and is clear to the tip. “Good evening,” you say to it. Shen Gui puts his good hand next to yours on the wheel. It goes round once. Then it is facing the road again.',
      },
    ],
  },
  // ---- 120. The Quiet Ward
  {
    id: `${P}Ward`,
    people: {
      feng: { serves: ['doctor'],
        offers: [`${P}Ward.third`, `${P}Ward.window`],
        works: [
          { is: 'supply', house: `${P}Ward.keys`, label: 'What does the ward need?' },
          { is: 'gift', likes: ['pale_honey', 'steamed_spirit_rice', 'honey_salve', 'furn_cushion', 'lotus_root_congee'], says: 'He thanks you once, and then a second time, in another voice. “That was from the first hall,” he explains. “They had smelled it.”' },
        ],
        asks: [
          { id: 'better', ask: 'How does one tell that they are better?', says: 'They complain. When somebody comes to us, they say that everything is quite all right. After some months they say that the soup is cold. I run to the kitchen, and tell everybody. We have been known to have cake.', when: [{ met: 'feng', days: 1 }] },
          { id: 'corridor', ask: 'Tell him who sits inside the other door', says: '“On the INSIDE?” says Keeper Feng Kou. “And nobody has ever asked him whether he would like to change over?” He looks at his bunch of keys, and at the four towers. “I shall go round this evening,” he says, “and ask them all whether they still want to be in. I ask every spring. But one could ask oftener.”', when: [{ knows: `${L}:doorOfTheGhostKing.corridor` }] },
        ],
      },
    },
    newPeople: [{
      id: 'pinghe', by: 'hum', name: 'Ping He', who: 'She had the third door. She has had herself let out as far as the bench.', look: 'townswoman', hours: [9, 18], seen: [{ did: `${P}Ward.window` }],
      lines: [
        { says: 'It is very big, out here. I had forgotten that it goes on at the sides.' },
        { says: 'I went as far as the wall. I put my hand on it. Then I came back, and had my soup, and it was cold, and I said so. He was so happy.', when: [{ met: 'pinghe', days: 1 }] },
        { says: 'I am going home on the first. I have asked him to leave the key on the outside, for a little while. Not because I shall need it. It is only so that I know where it is.', when: [{ met: 'pinghe', days: 4 }] },
      ],
      asks: [
        { id: 'why', ask: 'Ask her why she had it locked', says: 'I heard everybody. All of them, all the time, as one hears a market. I could not find myself in it. So I asked for a door. It was not the lock, you know. It was that I could say, “Not now,” and there was something to say it with.', when: [{ met: 'pinghe', days: 2 }] },
        { id: 'three', ask: 'Tell her what does not flicker', says: 'She shuts her eyes, and turns her head to the right, as one does to hear better. The towers hum. It takes quite a while. “Oh,” says Ping He. “THAT one. But that has been there the whole time. I had thought that it was the wall.”', when: [{ knows: `${S}Library.threeLamps` }] },
      ],
      works: [{ is: 'gift', likes: ['honey_cake', 'lotus_seed_cake', 'fate_thread', 'xuan_sheet', 'pale_honey'], says: 'She holds it for some time before she looks at it. “It is very quiet,” says Ping He. “Thank you. That was well chosen.”' }],
    }],
    newThings: [
      {
        id: 'thirdDoor', by: 'feng', name: 'The third door', use: 'Stand in front of it', text: [
          { says: ['It has a hatch, and the hatch is shut. On a nail beside it hangs a slip: “I have asked for this. Please do not be kind through the door. P. H.”'] },
          { says: ['The hatch is open, by about a finger. There is nothing to be seen. But the slip has been turned round. On this side it says: “One may knock.”'], when: [{ did: `${P}Ward.third` }] },
          { says: ['The hatch is open, and the door is open, and the bed has been stripped. The slip is still hanging there. She has drawn a small bench on it.'], when: [{ did: `${P}Ward.window` }] },
        ],
      },
      {
        id: 'restRoom', by: 'hum', name: 'A room for whoever is tired', use: 'Look in', serves: ['bed'],
        text: [{ says: ['It has no lock on it at all. There is a bed, a jug, and a window as wide as the wall. “It is for the keepers’ guests,” says Keeper Feng Kou. “And for the keepers.” One hears the towers from here only as one hears one’s own ears.'] }],
      },
    ],
    supplies: [{
      id: `${P}Ward.keys`, place: `${P}Ward`, name: 'The ward kitchen',
      says: 'There are never more than nine doors shut, and each of them has a list of its own. What they ask for behind a door is mostly small. Feng Kou has copied it all out, and left off the names.',
      wants: [
        { goods: [['calm_qi_pill', 4]], says: 'Four pills for quiet nights. “Not for them,” says Feng Kou. “Theirs are quiet. For whoever is sitting outside.”' },
        { goods: [['lotus_root_congee', 3]], says: 'Three bowls of congee, without anything in it. If something is in it, the second hall wants to talk about it.' },
        { goods: [['xuan_sheet', 20]], says: 'Paper. The fifth door is writing to everybody whom he was ever rude to. He has got as far as his schooldays.' },
        { goods: [['pale_honey', 6]], says: 'Honey, the pale one. It is for a throat that has not said anything for a year, and is thinking about it.' },
        { goods: [['furn_waxCandle', 8]], says: 'Eight candles. The sixth door likes to have one in the window. It is not dark in there. It is so that people outside should not worry.' },
        { goods: [['dew_lotus', 8], ['spirit_grass', 10]], says: 'Herbs for washing with. It does no good that anybody can measure. They ask for it every time.' },
      ],
      ranks: ['May stand in the passage', 'Is known by the step', 'Is asked for by name'],
      thanks: [
        '“They wanted to know who that was,” says Keeper Feng Kou. “I said, a person with a basket. The first hall said: ‘A good basket.’”',
        'They have learnt your step. When you come in at the gate, one of the four towers goes up by half a note.',
        'Behind three of the doors somebody says good morning to you, one after another. Feng Kou has to look out of the window.',
      ],
    }],
    tasks: [
      {
        id: `${P}Ward.third`, title: 'Please do not be kind', land: L, when: { hours: [6, 22], done: [`${P}Ward.moves`] },
        asks: ['“The third door has not said anything since the autumn,” says Keeper Feng Kou. “I say good morning. I say what there is for lunch. She has written that one should not be kind to her through the door, and I do not know how to do it any other way.” He looks at his hands. “You are less kind than I am. I mean that well.”'],
        parts: [
          { is: 'marks', inOrder: true, marks: [{ id: 'sit', says: 'You sit down on the floor of the passage, with your back against the wall opposite. You do not say why.' }, { id: 'long', after: 25, says: 'Nothing happens. Your foot goes to sleep. You tell your foot what you think of it, under your breath, and for the first time something moves in there.' }] },
          { is: 'choose', nextDay: true, says: 'The next day you sit there again. After an hour a voice says: “Are you being kind?”', options: [
            { id: 'no', label: '“No. My foot has gone to sleep.”', says: '“Which?” says the voice. You say, the left. “Mine too,” she says. After that it is quiet, but it is quiet with two people in it. When you go, the hatch opens by about a finger.' },
            { id: 'little', label: '“A little. I can stop.”', says: 'She thinks about it. “How much is a little?” You hold up your finger and thumb, before you remember that she cannot see it. There is a scrape. The hatch opens, by just that much, and an eye looks at your hand. “That is all right,” says the voice.' },
          ] },
        ],
      },
      {
        id: `${P}Ward.window`, title: 'As far as the bench', land: L, gives: { karma: 1 }, when: { hours: [9, 18], done: [`${P}Ward.third`] },
        asks: ['“She has asked how far it is to the bench,” says Keeper Feng Kou. He is whispering, and he has turned quite pink. “I said, twelve steps. She said that twelve was a good many. I have oiled the hinges. I did it at night, so that she should not feel hurried.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          at('doorOpen', 'You have turned the key. It is she who opens the door. She stands there with one hand on the frame, and looks at the floor of the passage as if it were a river.'),
          { id: 'four', after: 12, says: 'Four steps. She stops. “Say something that is of no importance,” she says. You tell her that you once had a hat with a hole in it. Five. Six.' },
          { id: 'nine', after: 12, says: 'Nine. Somebody laughs in the second hall, and she goes white, and stands still. “That was his,” she says after a while. “Not mine.” Ten.' },
          at('benchOut', 'Twelve. She sits down.'),
        ], spoilt: { helped: 'You took her by the elbow. She looks at your hand, and goes back, and shuts the door. She does it quite gently. After an hour the hatch opens by a finger. “Again,” she says. “Without that.”' } }],
        end: 'There is a wall there, and some grass, and a bit of sky. “It goes on,” says Ping He, “at the sides.” Behind you Keeper Feng Kou is making a great noise with a bucket, so that nobody should hear him.',
      },
    ],
  },
  // ---- 121. The Old Ground: what is found is found, and nobody explains it
  {
    id: `${P}Old`,
    things: {
      pump: { offers: [`${P}Old.pegs`] },
      floor: { offers: [`${P}Old.under`] },
    },
    newThings: [
      {
        id: 'larder', by: 'floor', name: 'Four steps down', use: 'Go down', hidden: { until: [{ did: `${P}Old.under` }] },
        text: [
          { says: ['It is a larder, no bigger than a cart, and cool. The shelves are still up. There are eleven jars on them, sealed with wax, and on each is a slip, and on each slip a year, and “PLUM”, and how it had turned out. “Good.” “Too sweet, my fault.” “Good.” On the twelfth place there is a ring in the dust, a jar’s breadth, and a slip that has been written beforehand: “We shall see.”'] },
          { says: ['Eleven jars, and the empty place. You know what else was on order: soles, thread, a bigger pot for the cook. You stand there for a while. Somebody up above goes round the table with a broom.'], when: [{ studied: `${S}Library.account` }, { did: `${P}Old.under` }] },
        ],
      },
      {
        id: 'swingTree', by: 'step', name: 'A tree with a groove in it', use: 'Look at the branch', text: [
          { says: ['On the lowest branch, two hands apart, are two smooth places, where the bark has never grown back. Under them the ground is a little hollow. It is a shallow, long hollow, such as feet make.'] },
        ],
      },
      {
        id: 'gutter', by: 'pump', name: 'A line of stones in the grass', use: 'Follow it', offers: [`${P}Old.chalk`],
        text: [
          { says: ['If you squat down, and the light is low, there are lines all over the slope, straight, and with corners. The grass is a shade darker on them. It is a town that one can only see when one is as tall as a child.'] },
          { says: ['There is chalk on the stones, from corner to corner, with a gap wherever there was a door. It never rains here, and so it stays. The old woman sweeps along it and not over it. When she goes from one room to the next she uses the gaps.'], when: [{ did: `${P}Old.chalk` }] },
        ],
      },
      {
        id: 'chalkKitchen', by: 'gutter', name: 'Four chalk lines round a hearth', use: 'Step in by the door', hidden: { until: [{ did: `${P}Old.chalk` }] },
        text: [
          { says: ['They cooked here. The hearth is in the corner, the stone round it is cracked with heat, and in the middle is a dark square as long as a table. Round that the floor is polished. The most polished place of all is between the hearth and the door, and it is only as wide as one person carrying a large pot.'] },
          { says: ['The dark square, and round it the polished floor. You know now who walked it, on which day: there were five of them, and they took turns, and one of the five always spilt something by the door.'], when: [{ did: `${P}Old.turns` }] },
        ],
      },
      {
        id: 'chalkSchool', by: 'gutter', name: 'Four rows of dents', use: 'Sit down in the last row', hidden: { until: [{ did: `${P}Old.chalk` }] }, seat: 'You sit where somebody sat who was not good at it. It is the place next to the window, and the stone is worn on the side where one leans to look out. It is very quiet. It is as if everybody were waiting for you to give the answer, and would not mind if it took some time.',
        text: [{ says: ['They learnt here. There are twenty pairs of small dents, in four rows, all facing one way, and in front of them one pair that faces back. The black spots are ink. The front row has hardly any. The last row is nearly all ink, and in one of the blots is the print of a bare toe.', 'The one who sat facing them had scraped his stool to and fro a great deal. It goes furthest toward the last row.'] }],
      },
      {
        id: 'chalkSleep', by: 'gutter', name: 'Two long pale strips', use: 'Walk between them', hidden: { until: [{ did: `${P}Old.chalk` }] },
        text: [{ says: ['They slept here. The sun never got to the floor where the beds stood. By the head of each is a small round burn, where a lamp had been put down in a hurry at least once.', 'Low on the door post are scratches, one above another, each with its own sign. The lowest is at your knee. Every one of the signs goes up from line to line, and moves over to the other side of the post when it is as high as your shoulder. On that side there are no measurements. There, somebody has only written what each of them was given to do.'] }],
      },
      {
        id: 'chalkWork', by: 'gutter', name: 'A row of holes in a low wall', use: 'Look at the holes', hidden: { until: [{ did: `${P}Old.chalk` }] }, offers: [`${P}Old.turns`],
        text: [
          { says: ['They made something here. The cracks are full of old wax. On the wall by the door is a row of seven holes, a hand apart, where hooks had been, and above each hole there is a sign cut in the stone: a lamp, a ladle, a brush, a needle, a broom, a bucket, a moon. Below them the plaster has been rubbed away by sleeves.'] },
          { says: ['Seven signs, and under them, on pegs that you have cut yourself, five wooden tallies. In the mornings they have moved on by one. You look at the old woman. She looks at the sky, and goes to fetch the bucket. It is her turn for the bucket.'], when: [{ did: `${P}Old.turns` }] },
        ],
      },
    ],
    changed: [
      { id: 'larderSteps', when: [{ did: `${P}Old.under` }], model: 'turnedEarth', by: 'floor' },
      { id: 'chalkLines', when: [{ did: `${P}Old.chalk` }], model: 'chalkLines', by: 'gutter' },
      { id: 'signHooks', when: [{ did: `${P}Old.chalk` }], model: 'signHooks', by: 'chalkWork' },
    ],
    tasks: [
      {
        id: `${P}Old.chalk`, title: 'Where the doors were', land: L, gives: { insight: 'time' }, when: { hours: [16, 20], done: [`${P}Old.round`] },
        asks: ['Not a wall is left that comes up to your knee. But when the sun is low there are lines in the grass. The old woman puts a lump of chalk into your hand, and closes your fingers over it. She gets down on her knees, puts her cheek on the ground, and points along it with the broom.'],
        parts: [
          { is: 'marks', says: 'Go from corner to corner, and draw it as you find it. Where the stone is worn, leave a gap: that was a door.', inOrder: true, holding: 'chalk', marks: [
            at('hearthCorner', 'A red stone, cracked with heat. So that is the corner that one starts from.'), at('hearthDoor', 'The step is worn like a spoon. You leave the gap a little wider than you had meant to.'), at('schoolCorner', 'Small dents, in rows. You go round the outside of them on tiptoe, without knowing why.'), at('longWall', 'It is a long, long wall, with nothing in it but one narrow window. On the sill is a groove for the stick.'),
            at('postCorner', 'A door post. There are scratches on it, quite low down, and you draw the line round them.'), at('waxCorner', 'It smells of bees here, still, if one scratches.'), at('lastGap', 'There was a gate here. The stone is worn on both sides alike. As many came as went.'),
          ], spoilt: { trodden: 'You stepped over a wall. She stops sweeping. She takes you by the sleeve, and leads you back, and round, and in by the door.' } },
        ],
        end: 'You look down from the pump. It is a house. The old woman stands where the gate was, with one hand up on nothing, and it is some time before she lets go.',
      },
      {
        id: `${P}Old.turns`, title: 'Whose turn it was', land: L, when: { hours: [6, 20], done: [`${P}Old.chalk`] },
        asks: ['Seven signs are cut above seven holes: a lamp, a ladle, a brush, a needle, a broom, a bucket, a moon. The old woman has a rag with her, with something hard in it. There are five bits of wood, as long as a finger, with a hole in each. She found them with the broom, one in every eight years or so. She has never known where to hang them.'],
        parts: [
          { is: 'marks', says: 'Look at the five of them, and at the wall.', marks: [
            at('tallyNicks', 'Each has nicks on the edge, one, two, three, five and six. So there were more. She has looked for four and seven under every blade of grass.'),
            at('tallyShine', 'All of them are worn alike, and on both faces. Nobody had one task for good. They went from hook to hook.'),
            at('wallShine', 'Under each hook the plaster is rubbed away by sleeves. At the lamp and the moon it is rubbed twice as high: somebody tall reached over, when a small one had the night.'),
          ] },
          { is: 'solve', says: 'A day has an order, but shepherds have put the wall up again since, anyhow. What was done first, before it was light, and what after that?', right: ['lamp', 'ladle', 'brush', 'broom', 'moon'], wrong: 'She shakes her head. She puts her hands over her eyes: it is dark. She takes them away, and yawns, and holds out a bowl.', turns: [
            { id: 'moon', label: 'The moon: somebody stays awake' }, { id: 'brush', label: 'The brush: lessons' }, { id: 'lamp', label: 'The lamp: somebody lights it' }, { id: 'broom', label: 'The broom: the yard, before supper' }, { id: 'ladle', label: 'The ladle: porridge' },
          ] },
        ],
        end: 'She hangs up the five, one after another. Under the broom she stands still, and has a good look at the tally there. It has two nicks. She takes it down, and puts it in her pocket, and pats the pocket, and then takes up the broom.',
      },
      {
        id: `${P}Old.pegs`, title: 'Seven pegs', land: L, when: { hours: [6, 20], done: [`${P}Old.round`] },
        asks: ['Seven pegs in a stump of wall, at seven heights. You have hung your hat on one without thinking. The old woman takes it off again, and gives it to you, and waits. She holds her hand out flat at the height of her own hip, and then of her knee, and looks at you.'],
        parts: [
          { is: 'marks', marks: [
            at('pegHigh', 'The highest is iron, and bent. Something heavy hung on it. Beneath it on the plaster is a long dark shine, from oil, as a coat makes that goes out at night.'),
            at('pegMid', 'On the third one there is a thread of red wool. Beside it is a hook for a bag, and under the hook a stain, from ink.'),
            at('pegCook', 'The fifth is burnt. Somebody was always hanging up a cloth there that was still too hot.'),
            at('pegLow', 'The lowest is only a nail with a cork on it, so that nobody should hurt himself. The wall below it is grey with fingers.'),
          ] },
          { is: 'solve', says: 'She has set four stools on the floor in a row, by the stove. She looks from the pegs to you. In what order did they come in to supper?', right: ['small', 'bag', 'cloth', 'coat'], wrong: 'She puts the stools back. She holds up a hand: slowly. Who is always there first, when it smells of supper? And who comes in when all the others have begun?', turns: [
            { id: 'coat', label: 'The one who walked at night' }, { id: 'small', label: 'The one who could not reach' }, { id: 'cloth', label: 'The one who cooked' }, { id: 'bag', label: 'The one with the ink' },
          ] },
        ],
        end: 'She nods. She has brought a bit of rag, and wipes the wall round the lowest peg. She leaves out the finger marks.',
      },
      {
        id: `${P}Old.under`, title: 'It sounds different here', land: L, when: { hours: [6, 20], done: [`${P}Old.pegs`] },
        asks: ['You have swept this floor so often that you know it by the sound. By the stove the broom says “hush”. By the door it says “hush”. In the corner where the shelf must have been, it says something else.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [
            at('slab', 'One of the slabs has a hole in the edge, just as wide as two fingers. It has been worn by two fingers.'),
            at('lift', 'It comes up as if it had been lifted yesterday. There is a breath of cold, and four steps, and a smell of plums.'),
            { id: 'ask', after: 6, says: 'The old woman has come up beside you with the broom in her hand. She looks down. She has swept over it for forty years.' },
          ] },
          { is: 'choose', says: 'Eleven jars stand on a shelf. They are full. They have never been opened. She looks at you.', options: [
            { id: 'leave', label: 'Leave them as they are', says: 'You go up again. She stays down there for a little longer, and you hear her blow the dust off something. Then the slab is let down, and you sweep over it, and this time it says “hush”.' },
            { id: 'sweep', label: 'Sweep the steps for her', says: 'All four of them, from the top. When you get to the bottom one she is standing in front of the shelf, and is turning the jars, one after another, until all the slips face outwards. She has got the twelfth slip in her hand. She reads it, and laughs without a sound, and puts it back.' },
          ] },
        ],
      },
    ],
  },
  // ==== The settlements
  // ---- 122. Lantern Rest, and 126, the night of all the lamps
  {
    id: `${T}LanternRest`,
    people: {
      an: {
        offers: [`${T}LanternRest.fourth`],
        asks: [
          { id: 'geng', ask: 'Did a scholar with chalk ever lodge here?', says: '“Number four,” says Innwife An. “He went out to look at some stones, and said that he would be back for supper.” She does not have to look it up. “It has been under a plate since then. Not the same supper, of course. But if you see him, say that it was fish.”', when: [{ bond: 'an', of: 1 }] },
          { id: 'vixen', ask: 'Does the vixen come through here?', says: 'She counts them, once a month. I found that out: she counts those that are OUT, and then she goes and looks for whoever it is. I used to throw a shoe at her. Now I hang one a little lower.', when: [{ knows: `${L}:lanternVixenWood.vixen` }] },
        ],
        works: [{ is: 'gift', likes: ['beeswax', 'furn_waxCandle', 'honey_cake', 'spirit_thread', 'wine_jar'], says: 'She asks where you got it, and when you will be back, and hangs it up by the door until then.' }],
        lines: [{ says: 'You need not tell me any more when you are coming. I hear it from the lantern. It gets up on its hook, a little, when you are at the bend.', when: [{ bond: 'an', of: 4 }] }],
      },
    },
    newPeople: [
      {
        id: 'painter', by: 'lanterns', name: 'Lantern painter Chu Yan', who: 'He paints swans on them. People laugh about it in Wickhouse, and order from him under another name.', look: 'scholar', hours: [9, 19], serves: ['trade'], goods: ['furn_lantern', 'soul_calming_incense', 'peachwood_ward_talisman', 'ghost_binding_talisman', 'cinnabar_inkstick', 'cloud_silk_sheet'],
        lines: [
          { says: 'It is a swan. Yes, it is. If you hold it up and light it, then it is a swan.' },
          { says: 'Repairs are done while you wait. I also do them while you do not wait, but then you do not see how difficult it was.', when: [{ met: 'painter', days: 1 }] },
          { says: 'Somebody has bought all the swans. The entire row. He paid in advance, and gave the name of Bao Xing, and it was a girl’s handwriting. I say nothing.', when: [{ did: `${L}:wickhouse.round` }] },
        ],
        asks: [{ id: 'swan', ask: 'Have you ever seen a swan?', says: 'My father had. He described it to me. A goose, he said, that knows about it.', when: [{ met: 'painter', days: 1 }] }],
        works: [{ is: 'gift', likes: ['cinnabar_inkstick', 'xuan_sheet', 'bamboo_writing_brush', 'lotus_seed_cake', 'cloud_silk_sheet'], says: 'He wants to know whether he may paint something on it. It is generally too late by then.' }],
      },
      {
        id: 'tenth', by: 'an', name: 'The gentleman from number ten', who: 'He has a very clean collar. He says good morning in the evening as well.', look: 'oldMan', hours: [18, 23], seen: [{ did: `${T}LanternRest.late` }, { event: 'lanternRest' }],
        lines: [
          { says: 'Good morning. Is it not a great many? I had thought that there would be one for each room.' },
          { says: 'She has hung mine at the end, where it always hangs. I have asked whether she would mind if I stood beside it. I do not think that I have ever seen it from the front.', when: [{ did: `${T}LanternRest.release` }] },
        ],
        asks: [{ id: 'eggs', ask: 'How are the eggs?', says: '“Four minutes,” he says. “She has a glass for it.” He looks up at the lanterns. “One does not realise how much one has missed being asked. It is not the egg, you know.”', when: [{ chose: `${T}LanternRest.late`, as: 'eggs' }] }],
      },
    ],
    newThings: [
      {
        id: 'nailBox', by: 'lanterns', name: 'A bucket of nails', use: 'Take a handful', hidden: { until: [{ event: 'lanternRest' }] }, offers: [`${T}LanternRest.nails`],
        text: [{ says: ['Everybody who has ever slept here gets one tonight, and for each of them there has to be a nail. The bucket was full this morning. Chalked on the wall is a line as long as the house: that is how far they have got. The guest book is lying open on a barrel.'] }],
      },
      {
        id: 'bank', by: 'lanterns', name: 'The pond behind the houses', use: 'Go down to the water', hidden: { until: [{ event: 'lanternRest' }] }, offers: [`${T}LanternRest.release`], works: [{ is: 'contest', contest: `${T}LanternRest.hang`, label: 'Hang them against the others' }],
        text: [{ says: ['When it is quite dark the paper ones are let go here, on the pond. There are people on the bank from all over the valley, with their shoes in their hands. Some of the people have no shoes, and no reflection, and nobody says anything about it. One moves along a little.'] }],
      },
    ],
    contests: [{
      id: `${T}LanternRest.hang`, place: `${T}LanternRest`, name: 'Before it is dark', on: { event: 'lanternRest' }, by: { course: `${P}Outer.twelve` },
      says: 'There are nine hundred of them, and one hour of light. So Innwife An divides the street among those who say that they can do it. She does not call it a contest. She only says who has finished, and says it rather loudly.',
      turns: [{ says: 'You have a ladder, a crate of lanterns, and the whole left side of the street in front of you. How do you go about it?', options: [
        { id: 'row', label: 'Hang them all, and then light them all', by: 6, says: 'It goes quickly. Then you go along with the taper, and the wind of your own running puts out every third.' },
        { id: 'one', label: 'Trim, fill, light, and hang each', by: 16, says: 'It looks slower. But behind you the street is lit, and that side of it does not have to be done again. A child has begun to walk along underneath, from one to the next.' },
        { id: 'swan', label: 'The ones with swans first', by: 0, says: 'It takes you some time to find them. They are lovely when they are lit. Chu Yan has to go and stand round the corner.' },
      ] }],
      rivals: [
        { name: 'Chu Yan, the painter', strength: 18, says: 'He steps back after each one, to look at it.' },
        { name: 'The carter from Wickhouse', strength: 44, says: 'He can carry forty at once, and lights them all from his pipe.' },
        { name: 'Two lampbearers from the sect', strength: 71, says: 'They do not talk. They do not even look at each other. The lanterns go up as if of themselves.' },
        { name: 'Innwife An', strength: 93, says: 'She has a mouth full of nails, and has been doing this for thirty years, and is only doing the difficult bits.' },
      ],
      won: '“Left side is done,” calls Innwife An, very loudly, and takes the nails out of her mouth in order to do it. The right side applauds with its hammers.',
      placed: 'You all come together in the middle of the street, on your ladders, and there is one lantern left, and one nail. Everybody holds something.', last: 'It has got dark, and you still have half a crate. Then you see that people have come out of the houses, and are each taking one out of it as they go by.',
    }],
    tasks: [
      {
        id: `${T}LanternRest.fourth`, title: 'Supper for number four', land: L, when: { hours: [17, 22], done: [`${T}LanternRest.late`] },
        asks: ['“Then he had better have it brought to him,” says Innwife An. She has tied a plate up in a cloth. “If he will not come to the fish. You need not go all the way out. The carter goes by the field. But he will only take it as far as the bend, and somebody has to hand it up to him, and tell him that it is not for him.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'plate', marks: [
          at('street', 'It smells so good that you have a dog with you by the third house, and by the fifth, two.'),
          at('bend', '“The one with the KNEES?” says the carter. He looks at the plate for some time. “I shall be strong.”'),
        ], spoilt: { dog: 'The dog has it. It has eaten the fish, and the cloth. Innwife An already has a second plate under the first.' } }],
        end: 'In the morning the plate has come back, washed, with chalk on the rim. It is a sum: what he owes her, to the day. It does not come out. At the end he has put “and the fish?”',
      },
      {
        id: `${T}LanternRest.nails`, title: 'One for everybody', land: L, again: true, when: { hours: [15, 20] },
        asks: ['“You read, and I hammer,” says Innwife An. She has the nails in her mouth, so that one has to guess at the rest. Thirty years of guests stand in the book. For each of them she wants to know what to hang: not the name, the lantern.'],
        parts: [
          { is: 'guess', tries: 2, says: '“Man, with a cough, and seven parcels. Left one behind. Came back for it a year later.” Which one is his?', wrong: 'She looks at it, and shakes her head, and three nails fall out. “He would never find that,” she says.', among: [
            { id: 'red', label: 'The large red one', tell: 'It would light up half the street. It is for somebody who likes to be seen coming.' },
            { id: 'tied', label: 'The one with a string on it', tell: 'It has a loop, so that one can hang it round one’s neck. Somebody has thought of a person who never has a hand free.' },
            { id: 'swan', label: 'The one with a swan', tell: 'It is very elegant. The swan has a slight squint.' },
            { id: 'low', label: 'The one that hangs low', tell: 'It is for whoever cannot reach. There were children on that page, but they were with the lady.' },
          ] },
          { is: 'marks', says: 'Now the others, down the street, as she calls them.', holding: 'lantern', marks: [at('eaveOne', '“She sang.” It goes next to the kitchen window.'), at('eaveTwo', '“Never took his hat off.” High up, where it is draughty.'), at('eaveThree', '“Two brothers, not speaking.” One nail, and both of them on it.')] },
        ],
        end: 'You look back along the street. There they all are. It is as if they had just gone up to wash their hands.',
        later: { asks: ['It is the same book, and it has got thicker. “Read,” says Innwife An, through the nails.'], ends: ['Yours is hanging there as well. You had not seen who put it up. It has a blue patch.', 'The page for this year has been left half empty. “It is only spring,” she says.', 'At the end she hangs up one for whom there is no page. “He comes tomorrow,” says Innwife An. “Somebody always does.”'] },
      },
      {
        id: `${T}LanternRest.release`, title: 'Let go of it', land: L, again: true, when: { hours: [19, 24] },
        asks: ['Somebody has put a small paper lamp into your hands. They do not ask you for whom it is. All along the bank people are bending down. “One does not push it,” says a child next to you, who has done it before. “You just stop holding on.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'paperLamp', marks: [
          at('edge', 'The water is quite black, and warmer than you had thought.'),
          { id: 'set', after: 6, says: 'It floats. You still have two fingers on it. It turns a little, as if to see who that is.' },
          { id: 'letGo', after: 8, says: 'You had not decided to. It is only that your hand is empty, and there it goes, and bumps into another, and they go on together.' },
        ], spoilt: { pushed: 'It has gone over. “I SAID,” says the child, and gives you hers.' } }],
        end: 'On the far bank people are standing whom you cannot quite see. One of them has bent down, and holds out a hand to the first lamp.',
        later: { asks: ['The bank is full. Somebody moves up, and holds out a paper lamp to you, without looking round.'], ends: ['Yours has caught in the reeds. A lady with no reflection lifts up her skirt, wades out, and gives it a little pat.', 'An elderly gentleman next to you says good morning to every one that floats by.'] },
      },
    ],
  },
  // ---- 123. Gorgehead
  {
    id: `${T}GorgeHead`,
    people: {
      shen: {
        offers: [`${T}GorgeHead.down`, `${T}GorgeHead.slack`],
        works: [
          { is: 'ride', line: `${T}GorgeHead.basket`, label: 'Point at the basket' },
          { is: 'gift', likes: ['ironwood', 'pine_resin', 'wine_jar', 'roast_beast_meat', 'beeswax'], says: 'He looks at it, and at you. He walks fifty paces from the edge, in order to say thank you. Then he walks back.' },
        ],
        asks: [
          { id: 'word', ask: 'What does the fourth pull mean?', says: 'It is after work. So he tells you. “It means, ‘Let go of me, or I shall take you with me,’” says Rope Father Lushan. “I have had it once. I held on. It was my brother. He is the one who is always late for supper.” He goes off to look for him.', when: [{ did: `${T}GorgeHead.rope` }, { bond: 'shen', of: 1 }] },
          { id: 'wail', ask: 'Tell him that they are only asking', says: '“Asking,” says Rope Father Lushan. He listens, with his head on one side. The wind comes up the rock, and says something that is very nearly a name. He has kept his mouth shut against that for thirty years. “Good evening,” he says to it, quite low. It is the first time that you have heard him speak at the edge.', when: [{ knows: `${L}:listenerOnTheNorthLip.wailing` }] },
        ],
      },
    },
    newPeople: [
      {
        id: 'uncle', by: 'edge', name: 'The fortieth warden', who: 'He has retired. For an hour every evening he stands in front of his own front door.', look: 'guard', hours: [18, 19],
        lines: [
          { says: 'Halt. Who goes there? Oh, it is only so as not to get out of practice. Go through, go through. It is my wife who decides.' },
          { says: 'My nephew has it now. He has forgotten the password, I hear. I had better not say what it was. I had forgotten it as well. I told him something.', when: [{ met: 'uncle', days: 2 }] },
        ],
        asks: [
          { id: 'inside', ask: 'Tell him about the one on the inside', says: 'He puts down his spear. “I heard him,” says the fortieth warden. “Every night. He coughs. I used to cough back.” He looks at his front door for some time. “Thirty-one years, and it did not come into my head to say good night,” he says. “Would you tell my nephew?”', when: [{ knows: `${L}:doorOfTheGhostKing.corridor` }] },
          { id: 'wife', ask: 'What does your wife say to it?', says: 'She says, “Has anybody come?” I say no. She says, “Then it works,” and gives me my slippers.', when: [{ met: 'uncle', days: 1 }] },
        ],
      },
      {
        id: 'gear', by: 'shen', name: 'Outfitter Qiu Niang', who: 'She sells to those who are going down, and buys nothing from those who come up.', look: 'stallholder', hours: [7, 18], serves: ['trade'], goods: ['escape_talisman', 'minor_healing_pill', 'bone_broth', 'roast_beast_meat', 'ironwood', 'furn_lantern'],
        lines: [
          { says: 'Broth first. Then the pills. The talisman is for if you had not thought of the broth. I put it all where one can point at it, on account of him.' },
          { says: 'You have come back! I had written you down under “perhaps”.', when: [{ course: `${T}GorgeHead.down`, tier: 1 }] },
        ],
      },
    ],
    newThings: [{
      id: 'knots', by: 'shen', name: 'A board of knots', use: 'Look at them', works: [{ is: 'records', courses: [`${T}GorgeHead.down`] }],
      text: [{ says: ['One knot for everybody who has been down by the rope, and beside it how deep. Some have a splinter of jade tied into them. One knot is empty in the middle, like a noose that has been kindly opened. Beneath it, in very small writing: “Came up by the stairs. Did not say that there were stairs.”'] }],
    }],
    rides: [{
      id: `${T}GorgeHead.basket`, place: `${T}GorgeHead`, name: 'The Gorgehead basket', by: 'basket', fare: 3, hours: [7, 17],
      says: 'It is a big flat basket, and hangs on four ropes. You climb in, and point to where you would like to go, and Rope Father Lushan nods, or he does not. It is made for jade, and jade does not mind draughts.',
      stops: [
        { place: `${L}:needleLadder`, name: 'The foot of the Needle Ladder' },
        { place: `${L}:palewater`, name: 'The landing at Palewater' },
        { place: `${L}:listenerOnTheNorthLip`, name: 'The ledge under the north lip', when: [{ did: `${T}GorgeHead.rope` }], shut: 'He looks at your mouth, and shakes his head. For that one he has to be sure that you can keep it shut. Hold the rope with him first.' },
      ],
      talk: [
        'He lays a finger on his lips. You nod. That is the whole of the conversation, and it was a good one.',
        'You go down past a nest. The crow looks at the basket as people look at a neighbour’s new cart.',
        'There is a face in the rock. No. It is only the way that it is broken. It winks.',
        'Half way down the wind says a name. The rope trembles, once, very slightly, like the back of a hand on your arm.',
        'Somebody has scratched into the rock, at a place that one can only reach from the basket: “Hello.” You are past it before you can think of an answer.',
        'It is so quiet that you can hear the basket thinking about it.',
        'A second basket comes up as yours goes down. In it is a goat, by itself. You nod to each other.',
        'When you are down you give three pulls. After a moment there is one back. It does not mean anything. It is only friendly.',
      ],
    }],
    tasks: [
      {
        id: `${T}GorgeHead.down`, title: 'Down by the green', land: L, again: true, when: { realm: 2, hours: [8, 16], done: [`${T}GorgeHead.rope`] },
        asks: ['Rope Father Lushan looks at you, and at the rope, and ties it round your middle himself. He holds up six fingers: there are six ledges. He lays his hand on your mouth, and then on his. Then he points down. The lowest that one can see is green.'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          at('ledgeOne', 'You can still see his boots.'), at('ledgeTwo', 'Two pulls. The rope gives. The little jades are tinkling above you, and then you cannot hear them any more.'), at('ledgeThree', 'Somebody has left a mitten here. It has been here for so long that a fern is wearing it.'),
          at('ledgeFour', 'It says your name. It says it very nicely. You look at the rope.'), at('ledgeFive', 'The rock is wet, and as smooth as an ear. You go down it on your behind, with great dignity, since nobody can see.'), at('ledgeSix', 'All of it is green here. It goes on and on into the rock, like looking down through a pond. You lay your hand on it. Three pulls.'),
        ], spoilt: { spoke: 'You said “Oh!” It was only a small one. The rope has gone tight, and you are going up, whether you like it or not, quite fast.' } }],
        course: { by: 'marks', tiers: [{ name: 'The fern’s mitten', marks: 3 }, { name: 'The wet ledge', marks: 5, gives: { skill: 'mining' } }, { name: 'The green', marks: 6, gives: { body: true } }] },
        later: { asks: ['He has the rope ready, and holds up six fingers. Then he looks at the sky, and at you, and holds up a thumb.'], ends: ['Outfitter Qiu Niang crosses you out under “perhaps”.', 'You all go fifty paces from the edge. “The fern has got a second one,” you say. “No!” says everybody.', 'He looks at the green on your hands, and wipes it off with his own sleeve, one finger after another.'] },
      },
      {
        id: `${T}GorgeHead.slack`, title: 'The rope says nothing', land: L, when: { realm: 2, hours: [8, 17], done: [`${T}GorgeHead.rope`] },
        asks: ['Something is wrong. Rope Father Lushan stands at the edge with the rope across his palm, and it lies there like a dead thing. It has not said one, and not two, and not three. It has said nothing for one whole apple. He looks at you. He holds out a second rope.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [
            at('overEdge', 'Down. You keep his rope in the corner of your eye. On the third ledge it goes round a corner that it was never meant to go round.'),
            at('caught', 'It has jammed in a crack, as fast as a tooth. Whatever he is saying, down there, it gets as far as this, and stops.'),
          ] },
          { is: 'solve', says: 'You lay your ear on the lower end. It is beating against the rock, quite slowly, and again and again. He is tired. If you free it at once, he will drop by an arm’s length. Nobody up there will know why.', right: ['stop', 'tie', 'free', 'up'], wrong: 'You put your hand to it, and it jerks. Far below, a stone falls for a long time. You take your hand away, and think.', turns: [
            { id: 'up', label: 'Three pulls, for both of you' }, { id: 'free', label: 'Work it out of the crack' }, { id: 'stop', label: 'One pull downwards: stop' }, { id: 'tie', label: 'Tie his rope to yours' },
          ] },
        ],
        end: 'You come up over the edge together, a boy of sixteen and you, back to back like two spoons. Fifty paces. Nobody says good morning. Rope Father Lushan has sat down on the ground, and is telling the boy, over and over, about the weather.',
      },
    ],
  },
  // ---- 124. Plumbank
  {
    id: `${T}Plumbank`,
    people: {
      hong: {
        offers: [`${T}Plumbank.jars`, `${T}Plumbank.fever`],
        works: [
          { is: 'order', maker: `${T}Plumbank.cellar`, label: 'Ask her to put something up' },
          { is: 'gift', likes: ['medicine_jar', 'honey_cake', 'furn_cushion', 'steamed_spirit_rice', 'rice_vinegar'], says: '“You should not have,” says Plum Grandmother Hong. “Are you eating properly?” You find that you have been given it back, with a plum on top.' },
        ],
        asks: [
          { id: 'cold', ask: 'Tell her where the cold lies', says: '“In the hollow, behind the third row,” she says. “I know, dear. That is where I sit.” She thinks about it. “If one knows where it lies, one can go and lie down next to it. Then it does not go to the trees.” She pulls the second blanket up over the first.', when: [{ knows: `${L}:homesteadThatStayed.hollow` }] },
          { id: 'alone', ask: 'Do you sit here alone every night?', says: 'Alone! There are two hundred trees. That one had a bad summer. And that one was planted for my sister’s wedding, and has been leaning ever since the divorce.', when: [{ met: 'hong', days: 2 }] },
          { id: 'nights', ask: 'Ask her for the jar with your name on it', says: 'She holds it up to the light with you. They have turned dark, and soft at the edges. “Next year,” she says. “It was only begun last week. But it has got a good colour. You must have been thinking about somebody nice.”', when: [{ did: `${T}Plumbank.pick` }, { met: 'hong', days: 4 }] },
        ],
      },
    },
    things: { trees: { works: [{ is: 'raw', raw: 'mountainPlum', label: 'Hold out your hands', when: [{ did: `${T}Plumbank.pick` }] }, { is: 'dwell', ground: `${T}Plumbank.bank`, label: 'Sit down under them', when: [{ did: `${T}Plumbank.pick` }] }] } },
    newThings: [
      {
        id: 'plumStove', by: 'hong', name: 'A stove between two trees', use: 'Lift the lid', works: [{ is: 'bench', craft: 'cuisine', label: 'Cook something over it' }],
        text: [{ says: ['It burns all night, for the kettle, and because it is somebody to talk to. There is always a pan on it with plums and a little honey, and a spoon hanging from the branch above. The spoon has been licked by three generations, and one can see it.'] }],
      },
      {
        id: 'jarRow', by: 'trees', name: 'The jars in the straw', use: 'Read the labels', text: [
          { says: ['There are about a hundred, up to their necks in straw. None of the labels says “plum”. “Was cross with the dog, and then was not.” “Talked about boats.” “Quite silent. Do not open before the wedding.” “Cried a little. These will be the best.”'] },
          { says: ['About a hundred, up to their necks in straw. You read them slowly. Yours is the fourth from the end. The one next to it has turned round in the night, so that the two labels face each other.'], when: [{ did: `${T}Plumbank.jars` }] },
        ],
      },
    ],
    makers: [{
      id: `${T}Plumbank.cellar`, place: `${T}Plumbank`, who: 'hong', name: 'Under the straw',
      says: '“You bring me the jar, dear, and the plums, if you have picked any,” says Plum Grandmother Hong. “I bring the waiting. I have got a great deal of it.” She asks you what you were thinking of when you picked them. It is for the label.',
      makes: [
        { what: 'wine_plum_season', n: 3, uses: [['mountain_plum', 8], ['wine_yeast', 1], ['wine_jar', 1]], hours: 48 },
        { what: 'rice_vinegar', n: 4, uses: [['mountain_plum', 4], ['spirit_rice', 2]], hours: 24 },
        { what: 'honeyed_rice', n: 2, uses: [['mountain_plum', 3], ['spirit_rice', 2], ['pale_honey', 1]], hours: 3 },
        { what: 'lotus_root_congee', n: 2, uses: [['mountain_plum', 4], ['spirit_rice', 4], ['dew_lotus', 6]], hours: 6, bond: 1 },
      ],
      done: '“It has stopped fidgeting,” says Plum Grandmother Hong. She wipes the straw off with her sleeve. “Carry it like an egg. And put on a scarf.”',
    }],
    grounds: [{
      id: `${T}Plumbank.bank`, place: `${T}Plumbank`, name: 'Under the plum trees, at night', dao: 'soul', kind: 'soul',
      says: 'The motes come in from the whole valley in the evening and settle, and the trees get heavy with them. Nobody knows why it is here. The old woman says that it is because nobody shoos them off. “Sit still, dear,” she says, “and be ripe when you are ripe.”',
      depths: [
        { name: 'Two blankets', hint: 'You need only have thought of something else here once.', minutes: 5, says: 'You are warm. It takes you some time to notice what is so odd about it: nobody wants anything. Above you something lets go, and falls, and lands in the straw with a small round sound. It was not in a hurry, and it was not late.' },
        { name: 'One on the hand', when: [{ realm: 4 }], hint: 'They do not sit down on just anybody. A Nascent Soul gives off a little warmth, she says. They like that.', minutes: 10, says: 'One of the motes has settled on the back of your hand. It weighs as much as a thought that one has not had yet. You do not close your fingers. After a while there are more, and you have blossom up to the elbow, in the dark, and somebody’s old hand is tucking in the blanket round it.' },
        { name: 'Its own idea', when: [{ realm: 6 }, { knows: `${L}:mothfall.stillness` }], hint: 'You are still waiting for it. It can tell. The moths would know what is wrong with you. Void Refinement, dear, and a scarf.', minutes: 20, says: 'You are not waiting for it, and you are not not waiting for it either. You had thought about your shoes. Something that you had been holding on to since before you can remember has got heavy and sweet, and has come away by itself, with no more noise than a plum. You look at it, there in the straw. It had only wanted to be ripe.' },
      ],
    }],
    tasks: [
      {
        id: `${T}Plumbank.jars`, title: 'Turn them, and say something', land: L, again: true, gives: { skill: 'cuisine' }, when: { hours: [18, 6], done: [`${T}Plumbank.pick`] },
        asks: ['“They have to be turned,” says Plum Grandmother Hong, “or it all sinks to one side, and they get opinions. A quarter of a turn. And say something to each. It need not be clever.” She has begun at the other end.'],
        parts: [{ is: 'marks', holding: 'jar', marks: [
          at('jarDog', 'The one who had been cross with the dog. You tell it that the dog is well.'),
          at('jarBoats', 'The one with the boats. You do not know anything about boats. It does not appear to mind.'),
          at('jarQuiet', 'The silent one. You turn it, and are silent as well. Something in there goes “blip”.'),
          at('jarCried', 'The one that had cried. You wipe its lid.'),
        ], spoilt: { shaken: 'You shook it. All of them have heard. “There, there,” says Plum Grandmother Hong, not to you. Begin again at the first, and more gently.' } }],
        end: 'You meet in the middle. She has done eighty, and you have done four, and she says that you have been a very great help.',
        later: { asks: ['“A quarter of a turn,” says Plum Grandmother Hong. “They have been asking for you. At least, the third one has.”'], ends: ['The silent one goes “blip” before you have even touched it.', 'She has opened last year’s. You each get one, on a saucer. It is so sour, and so sweet, and there is salt in it, and somebody’s whole summer.', 'You tell the last one about your day. It turns out to have been a better day than you had thought.'] },
      },
      {
        id: `${T}Plumbank.fever`, title: 'Something for a fever', land: L, when: { hours: [17, 24], done: [`${T}Plumbank.jars`] },
        asks: ['A boy has run all the way from the far end of the village. It is the baby, he says, and she is as hot as a loaf. “How long?” asks Plum Grandmother Hong. “Since supper.” She has got up, and that is a thing that you have never seen her do so fast. “The black ones,” she says to you. “From the back. It is all in the order.”'],
        parts: [
          { is: 'solve', says: '“The black ones want water, or they only sulk. Boil them until the skin splits. THEN the honey, never before: it goes bitter. Then you let it stand, until you can hold a finger in it and count to ten. If you give it hot, dear, you might as well not have run.”', right: ['water', 'boil', 'honey', 'cool'], wrong: 'She tastes it from the spoon, and pulls a face, and tips it over the roots of a tree. “That one likes it,” she says. “Again. We have time. Do not tell the boy that we have time.”', turns: [
            { id: 'honey', label: 'Stir in the honey' }, { id: 'cool', label: 'Let it cool to a finger’s warmth' }, { id: 'boil', label: 'Boil it until they split' }, { id: 'water', label: 'Black plums and water in the pan' },
          ] },
          { is: 'marks', nextDay: true, says: 'In the evening the boy is there again. He is walking.', marks: [at('gate', '“She threw a spoon at me,” he says. He shows you where. He has never been so proud of anything.')] },
        ],
        end: 'Plum Grandmother Hong writes a label for the pan, though it is empty. “Ran all the way,” it says. She sticks it on the tree.',
      },
    ],
  },
  // ---- 125. Lampfold
  {
    id: `${T}Lampfold`,
    people: {
      gou: {
        offers: [`${T}Lampfold.boar`, `${T}Lampfold.lost`],
        lines: [
          { says: 'He has moved up the hill by one meadow. I ring, he grunts, I go home. We have been introduced. My father hunted his father for twenty years, and I do not think that either of them would have known what to do with the other.', when: [{ chose: `${T}Lampfold.boar`, as: 'ring' }] },
          { says: 'He is under the third tree in the orchard every evening at six. You could set a lamp by him. My wife says that if I go on feeding it, it will have to be given a name. It has a name. I am not going to tell her.', when: [{ chose: `${T}Lampfold.boar`, as: 'plums' }] },
          { says: 'I went up and looked at your tree. There is bark missing on the one side from him, and on the other side from you. I have shown it to the young ones. “That,” I said, “is how one waits.”', when: [{ chose: `${T}Lampfold.boar`, as: 'wait' }] },
        ],
        works: [
          { is: 'order', maker: `${T}Lampfold.shed`, label: 'Get ready for the hill' },
          { is: 'gift', likes: ['roast_beast_meat', 'bone_broth', 'wine_jar', 'ironwood_arrow', 'beeswax'], says: 'He puts it in his bag, and says that his wife will want to know about it. In the evening there is a dumpling on your doorstep.' },
        ],
        asks: [
          { id: 'boar', ask: 'What stays, that is not a boar?', says: '“It depends,” says Hunter Wei Gan. “If it has a lamp, I say good evening. If it has none, I put mine down on the ground, and go home without it. In the morning the lamp is standing in the fold.” He has filled his pipe, and does not light it. “Trimmed,” he says.', when: [{ met: 'gou', days: 2 }] },
          { id: 'pipe', ask: 'Tell him about the pipe that was never lit', says: '“They found Grandfather’s PIPE?” He takes his own out of his mouth, and looks at it. “We all have one,” he says after a time. “Nobody lights them. It is because Grandmother said so. None of us has ever known why one has it, then.” He puts it back. “Both,” says Hunter Wei Gan. “He had got both.”', when: [{ did: `${P}Names.pipe` }] },
        ],
      },
    },
    newPeople: [{
      id: 'taotao', by: 'pen', name: 'Wei Taotao', who: 'She turns down the lamps in the evening. She is nine, and knows all of them by the way they cough.', look: 'childGirl', hours: [15, 20],
      lines: [
        { says: 'That one is Grandpa’s. That one is Uncle’s, it smokes. That one belongs to nobody, and it is always there first.' },
        { says: 'Yours has made friends with the one from the mill. I had to move them apart. They were keeping the others awake.', when: [{ did: `${T}Lampfold.herbs` }] },
      ],
      asks: [{ id: 'nobody', ask: 'What about the one that belongs to nobody?', says: 'It is there when I open the gate. I turn it down like the rest. In the morning it is gone, and there is grass on the step, tied up in a bunch. Mother puts it in the soup. We think that it is a very shy person.', when: [{ met: 'taotao', days: 2 }] }],
      works: [{ is: 'gift', likes: ['honey_cake', 'honeyed_rice', 'pale_honey', 'rabbit_fur'], says: 'She says thank you, and then she says it again for the lamps, because they are asleep.' }],
    }],
    newThings: [
      {
        id: 'bellDog', by: 'gou', name: 'A dog with a bell on', use: 'Hold out your hand', works: [{ is: 'care', beast: `${T}Lampfold.dog` }],
        text: [{ says: ['He hunts with a bell round his neck, and in all his life has not caught anything. He is said to be the best dog in the valley. Everybody has at some time or other been found by him.'] }],
      },
      {
        id: 'huntBench', by: 'pen', name: 'The bench by the fold wall', use: 'Look at the tools', works: [{ is: 'bench', craft: 'forging', label: 'Sharpen and mend' }, { is: 'bench', craft: 'beastTaming', label: 'Sit down with the animals' }],
        text: [{ says: ['A whetstone, a small anvil, wax, thread, and a row of bells in different sizes. The largest is for boars. The smallest one is for snails, says Taotao, and one must ring it very slowly.'] }],
      },
    ],
    beasts: [{
      id: `${T}Lampfold.dog`, place: `${T}Lampfold`, name: 'Ding', kind: 'a valley hound with a bell', eats: ['beast_meat', 'beast_feed', 'roast_beast_meat'], likes: 'roast_beast_meat',
      says: [
        { of: 0, says: 'He rings, sits down, and looks past you, up the road. He is waiting for somebody who is lost. You do not appear to be.' },
        { of: 1, says: 'He comes and leans against your leg, with all his weight, to see whether you will stay standing.' },
        { of: 2, says: 'He has brought you a glove. It is not yours. He looks at you, and at the glove, and at the hill. So you had better both go.' },
        { of: 3, says: 'You hear the bell before you have got to the bend. He walks round you once, counts you, and goes on ahead.' },
        { of: 5, says: 'He sleeps in the fold with the lamps now, on the nights when you are away. Taotao says that he has got yours between his paws.' },
      ],
      does: { feed: 'He takes it, politely, between his front teeth, and carries it off to share it with somebody. You do not see whom. Then he comes back, and eats the second one himself.', groom: 'There are burrs in his coat from every hill in the valley. You could draw a map from them. He holds still, and sighs at each of them, like somebody reading old letters.', sit: 'You sit together on the step. Somewhere up there somebody rings back. His ear moves. “All right,” says the ear. “That one is not lost.”' },
      gives: [{ of: 2, gain: { skill: 'beastTaming' } }],
    }],
    makers: [{
      id: `${T}Lampfold.shed`, place: `${T}Lampfold`, who: 'gou', name: 'The hunters’ shed',
      says: '“For up there one wants a light, a bell, and something to eat,” says Hunter Wei Gan. “The arrows are so that one has something to do with one’s hands.” He looks at what you have brought, and holds each piece of wood up to his eye.',
      makes: [
        { what: 'bamboo_arrow', n: 10, uses: [['thin_cane', 6]], hours: 2 },
        { what: 'ironwood_arrow', n: 6, uses: [['ironwood', 2], ['iron_ore', 1]], hours: 6 },
        { what: 'boat_lantern', n: 2, uses: [['thin_cane', 4], ['xuan_sheet', 3], ['beeswax', 2]], hours: 6 },
        { what: 'honey_salve', n: 2, uses: [['pale_honey', 2], ['beeswax', 1], ['spirit_grass', 3]], hours: 4 },
      ],
      done: '“It is by the wall,” says Hunter Wei Gan. “My wife has put something in with it. I do not know what. It is warm.”',
    }],
    changed: [{ id: 'boarPlums', when: [{ chose: `${T}Lampfold.boar`, as: 'plums' }], model: 'goodsBaskets', by: 'pen' }],
    tasks: [{
      id: `${T}Lampfold.boar`, title: 'It digs with its face', land: L, sub: 'Hunter Wei Gan', gives: { insight: 'beastTaming' }, when: { hours: [17, 22], done: [`${T}Lampfold.herbs`] },
      asks: ['Something has rolled up the meadow like a carpet. Hunter Wei Gan sets his lamp down flat on the ground, so that the light comes in from the side, and every blade has a shadow. “You go in front,” he says. “I come after you with the bell. First one finds out who it was. Then in what mood. After that one can still think about whether one would like to meet it.”'],
      parts: [
        { is: 'marks', says: 'Keep the lamp low, and go from one sign to the next.', inOrder: true, holding: 'lowLamp', marks: [
          at('turf', 'Two deep slots, and two small ones behind them. Those are the back claws. It is a heavy one, then.'),
          at('foxLine', 'Prints in one row, as if along a string. That is only a fox. It crossed over, and was in no hurry, so the other one had gone by already.'),
          at('barkRub', 'The bark is off this pine, up to your hip, and there is mud on the wood, and in the mud are bristles. It had an itch. It will be in a very good mood.'),
          at('dewStrip', 'Here the dew is standing on end, in a strip as wide as a person. The boar has gone round it. You take off your hat, and go round it as well.'),
          at('wallow', 'A hole full of water, as large as a bathtub. The water is still going round.'),
        ], spoilt: { highLamp: 'You held the lamp up, to see further. Now you see a meadow, and it is green. “Down,” says Wei Gan. You go back to the last sign that you were sure of.' } },
        { is: 'choose', says: 'Still going round. So it is behind you. You can hear it breathing. It sounds like somebody thinking about a letter. What do you do?', options: [
          { id: 'ring', label: 'Ring, once, and stand still', says: 'It is a small sound. Behind you somebody very large sits down. You go off to the left, slowly, ringing at every tenth step. It goes off to the right. That is what a bell is for, says Wei Gan. It is so that both of you can be polite.' },
          { id: 'plums', label: 'Put down what plums you have', says: 'You lay them on a stone and walk on. You hear each of the four being eaten, and the stones being put aside. The next morning there is a row of plum stones in front of the fold, very neat, and nobody has rolled up anything.' },
          { id: 'wait', label: 'Go up the tree, and wait', says: 'It scratches itself on the other side of your tree until you have no buttons left. Then it lies down against the trunk, and sleeps. So do you, more or less. Wei Gan has put out his pipe, that was never lit, and sits it out on the next hill.' },
        ] },
      ],
      end: '“Nobody was lost and nobody was eaten,” says Hunter Wei Gan at the gate. He gives the bell to Taotao to hang up. “I call that hunting.”',
    }, {
      id: `${T}Lampfold.lost`, title: 'One lamp short', land: L, again: true, gives: { karma: 1 }, when: { hours: [18, 23], done: [`${T}Lampfold.herbs`] },
      asks: ['The lamps are standing in the straw, and Taotao has counted them. “One is missing,” she says. Nobody shouts. Hunter Wei Gan takes his own out again, and turns it up. His wife puts a lid on the pot. “You take the dog,” he says to you. “I take the bell.”'],
      parts: [
        { is: 'guess', tries: 2, says: 'Where did he go up? You ask at three doors, and look at the ground.', wrong: 'You ring, and stand still. Nothing rings back. The dog has sat down. He is looking the other way.', among: [
          { id: 'ridge', label: 'Up to the ridge', tell: 'His wife says that he has been complaining about his knee since washing day. He would not have gone to where it is steep.' },
          { id: 'stream', label: 'Along the stream', tell: 'His fishing rod is leaning by the door. The good boots are gone, though, and those are the ones that he does not like to get wet.' },
          { id: 'orchard', label: 'By the old orchard', tell: 'There is a basket missing in the shed. And his daughter has been wishing for something all week, and it begins with P.' },
          { id: 'road', label: 'Out by the road', tell: 'The carter came that way. He says that he met nobody but a goat, and that it had looked at him.' },
        ] },
        { is: 'marks', inOrder: true, holding: 'lamp', says: 'You go up between the trees with the lamp held low.', marks: [
          at('ring', 'You ring. It is quiet. Then, a good way off, a tin cup is being knocked against a stone.'),
          { id: 'found', after: 8, says: 'He is under a tree, with his leg stuck out. “It went out,” he says. “I thought: if I stay put, they will have counted by now.”' },
        ] },
      ],
      end: 'It is burning again by the time you are down. Taotao turns it low, and counts them once more, aloud. Then his wife takes the lid off the pot.',
      later: { asks: ['“One short,” says Taotao. The lid is already on the pot, and Ding is already standing at the gate.'], ends: ['It was the lamp from the mill. It had only been put down behind the wall. But nobody says that you need not have gone.', 'He has fallen asleep under his tree. Ding lies down beside him, to be on the safe side, and you have to wake them both.', '“I was not lost,” he says all the way home. “I was only late.” Everybody agrees with him. There are dumplings.'] },
    }],
  },
];
