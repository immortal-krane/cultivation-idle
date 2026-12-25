// What there is to do in the settlements that already stand, in all sixteen lands. The owner said yes to them on 25 December 2026
// (docs/world-plan/HOW-TO-WRITE-A-PLACE.md; TWO-LANDS-PLAN.md, section 11). Who is there is spots/lands/towns.ts.
// Nothing is paid in Willowmere, whose places pay already what a day there may, and hardly anything elsewhere.
//
// One thread runs through eight of the towns: the storyteller of Cloudrest collects how other people tell his story (`tales`).
import type { Mark, Task } from '../types';

const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));

const A = 'azureFoothills', W = 'willowmere';
const CITY = `${A}:townCloudrest`, RIVER = `${A}:townRiverside`, TRADE = `${A}:townMerchant`, FARM = `${A}:townFarming`, HUNT = `${A}:townHunter`, MOUNT = `${A}:townMountain`, MINE = `${A}:townMining`;
const LAKE = `${W}:townWillowmere`, REED = `${W}:townReedLanding`, PADDY = `${W}:townPaddyford`, DYKE = `${W}:townDykeEnd`, MILL = `${W}:townMillrace`, GOOSE = `${W}:townGoosewater`;
/** The towns and villages of the other fourteen lands. */
const T = {
  dustCity: 'redDust:townRedDustCity', ochre: 'redDust:townOchreWells', maple: 'redDust:townMapleford', kiln: 'redDust:townKilnrow', cinna: 'redDust:townCinnabarCut', saltGate: 'redDust:townSaltgate', rest: 'redDust:townCaravanRest',
  reedmoor: 'blackwindMarsh:townReedmoor', rush: 'blackwindMarsh:townWickhamlet', cinFord: 'blackwindMarsh:townCinnabarFord', eelgrass: 'blackwindMarsh:townEelmarket',
  cinder: 'emberWastes:townCinderforge', slag: 'emberWastes:townSlagfoot', cool: 'emberWastes:townCoolingFord', hook: 'emberWastes:townEmberhook', saltash: 'emberWastes:townSaltash',
  frost: 'frostpeak:townFrostmarch', pinewatch: 'frostpeak:townPinewatch', coldforge: 'frostpeak:townColdforge', warmwater: 'frostpeak:townWarmwater', snowmelt: 'frostpeak:townSnowmelt',
  ramstone: 'kunlun:townRamstone', hornfold: 'kunlun:townHornfold', underfall: 'kunlun:townUnderfall', seafoot: 'kunlun:townSeafoot',
  nine: 'mirageSands:townNinewells', palm: 'mirageSands:townPalmgate', potters: 'mirageSands:townPottersShade', glass: 'mirageSands:townGlasswind', saltFerry: 'mirageSands:townSaltferry', green: 'mirageSands:townGreenEdge',
  tidewatch: 'leviathanCoast:townTidewatch', ribstead: 'leviathanCoast:townRibstead', dewfield: 'leviathanCoast:townDewfield', saltgrass: 'leviathanCoast:townSaltgrass', shelf: 'leviathanCoast:townStoneshelf', gull: 'leviathanCoast:townGullwatch',
  lantern: 'soulValley:townLanternRest', gorge: 'soulValley:townGorgeHead', plum: 'soulValley:townPlumbank', fold: 'soulValley:townLampfold',
  leaf: 'venomJungle:townNineleaf', fern: 'venomJungle:townFernwater', mist: 'venomJungle:townMistpen', saltvine: 'venomJungle:townSaltvine',
  pearl: 'thousandIsles:townPearlhaven', gold: 'thousandIsles:townGoldsteps', netmend: 'thousandIsles:townNetmend', ring: 'thousandIsles:townLotusRing',
  lampwick: 'ghostlightFens:townLampwick', pale: 'ghostlightFens:townPaleford', tallow: 'ghostlightFens:townTallowEnd', last: 'ghostlightFens:townLastLight',
  banner: 'fallenBattlefield:townBannersRest', iron: 'fallenBattlefield:townIronLine', well: 'fallenBattlefield:townLastWell',
  saddle: 'cloudpiercer:townCloudsaddle', pinegate: 'cloudpiercer:townPinegate', fields: 'cloudpiercer:townSaddlefields', silver: 'cloudpiercer:townStarsilver', seaward: 'cloudpiercer:townSeaward',
  cord: 'southernWilds:townRedcordWatch', haven: 'southernWilds:townCordhaven', mere: 'southernWilds:townReedmere',
} as const;

