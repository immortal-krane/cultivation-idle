// The new places of the Valley of Wailing Souls: who is there, what they say, and what can be walked up to. The owner said yes to them on 25 December 2026 (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). What is done there is tasks/lands/soulValley.ts.
//
// There is no rain in this valley and no weather, and nobody here knows, guesses or hints who came on the night the old sect died.
import type { Spot } from '../types';

const L = 'soulValley';

export const SOUL_VALLEY_SPOTS: Spot[] = [
  {
    id: `${L}:lanternVixenWood`,
    people: [{
      id: 'vixen', name: 'Madam Xun', who: 'She keeps a tea table in the wood. Her shadow has a tail, and she knows that you have seen it.', look: 'townswoman', hours: [17, 5],
      lines: [
        { says: '“There is nobody at home,” says a woman’s voice out of an empty clearing. “Nobody is also not dressed yet.”' },
        { says: 'Sit on that side. The other cushion is asleep.', when: [{ did: `${L}:lanternVixenWood.bowl` }] },
        { says: 'You guessed, and you were nice about it. Most people point.', when: [{ did: `${L}:lanternVixenWood.guests` }] },
        { says: 'I had a husband once who was real all day long, for twenty-two years. It is not as restful as you would think.', when: [{ did: `${L}:lanternVixenWood.guests` }, { met: 'vixen', days: 4 }] },
        { says: 'I have sent her a lantern, a small one. She will not say thank you. She will be asleep, very hard.', when: [{ used: 'mirageSands:courtOfSmallFoxes.word' }] },
      ],
      asks: [
        { id: 'hunters', ask: 'Do you mind hunters?', says: 'I ask them to leave the sword on the root by the path, that is all. The ones who will not were not coming for tea.' },
        { id: 'hidden', ask: 'What else is hidden in this valley?', says: 'Between the river and the hills of Azure there is one low place that is not sad. I shall not tell you where the way in is. I shall tell you to be there in the morning, and to follow a bird.', when: [{ did: `${L}:lanternVixenWood.guests` }] },
      ],
      offers: [`${L}:lanternVixenWood.guests`],
    }],
    things: [
      {
        id: 'shrine', name: 'The shrine of a hundred lanterns', use: 'Look at it', offers: [`${L}:lanternVixenWood.follow`, `${L}:lanternVixenWood.bowl`],
        text: [
          { says: ['Paper lanterns, about a hundred of them, and in the middle something the size of a hen house, with a tiled roof. All the lanterns have been hung by somebody who could not reach very high.'] },
          { says: ['Beside the small bowl on the step stands a big one, with the mark of the House of Dou on its rim. It is empty. It has been stood on its edge to dry.'], when: [{ did: `${L}:houseOfDou.firstBowl` }] },
          { says: ['Paper lanterns, about a hundred of them, and one more. The new one is plain, and has no fox on it. It is the first to be lit in the evening. In the grass under it there are a great many small prints, close together, where they have sat and looked up.'], when: [{ used: 'ghostlightFens:paperProcession.walk' }, { chose: 'ghostlightFens:paperProcession.walk', as: 'bow' }] },
        ],
      },
      { id: 'burrow', name: 'Five doors under a root', use: 'Look closer', text: [{ says: ['Five round doors, and a smell of fox and jasmine. Outside the smallest stands one good shoe. It has been polished with great care, on the inside.'] }] },
      { id: 'cushion', name: 'The cushion that is awake', use: 'Sit at the tea table', text: [{ says: ['It is a green cushion, and it moves over for you.'] }], hidden: { until: [{ did: `${L}:lanternVixenWood.bowl` }] }, seat: 'The tea goes cold while you look at it, and is hot again when you look away.' },
    ],
    changed: [{ id: 'duskHouse', when: [{ did: `${L}:lanternVixenWood.bowl` }] }],
  },
  {
    id: `${L}:hallOfSmallNames`,
    people: [{
      id: 'ning', name: 'Ning Shoucheng', who: 'He keeps the hall. He was once first in his year.', look: 'oldMan', offers: [`${L}:hallOfSmallNames.wash`, `${L}:hallOfSmallNames.home`],
      lines: [
        { says: 'There is another hall, for the ones who rose. It is bigger, and it is dusted by a committee. This is for everybody else.' },
        { says: 'There were two hundred and six of us in my year. If you have time, I can introduce you to most of them.', when: [{ met: 'ning', days: 2 }] },
        { says: 'You can see where he stood. The shelf is paler there. I have not put anybody else in it.', when: [{ did: `${L}:hallOfSmallNames.home` }] },
        { says: 'So that is what is on the backs. Thirty years, and I have only ever dusted the fronts. Do the part with the twins again.', when: [{ did: `${L}:hallOfSmallNames.backs` }] },
      ],
      asks: [{ id: 'first', ask: 'What happens to somebody who is first?', says: 'The next examination. After that I was somebody who had been first, which is a different thing, and there is no board for it. They offered me a post with a view. I asked whether this one was free.' }],
    }],
    things: [
      {
        id: 'shelves', name: 'The shelves of names', use: 'Look along the rows', offers: [`${L}:hallOfSmallNames.letters`, `${L}:hallOfSmallNames.backs`],
        text: [
          { says: ['About two hundred narrow boards, each with a name and a line or two. None of them says “failed”. The keeper has seen to that. A few say “left early”.'] },
          { says: ['You know some of them now. It takes you longer to walk past than it did.'], when: [{ did: `${L}:hallOfSmallNames.wash` }] },
          { says: ['About two hundred narrow boards. In front of those who left early there is a small round mark on the shelf, where something was burnt.', 'Somebody has asked the keeper whether it should not be polished out. “No,” he said. “They were never given anything.” He dusts round it.'], when: [{ used: `${L}:moonOrchidCourt.bed` }, { chose: `${L}:moonOrchidCourt.bed`, as: 'cut' }] },
        ],
      },
      { id: 'bench', name: 'A bench facing the wrong way', use: 'Sit among the names', text: [{ says: ['It faces the boards and not the door. One end of it is worn.'] }], seat: 'Two hundred people who did not manage it either. It is easier to breathe in here than in most halls.' },
    ],
  },
  {
    id: `${L}:fieldOfStoppedArrows`,
    people: [{
      id: 'archer', name: 'The last archer', who: 'He is still aiming. You can see the grass through him.', look: 'guard', offers: [`${L}:fieldOfStoppedArrows.bow`],
      lines: [
        { says: '“Not there,” he says out of the corner of his mouth. “Not there either. Behind me. Thank you.”' },
        { says: '“You went and looked,” he says. “I have been wanting to ask somebody to.”', when: [{ did: `${L}:fieldOfStoppedArrows.point` }] },
        { says: '“I keep feeling that I have left something undone,” he says. “It turns out to be my shoulder. It had been up here all that time.”', when: [{ did: `${L}:fieldOfStoppedArrows.bow` }] },
      ],
      asks: [{ id: 'whose', ask: 'Whose arrows are these?', says: 'He looks down at himself for a badge, or a colour. There is none. “I had hoped that you would know,” he says.' }, { id: 'trees', ask: 'Tell him about the trees again', says: 'He listens, and through him you can see the grass moving. “And there is somebody who prunes them?” he says. He asks that every time. You say that it is an old archer, with a ladder. “Good,” he says. “That is good. I should have liked that.”', when: [{ used: 'redDust:arrowOrchard.volley' }] }],
    }],
    things: [
      { id: 'arrows', name: 'Arrows, standing on the air', use: 'Look along them', offers: [`${L}:fieldOfStoppedArrows.point`], text: [{ says: ['Hundreds of them, over two hundred metres of good grass, and not one has reached the ground. A bird has nested on three that are close together.'] }, { says: ['They are where they were. But they used to be on their way somewhere, and now they are just out here.'], when: [{ did: `${L}:fieldOfStoppedArrows.bow` }] }] },
      { id: 'buckets', name: 'A carrying pole and two buckets', use: 'Look at them', text: [{ says: ['They are full to the brim. The water is fresh. There is no well for a long way, and it does not rain here.'] }], hidden: { until: [{ did: `${L}:fieldOfStoppedArrows.point` }] }, seat: 'Every arrow in the field points at you. In the nest on the nearest three, the bird is turning her eggs.' },
    ],
  },
  {
    id: `${L}:homesteadThatStayed`,
    standing: [
      [{ met: 'qu', days: 1 }, { met: 'shulan', days: 1 }],
      [{ did: `${L}:homesteadThatStayed.goats` }, { met: 'qu', days: 3 }],
      [{ did: `${L}:homesteadThatStayed.field` }],
      [{ did: `${L}:homesteadThatStayed.bowl` }, { did: `${L}:homesteadThatStayed.song` }],
    ],
    people: [
      {
        id: 'qu', name: 'Grandfather Qu', who: 'He did not leave when the others did.', look: 'oldMan', offers: [`${L}:homesteadThatStayed.field`, `${L}:homesteadThatStayed.song`],
        lines: [
          { says: 'They all went in one week. I had beans in. You cannot go away from beans.' },
          { says: 'It is a good, quiet place. You can hear somebody coming for an hour before they do. I listen for it.', when: [{ standing: 1 }] },
          { says: 'I went round my hill three times this morning. I have never had a hill before.', when: [{ did: `${L}:homesteadThatStayed.field` }] },
          { says: 'Shulan has told you, then. Well. If you ever meet a thin man, with a coat, you know where we are.', when: [{ did: `${L}:homesteadThatStayed.bowl` }] },
        ],
        asks: [{ id: 'ready', ask: 'Ask about the ground he keeps ready', says: 'It is the strip by the gate. I dig it over every spring, and I put nothing in. Shulan thinks that I forget. It is for whatever comes back. If that seed of yours should ever want to get out, there is room there for two.', when: [{ used: 'southernWilds:honeyglassBank.seed' }, { chose: 'southernWilds:honeyglassBank.seed', as: 'whole' }] }],
      },
      {
        id: 'shulan', name: 'Qu Shulan', who: 'His daughter. She sells in Plumbank, and tells him what a street is like.', look: 'youthFemale', offers: [`${L}:homesteadThatStayed.goats`, `${L}:homesteadThatStayed.bowl`],
        lines: [
          { says: 'He says that we stayed for the beans. We stayed because he had told everybody that he would.' },
          { says: 'Keep away from the tents under the plateau. You will know them. They will take off their hats to you.', when: [{ met: 'shulan', days: 2 }] },
          { says: 'I counted twenty-six people in Plumbank on market day whom I did not know. Twenty-six. I had to sit down on the cart.', when: [{ standing: 2 }] },
          { says: 'There is a fifth bowl on the shelf now. He turned it himself. It is very ugly, and it is yours.', when: [{ standing: 4 }] },
        ],
        asks: [{ id: 'go', ask: 'Would you rather live somewhere else?', says: 'Every spring. Then the beans come up.' }],
      },
    ],
    things: [
      { id: 'goats', name: 'Two goats', use: 'Say good morning', text: [{ says: ['They look at you, then at your sleeve, then at each other.'] }, { says: ['They know you. They have eaten something of yours.'], when: [{ did: `${L}:homesteadThatStayed.goats` }] }] },
      { id: 'shed', name: 'The shed of the ancestors', use: 'Look in', text: [{ says: ['A few tablets and a very small lamp. Next to them is a row of other people’s: the neighbours could not carry everything, and asked him to keep an eye on them.'] }] },
    ],
  },
  {
    id: `${L}:spadeCamp`,
    people: [
      {
        id: 'gao', name: 'Gao Wenli', who: 'He speaks for the camp, and wipes his hands first.', look: 'townsman', offers: [`${L}:spadeCamp.tray`],
        lines: [
          { says: 'Good evening. Do mind the pit. We prefer to call it a cellar.' },
          { says: 'You are the first customer we have had who took things back the other way. It has unsettled some of the men.', when: [{ did: `${L}:spadeCamp.tray` }] },
          { says: 'We are leaving at the end of the month. I said so last month as well. One gets fond of a place.', when: [{ chose: `${L}:spadeCamp.cup`, as: 'camp' }] },
        ],
        asks: [{ id: 'door', ask: 'Have you tried the big door up the slope?', says: '“Once. We had the lantern on it, and the irons out. And somebody on the other side said, ‘Are you expected?’ It was perfectly civil. We have not discussed it since.”' }],
      },
      {
        id: 'lu', name: 'Fat Lü', who: 'He cooks, when there is something to cook.', look: 'porter',
        lines: [
          { says: 'Soup! It was going to be stew, only Kuang said that the onion was looking at him, so there is no onion, and then the salt got wet, and the lid is on it because of the bats, and if you want to know what the meat is I should have to sit down and think.' },
          { says: 'You know what I miss? Being shouted at in a market. By somebody who wanted my money.', when: [{ met: 'lu', days: 2 }] },
          { says: 'Real meat. Kuang cried. He said that it was the smoke.', when: [{ did: `${L}:spadeCamp.tray` }] },
        ],
      },
      {
        id: 'kuang', name: 'Old Kuang', who: 'The best digger of them. He has not slept since the autumn.', look: 'oldMan', offers: [`${L}:spadeCamp.cup`],
        lines: [
          { says: 'Did you say something? No. No, I thought not.' },
          { says: 'I can tell you what is under any piece of turf by walking on it in thin shoes. I wear thick ones now.', when: [{ met: 'kuang', days: 2 }] },
          { says: 'I dreamt about a cow. That was all it was. A cow, standing there. It was wonderful.', when: [{ did: `${L}:spadeCamp.cup` }] },
        ],
      },
    ],
    things: [
      { id: 'pit', name: 'A pit with boards over it', use: 'Lift a board', text: [{ says: ['A ladder goes down four metres and stops at a wall. There is a stone foot in the wall, larger than you are. They had dug as far as the ankle. Their spades are still down there, laid side by side, as you would leave shoes.'] }] },
      { id: 'table', name: 'The sorting table', use: 'Look at the clean cloth', text: [{ says: ['Sixteen things, each with a number on a slip of paper. Next to number four somebody has written: “Sorry.”'] }, { says: ['There is a gap where the tray was. The numbers have not been closed up.'], when: [{ did: `${L}:spadeCamp.tray` }] }] },
    ],
  },
  {
    id: `${L}:moonOrchidCourt`,
    standing: [
      [{ met: 'grandmother', days: 1 }, { met: 'shuyi', days: 1 }],
      [{ did: `${L}:moonOrchidCourt.petals` }],
      [{ did: `${L}:moonOrchidCourt.seedling` }, { met: 'grandmother', days: 3 }],
      [{ did: `${L}:moonOrchidCourt.bed` }, { did: `${L}:moonOrchidCourt.open` }],
    ],
    people: [
      {
        id: 'grandmother', name: 'Grandmother Gan', who: 'She is blind, and sorts by smell. She has run the family since before her grandsons were born, by the same means.', look: 'oldWoman', offers: [`${L}:moonOrchidCourt.petals`, `${L}:moonOrchidCourt.open`],
        lines: [
          { says: 'Iron, wet wool, and a road I do not know. Come in. You have had an egg.' },
          { says: 'The incense master at the Lamp cannot smell a thing. She writes to ask me what I have sent her. I cannot read. So two other people know a great deal about us both.', when: [{ standing: 1 }] },
          { says: 'You smell of my own shade house. It has taken my grandsons years to get that far.', when: [{ standing: 3 }] },
          { says: 'I shall tell you what I would like put in with me. No orchids. Something with onions.', when: [{ standing: 4 }] },
        ],
      },
      {
        id: 'boheng', name: 'Gan Boheng', who: 'The eldest brother. He picks at night, and sees to the cart.', look: 'townsman',
        lines: [
          { says: 'We pick after the moon is up. It is done with two fingers, and with your mind on it. She can tell if it was not.' },
          { says: 'She says that I was thinking of my supper. I was. It was a good supper.', when: [{ did: `${L}:moonOrchidCourt.petals` }] },
          { says: 'I have been offered money for the cart. By three people. I have no idea why everybody wants to talk to me about the cart.', when: [{ chose: `${L}:nettleGlen.notes`, as: 'court' }] },
        ],
      },
      {
        id: 'zhongli', name: 'Gan Zhongli', who: 'The second brother. He worries, so that the others need not.', look: 'townsman', offers: [`${L}:moonOrchidCourt.seedling`],
        lines: [
          { says: 'Have you shut the gate? Would you go back and look?' },
          { says: 'It grew on the way! I have measured it from memory. I shall not sleep.', when: [{ did: `${L}:moonOrchidCourt.seedling` }] },
          { says: 'You did shut the gate. I went back and looked. I wanted you to know that I expected it.', when: [{ standing: 3 }] },
        ],
      },
      {
        id: 'shuyi', name: 'Gan Shuyi', who: 'The youngest. He has been given the bed that nothing grows in.', look: 'townsman', offers: [`${L}:moonOrchidCourt.bed`],
        lines: [
          { says: 'I am the one with bed six. You will have heard them laugh.' },
          { says: 'There is something in the third corner. It may be a weed. I have been very careful not to ask it.', when: [{ did: `${L}:moonOrchidCourt.petals` }] },
          { says: 'They have stopped laughing about bed six. I rather miss it.', when: [{ did: `${L}:moonOrchidCourt.bed` }] },
        ],
      },
      {
        id: 'tu', name: 'Aunt Tu', who: 'A hired hand, here for twenty years. She has never once said that she is staying.', look: 'townswoman',
        lines: [
          { says: 'I only came for the one harvest.' },
          { says: '“When the brothers have quarrelled they each come and tell me. I say ‘hm’. It is in my wages.”', when: [{ met: 'tu', days: 3 }] },
        ],
      },
      {
        id: 'lian', name: 'Lian Sheng', who: 'The other hired hand. He is newer, and allergic.', look: 'townswoman',
        lines: [
          { says: 'It is only for the first ten years, they tell me. The sneezing.' },
          { says: 'She can tell from the gate whether it was me who shut the drawer. I have tried holding my breath. She says that I smell of holding my breath.', when: [{ met: 'lian', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'scentRoom', name: 'The scent room', use: 'Put your head in', text: [{ says: ['Drawers up to the ceiling, and not a word on any of them. On a nail hangs a slate for people who can see. It says: “Do not breathe out in here.”'] }] },
      { id: 'shade', name: 'The shade house', use: 'Sit where it is cool', text: [{ says: ['The light in here is the colour of weak tea. The orchids all face the wall, like people who have been talked about.'] }], seat: 'It is cool and damp, and something next to your ear is growing.' },
    ],
    changed: [{ id: 'sixthBedInFlower', when: [{ did: `${L}:moonOrchidCourt.bed` }] }],
  },
  {
    id: `${L}:wickhouse`,
    people: [
      {
        id: 'suyun', name: 'Deng Suyun', who: 'The eldest sister. The wax is hers, and so is the last word.', look: 'townswoman', offers: [`${L}:wickhouse.lamp`],
        lines: [
          { says: 'Every lamp in Lantern Rest comes out of this yard. They have a festival for them there. We have never been. Who would mind the wax?' },
          { says: 'Yours is leaning a little less. I went by and gave it a push. Do not look so touched.', when: [{ did: `${L}:wickhouse.lamp` }] },
          { says: 'I know about the boy and his taper. I have known since the first week. We have all three agreed not to know until he is twenty.', when: [{ did: `${L}:wickhouse.lit` }, { met: 'suyun', days: 3 }] },
        ],
        asks: [{ id: 'bowl', ask: 'Ask what burns in the soup bowl', says: 'A wick, and very well. We stood one out in the yard, to see. Supei says that it is a bowl. Sujuan has entered it under lamps. I have the last word, and I am still thinking.', when: [{ used: 'ghostlightFens:whitepan.wheel' }, { chose: 'ghostlightFens:whitepan.wheel', as: 'lamps' }] }],
      },
      {
        id: 'supei', name: 'Deng Supei', who: 'The second sister. She draws the wicks, and says about a dozen words a day.', look: 'townswoman',
        lines: [
          { says: 'Mind the thread.' },
          { says: '“Good wick,” she says, meaning yours. She thinks about it. “Fair wick.”', when: [{ did: `${L}:wickhouse.lamp` }] },
          { says: 'Moths are kind. They leave the door open behind them.', when: [{ did: `${L}:mothfall.silk` }] },
        ],
      },
      {
        id: 'sujuan', name: 'Deng Sujuan', who: 'The youngest sister. She cuts the paper and keeps the accounts, and uses the same knife for both.', look: 'townswoman', offers: [`${L}:wickhouse.lit`],
        lines: [
          { says: 'The Returning Lamp pays on the first of the month, to the coin. The town pays when it is dark enough.' },
          { says: '“Bao Xing costs us four sheds in ten years, if he goes on as he has begun. I have put it under ‘heating’.”', when: [{ met: 'sujuan', days: 2 }] },
        ],
      },
      {
        id: 'bao', name: 'Bao Xing', who: 'The apprentice. He has burnt down the kiln shed twice.', look: 'youthMale', offers: [`${L}:wickhouse.kiln`],
        lines: [
          { says: 'The first time was an accident. The second time was the same accident.' },
          { says: 'I am allowed to describe it. I am not allowed past the water butt.', when: [{ did: `${L}:wickhouse.kiln` }] },
          { says: 'I did yours last night. It took on the first try. They do, when I am by myself.', when: [{ did: `${L}:wickhouse.lit` }] },
        ],
      },
    ],
    things: [
      { id: 'shed', name: 'The kiln shed', use: 'Look at it', text: [{ says: ['It is the newest building in the valley. It was also the newest building last year. Under the fresh boards the posts are black.'] }] },
      { id: 'kilnBench', name: 'The bench by the kiln', use: 'Sit by the fire', text: [{ says: ['It is warm all through, like a loaf.'] }], seat: 'Through the little window you can see a lamp glass going from red to orange. Then it begins to sag, and somebody swears.' },
      {
        id: 'yourLamp', name: 'Your lamp', use: 'Look at it', hidden: { until: [{ did: `${L}:wickhouse.lamp` }] },
        text: [
          { says: ['It leans. It is alight.'] },
          { says: ['A carter has slowed down at the bend. He takes it wide, touches his hat to the lamp, and goes on.'], when: [{ chose: `${L}:wickhouse.lamp`, as: 'bend' }] },
          { says: ['Over the bridge there are four moths round it, going round and round. The other three are in the water, and are the right way up.'], when: [{ chose: `${L}:wickhouse.lamp`, as: 'bridge' }] },
          { says: ['Your name is on the post, the last of the row. By the look of it, you wrote it yourself. By the look of it, so did everybody.'], when: [{ chose: `${L}:wickhouse.lamp`, as: 'halt' }] },
        ],
      },
    ],
    changed: [{ id: 'yourLampOnTheRoad', when: [{ did: `${L}:wickhouse.lamp` }] }],
  },
  {
    id: `${L}:nettleGlen`,
    people: [],
    things: [
      { id: 'river', name: 'A bird, in an alder', use: 'Listen', offers: [`${L}:nettleGlen.birds`], text: [{ says: ['There are crows in this valley, and they never call. This is not a crow.'] }, { says: ['It sings its four notes, and looks at you to see whether you are coming.'], when: [{ did: `${L}:nettleGlen.birds` }] }] },
      { id: 'hut', name: 'The fallen hut', use: 'Look under the third tile', hidden: { until: [{ did: `${L}:nettleGlen.birds` }] }, offers: [`${L}:nettleGlen.sort`, `${L}:nettleGlen.notes`], text: [{ says: ['The roof has come down over everything like a hat over somebody’s eyes. Under the third tile from the end is a bundle in oiled cloth. The top sheet says: “If you got in, you were quiet. So go on being quiet.”'] }, { says: ['The bundle is thinner than it was. Only the page about soup is left. It is a real recipe, and it is not at all bad.'], when: [{ chose: `${L}:nettleGlen.notes`, as: 'court' }] }, { says: ['The bundle is gone to Lampfold. In the hollow under the tile there is an egg, pale blue.'], when: [{ chose: `${L}:nettleGlen.notes`, as: 'lampfold' }] }] },
      { id: 'basin', name: 'A stone basin', use: 'Look into it', hidden: { until: [{ did: `${L}:nettleGlen.birds` }] }, text: [{ says: ['It is fed by a drip as slow as a clock. Everything in the glen comes here to drink, in turns, and there appears to be a list.'] }] },
      { id: 'seedlings', name: 'A bare place among the seedlings', use: 'Sit down', hidden: { until: [{ did: `${L}:nettleGlen.birds` }] }, text: [{ says: ['She will have sat here. There is a dip in the ground, and it is not your shape.'] }, { says: ['There is a dip in the ground, and it is not your shape. All round it stand orchids, eight or nine of them, no higher than a finger. Toward evening they turn a little inward, as if somebody were sitting there and had begun to speak.'], when: [{ used: `${L}:moonOrchidCourt.bed` }, { chose: `${L}:moonOrchidCourt.bed`, as: 'seed' }] }], seat: 'A wren goes past your knee with a feather in its beak, and comes back without it.' },
    ],
  },
  {
    id: `${L}:mothfall`,
    people: [],
    things: [
      { id: 'trees', name: 'Trees hung with white', use: 'Look up', offers: [`${L}:mothfall.fall`, `${L}:mothfall.silk`], text: [{ says: ['You take them for blossom. Then the blossom shifts its feet.'] }, { says: ['The bark is grey underneath, and rather scabby. You are one of the few people who could say so.'], when: [{ did: `${L}:mothfall.fall` }] }] },
      { id: 'stone', name: 'A flat stone in the middle', use: 'Sit down, without a light', offers: [`${L}:mothfall.still`], text: [{ says: ['There is a scorch mark on one side of it, very old, the size of a lamp. Nobody has made that mistake twice.'] }], seat: 'Wings open and shut all round you, not quite in time. After a while you are not quite in time either.' },
    ],
  },
  {
    id: `${L}:doorOfTheGhostKing`,
    people: [{
      id: 'warden', name: 'The forty-first warden', who: 'He keeps the door. He has forgotten the password, and will discuss it.', look: 'oldMan', offers: [`${L}:doorOfTheGhostKing.word`],
      lines: [
        { says: 'Halt. Say the word. No, do say one. I shall tell you whether it sounds familiar.' },
        { says: '“It was not ‘turnip’. I am as sure of that as I am of anything.”', when: [{ met: 'warden', days: 2 }] },
        { says: '“It has a handle on this side now. I put it on this morning. It was in the shed, all wrapped up, with a note: ‘Not yet.’”', when: [{ did: `${L}:doorOfTheGhostKing.rank` }] },
        { says: '“Halt! You must say ‘please’. No? Oh, go on. You are the only one who has ever got it.”', when: [{ chose: `${L}:doorOfTheGhostKing.word`, as: 'please' }] },
        { says: 'Halt! Who is it? No, you say that. Then I say it. Shall we begin again?', when: [{ chose: `${L}:doorOfTheGhostKing.word`, as: 'who' }] },
        { says: 'Halt! What is the word? Is it that time already? Sit down, sit down.', when: [{ chose: `${L}:doorOfTheGhostKing.word`, as: 'lunch' }] },
        { says: 'Halt! Say the word. I shall know it when I hear it. Everything is as it was, you see. I feel ten years younger.', when: [{ chose: `${L}:doorOfTheGhostKing.word`, as: 'same' }] },
      ],
      asks: [{ id: 'inside', ask: 'What is inside?', says: 'A king, and he is dead, and he has not taken it well. I have never been in. I am the warden of the door. I have the greatest respect for whoever is the warden of the corridor.' }],
    }],
    things: [
      { id: 'officials', name: 'Twelve stone officials', use: 'Look at them', offers: [`${L}:doorOfTheGhostKing.rank`], text: [{ says: ['They kneel in two rows with their hats on straight. Six of them have been moved. You can tell by the moss, which they are wearing on the wrong side.'] }, { says: ['They kneel in their right order. The moss will need a few years to catch up.'], when: [{ did: `${L}:doorOfTheGhostKing.rank` }] }] },
      { id: 'plinth', name: 'The empty plinth', use: 'Look at it', text: [{ says: ['A plinth with a dent in it, and in the dent half a bun, in a cloth.'] }] },
      { id: 'door', name: 'The Tomb of the Ghost King', use: 'Go in', serves: ['dungeon'], opens: 'ghostKingTomb', hidden: { until: [{ did: `${L}:doorOfTheGhostKing.rank` }], hint: 'A door eight metres high, without a handle. It has the look of somebody who has been addressed in the wrong order.' }, text: [{ says: ['The cold comes out at the height of your ankles. It is worse further in. Whatever you have that guards the soul, put it on now.'] }] },
    ],
    changed: [{ id: 'tombDoorAjar', when: [{ did: `${L}:doorOfTheGhostKing.rank` }] }],
  },
  {
    id: `${L}:ninefoldArrayField`,
    people: [{
      id: 'geng', name: 'Geng Wuyou', who: 'The Ninefold Gate. He is on his knees at the edge of the field, with chalk.', look: 'scholar', comes: { oneIn: 3 }, hours: [6, 20],
      lines: [
        { says: '“Not that foot,” he says, without looking up. “Nor that one. How did you get here?”' },
        { says: 'I have drawn this since I was a student. I have never been inside it. I should only want to put it right.', when: [{ met: 'geng', days: 2 }] },
        { says: 'You have been to the middle. Do not tell me what it is like. Is it warm? No, do not tell me.', when: [{ did: `${L}:ninefoldArrayField.walk` }] },
        { says: '“You stood it up. All my drawings have it lying down.” He looks at half a lifetime of chalk. “Good,” he says. “I had been running out of things to be wrong about.”', when: [{ did: `${L}:ninefoldArrayField.fallen` }] },
        { says: 'I have been back up, only to leave a note. I did not fall on the grass. I sat down on it, a moment before.', when: [{ used: 'kunlun:westDoor.breath' }] },
      ],
      asks: [{ id: 'edge', ask: 'Who else has studied this?', says: 'There was a woman of the Nine Star Pavilion. She went to the edge of the valley to watch the qi run the wrong way. Those are her knees, there, by the second stone. I have been careful to kneel somewhere else.' }, { id: 'hare', ask: 'Ask him about the hare', says: 'I have drawn it in, over there in the corner, with its ears up. For years it had bothered me that everything in here was asleep. One has to wake it first! It is on page one!', when: [{ used: 'redDust:compassThatWillNotSettle.noon' }] }],
    }],
    things: [
      { id: 'stones', name: 'Eighty-one stones', use: 'Look at the first one', offers: [`${L}:ninefoldArrayField.walk`, `${L}:ninefoldArrayField.fallen`], text: [{ says: ['Nobody has carved anything on them. Nobody has needed to. A crow walks in on the left, and a moment later walks out on the left, looking thoughtful.'] }] },
      { id: 'heart', name: 'The middle of the field', use: 'See to the vein', serves: ['vein'], opens: 'ninefoldArray', hidden: { until: [{ did: `${L}:ninefoldArrayField.walk` }] }, text: [{ says: ['There is a vein under this, and somebody laid a formation over it as you would lay a hand on a horse. The Nine Star hold it by the usual rules. The stones have not been informed.'] }], seat: 'The warmth goes past underneath you, one row at a time. You begin to breathe by it.' },
    ],
    changed: [{ id: 'fallenStoneUpright', when: [{ did: `${L}:ninefoldArrayField.fallen` }] }],
  },
  {
    id: `${L}:soulKilns`,
    people: [],
    things: [
      { id: 'yard', name: 'Five kiln mouths', use: 'Look into the yard', offers: [`${L}:soulKilns.fires`, `${L}:soulKilns.doors`], text: [{ says: ['Things like empty coats walk from the rack to the kilns and back. Each has a basket. When two of them meet, they step aside for one another, both to the same side, and then both to the other.'] }, { says: ['It is a yard with five holes in a rock. Something has begun to grow in the nearest basket.'], when: [{ did: `${L}:soulKilns.doors` }] }] },
      { id: 'tally', name: 'The tally wall', use: 'Read it', text: [{ says: ['Rows of strokes, in fives, from the ground to as high as a hand can reach. There is no name, and no mark of any house, and it does not say what was being counted.', 'In one place a different hand has begun to cross them out, one by one. It got as far as sixty. Then there is a gap, and a handprint, and nothing more in that hand.'] }] },
      { id: 'coldKiln', name: 'The cold kiln', use: 'Sit beside it', hidden: { until: [{ did: `${L}:soulKilns.doors` }] }, text: [{ says: ['Nobody has lit this since you put it out. You look every time, all the same.'] }], seat: 'The rock is cold right through your coat. A beetle has moved into the flue, and is carrying the ash out.' },
    ],
    changed: [{ id: 'kilnsOut', when: [{ did: `${L}:soulKilns.fires` }] }, { id: 'basketsInARow', when: [{ did: `${L}:soulKilns.doors` }] }],
  },
  {
    id: `${L}:tombOfElevenSwords`,
    people: [{
      id: 'keeper', name: 'The keeper of the swords', who: 'He has a cloth in his hand. The hand is not all there.', look: 'oldMan', offers: [`${L}:tombOfElevenSwords.coward`, `${L}:tombOfElevenSwords.stroke`],
      lines: [
        { says: 'You came through the gap. You will have torn your coat. Everybody tears their coat.' },
        { says: 'Good morning. I have done six. You may talk to me while I do the seventh, if you stand out of the light.', when: [{ did: `${L}:tombOfElevenSwords.hold` }] },
        { says: 'It is odd. I told somebody, and it is still the same colour.', when: [{ did: `${L}:tombOfElevenSwords.coward` }] },
        { says: 'I did the point of hers this morning. I shall do a little every day. I have not got anywhere to be.', when: [{ did: `${L}:tombOfElevenSwords.stroke` }] },
      ],
      asks: [
        { id: 'azure', ask: 'Does Azure Cloud know about this place?', says: 'Their sword elders would come with a cart. They would mean very well. I should be obliged if you had got lost, and found nothing, and torn your coat.' },
        { id: 'twelfth', ask: 'Who is the twelfth slot for?', says: 'He looks at the cloth in his hand. “It is not for a sword,” he says.', when: [{ did: `${L}:tombOfElevenSwords.coward` }] },
      ],
    }],
    things: [
      { id: 'swords', name: 'Eleven swords in the stone', use: 'Look at them', offers: [`${L}:tombOfElevenSwords.hold`], text: [{ says: ['They stand in a ring with their points down. Ten are bright, and one is not. They are set at the height each would have been worn.'] }, { says: ['Ten of them are bright, and the eleventh has begun.'], when: [{ did: `${L}:tombOfElevenSwords.stroke` }] }] },
      { id: 'bench', name: 'The keeper’s bench', use: 'Sit down', text: [{ says: ['There is a tin of oil on it, long dry, and a very neat pile of cloths.'] }], seat: 'You can hear the cloth go down one blade, and back, and down the next. He does the hilts as well.' },
    ],
  },
  {
    id: `${L}:lastWarmRoom`,
    people: [
      {
        id: 'bao', name: 'Innkeeper Bao', who: 'He counts his guests twice every night.', look: 'host', serves: ['bed'], offers: [`${L}:lastWarmRoom.stranger`, `${L}:lastWarmRoom.shoes`],
        lines: [
          { says: 'One. Come in, shut the door. You are the ninth. Did you see a tenth behind you?' },
          { says: 'In my first winter there was somebody at breakfast who had not come in the night before. He was very pleasant. He asked for salt. Since then I count.', when: [{ met: 'bao', days: 2 }] },
          { says: 'You slept in number four. How was the other half? I only ask because I could not find it in the book.', when: [{ did: `${L}:lastWarmRoom.stranger` }] },
          { says: 'I shall put you down before you come in. That way there is one of you I need not worry about.', when: [{ met: 'bao', days: 5 }] },
        ],
        asks: [{ id: 'road', ask: 'How is the road to Frostpeak?', says: 'One lamp from here to the snow. After that it is all snow, and they say good things about the soup. If a sled with bells comes the other way, step to the left. The deer like the right.' }],
      },
      {
        id: 'sheng', name: 'Old Sheng', who: 'The cook. He is of the opinion that a road is only as good as its worst dumpling.', look: 'oldMan', serves: ['trade'], goods: ['steamed_spirit_rice', 'lotus_root_congee', 'roast_beast_meat', 'herb_braised_meat'],
        lines: [
          { says: 'Sit. Eat. You can tell me what was wrong with the last place while you chew.' },
          { says: '“I have been at this stove for sixteen years, and nobody has ever stayed two nights. They say, ‘We shall come back.’ They do not say it to me. They say it to the dumplings.”', when: [{ met: 'sheng', days: 2 }] },
          { says: 'You have come back! I had better make something, then. I have never needed a second dish.', when: [{ met: 'sheng', days: 4 }] },
        ],
      },
      {
        id: 'fei', name: 'Quick Fei', who: 'A courier. He is just about to leave.', look: 'porter', offers: [`${L}:lastWarmRoom.courier`],
        lines: [
          { says: '“I cannot stop. I have to be in Frostmarch by dark.” He holds out his cup to be filled.' },
          { says: 'Do not let me keep you. I shall be right behind you. I shall very likely overtake you.', when: [{ met: 'fei', days: 2 }] },
          { says: '“She read it on the step, with me standing there. Then she said that I had spelt ‘snow’ wrong. We are to be married when the pass opens.”', when: [{ did: `${L}:lastWarmRoom.courier` }] },
        ],
        asks: [{ id: 'lean', ask: 'Ask whether he still passes your lamp', says: 'Twice a day! I lean the other way when I go by, to even it up. Somebody saw me, and has told the Deng sisters that the road wants mending there. I cannot stop to explain. I have never been able to stop to explain.', when: [{ used: `${L}:wickhouse.lamp` }] }],
      },
    ],
    things: [
      { id: 'shoeShelf', name: 'The shelf of shoes', use: 'Look at the shoes', text: [{ says: ['By the door is a long shelf with a number under each pair. The last place on it has no number. The board there is worn as well.'] }] },
      { id: 'lampPost', name: 'The last lamp before the snow', use: 'Look at it', text: [{ says: ['It burns on the side of the valley and is iced over on the side of the pass. Under it the ground is trodden flat. This is where people stand and make up their minds.'] }] },
    ],
  },
  {
    id: `${L}:needleLadder`,
    people: [
      {
        id: 'lei', name: 'Old Lei', who: 'He is seventy, and the fastest of them.', look: 'oldMan', offers: [`${L}:needleLadder.half`, `${L}:needleLadder.across`],
        lines: [
          { says: 'Up, or out of the way. That is where people land.' },
          { says: 'My knees gave notice when I was fifty. I told them that they could go, and I should carry on.', when: [{ did: `${L}:needleLadder.climb` }] },
          { says: 'I looked at the book. You were four breaths behind me. I went up again after dark, to be on the safe side.', when: [{ did: `${L}:needleLadder.half` }] },
          { says: 'Two bells. When I was a boy I asked my father why nobody had done that. He said that they had better things to do. They had not, you know.', when: [{ did: `${L}:needleLadder.across` }] },
        ],
      },
      {
        id: 'cao', name: 'Cao Meng', who: 'A hunter from Lampfold. He looks after the straw.', look: 'townsman', offers: [`${L}:needleLadder.climb`],
        lines: [
          { says: 'I change it every week. You want it fresh, but not too fresh. Fresh straw throws you back up.' },
          { says: 'There is a chain bridge at the Returning Lamp that makes grown people cry. Ours always walk straight across it. Then they ask where the bell is.', when: [{ did: `${L}:needleLadder.climb` }] },
          { says: 'I have gone up twice this week, and come down by the ladder both times. Nobody has slept in the straw but the dog.', when: [{ met: 'cao', days: 4 }] },
          { says: 'It was very good straw, your week. Shi San came down into it from the third ledge, and lay there for a while, and said that it was like being forgiven.', when: [{ used: `${L}:needleLadder.half` }] },
        ],
      },
      {
        id: 'shi', name: 'Shi San', who: 'Another hunter. He has a bet on with his cousin, and it is about you.', look: 'townsman',
        lines: [
          { says: 'No, no, take your time. How many times would you say that you fall off a thing, as a rule? Roughly. I am only asking.' },
          { says: 'You have cost me a pair of gloves. I said that you would sit down on the third ledge. Everybody sits down on the third ledge!', when: [{ did: `${L}:needleLadder.climb` }] },
        ],
      },
    ],
    things: [
      { id: 'book', name: 'The hunters’ book', use: 'Read it', text: [{ says: ['It hangs in a tin on a nail. The first pages are knots on a string, because nobody could write. Then there are ninety years of names, and against each of them a number of breaths. Lei’s begin on page four. Each year his number is a little smaller.'] }, { says: ['Your name is under Lei’s. Somebody has drawn a very small bell beside it.'], when: [{ did: `${L}:needleLadder.half` }] }] },
      { id: 'top', name: 'The top of the needle', use: 'Sit on the ledge', hidden: { until: [{ did: `${L}:needleLadder.climb` }] }, text: [{ says: ['There is room for one, and for the bell.'] }], seat: 'The wind hums in the bell. You can count the washing in Lampfold: three shirts, and something very long.' },
    ],
    changed: [{ id: 'secondBell', when: [{ did: `${L}:needleLadder.across` }] }],
  },
  {
    id: `${L}:listenerOnTheNorthLip`,
    people: [{
      id: 'tan', name: 'Old Tan', who: 'He was a soul cultivator once. He is nearly deaf now, and went to some trouble over it.', look: 'oldMan', offers: [`${L}:listenerOnTheNorthLip.wood`, `${L}:listenerOnTheNorthLip.cups`, `${L}:listenerOnTheNorthLip.inward`],
      lines: [
        { says: '“WHAT?” says Old Tan. He does not seem to want to be told.' },
        { says: 'You are back. The kettle said that you would be.', when: [{ met: 'tan', days: 2 }] },
        { says: 'He looks at you for some time. “The dead do not wail,” he says. “They ask, and nobody answers, and it runs together.” Then he complains about his chimney.', when: [{ met: 'tan', days: 3 }] },
        { says: 'It is a good chimney really. I was changing the subject.', when: [{ met: 'tan', days: 4 }] },
        { says: '“I had a teacher who said that a soul is what is left,” he says. “It is not. It is what was there all along. What is left is only the furniture.” He hands you a cup, and takes it back, and fills it.', when: [{ met: 'tan', days: 6 }] },
        { says: '“They have put out the fires,” he says. “Do not tell me who. I got as far as sixty, and then I came here and learnt to be deaf.” He looks at his hand. “You did not stop to count. That was the way to do it.”', when: [{ did: `${L}:soulKilns.doors` }] },
        { says: '“If you want one more,” he says, “this is the only one I am sure of. When somebody is crying in the next room, do not listen at the wall. Knock.”', when: [{ met: 'tan', days: 9 }, { did: `${L}:soulKilns.doors` }] },
      ],
      asks: [{ id: 'twelfth', ask: 'Ask about the twelfth cup', says: 'He takes it down, and holds it to your ear before he holds it to his own. “All the others ask,” says Old Tan. “That is the only one in the wall that answers.”', when: [{ used: 'venomJungle:verdigrisCut.bell' }, { chose: 'venomJungle:verdigrisCut.bell', as: 'thick' }] }],
    }],
    things: [
      { id: 'cups', name: 'A wall of clay cups', use: 'Put your ear to one', text: [{ says: ['Three hundred cups are set in the wall with their mouths to the north. In the first there is wind. In the second there is wind, and a little sand. You could do this all day, and he has.'] }] },
      { id: 'stool', name: 'The second stool', use: 'Sit down beside him', hidden: { until: [{ did: `${L}:listenerOnTheNorthLip.wood` }] }, text: [{ says: ['It has three legs, and one of them is short. He has put a cup under it.'] }], seat: 'This is the one place in the valley where you cannot hear it. The kettle ticks. Old Tan is eating a radish.' },
    ],
  },
  {
    id: `${L}:lipWhereNamesComeBack`,
    people: [],
    things: [
      { id: 'edge', name: 'The end of the rock', use: 'Stand there', offers: [`${L}:lipWhereNamesComeBack.call`, `${L}:lipWhereNamesComeBack.own`], text: [{ says: ['Bare rock, and after it none. You say “Hello”. You are already thinking of something else when it comes back, and it does not say “Hello”. It says “Yes?”'] }, { says: ['You do not say anything this time. Something clears its throat, all the same, just in case.'], when: [{ did: `${L}:lipWhereNamesComeBack.call` }] }, { says: ['Bare rock, and at the end of it a clay cup with a chip in it, and after that nothing.', 'You say “Hello”. What comes first is the note from the cup, and only then, not so quickly as it used to, the “Yes?” It sounds like somebody who has been asked to sit down.'], when: [{ used: `${L}:listenerOnTheNorthLip.inward` }] }], seat: 'You sit with your feet over the edge of the valley. A crow goes by underneath you.' },
      { id: 'scratch', name: 'Something scratched in the rock', use: 'Read it', text: [{ says: ['“Night walk, west road. Called all twelve we had. Ten quiet, two not. Went to fetch them.” Under it, in the same hand: “Twelve quiet.”'] }] },
    ],
  },
  {
    id: `${L}:palewater`,
    standing: [
      [{ met: 'yulan', days: 1 }, { met: 'qiao', days: 1 }],
      [{ did: `${L}:palewater.frames` }, { met: 'mi', days: 2 }],
      [{ did: `${L}:palewater.sheet` }, { did: `${L}:palewater.folded` }],
      [{ did: `${L}:palewater.dark` }],
    ],
    people: [
      {
        id: 'yulan', name: 'Shan Yulan', who: 'She has the press house, and forearms to match.', look: 'townswoman', serves: ['trade'], goods: ['talisman_paper', 'xuan_sheet', 'cloud_silk_sheet'], offers: [`${L}:palewater.sheet`, `${L}:palewater.frames`],
        lines: [
          { says: 'White for mourning, grey for letters, and yellow if you want to draw on it and be difficult.' },
          { says: 'Our people were on their way to somewhere else. They got as far as the reeds, and somebody sat down. You would have to ask her why, and she has been dead for two hundred years.', when: [{ standing: 1 }] },
          { says: 'Your sheet has gone. A woman took it for her brother. She put her own thumb over your thumb, to see.', when: [{ did: `${L}:palewater.sheet` }] },
          { says: 'If the frog goes and I am in the bath, you have my leave to shout.', when: [{ standing: 4 }] },
        ],
      },
      {
        id: 'jiang', name: 'Big Jiang', who: 'A reed cutter. He has never been dry above the knee.', look: 'farmer',
        lines: [
          { says: 'Mind the knife. No, the other one, in the reed. I drop one a week, and Yulan takes it out of my wages.' },
          { says: 'Heronwatch has the fish and we have the reed. We met them once to draw up a border. We all looked at the lake, and then we had lunch.', when: [{ met: 'jiang', days: 2 }] },
        ],
      },
      {
        id: 'mi', name: 'Grandfather Mi', who: 'He paints the paper that is meant for burning. He takes the same trouble over it as if it were not.', look: 'oldMan', offers: [`${L}:palewater.dark`],
        lines: [
          { says: 'It is a door. It is for somebody whose door always stuck. This one does not. It took me three days, and they will burn it tomorrow.' },
          { says: 'They burn very well, my doors. I have had letters.', when: [{ standing: 2 }] },
          { says: 'You have seen it, then. I put a sheet out every night. I do not read them. I only like to know that the ink is running.', when: [{ did: `${L}:palewater.dark` }] },
        ],
      },
      {
        id: 'qiao', name: 'Madam Qiao', who: 'She keeps the teahouse, which is one room, and she is in it.', look: 'teaMaster', offers: [`${L}:palewater.line`],
        lines: [
          { says: 'Sit by the window or sit by the stove. If you sit in between, you will be asked your opinion.' },
          { says: 'People come here to buy paper, and cannot think what to put. So they have tea. I have heard the beginnings of more letters than anybody alive.', when: [{ met: 'qiao', days: 2 }] },
          { says: 'The mason from Gorgehead has sent me a stool. He made it himself. It is just the right height.', when: [{ did: `${L}:palewater.line` }] },
        ],
      },
      {
        id: 'zhi', name: 'Ah Zhi', who: 'He folds horses, a hundred a week. He could do it asleep, and has.', look: 'childBoy',
        lines: [
          { says: 'It is the ears that take the time.' },
          { says: 'I tried a horse with six legs, for somebody in a hurry. Mother said no.', when: [{ met: 'zhi', days: 2 }] },
        ],
      },
      {
        id: 'pearl', name: 'Little Pearl', who: 'His sister. She has her own ideas about what the dead would like.', look: 'childGirl', offers: [`${L}:palewater.folded`],
        lines: [
          { says: 'Everybody sends them horses. Where are they to put them all?' },
          { says: '“I have made you one as well. It is not for now.” She lets you see it for a moment. It is a very comfortable-looking hat.', when: [{ did: `${L}:palewater.folded` }] },
          { says: 'I do shoes now. Ah Zhi does the horses. Mother asked who had ordered shoes. I said that nobody had ever been asked.', when: [{ used: 'ghostlightFens:paperProcession.walk' }, { chose: 'ghostlightFens:paperProcession.walk', as: 'sit' }] },
        ],
      },
    ],
    things: [
      { id: 'wall', name: 'The drying wall', use: 'Walk along it', text: [{ says: ['Sixty metres of whitewash, and paper hung all along it, breathing in and out. It is the brightest thing in the valley. On the other side of it, for the first time in days, there are herons.'] }] },
      { id: 'rule', name: 'A board by the press house', use: 'Read it', text: [{ says: ['“No writing after sunset.” Under it a child has added: “WHY.” Under that, in several different grown-up hands: “Because.” “Eyes.” “Ask your mother.” “It is their turn.”'] }] },
    ],
  },
  {
    id: `${L}:borrowersMarket`,
    people: [
      {
        id: 'ledger', name: 'The old woman with the ledger', who: 'She writes down who has what. She has never written down her own name, and it has been pointed out.', look: 'oldWoman', hours: [18, 23], offers: [`${L}:borrowersMarket.loan`, `${L}:borrowersMarket.soil`],
        lines: [
          { says: 'You cannot buy it. It is not mine, and it is not his either. He is only minding it.' },
          { says: 'Late returns are read out at the end of the evening. By name, and slowly. We have never needed another rule.', when: [{ met: 'ledger', days: 2 }] },
          { says: 'You brought it back a day early, and wiped. I read that out as well.', when: [{ did: `${L}:borrowersMarket.loan` }] },
        ],
      },
      {
        id: 'suyin', name: 'Meng Suyin', who: 'She has lent out the same comb for thirty years.', look: 'townswoman', hours: [18, 23], offers: [`${L}:borrowersMarket.comb`],
        lines: [
          { says: 'I am sorry, it is spoken for. It is always spoken for.' },
          { says: 'It was my mother’s. There is nothing special about it. It goes through the hair.', when: [{ did: `${L}:borrowersMarket.loan` }] },
          { says: 'I lend it to whoever asks now. It has been to a wedding. It has never been anywhere before.', when: [{ did: `${L}:borrowersMarket.comb` }] },
        ],
      },
      {
        id: 'buyer', name: 'Fang Duo', who: 'A buyer from Tidewatch. He sails for Shang Yinniang, and has been told to come back with something.', look: 'merchant', hours: [18, 23],
        lines: [
          { says: '“I have offered nine hundred for that lamp. Nine hundred! She said, ‘When will you bring it back?’”' },
          { says: 'I have been here every evening since the new moon. I have worked out how much it is all worth. It is worth nothing, is it not? That is how they keep it.', when: [{ met: 'buyer', days: 2 }] },
          { says: 'I have borrowed a teapot. I am to bring it back in the spring. I do not know what I shall say to the Captain. I had to leave them my hat.', when: [{ met: 'buyer', days: 4 }] },
        ],
      },
      {
        id: 'relics', name: 'Du Shen', who: 'He keeps three relics on a mat, and lends out two.', look: 'townsman', hours: [18, 23],
        lines: [
          { says: 'This was a soldier’s whistle, and this was a nun’s spoon. That one I am not sure about. It purrs.' },
          { says: 'You have to tell people whose it was. They hold it differently.', when: [{ met: 'relics', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'rope', name: 'A rope across the gully', use: 'Read the tag on it', text: [{ says: ['“Lift this, come in, put it back. If you have a spade with you, put that back too.”'] }] },
      { id: 'mat', name: 'A mat with nobody behind it', use: 'Look at it', text: [{ says: ['A mat, a stone at each corner, and nothing on it. Everybody walks round. When you ask, they say that he is late, and that it has been forty years, and that they do not like to give away his place.'] }] },
    ],
  },
  {
    id: `${L}:houseOfDou`,
    standing: [
      [{ met: 'madam', days: 1 }, { met: 'pang', days: 1 }],
      [{ did: `${L}:houseOfDou.firstBowl` }],
      [{ did: `${L}:houseOfDou.water` }, { did: `${L}:houseOfDou.lesson` }],
      [{ did: `${L}:houseOfDou.watch` }],
    ],
    people: [
      {
        id: 'madam', name: 'Old Madam Dou', who: 'She rules. She has not been asked to, but nobody can remember who else did.', look: 'oldWoman', offers: [`${L}:houseOfDou.water`, `${L}:houseOfDou.watch`],
        lines: [
          { says: 'Stand in the light. You are too thin, and you have good shoes. So you walk a lot, and nobody waits for you with supper. It will be at six.' },
          { says: 'There are four generations under this roof, and every one of them thinks that I like another one best.', when: [{ standing: 1 }] },
          { says: 'I have had the third son dig ditches for a month. He has never been so happy. I should have had a hole put in that bank years ago.', when: [{ did: `${L}:houseOfDou.water` }] },
          { says: 'When it is my turn they will all come. I shall not be able to enjoy it. So sit down, and be disagreeable to me for an hour now.', when: [{ standing: 4 }] },
        ],
      },
      {
        id: 'pang', name: 'Teacher Pang', who: 'He teaches the twelve small ones. He is paid in rice, and corrects the measure.', look: 'scholar', offers: [`${L}:houseOfDou.lesson`],
        lines: [
          { says: 'I came for one winter. I was going to write a book. I have the title.' },
          { says: 'What did you say to them about the canal? They have asked me for a map. They have never asked me for anything but the time.', when: [{ did: `${L}:houseOfDou.lesson` }] },
          { says: 'I have written the last sentence. It came easily, once there was somewhere to stop. Now there is only the middle. The small ones tell me that one digs a ditch the same way.', when: [{ used: 'southernWilds:oysterRacks.pearl' }, { chose: 'southernWilds:oysterRacks.pearl', as: 'sand' }] },
        ],
        asks: [{ id: 'title', ask: 'What is the title of the book?', says: '“It Is Eight O’Clock, Sit Down.” I had another one when I was young.' }],
      },
      {
        id: 'third', name: 'The third son', who: 'He has the fields by the canal, and a strong opinion on hands.', look: 'townsman',
        lines: [
          { says: 'Six hands! Look at it! Is that nine? Does that look like nine to you?' },
          { says: 'I have had lunch with Dyke End. They put egg in it. Three generations, and nobody had told us about the egg.', when: [{ did: `${L}:houseOfDou.water` }] },
        ],
      },
      {
        id: 'cook', name: 'The cook of the House of Dou', who: 'She cooks for forty-five, and for one more.', look: 'townswoman', offers: [`${L}:houseOfDou.firstBowl`],
        lines: [
          { says: 'If you are staying, wash your hands. If you are only standing there, stir.' },
          { says: 'The bowl came back clean, with three walnuts in it. That means that she liked it. Two is only polite.', when: [{ did: `${L}:houseOfDou.firstBowl` }] },
        ],
      },
      {
        id: 'tenant', name: 'Old Mao', who: 'A tenant. He has worked this land for longer than some of the family have owned it.', look: 'oldMan',
        lines: [
          { says: 'I pay four sacks in ten. In a bad year she counts badly. She thinks that I have not noticed.' },
          { says: 'Uncle Seven? He came and helped with my roof, every spring, after dark. I was to say that I had done it.', when: [{ did: `${L}:houseOfDou.watch` }] },
          { says: 'I sang yours along the canal, and somebody on the Dyke End side came in with the verse about rain. It does not rain there either. He had his hat off for it. So had I.', when: [{ used: `${L}:homesteadThatStayed.song` }] },
        ],
      },
    ],
    things: [
      { id: 'graves', name: 'The graves on the rise', use: 'Walk among them', text: [{ says: ['Nine generations, all facing the fields, so that they can see who is late. The newest stone is cut already, and nobody lies under it yet. There is only a number on it: Seven.'] }, { says: ['He lies under the newest stone now. Below the number somebody has added “Kites mended”. Somebody else has added “Roofs”. There is a queue for the chisel.'], when: [{ did: `${L}:houseOfDou.watch` }] }] },
      { id: 'hall', name: 'The ancestral hall', use: 'Sit at the back', text: [{ says: ['Four rows of tablets, and a water clock that nobody has ever filled. It is the only cool room in the house, and the ancestors know why people visit.'] }], seat: 'In the kitchen across the yard somebody is being told off about a lid.' },
      { id: 'rules', name: 'The house rules', use: 'Read them', text: [{ says: ['“Rise early. Speak the truth. Mend it before it is broken.” Then come sixteen more, each in a different hand, and each clearly written on the day after something happened. The last is: “Not on the roof.”'] }] },
    ],
  },
];
