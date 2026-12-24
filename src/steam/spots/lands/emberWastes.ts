// The people and things of the new places of the Ember Wastes. What is done there is tasks/lands/emberWastes.ts. DRAFTS: the
// owner has read none of it yet (docs/world-plan/HOW-TO-WRITE-A-PLACE.md).
import type { Spot } from '../types';

const L = 'emberWastes';
const PILLS = `${L}:pillTerraces`, VENTS = `${L}:emberVents`, TOMB = `${L}:salamandersEmberTomb`, GROTTO = `${L}:grottoDoor`;
const PAINTER = `${L}:ashPaintersHouse`, THROAT = `${L}:throat`, SNOW = `${L}:warmSnowHermitage`, CRANES = `${L}:ashCraneRookery`;
const MILE = `${L}:barefootMile`, FIRE = `${L}:ashenWanderersFire`, BATHS = `${L}:twinBasinBaths`, LEE = `${L}:leeward`, LIGHT = `${L}:falseLightShore`;

export const EMBER_WASTES_SPOTS: Spot[] = [
  {
    id: PILLS,
    people: [
      {
        id: 'gao', name: 'Elder Gao Bai', who: 'Elder of the Thousand Furnaces, to whom the small ones are lent.', look: 'sectElder', offers: [`${PILLS}.contest`],
        lines: [
          { says: 'Thirty furnaces, and they all face the same way. If one of them goes, it goes toward the hill. I had to learn that. There used to be a rose garden.' },
          { says: 'You come back to look at furnaces. I like that in a person. People will tell you that it is unhealthy.', when: [{ met: 'gao', days: 2 }] },
          { says: 'That was a very round bang. No sharp edges on it at all. I have heard only three like it, and I was the first two.', when: [{ did: `${PILLS}.contest` }] },
        ],
        asks: [
          { id: 'first', ask: 'What was your first furnace like?', says: 'Small. Cracked. I keep things in it. Tea. What sort of things? I have just told you, tea.' },
          { id: 'rose', ask: 'Whose rose garden was it?', says: 'Ruolan’s. That is thirty-one years ago. She has forgiven me. She mentions it every spring, so that I may know that it is still forgiven.', when: [{ met: 'gao', days: 2 }] },
        ],
      },
      {
        id: 'pei', name: 'Elder Pei Ruolan', who: 'Elder of the Herb Terraces. She is speaking to a lily.', look: 'oldWoman', offers: [`${PILLS}.glass`],
        lines: [
          { says: 'One moment. She was telling me something. No, she was not. She was leaning.' },
          { says: 'They asked after you. The third bed did, at any rate. The fourth is offended with everybody.', when: [{ did: `${PILLS}.glass` }] },
          { says: 'You have ash in your hair, and there are nine hundred people in this valley, and it is the ones with ash in their hair whom I can tell apart.', when: [{ met: 'pei', days: 3 }] },
        ],
        asks: [{ id: 'bruise', ask: 'You send roots back to Azure, I hear.', says: 'Only the bruised ones. I put a note with them, to say that it was not their fault.' }],
      },
      {
        id: 'ku', name: 'Granny Ku', who: 'Head taster. She has three teeth, and no doubts.', look: 'oldWoman', offers: [`${PILLS}.whose`],
        lines: [
          { says: 'Open. Tongue. You had garlic yesterday, and you were cross about something at breakfast. Sit down.' },
          { says: 'Forty-four years. I have been poisoned nineteen times, and only twice on purpose.', when: [{ met: 'ku', days: 2 }] },
          { says: 'You could do this work. It is steady. You do lose the taste for soup.', when: [{ did: `${PILLS}.whose` }] },
        ],
      },
      {
        id: 'an', name: 'Granny An', who: 'The other taster. She writes down what Granny Ku says.', look: 'oldWoman',
        lines: [
          { says: 'She says ‘mud’, and I write ‘earthy’. She says ‘feet’, and I write ‘mature’. The young ones have to live with it, after all.' },
          { says: 'Between ourselves, I cannot taste a thing. I have not been able to since the winter of the green pills. I watch her ears.', when: [{ met: 'an', days: 3 }] },
        ],
      },
      {
        id: 'huo', name: 'Tian Huo', who: 'An apprentice. Only one of his sleeves is burnt, so he is new.', look: 'discipleMale', hours: [7, 22],
        lines: [
          { says: 'The line for the furnaces goes round the hall and down the steps. If you are standing here you are twelfth. If you go and eat something you are thirty-first.' },
          { says: 'I got a furnace at three this morning. I had been dreaming that I was in the queue, and I was.', hours: [7, 12] },
          { says: 'They let me pull the door that you were carried on. I have not washed my hands.', when: [{ did: `${PILLS}.contest` }] },
        ],
      },
      {
        id: 'rong', name: 'Bai Rong', who: 'She is in her sixth year, and runs the infirmary at night.', look: 'discipleFemale', serves: ['doctor'],
        lines: [
          { says: 'Burns to the left. Blue tongues to the right. If you can see sounds, sit in the middle, and I will come when I have a moment.' },
          { says: 'A good night. Four eyebrows.', hours: [5, 9] },
          { says: 'I failed the same pill forty times, and my mother asked why I did not try another. But by then I knew it so well.', when: [{ met: 'rong', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'failed', name: 'The library of failed recipes', use: 'Take down a book', text: [
        { says: [
          '“Attempt 1: too hot at the start. It cracked. Attempt 2: never let it cool. It sulked. Attempt 3: cooled it at the very end. Chalk. Attempt 4: see Attempt 1.”',
          '“Do not stir it with that spoon.” Under it, in another hand: “Which spoon?” Under it, in a third: “You will know.”',
          'The last page in the book is quite clean but for one line. “It works. I do not know what I did.”',
        ] },
        { says: ['There is a new entry at the back, neatly done, with a drawing of somebody being carried on a door. “Eleventh place,” it says. “Beautifully round.”', '“Attempt 1: too hot at the start. It cracked.” They have underlined that one for you.'], when: [{ did: `${PILLS}.contest` }] },
      ] },
      { id: 'furnaces', name: 'Thirty small furnaces', use: 'Sit down in the third row', seat: 'At night they are banked, and tick as they cool, each in its own time. There is wood in the smell of it, and fire under that.', text: [{ says: ['Each of them has a name chalked on it. “Patience.” “Little Uncle.” “Not This One.”', 'Not This One has the longest queue.'] }] },
      { id: 'beds', name: 'The beds under glass', use: 'Look through the glass', offers: [`${PILLS}.glass`], text: [{ says: ['Flame Heart Lilies in rows, and each has a slip of paper by it, with a name on it, and what it does not like.', '“Draughts.” “Gao Bai.” “Being compared.”'] }] },
    ],
  },
  {
    id: VENTS,
    people: [
      {
        id: 'hou', name: 'Hou', who: 'He collects the rent. He has no eyebrows.', look: 'townsman', offers: [`${VENTS}.spit`, `${VENTS}.booth4`],
        lines: [
          { says: 'A week in a booth is a week in a booth. If it goes up on the second day you do not get the other five back. I do not get anything back either.' },
          { says: 'They did grow again, once. I showed my wife. Then I went to work.', when: [{ met: 'hou', days: 2 }] },
          { says: 'I have got a lizard now. In a box. I set it down on a step in the morning and see whether it wants to stay. It is the first thing I ever learned from anybody up here who had not passed an examination.', when: [{ did: `${VENTS}.spit` }] },
        ],
        asks: [{ id: 'vein', ask: 'Whose vents are they?', says: 'The Hundred Pills’, today. When somebody else holds them I collect for somebody else. I have had four masters, and the same book. I just turn it round and start again from the other end.' }],
      },
      {
        id: 'wen', name: 'Wen Huaijin', who: 'Booth four. He has never lit it.', look: 'scholar',
        lines: [
          { says: 'I am nearly ready. I should like to go over it once more. It would be a pity to be hasty.' },
          { says: 'It is grey, and lopsided, and I have wrapped it in my best handkerchief. I am going in the morning. I have forgotten how to pack for something.', when: [{ chose: `${VENTS}.booth4`, as: 'light' }] },
          { says: 'Thirty-one times! It was a bang, thirty-one times! I had no idea that I should be so bad at it! I have been missing this for a year!', when: [{ chose: `${VENTS}.booth4`, as: 'learn' }] },
          { says: 'I only came back for my hat. We sat in his garden. He told me every bird. I said that I had not made it yet, and he asked me whether I had come all that way to talk about pills.', when: [{ chose: `${VENTS}.booth4`, as: 'go' }] },
        ],
      },
      {
        id: 'luo', name: 'Mistress Yan Suhua', who: 'Booth two. She brews only salves, and very loudly.', look: 'stallholder', hours: [6, 21],
        lines: [
          { says: 'Shut the door, there is a draught! No, you cannot feel it. THEY can.' },
          { says: 'For chilblains. Up here! I know. But I sell them in Kunlun, and there I am a saint.', when: [{ met: 'luo', days: 2 }] },
        ],
      },
      {
        id: 'bu', name: 'Old Bu', who: 'Booth six. He sleeps against the furnace.', look: 'scholar',
        lines: [
          { says: 'Mm? It is not the alchemy. I gave that up. It is my back. There is no bed in the world like this wall.' },
          { says: 'Hou thinks that I am working on something very secret. Do not tell him. He tiptoes. It is so considerate.', when: [{ met: 'bu', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'vein', name: 'The mouth of the ember vein', use: 'Look down it', serves: ['vein'], opens: 'emberVent', text: [{ says: ['Whoever holds this holds the heat under all six booths. There are four seals on the lintel, one over another. The lowest has quite melted. They have never bothered to scrape any of them off.'] }] },
      { id: 'stone', name: 'The flat stone between two vents', use: 'Sit down on it', seat: 'Hot from the left, hot from the right. After a time you leave off being in between, and are only warm. There is a good deal of fire to be learned here.', offers: [`${VENTS}.heat`], text: [{ says: ['It is polished to a shine, in the shape of a great many people.'] }] },
      { id: 'rules', name: 'The rent collector’s board', use: 'Read the rules', text: [{ says: ['“Rent is due on the first. If you are not here on the first because you are on the roof, it is due when you come down.”', '“Eyebrows are your own affair.”', '“Take the pot WITH you.”'] }] },
    ],
    changed: [{ id: 'boothFourSmoke', when: [{ chose: `${VENTS}.booth4`, as: 'learn' }] }, { id: 'boothFourEmpty', when: [{ chose: `${VENTS}.booth4`, as: 'go' }] }],
  },
  {
    id: TOMB,
    people: [{
      id: 'tang', name: 'Tang Shou', who: 'His people had their school here, before the mountain moved.', look: 'oldMan', offers: [`${TOMB}.name`, `${TOMB}.cup`],
      lines: [
        { says: 'I come each year and read what there is of it. It does not take long. ‘Ever Cool.’ Then I eat my lunch.' },
        { says: 'My grandfather told us how they went. Down the hill in their night things, all of them, carrying the cook. She would not leave her pot. It had been on since the day before.', when: [{ met: 'tang', days: 2 }] },
        { says: 'I have told my wife. She did not laugh. She said, ‘Well, it was cool, then.’ It took me a day to see how kind that was.', when: [{ did: `${TOMB}.name` }] },
        { says: 'It hissed! Did you hear it? They will have heard that all the way down.', when: [{ did: `${TOMB}.cup` }] },
      ],
      asks: [
        { id: 'inside', ask: 'Have you ever gone in?', says: 'I put my foot on the top stair once. My boot let go of its sole. I took that for an answer. There are things in there now that like it as it is.' },
        { id: 'masks', ask: 'What are those people in masks doing?', says: 'They think that somebody holy sleeps underneath. Nobody ever slept here. It was a school. There were bells.', when: [{ met: 'tang', days: 2 }] },
      ],
    }],
    things: [
      { id: 'gate', name: 'The sunken gate', use: 'Read the gate', serves: ['dungeon'], opens: 'salamanderTomb', text: [
        { says: ['Two characters stand clear of the rock: “Ever Cool”. The rock below them is black, and stopped in the middle of a wave.', 'Behind the gate a stair goes down into red light. The heat comes up it in breaths.'] },
        { says: ['“The Hall of the Ever Cool Spring.” You can read it now, though nothing more of it is showing than there was before.', 'Behind the gate a stair goes down into red light. It must have been so pleasant, in summer.'], when: [{ did: `${TOMB}.name` }] },
      ] },
      { id: 'flow', name: 'The edge of the old flow', use: 'Look along the edge', text: [{ says: ['In one place it went round a tree. The tree has been gone for a very long time. The hole is still there, with the bark on the inside.'] }] },
    ],
    changed: [{ id: 'wetGate', when: [{ did: `${TOMB}.cup` }] }],
  },
  {
    id: GROTTO,
    people: [
      {
        id: 'shao', name: 'Shao Wei', who: 'Keeper of the list. The list is at present in her boot.', look: 'discipleFemale', offers: [`${GROTTO}.line`],
        lines: [
          { says: 'It opens every eight hours, for as long as it takes to eat a big dinner. If the seal pushes you out you are too strong for it. Do not argue. You cannot win an argument with a door.' },
          { says: 'It is in my boot now. A list wants to be somewhere warm where no one will look.', when: [{ did: `${GROTTO}.line` }] },
          { says: 'People ask what I have seen in there. I have never been. If I went in, who would have the list?', when: [{ met: 'shao', days: 3 }] },
        ],
      },
      {
        id: 'liang', name: 'Big Liang', who: 'A hopeful. He is trying not to look at the door.', look: 'youthMale',
        lines: [
          { says: 'I am not nervous. I have only eaten all my food for the week. It is so that it will not get burnt.' },
          { says: 'I have been in! It was hot! I came straight out again! I am going to stay longer next time. I am going to look at something.', when: [{ met: 'liang', days: 2 }] },
        ],
      },
      {
        id: 'red', name: 'The twin in red', who: 'She was here long before her sister.', look: 'youthFemale',
        lines: [
          { says: 'My sister is always late, so I always come early, so that on the average we are on time.' },
          { says: 'She was early today. I do not know what to do with my face.', when: [{ met: 'red', days: 2 }] },
        ],
      },
      {
        id: 'drum', name: 'The boy with the drum', who: 'Nobody has asked him about the drum.', look: 'youthMale',
        lines: [
          { says: 'It is a drum.' },
          { says: 'All right. If you beat it, it is louder on the side where the rock is thin. So one can hear where it goes on. My mother dug wells. Nobody ever asks.', when: [{ met: 'drum', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'cave', name: 'The grotto', use: 'Stand in the mouth of it', serves: ['realm'], opens: 'crimsonFlame', text: [{ says: ['The floor moves. It is only light, going slowly over the rock from one wall to the other, like the light under a bridge. There is no water.'] }] },
      { id: 'ledge', name: 'A crack going up the rock', use: 'Look up', offers: [`${GROTTO}.nest`], text: [
        { says: ['The crack goes a long way up. At the top there is a ledge, with something black behind it.'] },
        { says: ['You can see the fan from here, if you know. Twelve feathers on a side. The hopefuls have begun to look up at it too, since they saw you do so, and it has made them quieter.'], when: [{ did: `${GROTTO}.nest` }] },
      ] },
      { id: 'stones', name: 'The ring of offering stones', use: 'See what has been offered', text: [{ says: ['Oranges, mostly. A burnt pill. A very small pair of shoes, for luck, one supposes. A note that says, “If I do not come out again, the blue bowl is Mei’s.”', 'There is a tick beside it, in the same hand, and a date a day later.'] }] },
    ],
  },
  {
    id: PAINTER,
    people: [{
      id: 'hui', name: 'Old Hui', who: 'He paints with what falls down.', look: 'oldMan', offers: [`${PAINTER}.greys`, `${PAINTER}.sit`, `${PAINTER}.wall`],
      lines: [
        { says: 'You are standing in it. No, stay. It was too light just there.' },
        { says: 'My brother has gone to look for a mountain. He has painted so many, and he says they were all by way of practice. I told him that I had one hill and a wall, and he could have the hill.', when: [{ met: 'hui', days: 2 }] },
        { says: 'That dusk you caught has gone into the harbour. Left-hand end, under the second boat. Nobody else would know. I say good evening to it.', when: [{ did: `${PAINTER}.greys` }] },
        { says: 'There is a white wall! Look at it! It has no idea.', when: [{ did: `${PAINTER}.wall` }] },
      ],
      asks: [
        { id: 'colour', ask: 'Do you never want red?', says: 'I had red once. A sunset, a whole pot of it. I spent the entire evening looking after it, and never got anything done.' },
        { id: 'glass', ask: 'What is that ruin up the shore?', says: 'It was the glass-blowers’. They wanted the ash off everything. We got on very well: they would bring it to me in buckets, and apologise.' },
      ],
    }],
    things: [
      { id: 'wall', name: 'The long wall', use: 'Walk along it', text: [
        { says: ['Forty metres of shore, in grey: every boat and rope, and each gull with a mind of its own. It has begun at the left and is not done yet at the right.', 'In the middle somebody small is walking along a very long wall, and looking at it.'] },
        { says: ['It is white, but for a yard at the left-hand end, where there is a sea with nothing on it so far.', 'Among all the stones there is one that is newer than the others. You know where that one is.'], when: [{ did: `${PAINTER}.wall` }] },
      ] },
      { id: 'shelf', name: 'A shelf of bowls', use: 'Look into the bowls', text: [{ says: ['Sixty bowls of grey. Every one has a label. “The day it rained at sea.” “Neighbours burning a bed.” “The day after that.” “Do not know, but look at it.”'] }] },
    ],
    changed: [{ id: 'whiteWall', when: [{ did: `${PAINTER}.wall` }] }],
  },
  {
    id: THROAT,
    people: [{
      id: 'ni', name: 'Warden Ni', who: 'She has the chain. She does not say much.', look: 'townswoman', offers: [`${THROAT}.four`, `${THROAT}.nine`],
      lines: [
        { says: 'No.' },
        { says: 'You again.', when: [{ met: 'ni', days: 2 }] },
        { says: 'Four. Yes.', when: [{ did: `${THROAT}.four` }] },
        { says: 'I read what you wrote. I read all of it. There is not much else down there to read.', when: [{ did: `${THROAT}.book` }] },
        { says: 'Sit. There is tea. My mother had this chain, and her uncle. None of us ever said what we thought it was. You never asked. That is why I am saying it.', when: [{ did: `${THROAT}.nine` }] },
      ],
      asks: [
        { id: 'city', ask: 'What do they say about it in the city?', says: 'They say that the rent is lower on this side.', when: [{ met: 'ni', days: 2 }] },
        { id: 'giant', ask: 'Is the Ash Colossus listening as well?', says: 'It has its head on one side. Go and look. It did not use to.', when: [{ did: `${THROAT}.four` }] },
      ],
    }],
    things: [
      { id: 'posts', name: 'The first of nine posts', use: 'Read the post', text: [{ says: ['“Listen,” it says.', 'You listen. It is only the wind. You are quite sure that it is only the wind, and you find that you are standing on the other side of the path.'] }] },
      { id: 'book', name: 'The listening book', use: 'Turn the pages', offers: [`${THROAT}.book`], seat: 'It is the deepest place in the land where anybody ever put a chair. The heat goes through you, and out, and in.', hidden: { until: [{ did: `${THROAT}.four` }], hint: 'A path goes down behind the chain. You would have to be let by.' }, text: [
        { says: ['Page upon page of strokes, in bundles of five, two hundred years of them, by seven hands. The first of them wrote small and even. There was a whole finger’s breadth between two strokes.', 'By the last page they touch.'] },
        { says: ['Your own line is the last. You count along it. Somebody has drawn a neat box round it, and written the date, and “kept by a friend”.'], when: [{ did: `${THROAT}.book` }] },
      ] },
    ],
  },
  {
    id: SNOW,
    people: [
      {
        id: 'jiran', name: 'Mother Jiran', who: 'She has swept this path for thirty years.', look: 'oldWoman', offers: [`${SNOW}.sweep`, `${SNOW}.quiet`],
        lines: [
          { says: 'Mind the edge. White that way, grey that way, people in the middle.' },
          { says: 'A learned man came up to ask what it means. I gave him the broom. He stayed for a month. He went away without asking, and he has very good shoulders now.', when: [{ met: 'jiran', days: 2 }] },
          { says: 'You did not say anything all day, and you were very interesting.', when: [{ did: `${SNOW}.quiet` }] },
        ],
        asks: [{ id: 'letters', ask: 'Who writes to you up here?', says: 'The abbot in Cloudsaddle. He sends a sheet of paper with nothing on it. We send one back. We have been arguing about it for years.' }],
      },
      {
        id: 'shaoyan', name: 'Sister Shaoyan', who: 'She has the kitchen, and cold fingers.', look: 'oldWoman', offers: [`${SNOW}.stove`], serves: ['bed'],
        lines: [
          { says: 'There is a cell free, with a door that shuts, if you lift it. Soup is when it is hot. So far this has mostly been in summer.' },
          { says: 'He does the stove every morning now. I lie there and listen to him not being afraid. It takes him quite some time.', when: [{ did: `${SNOW}.stove` }] },
        ],
        asks: [{ id: 'hands', ask: 'Ask about her hands', says: 'Warm! Feel. I held that cup of yours once, for as long as it takes to boil an egg, and they have not gone back since. I have begun to make bread. It would never rise for me. It took one touch, and shivered.', when: [{ used: 'fallenBattlefield:parleyTable.message' }, { chose: 'fallenBattlefield:parleyTable.message', as: 'hill' }] }],
      },
      {
        id: 'zeng', name: 'Zeng Lu', who: 'He burnt down a street once. He chops wood very small.', look: 'townsman',
        lines: [
          { says: 'I do the buckets. They are full. They were full an hour ago as well. I like to know.' },
          { says: 'The street sent me a letter. They have a better one now, with a drain. They wrote that I should not feel I had to come and look at it.', when: [{ met: 'zeng', days: 2 }] },
          { says: 'It is such a small thing, in there. I had it in my head the size of a street.', when: [{ did: `${SNOW}.stove` }] },
        ],
      },
      {
        id: 'wuchen', name: 'Sister Wuchen', who: 'She is the youngest but one, and tells stories.', look: 'townswoman',
        lines: [
          { says: 'There was a carter who asked one of us the way, and she was under the vow, so she pointed. He is a very good friend of ours now. He goes the wrong way every spring.' },
          { says: 'You knew a better end to that one. I saw it go across your face! You may tell me now. No. I should rather wonder.', when: [{ did: `${SNOW}.quiet` }] },
        ],
      },
      {
        id: 'kong', name: 'Sister Kong', who: 'She is under the vow.', look: 'townswoman',
        lines: [
          { says: 'She looks at you, and at the sky, and holds out a cup. It is not for the snow. It is for you.' },
          { says: 'She points at you, and then at the broom, and raises her eyebrows as far as they will go.', when: [{ did: `${SNOW}.sweep` }] },
        ],
      },
      {
        id: 'guan', name: 'Old Sister Guan', who: 'She rings the bell, and has fallen asleep beside it.', look: 'oldWoman',
        lines: [
          { says: 'I was not asleep. I was listening to whether it wanted ringing.' },
          { says: 'They offered to clean out the ash. I said, and have it go ‘bong’, like all the rest?', when: [{ met: 'guan', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'bell', name: 'The bell with ash in it', use: 'Knock on it', text: [{ says: ['“Tock,” says the bell.', 'It is the sound of a door being shut by somebody considerate.'] }] },
      { id: 'floor', name: 'The warm floor of the hall', use: 'Sit down with the others', seat: 'Snow on one window, ash on the other, and a warm floor. Nobody comes to tell you how you are doing.', text: [{ says: ['There are nine cushions in the hall. Five are worn in the middle. One is quite new, and stands a bit nearer to the door.'] }] },
    ],
    changed: [{ id: 'kitchenSmoke', when: [{ did: `${SNOW}.stove` }] }],
  },
  {
    id: CRANES,
    people: [{
      id: 'que', name: 'Lin Que', who: 'She counts them. She is thirteen, and has a hide.', look: 'youthFemale', hours: [4, 20], offers: [`${CRANES}.egg`, `${CRANES}.count`, `${CRANES}.leaving`],
      lines: [
        { says: 'Down. Lower. You have a very loud hat.' },
        { says: 'My father thinks that I am apprenticed to a coppersmith. I am, too, in the afternoons.', when: [{ met: 'que', days: 2 }] },
        { says: 'It has hatched, yours. It is the one that keeps walking off toward the hot end. I do not know whom it takes after.', when: [{ did: `${CRANES}.egg` }] },
        { says: 'Some of them come back early, to quarrel over the good nests. Then for half the year I tell everybody that I hate the noise.', when: [{ did: `${CRANES}.leaving` }] },
      ],
      asks: [
        { id: 'where', ask: 'Where do they go in the winter?', says: 'To the marsh in Blackwind. I have never seen it. I asked a carter what it was like, and he said, ‘Wet, and full of birds.’ I have got that written down.' },
        { id: 'eat', ask: 'Do people not hunt them?', says: 'A man came with a bow once. They all stood up. He said afterwards that it was like walking in late to a temple.' },
        { id: 'white', ask: 'Ask about the white crane’s feather', says: 'Yours have got a page of their own now. ‘Sixty, and one who was late.’ My father wanted to know why a coppersmith should have to go to Cloudpiercer. I told him that it was for the copper.', when: [{ used: 'cloudpiercer:needleRoost.flight' }] },
        { id: 'stick', ask: 'Tell her who is on the middle chimney', says: '“On a chimney?” says Lin Que. “And he had the stick? The SAME stick?” She writes it down. Then she puts her hat over her face, and her shoulders shake for a little while.', when: [{ used: `${L}:ashCraneRookery.leaving` }] },
      ],
    }],
    things: [
      { id: 'hide', name: 'A hide of woven ember wood', use: 'Look out through the slit', seat: 'You must not move, and there is always a wind. After a while you can tell where it has come from.', text: [{ says: ['Forty nests, and on every one of them somebody long and grey is explaining something to the neighbours.', 'It smells of fish, and of eggs, and of a girl’s lunch.'] }] },
      { id: 'book', name: 'The count book', use: 'Read a page', text: [
        { says: ['“Nest 4: he brought a stick. She did not want it. Nest 4: he brought another stick. Nest 4: same stick.”', '“Nest 22: quiet. Nest 23: not quiet, about nest 22.”'] },
        { says: ['“Nest 9: moved, one arm. Mother angry, then not.” There are two names at the bottom of that page, and yours has a small crane drawn next to it, looking sideways.'], when: [{ did: `${CRANES}.egg` }] },
      ] },
    ],
  },
  {
    id: MILE,
    people: [
      {
        id: 'jiao', name: 'Old Jiao', who: 'He has terrible feet, and shows them to everybody.', look: 'oldMan', offers: [`${MILE}.two`, `${MILE}.six`],
        lines: [
          { says: 'Look at this one! That was sixty years ago! And that toe has no feeling in it, and I will tell you how I found out: a dog told me!' },
          { says: 'They sent me a pupil from Willow Staff Hall who could stand on one leg for a day. ‘Very good,’ I said. ‘Which one?’ He had never thought about it.', when: [{ met: 'jiao', days: 2 }] },
          { says: 'You sweated on the stones of Willowmere for a week, for that old fox Qiu, did you not? I can tell by your heel. He teaches them to put it down as if they were paying.', when: [{ did: 'willowmere:willowStaffHall.week' }] },
          { says: 'Sixth flag! Sit down, sit down, not there, that is my tub.', when: [{ did: `${MILE}.six` }] },
        ],
        asks: [{ id: 'why', ask: 'What is it good for?', says: 'When your feet are cooking, there is one thing you cannot do, and that is think about next year. I have people coming here from as far as the coast in order not to think about next year.' }],
      },
      {
        id: 'duan', name: 'Duan Xiaoshi', who: 'His best pupil. She walks to the fifth flag, and back.', look: 'youthFemale', offers: [`${MILE}.stop`],
        lines: [
          { says: 'The third step is the worst. You have found out by then that it is not going to be like the second.' },
          { says: 'There is a seventh flag. I am going to see what is out there. A bird went over yesterday and did not turn round, so there must be something.', when: [{ chose: `${MILE}.stop`, as: 'sit' }] },
          { says: 'He told me that he has never sat on it. I went and dusted it. It seemed only polite.', when: [{ chose: `${MILE}.stop`, as: 'back' }] },
          { says: 'I tell it good morning now. ‘Good morning, fear,’ I say. It walks along with me quite nicely, and it has got no shoes on either.', when: [{ chose: `${MILE}.stop`, as: 'tell' }] },
        ],
      },
      {
        id: 'hong', name: 'Hong', who: 'The youngest pupil. He is at the first flag.', look: 'youthMale',
        lines: [
          { says: 'I am at the first flag. I have been at the first flag since the spring. I know everything there is to know about the first flag.' },
          { says: 'Second flag! The day before yesterday! I am back at the first today. I came to tell it.', when: [{ met: 'hong', days: 3 }] },
          { says: 'I look at yours every morning. When it flaps, it is a day for standing still. When it hangs down, I go. I know everything there is to know about the second flag now.', when: [{ used: `${L}:barefootMile.six` }] },
        ],
      },
      {
        id: 'xing', name: 'Mo Xing', who: 'A pupil. She came to look after her brother, and overtook him.', look: 'youthFemale',
        lines: [
          { says: 'I only came to carry his things. He wanted to be a hero. I wanted to know what the fuss was about. I am at the fourth.' },
          { says: 'He is at the second. We do not mention it. I walk behind him as far as that, and then I have to do up my trousers, or something.', when: [{ met: 'xing', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'flags', name: 'The first flag', use: 'Read the names', text: [
        { says: ['There are hundreds of names on it, one on top of another. It is the only flag that everybody has reached.', 'Down in the corner it says “Jiao”, in a child’s hand.'] },
        { says: ['There are hundreds of names on it, and yours has gone in between a magistrate’s and somebody’s called Duckling.', 'On the sixth, if you shade your eyes, there are five.'], when: [{ did: `${MILE}.six` }] },
      ] },
      { id: 'hut', name: 'The start hut', use: 'Look at the shelf', text: [{ says: ['The shelf is for shoes. There is a pair on it with cobwebs, very good ones, blue silk. “He is coming back for them,” says a label. It has faded.'] }] },
      { id: 'bench', name: 'The bench at the end', use: 'Sit down', seat: 'The heat comes up through the ground here from a long way below. Your feet are on it, and the rest of you is in the shade.', hidden: { until: [{ did: `${MILE}.six` }], hint: 'A bench stands a long way out on the hot ground, beyond the last flag.' }, text: [{ says: ['It is a plain bench. Somebody has carved into the arm, small and neat, “worth it”, and somebody else, later, has added a question mark.'] }] },
    ],
    changed: [{ id: 'seventhFlag', when: [{ chose: `${MILE}.stop`, as: 'sit' }] }],
  },
  {
    id: FIRE,
    people: [
      {
        id: 'cinder', name: 'Uncle Cinder', who: 'He was a schoolmaster. They all still sit up when he coughs.', look: 'oldMan', offers: [`${FIRE}.watch`],
        lines: [
          { says: 'You have a sword on, and you have not touched it. Then you may come up to the fire. Take the end with no smoke. It is a bad end, it is where we put visitors.' },
          { says: 'One gives them a mask and tells them that they are nobody now. You cannot think what a relief it is, at nineteen.', when: [{ did: `${FIRE}.masks` }] },
          { says: 'That is the end without the smoke, today. We have moved the log.', when: [{ did: `${FIRE}.watch` }] },
        ],
        asks: [
          { id: 'why', ask: 'Why is the fire never let out?', says: 'We used to be sworn to a fire that would burn up the world. I thought that they had better have one which only does soup.' },
          { id: 'way', ask: 'Is there a way round the Salamander Vents?', says: 'By the river, under the bank, where the alder has come down. Keep the water on your left hand. We went in by it, and we came out by it, and none of those who are still in there ever look on that side. They do not like to see it.', when: [{ did: `${FIRE}.watch` }] },
        ],
      },
      {
        id: 'mei', name: 'Mei', who: 'She sews. She has a chair with its back to the masks.', look: 'townswoman', offers: [`${FIRE}.hunter`],
        lines: [
          { says: 'If you have anything torn, give it here. It steadies my hands.' },
          { says: 'He said, in the spring. The river goes down in the spring. I have been counting on a bit of thread.', when: [{ chose: `${FIRE}.hunter`, as: 'here' }] },
          { says: 'The one in the mask is dead, you told him. I lay awake over that. I would have liked it to be true, and you said it as if you knew her.', when: [{ chose: `${FIRE}.hunter`, as: 'gone' }] },
          { says: 'He takes his soup without salt. We do not talk. He asked me on the fourth night what the stitch was called. I showed him.', when: [{ chose: `${FIRE}.hunter`, as: 'sit' }] },
        ],
        asks: [{ id: 'stone', ask: 'Tell her where the drawing is', says: '“Under a stone?” says Mei. “One like all the others?” She threads a needle. It takes her two tries. “Then I need not go on being careful of her,” she says.', when: [{ used: `${L}:ashenWanderersFire.hunter` }, { chose: `${L}:ashenWanderersFire.hunter`, as: 'gone' }] }],
      },
      {
        id: 'gan', name: 'Gan', who: 'He was a baker.', look: 'townsman',
        lines: [
          { says: 'You cannot get bread in the Wastes. You get something flat. We have ours from Twin Ropes, and I pay for it, and take it apart, and say nothing.' },
          { says: 'The east bank bakes it too fast, and the west bank too long. If they would talk to each other for one morning, it would be the best loaf in the land.', when: [{ met: 'gan', days: 2 }] },
        ],
      },
      {
        id: 'yuan', name: 'Yuan', who: '“I was ninth,” he says.', look: 'townsman',
        lines: [
          { says: 'I was ninth.' },
          { says: 'The other eight had names too. I am the only one now who knows all of them. So I have to look both ways, crossing a road.', when: [{ met: 'yuan', days: 3 }] },
        ],
      },
      {
        id: 'doudou', name: 'Doudou', who: 'She is six, and was born here.', look: 'childGirl',
        lines: [
          { says: 'Those are the faces. We do not play with the faces.' },
          { says: 'Who were YOU? Were you a baker? You could be a baker. Gan would like that. He has nobody to talk to about crust.', when: [{ did: `${FIRE}.masks` }] },
        ],
      },
    ],
    things: [
      { id: 'masks', name: 'A row of masks', use: 'Look at them', offers: [`${FIRE}.masks`], text: [
        { says: ['There are thirty-one masks on the string, and sixteen people at the fire. You do not ask. An old man sees you counting. “Some of them went home,” he says. “Some of them went back.”'] },
        { says: ['There is a gap at the end of the string. Nobody has moved the others up.'], when: [{ chose: `${FIRE}.hunter`, as: 'gone' }] },
        { says: ['At the end of the string hangs a sheet of paper, folded in four. The wind turns it round, and round again.'], when: [{ chose: `${FIRE}.hunter`, as: 'sit' }] },
      ] },
      { id: 'fire', name: 'The fire', use: 'Sit down on the log', seat: 'They make room without looking at you. What everybody here did is in the fire too, and it is kept going, so that nobody has to hold it.', text: [{ says: ['It has a ring of river stones round it. There is a stone for each of them, and a new one that is still wet.'] }] },
    ],
    changed: [{ id: 'maskGone', when: [{ chose: `${FIRE}.hunter`, as: 'gone' }] }, { id: 'paperMask', when: [{ chose: `${FIRE}.hunter`, as: 'sit' }] }],
  },
  {
    id: BATHS,
    people: [
      {
        id: 'nuan', name: 'Auntie Nuan', who: 'She keeps the Baths, and the towels, strictly.', look: 'stallholder', serves: ['restaurant'], offers: [`${BATHS}.bathe`, `${BATHS}.pipe`],
        lines: [
          { says: 'Boots there. Sword there. The good towels are for people who hang them up again, so you will have the other sort.' },
          { says: 'My husband went to look for the place where the hot water comes from. He writes. It is hot there, he says.', when: [{ met: 'nuan', days: 2 }] },
          { says: 'That is your nail. If somebody hangs a towel on it, you come and tell me.', when: [{ did: `${BATHS}.pipe` }] },
        ],
        asks: [{ id: 'elder', ask: 'Who is that in the corner?', says: 'A dealer in turnips. And if you want to stay in my bath house, that is what he is.' }],
      },
      {
        id: 'turnip', name: 'The gentleman with the good towel', who: 'He says that he deals in turnips.', look: 'oldMan', hours: [15, 23], offers: [`${BATHS}.talk`],
        lines: [
          { says: 'A fine year for turnips. They are... round.' },
          { says: 'I have been reading about them. Did you know that there are nineteen kinds? I might really take it up.', when: [{ met: 'turnip', days: 2 }] },
          { says: 'I leave my supper because I do not care for it. I should like that to be known. Among turnip people.', when: [{ chose: `${BATHS}.talk`, as: 'supper' }] },
          { says: 'I have bought a better beard. This one does not float. It sinks. I do not know which is worse.', when: [{ chose: `${BATHS}.talk`, as: 'beard' }] },
        ],
      },
      {
        id: 'qiang', name: 'Qiang', who: 'A miner on his day off. Most of the black has come out.', look: 'farmer',
        lines: [
          { says: 'You go in black and come out pink, and your wife does not know you. She has to ask you something.' },
          { says: 'We said to him about the salve. Well, we said it to the ceiling. The ceiling has been very good about it.', when: [{ chose: `${BATHS}.talk`, as: 'true' }] },
        ],
      },
      {
        id: 'tian', name: 'Lao Tian', who: 'A miner. He is here for his hands.', look: 'farmer',
        lines: [
          { says: 'I come for the cold one. All of them think that you come for the hot. When you have been in the mountain for forty years, it is cold that you dream about.' },
          { says: 'You sit on the wall in the middle, one leg in each. Nobody tells you to do it. One day you are just sitting there.', when: [{ met: 'tian', days: 2 }] },
          { says: 'When it is bad down there, I say it to myself. ‘The Hall of the Ever Cool Spring.’ Then the man next to me says it. It has gone down three galleries by now, and not one of them knows what it is. It works all the same.', when: [{ used: `${L}:salamandersEmberTomb.name` }] },
        ],
      },
      {
        id: 'shui', name: 'Shuisheng', who: 'A miner. He is new, and has kept his socks on.', look: 'farmer',
        lines: [
          { says: 'Is one supposed to take everything off? They said to look at what the others do, and they are all looking at the ceiling.' },
          { says: 'I took them off. Nobody said a word. Then Lao Tian said, ‘Well done,’ and the entire bath said it.', when: [{ met: 'shui', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'wall', name: 'The wall between the pools', use: 'Sit down, one leg in each', seat: 'Hot on the left hand, cold on the right, and you in the middle, belonging to neither. The two of them have been at this for a long time.', text: [
        { says: ['The wall is a hand wide. On one side steam goes up, and on the other a skin of cold lies on the water. Where they meet, over the wall, there is a very small private rain.'] },
      ] },
      { id: 'nails', name: 'The row of nails', use: 'Look at the towels', text: [
        { says: ['Every miner has a nail, and a towel on it with his mark. A shovel. A fish. Two fish. One of the nails has a clean towel on it that nobody uses, and they all go round it.'] },
        { says: ['A shovel. A fish. Two fish. And between them your own, with a towel on it, folded over exactly as the others are.'], when: [{ did: `${BATHS}.pipe` }] },
        { says: ['A shovel. A fish. Two fish. And between them your own, and there is a mark on the towel now. They have sewn it on: a short pipe, with a drip. The drip was put to the vote.'], when: [{ used: `${L}:twinBasinBaths.pipe` }] },
      ] },
    ],
    changed: [{ id: 'ninthNail', when: [{ did: `${BATHS}.pipe` }] }],
  },
  {
    id: LEE,
    people: [
      {
        id: 'jing', name: 'Qu Jing', who: 'Grower. She has not raised her voice since she was four.', look: 'townswoman', offers: [`${LEE}.batch`],
        lines: [
          { says: 'You need not shout. Oh. You were not shouting. I am sorry. That is just what people are like.' },
          { says: 'I went over the ridge to Kunlun once, for salt. There was a wind there. I thought that it was somebody. I kept turning round to answer.', when: [{ met: 'jing', days: 2 }] },
          { says: 'I hung your basket up with ours. It is the one that creaks. We like to hear it.', when: [{ did: `${LEE}.batch` }] },
        ],
      },
      {
        id: 'biyun', name: 'Bi Yun', who: 'She keeps the tea house, and sets the cups down on felt.', look: 'teaMaster', serves: ['teahouse'], offers: [`${LEE}.pans`, `${LEE}.side`],
        lines: [
          { says: 'Sit anywhere. That one creaks. That one creaks as well. This one is nice.' },
          { says: 'There was a poet here who wished to write about the silence. He asked everybody about it, all day long. In the end somebody had to have a word with him. It was a very small one.', when: [{ met: 'biyun', days: 2 }] },
          { says: 'The entire village knows how you did with the four cups. I did not tell them. I only breathed in.', when: [{ did: `${LEE}.side` }] },
        ],
        asks: [{ id: 'ship', ask: 'Who buys the tea?', says: 'It goes over to Keelrest, and they ship it. They had a sailor up here to fetch it once. He has apologised in writing.' }],
      },
      {
        id: 'mo', name: 'Grandmother Mo', who: 'She is deaf, and ninety, and cannot see why everybody whispers.', look: 'oldWoman',
        lines: [
          { says: 'WHAT DID YOU SAY? SPEAK UP! NOBODY SPEAKS UP HERE!' },
          { says: 'I LIKE YOU! YOU MOVE YOUR MOUTH! THESE OTHERS ARE ALL SULKING ABOUT SOMETHING!', when: [{ met: 'mo', days: 2 }] },
          { says: 'I HEARD THOSE PANS! IT WAS LOVELY!', when: [{ did: `${LEE}.pans` }] },
        ],
      },
      {
        id: 'luoluo', name: 'Luoluo', who: 'He is seven, and hums without knowing it.', look: 'childBoy',
        lines: [
          { says: 'Mm, mm, mm. Was I? Sorry.' },
          { says: 'Teacher says that if I must, I should do it out by the spring. The spring does it too. Nobody tells the spring.', when: [{ met: 'luoluo', days: 2 }] },
          { says: 'I did the whole of it for Grandfather, with the front on. He put down his broom. He said, ‘She always came in at the middle.’ He said that it was because he was talking.', when: [{ used: 'redDust:redOrgan.swifts' }] },
        ],
      },
      {
        id: 'zhen', name: 'Old Zhen', who: 'He sees to the shrine at the spring.', look: 'oldMan',
        lines: [
          { says: 'It is to the god of nothing in particular. He asks for very little. I bring him some.' },
          { says: 'My wife hummed. The boy has the very same tune, and he never met her. I sweep up near the spring rather often.', when: [{ met: 'zhen', days: 3 }] },
        ],
      },
    ],
    things: [
      { id: 'bushes', name: 'The oldest bushes', use: 'Sit down between them', seat: 'Not a leaf moves. You would think that nothing was going on, but it is all going on, inside the wood, at its own pace.', text: [{ says: ['They come up to your chin and are older than the village. Somebody dusts them.'] }] },
      { id: 'loft', name: 'The withering loft', use: 'Breathe in', text: [{ says: ['Leaves lie on trays up to the roof, going limp. It smells of grass, and further in of apples, and at the very back, where last week’s is, of somebody’s good coat.'] }] },
      { id: 'sign', name: 'A sign at the edge of the village', use: 'Read the sign', text: [
        { says: ['“Welcome,” it says, in letters so small that you have to go right up to it. By then you have stopped talking.'] },
        { says: ['“Welcome.” Underneath, smaller still, somebody has added: “It was only the once, and there were eleven of them.”'], when: [{ did: `${LEE}.pans` }] },
      ] },
    ],
  },
  {
    id: LIGHT,
    people: [
      {
        id: 'zhong', name: 'Crab Zhong', who: 'It is his beach, he says.', look: 'townsman',
        lines: [
          { says: 'We are a harbour. We have got a light, and people come in. It is not our fault what they come in on.' },
          { says: 'Lamp went out. It does that. It is the damp. Fourteen men, and every one of them says it is the damp.', when: [{ did: `${LIGHT}.lamp` }] },
          { says: 'I had two sharp lads here. Now I have twelve who can lift things. I cannot even tell you how many bales we had. That was the boy.', when: [{ did: `${LIGHT}.two` }] },
        ],
        asks: [{ id: 'bell', ask: 'Do you hear the harbour bell from here?', says: 'At dusk, when the wind is right. Once for every boat. We used to count it and look at each other. Then we stopped looking at each other.' }],
      },
      {
        id: 'pan', name: 'Xu Pan', who: 'He pushes the beacon.', look: 'porter', offers: [`${LIGHT}.two`],
        lines: [
          { says: 'Do not stand there, that is where the left wheel goes.' },
          { says: 'It went out last night. I was awake. I heard you say that it was not his turn. I lay there, and I thought, no, it is not mine either.', when: [{ did: `${LIGHT}.lamp` }] },
          { says: 'I only came back to tell the others that there is work in Keelrest. You push a ship, and it goes down into the water, and everybody cheers. It is the same push.', when: [{ did: `${LIGHT}.two` }] },
        ],
      },
      {
        id: 'dian', name: 'A-Dian', who: 'He writes the ledger. He is fifteen.', look: 'porter',
        lines: [
          { says: 'Sixty bales, one parrot, a clock. I write it all down. If one writes it all down, it is only a list.' },
          { says: 'I write down who it belonged to as well. They never asked me to do that. It is in the margin, very small.', when: [{ did: `${LIGHT}.lamp` }] },
          { says: 'They have me counting planks. Then I say how many there are, and they go and build something with it. I cannot get used to it.', when: [{ did: `${LIGHT}.two` }] },
        ],
      },
      {
        id: 'bo', name: 'The one on watch', who: 'He does not know whether it is his turn.', look: 'townsman',
        lines: [
          { says: 'I am on the watch. Or it is after me. There is a list, but I cannot read it, and I did not like to say.' },
          { says: 'I used to have a boat. She came in here. They gave me a dry shirt, and nobody told me to go.', when: [{ met: 'bo', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'beacon', name: 'A lamp on wheels', use: 'Look it over', offers: [`${LIGHT}.lamp`], text: [
        { says: ['It is a proper harbour lamp, brass, with a good lens. “Harbour Board” is written on it, and the name of a town that must be missing it. Two ruts go from here to the worst of the rocks.'] },
        { says: ['The wick has been pinched off short. Someone has hung a lantern on it instead. From the sea it must look like what it is: a man on a beach with a lantern.'], when: [{ did: `${LIGHT}.lamp` }] },
      ] },
      { id: 'heads', name: 'A row of figureheads', use: 'Walk along the row', text: [
        { says: ['Eleven of them, up to the chest in sand: ladies, a dragon, a merchant with his hand on his heart. There are shirts drying on them. They are all looking out to sea.'] },
        { says: ['The shirts are gone. Somebody has scrubbed the merchant’s face.'], when: [{ did: `${LIGHT}.two` }] },
      ] },
    ],
    changed: [{ id: 'beaconOut', when: [{ did: `${LIGHT}.lamp` }] }, { id: 'emptyStore', when: [{ did: `${LIGHT}.two` }] }],
  },
];