const AZURE: Task[] = [
  // ---- Cloudrest
  {
    id: `${CITY}.leaves`, title: 'Five baskets, and one goes back', land: A, sub: 'Qin Ruomei, the herbalist', again: true, gives: { skill: 'herbGathering' }, when: { hours: [7, 12] },
    later: { asks: ['“They have been again,” says Qin Ruomei. Five baskets stand on the step. “One goes back. Nose first, then tell me.”'], ends: ['She writes her slip and pins it on. The other four go in, and she has already got her hands in the first.', 'One of the pickers has waited round the corner to see which it would be. It is hers. “I knew it,” she says.', '“And what does your own hand smell of now?” asks Qin Ruomei. You smell it. “Then wash it,” she says.'] },
    asks: ['The pickers have been. There are five baskets on the step, all of spirit grass, and all of it green. “One of them goes back,” says Qin Ruomei. She is grinding something and does not look up. “You tell me which. Use your nose, that is why it is in the middle.”'],
    parts: [{ is: 'guess', says: 'Which basket goes back?', tries: 2, wrong: '“That one I would take home and put in a vase,” she says. “Again.”', among: [
      { id: 'wet', label: 'The one from the river path', tell: 'It is far heavier than it looks. When you lift it, it drips on your foot. Somebody is selling her water by the pound.' },
      { id: 'old', label: 'The one with the red string', tell: 'On top it squeaks between your fingers. Further down it rustles.' },
      { id: 'goat', label: 'The one with the lid', tell: 'All the tips are missing, in little half moons. Somebody was at it before you, and had a beard.' },
      { id: 'tomb', label: 'The one in the new basket', tell: 'It is the finest of the five, long and dark. It smells a little of incense. There is only one kind of place where one is so well looked after.' },
      { id: 'boy', label: 'The smallest one', tell: 'It is a third grass and two thirds clover, with a daisy in it. The knot on the handle has been tied by somebody with very short fingers.' },
    ] }],
    end: '“So,” says Qin Ruomei. She writes a word on a slip and pins it to the basket. She never writes “bad”. She writes what it is. The pickers say that this is worse.',
  },
  {
    id: `${CITY}.hammer`, title: 'What the anvil says', land: A, sub: 'Smith Bian', gives: { skill: 'forging' }, when: { hours: [6, 18] },
    asks: ['“I shout it once,” shouts Smith Bian, “and then I have said it!” He shouts it once, over the bellows, and not in order. It is a ploughshare. He is holding out the tongs to you.'],
    parts: [{ is: 'solve', says: '“Never into the water before you have been over the edge! And the edge while it is yellow! And for heaven’s sake wait for the yellow! And when it has stopped spitting you wipe it, not before, I have still got the scar!”', right: ['heat', 'edge', 'water', 'wipe'], wrong: 'It says “tock” instead of “ting”. Smith Bian, who hears nothing, has heard that. He puts it back into the fire.', turns: [
      { id: 'water', label: 'Into the water with it' }, { id: 'wipe', label: 'Wipe it down' }, { id: 'heat', label: 'Wait for the yellow' }, { id: 'edge', label: 'Go over the edge' },
    ] }],
    end: 'It sings when it is lying on the bench by itself, very high, like a gnat. “You hear that?” he shouts. He does not. He has put his hand on it. “I have it in my palm,” he says, at the volume of other people. “It has been enough.”',
  },
  {
    id: `${CITY}.drawer`, title: 'It has never opened', land: A, sub: 'Joiner Mu', keep: 'a slip of paper that says “It sticks.”', use: { is: 'shelf', line: '“It sticks,” it says, in a hand from three generations ago. It stands on the shelf beside whatever you have that does not work.' },
    asks: ['It is a very fine cupboard with eleven drawers, and ten of them open. “My grandfather made it,” says Joiner Mu. “My father tried it with wax, and I have tried it with bad language. If you break it I shall weep. I am only telling you.”'],
    parts: [
      { is: 'marks', says: 'Find out why.', inOrder: true, marks: [at('knock', 'You knock. It is not empty. Something small slides a little way and stops.'), at('gap', 'Above the ten other drawers a sheet of paper goes in. Above this one not even a hair does.'), at('back', 'The back of the cupboard is cold, and a little dark. It stands against the wall that the river mist comes through.')] },
      { is: 'marks', nextDay: true, says: 'You have moved it to the window. Come when the sun has been on it.', inOrder: true, marks: [{ id: 'sun', hours: [13, 17], says: 'There is room above it for a hair now. Then for two.' }, at('pull', 'It comes out as if it had never been any trouble to anybody. Joiner Mu has to sit down on something that is not finished.'), { id: 'slip' }] },
    ],
    end: 'In it there is one slip of paper. “It sticks,” it says. “He knew,” says Joiner Mu. He has read it four times. “The old rogue. He knew, and he delivered it.” There is a second slip lying under it, still blank, and he goes to look for a pencil.',
  },
  {
    id: `${CITY}.tower`, title: 'The city, from above', land: A, sub: 'Captain Fu', again: true, when: { hours: [21, 4] },
    later: { asks: ['“Up you go,” says Captain Fu. “Somebody has washed the cushion.”'], ends: ['He writes down the hour, the street, and “all well”, and blows on it.', 'He reads you last night’s page. It says the same, but there was a wind.', 'He is looking for his other glove. He writes the page with the one that he has.'] },
    asks: ['“Up there you see all of it,” says Captain Fu. “People think that I look out for robbers. I look for what is different. It is mostly nothing. Go on up. I shall stay with my stool.”'],
    parts: [
      { is: 'marks', says: 'Up the watch tower, all the way to the top.', inOrder: true, marks: [at('stairs', 'A hundred and twenty steps. On the ninetieth somebody has put down a cushion.'), at('top', 'There they all are, ten arches and four thousand roofs. You can cover the whole of Cloudrest with your hand. You take the hand away again.')] },
      { is: 'guess', says: 'What is different tonight?', tries: 2, wrong: '“That is every night,” calls the captain from below. You had not said anything. You had only leant out on that side.', among: [
        { id: 'baker', label: 'The baker’s chimney', tell: 'The baker lights his oven at three. It is not three. He has been up since midnight, and he is making something with sugar. Somebody is getting married.' },
        { id: 'roof', label: 'The roof of the dyer’s', tell: 'There is one chimney too many over the dyer’s. It puts its knees up and settles down more comfortably.' },
        { id: 'lamp', label: 'The lamp of the third arch', tell: 'Nine arches have a lamp in them. Under one of them two people have taken it down, so as to have it a little darker.' },
        { id: 'gate', label: 'The south gate', tell: 'In front of the south gate a cart has been standing since dusk. The mule has lain down. The carter is reading to it.' },
        { id: 'dog', label: 'The dog in Weaver Street', tell: 'It barks every night at the same cat. Tonight it does not. They are both sitting on the wall, looking at the same drain.' },
      ] },
    ],
    end: 'You tell him. He writes it into his book: the hour, the street, and “all well”. He has filled thirty-one books. “If anybody ever wants to know what it was like when nothing happened,” he says, “I have got it all.”',
  },
  {
    id: `${CITY}.table`, title: 'Where somebody else is sitting', land: A, sub: 'Tea Master Hu', when: { hours: [7, 23] },
    asks: ['Every table is taken. It is always so. “One must have a table,” says Tea Master Hu. “Not a free one. One’s own. You will have to try them. I shall see from here.” He looks at how you are holding your cup, and shuts one eye.'],
    parts: [
      { is: 'marks', says: 'Today the table by the door.', inOrder: true, marks: [{ id: 'door' }, { id: 'drunk', after: 20, says: '“…and nobody pays there,” says a man with a mule whip. “They write it on a bill, and then they do dishes. The Halfway Kettle. Up at the pass.” The draught goes right through both of you.' }] },
      { is: 'marks', nextDay: true, says: 'Today the one by the stove.', inOrder: true, marks: [{ id: 'stove' }, { id: 'drunk2', after: 20, says: '“She only sells them with a mistake in,” a woman is saying. “Blue bowls. If you ask for a good one she sends you to the city.” Your left side is done, and your right side is raw.' }] },
      { is: 'marks', nextDay: true, says: 'There is one left, by the back window. It rocks.', inOrder: true, marks: [{ id: 'window' }, { id: 'drunk3', after: 20, says: 'Nobody says anything. In the yard a cat is washing one leg. It is some time before you notice that you have put your foot under the short side, and that it is quite steady.' }, { id: 'cup' }] },
    ],
    end: 'Tea Master Hu comes with the pot himself, which he does for nobody. He looks at your foot under the table. “There,” he says. “That leg has been missing since my father’s time. I knew that it would come in one day.”',
  },
  {
    id: `${CITY}.chairs`, title: 'Who will go home with the cupboard', land: A, sub: 'Auctioneer Cui', again: true, when: { hours: [9, 20] },
    later: { asks: ['There is a cupboard today. It may be the same one. “Chairs first,” says Auctioneer Cui, “and then the feet.”'], ends: ['It goes as far as the door, and sticks there. Somebody is sent for a saw, and somebody else is sent after him.', '“Is it deep?” asks the new owner, now that it is theirs. It is very deep. They had wanted something for spoons.', 'You carry the chairs back. On one of them lies a list, and at the bottom somebody has written in “cupboard”.'] },
    asks: ['There is a cupboard today. “There is always a cupboard,” says Auctioneer Cui. “And there is always one who came in for something else. Help me with the chairs, and then tell me who. Do not look at the faces. Faces have been told what to do.”'],
    parts: [
      { is: 'marks', says: 'Put out the chairs, five in a row.', marks: marks('chair1', 'chair2', 'chair3', 'chair4', 'chair5'), need: 5, holding: 'chairs' },
      { is: 'guess', says: 'Who goes home with the cupboard?', tries: 1, wrong: '“No,” he says behind his hand. “Watch.” It is the one next to them. They look at their own arm as if it had been somebody else’s.', among: [
        { id: 'bride', label: 'The girl with the list', tell: 'She has crossed out “cupboard” on her list. She has crossed it out three times, quite hard.' },
        { id: 'uncle', label: 'The man with the umbrella', tell: 'He came in because it looked like rain. He has put down his umbrella. He is measuring the air between his hands.' },
        { id: 'widow', label: 'The woman at the front', tell: 'Her feet are standing still beside each other. They have not moved since the cloth came off. She is not breathing much, either.' },
        { id: 'student', label: 'The student with the book', tell: 'He has not turned a page for a while. One foot is already pointing at the platform.' },
        { id: 'smith', label: 'The one with his arms folded', tell: 'He has folded his arms, and is holding on to himself. He was here last week. That was a wardrobe.' },
      ] },
    ],
    end: 'It takes three men to get it out of the door. The auctioneer watches it go down the street. “In a month it will be back,” he says. “I have sold that cupboard more often than anything else in my life. The hinges are getting loose.”',
  },
  {
    id: `${CITY}.likeit`, title: 'What was it like?', land: A, sub: 'The man on the north steps', when: { realm: 3 },
    asks: ['He has looked at you once and moved over, though there was room. For a while he says nothing. “You have got one in there now,” he says. “A core. I can hear it. I had one for eleven years. Do not tell me how you did it. They always tell me how they did it.”', '“What was it like?”'],
    parts: [{ is: 'choose', says: 'He has shut his eyes, like somebody who is going to be told a story.', options: [
      { id: 'quiet', label: 'It was quiet', says: '“Yes,” he says. “All at once. As when the mill stops. And you had never noticed that there was a mill.”' },
      { id: 'afraid', label: 'You were afraid of dropping it', says: 'He laughs, and then he does not. “I did drop it,” he says. “It was a washing day. The birds did not even stop singing. One gets up, you know. There was the washing.”' },
      { id: 'small', label: 'It was smaller than you had thought', says: '“About like a plum stone,” he says. He shows it to you between two fingers. He has not got it wrong by so much as a hair.' },
    ] }],
    end: 'He sits there with the sun on him. “I have been asking for thirty years,” he says after a time. “Everybody told me how I might get it back. You may have the bun.” It is the one that you brought.',
  },
  {
    id: `${CITY}.fish`, title: 'That was there already', land: A, sub: 'Two children, one piece of chalk', when: { hours: [8, 19] },
    asks: ['There is a fish on the wall of the tax house. It is wearing a hat. “That was there,” says the one who is keeping a look-out. “There are six,” says the other, and gets an elbow in the ribs. “There would be six,” she says, “if anybody had drawn any.”'],
    parts: [{ is: 'marks', says: 'Find five of the six. Nobody has ever found the sixth.', need: 5, marks: [
      at('tax', 'A fish in a hat, like the tax inspector’s. It is a rather good likeness of the hat.'),
      at('arch', 'High up under the fourth arch, where nobody can get at it, swims a very small one. It looks frightened.'),
      at('well', 'Round the inside of the well goes a long one with its own tail in its mouth. You have to walk round it to read it, so to speak.'),
      at('smith', 'On the door of the smithy: a fish with its hands over its ears. It has been given hands for the purpose.'),
      at('step', 'On the bottom step of the union house. Six ribbons, six colours. People walk round it.'),
      at('bridge', 'Under the little bridge, upside down. In the water it is the right way up.'),
    ] }],
    end: '“We do not know who does it,” they say, both at once. The captain of the watch goes by, very upright, with his hands behind him. Between his shoulders swims the sixth, with a lantern. Nobody says a word until he is round the corner.',
  },
  {
    id: `${CITY}.arch`, title: 'The one that was not paid for', land: A, gives: { insight: 'stone' }, when: { realm: 2 },
    asks: ['Ten families will tell you that they paid for an arch. You have asked them all. They paid for nine. And since you have been stronger, there is one street where your teeth itch.'],
    parts: [
      { is: 'marks', says: 'Go through under all of them, slowly, when the street is empty.', inOrder: true, marks: [{ id: 'first', hours: [1, 5] }, { id: 'fourth', hours: [1, 5] }, { id: 'seventh', hours: [1, 5], says: 'Here. It is less a sound than a place where all the other sounds are standing a little further off.' }] },
      { is: 'marks', nextDay: true, says: 'By day, look at its feet.', inOrder: true, marks: [at('foot', 'The other nine stand on the paving. The paving goes round this one, neatly, like water round a pole.'), at('groove', 'On the inside, at the height of your hip, there is a groove, polished by sleeves. It is lower on one side. People must have come through here with something under one arm, for a very long time, before there was a street.')] },
      { is: 'marks', nextDay: true, says: 'Once more at night, and this time stand still.', inOrder: true, marks: [{ id: 'under', hours: [1, 5] }, { id: 'still', hours: [1, 5], after: 40, says: 'It is humming. It is not humming to you. It hums as somebody does who is doing the washing up and thinks that they are alone.' }, { id: 'street' }] },
    ],
    end: 'So it was not that somebody built a gate for the city. There was a gate, and nothing on either side of it, and people went through it all the same. After some time one of them must have set down his bundle, and looked round, and thought that it was not a bad spot.',
  },

  // ---- Riverside
  {
    id: `${RIVER}.scales`, title: 'A pound is a pound', land: A, sub: 'Fishwife Lian', when: { hours: [4, 14] },
    asks: ['“Anybody can put fish on a scale,” says Fishwife Lian. “My mother taught me it in the order in which people cheat. If you do it in that order, there is nothing left to do it with.” She holds up a perch and four fingers.'],
    parts: [{ is: 'solve', says: '“She said, a wet pan weighs what it likes. She said, the small ones are for when the big ones have had their say. She said, what do you suppose your thumb is doing, and that was always the last thing that she said.”', right: ['wipe', 'big', 'small', 'thumb'], wrong: '“And who has paid for that?” says Fishwife Lian. An old man in the queue says that he would not have minded. “I would,” she says.', turns: [
      { id: 'small', label: 'The small weights' }, { id: 'thumb', label: 'Take your hand right away' }, { id: 'big', label: 'The large weights' }, { id: 'wipe', label: 'Wipe the pan' },
    ] }],
    end: 'The beam stands so level that you could put a cup on it. Nobody in the queue says anything. The old man takes his perch, and then he goes round to the back and joins the queue again.',
  },
  {
    id: `${RIVER}.boat`, title: 'Why she does not go out', land: A, sub: 'Old Xu', when: { hours: [17, 21] },
    asks: ['Everybody in Riverside will tell you why. She leaks. He was crossed in love. There is money in her. “Sit down,” says Old Xu. “No, on the bank. I do not tell it to anybody who is standing up. They have already half gone.”'],
    parts: [
      { is: 'marks', says: 'Sit with him until he starts.', inOrder: true, marks: [{ id: 'sit' }, { id: 'dusk', after: 25, says: 'He says that it was a warm evening. Then he says nothing else. After a time he says good night.' }] },
      { is: 'marks', nextDay: true, says: 'Come again tomorrow evening.', inOrder: true, marks: [{ id: 'sit2' }, { id: 'dusk2', after: 25, says: '“It was knocking,” he says today. “Under the bank. Three nights. The children were frightened. So was I. I am a grown man, and I said that it was the pump.”' }] },
      { is: 'marks', nextDay: true, says: 'And once more.', inOrder: true, marks: [{ id: 'sit3' }, { id: 'dusk3', after: 25, says: '“So I drew her up on top of it. And it stopped.” He strokes the plank beside him as one does a cow. “That was eleven years ago. Now you go and tell them that. In the smoke house, in front of everybody.”' }, { id: 'up' }] },
    ],
    end: 'You do not go and tell them. You tell him that she has been painted very nicely. “Every spring,” says Old Xu. “Somebody has to be ready.”',
  },
  {
    id: `${RIVER}.hollow`, title: 'What she is sitting on', land: A, sub: 'Under Old Xu’s boat', gives: { insight: 'water' }, when: { realm: 3, done: [`${RIVER}.boat`] },
    asks: ['You can hear it now without putting your ear to anything. Below the bank there is a hollow, and in the hollow something is going past. “If you are going down there,” says Old Xu, “then I shall come as far as the rope.” He has had the rope ready for eleven years.'],
    parts: [
      { is: 'marks', says: 'Push her aside, by a hand’s breadth and no more.', inOrder: true, marks: [at('push', 'She goes as if she had been waiting to be asked. Under her lies a round stone with an iron ring in it.'), at('ring', 'Three knocks, from below. They sound rather tired.'), at('down', 'There are steps. The river is above you now, and you can hear the children throwing stones into it.')] },
      { is: 'marks', says: 'Go along it as far as there is air.', inOrder: true, within: 120, marks: [at('second', 'A second river runs under the first, as black as a sleeve. It is going the other way.'), at('door', 'Here is what knocks. A wooden door, as high as a house, has come off its upper hinge, and swings against the stone whenever the water rises.'), at('wedge', 'Somebody had put a wedge under it. The wedge has worn away. You push in the heel of your own shoe.'), { id: 'stair' }] },
    ],
    end: 'On the way up you count the steps, and on the lowest there is a mark: a boat, scratched with a nail, and a year. It is the year in which his grandfather was born. “So he sat on it as well,” says Old Xu. “Then she can go out,” he says. “On fine days.”',
  },
  {
    id: `${RIVER}.away`, title: 'Two days if you walk', land: A, sub: 'Little Carp, who is nine', when: { hours: [6, 12] },
    asks: ['“You are going that way,” says Little Carp. It is not a question. He has a bundle under his arm, and in the bundle a hammer. “I do not need holding by the hand. I only want somebody to be walking there at the same time as me. It is Heronwatch. They build boats there.”'],
    parts: [
      { is: 'choose', says: '“I have told everybody but my mother,” he says.', options: [
        { id: 'tell', label: 'Go in and tell her together', says: 'She is sitting on the bed with a second pair of socks in her lap. “I had thought that it would be the spring,” she says. She has put in soap.' },
        { id: 'wait', label: 'Say that you can wait until he has', says: 'You wait outside. It is quiet in there for a long time. Then somebody laughs, and somebody blows her nose, and he comes out with a far bigger bundle.' },
      ] },
      { is: 'marks', says: 'Walk there at the same time as him.', inOrder: true, marks: [at('milestone', 'At the first milestone he looks round. At the second he tells you that he was only looking at the weather.'), at('crossing', 'He would like it known that he is not cold.'), at('heronwatch', 'There are three hulls on the slip. He puts down his bundle in the middle of the path, as one drops something hot, and goes up to the first, and lays his hand flat upon it.'), { id: 'lane' }] },
    ],
    end: '“What does that one want?” they ask. “He is staying,” says somebody else, without looking up from the plane. “He has got his own hammer.” When you look round from the path he has not looked round. He is asking somebody what the plane is called.',
  },
  {
    id: `${RIVER}.smoke`, title: 'A rail of your own', land: A, keep: 'a rag, tied to a rail', use: { is: 'shelf', line: 'It is the rag’s other half. The whole shelf smells of alder smoke, and so does everything beside it.' }, gives: { item: 'smoked_perch' }, when: { hours: [5, 20] },
    asks: ['In the smoke house every family has a rail, and there is one that has never belonged to anybody. Three perch, says the man at the door. Alder wood, not pine. And one does not talk in there, because then one has to breathe.'],
    parts: [
      { is: 'give', says: 'Three perch.', gives: [[{ itemId: 'willow_perch', qty: 3 }]] },
      { is: 'marks', nextDay: true, says: 'Now the wood. A smoke that you can see through is right. One that you can lean on is not.', inOrder: true, marks: [at('damper', 'You close the flap by a finger. The smoke thins, and you can see the far wall.'), { id: 'turn', after: 25, says: 'You turn all three round, so that they are looking the same way as everybody else’s.' }], spoilt: { flames: 'It has caught. That is not smoking, that is supper. The man at the door has seen it before, and fetches three of his own. Begin again.' } },
    ],
    end: 'They are the colour of an old table. The man at the door breaks one across, smells it, and gives you two back. That, as it turns out, is what the rail costs.',
  },

  // ---- Merchant town
  {
    id: `${TRADE}.freight`, title: 'It only has to get there', land: A, sub: 'Caravan Master Song', again: true, order: {}, when: { hours: [6, 18] },
    later: { asks: ['“Another one for the Foothills,” says Caravan Master Song. “Shut the gates behind you. And if it hums, let it.”'], ends: ['They sign for it with a thumb, and give you a turnip for the way.', 'Under “contents” it says “as before”.', 'They put it on a shelf, beside four others with the same string, and do not open it while you are there.'] },
    asks: ['“This is for the Foothills,” says Caravan Master Song, “and I am not going to turn a dozen mules round for a parcel. Whoever it is for will know. Do not shake it, do not ask it anything, and shut the gates behind you.”'],
    parts: [{ is: 'marks', says: 'Out by the gate, past the milestone, and to the door that is on the slip. Do not drop it.', holding: 'parcel', inOrder: true, marks: [{ id: 'gate' }, { id: 'milestone' }, { id: 'door', says: '“From Song?” They hold it to their ear before they take it. Everybody does.' }], spoilt: { dropped: 'It is in the ditch, and has said something. Take it back to Song to be wrapped again.' } }],
    end: 'They sign for it with a thumb. It is only on the way home that you look at the slip. Under “contents” it says “later”.',
  },
  {
    id: `${TRADE}.weights`, title: 'Two sets of weights', land: A, sub: 'Weigher Qiao', when: { hours: [6, 18] },
    asks: ['The iron five is heavier than your left hand would like, and the stone five is heavier than that. It is not a mistake. They have been filed. Weigher Qiao is adding up a column and gives you all the time in the world.'],
    parts: [
      { is: 'marks', says: 'Watch him for three customers.', inOrder: true, marks: [at('silk', 'Silk, for the city. He takes the iron.'), at('salt', 'Salt, going out by the east gate. He takes the stone, and nobody blinks.'), at('widow', 'An old woman with beans. He looks at her cart, then at the wheels. There is red mud on them. The stone.')] },
      { is: 'choose', says: '“Well?” says Weigher Qiao. He has laid down his pen.', options: [
        { id: 'cheat', label: 'Tell him that he is a cheat', says: '“Good,” he says. “That is what my father said to my grandfather.” He puts the five of stone into your one hand, and a map into the other.' },
        { id: 'two', label: 'Tell him that there are two pounds', says: 'He takes off his spectacles and cleans them, for a long time. “Sit down,” he says. “Have you eaten?”' },
        { id: 'ask', label: 'Ask him', says: '“Thank you,” says Weigher Qiao. “Do you know, that is all that it would ever have taken?”' },
      ] },
    ],
    end: 'In the city a pound is a pound. In Red Dust it is a finger more, since somebody’s emperor had a heavy hand. Whoever comes from there is weighed as they weigh there, and whoever comes from here, as here. “It costs me two sets of weights,” he says, “and my good name. For that nobody has drawn a knife in this yard for two hundred years.”',
  },
  {
    id: `${TRADE}.crate`, title: 'Thirty years late', land: A, sub: 'Weigher Qiao', when: { realm: 2, hours: [6, 18] }, keep: 'a small brass bell, thirty years late', use: { is: 'shelf', line: 'It is for ringing if you should come out late. It has a very clear voice. Nobody has rung it yet.' },
    asks: ['“This has been under the stairs since before my time,” says Weigher Qiao. “‘Withered Bone Gate, urgent.’ I have written to them, and nobody answers. I should like to take it off the books. You look like somebody who would be let in.”'],
    parts: [
      { is: 'marks', says: 'Carry it to the Withered Bone Gate, and do not drop it.', holding: 'crate', inOrder: true, marks: [at('road', 'It rattles, but only when you stop.'), at('ridge', 'From here you can see the gate. You had thought that it was a tree.'), at('gate', 'Whoever is sitting there turns the slip this way and that. “That is my aunt’s writing,” they say. “She has been dead for a good while. Put it down. No, here, where I can see it.”')], spoilt: { dropped: 'One corner has gone. Nothing has come out of it but straw. Thirty years, and now this. Take it back to the stairs, and begin again.' } },
      { is: 'marks', says: 'Open it.', inOrder: true, marks: [at('lid', 'Straw. More straw. Eleven brass bells, each wrapped up in a stocking.'), at('note', '“For the people who go in,” says the note. “If anybody is late in coming out, they are to ring. Then one can stop worrying, and put the soup on.”'), { id: 'hang' }] },
    ],
    end: 'They hang ten of them in a row beside the gate, without saying much. The wind gets into them, and it sounds like a great many people coming home late. The eleventh they give to you.',
  },

  // ---- Farming village
  {
    id: `${FARM}.hand`, title: 'Whatever wants doing', land: A, sub: 'Headwoman Xie', again: true, gives: { skill: 'farming' }, when: { hours: [5, 12] },
    later: { asks: ['“They are thirsty,” says Headwoman Xie, and gives you the hoe. “Not in front of it, not behind it. With it.”'], ends: ['She looks at the corners. She moves one clod with her foot, and that is all.', 'Somebody has left a cup on the wall at your end of the field, with a leaf over it because of the flies.', 'The dog comes back along the row with you, and lies down across the end of it. Headwoman Xie steps over him.'] },
    asks: ['“It is not hard,” says Headwoman Xie. “In spring we put it in, in summer we give it a drink, in autumn we take it out, and in winter we mend whatever we did it with. And every morning the water has to be let in. It is lazy. It goes only where somebody goes with it.”'],
    parts: [{ is: 'marks', says: 'Open the ditch, and walk the water along the row with the hoe, as slowly as it wants to go. The corners are looked at.', holding: 'hoe', inOrder: true, marks: [at('start', 'You pull out the board. For a moment nothing happens. Then something brown puts its nose round the corner.'), at('half', 'It has stopped at a clod, and is thinking. You move the clod.'), at('corner', 'It would like to go straight on, to the neighbour’s. You show it the corner with the back of the hoe.'), at('end', 'It arrives, turns round once, and lies down. Along the row the leaves get up.')], spoilt: { ahead: 'You were quicker than the water. You look round, and it is not there. It has gone down a mole hole, and somebody down there is cross. Shut the board, stop up the hole, and begin again.' } }],
    end: 'Headwoman Xie comes along the row with her hands behind her back, and looks at the corners. She does not say anything. She goes and fetches a second cup.',
  },
  {
    id: `${FARM}.wall`, title: 'Tell her that I said nothing', land: A, sub: 'Mrs Gu, over the wall from Mrs Pan', when: { hours: [6, 20] },
    asks: ['It began with a pear. It fell from this side to that. Thirty years ago somebody came for it with a ladder, and the ladder has been over there ever since. “You may tell her,” says Mrs Gu, “that I have said nothing at all. And that I should like my ladder.”'],
    parts: [
      { is: 'marks', says: 'Go round to Mrs Pan. It is nine steps, and people here allow a quarter of an hour.', inOrder: true, marks: [at('pan', '“She wants what? It has been standing in my hall for thirty years. I dust it. You may tell her that the pear was not even ripe.”'), at('gu', '“She said that? About that pear?” Mrs Gu has gone red. “Did she say how her hip is?”')] },
      { is: 'choose', says: 'How do you take it back this time?', options: [
        { id: 'word', label: 'Word for word', says: '“My hip!” cries Mrs Pan. “She is asking after my hip?” There is a chair by the wall. You had wondered what it was for.' },
        { id: 'kind', label: 'With the sharp bits left out', says: 'You need not have bothered. She knows precisely where they were, and puts them back in, and laughs until she has to hold on to the ladder.' },
        { id: 'call', label: 'Call it over the wall, loudly', says: 'There is a silence on both sides. Then two people say, at the same time, “There is no need to shout.”' },
      ] },
      { is: 'marks', nextDay: true, says: 'In the morning there is something standing against the wall.', marks: [at('ladder', 'It is the ladder. It stands on Mrs Pan’s side, leaning towards Mrs Gu’s. There is a pear on the top rung.')] },
    ],
    end: 'They have agreed, you hear, that it was the fault of the tree. It is to be told so on the first fine day, by both of them.',
  },
  {
    id: `${FARM}.ox`, title: 'He was a very good ox', land: A, sub: 'Grandfather Ren', gives: { karma: 1 }, when: { hours: [6, 19] },
    asks: ['“What did he do?” says Grandfather Ren. “Everybody asks that. He did not do anything. He was an ox.” He is looking for his stick, which he is holding. “He has not been brushed since the feast. If you have a hand free.”'],
    parts: [
      { is: 'marks', says: 'Do what one does for an ox.', inOrder: true, marks: [at('brush', 'You brush him down, from the front to the back. The wood is worn on the left side, where people have leant on him.'), at('water', 'You change the water. It makes no difference to a carved ox. You have the feeling of being looked at kindly.'), at('hay', 'You bring an armful of hay. “The sweet,” says Grandfather Ren. “Not that one. That one is for guests.”')] },
      { is: 'marks', says: 'Sit down beside the old man.', inOrder: true, marks: [{ id: 'bench' }, { id: 'told', after: 20, says: '“I was four,” he says. “I had gone after a butterfly, and it was night. He had never once got out of that shed before. They heard him coming down the hill, step by step, no faster than always. They thought he had something on his back. It was me. I was asleep.”' }, { id: 'up' }] },
    ],
    end: '“And the next day he ploughed,” says Grandfather Ren. He gets up, with both knees. “That is what I liked about him. He never brought it up.”',
  },

  // ---- Hunter village
  {
    id: `${HUNT}.eyes`, title: 'Walk on my left', land: A, sub: 'Yao Lin', when: { hours: [5, 10] },
    asks: ['“You are going up into the wood,” says Yao Lin. “So am I. Walk on my left. Talk, if you want to. About anything. No. About the path.” She has got her bow. She takes hold of the door frame first, and then of the air where the gate is.'],
    parts: [
      { is: 'marks', says: 'Walk on her left, and talk about the path.', inOrder: true, marks: [at('root', '“A root,” you say. “I know that root,” says Yao Lin. She steps over it. She steps over it a good hand too high.'), at('stream', 'At the stream she stands still. “Boar,” she says. “Two. Gone since it got light. One of them has something the matter with his foot.” You have to go down on your knees to see it at all.'), at('stand', 'A deer is standing in the clearing, thirty paces off, in full view. Yao Lin has her head turned to it, and is looking just beside it. “There is nothing here,” she says. It is a question.'), { id: 'path' }] },
      { is: 'choose', says: '“It is like looking through milk,” says Yao Lin on the way down. “Since the autumn. My daughter counts the arrows. She thinks that I have got fussy.” She waits. You see that there is something that she would like you to say, and that she will not say what.', options: [
        { id: 'tell', label: '“Tell her. She has already noticed.”', says: 'She walks as far as the gate without a word. She finds the latch at the first try. “Xiaoqiu,” she calls. “Leave those arrows. Come here and sit down.”' },
        { id: 'keep', label: '“I have not seen anything.”', says: '“No,” says Yao Lin, “nor have I.” And then she laughs, for the first time, so that a jay goes up. “You may come again tomorrow. On my left.”' },
      ] },
    ],
  },
  {
    id: `${HUNT}.track`, title: 'Who came by in the night', land: A, sub: 'Yao Xiaoqiu', again: true, when: { hours: [5, 11] },
    later: { asks: ['“I have not raked it yet,” says Yao Xiaoqiu. “I have not said anything, either. Well?”'], ends: ['She nods, and rakes it over, and the place where you knelt as well.', 'Her mother calls out of the window that it was a heavy one. You both look again.', 'She has drawn a small one beside it with a stick, from memory, to see whether she could.'] },
    asks: ['Behind the racks lies a strip of sand, and every evening she rakes it smooth. In the morning she reads it, as other people read a letter from an aunt. “I know already,” says Yao Xiaoqiu. “I only want to see whether you do.”'],
    parts: [{ is: 'guess', says: 'Who came by?', tries: 2, wrong: '“With those feet?” she says. “Look how deep. Look what it did when it got to the hides.”', among: [
      { id: 'wolf', label: 'A wolf, alone', tell: 'One straight line of prints, hind foot in fore foot, as if somebody had been sewing. It goes past the hides without turning its head. It was on its way to somewhere.' },
      { id: 'fox', label: 'A fox', tell: 'Somebody with small feet has come up to the hides, thought about it, gone back, thought about it again, and then gone round behind.' },
      { id: 'boar', label: 'A boar', tell: 'Two halves, deep, and behind them two little holes. The rack is leaning. Something has scratched its back on it, and enjoyed it.' },
      { id: 'dog', label: 'The headman’s dog', tell: 'It goes in circles. It has been here, and there, and here again. It has lain down. It has got up at once, because there was something over there.' },
      { id: 'tie', label: 'Uncle Dun', tell: 'Boots, the left one turned out. They stop in the middle, both together, for a good while. Beside them the sand is pitted, as if somebody had waved his arms and dropped his crumbs.' },
    ] }],
    end: 'She nods, and rakes it over. “There was a morning when there was nothing at all,” she says. “Not a sparrow. I did not go out that day.” She draws the last stroke very straight. “I still do not know who that was.”',
  },
  {
    id: `${HUNT}.skull`, title: 'The one that hangs lower', land: A, sub: 'Uncle Dun, who has one story', when: { hours: [17, 23] },
    asks: ['“It was the winter of the long snow,” says Uncle Dun. You have heard as far as the axe. Everybody has heard as far as the axe. But this time, when he waves his arm, you see where he is looking. He is looking at the skull that hangs too low.'],
    parts: [
      { is: 'marks', says: 'Have a look at it.', inOrder: true, marks: [at('nose', 'It is as smooth as a door handle. The others are dusty.'), at('peg', 'Above it, in the right row, there is an empty peg. It did hang up there once. Somebody has hung it down here on purpose.'), at('height', 'You go down on your knees, to be as tall as whoever it is right for. About six years old.')] },
      { is: 'marks', nextDay: true, says: 'Sit down by him tomorrow, and do not ask about the axe.', inOrder: true, marks: [{ id: 'bench' }, { id: 'pause', after: 20, says: '“There was not any axe,” says Uncle Dun, after some time, into his cup.' }, { id: 'told', after: 20, says: '“I was in a hole in the snow. It came in after me. I thought, now it will eat me. It lay down across the front, where the wind came in. In the morning my father saw the grey of it, and he shot. What was he to think?”' }, { id: 'up' }] },
    ],
    end: '“I cried so much that they hung it where I could reach it,” he says. “I went in to it every evening. I told it things. I do not know when I got too tall.” He gets up and goes over, and pats it on the nose, as everybody does. He is the only one who has to bend down.',
  },
  {
    id: `${HUNT}.clearing`, title: 'It starts in the middle', land: A, when: { realm: 3, hours: [5, 10] },
    asks: ['A track wants a beginning. This one has none. Two feet, side by side, deep, in the middle of the grass, and then off to the north at an easy walk. “I do not rake there,” says Yao Xiaoqiu. The dogs have sat down behind her.'],
    parts: [
      { is: 'marks', says: 'Follow it.', inOrder: true, marks: [at('wood', 'Good shoes. A long step. Somebody who has time.'), at('wall', 'Here they stood for a while and looked down at the village. They shifted from one foot to the other. It was a cold night.'), at('tree', 'An old apple tree gone wild. On the ground there is one core, eaten very clean, and set down upright on a stone.')] },
      { is: 'marks', nextDay: true, says: 'This time you set something down on the stone yourself, in the evening: the best of the apples that you can reach.', marks: [{ id: 'apple', hours: [17, 24] }] },
      { is: 'marks', nextDay: true, says: 'And in the morning you look.', inOrder: true, marks: [{ id: 'morning', hours: [5, 11], says: 'The apple is gone. On the stone lies a plum. Nothing here has plums on it.' }, at('feet', 'The two feet are there again, in the middle of the grass, side by side. This time they were turned towards the village. Behind the heels the grass has only just stood up.'), { id: 'racks' }] },
    ],
    end: 'Yao Xiaoqiu has looked at the plum from all sides, and then eaten half of it. “So somebody comes down from up there for an apple,” she says. She has started to rake the clearing now. She leaves the tree alone.',
  },

  // ---- Mountain village
  {
    id: `${MOUNT}.breath`, title: 'Eleven hundred and four steps', land: A, sub: 'Lou Qing, who has failed twice', when: { hours: [6, 21] },
    asks: ['“Show me how you breathe,” says Lou Qing. “Not the grand way. The way when nobody is watching. They all tell me that I must have more in me, and nobody has ever said how one gets it up the stairs.” She has got her good shoes on. They have been resoled on the left.'],
    parts: [
      { is: 'marks', says: 'Go up with her as far as the first landing, in step.', inOrder: true, marks: [at('hundred', 'At a hundred she is talking.'), at('twohundred', 'At two hundred she is counting. You can see her lips.'), at('landing', 'At three hundred and four she stops. She is not out of breath. She has turned round and is looking down at the inn, where the smoke is coming up.')] },
      { is: 'marks', nextDay: true, says: 'Again, and this time you do the counting, and get it wrong.', inOrder: true, marks: [{ id: 'hundred' }, { id: 'twohundred' }, at('landing', '“Four hundred and nine,” you say at the landing. “Three hundred and four!” says Lou Qing. She has run the last twenty steps so as to be able to say so.')] },
      { is: 'choose', nextDay: true, says: 'In a week it is the day again. She is sitting on the wall with her shoes beside her. “One thing,” she says. “Tell me one thing that I can take up with me.”', options: [
        { id: 'slow', label: 'Do not count', says: '“But then I shall not know how far I have got.” She thinks. “Oh,” says Lou Qing.' },
        { id: 'view', label: 'Sit down once, and look at the view', says: '“Is that allowed?” She looks up along the steps. “In two years nobody has told me that there was a view.”' },
        { id: 'whose', label: 'Ask yourself who it is for', says: 'She puts on the one shoe, and then does not put on the other for some time.' },
      ] },
    ],
    end: 'When you look back from the road her father is standing in the door with a cloth in his hand. He has heard all of it. He gives you a nod, as one does to somebody at a funeral who has spoken very well.',
  },
  {
    id: `${MOUNT}.watch`, title: 'One rule, and it is goats', land: A, sub: 'Sergeant Mao', again: true, when: { hours: [20, 4] },
    later: { asks: ['“Bell, three gates, twenty each,” says Sergeant Mao. “If anything with a beard speaks to you, you have not heard it.”'], ends: ['“Nothing,” you write. The end of the pen has been chewed. You do not ask by whom.', '“Nothing,” you write. Sergeant Mao looks you over, finds a white hair on your sleeve, and holds it up to the lamp for a long time.', 'The innkeeper has put a light in the window for the round. “Nothing,” you write, “and a light.”'] },
    asks: ['“Three gates,” says Sergeant Mao. “You go round with the bell. At each of them you stand still and count to twenty, because whoever wants to do something stupid gets to fifteen and looks out. And no goats. I am not going to explain that. Hang the bell back where you got it.”'],
    parts: [{ is: 'marks', says: 'Go round once.', holding: 'bell', inOrder: true, marks: [{ id: 'bell' }, { id: 'east' }, { id: 'eastStill', after: 20 }, { id: 'south' }, { id: 'southStill', after: 20 }, { id: 'west' }, { id: 'westStill', after: 20 }, { id: 'hook' }], spoilt: { goat: 'There was a goat. It has gone in between your knees and up the main street, and there is a light on at the baker’s. Take the bell, and begin again.', ran: 'You were too quick. Somebody behind you has got as far as fifteen. Go round again.' } }],
    end: 'You write down in the book what there was. “Nothing,” you write. Above that it says “Nothing”, and above that as well. On the first page somebody has written, in large letters, “GOATS”, and underlined it until the pen went through.',
  },
  {
    id: `${MOUNT}.names`, title: 'Two of them are elders now', land: A, sub: 'The wall in the inn', when: { hours: [6, 23] },
    asks: ['“Two of those up there got in after all,” says the innkeeper. “They are elders now. They come by at night with their hoods up, and look whether it is still there. I am not allowed to say who.” He wipes the same cup twice. “I am allowed to say what I have seen.”'],
    parts: [{ is: 'solve', says: '“The first stands with her nose to the wall. She was ashamed, you see, and wrote so that it should not be read. The second goes no nearer than the door. He was angry. He had no brush, so he took what he had on him.” The first of them first, then the second.', right: ['tiny', 'carved'], wrong: '“He sells umbrellas now,” says the innkeeper. “A very contented man.”', turns: [
      { id: 'large', label: 'The large one, in red' }, { id: 'carved', label: 'The one cut with a knife' }, { id: 'verse', label: 'The one with a verse to it' }, { id: 'tiny', label: 'The one no bigger than an ant' }, { id: 'crossed', label: 'The one that is crossed out' },
    ] }],
    end: 'The innkeeper does not nod. He sets a bowl of soup down in front of you without your having asked. “They always have the soup,” he says. “She cries into it. He says that there is not enough salt.”',
  },
  {
    id: `${MOUNT}.wall`, title: 'The steep side', land: A, sub: 'The earth wall', gives: { insight: 'earth' }, when: { realm: 2 },
    asks: ['A wall is steep towards whoever is not to come over it. This one is steep towards the mountain. Everybody walks along it, and nobody has said a word about it. Perhaps nobody has noticed. Perhaps one does not mention it, as with a squint.'],
    parts: [
      { is: 'marks', says: 'Go and look at the gates again.', marks: [at('east', 'The bar lies on the village side, as it ought to. Only it has been moved there. You can see the old iron on the other side, sawn off.'), at('south', 'There is a peephole, at the height of an eye. It looks up at the mountain.'), at('west', 'The oldest of the three. In the threshold there is a hollow, as from kneeling.')] },
      { is: 'marks', nextDay: true, says: 'Sit down against it at night, with your back to the steep side.', inOrder: true, marks: [{ id: 'lean', hours: [22, 4] }, { id: 'back', hours: [22, 4], after: 30, says: 'The wall is warm from the day. Then you notice that it is only warm where you are leaning. Then that it gives a little, as one leans back when somebody has leant against one.' }, { id: 'dawn' }] },
    ],
    end: 'You stay sitting until it gets light. You did not like to get up. In the morning the goats are standing on the wall, all nineteen, with their feet together, looking at you.',
  },

  // ---- Mining village
  {
    id: `${MINE}.shift`, title: 'A wall that sounds wrong', land: A, sub: 'Foreman Kong', again: true, gives: { skill: 'mining' }, when: { hours: [6, 16] },
    later: { asks: ['The little hammer is hanging ready. “Say good morning to all five,” says Foreman Kong, “and wait until they have answered.”'], ends: ['They come up one by one and sit down in the sun. Ping bets that it will come down before the tea is ready. An bets that it will not, and wins a button.', 'Everybody up, boots off, tea. The cook counts her spoons, and sits down as well.', 'It has held until the evening, all the same. Foreman Kong is not cross. He has it propped before anybody goes in again.'] },
    asks: ['“You go along with the little hammer,” says Foreman Kong, “and you say good morning to it. Every wall. When one of them does not answer as it did yesterday, then you say so, and we all go up and have our tea early. Nobody has ever been angry about it.”'],
    parts: [
      { is: 'guess', says: 'Which wall sounds wrong today?', tries: 1, wrong: 'They go up all the same. In the afternoon a cartload comes down three galleries further on. “Well, we were out of it,” says Foreman Kong. “Tomorrow you listen a little longer.”', among: [
        { id: 'left', label: 'The left one, by the ladder', tell: '“Tock,” says every wall. This one says “tock”, and then, some way behind it, somebody else says it again.' },
        { id: 'wet', label: 'The wet one', tell: 'It has dripped for as long as anybody can remember. You put your ear to it, and it is not dripping.' },
        { id: 'low', label: 'The low gallery', tell: 'You have not even knocked yet. A little dust runs down out of the roof, all by itself, like sugar.' },
        { id: 'props', label: 'The one with the new props', tell: 'The wall says nothing out of the ordinary. The third prop says “eeh”.' },
        { id: 'vein', label: 'The one with the good vein', tell: 'It rings. It rings far too well, like a jar. There is nothing behind it to stop it.' },
      ] },
      { is: 'marks', says: 'Down to the face, tell them, and come up behind them. Walk. When one runs, thirteen run, and there is one ladder.', inOrder: true, marks: [at('face', '“Tea,” you say. Nobody asks whether you are sure. They lay down their picks, side by side, and take their coats.'), at('ladder', 'You stand at the foot of it and count boots. Twenty-six. A little dust runs down the wall, and everybody looks at something else.'), at('mouth', 'Daylight. Somebody holds out a hand to you, and it is Ping. Or An.')], spoilt: { ran: 'You ran, and so everybody runs. On the ladder there are four of them on one rung. “Back,” says Foreman Kong from above, quite quietly. “All of you. And now again, like people who are going to tea.”' } },
    ],
    end: 'Thirteen men sit outside in the sun with their boots off. Behind them, inside, something says a very long word in a very deep voice. Nobody turns round. “Sugar?” says the cook.',
  },
  {
    id: `${MINE}.lamp`, title: 'Fourteen', land: A, sub: 'Foreman Kong', keep: 'a miner’s lamp with a number on it', use: { is: 'shelf', line: 'Number fourteen. The other one hangs at the mine, and this one is so that you do not forget it.' }, when: { done: [`${MINE}.shift`], hours: [5, 9] },
    asks: ['There are thirteen hooks by the mouth of the mine, each with its lamp. Whoever goes in takes his, and whoever comes out hangs it back. At night somebody comes past and counts them, and goes to bed. “You have been borrowing the cook’s,” says Foreman Kong.'],
    parts: [
      { is: 'marks', says: 'Go down with them, all the way, for one shift.', inOrder: true, marks: [{ id: 'mouth' }, { id: 'ladder' }, at('face', 'Nobody talks. All the way down there is only the boots.'), at('out', 'You have hung the cook’s lamp back. She counts spoons, and says “fourteen”, and then she looks up.')] },
      { is: 'marks', nextDay: true, says: 'And again.', inOrder: true, marks: [{ id: 'mouth' }, { id: 'ladder' }, { id: 'face' }, at('out', 'Ping has gone round you on the left. An has gone round you on the right. You gather that you are being tried out.')] },
      { is: 'marks', nextDay: true, says: 'And once more.', inOrder: true, marks: [{ id: 'mouth' }, at('hook', 'There is a fourteenth nail in the beam. It is new. A lamp hangs on it, and it has been lit.')] },
    ],
    end: 'You are holding it wrong. All thirteen of them show you how to hold it, all at the same time.',
  },
  {
    id: `${MINE}.moth`, title: 'She comes out if she wants to', land: A, sub: 'Cook Niu', gives: { skill: 'beastTaming' }, when: { hours: [17, 22] },
    asks: ['“She is not locked in,” says Cook Niu. “She has been with us since my mother’s time. She drinks sugar water, and she will not have it from me. I rattle. You are not a rattler. Put your hand down flat, and then do nothing. Most people cannot do that.”'],
    parts: [{ is: 'marks', says: 'Put your hand down flat, and do nothing.', inOrder: true, marks: [{ id: 'hand' }, { id: 'turns', after: 20, says: 'She has turned round. It took her as long as it takes other people to put on a coat.' }, { id: 'edge', after: 20, says: 'She is standing on the sill of the little door. Your nose itches.' }, { id: 'palm', after: 20, says: 'Six feet, each as light as an eyelash. She unrolls something like a watch spring and drinks. Your whole palm is glowing.' }, { id: 'cage' }], spoilt: { moved: 'You moved. It was only your nose. She has gone back to the far side of the cage, and has her back to you. Try again when she has forgotten it.' } }],
    end: 'She stays until the sugar water is finished, and a little longer. Then she climbs back into the cage, which nobody has ever shut, and sits down on the side from which one goes in.',
  },
  {
    id: `${MINE}.warm`, title: 'Since last winter', land: A, sub: 'The last wall of all', gives: { insight: 'fire' }, when: { realm: 3 },
    asks: ['They dry their socks here. Nobody has thought anything of it. “A warm wall,” says Foreman Kong, “is a warm wall.” But you have a hand on it, and your hand does not agree.'],
    parts: [
      { is: 'marks', says: 'Listen to it by day, and again at night.', inOrder: true, marks: [{ id: 'day', hours: [8, 18], says: 'Warm. You count to eleven, and it is a little warmer. You count to eleven, and it is a little less.' }, { id: 'night', hours: [22, 5], says: 'At night it takes twenty. Whatever it is, it sleeps when it is dark. It has no way of knowing that it is dark.' }] },
      { is: 'marks', nextDay: true, says: 'Take the socks down and knock, once, as they do every morning.', inOrder: true, marks: [{ id: 'knock' }, { id: 'answer', after: 30, says: 'It stops. For a long time there is nothing there but stone. And then something on the other side says good morning to the wall, once, exactly as they do it. It has been listening to them for a year.' }] },
      { is: 'choose', says: 'Two arm’s lengths, perhaps. They will be through by the winter.', options: [
        { id: 'stop', label: 'Ask the foreman to dig elsewhere', says: '“Because of a wall?” He puts his own hand on it, and leaves it there. “There is good stone to the west,” says Foreman Kong after a while. “I have always said so.” He has never said so.' },
        { id: 'say', label: 'Tell all thirteen what you have heard', says: 'Nobody says a word. Then An gets up, takes the little hammer, goes down, and says good night to it. They do it every evening now. They draw straws for who may.' },
      ] },
    ],
    end: 'The socks hang there again. It would have been noticed if they had not. They are dry in half the time now, and nobody can tell you why.',
  },
];

