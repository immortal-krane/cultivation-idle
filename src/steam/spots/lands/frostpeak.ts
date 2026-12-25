// The new places of the Frostpeak Range: who is there, what they say, and what can be walked up to. The owner said yes to them on 25 December 2026 (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). What is done there is tasks/lands/frostpeak.ts.
import type { Spot } from '../types';

const L = 'frostpeak';

export const FROSTPEAK_SPOTS: Spot[] = [
  {
    id: `${L}:nineHundredthStep`,
    people: [
      {
        id: 'zuo', name: 'Uncle Zuo', who: 'A stonecutter. He sweeps nine hundred steps, from the top, because of the way that dust goes.', look: 'oldMan', offers: [`${L}:nineHundredthStep.last`],
        lines: [
          { says: 'Mind the forty-third. It had cracked, and my grandfather cut a new one in the week that he was married. It slopes.' },
          { says: 'You have been to the top. Was there any dust?', when: [{ did: `${L}:nineHundredthStep.nine` }] },
          { says: 'I cut that word again this morning. Only to freshen it. My hand went round it as if it knew the way.', when: [{ did: `${L}:nineHundredthStep.last` }] },
        ],
        asks: [{ id: 'mark', ask: 'Whose is the mark on the risers?', says: 'A square with a bird’s foot in it. He did the Cloud-Washing Steps as well, down in the hills. That was for money. You can tell. They finish.' }],
      },
      {
        id: 'lian', name: 'Xue Lian', who: 'An outer disciple of Azure Cloud. She comes at dawn, in secret, and so does somebody else.', look: 'discipleFemale', hours: [4, 8],
        lines: [
          { says: 'I come here to be by myself. So does Fatty Peng. We have both been coming here to be by ourselves for a month.' },
          { says: 'Two hundred and sixty. He did two hundred and sixty-one, and then he lay on it. I gave him my water. He was in the way.', when: [{ met: 'lian', days: 2 }] },
        ],
      },
      {
        id: 'peng', name: 'Fatty Peng', who: 'The somebody else.', look: 'discipleMale', hours: [4, 8],
        lines: [
          { says: 'Shh. I am asleep. If she asks, I was going up, and I was asleep.' },
          { says: 'It is odd. I am not at all better at it than I was. But I used to have to be shouted out of bed.', when: [{ met: 'peng', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'stair', name: 'The foot of the stair', use: 'Look up', offers: [`${L}:nineHundredthStep.three`, `${L}:nineHundredthStep.nine`], text: [{ says: ['It goes straight up a bare spur, and it does not get narrower with distance. He allowed for that, and made each step a hair wider than the last.'] }] },
      { id: 'tools', name: 'His tools', use: 'Look at them', text: [{ says: ['They hang in order of size, with a line drawn round each. One of the lines is empty. It is the shape of a small hammer, and beside it, in very old chalk: “Lent. To my brother. 1st month.”'] }] },
      { id: 'top', name: 'The nine hundredth step', use: 'Sit down', hidden: { until: [{ did: `${L}:nineHundredthStep.nine` }] }, text: [{ says: ['It is no wider than a bench, and it is worn hollow in the middle, where he sat.'] }], seat: 'It is not heaven. It is a lot of sky, though, and nobody is using it.' },
    ],
  },
  {
    id: `${L}:fieldOfUnreturnedSwords`,
    people: [{
      id: 'hong', name: 'Keeper Hong', who: 'The sect put him here because he once dropped the Sect Master’s tea.', look: 'guard', hours: [6, 20], offers: [`${L}:fieldOfUnreturnedSwords.tags`, `${L}:fieldOfUnreturnedSwords.hum`],
      lines: [
        { says: 'You can look at them. You can talk to them. If you take one, I have to run after you, and it is all bog.' },
        { says: 'Nine out of ten of them were perfectly all right, you know. The people. They walked home, very quietly, by the back gate.', when: [{ did: `${L}:fieldOfUnreturnedSwords.tags` }] },
        { says: 'It was the bent one last night. I got there in time. I did not know what to say to it, so I told it about my sister.', when: [{ did: `${L}:fieldOfUnreturnedSwords.hum` }] },
      ],
      asks: [{ id: 'lin', ask: 'Who comes to look at them?', says: 'Lin Tian does. He is very good, that boy, he has never fallen off anything. He stands there with his hands behind his back and looks at the ones that belonged to people who had.' }],
    }],
    things: [
      { id: 'rows', name: 'Three hundred swords in the moss', use: 'Walk the rows', text: [{ says: ['Each one has a tag tied under the guard. “Slipped.” “Was waving.” “Sneezed.” “Said, Watch this.” Eight of them say that.'] }] },
      { id: 'incense', name: 'The incense stand', use: 'Sit by it', text: [{ says: ['There is a tin of incense, and a tin of rust oil. The rust oil is nearly empty.'] }], seat: 'You think about falling. It does not seem to be the worst thing that a person can do in the air.' },
    ],
  },
  {
    id: `${L}:listeningBladeRetreat`,
    people: [
      {
        id: 'pei', name: 'Pei Song', who: 'The attendant. He has not spoken above a whisper since he was sixteen, and writes everything on a slate.', look: 'discipleMale', offers: [`${L}:listeningBladeRetreat.tea`, `${L}:listeningBladeRetreat.bout`, `${L}:listeningBladeRetreat.cell`],
        lines: [
          { says: 'He holds up the slate. “Is it about the noise?” it says. You had not made any noise. He turns it over. “No,” it says on the back. “It would be about the noise.”' },
          { says: 'He holds up the slate. “You came back. He said it would be you. He said that you hum when you go uphill.”', when: [{ did: `${L}:listeningBladeRetreat.tea` }] },
          { says: 'He looks at the paper door, which is open by a finger. “Pei Song,” says Pei Song, aloud, very quietly, to see whether it still works.', when: [{ did: `${L}:listeningBladeRetreat.question` }] },
        ],
        asks: [{ id: 'how', ask: 'How did you come to be here?', says: 'He fills the whole slate. “Senior Sister Qiu Lan sent me with a letter,” it says. “He said through the door, That one can wait. He meant the letter.”' }],
      },
    ],
    things: [
      { id: 'door', name: 'The paper door', use: 'Stand in front of it', offers: [`${L}:listeningBladeRetreat.question`], text: [{ says: ['There is a shape behind it, sitting up straight. After a moment the shape moves a little to one side, so as not to be stared at.'] }, { says: ['The door stands open by the breadth of a finger. A draught comes out, with a smell of ink, and of somebody who has had nine years to get tired of his own cooking.'], when: [{ did: `${L}:listeningBladeRetreat.question` }] }] },
      { id: 'floor', name: 'The practice floor', use: 'Sit where the wall is not', text: [{ says: ['The boards are polished in two places only, a sword’s length apart. Beyond them there is air, and then a stair on a far ridge that does not arrive anywhere.'] }], seat: 'The wind comes up over the edge of the boards. Behind you, on the other side of the paper, somebody turns a page.' },
    ],
    changed: [{ id: 'paperDoorAjar', when: [{ did: `${L}:listeningBladeRetreat.question` }] }],
  },
  {
    id: `${L}:courtOfTheKangFamily`,
    standing: [
      [{ did: `${L}:courtOfTheKangFamily.letter` }],
      [{ did: `${L}:courtOfTheKangFamily.table` }, { met: 'grandmother', days: 2 }],
      [{ did: `${L}:courtOfTheKangFamily.yard` }],
      [{ did: `${L}:courtOfTheKangFamily.cousins` }],
    ],
    people: [
      {
        id: 'lin', name: 'Steward Lin', who: 'He keeps the gate, the keys, and the seating plan.', look: 'porter', offers: [`${L}:courtOfTheKangFamily.letter`, `${L}:courtOfTheKangFamily.table`],
        lines: [
          { says: 'Welcome to the gate.' },
          { says: 'Welcome to the yard. The small ones will want to look at your horse’s teeth. Let them. If you have no horse, they will look at yours.', when: [{ standing: 1 }] },
          { says: '“I no longer write you down. That is to say, I have written you down as ‘furniture’. It is the highest thing we have for people who were not born here.”', when: [{ standing: 4 }] },
        ],
      },
      {
        id: 'master', name: 'Old Master Kang', who: 'He is head of the family until the spring, and has said so every spring.', look: 'oldMan', offers: [`${L}:courtOfTheKangFamily.cousins`],
        lines: [
          { says: 'Who are you? No, do not tell me. I like to get a look at people first.' },
          { says: 'Three lands meet at my back fence. I have not been to any of them. If they want something they know where the fence is.', when: [{ standing: 1 }] },
          { says: 'I got up this morning and there was nothing for me to decide. I decided to have an egg.', when: [{ did: `${L}:courtOfTheKangFamily.cousins` }] },
        ],
      },
      {
        id: 'grandmother', name: 'Grandmother Kang', who: 'She does the talking when it matters. It has mattered twice.', look: 'oldWoman',
        lines: [
          { says: 'Eat something.' },
          { says: 'My husband thinks that he chose me. I walked my horse past this gate for nine days. On the last one I took off my hat.', when: [{ standing: 2 }] },
          { says: '“One of our girls is at Azure Cloud. She writes that they fly there. I have written back, ‘In what saddle?’”', when: [{ standing: 3 }] },
        ],
        asks: [{ id: 'half', ask: 'Ask about the other half', says: 'My horse cast it on the ninth day, in front of this gate, and it broke. My husband picked up one half, and I the other. He gave you his. He has never let anybody so much as dust it, so sit up straight.', when: [{ used: `${L}:courtOfTheKangFamily.cousins` }, { chose: `${L}:courtOfTheKangFamily.cousins`, as: 'both' }] }],
      },
      {
        id: 'yi', name: 'Kang Yi', who: 'A cousin. She has the accounts in her head, and it keeps her awake.', look: 'youthFemale',
        lines: [
          { says: 'Forty-one horses, and hay for thirty-eight. Would you look along the rail for me, and tell me which three have the look of light eaters?' },
          { says: 'I sit in the chair on the even days. On the odd days he does, and I find out what he has given away.', when: [{ did: `${L}:courtOfTheKangFamily.cousins` }] },
        ],
      },
      {
        id: 'shuo', name: 'Kang Shuo', who: 'The other cousin. Dogs follow him, and children, and once a goose.', look: 'youthMale',
        lines: [
          { says: 'Do you need a horse? You look like somebody who needs a horse.' },
          { says: 'She showed me the sums. It took all night. I had thought that there was a sort of pile that it came from.', when: [{ did: `${L}:courtOfTheKangFamily.cousins` }] },
        ],
      },
      {
        id: 'rao', name: 'Master Rao', who: 'He is paid to teach the children to ride. He came to teach them poetry.', look: 'scholar', offers: [`${L}:courtOfTheKangFamily.yard`],
        lines: [
          { says: 'Heels down. No, not you. Well, yes, you as well.' },
          { says: '“A line of verse has a moment like that too, with all four feet off the ground. I told them that. The smallest one wrote a poem about a horse. It is called ‘Late’.”', when: [{ did: `${L}:courtOfTheKangFamily.yard` }] },
        ],
      },
      {
        id: 'hai', name: 'Groom Hai', who: 'He has been here since before the stables.', look: 'farmer',
        lines: [
          { says: 'If you have something to say, say it to the grey. She is the only one here who does not pass it on.' },
          { says: 'They came down together, the two of them, to see the new foal. They stood there with their elbows on the same rail. I went and looked at a wall.', when: [{ did: `${L}:courtOfTheKangFamily.cousins` }] },
        ],
        asks: [{ id: 'sad', ask: 'Ask about the man who was sad', says: 'He works here now. He does the hay. He asked whether he might talk to the grey sometimes, and I have had to draw up a list, for her and for the two of us.', when: [{ used: `${L}:courtOfTheKangFamily.cousins` }, { chose: `${L}:courtOfTheKangFamily.cousins`, as: 'shuo' }] }],
      },
    ],
    things: [
      { id: 'hall', name: 'The ancestral hall', use: 'Stay a while', hidden: { until: [{ did: `${L}:courtOfTheKangFamily.letter` }], hint: 'There is a lamp in the hall at the back of the court. One does not go in there from the gate.' }, text: [{ says: ['Under each tablet hangs a bridle. There is one bridle with no tablet. It was a very good horse.'] }], seat: 'Somebody has put a cushion for you, neither among the family nor quite apart from it. You think of whoever would have hung up a bridle for you.' },
      { id: 'fence', name: 'The corner post', use: 'Look at it', text: [{ says: ['One post, and three lands. It has been painted in three colours, by three offices, and none of them will pay for a new one.'] }] },
    ],
  },
  {
    id: `${L}:manWithThePaperUmbrella`,
    people: [{
      id: 'man', name: 'The man with the umbrella', who: 'You could not say how old he is. His left shoulder is wet. That is the side that he gives to other people.', look: 'townsman', comes: { oneIn: 2 }, offers: [`${L}:manWithThePaperUmbrella.rains`],
      lines: [
        { says: '“It has cleared up. I had better be on my way.” He does not move. “One gets into the habit of standing somewhere.”' },
        { says: 'Come in out of the wet.', sky: ['snow'] },
        { says: 'You have mended the third rib. It is better than it was. Do you mind if I stand under it for a moment?', when: [{ did: `${L}:manWithThePaperUmbrella.rains` }] },
      ],
    }],
    things: [{ id: 'circle', name: 'A dry place, as wide as two people', use: 'Stand in it', text: [{ says: ['Dry grass, with the wet all round it in a ring. There is a snail exactly on the edge, making up its mind.'] }], seat: 'It drums on the paper. After a time you can tell the drops that have come from Willowmere from the ones that have come down off the ice.' }],
  },
  {
    id: `${L}:lowthaw`,
    standing: [
      [{ met: 'pu', days: 1 }, { met: 'bo', days: 1 }],
      [{ did: `${L}:lowthaw.block` }, { did: `${L}:lowthaw.thaw` }],
      [{ did: `${L}:lowthaw.ride` }],
      [{ did: `${L}:lowthaw.oldest` }],
    ],
    people: [
      {
        id: 'pu', name: 'Clerk Pu', who: 'She counts the ice in, and counts it out, and minds about the difference.', look: 'townswoman', offers: [`${L}:lowthaw.block`],
        lines: [
          { says: 'Four hundred and six blocks. Do not breathe on them.' },
          { says: 'Straw is dear this year. If you see any going cheap in Red Dust I want to know the same day, and it has to be dry. Not hay. Everybody brings me hay.', when: [{ standing: 1 }] },
          { says: 'My father pressed my hand into it while my mother was looking for us both. It is colder than he was. I go in there when I want to be told that I am two.', when: [{ standing: 4 }] },
        ],
      },
      {
        id: 'bo', name: 'Auntie Bo', who: 'She has the inn. It is one room, one stove, and one opinion.', look: 'oldWoman', serves: ['bed', 'restaurant'], offers: [`${L}:lowthaw.thaw`],
        lines: [
          { says: 'Shut the door! No, stay. But shut it.' },
          { says: 'You again. Wipe your nose. That stool is wet, that one is Old Ba’s, and that one has a leg off. So you will have to stand.', when: [{ met: 'bo', days: 2 }] },
          { says: 'You may put your bowl on the wall now with the rest of ours. It is the nail by the window. Nobody has had it since Ba’s wife.', when: [{ standing: 3 }] },
        ],
      },
      {
        id: 'ba', name: 'Old Ba', who: 'He won last year. He would rather not talk about it, and does.', look: 'oldMan',
        lines: [
          { says: 'I do not like to talk about it. It was the ninth, a little before breakfast, and I was standing there, no, there, by the window, with my bowl, it was leek, and I said, ‘It will go today,’ and it went. But I do not like to talk about it.' },
          { says: 'If I win again they will burn my house down. I have been trying to be wrong since the new year. It is not as easy as they make it seem.', when: [{ did: `${L}:lowthaw.thaw` }] },
        ],
      },
      {
        id: 'long', name: 'Carter Long', who: 'He drives by night and sleeps by day, and has not seen his wife awake since the autumn.', look: 'porter', hours: [16, 24], offers: [`${L}:lowthaw.ride`],
        lines: [
          { says: 'I leave when it is dark. If you see a cart with nobody on the box, that is me. I am lying down.' },
          { says: 'Twin Ropes says that you count aloud when you are nervous. All twelve, and then the ox.', when: [{ did: `${L}:lowthaw.ride` }] },
        ],
      },
      {
        id: 'mao', name: 'Mao Mao', who: 'She sells chips of ice off a tray, in the snow.', look: 'childGirl',
        lines: [
          { says: 'Ice! Ice! Get it while it is cold!' },
          { says: 'I do not sell many. But a man from the south gave me a whole stone for one, and he stood there and cried, because it was cold. So I am waiting for another one.', when: [{ met: 'mao', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'oldest', name: 'The third ice house', use: 'Look at the back', offers: [`${L}:lowthaw.oldest`], text: [{ says: ['Straw walls as thick as a bed is long. Behind all the other blocks stands one with a rope round it, so that nobody loads it by mistake.'] }], seat: 'The cold starts with whatever you are sitting on, and works its way up. By the time that it has got to your teeth you have stopped minding the rest.' },
      { id: 'wall', name: 'The thaw wall', use: 'Read the names', text: [{ says: ['Sixty years of days, and who said them. In one year there is only a line across, and “It did not.” Nobody has rubbed it out. They ate their own soup that year.'] }] },
    ],
  },
  {
    id: `${L}:threeBlanketHouse`,
    people: [
      {
        id: 'nie', name: 'Landlady Nie', who: 'She hands out blankets, and looks at the back of your neck to see whether you are telling the truth.', look: 'stallholder', serves: ['bed', 'restaurant'], offers: [`${L}:threeBlanketHouse.blanket`],
        lines: [
          { says: 'How far do you mean to go? Not where. How far.' },
          { says: 'You brought it back. You have no idea how much I like that sound. It is just a blanket coming down on a pile.', when: [{ did: `${L}:threeBlanketHouse.blanket` }] },
          { says: 'I have taken down one of the brown tags. I had never done it before. And I have had to find somebody else to be cross with, at my age.', when: [{ did: `${L}:blueThroat.glove` }] },
        ],
        asks: [{ id: 'tags', ask: 'What are the tags on the wall for?', says: 'One for each blanket that is out. The white ones are this week’s. I do not take the brown ones down. It would be like saying something.' }],
      },
      {
        id: 'guo', name: 'Smith Guo', who: 'He shoes whatever is brought in. He has eight fingers, and will tell you that it was a mule.', look: 'townsman', offers: [`${L}:threeBlanketHouse.mule`],
        lines: [
          { says: '“It was a mule,” he says, before you have asked. “It was a different mule. This one is a lady.”' },
          { says: 'She let me into the stable by myself this morning. She was thinking about something else. I believe that it was you.', when: [{ did: `${L}:threeBlanketHouse.mule` }] },
          { says: 'All right. There was no mule. I have told it so often that I had begun to limp. It was red, that blanket. I still think about it.', when: [{ did: `${L}:blueThroat.glove` }] },
        ],
        asks: [{ id: 'back', ask: 'Ask whether he has been back there', says: 'As far as the mouth of it. I have left a rope there, and a red blanket, folded, for whoever stops at the ledge. It is one of hers. She has written out a tag for it, and it is a white one.', when: [{ used: `${L}:blueThroat.glove` }] }],
      },
      {
        id: 'hu', name: 'Hu Da and Hu Er', who: 'Two porters, and brothers. They finish each other’s soup.', look: 'porter', offers: [`${L}:threeBlanketHouse.passes`],
        lines: [
          { says: '“We did not come from anywhere,” says Hu Da. “We are just here,” says Hu Er.' },
          { says: '“We have been blessed,” says Hu Er. “It has done nothing for the knees,” says Hu Da. “Yours,” says Hu Er.', when: [{ did: `${L}:threeBlanketHouse.passes` }] },
        ],
      },
    ],
    things: [
      { id: 'tags', name: 'A wall of small nails', use: 'Look at the tags', text: [{ says: ['Some white tags, and a row of brown ones. “Three, red, darned. Tall, with a hammer. Said, Back by the thaw.” You can see from the ink that somebody has gone over it again.'] }, { says: ['One of the brown tags is off the wall. The nail has been left. Somebody has hung a small hammer on it.'], when: [{ did: `${L}:blueThroat.glove` }] }] },
      { id: 'stove', name: 'The corner by the stove', use: 'Listen', text: [{ says: ['“Is the Hold road shut?” “It is shut if you ask the Hold.” “Is it open, then?” “I would not say open. I would say that people go in at one end.”'] }] },
    ],
  },
  {
    id: `${L}:hollowOfTheXiong`,
    standing: [
      [{ did: `${L}:hollowOfTheXiong.smoke` }, { met: 'watch', days: 1 }],
      [{ did: `${L}:hollowOfTheXiong.carve` }],
      [{ did: `${L}:hollowOfTheXiong.letter` }, { met: 'bai', days: 2 }],
      [{ did: `${L}:hollowOfTheXiong.outside` }],
    ],
    people: [
      {
        id: 'watch', name: 'Xiong Que', who: 'She has the watch. Her family has had it for sixty years, and in all that time there has been one pedlar.', look: 'youthFemale', hours: [6, 22],
        lines: [
          { says: 'I had you at the rim. I want that written down.' },
          { says: 'What do people do when they meet? Do they bow first, or say something first? We have only ever read about it.', when: [{ standing: 1 }] },
          { says: 'I went as far as the kite jump. I touched it, and came back. It took me four minutes. I have been thinking about it for three days.', when: [{ standing: 4 }] },
        ],
        asks: [{ id: 'greeting', ask: 'Ask how the greeting is getting on', says: 'Everybody does it now. My uncle has done it to the heron. We have hung a pair of gloves by the way in, so that whoever comes to us without any has something to take off.', when: [{ used: `${L}:sledOfLittleBells.hand` }] }],
      },
      {
        id: 'lan', name: 'Xiong Lan', who: 'She would like them to go out. She has had a bag packed since she was twelve, and the clothes in it no longer fit.', look: 'townswoman', offers: [`${L}:hollowOfTheXiong.letter`, `${L}:hollowOfTheXiong.outside`],
        lines: [
          { says: 'You came in by yourself, and you can go out by yourself, and you say that as if it were nothing. Sit down. Say it again.' },
          { says: 'They have written back! It is longer than ours. They want to know whether we would like to see their furnace. I have read it to everybody, and to the pond.', when: [{ standing: 3 }] },
        ],
      },
      {
        id: 'bai', name: 'Old Xiong Bai', who: 'He would like them to stay. He is on the bridge most days, in case anybody should be crossing it.', look: 'oldMan',
        lines: [
          { says: 'You will be wanting to tell us how fine it is out there. They all do. There was one.' },
          { says: 'My grandfather brought us in here for a week. Until it had blown over. He never told anybody what it was. So how are we to know whether it has?', when: [{ met: 'bai', days: 2 }] },
          { says: 'I have had this pepper. I did not like it. I was awake until morning, thinking about it. Is there any more?', when: [{ standing: 4 }] },
        ],
      },
      {
        id: 'heng', name: 'Xiong Heng', who: 'He is master of the carving hall. He has no view about leaving. He is in the middle of a heron.', look: 'townsman', offers: [`${L}:hollowOfTheXiong.carve`],
        lines: [
          { says: 'Come in or go out. The door makes a draught, and the heron is cold.' },
          { says: 'Hold the lamp. Higher. That is its foot, I am doing the neck. Yes, there. You can stay, if you can keep your arm up.', when: [{ standing: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'smoke', name: 'Smoke, standing up out of the rocks', use: 'Follow it', offers: [`${L}:hollowOfTheXiong.smoke`], text: [{ says: ['You count fourteen threads of it, side by side. Rock does not smoke. And if it did, it would not smell of leeks.'] }] },
      { id: 'hall', name: 'The carving hall', use: 'Sit with the ice', hidden: { until: [{ did: `${L}:hollowOfTheXiong.carve` }] }, text: [{ says: ['Birds, bridges, a wedding, a sneeze. They stand along the walls in the light from the snow, and drip not at all.'] }], seat: 'Your own piece is on the shelf across from you, between a duck and somebody’s aunt. It looks smaller than it did when you were making it.' },
      { id: 'pond', name: 'The pond with the bridge', use: 'Lean on the rail', hidden: { until: [{ did: `${L}:hollowOfTheXiong.smoke` }] }, text: [{ says: ['Two paths go round it, one on either side, both well trodden. It turns out that they lead to the same door. It depends whom you are not speaking to.'] }] },
    ],
  },
  {
    id: `${L}:painterOfOneMountain`,
    people: [{
      id: 'hao', name: 'Master Hao', who: 'He has painted the same mountain for ninety years. He does not say that he has painted it.', look: 'oldMan', offers: [`${L}:painterOfOneMountain.ink`, `${L}:painterOfOneMountain.light`],
      lines: [
        { says: 'There are no pictures for sale. There are no pictures. There is a pile of paper, and you are in front of it.' },
        { says: 'My brother went to paint the Ember Wastes, with ash. He writes that the hills there move. I have written to him that he should hold still.', when: [{ met: 'hao', days: 2 }] },
        { says: 'You have been in at the blue place? Then do not tell me what is behind it. I have only ever done the front.', when: [{ did: `${L}:blueThroat.slide` }] },
        { says: 'I have begun again. The last one was a likeness.', when: [{ did: `${L}:painterOfOneMountain.light` }] },
      ],
      asks: [{ id: 'brother', ask: 'Ask about his brother', says: 'We had one brush between us until we were twelve, and he had it in the mornings. I have left a corner of the mountain white for him. If he can ever be got away from that wall, he will come and put something rude in it.', when: [{ used: 'emberWastes:ashPaintersHouse.wall' }] }],
    }],
    things: [
      { id: 'four', name: 'Four pictures of one mountain', use: 'Look at them', offers: [`${L}:painterOfOneMountain.four`], text: [{ says: ['It is the same mountain four times. Then you look at the edges. He was twenty when he did the first, and in a hurry about the sky.'] }] },
      { id: 'pile', name: 'The pile behind the hut', use: 'Look at the top one', text: [{ says: ['Ninety years of it, folded small. It is used for the stove, for the windows, and for the short leg of the table. The one that you unfold would make you famous.'] }] },
      { id: 'blank', name: 'The second stool', use: 'Sit down', hidden: { until: [{ did: `${L}:painterOfOneMountain.ink` }] }, text: [{ says: ['One leg has been sawn, so that whoever sits on it leans very slightly to the north. The view is better.'] }], seat: 'A cloud takes the top off the mountain, and after a while it puts it back. “Hm,” says Master Hao. You had been going to say the same.' },
    ],
  },
  {
    id: `${L}:monkeysBath`,
    people: [],
    things: [
      { id: 'queue', name: 'A queue', use: 'Join it', offers: [`${L}:monkeysBath.rank`, `${L}:monkeysBath.place`], text: [{ says: ['Seven red faces, seven wet fur collars, and the silence of a very good teahouse.'] }, { says: ['Somebody has moved over before you have quite arrived.'], when: [{ did: `${L}:monkeysBath.place` }] }] },
      { id: 'rail', name: 'A very old towel rail', use: 'Look at it', text: [{ says: ['It is iron, and was made by somebody who could do better. At Warmwater they say that there used to be a bathhouse here, that the monkeys were let in one hard winter, out of pity, and that it was very well run from then on.'] }] },
      { id: 'pool', name: 'The top pool', use: 'Get in', hidden: { until: [{ did: `${L}:monkeysBath.place` }] }, offers: [`${L}:monkeysBath.soak`], text: [{ says: ['There is a snowflake on the grey one’s head, and he has not noticed. Everybody else has.'] }], seat: 'It is so hot that you get in by inches. Somebody’s elbow is in your side, and it is not worth the trouble of finding out whose.' },
    ],
  },
  {
    id: `${L}:eldersLarder`,
    people: [],
    things: [
      { id: 'stone', name: 'A flat stone, in full view', use: 'Look round', offers: [`${L}:eldersLarder.swap`], text: [{ says: ['There are old scratches on it, and grease, and a dent the size of a haunch. This is where things are put down. You cannot see anybody. Then a snowdrift scratches itself.'] }, { says: ['Somebody has left you a radish. It has one very careful bite in it, to show that it is good.'], when: [{ did: `${L}:eldersLarder.swap` }] }] },
      { id: 'nest', name: 'A nest of coats', use: 'Look from here', hidden: { until: [{ did: `${L}:eldersLarder.swap` }] }, offers: [`${L}:eldersLarder.coat`], text: [{ says: ['Otter, wolf, quilted blue. All the collars have been turned inwards, where they are softest. In the middle something is asleep with its thumb in its mouth, and its other thumb, and one toe.'] }, { says: ['Your old coat is in there, right at the top, under its chin.'], when: [{ did: `${L}:eldersLarder.coat` }] }] },
      { id: 'rack', name: 'The larder', use: 'Consider it', offers: [`${L}:eldersLarder.raid`], text: [{ says: ['Rows and rows, by size and then by age, with a finger’s breadth between, so that the air can get round. The oldest is at the back.'] }] },
    ],
  },
  {
    id: `${L}:lotusSteps`,
    people: [
      {
        id: 'an', name: 'Brother An', who: 'He has tended nine beds for forty years. He still apologises to them when he is late.', look: 'monk', serves: ['feast'], offers: [`${L}:lotusSteps.bed`],
        lines: [
          { says: 'It needs thin air, clean water, and no wind. So do I. It has worked out well.' },
          { says: 'Yours is the third from the left. No, it is not looking at you. They all lean that way.', when: [{ did: `${L}:lotusSteps.bed` }] },
          { says: 'There is a gong outside my door. I do not ask. I am seventy-one, and I had forgotten that one could wake up angry. It is most refreshing.', when: [{ chose: `${L}:lotusSteps.novice`, as: 'answer' }] },
        ],
      },
      {
        id: 'mu', name: 'Brother Mu', who: 'He cooks for the monastery. He has a feud with it, over honey.', look: 'monk', offers: [`${L}:lotusSteps.soup`],
        lines: [
          { says: 'It is not a soup for the hungry. For the hungry I have the other pot. Do not tell anybody that I have the other pot.' },
          { says: 'A jar of honey went out of my kitchen in the autumn. Brother Dan says that it was yeti. He said it with his mouth full.', when: [{ met: 'mu', days: 2 }] },
          { says: 'He drank it? All of it? And how many did he say? Nineteen. I put in twenty. Then he has lost one, and he will be thinking about it. Good.', when: [{ did: `${L}:lotusSteps.soup` }] },
        ],
      },
      {
        id: 'xin', name: 'Novice Xin', who: 'He looks after the drying loft. He is not talking to anybody.', look: 'youthMale',
        lines: [
          { says: 'I was not saying anything. I was counting. You can count aloud.' },
          { says: 'If you should want to tell them something, the ones at the back are good listeners. The orchids gossip.', when: [{ did: `${L}:lotusSteps.novice` }] },
        ],
      },
    ],
    things: [
      { id: 'terraces', name: 'The seventh bed', use: 'Sit on the edge', text: [{ says: ['Nine beds, one above the other, each with a low wall of stones round it to keep the melt in. A feather is stuck in the corner of each, for the snow.'] }], seat: 'Nothing is growing any faster for your sitting here. You find that you had been hoping.' },
      { id: 'loft', name: 'The ladder to the drying loft', use: 'Listen', offers: [`${L}:lotusSteps.novice`], text: [{ says: ['It smells of tea and dust, and a little of supper. The third rung creaks.'] }] },
    ],
    changed: [{ id: 'gongMoved', when: [{ chose: `${L}:lotusSteps.novice`, as: 'answer' }] }],
  },
  {
    id: `${L}:templeOfTheFallingWater`,
    people: [
      {
        id: 'monk', name: 'The oldest of the four', who: 'He has kept silent for as long as the river has been loud.', look: 'monk', serves: ['feast'], offers: [`${L}:templeOfTheFallingWater.signs`, `${L}:templeOfTheFallingWater.bell`],
        lines: [
          { says: 'He puts one hand behind his ear, and points at the river, and shrugs. You say “Good day” all the same. He watches your mouth do it, and seems to enjoy it.' },
          { says: 'He makes a sign that you know. It is “sandal”. He makes it again, and you understand that he is telling you a joke.', when: [{ did: `${L}:templeOfTheFallingWater.signs` }] },
          { says: 'He makes a new sign, one that you have not had before, and points to you. The cook comes over to shout what it is. “THAT IS YOUR NAME!”', when: [{ did: `${L}:templeOfTheFallingWater.bell` }] },
        ],
      },
      {
        id: 'cook', name: 'Auntie Fen', who: 'She cooks for the pilgrims. She has shouted for so long that she cannot do anything else.', look: 'townswoman',
        lines: [
          { says: 'THEY ARE VERY NICE! THEY NEVER INTERRUPT!' },
          { says: 'I WENT HOME FOR THE NEW YEAR! MY SISTER ASKED ME TO LEAVE!', when: [{ met: 'cook', days: 2 }] },
        ],
        asks: [{ id: 'tag', ask: 'Ask about the tag', says: 'I HAVE MADE ONE LIKE IT! I PUT IT ON AND WENT TO MY SISTER! I STAYED A WHOLE WEEK! SHE ASKED ME WHETHER I WAS ILL!', when: [{ used: 'emberWastes:warmSnowHermitage.quiet' }] }],
      },
      {
        id: 'girl', name: 'Tao, from Snowmelt', who: 'She brings up the paper boats that nobody has come for.', look: 'townswoman', hours: [8, 17],
        lines: [
          { says: 'We dry them out and send them down again. Most people do not manage it in one go.' },
          { says: '“I am not supposed to read them. There was one that only said, ‘How are you?’ I have thought about that one more than about any of the others.”', when: [{ did: `${L}:templeOfTheFallingWater.boat` }] },
        ],
      },
    ],
    things: [
      { id: 'altar', name: 'The altar, which is a boat', use: 'Look at it', offers: [`${L}:templeOfTheFallingWater.boat`], text: [{ says: ['It is a real one. It came over the falls two hundred years ago, the wrong way up, with four brothers holding on to it. They have not said a word about it since.'] }] },
      { id: 'lip', name: 'The lip of the falls', use: 'Sit down', text: [{ says: ['The water gathers itself, goes quite smooth, and leans. It has been going to do this since it was snow.'] }], seat: 'It is so loud that after a while it is a kind of room, and you are the only person in it.' },
    ],
  },
  {
    id: `${L}:redSnow`,
    people: [{
      id: 'sang', name: 'Herbalist Sang', who: 'She collects it in jars. She will tell you what it is not.', look: 'townswoman', hours: [5, 11], offers: [`${L}:redSnow.deep`, `${L}:redSnow.jar`, `${L}:redSnow.lens`],
      lines: [
        { says: 'It is not blood.' },
        { says: 'You again. It is still not blood.', when: [{ did: `${L}:redSnow.deep` }] },
        { says: '“Good morning!” she calls, from a plank. She has laid planks all round the edge. “They are up! Take off your boots!”', when: [{ did: `${L}:redSnow.lens` }] },
      ],
      asks: [{ id: 'why', ask: 'Why does everybody think that it is blood?', says: 'Because it is a hollow, and red, and there is one person standing in it with a knife. It is for the jars. I have tried a spoon. They still ran.' }],
    }],
    things: [{ id: 'hollow', name: 'The hollow', use: 'Look at the snow', text: [{ says: ['For most of the day it is plain snow, and there is nothing to see. But there are no tracks across the middle of it, not even a hare’s.'] }], seat: 'You have sat down at the edge of it, and not on it. You could not say why.' }],
  },
  {
    id: `${L}:lastchimney`,
    people: [{
      id: 'ruolan', name: 'Pan Ruolan', who: 'She comes up from Snowmelt every night to light a fire in a house without a roof.', look: 'youthFemale', hours: [18, 24], offers: [`${L}:lastchimney.tell`],
      lines: [
        { says: '“There is nobody here,” says a lamp, from behind a wall.' },
        { says: 'I have missed one night in three years. I was ill. She did not say anything about it in the morning. She did not eat, either.', when: [{ did: `${L}:lastchimney.night` }] },
        { says: 'There are two of us who do it now. My mother brings a broom. She has begun to talk about a roof.', when: [{ chose: `${L}:lastchimney.tell`, as: 'mother' }] },
        { says: 'I light it at nine now. She sleeps right through. The charcoal burner has turned out to have a cousin, and a small debt. I cannot stop her.', when: [{ chose: `${L}:lastchimney.tell`, as: 'quiet' }] },
        { says: '“She will not look out of the window now. She says, ‘Is it lit?’ and I say, ‘It is,’ and she goes to sleep. She used to have to see it.”', when: [{ chose: `${L}:lastchimney.tell`, as: 'carry' }] },
      ],
      asks: [{ id: 'clock', ask: 'Ask about the key', says: 'I asked her at supper what that key had been for. ‘The clock,’ she said. And then she winked. I did not know she could. I think she had been saving it up.', when: [{ used: `${L}:lastchimney.tell` }, { chose: `${L}:lastchimney.tell`, as: 'quiet' }] }],
    }],
    things: [
      { id: 'thresholds', name: 'A row of thresholds', use: 'Read them', offers: [`${L}:lastchimney.thresholds`], text: [{ says: ['The walls come up to your knee, and are full of snow, like boxes. But every threshold has been swept, and all the way up to the last one.'] }, { says: ['The walls come up to your knee, and are full of snow, like boxes. On the last threshold stands a door of ice, as high as your thumb.', 'You left it open. It is shut now, and in front of it are the tracks of a mouse, who seems to have wiped his feet.'], when: [{ used: `${L}:hollowOfTheXiong.carve` }, { chose: `${L}:hollowOfTheXiong.carve`, as: 'door' }] }] },
      { id: 'hearth', name: 'The one chimney', use: 'Put your hand on it', offers: [`${L}:lastchimney.night`], text: [{ says: ['It stands in the middle of nothing, very straight, like somebody who has not been told. The bricks are warm on the south side. There has been no sun.'] }, { says: ['It stands in the middle of nothing, very straight. On a nail in it hangs a key, with a cloth over it.', 'Somebody has stacked nine beams against the warm side, and written on the top one in chalk: ROOF. NOT FOR BURNING.'], when: [{ used: `${L}:lastchimney.tell` }, { chose: `${L}:lastchimney.tell`, as: 'mother' }] }] },
    ],
  },
  {
    id: `${L}:fourthWall`,
    people: [{
      id: 'sergeant', name: 'The drill sergeant', who: 'He has been dead for four hundred years. He does not regard it as an excuse.', look: 'guard', offers: [`${L}:fourthWall.boots`, `${L}:fourthWall.pace`, `${L}:fourthWall.gate`],
      lines: [
        { says: 'Name! No, keep it. I shall never learn another one. Stand up straight.' },
        { says: 'You came back. People do not. Up here that is usually no fault of theirs.', when: [{ did: `${L}:fourthWall.boots` }] },
        { says: 'It was a good company. I never told them. One is not supposed to tell them. If you ever have a company, tell them.', when: [{ did: `${L}:fourthWall.stone` }] },
        { says: 'They were late, those two, and I had it down against them. It is a terrible thing to have been cross with somebody for four hundred years for being cold.', when: [{ did: `${L}:doorOfTheFrozenSky.word` }] },
      ],
      asks: [{ id: 'three', ask: 'What became of the other three walls?', says: 'The first was too low. The second was too long. The third was commanded by a man who had read a book. This one was built out of what was left of them, by people who were tired of walking backwards.' }, { id: 'linings', ask: 'Ask about the linings from the Dou', says: 'Four hundred, by the first snow! I wrote to them every month, and I was not polite. If you should be going that way, tell them that it came, and that it fits. You need not tell them how many of us there are to wear it.', when: [{ used: 'kunlun:douIronWoolClan.spin' }] }],
    }],
    things: [
      { id: 'gap', name: 'Stones of another colour', use: 'Look at them', offers: [`${L}:fourthWall.stone`], text: [{ says: ['They are any stones, from anywhere, one on top of another, and there is a cooking pot walled in among them.'] }] },
      { id: 'grave', name: 'The long grave', use: 'Read the stone', text: [{ says: ['“Ke Shi, and the company.” Over it is a badge cut in the rock: a square, with a notch in it.'] }] },
      { id: 'tower', name: 'The north tower', use: 'Stand a watch', text: [{ says: ['Half of it is left, with a loophole that looks out on the pass. The sill has been rubbed smooth by a great many elbows.'] }], seat: 'Nothing is coming. It is not coming with great steadiness. You look at it until the light goes, and are relieved by nobody.' },
    ],
  },
  {
    id: `${L}:blueThroat`,
    people: [],
    things: [
      { id: 'mouth', name: 'A mouth of blue light', use: 'Look down it', hidden: { until: [{ did: `${L}:painterOfOneMountain.four` }], hint: 'The foot of the ice, blue and white, for a mile. When the sun is low there is one blue in it that is not like the others. You cannot keep your eye on it.' }, offers: [`${L}:blueThroat.slide`, `${L}:blueThroat.glove`], text: [{ says: ['A small cold wind comes out of it, and stops, and after a moment goes back in.'] }] },
      { id: 'wall', name: 'The clear wall', use: 'Sit in front of it', hidden: { until: [{ did: `${L}:blueThroat.slide` }] }, text: [{ says: ['You can see a long way into it. There is a leaf in there, still green. Nobody has been able to say what it fell off.'] }], seat: 'It moves, they say, by the breadth of a hand each year. You sit there and are overtaken.' },
    ],
  },
  {
    id: `${L}:rocsSill`,
    people: [],
    things: [
      { id: 'sill', name: 'The edge, under the wind', use: 'Look up', offers: [`${L}:rocsSill.feather`, `${L}:rocsSill.chick`], text: [{ says: ['Over your head whole pine trees have been laid across one another, roots and all, as a wren does it with straw. Between two of the trunks somebody is looking at you, upside down.'] }, { says: ['One of the old ones opens an eye, sees who it is, and shuts it again.'], when: [{ did: `${L}:rocsSill.chick` }] }] },
      { id: 'under', name: 'Under the nest', use: 'Sit out of the wind', hidden: { until: [{ did: `${L}:rocsSill.chick` }] }, text: [{ says: ['Down, a cow’s skull, half of a mast, and one very large blue eggshell, which would keep the snow off you.'] }], seat: 'Each time that one of them breathes, the small hairs on your arms stand up, and lie down. It is the nearest thing to being purred at by the sky.' },
    ],
  },
  {
    id: `${L}:politeToll`,
    people: [
      {
        id: 'gu', name: 'Gu Baoshan', who: 'He captained a caravan escort for six years. He has kept the pencil.', look: 'townsman', offers: [`${L}:politeToll.list`, `${L}:politeToll.work`],
        lines: [
          { says: 'Good day. Is this your first time at a toll? There is nothing to it. I shall talk you through.' },
          { says: '“You are down on the card now as ‘regular’. It does not mean anything. We only wanted to have one.”', when: [{ did: `${L}:politeToll.list` }] },
          { says: 'We march with the caravans on the first and the fifteenth. In between we come back here. One cannot just leave a pole.', when: [{ chose: `${L}:politeToll.work`, as: 'escort' }] },
          { says: '“Mind the edge, it has just been done. No, no charge. The shrine pays us. I still give people a card. It says, ‘Thank you for using the road.’”', when: [{ chose: `${L}:politeToll.work`, as: 'road' }] },
          { says: 'Good day. Leek, or dumpling? And may I say that the leek is very good. I am allowed to say so. I peel them.', when: [{ chose: `${L}:politeToll.work`, as: 'pot' }] },
        ],
        asks: [{ id: 'stamp', ask: 'Ask about the new stamp', says: 'I cut it out of a turnip. It says PAID, and it leaves room for what. Little Seven stamps everything twice. The first one on yours was crooked, you see, and he thinks that it is the rule.', when: [{ used: 'cloudpiercer:lowcloudLanding.declare' }, { chose: 'cloudpiercer:lowcloudLanding.declare', as: 'nothing' }] }],
      },
      {
        id: 'cook', name: 'Fan Dou', who: 'The cook. He fought with a halberd for six years, and hated each day of it.', look: 'porter',
        lines: [
          { says: 'It is only what there was. And a bay leaf. And I browned the bones first. You do not have to finish it.' },
          { says: 'People have begun to cough when they come round the bend, so that I can put a bowl out. I never asked them to. One of them had walked from Kunlun, and he coughed for the last mile.', when: [{ met: 'cook', days: 2 }] },
          { says: 'They have painted me a sign. It has my name on it. I had to go for a walk.', when: [{ chose: `${L}:politeToll.work`, as: 'pot' }] },
        ],
      },
      {
        id: 'young', name: 'Little Seven', who: 'The youngest of them. He does the threatening. He has been told that he is coming along.', look: 'youthMale',
        lines: [
          { says: '“Your money, or,” he says, and looks at his palm, where he has written it down. “Or we shall be very disappointed.”' },
          { says: '“Was it frightening? Be honest. Was it the ‘very’?”', when: [{ did: `${L}:politeToll.list` }] },
        ],
      },
    ],
    things: [
      { id: 'pole', name: 'The pole', use: 'Look at it', text: [{ says: ['Red, white, red, white, with quite straight edges. It has been balanced so well that a child could lift it. A notice asks you to please not duck.'] }] },
      { id: 'pot', name: 'The pot', use: 'Lift the lid', text: [{ says: ['Oh. You put the lid back. Then you lift it again.'] }] },
    ],
  },
  {
    id: `${L}:kiteJump`,
    people: [
      {
        id: 'luo', name: 'Luo Qingtian', who: 'The Kite Rider. He is on the ground, and would like it to be known that this is not usual.', look: 'youthMale', comes: { oneIn: 2 }, hours: [7, 18], offers: [`${L}:kiteJump.line`],
        lines: [
          { says: 'Look at that! No, not at me, at the cloud! Look at the flat bottom on it! Oh, that is going to be wonderful.' },
          { says: 'You walked back up. Nearly everybody goes home from the bottom. That is how I choose people.', when: [{ did: `${L}:kiteJump.three` }] },
          { says: 'I have been working on yours. I was over it by a boot on the first try, and then I sneezed.', when: [{ did: `${L}:kiteJump.line` }] },
        ],
        asks: [{ id: 'smoke', ask: 'What are those threads of smoke?', says: 'East of here? Everybody asks me. I went down low once, to have a look. Somebody waved at me with a sheet, and then somebody else took the sheet away from her. I have not liked to go back until they have settled it.' }],
      },
      {
        id: 'dong', name: 'Dong', who: 'He is nine. He is not allowed to jump. He has a plan.', look: 'childBoy',
        lines: [
          { says: 'We are not doing anything.' },
          { says: 'The pumpkin did very well. It did not even scream. I would have screamed, and I am bigger.', when: [{ did: `${L}:kiteJump.plan` }] },
        ],
      },
      {
        id: 'sparrow', name: 'Little Sparrow', who: 'She is seven. The plan is hers.', look: 'childGirl', offers: [`${L}:kiteJump.plan`],
        lines: [
          { says: 'He is telling the truth. We are not doing anything. We are doing it when he has had his tea.' },
          { says: 'Now we have a new one. It has two pumpkins.', when: [{ did: `${L}:kiteJump.plan` }] },
        ],
        asks: [{ id: 'strap', ask: 'Ask whether she has jumped', says: 'No. We are not doing anything. But if somebody WERE doing something, she would have a strap on, with a knot in it, and she would have pulled at it first. You can tell Luo Qingtian that. No. Do not tell him.', when: [{ used: `${L}:fieldOfUnreturnedSwords.tags` }] }],
      },
    ],
    things: [
      { id: 'hut', name: 'The kite in the hut', use: 'Take it down', offers: [`${L}:kiteJump.three`], text: [{ says: ['Bamboo, paper, and a good deal of somebody’s quilt. It weighs less than your lunch.'] }] },
      { id: 'edge', name: 'The end of the ramp', use: 'Sit with your legs over', text: [{ says: ['The wood is worn in the shape of two heels, side by side. Beside them are two very small pairs, and those do not go right to the edge.'] }], seat: 'The wind comes up the slope, arrives, and leans on you as a friend leans on a doorpost. It has all day.' },
    ],
  },
  {
    id: `${L}:thunderTerrace`,
    people: [{
      id: 'ji', name: 'Brother Ji', who: 'He counts strikes. He will tell you how many, but not what for.', look: 'monk', offers: [`${L}:thunderTerrace.seats`, `${L}:thunderTerrace.count`],
      lines: [
        { says: 'He holds up one hand for you to wait. It is a clear day. You wait. After a time he puts the hand down. “One never knows,” he says.' },
        { says: 'Sit where the grass is. Where there is no grass there is a reason.', sky: ['snow'] },
        { says: 'Your hair has gone down again. Give it a week.', when: [{ did: `${L}:thunderTerrace.seats` }] },
        { says: 'He has begun again, from one. “There was no need to know,” he says. “I had been carrying it about like a bucket.”', when: [{ chose: `${L}:thunderTerrace.count`, as: 'nothing' }] },
      ],
      asks: [{ id: 'smallest', ask: 'Ask about the smallest one', says: 'He has a second book for it. It has one line in it: “One. Small. In the hand.” He reads it on clear days. “It is short,” says Brother Ji, “but it is all true.”', when: [{ used: `${L}:rocsSill.feather` }] }],
    }],
    things: [
      { id: 'stone', name: 'The black stone', use: 'See to the vein', serves: ['vein', 'feast'], opens: 'thunderTerrace', hidden: { until: [{ did: `${L}:thunderTerrace.seats` }], hint: 'A black stone, as tall as you are, and warm. The monk shakes his head. Not from there. Begin at the back, like everybody.' }, text: [{ says: ['Lightning strikes this every time, and never the peak behind, which is taller. The monastery holds the vein under it, by the usual rules. The stone was not asked.'] }] },
      { id: 'first', name: 'The first seat', use: 'Look at it', text: [{ says: ['Nine hollows, and this is the nearest. It is hardly worn at all. But there are two marks in it, side by side, where somebody once had both his hands flat on the ground.'] }], seat: 'There is a smell of struck flint here, whatever the weather is doing. You find that you have put both hands in your lap.' },
    ],
  },
  {
    id: `${L}:doorOfTheFrozenSky`,
    people: [],
    things: [
      { id: 'guards', name: 'Two guards in the ice', use: 'Look at them', offers: [`${L}:doorOfTheFrozenSky.guards`, `${L}:doorOfTheFrozenSky.word`], text: [{ says: ['They have been stopped in the middle of a step. You walk past them, to be polite, and do not look back. When you do look back, they are looking.'] }, { says: ['They stand in the middle of a step with their eyes shut, like people listening to music.'], when: [{ did: `${L}:doorOfTheFrozenSky.word` }] }] },
      { id: 'gate', name: 'The gate of the Frozen Sky Palace', use: 'Go through', serves: ['realm'], opens: 'frozenSky', hidden: { until: [{ did: `${L}:doorOfTheFrozenSky.guards` }], hint: 'A gate of ice, barred. The bar has been half lifted, by somebody who did not finish. It would seem wrong to go past the two of them without knowing which.' }, text: [{ says: ['Behind it is a palace in the middle of a battle that has not gone on. It opens when it opens. The guards never had any say in that.'] }] },
      { id: 'bridge', name: 'The end of the bridge', use: 'Sit on the last stone', text: [{ says: ['Half a bridge. The other half is not lying below, either. You look for it for longer than you had meant to.'] }], seat: 'Up here one moment has lasted for a very long time. You sit down next to it, and take care not to be the one who moves.' },
    ],
    changed: [{ id: 'frozenGateAjar', when: [{ did: `${L}:doorOfTheFrozenSky.guards` }] }],
  },
  {
    id: `${L}:sledOfLittleBells`,
    people: [{
      id: 'granny', name: 'Granny Mo', who: 'She gathers lost gloves all winter. She has never lost one herself, having none.', look: 'oldWoman', comes: { oneIn: 2 }, offers: [`${L}:sledOfLittleBells.gloves`, `${L}:sledOfLittleBells.bells`, `${L}:sledOfLittleBells.hand`],
      lines: [
        { says: 'Whoa. Whoa! They do not stop for that. They stop because I have stopped knitting.' },
        { says: 'I do not steal them! People say so. Would I steal the left one?', when: [{ met: 'granny', days: 2 }] },
        { says: 'Let me see. Yes. You have let the thumb go. Give it here, I shall do it while we talk.', when: [{ did: `${L}:sledOfLittleBells.hand` }] },
      ],
      asks: [{ id: 'pair', ask: 'Have you ever found both?', says: 'Once. Side by side on a wall at Pinewatch, with the fingers folded. Those were not lost. I left them, and I have gone the other way round that wall ever since.' }],
    }],
    things: [{ id: 'track', name: 'Two lines in the snow', use: 'Look along them', text: [{ says: ['Runners, and between them the feet of two deer. Every so often the lines stop, and there are small, round footprints that go to the side of the road, and come back deeper.'] }] }],
  },
];
