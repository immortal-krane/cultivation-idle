// Willow Staff Hall, in Willowmere: every word of it, and what is done there (docs/world-plan/TWO-LANDS-PLAN.md, 19).
//
// The owner said yes to all of docs/world-plan/WILLOW-STAFF-HALL-TO-READ.md on 2026-12-24. doorSchool.test.ts holds the words here
// to that page: a new or changed one needs a new yes. The hall is in schools/list.ts and its tasks are in tasks/list.ts.
import type { Mark, Task } from '../tasks/types';
import type { School } from './types';

const LAND = 'willowmere';
const T = `${LAND}:willowStaffHall`;
const id = (x: string): string => `${T}.${x}`;
/** The step that a bout before the whole hall leaves: the fourth examination is no task. */
const FOURTH = 'willowStaffHall.exam4';
const marks = (...ids: string[]): Mark[] => ids.map((x) => ({ id: x }));
const posts = (...order: number[]): Mark[] => order.map((n) => ({ id: `post${n}` }));

const MONK = 'cat_gun_travelingMonksStaff';
const BAMBOO = 'cat_gun_bambooInTheWind';

export const HALL_TASKS: Task[] = [
  // ---- Joining, and the morning drill
  {
    id: id('week'), title: 'Ask to join for a season', land: LAND, keep: 'a plain willow staff', gives: { item: 'willow_staff' },
    asks: ['No sect, no vows. “You may keep whatever sect you have,” says the master. “We only want the mornings.” First there are the chores.'],
    parts: [
      { is: 'marks', says: 'Sweep the drill yard, all four corners.', holding: 'broom', marks: marks('corner1', 'corner2', 'corner3', 'corner4') },
      { is: 'marks', nextDay: true, says: 'Fill the bath house jars. The stream is down the hill.', inOrder: true, holding: 'yoke', marks: marks('stream', 'jars'), spoilt: { spilt: 'It is all down your legs. Go back to the stream.' } },
      { is: 'marks', nextDay: true, says: 'Walk the night watch round Paddyford and Millrace.', inOrder: true, holding: 'lantern', marks: [{ id: 'paddyford', hours: [20, 4] }, { id: 'millrace', hours: [20, 4] }, { id: 'hall' }] },
    ],
    end: '“You may hit the posts now,” says the master. “I have told them you are coming.”',
  },
  {
    id: id('drill'), title: 'Morning drill', land: LAND, pay: { itemId: 'spirit_rice' }, again: true, when: { hours: [5, 9], done: [id('week')] },
    asks: ['Eight posts, each struck once, from the lowest to the highest, while the pupils count aloud. They count fast. They are hungry.'],
    parts: [{ is: 'marks', inOrder: true, within: 45, holding: 'staff', marks: marks('post1', 'post2', 'post3', 'post4', 'post5', 'post6', 'post7', 'post8') }],
    end: 'Twenty-five farmers bow to you and run for the kitchen.',
  },
  // ---- The examinations
  {
    id: id('patience'), title: 'Sweep until it is clean', land: LAND, sub: 'The first examination',
    asks: ['“Sweep the yard until it is clean,” says the master. It is a yard full of willows, and there is a wind.'],
    parts: [{
      is: 'marks', inOrder: true, holding: 'broom', says: 'Sweep the four corners, and then see whether it is clean.',
      marks: [
        { id: 'corner1', says: 'The first corner is clean.' }, { id: 'corner2', says: 'The second corner is clean. There is a leaf in the first.' },
        { id: 'corner3', says: 'There are eleven leaves in the first corner. You are not going to count them.' }, { id: 'corner4', says: 'Stand in the middle a while, and look at it.' },
        { id: 'middle', after: 60, says: 'Leaves come down. Nobody says anything. After a time you notice that you have stopped waiting for it to be over.' },
      ],
    }],
    end: '“Is it clean?” says the master. You say that it was, twice. “Yes,” he says, “that is what clean is like.”',
  },
  {
    id: id('order'), title: 'Five staves in the rack', land: LAND, sub: 'The second examination',
    asks: ['Dou Bo has tipped the rack out on the floor. “In order,” he says. “From the wall to the door. It matters, or I would not have made a rhyme of it. I have forgotten the rhyme.”'],
    parts: [{
      is: 'solve',
      says: 'The tall one goes at the wall. The short one goes by the door, where the small ones can reach it. The split one stands next to neither, because it catches. And the cook’s stands nearer the door than the new one, because she is always in a hurry.',
      turns: [{ id: 'cook', label: 'The cook’s staff' }, { id: 'tall', label: 'The tall staff' }, { id: 'split', label: 'The split staff' }, { id: 'short', label: 'The short staff' }, { id: 'new', label: 'The new staff' }],
      right: ['tall', 'new', 'split', 'cook', 'short'], wrong: 'Something catches, and all five are on the floor again. Dou Bo looks pleased for you.',
    }],
    end: '“Tall, new, split, cook, short,” says Dou Bo. “That was it. It does not rhyme at all.”',
  },
  {
    id: id('balance'), title: 'Along the tops of the posts', land: LAND, sub: 'The third examination',
    asks: ['You have hit the posts. Now walk on them: all eight, once round, without putting a foot on the ground. The pupils have been let out of the kitchen to watch.'],
    parts: [{ is: 'marks', inOrder: true, says: 'Once round, on top of the posts.', marks: marks('top1', 'top2', 'top3', 'top4', 'top5', 'top6', 'top7', 'top8'), spoilt: { fell: 'You are on the ground. Twenty-five people say “oh” together. Begin again from the first post.' } }],
    end: 'You step down off the eighth. “Which post was the hardest?” says the master. You say the one after you thought about it. He nods.',
  },
  {
    id: id('watch'), title: 'One night at the gate', land: LAND, sub: 'The fifth examination', when: { hours: [20, 24] },
    asks: ['One night at the hall’s gate, by yourself, from dark until the cook gets up. There is a bell. “You will know when to ring it,” says the master, “or you will not, and then we shall know that.”'],
    parts: [
      { is: 'marks', holding: 'lantern', says: 'Stand at the gate.', marks: marks('gate') },
      { is: 'choose', says: 'Late in the night a lantern comes along the dyke road. It stops where the road bends, and goes out.', options: [
        { id: 'ring', label: 'Ring the bell', says: 'The whole hall stands behind you with its shoes in its hand. It is a boy from Paddyford, with a bad foot and no oil. They carry him in. Nobody says that you should not have.' },
        { id: 'go', label: 'Go and look', says: 'It is a boy from Paddyford, with a bad foot and no oil. You carry him to the kitchen. On the way back you see how dark an empty gate is.' },
        { id: 'call', label: 'Call out, and stay where you are', says: '“It is only me,” says the dark. You talk to it until it arrives. It is a boy from Paddyford, with a bad foot and no oil, and he has told you about all his cousins.' },
      ] },
      { is: 'marks', holding: 'lantern', says: 'Stay until the cook gets up.', marks: [{ id: 'morning', hours: [5, 9] }], spoilt: { left: 'You left the gate. The night was not finished. Come back to it.' } },
    ],
    end: 'The cook comes out and puts a bowl in your hands without looking to see whose they are. That is how you know.',
  },
  {
    id: id('lesson'), title: 'Take the morning lesson', land: LAND, sub: 'The sixth examination', when: { hours: [5, 12] },
    asks: ['The master sits down on the pupils’ bench, at the end, and folds his hands. “Go on,” he says. “We are all here.”'],
    parts: [
      { is: 'guess', tries: 2, says: 'Niu Dazhu goes first. The post shakes, and so does he. What do you tell him?', wrong: 'He does it, and it is worse. He is too polite to say so.', among: [
        { id: 'feet', label: 'Mind your feet', tell: 'Each time he strikes, his back heel slides away in the dust. There is a groove.' },
        { id: 'breath', label: 'Breathe', tell: 'His face is the colour of a plum, and it goes on getting riper.' },
        { id: 'eyes', label: 'Look at the post', tell: 'He is looking at you, to see whether you are looking at him.' },
        { id: 'grip', label: 'Hold it looser', tell: 'His knuckles are white. The staff creaks before it hits anything.' },
      ] },
      { is: 'guess', tries: 2, says: 'Then Ji Xiaolan, who has read all the books. What do you tell her?', wrong: 'She asks which book that is in. It is not in any.', among: [
        { id: 'eyes', label: 'Look at the post', tell: 'She is looking at her own hands, to see whether they are doing it as it is written.' },
        { id: 'grip', label: 'Hold it looser', tell: 'She holds it by the exact places in the drawing, and so tightly that the drawing would tear.' },
        { id: 'feet', label: 'Mind your feet', tell: 'Above the waist it is perfect. Below it, she has forgotten that there is more of her.' },
        { id: 'breath', label: 'Breathe', tell: 'She is counting under her breath, and there is none left over to breathe with.' },
      ] },
      { is: 'guess', tries: 2, says: 'Last is Cui An, who hoped you would run out of time. What do you tell him?', wrong: 'He says “Sorry,” to the post.', among: [
        { id: 'breath', label: 'Breathe', tell: 'He took a breath when you called his name, and he has it still.' },
        { id: 'feet', label: 'Mind your feet', tell: 'His feet are already pointing at the gate.' },
        { id: 'grip', label: 'Hold it looser', tell: 'He holds the staff as if somebody were about to ask for it back.' },
        { id: 'eyes', label: 'Look at the post', tell: 'He strikes very well, with both eyes shut.' },
      ] },
    ],
    end: 'The bench is quiet. Then Old Meng asks whether you could say the part about the feet again, slowly, for somebody at the end. It is the master who has his hand up.',
  },
  // ---- The posts
  {
    id: id('posts1'), title: 'The posts: the round', land: LAND, again: true, gives: { body: true }, when: { done: [id('week')] },
    asks: ['Once round, each post struck once. It is the first thing anybody learns here and the last thing they forget.'],
    parts: [{ is: 'marks', inOrder: true, within: 60, holding: 'staff', marks: posts(1, 2, 3, 4, 5, 6, 7, 8) }], end: 'Your arms hum up to the elbow.',
  },
  {
    id: id('posts2'), title: 'The posts: there and back', land: LAND, again: true, gives: { body: true }, when: { done: [id('patience')] },
    asks: ['The first and the last, the second and the seventh, and so on inward, until you meet yourself in the middle.'],
    parts: [{ is: 'marks', inOrder: true, within: 56, holding: 'staff', marks: posts(1, 8, 2, 7, 3, 6, 4, 5) }], end: 'You have crossed the ring seven times. Your feet have made a star in the dust.',
  },
  {
    id: id('posts3'), title: 'The posts: the cross', land: LAND, again: true, gives: { body: true }, when: { done: [id('balance')] },
    asks: ['Always the post across from the one you struck. Turn on the heel, not on the toe. The heel is how you know where you are.'],
    parts: [{ is: 'marks', inOrder: true, within: 52, holding: 'staff', marks: posts(1, 5, 2, 6, 3, 7, 4, 8) }], end: 'Now it is your legs that hum.',
  },
  {
    id: id('posts4'), title: 'The posts: the blind side', land: LAND, again: true, gives: { body: true }, when: { done: [FOURTH] },
    asks: ['Every post in this one stands a little behind you. Somebody made it up who had been robbed.'],
    parts: [{ is: 'marks', inOrder: true, within: 48, holding: 'staff', marks: posts(1, 4, 7, 2, 5, 8, 3, 6) }], end: 'For a while you go on seeing behind you. Mo Er tries to steal your staff to find out, and cannot.',
  },
  {
    id: id('posts5'), title: 'The posts: rain on the roof', land: LAND, again: true, gives: { body: true }, when: { done: [id('watch')] },
    asks: ['The master did this once in the rain, says Dou Bo, and you could not tell which was which. There is no counting in it. You listen for the next one.'],
    parts: [{ is: 'marks', inOrder: true, within: 44, holding: 'staff', marks: posts(5, 2, 7, 4, 1, 6, 3, 8) }], end: 'You stop, and it goes on for a moment without you.',
  },
  // ---- The arts, and the bath house
  {
    id: id('form1'), title: 'The monk on the road', land: LAND, sub: 'A staff form, move by move', gives: { art: MONK }, when: { done: [id('order')] },
    asks: ['“This one is for people who would like to arrive,” says the master. He shows it so slowly that a sparrow sits on the end of the staff.'],
    parts: [
      { is: 'solve', says: '“He stands. Somebody comes, so he puts the staff between. Then he sweeps, low, and it is over.”', turns: [{ id: 'sweep', label: 'Sweep low' }, { id: 'stand', label: 'Stand' }, { id: 'guard', label: 'Staff between' }], right: ['stand', 'guard', 'sweep'], wrong: '“Again,” he says. The sparrow comes back.' },
      { is: 'solve', nextDay: true, says: '“Yesterday’s, and then he turns to go, because he is polite. And then he puts the staff between once more, because they are not.”', turns: [{ id: 'sweep', label: 'Sweep low' }, { id: 'turn', label: 'Turn to go' }, { id: 'stand', label: 'Stand' }, { id: 'guard', label: 'Staff between' }], right: ['stand', 'guard', 'sweep', 'turn', 'guard'], wrong: '“Again,” he says. He does not sound tired.' },
      { is: 'solve', nextDay: true, says: '“All of it. And at the end he takes the thing out of their hand, and bows, and gives it back.”', turns: [{ id: 'bow', label: 'Bow' }, { id: 'sweep', label: 'Sweep low' }, { id: 'take', label: 'Take it from their hand' }, { id: 'turn', label: 'Turn to go' }, { id: 'stand', label: 'Stand' }, { id: 'guard', label: 'Staff between' }], right: ['stand', 'guard', 'sweep', 'turn', 'guard', 'take', 'bow'], wrong: '“Again,” he says. “He has not arrived yet.”' },
    ],
    end: 'You do it once at the speed of a sparrow and once at the speed of a road. “There,” says the master. “That is all of it. The rest is meeting people.”',
  },
  {
    id: id('form2'), title: 'The wind in the canes', land: LAND, sub: 'A staff form, move by move', gives: { art: BAMBOO, insight: 'staff' }, when: { realm: 1, done: [FOURTH] },
    asks: ['“You hit well now,” says the master. “So we must do something about that.” In this form nobody is hit. They only find that they have gone past you.'],
    parts: [
      { is: 'solve', says: '“The wind comes. You give. When it has gone by, you are where you were.”', turns: [{ id: 'root', label: 'Be where you were' }, { id: 'give', label: 'Give' }, { id: 'feel', label: 'Feel it come' }], right: ['feel', 'give', 'root'], wrong: '“You pushed,” he says. “Canes do not push.”' },
      { is: 'solve', nextDay: true, says: '“It comes again from the other side, because wind does. Feel, give. Feel, give. And then be where you were.”', turns: [{ id: 'give', label: 'Give' }, { id: 'root', label: 'Be where you were' }, { id: 'feel', label: 'Feel it come' }], right: ['feel', 'give', 'feel', 'give', 'root'], wrong: '“You stood up between,” he says. “It had not finished.”' },
      { is: 'solve', nextDay: true, says: '“Now all of it. It comes, you give. It comes, you give, and this time you go round with it. Then you are where you were, and it is not.”', turns: [{ id: 'round', label: 'Go round with it' }, { id: 'root', label: 'Be where you were' }, { id: 'give', label: 'Give' }, { id: 'feel', label: 'Feel it come' }], right: ['feel', 'give', 'feel', 'give', 'round', 'root'], wrong: '“Again,” he says. “Listen to the hedge. It has been doing this all morning.”' },
    ],
    end: 'He walks at you, and you give, and he goes by. He stands with his back to you for a time. “I have not been put there for years,” he says. “It is quite a nice view.”',
  },
  {
    id: id('bath'), title: 'Help to mix the bath', land: LAND, sub: 'The herb bath house', again: true, gives: { body: true }, when: { done: [id('week')] },
    asks: ['“Something is missing from it,” says Sang Mei, with her sleeves up. “I know what. I want to see whether you do.”'],
    parts: [{ is: 'guess', tries: 2, says: 'Four baskets stand by the tub. Which one has not gone in yet?', wrong: '“That is in there twice now,” she says. “Somebody will sleep well.”', among: [
      { id: 'mugwort', label: 'Mugwort', tell: 'The water smells of ginger and pine and wet bark, and of nothing that anybody ever burned in a sickroom.' },
      { id: 'ginger', label: 'Ginger', tell: 'It is as hot as it should be, and yet your hand comes out of it no warmer than it went in.' },
      { id: 'willow', label: 'Willow bark', tell: 'The water is clear to the bottom. Yesterday it was as brown as tea.' },
      { id: 'pine', label: 'Pine needles', tell: 'It looks right, and it warms your hand, but it smells of soup.' },
    ] }],
    end: 'It goes in, and she puts you in after it. “Everybody who mixes, tests,” she says.',
  },
];