const WATER: Task[] = [
  // ---- Willowmere town
  {
    id: `${LAKE}.papers`, title: 'Minutes of a wet night', land: W, sub: 'Elder Su, who is against it', when: { realm: 2, done: ['willowmere:sluiceUnderTheDyke.gates'] },
    asks: ['“You have read what the clerk wrote,” says Elder Su. “He wrote it up there, in the wet. We were sitting down here, in the dry, and we wrote as well. It has been put away under ‘Drains’.” She has got the key round her neck. “I was the youngest. I took the minutes.”'],
    parts: [
      { is: 'marks', says: 'It has got wet twice since. Hang it up to dry, in the reading room, sheet by sheet.', marks: marks('sheet1', 'sheet2', 'sheet3'), need: 3, holding: 'wetPaper' },
      { is: 'solve', nextDay: true, says: 'Nobody has numbered them. Put the night in order.', right: ['bell', 'runner', 'vote', 'carts'], wrong: '“No,” says Elder Su. “It would have been a better night, that way round.”', turns: [
        { id: 'vote', label: '“Agreed, by five to one: it broke.”' }, { id: 'carts', label: '“Blankets for eleven houses. By morning.”' }, { id: 'runner', label: '“He has opened it, he says. He drips.”' }, { id: 'bell', label: '“Third bell. Water at the market steps.”' },
      ] },
    ],
    end: '“Eleven houses, or two hundred and eighty,” says Elder Su. “He had done the sum. We only had to say thank you. And we said that it broke.” She takes her pen, wets it, and after sixty years strikes out one word, and writes another over it. “The one was me,” she says. “I had a cough.”',
  },
  {
    id: `${LAKE}.floating`, title: 'The market that will not wait', land: W, sub: 'Boatwoman Ke', when: { hours: [6, 11], every: { days: 7, on: 2 } },
    asks: ['On this one morning of the seven there is no water to be seen in the middle canal, only boats. “They do not stop,” says Boatwoman Ke. “One drifts past them, and they drift past one, and in between one has bought a cabbage. Four things. Whoever comes home with four has understood it.”'],
    parts: [{ is: 'marks', says: 'Four things, from hand to hand, before it has all gone by.', need: 4, within: 150, marks: [
      at('lotus', 'You get your lotus root, and the woman in the other boat gets your hat. It takes two bridges until that is put right.'),
      at('duck', '“Hold this,” says somebody. It is a duck. You were not going to buy a duck. You have been made very aware of that by the duck.'),
      at('tea', 'A kettle goes past, with a man round it. You drink standing, and hand the cup back over three boats.'),
      at('thread', '“Which red?” There are four reds. The boat is drifting. “That one!” It was a good red.'),
      at('letter', 'A scribe writes for whoever holds his boat fast. You have held it for the whole of “Dear Mother”.'),
      at('tang', 'Old Mother Tang has already packed up. She looks at you. Then she unpacks it all again, every jar, and behind her the whole canal stands still.'),
    ], spoilt: { fell: 'It is not deep. Everybody has told you that now. Dry your sleeves, and begin again from the steps.' } }],
    end: 'By noon there is only water there, and one cabbage leaf going round and round. “So,” says Boatwoman Ke, and looks into your basket, and takes the half of it out again. “That is for the boat,” she says. “It has carried you very nicely.”',
  },
  {
    id: `${LAKE}.lock`, title: 'A very slow stair', land: W, sub: 'Lock Keeper Pei', again: true, when: { hours: [6, 20] },
    later: { asks: ['Another barge wants to go up. “Below first,” says Lock Keeper Pei. “Then the little door. Then one waits. Everybody forgets that one waits.”'], ends: ['She goes out at the top with a load of pots, and not one of them has fallen over.', 'The bargeman has slept through it. He asks you when they are going to start.', 'Three ducks have come up with her. They do that every day, says Pei, and then they fly down again.'] },
    asks: ['A barge wants to go up. It is loaded with roof tiles, and with a grandmother. “It is always the same,” says Lock Keeper Pei. “Only it is not always the same barge. She has got to be lifted, and she has got to not notice.”'],
    parts: [
      { is: 'solve', says: '“Water only ever goes down. So first you see to it that it cannot get out below. Then you let it in from above, by the little door, or you have got a waterfall with a barge in it. And the big door opens by itself, when it is as high on this side as on that.”', right: ['shutLow', 'little', 'openHigh'], wrong: 'It goes everywhere it should not. The barge turns once right round. Somebody on board says that they are quite all right. Begin again with the gate below.', turns: [
        { id: 'openHigh', label: 'Open the big gate above' }, { id: 'little', label: 'Open the little door above' }, { id: 'shutLow', label: 'Shut the gate below' }, { id: 'openLow', label: 'Open the gate below' },
      ] },
      { is: 'marks', says: 'Now hold the rope, and give, as it rises.', inOrder: true, marks: [{ id: 'rope' }, { id: 'half', after: 15, says: 'A row of wet stones, and another, and another. They sink past you as if it were they who were moving.' }, { id: 'top', after: 15 }], spoilt: { tight: 'The rope was too tight, and the barge is hanging by it like a picture. Let it all down again, slowly, and begin once more.' } },
    ],
    end: 'The grandmother has a hat on now, and is looking about her. “Are we going up soon?” she says. Lock Keeper Pei looks at you, and you look at him. Neither of you says a word.',
  },
  {
    id: `${LAKE}.squeak`, title: 'The haunted bridge', land: W, sub: 'Teacher Meng', when: { hours: [18, 24] },
    asks: ['“Nine of them have written that it is a drowned bride,” says Teacher Meng, “and I have given them all good marks, because they wrote it so well. But now they will not go home over it. Would you find out? And if it should be a bride, then be polite.”'],
    parts: [
      { is: 'marks', says: 'Go and stand on it in the dark.', inOrder: true, marks: [at('step', '“Weep,” says somebody, clearly.'), at('step2', 'You take your foot away. “Weep.” You put it down again. “Weep.” You go on doing it rather longer than would have been needed.'), at('under', 'You climb down with a lamp. It is the seventh plank. The nail has gone, and it goes up and down on the crossbeam like a fiddle bow. In the gap a pair of swallows are sitting, and they are very tired.')] },
      { is: 'marks', nextDay: true, says: 'You have to tell the elders. One of them is for it.', marks: [{ id: 'hall', hours: [8, 18], says: '“A nail!” says Elder Wen. “I am for a nail.” “I am against,” says Elder Su. “My mother came home over that bridge every night, and I heard that it was she. What do I want with a bridge that says nothing?”' }, { id: 'home' }] },
    ],
    end: 'It was put to the vote. The plank stays. The swallows get a board, and the children have written it all out again, with a nail in it. It was not half so good. On the way home they now jump on it, all thirty-one of them, one after another.',
  },

  // ---- Reed Landing
  {
    id: `${REED}.eels`, title: 'Up to the shoulder', land: W, sub: 'Eel Woman Bian', again: true, gives: { skill: 'fishing' }, when: { hours: [4, 9] },
    later: { asks: ['“He has moved,” says Eel Woman Bian. “Third hole from the willow. Sleeve up.”'], ends: ['It is a small one. She holds it up, laughs at it, and lets it go.', 'This one goes into the basket and stays there. “Soup,” says Eel Woman Bian.', 'You have him, and then you have only the slime. She says that it counts.'] },
    asks: ['There is a hole in the bank, under water, and it is the width of your arm. “He is at home,” says Eel Woman Bian. “I can tell from the mud. You go in slowly, as if you had lost a ring. When he touches you, you do nothing. When he has got used to you, then you do something.”'],
    parts: [{ is: 'marks', says: 'As if you had lost a ring.', inOrder: true, marks: [{ id: 'wrist' }, { id: 'elbow' }, { id: 'touch', after: 10, says: 'Something goes along your forearm that has neither a beginning nor an end.' }, { id: 'hold', after: 15, says: 'He has put his chin into your palm. Now.' }, { id: 'basket' }], spoilt: { grabbed: 'You grabbed. You have a handful of mud, and a very good idea of how big he was. Begin again at the next hole.', screamed: 'They heard that in Goosewater. He did not even hurry. Begin again at the next hole.' } }],
    end: 'You have him. You have him, no, you have him. He goes into the basket. Eel Woman Bian looks at the size of him, and then puts him back, because he is somebody’s father. “It is about the arm,” she says. “Your arm knows it now.”',
  },
  {
    id: `${REED}.windows`, title: 'A lamp for whom?', land: W, sub: 'Mr Peng, of Low Water', gives: { insight: 'light' }, when: { hours: [19, 23] },
    asks: ['“I noticed it on the first evening,” says Mr Peng. “In your village they put a light in the window on the lake side, and there is nobody out there. I did not like to ask. One does not, when one is only passing through.” It has been sixty years. “I have never seen it from the water,” he says.'],
    parts: [
      { is: 'marks', says: 'Row out with him.', inOrder: true, marks: [at('boat', 'He sits down in the bow with his hat on his knees, like somebody at a play.'), at('out', '“Further,” says Mr Peng. “Not yet. Further.”'), { id: 'turn', hours: [19, 24], says: 'You turn the boat. There is no village any more. There is only the row of lights, all of one height, and it goes along the shore, and then does not stop. In the water it goes on.' }] },
      { is: 'marks', says: 'Row after them.', inOrder: true, marks: [at('roofs', 'Straight on from the last window, below you, there is a roof. And another. They are standing in one line with the lamps.'), { id: 'still', after: 15, says: '“It was one street,” says Mr Peng. “It was one long street, and we have the half of it that is left. They are lighting it for the rest.”' }, { id: 'landing' }] },
    ],
    end: 'He does not say anything on the way back. On the landing he puts on his hat. “We had a lamp in the window, too,” he says, “on the lake side. My mother always lit it. I had thought that it was so that we could see.”',
  },
  {
    id: `${REED}.lamp`, title: 'The seventh window', land: W, sub: 'Shu Yin’s mother', keep: 'a wick, cut crooked', use: { is: 'shelf', line: 'One is supposed to cut them straight. They tell you so every time.' }, when: { done: [`${REED}.windows`], hours: [16, 22] },
    asks: ['There are twenty-three windows on the lake side, and a light in twenty-two. The seventh belongs to a house that has been let to nets. “I do it if I think of it,” says Shu Yin’s mother. “It would be better if it were somebody’s. A lamp notices that.”'],
    parts: [
      { is: 'marks', says: 'Clear a place for it, and light it when it gets dark.', inOrder: true, marks: [at('nets', 'Behind the nets there is a sill. It has a round mark in it, a finger deep.'), { id: 'lit', hours: [17, 23], says: 'The mark is just the size of the lamp. Out on the water something answers. It is only the glass of the sixth.' }] },
      { is: 'marks', nextDay: true, says: 'And tomorrow.', marks: [{ id: 'lit2', hours: [17, 23], says: 'You are not the first today. Somebody has already filled it.' }] },
      { is: 'marks', nextDay: true, says: 'And the day after. One evening is a visit, two are a kindness.', marks: [{ id: 'lit3', hours: [17, 23], says: 'All down the shore they are being lit now, one after another. You are the seventh. You notice that the eighth waited for you.' }, { id: 'door' }] },
    ],
    end: '“There,” says Shu Yin’s mother. She has a list on the back of the door, with twenty-three names, and one of them has always been a dash. She does not ask how it is spelt. She asks whether you like eel.',
  },

  // ---- Paddyford
  {
    id: `${PADDY}.furrow`, title: 'Look at the far bank', land: W, sub: 'Ploughman Tu', gives: { skill: 'farming' }, when: { hours: [5, 12] },
    asks: ['“She does it all by herself,” says Ploughman Tu, and gives you the handles. He means the buffalo. “You are only there so that she has got somebody to talk to. Do not look down. Do not look at her. See that white stone on the other side? Look at that, until you are standing on it.”'],
    parts: [{ is: 'marks', says: 'Look at the white stone.', inOrder: true, marks: [{ id: 'begin' }, at('third', 'Behind you it sounds like somebody tearing silk. You do not turn round.'), at('frog', 'There is a frog. Right on the line, and in no hurry. The buffalo has stopped by herself, and you both look at the white stone until he has gone.'), at('stone', 'You are standing on it.'), { id: 'look' }], spoilt: { looked: 'You looked at the plough. It looked back at you. The furrow has a knee in it now, and one can see it from the road. Begin at the edge once more.' } }],
    end: 'Now you may turn round. It lies there as if drawn with a ruler, and in the middle is a small, polite bend. Ploughman Tu walks along it. “I would not have gone round the frog,” he says. And after a while: “I would have.”',
  },
  {
    id: `${PADDY}.pots`, title: 'Five pots, and one of them is lunch', land: W, sub: 'Mother Ji, the healer', gives: { skill: 'alchemy' }, when: { hours: [7, 19] },
    asks: ['Mother Ji has five pots on, and somebody has come running for her from the third house. “It is her first,” she says with her coat half on. “You mind those. I have told you what they are.” She has not. She tells you from the garden gate, walking backwards.'],
    parts: [{ is: 'solve', says: '“The black one off first, before it turns into tar! Then you may stir the one that smells like feet, but not until the black one is off! And into the white one the honey, last of all, when everything else has stopped!” The gate falls shut. “And the green one is lunch!”', right: ['black', 'feet', 'honey'], wrong: 'It has boiled over, and put out the fire under two others. You are standing in something. You start again from the beginning, with what is left.', turns: [
      { id: 'honey', label: 'Honey into the white pot' }, { id: 'green', label: 'Stir the green pot' }, { id: 'feet', label: 'Stir the one that smells like feet' }, { id: 'black', label: 'Take the black pot off' },
    ] }],
    end: 'She comes back in the evening, with her sleeves up and no coat. “A girl,” says Mother Ji. “As long as a pike, and furious.” She goes from pot to pot, and puts a finger into each. Then she gets out two bowls, and you find out that lunch was the best of the five.',
  },
  {
    id: `${PADDY}.ford`, title: 'Where the stones are today', land: W, again: true, gives: { body: true }, when: { hours: [6, 20] },
    later: { asks: ['The last nine have moved again in the night. Somebody has stuck a twig in the bank where the first of them was yesterday.'], ends: ['You are over. Behind you come four children at a run, carrying a cake.', 'There is a wet footprint on the last stone that is not yours. Somebody was up earlier.', 'The small child is standing there again. “Better,” she says.'] },
    asks: ['The first thirty-one stones are where they always are. The other nine belong to the river, and it puts them down where it likes. The children run across. They do not look at the stones, they say, they look at the water in between.'],
    parts: [{ is: 'marks', says: 'Once across, without stopping.', inOrder: true, within: 60, marks: [{ id: 'bank' }, { id: 'thirtyfirst' }, { id: 'loose1' }, { id: 'loose5' }, { id: 'far' }], spoilt: { wet: 'That one was a turtle. It is as surprised as you are. Wring yourself out, and begin again from the bank.' } }],
    end: 'On the other side a small child has watched you. “You looked at the stones,” she says. “Four times.”',
  },

  // ---- Dyke End
  {
    id: `${DYKE}.height`, title: 'Four hands and two fingers', land: W, sub: 'Aunt Duo', again: true, when: { hours: [5, 10] },
    later: { asks: ['“Mist again,” says Aunt Duo. She has the chalk ready. “Never mind the post. What do you see?”'], ends: ['She chalks it up. A man with two buckets reads it, turns round, and goes home for a third.', 'She chalks it up. “My brother says the same,” she says. “But he used the post.”', 'She lets you write it up yourself. A little boy tells you that your four looks like a chair.'] },
    asks: ['The post stands down by the reeds, and in the morning there is mist on it. “You do not need the post,” says Aunt Duo. “The post is for visitors. One can see from everything else how high it stands. Look about you, and then tell me what I am to put on the board.”'],
    parts: [{ is: 'guess', says: 'How does the water stand today?', tries: 2, wrong: '“Then we should all be standing on the table,” says Aunt Duo. “Look at what is wet, and what is only damp.”', among: [
      { id: 'three', label: 'Three hands, and falling', tell: 'The lowest step has come out. It is still dark, and a snail is standing on it and looking about.' },
      { id: 'four', label: 'Four hands, and holding', tell: 'The step is just wet. The duckweed lies against it in a clean green line, and does not move away from it, or up.' },
      { id: 'fourTwo', label: 'Four and two fingers, and rising', tell: 'The moorhen is carrying twigs. She has put a second floor on her nest since yesterday, and does not have the time to be frightened of you.' },
      { id: 'five', label: 'Five hands, and rising', tell: 'The voles have moved. They are sitting in the alder with their whole family, and make room for you.' },
      { id: 'two', label: 'Two hands: somebody has opened a gate', tell: 'There are fish lying in the grass, and a heron who cannot make up his mind.' },
    ] }],
    end: 'She chalks it up on the board by the pump. All through the morning people come past with buckets and read it, and say it to each other instead of “good morning”. By noon the whole village has said what you saw.',
  },
  {
    id: `${DYKE}.patch`, title: 'A spade with a name on it', land: W, sub: 'Aunt Duo', keep: 'a brass tag off a spade', use: { is: 'shelf', line: 'The spade hangs at Dyke End. This is only so that you know, when it rains at night, that you are missed.' }, when: { done: [`${DYKE}.height`], sky: ['rain'] },
    asks: ['It has been raining since noon. Somebody is going from door to door and knocking, twice each time, not loudly. Behind every door somebody is putting on their boots. “By the alder,” says Aunt Duo. She gives you a spade and does not look at you. “It is only sweating. But it is sweating brown.”'],
    parts: [{ is: 'marks', says: 'Clear water is only water. Brown water is the dyke.', holding: 'spade', inOrder: true, within: 240, marks: [at('spot', 'You can see it by the lantern. It is no wider than a finger, and it is brown.'), at('sods', 'Sods, grass side down. They come along the whole row from hand to hand, and nobody says anything but “here”.'), at('ring', 'You do not stop it up. You build a wall round it, so that it can stand in its own water until it is tired. The old man beside you shows you with his foot.'), at('clear', 'It is running clear. All along the dyke somebody passes it on: clear. Clear. Clear.'), { id: 'top' }], spoilt: { slipped: 'The sod went, and you after it. Two people have got you by the collar before you know it. Begin again. Quickly.' } }],
    end: 'It is getting light, and they are all standing on top and looking at the field, where there is no water. Somebody says that the beans could have used it. The next day there is a twenty-third nail in the shed. Aunt Duo has asked you, twice, how you write your name.',
  },
  {
    id: `${DYKE}.kang`, title: 'He does not know anything', land: W, sub: 'Old Kang, by the third water mark', when: { done: ['willowmere:sluiceUnderTheDyke.gates', `${DYKE}.height`], hours: [6, 20] },
    asks: ['“I do not know anything about it,” says Old Kang. You had only said good morning. He is sitting by the mark that has no year. He has a cushion there. Beside it there is a second cushion, and it is flat, and you had been about to sit down on it.'],
    parts: [
      { is: 'marks', says: 'Sit down on the grass.', inOrder: true, marks: [{ id: 'grass' }, { id: 'quiet', after: 30, says: 'He says nothing. You say nothing. When you get up he says, “Tomorrow it is going to be fine.” It sounds as if it had cost him something.' }] },
      { is: 'marks', nextDay: true, says: 'Tomorrow it is fine.', inOrder: true, marks: [{ id: 'grass2' }, { id: 'quiet2', after: 30, says: '“It takes two,” says Old Kang all at once. “That wheel. Nobody has ever thought of that. They all read ‘I opened it myself’. One man cannot do it. I have wondered for sixty years when somebody was going to try to turn it.”' }] },
      { is: 'marks', nextDay: true, says: 'And once more.', inOrder: true, marks: [{ id: 'grass3' }, { id: 'quiet3', after: 30, says: '“I was ten. I held the lamp, and then I did not hold the lamp. He said, you go home, and you were never here. And I went home. And I was never there. Every evening he came and sat down with me, and we did not speak of it, until he died.”' }, { id: 'up' }] },
    ],
    end: 'He takes the flat cushion, beats it out over his knee, and it does no good at all. “Four hands,” says Old Kang. He is waiting. “And falling,” you say. “Yes,” he says. He has put it down again beside him, on your side.',
  },

  // ---- Millrace
  {
    id: `${MILL}.start`, title: 'WHEEL!', land: W, sub: 'Miller Hao, who is deaf from it', when: { hours: [5, 19] },
    asks: ['Miller Hao shows it to you with his hands. He holds up a stone that is not there. He opens a gate that is not there. He lets something down, by a hair, by another hair. Then he claps his hands over his ears and laughs. His wife looks round the door. “He did the thing with the ears,” she says. “He likes you.”'],
    parts: [{ is: 'solve', says: '“He means,” says Mrs Hao, “that if the stones lie on each other when she starts, you get a spark and a new roof. And no corn until she is going, or it will only sit there. And the stone comes down last. By a hair. He always does the hair twice.”', right: ['lift', 'gate', 'corn', 'lower'], wrong: '“NO!” shouts Miller Hao, and has already got his shoulder under the lever. It smells of singeing. He pats you on the head, and shows you it all from the start.', turns: [
      { id: 'corn', label: 'Let in the corn' }, { id: 'lower', label: 'Let down the stone, by a hair' }, { id: 'gate', label: 'Open the gate' }, { id: 'lift', label: 'Lift the stone' },
    ] }],
    end: 'First the floor trembles, and then the beams, and then you. Out of the chute something comes that is as warm as bread. Miller Hao rubs it between finger and thumb, with his eyes shut. He holds up one finger. Then, after some thought, half of another. “One and a half!” says his wife. “I got one, at the wedding.”',
  },
  {
    id: `${MILL}.race`, title: 'Before the leaves get there', land: W, sub: 'Mrs Hao', again: true, when: { hours: [5, 10] },
    later: { asks: ['The three rakes are full again. “From the top,” says Mrs Hao, “and mind the second step, he has been at it with the oil can, he oils everything, he has oiled the cat.”'], ends: ['Leaves, a ladle, and half a chair. Mrs Hao takes the ladle.', 'A shoe, and it is a right one. Mrs Hao turns it over and over. “Well, that is no use to anybody,” she says.', 'The moorhen again. She bites you, and goes round to the top to do it once more.'] },
    asks: ['In front of each of the three mills there is a rake in the water, to catch whatever is not water. “By morning they are full,” says Mrs Hao. “And if you do the lowest one first, it is full again by the time you have done the highest. He has explained that to every apprentice we have ever had. I heard it. Dyke End heard it.”'],
    parts: [{ is: 'marks', says: 'From the top down, before the wheels stand still.', holding: 'rake', inOrder: true, within: 100, marks: [{ id: 'top' }, { id: 'topSide' }, { id: 'second' }, { id: 'secondSide' }, { id: 'third' }], spoilt: { fell: 'There are three jumps, and you have done the first. A wheel has been stopped for you. Everybody can hear that it has been stopped. Begin again at the top.' } }],
    end: 'Leaves, a branch, a shoe, and a very cross moorhen. The shoe is a left one. Mrs Hao puts it with the others. “They come down from the joining waters,” she says. “I collect them, and when I have a dozen I send them back up. The monks are so pleased.”',
  },
  {
    id: `${MILL}.key`, title: 'The third mill', land: W, sub: 'Mrs Hao', keep: 'the key to the third mill', use: { is: 'opens', at: `${MILL}.third`, says: 'It turns twice. You lay your hand on the door before you open it. It is warm, and it is humming, and you knock.' }, when: { done: [`${MILL}.start`, `${MILL}.race`], hours: [6, 20] },
    asks: ['Two of the mills run, and the third is locked. “That one is let,” says Mrs Hao. She lays a finger on her lips, which nobody has ever needed to do in this house. “He goes there in the evening. He thinks that I do not know. He cannot hear them, you see. He leans on the door.”'],
    parts: [{ is: 'marks', says: 'Go with him in the evening.', inOrder: true, marks: [{ id: 'path', hours: [17, 21] }, { id: 'lean', hours: [17, 21], says: 'He has put his forehead against the wood, and both his hands. He takes you by the sleeve and pulls you beside him. First it is nothing. Then it goes through your forehead, down into your teeth, like a very large cat.' }, { id: 'stay', after: 20, says: '“TWELVE YEARS,” says Miller Hao. For him it is a whisper. A bird has flown up. “THEY NEVER STOP. IT IS THE ONLY MILL THAT I CAN STILL HEAR.”' }, { id: 'home' }] }],
    end: 'The next morning there is a key beside your bowl. It is new, and has been filed by somebody who has all the time in the world. His wife turns it over and over. “Well,” she says. “Well, I never.”',
  },
  {
    id: `${MILL}.bees`, title: 'What they grind in there', land: W, gives: { item: 'dark_honey' }, when: { done: [`${MILL}.key`], hours: [8, 18] },
    asks: ['It is as dark in there as in a pocket, and it is warm. They have built from the beam down into the hopper, and out of the hopper down the chute, as if they had read how a mill works. At the bottom, where the flour comes out, stands a sack. Somebody has put it there on purpose.'],
    parts: [{ is: 'marks', says: 'One step at a time. Whoever breathes on them has said something.', inOrder: true, marks: [at('hopper', 'The combs hang in the hopper, one behind another, like coats at a feast.'), { id: 'still', after: 20, says: 'One walks across your lip. She has something else to do.' }, at('chute', 'A comb has broken off up there, long ago, and is lying in the chute. Drop by drop it runs down the way that the flour went.'), at('sack', 'Under it stands Miller Hao’s good bowl, full, and beside it lies a second spoon.')], spoilt: { breath: 'You breathed out. The humming has gone up by half a tone. Go out again backwards, slowly, and wait until it has come down.' } }],
    end: 'It is nearly black, and it tastes of the whole hillside, and a little of flour. You eat it standing. Then you wash the second spoon in the race and put it back where it was.',
  },

  // ---- Goosewater
  {
    id: `${GOOSE}.names`, title: 'Cloud and Other Cloud', land: W, sub: 'Douzi, who is seven', when: { hours: [7, 18] },
    asks: ['“You have got to be able to tell them apart,” says Douzi, “or they are offended.” There are fifty-nine of them. They are white. They all look at you out of the side of their heads. “It is quite easy,” says Douzi. “Aunt is the one who looks like an aunt.”'],
    parts: [
      { is: 'marks', says: 'He introduces you.', inOrder: true, marks: [at('cloud', '“This is Cloud. She always stands in front of the others, because of the view.”'), at('other', '“This is Other Cloud. She stands behind Cloud, and she does not like it.”'), at('aunt', '“This is Aunt. She has one grey feather, and she knows everything.”'), at('general', '“And that is the General. He has been in a fight with a bucket.”')] },
      { is: 'solve', nextDay: true, says: '“Now you,” says Douzi the next day. He has got them mixed up on purpose. One is standing in front with her neck stretched out. One is looking past her, crossly. One has just counted you. And one is walking in a circle round the well bucket. In that order.', right: ['cloud', 'other', 'aunt', 'general'], wrong: 'The goose that you have spoken to looks round to see whom you mean. “Oh dear,” says Douzi. “Say sorry. And from the beginning.”', turns: [
        { id: 'aunt', label: '“Aunt.”' }, { id: 'general', label: '“General.”' }, { id: 'other', label: '“Other Cloud.”' }, { id: 'cloud', label: '“Cloud.”' },
      ] },
    ],
    end: '“And the other fifty-five tomorrow,” says Douzi. You look at the fifty-five. They look at you. Now that you come to see it, that one there is really very like a tax inspector.',
  },
  {
    id: `${GOOSE}.evening`, title: 'They only thought that they would', land: W, sub: 'Douzi, with a stick that he does not use', again: true, gives: { skill: 'beastTaming' }, when: { hours: [17, 21] },
    later: { asks: ['“They are right at the far end today,” says Douzi. “Do not look at them. They do not like it when you look at them.”'], ends: ['They go in, Cloud first. Douzi leaves the gap, and shuts the gate.', 'One of them has stopped to look at your shoe. “That is Aunt,” says Douzi. “She wants to know what they cost.”', 'Douzi counts them twice, because he has got a new number and would like to use it.'] },
    asks: ['In the evening the flock comes in. “You must not drive them,” says Douzi. “If you drive them, they are being driven. You go along behind, and a little to the side, and look as if you were going home yourself. Then they think, home, that is an idea.”'],
    parts: [{ is: 'marks', says: 'Look as if you were going home.', inOrder: true, marks: [{ id: 'meadow' }, { id: 'willow', after: 10 }, { id: 'puddle', after: 10, says: 'They have stopped at the puddle. You look at the sky, and think about supper. So do they.' }, { id: 'gate' }], spoilt: { ran: 'You walked a little too fast. Fifty-nine geese have remembered an appointment on the far side of the meadow. Go round behind them, slowly, and begin again.' } }],
    end: 'They go in by the gate in single file, as if they had bought tickets. Douzi counts them with one finger. At the end he waits a little, finger in the air. Then he shuts the gate. “We always leave a gap,” he says. “It is only manners.”',
  },
];

