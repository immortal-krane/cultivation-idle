// What is done at the new places of the Red Dust Crossroads (spots/lands/redDust.ts has the people). DRAFTS: the owner has read
// none of it yet (docs/world-plan/HOW-TO-WRITE-A-PLACE.md).
import type { Mark, Task } from '../types';

const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const L = 'redDust';
const VALE = `${L}:bittersweetVale`, COMPASS = `${L}:compassThatWillNotSettle`, REED = `${L}:hollowReedCamp`, WELL = `${L}:lastCoolWell`;
const ROPES = `${L}:twinRopes`, ABACUS = `${L}:ironAbacusHall`, ZHUO = `${L}:zhuoFamilyVinegarCourt`, FURS = `${L}:winterFursCamp`;
const ARROW = `${L}:arrowOrchard`, ORGAN = `${L}:redOrgan`, THIEVES = `${L}:honestThieves`, DRY = `${L}:dryAqueduct`;
const LETTERS = `${L}:templeOfUndeliveredLetters`, ROOF = `${L}:mapMendersRoof`, TOLL = `${L}:tombOfTheTollSaint`, WHEEL = `${L}:dustwheelCircle`;
const GOURD = `${L}:widowGourdsMelonField`, DEVILS = `${L}:dustDevilsParliament`, FORD = `${L}:fordkeepersRest`, ARCH = `${L}:underArchMarket`;