const WAIT = 'The front foot takes the weight, and the heel behind is already off the ground.';
const PRESS = 'The weight is on the back heel, and the eyes are on your hands.';
const CIRCLE = 'Both feet are flat and square, like a gatepost’s would be.';

export const WILLOW_STAFF_HALL: School = {
  id: 'willowStaffHall', name: 'Willow Staff Hall', land: LAND, head: 'qiu', join: id('week'),
  stands: { wait: WAIT, press: PRESS, circle: CIRCLE },
  ways: { wait: 'Wait for them to come', press: 'Go in at once', circle: 'Go round them' },
  people: [
    {
      id: 'qiu', name: 'Master Qiu', who: 'He keeps the hall.', offers: [id('week'), id('form1'), id('form2')],
      lines: [
        'The gate is open because it does not shut. Come in, or do not. The broom is behind the door.',
        'You came back. Most people come once, for the view.',
        'Your left foot has stopped apologising. I noticed it yesterday, and did not want to frighten it.',
        'I sleep well here. I tell you because you are one of the people who might have wondered.',
        'If I am late one morning, begin without me. They will not notice who is standing in front, if the feet are right.',
      ],
      standing: [[{ met: 'qiu', days: 1 }, { did: id('week') }], [{ rank: 2 }], [{ heard: 3 }], [{ rank: 6 }, { faced: 'qiu' }, { stood: true }]],
      bout: {
        edge: 1.02, won: '“Good,” he says from the ground. “What did you do?” He really wants to know.',
        lost: '“That was the right idea,” he says, and helps you up. “I have had it longer.”', wrong: '“You decided before you looked,” he says. “It is quicker, and it is how I got you.”',
      },
    },
    {
      id: 'dou', name: 'Dou Bo', who: 'He takes the drill, and counts.', offers: [id('drill')],
      lines: [
        'Mind the rack. No, the other rack. That is a pupil.',
        'Fifteen years I have counted to eight. It has not got boring yet. It nearly did in the ninth.',
        'He never raises his voice, so I do it for him. It is a sort of partnership.',
        'He found me in a ditch in Millrace, you know. He did not pull me out. He asked what I was going to do about it.',
        'When you take the drill, count a little faster than they like. They will thank you. Not soon.',
      ],
      standing: [[{ met: 'dou', days: 1 }, { did: id('week') }], [{ did: id('drill') }], [{ rank: 4 }], [{ did: id('posts5') }, { stood: true }]],
      bout: {
        edge: 1, won: '“And eight,” says Dou Bo, lying down. “I always wanted somebody to do that on the count.”',
        lost: '“Six, seven, and there,” he says. “You were good until six.”', wrong: '“I showed you my feet,” he says. “I show everybody my feet. Nobody looks.”',
      },
    },
    {
      id: 'sang', name: 'Sang Mei', who: 'She keeps the bath house, the kitchen garden and the books.', offers: [id('bath')], bath: true,
      lines: [
        'Shoes off. I do not mind who you are, I mind the floor.',
        'You may look at the books with dry hands. Show me. The other side.',
        'I came for a bad knee. The knee went home in a month, and I am still here.',
        'He thinks I do not know which nights he walks round the hedge. I leave the bath warm.',
        'There is a towel of yours on the third nail. Do not thank me, it was in the way.',
      ],
      standing: [[{ met: 'sang', days: 1 }, { did: id('week') }], [{ did: id('bath') }], [{ met: 'sang', days: 4 }, { read: 6 }], [{ rank: 5 }, { beat: 'sang' }]],
      bout: {
        edge: 0.95, open: 'press', tell: 'She has not even put her cloth down. Her weight is on the back heel, and she is looking at your hands.',
        won: '“Well,” says Sang Mei, and picks up her cloth. “Now you are dirty, so you know where to go.”', lost: '“Nearly,” she says. “You came in properly, and then you were surprised that it worked.”',
        wrong: '“I can wait all day,” she says. “I have pots that take longer than you.”',
      },
    },
    {
      id: 'niu', name: 'Niu Dazhu', who: 'A pupil, from Goosewater. He is very strong.',
      lines: [
        'Sorry. Was that your foot?',
        'I broke post four. I put it back. Do not lean on it.',
        'At home I carry the calf up the hill every day, so that I can still do it when it is a cow. It is nearly a cow.',
        'My mother says that I am gentle. I say that nobody can tell, from the outside.',
        'I carried the calf down this morning. I told it about you.',
      ],
      standing: [[{ met: 'niu', days: 1 }, { did: id('week') }], [{ faced: 'niu' }], [{ met: 'niu', days: 4 }, { rank: 3 }], [{ taught: 'niu' }]],
      bout: {
        edge: 0.92, open: 'circle', tell: 'Niu Dazhu puts both feet down flat and square. You feel it through the ground.',
        won: 'He sits down, and the yard sits down with him. “Oh, that is clever,” he says. “Where did you go?”', lost: '“You were behind me!” he says, delighted. “I just happened to be turning round.”',
        wrong: 'It is like walking into a barn. “Sorry,” says the barn.',
      },
    },
    {
      id: 'ji', name: 'Ji Xiaolan', who: 'A pupil, from Reed Landing. She has read all the books.',
      lines: [
        'You are standing in the third stance. The book says not to, in shoes.',
        'I have a list of what everybody does wrong. It is alphabetical. You are quite near the front.',
        'If he strikes, I step left. If he steps, I strike. If he does neither, it is not in any book, and that is what he always does.',
        'I crossed you off the list. Then I put you back, lower down.',
        'I am writing the thirteenth book. It is called What Actually Happened.',
      ],
      standing: [[{ met: 'ji', days: 1 }, { did: id('week') }], [{ read: 3 }], [{ faced: 'ji' }, { met: 'ji', days: 4 }], [{ taught: 'ji' }]],
      bout: {
        edge: 0.92, open: 'press', tell: 'Ji Xiaolan leans on her back heel and watches your hands. Her lips are moving.',
        won: '“You did not let me finish,” she says. Then she asks you to do it again, slowly, and gets out her pencil.', lost: '“That was on page nine,” she says kindly. “And so was that.”',
        wrong: '“Thank you,” she says. “I needed just that long to think of it.”',
      },
    },
    {
      id: 'cui', name: 'Cui An', who: 'A pupil, from Paddyford. He would rather not be noticed.',
      lines: [
        'I am only standing here. Is that all right?',
        'I did the drill today. At the back. Nobody saw, so it went quite well.',
        'It was my turn at the gate, and somebody came. It was a goose. I did not run. I thought you might like to know.',
        'We were robbed when I was small. I hid in the rice jar. I am too big for the jar now, so I thought I had better learn something.',
        'I looked for the jar at home. We keep rice in it.',
      ],
      standing: [[{ met: 'cui', days: 1 }, { did: id('week') }], [{ met: 'cui', days: 3 }], [{ faced: 'cui' }], [{ taught: 'cui' }]],
      bout: {
        edge: 0.88, open: 'wait', tell: 'Cui An has shut his eyes. His weight is all on the front foot, and the heel behind is off the ground. He is going to get it over with.',
        won: 'He runs past you, stops, and opens his eyes. “Is it finished?” he says. “That was not so bad.”', lost: '“Did I hit you?” he says. “I am so sorry. Did I really?”',
        wrong: 'You go to meet him, and he is already there, all at once, with his eyes shut. It is like being hit by a cupboard falling downstairs.',
      },
    },
    {
      id: 'meng', name: 'Old Meng', who: 'A pupil. He is sixty-one, and comes for the company.',
      lines: [
        'Sit down. They will run about just as well without you.',
        'I came with my grandson. He gave it up in a week. I had paid for the season.',
        'You know what I like? Nobody here asks me whether I am tired. They just hit me.',
        'I could go up on that board. He asks me every year. Then I would have to be an example, at my age.',
        'If I fall down one morning, finish the drill first. I should like to hear the end of it.',
      ],
      standing: [[{ met: 'meng', days: 1 }, { did: id('week') }], [{ did: id('drill') }], [{ faced: 'meng' }, { met: 'meng', days: 5 }], [{ stood: true }]],
      bout: {
        edge: 0.9, won: '“Oh, well done,” says Old Meng. “Now give me your arm. No, I am not hurt, I am sixty-one.”', lost: '“You were a bit quick for me there,” he says, “until you were not.”',
        wrong: '“I have only the three tricks,” he says. “But you never know which day it is.”',
      },
    },
    {
      id: 'mo', name: 'Mo Er', who: 'A pupil, the miller’s second daughter, from Millrace.',
      lines: [
        'Are you new? Are you strong? Do you want to fight? Not now, then. After?',
        'I am the best here under fifteen. There are two of us under fifteen.',
        'Dou Bo says I should count to three before I do anything. I do! I just do it very fast.',
        'When the Bone Gate opens I sit on the dyke and count who goes in. Then I count who comes out. Somebody ought to.',
        'When I am an Instructor I shall let everybody fight before breakfast.',
      ],
      standing: [[{ met: 'mo', days: 1 }, { did: id('week') }], [{ faced: 'mo' }], [{ did: id('watch') }], [{ beat: 'mo' }, { stood: true }]],
      bout: {
        edge: 0.95, open: 'wait', tell: 'Mo Er is leaning so far over her front foot that only the wanting holds her up. Her back heel is off the ground.',
        won: '“Again!” says Mo Er, from the hedge.', lost: '“Ha!” says Mo Er. “You waited! He always says to wait! I am getting faster than waiting!”',
        wrong: '“Everybody comes at me,” she says. “It saves so much running.”',
      },
    },
  ],
  ranks: [
    {
      name: 'Sweeper', wants: [{ met: 'dou', days: 1 }, { met: 'sang', days: 1 }], exam: { task: id('patience') },
      tells: '“Everybody on that board began at the bottom of it with a broom,” says Master Qiu. “I did. Go and say good morning to Dou Bo and to Sang Mei. Then I have a yard for you.”',
      passed: 'He writes your name at the bottom of the board, slowly, with a brush that has lost most of its hair. “Sweeper,” he says. “It is the only one of the six that is any use to other people.”',
    },
    {
      name: 'Pupil', wants: [{ did: id('posts1') }, { did: id('drill') }, { read: 2 }], exam: { task: id('order') },
      tells: '“A pupil is somebody who knows where things go,” he says. “Do the round. Stand in the morning drill, and read a little. Dou Bo will have made a mess for you by then.”',
      passed: 'He rubs your name out at the bottom and writes it again one line up. The rubbed place stays a little paler than the rest. There are a great many pale places down there.',
    },
    {
      name: 'Post Striker', wants: [{ did: id('form1') }, { did: id('posts2') }, { did: id('bath') }], exam: { task: id('balance') },
      tells: '“Learn the monk’s form with me. Learn to go there and back. And help Sang Mei with the bath, or you will not be able to walk to the examination.”',
      passed: '“You will be asked to show the little ones how to stand,” he says as he writes. “Do not show them. Stand. They will do whatever you do, and that is the frightening part.”',
    },
    {
      name: 'Second Hand', wants: [{ did: id('posts3') }, { faced: 'niu' }, { faced: 'ji' }, { read: 6 }], exam: { bout: 'dou' },
      tells: '“So far you have hit posts,” he says. “Posts are very fair. Stand against somebody strong and somebody clever. Then it will be Dou Bo, with everybody looking on, and he will not be counting for you.”',
      passed: '“When my hands are full, I ask for the second hand,” he says. “From now on, when I say it, come.” Dou Bo is the first to clap, and he does it eight times.',
    },
    {
      name: 'Night Watch', wants: [{ did: id('form2') }, { did: id('posts4') }, { heard: 2 }], exam: { task: id('watch') },
      tells: '“This one is not about the staff,” says Master Qiu. “First learn to give way, and to look behind you. And there is something about me that you should hear before you stand at a gate for me.”',
      passed: 'He does not ask what you saw. He asks whether you were cold, and writes your name. Then he hands you the watch book, and says that whatever you put in it will stay in it.',
    },
    {
      name: 'Instructor', wants: [{ did: id('posts5') }, { faced: 'qiu' }, { faced: 'cui' }, { read: 12 }], exam: { task: id('lesson') },
      tells: '“There is only one more,” he says, “and I cannot examine you for it. They will. Finish the books and the posts. Stand a bout with me, and one with Cui An. You will learn more from his.”',
      passed: 'He holds the brush out to you, handle first. You write your own name, on the top line, beside his. It is not quite straight. “Leave it,” he says. “Mine is not either.”',
    },
  ],
  board: [['nineteen others'], [], ['Old Meng, if he would let us'], ['Sang Mei'], ['Dou Bo'], ['Master Qiu']],
  shelf: [
    { title: 'Standing', text: ['Before anything, stand. Most people have never done it. They have only not been walking.', 'Put your feet as far apart as your shoulders. Now let your knees forget that they are holding you up. If somebody pushes you and you take a step, you were not standing. If they push you and they take a step, turn the page.'] },
    { title: 'What Feet Say', text: ['Hands lie. Feet have never learned how.', 'If the weight is on the front foot and the back heel is up, they are coming. Wait for them. If the weight is on the back heel, they want you to come and are thinking about what to do then. Go at once, before they have thought of it. If both feet are flat and square, they mean to stay. Go round.', 'In the margin, in pencil: “It is always one of the three. I have checked.”'] },
    { title: 'The Breath', text: ['When you strike, breathe out. When you are struck, breathe out. When you cannot remember which it was, breathe out.', 'The in-breath looks after itself. Nobody has ever forgotten it for long.'] },
    { title: 'On Bruises', text: ['Blue is new. Green is getting better. Yellow is nearly gone, and is the best time to be proud of one.', 'Cold water on the first day, warm on the second, and on the third day stop showing it to people.', 'If it is hard in the middle, or if it is on the head, this is the wrong book. Go to a doctor.'] },
    { title: 'Holding the Staff', text: ['Hold it as you would hold a bird that you wish to keep, and that you do not wish to have to explain.', 'A tight hand is a slow hand. You will know that you have it right when somebody can pull it from you, and for some reason does not.'] },
    { title: 'The Garden', text: ['Beans along the wall. Onions where the sun comes first. Nothing by the posts, ever, however well it is doing.', 'The hedge is willow. Cut in winter, and only what is longer than you are. Every staff in the hall came out of it, and it has not noticed.', 'This book was put on the wrong shelf thirty years ago. More people have read it than any of the others.'] },
    { title: 'Being Afraid', text: ['You will be. That is not a fault in you, it is your body asking whether you have noticed.', 'Say that you have. Then ask it to bring the feet along too.', 'People who are never afraid do not live to write books, so there is no telling what theirs would have said.'] },
    { title: 'Being Strong', text: ['This is a short book. If you are strong, everybody will tell you so, and nobody will tell you anything else. Ask them.', 'The rest of the pages are empty. Somebody has pressed flowers in them.'] },
    { title: 'How to Lose', text: ['Fall on the soft parts. Let go of the staff before you land on it. Get up when you can, and not when you think you ought to.', 'Then ask them how they did it. They will be so pleased that they will tell you, and next time you will have both.'] },
    { title: 'The Night Watch', text: ['Look beside a thing, not at it. In the dark the middle of the eye is asleep.', 'If you hear a noise, it is a goose. If you hear nothing, find out what has happened to the geese.', 'Write down what you see as you saw it. Do not make it sensible. That is for somebody else to do, in the daytime.'] },
    { title: 'Five Villages', text: ['Goosewater, Reed Landing, Millrace, Paddyford, Dyke End. None of them has a wall. Three great sects have agreed to leave this plain alone, and robbers were not asked.', 'So in the year of the long rain each village sent five people with sticks to stand in one yard, and somebody was found who knew what to do with a stick. That is all this hall has ever been.'] },
    { title: 'The Last Book', text: ['You have read eleven books about how to stand, breathe, fall and grow beans.', 'Put them back in the pile the way you found them. Somebody will come who has not read the first one.'] },
  ],
  posts: [id('posts1'), id('posts2'), id('posts3'), id('posts4'), id('posts5')],
  arts: [{ task: id('form1'), art: MONK }, { task: id('form2'), art: BAMBOO }],
  story: {
    ask: 'Ask why he left the sect',
    parts: [
      { wants: [{ rank: 2 }], text: ['“Azure Cloud,” he says. “The inner path, for eleven years. I had a sword and a room with a window.”', '“They did not throw me out. People like to think so. They gave me tea, and thanked me, and asked where I would like my things sent. I had not said that I was going.”'] },
      { wants: [{ rank: 4 }], text: ['“There is a round hill below the sect, with old posts about it. Somebody stands there, day and night. When you are on the inner path it is your turn four times in a year.”', '“I asked what we were guarding. The one before me said that he had asked too. Then he showed me where the ground is dry to stand on. That was all of the handing over.”'] },
      { wants: [{ rank: 5 }], text: ['“One night there was a light above the hill. Not a star. A window. Somebody was reading. After a time they turned the lamp down, as you do when you have finished, and there was no window.”', '“I wrote it in the watch book: the hour, and how high. In the morning the page was gone. It had been cut, very neatly. They asked me what I had seen, and I told them the same again. I think that was my mistake, or theirs. I have never settled which.”'] },
      { wants: [{ rank: 6 }, { realm: 2 }], text: ['“You are strong enough to go and look,” he says. “I was too, by the end. I did not go. I came down here and asked if anybody needed a hedge cut.”', '“If you go, do not tell me what it is. But somebody was reading up there, and they had to stop. I should like to know that they found their page again.”'] },
    ],
  },
  whole: {
    realm: 2, edge: 1.3, falls: 0.3,
    asks: '“Nobody has asked me that since I came here,” says Master Qiu. He takes off his shoes and puts them side by side under the bench. Everybody who is in the yard finds a reason to stand by the wall.',
    won: 'It is very quiet. He looks at his staff, which is in two pieces, and at you. “Eleven years on the inner path,” he says, “and nineteen on this one. Thank you. I had begun to think I was only old.”',
    lost: 'You are lying on your back, and there is a good deal of sky. “That was right,” says his voice. “All of it was right. Come again when there is more of it.”',
    wrong: 'You do not see it. Mo Er tells you about it afterwards, twice, with a broom. “You looked at his hands,” she says.',
  },
  turned: {
    realm: 3, ask: 'He asks you to teach him',
    asks: '“You held back from me this morning,” says Master Qiu. “I felt it. It has been a long time since anybody had to.” He goes and gets the broom from behind the door, and stands there with it. “So,” he says. “Where shall I begin?”',
    options: [
      { id: 'sweep', label: 'With the yard', says: 'He sweeps it. He is not good at it, for somebody who has made so many others do it, and you tell him so. He laughs until he has to sit down.' },
      { id: 'stand', label: 'With standing still', says: 'He stands. After an hour you tell him that his left foot is apologising. He looks down at it for a long time. “So it is,” he says.' },
      { id: 'hill', label: 'With what he saw on the hill', says: 'You ask him how high the window was, and what kind of light. Nobody ever has. He tells you all of it, and you write it down, just as he says it. He watches the page until the ink is dry.' },
    ],
    board: 'On the lowest line, in his own hand: Master Qiu, Sweeper, taught by the name at the top.',
  },
  day: {
    name: 'the day of the five villages', rank: 2,
    asks: 'Once a year, when the runners have been sent, the five villages walk in with their benches and their best. There is no prize. There is soup, and a year of being spoken about.',
    others: [
      { from: 'Goosewater', who: 'a goose-herd with a crook and very long arms' }, { from: 'Reed Landing', who: 'two brothers, and nobody sees which of them steps into the ring' },
      { from: 'Dyke End', who: 'the woman who mends the dyke, with the pole she mends it with' }, { from: 'Paddyford', who: 'a schoolteacher, who takes off his spectacles and folds them' },
      { from: 'Millrace', who: 'the miller’s eldest, Mo Er’s sister, who has never lost to anybody but Mo Er' },
    ],
    won: [
      'You have lost to a whole plain. They are extremely kind about it. A grandmother shows you what you did, with a ladle.',
      'One of the five is yours, and you will hear about the other four until next year.', 'Two of the five. Dou Bo says that it is a fair number, in the voice he uses for soup.',
      'Three of the five. The hall may sit on the front bench.', 'Four of the five. Children follow you to the gate, walking the way you walk.',
      'All five. Nobody claps for a moment. Then the woman from Dyke End bangs her pole on the ground, and they all do, and it goes on until the geese answer.',
    ],
  },
  practices: [
    { id: 'feet', label: 'Where the feet go', does: {
      niu: 'You draw two feet in the dust, and Niu Dazhu stands in them all morning. When he steps out they are a good deal deeper.', ji: 'Ji Xiaolan walks the ring from memory, with her eyes on the sky. She steps on a pupil, and apologises to the right side.',
      cui: 'Cui An walks up to the post, and away, and up to it again. By noon there is a path, and it goes both ways.' } },
    { id: 'breath', label: 'Breathing while it hurts', does: {
      niu: 'He holds the long stance, and you count his breaths aloud. At forty he looks surprised to be still there.', ji: 'She asks how long a breath should be. You say: as long as it is. She does not write that down.',
      cui: 'You sit back to back, and breathe. A shutter bangs. You feel him stop, and then, after a moment, go on.' } },
    { id: 'posts', label: 'The posts, and harder', does: {
      niu: 'Post four comes out of the ground again. He is very happy, and so are the pupils who were tired of post four.', ji: 'You take the book out of her hand and put the staff in it. She strikes the post. “Oh,” she says. “It hits back.” She does it all day.',
      cui: 'He strikes it, and begs its pardon, and strikes it. The post says nothing. He gets a little louder than the post.' } },
    { id: 'slow', label: 'The form, very slowly', does: {
      niu: 'He does the monk’s form so slowly that he falls asleep in the bow. Nobody likes to wake him.', ji: 'She does it slowly, and stops, and goes back. “I left something out,” she says. “I always leave that out. I never saw it, because I was fast.”',
      cui: 'He does it well, slowly, behind the bath house, where nobody is. He asks you not to tell the others.' } },
    { id: 'kind', label: 'A bout with somebody kind', does: {
      niu: 'You put him against Cui An. He is so careful that it looks like dancing. For the first time you see him think about where his hands are.', ji: 'You put her against Old Meng, who does none of the things she had ready. She is hit nine times. She comes back with her hair down, and her eyes very bright.',
      cui: 'You put him against Old Meng, who falls down at a touch, and praises him, and gets up, and falls down. Cui An has both eyes open by the end.' } },
  ],
  pupils: [
    {
      id: 'niu', grown: 'Niu Dazhu carries the little ones’ staves for them, all of them at once, and has not broken anything since the summer.',
      grows: [
        { needs: 'feet', sign: 'He could knock down a wall, if it kept still. Everything he throws goes past, and then he goes past after it.', won: 'The goose-herd dances round him, and he does not move from his two footprints. In the end the goose-herd walks into his staff by himself. The whole of Goosewater stands up.', lost: 'He swings, and the swing takes him out of the ring, through a bench and into the soup. He is not hurt. The soup is.' },
        { needs: 'breath', sign: 'He stands well now. But he does all of it on one breath, and by the third blow he is plum-coloured and finished.', won: 'It goes on and on. The dyke woman is grey in the face. Niu Dazhu is breathing like a cow in a field. “Are you tired?” he asks her, and he really is asking.', lost: 'He is winning until he has to breathe, and then he does nothing else for some time.' },
        { needs: 'kind', sign: 'He has begun to win. And he has seen what his hands do when he is not thinking, and now he will not hit anybody at all.', won: 'He puts the schoolteacher down on the ground the way you put down a sleeping child, and picks up his spectacles for him. Nobody has seen that much strength used so little.', lost: 'He stands there with his staff up, and does not bring it down, and is hit eleven times. He says that it was all right. He did not want to break the man.' },
      ],
    },
    {
      id: 'ji', grown: 'Ji Xiaolan takes the beginners through the first book. She has crossed out half of it, and written better things in the margin.',
      grows: [
        { needs: 'posts', sign: 'She can tell you eleven ways to strike a post. She has not struck one since the spring.', won: 'She hits the elder brother once, or the younger. It is not a clever blow. It is just a hard one, and nobody expected it, she least of all.', lost: 'She explains to the goose-herd what he is about to do. She is right. He does it.' },
        { needs: 'kind', sign: 'She strikes well now, at whatever stands still. In a bout she waits for the other one to do what is on the page.', won: 'The miller’s eldest does something that is in no book, and Ji Xiaolan laughs out loud and does something that is in no book either.', lost: 'She had an answer ready for everything but a sneeze.' },
        { needs: 'slow', sign: 'She is quick, and brave, and she leaves things out. There is a gap after the third move, every time. She says that there is not.', won: 'The gap is not there. The schoolteacher was waiting for it. He goes through where it used to be, and sits down.', lost: 'After the third move there is a gap, and the schoolteacher, who has marked a great many papers, puts his staff in it.' },
      ],
    },
    {
      id: 'cui', grown: 'Cui An has asked for the gate on the long nights. He says that somebody ought to be there who knows what it is like in the jar.',
      grows: [
        { needs: 'kind', sign: 'He has stood in every drill, and in no bout. He says that he would only be in the way.', won: 'He keeps his eyes open. That is all he does. The goose-herd is so taken aback at being looked at that he walks onto the end of the staff.', lost: 'They call his name, and he is not there. Sang Mei finds him in the bath house, folding towels. He has folded all of them.' },
        { needs: 'breath', sign: 'He goes into the ring now. But as soon as something bangs he stops breathing, and then he stops altogether.', won: 'A bench falls over behind him. You see his shoulders go up. Then you see him breathe, and they come down, and so does the dyke woman.', lost: 'Somebody drops a lid. It was only a lid. He stands quite still, until it is over.' },
        { needs: 'feet', sign: 'He sees everything, and he breathes. But his feet still point at the gate, and so every blow is thrown while leaving.', won: 'He steps in. Not back, and not round: in. Paddyford is silent, because they remember the rice jar, and then it is not silent at all.', lost: 'He does everything right, and does it going backwards, and at the end of it he has gone out of the ring by himself.' },
      ],
    },
  ],
  rack: { item: 'willow_staff', asks: 'Twenty-five staves, cut from the hall’s own hedge, and a notch in the wood for each. One notch is newer than the others, and about your height.' },
};
