// DRAFTS: who and what is at the new places of Willowmere (docs/world-plan/HOW-TO-WRITE-A-PLACE.md), but for Willow Staff Hall,
// which is a school (../../schools/willowStaffHall.ts). What is done there is tasks/lands/willowmere.ts and the first drafts of
// tasks/drafts.ts. The owner said yes to them on 25 December 2026, and what ships is written from here.
import type { Ask, Spot } from '../types';

const L = 'willowmere';
const JOIN = `${L}:shrineOfTheJoiningWaters`, CROSS = `${L}:twoLanternCrossing`, HERON = `${L}:heronwatch`, WHISKER = `${L}:shrineOfTheWhisker`, ROOFS = `${L}:roofsBelow`, PADDLE = `${L}:ninePaddleLanding`;
const CANES = `${L}:whistlingCanes`, CAMPHOR = `${L}:camphorThatRemembers`, STUD = `${L}:hoofmarshStud`, THORN = `${L}:thornappleHideout`, INN = `${L}:tipsyHeron`, LOW = `${L}:lowWater`;
const SPRING = `${L}:rainCupSpring`, SLUICE = `${L}:sluiceUnderTheDyke`, DROVER = `${L}:gooseDroverAtNight`, PITS = `${L}:gooseBlueClayPits`;
const did = (task: string): Ask => ({ did: task });
const chose = (task: string, as: string): Ask => ({ chose: task, as });
const days = (met: string, n: number): Ask => ({ met, days: n });
/** The people who are not quite there show themselves to whoever has the drover's feather. */
const FEATHER: Ask = { has: 'goose_feather' };

