// DRAFTS: who is worth coming back to in the settlements that already stand, and what can be looked at there
// (docs/world-plan/TWO-LANDS-PLAN.md, section 11; docs/world-plan/HOW-TO-WRITE-A-PLACE.md). What is done there is
// ../../tasks/lands/towns.ts, and where each settlement is shared/world/town-spots.json. This file is no land's own: it has the
// towns and villages of all sixteen. The Azure Cloud Sect is with the sects. The owner said yes to them on 25 December 2026, and what ships is written from here.
import type { Ask, Spot } from '../types';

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
const did = (task: string): Ask => ({ did: task });
const chose = (task: string, as: string): Ask => ({ chose: task, as });
const days = (met: string, n: number): Ask => ({ met, days: n });
const tales = (of: number): Ask => ({ set: 'tales', of });

const AZURE: Spot[] = [
  {
    id: CITY,
    people: [
      {
        id: 'qin', name: 'Qin Ruomei', who: 'The herbalist. She smells you before she looks at you.', look: 'townswoman', hours: [7, 20], serves: ['doctor', 'market'], offers: [`${CITY}.leaves`],
        lines: [
          { says: 'You have been sleeping on straw, and you had onions. I am only saying what is there. Sit down.' },
          { says: 'You again, and in one piece. I had already got the needle out.', when: [days('qin', 3)] },
          { says: 'You have a nose. It wants washing, but it is a nose. Come by when the baskets come in.', when: [did(`${CITY}.leaves`)] },
        ],
        asks: [
          { id: 'where', ask: 'Ask where spirit grass grows', says: 'Under your feet, mostly. People climb the ridge for it and tread on it all the way up.' },
          { id: 'pine', ask: 'Ask about the oldest tree in these hills', says: 'The First Patriarch’s Pine. People bring me needles off it for their joints. It does nothing for joints. But they have had to walk to it and back, and so the joints are better.' },
        ],
      },
      {
        id: 'bian', name: 'Smith Bian', who: 'He makes ploughshares, and swords when he is made to.', look: 'porter', hours: [6, 19], offers: [`${CITY}.hammer`],
        lines: [
          { says: 'Speak up. Thirty years of this, and I only hear what is made of iron.' },
          { says: 'You have got ears. My wife says that I shouted at you for an hour. Did I? I did not hear any of it.', when: [did(`${CITY}.hammer`)] },
          { says: 'A sword comes back with a notch in it and a story. A ploughshare comes back with a notch in it and a turnip. I know which one I would sooner have for supper.', when: [days('bian', 4)] },
        ],
        asks: [{ id: 'stone', ask: 'Ask about the Sword-Testing Stone', says: 'It is split down the middle. Every young fool in the hills has hit it, and then they bring me the sword. I should like to put up a sign with my address.' }],
      },
      {
        id: 'mu', name: 'Joiner Mu', who: 'He will tell you that it is not finished.', look: 'townsman', hours: [7, 18], offers: [`${CITY}.drawer`],
        lines: [
          { says: 'Do not lean on that. Nor that. You may lean on the wall, I did not make the wall.' },
          { says: 'It opens! Three generations, and it was the damp. I have told my wife that I found it out myself. She asked who had been here.', when: [did(`${CITY}.drawer`)] },
        ],
        asks: [{ id: 'wood', ask: 'Ask what wood is best', says: 'Walnut. There is none, because the tax house wanted a staircase. So it is elm. Look at that. Elm! I have to be civil to it all day.' }],
      },
      {
        id: 'fu', name: 'Captain Fu', who: 'The captain of the watch. He sleeps from four until six.', look: 'guard', serves: ['board'], offers: [`${CITY}.tower`],
        lines: [
          { says: 'Three notices on the board, and one of them is mine. I have lost a glove.' },
          { says: 'The one on the roof of the dyer’s has moved to the baker’s. It is warmer. I have told the baker that it is cats.', when: [did(`${CITY}.tower`)] },
          { says: 'I know your step by now. That is worth something at night. It means I do not throw the stool.', when: [days('fu', 5)] },
        ],
        asks: [
          { id: 'night', ask: 'Ask whether it is safe at night', says: 'In the city? One man was bitten, before I had the watch. He was very drunk, and it was a very small wolf, and he only lost the hat.' },
          { id: 'cave', ask: 'Ask whether he has seen the hermit', says: 'He used to come down for salt. He had a cave up there, where the cloud sits lowest. The last lot is still lying at the gate. We dust it.' },
        ],
      },
      {
        id: 'hu', name: 'Tea Master Hu', who: 'He keeps the teahouse. He has views on lids.', look: 'teaMaster', hours: [7, 23], serves: ['teahouse', 'restaurant'], offers: [`${CITY}.table`],
        lines: [
          { says: 'Wait. Wait. Now drink it. You see, you were thirsty two moments too early.' },
          { says: 'Your table is free. It is always free. I have told people that there is a leg missing, and I hold it up with my foot when they look.', when: [did(`${CITY}.table`)] },
          { says: 'You lift the lid with the left hand. I have thought about you a good deal on account of that.', when: [days('hu', 4)] },
        ],
      },
      {
        id: 'storyteller', name: 'Old Bai, the storyteller', who: 'He tells the same story as everybody. He would like to have it as they tell it elsewhere.', look: 'oldMan', hours: [16, 23],
        lines: [
          { says: 'There is a story about a woman who shut a door and a man who came too late. They tell it in every town under heaven, and in every town it is about somebody they knew. I only have it from here. If you go about, listen, and bring me how it goes.' },
          { says: 'From a different town! And there he comes too late as well? I had hoped that one of them might have run.', when: [tales(1)] },
          { says: 'Three of them now. In none of them does anybody say why she shut it. I had always thought that I had forgotten that part.', when: [tales(3)] },
          { says: 'Six. I told it last night with your six put end to end. Nobody went home. At the end a carter stood up and said, “She was cold, that is all. She shut it because she was cold.” And do you know, I have nothing to say against it.', when: [tales(6)] },
        ],
        asks: [
          { id: 'here', ask: 'Ask how they tell it in Cloudrest', says: 'She waits until the lamp has burnt down. Then she gets up and shuts the door. He comes round the corner with the oil. That is all. People here like to go home and look at their lamps.' },
          { id: 'how', ask: 'Ask what he wants it for', says: 'I am seventy-one. I have told it four hundred times and have never once liked her. I should like to be fair to her before I stop.' },
          { id: 'late', ask: 'Ask how he tells it now', says: 'He leans over the block and does not bang on it. “He is late,” he says, “and he knows it, and so he runs. She has shut the door because of the draught. It is not locked. It never was. In four hundred times I never once let him try the handle.”', when: [tales(6)] },
        ],
      },
      {
        id: 'cui', name: 'Auctioneer Cui', who: 'He has sold a thing to a man who had come in out of the rain.', look: 'auctioneer', hours: [9, 21], serves: ['auction'], offers: [`${CITY}.chairs`],
        lines: [
          { says: 'Touch your ear, and it is yours. So do not touch your ear. I tell everybody, and every week somebody goes home with a cupboard.' },
          { says: 'You watch the feet. Good. I watched faces for ten years, and I was wrong for nine of them.', when: [did(`${CITY}.chairs`)] },
        ],
      },
      {
        id: 'elder', name: 'Elder Fang of the six rolls', who: 'He signs for all six unions, and was thrown out of one of them.', look: 'scholar', hours: [8, 18], serves: ['union'],
        lines: [
          { says: 'Which roll? Six crafts, six rolls. Cooks at the end, please, and wipe your hands first. No, you need not be a cook. Everybody wipes their hands.' },
          { says: 'It was the cooks. Since you have never mentioned it, I may as well tell you. It was a steamed egg of my own, and there was a roof.', when: [days('elder', 3)] },
        ],
      },
      {
        id: 'steps', name: 'The man on the north steps', who: 'He sits where the sun is. He has not got a bowl out.', look: 'oldMan', hours: [8, 19], offers: [`${CITY}.likeit`],
        lines: [
          { says: 'I am not begging. I am sitting down. But if you have a bun that you do not want, we could talk about it.' },
          { says: 'You are carrying it in your shoulders. Everybody does, the first year. Put it lower.', when: [{ realm: 2 }] },
          { says: 'I slept last night. Right through. It is a long time since anybody told me anything that was not for my own good.', when: [did(`${CITY}.likeit`)] },
        ],
        asks: [{ id: 'who', ask: 'Ask what he did before', says: '“This,” he says, “but higher up.”' }],
      },
      {
        id: 'chalk', name: 'Two children with a piece of chalk', who: 'One draws, and one keeps a look-out.', look: 'childGirl', hours: [8, 18], offers: [`${CITY}.fish`],
        lines: [
          { says: 'We are not drawing on anything. That was there.' },
          { says: 'There are six now. You will never find the sixth. The captain has it on his back.', when: [did(`${CITY}.fish`)] },
        ],
      },
    ],
    things: [
      { id: 'arch', name: 'The ten arches', use: 'Look up at them', offers: [`${CITY}.arch`], text: [
        { says: ['Ten arches go over the streets of Cloudrest, and people will tell you which family paid for each. For one of them they tell you two families, and then they look at each other.'] },
        { says: ['There is one street here where your teeth itch, since you have been stronger. You have been going round by the dyers.'], when: [{ realm: 2 }] },
        { says: ['The old one stands in its row with the other nine. When you pass underneath it, your teeth do not itch any more.'], when: [did(`${CITY}.arch`)] },
      ] },
      { id: 'notices', name: 'Old notices behind the new', use: 'Read the edges', text: [
        { says: ['Under this week’s notices are last year’s, and under those one that nobody has ever taken down. “Whoever has borrowed the long ladder is to bring it back. No questions will be asked. How is one question.” It has gone brown, and it is still up.', 'Further down: “Lost, between the Cloud-Washing Steps and home: one shoe, and my temper.”'] },
      ] },
      { id: 'yourTable', name: 'The table by the back window', use: 'Sit down', hidden: { until: [did(`${CITY}.table`)] }, text: [{ says: ['It rocks a little. He has offered to mend it, and you have said no.'] }], seat: 'Somebody has put a cup down beside you before you have shut your eyes. It is still warm when you open them.' },
    ],
  },

  {
    id: RIVER,
    people: [
      {
        id: 'lian', name: 'Fishwife Lian', who: 'She weighs honestly, and says so.', look: 'stallholder', hours: [4, 14], serves: ['trade'], goods: ['stream_minnow', 'willow_perch'], offers: [`${RIVER}.scales`],
        lines: [
          { says: 'Perch? Two? Three? A pound is a pound here. Come on, there is a queue, and my feet are wet. No, you cannot have that one, that one is my supper.' },
          { says: 'You have a level eye. If you ever get tired of heaven, there is a stool here.', when: [did(`${RIVER}.scales`)] },
        ],
        asks: [{ id: 'bites', ask: 'Ask what bites, and when', says: 'Perch before the sun is on the water, minnows after. Eel when you are not looking. If nothing bites at all, somebody upstream is washing a carpet.' }],
      },
      {
        id: 'xu', name: 'Old Xu', who: 'It is his boat, the one that does not go out.', look: 'fisherman', hours: [6, 21], offers: [`${RIVER}.boat`, `${RIVER}.hollow`],
        lines: [
          { says: 'She is not broken. She is not for sale. She is only not going. Is that so hard?' },
          { says: 'I had the oars out yesterday. I put them back. But I had them out.', when: [did(`${RIVER}.boat`)] },
          { says: 'So she was sitting on a lid the whole time. Do you know what I have been called in this town for eleven years? And I was holding it shut.', when: [did(`${RIVER}.hollow`)] },
        ],
      },
      {
        id: 'carp', name: 'Little Carp', who: 'He is nine, and is going to be a boat builder at Heronwatch. He has told everybody but his mother.', look: 'childBoy', hours: [7, 20], offers: [`${RIVER}.away`],
        lines: [
          { says: 'It is two days if you walk and one if you run. I have worked it out. I have not got anybody to walk with.' },
          { says: 'I only came back for a clean shirt. Did you know that you can tell a good plank by licking it? Zhao Mu says that he never told me that. He did, though.', when: [did(`${RIVER}.away`)] },
        ],
      },
    ],
    things: [
      { id: 'smokehouse', name: 'The smoke house', use: 'Look in through the smoke', offers: [`${RIVER}.smoke`], text: [
        { says: ['Forty perch hang by their tails in the dark, all looking the same way, like people at a play. You come out weeping, and nobody asks you what is wrong.'] },
        { says: ['One rail is yours now. It has a rag on it, so that they know which ones not to be sorry about.'], when: [did(`${RIVER}.smoke`)] },
      ] },
      { id: 'boat', name: 'The boat that does not go out', use: 'Look at her', text: [
        { says: ['She has been painted every spring. The rope has been changed. Swallows have nested under the bench, and somebody has laid a board over them.', 'Below her the mud has dried in the shape of a boat.'] },
        { says: ['You knock on her side and hear wood. Then, much further down, something knocks back.'], when: [{ realm: 3 }] },
      ] },
    ],
  },

  {
    id: TRADE,
    people: [
      {
        id: 'song', name: 'Caravan Master Song', who: 'She has been everywhere, and most of it was shut.', look: 'townswoman', serves: ['merchant'], comes: { oneIn: 3, with: 'lu' }, offers: [`${TRADE}.freight`],
        lines: [
          { says: 'The edge of the world? Twice. There is a man there who sells hats.' },
          { says: 'It got there, and nobody has written to me about it. Do you know how seldom nobody writes to me? Come for another.', when: [did(`${TRADE}.freight`)] },
          { says: 'There is always a place for you on the second cart. It is the one with the good wheel.', when: [days('song', 3)] },
        ],
        asks: [{ id: 'milestone', ask: 'Ask what one ought to see', says: 'The Milestone of All Roads, over in Red Dust. All the distances are on it, and they are all wrong, because it was carried there. But it is a very fine list of places.' }],
      },
      {
        id: 'lu', name: 'Guard Lü', who: 'He has been everywhere with her. He has not enjoyed it.', look: 'guard', comes: { oneIn: 3, with: 'song' },
        lines: [
          { says: 'Sand. Then snow. Then a kind of sand that is wet. She says that it broadens you. It has given me a knee.' },
          { says: 'You are still here. I would not go anywhere either, if I had it as good as this. There is a wall, and I know where it is every morning.', when: [days('lu', 2)] },
        ],
        asks: [{ id: 'best', ask: 'Ask which town he liked best', says: 'He thinks for a long time. “There was one with a chair,” he says.' }],
      },
      {
        id: 'qiao', name: 'Weigher Qiao', who: 'The weigher. He is asked about it a good deal.', look: 'scholar', hours: [6, 19], serves: ['board'], offers: [`${TRADE}.weights`, `${TRADE}.crate`],
        lines: [
          { says: 'Two sets of weights. Yes. Everybody sees it, and everybody goes red on my behalf. Do you want to know, or do you want to have found it out?' },
          { says: 'I have hung up a sign, since you. “There are two sets.” Now they ask what the sign means.', when: [did(`${TRADE}.weights`)] },
        ],
      },
    ],
    things: [
      { id: 'scales', name: 'The great scales', use: 'Look at the weights', text: [
        { says: ['They could weigh an ox, and have. In the case beside them lie the weights, in two rows, one of iron and one of stone. They have the same numbers on them. You lift the two fives. They are not the same.'] },
        { says: ['Iron for the city’s pound, and stone for that of Red Dust, which is a finger heavier. Between the two of them they have kept the road open for two hundred years, and nobody has ever said thank you.'], when: [did(`${TRADE}.weights`)] },
      ] },
      { id: 'yard', name: 'The caravan yard', use: 'See who is in', text: [
        { says: ['Nine rings in the wall, and a different beast has rubbed against each of them. There is a cook fire that has not been out since anybody can remember. Whoever leaves last puts a log on. Whoever comes first says thank you to nobody.'] },
      ], serves: ['bed'] },
    ],
  },

  {
    id: FARM,
    people: [
      {
        id: 'xie', name: 'Headwoman Xie', who: 'She was chosen because she had not been listening.', look: 'townswoman', hours: [5, 20], offers: [`${FARM}.hand`],
        lines: [
          { says: 'I looked up, and they were all looking at me. I was twenty-six. Can you carry a bucket?' },
          { says: 'You brought it right to the end, corners and all. They have moved a bowl to the end of the harvest table. They have not said whose it is.', when: [did(`${FARM}.hand`)] },
          { says: 'Sit down, your place is still warm. The dog has been keeping it.', when: [days('xie', 5)] },
        ],
      },
      {
        id: 'gu', name: 'Mrs Gu, on this side of the wall', who: 'She has not spoken to the other side since the pear.', look: 'oldWoman', hours: [6, 20], offers: [`${FARM}.wall`],
        lines: [
          { says: 'I do not wish to talk about them. They have hung their washing out again. In that order. They know what they are doing.' },
          { says: 'She has sent the ladder back! With a cloth tied round the foot, so that it does not mark the wall. I had forgotten that about her.', when: [did(`${FARM}.wall`)] },
        ],
      },
      {
        id: 'pan', name: 'Mrs Pan, on the other side of it', who: 'She has not spoken to that side since the ladder.', look: 'washerwoman', hours: [6, 20],
        lines: [
          { says: 'What did she say? No, do not tell me. What did she say?' },
          { says: 'We talk over the wall, evenings. We have thirty years to catch up on. It is mostly about you, I am afraid.', when: [did(`${FARM}.wall`)] },
        ],
      },
      {
        id: 'ren', name: 'Grandfather Ren', who: 'He tells the weather by his knee.', look: 'oldMan', offers: [`${FARM}.ox`],
        lines: [
          { says: 'The left one is for rain. The right one is only a knee.' },
          { says: 'It is as dry as a bone, says the left one. The right one says that I ought not to have knelt down for the beans.', when: [days('ren', 2)] },
          { says: 'I was the boy who sat on him. You may put that in, if anybody asks you. He never once went faster than I liked.', when: [did(`${FARM}.ox`)] },
        ],
        asks: [{ id: 'fields', ask: 'Ask about the terraces', says: 'The Lower Terraces? Rabbits, and the wolves that come for the rabbits. We plough up to the fourth wall. Beyond that they do.' }],
      },
    ],
    things: [
      { id: 'shrine', name: 'The shrine in the middle of the village', use: 'Look whose it is', text: [
        { says: ['It has a good roof and fresh flowers, and inside there is an ox. He is carved out of one log, with a chip out of the left horn. On the board it says, “He was a very good ox.”'] },
        { says: ['There is an armful of the best hay under his nose. By evening it is always gone. The village has decided not to look into it.'], when: [did(`${FARM}.ox`)] },
      ] },
      { id: 'well', name: 'The village well', use: 'Draw some water', works: [{ is: 'water' }], text: [{ says: ['Someone has scratched a mark for each house on the inside of the rim, and beside each mark how many buckets they are short. Nobody has ever been asked for one.'] }] },
    ],
  },

  {
    id: HUNT,
    people: [
      {
        id: 'yao', name: 'Yao Lin', who: 'The best hunter of the village. She turns her head to look at you, and then a little further.', look: 'oldWoman', hours: [5, 20], offers: [`${HUNT}.eyes`],
        lines: [
          { says: 'You are heavier on the right. Something in that sleeve. No, do not show me. It is good practice.' },
          { says: 'Good morning. You need not say who it is. You are the only one who comes up on the gravel on purpose, so that I shall hear it.', when: [did(`${HUNT}.eyes`)] },
          { says: 'I still go out, with the girl behind me. I tell her what I hear, and she tells me what is there. We have not been so good for years. Neither of us.', when: [chose(`${HUNT}.eyes`, 'tell')] },
          { says: 'They think that I have got slow. Let them. There is one who knows, and that is lighter to carry than nobody.', when: [chose(`${HUNT}.eyes`, 'keep')] },
        ],
      },
      {
        id: 'daughter', name: 'Yao Xiaoqiu', who: 'Her daughter. She counts the arrows.', look: 'youthFemale', hours: [6, 21], offers: [`${HUNT}.track`],
        lines: [
          { says: 'She came home yesterday with nothing, and said there was nothing. There was a boar standing on the path. I saw it from the window.' },
          { says: 'You read that right to left. So do I. Everybody else here starts at the wolf.', when: [did(`${HUNT}.track`)] },
        ],
      },
      {
        id: 'tie', name: 'Uncle Dun', who: 'He has one story. Have you got a moment?', look: 'townsman', hours: [10, 23], offers: [`${HUNT}.skull`],
        lines: [
          { says: 'It was as near to me as you are. No, nearer. Sit down. It was the winter of the long snow.' },
          { says: 'So I looked at it, and it looked at me. Have I told you this one?', when: [days('tie', 2)] },
          { says: 'I leave out the axe now. It is much shorter. The children have asked what became of the axe.', when: [did(`${HUNT}.skull`)] },
        ],
      },
    ],
    things: [
      { id: 'wall', name: 'The wall of skulls', use: 'Look along the rows', text: [
        { says: ['Boar, wolf, wolf, deer, something with too many teeth. They have hung there for a hundred years, in rows that would do a tailor credit.', 'Only one hangs lower than the others, at about the height of a chair. It is a wolf, and its nose is quite shiny.'] },
        { says: ['You put a hand on its nose in passing, as everybody does. It is at the right height for that. It is at the right height for somebody who is six.'], when: [did(`${HUNT}.skull`)] },
      ] },
      { id: 'clearing', name: 'The clearing behind the last house', use: 'Look at the ground', hidden: { until: [{ realm: 3 }], hint: 'Grass, and a few stones. The dogs go round it.' }, offers: [`${HUNT}.clearing`], text: [
        { says: ['There is a track here, going off to the north. You follow it back to see where it comes from, and it does not come from anywhere. It begins, with both feet together, in the middle of the grass.'] },
      ] },
      { id: 'racks', name: 'The drying racks', use: 'Look at the hides', text: [{ says: ['Hides, stretched and scraped, and on each a small knot of thread to say who shot it. One thread has been the same since the racks were built. The last three have a thread of the same colour, tied by somebody else.'] }] },
    ],
  },

  {
    id: MOUNT,
    people: [
      {
        id: 'lu', name: 'Innkeeper Lou', who: 'He keeps the last inn before the sect’s road. He hopes that she will fail again.', look: 'host', hours: [5, 24], serves: ['bed'],
        lines: [
          { says: 'Going up, or coming down? If you are going up the soup is hot. If you are coming down it is free.' },
          { says: 'She has been talking to you. She was up at four, breathing. I lay there and listened, and I thought, she has got that from somebody.', when: [did(`${MOUNT}.breath`)] },
          { says: 'I know what it says about me, that I hope it. I have carried her up the stairs asleep. One does not get over it.', when: [days('lu', 4)] },
        ],
      },
      {
        id: 'qing', name: 'Lou Qing', who: 'His daughter. She has failed the entry twice.', look: 'youthFemale', hours: [6, 22], offers: [`${MOUNT}.breath`],
        lines: [
          { says: 'Eleven hundred and four steps. The first time I got to nine hundred, and the second time to eight hundred and sixty. Do not say anything.' },
          { says: 'I went again. I did not count. I came round a corner and there was a man with a list, and he asked me what I was laughing at. I sleep here on my free days, but I have a bed up there. It is very hard. I love it.', when: [chose(`${MOUNT}.breath`, 'slow')] },
          { says: 'I went again. Nine hundred and ninety. I sat down, and it was so beautiful, and I thought, I do not want to live up here. I want to be the one who has the soup hot. I have told Father. He had to go and see to the stove.', when: [chose(`${MOUNT}.breath`, 'view')] },
          { says: 'I went again, for myself. I was in. I stood in the yard for an hour, and then I said thank you and came home. The sergeant says that nobody has ever done that. The inn is going to have a second floor.', when: [chose(`${MOUNT}.breath`, 'whose')] },
        ],
        asks: [{ id: 'why', ask: 'Ask why she wants to go up', says: 'Everybody stops here on the way. They sit where you are sitting, and they look at the mountain, and none of them looks at the soup. I should like to know what it is that they see.' }],
      },
      {
        id: 'mao', name: 'Sergeant Mao', who: 'He keeps three gates and one rule. The rule is no goats.', look: 'guard', serves: ['board'], offers: [`${MOUNT}.watch`],
        lines: [
          { says: 'Name, business, goats.' },
          { says: 'Pass. No, wait. Who is on the gate tonight? You did not bring the bell back to its hook. Ah. It is on the hook. I see. Pass.', when: [did(`${MOUNT}.watch`)] },
          { says: 'I looked at the wall after you had gone. All these years I have been standing with my back to the wrong side of it.', when: [did(`${MOUNT}.wall`)] },
        ],
      },
    ],
    things: [
      { id: 'names', name: 'The wall in the inn', use: 'Read the names', offers: [`${MOUNT}.names`], text: [
        { says: ['Whoever did not get in has written their name here, over their soup. There are some hundreds. The first ones were cut with a knife, and with feeling. Later somebody hung up a brush.', '“Third time,” it says in one corner. And below, in the same hand: “All right. The soup is good.”'] },
        { says: ['Two of them you could find in the dark now. The innkeeper has been asked for the small one, for a good deal of money. He has said that it holds up the wall.'], when: [did(`${MOUNT}.names`)] },
      ] },
      { id: 'earth', name: 'The earth wall', use: 'Look at the foot of it', offers: [`${MOUNT}.wall`], text: [
        { says: ['Twice as high as a man, and broad enough to walk on. Children do, and goats do not. It goes all the way round but for the three gates.'] },
        { says: ['A wall has a steep side and an easy side. You have stood on enough of them by now to know that the steep side is for whoever is meant to stay out. This one is steep on the inside.'], when: [{ realm: 2 }] },
      ] },
    ],
  },

  {
    id: MINE,
    people: [
      {
        id: 'kong', name: 'Foreman Kong', who: 'He takes his hat off to the mountain every morning. Not to the owner.', look: 'porter', hours: [5, 19], offers: [`${MINE}.shift`, `${MINE}.lamp`],
        lines: [
          { says: 'Hat on. Not that one, that is Ping’s. And no whistling down there, we all have to listen to it.' },
          { says: 'You have ears. That is half of it. The other half is to walk out at once, and to be embarrassed afterwards.', when: [did(`${MINE}.shift`)] },
          { says: 'Your lamp is on its hook. There are fourteen of us now. I have had to tell the cook.', when: [did(`${MINE}.lamp`)] },
        ],
        asks: [{ id: 'deep', ask: 'Ask how deep it goes', says: 'Down to where it was not worth it, and then a bit. My father went a bit further than that. He said that it was warm.' }],
      },
      {
        id: 'cook', name: 'Cook Niu', who: 'She cooks for thirteen, and it is ready when they are up.', look: 'washerwoman', offers: [`${MINE}.moth`],
        lines: [
          { says: 'I count spoons. When there are thirteen in the bucket I sit down.' },
          { says: 'She ate it out of your hand? She has only ever done that with the foreman, and he cried. He will tell you that it was the dust.', when: [did(`${MINE}.moth`)] },
          { says: 'Fourteen spoons. It makes a different noise in the bucket. I have got used to it.', when: [did(`${MINE}.lamp`)] },
        ],
      },
      {
        id: 'twins', name: 'Ping and An', who: 'Twins. One believes in luck, and the other has it.', look: 'youthMale', hours: [6, 22],
        lines: [
          { says: '“I never go in left foot first,” says Ping. “He goes in as he likes,” he says, “and look at him.” An has found a silver button in his soup.' },
          { says: '“I went in left foot first today,” says Ping, “on purpose, to see.” He has a bump on his head. An is standing next to him with somebody’s hat, which fits.', when: [days('twins', 2)] },
          { says: 'They have been told how the lamp went, and have each drawn their own conclusion from it. They are not speaking. They are not speaking on the same bench.', when: [did(`${MINE}.lamp`)] },
        ],
      },
    ],
    things: [
      { id: 'cage', name: 'The cage at the mouth of the mine', use: 'Look into the cage', text: [
        { says: ['It was made for a canary. A moth sits in it, as large as your hand and as grey as ash, and glows a little. The little door is open. It has been open for years.', 'When she moves to the other side, nobody goes down.'] },
        { says: ['She turns round when she sees you, slowly, like somebody who has got to put on their spectacles first.'], when: [did(`${MINE}.moth`)] },
      ] },
      { id: 'warm', name: 'The last wall of all', use: 'Lay a hand on it', hidden: { until: [{ realm: 3 }], hint: 'The end of the gallery. The stone here is dry, and somebody has hung socks up to dry on it.' }, offers: [`${MINE}.warm`], text: [
        { says: ['It is warm. It has been warm since last winter. You leave your hand on it, and after a while you are breathing in time with it.'] },
      ] },
    ],
  },
];