export const RED_DUST_TASKS: Task[] = [
  // ---- Bittersweet Vale
  {
    id: `${VALE}.roots`, title: 'One of these is not ginseng', land: L, sub: 'Deng, who buys for the Hundred Pills', pay: { itemId: 'jade_ginseng' }, again: true, when: { hours: [6, 18] },
    asks: ['Deng buys by the basket and pays by the root. There is always one in it that only looks the part. He knows which. He would like to know whether you do.'],
    parts: [{ is: 'guess', says: 'Which basket has the false root in it?', tries: 2, wrong: 'He breaks one open and it is ginseng to the middle. “You have just cost me a good root,” he says, and writes that down too.', among: [
      { id: 'washed', label: 'The washed basket', tell: 'You bend one until it snaps. The others here break like carrots. This one tears.' },
      { id: 'terrace', label: 'The basket from the ninth terrace', tell: 'Every root has earth in its wrinkles, and on one of them the earth is a different red.' },
      { id: 'dried', label: 'The dried basket', tell: 'They rattle when Deng lifts it, all but one, which thuds.' },
      { id: 'twins', label: 'The basket of forked ones', tell: 'Two legs, two legs, two legs. One of them has had its second leg tied on with a hair.' },
      { id: 'small', label: 'The basket of small ones', tell: 'The healer’s goat has its head in it, and is eating round something.' },
    ] }],
    end: 'It is pokeweed. Deng throws it over the wall, and somebody on the other side throws it back.',
  },
  {
    id: `${VALE}.hen`, title: 'One hen, three beds', land: L, sub: 'Healer Geng', when: { hours: [8, 20] },
    asks: ['“I have three people who want strong broth and one hen,” says Healer Geng. “I have known them all since they were born, so I am no use. Sit with them. Then come and tell me who gets it.”'],
    parts: [
      { is: 'marks', says: 'Sit with each of the three.', marks: [
        at('porter', 'A porter with a crushed foot. He says that he feels splendid, and asks what day it is, and then asks again.'),
        at('girl', 'A girl of six who has eaten nothing since the fair. She will tell you about the fair. She will not tell you what she ate there.'),
        at('grandfather', 'An old man with a cough. “Give it to the little one,” he says, before you have sat down. He has his own spoon ready in his hand.'),
      ] },
      { is: 'choose', says: 'Healer Geng has the lid in her hand. Who gets the broth?', options: [
        { id: 'porter', label: 'The porter', says: 'He sleeps for a day and a half and wakes up in a great deal of pain, very clear in his head. He knows what day it is. He also knows whose cart it was. By the evening the carter is standing at the end of the bed, with a hen under each arm, and there is broth for the other two.' },
        { id: 'girl', label: 'The girl', says: 'She looks into the bowl. “Is this the brown one?” she says. The brown one sat on her knee the whole way home from the fair. She pushes the bowl across to the old man, and watches him, to see that he is polite to it. Then she tells you what she ate there. It was a candle. It was red, and shaped like a plum.' },
        { id: 'grandfather', label: 'The old man', says: 'He argues until it is cold, and then he drinks all of it, and turns his face to the wall so that nobody need see him enjoy it. In the morning his bed is empty. He is sitting on the girl’s, telling her about a fair with a bear in it, and she has eaten a whole bowl of rice without noticing.' },
      ] },
    ],
  },
  {
    id: `${VALE}.plum`, title: 'The old plum', land: L, sub: 'Grandmother Hu', gives: { insight: 'wood' }, keep: 'one very sour plum', use: { is: 'show', to: `${VALE}.geng`, says: 'Healer Geng bites into it, to be polite. She has not tasted a thing since the spring. For a moment nothing happens. Then one of her eyes shuts by itself. “Sour,” says Healer Geng. “Oh! That is SOUR! Yan! Yan, come here! It is disgusting!”' }, when: { hours: [6, 19] },
    asks: ['The plum by the tea room is older than the village, and half of it is dead. It is not clear which half. “You cannot hurry it,” says Grandmother Hu. “You can only turn up.”'],
    parts: [
      { is: 'marks', says: 'Bend each branch a little. Cut only what does not bend back.', holding: 'saw', marks: marks('low', 'split', 'crown'), spoilt: { green: 'It was green inside. Grandmother Hu binds it up with her own hair ribbon and has nothing to say to you until you begin again.' } },
      { is: 'marks', nextDay: true, says: 'Dress the cuts with clay and ash. Then find the end of its roots, which is where the shade ends, and water there.', marks: [{ id: 'cuts' }, at('drip', 'Everybody waters the trunk. You can see where: there is a ring of very healthy nettles.')] },
      { is: 'marks', nextDay: true, says: 'Sit with it. There is nothing to do today, and somebody has to do it.', inOrder: true, marks: [{ id: 'sit' }, { id: 'sat', after: 60 }], spoilt: { left: 'You went to do something useful. The plum has all the time there is. Sit down again.' } },
      { is: 'marks', nextDay: true, says: 'Go and look.', marks: [at('bud', 'On the side that everybody had given up on, at about the height of your chin, one bud.')] },
    ],
    end: 'Grandmother Hu puts on her spectacles for it, and then takes them off again, as they are no help. “I knew it would be that half,” she says.',
  },
  {
    id: `${VALE}.trays`, title: 'Dust over the ridge', land: L, sub: 'The drying hall', pay: { itemId: 'spirit_grass_extract' }, again: true, when: { sky: ['dust'], hours: [6, 19] },
    asks: ['The herbs are out on their trays, and the ridge has gone red at the top. In a moment it will all be seasoned. Everybody who has two arms is running.'],
    parts: [{ is: 'marks', within: 110, holding: 'herbTray', marks: marks('tray1', 'tray2', 'tray3', 'tray4', 'tray5') }],
    end: 'You put your back against the hall door together with a great many people you do not know. The dust goes by outside, on its way to somebody else.',
  },

  // ---- The Compass That Will Not Settle
  {
    id: `${COMPASS}.count`, title: 'The eleventh year of counting', land: L, sub: 'Pang Ziqi, of Cloudrest', when: { hours: [7, 18] },
    asks: ['“There are twenty-four stones in the plan,” says the scholar, “and there are twenty-three on the ground. I have written two papers on what became of the other one. Would you count them? Aloud. I shall do it silently, so as not to influence you.”'],
    parts: [
      { is: 'marks', says: 'Walk the four sides and count.', inOrder: true, marks: [
        at('east', 'Six. Somebody has worn the tops of them smooth with sitting.'),
        at('south', 'Twelve.'),
        at('west', 'Eighteen. Behind you the scholar has stopped at seventeen and started that side again.'),
        at('north', 'Twenty-three. Then you look across at the scholar. He has sat down in the shade to do his sum, with his lunch beside him, on something flat and square and just the right height.'),
      ] },
      { is: 'choose', says: 'He looks up. “Well?” he says.', options: [
        { id: 'tell', label: 'Tell him what he is sitting on', says: 'He gets up very slowly. He looks at it. He walks once round it. “It has been,” he says, “an extremely comfortable eleven years.”' },
        { id: 'three', label: '“Twenty-three”', says: '“Ha!” he says, and he embraces you, and gives you half of his lunch. There will be a third paper.' },
        { id: 'sit', label: 'Sit down beside him', says: 'There is just room for two. You share the lunch. After a while he says, “Do you know, I always feel that it is quite near,” and you say that you feel the same.' },
      ] },
    ],
  },
  {
    id: `${COMPASS}.noon`, title: 'When the shadows meet', land: L, gives: { insight: 'earth' }, keep: 'a page on the first idea of a formation', use: { is: 'show', to: 'soulValley:ninefoldArrayField.geng', says: 'Geng Wuyou reads it on his knees. “‘The hare wakes everybody,’” he says. “But this is for children.” He reads it again. “I came in at the second year. Nobody ever told me that there was a first.” He looks along the chalk, as far as it goes, and then he rubs out one small stroke at the very beginning.' }, when: { hours: [11, 13], sky: ['clear'] },
    asks: ['Four of the stones have a handle cut in them, and a sign: a hare, a ladder, a well, a gate. They turn, if you lean. What is written on the fallen platform was meant for children: “The hare wakes everybody. Nobody fetches water before the gate is open. The ladder is for afterwards, when we are caught.”'],
    parts: [{ is: 'solve', says: 'Turn the four stones in the order the lesson gives.', right: ['hare', 'gate', 'well', 'ladder'], wrong: 'It is a pleasant walk, and not one you had meant to take. When your feet have finished you are at the fallen platform, facing the other way.', turns: [
      { id: 'well', label: 'Turn the stone with the well' }, { id: 'ladder', label: 'Turn the stone with the ladder' }, { id: 'hare', label: 'Turn the stone with the hare' }, { id: 'gate', label: 'Turn the stone with the gate' },
    ] }],
    end: 'Twenty-four shadows run in over the grass and touch, all at one point, no wider than a cup. It is quite still there. Outside it the wind goes on blowing, and has to go round.',
  },

  // ---- Hollow Reed Camp
  {
    id: `${REED}.smoke`, title: 'Breakfast in the reeds', land: L, when: { hours: [4, 8] },
    asks: ['South of everything there is a line of smoke, very thin, where the map has only reeds. Whoever lit it has put wet leaves on, to hide it. That is why you can see it.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('plank', 'A plank laid under the water, just where a foot would want one.'),
      at('sash', 'A grey sash tied to a reed. Outer disciples wear them. This one has been used to dry a pan.'),
      at('snare', 'A string across the path with nine spoons on it. You step over. Somebody behind the reeds breathes out.'),
      { id: 'fire' },
    ], spoilt: { spoons: 'Nine spoons ring all at once. When you get there the fire is out, the tents are empty, and one shoe is still rocking. Try another way in.' } }],
    end: 'Eleven people in grey look at your sword, and then at your boots. The twelfth looks at your purse. “It is only porridge,” says the girl with the ladle, “but there is some.”',
  },
  {
    id: `${REED}.pass`, title: 'What is wrong with this pass', land: L, sub: 'Bo Ke, who has a beautiful hand', again: true, when: { done: [`${REED}.smoke`] },
    asks: ['“I get one thing wrong in each of them,” says Bo Ke. “On purpose! If I am ever asked, I should like to be able to say that I never made a true one. See whether you can find it. If you can, so can the gate.”'],
    parts: [{ is: 'guess', says: 'What has he got wrong this time?', tries: 2, wrong: '“No, that is how they really look,” he says. “I know. I was surprised as well.”', among: [
      { id: 'seal', label: 'The seal', tell: 'You hold it to the light. The sect’s mountain has its usual peaks, and also a very small goat.' },
      { id: 'date', label: 'The date', tell: 'It was issued on the thirty-first. You count the days of that month on your knuckles.' },
      { id: 'elder', label: 'The elder’s name', tell: 'It is signed with great force by an elder you have never heard of, whose name, said quickly, is rude.' },
      { id: 'cord', label: 'The cord', tell: 'The writing is perfect. The cord is tied in a bow.' },
      { id: 'paper', label: 'The paper', tell: 'It is lovely paper. It smells of paper. A real one smells of the pocket of a boy who has been told not to lose it.' },
    ] }],
    end: 'He puts it on the rack with the others to dry. There are more of them than there are people here, you notice. Bo Ke has noticed that you have.',
    later: { asks: ['“I have done another,” says Bo Ke. “One thing wrong in it, as always. It took me until midnight to get everything else right.”'], ends: [
      'He pegs it up with the others, and holds out his hand to you with the thumb up. It is green to the wrist.',
      '“Too easy,” says Bo Ke. “I shall have to be wrong in smaller writing.”',
      'Xiao Jin has been looking over your shoulder. He had said that it was the paper. He always says that it is the paper.',
    ] },
  },
  {
    id: `${REED}.home`, title: 'Four who might go back', land: L, sub: 'Shu Ran, at the porridge', keep: { walk: 'a leaf of the evening roll, with four names on it', word: 'a letter of thanks from Elder Fang, two lines long', quiet: 'a grey sash, washed' }, use: {
      walk: { is: 'show', to: `${L}:hollowReedCamp.bo`, says: 'Bo Ke does not look at the names. He looks at the seal. “That is a real one,” he says. He holds it to the light, and tilts it. “It is crooked! They are in a hurry, every evening, and they put it on crooked! And I have been doing them straight!” He has to go out and walk up and down.' },
      word: { is: 'show', to: `${L}:templeOfUndeliveredLetters.cha`, says: 'Old Cha reads it at arm’s length, and turns it over to see how hard the brush went in. “He leaned forward,” he says. “Look at the tails. There is a heap of spoilt paper under his table as high as that.” He gives it back to you by the corners. “I never carried one that was two lines long and had not taken somebody a week.”' },
      quiet: { is: 'opens', at: `${L}:hollowReedCamp.rack`, says: 'You peg it up at the end of the line, next to the passes. It is the only thing on the rack that is real. By the evening nobody has said a word about it, and four people have found something to do at that side of the boat.' },
    }, when: { hours: [6, 21], done: [`${REED}.smoke`] },
    asks: ['“Seven of us would not go back for a peach of immortality,” says Shu Ran. “But I hear four of them talking at night. The gate takes back anybody who comes on their own feet before the month is out. After that it is Elder Fang who comes, on his.”'],
    parts: [
      { is: 'marks', says: 'Find the four, and hear them.', marks: [
        at('jin', 'Xiao Jin broke the third furnace. He has worked out what it cost, and how long that is in chores. He would be forty-one. “It is not that long,” he says.'),
        at('sisters', 'Two cousins who left because the other one was leaving. They have just found this out.'),
        at('tall', 'A tall boy who failed the examination by one mark. He has it with him. You read it through. It seems to you that he passed.'),
      ] },
      { is: 'choose', says: 'It is two days to the gate. What do you do?', options: [
        { id: 'walk', label: 'Walk back with them', says: 'You talk about lunch the whole way. At the gate the four of them stand and look at it, and then the tall boy knocks. It is opened by somebody who says only, “Shoes.”' },
        { id: 'word', label: 'Send word to Elder Fang, and tell them so', says: 'He comes alone, in plain clothes, and sits in the reeds with them until dark. Four go home with him. The rest have moved camp by the morning, about forty paces.' },
        { id: 'quiet', label: 'Say nothing to anybody', says: 'Nobody thanks you, because nobody knows that there was anything to say. But there is a bowl with your name scratched in it now, and it is misspelt.' },
      ] },
    ],
  },

  // ---- The Last Cool Well
  {
    id: `${WELL}.skins`, title: 'Forty skins before the bell', land: L, sub: 'Shi Da, at the rope', pay: { stones: 8 }, again: true, when: { hours: [4, 9] },
    asks: ['The carriers want to be over the ash before it is hot, so they all want water at once. Shi Da draws. He does not look up. If a full skin is not taken off him he simply holds it out, for as long as it takes.'],
    parts: [{ is: 'marks', within: 140, holding: 'waterSkin', marks: marks('mule1', 'mule2', 'cart', 'camel', 'oldMule', 'boy') }],
    end: 'The bell goes, and they go, and it is suddenly so quiet that you can hear the well. It ticks a little, like something cooling.',
  },
  {
    id: `${WELL}.salt`, title: 'Who salts the well', land: L, sub: 'Shi Qing', keep: 'a water skin of the Shi family’s', use: { is: 'show', to: `${L}:dustwheelCircle.shao`, says: 'Auntie Shao uncorks it, and smells it, and pours a little into a cup. She tastes. “That is water,” she says. She tastes again. “Then what have I been cooking with?” She asks what they charge for it. You tell her: one coin, and they lend you the coin.' }, when: { hours: [22, 4] },
    asks: ['Three mornings this month the water has been salt. “It is sweet by noon,” says Shi Qing, “but the people who come in the morning do not come in the afternoon. They tell each other. I sat up myself on two nights, and those were the nights that nothing happened.”'],
    parts: [
      { is: 'marks', says: 'Look for what is white, by lamplight.', inOrder: true, holding: 'lamp', marks: [
        at('kerb', 'Grains of salt on the kerb of the well. Clean, fine, and from a kitchen. The salt road’s is grey.'),
        at('stable', 'A few more by the stable door, where somebody stood a while. The mule knows who. It is not alarmed.'),
        at('steps', 'On the cellar steps, a spoon. It is one of the inn’s.'),
        at('lamp', 'In the store at the back a lamp is burning, and Shi Man, who has the nights, is sitting on a sack. She does not get up.'),
      ] },
      { is: 'choose', says: '“A man from the city wants to buy the well,” she says. “He has been twice. He has a paper. My brother is tired, and one day he will be tired enough. But nobody buys salt water.” What do you do?', options: [
        { id: 'tell', label: 'Tell Shi Qing', says: 'She hears it standing. Then she goes down to the cellar, and there is a silence, and then both of them laughing until they have to hold on to the shelves. When the man from the city comes, he is given a very large cup.' },
        { id: 'keep', label: 'Say nothing', says: '“I found nothing,” you say in the morning. It is not quite salt today. Shi Man gives you your breakfast, and there is no salt in that at all.' },
        { id: 'both', label: 'Ask her to tell them herself', says: 'It takes her until the bell. You hold the lamp. Her brother goes on drawing water the whole time, and when she has done he holds a full skin out to her, and waits.' },
      ] },
    ],
  },

  // ---- Twin Ropes
  {
    id: `${ROPES}.freight`, title: 'Six hundred on this side', land: L, sub: 'The weigh house, east bank', pay: { stones: 8 }, again: true, when: { hours: [6, 19] },
    asks: ['A sack is weighed on the east bank, goes over on the rope, and is weighed on the west. It has never yet been the same sack. The toll is on the difference.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'sack', marks: [at('east', '“Six hundred and four,” says the east bank, and chalks it on the sack.'), { id: 'raft' }, at('west', '“Five hundred and ninety-one,” says the west bank, rubs it out, and chalks that.')], spoilt: { wet: 'Now it weighs six hundred and forty on both sides, and they are both angry with you. Fetch a dry one.' } }],
    end: 'The two weighers look at each other over the water. They have each other’s children to thank for their stones: somebody has been filing bits off both sets since the spring.',
    later: { asks: ['There is another sack on the east bank, and another toll to be fallen out about.'], ends: [
      'The two weighers write down two numbers. The carrier pays the one in the middle, and is shouted at from both sides.',
      'Today there is one pound between them. They both ask for it to be weighed again.',
      'On the west bank a child is sitting on the big stone, whistling, with a file in her belt.',
    ] },
  },
  {
    id: `${ROPES}.wedding`, title: 'Why nobody marries across', land: L, sub: 'Brother Heng, at the river temple', when: { hours: [7, 20] },
    asks: ['“There has not been a wedding over the river for thirty-eight years,” says Brother Heng. “I have a very nice set of cups for it. If you should happen to hear why, I should be glad to know what I am praying about.”'],
    parts: [
      { is: 'marks', says: 'Ask on both banks. Then look for yourself.', inOrder: true, marks: [
        at('zou', '“They let go,” says Granny Zou on the east bank. “The bride was on the raft, and all the quilts. The west was holding the rope, and the west let go.”'),
        at('fei', '“They let go,” says Granny Fei on the west bank. “It was the east that had the rope. I ought to know. I was on the raft.”'),
        at('maker', '“My father made that rope,” says the rope maker. “He never made another. He used to say that nobody had to let go of a rope for it to come apart, but no one was asking him.”'),
        at('rock', 'The rock in midstream has a groove in it at the height of a rope, as deep as two fingers. At the bottom of the groove, wedged in, there is a tuft of old hemp. It has been sawn through, very slowly, by nobody.'),
      ] },
      { is: 'choose', says: 'You have the tuft in your hand. Where does it go?', options: [
        { id: 'zou', label: 'To Granny Zou', says: 'She turns it over. “So she did not jump,” she says after a time. She asks you what sort of a house it is that Granny Fei has now, and whether it is damp.' },
        { id: 'fei', label: 'To Granny Fei', says: '“He held on until his hands bled, you know,” she says. “I saw it. I have been saying for thirty-eight years that they let go. It was easier than going to look.”' },
        { id: 'temple', label: 'To the temple shelf, where both can see it', says: 'For a week both banks come and look at it, at different hours. Then two old women come at the same hour. Brother Heng goes and dusts the cups.' },
      ] },
    ],
    end: 'The ferrymen have hung a piece of leather over the edge of the rock. Neither will say which of them it was.',
  },
  {
    id: `${ROPES}.pull`, title: 'The pull', land: L, sub: 'Both banks', again: true, when: { every: { days: 9, on: 4 }, hours: [10, 18] },
    asks: ['Once a year the two banks pull against each other across the river. As they do not agree when a year begins, it comes round rather often. The caller on your side has lost her voice, and will do it with her fan.', 'Down is “hold”. Up is “pull”. Shut is “breathe”. She goes: down, shut, up. Down, down, shut, up.'],
    parts: [{ is: 'solve', says: 'Down, shut, up. Then down, down, shut, up.', right: ['hold', 'breathe', 'pull', 'hold', 'hold', 'breathe', 'pull'], wrong: 'You pull while sixty people breathe. The rope takes you a surprising way into the river. They let you begin again, since it was funny.', turns: [{ id: 'pull', label: 'Pull' }, { id: 'hold', label: 'Hold' }, { id: 'breathe', label: 'Breathe' }] }],
    end: 'The other bank is standing in the water up to its belts, all sixty of it, cheering. It turns out that they cheer whoever wins. It is the losing that they argue about.',
    later: { asks: ['The rope is out again. They have agreed that it is a new year. The caller’s voice is no better, and she has her fan.'], ends: [
      'The other bank lets go all at once, for a joke, and your whole side sits down. They count it as a win for both.',
      'A new line is cut in the post, and then somebody goes over and cuts one for the other side, so that nobody need lie awake.',
      '“Again!” shout the ones in the water. The caller shuts her fan, which means that they are to breathe.',
      'You lose, by a hand. It is a great deal wetter. Somebody on the other bank throws you a towel, and it falls short, and they are sorry about that.',
    ] },
  },
  {
    id: `${ROPES}.bank`, title: 'The right bank and the wrong one', land: L, keep: { east: 'a blue thread, from the east bank', west: 'a brown thread, from the west bank', rock: 'a wet boot, from the middle' }, use: {
      east: { is: 'show', to: `${L}:twinRopes.ye`, says: '“Blue,” says Old Ye. She looks at your wrist, and goes to the back, and comes out with a stool. She sets it down in front of you with a bang. It has four legs. The whole room turns round to look at it. “For guests from over there,” she says. “I would not have it said that you fell off.”' },
      west: { is: 'show', to: `${L}:twinRopes.jin`, says: '“Brown,” says Madam Jin. “And walks in at my front door!” You are given the best table, so that everybody can see you, and she puts the dish down in front of you with her own hands. “Carp,” says Madam Jin, between her teeth. The whole room has stopped chewing.' },
      rock: { is: 'opens', at: `${L}:twinRopes.rock`, says: 'You had taken it back to the boy, and he did not want it. His foot has grown. You wedge it upright in the crack at the top of the rock, with a pebble inside, so that the wind will not have it. You could not say what it is for. But when you look back from the bank there is something out there that is at home.' },
    }, when: { done: [`${ROPES}.wedding`, `${ROPES}.freight`] },
    asks: ['You have been here long enough to be asked. Everybody in Twin Ropes wears a thread on the wrist, blue or brown. “It means nothing at all,” says the ferryman, and waits to see which you will take.'],
    parts: [{ is: 'choose', says: 'Blue is for the east bank, brown for the west.', options: [
      { id: 'east', label: 'The east bank', says: 'They are richer over here, and very kind about it. Somebody has already told the west. You can tell by the sound.' },
      { id: 'west', label: 'The west bank', says: 'A great roar goes up, and you are given a stool. It has a leg missing. All of theirs have, and they would not have you think that you were special.' },
      { id: 'rock', label: 'The rock in the middle', says: 'There is silence on both banks. Then a boy wades out to you with a boot full of soup. “My mother says you must live somewhere,” he says. It is his boot.' },
    ] }],
  },

  // ---- Iron Abacus Hall
  {
    id: `${ABACUS}.mule`, title: 'Whose mule it was', land: L, sub: 'The judgment hall', when: { hours: [8, 18] },
    asks: ['Two merchants, one mule. Each says that he bought it first. “Everyone who asks to join us is given one quarrel,” says the clerk. “Not a hard one. We only want to see whether you go to the stable.”'],
    parts: [
      { is: 'marks', says: 'Hear them both, and go and look at the mule.', marks: [
        at('salt', 'The salt merchant paid for it on market day, he says, and led it home, and it was stolen that night. He has a paper. The seller has signed it with a thumb.'),
        at('cloth', 'The cloth merchant bought it at dawn on the day after, from a man with a bandaged hand. He has a paper as well. It is signed with the other thumb.'),
        at('mule', 'It is a grey mule, freshly shod on three feet. On the fourth is an old shoe with red clay in it and grass on top of the clay. It has walked back over somebody’s field since it was paid for.'),
        at('field', 'By the seller’s back gate there is a hole in the hedge, about as large as a mule. The mule’s hair is in it, on the inside.'),
      ] },
      { is: 'solve', says: 'Lay it out for the hall in the order in which it happened.', right: ['sold', 'walked', 'bandaged', 'soldAgain'], wrong: 'The abacus clicks once, by itself, and all of its beads slide back. “Begin again,” says the clerk. “Slowly. It is not you who is on trial.”', turns: [
        { id: 'soldAgain', label: 'The cloth merchant pays for it' }, { id: 'stolen', label: 'A thief climbs into the stable' }, { id: 'walked', label: 'The mule goes home by itself' }, { id: 'sold', label: 'The salt merchant pays for it' }, { id: 'bandaged', label: 'The seller bandages a thumb' },
      ] },
    ],
    end: 'The seller pays back the second price and a fine, and mends the hedge. The mule goes with the salt merchant. In the evening it is standing by the hole again, waiting for somebody to open it.',
  },
  {
    id: `${ABACUS}.escort`, title: 'As far as Mapleford', land: L, sub: 'Captain Sheng, of the escorts', pay: { stones: 15 }, again: true, when: { done: [`${ABACUS}.mule`], hours: [5, 16] },
    asks: ['Five wagons and one of you at the back. “Everyone wants to ride in front and look out for bandits,” says Captain Sheng. “Bandits come from the front about once a year. Wagons get lost off the back every single day.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'yard' },
      at('rut', 'The last wagon has stopped, for its driver to look at a flower. You look at it with him. It is quite a good one.'),
      at('ridge', 'Three riders on the ridge. They count the wagons, and then they count you. After some thought they go home.'),
      at('ford', 'Four wagons on the far side of the water. You wait. The fifth has found another flower.'),
      { id: 'mapleford' },
    ], spoilt: { ahead: 'You got ahead of the last wagon. It is somewhere behind you, in one piece, looking at something. Go back to the yard: Captain Sheng counts from there.' } }],
    end: '“Five,” says the man at the Mapleford end. He sounds let down. Usually he gets to write something.',
    later: { asks: ['Five wagons again, and nobody at the back. Captain Sheng does not ask. She points at the place, and gives you a pear for the road.'], ends: [
      '“Five,” says the man at the Mapleford end. He has ruled a column for the lost ones, and it is empty all the way down.',
      'The driver of the last wagon has a flower in his hat for you. It is a different one each time, he says. He would like you to look.',
      '“Five. And you,” says the man at the Mapleford end, and he writes that down, so as to have written something.',
    ] },
  },
  {
    id: `${ABACUS}.sleeve`, title: 'The rod from the abacus', land: L, sub: 'Captain Sheng, of the escorts', gives: { art: 'cat_dao_hiddenSleeveKnife' }, when: { done: [`${ABACUS}.escort`], hours: [6, 20] },
    asks: ['The founder was robbed in the middle of a sum. He had nothing in his hand but an abacus, so he took it apart. “We have had two hundred years to think of a better way,” says Captain Sheng, “and we have made the rod a little sharper.”'],
    parts: [
      { is: 'solve', says: '“You go on counting. That is the most important part, so do it first and do it again last. In between you slip the rod, and show them an empty hand, and then it is not empty.”', right: ['count', 'slip', 'show', 'strike', 'count'], wrong: '“He would have your purse by now,” says Captain Sheng, “and your place in the sum.”', turns: [{ id: 'strike', label: 'Strike' }, { id: 'show', label: 'Show an empty hand' }, { id: 'count', label: 'Go on counting' }, { id: 'slip', label: 'Slip the rod up the sleeve' }] },
      { is: 'marks', nextDay: true, says: 'Now at a walk, down the yard, with four straw men who all look like customers.', inOrder: true, within: 45, marks: marks('straw1', 'straw2', 'straw3', 'straw4') },
    ],
    end: '“And what did it come to?” says Captain Sheng. You had forgotten that you were counting. So had the founder, she says. It is why they never found out what he was owed.',
  },
  {
    id: `${ABACUS}.lunch`, title: 'Lunch is not a bribe', land: L, sub: 'Wan Ping, head arbiter', when: { hours: [11, 14], done: [`${ABACUS}.mule`] },
    asks: ['Nobody has eaten with Wan Ping since they made him head arbiter. If he took so much as a dumpling, somebody would weigh it. He has a table by the north window. There are two chairs at it, because tables are sold like that.'],
    parts: [
      { is: 'choose', says: 'You have your own lunch with you. So has he. How do you go about it?', options: [
        { id: 'ask', label: 'Ask whether the other chair is free', says: 'He looks at the chair as if somebody might have been sitting in it all this time.' },
        { id: 'measure', label: 'Put a ruler down the middle of the table', says: 'He looks at the ruler, and moves his bowl a hair to the left, so as to be on his own side. Something happens at the corner of his mouth.' },
        { id: 'sit', label: 'Sit down and begin to eat', says: 'His hand stops in the air with a bean in it. You go on eating. After a moment, so does the bean.' },
      ] },
      { is: 'marks', says: 'Eat your lunch.', inOrder: true, marks: [{ id: 'chair' }, { id: 'eaten', after: 45 }], spoilt: { left: 'You got up. He says that he quite understands. Everybody has always quite understood. Sit down again.' } },
    ],
    end: 'You talk about soup. Everyone in the hall is reading the same page of whatever they are reading. “Tomorrow I have turnip,” he says as you get up, to nobody, to the window.',
  },

  // ---- Zhuo Family Vinegar Court
  {
    id: `${ZHUO}.turn`, title: 'A quarter turn', land: L, sub: 'Zhuo Xiaomai, in the yard', pay: { stones: 6 }, again: true, when: { hours: [7, 17] },
    asks: ['Four hundred jars, and each is given a quarter turn a day, to the left, so that no side of it gets all the sun. “To the left,” says Xiaomai again. “My cousin did a whole row to the right once. We sell it for cleaning windows.”'],
    parts: [{ is: 'marks', inOrder: true, marks: marks('row1', 'row2', 'row3', 'row4', 'row5', 'row6'), spoilt: { right: 'That one went to the right. She makes you turn it three times to the left, and say sorry to it. Begin the round again.' } }],
    end: 'By the last row you have stopped thinking about it. You catch your own cup, at supper, a quarter further round than you left it.',
    later: { ends: [
      'Four hundred. Xiaomai has counted them with you, out loud, a little faster than you go.',
      'There is a cat asleep on the last jar. She goes round with it, a quarter to the left, and does not wake up.',
      '“My cousin came to help yesterday,” says Xiaomai. “I gave him a broom.”',
    ] },
  },
  {
    id: `${ZHUO}.blind`, title: 'Where did the jar stand?', land: L, sub: 'Aunt Yao, in the tasting room', again: true, when: { hours: [10, 20] },
    asks: ['“Anybody can taste sour,” says Aunt Yao, and ties the cloth over your eyes. “It is all the same vinegar. I want to know where it has been standing.”'],
    parts: [{ is: 'guess', says: 'Where did this jar stand?', tries: 2, wrong: '“You are only guessing,” says Aunt Yao, who is not even tasting. “Rinse, and think about a wall.”', among: [
      { id: 'maple', label: 'Under the maples', tell: 'It is sweet for exactly as long as it takes you to be sure of it.' },
      { id: 'stable', label: 'Against the stable', tell: 'It is warm at the back, like something breathing on your neck, and there is hay in it.' },
      { id: 'north', label: 'Along the north wall', tell: 'So thin and clear that you hear it more than taste it. Somewhere in it there is moss.' },
      { id: 'stove', label: 'Behind the kitchen', tell: 'It is a year older than it should be. It has been hurried, and is still cross.' },
      { id: 'shrine', label: 'By the family shrine', tell: 'There is smoke in it, a very little. Nobody has been burning wood.' },
    ] }],
    end: '“Good,” she says. “Now you will taste it in everything, and nobody will want to eat with you. Welcome to the family.”',
    later: { ends: [
      '“Good,” says Aunt Yao. She drinks off what is left in the spoon and makes the face that everybody makes.',
      '“Yes. My nephews had a shouting match about that one,” she says. “I like it better for knowing.”',
      'You take off the cloth. She has gone to see about supper. The jar has a tick on it in chalk.',
    ] },
  },
  {
    id: `${ZHUO}.brothers`, title: 'Half and half', land: L, sub: 'Aunt Yao', keep: { plain: 'the whole of the Zhuo recipe, in two hands', kinder: 'the whole of the Zhuo recipe, with a mistake in it', cup: 'the whole of the Zhuo recipe, with a ring on it from a cup' }, use: { is: 'show', to: 'thousandIsles:schoolOfNineSails.bing', says: 'Cook Bing reads it with the ladle under her arm. “Two people wrote this,” she says, “and there was a door shut between them. Here. And here. One can taste it.” She reads the end again. “And here somebody opened it.” She copies out only that line.' }, when: { hours: [8, 20] },
    asks: ['The elder brother knows the grain and the younger knows the maple, and in fourteen years neither has told the other. They make the vinegar on two days, with a door shut between them. “Carry what they say,” says Aunt Yao. “I have done it for fourteen years. I should like to sit down.”'],
    parts: [
      { is: 'marks', says: 'Carry it to and fro.', inOrder: true, marks: [
        at('bing1', '“Tell him that the grain is ready,” says Zhuo Bing, “and that he need not thank me.”'),
        at('ding1', '“Tell him that I was not going to,” says Zhuo Ding, “and ask whether his knee is bad again. I can hear him on the stairs. Do not say that I asked.”'),
        at('bing2', '“What did he say?” says Zhuo Bing. “All of it. No, not all of it.”'),
      ] },
      { is: 'marks', nextDay: true, says: 'Go to them again.', inOrder: true, marks: [
        at('ding2', '“Our father gave us half each so that we should have to talk,” says Zhuo Ding. “He was a clever man. He did not know us very well.”'),
        at('bing3', '“Say to him,” says Zhuo Bing, and then nothing, for so long that you hear a jar tick in the sun. “Say that the third step is loose, and he should mind it. If he should come up.”'),
      ] },
      { is: 'choose', says: 'You are in the yard between the two doors. How do you carry this one?', options: [
        { id: 'plain', label: 'Just as he said it', says: 'Zhuo Ding listens to it with his head down. “It has been loose for fourteen years,” he says. He goes and finds a hammer.' },
        { id: 'kinder', label: 'With something kind added', says: '“He never said that,” says Zhuo Ding at once. But he goes up to find out what he did say, and they have the first shouting match for fourteen years. It is wonderful. The whole yard comes to listen.' },
        { id: 'cup', label: 'Say nothing. Bring him a cup of the grain', says: 'He smells it. He goes to his own shelf and pours the maple into it, and stands holding it. You have to open the door for him. He has forgotten how it goes.' },
      ] },
    ],
    end: 'Aunt Yao has known both halves for twenty years. She sees no reason to bring it up now.',
  },

  // ---- The Winter Furs Camp
  {
    id: `${FURS}.snare`, title: 'A snare that lets go', land: L, sub: 'Long Chai, trapper', when: { hours: [6, 18] },
    asks: ['“If it chokes, the fur is spoilt and so are you,” says Long Chai. “First the stop knot, so that it can only close so far. You tie that before there is a loop, or you never will. Then the loop. You bend the sapling last but one, since it is the part that bites. And after that you take your own smell away with a pine branch, walking backwards, and you look a fool.”'],
    parts: [
      { is: 'solve', says: 'He hands you the cord. “Go on,” he says. “I shall not look.” He looks.', right: ['knot', 'loop', 'sapling', 'branch'], wrong: 'Your wrist is in it, and it has closed just as far as the knot. “There,” says Long Chai. “Now you know that it does not hurt. Take it apart.”', turns: [{ id: 'sapling', label: 'Bend the sapling' }, { id: 'branch', label: 'Sweep with the pine branch' }, { id: 'knot', label: 'Tie the stop knot' }, { id: 'loop', label: 'Make the loop' }] },
      { is: 'marks', nextDay: true, says: 'Go and see what came.', marks: [at('snare', 'A white hare is sitting in the loop, more offended than hurt. It lets you undo the knot. Then it kicks you, with both feet, in the chest.')] },
    ],
    end: '“Too thin for me,” says Long Chai, who has not looked. He has never been known to bring in a hare. Marten, yes. Never a hare.',
  },
  {
    id: `${FURS}.lodge`, title: 'Three ladles', land: L, sub: 'The sweat lodge', gives: { body: true }, again: true, when: { hours: [15, 23] },
    asks: ['A tent of hides, a pit of hot stones and nine trappers, with room for one more if nobody minds whose elbow it is. Each ladle of water on the stones is worse than the last. The rule is that nobody leaves while somebody is telling a story.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'in' },
      { id: 'ladle1', after: 15, says: 'The first ladle. It is like being told something surprising.' },
      { id: 'ladle2', after: 25, says: 'The second. Your ears are hot all the way down on the inside.' },
      { id: 'ladle3', after: 35, says: 'The third. Somebody is telling the one about the bear and the abbot’s hat. It is a long one. He is enjoying himself.' },
      { id: 'snow', says: 'And then out, all ten of you, into whatever cold there is.' },
    ], spoilt: { left: 'You left in the middle of the story. They will have to begin it again from the start, they say, and so will you.' } }],
    end: 'Steam goes up from everybody in a straight line. It is a long while before anyone feels the need to put a boot on.',
    later: { ends: [
      'Steam goes up from everybody. Somebody rolls in the snow at the edge of the camp, or in the dust if there is none, and says that it is the same.',
      'One of the nine says that it was not a bear in his father’s time, it was a cow. They all go back in to settle it. You do not.',
    ] },
  },
  {
    id: `${FURS}.arm`, title: 'Arm-wrestle the dog man', land: L, sub: 'Kuo, who keeps the dogs', again: true, when: { hours: [17, 24] },
    asks: ['Kuo is held back by eleven dogs every day of his life, and has an arm like a gatepost. Nobody has beaten him by being strong. “I will tell you what does it,” he says, “if you ever do it.”'],
    parts: [{ is: 'guess', says: 'Your elbows are on the table. When do you push?', tries: 1, wrong: 'The back of your hand meets the table. A dog licks it. “Next time,” says Kuo, very kindly, as he says to everybody.', among: [
      { id: 'breath', label: 'When he breathes out', tell: 'He is breathing like a man asleep, in, and in, and then a long way out.' },
      { id: 'dog', label: 'When a dog barks', tell: 'Every time there is a noise outside, one of his eyes goes to the tent flap.' },
      { id: 'joke', label: 'When the others laugh', tell: 'He has heard this joke. He is waiting for the end of it. His lips are moving.' },
      { id: 'first', label: 'At once, before he is ready', tell: 'He is still settling his elbow, and it goes on slipping. Somebody has had tallow on this table.' },
    ] }],
    end: 'It goes down with a crack like a branch. There is a short, shocked quiet, and then eleven dogs come in to see who has done this.',
    later: { asks: ['“You again,” says Kuo. He moves Soup off the bench, wipes the table, and puts his elbow on it. “I told everybody that you had beaten me. Now they all want to see it.”'], ends: [
      'It goes down. Kuo looks at his arm, and then at the dogs, who look away.',
      '“That is what does it,” says Kuo. “I shall think of something.” He thought of something last time as well.',
      'The table has gone this time, all of one leg. You finish it on the floor, and win that too.',
    ] },
  },

  // ---- Arrow Orchard
  {
    id: `${ARROW}.bank`, title: 'How they stood', land: L, sub: 'Old Ge', when: { hours: [6, 20] },
    asks: ['“I only prune them,” says Old Ge. “It was a thousand years before me. But if you know how a shaft comes down, you can walk through here and see all of it. Start at the bank, where the feet are.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('feet', 'Behind the earth bank there are hollows, two and two, worn by people who stood in one place for a whole night. They stood close. You try one. It fits.'),
      at('thick', 'Out in front the trees are so thick that you have to turn sideways. That is where the shooting was good.'),
      at('thin', 'Further off they stand alone, and lean every way. By then it was dark, and they were shooting at sounds.'),
      at('gap', 'Then a strip with nothing in it, as wide as a cart, all the way through and out at the other side. Not one arrow came down there. Somebody was let past.'),
      at('last', 'And one red tree by itself, close behind the bank, on the wrong side. The last arrow anybody had. It was not shot. It was stuck in the ground, the way you put down something that you have finished with.'),
    ] }],
    end: '“Did they hold it?” you ask. “The road is still there,” says Old Ge. He goes back to his ladder.',
  },
  {
    id: `${ARROW}.shoot`, title: 'Three marks and a leaf', land: L, sub: 'Old Ge', gives: { art: 'cat_gong_willowLeafArrow' }, when: { hours: [7, 18], done: [`${ARROW}.bank`] },
    asks: ['His eyes have gone. He shoots by the sound of the leaves, and is somewhat better at it than he was. “Do not aim,” he says. “You will only get in the way. Decide, and then find out that you have let go.”'],
    parts: [
      { is: 'marks', says: 'The straw at twenty paces, the pot at forty, the ribbon at sixty.', inOrder: true, holding: 'bow', marks: marks('straw', 'pot', 'ribbon'), spoilt: { missed: 'It goes into a tree, where it will no doubt do well. “In a hundred years somebody will prune that,” says Old Ge. Begin again at the straw.' } },
      { is: 'marks', nextDay: true, says: 'Now one leaf. He will tell you which.', holding: 'bow', inOrder: true, marks: [at('listen', '“That one,” says Old Ge. There must be ten thousand. You shut your eyes. After a while there is one that turns over a little later than the rest.'), { id: 'leaf', after: 6 }], spoilt: { missed: '“You were looking at it,” he says. Shut them again.' } },
    ],
    end: 'It comes down slowly, in two halves. He holds out his hand, and one of them lands in it.',
  },
  {
    id: `${ARROW}.volley`, title: 'The night of the volley', land: L, gives: { insight: 'strength' }, keep: 'a handful of old arrowheads', use: { is: 'show', to: 'soulValley:fieldOfStoppedArrows.archer', says: 'He may not turn his head, so you hold them out in front of him on your palm. They are red with rust, and nothing like his. “Those came down,” he says. You say yes, all in one night, and that there are trees there now, grown out of the shafts. He is silent for a long time. “So that is what comes after it,” he says.' }, when: { every: { days: 15, on: 7 }, hours: [22, 2], done: [`${ARROW}.bank`] },
    asks: ['One night in each half month it is heard again: the whole of it, from the first string to the last. Nothing comes down that you could pick up. All the same, Old Ge says, he has seen what it does to a hat. Stand where it did not fall.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'gap', says: 'You stand in the strip that is as wide as a cart. Somebody says one word, a long way behind you, and four hundred strings answer.' },
      { id: 'heard', after: 50 },
    ], spoilt: { strayed: 'You took one step to the side. There is a sound like cloth tearing, and your sleeve is open to the elbow. Go back, and stand still in the gap.' } }],
    end: 'It goes over you like a river, and it comes down on both sides, and for as long as it lasts nobody could cross that field who was not meant to. Then one string by itself. Then somebody clears his throat, and that is all.',
  },

  // ---- The Red Organ
  {
    id: `${ORGAN}.plugs`, title: 'Somebody has stopped the pipes', land: L, when: { hours: [6, 19] },
    asks: ['Six of the low pipes are stopped with clay, pressed in by hand, long ago. You can see the thumb. With those shut, the cliff can only moan. They will come out if you get your fingers behind them.'],
    parts: [{ is: 'marks', need: 5, marks: marks('pipe1', 'pipe2', 'pipe3', 'pipe4', 'pipe5', 'pipe6'), spoilt: { nest: 'This one is not a plug. It is a nest, made of the same clay, and five faces look at you out of it. You put your hand down. One of the plugs you had out has rolled back in. Begin again.' } }],
    end: 'The cliff draws a breath. A swift comes out of the one that you left alone, looks at the other five, and goes back in.',
  },
  {
    id: `${ORGAN}.chord`, title: 'Play the cliff', land: L, gives: { insight: 'wind' }, when: { sky: ['dust'], done: [`${ORGAN}.plugs`] },
    asks: ['In a wind it plays by itself, and it plays badly: one long pipe drowns the rest. There are flat stones lying about at the foot which fit the mouths very well. Whoever left them here had tried it all ways and scratched the answer underneath: “Quiet the Ox. Then the Goose, or she will take over. Let the Ox back in when the small ones have begun.”'],
    parts: [{ is: 'solve', says: 'The flat stones are heavy, and the wind will not hold off for you. Where do you begin?', right: ['shutOx', 'shutGoose', 'openSmall', 'openOx'], wrong: 'All forty pipes say the same rude thing together. It takes some time to die down. Begin again.', turns: [
      { id: 'openSmall', label: 'Open the small pipes' }, { id: 'shutGoose', label: 'Stop the goose' }, { id: 'openOx', label: 'Open the ox' }, { id: 'shutOx', label: 'Stop the ox' }, { id: 'openGoose', label: 'Open the goose' },
    ] }],
    end: 'It is a chord, and it goes on. The ground is humming it too. You can feel it through your boots.',
  },
  {
    id: `${ORGAN}.swifts`, title: 'A tune that opens nothing', land: L, keep: 'half of an old tune', use: { is: 'show', to: 'emberWastes:leeward.luoluo', says: 'You hum it for him, as far as it goes, and stop. Luoluo looks at you with his mouth open. Then he hums the other half. It comes out quite easily, as though it had been waiting behind his teeth. “That is Grandmother’s,” he says. “Where did you get the front?”' }, when: { sky: ['dust'], hours: [16, 20], done: [`${ORGAN}.chord`] },
    asks: ['Below the last pipe there are nine scratches in the rock: long, short, short, long, short, short, long, long, short. You have looked for a door. Everybody has. There are the marks of picks.'],
    parts: [{ is: 'solve', says: 'Long, short, short. Long, short, short. Long, long, short.', right: ['long', 'short', 'short', 'long', 'short', 'short', 'long', 'long', 'short'], wrong: 'A pipe coughs. You have lost your place. From the beginning.', turns: [{ id: 'short', label: 'Short' }, { id: 'long', label: 'Long' }] }],
    end: 'No door opens. Out of every pipe in the cliff come the swifts, all of them, thousands, straight up, and they turn over once in the last of the sun so that the whole flock goes from black to gold. Then they come home to bed. That is what it is for.',
  },

  // ---- The Honest Thieves
  {
    id: `${THIEVES}.court`, title: 'You are being robbed', land: L, sub: 'Three men and a stool', when: { hours: [6, 22] },
    asks: ['“Good day,” says a man with a scarf over his face. “This is a robbery. Would you step this way? We have to find out first whether you are rich.” There is a stool for you to sit on, and somebody has dusted it.'],
    parts: [{ is: 'choose', says: 'The court sits at a flat rock. The elder sister asks the questions, and the cook has been appointed to speak for you. “What do you say to the charge of having money?”', options: [
      { id: 'yes', label: '“I have some”', says: 'There is confusion. Nobody has ever said that. They look it up. In the end you are fined one button, and given a receipt, and the cook shakes your hand as if he had won.' },
      { id: 'no', label: '“I have none”', says: 'The younger sister shakes your purse beside her ear. “It is lying,” she says, “but not very much.” She ties it up for you again with a much better knot. You must not walk about like that, they say. There are robbers.' },
      { id: 'who', label: '“Who wants to know?”', says: '“That is what I asked!” says one of the scarves. “On my first day!” He was robbed here himself and has not yet gone home. He moves up to make room for you on the bench.' },
    ] }],
    end: '“Court is closed,” says the elder sister. “There is soup.”',
  },
  {
    id: `${THIEVES}.pots`, title: 'Soup for three doors', land: L, sub: 'The cook', again: true, pay: { itemId: 'steamed_spirit_rice' }, when: { hours: [20, 3], done: [`${THIEVES}.court`] },
    asks: ['Three pots, for three back doors in Saltgate. You set them down, you go away, and you do not knock. “If you knock, they have to thank you,” says the cook, “and then they have to know who you are, and then it is a debt.”'],
    parts: [{ is: 'marks', holding: 'pot', marks: [
      at('blue', 'The blue door. The last pot is on the step, scrubbed, with three eggs in it.'),
      at('low', 'The low door. Through the crack somebody can be heard telling children that they are not hungry, they are only awake.'),
      at('green', 'The green door. A dog looks at you. It knows perfectly well what this is, and thumps its tail once.'),
    ], spoilt: { knocked: 'The lid slipped, and a lamp goes on. You are three streets away before you stop. Fetch another pot, and begin again.' } }],
    end: 'You come back with one clean pot and three eggs. The cook looks at the eggs for a while. “They can’t spare those,” he says, and puts them in tomorrow’s.',
    later: { asks: ['The three pots are standing ready by the fire, with their lids tied on. “Same doors,” says the cook. “And nobody has seen you. I asked.”'], ends: [
      'One clean pot and three eggs. The cook has stopped saying anything. He holds out his hand for them, and they go into tomorrow’s.',
      'There is a fourth thing in the clean pot, under the eggs: a child’s drawing of a pot, with legs.',
      'The cook wants to know whether the lid of the green one fitted. It did. He made it himself, out of a shield.',
    ] },
  },
  {
    id: `${THIEVES}.raid`, title: 'The rich one', land: L, sub: 'Both sisters', keep: { join: 'your share, in a knotted cloth', warn: 'a bow from a caravan master who did not know why', feed: 'a wooden spoon with three notches' }, use: {
      join: { is: 'show', to: `${L}:bittersweetVale.mao`, says: 'She opens the cloth and puts her nose in. “Seed corn,” says Auntie Mao. “That is out of somebody’s spring.” She does not ask how you came by it. She looks at you as if she were deciding on a drawer. Then she ties it up again, with a better knot, and writes on it where it had been going. “There is a cart on market day,” she says.' },
      warn: { is: 'show', to: `${L}:ironAbacusHall.sheng`, says: 'You make her the bow just as he made it, low, with his hat off, to a hill with nobody on it. Captain Sheng knows it at once. “Walks, and puts a boy up in his seat,” she says. “I have escorted him. He never knows why a thing has gone well. So he thanks all of it, to be on the safe side.” She bows back to you, for the hill.' },
      feed: { is: 'shelf', line: 'A wooden spoon with three notches in the handle, very neat and very deep. She cut one each time somebody asked her whether the soup was ready. Nobody asked a fourth time.' },
    }, when: { hours: [5, 19], done: [`${THIEVES}.pots`] },
    asks: ['A page out of Red Ledger’s book says that the next caravan is rich. The sisters have it between them on the rock. “He is a liar about everything except money,” says the elder. The younger is sharpening something. “Go and look,” she says. “You have an honest face. It is wasted on you.”'],
    parts: [
      { is: 'marks', says: 'Lie on the ledge and look them over as they pass.', marks: [
        at('wheels', 'The wheels cut deep. Whatever it is, there is a great deal of it.'),
        at('guards', 'Four guards, and only one pair of gloves between them. They pass it along as they go.'),
        at('master', 'The caravan master is walking. He has put a boy with a bad foot up in his seat.'),
        at('cloth', 'The wind lifts a corner of the cloth. Seed corn. A whole valley’s, by the look of it, going south for the planting.'),
      ] },
      { is: 'choose', says: 'You can hear the younger sister getting ready. What do you do?', options: [
        { id: 'join', label: 'Go down with them', says: 'It is all over in no time. The elder sister stands and looks at the seed. Then she counts out half of it, carefully, and gives that back. Nobody eats much that evening. The younger one says that nobody was hurt, and says it again.' },
        { id: 'warn', label: 'Start a stone rolling', says: 'It is a small stone, but it goes a long way. The master looks up and takes the lower road. “Clumsy,” says the elder sister to you, loudly. She has never sounded so pleased with anyone.' },
        { id: 'feed', label: 'Tell the sisters that it is seed corn', says: 'They argue about it until the last wagon is out of sight. Then the younger one puts her knife away. “Well, somebody has to make the soup,” she says. It is the only time you ever see her hold the spoon.' },
      ] },
    ],
  },

  // ---- The Dry Aqueduct
  {
    id: `${DRY}.lamp`, title: 'Into the tunnel', land: L, sub: 'Rivet, who is eight',
    asks: ['“I have been as far as the bats,” says Rivet. “Father says that if I go past the bats he will know. I do not see how.” He has a lamp ready. It is for you. He will stay here and hold the rope.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'lamp', marks: [
      at('rope', 'Down the rope and into the settling tank. The tinkers’ beds are here, and their washing, and a stove with a kettle on.'),
      at('bats', 'The bats. If you hold the lamp low, they only look at you.'),
      at('first', 'The first break. A tree has come in through the roof to see what there was.'),
      at('second', 'The second break. Half of the wall has come down across the channel.'),
      at('room', 'A door, and behind it a dry room with a table and a hook for a coat. A board hangs on the wall. “If the third break is mended, open slowly. It has been a long time and it will be in a hurry.”'),
    ], spoilt: { dark: 'The lamp goes out. About four hundred bats remember something that they have to do outside, and they take you with them.' } }],
    end: '“Did you go past the bats?” says Rivet. You say that you did. “He is going to know,” says Rivet, deeply happy.',
  },
  {
    id: `${DRY}.breaks`, title: 'Three breaks', land: L, sub: 'Pu, tinker', when: { done: [`${DRY}.lamp`] },
    asks: ['Pu has a trowel, and an opinion. “Any fool can stop water with a wall,” he says. “A channel is a wall that has agreed to let it by.” Stone at the bottom, clay between, and then you go away and let it dry, which is the difficult part.'],
    parts: [
      { is: 'marks', says: 'The first break. The tree may keep its branch, but the root has to go.', holding: 'stone', marks: marks('root', 'stone1', 'stone2', 'clay1') },
      { is: 'marks', nextDay: true, says: 'The second. Stand the wall up again, from the bottom stone.', inOrder: true, holding: 'stone', marks: marks('bottom', 'middle', 'top', 'clay2') },
      { is: 'marks', nextDay: true, says: 'The third is in the arches, where there is a view and nothing to hold on to.', holding: 'clay', marks: marks('arch1', 'arch2', 'arch3'), spoilt: { fell: 'It is not far down. It is only far enough to give you time to think about it. Climb up and begin the arches again.' } },
    ],
    end: 'You all three stand and look at it. “Well,” says Pu’s wife, “now it wants only water.” Then she looks round, at the settling tank, and the beds, and the washing.',
  },
  {
    id: `${DRY}.water`, title: 'Open it slowly', land: L, sub: 'Pu’s wife, A-Lan', keep: 'a copper cup with a rivet in it', use: { is: 'map', place: 'venomJungle:verdigrisCut', name: 'Verdigris Cut' }, when: { done: [`${DRY}.breaks`] },
    asks: ['“If you open that,” says A-Lan, “it goes through my kitchen.” Nobody had said it aloud until now. She is not angry. She has moved house eleven times, and was just beginning to like it here.'],
    parts: [
      { is: 'marks', says: 'There is a dry room behind the second break, with a door, and a hook for a coat.', holding: 'bundle', marks: marks('beds', 'stove', 'washing', 'kettle') },
      { is: 'marks', nextDay: true, says: 'Now the sluice. A little, and wait. A little more.', inOrder: true, marks: [{ id: 'turn1' }, { id: 'turn2', after: 20 }, { id: 'turn3', after: 20 }], spoilt: { hurried: 'It comes down the tunnel like a caravan with no driver. Pu gets the board across just in time. Shut it, and do it again, slowly.' } },
      { is: 'marks', nextDay: true, says: 'Go into the city, and look at the fountain.', marks: [at('fountain', 'It is not much of a fountain. It coughs, and spits out some red mud and a frog, and then it runs. A woman puts down two empty buckets and stands with her hand in it.')] },
      { is: 'choose', says: '“Who did that?” somebody asks. They are all looking about for an official.', options: [
        { id: 'tinkers', label: 'Tell them about the tinkers', says: 'By the evening there is a line of people at the tank with pots to be mended. A-Lan has put up a shelf. “Twelve places,” she says, “and never a shelf.”' },
        { id: 'nobody', label: 'Say that you have no idea', says: 'Within a week it is known for certain that it was a dragon, a clerk’s mistake, and the late emperor. Rivet has heard all three, and has gone nearly purple with not saying anything.' },
        { id: 'old', label: 'Tell them it has always been theirs', says: 'They think about that. An old man says that his grandfather used to talk about a fountain, and everybody was very patient with him. He goes home to say sorry to a picture.' },
      ] },
    ],
  },

  // ---- Temple of Undelivered Letters
  {
    id: `${LETTERS}.address`, title: 'The rain has had the address', land: L, sub: 'Old Cha, who was a courier', pay: { stones: 6 }, again: true, when: { hours: [6, 20] },
    asks: ['Every evening the caravans leave a sack of what they could not deliver. Old Cha takes out one letter and lays it in front of you. The ink on the outside has run. “I may not open it,” he says, “and I do not need to. Where was it going?”'],
    parts: [{ is: 'guess', says: 'Where was it going?', tries: 2, wrong: 'He weighs it in his hand, and shakes his head. “It would not be at home there,” he says.', among: [
      { id: 'saltgate', label: 'Saltgate', tell: 'The paper is as stiff as a board, and when you touch it to your tongue you are thirsty.' },
      { id: 'mapleford', label: 'Mapleford', tell: 'It was sealed with syrup by somebody who had run out of wax. The ants have been at it, but politely, round the edge.' },
      { id: 'ochreWells', label: 'Ochre Wells', tell: 'It is written on the back of a bill for water. The bill has been paid twice.' },
      { id: 'kilnrow', label: 'Kilnrow', tell: 'One corner has been singed and pinched out. Somebody there reads his letters by the light of his work.' },
      { id: 'cinnabar', label: 'Cinnabar Cut', tell: 'There is a thumb on it, in red, and the red has not faded at all, though the ink has.' },
    ] }],
    end: 'It goes into the pigeonhole for tomorrow’s cart. “Forty years I carried them,” says Old Cha. “Do you know what is in them? The weather. They nearly all begin with the weather.”',
    later: { asks: ['The sack has come in. Old Cha has picked one out for you already, and is holding it by the edges. The ink has run on this one too.'], ends: [
      'It goes into the pigeonhole for tomorrow’s cart. “Heavy,” says Old Cha. “There is a lock of hair in that one. I hope it is wanted.”',
      '“I went down that road with a fever once,” says Old Cha, putting it in its hole. “I delivered everything to the same house. They were very good about it.”',
      'He puts it with the others and squares the edges with his thumbs. Eleven for tomorrow. He looks pleased, and says that his back hurts.',
    ] },
  },
  {
    id: `${LETTERS}.late`, title: 'Thirty-one years late', land: L, sub: 'Brother Shouxin', keep: 'a dried fig, in paper', use: { is: 'opens', at: `${L}:templeOfUndeliveredLetters.hall`, says: 'You find the pigeonhole where the letter ought to have been all that time. It has a number, and nothing in it. You put the fig there, in its paper. When one thinks of it, that is thirty-one years late as well, and it has kept.' }, when: { hours: [6, 18] },
    asks: ['It fell behind the shelf before Brother Shouxin was born. The name on it is quite clear, and so is the village. Nobody has ever asked the temple for it. “That may be because nobody knew that it was coming,” he says. “Or because they did.”'],
    parts: [
      { is: 'marks', says: 'Take it to Ochre Wells, to the house with the fig tree.', inOrder: true, holding: 'letter', marks: [{ id: 'hall' }, at('fig', 'The woman who opens is about fifty. She reads it on the step. Then she goes inside, and through the door you hear her read it again, aloud, and somebody very old laughing. She comes back and asks you to call tomorrow. There will be an answer.')] },
      { is: 'marks', nextDay: true, says: 'There is an answer. Fetch it from the house with the fig tree, and bring it to the temple.', inOrder: true, holding: 'letter', marks: [at('answer', '“He asked my mother whether he might come on the tenth,” she says. “She says yes. She says to tell him that she would have said it then.”'), { id: 'back' }] },
    ],
    end: 'Old Cha holds the name up to the window. “He lives in Mapleford,” he says. “He has a very bad temper and more grandchildren than he can shout at.” He puts his boots on. He has not worn them for four years. He says that he will take this one himself.',
  },
  {
    id: `${LETTERS}.sealed`, title: 'One that should not arrive', land: L, sub: 'Brother Quting', when: { hours: [18, 24], done: [`${LETTERS}.late`] },
    asks: ['The top row of pigeonholes has a curtain in front of it. “Every few years,” says Brother Quting, “somebody comes back, on foot, from very far off, and begs us to have lost it.” He gives you a letter and a lamp. The man who wrote this one came last night. He had walked for three weeks. He was too late: the law of the temple says that a letter belongs to the one whose name is on it.'],
    parts: [{ is: 'choose', says: 'The brothers may not decide it. A guest may. What becomes of the letter?', options: [
      { id: 'deliver', label: 'It goes to the name on it', says: 'It goes with the morning cart. The man is told. He sits for a time on the step. Then he sets off after the cart, not to stop it, he says. He thinks that he ought to be there.' },
      { id: 'lose', label: 'It falls behind the shelf', says: 'It makes hardly any noise. “How careless of us,” says Brother Quting. “That will be another thirty-one years.” He does not look unhappy.' },
      { id: 'return', label: 'It goes back to the man who wrote it', says: 'He opens it and reads it through as if it had been sent to him. When he has finished he asks whether he might borrow a brush.' },
    ] }],
    end: 'The curtain is drawn again. It does not hang flat. There are more letters behind it than there are pigeonholes.',
  },

  // ---- The Map Mender's Roof
  {
    id: `${ROOF}.pieces`, title: 'Four pieces of somewhere', land: L, sub: 'Tu Yiyi',
    asks: ['Four scraps of one map are lying on her table, face up, and she has put her tea on the fifth. “They were torn, not cut,” she says, “so they want to go back. A road does not stop at an edge, and neither does a river. Begin at the top left, where the maker signed.”', 'The signed one has a road leaving by its right side. One has a road on its left and a river going out at the bottom. One has a river coming in at the top and a bridge at its left. The last has half of a bridge at its right, and nothing else but trees.'],
    parts: [{ is: 'solve', says: 'She has folded her arms. Which goes down first, and what joins on to it?', right: ['signed', 'road', 'river', 'trees'], wrong: 'You have made a river run uphill. “That is how they do it in the capital,” says Tu Yiyi, and takes the pieces apart again.', turns: [{ id: 'river', label: 'River above, bridge to the left' }, { id: 'trees', label: 'Trees, and half a bridge' }, { id: 'signed', label: 'The one with the name on it' }, { id: 'road', label: 'Road to the left, river below' }] }],
    end: 'She lifts her cup. The fifth piece has a ring on it, a brown one, just where a village ought to be. She looks at it critically. “It is about the right size,” she says.',
  },
  {
    id: `${ROOF}.hill`, title: 'A hill she does not believe', land: L, sub: 'Tu Yiyi', when: { hours: [6, 18], done: [`${ROOF}.pieces`] },
    asks: ['Every map in the land gives the hill to the west as three hundred paces high. They have all copied it from the first one, and that was paid for by the man who owned the hill. “I was asked to leave Kunlun over four paces,” she says. “Go up it and count. Do not round.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('foot', 'You begin at the thorn bush. It is written on your hand, so that there can be no argument.'),
      at('shoulder', 'A hundred and ten. There is a stone seat, put there by somebody who had been told three hundred and believed it.'),
      at('top', 'A hundred and ninety-seven. On the top there is a cairn as tall as you are, very neatly made. The owner had tried to help.'),
    ], spoilt: { lost: 'You have lost count. It was a hundred and something. She would ask you which something. Go back to the thorn bush.' } }],
    end: '“A hundred and ninety-seven,” says Tu Yiyi, and shuts her eyes, like somebody who has been scratched just where it itched. “With the cairn, or without?”',
  },
  {
    id: `${ROOF}.roof`, title: 'Put it right', land: L, sub: 'Tu Yiyi', keep: { true: 'a tracing of your own line on the map', seat: 'a tracing of a stone seat, off the map', blank: 'a blank tile, signed' }, use: {
      true: { is: 'show', to: `${L}:compassThatWillNotSettle.pang`, says: '“A hundred and ninety-seven,” reads Pang Ziqi, “and then there is a name.” He looks up. “You put your NAME to it? To a number? But what if you are wrong?” You say that then they will know whom to be angry with. He has gone rather pale. “In all my papers,” he says, “I have only ever put ‘it is thought’.”' },
      seat: { is: 'show', to: `${L}:fordkeepersRest.porter`, says: 'Bao San puts down what he is carrying, all of it, which he does not do for many people. “A seat,” he says. “On the map.” He lays one broad finger on it, and leaves it there. “Everybody’s map tells you how far it is,” he says. “I have never had one in my hand that said a word about that.”' },
      blank: { is: 'map', place: 'thousandIsles:isleWithNoName', name: 'The Isle with No Name' },
    }, when: { hours: [7, 18], done: [`${ROOF}.hill`] },
    asks: ['The whole roof is the world, one tile to the day’s walk, and she keeps it by hand. The brush is long, and the ladder is short. You measured the hill, so it is your line. There is a little room beside it.'],
    parts: [
      { is: 'marks', says: 'Up the ladder, along the ridge, and mind the sea.', inOrder: true, holding: 'brush', marks: marks('ladder', 'ridge', 'tile'), spoilt: { fell: 'You have come down by way of the southern lands, and taken two of them with you. She hands you up the tiles. Begin again at the ladder.' } },
      { is: 'choose', says: 'A hundred and ninety-seven. What do you put beside the number?', options: [
        { id: 'true', label: 'Your name', says: '“Good,” she says. “Then they will know whom to be angry with.”' },
        { id: 'seat', label: 'The stone seat', says: 'She looks up at it from the garden. “Nobody ever puts in where you can sit down,” she says. “It is the only thing that anybody wants to know.”' },
        { id: 'blank', label: 'Nothing', says: 'She has a tile like that herself, far out in the east, at the end of everything. She has never told a soul whether she has not been there, or has.' },
      ] },
    ],
  },

  // ---- Tomb of the Toll Saint
  {
    id: `${TOLL}.doors`, title: 'Four tolls', land: L, gives: { insight: 'karma' }, keep: 'a coin that always comes back', use: { is: 'shelf', line: 'There is a small dish on the shelf, for one coin. The dish is empty. Look in your sleeve.' }, when: { realm: 1 },
    asks: ['A gate stands in a field, with no wall on either side of it. You could walk round. The grass there is quite long. Nobody has. Beyond it are a mound and a door, and over the door is written: “What you would miss.”'],
    parts: [
      { is: 'give', says: 'The first door has a slot in it, worn bright. It wants something that was dug out of the ground, and that you had meant to keep.', gives: [[{ itemId: 'copper_ore', qty: 3 }], [{ itemId: 'iron_ore', qty: 2 }], [{ itemId: 'spirit_stone_shard', qty: 1 }]] },
      { is: 'choose', says: 'The second door asks for a name. You will still have it afterwards. It will only be lighter. Three clay saints sit along the wall with their hands out, and they lean forward a little to hear.', options: [
        { id: 'taught', label: 'Somebody who taught you', says: 'You say it. It is a long time since you said it aloud. The door knows it, or someone very like them.' },
        { id: 'lost', label: 'Somebody you have not written to', says: 'You say it, and then you have to stand for a moment. The door waits. It has the manners of an innkeeper.' },
        { id: 'own', label: 'The name you had as a child', says: 'You say it, and feel foolish, and rather small. The door opens at about that height.' },
      ] },
      { is: 'marks', says: 'The third door asks for an hour. There is a bench. There is nothing whatever to look at.', inOrder: true, marks: [{ id: 'bench' }, { id: 'hour', after: 90 }], spoilt: { left: 'You had something better to do, so it was not worth much, and the door says so by staying shut. Sit down again.' } },
      { is: 'choose', says: 'The fourth door asks for a grudge. One of the clay saints has got up, very quietly, and is standing behind you to see whether you lie.', options: [
        { id: 'give', label: 'Hand it over', says: 'It is lighter than you had thought. You keep feeling for it, all the way down the passage, like a tooth.' },
        { id: 'keep', label: '“I should miss it too much”', says: 'There is a pause. That is not one of the answers. Then the clay saint sits down again and folds its hands, and the door opens: it had asked for something you would miss, and you had told it the truth.' },
        { id: 'none', label: '“I have none”', says: 'The clay saint puts a hand on your shoulder. It weighs as much as a wall. You think again. “There was a man with a cart,” you say. The hand is taken away.' },
      ] },
      { is: 'marks', says: 'The last room.', marks: marks('empty') },
    ],
    end: 'There is no coffin in it and no saint. The floor has been swept this morning. In the middle lies one small coin. You leave it there. At the gate you find it in your sleeve, so you take it back, and at the gate you find it in your sleeve.',
  },
  {
    id: `${TOLL}.sweep`, title: 'Who sweeps the last room', land: L, when: { hours: [4, 7], done: [`${TOLL}.doors`] },
    asks: ['The floor was swept on the morning you were there. There is only one way in. Come before it is light, stand behind the gate, and do not look clever.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [{ id: 'gate' }, { id: 'seen', after: 40, says: 'A carter comes over the field with a broom. He pays at each door as you would pay for bread, and sweeps.' }], spoilt: { left: 'You walked about to keep warm. Somebody with a broom looked at you from the edge of the field, and went away again.' } },
      { is: 'choose', says: '“He gave my grandfather two coins once,” says the carter. “We have been trying to pay it back. There was a whole family of us for it, and then there was me.” His back is bad. He looks at you, and at the broom.', options: [
        { id: 'take', label: 'Take the broom, for a morning', says: '“Only on the ninth of the month,” he says. “The other days are mine.” He walks home across the field like a man of thirty.' },
        { id: 'paid', label: 'Tell him it must be paid by now', says: '“Oh, long ago,” he says. “I worked it out. It was the spring that my father died.” He goes on standing there with his broom. “You get to like a place,” he says.' },
        { id: 'coin', label: 'Give him the coin that always comes back', says: 'He takes it, and thanks you, and puts it in his boot. You find it in yours by noon. The two of you have gone on giving it to each other ever since.' },
      ] },
    ],
  },

  // ---- Dustwheel Circle
  {
    id: `${WHEEL}.turn`, title: 'The turn by the water rail', land: L, sub: 'Xiao Lu, groom', when: { hours: [6, 19] },
    asks: ['“Everybody can go straight,” says Xiao Lu. “You win at the bend, or you go through the noodle stand.” He draws it in the dust with his toe. Look for the post you want to come out at. Let your weight go to the inside. Then, and not before, shorten your step. Lengthen it when you see the straight.'],
    parts: [{ is: 'solve', says: '“Now you,” says Xiao Lu. “From the rail. With your feet, and not with your mouth.”', right: ['look', 'lean', 'shorten', 'lengthen'], wrong: 'You go through the noodle stand. The woman who keeps it lifts her pot without turning round, as she has done for years, and puts it down again behind you.', turns: [{ id: 'lengthen', label: 'Lengthen your step' }, { id: 'shorten', label: 'Shorten your step' }, { id: 'look', label: 'Look for the far post' }, { id: 'lean', label: 'Lean to the inside' }] }],
    end: 'You come out on the inside of a boy on a donkey. He says that it was not a race. Then he says that you should do it again.',
  },
  {
    id: `${WHEEL}.foot`, title: 'Once round, on foot', land: L, sub: 'Race days', again: true, when: { every: { days: 3, on: 1 }, hours: [9, 18] },
    asks: ['Between the horses there is a race for people. It is open to all, and is taken very seriously by a baker, two sisters and a man of seventy in red shoes, who has been second for thirty years.'],
    parts: [{ is: 'marks', inOrder: true, within: 80, marks: marks('line', 'bend1', 'rail', 'bend2', 'stand', 'line2') }],
    end: 'You are in front of the red shoes by the length of your nose. He is beaming. “Second!” he shouts to the crowd, both arms in the air, and the crowd goes wild.',
    later: { asks: ['They are lining up again, the baker, the two sisters and the red shoes. He shows you the soles. He has had them mended for today.'], ends: [
      'You are in front of the red shoes by a hand. “Second!” he tells you, and shakes yours as if you had done it for him.',
      'The two sisters go by you on the straight, holding hands. The baker says that they always do, and that there is no rule.',
      'The baker falls over the line, and lies there, and asks what the time is. He has loaves in.',
      'A dog has joined in at the second bend, and wins. The red shoes are third. He sits down on the rail and looks at them. “New laces,” he says.',
    ] },
  },
  {
    id: `${WHEEL}.mare`, title: 'The mare who does not mind', land: L, sub: 'Feng Hong, rider', again: true, keep: 'what is left of a green ribbon, for coming in', use: { is: 'show', to: 'southernWilds:tentsOfLongGrass.eji', says: 'Granny Eji looks at the tooth marks first. “What is her name?” she asks. You say that it is Tomorrow, and that she came in fourth. Granny Eji nods slowly. “We had one like that,” she says. “She was called Never Mind. You cannot make them do anything. They have to think that it is somebody’s birthday.”' }, when: { every: { days: 3, on: 1 }, hours: [9, 18], done: [`${WHEEL}.turn`] },
    asks: ['Feng Hong has a cracked rib and a mare without a rider. “Her name is Tomorrow,” she says. “She has never won, and I would not mention it. She likes the outside, where she can see people. The more you ask of her, the slower she goes. So do not ask.”'],
    parts: [{ is: 'marks', inOrder: true, within: 60, marks: marks('gate', 'outside1', 'outside2', 'outside3', 'finish'), spoilt: { whipped: 'She stops, turns her head all the way round, and looks at you with one eye. The rest of the field goes by. Begin again, and beg her pardon.' } }],
    end: 'She comes in fourth, with her ears up, looking into every face along the rail as if she were hoping to meet somebody. “Fourth!” says Feng Hong. She has to sit down.',
    later: { asks: ['Feng Hong’s rib is still not right, she says, and holds it when she remembers. Tomorrow has seen you, and is leaning on the gate. “The outside,” says Feng Hong. “And do not ask her for anything.”'], ends: [
      'Sixth, out of seven. There was a child with a kite at the bend, and she went back to see it again.',
      'Third! Feng Hong shouts it at people who were there and saw it. Tomorrow has somebody’s hat in her teeth.',
      'Fifth, with her ears up. On the way back she stops at the noodle stand, where they know her.',
      'Fourth again. She will not be led away until everybody along the rail has had a turn at her nose.',
    ] },
  },

  // ---- Widow Gourd's Melon Field
  {
    id: `${GOURD}.knock`, title: 'Knock and listen', land: L, sub: 'Widow Gourd, who is not a widow', pay: { stones: 5 }, again: true, when: { hours: [6, 18] },
    asks: ['“You do not look at a melon,” she says. “It has been lying in a field dressing up for you. You knock, and you listen to who answers. One of these goes to market. If you choose wrong, we have to eat it, and I am sick of melon.”'],
    parts: [{ is: 'guess', says: 'Which one is ripe today?', tries: 1, wrong: 'She cuts it. It is as white as a turnip. She gives you a spoon. She sits there until you have finished it.', among: [
      { id: 'ditch', label: 'The one by the ditch', tell: 'You knock. It sounds like somebody at the door of a house where everybody has gone to bed.' },
      { id: 'scarecrow', label: 'The one under the scarecrow', tell: 'You knock, and there is a sound like a drum in the next village. Nothing else in the row will answer you at all.' },
      { id: 'striped', label: 'The striped one', tell: 'You press your ear to it before you knock. There is a small sound already, like a seam giving.' },
      { id: 'hidden', label: 'The one under the leaves', tell: 'Its stalk has let go by itself. Nobody would know, for it has not moved an inch.' },
    ] }],
    end: 'She cracks it on her knee, and the smell comes up red and cold. She has forgotten that it was for the market. You are given the middle.',
    later: { asks: ['“Another market day,” says Widow Gourd. “And one of them is ready, and it is not telling. Knock.”'], ends: [
      'This one does go to market. She has put it in the barrow, and a blanket round it.',
      'The knife has only touched it, and it splits all the way down by itself. “Late by an hour,” she says, and gives you the big half.',
      'She knocks after you, on the same melon, with her head on one side. She does not say that you were right. She goes for the barrow.',
    ] },
  },
  {
    id: `${GOURD}.guard`, title: 'A night in the hut on legs', land: L, sub: 'Widow Gourd', when: { hours: [19, 23] },
    asks: ['There are boys from Mapleford, and there are jackals. “And there is one that is polite,” she says, “and I do not like that at all. Shout at the boys. For the jackals there is a pan. For the other I have no advice.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'pan', marks: [
      { id: 'hut' },
      { id: 'boys', hours: [20, 1], after: 15, says: 'Four boys, one melon, and a wall that is higher from this side. You shout. They put it down, and one of them says “good evening” from sheer fright.' },
      { id: 'jackals', hours: [21, 3], after: 15, says: 'Two jackals sit down at the edge of the lamplight to listen to the pan. They seem to think that it is a performance.' },
      { id: 'polite', hours: [23, 5], after: 20, says: 'An elderly man takes off his hat at the gate, and buys a melon, for too much. He steps over the third rung of your ladder without looking. It is the loose one.' },
    ], spoilt: { left: 'You went to look for the noise. While you were gone the noise came here. Climb up and begin the night again.' } }],
    end: 'At every corner of the field he turns round to look at the house. There is a light in it. There always is, on account, she says, of the damp.',
  },
  {
    id: `${GOURD}.tell`, title: 'Who the polite one was', land: L, sub: 'Widow Gourd', keep: 'eleven melon seeds in a twist of paper', use: { is: 'show', to: `${L}:fordkeepersRest.yin`, says: 'Mrs Yin counts them out on her palm. “Melons,” she says. “But those take until the autumn.” You say that they do. She looks at the carts, and at a strip of bare ground by the wall, where the sun is. “It would only be so as not to waste them,” says Mrs Yin.' }, when: { hours: [5, 19], done: [`${GOURD}.guard`] },
    asks: ['“Well?” says Widow Gourd. She has her back to you, and is washing one cup. “Did he come? The polite one?” Everyone on this road calls her a widow. Her husband went away eleven years ago over something that was said about a ladder.'],
    parts: [{ is: 'choose', says: 'The cup is quite clean by now.', options: [
      { id: 'tell', label: 'Tell her about the third rung', says: 'She goes on washing. “He paid too much, I suppose,” she says. “He never could buy a melon.” That evening there are two cups on the sill, and somebody has mended the ladder and taken all the nails out again.' },
      { id: 'thief', label: 'Say that it was only a traveller', says: '“Yes,” she says. “I thought it would be.” She puts out the lamp at noon to trim it, and lights it again, and there is not a thing wrong with the wick.' },
      { id: 'him', label: 'Say nothing, and go and find him', says: 'He is under the bridge, with a spoon. “What does she say of me?” he asks. You tell him: that she is not a widow. She says it to everybody, all day long. He puts his hat on, and takes it off, and puts it on.' },
    ] }],
  },

  // ---- The Dust Devils' Parliament
  {
    id: `${DEVILS}.middle`, title: 'Walk in at their pace', land: L, gives: { insight: 'wind' }, again: true, when: { hours: [11.5, 13], sky: ['clear'] },
    asks: ['At noon the twelve of them come over the clay from all sides, lean together, and begin to go round. There is an empty place in the middle. They will let you through if you walk as they walk. Too fast and you are a gust. Too slow and you are a thing.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'edge' }, { id: 'round1' }, { id: 'round2' }, { id: 'round3' }, { id: 'middle', after: 20 }], spoilt: { fast: 'You pushed in. The nearest one picks you up, not roughly, and sets you down outside, in order of height.', slow: 'You stopped to look. They have gone round you, and taken your hat.' } }],
    end: 'It is quite silent. You can see straight up, as if from the bottom of a well, and the sky at the top is dark blue with one star in it, at noon. You could not say how long. Then they bow, or lean, and there is only the clay.',
    later: { asks: ['The twelve of them come over the clay from all sides, as they do on every clear noon, and lean together. There is the empty place. Walk as they walk.'], ends: [
      'It is quite silent. High up a bird is going round as well, the other way. Then there is only the clay.',
      'There is the one star, at noon, a little further over than the last time. A feather comes down the whole height of it and lands on your sleeve.',
      'Two of them have changed places. The small one is next to you now, and leaves a neat ring of sand round your boots.',
    ] },
  },
  {
    id: `${DEVILS}.hat`, title: 'Whose hat', land: L, keep: 'a hat that has been further than you have', use: { is: 'shelf', line: 'A carrier’s hat, bleached nearly white. You hung it facing the wall. It faces the door. On windy evenings the brim lifts a little, like the ear of a dog who has heard his name.' }, when: { done: [`${DEVILS}.middle`] },
    asks: ['When they had gone there was a hat on the clay, exactly where you had been standing. It is not yours. Inside it says “Caravan Rest”, and a price.'],
    parts: [{ is: 'marks', holding: 'hat', inOrder: true, marks: [
      at('rest', 'At Caravan Rest they pass it round. “That is Bald Zhu’s,” says a carrier. “He lost it here three summers ago. He was not bald then.”'),
      at('zhu', 'There is a flower pressed in the band that grows no nearer than the sea. “It has had a better time than I have,” says Zhu, and sets it on your head. “I would only stay at home in it.”'),
    ] }, { is: 'choose', says: 'He leaves his hand on the brim. “Where was it lying?” he asks. All along the table they have stopped eating.', options: [
      { id: 'middle', label: '“In the middle, at noon”', says: 'Nobody laughs. Somebody puts a bowl in front of you without being asked. “Was it quiet in there?” says Zhu. You say that it was. “I only ever got as far as the edge,” he says.' },
      { id: 'road', label: '“Beside the road”', says: '“Ah,” says Zhu, and everybody begins to talk again at once, about axles. When you get up he sees you to the door. “You have white clay on your knees,” he says, so that only you can hear.' },
      { id: 'flower', label: 'Say nothing, and give him the flower', says: 'He holds it by the stalk, and does not ask again. He puts it in his cup, since there is no other water on the table. The next carrier who comes by tells you that it has opened.' },
    ] }],
    end: 'No carrier here goes out at noon. It is the heat, they say, and look at the pan.',
  },

  // ---- Fordkeeper's Rest
  {
    id: `${FORD}.poles`, title: 'Which pole is lying', land: L, sub: 'Zhai Wu, the fordkeeper', pay: { itemId: 'willow_perch' }, again: true, when: { hours: [5, 19] },
    asks: ['Five poles mark the way over, and the river moves the bottom about at night. “She does it for something to do,” says Zhai Wu. “One of them is standing at the edge of a hole this morning. I do not send a cart until I know which.”'],
    parts: [{ is: 'guess', says: 'Which pole has to be moved?', tries: 2, wrong: 'You wade out to it. The water comes up to your knee, as it should. Zhai Wu, on the bank, is studying the sky.', among: [
      { id: 'willow', label: 'The pole by the willow', tell: 'Past that one the ripples are all in a hurry, and then for the length of a cart there are none at all.' },
      { id: 'red', label: 'The red pole', tell: 'It is leaning upstream, and nothing in a river leans upstream by itself. The ground has gone from behind it.' },
      { id: 'heron', label: 'The one with the heron on it', tell: 'The heron is on the pole. On every other morning, it stands in the water beside it.' },
      { id: 'middle', label: 'The middle pole', tell: 'You throw in a stick, and it goes down past them all in a straight line, except there. It goes round twice, and under.' },
      { id: 'far', label: 'The far pole', tell: 'The water beyond it is a very beautiful green. The rest of the river is brown.' },
    ] }],
    end: 'You hold it, and he drives it in two paces further down. “That will do until tonight,” he says. He goes into the hut to make a stroke for it on the wall.',
    later: { asks: ['The river has been at the bottom again. The first cart is waiting on the bank. “One of them,” says Zhai Wu, and gives you the mallet to hold.'], ends: [
      'He drives it in two paces further down, and jumps on the spot to be sure. The cart goes over.',
      '“She will have that one out again by washing day,” says Zhai Wu. He sounds as if they were married.',
      'Brother Jing has watched it all from the step, a good way up. He says that he prayed for the pole.',
    ] },
  },
  {
    id: `${FORD}.over`, title: 'Everything they own', land: L, sub: 'Mrs Yin, from the south', when: { hours: [6, 19] },
    asks: ['They have come up from the Battlefield with a handcart: Mrs Yin, her sister, and a father who does not talk. The boat is small, and the river is up. “It will take all of you and two of those,” says Zhai Wu, looking at the cart. There are three of those: a loom, a stove and a door.'],
    parts: [
      { is: 'marks', says: 'Carry the small things down to the landing.', holding: 'bundle', marks: [
        at('quilts', 'Quilts, tied up with the good rope.'),
        at('hens', 'Two hens in a drawer.'),
        at('door', 'The door is oak, with a brass ring. There is no house to go with it. The father has walked beside it the whole way with one hand on it.'),
      ] },
      { is: 'choose', says: 'Mrs Yin looks at the three things, and then she looks at you. She has decided everything for two months. What stays behind?', options: [
        { id: 'loom', label: 'The loom', says: '“I can make a loom,” she says. She stands a moment with her hand flat on it, as one does with a horse. A month later the monk has learned to weave, not well.' },
        { id: 'stove', label: 'The stove', says: 'They will be cold for a while, and then somebody will lend them a fire. Zhai Wu puts it in the landing hut. From now on everyone who waits for the boat has somewhere to sit.' },
        { id: 'door', label: 'The door', says: 'The father hears this. He lifts it down off the cart by himself, and stands it against the temple wall. He knocks, and listens. Then he gets into the boat. “He made it for our mother,” says the sister.' },
      ] },
      { is: 'marks', says: 'Push off, and keep the pole on the upstream side.', inOrder: true, holding: 'pole', marks: marks('push', 'midstream', 'far') },
    ],
    end: 'On the other side they stand on the bank with it all round them. Mrs Yin asks which way it is. You ask to where. She thinks about that. It had always been enough to say: over the river.',
  },
  {
    id: `${FORD}.gauge`, title: 'High water at the temple', land: L, sub: 'Brother Jing', when: { hours: [6, 20], done: [`${FORD}.poles`] },
    asks: ['There are lines cut in the temple’s doorpost, each with a year: how high the river came. The top one is above your head. “It is wrong,” says Brother Jing. “I have to repaint it for the festival, and I do not want to repaint something that is wrong. But I am only here since the spring.”'],
    parts: [
      { is: 'marks', says: 'Look for what the river itself wrote down.', marks: [
        at('tree', 'In the old willow, much lower than that line, there is a rag of net, a spoon and half of an oar, all grown into the bark.'),
        at('wall', 'On the landing wall the moss stops in a straight line. It is at the height of your belt.'),
        at('post', 'You feel along the bottom of the doorpost with your fingers. It has been sawn off, very neatly. The door was moved here from another house. That house stood lower down.'),
      ] },
      { is: 'choose', says: '“So it never came up here at all,” says Brother Jing. “People pray to that line.” What does he paint?', options: [
        { id: 'true', label: 'The line where it belongs', says: 'He paints it at the height of a belt. The boat people come and look, and measure themselves against it, and are rather offended. They had been proud of having lived through the other.' },
        { id: 'leave', label: 'The line where it was', says: 'He paints it fresh, in red, over your head. “It did happen,” he says, “to the door.” He feels that covers it.' },
        { id: 'both', label: 'Both, with a word beside each', says: 'It says “the river” beside the low one. Beside the high one it says “how it felt”. Zhai Wu, who can read, comes in and takes off his hat.' },
      ] },
    ],
  },

  // ---- The Under-Arch Market
  {
    id: `${ARCH}.tracks`, title: 'Nobody has been here', land: L, sub: 'Ah Chang and Ah Duan, guards', pay: { stones: 7 }, again: true, when: { hours: [4, 7] },
    asks: ['There is no sign, no gate and no name, and forty carts a night. “It is the ruts,” says Ah Duan. “We sweep them out before it gets light, and then he walks home over it.” “I forget,” says Ah Chang.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'broom', marks: marks('bend', 'thorn', 'milestone', 'road'), spoilt: { trod: 'You have left a very clear line of footprints with a broom beside it. Ah Chang is glad that it was not him this time. Begin again, backwards.' } }],
    end: 'The dust lies as smooth as a sheet from the arch to the road. It is the only stretch in the whole of the land that looks like that. You decide not to mention it to them.',
    later: { asks: ['“It did look nice,” says Ah Duan, and hands you a broom. There have been forty carts since. Ah Chang holds up his boots, to show you that he is carrying them.'], ends: [
      'As smooth as a sheet, from the arch to the road. Then a hen walks over it. The three of you look at the hen.',
      'Ah Chang goes home the long way round, through the thorn. You can hear him the whole time.',
      'Somebody has dropped a turnip in the middle, and nobody can get to it now. It will have to have been there always.',
    ] },
  },
  {
    id: `${ARCH}.pill`, title: 'Five pills, one of them chalk', land: L, sub: 'Fu, who calls himself Honest', again: true, when: { hours: [18, 4] },
    asks: ['Fu sells five kinds of pill off one tray, and will tell you quite openly that a fifth of his goods is false. “I just do not say which fifth,” he says. “It keeps people awake.” If you point it out, he takes it off the tray for the night.'],
    parts: [{ is: 'guess', says: 'Which of them is false tonight?', tries: 1, wrong: '“That one is real,” says Fu. He eats it to show you. He has to go and lie down for a while: it was a strong one.', among: [
      { id: 'red', label: 'The red ones', tell: 'There is a moth on the tray. It walks over all of them, and at the red ones it lifts its feet.' },
      { id: 'white', label: 'The white ones', tell: 'You breathe on them. Each clouds over, as a good pill does. The white ones stay as they were.' },
      { id: 'gold', label: 'The gilded ones', tell: 'Fu’s own thumb is gold, up to the first joint.' },
      { id: 'black', label: 'The black ones', tell: 'You roll one along the table. It goes in a straight line. A real one has a heavy side, where it lay in the furnace.' },
      { id: 'green', label: 'The green ones', tell: 'A customer picks one up, and Fu looks him straight in the eye. He has not done that with anybody all evening.' },
    ] }],
    end: '“It is a pleasure to be caught by somebody who takes an interest,” says Fu. He puts them away, tenderly, in a box marked “false”.',
    later: { ends: [
      '“Again!” says Fu. He is as pleased as if he had sold it. It goes into the box marked “false”, which is nearly full.',
      'He takes it off the tray and looks at it sadly. “I thought that was rather a good one,” he says.',
      'A customer has been listening. He puts down the one that he was holding, and picks up another, and then he puts that down as well.',
    ] },
  },
  {
    id: `${ARCH}.customs`, title: 'The customs man', land: L, sub: 'Ah Chang and Ah Duan, guards', when: { hours: [20, 4], done: [`${ARCH}.tracks`] },
    asks: ['“You could take the lookout for an hour,” says Ah Chang. “If you see a man with a grey coat and a lantern, that is the customs. You whistle.” Ah Duan is setting up a chessboard. Neither looks very worried.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [{ id: 'arch' }, { id: 'lantern', after: 30, says: 'A man in a grey coat is coming up from the road, with a lantern. He is walking on the grass, so as not to spoil the sweeping.' }], spoilt: { left: 'You came down to see who was winning at chess. Neither of them is. Go up again.' } },
      { is: 'choose', says: 'He has seen you. He stops, and holds the lantern up so that you can see him better.', options: [
        { id: 'whistle', label: 'Whistle', says: 'Thirty stalls go dark at once. In the dark a voice says, “It is only me, I have come about the noodles.” One after another the lamps go on again. “They like to practise,” he tells you.' },
        { id: 'greet', label: 'Say good evening', says: '“Good evening,” he says. “I am not here. I have written it down, look: tonight I am at the river.” He shows you. He has a small neat hand. He has not been here every seventh night for six years.' },
        { id: 'ask', label: 'Ask him why he never reports it', says: 'He looks down at the lamps under the arch. “I reported the last one,” he says. “They built an office on it. I had to sit in it.”' },
      ] },
    ],
    end: 'He eats two bowls, standing up, and pays for them. He insists on a receipt. The noodle woman has had one printed, only for him. It has nothing on it at all.',
  },
];