export const WILLOWMERE_SPOTS: Spot[] = [
  {
    id: JOIN,
    people: [
      {
        id: 'deng', name: 'Brother Deng', who: 'The eldest of three monks. He is the one who remembers.', look: 'monk', serves: ['feast'], offers: [`${JOIN}.bell`, `${JOIN}.knots`, `${JOIN}.copy`],
        lines: [
          { says: 'Brown on that side, and clear on this. They have been introduced a great many times.' },
          { says: 'I have rung it for you, twice. I did not know where you were, so I rang it all round.', when: [did(`${JOIN}.bell`), days('deng', 3)] },
          { says: 'They sent us a drawing of the doorsteps. We have put it on the shelf, where the shoes were. The shelf looks much larger.', when: [did(`${JOIN}.shoes`)] },
          { says: 'I have read your page nine aloud to the river. It did not correct me.', when: [did(`${JOIN}.copy`)] },
        ],
        asks: [
          { id: 'three', ask: 'Ask how the three of them divide the work', says: 'I remember. Brother Yun fishes. The boy is hungry. It leaves very little over.' },
          { id: 'mix', ask: 'Ask where the two waters mix', says: 'I walked down to look, when I was young. It took half a day. I sat on the bank there and could not find the place. When I turned round, it was behind me.' },
        ],
      },
      {
        id: 'yun', name: 'Brother Yun', who: 'The monk who fishes. It is mostly not fish.', look: 'monk', hours: [5, 19], offers: [`${JOIN}.pool`, `${JOIN}.letter`],
        lines: [
          { says: 'A boot, a boot, a bucket. Then a carp, and I put that back, because nobody has lost it.' },
          { says: 'You are quick with a net. I have never seen a ladle look so surprised.', when: [did(`${JOIN}.pool`)] },
          { says: 'I had you in the net! I have told them all. I say that you fought.', when: [did(`${JOIN}.firstBell`)] },
        ],
        asks: [{ id: 'letter', ask: 'Ask after whoever got the letter', says: 'They came by. They stood on the steps, and looked at the water as if it might have another one.', when: [did(`${JOIN}.letter`)] }],
      },
      {
        id: 'fan', name: 'Little Fan', who: 'The new one. He is hungry.', look: 'youthMale', offers: [`${JOIN}.washing`, `${JOIN}.shoes`],
        lines: [
          { says: 'You do not happen to have a bun on you? It is not for me. It is for somebody who is standing where I am.' },
          { says: 'I ate the rice out of the offering bowl. I put a carrot back. Do you think that it noticed?', when: [days('fan', 2)] },
          { says: 'I think about the last shoe, at night. The one that fitted nobody. I have decided that they were only going to have a baby.', when: [did(`${JOIN}.shoes`)] },
        ],
      },
      {
        id: 'liu', name: 'Ferrywoman Liu', who: 'She takes you to Paddyford, or to Millrace, or for a talking-to.', look: 'townswoman', hours: [6, 20], serves: ['ferry'],
        lines: [
          { says: 'Sit in the middle. You are not heavy, but you look as if you are thinking of something that is.' },
          { says: 'Somebody rang the bell last night, and my pole went in straight for the whole of the crossing. If that was you, do it on market days.', when: [did(`${JOIN}.bell`)] },
        ],
      },
      {
        id: 'pilgrimWoman', name: 'A pilgrim with a stick', who: 'She has one question for the monks, and has been polishing it.', look: 'oldWoman', hours: [8, 17], comes: { oneIn: 7 },
        lines: [
          { says: 'I have come to ask whether it is wrong to be glad that he has gone deaf.' },
          { says: 'Brother Deng said that he would think about it. That was a month ago. I find that I do not need to know any more, but I like the walk.', when: [days('pilgrimWoman', 2)] },
        ],
      },
      {
        id: 'pilgrimMan', name: 'A pilgrim with a large hat', who: 'He has one question for the monks as well.', look: 'oldMan', hours: [8, 17], comes: { oneIn: 7, with: 'pilgrimWoman' },
        lines: [
          { says: 'I want to ask them why she always walks in front. Is she still in front? I can hear perfectly well, by the way.' },
          { says: 'You will not tell her? About my ears? It has been the happiest year of my life. She says such things.', when: [days('pilgrimMan', 2)] },
        ],
      },
    ],
    things: [
      { id: 'bell', name: 'The bell for people on the road', use: 'Look at the rope', text: [{ says: ['There is a knot in the rope for everybody who has asked for one to be left there. It is more knot than rope by now, and very good to hold.'] }] },
      { id: 'shelf', name: 'The shelf by the gate', use: 'See what has been found', offers: [`${JOIN}.leaf`], text: [
        { says: ['“Comb.” “Ring, large.” “Tooth. Not ours.” “Letter, see Brother Yun.” Eleven left shoes stand in a row at the end.', 'The labels are in three hands. The newest has drawn a small bun in the corner of each.'] },
        { says: ['There is a clean space at the end, as long as eleven shoes. They have not put anything there. The smallest monk dusts it.'], when: [did(`${JOIN}.shoes`)] },
        { says: ['Next to the ring stands a clay goose, no longer than a thumb. “Goose,” says the label. “Has been waiting for some time. Bitten.”'], when: [chose(`${PITS}.toy`, 'shrine')] },
      ] },
      { id: 'point', name: 'Where the waters meet', use: 'Sit down between them', text: [{ says: ['A tongue of stone runs out into the river. On your left it is brown and on your right it is clear, and the line between them would do for ruling a page.'] }], seat: 'The one river smells of fields and the other of snow. After a time you breathe in the one and breathe out the other.' },
      { id: 'desk', name: 'The writing desk', use: 'Look at the page', text: [
        { says: ['The river book, page six. The strokes are beautiful as far as the middle of the page, and then they are beautiful somewhere else.'] },
        { says: ['The river book lies shut, all nine pages of it. On top of it lies a clean sheet, on which he has written “One”. It seems that he is going to begin again.'], when: [did(`${JOIN}.copy`)] },
      ] },
      { id: 'deepPool', name: 'Something round, far down', use: 'Listen to it', hidden: { until: [{ sense: 135 }, did(`${JOIN}.bell`)], hint: 'After the bell has been rung the pool goes on for a little longer than it should.' }, offers: [`${JOIN}.firstBell`], text: [{ says: ['You ring the bell, and lay your hand on it to stop it. Far down, something has not stopped.'] }] },
    ],
    changed: [{ id: 'leftShoes', when: [did(`${JOIN}.shoes`)] }],
  },

  {
    id: CROSS,
    standing: [
      [did(`${CROSS}.lanterns`)],
      [did(`${CROSS}.song`), days('cenDa', 3)],
      [did(`${CROSS}.rope`)],
      [did(`${CROSS}.pole`), days('cenYue', 8)],
    ],
    people: [
      {
        id: 'cenDa', name: 'Cen Da', who: 'The ferryman, by day. He talks.', look: 'fisherman', hours: [5, 20], serves: ['ferry'], offers: [`${CROSS}.lanterns`, `${CROSS}.rope`],
        lines: [
          { says: 'She will have told you that I let the rope get wet. It is a rope. Over a river. Hold on there, please.' },
          { says: 'It rained all night, and she has left the boat full of it. She says that I left it full of sun.', sky: ['rain'] },
          { says: 'I have caught myself humming that thing. The whole of it, now that it has a whole. I did not think that I should miss the gap.', when: [did(`${CROSS}.song`)] },
          { says: 'It holds. I said that it would. I go down in the evening a little early now, to see that it is still holding, and she is generally there, seeing to it.', when: [did(`${CROSS}.rope`)] },
          { says: 'You do not pay. No. My sister and I have discussed it. We did not agree on anything else in the conversation.', when: [{ standing: 4 }] },
        ],
        asks: [
          { id: 'sister', ask: 'Ask about his sister', says: 'She has not said good evening to me since I told her that the new lantern was too bright. It is quite an old lantern now. She leaves me soup. I leave her the bowl, washed. It is going very well.' },
          { id: 'wedding', ask: 'Ask whether the singer got across', says: 'She stood in the middle for a while. Then she said, “Oh, well.” You could hear them cheering from here. She was only the sister of the bride.', when: [did(`${CROSS}.song`)] },
        ],
      },
      {
        id: 'cenYue', name: 'Cen Yue', who: 'His sister, by night. She does not.', look: 'townswoman', hours: [17, 5], serves: ['ferry'], offers: [`${CROSS}.passenger`, `${CROSS}.pole`],
        lines: [
          { says: 'She looks at you, and then at the place in the boat where you are to sit. “There,” she says, in case you had missed it.' },
          { says: 'She holds out the lantern. You take it. “Higher,” she says. You had begun to think that she could not.', when: [did(`${CROSS}.lanterns`)] },
          { says: '“He hums,” she says, about half way over. It sounds like a complaint. On the far side she says, “It helps with the stroke.”', when: [did(`${CROSS}.rope`)] },
          { says: 'She moves over in the stern, so that there is room for two at the pole. In the middle of the river she points up with her chin. “Free,” she says. You had never once thought to look up from here.', when: [did(`${CROSS}.pole`)] },
        ],
        asks: [{ id: 'who', ask: 'Ask who the seventh one is', says: '“Never pays,” she says. Then: “Always says good evening.” She has lifted the pole out of the water, so as not to make a noise.', when: [did(`${CROSS}.passenger`), days('cenYue', 4)] }],
      },
      {
        id: 'bai', name: 'Bai Ling', who: 'A singer. She is stuck.', look: 'youthFemale', offers: [`${CROSS}.song`],
        lines: [
          { says: 'Do you know how it goes on? No. Nobody does. I ask everybody, and they all look at the river.' },
          { says: 'I have been over, and I have come back. There is an echo here, by the rope. I had never heard it, because I never got as far as the end.', when: [did(`${CROSS}.song`)] },
          { says: 'I have begun on another. This one is only missing the middle.', when: [did(`${CROSS}.song`), days('bai', 4)] },
        ],
        asks: [{ id: 'flute', ask: 'Ask her for a tune', says: 'If you have a flute, you know that one already: it begins in the middle, and goes up as if it had forgotten something upstairs. Play it here. Somebody always joins in, and I have never found out who.', when: [did(`${CROSS}.song`)] }],
      },
      {
        id: 'shen', name: 'Innkeeper Shen', who: 'He keeps the inn on the near bank.', look: 'host', serves: ['restaurant', 'bed'],
        lines: [
          { says: 'Fish soup, fish, or soup. The stove outside is free, if you have a better idea.' },
          { says: 'You are the one with the rope. Sit by the window. No, the good window.', when: [did(`${CROSS}.rope`)] },
        ],
        asks: [{ id: 'name', ask: 'Ask why both lanterns must be lit', says: 'One year the far one went out. A boat with a whole choir in it spent the night going to and fro after the near one. They sang, to begin with.' }],
      },
      {
        id: 'wu', name: 'Carter Wu', who: 'He is at the carters’ table and knows about the road. Ask him today. It will be something else tomorrow.', look: 'porter', hours: [6, 23],
        lines: [
          { says: 'Dry as far as Plumbank. After that it is dry as well, but people complain more.' },
          { says: 'You again. Then I need not begin with the mule. The road is as good as it was yesterday, and I was wrong about it yesterday.', when: [days('wu', 3)] },
          { says: 'It will be mud as far as the bend, and after the bend it will be carts, in the mud. I should have another soup.', sky: ['rain'] },
          { says: 'You cannot see the mule’s ears in this. I go by the smell. It is his smell or the tannery’s, and the tannery is on the left.', sky: ['mist'] },
          { says: 'If there are geese on the meadow road tonight, let them by. If there is an old man with them, say good evening. And if there is not, say it all the same.', hours: [18, 23], sky: ['clear'] },
        ],
        asks: [
          { id: 'prices', ask: 'Ask what sells at the other end', says: 'In Reed Landing they want pots. At the Kettle they want everybody to wipe their feet. Do not bring clay to the clay pits. You would be surprised.' },
          { id: 'beast', ask: 'Ask about beasts on the road', says: 'There is a buffalo by the paddies with one horn down. It is not wild. It is only embarrassed. Go round it, and look the other way.' },
        ],
      },
      {
        id: 'girl', name: 'A girl in the bow', who: 'She is on her way across. She has been for some time.', look: 'youthFemale', hours: [21, 4], faint: true, seen: [FEATHER], offers: [`${CROSS}.seventh`],
        lines: [
          { says: '“Good evening,” she says to the water. She has her back to you. When you look at her directly there is only the lantern, and the bow, and a very good evening.' },
          { says: 'Good evening. You are the one who looked round. Mostly they cough.', when: [days('girl', 2)] },
          { says: 'There is a road on the other side! It goes up a hill! I have walked up it and down it and up it. I only came down to tell you.', when: [did(`${CROSS}.seventh`)] },
        ],
      },
    ],
    things: [
      { id: 'rope', name: 'The ferry rope', use: 'Lay a hand on it', text: [
        { says: ['It is as thick as your wrist, and hums. In the middle, where nobody can look at it closely, there are more ends sticking out of it than there ought to be.'] },
        { says: ['One piece is lighter than the rest, and has a splice in it as long as an arm. Half of it goes over and under, and half goes under and over. It is as strong as the bank.'], when: [did(`${CROSS}.rope`)] },
      ] },
      { id: 'lantern', name: 'The far lantern', use: 'Read the plate', text: [{ says: ['“LIGHT BOTH OR NEITHER.” Below it somebody has scratched, small and exact, “He forgets.” And below that somebody has scratched, “I do not.”'] }] },
      { id: 'stove', name: 'The stove by the landing', use: 'See what is on it', text: [{ says: ['The soup of the one stands on the left and the bowl of the other on the right. Between them there is room for yours.'] }] },
    ],
    changed: [{ id: 'newRope', when: [did(`${CROSS}.rope`)] }],
  },

  {
    id: HERON,
    standing: [
      [did(`${HERON}.nets`)],
      [did(`${HERON}.boat`), did(`${HERON}.breath`)],
      [did(`${HERON}.hull`)],
      [did(`${HERON}.supper`), did(`${HERON}.water`)],
    ],
    people: [
      {
        id: 'yan', name: 'Yan Popo', who: 'The net mender.', look: 'oldWoman', hours: [6, 19], offers: [`${HERON}.nets`],
        lines: [
          { says: 'Hold this. No, tighter. Now you are a nail. Do not talk, nails do not.' },
          { says: 'I leave the end of the row for you. My hands say that it is because they are tired.', when: [did(`${HERON}.nets`), days('yan', 3)] },
        ],
        asks: [{ id: 'otter', ask: 'Ask about the otter', says: 'She takes one fish out of every net. She has done so for nine years. When a net comes up with nothing missing, we go and look for her.' }],
      },
      {
        id: 'zhao', name: 'Zhao Mu', who: 'The boat builder. He is talking, but not to you.', look: 'townsman', hours: [6, 20], offers: [`${HERON}.hull`],
        works: [{ is: 'craft', craft: 'boats', when: [did(`${HERON}.nets`)], says: 'You may use the bench. If you hear me say something, it was to the plank.' }],
        lines: [
          { says: 'There, now. There. Round you come. Who is that? Tell them that we are busy.' },
          { says: 'She sits well. I look at her in the morning, when you are not here. I hope that this is all right. One gets used to them.', when: [did(`${HERON}.hull`)] },
          { says: 'A sail, a tank, a lamp for the bow. One of them makes her quicker. One makes her heavier, and one makes her vain. Bring me the pieces, and I shall ask her which she would like.', when: [did(`${HERON}.hull`), days('zhao', 3)] },
        ],
      },
      {
        id: 'chai', name: 'Chai Rong', who: 'The head of the boats.', look: 'townsman', offers: [`${HERON}.boat`, `${HERON}.water`, `${HERON}.circle`],
        lines: [
          { says: 'Seventy people, thirty boats, one bell. Four boats leak. If you can hold a needle, see Yan Popo. If you cannot, mind the ropes.' },
          { says: 'You can keep quiet in a boat. There are people born here who cannot. Take the old skiff, if you want to be over by the reeds. Bring her back dry.', when: [{ standing: 1 }] },
          { says: 'You have been round all six, then. The old man with the cabbages is my uncle. We have told him about the war. He says that he will believe it when somebody comes for him.', when: [did(`${HERON}.water`)] },
          { says: 'It came up dry. Yes. My father’s did as well. He hung it up over the stove, and never talked about it, and he never let down a net in an east wind again. Was it blowing from the east?', when: [did(`${HERON}.circle`)] },
        ],
      },
      {
        id: 'eel', name: 'Little Eel', who: 'She dives. She teaches, too, if you do as you are told.', look: 'childGirl', hours: [8, 19], offers: [`${HERON}.breath`, `${HERON}.supper`],
        lines: [
          { says: 'How long can you stay down? No, say it really.' },
          { says: 'You are allowed in the deep part now. I told the others. If you drown, it is my fault, so do not.', when: [did(`${HERON}.breath`)] },
          { says: 'Did you see her? The snail? By the fifteenth? She is called Aunt.', when: [did(`${HERON}.breath`), days('eel', 3)] },
        ],
      },
      {
        id: 'grandfather', name: 'Grandfather Chai', who: 'He no longer goes out. He knows why.', look: 'oldMan', offers: [`${HERON}.street`],
        lines: [
          { says: 'I sit here and look at it. It looks at me. We have come to an arrangement.' },
          { says: 'You have a boat of your own. Go out by yourself, once, and stop in the middle. After that you will either never sit still again, or never do anything else.', when: [did(`${HERON}.hull`)] },
          { says: 'A hundred and forty houses. I have been telling them over. I was only ever over the seventh. It was enough. There was a cup on the windowsill.', when: [did(`${HERON}.street`)] },
        ],
      },
      {
        id: 'dan', name: 'Host Dan', who: 'He has the eating house on the middle jetty. Sometimes he has it a little under it.', look: 'host', serves: ['restaurant', 'market'],
        lines: [
          { says: 'It is fresh. It is so fresh that it has not been told yet.' },
          { says: 'All three of them have been in to ask me what you like. I said soup. Do not contradict me, I had to say something.', when: [did(`${HERON}.supper`)] },
        ],
      },
      {
        id: 'cao', name: 'Fishwife Cao', who: 'She sells on the jetty until it is gone.', look: 'stallholder', hours: [5, 13], serves: ['trade'], goods: ['stream_minnow'],
        lines: [
          { says: 'MINNOW! Minnow, all alive! Not that one. That one was yesterday, that one is for the heron. MINNOW! Well? Are you buying, dear, or are you a heron?' },
          { says: 'You bring me a fish like that, at that hour, and you want to know if it is large? Everybody comes and asks me whether it is large. It is a fish, dear. It is just right for a fish.', when: [did(`${HERON}.boat`)] },
        ],
      },
    ],
    things: [
      { id: 'slipway', name: 'The slipway', use: 'Look at the boats', works: [{ is: 'boat', when: [did(`${HERON}.hull`)] }], text: [
        { says: ['There are three boats on it: one almost done, one just begun, and one which is a pile of planks that he says good morning to.'] },
        { says: ['Yours lies at the end, on her own post. There is an eye painted on each side of the bow. When you come down the steps she is always turned a little your way. It is the current.'], when: [did(`${HERON}.hull`)] },
      ] },
      { id: 'pots', name: 'Three floats in your colour', use: 'See to the crab pots', hidden: { until: [did(`${HERON}.hull`)], hint: 'Floats bob off the jetty, each family’s in a colour of its own. There is room for a few more.' }, works: [
        { is: 'leave', kind: 'pot', as: 'potNorth', label: 'See to the pot by the reeds' }, { is: 'leave', kind: 'pot', as: 'potMiddle', label: 'See to the pot off the jetty' }, { is: 'leave', kind: 'pot', as: 'potDeep', label: 'See to the pot in the deep water' },
      ], text: [{ says: ['Three floats. They are painted your colour, by five children, and so is a good deal of the jetty.'] }] },
      { id: 'reeds', name: 'The reed beds', use: 'Look into the reeds', works: [{ is: 'raw', raw: 'lakeReed' }], text: [{ says: ['They are higher than you are, and everything in them has stopped talking.'] }] },
      { id: 'jetty', name: 'The end of the long jetty', use: 'Sit down', text: [{ says: ['A row of herons, and then a place, and then more herons.'] }], seat: 'It is not light yet. Water slaps under the boards. On your left somebody with long legs shifts from one to the other.' },
      { id: 'nets', name: 'The net yard', use: 'Walk between the nets', text: [{ says: ['Nets, row behind row, hung up like the washing of a family of ghosts. Every one has a round hole in it, neatly hemmed.'] }] },
    ],
    changed: [{ id: 'ownBoat', when: [{ owns: 'boat' }] }],
  },

  {
    id: WHISKER,
    people: [
      {
        id: 'liang', name: 'Priest Liang', who: 'He looks after the whisker. It is a carp’s.', look: 'monk', serves: ['feast'], offers: [`${WHISKER}.beacon`, `${WHISKER}.still`, `${WHISKER}.proofs`, `${WHISKER}.rain`],
        lines: [
          { says: 'You have come about the whisker. It is a carp’s. I say so at once, because people will stand there and look at me.' },
          { says: 'The whole lake went up by a hand last night, and I spilt my tea. Carp are very sociable at this time of year.', when: [did(`${WHISKER}.still`)] },
          { says: 'I lose a proof or two every evening now. I have never slept better. I only wish that it would not turn round.', when: [did(`${WHISKER}.proofs`)] },
          { says: 'You must not tell me what it was like. You may tell me whether it was polite.', when: [did(`${WHISKER}.landed`)] },
          { says: 'I know that you have been down there. I felt it. It was like somebody taking off a boot. I have had to buy a new carp book, a larger one.', when: [did(`${WHISKER}.groove`)] },
        ],
        asks: [
          { id: 'golden', ask: 'Ask about Old Whiskers, the golden carp', says: 'He lives at the weir. He is very fierce, and very large, and when the wind is from this side he goes under a stone, and stays there.' },
          { id: 'line', ask: 'Ask what he made of the dry line', says: 'I have hung it by the bed. Dry! It is the driest thing in the house. I dried my hands on it this morning before I thought.', when: [{ used: `${HERON}.circle` }] },
        ],
      },
    ],
    things: [
      { id: 'case', name: 'The whisker in its case', use: 'Look through the glass', offers: [`${WHISKER}.leaf`], text: [
        { says: ['A long black thing, thick at one end, lying on blue cloth. It points inland, at the hills. The card says “CARP”, and has been written out again quite recently, with more pressure.'] },
        { says: ['It is pointing out at the lake. The cloth has been smoothed all round it, as one straightens the bed of somebody who tosses.'], when: [did(`${WHISKER}.still`)] },
      ] },
      { id: 'steps', name: 'The steps into the lake', use: 'Look at the marks', offers: [`${WHISKER}.offering`], text: [{ says: ['Paper boats are folded ready on the top step, under a stone. On the wall are the heights of the water, year by year. In one year somebody has only drawn an eye, and gone in.'] }] },
      { id: 'point', name: 'The end of the point', use: 'Sit down at the end', offers: [`${WHISKER}.landed`], text: [{ says: ['Bare rock, and then lake, on three sides. There is nothing else to look at, and you look at it.'] }], seat: 'The rock is wet. In bad weather the rain gets here first, and you can hear it come, all the way across.' },
      { id: 'groove', name: 'Something under the point', use: 'Feel for it', hidden: { until: [{ sense: 135 }, did(`${WHISKER}.still`)], hint: 'Now and then, below the point, stone knocks on stone, twice, and all the paper boats turn round.' }, offers: [`${WHISKER}.groove`], text: [{ says: ['There is a ring of stones down there. One of them is smooth.'] }] },
    ],
  },

  {
    id: ROOFS,
    people: [
      {
        id: 'shuYin', name: 'Shu Yin', who: 'She rows out from Reed Landing with the oil. She has never told anybody.', look: 'youthFemale', hours: [15, 8], seen: [did(`${ROOFS}.lamp`)], offers: [`${ROOFS}.rhythm`],
        lines: [
          { says: 'It is four hours’ rowing for one lamp. If I told them that at home, they would tell me what it comes to in lamps.' },
          { says: 'He was my mother’s father. He came up here for one night, when the water was high, to see to a tile. He said that he had never been able to hear himself think before.', when: [days('shuYin', 2)] },
          { says: 'You put the leaves together. I used to dust round them. Read me the part about the kettle again.', when: [did(`${ROOFS}.sutra`)] },
          { says: 'It has stopped going down. I came on the sixth day, and it had not gone down. I could not see the wall. I sat and looked at where it was. It was very still. I am not sure what I think. I have brought eggs.', when: [chose(`${SLUICE}.mend`, 'mend')] },
        ],
        asks: [
          { id: 'finished', ask: 'Ask whether he ever finished the wall', says: 'The last line is at the height of your knee. He was not a man to waste the bottom of a wall. I think that he only stopped to look for a pen.' },
        ],
      },
    ],
    things: [
      { id: 'ridge', name: 'The first roof', use: 'Look along the ridges', offers: [`${ROOFS}.roofs`], text: [{ says: ['Six ridges, one behind the other, like people wading. The tiles are good ones. There is a small clay dog on the end of this one, sitting up to the neck in the lake, on guard.'] }] },
      { id: 'lamp', name: 'The lamp in the window', use: 'Look at the flame', offers: [`${ROOFS}.lamp`], text: [
        { says: ['It is burning, and the glass has been cleaned. Beside it lies a pair of scissors, for the wick. They are open, as you leave them when you will be back directly.'] },
        { says: ['It is burning. The flame leans over a little when you come in, towards the door, and then stands up. There is a second jar of oil next to hers now, and it has your name on it.'], when: [did(`${ROOFS}.lamp`)] },
      ] },
      { id: 'dryRoom', name: 'The dry room', use: 'Look round', offers: [`${ROOFS}.dryLeaf`], text: [
        { says: ['A bed, made. A kettle on the table. A chair which has been sat in. Nothing in here looks as if it were waiting. It looks as if it were just going to put the tea on.'] },
      ], seat: 'It is a warm room in the middle of a lake, and nobody in the world can knock.' },
      { id: 'wallOfWriting', name: 'The wall of writing', use: 'Look at the wall', offers: [`${ROOFS}.notes`], hidden: { until: [did(`${ROOFS}.roofs`)], hint: 'The stairs go down from here into the lake. On some mornings they go down further.' }, text: [
        { says: ['It begins under the ceiling, in large letters, and it gets smaller as he sees how much there will be.'] },
        { says: ['One line, half way down, you had not seen before. “If you are reading this standing on the floor, it is the sixth day, and you ought to go up.”'], when: [did(`${ROOFS}.notes`)] },
      ] },
      { id: 'waterStair', name: 'The stair into green water', use: 'Look down', hidden: { until: [did(`${ROOFS}.notes`)] }, offers: [`${ROOFS}.stair`, `${ROOFS}.chair`, `${ROOFS}.door`, `${ROOFS}.wall`], text: [{ says: ['The treads go on under the water, one after the other, dry-looking. A fish comes up them as far as the landing, sees you, and goes back down for something it has forgotten.'] }] },
      { id: 'sevenLeaves', name: 'The dry floor, by the lamp', use: 'Lay the leaves down', hidden: { until: [{ set: 'waterLeaves', of: 7 }] }, offers: [`${ROOFS}.sutra`], text: [
        { says: ['There is just room on the floor for seven sheets, if you move the chair.'] },
        { says: ['They lie as you left them, and the river runs across from side to side. The clay dog on the roof has come in. No. It is only the shadow of the kettle.'], when: [did(`${ROOFS}.sutra`)] },
      ] },
      { id: 'breathingWall', name: 'The wall that breathes', use: 'Ask it to stop', hidden: { until: [{ realm: 4 }, did(`${ROOFS}.wall`)], hint: 'You know now how it is done. You are not yet somebody who could do it alone.' }, text: [{ says: ['You ask. The wall holds its breath, and in the same moment you have the whole of the lake on your shoulders, and it is not heavy so much as large.', 'For as long as you can bear it the street stands dry. Water runs off a hundred and forty roofs. A door bangs. A clay dog drips.', 'Then you give it back.'] }] },
    ],
  },

  {
    id: PADDLE,
    standing: [
      [did(`${PADDLE}.cargo`), days('tong', 2)],
      [did(`${PADDLE}.papers`), did(`${PADDLE}.week`)],
      [did(`${PADDLE}.backroom`), did(`${PADDLE}.ropewalk`)],
      [did(`${PADDLE}.seat`)],
    ],
    people: [
      {
        id: 'ning', name: 'Clerk Ning', who: 'The toll clerk. He is fairly sure.', look: 'scholar', hours: [6, 23], serves: ['ferry'], offers: [`${PADDLE}.papers`, `${PADDLE}.backroom`, `${PADDLE}.signfor`, `${PADDLE}.leaf`],
        lines: [
          { says: 'One moment. I am just writing down that you are here. How are you spelled?' },
          { says: 'Does it hum in here, to you? Since the spring. The doctor says that it is my nerves. I did not know that nerves had wings.', when: [days('ning', 2)] },
          { says: 'It has stopped humming. I ought to be glad. I have got a clock.', when: [did('azureFoothills:yusBeeCliff.colonies')] },
          { says: 'I signed it. Twice. Two of them stopped raising their scarves to me, and the porters have begun to. I am keeping a tally.', when: [chose(`${PADDLE}.backroom`, 'clerk')] },
          { says: 'The room is empty. I did not ask. I have written, ‘Empty’. I should have liked to write something before it.', when: [chose(`${PADDLE}.backroom`, 'traders')] },
        ],
      },
      {
        id: 'tong', name: 'Tong Dali', who: 'The head of the porters.', look: 'porter', serves: ['board'], offers: [`${PADDLE}.cargo`, `${PADDLE}.week`, `${PADDLE}.race`, `${PADDLE}.seat`],
        lines: [
          { says: 'From the knees. Everybody says so, and nobody says which way. Up. From the knees, up.' },
          { says: 'You carry like somebody who has dropped something once. That is the only sort I hire.', when: [did(`${PADDLE}.cargo`)] },
          { says: 'I have got the board up in my kitchen. The race board. ‘First.’ My wife says that it is only a word. I said, read it again.', when: [did(`${PADDLE}.seat`)] },
        ],
        asks: [
          { id: 'clerk', ask: 'Ask how he gets on with the clerk', says: 'He counts what we carry, and we carry what he counts. If you are friends with both of us, do not sit us at the same table. We might find out that we agree.' },
        ],
      },
      {
        id: 'yue', name: 'Cook Yue', who: 'She has the eating house.', look: 'townswoman', serves: ['restaurant', 'market'],
        lines: [
          { says: 'Porters eat first, then boatmen, then whoever is still here. You are still here.' },
          { says: 'I have heard you shouting ‘buns’ on the quay. I do not make buns. But since then people come in and ask for them, and look so sad. Did you smell them as well?', when: [did(`${PADDLE}.bun`)] },
        ],
        asks: [{ id: 'race', ask: 'Ask who won the last race', says: 'I did. It was a very full house.' }],
      },
      {
        id: 'qian', name: 'Qian Shan', who: 'The rope maker. She walks backwards for a living.', look: 'washerwoman', hours: [6, 19], offers: [`${PADDLE}.ropewalk`],
        works: [{ is: 'craft', craft: 'boats', pieces: ['boats.rope'], when: [{ craft: 'boats', rank: 1 }], label: 'Twist rope' }],
        lines: [
          { says: 'I have walked to the capital and back, in this room, about four times. I could not tell you what it is like. I was facing the other way.' },
          { says: 'You did not look round. I had the bucket in my arms and my hand over my mouth.', when: [did(`${PADDLE}.ropewalk`)] },
        ],
      },
      {
        id: 'scarf', name: 'A trader with a scarf', who: 'From Blackwind Marsh. All that you see is eyes.', look: 'merchant', hours: [7, 18], comes: { oneIn: 7 }, serves: ['trade'], goods: ['bloodvine', 'toad_venom', 'marsh_venom_talisman'],
        lines: [
          { says: 'You are looking at the scarf. It is for the smell. No, not ours. Yours. You none of you smell of anything. It is horrible.' },
          { says: 'You opened some boxes, one hears. We do not mind. We should only have liked to be there. People’s faces are so interesting when one can see the whole of them.', when: [did(`${PADDLE}.backroom`)] },
          { says: 'I have shown you mine and you have not said anything. So now I do not know whether it is a nice one.', when: [days('scarf', 3)] },
        ],
      },
      {
        id: 'waiting', name: 'Somebody with a bundle', who: 'They would not dream of asking.', look: 'oldWoman', hours: [6, 20], comes: { oneIn: 2 }, offers: [`${PADDLE}.passengers`],
        lines: [
          { says: 'I am only looking at the boats. Is that one yours? It is a very kind-looking boat.' },
          { says: 'You must not think that I come here on purpose, on the days when you do.', when: [did(`${PADDLE}.passengers`)] },
        ],
      },
      {
        id: 'bun', name: 'A woman with a tray of buns', who: 'She is calling them out at the top of her voice. Nobody turns round.', look: 'stallholder', hours: [10, 16], faint: true, seen: [FEATHER], offers: [`${PADDLE}.bun`],
        lines: [
          { says: 'Buns! Oh. You looked. Do you know, I had almost given up on the looking.' },
          { says: 'They sniffed! All of them, when you called. I had to go and sit down behind the crane.', when: [did(`${PADDLE}.bun`)] },
        ],
      },
    ],
    things: [
      { id: 'scales', name: 'The great scales', use: 'Step on', text: [{ says: ['You weigh two sacks of rice, one goose and a hinge. A porter calls it out across the whole landing, and somebody else writes it down.'] }] },
      { id: 'raceBoard', name: 'The race board', use: 'Read the board', text: [
        { says: ['Eleven years of names, in gold. At the very bottom, each year, in chalk: “The Porters. Went round.”'] },
        { says: ['The last line is in gold, and still a little wet, and there are nine names in it. Yours is spelled as Clerk Ning spells it.'], when: [did(`${PADDLE}.seat`)] },
      ] },
      { id: 'office', name: 'The harbour office', use: 'Look at the wall', text: [{ says: ['Drawings, from the floor up, each stamped RECEIVED. A crate, with a face. A crate, on fire. A very large person carrying a very small crate, with an arrow, and in the clerk’s own writing: “accurate”.'] }] },
    ],
    changed: [{ id: 'raceGold', when: [did(`${PADDLE}.seat`)] }],
  },

  {
    id: CANES,
    standing: [
      [did(`${CANES}.sound`), days('ming', 2)],
      [did(`${CANES}.flute`), did(`${CANES}.road`)],
      [did(`${CANES}.fence`), did(`${CANES}.street`)],
      [did(`${CANES}.stay`)],
    ],
    people: [
      {
        id: 'ming', name: 'Elder Zhu Ming', who: 'She keeps the jar of beans.', look: 'oldWoman', offers: [`${CANES}.sound`, `${CANES}.road`, `${CANES}.stay`],
        lines: [
          { says: 'You have come in by the right way, then. We always say so. There is only one.' },
          { says: 'They have begun on the lanterns, as far as the third bend. One stall. He sells string. I go and look at it in the evenings, and nobody has come yet, and I go home, and I do not know whether I am relieved.', when: [chose(`${CANES}.road`, 'white')] },
          { says: 'We have put in a new row of canes on that side. The wood is very quiet now. My sister’s boy has gone. He left by the gate, in the middle of the day, and he had combed his hair.', when: [chose(`${CANES}.road`, 'black')] },
          { says: 'There is a gate now, and a list of who opens it. It took us four evenings to write the list. I have not been so happy since the great quarrel about the pig.', when: [chose(`${CANES}.road`, 'both')] },
          { says: 'You live here. I keep having to remember that I need not be polite. Your chimney wants doing.', when: [{ standing: 4 }] },
        ],
        asks: [
          { id: 'tune', ask: 'Ask whether she minds your playing', says: 'That tune of yours. When you play it in the wood I find that I have turned round. At my age! We talked about it. We should be grateful if you taught it to nobody.', when: [{ realm: 3 }, { has: 'bamboo_flute' }] },
          { id: 'why', ask: 'Ask what they left the world for', says: 'My grandmother said that it was too loud. My grandfather said that it was the taxes. They never settled it, so we kept both.' },
        ],
      },
      {
        id: 'qing', name: 'Zhu Qing', who: 'She makes flutes.', look: 'townswoman', offers: [`${CANES}.flute`, `${CANES}.marshside`],
        works: [{ is: 'craft', craft: 'bamboo', teaches: true, when: [did(`${CANES}.sound`)], says: 'Mats, screens, baskets, flutes. It is all the same plant. You only have to find out which it would rather be.' }],
        lines: [
          { says: 'Do not tell me what you want to play. Hold it, and I shall see where your fingers go.' },
          { says: 'You blow a little hard. You will stop when you have nobody left to convince.', when: [did(`${CANES}.flute`)] },
        ],
        asks: [
          { id: 'five', ask: 'Ask how many tunes there are', says: 'Five that I know of. Ours is one. One has got stuck at a ferry. One you hear in a pool, when there is weather. One is whistled at night, to geese, and one is hummed by a man in an inn who does not know that he does it.', when: [did(`${CANES}.flute`)] },
          { id: 'fight', ask: 'Ask whether one can fight with a flute', says: 'You can hit somebody with it. Once. Then you have two very short flutes.' },
        ],
      },
      {
        id: 'lan', name: 'Zhu Lan', who: 'She weaves, and she throws.', look: 'townswoman', hours: [6, 20], offers: [`${CANES}.pattern`, `${CANES}.wall`],
        lines: [
          { says: 'Did a basket hit you? Brown, with a lid? I am sorry. Was it a good hit?' },
          { says: 'There is a stool at the chink now, and we take turns. Yesterday I heard a man tell a donkey about his marriage. I wove a whole lid and never looked down.', when: [did(`${CANES}.wall`)] },
          { says: 'The singer’s line? So that is where it had got to! I sang it over the wall for years. One does not think that anything lands.', when: [did(`${CROSS}.song`)] },
        ],
      },
      {
        id: 'grandfather', name: 'Grandfather Zhu', who: 'He would like to see a street.', look: 'oldMan', offers: [`${CANES}.street`],
        lines: [
          { says: 'You have come from outside. Tell me. When two people walk along it, a street, and they meet: who moves?' },
          { says: 'They both do! Did you see? They both moved, to the same side, and then to the other, and then they laughed. I would have walked there twice for that.', when: [did(`${CANES}.street`)] },
          { says: 'Sprout asks me every evening what a street is. I tell her something different each time. All of it is true. There was so much of it.', when: [did(`${CANES}.street`), days('grandfather', 4)] },
        ],
      },
      {
        id: 'sprout', name: 'Sprout', who: 'She is six, and has a job.', look: 'childGirl', hours: [7, 19], offers: [`${CANES}.fence`],
        lines: [
          { says: 'I cannot come out. I am a fence.' },
          { says: 'Open or shut? You have to say it. If you only walk through I do not get to do it.', when: [chose(`${CANES}.fence`, 'gate')] },
          { says: 'I can write ‘fence’ and ‘no’ and ‘cabbage’. I have written them where they belong. The cabbage took all morning.', when: [chose(`${CANES}.fence`, 'school')] },
        ],
      },
    ],
    things: [
      { id: 'grove', name: 'The grove', use: 'Sit down among the canes', offers: [`${CANES}.grove`], works: [{ is: 'raw', raw: 'thinCane' }], text: [{ says: ['Green light, and nine thousand voices. A leaf comes down, turning, and it takes so long about it that you have time to change your mind about several things.'] }], seat: 'The wind goes through all of it at once, and then through you, as though you had been planted here in the spring.' },
      { id: 'jar', name: 'The jar of beans', use: 'Look at the handle', text: [
        { says: ['One handle, worn to the thickness of a finger. Thirty autumns, forty hands. You put your hand in to the wrist, so that nobody sees what you let go of. They all hear it, though, and a black one sounds just like a white one. They have tried.'] },
        { says: ['There is a button at the bottom that nobody takes out any more. They have agreed that it counts as a yes.'], when: [did(`${CANES}.stay`)] },
      ] },
      { id: 'house', name: 'The last house in the row', use: 'Look at the door', works: [{ is: 'house' }], text: [
        { says: ['It has one room, and a door, and an onion bed. Nobody lives in it. Somebody sweeps it.'] },
        { says: ['It is yours. Your name is not on it. Next to the latch somebody has cut, very small, one strand of your own pattern.'], when: [{ owns: 'house' }] },
      ] },
      { id: 'wall', name: 'The wall that the baskets go over', use: 'Put an ear to it', text: [
        { says: ['It is worn smooth in a row of places, at the height of an ear: a tall one, two of about your height, and one quite near the ground.'] },
        { says: ['There is a chink in it now, the width of a cane, with a stool in front of it. You can hear wheels, and somebody’s boots, and a skylark that has nothing to do with either.'], when: [did(`${CANES}.wall`)] },
      ] },
    ],
    changed: [
      { id: 'lanternPath', when: [chose(`${CANES}.road`, 'white')] }, { id: 'newCanes', when: [chose(`${CANES}.road`, 'black')] }, { id: 'villageGate', when: [chose(`${CANES}.road`, 'both')] },
      { id: 'litHouse', when: [{ owns: 'house' }] }, { id: 'earStool', when: [did(`${CANES}.wall`)] },
    ],
  },

  {
    id: CAMPHOR,
    people: [
      {
        id: 'painter', name: 'The painter', who: 'She comes when the light is right. It has not been right yet.', look: 'townswoman', hours: [6, 18], comes: { oneIn: 4 }, offers: [`${CAMPHOR}.painter`],
        lines: [
          { says: 'Do not say that it is beautiful. I know that it is beautiful. It is very little help.' },
          { says: 'I have sold it. No, I have not. I named a price, and he said yes, and I heard myself telling him about the damp.', when: [did(`${CAMPHOR}.painter`)] },
          { says: 'You are in all of them now. I put you in, and then I know how large everything is.', when: [did(`${CAMPHOR}.painter`), days('painter', 4)] },
        ],
        asks: [{ id: 'leaves', ask: 'Ask how many leaves it has', says: 'I counted them once, on one branch. Then the wind came, and I had to begin again, and they were other leaves.' }],
      },
    ],
    things: [
      { id: 'bark', name: 'The worn place in the bark', use: 'Lay your hand on it', offers: [`${CAMPHOR}.first`, `${CAMPHOR}.second`, `${CAMPHOR}.third`, `${CAMPHOR}.fourth`, `${CAMPHOR}.fifth`, `${CAMPHOR}.sixth`, `${CAMPHOR}.seventh`], text: [
        { says: ['A place as large as a hand, worn as smooth as a spoon. It is not one hand’s doing. If you hold yours against it there is a little room left on every side.'] },
        { says: ['It fits. It cannot have changed, so it must be you.'], when: [did(`${CAMPHOR}.seventh`)] },
      ] },
      { id: 'roots', name: 'The steps of its roots', use: 'Look at the ground', offers: [`${CAMPHOR}.found`, `${CAMPHOR}.shoe`, `${CAMPHOR}.wood`], text: [
        { says: ['The roots go down on this side like steps, and people have used them so. In the fourth there is a dent, just right for a heel, from everybody who ever stood there to look up.'] },
      ] },
      { id: 'crown', name: 'Under the crown', use: 'Sit down with your back to it', offers: [`${CAMPHOR}.tell`, `${CAMPHOR}.time`], text: [
        { says: ['It is sixty paces across, and at noon the shade is green. Two villages say that it is in the other one, because of the leaves in autumn.'] },
        { says: ['It has a thing of yours in there, between the wedding and the flood. You sit with your back to it and do not have to say anything.'], when: [did(`${CAMPHOR}.tell`)] },
      ], seat: 'It is growing, there behind you. It is much too slow to feel. You sit up a little straighter every time all the same.' },
      { id: 'further', name: 'Something behind the first scene', use: 'Look again', hidden: { until: [{ sense: 90 }, did(`${CAMPHOR}.first`)], hint: 'The man with the belt turned round once. You have wondered about that.' }, offers: [`${CAMPHOR}.planter`], text: [{ says: ['The man goes off through the grass, holding up his trousers. There is more grass on the left of him than you had noticed.'] }] },
    ],
    changed: [{ id: 'emptyBranch', when: [did(`${CAMPHOR}.shoe`)] }],
  },

  {
    id: STUD,
    standing: [
      [did(`${STUD}.morning`), days('hua', 2)],
      [did(`${STUD}.birth`), did(`${STUD}.rider`)],
      [did(`${STUD}.grown`)],
      [did(`${STUD}.pair`), did(`${STUD}.grey`)],
    ],
    people: [
      {
        id: 'hua', name: 'Niu Hua', who: 'The breeder.', look: 'townswoman', offers: [`${STUD}.birth`, `${STUD}.twins`, `${STUD}.calf`, `${STUD}.grown`, `${STUD}.pair`, `${STUD}.grey`],
        lines: [
          { says: 'Do not stand behind that one. Do not stand in front of that one, either. That one you may lean on.' },
          { says: 'Twenty-three tags. I have put them in the drawer with my mother’s spectacles. I shall want to look at them sometimes.', when: [chose(`${PADDLE}.backroom`, 'breeder')] },
          { says: 'She stood there this morning with her ears up, like a girl at a dance. I have known her for sixteen years. I went and did the buckets.', when: [did(`${STUD}.grey`)] },
          { says: 'You do not need to ask me. You know them. I heard you out there, telling the black one off, and she had it coming.', when: [{ standing: 4 }] },
        ],
        asks: [
          { id: 'cousin', ask: 'Ask about Niu Dazhu at the staff hall', says: 'My cousin. He is afraid of posts. He was born in our third stall, one night when the house was full. He has never been afraid of anything with legs.' },
          { id: 'money', ask: 'Ask what a buffalo costs', says: 'To buy, or to have?' },
        ],
      },
      {
        id: 'jin', name: 'Ma Jin', who: 'A stable hand. He has five sisters, and it is quieter here.', look: 'townsman', hours: [5, 19], offers: [`${STUD}.morning`, `${STUD}.fence`, `${STUD}.buyer`, `${THORN}.eight`],
        works: [{ is: 'craft', craft: 'beasts', when: [did(`${STUD}.morning`)], says: 'Rice and grass, and you put your hand in to see. If you would not eat it, they will not. If you would, there is too much rice in it.' }],
        lines: [
          { says: 'Bucket. Brush. Other bucket. If you ever do it the other way round, they stand there and wait for you to notice.' },
          { says: 'It is the one with the black foot that pulls them out. The posts. I followed her. She has got them all in a row behind the reeds, like a fence.', when: [did(`${STUD}.fence`)] },
        ],
      },
      {
        id: 'tong', name: 'Ma Tong', who: 'A stable hand. He sleeps in the hay, on purpose.', look: 'youthMale', offers: [`${STUD}.brush`, `${STUD}.stray`],
        lines: [
          { says: 'Come and see. She has got a new place where she itches. She has been thinking about it all night.' },
          { says: 'They know the way back. That is what I cannot get over. Their grandmothers told them. How would you say that, in buffalo?', when: [did(`${STUD}.stray`)] },
        ],
      },
      {
        id: 'children', name: 'Three children from Paddyford', who: 'One shouts, one sits, and one has a list.', look: 'childGirl', hours: [9, 17], offers: [`${STUD}.rider`],
        lines: [
          { says: '“We are only looking,” says the one with the list. “We are going to RIDE HIM,” says the one who shouts. The third has sat down.' },
          { says: '“HE COMES WHEN I CALL,” says the loud one. The other two have their hands over their ears. So, as far as he is able to, has the buffalo.', when: [chose(`${STUD}.rider`, 'loud')] },
          { says: '“She is out THERE,” says the loud one. In the far pasture there is a buffalo, and on the buffalo there is a child with a book. “She has been on him since the day before yesterday,” says the careful one. “We take her buns.”', when: [chose(`${STUD}.rider`, 'quiet')] },
          { says: '“He has eaten nine lists,” says the careful one. “I put different things on them, to see. He likes the ones with ‘turnip’.”', when: [chose(`${STUD}.rider`, 'careful')] },
        ],
      },
      {
        id: 'washer', name: 'A man scrubbing a trough', who: 'He used to do the washing-up for eight.', look: 'townsman', hours: [6, 19], seen: [did(`${THORN}.eight`)],
        lines: [
          { says: 'There are nine of us here, and everybody washes their own. I do not know what to do with my hands in the evening.' },
          { says: 'The calf follows me about. I took her once. I put a hand over her nose, so that she should not call. She has forgotten it, I think. I have asked her to tell me if she has not.', when: [days('washer', 3)] },
        ],
      },
      {
        id: 'horseman', name: 'A man with a bridle', who: 'He is waiting for his horse. He does not like to complain.', look: 'townsman', hours: [19, 6], faint: true, seen: [FEATHER], offers: [`${STUD}.rider2`],
        lines: [
          { says: 'They said that they would bring her round at once. I expect that they are busy. Is it raining? I had the impression that it was raining.' },
          { says: 'She goes like water, that horse. We were in the hills before I had put my hat on straight. I came back for it.', when: [did(`${STUD}.rider2`)] },
        ],
      },
    ],
    things: [
      { id: 'wallow', name: 'The wallow', use: 'Look in', text: [{ says: ['Nostrils, in pairs, all along the water. One pair of them belongs to Ma Tong.'] }] },
      { id: 'book', name: 'The stud book', use: 'Find your calf', text: [
        { says: ['Forty years of names, one under the other, with lines between them like roots. “Patience, out of Hurry, by Accident.”'] },
        { says: ['There is your calf, with its new name beside it and your own in the last column. In the corner is a hoof print. It had stepped on the ink pad, and then had wished to see the page.'], when: [did(`${STUD}.grown`)] },
      ] },
      { id: 'ownBuffalo', name: 'Your buffalo', use: 'Say good morning', hidden: { until: [did(`${STUD}.grown`)] }, offers: [`${STUD}.ride`], text: [
        { says: ['It has seen you from the far side of the pasture, and has not hurried, as far as anybody could prove. It puts its forehead against your chest, and you both take a step back.'] },
      ] },
      { id: 'hay', name: 'The hay loft', use: 'Lie down', text: [{ says: ['Below you a whole shed of large animals breathe out. The hay lifts a little. Then they breathe in.'] }], seat: 'It is warm, and it smells of last summer. From time to time a goose looks over the edge to see whether you have finished.' },
    ],
    changed: [{ id: 'eleventhPost', when: [did(`${STUD}.fence`)] }],
  },

  {
    id: THORN,
    people: [
      {
        id: 'kuo', name: 'Doctor Kuo', who: 'The man from the kiln. He is good with fevers.', look: 'oldMan', seen: [did(`${THORN}.pens`)], offers: [`${THORN}.herbalist`, `${THORN}.leaf`, `${THORN}.floor`], serves: ['trade'], goods: ['minor_healing_pill', 'calm_qi_pill', 'spirit_grass_extract'],
        lines: [
          { says: 'Mind the pot. And that pot. That one you may knock over, it is their soup.' },
          { says: 'I walked as far as Paddyford with my pot. Then I noticed that I had been talking to the thorns the whole way, and they had not come. So here I am. One gets used to a hedge.', when: [chose(`${THORN}.herbalist`, 'out')] },
          { says: 'I let myself out with your key, and went and stood in the road. Very fine. Then I came in again. I wanted to know what it was like from this side of the lock.', when: [chose(`${THORN}.herbalist`, 'key')] },
          { says: 'I had breakfast at the stud, and it was excellent. Then I came back. He was my patient, you understand, and he was in the middle of it.', when: [chose(`${THORN}.herbalist`, 'ask')] },
          { says: 'It is a garden now. I have left up the thorns. It saves me a great many conversations.', when: [did(`${THORN}.tall`)] },
        ],
        asks: [
          { id: 'qi', ask: 'Ask whether qi helps with medicine', says: 'It helps you to carry the bag.', when: [did(`${THORN}.herbalist`)] },
          { id: 'cheap', ask: 'Ask about the note that he gave you', says: 'Grass, vinegar, a clean jar. It does one thing, and it does it for a few coins. I have been told by three sects that it lacks ambition.', when: [did(`${THORN}.herbalist`)] },
        ],
      },
      {
        id: 'tall', name: 'The tall one', who: 'He is their leader. Somebody has to hold the list.', look: 'porter', seen: [did(`${THORN}.herbalist`)], offers: [`${THORN}.tall`],
        lines: [
          { says: 'Do not come any nearer. I have a knife. It is here. It was here.' },
          { says: 'I have written to the seven of them to say how I am. Then I tore it up. Then I wrote, ‘Better. Thank whoever fed the dog.’', when: [chose(`${THORN}.tall`, 'nurse')] },
          { says: 'You sat out there all night, and it was cold. I thought: that one is going to arrest me, or else is somebody’s mother.', when: [chose(`${THORN}.tall`, 'wait')] },
          { says: 'My uncle has me painting his gates. It is a lot of gates. He does not say anything. He hands me up the next brush before I ask for it.', when: [chose(`${THORN}.tall`, 'warden')] },
        ],
        asks: [{ id: 'why', ask: 'Ask him why calves', says: 'They come with you. You hold out two fingers, and they come with you. I used to lie there afterwards, and I could still feel it.', when: [did(`${THORN}.tall`)] }],
      },
      {
        id: 'lookout', name: 'The lookout in the alder', who: 'He is watching the road.', look: 'porter', hours: [18, 8],
        lines: [
          { says: '“Nothing on the road!” he calls down. He is telling you. You did not come by the road.' },
          { says: '“That was you, the other night,” says the alder. “I saw your lamp. I thought, if I shout, then he will have to get up, and he has only just gone to sleep.”', when: [did(`${THORN}.pens`)] },
          { says: 'I am a night watchman now, in Reed Landing. I come up here on my evening off. It is the branch. You do not get a branch like this in a town.', when: [did(`${THORN}.tall`)] },
        ],
      },
    ],
    things: [
      { id: 'cutFence', name: 'A trail of small hooves', use: 'Look at the prints', offers: [`${THORN}.prints`], text: [
        { says: ['Small round prints and large flat ones, side by side. Here a large one goes down on its knee. It seems that somebody stopped to tie something, or to stroke it.'] },
      ] },
      { id: 'pens', name: 'Three pens', use: 'Look over the rail', hidden: { until: [did(`${THORN}.prints`)], hint: 'Behind the thorns something says “moo”, and somebody says “shh”.' }, offers: [`${THORN}.pens`], text: [
        { says: ['Calves, and more calves. They have been brushed. In the corner of the last there is a blanket on a nail, with a name on it: “Biscuit”.'] },
        { says: ['Empty, with the gates shut. Runner beans are coming up along the rails.'], when: [did(`${THORN}.tall`)] },
      ] },
      { id: 'drain', name: 'The mouth of a drain', use: 'Look up it', hidden: { until: [did(`${THORN}.prints`)] }, offers: [`${THORN}.drain`], text: [{ says: ['It is dark, and a small light at the end is dark as well, at times, when somebody walks across it. It smells of washing-up.'] }] },
      { id: 'kiln', name: 'The old lime kiln', use: 'Look at the lock', hidden: { until: [did(`${THORN}.pens`)] }, text: [
        { says: ['It is a large lock, and quite new. Next to it, at the height of somebody sitting, a brick has been taken out, and through that a bowl can be passed. The edge has been filed, so that nobody should catch their sleeve.'] },
      ] },
      { id: 'garden', name: 'The herb beds', use: 'Read the labels', hidden: { until: [did(`${THORN}.tall`)] }, text: [{ says: ['“Mint.” “Not mint.” “Ask.” “Good for the chest.” “Good for nothing, but look at it.”', 'Between the second and the third there is a plank, and on the plank, in the tall one’s writing: “I mean it.”'] }] },
    ],
    changed: [{ id: 'herbBeds', when: [did(`${THORN}.tall`)] }],
  },

  {
    id: INN,
    standing: [
      [did(`${INN}.year`), days('ying', 2)],
      [did(`${INN}.wine`), did(`${INN}.evening`)],
      [did(`${INN}.barrel`), days('storyteller', 6)],
      [did(`${INN}.jar`), { craft: 'brewing', rank: 2 }],
    ],
    people: [
      {
        id: 'ying', name: 'Mistress Ying', who: 'The brewer.', look: 'stallholder', serves: ['restaurant'], offers: [`${INN}.wine`, `${INN}.wall`],
        works: [{ is: 'craft', craft: 'brewing', teaches: true, when: [did(`${INN}.wine`)], says: 'Rice, water, and one thing more. Then you leave it alone. I can teach you the first two in a morning.' }],
        lines: [
          { says: 'The step is lower than you think. The roof as well. People come in here bowing.' },
          { says: 'I have not told you how your jar is doing. I have noticed that you have not asked. It is very hard on me.', when: [did(`${INN}.wine`), days('ying', 4)] },
          { says: '“Put it by the door and go away.” Forty years. I thought that it was the last thing she ever said to me, and it was a recipe.', when: [did(`${INN}.barrel`)] },
          { says: 'You have a wine of your own coming on, down there. It wants a name. Do not call it after anybody. They change.', when: [{ standing: 4 }] },
        ],
        asks: [
          { id: 'old', ask: 'Ask how old a wine should be', says: 'It gets better up to the third year. After that it is the same wine, and a better story.' },
        ],
      },
      {
        id: 'chun', name: 'Ying Chun', who: 'The eldest daughter. She would run it exactly like this, only properly.', look: 'townswoman', hours: [8, 23], offers: [`${INN}.barrel`],
        lines: [
          { says: 'Four hundred and eleven jars. Mother says that it is four hundred. That is what I mean.' },
          { says: 'She has moved the whole stack to the door. All of it. She has gone away, as well: she is at my aunt’s. It has not happened since I was born.', when: [did(`${INN}.barrel`)] },
        ],
      },
      {
        id: 'xia', name: 'Ying Xia', who: 'The middle daughter. She would knock through that wall and have music.', look: 'youthFemale', offers: [`${INN}.year`, `${INN}.evening`, `${INN}.bed`], serves: ['bed'],
        lines: [
          { says: 'Did you know that nobody has ever danced in here? Look at that floor. It is crying out.' },
          { says: 'You are a regular now, I am sorry to say. One guess, and when you lose I tell everybody. I tell them kindly.', when: [did(`${INN}.year`), days('xia', 4)] },
          { says: 'What did you hear? On the stairs, with the jugs? I shall tell you mine. The man with the mule can read.', when: [did(`${INN}.evening`)] },
        ],
      },
      {
        id: 'qiu', name: 'Ying Qiu', who: 'The youngest daughter. She would like to try a few things.', look: 'youthFemale', offers: [`${INN}.leaf`, `${INN}.jar`],
        lines: [
          { says: 'Taste this. Do not ask first. If I tell you, you will only taste what I tell you.' },
          { says: 'You are quite right, there is turnip in it. But you finished the cup.', when: [days('qiu', 2)] },
          { says: 'Two spoons each. I dream about it. I have tried with grasshoppers, to get back to it. Do not tell Mother about the grasshoppers.', when: [did(`${INN}.leaf`)] },
        ],
      },
      {
        id: 'storyteller', name: 'The storyteller', who: 'He is nearly at the end.', look: 'scholar', hours: [18, 2],
        lines: [
          { says: 'It is one long story, and I tell a piece of it each night. This is how it begins: there was a woman who had one jar, and she did not know what was in it.' },
          { says: '…so she carried it as far as the river, and there was a ferryman there who said that he would take her over for whatever was in the jar. “But I do not know what it is,” she said. “Then I might be getting a bargain,” said he. Tomorrow: what he got.', when: [days('storyteller', 2)] },
          { says: '…and by now there were four of them, and the goose, and each of the four had looked into the jar when the others were asleep. Not one of them said so. They had all begun to be very kind to each other. Tomorrow I tell you why.', when: [days('storyteller', 5)] },
          { says: '…the robber held it up to his ear. “It is empty,” he said. “Then why have you put it down so carefully?” she said. He had no answer to that. He is the fifth one, from here on. Nearly there now.', when: [days('storyteller', 10)] },
          { says: '…they came over the hill, thirteen of them, and there was a lake where there had not been one. So she sat down. “This is as far as it goes,” she said. Somebody said that he was thirsty. Everybody looked at the jar. It is really very nearly the end.', when: [days('storyteller', 18)] },
          { says: '…it was water, plain water, and it had come so far that they poured it on some rice, so as not to waste it, and forgot about it, and somebody built a roof over it for the time being. You are leaning on the wall. That is the end. I have never told it before. What do I do tomorrow?', when: [days('storyteller', 30)] },
        ],
        asks: [
          { id: 'hum', ask: 'Ask what he was humming', says: 'Was I? I do that between two pieces, to keep the place, like a finger in a book. If you can play it, do. I should like to know how it goes on.', when: [did(`${INN}.bed`)] },
        ],
      },
    ],
    things: [
      { id: 'cellar', name: 'The cellar', use: 'Walk to the back', text: [
        { says: ['Forty paces of jars, with names and years, and a smell that is a kind of drink by itself. Somebody’s wedding is down here, and somebody’s other wedding.'] },
        { says: ['Forty paces of jars, and at the very back, one with your name. You had meant only to look in. You have wiped the dust off with your sleeve, and are telling it about the weather.'], when: [did(`${INN}.wine`)] },
      ], seat: 'It is cool and dark, and four hundred jars are busy doing nothing, all round you, extremely well.' },
      { id: 'ownShelf', name: 'Your own place in the cellar', use: 'See to your jars', hidden: { until: [{ used: `${INN}.wine` }], hint: 'There is a length of bare shelf at the back. The brewer says that it is not bare, it is being kept.' }, works: (['jarOne', 'jarTwo', 'jarThree', 'jarFour', 'jarFive', 'jarSix'] as const).map((as, i) => ({ is: 'leave' as const, kind: 'jar' as const, as, label: `See to the ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][i]} place` })), text: [
        { says: ['There is room for six. It has been scrubbed, and somebody has pushed a wedge under the one end, so that nothing of yours should roll.'] },
      ] },
      { id: 'coolWall', name: 'The wall that is cool on the wrong side', use: 'Lay your hand on it', hidden: { until: [{ sense: 135 }, did(`${INN}.wine`)], hint: 'You are standing at the very back of the cellar, and there is a draught on your neck, and there is nothing behind you.' }, text: [{ says: ['Behind it somebody has just laughed. It was a long time ago.'] }] },
      { id: 'labels', name: 'The wall of old labels', use: 'Read the labels', text: [{ says: ['“The year of the locusts.” “The year with two summers.” “Not for guests.” “For guests.” “Ask me again when I am dead.” That one has been opened.'] }] },
      { id: 'plumTree', name: 'The plum tree in the yard', use: 'Look up into it', works: [{ is: 'raw', raw: 'mountainPlum' }], text: [{ says: ['It bears so well that they have had to prop it up, with a crutch of its own size. It looks like an uncle after dinner.'] }] },
    ],
    changed: [{ id: 'jarsByDoor', when: [did(`${INN}.barrel`)] }],
  },

  {
    id: LOW,
    people: [
      {
        id: 'he', name: 'Widow He', who: 'She is from Goosewater. On the ninth day she brings the others.', look: 'oldWoman', hours: [7, 21], offers: [`${LOW}.marks`, `${LOW}.roof`, `${LOW}.ninth`, `${LOW}.count`],
        lines: [
          { says: 'Come in. That is the kitchen, where you are standing. Mind the step.' },
          { says: 'He pinned it up by the stove, you said? With the baby against it? I should like to hear that again. You need not hurry.', when: [did(`${LOW}.marks`)] },
          { says: 'I sleep here now, one night in nine. I had forgotten the sound of it. You lie there, and it goes ‘lap’ under the floor, and you are six.', when: [did(`${LOW}.roof`)] },
        ],
        asks: [
          { id: 'age', ask: 'Tell her how old you are', says: '“No,” she says, “I mean really.” She laughs. Then she looks at you again, and stops, and pats your hand. “Well,” she says, “eat something.”', when: [{ realm: 3 }, did(`${LOW}.roof`)] },
          { id: 'clerk', ask: 'Ask whether she knows why it broke', says: 'There was a man on the dyke with a lantern who counted us. He was soaked through. One does not count people if a thing has only happened.', when: [did(`${SLUICE}.gates`)] },
          { id: 'town', ask: 'Ask about the three carts', says: 'Roof beams, good ones. They came along the dyke in broad daylight, and nobody was driving them. I mean that everybody was looking the other way so hard that they nearly went into the lake.', when: [chose(`${SLUICE}.gates`, 'town')] },
        ],
      },
      {
        id: 'doorMan', name: 'A man beside a door', who: 'He has not taken his paper.', look: 'oldMan', hours: [7, 21], comes: { oneIn: 3 },
        lines: [
          { says: 'It was a good lock. You could hear it all over the house when somebody came in late.' },
          { says: 'You propped it up straight. I saw. I have oiled the hinge. It would be a shame if he came, and it stuck.', when: [chose(`${LOW}.marks`, 'leave')] },
          { says: 'It is in my hall now, next to the other. I go in by the one, and out by the other. I do not know why that is better. It is.', when: [chose(`${LOW}.marks`, 'bring')] },
          { says: 'I go through it on the ninth day, after her. She says, ‘Wipe your feet.’ We are both of us standing in the lake.', when: [chose(`${LOW}.marks`, 'open')] },
          { says: 'He did get out. You read it yourself, in ink. I have been thinking what I shall say to him. Sixty years. I think I shall say, ‘Supper is cold.’', when: [chose(`${LOW}.count`, 'say')] },
        ],
      },
    ],
    things: [
      { id: 'doors', name: 'Eleven doors', use: 'Read the marks', text: [
        { says: ['Lines, one above the other, and names. You can see the year when somebody shot up like a bean. You can see where two of them stood back to back, and one cheated.'] },
        { says: ['There is rubbing chalk in the cuts now, and in one a new line, quite low, with a name that is not even a year old. They must have held the baby up against it.'], when: [did(`${LOW}.marks`)] },
      ] },
      { id: 'well', name: 'A well with a lid on it', use: 'Look at the lid', offers: [`${LOW}.well`], works: [{ is: 'water', when: [did(`${LOW}.well`)] }], text: [
        { says: ['A wooden lid, and four stones on it, one at each corner.'] },
        { says: ['There is a cup on a hook beside it now. On the lid lies one stone, so that it does not bang.'], when: [did(`${LOW}.well`)] },
      ] },
      { id: 'dyke', name: 'The old dyke', use: 'Sit down on it', text: [
        { says: ['Eleven houses without roofs, standing in water that would not wet your knees. The swallows go in by the windows and out at the top.'] },
        { says: ['Ten houses without roofs, and one with. There is a line of washing beside it, and smoke.'], when: [did(`${LOW}.roof`)] },
      ], seat: 'You breathe in and out, and the water moves a little against eleven doorsteps.' },
    ],
    changed: [{ id: 'raisedHouse', when: [did(`${LOW}.roof`)] }],
  },

  {
    id: SPRING,
    people: [
      {
        id: 'ningSao', name: 'Ning Sao', who: 'She fills the jars for the pagoda.', look: 'townswoman', hours: [5, 12], offers: [`${SPRING}.jars`, `${SPRING}.springs`],
        lines: [
          { says: 'This one leaks, but only when it is cross. Good morning.' },
          { says: 'The grey one asked after you. I know how that sounds. You hear it ring when somebody comes along the path, and yesterday it was not you.', when: [days('ningSao', 3)] },
          { says: 'It sings now. It is a little low. I have moved the small jar up to the front, so that it is balanced.', when: [did(`${SPRING}.outlet`)] },
          { says: 'It was still there this morning. Your thread. I did not look. I only said good morning in that direction.', when: [chose(`${SPRING}.thread`, 'ning')] },
        ],
        asks: [{ id: 'stele', ask: 'Ask about the cup on the stele', says: 'There is a stone in the fields that is meant to call rain. It has a man on it, and a cloud, and a cup, and scholars come and ask me what the cup is for. I tell them. They write down something else.' }],
      },
    ],
    things: [
      { id: 'cup', name: 'The cup on a chain', use: 'Take hold of it', offers: [`${SPRING}.cup`], works: [{ is: 'water' }], text: [
        { says: ['It is of grey stone, and has a chip where everybody’s lip goes. The chain is much newer. Somebody must once have walked away with it, thinking about something else.'] },
      ] },
      { id: 'outlet', name: 'The outlet', use: 'Look into the reeds', offers: [`${SPRING}.outlet`], text: [
        { says: ['The water goes in among the reeds here, and does not come out on the other side. The pool is as quiet as somebody with their mouth full.'] },
        { says: ['It runs, and it sings, low down, always the same few notes and never quite in time.'], when: [did(`${SPRING}.outlet`)] },
      ] },
      { id: 'roof', name: 'The leaning roof', use: 'Sit down out of the wet', offers: [`${SPRING}.rain`], text: [
        { says: ['Four posts, some thatch, and a stone seat. It leans so far to the west that you lean to the east to make up for it.'] },
        { says: ['On either side of the pool stands a disciple of the Azure Cloud with folded hands. “Please do not mind us,” they say, both of them, and look at a frog.'], when: [chose(`${SPRING}.thread`, 'sect')] },
        { says: ['The stone seat has been worn a little by now. It is the shape of you. You have never told anybody why you like it.'], when: [chose(`${SPRING}.thread`, 'nobody')] },
      ], seat: 'If it rains you are in the middle of it and dry. If it does not, you are early.' },
      { id: 'thread', name: 'Something thin, under the pool', use: 'Hold still', hidden: { until: [{ sense: 135 }, did(`${SPRING}.outlet`)] }, offers: [`${SPRING}.thread`], text: [{ says: ['It is hardly there at all, and it has been hardly there for longer than the hills.'] }] },
    ],
    changed: [{ id: 'politeDisciples', when: [chose(`${SPRING}.thread`, 'sect')] }],
  },

  {
    id: SLUICE,
    people: [
      {
        id: 'duo', name: 'Warden Duo', who: 'The dyke warden, as his father was, and his grandfather, up to a point.', look: 'oldMan', offers: [`${SLUICE}.gates`, `${SLUICE}.tunnels`, `${SLUICE}.highwater`, `${SLUICE}.second`],
        lines: [
          { says: 'You hear it, before you see it. If you hear it on both sides, run.' },
          { says: 'They read it standing up. Nobody has said a word to me since, and there is a new pair of boots on my step every ninth day. I have six pairs. They do not all fit.', when: [chose(`${SLUICE}.gates`, 'town')] },
          { says: 'She waves to me now, from down there. She did not use to. I do not know what is in that book, and I wave back, and I feel as if I had been let off something.', when: [chose(`${SLUICE}.gates`, 'widow')] },
          { says: 'I have oiled the drawer. So that it does not stick, if anybody should want it. I have not looked. I have only oiled it.', when: [chose(`${SLUICE}.gates`, 'keep')] },
          { says: 'Four names. And under them the marks of all those hands, and I have painted over those every spring for thirty years. I always wondered why the wheel felt rough just there.', when: [chose(`${SLUICE}.second`, 'wheel')] },
          { says: 'It is so quiet. I lie there and listen for it. All my life I have been swearing at that lake, and now it stands there like a dish.', when: [chose(`${SLUICE}.mend`, 'mend')] },
          { says: 'Every spring, two people. I have cut it into the door post. The one is me. I have left room.', when: [chose(`${SLUICE}.mend`, 'leave')] },
        ],
        asks: [
          { id: 'grandfather', ask: 'Ask what his grandfather did', says: 'He let it out of the middle before he had given it anywhere to go. He was on the roof of the mill for two days. He took up painting.' },
        ],
      },
      {
        id: 'clerk', name: 'A man with a dark lantern', who: 'He walks up and down on the dyke and counts.', look: 'scholar', hours: [19, 6], faint: true, seen: [FEATHER], offers: [`${SLUICE}.counting`],
        lines: [
          { says: '…thirty-nine, forty. I beg your pardon. Were you there already, or are you new? Then I shall have to begin again.' },
          { says: 'Good evening. I am only out for the walk. It is a fine dry dyke. I had never noticed that there was a view.', when: [did(`${SLUICE}.counting`)] },
        ],
      },
    ],
    things: [
      { id: 'wheels', name: 'Three wheels', use: 'Look at the wheels', text: [
        { says: ['LAKE. MARSH. MIDDLE. Under each hangs a card in the warden’s writing. The third card says “NOT FIRST”, and underneath, “NOT SECOND”.'] },
        { says: ['LAKE. MARSH. MIDDLE. On the rim of the third there are four names, cut with a bread knife.'], when: [chose(`${SLUICE}.second`, 'wheel')] },
      ] },
      { id: 'mouth', name: 'The mouth of the tunnels', use: 'Listen', offers: [`${SLUICE}.bronze`], text: [
        { says: ['Bricks, and a wet breath coming out of them. Something goes “tick” a long way in, and something larger goes “tock”.'] },
        { says: ['At a certain hour it lets out one long low note. From somewhere over by the stud, very faintly, it is answered.'], when: [did(`${STUD}.grey`)] },
      ] },
      { id: 'marksOnWall', name: 'The water marks on the office wall', use: 'Look how high it came', hidden: { until: [did(`${SLUICE}.gates`)], hint: 'There is a door down there that says OFFICE, and it is under water to the handle.' }, text: [{ says: ['The lines go up to the ceiling, with a date at each. The top one is in a different hand, very steady. “Here at the second bell. Everybody out.”'] }] },
      { id: 'lakeGate', name: 'The lake gate', use: 'Feel under the slime', hidden: { until: [{ sense: 90 }, did(`${SLUICE}.gates`)], hint: 'It is an old oak gate, very slimy. It is older than oak ought to get.' }, offers: [`${SLUICE}.lines`, `${SLUICE}.mend`], text: [
        { says: ['There is something under the slime, as fine as a hair, and warm.'] },
        { says: ['It has been scrubbed, and the lines go round it like the rings in a tree. Now that you know them, you wonder how you could ever have taken it for a gate.'], when: [did(`${SLUICE}.lines`)] },
      ] },
    ],
    changed: [{ id: 'bootsOnStep', when: [chose(`${SLUICE}.gates`, 'town')] }],
  },

  {
    id: DROVER,
    people: [
      {
        id: 'drover', name: 'The goose drover', who: 'He is one short.', look: 'oldMan', hours: [20, 24], faint: true, offers: [`${DROVER}.walk`, `${DROVER}.nights`, `${DROVER}.gate`],
        lines: [
          { says: '…fifty-seven, fifty-eight, fifty-nine. Good evening! You are not a goose, by any chance?' },
          { says: 'There you are. I said to them, that one will be along. They do not believe a word I say. Look at their necks.', when: [did(`${DROVER}.walk`)] },
          { says: 'My knee is so well, these days. I ought to have come out here years ago.', when: [did(`${DROVER}.nights`)] },
          { says: 'Paddyford? Millrace? I do not mind. You choose. I have been thinking, you know, about what you did not say. It was very well put.', when: [chose(`${DROVER}.gate`, 'walk')] },
          { says: 'I only came as far as the gate, to say that there are sixty. She bites them all into line. My daughter puts out a bowl. I thought that you would like to have it from me.', when: [chose(`${DROVER}.gate`, 'tell')] },
        ],
        asks: [
          { id: 'road', ask: 'Ask who the rest of them are', says: 'You see them too, now, don’t you? All of them, on the road. Nod. They like it if one nods. That one in front was a king of something, and he is ever so shy.', when: [{ realm: 4 }] },
          { id: 'whistle', ask: 'Ask him what he whistles', says: 'That? That is only so that they know which of the noises is me. High, high, low, high, and then up, as if you had seen somebody. If you play it on a clear night, they will come. I cannot promise that I will.', when: [did(`${DROVER}.walk`)] },
          { id: 'daughter', ask: 'Ask about his daughter', says: 'In Goosewater, by the inn. She leaves a light over the door. I have told her that it is a waste of oil. She never answers. She only turns it up.', when: [did(`${DROVER}.nights`)] },
          { id: 'others', ask: 'Ask whether there are others like him', says: 'Like me? With geese? No. There is a girl who is for ever on that ferry, and a man on the dyke who does sums. There is one at the stud who wants his horse, and a woman with buns, in the middle of the day, poor thing. Your feather knows them. They are not difficult.', when: [did(`${DROVER}.walk`), days('drover', 2)] },
        ],
      },
    ],
    things: [
      { id: 'road', name: 'The meadow road', use: 'Look at the grass', text: [
        { says: ['By day it is a road with a meadow on each side. The grass has been trodden down in a stripe as wide as sixty geese. There are no droppings.'] },
        { says: ['The stripe goes as far as Goosewater now, and through the gate, and does not come back out.'], when: [chose(`${DROVER}.gate`, 'tell')] },
      ] },
      { id: 'white', name: 'A white feather on the gate', use: 'Look at it', offers: [`${DROVER}.sixtieth`], hidden: { until: [did(`${DROVER}.walk`)] }, text: [
        { says: ['It has been stuck into a crack by the wind, or not by the wind. It is real enough, and it is much whiter than yours. The innkeeper at Goosewater keeps a white goose. He will tell you so himself, with his sleeve pulled down over the bandage.'] },
      ] },
    ],
  },

  {
    id: PITS,
    people: [
      {
        id: 'mo', name: 'Digger Mo', who: 'He has dug here for longest, and is therefore standing lowest.', look: 'farmer', hours: [6, 18], offers: [`${PITS}.dig`, `${PITS}.toy`, `${PITS}.wall`, `${PITS}.five`],
        lines: [
          { says: 'That is blue, and that is brown. If you are not certain, it is brown.' },
          { says: 'The tile makers have been, from town. They say that the price is too high. I said, then come down here and tell it to the clay. One of them did. He lost a shoe.', when: [did(`${PITS}.dig`)] },
          { says: 'We have started a new wall. We do not dig on that side any more. Nobody has said anything about it. We only somehow go to the other end in the mornings.', when: [chose(`${PITS}.toy`, 'back')] },
          { says: 'I have made one. A dog, for the boy next door. I counted the legs four times, and then I thought: no. I gave it five.', when: [did(`${PITS}.five`)] },
        ],
        asks: [{ id: 'colour', ask: 'Ask why it is so blue', says: 'My father said that a sky fell into it. My mother said that it is the iron. They were very happily married.' }],
      },
      {
        id: 'shi', name: 'Digger Shi', who: 'He keeps the shelf.', look: 'porter', hours: [6, 18], offers: [`${PITS}.lost`, `${PITS}.hum`],
        lines: [
          { says: 'I have got a hinge, a spoon, half a flute, a very good boot and somebody’s teeth. Are any of those you?' },
          { says: 'The teeth have been claimed. He walked past the shelf, and they smiled at him.', when: [did(`${PITS}.lost`)] },
          { says: 'You say that it hums? Then it is not only me. Well. I have been singing the second part to it since I was married. I thought that I had better not mention it.', when: [did(`${PITS}.hum`)] },
        ],
      },
      {
        id: 'nie', name: 'Carter Nie', who: 'The cart man. He knows the hill.', look: 'porter', hours: [5, 19], offers: [`${PITS}.cart`],
        lines: [
          { says: 'It is up. People ask me whether it is far, and I tell them that. It is up.' },
          { says: 'She was better by noon. We made a boat. I had forgotten that one can be at home by daylight. Everything is in the same place.', when: [did(`${PITS}.cart`)] },
        ],
      },
      {
        id: 'ya', name: 'Nie Xiaoya', who: 'The cart man’s daughter. She comes along when there is no school. There is a good deal of no school.', look: 'childGirl', hours: [7, 18],
        lines: [
          { says: 'I am not allowed in the pit. So I have dug this one.' },
          { says: 'It goes “toot”. Do you want to hear it? They all say that they have heard it. You have not heard it like THIS.', when: [chose(`${PITS}.toy`, 'child')] },
          { says: 'I have got as far as my waist, and I have found a stone and a worm. In a hundred years I shall be in a wall.', when: [did(`${PITS}.wall`)] },
        ],
      },
    ],
    things: [
      { id: 'pit', name: 'The blue seam', use: 'Put your thumb in it', works: [
        { is: 'raw', raw: 'blueClay' }, { is: 'raw', raw: 'spiritClay', when: [did(`${PITS}.hum`)] },
      ], text: [
        { says: ['It takes your thumb and keeps the shape of it. There are thumbs all along here, of every size, as high as people can reach.'] },
      ] },
      { id: 'oldWall', name: 'The wall of the old pit', use: 'Look at the layers', text: [
        { says: ['Brown, grey, black, white, stony, blue. It looks like a cake which somebody has been making for a very long time and does not mean to cut.'] },
        { says: ['Today is at the top. There is a boot print in it that was not there last time, and yours beside it.'], when: [did(`${PITS}.wall`)] },
      ] },
      { id: 'shed', name: 'The shed', use: 'Sit down out of the rain', text: [{ says: ['Four spades, a stove, and twelve things on a shelf. On the wall somebody keeps a tally of shoes lost by visitors from town.'] }], seat: 'Everybody who comes in sits down, lets out a breath, and looks at their hands. So do you.' },
    ],
  },
];