const WATER: Spot[] = [
  {
    id: LAKE,
    people: [
      {
        id: 'wen', name: 'Elder Wen', who: 'He is for it, whatever it is.', look: 'oldMan', hours: [8, 18], serves: ['board'],
        lines: [
          { says: 'Three requests this week. I am for all of them. My colleague is against. That is what one calls a council.' },
          { says: 'I was for the truth as well. I only said it very quietly, sixty years ago, and then I was thirsty.', when: [did(`${LAKE}.papers`)] },
          { says: 'You gave it to us, and we read it standing up. I have been standing up straighter since then. It hurts.', when: [chose('willowmere:sluiceUnderTheDyke.gates', 'town')] },
        ],
      },
      {
        id: 'su', name: 'Elder Su', who: 'She is against it. Somebody has to be.', look: 'oldWoman', hours: [8, 18], offers: [`${LAKE}.papers`],
        lines: [
          { says: 'No. What was it?' },
          { says: 'I voted against putting that paper away. It was written down that I had a cough.', when: [did(`${LAKE}.papers`)] },
        ],
      },
      {
        id: 'ke', name: 'Boatwoman Ke', who: 'She will take you by water. It is not faster.', look: 'townswoman', hours: [6, 21], serves: ['ferry'], offers: [`${LAKE}.floating`],
        lines: [
          { says: 'By land you see the fronts of the houses. By water you see how people live.' },
          { says: 'Get in. I row there anyway, and it is less far with somebody to be right at.', when: [days('ke', 4)] },
          { says: 'You bought from Old Mother Tang! She had already packed up. She unpacked it all again for you. The whole canal was held up, and nobody said a word.', when: [did(`${LAKE}.floating`)] },
        ],
        asks: [{ id: 'willow', ask: 'Ask which tree she steers by', says: 'Grandmother Willow. You can see her from every canal, if you know where to look past the washing. She has not moved in my time. I check.' }],
      },
      {
        id: 'pei', name: 'Lock Keeper Pei', who: 'He lets the water up, and he lets the water down. He has never been thanked by either.', look: 'fisherman', hours: [5, 21], offers: [`${LAKE}.lock`],
        lines: [
          { says: 'The big gate sticks. I have written to the elders about it. One is for mending it. So I lean on it, and my shoulder is like this now. Look at it. Go on, feel.' },
          { says: 'You have the hands for it. I do not say so often. I have never said so, in fact. Now I shall have to go and look at the water for a while.', when: [did(`${LAKE}.lock`)] },
        ],
      },
      {
        id: 'liao', name: 'Granny Liao', who: 'The herbalist. She has a cure for the damp. It is to move away.', look: 'oldWoman', hours: [7, 19], serves: ['doctor', 'market'],
        lines: [
          { says: 'Everything here is damp. The roots are damp, the paper is damp, and the patients are damp. I have had a mushroom on the scales.' },
          { says: 'You have come back dry. How do you do it? No, do not tell me, I would only have to write it down on something.', when: [days('liao', 3)] },
        ],
        asks: [{ id: 'kuo', ask: 'Ask where one learns to treat a fever', says: 'There is a man for fevers, over at the stud, who is not called what he is called. He has very good hands. I send people. I do not ask, and they do not tell me.', when: [did('willowmere:thornappleHideout.herbalist')] }],
      },
      {
        id: 'dai', name: 'Tiler Dai', who: 'Every roof here is his. He looks up a lot.', look: 'townsman', hours: [6, 18],
        lines: [
          { says: 'You see that one? The third row, the ninth from the left. It is a finger crooked. I was twenty-six. I have to go past it every day.' },
          { says: 'You looked at it. Everybody I tell looks at it. I ought to stop telling people.', when: [days('dai', 2)] },
          { says: 'So you can throw a tile! The school wants sixty before the rain, and I have got a back. No? Nobody ever says yes to that.', when: [{ made: 'clay.tiles' }] },
        ],
      },
      {
        id: 'teacher', name: 'Teacher Meng', who: 'She has thirty-one pupils and nineteen chairs.', look: 'youthFemale', hours: [8, 21], offers: [`${LAKE}.squeak`],
        lines: [
          { says: 'Twelve of them stand. We take turns. It is astonishing how quickly one learns to subtract.' },
          { says: 'They have all written about the bridge. Nine of them have a ghost in it, and one has an oil can. She is going to go far, that one.', when: [did(`${LAKE}.squeak`)] },
        ],
        asks: [{ id: 'stele', ask: 'Ask where one should take a school', says: 'To the Rain-Calling Stele. They stand round it and call, and it rains, because it rains here. You should see their faces. I am never going to tell them.' }],
      },
      {
        id: 'hua', name: 'Bun Seller Hua', who: 'There is no inn here, and no teahouse. There is her.', look: 'stallholder', hours: [4, 21], serves: ['restaurant'],
        lines: [
          { says: 'Three canals, two hundred and eighty houses, and not one of them with a table for a stranger. So I have got a wall. Sit on that.' },
          { says: 'I have put a cushion on the wall. The elders are debating it. One of them is for it.', when: [days('hua', 3)] },
          { says: 'You did not wait to be asked, you just held the lid. If you do that again I shall have to put your name on the cart.', when: [days('hua', 6)] },
        ],
      },
    ],
    things: [
      { id: 'bridge', name: 'The bridge that is haunted', use: 'Stand on it', text: [
        { says: ['It is a very ordinary bridge. You take a step, and something under you says a short word in a high voice. You take it again. It is the same word.'] },
        { says: ['The plank is still loose. There was a vote about it. It says its word under you, and somebody in a window looks up and knows that a person is crossing.'], when: [did(`${LAKE}.squeak`)] },
      ] },
      { id: 'hall', name: 'The reading room of the elders’ hall', use: 'Sit down and read', serves: ['feast'], text: [
        { says: ['One table, one lamp, and all the papers of the town that have ever got wet. They hang on strings to dry. Some of them have been hanging there since before the string.', 'Up there is a bill for eleven doors. It is stamped “not known here”.'] },
      ] },
    ],
  },

  {
    id: REED,
    people: [
      {
        id: 'bian', name: 'Eel Woman Bian', who: 'She puts her arm into places where you would not put a stick.', look: 'washerwoman', hours: [4, 20], offers: [`${REED}.eels`],
        lines: [
          { says: 'Sleeve up. Further. You will not want that shirt again. Now your arm, in there. What do you mean, what is in there?' },
          { says: 'You did not scream. You made a noise like a kettle, but you did not scream.', when: [did(`${REED}.eels`)] },
        ],
      },
      {
        id: 'peng', name: 'Mr Peng, of Low Water', who: 'He came for one night, sixty years ago. He still says “your village”.', look: 'oldMan', hours: [6, 21], offers: [`${REED}.windows`],
        lines: [
          { says: 'It is a very nice village that you have here. I shall not be in your way much longer.' },
          { says: 'I went and looked at my door. It is still standing there with nothing round it. I knocked. One does. Then I came home. I said that to my wife: I came home. We both noticed it.', when: [{ did: 'willowmere:lowWater.marks' }] },
          { says: 'I have cut our name under our own window at last. My grandson held the lamp. He asked whose window it had been before that. I said, mine.', when: [did(`${REED}.lamp`)] },
        ],
      },
      {
        id: 'yinMother', name: 'Shu Yin’s mother', who: 'She lit it for twenty years. Her arms are still strong.', look: 'townswoman', hours: [7, 22], offers: [`${REED}.lamp`],
        lines: [
          { says: 'She goes out in the afternoon with a can and says that she is going to visit a friend. I said the same thing. My mother never asked, either.' },
          { says: 'So you knocked. I used to sit there with the wick in my hand and think, now somebody will knock. It would have been company.', when: [did('willowmere:roofsBelow.lamp')] },
        ],
      },
    ],
    things: [
      { id: 'windows', name: 'The windows on the lake side', use: 'Look at them', text: [
        { says: ['There is a lamp in nearly every window on the lake side, and not one on the land side. They are set at the same height, and somebody has trimmed the wicks. There is nobody out there to see them.'] },
        { says: ['Seen from the village it is a row of lamps. Seen from the water it is a street. You have seen it from the water.'], when: [did(`${REED}.windows`)] },
      ] },
      { id: 'yours', name: 'The seventh window', use: 'Trim the wick', hidden: { until: [did(`${REED}.lamp`)] }, text: [{ says: ['It is yours to light. When you are not here somebody else does it, and nobody will say who. The wick is always cut straight, and you always cut it crooked.'] }] },
      { id: 'reeds', name: 'The reed beds', use: 'Look for the brown ones', works: [{ is: 'raw', raw: 'lakeReed' }], text: [{ says: ['They are taller than you. The ones that rattle are ready, and the ones that only rustle want another month.'] }] },
    ],
  },

  {
    id: PADDY,
    people: [
      {
        id: 'tu', name: 'Ploughman Tu', who: 'He walks behind a buffalo. He says that one gets used to the view.', look: 'farmer', hours: [5, 19], offers: [`${PADDY}.furrow`],
        lines: [
          { says: 'Morning. Mind the buffalo. Mind the rope. Mind where she has just been.' },
          { says: 'There were people here from Millrace yesterday, to see it. They walked along it with their hands behind their backs. One of them took his hat off.', when: [did(`${PADDY}.furrow`)] },
          { says: 'The children are over at the stud again. They have left me the buffalo that nobody is shy with.', when: [days('tu', 2)] },
        ],
      },
      {
        id: 'ji', name: 'Mother Ji', who: 'The healer. She was a midwife, and still tells people to push.', look: 'oldWoman', hours: [6, 21], serves: ['doctor'], offers: [`${PADDY}.pots`],
        lines: [
          { says: 'I have had everybody in this village by the feet. It makes it very hard for them to be grand.' },
          { says: 'You know the pots now. Sit on that side of the fire, then, and stir. Not so fast. Push. No, stir, I mean stir.', when: [did(`${PADDY}.pots`)] },
        ],
      },
      {
        id: 'luo', name: 'The Luo family, of Low Water', who: 'Four of them, and one very large quilt.', look: 'townsman', hours: [17, 22],
        lines: [
          { says: 'They gave us the quilt on the first night. It was for six. My father cut it once, and then he sewed it up again. He said, let us stay a bit closer.' },
          { says: 'We had been told that it was the rain. It was a man who opened a gate, and counted us first. My father would have liked to have known that he was counted.', when: [did('willowmere:sluiceUnderTheDyke.gates')] },
        ],
      },
    ],
    things: [
      { id: 'ford', name: 'The ford', use: 'See where the stones are today', offers: [`${PADDY}.ford`], text: [
        { says: ['Forty flat stones, laid by somebody with long legs. The last nine are never where they were yesterday. The river moves them about a little in the night.'] },
      ] },
      { id: 'yourFurrow', name: 'A furrow with a rope round it', use: 'Look along it', hidden: { until: [did(`${PADDY}.furrow`)] }, text: [{ says: ['It is straight, but for one place in the middle, where a frog was. They have planted round it for the look of the thing. Every other row in the field follows yours, frog and all.'] }] },
    ],
  },

  {
    id: DYKE,
    people: [
      {
        id: 'duo', name: 'Aunt Duo', who: 'The dyke warden’s sister. She has the spare keys and the opinions.', look: 'townswoman', hours: [5, 21], offers: [`${DYKE}.height`, `${DYKE}.patch`],
        lines: [
          { says: 'Four hands and two fingers. That is good morning, here. You say, “And falling.” Or you say, “And rising,” and then you do not go to bed.' },
          { says: 'My brother has asked twice who mended the piece by the alder. I let him ask. It does him good to think that there are two of us.', when: [did(`${DYKE}.patch`)] },
          { says: 'So our grandfather opened it. I had always thought that he looked like that in the picture because of the collar.', when: [did('willowmere:sluiceUnderTheDyke.gates')] },
        ],
      },
      {
        id: 'kang', name: 'Old Kang', who: 'He sits by the third water mark. He has nothing to say.', look: 'oldMan', hours: [6, 20], offers: [`${DYKE}.kang`],
        lines: [
          { says: 'No.' },
          { says: 'I do not know anything about it.', when: [days('kang', 2)] },
          { says: 'Four hands. And falling. You may sit there if you like. It was his place.', when: [did(`${DYKE}.kang`)] },
        ],
      },
      {
        id: 'bride', name: 'The grandmother under the shoe', who: 'There is a shoe over her door. It has always been there.', look: 'oldWoman', hours: [8, 19],
        lines: [
          { says: 'It is for luck. It is a left one. You cannot expect too much from a left one.' },
          { says: 'Both of them! When the wind is right they dance a little. My husband says that it is the nail. My husband carried the cake.', when: [did('willowmere:camphorThatRemembers.shoe')] },
        ],
      },
    ],
    things: [
      { id: 'marks', name: 'The water marks', use: 'Read them', text: [
        { says: ['A post, with a line for every year. Most of them crowd together at the height of your knee. One is above your head. Beside that one there is no date. Somebody has only cut a very small bird, sitting on the line, with its feet dry.'] },
      ] },
      { id: 'spade', name: 'The tool shed', use: 'Look at the spades', text: [
        { says: ['Twenty-two spades, one for each house, with the names burnt into the handles. They hang in the order in which the houses stand. In the night, in the rain, nobody has to look.'] },
        { says: ['Twenty-three spades. Yours hangs at the end by the door. That is where one hangs those who have furthest to come.'], when: [did(`${DYKE}.patch`)] },
      ] },
    ],
  },

  {
    id: MILL,
    people: [
      {
        id: 'hao', name: 'Miller Hao', who: 'He is deaf from it. He watches your mouth, and then your hands.', look: 'farmer', hours: [5, 20], offers: [`${MILL}.start`],
        lines: [
          { says: 'WHAT? NO, IT IS RUNNING.' },
          { says: 'He lays his hand flat on the post, and then he takes yours and lays it beside his. It hums. “GOOD FLOUR,” he shouts, very gently.', when: [did(`${MILL}.start`)] },
          { says: 'NOT THE THIRD ONE. THAT ONE IS THEIRS. ASK MY WIFE.', when: [did(`${MILL}.key`)] },
        ],
      },
      {
        id: 'mrsHao', name: 'Mrs Hao', who: 'His wife. She does the talking.', look: 'stallholder', hours: [5, 21], serves: ['trade'], goods: ['spirit_rice'], offers: [`${MILL}.race`, `${MILL}.key`],
        lines: [
          { says: 'You will have to forgive him. He says very little, but he says it so that they can hear it in Dyke End. Have you eaten? You have not eaten. Do not lean on that, it is flour. That is flour as well. My sister leant on it at the wedding.' },
          { says: 'He was never a talker, not even when he could hear. He once said “fine” in the middle of a week, and I was so surprised that I married him.', when: [days('mrsHao', 2)] },
          { says: 'He has cut you a key! He has not even cut me a key. I use the window.', when: [did(`${MILL}.key`)] },
        ],
        asks: [{ id: 'silent', ask: 'Ask about the mill that stands still', says: 'The Miller’s Silent Wheel. North-west, down on the shore. It goes round on some nights, and nobody has opened a gate for it. His uncle had it. We do not grind for ourselves on those nights. One never knows whose turn it is.' }],
      },
    ],
    things: [
      { id: 'mill', name: 'The first mill', use: 'Watch the wheel', text: [
        { says: ['The river comes down here in three jumps, as high as a house together, and at the foot of every jump somebody has stood a mill in its way. The wheel comes up dark green and dripping, goes over, and is under again.'] },
        { says: ['There is a groove in the floor where people stand who know when to step back. You are standing in it.'], when: [did(`${MILL}.start`)] },
      ] },
      { id: 'third', name: 'The third mill', use: 'Listen at the door', offers: [`${MILL}.bees`], text: [
        { says: ['It is locked. Inside something is running that is not a mill. In the wood of the door, at the height of a forehead, there is a smooth place.'] },
        { says: ['The stone has not turned for twelve years, and yet the whole mill hums. They have built in the hopper, down the chute and all along the beam. Nobody has looked up at you. They are busy.'], when: [{ used: `${MILL}.key` }] },
      ] },
    ],
  },

  {
    id: GOOSE,
    people: [
      {
        id: 'daughter', name: 'The drover’s daughter', who: 'She has a light over her door, by day as well.', look: 'townswoman', hours: [6, 24],
        lines: [
          { says: 'It is so that he sees where the gate is. He knows where the gate is. It is so that I can see that it is lit.' },
          { says: 'Fifty-nine and one. I have never been able to laugh about it. My boy can. He does the voice.', when: [did('willowmere:gooseDroverAtNight.sixtieth')] },
          { says: 'It was open this morning. The gate. I stood there in my shirt. There was a stick leaning against the post, on the inside, as he always leant it. I have put the lamp out. No. I have lit it again. It is only that I like it now.', when: [did('willowmere:gooseDroverAtNight.gate')] },
        ],
      },
      {
        id: 'quan', name: 'Innkeeper Quan', who: 'He keeps an inn and a white goose. Only one of them is any trouble.', look: 'host', hours: [6, 23], serves: ['bed'],
        lines: [
          { says: 'She is quite harmless. This? This was a door.' },
          { says: 'She did not bite me on the ninth. I went to see the healer about it.', when: [days('quan', 3)] },
        ],
      },
      {
        id: 'douzi', name: 'Douzi', who: 'He is seven, and names every goose. There are a great many geese.', look: 'childBoy', hours: [7, 19], offers: [`${GOOSE}.names`, `${GOOSE}.evening`],
        lines: [
          { says: 'That one is Cloud. That one is Other Cloud. That one is Aunt.' },
          { says: 'You called her Aunt, and she looked! Now you know them. You can never eat one again. I am sorry. I should have said that before.', when: [did(`${GOOSE}.names`)] },
          { says: 'They did not run. I was watching. They only thought that they would go home. That is how my grandmother’s father did it.', when: [did(`${GOOSE}.evening`)] },
        ],
      },
    ],
    things: [
      { id: 'white', name: 'The white goose behind the inn', use: 'Go a little nearer', text: [
        { says: ['There is a sign. It says NO. You read it, and at that moment you find out what it was about. It is the left hand, and it is not deep.'] },
        { says: ['She puts her head on one side. Then she lays her beak on your sleeve, does not bite, and goes back to her straw.'], when: [did('willowmere:gooseDroverAtNight.sixtieth')] },
      ] },
      { id: 'gate', name: 'The meadow gate', use: 'Try the latch', text: [
        { says: ['It is a plain gate with a stone on a rope, so that it falls shut by itself. The latch is worn on the outside. On the inside the wood is worn at the height of an elbow, where somebody has leant and waited.'] },
        { says: ['It falls shut behind you with a click. It used to need a push.'], when: [did('willowmere:gooseDroverAtNight.gate')] },
      ] },
      { id: 'wall', name: 'A low wall in the sun', use: 'Sit down', text: [{ says: ['It is a good wall. It has been sat smooth.'] }], seat: 'You sit among the geese with your eyes shut. For a while they discuss you. Then you are a piece of the wall, and one of them sits down on your foot.' },
    ],
  },
];

