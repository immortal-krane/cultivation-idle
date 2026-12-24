// DRAFTS: who and what is at the new places of the Azure Cloud Foothills (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). What is done
// there is tasks/lands/azureFoothills.ts and the first drafts of tasks/drafts.ts. The owner has read none of these yet.
import type { Ask, Spot } from '../types';

const L = 'azureFoothills';
const PEAK = `${L}:eighthPeaksFooting`, PINE = `${L}:coldPineHollow`, KETTLE = `${L}:halfwayKettle`, KILN = `${L}:blueBowlKiln`, BONE = `${L}:witheredBoneGate`, BEES = `${L}:yusBeeCliff`;
const did = (task: string): Ask => ({ did: task });
const chose = (task: string, as: string): Ask => ({ chose: task, as });
const days = (met: string, n: number): Ask => ({ met, days: n });

export const AZURE_FOOTHILLS_SPOTS: Spot[] = [
  {
    id: PEAK,
    standing: [
      [did(`${PEAK}.stories`)],
      [did(`${PEAK}.stairs`), did(`${PEAK}.line`)],
      [did(`${PEAK}.awake`), days('tao', 5)],
      [did(`${PEAK}.inside`)],
    ],
    people: [
      {
        id: 'jiang', name: 'Jiang Tao', who: 'Guard, by day. He stands on the left.', look: 'guard', hours: [5, 21], offers: [`${PEAK}.stories`],
        lines: [
          { says: 'There is nothing here. That is what we are guarding.' },
          { says: 'So it sank. Good. I shall stand a little more lightly.', when: [chose(`${PEAK}.stories`, 'sank')] },
          { says: 'Given away! Then I should like to know who signs my wages.', when: [chose(`${PEAK}.stories`, 'given')] },
          { says: 'I have been thinking about what the cook said. I wish that you had not told me. I get dizzy when I look at the other peaks.', when: [chose(`${PEAK}.stories`, 'moved')] },
          { says: 'There was something in the sky on the night when you turned them. I was at home, asleep. I should like that written down.', when: [did(`${PEAK}.ring`)] },
        ],
        asks: [
          { id: 'what', ask: 'Ask what he is guarding', says: 'He looks at the round field, and the twelve posts, and you. “Grass,” he says.' },
          { id: 'trouble', ask: 'Ask whether anybody has ever come', says: 'A cow. We wrote her down. There were questions about it.' },
        ],
      },
      {
        id: 'ruan', name: 'Ruan Xiu', who: 'Guard, by day. He stands on the right.', look: 'guard', hours: [5, 21], offers: [`${PEAK}.line`],
        lines: [
          { says: 'He is not supposed to talk to you. I am not supposed to tell you that.' },
          { says: 'If you are going back up to the sect, the librarian has been asking whether you were coming. He has cleared the table.', when: [did(`${PEAK}.stories`)] },
          { says: 'Half a sentence. Do you know, that is more than they told us when we were hired.', when: [did(`${PEAK}.line`)] },
        ],
        asks: [
          { id: 'cook', ask: 'Ask how the three of them are', says: 'The sweeper has found a wet footprint on the hundredth stair, and is very angry with it. The cook has begun to lay one bowl too many. The librarian says that he is well. He says it before you ask.', when: [did(`${PEAK}.ring`)] },
          { id: 'before', ask: 'Ask who stood here before him', says: 'A man who went up one night to have a look. He is said to teach farmers now, in Willowmere, with sticks. They say that he is happy. We are told it as a warning.' },
        ],
      },
      {
        id: 'tao', name: 'Tao An', who: 'The night guard. He has a stove, and a great deal of time.', look: 'oldMan', hours: [21, 5], offers: [`${PEAK}.version`, `${PEAK}.ring`],
        lines: [
          { says: 'Sit down. No, not on the third one, it is not there after ten.' },
          { says: 'I tell your story to the stove when there is nobody here. It has stopped crackling in the sad part.', when: [did(`${PEAK}.stories`), days('tao', 2)] },
          { says: 'There were two sets of footprints going down this morning. I have swept yours. I did not like to touch the other.', when: [did(`${PEAK}.stairs`)] },
          { says: 'I am paid not to say what I know. I have saved that money. One day I shall have to give it all back, because nobody ever told me either.', when: [{ standing: 3 }] },
          { says: 'You have been in. Do not tell me. Only, was the kitchen warm? Yes. I thought so. I have always turned my chair that way.', when: [did(`${PEAK}.inside`)] },
        ],
        asks: [
          { id: 'better', ask: 'Tell him that his version is better', says: '“It is the same story,” he says. “I have only stood next to it for longer.”', when: [days('tao', 4)] },
        ],
      },
    ],
    things: [
      { id: 'posts', name: 'The twelve posts', use: 'Walk round them', text: [
        { says: ['Twelve posts, as tall as you are, in a ring that takes four minutes to walk. Something was cut into each of them. It has been worn off again at the height of a hand.', 'Within the ring the grass is a little shorter. Nobody cuts it.'] },
        { says: ['Three of them are awake and nine are only posts. You know which by now, and nod to them as you go past. You find that you nod to the nine as well, so as not to hurt anybody.'], when: [did(`${PEAK}.awake`)] },
      ] },
      { id: 'hum', name: 'A post with a note in it', use: 'Listen', hidden: { until: [{ sense: 90 }], hint: 'Your teeth itch.' }, text: [{ says: ['It is one note, very low, and it does not breathe. Two others answer it, somewhere round the ring.'] }], offers: [`${PEAK}.awake`] },
      { id: 'stair', name: 'The broken stairs', use: 'Look up', offers: [`${PEAK}.stairs`], text: [
        { says: ['Eleven steps of good grey stone, going up from the middle of a field. Then there is a twelfth, which is half a step. Then there is the weather.'] },
        { says: ['Eleven steps and a half. You know how many there are after that, but only at night.'], when: [did(`${PEAK}.stairs`)] },
      ], seat: 'You sit on the last half step with your feet over nothing in particular. The wind comes from the front, and yet your back is out of it, as if there were something behind you.' },
      { id: 'door', name: 'Beside the last footprint', use: 'Feel for the doorstep', hidden: { until: [did(`${PEAK}.ring`)] }, offers: [`${PEAK}.inside`], text: [
        { says: ['There is a doorstep here, worn in the middle, and no door. When the ring is turned there is a door.'] },
        { says: ['There is a doorstep, and it is worn in the middle, and on the inside a wall has your name at the bottom of it. There is no room under it for another. You were not the next. You were the last.'], when: [did(`${PEAK}.inside`)] },
      ] },
      { id: 'view', name: 'The view from the top', use: 'Hold the ring, and look', hidden: { until: [{ realm: 4 }, did(`${PEAK}.inside`)], hint: 'You could hold it for longer now, if you had been inside.' }, text: [{ says: ['You hold it, and go up, past the hall and the kitchen, as far as there is any up. There is a bench. It is a good place for a bench.', 'It is not the view from here. The lake is not there. The river goes another way. Somebody is burning leaves in a village that you have never seen, and the smoke goes straight up.', 'You stay until your nose bleeds.'] }] },
      { id: 'stove', name: 'The guard’s stove', use: 'Warm your hands', text: [
        { says: ['A small iron stove with one good leg. There is a tin on it with holes in the lid, and in the tin there are chestnuts.', 'All three guards say that it belongs to one of the others.'] },
      ] },
    ],
  },

  {
    id: PINE,
    people: [
      {
        id: 'ai', name: 'Ai Jun', who: 'A disciple on duty. His boots stand in a line, and there are only two of them.', look: 'discipleMale', serves: ['vein'], opens: 'coldPine',
        lines: [
          { says: 'Welcome to Cold Pine Hollow. There are three of us, one vein and forty-one trees. I can tell you about any of them.' },
          { says: 'Forty-two. I missed one, behind the shed. It has been a very bad week.', when: [days('ai', 3)] },
          { says: 'You followed it as far as the well? It is not on the list. I shall have to rule another line.', when: [did(`${PINE}.green`)] },
        ],
        asks: [{ id: 'attack', ask: 'Ask whether anybody attacks the place', says: 'We have a drill for it. Zhong Li rings the bell, Fei Yao runs to the gate, and I write down the time. So far we have beaten the squirrel twice.' }],
      },
      {
        id: 'zhong', name: 'Zhong Li', who: 'A disciple on duty, up on the platform.', look: 'discipleMale', hours: [6, 20],
        lines: [
          { says: 'You see right down to the bridge from up here. Yesterday a man crossed it. I am hoping for another.' },
          { says: 'You came the long way round by the big pine. I waved. You did not see. It is all right.', when: [days('zhong', 2)] },
          { says: 'I saw you get out of the pool. I did not look. I only saw that you were blue.', when: [did(`${PINE}.cold`)] },
        ],
      },
      {
        id: 'fei', name: 'Fei Yao', who: 'A disciple on duty. She will bet on most things.', look: 'discipleFemale', offers: [`${PINE}.cold`],
        lines: [
          { says: 'I bet that you were going to ask whether it is always this quiet.' },
          { says: 'To the neck. I had money on the waist. No hard feelings, but do it on somebody else’s day.', when: [did(`${PINE}.cold`)] },
          { says: 'Ai Jun has bet me that you will come back tomorrow. He never bets. So now I need you to stay away, and I have made you soup. You see how it is.', when: [days('fei', 4)] },
        ],
        asks: [{ id: 'why', ask: 'Ask what she did to be sent here', says: 'I bet the Discipline Hall that I could not be punished.' }],
      },
      {
        id: 'suhe', name: 'Tang Suhe', who: 'She sorts the jade.', look: 'townswoman', hours: [7, 18], offers: [`${PINE}.needles`, `${PINE}.tray`, `${PINE}.cuts`], serves: ['trade'], goods: ['spirit_jade', 'jade_parts'],
        lines: [
          { says: 'Hold it up. Now turn round, so that the light is behind it and not behind you. Everybody does that the first time.' },
          { says: 'You still squint. Look at it as if you did not want to buy it.', when: [did(`${PINE}.tray`)] },
          { says: 'You gave the pendant to be held by a man who cannot see it. That is what they are for. I tell people so, and they put them in drawers.', when: [{ used: `${PINE}.cuts` }] },
        ],
        asks: [
          { id: 'good', ask: 'Ask how one knows good jade', says: 'It is cold for longer than it should be. And you go on holding it after you have finished looking.' },
          { id: 'mines', ask: 'Ask about rough stones at a market', says: 'Do not. I have done this for thirty years, and I would not. There is a man at every market who has done it for a week, and he would.' },
        ],
      },
      {
        id: 'kou', name: 'Auntie Kou', who: 'The cook. She accuses nobody.', look: 'washerwoman', offers: [`${PINE}.nuts`],
        lines: [
          { says: 'Three disciples and a sorter, and every one of them has told me in private that the others eat too much.' },
          { says: 'It was me, on the day when it was me. I had made the bag. I had filled the bag. I looked at the bag.', when: [did(`${PINE}.nuts`)] },
        ],
      },
    ],
    things: [
      { id: 'pool', name: 'The cold pool', use: 'Look at the bottom', text: [
        { says: ['It is black, and quite clear, and covered in needles from the pines. A thin green line runs along the bottom and into the wall.'] },
        { says: ['Three steps go down into it. They have been worn hollow by people who stood still.', 'Your hands remember it before you do, and go into your sleeves.'], when: [did(`${PINE}.cold`)] },
      ], seat: 'It is no better than another seat, and much colder. But nobody will talk to you here. They are all watching to see whether you go in.' },
      { id: 'line', name: 'Where the green line ends', use: 'Lay a hand on the stone', hidden: { until: [{ sense: 90 }], hint: 'The green line runs into the wall, and that is the end of it.' }, offers: [`${PINE}.green`], text: [{ says: ['It is not the end of it.'] }] },
      { id: 'resin', name: 'A pine that weeps', use: 'Look at the bark', works: [{ is: 'raw', raw: 'pineResin' }], text: [{ says: ['Somebody cut a heart into it, years ago, and it has been crying resin ever since. The names have quite grown over. It may only have been the knife that it minded.'] }] },
      { id: 'bell', name: 'The bell on the platform', use: 'Read the card', text: [{ says: ['“One stroke: somebody is coming. Two strokes: they do not look friendly. Three strokes: they are inside the fence.”', 'Below that, in another hand: “Four strokes: dinner.” It is the only one that has worn the rope.'] }] },
      { id: 'path', name: 'A path of green stones', use: 'Look at the path', text: [
        { says: ['From the sorting shed to the pump the path is laid with jade. There is a crack in this one, and a stain in that, and the next has a hole on the wrong side. In the rain you would think that a dragon had been shelled there.'] },
      ] },
    ],
  },

  {
    id: KETTLE,
    standing: [
      [did(`${KETTLE}.parcel`), days('rong', 2)],
      [did(`${KETTLE}.bed`), did(`${KETTLE}.ill`)],
      [did(`${KETTLE}.kettle`)],
      [did(`${KETTLE}.cook`), days('rong', 10)],
    ],
    people: [
      {
        id: 'rong', name: 'Innkeeper Rong', who: 'It is her house. You can hear that from the road.', look: 'stallholder', serves: ['restaurant', 'bed'], offers: [`${KETTLE}.parcel`, `${KETTLE}.bed`, `${KETTLE}.ill`, `${KETTLE}.cook`],
        lines: [
          { says: 'Boots off, sit there, it is noodles. If you wanted something else, you should have been here yesterday, when it was also noodles.' },
          { says: 'Your bowl is on the second shelf. I have not washed it specially. I have only not given it to anybody.', when: [{ standing: 1 }] },
          { says: 'The bride of that hat came by, the brothers I mean, and asked whether you were on tonight. I said that it was not a theatre.', when: [chose(`${KETTLE}.ill`, 'brothers')] },
          { says: 'The tax clerk has been. He has put us down as a stable. It is half the tax. I do not know what you did to that man.', when: [chose(`${KETTLE}.ill`, 'clerk')] },
          { says: 'That goat was here again. It went up to the room under the stairs and lay down across the door. They tell me that it is your room.', when: [chose(`${KETTLE}.ill`, 'you')] },
          { says: 'I have bought a new kettle. It does not leak. I cannot get used to it. I stand there waiting for the hiss.', when: [did(`${KETTLE}.kettle`)] },
          { says: 'What are you sitting there for? You know where the pot is. Pour me one too, while you are up.', when: [{ standing: 4 }] },
        ],
        asks: [
          { id: 'rice', ask: 'Ask for the secret of road rice', says: 'You put your hand on the lid. The rest of it is only cooking.', when: [did(`${KETTLE}.cook`)] },
          { id: 'sons', ask: 'Ask how many sons she has', says: '“Two,” she says. She wipes the counter. “Three.” She wipes it again, in the same place.' },
        ],
      },
      {
        id: 'second', name: 'Second Rong', who: 'Her second son. He does the stoves, the stable and the apologies.', look: 'youthMale', serves: ['market', 'board'], offers: [`${KETTLE}.jar`, `${KETTLE}.letter`],
        lines: [
          { says: 'She did not mean you. She means everybody, and you were in the way of it.' },
          { says: 'I went under the arches to look. He is thinner. He asked if she was still angry, and I said yes, and he was so relieved that he gave me tea for nothing. It was mostly on the table.', when: [did(`${KETTLE}.kettle`), days('second', 3)] },
        ],
        asks: [{ id: 'board', ask: 'Ask about the board', says: 'Three pieces of road work in a week, never more. She says that a person who carries four things has not looked at any of them.' }],
      },
      {
        id: 'third', name: 'Third Rong', who: 'Her youngest. He counts things.', look: 'youthMale', hours: [6, 21], offers: [`${KETTLE}.nails`],
        lines: [
          { says: 'Fourteen rooms, nine tents, thirty-one stairs, and you are the sixth today with that hat.' },
          { says: 'I knew about the hole. I counted three hundred. It was after I had counted that I saw the hole. I have not slept.', when: [did(`${KETTLE}.nails`)] },
          { says: 'We sleep nineteen in fourteen rooms, if you do it. I have worked it out. Could you be here at new year?', when: [did(`${KETTLE}.ill`), did(`${KETTLE}.nails`)] },
        ],
      },
      {
        id: 'gui', name: 'Porter Gui', who: 'He has been about to leave since the morning.', look: 'porter', hours: [6, 23], offers: [`${KETTLE}.kettle`],
        lines: [
          { says: 'I am only resting my feet. They have been resting since the last market, so there must have been something in it.' },
          { says: 'That was you snoring. We took a vote.', when: [did(`${KETTLE}.bed`)] },
          { says: 'She laughed, did you hear it? In the pantry, with the door shut. The whole yard stood still. I have been coming here for twenty years, and I thought that something had fallen.', when: [did(`${KETTLE}.kettle`)] },
        ],
        asks: [
          { id: 'news', ask: 'Ask for news of the road', says: 'The sect’s ninth peak wants beans. At the bee cliff the boy still has not come out. In Willowmere a man is walking geese at night, and you should not ask whose.' },
          { id: 'south', ask: 'Ask what lies further on', says: 'Dust. And after the dust they tell me that there is a market so honest that it is held in the dark.' },
        ],
      },
      {
        id: 'jade', name: 'A man with cut jade', who: 'A trader. He is in the third tent, on some days.', look: 'merchant', hours: [8, 19], comes: { oneIn: 4 }, serves: ['trade'], goods: ['spirit_jade', 'jade_parts', 'spirit_grass_extract'],
        lines: [
          { says: 'From the hollow, every piece. She will not sell me the ones on the path. I have asked. I offered her money for the path.' },
          { says: 'I have been back to look at that path. She was sitting beside it.', when: [days('jade', 2)] },
        ],
      },
      {
        id: 'humming', name: 'A woman with a humming box', who: 'She is in the seventh tent, and the sixth and the eighth are empty.', look: 'townswoman', hours: [8, 19], comes: { oneIn: 6 },
        lines: [
          { says: 'It is a queen, with forty of her ladies. She is not for sale today. She has not made up her mind about the hills.' },
          { says: 'She remembers you. One of the ladies went round your head twice, and that is what it means. It also means sweat.', when: [days('humming', 2)] },
        ],
      },
      {
        id: 'book', name: 'A man with one book', who: 'He is in the ninth tent, and there is nothing else in it.', look: 'scholar', hours: [10, 24], comes: { oneIn: 9 },
        lines: [
          { says: 'It has no cover. So I do not know what it is called, and I cannot very well sell it until I do. You may read a page, and tell me what you think.' },
          { says: 'You read the page about the bridge last time. Somebody else read the one about the soup. I am beginning to think that it is a cookery book in which something happens.', when: [days('book', 2)] },
        ],
        asks: [{ id: 'page', ask: 'Read a page of it', says: '“…and she put down the oar and said that in that case they had better both be wrong, because the soup was getting cold.” He watches your face. “Well?” he says.' }],
      },
      {
        id: 'guest', name: 'The guest by the window', who: 'He has not ordered anything.', look: 'scholar', hours: [18, 6], seen: [{ realm: 3 }], offers: [`${KETTLE}.table`],
        lines: [
          { says: 'I do not eat, and I do not drink, and I sleep, I believe, once in ten years or so. I pay for a room. It is very pleasant to have somewhere to be going up to.' },
          { says: 'You listen to them well. I have stopped. I noticed that I was only checking.', when: [did(`${KETTLE}.table`)] },
          { says: 'You do not need to sleep either now. I have been watching you go upstairs. Tell me, if you do not mind: why do you still take a room?', when: [{ realm: 4 }] },
        ],
        asks: [
          { id: 'coin', ask: 'Ask about the coin he pays with', says: 'It is always the same one. She finds it on the windowsill again in the morning, and says nothing, and takes it. I think that we both like the sound it makes.' },
          { id: 'bed', ask: 'Tell him that it is for the noodles', says: '“Noodles,” he says. He considers this until the lamps are lit. Then he lifts a hand, and orders some, and sits and looks at the steam.', when: [{ realm: 4 }] },
        ],
      },
    ],
    things: [
      { id: 'table', name: 'The long table', use: 'Find a place', offers: [`${KETTLE}.table`], text: [{ says: ['It is eleven steps long and was cut from one tree. There are initials in it from every land there is, and a chequer board, and a burn in the shape of a kettle.'] }] },
      { id: 'tents', name: 'The nine tents', use: 'Walk round the ring', offers: [`${KETTLE}.tents`], serves: ['merchant'], text: [
        { says: ['Cloth, pans, salt, pans, buttons, a dentist, salt. It is not the same nine as last week, but it is the same salt.', 'Now and then there is one that is worth the walk. You cannot tell from outside. None of the others can, either.'] },
      ] },
      { id: 'stove', name: 'The stoves in the yard', use: 'See what is on them', text: [
        { says: ['Two clay stoves that belong to whoever gets there first. On one of them something is being kept warm for a man who left in a temper.'] },
        { says: ['There is a chalk line on the wall over the left stove, and your name above it. The porters respect it. They have moved the man who left in a temper to the right.'], when: [did(`${KETTLE}.cook`)] },
      ] },
      { id: 'guestBook', name: 'The guest book', use: 'Turn the pages', text: [
        { says: ['“Good bed.” “Warm.” “The bed was good but short.” “Tang Suhe, jade, one night.” “Too many opinions from the kitchen.” Under that, in ink that has gone through the paper: “WHOSE KITCHEN.”', 'Four years ago one page has been torn out. She has written the date on the next, and then nothing for eleven days.'] },
        { says: ['The torn page is back. It has been pasted in with rice, a little crooked. “I have gone to see if it is any better elsewhere. I have taken the kettle.”', 'Beneath, quite new, in the same hand as the kitchen: “And?”'], when: [did(`${KETTLE}.kettle`)] },
      ] },
      { id: 'backRoom', name: 'The room at the back', use: 'Shut the door', text: [{ says: ['It has a mat, a window as big as a book, and a door that shuts. She keeps it for people who have stopped answering.'] }], seat: 'Through the wall you hear bowls, a mule, and somebody losing at cards. None of it wants anything from you.' },
    ],
    changed: [{ id: 'newKettle', when: [did(`${KETTLE}.kettle`)] }],
  },

  {
    id: KILN,
    people: [
      {
        id: 'sun', name: 'Sun Meizhen', who: 'The potter.', look: 'townswoman', offers: [`${KILN}.bowl`, `${KILN}.shelf`, `${KILN}.cups`, `${KILN}.teahouse`, `${KILN}.apprentice`],
        works: [{ is: 'craft', craft: 'clay', teaches: true, when: [did(`${KILN}.bowl`)], says: 'Three different things, and I shall call you something better than “you there”. Thirty of the same, and I shall call you a factory.' }],
        lines: [
          { says: 'Mind that one. And that one. You had better stand on the path.' },
          { says: 'It has a crack from top to bottom, and I see that you brought it back to show it the kiln. People do. I pretend to be raking.', when: [chose(`${KILN}.bowl`, 'now')] },
          { says: 'He asks me whether you still have the one with the thumb. I say that I expect so. It is his thumb, you know.', when: [chose(`${KILN}.bowl`, 'noon')] },
          { says: 'I have tried for that blue again, eleven times. What did you do? No, you told me. You waited. I hate it.', when: [chose(`${KILN}.bowl`, 'hand')] },
          { says: 'He tells everybody that he has seen the blue now. He says it in front of customers. I have stopped correcting him.', when: [did(`${KILN}.shelf`)] },
          { says: 'One lump, one jar, and it hums in tune with nothing I own. I am a plain potter. Would you kindly keep it in your own house?', when: [did(`${KILN}.hum`)] },
        ],
        asks: [
          { id: 'mark', ask: 'Ask about the mark on your pots', says: 'I press it in while they are wet. A small foot. You stood in the first batch.', when: [{ craft: 'clay', rank: 1 }] },
          { id: 'clay', ask: 'Ask where the clay comes from', says: 'From Willowmere, the blue pits. There is clay here, but it is brown, and it knows it.' },
        ],
      },
      {
        id: 'guang', name: 'Sun Guang', who: 'Her husband. He glazes.', look: 'townsman', offers: [`${KILN}.glaze`],
        lines: [
          { says: 'You have come from the east and you did not stop at the Kettle. You are hungry, and there is a stone in your left boot. Good morning.' },
          { says: 'It is you. You put your feet down as if somebody were asleep.', when: [days('guang', 2)] },
          { says: 'I still think about the pendant. It had a breath in it. I have been looking for one in our bowls, and she says that they are not supposed to have any.', when: [{ used: `${PINE}.cuts` }] },
          { says: 'He walked past the kiln today, the boy. He thought that nobody was looking, and he was right.', when: [did(`${KILN}.apprentice`)] },
        ],
        asks: [{ id: 'hear', ask: 'Ask how he can hear two bowls touch', says: 'You would hear it if somebody touched your wife.' }],
      },
      {
        id: 'lai', name: 'Lai Xi', who: 'The apprentice. He is said to be lazy.', look: 'youthMale', hours: [5, 24],
        lines: [
          { says: 'I have done the wood. And the clay. And the other wood. Is there anything else that is over there?' },
          { says: 'I moved the stool. It is four. It was three the other night, but there was a wind.', when: [did(`${KILN}.apprentice`)] },
          { says: 'Do you know that it goes blue, in the middle, just before morning? Nobody told me. I suppose they thought that I had seen it.', when: [did(`${KILN}.apprentice`), days('lai', 4)] },
        ],
      },
    ],
    things: [
      { id: 'kiln', name: 'The climbing kiln', use: 'Look along it', works: [{ is: 'leave', kind: 'kiln', as: 'chamber', when: [{ craft: 'clay', rank: 1 }], label: 'Go to your own chamber' }], text: [
        { says: ['It goes up the hill for thirty metres like something asleep, with a door for every bowl of rice it is going to cost. The top is always the hottest. The pots at the top are always the odd ones.'] },
        { says: ['The fifth chamber from the bottom is yours. She has chalked a foot on the door.'], when: [{ craft: 'clay', rank: 1 }] },
      ], seat: 'The wall is warm all night, and the whole hill ticks as it cools. You have the feeling of leaning on a large and patient animal.' },
      { id: 'jars', name: 'The glaze jars', use: 'Lift a lid', text: [{ says: ['Grey, grey, grey and grey. “They are all different,” says Sun Guang from the far side of the yard. “You have opened the salt.”'] }] },
      { id: 'spoiled', name: 'The shelf at the back', use: 'Look, and keep your hands behind you', hidden: { until: [did(`${KILN}.bowl`)], hint: 'There is a curtain at the back of the shop, and the potter is standing in front of it.' }, offers: [`${KILN}.hum`], text: [
        { says: ['A lid that fits nothing. A vase which leans over as though it were listening. A blue shard that stops singing as you come up to it.'] },
        { says: ['Between the two spouts and the handle on the inside there is something new: a small lump, burnt black, with a label in the potter’s hand. “First stick. L. X.”'], when: [did(`${KILN}.apprentice`)] },
      ] },
      { id: 'cart', name: 'A cart of pots in straw', use: 'Look under the straw', text: [{ says: ['Twelve bowls for the teahouse in Cloudrest. Somebody has put a dead beetle into one of them, for company, or else it came by itself.'] }] },
    ],
  },

  {
    id: BONE,
    people: [
      {
        id: 'luKe', name: 'Lu Ke', who: 'He keeps the list. He has strong feelings about the list.', look: 'discipleMale', serves: ['realm'], opens: 'witheredBone', offers: [`${BONE}.counts`, `${BONE}.list`],
        lines: [
          { says: 'Name, sect, next of kin, and in case of a tie, which of your boots you would like to be sent home.' },
          { says: 'Eleven, and eleven. Every evening now. I have begun to enjoy it. I look for him behind the rib first, in case.', when: [did(`${BONE}.counts`)] },
          { says: 'You kept it very neatly. You also wrote that the third one was ‘brave’. There is no column for that. I have ruled one.', when: [did(`${BONE}.list`)] },
        ],
        asks: [
          { id: 'inside', ask: 'Ask what is waiting inside', says: 'Bones. Some of them get up. The stone keeps count of what has been met, and by how many, and I read it every morning. It is the only book that I know of that is written by people running.' },
          { id: 'strong', ask: 'Ask why it turns strong people away', says: 'It does not say. I think of it as a small house with low doors.' },
        ],
      },
      {
        id: 'fang', name: 'Fang Ren', who: 'He keeps the same list, in another order.', look: 'discipleMale', offers: [`${BONE}.rib`],
        lines: [
          { says: 'His is by the hour. Mine is by the alphabet of regret. No, I am joking. It is by height.' },
          { says: 'You have been lying on your back under there. There is chalk on you. We need not discuss it.', when: [did(`${BONE}.rib`)] },
          { says: 'Somebody asked me yesterday whether it is all right to be frightened. I said, look on the rib, right down at the bottom. She was gone for quite a while.', when: [chose(`${BONE}.rib`, 'beside')] },
        ],
      },
      {
        id: 'que', name: 'Mrs Que', who: 'She sells what you have forgotten.', look: 'stallholder', serves: ['trade'], goods: ['minor_healing_pill', 'calm_qi_pill', 'escape_talisman', 'hemp_robe', 'iron_rod'],
        lines: [
          { says: 'Pills. You have forgotten pills. Everybody has. They remember a poem, and they forget pills.' },
          { says: 'I have sold a rope! One, in nineteen years. I am going to order two.', when: [did(`${BONE}.counts`)] },
          { says: 'What have you forgotten this time? You have the face. It is the left hand, dear. You are holding your list in it.', when: [days('que', 3)] },
        ],
        asks: [{ id: 'rope', ask: 'Ask what the rope is for', says: 'To feel better. It is a very good rope. You tie one end to something out here.' }],
      },
      {
        id: 'pupil', name: 'A pupil from Willow Staff Hall', who: 'He has a staff, and flour on his sleeves.', look: 'youthMale', hours: [6, 18], comes: { oneIn: 2 }, offers: [`${BONE}.advice`],
        lines: [
          { says: 'The master says to breathe out when it hurts. He did not say what to do when it has stopped hurting and you are still in there.' },
          { says: 'You are the one who swept the yard! They still talk about it. No, not about you. About the leaf.', when: [{ did: 'willowmere:willowStaffHall.patience' }] },
          { says: 'I went in. I came out. In between I hit a great many things, and one of them was the wall. I am going to have my name put on the bone.', when: [days('pupil', 3)] },
        ],
      },
      {
        id: 'quiet', name: 'A girl on the bench', who: 'She is waiting for it to open.', look: 'youthFemale', hours: [6, 18], comes: { oneIn: 3 },
        lines: [
          { says: 'My mother thinks that I am at my aunt’s. My aunt thinks that I am at home. So nobody will worry until they meet.' },
          { says: 'They compared letters. I have to be home by dark now. It turns out that you can do three floors by dark.', when: [days('quiet', 2)] },
        ],
      },
    ],
    things: [
      { id: 'seal', name: 'The seal stone', use: 'Read the seal', serves: ['realm'], opens: 'witheredBone', text: [
        { says: ['The stone is blank. If you stand in front of it for long enough, it is blank in lines, like a page. Then you can read it: who may go in, and when, and that it is sorry about the smell.'] },
        { says: ['You read it easily now, and it reads you. The lines part a little, as people do in a doorway for somebody much too large.'], when: [{ realm: 2 }] },
      ] },
      { id: 'greatRib', name: 'The great rib', use: 'Look at the names', offers: [`${BONE}.advice`], text: [
        { says: ['Twelve metres of bone, and names on it as high as somebody can reach from a ladder. There is not one that says that it was easy. Three say that it was “all right”.'] },
        { says: ['Yours is near the ground. The cut has been traced so often by small fingers that it is already smoother than those above.'], when: [chose(`${BONE}.rib`, 'low')] },
        { says: ['Yours is beside the smallest. There is a third under them now, smaller than either: “me too”.'], when: [chose(`${BONE}.rib`, 'beside')] },
        { says: ['Yours is at the top. Somebody has leant a longer ladder against the rib. It was only a matter of time.'], when: [chose(`${BONE}.rib`, 'high')] },
      ] },
      { id: 'bench', name: 'The bench', use: 'Wait with the others', text: [{ says: ['It is a plank on two jaws. The middle is worn, and so are both ends. Nobody has ever sat between.'] }], seat: 'You breathe in, and out. Along the bench the others begin to do it too, though nobody has said anything.' },
    ],
  },

  {
    id: BEES,
    people: [
      {
        id: 'yu', name: 'Old Yu', who: 'He keeps bees, and has done so for forty years.', look: 'oldMan', offers: [`${BEES}.smoke`, `${BEES}.swarm`, `${BEES}.press`, `${BEES}.colonies`],
        works: [{ is: 'craft', craft: 'bees', teaches: true, when: [did(`${BEES}.swarm`)], says: 'I shall tell you everything I know. It will take until about noon.' }],
        lines: [
          { says: 'Stand still. No, they have not finished with you. There. You are a sort of tree. That is good, they like trees.' },
          { says: 'They have told each other about you. I do not know what they said, but nobody has gone to look at your ears.', when: [did(`${BEES}.smoke`), days('yu', 2)] },
          { says: 'The one by the pear tree is yours. I have put your name on it, on the inside, where they can read it.', when: [did(`${BEES}.swarm`)] },
          { says: 'I have lived here for forty years with my back to that shed. It is a good likeness. I never knew that I stand like my father.', when: [chose(`${BEES}.drawings`, 'back')] },
          { says: 'The boy came out, the day before yesterday. He walked up to the old hive, with the moss, and told her that she was tired. I could have told him that. I had never told her.', when: [did(`${BEES}.drawings`), days('yu', 5)] },
        ],
        asks: [
          { id: 'sting', ask: 'Ask how often he has been stung', says: 'Once. The first time. After that it was only bees.' },
          { id: 'flowers', ask: 'Ask which flowers are best', says: 'Pale honey from the grass, for the kitchen. Clear from the lotus, that is the one for cuts. Dark from under the pines, and if you have a horse, do not let it see the jar.' },
          { id: 'hermit', ask: 'Ask who buys the wax', says: 'The Kettle. Red Dust. And a hermit on the south side, who pays me in mushrooms. I have never eaten one. I have never told him, either.' },
        ],
      },
      {
        id: 'xiaoman', name: 'Yu Xiaoman', who: 'His grandson. He is in the shed.', look: 'youthMale', offers: [`${BEES}.drawings`],
        lines: [
          { says: 'Is the door shut? Is it shut at the bottom?' },
          { says: 'Did you hold it by the edges? It takes me two days for one, and she never holds still, and I have to do it through the hole.', when: [did(`${BEES}.drawings`)] },
          { says: 'I went as far as the pump. There was one on the handle. I waited until she had finished. She did not seem to think that it was odd.', when: [did(`${BEES}.drawings`), days('xiaoman', 4)] },
          { says: 'You have seen the night ones? What do their wings do? No, do not say it. Show me with your hands.', when: [did(`${BEES}.night`)] },
        ],
      },
      {
        id: 'honeyPorter', name: 'A porter with empty jars', who: 'He is from the Kettle, and does not come any nearer than this.', look: 'porter', hours: [9, 16], comes: { oneIn: 3 },
        lines: [
          { says: 'I put them down here, by the big stone, and he puts them down here full. In eleven years we have never shaken hands. I think of him as a friend.' },
          { says: 'You go right up to them? With your face?', when: [did(`${BEES}.smoke`)] },
        ],
      },
    ],
    things: [
      { id: 'hives', name: 'Sixty hives on a bank', use: 'Listen to them', text: [
        { says: ['Sixty hives in four rows, facing the morning. Each has its own note, and together they make something that you would call silence if it stopped.'] },
        { says: ['Sixty hives, and now a bee as large as a hand, on paper, nailed up beneath the eave of the first. Real ones have come to look at her. They walk round the edge and do not step on the ink.'], when: [did(`${BEES}.drawings`)] },
      ], seat: 'In the afternoon the whole bank hums, and the wind comes up over the edge of the cliff and goes through it like a hand through long hair.' },
      { id: 'ownHive', name: 'The hive by the pear tree', use: 'Look in from the side', hidden: { until: [{ craft: 'bees', rank: 1 }], hint: 'An empty hive stands under the pear tree. Old Yu says that it is waiting for somebody.' }, works: [
        { is: 'leave', kind: 'hive', as: 'pearTree' },
        { is: 'leave', kind: 'hive', as: 'secondHive', when: [{ craft: 'bees', rank: 4 }], label: 'See to your second hive' },
      ], text: [{ says: ['They come out, turn once in the air to remember the door, and go. You catch yourself doing the same.'] }] },
      { id: 'press', name: 'The honey press', use: 'Look at the bench', text: [{ says: ['A press, a pan, a cloth, a row of jars. On the wall above hangs a tally of stings, begun in good handwriting and given up in its second week.'] }], works: [{ is: 'craft', craft: 'bees', when: [{ craft: 'bees', rank: 1 }], label: 'Work with honey and wax' }] },
      { id: 'dark', name: 'A sound that is still up', use: 'Follow it a little way', hidden: { until: [{ sense: 135 }, did(`${BEES}.colonies`)] }, offers: [`${BEES}.night`], text: [{ says: ['At night the sixty hives are quiet, all but for breathing. This is something else, higher up in the rock, and it is wide awake.'] }] },
    ],
    changed: [{ id: 'beeDrawing', when: [did(`${BEES}.drawings`)] }],
  },
];
