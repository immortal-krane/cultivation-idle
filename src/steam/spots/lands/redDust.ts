// The people and things of the new places of the Red Dust Crossroads. What is done there is tasks/lands/redDust.ts. DRAFTS: the
// owner has read none of it yet (docs/world-plan/HOW-TO-WRITE-A-PLACE.md).
import type { Spot } from '../types';

const L = 'redDust';
const VALE = `${L}:bittersweetVale`, COMPASS = `${L}:compassThatWillNotSettle`, REED = `${L}:hollowReedCamp`, WELL = `${L}:lastCoolWell`;
const ROPES = `${L}:twinRopes`, ABACUS = `${L}:ironAbacusHall`, ZHUO = `${L}:zhuoFamilyVinegarCourt`, FURS = `${L}:winterFursCamp`;
const ARROW = `${L}:arrowOrchard`, ORGAN = `${L}:redOrgan`, THIEVES = `${L}:honestThieves`, DRY = `${L}:dryAqueduct`;
const LETTERS = `${L}:templeOfUndeliveredLetters`, ROOF = `${L}:mapMendersRoof`, TOLL = `${L}:tombOfTheTollSaint`, WHEEL = `${L}:dustwheelCircle`;
const GOURD = `${L}:widowGourdsMelonField`, DEVILS = `${L}:dustDevilsParliament`, FORD = `${L}:fordkeepersRest`, ARCH = `${L}:underArchMarket`;

