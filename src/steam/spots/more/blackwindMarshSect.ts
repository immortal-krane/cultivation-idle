// DRAFTS: the second layer of Blood Moon Palace and of the four towns of the Blackwind Marsh (docs/world-plan/improve/HOW.md).
// Nothing of the game may import this file. The wild places of the marsh are in blackwindMarsh.ts.
import type { Hours, Mark } from '../../tasks/types';
import { HALL_STRING } from '../doorAndRoot';
import type { Ask } from '../types';
import type { More } from '../../works/types';

const L = 'blackwindMarsh', MOON = `${L}:moon`;
const GATE = `${MOON}Gate`, ISLAND = `${MOON}Island`, PILES = `${MOON}Piles`, POOL = `${MOON}Pool`, TOWER = `${MOON}Tower`, DUEL = `${MOON}Duel`, INNER = `${MOON}Inner`, COURT = `${MOON}Court`;
const REEDMOOR = `${L}:townReedmoor`, RUSH = `${L}:townWickhamlet`, FORD = `${L}:townCinnabarFord`, EELGRASS = `${L}:townEelmarket`;
const at = (id: string, says?: string, hours?: Hours): Mark => ({ id, ...(says ? { says } : {}), ...(hours ? { hours } : {}) });
/** Of the Palace, and standing so high in it. */
const ofMoon = (rank: number): Ask[] => [{ sect: 'bloodMoon' }, { sectRank: rank }];

