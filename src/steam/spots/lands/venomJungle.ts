// DRAFTS: who and what is found at the new places of the Myriad Venom Jungle. The owner has read none of it yet. What a place is
// stands in shared/world/places-words.json, and what is done there in tasks/lands/venomJungle.ts.
import type { Spot } from '../types';

const L = 'venomJungle';
const t = (task: string): string => `${L}:${task}`;

export const VENOM_JUNGLE_SPOTS: Spot[] = [
  {
    id: `${L}:rustwater`,
    people: [],
    things: [
      {
        id: 'poles', name: 'The tide poles', use: 'Read the nearest', offers: [t('rustwater.poles'), t('rustwater.wade')],
        text: [
          { says: ['Nine poles stand in a row out into the red. Everything that ran down off the battlefield came to rest here, and it has been going down by a hand in every century since.', 'There is not a bird on any of the poles. It is a good lake for poles, and birds are not stupid.'] },
          { says: ['You know what they say now, all the way out. A hand in a century. It does not sound like much, until you think of somebody coming here nine times to look.'], when: [{ did: t('rustwater.poles') }] },
        ],
      },
      {
        id: 'standard', name: 'The leaning standard', use: 'Look at it', offers: [t('rustwater.standard')],
        text: [
          { says: ['Far out, past the last pole, something leans in the water that is too straight for a tree.'] },
          { says: ['It is still there, with a ladle on it. The red comes up over the foot of it every afternoon. By now you think of it as somebody that you know.'], when: [{ did: t('rustwater.standard') }] },
        ],
      },
      { id: 'dryStone', name: 'A dry stone on the bank', use: 'Sit down', text: [{ says: ['It is the only stone here that is grey.'] }], seat: 'You sit above the red water, and your own blood goes round. After a while you notice how clean it sounds.' },
    ],
  },
  {
    id: `${L}:envoysTomb`,
    people: [],
    things: [
      {
        id: 'slab', name: 'A plain slab', use: 'Look at it',
        text: [{ says: ['It has no name on it, no dates, and no warning. Somebody has cut one line near the edge: “Please knock.” The knuckles of a great many people have worn a hollow there.'] }],
        seat: 'It is warm from the day, and level, and nothing under it is in a hurry.',
      },
      {
        id: 'clerk', name: 'The stone clerk', use: 'State your business', offers: [t('envoysTomb.doors')],
        text: [
          { says: ['He is made of grey stone, with ink on his cuff, and the ink is real.', '“Take a chair,” he says. There are forty.'] },
          { says: ['“You are down as looking round,” says the clerk. “Nobody has crossed it out. Go on through.”'], when: [{ did: t('envoysTomb.doors') }] },
          { says: ['“You read it, then,” says the clerk. “I have written ‘seen by a visitor’. I did not write that you were wrong. There is no column for it.”'], when: [{ chose: t('envoysTomb.message'), as: 'read' }] },
          { says: ['The clerk has a second pile on his desk now. It has nine sheets in it, and he squares up the edges when he thinks that you are not looking.'], when: [{ chose: t('envoysTomb.message'), as: 'file' }] },
          { says: ['The clerk has put down his brush. In the register, under “Delivered”, stands a single stroke, and the ink is still wet.', '“One waits,” he says. “And then it is only a stroke. I do not know what else I expected.” He looks at it for a good while.'], when: [{ did: 'fallenBattlefield:parleyTable.message' }] },
        ],
      },
      { id: 'shelf', name: 'The shelf in the third room', use: 'Go up to it', offers: [t('envoysTomb.message')], hidden: { until: [{ did: t('envoysTomb.doors') }], hint: 'Three doors, and all of them shut.' }, text: [{ says: ['There is dust everywhere but on one place, as long and as wide as a letter. Below it stand a basket and a book, and a register with a string and a pencil.'] }] },
      {
        id: 'stable', name: 'A stall with a very high door', use: 'Look in', hidden: { until: [{ did: t('envoysTomb.doors') }] },
        text: [{ says: ['It is a stable for a crane. The straw is clean, and the trough is at the height of your eyes. He had the leg bandaged, and the bandage is hanging on a nail, washed.', 'So she got better, and went, and he did not mind. There is one white feather in the straw, as long as your arm.'] }],
      },
    ],
  },
  {
    id: `${L}:haft`,
    people: [
      {
        id: 'hai', name: 'Hai Dafu', who: 'He dries his nets at the landward end.', look: 'fisherman', offers: [t('haft.climb'), t('haft.told')],
        lines: [
          { says: 'You may look at it. You may not hang anything on it. That side is mine, and that side is his.' },
          { says: 'It fell out of the sky, and nobody has asked for it back. I call that ours.', when: [{ met: 'hai', days: 2 }] },
          { says: 'It will break? He wrote that on it himself? Then he was an honest man. I have bought boats from worse.', when: [{ did: t('haft.climb') }] },
          { says: 'My daughter asks what we talk about out here all day. I say, ask your husband. She says that he says, ask your father.', when: [{ did: t('haft.told') }] },
        ],
        asks: [{ id: 'nails', ask: 'What held it together?', says: 'Rivets. There is a whole field of them up on the battlefield, they say, standing in the ground like nails. So the rest of it came down there. We had the better end.' }],
      },
      {
        id: 'nie', name: 'Nie Shun', who: 'His son-in-law. He dries his at the other end.', look: 'fisherman', offers: [t('haft.break')],
        lines: [
          { says: 'Has he told you about his knots? He will.' },
          { says: 'Early is best. When the sun comes up behind the break it hums, very low. He says that it does not. He gets up for it all the same.', when: [{ met: 'nie', days: 2 }] },
          { says: 'You have had your hand on it, then. Mine shook until dinner. Do not tell him that.', when: [{ did: t('haft.break') }] },
        ],
      },
    ],
    things: [
      { id: 'shrine', name: 'The fishermen’s shrine', use: 'Look in', text: [{ says: ['A shelf, a cup, and a lamp in a crab’s shell, built up against the side of the thing out of driftwood. There are two sets of offerings, one at each end of the shelf. The fish are the same size to a hair.'] }] },
      { id: 'flat', name: 'A flat place on the shaft', use: 'Sit down', text: [{ says: ['Half in the sun and half in the spray.'] }], seat: 'You sit on something that was once thrown. It has been lying down for a thousand years and is still the straightest thing in the land.' },
    ],
  },
  {
    id: `${L}:thornfold`,
    standing: [
      [{ met: 'miao', days: 1 }, { met: 'ke', days: 1 }],
      [{ did: t('thornfold.goats') }, { did: t('thornfold.hedge') }],
      [{ did: t('thornfold.cheese') }, { met: 'bai', days: 3 }],
      [{ did: t('thornfold.third') }, { met: 'miao', days: 5 }],
    ],
    people: [
      {
        id: 'miao', name: 'Miao Shu', who: 'She counts at the gate.', look: 'childGirl', offers: [t('thornfold.goats'), t('thornfold.third')],
        lines: [
          { says: 'Are you coming in or going out? I have to know. You are not a goat, but I have to know.' },
          { says: 'I counted you yesterday as well. You are one.', when: [{ met: 'miao', days: 2 }] },
          { says: 'I have to tell nobody anything today. It is lovely.', when: [{ did: t('thornfold.goats') }] },
          { says: 'It has been shouting since it heard you on the road. Uncle says that it is worse than a dog. I have written that down, because I think that it is praise.', when: [{ did: t('thornfold.third') }] },
        ],
        asks: [{ id: 'thirtyOne', ask: 'Ask her how far she has got', says: 'Twenty-eight. I did the goats, and then Uncle, and then the hens. There is a twenty-nine in the way that I do not care for. But I can see it from here.', when: [{ used: 'southernWilds:drumHoles.hoard' }, { chose: 'southernWilds:drumHoles.hoard', as: 'count' }] }],
      },
      {
        id: 'ke', name: 'Old Mother Ke', who: 'She makes the cheese.', look: 'oldWoman', offers: [t('thornfold.cheese')],
        lines: [
          { says: 'Shut the door, it does not like a draught. Not you. The cheese.' },
          { says: 'They pay well for it at Cord’s End. They think that it is good for the blood. It is good for bread.', when: [{ met: 'ke', days: 2 }] },
          { says: 'Yours is on the third shelf. I turn it when I turn mine. I have not said anything to it.', when: [{ did: t('thornfold.cheese') }] },
        ],
      },
      {
        id: 'bai', name: 'Bai Cisu', who: 'He keeps the hedge.', look: 'oldMan', offers: [t('thornfold.hedge')],
        lines: [
          { says: 'It keeps the sand out and the goats in. People it leaves to their own judgement.' },
          { says: 'My grandfather planted it. The first year it was as high as his ankle, and he stood behind it with a spear.', when: [{ met: 'bai', days: 2 }] },
          { says: 'Six holes, I hear. Good. I counted six myself.', when: [{ did: t('thornfold.hedge') }] },
        ],
      },
    ],
    things: [
      { id: 'well', name: 'The well', use: 'Look down', text: [{ says: ['Four sweeps of rope, and then water, and a face that takes a moment to be yours. On the curb somebody has scratched the shares: goats, then children, then travellers, then everybody who dug it.'] }] },
      { id: 'washingLine', name: 'The washing line', use: 'Look at it', text: [{ says: ['Fourteen shirts, and two and a half sleeves too few. Every one has been mended at the same height, which is as high as a goat can reach with its feet on the fence.'] }, { says: ['Fifteen shirts. Every one has been mended at the same height, and one of them is yours.', 'A small goat is standing with its front feet on the fence. It has got as far as the cuff. When it sees you it shouts, with its mouth full.'], when: [{ used: `${L}:thornfold.third` }] }] },
    ],
  },
  {
    id: `${L}:windmaneFlats`,
    people: [],
    things: [
      {
        id: 'windbreak', name: 'The windbreak', use: 'Look at it', offers: [t('windmaneFlats.downwind')],
        text: [
          { says: ['Four panels of old stakes, and a stone to sit on. Whoever put it up wished to look at the horses without being a nuisance.', 'A strip of blue cloth is tied to it. The herders of the Long Grass leave one where a horse may be asked for. They leave no instructions. They would tell you that those are the horse.'] },
          { says: ['Somebody has tied a second strip under the first. It is your colour, and you did not put it there. They must watch these flats more closely than one would think.'], when: [{ did: t('windmaneFlats.salt') }] },
        ],
        seat: 'You sit out of the wind, and hear it go round you looking for the way in.',
      },
      {
        id: 'lick', name: 'A flat stone, licked hollow', use: 'Look at it', offers: [t('windmaneFlats.salt')],
        text: [
          { says: ['Salt has been laid here for so many years that the stone has a dip in it as smooth as a spoon. There are hoof prints on three sides. On the fourth, where a person would stand, the grass has grown back.'] },
          { says: ['She has been here today, and left a few long grey hairs on the edge of the stone. You catch yourself looking round for her, and she is looking round for you.'], when: [{ did: t('windmaneFlats.salt') }] },
        ],
      },
    ],
  },
  {
    id: `${L}:ninthJarHouse`,
    standing: [
      [{ met: 'bao', days: 1 }, { met: 'tang', days: 1 }],
      [{ did: t('ninthJarHouse.hours') }, { read: 'wall' }],
      [{ did: t('ninthJarHouse.books') }, { did: t('ninthJarHouse.oldOne') }, { met: 'ou', days: 3 }],
      [{ did: t('ninthJarHouse.partner') }, { met: 'qu', days: 5 }],
    ],
    people: [
      {
        id: 'bao', name: 'Old Bao', who: 'He keeps the gate of jars.', look: 'oldMan', offers: [t('ninthJarHouse.oldOne')],
        lines: [
          { says: 'Walk through the middle, and do not whistle. Some of the lower ones have never settled.' },
          { says: 'When we left the Mountain we took eight jars. It was a day’s march before anybody looked back. The ninth was coming along behind us on its own.', when: [{ met: 'bao', days: 2 }] },
          { says: 'You carried her nicely. Not everybody would have thought to walk on the shady side.', when: [{ did: t('ninthJarHouse.oldOne') }] },
        ],
      },
      {
        id: 'qu', name: 'Elder Qu', who: 'She is the eldest of the four elders.', look: 'oldWoman', offers: [t('ninthJarHouse.partner')], serves: ['gu'],
        lines: [
          { says: 'A gu is a partner. If that word is too large for you, begin with ‘guest’.' },
          { says: 'I meet Ning Xiu at Nineleaf every month. We quarrel, we have noodles, and we show each other what is in our sleeves. I should not know what to do without her.', when: [{ met: 'qu', days: 2 }] },
          { says: 'Yours turned round in its jar this morning, when you were still on the stairs. I thought that you might like to be told.', when: [{ did: t('ninthJarHouse.partner') }] },
          { says: 'So that is where he went. Sixty years we have kept his place at table. I shall tell them tonight that they may move up.', when: [{ did: t('greenEar.lastJar') }] },
        ],
        asks: [
          { id: 'rule', ask: 'Why did you leave the Mountain?', says: 'Over one line in the rules. It said that a gu which refuses twice is to be thrown on the fire. Mine had refused me eleven times. I thought about the twelfth, and I packed.' },
          { id: 'rested', ask: 'He is still sitting there, with his jar', says: 'Good. Then neither of them is alone, and there is nothing for us to do. You have no idea how seldom I get to say that.', when: [{ chose: t('greenEar.lastJar'), as: 'rest' }] },
          { id: 'green', ask: 'It came with me', says: 'Did you ask it? Then it has done as it liked, and he would be unbearable about it. Bring it in for supper. It is not to have beetle, he never held with beetle.', when: [{ chose: t('greenEar.lastJar'), as: 'feed' }] },
        ],
      },
      {
        id: 'tang', name: 'Tang Mian', who: 'She runs both kitchens, theirs and ours.', look: 'townswoman', offers: [t('ninthJarHouse.hours')],
        lines: [
          { says: 'That pot is for people. That pot is for jars. Nobody has died of mixing them up, but there was a very quiet week.' },
          { says: 'You do not smell of anything today. They like that. So do I.', when: [{ met: 'tang', days: 2 }] },
          { says: 'Your chalk line is still on the board. I went round it when I washed it.', when: [{ did: t('ninthJarHouse.hours') }] },
          { says: 'It has a pan of its own now, with a lid. No beetle. I ask it what it would like, and then it likes what there is. I wish that I could say so of the others.', when: [{ used: `${L}:greenEar.lastJar` }, { chose: `${L}:greenEar.lastJar`, as: 'feed' }] },
        ],
      },
      {
        id: 'ou', name: 'Ou Shixian', who: 'He looks after three hundred books and one table.', look: 'townsman', offers: [t('ninthJarHouse.books')],
        lines: [
          { says: 'Dry hands, please. And if a page moves, let it finish.' },
          { says: 'We buy our jars at a market that I am not able to describe to you. I went once. I thought that I was buying jars.', when: [{ met: 'ou', days: 2 }] },
          { says: 'I have begun a fourth book. So far it says: ‘It hummed.’ I am in no hurry.', when: [{ did: t('ninthJarHouse.books') }] },
        ],
      },
    ],
    things: [
      { id: 'gate', name: 'The gate of jars', use: 'Look at it', text: [{ says: ['Some hundreds of old jars, stacked in two columns and an arch, with moss for mortar. They are the ones whose tenants have moved on. A few of them have been moved into again, from below, by frogs.'] }] },
      {
        id: 'wall', name: 'The founders’ wall', use: 'Read the names',
        text: [
          { says: ['Twenty-three names, each with a small drawing of a gu beside it, by somebody who drew gu much better than people. After one name, Patriarch Shan Yue, it says neither when he died nor what his was. It says: “Gone to be patient.”'] },
          { says: ['Someone has been at the wall with a fine brush. After “Gone to be patient” there are now two more words: “He was.” Beside it is a drawing of something small and very green.'], when: [{ did: t('greenEar.lastJar') }] },
        ],
      },
      { id: 'quietHall', name: 'The quiet hall', use: 'Sit down', text: [{ says: ['Mats in rows, and between every two mats a place for a jar.'] }, { says: ['Mats in rows, and between every two mats a place for a jar. Your thread is lying where you put it, by the last one. Somebody has drawn a ring round it in chalk, and nobody else sits there.', 'From up the stairs comes a tap, and a pause, and a tap.'], when: [{ used: `${L}:ninthJarHouse.partner` }, { chose: `${L}:ninthJarHouse.partner`, as: 'centipede' }] }], seat: 'You sit, and so does the jar beside you. One of you is breathing.' },
    ],
  },
  {
    id: `${L}:ropewater`,
    standing: [
      [{ met: 'lei', days: 1 }, { met: 'sui', days: 1 }],
      [{ did: t('ropewater.haul') }, { did: t('ropewater.parcels') }],
      [{ did: t('ropewater.strand') }, { met: 'pi', days: 3 }],
      [{ did: t('verdigrisCut.bell') }, { met: 'lei', days: 6 }],
    ],
    people: [
      {
        id: 'lei', name: 'Lei Dashou', who: 'She has the ferry, and the loudest voice on the river.', look: 'townswoman', offers: [t('ropewater.haul')], serves: ['ferry'],
        lines: [
          { says: 'Stand in the middle! Not that middle! THAT middle! There. Good morning.' },
          { says: 'On this side is everything. On that side is a road nobody mends, a palace nobody lives in, and the best mushrooms in the land.', when: [{ met: 'lei', days: 2 }] },
          { says: 'You pulled, so you cross for nothing. That is not kindness, that is the rate.', when: [{ did: t('ropewater.haul') }] },
          { says: 'Do you hear that? THAT is a bell! Now I need not shout any more! I thought I should miss it, and I DO!', when: [{ did: t('verdigrisCut.bell') }] },
        ],
      },
      {
        id: 'sui', name: 'Auntie Sui', who: 'She makes the rope.', look: 'townswoman', offers: [t('ropewater.strand')],
        lines: [
          { says: 'Do not step over it. Go round. It has forty people on it every day, and it has never once been stepped over.' },
          { says: 'The vine comes down from High Loosetop. They grow it, I twist it. They will not cross on it, they say that it is too low.', when: [{ met: 'sui', days: 2 }] },
          { says: 'I slept. I got up at midnight to make sure that I was asleep, and I was.', when: [{ did: t('ropewater.strand') }] },
        ],
      },
      {
        id: 'zhai', name: 'Zhai Manfu', who: 'He keeps the inn, and other people’s parcels.', look: 'host', offers: [t('ropewater.parcels')], serves: ['bed', 'restaurant'],
        lines: [
          { says: 'A room on the river or a room on the pig? The river is louder. The pig is more interesting.' },
          { says: 'I forget faces. I never forget a parcel. You came in with a square one, last time, and went out without it.', when: [{ met: 'zhai', days: 2 }] },
          { says: 'All five, at the right doors, and you went past the dog only once. He has asked after you.', when: [{ did: t('ropewater.parcels') }] },
        ],
      },
      {
        id: 'stall', name: 'Gao Ping', who: 'He buys what comes over from the west bank.', look: 'townsman', serves: ['market'],
        lines: [
          { says: 'From the other side? Put it on the scales. I pay what Nineleaf pays, less the walk to Nineleaf.' },
          { says: 'You again, and in the same boots. The west bank must like you. It generally keeps the boots.', when: [{ met: 'stall', days: 3 }] },
        ],
      },
      {
        id: 'pi', name: 'Pi Xiaoyu', who: 'She is nine, and sits on the end of the jetty.', look: 'childGirl', offers: [t('ropewater.across')],
        lines: [
          { says: 'I can hold my breath from this post to that one. I do not mean under water. I just mean that I can.' },
          { says: 'One hundred and forty days. Then I am ten.', when: [{ met: 'pi', days: 2 }] },
          { says: 'I have thought about what you said. When I go over I am going to shut my eyes first, and then decide.', when: [{ did: t('ropewater.across') }] },
        ],
      },
    ],
    things: [
      { id: 'riverShrine', name: 'The river shrine', use: 'Look in', text: [{ says: ['A niche, a cup, and forty knots of rope, one for each year that the ferry has run and lost nobody. The forty-first is lying beside them, half tied. They finish it on the last evening.'] }] },
      {
        id: 'bellPost', name: 'The bell post', use: 'Look at it',
        text: [
          { says: ['A stout post with an iron hook in it, at the top of the landing, and nothing on the hook. Below it someone has hung a saucepan.'] },
          { says: ['A copper bell hangs on it, so new that it is still pink. When the steam comes down they strike it once for every breath, and out on the water the pulling song falls in with it. The saucepan has gone back to the kitchen.'], when: [{ did: t('verdigrisCut.bell') }] },
        ],
      },
    ],
    changed: [{ id: 'bell', when: [{ did: t('verdigrisCut.bell') }] }, { id: 'saucepan', when: [{ did: t('ropewater.haul') }] }],
  },
  {
    id: `${L}:oldHundredPoisonsHut`,
    people: [
      {
        id: 'master', name: 'Old Hundred Poisons', who: 'He lives over the worst of the swamp, by choice.', look: 'oldMan', serves: ['master'], opens: L,
        offers: [t('oldHundredPoisonsHut.nose'), t('oldHundredPoisonsHut.cup')],
        lines: [
          { says: 'Sit there. Not there, that is tomorrow’s. There.' },
          { says: 'You came along the planks. Somebody shows them to people. I have asked the frog, and he says nothing.', when: [{ met: 'master', days: 2 }] },
          { says: 'Everything here wants to kill you. It is not personal. I found that a great comfort, when I was young and had been living in a city.', when: [{ did: t('oldHundredPoisonsHut.nose') }] },
          { says: 'She puts too much ginger in the soup. If you should happen to pass that way. I mean, if she should happen to be throwing any out.', when: [{ did: t('saltFrogFarm.supper') }] },
        ],
      },
    ],
    things: [
      { id: 'cups', name: 'A hundred cups on a shelf', use: 'Read the labels', text: [{ says: ['Each label has a name, a colour, and how long. The names are things like Slow Widow and Last Summer. The times are in hours, in minutes and, for the bottom row, in the past tense.'] }] },
      {
        id: 'frog', name: 'A very healthy frog', use: 'Look at it',
        text: [
          { says: ['It is the size of a cooking pot, and shines like one. It looks back at you with great good will. Beside it on the step is a dish that has held something bright blue.'] },
          { says: ['It knows you, and moves over. There is room on the step for two.'], when: [{ did: t('saltFrogFarm.gotOut') }] },
        ],
      },
      { id: 'step', name: 'The edge of the boards', use: 'Sit down', text: [{ says: ['Under your feet the swamp turns over in its sleep.'] }], seat: 'The air is bad here, and you breathe it carefully, in very small amounts, and find that you have never paid so much attention to breathing.' },
    ],
  },
  {
    id: `${L}:stranglerCourt`,
    people: [],
    things: [
      {
        id: 'queueHall', name: 'The queue hall', use: 'Look at the wall', offers: [t('stranglerCourt.kings')],
        text: [{ says: ['A long room for waiting in. The roof has gone, and the benches with it, but along one wall there are still pictures, and in front of them the floor is worn into a groove by people who shuffled.', 'The monkeys use it for the same purpose. They sit along the wall in a row, and now and then all of them move up by one.'] }],
      },
      {
        id: 'throne', name: 'The throne hall', use: 'Look up', offers: [t('stranglerCourt.seats')],
        text: [
          { says: ['One tree holds up everything that is left. Its roots come down round the throne like fingers round a cup. They have been careful not to break it.'] },
          { says: ['You know now whom the tree belongs to. Its trunk goes up just behind where a small boy’s head would have been.'], when: [{ did: t('stranglerCourt.records') }] },
        ],
        seat: 'You sit among the roots and not on the throne, which would be much less comfortable. Something above you goes on growing, at its usual pace.',
      },
      { id: 'records', name: 'The record room', use: 'Go in', offers: [t('stranglerCourt.records')], hidden: { until: [{ did: t('stranglerCourt.seats') }] }, text: [{ says: ['Shelves to the ceiling, and on the shelves a fine brown dust that was once the opinions of everybody who mattered.'] }] },
      { id: 'washHouse', name: 'The wash house', use: 'Look in', text: [{ says: ['Four basins in a row, for a king and three guests. Beside the last stands a fifth, very low, with a step in front of it. On the rim somebody has scratched a boat.'] }] },
    ],
  },
  {
    id: `${L}:greenEye`,
    people: [
      {
        id: 'angler', name: 'Yan Jing', who: 'He fishes from the ledge at dawn. He is blind.', look: 'fisherman', hours: [4, 10], offers: [t('greenEye.rise')],
        lines: [
          { says: 'Third step from the bottom, there was a leaf. You have brought it down on your shoe. Thank you.' },
          { says: 'It is you. You breathe in before you say good morning, and then you do not say it.', when: [{ met: 'angler', days: 2 }] },
          { says: 'The Aunt has been asking for you. She came up twice, very near, and went off again.', when: [{ did: t('greenEye.rise') }] },
          { says: 'I left the line at home yesterday. I caught as much as I generally do, and nobody got hurt. Do not tell my sister. She has bought a bigger pan.', when: [{ used: 'leviathanCoast:womanWhoFishesWithoutALine.sit' }] },
        ],
        asks: [
          { id: 'where', ask: 'Where does the water go?', says: 'Out at the bottom, and north, inside the hill. I put a red float in once. My sister found it below the nine falls, twelve days after. She said that it looked rested.' },
          { id: 'name', ask: 'Your name means “eye”', says: 'Yes. My mother chose it before we knew. She wanted to change it, and I would not let her. It is the best joke I own.' },
        ],
      },
    ],
    things: [
      { id: 'lip', name: 'The lip of the hole', use: 'Look down', offers: [t('greenEye.down')], text: [{ says: ['Ninety metres across, and the trees stand round it holding on to one another. Far down is something round and green that looks straight back at you, and does not blink first.'] }] },
      { id: 'ledge', name: 'The ledge', use: 'Sit down', offers: [t('greenEye.noon')], text: [{ says: ['Two hollows, side by side. One of them was his father’s.'] }], seat: 'You sit in the hollow that is not his. Water drips from the roots, one drop here and one drop there, and never the same place twice.' },
    ],
  },
  {
    id: `${L}:lastDryBed`,
    people: [
      {
        id: 'rui', name: 'Rui Sanniang', who: 'She keeps the last dry inn, or the first, depending.', look: 'townswoman', serves: ['bed', 'restaurant'], offers: [t('lastDryBed.table')],
        lines: [
          { says: 'From the sand? Then you will want water. From the trees? Then you will want a towel. I can always tell, by the floor.' },
          { says: 'Eight rooms, all dry. Each has a bucket in it, and we do not discuss the bucket.', when: [{ met: 'rui', days: 2 }] },
          { says: 'Sit where you can see the stove. Tell me if anybody very quiet comes in. He owes me for five nights now, and I should rather like to hear what he says next.', when: [{ did: t('lastDryBed.table') }] },
        ],
      },
      {
        id: 'fu', name: 'Fu Tiao', who: 'He is foreman of the porters.', look: 'porter', offers: [t('lastDryBed.yard')],
        lines: [
          { says: 'Two sacks a man, and nobody carries a clock. We carried a clock once.' },
          { says: 'Rain is coming. I have no gift for it. The camels all look at the same cloud.', when: [{ met: 'fu', days: 2 }] },
          { says: 'You lift from the knees. I have been trying to get that into these four for years. Do it again, slowly, and I will call them over.', when: [{ did: t('lastDryBed.yard') }] },
        ],
      },
      {
        id: 'driver', name: 'Sadik', who: 'He drives camels, and has never been under a tree.', look: 'porter', offers: [t('lastDryBed.camel')],
        lines: [
          { says: 'It is true that they drip? All of them? And people simply walk underneath?' },
          { says: 'She eats from nobody else. She has tried it, for politeness, and spat it out.', when: [{ met: 'driver', days: 2 }] },
          { says: 'It is settled now. We do the sand together, she and I, and the trees can come to us if they want anything.', when: [{ did: t('lastDryBed.camel') }] },
          { says: 'I ate the leaf as well. Was one to eat the leaf? Then I have had some tree. I have told them so at home, and nobody there has ever had any.', when: [{ used: `${L}:thornfold.cheese` }, { chose: `${L}:thornfold.cheese`, as: 'fig' }] },
        ],
      },
      {
        id: 'caravan', name: 'The merchant from Ninewells', who: 'He comes with the caravan, and sells from the saddle.', look: 'merchant', serves: ['merchant'], comes: { oneIn: 3 },
        lines: [
          { says: 'Desert goods to the left, jungle goods to the right. In the middle is my lunch, and it is not for sale. Unless you were very much taken with it.' },
          { says: 'Once a week I come out of the sand and see green, and every time I think, what a lot of it. Then I sell something and go home.', when: [{ met: 'caravan', days: 2 }] },
        ],
      },
      {
        id: 'scales', name: 'He Zhong', who: 'She keeps the weighing house.', look: 'stallholder', serves: ['market'],
        lines: [
          { says: 'It weighs what it weighs. If you do not like it, take some of it out, and it will weigh something else.' },
          { says: 'A sack from the sand gains a pound in our air overnight. The merchants know. They always want to sell in the morning.', when: [{ met: 'scales', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'line', name: 'A line across the road', use: 'Look at it', text: [{ says: ['Sand on one side of it, leaf mould on the other. Nobody drew it. A row of small shells lies along it, left by children from both ends of the road, who come here to be in two places.'] }] },
    ],
  },
  {
    id: `${L}:loomTrees`,
    people: [
      {
        id: 'mo', name: 'Mo Qiniang', who: 'She gathers silk while the spiders sleep.', look: 'townswoman', offers: [t('loomTrees.thread')],
        lines: [
          { says: 'Talk as low as you like. It is not the talking. It is the feet.' },
          { says: 'I have a scar here, and one here, and those are from my own scissors. The spiders have never touched me. They have looked.', when: [{ met: 'mo', days: 2 }] },
          { says: 'You go lightly. My husband goes lightly as well, but he hums.', when: [{ did: t('loomTrees.thread') }] },
        ],
        asks: [{ id: 'glass', ask: 'Who buys it?', says: 'Nineleaf, for shirts that do not tear. And eleven monks in the desert, who grind glass and need something to polish it with that has never been in a hurry. They write such nice letters.' }],
      },
      {
        id: 'fan', name: 'Fan Que', who: 'Her husband. He winds, and has opinions.', look: 'townsman', offers: [t('loomTrees.moth')],
        lines: [
          { says: 'One should not interfere. I say so to everybody. Mind your head, there is one just there. No, left. LEFT.' },
          { says: 'The big one has hung her web across our door again. It is good work. We climb out at the back.', when: [{ met: 'fan', days: 2 }] },
          { says: 'I told my wife that I should have done exactly the same, about the moth. She laughed so much that she dropped the reel.', when: [{ did: t('loomTrees.moth') }] },
        ],
      },
    ],
    things: [
      { id: 'webs', name: 'The webbed canopy', use: 'Look up', text: [{ says: ['For three hundred metres the trees are hung with cloth. It lifts and falls all together when the desert breathes in. By day dark shapes go up and down the edges of it, mending, and one can hear them: a sound like somebody drawing a finger along a table.'] }] },
      { id: 'leanTo', name: 'The bench at the lean-to', use: 'Sit down', text: [{ says: ['It stands exactly one pace outside the longest reach anybody has measured. The measuring is marked on the ground, with a date.'] }], seat: 'You sit under the edge of all that patience. Nobody up there has ever finished, and nobody up there seems to mind.' },
    ],
  },
  {
    id: `${L}:leechDoctorsOfTanglehouse`,
    standing: [
      [{ met: 'popo', days: 1 }, { met: 'lian', days: 1 }],
      [{ did: t('leechDoctorsOfTanglehouse.ward') }, { did: t('leechDoctorsOfTanglehouse.leech') }],
      [{ did: t('leechDoctorsOfTanglehouse.dose') }, { met: 'uncle', days: 3 }],
      [{ did: t('hundredDrips.eleven') }, { did: t('leechDoctorsOfTanglehouse.bottle') }, { met: 'popo', days: 6 }],
    ],
    people: [
      {
        id: 'popo', name: 'Ban Popo', who: 'She is the head of the family, and has the keys.', look: 'oldWoman', offers: [t('leechDoctorsOfTanglehouse.dose')], serves: ['doctor'],
        lines: [
          { says: 'Are you ill, or are you visiting? If you are not sure, sit there, and we shall find out.' },
          { says: 'There are twenty-six of us. If one tells you to eat something, eat it. If two tell you, ask which came first.', when: [{ met: 'popo', days: 2 }] },
          { says: 'Those two hunters write to each other now. I have had to ask them to stop sending it by way of us.', when: [{ did: t('leechDoctorsOfTanglehouse.dose') }] },
          { says: 'So you have been in there, and come out. Put out your tongue. Hm. Now go and be fussed over by the young ones. It is good practice for them.', when: [{ did: t('stillWood.breaths') }] },
        ],
      },
      {
        id: 'zhong', name: 'Ban Zhong', who: 'Her son. He has the dispensary.', look: 'townsman', offers: [t('leechDoctorsOfTanglehouse.bottle')],
        lines: [
          { says: 'Everything on the left side cures something. Everything on the right side also cures something, but only once.' },
          { says: 'I write on the label what it is, what it is for, and what it is not for. The third is always the longest.', when: [{ met: 'zhong', days: 2 }] },
          { says: 'When you have used the bottle, bring it back. I do not want it for the glass. I should like to have one that came back.', when: [{ did: t('leechDoctorsOfTanglehouse.bottle') }] },
          { says: 'There it is. Empty. I have put it on the shelf over the door, where I can see it from here.', when: [{ did: t('stillWood.breaths') }] },
        ],
        asks: [{ id: 'bottom', ask: 'Ask why he writes on the bottom', says: 'So you turned it over. Hardly anybody does, in time. ‘Walk. Do not run.’ I put it there because by then they are holding the thing upside down, for the last drop. It is the one label of mine that anybody ever reads to the end.', when: [{ used: `${L}:leechDoctorsOfTanglehouse.bottle` }] }],
      },
      {
        id: 'lian', name: 'Ban Lian', who: 'His daughter. She has the guest ward.', look: 'youthFemale', offers: [t('leechDoctorsOfTanglehouse.ward')],
        lines: [
          { says: 'If you could be ill a little more quietly. That one has only just dropped off.' },
          { says: 'I wanted to be a hunter. Then I saw them all come in, one after the other, on doors.', when: [{ met: 'lian', days: 2 }] },
          { says: 'People come in with nothing at all the matter, because here somebody asks how they slept. I did not know that about people. You saw it straight away.', when: [{ did: t('leechDoctorsOfTanglehouse.ward') }] },
          { says: 'It hangs over the third bed now: ‘It is mostly the sitting.’ Father has read it. He did not say anything. But there are two chairs in here this morning, and I only ever had the one.', when: [{ used: 'soulValley:nettleGlen.notes' }] },
        ],
      },
      {
        id: 'uncle', name: 'Great-uncle Ban', who: 'He is ninety-four, and sits by the leech pools.', look: 'oldMan', offers: [t('leechDoctorsOfTanglehouse.leech')],
        lines: [
          { says: 'Every one of them has a name. I have forgotten the names, but they have not.' },
          { says: 'That is Third Sister on your sleeve. She has taken to you. Do not take it for affection, she is on a diet.', when: [{ met: 'uncle', days: 2 }] },
          { says: 'You sat very well. I have seen sect elders cry.', when: [{ did: t('leechDoctorsOfTanglehouse.leech') }] },
        ],
      },
    ],
    things: [
      { id: 'pools', name: 'The leech pools', use: 'Look in', text: [{ says: ['Two round pools, perfectly clean. Nothing moves. Then you lean over to see better, and everything does, and all of it in your direction.'] }], seat: 'You sit by the pool with your sleeves rolled well down. It is very restful to be wanted so quietly.' },
      { id: 'ancestors', name: 'The ancestor hall', use: 'Look in', text: [{ says: ['Eleven generations of tablets. Under each name it says what they died of, and under that, in another hand, what ought to have been done.', 'The latest reads: “Age. Nothing. We did ask.”'] }] },
    ],
  },
  {
    id: `${L}:greenEar`,
    people: [],
    things: [
      { id: 'falls', name: 'Nine falls in a row', use: 'Look at them', offers: [t('greenEar.behind')], text: [{ says: ['Nine falls drop to the river side by side. Eight of them sound like water. The ninth sounds like water with a room behind it.', 'On the steaming days, when no rain has come, it is the ninth that wears thin first.'] }] },
      {
        id: 'mat', name: 'The mat by the lamp', use: 'Sit down', hidden: { until: [{ did: t('greenEar.behind') }] },
        text: [{ says: ['It is worn through in one place, the size of one man, and he patched it with great care. Then he wore through the patch.'] }], seat: 'You sit where he did. The fall goes past the door like a street, and nobody on it is coming here.',
      },
      { id: 'jarShelf', name: 'The shelf of jars', use: 'Read his notes', hidden: { until: [{ did: t('greenEar.behind') }] }, offers: [t('greenEar.notes')], text: [{ says: ['Fifty-nine jars, washed, with their lids beside them. Each lid has one word on it. The words are things like Hasty, and Sulks, and Nearly.'] }] },
      {
        id: 'innerDoor', name: 'The inner room', use: 'Go in', hidden: { until: [{ did: t('greenEar.notes') }], hint: 'A door, sealed from the other side with a neat strip of wax.' }, offers: [t('greenEar.lastJar')],
        text: [
          { says: ['He is sitting up quite straight. There is nothing terrible about it. He looks like a man who has been told that it will not be long now.'] },
          { says: ['His hands are still held as they were, round the shape of a jar. You have put a cup of water between them. It seemed worse to leave them with nothing.'], when: [{ chose: t('greenEar.lastJar'), as: 'feed' }] },
          { says: ['The two of them sit there. The humming has stopped, or else it has become too slow for you.'], when: [{ chose: t('greenEar.lastJar'), as: 'rest' }] },
        ],
      },
    ],
    changed: [{ id: 'jarTaken', when: [{ chose: t('greenEar.lastJar'), as: 'feed' }] }],
  },
  {
    id: `${L}:verdigrisCut`,
    people: [
      {
        id: 'dun', name: 'Dun Yishi', who: 'He has worked the cut since he could stand up in it.', look: 'porter', offers: [t('verdigrisCut.seam')],
        lines: [
          { says: 'Do not lean on that. Do not lean on that either. You can lean on me.' },
          { says: 'There are six families up here, and one furnace. We have had one quarrel in thirty years. It was about whose turn it was to say sorry.', when: [{ met: 'dun', days: 2 }] },
          { says: 'You have the eye for it. It is nothing to be proud of, my wife says. I am passing that on.', when: [{ did: t('verdigrisCut.seam') }] },
        ],
      },
      {
        id: 'yan', name: 'Lao Yan', who: 'She has the furnace.', look: 'townswoman', offers: [t('verdigrisCut.fire'), t('verdigrisCut.bell')],
        lines: [
          { says: 'Stand on the other side, you are in front of the noise.' },
          { says: 'An hour of your arms for an hour of my fire. We have never used money for it. Somebody would have to be the one to count it.', when: [{ met: 'yan', days: 2 }] },
          { says: 'I have told my daughter about my eyes. She said, ‘Mother, we have known for three years, why do you think that somebody always comes by to tell you what it looks like?’', when: [{ did: t('verdigrisCut.fire') }] },
          { says: 'When the air stands right I can hear it from here. I tell the others that I cannot, or they would stop work to listen, and never start again.', when: [{ did: t('verdigrisCut.bell') }] },
        ],
      },
      {
        id: 'kid', name: 'Dun Xiaolü', who: 'His youngest. Her hair is green.', look: 'childGirl',
        lines: [
          { says: 'It does not wash out. Mother says that that is how she tells us from other people’s.' },
          { says: 'If you sleep here for a week your ears go first.', when: [{ met: 'kid', days: 2 }] },
          { says: 'I shouted into the bell before they took it. So now I am in it.', when: [{ did: t('verdigrisCut.bell') }] },
        ],
      },
    ],
    things: [
      {
        id: 'mistakes', name: 'A wall of green stones', use: 'Look at it',
        text: [
          { says: ['It runs all along the path, waist high, and every stone in it was once held up by somebody who shouted “Copper!” Some have a name scratched on them. The Lord of Myriad Beast Mountain is there, twice.'] },
          { says: ['You find yours without looking for it. It has been put in rather a good place, near the top, where it can see the river.'], when: [{ met: 'dun', days: 3 }] },
        ],
      },
      { id: 'crusher', name: 'The crusher', use: 'Look at it', text: [{ says: ['Two round stones, a beam and an ox. The ox starts when he hears the baskets, and stops when he hears the soup. It has never been found necessary to say anything to him.'] }] },
    ],
  },
  {
    id: `${L}:templeOfTheKindSerpent`,
    people: [
      {
        id: 'abbot', name: 'Abbot Hui’an', who: 'He is the oldest of the nine monks, by a week.', look: 'monk', offers: [t('templeOfTheKindSerpent.sisters'), t('templeOfTheKindSerpent.night')], serves: ['feast'],
        lines: [
          { says: 'You have come up all the stairs. Then say nothing yet. Nobody can, at the top.' },
          { says: 'She has never done anything, you know. She is only kind. People come from three lands to be near it.', when: [{ met: 'abbot', days: 2 }] },
          { says: 'I heard you not speaking, the other night. There are several ways of doing it. Yours was friendly.', when: [{ did: t('templeOfTheKindSerpent.night') }] },
        ],
        asks: [{ id: 'idol', ask: 'Who made the other statue, in the trees?', says: 'The same hand as ours. He made this one first and liked it. Then he went and looked at it for a year, and began to wonder what it had cost, and who had paid.' }],
      },
      {
        id: 'guo', name: 'Little Guo', who: 'The youngest monk. He has a cold.', look: 'monk', offers: [t('templeOfTheKindSerpent.bowl')],
        lines: [
          { says: 'I ab quite well. It is odly by dose.' },
          { says: 'A hundred ad eight steps. I sdeezed od the hudredth. The bilk weddt everywhere.', when: [{ met: 'guo', days: 2 }] },
          { says: 'It has gone. My nose, I mean, it works. I have asked if you may go on taking the bowl sometimes, though. The cat likes you. I never said that there was a cat.', when: [{ did: t('templeOfTheKindSerpent.bowl') }, { met: 'guo', days: 4 }] },
        ],
      },
      {
        id: 'pilgrim', name: 'Yu Bobo', who: 'A pilgrim from Saltvine. He came by boat, eleven years ago.', look: 'oldMan',
        lines: [
          { says: 'I am only staying until the tide turns.' },
          { says: 'I do the beds in the physic garden, while I am waiting. Somebody should.', when: [{ met: 'pilgrim', days: 2 }] },
          { says: 'It turned this morning, a very good tide. I noticed that the beans wanted tying up.', when: [{ met: 'pilgrim', days: 4 }] },
        ],
      },
    ],
    things: [
      { id: 'stair', name: 'The serpent stair', use: 'Look at it', text: [{ says: ['A hundred and eight steps in three loops, each cut like a scale, so that from the sea the whole headland seems to be something asleep. On the lowest a boatman has carved: “Eighty-nine.” He must have stopped there.'] }] },
      { id: 'bell', name: 'The boat bell', use: 'Read the rope', text: [{ says: ['A tag on the rope says: “Once for a boat. Twice for a boat in trouble. If you ring it because you want to, ring it softly, and we shall pretend to look.”'] }] },
      { id: 'headland', name: 'The end of the headland', use: 'Sit down', text: [{ says: ['Brown water on one side of the rocks, blue on the other, and a line between them that is never quite where it was.'] }], seat: 'The river arrives and the sea takes it in, and neither of them makes anything of it.' },
    ],
  },
  {
    id: `${L}:stillWood`,
    people: [],
    things: [
      {
        id: 'post', name: 'The last warning post', use: 'Read it', offers: [t('stillWood.breaths')],
        text: [
          { says: ['There are eight posts round the wood. The first seven say, in seven hands, that you should turn back. This one says 40, and under that, 31.', 'You listen. There is no fly, no frog and no leaf. You had not known how much of silence is usually insects.', 'At Tanglehouse, on the eastern ridge, they make a brown bottle for people who will not listen.'] },
          { says: ['40. 31. There is room below for another, and a sharp stone lying ready. You weigh it in your hand and put it down again. You counted. That will do.'], when: [{ did: t('stillWood.breaths') }] },
          { says: ['There are eight posts round the wood. The first seven say, in seven hands, that you should turn back. This one says 40, and under that, 31. At Tanglehouse, on the eastern ridge, they make a brown bottle for people who will not listen.', 'Under the numbers is a red cord, tied low. That one is not a warning. It is for whoever comes out.'], when: [{ used: 'southernWilds:cordsEnd.cord' }] },
        ],
      },
      {
        id: 'camp', name: 'A camp at the edge', use: 'Look at it', offers: [t('stillWood.camp')],
        text: [
          { says: ['A tent, a pair of boots, and a fire that is waiting for somebody to come back. It is on this side of the posts. They were being careful.'] },
          { says: ['A ring of black stones, and ash as fine as flour. Nothing here will ever blow it away.'], when: [{ chose: t('stillWood.camp'), as: 'light' }] },
        ],
      },
      { id: 'tree', name: 'The tree in flower', use: 'Look at it', hidden: { until: [{ did: t('stillWood.breaths') }] }, offers: [t('stillWood.fallen')], text: [{ says: ['Every petal is open, and there is nobody to be open for. Two stones lie side by side between the roots, the size of two people sitting. You cannot tell whether they were always stones.'] }], seat: 'You have only a few breaths here, and so you take them one at a time.' },
    ],
    changed: [{ id: 'campAsh', when: [{ chose: t('stillWood.camp'), as: 'light' }] }],
  },
  {
    id: `${L}:highLoosetop`,
    standing: [
      [{ met: 'luo', days: 1 }, { met: 'teacher', days: 1 }],
      [{ did: t('highLoosetop.bridges') }, { met: 'cao', days: 2 }],
      [{ did: t('highLoosetop.honey') }, { did: t('highLoosetop.rope') }],
      [{ met: 'oldest', days: 5 }, { met: 'boy', days: 4 }],
    ],
    people: [
      {
        id: 'luo', name: 'Luo Sheng', who: 'He works the basket.', look: 'porter', offers: [t('highLoosetop.bridges')],
        lines: [
          { says: 'Get in, sit down, and do not help. The last one who helped is why it is a new basket.' },
          { says: 'I have pulled up a cow in this. She had an open mind about it until about there.', when: [{ met: 'luo', days: 2 }] },
          { says: 'I hardly feel you on the rope now. You have stopped holding your breath on the way up. It adds weight, holding one’s breath. I cannot prove it.', when: [{ did: t('highLoosetop.bridges') }] },
        ],
      },
      {
        id: 'teacher', name: 'Teacher Wen', who: 'He has eleven pupils and one very round blackboard.', look: 'scholar',
        lines: [
          { says: 'Please do not tell them about stairs. We have only just finished with stairs.' },
          { says: 'We did arithmetic with mangoes today, by dropping them. They understand taking away extremely well.', when: [{ met: 'teacher', days: 2 }] },
          { says: 'They discussed it for three evenings, what you said about the ground. We have a play now. You are in it. You are played by the smallest one, on somebody’s shoulders.', when: [{ did: t('highLoosetop.rope') }] },
        ],
      },
      {
        id: 'cao', name: 'Cao Mifeng', who: 'She climbs for the honey.', look: 'townswoman', offers: [t('highLoosetop.honey')],
        lines: [
          { says: 'Do I get stung? Of course I get stung. I take their honey. I should think less of them if they did not.' },
          { says: 'We send the rope down to Ropewater and the honey nowhere. We have never had any left over to send.', when: [{ met: 'cao', days: 2 }] },
          { says: 'The one that rode down with you has told the others. They have been calling you something. It is quite a short word.', when: [{ did: t('highLoosetop.honey') }] },
        ],
      },
      {
        id: 'oldest', name: 'Grandfather Ge', who: 'He has never been down.', look: 'oldMan', offers: [t('highLoosetop.rope')],
        lines: [
          { says: 'I am seventy-eight, and I have never been down. I have been meaning to since the spring that I was thirty. I should not like to rush it.' },
          { says: 'What does one do with one’s feet, on a thing that does not answer?', when: [{ met: 'oldest', days: 2 }] },
          { says: 'She threw us a rope, my grandmother said, the woman with the garden. All the way from her tree to this one, in the dark. That was the first bridge. We have mended it so often that there is none of it left, and it is still that one.', when: [{ did: t('highLoosetop.rope') }] },
        ],
        asks: [{ id: 'leaves', ask: 'Ask about the four leaves', says: 'I am still on the third. He goes and stands by the door, and does not open it. So I went and stood by the basket. It was very good. I stood there for some time. I may do it again next year.', when: [{ used: `${L}:greenEar.lastJar` }, { chose: `${L}:greenEar.lastJar`, as: 'rest' }] }],
      },
      {
        id: 'boy', name: 'Ge Doudou', who: 'He is seven, and has seen the ground.', look: 'childBoy',
        lines: [
          { says: 'I dropped a shoe. It is still going, I think.' },
          { says: 'Do you live down there all the time? Even at night?', when: [{ met: 'boy', days: 2 }] },
          { says: 'I found my shoe! Luo Sheng brought it up. A mouse is living in it. I am not allowed to wear it, and I do not want to, it is hers.', when: [{ met: 'boy', days: 3 }] },
        ],
      },
    ],
    things: [
      { id: 'basket', name: 'The basket', use: 'Look at it', text: [{ says: ['Room for four, or for two and a pig. A bell hangs beside it, with a sign: “Ring, and wait. If nobody comes it is raining and we are having soup. Ring again.”'] }] },
      { id: 'deckEdge', name: 'The edge of the deck', use: 'Sit down', text: [{ says: ['Seventy metres of nothing, with parrots in it.'] }], seat: 'The whole tree leans a little, and then leans back. After a time you stop sitting on it and are only part of what is swaying.' },
    ],
  },
  {
    id: `${L}:saltFrogFarm`,
    people: [
      {
        id: 'xian', name: 'Widow Xian', who: 'The farm is hers, and the frogs, and the last word.', look: 'townswoman', offers: [t('saltFrogFarm.gotOut'), t('saltFrogFarm.supper')],
        lines: [
          { says: 'Frog salt. You wash the frog, the frog is cross, and what it sweats when it is cross goes in the soup. A pinch. We are not barbarians.' },
          { says: 'There is nothing behind the last house. Swamp. Nobody has ever lived there, and I would not know what he likes to eat.', when: [{ met: 'xian', days: 2 }] },
          { says: 'You saw nobody, I suppose, when you were looking for that frog. No. Good. Was he wearing his scarf?', when: [{ did: t('saltFrogFarm.gotOut') }] },
          { says: 'Too much GINGER? He said that? He never said that. Who? I do not know whom you mean.', when: [{ did: t('saltFrogFarm.supper') }] },
        ],
      },
      {
        id: 'elder', name: 'Xian Da', who: 'Her elder son. He has had one hat all his life.', look: 'youthMale',
        lines: [
          { says: 'I do the lids. The stones get heavier every year. So do the frogs.' },
          { says: 'Mother talks to somebody out there in the evening. I say good night to him through the wall. He says good night. We leave it at that.', when: [{ met: 'elder', days: 3 }] },
        ],
      },
      {
        id: 'younger', name: 'Xian Er', who: 'Her younger son. He minds the pans.', look: 'youthMale', offers: [t('saltFrogFarm.boil')],
        lines: [
          { says: 'Have you seen snow? Really? Is it salty?' },
          { says: 'I asked a man from Frostpeak what it was like. He thought about it, and said, ‘In the way.’', when: [{ met: 'younger', days: 2 }] },
          { says: 'You shouted at exactly the right moment. So you do know what it looks like. You need not tell me. I only wanted to be sure that somebody does.', when: [{ did: t('saltFrogFarm.boil') }] },
        ],
      },
    ],
    things: [
      { id: 'ponds', name: 'Twelve frog ponds', use: 'Look in', text: [{ says: ['In eleven of them something heavy moves over to the far side. In the twelfth something comes towards you and puts its chin on the edge.'] }] },
      { id: 'doorpost', name: 'The doorpost', use: 'Look at the notches', text: [{ says: ['On one side are the heights of two boys, year by year. On the other is a great number of short notches, close together, under a drawing of a frog with its tongue out.'] }] },
    ],
  },
  {
    id: `${L}:hundredDrips`,
    people: [
      {
        id: 'keeper', name: 'Xiang Bu', who: 'He keeps the shelf for Myriad Beast Mountain.', look: 'oldMan', offers: [t('hundredDrips.closer'), t('hundredDrips.sit'), t('hundredDrips.eleven')],
        lines: [
          { says: 'It does not make you strong. It asks your skin a question, a hundred times over, and your skin gets tired of saying no.' },
          { says: 'I sat in the first seat once. I was twenty. I remember thinking that it was not so bad, and then I remember a different month.', when: [{ met: 'keeper', days: 2 }] },
          { says: 'Your pebble is that one, with the white line. I chose it so that I should find it again. Some of them all look alike.', when: [{ did: t('hundredDrips.closer') }] },
          { says: 'She is well. She sits in seat ninety, and tells the new ones to go slowly. They do not believe her. But they have heard it once.', when: [{ did: t('hundredDrips.eleven') }] },
        ],
      },
      {
        id: 'shi', name: 'Shi Laohu', who: 'A disciple of the Mountain, in seat sixty-two.', look: 'discipleMale',
        lines: [
          { says: 'I would shake hands, but this arm is not speaking to me today.' },
          { says: 'Shan Hu says that if we cannot bear a drop we shall never bear a python. I have met the python. She was much nicer about it.', when: [{ met: 'shi', days: 2 }] },
          { says: 'Sixty-one! It took me eleven weeks. I looked round to tell somebody, and it was you.', when: [{ met: 'shi', days: 4 }] },
        ],
      },
    ],
    things: [
      { id: 'seats', name: 'The row of seats', use: 'Look along it', text: [{ says: ['A hundred stones under a long lip of rock, all hollowed in the middle, the far ones deeply. Towards the near end they are less and less worn, and the first of all is as square as the day it was cut.'] }], seat: 'You sit in one of the very farthest, where it is only damp.' },
      { id: 'pebbles', name: 'The wall of pebbles', use: 'Look at them', text: [{ says: ['One pebble for each person, on a groove in the rock with a hundred marks. They move along it to the left. Quite a few stopped at forty, close together. That is where one meets people, says the keeper.'] }] },
    ],
  },
  {
    id: `${L}:tombWithItsDoorOutside`,
    people: [],
    things: [
      {
        id: 'paintedDoor', name: 'A painted door', use: 'Knock', offers: [t('tombWithItsDoorOutside.gate')],
        text: [
          { says: ['It is a very good painting of a door, with a painted ring to hold and a painted crack of light underneath. Many people have tried it with crowbars. You can see how surprised they were.'] },
          { says: ['You know that it is paint. You knock all the same, for his sake. It is what he had it made for.'], when: [{ did: t('tombWithItsDoorOutside.gate') }] },
        ],
      },
      { id: 'guards', name: 'Three stone guards', use: 'Look at them', hidden: { until: [{ did: t('tombWithItsDoorOutside.gate') }] }, text: [{ says: ['They stand in three small rooms, each with its back to the wall and one hand out. They are not holding anything up, or keeping anybody back. You see it only at the third: they are showing you the way.'] }] },
      {
        id: 'garden', name: 'The garden in the last room', use: 'Go in', hidden: { until: [{ did: t('tombWithItsDoorOutside.gate') }] }, offers: [t('tombWithItsDoorOutside.garden')],
        text: [
          { says: ['An hour of light a day, and he has laid it out so that nothing shades anything. The beans have been climbing the same three poles for eight hundred years, and dropping their own seed at the foot.'] },
          { says: ['Something has been set out on the lid of the coffin since you were here: one onion, clean, with the top cut off. The stone guards are looking straight ahead.'], when: [{ did: t('tombWithItsDoorOutside.garden') }] },
        ],
        seat: 'It smells of earth that somebody has been good to. Whatever is in the ground here is in no hurry to come out of it, except for the beans.',
      },
    ],
  },
  {
    id: `${L}:mothMarket`,
    people: [
      {
        id: 'tally', name: 'The voice at the tally tree', who: 'You have never seen who it is.', look: 'merchant', comes: { oneIn: 3 }, hours: [20, 4], offers: [t('mothMarket.jars')],
        lines: [
          { says: 'Welcome. Do not strike a light. If something takes your hand, it is either a customer or for sale.' },
          { says: 'Every bargain is a notch in the bark. Run your thumb along it. That deep one was a wedding.', when: [{ met: 'tally', days: 2 }] },
          { says: 'You listen before you answer. That will cost you a good deal of fun here, and save you some fingers.', when: [{ did: t('mothMarket.jars') }] },
        ],
        asks: [{ id: 'liars', ask: 'How does one know who is lying?', says: 'Everybody praises what they sell. Listen for the one who tells you what is wrong with it. Then buy from somebody else, for that one is very, very good.' }],
      },
      {
        id: 'bag', name: 'The seller with the bag', who: 'Somebody large, who smells of cloves.', look: 'townsman', comes: { oneIn: 3, with: 'tally' }, hours: [20, 4], offers: [t('mothMarket.bag')], serves: ['market'],
        lines: [
          { says: 'Put your hand in. Slower. It has only just gone off.' },
          { says: 'Your hand has been here before. It has a burn on the thumb. No? Then somebody has been here with your hand.', when: [{ met: 'bag', days: 2 }] },
          { says: 'I had ten eggs this morning, and I have eleven now. That is either very good or very bad. Would you like one?', when: [{ did: t('mothMarket.bag') }] },
        ],
      },
      {
        id: 'mothwife', name: 'The one with the cage', who: 'She breeds the white moths, and talks to them.', look: 'townswoman', comes: { oneIn: 3, with: 'tally' }, hours: [20, 4],
        lines: [
          { says: 'They are not lamps. They only know where I am. If you follow one, you arrive.' },
          { says: 'I send out nine and I get back nine. If one is late, it has met somebody who was lost.', when: [{ met: 'mothwife', days: 2 }] },
          { says: 'One of mine came home with a thread of spider silk round its foot, and told me about you. It dances it. You have a very odd walk, in moth.', when: [{ chose: t('loomTrees.moth'), as: 'free' }] },
          { says: 'I send out nine and I get back nine, and lately all nine of them are late. They go round by the ninth shelf. It seems that somebody there leaves a window open. I blame you.', when: [{ used: `${L}:ninthJarHouse.partner` }, { chose: `${L}:ninthJarHouse.partner`, as: 'moth' }] },
        ],
      },
    ],
    things: [
      { id: 'cloths', name: 'Dark cloth between the trees', use: 'Look at it', offers: [t('mothMarket.follow')], text: [{ says: ['By day there is only a quantity of black cloth, tied up between the trunks to dry, and one tree with its bark full of notches. A child would say that somebody was hiding here. A grown person says that it is washing.'] }] },
    ],
  },
  {
    id: `${L}:walkingMedicineCart`,
    people: [
      {
        id: 'pedlar', name: 'The pedlar', who: 'She does not speak. Her cart has two hundred drawers.', look: 'townswoman', hours: [6, 19], serves: ['trade'], goods: ['spirit_grass', 'dew_lotus', 'bloodvine', 'jade_ginseng', 'minor_healing_pill', 'calm_qi_pill'], offers: [t('walkingMedicineCart.drawer'), t('walkingMedicineCart.swap')],
        lines: [
          { says: 'She looks at your boots, your hands and the colour of your eyes, in that order, and lays two fingers on a drawer. Then she takes them away again. “You are quite well,” says the boy. He sounds a little let down.' },
          { says: 'She moves the good stool from the back of the cart to the front, and dusts it. “She says that she has not been expecting you,” says the boy.', when: [{ met: 'pedlar', days: 2 }] },
          { says: 'She opens an empty drawer, points to it, and then to you. “That one is yours,” says the boy. “I have been asking for one since I was four.”', when: [{ did: t('walkingMedicineCart.walk') }] },
        ],
      },
      {
        id: 'grandson', name: 'Xiao Shuo', who: 'Her grandson. He speaks for both of them.', look: 'youthMale', hours: [6, 19], offers: [t('walkingMedicineCart.walk')],
        lines: [
          { says: 'She says good morning. She says that you have come a long way. She says that it is none of her business. She says a great deal, once you know how to look.' },
          { says: 'We do Saltvine, then the temple, then Ropewater, then Saltvine. If you miss us, stand still. We come round.', when: [{ met: 'grandson', days: 2 }] },
          { says: 'I asked her last night whether I always get it right. She laughed so hard that nine drawers came open.', when: [{ did: t('walkingMedicineCart.walk') }] },
        ],
      },
    ],
    things: [
      { id: 'drawers', name: 'Two hundred drawers', use: 'Look at them', text: [{ says: ['No labels. But the handles are worn differently, and if you stand back there is a picture in it: the ones for coughs shine, and the ones for grief are higher up, where one has to be lifted.'] }] },
    ],
  },
  {
    id: `${L}:glowingRain`,
    people: [],
    things: [
      {
        id: 'giants', name: 'The fallen giants', use: 'Sit on one', offers: [t('glowingRain.sit')],
        text: [
          { says: ['Some hundreds of great trees, all blown down on one night, all lying with their heads to the west. They are covered from end to end in little grey caps, dry as biscuit. You break one. There is nothing in it.'] },
          { says: ['Little grey caps, dry as biscuit. You know better now, and you step over them.'], when: [{ did: t('glowingRain.sit') }] },
        ],
        seat: 'The wood under you has been dead for a hundred years, and has never had so many tenants.',
      },
      { id: 'firstCap', name: 'One cap by itself', use: 'Look at it', offers: [t('glowingRain.first')], hidden: { until: [{ did: t('glowingRain.sit') }] }, text: [{ says: ['It stands a little apart from the others on the end of a root, no bigger than a button. All of that begins here. It does not look as if it knew.'] }] },
    ],
  },
];
