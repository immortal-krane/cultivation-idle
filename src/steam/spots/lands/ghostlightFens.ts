// DRAFTS: who and what is at the new places of the Ghostlight Fens (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). What is done there
// is tasks/lands/ghostlightFens.ts. The owner said yes to them on 25 December 2026, and what ships is written from here.
import type { Ask, Spot } from '../types';

const L = 'ghostlightFens';
const did = (task: string): Ask => ({ did: `${L}:${task}` });
const chose = (task: string, as: string): Ask => ({ chose: `${L}:${task}`, as });
const days = (met: string, n: number): Ask => ({ met, days: n });

export const GHOSTLIGHT_FENS_SPOTS: Spot[] = [
  {
    id: `${L}:hallOfLevelWater`,
    people: [
      {
        id: 'heng', name: 'Sister Heng', who: 'She keeps the rule here. The others left; she had already died.', look: 'oldWoman', offers: [`${L}:hallOfLevelWater.sluices`, `${L}:hallOfLevelWater.bowl`],
        lines: [
          { says: 'Mind the step. When I took my vows it was the fourth from the top.' },
          { says: 'You again. I have swept since you were here. You will have to take my word for it.', when: [days('heng', 2)] },
          { says: 'I saw the lowest floor. I had forgotten that it was blue.', when: [did('hallOfLevelWater.sluices')] },
          { says: 'They still write the names, then? All twelve of us could write. I hope that nobody has written mine. It would be so hard to explain.', when: [did('conventOfWrittenNames.page')] },
        ],
        asks: [
          { id: 'rule', ask: 'Ask her what the rule was', says: '“Sweep, and do not look at the wall where the marks are.” There were eleven more rules. They were mostly about onions.' },
          { id: 'why', ask: 'Ask why they stayed so long', says: 'It was only ever one hand. Nobody moves house for one hand.' },
          { id: 'garden', ask: 'Ask about the garden', says: 'It lies south of here, under the water, where there are no lights. Something moved in. It was so shy that we did not like to say anything.' },
          { id: 'white', ask: 'Ask whether she minds about the white', says: 'I owe Sister Bao an onion. We had bet an onion. She is not here to be paid, so I have planted it for her by the step. It has come up, and now I have to sweep round it.', when: [{ used: `${L}:unlitQuarter.flower` }, { chose: `${L}:unlitQuarter.flower`, as: 'spark' }] },
        ],
      },
    ],
    things: [
      { id: 'marks', name: 'The gate pillar', use: 'Read the marks', text: [{ says: ['Somebody has cut a line in the pillar for every year, one hand’s width above the last, with a name beside it: whose turn it was to look.', 'The lines go down into the water. You can feel them with your fingers for as far as your arm will reach.', 'The topmost has no name. It says: “All out. Left the lamp for Heng.”'] }] },
      { id: 'book', name: 'The swollen book', use: 'Look at the book', text: [{ says: ['It lies open on a drying rack, with a bowl of rice husks under it, for the damp.'] }, { says: ['It is almost its own size again. Somebody has put a flat stone on it, to remind it.'], when: [did('hallOfLevelWater.leaves')] }], offers: [`${L}:hallOfLevelWater.leaves`] },
      { id: 'shelf', name: 'The shelf that stayed dry', use: 'Read along the shelf', text: [{ says: ['Most of the ink has gone for a swim and come back somewhere else on the page. What can still be read:', '“The third month. The kitchen has begun to lean. Sister Bao says that it was always so, and that we are the ones who lean.”', '“The ninth month. The frogs have moved into the drill court. They are better at it.”'] }] },
      { id: 'seat', name: 'A mat under the bell', use: 'Sit down', text: [{ says: ['The mat is dry. It is the only thing here that has never been told about the water.'] }], seat: 'Through the floor you can feel the fen going by. Now and then it moves the bell, and the bell very nearly rings.' },
    ],
  },
  {
    id: `${L}:marketOfTheSnuffedLamp`,
    people: [
      {
        id: 'shao', name: 'Shao Banye', who: 'She has the toll post, and a list from Lampwick.', look: 'townswoman', hours: [21, 5], offers: [`${L}:marketOfTheSnuffedLamp.uncle`],
        lines: [
          { says: 'Lamp off. Thank you. Now we can see each other.' },
          { says: 'You found it twice. Most people find it once and then talk about it.', when: [days('shao', 2)] },
          { says: 'He got home. He has told his wife that he was at Eelward. She has asked at Eelward.', when: [did('marketOfTheSnuffedLamp.uncle')] },
          { says: 'We keep yours on a cushion, on the first punt. It is not for sale. Some of us had never had anything in our hands that was perfectly all right.', when: [{ used: `${L}:candleCellar.deal` }, { chose: `${L}:candleCellar.deal`, as: 'report' }] },
        ],
        asks: [
          { id: 'lampwick', ask: 'Ask what Lampwick thinks of it', says: 'They shut their windows on our nights, so as not to know which nights those are. It is a good arrangement. They used to send the priest.' },
          { id: 'shadow', ask: 'Ask about those with no shadow', says: 'They pay their pitch on time and never haggle over the place. I wish that I could say it of the others.' },
        ],
      },
      {
        id: 'pei', name: 'Pei Sanliang', who: 'He has the scale.', look: 'merchant', hours: [21, 5], offers: [`${L}:marketOfTheSnuffedLamp.memory`],
        lines: [
          { says: 'Stones on the left. The other thing on the right. Do not lean on it, please, it is very exact.' },
          { says: 'I still think of the loose step. I had one like it. Now I am not sure that it was mine.', when: [chose('marketOfTheSnuffedLamp.memory', 'home')] },
          { says: 'Five words. I have told nobody. I have only told them how much it weighed.', when: [chose('marketOfTheSnuffedLamp.memory', 'lie')] },
          { says: 'She is still laughing. We have had to give her a punt of her own.', when: [chose('marketOfTheSnuffedLamp.memory', 'joke')] },
        ],
      },
      {
        id: 'lei', name: 'Lei Wuying', who: 'He sells what was found in the water. He casts no shadow.', look: 'townsman', hours: [21, 5], serves: ['market'],
        lines: [
          { says: 'Everything on this punt is a bargain. The owners were in no position to argue.' },
          { says: 'Back for the spoon? It has gone. A man said that he recognised it. They always say that, and I always believe them.', when: [days('lei', 2)] },
        ],
        asks: [{ id: 'dead', ask: 'Ask how long he has been dead', says: 'Is that how you ask people things, where you come from? Eighty years. I had only leaned over to look at a fish.' }],
      },
      {
        id: 'dealer', name: 'A dealer in a wet hat', who: 'He buys as well. He is only here some nights.', look: 'merchant', hours: [21, 5], comes: { oneIn: 3 }, serves: ['merchant'],
        lines: [
          { says: 'I have the stones on me, if you have the thing on you.' },
          { says: 'It is you. I dreamed that you had something to sell, and I was cross when I woke up.', when: [days('dealer', 2)] },
        ],
      },
    ],
    things: [
      { id: 'hook', name: 'A post with an empty hook', use: 'Look at the post', text: [{ says: ['The post is worn on one side, where people have waited with a hand on it. There is lamp black all round the hook and not one drop of oil on the ground.'] }], offers: [`${L}:marketOfTheSnuffedLamp.dark`] },
      { id: 'letters', name: 'A crate of letters never sent', use: 'Look through them', hidden: { until: [did('marketOfTheSnuffedLamp.dark')] }, text: [{ says: ['They are sold by weight. You may read three.', '“Dear Brother, you were right about the roof. I shall tell you so when I see you.”', '“To the owner of the grey horse. It was me.”', '“Mother, I am well, it is warm here.” That one has been written out eleven times, and each time the handwriting is a little better.'] }] },
    ],
  },
  {
    id: `${L}:whitepan`,
    people: [
      {
        id: 'wen', name: 'Wen Laosan', who: 'A digger. Big Wen was his father.', look: 'farmer', offers: [`${L}:whitepan.pits`],
        lines: [
          { says: 'You are on clay. Everybody thinks that it is ground.' },
          { says: 'They have asked me where your pit is, twice, from the barge. I said: mind the edge.', when: [did('whitepan.pits')] },
          { says: 'Yours is digging very well. It has the whitest seam of the four. You have an eye, or an ankle.', when: [did('whitepan.pits'), days('wen', 3)] },
        ],
      },
      {
        id: 'kong', name: 'Kong Shuyi', who: 'She teaches the potters’ school.', look: 'townswoman', offers: [`${L}:whitepan.wheel`],
        lines: [
          { says: 'Wipe your hands. No, not on that, that is a pupil’s homework.' },
          { says: 'I show my nine your first lump. It encourages them.', when: [days('kong', 2)] },
          { says: 'I kept the note from Lampwick. They have ordered four more like yours, and nobody here can do it.', when: [chose('whitepan.wheel', 'lamps')] },
          { says: 'It leans the way that you do. I noticed it when you came through the gate.', when: [chose('whitepan.wheel', 'front')] },
          { says: 'Give yours tea, and nothing else. It is taking everything in, at that age.', when: [chose('whitepan.wheel', 'back')] },
        ],
        asks: [{ id: 'shade', ask: 'Ask who else makes bowls like these', says: 'In Mirage Sands they have a red clay and a very high opinion of it. We sell to the people that they are rude to.' }],
      },
      {
        id: 'jiao', name: 'Old Jiao', who: 'He tries every bowl for Lampwick, by ear.', look: 'oldMan', offers: [`${L}:whitepan.fault`],
        lines: [
          { says: 'Speak up. Not you. The bowl.' },
          { says: 'In all my years only one got past me. A man rowed home by it. He did get home. He told me so for two hours.', when: [days('jiao', 2)] },
          { says: 'With you here I can hear the seventh kind of wrong again. I had thought that they had stopped making it.', when: [did('whitepan.fault'), days('jiao', 4)] },
          { says: 'I have put my stool on a slant, two fingers under the left leg. You would not believe how many of them were only leaning.', when: [{ used: `${L}:whitepan.wheel` }, { chose: `${L}:whitepan.wheel`, as: 'front' }] },
        ],
      },
      {
        id: 'xue', name: 'Aunt Xue', who: 'She has the inn.', look: 'stallholder', serves: ['bed'],
        lines: [
          { says: 'There is a bed, there is soup, and there is a boot scraper. We begin with the boot scraper.' },
          { says: 'Your sheets were white when you came and they are white now. In this village it proves nothing.', when: [days('xue', 2)] },
          { says: 'I heard the splash from the kitchen. I put your trousers on the stove before anybody came to ask.', when: [did('whitepan.pits')] },
        ],
      },
      {
        id: 'hou', name: 'Hou Dachuan', who: 'He takes the bowls to Lampwick by barge.', look: 'porter', hours: [6, 19],
        lines: [
          { says: 'Three hundred bowls in straw. If you hear me singing, it is to cover the sound of one of them.' },
          { says: 'Peat from the old man’s farm on the way in, bowls on the way out. The peat never thanks me either.', when: [days('hou', 2)] },
          { says: 'You know the old man? Tell him that his last load had a buckle in it. We fired it by mistake. It has gone a lovely green.', when: [did('grandfatherPeatsFarm.kept')] },
        ],
      },
      {
        id: 'doudou', name: 'Wen Doudou', who: 'She has fallen into none of them. She is seven.', look: 'childGirl',
        lines: [
          { says: 'Are you going to look at the pits? Can I tell the others first?' },
          { says: 'I bet on the third one. I lost a frog on you.', when: [did('whitepan.pits')] },
        ],
      },
    ],
    things: [
      { id: 'board', name: 'The board by the pits', use: 'Read the board', text: [{ says: ['BIG WEN. LITTLE WEN. THE MAGISTRATE.', 'Below them a fourth board has been planed and painted, and is waiting.'] }, { says: ['BIG WEN. LITTLE WEN. THE MAGISTRATE. And on the fourth, in seven different children’s hands, your name.'], when: [did('whitepan.pits')] }] },
      { id: 'kiln', name: 'The long kiln', use: 'Look inside', text: [{ says: ['It goes up the slope like a caterpillar, with a small door for every segment. It is cold today. A cat has had kittens in the fourth chamber, and the firing has been put back a week.'] }] },
      { id: 'shrine', name: 'A shrine to the clay', use: 'Look at the shrine', text: [{ says: ['There is no statue in it, only a lump of clay on a dish. Each year somebody means to make it into something. Each year they agree that it is better not to begin.'] }] },
    ],
    changed: [{ id: 'fourthBoard', when: [did('whitepan.pits')] }],
  },
  {
    id: `${L}:eelward`,
    people: [
      {
        id: 'nian', name: 'Grandmother Nian', who: 'The oldest in Eelward. The groom was her family.', look: 'oldWoman', offers: [`${L}:eelward.wedding`, `${L}:eelward.moot`],
        lines: [
          { says: 'Sit where I can see you. Not there. That is his place, and he is only late.' },
          { says: 'You carried the bowl, and nobody has complained. She is particular, so I take it that you did it well.', when: [did('eelward.wedding')] },
          { says: 'I have used the handrail. Somebody else has as well. It was wet this morning, from the far end, up to about here.', when: [chose('eelward.moot', 'stay')] },
        ],
        asks: [
          { id: 'bride', ask: 'Ask her about the Bride', says: 'Everybody tells it from her side, because she is the one with the lanterns. He had a side. It was the left one. He swam badly on the right.' },
          { id: 'why', ask: 'Ask why nobody told the Bride', says: 'Go up to a woman in that state and say “eel”? You do it.' },
        ],
      },
      {
        id: 'man', name: 'Man Sanjie', who: 'She has the four eel locks.', look: 'townswoman', offers: [`${L}:eelward.locks`],
        lines: [
          { says: 'If it moves and it is long, it is mine. If it moves and it is lit, leave it alone.' },
          { says: 'You are quicker at the second lock than my son. He has asked me not to tell you.', when: [did('eelward.locks')] },
          { says: 'The third lock had something in it this morning. A button, off a good coat. I put it back.', when: [did('eelward.wedding'), days('man', 2)] },
        ],
      },
      {
        id: 'sang', name: 'Sang Yan', who: 'He smokes the eels, and worries.', look: 'townsman',
        lines: [
          { says: 'Did you come over the planks? All of them? Was there one that moved? The fourth one moves. I have told them about the fourth one.' },
          { says: 'You will have heard me at the moot. I have two small ones. I was the last to vote, and I still count the planks at night.', when: [did('eelward.moot')] },
          { says: 'My youngest takes up the plank. He wanted a hat for it. He sleeps in the hat.', when: [chose('eelward.moot', 'night')] },
        ],
      },
      {
        id: 'lian', name: 'Lian Changgeng', who: 'He mends nets, and has a bed to spare.', look: 'fisherman', serves: ['bed'],
        lines: [
          { says: 'There is a bed over the net pool. If a light comes to the window, turn over. It is only looking.' },
          { says: 'You snore in time with the frogs. I mean it as a compliment. My wife never managed it.', when: [days('lian', 2)] },
        ],
      },
      {
        id: 'yaer', name: 'Ya’er', who: 'She is six, and has been told not to go past the last house.', look: 'childGirl', hours: [7, 20],
        lines: [
          { says: 'This is the last house. This is my foot. It is not past it.' },
          { says: 'I waved at the red light, and it went up and down. I am not supposed to say.', when: [did('eelward.wedding')] },
        ],
      },
    ],
    things: [
      { id: 'lock4', name: 'The lock with a red rag', use: 'Look at the lock', text: [{ says: ['The gate has been propped open with a boot tree. The rag is new. It is always new.'] }, { says: ['The gate stands open. Someone has laid a towel on the post, folded, the good one.'], when: [did('eelward.wedding')] }] },
      { id: 'platform', name: 'The moot platform', use: 'Read the marks on the post', text: [{ says: ['There is a line on the post for each number of people, as high as the water comes. Nine. Ten. Eleven. The line for twelve has a small drawing of a foot beside it.'] }], seat: 'With only one person on it, the platform rides high. A frog climbs out as far as the line for nine, and looks at you.' },
    ],
    changed: [{ id: 'handrail', when: [chose('eelward.moot', 'stay')] }],
  },
  {
    id: `${L}:conventOfWrittenNames`,
    standing: [
      [days('mo', 1), did('conventOfWrittenNames.page')],
      [did('conventOfWrittenNames.asked'), { read: 'gate' }],
      [did('conventOfWrittenNames.wish'), days('mo', 4)],
      [did('conventOfWrittenNames.girls'), days('abbess', 5)],
    ],
    people: [
      {
        id: 'mo', name: 'Sister Mo', who: 'She has the copying hall.', look: 'oldWoman', offers: [`${L}:conventOfWrittenNames.page`, `${L}:conventOfWrittenNames.wish`],
        lines: [
          { says: 'Dry hands? Then come in. If you must weep, the garden is on the left. It is no good for the paper.' },
          { says: 'Your page has gone up. Third row, by the window. The light is good there, and he was a man who liked to look out.', when: [{ standing: 1 }] },
          { says: 'Somebody asked me whose hand that was. I said it was one of ours.', when: [{ standing: 3 }] },
          { says: 'I have ruled your paper for tomorrow. I did not ask whether you were coming. I just noticed that I had done it.', when: [{ standing: 4 }] },
        ],
        asks: [{ id: 'hall', ask: 'Ask where the sisters came from', says: 'From a house in the north that went down one hand a year. We carried the books out last. One of us would not come. We do not write her name. She would be so cross.' }, { id: 'thumb', ask: 'Ask what became of the pale sheet', says: 'It hangs beside the wall. I have written nobody on it. When people come who have somebody to remember, and cannot think of one word to put, I show them the thumb. They look at it. ‘Yes,’ they say. ‘Like that.’ And then it comes.', when: [{ used: 'soulValley:palewater.sheet' }] }],
      },
      {
        id: 'abbess', name: 'The Abbess', who: 'She is weeding.', look: 'teaMaster', offers: [`${L}:conventOfWrittenNames.girls`],
        lines: [
          { says: 'I am told that I have a beautiful hand. I would give it for a hoe that stayed sharp.' },
          { says: 'You have been back. The names have that effect. They are such good company, and they never interrupt.', when: [days('abbess', 2)] },
          { says: 'Rao Duzi. So there is a man out there with nobody to listen to. Would you see to it? I am no use in a boat.', when: [did('conventOfWrittenNames.wish')] },
          { says: 'Ah, he has got his washing. Sister Mo cried, and says that it was the ink.', when: [did('barrowThatFloats.steer')] },
        ],
      },
      {
        id: 'one', name: 'One', who: 'The elder of the two girls from the reeds.', look: 'youthFemale',
        lines: [
          { says: 'I ring the bell and she sweeps. We changed over once, and nobody could sleep.' },
          { says: 'Tan Qing kept bees. I have written to somebody about bees.', when: [chose('conventOfWrittenNames.girls', 'wall')] },
          { says: 'I have a proper name now. You may go on guessing. It is not that one either.', when: [chose('conventOfWrittenNames.girls', 'each')] },
          { says: 'It is mine now, and nobody else’s. There is only one One.', when: [chose('conventOfWrittenNames.girls', 'stay')] },
        ],
        asks: [{ id: 'sweet', ask: 'Ask how the bell is', says: 'Flat. But there is a tiny bit of something after it now. Sister Mo came out with her brush in her hand. ‘What comes next?’ she said. I said, ‘Nothing. That is all there is.’ She comes out every evening now.', when: [{ used: 'venomJungle:verdigrisCut.bell' }, { chose: 'venomJungle:verdigrisCut.bell', as: 'thin' }] }],
      },
      {
        id: 'two', name: 'Two', who: 'The younger.', look: 'childGirl',
        lines: [
          { says: 'I remember a boat. It was blue. The sisters have written it down for me, in case it helps.' },
          { says: 'Is it a feast day? Is it? What about where you come from?', when: [chose('conventOfWrittenNames.girls', 'stay')] },
          { says: 'Zhuo Man’s soup is written down too. I made it. We gave it to the reeds.', when: [chose('conventOfWrittenNames.girls', 'wall')] },
          { says: 'She called me something out of the window this morning, and I came at once. That is how you can tell.', when: [chose('conventOfWrittenNames.girls', 'each')] },
        ],
      },
    ],
    things: [
      { id: 'gate', name: 'The words over the gate', use: 'Read them', text: [{ says: ['NOBODY OWES ANYTHING HERE.', 'Under it, much smaller: “Please shut the gate. There are goats.”'] }] },
      { id: 'wall', name: 'The name wall', use: 'Read along the wall', offers: [`${L}:conventOfWrittenNames.asked`], text: [{ says: ['Nine thousand names, in columns. Beside each are a few words, and no two sisters ever agreed what those ought to be.', '“Hu San. Owed me a bucket.” “Lady Wei. Afraid of frogs, and went in after the boy.” “Name not known. Good teeth.”'] }] },
      { id: 'bell', name: 'The bell on the shore', use: 'Look at the bell', text: [{ says: ['It was cast with a flat note in it on purpose. A sweet bell, they found, made people wait for the rest of the tune.'] }], seat: 'You sit with your back against the bell post. In the garden somebody is telling a goat to put that down.' },
    ],
  },
  {
    id: `${L}:warmPan`,
    people: [
      {
        id: 'tang', name: 'Old Tang', who: 'He found the seven pools. So he says.', look: 'oldMan', offers: [`${L}:warmPan.pools`],
        lines: [
          { says: 'Clothes on the nail, opinions as well. There is room for only two people’s opinions here.' },
          { says: 'You are pinker than last time. She will tell you that it is too pink. It is exactly the pink that I had in mind.', when: [did('warmPan.pools')] },
          { says: 'I got up in the night and counted. It is a hundred. It was cold, and I may have breathed a little fast.', when: [did('warmPan.egg')] },
        ],
      },
      {
        id: 'guihua', name: 'Shi Guihua', who: 'His wife. She found them first.', look: 'oldWoman', offers: [`${L}:warmPan.egg`],
        lines: [
          { says: 'Has he told you that he found them? I was sitting in the fourth one at the time.' },
          { says: 'I would not have married a man who agreed with me. I had one of those before.', when: [days('guihua', 2)] },
          { says: 'We are down to the last chalk. If you go by Whitepan, they have white stuff there.', when: [chose('warmPan.egg', 'more')] },
          { says: 'Your lump has seen us through two eggs, a towel and his mother. It writes better than chalk. He says that it squeaks. I have put that down as well.', when: [{ used: `${L}:whitepan.pits` }] },
        ],
        asks: [{ id: 'heat', ask: 'Ask where the heat comes from', says: 'From below. He has a theory with a dragon in it. I let him have that one.' }],
      },
      {
        id: 'potter', name: 'A potter from Whitepan', who: 'In the third pool, up to his chin.', look: 'farmer', hours: [17, 22],
        lines: [
          { says: 'I have been clean twice this year. It takes a day to wear off.' },
          { says: 'Do not let them ask you about the egg.', when: [days('potter', 2)] },
          { says: 'I told you not to let them ask you about the egg.', when: [did('warmPan.egg')] },
        ],
      },
    ],
    things: [
      { id: 'sign', name: 'Two signs on one post', use: 'Read the signs', text: [{ says: ['The upper one says: NOT TOO LONG.', 'The lower one, in another hand: NOT TOO SHORT.', 'A third nail has been put in underneath, for visitors, and nothing has ever hung on it.'] }] },
      { id: 'bench', name: 'The stone bench', use: 'Sit down', text: [{ says: ['It is warm right through, and a little hollow in two places, side by side.'] }], seat: 'The steam goes up past you. Somewhere in it two people are disagreeing about a towel.' },
    ],
  },
  {
    id: `${L}:barrowThatFloats`,
    people: [],
    things: [
      { id: 'post', name: 'A post with a rope on it', use: 'Look at the rope', text: [{ says: ['The rope is wet, and every so often it goes tight and hums. By day there is nothing at the other end but fen.'] }, { says: ['The rope hangs slack now. Whatever was pulling at it has got where it was going.'], when: [did('barrowThatFloats.steer')] }], offers: [`${L}:barrowThatFloats.line`] },
      { id: 'crew', name: 'Twelve clay oarsmen', use: 'Look at the crew', hidden: { until: [did('barrowThatFloats.line')] }, offers: [`${L}:barrowThatFloats.oars`, `${L}:barrowThatFloats.steer`], text: [
        { says: ['They were all made by one person, who was good at hands and had no gift for ears. Each has a cushion. The cushions are real, and have been turned.'] },
        { says: ['Their hands are in their laps. One of them is smiling. It may be the light.'], when: [did('barrowThatFloats.steer')] },
      ] },
      { id: 'rao', name: 'The inner room', use: 'Look in', hidden: { until: [did('barrowThatFloats.oars')], hint: 'The inner door has a tide behind it. It will not open while the crew are idle.' }, text: [
        { says: ['There is a long shape under a boat cloak, and a pair of oars, crossed. On the wall it says: “I took everybody over. It was asked of me to go up to heaven, and I said, who has the boat?”'] },
        { says: ['The cloak has been pulled up a little further over the shoulders. Through the turf you can hear somebody beating a sheet.'], when: [chose('barrowThatFloats.steer', 'lastLight')] },
      ] },
    ],
    changed: [
      { id: 'mooredLastLight', when: [chose('barrowThatFloats.steer', 'lastLight')] },
      { id: 'mooredEelward', when: [chose('barrowThatFloats.steer', 'eelward')] },
      { id: 'mooredOpen', when: [chose('barrowThatFloats.steer', 'open')] },
    ],
  },
  {
    id: `${L}:dryFoot`,
    people: [
      {
        id: 'luo', name: 'Luo Ganxie', who: 'He has the inn, and the boot stove.', look: 'host', serves: ['bed', 'market'], offers: [`${L}:dryFoot.boots`],
        lines: [
          { says: 'Boots there, you here. Boots are fourteen hours, people are usually nine.' },
          { says: 'You have come back with both feet dry. That makes eleven guests this year. I keep a list.', when: [days('luo', 2)] },
          { says: 'They asked after you. The boots. Well, a man came in asking after boots.', when: [chose('dryFoot.boots', 'wear')] },
          { says: 'I would like the straw ones back some time. They were my wedding shoes. There is no hurry, it did not last.', when: [chose('dryFoot.boots', 'straw')] },
          { says: 'I do not mind, by the way. I thought about it for the whole of an evening. I have moved my own pair one place along on the stove, so that there is room beside them.', when: [{ used: `${L}:dryFoot.boots` }, { chose: `${L}:dryFoot.boots`, as: 'straw' }] },
        ],
      },
      {
        id: 'zhuDa', name: 'Zhu the elder', who: 'A punter. He steers.', look: 'fisherman', serves: ['ferry'], offers: [`${L}:dryFoot.punt`],
        lines: [
          { says: 'Where to? The sunk hall, the dark part, or somewhere that you will be glad you went?' },
          { says: 'You fall in much better than you did.', when: [did('dryFoot.punt')] },
          { says: 'Did it speak to you, in the dark part? My brother says that it hums. I say that he hums, and is not aware of it.', when: [did('unlitQuarter.wall')] },
        ],
        asks: [
          { id: 'hall', ask: 'Ask about the sunk hall', says: 'North-west, roofs only. Knock on the gate before you go in. There is one of them left, and she has just done the floor.' },
          { id: 'market', ask: 'Ask about a market without lamps', says: 'South of the drowned shrines there is a post with a hook on it. That is all that I know, and I had to be somewhere else to learn that much.' },
          { id: 'barrow', ask: 'Ask about the rope in the shallows', says: 'You only see it at first light. We tied up to it once. In the morning we were in a different fen.' },
        ],
      },
      {
        id: 'zhuEr', name: 'Zhu the younger', who: 'A punter too. He disagrees.', look: 'fisherman',
        lines: [
          { says: 'He tells everybody that I am the younger. By an hour. He has never got over that hour.' },
          { says: 'You let go of the pole. Good. He told you to hold on, did he not? No? He is losing his touch.', when: [did('dryFoot.punt')] },
        ],
      },
      {
        id: 'fei', name: 'Fei Zhen', who: 'She pours tea, and keeps the board of lights.', look: 'teaMaster', serves: ['teahouse'], offers: [`${L}:dryFoot.lights`],
        lines: [
          { says: 'Tea first. Then I shall tell you which of those lights would like to meet you.' },
          { says: 'That ‘thank you’ on the board has not dried. I have moved it nearer the stove.', when: [did('dryFoot.lights')] },
          { says: 'There were four false ones last night. I think that they come to see what we have drawn.', when: [did('dryFoot.lights'), days('fei', 3)] },
        ],
      },
    ],
    things: [
      { id: 'stove', name: 'The boot stove', use: 'Look at the boots', text: [{ says: ['Twenty pairs stand round it in a ring, toes in, steaming. They look as if they had stopped talking when you came.'] }] },
      { id: 'lampBoard', name: 'The board by the door', use: 'Read the board', text: [{ says: ['FALSE THIS WEEK: the one by the drowned gatepost. The one that keeps up with you. The one that looks like your mother’s window.', 'NOT FALSE, ONLY OLD: Eelward.'] }, { says: ['FALSE THIS WEEK: the one by the drowned gatepost. The one that keeps up with you.', 'NOT FALSE, ONLY OLD: Eelward.', 'NOT LIGHTS AT ALL: forty, on the south shore, in a row. They are very polite. If you are offered a seat, say that you would rather stand.'], when: [{ used: `${L}:paperProcession.walk` }, { chose: `${L}:paperProcession.walk`, as: 'away' }] }] },
    ],
  },
  {
    id: `${L}:unlitQuarter`,
    people: [],
    things: [
      { id: 'hook', name: 'The last lamp hook', use: 'Look at the hook', offers: [`${L}:unlitQuarter.wall`], text: [{ says: ['Beyond this the fen is simply not there. Your lamp leans toward the dark, like a dog that has smelt something.'] }, { says: ['The dark comes up to the hook and stops, with its toes on the line. It seems to know your step.'], when: [did('unlitQuarter.flower')] }, { says: ['The dark comes up to the hook and stops, with its toes on the line. From the hook a rope goes into it, neither slack nor tight.', 'If you lay a hand on it you are given two small tugs. You give two back. That seems to be the whole of the conversation.'], when: [{ used: `${L}:dryFoot.punt` }] }] },
      { id: 'garden', name: 'The night garden', use: 'Feel your way in', hidden: { until: [did('unlitQuarter.wall')] }, offers: [`${L}:unlitQuarter.flower`], text: [{ says: ['Beds, edged with tiles. Somebody has gone on weeding them. By the feel of it, they do not have hands.'] }, { says: ['Beds, edged with tiles. In one of them a place has been cleared all round, with great care. By the feel of it there is a flower in the middle, open, and beside it another that was not there before.'], when: [{ used: `${L}:unlitQuarter.flower` }, { chose: `${L}:unlitQuarter.flower`, as: 'pick' }] }], seat: 'It is dark whether your eyes are open or shut. After a time you stop checking which.' },
      { id: 'sundial', name: 'Something round, on a pillar', use: 'Feel what it is', hidden: { until: [did('unlitQuarter.wall')] }, text: [{ says: ['It is a sundial. There are letters round the edge, and you read them with a finger: “I COUNT ONLY THE BRIGHT HOURS.”', 'It has had a restful few centuries.'] }] },
    ],
  },
  {
    id: `${L}:craneFlats`,
    people: [
      {
        id: 'qu', name: 'Grandmother Qu', who: 'She looks after the cranes. She says that it is the other way about.', look: 'oldWoman', offers: [`${L}:craneFlats.dance`, `${L}:craneFlats.steps`],
        lines: [
          { says: 'Lower. Lower than that. You are standing like somebody with a bow.' },
          { says: 'They have been in the paddies at Tallow End again, walking up and down the rows. The farmers think that they are after the frogs. They are inspecting.', when: [days('qu', 2)] },
          { says: 'There is one that comes down first now, and looks at the hide. I told her that you had other things to do. She is waiting anyway.', when: [did('craneFlats.steps')] },
          { says: 'They stood round the post with the agreement the whole of yesterday morning. I think that they would like it looked at again. One of them has her foot on the line about the washing.', when: [{ used: 'leviathanCoast:shedSkins.ducks' }, { chose: 'leviathanCoast:shedSkins.ducks', as: 'count' }] },
        ],
        asks: [
          { id: 'hunt', ask: 'Ask why nobody hunts here', says: 'My grandmother shot one. It was the last thing that she shot. She came out here to sit with its mate, for one winter, and then there was always something that wanted doing.' },
          { id: 'left', ask: 'Ask whether she can dance it', says: 'All of it, but for the going up. I have been leaving that out since I was seventy. They wait for me at that part.' },
        ],
      },
    ],
    things: [
      { id: 'agreement', name: 'The agreement', use: 'Read the post', text: [{ says: ['NO NET, NO BOW AND NO COOKING POT PAST THIS POST.', 'Under it, for the other party, a row of three-toed prints has been pressed into the clay. In return they have undertaken not to stand on the washing.'] }] },
      { id: 'hide', name: 'The far hide', use: 'Sit down', text: [{ says: ['There are three slits in the reeds, at three heights. The lowest is for children. The middle one is for people who have been told to get lower.'] }], seat: 'You are so quiet that a wren goes through your sleeve, on its way somewhere else.' },
    ],
  },
  {
    id: `${L}:candleCellar`,
    people: [
      {
        id: 'nail', name: 'Little Nail', who: 'The lookout. He is nine.', look: 'childBoy',
        lines: [
          { says: 'I am just a boy sitting on a floor.' },
          { says: 'Oh, it is you. I am sitting on a trapdoor.', when: [did('candleCellar.drip')] },
          { says: 'They let me stamp the candles. BY ORDER OF TALLOW END. I have done my arm as well.', when: [chose('candleCellar.deal', 'report')] },
        ],
      },
      {
        id: 'ma', name: 'Ma Dezui', who: 'He does the talking.', look: 'townsman', serves: ['trade'], goods: ['furn_lantern', 'lotus_ink', 'xuan_sheet', 'escape_talisman'], offers: [`${L}:candleCellar.deal`],
        lines: [
          { says: 'We are three brothers visiting a cellar. Is there any law against that? There is? Since when?' },
          { says: 'I do the ledger now, in two colours. Honestly it is much the same work, except that they give you lunch.', when: [chose('candleCellar.deal', 'report')] },
          { says: 'You kept your nose shut for an hour in that ditch. If ever you want a reference, I cannot put it in writing.', when: [chose('candleCellar.deal', 'run')] },
          { says: 'Our customer! You are the first. The others are all accomplices.', when: [chose('candleCellar.deal', 'buy')] },
        ],
        asks: [{ id: 'who', ask: 'Ask who buys all this', says: 'There is a market where nobody lights a candle. They buy more of them than anybody. I have decided not to think about that after dark.' }],
      },
      {
        id: 'gan', name: 'Gan Chang', who: 'The tall one. He has a cold.', look: 'townsman',
        lines: [
          { says: 'It is the wax. It gets in my nose. I told them so when we started.' },
          { says: 'You pull it out slowly and turn the wrist. Look at that. Look how straight that is. Nobody ever let me finish one before.', when: [chose('candleCellar.deal', 'report')] },
          { says: 'I did not sneeze today. Ask anybody. It was the other man, on the bank.', when: [chose('candleCellar.deal', 'run')] },
        ],
      },
      {
        id: 'sun', name: 'Sun Yayan', who: 'He carries, and says little.', look: 'porter',
        lines: [
          { says: 'Mm.' },
          { says: 'You came back. Mm.', when: [days('sun', 2)] },
          { says: 'I found the hole in the crate. It was my crate.', when: [did('candleCellar.deal')] },
        ],
      },
    ],
    things: [
      { id: 'stone', name: 'A stone in the road', use: 'Look at the drop', offers: [`${L}:candleCellar.drip`], text: [{ says: ['It is tallow, and good tallow, the size of a coin. Somebody has carried it this way within the hour.'] }] },
      { id: 'creek', name: 'The tunnel to the creek', use: 'Look along it', hidden: { until: [did('candleCellar.drip')] }, text: [{ says: ['It is low enough that the tall one has worn a groove in the roof. At the far end is a very small piece of daylight with a heron in it.'] }] },
    ],
    changed: [{ id: 'taxedCrates', when: [chose('candleCellar.deal', 'report')] }],
  },
  {
    id: `${L}:reedWalkersLine`,
    people: [
      {
        id: 'ge', name: 'Ge Feiyan', who: 'She was the last courier on the line.', look: 'oldWoman', offers: [`${L}:reedWalkersLine.line`, `${L}:reedWalkersLine.quiet`],
        lines: [
          { says: 'You weigh too much. Take off the coat. And the boots. What have you got in that ring, bricks?' },
          { says: 'I did it once in a gale, with a cheese. It is the cheese that people remember.', when: [days('ge', 2)] },
          { says: 'Nothing broken. In my day I would have had to be jealous of you.', when: [did('reedWalkersLine.quiet')] },
        ],
        asks: [{ id: 'end', ask: 'Ask what lies past the last flag', says: 'Nothing at all. People keep wanting to put something there. I tell them that it is the best thing that we have.' }],
      },
      {
        id: 'qin', name: 'Qin Man', who: 'Her last pupil. She has the rescue punt.', look: 'youthFemale', offers: [`${L}:reedWalkersLine.letter`],
        lines: [
          { says: 'Go on, try it! I have the punt right here. I am not hoping for anything.' },
          { says: 'She counted ten broken. It was nine. I never say, she likes it when somebody is worse than me.', when: [did('reedWalkersLine.line')] },
          { says: 'You did what with the letter? I have been asking her for that letter since I was ten.', when: [did('reedWalkersLine.letter')] },
        ],
      },
    ],
    things: [
      { id: 'hut', name: 'The start hut', use: 'Read the wall', text: [{ says: ['Times are scratched into the wall, in breaths, going back past anybody’s grandmother. The best is ninety-one. Beside it: “wind behind me, bull also”.'] }] },
      { id: 'bag', name: 'The courier’s bag', use: 'Look at the bag', text: [{ says: ['The strap has been mended with every kind of thread that there is. It is hanging on the nail that you can reach fastest from the door.'] }] },
    ],
    changed: [{ id: 'plaitedReeds', when: [chose('reedWalkersLine.letter', 'well')] }],
  },
  {
    id: `${L}:grandfatherPeatsFarm`,
    people: [
      {
        id: 'peat', name: 'Grandfather Peat', who: 'He cuts peat. He has another name, and has forgotten where he put it.', look: 'oldMan', offers: [`${L}:grandfatherPeatsFarm.kept`, `${L}:grandfatherPeatsFarm.cow`],
        lines: [
          { says: 'Leave the wet ones. Everybody wants to lift the wet ones. I have my back from the wet ones.' },
          { says: 'Whitepan burns more of it than I can cut. All that patience, and they make it into soup bowls.', when: [days('peat', 2)] },
          { says: 'I have been thinking about who ties a bow and then loses the shoe. I do not sleep as I used to.', when: [did('grandfatherPeatsFarm.kept')] },
        ],
        asks: [{ id: 'lights', ask: 'Ask about the traveller and the light', says: 'He came through here at dusk and asked the way. I told him: follow the cow. He said that he had a light to follow. He was very pleased about it.' }],
      },
      {
        id: 'shuan', name: 'Shuan', who: 'His grandson.', look: 'youthMale',
        lines: [
          { says: 'I have found three shoes this year. Never two that knew each other.' },
          { says: 'Look at the edge on that trench! It goes through roots as if they were not there. I ought to sharpen it, but there does not seem to be any need.', when: [chose('grandfatherPeatsFarm.kept', 'boy')] },
          { says: 'She let you hold the rope? She has never let me hold the rope.', when: [did('grandfatherPeatsFarm.cow')] },
          { says: 'I have hung my three shoes closer together. They still do not match. But I told them about yours, and I think that they have cheered up.', when: [{ used: `${L}:dryFoot.boots` }, { chose: `${L}:dryFoot.boots`, as: 'wait' }] },
        ],
      },
    ],
    things: [
      { id: 'wall', name: 'The drying wall', use: 'Look at what is on it', text: [{ says: ['Between the peats there are things on nails: half a flute, a child’s spoon, a wooden duck, very flat. Each has been washed.'] }, { says: ['The shoe and the comb hang there too now, and beside them the sword, in its cloth, tied with string. The duck has been moved up to make room.'], when: [chose('grandfatherPeatsFarm.kept', 'wall')] }] },
      { id: 'still', name: 'The still', use: 'Smell it', text: [{ says: ['It smells of smoke, and of rain on a road a long time ago. The old man says that it is for the cow’s chest.'] }] },
    ],
    changed: [{ id: 'swordOnWall', when: [chose('grandfatherPeatsFarm.kept', 'wall')] }],
  },
  {
    id: `${L}:studyOnElevenPosts`,
    people: [
      {
        id: 'qiao', name: 'Madam Qiao Yan', who: 'She has lived here since before Lampwick had stilts, for a certain meaning of lived.', look: 'townswoman', hours: [18, 6], offers: [`${L}:studyOnElevenPosts.netMaker`, `${L}:studyOnElevenPosts.soldier`, `${L}:studyOnElevenPosts.lantern`],
        lines: [
          { says: 'A caller! One moment, let me have some feet.' },
          { says: 'You came back. I had written to you, in case you did not. I shall put it with the others, and you can pretend to be surprised.', when: [days('qiao', 2)] },
          { says: 'He has written again. He wants to know what I look like. I have said: rather like the weather.', when: [did('studyOnElevenPosts.netMaker')] },
          { says: 'All those years they were quite dry. I find that a comfort. It is not the one that I asked for.', when: [chose('studyOnElevenPosts.soldier', 'leave')] },
          { says: 'A man with a cart has them now? Then somebody is reading my address, at least, out loud, on a road.', when: [chose('studyOnElevenPosts.soldier', 'on')] },
          { says: 'I have stopped being angry with him for being angry with me. It has left a lot of room on the desk.', when: [chose('studyOnElevenPosts.soldier', 'back')] },
        ],
        asks: [
          { id: 'eleven', ask: 'Ask why there are eleven posts', says: 'There were twelve. I came out one morning, and the twelfth was going away. It had been a heron.' },
          { id: 'write', ask: 'Ask why she writes letters', says: 'One can talk to the living, but they will look at the place where you are not. In a letter nobody is there, on either side, and it is much more equal.' },
          { id: 'unsent', ask: 'Ask whether she opened the letter', says: 'I read it to the chair on the porch, as far as the second page. It is from a man who had burnt the rice. I have answered it. But I do not know where to send the answer, so now there are two of them, and they lie one on top of the other. They look very comfortable.', when: [{ used: `${L}:marketOfTheSnuffedLamp.memory` }, { chose: `${L}:marketOfTheSnuffedLamp.memory`, as: 'home' }] },
        ],
      },
    ],
    things: [
      { id: 'wall', name: 'The wall of unanswered letters', use: 'Read a few', text: [{ says: ['She keeps a copy of each. They go up to the ceiling.', '“To the woman who sings on the Tallow End road. The second verse is wrong, but please do not change it.”', '“To the magistrate. You were in my house on the ninth. You wiped your feet. I wanted you to know that it was noticed.”', '“To anybody. I have moved the chair to the window.”'] }] },
      { id: 'other', name: 'The other wall', use: 'Look at the wall', text: [{ says: ['There is nothing on it but a nail.'] }, { says: ['Four pages, with drawings of a thumb. She has had them framed. You do not ask how.'], when: [did('studyOnElevenPosts.netMaker')] }] },
      { id: 'porch', name: 'The reading porch', use: 'Sit down', text: [{ says: ['There are two chairs. One is worn, and one has been dusted every day.'] }], seat: 'The fen goes by between the posts. Behind you a pen scratches, stops, and scratches something out.' },
    ],
    changed: [{ id: 'framedLetter', when: [did('studyOnElevenPosts.netMaker')] }],
  },
  {
    id: `${L}:paperProcession`,
    people: [],
    things: [
      { id: 'row', name: 'Lanterns on the shore', use: 'Go nearer', offers: [`${L}:paperProcession.walk`], text: [{ says: ['On most nights there is only the shore. In the sand there are marks, very shallow, as if a great many people had gone by who weighed nothing.', 'They go toward the shrine where the Bride is. They stop well short of it, every time, at the same place.'] }, { says: ['On most nights there is only the shore. In the sand the marks go as far as the red rag on its reed, where they always stopped.', 'They do not stop there now. They go on beyond it by some forty paces, toward the shrine where the Bride is, very shallow, and closer together than before, like the steps of people who have been told that they may.'], when: [{ used: `${L}:eelward.wedding` }] }] },
      { id: 'ditch', name: 'The ditch by the road', use: 'Look into it', hidden: { until: [did('paperProcession.walk')] }, offers: [`${L}:paperProcession.ditch`], text: [{ says: ['A scrap of red paper, a lantern hoop, the sole of a very light shoe.'] }] },
    ],
  },
];