// ---- The towns and villages of the other fourteen lands, shorter: one or two people, and what is their own. Eleven of the
// lands had a teahouse or a restaurant with nobody in it, and Reedmoor and Lampwick had no guard at the board: they have now.
const FAR: Spot[] = [
  // ---- Red Dust
  { id: T.dustCity, people: [
    { id: 'shao', name: 'Landlady Rong', who: 'She wipes the tables twice, for the dust that comes while she is wiping.', look: 'stallholder', hours: [6, 24], serves: ['restaurant', 'teahouse'], offers: [`${T.dustCity}.cloth`], lines: [
      { says: 'Sit anywhere. It is all the same dust. Tip your cup out first.' },
      { says: 'I have kept you the chair by the wall. There the dust only comes from three sides.', when: [days('shao', 3)] },
      { says: 'They have stopped quarrelling at table four. I told them that it was a west wind. They had wanted to know since the spring.', when: [did(`${T.dustCity}.cloth`)] },
    ], asks: [{ id: 'milestone', ask: 'Ask about the Milestone of All Roads', says: 'It says how far it is from here to everywhere, and not one of them is right. They carried it here from somewhere else. I should like to know where that was. There, they must all be right.' }] },
    { id: 'gou', name: 'Gate Captain Gou', who: 'He has got sand in his armour. One hears him before one sees him.', look: 'guard', serves: ['board'], lines: [
      { says: 'Anything to declare but dust? No? Then in with you, and shake yourself outside.' },
      { says: 'I took it all off last night and turned it upside down. I could have planted a melon.', when: [days('gou', 3)] },
    ] },
  ], things: [{ id: 'banners', name: 'The caravan banners', use: 'Look at the colours', text: [{ says: ['Every house that trades through here has left a banner on the wall, and the dust has made them all one red. People still know which is whose. They go by the darns.'] }] }] },
  { id: T.ochre, people: [
    { id: 'chang', name: 'Well Warden Chang', who: 'He knows each of the wells by her first name.', look: 'oldMan', hours: [4, 20], offers: [`${T.ochre}.which`], lines: [
      { says: 'That is Big Sister. She gives a lot, and it tastes of nails. That is Aunt Sour. You need not ask.' },
      { says: 'You told them apart by the rope! My son still tastes them. He goes about all day with his mouth like this.', when: [did(`${T.ochre}.which`)] },
    ] },
  ], things: [{ id: 'wells', name: 'The seven wells', use: 'Draw some water', works: [{ is: 'water' }], text: [{ says: ['Seven wells in a row, and on the seventh a lid with a stone on it. “She is resting,” somebody has chalked on it. Under that is a year, and it has been wiped out and written in again so often that the lid has a dent there.'] }] }] },
  { id: T.maple, people: [
    { id: 'mei', name: 'Dyer Mei', who: 'She makes red out of leaves. In Red Dust that is no small thing.', look: 'townswoman', hours: [7, 19], offers: [`${T.maple}.red`], lines: [
      { says: 'Red? Of course red. They come from three towns away, through all that red dust, and what do they want? I have a very good blue. Nobody has ever asked to see the blue.' },
      { says: 'I have put it in the window, the one that you did. A bride wants it. I have told her that it is not for sale, and she has been back twice.', when: [did(`${T.maple}.red`)] },
    ] },
  ], things: [{ id: 'maple', name: 'The maple by the ford', use: 'Look up', text: [{ says: ['It is always the last in the whole valley to turn red. Then it is red for a week, and people come out with chairs. A rope hangs from the lowest branch, with a knot in it that has been polished by generations of children.'] }] }] },
  { id: T.kiln, people: [
    { id: 'huo', name: 'Brickmaker Huo', who: 'He has made half of the city, and would not live there.', look: 'porter', hours: [5, 19], offers: [`${T.kiln}.stamp`], lines: [
      { says: 'Wood or bricks? If it is wood, over there. If it is bricks, you are three days early, whatever they told you. And if that kiln coughs, step to the side.' },
      { says: 'It is in the south wall now, yours, the fourth row from the top. I pointed it out to the captain. He said that it was a brick.', when: [did(`${T.kiln}.stamp`)] },
    ] },
  ], things: [{ id: 'seconds', name: 'The heap of seconds', use: 'Turn one over', text: [{ says: ['Bricks that have bent, burst or married each other in the fire. One has the print of a dog’s foot in it, clear, with four toes. Somebody has set it on the very top, where it can be seen.'] }] }] },
  { id: T.cinna, people: [
    { id: 'nuan', name: 'Pit Nurse Nuan', who: 'She counts them in, and makes them wash.', look: 'townswoman', hours: [5, 21], serves: ['doctor'], offers: [`${T.cinna}.hands`], lines: [
      { says: 'Hands. The other side. When did you last eat something with that? Go and wash. No, now. I shall count.' },
      { says: 'You have washed before you came in. I shall have to sit down.', when: [did(`${T.cinna}.hands`)] },
    ] },
  ], things: [{ id: 'cut', name: 'The cut', use: 'Look down', text: [{ says: ['A slit in the hill, as red inside as a mouth. The ladders are pale with use on every second rung. Whoever works here works for seven years and then stops, whether they want to or not. That is her rule, and she has had it cut into the rock.'] }] }] },
  { id: T.saltGate, people: [
    { id: 'older', name: 'Toll Sister Yun, the older', who: 'She takes the toll in the morning. She tells the story as it was.', look: 'oldWoman', hours: [5, 14], offers: [`${T.saltGate}.tale`], lines: [
      { says: 'Two coppers for a mule. One for a mule that is only passing through. I can tell by the ears.' },
      { says: 'Has my sister told you how it goes? Then you have heard it wrong. Sit down.', when: [days('older', 2)] },
      { says: 'We have agreed on one thing, since you have been here. It was winter. It has taken us all our lives to get as far as that.', when: [did(`${T.saltGate}.tale`)] },
    ] },
    { id: 'younger', name: 'Toll Sister Yun, the younger', who: 'She takes the toll in the afternoon. She tells the story as it was.', look: 'oldWoman', hours: [11, 21], lines: [
      { says: 'Two coppers for a mule. My sister lets the thin ones through for one. She believes that I have not noticed.' },
      { says: 'It was winter. I give her that. But it was a green door.', when: [did(`${T.saltGate}.tale`)] },
    ] },
  ], things: [{ id: 'gate', name: 'The salt gate', use: 'Look at the posts', text: [{ says: ['Both posts have been licked hollow by mules, up to the height that a mule can reach. Above that they are square. Somebody has measured how much is left, and has written the date beside it.'] }] }] },
  { id: T.rest, people: [
    { id: 'gan', name: 'Stable Boy Gan', who: 'He is sixty. The name has stuck.', look: 'oldMan', serves: ['bed'], offers: [`${T.rest}.loads`], lines: [
      { says: 'Your beast first, then you. If you have not got a beast, then you wait until I have thought of something.' },
      { says: 'They went off this morning as if they had been to a dance. Not one of them kicked. What did you say to them?', when: [did(`${T.rest}.loads`)] },
    ], asks: [{ id: 'grove', ask: 'Ask where they go from here', says: 'East, to where it is worse. Most of them sleep at the Last Cool Well, if they have any sense. If they have none they do as well, only later and with less water.' }] },
  ], things: [{ id: 'saddles', name: 'A row of pack saddles', use: 'Read the straps', text: [{ says: ['On the inside of each strap somebody has written down what the animal will not have. “Bridges.” “Being sung to.” “Left.” On one it only says “Ma Third”, and underneath, in another hand, “He knows why.”'] }] }] },

  // ---- Blackwind Marsh
  { id: T.reedmoor, people: [
    { id: 'pu', name: 'Mother Pu', who: 'She keeps the teahouse. It is the only house in Reedmoor in which nothing drips.', look: 'oldWoman', hours: [6, 24], serves: ['teahouse'], offers: [`${T.reedmoor}.fog`], lines: [
      { says: 'Boots there, cloak there, and what you wanted to ask you can ask when you have got warm. It is mostly gone by then.' },
      { says: 'The cup on the end is yours. No, nobody has drunk out of it. I only warmed it up a bit now and then.', when: [days('pu', 4)] },
    ], asks: [{ id: 'boot', ask: 'Ask where else one can get dry', says: 'The Dry Boot. It is not dry. It is honest about it in the evenings.' }] },
    { id: 'lei', name: 'Watchman Lei', who: 'He guards the board. Before him nobody did, and people wrote on it.', look: 'guard', serves: ['board'], offers: [`${T.reedmoor}.rope`], lines: [
      { says: 'Read it, take it down, bring it back signed. And do not draw on it. There was somebody who drew on it.' },
      { says: 'You brought the rope back dry. How do you bring a rope back dry in Blackwind? No. I am going to think about it on the night watch. It is a long one.', when: [did(`${T.reedmoor}.rope`)] },
    ] },
  ], things: [{ id: 'oath', name: 'A plank full of names', use: 'Read the names', text: [{ says: ['Whoever goes out into the marsh writes their name on the plank, and whoever comes back rubs it out with a thumb. It is grey with thumbs. Four names have been there for a long time. Somebody goes over them in fresh ink, every spring.'] }] }] },
  { id: T.rush, people: [
    { id: 'cai', name: 'Rush Peeler Cai', who: 'She peels a rush in one go without looking. She looks at you meanwhile.', look: 'oldWoman', hours: [6, 22], offers: [`${T.rush}.peel`], lines: [
      { says: 'Come in, do not mind the smell, that is the mutton, you stop noticing it after a week, my husband still notices it but he is from the coast. Sit. Not there. That is wet. Everybody sits there. Did you want a light or did you want to learn it?' },
      { says: 'It burnt for as long as a bowl of soup, yours. The first one of mine went out when I said “look”.', when: [did(`${T.rush}.peel`)] },
    ] },
  ], things: [{ id: 'rushes', name: 'Rush lights, hung up by the thousand', use: 'Walk under them', text: [{ says: ['They hang from every beam in bundles and smell of mutton. The village burnt down once, and very brightly. Two people who had been lost in the marsh for days came home by the light of it, and helped to carry water.'] }] }] },
  { id: T.cinFord, people: [
    { id: 'wan', name: 'Factor Wan', who: 'He buys cinnabar on this bank, and sells it on that one.', look: 'merchant', hours: [7, 19], offers: [`${T.cinFord}.packs`], lines: [
      { says: 'Buying or selling? If you are buying, it is cheaper on this side. If you are selling, it is dearer on that one. You will see the difficulty. It is nine steps long, and I lose a sack in it every other year.' },
      { says: 'I have had the seventh stone marked. With a red flag. My competitors are very grateful to me, and I am not at all happy about it.', when: [did(`${T.cinFord}.packs`)] },
    ] },
  ], things: [{ id: 'ford', name: 'The red ford', use: 'Look at the water', text: [{ says: ['Sacks have been dropped here for two hundred years, and the stones have drunk it in. In the evening, when the sun is low, the ford looks as if somebody had laid out a carpet for you across the marsh. Then a frog sits down on it.'] }] }] },
  { id: T.eelgrass, people: [
    { id: 'sha', name: 'Net Mother Sha', who: 'There are five boats, and she is related to four of them.', look: 'washerwoman', hours: [4, 20], offers: [`${T.eelgrass}.boats`], lines: [
      { says: 'Four are mine. The fifth is a cousin. We say “good morning” to him, and he knows what we mean.' },
      { says: 'The cousin was in first. The cousin! He has been in to eat with us. It turns out that he can cook.', when: [did(`${T.eelgrass}.boats`)] },
    ] },
  ], things: [{ id: 'racks', name: 'The eel racks', use: 'Count them', text: [{ says: ['Eel skins, split and stretched, as grey as roofs. They make belts out of them, and door hinges, and one hat. The man with the hat is standing behind you.'] }] }] },

  // ---- Ember Wastes
  { id: T.cinder, people: [
    { id: 'tie', name: 'Hammer Master Tie', who: 'He leads nine hammers, and he has the smallest.', look: 'porter', hours: [6, 20], offers: [`${T.cinder}.tale`], lines: [
      { says: 'Tink. That means “here”. Then they all hit where I have been. If I sneeze, it is a very odd sword.' },
      { says: 'You were half a beat behind, all the way through, and always the same half. That is worth more than being right now and then.', when: [did(`${T.cinder}.tale`)] },
    ], asks: [{ id: 'colossus', ask: 'Ask about the Ash Colossus', says: 'Somebody sat down out there and never got up. We took a hammer to its toe once, for a sample. The hammer is still hot. We keep it in a bucket.' }] },
    { id: 'ru', name: 'Water Carrier Ru', who: 'Everybody in Cinderforge is glad to see her.', look: 'youthFemale', hours: [6, 21], offers: [`${T.cinder}.water`], lines: [
      { says: 'One ladle each. No, you may not pour it over your head. Everybody wants to pour it over their head.' },
      { says: 'You got round the whole street with a full bucket. Do you know that there was a man running after you with his mouth open?', when: [did(`${T.cinder}.water`)] },
    ] },
  ], things: [{ id: 'anvil', name: 'The anvil in the square', use: 'Knock on it', text: [{ says: ['It is worn down in the middle like an old bed. Whoever has finished their years as an apprentice may give it one blow. You can see where each of them stood. One, a long time ago, was left-handed and very small.'] }] }] },
  { id: T.slag, people: [
    { id: 'kuai', name: 'Smelter Kuai', who: 'He reads the slag as other people read tea leaves. It is hotter.', look: 'farmer', hours: [5, 20], offers: [`${T.slag}.tap`], lines: [
      { says: 'When it is as white as milk you are too late. When it is as yellow as butter you are too early. I have not had either milk or butter for nine years. I have to go by memory.' },
      { says: 'You were in front of it all the way down. My last one was in front of it as well, until he looked round. He makes buckets now, in Cinderforge.', when: [did(`${T.slag}.tap`)] },
    ] },
  ], things: [{ id: 'heap', name: 'The slag heap', use: 'Climb up a little way', text: [{ says: ['It is black and full of bubbles, and it tinkles underfoot like a dropped tray. On the side out of the wind somebody has scratched a hollow in it. In it, on a handful of earth that has been carried here from very far away, stands a leek.'] }] }] },
  { id: T.cool, people: [
    { id: 'shui', name: 'Aunt Shui of the falls', who: 'She lends out towels. You bring them back.', look: 'washerwoman', hours: [5, 22], offers: [`${T.cool}.stones`], lines: [
      { says: 'Left of the rock, women. Right of the rock, men. On the rock, the headman’s mother. Do not look at the rock.' },
      { says: 'She has asked who you were. The headman’s mother. She said, “They know how to sit.” She has never said that about the headman.', when: [did(`${T.cool}.stones`)] },
    ] },
  ], things: [{ id: 'falls', name: 'The pool below the falls', use: 'Put your feet in', text: [{ says: ['It is cold. It is so cold, and all round you everything is so hot, that you say something out loud. Everybody in the pool nods. They have all said it.'] }], seat: 'The water is on your shoulders and the hot wind is on your face. Somebody’s soap floats past, and a hand comes after it.' }] },
  { id: T.hook, people: [
    { id: 'xie', name: 'Granny Hook', who: 'She has been stung forty times, and has got something to say about each of them.', look: 'oldWoman', hours: [16, 10], offers: [`${T.hook}.shoes`], lines: [
      { says: 'The big scorpions look dreadful, and it is like a bee. It is the little yellow one. If you see the little yellow one, say good evening and walk away backwards.' },
      { says: 'You knocked your shoes out this morning. I could hear it from here. Good. One lives longer with a habit than with a sword.', when: [did(`${T.hook}.shoes`)] },
    ] },
  ], things: [{ id: 'lamp', name: 'A lamp with green glass', use: 'Hold it to the wall', text: [{ says: ['In green light a scorpion shines. You hold the lamp to the wall that you have been leaning on, and step away from the wall.'] }] }] },
  { id: T.saltash, people: [
    { id: 'yan', name: 'Raker Yan', who: 'He walks backwards all day. It is so that he does not tread on it.', look: 'farmer', hours: [5, 19], serves: ['trade'], goods: ['roast_beast_meat'], offers: [`${T.saltash}.rake`], lines: [
      { says: 'White salt from the top, for the table. Grey salt from below, for the hides. The pink, that is where Little Yan fell in with a beetroot.' },
      { says: 'They would like to know in the kitchen who raked the third pan. It has got no footprints in it. I said that it was me. I am sorry.', when: [did(`${T.saltash}.rake`)] },
    ] },
  ], things: [{ id: 'pans', name: 'The salt pans', use: 'Look into one', text: [{ says: ['The sky is lying in it, with ash clouds and all, and it is growing a skin. Along the edge the skin has broken up into small white squares.'] }] }] },

  // ---- Frostpeak
  { id: T.frost, people: [
    { id: 'nuan', name: 'Hostess Nuan', who: 'She takes your coat, weighs it in her hand, and decides how hot the soup must be.', look: 'stallholder', hours: [5, 24], serves: ['restaurant', 'teahouse'], offers: [`${T.frost}.tale`], lines: [
      { says: 'That is a three-bowl coat. Sit by the stove. Do not touch the stove. Everybody touches the stove.' },
      { says: 'You knock three times now. I heard it from the kitchen, and I said, that is somebody from here.', when: [did(`${T.frost}.tale`)] },
      { says: 'Two bowls. You have got a better coat. Or you are staying longer.', when: [days('nuan', 4)] },
    ], asks: [{ id: 'sage', ask: 'Ask about the Frozen Sage', says: 'Up there, looking out over the pass. People say that he is about to say something. My grandmother said that already. One takes him a scarf. The wind takes it off again, and somebody down here gets a new scarf.' }] },
    { id: 'zhai', name: 'Snow Warden Zhai', who: 'He digs out the doors, beginning with the midwife’s.', look: 'guard', offers: [`${T.frost}.doors`], lines: [
      { says: 'The midwife, the well, the bakery. Then the rest, by age. The headman comes last, he has got a window.' },
      { says: 'You had the bakery done before the smell. I ate the first bun standing on the step. I had not known that there was a step.', when: [did(`${T.frost}.doors`)] },
    ] },
  ], things: [{ id: 'coats', name: 'The coat on the hook by the gate', use: 'Look in the pockets', text: [{ says: ['It belongs to nobody. Whoever comes to the gate without a coat puts it on, and whoever has found one hangs it up again. In the left pocket there are two walnuts. In the right one a slip of paper: “Take the walnuts. Put something in.”'] }] }] },
  { id: T.pinewatch, people: [
    { id: 'shan', name: 'Forester Shan', who: 'He knocks on trees and says “come in”.', look: 'porter', hours: [6, 18], offers: [`${T.pinewatch}.fell`], lines: [
      { says: 'That one comes down today. That one comes down tomorrow. That one is my wife’s, and stays. Have you got a hat? Not to wear.' },
      { says: 'It lies exactly where you put your hat. The hat is a bit flat. You are going to want to keep it.', when: [did(`${T.pinewatch}.fell`)] },
    ] },
  ], things: [{ id: 'stump', name: 'The stump in the square', use: 'Count the rings', text: [{ says: ['Four hundred, and somebody has put pins in it. “My birth.” “The big snow.” “The road.” Near the middle, where the rings are as fine as hair, one pin has no slip. An old man says that that was there when they felled it.'] }] }] },
  { id: T.coldforge, people: [
    { id: 'ying', name: 'Jade Cutter Ouyang', who: 'He works with gloves on, and not because of the jade.', look: 'scholar', hours: [7, 18], offers: [`${T.coldforge}.cut`], lines: [
      { says: 'Door! Not so hard! And do not breathe on that. Nor on that. My wife has given up coming in altogether, she shouts it through the wall. What do you want?' },
      { says: 'It has not melted? Nor cracked? Not even at the corner? Then you come back and do the others, and I shall go and sit in the kitchen. I have not been warm since the autumn.', when: [did(`${T.coldforge}.cut`)] },
    ] },
  ], things: [{ id: 'bench', name: 'A bench without a stove', use: 'Breathe on it', text: [{ says: ['There is no fire in the workshop. There may not be. On the wall hang seven pairs of gloves, each pair thinner than the last. The seventh is only a drawing of gloves.'] }] }] },
  { id: T.warmwater, people: [
    { id: 'bo', name: 'Bath Father Bo', who: 'He says who may go in when. The water says how long.', look: 'oldMan', serves: ['bed'], offers: [`${T.warmwater}.source`], lines: [
      { says: 'First you wash, then you go in. That is not politeness. That is because the ones below you drink it. As soup.' },
      { says: 'It is running again as it did when I was a boy. I have had to put up a sign: “Hotter than you think.”', when: [did(`${T.warmwater}.source`)] },
    ] },
  ], things: [{ id: 'pool', name: 'The lowest pool', use: 'Sit down up to your chin', text: [{ says: ['Opposite sits somebody with a small white hat of snow. You nod to each other, carefully, so that neither hat falls off.'] }], seat: 'Snow settles on your eyelashes. Somebody asks you to pass the ladle, and later somebody asks you to pass it back.' }] },
  { id: T.snowmelt, people: [
    { id: 'tian', name: 'Terrace Mother Tian', who: 'She has got forty days in which to do everything.', look: 'washerwoman', hours: [4, 21], offers: [`${T.snowmelt}.channels`], lines: [
      { says: 'Forty days without snow. Barley needs forty-one. So we do the first one indoors, on trays, in bed. My husband sleeps next to the barley.' },
      { says: 'The lowest terrace had water before noon! I have never seen it have water before noon. It has gone silly, it is putting out leaves.', when: [did(`${T.snowmelt}.channels`)] },
    ] },
  ], things: [{ id: 'trays', name: 'Barley under a quilt', use: 'Lift the corner', text: [{ says: ['Under a good quilt with a pattern of ducks lie eight trays, in rows, like children. Here and there something pale has put out one finger. You put the corner back and find that you are walking on tiptoe.'] }] }] },

  // ---- Kunlun
  { id: T.ramstone, people: [
    { id: 'mo', name: 'Foreman Mo of the quarry', who: 'He has not dropped a stone for twenty-six years. He knocks on wood when he says it.', look: 'porter', hours: [5, 19], offers: [`${T.ramstone}.wedges`], lines: [
      { says: 'Mind your feet. That is a wedge, and that is a wedge, and that is the lad’s dinner. If you see a hammer lying about, tell me whose it is.' },
      { says: 'It split as straight as a door. I have shown the lads. They said, “Who was that?” I said, “That was somebody who can wait.”', when: [did(`${T.ramstone}.wedges`)] },
    ], asks: [{ id: 'gate', ask: 'Ask about the Gate of the Fallen Sect', says: 'It is our stone. My great-grandfather’s mark is on the left post. He was never paid for the right one, because they fell first. We go up there at New Year and look at it. It has not moved by a hair.' }] },
    { id: 'chun', name: 'Tea Wife Ge', who: 'She keeps the teahouse. There is stone dust in it, and nobody has ever said so.', look: 'stallholder', hours: [5, 23], serves: ['teahouse'], lines: [
      { says: 'It is the water. No, it is not the water. It is them. They come in, sit down, and fall quietly off themselves on to my floor.' },
      { says: 'You have wiped your feet. There were forty men in here, and you could hear them chew.', when: [days('chun', 2)] },
    ] },
  ], things: [{ id: 'block', name: 'The stone that nobody fetched', use: 'Walk round it', text: [{ says: ['It is the finest that ever came out of the hill, as white as a tooth, and as long as three carts. Somebody ordered it, measured it, and paid, and did not come back. The whole town sits on it in the evening. It has got very comfortable.'] }] }] },
  { id: T.hornfold, people: [
    { id: 'she', name: 'Ram Aunt She', who: 'She clips the rams. One of them has clipped her.', look: 'townswoman', hours: [6, 19], offers: [`${T.hornfold}.ram`], lines: [
      { says: 'Never bow to a ram. It is a mistake that very well brought up people make.' },
      { says: 'He has let you go through! He has not let the tax man through since the year before last. We had been hoping to keep that up.', when: [did(`${T.hornfold}.ram`)] },
    ] },
  ], things: [{ id: 'horns', name: 'A gatepost with horns on it', use: 'Read the names', text: [{ says: ['“Old Thunder.” “Thunder’s Son.” “Not Thunder’s Son.” Each has a pair of horns and a year, and beside each year is a list, in small writing, of what he knocked down.'] }] }] },
  { id: T.underfall, people: [
    { id: 'ling', name: 'Ling the Loud', who: 'She has lived beside the falls all her life. Away from them she whispers, and is surprised.', look: 'townswoman', hours: [6, 21], offers: [`${T.underfall}.signs`], lines: [
      { says: 'GOOD MORNING! NO, YOU MUST WATCH MY HANDS! THIS IS “SOUP”!' },
      { says: 'She taps you on the arm, and says with her fingers, quickly: you, two days, where? You answer. You have only noticed afterwards that you did.', when: [did(`${T.underfall}.signs`)] },
    ] },
  ], things: [{ id: 'spray', name: 'The bench in the spray', use: 'Sit down', text: [{ says: ['One cannot hear anything here. One cannot hear oneself, either. Two old men sit there every evening. They used to quarrel dreadfully, people say, up in the village.'] }], seat: 'The boards tremble under you all the time. After a while your sleeves are wet, and somebody has moved up to make room for you.' }] },
  { id: T.seafoot, people: [
    { id: 'pan', name: 'Carter Pan Long', who: 'He goes down with stone and up with salt. He tells it according to which it is.', look: 'porter', hours: [5, 22], serves: ['bed'], offers: [`${T.seafoot}.tale`], lines: [
      { says: 'Down is easy. Down kills you. Up is only work. Get on or get off, but not on the left side, the left side is Barley’s, she bites.' },
      { says: 'I told it to my mule from the front to the back. She stopped in the middle of the road and looked round. She knows it the other way.', when: [did(`${T.seafoot}.tale`)] },
    ] },
  ], things: [{ id: 'brake', name: 'A brake log, worn to a stick', use: 'Weigh it in your hand', text: [{ says: ['When they set out from the top, it is a whole tree trunk, chained on behind. Down here they take it off, and it makes about one pot of tea. They always do make the tea.'] }] }] },

  // ---- Mirage Sands
  { id: T.nine, people: [
    { id: 'cook', name: 'Mistress An', who: 'She cooks at night. By day the pots cook by themselves.', look: 'stallholder', hours: [16, 9], serves: ['restaurant', 'teahouse'], offers: [`${T.nine}.pour`], lines: [
      { says: 'You have come at noon? Nobody comes at noon. Sit down before you fall down, and I shall not charge you for the shade.' },
      { says: 'Three glasses. The first is bitter like life, the second is right, and the third is mostly sugar. You are at the second with me by now.', when: [days('cook', 3)] },
      { says: 'From up there, and not one drop beside it. My uncle asked whose child you were.', when: [did(`${T.nine}.pour`)] },
    ] },
    { id: 'shadow', name: 'Shadow Man Bi', who: 'He has a sheet, a lamp and two hands.', look: 'townsman', hours: [18, 24], offers: [`${T.nine}.tale`], lines: [
      { says: 'This is a camel. This is the same camel, but it has understood something. You see the difference? It is the little finger.' },
      { says: 'Since you held the door up, I have thought about that door. It had always been only a door. It has a part now.', when: [did(`${T.nine}.tale`)] },
    ] },
  ], things: [{ id: 'sundial', name: 'A sundial with a chair to it', use: 'See what time it is', text: [{ says: ['It has only four hours on it. “Up”, “In”, “Out” and “Home”. The space for “In” takes up nearly the whole of the dial, and somebody has painted a small sleeping dog on it.'] }] }] },
  { id: T.palm, people: [
    { id: 'gate', name: 'Gatekeeper Hu Tuo', who: 'He knows everybody’s camel. He is not so good with the people.', look: 'guard', serves: ['ferry', 'bed'], offers: [`${T.palm}.count`], lines: [
      { says: 'Good evening, Mother-of-Dates! And who is that on you?' },
      { says: 'You are the one who counted right. I told the camels about it. The people as well, then.', when: [did(`${T.palm}.count`)] },
    ] },
  ], things: [{ id: 'gatePalms', name: 'The two palms', use: 'Look up', text: [{ says: ['They are the gate. There has never been a wall. All the same, everybody goes in between them, and whoever once went round the outside is still talked about.'] }] }] },
  { id: T.potters, people: [
    { id: 'potter', name: 'Potter Sha Lan', who: 'She makes jars that sweat. It is on purpose.', look: 'townswoman', hours: [5, 11], offers: [`${T.potters}.jar`], lines: [
      { says: 'Not that one, it is wet. Not that one, it is sold. That one leans. What do you want it for, water? Then say so, and do not stand in my light.' },
      { says: 'It is hanging in the shade by the school, yours. It drips. They come in at noon, all of them, and put their foreheads against it.', when: [did(`${T.potters}.jar`)] },
    ] },
  ], things: [{ id: 'shade', name: 'The shade', use: 'Move along with it', text: [{ says: ['There is one wall, and so there is one strip of shade. In the morning the village sits on the left side of the square, and in the evening on the right. At noon it stands in a row with its back against the wall, breathing in.'] }] }] },
  { id: T.glass, people: [
    { id: 'sifter', name: 'Sand Sifter Sai', who: 'He picks out the grains that are too proud to melt.', look: 'youthMale', hours: [6, 20], offers: [`${T.glass}.listen`], lines: [
      { says: 'This one is glass. This one is glass. This one is a bit of beetle. This one is gold, and it is no good at all, it makes it go yellow.' },
      { says: 'I listen to it now, too, before I put it in. My master says that I have got like you. I think it was meant well. I did not ask.', when: [did(`${T.glass}.listen`)] },
    ] },
  ], things: [{ id: 'pane', name: 'A window with no house', use: 'Look through', text: [{ says: ['It is standing in the sand in its frame, by itself. They set each pane up in the wind for a year before they sell it. Through this one everything is a little further away, and a little more in order.'] }] }] },
  { id: T.saltFerry, people: [
    { id: 'ferry', name: 'Ferryman Zhan', who: 'He poles a raft across the salt. There has not been any water for some time.', look: 'fisherman', hours: [4, 10], offers: [`${T.saltFerry}.across`], lines: [
      { says: 'It is a lake. It is only that it is lying down. Get on, and keep your feet up.' },
      { says: 'You asked no questions, and you paid attention to the pole. My father would have let you ride for nothing. I should have liked to, I have got a roof.', when: [did(`${T.saltFerry}.across`)] },
    ] },
  ], things: [{ id: 'raft', name: 'A raft on runners', use: 'Lift one side', text: [{ says: ['It has runners underneath, smooth as spoons, and up in the bow, all the same, there hangs a lifebelt of cork. “It was a wet spring once,” says somebody. “In my great-grandmother’s time.”'] }] }] },
  { id: T.green, people: [
    { id: 'judge', name: 'Water Judge Kou', who: 'She says whose turn it is. Everybody accepts it, and nobody likes it.', look: 'oldWoman', hours: [5, 20], offers: [`${T.green}.turn`], lines: [
      { says: 'A turn is as long as it takes this bowl to sink. There is a hole in it. No, there is only the one bowl. If I had two, I should need a second judge.' },
      { says: 'Both of them came to complain about you, separately, and in the same words. Now you are a judge.', when: [did(`${T.green}.turn`)] },
    ] },
  ], things: [{ id: 'edge', name: 'The last furrow', use: 'Stand with a foot on each side', text: [{ says: ['On this side there are beans. On that side there is nothing, as far as the sky. Every year they move the furrow by one step. In one year it went back by nine.'] }] }] },

  // ---- Leviathan Coast
  { id: T.tidewatch, people: [
    { id: 'hai', name: 'Cook Barnacle', who: 'She has got a pot that has never been empty, and nobody asks about the bottom.', look: 'washerwoman', hours: [4, 23], serves: ['restaurant'], offers: [`${T.tidewatch}.pot`], lines: [
      { says: 'What is in it? Yesterday. And before yesterday. Hold out your bowl.' },
      { says: 'Your potato is in there somewhere. In ten years I shall still be able to say, somebody who was very careful brought that potato.', when: [did(`${T.tidewatch}.pot`)] },
    ], asks: [{ id: 'bell', ask: 'Ask about the Tide Bell', says: 'It rings by itself when the sea is coming back. People from inland think that that is lovely. We think, washing.' }] },
    { id: 'menders', name: 'Four net menders, and a song', who: 'They sing one verse for each row of knots, and stop in the middle if somebody listens.', look: 'townswoman', hours: [13, 21], offers: [`${T.tidewatch}.tale`], lines: [
      { says: 'They have stopped singing. They look at you kindly. It is clear that they will go on when you have gone.' },
      { says: 'They look up, move along the bench, and do not stop.', when: [did(`${T.tidewatch}.tale`)] },
    ] },
  ], things: [{ id: 'pier', name: 'The post at the end of the pier', use: 'Feel for the notches', text: [{ says: ['Every boat has cut a notch in it before she went out for the first time. On the way home somebody always puts a hand on theirs. There is green moss in some of them.'] }] }] },
  { id: T.ribstead, people: [
    { id: 'gu', name: 'Bone Carver Gui Ya', who: 'The whole village stands inside a whale, and they live from what is over.', look: 'oldMan', hours: [7, 20], offers: [`${T.ribstead}.comb`], lines: [
      { says: 'That is a rib. That is a rib as well. That over there is a house, but it has got a rib in it.' },
      { says: 'My granddaughter has your comb. It pulls a little, at the seventh tooth. She says that is how she knows that she is awake.', when: [did(`${T.ribstead}.comb`)] },
    ] },
  ], things: [{ id: 'arch', name: 'The street of ribs', use: 'Walk along it', text: [{ says: ['Twenty-two pairs. The washing hangs from the ninth to the fourteenth. In a storm the whole street hums on one note, very low, and the dogs lie down and are quite calm.'] }] }] },
  { id: T.dewfield, people: [
    { id: 'lian', name: 'Lotus Uncle Zhen', who: 'He grows lotus three steps from the salt sea. Everybody told him.', look: 'farmer', hours: [4, 17], offers: [`${T.dewfield}.bank`], lines: [
      { says: 'Sweet water floats on salt. That is all. Please do not lean over it. I am sorry. It is only that somebody leant over it once.' },
      { says: 'It held. I went out in my nightshirt, twice, and it held. There is a bud on your side.', when: [did(`${T.dewfield}.bank`)] },
    ] },
  ], things: [{ id: 'pond', name: 'The lotus pond by the sea', use: 'Put a finger in', text: [{ says: ['On top it tastes of nothing. You push your arm in up to the elbow, and there it is cold, and tastes of tears. The lotus stands with its feet just above that.'] }] }] },
  { id: T.saltgrass, people: [
    { id: 'twig', name: 'Auntie Samphire', who: 'She gathers what other people walk on.', look: 'oldWoman', hours: [5, 18], offers: [`${T.saltgrass}.tide`], lines: [
      { says: 'That there you can eat. That there you can eat if you are angry. And that there is a crab.' },
      { says: 'You came back before the water did. There are people buried here who were better swimmers than you.', when: [did(`${T.saltgrass}.tide`)] },
    ] },
  ], things: [{ id: 'stakes', name: 'A line of white stakes', use: 'See where it goes', text: [{ says: ['They go out over the flats in a line, and stop. On the last one hangs a bucket with a lid. In it are a dry pair of socks and a note: “Not any further. Really not.”'] }] }] },
  { id: T.shelf, people: [
    { id: 'yu', name: 'Jade Cutter Mrs Yan', who: 'She sells the crumbs. The big pieces go to people who do not look at them.', look: 'townswoman', hours: [7, 18], serves: ['trade'], goods: ['spirit_jade'], offers: [`${T.shelf}.crumbs`], lines: [
      { says: 'Hold it up. You see the line in it? That is a day. I do not know which. The sea was rough, and it has remembered it.' },
      { says: 'Crumbs again? Good. I have put the best of them on the left, and I have told nobody.', when: [days('yu', 2)] },
      { says: 'Somebody wanted to know why mine do not shine like the ones in the harbour. I gave him a cup of water, and let him dip them in himself.', when: [did(`${T.shelf}.crumbs`)] },
    ] },
  ], things: [{ id: 'ledge', name: 'The stone shelf', use: 'Look at the edge', text: [{ says: ['It sticks out over the sea like a table over an edge, and the whole village stands on it. Underneath, says a sign, it is as sound as a bell. Somebody has added to it: “Who has been underneath?”'] }] }] },
  { id: T.gull, people: [
    { id: 'jin', name: 'Look-out Jin the Younger', who: 'He has been looking at the sea for eleven years. It has been looking back for three.', look: 'youthMale', offers: [`${T.gull}.watch`], lines: [
      { says: 'Sail. No. Gull. Sail? Gull. You stop noticing how you say it.' },
      { says: 'My father has read the log. He asked who writes “I do not know” in that place where one ought to write “nothing”. I said, somebody honest.', when: [did(`${T.gull}.watch`)] },
    ] },
  ], things: [{ id: 'glass', name: 'The long glass', use: 'Look through it', text: [{ says: ['Sea. Sea. A fin, or a wave. Then somebody on the far shore, small and very sharp, at the other end of another glass. They wave.'] }] }] },

  // ---- Valley of Wailing Souls (the places' own rule: nothing here about the night of the old sect, and nothing of the palace)
  { id: T.lantern, people: [
    { id: 'an', name: 'Innwife An', who: 'She hangs out one lantern for each guest, and takes none in before they are all home.', look: 'stallholder', serves: ['bed'], offers: [`${T.lantern}.late`], lines: [
      { says: 'Tell me when you are going out, and tell me when you are coming back. If you do not know when, then say that. I only have to know what I am sitting up for.' },
      { says: 'Yours has got a blue patch on it now. It came back like that, the night that you were late, and I did not patch it.', when: [days('an', 3)] },
      { says: 'He pays for his room, and he says good morning. That is more than most of them do.', when: [did(`${T.lantern}.late`)] },
    ] },
  ], things: [{ id: 'lanterns', name: 'The lanterns under the eaves', use: 'Count them', text: [{ says: ['Nine guests, and nine lanterns. You count again, because it is that kind of valley. Nine. Then the innwife comes out with a tenth, looks up the road, and hangs it at the end.'] }] }] },
  { id: T.gorge, people: [
    { id: 'shen', name: 'Rope Father Lushan', who: 'He lets people down the gorge to the jade, and he does not talk while he is doing it.', look: 'porter', hours: [7, 17], offers: [`${T.gorge}.rope`], lines: [
      { says: 'He holds up one finger. When he has tied off the rope he says, “Good morning.”' },
      { says: 'You did not say anything, either. So. I have been wanting to talk about the weather with somebody for some time. After work.', when: [did(`${T.gorge}.rope`)] },
    ] },
  ], things: [{ id: 'edge', name: 'The edge', use: 'Listen', text: [{ says: ['The wind comes up out of the gorge and sounds as if somebody were just about to say something. They have hung little pieces of jade along the edge, so that it has something to say it with. When it is calm, somebody goes along and polishes them.'] }] }] },
  { id: T.plum, people: [
    { id: 'hong', name: 'Plum Grandmother Hong', who: 'Her plums ripen by night. She sits with them.', look: 'oldWoman', hours: [17, 8], offers: [`${T.plum}.pick`], lines: [
      { says: 'Sit there, dear. Not under that one, it drips. Are you warm enough? Nobody is ever warm enough. There is a blanket, and there is another blanket.' },
      { says: 'There is a jar with your name on it. It is not wine yet, and it is not plums any more. It is at the age when one leaves them alone.', when: [did(`${T.plum}.pick`)] },
    ] },
  ], things: [{ id: 'trees', name: 'The plum bank', use: 'Stand among them', text: [{ says: ['The motes that drift about everywhere in this valley settle in the plum trees in the evening. Nobody knows why. From the road it looks as if they were in blossom, all the year round.'] }] }] },
  { id: T.fold, people: [
    { id: 'gou', name: 'Hunter Wei Gan', who: 'He hunts with a lamp and a bell, so that nothing should be surprised.', look: 'townsman', hours: [15, 23], offers: [`${T.fold}.herbs`], lines: [
      { says: 'I ring first. What wants to go can go. What stays is a boar, or it is not a boar.' },
      { says: 'You left the one on its own standing. I went past it yesterday. There were three.', when: [did(`${T.fold}.herbs`)] },
    ] },
  ], things: [{ id: 'pen', name: 'The fold for the lamps', use: 'Look over the wall', text: [{ says: ['It used to be for sheep. In the evening everybody sets down their lamp in it before going in to supper, and in the morning takes it out again. In between, the lamps stand together in the straw, turned down low.'] }] }] },

  // ---- Venom Jungle
  { id: T.leaf, people: [
    { id: 'jiu', name: 'Cook Mother Banyan', who: 'She cooks with nine leaves. Eight are harmless.', look: 'washerwoman', hours: [5, 23], serves: ['restaurant'], offers: [`${T.leaf}.leaves`], lines: [
      { says: 'If your lip goes numb, that is the pepper. If your ear goes numb, call me.' },
      { says: 'You may go behind the counter. I have only ever let my sister behind the counter, and she has had to promise.', when: [did(`${T.leaf}.leaves`)] },
    ], asks: [{ id: 'tree', ask: 'Ask about the Mother Tree', says: 'Whoever is born here gets a leaf from her tied to the cradle. When it falls off, the child gets its name. Mine held on for four months. My mother called me “You” until then.' }] },
    { id: 'pharm', name: 'Antidote Seller Tong', who: 'He has been bitten by everything that he sells something for.', look: 'merchant', hours: [7, 21], serves: ['market', 'doctor'], lines: [
      { says: 'What was it? Green? Bright green, or a tired green? Did it look sorry?' },
      { says: 'You come in on your own feet these days. I am pleased for you. It is bad for trade.', when: [days('pharm', 3)] },
    ] },
  ], things: [{ id: 'board', name: 'A board with things pinned to it', use: 'Look at it, not too closely', text: [{ says: ['Forty small creatures with their legs neatly spread, and under each a word. “Laughs.” “Three days.” “Only looks it.” Under the last pin there is nothing. The word is “Escaped”.'] }] }] },
  { id: T.fern, people: [
    { id: 'pole', name: 'Boat Girl Tutu', who: 'She has three boats, and a snake for each of them.', look: 'youthFemale', hours: [5, 20], serves: ['ferry'], offers: [`${T.fern}.boat`], lines: [
      { says: 'He is only the bilge snake. He eats what gets in. A boat without a snake is a wet boat with rats.' },
      { says: 'He came to sleep on your side! He did. He has never slept on my cousin’s side.', when: [did(`${T.fern}.boat`)] },
    ] },
  ], things: [{ id: 'ferns', name: 'The ferns over the water', use: 'Look underneath', text: [{ says: ['They bend down from both banks until they touch, and it is green under there like the inside of a bottle. Drops fall from them all the time. It has not rained here for a week.'] }] }] },
  { id: T.mist, people: [
    { id: 'pen', name: 'Pen Keeper Dugu', who: 'He keeps nine beasts and does not know what one of them is.', look: 'farmer', hours: [6, 20], offers: [`${T.mist}.ninth`], lines: [
      { says: 'That is a boar, that is a toad, and that one is polite. It was there one morning, with the gate shut. It eats what the others leave.' },
      { says: 'It has started to come to the fence when it hears you. I have looked it up again. It is still not in the book.', when: [did(`${T.mist}.ninth`)] },
    ] },
  ], things: [{ id: 'pens', name: 'Pens in the mist', use: 'Lean on the fence', text: [{ says: ['One sees no more of them than their breath. Eight little clouds, going up, each in its own time. If you wait a bit, there is a ninth, and it goes up a good deal higher.'] }] }] },
  { id: T.saltvine, people: [
    { id: 'vine', name: 'Terrace Father Nong', who: 'He waters his rice with tears, people say. It is a vine.', look: 'oldMan', hours: [5, 19], offers: [`${T.saltvine}.vine`], lines: [
      { says: 'She sweats salt. On the leaves, there. We shake her in the morning, before breakfast, and she sulks until noon. I would.' },
      { says: 'You asked her first. I saw that. You need not have gone red.', when: [did(`${T.saltvine}.vine`)] },
    ] },
  ], things: [{ id: 'terraces', name: 'The rice terraces', use: 'Look down', text: [{ says: ['They go down like the steps of a very wide house, and on every one of them the sky is lying. Between them, along the walls, run the vines, all white, as if somebody had left them out in the frost. It is as warm as a kitchen.'] }] }] },

  // ---- Thousand Isles
  { id: T.pearl, people: [
    { id: 'orr', name: 'Oyster Cook Mai', who: 'She opens them for you, and keeps what is in them if you did not see it.', look: 'stallholder', hours: [8, 24], serves: ['restaurant'], offers: [`${T.pearl}.shells`], lines: [
      { says: 'Eat, eat. If you bite on something hard, then say so. If you do not say so, I shall see it all the same. It goes red, your forehead, just there.' },
      { says: 'Forty oysters, and you left me the only pearl. I have made a hole in it, and it is hanging over the till. So that they see that it does happen.', when: [did(`${T.pearl}.shells`)] },
    ] },
    { id: 'kids', name: 'The children of Pearl Quay', who: 'There are a dozen of them, and one is the door.', look: 'childBoy', hours: [9, 20], offers: [`${T.pearl}.tale`], lines: [
      { says: 'You can play if you like. You have to be the lamp. Whoever is new is the lamp. You must not laugh.' },
      { says: 'We have changed it! Now the door can say one thing. It mostly says “ow”.', when: [did(`${T.pearl}.tale`)] },
    ] },
  ], things: [{ id: 'quay', name: 'Pearl Quay', use: 'Look between the planks', text: [{ says: ['The planks are laid so that a pearl can fall through, and the harbour master’s net hangs underneath. He says that it is for hats.'] }] }] },
  { id: T.gold, people: [
    { id: 'step', name: 'Pier Aunt Suli', who: 'She sells rice down on the pier, and it grows up there. In between are nine hundred steps.', look: 'townswoman', hours: [6, 19], offers: [`${T.gold}.chain`], lines: [
      { says: 'The sack comes down by itself. No, really. You stand there, and somebody puts it into your arms, and you put it into somebody’s arms.' },
      { says: 'They have left a gap for you, on the four hundredth step. It is the one with the view. They do not give it to just anybody.', when: [did(`${T.gold}.chain`)] },
    ] },
  ], things: [{ id: 'terraces', name: 'The golden steps', use: 'Look up', text: [{ says: ['For two weeks in the year, when the rice is ripe, the whole island is yellow from top to bottom, and ships steer by it. The rest of the time there is a man with a flag.'] }] }] },
  { id: T.netmend, people: [
    { id: 'knot', name: 'Net Father Ou', who: 'He can tell from a hole what went out through it.', look: 'fisherman', hours: [5, 21], offers: [`${T.netmend}.hole`], lines: [
      { says: 'This one was in a hurry. This one was sorry. And this is my wife, with the scissors, because I was late.' },
      { says: 'One of your knots is crooked. I have left it. They come up to it, look at it, and turn round. We catch hardly any less.', when: [did(`${T.netmend}.hole`)] },
    ] },
  ], things: [{ id: 'nets', name: 'Nets, hung up to dry', use: 'Walk through', text: [{ says: ['They hang from pole to pole right through the village, and one goes through them as through one curtain after another. Behind the ninth somebody is sitting and having lunch. “Shut it behind you,” they say.'] }] }] },
  { id: T.ring, people: [
    { id: 'paddle', name: 'Granny Lotus-Boat', who: 'She rows round the ring once a day, and always the same way.', look: 'oldWoman', hours: [5, 18], offers: [`${T.ring}.round`], lines: [
      { says: 'Hush. You may get in. Left foot. Never the other way round, they have all got their faces turned to this side.' },
      { says: 'It opened behind you, not in front of you. I saw it. They only do that for those who row as if nobody were watching.', when: [did(`${T.ring}.round`)] },
    ] },
  ], things: [{ id: 'middle', name: 'The middle of the ring', use: 'Look across', text: [{ says: ['The village lies all round it, on stilts, with its face inwards, and in the middle there is nothing but lotus. Nobody rows in there.'] }] }] },

  // ---- Ghostlight Fens
  { id: T.lampwick, people: [
    { id: 'wick', name: 'Tea Aunt Wick', who: 'She lights the lamp first and then the stove. In the Fens one does it in that order.', look: 'oldWoman', hours: [5, 24], serves: ['teahouse'], offers: [`${T.lampwick}.lamps`], lines: [
      { says: 'Come in, shut it, and then say who you are. No, shut it first. It is shut? Then who are you?' },
      { says: 'It is you. I heard it by the step. One need not ask, then, but I do like to hear it said.', when: [days('wick', 3)] },
    ] },
    { id: 'post', name: 'Warden Ox', who: 'He guards the board. Notices used to go out by themselves in the night, and come back answered.', look: 'guard', serves: ['board'], lines: [
      { says: 'If there is one on it that is wet through, leave it. That one is not for you.' },
      { says: 'There was one for you, last night, wet through. I dried it. It only says “thank you”. I would not worry about it.', when: [days('post', 4)] },
    ] },
  ], things: [{ id: 'poles', name: 'The lamp poles on the causeway', use: 'Count them', text: [{ says: ['Thirty on the way out. You count them again on the way back, and there are thirty-one. The people of Lampwick say that one should not count on the way back. It is not dangerous. It only puts them out.'] }] }] },
  { id: T.pale, people: [
    { id: 'ford', name: 'Ford Mother Pei', who: 'She stands in the water up to her knees and tells you where you may put yours.', look: 'washerwoman', hours: [5, 21], offers: [`${T.pale}.ford`], lines: [
      { says: 'Left. Left. No, my left. Now stay there until it has had a look at you.' },
      { says: 'I need not say anything to you any more. I say it all the same. One gets used to one’s own voice, out here.', when: [did(`${T.pale}.ford`)] },
    ] },
  ], things: [{ id: 'stones', name: 'White stones in black water', use: 'Look at them', text: [{ says: ['They are whitewashed every spring, by whoever has fallen in most often. At present that is the headman. He has done it very thoroughly.'] }] }] },
  { id: T.tallow, people: [
    { id: 'chandler', name: 'Chandler Fei', who: 'He smells of mutton, and people are glad when he comes.', look: 'porter', hours: [6, 19], serves: ['trade'], goods: ['pine_soot_inkstick'], offers: [`${T.tallow}.dip`], lines: [
      { says: 'It is mutton. It does not wash out. My wife has a chair for me by the door, on the outside. Which size?' },
      { says: 'The seventeenth dip! You waited! I thought that you had gone home.', when: [did(`${T.tallow}.dip`)] },
    ] },
  ], things: [{ id: 'racks', name: 'The dipping racks', use: 'Smell', text: [{ says: ['Rows of white fingers, pointing down. Nine sizes. The smallest burns for as long as it takes to say goodnight to somebody, and is the one that they sell most of.'] }] }] },
  { id: T.last, people: [
    { id: 'pier', name: 'Pier Widow Ru', who: 'She counts five boats out in the morning. She does not put out the lamp until she has counted five in.', look: 'oldWoman', offers: [`${T.last}.five`], lines: [
      { says: 'Four. Sit down, if you like. You need not say anything. It only goes faster with two.' },
      { says: 'Five. It was five before you came, today. I sat on for a bit all the same. I thought that you might be coming.', when: [did(`${T.last}.five`)] },
    ] },
  ], things: [{ id: 'light', name: 'The last light', use: 'Stand beside it', text: [{ says: ['After this lamp there are no more lamps. There are lights out there, a whole meadow of them, moving a little. This is the only one that is standing still. That is how one can tell it.'] }] }] },

  // ---- The Fallen Battlefield
  { id: T.banner, people: [
    { id: 'xue', name: 'Quartermistress Xue', who: 'She looks after those who dig things up. They look after the things.', look: 'townswoman', serves: ['bed'], offers: [`${T.banner}.lost`], lines: [
      { says: 'Weapons outside, relics in the shed, and whatever has begun to talk goes to the end of the garden.' },
      { says: 'It is the hat that I keep thinking of. That you brought him the hat back first, and then the helmet.', when: [did(`${T.banner}.lost`)] },
    ] },
  ], things: [{ id: 'poles', name: 'The banners that were brought in', use: 'Look at them', text: [{ says: ['Both sides hang here, all mixed up, in the order in which they were found. There was some argument about that at the beginning. Then it turned out that nobody could say any longer which was which without looking at a book.'] }] }] },
  { id: T.iron, people: [
    { id: 'zhu', name: 'Picker Foreman Hei', who: 'He gets black iron out of the ground. A good deal of it has been a sword.', look: 'porter', hours: [6, 19], offers: [`${T.iron}.sort`], lines: [
      { says: 'Left, ore. Right, swords. Not sure, ear.' },
      { says: 'You put it on the right, and it was a ploughshare. I should have done the same. My eyes are no better than yours. Ear. Next.', when: [did(`${T.iron}.sort`)] },
    ] },
  ], things: [{ id: 'line', name: 'The iron line', use: 'Follow it with your eyes', text: [{ says: ['A black stripe in the ground, a hand wide, dead straight, from one horizon to the other. Here two armies stood opposite each other and leant. Nothing grows on it. On both sides of it there are daisies, right up to the edge.'] }] }] },
  { id: T.well, people: [
    { id: 'kui', name: 'Well Keeper Kui Liu', who: 'It is the only well. He has never sent anybody away from it.', look: 'oldMan', offers: [`${T.well}.queue`], lines: [
      { says: 'The queue begins there. No, there is nobody in it. But that is where it begins.' },
      { says: 'It went well with you at the bucket. One of them bowed. They do not do that for me. I have known them for too long.', when: [did(`${T.well}.queue`)] },
    ] },
  ], things: [{ id: 'well', name: 'The last well', use: 'Draw some water', works: [{ is: 'water' }], text: [{ says: ['Two flights of steps go down to it, from two sides, both worn hollow. They fought about everything round here but this. You can see that by the steps: nobody has ever run on them.'] }] }] },

  // ---- Cloudpiercer
  { id: T.saddle, people: [
    { id: 'wuyin', name: 'Brother Wuyin', who: 'He receives the pilgrims, and tells them how far it still is. He says it kindly.', look: 'monk', hours: [4, 21], serves: ['feast', 'bed'], offers: [`${T.saddle}.tale`], lines: [
      { says: 'You have done the easy half. The hard half has a rope. Soup is on the left, feet are on the right, and please do not mix up the basins.' },
      { says: 'You have read the whole guest book. There is one who read it before you. It took him a winter. He is our abbot now.', when: [did(`${T.saddle}.tale`)] },
    ], asks: [{ id: 'well', ask: 'Ask about the Well Into the Sky', says: 'One looks down into it, and there are clouds in it. It is a reflection, I say. Then they look up. It is quite often a clear day.' }] },
    { id: 'pots', name: 'Kitchen Sister Lao', who: 'Water boils too early up here, and she takes it personally.', look: 'washerwoman', hours: [3, 22], serves: ['restaurant', 'teahouse'], offers: [`${T.saddle}.beans`], lines: [
      { says: 'It bubbles, it steams, it makes a great to-do, and it is not hot. I have known people like that. Sit down.' },
      { says: 'Soft! They have been soft ever since you were here. There is a pilgrim who has asked for the recipe. I told him: a stone.', when: [did(`${T.saddle}.beans`)] },
    ] },
  ], things: [{ id: 'sticks', name: 'A barrel full of walking sticks', use: 'Choose one', text: [{ says: ['Going up, one takes one out. Coming down, one puts it back in. On one somebody has cut a notch for each time. There is hardly any stick left between the notches.'] }] }] },
  { id: T.pinegate, people: [
    { id: 'saw', name: 'Sawyer Twins, Left and Right', who: 'It is a long saw. They have been holding it between them since they were nine.', look: 'porter', hours: [6, 18], offers: [`${T.pinegate}.saw`], lines: [
      { says: '“You only ever pull,” says Left. “Never push,” says Right. “It is the same with a marriage,” says Left. “He is not married,” says Right.' },
      { says: 'They have made you a little stool out of the first one that you cut through together. It is crooked. They have written on it by whom.', when: [did(`${T.pinegate}.saw`)] },
    ] },
  ], things: [{ id: 'gate', name: 'The gate of living pines', use: 'Walk through', text: [{ says: ['Two pines, tied together at the top a hundred years ago with a red cord, by a pair who wanted to be married and had no gate. The cord has long since gone. They have not noticed.'] }] }] },
  { id: T.fields, people: [
    { id: 'dew', name: 'Dew Aunt Meng Xia', who: 'There is no water on the mountain, so she collects it from the grass.', look: 'farmer', hours: [3, 14], offers: [`${T.fields}.cloth`], lines: [
      { says: 'You get up before the sun, or you do not get anything to drink. It makes for a very orderly village.' },
      { says: 'Two bucketfuls, and not one blade broken. The goat is jealous.', when: [did(`${T.fields}.cloth`)] },
    ] },
  ], things: [{ id: 'cloths', name: 'Cloths on the terraces', use: 'Touch one', text: [{ says: ['Every evening they spread out four hundred cloths over the terraces, and every morning they wring them out. From above it must look as if somebody were trying to make a bed for the mountain.'] }] }] },
  { id: T.silver, people: [
    { id: 'miner', name: 'Night Foreman Xing', who: 'They only dig by night. By day one cannot see it.', look: 'porter', hours: [18, 6], offers: [`${T.silver}.dark`], lines: [
      { says: 'Lamp out. Out, I said. That is not out, that is small. Now stand there and do not touch anybody.' },
      { says: 'You still blink when you come out, as we do. My wife says that you can tell a starsilver miner by the hat, the pick, and how he looks at a candle.', when: [did(`${T.silver}.dark`)] },
    ] },
  ], things: [{ id: 'curtain', name: 'The black curtain', use: 'Go through quickly', text: [{ says: ['It hangs across the mouth of the mine, three times one behind another. Between the second and the third stands a bench. One sits there until one’s eyes have come along.'] }] }] },
  { id: T.seaward, people: [
    { id: 'view', name: 'Old Yonder', who: 'He sells the view. It is free, but he would like you to say something about it.', look: 'oldMan', hours: [5, 21], offers: [`${T.seaward}.sea`], lines: [
      { says: 'Nobody stops here. They have come up all that way for the top. I say, turn round. Once. It does not cost anything.' },
      { says: 'I have hung up what you said, over the door. Two people have stopped to read it. Then they turned round.', when: [did(`${T.seaward}.sea`)] },
    ] },
  ], things: [{ id: 'bench', name: 'A bench with its back to the mountain', use: 'Sit down', text: [{ says: ['All the other benches on this road look up. This one looks down, over the clouds, to where there is a line that might be the sea. In the wood somebody has cut with great care: “There”.'] }], seat: 'Behind you a pilgrim goes by, counting under his breath. In front of you a cloud comes up over the edge, and goes away on the other side.' }] },

  // ---- Southern Wilds
  { id: T.cord, people: [
    { id: 'yam', name: 'Cook Red Yam', who: 'Whoever goes past the last cord gets a parcel from her. Whoever comes back gets a scolding.', look: 'washerwoman', hours: [4, 23], serves: ['restaurant'], offers: [`${T.cord}.parcel`], lines: [
      { says: 'Going out? Two dumplings for you, and one for the forest. Do not eat the one for the forest. It counts.' },
      { says: 'There you are! It is cold! I have kept it warm for two days, and it is cold! Sit down.', when: [days('yam', 2)] },
      { says: 'It took it? With the leaf? I have been putting them on the wrong side of the post for thirty years.', when: [did(`${T.cord}.parcel`)] },
    ] },
    { id: 'rang', name: 'Cord Warden Nanping', who: 'He ties a red cord round every tree that somebody has come back from.', look: 'guard', serves: ['board'], lines: [
      { says: 'As far as the red goes, I know it. After that it knows you.' },
      { says: 'I have tied one for you, a good way out. I hope that it was you. The feet were right.', when: [days('rang', 4)] },
    ] },
  ], things: [{ id: 'spool', name: 'The great spool of red cord', use: 'Try to lift it', text: [{ says: ['It is as high as you are. Every household twists a piece, and it is all wound on to this one. You can see by the red who had how much madder. In one place it is grey. “That was a bad year,” they say, “but the wood does not mind what colour it is. It only wants to be able to see that somebody has thought about it.”'] }] }] },
  { id: T.haven, people: [
    { id: 'hull', name: 'Harbour Master Tuo', who: 'There is a harbour, a harbour master and a lighthouse. There has never been a boat.', look: 'fisherman', hours: [6, 21], offers: [`${T.haven}.harbour`], lines: [
      { says: 'We were to have been a port. Everything was ready. Then somebody looked where the sea was. It is a very good harbour, all the same.' },
      { says: 'Berth one is taken! I have written it in the book. I had to look for the book.', when: [did(`${T.haven}.harbour`)] },
    ] },
  ], things: [{ id: 'quay', name: 'A quay in the grass', use: 'Look over the edge', text: [{ says: ['Bollards, rings, a flight of steps down, and at the foot of the steps a meadow. A cow is lying at berth four. She has got a rope round her, and has been properly made fast.'] }] }] },
  { id: T.mere, people: [
    { id: 'reed', name: 'Reed Uncle Sang', who: 'He cuts reeds and asks the frogs’ pardon.', look: 'farmer', hours: [5, 18], offers: [`${T.mere}.quiet`], lines: [
      { says: 'Excuse me. No, not you. Them. I say it every morning. My father did not, and he had wet feet all his life. When they stop singing, you stop.' },
      { says: 'You heard it before I did. I said so at home. My wife said, then take them along with you.', when: [did(`${T.mere}.quiet`)] },
    ] },
  ], things: [{ id: 'mere', name: 'The mere', use: 'Look at the far side', text: [{ says: ['There is a jetty on this side and a jetty on that side. Nobody lives over there. In the evening they set down a bowl on this one. In the morning the bowl is on that one, washed, and somebody has to row over and fetch it.'] }] }] },
];

export const TOWNS_SPOTS: Spot[] = [...AZURE, ...WATER, ...FAR];
