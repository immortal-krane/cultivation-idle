// DRAFTS: the second layer of the Frostpeak Range (docs/world-plan/improve/HOW.md). Nothing of the game may import this file.
// The monastery and the settlements are in frostpeakSect.ts.
//
// The sky of this land knows only snow and clear weather, and in winter only snow: nothing here waits for a clear day in winter.
import type { More } from '../../works/types';
import type { Mark } from '../../tasks/types';

const L = 'frostpeak';
const at = (id: string, says: string, after?: number): Mark => ({ id, says, ...(after ? { after } : {}) });
const T = {
  weight: `${L}:nineHundredthStep.weight`, listening: `${L}:listeningBladeRetreat.listening`, ice: `${L}:lowthaw.ice`, falling: `${L}:templeOfTheFallingWater.falling`,
  mountain: `${L}:painterOfOneMountain.mountain`, count: `${L}:thunderTerrace.far`, badge: `${L}:fourthWall.badge`, frost: `${L}:lotusSteps.frost`, meadow: `${L}:redSnow.meadow`, breath: `${L}:thunderFoot.breath`,
};

export const MORE: More[] = [
  // ---- 130 The Nine Hundredth Step
  {
    id: `${L}:nineHundredthStep`,
    topics: [{ id: T.weight, place: `${L}:nineHundredthStep`, name: 'How a weight is carried', says: 'It is a good deal lighter if one does not count it.' }],
    people: {
      zuo: {
        lines: [{ says: 'All nine hundred, and not a knee to the stone. I have been counting from down here, with beans. I had one bean over. I think that that was a bean.', when: [{ course: `${L}:nineHundredthStep.climb`, tier: 4 }] }],
        asks: [
          { id: 'rest', ask: 'Where may one rest?', says: 'On the landings. There are three. He put them in where he had to sit down himself, and wrote in his book that it was for the look of the thing. Standing still is allowed anywhere. It is the knee that it minds.' },
          { id: 'breath', ask: 'Tell him how the monks breathe', says: 'In for two, and out for three? On these? He wrote that down as well, you know, on the five hundredth, very small, and then he crossed it out. He was cross that somebody had had it before him.', when: [{ knows: T.breath }] },
        ],
        works: [{ is: 'gift', likes: ['wine_plum_year', 'lotus_seed_cake', 'steamed_spirit_rice'], says: 'He puts it on the third step, because he will be there at noon. “Now I shall sweep a bit faster,” he says.' }],
      },
    },
    things: { stair: { offers: [`${L}:nineHundredthStep.climb`] } },
    newThings: [
      { id: 'landing', by: 'top', name: 'The second landing', use: 'Stand still', text: [
        { says: ['Four steps wide, and level, with a wall on the side of the wind. Somebody has scratched a line of small strokes in it, in fives. It is how often they have been here.'] },
        { says: ['Four steps wide, and level. Beside the strokes in fives there is now a new row, and it is yours. You had not meant to begin one.'], when: [{ course: `${L}:nineHundredthStep.climb`, tier: 2 }] },
      ], seat: 'You are allowed to sit here. It is the only stone on the whole stair that does not take it personally.' },
      { id: 'beans', by: 'tools', name: 'A slate with beans on it', use: 'See how far you have got', works: [{ is: 'records', courses: [`${L}:nineHundredthStep.climb`] }], text: [{ says: ['Uncle Zuo moves a bean for every hundred that somebody climbs. Xue Lian and Fatty Peng have a row each. They have both asked him not to tell the other.'] }] },
      { id: 'niche', by: 'landing', name: 'A loose stone behind the six hundredth', use: 'Lift it out', hidden: { until: [{ course: `${L}:nineHundredthStep.climb`, tier: 2 }] }, offers: [`${L}:nineHundredthStep.blanket`], text: [{ says: ['It has been taken out and put back so often that its corners are round. Behind it there is a dry hole, as deep as an arm.'] }] },
    ],
    changed: [
      { id: 'climbLine3', when: [{ course: `${L}:nineHundredthStep.climb`, tier: 1 }], model: 'markBand', by: 'stair' },
      { id: 'climbLine5', when: [{ course: `${L}:nineHundredthStep.climb`, tier: 2 }], model: 'markBand', by: 'landing' },
      { id: 'climbLine7', when: [{ course: `${L}:nineHundredthStep.climb`, tier: 3 }], model: 'markBand', by: 'landing' },
      { id: 'climbLine9', when: [{ course: `${L}:nineHundredthStep.climb`, tier: 4 }], model: 'markBand', by: 'top' },
    ],
    tasks: [
      {
        id: `${L}:nineHundredthStep.climb`, title: 'How far today?', land: L, again: true, when: { done: [`${L}:nineHundredthStep.three`] },
        asks: ['From the nettles, as far as it goes today, and all in one go. When a knee touches the stone, that is how far it was. Uncle Zuo has a slate, and a cup of beans.'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          at('step100', 'One hundred. It has only laid a hand on your shoulder.'), { id: 'step200' }, at('step300', 'Three hundred. The goat is here again. It is chewing, and watching how you do it.'), { id: 'step400' },
          at('step500', 'Five hundred. Your legs have begun to speak to one another without you.'), at('step600', 'Six hundred. Here the apprentice came up with the blanket.'), at('step700', 'Seven hundred. It is no longer a hand. It is somebody leaning on you, and thinking of something else.'),
          at('step800', 'Eight hundred. Do not look for the chimney. Look for the next step.'), at('step900', 'Nine hundred. You are standing. You make quite sure of it.'),
        ], spoilt: { knelt: 'One knee. The stair lets go of you at once, quite kindly, as one lets go of a coat. That is how far it was today.' } }],
        course: { by: 'marks', tiers: [{ name: 'Past the soup', marks: 3 }, { name: 'As far as he had settled on a thousand', marks: 5, gives: { body: true } }, { name: 'Past the blanket', marks: 7, gives: { topic: T.weight } }, { name: 'As far as he got', marks: 9 }] },
      },
      {
        id: `${L}:nineHundredthStep.blanket`, title: 'What the apprentice left', land: L,
        asks: ['In the hole lies a tin, and in the tin a piece of slate with a boy’s writing on it. “He has not thanked me. He has written it on the stair instead, and thinks that I shall not see. I have left the blanket where he will say that he found it.”', 'Under that there is room, and a nail to write with.'],
        parts: [{ is: 'choose', says: 'It has been here for four hundred years. What do you do with it?', options: [
          { id: 'answer', label: 'Write “He put it in stone”', says: 'You scratch it small and put the slate back. On the way down you pass the six hundredth step, and see what you had not seen: the line about the blanket has been cut deeper than any of the others.' },
          { id: 'zuo', label: 'Show it to Uncle Zuo', says: 'He reads it with his finger, twice. “So there were two of them,” he says. “In the family it was always only him.” He carries it up again himself, though it is late. It takes him until dark.' },
          { id: 'thing', label: 'Leave something warm beside it', says: 'You put your second pair of socks in the tin. When you come by again, there is a hard-boiled egg in it, and the socks are gone. Fatty Peng has very warm feet that week, and looks at nobody.' },
        ] }],
      },
    ],
  },

  // ---- 131 The Field of Unreturned Swords
  {
    id: `${L}:fieldOfUnreturnedSwords`,
    people: { hong: {
      lines: [{ says: 'It answered you. I heard it from the hut. I have been oiling that one for eleven years, and it has never said so much as good evening to me. I am not jealous. I am going to go and oil something else.', when: [{ depth: `${L}:fieldOfUnreturnedSwords.iron`, of: 3 }] }],
      asks: [{ id: 'keep', ask: 'May one ever take one away?', says: 'If whoever it belonged to comes and asks. Four have. They stand about for an hour first and talk about the weather. Then they say, ‘I had one a bit like that,’ and I say, ‘Did you,’ and I go and look at the bog for a while.' }],
    } },
    things: {
      rows: { works: [{ is: 'judge', eye: `${L}:fieldOfUnreturnedSwords.riders` }] },
      incense: { works: [{ is: 'dwell', ground: `${L}:fieldOfUnreturnedSwords.iron`, when: [{ did: `${L}:fieldOfUnreturnedSwords.hum` }] }] },
    },
    newThings: [
      { id: 'waving', by: 'rows', name: 'The one that says “Was waving”', use: 'Look at it', text: [{ says: ['A good plain sword, with a blue tassel. On the back of the tag somebody has added, in an old man’s hand: “I was twelve. It was my mother, down in the yard. I would do it again.”', 'The tassel is new. Keeper Hong says that one comes every spring, in an envelope, with nothing else in it.'] }] },
      { id: 'pair', by: 'rows', name: 'Two that came down together', use: 'Look at them', text: [{ says: ['They stand so close that the guards touch. The one tag says “Was looking at her.” The other says “Was looking at him.”', 'They have four children now, says Keeper Hong, and go everywhere on foot.'] }] },
      { id: 'untagged', by: 'incense', name: 'A sword without a tag', use: 'Look at the hilt', offers: [`${L}:fieldOfUnreturnedSwords.untagged`], text: [
        { says: ['It has not fallen. The others have gone in at a slant. This one stands quite straight, and is no deeper in the moss than a hand would push it.'] },
        { says: ['It has a tag now, in your writing. Somebody has been here since, and has wiped it down with a cloth that smells of soup.'], when: [{ did: `${L}:fieldOfUnreturnedSwords.untagged` }] },
      ] },
      { id: 'answering', by: 'rows', name: 'The bent one', use: 'Sit down beside it', hidden: { until: [{ depth: `${L}:fieldOfUnreturnedSwords.iron`, of: 3 }] }, text: [{ says: ['It begins when you are still ten steps away: one note, with a wobble in it. When you sit down it stops, as a dog stops that has heard you on the stairs.', 'It does not want to be drawn. It only wants it to be known that it is here.'] }], seat: 'Every so often it says its one note, and something in your own sword, on your back, says it again a little lower.' },
    ],
    eyes: [{
      id: `${L}:fieldOfUnreturnedSwords.riders`, place: `${L}:fieldOfUnreturnedSwords`, name: 'How it came down', says: 'The tags have run in the wet, and Keeper Hong writes them again from memory. “You look at the sword,” he says. “I shall look at the book. We shall see which of us was there.”',
      answers: [{ id: 'slipped', label: 'The rider slipped' }, { id: 'showing', label: 'The rider was showing off' }, { id: 'weather', label: 'It was the weather' }, { id: 'down', label: 'It was put down' }],
      lots: [
        { id: 'wax', right: 'slipped', says: 'The flat of the blade has been polished with beeswax until one can see one’s face in it. It has been polished on the side where one stands.', why: 'Floor wax. He was told to keep it clean, and did.' },
        { id: 'heels', right: 'showing', says: 'There are two scuffs on it, close together, right out at the tip. They are the marks of heels. The toes would have been over the edge.', why: 'Nobody stands out there unless somebody is looking.' },
        { id: 'frost', right: 'weather', says: 'The steel has gone grey along one side only, in feathers, all pointing the same way. The leather on that side is cracked, and the leather on the other is like new.', why: 'It flew into a snow cloud sideways. So did she.' },
        { id: 'cloth', right: 'down', says: 'The blade is oiled, and the hilt has been wrapped in a clean cloth, and the cloth tied with a bow. It stands in a dry spot, out of the wind.', why: 'One does not tie a bow while falling.' },
        { id: 'sandal', right: 'slipped', says: 'A sandal strap is caught round the guard, snapped. It has been mended before, in two places, with string.', why: 'The third place was going to be mended on the next day.' },
        { id: 'ribbon', right: 'showing', says: 'Three bells and a red ribbon hang from the pommel. The ribbon is as long as a man, and has been cut to flutter.', why: 'It flutters very well. It went round his neck.' },
        { id: 'scorch', right: 'weather', says: 'The tip has run like a candle, and there is a blue mark all down the middle, as thin as a hair.', why: 'He was over the monastery, on a day when nobody should have been. He says that it was very bright.' },
        { id: 'letter', right: 'down', says: 'It is an elder’s sword, and good for another hundred years. A letter has been folded small and pushed under the guard: “I have found that I like walking.”', why: 'She teaches the new ones their letters now. They are frightened of heights, and she tells them that so was she.' },
        { id: 'plum', right: 'slipped', says: 'There is something dark in the grain of the leather. It smells, very faintly, of plums. On the flat of the blade is half a footprint in the same colour.', why: 'Wine, and then a foot. The tag says “Tired”.' },
      ],
      ranks: ['Reads the easy ones', 'Knows a heel from a toe', 'As good as the book'], gives: [undefined, { item: 'goose_feather' }],
    }],
    grounds: [{
      id: `${L}:fieldOfUnreturnedSwords.iron`, place: `${L}:fieldOfUnreturnedSwords`, name: 'Three hundred points', dao: 'sword', kind: 'sword',
      says: 'You sit down by the incense with your own sword across your knees. All round you three hundred others stand point down in the moss. None of them was beaten. They were only let go of.',
      depths: [
        { name: 'Three hundred', hint: 'You need only sit down.', minutes: 4, says: 'At first it is three hundred swords. Then it is one, and one, and one. Each of them is still a little surprised.' },
        { name: 'What the hand leaves', when: [{ realm: 2 }], hint: 'There is something in the leather of the hilts that you cannot make out yet. It wants a steadier qi than yours.', minutes: 6, says: 'Leather remembers. This one was held too hard, and this one by somebody who sang. You had thought that intent was a thing one puts into a sword. It is what is left in it when one has gone home.' },
        { name: 'The one that answers', when: [{ realm: 2 }, { knows: T.listening }], hint: 'One of them begins, and you turn your head, and it stops. Somebody ought to teach you how to listen to a blade. There is a man behind Alchemy Peak who does nothing else.', minutes: 8, says: 'The hand is quiet, and then the edge is, and then you hear it: the bent one, down by the wet end, very low. You do nothing about it. Across your knees your own sword says the same note back, all by itself, like somebody answering in their sleep.' },
        { name: 'Letting go', when: [{ realm: 4 }, { eye: `${L}:fieldOfUnreturnedSwords.riders`, of: 2 }], hint: 'You still think of them as swords that were dropped. Look at some more of them, with Keeper Hong’s book, and come back stronger.', minutes: 10, says: 'Every one of these people opened a hand. Some did it out of fright, and some for love, and one because of a wasp. The sword went where it had been going. So that is what it does, when nobody is holding it: it goes straight.' },
      ],
    }],
    tasks: [{
      id: `${L}:fieldOfUnreturnedSwords.untagged`, title: 'Whose was the straight one?', land: L, keep: 'a tag that says whose it was', use: { is: 'shelf', line: 'A sword tag, the twin of one in a wet field. It says “Did not fall. Put it down.” People take it for a motto.' }, when: { done: [`${L}:fieldOfUnreturnedSwords.tags`] },
      asks: ['“That one was here one morning,” says Keeper Hong. “Nobody had come down in the night. I looked. The hilt is lined with felt, on the inside, where it does not show. We do not do that at the sect. They do it at the Hold, for the cold.”'],
      parts: [
        { is: 'marks', inOrder: true, holding: 'feltScrap', marks: [
          at('hilt', 'You take a thread of the felt with you. It is dyed blue, and has been stitched by somebody who has stitched a great many coats.'),
          at('hearth', 'At the Hold, Hostess Nuan weighs the thread in her palm, as she does everything. “One summer,” she says. “I was nineteen. I was good at it, too.” She looks at the soup. “Nobody up there ever came in cold and went out warm.”'),
          at('straight', 'It is standing just as it did. You look at it in another way.'),
        ] },
        { is: 'choose', says: 'Keeper Hong has a clean tag ready, and licks his pencil. “Well?” he says. “What do I put?”', options: [
          { id: 'down', label: '“Did not fall. Put it down.”', says: 'He writes it, and looks at it for some time. “I have never had one of those,” he says. “I shall have to start a new page.”' },
          { id: 'soup', label: '“Is making soup.”', says: 'He writes it down exactly as you say it. “It will give the others something to think about,” he says, and nods at the two hundred and ninety-nine.' },
          { id: 'name', label: 'Only her name', says: 'He writes it with great care. A week later there is a small parcel at his hut, with a lid tied on, and still hot. He never finds out who told her that he has a cough.' },
        ] },
      ],
    }],
  },

  // ---- 132 Listening Blade Retreat
  {
    id: `${L}:listeningBladeRetreat`,
    topics: [{ id: T.listening, place: `${L}:listeningBladeRetreat`, name: 'Listening with a blade', says: 'The hand is quiet first, then the edge, then the snow.' }],
    people: { pei: {
      lines: [
        { says: 'He holds up the slate. “He has asked who that was,” it says. “I said that it was you. He said, No, before. I said that that was also you.” He turns it over. “He was pleased.”', when: [{ knows: T.listening }] },
        { says: 'He has written it out beforehand. “He took the broom to you HIMSELF. He has not touched a broom in nine years. The floor is a disgrace, and I have told him so, and he laughed.”', when: [{ rung: `${L}:listeningBladeRetreat.floor`, of: 5 }] },
      ],
      asks: [{ id: 'who', ask: 'Who may practise here?', says: 'He writes for a long time. “Whoever has been sent, or has brought tea,” it says. “It is a small floor. If one could simply come, they would all simply come, and he would have to stay in there for another nine.”' }],
      works: [{ is: 'spar', ladder: `${L}:listeningBladeRetreat.floor`, when: [{ did: `${L}:listeningBladeRetreat.bout` }] }],
      offers: [`${L}:listeningBladeRetreat.listen`],
    } },
    things: { floor: { offers: [`${L}:listeningBladeRetreat.boards`] } },
    ladders: [{
      id: `${L}:listeningBladeRetreat.floor`, place: `${L}:listeningBladeRetreat`, name: 'The floor with three walls', says: 'Wooden swords, and nobody speaks. Pei Song keeps the list of those who come, on the back of his slate, where it is never wiped off. Behind the paper door a cup is put down.',
      rungs: [
        { name: 'Pei Song, with a broom', who: 'He has not finished sweeping.', edge: 0.7, right: 'patience', tell: 'He is sweeping towards you, stroke by stroke, and has not looked up. He will have to when he gets to your feet.', wins: 'He gets to your feet, and looks up, and by then it is over. He writes “Good” on the slate, and under it “Mind the dust.”', loses: 'You went to meet him. He swept your ankle, in passing, along with everything else.' },
        { name: 'Pei Song, with a sword', who: 'He bows lower with it.', edge: 0.85, right: 'guard', tell: 'He has given up breathing out. All his weight is on the front foot, and his ears have gone pink. He is going to do it all at once.', wins: 'He does it all at once, on to your sword, and it is all gone. He stands there, empty, and rather happy.', loses: 'It comes all at once, and you were in the middle of something.' },
        { name: 'Tang Wei, who brings the letters', who: 'She has run up, and has to run down again before noon.', edge: 0.95, right: 'speed', tell: 'She has not taken off the letter bag. She is looking at how low the sun is.', wins: 'You are there before she has got the strap over her head. “I had meant to put it down first,” she says, and laughs aloud, and claps both her hands over her mouth.', loses: 'You were waiting for her to put down the bag. She never does put it down.' },
        { name: 'Senior Sister Qiu Lan', who: 'She sent the letter that can wait.', edge: 1.12, right: 'force', tell: 'It is a beautiful guard. It has been polished, like something in a glass case. There is nothing at all behind it but good manners.', wins: 'You walk straight through the good manners. She looks at her wooden sword, and then at the paper door. “He used to do that,” she says.', loses: 'You were polite as well. She has had much more practice at it.', gives: { insight: 'sword' } },
        { name: 'A shadow on the paper', who: 'It has got up.', edge: 1.3, right: 'patience', tell: 'It stands sideways to the lamp, and holds something long. It does not move. It is perfectly comfortable. You have the feeling that it could do this for nine years.', wins: 'You stand, and it stands. The lamp needs trimming. Then the shadow shifts its feet, by a hair, and you have touched the paper with your point, just there. “Oh, well DONE,” says the voice.', loses: 'You moved. There is a small tap on the back of your hand, through a hole in the paper that was not there before.' },
      ],
      top: '“Again?” says the voice, quite eagerly. “I have nothing on.”',
    }],
    tasks: [
      {
        id: `${L}:listeningBladeRetreat.boards`, title: 'Nine stances on a loud floor', land: L, again: true, when: { hours: [6, 20], done: [`${L}:listeningBladeRetreat.tea`] },
        asks: ['Every board of the practice floor has its own creak, and Pei Song knows them all by name. You go from one stance into the next, nine of them, and stay in each for a breath. The first board that says something ends it.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'woodenSword', marks: [
          at('stance1', 'One. That was only your knee. Knees do not count.'), at('stance2', 'Two.', 5), at('stance3', 'Three. You have put your foot down as one puts down a sleeping cat.', 5), at('stance4', 'Four, and there is the drop beside you. The wind is making more noise than you are.', 5), at('stance5', 'Five.', 6),
          at('stance6', 'Six. Somebody behind the paper has stopped turning pages.', 6), at('stance7', 'Seven.', 6), at('stance8', 'Eight. This is the board that got Senior Sister Qiu Lan.', 7), at('stance9', 'Nine. Nothing at all. You hear snow come down on the rail.', 7),
        ], spoilt: { creaked: '“Auntie Third-From-The-Left,” says the voice behind the paper. That is the board. You bow to it, and that is how far it was.' } }],
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'As quiet as a visitor', marks: 3 }, { name: 'As quiet as Pei Song', marks: 6, gives: { body: true } }, { name: 'Nobody was here', marks: 9 }] },
      },
      {
        id: `${L}:listeningBladeRetreat.listen`, title: 'With the edge', land: L, gives: { topic: T.listening }, when: { realm: 1, hours: [5, 20], done: [`${L}:listeningBladeRetreat.cell`, `${L}:listeningBladeRetreat.boards`] },
        asks: ['The slate says: “He wants you to hold out your sword, over the edge, flat, and to leave it there. He says that you have heard my floor, and yourself, and that this is the third thing.” He turns it over. “I do not know what it is either.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'sword', marks: [
          { id: 'hand', says: 'It is shaking. It is only your pulse. You wait until it has something better to do.' }, { id: 'edge', after: 25, says: 'The shaking has gone out of your hand, and along the steel, and off the end. Now it is the sword that is quiet.' }, { id: 'snow', after: 25, says: 'A flake comes down on the flat of it. You feel it arrive. Then there is another, nearer the point.' },
        ], spoilt: { moved: 'You turned the blade to see. “No, no,” says the voice, with great sympathy. “One does want to look.” Begin again from the hand.' } }],
        end: '“How many?” says the voice. “Eleven,” you say. “Twelve,” it says. “One of them sat down on the back.” It is quiet for a time. “That took me until after lunch,” it says.',
      },
    ],
  },

  // ---- 133 Court of the Kang Family
  {
    id: `${L}:courtOfTheKangFamily`,
    people: {
      lin: {
        offers: [`${L}:courtOfTheKangFamily.branch`],
        lines: [{ says: 'There are forty-six sticks in the box now. The last one is a finger longer, because in Kunlun they make them so. It does not fit in with the rest. I have put it in the middle, where one sees it.', when: [{ did: `${L}:courtOfTheKangFamily.branch` }] }],
      },
      rao: {
        offers: [`${L}:courtOfTheKangFamily.ring`],
        works: [{ is: 'contest', contest: `${L}:courtOfTheKangFamily.day` }, { is: 'records', courses: [`${L}:courtOfTheKangFamily.ring`], when: [{ course: `${L}:courtOfTheKangFamily.ring`, tier: 1 }] }],
        lines: [{ says: 'I have written something about your third ring. It is four lines. The horse comes out of it very well.', when: [{ course: `${L}:courtOfTheKangFamily.ring`, tier: 3 }] }],
      },
      hai: { works: [{ is: 'care', beast: `${L}:courtOfTheKangFamily.grey` }] },
      yi: { works: [{ is: 'gift', likes: ['spirit_inkstick', 'lotus_seed_cake', 'pressed_paper'], says: 'She writes it down under “received”, and what it would have cost, and then she crosses out what it would have cost.' }] },
    },
    newPeople: [{
      id: 'rong', by: 'hai', name: 'Aunt Rong', who: 'She stitches the saddles. She kicks people at table, for their own good.', look: 'townswoman', hours: [7, 19],
      lines: [
        { says: 'Hold this. No, tighter. You sit like somebody who has only ever sat on chairs, I can tell it from here.' },
        { says: 'You may bring me your own hides. I do not ask where they have been. I ask whether they were dried flat.', when: [{ standing: 2 }] },
        { says: 'I kicked my brother-in-law on your account last night. He was going to say something about people with no horse. You need not thank me. It was no trouble.', when: [{ bond: 'rong', of: 2 }] },
      ],
      works: [
        { is: 'order', maker: `${L}:courtOfTheKangFamily.saddlery`, when: [{ standing: 1 }] },
        { is: 'gift', likes: ['wolf_pelt', 'honey_cake', 'spirit_thread'], says: 'She smells it, bends it, and puts it behind her on the bench without a word. Under the table she gives you a kick, but a small one.' },
      ],
    }],
    makers: [{
      id: `${L}:courtOfTheKangFamily.saddlery`, place: `${L}:courtOfTheKangFamily`, who: 'rong', name: 'Aunt Rong’s bench', says: 'Awls, waxed thread, a saddle with its stuffing out. “A thing for a rider has to be good when it is wet, and upside down, and somebody is shouting,” says Aunt Rong. “Otherwise you can buy it in a town.”',
      makes: [
        { what: 'ironwood_arrow', n: 10, uses: [['ironwood', 2], ['goose_feather', 5]], hours: 6 },
        { what: 'iron_leash', n: 1, uses: [['wolf_pelt', 3], ['iron_ingot', 1]], hours: 24 },
        { what: 'horn_recurve_bow', n: 1, uses: [['ironwood', 4], ['boar_tusk', 4], ['spider_silk', 1]], hours: 48, bond: 2 },
      ],
      done: '“There,” says Aunt Rong. “I have tried it on the horse doctor. He is about your size, and he complains about everything, and he did not complain.”',
    }],
    beasts: [{
      id: `${L}:courtOfTheKangFamily.grey`, place: `${L}:courtOfTheKangFamily`, name: 'The grey', kind: 'mare', eats: ['spirit_rice', 'spirit_grass', 'beast_feed', 'honey_cake'], likes: 'honey_cake',
      says: [
        { of: 0, says: 'She is standing with her tail to you. One ear has turned round. She has been told a great deal in her life, and is waiting to hear whether it is money or love.' },
        { of: 1, says: 'She looks at your hands first, and then at you. Groom Hai says that with most people she stops at the hands.' },
        { of: 2, says: 'She puts her chin on your shoulder while you talk. It weighs about as much as a bucket. You find that you are telling her about the bucket.' },
        { of: 3, says: 'She has begun to walk to the rail when she hears you at the gate. The other horses look round to see who it is.' },
        { of: 4, says: 'You stopped in the middle of a sentence, and she pushed you. So you told her the rest.' },
      ],
      does: { feed: 'She takes it as if she were doing you a kindness, and then looks into your sleeve for the rest.', groom: 'You begin at the neck. A cloud of winter coat comes off and sails away over the paddock. After a time she leans.', sit: 'You sit on the rail, and she stands, and it gets dark. It has all been said by somebody already, says her back.' },
      gives: [{ of: 3, gain: { skill: 'beastTaming' } }],
    }],
    contests: [{
      id: `${L}:courtOfTheKangFamily.day`, place: `${L}:courtOfTheKangFamily`, name: 'The family shoots', says: 'Every so often the whole family rides at the ring, down to the horse doctor. A pot of something stands on the wall for whoever wins. It is always the same pot, and it goes back to the kitchen afterwards.',
      on: { every: 12, day: 4 }, by: { course: `${L}:courtOfTheKangFamily.ring` },
      turns: [
        { says: 'You may choose from three horses. They have been led out, and are looking at you.', options: [
          { id: 'fast', label: 'The black one, which is dancing', by: -4, says: 'He is very fast. He is fast before the start, too, and has to be fetched back twice.' },
          { id: 'steady', label: 'The brown one, which is asleep', by: 6, says: 'He wakes up, sees what is wanted, and does it, all four feet off the ground at the same moment each time, like a clock.' },
          { id: 'grey', label: 'Ask Groom Hai', by: 10, says: '“Take whichever has already looked at the straw men,” says Groom Hai. One of them has. She has been looking at nothing else.' },
        ] },
        { says: 'It is the last ring. Old Master Kang has leaned forward. There is a gust coming over the paddock: one can see it in the grass.', options: [
          { id: 'now', label: 'Shoot before it gets here', by: 2, says: 'You are a little early, and a little proud of it.' },
          { id: 'wait', label: 'Let it go by, and take the next stride', by: 9, says: 'The gust goes through. Behind it the air is quite still, as it is behind a door.' },
          { id: 'look', label: 'Look round to see who is watching', by: -8, says: 'Everybody is. That was the ring.' },
        ] },
      ],
      rivals: [
        { name: 'Master Rao', strength: 22, says: 'He recites as he rides, and shoots on the rhyme. Some of the lines are too long.' },
        { name: 'Kang Yi', strength: 45, says: 'She has worked out the wind. She has also worked out what the arrows cost, and that puts her off.' },
        { name: 'Kang Shuo', strength: 52, says: 'He is good, and the horse adores him. He lets the small ones beat him if they have been crying.' },
        { name: 'The smallest Kang', strength: 66, says: 'She is six. Nobody has told her that it is difficult. They have all agreed not to.' },
        { name: 'A cousin of a cousin', strength: 80, says: 'He has come up from the grass country to sell a horse, and has stayed for the soup. He does not seem to look at the target.' },
      ],
      gives: { item: 'ironwood_arrow' },
      won: 'You are handed the pot. All four generations stand up. Then the pot goes back to the kitchen, and there is leek in it by evening. “That is how it is done here,” says Grandmother Kang. “You have won it. Now you peel.”',
      placed: 'You get a place on the rail between two people who both explain to you what you did wrong. They do not agree. They have forgotten you by the time that they are shouting.',
      last: 'You are last. A very small Kang leads your horse in for you, and tells you that hers threw her into the duck pond at the first ring in the spring, and that the ducks have been much friendlier since.',
    }],
    tasks: [
      {
        id: `${L}:courtOfTheKangFamily.ring`, title: 'Round the paddock with a bow', land: L, again: true, when: { hours: [7, 19], done: [`${L}:courtOfTheKangFamily.yard`] },
        asks: ['Five straw men now, and a turn at the corner post, where three lands and one very old ditch meet. “From the first to the gate,” says Master Rao. He has a sand glass, and a sheet of paper in case something occurs to him.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'bow', marks: [{ id: 'mount' }, { id: 'target1' }, { id: 'target2' }, { id: 'target3', says: '“Do not look back at it!”' }, { id: 'corner', says: 'Round the post. For the length of one stride you are in Kunlun.' }, { id: 'target4' }, { id: 'target5' }, { id: 'home' }], spoilt: { fell: 'You are sitting in the ditch where three lands meet, and none of them has seen anything. The horse has gone home. Begin again.' } }],
        course: { by: 'time', tiers: [{ name: 'All of you came back', within: 110 }, { name: 'The horse was pleased', within: 85 }, { name: 'Four lines by Master Rao', within: 64, gives: { skill: 'beastTaming' } }] },
      },
      {
        id: `${L}:courtOfTheKangFamily.branch`, title: 'The Kangs who are in Kunlun', land: L, when: { done: [`${L}:courtOfTheKangFamily.table`] },
        asks: ['“Once it went wrong,” says Steward Lin, with the box of name sticks on his knees. “We have not spoken with them for ninety years. It is a very serious matter. It has come to my notice that I do not know what it is.”'],
        parts: [
          { is: 'marks', says: 'Ask the ones who ought to know.', marks: [
            at('master', '“It was about a chair,” says Old Master Kang. “Or somebody was called one. My father would leave the room if one asked.”'),
            at('grandmother', '“It was a wedding, and there were not enough dumplings,” says Grandmother Kang. “They went out to see about the horses, and rode home. We thought that they were offended. We were so ashamed that we were offended back.”'),
            at('corner', 'On the Kunlun side of the corner post is an iron pot, rusted shut. On the lid one can still read: “With apologies. Forty-eight dumplings.” It has stood there for ninety years. Nobody ever walks round to that side.'),
          ] },
          { is: 'choose', says: 'Steward Lin has read the lid three times. He takes a clean sheet. “What does one write?” he says.', options: [
            { id: 'pot', label: 'Send back the pot, filled', says: 'It takes two men and some oil to get the lid off. Aunt Rong counts them in: forty-eight. In ten days it is back. It has been scrubbed until it shines, and there are ninety-six in it.' },
            { id: 'stick', label: 'Send them one empty name stick', says: 'He wraps it in a cloth. What comes back is a stick from there, a finger too long, with a name on it that is also in our box: they had both gone on calling the children after the same grandmother.' },
            { id: 'sorry', label: '“We have only now looked.”', says: 'He writes that, and nothing else, and it takes him all evening. The answer is just as short. “So have we,” it says. “What was it about?”' },
          ] },
        ],
        end: 'At the long table somebody has moved up, all the way down one side, and there is a gap. Nobody has said for whom. The baby has been put in it, to keep it warm.',
      },
    ],
    changed: [{ id: 'kangLetter', when: [{ did: `${L}:courtOfTheKangFamily.branch` }], model: 'framedLetter', by: 'hall' }],
  },

  // ---- 134 The Man With the Paper Umbrella
  {
    id: `${L}:manWithThePaperUmbrella`,
    people: { man: {
      asks: [
        { id: 'land', ask: 'Is it always like this here?', says: '“In winter it snows every day,” he says. “Every one of them. For the rest of the year it is about half and half, and one never knows the evening before. People here say ‘on the next clear day’ as people elsewhere say ‘when I am rich’.”' },
        { id: 'left', ask: 'Why is your shoulder wet?', says: '“There was somebody who stood there,” he says, and looks at the dry side. “We were both going to say something when it stopped. It stopped. I have often thought that if it had gone on for another minute, one of us would have.”', when: [{ met: 'man', days: 2 }] },
        { id: 'roads', ask: 'What have you seen from here?', says: '“Those threads of smoke, east of the kite jump, on a still day,” he says. “And at evening, when the sun gets in under the ice, a blue that is not like the others. I have never gone to look. I only stand here, and things come by. You would be surprised how much of a land comes past one field.”', when: [{ met: 'man', days: 3 }] },
        { id: 'stone', ask: 'Who thinks up the questions?', says: '“I do not think them up,” he says. “They are all ones that nobody asked me. There is a stone in Willowmere that calls the rain, and it has only the one question. I stood in front of it until I was wet through. Then I bought an umbrella, and began on the other six.”', when: [{ met: 'man', days: 4 }] },
        { id: 'after', ask: 'What will you do afterwards?', says: '“When I have no umbrella?” he says. He looks alarmed, and then interested. “I suppose that I shall get wet. One can always get dry again. I had been treating it as if it were for good.”', when: [{ met: 'man', days: 5 }] },
      ],
      lines: [{ says: '“I walked past yesterday,” he says. He is brown, and has no hat. “I saw that somebody was under it. I did not stop. I did not want to be in the way. Did they say where they were going?”', when: [{ did: `${L}:manWithThePaperUmbrella.stand` }] }],
    } },
    things: { circle: {
      offers: [`${L}:manWithThePaperUmbrella.stand`],
      text: [{ says: ['There is no dry ring in the grass today, but one can see where it goes. The grass is a little longer there. The snail has made up its mind, and is sitting in the middle.'], when: [{ did: `${L}:manWithThePaperUmbrella.stand` }] }],
    } },
    tasks: [{
      id: `${L}:manWithThePaperUmbrella.stand`, title: 'Somebody is coming over the field', land: L, when: { sky: ['snow'], done: [`${L}:manWithThePaperUmbrella.rains`] },
      asks: ['You have the umbrella now, and it has come on to snow, and to rain, both at once. You open it. Far off, somebody with a bundle on their head has seen it, and has changed direction.'],
      parts: [
        { is: 'choose', says: 'It is a girl of about fifteen, wet to the bone, and furious. You move over. There is just room for two. She does not say anything. It is your turn.', options: [
          { id: 'far', label: '“Is it far, where you are going?”', says: '“Yes,” she says, as though it were your fault. Then she thinks about it. “I do not know,” she says. “I only know which way it is not.”' },
          { id: 'window', label: '“Did you leave a window open?”', says: 'She stares at you. Then her face goes. “The hens,” she says. You both stand there and think about the hens. “My brother will see to them,” she says at last. “He is good about hens.”' },
          { id: 'none', label: 'Say nothing, and tip it to her side', says: 'It drums. After a time she moves the bundle from her head to her hip, and then to the ground. Your left shoulder is getting wet. You find that you do not mind which shoulder it is.' },
        ] },
        { is: 'choose', says: 'It is easing. She picks up her bundle. In a moment it is going to stop, and you will both have been about to say something.', options: [
          { id: 'say', label: 'Say it before it stops', says: '“You will be all right,” you say, much too loudly, for it has stopped in the middle. She goes red, and so do you. Then she laughs, and goes off over the field, and turns round twice to wave.' },
          { id: 'give', label: 'Give her the umbrella', says: 'She looks at the inside of it, where the spring is drawn, with the cup on its chain. “Is that where one takes it back to?” she says. You had never thought of that. You say that it might be. An hour later there it is, against your own door, shut, and dry, with a hen’s feather in it.' },
          { id: 'ask', label: '“What do you wish I had asked?”', says: 'She has gone ten steps before she answers. “Whether I was cold,” she calls back. “I was not! But nobody has asked.”' },
        ] },
      ],
      end: 'The field is empty and very bright. There is a dry ring in the grass, as wide as two people, and you are standing in one half of it. So that is what he was looking at, all that time. It is not a sad thing to look at. It is only half of something.',
    }],
  },

  // ---- 135 Lowthaw, and 166 The bet on the thaw
  {
    id: `${L}:lowthaw`,
    topics: [{ id: T.ice, place: `${L}:lowthaw`, name: 'How ice is read', says: 'Black holds, white cracks, and grey is a rumour.' }],
    people: {
      pu: {
        offers: [`${L}:lowthaw.south`],
        lines: [
          { says: 'It is summer, and I am standing in three coats. Outside they are sitting on the bank with their feet in the pond. Every block that goes out now is worth four that went in. Shut the door.', when: [{ season: 'summer' }, { standing: 1 }] },
          { says: 'We cut from dark to dark while it lasts. Forty blocks a day, and every one of them thinks that it is the last. Can you hold a saw?', when: [{ season: 'winter' }, { standing: 1 }] },
        ],
        asks: [{ id: 'store', ask: 'How does it last until summer?', says: 'Straw below, straw between, straw on top, and nobody opens the door to have a look. It is the having a look that melts it. We lose one block in five. Before we had a lock on the door it was one in three, and everybody had only been in for a moment.' }],
      },
      ba: { works: [{ is: 'judge', eye: `${L}:lowthaw.reading` }], asks: [{ id: 'how', ask: 'How does one know when it goes?', says: 'I do not like to talk about it. Black ice is young, and holds. White ice has air in it, and it will crack, but it tells you first. Grey ice is what somebody told you was ice. And you want to watch the ducks. The ducks have been right for longer than I have.' }] },
      long: {
        works: [{ is: 'ride', line: `${L}:lowthaw.cart` }],
        asks: [{ id: 'blanket', ask: 'What do you wrap it in?', says: 'Straw, and then canvas, and then wet canvas, so that the wind has something else to steal. My father used my mother’s quilts, once. The ice came through beautifully. He did not.' }],
      },
    },
    things: { wall: { works: [{ is: 'contest', contest: `${L}:lowthaw.soup` }] } },
    newThings: [
      { id: 'houses', by: 'pu', name: 'The first ice house', use: 'Look in, quickly', text: [
        { says: ['Straw walls, a low door, and a second low door behind it. It is about half full. The blocks lie like bread, with a ticket on every tenth one.'] },
        { says: ['It is full to the roof. The last row has been pushed in by somebody’s back, and there is the print of the back in the straw.'], when: [{ season: 'spring' }] },
        { says: ['There are nine blocks left in front, and a great deal of floor. A child is lying on the floor with his shirt pulled up. He says that he is guarding it.'], when: [{ season: 'autumn' }] },
      ] },
      { id: 'edge', by: 'mao', name: 'The edge of the pond', use: 'Look at the ice', text: [
        { says: ['It is thick enough for an ox, and the ox has been out to prove it. Out in the middle is a black square, where today’s blocks came from. It has a skin on it already.'] },
        { says: ['It is only water, green, and rather small. Two ducks are going round on it like people who have bought the place.'], when: [{ season: 'summer' }] },
        { says: ['Black by the bank, where it is new. White over the deep part. And beyond that a grey patch, quite smooth, with not one footprint on it, and not a duck’s either.'], when: [{ knows: T.ice }, { season: 'spring' }] },
      ] },
    ],
    changed: [{ id: 'pondOpen', when: [{ season: 'summer' }], model: 'pondWater', by: 'edge' }, { id: 'pondCut', when: [{ season: 'winter' }], model: 'iceHole', by: 'edge' }],
    eyes: [{
      id: `${L}:lowthaw.reading`, place: `${L}:lowthaw`, name: 'Will it hold?', says: '“I do not teach it,” says Old Ba. “I only stand here. If you should happen to look at a bit of it, and to say something, I might happen to cough.”',
      answers: [{ id: 'holds', label: 'It will hold' }, { id: 'warns', label: 'It will crack, and say so first' }, { id: 'rumour', label: 'Stay off it' }],
      lots: [
        { id: 'black', right: 'holds', says: 'It is black, and so clear that you can count the stones on the bottom. A leaf is frozen into it, flat, a hand’s breadth down.', why: 'Black is young and close, and has nothing in it but one leaf.' },
        { id: 'milk', right: 'warns', says: 'White as milk, and rough. When you put your heel on it, something runs away from you under the surface with a noise like a zither string.', why: 'White has air in it. It sings before it gives. One walks off it while it is still singing.' },
        { id: 'grey', right: 'rumour', says: 'Grey, and dull, with no shine on it, even in the sun. The snow on top has a damp look, as if it had been crying.', why: 'That was ice. Now it is a rumour.' },
        { id: 'stream', right: 'rumour', says: 'It is as black and clear as the other. But it is just where the stream comes in, and all the bubbles underneath are moving the same way.', why: 'There is water running under it. It is only as thick as a plate.' },
        { id: 'ox', right: 'holds', says: 'Black, with white scratches in pairs, from bank to bank. Between the scratches somebody has dropped a turnip.', why: 'The ox goes over it, with twelve blocks behind him. He is a careful ox.' },
        { id: 'reeds', right: 'rumour', says: 'A nice bit, smooth, out of the wind, with dry reeds standing up through it. Round every reed there is a small wet ring.', why: 'Reeds hold the warmth. It is always rotten round the feet of them.' },
        { id: 'plates', right: 'warns', says: 'It lies in great white plates that have frozen together again. There is a ridge along each seam. While you are looking, one of the seams says “tock”.', why: 'It has broken once, and has thought better of it. It will tell you before it does it again.' },
        { id: 'ducks', right: 'rumour', says: 'White, and thick to look at. All eleven ducks are standing on the bank with their backs to it.', why: 'Nobody has to be cleverer than eleven ducks.' },
        { id: 'moan', right: 'warns', says: 'It is evening, and getting colder. The whole white middle of the pond groans, from one end to the other, like a floor when somebody turns over in bed.', why: 'It is growing, and has no room. That is a good groan. Listen to it, all the same.' },
        { id: 'chips', right: 'holds', says: 'There are fresh sawdust and chips round a square hole. The edge of the hole is as deep as your arm is long, and black the whole way down.', why: 'You can see how thick it is. That is the only way of being sure, and nobody ever thinks of it.' },
      ],
      ranks: ['Keeps to the edge', 'Is asked by the children', 'Old Ba coughs before you speak'], gives: [{ topic: T.ice }],
    }],
    contests: [{
      id: `${L}:lowthaw.soup`, place: `${L}:lowthaw`, name: 'A bowl of soup on the thaw', says: 'Nobody pays anything. One puts down a bowl of soup, which one would have eaten in any case, and says a day. What counts is how well one can read the pond, and whom one listens to. Whoever comes nearest eats first.',
      on: { event: 'thawBet' }, by: { eye: `${L}:lowthaw.reading` },
      turns: [
        { says: 'You have until noon to look about. There is not time for everything.', options: [
          { id: 'pond', label: 'Walk round the pond', by: 8, says: 'The black has gone back to the bank on the south side by a stride since yesterday. You put a stick in, to have something to compare it with.' },
          { id: 'ducks', label: 'See where the ducks have slept', by: 9, says: 'Half of them in the stable, and half of them out by the reeds. They are not agreed about it either. It cannot be long.' },
          { id: 'inn', label: 'Listen in the inn', by: -2, says: 'Eleven people tell you eleven days, and each of them has it from Old Ba, who has not said anything.' },
        ] },
        { says: 'Clerk Pu has the chalk. In front of you somebody has said the fourth day, and somebody the ninth. You had thought the sixth.', options: [
          { id: 'own', label: 'Say the sixth', by: 7, says: 'She writes it down without moving an eyebrow. You look at the eyebrow for some time.' },
          { id: 'ba', label: 'Say whatever Old Ba says', by: 1, says: 'Old Ba says that he does not like to talk about it. The two of you stand there until she wants the chalk back.' },
          { id: 'late', label: 'Say the ninth. It is safer', by: -4, says: 'That makes five on the ninth. If it does go then, there will be one bowl among you.' },
        ] },
      ],
      rivals: [
        { name: 'Mao Mao', strength: 18, says: 'She says that it is never going to thaw. She has a tray of it to sell.' }, { name: 'Carter Long', strength: 34, says: 'He has only ever seen it at night. He judges it by what the wheels say.' }, { name: 'Auntie Bo', strength: 48, says: 'She goes by her knee. It is the left one for thaw and the right one for visitors.' },
        { name: 'A man with a stick', strength: 60, says: 'He says that it says “tock”. He will not be drawn on what that means.' }, { name: 'Old Ba', strength: 78, says: 'He is trying to be wrong. It is his third year of trying.' },
      ],
      won: 'It goes with a sound like a table being turned over, on the day that you had said, in the middle of breakfast. Everybody looks at the pond, and then at you. Auntie Bo puts the first bowl in front of you. It is leek. Old Ba is weeping with relief.',
      placed: 'It goes while you are asleep. You were near enough to be talked about, and not near enough to be disliked. The soup is still warm by the time that it gets to you.',
      last: 'It has not gone, or it went long ago. In any case it was not your day. You eat last, out of the bottom of the pot, where the meat is. They have been keeping that quiet for sixty years.',
    }],
    rides: [{
      id: `${L}:lowthaw.cart`, place: `${L}:lowthaw`, name: 'A place on the box', by: 'cart', says: 'Carter Long sets out when it gets dark. The ice goes south, but there is always something to be fetched from the other villages first. “You need not talk,” he says. “But if I stop talking, say something.”',
      stops: [{ place: `${L}:townSnowmelt`, name: 'To Snowmelt' }, { place: `${L}:townPinewatch`, name: 'To Pinewatch, for straw and poles' }, { place: `${L}:threeBlanketHouse`, name: 'To the Three Blanket House' }], fare: 1, hours: [16, 24],
      talk: [
        '“That light is Snowmelt,” he says. “That one is a star. I have driven towards that one, in my time.”', 'He sings something with nineteen verses. The ox joins in at the seventh.', '“My wife leaves me my supper, and I leave her the empty bowl,” he says. “Sometimes I leave it upside down. Then she knows that it was a good one.”',
        'It snows. He pulls the blanket up over both of you, and drives by the sound.', '“Do you see anything?” he says. “No.” “Good. That is how I like it.”',
      ],
    }],
    tasks: [{
      id: `${L}:lowthaw.south`, title: 'Twelve blocks for Twin Ropes', land: L, again: true, order: {}, when: { hours: [17, 23], done: [`${L}:lowthaw.ride`, `${L}:lowthaw.block`] },
      asks: ['“They have written from the south for twelve, and they want twelve,” says Clerk Pu. “Not eleven and a wet cart. You can load it yourself this time. What touches the ice, what touches the straw, and what touches the wind.”'],
      parts: [
        { is: 'solve', says: 'Begin at the floor of the cart.', right: ['straw', 'ice', 'straw', 'canvas', 'wet'], wrong: '“You have tucked it up in bed,” says Clerk Pu. “It is not a child. Take it all off again.”', turns: [{ id: 'wet', label: 'Wet the canvas' }, { id: 'ice', label: 'The blocks, close together' }, { id: 'canvas', label: 'Dry canvas over all of it' }, { id: 'straw', label: 'Dry straw, an arm deep' }, { id: 'quilt', label: 'Somebody’s best quilt' }, { id: 'gap', label: 'Leave room between, for air' }] },
        { is: 'marks', says: 'And now south, before the sun knows about it.', inOrder: true, within: 420, holding: 'iceCart', marks: [at('hill', 'You have the wheel. Nothing is dripping.'), at('ford', 'The ford. The ox knows where to put his feet, and you put yours there too.'), { id: 'twinRopes' }], spoilt: { slid: 'You let go of the wheel. Twelve blocks go off through a hedge, in the moonlight, one behind the other. It really is pretty. Load again.' } },
      ],
      end: 'They count twelve in at Twin Ropes, and somebody licks the last one, to see. You are paid, and given a melon, which you had forgotten that there were.',
      later: { ends: ['Twelve. A child in Twin Ropes has been allowed to stay up to see it come.', 'Twelve. One has a feather in it. They want to know whether that costs extra.', 'Twelve, and a drop hanging from the tailboard. You wipe it off before anybody sees.'] },
    }],
  },

  // ---- 136 The Three Blanket House, and 165 The longest night
  {
    id: `${L}:threeBlanketHouse`,
    people: {
      nie: {
        works: [{ is: 'rooms', inn: `${L}:threeBlanketHouse.beds` }, { is: 'borrow', lender: `${L}:threeBlanketHouse.pegs`, when: [{ did: `${L}:threeBlanketHouse.blanket` }] }, { is: 'gift', likes: ['pale_honey', 'twisted_rope', 'steamed_spirit_rice'], says: '“And who is that for?” she says. “For you.” She looks behind her, to see who else you might mean.' }],
        lines: [{ says: 'The one by the stove is yours. I have told them. I do not give away the one by the stove, I only let people think that they have been lucky.', when: [{ bond: 'nie', of: 3 }] }],
      },
      hu: { asks: [{ id: 'up', ask: 'What does one need for the pass?', says: '“Boots with nails in,” says Hu Da. “A light,” says Hu Er. “Something hot inside you.” “And somebody who knows that you have gone.” They look at each other. “We usually take each other,” says Hu Da. “It does for all four.”' }] },
    },
    newPeople: [
      { id: 'surveyor', by: 'stove', name: 'Surveyor Jin', who: 'He is measuring the range, and has been going to finish it this year since he had hair.', look: 'scholar', comes: { oneIn: 3 }, hours: [15, 24], lines: [
        { says: 'It moves, you know. I had that ridge at four hundred and six, and I went back, and it was four hundred and five. I have written to it. That is to say, I have written to the office.' },
        { says: 'You told me about the hollow with the pond in it. I have thought it over, and I have left it off. There is room on a map for one place where somebody has only written “rocks”.', when: [{ did: `${L}:hollowOfTheXiong.smoke` }] },
      ], asks: [{ id: 'high', ask: 'Which places are hard to come by?', says: 'The crag where the big birds nest: that wants a strong core, and a head for heights. The ice gate at the top of everything: one flies there, or one does not go. And the monastery’s terrace, where the lightning is. That is not far at all. It is only that they ask you what you want.' }] },
      { id: 'cook', by: 'stove', name: 'A woman with a goose', who: 'The goose has paid for its own bed.', look: 'townswoman', comes: { oneIn: 4 }, hours: [16, 24], lines: [
        { says: 'He is not for eating. Everybody looks at me as if I were hard-hearted, and then they look at him, and they see that it is the other way about.' },
        { says: 'We got over last time. He went in front. When there is ice under the snow he will not step on it, he stands there and swears. I have never had such a sensible husband.', when: [{ met: 'cook', days: 2 }] },
      ] },
      { id: 'stranded', by: 'stove', name: 'Somebody who had meant to go on', who: 'He has a lute, and floury hands.', look: 'youthMale', seen: [{ event: 'longNight' }], hours: [15, 24], lines: [
        { says: 'I was to play at a wedding over the pass tonight. She has taken my boots away. I have made eleven dumplings, and they tell me that nine of them can be seen from the road.' },
        { says: 'They had the wedding on the next day. The bride said that she had not wanted to be married on the longest night in any case, one would never hear the end of it.', when: [{ met: 'stranded', days: 1 }, { event: 'longNight' }] },
      ] },
    ],
    newThings: [
      { id: 'slate', by: 'tags', name: 'The slate with the roads on it', use: 'Read it', text: [
        { says: ['“Hold road: open, if you are quick. Pinewatch: open, mind the logs. Warmwater: always open, it melts. High track: ask the Hus. Kunlun road: there is a toll. They are very nice about it.”'] },
        { says: ['“WINTER. Snow every day. Do not wait here for it to clear, it will not, we have tried. Hold road: by day only. Pinewatch: follow the sled. High track: no. If you do not know what ‘no’ means, ask me about the brown tags.”'], when: [{ season: 'winter' }] },
        { says: ['“SPRING. The snow is coming off the south faces about noon, all at once. Go early, or go late. If it goes ‘whumpf’ under your feet, stand still, and then go back in your own steps. Hold road: open. High track: before nine.”'], when: [{ season: 'spring' }] },
      ] },
      { id: 'drift', by: 'tags', name: 'The drift that never goes', use: 'Push the pole in', hidden: { until: [{ lent: `${L}:threeBlanketHouse.pole` }], hint: 'A drift, as high as the eaves. Nobody knows what is under it. One would have to have something to ask it with.' }, offers: [`${L}:threeBlanketHouse.signpost`], text: [
        { says: ['It has been lying here for longer than the last three cats. You push the pole in, and pull it out, and look at the wet notch, and know a little more about something that you cannot see.'] },
        { says: ['There is a hollow in the drift now, and in the hollow stands a post with four arms. It says how far it is to everywhere, and once, at the very top, that you are here.'], when: [{ did: `${L}:threeBlanketHouse.signpost` }] },
      ] },
      { id: 'bathHut', by: 'guo', name: 'The bath hut', use: 'Lift the lid of the tub', works: [{ is: 'pool', pool: `${L}:threeBlanketHouse.tub` }], text: [{ says: ['One tub, one stool, and one hook. Under the tub is a small stove that Smith Guo has made out of a large bell. A notice says: “Ten minutes. There are others.”'] }] },
      { id: 'pallets', by: 'stove', name: 'Nineteen beds on one floor', use: 'Find yours', hidden: { until: [{ event: 'longNight' }] }, text: [{ says: ['They have pushed the tables back, and laid out everything soft in the house, from wall to wall: straw, blankets, coats, a horse rug, the good curtains. There are no rooms tonight. Everybody is to be where the others can hear them breathe.', 'Yours is between a nun and Hu Er. The nun has asked to change.'] }], seat: 'The lamps are turned down. Somebody is telling a story, and has forgotten how it goes on, and four people know, and none of them agree.' },
    ],
    inns: [{
      id: `${L}:threeBlanketHouse.beds`, place: `${L}:threeBlanketHouse`, name: 'Eight rooms and a stove',
      rooms: [
        { id: 'bench', name: 'The long bench behind the stove', says: 'It is warm, and one is stepped over. By midnight there are four people on it, and by morning they know a good deal about one another.', price: 1 },
        { id: 'stable', name: 'The loft over the mules', says: 'Mules give off a great deal of heat, and only some of it is smell. Duchess will want to know who is up there.', price: 1 },
        { id: 'north', name: 'The north room', says: 'Nobody asks for it. It is cold, it is small, and there is nothing in it to look at. It has the thickest walls in the house.', price: 3, quiet: true },
        { id: 'red', name: 'The room with the red blanket', says: 'She has aired it, and put a hot stone in the bed. There is a hammer hanging over the door. You are not to ask about the hammer.', price: 3, quiet: true, when: [{ did: `${L}:blueThroat.glove` }] },
      ],
      book: [
        '“Came for one night. It snowed. Came for nine nights.”', '“The soup is good. I had it four times and it was never the same soup.” Under it, in the landlady’s hand: “It was.”', '“One blanket would have been enough.” Under it, in the same hand and shakier ink: “It would not.”',
        '“My brother says to write that the beds are too short. The beds are not too short. Hu Er.”', '“If anybody finds a left glove, grey, keep it, I have thrown away the other.” Under it: “Do not say so to Granny Mo.”', '“We were married here because of the weather, by a judge, who was also here because of the weather.”',
        '“I had meant to go over the pass to find myself. I have met four people on that bench who are doing the same thing. It is quite crowded up there.”', '“Goose: well behaved. Owner: snores.”',
      ],
    }],
    lenders: [{
      id: `${L}:threeBlanketHouse.pegs`, place: `${L}:threeBlanketHouse`, who: 'nie', name: 'Landlady Nie’s pegs', says: 'Beside the blankets hang other things, each on its own peg, with a tag waiting on the nail. “They all want to be up there,” says Landlady Nie, “and they all want to come home again. You are only to see to the second bit.”',
      things: [
        { id: `${L}:threeBlanketHouse.boots`, name: 'Felt boots with nails in', says: 'They are as big as buckets, and stand up by themselves. There are eleven nails in each sole, and Smith Guo knows them all.', days: 9, back: 'She turns them over and counts the nails. “Twenty-one,” she says. “Then you have been somewhere.”' },
        { id: `${L}:threeBlanketHouse.lantern`, name: 'A storm lantern', says: 'The glass is as thick as a thumb, and the flame inside it sits quite still, as if it were in another room. It is for places where the wind breathes in and out.', days: 9, back: 'She trims the wick before she has said a word. “There,” she says. “It does so hate being left.”' },
        { id: `${L}:threeBlanketHouse.pole`, name: 'A pole with notches', says: 'One pushes it in, and sees how much snow there is on top of whatever there is. The top notch has a face scratched on it, with its mouth open.', days: 9, back: 'She looks to see which notch is wet. It is the one below the face. She hangs it up without remarking on it.' },
      ],
      late: '“I had begun to look for the brown ink,” says Landlady Nie. She does not say it as a joke.',
    }],
    pools: [{
      id: `${L}:threeBlanketHouse.tub`, place: `${L}:threeBlanketHouse`, name: 'One tub, ten minutes', says: 'You hang your coat on the one hook. Outside somebody is stamping their feet, so that you should know that they are there.',
      pools: [{ id: 'tub', name: 'The tub', heat: 2, says: 'It has been hotter, and it has been fuller. But it is a tub, and it is at the top of the west road, and you had stopped being able to feel your knees. Here they are again, both of them, and they have a great deal to say.' }],
    }],
    tasks: [{
      id: `${L}:threeBlanketHouse.signpost`, title: 'As deep as the face', land: L, when: { hours: [7, 17] },
      asks: ['There was a signpost here. Landlady Nie remembers it, and so does Hu Er, and they remember it in two different places. It went under in a bad winter, eleven years ago, and since then the drift has never quite gone. You have a pole. One pushes it in, and sees how much snow there is on top of whatever there is.'],
      parts: [
        { is: 'marks', inOrder: true, holding: 'soundingPole', marks: [
          at('probe1', 'Where Hu Er says. It goes in up to the fourth notch, and stops at something that says “moo”. It is the back wall of the byre.'),
          at('probe2', 'Where Landlady Nie says. It goes in, and in, up to the face with its mouth open. There is nothing at all. You look rather like the face.'),
          at('probe3', 'Halfway between the two, because they are both people who tell the truth. Tock.', 4),
        ], spoilt: { deep: 'The pole has gone in, and you after it. Somebody pulls you out by the boots. “That is how we lost the signpost,” says Hu Er.' } },
        { is: 'marks', nextDay: true, inOrder: true, says: 'Dig it out.', holding: 'shovel', marks: [at('probe3', 'Four arms, one under the other. The lowest says THE HOLD, and points at the sky. It has turned round in there, in its sleep.'), at('postHole', 'You set it straight, and turn it until the arm for the Hold agrees with the smoke of the Hold.')] },
      ],
      end: 'On the topmost arm, which nobody could read from below, it says: HERE. Landlady Nie looks at it from the door with her arms folded. “I always said that there was one missing,” she says, and goes in to put on another blanket.',
    }],
    changed: [{ id: 'oldSignpost', when: [{ did: `${L}:threeBlanketHouse.signpost` }], model: 'wayMark', by: 'drift' }, { id: 'nightCandles', when: [{ event: 'longNight' }], model: 'oilLampLit', by: 'stove' }, { id: 'nightWood', when: [{ event: 'longNight' }], model: 'woodPile', by: 'guo' }],
  },

  // ---- 137 The Hollow of the Xiong
  {
    id: `${L}:hollowOfTheXiong`,
    people: {
      watch: {
        offers: [`${L}:hollowOfTheXiong.thirteen`],
        asks: [{ id: 'hide', ask: 'Can one always see your smoke?', says: 'Only when it is clear and still. In snow it lies down flat and goes out between the rocks. In winter it snows every day, so in winter there is nobody here, as far as anybody could say. It is my grandmother’s favourite time of the year. She sits outside, with a drum.' }],
        lines: [{ says: 'We had somebody at the rim today. I did not shout. I went and got the gloves down off the nail, and I waited. It was a goat. But I did it all in the right order.', when: [{ supplied: `${L}:hollowOfTheXiong.crate`, of: 1 }] }],
      },
      bai: { works: [{ is: 'gift', likes: ['herb_braised_meat', 'serpent_soup', 'pine_soot_inkstick'], says: 'He smells it for a long time, with his eyes shut. “And they eat this every day,” he says. “With other people in the room.”' }] },
      heng: { asks: [{ id: 'ice', ask: 'Why does the ice here not melt?', says: 'It has never seen summer. The sun gets as far as the third roof, looks in, and goes away again. The old ice at the back was water when there was nobody here at all. Nobody has ever said anything to it that it had to be quick about. You can carry it into a kitchen, and it will still not have heard.' }] },
    },
    things: { smoke: { text: [
      { says: ['It is winter, and snowing, as it does here on every day of the winter. If there is any smoke it is lying down somewhere, under its blanket. You could wait for a clear, still morning. There will be some in the spring.'], when: [{ season: 'winter' }] },
    ] } },
    newThings: [{
      id: 'crate', by: 'pond', name: 'The crate, on its way back', use: 'Look at the list', hidden: { until: [{ did: `${L}:hollowOfTheXiong.letter` }] }, works: [{ is: 'supply', house: `${L}:hollowOfTheXiong.crate` }],
      text: [{ says: ['For sixty years it went out full and came back with a coin in it. Now it goes out with a list on the lid. The list has been written by everybody. It has been rubbed out in places, and one of the things on it is “what do other people have?”'] }],
    }],
    supplies: [{
      id: `${L}:hollowOfTheXiong.crate`, place: `${L}:hollowOfTheXiong`, name: 'What does one send for?', says: 'They have lived for sixty years on leeks, carp and one another. Now they would like something from outside, but they do not know what there is. Each week they agree on one thing. It takes them most of the week.',
      wants: [
        { goods: [['spirit_rice', 12]], says: '“We have a word for it,” says Xiong Lan, “and a song. Nobody here has ever seen any.”' },
        { goods: [['pine_soot_inkstick', 6], ['xuan_sheet', 6]], says: 'They have been writing on birch bark. There are eleven letters waiting, to people who do not exist yet.' },
        { goods: [['roast_beast_meat', 4]], says: '“Something with pepper in it,” it says, and beside that, in another hand: “for those who want it.”' },
        { goods: [['spirit_wood', 15]], says: 'There are fourteen chimneys, and there were a hundred pines. There are forty pines.' },
        { goods: [['goose_feather', 10], ['twisted_rope', 4]], says: 'The children have seen somebody go over, high up, on a kite. They would like to try something. They have not said what.' },
        { goods: [['furn_clayBowlWhole', 4]], says: '“Bowls that somebody else has made,” it says. “We should like to eat out of a stranger.”' },
      ],
      ranks: ['The one with the crate', 'Asked in for soup', 'Shouted for from the rim'],
      thanks: ['They unpack it on the bridge, in the middle, so that nobody has to go to anybody else’s side.', 'Both halves of the hollow have come. They stand on both sides of the crate, and for a while they forget which is which.', 'Old Xiong Bai has carried it in himself. He puts it down, and straightens his back. “It is heavier than it used to be,” he says. He does not seem to be complaining.'],
    }],
    tasks: [{
      id: `${L}:hollowOfTheXiong.thirteen`, title: 'There are only thirteen today', land: L, again: true, pay: { itemId: 'honey_cake' }, when: { realm: 2, hours: [6, 20], done: [`${L}:hollowOfTheXiong.smoke`] },
      asks: ['“I count them every morning,” says Xiong Que. “Fourteen. Today there are thirteen, and I am not to leave the hut. Somebody has let their fire go out, and will be sitting there being too proud to say so.”'],
      parts: [{ is: 'guess', tries: 2, says: 'You go once round the pond, and look at the houses. At which door do you knock?', wrong: 'They are all perfectly warm in there, and rather hurt. You are given a leek. Look again.', among: [
        { id: 'aunt', label: 'The house with the blue door', tell: 'There is frost on the inside of the window by the blue door, and in the frost somebody has written “I AM QUITE ALL RIGHT”.' },
        { id: 'hall', label: 'The carving hall', tell: 'No sound of chisels comes out of the carving hall. Something is thumping, slowly, as when a person beats his own arms.' },
        { id: 'bridge', label: 'The house by the bridge', tell: 'All the cats in the hollow like to sit on the roof by the bridge, along the ridge, where the chimney is. Today they are sitting on the one next door.' },
        { id: 'end', label: 'The last house', tell: 'Snow is lying on the roof of the last house, right up to the chimney, and on the chimney, in a small neat hat.' },
      ] }],
      end: 'You carry over a pan of coals from next door. Nobody says anything about it, on either side. When you get back to the watch hut Xiong Que has counted again. “Fourteen,” she says, and breathes out.',
      later: { ends: ['You carry over the coals. It is one of those who wanted to stay, and they came from one of those who want to go. Neither of them mentions it.', 'You carry over the coals, and stay until it draws. The old man asks you whether people outside let theirs go out as well. You say yes, all the time.', 'Fourteen. Xiong Que has begun a list of whose it was, and has torn it up again.'] },
    }],
  },

  // ---- 138 The Painter of One Mountain
  {
    id: `${L}:painterOfOneMountain`,
    topics: [{ id: T.mountain, place: `${L}:painterOfOneMountain`, name: 'The mountain under the snow', says: 'Snow lies as a blanket does. One can still see where the knees are.' }],
    people: { hao: {
      offers: [`${L}:painterOfOneMountain.yesterday`, `${L}:painterOfOneMountain.stove`],
      asks: [{ id: 'paths', ask: 'Where would you put a path?', says: 'I would not put one. There is one. Look where the shadow has a step in it, under the left shoulder. Goats, and before them somebody who was in no hurry. It goes up behind the falls and comes out where those big birds are. I have painted it nine thousand times and never known what it was.', when: [{ knows: T.mountain }] }],
      lines: [{ says: 'Sit down. You are late. It has had two clouds already, and I had nobody to not say anything to.', when: [{ depth: `${L}:painterOfOneMountain.stool`, of: 3 }] }],
    } },
    things: {
      blank: { works: [{ is: 'dwell', ground: `${L}:painterOfOneMountain.stool` }] },
      four: { text: [{ says: ['It is the same mountain four times. You look at the snow now, and not at the white. Under it runs one long bone, from the left shoulder down to the foot of the ice, and in all four pictures it is in exactly the same place.', 'He was twenty, and in a hurry about the sky, and he got the bone right.'], when: [{ knows: T.mountain }] }] },
    },
    grounds: [{
      id: `${L}:painterOfOneMountain.stool`, place: `${L}:painterOfOneMountain`, name: 'The second stool', dao: 'painting', kind: 'dao',
      says: 'You sit down beside him, leaning very slightly to the north. The mountain is there. Neither of you is going to do anything about it.',
      depths: [
        { name: 'White', hint: 'Sit down. It costs nothing.', minutes: 4, says: 'It is white. After a time you see that there are nine whites, and that you had been calling them all by the one name.' },
        { name: 'Under the blanket', when: [{ did: `${L}:painterOfOneMountain.four` }], hint: '“You are looking at the snow,” says Master Hao. “Go and look at my four for a while. Then come and look at the hill.”', minutes: 6, says: 'The snow is lying on something. Here is a knee, and there is an elbow, and along there it has turned over in its sleep. You could find your way about on it in the dark. You could go up behind the falls, where the blanket has a crease in it, and nobody would see you.', topic: T.mountain },
        { name: 'What is left out', when: [{ realm: 3 }, { did: `${L}:painterOfOneMountain.light` }], hint: 'He has stopped in the middle of a stroke, and you cannot see why. Stay one evening with him until the light goes. And you will need a stronger foundation than this to sit still for so long.', minutes: 8, says: 'He has painted three lines, and put down the brush. You would have gone on. Then you see that the mountain is on the paper, in the place where nothing is. He was only showing it where to sit.' },
        { name: 'It looks back', when: [{ realm: 4 }, { season: 'autumn' }], hint: '“In the autumn,” says Master Hao, “when the air has been washed. And when you have a bit more in you.” He holds his hand flat at the height of your chest.', minutes: 12, says: 'For ninety years an old man has been sitting there, says the mountain, on the same stool. I have never quite got him. He moves.' },
      ],
    }],
    tasks: [
      {
        id: `${L}:painterOfOneMountain.yesterday`, title: 'It is not the same as yesterday', land: L, again: true, when: { realm: 1, hours: [6, 18], done: [`${L}:painterOfOneMountain.ink`] },
        asks: ['Yesterday’s sheet hangs on the line, and today’s beside it, still wet. “They have asked me why I do not paint something else,” says Master Hao. “I do. I paint something else every day. What is it today?”'],
        parts: [{ is: 'guess', tries: 2, says: 'You look from the one to the other.', wrong: '“No,” says Master Hao. “That was the day before yesterday.”', among: [
          { id: 'slide', label: 'Snow has come off the south face', tell: 'In today’s there is a dark line on the right, thin and slanting, like a scratch on a plate, with something heaped at the foot of it.' },
          { id: 'wind', label: 'There is wind on the top', tell: 'In today’s the peak has no edge on one side. He has breathed on the ink there, and wiped it off to the east.' },
          { id: 'smoke', label: 'Somebody has lit a fire in the pass', tell: 'Low down in today’s is one hair of grey. It goes straight up, and then changes its mind.' },
          { id: 'him', label: 'Nothing. It is he who has changed', tell: 'You go over it line by line, and it is all in its place. Only the brush was drier today, and he has pressed harder.' },
        ] }],
        end: '“Yes,” he says. He takes down yesterday’s, folds it in four, and puts it into the stove. It is a very good one. It boils the water for your tea.',
        later: { ends: ['“Hm,” he says, which is a good deal. Yesterday’s goes under the leg of the table.', '“You looked at the hill first,” he says. “Good. Everybody looks at the paper.”', 'Yesterday’s goes into the stove. It burns blue at one corner, where the sky was.'] },
      },
      {
        id: `${L}:painterOfOneMountain.stove`, title: 'One off the pile', land: L, when: { realm: 1, done: [`${L}:painterOfOneMountain.four`] },
        keep: { ridge: 'a painting of a crag, with a crease in it', hand: 'a painting with a thumb on it', brother: 'half a painting, with a white corner' },
        use: {
          ridge: { is: 'map', place: `${L}:rocsSill`, name: 'The Roc\'s Sill' },
          hand: { is: 'shelf', line: 'A mountain, in nine whites. In the lower left is a thumb, quite clear. He had said that it was spoilt. You have hung it so that the thumb gets the light.' },
          brother: { is: 'show', to: `${L}:painterOfOneMountain.hao`, says: 'You unfold it, with its one white corner. “I left that for him,” says Master Hao. He looks for some time at where his brother would have put something rude. Then he wets a finger in the ink, and puts in one very small goat, from behind.' },
        },
        asks: ['It is a cold morning, and Master Hao has sent you to the pile for paper to light the stove with. “Take three,” he says. “You can keep one. I do not want to know which. If I knew which, I should have to look at it.”'],
        parts: [{ is: 'choose', says: 'You unfold them behind the hut, out of his sight, with your back to the wind.', options: [
          { id: 'ridge', label: 'The one with a crag on the far left', says: 'It is all crag, and at the top of the crag is something like a badly made hedge. The fold in the paper runs up to it from below, exactly where a path would. You are nearly sure that it is only a fold.' },
          { id: 'hand', label: 'The one with a thumb mark', says: 'Somebody took hold of it before it was dry. It is his own thumb, and he must have been about forty. It is the only one in the whole pile that has a person in it.' },
          { id: 'brother', label: 'The one with a corner left white', says: 'You think at first that he ran out of time. Then you find another like it, and another. In every one from one whole winter the same corner has been left empty, for somebody to come and fill it.' },
        ] }],
        end: 'You light the stove with the other two. “They burn well,” says Master Hao, holding out his hands to it. “I will say that for them.”',
      },
    ],
  },

  // ---- 139 The Monkeys’ Bath
  {
    id: `${L}:monkeysBath`,
    things: {
      queue: { works: [{ is: 'pool', pool: `${L}:monkeysBath.pools` }] },
      pool: { offers: [`${L}:monkeysBath.last`], text: [{ says: ['The grey one opens one eye, and shuts it, and moves his elbow. It is the elbow that he does not move for anybody.', 'There is snow on your own head too, by now. Nobody has told you. You can see it on their faces.'], when: [{ course: `${L}:monkeysBath.last`, tier: 3 }] }] },
    },
    newThings: [{
      id: 'rock', by: 'queue', name: 'A rock with a good view', use: 'Sit, and do not stare', text: [
        { says: ['From here one sees how it works. The grey one looks at the water. The torn ear looks at the grey one. The mother looks at the baby, and the twins look at the mother, and everybody looks at the fat one, who is looking at a tree with one last persimmon in it.', 'Nobody looks at you. They do it all together, at the same moment.'] },
        { says: ['The baby has seen you. It has been told that you are not there. It comes over the snow on three legs, holding something in the fourth hand, and puts it down in front of you: a pine cone. Then it runs, screaming, and is slapped, and is very proud.'], when: [{ did: `${L}:monkeysBath.rank` }] },
        { says: ['It is spring, and they have only come for the company. The twins are pushing each other in. The grey one has his back against the warm stone, and lets the baby pull out his winter coat in handfuls. It is laying the handfuls out in a row, by size.'], when: [{ did: `${L}:monkeysBath.place` }, { season: 'spring' }] },
        { says: ['One of the twins has sat down on the rock beside you, with a hand’s breadth between. When you scratch your ear, it scratches its ear. After a while you try the other ear.'], when: [{ course: `${L}:monkeysBath.last`, tier: 2 }] },
      ], seat: 'Steam goes up, and snow comes down, and about a hand’s breadth over the red faces they meet and say nothing about it.',
    }],
    pools: [{
      id: `${L}:monkeysBath.pools`, place: `${L}:monkeysBath`, name: 'Three pools, by rank', says: 'The water comes out at the top, and has been sat in twice by the time that it gets to the bottom. Nobody has put up a sign. There is only a sort of cough.',
      pools: [
        { id: 'low', name: 'The lowest pool', heat: 1, says: 'Tea that somebody has forgotten, and hair. The fat one makes room for you with a sigh. By and by your toes come back, one after another, and you count them in.' },
        { id: 'middle', name: 'The middle pool', heat: 2, says: 'The twins are in here, and are playing a game in which one must not move. You find out the rules when you have lost.', when: [{ did: `${L}:monkeysBath.place` }], shut: 'You put one foot over the edge. Seven heads turn round. You take back the foot.' },
        { id: 'top', name: 'The top pool', heat: 3, says: 'You get in by inches, between the grey one and the torn ear. It is so hot that the snow does not reach you. Everything that you had been going to do today can be seen a long way off, very small, walking about without you.', when: [{ did: `${L}:monkeysBath.place` }], shut: 'The old grey one does not look at you. He does it so thoroughly that you step back into the queue.' },
      ],
    }],
    tasks: [{
      id: `${L}:monkeysBath.last`, title: 'Nobody gets out first', land: L, again: true, when: { hours: [6, 21], done: [`${L}:monkeysBath.soak`] },
      asks: ['Today they mean it. One of the twins has laid a persimmon on the rim, in the sight of everybody. It is for whoever is still in there when the others are not. The grey one has not lost since there was a bathhouse.'],
      parts: [{ is: 'marks', inOrder: true, marks: [
        at('twin1', 'One of the twins is out. He says that he was only looking for his brother.'), at('twin2', 'The other one is out. They look at you from behind the towel rail, and hope.', 15), at('mother', 'The mother goes. It was the baby, not she.', 15), at('fat', 'The fat one has been put in the top pool today for the first time in his life. He gets out weeping with joy, and as red as a lantern.', 15),
        at('torn', 'The torn ear rises, slowly, like somebody who has remembered an appointment.', 20), at('grey', 'There are two of you. He looks at you. You look at him. A drop runs down his nose, and he lets it. Then, with enormous dignity, he takes your hand, and you both get out at the same time.', 25),
      ], spoilt: { early: 'You are standing in the snow, steaming, and have no memory of having decided to. There is a rattle of teeth from the water. That was how long.' } }],
      course: { by: 'marks', hand: 'breath', tiers: [{ name: 'Outlasted the twins', marks: 2 }, { name: 'Outlasted the fat one', marks: 4, gives: { body: true } }, { name: 'Half a persimmon', marks: 6 }] },
    }],
  },

  // ---- 140 The Elder’s Larder
  {
    id: `${L}:eldersLarder`,
    things: {
      stone: { offers: [`${L}:eldersLarder.tracks`], works: [{ is: 'care', beast: `${L}:eldersLarder.cub`, when: [{ did: `${L}:eldersLarder.coat` }] }], text: [{ says: ['There are two things on the stone today, side by side: a frozen trout, and one of your own mittens, which you had not missed yet. The trout is for you. About the mitten there seems to be some feeling.'], when: [{ bond: `${L}:eldersLarder.cub`, of: 2 }] }] },
      nest: { text: [{ says: ['It is empty. Then the whole heap of coats stands up, with four feet under it, and walks into the wall.', 'It is too big for the nest by now. It has not been told. The three old ones are looking in three different directions, and their shoulders are shaking.'], when: [{ bond: `${L}:eldersLarder.cub`, of: 3 }] }] },
    },
    newThings: [{
      id: 'rubbing', by: 'rack', name: 'A rock with fur on it', use: 'Feel the edge of it', hidden: { until: [{ did: `${L}:eldersLarder.tracks` }], hint: 'The edge of the rock has been polished, higher up than you can reach. Something comes here often. You ought to find out what goes where before you put your hand on it.' }, offers: [`${L}:eldersLarder.fur`],
      text: [{ says: ['This is where they scratch their backs. It is done in order of size, from the look of it, and with the eyes shut. There is fur on it in three heights, white, whiter, and one that has been dyed blue by a coat.'] }],
    }],
    beasts: [{
      id: `${L}:eldersLarder.cub`, place: `${L}:eldersLarder`, name: 'The cub', kind: 'yeti', eats: ['beast_meat', 'roast_beast_meat', 'honey_cake', 'spirit_rice'], likes: 'honey_cake',
      says: [
        { of: 0, says: 'Behind the haunch at the end of the row there is one eye. When you look at the eye, a very small paw comes up and covers it.' },
        { of: 1, says: 'It has come out as far as the stone. It is wearing your coat, back to front, with its arms in the pockets.' },
        { of: 2, says: 'It has brought you a stone, and then another one, and is building you up at the edges, so that you do not blow away.' },
        { of: 3, says: 'It sits down next to you, with its shoulder against yours. You slide an arm’s length through the snow. It comes after you, and does it again. This seems to be the game.' },
        { of: 4, says: 'It has heard you on the pass. It comes down the slope to meet you on its stomach, and the three old ones stand at the top with their hands over their eyes.' },
      ],
      does: { feed: 'It smells the food, and then it smells you, and then it breaks the food into two very uneven pieces, and thinks for a long time, and gives you the big one.', groom: 'It has ice between its toes. You take it out, a lump at a time. It holds on to your ear meanwhile, not hard, in case.', sit: 'You do nothing, side by side. The snow comes down on both of you until there are two haystacks.' },
      gives: [{ of: 3, gain: { item: 'wolf_pelt' } }],
    }],
    tasks: [
      {
        id: `${L}:eldersLarder.tracks`, title: 'Who went where last night?', land: L, when: { realm: 2, done: [`${L}:eldersLarder.swap`] },
        asks: ['Three big ones and a small one have been out, and it has not snowed since. It is all written down in front of you, in feet as long as your arm. Nobody has ever seen them hunt. People in the Hold say a good deal about it.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [
            at('stoneEnd', 'All four go off together. The small prints are inside the big ones. It is stepping where they stepped, and it has to jump for each one.'),
            at('drift', 'Here one lay down, for a long time, on its side, with something in its arms. The snow has melted in the shape of it. There is a second shape in the middle, much smaller, with hooves.'),
            at('road', 'And here is the road, and the ruts of a cart. The big feet go up to the ruts, on both sides, and turn round, and are very deep, as when somebody lifts.'),
            at('back', 'They come back in a row. The last but one is dragging something. The small one is being carried. There is only one set of prints less, and that one is deeper.'),
          ] },
          { is: 'solve', says: 'What happened, then? From the beginning.', right: ['out', 'goat', 'cart', 'home'], wrong: 'You look at it again. The feet do not say that. The feet say something much more respectable.', turns: [
            { id: 'cart', label: 'They lifted a cart out of the ditch' }, { id: 'chase', label: 'They chased a carter off the road' }, { id: 'home', label: 'They carried the cub home, asleep' }, { id: 'out', label: 'They went out, and the cub came too' }, { id: 'goat', label: 'One of them kept a lost kid warm' }, { id: 'raid', label: 'They robbed the cart' },
          ] },
        ],
        end: 'And the thing that was dragged? You find it at the end of the row, hung up by size: a cart wheel, broken, with a finger’s breadth of air on either side. They did not know what it was. But it had been hurt, and nobody was going to leave it lying there.',
      },
      {
        id: `${L}:eldersLarder.fur`, title: 'What they leave on the rocks', land: L, again: true, pay: { itemId: 'rabbit_fur' }, when: { realm: 2, done: [`${L}:eldersLarder.tracks`] },
        asks: ['There is fur on three of the rocks this morning. They do not want it any more. But they do like to be asked, and the way to ask is to put your own back against the rock first, and to scratch.'],
        parts: [{ is: 'marks', inOrder: true, marks: [at('rock1', 'You scratch. It is wonderful. You take the fur.'), { id: 'rock2', after: 8, says: 'You scratch. Somebody behind you, much larger, has begun to scratch as well.' }, { id: 'rock3', after: 8 }], spoilt: { snatched: 'You took it without scratching. The snowdrift next to you sighs, puts out one hand, takes it back out of your fingers, and sticks it on the rock again. From the beginning.' } }],
        end: 'You have a handful, white and warm. It smells of wet dog, and a little of honey.',
        later: { ends: ['You have a handful. One hair in it is grey. The biggest of them has been looking tired.', 'The cub has gone round before you, and left a tuft of blue wool on each rock.', 'You have a handful, and somebody has a handful of you. It seems only fair.'] },
      },
    ],
  },

  // ---- 141 The Lotus Steps
  {
    id: `${L}:lotusSteps`,
    topics: [{ id: T.frost, place: `${L}:lotusSteps`, name: 'What the cold leaves alone', says: 'Whatever is small, and close to the stone, and in no hurry.' }],
    people: {
      an: {
        offers: [`${L}:lotusSteps.knife`],
        lines: [{ says: 'You have been in Sang’s hollow, and you know what it is, the red. And I have been brushing it off my leaves for forty years. I have written to it to apologise. I put the letter in the snow.', when: [{ knows: T.meadow }] }],
        asks: [{ id: 'frost', ask: 'Why does it not freeze?', says: 'It does. It freezes every night. It only does not make a fuss. The leaf lets its water out into the space between, and there it may turn to ice as much as it likes. In the morning it takes it back in again. I try to do the same with Brother Mu.', when: [{ knows: T.frost }] }],
      },
      mu: { works: [{ is: 'order', maker: `${L}:lotusSteps.kitchen`, when: [{ did: `${L}:lotusSteps.soup` }] }] },
      xin: {
        lines: [{ says: 'I had one bundle that I was not sure about, and I asked YOU, in my head. You said wet. It was wet. You are nearly as good as the orchids.', when: [{ eye: `${L}:lotusSteps.bundles`, of: 2 }] }],
        works: [{ is: 'judge', eye: `${L}:lotusSteps.bundles`, when: [{ did: `${L}:lotusSteps.novice` }] }],
      },
    },
    things: { terraces: { works: [{ is: 'grow', as: 'bed', crops: ['snowLotus', 'frostOrchid', 'dewLotus'], label: 'See to your own corner', when: [{ did: `${L}:lotusSteps.bed` }] }] } },
    makers: [{
      id: `${L}:lotusSteps.kitchen`, place: `${L}:lotusSteps`, who: 'mu', name: 'Brother Mu’s other pot', says: '“The monastery thinks that I make soup,” says Brother Mu, and looks round, and lifts a cloth. Under it stand small jars. “For chilblains, for coughs, and for people who have looked at the snow too long. You bring me the flowers. I do not want Brother An to count his.”',
      makes: [
        { what: 'honey_salve', n: 4, uses: [['beeswax', 2], ['spirit_grass', 6]], hours: 4 },
        { what: 'frost_dumplings', n: 1, uses: [['frost_orchid', 1], ['spirit_rice', 4], ['beast_meat', 1]], hours: 8 },
        { what: 'frost_clarity_pill', n: 1, uses: [['frost_orchid', 6], ['dew_lotus', 6]], hours: 24, bond: 1 },
        { what: 'snow_lotus_soup', n: 1, uses: [['snow_lotus', 1], ['spirit_rice', 4]], hours: 12, bond: 2 },
      ],
      done: 'He has wrapped it in a sutra. “It is one with a mistake in it,” he says. “It would only have been burned.”',
    }],
    eyes: [{
      id: `${L}:lotusSteps.bundles`, place: `${L}:lotusSteps`, name: 'Is it dry?', skill: 'herbGathering', says: 'Two hundred bundles hang from the beams, heads down. One must not be taken down too early, nor too late. “I ask them,” says Novice Xin. “You may touch one, and smell it, and shake it. But say good morning first.”',
      answers: [{ id: 'ready', label: 'It is ready' }, { id: 'wait', label: 'Leave it hanging' }, { id: 'lost', label: 'It is spoilt' }],
      lots: [
        { id: 'rattle', right: 'ready', says: 'Snow lotus. The petals are like paper, and still white. When you shake it there is a small dry rattle, and nothing falls off.', why: 'It rattles, and it holds together. That is all that anybody can ask.' },
        { id: 'cool', right: 'wait', says: 'Snow lotus. The petals are dry. But the stem is cold against your lip, colder than the beam that it hangs on.', why: 'Cold to the lip is water, further in.' },
        { id: 'sweet', right: 'lost', says: 'Frost orchid. It smells sweet, much sweeter than it did when it was alive. There is a grey bloom in the folds.', why: 'They only smell like that when somebody has moved in.' },
        { id: 'bend', right: 'wait', says: 'Frost orchid. You bend the stem, and it bends. It would bend further. It is in no hurry to come back.', why: 'It should snap. When it bends it is still thinking.' },
        { id: 'snap', right: 'ready', says: 'Frost orchid. The smallest leaf snaps between your fingers with a click. The colour has gone in, and is darker, like ink that has had time.', why: 'Click, and dark. Down with it before the damp comes up at evening.' },
        { id: 'dust', right: 'lost', says: 'Snow lotus, from the very back. It is beautiful. You touch it, and half of it goes up in the light, as dust.', why: 'It was ready three years ago. Somebody forgot it. Xin says that it did not like to mention it.' },
        { id: 'south', right: 'wait', says: 'One bundle, two halves. The half towards the hatch rattles. The half towards the wall does not say anything.', why: 'Turn it round. It wants another week, with its other side to the air.' },
        { id: 'moth', right: 'lost', says: 'It is dry, and has a good colour. There are small round holes in the leaves, all of the same size, and a little silk.', why: 'A moth’s nursery. Xin has moved it to the end, where they can hatch in peace.' },
      ],
      ranks: ['May touch them', 'May take them down', 'The orchids have asked for you'], gives: [{ topic: T.frost }],
    }],
    tasks: [{
      id: `${L}:lotusSteps.knife`, title: 'How it is taken', land: L, again: true, gives: { skill: 'herbGathering' }, when: { realm: 2, hours: [4, 9], done: [`${L}:lotusSteps.bed`] },
      asks: ['“There is one in the second bed that would like to go,” says Brother An. “Before the sun is on it. After that it has begun its day.” He has a knife made of bone, and a cloth, and a look on his face as for a christening.'],
      parts: [{ is: 'solve', right: ['ask', 'snow', 'bone', 'seed', 'close'], wrong: 'Brother An shuts his eyes. “We shall say that it was the wind,” he says. He tucks the snow round it again. Begin once more.', says: 'He says it over for you. “Tell it first. Then take the snow away from the foot, not from the head. Then the bone knife, never iron, it remembers iron. Shake it over the bed, so that it leaves something. And then cover up the place.”', turns: [
        { id: 'close', label: 'Cover the place with snow' }, { id: 'iron', label: 'Cut it with your own blade' }, { id: 'ask', label: 'Tell it what you are going to do' }, { id: 'seed', label: 'Shake it over the bed' }, { id: 'snow', label: 'Clear the foot of it' }, { id: 'bone', label: 'Cut it with the bone knife' },
      ] }],
      end: 'It lies in the cloth and weighs nothing. Brother An carries it to the loft himself, in both hands, talking to it about the weather there.',
      later: { asks: ['“There is another that would like to go,” says Brother An. “It is the one with the bent leaf. We have had words, over the years.”'], ends: ['It comes away with a sound like a kiss. Brother An goes pink.', 'A beetle comes with it. Brother An walks back with the beetle, all the way to the second bed.', 'You have done it just as he does, and he cannot find anything to say, and says it.'] },
    }],
    newThings: [{
      id: 'gong', by: 'an', name: 'The gong, outside Brother An’s door', use: 'Read the slip on it', hidden: { until: [{ chose: 'frostpeak:lotusSteps.novice', as: 'answer' }] },
      text: [
        { says: ['It is no larger than a tray, and at four in the morning it is as large as the mountain. A slip of paper is stuck to it: “This gong has been moved by nobody. Signed: the third bed from the left.” The writing is a novice’s. The drawing of a flower beside it is really rather good.'] },
        { says: ['Under the slip there is a second one now, in an old man’s hand. “To the third bed. Thank you. I had been sleeping through it for thirty years. An.”'], when: [{ chose: 'frostpeak:lotusSteps.novice', as: 'answer' }, { met: 'an', days: 4 }] },
      ],
    }],
    changed: [{ id: 'gongAtDoor', when: [{ chose: 'frostpeak:lotusSteps.novice', as: 'answer' }], model: 'gongStand', by: 'an' }],
  },

  // ---- 142 The Temple of the Falling Water
  {
    id: `${L}:templeOfTheFallingWater`,
    topics: [{ id: T.falling, place: `${L}:templeOfTheFallingWater`, name: 'Standing under falling water', says: 'The weight is not the difficulty. The noise is.' }],
    people: {
      monk: {
        offers: [`${L}:templeOfTheFallingWater.under`],
        lines: [{ says: 'You are wet through, and he hands you a towel, and makes a sign with one finger against his temple, turning. You know this one. It is “room”. He means the one in there. He has one as well.', when: [{ knows: T.falling }] }],
      },
      cook: { offers: [`${L}:templeOfTheFallingWater.gourd`] },
    },
    things: { lip: { works: [{ is: 'dwell', ground: `${L}:templeOfTheFallingWater.water` }] } },
    newThings: [
      { id: 'bell', by: 'monk', name: 'The bell', use: 'Lay your hand on it', text: [
        { says: ['It is as tall as you are, and green, and there is a frame of new wood round it. You lay your hand on it. You can hear nothing at all but the river. But the bell is not quite still. It is trembling, very finely, all the time, like a horse that is standing in the rain.'] },
        { says: ['You go down on your knees and look up into it. Inside, where the beam strikes on the other side, the bronze has been worn as smooth as the inside of a cup. On the rim are four names, and beside each a date, the same date, two hundred years ago. It is the day on which the boat came over.', 'So it is not rung so that somebody should hear it. It is rung so that the river should know that they are still here.'], when: [{ did: `${L}:templeOfTheFallingWater.bell` }] },
      ] },
      { id: 'hall', by: 'altar', name: 'The water hall', use: 'Go in behind the water', text: [
        { says: ['The back wall of the hall is not a wall. It is the falls, from behind. The light comes through it green, and moves over everything: over the floor, the mats, the four bowls, your hands.', 'On a shelf, dry as a bone, stands a pair of sandals. There is one of them missing.'] },
        { says: ['The green light goes over the floor. You stand close enough to touch it. It is not a noise in here, it is more like a very thick kind of quiet, and there is somebody sitting in it already. She makes room for you. It is only your own reflection.'], when: [{ depth: `${L}:templeOfTheFallingWater.water`, of: 2 }] },
      ] },
      { id: 'pilgrims', by: 'cook', name: 'The wall of the pilgrims’ house', use: 'Read what they have written', text: [{ says: ['There is no talking at supper, so they write on the wall. “Is this seat taken?” “Pass the salt.” “I came to ask for something and I have forgotten what.” “So have I. It is very pleasant.” “WHO HAS MY OTHER SANDAL?”'] }] },
    ],
    grounds: [{
      id: `${L}:templeOfTheFallingWater.water`, place: `${L}:templeOfTheFallingWater`, name: 'Under the falls', dao: 'water', kind: 'element',
      says: 'There is a flat stone at the edge, where the outermost thread of the river comes down. It is about as thick as an arm. The oldest of the four points at the stone, and then at the crown of your head, and wishes you joy.',
      depths: [
        { name: 'Cold', hint: 'It is only water.', minutes: 3, says: 'It is cold. For some time it is only cold. Then it is loud. You had not noticed it over the cold.' },
        { name: 'The noise', when: [{ did: `${L}:templeOfTheFallingWater.signs` }], hint: 'You come out again shouting, and nobody can hear you. Learn first how the four of them live with it.', minutes: 5, says: 'The weight you can carry. It is the noise that you cannot put down. So you stop holding it, and it falls past you, with the water, and does not stop falling. In the middle of it is a room. You go in and shut the door.', topic: T.falling },
        { name: 'What it does not say', when: [{ realm: 3 }, { did: `${L}:templeOfTheFallingWater.bell` }], hint: 'There is something under the noise that you nearly heard. Ring their bell for them, some evening. And your foundation is not deep enough yet to stand here for long.', minutes: 8, says: 'It has been going to say something since it was snow. It gathers itself, and goes smooth, and leans, and then it does not say it: it does it. You laugh, with your mouth full of river.' },
      ],
    }],
    tasks: [
      {
        id: `${L}:templeOfTheFallingWater.under`, title: 'Something under the noise', land: L, again: true, when: { hours: [6, 21], done: [`${L}:templeOfTheFallingWater.signs`] },
        asks: ['The oldest monk sits you down with your back to the river, and shuts your eyes for you with two fingers. Then he taps your breastbone, and waits. Somewhere under all that roaring there is one other thing today.'],
        parts: [{ is: 'guess', tries: 2, says: 'You do not listen with your ears. What is it?', wrong: 'He shakes his head, and turns your face a little to the left, as one turns a lamp.', among: [
          { id: 'stone', label: 'A stone, rolling along the bottom', tell: 'It comes up through the seat, and not through the air: a knock, and a long gap, and a knock, a little further down.' },
          { id: 'ice', label: 'Ice, breaking off upstream', tell: 'For the length of a breath the roar gets thinner, as if somebody had put a hand in front of it. Then it comes back all at once.' },
          { id: 'cook', label: 'Auntie Fen, calling you to eat', tell: 'It has a shape, and the shape comes twice. It goes up at the end.' },
          { id: 'boat', label: 'Somebody’s paper boat, going over', tell: 'You hear nothing whatever. But all four of them have turned their heads, from left to right, following something small.' },
        ] }],
        end: 'You make the sign for it, badly. He opens your eyes for you again. You had forgotten that they were shut. All day afterwards you hear things that have been there the whole time.',
        later: { ends: ['He nods, and goes to see to the soup. He had heard it before he sat you down.', 'He holds up two fingers. There were two things. You go away and think about the other.', 'You have it at once. He looks quite put out, and then very pleased.'] },
      },
      {
        id: `${L}:templeOfTheFallingWater.gourd`, title: 'Water from the top to the bottom', land: L, keep: 'a pilgrim’s gourd, with four thumbprints', use: { is: 'shelf', line: 'A small gourd, with four thumbprints in the wax. There is still a little water in it. If one holds it to one’s ear one hears nothing, very loudly.' },
        asks: ['“THE PILGRIMS DO IT!” shouts Auntie Fen, and hangs a gourd round your neck. “FROM HERE TO THE LOTUS BEDS, AND UP TO THE MONASTERY GATE! YOU POUR A LITTLE EVERYWHERE! I DO NOT KNOW WHAT FOR! IT IS VERY NICE!”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'gourd', marks: [
          at('fill', 'You fill it at the lip, on your stomach. All four of them press a thumb into the wax.'), at('bridgeShrine', 'A little for the shrine on the bridge. The water runs down the stone, and off the edge, and home.'),
          at('beds', 'A little for the lotus. “Oh,” says Brother An, “has it been a year?” He tells the seventh bed who has come.'), at('stairFoot', 'And the rest on the lowest of the nine hundred steps. A line of wet runs up the stone, uphill, and gets as far as the second.'),
        ], spoilt: { spilt: 'You had left out the stopper. You are wet down to the knee, and very holy on one side. Go back and fill it again.' } }],
        end: '“It goes down all the time,” says Porter Ma Liang. “I suppose somebody thought that it might like to go up for once.”',
      },
    ],
  },

  // ---- 143 The Red Snow
  {
    id: `${L}:redSnow`,
    topics: [{ id: T.meadow, place: `${L}:redSnow`, name: 'What lives in snow', says: 'A meadow, and it is asleep for most of the day.' }],
    people: { sang: {
      offers: [`${L}:redSnow.under`, `${L}:redSnow.dose`],
      lines: [{ says: '“It is winter,” she says, from under three scarves, “so it is under there, and not up here. One digs. I bring a broom, and a bun. In the spring you may have it lying about again on any clear morning, for nothing, like everybody.”', when: [{ season: 'winter' }] }],
      asks: [
        { id: 'jars', ask: 'What do people bring you?', says: '“That one is brick,” she says. “He had carried it for two days, and I gave him soup. That is a thrush, under a berry bush. And that, this once, was blood. The boy had a cloth to his nose. He got a bun.” She takes down the last jar, and turns it. All the red goes over to the side where the window is. “That is mine,” she says. “Dead ones do not look at anything.”', when: [{ did: `${L}:redSnow.under` }] },
        { id: 'when', ask: 'When does it come up?', says: 'On a clear morning, before nine. It wants the light, but it does not want the sun. That is spring, summer and autumn, about every other day. In winter there are no clear mornings, so it stays down and waits, and I dig for it. It is all in my book, but I have written the book on both sides.' },
        { id: 'for', ask: 'What is it good for?', says: 'For people who have been cold for too long. Not their hands. Further in. One gives them as much as will lie on a fingernail, in warm rice water, and after an hour they ask what day it is. It does not cure anything. It only tells them that it is morning.', when: [{ did: `${L}:redSnow.dose` }] },
      ],
      works: [{ is: 'order', maker: `${L}:redSnow.bench`, when: [{ did: `${L}:redSnow.dose` }] }],
    } },
    things: { hollow: { text: [
      { says: ['It is winter, and it is only snow, and there is more of it than there was. But somebody has cut a square hole in it, very neatly, with steps, and the lowest step is pink.'], when: [{ season: 'winter' }] },
    ] } },
    eyes: [],
    makers: [{
      id: `${L}:redSnow.bench`, place: `${L}:redSnow`, who: 'sang', name: 'Herbalist Sang’s board', says: 'She has laid a board over two buckets, and on it stands everything that she needs. “I can put a pinch of it into things,” she says. “It does not make them stronger. It makes them get up earlier.”',
      makes: [
        { what: 'calm_qi_pill', n: 2, uses: [['dew_lotus', 4], ['spirit_grass', 4]], hours: 6 },
        { what: 'minor_healing_pill', n: 3, uses: [['spirit_grass', 8], ['honey_salve', 1]], hours: 6 },
        { what: 'vitality_pill', n: 1, uses: [['jade_ginseng', 1], ['bloodvine', 2]], hours: 16, bond: 1 },
      ],
      done: '“It is a little pink,” says Herbalist Sang. “It is not,” she says, and stops herself, and beams. “It is a meadow,” she says.',
    }],
    tasks: [
      {
        id: `${L}:redSnow.under`, title: 'Under the new snow', land: L, again: true, when: { realm: 1, sky: ['snow'], hours: [5, 11] },
        asks: ['It has snowed, and it is snowing. “So it is no use standing about and waiting for the sun,” says Herbalist Sang, and gives you a flat shovel. “It is all still there. It is only that somebody has put this year’s snow on top of it. Go down by the colours, and do not cut into the last one.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'shovel', marks: [
          at('white', 'White, and light as flour. That is last night.'), { id: 'crust', after: 8, says: 'A crust, as thin as a plate. There was one warm noon, and it has been written down.' }, { id: 'greySnow', after: 8, says: 'Grey. That was the week in which the Ember Wastes were burning. One can smell it still.' },
          { id: 'pink', after: 8, says: 'And there. It is as if you had cut into a melon. You lay down the shovel, and take off the last of it with your hand.' },
        ], spoilt: { cut: 'You went through it. There is a smear of pink on the shovel, and the hole is full of white again. “Never mind,” says Herbalist Sang. “They heal.” Begin a hand’s breadth to the left.' } }],
        end: 'She fills one jar, and puts the snow back, layer by layer, in the right order, and pats it. “Now they do not know that we were here,” she says.',
        later: { ends: ['There is a hare’s track over the place by the time that you have filled it in. It goes round.', 'You find the crust, and the grey, and the pink. Under the pink there is more white. She had never let you see that there was an under.', 'She has brought two buns. You eat them in the hole, out of the wind. It is a very good hole.'] },
      },
      {
        id: `${L}:redSnow.dose`, title: 'As much as will lie on a fingernail', land: L, gives: { topic: T.meadow }, when: { realm: 1, hours: [5, 11], done: [`${L}:redSnow.under`] },
        asks: ['“A carter came in to me stiff with cold,” says Herbalist Sang. “Not the hands. The eyes. I should like to know whether it can do what my grandmother said it could. I have tried it on myself, in five ways, and four of them were wrong. I have mixed up my notes.”'],
        parts: [{ is: 'solve', says: '“First day, boiled: nothing whatever, I had soup. Second, eaten cold: I had to lie down. Third, warm water, and then the red into it: better! Fourth, after food: nothing. Fifth, too much. We need not speak of the fifth.” So what does one do for the carter?', right: ['empty', 'warm', 'pinch', 'wait'], wrong: '“That is what I did on the fifth day,” says Herbalist Sang, and sits down at the thought of it.', turns: [
          { id: 'boil', label: 'Boil it well' }, { id: 'pinch', label: 'As much as lies on a nail' }, { id: 'empty', label: 'Give him nothing to eat first' }, { id: 'wait', label: 'Leave him in peace for an hour' }, { id: 'warm', label: 'Warm some rice water' }, { id: 'spoon', label: 'A good spoonful, to be sure' },
        ] }],
        end: 'The carter sits there with the cup in both hands. For an hour nothing happens. Then he looks up, and round, at the snow, and at the two of you, like somebody who has been carried in asleep. “Is it morning?” he says. “Yes,” says Herbalist Sang. She has to say it twice.',
      },
    ],
  },

  // ---- 144 Lastchimney
  {
    id: `${L}:lastchimney`,
    people: { ruolan: {
      offers: [`${L}:lastchimney.roof`],
      lines: [{ says: 'I came up without a lamp tonight. There was one here already. I stood in the orchard and looked at it. So that is what she sees.', when: [{ did: `${L}:lastchimney.second` }] }],
    } },
    things: { hearth: { offers: [`${L}:lastchimney.warm`, `${L}:lastchimney.second`], works: [{ is: 'rooms', inn: `${L}:lastchimney.loft`, label: 'Sleep by the fire', when: [{ did: `${L}:lastchimney.roof` }] }] } },
    newPeople: [
      { id: 'mother', by: 'hearth', name: 'Ruolan’s mother', who: 'She has brought a broom, and an opinion about the wood.', look: 'townswoman', hours: [18, 23], seen: [{ chose: `${L}:lastchimney.tell`, as: 'mother' }], lines: [
        { says: 'There was never any charcoal burner. I had already told my sister about him. I had told her what he was going to wear.' },
        { says: 'It wants shutters. It wants a shelf there. Do not look at me like that, I am only saying what it wants. I am not going to live up here. I have a perfectly good house. It has no view at all.', when: [{ did: `${L}:lastchimney.roof` }] },
      ] },
      { id: 'settler', by: 'thresholds', name: 'A man with half an ox', who: 'He shares it with his brother in Snowmelt, week about.', look: 'farmer', hours: [6, 21], seen: [{ did: `${L}:lastchimney.second` }], lines: [
        { says: 'I read the doorsteps on the way in. “No ox,” it says there. Well. I have got one from washing day to soup day.' },
        { says: 'I went to cut something into my own threshold. One is supposed to put why one leaves. I stood there with the chisel. I put “Not yet”.', when: [{ met: 'settler', days: 2 }] },
      ] },
    ],
    newThings: [
      { id: 'orchard', by: 'thresholds', name: 'Nine old apple trees', use: 'Look for a bud', hidden: { until: [{ did: `${L}:lastchimney.roof` }, { season: 'spring' }], hint: 'Nine black trees on the slope, up to their knees in snow. In this weather they all look dead. One would have to come by in the spring.' }, offers: [`${L}:lastchimney.orchard`], text: [
        { says: ['The snow has gone from round their feet in rings, as if they had all of them stepped out of something. They have grown through each other, and into each other, and one has got hold of its neighbour by the collar.'] },
        { says: ['Five of them have been pruned, and stand there a little embarrassed, with clay on their elbows. The other four have been left. There is a woodpecker in one, and a bench under another.'], when: [{ did: `${L}:lastchimney.orchard` }] },
      ] },
      { id: 'pans', by: 'thresholds', name: 'What was the house of the Pans', use: 'Look in over the wall', text: [
        { says: ['Under the snow there is a floor of beaten clay, with a dent in it, where a cradle rocked. The nails for the pots are still in the wall. They go down in size, and by the last one is a scratch: “Ruyi, 4 years. Ruyi, 5 years.” There it stops. That was the daughter who married down in Snowmelt.'] },
        { says: ['Somebody has dug out the floor. In the dent where the cradle rocked stands a bucket, with the first green in it, under a sack.'], when: [{ did: `${L}:lastchimney.second` }] },
      ] },
      { id: 'ox', by: 'pans', name: 'A stall with two doors', use: 'Look at both', text: [{ says: ['The ox was shared by two houses, so the stall has a door on each side. In the middle, on a post, hangs a board with pegs: a peg for each day, and two colours. On the last day that anybody moved one, it was nobody’s turn.'] }] },
    ],
    inns: [{
      id: `${L}:lastchimney.loft`, place: `${L}:lastchimney`, name: 'A house with a fire in it',
      rooms: [{ id: 'floor', name: 'The floor by the hearth', says: 'There is a roof over it, and you know every beam. The fire is somebody else’s business tonight. Down in the valley a window goes dark, content.', price: 1, quiet: true }],
      book: ['“First night. It did not rain in. Pan Ruolan.”', '“It is drier than my own house. I shall not say so at home. Her mother.”', '“I was carried up. I have slept here before, but not since I was eighty-one years younger. The bed was over there.”'],
    }],
    changed: [
      { id: 'chimneyRoof', when: [{ did: `${L}:lastchimney.roof` }], model: 'countryShed', by: 'hearth' }, { id: 'wellRoof', when: [{ chose: `${L}:lastchimney.second`, as: 'well' }], model: 'wellHouse', by: 'thresholds' },
      { id: 'panHouse', when: [{ chose: `${L}:lastchimney.second`, as: 'pans' }], model: 'countryStore', by: 'pans' }, { id: 'oxStall', when: [{ chose: `${L}:lastchimney.second`, as: 'ox' }], model: 'countryBarn', by: 'ox' }, { id: 'secondLamp', when: [{ did: `${L}:lastchimney.second` }], model: 'postLanternCream', by: 'thresholds' },
    ],
    tasks: [
      {
        id: `${L}:lastchimney.orchard`, title: 'Which of them is only asleep', land: L, gives: { skill: 'farming' }, when: { hours: [8, 18] },
        asks: ['There are nine apple trees on the slope below the village. Nobody has pruned them for forty winters, and they look like a quarrel. “They want to come down,” says the man with half an ox, who has a saw. “They are dead.” Ruolan has her hand on one of them. “One of them flowered,” she says. “When I was nine. I did not tell anybody, because nobody would have asked which.”'],
        parts: [
          { is: 'marks', says: 'Scratch the bark with your thumbnail, and look underneath.', marks: [
            at('appleOne', 'Brown, and dry as a biscuit, right through. There is a woodpecker living in it. She would like to know what you want.'),
            at('appleTwo', 'Brown. Brown. And then, down on the side that is out of the wind, a line of green no wider than a hair.'),
            at('appleThree', 'It is green straight away. It has only been holding its breath.'),
            at('appleFour', 'This one is hollow from top to bottom, and has buds on it. It is standing there on its bark alone, like an old man in a good coat.'),
          ] },
          { is: 'solve', says: 'What does one do with a tree that has not been spoken to for forty years? From the beginning.', right: ['dead', 'inside', 'one', 'bind'], wrong: '“Then it dies of us,” says the man with half an ox. He has put the saw behind his back.', turns: [
            { id: 'one', label: 'Leave it one leader, and only one' }, { id: 'dead', label: 'Take out what is dead' }, { id: 'all', label: 'Cut all of it back to the stump' }, { id: 'bind', label: 'Close the cuts with clay' }, { id: 'inside', label: 'Take out what grows inwards' }, { id: 'wait', label: 'Wait for the autumn' },
          ] },
          { is: 'marks', nextDay: true, says: 'Come by again on another day.', marks: [at('appleThree', 'It has one white flower on it. There is snow in the flower.')] },
        ],
        end: 'Five of the nine are alive. In Snowmelt an old, old woman says that those were the sour ones, by the wall, and begins to say what one made of them, and somebody runs for a brush.',
      }, {
        id: `${L}:lastchimney.warm`, title: 'Warm on the south side', land: L, when: { done: [`${L}:lastchimney.night`] },
        asks: ['Ruolan’s fire goes out at midnight. At noon on the next day the bricks are still warm, on the south side, and low down. It is a small fire. No fire is as good as that.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [
            at('ashes', 'The ashes are cold. You put your hand flat on the hearthstone, and it is not.'), at('snowline', 'Outside, along the south wall, the snow has a dip in it, as wide as a plank. It goes from the chimney down through the village, from house to house.'),
            at('step3', 'It passes under every threshold. You had thought that they had swept them. They have never had to be swept.'), at('source', 'Above the last wall it goes into the hill, under a flat stone. You lift the stone. There is a clay pipe under it, as thick as your leg, and in the pipe, very quietly, runs hot water.'),
          ], spoilt: { trod: 'You have trodden the dip flat, and cannot see where it goes on. Go back to the hearth, and walk beside it this time.' } },
          { is: 'choose', says: 'It comes from the same hill as Warmwater’s. They laid it for eleven houses, and when they went nobody turned it off. What do you do?', options: [
            { id: 'cover', label: 'Put back the stone', says: 'You put it back, and the snow over it. It has kept eleven doorsteps clear for sixty years, in case. It would be a pity to interrupt.' },
            { id: 'tell', label: 'Tell Ruolan', says: 'She takes off her shoes and stands on the hearthstone in her stockings. She does not say anything for some time. “So it was never quite out,” she says.' },
            { id: 'mend', label: 'Clear the grit out of the pipe', says: 'You lie on your front and scoop until your arm is red. It gives a gulp, and then it runs. By evening there are eleven dark squares in the snow, one for each floor, and all the hares of the hill have been to look.' },
          ] },
        ],
        end: 'When you come down through the orchard you look back. A little steam is standing over the whole of the village, no higher than a table. It is as if they had all only just gone out.',
      },
      {
        id: `${L}:lastchimney.roof`, title: 'A roof, and not for burning', land: L, when: { done: [`${L}:lastchimney.tell`, `${L}:lastchimney.warm`] },
        asks: ['“She lit it for three years with the snow coming down on her head,” says somebody in Snowmelt, and somebody else says that he has a ladder. It wants beams, and it wants hands. They have looked at you. You have the look of somebody with a ring full of wood.'],
        parts: [
          { is: 'give', says: 'Nine beams are to come out of the valley. The rest is up to you.', gives: [[{ itemId: 'spirit_wood', qty: 12 }], [{ itemId: 'ironwood', qty: 4 }], [{ itemId: 'cloud_pine', qty: 1 }]] },
          { is: 'marks', nextDay: true, says: 'Up with it, before the snow.', inOrder: true, holding: 'beam', marks: [at('ridge', 'The ridge goes up first. Nine people hold it, and one of them sneezes.'), at('rafters', 'The rafters. Ruolan’s mother hands up the pegs, and tells everybody below that she is not looking.'), at('tiles', 'Straw for now, and a row of old tiles from the snow along the edge. One has a cat’s foot in it.'), at('smoke', 'The hole for the smoke was already there, of course. It was the only thing that was.')], spoilt: { dropped: 'It has gone through the wall of the house next door, which had been standing quite well without a roof until now. Pick it up again.' } },
        ],
        end: 'They all go in, and stand there, and look up, and nobody can think of anything to say. Then it begins to snow. They listen to it not coming in.',
      },
      {
        id: `${L}:lastchimney.second`, title: 'Which one next?', land: L, when: { done: [`${L}:lastchimney.roof`] },
        asks: ['There are four beams left over. “It would be silly to carry them down again,” says Ruolan. She has gone out on to the path and is looking at the other ten. There is wood enough for one, and a small one at that.'],
        parts: [{ is: 'choose', says: 'You were there when it began. She asks you.', options: [
          { id: 'pans', label: 'The house of the Pans', says: '“That is ours,” says Ruolan. “I had never been in.” She steps over the threshold that says that they would be back for the harvest. It is about sixty harvests. She wipes her feet.' },
          { id: 'ox', label: 'The stall with two doors', says: 'It is done in a day. For a week it stands empty, with a door on each side. Then one morning there is breath coming out of it. Nobody saw him arrive. He has half an ox, he says, and he had heard that there was half a stall.' },
          { id: 'well', label: 'The roof over the well', says: 'It is the smallest, and it is in the middle. Under it is a bench, and as soon as there is a roof over the bench somebody is sitting on it. “Somebody has to live next to somebody,” she reads, off the doorstep across the way. “But I suppose that they can begin by sitting.”' },
        ] }],
        end: 'That night there are two lights on the hill. In Snowmelt an old, old woman looks out of her window at nine, as she always does. She looks for a long time. “Good,” she says. “They are talking to each other.”',
      },
    ],
  },

  // ---- 145 The Fourth Wall
  {
    id: `${L}:fourthWall`,
    topics: [{ id: T.badge, place: `${L}:fourthWall`, name: 'The square with a notch', says: 'The notch is not a fault. It is where the next man stands.' }],
    people: { sergeant: {
      offers: [`${L}:fourthWall.night`, `${L}:fourthWall.square`, `${L}:fourthWall.letters`],
      lines: [
        { says: 'You relieved the north tower, in snow, and nobody had told you to. I have looked for something wrong with it. I shall go on looking.', when: [{ did: `${L}:fourthWall.night` }] },
        { says: 'It is winter, and it snows every day, and the relief is late. It was like this. You do not mind it if there are two of you, and one of them is complaining.', when: [{ did: `${L}:fourthWall.night` }, { season: 'winter' }] },
      ],
      asks: [
        { id: 'notch', ask: 'What is the notch for?', says: 'For the next man’s shoulder! It took me a week to get that into them. Each of them thought that there was a bit missing out of his own badge. I had them stand in a row, and then they saw it.', when: [{ knows: T.badge }] },
        { id: 'stances', ask: 'Show him the stances from the gate', says: 'He walks round you twice. “That is the Dou stance,” he says. “We stood like that. Then who carried it down there? There was nobody left who.” He stops. “Two Qins,” he says. “I sent the younger one down with the letters. He never said whether he had arrived. He never SAID!”', when: [{ knows: 'azureFoothills:witheredBoneGate.stances' }] },
        { id: 'nine', ask: 'Ask why there are nine posts', says: 'Because a clever man in a robe came by and drew nine circles in the snow. “Each holds up the one beside it,” he said. I told him that we call that a company. He went off quite put out. He had left his chalk behind. The Qins got it.', when: [{ knows: 'soulValley:ninefoldArrayField.ninefold' }] },
      ],
    } },
    newThings: [
      { id: 'ladder', by: 'gap', name: 'A ladder on the wrong side', use: 'Look over at it', text: [
        { says: ['It is leaning against the outside of the wall, and has been for four hundred years. The top rung has been cut through. The next has been cut half through, and then whoever it was had other things to do.'] },
        { says: ['First the ladder, and never the man. You put your thumb into the cut on the top rung. It went in on the slant, from the left, and in one. That was somebody who had been listening.'], when: [{ did: `${L}:fourthWall.gate` }] },
      ] },
      { id: 'fire', by: 'tower', name: 'A ring of black stones', use: 'Sit down by it', text: [
        { says: ['This is where they had their fire. The stones round it have been sat on until they are nearly comfortable. There are nine of them, and a tenth, higher, a little way off, with its back to the others. That one is hardly worn.'] },
        { says: ['There has been a fire here. There is fresh ash in it, although nobody comes by. And the tenth stone has been moved up. One can see the groove in the snow. It is in the ring now, with the others.'], when: [{ did: `${L}:fourthWall.night` }] },
      ], seat: 'You sit in a gap between two people who are not there. It is less cold in the gap than it ought to be.' },
    ],
    changed: [{ id: 'watchFire', when: [{ did: `${L}:fourthWall.night` }], model: 'campFire', by: 'fire' }, { id: 'letterStone', when: [{ did: `${L}:fourthWall.letters` }], model: 'seatStone', by: 'gap' }],
    tasks: [
      {
        id: `${L}:fourthWall.letters`, title: 'He never said', land: L, when: { realm: 2, done: [`${L}:fourthWall.square`, `${L}:thunderAbbot.soldier`] },
        asks: ['There is a letter in your sleeve that is four hundred years late. It was written an hour’s walk from here. The sergeant is on the north tower, looking out. By the second post, where the chalk line is, the snow has been trodden flat on one side of it, and on the other side nobody has stood.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('post2', 'You stop at the chalk line. It is very cold just here, as it is when somebody is taking great care not to look round.'), at('chalkLine', 'You take out the letter. It is one leaf, folded small. Whoever wrote it had bad ink, and a good deal to complain of.', 6)] },
          { is: 'choose', says: '“Brother. I have arrived. You will want to know why I have not said so.” That is all there is. What do you do with it?', options: [
            { id: 'read', label: 'Read it out', says: 'You read it to the wind, in a loud voice, as one reads out orders. It is a very short letter. When you have finished there is a silence. Then, from the empty side of the line, somebody snorts.' },
            { id: 'line', label: 'Lay it on the chalk line, under a stone', says: 'You put it exactly in the middle, so that nobody has to come over to anybody. You go to the other tower, and take your time. When you come back the stone has been moved. The letter has been folded up again, smaller.' },
            { id: 'soup', label: 'Tell him that his brother was fed', says: '“He had soup,” you say to nobody. “All winter. He taught them the stance for it. He complained about you to everybody.” It is not so cold any more. You have the impression that this was exactly what somebody had wanted to know.' },
          ] },
          { is: 'marks', nextDay: true, says: 'Go by the second post once more, in the morning.', marks: [at('chalkLine', 'In one place the chalk has been rubbed out, for the width of one man.')] },
        ],
        end: '“They are talking,” says the sergeant. He is standing with his back to it, and does not turn round. “They have been at it since midnight. It is about a shovel.” He listens, and his jaw is not quite steady. “All present,” he says.',
      },
      {
        id: `${L}:fourthWall.night`, title: 'The north tower is not relieved', land: L, again: true, when: { realm: 2, hours: [19, 5], done: [`${L}:fourthWall.stone`] },
        asks: ['The sergeant is standing at the loophole himself. “Somebody has to,” he says. “They have all been down to be relieved since that afternoon, and I have nobody to send.” He does not look round. “It is only until the next one comes,” he says.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'spear', marks: [
          { id: 'loophole', says: '“Password?” There has not been one for four hundred years. You say “Dry feet.” “Pass,” says the sergeant.' }, { id: 'firstHour', after: 25, says: 'Nothing. A stone comes loose somewhere, and thinks better of it.' },
          { id: 'secondHour', after: 25, says: 'Somebody along the wall is singing, very low, and out of tune. You do not turn your head. Nor does anybody shout.' }, { id: 'light', after: 20, says: 'It is getting grey. It was only the pass, all the time.' },
        ], spoilt: { left: 'You went down to stamp your feet. When you come up he is at the loophole again. He does not say anything, and that is worse. Take it over from the beginning.' } }],
        end: '“Relieved,” says the sergeant. He has to say it twice, because it is so long since he has needed the word. Then he goes and sits down.',
        later: { ends: ['“Relieved.” He was asleep. He denies it. You had not known that they could.', '“Relieved.” In the snow on the sill somebody has drawn a line down the middle, with chalk.', '“Relieved,” says the sergeant. “It was quiet,” you say. “It was,” he says. “That is what it is for.”'] },
      },
      {
        id: `${L}:fourthWall.square`, title: 'Nine men and a hole', land: L, gives: { topic: T.badge }, when: { realm: 2, done: [`${L}:fourthWall.gate`] },
        asks: ['“On the third day we were nine,” says the sergeant. “For a wall that wants forty. They came at noon, all together. And at supper there it still was. People have been up here with rulers to find out how. Not one of them has looked at the badge.”'],
        parts: [
          { is: 'marks', inOrder: true, marks: [
            at('scrape1', 'Here somebody stood with his left foot forward for hours. The stone is scraped white.'), at('scrape2', 'And here, a stride further on, it is the right foot. They stood shoulder to shoulder, turned half towards each other.'), at('gapMark', 'And then there are three strides with nothing at all. There is a hole in the row. It is swept quite clean.'),
          ] },
          { is: 'solve', says: 'A square, with a notch in it. They wanted them to come somewhere, then, and not everywhere. What did they do, from the beginning?', right: ['close', 'hole', 'in', 'shut'], wrong: '“And that is how one loses the third wall,” says the sergeant.', turns: [
            { id: 'spread', label: 'Spread nine men along the whole wall' }, { id: 'in', label: 'Let them come to it, two at a time' }, { id: 'shut', label: 'Shut it from both sides' }, { id: 'close', label: 'Stand close, shoulder in notch' }, { id: 'hole', label: 'Leave one hole, and sweep it' }, { id: 'charge', label: 'Go out and meet them' },
          ] },
        ],
        end: '“And who stood on either side of the hole?” says the sergeant. “The Qins. They had not spoken for a month. You should have heard them that noon. ‘Left!’ ‘Yours!’ ‘Mine!’ They never stopped.”',
      },
    ],
  },

  // ---- 146 The Blue Throat
  {
    id: `${L}:blueThroat`,
    things: {
      mouth: { offers: [`${L}:blueThroat.rope`, `${L}:blueThroat.jade`], text: [
        { says: ['Beside the mouth there is an iron ring, and through it runs a rope, and it is yours. The small cold wind has taken hold of the end of it, and is playing with it.'], when: [{ did: `${L}:blueThroat.rope` }] },
        { says: ['It is winter, and it has snowed the mouth half shut. What is left is as wide as your shoulders. The wind that comes out is warmer than the air. It must be a good deal nicer in there than it is out here.'], when: [{ did: `${L}:blueThroat.rope` }, { season: 'winter' }] },
      ] },
      wall: { offers: [`${L}:blueThroat.deep`], text: [
        { says: ['With the storm lantern held close the ice is not blue at all. It is full of small bright threads, thousands of them, all leaning the same way. They are bubbles. It is air that has been in there since the leaf was green. You breathe out, and feel that you ought to apologise.'], when: [{ lent: `${L}:threeBlanketHouse.lantern` }] },
      ] },
    },
    newThings: [
      { id: 'glaze', by: 'mouth', name: 'A slope like a glazed bowl', use: 'Go down it, nail by nail', hidden: { until: [{ lent: `${L}:threeBlanketHouse.boots` }], hint: 'To the left of the mouth it goes down as smooth as a bowl. One would need nails under one’s feet, and a good many of them.' }, text: [
        { says: ['Eleven nails, and eleven nails. You put your feet down as one puts down stamps. At the bottom, out of the wind, there is a tent, folded very small, with a stone on it.', 'One peg is missing. He had meant to come back for the rest.'] },
        { says: ['The tent is still there, folded, under its stone. You have asked Smith Guo whether he wants it. “Leave it,” he said. “It is a good place for a tent. Somebody may be glad.” He has sent a peg along.'], when: [{ did: `${L}:blueThroat.glove` }] },
      ], seat: 'You sit down on the folded tent. It is out of the wind here, and the sun comes round at two. He had known what he was about. It was only the last part.' },
      { id: 'steps', by: 'wall', name: 'A hundred and twelve steps', use: 'Put your hand in the first', hidden: { until: [{ did: `${L}:blueThroat.glove` }] }, text: [{ says: ['They were cut with a smith’s hammer and a tent peg. He could not feel his hands, and they are all level.', 'Yours is a hundred and thirteen steps’ worth of leg. He was a smaller man than he looks.'] }] },
      { id: 'room', by: 'wall', name: 'A round blue room', use: 'Sit down in the middle', hidden: { until: [{ did: `${L}:blueThroat.deep` }] }, text: [
        { says: ['Water turned round and round in here, once, until it had made itself a room. Then it went away. The walls are as smooth as the inside of a bowl, and the light comes from everywhere, so that you have no shadow.'] },
        { says: ['Somebody has been here with a chisel. No. You look at it more closely: they are the marks of claws, long and careful, and between them, at the height of a child, the same thing again in small, going rather more up and down.'], when: [{ did: `${L}:eldersLarder.coat` }] },
      ], seat: 'It ticks. It is the whole mountain, getting on with it. You sit in its throat, and are not swallowed.' },
    ],
    changed: [{ id: 'throatRope', when: [{ did: `${L}:blueThroat.rope` }], model: 'guideRopePost', by: 'mouth' }],
    tasks: [
      {
        id: `${L}:blueThroat.rope`, title: 'Something to come up by', land: L, when: { realm: 2, done: [`${L}:blueThroat.slide`] },
        asks: ['It took you half an hour to get out again last time. There is an old iron ring in the rock beside the mouth, and it still holds when one hangs from it. What it wants is a rope.'],
        parts: [
          { is: 'give', says: 'Ninety metres, more or less, and a hook for the lower end.', gives: [[{ itemId: 'twisted_rope', qty: 6 }, { itemId: 'iron_parts', qty: 1 }]] },
          { is: 'marks', says: 'Now let it down, and go after it, and tie it.', inOrder: true, holding: 'ropeCoil', marks: [at('ring', 'Through the ring, and round, and back under itself.'), at('halfway', 'A knot here, for whoever comes up tired.'), at('ledge', 'And the hook, into the crack by the ledge.')], spoilt: { over: 'The rope went on, and you went with it, and it was longer than the ledge. There is a good deal of snow at the bottom. You know it by now.' } },
        ],
        end: 'You go up it hand over hand, and are at the top before you have got cold. Somebody, sooner or later, is going to come up out of there on it, and wonder who you were.',
      },
      {
        id: `${L}:blueThroat.deep`, title: 'Further in', land: L, gives: { insight: 'ice' }, when: { realm: 2, done: [`${L}:blueThroat.rope`, `${L}:blueThroat.glove`] },
        asks: ['Past the place where the glove lay the tunnel goes on. It breathes in, and out, and each breath is colder. In the glove there was a leaf, and it was green. There is no tree within half a day of here. It must have come from somewhere.'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'lantern', marks: [
            at('narrow', 'You have to breathe out to get through. The wind helps, from behind.'), at('organ', 'Holes, in a row, and the wind goes over them. It is one note. You find it in the back of your teeth.'),
            at('blueRoom', 'A round room, with no corners and no shadow. You turn round in it twice, simply because one can. The oil is half gone. This is where one goes back.'),
          ], spoilt: { cold: 'You notice that you have been standing still, and thinking of nothing, and finding it pleasant. That is it, then. You go back along the rope with your elbows, and it takes an hour before anything hurts.' } },
          { is: 'choose', nextDay: true, says: 'The next day you are in the round room again, and beyond it there are two ways on. What do you go by?', options: [
            { id: 'breath', label: 'The breath: where it comes from', says: 'You hold up a wet finger. It is colder on the left. You go left, and something as wide as the hall of a temple breathes out over you, and goes round you, and on.' },
            { id: 'sound', label: 'The sound: where there is water', says: 'You put your ear to the wall. On the right something is running. It is telling a long story, very fast, to nobody.' },
            { id: 'claws', label: 'The scratches: where others have been', says: 'They are low down, and there are a great many, and they lead round a corner that you had taken for a shadow. Someone comes here often, and has not wished to disturb.' },
          ] },
          { is: 'marks', inOrder: true, holding: 'lantern', marks: [
            at('stream', 'Water! It runs in a groove, quite black, and does not freeze, because it is in too much of a hurry.'),
            { id: 'end', after: 6 },
          ], spoilt: { cold: 'You sat down, only to look at it for a moment. You are very fond of everybody. That is how it begins. You get up, and go back to the round room, and jump until you are cross again.' } },
        ],
        end: 'It ends at a wall as clear as a window. You hold up the lantern. There is a tree in it, standing up, with all its leaves on. It is a willow, of the kind that stand by lakes. So this was not always a mountain. One leaf is missing on the near side. You have met it.',
      },
      {
        id: `${L}:blueThroat.jade`, title: 'What the ice has carried', land: L, again: true, pay: { itemId: 'spirit_jade' }, when: { realm: 2, hours: [15, 19], done: [`${L}:blueThroat.rope`] },
        asks: ['The ice brings stones down with it from places where nobody has been. For as long as it takes to eat a bun the low sun shines in along the wall, and what is in there shines back. You go in with a small hammer, and get out of its light, and wait for it.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'hammer', marks: [
          at('shade', 'You flatten yourself on the ledge, with your back to the day. It is still quite dark in there.'),
          at('glint', 'Now. The whole wall is alight, and four things in it are looking at you. You move your head, and three of them go out. They were only wet.', 14),
          at('jade', 'The fourth does not care where your head is.'),
        ], spoilt: { late: 'You were still choosing when the sun went. It is all one blue again, and somewhere in it there are four things with their eyes shut.' } }],
        end: 'It comes out with a click, about as big as the end of your thumb. It is much colder than the ice was.',
        later: { ends: ['It comes out with a click. Behind it is the print of a fern.', 'You have it, just as the light goes. For a moment it is the only thing in there that you can see.', 'It comes out. The hole that it leaves has already begun to close.'] },
      },
    ],
  },

  // ---- 147 The Roc’s Sill
  {
    id: `${L}:rocsSill`,
    things: {
      sill: { offers: [`${L}:rocsSill.snares`], text: [
        { says: ['Under you, seen from here, a crease runs up the crag from the back of the falls, no wider than a goat. So he did paint it. He has painted it nine thousand times, and has never been up. Above you somebody is looking at you upside down.'], when: [{ knows: T.mountain }] },
        { says: ['There is one more face over the edge than there used to be, and it is the biggest, and it is trying to look like the other two. Then it sees who it is, and the whole nest shakes.'], when: [{ did: `${L}:rocsSill.chick` }, { did: `${L}:rocsSill.snares` }] },
      ] },
      under: { offers: [`${L}:rocsSill.wind`] },
    },
    newThings: [
      { id: 'tufts', by: 'sill', name: 'Down, caught on the rock', use: 'See which way it blows', text: [{ says: ['The down hangs in every crack, in tufts, grey, as thick as your arm. Where it lies flat the wind is always the same. Where it stands on end the wind comes up from below. And in one place, just past the third trunk, it turns round and round like a dog that is going to lie down.', 'That would be where one ought to jump, if one were a bird.'] }] },
      { id: 'ledge', by: 'tufts', name: 'A ledge with a roof', use: 'Keep quiet, and watch', text: [
        { says: ['From here one looks straight across at them. The one is asleep. The other is putting a pine tree in order. It pulls it out, looks at it, and puts it back in exactly the same place. It does this for an hour.'] },
        { says: ['Spring. There is something blue in the nest, and they are taking turns. The one that is not sitting stands behind the one that is, and moves a twig, and is looked at, and moves it back.'], when: [{ season: 'spring' }] },
        { says: ['It is winter, and they have made themselves round. The snow lies on the two of them as on two hills. Now and then one hill breathes out, and a small avalanche goes down into the valley, and nobody down there ever knows why.'], when: [{ season: 'winter' }] },
      ], seat: 'You are out of the wind, and out of the way. After a while they stop looking over to see whether you are still there. It is a great compliment.' },
    ],
    tasks: [
      {
        id: `${L}:rocsSill.snares`, title: 'Wire', land: L, when: { realm: 3, done: [`${L}:rocsSill.chick`] },
        asks: ['There is something bright in the crease that leads up to the nest. It is wire, new, laid in a loop as wide as a cart, and pegged down at both ends. It is at just the height at which somebody young puts down his feet when he does not look.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('snare1', 'The first. You lift out the pegs without letting it sing.'), at('snare2', 'The second is under down. Somebody has taken trouble with it.'), at('snare3', 'The third has gone off already. There is a tuft of grey in it, and a drop of something, and you are suddenly extremely angry.'), at('camp', 'Below, out of the wind: a small tent, a man asleep, and a basket of feathers, sorted by size.')], spoilt: { sang: 'It has snapped shut round your boot. The whole crag rings with it. Two heads come over the edge. You smile at them, and take off the boot.' } },
          { is: 'choose', says: 'He wakes up, and sees the wire over your arm. “I only want the big ones,” he says. “They fly off with the big ones. A fan maker in the Hold pays for them.” He is not much older than you, and his boots have been mended with string.', options: [
            { id: 'up', label: 'Take him up to look at it', says: 'You hold him by the belt. The young one leans out, and looks at him with its head on one side, and then it holds out its foot, where the wire has been. It thinks that he has come to see to it. He does not say anything at all until you are both down again.' },
            { id: 'floor', label: 'Show him where they fall', says: 'Under the ledge, on the far side, they lie as deep as a bed. They drop them every spring. He stands there. “I have been up here for three weeks,” he says. “I could have done it with a broom.”' },
            { id: 'wire', label: 'Bend the wire into a hook', says: 'You do it in front of him, without a word, round and round your fist. Then you go and hang his kettle on it over his own fire. He makes tea. His hands are shaking. “It was a good price,” he says. After the second cup he says that it was not all that good.' },
          ] },
        ],
        end: 'You carry down the wire. It makes very good rabbit fence, they say at Pinewatch. There is a roll of it there now, and nobody asks what it was meant for.',
      },
      {
        id: `${L}:rocsSill.wind`, title: 'It has taken your kite', land: L, gives: { insight: 'wind' }, when: { realm: 3, done: [`${L}:rocsSill.chick`] },
        asks: ['It has learned. It goes off the end of the long trunk, falls, turns up at the last moment, and comes round behind the crag. And it has something in its beak, and it is yours. You had put it down only for a moment. It lands on the far trunk, and looks at you, and holds the kite out a little to one side, as one does with a thing that somebody else would like to have.'],
        parts: [
          { is: 'marks', inOrder: true, says: 'Go after it. Do not run. That is just what it wants.', marks: [
            at('trunkEnd', 'You walk out along the trunk, with your hands behind you, looking at the weather. It waits until you are two steps away. Then it falls off backwards.'),
            at('shoulder', 'It is on the shoulder. It has laid the kite down, and is standing on the string, and looking the other way with all its might.', 6),
            at('round', 'Round behind the crag. Something large goes past on the inside, upside down, with a kite.'),
            at('sill', 'And there you both are again, at the place where it began, and only one of you is out of breath.', 6),
          ], spoilt: { fell: 'You ran, and there was a good deal less rock than you had thought. A foot as big as a chair takes hold of you by the coat, and sets you back on the trunk, very much as one sets a cup back on a shelf.' } },
          { is: 'choose', says: 'It has put the kite down between you. It puts its head on one side. It is not finished with you.', options: [
            { id: 'throw', label: 'Throw it off the edge, for it to fetch', says: 'You throw it as far as you can. It is gone before the kite has begun to fall. It comes back with it, and drops it on your feet, and is so pleased with you for having understood that it knocks you over.' },
            { id: 'fly', label: 'Let it up on the string', says: 'You let the kite up. It flies round it once, twice, and then it has got into the wind just behind it, and holds itself there without moving a feather. It has never held still before. You both learn something about that wind.' },
            { id: 'swap', label: 'Offer it your hat for it', says: 'It thinks about it. It takes the hat. It does not leave the kite. Then it looks at you, and at the kite, and it does leave the kite. You can see that this was a large thing, for somebody of that age.' },
          ] },
        ],
        end: 'From the nest above two heads have been watching the whole time. One of them reaches down, and takes the young one by the scruff, and one hears it being told something at length. It looks back at you over its shoulder as it goes. Tomorrow, says the look.',
      },
    ],
  },

  // ---- 148 The Polite Toll
  {
    id: `${L}:politeToll`,
    people: {
      gu: {
        offers: [`${L}:politeToll.card`, `${L}:politeToll.papers`],
        lines: [
          { says: 'Good day! We have put you up on the board. It says “has been here before”. You are the only one on it. The others did come back, but they came back for the soup.', when: [{ met: 'gu', days: 3 }] },
          { says: 'It was a clerk. For all those years I had thought that it was the peace. One can be proud of having been put out of work by peace. Well. I have sharpened the pencil.', when: [{ did: `${L}:politeToll.papers` }] },
        ],
        asks: [
          { id: 'rough', ask: 'What if somebody will not pay?', says: 'Then we let him through, and write him down as “disagreed”. Little Seven has asked whether we might not at least shake the pole at him. We have talked about it. It is in the minutes.' },
          { id: 'known', ask: 'Do you know who I am?', says: '“I do,” he says. “You are the one who found the clerk.” The other six have stood up. They have taken off their hats. “There is no charge,” says Gu Baoshan. “There was never a charge. But today I should like you to notice it.”', when: [{ did: `${L}:politeToll.papers` }] },
        ],
      },
      cook: { works: [{ is: 'gift', likes: ['steamed_spirit_rice', 'beast_meat', 'spirit_rice', 'honeyed_rice'], says: 'He holds it up to the light, and then to his nose. He goes away behind the tent with it. When he comes back his eyes are red. “It was the onions,” he says. There were no onions.' }] },
      young: {
        offers: [`${L}:politeToll.pole`],
        lines: [{ says: '“I have been up there every evening since! I can stand on it with my eyes open now!”', when: [{ did: `${L}:politeToll.pole` }] }, { says: '“You got down. HE has told us about it four times. He tells it better every time. Yesterday you had a hat with a feather.”', when: [{ chose: `${L}:politeToll.pole`, as: 'down' }] }],
      },
    },
    newThings: [{ id: 'board', by: 'pole', name: 'A board with names on it', use: 'Look for yours', text: [
      { says: ['“Paid.” “Paid.” “Disagreed.” “Paid (two eggs).” “Did not have to pay, was crying.” “Paid, came back, said it was too little.”'] },
      { says: ['Yours has a line to itself. After it, in Gu Baoshan’s hand, stands “regular”, and after that, in another, “likes the bay leaf”. And quite small, at the end: “was it the ‘very’? ask again”.'], when: [{ did: `${L}:politeToll.list` }] },
      { says: ['A new heading has been painted along the top, red, with a white shadow: “THE LAST ESCORT OF THE NORTH ROAD. NOT DISMISSED.” It has quite straight edges. Under it are seven names, and beneath them yours, with “(found it out)”.'], when: [{ did: `${L}:politeToll.papers` }] },
    ] }],
    tasks: [
      {
        id: `${L}:politeToll.card`, title: 'A charge of your own', land: L, when: { realm: 2, hours: [6, 20], done: [`${L}:politeToll.list`] },
        asks: ['“You are a regular,” says Gu Baoshan. “So you may put something on the card.” He hands you the pencil. He has sharpened it. All seven of them have come round to look over your shoulder. “It has to be fair,” he says. “And it has to be something that one would not mind paying.”'],
        parts: [
          { is: 'choose', says: 'What does it cost, to go through here, from today on?', options: [
            { id: 'wave', label: '“To looking back and waving, one”', says: '“One what?” says Little Seven. “One wave,” says Gu Baoshan, as if he had never heard anything so obvious. He practises. It turns out that none of them has done it for some time.' },
            { id: 'story', label: '“To what happened to you today, one”', says: '“And if nothing has happened to them?” says the cook. “Then they stay for supper,” says Gu Baoshan, “and something will have.” He writes it out in his best hand.' },
            { id: 'dog', label: '“To dogs, no charge, but they must stop”', says: 'Nobody speaks. Then one of the seven, who has not said a word in all the time that you have known him, says, “Yes.” They take off their hats to him.' },
          ] },
          { is: 'marks', nextDay: true, says: 'Come by on the next day, and see whether anybody has paid it.', marks: [{ id: 'board' }] },
        ],
        end: 'It has a column of its own on the board, and there are nine strokes in it. The ninth is crossed out: “did it twice”. “They come up looking at their boots,” says Gu Baoshan, “and then they have to think. I ought to have had that on the card from the first.”',
      },
      {
        id: `${L}:politeToll.pole`, title: 'Seven men and a pole', land: L, gives: { body: true }, when: { realm: 2, done: [`${L}:politeToll.list`] },
        asks: ['“There is also the other way,” says Little Seven, and looks round to see whether anybody has heard. “It is on the back of the card. You get up on the pole, and we come one after another, and if you are still up there you need not pay.” Then he whispers. “Please say yes. Nobody ever says yes.”'],
        parts: [
          { is: 'choose', says: 'You are up. It is a good deal rounder than it looked. Little Seven comes first. He says sorry, and then he runs at you with his eyes shut.', options: [
            { id: 'step', label: 'Take one step back', says: 'He goes by in front of you, and off the other end, and one hears him apologise to the ditch.' },
            { id: 'hold', label: 'Hold on to him, so that he does not fall', says: 'You stand there for a while with your arms round each other. “Thank you,” he says into your coat. “Does this count?” Down below they talk it over. It counts as a draw.' },
            { id: 'say', label: 'Say, “Your bootlace”', says: 'He stops, and looks. He is wearing felt. By then he is sitting in the ditch, and full of admiration. “That was a REAL one!” he shouts.' },
          ] },
          { is: 'choose', says: 'The next one bows, and while he is down there he takes hold of your foot. It is not quite polite, and he knows it. The cook is behind him, with a ladle.', options: [
            { id: 'bow', label: 'Bow back, very low', says: 'Your heads meet. It makes a sound like two bowls. He lets go of the foot to hold his own, and the cook helps him down, and goes with him, and stays down there. He had left something on the fire.' },
            { id: 'soup', label: 'Tell the cook that it smells of burning', says: 'The cook is gone. The one with your foot looks after him, and his face falls. “Not the leeks,” he says, and goes too. You are left with both feet, and a clear conscience, nearly.' },
            { id: 'still', label: 'Do nothing. Look at the horizon', says: 'He pulls. You have thought of a place a long way off, where there is a tree, and you are the tree. After a time he pats your ankle and gets down. “That one is planted,” he says to the others.' },
          ] },
          { is: 'choose', says: 'Now there is only Gu Baoshan. He has put down his pencil. For the length of a breath you can see why there were no robbers left on this road.', options: [
            { id: 'wait', label: 'Wait for him to come', says: 'He does not come. You look at each other. The snow has settled on both your hats. “No,” he says finally, in quite another voice, “that would have been that,” and he takes one step back, and is a man with a pencil again.' },
            { id: 'down', label: 'Get down first', says: 'You get down, and hold out your hand to him. He looks at it for some time. “I have been hoping for forty years that somebody would do that,” says Gu Baoshan. “It never once occurred to them.”' },
            { id: 'go', label: 'Go at him', says: 'You are in the snow, on your back. You do not know how. He is already bending over you, with his hat off, asking whether you are hurt. “It was the wind,” he says. “It will have been the wind.”' },
          ] },
        ],
        end: 'Seven hands come down to help you, wherever you are, and seven people wish you a good day. There is soup. “On the house,” says Gu Baoshan. They have not got a house. They all look at the pole for a moment, as one looks at a chair where somebody has been sitting.',
      },
      {
        id: `${L}:politeToll.papers`, title: 'With thanks', land: L, when: { realm: 2, done: [`${L}:politeToll.work`] },
        asks: ['He keeps it in the box with the stamp: the letter with which seven men were let go. “With thanks,” it says, “there being no longer any robbers.” He has read it so often that it has come apart at the folds. You put the pieces next to one another, and one of them does not fit.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [
            at('letter', 'The date is in another ink than the thanks. The thanks have been written with care. The date has been written by somebody who was standing up.'), at('cook', '“I never got one,” says Fan Dou. “I only came along because they were all going.” Three of the others say the same. There was one letter, for seven men.'),
            at('warden', 'The Kunlun road used to have a warden’s hut. It has a roof still, and a shelf, and behind the shelf, where the mice have pushed it, is a bundle. “North road, escort, seven. Pay, to be sent on. Address: unknown.” There are eleven years of it.'),
          ] },
          { is: 'solve', says: 'So what did happen? From the beginning.', right: ['thanks', 'date', 'left', 'pay'], wrong: 'Gu Baoshan follows it with the pencil. “Then who paid the mice?” he says. You begin again.', turns: [
            { id: 'pay', label: 'Their pay came, and nobody was there' }, { id: 'thanks', label: 'Somebody wrote only to thank them' }, { id: 'robbed', label: 'The last robbers forged the letter' }, { id: 'left', label: 'They read it, and marched off' }, { id: 'date', label: 'A clerk put a leaving date on it' }, { id: 'sacked', label: 'They were let go for being too polite' },
          ] },
        ],
        end: 'Nobody had dismissed them. They had been thanked. For a long time the seven of them do not say anything. Then Gu Baoshan takes out a clean card, and writes on it. “To waiting,” he says, “eleven years,” and he looks at it, and tears it up. “We had the soup,” he says.',
      },
    ],
  },

  // ---- 149 The Kite Jump
  {
    id: `${L}:kiteJump`,
    people: {
      luo: {
        offers: [`${L}:kiteJump.peg`],
        asks: [{ id: 'wind', ask: 'How do you know what the wind will do?', says: '“You do not look for the wind,” says Luo Qingtian. “It is not there! You look at everything else, and see who is being pushed. A crow that stands still in the air has found a stair. Smoke that runs downhill is going to bed. And if the three ribbons point at one another, have a bun.”', when: [{ did: `${L}:kiteJump.three` }] }],
        lines: [
          { says: 'It never clears in winter, so one flies in the snow. You cannot see the ground, but it cannot see you either. I go by the taste. When it tastes of soup I am over the Hold.', when: [{ season: 'winter' }, { did: `${L}:kiteJump.three` }] },
          { says: 'You are inside the peg ring! On your FEET! I have told everybody. I flew over the monastery and shouted it, and somebody rang a bell at me.', when: [{ course: `${L}:kiteJump.peg`, tier: 3 }] },
        ],
      },
      dong: { asks: [{ id: 'fly', ask: 'What do you do on a day without wind?', says: 'We practise falling. You start off the hut, and then you do it off the woodpile. She counts, and I say what it was like. It was like a sack.' }] },
      sparrow: { works: [{ is: 'contest', contest: `${L}:kiteJump.day` }] },
    },
    newThings: [
      { id: 'sock', by: 'edge', name: 'A stocking on a pole', use: 'See what it says', text: [
        { says: ['It is a grown man’s stocking, red, with a hole in the toe. It stands straight out over the valley and wags at the end. That is about right. When it wags all over it is too much, and when it hangs down it is only a stocking.'] },
        { says: ['It hangs down. Then, without any reason, it lifts its toe, and holds it there, and puts it down again. So the wind is coming up the slope in lumps. You count between them. One could step off on the lump.'], when: [{ course: `${L}:kiteJump.peg`, tier: 1 }] },
        { says: ['It is winter. The stocking has frozen stiff, pointing at Pinewatch, and will go on saying so until the spring. Somebody has tied a ribbon to it, to have something that tells the truth.'], when: [{ season: 'winter' }] },
      ] },
      { id: 'rings', by: 'hut', name: 'Three rings, and a peg', use: 'See who has landed where', works: [{ is: 'records', courses: [`${L}:kiteJump.peg`] }], text: [{ says: ['On the wall of the hut is a drawing of the slope in charcoal. There are small crosses on it, with letters: a great many L in the snow beyond the rings, a few in them, and one D, in the woodpile. Every P is in the middle ring. P is the pumpkin.'] }] },
    ],
    eyes: [],
    contests: [{
      id: `${L}:kiteJump.day`, place: `${L}:kiteJump`, name: 'Kite day', says: 'Everybody in the range who has a sheet comes up here with it. One jumps, and Little Sparrow says where it was, and there is no arguing with her. The winner’s name goes on the hut, in charcoal, until it snows on it.',
      on: { every: 10, day: 6 }, by: { course: `${L}:kiteJump.peg` },
      turns: [
        { says: 'You are the ninth. The last three have all come down short, in the same drift, one on top of another. They are being pulled out by the legs.', options: [
          { id: 'watch', label: 'Look at where the drift is', by: 8, says: 'It is always there because the wind always lets go there. So you will not be there.' }, { id: 'sew', label: 'Go over the seams again', by: 4, says: 'There was one stitch gone, at the corner. Somebody’s grandmother does it for you while you hold still.' }, { id: 'hurry', label: 'Go now, while they are laughing', by: -6, says: 'You go now. They have something else to laugh about.' },
        ] },
        { says: 'You are in the air. You can see the peg. You can also see that you are going to be rather too good, and will go straight over it.', options: [
          { id: 'lean', label: 'Lean back and sit down in the air', by: 7, says: 'The kite stands on its tail, sighs, and lets you down like a tray.' }, { id: 'let', label: 'Let go, and drop', by: 2, says: 'You are nearly on it. So is one of your boots.' }, { id: 'round', label: 'Go round once more', by: -5, says: 'It is a lovely round. They all watch you do it, and do it, until you are behind the hill.' },
        ] },
      ],
      rivals: [
        { name: 'A pumpkin', strength: 12, says: 'It is entered every time, by two people who are doing nothing.' }, { name: 'A cook from the Hold', strength: 30, says: 'He uses a tablecloth. One can still read the menu on it.' }, { name: 'Two sisters on one kite', strength: 44, says: 'The one steers and the other shouts. They change over on the way down.' },
        { name: 'A novice from the monastery', strength: 56, says: 'He says that he was sent out for salt. He has been sent out for salt on every kite day this year.' }, { name: 'Luo Qingtian', strength: 74, says: 'He would win every time. But he sees something in a cloud, and goes to have a look.' },
      ],
      won: 'You are standing on the peg. You have to move your foot so that Little Sparrow can see it. She looks for a long time. “On it,” she says. The whole slope roars. Dong writes your name on the hut, and gets two of the strokes wrong, and nobody would dream of telling him.',
      placed: 'You are inside the ring. You are clapped on the back until snow falls out of you. The one who won has already forgotten it, and is asking how you did that thing at the end. You had thought that that was the bad bit.',
      last: 'You have come down on the hut. “There is no ring there,” says Little Sparrow. She thinks about it. Then she gets the charcoal, and draws one round you.',
    }],
    tasks: [{
      id: `${L}:kiteJump.peg`, title: 'Down on the peg', land: L, again: true, when: { realm: 1, hours: [7, 18], done: [`${L}:kiteJump.three`] },
      asks: ['Anybody can fall into a ring. In the middle of the last one somebody has driven in a peg, no bigger than a mushroom, and painted it red. How near can you get to it, and be standing?'],
      parts: [{ is: 'marks', inOrder: true, holding: 'kite', marks: [{ id: 'ramp' }, at('wideRing', 'You are over the wide ring. From here everything looks easy.'), at('smallRing', 'You are over the small ring, and coming down. The snow is coming up. You have to be friends by the time that you meet.'), at('peg', 'Your heel is on something hard. It is red. You do not dare to move, in case it was somebody else’s heel.')], spoilt: { landed: 'You are down, and it is not where you meant. You leave a very clear picture of yourself in the snow, with the arms out.' } }],
      course: { by: 'marks', hand: 'aim', tiers: [{ name: 'In the wide ring', marks: 2 }, { name: 'In the small ring', marks: 3 }, { name: 'On the peg', marks: 4, gives: { insight: 'wind' } }] },
    }],
  },

  // ---- 150 The Thunder Terrace
  {
    id: `${L}:thunderTerrace`,
    topics: [{ id: T.count, place: `${L}:thunderTerrace`, name: 'How far off it is', says: 'Count from the light. It is always nearer than it sounds.' }],
    people: { ji: {
      offers: [`${L}:thunderTerrace.ready`, `${L}:thunderTerrace.far`],
      lines: [{ says: 'You sat in the first one. He does not say it. He only gives you the end of the string, and there is a knot in it that is not like the others. It is a small one, and you had both hands flat on the ground.', when: [{ depth: `${L}:thunderTerrace.nine`, of: 5 }] }],
      asks: [
        { id: 'who', ask: 'Who sits in the first seat?', says: '“Whoever has sat in the other eight,” he says. “There is no rule about it. It is only that otherwise they get up and go away, and it is me who has to go and look for them.”' },
        { id: 'winter', ask: 'When does it strike?', says: '“When it snows,” he says. “So in winter it is every day, and in the rest of the year I get to sit down.” He thinks. “I do not know why I say that,” says Brother Ji. “I sit the whole time.”' },
      ],
    } },
    things: { first: { works: [{ is: 'dwell', ground: `${L}:thunderTerrace.nine`, label: 'Take a seat', when: [{ did: `${L}:thunderTerrace.seats` }] }] } },
    newThings: [{ id: 'mat', by: 'first', name: 'A mat by itself', use: 'See what it is for', serves: ['tribulation'], text: [
      { says: ['It lies apart from the nine, on bare rock, and is held down by four stones. Nobody comes here to practise. People come here on the day on which it is meant for them.', 'On one of the stones is written: “Eat first.”'] },
      { says: ['You know the stones by now. “Eat first.” “Take off your buckle.” “Tell somebody.” And on the fourth, which one can only read when one is sitting on the mat: “It is not angry.”'], when: [{ did: `${L}:thunderTerrace.ready` }] },
    ] }],
    grounds: [{
      id: `${L}:thunderTerrace.nine`, place: `${L}:thunderTerrace`, name: 'Nine seats', dao: 'lightning', kind: 'pressure',
      says: 'There are nine hollows, one behind the other, and at the end is the stone. Each is a little less worn than the one behind it. You may go forward by as much as you can bear, and nobody has ever thought less of anybody for the grass.',
      depths: [
        { name: 'The ninth seat', hint: 'Sit where the grass is.', minutes: 3, says: 'It is a long way off, and it is very big. You had always thought of it as a line. It is a whole sky that has been frightened by something.' },
        { name: 'The seventh', when: [{ realm: 3 }], hint: 'Something is pressing on the top of your head like a hand. It wants more under it than you have yet. The seventh seat is for a sounder foundation.', minutes: 5, says: 'Now you can feel it coming. All your hair knows, and then your teeth, and only then do you. You are the last to be told, as in any large house.' },
        { name: 'The fifth', when: [{ realm: 4 }, { knows: T.count }], hint: 'You start at every one, because you do not know how far off it is. Brother Ji could tell you how one knows.', minutes: 7, says: 'It does not come down. The ground reaches up for it, a hand of light as high as your knee. You see that there are a hundred such hands, all over the terrace, and that one of them is standing on your sleeve. It waves about for a bit. Then it chooses the stone.' },
        { name: 'The third', when: [{ realm: 5 }, { did: `${L}:thunderTerrace.ready` }], hint: 'There is no grass here at all. It wants a strong core, and somebody who has taken off his buckle. Get Brother Ji to show you what one does beforehand.', minutes: 9, says: 'You are inside the noise, and so there is none. Your heart has stopped to listen. Then it goes on, all by itself, and you are so touched by this that your eyes run over.' },
        { name: 'The first', when: [{ realm: 6 }], hint: 'There are two marks here, where somebody had both his hands flat on the ground. Come back when your spirit can hold on to you, in case your body does not.', minutes: 12, says: 'White. You are holding on to the ground with both hands, and the ground is holding on to you. In between there is nobody. It goes through. It was only going home. And it says, as it passes, quite politely: excuse me.' },
      ],
    }],
    tasks: [
      {
        id: `${L}:thunderTerrace.far`, title: 'Between the light and the noise', land: L, gives: { topic: T.count }, when: { realm: 2, sky: ['snow'], done: [`${L}:thunderTerrace.seats`] },
        asks: ['Brother Ji holds up a finger when it flashes, and puts it down when it bangs. In between he moves his lips. You had thought that he was praying. “Count,” he says. “If you do not count you will only be frightened. If you count, you are frightened of a number.”'],
        parts: [
          { is: 'guess', tries: 2, says: 'A flash. You count. Where was it?', wrong: '“It is nearer than it sounds,” says Brother Ji. “It always is.”', among: [
            { id: 'kunlun', label: 'Over Kunlun', tell: 'You get as far as thirty, and are thinking of something else by the time that it grumbles.' }, { id: 'pass', label: 'Over the pass', tell: 'You get to twelve. It rolls, like a barrel on a stair, from right to left.' }, { id: 'gate', label: 'Over the monastery gate', tell: 'You get to three. All the bells hum, very softly, without being touched.' }, { id: 'us', label: 'Here', tell: 'You do not get as far as one.' },
          ] },
          { is: 'choose', says: '“And the next?” says Brother Ji. He really does want to know. He never asks anybody that.', options: [
            { id: 'nearer', label: 'It is coming nearer', says: 'He nods, and moves back by one seat. You move back as well. It strikes the stone. “I only wanted to see whether you would say it,” he says.' }, { id: 'going', label: 'It is going away', says: 'You both listen to it going. It gets as far as thirty, and forty, and then it is only weather. “I am always a little sorry,” says Brother Ji.' }, { id: 'dont', label: 'You do not know', says: '“No,” says Brother Ji. He is delighted. “No! Nor do I!” It flashes, and both of you hold up a finger.' },
          ] },
        ],
        end: 'On the way down you find that you are still doing it. A door bangs in the Hold, and you had already got to two.',
      },
      {
        id: `${L}:thunderTerrace.ready`, title: 'What one does beforehand', land: L, when: { realm: 2, done: [`${L}:thunderTerrace.far`] },
        asks: ['“They come up here on the day,” says Brother Ji, “white as cheese, with a sword, and a pill in each cheek. I have had to pick them up in all sorts of places.” He looks you over. “It is meant for you,” he says. “One should be dressed for it.”'],
        parts: [{ is: 'solve', says: '“You do not go up there empty. You do not go up there with iron on you. You do not go up there without anybody knowing. And you sit down before it begins, not after.” He counts it off, in that order.', right: ['eat', 'buckle', 'tell', 'sit'], wrong: '“I had one who did it like that,” says Brother Ji. “We found the buckle.”', turns: [
          { id: 'tell', label: 'Tell somebody where you are' }, { id: 'sword', label: 'Hold up your sword, to be brave' }, { id: 'sit', label: 'Sit down, with your hands on the rock' }, { id: 'eat', label: 'Eat something warm' }, { id: 'buckle', label: 'Take off everything made of iron' }, { id: 'fast', label: 'Fast for three days' },
        ] }],
        end: '“And then?” you say. “Then nothing,” says Brother Ji. “Then it is its turn.” He takes one of his own dried plums out of his sleeve, looks at it, and gives it to you. “For before,” he says.',
      },
    ],
  },

  // ---- 151 The Door of the Frozen Sky
  {
    id: `${L}:doorOfTheFrozenSky`,
    things: {
      gate: { offers: [`${L}:doorOfTheFrozenSky.seal`], text: [
        { says: ['It opens when it opens. Now that you can read the edge of it, you see that it is nearly always about to. It has been holding its breath for so long that it has forgotten that it may let it out.'], when: [{ did: `${L}:doorOfTheFrozenSky.seal` }] },
      ] },
      bridge: { text: [
        { says: ['Half a bridge. In the last stone are nine small holes, in a ring, and in eight of them there is still a grain of something blue. You know how that goes: each holds up the one beside it. So when the ninth went, the bridge did not break. It was let go of.'], when: [{ knows: 'soulValley:ninefoldArrayField.ninefold' }] },
      ] },
    },
    newThings: [{ id: 'niche', by: 'guards', name: 'A sentry’s niche', use: 'Get ready in here', text: [
      { says: ['It has been cut into the ice beside the gate, for one person, out of the wind. There is a bench in it, a hook, and a shelf. On the shelf stand two cups, and there is ice in them, and it has a skin on it, like tea.', 'Somebody has scratched into the wall, with a badge, by the look of it: “Warm hands. Tied boots. Know your way OUT.”'] },
      { says: ['“Warm hands. Tied boots. Know your way OUT.” You go through it, one after another, with your back to the ice. Your qi goes round, once, without a hitch. You are strong enough for whatever is in there. That is not the same as being ready, and that is why there is a bench.'], when: [{ realm: 4 }] },
      { says: ['You have warm hands. You have tied boots. And somebody has written underneath, on the wall, in frost, as thin as breath, and it was not there before: “It held. We heard.”'], when: [{ did: `${L}:doorOfTheFrozenSky.word` }] },
    ], seat: 'It is the one spot up here where time seems to go at the usual rate. You use some of it.' }],
    changed: [{ id: 'sealThread', when: [{ did: `${L}:doorOfTheFrozenSky.seal` }], model: 'iceSeal', by: 'gate' }],
    tasks: [{
      id: `${L}:doorOfTheFrozenSky.seal`, title: 'It is not frozen', land: L, when: { realm: 3, done: [`${L}:doorOfTheFrozenSky.word`] },
      asks: ['You had taken it for ice. But it is not cold. It is not anything. A snowflake that has blown against the gate is hanging there, a finger’s breadth away, and has not arrived. It is not the gate that has been shut. It is the afternoon.'],
      parts: [
        { is: 'marks', inOrder: true, marks: [
          at('flake', 'You blow at the flake. It does not move. Your breath stops as well, and hangs there beside it.'), at('threads', 'Along the edge of the gate are threads as fine as hair, drawn from post to post. They were not put there in order to keep anybody out. All the knots are on the inside.'), at('knot', 'The last knot has been tied by a very old hand, and in a great hurry. There is a bit of sleeve caught in it.'), at('sun', 'You look at the shadows in there. They fall to the left. It is a quarter past four, and has been for all this time.'),
        ] },
        { is: 'solve', says: 'So somebody in there did it. Put it in order.', right: ['lost', 'stop', 'inside', 'wait'], wrong: 'Your breath is still hanging in front of the gate. It does not agree.', turns: [
          { id: 'inside', label: 'He tied the knots from the inside' }, { id: 'enemy', label: 'The enemy sealed them in' }, { id: 'lost', label: 'They saw that they were going to lose' }, { id: 'wait', label: 'They are all waiting for help to come' }, { id: 'stop', label: 'Somebody stopped the afternoon' }, { id: 'won', label: 'They won, and shut up the house' },
        ] },
      ],
      end: 'It was never meant to be for ever. It was meant to be until somebody came. The threads are quite loose by now, and when you walk through they only lie across your shoulder for a moment, as a hand does. So that is how one goes in: not as if it were a prison.',
    }],
  },

  // ---- 152 The Sled of Little Bells
  {
    id: `${L}:sledOfLittleBells`,
    people: { granny: {
      offers: [`${L}:sledOfLittleBells.parcel`],
      works: [
        { is: 'ride', line: `${L}:sledOfLittleBells.seat` },
        { is: 'gift', likes: ['spirit_thread', 'rabbit_fur', 'honey_cake', 'honeyed_rice'], says: 'She tries it against her cheek. “That will be a thumb,” she says. You never find out what she does with anything that is not wool, but the deer look well.' },
      ],
      lines: [
        { says: 'In summer? In summer I put wheels on it, and the bells off, and nobody knows who I am. It is very restful. I pick up hats.', when: [{ season: 'summer' }] },
        { says: 'It is winter. Now they are all at it. I had eleven by noon, and one of them was still warm. Get up, get up, somebody is walking about with a cold hand!', when: [{ season: 'winter' }] },
        { says: 'Do you know what I thought when I saw you? I thought, that one I shall never have anything of. You have not lost a glove since. I look every time.', when: [{ bond: 'granny', of: 3 }] },
      ],
      asks: [{ id: 'whose', ask: 'How can you tell whose a glove is?', says: '“Sticks to the knee, smells of dog: a woodcutter. Straw in the cuff: the ice houses. The last two fingers sewn shut: well, you know him. This one is worn through at the knuckles, and new everywhere else. That is a monk, and he has been told to.” She shakes out the smallest, and a stone falls into her lap, and a beetle in a leaf. “And that was never a glove,” says Granny Mo. “That was a purse.”', when: [{ did: `${L}:sledOfLittleBells.gloves` }] }, { id: 'where', ask: 'Where do you go next?', says: 'By the pond, and by the inn, and by the woodcutters, and round by the monastery steps, and a few days at each. If I am not there I am somewhere else. Listen. Not for me. For the bells.' }],
    } },
    things: { track: { works: [{ is: 'care', beast: `${L}:sledOfLittleBells.deer` }] } },
    roams: [{ id: `${L}:sledOfLittleBells.round`, place: `${L}:sledOfLittleBells`, name: 'The sled', days: 3, stops: [
      { id: 'pond', near: 'on the road by Lowthaw, above the pond', says: 'The sled is standing over the pond, and she is knitting. Below they are sawing. She has already picked up three from the bank, all left hands. “It is the hand that holds the saw that they take off,” she says.' },
      { id: 'inn', near: 'under the lamp at the Three Blanket House', says: 'She does not go in. The two deer have their noses against the kitchen window. Every now and then the window opens, and a carrot comes out.' },
      { id: 'wood', near: 'at the edge of the wood, by Pinewatch', says: 'It smells of resin. The gloves here are all stuck shut. She has a pot of ash and butter for that, and a spoon that is for nothing else.' },
      { id: 'steps', near: 'at the foot of the monastery’s nine hundred steps', says: 'Pilgrims lose them on the way up, and do not notice until they are holy. She waits at the bottom. “They always look at their hands when they come down,” she says.' },
    ] }],
    rides: [{ id: `${L}:sledOfLittleBells.seat`, place: `${L}:sledOfLittleBells`, name: 'A seat among the gloves', by: 'sled', says: '“Get in, then, and sit on the left ones,” says Granny Mo. “They are softer. I go where I go, but I can go by where you are going.” She takes nothing for it. She does look at your hands.', stops: [
      { place: `${L}:threeBlanketHouse`, name: 'By the Three Blanket House' }, { place: `${L}:lowthaw`, name: 'By Lowthaw' }, { place: `${L}:townPinewatch`, name: 'By Pinewatch' }, { place: `${L}:thunderFoot`, name: 'By the foot of the steps' },
      { place: `${L}:hollowOfTheXiong`, name: 'By some rocks that you know about', when: [{ did: `${L}:hollowOfTheXiong.letter` }], shut: '“There is nothing there,” says Granny Mo. “Rocks.” She counts her stitches with great attention.' },
    ], fare: 0, talk: [
      '“Whoa,” she says. There is something dark at the edge of the road. She climbs down, bends over it, and climbs up again. It was a leaf.', 'The deer shake their heads. It comes back off the rocks a moment later, as if there were a second sled on the other side of the valley.', '“That farm has five children and nine gloves,” she says. “I know which of them it is.”',
      'She gives you wool to hold. You hold it for an hour. It gets smaller.', 'She sings to them. It is about a carrot. It is quite a sad song.', 'Something white is walking beside the sled, a good way off, and keeps step with it. “Do not look,” says Granny Mo. “They like the bells. They think that we do not know.”',
      '“People think that one freezes because it is cold,” she says. “One freezes because one does not like to knock.”',
    ] }],
    beasts: [{
      id: `${L}:sledOfLittleBells.deer`, place: `${L}:sledOfLittleBells`, name: 'The two deer', kind: 'deer', eats: ['spirit_grass', 'beast_feed', 'mountain_plum', 'honey_cake'], likes: 'mountain_plum',
      says: [
        { of: 0, says: 'There are two of them, and they look at you in turn. When the one is looking the other shakes its bells, so that you should not feel stared at.' },
        { of: 1, says: 'The left one has a white foot. The right one knows it, and treads on it when they are bored.' },
        { of: 2, says: 'They have stopped, and she has not stopped knitting. She looks up. “Well!” says Granny Mo. “That is new.”' },
        { of: 3, says: 'You can tell the bells apart by now. The left one rings a little before it hears you, and the right one a little after.' },
      ],
      does: { feed: 'The left one takes it, and bites it in half, and lets the other half fall to the right.', groom: 'You knock the ice out of their feet with the handle of a knife. They each hold up the wrong one first.', sit: 'You sit on the runner between them. It is like sitting between two stoves that chew.' },
    }],
    eyes: [],
    tasks: [{
      id: `${L}:sledOfLittleBells.parcel`, title: 'Something for the top of the road', land: L, again: true, order: {}, when: { hours: [7, 18], done: [`${L}:sledOfLittleBells.gloves`] },
      asks: ['“The deer do not do steps,” says Granny Mo, “and I do not do them either. People give me things, all the same. They say, you are going that way. I am going that way, but not UP it.” She has a bundle on her knees, with a tag on it.'],
      parts: [{ is: 'marks', inOrder: true, holding: 'bundle', marks: [
        at('sledSide', 'It is soft, and there is something hard in the middle. “Do not squeeze it,” she says. “I did.”'), at('pinewatchStore', 'At Pinewatch they add a jar to it, since you are going anyhow.'), at('holdKitchen', 'At the Hold the jar is taken out, and something hot is put in.'),
      ], spoilt: { dropped: 'It has rolled down the bank. You go after it, and find three gloves on the way. You bring it back to her, to be tied up again.' } }],
      end: 'You put it into the hands that it was for. They have to put down something else to take it. That is how one knows that it was wanted.',
      later: { ends: ['It was a pair of socks round a letter. The letter is read aloud to the whole kitchen.', 'It was for somebody who has gone home. They open it anyway, and write down what was in it, and post him the list.', 'It is taken from you by a child, who says that it is for her. It is. It was the first that she has ever had.'] },
    }],
  },
];