export const RED_DUST_SPOTS: Spot[] = [
  {
    id: VALE,
    people: [
      {
        id: 'geng', name: 'Healer Geng', who: 'She keeps the healer’s hall, and the goat.', look: 'townswoman', serves: ['doctor'], offers: [`${VALE}.hen`],
        lines: [
          { says: 'Put your tongue out. No, there is nothing wrong with it. I like to know who I am talking to.' },
          { says: 'I tasted something in the spring that I should not have, and everything has been cardboard since. Yan tastes for me. She makes faces. I read the faces.', when: [{ met: 'geng', days: 2 }] },
          { says: 'I walked past the three beds this morning and all of them complained at me. It is the best sound there is.', when: [{ did: `${VALE}.hen` }] },
          { says: 'It went again after a day. But I know now where it is. I keep the stone of that plum in my cheek. Ask me how the soup was! Go on! It was too salty!', when: [{ used: `${VALE}.plum` }] },
          { says: 'I have a finger of that water left. I taste it first thing, and then I know that whatever comes after it is the soup’s fault.', when: [{ used: 'blackwindMarsh:clearwaterEye.flask' }] },
        ],
        asks: [{ id: 'hua', ask: 'Does Hua Lian buy here?', says: 'She comes twice a year with a rope burn. She buys bandages, mostly. She says that the flowers on the cliff are better than mine. They are. Mine are at the height of my hands.' }, { id: 'incense', ask: 'Ask about the incense master', says: 'We write every week. I send her a soup, in words, and she sends me a smell. In the last one she asked what the colour blue is like on the tongue, and I was up until midnight with that. Yan says that I have not been so well for years.', when: [{ used: 'soulValley:moonOrchidCourt.bed' }, { chose: 'soulValley:moonOrchidCourt.bed', as: 'give' }] }],
      },
      {
        id: 'yan', name: 'Qiao Yan', who: 'The healer’s elder pupil. She sees blood, and falls over.', look: 'youthFemale',
        lines: [
          { says: 'I am very good with splints. It is only when they are open that I go down. They put a cushion there now.' },
          { says: 'Fan Bo talked to a man for so long yesterday that his fever broke. We think it was the only way out he could find.', when: [{ met: 'yan', days: 2 }] },
        ],
      },
      {
        id: 'fan', name: 'Fan Bo', who: 'The younger pupil. He means well, at length.', look: 'youthMale',
        lines: [
          { says: 'Have you been sleeping? What sort of sleeping? On your side? My uncle slept on his side, and that was a kidney. Not his, somebody else’s. I only ask because of the colour of your ears. Do they get warm? One, or both? Wait, I have not finished!' },
          { says: 'She says that I should let people finish their sentence. But I can nearly always see where it is going.', when: [{ met: 'fan', days: 2 }] },
          { says: 'I am down to four sentences. It takes me all morning. People have begun to say things in the gaps. One of them told me what was wrong with him.', when: [{ used: 'venomJungle:envoysTomb.message' }, { chose: 'venomJungle:envoysTomb.message', as: 'read' }] },
        ],
      },
      {
        id: 'deng', name: 'Deng', who: 'He buys for the Hundred Pills Valley, in the Ember Wastes.', look: 'townsman', offers: [`${VALE}.roots`],
        lines: [
          { says: 'The Valley wants more than there is, the mule is lame, and that goat has been in the small ones again. Is this about roots? If it is not about roots, not now.' },
          { says: 'Elder Pei sends back anything with a bruise on it. She sends it back to me. With a note, to the root.', when: [{ did: `${VALE}.roots` }] },
          { says: 'I have bought here for seven years. In the first year they sold me four hundred pounds of parsnip. I still think of it, in the evenings, with some respect.', when: [{ met: 'deng', days: 4 }] },
        ],
      },
      {
        id: 'hu', name: 'Grandmother Hu', who: 'She looks after the plum, or it looks after her.', look: 'oldWoman', offers: [`${VALE}.plum`],
        lines: [
          { says: 'Do not lean on that side. That is the side that is thinking about it.' },
          { says: 'My mother was married under it, and I was, and my daughter said it would drop caterpillars on her, and it did.', when: [{ met: 'hu', days: 2 }] },
          { says: 'Three buds now. I have not told Geng. She would want to put something on them.', when: [{ did: `${VALE}.plum` }] },
        ],
      },
      {
        id: 'mao', name: 'Auntie Mao', who: 'She keeps the seed store.', look: 'stallholder', serves: ['market'], hours: [6, 20],
        lines: [
          { says: 'Everything in the left-hand drawers comes up. In the right-hand drawers I make no promises, and they are half the price, and that is what everybody buys.' },
          { says: 'You again! What did you plant? No, do not tell me. Bring me a leaf.', when: [{ met: 'mao', days: 2 }] },
          { says: 'They have written, from the south. It is all in the ground, yours as well. They ask whom they should thank. I wrote back that it was out of a right-hand drawer, and had come up after all.', when: [{ used: `${L}:honestThieves.raid` }, { chose: `${L}:honestThieves.raid`, as: 'join' }] },
        ],
      },
    ],
    things: [
      { id: 'plum', name: 'The old plum', use: 'Look it over', seat: 'The bark is warm against your back. In the tea room somebody is stacking cups.', offers: [`${VALE}.plum`], text: [
        { says: ['The bark on one side is grey and dry. On the other it is grey and dry too, but an ant is walking up it who seems to know where she is going.'] },
        { says: ['There is blossom on the grey side. It is white, and there is not much of it, and every person who goes by touches the trunk on the way.'], when: [{ did: `${VALE}.plum` }] },
      ] },
      { id: 'trays', name: 'The drying hall', use: 'Look in', offers: [`${VALE}.trays`], text: [{ says: ['Six hundred trays, from the floor to the beams. The sweet ones hang to the left and the bitter ones to the right. In the middle, where they meet, it smells of nothing at all, and a cat sleeps there.'] }] },
      { id: 'board', name: 'The board by the healer’s door', use: 'Read the board', text: [{ says: ['“Mornings: coughs. Afternoons: whatever you did this morning.”', '“If it is your cow, say so at once.”', '“Broth is for those who are ill. The rest of you, she can tell.”'] }] },
    ],
    changed: [{ id: 'plumBlossom', when: [{ did: `${VALE}.plum` }] }],
  },
  {
    id: COMPASS,
    people: [{
      id: 'pang', name: 'Pang Ziqi', who: 'A scholar of Cloudrest. He is counting.', look: 'scholar', offers: [`${COMPASS}.count`],
      lines: [
        { says: 'Eighteen, nineteen. Good day. Now I shall have to begin again. No, please, I was going to have to in any case.' },
        { says: 'The Nine Star Pavilion laid this floor for its beginners, and then its beginners got better, and they forgot that they had left it here. I have written to them. They wrote back that they had not.', when: [{ met: 'pang', days: 2 }] },
        { says: 'Twenty-four! I have written home. I have had to write to rather a lot of people.', when: [{ chose: `${COMPASS}.count`, as: 'tell' }] },
        { says: 'I am nearly certain now that it was carried off by glaciers. I say so in the third paper. You are thanked in it.', when: [{ chose: `${COMPASS}.count`, as: 'three' }] },
        { says: 'Sit down, sit down, there is room for two. I had such a good idea here yesterday. I nearly had it, at least.', when: [{ chose: `${COMPASS}.count`, as: 'sit' }] },
      ],
      asks: [
        { id: 'use', ask: 'What was it for?', says: 'For learning that you are not where you think you are. We begin with that.' },
        { id: 'met', ask: 'Did you see the shadows meet?', says: 'I was adding up! I had my back to it! I felt something cool go over my neck, and I thought: how nice, a cloud. Was it beautiful? No. Do not tell me. Yes, tell me.', when: [{ did: `${COMPASS}.noon` }] },
        { id: 'signed', ask: 'Ask whether he has signed his number', says: 'I have! At the bottom, quite small. Nobody has been angry yet. One of them has written that he counted as well, years ago, and got the same as I did, and had not liked to mention it. We are going to meet. There may be lunch.', when: [{ used: `${L}:mapMendersRoof.roof` }, { chose: `${L}:mapMendersRoof.roof`, as: 'true' }] },
      ],
    }],
    things: [
      { id: 'platform', name: 'The fallen platform', use: 'Read what is cut in it', offers: [`${COMPASS}.noon`], text: [{ says: ['It is in large plain characters, for people who had not been reading for long.', '“The hare wakes everybody. Nobody fetches water before the gate is open. The ladder is for afterwards, when we are caught.”', 'Lower down, and smaller, and not by the same hand: “Master snores at the well stone.”'] }] },
      { id: 'middle', name: 'The middle of the floor', use: 'Stand on it', seat: 'The dent fits. From down here there is only sky, with the tops of the stones round the edge of it.', text: [
        { says: ['Grass, a beetle, a dent that might have been made by many heels. Something here would like to be finished.'] },
        { says: ['It is a little cooler here now than it is one step away. The beetle has brought its family.'], when: [{ did: `${COMPASS}.noon` }] },
      ] },
      { id: 'inlay', name: 'A stone with green lines in it', use: 'Look closely', text: [{ says: ['Copper was let into the rock here in lines as thin as thread. Children have scratched beside it: a dog, a sum, the sum again with another answer.'] }] },
    ],
  },
  {
    id: REED,
    people: [
      {
        id: 'shu', name: 'Shu Ran', who: 'She was an outer disciple of the Azure Cloud. She has the ladle now.', look: 'discipleFemale', offers: [`${REED}.home`],
        lines: [
          { says: 'You found us, so you can stir. If it sticks, it is the same for everybody.' },
          { says: 'I carried water up that mountain for three years. One day I put down the buckets and went on walking. I could not tell you why it was that day. They were not even full.', when: [{ met: 'shu', days: 2 }] },
          { says: 'It is quieter with eight. I still cook for twelve. We are getting fat.', when: [{ chose: `${REED}.home`, as: 'walk' }] },
          { says: 'He sat just there, Elder Fang, with his trousers wet. He asked me how I get it not to stick. I did not know that he had ever cooked.', when: [{ chose: `${REED}.home`, as: 'word' }] },
          { says: 'You knew, and you never said. All right. The bowl with the crooked name is yours. Nobody else may use it, and it leaks.', when: [{ chose: `${REED}.home`, as: 'quiet' }] },
        ],
      },
      {
        id: 'bo', name: 'Bo Ke', who: 'He writes the passes.', look: 'discipleMale', offers: [`${REED}.pass`],
        lines: [
          { says: 'It is only practice. I have always liked seals. They are such small pictures, and people are so frightened of them.' },
          { says: 'They sell them under the arch, over by the marsh. I have never been. I imagine that it is very elegant.', when: [{ did: `${REED}.pass` }] },
          { says: 'I made myself a true one last night. All of it right. I looked at it for a long time, and then I put in a goat.', when: [{ met: 'bo', days: 4 }] },
          { says: 'I can do it now. Crooked, with a bit of somebody’s thumb in the corner. It was perfect, and so I have stopped. I only draw goats. They take them under the arch as fast as I can do them, and nobody has ever asked me what they are for.', when: [{ used: `${L}:hollowReedCamp.home` }, { chose: `${L}:hollowReedCamp.home`, as: 'walk' }] },
        ],
      },
      {
        id: 'jin', name: 'Xiao Jin', who: 'He is fifteen, and broke a furnace.', look: 'discipleMale',
        lines: [
          { says: 'Do you come from the sect? Is the third furnace working again? I do not mean to ask. I only wondered.' },
          { says: 'I am back! They have let me come for the spoons. The furnace had been cracked for years, it turns out. They had been waiting for somebody to break it.', when: [{ chose: `${REED}.home`, as: 'walk' }] },
          { says: 'I still do the sum at night. It is thirty-nine now, if I start tomorrow.', when: [{ chose: `${REED}.home`, as: 'quiet' }] },
        ],
      },
      {
        id: 'gu', name: 'The porter', who: 'He is the only one here who was never a disciple of anything.', look: 'porter',
        lines: [
          { says: 'They call me the thief. I think it is nice that they have a word for it.' },
          { says: 'I take one thing a night, and put it back the next. It keeps the hand in. The tall one has been looking for his left sock since the autumn, and I am honestly sorry about that. I have lost it.', when: [{ met: 'gu', days: 2 }] },
          { says: 'I have had your purse twice today. There is less in it than people think, isn’t there?', when: [{ met: 'gu', days: 3 }] },
        ],
      },
    ],
    things: [
      { id: 'reeds', name: 'Smoke in the reeds', use: 'Follow it in', offers: [`${REED}.smoke`], text: [
        { says: ['It goes up as straight as a string and gives out at about the height of a tree. You would not see it by day.'] },
        { says: ['They have moved the spoons. They have put them where somebody who knew about the plank would tread.'], when: [{ did: `${REED}.smoke` }] },
      ] },
      { id: 'hall', name: 'The sunken boat', use: 'Go down into it', hidden: { until: [{ did: `${REED}.smoke` }], hint: 'A long low hump among the reeds. It could be a mud bank.' }, text: [{ says: ['It went down with its deck level, so they bailed it out and hung up lamps. The floor still slopes toward wherever it was going.', 'On a beam somebody has cut the days, in fives. Then they stopped, and there is a very good drawing of a duck.'] }] },
      { id: 'rack', name: 'Sect passes on a drying rack', use: 'Look at the passes', hidden: { until: [{ did: `${REED}.smoke` }] }, text: [{ says: ['Nineteen of them, pegged up like washing. Every one would let you in at the front gate of the Azure Cloud, and every one has something wrong with it if you look.'] }, { says: ['Nineteen passes, pegged up like washing, and at the end of the line a grey sash.', 'Some mornings it is pegged by the other corner. Somebody has had it on in the night, to see, and has brushed it, and hung it up again.'], when: [{ used: `${L}:hollowReedCamp.home` }, { chose: `${L}:hollowReedCamp.home`, as: 'quiet' }] }] },
    ],
  },
  {
    id: WELL,
    people: [
      {
        id: 'qing', name: 'Shi Qing', who: 'She keeps the inn. Her family has had the well for six generations.', look: 'stallholder', serves: ['restaurant', 'bed'], offers: [`${WELL}.salt`],
        lines: [
          { says: 'One coin a skin. No, not that kind, nobody has made the right kind since my great-grandmother. Take one out of the bowl there, and then pay me with it.' },
          { says: 'They tell me I could ask ten. I could. Then I should be somebody who asks ten.', when: [{ met: 'qing', days: 2 }] },
          { says: 'She salted it with my own salt! Out of my own kitchen! I could not have thought of anything better myself.', when: [{ chose: `${WELL}.salt`, as: 'tell' }] },
          { says: 'It has been sweet ever since you sat up. I suppose they saw your lamp. I do hope that they were not hurt.', when: [{ chose: `${WELL}.salt`, as: 'keep' }] },
        ],
      },
      {
        id: 'da', name: 'Shi Da', who: 'Her brother. He draws the water.', look: 'townsman', offers: [`${WELL}.skins`],
        lines: [
          { says: 'Sixty-one arms down. Fifty-eight when I was a boy. Do not tell my sister.' },
          { says: 'You hold a skin right. Most hold it like a pig.', when: [{ did: `${WELL}.skins` }] },
          { says: 'I was going to sell. I had thought what I would do all day. I got as far as lunch.', when: [{ chose: `${WELL}.salt`, as: 'both' }] },
        ],
      },
      {
        id: 'man', name: 'Shi Man', who: 'The younger sister. She has the nights.', look: 'townswoman', hours: [18, 6],
        lines: [
          { says: 'If you cannot sleep, sit in the cellar. If you still cannot sleep, sort the lentils.' },
          { says: 'The bed by the wall is the coolest. Nobody asks for it, for it is also the shortest.', when: [{ met: 'man', days: 2 }] },
          { says: 'He came again, the man with the paper. I made him tea with well water, out of the old jar. He did not finish it.', when: [{ did: `${WELL}.salt` }] },
        ],
      },
      {
        id: 'niu', name: 'Niu', who: 'He has the shop, and has come out in front of it.', look: 'merchant', serves: ['market'],
        lines: [
          { says: 'Hats. You will want a hat. If you are going east, you will want two, because the first one will be on fire.' },
          { says: 'Somebody came in from the Scorpion Flats last week with one boot. I sold him the other one. I had had it for years. It was his.', when: [{ met: 'niu', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'bowl', name: 'A bowl of old coins', use: 'Take one, and pay with it', text: [{ says: ['There are about forty in it, thin and black, with a square hole. They go out of the bowl, over the counter, and back into the bowl. They have bought more water than any others in the world.', 'On the rim it says “Do not take these away. They are no good to you.”'] }] },
      { id: 'well', name: 'The last cool well', use: 'Look down', text: [
        { says: ['Cold comes up out of it like a sound. Far down there is a round of sky with a head in it.', 'The rope has worn six grooves into the kerb. The sixth is still quite shallow.'] },
        { says: ['You taste it, out of habit. It is sweet.'], when: [{ did: `${WELL}.salt` }] },
      ] },
      { id: 'east', name: 'The post at the edge of the ash', use: 'Read the post', text: [{ says: ['“Next water: none.”', 'Someone has added “that you would like”.'] }] },
    ],
  },
  {
    id: ROPES,
    standing: [
      [{ did: `${ROPES}.freight` }],
      [{ did: `${ROPES}.wedding` }],
      [{ did: `${ROPES}.bank` }, { met: 'shun', days: 3 }],
      [{ did: `${ROPES}.pull` }, { met: 'zou', days: 4 }, { met: 'fei', days: 4 }],
    ],
    people: [
      {
        id: 'shun', name: 'Luo Shun', who: 'Ferryman of the east rope.', look: 'fisherman', serves: ['ferry'], offers: [`${ROPES}.bank`],
        lines: [
          { says: 'Hold on to the rail, not to the rope! Is that your only bag? Where did you get those boots? No, sit, sit, it is a long way over, and I have nobody to talk to. I do not count him.' },
          { says: 'I do not talk to Tie Zhu. Not a word! We pass each other forty times a day, and I could tell you what he had for breakfast, and which knee it is, and that she has been at his hair again. But not a word!', when: [{ met: 'shun', days: 2 }] },
          { says: 'Leather? What leather? On the rock? I did not see any leather. It is a very good piece of hide, too, off a saddle, and somebody must have held the nails for somebody. I could not tell you who.', when: [{ did: `${ROPES}.wedding` }] },
        ],
      },
      {
        id: 'zhu', name: 'Tie Zhu', who: 'Ferryman of the west rope.', look: 'fisherman', serves: ['ferry'],
        lines: [
          { says: 'You came over on the other one. I saw you. Sit in the middle, keep your feet off the rope, and do not tell me that his is smoother.' },
          { says: 'His sleeve is torn. The left one. Somebody ought to tell him. Not me.', when: [{ met: 'zhu', days: 2 }] },
          { says: 'A stone. All that time. Twenty years I have been hitting that stone with my pole. Good.', when: [{ did: `${ROPES}.wedding` }] },
        ],
      },
      {
        id: 'zou', name: 'Granny Zou', who: 'Of the east bank. It was her brother who was to have been married.', look: 'oldWoman',
        lines: [
          { says: 'This is the good side. We have stones in the street. Over there they have mud, and they call it a garden. Wipe your feet.' },
          { says: 'My brother? He married a girl from Mapleford. A very good family. Excellent soup. He never went down to the river again. He had gone off fish, if anybody asks. Does anybody ask?', when: [{ met: 'zou', days: 2 }] },
          { says: 'Too much ginger! I told her so before the wedding, and I told her so this morning. ‘Come back tomorrow and tell me again,’ she says. To me! I shall want my good shoes.', when: [{ did: `${ROPES}.wedding` }, { met: 'zou', days: 3 }] },
        ],
      },
      {
        id: 'fei', name: 'Granny Fei', who: 'Of the west bank. She was on the raft.', look: 'oldWoman',
        lines: [
          { says: 'Sit anywhere you like. Not there. That is where it leaks.' },
          { says: 'Eight quilts. I had made them all. They went off down the river one behind the other, with their corners up. In the autumn a man came from the ford and tried to sell me one. … I bought it.', when: [{ met: 'fei', days: 2 }] },
          { says: 'She came over yesterday. Thirty-eight years, and the first thing she says is ‘ginger’. I had to go and stand in the kitchen.', when: [{ did: `${ROPES}.wedding` }, { met: 'fei', days: 3 }] },
        ],
      },
      {
        id: 'heng', name: 'Brother Heng', who: 'He keeps the river temple, on the east bank, and is always being asked why.', look: 'monk', serves: ['feast'], offers: [`${ROPES}.wedding`],
        lines: [
          { says: 'Do come in! From which side? No, no, it does not matter. It does not matter at all! I pray for both. I stand sideways. Did anybody see you come in?' },
          { says: 'I came here from Fordkeeper’s Rest, down the river. There they have only the one bank that anyone would want. It was much more restful.', when: [{ met: 'heng', days: 2 }] },
          { says: 'A weaver from the west has asked me the price of the cups. I said there was no price. He went very red, and went away. I have washed them twice.', when: [{ did: `${ROPES}.wedding` }] },
          { says: 'I had it on the altar for one evening. The east swore that it was pink, and the west swore that it was grey, and then a child walked round it. You never heard such a silence. I have not had to preach since.', when: [{ used: 'southernWilds:oysterRacks.pearl' }, { chose: 'southernWilds:oysterRacks.pearl', as: 'shell' }] },
        ],
      },
      {
        id: 'jin', name: 'Madam Jin', who: 'She has the inn on the east bank.', look: 'oldWoman', serves: ['restaurant', 'market', 'board'],
        lines: [
          { says: 'FISH. It is fish. Over there they will tell you that it is carp. Carp! It is the same fish! It came out of the same NET! Sit down and eat it.' },
          { says: 'That board is for both banks, by order. So ours go up high and theirs go down low. And in the middle there is a man who cannot read, asleep, and nobody can get at any of it!', when: [{ met: 'jin', days: 2 }] },
          { says: 'It is fish. For you it is carp. I have told the kitchen to say it under their breath. One of them said it out loud this morning, and he was not even serving you.', when: [{ used: `${L}:twinRopes.bank` }, { chose: `${L}:twinRopes.bank`, as: 'west' }] },
        ],
      },
      {
        id: 'ye', name: 'Old Ye', who: 'She has the tea house on the west bank.', look: 'teaMaster', serves: ['teahouse'],
        lines: [
          { says: 'Three legs. Yes. … Lean a little to the left. … There.' },
          { says: 'Last year? Which? … We had one last market.', when: [{ did: `${ROPES}.pull` }] },
          { says: 'Yours is in the corner. Four legs. Children come in to look at it. … Take one of ours today. Nobody is watching.', when: [{ used: `${L}:twinRopes.bank` }, { chose: `${L}:twinRopes.bank`, as: 'east' }] },
        ],
      },
      {
        id: 'qian', name: 'Qian', who: 'He weighs for the east bank.', look: 'merchant', serves: ['merchant'], offers: [`${ROPES}.freight`],
        lines: [
          { says: 'Gently, gently, you are disturbing the pan! My stones were cut in the capital. There is a stamp, here, and here. Theirs were found on a beach.' },
          { says: 'Come closer. I went over one night and weighed theirs. They are right. It is ours that are light. Now laugh, please, as if I had said something about the weather. They are looking.', when: [{ met: 'qian', days: 4 }, { did: `${ROPES}.freight` }] },
        ],
      },
    ],
    things: [
      { id: 'rock', name: 'The rock in midstream', use: 'Climb onto it', seat: 'A ferryman goes by on the left, and then the other one on the right. Both of them look, and neither of them waves.', text: [
        { says: ['There is room for one, sitting. Both banks can see you, and by this evening both will have an opinion about it.'] },
        { says: ['There is a strip of leather over the groove, held down with nails. On half of the nails the heads are blue, and on half of them they are brown.'], when: [{ did: `${ROPES}.wedding` }] },
        { says: ['The boot stands in its crack with the opening upward. There are two letters in it, one with a blue thread round it and one with a brown.', 'Both say “To whoever lives here”. Both would like to know what you have been saying to the other side.'], when: [{ used: `${L}:twinRopes.bank` }, { chose: `${L}:twinRopes.bank`, as: 'rock' }] },
      ] },
      { id: 'post', name: 'The pulling post', use: 'Read the scores', offers: [`${ROPES}.pull`], text: [{ says: ['East, 114. West, 114. The post is the third one. The first two were pulled out of the ground.', 'Under it somebody has written: “If it is ever 115, what then?”'] }] },
    ],
    changed: [{ id: 'ropeLeather', when: [{ did: `${ROPES}.wedding` }] }],
  },
  {
    id: ABACUS,
    standing: [
      [{ did: `${ABACUS}.mule` }],
      [{ did: `${ABACUS}.escort` }, { read: 'contract1' }],
      [{ did: `${ABACUS}.lunch` }],
      [{ did: `${ABACUS}.sleeve` }, { met: 'wan', days: 5 }, { read: 'contract3' }],
    ],
    people: [
      {
        id: 'wan', name: 'Wan Ping', who: 'Head arbiter. He has never taken a bribe, or been offered a chair.', look: 'oldMan', offers: [`${ABACUS}.lunch`], hours: [6, 22],
        lines: [
          { says: 'You have a quarrel? No? You only came in? People do not usually.' },
          { says: 'They stop talking when I come into a room. I have learned to cough in the corridor, so that they may finish.', when: [{ met: 'wan', days: 2 }] },
          { says: 'Turnip. I mentioned that it would be turnip. I brought rather more than I needed. I am only stating a fact about the turnip.', when: [{ did: `${ABACUS}.lunch` }] },
          { says: 'The clerk said good morning to me today. I said it back. We were both quite shaken.', when: [{ did: `${ABACUS}.lunch` }, { met: 'wan', days: 5 }] },
        ],
        asks: [{ id: 'thieves', ask: 'What about the thieves in the gully?', says: 'Try them. Properly, with a bench, and somebody to speak for them. I am told that they do that already with everybody they rob. I should very much like to see it. I could go in a hat.', when: [{ did: `${THIEVES}.court` }] }],
      },
      {
        id: 'xie', name: 'Xie Wen', who: 'Clerk of quarrels.', look: 'scholar', serves: ['union'], offers: [`${ABACUS}.mule`],
        lines: [
          { says: 'Name, goods, and what he said that you said. Take your time. The other one did.' },
          { says: 'Most quarrels are about nine coins. It is never eight. We think that eight is what a man will swallow.', when: [{ met: 'xie', days: 2 }] },
          { says: 'You went to the stable. Do you know how many go to the stable? I keep a list. I have had to turn it sideways to make it look longer.', when: [{ did: `${ABACUS}.mule` }] },
        ],
        asks: [{ id: 'clerk', ask: 'Ask about the stone clerk', says: 'We correspond. I sent him one of our forms, and he sent it back, corrected. It hangs over my desk. They tell me that I have been humming.', when: [{ used: 'venomJungle:envoysTomb.message' }, { chose: 'venomJungle:envoysTomb.message', as: 'file' }] }],
      },
      {
        id: 'sheng', name: 'Captain Sheng', who: 'She leads the escorts.', look: 'townswoman', serves: ['board'], offers: [`${ABACUS}.escort`, `${ABACUS}.sleeve`],
        lines: [
          { says: 'Can you walk slowly? I have plenty who can fight.' },
          { says: 'I have been doing this since I had my own horse, and have drawn on somebody four times. Three of them were the same man. We send each other pears.', when: [{ met: 'sheng', days: 2 }] },
          { says: 'Red Ledger has us down in his book, you know. One line. ‘Not worth the arithmetic.’ I had it framed.', when: [{ did: `${ABACUS}.escort` }] },
          { says: 'His whole caravan does it now when they come to that bend. They stop, and bow to the hill, and go on by the lower road. The mules have learned it as well. I have to explain it to every new guard, and I cannot.', when: [{ used: `${L}:honestThieves.raid` }, { chose: `${L}:honestThieves.raid`, as: 'warn' }] },
        ],
      },
      {
        id: 'dong', name: 'Dong', who: 'He is on the gate.', look: 'guard',
        lines: [
          { says: 'Weapons may stay on. Opinions go in the box.' },
          { says: 'There was a debt collector through here from the coast. Du, his name was. Read three contracts, wept at one of them, paid for his tea, left. Frightened the life out of me.', when: [{ met: 'dong', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'contract1', name: 'A contract for a well', use: 'Read the contract', text: [{ says: ['“Party A will dig. Party B will pay when there is water.”', 'In the margin, in another ink: “Forty arms. No water. Party B has brought soup.”', '“Seventy arms. No water. Party B has moved in, to save the walk.”', '“There is water. Party A has forgotten what was agreed. Party B says that she has as well.”'] }] },
      { id: 'contract2', name: 'A contract between enemies', use: 'Read the contract', text: [{ says: ['Two brothers of the city agree not to speak for a year. If either speaks, he pays the other a horse.', 'It has six seals on it. It was renewed five times.', 'Pinned to the back is a receipt for one horse. The reason given is: “He was standing under the roof beam, and it was going.”'] }] },
      { id: 'contract3', name: 'The founder’s own contract', use: 'Read the contract', hidden: { until: [{ standing: 1 }], hint: 'This drawer is locked. “When you have been here a while,” says the clerk.' }, text: [{ says: ['“I, Tie Suanpan, was owed a sum on the day I was robbed. I have not been able to work it out again.”', '“Whoever can may have it. In the meantime I will settle other people’s.”', 'Below it are the names of everybody who has tried, for two hundred years, and what they made it. No two of them agree. The last is Wan Ping. He has written: “Enough.”'] }] },
      { id: 'scales', name: 'The scales in the judgment hall', use: 'Sit before them', seat: 'The pan with the feather in it hangs a hair lower than the other. On the wall somebody has been keeping a note of how much.', text: [{ says: ['Iron, as tall as a man. A feather lies in one of the pans. It has been there since the spring. Everybody hopes that somebody else will take it out.'] }] },
      { id: 'lunchTable', name: 'The table by the north window', use: 'Look at the chairs', text: [
        { says: ['There are two chairs. The seat of one is worn hollow. The other might have come from the carpenter this morning.'] },
        { says: ['The second chair has begun to have a dent.'], when: [{ did: `${ABACUS}.lunch` }] },
      ] },
    ],
  },
  {
    id: ZHUO,
    people: [
      {
        id: 'bing', name: 'Zhuo Bing', who: 'The elder brother. He knows the grain.', look: 'oldMan',
        lines: [
          { says: 'Shut the door. No, from the other side. I am at the grain.' },
          { says: 'Quick, he was. Fell in the river once. I carried him home. Nothing wrong with him at all. Liked the ride.', when: [{ met: 'bing', days: 2 }] },
          { says: 'It wants another day, he says. He is wrong. We are going to give it another day.', when: [{ did: `${ZHUO}.brothers` }] },
        ],
      },
      {
        id: 'ding', name: 'Zhuo Ding', who: 'The younger brother. He knows the maple.', look: 'townsman',
        lines: [
          { says: 'You can come in if you do not look at the third pot. You looked at it.' },
          { says: 'I do not dislike him. You can say so. No, do not say so. Say that the sugar is good this year.', when: [{ met: 'ding', days: 2 }] },
          { says: 'I have been doing that knee of his with hot vinegar. He says it does nothing. He is up the ladder again.', when: [{ did: `${ZHUO}.brothers` }] },
        ],
      },
      {
        id: 'yao', name: 'Aunt Yao', who: 'She married the elder, buried their mother and brought up the younger one’s children. She runs the court.', look: 'townswoman', offers: [`${ZHUO}.brothers`, `${ZHUO}.blind`],
        lines: [
          { says: 'That coat will smell by supper. They all do. Is it one of those two you want, or a chair? There is only the one chair, and I have just sat down in it.' },
          { says: 'Fourteen years ago, over who should carry the big jar. So nobody did. It is still in the lane, and I go round it with the washing. I put a rose in it, so as to have something to look at while I swear.', when: [{ met: 'yao', days: 2 }] },
          { says: 'They sat out there together until midnight, not saying anything. I had to go to the window and make sure.', when: [{ did: `${ZHUO}.brothers` }] },
        ],
      },
      {
        id: 'mai', name: 'Zhuo Xiaomai', who: 'The younger brother’s daughter. She has the yard.', look: 'townswoman', offers: [`${ZHUO}.turn`],
        lines: [
          { says: 'Four hundred! That one is sulking, and that one leaks, and that one is my favourite, but do not say so, they can hear. Uncle says that they are jars. Well, he would!' },
          { says: 'A cook came all the way from Cinderforge for a jar, and cried when he opened it. We never found out whether it was the vinegar or the smell of it.', when: [{ met: 'mai', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'rose', name: 'The big jar in the lane', use: 'Look at the jar', text: [
        { says: ['It would take two to lift it. There is a rose growing out of it, a poor one, and nobody has ever moved it a hand’s breadth in either direction.'] },
        { says: ['The jar has gone. There is a pale ring in the lane where it stood, and the rose has been planted in the middle of that. It looks much better.'], when: [{ did: `${ZHUO}.brothers` }] },
      ] },
      { id: 'yard', name: 'Four hundred jars', use: 'Listen to them', text: [{ says: ['Stand still and you can hear it: a small ticking and sighing, all over the yard, like a great many people trying not to wake each other.'] }] },
      { id: 'shrine', name: 'The family shrine', use: 'Read the tablets', text: [{ says: ['The first Zhuo is on the top shelf. He was trying to make wine.'] }] },
    ],
    changed: [{ id: 'roseJar', when: [{ did: `${ZHUO}.brothers` }] }],
  },
  {
    id: FURS,
    people: [
      {
        id: 'hu', name: 'Hu Daniang', who: 'She keeps the long hearth.', look: 'stallholder', serves: ['restaurant'],
        lines: [
          { says: 'Boots by the wall, wet things on the rope. If it still has its head on, it goes outside.' },
          { says: 'In the winter I have sixty in here, and you cannot hear yourself think. In the summer I have twenty, and I can. I like the winter.', when: [{ met: 'hu', days: 2 }] },
          { says: 'I heard that you beat Kuo. I heard it from the dogs, more or less.', when: [{ did: `${FURS}.arm` }] },
        ],
      },
      {
        id: 'nie', name: 'Nie', who: 'He buys furs.', look: 'merchant', serves: ['merchant'],
        lines: [
          { says: 'I blow on it, and I look at the skin underneath. Then I sigh. The sigh is worth about a tenth.' },
          { says: 'I have to be back over the river before the ice goes. I say that each year. I have a house down there, I believe, with a wife in it who sighs better than I do.', when: [{ met: 'nie', days: 2 }] },
        ],
      },
      {
        id: 'chai', name: 'Long Chai', who: 'A trapper, thirty winters on the passes.', look: 'townsman', offers: [`${FURS}.snare`],
        lines: [
          { says: 'Stop! Where did you walk in? Along there? I have a line out along there. Show me your foot. No. All right. You were lucky.' },
          { says: 'Hares? No, no money in hares. They are always in the way, I grant you. I must have let out forty this winter. I have not counted. Forty-three.', when: [{ did: `${FURS}.snare` }] },
        ],
        asks: [
          { id: 'pass', ask: 'What is moving on the high passes?', says: 'Snow leopard, on the east side, a big one with a torn ear. She walked behind me for a day. When I sat down to eat, so did she. I would not say that we were friends. I left her the rind.' },
          { id: 'kang', ask: 'Have you met the Kang riders?', says: 'They come down for salt with the horses’ breath frozen on their sleeves. They have never once told me that it was cold. I asked. The man thought about it. ‘It is morning,’ he said.' },
        ],
      },
      {
        id: 'kuo', name: 'Kuo', who: 'He keeps the sledge dogs. Eleven of them keep him.', look: 'porter', offers: [`${FURS}.arm`],
        lines: [
          { says: 'That one is called Soup. That one is Soup’s mother. Do not run, they take it as an offer.' },
          { says: 'You have been here before. Soup says so. He says that you had meat in that pocket.', when: [{ met: 'kuo', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'lodge', name: 'The sweat lodge', use: 'Lift the flap', offers: [`${FURS}.lodge`], text: [{ says: ['A wall of heat, and nine voices, all telling you to shut it.'] }] },
      { id: 'hearth', name: 'The long hearth', use: 'Warm your hands', text: [{ says: ['It is as long as six people lying down, and on bad nights that is how it is used. The beam above it is black, and covered with names, each with a year. Many have two years. A few have a small cross and a drawing of a mountain.'] }] },
    ],
  },
  {
    id: ARROW,
    people: [{
      id: 'ge', name: 'Old Ge', who: 'An archer, once. He prunes the trees.', look: 'oldMan', offers: [`${ARROW}.bank`, `${ARROW}.shoot`],
      lines: [
        { says: 'Mind your head. They were shot at about that height.' },
        { says: 'I came down here to see where it was that they had stood. Then I noticed that this one had a crossed branch. That was twenty-six years ago.', when: [{ met: 'ge', days: 2 }] },
        { says: 'You heard them. Yes. I sit on my step that night, with the lamp out. I should not like them to think that nobody was at home.', when: [{ did: `${ARROW}.volley` }] },
        { says: 'I keep your half of the leaf in my hat. The other one I gave to the tree.', when: [{ did: `${ARROW}.shoot` }] },
      ],
      asks: [{ id: 'orders', ask: 'Who gave the order?', says: 'There was a general, further south. They say the paper is still among his things, on the Battlefield. Somebody read it to me once. It says ‘until morning, if you would’. I have always thought that was well put.' }],
    }],
    things: [
      { id: 'cairn', name: 'A cairn', use: 'Read the stone', text: [{ says: ['“They had nine thousand arrows and one road.”', 'A few arrowheads have been pushed in between the stones, by people who had picked them up and then thought better of it.'] }] },
      { id: 'oldest', name: 'The oldest of the red trees', use: 'Lean against it', seat: 'You can feel through your back that it is straight all the way up.', text: [{ says: ['It is as thick as three people. If you scrape away the moss at the bottom, there are two pale lines that run round it, close together, where the thread was bound that held the feathers on.'] }] },
      { id: 'gap', name: 'The strip where nothing grows', use: 'Stand in it', offers: [`${ARROW}.volley`], hidden: { until: [{ did: `${ARROW}.bank` }] }, text: [{ says: ['It is exactly as wide as a cart. Even the grass is lower here, as if it still had to be out of the way by the morning.'] }] },
    ],
  },
  {
    id: ORGAN,
    people: [],
    things: [
      { id: 'pipes', name: 'The low pipes', use: 'Look into them', offers: [`${ORGAN}.plugs`, `${ORGAN}.chord`], text: [
        { says: ['The wind has been at this cliff for longer than there has been anybody to hear it. It drones, on one note, like a man with something on his mind.'] },
        { says: ['Now that it can breathe it drones on several notes, and none of them are on speaking terms.'], when: [{ did: `${ORGAN}.plugs` }] },
        { says: ['It has kept some of the chord. You would have to know that it was there.'], when: [{ did: `${ORGAN}.chord` }] },
      ] },
      { id: 'scratches', name: 'Nine scratches under the last pipe', use: 'Put a finger in them', offers: [`${ORGAN}.swifts`], hidden: { until: [{ did: `${ORGAN}.chord` }], hint: 'Something is scratched here, under the dust. You can’t make it out from where you are.' }, text: [
        { says: ['Long, short, short. Long, short, short. Long, long, short.', 'All round it there are the marks of picks and chisels. One man has written the date on which he gave up.'] },
        { says: ['Beside the man’s date there is another scratch that you had not seen before: a very small bird.'], when: [{ did: `${ORGAN}.swifts` }] },
      ] },
      { id: 'ox', name: 'The largest pipe', use: 'Climb inside', seat: 'In a wind it goes through you from the feet up. When it stops, it is a while before you do.', text: [{ says: ['You could stable a horse in it. The back wall has been polished by the wind until it shines, and your own voice comes back out of it lower.', 'Yun Qingxuan played here one summer, they say in the city. She got as far as the middle of something and broke off, and looked at the rock as if it had interrupted her.'] }] },
    ],
  },
  {
    id: THIEVES,
    people: [
      {
        id: 'elder', name: 'Hei Lian', who: 'The elder sister. She keeps the court.', look: 'townswoman', offers: [`${THIEVES}.raid`],
        lines: [
          { says: 'You have already been robbed, I think. Have you your receipt?' },
          { says: 'We take from whoever is in his book. He writes down who would not pay him, you see, and only people with money can afford not to.', when: [{ did: `${THIEVES}.court` }] },
          { says: 'My sister says that one dead guard would save us a year of arguing. I say that then we should have to argue about the guard.', when: [{ did: `${THIEVES}.court` }, { met: 'elder', days: 2 }] },
          { says: 'I dreamed about seed corn. I was giving it back, one grain at a time, and he was counting.', when: [{ chose: `${THIEVES}.raid`, as: 'join' }] },
          { says: 'It is a remarkable stone, that one. I have put it back up. In case you should be clumsy again.', when: [{ chose: `${THIEVES}.raid`, as: 'warn' }] },
        ],
        asks: [{ id: 'lair', ask: 'Do you know where Red Ledger is?', says: 'In the burnt watchtower, on the old salt road. We were in his kitchen for two years, she and I. He never once looked up from the book. That is how we got a page out of it.', when: [{ did: `${THIEVES}.raid` }] }],
      },
      {
        id: 'younger', name: 'Hei Mei', who: 'The younger sister. She keeps the knives.', look: 'townswoman',
        lines: [
          { says: 'You are looking at my knife. Everybody does. I use it for onions. That is also true.' },
          { says: 'She was not always the reasonable one. When we were small it was I who let the frogs go.', when: [{ met: 'younger', days: 2 }] },
          { says: 'Stirring is the same as watching a road. It is all right until you look away.', when: [{ chose: `${THIEVES}.raid`, as: 'feed' }] },
        ],
      },
      {
        id: 'cook', name: 'The cook', who: 'He feeds fifteen thieves and most of Saltgate.', look: 'porter', offers: [`${THIEVES}.pots`],
        lines: [
          { says: 'I spoke for you as well as I could. It was my first case that anybody paid attention to.' },
          { says: 'They leave eggs, you know. I tell them not to. I cannot tell them, of course, since I am not there.', when: [{ did: `${THIEVES}.pots` }] },
        ],
      },
    ],
    things: [
      { id: 'court', name: 'A flat rock with a stool in front of it', use: 'Sit on the stool', offers: [`${THIEVES}.court`], text: [
        { says: ['On the rock are a bell without a clapper, a wig made of sheep’s wool, and a list headed “People we have to apologise to”. It has two pages.'] },
        { says: ['You are on the list. Someone has put a tick beside you.'], when: [{ did: `${THIEVES}.court` }] },
        { says: ['There are two bells on the rock now, one without a clapper, and one with a bit of rag still round its neck. When the court sits, the elder sister rings the second. It rings five times, whatever one does.', 'She has asked the others whether it does not sound to them like somebody owning up.'], when: [{ used: 'ghostlightFens:marketOfTheSnuffedLamp.memory' }, { chose: 'ghostlightFens:marketOfTheSnuffedLamp.memory', as: 'lie' }] },
      ] },
      { id: 'page', name: 'One page of a large book', use: 'Read the page', hidden: { until: [{ did: `${THIEVES}.pots` }], hint: 'Somebody has put a pot lid over a sheet of paper, and is standing next to it.' }, text: [{ says: ['It is a fine, small, upright hand, without a single blot. “Salt, six carts. Would not pay. Can.”', '“Widow, two goats. Paid. Could not.” Then a line through that, and in the same hand: “Goat returned. Error.”', '“Escorts of the Iron Abacus. Not worth the arithmetic.”', 'At the foot is a sum. It has been done three times. It comes out right each time, and that does not seem to have been a comfort.'] }] },
    ],
  },
  {
    id: DRY,
    people: [
      {
        id: 'pu', name: 'Pu', who: 'A tinker.', look: 'townsman', offers: [`${DRY}.breaks`],
        lines: [
          { says: 'Pots, pans, kettles, locks. If it leaks, or if it ought to and does not.' },
          { says: 'I went up and looked at the arches. Whoever built that never once measured anything twice. It is a disgrace how good it is.', when: [{ did: `${DRY}.lamp` }] },
          { says: 'I put my ear to it at night. There it goes, over my head, all the way to the city. She says I am to stop waking her to listen.', when: [{ did: `${DRY}.water` }] },
        ],
      },
      {
        id: 'lan', name: 'A-Lan', who: 'She is married to Pu, and has moved house with him eleven times.', look: 'townswoman', offers: [`${DRY}.water`],
        lines: [
          { says: 'Mind the washing. It is the only place we have lived in where nothing blows away.' },
          { says: 'There is a hook here for a coat. I have hung a coat on it. Then I went out and came in again, to see it.', when: [{ did: `${DRY}.water` }] },
        ],
        asks: [{ id: 'ochre', ask: 'What do they say in Ochre Wells?', says: 'That a fountain is a very unhealthy thing. Two of them came all the way here to tell us, with a cart. They sell water. They were quite nice about it, and they had nine cups of ours.', when: [{ did: `${DRY}.water` }] }],
      },
      {
        id: 'rivet', name: 'Rivet', who: 'He is eight, and has never been past the bats.', look: 'childBoy', offers: [`${DRY}.lamp`],
        lines: [
          { says: 'There are three hundred and eighty-eight bats. I have given names to the ones in front.' },
          { says: 'I have been past them now. Four steps. Then I heard Father thinking.', when: [{ did: `${DRY}.lamp` }, { met: 'rivet', days: 2 }] },
          { says: 'I put a boat in at our end. Paper. If you are in the city, could you look whether it has got there yet?', when: [{ did: `${DRY}.water` }] },
        ],
      },
    ],
    things: [
      { id: 'tank', name: 'The settling tank', use: 'Look down the rope', text: [
        { says: ['A square stone room as deep as two houses, open to the sky. It has beds in it, and a stove, and a geranium.'] },
        { says: ['Green water, quite still, with the sky in it. The geranium is on the edge now, looking down at where it used to live.'], when: [{ did: `${DRY}.water` }] },
      ] },
      { id: 'board', name: 'The sluice keeper’s board', use: 'Read the board', hidden: { until: [{ did: `${DRY}.lamp` }] }, text: [{ says: ['“If the third break is mended, open slowly. It has been a long time and it will be in a hurry.”', '“My coat is on the hook. If you are cold, you are to wear it.”', 'There is only dust on the hook, and a moth or two. But you do feel that it was offered.'] }] },
    ],
    changed: [
      { id: 'channelWater', when: [{ did: `${DRY}.water` }] },
      { id: 'cityFountain', when: [{ did: `${DRY}.water` }] },
    ],
  },
  {
    id: LETTERS,
    people: [
      {
        id: 'cha', name: 'Old Cha', who: 'A courier, retired. He can read any hand.', look: 'oldMan', offers: [`${LETTERS}.address`],
        lines: [
          { says: 'Forty years. I was bitten by every dog between here and the river, and by one postmaster.' },
          { says: 'A woman writes a letter leaning forward. A man leans back, unless he wants something. Look at the tails. No, the TAILS, there, where the brush comes off. Give it here! Nobody under fifty can read anything but the words.', when: [{ met: 'cha', days: 2 }] },
          { says: 'He was up a tree when I found him, in Mapleford, swearing at a pear. I gave it to him up there. He sat in that tree until it was dark. I held the ladder.', when: [{ did: `${LETTERS}.late` }] },
        ],
        asks: [{ id: 'short', ask: 'Ask about letters of two lines', says: 'I have shown Brother Shouxin how to tell them by the weight. You lay it flat on your hand and shut your eyes. We have given the short ones a shelf of their own now, lower down, where nobody has to stretch.', when: [{ used: `${L}:hollowReedCamp.home` }, { chose: `${L}:hollowReedCamp.home`, as: 'word' }] }],
      },
      {
        id: 'shou', name: 'Brother Shouxin', who: 'He has the pigeonholes, ten thousand of them.', look: 'monk', offers: [`${LETTERS}.late`],
        lines: [
          { says: 'Name? No, not yours. Who should have written? And in what year? Stand back a little, please, the ladder is coming through.' },
          { says: 'You would be surprised how many people come in and ask, and there is nothing, and they are glad. They have a cup of tea. They go off down the hill like goats.', when: [{ met: 'shou', days: 2 }] },
          { says: 'I have moved the shelf out from the wall. There were six more. I am trying not to think about the other shelves.', when: [{ did: `${LETTERS}.late` }] },
        ],
      },
      {
        id: 'quting', name: 'Brother Quting', who: 'The elder of the two. He listens for a living.', look: 'monk', serves: ['feast'], offers: [`${LETTERS}.sealed`],
        lines: [
          { says: 'Soup. … A bed, if you have brought a letter. … If you have come to fetch one, the bed with the pillow.' },
          { says: 'Read them? No. … People think that it is holiness. … There are ten thousand of them.', when: [{ met: 'quting', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'hall', name: 'The letter hall', use: 'Sit down among them', seat: 'Somebody up on a ladder is reading out names under his breath. Now and then he puts in ‘the late’.', text: [{ says: ['The walls are pigeonholes to the roof. When the door opens all the corners of all the letters lift, and settle again.'] }, { says: ['The walls are pigeonholes to the roof. When the door opens all the corners of all the letters lift, and settle again.', 'In one of them lies a fig. When somebody has come a long way, and there is nothing for them, Brother Shouxin takes them over to look at it. They go away thoughtful. Some of them have gone home and written the letter themselves.'], when: [{ used: `${L}:templeOfUndeliveredLetters.late` }] }] },
      { id: 'curtain', name: 'The top row', use: 'Look at the curtain', text: [
        { says: ['Ten or twelve pigeonholes up under the beam, with a brown curtain in front of them. The ladder does not reach. It has been sawn off so that it does not.'] },
        { says: ['The curtain is drawn. There is a lamp in front of it this evening, a small one. Two or three people a year ask what it is for, and are told that it is for the lamp.'], when: [{ did: `${LETTERS}.sealed` }] },
      ] },
    ],
  },
  {
    id: ROOF,
    people: [{
      id: 'tu', name: 'Tu Yiyi', who: 'She makes maps, and was asked to leave three lands for it.', look: 'townswoman', offers: [`${ROOF}.pieces`, `${ROOF}.hill`],
      lines: [
        { says: 'You came by the marsh side. Then you will have crossed a bridge that is not there. How was it?' },
        { says: 'Kunlun was the four paces. In the Foothills it was a duke’s lake: I drew it as large as it was. In Frostpeak I put in a mountain that they had been keeping quiet about.', when: [{ met: 'tu', days: 2 }] },
        { says: 'The man who owned that hill has written to me. He says that it was three hundred when he bought it. I have written back to ask where he keeps the rest.', when: [{ did: `${ROOF}.hill` }] },
        { says: 'I looked at your tile this morning, with the telescope, from the bottom of the garden. It is still right.', when: [{ did: `${ROOF}.roof` }] },
      ],
      asks: [{ id: 'fragments', ask: 'What are the old scraps that people find?', says: 'Somebody drew one very large map, very long ago, and it was torn up among people who did not trust each other. So each of them had a piece with a hole at the edge, where it said something. That is what you find: everyone’s share of not knowing.' }],
    }],
    things: [
      { id: 'roof', name: 'A roof that is a map', use: 'Look up at it', offers: [`${ROOF}.roof`], text: [
        { says: ['Blue tiles for the sea, down by the gutter. Red ones for this land. Far up near the chimney it goes white. When it rains, she says, she can see which way the rivers really run.'] },
        { says: ['You find your own tile without meaning to. After that it is hard to look at any of the others.'], when: [{ did: `${ROOF}.roof` }] },
      ] },
      { id: 'line', name: 'Maps on a washing line', use: 'Read the maps', text: [{ says: ['Nine of them, pegged out to dry. In a corner of each one there is a very small figure with a hat, walking out of the picture.'] }] },
      { id: 'telescope', name: 'A telescope', use: 'Look through it', text: [{ says: ['It is not pointed at the sky. It is pointed at a hill in the south, and somebody over there, the size of an ant, is hanging out washing.', '“That is my sister,” says Tu Yiyi. “She thinks I do not know where she lives.”'] }] },
    ],
  },
  {
    id: TOLL,
    people: [],
    things: [
      { id: 'gate', name: 'A toll gate in a field', use: 'Read the gate', offers: [`${TOLL}.doors`, `${TOLL}.sweep`], text: [
        { says: ['Red wood, one bar, no wall. “One coin from each. Two to whoever has none.”', 'He sat here for thirty years, they say, and nobody ever saw him go to a bank. The Toll King of Red Dust says that he is his heir. He has the first half of it by heart.'] },
        { says: ['The bar is up. It was up before, too. You simply had not looked.'], when: [{ did: `${TOLL}.doors` }] },
      ] },
      { id: 'saints', name: 'Three saints made of clay', use: 'Look them in the face', hidden: { until: [{ did: `${TOLL}.doors` }], hint: 'It is dark beyond the first door. Somebody in there is sitting very still.' }, text: [{ says: ['They were made by three different people, who had each been told what he looked like. One is fat, one is thin, and one is a woman. They all have the same hands.'] }] },
      { id: 'last', name: 'The last room', use: 'Sit on the floor', hidden: { until: [{ did: `${TOLL}.doors` }] }, seat: 'It smells of broom. A long way off, up the passage, a cart goes by in the daylight.', text: [{ says: ['Four walls and a floor, and the lines of a broom, all running toward the door.'] }] },
    ],
  },
  {
    id: WHEEL,
    people: [
      {
        id: 'lu', name: 'Xiao Lu', who: 'A groom. He has been stepped on by all of them.', look: 'porter', offers: [`${WHEEL}.turn`],
        lines: [
          { says: 'Come round the front of him, where he can see you. Nobody likes a surprise in that direction.' },
          { says: 'You took the bend with your shoulder. I saw it. I told the setter. He was a bit disappointed.', when: [{ did: `${WHEEL}.turn` }] },
        ],
      },
      {
        id: 'feng', name: 'Feng Hong', who: 'She has ridden here for twelve years and broken most of what there is.', look: 'townswoman', offers: [`${WHEEL}.mare`],
        lines: [
          { says: 'The Kang family send us the ones that are too quick for the mountains. By that they mean the ones that bite.' },
          { says: 'I bet once, on myself, and I won, and I rode like a sack for a month. You keep looking at the money. Now there is a jar, and it goes to the setter.', when: [{ met: 'feng', days: 2 }] },
          { says: 'She ate your ribbon. Do not take it badly. She eats all of them. It is why she comes in.', when: [{ did: `${WHEEL}.mare` }] },
        ],
      },
      {
        id: 'bai', name: 'Setter Bai', who: 'The bone setter. He has a tent by the second bend, with a view.', look: 'townsman',
        lines: [
          { says: 'Collar bones, mostly. If you are going to come off, I should be grateful if you would do it before lunch.' },
          { says: 'I put a man’s thumb back yesterday while he was telling me about his mother. You wait until they get to the soup. They always look up at the soup.', when: [{ met: 'bai', days: 2 }] },
        ],
      },
      {
        id: 'shao', name: 'Auntie Shao', who: 'She has the noodle stand on the bend.', look: 'stallholder', serves: ['restaurant'],
        lines: [
          { says: 'They come through about once a week. I hear them slip, and I lift the pot. People say that I ought to move. Then I should have to learn a new corner.' },
          { says: 'The water comes from Ochre Wells, by the jar, and they charge me double on race days. So I put less in. That is why it is so good on race days.', when: [{ met: 'shao', days: 2 }] },
          { says: 'I send to the Shi family’s well now, twice a week, with a mule. Nobody likes it. They say that the noodles have lost something. I know what they have lost. They have lost Ochre Wells.', when: [{ used: `${L}:lastCoolWell.salt` }] },
        ],
      },
    ],
    things: [
      { id: 'line', name: 'The starting line', use: 'Read the board', offers: [`${WHEEL}.foot`], text: [
        { says: ['“Horses every third day. People in between. Geese by arrangement.”', 'Below it is a list of winners. It is long. The list of those who came second has one name on it, thirty times.'] },
        { says: ['Your name is on the board, in chalk. Next to it, in red, the man of seventy has written: “Splendid.”'], when: [{ did: `${WHEEL}.foot` }] },
      ] },
      { id: 'jar', name: 'A jar with a slot in it', use: 'Read the label', text: [{ says: ['“Bets. Small ones. Whoever wins gets his own back, and the rest is for Setter Bai, who will be needing it on your account.”'] }] },
    ],
  },
  {
    id: GOURD,
    people: [{
      id: 'gourd', name: 'Widow Gourd', who: 'She is not a widow. She has explained this.', look: 'oldWoman', offers: [`${GOURD}.knock`, `${GOURD}.guard`, `${GOURD}.tell`],
      lines: [
        { says: 'He is not dead. He is away. You may take your hat off if you want to, but not for that.' },
        { says: 'Eleven years he has been away. It was about a ladder. I said that it wanted mending, and he said that it had held up until now.', when: [{ met: 'gourd', days: 2 }] },
        { says: 'He has had the hinges off the door since yesterday. I told him that they had held up until now.', when: [{ chose: `${GOURD}.tell`, as: 'tell' }] },
        { says: 'No, he has not come back. Have a melon. You have a tired look, as if you had been carrying something.', when: [{ chose: `${GOURD}.tell`, as: 'thief' }] },
        { says: 'Somebody has been stealing my weeds. Every morning another row is done. I leave a lunch out by the ditch, for whoever it is. The boys say that he folds the cloth.', when: [{ chose: `${GOURD}.tell`, as: 'him' }] },
      ],
    }],
    things: [
      { id: 'scarecrow', name: 'A very large scarecrow', use: 'Look at it', text: [
        { says: ['It is twice your height and wears a good coat, a man’s, brushed. It has its back to the house.'] },
        { says: ['It has its face to the house. You are almost sure that you remember its back.'], when: [{ did: `${GOURD}.guard` }] },
      ] },
      { id: 'ladder', name: 'The hut on legs', use: 'Look at the ladder', text: [
        { says: ['Nine rungs. The third one turns under your foot.'] },
        { says: ['The third rung has been mended with a neat small wedge. It has been done in the dark, by somebody who knew the wood.'], when: [{ chose: `${GOURD}.tell`, as: 'tell' }] },
      ] },
    ],
  },
  {
    id: DEVILS,
    people: [],
    things: [
      { id: 'pan', name: 'A pan of cracked clay', use: 'Look at the marks', offers: [`${DEVILS}.middle`], text: [
        { says: ['Twelve rings are worn into the clay, one inside the other, like the rings on a table where twelve cups have stood. In the middle there is a spot that nothing has touched.', 'On the south side somebody from Caravan Rest has set up a stone. “Not before they have finished,” it says.'] },
        { says: ['There is one line of footprints that goes in along the rings, round and round. They are yours. No wind has filled them in.'], when: [{ did: `${DEVILS}.middle` }] },
      ] },
      { id: 'middle', name: 'The empty middle', use: 'Sit down in it', hidden: { until: [{ did: `${DEVILS}.middle` }], hint: 'You walk toward the middle of the pan, and have walked past it.' }, seat: 'The air stands still here, even now, like a room that has been left tidy.', text: [{ says: ['The sky is a little darker straight above you than it is anywhere else.'] }] },
      { id: 'hat', name: 'A hat, lying on the clay', use: 'Pick it up', hidden: { until: [{ did: `${DEVILS}.middle` }] }, offers: [`${DEVILS}.hat`], text: [
        { says: ['It is a carrier’s hat, wide, bleached nearly white, and not in the least dusty. There is a blue flower in the band.'] },
        { says: ['There is another one today. It is much smaller, and has ribbons.'], when: [{ did: `${DEVILS}.hat` }] },
      ] },
    ],
  },
  {
    id: FORD,
    people: [
      {
        id: 'zhai', name: 'Zhai Wu', who: 'The fordkeeper.', look: 'fisherman', serves: ['ferry'], offers: [`${FORD}.poles`],
        lines: [
          { says: 'Walk where the poles are. If the poles are not there, do not walk.' },
          { says: 'Twin Ropes sends me down whatever it has dropped. It is mostly insults. Once there was a quilt.', when: [{ met: 'zhai', days: 2 }] },
          { says: 'I do not take money off anybody who has held a pole for me. Get in. Sit in the middle, and do not point at things.', when: [{ did: `${FORD}.poles` }] },
        ],
      },
      {
        id: 'yin', name: 'Mrs Yin', who: 'She has come up from the south with everything she owns.', look: 'townswoman', offers: [`${FORD}.over`],
        lines: [
          { says: 'We are not staying. We are only waiting until we know where to.' },
          { says: 'They have let us have the end house. The roof is good. I keep waking up to see what is wrong, and there is nothing wrong.', when: [{ did: `${FORD}.over` }] },
          { says: 'My sister has gone to work on the boats. My father opens the door in the morning and shuts it at night. He says it closes better than the old one did.', when: [{ did: `${FORD}.over` }, { met: 'yin', days: 3 }] },
          { says: 'Nine of them have come up. Two are sulking. Somebody will have to be here in the autumn, to turn them. I told my father so. ‘Naturally,’ he said, and asked where the hoe was.', when: [{ used: `${L}:widowGourdsMelonField.tell` }] },
        ],
      },
      {
        id: 'jing', name: 'Brother Jing', who: 'He was sent to keep the river temple. He cannot swim.', look: 'monk', serves: ['feast'], offers: [`${FORD}.gauge`],
        lines: [
          { says: 'I came here to be near the water. I am. I should not like to be any nearer.' },
          { says: 'Zhai Wu is teaching me to float. He says that I pray too much, and that it makes me heavy.', when: [{ met: 'jing', days: 2 }] },
        ],
      },
      {
        id: 'porter', name: 'Bao San', who: 'He carries for whoever crosses.', look: 'porter',
        lines: [
          { says: 'Two coins a load, to the top of the bank. A stove is three. I did a stove for two last week, and I can still feel that stove.' },
          { says: 'The watchtower down there was gutted for its wood. So was my uncle’s bed. I have my suspicions about the bed.', when: [{ met: 'porter', days: 2 }] },
          { says: 'I go round by that hill now. It is longer by an hour, and I get there sooner. Last time there were three of us on the seat, all with loads. Nobody said anything. It was the best company I have had for years.', when: [{ used: `${L}:mapMendersRoof.roof` }, { chose: `${L}:mapMendersRoof.roof`, as: 'seat' }] },
        ],
      },
    ],
    things: [
      { id: 'pole', name: 'The marker pole at midstream', use: 'Hold on to it', seat: 'You can feel the river in it, a steady shiver, and now and then a knock as something goes by underneath.', text: [{ says: ['Notches are cut in it from top to bottom, one for every flood. Between two of them, for some reason, is a heart.'] }] },
      { id: 'wall', name: 'The wall of the ferry hut', use: 'Read the wall', text: [{ says: ['Strokes, in fives, from the floor up to the roof. It is every time that he has moved a pole. In one place the row breaks off. “Married,” it says. Then the strokes go on, on the same day.'] }] },
      { id: 'doorpost', name: 'The temple doorpost', use: 'Look at the lines', text: [
        { says: ['Fourteen years, fourteen lines. The highest is over your head.'] },
        { says: ['There is a new line, at the height of your belt. The paint is still soft.'], when: [{ chose: `${FORD}.gauge`, as: 'true' }] },
        { says: ['Beside the low line: “the river”. Beside the high one: “how it felt”.'], when: [{ chose: `${FORD}.gauge`, as: 'both' }] },
      ] },
    ],
    changed: [
      { id: 'yinLoom', when: [{ chose: `${FORD}.over`, as: 'loom' }] },
      { id: 'yinStove', when: [{ chose: `${FORD}.over`, as: 'stove' }] },
      { id: 'yinDoor', when: [{ chose: `${FORD}.over`, as: 'door' }] },
    ],
  },
  {
    id: ARCH,
    people: [
      {
        id: 'chang', name: 'Ah Chang', who: 'A guard. He is the tall one.', look: 'townsman', offers: [`${ARCH}.tracks`, `${ARCH}.customs`],
        lines: [
          { says: 'Halt. Or go in. I am supposed to say one of them.' },
          { says: 'I walked home over it again this morning. I had got nearly to the thorn when I remembered.', when: [{ did: `${ARCH}.tracks` }] },
        ],
      },
      {
        id: 'duan', name: 'Ah Duan', who: 'A guard. He is the other one.', look: 'townsman',
        lines: [
          { says: 'We have been guarding this for six years, and nothing has ever happened. That is either very good guarding, or it is chess.' },
          { says: 'It is his move. It has been his move since the new moon. I do not like to press him.', when: [{ met: 'duan', days: 2 }] },
        ],
      },
      {
        id: 'fu', name: 'Fu, called Honest', who: 'He sells pills off a tray.', look: 'merchant', offers: [`${ARCH}.pill`], hours: [18, 6],
        lines: [
          { says: 'Four in five are as good as the Hundred Pills’ own. I have never had that said about anybody who sold in a shop.' },
          { says: 'Ah, it is you. I have made it harder. I was up half the night.', when: [{ did: `${ARCH}.pill` }] },
        ],
      },
      {
        id: 'ou', name: 'Cutter Ou', who: 'She cuts stones, before witnesses.', look: 'townswoman', hours: [18, 6],
        lines: [
          { says: 'You buy it, I cut it. I do not know what is in it, and I do not say ‘ooh’. There are some who say ‘ooh’.' },
          { says: 'I have cut stones since I was twelve. Four times there was something in it that made the whole table go quiet. The other times, it is a stone. It is a perfectly good stone. No one ever says so.', when: [{ met: 'ou', days: 2 }] },
          { says: 'I did not cut yours. I think of it when it is quiet here. I do not say ‘ooh’. But I will tell you that I thought it.', when: [{ used: 'leviathanCoast:shipOnTheHill.cargo' }] },
        ],
      },
      {
        id: 'quiet', name: 'Madam Rou', who: 'She has the largest stall, and pays no tax on it.', look: 'merchant', serves: ['merchant', 'market'], hours: [18, 6],
        lines: [
          { says: 'There is a gate in the city that takes a tenth, and one at Saltgate that takes a tenth of what is left. Here you pay with a sore neck. Mind the arch.' },
          { says: 'Those passes are from a boy down in the reeds. He puts a goat into every one of them. We have customers who collect them.', when: [{ met: 'quiet', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'arch', name: 'A fallen red arch', use: 'Look up at it', text: [{ says: ['It came down in one piece, and stopped at the height of a man’s hat. The carving is upside down. It says “All Goods Must Be Shown”.'] }] },
      { id: 'table', name: 'The cutting table', use: 'Look at the table', text: [{ says: ['It is slate, wet, with a groove down the middle worn by the saw. Round the edge people have scratched what they hoped for. Nobody has gone back to scratch in what it was.'] }] },
    ],
  },
];