export const MORE: More[] = [
  // ---- 256. The Gate over the Water
  {
    id: GATE,
    people: {
      mei: {
        offers: [`${GATE}.pass`],
        lines: [
          { says: 'Azure Cloud. Yes, one sees it. You stood back to let the ferry woman off. The answer is no, with a moon on it, and I have been asked to add: with interest.', when: [{ sect: 'azureCloud' }] },
          { says: 'Heavenly Thunder! I have a separate book for you. One of yours knocked in the year of the flood. He had not seen that it was open.', when: [{ sect: 'heavenlyThunder' }] },
          { says: 'You have a red string. So you are here, although you have not come in. I find that very well put. I put it.', when: [{ did: `${GATE}.pass` }] },
        ],
        asks: [
          { id: 'ways', ask: 'Ask who is let through, and how far', says: 'The stage, the duels, two floors of the tower and Madam Tou’s soup: anybody. The great hall: Outer Disciples. The pool and the inner court: Inner. The head’s court: Core. His garden: anybody, at night, and quietly. The top of the tower: elders. And if you ask me for the way out, that is free.' },
          { id: 'noAgain', ask: 'Say no to him, once, and stand there', says: 'He opens his mouth. He shuts it. Something passes over his face like the shadow of a bird. “You did not give a reason,” says Clerk Mei Men. “You did not even leave a gap where the reason would have been.” He sits down on the step. “Thirty years,” he says. “Who taught you that?”', when: [{ knows: `${L}:tombOfTheNinthSerpent.refusal` }] },
        ],
      },
      xia: {
        works: [{ is: 'ride', line: `${GATE}.punt` }],
        asks: [{ id: 'under', ask: 'Ask whether there is another way in', says: 'There are four that they know of. There is the one with the soup, and the one with the laundry, and the one that comes up in the outer quarter when you have gone down on the island. And there is mine. I have a boat, and people have to eat.', when: [{ did: `${GATE}.boat` }] }],
      },
    },
    rides: [{
      id: `${GATE}.punt`, place: GATE, name: 'Ferrywoman Xia’s round', by: 'ferry', fare: 1, says: '“Sit in the middle,” says Ferrywoman Xia. “I go round the whole of it. People think that it is one house. It is eight, and they do not speak to each other.”',
      stops: [
        { place: ISLAND, name: 'The island, with the stage' }, { place: DUEL, name: 'The Duel Ground' }, { place: TOWER, name: 'The Soul Tower' }, { place: PILES, name: 'The outer quarter' },
        { place: POOL, name: 'The Crimson Pool', when: [{ did: `${GATE}.pass` }], shut: '“For the shrine?” says Xia. “Everybody says the shrine. Get a string from Mei Men, and I shall believe it.”' },
        { place: COURT, name: 'The head’s garden, from the water', when: [{ did: `${COURT}.petals` }], shut: '“One goes there to work,” says Xia, “or one does not go there. If old Yin Shui knows you, that is another matter.”' },
      ],
      talk: [
        '“That is where I put the prisoners off,” says Xia. “And that is where I pick them up again. In between I do not ask. They all say that the soup is good.”',
        'Red lamps go by above you, and red lamps go by below you. You sit quite still in between, like the filling of something.',
        '“I had an elder in here last night,” she says. “He was sick over the side. That is the whole story. But I like to think of it.”',
        'A window opens, high up. Somebody throws out a flower, and shuts it at once, as if it had been a crime.',
        '“My mother rowed the same round,” says Xia, “in the same boat, for the same three houses that do not pay.”',
        'You pass a boat which has no light. Xia raises a finger from the pole, and in the other boat somebody raises a finger too.',
      ],
    }],
    tasks: [{
      id: `${GATE}.pass`, title: 'Here, but not in', land: L, sub: 'Clerk Mei Men', when: { hours: [7, 21], done: [`${GATE}.no`] },
      asks: ['“There is a form,” says Clerk Mei Men, and it seems to cost him something. “I do not mention it. It is for persons who are here and have not come in: a cousin with a clean shirt, a man about the chimney. One gets a red string round the wrist. I am obliged to refuse everything that is asked for on it. You will see the difficulty.”'],
      parts: [
        { is: 'solve', says: 'Three lines are to be filled in, and he may refuse each of them. He has already dipped the pen. What do you write?', right: ['refuse', 'nothing', 'thanks'], wrong: '“No,” says Clerk Mei Men, with real regret. “There I can say no. Shall we try again? I have the whole day, and I am rather enjoying it.”', turns: [
          { id: 'enter', label: '“I request to be let in”' }, { id: 'refuse', label: '“I request to be refused entry”' }, { id: 'nothing', label: '“Reason for the visit: none”' }, { id: 'important', label: '“Reason for the visit: important”' }, { id: 'thanks', label: '“In case of refusal: thank you”' },
        ] },
        { is: 'choose', says: 'He reads it. He reads it backwards. If he refuses the first line then he has let you in. “It is watertight,” he says softly. “Now I have only to put down as what.”', options: [
          { id: 'cousin', label: 'As somebody’s cousin', says: '“Whose?” says Mei Men. Behind him a very large guard says, without turning his head: “Mine.” It has never been explained. He nods to you now whenever you come by, as one does with relations.' },
          { id: 'chimney', label: 'As the man about the chimney', says: 'He ties the string himself. There are eleven people in the Palace who from that day on ask you, whenever they see you, about their chimney. You have learned to say: “It draws.”' },
          { id: 'visitor', label: 'As a visitor', says: '“That is all?” says Clerk Mei Men. He looks for the column, and there is none. He has to rule one. In all these years nobody had thought of telling the truth on it.' },
        ] },
      ],
    }],
  },

  // ---- 257. The Palace Island
  {
    id: ISLAND,
    people: {
      hongzhi: { offers: [`${ISLAND}.below`], lines: [{ says: 'You went down there. On purpose! And it was only a cellar? With shelves? I am going to tell the one below. He will be so relieved.', when: [{ did: `${ISLAND}.below` }] }] },
      shiyan: { asks: [{ id: 'head', ask: 'Ask whether the head ever comes out here', says: 'For an oath, no. For a breaking, yes. He stands at the back, in an ordinary coat, and nobody turns round, because nobody wants to be the one who has noticed. Afterwards he asks me how I spelt the name.' }] },
    },
    things: { hall: { asks: HALL_STRING } },
    newThings: [
      { id: 'gallery', by: 'hall', name: 'The gallery of the great hall', use: 'Go in and stand at the back', hidden: { until: ofMoon(1), hint: 'The two guards look past you at the same spot in the air. That is the great hall, and it is for Outer Disciples.' }, text: [
        { says: ['Black pillars, black boards, and a chair at the far end with nobody in it. The six elders are standing round it and speaking to it. From time to time they stop, exactly as if it had answered.', 'Then you see him. Ye Wushuang is sitting on the steps at the side, with a cup of tea, and is listening to what they say when they think that they are talking to him.'] },
      ] },
      { id: 'waterStair', by: 'stage', name: 'A stair that goes into the water', use: 'Look down', hidden: { until: [{ did: `${ISLAND}.under` }], hint: 'The boards behind the stage are wet in one place. It has not rained.' }, text: [
        { says: ['It goes down behind the stage, nine steps in the air and the rest under water. It is swept, right down as far as one can see. Somebody uses it.'] },
        { says: ['Nine steps in the air, twelve under water, and at the bottom a door that opens inwards. You know that now. You look at the red lamps on the water, and think of the one that you hung up yourself.'], when: [{ did: `${ISLAND}.below` }] },
      ] },
      { id: 'lowRoom', by: 'waterStair', name: 'The room under the hall', use: 'Go down again', hidden: { until: [{ did: `${ISLAND}.below` }] }, text: [
        { says: ['The air is stale, and dry, and there is a window in the wall, as thick as a loaf. Through it you see the underneath of the black water. All the lamps hang there with their feet up, and past them, quite slowly, goes the shadow of a crocodile.', 'On the shelves are oaths, tied in bundles, two hundred years of them. The ones that were kept have the thinner bundle. But it goes all the way back.'] },
      ], seat: 'It is so quiet that you hear the water leaning on the glass. Nobody would find you here. On the other cushion somebody has left a novel.' },
    ],
    changed: [{ id: 'lampBelow', by: 'waterStair', when: [{ did: `${ISLAND}.below` }] }],
    tasks: [{
      id: `${ISLAND}.below`, title: 'Twelve steps under', land: L, sub: 'Lamplighter Deng Hongzhi', when: { hours: [19, 24], realm: 1, done: [`${ISLAND}.under`] },
      asks: ['“There is a light down there,” says Lamplighter Deng. “Not one of mine. I hang them up, I know which are mine. It is behind the stage, under the stair, and it goes out when somebody walks over the boards.” He has got used to there being one more than there should be. But he would like to know what it is doing.'],
      parts: [
        { is: 'marks', inOrder: true, within: 75, holding: 'shellLamp', marks: [at('step9', 'You take one breath, and it has to last. The water is as black as a shut eye.'), at('step15', 'There is a rail here. It is polished. A good many hands have gone down it.'), at('waterDoor', 'It opens inwards. You fall into a room, with a good deal of marsh.')], spoilt: { breath: 'You had too little breath, and had to turn round. The lamplighter hauls you out by the collar with his eyes shut. “Is there anyone?” he says. “Do not tell me.” Begin again at the ninth step.' } },
        { is: 'choose', says: 'In front of you sits Elder Zhao Yin, the terror of the Soul Tower, in his socks, with a novel and a plate of biscuits. For a moment nobody says anything. “I come down here,” he says at last, “because up there people knock.”', options: [
          { id: 'quiet', label: 'Say that you were looking for the chimney', says: '“It draws,” says Zhao Yin slowly. He looks at you, over his spectacles, and reads you like a line that somebody has added. Then he moves the plate of biscuits by the width of a hand.' },
          { id: 'end', label: 'Ask whether the book ends well', says: '“I do not know,” says the elder. “I always stop before the last chapter, and go back. I have been doing so for eleven years.” You both look at the last chapter. It is quite thin.' },
          { id: 'lamp', label: 'Hang up a lamp outside for him', says: 'It is a red one, on the rail, under water, with its feet up. If it is burning, there is somebody in. Lamplighter Deng says good evening to it on his round, and it has gone out only once since, very briefly, as if it had nodded.' },
        ] },
      ],
    }],
  },

  // ---- 258. The Outer Quarter
  {
    id: PILES,
    people: {
      jie: {
        offers: [`${PILES}.water`],
        lines: [{ says: 'Fan Lu says that you cheated. I said, at carrying water? He said, yes, by stopping. He has not talked about anything else since. I have never seen him so happy.', when: [{ did: `${PILES}.water` }] }],
      },
      zhang: { offers: [`${PILES}.pills`], works: [{ is: 'supply', house: `${PILES}.kitchen` }], asks: [{ id: 'pay', ask: 'Ask how one pays off a bed', says: 'By contribution. One carries, one scrubs, one brings the kitchen what it lacks. I write it down on the one side, and on the other I write down the soap. I used to have to add up the soap twice. I have stopped doing that.', when: [{ did: `${PILES}.bill` }] }] },
    },
    newPeople: [{
      id: 'fanLu', by: 'jie', name: 'Fan Lu', who: 'Servant, in the bunk above Xiao Jie’s. They have been trying to outdo each other for two years.', look: 'youthMale', hours: [6, 22],
      works: [{ is: 'gift', likes: ['steamed_spirit_rice', 'honey_salve', 'roast_beast_meat'], says: '“What do you want for it?” says Fan Lu. He turns it round and looks for the bill. “Nothing? You had better not let anybody see that. Wait. Give it here.”' }],
      lines: [
        { says: 'I was here first. In the queue, I mean. In general I was second, by one day, and he never lets me forget it.' },
        { says: 'We have halved it. Him and me. It was not enough for either of us, and so we were both equally ill, and then we both had to laugh. Do not tell anybody that we talk.', when: [{ did: `${PILES}.pills` }] },
        { says: 'If he goes in the spring, who is going to be in the bunk underneath? I am only asking. It might be somebody who does not snore. I should not get any sleep.', when: [{ bond: 'fanLu', of: 2 }] },
      ],
      asks: [{ id: 'jie', ask: 'Ask what he has against Xiao Jie', says: 'He came a day before me, and he got the bunk by the stove pipe. I have counted it up. That is seven hundred warm nights. I do not want to have them back. I only want him to say that they were warm.' }],
    }],
    newThings: [
      { id: 'bunks', by: 'jie', name: 'The servants’ sleeping hall', use: 'Look at the bunks', works: [{ is: 'rooms', inn: `${PILES}.bunks` }], text: [
        { says: ['There are sixty bunks, one above the other, and each has a small lock on it. You wonder what one would lock into a bed. Then you see that the locks are on the pillows.'] },
        { says: ['Sixty bunks, and sixty locks. On two of them, one above the other by the stove pipe, the locks are hanging open.'], when: [{ did: `${PILES}.pills` }] },
      ] },
      { id: 'hatch', by: 'shelf', name: 'A hatch behind the flour', use: 'Lift it', hidden: { until: [{ did: `${ISLAND}.below` }], hint: 'The flour sacks in Madam Tou’s store always stand a little to one side.' }, text: [
        { says: ['Wet steps go down, and there is a smell of biscuits. So that is how he gets them. On the inside hangs a slate: “Two dozen. Plain. You never saw me. Zh.” Underneath, in Madam Tou’s writing: “Saw whom?”'] },
      ] },
    ],
    inns: [{
      id: `${PILES}.bunks`, place: PILES, name: 'The beds of the outer quarter', rooms: [
        { id: 'mat', name: 'A mat by the door', price: 1, says: 'For visitors. The draught comes in under the door, and the cat goes out over you. The clerk charges for the cat, but he will take it off if one asks.' },
        { id: 'bunk', name: 'A servant’s bunk', price: 1, when: [{ sect: 'bloodMoon' }], says: 'You belong here, and so it costs the same as for a visitor, only that you have to thank him for it. It is narrow, and warm from whoever has just got up.' },
        { id: 'cell', name: 'A room with a door', price: 3, when: ofMoon(1), quiet: true, says: 'It is for Outer Disciples. It has a door, a lock and a hook. On the inside somebody has kept count of the days up to a hundred, and then he has written: “Have stopped minding.” And under that: “No.”' },
      ],
      book: [
        '“Bed. Pillow (extra). Dark (free).” It is the clerk’s hand. The whole book is really a bill.',
        '“Was visited in the night by my own purse. It had come back.”',
        '“The one above me grinds his teeth in time with the one below me. In between I have slept very well.”',
        '“Third night. They have begun to say good night to me. I do not know what they want.” And below, in five different hands: “Nothing.” “Nothing.” “Your boots.” “Nothing.” “Good night.”',
        '“I came to rob the place, and left with a scarf. It was given to me. I have no idea how one enters that.”',
      ],
    }],
    supplies: [{
      id: `${PILES}.kitchen`, place: PILES, name: 'The kitchen of the outer quarter', says: 'The great hall sends down what is left over, and that is not much, since crows live there as well. What the kitchen lacks hangs on a nail by the door. Clerk Qian Zhang enters it in the good column, and holds the pen as if it hurt.',
      wants: [
        { goods: [['spirit_rice', 20]], says: 'Rice, twenty measures. “One can make soup of anything,” says the cook, “but one does have to be able to say of what.”' },
        { goods: [['mud_eel', 3]], says: 'Three eels, fresh. The last ones had come by way of the guardroom, and there was only the middle left of them.' },
        { goods: [['beast_meat', 10]], says: 'Ten pieces of meat. It need not be known of what. It would be better if it were not.' },
        { goods: [['spirit_wood', 15]], says: 'Fifteen logs, dry. In a palace on stilts one thinks twice before burning the furniture.' },
        { goods: [['honey_salve', 4]], says: 'Four pots of salve, for hands. They scrub the black boards with sand here.' },
      ],
      ranks: ['somebody who brings something', 'the friend of the kitchen', 'one of the quarter'],
      thanks: [
        'The cook looks into the sack, and then into your face, and then into the sack. “And where is the catch?” she says. She looks for it for the whole evening.',
        'There is a bowl for you now. It hangs on its own hook. It has not been stolen, and in that quarter there is hardly any other way of saying it.',
        'They stood up when you came in, all sixty of them. Then they noticed what they had done, and each of them pretended to be looking for something on the floor.',
      ],
    }],
    tasks: [
      {
        id: `${PILES}.water`, title: 'Four buckets, and Fan Lu', land: L, sub: 'Xiao Jie', pay: { stones: 6 }, when: { hours: [6, 22] },
        asks: ['The washhouse wants hot water from the Crimson Pool, and whoever is there first with it gets the mark in the book. For two years that has been either Xiao Jie or Fan Lu. “I have a cough,” says Xiao Jie. He gives you the yoke. “It would be the first time that he had lost to somebody else. He would be furious. Please.”'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'yoke', marks: [at('poolTap'), at('redWalk', 'The boards are wet. From behind you comes a sound of feet, and of somebody who is trying not to breathe loudly.'), at('dyeRow', '“On the left!” shouts Fan Lu. It is a trick. There is no left here, there is only marsh. Then there is a crack.')], spoilt: { spilt: 'Half of it is on the boards. Fan Lu jumps over it, and over you, and laughs, and then he comes back and picks up your bucket. “Again,” he says. “That does not count.”' } },
          { is: 'choose', says: 'He has one leg through the planks up to the hip. His four buckets are standing beside him, and not a drop has gone over. “Go on, then,” says Fan Lu. He looks straight ahead. “Do you want it in writing?”', options: [
            { id: 'pull', label: 'Put the yoke down, and pull him out', says: 'He weighs hardly anything. You go the rest of the way side by side, and neither of you says that you are walking in step. At the door you both stop, in order to let the other one go first, and it takes quite a long time.' },
            { id: 'both', label: 'Take his buckets as well', says: 'You go twice. You put his down first, and then your own. The laundress writes it in the book as it stood on the floor. “That is not possible,” says Fan Lu, when he gets there on one shoe, and reads it. He reads it four more times.' },
            { id: 'win', label: 'Go past him. A race is a race', says: 'You are there first, and have the mark, and the water is hot. When you come back with a plank he is still sitting there. “Good,” he says. He means it. “Now the leg.” He tells people about it for weeks, and in his story it was a crocodile.' },
          ] },
        ],
        end: '“Best of a hundred,” says Fan Lu. He is standing in the door of the washhouse, in one shoe, scarlet, and holding on to the post.',
      },
      {
        id: `${PILES}.pills`, title: 'Seven pills for sixty', land: L, sub: 'Clerk Qian Zhang', when: { hours: [8, 20], done: [`${PILES}.bill`] },
        asks: ['“Each month the hall sends down seven pills for sixty servants,” says Clerk Qian Zhang. “I am to hand them out by merit. So I have always handed them out by price.” He pushes the box over to you as if it were hot. “Since the business with the bills I cannot do it any more. My stomach. You do it.”'],
        parts: [
          { is: 'marks', marks: [at('list', 'Sixty names. Nine of them have a fever. Two of those say that they have not: Xiao Jie, because of Fan Lu, and Fan Lu, because of Xiao Jie.'), at('box', 'Seven pills. You count them again. It is always seven. There are eleven elders, and nobody has ever had the idea of sending down eleven.')] },
          { is: 'choose', says: 'All sixty have come, and are standing about by chance.', options: [
            { id: 'sick', label: 'To the nine with a fever. They must share', says: 'You break them. There is a good deal of grumbling, and then comes the last half, and there are two left, one from the lower bunk and one from the upper. They look at the half. “You,” says Fan Lu. “No, you,” says Xiao Jie. It goes on for so long that the half begins to melt.' },
            { id: 'lots', label: 'Draw lots, in front of everybody', says: 'Nobody has ever seen that done in the Palace: something where one could look on. The old laundress wins one, and has to sit down. She has been here for forty years. She does not take it. She keeps it in a box, and shows it to people.' },
            { id: 'soup', label: 'All seven into the soup', says: 'The cook says that she has seen nothing, and stirs. It comes to very little each. But all of them sleep that night, and there is no sound in the hall but sixty people breathing, and the clerk stands in the door and listens as if it were a sum that has come out.' },
          ] },
        ],
      },
    ],
  },

  // ---- 259. The Crimson Pool
  {
    id: POOL,
    people: {
      zhusha: {
        offers: [`${POOL}.second`],
        asks: [{ id: 'cost', ask: 'Ask what the blood arts cost', says: 'I tell every class, in the first hour. If it is your own, it costs you a nap. If it is given to you, it costs you a debt. If you take it, it costs you karma, and that does not grow back. Then I ask who would like to go home. There is always one, and I walk with him as far as the gate.' }],
        lines: [{ says: 'You asked him first. I heard it through the screen. I have put it in the lesson: “First one asks.” The elders wanted to know which scripture it is from.', when: [{ chose: `${POOL}.second`, as: 'ask' }] }],
      },
      rong: { asks: [{ id: 'hot', ask: 'Ask which of the baths is for whom', says: 'The small one in front is for feet, and for anybody. The next is iron, it is good for the back. Behind the screen you need a string. And the round one at the end, that one is for those who are of the house. You will ask me whether it is blood. I shall say that it is beetroot. That is my joke. There is only a little beetroot.', when: [{ met: 'rong', days: 1 }] }] },
    },
    newThings: [{
      id: 'baths', by: 'rong', name: 'The baths of the pool house', use: 'See which one is free', works: [{ is: 'pool', pool: `${POOL}.baths` }], text: [
        { says: ['Steam, and five basins, each a little redder than the one before. On a hook by each hangs a board which says what it does, and below, in larger letters, what it costs. That was Sister Yu Zhusha. She insisted on it.'] },
      ],
    }],
    pools: [{
      id: `${POOL}.baths`, place: POOL, name: 'The baths of the pool house', says: 'Wu Rong skims them at dawn, all five. “It is three parts iron,” he says. He does not say what the fourth is, and he does not say that there is no fourth.',
      pools: [
        { id: 'feet', name: 'The foot basin', heat: 1, says: 'It is pink. Three pilgrims, a grocer and a hangman are sitting round it with their trousers rolled up, and are talking about the price of cabbage.' },
        { id: 'iron', name: 'The iron bath', heat: 2, says: 'Rust red, and it smells of a key. One comes out of it as if one had been hit all over, very gently, by somebody who meant well.', herbs: [['spirit_grass', 8], ['bloodvine', 1]] },
        { id: 'screen', name: 'Behind the screen', heat: 3, when: [{ did: `${GATE}.pass` }], shut: 'A hand comes round the screen, takes your bare wrist, turns it over, and looks for a string.', says: 'It is dark red, and one does not see one’s knees. An old man with his eyes shut says: “New? Do not talk to it.” That is all that he says.' },
        { id: 'house', name: 'The round bath', heat: 4, when: ofMoon(1), shut: '“For the house,” says Wu Rong, and turns the board round. On the back it says the same.', says: 'It has a pulse. Yours, says Wu Rong, it is only yours, it comes back off the walls. You have both hands on the rim, and count, and it is one ahead of you.' },
        { id: 'last', name: 'The bath with a lid', heat: 5, when: [...ofMoon(2), { realm: 3 }], shut: 'It has a lid, and on the lid sits Wu Rong. “Inner Disciples,” he says, “with a core in them. I have fished out others.”', says: 'You are in it for nine breaths. At the fourth you hear all the people who have ever sat here breathing in at once. You would swear to it. On the board, under “costs”, there is only: “Ask yourself afterwards.”' },
      ],
    }],
    tasks: [{
      id: `${POOL}.second`, title: 'Somebody else’s', land: L, sub: 'Sister Yu Zhusha', when: { sect: 'bloodMoon', sectRank: 1, realm: 2, hours: [9, 20] }, givesBy: { ask: { body: true }, take: { body: true, karma: -2 }, not: { insight: 'blood' } },
      asks: ['“This is the second lesson,” says Sister Yu Zhusha to the ceiling. “A drop that is not yours. I am going to say it slowly: if you take it, it will lie on your karma. If it is given to you, it will not. And if you leave it, you have passed too, and I like you best.” Behind the screen sits an old soldier with his sleeve rolled up. He does this for a bowl of soup.'],
      parts: [
        { is: 'marks', inOrder: true, holding: 'pin', marks: [at('screen', 'He is reading the bill of fare. “Take your time,” he says. “It is turnip.”'), at('sleeve', 'There are a great many small dots on his arm, in rows. Each of them is somebody who has passed.')], spoilt: { dropped: 'You have dropped the pin. Sister Yu Zhusha, who had heard it, has fainted as a precaution. Begin again at the screen.' } },
        { is: 'choose', says: 'The pin is clean. You are told that it is easier if one does not look at his face.', options: [
          { id: 'ask', label: 'Look at him, and ask', says: '“May I?” you say. He lowers the bill of fare. “That is a new one,” says the old soldier. He holds out his arm to you, and the drop comes by itself, quite round, and goes where you ask it to. “There,” he says. “It never does that for the others.”' },
          { id: 'take', label: 'Take it. It will weigh on your karma', says: 'It is quite easy. It comes to you like a dog that has been called by a stranger. You feel strong, and it lasts until the evening. He pulls down his sleeve, and goes on reading. You notice that he does not look at your face either.' },
          { id: 'not', label: 'Put the pin down', says: '“And the soup?” says the old soldier. You go and fetch it together. There are eleven dots in the top row that are only drawn on, with ink, he tells you, over the turnip. “She thinks that I do not know that she knows,” he says.' },
        ] },
      ],
    }],
  },

  // ---- 260. The Soul Tower
  {
    id: TOWER,
    topics: [{ id: `${TOWER}.lamps`, place: TOWER, name: 'What a soul lamp leans to', says: 'It does not lean to the window, and not to the warmth. It leans to whoever it is thinking of.' }],
    people: { an: {
      works: [{ is: 'library', library: `${TOWER}.books` }], offers: [`${TOWER}.wicks`, `${TOWER}.forged`],
      lines: [
        { says: 'You read the third one to the end. I can tell. You came down the stairs on the outside, along the shelves, so as to go past them all.', when: [{ knows: `${TOWER}.lamps` }] },
        { says: 'I have gone through all three hundred, with a glass. There were four. I have written to four families, and then I sat up here for a while. It was a good deal darker. It was not a bad thing, for it to be darker.', when: [{ did: `${TOWER}.forged` }] },
      ],
      asks: [{ id: 'rules', ask: 'Ask what one may read here', says: 'Down here everything. On the second floor one has to have been let in, by the string or by the coat. The third is for Inner Disciples, and there the books are on chains, so that nothing happens to the readers. And above that is Elder Zhao Yin, and I bring him his tea.' }],
    } },
    newThings: [{
      id: 'register', by: 'lanterns', name: 'The register of the lanterns', use: 'Turn the pages', hidden: { until: [{ did: `${TOWER}.wicks` }], hint: 'A thick book lies under the warder’s elbow. He does not take the elbow away.' }, text: [
        { says: ['One line for each: the name, what was signed for, how many years, and to whom it is paid. The last column is headed “Visited”. It is nearly empty. In the lines where there is something, it is always the same day of the month, and it is always the same hand. He has gone himself.'] },
        { says: ['Four lines have been ruled out in red, and beside each stands: “Never signed. Gone home.” The date is the same for all of them.'], when: [{ did: `${TOWER}.forged` }] },
      ] },
    ],
    changed: [{ id: 'fourRings', by: 'lanterns', when: [{ did: `${TOWER}.forged` }] }],
    libraries: [{
      id: `${TOWER}.books`, place: TOWER, name: 'The books of the Soul Tower', keeper: 'an', says: 'The books stand between the lanterns, one book, one lamp, one book, one lamp, so that one never has to look for a light. Nobody turns down the corner of a page here. Everybody has the feeling that it would be noticed.',
      floors: [
        { name: 'The ground floor', books: [`${TOWER}.house`, `${TOWER}.manners`, `${TOWER}.reeds`], shelves: ['customs'] },
        { name: 'The second floor', books: [`${TOWER}.leaning`, `${TOWER}.pool`], when: [{ did: `${GATE}.pass` }], shut: 'A chain across the stairs, and on it a red string, as an example. “One like that,” says Warder Ning Ande.' },
        { name: 'The third floor', books: [`${TOWER}.binding`, `${TOWER}.debts`], when: ofMoon(2), shut: '“Inner Disciples,” says the warder. He says it kindly, as one tells a child about a stove.' },
        { name: 'The top floor', books: [`${TOWER}.novel`], when: [...ofMoon(4), { did: `${ISLAND}.below` }], shut: 'The last stair is swept, and at the top of it stands a pair of slippers. Elders only. And even elders, one hears, are asked what they are reading.' },
      ],
    }],
    writings: [
      {
        id: `${TOWER}.house`, place: TOWER, title: 'How the House Stands on Water', by: 'Master Builder Shen Mu', kind: 'history',
        pages: [
          'The first head of the Palace asked me for a house in the marsh. I said that nobody builds in a marsh. He said: “Then nobody will be next door.” So we drove in piles. Ironwood lasts for three hundred years, as long as it is always wet, or always dry. It is only at the edge that it rots. I have thought about that a good deal since, with regard to people.',
          'There are nine hundred and twelve piles under the great hall. I know them all. The seventh from the left in the third row did not reach the ground. I told him. He asked: “Who knows it?” I said: “The pile, you and I.” He left it like that. He said that he wished to have one thing in the house which only looked as if it were holding something up, so that he should not forget what that looks like.',
          'Lamps above and lamps below was my wife’s idea. She said that whoever comes here at night ought not to be able to tell which way up he is. It has worked very well. I myself have been in the water four times. If you are reading this and are thinking of building something: first let the marsh have a look at it. Then ask your wife.',
        ],
      },
      {
        id: `${TOWER}.manners`, place: TOWER, title: 'Manners for Those Who Take', by: 'the Office of Oaths', kind: 'dao',
        pages: [
          '“Take, or be taken” stands over the gate, and therefore visitors believe that we have no manners. The opposite is the case. Where everybody takes one needs a good many of them. Do not take anything from somebody who is eating. Do not take from anybody the thing that they are holding. Nothing is to be taken on the stairs, since people fall.',
          'Whoever takes something says so. “I have your purse.” That is not boasting, it is a receipt. Whoever does not say so is a thief, and for thieves there is Madam Tou Shi’s teahouse, where they are given soup and a talking to. In case of doubt the smaller one goes first through a door. In case of doubt the larger one was there already.',
          'It is asked, every year, by one of the new ones: “And what if one does not want anything?” For that we have no rule. In two hundred years it has occurred three times. We gave them each a chair, and they sat there and looked quite contented. It made everybody very nervous. One of them is now the gardener.',
        ],
      },
      {
        id: `${TOWER}.reeds`, place: TOWER, title: 'Common Birds of the Marsh, Volume Two', by: 'somebody who had to wait', kind: 'beasts',
        pages: [
          'THE HERON. He stands. If you should ever have to spend a night standing in the reeds, do it as he does: on one leg, and think of a fish. The patrols are used to herons. A man on two legs catches the eye. I have counted seventeen patrols, and to all of them I was a heron.',
          'THE WARBLER. It says “kek”. It says it at anything whatever. There is a boy on the hill in the north-east who rings an alarm because of it. THE STORK. It has a nest on a chimney, and there are a good many more chimneys in this marsh than there are houses to go with them. I did not ask.',
          'THE CORMORANT. It dives under the Palace, and comes up again with something to eat on the other side. From this I conclude that one can get through. I am not a bird. But I have had a good deal of time to think it over, and tomorrow the tide of the patrols is at its lowest. If this is the last page, then I have got through. Volume One is in the novices’ house. I should be glad to have it sent on.',
        ],
      },
      {
        id: `${TOWER}.leaning`, place: TOWER, title: 'On the Leaning of Lamps', by: 'Warder Ning the Elder', kind: 'soul',
        pages: [
          'They burn without a draught, and they lean all the same. For the first ten years I thought that it was the building. I hung up a plumb line. The building is straight. Then I made a drawing of the shelves, with a small arrow for each lamp, and pinned up a map of the marsh beside it, and had to sit down.',
          'Lamp 40 leans to Eelgrass. Lamp 41 leans to the kitchen, and does so only at noon. Lamps 112 and 113 lean to each other. They were put on two different shelves. I have put them on the same one now. In the register it says: “Moved, on account of the damp.”',
          'So it is not the window, and it is not the warmth. A soul lamp leans to whoever it is thinking of. My colleagues say that a lamp cannot think. But it can be asked. One says a name in front of it, softly, and looks. I have said a great many names in here. Mine was among them once. Not one of them moved. That is quite in order. I would not have come either.',
          'My son has the keys after me. I have told him: dust them, and count them, and do not ask. He will ask. He has it from his mother.',
        ],
        study: { hours: 4, topic: `${TOWER}.lamps`, says: 'You go along the shelves with the drawing in your hand, and hold your breath in front of each of them. They all lean, every one of the three hundred, and no two of them quite alike. Now that you have seen it you cannot understand how you ever took it for a draught.' },
      },
      {
        id: `${TOWER}.pool`, place: TOWER, title: 'What Is in the Pool', by: 'Inspector Bai of the Accounts', kind: 'records',
        pages: [
          'I have been charged with finding out what the pool costs. Iron, from the diggings in the east: forty sacks a year. Madder root, from Reedmoor: nine sacks. The seller told me that they dye skirts with it. Salt, by the boatload. I asked what else goes in. I was told: “What people give.” I asked how much that is. I was told: “How much do people give?”',
          '[The page is stuck together with something brown.] I have stayed for a month and watched. Whoever comes out of it says that it is terrible, and comes back on the ninth. I held a cup of it against the light. I tasted it. I put down the following, for the head only: it is for the most part a very expensive bath.',
          'He sent my report back. In the margin he had written: “Correct. Do not tell anybody. It works because they are ashamed.” I have thought about that for longer than about anything else in the accounts. I put it under “assets”.',
        ],
        damaged: { pages: [1], mend: [['xuan_sheet', 2], ['spirit_grass_extract', 1]], says: 'Two pages have been stuck together with something brown. It smells of madder root, and not of anything else, and that by itself is an answer. With clean paper and a little extract one could part them.' },
      },
      {
        id: `${TOWER}.binding`, place: TOWER, title: 'The Contract for a Soul, with Notes', by: 'the Binding Workshop', kind: 'soul', chained: true,
        pages: [
          '“I, the undersigned, being awake and of my own will, lend the light that is in me for so many years, for this price, payable to these.” That is the whole of the contract. Everything after it is notes. There are ninety pages of notes. They exist because somebody once signed while he was drunk, and somebody once signed for his brother.',
          'NOTE 7. It has to be signed by the hand itself. If one guides the hand, then the light burns, but it burns the colour of milk, and flickers when it is spoken to. Such lanterns are worth nothing, and are worse than nothing, and belong at once back to where they came from. This note has been struck out, and written in again, in four different centuries’ ink.',
          'NOTE 31. After the time is up it is to be opened. Not on the next day, and not when it is convenient. If the warder is ill, then the cook opens it. NOTE 32. It has been asked whether one may refuse to go. One may. Then one is no longer a debt, one is a guest, and a guest is given a place by the window.',
        ],
      },
      {
        id: `${TOWER}.debts`, place: TOWER, title: 'Eleven Ways of Taking, and What They Weigh', by: 'Elder Hong, the great-aunt', kind: 'body', chained: true,
        pages: [
          'Of strength one can take: from the air, that weighs nothing. From food, that weighs as much as the food. From sleep, and one pays that back, with interest, on a day when it does not suit one. From one’s own blood: it weighs as much as an afternoon. Up to here I would teach it to my grandchildren.',
          'From somebody who gives it. That weighs as much as he does, and one carries him until one has given him something back. From somebody who has not been asked. I had a scale made in order to weigh that. I sat on the one side, and it did not move. I put on the pool, the hall and the tower, and it did not move. Then I understood that I had been sitting on the wrong side.',
          'I am teaching all eleven, because the house wishes it. I teach the last one as one shows somebody a well in the dark: so that they know where it is.',
        ],
        study: { hours: 6, gives: { insight: 'balance' }, says: 'You have read it twice, once as a pupil and once as whoever sits on the other side of the scale. The second time takes longer. Afterwards you go down, and look for somebody to whom you owe a bowl of soup.' },
      },
      {
        id: `${TOWER}.novel`, place: TOWER, title: 'The Ferryman’s Second Wife', by: 'a lady of Reedmoor', kind: 'stories',
        pages: [
          'It rained on the day on which Lin Mei came to the landing with one trunk and no umbrella. “You will be the second one,” said the ferryman, and he meant the second passenger. She slapped his face. That is how it began. [The page has been read so often that it is as soft as cloth.]',
          'Chapter nineteen. “If I go over now,” said Lin Mei, “I shall not come back.” He held the rope. He had held that rope for thirty years, and now he did not know what one does with a rope. “Then I shall say it now,” said the ferryman, “although it is raining.” [There is a biscuit crumb here, and a line in the margin, and beside it: “No! Say it on the boat!”]',
          'The last chapter. The edges of the pages are quite white. Nobody has read them yet. A strip of paper lies in between: “Zh.: not yet.” You could turn over. You look at the slippers, there, by the stairs, side by side. You find that you know what it is that he is afraid of. You put the strip back exactly as it was.',
        ],
      },
    ],
    tasks: [
      {
        id: `${TOWER}.wicks`, title: 'Three hundred, by hand', land: L, sub: 'Warder Ning Ande', again: true, pay: { stones: 5 }, when: { hours: [17, 23] },
        asks: ['“They do not want oil,” says Warder Ning Ande. “They want to be turned round. If one of them faces the wall for too long it gets low.” He gives you a soft cloth. “Up with it, wipe it, and set it down with its face to the room. And say good evening. You will feel silly. After the first shelf it stops.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'cloth', marks: [at('shelfRent', '“Signed for the rent.” There are forty of them. They all give a little warmth, like cows.'), at('shelfShips', '“Signed for a ship.” When you say good evening it burns up, and then sees that it was not from the harbour.'), at('shelfPair', 'Two of these stand closer together than the others, and there is dust all round them and none in between.'), at('shelfLast', 'The last one is empty. It is polished. The warder says that one never knows.')], spoilt: { dropped: 'It slipped. The warder has caught it, a hand’s breadth above the floor, without having looked round. “They fall quite slowly, if one is fond of them,” he says. He is as white as his cloth. Begin again.' } }],
        end: 'When you look back from the stairs three hundred small lights are facing you. It is not true that they all lean. But it is very nearly true.',
        later: { asks: ['“Good evening,” says Warder Ning Ande. You are not quite sure whether he means you. He holds out the cloth.'], ends: ['The one from the ship burnt up again. You had put your coat on, with the hood. Next time you will take it off.', '“They ask after you,” says the warder. “I mean that they get low at about this time.”'] },
      },
      {
        id: `${TOWER}.forged`, title: 'The colour of milk', land: L, sub: 'Warder Ning Ande', when: { realm: 3, hours: [18, 23], done: [`${TOWER}.wicks`, `${GATE}.pass`] }, gives: { karma: 1 },
        asks: ['“You have good hands, and you do not belong to anybody here,” says Warder Ning Ande. He has shut the door. “On the fourth shelf there is one that burns white. It flickers when I say good evening. I have been saying to myself for a year that it is the glass.” He puts the register down in front of you, and goes to stand by the window.'],
        parts: [
          { is: 'marks', marks: [at('white', 'It is the colour of milk. The label says: “QIAO LIU. Signed for ninety years.” You say good evening, and it cringes.'), at('line', 'In the register the name is written very firmly. On the line above it is as well, and on another page, and on another. It is four times the same hand.'), at('oldHand', 'An old wage list. There he signed with a fish in a circle. Qiao Liu could not write.')] },
          { is: 'choose', says: 'Somebody has guided four hands. The seal is the Binding Workshop’s, and six people hold it. “Do not say it to me,” says the warder. “If you do I shall have to do it properly, and properly takes nine years.”', options: [
            { id: 'open', label: 'Open the four, tonight', says: 'He holds the lamp for you. They go up one after another, as white as breath, and are gone low over the water, each in another direction. Then he enters it, in red. “Never signed,” he writes. His hand is quite steady. “Gone home.” In the morning nobody comes to ask about it, and that is worse.' },
            { id: 'elder', label: 'Take the register up to Zhao Yin', says: 'He reads it, standing, in his slippers. Then he puts them off, and puts on his boots. One had not known that he had any. In the morning the workshop has five seals. He has opened the four himself, by the window, and said something to each of them, and will not tell the warder what.' },
            { id: 'stage', label: 'Read out the four names on the oath stage', says: 'It is an oath stage. One may say there whatever is true. You read, and nobody turns his head. But at dusk, when the lamps are lit, there is an ordinary coat standing at the back of the crowd, and a man in it is looking from one elder to the next. The four are home before midnight.' },
          ] },
        ],
      },
    ],
  },

  // ---- 261. The Duel Ground
  {
    id: DUEL,
    people: {
      modao: {
        works: [{ is: 'spar', ladder: `${DUEL}.stage` }],
        asks: [{ id: 'kinds', ask: 'Ask what kinds of fight there are', says: 'Three. One gong: blunt, until somebody laughs or sits down. That is what I put people down for. Two gongs: to the sleeve, for a quarrel. Whoever has a cut sleeve pays for the wine. Three gongs: sharp. For that both of them have to come to me beforehand, and say to my face what it is about. In thirty years there have been a great many who could not say it.' }],
        lines: [
          { says: 'You have been up there with four of them. I grind your blunt one separately now. It is just as blunt. But it has your grip on it.', when: [{ rung: `${DUEL}.stage`, of: 4 }] },
          { says: 'All seven. The west stand got up. I have had to look at that stand for as long as I have kept the swords, and I did not know that it had knees.', when: [{ rung: `${DUEL}.stage`, of: 7 }] },
        ],
      },
      baibu: { lines: [{ says: 'It is you again. With your elbow. I have a drawer that is only for your elbow. No, that is not a compliment. Well, it is a very neat drawer.', when: [{ rung: `${DUEL}.stage`, of: 3 }] }] },
    },
    things: { stand: {
      works: [{ is: 'contest', contest: `${DUEL}.gong` }, { is: 'judge', eye: `${DUEL}.sand`, label: 'Say who moves first', when: [{ knows: 'azureFoothills:azureTrial.sand' }] }],
      text: [
        { says: ['There are people in it today, on every bench. They have brought cushions, and seeds to chew. When you go by the talking stops for a moment, and then starts again, rather lower, and you hear the word “elbow”.'], when: [{ rung: `${DUEL}.stage`, of: 3 }] },
        { says: ['Right at the top, in the corner where nobody else sits, there is a man with beautiful hands. He does not clap. When you have won he takes a small white cloth out of his sleeve, looks at it, and puts it away again. Two rows round Xue Wuhen are free.'], when: [{ rung: `${DUEL}.stage`, of: 6 }] },
      ],
    } },
    ladders: [{
      id: `${DUEL}.stage`, place: DUEL, name: 'One gong', says: 'Blunt swords, and until somebody laughs or sits down. Old Mo Dao strikes the gong himself, once, so that everybody knows how it is meant. Nurse Bai Bu has laid out one bandage. It is a matter of principle.',
      rungs: [
        { name: 'Little Kui', look: 'discipleMale', who: 'He is an Outer Disciple of three weeks’ standing, and shouts “Take!” before every blow.', edge: 0.7, right: 'patience', tell: 'He shouts, and then he strikes. In between there is always exactly time for one breath. He has not noticed it.', wins: 'You wait for the shout, step aside, and he goes by, and sits down on the edge of the stage. “Be taken,” he says, quite surprised.', loses: 'You were in a hurry, and he shouted for the second time while you were still in the air. He asks whether it hurt. He really wants to know.' },
        { name: 'Sister Gan of the laundry', look: 'discipleFemale', who: 'She has wrung out sheets for eight years, and has forearms like a ferryman.', edge: 0.8, right: 'speed', tell: 'She plants her feet, and then nothing in the world will shift her. It takes her a while to plant them.', wins: 'You are behind her before the second foot was down. She feels the tap on her shoulder, and laughs so loudly that the gong hums.', loses: 'You pushed. One might as well push the laundry. She picks you up, and hangs you, by the belt, over the rope.' },
        { name: 'The Brothers Mu, one of them', look: 'discipleMale', who: 'There are two. Only one fights. Nobody has found out yet which.', edge: 0.95, right: 'guard', tell: 'He looks past you, at his brother, just before he strikes. The brother has winked with the eye on the side from which it is going to come.', wins: 'You watched the brother, and held your sword there, and it was there. Both of them bow. “She looked at you,” says the one to the other.', loses: 'It came from the side on which nobody had winked. They had changed over at the last gong.' },
        { name: 'Song Yan, who does not like it here', look: 'discipleFemale', who: 'She is the best of the Outer Disciples, and is not going to stay.', edge: 1.05, right: 'force', tell: 'She fights beautifully, and gives ground a little each time, as if she were on her way to the door.', wins: 'You go after her, and do not let her get to the door. She has her back against the post, and lowers the sword. “Thank you,” she says. “Usually they let me go.”', loses: 'You were careful, and she was careful, and at some point or other you were lying down. “You are very polite,” she says. It sounds sad.' },
        { name: 'The Left Hand of the Kitchen', look: 'discipleMale', who: 'He cuts up forty eels before breakfast, and holds a sword exactly like that.', edge: 1.12, right: 'patience', tell: 'Short, quick, and always from the top. He is counting. At forty he stops, because then they are done.', wins: 'You hold out until forty. He stops, wipes his sword on his apron, and looks round for the salt. You touch him on the wrist.', loses: 'You counted along, and lost count at thirty-one. He does not do that.' },
        { name: 'Mistress Bi of the Red Row', look: 'discipleFemale', who: 'Inner Disciple. She has seven locks on her door, and brings a glove that nobody may touch.', edge: 1.2, right: 'speed', tell: 'She looks everything over before she lets it come near. That takes her as long as it takes to look. She looks at the hands first.', wins: 'You had nothing in your hands. She was looking for the trick in it for just as long as you needed. “That was all?” says Mistress Bi. She laughs, and quickly puts her hand over her mouth.', loses: 'You wanted to show her something fine. She had seen it before you did it, and had already sent it back.' },
        { name: 'Old Mo Dao', who: 'He keeps the blades. He says that he sharpens them. Nobody has ever asked him whether he can use one.', edge: 1.28, right: 'guard', tell: 'He does not come. He stands there like a man who is waiting for his kettle, and everything that you do is lying on his sword already when it arrives.', wins: 'So you wait as well. The kettle boils. He comes, one step, very tired, and you are standing exactly where he had meant to put his foot. “There,” he says. “That is where I would have stood too.”', loses: 'You went to him. One should not go to somebody who has been standing there for thirty years. He lays you down on the boards, carefully, by the good shoulder.' },
      ],
      top: 'There is nobody left on the blunt side. Old Mo Dao rubs the names out, all but one. He says that he will put new ones up when there are some. “And the sharp side,” he says, “you leave to people who know what it is about.”',
    }],
    contests: [{
      id: `${DUEL}.gong`, place: DUEL, name: 'The day of one gong', on: { every: 12, day: 6 }, by: { ladder: `${DUEL}.stage` },
      says: 'One day in twelve the stage is for blunt swords only, from the first light to the last. Sixteen begin, and one is left, and in the west stand they sell seeds. There is no prize. There is a chair that one may sit in until the next time, and it is not a comfortable one.',
      turns: [
        { says: 'The first is a boy who has not slept. He keeps swallowing. His mother is sitting in the front row, in front of the ditch.', options: [
          { id: 'quick', label: 'Make it short', by: 8, says: 'One tap on the wrist, and it is over. He is already smiling before he has understood that he has lost. His mother has shut her eyes, and has missed it.' },
          { id: 'show', label: 'Let him look good first', by: 13, says: 'You let him have four fine blows, and then the fifth is yours. The whole stand has seen the four. So have you: you are warm now, and you know the boards.' },
          { id: 'hard', label: 'Show the others what you can do', by: -6, says: 'It was very impressive, and nobody claps. Nurse Bai Bu gets up, with the one bandage, and walks right across the stage, slowly.' },
        ] },
        { says: 'In the third round your sleeve catches on the post. Your opponent has seen it. He is waiting to see what you will do about it.', options: [
          { id: 'tear', label: 'Tear it off, and go on', by: 14, says: '“To the sleeve!” somebody shouts from the stand, and they all laugh, he too. In the middle of the laugh you touch him on the chest.' },
          { id: 'free', label: 'Step back, and undo it', by: 5, says: 'He lets you do it. He even holds the end for you. After that it is harder to hit him, but you do.' },
          { id: 'feint', label: 'Pretend that you had not noticed', by: -3, says: 'You had thought that he would come in from the left. He came in from the left. You had only forgotten about the sleeve.' },
        ] },
        { says: 'It is the last one, and the sun is low, and it is standing right behind her. All you see is a black shape with a bright edge.', options: [
          { id: 'water', label: 'Watch her on the water', by: 16, says: 'The black water round the stage has got her in it too, upside down, and with no sun at all. You strike at what the water shows you, and turn it round.' },
          { id: 'listen', label: 'Shut your eyes, and listen to the boards', by: 9, says: 'The third board creaks. You know that one. Old Mo Dao has been meaning to nail it down.' },
          { id: 'round', label: 'Run round her, until it is behind you', by: 1, says: 'It is a large stage. When you arrive you are out of breath, and she has simply turned round.' },
        ] },
      ],
      rivals: [
        { name: 'Song Yan', strength: 78, says: 'She says that this is the last time. She said so twelve days ago, and twelve before that.' },
        { name: 'Sister Gan of the laundry', strength: 55, says: 'She has her sleeves rolled up. In the stand they have made a banner for her out of a sheet.' },
        { name: 'One of the Brothers Mu', strength: 64, says: 'The other sits in the front row, and winks at everybody, so that it does not stand out.' },
        { name: 'A guest from the Heavenly Thunder', strength: 70, says: 'He has come under a false name, and says “Ha!” before every sentence. Everybody is much too polite to mention it.' },
        { name: 'The Left Hand of the Kitchen', strength: 86, says: 'He is only free until supper.' },
      ],
      won: 'You sit in the chair. It is really very uncomfortable. People come by and nod to you, one after another, some of whom you have had by the collar today. From the top row somebody looks down for a while, and then the place there is empty.',
      placed: 'You have a bruise in the shape of the handle, and somebody has bought you seeds. Old Mo Dao writes your name on the board, in chalk, under the winner’s. “Next time do not breathe in first,” he says. “One can hear it from the gong.”',
      last: 'You were out in the first round. Nurse Bai Bu sees to you first, as she always does with those who have lost, and while she is about it lets the winner wait. It takes her a pleasantly long time.',
    }],
    eyes: [{
      id: `${DUEL}.sand`, place: DUEL, name: 'Who moves first?',
      says: 'The gong has not gone yet. Two people are standing out there, one in a red sash and one in a black, and all along the bench they are putting down melon seeds on it. Everybody is looking at the faces. You look at the sand under the feet.',
      answers: [{ id: 'red', label: 'The red sash' }, { id: 'black', label: 'The black sash' }, { id: 'nobody', label: 'Neither of them' }],
      lots: [
        { id: 'flat', says: 'Red has been out there since the noon rice, and the sand is trodden as flat as a plate. Black has only just come, and is standing in quite fresh sand, a little forward.', right: 'black', why: 'Whoever has stood on one spot for a long time is waiting for the gong. The other one is not.' },
        { id: 'steps', says: 'Behind Red there are four places where Red has stood, each of them half a foot nearer. Black goes from one foot to the other and back, always on the one spot.', right: 'red', why: 'Red has been on the way since before you sat down. The gong only says that it is allowed.' },
        { id: 'trays', says: 'Two flat places, as round as two trays. Neither of them has moved for as long as it takes to eat a bag of seeds.', right: 'nobody', why: 'Two who wait. In the end Old Mo Dao coughs, and they both jump.' },
        { id: 'heel', says: 'In front of Black the sand is smooth. Behind the heel there is a small heap of it, quite fresh, and the top is still running down.', right: 'black', why: 'The heel has dug itself in. Black has already gone, and is only waiting for the rest to come along.' },
        { id: 'show', says: 'Red bounces, and rolls both shoulders, and breathes so that one hears it in the top row, and it is all on the one spot. Black has put one foot down, and has not looked at it since.', right: 'black', why: 'The bouncing is for the stand. Under it the sand is as hard as a road.' },
        { id: 'coat', says: 'Red keeps going back to hang up a coat, and it keeps falling down. Each time Red comes back to the ring by a little less. Black has worn out two hollows.', right: 'red', why: 'It is a very good coat, and has nothing to do with it.' },
        { id: 'cousins', says: 'They are cousins. They have both been there since breakfast, and each has dug a hole up to the ankle, and they are looking at one another’s shoes.', right: 'nobody', why: 'They have the same cobbler. When the gong goes they shake hands, and go and talk about him.' },
      ],
      ranks: ['Watches the faces', 'Watches the feet', 'Watches the sand'], gives: [undefined, { insight: 'fist' }],
    }],
  },

  // ---- 262. The Inner Court
  {
    id: INNER,
    people: { suo: {
      offers: [`${INNER}.locks`, `${INNER}.scripture`],
      lines: [{ says: 'You can read a door. That is not a small thing. Most people only read the sign on it. I am going to show you the one in the corner now. I would not show it to anybody who had asked me.', when: [{ did: `${INNER}.locks` }] }],
      asks: [{ id: 'who', ask: 'Ask who lives behind the doors', says: 'Six masters, two who sit in the cells and wish not to be spoken to, and one room that is always being aired. I do not give you any names. I give you the locks. Somebody who has a bell on a thread is afraid of something else than somebody who has flour on the floor. Look at them, and then tell me.' }],
    } },
    newThings: [
      { id: 'cell', by: 'doors', name: 'An empty cell in the inner court', use: 'Shut the door behind you', hidden: { until: ofMoon(2), hint: 'A plain door with no number. “Inner Disciples,” says a voice from the other side of the court, before you have even touched it.' }, works: [{ is: 'dwell', ground: `${INNER}.shut` }], text: [
        { says: ['Four walls, a mat, and a bolt on the inside. You have been given it for as long as you like. When you have pushed the bolt across you hear, all round the court, six people breathe out.'] },
      ], seat: 'The bolt is across. It is very quiet. It takes you some time to notice that you are still listening to the door.' },
      { id: 'corner', by: 'doors', name: 'The door in the corner', use: 'Look at the lock', offers: [`${INNER}.fear`], hidden: { until: [{ did: `${INNER}.locks` }, { did: `${INNER}.last` }], hint: 'There is a door in the corner of the court. You feel that there is something the matter with it, and could not say what.' }, text: [
        { says: ['It has eleven locks, and all of them are on the outside.'] },
        { says: ['The locks are lying in a row on the sill, with their mouths open. Through the crack of the door comes a smell of toast.'], when: [{ did: `${INNER}.fear` }] },
      ] },
    ],
    grounds: [{
      id: `${INNER}.shut`, place: INNER, name: 'Behind one bolt', dao: 'soul', kind: 'pressure', says: 'Closed-door cultivation, they call it here, and it is the word “closed” that they like about it. You sit with your face to the door. Everybody does, at first.',
      depths: [
        { name: 'With your face to the door', hint: 'You begin as everybody here does: with your face to the door.', minutes: 5, says: 'You are not cultivating. You are guarding. You have been listening for an hour to steps, and all of them were going somewhere else. It is quite astonishing how little of all that walking about has anything to do with you.' },
        { name: 'With your back to it', when: [{ realm: 3 }], hint: 'You could turn round. You notice that you would rather not. With a golden core at your back it would be easier.', minutes: 10, says: 'It takes three attempts. The skin between your shoulders wants to see. Then something lets go there, like a hand off a sleeve, and in front of you there is only a wall, and it is a very good wall, and it has been there the whole time.' },
        { name: 'With the bolt undone', when: [{ did: `${INNER}.fear` }, { realm: 4 }], hint: 'The bolt is across. You could undo it. You think of the door in the corner, and that you ought to have seen to that one first.', minutes: 15, says: 'You draw the bolt, and sit down again. Nobody comes. Nobody would have come. What was sitting in front of the door for all that time was you, with a lamp, so that it should look as if somebody were at home.' },
      ],
    }],
    tasks: [
      {
        id: `${INNER}.locks`, title: 'What is this door afraid of?', land: L, sub: 'Locksmith Suo Jiang', when: { hours: [18, 23], done: [`${INNER}.last`] },
        asks: ['“A lock does not tell you what is behind it,” says Suo Jiang. “It tells you what they think is in front of it.” He goes round every evening and looks whether they all still hold. Tonight he has given you the lamp, and is walking behind you, and has nothing to say about the way.'],
        parts: [
          { is: 'marks', holding: 'lamp', marks: [
            at('door1', 'Three heavy locks and a bar as thick as an arm, and hinges on the outside that one could lift out with a spoon. That is for thieves. Whoever fears for their life begins with the hinges.'),
            at('door2', 'Only two locks, but both new, and flour on the floor behind the threshold. The bed is made. “She sleeps in the cupboard,” says Suo Jiang. “I did not tell you that. The flour did.”'),
            at('door3', 'One small bolt, a coat hanging ready, and a window that opens on to the back. He is not afraid of you. He wants to have gone out by the time that you come in.'),
            at('door4', 'A good lock, with the key in it, on the outside, on a red ribbon. “Not before the morning, whatever I tell you,” says a voice from inside. He walks in his sleep.'),
          ] },
          { is: 'choose', says: 'The fifth door has no lock at all, and it is his own. “Well?” says Suo Jiang. “And what is this one afraid of?”', options: [
            { id: 'lock', label: 'Of having to ask somebody for a lock', says: 'He laughs, and then he stops. “Thirty years,” he says. “I could make myself one tonight. Then they would all ask me what I had heard.”' },
            { id: 'nobody', label: 'Of nobody coming', says: 'He does not answer. He puts the kettle on. There are two cups on the shelf, and one of them still has the price on it.' },
            { id: 'nothing', label: 'Of nothing at all', says: '“That is what I tell people,” says Suo Jiang. He pushes a chair out for you with his foot. It is standing so that one has the door in view from it. He takes the other one.' },
          ] },
        ],
      },
      {
        id: `${INNER}.fear`, title: 'Locked from outside', land: L, sub: 'The door in the corner', when: { sect: 'bloodMoon', sectRank: 2, hours: [18, 23], done: [`${INNER}.last`] },
        asks: ['“Eleven locks,” says Suo Jiang, “and I put on every one of them myself. He asked me to. Master Leng Ye. He came home from a night on the river nine years ago, and said: whoever could do that ought not to be let out.” He lowers his voice. “I bring him his supper. He has not laid a hand on a fly. He opens the window for them.”'],
        parts: [
          { is: 'marks', marks: [at('flap', 'A flap at the height of a plate. “Is it soup?” says somebody. He says it like a man who has been looking forward to it, and is ashamed of it.'), at('order', 'The writing is still hanging there: “To be opened if I am in the right.” Nine years, and nobody has worked out what that is supposed to mean.')] },
          { is: 'choose', says: 'Suo Jiang has all eleven keys on one ring. He has carried them about for nine years. He holds them out to you, and he has shut his eyes.', options: [
            { id: 'open', label: 'Open them all', says: 'It takes a long time, and he hears every one of them. When the door is open he is sitting on the bed, with his hands under his knees. He does not come out. But he asks whether it might stay like that. Suo Jiang lays the locks on the sill.' },
            { id: 'ask', label: 'Ask him through the flap what he wants', says: 'Nobody has asked him that in nine years. It is quiet for so long that the soup gets cold. “One off,” he says. “One a year.” Then he thinks it over. “Could it be the one that squeaks?”' },
            { id: 'keys', label: 'Give the ring in through the flap', says: 'There is a jingling on the other side, and then none. The next evening it is standing open by a hand’s breadth. He has undone them all, reaching out through the flap, one at a time, from the bottom to the top. It took him the whole night. He has made toast.' },
          ] },
        ],
      },
      {
        id: `${INNER}.scripture`, title: 'A book that asks to be put back', land: L, sub: 'Locksmith Suo Jiang', when: { sect: 'bloodMoon', sectRank: 2, realm: 3, hours: [9, 23], done: [`${INNER}.last`] }, givesBy: { back: { insight: 'soul' }, page: { karma: -1 } },
        asks: ['“The room that is always being aired,” says Suo Jiang, “is not empty. There is a book in it. The Art of the Eleventh Way. One is allowed to read it, if one is an Inner Disciple. Only that nobody has ever read it twice.” He scratches his ear. “The lock has come undone. By itself, and from inside. Would you put it back on for me?”'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'padlock', marks: [at('aired', 'All of the windows are open. It smells of snow in here, and of someone who has just gone out.'), at('lectern', 'It lies open. You did not read it. You only saw a line of it: “It costs him nothing that he would notice.”')], spoilt: { read: 'You have read half a page, standing up. You notice it because your tea is cold, and you had not had any tea. You go out, and shut the door, and begin again.' } },
          { is: 'choose', says: 'You have the padlock in one hand. It would be very easy to understand. That is what is wrong with it.', options: [
            { id: 'back', label: 'Shut it, and lock it', says: 'It shuts with a small sigh. You have the feeling that you have disappointed somebody who had meant it well. Suo Jiang tries the lock, twice, and writes your name in his book. “That makes four,” he says. “Four who came out again with the padlock still in their hand.”' },
            { id: 'page', label: 'Read one page. It will weigh on your karma', says: 'You read it, and you understand it, and it is brilliant, and you lock it up. For three days you catch yourself looking at people as one looks at a table that has been laid. Then it wears off. Not all of it.' },
            { id: 'burn', label: 'Burn it, and say so', says: 'It does not want to burn. It takes the whole night, and a good deal of lamp oil, and your left sleeve. In the morning a messenger comes from the head. You think of the gate. “He asks,” says the messenger, “whether it was cold in there.” That is all. The room is a laundry now.' },
          ] },
        ],
      },
    ],
  },

  // ---- 263. The Court of the Head
  {
    id: COURT,
    people: { yinshui: {
      offers: [`${COURT}.audience`],
      asks: [{ id: 'him', ask: 'Ask what the head is like', says: 'He says good evening. Few people know that. If somebody is afraid of him he sees it, and then he has to be as they think he is, and it makes him tired. I am too old to be afraid. I tell him when he is standing on the seedlings.', when: [{ did: `${COURT}.petals` }] }],
      lines: [{ says: 'You sat with him, and did not say anything clever. He asked me the next morning when you would be coming again. I said: when he is asked, I suppose. Then he went in to look for some paper.', when: [{ did: `${COURT}.audience` }] }],
    } },
    things: {
      seat: { works: [{ is: 'dwell', ground: `${COURT}.water` }] },
      water: { text: [{ says: ['You have seen what it is that he looks at. There is a tree, and under it a tree, and in between a surface that is as thin as nothing. One can stand on either side. It is hard to say of him which it is.'], when: [{ depth: `${COURT}.water`, of: 3 }] }] },
    },
    newThings: [{
      id: 'table', by: 'seat', name: 'The table with the petitions', use: 'Sit down at it', offers: [`${COURT}.petition`, `${COURT}.barge`], hidden: { until: ofMoon(3), hint: 'Under the eaves stands a table with a lamp and a pile of paper. The guard beside it coughs. “Core Disciples,” he says.' }, text: [
        { says: ['There are always forty. Someone has sorted them: “can wait”, “has waited”, and “died waiting”. The last pile is held down by a stone. The brush is still damp.'] },
        { says: ['There are thirty-nine. On the pile “has waited” lies a slip in a very small, very neat hand: “This one was right. Go on.” There is no seal on it. It does not need one.'], when: [{ did: `${COURT}.petition` }] },
      ] },
    ],
    grounds: [{
      id: `${COURT}.water`, place: COURT, name: 'Two trees', dao: 'yin', kind: 'dao', says: 'The step is worn in one place. You sit beside it, since it is somebody’s. In front of you a white tree grows down into the dark, and out of the dark another grows up to it. Every petal has somebody coming to meet it.',
      depths: [
        { name: 'Which of them is the tree', hint: 'It is night, and nobody has sent you away. That is all that it wants, to begin with.', minutes: 6, says: 'The upper one. Naturally. Then a breath of wind goes by, and only the lower one moves. You look at it for a long time after that. You no longer say “naturally”.' },
        { name: 'The petal in between', when: [{ realm: 2 }, { did: `${COURT}.petals` }], hint: 'There is always a moment when the two petals touch. Help old Yin Shui with the net for a night, and look at it from close by. And have a Foundation to sit on.', minutes: 10, says: 'For as long as it falls there are two, and they are in a hurry to get to each other. Then there is one, and it lies there, and does not want anything. So the moon in the water does not wish to be in the sky. It is the moon in the sky that people keep pointing at.' },
        { name: 'What is under the lower tree', when: [{ realm: 4 }], hint: 'Something is standing under the lower tree. If you look at it straight it is the bank. For that you would have to be able to look without wanting to see it.', minutes: 15, says: 'Somebody is sitting on the step down there, next to somebody. You are the one on the left. The other is barefoot, and is looking at you in the water, quite calmly. You do not turn round. “Good evening,” says a voice. “Good evening,” you say. When you do turn round there is a wet place on the boards.' },
        { name: 'Neither of them', when: [{ did: `${COURT}.audience` }, { realm: 5 }], hint: 'You have met his reflection. It would be more polite to have met him as well.', minutes: 20, says: '“Take, or be taken,” it says over the gate. You had always taken that for two things. You sit there until the sky gets grey, and both of the trees are letting go at once, and nobody is taking anything. It has been hanging the wrong way round for two hundred years. He must know it. He sits here every night.' },
      ],
    }],
    tasks: [
      {
        id: `${COURT}.audience`, title: 'An hour with nobody else', land: L, sub: 'Gardener Yin Shui', when: { sect: 'bloodMoon', sectRank: 3, realm: 2, hours: [20, 4], done: [`${COURT}.petals`] }, gives: { insight: 'yin' },
        asks: ['“He would like to see you,” says Gardener Yin Shui. “There is no paper about it. He has asked whether you would perhaps be passing.” She looks you up and down, and takes a leaf out of your hair. “They all fall on their faces. Then he has to talk to the backs of their heads. You might do it differently.”'],
        parts: [{ is: 'solve', says: 'Ye Wushuang is sitting on the step, barefoot, with his back to you. The place that is not worn is free. He says nothing. What do you do?', right: ['shoes', 'sit', 'water', 'wait'], wrong: '“Yes, yes,” says Ye Wushuang, very friendly, as one speaks to a dog that has brought the wrong stick. You find yourself outside, and it is morning.', turns: [
          { id: 'kneel', label: 'Fall on your face' }, { id: 'shoes', label: 'Take off your shoes' }, { id: 'sit', label: 'Sit down next to him' }, { id: 'praise', label: 'Praise the tree' }, { id: 'water', label: 'Look at the water, as he does' }, { id: 'wait', label: 'Say nothing' }, { id: 'ask', label: 'Ask what he wants of you' },
        ] }],
        end: 'After an hour he says: “Two petals, just now. Did you see?” You had seen them. “Good,” says Ye Wushuang. He sounds like somebody who has been telling people about it for years. Then he sleeps, sitting up. You do not know whether you may go.',
      },
      {
        id: `${COURT}.petition`, title: 'The forty-first petition', land: L, sub: 'The table under the eaves', when: { sect: 'bloodMoon', sectRank: 3, hours: [18, 6] },
        asks: ['A Core Disciple may decide one petition, and it holds. It says so on the lamp. Yours is a short one: “The ferry at Reedmoor pays us a third. Last winter we paid the ferryman’s widow nothing. We ask that the third be a quarter. We do not ask it loudly.” Under it are thirty crosses and a flower.'],
        parts: [
          { is: 'marks', marks: [at('accounts', 'In the accounts the third from the ferry stands under “sundries”. It pays for the seeds that are sold in the west stand. They are given out free to the elders.'), at('oldPile', 'In the pile “died waiting” lies the same petition. It is nineteen years older, and it has only four crosses. One of them is a flower.')] },
          { is: 'choose', says: 'The brush is damp. Whatever you put down will be read out tomorrow over the gate, and carried out by people who do not ask why.', options: [
            { id: 'quarter', label: 'A quarter, as they ask', says: 'It is read out. In Reedmoor nobody believes it, and for a month they put the third in the box, and every morning the difference is lying on the landing, with a stone on it. The elders buy their own seeds now. It has done them good.' },
            { id: 'widow', label: 'A third, and a third of that to the widows', says: 'That is cleverer, and takes longer. There is an office for it now, with one clerk, and the clerk is one of the widows. She has gone through the whole of the accounts back to the flood. The elders say “good morning” to her from a long way off.' },
            { id: 'none', label: 'Nothing. For ever', says: 'You write it before you have thought. It is read out over the gate, and the reader’s voice goes up at the end, as if it were a question. Nobody has taken it back. Below, in very small handwriting, somebody has added: “Finally.”' },
          ] },
        ],
      },
      {
        id: `${COURT}.barge`, title: 'By order of the head', land: L, sub: 'The table under the eaves', when: { sect: 'bloodMoon', sectRank: 3, realm: 3, hours: [18, 6], done: [`${COURT}.petition`] }, pay: { stones: 16 },
        asks: ['A strip of paper, in small, neat writing: “A barge comes down the black channel tonight, under our flag. It is not ours. See to it. No noise. My gardener sleeps badly.” You turn it over. On the back there is a drawing of a duck. You decide that it is not part of the order.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('reedLine', 'It comes without a lamp, and the flag has been sewn by somebody who had only ever heard about it. The moon has a face.'), at('rudder', 'You go in from behind, up to the neck, and lift the rudder out. It comes off like a cork. The barge begins to turn round, quite slowly.'), at('sandbank', 'It sits. Nine men are standing at the rail with swords in their hands, and cannot find anybody to fight.')], spoilt: { splash: 'They have heard you. The barge has gone about, and a man is throwing onions into the reeds. You wait up to your nose in water until he runs out of onions. Begin again at the reeds.' } },
          { is: 'choose', says: 'They are nobody. They are bargemen from the coast who had thought that under that flag they would be left in peace. Below lies the cargo, forty sacks, quite honest: onions.', options: [
            { id: 'flag', label: 'Take the flag, and let them go', says: 'You put the rudder back on for them. In the morning it is hanging over the gardener’s washing line: a red moon, with a face. Nobody has taken it down. On the whole it looks rather friendlier than the other.' },
            { id: 'real', label: 'Sell them a real one', says: 'It costs them four sacks. They sew very badly, and the kitchen of the outer quarter has onions until the spring. On the back of your report you find one line: “I had not thought of that. We could have been doing it for two hundred years.”' },
            { id: 'pilot', label: 'Take them through yourself', says: 'You stand at the bow, and everything in the marsh that has eyes sees a Core Disciple of Blood Moon with nine men and a smell of onions. At Reedmoor they shake your hand, one after another. Two of them have to be told whose hand it was, and sit down.' },
          ] },
        ],
      },
    ],
  },

  // ---- 264 and 270. Reedmoor Landing, and its market morning
  {
    id: REEDMOOR,
    people: {
      pu: {
        asks: [{ id: 'marketDay', ask: 'Ask what is going on outside', says: 'It is the fifth day. They come in from everywhere, and stand on my step, and drip. There is a man with frogs, and a woman who sells what one would rather not smell. And at nine they judge the pies. I am one of the judges. I have been asked not to say anything about it, and I have already said it to you.', when: [{ event: 'reedmoorMarket' }] }],
        lines: [{ says: 'He has been in. He stood there with his cap in his hand, and he had practised something, and then he said: “Is there any tea?” I said that it had been standing there for him for three years. It is not true, one cannot do that with tea. But he drank it.', when: [{ chose: `${REEDMOOR}.name`, as: 'tell' }] }],
      },
      lei: { offers: [`${REEDMOOR}.bell`], lines: [{ says: 'I have rung it eleven times this month, and you were out there for four of them. I do not write that on the board. I write it on the inside of my cap.', when: [{ course: `${REEDMOOR}.bell`, tier: 2 }] }] },
    },
    newPeople: [
      { id: 'luying', by: 'oath', name: 'Guide Ma Luying', who: 'She takes people into the marsh, and has brought all of them back. She does not count the hats.', look: 'youthFemale', hours: [5, 21],
        works: [{ is: 'ride', line: `${REEDMOOR}.punt` }, { is: 'gift', likes: ['roast_beast_meat', 'furn_lantern', 'dish_stream'], says: '“That is a bribe,” says Ma Luying. She smells it. “I accept it. You are still sitting in the front, where I can see you.”' }],
        offers: [`${REEDMOOR}.name`],
        lines: [
          { says: 'Where to? If you say “just a bit about” I shall charge you double. People who only want to go about a bit are the ones I have to look for.' },
          { says: 'You again. I have put a dry board in on your side. Do not tell the others, they will want to know why theirs is wet.', when: [{ met: 'luying', days: 2 }] },
          { says: 'The reeds lean, and there is no wind yet? And I have always gone by my knee! Say it again. I am going to tell all the boats, and I shall say that it was my knee.', when: [{ knows: `${L}:whereTheWindIsBlack.blackWind` }] },
        ],
        asks: [
          { id: 'paths', ask: 'Ask which ways are safe', says: 'Where there is duckweed there is water. Where there is grass there is grass, and under it there is water. The black channels are deep, and honest. The pretty ones go to the Palace. And if a light says “this way”, then it does not know you, does it? So why should it say that?' },
          { id: 'night', ask: 'Ask whether she goes out at night', says: 'For somebody who is lost, yes. For somebody who wants to look at the lights, no. For the market with the eels: I do not know what you mean, and it costs three stones.', when: [{ met: 'luying', days: 1 }] },
        ] },
      { id: 'nai', by: 'pu', name: 'Apothecary Nai', who: 'She sells what grows here and would do you harm, and tells you exactly how much of it.', look: 'stallholder', hours: [7, 19], serves: ['trade'], goods: ['bloodvine', 'serpent_gall', 'toad_venom', 'spirit_grass_extract', 'marsh_venom_talisman'],
        lines: [
          { says: 'With this one you go to sleep. With this one you do not get up again. I have put them on two different shelves. Since then I have been doing much better.' },
          { says: 'Shuang Er has shown you the basins? Then I need not explain anything to you. You go round the back, there, where it says “no entry”. That was only meant for people who smell at things.', when: [{ knows: `${L}:nineShadeLotusWater.shades` }] },
        ],
        asks: [{ id: 'buyers', ask: 'Ask who buys that', says: 'Physicians. Rat catchers. Everybody who says that it is for the rats. I ask how large the rat is. If they have to think about it I sell them peppermint.' }] },
      { id: 'jar', by: 'oath', name: 'A woman with forty small jars', who: 'She comes only on market mornings, and has walked all night for it.', look: 'oldWoman', hours: [5, 12], seen: [{ event: 'reedmoorMarket' }], serves: ['trade'], goods: ['lotus_ink', 'serpent_gall_broth', 'spirit_beast_feed', 'bloodvine_jerky', 'cinnabar_inkstick', 'hemp_puppet_threads'],
        lines: [
          { says: 'Take it in your hand. No, not that one. That one has to be asked first.' },
          { says: 'Back again! Did it do what I said? And you still have all ten? Then you are a careful person. For careful people I have something under the table.', when: [{ met: 'jar', days: 1 }] },
        ] },
    ],
    newThings: [
      { id: 'bell', by: 'lei', name: 'The fog bell on the landing', use: 'Look at the rope', works: [{ is: 'records', courses: [`${REEDMOOR}.bell`] }], text: [{ says: ['Three strokes: come home. One stroke, and then nothing, and then one: somebody is out there. Next to the rope hangs a slate with times on it. They are not there for the fun of it. It is how long one lasts in that water.'] }] },
      { id: 'pies', by: 'oath', name: 'The table with the pies', use: 'Look along it', hidden: { until: [{ event: 'reedmoorMarket' }], hint: 'An empty trestle leans against the wall. “FIFTH DAY”, somebody has chalked on it.' }, works: [{ is: 'contest', contest: `${REEDMOOR}.pie` }], text: [{ says: ['Nine eel pies stand on it in a row, and behind them stand nine people who are pretending to look at the weather. The weather is mist.'] }] },
      { id: 'boatsIn', by: 'bell', name: 'Boats tied up in three rows', use: 'Look into them', hidden: { until: [{ event: 'reedmoorMarket' }] }, text: [
        { says: ['One can walk across the harbour today. Geese in cages, a bedstead, somebody’s grandfather. In the third row lies a boat with red lamps, put out, and in it a man in a good black coat is buying radishes as if nobody could see him.'] },
      ] },
    ],
    rides: [{
      id: `${REEDMOOR}.punt`, place: REEDMOOR, name: 'Ma Luying’s punt', by: 'boat', fare: 3, hours: [5, 21], says: '“Three stones, there,” says Ma Luying. “Back is free, if you are standing where I left you. If you are standing somewhere else, then it is a rescue, and that is dearer, because I have to shout.”',
      stops: [
        { place: `${L}:nineShadeLotusWater`, name: 'The lotus water, upwind' }, { place: `${L}:baskingBanks`, name: 'The Basking Banks, from a distance' }, { place: GATE, name: 'The Gate over the Water' }, { place: EELGRASS, name: 'Eelgrass' },
        { place: `${L}:threeChimneys`, name: 'The three chimneys' },
        { place: `${L}:clearwaterEye`, name: 'The last islet with a bush on it', when: [{ did: `${L}:clearwaterEye.frogs` }], shut: '“There is nothing there,” says Ma Luying. “That is to say, there is nothing there that I could find. Find it once yourself, and I shall take you.”' },
      ],
      talk: [
        'She poles without looking. “Seven strokes, and then left,” she says. “My grandmother. She was blind. She said that it had never made any difference.”',
        'You come past a boot, sticking out of the mud with the sole upwards. She takes off her cap to it. “He got out,” she says. “It is only that I have never found out whose it is.”',
        '“That is the king’s wake,” says Ma Luying, and lays the pole across her knees, and you both sit still until the wave has gone by under you.',
        'She has brought two apples. She eats both of them. Then she says: “Did you want one?”',
        '“People think that it is all the same here,” she says. “That there is brown, and that is brown, and that is quite a different brown.” After an hour you see it.',
        'The mist opens, for as long as it takes to blink, and there is an enormous amount of marsh. Then it shuts. “Best not to look,” says Ma Luying.',
      ],
    }],
    contests: [{
      id: `${REEDMOOR}.pie`, place: REEDMOOR, name: 'The eel pies', on: { event: 'reedmoorMarket' }, by: { skill: 'cuisine' }, says: 'Nine pies, three judges and one knife. Mother Pu judges, and Watchman Lei, and somebody who is only passing through, so that there is one who is impartial. It is always he who is ill the next day.',
      turns: [
        { says: 'The oven belongs to the baker, and he has left it to everybody at the same time. There is one place at the back, and one at the front.', options: [
          { id: 'back', label: 'Take the back', by: 12, says: 'It is hotter there, and nobody opens the door on it. When you take it out it is the colour of a good saddle.' },
          { id: 'front', label: 'Take the front', by: 2, says: 'Everybody opens the door to look at theirs, and looks at yours. It has gone in and out of the draught eleven times.' },
          { id: 'wait', label: 'Wait until they have finished', by: 7, says: 'The oven is only half as hot, but you are alone with it. The baker shows you where he puts his bread. He does not show that to everybody.' },
        ] },
        { says: 'Eel tastes of marsh. One may be ashamed of it, or not.', options: [
          { id: 'vinegar', label: 'Vinegar and peppercorns', by: 8, says: 'It is quite correct. Watchman Lei eats two pieces, and could not tell you afterwards what it was.' },
          { id: 'marsh', label: 'Let it taste of marsh', by: 15, says: 'You add nothing but salt and a little smoke. Mother Pu stops chewing. She looks out of the door, over the water, for quite some time. “My mother’s,” she says.' },
          { id: 'honey', label: 'A great deal of honey', by: -4, says: 'The impartial one likes it. He is six years old.' },
        ] },
      ],
      rivals: [
        { name: 'The cousin from Eelgrass', strength: 74, says: 'It has turned out that he can cook. Nobody in his family had thought to ask.' },
        { name: 'Widow Ding of the Dry Boot', strength: 82, says: 'She has a hundred and sixty-four pairs of boots to feed, and so she does not use a spoon to measure.' },
        { name: 'Soup Yan', strength: 60, says: 'He says that he is not here. The pie is here.' },
        { name: 'A boy with a very small pie', strength: 24, says: 'He made it by himself. There is a whole eel in it, and it is looking out.' },
      ],
      won: 'Mother Pu puts the knife down in front of you, with the handle towards you. That is the prize: next time you cut. All the pies are eaten by ten, and one of the losers cries, and you are given the recipe for the crust.',
      placed: 'Yours went, down to the crumbs, and somebody has asked whose it was. “Too much of a pie,” says Watchman Lei. “Not enough of an eel.” You think about that all the way home.',
      last: 'There was one piece of it left over. The boy with the very small pie has asked whether you want to swap. You sit on the edge of the landing, and each of you eats the other’s, and both of you say that it is good.',
    }],
    tasks: [
      {
        id: `${REEDMOOR}.bell`, title: 'One stroke, and then one', land: L, sub: 'Watchman Lei', again: true, pay: { stones: 6 }, when: { hours: [19, 5] },
        course: { by: 'time', tiers: [{ name: 'Alive', within: 130 }, { name: 'Alive, and still shivering', within: 90 }, { name: 'Alive, and complaining', within: 62 }] },
        asks: ['“Somebody is out there,” says Watchman Lei. He has one hand on the bell rope, and the other one is holding a lamp out to you. “I heard him, and then I did not hear him. The boat is ready. I ring so that you know where home is. You look for where it is quiet.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'lamp', marks: [at('landingEnd', 'One stroke. Then nothing. Then one.'), at('reedGap', 'You hold the lamp away from you, so that you can see past it. A hat is floating there.'), at('found', 'He is sitting up to his ribs in the water, and holding a post, and telling the post about his sister. You have to undo his fingers.'), at('landingBack')], spoilt: { lost: 'You have come out at the landing again, from the other side, and alone. “That happens,” says Watchman Lei. He turns you round by the shoulders. “Again.”', out: 'The lamp has gone out. You hear the bell, and you go to the bell. One must not try to be clever out there. He is still calling. Take a new light, and go.' } }],
        end: 'Mother Pu is standing in her door with a blanket held open, as one does for children. He goes into it without a word. On the plank with the names he rubs his out himself, with a blue thumb.',
        later: { asks: ['One stroke, and then nothing, and then one. Watchman Lei is holding the lamp out to you before you have asked.'], ends: ['It was the same one as the last time. He says that he had gone back for the hat.', 'It was a calf. It has been given the blanket, and tea, and a name.'] },
      },
      {
        id: `${REEDMOOR}.name`, title: 'The fourth name', land: L, sub: 'Guide Ma Luying', when: { hours: [6, 21], done: [`${REEDMOOR}.rope`] },
        asks: ['“Four names never come off that plank,” says Ma Luying. “Three of them I knew. The fourth is Hou Sanbao, and that was three years ago, and I was the one who looked for him. For nine days. I found his hat.” She turns the pole round in her hands. “And last night in Eelgrass I saw somebody who scratches his ear with the wrong hand.”'],
        parts: [
          { is: 'marks', marks: [at('plank', 'Hou Sanbao. It has been gone over with fresh ink three times. That is Ma Luying’s hand: she makes the same long tail to it on her own boat.'), at('grain', 'At the grain store in Eelgrass there is a man who carries sacks. When you say “Reedmoor” he puts his down, though it was already on the cart.'), at('steps', '“I had lost the boat,” he says. “It was not mine. I thought, I shall go back when I have the money for it. Then there was a mark on the plank. Every spring there was fresh ink on it. How does one come back from that?”')] },
          { is: 'choose', says: 'It is a small thing, one thumb wide. He asks you what you are going to tell them.', options: [
            { id: 'tell', label: 'Take him with you, now', says: 'He walks up the landing as one walks into cold water. Ma Luying looks at him for a long time. Then she takes off her cap, and it is his hat. “It was wet,” she says. “I dried it.” He puts his thumb on the plank, and cannot do it, and she does it for him.' },
            { id: 'rub', label: 'Rub the name out, and say nothing', says: 'In the morning there is a grey place where the name was. Nobody has seen anything. But Ma Luying whistles on the water, all that day, and somebody brings a sack of rice up from Eelgrass and will not say who has paid for it. On the plank there are three names.' },
            { id: 'leave', label: 'Leave it to him', says: '“When the ink is due,” he says. It is not until the spring. Then Ma Luying goes to the plank with her brush, and there is somebody standing there with his own. “I thought that I might do it myself this year,” says Hou Sanbao.' },
          ] },
        ],
      },
    ],
  },

  // ---- 265. Rushlight
  {
    id: RUSH,
    people: { cai: {
      works: [{ is: 'order', maker: `${RUSH}.bench` }], offers: [`${RUSH}.gather`, `${RUSH}.mats`],
      asks: [
        { id: 'aunt', ask: 'Ask who has a doorpost in her kitchen', says: 'Diandian’s aunt, she is from the drowned houses, she has a piece of one in her kitchen now, just the one post, it does not hold anything up and one keeps walking into it, and do you think that she will put it somewhere else? She measures her cat on it.', when: [{ chose: `${L}:threeChimneys.posts`, as: 'aunt' }] },
        { id: 'weave', ask: 'Ask who does the weaving here', says: 'All of us, in the winter, when it is too dark to see what we are doing, and it comes out better. Rushes want to be cut in the morning and laid out by noon, and then you wet them again. If you know cane then you know rush, it is the same thing with less of an opinion.' },
      ],
      lines: [{ says: 'You cut them long, you laid them all the one way, and you left the ones with the nest in. I said to my husband, somebody has brought that child up. He said, that is not a child. I said, all the same.', when: [{ did: `${RUSH}.gather` }] }],
    } },
    newThings: [
      { id: 'bed', by: 'rushes', name: 'The rush beds behind the village', use: 'Pull off your boots', works: [{ is: 'raw', raw: 'lakeReed', label: 'Cut an armful for yourself' }], text: [{ says: ['They stand as high as a house, and each family has its row, with a rag of its own colour on it. There is a row with no rag, for whoever is passing. It is the best one.'] }] },
      { id: 'loft', by: 'cai', name: 'The weaving loft', use: 'Sit down at a frame', works: [{ is: 'craft', craft: 'bamboo', label: 'Weave at the free frame', says: 'It is warm up here, and it smells of hay and mutton. Someone has left a mat half finished on the frame beside yours, and a note: “Not mine. Go on, if you like.”' }], text: [{ says: ['Six frames, a window, and a stove. On the wall hang all the first mats, one for each child of the village. Not one of them is square. They would not part with them.'] }] },
    ],
    makers: [{
      id: `${RUSH}.bench`, place: RUSH, who: 'cai', name: 'The bench in the weaving loft', says: '“You bring the reed, we have the hands, there are nine of us and none of us can sit still,” says Rush Peeler Cai. “How wide? As wide as a bed, or as wide as a person? One would think that it was the same.”',
      makes: [
        { what: 'furn_caneMat', n: 1, uses: [['lake_reed', 12]], hours: 2 },
        { what: 'furn_caneBasket', n: 1, uses: [['lake_reed', 8], ['thin_cane', 4]], hours: 2 },
        { what: 'furn_waxCandle', n: 2, uses: [['beeswax', 3], ['lake_reed', 1]], hours: 1 },
        { what: 'furn_caneBlind', n: 1, uses: [['lake_reed', 10], ['thin_cane', 6], ['twisted_rope', 1]], hours: 4 },
      ],
      done: '“It is up there on the hook, no, the other one, no, that is my husband’s hat,” says Rush Peeler Cai. “There. Smell it. You will have that in the house until the spring.”',
    }],
    tasks: [
      {
        id: `${RUSH}.gather`, title: 'Long ones, by noon', land: L, sub: 'Rush Peeler Cai', again: true, pay: { itemId: 'lake_reed' }, when: { hours: [6, 13] },
        asks: ['“You go in barefoot and you feel with your toes, and where it is hard, that is the root, and you cut above it,” says Rush Peeler Cai. “Four bundles, I do not mind from where, only not where somebody is living. You will hear them before you see them. One does not cut the wall off a house with children in it, does one?”'],
        parts: [{ is: 'marks', need: 4, holding: 'rushBundle', marks: [at('row1', 'Up to the ankle. They are short here, but they burn well. The children have been at the best of them.'), at('row2', 'Up to the knee. The bundle is still something that one carries. Later on it will be the other way round.'), at('row3', 'Up to the hip. You part them first, and look, and then you cut.'), at('row4', 'Up to the ribs. Out here they are as long as two men, and hiss when they are cut.'), at('row5', 'Up to the chest. An eel has a look at your toes, one after another.'), at('row6', 'Up to the chin. Over you there is nothing but green, and a small hole, and in it a swallow.')], spoilt: { nest: 'There were four eggs in that one, and a bird as big as your thumb, who tells you what she thinks of you. You tie the stalks together again over her, and leave your bundle there as a wall. Begin again.', sank: 'It was further down than you. The bundle swims, and you hold on to it, and so you both come back to the bank. “Up to the chin, I said,” says Rush Peeler Cai. “Whose chin was that?”' } }],
        end: '“All the one way,” says Rush Peeler Cai when she has walked round the heap. She does not say anything else for as long as it takes to draw a breath. In Rushlight they still talk about it.',
        later: { asks: ['“They are standing well today,” says Rush Peeler Cai, “and the little ones have moved, so do not cut where you cut last time only because nobody was in then.”'], ends: ['She lays aside the longest, for you, with a rag round it.', '“My husband went in up to his chin once,” she says. “He is not a tall man. We had quite a search.”'] },
      },
      {
        id: `${RUSH}.mats`, title: 'Two mats for the mourners', land: L, sub: 'Rush Peeler Cai', when: { hours: [6, 22], done: [`${RUSH}.peel`] }, order: { wants: [{ itemId: 'furn_caneMat', qty: 2 }] },
        asks: ['“An order from the Cold Row, on paper, with a stamp, and I cannot read stamps,” says Rush Peeler Cai. “Two mats, for in front of a door, for people to sit on who have come a long way. They wrote ‘plain’, and underlined it. We are short of hands. Have you got two? It does not matter if they are a bit crooked. It is dark there.”'],
        parts: [{ is: 'marks', inOrder: true, says: 'Two reed mats, and somebody to bring them to the carter. Rush Peeler Cai rolls them up, the good side inwards.', marks: [at('roll', 'She has put a rush light into each of the rolls. It was not on the paper.'), at('carter', '“For the Row?” says the carter. He puts them on top, where it is dry, and drives off more slowly than usual.')] }],
        end: 'Ten days later there is an answer, with a stamp. Somebody reads it to her. “The mats are plain,” it says. “They have been sat on. Thank you.” She has hung it up between the lights.',
      },
    ],
  },

  // ---- 266. Cinnabar Ford
  {
    id: FORD,
    people: { wan: {
      serves: ['trade'], goods: ['copper_ingot', 'iron_ingot', 'refining_stone', 'forge_ash', 'jade_parts', 'cinnabar_inkstick'],
      works: [{ is: 'supply', house: `${FORD}.scales` }], offers: [`${FORD}.toll`, `${FORD}.load`],
      asks: [
        { id: 'bog', ask: 'Tell him where bog iron comes from', says: 'It grows BACK? In thirty years? Then that is not a mine, that is an orchard! Sit down. No, stand up, I must walk about. I have been beating them down for nine years because I thought that they would run out. I shall offer them a contract for thirty years. My father is going to turn in his grave, and then he will do the sum, and lie still.', when: [{ knows: `${L}:bogIronDiggings.bogIron` }] },
        { id: 'contract', ask: 'Ask how a contract is made here', says: 'In the water. Both of them stand on the middle stone, up to the knees, and say it. Whoever talks for too long gets cold feet. All the contracts of the ford are very short, and they have all been kept.' },
      ],
      lines: [{ says: 'You have been weighed, and entered. That is to say: with me you have credit. I have said that to three people in my life, and one of them was my wife, and I made her sign for it.', when: [{ supplied: `${FORD}.scales`, of: 2 }] }],
    } },
    newThings: [
      { id: 'scales', by: 'wan', name: 'The scales of the ford', use: 'Look at the weights', text: [{ says: ['Nine weights, each in its own hole, and one hole empty. “My grandfather lost it in the ford,” says Factor Wan. “Since then we all say: and a bit. It has made for better feeling than the weight ever did.”'] }] },
      { id: 'tollBox', by: 'ford', name: 'Two toll boxes, one on each bank', use: 'Read both of them', text: [
        { says: ['“CROSSING: ONE STONE. Pay here.” On the other bank: “CROSSING: ONE STONE. Pay HERE.” Each of them has been shot at with an arrow, from the direction of the other.'] },
        { says: ['There is one box, on the middle stone, and one gets one’s feet wet in order to pay. That is generally felt to be fair.'], when: [{ chose: `${FORD}.toll`, as: 'middle' }] },
        { says: ['Both of the boxes are full of earth, and onions are growing in them.'], when: [{ chose: `${FORD}.toll`, as: 'onions' }] },
      ] },
    ],
    supplies: [{
      id: `${FORD}.scales`, place: FORD, name: 'Factor Wan’s scales', says: 'He buys by weight, and by eye, and by whom he has in front of him. What he is short of stands in chalk on the door. He pays at once. “A debt is a stone that one drops on one’s own foot,” says Factor Wan, “only later.”',
      wants: [
        { goods: [['cinnabar', 2]], says: 'Cinnabar, two lumps, from the far bank. He has to go through the water to get it himself, and has done so rather often lately.' },
        { goods: [['iron_ore', 12]], says: 'Twelve of bog ore, sorted. “If there is a door bolt among it again, then that is the last time,” he says. He has kept the bolt.' },
        { goods: [['copper_ore', 25]], says: 'Copper, twenty-five. It is going to the bell-founders, and they want it before the frost, because of the voice.' },
        { goods: [['forge_ash', 20]], says: 'Ash from a forge, twenty measures. They polish the cinnabar with it on the other side. He has never let them know what it is.' },
        { goods: [['refining_stone', 3]], says: 'Three refining stones. The last one served the cat as a pillow, and the cat has become so sharp that nobody sits next to her.' },
      ],
      ranks: ['a name on the door', 'somebody with credit', 'the other side of the scales'],
      thanks: [
        'He puts the weights back, each in its hole. “And a bit,” says Factor Wan, and gives you a radish. That is the bit.',
        '“You need not wait while I count it,” he says. It is the greatest compliment that he has, and it costs him the whole evening. You see the light in his window.',
        'He holds out the tenth weight to you. He has had one cast for the empty hole. “You put it in,” says Factor Wan. “I should only cry.” The scales tremble a little, and stand still.',
      ],
    }],
    tasks: [
      {
        id: `${FORD}.toll`, title: 'One stone, on both sides', land: L, sub: 'Factor Wan', when: { hours: [7, 19] },
        asks: ['“There is a toll on this bank, and that is mine,” says Factor Wan, “and there is a toll on that bank, and that is an impertinence.” His competitor over there says the same, only the other way round. Between them, on the fourth stone, there stands an old woman with a goose. She has paid on the one side, and is not going to pay on the other, and it is raining.'],
        parts: [
          { is: 'marks', marks: [at('hearWan', '“My grandfather laid the stones,” says Factor Wan. “All nine.”'), at('hearOther', '“My grandfather laid the stones,” says the man on the other bank. “From this side.”'), at('stoneFive', 'You look at the stone in the middle. On the bottom, where one only finds it with one’s fingers, there are two names on it, and one heart.')] },
          { is: 'choose', says: '“Well?” they both shout. The goose shouts too.', options: [
            { id: 'middle', label: 'One box, on the middle stone', says: 'They carry it out together, because neither of them will leave it to the other. They have to hold on to each other in the current. They have not stood so near each other since they were boys, and the goose has got across meanwhile.' },
            { id: 'onions', label: 'No toll at all', says: 'It is quiet for so long that one hears the rain stop. “But what would one do with the boxes?” says Factor Wan. The old woman has a bag of onion sets in her basket. She sells them to both of them, for one stone each.' },
            { id: 'goose', label: 'Whoever has a goose goes free', says: 'It was meant as a joke. It is now the law. There is a man at the ford who hires out geese, and he makes more by it than either of the boxes ever took. There is only one goose. He whistles, and it comes back.' },
          ] },
        ],
      },
      {
        id: `${FORD}.load`, title: 'By the evening, and dry', land: L, sub: 'Factor Wan', when: { hours: [8, 17], done: [`${FORD}.packs`] }, order: { wants: [{ itemId: 'iron_ore', qty: 6 }] },
        asks: ['“A smith on the far side has sworn to deliver a gate, and he has no iron,” says Factor Wan. “Six of ore, today, over the stones, dry. If I send my own man the other one will see it, and then it is competition. If you go, then it is only somebody with a sack.” He has made out the contract already. It has one line.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'sack', says: 'Six of ore, and nine stones. The seventh has a crab under it. It has a flag now, and so does the crab.', marks: [at('stoneOne'), at('stoneFive', 'In the middle one stops, and says the contract. “Six, by tonight, dry.” It sounds quite good, over water.'), at('stoneSeven', 'The crab is at home. You hold the sack higher.'), at('farSmith')], spoilt: { wet: 'You, the sack and the crab. The smith wades in and fishes out the ore, piece by piece, and you go back to the first stone, because it says “dry”.' } }],
        end: '“That is ore,” says the smith, “and that is sand, and that is ore. Somebody has sorted it who can do it.” He lights the fire before you have gone. From the other bank Factor Wan is looking very hard at the clouds.',
      },
    ],
  },

  // ---- 267. Eelgrass
  {
    id: EELGRASS,
    people: { sha: {
      works: [{ is: 'order', maker: `${EELGRASS}.nets` }, { is: 'ride', line: `${EELGRASS}.boats` }], offers: [`${EELGRASS}.mesh`, `${EELGRASS}.share`],
      asks: [
        { id: 'families', ask: 'Ask who belongs to which boat', says: 'The green one is my sister’s, and she has the quick hands. The one with the eye is my son’s, he had it painted on so that the boat should look out, since he does not. The two grey ones are my brothers, they do not speak to each other, and fish side by side. And the fifth. We say the cousin’s now. We used to say “that one”.' },
        { id: 'lost', ask: 'Ask about the man at the grain store', says: 'He carried two sacks at once today, and sang. I do not know what has got into him. You do. No, I have not asked anything. I have five boats, I know what a man looks like who has got his line loose.', when: [{ did: `${REEDMOOR}.name` }] },
      ],
      lines: [{ says: 'We sell to Reedmoor with one mouth now, and it is his. The cousin’s! He says a price, and then he just looks at them. It must be from my mother’s side.', when: [{ chose: `${EELGRASS}.share`, as: 'one' }] }],
    } },
    newPeople: [{
      id: 'hat', by: 'racks', name: 'Smoker Dou', who: 'He is the man with the eel-skin hat. He smokes what the boats bring in.', look: 'fisherman', hours: [4, 21], works: [{ is: 'bench', craft: 'cuisine', label: 'Cook at the smokehouse stove' }, { is: 'gift', likes: ['ironwood', 'wine_pine_three', 'spirit_grass'], says: '“For the smoke?” says Smoker Dou. “Or for me? One has to ask. It has happened that I have burnt a present.”' }],
      offers: [`${EELGRASS}.smoke`],
      lines: [
        { says: 'You are looking at the hat. Everybody does. It is waterproof, and it stretches in the rain. By the evening I can pull it down to here.' },
        { says: 'It is you. Smell that. No? That is ironwood, with a little mint at the end of it. The mint is from you. I should never have thought of it.', when: [{ did: `${EELGRASS}.smoke` }] },
      ],
      asks: [{ id: 'skins', ask: 'Ask what else one makes out of eel', says: 'Belts, hinges, drumheads, a hat. Soup, pie, jelly. Lamp skins, for people who do not say where they live. A bed rope that no knot stays in. And a joke, which I shall not tell you until you have been here for a year.' }],
    }],
    newThings: [{
      id: 'lines', by: 'racks', name: 'Nets hung up to dry', use: 'Look at the mending', text: [
        { says: ['You can read in them who has had a net in their hands. There is one kind of knot for each family, and in some places three kinds in one hole. In one corner, very low down, there is a hole that somebody has mended with hair ribbon.'] },
        { says: ['There is a sixth kind of knot in them now. It is a little too large. They have left it like that, and have told everybody whose it is.'], when: [{ did: `${EELGRASS}.mesh` }] },
      ],
    }],
    makers: [{
      id: `${EELGRASS}.nets`, place: EELGRASS, who: 'sha', name: 'Net Mother Sha’s needle', says: '“Rope, and wood for the floats, and then you go away,” says Net Mother Sha. “If somebody watches me I make the meshes smaller. I do not know why. Then all that one catches is somebody else’s supper.”',
      makes: [
        { what: 'twisted_rope', n: 2, uses: [['lake_reed', 6]], hours: 1 },
        { what: 'hand_net', n: 1, uses: [['twisted_rope', 2], ['thin_cane', 2]], hours: 2 },
        { what: 'crab_pot', n: 2, uses: [['thin_cane', 5], ['twisted_rope', 1]], hours: 2 },
        { what: 'boat_sail', n: 1, uses: [['hemp_robe', 2], ['twisted_rope', 3]], hours: 8, bond: 1 },
      ],
      done: '“There. Pull at it,” says Net Mother Sha. “Harder. Pull as if you were a pike.” It holds. “You are not much of a pike,” she says.',
    }],
    rides: [{
      id: `${EELGRASS}.boats`, place: EELGRASS, name: 'With whoever is going out', by: 'boat', fare: 1, hours: [4, 20], says: '“One of them is always going that way,” says Net Mother Sha. “You sit on the nets, and you keep your boots off. The stone is for the boat. If it is the cousin, give it to him in his hand. He likes that.”',
      stops: [
        { place: REEDMOOR, name: 'Reedmoor, with the catch' }, { place: `${L}:ferrymensRopeShrine`, name: 'The ropes' }, { place: `${L}:stakeField`, name: 'The Stake Field' }, { place: `${L}:quietLoomHouse`, name: 'The Loom House, and do not shout' },
        { place: `${L}:eelLanternMarket`, name: 'Where the best eels go', when: [{ knows: `${L}:eelLanternMarket.channels` }], shut: '“There? We do not sell anything there,” says Net Mother Sha, very quickly, and all five of the boats look in different directions.' },
      ],
      talk: [
        'The two grey boats go along side by side. “Tell him that he has a hole in his net,” says the one brother to you. “Tell him that I know,” says the other.',
        'It is the boat with the eye. The son of Net Mother Sha runs it on to a bank, and looks at the eye reproachfully.',
        'The cousin says nothing for the whole way. When you get out he gives you something wrapped up in a leaf. It is the best eel that you have ever eaten.',
        'You sit on the nets. Something is still in them. You move over, and it moves over too.',
        '“My sister sings when they bite,” says the woman in the green boat, “and I sing so that they do not. We are a very quiet family. It cancels out.”',
      ],
    }],
    tasks: [
      {
        id: `${EELGRASS}.mesh`, title: 'A hole as large as a pike', land: L, sub: 'Net Mother Sha', when: { hours: [4, 20], done: [`${EELGRASS}.boats`] },
        asks: ['“That was a pike,” says Net Mother Sha, and holds up the net, and looks at you through it. “I have eleven of these, and two hands, and one of them is stirring the soup. A mesh is four movements. If you make five it is a knot, and if you make three it is a hole. We have got a hole already.”'],
        parts: [{ is: 'solve', says: 'The needle has been made out of a rib, nobody says whose. The line is damp. She does it for you, once, much too fast.', right: ['round', 'under', 'pinch', 'pull'], wrong: '“That is very pretty,” says Net Mother Sha, “and a minnow could drive a cart through it.” She undoes it with one finger.', turns: [
          { id: 'round', label: 'Round the stick' }, { id: 'under', label: 'Up through the mesh above' }, { id: 'pinch', label: 'Hold it with your thumb' }, { id: 'pull', label: 'Over the thumb, and pull' }, { id: 'bite', label: 'Bite it off' }, { id: 'twice', label: 'Twice round, to make sure' },
        ] }],
        end: 'By the evening the hole is a net. Your knots are half as large again as hers. She runs it through her fingers, and stops at yours, each time. “One can find one’s way by that,” says Net Mother Sha. “In the dark.” She does not make them any smaller.',
      },
      {
        id: `${EELGRASS}.smoke`, title: 'What the smoke wants', land: L, sub: 'Smoker Dou', again: true, pay: { itemId: 'smoked_perch' }, when: { hours: [5, 20] },
        asks: ['“You do not smell with your nose,” says Smoker Dou, from under the hat. “With that you only find out that it is burning. Put your hand in, up there. Is it dry, or is it greasy? Does it bite? They have been hanging since midnight. And one of the four wants something, and I have a cold.”'],
        parts: [
          { is: 'guess', says: 'Four chambers, one behind the other. Which has to have its fire seen to?', tries: 2, wrong: '“That one was happy,” says Smoker Dou, and shuts the flap very gently. “Now it is wondering whether something is the matter.”', among: [
            { id: 'first', label: 'The first, with the perch', tell: 'The smoke in the first is white, and wet on your hand. The wood is too green. It is steaming them, not smoking them.' },
            { id: 'second', label: 'The second, with the small eels', tell: 'In the second something is ticking. That is fat, dripping on to the embers. In a moment they would have had a fire of their own.' },
            { id: 'third', label: 'The third, with the big ones', tell: 'The third is quite cold at the top. The big ones are hanging so close together that no smoke gets past them. They are sulking.' },
            { id: 'last', label: 'The last, with Dou’s supper', tell: 'The last one bites the back of your hand like a small dog. It has got much too hot. He had put it on in the night, and forgotten it.' },
          ] },
          { is: 'marks', inOrder: true, holding: 'tongs', marks: [at('ember', 'You part the embers with the tongs, and lay a piece of ironwood on them. It thinks about it, and then it gives a blue thread, as thin as a hair.'), at('flapTop')] },
        ],
        end: '“There,” says Smoker Dou after a time. He has taken off the hat, and is holding it in front of his chest. “Now it is pulling. Smell that. I cannot. What does it smell of?” You tell him. He nods at each word, as if somebody were reading a letter to him.',
        later: { asks: ['“I still have a cold,” says Smoker Dou. He has had it for nineteen years. “One of the four. You know how.”'], ends: ['“It says thank you,” says Smoker Dou. He means the smoke.', 'You smell of eel for three days. In Reedmoor somebody follows you down the street, quite absently.'] },
      },
      {
        id: `${EELGRASS}.share`, title: 'Five boats, one price', land: L, sub: 'Net Mother Sha', when: { hours: [4, 20], done: [`${EELGRASS}.mesh`] },
        asks: ['“Reedmoor buys from my sister at three, and tells my brothers that she took two,” says Net Mother Sha. “And they tell my son that he had better take one. And we only find out when we are doing the accounts. We do not talk to each other about money. We are a family.” She pushes a stool towards you. “You are not.”'],
        parts: [
          { is: 'marks', marks: [at('greenBoat', '“Three,” says the woman in the green boat. “But I did not say so to the others, or they would have thought that I was boasting.”'), at('greyBoats', '“Two,” says the one brother. “He got one and a half,” says the other. “I did not want to tell him, because it would have upset him.”'), at('fifthBoat', '“Four,” says the cousin. Everybody has turned round. “I just did not say anything,” he says. “He went on by himself.”')] },
          { is: 'choose', says: 'It is very quiet on the landing. Even the eels in the baskets have stopped.', options: [
            { id: 'one', label: 'Let the cousin sell for all of them', says: 'He stands in front of the buyer from Reedmoor, with his arms hanging down, and says nothing. At four the buyer begins to sweat. At five he asks whether anybody is ill. Net Mother Sha has her hand in front of her mouth. It is not because of the smell.' },
            { id: 'door', label: 'Chalk each price on the smokehouse door', says: 'Now it stands there for all to see: who got what, and from whom. The buyer from Reedmoor comes up the landing, reads it, and becomes smaller. He has bought from them at the same price ever since, and brings a cake with him.' },
            { id: 'market', label: 'Sell the best by night, elsewhere', says: '“Where?” say all five, much too quickly, and then they look at each other. It turns out that each of the boats has been doing so for years, by itself, and has been hiding from the four others behind the same reeds.' },
          ] },
        ],
      },
    ],
  },
];