// ---- The other fourteen lands
const D = 'redDust', B = 'blackwindMarsh', E = 'emberWastes', F = 'frostpeak', K = 'kunlun', M = 'mirageSands', C = 'leviathanCoast', V = 'soulValley', J = 'venomJungle', I = 'thousandIsles', G = 'ghostlightFens', X = 'fallenBattlefield', P = 'cloudpiercer', S = 'southernWilds';
/** A tale for the storyteller of Cloudrest: how they tell his story here. */
const TALE = { is: 'set', set: 'tales' } as const;

const FAR: Task[] = [
  // ---- Red Dust
  {
    id: `${T.dustCity}.cloth`, title: 'Which wind is on the table', land: D, sub: 'Landlady Rong', again: true, when: { hours: [7, 20] },
    later: { asks: ['The table is red again. “Look first,” says Landlady Rong. “They have put money on it at table four.”'], ends: ['You wring out the cloth. At table four somebody pays somebody else.', '“I could have told you that,” says a man with a mule whip. He had said something else.', 'She shakes the cloth out on the other side of the street. Most of it is back before she is.'] },
    asks: ['“Before you wipe it,” says Landlady Rong, “look at it. At table four they have been quarrelling since the spring about where it comes from.” The tables stand out in front, five of them. The dust on them is not an hour old.'],
    parts: [
      { is: 'guess', says: 'Which wind has been sitting here?', tries: 2, wrong: '“Then it would lie on the other side of the teapot,” says somebody at table four. They have all turned round.', among: [
        { id: 'west', label: 'The west wind', tell: 'It is coarse and yellow, and lies thickest at the table’s eastern edge, as if it had been stopped there.' },
        { id: 'north', label: 'The north wind', tell: 'It is as fine as flour, and it is cold. There is a little of it even under the cups.' },
        { id: 'south', label: 'The south wind', tell: 'Among the red there are tiny black husks. Somebody is threshing, where that comes from.' },
        { id: 'mules', label: 'No wind: the mules, rolling in the yard', tell: 'There are short grey hairs in it, and it smells of somebody who has been enjoying himself.' },
        { id: 'none', label: 'No wind: somebody shook out a coat', tell: 'It lies in a ring round one chair, and on that chair not a grain.' },
      ] },
      { is: 'marks', says: 'Now wipe them, all five. It is the dust that begins again at the first one while you are at the last.', holding: 'cloth', within: 75, marks: [at('table1', 'Red. Then brown. Then, for the space of a breath, a table.'), at('table2', 'Somebody lifts his bowl, lets you wipe under it, and sets it down again, all without stopping talking.'), at('table3', 'A child has drawn a camel in the dust. You wipe round the camel.'), at('table4', 'Table four. Eight elbows go up all at once. They are used to it.'), at('table5', 'This one has one short leg, and it tips the dust into your sleeve. It has been doing that for years.')] },
    ],
    end: 'She goes along behind you with a finger. By the time she has got to the last table there is already some more on the first. “East,” she says, without looking.',
  },
  {
    id: `${T.ochre}.which`, title: 'Seven sisters', land: D, sub: 'Well Warden Chang', when: { hours: [5, 20] },
    asks: ['The well warden has hurt his tongue on hot soup, and three buckets are standing there which somebody has taken out of the row. “They have to go back,” he says with some trouble. “Every bucket knows only her own well. If one mixes them up, they sulk.”'],
    parts: [{ is: 'solve', says: '“Big Sister gives a lot, so her rope is worn right through on one side. Aunt Sour eats iron, so look at her hoops. And the Little One is so deep that her rope has never got dry.” In that order: Big Sister, Aunt Sour, the Little One.', right: ['worn', 'rust', 'moss'], wrong: 'From below comes a noise like somebody pushing away a plate. He holds up both hands: from the beginning.', turns: [
      { id: 'moss', label: 'The bucket whose rope is green' }, { id: 'worn', label: 'The bucket with the frayed rope' }, { id: 'rust', label: 'The bucket with hoops like lace' },
    ] }],
    end: 'He tries all three with the tip of his tongue, and nods three times. “My father,” he says, “once gave a bride a cup from Aunt Sour. By mistake. They have been married for forty years. She says it cannot get any worse.”',
  },
  {
    id: `${T.maple}.red`, title: 'A red that one has chosen', land: D, sub: 'Dyer Mei', keep: { early: 'a ribbon, a thoughtful red', late: 'a ribbon, a red with no doubts' }, use: { early: { is: 'shelf', line: 'In the morning it is nearly brown. In the evening, with a lamp on, you would swear that it was looking at you.' }, late: { is: 'shelf', line: 'It is so red that everything next to it seems to be on its way to somewhere else.' } }, when: { hours: [8, 18] },
    asks: ['“There is a moment for taking it out,” says Dyer Mei, “and it is a different one for everybody. If I take it out, it is my red.” In the vat something is going round very slowly. She gives you the stick.'],
    parts: [
      { is: 'marks', says: 'Leaves, water, and patience.', inOrder: true, marks: [{ id: 'leaves', says: 'Not the red leaves. The ones that are just about to be.' }, { id: 'stir', after: 15 }, { id: 'lift', after: 20, says: 'You lift it with the stick. It is a red. It is one of several.' }] },
      { is: 'choose', says: '“Now?” says Dyer Mei. She is not going to help you.', options: [
        { id: 'early', label: 'Now', says: 'It comes out quiet, with something brown behind it, like a person who has thought about it first.' },
        { id: 'late', label: 'Not yet', says: 'You wait until it is nearly too late. It comes out shouting.' },
      ] },
    ],
    end: 'She cuts a strip from the end of it for you, and hangs the rest in the window. She does not say whether it is good. She moves two others out of the way for it.',
  },
  {
    id: `${T.kiln}.stamp`, title: 'The fourth row from the top', land: D, sub: 'Brickmaker Huo', when: { hours: [6, 18] },
    asks: ['“Every brick in the city has got somebody’s thumb on it,” says Brickmaker Huo. “On the under side. Nobody knows that. They walk past it all their lives.” He gives you a frame, a lump of red clay, and a stick to wipe it off with.'],
    parts: [
      { is: 'marks', says: 'Make one.', inOrder: true, marks: [{ id: 'throw', says: 'You throw it in. One has to mean it, or there are holes in the corners.' }, { id: 'wipe' }, { id: 'thumb', says: 'Your thumb goes in as far as the nail. It fits.' }], spoilt: { dropped: 'It has landed on its corner, and is no longer a brick. It might be a hat. He wipes out the frame for you. Begin again.' } },
      { is: 'marks', nextDay: true, says: 'It has been in the fire overnight. Fetch it out.', inOrder: true, marks: [{ id: 'kiln' }, { id: 'ring', says: 'He holds it by one corner and knocks on it. It rings like a bowl.' }, { id: 'cart' }] },
    ],
    end: 'It goes on to the cart with four hundred others, and at the first bend you can no longer tell which it is. “South wall,” says Brickmaker Huo. “They need some there. If ever it is raining, and you are leaning against it, then perhaps.”',
  },
  {
    id: `${T.cinna}.hands`, title: 'Until the water stays clear', land: D, sub: 'Pit Nurse Nuan', gives: { karma: 1 }, when: { hours: [15, 21] },
    asks: ['The shift is coming up. Nobody wants to wash. They want their supper. “They do not listen to me any more,” says Nurse Nuan. “They have known me too long. You are new. Stand by the trough, and do not let anybody past. You need not be nice.”'],
    parts: [
      { is: 'marks', says: 'Seven men, and one trough.', inOrder: true, marks: [{ id: 'first' }, { id: 'big', says: 'The big one says that he has washed. You look at his hands. He looks at his hands. He goes back.' }, { id: 'last' }] },
      { is: 'choose', says: 'The last one is a boy, perhaps fourteen. He has got red lips. “I only licked my finger,” he says. “It was for turning the page.”', options: [
        { id: 'nurse', label: 'Call her', says: 'He looks at you as if you had hit him. She gives him milk, a great deal of it, and then charcoal, and then more milk.' },
        { id: 'sit', label: 'Sit down with him, then call her', says: 'It was a book about ships. He tells you as far as the storm. Then she comes, with the milk.' },
      ] },
    ],
    end: 'He is not going down again. He was not told so. His lamp was simply hanging in the kitchen the next morning, and beside it an apron. In the evening you hear him reading to the others, from the storm onwards. He turns the pages with a spoon.',
  },
  {
    id: `${T.saltGate}.tale`, title: 'As it was, and as it was', land: D, sub: 'The toll sisters', keep: 'the tale, as Saltgate tells it', use: TALE, when: { hours: [11, 14] },
    asks: ['Round noon both of them are at the gate. You have asked for the story about the woman who shut a door. They have both taken a breath. “It was autumn,” says the older. “It was a green door,” says the younger. “It was not a door,” says the older. “It was a gate.”'],
    parts: [
      { is: 'marks', says: 'Listen to the one, and then to the other. They are ten steps apart, and will not come nearer.', inOrder: true, marks: [{ id: 'older', says: '“She kept this gate. She said, I shut it at sundown. And at sundown she shut it. He came with the last cart and was one cart’s length too late. She heard him. Rules are rules.”' }, { id: 'younger', says: '“She waited until it was dark! With her hand on the bar! That is what my sister leaves out. She always leaves it out.”' }] },
      { is: 'solve', says: 'Tell it to both of them, so that neither interrupts.', right: ['sun', 'hand', 'bar', 'cart'], wrong: '“No,” they say, both at the same time. It is the first thing on which they have agreed today.', turns: [
        { id: 'cart', label: 'Then the last cart came' }, { id: 'bar', label: 'She let the bar fall' }, { id: 'hand', label: 'She stood there with her hand on it' }, { id: 'sun', label: 'The sun went down' },
      ] },
    ],
    end: 'Neither of them says anything. “And it was cold,” says the younger, in the end. “Yes,” says the older. “That it was.” She has let a mule through and forgotten the toll.',
  },
  {
    id: `${T.rest}.loads`, title: 'What the animal will not have', land: D, sub: 'Stable Boy Gan', again: true, gives: { skill: 'beastTaming' }, when: { hours: [4, 9] },
    later: { asks: ['They are standing there already in the dark. “He has asked for you,” says Stable Boy Gan. “He would not blow himself up like that for just anybody.”'], ends: ['They go off in a long line. Gan waves until the last one is round the corner.', 'Gan writes it on the strap. That side of the strap is full, and he turns it over.', 'The driver says that he could have told you that. The animal looks at the driver.'] },
    asks: ['Before the sun is up they stand there in a row and wait to be loaded, and one of them has something against it. That one is yours. “You will not find out what by looking at his face,” says Stable Boy Gan. “He has got the same face as yesterday. Look at the rest.”'],
    parts: [{ is: 'solve', says: 'He has blown himself up like a frog, and will hold his breath for as long as he can. He is resting his left hind foot on its tip. One ear is pointing at the pots. How do you load him?', wrong: 'He has put his foot on yours. He is not being unkind. He is leaving it there until you have thought it over. Then he shakes, once, and everything is lying in the sand. From the beginning.', turns: [
      { id: 'left', label: 'The flour, on the left' },
      { id: 'strap', label: 'Pull the strap tight' },
      { id: 'pots', label: 'The pots, with straw between them' },
      { id: 'blanket', label: 'The blanket, without a crease' },
      { id: 'wait', label: 'Look at the sky until he breathes out' },
      { id: 'right', label: 'The salt, on the right' },
    ], right: ['blanket', 'strap', 'wait', 'strap', 'right', 'left', 'pots'] }],
    end: 'They go off in a long line, and for a while one can hear the bells. “The camel from last year,” says Stable Boy Gan, “did not want to go away from here. I wrote it down for him. They have left him with me.”',
  },
  // ---- Blackwind Marsh
  {
    id: `${T.reedmoor}.fog`, title: 'Somebody is out there', land: B, sub: 'Mother Pu', again: true, when: { hours: [17, 24] },
    later: { asks: ['“There,” says Mother Pu, and lifts the saucepan off its nail. Two steps, a stop, one step. Somebody is asking the ground each time.'], ends: ['She hangs up the saucepan, and then stands at the door a little longer, with her head on one side.', 'There is a new dent in the saucepan. She says that that was the cat.', 'Later somebody else knocks, very low down. It is a toad. Mother Pu lets him sit by the door.'] },
    asks: ['On most evenings somebody walks past the house three times, because they cannot see it. “I put a lamp out,” says Mother Pu, “and they take it for one of the other lights and walk away from it. One has to make a noise that nobody makes in the marsh. I have a saucepan. You have the legs.”'],
    parts: [{ is: 'marks', says: 'Beat it at the door, then out at the first jetty, and wait there. Whoever comes, you bring back by the straight way. In the fog every other way is a wet one.', holding: 'saucepan', inOrder: true, marks: [{ id: 'door', says: 'Bong. Out there the steps stop. You can hear somebody thinking.' }, { id: 'first', after: 12, says: 'Bong. Bong. Then there is a hand, and behind it somebody. They take hold of the saucepan, not of you. The saucepan they have heard of.' }, { id: 'warm', says: 'The door stands open, and yellow comes out of it. “Boots there, cloak there,” says Mother Pu.' }], spoilt: { lost: 'You have come away from the straight way, and there is water in your boot. Behind you somebody says “hello?” to quite another light. You beat the saucepan until you have both found the door. Now again.' } }],
    end: 'Whoever it was sits by the stove and holds the cup in both hands. They had been past the house three times. Mother Pu hangs the saucepan back on its nail. It has got a great many dents, and she knows some of them by name.',
  },
  {
    id: `${T.reedmoor}.rope`, title: 'For whoever is last', land: B, sub: 'Watchman Lei', gives: { body: true }, when: { hours: [6, 18] },
    asks: ['“The rope at the third jetty,” says Watchman Lei. “Somebody has used it to tie up a goat. It has got to be back there before dark, or somebody is going to be hanging on to nothing.” He weighs it in his hand. “And dry. A wet one is as heavy as whoever is on the end of it.”'],
    parts: [{ is: 'marks', says: 'Over the planks to the third jetty, and keep it out of the water.', holding: 'rope', inOrder: true, within: 200, marks: [{ id: 'goat', says: 'The goat has eaten half a yard. It was a long rope.' }, { id: 'first' }, { id: 'second', says: 'Here one plank is missing. One notices it with one foot.' }, { id: 'third' }], spoilt: { wet: 'It has slipped off your shoulder and is drinking. You wring it out, hang it up, sit beside it for an hour, and begin again.' } }],
    end: 'You hang it on the hook, in loops, so that one tug lets it fall. Under the hook the wood has been scratched, low down, by fingernails, a long time ago. Beside that somebody has cut: “It held.”',
  },
  {
    id: `${T.rush}.peel`, title: 'All but one strip', land: B, sub: 'Rush Peeler Cai', when: { hours: [8, 22] },
    asks: ['“It is nothing but a reed and some mutton fat,” says Rush Peeler Cai, “and half the marsh finds its way to bed by it.” She peels one while she says so, and looks at you. It lies across her knee, as white as a bone, with a green stripe.'],
    parts: [
      { is: 'marks', says: 'In one go, from top to bottom, and leave a strip.', inOrder: true, marks: [{ id: 'nail' }, { id: 'pull', after: 8, says: 'It comes off with a small sigh.' }, { id: 'fat' }, { id: 'hang' }], spoilt: { bare: 'You have taken off all of it. It is lying across your hand like a wet thread. “My son,” says Rush Peeler Cai, and gives you the next.' } },
      { is: 'marks', nextDay: true, says: 'It is dry. Light it, and see how long it lasts.', inOrder: true, marks: [{ id: 'lit', hours: [17, 24] }, { id: 'soup', after: 25, says: 'It burns with a very small flame that does not flicker. Somebody has got their soup out, and is timing you with the spoon.' }, { id: 'out' }] },
    ],
    end: '“One bowl,” they say, “and he is a slow eater.” She takes the end, still warm, and sticks it in a crack in the beam. There are hundreds in there. “First ones,” says Rush Peeler Cai.',
  },
  {
    id: `${T.cinFord}.packs`, title: 'The seventh stone', land: B, sub: 'Factor Wan', when: { hours: [8, 18] },
    asks: ['“Nine stones,” says Factor Wan, “and in thirty years I have lost eleven sacks, all of them between the sixth and the eighth. My people say that it is a spirit. I say that it is my people. You are neither. Would you go over it once, with a full sack, and tell me?”'],
    parts: [{ is: 'marks', says: 'Once across, with a sack on your shoulder.', holding: 'sack', inOrder: true, marks: [{ id: 'third' }, { id: 'sixth' }, { id: 'seventh', says: 'It tips. Not much, and only if one is carrying something heavy, and only to the left. Without a sack you would never have noticed it.' }, { id: 'under', says: 'You feel underneath. In the hollow lies a crab, as big as a plate and as red as a lacquer box. He has propped up one side of the stone, so as to have some room.' }, { id: 'bank' }], spoilt: { dropped: 'That was sack number twelve. The water is a wonderful colour. Factor Wan has turned round, so that he does not have to see it. Take another.' } }],
    end: '“A crab,” says Factor Wan. He writes it down. After a while he crosses it out again, and writes “the ford”. “I cannot put a crab in the books,” he says. “They would ask me what I pay him.”',
  },
  {
    id: `${T.eelgrass}.boats`, title: 'Four, and a cousin', land: B, sub: 'Net Mother Sha', again: true, when: { hours: [4, 9] },
    later: { asks: ['The mist is as thick as yesterday. Net Mother Sha has a bean in her hand already. “Who is first?” she says. “By the oars.”'], ends: ['She moves one bean, and will not say into which pocket.', '“And the second?” she asks at once. You had not listened to the second.', 'They tie up, all five, and talk all at the same time about who cut in front of whom.'] },
    asks: ['The five boats come in out of the mist one behind another, and before one can see them Net Mother Sha would like to know who is first. She has money on it with herself. “By the oars,” she says. “I have got old. Tell me what you hear.”'],
    parts: [{ is: 'guess', says: 'Who is in front this morning?', tries: 2, wrong: '“That is the echo,” says Net Mother Sha. “The echo has always been last.”', among: [
      { id: 'eldest', label: 'The eldest', tell: 'Long strokes, a long way apart, and not a drop is wasted.' },
      { id: 'twins', label: 'The twins', tell: 'Two pairs of oars that are quite together until one of them says something.' },
      { id: 'daughter', label: 'The daughter', tell: 'Quick, light strokes, and she bumps against every post, because she is telling somebody a story with her hands.' },
      { id: 'uncle', label: 'The uncle', tell: 'Creak, splash, cough. Creak, splash, cough.' },
      { id: 'cousin', label: 'The cousin', tell: 'You can hear hardly anything. Somebody is rowing so as not to be heard, and has forgotten that he whistles.' },
    ] }],
    end: 'The mist lets go of a bow, and then of a face. “Well then,” says Net Mother Sha. She puts one bean from the left pocket into the right. She has been playing against herself since she was a girl. At present she is losing.',
  },
  // ---- Ember Wastes
  {
    id: `${T.cinder}.water`, title: 'One ladle each', land: E, sub: 'Water Carrier Ru', gives: { karma: 1 }, when: { hours: [10, 17] },
    asks: ['“It is one street,” says Water Carrier Ru, “and one bucket, and it comes out even if nobody is a pig. I have sprained my wrist. If you give the first one two, because he has got such nice eyes, then the last one gets none. He has got nice eyes as well.”'],
    parts: [{ is: 'marks', says: 'Once down the street. One ladle each.', holding: 'waterBucket', inOrder: true, marks: [{ id: 'nail', says: 'The nail maker drinks it in one go, and holds out the ladle again. You look at him. He laughs. “It was worth trying,” he says.' }, { id: 'bellows' }, { id: 'chain', says: 'The chain maker does not drink. She wets a cloth, and lays it on the neck of somebody who is asleep behind her.' }, { id: 'hot', says: 'Somebody asks whether he may pour it over his head. You think of the last one.' }, { id: 'last' }], spoilt: { spilt: 'It has gone out with a hiss, there where you tripped. Twenty people have watched you. Nobody says anything, and that is worse. Back to the well.' } }],
    end: 'The last one gets a full ladle, and drinks half. The other half he gives to a pot on his window sill. In the pot stands a thing with two leaves. “She is new here,” he says.',
  },
  {
    id: `${T.cinder}.tale`, title: 'Nine hammers and a door', land: E, sub: 'Hammer Master Tie', keep: 'the tale, as Cinderforge tells it', use: TALE, when: { hours: [8, 20] },
    asks: ['“We do not tell it,” says Hammer Master Tie. “We hit it.” They stand round the anvil, eight of them, and one place is free. It is a song without words. His little hammer goes in front, and then you know when. The woman who shuts the door is the big one, at the back.'],
    parts: [{ is: 'marks', says: 'You are the ninth hammer. You are the man who comes too late.', holding: 'hammer', inOrder: true, marks: [{ id: 'walk', says: 'Tink, tink. That is she, going up and down. In the furnace behind them it is getting whiter.' }, { id: 'white', after: 10, says: 'All eight together. The metal is ready. She can wait for the pour, or she can wait for him.' }, { id: 'door', after: 10, says: 'The big one. Once. You feel it in your teeth. That was the furnace door.' }, { id: 'late', says: 'And now you, alone, half a beat behind.' }], spoilt: { early: 'You were in time. Nine hammers stop. “That is a very nice story,” says Hammer Master Tie, “but it is not ours.” Once more, from the start.' } }],
    end: 'It is quiet. The thing on the anvil is a hinge. It always is. “She saved the pour,” says Hammer Master Tie. “That is what we say here. It was a good pour.” He turns the hinge over. “She did not make another one, though.”',
  },
  {
    id: `${T.slag}.tap`, title: 'Between butter and milk', land: E, sub: 'Smelter Kuai', again: true, gives: { skill: 'forging' }, when: { hours: [6, 20] },
    later: { asks: ['“Look,” says Smelter Kuai, and gives you the blue glass. The bar is leaning there already. “And then do not stand about.”'], ends: ['Somebody has laid potatoes along the edge of the channel. You get the one that has only burnt on one side.', 'It goes dark slowly, from the rim inwards. Kuai wipes the glass and puts it back in his hat.', '“Buckets,” says Kuai afterwards. “But good buckets.”'] },
    asks: ['Through a hole as big as a coin you can see into it. “Now I look,” says Smelter Kuai, “and then I say. And then forty hundredweight comes out of there, whether I was right or not.” He gives you his piece of blue glass, and an iron bar. “And somebody has to be in front of it.”'],
    parts: [
      { is: 'marks', says: 'Look through the hole, until it is right.', marks: [{ id: 'peep', after: 10, says: 'It is as yellow as butter, with a skin on it. It bubbles, and each bubble says “but”. Then it goes still. You can see the blue glass in it, and behind it, very small, yourself. “Now!” you both say.' }] },
      { is: 'marks', says: 'Knock out the plug, and then along the channel, and open each mould before it gets there.', holding: 'crowbar', inOrder: true, within: 60, marks: [{ id: 'plug', says: 'It comes. It does not look like something hot. It looks like something that wants to get out.' }, { id: 'mould1', says: 'The gate goes up, and it turns in as if it lived there.' }, { id: 'mould2', says: 'Your eyebrows smell of something.' }, { id: 'mould3', says: 'The last one. It fills to the edge, stands a little higher than the edge, and thinks better of it.' }], spoilt: { cold: 'You stood there and looked at it. Everybody does, once. It has gone dark in the channel, and that is buckets. “I have made whole harbours full of buckets,” says Smelter Kuai. They break it out, and heat it up again.' } },
    ],
    end: 'It stands in the moulds, and lights up all of you from below. Everybody’s face looks as it must have looked when they were six. “So,” says Smelter Kuai, when it has got dark again.',
  },
  {
    id: `${T.cool}.stones`, title: 'She knows how to sit', land: E, sub: 'Aunt Shui, and a rock', when: { hours: [6, 20] },
    asks: ['On the rock under the falls sits the headman’s mother. She is ninety-one. There is a second place beside her, and nobody has sat down there since her husband did. “She has been asking for somebody,” says Aunt Shui. “I have offered her the headman. She said no.”'],
    parts: [{ is: 'marks', says: 'Climb up, and sit down. There is a great deal of water.', inOrder: true, marks: [{ id: 'rock' }, { id: 'cold', after: 15, says: 'You cannot breathe in. After a time it occurs to you that you can breathe out.' }, { id: 'stop', after: 20, says: 'You stop holding your shoulders up. The water runs off you now.' }, { id: 'hand', after: 20, says: 'She has laid her hand on yours. It is warm. She has not looked at you once.' }, { id: 'down' }], spoilt: { left: 'You have jumped down again. Everybody in the pool looks tactfully at something else. She moves her hand a little on the wet stone, as if she were brushing off a crumb.' } }],
    end: 'She says something as you climb down, and the falls are so loud that you only see it. You ask Aunt Shui. “She says it every evening,” says Aunt Shui. “It is only ‘Budge up’. She used to say it to him.”',
  },
  {
    id: `${T.hook}.shoes`, title: 'Good evening, walk away backwards', land: E, sub: 'Granny Hook', gives: { skill: 'beastTaming' }, when: { hours: [18, 24] },
    asks: ['“It is not courage,” says Granny Hook. “It is manners. They live here too. They want the warm place, and that is your shoe. So you must have a warmer one for them.” She gives you a lamp with green glass, and a brick that has been lying in the fire.'],
    parts: [{ is: 'marks', says: 'Put the brick where they would like it, and then have a look.', inOrder: true, marks: [{ id: 'brick', says: 'Behind the house, under the old basket. You put it down as if it were asleep.' }, { id: 'wait', after: 25, says: 'From under the doorstep comes one, shining green. Then three. Then it is like looking down at a town at night.' }, { id: 'yellow', says: 'The little yellow one stops in front of your foot. “Good evening,” you say. You walk away backwards.' }, { id: 'door' }], spoilt: { stamped: 'You stamped. You will see now why she has got a chair standing on the table. Climb up on it. When it is quiet again you begin from the start.' } }],
    end: 'In the morning there are two dozen of them under the basket, all in a heap, and your shoes are empty. “You must knock them out all the same,” says Granny Hook. “One of them always thinks that it knows better. I have a nephew like that.”',
  },
  {
    id: `${T.saltash}.rake`, title: 'Not one footprint', land: E, sub: 'Raker Yan', when: { hours: [6, 18] },
    asks: ['The third pan has grown its skin, and it wants to come off before the ash wind does. “You pull it towards you, and you go backwards,” says Raker Yan. “Everybody can rake. The art of it is where you are standing at the end.” He is looking at the four corners.'],
    parts: [{ is: 'solve', says: '“The way out is by the south dam. And you cannot go anywhere that you have already been.” One strip after another. Where do you begin, and where do you end?', right: ['north', 'middle', 'south'], wrong: 'You are standing in the middle of a pan of white salt, and there is no way out but over it. Raker Yan has sat down to watch. He throws you a biscuit. “Everybody has been there,” he says. “In the end you jump. Smooth it over, and begin again.”', turns: [
      { id: 'south', label: 'The strip by the south dam' }, { id: 'middle', label: 'The middle strip' }, { id: 'north', label: 'The strip at the far end' },
    ] }],
    end: 'You are standing on the dam, and behind you lies a long white heap, and before you a pan as smooth as a plate. In it stands a cloud. Raker Yan takes off his hat. Then a crane comes down, slowly, and walks across it from one end to the other.',
  },
  // ---- Frostpeak
  {
    id: `${T.frost}.doors`, title: 'The midwife first', land: F, sub: 'Snow Warden Zhai', again: true, gives: { body: true }, when: { hours: [4, 9] },
    later: { asks: ['It has come down again in the night, as high as the sills. “Midwife, well, bakery,” says Snow Warden Zhai. The second shovel is leaning by the gate for you.'], ends: ['The baker puts a bun on the step for you, and goes in again to see to the oven.', 'A boy goes to the well and back along your path, twice, because it is there.', 'Zhai has got as far as the headman’s. The headman is talking to him out of the window.'] },
    asks: ['It has snowed as high as the window sills. “There is an order to it,” says Snow Warden Zhai, and gives you the second shovel. “The midwife, the well, the bakery. She cannot wait, and nobody can do without it, and I do not want to do without the other.”'],
    parts: [{ is: 'marks', says: 'Before the town wakes up.', holding: 'shovel', inOrder: true, within: 240, marks: [{ id: 'midwife', says: 'The midwife is standing behind the door already, with her bag on her arm.' }, { id: 'well' }, { id: 'bakery', says: 'The bakery. The door is warm, and wet with it.' }], spoilt: { roof: 'That was the snow from the roof, and you were under it. Somebody pulls you out by one foot. The doors have gone again. From the start.' } }],
    end: 'Somebody opens a shutter, looks out into the street, sees three black doors in all the white, and shuts it again, content. The midwife is already coming back up the street.',
  },
  {
    id: `${T.frost}.tale`, title: 'One knocks three times', land: F, sub: 'Hostess Nuan', keep: 'the tale, as Frostmarch tells it', use: TALE, when: { hours: [17, 24] },
    asks: ['“Here in Frostmarch,” says Hostess Nuan, “nobody ever asks why she shut it. It was snowing. What we ask is how he knocked.” It has got quiet in the room. Somebody puts down a spoon. “There are three ways,” she says. “Go out, and I shall show you what we hear.”'],
    parts: [
      { is: 'marks', says: 'Go and stand outside the door, and knock.', inOrder: true, marks: [{ id: 'once', says: 'Once. “That was snow, falling off the roof,” says somebody inside.' }, { id: 'twice', says: 'Twice. “That is the shutter.”' }, { id: 'thrice', says: 'Three times. Four chairs scrape at once, and the door is open before you have got your hand down.' }] },
      { is: 'choose', says: '“He knocked twice,” says Hostess Nuan. “She was sitting there, and heard it, and she waited for the third.” They are all looking at you. “Why did he not?”', options: [
        { id: 'proud', label: 'He thought that she had heard him', says: '“And she had,” says the man with the spoon.' },
        { id: 'cold', label: 'His hand was too cold', says: 'Several people put their hands under their arms.' },
        { id: 'lost', label: 'He thought that nobody was there', says: '“That is what my mother says,” says Hostess Nuan. She looks at the door for a while.' },
      ] },
    ],
    end: 'They drink up. Whoever goes home goes with somebody else as far as the corner. All the way down the street you hear it: three times, three times, three times.',
  },
  {
    id: `${T.pinewatch}.fell`, title: 'Which way?', land: F, sub: 'Forester Shan', gives: { skill: 'woodcutting' }, when: { hours: [7, 17] },
    asks: ['“It wants to fall,” says Forester Shan. “Not today. But it has been leaning that way since it was small, and one should not argue with it.” He knocks on the trunk. “Put your hat down where the top will come to lie. Then we shall see which of you has been listening.”'],
    parts: [
      { is: 'marks', says: 'Walk round it once, and look up.', inOrder: true, marks: [{ id: 'lean', says: 'It leans to the east, and has got a belly to the west, to make up for it.' }, { id: 'branches', says: 'The heavy branches are all on the south side. It has been after the sun all its life.' }, { id: 'wind', says: 'There is no wind. There is something that is about to be wind.' }] },
      { is: 'solve', says: 'The wedge comes out on the side to which it is to fall. Then the saw, from behind. Then one calls, and not before one has looked round.', right: ['wedge', 'saw', 'look', 'call'], wrong: '“And if my wife had been standing there with the soup?” says Forester Shan. She is standing there with the soup. Begin again.', turns: [
        { id: 'call', label: 'Call out' }, { id: 'saw', label: 'Saw from the back' }, { id: 'look', label: 'Look round' }, { id: 'wedge', label: 'Cut the wedge' },
      ] },
    ],
    end: 'It says something, a long word, and then it lies there, and it is far lighter in the wood. The snow comes down for some time after it. Then you go and look for your hat.',
  },
  {
    id: `${T.coldforge}.cut`, title: 'Be busy with something else', land: F, sub: 'Jade Cutter Ouyang', keep: 'a sliver of frost jade', use: { is: 'shelf', line: 'It lies in a saucer. Every morning there is a little water in the saucer, and the jade has not got any smaller.' }, when: { hours: [8, 17] },
    asks: ['“Your hand is a good deal too friendly,” says Jade Cutter Ouyang. The block is lying on the bench and smoking with cold. “If you want something from it, it cracks. So you tell me about your aunt, and in the meantime the hand does it.”'],
    parts: [{ is: 'marks', says: 'Cut, and talk about your aunt.', inOrder: true, marks: [{ id: 'breathe', says: 'One breathes past it, over one’s shoulder.' }, { id: 'cut1', after: 12, says: '“And then she sold the horse?” says Jade Cutter Ouyang. You have made the first cut, and have not noticed.' }, { id: 'cut2', after: 12, says: '“But not to HIM!” The second.' }, { id: 'off' }], spoilt: { thought: 'You thought about it. It has heard that, and there is a crack in it as fine as a hair, from one end to the other. He puts it with the others. “Another aunt,” he says.' } }],
    end: 'It falls off, thin as a fingernail, and rings on the bench. He lifts it up with a feather and holds it to the window. “I did have an aunt who sold a horse,” he says. “Everybody makes one up. Nobody else ever had one who sold a horse.”',
  },
  {
    id: `${T.warmwater}.source`, title: 'Hotter than you think', land: F, sub: 'Bath Father Bo', gives: { skill: 'mining' }, when: { hours: [6, 18] },
    asks: ['“It used to steam as far as the road,” says Bath Father Bo. “Now they sit in there with hats on.” He has got a map of the pipes. His father drew it in the bath, and it has run. “Somewhere between the hill and here it is losing its temper.”'],
    parts: [{ is: 'marks', says: 'Follow the pipe up, and feel the snow.', inOrder: true, marks: [{ id: 'first', says: 'By the first pool the snow lies on the pipe. It ought not to.' }, { id: 'patch', says: 'Behind the woodshed there is a green spot in the snow, as large as a table. On it, in the middle of winter, stands a dandelion, and round it sits every sparrow in the place.' }, { id: 'dig', says: 'Under it the pipe has cracked along its whole length. You put in the new piece. The sparrows watch you as people watch somebody who is taking down their house.' }, { id: 'tap' }] }],
    end: 'It comes down with a roar, and from the lowest pool somebody shouts something that is a compliment. Bath Father Bo looks at the green spot. “Leave a little crack,” he says. “A small one. They were here first this winter.”',
  },
  {
    id: `${T.snowmelt}.channels`, title: 'Forty days', land: F, sub: 'Terrace Mother Tian', again: true, gives: { skill: 'farming' }, when: { hours: [5, 14] },
    later: { asks: ['It is coming down again. “Top one first,” says Terrace Mother Tian. “Run!”'], ends: ['It lies down along the lowest row. A child has put a boat on it.', 'Terrace Mother Tian has looked at the sun, and has her hands in the next bed already.', 'It has brought a glove down with it. The glove goes up the slope again from hand to hand, until somebody says “mine”.'] },
    asks: ['The snow above is melting, and it wants to come down, and it comes down wherever it can. There are five little gates of slate between it and the barley. “It must get to the lowest one before noon,” says Terrace Mother Tian. “If it stays at the top, they drown up there and dry up below. It is as it is with money.”'],
    parts: [{ is: 'marks', says: 'One gate after another, from the top, and do not let it get ahead of you.', inOrder: true, within: 150, marks: [{ id: 'gate1' }, { id: 'gate2' }, { id: 'gate3', says: 'It is quicker than you are. It has not got to look where it is putting its feet.' }, { id: 'gate4' }, { id: 'gate5' }], spoilt: { burst: 'It has gone over the edge, and is taking a short cut through the seed. Shut the top one, stamp down the edge, and begin again.' } }],
    end: 'It arrives below as a thin tongue with a beetle on it, feels its way along the first row, and then lies down. The earth goes dark. All up the slope people have straightened their backs, and nobody says anything until it has got to the end.',
  },
  // ---- Kunlun
  {
    id: `${T.ramstone}.wedges`, title: 'Give it a reason', land: K, sub: 'Foreman Mo of the quarry', gives: { skill: 'mining' }, when: { hours: [6, 18] },
    asks: ['There is a row of holes in the stone, each as deep as a finger, and into each goes a wedge of dry willow. “And now?” you say. “And now some water,” says Foreman Mo. “That gives it a reason. And then we go and have dinner.” He is serious. “The ones who cannot wait hit it. You can see them lying about over there.” He means the stones.'],
    parts: [
      { is: 'marks', says: 'Pour water on the wedges, every one, and then go away.', inOrder: true, marks: [{ id: 'wedges' }, { id: 'water' }, { id: 'away', says: 'You go. You turn round once. It is a stone.' }], spoilt: { hit: 'You have hit it. It has broken, all right. It has broken like a plate. Foreman Mo gives you new wedges and says nothing until you have finished with them.' } },
      { is: 'marks', nextDay: true, says: 'And in the morning.', inOrder: true, marks: [{ id: 'listen', hours: [5, 10], says: 'It is ticking. You lay your ear on it, and it is like a very old clock that has made up its mind.' }, { id: 'open', after: 20 }] },
    ],
    end: 'It makes hardly any noise at all. There is a line, and then there are two stones, and between them for the first time there is some light. Foreman Mo knocks on the wood of the cart. “It has never been day in there before,” he says. He says it every time.',
  },
  {
    id: `${T.hornfold}.ram`, title: 'Never bow', land: K, sub: 'Ram Aunt She', gives: { skill: 'beastTaming' }, when: { hours: [7, 18] },
    asks: ['On the path through the village stands a ram, and he is chewing. The path is as wide as he is. “That is Thunder the Ninth,” says Ram Aunt She. “He takes toll. You need only get past him. If you give way, he has won, and if you go straight at him, then you have both lost.”'],
    parts: [{ is: 'solve', says: '“They want to know who you are. So stand still for once. Then show him your side, all of you, he likes to see how long somebody is. Then look at something behind him that is more interesting. And then you go.”', right: ['stand', 'side', 'look', 'go'], wrong: 'You are sitting in the hedge. It was not even hard. He has gone back to his place and is chewing the same mouthful. “Again,” says Ram Aunt She.', turns: [
      { id: 'go', label: 'Walk on' }, { id: 'look', label: 'Look past him, at the sky' }, { id: 'stand', label: 'Stand still' }, { id: 'side', label: 'Turn your side to him' }, { id: 'bow', label: 'Bow politely' },
    ] }],
    end: 'He looks round to see what it was that you were looking at. It takes him some time. By then you are standing behind him. He breathes out through his nose and lets it pass. Ram Aunt She has bitten into her sleeve.',
  },
  {
    id: `${T.underfall}.signs`, title: 'THIS IS SOUP', land: K, sub: 'Ling the Loud', when: { hours: [7, 20] },
    asks: ['Beside the falls nobody can hear a word, and so they do it with their hands. They have words for everything, and jokes. The children can whisper in it. Ling the Loud holds up four things for you, one after another, and points at your hands.'],
    parts: [
      { is: 'marks', says: 'Learn four of them.', inOrder: true, marks: [{ id: 'soup', says: 'A hollow hand, and one finger going round in it. Soup.' }, { id: 'home', says: 'Two hands leaning on each other. Home.' }, { id: 'you', says: 'A flat hand, held out, as if there were something on it. That is “you”. One does not point here.' }, { id: 'tomorrow', says: 'One finger goes up over the other hand like a sun. Tomorrow.' }] },
      { is: 'solve', nextDay: true, says: 'Today it is a little girl who stops you. You would like to tell her that tomorrow you will come home with her for some soup. They always say the time first, and what one looks forward to comes last.', right: ['tomorrow', 'home', 'soup'], wrong: 'She has to hold on to a post. She runs and fetches two others, so that you can do it for them again.', turns: [
        { id: 'soup', label: 'The finger in the hollow hand' }, { id: 'you', label: 'The flat hand' }, { id: 'home', label: 'The two hands leaning together' }, { id: 'tomorrow', label: 'The finger that goes up' },
      ] },
    ],
    end: 'She answers, far too quickly. You catch “soup”, and “my grandmother”, and something that is either “dog” or “uncle”. She does it once more, slowly, for you, as one speaks loudly to the deaf. It was both.',
  },
  {
    id: `${T.seafoot}.tale`, title: 'Told going downhill', land: K, sub: 'Carter Pan Long', keep: 'the tale, as the carters tell it', use: TALE, when: { hours: [6, 16] },
    asks: ['“Going up we tell it as everybody does,” says Carter Pan Long. “But I am going down now, and then it is told from the back, so that the brakes do not get hot.” He has not smiled. He puts a hand on the mule. “It begins with him going home.”'],
    parts: [{ is: 'marks', says: 'Walk along with him, down as far as the ford.', inOrder: true, marks: [{ id: 'bend1', says: '“So he is going home. He is out of breath. Then he stands there in front of a door that is shut.”' }, { id: 'bend2', says: '“Then he runs. Backwards, mind you. The further he runs, the more time he has got. Whoa, Barley.”' }, { id: 'bend3', says: '“Now the door comes open. She is standing there, and she takes her hand away from it. And it is getting lighter.”' }, { id: 'bend4', says: '“And he comes in, backwards. And they sit down to supper. And there it stops.”' }, { id: 'ford' }], spoilt: { cart: 'The log has jumped out, and the cart would like to tell it faster. You are both hanging on to the back. When it is standing still again: from the last bend but three.' } }],
    end: 'He unhooks the log and makes a fire of it, for tea. “I like it better, going down,” says Carter Pan Long. “I always have a good night’s sleep down here.” He gives the mule half of his bread. “Then in the morning we have to go up again.”',
  },
  // ---- Mirage Sands
  {
    id: `${T.nine}.pour`, title: 'From as high as you dare', land: M, sub: 'Mistress An', again: true, gives: { skill: 'cuisine' }, when: { hours: [17, 24] },
    later: { asks: ['The three glasses are out again. “Higher than yesterday,” says Mistress An. Everybody has tucked their feet in.'], ends: ['They slurp. One of them falls asleep over the third glass, and the other two share it.', '“That was from the shoulder,” says the uncle. “Next time from the hat.”', 'There is some left in the pot. Mistress An pours it for you herself, from so high up that she has to stand on the bench.'] },
    asks: ['“If you pour it from down here it is a drink,” says Mistress An. “From up here it is a welcome. It wants air, and they want to see that you are not afraid of them.” She has put out three glasses, each the size of an egg cup. Somebody has moved his foot.'],
    parts: [{ is: 'marks', says: 'Three glasses. Each a hand higher than the one before.', holding: 'teapot', inOrder: true, marks: [{ id: 'low' }, { id: 'chest', after: 6 }, { id: 'high', after: 6, says: 'It comes down like a string that somebody is holding tight, and there is foam on it. You do not breathe. Nor do they.' }, { id: 'pot' }], spoilt: { foot: 'It was a foot. He says that it does not matter. He says it with tears in his eyes. A cloth, a new pot, and from the beginning.' } }],
    end: 'They lift the glasses, all three at once, and slurp. One slurps here. The louder the better. Then they hold them out to you again, and you understand that it is going to be a long evening.',
  },
  {
    id: `${T.nine}.tale`, title: 'You are the door', land: M, sub: 'Shadow Man Bi', keep: 'the tale, as Ninewells tells it', use: TALE, when: { hours: [19, 24] },
    asks: ['Shadow Man Bi has two hands, and in this story he needs three. “The left is she,” he says. “The right is he. I have always done the door with my elbow, and people have been very kind about it.” He gives you a piece of card with a hole for the latch. Outside they are already sitting on the sand.'],
    parts: [{ is: 'marks', says: 'Hold the door in front of the lamp. Open.', holding: 'cardDoor', inOrder: true, marks: [{ id: 'open', says: 'On the sheet stands a door, twice as high as a man. Somebody outside says “ah”.' }, { id: 'waits', after: 12, says: 'His left hand goes up and down. The thumb looks up, and looks at the lamp, and looks up again.' }, { id: 'wind', after: 12, says: 'He blows. He blows on the lamp, very softly, and everything trembles. You let it fall shut, as you were told to: not she. The wind.' }, { id: 'late', says: 'The right hand comes running, across all of the sheet. It stops. It stands there. It has got five fingers, and none of them knows what to do.' }, { id: 'out' }], spoilt: { shadow: 'That was your nose, on the sheet, as large as a camel. They are laughing out there. “They liked that,” says Shadow Man Bi. “Once more, without the nose.”' } }],
    end: 'It stays quiet out there for a time. Then a child says loudly, “But it was only the wind!” “Yes,” says Shadow Man Bi behind the sheet, not to anybody. He is rubbing his hands. They have got cold. “I have always thought that that was the worst of it.”',
  },
  {
    id: `${T.palm}.count`, title: 'One more than went out', land: M, sub: 'Gatekeeper Hu Tuo', again: true, when: { hours: [17, 22] },
    later: { asks: ['“Sixteen went out,” says Gatekeeper Hu Tuo. “I have counted twice. It is seventeen.” He does not like to ask them himself.'], ends: ['“A guest, then,” says Hu Tuo. He writes down sixteen. Guests are not put in the book.', 'In the morning there are sixteen again, and one more date stone in the bowl.', 'When you come back with the empty bucket, Mother-of-Dates has made room at the trough. Hu Tuo tells everybody about it, all evening.'] },
    asks: ['In the evening they come in between the palms, and he counts them. “Sixteen went out,” says Gatekeeper Hu Tuo. “I have counted seventeen. That happens. Sometimes one joins on, for the company. Go along the row and tell me which of them is not ours.”'],
    parts: [
      { is: 'guess', says: 'Which of them has only joined on?', tries: 2, wrong: '“That is Mother-of-Dates!” says Gatekeeper Hu Tuo. He is shocked. He apologises to her for you.', among: [
        { id: 'clean', label: 'The one with the clean feet', tell: 'All the others are white with salt up to the knee. She has come from somewhere where there is grass.' },
        { id: 'mark', label: 'The one without a mark', tell: 'The rest have a palm tree on their necks. He has got nothing on his but an expression.' },
        { id: 'behind', label: 'The one right at the back', tell: 'She keeps one step further away than one keeps. When the others stop she stops as well, half a moment too late, and looks at the sky.' },
        { id: 'thirsty', label: 'The one who is not thirsty', tell: 'Everybody is pushing at the trough. He is standing beside it like somebody at a party who does not drink.' },
        { id: 'polite', label: 'The one who lets the others go first', tell: 'She lets everybody go in ahead of her, one after another, and bends her neck. No camel does that. Not of ours.' },
      ] },
      { is: 'marks', says: 'A guest does not push in at the trough. Take a bucket out to the last palm, set it down, step away, and look at something else.', holding: 'bucket', inOrder: true, marks: [{ id: 'bucket' }, { id: 'lastPalm', says: 'You set it down. Somebody is looking a little past you, with great care.' }, { id: 'away', after: 12, says: 'You look at the sunset. Behind you nothing happens, and nothing happens, and then there is a long, long slurp.' }], spoilt: { startled: 'You came running, and the bucket came clanking. The guest is standing out on the salt, and has never heard of buckets. You walk back, and let a little time go by.' } },
    ],
    end: 'Whoever comes in between the palms is a guest, and may stay. In the morning there are sixteen again, and a date stone is lying on the gatekeeper’s chair, sucked clean. He has got a whole bowl full of them.',
  },
  {
    id: `${T.potters}.jar`, title: 'It has to let a little through', land: M, sub: 'Potter Sha Lan', when: { hours: [5, 10] },
    asks: ['“You will want to make it thick,” says Potter Sha Lan, “so that it holds. Then it holds, and what you have in it is warm soup. Or thin, so that it is cool, and then it breaks. In between there is one finger’s worth of right.” She is mixing ash into the clay, by feel.'],
    parts: [
      { is: 'marks', says: 'Clay, ash, and round and round.', inOrder: true, marks: [{ id: 'ash', says: 'The ash burns away in the fire. Where it was, there will be nothing. That is what the water goes through.' }, { id: 'wall', says: 'You hold the wall between two fingers. When each can just feel the other through the clay, it is right.' }, { id: 'shade' }], spoilt: { thin: 'It has sat down. It did that slowly, like an uncle after dinner. She scrapes it together for you. Again.' } },
      { is: 'marks', nextDay: true, says: 'Fill it, and hang it up in the shade.', inOrder: true, marks: [{ id: 'fill' }, { id: 'sweat', after: 20, says: 'For a time nothing happens. Then a drop is standing on the outside, where there was no drop.' }, { id: 'drink' }] },
    ],
    end: 'It is so cold that your forehead hurts. Outside it is so hot that a lizard is standing on two legs. “You see,” says Potter Sha Lan. “If it did not lose anything, it would be of no use to anybody.” She gives you the rest to drink, for the way.',
  },
  {
    id: `${T.glass}.listen`, title: 'The proud ones', land: M, sub: 'Sand Sifter Sai', again: true, when: { hours: [7, 19] },
    later: { asks: ['Five heaps again. “I have been looking since it got light,” says Sand Sifter Sai. “They have all begun to look like sand.”'], ends: ['It goes in, all of it. Sai sweeps the place where it lay, and finds a bit of beetle.', 'What they blow from it is a little green at the edge. The master holds it to the sun, and does not say anything bad.', '“Did you see that?” says Sai. He means the moment when it is round. He asks it every time, and goes red.'] },
    asks: ['There are five heaps of sand, and in each of them there is something that is too proud to melt. “If that goes in the pot with the rest, there is a fog in it,” says Sand Sifter Sai, “and it is a window in front of which it is always autumn.” He has looked at them for so long that he does not see anything any more.'],
    parts: [{ is: 'marks', says: 'All five through the sieve, slowly, with an ear to it. The good sand rustles. You are listening for whatever does not.', holding: 'sieve', marks: [at('heap1', 'Crunch. That is shell. It was a sea here once, and it has not got over it.'), at('heap2', 'It says nothing, and it is cool. It is still damp in the middle. You spread it out in the sun, and it begins to rustle.'), at('heap3', 'It has all run through, and the sieve is still grey. Dust. You blow, and shut your eyes a little too late.'), at('heap4', 'It winks at you with small yellow eyes. Gold. You pick it out grain by grain. It would not melt with the others.'), at('heap5', 'Tick. A bead of old glass. It has been in the fire once already, and has nothing more to learn there. Sai puts it in his pocket.')], spoilt: { thrown: 'You were in a hurry, and it went over the rim, the good and the proud together, and the wind has taken the rest. Sai sweeps up what there is. “It was lovely sand,” he says to the broom. Again, from the first heap.' } }],
    end: 'When they open the furnace in the evening, something hangs on the pipe that is as clear as a held breath. Sai is standing at the very back. “Those were mine,” he says, to nobody in particular.',
  },
  {
    id: `${T.saltFerry}.across`, title: 'Keep your feet up', land: M, sub: 'Ferryman Zhan', when: { hours: [4, 9] },
    asks: ['It is white as far as one can see, and it is as flat as a table. “It has got holes in it,” says Ferryman Zhan. “Underneath there is brine, and under that is my cousin’s donkey. One has to know where. The pole knows it.” He pushes off. It hisses.'],
    parts: [{ is: 'marks', says: 'You sit in front and say what you hear, when he sets down the pole.', inOrder: true, marks: [{ id: 'hard', says: '“Tock.” “That is good,” says Ferryman Zhan. “That is as good as a street.”' }, { id: 'hollow', after: 10, says: '“Tock,” but somebody has said it in a cellar. “Left,” you say. He has already gone left. He is pleased all the same.' }, { id: 'soft', after: 10, says: 'It says nothing at all. The pole goes in up to his hands. Neither of you says anything, either, until it has come out again.' }, { id: 'pier', says: 'On the other side stands a jetty with nine steps down to the salt, and somebody is holding out a hand to you as if there were waves.' }, { id: 'ashore' }], spoilt: { stepped: 'You put a foot down. He has pulled you back by the hair, and there is a hole the shape of your foot, and in it something very blue is looking up. You go back to the pier. That is the custom.' } }],
    end: 'He makes the raft fast with two ropes, fore and aft. “In case the tide goes out,” says Ferryman Zhan. He waits until you have laughed. You see then that he has cut a line into the lowest step, a finger above the salt. “That was this spring,” he says. “It is coming back.”',
  },
  {
    id: `${T.green}.turn`, title: 'Until the bowl sinks', land: M, sub: 'Water Judge Kou', when: { hours: [6, 18] },
    asks: ['“It is their turn, and it is their turn,” says Water Judge Kou. “They have both been told so. By me. I am eighty, I can be wrong. But I cannot say so, or they will all come.” She puts the bowl with the hole in it into your hand. “You are not from here. You may be wrong.”'],
    parts: [
      { is: 'marks', says: 'Go and look at both fields.', inOrder: true, marks: [{ id: 'first', says: 'Old Tao’s beans are as limp as a glove. He is standing in front of them with folded arms. He has not mentioned that he forgot to come yesterday.' }, { id: 'second', says: 'The widow’s melons could not be better. She is standing in front of them, too. She has not mentioned that there are only four days to the wedding.' }] },
      { is: 'choose', says: 'You set the bowl on the water. It is going to sink, and by then you will have said something.', options: [
        { id: 'beans', label: 'The beans first, then the melons', says: '“He forgot!” says the widow. “Yes,” you say. She thinks about it. “He has never forgotten before,” she says. She goes and looks at him instead of at the water.' },
        { id: 'halve', label: 'Each of them half a bowl', says: 'They are both equally angry. It is astonishing how quickly that joins two people. When you leave they are standing at the same corner.' },
        { id: 'swap', label: 'Let them settle it, and hold the bowl up', says: 'You hold the bowl out of the water. It does not sink. They look at it. As long as it does not sink nobody gets anything. It takes about as long as a cup of tea.' },
      ] },
    ],
    end: 'It gurgles once and goes under. Water Judge Kou has been watching from the wall. “I would have done it differently,” she says. “It would have been just as wrong.” She holds out her hand for the bowl, and then lets you keep it for a little.',
  },
  // ---- Leviathan Coast
  {
    id: `${T.tidewatch}.pot`, title: 'Something for the pot', land: C, sub: 'Cook Barnacle', when: { hours: [6, 22] },
    asks: ['“It was my grandmother’s,” says Cook Barnacle. She means the pot, and the soup as well. “It has never been empty. Everybody who eats here for the third time puts something in. It need not be good. It has to be something that you have thought about.”'],
    parts: [
      { is: 'marks', says: 'Have a look at what there is in the baskets on the quay.', marks: [{ id: 'fish', says: 'A fish that is looking at you reproachfully. It would be the obvious thing.' }, { id: 'potato', says: 'A potato, with a face. It has been left over from every load.' }, { id: 'weed', says: 'A handful of weed that tastes of the whole bay at once.' }], need: 3 },
      { is: 'choose', says: 'Everybody is looking, and pretends not to be. She takes off the lid.', options: [
        { id: 'potato', label: 'The potato', says: '“That one,” she says, “has been waiting for this.” It goes in with a small plop.' },
        { id: 'weed', label: 'The weed', says: 'She sniffs at it, and then shuts her eyes. “My grandmother always put that in,” she says. “I had not been able to think what it was.”' },
        { id: 'nothing', label: 'Stir it round, nine times, for somebody', says: '“For whom?” says Cook Barnacle. You tell her. She takes a second spoon and stirs along with you.' },
      ] },
    ],
    end: 'You get a bowl of it. It tastes of a great many people, and somewhere, far down, of a woman whom nobody alive here has known, who thought: a bit more pepper.',
  },
  {
    id: `${T.tidewatch}.tale`, title: 'A verse to every row', land: C, sub: 'Four net menders', keep: 'the tale, as Tidewatch sings it', use: TALE, when: { hours: [13, 20] },
    asks: ['They stop singing as soon as anybody listens. But if somebody is only sitting there with a net on their knees and swearing under their breath, that is not listening. There is a free place on the bench, and a hole as big as a door. On the wall hangs a spare needle.'],
    parts: [{ is: 'marks', says: 'Mend, and do not listen.', inOrder: true, marks: [{ id: 'row1', says: 'After the third knot somebody starts to hum.' }, { id: 'row2', after: 15, says: '“…and the water came up to the step, and she stood there, and the water came over the step…”' }, { id: 'row3', after: 15, says: '“…and if she had not shut it the house would have gone, and the four in the beds, and so she shut it…”' }, { id: 'row4', after: 15, says: '“…and he came round the point with a lamp in his bow, and he saw her light go out.”' }, { id: 'tied' }], spoilt: { looked: 'You looked up. They have stopped, all four of them, in the middle of a word, and are asking you whether you would like a biscuit. After a while you go on mending.' } }],
    end: 'There is no last verse. There are only the last knots. “Where was he, then?” you say, into your net. The oldest bites off the thread. “Out there,” she says. “Where should he have been? He had gone out to look for whoever was late.”',
  },
  {
    id: `${T.ribstead}.comb`, title: 'Out of what is over', land: C, sub: 'Bone Carver Gui Ya', when: { hours: [8, 19] },
    asks: ['“You do not start with what you want to make,” says Bone Carver Gui Ya. “You start with what it has got.” He tips out his sack for you. They are only ends and splinters. He has carved a whole village out of one whale, and nothing has ever been thrown away.'],
    parts: [
      { is: 'guess', says: 'It is to be a comb for his granddaughter. Which piece is it in?', tries: 2, wrong: '“You can make one out of that,” he says, “for somebody you do not like.”', among: [
        { id: 'flat', label: 'The flat one', tell: 'It is as long as a hand, and the grain runs across it from top to bottom, like rain. Every tooth would be a whole thread.' },
        { id: 'white', label: 'The white one', tell: 'It is as white as milk, and looks as if it would crumble. You press your nail into it, and it is your nail that gives way.' },
        { id: 'curved', label: 'The curved one', tell: 'It is bent as a head is bent. It has been lying in the sack for years, and it fits into your hand as if it were stroking you.' },
        { id: 'dark', label: 'The dark one', tell: 'It has been lying in the tide. It is brown and heavy, and when you bend it, it bends back.' },
      ] },
      { is: 'marks', says: 'Now saw, one tooth after another, and do not hurry with the seventh.', inOrder: true, marks: [{ id: 'saw' }, { id: 'seventh', after: 15, says: 'Everybody breaks off the seventh. You have only bent it a little.' }, { id: 'polish', after: 15 }] },
    ],
    end: 'She is four, and has got hair like a gorse bush. She combs first herself, then the dog, then the end of the whale. “It hums,” she says. She holds it to your ear. It does.',
  },
  {
    id: `${T.dewfield}.bank`, title: 'If one does not stir', land: C, sub: 'Lotus Uncle Zhen', gives: { skill: 'farming' }, when: { hours: [5, 16] },
    asks: ['“High water tonight,” says Lotus Uncle Zhen. “It has never come over. It comes under.” He shows you a wet spot on the inside of the bank, no bigger than a face. You put your finger in it and taste. He does not need to be told. He is watching your eyebrows.'],
    parts: [{ is: 'marks', says: 'Clay, and stamping. But not in the pond, and not so that the pond notices.', inOrder: true, marks: [{ id: 'taste' }, { id: 'clay', says: 'Blue clay, warm from the sun. You stamp it in with your heels, close beside each other, like two people who are keeping each other warm.' }, { id: 'second', says: 'There is a second one, further along, where a crab has been digging. You put him outside, and point out the sea to him.' }, { id: 'still', after: 15 }], spoilt: { stirred: 'You slipped, up to the knee. It goes round, brown, and somewhere below the sweet and the salt have said good day to each other. You both hold your breath until it has settled. Then you begin again.' } }],
    end: 'You sit on the bank and listen to it coming. It breathes on the other side, close. The lotus stand in the moonlight with their feet just above it. Not one of them moves. Toward morning it goes away again. “So,” says Lotus Uncle Zhen, for the first time since midnight.',
  },
  {
    id: `${T.saltgrass}.tide`, title: 'Before the water does', land: C, sub: 'Auntie Samphire', again: true, gives: { skill: 'herbGathering' }, when: { hours: [6, 17] },
    later: { asks: ['The birds are walking. “Basket,” says Auntie Samphire. “And when they go up, what do you do? No. You turn round. That is what you do.”'], ends: ['She takes the crab out. There is always a crab.', 'She weighs the basket on her arm. “You have picked the old ones,” she says. She keeps them.', 'The water is over the third stake by now. Auntie Samphire tells it what she thinks of it.'] },
    asks: ['“When the birds are walking, you may walk,” says Auntie Samphire. “When they fly up, all at once, then you turn round. Not when you have got the one that is over there. Then.” She gives you a basket, and does not take her eyes off the birds for one moment.'],
    parts: [{ is: 'marks', says: 'Out along the stakes, with the basket, and in again.', holding: 'basket', inOrder: true, within: 170, marks: [{ id: 'stake2' }, { id: 'stake4', says: 'Here it is thickest, green and red, and it snaps like a cold bean.' }, { id: 'stake6', says: 'The birds have gone up. Just over there is a very fine one.' }, { id: 'stake4back' }, { id: 'shore' }], spoilt: { cut: 'It has come in behind you, not in front. It always does. You wade, with the basket on your head. Auntie Samphire is standing on the shore and says all of it at once. Begin again.' } }],
    end: 'You turn round. Where you were standing there is water, flat and blue, as if there had never been anything else. A duck is swimming past the sixth stake. Auntie Samphire looks into your basket and takes out the crab.',
  },
  {
    id: `${T.shelf}.crumbs`, title: 'Wet, everything is jade', land: C, sub: 'Jade Cutter Mrs Yan', again: true, when: { hours: [8, 16] },
    later: { asks: ['The tray is standing there, dripping. “They all look lovely again,” says Mrs Yan. “Take them out, and let us have the truth.”'], ends: ['Fewer than yesterday. “It was a vain lot,” says Mrs Yan, and sweeps the dull ones out on to the path.', 'One goes dull, and then, on the counter, shines again. She looks at it for a long time, and puts it in the middle.', 'She gives you a dull one to hold up. In it there is a line, as thin as a hair. “That was a day as well,” she says.'] },
    asks: ['Mrs Yan has washed the crumbs, and they lie in the tray and shine, every one of them. “Wet, everything is jade,” she says. “There are people who sell them wet. Take them out to the edge for me, and let the wind have them. Then we shall see.”'],
    parts: [{ is: 'marks', says: 'Out to the edge with the tray, wait until they are dry, and back to the counter. They are light, and they hop.', holding: 'tray', inOrder: true, marks: [{ id: 'tray' }, { id: 'edge', says: 'You set it down where the shelf ends. After that there are only gulls, and you see their backs.' }, { id: 'lee', after: 15, says: 'You wait out of the wind. One after another they go out, like windows in the evening. A few stay lit. Those had it inside.' }, { id: 'counter', says: 'She goes through them with one finger, and does not need to look for long.' }], spoilt: { spilt: 'You hurried, and one has hopped over the rim. You listen. For a long time there is nothing, and then a very small “plip”. “That was the best one,” says Mrs Yan at her counter. It always is. She washes the rest again.' } }],
    end: 'Those that still shine go on the left. The others go on the path, with all the rest of them, for as long as there have been cutters here. It is the finest path on the coast. People walk along it and look at the sea.',
  },
  {
    id: `${T.gull}.watch`, title: 'Sail. No. Gull.', land: C, sub: 'Look-out Jin the Younger', again: true, when: { hours: [6, 19] },
    later: { asks: ['“My eye again,” says Look-out Jin. He is lying down already. “There is something out there. What do I write?”'], ends: ['You write it under yesterday’s. “Nicely put,” he says, without looking.', 'His father comes up with a pot of soup, reads the last line, and goes down again. Jin has not breathed all that time.', 'A gull has sat down on the open book. You write round it.'] },
    asks: ['“I have got something in my eye,” says Look-out Jin. “Eleven years of sea. Would you? There is something out there, and I have been saying ‘gull’ to it for an hour. It has got to go into the book.” He lies down on his back on the boards and shuts both eyes with great pleasure.'],
    parts: [{ is: 'guess', says: 'What do you write down?', tries: 2, wrong: '“If that is what you write,” says Look-out Jin with his eyes shut, “then my father will be up here with the bell in his hand. Look again.”', among: [
      { id: 'sail', label: '“One sail, homeward bound.”', tell: 'It gets bigger. It goes down behind a wave, and comes up again in the same place that it would have been in. Somebody is steering it.' },
      { id: 'gull', label: '“One gull.”', tell: 'It gets bigger. Then it tips over on one wing and is somewhere else altogether.' },
      { id: 'log', label: '“Driftwood. Tell the boats.”', tell: 'It is long and low and black, and the waves break over it. There is a branch at one end.' },
      { id: 'back', label: '“A back. Ring the bell.”', tell: 'It is long and low and black. A wave runs up on it, and it is the wave that gets out of the way.' },
      { id: 'dunno', label: '“I do not know.”', tell: 'It is there. When you look straight at it, it is not there. When you look next to it, it is there. There is no smoke, no bird, and no wake.' },
    ] }],
    end: 'You write it down, with the hour. Above it is his writing, for eleven years: gull, gull, sail, gull. He opens one eye. “It is much nicer when somebody else says it,” he says.',
  },
  // ---- Valley of Wailing Souls
  {
    id: `${T.lantern}.late`, title: 'Whom the tenth is for', land: V, sub: 'Innwife An', when: { hours: [19, 24] },
    asks: ['“Number ten,” says Innwife An. “He has paid until the spring. He goes out in the morning, and he says good morning, and I have never yet seen him come back in. His bed has been slept in. The lantern has gone out by itself by the time I get up.” She is winding wool. “I am not frightened. I should only like to know whether he likes eggs.”'],
    parts: [
      { is: 'marks', says: 'Sit up with her.', inOrder: true, marks: [{ id: 'bench' }, { id: 'ninth', after: 15, says: 'Nine have come home. She blows out nine lanterns, one after another.' }, { id: 'tenth', after: 30, says: 'The tenth leans over a little, as if somebody were going past it. Then it goes out, very neatly, as when it is pinched with two fingers. On the stairs one board creaks. It is the third.' }] },
      { is: 'choose', nextDay: true, says: 'In the morning somebody says “good morning” to you in the passage, an elderly gentleman with a very clean collar. He does not have a shadow, but it is not a sunny passage.', options: [
        { id: 'eggs', label: '“Do you like eggs?”', says: 'He thinks about it for a long time. “Do you know,” he says, “soft-boiled. It is so kind of you. Nobody has asked me that since.” He does not say since when.' },
        { id: 'morning', label: '“Good morning.”', says: '“It is, is it not?” he says. He stands and looks at it, through the window at the end of the passage. He wipes the pane with his cuff, so that you can see it too.' },
      ] },
    ],
    end: 'Innwife An has nodded, and written something down in the book. The next evening there are ten egg cups on the shelf. In the tenth, in the mornings, there stands an empty shell, turned upside down. It is what children do, so that one thinks that it is still whole.',
  },
  {
    id: `${T.gorge}.rope`, title: 'Say nothing', land: V, sub: 'Rope Father Lushan', gives: { body: true }, when: { hours: [8, 16] },
    asks: ['The man on the rope cannot see you, and you cannot see him. All that there is between you is the rope, and it has got four words. One pull: stop. Two: down. Three: up. The fourth is a long, slow one, and Rope Father Lushan shows it to you, and only shakes his head.'],
    parts: [{ is: 'marks', says: 'Hold it with him, and do not talk.', holding: 'rope', inOrder: true, marks: [{ id: 'down', says: 'Two pulls. You give. It is as if you were letting down a sleeping child.' }, { id: 'stop', after: 12, says: 'One. You stand. Below somebody is hammering, as small as a clock.' }, { id: 'wind', after: 15, says: 'Something comes up on the wind. It says a name. It is not yours, but it is very like it. Rope Father Lushan has shut his eyes and is only looking at the rope.' }, { id: 'up', after: 12, says: 'Three. Now you are allowed to be strong.' }, { id: 'tied' }], spoilt: { talked: 'You said something. The rope trembled, and below it has gone quiet. After a long time it comes: one pull. He is all right. You begin again, and your mouth stays shut.' } }],
    end: 'He climbs over the edge, a man with a green splinter in his beard, and lays a piece of jade in Rope Father Lushan’s hand. Nobody has said anything yet. You all go fifty paces away from the edge. Then you all say “good morning” at once.',
  },
  {
    id: `${T.plum}.pick`, title: 'Think of something else', land: V, sub: 'Plum Grandmother Hong', when: { hours: [19, 5] },
    asks: ['“They are ripe for about as long as it takes to say so,” says Plum Grandmother Hong. “If you pull, it is a sour one. If it falls, it is a bruised one. You hold your hand under it, and then it has to be its own idea.” The motes sit in the branches and shine on both of you.'],
    parts: [{ is: 'marks', says: 'Hold your hand under one, and think of something else.', inOrder: true, marks: [{ id: 'hand' }, { id: 'else', after: 20, says: 'You think about your shoes. You think about whether you shut the door. You think about somebody you have not written to.' }, { id: 'fell', after: 15, says: 'It is in your hand. You had not noticed. It is still warm from the day, and as heavy as an egg.' }, { id: 'jar' }], spoilt: { pulled: 'You pulled. You bite into it, because one has to do that then. Your whole face shuts. “Yes,” says Plum Grandmother Hong, and holds a cup of water out to you. She had it ready.' } }],
    end: 'You get a dozen, by midnight. She puts them into a jar with salt, and writes on it, and you suppose that it is the date. Then you see that it is your name, and under it, “thought about somebody, quite kindly”.',
  },
  {
    id: `${T.fold}.herbs`, title: 'Leave the one on its own', land: V, sub: 'Hunter Wei Gan', again: true, gives: { skill: 'herbGathering' }, when: { hours: [15, 21] },
    later: { asks: ['“Ring first,” says Hunter Wei Gan. “Leave the lone ones. And be back before the lamps. She has made dumplings.”'], ends: ['They are setting down the lamps. His wife is at the wall, counting heads, and then dumplings.', 'He looks into the basket, takes out a beetle, and carries it back as far as the gate.', 'Your lamp goes into the straw beside his. A child turns it down for you, with both hands.'] },
    asks: ['“There are three rules for herbs,” says Hunter Wei Gan. “You ring first. You leave the one that is on its own, because it is going to be a family. And you are back before the lamps are put into the fold. Not because of anything. Because of my wife.”'],
    parts: [{ is: 'marks', says: 'Up the slope, with the bell, and home before the lamps.', holding: 'bell', inOrder: true, within: 200, marks: [{ id: 'ring', says: 'You ring. It is quiet. Then something large gets up at the edge of the wood, sighs, and goes to sit down somewhere else.' }, { id: 'patch1' }, { id: 'alone', says: 'Here is one, on its own, and it is the finest of them all. You go round it.' }, { id: 'patch2' }, { id: 'fold' }], spoilt: { took: 'You have got it in your hand. You did not even think. You put it back and press the earth down, and say something to it. It looks doubtful. Give it a day. Begin again at the bottom of the slope.' } }],
    end: 'They are just setting down the lamps. Hunter Wei Gan looks into your basket, and then up the slope, and he counts something with his lips. He nods. Then he puts your lamp into the straw, next to his, and turns it down.',
  },
  // ---- Venom Jungle
  {
    id: `${T.leaf}.leaves`, title: 'Eight are harmless', land: J, sub: 'Cook Mother Banyan', again: true, gives: { skill: 'cuisine' }, when: { hours: [6, 21] },
    later: { asks: ['Nine leaves on the board, and they lie differently again. “He is getting better at it,” says Cook Mother Banyan. Her grandson looks at the ceiling.'], ends: ['In, one breath, out. After the first spoonful a man tells his wife where the money is.', 'She holds it up by the stalk. It has gone white. She puts it in a jar that says “no”.', '“One,” says Cook Mother Banyan, and takes it out. The boy has counted along with her, in case.'] },
    asks: ['Nine leaves are lying on the board, washed, all of them green. “The ninth one goes in for one breath,” says Cook Mother Banyan, “and then it comes out again. It makes the difference between a soup and an evening. Which is it? It is never in the same place. My grandson lays them out.”'],
    parts: [{ is: 'guess', says: 'Which is the ninth leaf?', tries: 1, wrong: '“That is parsley,” says Cook Mother Banyan. “But I am glad that you were afraid of it.”', among: [
      { id: 'dry', label: 'The one that is dry already', tell: 'They have all been washed. On eight of them the drops are still standing. On this one there is not a single drop. It has drunk them.' },
      { id: 'ant', label: 'The one the ant avoids', tell: 'An ant is running over the board. It goes over everything, over the knife as well. It goes round this one.' },
      { id: 'back', label: 'The one that lies on its back', tell: 'The boy has laid eight of them face up. He has turned this one over, so that nobody should see the red veins.' },
      { id: 'smell', label: 'The one that smells of nothing', tell: 'Mint. Lemon. Something like a wet dog. Then this one: nothing. It is not a weak smell. It is a hole where there ought to be a smell.' },
      { id: 'curl', label: 'The one that has curled up', tell: 'You breathe on them. Eight of them do not care. One has closed, slowly, like a hand.' },
    ] }],
    end: 'She draws it through the pot once, by the stalk, and counts to one. It is a very good evening. Towards the end of it you notice that everybody at the table is telling the truth. That is probably the pepper.',
  },
  {
    id: `${T.fern}.boat`, title: 'He gets the left side', land: J, sub: 'Boat Girl Tutu', gives: { skill: 'beastTaming' }, when: { hours: [6, 18] },
    asks: ['“If you are going to row it you have got to be introduced,” says Boat Girl Tutu. Under the bench lies something as thick as your arm, in a very tidy coil. “He gets the left side. You get the right side. If he comes over to you, that is a compliment. Do not take it as anything else.”'],
    parts: [{ is: 'marks', says: 'Row to the big fern and back. On the right side.', inOrder: true, marks: [{ id: 'bench', says: 'You sit down. He lifts his head and tastes the air near your ankle. He seems to know the place where you bought the socks.' }, { id: 'middle', after: 12, says: 'There is some water in the boat. Then there is no longer a frog in it.' }, { id: 'fern', after: 12, says: 'Something heavy and cool is lying across your foot. He has put down his chin. You go on rowing with the other half of you.' }, { id: 'jetty' }], spoilt: { stood: 'You stood up. He went to the right, the boat went to the left, and you went in the middle. He swims a great deal better than you do. He is waiting for you in the boat.' } }],
    end: 'You cannot get out until he has woken up. Boat Girl Tutu brings you your lunch into the boat. “It usually takes until about four,” she says.',
  },
  {
    id: `${T.mist}.ninth`, title: 'It is not in the book', land: J, sub: 'Pen Keeper Dugu', when: { hours: [6, 19] },
    asks: ['“I have got a book,” says Pen Keeper Dugu. “Four hundred beasts, with teeth. It is not in it. It does no harm. It shuts the gate behind it. I only want to know what to write on the board. The others have all got a board, and it stands there and looks at theirs.”'],
    parts: [
      { is: 'marks', says: 'Go in to it, and look at it properly. It is misty.', inOrder: true, marks: [{ id: 'feet', says: 'It has got feet like a deer, and has wiped them.' }, { id: 'back', says: 'Its back is higher than your head. It is damp, and smells like the inside of a temple.' }, { id: 'eyes', after: 15, says: 'It looks at you. You had meant to look at the eyes, so as to describe them to him. Afterwards you only know that you were looked at.' }] },
      { is: 'choose', says: 'Pen Keeper Dugu has a board, and a brush. “Well?” he says.', options: [
        { id: 'guest', label: 'Write “Guest”', says: 'He writes it. It comes up to the fence and reads it. You could swear that it stands a little straighter.' },
        { id: 'nine', label: 'Write “The Ninth”', says: 'He writes it. The boar comes and has a look, and the toad. It seems that they had been calling it that all the time.' },
        { id: 'blank', label: 'Hang it up empty', says: 'He does not like it. But it lays its nose on the wood, and where the nose was there is a mark, damp, like a fern. Nobody can read it. It does not wash off.' },
      ] },
    ],
    end: 'The next morning the gates of all nine pens are clean. Pen Keeper Dugu has shut his book and put it under the leg of the table. The table does not rock any more.',
  },
  {
    id: `${T.saltvine}.vine`, title: 'She does not like it', land: J, sub: 'Terrace Father Nong', again: true, when: { hours: [5, 9] },
    later: { asks: ['They are white all over again. “From below,” says Terrace Father Nong, “and gently. She has slept badly.”'], ends: ['He takes his pinch, and puts it back at the foot of the wall.', 'Two handfuls, and some of it down your collar. Nong licks his thumb. “Rain tomorrow,” he says.', 'His wife has come out with a plate of eggs, and holds it under the fifth vine.'] },
    asks: ['The vines stand there white all over, and in half an hour the sun will be on them, and then the salt is gone. “Shake her as you would shake somebody awake whom you like,” says Terrace Father Nong. “From below. If you shake from above she lets go of the leaves as well, out of temper.”'],
    parts: [{ is: 'marks', says: 'Five vines, before the sun gets to them.', holding: 'cloth', inOrder: true, within: 130, marks: [{ id: 'vine1' }, { id: 'vine2', says: 'It comes down like a very small fall of snow, and it is warm.' }, { id: 'vine3' }, { id: 'vine4' }, { id: 'vine5' }], spoilt: { tore: 'That was a leaf. She has rolled up all the others at once, down the whole wall, and the salt is inside. It is going to be a quarter of an hour. You sit there and are ashamed of yourself.' } }],
    end: 'Two handfuls, grey and damp. Terrace Father Nong takes a pinch and puts it back at the foot of the wall. “She has to have something to start with,” he says.',
  },
  // ---- Thousand Isles
  {
    id: `${T.pearl}.shells`, title: 'An honest forehead', land: I, sub: 'Oyster Cook Mai', gives: { karma: 1 }, when: { hours: [9, 22] },
    asks: ['There is a wedding, and there are forty oysters. “If you find anything in one of them it is mine,” says Oyster Cook Mai, “and I shall not be watching. I should only like to have said it.” She turns her back to you. Above the stove hangs a very shiny pan.'],
    parts: [
      { is: 'marks', says: 'Knife in at the hinge, and turn.', inOrder: true, marks: [{ id: 'ten', says: 'Ten. It is a knack. Then it is a rhythm. Then it is your thumb.' }, { id: 'thirty' }, { id: 'one', says: 'In the thirty-sixth there is something that rolls. It is not large. It is slightly crooked, and all the light in the kitchen has gone into it.' }], spoilt: { thumb: 'It was your thumb. She ties it up for you, without turning round. She must have eyes in that pan. Go on from the first plate.' } },
      { is: 'choose', says: 'There are four more to do. She is singing, rather loudly.', options: [
        { id: 'give', label: 'Lay it on her board', says: 'She goes on singing for one more line. Then she lays down the ladle.' },
        { id: 'back', label: 'Put it back and shut the shell', says: '“That one goes to the bride,” you say. She turns round after all. She looks at you as if you had said something in her own language.' },
      ] },
    ],
    end: '“I put it in there,” says Oyster Cook Mai. “I always put it in there. I do it for everybody who comes to help. You are the third who has said so.” She does not say how many there have been. She lays the plate with the most on it in front of you.',
  },
  {
    id: `${T.pearl}.tale`, title: 'Whoever is new is the lamp', land: I, sub: 'Eleven children', keep: 'the tale, as Pearlhaven plays it', use: TALE, when: { hours: [9, 19] },
    asks: ['On Pearl Quay they do not tell it. They play it, and one of them has a bleeding knee. One is the woman, and one is the man, and three are the sea. The smallest is the door. “You are the lamp,” they say. “You stand there, and you shine, and when she shuts him you go out.”'],
    parts: [{ is: 'marks', says: 'Shine.', inOrder: true, marks: [{ id: 'shine', says: 'You shine. “More,” says somebody. You hold your arms out. That is better.' }, { id: 'sea', after: 10, says: 'The sea runs back and forth and shrieks. The man has to hop, because he has only got one oar.' }, { id: 'shut', after: 10, says: 'She counts to twenty. She does it honestly, with her eyes shut. Then she shuts the smallest, and he says “bang”.' }, { id: 'out', says: 'You go out. You fold your arms over your head, and in there it is dark and smells of your sleeve.' }, { id: 'planks' }], spoilt: { laughed: 'You laughed. “Lamps do not laugh,” says the sea. They all go back to their places. From the beginning.' } }],
    end: '“And now?” you say. “Now somebody else is the door,” they say. The man has flopped down on the planks. “I was there at eighteen!” he says. “You always count too quickly!” “No,” says she. “You always start too late.” They look at each other. Then they change over.',
  },
  {
    id: `${T.gold}.chain`, title: 'Nine hundred steps, and nobody climbs them', land: I, sub: 'Pier Aunt Suli', again: true, gives: { body: true }, when: { hours: [7, 17] },
    later: { asks: ['A ship is in. They are standing on the steps already, all the way up, and there is a gap between the grandmother and the boy.'], ends: ['The last sack comes down with a hat on it. All the way up somebody is laughing, and one man has no hat.', 'The boy sings a different word today. It is “but”.', '“You lean,” says the grandmother afterwards. “My husband leant.” It is more than she usually says.'] },
    asks: ['A whole ship is to be loaded, and nobody runs. They stand in a line from the top to the bottom, one on every fourth step, and the sacks come down from arm to arm. “You must not take it,” says Pier Aunt Suli. “You must only not stop it.” Between a grandmother and a boy there is a gap.'],
    parts: [{ is: 'marks', says: 'Not take it. Only not stop it.', inOrder: true, marks: [{ id: 'gap' }, { id: 'first', after: 5, says: 'The first one always comes harder than one thinks. The grandmother clicks her tongue.' }, { id: 'tenth', after: 15, says: 'You have stopped using your arms. It swings, and you go with it, and then it is gone.' }, { id: 'song', after: 15, says: 'It comes up from below, a song, one word to a sack. You get the word “and”.' }, { id: 'last' }], spoilt: { stopped: 'You held on to one for a moment, to get your breath. Above you a hundred people are standing with a sack in their arms, and below you a hundred with none. “And!” says the boy. Back to the start of the row.' } }],
    end: 'The last one comes down with a flower stuck in it, and everybody has to smell it as it goes by. Then your arms go up by themselves. They go on doing it until the evening, whenever anybody walks past you.',
  },
  {
    id: `${T.netmend}.hole`, title: 'What went out through it', land: I, sub: 'Net Father Ou', again: true, when: { hours: [6, 20] },
    later: { asks: ['Net Father Ou is holding it up against the sky. “That one is fresh,” he says. “Whose is it?”'], ends: ['He tells you about one that was as long as the boat. His wife, indoors, says “shorter”.', 'It is shut, and it is red. The brown twine was under the cat.', 'He looks at your last knot for a while, and ties another over it.'] },
    asks: ['“Before one shuts a hole one ought to know whose it was,” says Net Father Ou. He holds the net up against the sky, and there it is. “If it was a shark, then thicker twine. If it was the rock, then a thicker captain. Look at the ends.”'],
    parts: [
      { is: 'guess', says: 'Who was that?', tries: 2, wrong: '“He would have been insulted,” says Net Father Ou. “He would have made a much better one.”', among: [
        { id: 'shark', label: 'A shark', tell: 'It is a clean half moon, as if from a biscuit. All the ends are of the same length.' },
        { id: 'rock', label: 'A rock', tell: 'A long tear, and the ends are frayed, and on one there is a little green slime. It did not want to be anywhere. It was there already.' },
        { id: 'turtle', label: 'A turtle', tell: 'Two holes next to each other, and between them the twine has been pushed apart, not torn. Somebody was in there for a while, and then thought of using their elbows.' },
        { id: 'crab', label: 'Crabs', tell: 'It is not one hole, it is thirty, all of them small and neat, and all round where the bait was hanging.' },
        { id: 'knife', label: 'Somebody with a knife', tell: 'It has been cut, twelve meshes, from the inside to the outside. At the last a little hair is still hanging, long and quite green.' },
      ] },
      { is: 'marks', says: 'Then shut it. Once round, from one sound mesh to the next, and never pull.', holding: 'needle', inOrder: true, marks: [at('knot1', 'Over, under, through. He holds his thumb where yours ought to be.'), at('knot2', 'It looks like a mesh. It looks like a mesh made by somebody on a horse, but it is one.'), at('knot3', 'His wife goes by with the washing, looks, and says “hm”. He says that that is high praise.'), at('knot4', 'The last one meets the first. That is the moment at which one finds out.')], spoilt: { pulled: 'You were in a hurry, and pulled. The whole net has drawn itself together like the mouth of an aunt. “She will let go again,” says Net Father Ou. “They do, if one waits.” He picks it open, and you begin at the first knot.' } },
    ],
    end: 'He bites off the twine, and goes over it with his thumb. “In my whole life,” says Net Father Ou, “I have never caught anything that was half as interesting as what got away.” Now it is shut, and he looks a little sorry.',
  },
  {
    id: `${T.ring}.round`, title: 'Once round, always the same way', land: I, sub: 'Granny Lotus-Boat', gives: { insight: 'moon' }, when: { hours: [4, 7] },
    asks: ['“They open at first light,” says Granny Lotus-Boat, “with a pop. You will not hear it if you are waiting for it. So I row, and then I am not waiting.” She gives you the oar. “Always with the ring on your left. And no splashing. One is not on the way to anywhere.”'],
    parts: [{ is: 'marks', says: 'Once round, and quietly.', holding: 'oar', inOrder: true, marks: [{ id: 'east' }, { id: 'south', after: 12, says: 'The drops run off the oar, and each makes a ring, and they all go in to the middle.' }, { id: 'west', after: 12, says: 'You have thought of nothing for about ten strokes. You notice that because you are thinking about it.' }, { id: 'north', after: 12, says: 'Behind you, near, somebody says “pop”. You do not turn round. Pop. Pop.' }, { id: 'jetty' }], spoilt: { splashed: 'It was only a splash. But every frog on this side has gone in, and a door has opened on the shore. Rest the oar until it is smooth again, and begin from the jetty.' } }],
    end: 'When you are out of the boat you may look. All along the way that you have come they are open, and in front of you, where you have not been, they are still shut. “Tomorrow somebody else,” says Granny Lotus-Boat. “They cannot all do it in one day.”',
  },
  // ---- Ghostlight Fens
  {
    id: `${T.lampwick}.lamps`, title: 'Light them on the way out', land: G, sub: 'Tea Aunt Wick', again: true, when: { hours: [17, 22] },
    later: { asks: ['She has the can ready. “Thirty,” says Tea Aunt Wick. “On the way home you look at your feet. You may hum.”'], ends: ['The can is as heavy as when you set out. Tea Aunt Wick puts it back under the counter without a word.', 'There is a small wet hand print on the handle. She wipes it off with her apron.', '“Did you hum?” asks Tea Aunt Wick. You did. “I thought so,” she says. “They were still at it when you came in.”'] },
    asks: ['“Thirty poles,” says Tea Aunt Wick, “and you light them on the way out. On the way home you do not look at them. You will feel that somebody is lighting one behind you. That is quite all right. They only want to help.” She fills your can to the brim.'],
    parts: [{ is: 'marks', says: 'Out along the causeway, and home, and do not count.', holding: 'oilCan', inOrder: true, marks: [{ id: 'pole1' }, { id: 'pole10' }, { id: 'pole20', says: 'Out over the water a second row is burning, at the same height, and it is going the same way as you.' }, { id: 'pole30', says: 'You have hung up your can on the last. Something has taken it down, and filled it, and hung it up again.' }, { id: 'home' }], spoilt: { looked: 'You looked round. It went out, at once, and it is so embarrassed that the two next to it have gone out as well. Go back, and light them again, and hum something.' } }],
    end: 'She looks into the can. It is fuller than it was. “They always do that,” says Tea Aunt Wick. “I used to pour it back out there. Then I thought, one can take a present, too.”',
  },
  {
    id: `${T.pale}.ford`, title: 'No, my left', land: G, sub: 'Ford Mother Pei', gives: { body: true }, when: { hours: [6, 20] },
    asks: ['The water is black, and you cannot see your own knees in it. Ford Mother Pei stands in the middle with her skirts tucked up. She has got a stick, and does not use it. “It is not deep,” she says. “It is only that it holds on. Whoever hurries it holds on to more.”'],
    parts: [{ is: 'marks', says: 'From white stone to white stone, as she calls it.', inOrder: true, marks: [{ id: 'left1' }, { id: 'left2', says: '“No, my left.”' }, { id: 'stand', after: 12, says: '“Now stand still. It would like to have a look at you.” Something goes round your ankle once, softly, as one feels cloth in a shop.' }, { id: 'right1' }, { id: 'bank' }], spoilt: { hurried: 'You hurried. You are in up to your waist now, and it is very fond of you. Ford Mother Pei does use the stick for that. You hold on to it, and go back to the beginning.' } }],
    end: 'When you are standing on the other side your boots are clean. They have been cleaned. “It does that for some people,” says Ford Mother Pei. “It has never once done my skirt.”',
  },
  {
    id: `${T.tallow}.dip`, title: 'The seventeenth', land: G, sub: 'Chandler Fei', keep: 'a candle of seventeen dips', use: { is: 'shelf', line: 'One is supposed to burn it. You have lit it twice, for a moment, and then blown it out again.' }, when: { hours: [7, 18] },
    asks: ['“Seventeen times in, and seventeen times you wait,” says Chandler Fei. “After the tenth it already looks like a candle. That is the trap. Then everybody goes home.” He hands you a stick with one wick on it. It looks like something that one would find on one’s sleeve.'],
    parts: [{ is: 'marks', says: 'In, out, and wait.', inOrder: true, marks: [{ id: 'dip1' }, { id: 'dip5', after: 12, says: 'It is a thread that has got a cold.' }, { id: 'dip10', after: 12, says: 'It is a candle. You could go home.' }, { id: 'dip16', after: 12, says: 'It is a candle. It was a candle before. Your arm has begun to shake.' }, { id: 'dip17', after: 12 }], spoilt: { soon: 'You did not wait. The new coat has taken the old one off with it, and at the bottom of the vat something lies that is shaped like a pear. He gives you another wick.' } }],
    end: 'It is quite straight, and as white as a tooth, and when you knock on it, it sounds like something. “The seventeenth nobody can see,” says Chandler Fei. “It burns an hour longer because of it. Nobody has ever noticed that, either. They only say, that was a good evening.”',
  },
  {
    id: `${T.last}.five`, title: 'Four. Sit down, if you like', land: G, sub: 'Pier Widow Ru', when: { hours: [18, 24] },
    asks: ['Four boats are lying at the pier. Pier Widow Ru sits under the lamp and looks out, and out there are a hundred lights, and every one of them is moving. “One of those is ours,” she says. “I never know which. One must not wave at the wrong one. It waves back, and then one has it at the door.”'],
    parts: [
      { is: 'marks', says: 'Sit down, and look.', inOrder: true, marks: [{ id: 'bench' }, { id: 'look', after: 20, says: 'They go up and down. You begin to see that they all go up and down together, as if they were hanging on one string.' }, { id: 'look2', after: 20, says: '“My husband was the sixth,” says Pier Widow Ru. It is the only thing that she says about that.' }] },
      { is: 'guess', says: 'Which of them is the fifth boat?', tries: 2, wrong: 'You were about to raise your hand. She lays hers on it. “No,” she says. “Look how kindly it is coming.”', among: [
        { id: 'jerk', label: 'The one that jerks', tell: 'A hundred of them glide. One goes forward, and stops, and goes forward, and stops. Somebody is rowing, and is tired.' },
        { id: 'swears', label: 'The one that has just gone out', tell: 'One has gone out. It is dark there, and somebody says a word. Then it is alight again. None of the others has ever needed a second try.' },
        { id: 'yellow', label: 'The yellow one', tell: 'They are white, with a little green in them. One of them is yellow, like a kitchen.' },
        { id: 'low', label: 'The one that goes under behind the reeds', tell: 'When they come to the reeds they go through them. One goes behind.' },
      ] },
    ],
    end: 'It bumps against the pier, and a man climbs out and says that he is hungry. Pier Widow Ru counts, with her finger, from one to five. She turns the lamp down, but not out. “One leaves it a little bit on,” she says. “In case somebody should like to know where it is.”',
  },
  // ---- Fallen Battlefield
  {
    id: `${T.banner}.lost`, title: 'He only wants his hat', land: X, sub: 'Quartermistress Xue', when: { hours: [18, 5] },
    asks: ['In the shed the relics lie on shelves, with numbers. Since yesterday a helmet has been talking. It is not saying anything dreadful. It says, “Excuse me.” It says it about every four minutes. “I have got forty people here who have to sleep,” says Quartermistress Xue. “Would you go in and ask it?”'],
    parts: [
      { is: 'marks', says: 'Go in, and be polite to it.', inOrder: true, marks: [{ id: 'shelf', says: '“Excuse me,” says the helmet. “You have not seen a hat, by any chance? A felt one. I had it on underneath.”' }, { id: 'asked', after: 8, says: '“My mother made it. I know that there are more important things. I did not like to trouble anybody.”' }] },
      { is: 'marks', nextDay: true, says: 'It was found at the third marker. Go and look there again.', inOrder: true, marks: [{ id: 'marker' }, { id: 'felt', says: 'Something is sticking out of the ground that everybody took for moss. It is flat, and brown, and has got earflaps.' }, { id: 'shed' }] },
    ],
    end: 'You lay the hat on the shelf, and set the helmet on top. For a while there is nothing. “Oh,” it says then. After that it does not say anything more. Quartermistress Xue takes away the number. In the morning she puts the shelf by the window.',
  },
  {
    id: `${T.iron}.sort`, title: 'Put it to your ear', land: X, sub: 'Picker Foreman Hei', again: true, gives: { skill: 'forging' }, when: { hours: [7, 18] },
    later: { asks: ['There is another on the cart. “Left or right?” says Picker Foreman Hei. “Ear.”'], ends: ['He chalks his mark on it. The next one is in your hands before that one has landed.', 'He holds it a moment longer than he needs to, and then puts it where it belongs.', '“I took one home once,” says Picker Foreman Hei. “My wife said, ‘That is iron.’”'] },
    asks: ['They all come out of the ground in the same way, black, and as long as an arm. “Ore we sell,” says Picker Foreman Hei. “Swords we do not. Those go to the Order, on the cart. If you can no longer see it, you can still hear it. Every piece of iron remembers the last thing that it was used for.”'],
    parts: [{ is: 'guess', says: 'What was this one?', tries: 2, wrong: 'He holds it to his own ear. “No,” he says. “It would not sound so sorry.” Or: “It would sound sorrier.” One cannot quite make him out.', among: [
      { id: 'ore', label: 'It is only ore', tell: 'You knock. It says “tock”, and there is nothing behind it. It has not been anything yet. You knock again, and it says “tock”.' },
      { id: 'sword', label: 'It was a sword', tell: 'It gives a thin, high note, and does not stop when you want it to. You lay it down very quickly.' },
      { id: 'plough', label: 'It was a ploughshare', tell: 'It hums low and even. For the space of a breath you smell wet earth.' },
      { id: 'pot', label: 'It was a cooking pot', tell: 'It says “bong”, as broad as a stomach. Behind you somebody has just said that he is hungry.' },
      { id: 'bell', label: 'It was a bell', tell: 'You have not even knocked. The wind has gone past it, and up and down the line everybody has raised their heads.' },
    ] }],
    end: 'He chalks a mark on it and puts it where it belongs. The left-hand heap is large, and the right-hand one gets smaller every year. “When there are no more on the right,” says Picker Foreman Hei, “I am going to stop. Then I shall see what I have got ears for.”',
  },
  {
    id: `${T.well}.queue`, title: 'It begins there', land: X, sub: 'Well Keeper Kui Liu', when: { hours: [21, 4] },
    asks: ['At night there are two queues at the well, one on each flight of steps. One cannot see them. One sees that the bucket goes down by itself. “They have stood opposite each other like that since then,” says Well Keeper Kui Liu. “I have only got two hands. For the ones on the left it always takes too long. They do not complain.”'],
    parts: [{ is: 'marks', says: 'Take the left side. Draw, and hold it out, and wait until it has got lighter.', holding: 'ladle', inOrder: true, marks: [{ id: 'first', says: 'You hold out the ladle into the dark. It gets lighter. Somebody has breathed out.' }, { id: 'second', after: 8 }, { id: 'young', after: 8, says: 'This one takes a long time. Then something is lying in the ladle. It is a button. You put it into your pocket, and bow.' }, { id: 'across', after: 8, says: 'On the right side Kui Liu has come to the end as well. For the space of a breath the two of you are the only ones who are moving.' }, { id: 'last' }], spoilt: { spilt: 'You were startled, and it went over the step. Nobody pushed. They wait. They are used to that. Fill it again.' } }],
    end: 'Towards morning the last on the left lets the last on the right go first. You could not say how you know. Kui Liu has seen it too. He takes off his cap. “It has taken them long enough,” he says. He has to blow his nose.',
  },
  // ---- Cloudpiercer
  {
    id: `${T.saddle}.tale`, title: 'Page two hundred and eleven', land: P, sub: 'Brother Wuyin', keep: 'the tale, as a pilgrim wrote it', use: TALE, when: { hours: [6, 20] },
    asks: ['Whoever comes through Cloudsaddle writes something into the guest book. It is in its ninetieth volume. “Somebody wrote down your story,” says Brother Wuyin, “but I do not know who, or when. They did not write the end. It says ‘continued at the top’. There is no book at the top.”'],
    parts: [
      { is: 'marks', says: 'Look for it. Volume forty, or a little after.', inOrder: true, marks: [{ id: 'forty', says: '“Feet bad. View good.” “View not visible. Feet bad.” It goes on like this for page after page.' }, { id: 'found', says: '“She shut the door, and I came too late. I tell it as if it had been somebody else. I have told it all the way up. Nobody has asked me anything. The monk gave me soup.”' }] },
      { is: 'marks', nextDay: true, says: '“Continued at the top,” it says. It need not be a book.', inOrder: true, marks: [{ id: 'climb' }, { id: 'last', says: 'By the last step but one there is a flat stone, where everybody sits down. On the under side, where one’s hand goes when one gets up, somebody has scratched something.' }, { id: 'read', says: '“I am going home to knock again.”' }, { id: 'down' }] },
    ],
    end: 'You tell Brother Wuyin. He goes along the shelf to the next volume but one, and turns the pages for a long time, as far as page two hundred and eleven. It is the same hand, only shakier. “Feet bad,” it says. “View good. We came up together this time. She says that it is draughty.”',
  },
  {
    id: `${T.saddle}.beans`, title: 'It bubbles, and it is not hot', land: P, sub: 'Kitchen Sister Lao', gives: { skill: 'cuisine' }, when: { hours: [4, 20] },
    asks: ['The beans have been on since yesterday, and they are as hard as pilgrims. “It boils and boils,” says Kitchen Sister Lao, “and it cannot even manage a bean. It is the mountain. The higher one goes, the sooner it is content with itself.” She looks at the pot as one looks at a nephew.'],
    parts: [{ is: 'solve', says: '“One would have to hold it down,” says Kitchen Sister Lao, “so that it cannot get away so quickly. But whatever one puts on first must be tight, or it only blows. And for goodness’ sake look first whether there is enough water in it. And one opens it last of all, when it has stopped being angry.”', right: ['water', 'dough', 'stone', 'wait', 'open'], wrong: 'There are beans on the ceiling. A pilgrim is sitting underneath, with his bowl held out, and says that this is the best seat he has had since the valley. From the beginning.', turns: [
      { id: 'open', label: 'Take off the lid' }, { id: 'stone', label: 'Put a big stone on the lid' }, { id: 'water', label: 'Look at the water' }, { id: 'wait', label: 'Let it cool' }, { id: 'dough', label: 'Seal the lid with dough' },
    ] }],
    end: 'She squashes one between two fingers. It gives way at once. Kitchen Sister Lao does not say anything. She goes to the door and rings the bell, though it is an hour too early, and down the whole stair people begin to walk faster.',
  },
  {
    id: `${T.pinegate}.saw`, title: 'You only ever pull', land: P, sub: 'Left and Right', gives: { skill: 'woodcutting' }, when: { hours: [7, 17] },
    asks: ['“He has got a bad back,” says Left. “It is his back,” says Right. “I only said that I would lie down for it.” The one handle of the saw is free. “Do not push,” they say, both of them, from two directions. “Whatever you do. If you push, it bends, and then it sings, and then we are all sorry.”'],
    parts: [{ is: 'marks', says: 'Pull. Let go. Pull.', inOrder: true, marks: [{ id: 'bark' }, { id: 'rhythm', after: 15, says: 'It says “you”, and then it says “me”. On the third pull you are both breathing with it.' }, { id: 'heart', after: 15, says: 'In the middle it smells different. It is from before either of you.' }, { id: 'through', after: 15 }], spoilt: { pushed: 'You pushed. It bent, and it sang, on two notes. Far down the valley a dog has answered. Left lays his forehead on the trunk. “Everybody does it once,” says Right from the grass. Begin again.' } }],
    end: 'It drops, and you both stagger back by exactly the same distance. “There,” says Left. He looks at you, then at his brother in the grass, and something seems to occur to him. “You have been pushing,” he says. “All these years.” “Only a little,” says Right.',
  },
  {
    id: `${T.fields}.cloth`, title: 'Something to drink', land: P, sub: 'Dew Aunt Meng Xia', again: true, when: { hours: [3, 7] },
    later: { asks: ['It is still dark. Dew Aunt Meng Xia gives you your four. “Corners,” she whispers.'], ends: ['The sun comes, and the slope is dry. Today it tastes a little of thyme.', 'Nobody talks until everybody has drunk. Then they all talk, and it is about the goat.', 'It was a heavy dew, and there are two mouthfuls each. The small boy has both cheeks full.'] },
    asks: ['It is still dark, and the whole village is standing barefoot on the terraces. “You lift it at two corners,” whispers Dew Aunt Meng Xia. “You do not drag it. If you drag it, it all runs back to where it came from. And you must be done before the sun. She drinks as well.”'],
    parts: [{ is: 'marks', says: 'Lift, carry, wring. Four cloths before the sun.', inOrder: true, within: 150, marks: [{ id: 'cloth1' }, { id: 'jar1' }, { id: 'cloth2' }, { id: 'jar2', says: 'It is so clear that the jar looks empty until you put your hand in.' }, { id: 'cloth3' }, { id: 'jar3' }, { id: 'cloth4' }, { id: 'jar4' }], spoilt: { dragged: 'You dragged it. A long wet stripe, and at the end of it a goat, who gets up early for this. Lay the cloth out again, and begin with the next row.' } }],
    end: 'The sun comes over the edge, and the whole slope lights up and is dry. They all take one mouthful, standing. Nobody gulps. A small boy holds his in his cheek all the way to school, to have something of it later.',
  },
  {
    id: `${T.silver}.dark`, title: 'Until you are no longer afraid of it', land: P, sub: 'Night Foreman Xing', gives: { insight: 'star' }, when: { hours: [19, 5] },
    asks: ['“Every lamp stays out here,” says Night Foreman Xing. “It is shy. If you come in with a light, it is a grey wall, and you think that we have made it all up.” He pinches out his own. “You are going to see all sorts of things at first. Those are yours. Wait until you have got through them.”'],
    parts: [{ is: 'marks', says: 'Past the third curtain, and wait.', inOrder: true, marks: [{ id: 'curtain' }, { id: 'yours', after: 15, says: 'Wheels, sparks, something with a face. They are yours. You let them go by.' }, { id: 'black', after: 20, says: 'Now it is only black. It is much larger than before.' }, { id: 'vein', after: 20, says: 'There, at the height of your knee, is a thread. Then it has a branch. Then you see that you are standing under it, and that it goes right over you and down on the other side.' }, { id: 'out' }], spoilt: { light: 'You struck a light. It was a reflex. All the way along the gallery people have shouted “oh”. It is a grey wall now. It takes an hour. You wait it out on the bench.' } }],
    end: 'When you come outside there are the others, up there, a great many of them, and very loud. Night Foreman Xing leans on his pick and looks from the one to the other. “They fell out of there,” he says. “We are only seeing to it that they get home.”',
  },
  {
    id: `${T.seaward}.sea`, title: 'He would like you to say something', land: P, sub: 'Old Yonder', when: { hours: [5, 20] },
    asks: ['“There,” says Old Yonder. He has turned you round by the shoulders. “You need not say that it is beautiful. Everybody says that it is beautiful, and then they look at their feet again. Sit down. Say something when it has got something to do with it.”'],
    parts: [
      { is: 'marks', says: 'Sit down, and look, until there is something.', inOrder: true, marks: [{ id: 'bench' }, { id: 'clouds', after: 20, says: 'Clouds, all the way to the edge. Then you see that the edge is not a cloud.' }, { id: 'line', after: 20, says: 'It is as thin as a line drawn with a ruler. Somewhere down there people are standing on a beach, and see a mountain, and do not know that somebody is sitting on it.' }] },
      { is: 'choose', says: 'He has got a board on his knees, and a piece of chalk.', options: [
        { id: 'far', label: '“So that is how far I have come.”', says: 'He writes it down. “That is the first one with somebody in it,” he says.' },
        { id: 'small', label: '“From here nobody is late.”', says: 'He writes it down, and then sits there with the chalk in his hand and looks down the road himself.' },
        { id: 'wave', label: 'Say nothing, and wave', says: 'Old Yonder looks at you, looks out, and slowly puts up his own hand. He draws that: a hand. It is not very like.' },
      ] },
    ],
    end: 'He hangs the board up over the door, on the side that the pilgrims see. The first one comes round the bend with his head down. He reads. He stands still. Then he turns round, and Old Yonder nudges you, so hard that it hurts.',
  },
  // ---- Southern Wilds
  {
    id: `${T.cord}.parcel`, title: 'One for the forest', land: S, sub: 'Cook Red Yam', when: { hours: [5, 17] },
    asks: ['Outside, by the last post with a red cord on it, somebody has to lay down the dumpling. “I have done it for thirty years,” says Cook Red Yam, “and every evening it is still lying there. It has never once eaten one. I am a good cook. I take it personally.” She has wrapped this one up twice.'],
    parts: [
      { is: 'marks', says: 'Take it out there, and have a look at the spot.', holding: 'dumpling', inOrder: true, marks: [{ id: 'post' }, { id: 'heap', says: 'On this side of the post thirty years of dumplings have become a rather good piece of ground. Something with blue flowers is growing in it.' }, { id: 'other', says: 'On the other side the grass has been pressed flat, in a large, round spot, close beside the post. Somebody sits here. They sit here often, and lean over, and do not come across.' }] },
      { is: 'choose', says: 'It is an arm’s length from this side of the cord to that.', options: [
        { id: 'over', label: 'Reach across and lay it down there', says: 'You unwrap it and put it on a leaf. You pull your arm back again. Nothing has happened to it.' },
        { id: 'cord', label: 'Lay it exactly on the line', says: 'You balance it on the root below the cord, so that half of it is here and half of it is there. It seems to you the politest way.' },
      ] },
      { is: 'marks', nextDay: true, says: 'And in the morning.', inOrder: true, marks: [{ id: 'gone', hours: [5, 12], says: 'It is gone. The leaf has been folded, twice, and laid back on this side of the post. On it there are three blue flowers.' }, { id: 'kitchen' }] },
    ],
    end: 'Cook Red Yam has put the flowers in a cup. She says that it is the pollen. Then she makes nine more, with ginger this time, and asks you whether you think that it likes ginger.',
  },
  {
    id: `${T.haven}.harbour`, title: 'Berth one', land: S, sub: 'Harbour Master Tuo', when: { hours: [7, 18] },
    asks: ['“There are regulations,” says Harbour Master Tuo. He has a cap on, and a whistle, and behind him the grass is moving in long waves. “A harbour with no ship is a quay. A quay with no ship is a wall. I am sixty-eight. If somebody were to come in, only once, quite according to the regulations.”'],
    parts: [
      { is: 'marks', says: 'There is a handcart behind the shed. It has got a pole on it that could be a mast.', holding: 'handcart', inOrder: true, marks: [{ id: 'cart' }, { id: 'meadow', says: 'You stand out in the meadow and wait for the signal. He has run up a flag. He has to look up which one.' }, { id: 'buoy', says: 'To the left of the buoy. It is a pumpkin, but it is on the left.' }, { id: 'berth', says: '“Fend off!” shouts Harbour Master Tuo. His voice cracks. You fend off. You throw him the rope, and he catches it as if he had done nothing else in his life.' }, { id: 'ashore' }], spoilt: { aground: 'You have run aground on the cow. It is written down. He asks you quite formally whether there is any loss of life. Then you may put out again.' } },
      { is: 'choose', says: 'He has opened the book. It is a large one, and the first page is white. “Cargo?” he says, and licks his pencil.', options: [
        { id: 'none', label: '“None. I only came to see the harbour.”', says: 'He has written it down. He has to take off his spectacles, because of the wind.' },
        { id: 'grass', label: '“Grass.”', says: '“Grass,” he writes. “How much?” You both look round you. “A good deal,” says Harbour Master Tuo.' },
      ] },
    ],
    end: 'He blows his whistle, and you may go ashore. In the evening the whole village comes and looks at it: a handcart, made fast fore and aft, with a lantern at the mast. Nobody laughs. The next day there is a second one, at berth two. It is the baker’s.',
  },
  {
    id: `${T.mere}.quiet`, title: 'When they stop', land: S, sub: 'Reed Uncle Sang', again: true, when: { hours: [6, 17] },
    later: { asks: ['They are singing. “Good,” says Reed Uncle Sang, and takes hold of your belt.'], ends: ['They begin again, one after another. Reed Uncle Sang ties up the bundle with one hand. The other still has your belt.', '“Excuse us,” he says to the water, and by now you say it too.', 'One has started off on a note of its own. The rest wait until it has finished.'] },
    asks: ['Four hundred frogs are singing, and you are to cut reeds. “You need not look round,” says Reed Uncle Sang. “They do that for us. When they are quiet, you are quiet. You do not ask why. Whoever wanted to know why is not here any more.” He gives you the sickle, and takes hold of your belt.'],
    parts: [
      { is: 'marks', says: 'Cut along the edge, and do not splash about. They can put up with a sickle. They cannot put up with a hurry.', holding: 'sickle', inOrder: true, marks: [at('reeds1', 'Low down, and towards you. The first bundle leans against your leg like a tired child.'), at('reeds2', 'One of them is sitting on the stalk that you wanted. You take the one beside it.'), at('reeds3', 'Somewhere in front of you one voice drops out. Then ten.')], spoilt: { splashed: 'You ran, and it splashed, and four hundred frogs have shut their mouths. “That was you,” says Reed Uncle Sang. He begs their pardon, and it takes a long time. From the first bundle.' } },
      { is: 'marks', says: 'Now they have all stopped, on every side. Go and stand by the old post, and do not move until they begin again.', marks: [{ id: 'post', after: 15, says: 'The reeds move where there is no wind. They move in a line, past you, and on. The hand in your belt has got very tight. Then somewhere one of them says “rek?”' }], spoilt: { stirred: 'You have moved, and the reeds have stopped moving. That is worse. He has pulled you out by the belt, and you are both lying on the bank. After a time he says, “Now again. As if you were the post.”' } },
    ],
    end: 'They begin again, one, then ten, then all of them. Reed Uncle Sang lets go of your belt. “Three more bundles,” he says, and then, to the water, “excuse us.”',
  },
];

export const TOWNS_TASKS: Task[] = [...AZURE, ...WATER, ...FAR];
