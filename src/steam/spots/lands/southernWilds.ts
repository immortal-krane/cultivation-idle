// DRAFTS: who and what is at the new places of the Southern Wilds (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). What is done there is
// tasks/lands/southernWilds.ts. The owner said yes to them on 25 December 2026, and what ships is written from here.
import type { Ask, Spot } from '../types';

const L = 'southernWilds';
const did = (task: string): Ask => ({ did: `${L}:${task}` });
const chose = (task: string, as: string): Ask => ({ chose: `${L}:${task}`, as });
const days = (met: string, n: number): Ask => ({ met, days: n });

export const SOUTHERN_WILDS_SPOTS: Spot[] = [
  {
    id: `${L}:tentsOfLongGrass`,
    // Guest rights: a cushion, a place in the wrestling, a verse, and a stone of one's own.
    standing: [
      [did('tentsOfLongGrass.guest')],
      [did('tentsOfLongGrass.wrestle'), did('tentsOfLongGrass.song')],
      [did('tentsOfLongGrass.move'), days('eji', 2)],
      [did('herdersCount.stone'), days('rina', 5)],
    ],
    people: [
      {
        id: 'rina', name: 'Su Rina', who: 'The chief. She is twenty-four, and has been the chief for five years.', look: 'youthFemale', offers: [`${L}:tentsOfLongGrass.song`],
        lines: [
          { says: 'Sit. If you stand, everybody has to wonder what is the matter.' },
          { says: 'The dog has given up the good cushion for you. I should not lean on that friendship too hard.', when: [did('tentsOfLongGrass.guest')] },
          { says: 'They sang yours again last night. My uncle cried, but he cries at the tax collector too.', when: [did('tentsOfLongGrass.song')] },
          { says: 'You do not knock. You do not cough outside, either. You just come in, as rude as family.', when: [{ standing: 4 }] },
        ],
        asks: [
          { id: 'chief', ask: 'Ask how she came to be chief', says: 'Three wise old men all wanted it. I was the only one who had asked where the water was.' },
          { id: 'ride', ask: 'Ask whether they would teach you to ride', says: 'First you walk next to the horse for a year. Then the horse forgets that you are not a horse. Then you get on. That is all that there is to it.', when: [{ standing: 1 }] },
          { id: 'mare', ask: 'Ask about the grey mare', says: 'If ever she brings a foal to that stone, we shall not ask for it. We should only like to be told. My uncle wants to come and stand there with his hat off. He says that she will not know him. He says it every evening.', when: [{ used: 'venomJungle:windmaneFlats.salt' }] },
        ],
      },
      {
        id: 'eji', name: 'Granny Eji', who: 'She remembers which tent stood where, for sixty years back.', look: 'oldWoman', offers: [`${L}:tentsOfLongGrass.move`],
        lines: [
          { says: 'You have a face like a wet summer. That is a compliment. We like a wet summer.' },
          { says: 'It has never burned so evenly. I tell it about you when I put it to bed.', when: [did('tentsOfLongGrass.move')] },
          { says: 'You went to see the gap, then. The mare was called Never Mind.', when: [did('herdersCount.missing')] },
        ],
        asks: [{ id: 'grove', ask: 'Ask about the wood that walks', says: 'We camp where it has been. The ground is all turned over and black there, and the grass comes up like hair on a baby. It is a clean guest. It leaves a place better than it was.' }, { id: 'foal', ask: 'Ask what the new foal is called', says: 'Presently. I was allowed to choose. The children wanted Thunder. I said, wait and see how she gets up in the morning. She is still lying there. It suits her very well.', when: [{ used: 'redDust:dustwheelCircle.mare' }] }],
      },
      {
        id: 'muren', name: 'Muren', who: 'He wrestles. He also knits.', look: 'townsman', hours: [8, 22], offers: [`${L}:tentsOfLongGrass.wrestle`],
        lines: [
          { says: 'Have you a belt? You have! Then we know each other already.' },
          { says: 'My mother asks me what you eat. I said that I thought it was rage. She has made you a cheese.', when: [did('tentsOfLongGrass.wrestle')] },
          { says: 'I have knitted you a belt. The other one gives. I did not like to say so while I was winning.', when: [did('tentsOfLongGrass.wrestle'), days('muren', 3)] },
          { says: 'They have met, my mother and Old Mother Ke. They sat on a wall at Thornfold for a whole day and told each other what was wrong with the other one’s cheese. She came home singing. I had not known that she could.', when: [{ used: 'venomJungle:thornfold.cheese' }, { chose: 'venomJungle:thornfold.cheese', as: 'ash' }] },
        ],
      },
    ],
    things: [
      { id: 'door', name: 'The great tent', use: 'Wait to be let in', text: [{ says: ['The flap is open, and it is warm inside, and it smells of horse, milk and felt. Eighty people have stopped talking, out of kindness, so that you can be nervous in peace.'] }, { says: ['The flap is open. Nobody has stopped talking. In fact somebody is asking you what you think.'], when: [did('tentsOfLongGrass.guest')] }], offers: [`${L}:tentsOfLongGrass.guest`] },
      { id: 'pen', name: 'The foaling pen', use: 'Lean on the rail', text: [{ says: ['A foal, two days old, is finding out about legs. It has four, and it is quite sure about one of them.', 'Its mother chews and looks into the distance. She has seen this before, and knows how it ends.'] }] },
      { id: 'cushion', name: 'The good cushion', use: 'Sit down', hidden: { until: [did('tentsOfLongGrass.guest')] }, text: [{ says: ['It is embroidered with a running horse, by someone who had plainly rather been out riding.'] }], seat: 'The felt breathes in and out with the wind. The dog lies down on your feet, to make its position clear.' },
    ],
    changed: [{ id: 'campMoved', when: [did('tentsOfLongGrass.move')] }],
  },
  {
    id: `${L}:herdersCount`,
    people: [],
    things: [
      { id: 'rings', name: 'Seven rings of stones', use: 'Walk the rings', text: [{ says: ['The oldest stones are in the middle, and as you go outward it gets later. You have to walk a long way round to get through one bad decade.'] }], offers: [`${L}:herdersCount.missing`] },
      { id: 'gap', name: 'The gap in the ring', use: 'Stand in it', hidden: { until: [did('herdersCount.missing')] }, text: [{ says: ['It is as wide as a horse. With your arms held out you can touch the big year with one hand and the small year with the other.'] }, { says: ['You know what comes through here now, one morning in seven. You step out of the way of it, without thinking, although it is afternoon.'], when: [did('herdersCount.turn')] }], offers: [`${L}:herdersCount.turn`] },
      { id: 'edge', name: 'The outside of the seventh ring', use: 'Look at the newest stones', text: [{ says: ['The last stone is this spring’s. There is still a sling round it and a child’s mitten under it, where a corner had to be propped up.'] }, { says: ['Yours stands after the last one. The herd has been by. There is some wool on it, so it has been accepted.'], when: [did('herdersCount.stone')] }], offers: [`${L}:herdersCount.stone`] },
      { id: 'seat', name: 'The middle stone', use: 'Sit down', text: [{ says: ['It is low and flat. It is the first year. They had six horses, and were so pleased that they sat on it.'] }], seat: 'The top has been sat smooth. A lark goes up from behind the biggest of the stones, and you hear it long after you have lost it.' },
    ],
    changed: [
      { id: 'stoneBig', when: [chose('herdersCount.stone', 'big')] },
      { id: 'stoneSmall', when: [chose('herdersCount.stone', 'small')] },
      { id: 'stoneCracked', when: [chose('herdersCount.stone', 'cracked')] },
    ],
  },
  {
    id: `${L}:brokenOathCove`,
    people: [
      {
        id: 'quan', name: 'Fat Quan', who: 'He keeps the tavern. He is as thin as a mast.', look: 'host', hours: [10, 4], serves: ['restaurant'], offers: [`${L}:brokenOathCove.dice`, `${L}:brokenOathCove.cells`],
        lines: [
          { says: 'Hands on the bar. Lovely. Now you may have something to put in them.' },
          { says: 'It was very quiet this morning. Three captains came down one after another, looked at the empty cells, and said ‘Oh dear.’ I have never heard it said with so much joy.', when: [did('brokenOathCove.cells')] },
          { says: 'There is one table now. I have had to push the three together. Nobody knows where to look, so they are all looking at the pudding.', when: [chose('brokenOathCove.oath', 'truth')] },
          { says: 'Both hands! Look! I can carry two plates. I have dropped nine since you were here, because I am not used to it. But what a feeling.', when: [{ used: `${L}:brokenOathCove.oath` }, { chose: `${L}:brokenOathCove.oath`, as: 'leave' }] },
        ],
        asks: [
          { id: 'thin', ask: 'Ask why they call him fat', says: 'There was a Fat Quan when I came. It said so over the door. Paint is dear.' },
          { id: 'cook', ask: 'Ask about the third cell', says: 'Tan Popo. She has had the key since the first week. She cooks for all three crews, and it is the one door in the cove that nobody dares to knock at.', when: [did('brokenOathCove.cells')] },
        ],
      },
      {
        id: 'lou', name: 'Captain Lou', who: 'He has the hulk, a parrot, and a soft heart that he is ashamed of.', look: 'townsman',
        lines: [
          { says: 'Do not mind the parrot. It was brought up in a temple.' },
          { says: 'I have got a new hat now. It is a better hat. I do not want to talk about it.', when: [chose('brokenOathCove.oath', 'quarrel')] },
          { says: 'Ban has brought the anchor back. She left it outside my door, with a ribbon on. I fell over it.', when: [chose('brokenOathCove.oath', 'truth')] },
          { says: 'You told nobody? Not a soul? But then how is she to find out?', when: [chose('brokenOathCove.oath', 'leave')] },
        ],
      },
      {
        id: 'ban', name: 'Captain Ban', who: 'She chews liquorice and keeps accounts of who owes whom an apology.', look: 'townswoman',
        lines: [
          { says: 'You will have heard about an anchor. It was a very heavy anchor, and there were expenses.' },
          { says: 'It was the best fight for years. I have put it down under ‘Entertainment’.', when: [chose('brokenOathCove.oath', 'quarrel')] },
          { says: 'I went out and looked, after all this time. It is a very big rock.', when: [chose('brokenOathCove.oath', 'truth')] },
        ],
      },
      {
        id: 'mei', name: 'Captain Mei', who: 'She steers. In twenty years she has not hit anything.', look: 'stallholder', offers: [`${L}:brokenOathCove.oath`],
        lines: [
          { says: 'You walked in at the front with your hands open. Most people do it the other way about, and we have to fish them out.' },
          { says: 'If there were ever to be one ship again, it would need somebody who can count to three. I only mention it.', when: [chose('brokenOathCove.oath', 'truth')] },
          { says: 'Discreet people make me nervous. I keep telling you more and more, to see whether there is a bottom to it.', when: [chose('brokenOathCove.oath', 'leave')] },
        ],
        asks: [{ id: 'isles', ask: 'Ask about the pirates of the Isles', says: 'They have a hall. With a carpet. They take minutes. I would sooner be drowned.' }, { id: 'left', ask: 'Ask her about steering to the left', says: 'I tried it, for one whole day, and only to the left. Ban was sick. Lou said that it was like being young. We hit nothing, and we came home to supper from a side that none of us had ever seen. I have put it down as a manoeuvre.', when: [{ used: 'leviathanCoast:manWhoOwesABoat.float' }] }],
      },
    ],
    things: [
      { id: 'sign', name: 'The sign at the head of the path', use: 'Read the sign', text: [{ says: ['EMPTY HANDS WELCOME. FULL HANDS WILL BE EMPTIED.', 'It has been spelled correctly throughout, and there is a small picture of an anchor, crossed out, drawn in again, and crossed out.'] }] },
      { id: 'oath', name: 'A plank from a ship', use: 'Read the oath', text: [{ says: ['It hangs over the bar. “WE THREE SWEAR: Not to weep. To share the anchor. To steer by daylight. To be friends until we are drowned.”', 'The first three lines have been struck out. Each time it was with a different knife. The fourth line has been left.'] }, { says: ['It hangs over the bar. “WE THREE SWEAR: Not to weep. To share the anchor. To steer by daylight. To be friends until we are drowned.”', 'The first three lines have been struck out, each with a different knife. The fourth has been cut again, deeper. Under it is nailed a napkin with three thumbprints on it, and some gravy.'], when: [{ used: `${L}:brokenOathCove.oath` }, { chose: `${L}:brokenOathCove.oath`, as: 'truth' }] }] },
      { id: 'lookout', name: 'The lookout', use: 'Sit down', text: [{ says: ['Three telescopes on three nails. All of them are pointing at the other two ships.'] }], seat: 'Down on the slip two people are having words about a bucket. Up here you get only the vowels.' },
    ],
  },
  {
    id: `${L}:drumHoles`,
    people: [],
    things: [
      { id: 'mouth', name: 'Five holes in the rock', use: 'Lay a hand on the wall', text: [{ says: ['Boom, says the rock. The hunters up on the high ground have a name for it, and a song about it, and have never come down to look.', 'If you were very big, and lay on your side, asleep, with the sea for a blanket, it would sound like this from inside.'] }], offers: [`${L}:drumHoles.beat`] },
      { id: 'hoard', name: 'A flat stone, set on edge', use: 'Move the stone', hidden: { until: [did('drumHoles.beat')] }, text: [{ says: ['It fits its hole to a hair. This was somebody’s third or fourth stone. The ones that did not fit are lying about.'] }, { says: ['Thirty-one. You did not come to count them. You were only passing, three hours out of your way.'], when: [chose('drumHoles.hoard', 'count')] }], offers: [`${L}:drumHoles.hoard`] },
      { id: 'hands', name: 'A row of small hands', use: 'Look at the hands', hidden: { until: [did('drumHoles.beat')] }, text: [{ says: ['Nine of them, red, in order of size. The smallest is only a smudge with a thumb. You can see how it was held up to reach.'] }, { says: ['Nine of them, in order of size. You know this red. In the cave by the trackers’ road there are eleven people lying on their stomachs, and now you know where they had left the children.'], when: [did('galleryOfHands.light')] }] },
      { id: 'ledge', name: 'The dry ledge', use: 'Sit down', hidden: { until: [did('drumHoles.beat')] }, text: [{ says: ['The spray comes up to within a finger’s breadth of it and no further, and has done for a very long time. The line is as straight as a shelf.'] }], seat: 'Six, and one. Before long you are breathing in on the seventh too.' },
    ],
  },
  {
    id: `${L}:shellbackStrand`,
    people: [],
    things: [
      { id: 'ledge', name: 'The watcher’s ledge', use: 'Put your lantern out', text: [{ says: ['There is a hollow in the rock just as long as a person lying down, and a ring in the wall where a lantern may hang, unlit, so that it is not in the way of your elbow.', 'In Cordhaven they say that there is nothing here. They say it quickly, and all in the same words.'] }], offers: [`${L}:shellbackStrand.watch`], seat: 'The sea draws its breath through the stones. Out beyond the surf something as big as a boat is waiting until you are quiet.' },
      { id: 'nests', name: 'A patch of sand with a dip in it', use: 'Kneel down', hidden: { until: [did('shellbackStrand.watch')] }, text: [{ says: ['If you lay your ear to it, you can hear a sort of whispering. They all have to agree on the day.'] }], offers: [`${L}:shellbackStrand.hatch`] },
      { id: 'tracks', name: 'Tracks down to the water', use: 'Look at the tracks', text: [{ says: ['It looks as if sixty people had each dragged a cartwheel out of the sea, thought better of it, and dragged it back.'] }, { says: ['Beside the great tracks run some very small ones, like a row of stitches. They go all the way down. So do yours, on tiptoe.'], when: [did('shellbackStrand.hatch')] }] },
      { id: 'plate', name: 'A shed plate of shell', use: 'Pick it up', text: [{ says: ['It is as big as a tray, and has rings in it like a tree. Between the fortieth and the forty-first is the mark of a harpoon. There are ninety more after that.', 'You put it back. It does not seem finished with the beach.'] }] },
    ],
  },
  {
    id: `${L}:hallOfSharedBreath`,
    // A friend of the Hall, then a reader, a speaker, and at last somebody whom the beasts send for.
    standing: [
      [did('hallOfSharedBreath.chosen')],
      [did('hallOfSharedBreath.tracks'), days('hai', 2)],
      [did('hallOfSharedBreath.breath'), did('hallOfSharedBreath.heal')],
      [did('swallowingGreen.poles'), days('yuan', 5)],
    ],
    people: [
      {
        id: 'yuan', name: 'Speaker Yuan Qi', who: 'She speaks for the Hall. For whom else she speaks depends on who has come in.', look: 'oldWoman', offers: [`${L}:hallOfSharedBreath.breath`],
        lines: [
          { says: 'Come in and stand still. The tiger would like to smell your hand. She is not asking me, she is asking you.' },
          { says: 'The pangolin has sent word that you are to be let in at any time. It came by way of a deer, two rats and the cook.', when: [did('hallOfSharedBreath.chosen')] },
          { says: 'She asks when the one who breathed first is coming back. She does not have a word for your name. I looked for a better one, and could not find it.', when: [did('hallOfSharedBreath.breath')] },
          { says: 'You will be called a speaker now. It means that you say less.', when: [{ standing: 4 }] },
        ],
        asks: [
          { id: 'own', ask: 'Ask which of the beasts are theirs', says: 'None. We have some people, though, who belong to the beasts. The fat man at the gate is the tusker’s.' },
          { id: 'hunters', ask: 'Ask about the hunters at Redcord', says: 'They send us the calves. After the hunt somebody stands at the gate in the dark, puts down a basket and runs. We quarrel with them every month in writing. We have never mentioned the baskets.' },
        ],
      },
      {
        id: 'bo', name: 'Bo Lin', who: 'She has the nursery and the healing pens, and hay in her hair.', look: 'discipleFemale', hours: [6, 20], offers: [`${L}:hallOfSharedBreath.chosen`, `${L}:hallOfSharedBreath.heal`],
        lines: [
          { says: 'Shoes off. It is not for the floor. Nobody in here has shoes, and they feel it.' },
          { says: 'He eats now. He used to eat when he thought that no one was looking. Now he looks round first, to see whether it is you.', when: [did('hallOfSharedBreath.chosen')] },
          { says: 'You are wearing the hat. Did he sneeze? He asked for you. That is what that was.', when: [did('hallOfSharedBreath.heal')] },
        ],
      },
      {
        id: 'hai', name: 'Hai Tong', who: 'He is the librarian of nine thousand footprints.', look: 'scholar', hours: [8, 19], offers: [`${L}:hallOfSharedBreath.tracks`],
        lines: [
          { says: 'Kindly walk along the wall. You are leaving things in the clay that I shall have to file.' },
          { says: 'I have filed you. Third room, between ‘Tusker’ and ‘Undecided’.', when: [days('hai', 2)] },
        ],
        asks: [{ id: 'last', ask: 'Ask which tray he would save from a fire', says: 'The one on the top shelf. My wife stepped in it. She was only bringing me my lunch. She was very cross about the shoe.' }],
      },
    ],
    things: [
      { id: 'gate', name: 'The root gate', use: 'Look up', text: [{ says: ['Two roots, each as thick as a house, have grown up out of the ground, met, and gone down again. Nobody built it. The Hall was put where the gate was.', 'There is a bell for visitors, as high up as a roof. It is not for that sort of visitor.'] }] },
      { id: 'pangolin', name: 'A bucket by the nursery door', use: 'Look into the bucket', hidden: { until: [did('hallOfSharedBreath.chosen')] }, text: [{ says: ['A ball of brown scales. It opens by a finger’s breadth. An eye, half an ear, and the point of a nose appear. The nose confirms something.', 'It shuts again. It has been a full day.'] }] },
      { id: 'hearth', name: 'The breath hall', use: 'Sit down', text: [{ says: ['Moss on the floor, one great window full of leaves, and in the middle the old tusker, going up and down.'] }], seat: 'She is as warm as a stove, and goes up and down. A badger moves over for you.' },
    ],
  },
  {
    id: `${L}:rootSagesTree`,
    people: [
      {
        id: 'sage', name: 'The Root Sage', who: 'He sits inside the tree. It grew round him, and he let it.', look: 'oldMan', serves: ['master'], offers: [`${L}:rootSagesTree.lesson`],
        lines: [
          { says: 'He is looking at you. You have the feeling that he has not finished with whoever was here before.' },
          { says: 'You. Already?', when: [did('rootSagesTree.lesson')] },
          { says: 'Honey.', when: [did('honeyHunters.comb')] },
          { says: '“Is it still thinking?” says the Root Sage. You have not even sat down yet. For him that is a speech.', when: [{ used: 'venomJungle:ninthJarHouse.partner' }, { chose: 'venomJungle:ninthJarHouse.partner', as: 'empty' }] },
        ],
        asks: [{ id: 'long', ask: 'Ask how long he has been sitting here', says: 'He thinks about it. You go for a walk, and eat something, and come back. “Which time?” says the Root Sage.' }],
      },
    ],
    things: [
      { id: 'edge', name: 'The edge of the noise', use: 'Listen', text: [{ says: ['There are so many birds that it takes a moment to hear them singly, just as you do not see leaves.'] }, { says: ['You find it at once now. You go by the quiet, as other people go by a church tower.'], when: [did('rootSagesTree.birds')] }], offers: [`${L}:rootSagesTree.birds`] },
      { id: 'bark', name: 'The door of bark', use: 'Lay a hand on it', hidden: { until: [did('rootSagesTree.birds')] }, text: [{ says: ['Something is going up inside, very slowly: water, you suppose. It has been on its way to the top since the spring before last.'] }] },
      { id: 'root', name: 'A root at the right height', use: 'Sit down', hidden: { until: [did('rootSagesTree.birds')] }, text: [{ says: ['When you were first here it was a little too low. You are nearly sure of it.'] }], seat: 'Low down in the wood something creaks, and has not finished creaking when you get up again.' },
    ],
  },
  {
    id: `${L}:silentSawyard`,
    people: [],
    things: [
      { id: 'book', name: 'The tally office', use: 'Open the tally book', text: [{ says: ['Page after page of the same tidy hand: so many trunks, so many planks, so many for Cordhaven. In the margins he drew birds. As the pages go on there are fewer trees in the numbers, and fewer birds in the margins.', 'On the last page there are none.'] }], offers: [`${L}:silentSawyard.day`] },
      { id: 'cart', name: 'A cart with a tree through it', use: 'Look at the cart', text: [{ says: ['The tree is as thick as your arm. It has lifted the front wheels a hand’s breadth off the ground, and seems to be in no doubt about the rest.'] }] },
      { id: 'gutter', name: 'The gutter of the saw house', use: 'Look into it', hidden: { until: [did('silentSawyard.day')] }, text: [{ says: ['Leaves, sawdust, and one small green thing with its mind made up.'] }, { says: ['Leaves and sawdust. It looks like a gutter now, and rather dull.'], when: [did('silentSawyard.plant')] }], offers: [`${L}:silentSawyard.plant`] },
      { id: 'bench', name: 'The bench outside the bunk house', use: 'Sit down', text: [{ says: ['Twelve sets of initials, and a draughts board cut into the wood between the fifth and the sixth.'] }], seat: 'A branch has grown as far as the back of the bench. It touches your shoulder whenever there is a wind.' },
    ],
    changed: [
      { id: 'treeStump', when: [chose('silentSawyard.plant', 'stump'), did('silentSawyard.plant')] },
      { id: 'treeDoor', when: [chose('silentSawyard.plant', 'door'), did('silentSawyard.plant')] },
      { id: 'treeLight', when: [chose('silentSawyard.plant', 'light'), did('silentSawyard.plant')] },
    ],
  },
  {
    id: `${L}:upperleaf`,
    people: [
      {
        id: 'cheng', name: 'Cheng Zhong', who: 'He works the lift, and knows what everybody weighs.', look: 'porter', hours: [6, 21], offers: [`${L}:upperleaf.lift`],
        lines: [
          { says: 'Stand on the plate. Breathe out. Thank you. It will go no further than the nine trees.' },
          { says: 'You are up a little since last time. Boots, I dare say. I always say boots.', when: [days('cheng', 2)] },
          { says: 'She walks already, that child. Nearly fifteen catties. I have seen dumplings with less character.', when: [did('upperleaf.lift'), days('cheng', 4)] },
        ],
      },
      {
        id: 'luo', name: 'Luo Diao', who: 'She teaches carving. She has nine fingers and no regrets.', look: 'townswoman', hours: [8, 19], offers: [`${L}:upperleaf.post`],
        lines: [
          { says: 'You hold a cup well. We can work with that.' },
          { says: 'My mother always said that a good post is one that nobody notices. I tell everyone about yours. Bother the woman.', when: [chose('upperleaf.post', 'grip')] },
          { says: 'I have had to put up a notice on the ninth bridge: IT IS A PANGOLIN. They were beginning to quarrel.', when: [chose('upperleaf.post', 'beast')] },
          { says: 'The whole of the fifth tree wants a post with a knot now. I have to go looking for bad wood.', when: [chose('upperleaf.post', 'knot')] },
        ],
        asks: [{ id: 'finger', ask: 'Ask about the tenth finger', says: 'It is in the rail of the third bridge. We were in the middle of a post. It seemed a pity to stop.' }],
      },
      {
        id: 'mayor', name: 'Mayor Shu Gaoming', who: 'He is the mayor of a town in the treetops, and he is afraid of heights.', look: 'townsman', hours: [8, 18], serves: ['board'], offers: [`${L}:upperleaf.mayor`],
        lines: [
          { says: 'Come away from the window, there is a good fellow. No, I can see it perfectly well from here.' },
          { says: 'I have been as far as the second tree by myself. I did not look, but I was there. There is a man who sells buns!', when: [did('upperleaf.mayor')] },
          { says: 'I opened my eyes on the longest bridge, you know. I do not tell people. I only want one person to know it.', when: [did('upperleaf.mayor'), days('mayor', 3)] },
        ],
        asks: [{ id: 'why', ask: 'Ask why he stood for mayor', says: 'I was born on this tree. I had never been off it. They needed somebody who would always be in.' }],
      },
      {
        id: 'xiaodeng', name: 'Xiaodeng', who: 'She is eight. She counts the lamps at Redcord every evening.', look: 'childGirl', hours: [17, 21], offers: [`${L}:upperleaf.lamps`],
        lines: [
          { says: 'You are standing in front of the baker’s and both the Zhous.' },
          { says: 'He came up on the lift on his day off and I showed him which one he is. He said that it was the best one. It is not. It is just the one that I like.', when: [did('upperleaf.lamps')] },
        ],
      },
      {
        id: 'wan', name: 'Ye Wan', who: 'She has the inn. The beds hang on ropes.', look: 'teaMaster', serves: ['bed', 'restaurant'],
        lines: [
          { says: 'It sways for the first night. After that it is the ground that does it.' },
          { says: 'I have given you the one by the trunk. You can hear him creak. The regulars all fight over it.', when: [days('wan', 2)] },
        ],
      },
      {
        id: 'guozi', name: 'Qiao Guozi', who: 'He has a stall on the market ring, and has only once dropped anything.', look: 'townsman', hours: [8, 19], serves: ['market', 'union'],
        lines: [
          { says: 'Everything that I have is tied to something. If you want to see a melon, pull the string.' },
          { says: 'It was a pumpkin. It was in my father’s time. Nobody was hurt. They still say ‘mind out’ to each other when I open the shutter.', when: [days('guozi', 2)] },
        ],
      },
    ],
    things: [
      { id: 'garden', name: 'The hanging gardens', use: 'Look at the beds', text: [{ says: ['Beans, onions and lettuces, growing in baskets, out over nothing. The onions have been planted upside down in one of them, to see. They have not minded.'] }, { says: ['In the last basket there is a pot under a glass, and a chair beside it, and a gardener asleep in the chair. In the pot is something with one leaf. It is a shape of leaf that you have never seen before, and nor has anyone else.'], when: [chose('honeyglassBank.seed', 'plant')] }] },
      { id: 'library', name: 'The library in the hollow', use: 'Read a page', text: [{ says: ['The shelves run round the inside of the trunk, and there is a ladder. The books have to be moved outward by one shelf every thirty years, since the tree is still growing.', 'You take out one called “On Falling”. It is quite short.'] }] },
      { id: 'deck', name: 'The watch deck', use: 'Sit down', text: [{ says: ['The boards are warm. Below you a hawk is going round, and it is a strange thing to look at the top of a hawk.'] }], seat: 'All nine trees move together, a very little, as people do in a boat when somebody has got in.' },
    ],
    changed: [{ id: 'amberSeedling', when: [chose('honeyglassBank.seed', 'plant')] }],
  },
  {
    id: `${L}:cordsEnd`,
    people: [
      {
        id: 'jie', name: 'Mrs Jie', who: 'She makes the red cord. Her arms are red to the elbow.', look: 'townswoman', hours: [6, 20], offers: [`${L}:cordsEnd.cord`],
        lines: [
          { says: 'Do not shake hands with me unless you mean to keep it up. It does not wash off for a week.' },
          { says: 'He came! With a melon! He says that he thought about it every spring, and that by the tenth it was embarrassing.', when: [chose('cordsEnd.cord', 'untie')] },
          { says: 'Yours is still up. That is good. I like to see them and I like to see them gone, and I do not know which more.', when: [chose('cordsEnd.cord', 'self')] },
          { says: 'I looked at the bow this morning. It is a good bow. Nothing yet.', when: [chose('cordsEnd.cord', 'other')] },
        ],
        asks: [{ id: 'red', ask: 'Ask why it is red', says: 'Beasts cannot see it, so they leave it alone. People can, so they do not. It would work just as well the other way about, my husband used to say. He never wore one either.' }],
      },
      {
        id: 'nan', name: 'Nan Ju', who: 'A tracker. You may hire her by the day.', look: 'discipleFemale', hours: [5, 16], offers: [`${L}:cordsEnd.tracker`],
        lines: [
          { says: '…Left boot. Heel’s loose.' },
          { says: 'Fixed it. Good.', when: [days('nan', 2)] },
          { says: 'Had her calf. The ninth. Both well.', when: [did('cordsEnd.tracker'), days('nan', 3)] },
        ],
      },
      {
        id: 'pi', name: 'Old Pi', who: 'He has the trophy shop. He has never been into the forest.', look: 'merchant', hours: [8, 20], serves: ['market'],
        lines: [
          { says: 'Magnificent, is it not? It nearly had my arm off. I mean, when it fell off the wall.' },
          { says: 'It is back. I dust it, I turn the price round, I hang it up. It is more like keeping a lodger.', when: [did('cordsEnd.trophy')] },
          { says: 'I have put up a new nail, at the front, where the light is. It is for things that were given. There is nothing on it so far. I dust the nail.', when: [{ used: `${L}:hallOfSharedBreath.chosen` }] },
        ],
      },
      {
        id: 'daniu', name: 'Shi Daniu', who: 'He cuts hay. At the moment he is holding a skull.', look: 'farmer', offers: [`${L}:cordsEnd.trophy`],
        lines: [
          { says: 'Does it look natural? If I put one foot on it?' },
          { says: 'He is coming again next month. He is bringing his own scythe.', when: [chose('cordsEnd.trophy', 'hay')] },
          { says: 'He has told me how it really was with the thunderstorm. There was a mouse, and he was on a chair. He made me swear.', when: [chose('cordsEnd.trophy', 'swear')] },
          { says: 'We laughed until my wife came in. Now she has a skull at each end of the sideboard, to teach us.', when: [chose('cordsEnd.trophy', 'truth')] },
        ],
      },
      {
        id: 'guan', name: 'Guan Liu', who: 'He has the inn on the desert road.', look: 'host', serves: ['bed', 'restaurant', 'board'],
        lines: [
          { says: 'In from the sand, or out from the trees? I only ask because of the sheets.' },
          { says: 'Neither, this time? Then you have come for the soup. Nobody has ever come just for the soup. I must sit down.', when: [days('guan', 3)] },
        ],
      },
      {
        id: 'sha', name: 'Sha Yuan', who: 'A trader from Mirage Sands. She does not like trees.', look: 'townswoman', comes: { oneIn: 3 }, serves: ['merchant'],
        lines: [
          { says: 'They stand so close together. Where I come from we should ask what they were hiding.' },
          { says: 'I went in as far as the first bend. It was dark, and something dripped on me. I have told them at home that I was attacked.', when: [days('sha', 2)] },
        ],
      },
    ],
    things: [
      { id: 'tree', name: 'The red tree', use: 'Look at the cords', text: [{ says: ['It must have had leaves once, and very likely still has them. All that you can see is cord, bright on the outside, and pink, and then white towards the trunk.', 'When the wind blows, it does not rustle. It sounds like a great many people putting on their coats.'] }] },
      { id: 'skull', name: 'An extremely big skull', use: 'Look at it closely', text: [{ says: ['There is no hole in it, from any arrow or spear. She was seventy or eighty years old, by the teeth. She lay down.'] }] },
      { id: 'bench', name: 'The bench in the yard', use: 'Sit down', text: [{ says: ['One end of it has sand under it and the other end has leaves.'] }], seat: 'You sit where the hot wind stops and the damp one begins. You can lean from the one into the other.' },
    ],
    changed: [
      { id: 'cordLow', when: [chose('cordsEnd.cord', 'self')] },
      { id: 'cordBow', when: [chose('cordsEnd.cord', 'other')] },
    ],
  },
  {
    id: `${L}:galleryOfHands`,
    people: [],
    things: [
      { id: 'boulder', name: 'A boulder with a hand on it', use: 'Put your hand on it', text: [{ says: ['It fits. The thumb is pointing at the ferns.'] }], offers: [`${L}:galleryOfHands.light`] },
      { id: 'walls', name: 'The painted walls', use: 'Move the lamp', hidden: { until: [did('galleryOfHands.light')] }, text: [{ says: ['The tusker charges when you want her to and stops when you want her to. After a while you feel that you ought to let her graze.'] }] },
      { id: 'fawn', name: 'A fawn in white clay', use: 'Kneel down', hidden: { until: [did('galleryOfHands.light')] }, text: [{ says: ['It is looking at whoever painted it, and wondering whether there is any more.'] }, { says: ['There is a second hand beside the first now. You could not say that the fawn looks different, and still you do not turn your back on it when you go.'], when: [chose('galleryOfHands.fawn', 'hand')] }, { says: ['It has grass to stand in. You see now that the two long strokes are just where the wind would have been.'], when: [chose('galleryOfHands.fawn', 'grass')] }], offers: [`${L}:galleryOfHands.fawn`] },
      { id: 'floor', name: 'The floor of the middle room', use: 'Sit down', hidden: { until: [did('galleryOfHands.light')] }, text: [{ says: ['Trodden clay, and in it the prints of bare feet, some large, some small. Two of the small ones are much too far apart. Someone jumped.'] }, { says: ['Trodden clay, and in it the prints of bare feet, some large, some small. Two of the small ones are much too far apart.', 'Where they come down again lies a shell with a hole in it. It looks as if it had flown off just at that moment, and nobody had stopped for it.'], when: [{ used: `${L}:drumHoles.hoard` }, { chose: `${L}:drumHoles.hoard`, as: 'shell' }] }], seat: 'The clay is cool. You put your hand down flat, and there is a heel under it, about as long as your thumb.' },
    ],
    changed: [
      { id: 'handOnWall', when: [chose('galleryOfHands.fawn', 'hand')] },
      { id: 'grassOnWall', when: [chose('galleryOfHands.fawn', 'grass')] },
    ],
  },
  {
    id: `${L}:swallowingGreen`,
    people: [],
    things: [
      { id: 'pole', name: 'The first pole', use: 'Take the bag of seed', text: [{ says: ['A bag hangs on a peg, and a wooden scoop beside it. The Hall fills the bag on market days. The sparrows know when it is market day.'] }], offers: [`${L}:swallowingGreen.seed`] },
      { id: 'space', name: 'A space between two poles', use: 'Look across it', hidden: { until: [did('swallowingGreen.seed')] }, text: [{ says: ['It is only a lawn. That is the whole trouble with it.'] }, { says: ['Eight poles, evenly spaced, like a sentence that somebody has at last finished.'], when: [did('swallowingGreen.poles')] }], offers: [`${L}:swallowingGreen.poles`] },
      { id: 'lost', name: 'What the Green gave back', use: 'Look at the bank', hidden: { until: [did('swallowingGreen.seed')] }, text: [{ says: ['Every few years it brings something up, on this side, and always very clean. There is a cartwheel, a prayer drum, a wooden leg and a left-hand glove.', 'The Hall keeps them in a row in the dry, in case anybody should come and ask. For the leg, somebody did.'] }] },
      { id: 'clover', name: 'A firm place in the clover', use: 'Sit down', hidden: { until: [did('swallowingGreen.seed')] }, text: [{ says: ['There are nine leaves on some of them. You count one three times and get a different answer each time, and it waves at you.'] }], seat: 'The whole meadow is afloat, and you with it. A frog goes by underneath. You feel it pass.' },
    ],
    changed: [{ id: 'newPoles', when: [did('swallowingGreen.poles')] }],
  },
  {
    id: `${L}:honeyglassBank`,
    people: [
      {
        id: 'po', name: 'Grandmother Po', who: 'She pans the stream, and counts children.', look: 'oldWoman', offers: [`${L}:honeyglassBank.pan`, `${L}:honeyglassBank.seed`],
        lines: [
          { says: 'One, two, three… There is another one somewhere. If you see it, it is the one with no trousers.' },
          { says: 'A boy came running from Upperleaf, all that way, to say that it has a leaf. He forgot to say anything else. He just stood there in the stream and shone.', when: [chose('honeyglassBank.seed', 'plant')] },
          { says: 'He sleeps with it. I have told him that it does not need to be kept warm. He says that it does not need to, but it likes it.', when: [chose('honeyglassBank.seed', 'youngest')] },
          { says: 'Do you still look at it at noon? So did I, with mine. It went for a roof in the end. It is a good roof.', when: [chose('honeyglassBank.seed', 'whole')] },
        ],
        asks: [{ id: 'mine', ask: 'Ask why they do not dig for it', says: 'My husband wished to dig. I said: the bank gives us a handful a day, and it has never yet sent a bill.' }],
      },
      {
        id: 'smallest', name: 'The smallest one', who: 'He is four. He has no trousers on.', look: 'childBoy', hours: [7, 19],
        lines: [
          { says: 'I had half a gnat.' },
          { says: 'I have a TREE. It is in here. It is asleep. You gave it to me. You cannot have it back, but you can look.', when: [chose('honeyglassBank.seed', 'youngest')] },
        ],
      },
    ],
    things: [
      { id: 'bank', name: 'The cut in the bank', use: 'Look into the cut', text: [{ says: ['The earth is dark, with a yellow line through it, no thicker than a finger. That was a forest, and one hot summer it wept.'] }] },
      { id: 'tin', name: 'The good tin', use: 'Look inside', hidden: { until: [did('honeyglassBank.pan')] }, text: [{ says: ['An ant. A gnat. A gnat. A leaf with a bite out of it. Then there is a milk tooth, which is not amber at all, but had been thought worthy.'] }] },
    ],
  },
  {
    id: `${L}:walkingGrove`,
    people: [],
    things: [
      { id: 'grove', name: 'A small wood', use: 'Count the trees', text: [{ says: ['Fourteen. A cuckoo is sitting in one of them with the expression of somebody who has got into the wrong coach.'] }, { says: ['Fourteen. The one with your ribbon stands at the edge now, on the side that you came from.'], when: [did('walkingGrove.ribbon')] }], offers: [`${L}:walkingGrove.ribbon`] },
      { id: 'hollow', name: 'A hollow between the roots', use: 'Lie down', hidden: { until: [did('walkingGrove.ribbon')] }, text: [{ says: ['It is filled with dry leaves, and they have been shaken up like a pillow.'] }, { says: ['The leaves have been shaken up. There is rather more room in the hollow than before, and it is your sort of length.'], when: [did('walkingGrove.sleep')] }], offers: [`${L}:walkingGrove.sleep`], seat: 'Nothing moves. Every leaf is still, and all of them went still at the same moment.' },
      { id: 'patch', name: 'A patch of black earth', use: 'Look at the patch', text: [{ says: ['It is round, and as soft as cake. Here and there on the edge the grass has been pressed down in a long mark, pointing east, with great delicacy, as one walks through a room where people are asleep.'] }] },
    ],
    changed: [{ id: 'ribbonTied', when: [did('walkingGrove.ribbon')] }],
  },
  {
    id: `${L}:barrowOfTheWoodsBride`,
    people: [],
    things: [
      { id: 'loom', name: 'Her loom', use: 'Look at the cloth', text: [{ says: ['The cloth goes over the beam and down into a basket. You follow it with your fingers: nine hundred years of it, a row for every week.', 'There are plain years. There is a stretch, quite early on, where she has made a mistake in every row, and one can tell that she was laughing.'] }, { says: ['It is finished. The end has been knotted, and it was not you who did that.'], when: [did('barrowOfTheWoodsBride.weave')] }], offers: [`${L}:barrowOfTheWoodsBride.threads`, `${L}:barrowOfTheWoodsBride.weave`] },
      { id: 'shoes', name: 'A pair of red shoes', use: 'Look at the shoes', text: [{ says: ['They stand by the root door with the toes pointing in. She had made up her mind before she took them off.'] }] },
      { id: 'window', name: 'A window onto roots', use: 'Look out', hidden: { until: [did('barrowOfTheWoodsBride.weave')], hint: 'The door at the back is a root, as thick as your body. There is no handle, and no gap to put a knife in.' }, text: [{ says: ['Roots, and dark earth, and a beetle on its way home. On the sill lies a thimble.'] }], offers: [`${L}:barrowOfTheWoodsBride.window`] },
      { id: 'cups', name: 'Two cups on a shelf', use: 'Look at the cups', hidden: { until: [did('barrowOfTheWoodsBride.weave')] }, text: [{ says: ['There is a dry ring of tea in one. In the other is rainwater, quite fresh, and a leaf.'] }] },
    ],
    changed: [{ id: 'innerDoorOpen', when: [did('barrowOfTheWoodsBride.weave')] }],
  },
  {
    id: `${L}:honeyHunters`,
    people: [
      {
        id: 'yan', name: 'Yan Shan', who: 'A honey hunter. She goes over the edge first.', look: 'townswoman', hours: [6, 12], comes: { oneIn: 2 }, offers: [`${L}:honeyHunters.rope`, `${L}:honeyHunters.smoke`, `${L}:honeyHunters.comb`],
        lines: [
          { says: 'Speak low. They do not mind us, but they do not like opinions.' },
          { says: 'Upperleaf has asked who was on the rope. They say that the comb came up without a crack. I said that it was a cousin.', when: [did('honeyHunters.rope')] },
          { says: '“More”? He said “more”? My mother used to say that all she ever wanted was one word out of that tree. I shall go and tell her stone.', when: [did('honeyHunters.comb')] },
        ],
        asks: [{ id: 'tree', ask: 'Ask about the tree with no birds', says: 'It is up on the shelf, north and east. We leave a comb there. The birds are not afraid of it, mind. They are only being polite.' }],
      },
      {
        id: 'elder', name: 'The elder boy', who: 'He has his foot on the rope.', look: 'youthMale', hours: [6, 12], comes: { oneIn: 2, with: 'yan' },
        lines: [
          { says: 'I always stand here. She thinks that it is for the view. I would be grateful if you did not tell her.' },
          { says: 'I took my foot off, while you had it. I only noticed afterwards.', when: [did('honeyHunters.rope')] },
        ],
      },
      {
        id: 'younger', name: 'The younger boy', who: 'He prays, today.', look: 'childBoy', hours: [6, 12], comes: { oneIn: 2, with: 'yan' },
        lines: [
          { says: 'I have done the mountain, the rope and the bees. I do not know whom to do next. Shall I do you?' },
          { says: 'I did you. It took ages. What have you been up to?', when: [days('younger', 2)] },
        ],
      },
    ],
    things: [
      { id: 'edge', name: 'The edge of the gorge', use: 'Look over', text: [{ says: ['It is a long way down, and for the whole of the way it hums.', 'The combs hang under the rock like great brown tongues. A shiver runs across one of them from top to bottom. That is ten thousand bees, telling a hornet to think again.'] }] },
      { id: 'groove', name: 'A groove in the rock', use: 'Lay a finger in it', text: [{ says: ['It goes over the edge, and it is as smooth as the inside of a cup. One rope did not do that, or ten.'] }] },
    ],
  },
  {
    id: `${L}:oysterRacks`,
    people: [
      {
        id: 'haoyi', name: 'Hao Yi', who: 'The eldest. She seeds the pearls.', look: 'washerwoman', hours: [6, 20], offers: [`${L}:oysterRacks.pearl`],
        lines: [
          { says: 'Take care on the third plank. We know about it. We have been meaning to for years.' },
          { says: 'I have put yours in the window, the picture of it I mean. I drew it. I am no hand at drawing. It looks like an egg with a grievance.', when: [did('oysterRacks.pearl')] },
        ],
        asks: [{ id: 'shore', ask: 'Ask how they came to live here', says: 'We rowed out for one day to see whether the water was any good. That was nineteen years ago. San was born on the landing. I dare say that we ought to go back for the washing.' }],
      },
      {
        id: 'haoer', name: 'Hao Er', who: 'The middle one. She has the smoke house, and has stopped trying to get a word in.', look: 'townswoman', hours: [6, 20],
        lines: [
          { says: 'Go on in, they are both talking. I shall be out here with the fish.' },
          { says: 'You came round the back. Nobody comes round the back. Have an oyster. It is oak, and I shall not tell them about the pepper.', when: [days('haoer', 2)] },
          { says: 'Netmend has asked for forty of the ones with the pepper. I have not told my sisters. I am enjoying it.', when: [days('haoer', 4)] },
        ],
      },
      {
        id: 'haosan', name: 'Hao San', who: 'The youngest. She has never lost.', look: 'youthFemale', hours: [6, 20], offers: [`${L}:oysterRacks.shuck`],
        lines: [
          { says: 'You have not come about oysters. I can see it from your hands. Sit down, and we will do something about that.' },
          { says: 'I practised last night. Not because of you. I just happened to be up until four.', when: [did('oysterRacks.shuck')] },
        ],
      },
    ],
    things: [
      { id: 'racks', name: 'Sixty racks in brown water', use: 'Look along the racks', text: [{ says: ['Bamboo, rope and patience. When the tide is going out they come up one after another, dripping, like people getting out of a bath.'] }] },
      { id: 'drawer', name: 'The bandage drawer', use: 'Open the drawer', text: [{ says: ['Bandages, rolled. A bottle of something brown. A list of names, with dates. The naval captain is in it three times.'] }] },
      { id: 'landing', name: 'The end of the landing', use: 'Sit down', text: [{ says: ['Past the third plank there is a place in the sun, with a heap of shells on either side to put your elbows on.'] }], seat: 'The tide comes in under the boards. Behind you both sisters are talking at once, and none of it is about you.' },
    ],
  },
];
