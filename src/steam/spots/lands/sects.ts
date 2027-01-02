// The grounds of the seven sects, one place a district (docs/world-plan/sects.md): who is there, what they say, and what can be
// walked up to. The owner said yes to them on 25 December 2026 (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). What is done there is
// tasks/lands/sects.ts, and where each district stands is shared/world/sect-districts.json.
//
// Joining, missions, the treasury, the scriptures and the ranks are pages an elder opens (doorSect.ts). Nobody here repeats their
// rules, they only point the way. The heads, the elders and the rivals stand in the world already and are only spoken of.
//
// The Returning Lamp is visited and not joined. Its approved people are lore/lamp.ts; those here are others. Nobody knows who
// killed the old sect of that valley, or its name, and nothing may hint at either.
import type { Spot } from '../types';
import { HALL_ASKS, HALL_FOR, STONE_ASKS } from '../doorAndRoot';

const AZURE = 'azureFoothills:azure';
const PILL = 'emberWastes:pill';
const BEAST = 'venomJungle:beast';
const THUNDER = 'frostpeak:thunder';
const STAR = 'soulValley:star';
const MOON = 'blackwindMarsh:moon';
const LAMP = 'soulValley:lamp';

export const SECTS_SPOTS: Spot[] = [
  // ==== Azure Cloud Sword Sect
  {
    id: `${AZURE}Gate`,
    people: [
      {
        id: 'dazhi', name: 'Yun Dazhi', who: 'He has the gate until sunset, and answers one question all day.', look: 'guard', hours: [5, 19],
        lines: [
          { says: 'Four hundred and eighty-nine. You were going to ask. If you want to join, ask an elder. If you want to know whether it gets easier, it does not, but the view does.' },
          { says: 'They have gone past me already, all of them, in step. I count the boots. If it comes out odd, somebody is hopping, and I ring up to the bone-setter.', hours: [5, 7] },
          { says: 'Number seven is gone. I was awake. I was looking at the hook. I looked at my tea, and I looked at the hook.', when: [{ used: `${AZURE}Seclusion.four` }] },
        ],
        asks: [
          { id: 'rack', ask: 'Why do people leave their swords here?', says: 'Guests go up without one. They get half a tag, the hook keeps the other half. We trust them. But there are four thousand people up there, and all of them would want to have a go with it.' },
          { id: 'ours', ask: 'And I?', says: 'You are ours. You go up with yours. Do not run on the third landing, it has been polished by people who did.', when: [{ sect: 'azureCloud' }] },
        ],
      },
      {
        id: 'juan', name: 'Pu Juan', who: 'All the letters for the mountain go through her hands. She reads only the outsides.', look: 'townswoman', hours: [7, 18], offers: [`${AZURE}Gate.letters`],
        lines: [
          { says: 'Four thousand people live up there, and each of them has a mother who thinks there is only one Azure Cloud disciple. ‘To my boy at the sword place.’ I have a drawer for those.' },
          { says: 'The tall one wrote back. He drew himself next to a door, so that she can see how much.', when: [{ did: `${AZURE}Gate.letters` }] },
          { says: 'Fu Ming’s mother has written again. To him, care of me. She put in a pair of socks for each of us.', when: [{ chose: `${AZURE}Gate.letters`, as: 'friend' }, { met: 'juan', days: 2 }] },
        ],
      },
      {
        id: 'wan', name: 'Host Wan', who: 'He keeps the guest court, for people who are not staying.', look: 'host', serves: ['bed'],
        lines: [
          { says: 'Everybody arrives in the evening, looks at the stair, and asks what a bed costs. I had the windows put on the side with the stair on purpose.' },
          { says: 'You have been up. I can tell by how you came through the door. Sideways.', when: [{ met: 'wan', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'rack', name: 'The guests’ sword rack', use: 'Look at the hooks', text: [
        { says: ['Seventeen swords hang by the gate, each with half a wooden tag. Number seven has hung there for sixty years. The scabbard has been replaced twice, at the gate’s cost, and somebody has kept both receipts under the hook.'] },
        { says: ['Sixteen swords hang by the gate. On hook seven are two halves of a tag, tied together with a bow. It is a neat bow. The knot is still damp.'], when: [{ used: `${AZURE}Seclusion.four` }] },
      ] },
      { id: 'stele', name: 'The stone at the first step', use: 'Read it', text: [{ says: ['“One sword, one heart, one Dao.” Below it, much smaller, and cut by somebody else: “One stair.”'] }] },
    ],
  },
  {
    id: `${AZURE}Shelves`,
    people: [
      {
        id: 'zong', name: 'Auntie Zong', who: 'She cooks for the three shelves, and has never seen the drill, though it is on the other side of her wall.', look: 'washerwoman', hours: [3, 19], offers: [`${AZURE}Shelves.porridge`],
        lines: [
          { says: 'Mind, hot! Two thousand bowls before the sun is up, and no clock, and what would I do with one? There are two thousand people behind that wall, and they tell me what time it is. Is that my ladle that you are standing on?' },
          { says: 'If they ever learn to do it quietly, everybody will eat raw rice.', when: [{ did: `${AZURE}Shelves.porridge` }] },
        ],
      },
      {
        id: 'junior', name: 'Old Junior', who: 'Outer disciple, for the twenty-second year. He bows to an elder brother who is thirteen.', look: 'discipleMale', offers: [`${AZURE}Shelves.blankets`],
        lines: [
          { says: 'Good day. I am everybody’s junior. It goes by the year you passed, and I have not. It saves a great deal of bowing. I just stay down.' },
          { says: 'Bed four has grown out of his blanket. It happened between one wash day and the next. You turn round, and they have feet.', when: [{ did: `${AZURE}Shelves.blankets` }] },
          { says: 'So you found the old place. The well was at the top. We used to roll a plum down the path at bedtime, and whoever was last in had to go and get it.', when: [{ used: `${AZURE}Spur.houses` }] },
        ],
      },
      {
        id: 'tie', name: 'Instructor Tie', who: 'He calls the dawn drill. By nine he has no voice, and points.', look: 'drillMale', hours: [4, 10], offers: [`${AZURE}Shelves.row`],
        lines: [
          { says: 'Rows of twenty! If you fall down, fall down in your row!' },
          { says: 'You. Row nine. I did not see you there this morning, and that is the best thing I have ever said to anybody.', when: [{ did: `${AZURE}Shelves.row` }] },
        ],
      },
    ],
    things: [
      { id: 'yard', name: 'The drill yard', use: 'Look at the stones', text: [{ says: ['Two thousand pairs of feet have stood here every morning for some centuries. Each flagstone has two hollows in it, a shoulder’s width apart. In the last row, by the kitchen door, the hollows point the other way.'] }] },
      { id: 'line', name: 'The washing', use: 'Look along it', text: [
        { says: ['Three hundred white robes, on one line, across the whole of the middle shelf. When there is wind they do the drill.'] },
      ] },
    ],
  },
  {
    id: `${AZURE}Inner`,
    people: [
      {
        id: 'guo', name: 'Lecturer Guo', who: 'He has one lecture. He leaves time at the end of it for questions.', look: 'scholar', hours: [8, 17], offers: [`${AZURE}Inner.question`],
        lines: [
          { says: 'Are there any questions? No. There were none yesterday. I leave a quarter of an hour. I look at the clock, and they look at the clock.' },
          { says: 'Somebody asked me another. It was whether they could go. Still, it was a question, and I answered it at length.', when: [{ did: `${AZURE}Inner.question` }] },
        ],
      },
      {
        id: 'mian', name: 'Shu Mian', who: 'Inner disciple. She copies scriptures, and has got as far as the character that everybody gets wrong.', look: 'discipleFemale', hours: [9, 21],
        lines: [
          { says: 'You can sit, if you do not lean. The desks go by rank, and the good light goes by who was here first, which is me, every day.' },
          { says: 'The floors of the pavilion open as you rise. Ask an elder. On the first there are forty books about beginning. I have read them all, and it did not help me to stop.', when: [{ sect: 'azureCloud' }] },
          { says: 'They have written up a rule about visitors. I looked for something that you had broken, and there is nothing. It must have been your face.', when: [{ did: `${AZURE}Inner.rules` }] },
        ],
      },
    ],
    things: [
      { id: 'rules', name: 'The Wall of Rules', use: 'Read the rules', offers: [`${AZURE}Inner.rules`], text: [
        { says: ['There are three hundred, in small neat columns. The first few are about honour.', '“88. The bell is not to be filled.” “112. Nobody is to be lowered.” “140. Swords are not ladles.” “141. Nor the other way about.” “207. Tall disciples are to be told.”', 'Every one of them was written on the day after something.'] },
        { says: ['There are three hundred and one. “301. Visitors are not to be encouraged.”', 'Somebody has drawn a very small smile next to it. Elder Fang Yuqing has written the date under the smile, for his ledger.'], when: [{ did: `${AZURE}Inner.rules` }] },
      ] },
      { id: 'desk', name: 'The desk by the pillar', use: 'Sit down', text: [{ says: ['Nobody uses this one. The pillar takes all the light. Under the lid somebody has cut: “I passed from here.” Under that, in other hands: “So did I,” seven times.'] }], seat: 'You cannot see the lecturer from here, nor he you. Somebody has left half a biscuit in the ink hole.' },
    ],
  },
  {
    id: `${AZURE}Sword`,
    people: [
      {
        id: 'qi', name: 'Duan Qi', who: 'Inner disciple of Elder Qiu Lan, who has taken her sword away from her sixty-one times.', look: 'swordFemale', hours: [6, 20], offers: [`${AZURE}Sword.fetch`],
        lines: [
          { says: 'Today I had hold of it for four breaths. Last month it was three. The elder says that at this rate I shall be dangerous when I am ninety.' },
          { says: 'It was in the gutter again this morning. Yours, I mean. I got it down. It has a dent now that fits mine.', when: [{ did: `${AZURE}Sword.fetch` }] },
          { says: 'Lin Tian comes at night, when there is nobody. He throws his own sword away and goes to look for it. He is bad at finding things. I have not told anybody.', hours: [18, 20] },
        ],
        asks: [{ id: 'bouts', ask: 'Where does one fight in earnest?', says: 'On Trial Peak, over the bridge, with a warden and a bone-setter. Here you only find out why you should not.' }],
      },
      {
        id: 'heng', name: 'Sweeper Lai', who: 'He sweeps round the Sword Stone, and has worn a path in the rock.', look: 'oldMan', hours: [6, 18],
        lines: [
          { says: 'Behind the rope. Slowly. Most people look at the big cut, say ‘hm’, and go to lunch.' },
          { says: 'You went round the back. There is a warm bit there. I keep the moss off it for him. He has never asked who does.', when: [{ did: `${AZURE}Sword.round` }] },
        ],
      },
    ],
    things: [
      { id: 'stone', name: 'The Sword Stone', use: 'Look at it', offers: [`${AZURE}Sword.round`], text: [{ says: ['Every head of the sect has cut it once, on the day they were chosen. Then they were given the seal, the keys and the accounts, and most of them never had another afternoon free to practise.'] }] },
      { id: 'edge', name: 'The rail over the drop', use: 'Look down', text: [{ says: ['Far below, at the edge of the snow, are some hundreds of small bright scratches in a green field. They are swords. The rail is new. Before it there was a notice.'] }] },
    ],
  },
  {
    id: `${AZURE}Crafts`,
    people: [
      {
        id: 'cuihua', name: 'Ren Cuihua', who: 'She makes the practice swords. Three thousand a year, and all of them break.', look: 'stallholder', hours: [7, 19], offers: [`${AZURE}Crafts.break`],
        lines: [
          { says: 'The others make one sword in ten years and give it a name. I make ten before supper. Theirs hang on a wall. Mine have saved more fingers than the bone-setter.' },
          { says: 'I am doing the whole batch the way you said. We shall hear about it. We always hear about it.', when: [{ did: `${AZURE}Crafts.break` }] },
        ],
      },
      {
        id: 'qiao', name: 'Xu Changqiao', who: 'He walks the five sky bridges each night, and listens to them with a stick.', look: 'porter', hours: [15, 24], offers: [`${AZURE}Crafts.bridges`],
        lines: [
          { says: 'Stand still a moment. No, it is nothing, you can walk. I hit it, and if it rings, it is sound, and if it does not, I fetch the smiths. My mother had wanted me to take up the flute.' },
          { says: 'If I hear a sword, I know that it is somebody practising. If I hear giggling, I know that it is the seventh pillar of the Supreme bridge, and I go round by the stairs.', hours: [21, 24] },
          { says: 'You have the ear. It is no use to you at all in company. I hear that my sister’s table is going to go, and what am I to say?', when: [{ did: `${AZURE}Crafts.bridges` }] },
        ],
        asks: [{ id: 'five', ask: 'Are they all alike?', says: 'Alchemy’s is black on the lee side, from the chimneys. Beast Peak’s, you want to watch where you step. Sword Peak’s has more scratches than stone. On Trial Peak’s there is always sand. And the Supreme bridge is clean, and nobody ever seems to sweep it.' }],
      },
    ],
    things: [
      { id: 'heap', name: 'The heap behind the forge', use: 'Look at it', text: [
        { says: ['Halves of swords, higher than your head. All of them snapped at one clean notch, a hand above the guard. On top sits a cat, who has known nothing else.'] },
      ] },
      { id: 'span', name: 'The first stone of a sky bridge', use: 'Look across', text: [{ says: ['It goes out into the cloud and does not come back. Halfway, where one cannot see either end, there is a bench. Somebody wanted a bench there badly enough to carry it.'] }], seat: 'White above, white below, and a sword school somewhere in it, clinking. It is like sitting inside a cup of tea.' },
    ],
  },
  {
    id: `${AZURE}Trial`,
    people: [
      {
        id: 'kuang', name: 'Warden Kuang', who: 'He rakes the ring, and will not say what he thinks of the fighting.', look: 'guard', hours: [6, 20], offers: [`${AZURE}Trial.sand`],
        lines: [
          { says: 'For the tournaments and the trial of rank, speak to an elder. For what really happened, look at the sand before I get to it.' },
          { says: 'They come and tell me about it afterwards. I nod. I have already read it.', when: [{ did: `${AZURE}Trial.sand` }] },
        ],
      },
      {
        id: 'lou', name: 'Mistress Lou', who: 'Bone-setter. Her hut is ten steps from the ring, and she thinks that is five too many.', look: 'oldWoman', serves: ['doctor'],
        lines: [
          { says: 'Sit. Which one is it? No, I am not asking which one hurts. I am asking which one you are going to hide from me.' },
          { says: 'She did not cry in here. She said ‘thank you’ to the splint. That one will do.', when: [{ did: `${AZURE}Trial.second` }] },
        ],
      },
      {
        id: 'yin', name: 'Yin Ling', who: 'Outer disciple. She has a bout at noon, and has tied her belt four times.', look: 'discipleFemale', hours: [6, 14], offers: [`${AZURE}Trial.second`],
        lines: [
          { says: 'I have drawn somebody called Iron Hou. Do you know Iron Hou? Is it a nickname, or did they name him that? Which would be worse?' },
          { says: 'His name is Hou Tie. His mother is a coppersmith. He cried when he hit me. I had to sit with him.', when: [{ did: `${AZURE}Trial.second` }] },
        ],
      },
    ],
    things: [
      { id: 'ring', name: 'The trial ring', use: 'Look at it', text: [{ says: ['White sand, raked in circles. There is one stone in it the size of a fist, near the south gate, and the rake goes round it. It was somebody’s lucky place, and she won from it for six years. Nobody has liked to pick it up.'] }] },
    ],
  },
  {
    id: `${AZURE}Supreme`,
    people: [
      {
        id: 'uncle', name: 'Uncle Yin of the Lamps', who: 'He keeps the hall of past heads, and is on better terms with them than with the living one.', look: 'oldMan', offers: [`${AZURE}Supreme.order`], asks: STONE_ASKS,
        lines: [
          { says: 'They all have the same nose. The painter used his own, because he had it by him. The rest is very like, I am told.' },
          { says: 'I say good night to them in order now. It is quicker, and nobody sulks.', when: [{ did: `${AZURE}Supreme.order` }] },
          { says: 'You may go as far as the door. Inside is for the Core. That is not my rule, I should like the company.', hours: [18, 24] },
        ],
      },
      {
        id: 'an', name: 'Tea-girl An', who: 'She takes the Sect Head his tea. She is ten, and knows what is in his scabbard, and is asked about it daily.', look: 'childGirl', hours: [7, 19],
        lines: [
          { says: 'I do not tell. I dust round it. That is all I say. People give me sweets for not telling, so it is a good job.' },
          { says: 'All right. There is a spider. She lives in the mouth of the scabbard. When he moves it, he moves it very slowly. That is not the secret. That is only the spider.', when: [{ met: 'an', days: 3 }] },
        ],
      },
    ],
    things: [
      { id: 'terrace', name: 'The last terrace', use: 'Sit down', text: [{ says: ['Above this there is only the roof, and a flag, and somebody’s kite.'] }], seat: 'You can see the stair, all of it, and the people on it, no larger than rice. From here it does not look steep.' },
      { id: 'bricks', name: 'A stair that goes behind the hall', use: 'Look along it', text: [{ says: ['The guard at the end of it shakes his head before you have taken a step. He does it kindly. “Elders,” he says. “It is only offices.”'] }, { says: ['The guard at the end of it stands aside. It is only offices.'], when: [{ sect: 'azureCloud' }, { sectRank: 4 }] }] },
    ],
  },
  {
    id: `${AZURE}Spur`,
    people: [],
    things: [
      { id: 'gate', name: 'A gate with ivy for a door', use: 'Look in', offers: [`${AZURE}Spur.houses`], text: [
        { says: ['The path from Alchemy Peak has not been swept for thirty years. It goes round a rock, where one would swear that it ended. Behind it are five roofs, two of them still on.', 'People say that something terrible happened here. They say it in low voices, and they have never been.'] },
        { says: ['Five roofs, two of them still on. A house for small children, and nothing terrible in it, except perhaps the soap.'], when: [{ did: `${AZURE}Spur.houses` }] },
      ] },
      { id: 'well', name: 'The well at the top', use: 'Drop a stone in', text: [{ says: ['It does not splash. It has not for thirty years. Beside the rim is a stack of small buckets, one inside the other, put away tidily by somebody who meant to come back for them.'] }] },
      { id: 'post', name: 'A door post with lines on it', use: 'Read the lines', hidden: { until: [{ did: `${AZURE}Spur.houses` }] }, text: [{ says: ['Heights, cut with a knife. Each has a bed’s number, and no name. Bed five grew a hand in one winter. Bed six did not, for three years running, and somebody has written beside it: “Never mind.”'] }] },
    ],
  },
  {
    id: `${AZURE}Seclusion`,
    people: [{
      id: 'zhi', name: 'Rong Zhi', who: 'She carries rice to five shut doors, and talks to them all the way back.', look: 'discipleFemale', hours: [6, 19], offers: [`${AZURE}Seclusion.four`],
      lines: [
        { says: 'Softly, please. The one in the second house has been sitting for thirty years, and she can hear you chew.' },
        { says: 'I asked the elders about the fifth house. They looked in the list. They said it was built empty. I said, who built the wall, then? They looked in the list.', when: [{ did: `${AZURE}Seclusion.four` }] },
        { says: 'He took the tag back? Then who has been washing the bowl?', when: [{ used: `${AZURE}Seclusion.four` }] },
      ],
      asks: [{ id: 'room', ask: 'Can anybody have a house here?', says: 'When you are of the Core, ask an elder. You get a mat and a shelf. People think they will miss company. What they write to me about is salt.' }],
    }],
    things: [
      { id: 'fifth', name: 'The door of the fifth house', use: 'Look closely', text: [{ says: ['It is not shut. It is bricks, from the sill to the lintel, and the mortar is smoothed on the other side. On this side it bulges out between the bricks, as it does when nobody can reach round to wipe it.'] }] },
      { id: 'bench', name: 'A bench outside the houses', use: 'Sit down', text: [{ says: ['It is for whoever comes to visit. There is not much to do. One sits, and somebody on the other side of a wall sits too.'] }], seat: 'Five shut houses and one lark. Behind the nearest wall somebody coughs, and waits, and coughs again.' },
    ],
  },
  // ==== Hundred Pills Valley
  {
    id: `${PILL}Gate`,
    people: [
      {
        id: 'ruan', name: 'Mistress Ruan Cheng', who: 'She has the scales. Buyers watch her thumb.', look: 'townswoman', hours: [7, 19], serves: ['market'], offers: [`${PILL}Gate.smoke`],
        lines: [
          { says: 'My thumb weighs nothing. I have had it tested. It is in the book, next to the salt, with the date.' },
          { says: 'They came in like lambs. One of them wiped his boots. Nobody has wiped his boots in here since my mother had the scales.', when: [{ did: `${PILL}Gate.smoke` }] },
        ],
        asks: [{ id: 'join', ask: 'Whom do I ask about joining?', says: 'An elder. Elder Gao Bai is by the furnaces, follow the coughing. They will want to know what you can do. ‘Wash up’ is a good answer. Everybody says ‘alchemy’.' }],
      },
      {
        id: 'wei', name: 'Uncle Wei Zhong', who: 'He is in the queue every day. Every tenth day he buys one calming pill, and he has never been seen to take one.', look: 'oldMan', hours: [8, 17],
        lines: [
          { says: 'Go in front of me. No, please. I am not in a hurry. It is a good queue today, there is a woman up there with a story about a goose.' },
          { says: 'It was for my wife. She needed one every tenth day. She does not now. But they were all so kind in the queue, you see, and I did not know how to stop.', when: [{ met: 'wei', days: 2 }] },
          { says: 'I have a hundred and six of them. It must be the calmest drawer in the Wastes.', when: [{ met: 'wei', days: 4 }] },
        ],
      },
      {
        id: 'su', name: 'Host Su', who: 'His inn has the only kitchen in the valley where one may ask for salt.', look: 'host', serves: ['bed'],
        lines: [
          { says: 'You will smell something in the night. If it is roses, turn over. If it is almonds, open the window. If it is nothing at all, come and get me.' },
          { says: 'Roses, then. It is mostly roses. My wife says that I ought to wait with the almonds until people have paid.', when: [{ met: 'su', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'board', name: 'A board about the smoke', use: 'Read it', text: [{ says: ['“YELLOW while it cooks. WHITE while it cools. BLACK when they have lost it. Buyers are asked not to cheer.”', 'Under it is a bench with a view of all the chimneys. The bench is full.'] }] },
      { id: 'names', name: 'The small names on the gate', use: 'Read them', text: [{ says: ['Rich people who were cured here have paid for the sick house, and each may have their name on the gate. It is cut very small. One has to kneel to read it. That was Mistress Wen Shuyi’s idea, and her sign is under it, a leaf in three strokes.'] }] },
    ],
  },
  {
    id: `${PILL}Sick`,
    people: [
      {
        id: 'xi', name: 'Healer Xi Rong', who: 'She runs the sick house for the poor, on what the rich ones leave on the plate.', look: 'discipleFemale', serves: ['doctor'], offers: [`${PILL}Sick.night`],
        lines: [
          { says: 'Nobody pays here. If it embarrasses you, sweep. We have very clean floors, there is a great deal of embarrassment about.' },
          { says: 'He went home on his own feet. He asked me who the person with the lamp had been, and I said that it was his brother. Was that wrong?', when: [{ chose: `${PILL}Sick.night`, as: 'brother' }] },
          { says: 'He went home on his own feet. He left you a message. He said that you snore. You were awake, I know. He meant it kindly.', when: [{ chose: `${PILL}Sick.night`, as: 'self' }] },
          { says: 'He went home on his own feet, and he took the long way, past his brother’s village.', when: [{ chose: `${PILL}Sick.night`, as: 'ask' }] },
        ],
      },
      {
        id: 'two', name: 'The man in bed two', who: 'He fell off a cart of coal, and does not want to be a trouble.', look: 'farmer',
        lines: [
          { says: 'I am quite all right. I only came to bring that lady her bandage back, and she put me in here.' },
          { says: 'There is always one lamp on at night. I thought that they had forgotten it. I got up to put it out, and it had somebody under it, reading.', hours: [20, 6] },
          { says: 'I can have a whole one tonight, out of the jar. I always wondered what a whole one was like.', when: [{ did: `${PILL}Sick.jar` }] },
        ],
      },
    ],
    things: [
      { id: 'jar', name: 'A jar with a slot in the lid', use: 'Read the label', offers: [`${PILL}Sick.jar`], text: [
        { says: ['“HALF COURSES. If you are well again and have some left, somebody else is not and has none.” There are mostly halves in it. One has been bitten.'] },
        { says: ['The jar is lighter than it was. A new label says: “WHOLE ONES. Take one. Do not tell us.”'], when: [{ did: `${PILL}Sick.jar` }] },
      ] },
      { id: 'porch', name: 'The porch', use: 'Sit down', text: [{ says: ['A dozen people on a long bench, with their hats in their laps. When the door opens they all look at whoever is worst, and that one goes in. Nobody has ever written this down.'] }], seat: 'Someone moves up for you, and winces, and says that it is nothing.' },
    ],
  },
  {
    id: `${PILL}Outer`,
    people: [
      {
        id: 'dabao', name: 'Zhou Dabao', who: 'Outer disciple. He has eaten nothing with a taste since the spring before last.', look: 'discipleMale', hours: [6, 23], offers: [`${PILL}Outer.pepper`],
        lines: [
          { says: 'It is for our tongues. A pill maker’s tongue must be clean. So it is rice, and boiled marrow, and the water that the marrow was in. On feast days it is a different marrow.' },
          { says: 'Shh. We have half of one left. It is in the roof. We take it in turns to go up and look at it.', when: [{ did: `${PILL}Outer.pepper` }] },
        ],
      },
      {
        id: 'ning', name: 'Chef Ning Dewu', who: 'He was a famous cook, before he took this position.', look: 'teaMaster', hours: [5, 20],
        lines: [
          { says: 'I cooked for a prince. He wept at my duck. Now I boil marrow for four hundred, and they weep too, so in a way it is the same work.' },
          { says: 'Somebody has been frying something. I stood in the yard with my eyes shut until it was over. I shall not report it. I would only like to be told next time.', when: [{ did: `${PILL}Outer.pepper` }] },
        ],
      },
    ],
    things: [
      { id: 'dorm', name: 'The door of Dormitory Three', use: 'Look at it', text: [{ says: ['Someone has drawn a duck on it in charcoal, with steam. It is a very good duck. The place where the leg is has been touched so often that it shines.'] }] },
      { id: 'notice', name: 'The mission hall’s door', use: 'Read the notice', text: [{ says: ['“Deliveries. The jar arrives, or you do not. Ask an elder for work. Do not ask what is in the jar: it is written on the jar.”'] }] },
    ],
  },
  {
    id: `${PILL}Furnaces`,
    people: [
      {
        id: 'tao', name: 'Big Tao', who: 'Stoker of the evening watch. He has shared a furnace for six years with somebody he has never met.', look: 'porter', hours: [14, 24], offers: [`${PILL}Furnaces.chalk`],
        lines: [
          { says: 'He comes on at four in the morning. I am in bed by one. I know that he is left-handed, that he likes a hard fire, and that he does not put the shovel back.' },
          { says: 'You were in between us, that night. You are the only person who has met us both. What does he look like? No. Do not tell me.', when: [{ did: `${PILL}Furnaces.chalk` }] },
        ],
      },
      {
        id: 'hong', name: 'Auntie Hong of the Ash', who: 'She carries out what the great alchemists leave behind.', look: 'washerwoman', hours: [6, 18],
        lines: [
          { says: 'You can tell by the ash. White is a good pill. Grey is a pill. When there are teeth marks in it, I do not ask.' },
          { says: 'We only found it warm, you understand. We did not make it warm. We thought that it would be rude to ask.', when: [{ did: `${PILL}Furnaces.warm` }] },
        ],
        asks: [{ id: 'six', ask: 'What about House Six?', says: 'Go and look. I have nothing to say about House Six. Why would I? I am only ever in there at noon.' }],
      },
    ],
    things: [
      { id: 'six', name: 'Furnace House Six', use: 'Put a hand on the door', offers: [`${PILL}Furnaces.warm`], text: [
        { says: ['The register says that this furnace went out in the year of the long drought, and that nobody has lit it since. There is dust on the bellows. The door is warm.', 'The disciples run past it. The elders walk past it, somewhat quickly.'] },
        { says: ['The door is warm. There is dust on the bellows. It smells, now that you know, of dumplings.'], when: [{ did: `${PILL}Furnaces.warm` }] },
      ] },
      { id: 'tower', name: 'The furnace tower', use: 'Look up', text: [{ says: ['Three floors, and a furnace on each. On the first one learns. On the second one earns. On the third the air is so thin that the fire has to be talked into it, and a disciple sits on the stair with a wet blanket, whose whole work is to look relaxed.'] }] },
      { id: 'wall', name: 'The chalk on the wall of House Two', use: 'Read it', text: [
        { says: ['Two hands have written there, one large and one that leans the wrong way. “Shovel.” “What about it?” “It lives on the HOOK.” “It likes the floor.” “Happy new year.” “And you.” “Shovel.”'] },
      ] },
    ],
  },
  {
    id: `${PILL}Terrace`,
    people: [
      {
        id: 'heban', name: 'Su Heban', who: 'Grower. He reads aloud to the beds, in a loud flat voice, from whatever there is.', look: 'farmer', hours: [4, 19], offers: [`${PILL}Terrace.read`],
        lines: [
          { says: 'Elder Pei Ruolan talks to them. She has conversation. I have not, so I read. They have had the almanac, and a cookery book, and somebody’s divorce.' },
          { says: 'The lilies have opened. They want to know what happened to the husband.', when: [{ did: `${PILL}Terrace.read` }] },
        ],
      },
      {
        id: 'ye', name: 'Ye Caiwei', who: 'She has the drying racks, and one eye always on the sky.', look: 'discipleFemale', hours: [6, 20], offers: [`${PILL}Terrace.racks`],
        lines: [
          { says: 'Three days of sun to dry a leaf, and one breath of ash to spoil it. When it comes, I shout. Whoever is nearest is my dearest friend.' },
          { says: 'I have turned that rack over every day for five years, and never once lain on my back under it. Why did you?', when: [{ did: `${PILL}Terrace.racks` }] },
        ],
      },
    ],
    things: [
      { id: 'beds', name: 'The terraces', use: 'Look along them', text: [{ says: ['Seven steps of red earth, each with a wall, and a green line along the top. In front of every bed is a small stool. The stools are for the people. Elder Pei Ruolan says that it is rude to stand over them.'] }] },
      { id: 'under', name: 'The underside of the fifth rack', use: 'Lie down and read', hidden: { until: [{ did: `${PILL}Terrace.racks` }], hint: 'It is a drying rack, like the seven others. There is nothing on it but leaves.' }, text: [{ says: ['Somebody has lain here on their back with a nail. “For a cough that comes at night. Bloodvine, the small leaves. Rice honey. Ginger, a thumb of it. It works! I have not asked anybody.”', 'And below, in a hand like a row of needles: “I am anybody. Too much ginger.” It is signed with a leaf, in three strokes.'] }] },
    ],
  },
  {
    id: `${PILL}Testing`,
    people: [
      {
        id: 'jian', name: 'Tester Ji An', who: 'She finds out what an unknown pill does. She is nearly fifty, which is a record.', look: 'townswoman', hours: [8, 18], offers: [`${PILL}Testing.unknown`],
        lines: [
          { says: 'Nobody but the inner disciples goes in. Not for your sake. There is a shelf in there that does not like to be breathed at.' },
          { says: 'It was for hiccups. All that, and it was for hiccups. Mind you, it works. I have not had one since, and I have tried.', when: [{ did: `${PILL}Testing.unknown` }] },
        ],
      },
      {
        id: 'bolian', name: 'Tester Mu Lian', who: 'He sits outside until it wears off. A slate round his neck says what it is.', look: 'scholar', hours: [9, 17], offers: [`${PILL}Testing.hour`],
        lines: [
          { says: 'Do not come nearer, please. I can only say what is true until it wears off. I have lost two friends since breakfast.' },
          { says: 'Yesterday it was one that makes you smell of the sea. I was happy all day. My wife moved out until supper.', when: [{ met: 'bolian', days: 2 }] },
          { says: 'It is only water today. Tell me something, then, and I shall say that I believe you. You have no idea how much I have missed that.', when: [{ did: `${PILL}Testing.hour` }] },
        ],
      },
    ],
    things: [
      { id: 'window', name: 'A window with a grating', use: 'Look in', text: [{ says: ['Inside is one shelf, and on it is a row of plain grey jars, each in its own iron ring. There are no labels. Under the shelf hangs a card: “If you have to ask, it is the one on the left.”'] }] },
      { id: 'tongues', name: 'A row of brass plates', use: 'Read them', text: [{ says: ['The testers of the valley, with their dates. After most of the names is a single word. “Mushroom.” “Mushroom.” “Unlabelled.” “Retired.” The last has been polished more than the rest.'] }] },
    ],
  },
  {
    id: `${PILL}Elders`,
    people: [{
      id: 'kong', name: 'Mother Kong', who: 'She keeps the wall of small bottles, and has done for longer than there has been a list of keepers.', look: 'oldWoman', hours: [15, 23], offers: [`${PILL}Elders.bottles`],
      lines: [
        { says: 'Everybody knows whom the valley has cured. It is on the gate. These are the others.' },
        { says: 'Mistress Wen Shuyi comes at the end, when everybody has gone. She washes one herself. It is always the same one, and I have never read her the label.', when: [{ did: `${PILL}Elders.bottles` }] },
        { says: 'She was right about the ginger. All these years, and I never told her so. Do you think that she is still waiting?', when: [{ used: `${PILL}Terrace.racks` }] },
      ],
    }],
    things: [
      { id: 'wall', name: 'The wall of small bottles', use: 'Look at the labels', text: [{ says: ['Two hundred and twelve bottles, each no longer than a finger, each with a name and a year. They are the people whom a pill of this valley has killed. In every bottle is one pill, of the kind it was.', 'There is room on the shelf for more. There is one empty bottle, always, already washed.'] }] },
      { id: 'door', name: 'The treasury door', use: 'Read the plate', text: [{ says: ['“Core disciples, with an elder. Everybody else, with an army.”'] }] },
    ],
  },
  {
    id: `${PILL}Vault`,
    people: [{
      id: 'fu', name: 'Keeper Fu', who: 'One of two keepers. The other is asleep. In ninety years they have been awake together twice.', look: 'sectElder', offers: [`${PILL}Vault.report`],
      lines: [
        { says: 'You may warm your hands at the gate. Everybody does. It burns, and it does not want anything. My brother has a shop, and he does not believe me.' },
        { says: 'You are of the valley, and you are an elder, and it is a cold night. Well. It has never minded company.', when: [{ sect: 'hundredPills' }, { sectRank: 4 }] },
        { says: 'It has burnt nicely since you were here. That is what we say to each other, at the change of the watch. ‘It has burnt nicely.’ You can say it too, if anybody asks.', when: [{ did: `${PILL}Vault.report` }] },
        { says: 'I have put a new flint in the red rag. Hers was nearly done. She has not said anything. But there is a cushion on the seat now.', when: [{ chose: `${PILL}Vault.report`, as: 'write' }] },
      ],
      asks: [{ id: 'twice', ask: 'When were you both awake?', says: 'Once when it went blue. And once on her birthday. We did not know what to say. We said that it was burning nicely.' }],
    }],
    things: [
      { id: 'book', name: 'The book on the chain', use: 'Read a page', text: [
        { says: ['“Nothing to report.” “Nothing to report.” “Nothing to report.” It goes on like that for ninety years, in two hands, and the ink gets browner as you turn back.'] },
        { says: ['“Nothing to report.” “Nothing to report.” Here and there the line is crooked, and there is soot on it, as if somebody had just been on their knees in the dark. It is so in both hands.'], when: [{ did: `${PILL}Vault.report` }] },
      ] },
      { id: 'grate', name: 'The warm stone by the gate', use: 'Sit down', text: [{ says: ['The snow would not lie here, if this land had any. The keepers leave their boots on it.'] }], seat: 'Heat comes up through the rock. At the other end of it somebody’s socks are drying.' },
    ],
  },
  // ==== Myriad Beast Mountain
  {
    id: `${BEAST}Gate`,
    people: [
      {
        id: 'dagu', name: 'Shao Dagu', who: 'She minds the gate, and speaks for the python, who does not care to.', look: 'townswoman', hours: [6, 20], offers: [`${BEAST}Gate.look`, `${BEAST}Gate.dayoff`],
        lines: [
          { says: 'That is Auntie. She likes nobody. She did not like my mother, who had this gate before me, and she did not like my grandmother either.' },
          { says: 'You had one end of her on your foot. She does not do that. She must have thought that you were a step.', when: [{ did: `${BEAST}Gate.look` }] },
          { says: 'You followed her, then. I knew it. She came home with her nose in the air. We are not going to say anything about it, are we? She has her pride.', when: [{ did: `${BEAST}Gate.dayoff` }] },
        ],
        asks: [{ id: 'join', ask: 'How does one join?', says: 'Ask an elder, over by the kennels. But the beasts have been asked already. They looked at you when you came up the road, and nobody has growled.' }],
      },
      {
        id: 'qiu', name: 'Trader Qiu Ba', who: 'He buys and sells what comes out of beasts, and has a stool that faces away from the pens.', look: 'merchant', hours: [7, 18], serves: ['market'],
        lines: [
          { says: 'I do cores, hides and horn. I do not do names. If it had a name, please do not tell me until I have written the receipt.' },
          { says: 'I have been given a rabbit. I said that I would weigh it. It is called Receipt.', when: [{ met: 'qiu', days: 3 }] },
        ],
      },
    ],
    things: [
      { id: 'auntie', name: 'The python at the gate', use: 'Meet her eye', text: [{ says: ['She is as thick as a rain barrel, and is lying round both gateposts, so that nobody can say which end is on duty. One eye opens. It goes from your boots to your hat. It closes.'] }] },
      { id: 'mark', name: 'A trough in the dust', use: 'Look at it', text: [{ says: ['Something very heavy leaves the gate along here now and then, and comes back by the same way. It has worn down a tree root. Beside it, in one place, is the print of a small bare foot.'] }] },
    ],
  },
  {
    id: `${BEAST}Camp`,
    people: [
      {
        id: 'mengtu', name: 'Cook Meng Tu', who: 'She feeds twelve huts of disciples, and whatever is under the huts.', look: 'washerwoman', hours: [5, 21], offers: [`${BEAST}Camp.under`],
        lines: [
          { says: 'We put the huts on stilts to be away from the animals. So the animals moved in under them. It is dry, there are scraps, and somebody sings in the evening. I would.' },
          { says: 'Last night hut five said good night before I did. In my voice. I do not know what to think, and I am not going to look.', when: [{ did: `${BEAST}Camp.under` }] },
        ],
      },
      {
        id: 'hu', name: 'Lei Xiaohu', who: 'Servant, fourteen. He has trodden on a boar, and has not left hut one since.', look: 'youthMale', offers: [`${BEAST}Camp.sorry`],
        lines: [
          { says: 'He is still down there. He is not doing anything. He is just being there, loudly.' },
          { says: 'He scratches his back on our post now, at night. The whole hut goes from side to side. The others say it is like a boat. They say that it is very nice of him.', when: [{ did: `${BEAST}Camp.sorry` }] },
        ],
      },
    ],
    things: [
      { id: 'ladder', name: 'The ladder to hut seven', use: 'Look at the rungs', text: [{ says: ['Each rung has been chewed, by something with small teeth, from the left. The fourth is new. The fifth is being worked on.'] }] },
      { id: 'basket', name: 'A fire in an iron basket', use: 'Sit by it', text: [{ says: ['Every hut has one, on a chain. It is less for the light than to show whoever walks about at night where the people are, so that they can be avoided.'] }], seat: 'On your side of the fire somebody is mending a boot. On the other side something large lies down, sighs, and is warm as well.' },
    ],
  },
  {
    id: `${BEAST}Kennels`,
    people: [
      {
        id: 'musui', name: 'Granny Mu Sui', who: 'She has cleaned the end pen every morning for fifty-one years.', look: 'oldWoman', hours: [5, 18], offers: [`${BEAST}Kennels.plum`],
        lines: [
          { says: 'Fresh straw, fresh water, and a melon in summer. It is on the list. I had the list from Old Bei, and he had it from somebody, and nobody ever said to stop.' },
          { says: 'It is in the feed store, the oldest one, on the back of a sack. I cannot get up there now. You have knees.', when: [{ met: 'musui', days: 2 }] },
          { says: 'I have put out the good straw. It is only that one does not like to be caught with the old.', when: [{ did: `${BEAST}Kennels.plum` }] },
          { says: 'Did you see the water? I have not said anything to anybody. I just stood there with the bucket. I am so glad that it was full.', when: [{ did: `${BEAST}Kennels.plum` }, { met: 'musui', days: 4 }] },
        ],
      },
      {
        id: 'lai', name: 'Fang Lai', who: 'Keeper of the hounds. He tastes their food before they do.', look: 'discipleMale', hours: [6, 20], offers: [`${BEAST}Kennels.supper`], works: [{ is: 'craft', craft: 'beasts' }],
        lines: [
          { says: 'Elder Shan Hu says that a beast does not lie. That is true. It does sulk, though, and people mistake that for illness, and send for the doctor.' },
          { says: 'He is as round as a barrel, that old one. Elder Shan Hu asked me what I give him. I said, nothing. It is true. I do not give him anything.', when: [{ did: `${BEAST}Kennels.supper` }] },
        ],
      },
    ],
    things: [
      { id: 'pen', name: 'The end pen', use: 'Look over the gate', text: [
        { says: ['“PLUM”, it says over the gate, in brass, polished thin. The straw is fresh, the water is full, and there is nobody in it. There never has been, as far as anybody can say.'] },
        { says: ['“PLUM”, it says over the gate. The straw is fresh. There is a groove in the dust from the gate to the water, as wide as a table and quite straight, and the water is down by two fingers.', 'There is nobody in it. The groove goes out again, by the back, in no hurry.'], when: [{ did: `${BEAST}Kennels.plum` }, { met: 'musui', days: 4 }] },
      ] },
      { id: 'lofts', name: 'The bird lofts', use: 'Listen', text: [{ says: ['Six hundred pigeons, talking. Then all of them stop. Then, one at a time, rather embarrassed, they begin again. The hawk in the next house has only turned over in its sleep.'] }] },
    ],
  },
  {
    id: `${BEAST}Track`,
    people: [
      {
        id: 'yanzi', name: 'Hu Yanzi', who: 'She breaks in whatever can be ridden, or it breaks her in.', look: 'youthFemale', hours: [6, 19], offers: [`${BEAST}Track.twice`],
        lines: [
          { says: 'People ask which one is the fastest. That is easy. It is whichever has seen the feed cart.' },
          { says: 'You sit all right. You hold on to her as if she were a cliff, but she says that she has had worse, and she has: I was there.', when: [{ did: `${BEAST}Track.twice` }] },
        ],
      },
      {
        id: 'kang', name: 'Doctor Kang Lian', who: 'Beast doctor. She talks to the owner in one voice and to the patient in a better one.', look: 'townswoman', offers: [`${BEAST}Track.walk`],
        lines: [
          { says: 'Where does it hurt, my darling? Not you. You can stand over there.' },
          { says: 'Eight hundred laps, somebody counted, from the grass. She is eating again. She has asked for you, in her way. She looks at the door and spits.', when: [{ did: `${BEAST}Track.walk` }] },
        ],
      },
    ],
    things: [
      { id: 'rail', name: 'The finishing post', use: 'Read it', text: [{ says: ['Names of winners, burnt in with an iron. Most of them are beasts’ names, with the rider’s in brackets. One year only says: “A pig. Nobody’s.”'] }] },
    ],
  },
  {
    id: `${BEAST}Jars`,
    people: [
      {
        id: 'yanmo', name: 'Yan Mo', who: 'He keeps the first jar hall, wears felt shoes, and has not sneezed since he took the post.', look: 'discipleMale', hours: [8, 20], offers: [`${BEAST}Jars.listen`],
        lines: [
          { says: 'Gently. There are four hundred in there, and each of them thinks that it is the only one. We should like them to go on thinking so.' },
          { says: 'The gu itself is Elder Ning Xiu’s business, and an elder’s. I can only teach you how to stand near it.', when: [{ sect: 'myriadBeast' }] },
          { says: 'She came out at dusk, as you said, and sat on my shoe. She is about so big, and blue. I have waited two years to be sat on.', when: [{ did: `${BEAST}Jars.listen` }] },
        ],
      },
      {
        id: 'suhua', name: 'Teacher Qiu Suhua', who: 'She has herself bitten every morning at ten, so that the class can practise.', look: 'townswoman', hours: [9, 17], offers: [`${BEAST}Jars.ten`],
        lines: [
          { says: 'It is quite all right, it is a small one, and it is used to me. The danger is not the snake. The danger is a pupil who has read about sucking.' },
          { says: 'You put my feet down. Everybody puts my feet up. They have been told that it is respectful.', when: [{ did: `${BEAST}Jars.ten` }] },
        ],
      },
    ],
    things: [
      { id: 'lid', name: 'A jar with a cork in it, and a string', use: 'Read the tag', text: [{ says: ['“DO NOT open to see whether it is all right. It is all right. It will not be, if you open it. Nor will you.”'] }] },
      { id: 'hatch', name: 'A shelf of combs', use: 'Look at them', text: [{ says: ['There are eight, from horse size to one with two teeth. That is for the moths.'] }] },
    ],
  },
  {
    id: `${BEAST}Trees`,
    people: [
      {
        id: 'shugen', name: 'Fan Shugen', who: 'He grows houses. The one he lives in is not finished; his grandson thinks another twenty years.', look: 'oldMan', hours: [6, 18], offers: [`${BEAST}Trees.window`],
        lines: [
          { says: 'You do not build it. You ask it, with a bit of string. Then you wait. Then it does something else, and you say that you meant that.' },
          { says: 'It has put out a leaf right at the knot. I say good morning to it. Come back in ten years, and bring something to sit on.', when: [{ did: `${BEAST}Trees.window` }] },
        ],
      },
      {
        id: 'keyun', name: 'Ke Yun', who: 'Inner disciple. She has a crane by contract, and it has better lawyers than she has.', look: 'discipleFemale', hours: [8, 20],
        lines: [
          { says: 'We renew it every spring. She stands on one leg, I read out the terms, and she puts out the lamp with her wing at whatever she does not like. I sleep on the landing now.' },
          { says: 'She has let me in to fetch a book. I call that progress. I have written it down, and she has signed.', when: [{ met: 'keyun', days: 3 }] },
        ],
      },
    ],
    things: [
      { id: 'knot', name: 'A door grown shut', use: 'Look at it', text: [{ says: ['Someone here went away on a journey, and the tree has closed the door behind them, a little every spring, all but a gap for the cat. The cat’s grandchildren use it.'] }] },
    ],
  },
  {
    id: `${BEAST}Head`,
    people: [{
      id: 'xiaobo', name: 'Steward Bo Shan', who: 'He pours at Ba Tieshan’s table, and has heard about the dragon.', look: 'host', hours: [9, 22], offers: [`${BEAST}Head.long`],
      lines: [
        { says: 'If he asks whether you have heard it, say no. It is not a lie. You have not heard today’s.' },
        { says: 'You found the first one. I put the mat there myself. He thinks that I do not know why he always steps over it.', when: [{ did: `${BEAST}Head.long` }] },
      ],
    }],
    things: [
      { id: 'court', name: 'Lines painted on the courtyard', use: 'Look at them', offers: [`${BEAST}Head.long`], text: [{ says: ['There are a great many, straight across the stones, each with a year beside it. They get further and further from the door. The latest is on the opposite wall, and halfway up it.'] }] },
      { id: 'idol', name: 'The beast by the door', use: 'Look at it', text: [{ says: ['It is carved from one trunk, and it has a mane, and a beak, and hoofs. The carver asked each of the elders what the sect stood for.'] }] },
    ],
  },
  {
    id: `${BEAST}Perch`,
    people: [{
      id: 'gong', name: 'Watcher Gong Bai', who: 'He keeps the perch ready for a dragon. So did his father. It has not been used.', look: 'oldMan', offers: [`${BEAST}Perch.dawn`],
      lines: [
        { says: 'No, nothing has landed. I should think that it is a matter of there being a good place to land. So I sweep.' },
        { says: 'He was up here again on the seventh, by himself. He does not say anything about dragons, up here. He brings me a pear.', when: [{ met: 'gong', days: 3 }] },
        { says: 'I read out to my wife what you wrote. She wanted to know whether you were eating properly.', when: [{ did: `${BEAST}Perch.dawn` }] },
        { says: 'I read out to my wife what you wrote. She said, put a comma after ‘warm’. I have tried it with and without. I have been trying it all day.', when: [{ chose: `${BEAST}Perch.dawn`, as: 'warm' }] },
      ],
      asks: [{ id: 'he', ask: 'Who comes up here?', says: 'Elders may, at night. The head does, once a year. Everybody else looks at the ladder and says that they can see very well from there.' }],
    }],
    things: [
      { id: 'log', name: 'The watcher’s log', use: 'Read a page', text: [
        { says: ['“Fourth day. Clear. A crow. Told it.” “Fifth day. Mist. The same crow.” “Sixth day. Swept.” The first volume begins two hundred years ago, with a drawing, from memory, by somebody who could not draw and had been very moved.'] },
        { says: ['“Fourth day. Clear. A crow. Told it.” And under yesterday, in a hand that he does not know yet, what you saw.'], when: [{ did: `${BEAST}Perch.dawn` }] },
      ] },
      { id: 'beam', name: 'The top beam', use: 'Feel along it', hidden: { until: [{ did: `${BEAST}Perch.dawn` }] }, text: [{ says: ['On the underside, where rain does not get, are three grooves, side by side. You can lay your whole arm in one. The wood has grown a little over the edges since.'] }] },
    ],
  },
  // ==== Heavenly Thunder Monastery
  {
    id: `${THUNDER}Foot`,
    people: [
      {
        id: 'maliang', name: 'Porter Ma Liang', who: 'He carries pilgrims, and has opinions about which half of a mountain is the hard one.', look: 'porter', hours: [5, 20], offers: [`${THUNDER}Foot.run`, `${THUNDER}Foot.down`],
        lines: [
          { says: 'Nine hundred steps. Going up, it is your chest. Everybody talks about your chest. Nobody writes a poem about coming down, and it is coming down that has had both my knees.' },
          { says: 'They ring for the noon meal as soon as somebody is in sight now. They think that it might be you.', when: [{ did: `${THUNDER}Foot.run` }] },
          { says: 'She has booked me for the spring. She says that you were bumpier, but better company.', when: [{ did: `${THUNDER}Foot.down` }] },
        ],
      },
      {
        id: 'shulan', name: 'Innkeeper Hou Shulan', who: 'Her inn is at the bottom of the stair. Business is best between two and four, when people have been to look at it.', look: 'stallholder', serves: ['bed'],
        lines: [
          { says: 'You are going up tomorrow. They are all going up tomorrow. I have a guest who has been going up tomorrow since the thaw.' },
          { says: 'You have been up. I give you the bed by the stove, then. The one by the window is for people who are still thinking.', when: [{ did: `${THUNDER}Foot.run` }] },
        ],
      },
    ],
    things: [
      { id: 'bricks', name: 'A heap of grey bricks', use: 'Read the board', offers: [`${THUNDER}Foot.brick`], text: [
        { says: ['“ONE EACH, IF YOU CAN.” The monastery was built like that. Everybody who goes up takes a brick, and nobody has ever been asked for two. It has taken six hundred years, and there is a bath house now.'] },
      ] },
      { id: 'steps', name: 'The first of the nine hundred', use: 'Look up', text: [{ says: ['Endure heaven, says the gate, and heaven yields. Somebody has scratched underneath, at the height of a person who is sitting down: “When?”'] }] },
    ],
  },
  {
    id: `${THUNDER}Cells`,
    people: [
      {
        id: 'deng', name: 'Novice Dengdeng', who: 'He is eight, and is awake before the bell, and is trying to look as if he were not.', look: 'childBoy', hours: [4, 21], offers: [`${THUNDER}Cells.day`],
        lines: [
          { says: 'You are not allowed to talk before the second bell. I am only telling you that.' },
          { says: 'I slept until the bell today! I heard it, and I did not know where I was, and then I did, and it was all right.', when: [{ did: `${THUNDER}Cells.day` }] },
          { says: 'Brother Wuyan knocked on the wall last night. Three times. I knocked back three. We have a thing now.', when: [{ did: `${THUNDER}Cells.quiet` }, { met: 'deng', days: 2 }] },
        ],
      },
      {
        id: 'pao', name: 'Brother Pao', who: 'The cook. He has asked one question too many in his life, and knows which.', look: 'monk', hours: [3, 19], offers: [`${THUNDER}Cells.quiet`],
        lines: [
          { says: 'A hundred and twenty bowls, and one goes to the end cell, on the left. He is not under a vow. People say it is a vow. It is worse than that.' },
          { says: 'He tapped the bowl? Which side? Oh, the near side. Well, that is not a yes. But it is not a no.', when: [{ did: `${THUNDER}Cells.quiet` }] },
        ],
        asks: [{ id: 'why', ask: 'Why does he not speak?', says: 'Thirty years ago I said to him: ‘Brother Wuyan, would you like some more soup?’ And he looked at me, and he said: ‘Would I?’ He went into his cell to think about it. I was only being friendly.' }],
      },
    ],
    things: [
      { id: 'cell', name: 'The end cell, on the left', use: 'Look at the door', text: [
        { says: ['It is a door like the other fifty-nine. The sill in front of it is worn by a bowl, not by feet.'] },
        { says: ['It is a door like the others. Someone has put a cushion on the step, on this side. It is a small one, for a person of about eight.'], when: [{ did: `${THUNDER}Cells.quiet` }] },
      ] },
      { id: 'wall', name: 'The wall of the bath house', use: 'Look along it', text: [
        { says: ['No two bricks are quite the same grey. Many have something scratched in them: a name, a fish, “for my knee”, “for hers”.'] },
        { says: ['Third row, by the corner: that one is yours. The mortar has gone hard round it. On one side of it is a fish, and on the other “for my knee”. It is warm, because of the bath.'], when: [{ chose: `${THUNDER}Foot.brick`, as: 'bath' }] },
      ] },
    ],
  },
  {
    id: `${THUNDER}Iron`,
    people: [
      {
        id: 'tieniu', name: 'Brother Tieniu', who: 'He stands in the yard and waits for somebody to hit him.', look: 'monk', hours: [6, 18], offers: [`${THUNDER}Iron.hit`],
        lines: [
          { says: 'Good morning! Would you be so kind? Anywhere from here to here. Not the ear. The ear is Brother Fan’s.' },
          { says: 'You hit very nicely now. My mother is coming in the spring. I should like her to see it.', when: [{ did: `${THUNDER}Iron.hit` }] },
        ],
        asks: [{ id: 'who', ask: 'Who else trains here?', says: 'Gu Yan does the posts, before light. Jiang Wanyin does them after him. They have never spoken about it. She leaves him the good ones.' }],
      },
      {
        id: 'cangshi', name: 'Brother Cangshi', who: 'He looks after the stones, and knows them by name.', look: 'monk', hours: [6, 19], offers: [`${THUNDER}Iron.stones`],
        lines: [
          { says: 'Elder Mo Gang named them himself, all but the last. That one he only carried, once, when he was thirty, to put it out of the way. It is still there. That is where out of the way is, now.' },
          { says: 'You put them down properly. Brother Tieniu does not. I have two cracked flagstones, and he has said that he is sorry. To the flagstones.', when: [{ did: `${THUNDER}Iron.stones` }] },
        ],
      },
    ],
    things: [
      { id: 'pool', name: 'The cold pool', use: 'Put a finger in', text: [{ says: ['You take the finger out again and look at it, to see whether it is still yours. On a nail hangs one towel, for the whole monastery. It is very threadbare in the middle, where people have held on to it.'] }] },
      { id: 'posts', name: 'The striking posts', use: 'Look at them', text: [{ says: ['Thirty-six iron posts, and each has a waist. When the waist is thin enough to put two hands round, the post is retired, and becomes a leg of the refectory table.'] }] },
    ],
  },
  {
    id: `${THUNDER}Bells`,
    people: [
      {
        id: 'zhong', name: 'Mistress Jin Zhongmei', who: 'Bell founder. She is not a nun, and has explained it to three abbots.', look: 'washerwoman', hours: [6, 19], offers: [`${THUNDER}Bells.spoon`],
        lines: [
          { says: 'A bell is a hole with some bronze round it. Any fool can do the bronze.' },
          { says: 'We have broken the mould. Listen to the end of it. Not the beginning, that is only the noise. There, at the end. That is yours.', when: [{ did: `${THUNDER}Bells.spoon` }] },
        ],
        asks: [{ id: 'fist', ask: 'Is it true about Elder Jing Yuan?', says: 'With her fist, yes, every morning. I made her a beam for it. It is a beautiful beam. She hangs her coat on it.' }],
      },
      {
        id: 'yinhe', name: 'Brother Yinhe', who: 'He leads the chant: sixty voices, one note, and Brother Ping.', look: 'monk', hours: [5, 20], offers: [`${THUNDER}Bells.flat`],
        lines: [
          { says: 'People come over two passes to hear it. They say that there is something in it that makes the hair stand up. I know what it is. It is standing in the third row, and it has a cold.' },
          { says: 'The hair is standing up again. I counted seven weeping, and one of them was the tax collector.', when: [{ did: `${THUNDER}Bells.flat` }] },
        ],
      },
    ],
    things: [
      { id: 'mould', name: 'A pit with something hanging over it', use: 'Look in', text: [
        { says: ['A bell in clay, mouth down, still too hot to go near. All round the rim of the pit people have left things on the stones: a buckle, three nails, half a pair of scissors.'] },
        { says: ['The pit is empty. The new bell hangs in the frame behind it. On the inside of the lip, where only somebody lying underneath can see, is a list of what went into it. Yours is after the scissors.'], when: [{ did: `${THUNDER}Bells.spoon` }] },
      ] },
      { id: 'mat', name: 'A mat in the chant hall', use: 'Sit down', text: [{ says: ['The floor hums a little before anybody has begun.'] }], seat: 'Sixty people breathe in, and hold it, and one of them has had garlic.' },
    ],
  },
  {
    id: `${THUNDER}Garden`,
    people: [{
      id: 'mingxue', name: 'Brother Mingxue', who: 'He rakes the snow, in lines, for as long as it lies still.', look: 'monk', hours: [7, 18], offers: [`${THUNDER}Garden.rake`],
      lines: [
        { says: 'In summer it is gravel. That is easier, but one gets no surprises.' },
        { says: 'A hare went across yours in the night, exactly between two lines. I have not touched it. Come and look. I have asked Elder Jing Yuan to ring softly.', when: [{ did: `${THUNDER}Garden.rake` }] },
      ],
    }],
    things: [
      { id: 'garden', name: 'The garden', use: 'Look at it', text: [{ says: ['Seven rocks in a white field, and white lines going round them as water would. It is the only thing in the monastery that nobody has to carry anything up to.'] }] },
      { id: 'sill', name: 'The porch of a quiet house', use: 'Sit down', text: [{ says: ['Inside, somebody has been sitting for so long that there is a spider’s thread from the latch to the frame. Everybody goes round by the other path.'] }], seat: 'Snow falls off a branch. That was today’s news.' },
    ],
  },
  {
    id: `${THUNDER}Abbot`,
    people: [{
      id: 'zhu', name: 'Novice Zhu Bingwen', who: 'He was a judge. At seventy he became a novice, and he mends the sandals.', look: 'oldMan', hours: [6, 20], offers: [`${THUNDER}Abbot.soles`],
      lines: [
        { says: 'On the bench, people told me what they had done, at length. Now I look at their soles, and it is much quicker, and nobody cries.' },
        { says: 'I have put a second layer on his, on the outside edge, with felt. He has not said a word about it. But I hear that the little ones wake up later than they did.', when: [{ did: `${THUNDER}Abbot.soles` }] },
      ],
    }],
    things: [
      { id: 'hall', name: 'The door of the ancestors’ hall', use: 'Look at the sign', text: [{ says: ['“Core disciples, with an elder.” Below it a sheet of paper says: “It is only that there are a great many candles, and the roof is old.”'] }] },
      { id: 'staff', name: 'The abbot’s staff, by the door', use: 'Look at it', text: [{ says: ['Kong Jue’s name is on it, and those of the six before him. Under it on the floor is a small round dent. All seven have stood here for a while, it seems, before they went in.'] }] },
    ],
  },
  {
    id: `${THUNDER}Rods`,
    people: [{
      id: 'chen', name: 'Brother Chen Mo', who: 'He has been struck four times, and is very fond of company between storms.', look: 'monk', offers: [`${THUNDER}Rods.chains`],
      lines: [
        { says: 'Oh, good, somebody. You can stay in the shelter. There is tea, if it has not been struck. If your hair starts to stand up, lie down. If mine does, it is nothing, it just does that now.' },
        { says: 'It came down number four, and into the ground, and said nothing to anybody. That was you. I had a cup of tea during it. I have never done that before.', when: [{ did: `${THUNDER}Rods.chains` }] },
      ],
      asks: [{ id: 'what', ask: 'What is it like?', says: 'The first time, like being shouted at by a mountain. The fourth time, more as if it had something to tell me, and were only bad at talking.' }],
    }],
    things: [
      { id: 'rods', name: 'The nine rods', use: 'Listen', text: [{ says: ['Each is twice as high as a house. They hum before anybody can see a cloud. The ninth is a little shorter than it was, and has a blob on the end, like a candle.'] }] },
      { id: 'flat', name: 'The flat stone in the middle', use: 'Look at it', text: [
        { says: ['Two footprints in it, bare ones, a hair deep and as smooth as glass. A rope hangs round the place. It is not a relic. It is where one stands.'] },
        { says: ['Brother Chen Mo unhooks the rope. “On a quiet day,” he says, “it is as good a place as any to sit.”'], when: [{ sect: 'heavenlyThunder' }, { sectRank: 3 }] },
      ] },
    ],
  },
  // ==== Nine Star Formation Pavilion
  {
    id: `${STAR}Gate`,
    people: [
      {
        id: 'rulin', name: 'Envoy He Rulin', who: 'He has come to deliver a declaration of war. This is his fourth year.', look: 'scholar', offers: [`${STAR}Gate.which`],
        lines: [
          { says: 'No army has ever found it. I am not an army, I am one man with a letter, and I have been in and out of that gate there for three years, and there is a hill behind it.' },
          { says: 'You found it? Then you could take this in for me. No. No, it has to be me. It says ‘by hand’. Besides, I have planted beans.', when: [{ did: `${STAR}Gate.which` }] },
          { says: 'I have seen a light, too. Once a month, about the middle, at night, in a gate that I had already proved to be wrong. I have put it in my report, under ‘moon’.', when: [{ did: `${STAR}Gate.which` }, { met: 'rulin', days: 2 }] },
          { says: 'The lord who sent me has died, I hear. So has the one he was cross with. I have asked for new instructions. They cannot find me.', when: [{ met: 'rulin', days: 3 }] },
        ],
      },
      {
        id: 'zai', name: 'Gatekeeper Bu Zai', who: 'He is there now. It seems that he has been there all the time, on the other side.', look: 'oldMan', seen: [{ did: `${STAR}Gate.back` }],
        lines: [
          { says: 'You came in by the back. So now you can see me from the front. It is quite simple. It took me years to explain it to my wife.' },
          { says: 'Is the envoy still out there? I bring him his tea at night, when he is asleep. I would let him in, but then there would be a war.', when: [{ met: 'zai', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'chair', name: 'A chair with nobody in it', use: 'Read the note', offers: [`${STAR}Gate.back`], text: [
        { says: ['“BACK SOON. The gatekeeper.” The paper has gone yellow, and has been varnished. Beside the chair stands a cup of tea, and the tea is hot.'] },
        { says: ['The note has been turned over. “THERE YOU ARE. The gatekeeper.”'], when: [{ did: `${STAR}Gate.back` }] },
      ] },
      { id: 'gates', name: 'Four gates in a field', use: 'Look at them', text: [{ says: ['They are the same gate four times, down to the chip in the lintel. Three of them lead to the grass behind them. Behind the fourth is grass as well, but it is not the same grass.'] }] },
    ],
  },
  {
    id: `${STAR}Terraces`,
    people: [
      {
        id: 'suyu', name: 'Tallykeeper Su Yu', who: 'She writes down what Elder Lin Shou foretells, and what happened.', look: 'discipleFemale', hours: [8, 24], offers: [`${STAR}Terraces.third`],
        lines: [
          { says: 'One time in three. It has been one time in three since he was a boy. If he were always wrong, we could use him. If he were ever right twice running, I think that he would have to lie down.' },
          { says: 'He asked me what you said about the crab. He has been walking round the terrace ever since. I do not think that it is about the crab.', when: [{ did: `${STAR}Terraces.third` }] },
        ],
      },
      {
        id: 'guan', name: 'Old Guan Xing', who: 'He greases the bronze rings, and looks at the grease.', look: 'oldMan', hours: [18, 4], offers: [`${STAR}Terraces.rings`],
        lines: [
          { says: 'They read the sky. I oil it. I looked up once, when I was new. It was all there. I took their word for the rest.' },
          { says: 'You looked up. I saw you. It is all right, everybody does it once.', when: [{ did: `${STAR}Terraces.rings` }] },
        ],
      },
    ],
    things: [
      { id: 'floor', name: 'The lines in the floor', use: 'Look at your feet', text: [{ says: ['They are inlaid in bronze and run under every wall. Where two of them cross, it is a little warmer. A cat has found out all the crossings, and goes from one to the next as the day goes on. The students correct their charts by the cat.'] }] },
    ],
  },
  {
    id: `${STAR}Court`,
    people: [
      {
        id: 'chimei', name: 'Laundress Chi Mei', who: 'She takes round the washing, and has never found the same dormitory twice in the same place.', look: 'washerwoman', hours: [6, 20], offers: [`${STAR}Court.washing`],
        lines: [
          { says: 'They numbered the houses after the stars. Seven is next to forty, and three is on the roof of two. I said, why not one, two, three? They said that it would not be true. True! I had all their socks on my back. Clever people. They have never carried anything.' },
          { says: 'I sing it now when I go round. ‘Ladle, handle, up the pole.’ The children from the kitchen have made a second verse. It is about you.', when: [{ did: `${STAR}Court.washing` }] },
        ],
      },
      {
        id: 'beier', name: 'Bei Er', who: 'He came last week, and is the one too many.', look: 'youthMale', hours: [6, 22], offers: [`${STAR}Court.odd`],
        lines: [
          { says: 'It is an array, you see, the whole refectory. Nine at a table, nine tables, and the soup keeps hot by itself. And then I came. I eat in the doorway. It is only cold when somebody opens the door.' },
          { says: 'There are eighty-two of us. It is a very good number. Elder Hua Mian says that it is a number with somewhere to go.', when: [{ did: `${STAR}Court.odd` }] },
        ],
      },
    ],
    things: [
      { id: 'sign', name: 'A signpost with six arms', use: 'Read it', text: [{ says: ['All of the arms point in the same direction. “MISSION HALL.” “BATH.” “DORMITORY 7.” “DORMITORY 40.” Somebody has carved on the post: “It is true if you walk round it.”'] }] },
    ],
  },
  {
    id: `${STAR}Garden`,
    people: [
      {
        id: 'lu', name: 'Gardener Lü Ruoshui', who: 'She clips the hedges of the maze by day. By night they put themselves elsewhere.', look: 'oldWoman', hours: [5, 19], offers: [`${STAR}Garden.today`, `${STAR}Garden.lunch`],
        lines: [
          { says: 'I leave my shears at a corner, and in the morning it is a different corner that has my shears. I do not mind. It brings them back sharp.' },
          { says: 'You walked it the way one ought to. You asked the hedge. Most of them bring string.', when: [{ did: `${STAR}Garden.today` }] },
          { says: 'He has sent out a cabbage. For you. It is a good cabbage. I did not know that he had got as far as cabbages.', when: [{ did: `${STAR}Garden.lunch` }] },
        ],
        asks: [{ id: 'how', ask: 'How does one walk it?', says: 'A way that people use has no spider in it. The little lights in the air drift towards a way through, and hang about in a dead end. And if there is a bench, it was put there for those who were wrong.' }],
      },
      {
        id: 'qin', name: 'Qin Zhengxing', who: 'He went into the maze in spring, to deliver a note.', look: 'discipleMale', seen: [{ did: `${STAR}Garden.today` }],
        lines: [
          { says: 'Hello! Mind the peas. I am not lost. I know exactly where I am. It is only that it moves.' },
          { says: 'I have found the note, by the way. It says ‘Lunch at noon?’ I have been wondering whether I should still go.', when: [{ did: `${STAR}Garden.lunch` }] },
        ],
      },
    ],
    things: [
      { id: 'heart', name: 'The path to the heart', use: 'Look along it', text: [
        { says: ['Elder Hua Mian sits in the middle of it, people say, in the only chair, pruning a tree as high as your hand. The hedge closes, gently, like a person putting a finger into a book.'] },
        { says: ['The hedge looks you over, and leaves itself open by the width of a shoulder.'], when: [{ sect: 'nineStar' }, { sectRank: 3 }] },
      ] },
    ],
  },
  {
    id: `${STAR}Works`,
    people: [
      {
        id: 'panyi', name: 'Founder Pan Yi', who: 'She casts array discs, and keeps the ones that came out wrong.', look: 'stallholder', hours: [8, 20], offers: [`${STAR}Works.disc`],
        lines: [
          { says: 'A good disc does what it says on the rim. I have two hundred good ones, all alike. These others, now. I should not like to sell them. I go and look at them on my day off.' },
          { says: 'I have made nine more like it, or tried to. They come out good, every one. It is maddening.', when: [{ did: `${STAR}Works.disc` }] },
        ],
      },
      {
        id: 'mutou', name: 'Apprentice Mu Tou', who: 'He works under Luo Jiyuan, and has tea on his knees.', look: 'youthMale', hours: [8, 22], offers: [`${STAR}Works.tea`],
        lines: [
          { says: 'It can fight nine people. It can walk along a rope. I have asked it to pour a cup of tea, and I have been to the infirmary twice.' },
          { says: 'It does it every afternoon at four now, whether I am there or not. I have started to be there.', when: [{ did: `${STAR}Works.tea` }] },
        ],
      },
    ],
    things: [
      { id: 'flags', name: 'A rack of small flags', use: 'Look at them', text: [{ says: ['Red to stop, black to slow, white to be somewhere else. There is one plain yellow one, much used. “For lunch,” says the label. “Nobody comes in.”'] }] },
    ],
  },
  {
    id: `${STAR}Library`,
    people: [{
      id: 'cao', name: 'Librarian Cao Zhihui', who: 'She has every book that the sect ever owned, but one.', look: 'townswoman', hours: [8, 21], offers: [`${STAR}Library.overdue`],
      lines: [
        { says: 'You may sit at the desk. The shelves are for inner disciples, and the archive is for people who can say what they are looking for. You would be surprised how that thins them out.' },
        { says: 'She paid the fine! In coin that nobody has minted for two hundred years. I have had to open a drawer for it.', when: [{ did: `${STAR}Library.overdue` }] },
        { says: 'It is out again. She sent down for the second volume. I ran, I think. In a library.', when: [{ did: `${STAR}Library.overdue` }, { met: 'cao', days: 3 }] },
      ],
    }],
    things: [
      { id: 'gap', name: 'A gap on the shelf, as wide as a thumb', use: 'Look at it', text: [
        { says: ['It has been dusted every day. There is a small card in it: “OUT. Expected back.”'] },
        { says: ['“On Being Wrong About the Sky”, volume one. It smells of a room that has been shut. In the margin, on nearly every page, is one word, small and upright: “No.” On the last page it says: “Oh.”'], when: [{ did: `${STAR}Library.overdue` }] },
      ] },
    ],
  },
  {
    id: `${STAR}Master`,
    people: [{
      id: 'yushi', name: 'Attendant Yu Shi', who: 'He takes the Master her meals. Xuan Ji has not been out in a century, and he has never seen her.', look: 'discipleMale', hours: [6, 21],
      lines: [
        { says: 'Two knocks, and I turn round. When I turn back, the tray is empty. I have been told that I turn round very well. She sent it down in a note.' },
        { says: 'If it is about rank, an elder will take you up. If it is about anything else, I am afraid that she already knows.', when: [{ sect: 'nineStar' }] },
        { says: 'She asked me something! Through the slot. She asked what the weather was like. I said that there was none. She said: ‘Still?’', when: [{ did: `${STAR}Library.overdue` }] },
      ],
    }],
    things: [
      { id: 'slot', name: 'A slot in the tower door', use: 'Look at it', text: [{ says: ['Brass, at the height of a hand. The edge is worn on the inside. Small notes go in, and small notes come out. Whole laws of the sky have come out of there, folded in four. Most of them, though, says Attendant Yu Shi, are about figs.'] }] },
      { id: 'light', name: 'The window at the top', use: 'Look up', text: [{ says: ['The lamp up there goes out at dawn, and every morning, just before it does, a hand comes out and feels whether it is raining.'] }] },
    ],
  },
  // ==== Blood Moon Palace
  {
    id: `${MOON}Gate`,
    people: [
      {
        id: 'mei', name: 'Clerk Mei Men', who: 'He refuses people. He has refused two generals and his own brother, and he does it beautifully.', look: 'scholar', hours: [7, 21], offers: [`${MOON}Gate.no`],
        lines: [
          { says: 'Whatever it is, no. I say that first, so that we can both relax. Now, what was it?' },
          { says: 'You belong here. I cannot refuse you, it is not allowed. Say something unreasonable, now and then, would you? For practice.', when: [{ sect: 'bloodMoon' }] },
          { says: 'You kept it? People tear them up. They go off the end of the planks like snow, and I do work at them.', when: [{ did: `${MOON}Gate.no` }] },
        ],
        asks: [{ id: 'join', ask: 'Does anybody get in?', says: 'An elder decides. They will want to know what you have taken, and from whom, and whether you would do it again. If you have been good all your life, I should start with something small.' }],
      },
      {
        id: 'xia', name: 'Ferrywoman Xia', who: 'She rows visitors in and prisoners out, and charges both the same.', look: 'townswoman', serves: ['ferry'],
        lines: [
          { says: 'Sit in the middle. Not there. That is where the ones with rope on sit, and it is wet.' },
          { says: 'I heard nothing the other night. I am always hearing nothing. I hear it from sunset to sunrise, and it is very interesting.', when: [{ did: `${MOON}Gate.boat` }] },
        ],
      },
      {
        id: 'pin', name: 'The man in the second boat', who: 'He is here until somebody pays for him. He has been here since the plums.', look: 'merchant', offers: [`${MOON}Gate.boat`],
        lines: [
          { says: 'Good evening. Forgive me if I do not get up. I am the Song Family Grain Store, or a third of it. Who are you?' },
          { says: 'They have paid. All of it! And a basket of pears for the guards. My mother writes that I am to thank them for having me.', when: [{ chose: `${MOON}Gate.boat`, as: 'word' }, { met: 'pin', days: 2 }] },
          { says: 'I know what you are thinking. The rope was off, and I am still here. I got as far as the third post. There are leeches. I tied it on again myself, but I did the knot badly, and that is for you.', when: [{ chose: `${MOON}Gate.boat`, as: 'rope' }] },
          { says: 'You came back. That is civil of you. Most people walk past on the other side of the planks, and there is no other side.', when: [{ chose: `${MOON}Gate.boat`, as: 'leave' }] },
        ],
      },
    ],
    things: [
      { id: 'lamps', name: 'Red lamps on black water', use: 'Look along them', text: [{ says: ['Two rows of lamps go away from you, one above the water and one below it, and it is the one below that looks real. “Take, or be taken,” says the gate. Reflected, it reads the other way about, and is not very different.'] }] },
    ],
  },
  {
    id: `${MOON}Island`,
    people: [
      {
        id: 'hongzhi', name: 'Lamplighter Deng Hongzhi', who: 'He lights the red lamps at dusk, and does not look down.', look: 'porter', hours: [16, 24], offers: [`${MOON}Island.under`],
        lines: [
          { says: 'A hundred and eight. I light them, I count them, I go in. I count the ones on the posts. I do not count the others.' },
          { says: 'I slept. First night in a year. I do not know who it was, and I do not know that it was anybody. But one says good evening now, and it seems to be enough.', when: [{ did: `${MOON}Island.under` }] },
        ],
      },
      {
        id: 'shiyan', name: 'Oath Clerk Yan Shi', who: 'She writes down what is sworn on the stage, and then the date, and then what became of it.', look: 'youthFemale', hours: [9, 22], offers: [`${MOON}Island.oath`],
        lines: [
          { says: 'Anybody may swear. It costs nothing, up there. People come from as far as the Dust to do it, because they say that ours are the only ones that hold. That is only because we look in on them.' },
          { says: 'You kept it. I have put a small dot by it. I do not get to do many dots.', when: [{ chose: `${MOON}Island.oath`, as: 'kept' }] },
          { says: 'You told me yourself, so there is no string on the willow. There is a note here that says ‘broken, and said so’. I had to start a new column.', when: [{ chose: `${MOON}Island.oath`, as: 'broke' }] },
        ],
      },
    ],
    things: [
      { id: 'stage', name: 'The oath stage', use: 'Look at the boards', text: [{ says: ['The middle board is worn hollow by people kneeling, and the edge of the stage is worn by people backing off it. On a pole hangs a list of oaths that will not be taken: “For ever.” “Whatever happens.” “As long as there are stars.” Below it is written: “Be specific.”'] }] },
      { id: 'hall', name: 'The steps of the hall', use: 'Look up', text: [
        { says: ['Seven towers with seven red lights. Two guards look at you, and one of them, without moving his face, shakes his head.'] },
        { says: ['The guards let you by. “Wipe your feet,” says one of them, out of the corner of his mouth. “It shows, on the black.”'], when: [{ sect: 'bloodMoon' }, { sectRank: 1 }] },
      ], asks: HALL_ASKS },
    ],
    doors: [{ id: 'hallOpen', when: HALL_FOR }],
  },
  {
    id: `${MOON}Piles`,
    people: [
      {
        id: 'zhang', name: 'Clerk Qian Zhang', who: 'He keeps the accounts of the outer quarter. Everybody who lives there owes him for it.', look: 'scholar', hours: [8, 20],
        lines: [
          { says: 'They come with nothing, and we lend them all of it. The robe, the bed, the rice. I do not make a profit from it, I make a ledger.' },
          { says: 'Somebody has been over one of my bills. With a brush. It is very neat. I have found four more like it since, and it is all quite correct now, and I cannot eat.', when: [{ did: `${MOON}Piles.bill` }] },
        ],
      },
      {
        id: 'jie', name: 'Xiao Jie', who: 'Servant. He has been here for two years, and owes for three.', look: 'youthMale', hours: [6, 22], offers: [`${MOON}Piles.bill`],
        lines: [
          { says: 'It goes up. I work, and I pay, and it goes up. I thought that it was me. I am not good at sums.' },
          { says: 'I shall be done by the spring. I do not know what I shall do. Stay, I think. But I shall be able to not stay, and it makes the soup taste quite different.', when: [{ did: `${MOON}Piles.bill` }] },
        ],
      },
      {
        id: 'tou', name: 'Madam Tou Shi', who: 'Her teahouse is where thieves drink. Nothing has ever been stolen in it for longer than an hour.', look: 'stallholder', serves: ['teahouse'], offers: [`${MOON}Piles.pocket`],
        lines: [
          { says: 'They practise here. They are young, they have to practise somewhere. It is all back on the shelf by the fourth bell, or I water the tea.' },
          { says: 'They have been talking about you. ‘The one who looked.’ You have cost two of them their nerve. Have a bun.', when: [{ did: `${MOON}Piles.pocket` }] },
        ],
      },
    ],
    things: [
      { id: 'shelf', name: 'A shelf by the teahouse door', use: 'Look along it', text: [{ says: ['Five purses, a flute, a set of keys, a sleeping kitten, and one glove, all stolen since lunch. A card says: “Kindly take back your own. If it has more in it than before, that was a compliment.”'] }] },
    ],
  },
  {
    id: `${MOON}Pool`,
    people: [
      {
        id: 'zhusha', name: 'Sister Yu Zhusha', who: 'She teaches the first lesson in the blood arts, and faints at the sight of anybody else’s.', look: 'discipleFemale', hours: [9, 20], offers: [`${MOON}Pool.drop`],
        lines: [
          { says: 'My own, I do not mind at all, I have known it for years. It is other people’s. Elder Hong Lingxi says that it shows feeling. She puts a cushion behind me.' },
          { says: 'You did not spill any. The boy after you did, and I am told that I went down like a curtain.', when: [{ did: `${MOON}Pool.drop` }] },
        ],
      },
      {
        id: 'rong', name: 'Pool-keeper Wu Rong', who: 'He skims it, at dawn, with a net.', look: 'fisherman', hours: [4, 12],
        lines: [
          { says: 'Leaves, mostly. Everybody asks what I get out of it. Leaves. Once, a hat.' },
          { says: 'Shall I tell you a thing? It is three parts iron and one part madder root. There is some of the other in it. But if it were all what they say it is, think of the flies.', when: [{ met: 'rong', days: 3 }] },
        ],
      },
    ],
    things: [
      { id: 'steps', name: 'The shrine by the pool house', use: 'Look at it', text: [{ says: ['One bowl, one red candle, and a rack of clean bandages, rolled by size. “GIVE WHAT YOU CAN SPARE,” says the board, “AND THEN HAVE SOMETHING TO EAT.” Under it is a plate of liver cakes.'] }] },
    ],
  },
  {
    id: `${MOON}Tower`,
    people: [{
      id: 'an', name: 'Warder Ning Ande', who: 'He dusts three hundred lanterns, and knows which of them like it.', look: 'guard', hours: [7, 23], offers: [`${MOON}Tower.year`],
      lines: [
        { says: 'They signed. I want that to be understood. Every one of these is a contract, with a date. Some of them did not read it. But that is true of most contracts.' },
        { says: 'There is a clean ring on the shelf where she stood. I have not put anything on it.', when: [{ chose: `${MOON}Tower.year`, as: 'open' }] },
        { says: 'She has two years and nine months. We cross it off together, she and I. She gets brighter on the day.', when: [{ chose: `${MOON}Tower.year`, as: 'wait' }] },
        { says: 'They are at the grain store in Eelgrass, the two girls. I went on my day off. I looked in at the window. I told her, and she burnt so high that she cracked the glass.', when: [{ chose: `${MOON}Tower.year`, as: 'news' }] },
      ],
      asks: [{ id: 'top', ask: 'What is on the top floor?', says: 'Elders only. Elder Zhao Yin goes up at midnight with a book. I hear him turn the pages. Then he stops, and I hear them being turned back.' }],
    }],
    things: [
      { id: 'lanterns', name: 'A shelf of small lanterns', use: 'Read the labels', text: [{ says: ['“Signed for a ship.” “Signed for his eyes.” “Signed for a bet.” “Signed for ten years, for the rent.” In each is a light no larger than a grain of rice. When you read a label, that one leans towards you.'] }] },
      { id: 'chair', name: 'The reader’s chair', use: 'Sit down', text: [{ says: ['It is a plain chair with its back to the window. All the lanterns on this floor have been turned to face it. On the seat lies a novel, open on its front, at the part where the letter comes.'] }], seat: 'You read out half a page, not very well. All along the shelves the small lights lean forward.' },
    ],
  },
  {
    id: `${MOON}Duel`,
    people: [
      {
        id: 'modao', name: 'Old Mo Dao', who: 'He keeps the blades for the duels. He says that he sharpens them.', look: 'oldMan', hours: [8, 22], offers: [`${MOON}Duel.pair`],
        lines: [
          { says: 'First blood, and then everybody goes home. That is the rule. Nobody reads the rest of it. ‘Unless there is none.’ That is in there as well. I wrote it in.' },
          { says: 'They embraced. In the end. I have never seen that done before in front of the whole west stand.', when: [{ did: `${MOON}Duel.pair` }] },
        ],
      },
      {
        id: 'baibu', name: 'Nurse Bai Bu', who: 'She sees to whoever lost, first. Then she makes the winner wait.', look: 'washerwoman', serves: ['doctor'],
        lines: [
          { says: 'The loser on the bed, the winner on the step. It does them good to look at each other for a bit, with their mouths shut.' },
          { says: 'Xue Wuhen has never been in here. He says that he has never been touched. He sends down for bandages, though. Rather a lot, for somebody who has never been touched.', when: [{ met: 'baibu', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'stand', name: 'The west stand', use: 'Sit down', text: [{ says: ['Black benches, and a small ditch in front of them, so that nobody in the first row has to go home and explain.'] }], seat: 'The stage is empty and has been washed. It dries in the middle first.' },
    ],
  },
  {
    id: `${MOON}Inner`,
    people: [{
      id: 'suo', name: 'Locksmith Suo Jiang', who: 'He has the key to every room in the inner court, and nobody dares to rob him, because then who would do the locks?', look: 'townsman', hours: [9, 23], offers: [`${MOON}Inner.last`],
      lines: [
        { says: 'Seven locks a door is usual. They ask me who else has asked for an eighth. I say, I could not possibly tell you that. Then they ask for nine.' },
        { says: 'I went past the last door again. I have made it a lock. I made it very well, and it is in my bag. It is for my own front door. I have never dared to have one, in my position.', when: [{ did: `${MOON}Inner.last` }] },
      ],
    }],
    things: [
      { id: 'doors', name: 'A row of doors', use: 'Listen', text: [{ says: ['You hear someone inside stop breathing in order to hear better. Across the way someone else has done so too. It is the quietest court that you have ever been in, and nobody in it is asleep.'] }] },
    ],
  },
  {
    id: `${MOON}Court`,
    people: [{
      id: 'yinshui', name: 'Gardener Yin Shui', who: 'She keeps the head’s garden: one tree with white flowers, and water.', look: 'oldWoman', hours: [18, 6], offers: [`${MOON}Court.petals`],
      lines: [
        { says: 'He may not have a red flower. I mean that I will not. Everybody else in this place gives him red.' },
        { says: 'He asked me who had left the one. I said, a visitor. He said: ‘Leave it.’ It is brown now, and it is still there, and three hundred people walk round it.', when: [{ did: `${MOON}Court.petals` }] },
      ],
    }],
    things: [
      { id: 'water', name: 'The black water under the tree', use: 'Look into it', text: [{ says: ['It is so still that there seem to be two trees, growing out of each other’s feet. Ye Wushuang’s windows look onto it. There is no mirror in his house, the gardener says. He told the man who hung them to take them away.'] }] },
      { id: 'seat', name: 'A step at the edge', use: 'Sit down', text: [{ says: ['It is dry, and worn in one place. It is not a large place.'] }], seat: 'A petal comes down, and another comes up to meet it. Then there is one.' },
    ],
  },
  // ==== The Returning Lamp Soul Sect
  {
    id: `${LAMP}Road`,
    people: [
      {
        id: 'renan', name: 'Innkeeper Ren Anhe', who: 'She keeps the mourners’ inn. The walls are thick, and she put the kitchen in the middle.', look: 'townswoman', serves: ['bed'],
        lines: [
          { says: 'You do not have to say whom it is for. You can say that you were passing. We have had people who were passing every autumn for thirty years.' },
          { says: 'There is always soup after midnight. I leave the hatch open. It is surprising what people will tell a ladle.', hours: [22, 5] },
          { says: 'You sat with Tie Shulin. He has gone home. He left a tip, and he left the light on in his room, and I have left it on.', when: [{ did: `${LAMP}Road.face` }] },
        ],
      },
      {
        id: 'shulin', name: 'Tie Shulin', who: 'He has come to light a lamp for his wife, and has not gone up to the hall yet.', look: 'farmer', hours: [9, 23], offers: [`${LAMP}Road.face`],
        lines: [
          { says: 'I am only having a rest. It is a long road. I have been having a rest since the day before yesterday.' },
          { says: 'I lit it. I did not see her face. But I dropped the taper, and I heard, as plain as anything, what she would have said.', when: [{ did: `${LAMP}Road.face` }] },
        ],
      },
      {
        id: 'geng', name: 'Porter Hao Geng', who: 'He opens the gate at ten for the night walkers, and at four to let them in.', look: 'porter', hours: [20, 7], offers: [`${LAMP}Road.walk`, `${LAMP}Road.four`],
        lines: [
          { says: 'They go out in a line, one lamp each. I count. I do not say anything, because they do not, and it would sound so loud.' },
          { says: 'You came up the steps behind yours. That is how one can tell. When they go in front, at the end, it has gone well.', when: [{ did: `${LAMP}Road.walk` }] },
        ],
      },
    ],
    things: [
      { id: 'lamps', name: 'The unlit lamps along the road', use: 'Walk past one', text: [{ says: ['It lights as you come to it, and goes out when you have passed. It does not do that for the wind, or a fox. It does it for the donkey.'] }] },
      { id: 'wooden', name: 'A wooden man with a lamp', use: 'Watch it go by', hidden: { until: [{ did: `${LAMP}Craft.walk` }] }, text: [{ says: ['It patrols the bad stretch, where nobody living ought to go every night. It comes up out of the dark with its lamp. You know the walk before you can see anything else: it puts its feet down as you do. It even looks round at the same bend.'] }] },
    ],
  },
  {
    id: `${LAMP}Outer`,
    people: [
      {
        id: 'chang', name: 'Lampbearer Gong Chang', who: 'He makes twenty beds in the east dormitory, every evening, for nobody.', look: 'discipleMale', hours: [16, 22], offers: [`${LAMP}Outer.beds`],
        lines: [
          { says: 'They were always made by the evening bell, so we make them. Nobody could tell me who slept in them. But somebody once wrote down how they liked the pillow.' },
          { says: 'I got the east side for talking after the bell. I have asked to keep it. You did the seventh better than I do. I have undone it twice, to see how it goes.', when: [{ did: `${LAMP}Outer.beds` }] },
        ],
      },
      {
        id: 'lian', name: 'Lampbearer Bai Lian', who: 'She teaches the new ones to eat without a word. It is not strict. It is mostly about the pickles.', look: 'discipleFemale', hours: [8, 20], offers: [`${LAMP}Outer.salt`],
        lines: [
          { says: 'At supper nobody speaks. It is not for the dead, whatever they tell you. It is that we have talked to people in tears all day, and the ears get tired.' },
          { says: 'They still do your one. You know. With the elbow. It means ‘three dishes of pickles’ now.', when: [{ did: `${LAMP}Outer.salt` }] },
        ],
      },
    ],
    things: [
      { id: 'well', name: 'The well house', use: 'Look at the buckets', text: [{ says: ['Each bucket has a small lamp fixed over it, with a hood. One can go for water at any hour here, and there is always a light to go with, and one never has to ask anybody to come.'] }] },
    ],
  },
  {
    id: `${LAMP}Names`,
    people: [{
      id: 'miao', name: 'Copyist He Miao', who: 'She has the tray of things that nobody has a name for yet.', look: 'youthFemale', hours: [5, 20], offers: [`${LAMP}Names.thimble`],
      lines: [
        { says: 'The walkers bring them in at four. A buckle, a pipe, a shoe. I write down where they lay. Then I look at the list of halves, until my eyes cross.' },
        { says: 'She is on the stone now. Tong Sanniang. I ran my hand over it. Mu Shiyin told me not to, and then she did it as well.', when: [{ did: `${LAMP}Names.thimble` }] },
      ],
      asks: [{ id: 'halves', ask: 'What is the list of halves?', says: 'Sometimes one only finds a family, and sometimes only what somebody was called at home. There are two long columns. Most of them are the two halves of someone. One only has to know whose.' }],
    }],
    things: [
      { id: 'shelf', name: 'A shelf of lamps', use: 'Look along it', offers: [`${LAMP}Names.light`], text: [
        { says: ['Some have a name under them, some have a drawing, and one has a recipe for beans. They are filled at eight in the evening, all of them, by somebody who says good evening to each.'] },
      ] },
      { id: 'steps', name: 'The steps of the Hall of Names', use: 'Sit down', text: [
        { says: ['At six in the morning, after the small bell, the names are read out from here. It is a different page each day. It takes some years to get to the end, and by then it has got longer.'] },
      ], seat: 'Nobody wails in here. It stops at the gate. The man next to you is eating an apple, as quietly as that can be done.' },
    ],
  },
  {
    id: `${LAMP}Inner`,
    people: [{
      id: 'shuian', name: 'Keeper Shui An', who: 'She keeps the dream hall, and yawns only on purpose, to start the others off.', look: 'discipleFemale', offers: [`${LAMP}Inner.dream`],
      lines: [
        { says: 'They lie in a ring with their heads together, and it runs a little, from one to the next. That is the lesson. One learns whose it is. It is harder than you would think, with your own.' },
        { says: 'He came to ask who had been in his kitchen. He said that you had put the chair back where his grandmother used to have it.', when: [{ did: `${LAMP}Inner.dream` }] },
      ],
    }],
    things: [
      { id: 'cell', name: 'A quiet cell', use: 'Sit down', text: [{ says: ['A mat and a lamp. On the wall somebody has written, very small, where one would see it only from the mat: “Yes, that too.”'] }], seat: 'You sit. Your thoughts come in one at a time, and look round, and find that there is only the one mat.' },
    ],
  },
  {
    id: `${LAMP}Craft`,
    people: [{
      id: 'muqing', name: 'Ou Muqing', who: 'She makes wooden walkers that carry a lamp where it is not safe to send a person.', look: 'stallholder', hours: [8, 21], offers: [`${LAMP}Craft.walk`],
      lines: [
        { says: 'A leg is easy. It is the walking that is hard. If they walk like nobody, then people out there in the dark are afraid of them. So each has to walk like somebody.' },
        { says: 'It went out last night with yours. A woman followed it all the way to the gate. She told the porter that it had seemed like a nice person.', when: [{ did: `${LAMP}Craft.walk` }] },
      ],
      asks: [{ id: 'loud', ask: 'What was that crash?', says: 'That is Kou Xiaoman, next door. If you hear a crash and then a laugh, it is a good lamp. If you hear a crash and then nothing, go in and say something kind.' }],
    }],
    things: [
      { id: 'sheds', name: 'The drying sheds', use: 'Look in', text: [{ says: ['Racks and racks of incense, a finger thick, and each batch has a small paper: “Rain on a warm road, says Bai Lian.” “Shoes, says Chai Dou.” “Very pleasant, says everybody.” The last has been underlined, with some force.'] }] },
    ],
  },
  {
    id: `${LAMP}Orchids`,
    people: [
      {
        id: 'yu', name: 'Little Rain', who: 'The steward’s granddaughter, seven. He chose the name. She has never seen any.', look: 'childGirl', hours: [7, 19], offers: [`${LAMP}Orchids.rain`],
        lines: [
          { says: 'Is it true that it comes down on everybody? Even if they have done nothing?' },
          { says: 'He is telling people about it. He says that it came from the west, and that he had felt it in his elbow. Grandmother says that it was a sieve. They both look very pleased.', when: [{ did: `${LAMP}Orchids.rain` }] },
        ],
      },
      {
        id: 'wife', name: 'Grandmother Luan', who: 'The steward’s wife. She has the use of all the sieves.', look: 'oldWoman', hours: [6, 20],
        lines: [
          { says: 'He goes out every morning and looks up. Then he comes in and tells me. Thirty years. I say, ‘Is there, dear?’ and give him his noodles.' },
          { says: 'I saw his face. I have not seen that one since we were courting. He got his good hat wet, and he will not let me dry it.', when: [{ did: `${LAMP}Orchids.rain` }] },
        ],
      },
    ],
    things: [
      { id: 'bucket', name: 'A bucket with a line painted in it', use: 'Look at it', text: [{ says: ['The steward made it to measure how much has fallen. It stands in the middle of the terrace, on a post, and it has been cleaned every spring. There is a leaf in it.'] }, { says: ['There is about a finger’s breadth of water in it. Somebody has painted a second line there, with a date, and gone over it twice.'], when: [{ did: `${LAMP}Orchids.rain` }] }] },
    ],
  },
  {
    id: `${LAMP}Mirror`,
    people: [{
      id: 'heng', name: 'Warden Jing Heng', who: 'She lets people into the mirror hall one at a time, and has a blanket ready.', look: 'staffFemale', hours: [6, 21], offers: [`${LAMP}Mirror.face`],
      lines: [
        { says: 'Nobody has beaten it. People have come out, though. The ones who came out quickest were a baker, and a nun, and somebody’s mother who was looking for the bathroom.' },
        { says: 'It stood there for a while, after you had gone. I looked through the hatch. It was trying to see round the door.', when: [{ did: `${LAMP}Mirror.face` }] },
      ],
    }],
    things: [
      { id: 'ring', name: 'The ring', use: 'Look at the marks', text: [{ says: ['The scorch marks are all outside the ring. Soul force, the warden says, goes where one is looking, and most people look at the audience.'] }] },
    ],
  },
  {
    id: `${LAMP}Needles`,
    people: [{
      id: 'tiesuo', name: 'Chain-guard Lang Suo', who: 'He stands where the chain bridge begins, with the roofs of the sect far down between his boots, and is afraid of heights.', look: 'staffMale', offers: [`${LAMP}Needles.word`],
      lines: [
        { says: 'I asked for the night watch, so that I could not see it. Nobody had told me about the lamps. Now I know exactly how far down it is, and all along the way.' },
        { says: 'It is all there now. I look at it when I start, and when I finish. In between I look at my feet.', when: [{ did: `${LAMP}Needles.word` }] },
      ],
    }],
    things: [
      { id: 'view', name: 'The lookout on the great needle', use: 'Look down', text: [
        { says: ['Rock, chains, and a long way under them the roofs of the sect. By day it looks like something that was spilt.'] },
        { says: ['By day it looks like something that was spilt. You know better. You look for the place where the last stroke is.'], when: [{ did: `${LAMP}Needles.word` }] },
      ] },
    ],
  },
  {
    id: `${LAMP}Head`,
    people: [{
      id: 'yunfu', name: 'Oil-bearer Yun Fu', who: 'She carries the oil up to the great lamp, one jar each evening, and will not be helped.', look: 'staffFemale', hours: [17, 21],
      lines: [
        { says: 'At eight he turns it. Everybody comes out into their doorway for it, even the cook. It does not do anything. It goes round once, and then it is facing the road again.' },
        { says: 'Two hundred and four steps, with a jar. No, thank you. I have thought about whom I would let carry it, and I have not met them yet.', when: [{ met: 'yunfu', days: 2 }] },
        { says: 'All right. You can take it as far as the first landing. As far as the landing, mind.', when: [{ met: 'yunfu', days: 6 }] },
      ],
    }],
    things: [
      { id: 'shrine', name: 'The founders’ shrine', use: 'Look in', text: [{ says: ['There is no statue. There are fourteen travelling coats on pegs, with road dust on the hems, and under each a pair of boots. They belonged to the ones who were away. Three have salt in the seams. One still smells, very faintly, of something for a fever.'] }] },
    ],
  },
  {
    id: `${LAMP}Ward`,
    people: [{
      id: 'feng', name: 'Keeper Feng Kou', who: 'He carries messages between two shut doors, and does not understand them.', look: 'monk', hours: [6, 22], offers: [`${LAMP}Ward.moves`],
      lines: [
        { says: 'This is as far as one goes. It is not a prison. They asked to be shut in, each for a reason, and we keep the reasons with the keys.' },
        { says: 'It is still going on. This morning the first hall sent only one word, and the second hall laughed. I had not known that there was a laugh in there.', when: [{ did: `${LAMP}Ward.moves` }] },
      ],
    }],
    things: [
      { id: 'hum', name: 'The ward towers', use: 'Listen', text: [{ says: ['Four of them, and each hums on one note. Together they come to a chord, almost. The keepers say that they sleep badly when it is right.'] }] },
    ],
  },
  {
    id: `${LAMP}Old`,
    people: [],
    things: [
      { id: 'floor', name: 'A floor with no walls', use: 'Look at it', offers: [`${LAMP}Old.round`], text: [
        { says: ['It has been swept this morning, as far as where the wall was, and not a hand further. The old woman’s broom leans in the corner. There is no corner. It leans on the bit of post that is left of one.'] },
        { says: ['It has been swept, and round the table there is a fresh curve in the dust. There is no table. On the ground, where the stove would be warm, she has set out a stool for you.'], when: [{ did: `${LAMP}Old.round` }] },
      ] },
      { id: 'step', name: 'A step', use: 'Sit on it', text: [{ says: ['It goes up to nothing. It is worn in the middle, and a little to one side, where people must have come out with something in their arms.'] }], seat: 'Behind you is a house, if you do not turn round.' },
      { id: 'pump', name: 'A row of pegs in a stump of wall', use: 'Look at them', text: [{ says: ['Seven, at seven heights. The lowest would be about right for somebody of four. Under it the plaster is dirty, all the same, from somebody who could not reach it and kept trying.'] }] },
    ],
  },
];
